# Night sky

The sky over any place on Earth at any moment from 3000 BC to 3000 AD: the stars to magnitude 8 with their names,
the 88 constellations (figures, IAU boundaries, areas), the planets Mercury to Neptune, a horizon, and the conditions
outside (light pollution, haze, clouds, what stands round the horizon). The Sun and the Moon are left out: the sky is
always shown as at night.

    python3 -m http.server 8796 --bind 127.0.0.1 --directory ~/store/apps/welle     # then http://127.0.0.1:8796/sky.html

(`code/html/sky.html` fetches `generated/sky/*.csv`, which a browser does not do from `file://`.)

## The page

- **Place:** a city (the map app's cities: 100,000+ people, and capitals), latitude and longitude, or *Here*
  (the device's location). The first visit starts at the city the device's time zone is named after.
- **Time:** `YYYY-MM-DD HH:MM` in a zone: this device's (its rules for the date, including daylight saving), the
  place's local mean time, UTC, or UTC + hours. Years are astronomical (`0` is 1 BC, `-0479` is 480 BC). Dates
  before 1582-10-15 are in the Julian calendar, as astronomers and historians give them. There are steps of
  10 minutes to a year, and time can run at real time up to a day a second. The line below says the calendar, UT,
  the local sidereal time and ΔT.
- **Conditions:**
  - **Sky:** the Bortle class 1–9, which sets the faintest star seen at the zenith (7.8 at a dark site … 3.8 in
    an inner city), the sky's glow (darker overhead, brighter and browner over the horizon) and how much of the
    Milky Way shows (all of it at class 1, none from class 5).
  - **Air:** extinction, 0.12 to 0.7 magnitudes per air mass. A star dims as `k · (airmass − 1)` towards the
    horizon (Kasten & Young's air mass), so at 10° a star of 3 drops to about 4.2 in average air.
  - **Clouds:** 0–100 % of the sky. They are a drifting layer, an even haze of the cover towards the horizon,
    dark at a dark site and lit orange over a city, and they dim or hide what is behind them.
  - **Horizon:** sea or flat plain, open country, hills, forest clearing, town (roofs) or mountain valley. Whatever
    is below its outline is hidden.
- **Show** (always; unticked, the figure and names show only for what the pointer is over or what is selected):
  - constellation figures, areas (each a colour, no two neighbours alike), boundaries and names;
  - star names, planet names;
  - the ecliptic, an equatorial grid, an altitude/azimuth grid;
  - the Milky Way;
  - solid ground (off: the ground goes see-through and what is below the horizon shows dimmed, at its catalogue
    brightness).
- **Look:** as a person standing there sees it: a fixed field 100° across the screen's longer side, with no zoom.
  Drag to turn your head (or the arrow keys), or N, E, S, W, *Up* (straight overhead). *Find* goes to a star (by name or designation:
  `Sirius`, `α CMa`, `61 Cyg`), a planet or a constellation (Latin or English name).
- **Pointing** at a star shows its name, its constellation's figure and the names of that constellation's stars;
  at a planet, its name; at empty sky, the figure and names of the constellation there.
- **A click** selects it (a second click on it lets it go). A star or planet shows:
  - its magnitude, and what it is seen as through the air and clouds (or that it is too faint to see there);
  - its azimuth and altitude, and RA/Dec of the date;
  - when it rises, culminates (how high) and sets, over a flat horizon in the chosen zone.

  For a planet it also gives its distance, the share of the disc lit, the angle from the Sun and, for Saturn, the
  rings' tilt. A click elsewhere picks the constellation the point lies in (by the IAU boundaries) and shows its
  area, its brightest star and how many of its stars are visible.

Stars are drawn by brightness: the brighter, the larger, with a glow for the brightest. Their colour comes from
B−V, paler the fainter they are, as the eye sees colour only in bright stars. With *Star names* ticked, names
show for the stars brighter than magnitude 2.8. Settings and the view are kept in the browser (`localStorage`), but the time
is not.

## How positions are worked out (`code/js/sky/astro.js`)

- **Time:**
  - ΔT (TT − UT) from Espenak & Meeus' polynomials: hours in antiquity (4.7 h in 480 BC).
  - Sidereal time from Meeus 12.4.
  - Calendar ↔ Julian day after Meeus ch. 7.
- **Stars:** catalogue place at J2000, moved by proper motion (linear on the sphere), precessed to the date with
  the IAU 2006 angles (Capitaine et al. 2003), turned to the horizon. Refraction (Saemundsson) lifts objects near
  the horizon by about half a degree. Nutation and aberration (under 40″) are left out.
- **Planets:** Standish & Williams' Keplerian elements for 3000 BC – 3000 AD (JPL, Tables 2a/2b, with the extra
  terms for Jupiter … Neptune). The Earth–Moon barycentre stands for the Earth, and light time is allowed for.
  Magnitudes use the Astronomical Almanac's formulas, with Saturn's rings from their tilt.
- **Constellation boundaries:** Delporte's lines along the B1875 meridians and parallels, the parallels drawn
  degree by degree, then precessed like the stars, so they stay true to the stars at any date.

**Checked** against JPL's DE421 ephemeris (via Skyfield) at 5 dates from 1905 to 2040, for 5 places from 64°N to
34°S:

| | difference from DE421 |
|---|---|
| star positions | under 0.5′ |
| Mercury, Venus, Mars | under 2′ |
| Jupiter … Neptune | under 10′ (Saturn once 21′); JPL's stated error for these elements |
| magnitudes | about 0.1 (more for Mercury and Venus when nearly behind or in front of the Sun) |

Calendar, ΔT and sidereal time match Meeus' examples and NASA's ΔT table. The great conjunctions of Jupiter and
Saturn come out at 0.10° on 2020-12-21/22, and for 7 BC at three passes about 1° apart in late May, early October
and early December (Julian calendar).

## Files

| file | what |
|---|---|
| `code/html/sky.html` | the page (d3-geo draws the lines and areas, clipped to the view, in a stereographic projection) |
| `code/js/sky/astro.js` | the arithmetic, with no page code: time, frames, refraction, extinction, planets, rise and set |
| `generated/sky/stars.csv` | 41,487 stars, magnitude 8 or brighter, brightest first: `hip`, `ra`, `dec` (degrees, J2000), `pmra`, `pmdec` (mas/yr), `mag`, `bv`, `name` (IAU), `desig` (Bayer/Flamsteed), `con` |
| `generated/sky/constellations.csv` | the 88: `abbr`, `name`, `english`, `lines` (polylines of HIP numbers: `-` within one, spaces between) |
| `generated/sky/boundaries.csv` | 781 boundary edges: `a`, `b` (the constellations on either side; `Ser1`/`Ser2` are Serpens' head and tail), `from`, `to` (vertices: a constellation's edges chain into its outline), `kind` (M meridian, P parallel), `ra1`, `dec1`, `ra2`, `dec2` (degrees, B1875) |
| `generated/sky/planets.csv` | the elements and their rates per century, and `b`, `c`, `s`, `f` |
| `generated/sky/places.csv` | 6,627 cities: `name`, `country`, `lat`, `lon` |

Build (standard library only; the downloads are read with `python3 -I`):

    code/tools/sky/fetch.sh                  # local/sky/raw/: HYG, Stellarium's sky culture, JPL's page (33 MB)
    python3 -I code/tools/sky/sky.py         # data/

## Sources and licences

Every source of this data, its licence and the attribution it asks for: `licenses/README.md`.
