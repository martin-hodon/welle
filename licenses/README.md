# Sources and licences

Everything welle shows that it did not make itself: where it comes from, under what licence, and where it lies here.
This is the one place for it -- the docs in `docs/` point here. Downloads as they came are kept in `local/` (not
committed); what the pages load, derived from them, is in `data/`.

## Attribution (what any copy of welle must say)

- **The map** (`data/map/`, built from OpenStreetMap through Overture Maps and others): "© OpenStreetMap contributors,
  Overture Maps Foundation" -- the derived database is ODbL 1.0.
- **The historical map** (`data/map/history.txt`, `local/map/full/history.topo.json`) keeps its sources' licences:
  CC BY-NC-SA 4.0, "CShapes 2.0, ETH Zurich ICR (Schvitz et al. 2022)" -- not for commercial use, shared alike -- and
  GPL-3.0, "historical-basemaps, A. Ourednik".
- **The sky's stars and constellations** (`generated/sky/stars.csv`, `constellations.csv`, `boundaries.csv`): CC BY-SA 4.0,
  "HYG Database (D. Nash, astronexus); Stellarium's modern sky culture".
- **The voices** (`generated/voices/`): see the table -- CC0, public domain (LibriVox), CMU ARCTIC's and M-AILABS's
  BSD-style licences (their notices below).
- **The Russian books** (`generated/books/ru/`): the texts are public domain, Wikisource's transcriptions CC BY-SA 4.0
  ("Wikisource contributors").

## The map (`data/map/`, `data/flags/`; built by `code/tools/map/` from `local/map/raw/`)

| data | source | licence |
|---|---|---|
| coast, islands | OSM land polygons, [osmdata.openstreetmap.de](https://osmdata.openstreetmap.de/data/land-polygons.html) (the OSM coastline, assembled daily) | ODbL |
| countries, dependencies, states and their borders | [Overture Maps](https://overturemaps.org) divisions, release 2026-09-23.1 (OSM boundary relations; `division_area`, `division_boundary`) | ODbL |
| rivers, lakes | Overture Maps base/water (OSM `waterway=river`, `water=river` areas, lakes and reservoirs) | ODbL |
| cities | OSM `place=city` / `place=town` nodes via Overpass; population from their tag, else Wikidata P1082; the urban population from the English Wikipedia article's infobox (`population_urban`); the classes of a place by a big city from Wikidata (P31) | ODbL / CC0 / CC BY-SA (a number) |
| monuments | Wikidata: visitors per year (P1174), coordinates (P625), kind (P31/P279), Wikipedia articles, World Heritage (P1435) (via WDQS and QLever) | CC0 |
| airports | [OurAirports](https://ourairports.com/data/) (airports, scheduled service); [OpenFlights](https://openflights.org/data) routes (2014) | public domain; ODbL |
| first-class roads | OSM's `highway=trunk` via Overture Maps' transportation theme | ODbL |
| main lines | OSM via Overpass: `highway=motorway`, `highway=trunk` + `maxspeed`, `railway=rail` + `usage=main` / `highspeed=yes`, `man_made=pipeline` + `substance` | ODbL |
| ecoregions, biomes, realms | [RESOLVE Ecoregions 2017](https://ecoregions.appspot.com/) (Dinerstein et al. 2017, *BioScience* 67:534), `code/tools/map/fetch_bio.sh` | CC BY 4.0 |
| mountain ranges beyond Natural Earth's | [GMBA Mountain Inventory v2](https://www.earthenv.org/mountains) (Snethlage, Geschke, Ranipeta, Jetz, Yoccoz, Körner, Spehn, Fischer, Urbach 2022, *Scientific Data* 9:149), "standard" and "broad", `code/tools/map/gmba.py` | CC-BY 4.0 |
| heights (ranges' and valleys' outlines) | [Terrain Tiles on AWS Open Data](https://registry.opendata.aws/terrain-tiles/) (Mapzen/Tilezen; SRTM, GMTED2010, ETOPO1 and others, see its attribution), `code/tools/map/dem.py` | per source: public domain / open (attribution) |
| valleys | Wikidata (via QLever), `local/map/raw/wd_valleys.json` | CC0 |
| historical borders | [CShapes 2.0](https://icr.ethz.ch/data/cshapes/) (Schvitz, Girardin, Rüegger, Weidmann, Cederman, Gleditsch 2022, *Journal of Conflict Resolution* 66:144), the shapes from its shapefile, `status` and `owner` from the copy in its R package, `code/tools/map/fetch_history.sh` | **CC BY-NC-SA 4.0** (non-commercial) |
| historical borders before 1886 | [historical-basemaps](https://github.com/aourednik/historical-basemaps) (A. Ourednik and contributors): the world as mapped for 3000 BC … 1880, `NAME`, `SUBJECTO`, `BORDERPRECISION` | **GPL-3.0** |
| historical events | Wikidata: what an event is (P31/P279), its date (P585, else P580, else P571, with precision and calendar), place (P625, else its location's, P276), what it is part of (P361), Wikipedia articles (via QLever), `code/tools/map/events.py` | CC0 |
| wars and campaigns; rivers' lengths, areas' areas | Wikidata: part of (P361), start and end (P580, P582), what it is (P31); length (P2043), area (P2046), normalised to SI (via QLever) | CC0 |
| tectonic plates | P. Bird 2003, *An updated digital model of plate boundaries*, G³ 4(3):1027 (PB2002), as converted by H. Ahlenius ([fraxen/tectonicplates](https://github.com/fraxen/tectonicplates)), `code/tools/map/fetch_plates.sh` | ODC-By 1.0 |
| time zones | [timezone-boundary-builder](https://github.com/evansiroky/timezone-boundary-builder) 2026f (E. Siroky and contributors; OSM boundaries): which zone each country and state is in; offsets from the IANA tz database (tzdata 2026f) | ODbL; public domain |
| mines | [Wikidata](https://www.wikidata.org) (mines with a place, a country, what they yield and a Wikipedia article) | CC0 |
| crops grown (states, countries) | [MapSPAM 2010 v2.0](https://doi.org/10.7910/DVN/PRFF8V) (IFPRI 2019, *Global Spatially-Disaggregated Crop Production Statistics Data for 2010*), production, all systems, `code/tools/map/stats.py` | CC BY 4.0 |
| smaller crops: fruit, nuts, spices, vegetables (countries) | [FAOSTAT](https://www.fao.org/faostat/en/#data/map/QCL) (FAO, *Crops and livestock products*, bulk download of December 2025), production, latest year to 2024, `code/tools/map/stats.py` | CC BY 4.0 |
| smaller crops (shares of states) | [IBGE SIDRA](https://sidra.ibge.gov.br) tables 1612, 1613 (Brazil, 2023); [Eurostat apro_cpshr](https://ec.europa.eu/eurostat/databrowser/view/apro_cpshr/default/table) with GISCO's NUTS 2021 label points | IBGE open data; CC BY 4.0 |
| dams | [Wikidata](https://www.wikidata.org) (dams with a place and a country, in 4+ Wikipedias or 100 m+ tall) | CC0 |
| mined (countries) | USGS Mineral Commodity Summaries and BGS World Mineral Statistics via [Our World in Data](https://ourworldindata.org/explorers/minerals) (minerals, 2026-11-09) | CC BY 4.0 |
| mined (shares of states) | Jasansky, Lieber, Giljum, Maus 2023, *An open database on global coal and metal mine production*, Scientific Data 10:52 ([Zenodo 7369478](https://doi.org/10.5281/zenodo.7369478)) | CC BY 4.0 |
| voyages, ocean currents | written by hand from the voyages' accounts and the standard maps of the surface currents | -- |
| parks' areas | OSM multipolygons via [QLever](https://qlever.dev/osm-planet) (osm2rdf) | ODbL |
| areas, natural points, river names | [Natural Earth](https://www.naturalearthdata.com) 1:10m physical: marine polygons, geographic regions, elevation points, region points, rivers | public domain |
| flags and coats of arms (`data/flags/`) | drawn here in the flag language (`code/js/flags/flags.js`), after the official drawings; Wikimedia Commons' drawings (`local/map/raw/flags_official/`) are only compared against, never shipped | ours; the emblems themselves are state symbols, mostly public domain |
| the paths of a few emblems (`path "…"` in `data/flags/`) | the official SVG drawings on Wikimedia Commons, their curves taken over as geometry (Kosovo's map, Iran's emblem, Tajikistan's crown, the Suns of May) | public domain (state symbols; Commons' tags) |

## The sky (`generated/sky/`; built by `code/tools/sky/sky.py` from `local/sky/raw/`)

| data | source | licence |
|---|---|---|
| stars | [HYG 4.1](https://github.com/astronexus/HYG-Database) (Hipparcos, Yale Bright Star, Gliese; IAU names) | CC BY-SA 4.0 |
| constellation figures, names, IAU boundaries | Stellarium's [modern sky culture](https://github.com/Stellarium/stellarium/tree/master/skycultures/modern); the boundaries Delporte's (IAU 1930) | CC BY-SA 4.0 |
| planets | E. M. Standish, J. G. Williams, [Approximate Positions of the Planets](https://ssd.jpl.nasa.gov/planets/approx_pos.html), JPL | public (US government work) |
| places | the map's `data/map/cities.csv` | ODbL / CC0 |

## The language trainer (`data/dictionaries/`, `data/rules/`, `generated/books/`, `generated/voices/`, `generated/listen/`)

| data | source | licence |
|---|---|---|
| the dictionaries (`data/dictionaries/LANG/`), the rules (`data/rules/LANG/`), the world model (`data/world/`), the concepts (`data/dictionaries/concepts/`) | written here (seeded from the notes' own lists, `data/notes/languages/`, and the HSK 1-9 word list) | ours |
| word order (`generated/dictionaries/LANG/order.tsv`) | ranked by the [Leipzig Corpora Collection](https://wortschatz.uni-leipzig.de/en/download)'s news corpora (`local/language/LANG/`) -- only the counts are kept | CC BY 4.0 (the corpora) |
| example sentences (`generated/books/LANG/`) | public-domain novels: Project Gutenberg (de: Grimm 77905; en: 345, 120, 139, 35, 236, 2166, 16, 55; es: 2000; fr: 800, 13951, 17989-17992; it: 52484), Karl May Gesellschaft (Winnetou I), ru.wikisource.org (Dostoevsky, Pushkin) -- `local/language/books/README.md` lists each file | public domain; Wikisource's transcriptions CC BY-SA 4.0 |
| the German voice (`generated/voices/de/`) | [Thorsten-Voice](https://www.thorsten-voice.de) (Thorsten Müller), openslr.org/95 | CC0 |
| the English voice (`generated/voices/en/`) | [CMU ARCTIC](http://festvox.org/cmu_arctic/) bdl (Carnegie Mellon University) | BSD-style (CMU ARCTIC's licence: free use with its copyright notice) |
| the Polish voice (`generated/voices/pl/`) | MC Speech (Mateusz Czyżnikiewicz) | CC0 |
| the Italian voice (`generated/voices/it/`) | [M-AILABS](https://www.caito.de/2019/01/03/the-m-ailabs-speech-dataset/) (a LibriVox reader), via z-uo/male-LJSpeech-italian | BSD-style (M-AILABS' licence); the recordings LibriVox, public domain |
| the Spanish, French, Russian, Chinese voices | [CSS10](https://github.com/Kyubyong/css10) (LibriVox readers), via ayousanz/css10-ljspeech-multilingual | public domain (LibriVox); CSS10 Apache-2.0 |
| the listening profiles (`generated/listen/profiles.json`, `net.json`) | measured here on the [Berlin Database of Emotional Speech](http://emodb.bilderbar.info) and [VoxForge](https://www.voxforge.org)'s German | EmoDB free for research; VoxForge GPL (only the trained weights are kept) |
| IPA of the voices' sentences | [espeak-ng](https://github.com/espeak-ng/espeak-ng) (run, not shipped) | GPL-3.0 (the tool) |

## The notes (`data/notes/`, `generated/welle/`)

| data | source | licence |
|---|---|---|
| the notes (`data/notes/`) | written by their owner | ours |
| their pictures (`data/notes/pics/`, `generated/welle/pics/`) | collected with the notes | as each picture's own source says |
| element masses and isotopes (`generated/welle/elements.json`) | [Wikidata](https://www.wikidata.org) via QLever | CC0 |
| the links to the map, the game, the maths and the atlas (`generated/welle/links.json`, `geo.json`, `back.json`) | made here from the map's data and the sibling apps | as the map |

## Code by others (`code/js/lib/`)

| file | project | licence |
|---|---|---|
| `code/js/lib/d3.min.js` | [d3](https://d3js.org) 7.9.0, Mike Bostock | ISC |
| `code/js/lib/d3-geo-projection.min.js` | [d3-geo-projection](https://github.com/d3/d3-geo-projection) 4.0.0, Mike Bostock | ISC |
| `code/js/lib/topojson-client.min.js` | [topojson-client](https://github.com/topojson/topojson-client) 3.1.0, Mike Bostock | ISC |
| `code/js/lib/rbush.min.js` | [rbush](https://github.com/mourner/rbush) 3.0.1, Vladimir Agafonkin | MIT |
| (the sky page) d3 7.9.0 from cdn.jsdelivr.net | d3 | ISC |

Their licence texts: `ISC.txt` and `MIT.txt` beside this file.

## Made here (no outside source)

| data | what it is | licence |
|---|---|---|
| `data/signs/signs.txt` | road signs described as geometry, drawn by `code/js/signs/signs.js`; the designs follow each country's official sign rules (official works of state, not copyrightable as such) | welle's own |
| `data/ui/` | the pages' own words, per language | welle's own |
| `generated/offline/` | the offline bundles: lists of the files above for the service worker (`code/tools/map/offline.py`, `code/tools/deutsch/`) -- no content of their own, each file keeps its own licence | as their files |
