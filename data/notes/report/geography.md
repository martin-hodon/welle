# geography -- report

## Structure
files:
- cities (60) -- cities by river: `#River`, `- ` tributary group, `.` = city on tributary/near, `*` = confluence, `[river]`
- continents (135) -- per continent: area, deserts/mountains/waters/peninsulas/others; #Andes block (Colombia)
- countries (71) -- #Latitude bands, #Timezones, #Population bands, #Ethnics (5 countries)
- europe (42) -- historical region - capital pairs, blank-line groups, no headings
- geography (350) -- physical geography: Earth layers, atmosphere, circulation, albedo, wind, clouds, lightning, plates, landforms, volcanoes, biomes, glaciers, erosion, climate change, geomagnetism, salinity, cratons
- map (17) -- projections + Tissot
- mountains (23) -- volcanoes (4 lines) + impact craters by period
- oceans (675) -- regional gazetteer ordered by tectonic plate / plate boundary (seas, islands, ranges, volcanoes); name does not match content
- parks (156) -- natural sights by continent, `[lat/lon]`
- rivers (384) -- `#Continent => sink`, `=River`, lines = sources/tributaries/lakes/mouth, `- ` sub
conventions:
- `#` > `=` everywhere (oceans: `#plate` > `=region`; rivers: `#basin` > `=river`; geography: `#Mountains` > `=volcanoes`)
- geography: `=Craton`, `=Geomorphology` stand alone without `#` parent; `#Earth` twice (1, 13), `#Atmosphere` twice (19, 27)
- oceans/geography `--` as separator line; oceans `--Western` as sub-group label (Alps)
- `Term: fact` mostly; deviations geography:15 `Hydrosphere, water mass` (comma not colon), oceans:506 `Madura, island, northeast` (vs `Laut: island, southeast`)
- coordinates `[lat/lon]`, parks:94 uses `[36,-112]`
- lowercase heading mountains:1 `#volcanoes`, `#impact crater`

## Applied fixes (check with `git diff -- geography`)
geography:29  `at equatest,` -> `at equator,`
geography:43  `30to to 60th` -> `30th to 60th`
geography:47  `desets` -> `deserts`
geography:79  `lower temperate means` -> `lower temperature means`
geography:119  `temperatute:` -> `temperature:`
geography:143  `Carribean` -> `Caribbean`
geography:181  `sinked volcano` -> `sunken volcano`
geography:327  `oevr` -> `over`
oceans:347  `#Carribean / North American` -> `#Caribbean / North American`
oceans:356  `#Carribean / South American` -> `#Caribbean / South American`
rivers:114  `Carpatian` -> `Carpathian`

## Errors (proposed, not applied)
continents:1  `North America: 20M km2` -> `24M km2`  -- NA is ~24.7M km2
continents:120, oceans:6, rivers:5, rivers:10  `Central Massif` -> `Massif Central`  -- usual English name
countries:3  `Balcan` -> `Balkans`  -- spelling
countries:12  `Tunis` -> `Tunisia`  -- country, not city
countries:25  `-3: ... Chile` -> `-4: Chile (-3 summer)` ?  -- Chile standard time is UTC-4
countries:36  `DRC` in 80-100M -> 100-120M  -- DRC ~105-110M (UN 2024)
countries:35  `Ethiopia` in 100-120M -> 120-150M  -- Ethiopia ~130M (UN 2024)
countries:47  `South Sudan` in 13-16M -> 11-12M  -- ~11-12M
countries:28-63  bands look ~2020 data; also moved up: Ghana (~34M), Ivory Coast (~32M), Madagascar (~32M), Sudan (~50M), Afghanistan (~42M), Yemen (~40M), Chad (~20M), Benin (~14M) ?  -- recheck vs one source/year, add `[year]`
countries:65  `#Ethnics` -> `#Ethnic groups`  -- English
europe:12  `Savoy - Turin` -> `Savoy - Chambéry` or `Piedmont - Turin`  -- Turin is Piedmont [REVIEW: ? -- Turin was capital of the Duchy of Savoy from 1563, so the pair is defensible for the Savoyard state; Chambéry only for Savoy proper]
europe:21  `Franconia - Frankfurt` -> `Franconia - Nuremberg/Würzburg` ?  -- Frankfurt = Hesse (only medieval Rhenish Franconia)
europe:30  `Frisia - Utrecht` -> `Frisia - Leeuwarden` ?  -- Utrecht not in Friesland (early-medieval only)
geography:16  `Lithosphere: elastic crust` -> `rigid crust + uppermost mantle`  -- lithosphere includes upper mantle
geography:82  `typhoon in Pacific` -> `typhoon in NW Pacific, cyclone in Indian Ocean`  -- NE Pacific storms are hurricanes
geography:162  `Alpes` -> `Alps`  -- English spelling (French form)
geography:167  `Ridge: chain of mountains` -> `Range: chain of mountains` ?  -- ridge = continuous crest
geography:204  `Beach: eroded by waves` -> move to #Coastal, `deposited by waves`  -- beach is coastal deposition
geography:239  `Cerrado: eastern Brazil` -> `central Brazil`  -- Cerrado is central plateau
geography:240  `- Mediterranean` under Savanna -> under Shrubland  -- maquis/chaparral is shrubland
geography:264  `Aphotic zone: ... minimum sunlight` -> `no sunlight`  -- minimal light = disphotic/twilight zone
geography:280  `Cirque: valley formed by glacier` -> `bowl-shaped hollow at glacier head`  -- valley = U-shaped valley
geography:305  `emissions of CO and SO2` -> `SO2 and NOx`  -- CO does not cause acid rain
geography:318  `Baltic sea: 1.5%` -> `0.7%` ?  -- Baltic mean salinity ~0.7-0.8%
mountains:10  `Lake Bosumtwi: east Africa` -> `Ghana, West Africa`  -- Bosumtwi is in Ghana
oceans:99  `Terich Mir` -> `Tirich Mir`  -- spelling
oceans:131  `Danish straits (Kattegat, Skagerrak)` -> `Danish straits (Øresund, Great Belt, Little Belt) + Kattegat + Skagerrak`  -- K/S are not the straits
oceans:136-145  `North sea:` covers Ireland, Hebrides, Isle of Man, Channel Islands, Celtic sea -> `British Isles` group  -- these are not North Sea
oceans:156, 274  `Kuril islands [Pacific plate]`, `Aleutian Islands [Pacific plate]` ?  -- arcs sit on overriding plate (Okhotsk / N. American)
oceans:242-243  `Colima Volcano` under Sierra Madre Occidental -> `Trans-Mexican Volcanic Belt` (with 245-248)  -- Colima, Orizaba, Popocatépetl, Toluca are TMVB
oceans:291  `Queen Charlotte Islands` -> `Haida Gwaii (Queen Charlotte Islands)`  -- renamed 2010
oceans:299  `Archangel Island` -> `Ángel de la Guarda Island` ?  -- actual Gulf of California island
oceans:333  `Saint Helena island` under Cameroon line -> separate line under #African plate  -- not part of Cameroon line
oceans:515  `Bali (Agang volcano)` -> `Agung`  -- spelling
oceans:631-632  `#Pacific / Eurasian` Kuril–Kamchatka Trench -> `#Pacific / Okhotsk`  -- file puts Kurils on Okhotsk plate (150)
oceans:657  `Aconcagua volcano` -> `Aconcagua`  -- not a volcano
oceans:669  `#Pacific / Cocos` Galapagos -> `#Nazca / Cocos`  -- Galápagos sit on Nazca plate
oceans:221  `#European / North American` -> `#Eurasian / North American`  -- plate name as elsewhere
oceans:213  `Balkan Mountains` under =Aegean plate ?  -- Balkan range is on Eurasian plate
parks:30  `Giant's Causeway, Ireland` -> `Northern Ireland (UK)`  -- political location
parks:37  `Oeschinensee` under Lauterbrunnen -> own line `Kandersteg`  -- not in Lauterbrunnen valley
parks:42  `Ammergau Alps (Garmisch-Partenkirchen)` -> `Werdenfels / Wetterstein + Ammergau Alps` ?  -- Partnach/Höllental/Eibsee are Wetterstein
parks:46  `Walchansee` -> `Walchensee`  -- spelling
parks:50  `Eisriesenwelt` under Berchtesgaden Alps -> `Tennengebirge, Austria`  -- Werfen, other range
parks:66  `Ochtinská Aragonite Cave` under Slovak Paradise -> Slovak Karst / Revúca  -- not Slovak Paradise
parks:70  `Harmanecká Cave` under Low Tatras -> Veľká Fatra ?  -- near Banská Bystrica, not Low Tatras
parks:94  `[36,-112]` -> `[36/-112]`  -- markup like other coords
parks:105  `Chimata Tepui` -> `Chimantá Tepui`  -- spelling
parks:123 vs continents:76  `Kalandula` vs `Calandula`  -- unify spelling
rivers:198  `Arabic sea` -> `Arabian Sea`  -- name (oceans:414 correct)
rivers:180/186/191  `Tian Shan` vs `Tianshan Mountains`  -- unify
rivers:342  `Tahoe Lake` -> `Lake Tahoe`  -- name
rivers:96  `Southern Bug` under =Dnieper ?  -- own river, shares estuary only
rivers:192-193  `Qinghai Lake / Kunlun Mountains` -> `Qilian Mountains` ?  -- lake lies in Qilian/Qinghai Nanshan
rivers:210  Irrawaddy `Tibetan Plateau` ?  -- source in Kachin hills (N Myanmar)
cities:20  `- Nuremberg` -> `- .Nuremberg [Pegnitz]`  -- not on Main
cities:19  `- Bamberg` -> `- .Bamberg [Regnitz]` ?  -- on Regnitz near Main mouth
cities:29-30  `Kassel`, `Fulda` -> `Fulda` sub-group (`- Kassel`, `- Fulda`)  -- on Fulda river, Weser starts at Hann. Münden

## Duplicates / misplaced
- geography:1/13 `#Earth` x2, 19/27 `#Atmosphere` x2 -- merge headers (27 block = circulation -> `#Circulation`)
- geography:217-229 forest notes (coniferous/deciduous, biotic pump, laurel forest) sit under `#Coastal` -> `#Terrestrial biomes`
- geography:132 `#Theories` one line (continental drift) -> into `#Plate tectonics`
- parks:151 `Jebel Shams` (after #Oceania) -> `#Asia`; parks:153-156 `=Dinaric Alps` (Durmitor, Plitvice, Krka) -> `#Europe`
- oceans:591 `Tiwi Islands` + oceans:604 `Melville Island` -- Melville is the main Tiwi island
- oceans:607 + 636 `Micronesia` twice (Pacific plate / Pacific-Philippine) -- ok by plate, note only
- mountains:2-6 volcanoes vs oceans:40,45,58 (Etna, Stromboli, Vesuvius) + oceans:94 region -- duplicated
- mountains:13 Karakul crater = rivers:188 `=Karakul (impact crater)` -- duplicate, rivers is wrong file
- rivers:13 `=Nazaré Canyon` as river headword -- submarine canyon, not a river (or attach as `- ` under a river like other canyons)
- continents (waters/deserts/peninsulas) vs oceans + rivers -- same items in 2-3 files (Great Lakes, Lake Winnipeg, Titicaca, Baikal, Kilimanjaro, Drakensberg ...); continents = summary, oceans/rivers = detail: keep, but no facts only in one
- cities vs life/cities -- different purpose (river geography vs visited cities by country); keep, cross-ref only
- countries #Population vs economy/states GDP bands -- parallel country-band lists, same style; keep apart, same data year
- europe (historical regions) -- Phrygia/Lydia/Thrace/Morea/Macedonia are Anatolia/Greece; file name `europe` too narrow; better in history/ (historical regions)
- nature/geography (11 lines: thermal pollution, tidal bore, Sargassum) -- belongs here (geography/geography #Hydrosphere / oceans)
- geography:33-36 Coriolis also in science/physics:237 -- keep one, cross-ref
- life/airports -- no overlap with geography content

## Gaps
- Antarctica in continents (14M km2, Transantarctic Mts, ice sheet, Vinson)
- continents Europe: Balkan peninsula; Asia: Arabian Sea/Bay of Bengal summary; Oceania/islands
- countries #Timezones: +4 (UAE, Azerbaijan), +5 (Pakistan), +6 (Bangladesh), -4 (Venezuela, Bolivia, Atlantic Canada), -7 (Mountain USA), -10 (Hawaii)
- countries #Population: Kosovo, Palestine, Cyprus, Hong Kong; no source year
- countries: area ranking (Russia, Canada, USA, China, Brazil, Australia)
- rivers: Thames, Shannon, Hudson; Niger/Congo tributaries (Benue, Ubangi, Kasai)
- cities: Rhine Strasbourg, Karlsruhe, Koblenz [Moselle]; Danube Munich [Isar]; Po Piacenza, Cremona
- mountains: highest peaks per continent (Seven Summits) -- scattered in oceans, no overview
- geography: soil types / Köppen climate classes; ocean currents (Gulf Stream, El Niño) -- not found here
- map: geoid/ellipsoid (WGS84), UTM, scale

## Reorganization proposals
small:
1. rename headers: geography `#Earth`(13) -> `#Earth spheres`, `#Atmosphere`(27) -> `#Circulation`
2. move parks:151 to #Asia, parks:153-156 to #Europe
3. move geography:217-229 under `#Terrestrial biomes`; geography:204 Beach to #Coastal
4. delete rivers:188-189 Karakul duplicate (kept in mountains)
5. unify spellings: Massif Central, Tian Shan, Kalandula, coordinate `[lat/lon]`
6. add `[year]` to countries #Population
medium:
7. rename oceans -> `plates` (content is plate-ordered gazetteer); seas are only one item type
8. split mountains: `#volcanoes` lines into oceans (already there), keep file as `craters` or merge craters into geography `#Mountains`/new `#Impact craters`
9. merge nature/geography into geography/geography (#Hydrosphere: tidal bore, thermal pollution; oceans: Sargassum)
10. europe -> history/ (historical regions + capitals) or rename `regions`
larger:
11. geography/geography 350 lines mixes 4 subjects -> split: `earth` (layers, plates, craton, geomagnetism), `atmosphere` (layers, circulation, wind, clouds, lightning, climate change), `landforms` (mountains, volcanoes, fluvial, coastal, glacier, weathering, karst), `biomes` (terrestrial + aquatic; overlap with nature/biology)
12. countries + economy/states: one per-country data layout (population, GDP, timezone, ethnic groups) under geography, economy keeps sectors only

## Review: 58 proposals checked, 0 marked wrong, 1 marked uncertain [2026-10-19]
