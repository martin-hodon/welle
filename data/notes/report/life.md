# life -- report

## Structure
files:
- activity (12) -- hobby verb+noun list, blank-line groups
- airports (146) -- air traffic totals + airports by region: city: name IATA (runways)
- attributes (27) -- character virtues (#Initiative/#Communication/#Integrity) + #Child rules
- car (5) -- automatic transmission P/R/D/N
- cities (121) -- visited/known places by country (=Country, `--` = region break), native names
- colors (82) -- color name: 3-digit hex
- death (78) -- #biomass by kingdom/group + #cause of death (WHO-like % shares)
- dnd (246) -- D&D 5e: abilities, skills, actions, damage types, races, classes, monsters, spells, items
- games (187) -- board/card/paper games, chess-family pieces, puzzles, Pokemon
- house (12) -- appliance/mattress sizes
- mtg (72) -- Magic: The Gathering rules glossary
- names (61) -- given-name cognates + language areas
- rastliny-basic (94) -- non-flowering plants: horsetail, gnetophytes, cycads, ginkgo, conifers, ferns (genus level)
- rastliny-magnolia (30) -- ANA grade + magnoliids
- rastliny-monocots (151), rastliny-eudicots (95, basal eudicots + Caryophyllales/Saxifragales/Vitales), rastliny-fabids (88), rastliny-malvids (71), rastliny-asterids (150)
- rastliny-stats (14) -- crop origin regions (no stats despite name)

conventions:
- generic `#Section` as top level (dnd, games, mtg, death, airports, attributes)
- `=` for top level in cities, death (`=non-diseases` inside `#cause of death` -> `=` is lower than `#` there)
- rastliny-*: `##Order`, family as `#` or `=` (mixed, even in one file); see below
- `[Common name]` after genus (rastliny), `--` group separator (cities, dnd, rastliny), `~` subgroup (monocots palms), `|Carduoideae` subfamily (asterids, only use of `|`), `- ` items in asterids Cornales/Dipsacales only
- deviations:
  - rastliny family level: monocots `#Arecaceae/#Bromeliaceae/#Poaceae/#Araceae` vs `=Asparagaceae/=Orchidaceae/=Liliaceae`; eudicots `#` (Caryophyllales) vs `=` (Ranunculales on); basic `=`, magnolia/fabids/malvids/asterids `#` (malvids Geraniales/Myrtales `=`)
  - order level `#` instead of `##`: eudicots:66 `#Saxifragales`, :80 `#Proteales`, :91 `#Buxales`; malvids:52 `#Geraniales`, :58 `#Myrtales`; basic:89-93 orders `#` under `##Polypodiopsida` (class)
  - empty `Genus: ` with trailing colon: fabids:57,59,60; asterids:3; malvids:59 `=Onagraceae:`
  - empty family headers: asterids:6 `#Nyssaceae`, :134 `#Clethraceae`, :40 `#Campanulaceae`; monocots:131 `#Hydrocharitaceae`
  - airports #Canaries lines 102-105 lack `:` (others `City: name CODE`); airports:44 key `Israel` (country, others city)
  - games: `#board` twice (1, 109)
  - names: area labels mix language families (germanic, italic) with countries (russia, france, egypt) and `czechoslovak`, `greek + russia`
  - cities:104-109 Tel Aviv, Kraków, Wien, Helsinki, Muscat, Nizwa sit under `=Italy` with no own heading
  - cities: native names (Praha, München, Wien) mixed with English (Lisbon, Rome, Athens)

## Applied fixes (check with `git diff -- life`)
games:7  `- 1 queens: straight / diagonal` -> `- 1 queen: straight / diagonal`
death:62  `- chlamidia` -> `- chlamydia`
rastliny-fabids:62  `assymetrical` -> `asymmetrical`
rastliny-monocots:9  `Trachycarpus]` -> `Trachycarpus`  (stray bracket)

## Errors (proposed, not applied)
airports:9  `Tokio:` -> `Tokyo:`  -- German spelling in English file
airports:22  `Shenzen: SZX` -> `Shenzhen: SZX`  -- misspelt city (also economy/transport `Shenzen`)
airports:146  `Buenos Aires: Jorge Newbery AEP` -> add `Ezeiza EZE`  -- main international airport missing
airports:44  `Israel: Ben Gurion TLV` -> `Tel Aviv: Ben Gurion TLV`  -- key is city elsewhere
airports:113  Athens under `#East Europe`  -- southeast, not east; ? move/rename section
games:19  `chess 960 (fisher random)` -> `(Fischer random)`  -- named after Bobby Fischer
games:44  `(after river) 1 diagonal forward` -> `(after river) 1 straight forward or sideways`  -- xiangqi soldier never moves diagonally
games:111  `Carcassone` -> `Carcassonne`  -- game/city name
games:135-152  Types list 17 -> add `- Fairy`  -- 18 types since Gen VI
games:50  `kent` ?  -- unknown game name, check (Kemps?)
dnd:16-20  INT skills -> add `- Investigation`  -- 18th skill missing
dnd:49,55  `Grapple`, `Shove` as actions + `Magic`, `Search/Study` (2024)  -- mixed 2014/2024 rules; in 2024 grapple/shove are Unarmed Strike options of Attack; ? pick one edition
dnd:154  `Hypnotic Pattern: paralysis` -> `charmed + incapacitated`  -- not paralyzed condition ?
mtg:3,16,37,70,71  `casted` -> `cast`  -- past participle of cast
mtg:45  `Flying: only flying creatures can block` -> `only flying/reach creatures can block`  -- contradicts line 50
mtg:13  `Enchantment: no cost to activate` ?  -- enchantments may have activated abilities; better `static/triggered effects`
death:1  `#biomass: 500Gt` -> `#biomass: 550 Gt C`  -- Bar-On 2018 total, unit is Gt carbon
death:3  `bacteria: 45Gt` -> `70Gt` ?  -- Bar-On 2018 estimate 70 Gt C
death:2-14  add `archaea: 7Gt`, `protists: 4Gt` ?  -- kingdoms missing from total
death:46-47  `kidney diseases: 4.5%` / `- diabetes` -> `diabetes and kidney diseases: 4.5%`  -- diabetes is not a kidney disease (WHO groups them)
death:43  `alzheimer: 5%` -> `~3%` ?  -- WHO 2019 Alzheimer+dementias ~1.6M/55M
death:52  `=communicable diseases: 20%` -> `=communicable, maternal, neonatal, nutritional: 20%`  -- lines 75-77 belong to this WHO group
death:53  `respiratory diseases: 7%` -> `respiratory infections: 7%`  -- name clash with line 39
names:20  `Mikko` in `germanic, slavic, italic`  -- Finnish; label or move
names:8  `Matej/Matthew/Matthias/Maciej/Matteo`  -- Matej/Maciej = Matthias, Matthew = Matúš/Mateusz/Matteo; split ?
names:14  `Martin/Marcin: germanic, west slavic` -> add `italic`  -- Martín, Martino
colors:62-63  `navy blue: #009`, `royal blue: #006`  -- royal blue is lighter than navy (#4169e1 ~ #46e); swap/fix
colors:74  `pink: #f06` ?  -- that is hot/deep pink; plain pink ~ #fcd
colors:68  `jade: #0f9` ?  -- jade #00a86b ~ #0a6
rastliny-basic:20  `fleshy round fruit with white seed` -> `fleshy seed coat (no fruit)`  -- gymnosperm, no fruit
rastliny-basic:77  `Tsuga [Hemlock]: western NA + eastern Asia` -> `NA + eastern Asia`  -- T. canadensis eastern NA
rastliny-basic:54  `=Taxaceae: shrubs` -> `shrubs or trees`  -- Taxus baccata tree
rastliny-basic:59  `##Pinales: conifers`  -- Araucariales + Cupressales are conifers too; `Pinaceae only`
rastliny-monocots:122  `=Iridaceae: bulbous` -> `bulbs, corms or rhizomes`  -- Crocus corm, Iris rhizome (line 124)
rastliny-monocots:123  `Crocus [Saffron]: ... blooms in spring`  -- saffron C. sativus blooms in autumn; `[Crocus/Saffron]` + `spring (saffron: autumn)`
rastliny-eudicots:53  `Clematis: ... 4/6/8 petals` -> `petal-like sepals`  -- Clematis lacks true petals
rastliny-eudicots:52  `5 flashy yellow petals` -> `5 glossy yellow petals` ?  -- probably intended word
rastliny-eudicots:3  `#Didiereaceae: Africa` -> `Madagascar`  -- endemic (lines 4-5 say so) [REVIEW: wrong -- APG Didiereaceae s.l. also includes mainland-African Portulacaria, Ceraria, Calyptrotheca; only subfamily Didiereoideae (Alluaudia, Didierea) is Madagascar-endemic, so `Africa` is right for the family]
rastliny-fabids:44  `Calabash [Bottle gourd]` -> `Lagenaria [Calabash/Bottle gourd]`  -- genus name, not common name
rastliny-eudicots:76  `Ribes ... thorns`  -> `thorns (gooseberry)`  -- currants are thornless
rastliny-stats:10  `Western Europe: Carrot` -> Central Asia (Iran/Afghanistan)  -- domesticated carrot origin
rastliny-stats:11  `Eastern Europe: Apple` -> Central Asia (Kazakhstan, Malus sieversii)  -- apple origin
rastliny-stats:4  `Squash, Avocado` -> Central America (Mesoamerica)  -- domesticated in Mexico [REVIEW: ? -- right for avocado and C. pepo, but C. maxima (winter squash/pumpkin) was domesticated in South America, so `Squash` there is not simply wrong]
rastliny-stats:4,8  `Strawberry` in South + North America  -- garden strawberry = Chilean x Virginian hybrid, bred in France; keep one line `Strawberry (hybrid)`
rastliny-stats:12  `Africa: Date` -> Middle East (Persian Gulf)  ? -- date palm domesticated Mesopotamia/Gulf
rastliny-stats:13  `Onion` -> Central Asia ?  -- likely wild origin
rastliny-stats:8  `Raspberry`, `Blackberry` -> Eurasia + NA ?  -- R. idaeus Eurasian

## Duplicates / misplaced
- rastliny-basic:1-2 `##Equisetales` + rastliny-basic:93-94 `#Equisetales` -- same order twice; keep the one under Polypodiopsida (PPG I), merge facts
- rastliny-monocots:39-41 `Maranta` (with facts) + :44 `Maranta` under `#Marantaceae` -- merge into family block; Musa/Strelitzia/Heliconia/Canna lack family headers (Musaceae, Strelitziaceae, Heliconiaceae, Cannaceae)
- rastliny-monocots:56 `Tradescantia` above `=Commelinaceae` (:57) -- belongs under it
- rastliny-monocots:83 `Typha` in Poaceae block -- Typhaceae; add `#Typhaceae`
- rastliny-magnolia:23-30 Austrobaileyales + Nymphaeales -- ANA grade, not magnoliids (file name); fine if file = "basal angiosperms"
- colors: `sand`/`beige` both #cc9 (18-19); `???`/`strawberry` both #f30 (47, 52); `lemon` in 39 and 73; `pineapple` #ff3 = `sun / lemon` #ff3 (40, 73); `pine` (13, empty wood) vs `pine / sea green` (65); `ash` (14, wood) vs `ash / gray` (80)
- attributes:4 `Open-mindedness` top-level value but no `#Open-mindedness` section; appears under `#Communication` (12)
- death: file name vs content -- `#biomass` is biology/ecology, not death; move to biology/life (or science)
- games:1/109 two `#board` sections -- merge (or rename 1 to `#chess family`)
- games chess vs culture/sport `#chess` (champions) -- related, separate
- games `#Pokemon` vs stories/computer_games:66 `Pokemon`
- airports vs economy/transport:15-19,40-42 `largest airports` -- same topic in two places; economy/transport also has `Shenzen`
- cities vs geography/cities: different purpose -- life/cities = personal place list by country; geography/cities = cities by river basin (#Rhine, #Danube...). Overlap only in names (Mainz, Frankfurt, Würzburg, Kassel, Fulda, Dresden, Bratislava, Komárno, Budapest, Praha/Prague, Karlovy Vary, Brno, Olomouc, Regensburg, Augsburg...). No contradiction; naming differs (Köln vs Cologne, Praha vs Prague, Wien vs Vienna). life/cities could be renamed `visited` / moved to todo/travel neighbour
- rastliny-stats crop origins vs economy/plants (production per crop) and culture/food_history -- could live with economy/agriculture or biology/food

### rastliny-* -> biology/?
- names are NOT Slovak: English genus names + Latin + `[English common name]`; only the file prefix is Slovak (rastliny = plants)
- taxonomy is APG IV / Christenhusz 2011 style, placements checked correct (Kingia in Arecales, Hydnora in Aristolochiaceae, Illicium in Schisandraceae, Punica in Lythraceae, Rosmarinus in Salvia, Dionaea in Caryophyllales, Rafflesia in Malpighiales, Aria split from Sorbus, Sansevieria in Dracaena)
- biology/life:40-90 already holds the matching order-level overview (`=Magnoliophyta classes` with --magnoliids / --monocots / --eudicots / --superrosids / --malvids / --superasterids); biology/body-plant + biology/botanics hold plant morphology/physiology
- -> belongs in biology: genus level under the orders in biology/life. Proposal: `biology/plants/` folder with `basic, magnoliids, monocots, eudicots, fabids, malvids, asterids` (English names, consistent with rest of repo), rastliny-stats -> economy/agriculture or culture/food_history
- note grouping mismatch: biology/life lists Fabales..Malpighiales under `--superrosids` (fabids not separated) and Myrtales under malvids; rastliny files follow fabids/malvids split -- align on move

## Gaps
- rastliny-asterids: Gentianales missing (Rubiaceae: Coffea; Apocynaceae: Nerium; Gentiana) -- coffee also in rastliny-stats
- rastliny-asterids: Boraginales (Borago, Myosotis), Aquifoliales (Ilex holly)
- rastliny-eudicots/-fabids: Santalales (Viscum mistletoe), Oxalidales (Oxalis)
- rastliny-basic: lycophytes (Lycopodium, Selaginella), mosses/liverworts (Sphagnum, Marchantia); Sciadopitys
- rastliny-magnolia: Amborella (sister to all angiosperms), Chloranthales
- rastliny-monocots: Pandanales (Pandanus), Dioscoreales (yam), Musaceae etc. family headers
- dnd: conditions list (blinded, charmed, frightened, grappled, incapacitated, invisible, paralyzed, petrified, poisoned, prone, restrained, stunned, unconscious, exhaustion); alignment; Halfling race
- games: backgammon, mancala, mahjong, dominoes; Pokemon Fairy type
- mtg: Colorless/multicolor, end step + cleanup in #Turn, Stack
- airports: Doha DOH, Abu Dhabi AUH, Sydney SYD (no Oceania/Africa sections: Johannesburg JNB, Cairo CAI)
- death: total ~60M deaths/year as reference number

## Reorganization proposals
small:
1. apply proposed spelling/name fixes above (Tokyo, Shenzhen, Fischer, Carcassonne, cast)
2. rastliny-*: one level scheme -- `##Order`, `#Family` everywhere (replace family `=`; promote `#Saxifragales/#Proteales/#Buxales/#Geraniales/#Myrtales` to `##`)
3. rastliny-basic: delete line 1-2 duplicate Equisetales after merging facts
4. games: merge second `#board` into first or rename; xiangqi soldier fix
5. colors: resolve duplicate hex values / `???` name (#f30 = scarlet or vermilion)
6. cities:103 add `=Other` heading before Tel Aviv..Nizwa
7. names: one label scheme (language family OR country)
larger:
8. rastliny-* -> biology/plants/ (English file names), linked to biology/life order overview; rastliny-stats -> economy/agriculture `#crop origins`
9. death `#biomass` -> biology/life or nature; `#cause of death` -> biology/medicine (or keep death = mortality only)
10. airports -> economy/transport or geography (merge with economy/transport `largest airports`)
11. dnd, mtg, games (game rules) -> culture/ `games/` folder (with culture/sport chess); life keeps personal items (activity, attributes, car, house, names?, colors?)
12. names -> languages/ (cognates across languages); colors -> culture/arts or science (color theory)

## Review: 47 proposals checked, 1 marked wrong, 1 marked uncertain [2026-10-19]
