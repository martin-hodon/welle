// mol.js -- a MOLECULE from the way the notes write it, laid out in 3D and drawn as balls and sticks, turning.
//
// THE NOTATION (README: Molecules), as the notes already wrote most of it, kept minimal:
//   CH3-CH2-COOH        groups joined by bonds: - single (also none: CH3OH), = double, # triple; a group is an atom
//                        and its hydrogens (CH3, NH2, OH, H2C); COOH, CHO, CO (in a chain: C=O), COO, CN, NO2 as usual
//   C(=O)  CH(CH3)2     a branch on the atom before it, so many times;  (CH3)2S=O  branches before their atom
//   NH2-(CH2)5-NH2      a unit so many times in the chain;  (CH2-OH)2  two of them joined (HO-CH2-CH2-OH)
//   {C6}  {CCNCC}       an aromatic ring (benzene; pyrrole), its atoms counted or listed; <C5O> a ring without
//                        double bonds (a sugar's); a listed atom may have a branch: {CCC(=O)CCC(=O)}
//   {C6}(-OH)2-CH3      a ring's branches on its atoms in turn (1, 2...); the chain on through it from the opposite atom
//                        (NH2-{C6}-COOH: para)
//   {C6}|{C6}           rings fused on an edge (naphthalene; the third of {C6}|{C6}|{C6} opposite: anthracene; of
//                        {C6}|{C6}\{C6} beside it: phenanthrene; a steroid <C6>|<C6>\<C6>/<C5>);
//   {C6}|NH-CH=CH       a chain closing a ring on the last ring's edge (indole)
//   R-CH2-OH  -CH2-OH   R: the rest (a group as written alone has an R before it);  NH4.NO3  apart (ions)
//   SF6  CO2  HCN       a formula alone: its one central atom with the rest round it
// The aromatic rings' double bonds are placed afterwards (the most that fit the atoms' valences: Kekulé), and every
// atom not given its hydrogens gets those its valence leaves.
// THE SHAPE: bonds as springs of the atoms' covalent radii (shorter double, shorter still triple), each atom's
// neighbours spread by its electron pairs (2: a line, 3: a plane at 120°, 4: a tetrahedron), the rest pushed apart.

const VAL = { H: [1], C: [4], N: [3, 4, 5], O: [2], S: [2, 4, 6], P: [3, 5], B: [3], Si: [4], F: [1], Cl: [1, 3, 5, 7], Br: [1, 3, 5], I: [1, 3, 5, 7],
  Se: [2, 4, 6], As: [3, 5], Xe: [2, 4, 6], R: [1] };
const OUTER = { N: 5, P: 5, As: 5, O: 6, S: 6, Se: 6, F: 7, Cl: 7, Br: 7, I: 7, Xe: 8 };          // (their lone pairs: what is left / 2)
const RAD = { H: 0.31, C: 0.76, N: 0.71, O: 0.66, S: 1.05, P: 1.07, B: 0.84, Si: 1.11, F: 0.57, Cl: 1.02, Br: 1.2, I: 1.39, Se: 1.2, As: 1.19, Xe: 1.4, R: 0.8 };
export const CPK = { H: "#f4f4f4", C: "#4a4a4a", N: "#3b5bdb", O: "#e03131", S: "#e8b923", P: "#f08c00", B: "#ffa8a8", Si: "#d8b48c", F: "#8ce99a",
  Cl: "#40c057", Br: "#a52a2a", I: "#862e9c", Se: "#f59f00", As: "#9c36b5", Xe: "#3bc9db", R: "#adb5bd" };
// (a ball's radius, Å: the atom's covalent radius scaled down, so balls keep their relative sizes -- hydrogen small, iodine
// big -- and the bonds between them stay seen)
const ball = (el) => 0.4 * (RAD[el] ?? 1) + 0.04;
// a bond's look by its kind, not by its atoms: the colour and the width of each line (and how many lines; aromatic: a line
// and a dashed one), the same in the drawing and in the panel's key
export const BOND = {
  1: { name: "single", color: "#868e96", width: 4.2, off: [0] },
  2: { name: "double", color: "#0c8599", width: 2.8, off: [-4, 4] },
  3: { name: "triple", color: "#862e9c", width: 2.4, off: [-6, 0, 6] },
  ar: { name: "aromatic", color: "#e8590c", width: 2.8, off: [-3.4, 3.4] },
};
export const bondKind = (b) => b.ar ? "ar" : Math.min(3, Math.max(1, b.o));
const SYM = /^(Cl|Br|Si|Se|As|Xe|[HCNOSPBFIR])/;

// ---- reading -----------------------------------------------------------------------------------------------------------
class Reader {
  constructor() { this.atoms = []; this.bonds = []; }
  atom(el, h = null) { this.atoms.push({ el, h, nb: [] }); return this.atoms.length - 1; }
  // the atom a next one bonds to: the one before it, where it has no room left (C=O-NH2, C=OO-CH3, -CH-OH-CH3: on the C)
  anchor(a, o = 1) { const x = a == null ? null : this.atoms[a]; return x && x.nb.length === 1 && this.room(a) < o ? x.nb[0] : a; }
  room(a) { const x = this.atoms[a]; return (VAL[x.el]?.[0] ?? 4) - (x.h ?? 0) - this.bonds.reduce((s, b) => s + (b.a === a || b.b === a ? b.o : 0), 0); }
  bond(a, b, o = 1, arom = false) { if (a == null || b == null || a === b) return; this.bonds.push({ a, b, o, arom }); this.atoms[a].nb.push(b); this.atoms[b].nb.push(a); }
  // a chain: units joined by bonds, from `prev` (the atom before it, or null); returns { first, last }
  chain(s, prev = null, order = 1) {
    let i = 0, first = null, last = prev, ring = null, pending = [], bondO = order;
    const attach = (a) => { for (const [sub, o] of pending) { const f = this.chain(sub, null).first; this.bond(a, f, o); } pending = []; };
    while (i < s.length) {
      const c = s[i];
      if (c === "-" || c === "–") { bondO = 1; i++; continue; }
      if (c === "=") { bondO = 2; i++; continue; }
      if (c === "#" || c === "≡") { bondO = 3; i++; continue; }
      if (c === ".") { bondO = 0; i++; continue; }
      if (c === "|" || c === "\\" || c === "/") {             // (fused on the last ring's edge: a ring, or a chain closing one)
        if (!ring) throw "no ring to fuse on";
        const [x, y] = ring.edge(c); i++;
        if (s[i] === "{" || s[i] === "<") { const j = match(s, i); ring = this.ring(s.slice(i + 1, j), s[i] === "{", [x, y]); i = j + 1; last = ring.exit(); continue; }
        let j = i; while (j < s.length && !"|\\/".includes(s[j])) j++;
        const n0 = this.bonds.length, r = this.chain(s.slice(i, j), x, 1);
        if (r.last == null) throw "empty bridge";
        this.bond(r.last, y, 1);
        if (ring.arom) for (const b of this.bonds.slice(n0)) b.arom = true;   // (closing an aromatic ring: aromatic too, indole's)
        i = j; continue;
      }
      if (c === "{" || c === "<") {
        const j = match(s, i); ring = this.ring(s.slice(i + 1, j), c === "{");
        const entry = ring.atoms[0];
        if (last != null && bondO > 0) { this.bond(this.anchor(last, bondO), entry, bondO); ring.entered = true; }
        if (first == null) first = entry;
        attach(entry); bondO = 1; i = j + 1;
        while (s[i] === "(") { const k = match(s, i), n = count(s, k + 1); for (let t = 0; t < n.n; t++) ring.sub(s.slice(i + 1, k), this); i = n.end; }
        last = ring.exit(); continue;
      }
      if (c === "(") {
        const k = match(s, i), n = count(s, k + 1), inner = s.slice(i + 1, k);
        const next = s[n.end];
        if (next && /[A-Z{<]/.test(next) && (last == null || /[-=#.]/.test(s[i - 1]))) { for (let t = 0; t < n.n; t++) pending.push(lead(inner)); i = n.end; continue; }   // (branches before their atom)
        if (first == null && n.end >= s.length && prev == null) {   // (the whole: so many joined at their first atoms)
          let a0 = null; for (let t = 0; t < n.n; t++) { const r = this.chain(inner); if (a0 != null) this.bond(a0, r.first, 1); else first = r.first; a0 = r.first; last = r.last; }
          i = n.end; continue;
        }
        const at = this.anchor(last);
        if (bondO !== 1 || s[i - 1] === "-" || last == null || this.room(at) < n.n) {   // (a unit in the chain, so many times: COOH(CH2)7CH3)
          for (let t = 0; t < n.n; t++) { const r = this.chain(inner, last, bondO); if (first == null) first = r.first; last = r.last; bondO = 1; }
          i = n.end; continue;
        }
        for (let t = 0; t < n.n; t++) { const [sub, o] = lead(inner); const r = this.chain(sub, null); this.bond(at, r.first, o); }   // (a branch)
        i = n.end; continue;
      }
      if (/[A-Z]/.test(c)) {                                     // (a group: CH3, COOH, H2C, AsCl2...)
        let j = i; while (j < s.length && /[A-Za-z0-9]/.test(s[j])) j++;
        this.mid = last != null || /[-=#]/.test(s[j] ?? "");       // (-CO- in a chain: a carbonyl)
        const g = this.group(s.slice(i, j));
        if (last != null && bondO > 0) this.bond(this.anchor(last, bondO), g.first, bondO);
        if (first == null) first = g.first;
        attach(g.first); last = g.last; bondO = 1; ring = null; i = j; continue;
      }
      throw "unexpected " + c;
    }
    return { first, last };
  }
  // a group written together: atoms in a row joined, hydrogens on the atom before (or after, at the start), an atom
  // counted (Cl2) round the one before; COOH and the like as they are meant
  group(t) {
    const parts = []; let m;
    for (let k = 0; k < t.length;) {
      if (!(m = SYM.exec(t.slice(k)))) throw "not an atom: " + t.slice(k);
      k += m[1].length; let d = ""; while (/\d/.test(t[k] ?? "")) d += t[k++];
      parts.push([m[1], d ? +d : 1]);
    }
    let first = null, last = null, hLead = 0;
    for (let k = 0; k < parts.length; k++) {
      const [el, n] = parts[k], word = parts.slice(k).map((p) => p[0] + (p[1] > 1 ? p[1] : "")).join("");
      if (el === "H") { if (last == null) hLead += n; else this.atoms[last].h = (this.atoms[last].h ?? 0) + n; continue; }
      if (el === "C" && (/^COOH$|^CHO$/.test(word) || word === "COO" && (last != null || this.mid))) {   // (C(=O)OH, C(=O)O-, C(=O)H)
        const c = this.atom("C", 0); this.bond(c, this.atom("O", 0), 2);
        if (last != null) this.bond(last, c); if (first == null) first = c;
        if (word.startsWith("CHO")) { this.atoms[c].h = 1; return { first, last: c }; }
        const o = this.atom("O", word === "COOH" ? 1 : 0); this.bond(c, o);
        return { first, last: o };
      }
      if (el === "C" && word === "CO" && (last != null || this.mid)) {
        const c = this.atom("C", 0); this.bond(c, this.atom("O", 0), 2);   // (-CO-: a carbonyl)
        if (last != null) this.bond(last, c); if (first == null) first = c;
        return { first, last: c };
      }
      if (n > 1 && el !== "C" || n > 1 && last != null) {         // (Cl2 round the atom before; at the start: round the next)
        const anchor = last ?? null;
        for (let r = 0; r < n; r++) { const a = this.atom(el); if (anchor != null) this.bond(anchor, a); else (this.lead ??= []).push(a); }
        continue;
      }
      if (n > 1) throw "a count without an atom to hang on";
      const a = this.atom(el, hLead || null); hLead = 0;
      if (last != null) this.bond(last, a); if (first == null) first = a;
      if (this.lead?.length) { for (const b of this.lead) this.bond(a, b); this.lead = []; }
      last = a;
    }
    if (first == null && hLead === 1) first = last = this.atom("H");   // (H-C(=O)-...: a hydrogen alone)
    if (first == null) throw "no atom";
    return { first, last };
  }
  // a ring: its atoms counted ({C6}, <C5O>) or listed ({CCNCC}, {CCC(=O)CCC(=O)}); fused, its first two are the edge's
  ring(spec, arom, shared = null) {
    const units = []; let k = 0, m;
    while (k < spec.length) {
      if (!(m = SYM.exec(spec.slice(k)))) throw "not a ring atom: " + spec.slice(k);
      k += m[1].length; let d = ""; while (/\d/.test(spec[k] ?? "")) d += spec[k++];
      let br = []; while (spec[k] === "(") { const j = match(spec, k); br.push(spec.slice(k + 1, j)); k = j + 1; }
      for (let r = 0; r < (d ? +d : 1); r++) units.push([m[1], r === 0 ? br : []]);
    }
    if (units.length < 3) throw "a ring of fewer than 3";
    const atoms = units.map(([el], i) => shared && i < 2 ? shared[i] : this.atom(el));
    for (let i = 0; i < atoms.length; i++) { const a = atoms[i], b = atoms[(i + 1) % atoms.length]; if (!(shared && i === 0)) this.bond(a, b, 1, arom); }
    if (shared && arom) for (const b of this.bonds) if ((b.a === shared[0] && b.b === shared[1]) || (b.a === shared[1] && b.b === shared[0])) b.arom = true;
    units.forEach(([, br], i) => { for (const sub of br) { const [s2, o] = lead(sub); this.bond(atoms[i], this.chain(s2).first, o); } });
    const R = this, ring = { atoms, arom, fused: shared ? 0 : null, used: new Set(shared ? [0, 1] : []), entered: false,
      // (the edge the next ring shares: | the one opposite the edge this one shares (anthracene), \ and / those beside
      // it, turning one way or the other (phenanthrene; a steroid's A|B\C/D))
      edge(how = "|") { const n = atoms.length, i = this.fused == null ? n - 2 : how === "\\" ? 2 % n : how === "/" ? n - 2 : Math.floor(n / 2);
        this.used.add(i); this.used.add((i + 1) % n); return [atoms[i], atoms[(i + 1) % n]]; },
      free() {                                                       // (the next atom with room: one not taken yet, else any -- fructose's C2)
        const n = atoms.length;
        for (const fresh of [true, false]) for (let i = this.entered ? 1 : 0; i < n + 1; i++) {
          const j = i % n; if ((!fresh || !this.used.has(j)) && R.room(atoms[j]) > 0) { this.used.add(j); return atoms[j]; }
        }
        throw "no free ring atom";
      },
      sub(sub, rd) { const [s2, o] = lead(sub); const a = this.free(), r = rd.chain(s2); rd.bond(a, r.first, o); },
      exit() { const n = atoms.length; if (this.entered && !this.used.has(Math.floor(n / 2))) { this.used.add(Math.floor(n / 2)); return atoms[Math.floor(n / 2)]; } return this.free(); } };
    if (shared) ring.fused = 0;
    return ring;
  }
  free(a) { const x = this.atoms[a]; return Math.max(...(VAL[x.el] || [4])) - (x.h ?? 0) - this.bonds.reduce((s, b) => s + (b.a === a || b.b === a ? b.o : 0), 0); }
}
const match = (s, i) => { const open = s[i], shut = { "(": ")", "{": "}", "<": ">" }[open]; let d = 0;
  for (let j = i; j < s.length; j++) { if (s[j] === open) d++; else if (s[j] === shut && --d === 0) return j; } throw "unclosed " + open; };
const count = (s, i) => { let d = ""; while (/\d/.test(s[i] ?? "")) d += s[i++]; return { n: d ? +d : 1, end: i }; };
const lead = (s) => s[0] === "=" ? [s.slice(1), 2] : s[0] === "#" ? [s.slice(1), 3] : s[0] === "-" ? [s.slice(1), 1] : [s, 1];

// the text as a molecule, or null (not one the notation reads, or not small)
export function molecule(text) {
  let s = String(text).trim().replace(/\s+/g, "").replace(/[–−]/g, "-");
  if (!s || /n$/.test(s) || /[^A-Za-z0-9()\[\]{}<>|\\/=#\-.≡]/.test(s)) return null;
  if (s[0] === "-") s = "R" + s;
  s = s.replace(/C6H[45]/g, "{C6}").replace(/=OO(?![a-z])/g, "=O-O");  // (phenyl as often written: C6H5-CH3; an ester's C=OO)                                    // (a group as written alone: on the rest)
  try {
    const rd = new Reader();
    if (!/[-=#(){}<>|\\/.]/.test(s) && !star(rd, s)) rd.chain(s);
    else if (!rd.atoms.length) rd.chain(s);
    return finish(rd);
  } catch (e) { return null; }
}
// a formula alone (SF6, CO2, CHCl3): its one atom of count 1 that can hold the rest (the most bonds) in the middle
function star(rd, s) {
  const parts = []; let k = 0, m;
  while (k < s.length) { if (!(m = SYM.exec(s.slice(k)))) throw "no"; k += m[1].length; let d = ""; while (/\d/.test(s[k] ?? "")) d += s[k++]; parts.push([m[1], d ? +d : 1]); }
  const heavy = parts.filter(([e]) => e !== "H"), ones = heavy.filter(([, n]) => n === 1);
  if (heavy.length === 1 && heavy[0][1] === 1 || ones.length === 1 && heavy.every(([e, n]) => n === 1 ? true : VAL[e]?.[0] === 1 || e === "O")) {
    const [c] = ones.length === 1 ? ones[0] : heavy[0], centre = rd.atom(c, 0);
    const oxo = c !== "C" && c !== "O" && parts.some(([e]) => e === "O"), O = [];   // (an oxoacid's hydrogens on its oxygens: H-O-N(=O)=O)
    for (const [e, n] of parts) if (e !== "H") for (let r = 0; r < (e === c && n === 1 ? 0 : n); r++) { const a = rd.atom(e, 0); rd.bond(centre, a); if (e === "O") O.push(a); }
    const nH = parts.filter(([e]) => e === "H").reduce((t, [, n]) => t + n, 0);
    for (let r = 0; r < nH; r++) rd.bond(oxo && O[r] != null ? O[r] : centre, rd.atom("H", 0));
    rd.atoms[centre].h = 0; rd.raise = true; return true;
  }
  if (parts.length === 2 && heavy.length === 2 && heavy.every(([, n]) => n === 1)) {   // (CO, NO, ClF: two atoms, no hydrogen)
    const x = rd.atom(parts[0][0], 0), y = rd.atom(parts[1][0], 0); rd.bond(x, y, s === "CO" ? 3 : 1);   // (carbon monoxide's C≡O)
    rd.raise = true; return true;
  }
  if (heavy.length === 1 && heavy[0][1] <= 4) {                   // (H2O2, N2H4, C2H2: a chain of the one kind)
    let prev = null; for (let r = 0; r < heavy[0][1]; r++) { const a = rd.atom(heavy[0][0]); rd.bond(prev, a); prev = a; }
    rd.hTotal = parts.filter(([e]) => e === "H").reduce((t, [, n]) => t + n, 0); return true;
  }
  rd.raise = true; return false;                                    // (CH3OH, HCN: as a group, its bonds raised where both ends lack one)
}
function finish(rd) {
  const A = rd.atoms, B = rd.bonds;
  if (A.length < 2 || A.length > 90) return null;
  const sum = (a) => B.reduce((s, b) => s + (b.a === a || b.b === a ? b.o : 0), 0);
  const cap = (a) => { const v = VAL[A[a].el] || [4], u = sum(a) + (A[a].h ?? 0); return (v.find((x) => x >= u) ?? v.at(-1)) - u; };
  // the aromatic rings' double bonds: as many as fit (each atom one at most, where its valence has room)
  const free = (a) => (VAL[A[a].el]?.[0] ?? 4) - sum(a) - (A[a].h ?? 0);
  const cand = B.filter((b) => b.arom && b.o === 1);
  const best = { n: -1, set: [] }, used = new Set(), cur = [];
  const go = (k) => {
    if (cur.length + (cand.length - k) <= best.n) return;
    if (k === cand.length) { if (cur.length > best.n) { best.n = cur.length; best.set = cur.slice(); } return; }
    const b = cand[k];
    if (!used.has(b.a) && !used.has(b.b) && free(b.a) > 0 && free(b.b) > 0) { used.add(b.a); used.add(b.b); cur.push(b); go(k + 1); cur.pop(); used.delete(b.a); used.delete(b.b); }
    go(k + 1);
  };
  if (cand.length <= 40) go(0);
  for (const b of best.set) b.o = 2;
  // (a formula alone: O=C=O, H-C#N; S, P, N as high as they go: O=S(=O)(OH)2)
  const most = (a) => Math.max(...(VAL[A[a].el] || [4])) - sum(a) - (A[a].h ?? 0);
  if (rd.raise) for (let pass = 0; pass < 2; pass++) for (const b of B) {
    while (b.o < 3 && most(b.a) > 0 && most(b.b) > 0 && A[b.a].el !== "H" && A[b.b].el !== "H" && (A[b.a].el === "O" || A[b.b].el === "O" ? b.o < 2 : true)) b.o++;
  }
  if (rd.hTotal != null) {                                          // (bonds raised till the hydrogens left are those written)
    const left = () => A.reduce((t, x, a) => t + (x.el === "H" ? 0 : Math.max(0, cap(a))), 0);
    for (const b of B) while (left() > rd.hTotal && b.o < 3 && free(b.a) > 0 && free(b.b) > 0) b.o++;
  }
  for (let a = 0, n = A.length; a < n; a++) {                     // (the hydrogens: as written, else what the valence leaves)
    if (A[a].el === "H" || A[a].el === "R") continue;
    const h = A[a].h ?? Math.max(0, cap(a));
    for (let r = 0; r < h; r++) { const x = rd.atom("H"); B.push({ a, b: x, o: 1 }); A[a].nb.push(x); A[x].nb.push(a); }
  }
  for (const b of B) if (!A[b.a].nb.includes(b.b)) { A[b.a].nb.push(b.b); A[b.b].nb.push(b.a); }
  if (A.filter((x) => x.el !== "H").length < 1) return null;
  return { atoms: A.map((x) => ({ el: x.el })), bonds: B.map((b) => ({ a: b.a, b: b.b, o: b.o, ar: !!b.arom })), nb: A.map((x) => [...new Set(x.nb)]) };
}
// what it is made of: C2H6O
export function formulaOf(m) {
  const n = {}; for (const a of m.atoms) n[a.el] = (n[a.el] || 0) + 1;
  const keys = Object.keys(n).sort((a, b) => (a === "C" ? -2 : a === "H" ? -1 : 0) - (b === "C" ? -2 : b === "H" ? -1 : 0) || a.localeCompare(b));
  return n.C ? keys.map((k) => k + (n[k] > 1 ? n[k] : "")).join("") : Object.keys(n).sort().map((k) => k + (n[k] > 1 ? n[k] : "")).join("");
}

// ---- the shape ---------------------------------------------------------------------------------------------------------
// the ideal places of 2..6 electron groups round an atom, as unit vectors: the neighbours take them in this order (a
// bipyramid's two ends first, so its lone pairs go round the middle; an octahedron's opposite pairs, so two lone pairs
// end opposite)
const T = Math.sqrt(1 / 3), Q = Math.sqrt(3) / 2;
const IDEAL = {
  1: [[1, 0, 0]],
  2: [[1, 0, 0], [-1, 0, 0]],
  3: [[1, 0, 0], [-0.5, Q, 0], [-0.5, -Q, 0]],
  4: [[T, T, T], [T, -T, -T], [-T, T, -T], [-T, -T, T]],
  5: [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-0.5, Q, 0], [-0.5, -Q, 0]],
  6: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]],
};
export function layout(m) {
  const n = m.atoms.length;
  const order = Array.from({ length: n }, () => new Map());
  for (const b of m.bonds) { order[b.a].set(b.b, b.o); order[b.b].set(b.a, b.o); }
  const arom = new Set(m.bonds.filter((b) => b.ar).flatMap((b) => [b.a + ":" + b.b, b.b + ":" + b.a]));
  const len = (a, b) => (RAD[m.atoms[a].el] ?? 1) + (RAD[m.atoms[b].el] ?? 1) - (arom.has(a + ":" + b) ? 0.12 : [0, 0, 0.12, 0.2][order[a].get(b) ?? 1]);
  // flat: an sp2 atom (a double or aromatic bond) in its neighbours' plane, and a double bond's neighbours in one plane
  const sp2 = (a) => [...order[a].values()].some((o) => o === 2) || m.bonds.some((b) => b.ar && (b.a === a || b.b === a));
  const flat = [];                                                  // [plane a, b, c; the atom on it]
  m.nb.forEach((nb, c) => { if (nb.length === 3 && sp2(c)) flat.push([nb[0], nb[1], nb[2], c]); });
  for (const b of m.bonds) if (sp2(b.a) && sp2(b.b)) {           // (conjugated too: styrene's, an acid's, anthraquinone's)
    const na = m.nb[b.a].filter((x) => x !== b.b), nb = m.nb[b.b].filter((x) => x !== b.a);
    if (na.length) for (const x of nb) flat.push([na[0], b.a, b.b, x]);
    if (nb.length) for (const x of na.slice(1)) flat.push([nb[0], b.b, b.a, x]);
  }
  const springs = [];                                               // [a, b, length, stiffness]
  for (const b of m.bonds) springs.push([b.a, b.b, len(b.a, b.b), 1]);
  const near = Array.from({ length: n }, () => new Set()), straight = [];   // ([a, c, b, where c is from a to b])
  m.nb.forEach((nb, c) => {
    // (its ELECTRON GROUPS: its neighbours (σ bonds) and its lone pairs, at the ideal angles of so many -- 2 a line, 3 a
    // triangle 120°, 4 a tetrahedron 109.5°, 5 a trigonal bipyramid 90°/120°, 6 an octahedron 90° -- the real ones'
    // small differences (water's 104.5°) left out. The neighbours take the shape's places first, the lone pairs the rest:
    // a bipyramid's lone pairs round its middle (SF4 a seesaw, ClF3 a T), an octahedron's opposite (XeF4 a square).
    // An atom in a flat ring with a lone pair (pyrrole's N) counts 3: its pair is in the ring's π system)
    const bonds = [...order[c].values()].reduce((s, o) => s + o, 0);
    const lone = OUTER[m.atoms[c].el] ? Math.max(0, Math.floor((OUTER[m.atoms[c].el] - bonds) / 2)) : 0;
    let groups = Math.min(6, nb.length + lone);
    if (groups === 4 && lone && sp2(c)) groups = 3;
    const dirs = groups >= nb.length ? IDEAL[groups] : null;
    for (let i = 0; i < nb.length; i++) for (let j = i + 1; j < nb.length; j++) {
      const a = nb[i], b = nb[j]; near[a].add(b); near[b].add(a);
      if (!dirs) continue;
      const la = len(c, a), lb = len(c, b), cos = dirs[i].reduce((s, v, q) => s + v * dirs[j][q], 0);
      springs.push([a, b, Math.sqrt(la * la + lb * lb - 2 * la * lb * cos), 3]);
      if (cos < -0.99) straight.push([a, c, b, la / (la + lb)]);   // (180°: the middle atom pulled onto the line too, a spring's pull being weak there)
    }
  });
  for (const b of m.bonds) { near[b.a].add(b.b); near[b.b].add(b.a); }
  // (atoms three bonds apart (ethane's H…H) not pushed apart either: pushed, they bent the angles at the atoms between)
  for (const b of m.bonds) for (const x of m.nb[b.a]) for (const y of m.nb[b.b]) if (x !== b.b && y !== b.a && x !== y) { near[x].add(y); near[y].add(x); }
  // relaxed from a few starts (a ring folded the wrong way stays so), the one of the least strain kept
  let best = null;
  for (let seed = 1; seed <= (n < 50 ? 4 : 2); seed++) {
    let r = seed * 9301;
    const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647 - 0.5);
    const P = Array.from({ length: n }, (_, i) => [Math.cos(i * 2.4) * Math.sqrt(i + 1) + rnd(), Math.sin(i * 2.4) * Math.sqrt(i + 1) + rnd(), rnd()]);
    const e = relax(P, springs, flat, near, straight);
    if (!best || e < best.e) best = { e, P };
  }
  const P = best.P, c = [0, 1, 2].map((q) => P.reduce((s, p) => s + p[q], 0) / n);
  return P.map((p) => p.map((v, q) => v - c[q]));
}
function relax(P, springs, flat, near, straight = []) {
  const n = P.length; let step = 0.1, strain = 0;
  for (let it = 0; it < 1600; it++) {
    const F = P.map(() => [0, 0, 0]);
    for (const [a, b, L, k] of springs) {
      const d = [P[b][0] - P[a][0], P[b][1] - P[a][1], P[b][2] - P[a][2]], r = Math.hypot(...d) || 1e-6, f = k * (r - L) / r;
      if (it === 1599) strain += k * (r - L) ** 2;
      for (let q = 0; q < 3; q++) { F[a][q] += f * d[q]; F[b][q] -= f * d[q]; }
    }
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      if (near[a].has(b)) continue;
      const d = [P[b][0] - P[a][0], P[b][1] - P[a][1], P[b][2] - P[a][2]], r2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + 0.01;
      if (r2 > 25) continue;
      const f = -0.35 / (r2 * Math.sqrt(r2));
      for (let q = 0; q < 3; q++) { F[a][q] += f * d[q]; F[b][q] -= f * d[q]; }
    }
    for (const [a, b, c, x] of flat) {                              // (x onto the plane of a, b, c; they the other way)
      const u = [0, 1, 2].map((q) => P[b][q] - P[a][q]), v = [0, 1, 2].map((q) => P[c][q] - P[a][q]);
      const nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...nn);
      if (L < 1e-6) continue;
      const d = ((P[x][0] - P[a][0]) * nn[0] + (P[x][1] - P[a][1]) * nn[1] + (P[x][2] - P[a][2]) * nn[2]) / (L * L), f = 0.5 * (it > 250);
      if (it === 1599) strain += d * d * L * L;
      for (let q = 0; q < 3; q++) { F[x][q] -= f * d * nn[q]; for (const y of [a, b, c]) F[y][q] += f * d * nn[q] / 3; }
    }
    for (const [a, c, b, t] of straight) for (let q = 0; q < 3; q++) {
      const d = 0.8 * (P[a][q] + (P[b][q] - P[a][q]) * t - P[c][q]);
      F[c][q] += d; F[a][q] -= d * (1 - t); F[b][q] -= d * t;
    }
    if (it < 250) for (let a = 0; a < n; a++) F[a][2] += (it % 2 ? 0.02 : -0.02) * ((a * 31) % 7 - 3) / 3;   // (out of the plane it began in)
    for (let a = 0; a < n; a++) for (let q = 0; q < 3; q++) P[a][q] += Math.max(-0.3, Math.min(0.3, step * F[a][q]));
    if (it > 600) step *= 0.997;
  }
  return strain;
}

// ---- drawing: a canvas that turns (drag to turn it yourself; double-click: hydrogens hidden or shown) --------------------
export function viewer(m, { w = 320, h = 260, spin = true } = {}) {
  const cv = document.createElement("canvas"), dpr = devicePixelRatio || 1;
  cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + "px"; cv.style.height = h + "px"; cv.className = "mol3d";
  cv.title = "drag to turn · double-click: hydrogens hidden or shown";
  const g = cv.getContext("2d"), P = m.pos ??= layout(m), R0 = Math.max(1.5, ...P.map((p) => Math.hypot(...p))) + 0.6;
  let yaw = 0.6, pitch = -0.35, drag = null, hideH = false, raf = 0, last = performance.now(), spun = spin;
  const draw = () => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), s = Math.min(w, h) / (2.15 * R0);
    const Q = P.map(([x, y, z]) => { const x1 = cy * x + sy * z, z1 = -sy * x + cy * z; const y2 = cp * y - sp * z1, z2 = sp * y + cp * z1; return [w / 2 + x1 * s, h / 2 - y2 * s, z2]; });
    const shown = (a) => !(hideH && m.atoms[a].el === "H");
    const items = [];
    // (a bond drawn before BOTH its atoms: its depth the farther atom's, less a little, so each atom covers the bonds it
    // holds; any other atom still sorts by its own depth)
    for (const b of m.bonds) if (shown(b.a) && shown(b.b)) items.push({ z: Math.min(Q[b.a][2], Q[b.b][2]) - 0.01, b });
    m.atoms.forEach((a, i) => { if (shown(i)) items.push({ z: Q[i][2], i }); });
    items.sort((p, q) => p.z - q.z);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    // (the background looked up once a second, not each frame: a style lookup up the page's tree is not free)
    const now = performance.now();
    if (!cv._bg || now - cv._bgAt > 1000) { cv._bg = backdrop(cv, matchMedia("(prefers-color-scheme: dark)").matches); cv._bgAt = now; }
    const bg = cv._bg;
    for (const it of items) {
      if (it.b) {
        // (the kind's lines (BOND), each with an edge of the page's background drawn under all of them first: lines side
        // by side stay apart instead of merging into one wide band, and a bond in front cuts what is behind it)
        const { a, b } = it.b, k = BOND[bondKind(it.b)], ar = k === BOND.ar, [x1, y1] = Q[a], [x2, y2] = Q[b];
        const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
        const line = (d, dash) => { g.beginPath(); g.moveTo(x1 + nx * d, y1 + ny * d); g.lineTo(x2 + nx * d, y2 + ny * d); g.setLineDash(dash ? [3, 3] : []); g.stroke(); };
        g.lineCap = "butt"; g.strokeStyle = bg; g.lineWidth = k.width + 2;
        k.off.forEach((d, i) => { if (!(ar && i === 1)) line(d, false); });
        g.strokeStyle = k.color; g.lineWidth = k.width;
        k.off.forEach((d, i) => line(d, ar && i === 1));
        g.setLineDash([]);
      } else {
        // (a ball flat in its element's colour with a darker rim: no glare, the colour read as it is)
        const el = m.atoms[it.i].el, [x, y, z] = Q[it.i], r = ball(el) * s * (1 + z * 0.04 / R0), c = CPK[el] ?? "#e64980";
        g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        g.lineWidth = 1.2; g.strokeStyle = shadeOf(c); g.stroke();
        if (!["C", "H", "O", "N"].includes(el) && r > 7) { g.fillStyle = el === "S" || el === "F" || el === "Cl" ? "#222" : "#fff"; g.font = `600 ${Math.round(r * 0.9)}px system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(el, x, y + 0.5); }
      }
    }
  };
  let wasIn = false;
  const tick = (t) => {
    // (the canvas may be put in the page after the first frame is asked for; once it was in and is gone, the turning ends)
    if (cv.isConnected) wasIn = true; else if (wasIn) { raf = 0; return; }
    if (!cv.offsetParent) { last = t; raf = requestAnimationFrame(tick); return; }   // (its box closed: not drawn meanwhile)
    if (spun && !drag) yaw += (t - last) * 0.0005;
    last = t; draw(); raf = requestAnimationFrame(tick);
  };
  cv.onpointerdown = (e) => { drag = [e.clientX, e.clientY, yaw, pitch]; cv.setPointerCapture(e.pointerId); spun = false; };
  cv.onpointermove = (e) => { if (!drag) return; yaw = drag[2] + (e.clientX - drag[0]) * 0.01; pitch = Math.max(-1.5, Math.min(1.5, drag[3] + (e.clientY - drag[1]) * 0.01)); };
  cv.onpointerup = () => { drag = null; };
  cv.ondblclick = () => { hideH = !hideH; };
  if (spin) raf = requestAnimationFrame(tick); else draw();
  cv.redraw = draw;
  return cv;
}
// the colour behind the canvas (the first box round it with a background of its own)
function backdrop(node, dark) {
  for (let e = node.parentElement; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c && c !== "transparent" && !/,\s*0\)$/.test(c)) return c; }
  return dark ? "#1a1b1e" : "#fff";
}
const shadeOf = (hex) => { const n = parseInt(hex.slice(1), 16), k = 0.55; return `rgb(${(n >> 16) * k | 0},${((n >> 8) & 255) * k | 0},${(n & 255) * k | 0})`; };
