# The map: proposals (2026-12-12)

Written at the end of the 2026-12-12 rebuild (docs/map-rebuild.md "Next rebuild -- the list"), as the user asked:
"in the end write down proposals for even better functionality / speed / UX / beautiful maps". Ordered by what each
brings for its cost; each says what it is, why, and roughly how.

## UX

1. **Presets ("views") instead of switches.** Most visits want one of a handful of looks: *Atlas* (geographical,
   rivers, peaks, names, borders as lines), *Politics* (countries, states, capitals), *Travel* (cities, monuments,
   airports, ports), *Infrastructure* (roads, rails, pipelines, bridges, dams, nuclear), *Earth* (plates, currents,
   biomes), *History*. One row of chips at the top of the panel; the layer groups below stay for fine-tuning, a chip
   marked "custom" once changed. The quick buttons' row of 10 points would then go: today they repeat the boxes.
2. **The selection as its own card.** Today what you chose sits inside the panel (under its buttons). A card of its
   own -- bottom left on a wide screen, a bottom sheet on a phone that can be pulled up -- would leave the panel for
   settings only, and let a phone show the map, the card and nothing else.
3. **The hover line could also be the touch line.** On a phone a long press could fill the same line (what is here),
   without choosing it -- today a tap chooses, which also moves the panel.
4. **A legend that follows the layers.** Each layer on adds its symbols to one legend (a castle, the anchor, a dam,
   the borders' dash-dot...) -- a map key in the panel's About, generated from glyphs.js, so no symbol needs a guess.
5. **Search that also switches.** Typing "ports" or "nuclear" could offer "show the layer" besides the places named
   so; typing a coordinate (48.1 11.6) could go there.
6. **The URL as the whole state.** #view= (Shift+D) already holds the view; writing it on every move (replaceState,
   debounced) would make every link and reload come back exactly, layers included -- the hash today is partial
   (#at, #find, #mode...).
7. **Keyboard map**: ? to list the keys; 1-6 for the presets; G for the grid, B for borders; +/- zoom; arrows turn.

## Functionality

1. **Ports from the World Port Index** (NGA, public domain): ~3,700 ports with their size class and harbour type --
   Wikidata's 574 are the famous ones; the WPI has the working ones (its download answered 503 on 2026-12-11: retry).
   Kind by WPI's harbour type; size by its class; cargo by UNCTAD's Port Liner Shipping Connectivity where known.
2. **Ranges: the part_of listed as far from its whole** (areas.py's log "ranges far from their whole") wants a hand
   look -- GMBA has Mount Athos and the Fruška gora in the Dinaric Alps; a `keep part_of` fix in
   data/map/ranges.more.csv each.
3. **Seas: depth.** GEBCO's bathymetry would give each sea its deepest point and mean depth (a list column) and the
   geographical map shaded shelves (a pale band to 200 m) -- the look of a real atlas.
4. **Rivers: discharge.** Wikidata's P2225 (discharge) where known, else HydroRIVERS' DIS_AV_CMS: a column, the
   line's width by it (today by width_m and lvl), and a list ranked by it.
5. **Borders: disputed and de facto lines** (Natural Earth's disputed areas, Kashmir, Western Sahara...) dashed in
   their own style, their tooltip saying who claims what.
6. **Measure tool**: click two points, the great-circle distance and the line drawn; a third click a path.
7. **Day and night**: the terminator over the map now (or at a chosen moment on the historical map), the cities'
   lights on the night side.

## Speed

1. **The areas build in parts.** areas.py takes ~25 min and ~1.6 GB (3.4 GB with the first try at growing wholes by
   their parts -- fixed by one union per whole): its seas, ranges and other areas are independent after the faces --
   three processes, or caching each kind's result keyed by its inputs' hash, so a change to seas does not redo
   ranges.
2. **rivernet's resume per stage** (RIVERNET_RESUME exists for the dump): a stage's output cached by the hash of its
   code and inputs would let a fix to `joins` rerun in a minute.
3. **The page's first frame**: the light copy (XS) draws first, then S; the point lists load all at once
   (Promise.all over POINT_FILES) -- the layers that are off could load on first use (as citymaps do), ~1.5 MB less
   at start.
4. **Hit-testing on hover** runs the country/state/sea containment (d3.geoContains) on each pause: fine on a desktop;
   a pick buffer (an offscreen canvas of ids drawn with the frame) would make it free and exact, and the same buffer
   could answer clicks.

## Beautiful maps

1. **Relief shading** on the geographical map: a hillshade from a 1 km DEM (GMTED2010, public domain), baked into
   tiles per zoom (the city maps' tile machinery), multiplied over the land's colours -- the single biggest step
   towards an atlas look.
2. **Coastal water tint**: a soft gradient from the coast out (a blurred distance field, or simply the coast drawn
   3-4 times wider and fainter): seas read as seas at every zoom, also in the plain style.
3. **Curved labels** for rivers and ranges along their lines (rivers already have their lines; ranges their
   long axes) -- names in italics along the Andes, the Rhine.
4. **Label priority by importance and space** across layers (one placement pass for cities, seas, ranges, points)
   instead of layer by layer: fewer collisions, the most important always first.
5. **City circles by built-up area** (GHSL's urban centres) instead of population alone: Los Angeles wide,
   Hong Kong compact.
6. **Dark theme polish**: the glyphs' halos and the borders' dash-dot are tuned for light paper; a pass over every
   ink in dark mode (glyphs.js MONUMENT_INK, BRIDGE_INK, PORT_INK...).

## Still open from this rebuild (docs/map-rebuild.md, "The rebuild of 2026-12-12")

1. **58 ranges' part_of** far from their whole (areas.py's log) -- a hand pass over data/map/ranges.more.csv.
2. **Seas' parents**: 103 proposed; the Tasman Sea's (Indian Ocean) and those of seas behind narrow mouths want a
   look; the Arctic Ocean has no water of its own (Natural Earth's outline is all its seas').
3. **Rivers in parts** (151, mapcheck): the Missouri's middle (OSM's ways between its reservoirs), the Balsas'
   Brazilian piece, rivers whose Wikidata mouths make a loop (Comemoração / Pimenta Bueno).
4. **Moving water** near a coast at times shows the plain sea's colour over a sea's own (the Alboran Sea: a band
   along the shore, gone with the layer off) -- its mask read from a frame drawn from another copy.
