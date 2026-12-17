//! A row traced through the stream, as the page's geom.js trace/arcInto/arcEnd/traceArcs do: the row's arcs read from the
//! shared point arrays (an arc's last point left out, it is the next arc's first), rings and polygons opened and closed.
use crate::stream::Stream;
use std::sync::atomic::{AtomicBool, Ordering};

/// (2026-12-11) THE NODES MARKED: with this on, every arc's first point -- a node, where arcs meet -- and a line's last are
/// written twice. A point twice passes the rotation, the clips and the resampling as it is, and the page's replay
/// (code/js/map/wasm.js, worker.js) reads the pair as a corner its curves must keep: two rows sharing an arc draw it alike.
pub static MARK_NODES: AtomicBool = AtomicBool::new(false);
#[inline]
fn marked() -> bool { MARK_NODES.load(Ordering::Relaxed) }
#[inline]
pub fn marking() -> bool { marked() }

pub const RING: i32 = 0x7fff_ffff;
pub const POLY: i32 = 0x7fff_fffe;

/// the shared lines of one file: `xy` longitude and latitude in turn (f32, as the page keeps them), `at` where each arc starts;
/// `nodes` a bit for each point inside an arc that another arc ends on (inner_nodes; empty: none)
pub struct Lines<'a> { pub xy: &'a [f32], pub at: &'a [i32], pub nodes: &'a [u64] }

/// (2026-12-11) the points inside an arc that are another arc's end -- a T where a state's border meets a country's
/// without splitting it (2 such in world.txt, up to 11 in the light copies). Marked as nodes too, so the arc passing on is
/// cornered there as the arc ending is, and their fills meet without a sliver.
pub fn inner_nodes(xy: &[f32], at: &[i32]) -> Vec<u64> {
    let n = xy.len() / 2;
    if at.len() < 2 || n == 0 { return Vec::new(); }
    let key = |k: usize| ((xy[2 * k].to_bits() as u64) << 32) | xy[2 * k + 1].to_bits() as u64;
    let mut ends = std::collections::HashSet::with_capacity(2 * at.len());
    for a in 0..at.len() - 1 { let (s, e) = (at[a] as usize, at[a + 1] as usize); if e > s { ends.insert(key(s)); ends.insert(key(e - 1)); } }
    let mut bits = vec![0u64; n.div_ceil(64)]; let mut any = false;
    for a in 0..at.len() - 1 {
        let (s, e) = (at[a] as usize, at[a + 1] as usize);
        for k in s + 1..e.saturating_sub(1) { if ends.contains(&key(k)) { bits[k >> 6] |= 1 << (k & 63); any = true; } }
    }
    if any { bits } else { Vec::new() }
}
#[inline]
fn inner(t: &Lines, k: usize) -> bool { let p = k / 2; !t.nodes.is_empty() && t.nodes[p >> 6] >> (p & 63) & 1 == 1 }

/// an object's rows: `start[row]`..`start[row + 1]` in `refs`
pub struct Rows<'a> { pub start: &'a [i32], pub refs: &'a [i32], pub polygon: bool }

#[inline]
fn arc_into(s: &mut dyn Stream, t: &Lines, a: i32) {
    let xy = t.xy;
    if a >= 0 {
        let a = a as usize;
        let (mut k, e) = (2 * t.at[a] as usize, 2 * t.at[a + 1] as usize - 2);
        if marked() && k < e { s.point(xy[k] as f64, xy[k + 1] as f64, 0.0); }
        let m = marked() && !t.nodes.is_empty();
        while k < e { s.point(xy[k] as f64, xy[k + 1] as f64, 0.0); if m && inner(t, k) { s.point(xy[k] as f64, xy[k + 1] as f64, 0.0); } k += 2; }
    } else {
        let r = !a as usize;
        let (mut k, e) = (2 * t.at[r + 1] as isize - 2, 2 * t.at[r] as isize);
        if marked() && k > e { s.point(xy[k as usize] as f64, xy[k as usize + 1] as f64, 0.0); }
        let m = marked() && !t.nodes.is_empty();
        while k > e { let u = k as usize; s.point(xy[u] as f64, xy[u + 1] as f64, 0.0); if m && inner(t, u) { s.point(xy[u] as f64, xy[u + 1] as f64, 0.0); } k -= 2; }
    }
}
#[inline]
fn arc_end(s: &mut dyn Stream, t: &Lines, a: i32) {
    let k = if a >= 0 { 2 * t.at[a as usize + 1] as usize - 2 } else { 2 * t.at[!a as usize] as usize };
    s.point(t.xy[k] as f64, t.xy[k + 1] as f64, 0.0);
    if marked() { s.point(t.xy[k] as f64, t.xy[k + 1] as f64, 0.0); }
}

/// one row into the stream (geom.js trace)
pub fn trace(s: &mut dyn Stream, t: &Lines, g: &Rows, row: usize) {
    let refs = g.refs;
    let (mut j, e) = (g.start[row] as usize, g.start[row + 1] as usize);
    if j == e { return; }
    if g.polygon {
        let mut open = false;
        while j < e {
            if refs[j] == POLY { s.polygon_end(); open = false; j += 1; continue; }
            if !open { s.polygon_start(); open = true; }
            s.line_start();
            while refs[j] != RING { arc_into(s, t, refs[j]); j += 1; }
            s.line_end(); j += 1;
        }
    } else {
        while j < e {
            s.line_start();
            let mut a = 0;
            while refs[j] != RING { a = refs[j]; arc_into(s, t, a); j += 1; }
            arc_end(s, t, a); s.line_end(); j += 1;
        }
    }
}

/// arcs, each a line of its own (geom.js traceArcs)
pub fn trace_arcs(s: &mut dyn Stream, t: &Lines, arcs: &[i32]) {
    for &a in arcs { s.line_start(); arc_into(s, t, a); arc_end(s, t, a); s.line_end(); }
}
