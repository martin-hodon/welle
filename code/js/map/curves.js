// curves.js -- THE LINES DRAWN A LITTLE CURVED (2026-12-11, the user's: "polylines a bit curved, to avoid such sharp lines,
// only when not zooming"). The geometry core's canvas commands (cmd, x, y triples: 0 moveTo, 1 lineTo, 2 closePath) replayed
// onto a canvas or a Path2D -- straight, or, `smooth`, each corner cut by a quadratic curve from the middle of the segment
// before it to the middle of the one after, the corner its control point. A plain script, not a module: the page loads it
// (map.html) and so does each painter (worker.js importScripts), so both draw the same.
// What stays a corner, the curve passing through it exactly:
//   * a NODE -- where arcs meet: the core writes it twice with its marks on (code/rust/mapgeo trace.rs MARK_NODES). So a border two
//     countries share is curved alike in both (only its own points shape it), and their fills meet without a sliver;
//   * a line's ends, and a ring's first point (a node too);
//   * a point whose two segments are both under SHORT pixels (curving it would show nothing; drawn as it is, cheaply).
// A sharp turn (a cape, a spit's end) is rounded too, but more tightly the sharper it is: from 90 to some 135 degrees the cut
// narrows to SHARP pixels, so a cape stays a point (2026-12-11, the user: "some ranges of angles remain edgy" -- turns over 90
// degrees had been kept as corners).
// The rule looks only at a point and its two neighbours, so a line comes out the same whichever way it is traced.
(function () {
  const SHORT = 2.5, SHARP = 3;
  let P = new Float64Array(2048), H = new Uint8Array(1024);
  function grow() { const Q = new Float64Array(P.length * 2); Q.set(P); P = Q; const G = new Uint8Array(H.length * 2); G.set(H); H = G; }
  function flush(p, n, close) {                                    // (a subpath's points P[0..n), hard ones H: drawn)
    if (!n) return;
    if (close && n > 2) {                                          // (a ring: on round to its first point -- a node -- so its last
      if (2 * n + 2 > P.length) grow();                            //  stretch is curved as the same arc is in its neighbour's ring)
      P[2 * n] = P[0]; P[2 * n + 1] = P[1]; H[n] = 1; n++;
    }
    p.moveTo(P[0], P[1]);
    for (let i = 1; i < n; i++) {
      const x = P[2 * i], y = P[2 * i + 1];
      if (i === n - 1 || n < 3) { p.lineTo(x, y); continue; }     // (a line's end, a ring's first point again)
      const ax = x - P[2 * i - 2], ay = y - P[2 * i - 1], bx = P[2 * i + 2] - x, by = P[2 * i + 3] - y;
      const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
      if (H[i] || (la < SHORT && lb < SHORT) || !la || !lb) { p.lineTo(x, y); continue; }
      // (the corner cut from half the segment before to half the one after -- the cuts of two neighbours meet at the
      //  segment's middle; a turn of more than 90 degrees only within SHARP pixels, so a cape stays a point, rounded)
      let ea = la / 2, eb = lb / 2;
      const cos = (ax * bx + ay * by) / (la * lb);
      if (cos < 0) {                                               // (from 90 to 135 degrees the cut narrows smoothly to SHARP)
        const f = Math.max(0, 1 + cos / 0.7);
        ea = Math.min(ea, SHARP + (ea - SHARP) * f); eb = Math.min(eb, SHARP + (eb - SHARP) * f);
      }
      p.lineTo(x - ax / la * ea, y - ay / la * ea);
      p.quadraticCurveTo(x, y, x + bx / lb * eb, y + by / lb * eb);
    }
    if (close) p.closePath();
  }
  // o: the commands (Float32Array), n of its floats; p: a canvas context or a Path2D
  function replay(o, n, p, smooth) {
    if (!smooth) {
      for (let k = 0; k < n; k += 3) { const c = o[k]; if (c === 1) p.lineTo(o[k + 1], o[k + 2]); else if (c === 0) p.moveTo(o[k + 1], o[k + 2]); else p.closePath(); }
      return;
    }
    let m = 0;                                                     // (points of the subpath so far)
    for (let k = 0; k < n; k += 3) {
      const c = o[k];
      if (c === 2) { flush(p, m, true); m = 0; continue; }
      const x = o[k + 1], y = o[k + 2];
      if (c === 0) { flush(p, m, false); m = 0; }
      else if (m && x === P[2 * m - 2] && y === P[2 * m - 1]) { H[m - 1] = 1; continue; }   // (written twice: a node)
      if (2 * m + 4 > P.length) grow();
      P[2 * m] = x; P[2 * m + 1] = y; H[m] = 0; m++;
    }
    flush(p, m, false);
  }
  self.MapCurves = { replay };
})();
