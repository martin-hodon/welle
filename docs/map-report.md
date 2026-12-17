# Map review -- 2026-11-29

Three rounds, each from headless screenshots of the page at 1400×900, at 390×844 (a phone) and in dark mode, plus checks
run in the page (the flag library, the units, load sizes and draw times). First what was done to the flags, then what
the rounds found, most useful first. Nothing here is committed.

## Done: flags of parts, not outlines

- **Rebuilt from logical parts:** 25 emblems, each made of shields, charges, rings, discs and shared motifs, instead of
  traced polygons or one generic shape. data/flags.txt went from 509 to 399 kB, and every rebuilt emblem is closer to
  its blazon than before.
  - **Traces replaced:**
    - Portugal: quinas, the armillary sphere as tilted rings, castles. 7.1k → 1.2k characters.
    - Moldova: `md-eagle`, `aurochs`, the shield. About 33k → 1.6k.
    - Romania: the same eagle, a quartered shield.
    - Fiji: cross, leopard, palm, `dove`, `bananas`. About 33k → 1.5k.
    - Liechtenstein: the princely hat. About 11k → 1.1k.
    - Bermuda: lion and `bm-wreck`. 11.6k → 0.8k.
    - Dominican Republic: laurel and palm, ribbons, shield, Bible. 17.5k → 1.1k.
    - Kyrgyzstan: sun, tunduk. 4.7k → 0.35k.
    - Tajikistan: crown and stars. 2.3k → 0.44k.
    - Belarus: the ornament transcribed from the official drawing's orthogonal outlines, as one quarter mirrored and flipped.
  - **Drawn properly where they had only been sketched:** Corsica (`moor-head`), Macau (`mo-lotus`), Utah (the 2024
    flag), Argentina's and Uruguay's `sol-de-mayo`, AR-arms, BO-arms, ZA-arms, US-arms.
    - US-arms: its stripes were horizontal; the blazon has them vertical.
  - **Removed:** 35 traced layer motifs (md-e*, fj-e*, li-e*, pt-e*, bm-arms-*, do-arms-*).
- **New flag:** Saba (XS).
- **Library change:** a `ring` or `disc` now takes `rot`, so a ring with `size w,h` turns into a tilted ellipse.
- **Verified:** 1054 definitions, `lib.errors` empty, each renders; none is over 5,000 characters.
- **Docs:** README, code/html/flags.html and code/tools/map/flagraster.py's docstring are updated.
  - Tracing is now only for figures that aren't made of parts: Andalusia's Hercules (`es-an-*`) and Zambia's eagle.

## Flags still to do

- **Missing:**
  - Sint Eustatius (XE): blue, red border, white-edged triangles, the island in green, a gold star.
  - British Indian Ocean Territory (IO): canton, wavy stripes, palm and crown. The parts already exist (@GB, @palm, @crown).
- **Partial sets of state flags** (states with a flag / all states). The near-complete ones are worth finishing:
  - UAE 6/7, Pakistan 6/7, Ethiopia 11/12, France 11/13, Venezuela 23/25, Bosnia 1/3.
  - Nigeria 2/37, Sweden 1/21 and Italy 6/20 are far from complete. Because the flag game offers only countries with
    more than one state flag, Sweden doesn't appear there.
- **Still traced** (candidates for rebuilding from parts): `lion`, `dragon`, the eagles, `harp`, `es-pillars`,
  `ec-arms`, `bn-crest`, `kh-angkor`, `sa-shahada`, `sz-shield`, the `gq-*` tree, `tm-guls`.
  - Eswatini's shield and Cambodia's Angkor are the most regular, so they'd gain most.
- **Small:**
  - Vaud (CH-VD) lacks its motto.
  - San Marino's arms are tiny on its flag.

## Map: what the rounds found

### Data
1. **Gaza Strip and West Bank have no population.** They show as blank in rankings and in the headcount game,
   although they are home to about 5 million people. They are the only two inhabited units without one; the others
   without are islets and disputed strips.
2. **Historical names:** the 1914 view labels Russia "RUSSIA (SOVIET UNION)". A historical label should be the name
   of the day: the Russian Empire.

### Load and performance
3. **All three detail copies load at the start:** `world.txt` 9.6 MB, `small/` 4.0 MB and `xsmall/` 1.7 MB, plus the
   full `transport.txt` (2.8 MB) and `rivers.txt` (2.1 MB) on the whole-globe view.
   - That's 25 MB decoded over 63 requests before the first zoom. Heap is ~100 MB.
   - Loading the full copies only when zoomed in (as the city maps already do) would cut first load by more than half,
     which matters most on a phone.
4. **Redraw is fine:** 10 rotations in 114 ms, about 11 ms a frame.

### UX
5. **City dots cover country labels.**
   - Home view: INDIA reads "INDI" under the Delhi/Mumbai dots; "DEMOCRATIC REPUBLIC OF THE CONGO" loses its C under
     Kisangani; PERU and TURKEY sit on dots.
   - Fix: a country label should push away dots that aren't capitals, or the label placer should treat dots as obstacles.
6. **The phone scale bar has no label.** At 390 px wide, only a bare tick shows bottom-left.
7. **The scale bar overlaps the info panel.** With a long info list open (e.g. a war's events), the bar sits on top of
   the panel's last rows; it should move right of the panel or hide.
8. **A war isn't shown when found.** Searching "Napoleonic Wars" lists 69 events and draws the moves, but the globe
   stays on Africa, so every marker is crowded at the top edge.
   - Like a country, a war should fly to its events' bounds.
   - The date jumps to the series' start (1803), yet the first event listed is Lodi, 1796. One of the two is wrong.
9. **The historical map lights none of the four map buttons.** In "history" mode none of political / geography /
   zones / biomes is lit, so nothing tells you which map you're on.
   - It also turns rivers and natural on and cities off without saying so.
   - It should have a button of its own (or a lit "history" state), and it should keep the user's layers.
10. **The search's "in the notes (welle)" list is noisy.**
    - Paris gives ten one-line hits, cut off mid-word, with a stray "Paris:" (airports).
    - It needs fewer rows: group them by section, show the section name first, and give each row two lines.
11. **Rankings truncate long names** ("Democratic Republic of the C…"). A tooltip or a second line would fix it.
12. **Time zones are hard to tell apart in dark mode.** Neighbouring zones over land are close shades: all of Africa
    is blue-teal. The sea's UTC labels show only where there's open sea (UTC+1 to +3 are missing over Africa and Europe).
    - Fix: alternate the lightness between neighbouring zones, and put the hour label on the land too, at the slice's
      edge of the globe.
13. **No keyboard control of the map:** no arrows to pan, no +/− to zoom; only R rolls the panel up.
14. **The address doesn't follow you.** `#find=` and `#proj=` are read but never written, so a view or a selection
    can't be shared or bookmarked by copying the address bar.
    - groups have "copy link"; the same is worth doing for the selection.

### Games
15. **Scores aren't kept.** No best score, streak or history per game; a game ends with its tally and is forgotten.
    - A best per game and place, kept in localStorage like the rankings' settings, would give a reason to replay.
16. **"Show", "Again" and "New game" are unclear.**
    - "Show" gives the answer away: it should say "Give up" or "Reveal".
    - "Again" (same game) shows before any round is played.
17. **Name flag shows the flag only, in the corner.**
    - After an answer, flying to the country (as Name shape does) would teach where it is.
    - A "flags of a continent" scope would be gentler than the whole world's 245.
18. **New game ideas, from data already on the map:**
    - **Flag → state:** pick which highlighted state a flag belongs to. The state flags are there.
    - **Time-zone game:** "what time is it in Kathmandu?" using zones.js.
    - **Order the dates:** arrange three events or wars in time.
    - **Draw the river:** the river layer has the data to test it.
    - **Higher/lower on crops and mining**, now that stats.json exists.
19. **The flag game's country list hides Sweden and Italy-style sets** (see the partial sets above). It could show
    every country with any state flag and pad the rest with plain shapes.

### Robustness
20. **`startGame` doesn't guard against an unknown style:** it reads `selectedOptions[0]` unguarded. This only bites a
    stale saved style, but one guard line would cover it.

## Order I'd take them in
Data first (1, 2), then the label and scale-bar fixes (5–7), a war flying to its events (8), lazy loading the full
copies (3), then the games' best scores and button names (15, 16), then the rest.
