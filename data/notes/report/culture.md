# culture -- report

## Structure
19 files, 3897 lines; flat folder, extension-less; one file name with space (`critical thinking`)
architecture (1480) -- buildings by style/era (#style > `- ` items), bridges by type, castles by type, fountains, statues, tunnels, metro cities, city areas
arch_styles (280) -- glossary of building elements + style features (roof, arch, dome, church, castle, fortification, gardens)
arts (318) -- artworks by culture/artist: ancient objects, statues, paintings, Fabergé eggs
cooking (43) -- flour types, velveting, Scoville, knives
critical thinking (28) -- mythical places, pseudoscience (field in brackets = science folder name, e.g. `(chemics)`), pseudohistory
culture (111) -- Trompenaars, Erin Meyer culture map, Hofstede + (misplaced) griot, sampan, Greek vases, rhyton
fashion (24) -- hairstyles, kilim, sash, hanfu, usekh
food_history (1) -- sugarloaf only
holidays (98) -- Christian calendar, world/national days, local festivals
language (123) -- Gardiner sign list, morphology terms, grammatical categories, word order, parts of speech
museum_gallery (50) -- natural history / cultural / fine arts / ship museums
music (221) -- personal playlist by genre (artist - song)
numbers (5) -- dozen, kopa, myriad, lakh, crore
psychology (239) -- Freud, Jung, TA, manipulation, personality disorders, Big Five facets, flow, mental disorders
recipes (479) -- dishes by country, `a + b + c` ingredient chains, ratios, oven temps
religion (118) -- world religions: followers, principles, holy cities
sport (6) -- 4 chess champions only
theater (25) -- operas by composer, musicals
tribes (229) -- ethnic groups by region with population (M)

conventions
- `#` = top section in most files; `=` used three ways: top level (language `=Egyptian hieroglyphs`, cooking `=Flour`, arts `=Decorative arts`, fashion `=Hanfu`), sub level under `#` (tribes `=southwest`, architecture `=Arch` under #Bridges, recipes `=Levant`, `=Dim sum`), and bare `=` as group terminator (recipes 10/175/190/195/207/210/403/407/410, tribes 141/172)
- one-off markers: `##Hindu` (architecture:1146), `---Art Institute of Chicago` (arts:168), `--` separators (recipes, culture, arts)
- header case mixed in same file: arch_styles `#romanesque #gothic` vs `#Byzantine #Ottoman`; tribes all lower vs `#Bantu`
- empty headers: architecture `#Brutalism` (799), `#Renaissance Revival` (668); language `#word` (101); arch_styles `Semicircular arch:` (43)
- years: arts `(1482)`, architecture `(1436)` for build year and `(14th-16th century)` for style era; both in round brackets (stories uses `[year]`)
- stubs `Term:` with nothing: theater operas (all), culture Greek vases (105,106,108), psychology Narcissism/Psychopathy (55,56), Dependent (108), recipes ~10

## Applied fixes (check with `git diff -- culture`)
culture:32  mexiko -> mexico
culture:60  Mexiko -> Mexico
language:34  Declesion -> Declension
language:55  swedisch -> swedish
religion:5  religios -> religious
religion:74  crucifixation -> crucifixion
religion:77  Betlehem -> Bethlehem
religion:98  Africe -> Africa
holidays:90  sculptured -> sculptures
arts:43  `(1st century BC)l reconstructed` -> `(1st century BC): reconstructed`
arch_styles:66  horizonal -> horizontal
arch_styles:164  serie -> series
psychology:80  villifying -> vilifying
psychology:123  corticol -> cortisol
recipes:137  roller and cut -> rolled and cut
recipes:185  swapped in seaweed -> wrapped in seaweed
recipes:321  celety -> celery
recipes:426  tatziki -> tzatziki
recipes:435  groung -> ground
recipes:477  buscuit -> biscuit
architecture:404  manufactury -> manufactory
architecture:594  benedictins -> Benedictines
architecture:820  `Towerl Shanghai` -> `Tower, Shanghai`
architecture:1027  Honk Kong -> Hong Kong
architecture:1144  `Wat Rong Khunm Thailand` -> `Wat Rong Khun, Thailand`
architecture:1390  Shenzen -> Shenzhen
architecture:1478  populater -> populated
not changed on purpose: `critical thinking:8 (chemics)` = name of science/chemics folder

## Errors (proposed, not applied)
### religion
religion:3  `#Hinduism: no prophet or holy book` -> `#Hinduism: no founder/prophet, no single holy book`  -- contradicts Vedas on line 5
religion:9  `Moksha: enlightenment, freedom from passions` -> `Moksha: liberation from samsara`  -- moksha = release from rebirth
religion:12  `Artha: purpose in life, prosperity` -> `Artha: wealth, prosperity, livelihood`  -- artha = material means
religion:6-12  dharma/artha/kama/moksha are the 4 Purusharthas (goals of life), karma/samsara separate concepts -- grouping
religion:33  `Sarnath: Buddha dharma` -> `Sarnath: first sermon`  -- precise event
religion:53-58  `10 commandments` lists only 5 (6-10)  -- incomplete, header says 10
religion:85  `evil Yahweh` -> `evil Demiurge (Yaldabaoth, = Yahweh)`  -- gnostic term
religion:96  `Kairouan (Tunis)` -> `Kairouan (Tunisia)`  -- Tunis is a city
religion:99  `Saudi Arabia, UAE` -> `Saudi Arabia, Qatar` ?  -- UAE not Wahhabi state
### holidays
holidays:11  `Easter Week: after Good Friday` -> `Holy Week: Palm Sunday - Holy Saturday (before Easter)`  -- Good Friday is inside Holy Week [REVIEW: ? -- `Easter Week` is itself a term (Easter Sunday + the following week); :12 `Easter / Pascha: Sunday` sits under it and is not part of Holy Week, so a rename breaks the sub-item; simpler `Easter Week: from Easter Sunday`]
holidays:10  `Good Friday: ~April` -> `Good Friday: March/April`  -- movable feast
holidays:25-26  Mother's Day 2nd Sunday May / Children's Day June 1 not worldwide (UK Mothering Sunday; June 1 = ex-socialist + China)  -- header #Worldwide
holidays:95  `Carnival: Rio de Janeiro, spring` -> `Feb/March, before Lent`  -- southern summer
holidays:97  `La Tomatina: Valencia, august` -> `Buñol (Valencia), last Wednesday of August`  -- town
holidays:98  `Mardi Gras: spring` -> `Feb/March, before Lent`  -- late winter
### language
language:61-62  `perfect: completed / repeated`, `imperfect: unfinished / continued` -> `perfective: completed, whole`, `imperfective: ongoing / repeated / habitual`  -- repeated = imperfective; contradicts languages/__theory/grammar:49-50
language:34  `Declension: conjugation of non-verbs` -> `Declension: inflection of nouns, pronouns, adjectives`  -- conjugation = verbs
language:56  romance m/f -- Romanian has neuter ?
language:91  `8-9: japanese, korean, hindi` ?  -- Hindi 3 morphological cases + postpositions; Finnish 15 / Hungarian 18 missing
language:98  SVO `germanic` (German/Dutch = V2/SOV) and `arabic` (classical/MSA = VSO) ?  -- add VSO line (classical Arabic, Celtic)
### culture
culture:35  `Leadership: consensual vs top-down` -> `Leading: egalitarian vs hierarchical`  -- Meyer scale name; consensual vs top-down is Deciding (43)
culture:75  `small: germanic countries, czechia, italy` ?  -- Czechia PDI 57, Italy 50 = medium
culture:99  `Pithos: large Amphora` -> `Pithos: large storage jar`  -- different vessel type
### psychology
psychology:50  `Sufferer's threat: I did something for you` -> `Sufferer's threat: I will suffer, your fault`  -- Forward's definition
psychology:120  `Organic: post-traumatic` -> `Organic: brain injury/disease`  -- not psychological trauma
psychology:151  `Clinical depression / Dysthymia` -> separate: dysthymia = persistent mild depression  -- distinct diagnoses
psychology:132,141  Ego depletion, Lady Macbeth effect: failed replications ?  -- mark contested
psychology:239  Boots theory: economics (Pratchett), not psychology  -- misplaced
### recipes
recipes:17  `Pierogi: filled pastry, baked or fried` -> `filled dumplings, boiled (then fried)`  -- pierogi are boiled
recipes:101-103  Chili con carne under #Mexico -> Tex-Mex (USA)  -- origin Texas
recipes:186  `Nigiri: salmon/tuna` -> `Nigiri: rice ball topped with fish`
recipes:171-172  Xiaolongbao = soup dumpling; Wonton = dumpling served in soup  -- swapped sense
recipes:213  header `#Chicken Adobo` -> `#Philippines`  -- dish as header
recipes:296  `Guanciale: cured pork meat` -> `cured pork jowl/cheek`
recipes:411  Hayadari -> Haydari  -- spelling
recipes:427  Revani: semolina cake  -- key ingredient missing
recipes:450 vs 476  `Nougat: hazelnuts + sugar + cocoa` = German Nougat (gianduja); Snickers nougat = egg white + sugar  -- inconsistent
recipes:477,479  Twix (1967) and KitKat (1935) are UK origin, listed under USA
recipes:24  Chicken Kyiv under #Russia ?  -- origin disputed (Kyiv / French)
recipes:367  Latke under #Germanic ?  -- Ashkenazi Jewish
### arts
arts:6-7  Narmer Palette under `Old Kingdom` -> Early Dynastic (~3100 BC)
arts:30  Artemission -> Artemision  -- spelling
arts:45  `Diana of Ephesus ... copy of Greek bronze, Louvre` -> `Diana of Versailles` ?  -- Louvre copy of Leochares bronze
arts:49  Fan Kuan (Chinese) sits under #Rome  -- add #China header
arts:61  Last Supper `fresco` -> `tempera on plaster (secco)`  -- not true fresco
arts:62  Salvador Mundi -> Salvator Mundi
arts:98  `#Dutch paintings`: Spranger, Rubens, van Dyck, van Thulden are Flemish -> `#Flemish + Dutch`
arts:123  Giambologna (sculptor) under #Dutch paintings  -- move to #Italy: marble/bronze
arts:152  Velázquez under #Italy -> `#Spanish` (with Goya 214)
arts:204  Caspar David Friedrich under #Impressionism -> `#Romanticism` (with Aivazovsky, Kruseman)
arts:287  van Gogh under #Expressionism -> Post-Impressionism (Munch = Expressionism ok)
arts:302-305  #Surrealism: Picasso = Cubism, Pollock = Abstract Expressionism  -- only Dalí surrealist
arts:236  Collier Lilith (1889) -> (1887) ?
### music
music:63  Sting - Desert Rose under #reggae -> pop/world (raï with Cheb Mami)
music:144  Kaoma - Lambada under #spanish  -- Portuguese lyrics
music:215-221  #Christmas: Hallelujah, You Raise Me Up, Somos Novios are not Christmas songs; Carol of the Bells (210) is
### architecture
architecture:69-70  `#Maya (1000BC - 3rd century)` + Teotihuacan  -- Teotihuacan not Maya; Classic Maya 250-900, Chichen Itza 600-1200 -> `#Mesoamerican`
architecture:150  `Roman Baths, England` -> `Roman Baths, Bath`
architecture:190  Dambulla (Sri Lanka) under `India`
architecture:196  Dazu Rock Carvings 9th-13th c, outside header range 200BC-600
architecture:234,238  `#Romanesque (6th-11th century)` -> 10th-12th; Aachen chapel (~800) = Carolingian
architecture:280  Anji Bridge under Tang -> Sui (595-605)
architecture:386  `St. John's Cathedral, Netherlands` -> `'s-Hertogenbosch`
architecture:447  Pochaiv Lavra (Ukraine, 18th c baroque) under #Muscovite  -- misplaced
architecture:465  Blue Mosque (1609-1616, Sedefkâr Mehmed Ağa) under Mimar Sinan  -- Sinan died 1588
architecture:466  Bayezid Mosque (1501-1506) under Mimar Sinan  -- before Sinan
architecture:472  Topkapı Palace (1459, Mehmed II) under Sinan  -- Sinan only additions
architecture:515  San Lorenzo `marble interior` ?  -- pietra serena + plaster
architecture:522  Esztergom Basilica (1822-1869) under #Renaissance -> Neoclassical
architecture:523  Frauenkirche Munich (1468-1488) -> Gothic (brick)
architecture:528  Buckingham Palace under #Renaissance -> Neoclassical
architecture:544  Blue Mosque Tabriz (1465) under Safavid -> Qara Qoyunlu
architecture:607  Łazienki Palace ? -> Neoclassical
architecture:618  `Neues Palace` -> `Neues Palais`
architecture:637  Neapol -> Naples
architecture:747  `Belfast City Hall, Ireland` -> `Northern Ireland (UK)`
architecture:750  Fisherman's Bastion (1851) -> (1895-1902)
architecture:759  Winter Palace under #Russian Revival -> Baroque (Rastrelli 1754-62)
architecture:778  Eiffel Tower under #Art Nouveau  -- iron engineering, not Art Nouveau
architecture:796  Messerturm (1990) under #Art Deco -> Postmodern ?
architecture:800  `#Soviet (1930s-1950s)`: Motherland Calls 1959-67, Ostankino 1963-67  -- widen range
architecture:835  Guggenheim Bilbao under #Expressionist -> Deconstructivism
architecture:889,1062  Danjiang Bridge, Huajiang Grand Canyon Bridge `under construction` -> opened 2025 ?
architecture:991  `Silver Jubilee Bridge, Manchester` -> `Runcorn-Widnes (Halton)`
architecture:1017  `Sutong ... Shanghai` -> `Suzhou-Nantong, Jiangsu`
architecture:1036  `Vasco da Gama Bridgesingle towers bridges: Lisbon` -> `Vasco da Gama Bridge: Lisbon, single towers, with viaducts, long`  -- paste garble
architecture:1130  Citadel of Saladin under Mamluk -> Ayyubid (1176-1183) ?
architecture:1141  Samye Monastery under `Lhasa`  -- Samye in Shannan/Dranang
architecture:1146  `##Hindu` -> `#Hindu`  -- markup
architecture:1151  `#Dravidian - Sangam` (Meenakshi, Srirangam 16th c) -> `Nayak / Vijayanagara`  -- Sangam = 300BC-300AD
architecture:1166  shikara -> shikhara (as arch_styles:140)
architecture:1198  `Windsor Castle, London` -> `Windsor, Berkshire`
architecture:1218  Bodiam = quadrangular castle, not concentric ?
architecture:1221,1223  Caernarfon, Conwy = enclosure/linear castles, not concentric
architecture:1339  `Palmanova, Venezia` -> `Friuli (Venetian Republic)`
architecture:1364  `(19-21th century)` -> `(20th-21st century)`
architecture:1375  Mother Ukraine `(titanium)` -> `(stainless steel)`
architecture:1376  Motherland Calls `(steel)` -> `(concrete)`
architecture:1386  Olympiastadion Munich = tensile cable-net, not tensegrity ?
architecture:1435-1439  India under `Middle East`; 1455-1456 UK under `Nordics`  -- header mismatch
### arch_styles
arch_styles:132  Composite order under #Byzantine -> #ancient roman  -- Roman (Arch of Titus)
arch_styles:239  `Decorative column: raised surface from wall` -> `Pilaster: flat column projecting from wall`
arch_styles:240  Orangerie `tropical trees` -> `citrus trees`
arch_styles:70  Cofferdam: any work below water (bridge piers), not only dams
arch_styles:223  `Flèche: tall spire` -> `slender spire on roof ridge (crossing)`
### tribes
tribes:5-6  Nuba, Nubian under Nilotic  -- not Nilotic peoples
tribes:8  Maasai `short hair except hunters` -> `except warriors (moran)`
tribes:32-36  Amhara, Tigrinya under `Cushitic` -> Semitic  -- as languages/__theory/language
tribes:36  `Tigre + Tigrinya + Tigraya` -> `Tigre + Tigrinya (Tigrayans)`
tribes:42  Tsonga 10M ? (~4M)
tribes:43  `Shona: 15M, south Africa` -> `Zimbabwe`
tribes:88-89  `Khmer - Mon` -> header `Mon-Khmer (Austroasiatic)`, Khmer 16M Cambodia missing
tribes:97  `=Burmic`: Karen, Chin, Kachin, Yi, Lisu not Burmish -> `=Tibeto-Burman` [REVIEW: ? -- Yi and Lisu are Lolo-Burmese (= Burmic in the broad sense); only Karen, Chin, Kachin fall outside; header change still safe]
tribes:107  Sami (Lapland) + Komi/Udmurt under #siberia  -- header -> `north Eurasia`
tribes:129  Algonquin -> Algonquian  -- family vs one people
tribes:148  Sioux list incl. Omaha, Iowa, Kansa, Crow, Osage -> header `Siouan`
tribes:173  `Chumash: Los Angeles` -> `Santa Barbara`  -- LA = Tongva
tribes:177  `San FranciscoMazanderani` -> `San Francisco`  -- paste garble (Mazanderani is at 188)
tribes:185  Baloch 20M ? (~10-15M)
tribes:211-223  Austronesian (Indonesia) under #east asia -> #southeast Asia
### other files
sport:2-5  years are neither WCh reigns (Capablanca 1921-27, Fischer 1972-75, Kasparov 1985-2000, Carlsen 2013-23) nor lifetimes  -- label the range
museum_gallery:11  `Natural History Museum, Vienna` -> `: Vienna`  -- format
museum_gallery:33  Alte Nationalgalerie = 19th c art; Berlin old masters = Gemäldegalerie ?
critical thinking:5  Nibiru: modern (Sitchin 1976) doomsday planet, name from Babylonian astronomy
critical thinking:28  Von Däniken -> von Däniken
cooking:4-14  flour equivalence ?  -- Italian `1` ≈ T80/T812, not T1050

## Duplicates / misplaced
architecture: Great Wall 182 + 435; Anji Bridge 280 + 969; Mehrangarh 294 + 1176; Mafra 598 + 610 (same palace); Motherland Calls 801 + 1376; Völkerschlachtdenkmal 782 + 1381; Rheinstein 1251 + 1300; Bellinzona 1178 + Montebello 1297; Khajuraho 287 + 1148; Lednice 675 + 734; headers `#Skyscraper` 911 + `#Skyscrapers` 1389
architecture: unheaded items 298, 754, 1176-1179, 1305-1309; Grottoes of Catullus (1177) = Roman villa
arch_styles: `#Iberian` twice (258, 277); `Dome` 4 + `#Dome` 45; Superposed/Giant order 3x (122/242/255, 241/254)
psychology vs biology/psychology: Affect heuristic (138 / bio:12), Flow (213 / bio:13), Fight-or-flight (124 / bio:47), Emotional blunting (171 / bio:49), Indoctrination + Brainwashing (92-93 / bio:112-113)
language:46-91 vs languages/__theory/grammar:22-50: number, person, gender, tense, mood, voice, aspect defined twice (aspect contradicts)
recipes:313-317 pasta shapes vs biology/food:92-116 (different groupings); recipes:297-298 cheeses vs biology/food:154-158
cooking + recipes + food_history + biology/food = one topic in 4 files
culture/culture:93-111: griot, sampan, Greek vases, rhyton not cultural dimensions -> arts / history
fashion:16 Kilim (carpet) -> arts decorative
holidays:2-9 + stories/mythology:740-747 (Magi, Christkind, St Nicholas, Befana)
religion (Hinduism, Judaism, Christianity) vs stories/mythology #Hindu, #Jewish/Biblical, #Christian
sport (chess champions) vs life/games (chess rules)
numbers -> science/arithmetic
tribes families vs languages/__theory/language (Cushitic/Semitic grouping disagrees)

## Gaps (general knowledge)
holidays: Ash Wednesday, Palm Sunday, Ascension Day (Easter+39), Eid al-Fitr + Eid al-Adha, Passover / Hanukkah / Yom Kippur, Turkey Republic Day Oct 29
religion: Hindu Trimurti (Brahma/Vishnu/Shiva), Shinto, Jainism, Christian Trinity + sacraments, Judaism Shabbat/kosher, full 10 commandments
language: VSO order (Celtic, classical Arabic), agglutinative vs fusional vs isolating
theater: Carmen (Bizet), Aida (Verdi), Barber of Seville (Rossini); musicals lack composer (Lloyd Webber)
sport: football/olympics/tennis basics (file only chess)
numbers: score (20), gross (144)
arts: Dürer, Bosch, Bruegel, Picasso Guernica

## Reorganization proposals
small (minutes each)
1. tribes:177 remove stray `Mazanderani`; architecture:1036 untangle Vasco da Gama line; architecture:1146 `##` -> `#`
2. merge arch_styles duplicate `#Iberian` sections (258 + 277); move Composite order (132) to #ancient roman
3. architecture: delete one copy of each duplicate pair above (keep the one under the style header)
4. move psychology:238-239 (Boots theory) -> economy/finance
5. move culture/culture:93-111 (vases, rhyton, griot, sampan) -> arts (decorative) / history
6. food_history (1 line) -> cooking
7. sport (chess champions) -> life/games under chess
8. numbers -> science/arithmetic
9. rename `critical thinking` -> `critical_thinking` (no space)
10. one bracket style for years (all `(year)` or `[year]`, stories differ)
larger
11. psychology: one home -- merge culture/psychology + biology/psychology (5 duplicate terms above); cognitive biases stay in science/logic
12. grammar: move language:30-123 into languages/__theory/grammar (fix aspect there); hieroglyphs -> languages/__theory/alphabet (writing systems) or history
13. food: biology/food (ingredients, pasta, cheese, E-numbers) + cooking + food_history -> culture; one pasta list, recipes keep dishes only
14. architecture vs arch_styles: rename arch_styles -> arch_terms (glossary); architecture = examples; same style headers in both (#Byzantine, #Ottoman, #gothic ...); fix style misassignments above
15. architecture:1408-1481 (tunnels, metro, rails, city areas, slum/ghetto) -> geography/cities or economy/transport
16. tribes: group by language family consistent with languages/__theory/language; move to geography or history
17. holiday religious days <-> religion: cross-reference or move Christian/Islamic calendars into religion
## Review: 126 proposals checked, 0 marked wrong, 2 marked uncertain [2026-10-19]
