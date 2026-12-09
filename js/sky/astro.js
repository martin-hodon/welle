// The sky's arithmetic, without the page: calendar and time scales, frames (precession, the observer's horizon),
// refraction and extinction, the planets' places and magnitudes. Angles are degrees unless a name says otherwise;
// vectors are [x, y, z] unit vectors (equatorial: x to the equinox, z to the north pole; horizontal: north, east, up --
// the order d3 reads [lon, lat] = [azimuth, altitude] in).

export const DEG = Math.PI / 180;
export const J2000 = 2451545.0;
const GREGORIAN = 2299160.5;                    // 1582-10-15 0h: the Julian calendar before it, as astronomers count

const mod = (x, m) => ((x % m) + m) % m;

// --- calendar and time ---------------------------------------------------------------------------------------------

// Julian day of a calendar date (Meeus, Astronomical Algorithms, ch. 7); years astronomical (0 = 1 BC, -499 = 500 BC)
export function julianDay(y, m, d, h = 0, min = 0, s = 0) {
    const day = d + (h + min / 60 + s / 3600) / 24;
    if (m <= 2) { y -= 1; m += 12; }
    const julian = y < 1582 || (y === 1582 && (m < 10 || (m === 10 && d < 15)));
    const a = Math.floor(y / 100), b = julian ? 0 : 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

// the calendar date of a Julian day: {y, m, d, h, min, s, julian}
export function calendar(jd) {
    const z = Math.floor(jd + 0.5), f = jd + 0.5 - z;
    let a = z;
    if (z >= GREGORIAN + 0.5) {
        const al = Math.floor((z - 1867216.25) / 36524.25);
        a = z + 1 + al - Math.floor(al / 4);
    }
    const b = a + 1524, c = Math.floor((b - 122.1) / 365.25), dd = Math.floor(365.25 * c), e = Math.floor((b - dd) / 30.6001);
    const d = b - dd - Math.floor(30.6001 * e), m = e < 14 ? e - 1 : e - 13, y = m > 2 ? c - 4716 : c - 4715;
    let sec = Math.round(f * 86400);
    if (sec === 86400) sec = 86399;               // (never roll a date over by rounding)
    return { y, m, d, h: Math.floor(sec / 3600), min: Math.floor(sec / 60) % 60, s: sec % 60, julian: z < GREGORIAN + 0.5 };
}

// TT - UT in seconds: Espenak & Meeus' polynomials (NASA's Five Millennium Canon of Solar Eclipses), -1999 ... 3000
export function deltaT(jd) {
    const y = 2000 + (jd - J2000) / 365.25;
    const lt = (u) => -20 + 32 * u * u;
    let t;
    if (y < -500) return lt((y - 1820) / 100);
    if (y < 500) { t = y / 100; return 10583.6 - 1014.41 * t + 33.78311 * t ** 2 - 5.952053 * t ** 3 - 0.1798452 * t ** 4 + 0.022174192 * t ** 5 + 0.0090316521 * t ** 6; }
    if (y < 1600) { t = (y - 1000) / 100; return 1574.2 - 556.01 * t + 71.23472 * t ** 2 + 0.319781 * t ** 3 - 0.8503463 * t ** 4 - 0.005050998 * t ** 5 + 0.0083572073 * t ** 6; }
    if (y < 1700) { t = y - 1600; return 120 - 0.9808 * t - 0.01532 * t ** 2 + t ** 3 / 7129; }
    if (y < 1800) { t = y - 1700; return 8.83 + 0.1603 * t - 0.0059285 * t ** 2 + 0.00013336 * t ** 3 - t ** 4 / 1174000; }
    if (y < 1860) { t = y - 1800; return 13.72 - 0.332447 * t + 0.0068612 * t ** 2 + 0.0041116 * t ** 3 - 0.00037436 * t ** 4 + 0.0000121272 * t ** 5 - 0.0000001699 * t ** 6 + 0.000000000875 * t ** 7; }
    if (y < 1900) { t = y - 1860; return 7.62 + 0.5737 * t - 0.251754 * t ** 2 + 0.01680668 * t ** 3 - 0.0004473624 * t ** 4 + t ** 5 / 233174; }
    if (y < 1920) { t = y - 1900; return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4; }
    if (y < 1941) { t = y - 1920; return 21.20 + 0.84493 * t - 0.076100 * t ** 2 + 0.0020936 * t ** 3; }
    if (y < 1961) { t = y - 1950; return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547; }
    if (y < 1986) { t = y - 1975; return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718; }
    if (y < 2005) { t = y - 2000; return 63.86 + 0.3345 * t - 0.060374 * t ** 2 + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5; }
    if (y < 2050) { t = y - 2000; return 62.92 + 0.32217 * t + 0.005589 * t ** 2; }
    if (y < 2150) return lt((y - 1820) / 100) - 0.5628 * (2150 - y);
    return lt((y - 1820) / 100);
}

// Greenwich mean sidereal time of a Julian day (UT), degrees (Meeus 12.4)
export function gmst(jdUT) {
    const d = jdUT - J2000, t = d / 36525;
    return mod(280.46061837 + 360.98564736629 * d + 0.000387933 * t * t - t * t * t / 38710000, 360);
}

// --- vectors and frames --------------------------------------------------------------------------------------------

export const vec = (lon, lat) => [Math.cos(lat * DEG) * Math.cos(lon * DEG), Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG)];
export const lonLat = (v) => [mod(Math.atan2(v[1], v[0]) / DEG, 360), Math.asin(Math.max(-1, Math.min(1, v[2]))) / DEG];
export const apply = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
export const transpose = (M) => [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]];
export function mul(A, B) {
    const C = new Array(9);
    for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) C[3 * i + j] = A[3 * i] * B[j] + A[3 * i + 1] * B[3 + j] + A[3 * i + 2] * B[6 + j];
    return C;
}

// precession from the mean equator and equinox of J2000 to those of a date, T Julian centuries (TT) from J2000:
// IAU 2006 (Capitaine et al. 2003, P03) angles zeta, z, theta; a few arcseconds a century from J2000, a small part of a
// degree five millennia away
export function precession(T) {
    const as = DEG / 3600;
    const zeta = (2.650545 + T * (2306.083227 + T * (0.2988499 + T * (0.01801828 + T * (-0.000005971 + T * -0.0000003173))))) * as;
    const z = (-2.650545 + T * (2306.077181 + T * (1.0927348 + T * (0.01826837 + T * (-0.000028596 + T * -0.0000002904))))) * as;
    const th = T * (2004.191903 + T * (-0.4294934 + T * (-0.04182264 + T * (-0.000007089 + T * -0.0000001274)))) * as;
    const cz = Math.cos(zeta), sz = Math.sin(zeta), cZ = Math.cos(z), sZ = Math.sin(z), ct = Math.cos(th), st = Math.sin(th);
    return [cz * ct * cZ - sz * sZ, -sz * ct * cZ - cz * sZ, -st * cZ,
            cz * ct * sZ + sz * cZ, -sz * ct * sZ + cz * cZ, -st * sZ,
            cz * st, -sz * st, ct];
}

// the equator of date seen from a place: local sidereal time and latitude -> [north, east, up]
export function horizon(lst, lat) {
    const cl = Math.cos(lst * DEG), sl = Math.sin(lst * DEG), cp = Math.cos(lat * DEG), sp = Math.sin(lat * DEG);
    return [-sp * cl, -sp * sl, cp,
            -sl, cl, 0,
            cp * cl, cp * sl, sp];
}

// J2000 equator -> galactic coordinates (x to the galactic centre, z to the north galactic pole; Hipparcos 1997)
export const GALACTIC = [-0.0548755604, -0.8734370902, -0.4838350155,
                         0.4941094279, -0.4448296300, 0.7469822445,
                         -0.8676661490, -0.1980763734, 0.4559837762];

// the mean obliquity of the ecliptic of a date (T centuries TT from J2000; Lieske 1977)
export const obliquity = (T) => 23.4392911 - T * (0.0130042 + T * (0.00000016 - T * 0.000000504));

// the equinox B1875.0, which the IAU's constellation boundaries are drawn on: B1875 -> J2000 is precession's inverse
export const B1875 = 2405889.258550475;
export const fromB1875 = () => transpose(precession((B1875 - J2000) / 36525));

// --- the air ---------------------------------------------------------------------------------------------------------

// refraction (Saemundsson 1986): a true altitude to the apparent one, at 10 °C and 1010 hPa
export function apparent(alt) {
    const h = Math.max(alt, -1.5);
    return alt + 1.02 / Math.tan((h + 10.3 / (h + 5.11)) * DEG) / 60;
}

// air mass at an apparent altitude (Kasten & Young 1989): 1 at the zenith, 38 on the horizon
export const airmass = (alt) => { const h = Math.max(alt, 0); return 1 / (Math.sin(h * DEG) + 0.50572 * (h + 6.07995) ** -1.6364); };

// --- the planets -----------------------------------------------------------------------------------------------------

// planets.csv rows (Standish & Williams: Keplerian elements, mean ecliptic and equinox J2000) as numbers
export function elements(rows) {
    return rows.map((r) => { const p = { name: r.name }; for (const k in r) if (k !== "name") p[k] = +r[k]; return p; });
}

// heliocentric ecliptic (J2000) position in au, T centuries (TDB ~ TT) from J2000
export function heliocentric(p, T) {
    const a = p.a + p.da * T, e = p.e + p.de * T, I = (p.I + p.dI * T) * DEG, L = p.L + p.dL * T;
    const peri = p.peri + p.dperi * T, node = p.node + p.dnode * T;
    const w = (peri - node) * DEG, O = node * DEG;
    let M = L - peri + p.b * T * T + p.c * Math.cos(p.f * T * DEG) + p.s * Math.sin(p.f * T * DEG);
    M = mod(M + 180, 360) - 180;
    const es = e / DEG;
    let E = M + es * Math.sin(M * DEG);
    for (let i = 0; i < 30; i++) {
        const dE = (M - (E - es * Math.sin(E * DEG))) / (1 - e * Math.cos(E * DEG));
        E += dE;
        if (Math.abs(dE) < 1e-7) break;
    }
    const x = a * (Math.cos(E * DEG) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E * DEG);
    const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
    return [(cw * cO - sw * sO * cI) * x + (-sw * cO - cw * sO * cI) * y,
            (cw * sO + sw * cO * cI) * x + (-sw * sO + cw * cO * cI) * y,
            sw * sI * x + cw * sI * y];
}

const EPS0 = 23.43928 * DEG;                    // J2000's obliquity, as Standish's ecliptic is J2000's
const toEquator = (v) => [v[0], Math.cos(EPS0) * v[1] - Math.sin(EPS0) * v[2], Math.sin(EPS0) * v[1] + Math.cos(EPS0) * v[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => Math.hypot(a[0], a[1], a[2]);
const LIGHT_DAY_PER_AU = 0.0057755183;
const SATURN_POLE = vec(40.589, 83.537);        // the rings' pole, ICRF (IAU WGCCRE)

// visual magnitude: r from the Sun, d from the Earth (au), phase angle i (degrees) -- the Astronomical Almanac's
// formulas (1984, as in Meeus ch. 41); Saturn's with the rings' tilt to the Earth (B) and the Sun-Earth angle in their
// plane (dU)
export function magnitude(name, r, d, i, B = 0, dU = 0) {
    const l = 5 * Math.log10(r * d);
    switch (name) {
        case "Mercury": return -0.42 + l + 0.0380 * i - 0.000273 * i * i + 0.000002 * i ** 3;
        case "Venus": return -4.40 + l + 0.0009 * i + 0.000239 * i * i - 0.00000065 * i ** 3;
        case "Mars": return -1.52 + l + 0.016 * i;
        case "Jupiter": return -9.40 + l + 0.005 * i;
        case "Saturn": { const sB = Math.sin(Math.abs(B) * DEG); return -8.88 + l + 0.044 * Math.abs(dU) - 2.60 * sB + 1.25 * sB * sB; }
        case "Uranus": return -7.19 + l;
        case "Neptune": return -6.87 + l;
    }
}

// the planets seen from the Earth at a Julian day (TT): [{name, v (unit vector, J2000 equator), d, r (au), phase
// (degrees), lit (fraction of the disc), mag, elong (degrees from the Sun)}], light time allowed for
export function planets(els, jdTT) {
    const T = (jdTT - J2000) / 36525;
    const earth = heliocentric(els.find((p) => p.name === "EMBary"), T);
    const sun = toEquator(earth.map((x) => -x));
    const out = [];
    for (const p of els) {
        if (p.name === "EMBary") continue;
        let h = heliocentric(p, T), g = sub(h, earth);
        h = heliocentric(p, T - norm(g) * LIGHT_DAY_PER_AU / 36525);
        g = sub(h, earth);
        const r = norm(h), d = norm(g), R = norm(earth);
        const phase = Math.acos(Math.max(-1, Math.min(1, (r * r + d * d - R * R) / (2 * r * d)))) / DEG;
        const ge = toEquator(g), he = toEquator(h), v = ge.map((x) => x / d);
        let B = 0, dU = 0;
        if (p.name === "Saturn") {
            const toEarth = v.map((x) => -x), toSun = he.map((x) => -x / r);
            B = Math.asin(dot(toEarth, SATURN_POLE)) / DEG;
            const flat = (u) => { const k = dot(u, SATURN_POLE); return sub(u, SATURN_POLE.map((x) => x * k)); };
            const a = flat(toEarth), b = flat(toSun);
            dU = Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (norm(a) * norm(b))))) / DEG;
        }
        const elong = Math.acos(Math.max(-1, Math.min(1, dot(v, sun) / norm(sun)))) / DEG;
        out.push({ name: p.name, v, d, r, phase, lit: (1 + Math.cos(phase * DEG)) / 2, mag: magnitude(p.name, r, d, phase, B, dU), ring: B, elong });
    }
    return out;
}

// --- stars -----------------------------------------------------------------------------------------------------------

// a star's direction at years from J2000, by its proper motion (mas a year: along the RA circle, and in declination)
export function moved(ra, dec, pmra, pmdec, years) {
    const k = years * DEG / 3600000, ca = Math.cos(ra * DEG), sa = Math.sin(ra * DEG), cd = Math.cos(dec * DEG), sd = Math.sin(dec * DEG);
    const v = [cd * ca - k * (pmra * sa + pmdec * sd * ca), cd * sa + k * (pmra * ca - pmdec * sd * sa), sd + k * pmdec * cd];
    const n = norm(v);
    return [v[0] / n, v[1] / n, v[2] / n];
}

// rough RGB of a star's colour from its B-V index (Ballesteros 2012 temperature, then a black body's tint)
export function starColor(bv) {
    bv = Math.max(-0.4, Math.min(2.0, isNaN(bv) ? 0.6 : bv));
    const t = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62)) / 100;
    const r = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332;
    const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -0.0755;
    const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
    return [r, g, b].map((x) => Math.round(Math.max(0, Math.min(255, x))));
}

// when an object of an equatorial direction of date (RA, Dec) next rises, culminates and sets over a flat horizon
// (h0: -0.5667 deg, refraction on the horizon), seen at a local sidereal time and latitude: days from now; rise and
// set null for an object always up (up: true) or never
export function riseSet(ra, dec, lst, lat, h0 = -0.5667) {
    const sid = 360.98564736629;
    const H = mod(lst - ra, 360);
    const transit = mod(-H, 360) / sid;
    const c = (Math.sin(h0 * DEG) - Math.sin(lat * DEG) * Math.sin(dec * DEG)) / (Math.cos(lat * DEG) * Math.cos(dec * DEG));
    const top = 90 - Math.abs(lat - dec);
    if (c < -1) return { transit, top, up: true, rise: null, set: null };
    if (c > 1) return { transit, top, up: false, rise: null, set: null };
    const H0 = Math.acos(c) / DEG;
    return { transit, top, rise: mod(-H0 - H, 360) / sid, set: mod(H0 - H, 360) / sid };
}
