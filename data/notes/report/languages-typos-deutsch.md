# languages/deutsch (+ __theory, english, __abbr, __difficult-words, __croatian-words) -- typos report
scope: 196 files, ~9 600 lines, every line read; done 2026-10-18; companion to report/languages.md

## Structure
overall: deutsch/ = two parallel trees -- English-named topic tree (abstract, change, culture, economy, human, life, nature, science) + older Slovak-named tree deutsch/deutsch/*; grammar notes in deutsch/grammar (577) AND deutsch/_grammar/* (regex tables)
common conventions: `slovak, r/e/s German/plural`, `=` headword, `- ` derived, `+` synonyms, `|` split, strong verbs `inf/3sg/pret/pp`, `sich` after verb, `(auf)` governed prep; ss never ß (0 ß in folder -- consistent, not flagged); sections `#` only (no `=` sections in deutsch/)
### abstract, change, culture, top-level files
deutsch/abstract/algorithm (58) -- conditions (keď/falls), start/stop/continue, sequence
deutsch/abstract/chance (34) -- probability, luck, case, risk
deutsch/abstract/count (40) -- quantity, numbers 1-12/20, fractions, 100/1000/10^6/10^9
deutsch/abstract/movement (114) -- push/pull/turn/shake/throw/fall/put verbs, speed
deutsch/abstract/relation (56) -- #identity same/different, #category part/whole, #hierarchy
deutsch/abstract/shape (73) -- edges/holes, #1D #2D #geometria 2D #3D shapes
deutsch/abstract/size (44) -- big/small/wide/high/long/deep + derived verbs
deutsch/abstract/space (74) -- where-adverbs, prepositions by case (dat/akk/dat-akk/gen), place
deutsch/abstract/structure (14) -- order, sets, list/table/graph
deutsch/abstract/time (70) -- tenses-of-time nouns, adjectives, when-adverbs
deutsch/abstract/value (23) -- important/advantage, especially
deutsch/change/change (36) -- change/arise/destroy/repair/decay
deutsch/change/shape (48) -- bend/break/tear/bind verb families
deutsch/culture/art (50) -- theatre, film, painting, dance, song, music
deutsch/culture/calendar (62) -- year/month/day units, seasons, months, weekdays, today/tomorrow
deutsch/culture/cloths (60) -- clothing, #obuv, hats, underwear
deutsch/culture/communication (100) -- speak/explain/advise/agree/refuse/ask verbs + nouns
deutsch/culture/family (77) -- people, relatives, in-laws, wedding
deutsch/culture/food/drink (21) -- #nealkoholické #alkoholické
deutsch/culture/food/food (72) -- spices, baking, mushrooms, meat, dairy, eggs
deutsch/culture/food/fruit (57) -- citrus/exotic/pome/stone/berries/nuts
deutsch/culture/food/meal (71) -- meals, sauces, bread, dough, sweets
deutsch/culture/food/vegetable (61) -- vegetables by type, legumes, cereals
deutsch/culture/history (66) -- middle ages, nobility, prison/execution, weapons
deutsch/culture/language (36) -- language, speaking, phonetics, parts of speech
deutsch/culture/law (58) -- police, law, prison, court, witness, guilt
deutsch/culture/magic (63) -- creatures, magic, zodiac
deutsch/culture/media (27) -- #pokemon EN->DE names, #smurfs
deutsch/culture/_names/cities (36) -- city exonyms
deutsch/culture/_names/countries (109) -- countries by region + adjectives
deutsch/culture/politics (40) -- state, government, elections, flag, passport
deutsch/culture/religion (69) -- religion, sin, prayer, clergy, burial
deutsch/culture/script (46) -- read/write families, punctuation, book parts
deutsch/culture/sex (16) -- vulgar vocabulary
deutsch/culture/stravovanie (57) -- eat/drink verbs, hunger, hunting, feeding
deutsch/abbreviations (78) -- German abbreviations (Slovak meaning first)
deutsch/particles (12) -- ja/doch/gell/tja
deutsch/phrases (91) -- idioms, Slovak equivalent first
deutsch/pronoun (54) -- NOT pronouns: insults / people-types (Lümmel, Schuft, Streber...)
deutsch/pronunciation (15) -- vowel length, diphthongs (IPA)
deutsch/science/maths (39) -- arithmetic terms, #geometria
deutsch/science/nature (1) -- single line "Big Bang, Urknall"
conventions: `#` = section header only (no `=` sections); `=word` = core/headword, `- ` derived, `+` alternatives; verbs strong forms `inf/3sg/prät/part`; ss never ß; zero plural left unmarked; `r|s` used for double gender (meal:16,66,68) vs `r/e` (family:12)
deviations: plurals often missing in food/fruit, food/vegetable (e Orange, e Zitrone, r Pfirsich, e Erdnuss ...), science/maths #geometria; religion:7 noun without article; phrases:14-19 header line without comma + `- ` items; science/nature line in English, no article
### deutsch/deutsch, _grammar
deutsch/deutsch/ (Slovak/English-named topic files, older layer):
- abstrakcia/množina (11) -- join, add, remove, collect
- abstrakcia/postup (12) -- pattern, way, type, system, procedure
- akcia (326) -- unsorted mixed vocab (verbs, adjectives, nouns); no sections
- cestovanie (4) -- roam, loaf, get lost
- človek/sloboda (10) -- free, will, slave, instruction
- človek/štedrosť (15) -- give, modest, generous, stingy, greedy
- človek/úspech (12) -- success, fail, mistake
- common (40) -- prepositions/adverbs mix, header `#predložky 4 pád`
- communication (59) -- answer, promise, gossip, quarrel, talk
- emotions (61) -- wonder, disgust, hope, pride, shame, fun
- hovorove (23) -- colloquial words
- jazyk/oslovenie (9) -- name, surname, call
- jazyk/predlozky (53) -- prepositions by `#čas/spôsob` + case
- jazyk/prislovky (91) -- adverbs, pronouns, question words (`#smer`, `#spôsob`)
- jazyk/spojky (74) -- conjunctions by type
- kultúra/estetika (59) -- beautiful, ugly, good, bad
- kultúra/hry (16) -- game, win, bet, guess
- logika (23) -- cause, effect, reason, proof
- ludske-sidla (36) -- town, village, home, street
- ľudská povaha/hodnoty (0) -- EMPTY
- ľudská povaha/odhodlanie (52) -- endure, effort, diligence, lazy
- ľudská povaha/odmena (8) -- reward, punishment
- ľudská povaha/spravanie (9) -- feeling, mood, gesture
- ludske akcie/stretnutie (11) -- meet, invite, visit
- ludske akcie/úrad (6) -- office, official, ID, seal
- ľudské správanie/oslava (16) -- feast, birthday, holidays
- ľudské správanie/povaha (20) -- character adjectives
- ľudské správanie/spravanie-socialita (48) -- fame, friend, group, help
- ľudské správanie/spravanie-vlastnosti (23) -- curious, spoiled, selfish
- moznosti (61) -- arbitrary, rule, try, replace, search, choose
- navigacia (17) -- direction, compass points
- nicenie (29) -- damage, tear, rot
- pohyb (88) -- hand/body actions, cutting, breathing
- pohyb-telo (17) -- lie, kneel, bow
- pouzivanie (21) -- need, use, useful
- presuny (33) -- go/come compounds, flee, catch, appear
- priroda/interakcia (7) -- slippery, sticky
- priroda/material (7) -- thing, piece, shard
- priroda/štruktúrne zmeny (25) -- open/close, layer, mix, dust
- shapes (0) -- EMPTY
- šport (28) -- sports, venues, equipment
- survival (15) -- tent, climbing, hiking, adventure
- tvorenie (7) -- be, found, create
- umiestnenie (15) -- place, hang, move
- vzhlad (22) -- looks, hair, thin/fat, attraction
- zásoby (12) -- stock, lack, heap
- život/biologia (20) -- larva stages, nests, rut
- život/spánok (34) -- sleep, tired, wake
deutsch/_grammar/ (regex inflection tables, not vocab):
- adjective (7) -- adj ending forms
- noun (37) -- umlaut plural notation -> forms
- nouns (5) -- `=ei` noun list
- types (29) -- word-class regexes (article, number, noun, verb, adjective)
- verb (91) -- sein, tun, strong/weak/-eln/-ern conjugation
conventions: `=word` headword, `- ` derived, `+` alternatives, `|` split, `/forms` for strong verbs (inf/3sg/past/pp), `sich` after verb, `(auf)` governed preposition; ss never ß; sections `#` only (predlozky, prislovky, spojky, common, biologia)
deviations:
- folder names mix diacritics: `ludske akcie` vs `ľudské správanie` / `ľudská povaha`; `priroda`, `pouzivanie`, `moznosti` without; file `spravanie` w/o diacritics
- mixed naming languages inside one folder: English `common`, `communication`, `emotions`, `shapes` vs Slovak rest (whole sibling tree deutsch/abstract, culture... is English)
- `ľudská povaha/spravanie` vs `ľudské správanie/povaha` -- names crossed, confusing
- 2 empty files: shapes, ľudská povaha/hodnoty
- akcia = 326-line unsorted dump, no grouping
- common header `#predložky 4 pád` but holds genitive/dative preps + adverbs
### economy
deutsch/economy (20 files, ~1 950 lines)
- agriculture (119) -- farming, tools of field, livestock + young, horse tack, dogs/cats
- cloths (42) -- fabrics, thread/rope, sewing verbs
- construction (91) -- building verbs (bauen family), rooms, roof/tower/stairs, doors, wells/dams
- crime (92) -- crime families (Verbrechen, Gewalt, Dieb, Raub, Mord, bestechen...)
- finance (148) -- buy/sell, prices, debt, pay family, money, tax, insurance, own/lack
- food (85) -- food trades, cooking verbs, tableware, kitchen tools
- fun (16) -- toys, cards, chess pieces
- health (49) -- actually hygiene/cleaning: soap, toilet, clean/dirty, wash verbs
- household (81) -- #furniture #office #child, garden tools, garden; #drugs (1 line)
- industry (64) -- crafts, mining, hand tools, containers, packing
- media (29) -- stories, press, books trade
- medicine (147) -- illness, drunkenness, doctors, drugs, healing, diseases, wounds, skin
- school (50) -- school, Bildung, lehren/lernen, exams
- science (38) -- science, erfahren/erfinden/entdecken/forschen, decide, impression
- services (33) -- hotel, post, travel, restaurant, hairdresser
- technology (65) -- switch, appliances, computer, #IT (programming terms)
- trade (0) -- EMPTY file
- transport (132) -- load/send/drive families, riding, vehicle parts, rail, cars, ships, air, port
- war (100) -- weapons, schiessen family, war/battle, attack, defense, beat, ranks
- work (100) -- Arbeit family, do/make, job/employment, order, problem words, Sorge family, use
conventions: `=` headword, `- ` derived; `#` section only in agriculture/household/technology; plurals `/e`, `/ä-e`; strong verbs `inf/3sg/pret/pp`, separable verbs give stem pret (`aufgreifen/griff/aufgegriffen`); ss throughout (no ß)
deviations: missing space after comma agriculture:99 `podkova,s`, construction:38 `kôl,r`, transport:85 `moped,s  Mofa` (double space); stray bare word agriculture:51 `Hirt`; missing article finance:125 `Kasko|versicherung`; `Bergmann/leute` (industry:10) vs `Seemann/-leute` (transport:129); media:9 `brak(kniha)` no space; crime:69 `sprenevera` lacks `- `
### human, life
human/behavior (199) -- behaviour, attitudes, praise/blame, surprise, pride, suspicion
human/character (4) -- stub: krutý, duševný, prefíkaný
human/courage (73) -- shame, fear, horror, courage, hero
human/desire (14) -- wish, longing
human/duty (46) -- modal verbs, permit/forbid, command, duty
human/honor (33) -- respect, thanks, politeness, rudeness
human/love (91) -- love/hate + anger, quarrel, pity, insult (anger ~2/3 of file)
human/mood (88) -- joy, sorrow, boredom, jokes
human/power (14) -- influence, power, responsibility, experience
human/safety (43) -- safety/danger, guard, key/lock/cage, rescue, + odd items
human/trust (102) -- #trust #betrayal #secret
human/wisdom (139) -- #memory #knowledge #thinking #understanding #fantasy #plan
life/animal (47) -- body parts of animals by class (#cicavce #vtáky #plazy #ryby #hmyz #iné)
life/_animalia/animalia (16) -- cnidarians, molluscs, worms
life/_animalia/arthropoda (85) -- arachnids, crustaceans, insect orders
life/_animalia/aves (93) -- birds by order
life/_animalia/ferae (37) -- carnivores
life/_animalia/ichthyes (41) -- fish
life/_animalia/mammalia (60) -- non-ungulate, non-carnivore mammals
life/_animalia/passeri (36) -- songbirds
life/_animalia/tetrapoda (33) -- amphibians, reptiles
life/_animalia/ungulata (51) -- ungulates + whales
life/body (127) -- organs by system (#dýchacia ... #rozmnožovacia sústava)
life/human (52) -- outer body parts (#hlava #hruď #končatiny #prsty)
life/life (73) -- groups, life/growth/birth/age/death verbs + nouns
life/movement (207) -- body-action verbs (#head #eyes #teeth ... #legs #body)
life/physiology (20) -- breathe, cry, sweat, digest
life/plant (48) -- plant organs, flower parts, fruit types
life/_plantae/herbs (109) -- algae/moss/fern + herbaceous plants by APG order
life/_plantae/trees (70) -- trees/shrubs, roughly by order (no headers)
life/senses (52) -- 5 senses, hearing/seeing/smell verbs, tastes
life/shape (7) -- body build adjectives
conventions: `#` only (lowercase Slovak in human/body, English in movement/wisdom/trust, Latin/APG in _plantae); `=` headword, `- ` derived, `+` synonyms, `/plural`, verb `/3sg/past/pp`
deviations: `das`/`die` instead of `s`/`e` (safety:28, body:16); `e|r Python` (tetrapoda:26); `= povera` space (trust:13); `-zámerný` no space (wisdom:116); `=prst(ruka)` / `=zachytiť(zmyslami)` no space (human:47,51, senses:10); double space senses:21; modals use ersatz inf as pp (`müssen/muss/musste/müssen`, duty:1-4,8,10) vs `mögen/.../gemocht` mood:45; plurals often missing in _animalia/mammalia, passeri, ungulata (only singular given)
### nature, grammar, __theory, english, __*
deutsch/nature/chemia (44) -- chemistry, glue, fire/burning verbs
deutsch/nature/energy (51) -- force, charge, temperature, melting/freezing
deutsch/nature/light (59) -- light/dark, shine verbs, colours, fading
deutsch/nature/mass (69) -- material properties (hard/soft, ductile...), weigh/measure
deutsch/nature/material (52) -- stones, soils, metals, rust
deutsch/nature/_names (13) -- rivers, seas, islands (proper names)
deutsch/nature/sound (149) -- loud/quiet, ~120 sound verbs (animal, body, water, speech)
deutsch/nature/space (18) -- universe, stars, planets
deutsch/nature/terrain (83) -- landforms, water bodies, latitude lines
deutsch/nature/weather (81) -- water, wind, storm, precipitation, flow/pour verbs
deutsch/grammar (577) -- consonant clusters, article/plural rules by ending, declension tables, pronouns, strong-verb ablaut classes, word formation (SK+EN+DE mixed notes)
__theory/alphabet (116) -- scripts, diacritics, punctuation, per-language extra/rare letters
__theory/categories (18) -- empty-ish topic skeleton (Nature/Earth/Life/Human/Society)
__theory/grammar (51) -- linguistic terms: consonant types, finite/nonfinite, tense/mood/voice/aspect
__theory/hiragana (64) -- gojūon + dakuten/handakuten
__theory/ipa (133) -- IPA consonant/vowel chart + per-language inventories (sk cs pl ru es fr en de zh ja)
__theory/language (185) -- language families, speaker counts
__theory/morse (38) -- A-Z, 0-9 (all correct)
__theory/origin (142) -- word/month/day/place etymologies
__theory/phonetic (88) -- NATO, German (DIN 5009 old), Spanish spelling alphabets
english/difficult-words (221) -- rare English word [IPA], Slovak gloss
english/grammar (2) -- poetic feminine nouns
__abbr (8) -- army/slang acronyms (SNAFU, FUBAR, G.I., GOAT)
__difficult-words (1) -- one Slovak word (buzogáň)
__croatian-words (16) -- Croatian = Slovak, `=` separator (all correct)
conventions: deutsch files `slovak, r/e/s German/plural`, `=` headword, `- ` derived, `+` alternatives, `|` split, ss never ß (consistent, 0 ß); strong verbs `inf/3sg/pret/pp`, separable past written without particle (`abwiegen/wog/abgewogen`); deutsch/grammar uses ALLCAPS blocks (BEFORE/AFTER/MIX/DAS/DIE/DER) + `#`/`##`/`###` headings; __theory uses `#` for families/languages, `=` for subgroups (language) but `=` as top level in grammar; english/difficult-words `word [IPA], gloss`, IPA only on some lines; __croatian-words uses ` = ` not `, ` (only file)
deviations: deutsch/nature/chemia:16 `-lepidlo` (no space after dash); deutsch/nature/weather:65 `Gezeiten` without article; deutsch/nature/_names:8 inflected article form; many nouns without plural (weather:42 e Wolke, material:22-40)

## Applied fixes (check with `git diff -- languages/deutsch languages/__theory languages/english languages/__difficult-words`)
paths relative to languages/; 52 one-line edits, misspellings only
deutsch/abstract/size:3  zväčšit -> zväčšiť
deutsch/culture/calendar:42  =sobora -> =sobota
deutsch/culture/communication:28  zoznamenať -> zaznamenať
deutsch/culture/communication:41  abraten/rät/riet/abraten -> abraten/rät/riet/abgeraten
deutsch/culture/communication:42  zuraten/rät/riet/zuraten ... anraten/rät/riet/anraten -> .../zugeraten ... .../angeraten
deutsch/culture/communication:51  ǔberzeugend -> überzeugend
deutsch/culture/food/vegetable:57  e Karrote/n -> e Karotte/n
deutsch/culture/religion:66  begrub/begruben -> begrub/begraben
deutsch/culture/_names/countries:5  Južná kórea -> Južná Kórea
deutsch/culture/_names/countries:17  Saudská arábia -> Saudská Arábia
deutsch/culture/_names/countries:76  Južná afrika -> Južná Afrika
deutsch/culture/_names/countries:106  Nový zéland -> Nový Zéland
deutsch/abbreviations:73  mit freundlichem Grüssen -> mit freundlichen Grüssen
deutsch/phrases:11  aller Tage Aben -> aller Tage Abend
deutsch/phrases:67  bez vyhováranie -> bez vyhovárania
deutsch/deutsch/akcia:223  `ūberqueren` -> `überqueren` (macron u)
deutsch/deutsch/akcia:276  `zmierenie, e Linderung` -> `zmiernenie, e Linderung` (zmierenie = reconciliation)
deutsch/deutsch/jazyk/oslovenie:7  `r Zun|ame/n` -> `r Zu|name/n`
deutsch/deutsch/kultúra/estetika:37  `=prijemný` -> `=príjemný`
deutsch/deutsch/logika:5  `spôsobit` -> `spôsobiť`
deutsch/deutsch/šport:19  `=medajla` -> `=medaila`
deutsch/deutsch/survival:13  `r Abenteuerer` -> `r Abenteurer`
deutsch/economy/construction:30  gegruben -> gegraben
deutsch/economy/construction:31  abgegruben -> abgegraben
deutsch/economy/construction:32  ausgegruben -> ausgegraben
deutsch/economy/construction:33  eingegruben -> eingegraben
deutsch/economy/finance:55  =vypožičat -> =vypožičať
deutsch/economy/finance:117  Steu­er­|oa­se (3 soft hyphens U+00AD) -> Steuer|oase
deutsch/economy/work:9  heu­ern (soft hyphen) -> heuern
deutsch/economy/war:93  Admiral/ǎ-e (a-caron) -> Admiral/ä-e
deutsch/economy/technology:52  standby režím -> standby režim
deutsch/economy/cloths:8  Reissver|schluss -> Reiss|verschluss  (split in wrong place)
deutsch/economy/household:21  Bettbe|zug -> Bett|bezug  (split in wrong place)
deutsch/human/behavior:52  uzmiernenie -> uzmierenie
deutsch/human/behavior:72  selbstsüchtich -> selbstsüchtig
deutsch/human/wisdom:30  zmӓtený (Cyrillic ӓ U+04D3) -> zmätený
deutsch/life/body:37  stehenná hosť -> stehenná kosť
deutsch/life/body:49  s Schüssel|bein -> s Schlüssel|bein
deutsch/life/body:73  =pečen -> =pečeň
deutsch/life/life:59  sterben/stirb/ -> sterben/stirbt/  (3sg, stirb = imperative)
deutsch/life/life:60  aussterben/stirb/ -> aussterben/stirbt/
deutsch/nature/energy:26  entladen/entlädt/entlud/entgeladen -> .../entladen
deutsch/nature/sound:86  mučať, meckern -> mečať, meckern
deutsch/grammar:324  ihn-sie-se -> ihn-sie-es
__theory/ipa:15  thrill: r -> trill: r
__theory/ipa:43  vowel: a ɛ: i: o: u: -> vowel: a: ɛ: i: o: u:
__theory/language:34  =Volga-Niger -> =Volta-Niger
__theory/phonetic:77  Ovieda -> Oviedo
english/difficult-words:3  [ə'kti:tiv] -> [ə'kri:tiv]
english/difficult-words:95  bratrovražedný -> bratovražedný  (Czech form)
english/difficult-words:188  sybartic -> sybaritic
__difficult-words:1  budzogáň -> buzogáň
note: deutsch/deutsch/akcia:276 zmierenie (=reconciliation) -> zmiernenie fits Linderung; __difficult-words buzogáň = KSSJ form (revert if budzogáň was the point of the note)

## Errors (proposed, not applied)
`?` = uncertain
### abstract, change, culture, top-level files
deutsch/change/shape:41  `umbinden/umband/umbunden` -> `umbinden/band/umgebunden` -- umbinden is separable
deutsch/culture/family:50  `r Schwieger|eltern` -> `e Schwieger|eltern` -- plural, cf. line 25 e Eltern
deutsch/culture/_names/countries:33  `s Vereinigtes Königreich` -> `s Vereinigte Königreich` -- weak ending after das
deutsch/culture/_names/countries:16,18,82  `s Iran`, `s Irak`, `s Sudan` -> `r Iran`, `r Irak`, `r Sudan` -- masculine country names
deutsch/culture/religion:7  `Frömmigkeit` -> `e Frömmigkeit` -- article missing
deutsch/abbreviations:21  `=vrátane, zzgl.` -> `=plus/navyše, zzgl.` -- zuzüglich = plus; vrátane = inkl.
deutsch/abbreviations:16  `=prípadne, u.U.` -> `=za istých okolností, u.U.` -- unter Umständen
deutsch/abbreviations:67  `OB (Obergeschoss)` -> `OG (Obergeschoss)` -- standard abbreviation
deutsch/abbreviations:41  `jhrl.` -> `jährl.` ? -- Duden abbreviation
deutsch/science/nature:1  `Big Bang, Urknall` -> `veľký tresk, r Urknall` -- English head, no article
deutsch/abstract/time:14  `=krátkodobý, kurz|lebig` -> `kurz|fristig` -- kurzlebig = krátkoveký; pairs langfristig
deutsch/abstract/time:26  `=presný, pünktlich` -> `=dochvíľny, pünktlich` -- presný = genau [REVIEW: ? -- Slovak presný also means punctual ("vždy je presný"); dochvíľny only more explicit]
deutsch/abstract/time:24  `trvalý, nachhaltig` -> `udržateľný, nachhaltig` ? -- nachhaltig = sustainable [REVIEW: wrong -- nachhaltig also = lasting (nachhaltige Wirkung = trvalý účinok); trvalý fits the time file]
deutsch/abstract/time:33  `neustály, rastlos` -> `neúnavný/nepokojný, rastlos` ? -- rastlos = restless
deutsch/abstract/value:17  `predovšetkým, vorzugsweise` -> `prednostne, vorzugsweise` -- predovšetkým = vor allem
deutsch/abstract/count:17  `napoly, entzwei` -> `na dvoje (rozbitý), entzwei` ? -- entzwei = broken in two [REVIEW: ? -- napoly works for entzwei (rozlomiť napoly = entzweibrechen)]
deutsch/abstract/movement:88  `odbočiť, abkommen` -> `zísť (z cesty), abkommen` -- odbočiť = abbiegen (change/shape:4)
deutsch/abstract/movement:102  `=plynulý, zügig` -> `=svižný, zügig` ? -- zügig = swift [REVIEW: ? -- zügiger Verkehr = plynulá premávka; plynulý defensible]
deutsch/abstract/movement:15  `pritlačiť, quetschen` -> `stlačiť/pricviknúť` ? -- quetschen = squeeze/crush
deutsch/abstract/space:72-73  `týčiť sa, herausragen` / `vyčnievať, ragen` -> swap German ? -- herausragen = vyčnievať
deutsch/abstract/shape:6  `okraj, r Saum` -> `lem, r Saum` -- Saum = hem
deutsch/abstract/shape:63  `=kotúč, e Rolle/n` -> `=rolka/kotúč` ? -- kotúč = e Scheibe
deutsch/change/shape:2  `zohnúť, aufbiegen` -> `rozohnúť, aufbiegen` ? -- aufbiegen = bend open
deutsch/change/shape:3,6  `prehnúť, einbiegen` / `zabočiť, umbiegen` -> `prehnúť, umbiegen` / drop dup einbiegen -- swapped verbs [REVIEW: ? -- garbled: the einbiegen dup is :3+:5; intended fix is :3 -> umbiegen and drop :6]
deutsch/change/shape:8  `e Ab|biegung` -> `e Ab|zweigung` ? -- usual word for odbočka
deutsch/change/shape:39  `priviazať, aufbinden` -> `priviazať, festbinden` ? -- contradicts line 37 rozviazať aufbinden
deutsch/culture/communication:3  `tárať, tratschen` -> `klebetiť, tratschen` -- tratschen = gossip
deutsch/culture/communication:6  `utáraný, redselig` -> `zhovorčivý, redselig` ? -- redselig = talkative
deutsch/culture/communication:19  `poukazovať, aufweisen` -> `vykazovať, aufweisen` -- aufweisen = exhibit/show
deutsch/culture/communication:66  `namietnuť, entgegnen` -> `odvetiť, entgegnen` -- entgegnen = reply
deutsch/culture/communication:81  `=požiadavka, r An|trag` -> `=žiadosť/návrh, r An|trag` -- Antrag = application/motion
deutsch/culture/language:16  `vyprávať, plaudern` -> `rozprávať sa/kecať, plaudern` -- vyprávať = Czech
deutsch/culture/food/vegetable:26  `kel, r Grün|kohl` -> `kel, r Wirsing` (+ `kučeravý kel, r Grün|kohl`) ? -- sk kel = savoy
deutsch/culture/food/vegetable:60  `reďkovka, ... + r Rettich/e` -> move Rettich to `reďkev` ? -- Rettich = radish root
deutsch/culture/food/meal:62  `trdelník, r Baum|kuchen` -> `r Baum|striezel` ? -- Baumkuchen = layered cake
deutsch/culture/food/food:58  `tlačenka, s Gesülze` -> `e Sülze + r Press|kopf` ? -- Gesülze = drivel
deutsch/culture/stravovanie:2  `- kŕmiť, er|nähren + nähren` -> `- živiť` -- ernähren = nourish; kŕmiť = füttern (:44)
deutsch/culture/stravovanie:49  `revír, s Gehege` -> `ohrada/výbeh, s Gehege` ? -- revír = s Revier
deutsch/culture/religion:63  `závet, s Vermächtnis` -> `odkaz, s Vermächtnis` (závet = s Testament) ? -- bequest vs will
deutsch/culture/magic:37  `zauberisch` -> `zauberhaft` ? -- common form
deutsch/culture/magic:39  `nadprirodzený, übersinnlich` -> `übernatürlich` ? -- übersinnlich = nadzmyslový
deutsch/culture/magic:48  `talizman, s Amulett` -> `r Talisman/e` ? -- Amulett = amulet
deutsch/culture/law:45  `svedčiť, zeugen` -> `bezeugen` ? -- zeugen = beget (zeugen von ok)
deutsch/culture/sex:1,3  `nahý, bloss` / `holý, nackt` -> swap German ? -- nackt = nahý, bloss = holý
deutsch/pronoun:1  `neogabanec` -> `neotesanec` ? -- not a Slovak word
deutsch/pronoun:15  `pajác, r Popanz` -> `strašiak, r Popanz` ? -- pajác = r Hampelmann
deutsch/pronoun:39  `bifľoš, r Pauker` -> `učiteľ (hovor.), r Pauker` -- Pauker = teacher; bifľoš = Streber (:40)
deutsch/phrases:73  `mať neľahkú úlohu, die Qual der Wahl haben` -> `mať ťažký výber` -- meaning = hard choice
deutsch/phrases:19  `raus aus dem Kühlschrank` ? -- not a known idiom
minor plurals missing: abstract/shape:31 e Kurve(/n), shape:33 r Bogen(/ö), family:63 r Ehemann(/ä-er), magic:13 r Werwolf(/ö-e), script:44 r Brief(/e), food/fruit + vegetable most lines
### deutsch/deutsch, _grammar
deutsch/deutsch/akcia:11  `zriekať sa, meiden` -> `vyhýbať sa, meiden/mied/gemieden` -- meiden = avoid, not renounce
deutsch/deutsch/akcia:83  `=zriecť sa verzichten` -> `=zriecť sa, verzichten (auf)` -- missing comma
deutsch/deutsch/akcia:142  `prekonať, durchmachen` -> `prejsť si/pretrpieť, durchmachen` -- durchmachen = undergo ? [REVIEW: wrong -- "eine Krankheit durchmachen" = prekonať chorobu; current rendering is valid]
deutsch/deutsch/akcia:155  `=dodať, abgeben` -> `=odovzdať, abgeben` -- abgeben = hand over ?
deutsch/deutsch/akcia:187  `=dohoda, r Ver|trag/ä-e` -> `=zmluva, r Ver|trag/ä-e` -- Vertrag = contract ?
deutsch/deutsch/akcia:245  `dozorca, r Schaffner` -> `sprievodca (vlak), r Schaffner` -- Schaffner = conductor
deutsch/deutsch/akcia:293  `natrafiť, unterlaufen` -> `vlúdiť sa (chyba), unterlaufen` -- "mir ist ein Fehler unterlaufen" ?
deutsch/deutsch/akcia:116  `=kúriť, feuern` -> `=kúriť, heizen` -- feuern = fire/sack; heizen = heat ? [REVIEW: ? -- feuern also = fire a stove (mit Holz feuern = kúriť drevom); heizen only more common]
deutsch/deutsch/communication:29  `spor, r Zwiespalt` -> `rozpoltenosť, r Zwiespalt` -- Zwiespalt = inner conflict ?
deutsch/deutsch/jazyk/predlozky:30  `=napriek,  trotz` -> `=napriek, trotz` -- double space
deutsch/deutsch/jazyk/spojky:36  `=a predsa, jedoch` -> `=avšak, jedoch` -- jedoch = however ?
deutsch/deutsch/jazyk/spojky:66  `=len čo, nachdem` -> `=potom čo, nachdem` (+ `len čo, sobald`) -- nachdem = after
deutsch/deutsch/kultúra/estetika:27  `pôvabný, wundervoll` -> drop/`pôvabný, anmutig` -- wundervoll already = nádherný (:18)
deutsch/deutsch/kultúra/estetika:33  `mizerný, blümerant` -> `mdlý/nevoľno, blümerant` -- blümerant = queasy
deutsch/deutsch/kultúra/estetika:49  `=odpudzujúci, gemein` -> `=podlý, gemein` -- gemein = mean, vile
deutsch/deutsch/ľudská povaha/odhodlanie:29  `zanedbanie, Versäumnis/se` -> `zanedbanie, s Versäumnis/se` -- article missing
deutsch/deutsch/ludske akcie/úrad:6  `pečiatka, s Siegel` -> `pečať, s Siegel` (+ `pečiatka, r Stempel`) -- Siegel = seal
deutsch/deutsch/ľudské správanie/oslava:7  `r Glück|wunsch/e` -> `r Glück|wunsch/ü-e` -- plural Glückwünsche
deutsch/deutsch/ľudské správanie/spravanie-socialita:5  `befreunden` -> `befreunden sich` -- reflexive
deutsch/deutsch/ľudské správanie/spravanie-socialita:32  `spoločenstvo, e Sippe/n` -> `rod/klan, e Sippe/n` -- Sippe = clan ?
deutsch/deutsch/ľudské správanie/spravanie-vlastnosti:20  `verlassen/.../verlassen` -> `verlassen/.../verlassen sich (auf)` -- w/o sich = opustiť
deutsch/deutsch/moznosti:49  `=údajný, vermutlich` -> `=pravdepodobný, vermutlich` -- údajný = angeblich (common:37)
deutsch/deutsch/survival:9  `pútnik, r Wanderer` -> `turista/pocestný, r Wanderer` -- pútnik = r Pilger ?
deutsch/deutsch/šport:28  `prekážka (beh): e Hürde/n` -> `,` instead of `:` -- markup; also dup of :17
deutsch/deutsch/zásoby:9  `=zostávať(zvyšovať)` -- zvyšovať = increase; meant zvyšok? unclear ?
deutsch/_grammar/verb:67  `\2tet` -> `\2etet` -- ihr arbeitetet, not arbeittet
deutsch/_grammar/verb:35  `\1\5` -> `\5`? -- data participles already carry prefix (zugeben/.../zugegeben -> "zuzugegeben") ? [REVIEW: ? -- if so, same pattern at :46 (\1\5) and :57 (\1\4); fix all three together]
deutsch/_grammar/noun:1,9,17,25,33 + types:19 + verb:59  `[r|e|s]`, `[d|t]` -> `[res]`, `[dt]` -- `|` literal inside char class
### economy
deutsch/economy/agriculture:51  `Hirt` -> delete or merge into :53 `r Hirt(e)/en`  -- stray bare word
deutsch/economy/agriculture:59  `=sliepka, s Huhn/ü-er` -> `=kura, s Huhn/ü-er`  -- sliepka = Henne (:61)
deutsch/economy/agriculture:64  `=tur, s Rind` -> `=hovädo (dobytok), s Rind/er`  -- tur = Auerochse ? [REVIEW: ? -- tur domáci = Bos taurus (Slovak zoological name for cattle); tur is a valid head]
deutsch/economy/agriculture:42  `kypriť pole, eggen` -> `brániť (pole), eggen`  -- eggen = harrow ?
deutsch/economy/agriculture:37  `- žať, ernten` -> `- zbierať úrodu, ernten`  -- žať = mähen ?
deutsch/economy/cloths:18  `povraz, e Schnur/ü-e` -> `šnúra, e Schnur/ü-e`  -- Schnur = šnúra; povraz twice
deutsch/economy/cloths:23  `stuha, e Schleife/n` -> `mašľa, e Schleife/n` (stuha = s Band/ä-er)  -- Schleife = bow
deutsch/economy/cloths:22  `nitka, e Fussel/n` -> `chlpok/žmolka, e Fussel/n`  -- Fussel = lint ?
deutsch/economy/construction:27  `poleno, r Klotz` -> `špalok, r Klotz` (poleno = s Scheit)  -- Klotz = block
deutsch/economy/construction:84  `rám, e Zarge/n` -> `zárubňa, e Zarge/n`  -- Zarge = door frame ?
deutsch/economy/construction:45  `dlážka, r Estrich` -> `poter, r Estrich`  -- Estrich = screed ?
deutsch/economy/crime:9  `brutálny, rabiat` -> `zúrivý/besný, rabiat`  -- rabiat = furious ? [REVIEW: wrong -- Duden: rabiat = rücksichtslos, gewalttätig; brutálny fits]
deutsch/economy/crime:22  `- zneužívať, aus|beuten` -> `- vykorisťovať, aus|beuten`  -- matches :23
deutsch/economy/crime:31  `ukoristiť, kapern` -> `zajať (loď), kapern`  -- kapern = seize ship
deutsch/economy/finance:32  `- zhodnotiť, werten` -> `- hodnotiť, werten`  -- zhodnotiť = aufwerten
deutsch/economy/finance:113  `=mzdy, r Lohn/ö-e` -> `=mzda, r Lohn/ö-e`  -- sg/pl mismatch
deutsch/economy/finance:125  `Kasko|versicherung` -> `e Kasko|versicherung/en`  -- missing article
deutsch/economy/finance:132  `núdza, e Entbehrung/en` -> `strádanie, e Entbehrung/en`  -- núdza = e Not ?
deutsch/economy/finance:142  `klenot, e Klunker/n` -> `klenot (hovor.), r Klunker`  -- der Klunker, pl. Klunker [REVIEW: ? -- Duden: der oder die Klunker (die Klunker/-n regional); current not wrong]
deutsch/economy/finance:143  `sponzor, r Mäzen/e` -> `mecenáš, r Mäzen/e`  -- Mäzen = patron
deutsch/economy/fun:7  `jack, r Bube/n` -> `dolník, r Bube/n`  -- Slovak head is English
deutsch/economy/household:12  `operadlo, e Armlehne/n` -> `opierka na ruky, e Armlehne/n`  -- operadlo twice (:17 Lehne)
deutsch/economy/food:14  `pripáliť, verbraten` -> `pripáliť, anbrennen` (verbraten = prepáliť/premrhať)  -- wrong verb ?
deutsch/economy/food:60  `kelímok, r Tiegel` -> `tégel/tavný téglik, r Tiegel`  -- kelímok is Czech ?
deutsch/economy/food:71  `pekáč, e Brat|pfanne/n` -> `pekáč, r Bräter`  -- Bratpfanne = frying pan ?
deutsch/economy/food:12  `=smažiť` -> `=vyprážať/smažiť`  -- spisovne vyprážať ? [REVIEW: wrong -- smažiť is standard Slovak (KSSJ); vyprážať = breaded deep-frying, narrower than braten]
deutsch/economy/industry:50  `=vrece, r Beutel` -> `=vrecko/mešec, r Beutel` (vrece = r Sack/ä-e)  -- Beutel = pouch
deutsch/economy/industry:62  `rukoväť, r Schaft/ä-e` -> `násada, r Schaft/ä-e` (rukoväť = r Griff/e)  -- Schaft = shaft
deutsch/economy/medicine:8  `bezvedomie, e Ohnmacht/en` -> `mdloba, e Ohnmacht/en` (bezvedomie = e Bewusstlosigkeit)  -- Ohnmacht = faint [REVIEW: ? -- Duden Ohnmacht = kurze Bewusstlosigkeit; bezvedomie acceptable]
deutsch/economy/medicine:110  `závrat, r Taumel` -> `závrat, r Schwindel` (Taumel = potácanie/opojenie)  -- wrong noun [REVIEW: ? -- Duden Taumel 1 = Schwindelgefühl; závrat acceptable, Schwindel only more common]
deutsch/economy/medicine:120  `=zranenie, e Wunde` -> `=rana, e Wunde/n` (zranenie = e Verletzung/en)  -- Wunde = wound
deutsch/economy/medicine:139  `napuchnutý, wulstig` -> `vypuklý/hrubý (pery), wulstig`  -- ?
deutsch/economy/school:9  `=vzdelanie, e Aus|bildung` -> `=odborná príprava, e Aus|bildung`  -- vzdelanie twice (:10 Bildung)
deutsch/economy/school:11  `- vzdelaný, ausgebildet` -> `- vyškolený, ausgebildet` (vzdelaný = gebildet)  -- wrong adj
deutsch/economy/school:31  `- študent, r Lerner` -> `- učiaci sa, r Lerner`  -- študent twice (:37)
deutsch/economy/school:32  `- zabudnúť, verlernen` -> `- odnaučiť sa, verlernen`  -- ?
deutsch/economy/school:42  `riaditeľ, r Rektor/en` -> `rektor (riaditeľ školy), r Rektor/en`  -- ?
deutsch/economy/technology:57  `podmienka, e Auswahl/en` -> `výber (vetvenie), e Auswahl/en`  -- Auswahl = selection
deutsch/economy/transport:28  `- prísť, einfahren` -> `- vojsť (vlak), einfahren`  -- ? [REVIEW: ? -- "der Zug fährt ein" = vlak prichádza; prísť is fine]
deutsch/economy/transport:123  `mólo, r Kai/s` -> `nábrežie (kotvisko), r Kai/s` (mólo = e Mole/n)  -- Kai = quay
deutsch/economy/transport:130  `kormidelník, r Lotse/n` -> `lodivod, r Lotse/n` (kormidelník = r Steuermann)  -- Lotse = pilot
deutsch/economy/transport:85  `moped,s  Mofa/s` -> `moped, s Moped/s + s Mofa/s`  -- spacing, Mofa = slow moped
deutsch/economy/war:24  `doraziť (zabiť), Garaus machen` -> `doraziť (zabiť), den Garaus machen (+D)`  -- missing article
deutsch/economy/war:26  `streľba, r Schuss/ü-e` -> `výstrel, r Schuss/ü-e` (streľba = e Schiesserei)  -- Schuss = shot
deutsch/economy/war:28  `náboj, s Geschoss/e` -> `strela, s Geschoss/e` (náboj = e Patrone/n)  -- Geschoss = projectile
deutsch/economy/war:45  `krviprelievanie, s Gemetzel` -> `masaker/jatka, s Gemetzel` (krviprelievanie = s Blutvergiessen)  -- wrong noun
deutsch/economy/war:56  `kämpfen + kriegen` -> `kämpfen`  -- kriegen = get (archaic: wage war) ?
deutsch/economy/war:90  `=premôcť, besiegen` -> `=poraziť, besiegen`  -- premôcť twice (:53)
deutsch/economy/work:21  `=spôsobiť, antun` -> `=urobiť (niekomu niečo zlé), antun`  -- antun = do to sb
deutsch/economy/work:56  `=objednávka, r Auf|trag/ä-e` -> `=zákazka, r Auf|trag/ä-e`  -- objednávka twice (:60)
deutsch/economy/work:64  `=metóda, s Verfahren` -> `=postup/konanie, s Verfahren` (metóda = e Methode/n)  -- ?
deutsch/economy/work:91  `majster, r Könner` -> `odborník/majster svojho remesla, r Könner` (majster = r Meister)  -- ?
### human, life
human/behavior:56  `namyslený, über|mütig` -> `rozpustilý/bujarý, über|mütig`  -- übermütig = high-spirited, not conceited
human/behavior:173  `vášnivý, ungestüm` -> `prudký/búrlivý, ungestüm`  -- ? vášnivý = leidenschaftlich (love:11)
human/behavior:42  `dobromyseľný, arglos` -> `bezelstný, arglos`  -- ? arglos = guileless
human/courage:41  `znepokojiť, befremden` -> `zaraziť/udiviť, befremden`  -- ? befremden = strike as odd
human/courage:23  `r Gräuel + r Greuel`  -- Greuel = pre-1996 spelling of same word; Gräuel = atrocity, not hrôza ? [REVIEW: ? -- Gräuel also = abhorrence ("ist mir ein Gräuel"), hrôza acceptable; only the Greuel duplicate holds]
human/duty:8  `=môcť, mögen/...` -> `=mať rád/chcieť, mögen/...`  -- mögen ≠ môcť; dup of mood:45
human/duty:1-4,10  `.../müssen` etc. -> `.../gemusst` (gekonnt, gewollt, gesollt, gedurft)  -- ? pp as full verb; inconsistent with mood:45
human/duty:46  `podvoliť` -> `podvoliť sa / ustúpiť`  -- Slovak reflexive
human/love:7  `=túžba, e Gier` -> `=chamtivosť, e Gier`  -- ? Gier = greed; túžba = Sehnsucht (desire:2)
human/love:73  `dobiedzať, necken` -> `doberať si, necken`  -- ? necken = tease playfully
human/mood:16  `zdutý, blasiert` -> `povýšený/blazeovaný, blasiert`  -- zdutý = swollen
human/mood:29  `e Entzückung` -> `s Entzücken`  -- ? Entzückung obsolete
human/mood:33  `blaženosť, s Behagen` -> `pohoda, s Behagen`  -- ? Behagen = comfort, contentment
human/mood:46  `užívať si, frönen` -> `oddávať sa, frönen`  -- frönen = indulge (+Dat)
human/mood:62  `smútiť, grämen` -> `grämen sich`  -- reflexive
human/safety:28  `das Schloss` -> `s Schloss`  -- notation
human/safety:32  `zamknúť, einsperren` -> `zavrieť (niekoho), einsperren`  -- zamknúť = abschliessen
human/safety:33  `vymknúť, aussperren` -> `zamknúť vonku, aussperren`  -- vymknúť = dislocate
human/safety:35  `=záchrana, e Bergung` -> `=záchrana, e Rettung` (Bergung = vyslobodenie/vyzdvihnutie)  -- ?
human/wisdom:30  `byť zmätený, verfranzen sich` -> `zablúdiť, verfranzen sich`  -- verfranzen = get lost
human/wisdom:37  `hlúpy, albern` -> `pochabý/detinský, albern`  -- ? albern = silly
life/animal:14  `papuľa, e Lefze` -> `pysk, e Lefze`  -- Lefze = animal lip
life/animal:23  `páperko` -> `páper/páperie`  -- ? páperko not standard
life/_animalia/animalia:3  `koral, s Blumen|tier` -> `koralovec, s Blumen|tier` (koral = e Koralle)  -- ? Anthozoa
life/_animalia/arthropoda:8  `stonožka, r Hundert|füsser + r Tausend|füsser` -> split: `mnohonôžka, r Tausend|füsser`  -- different classes
life/_animalia/arthropoda:73  `babôčka, r Kleine Fuchs` -> `babôčka žihľavová, r Kleine Fuchs`  -- babôčka = genus/family, species name
life/_animalia/aves:38  `potápka, r Taucher` -> `potápka, r Lappen|taucher` (Taucher = potáplica)  -- grebe vs loon
life/_animalia/aves:39  `alka, r Papagei|taucher` -> `mníška, r Papagei|taucher` (alka = r Tordalk)  -- puffin ≠ razorbill
life/_animalia/aves:65  `jastrab, r Habicht + r Sperber` -> drop Sperber (= krahulec)  -- different species
life/_animalia/aves:73  `kuvik, r Kauz` -> `kuvik, r Stein|kauz`  -- ? Kauz = Strix genus generally
life/_animalia/mammalia:59  `mačiak, e Meer|katze/n` -> `kočkodan, e Meer|katze/n`  -- mačiak = tomcat
life/_animalia/passeri:23  `drozd, e Drossel + e Amsel` -> `drozd, e Drossel` + `kos, e Amsel`  -- Amsel = blackbird (kos)
life/_animalia/tetrapoda:26  `e|r Python` -> `r Python`  -- masculine standard [REVIEW: ? -- Duden lists der Python, also die Python; e|r defensible]
life/body:16  `die Ader/n` -> `e Ader/n`  -- notation
life/human:27  `pupok (bachor), r Wampe/n` -> `bachor, e Wampe/n`  -- Wampe feminine; pupok = r Nabel
life/life:38  `narodiť sa, geboren sein` -> `geboren werden`  -- sein = be born (state)
life/life:13  `dožiť, ableben` -> `skonať, ableben`  -- ? ableben = die (formal)
life/movement:41  `hlt, r Happen` -> `sústo, r Happen` (hlt = r Schluck)  -- Happen = morsel
life/movement:104  `načiahnuť, ausholen` -> `napriahnuť sa, ausholen`  -- wind up a blow
life/movement:168  `setzen/sass/gesessen sich` -> `setzen sich` (setzte/gesetzt)  -- setzen is weak; sass = sitzen
life/movement:14  `požuť, zerkauen` -> `rozžuť, zerkauen`  -- ? zer- = to pieces
life/movement:144  `knísať sa, watscheln` -> `kolísavo kráčať, watscheln`  -- ? knísať not standard Slovak
life/_plantae/trees:39  `figovník, e Feige` -> `figovník, r Feigen|baum` (Feige = fruit)  -- tree vs fruit
life/plant:19  `r Blüten|staub/ä-e` -> `r Blüten|staub`  -- ? no plural
life/plant:37  `e Blütenhülle` -> `e Blüten|hülle`  -- | missing (also herbs:35 Pfingst|rose)
### nature, grammar, __theory, english
deutsch/nature/light:5  `temnota, s Finsternis/se` -> `e Finsternis/se`  -- Finsternis is feminine (space:11 has e)
deutsch/nature/_names:8  `s Schwarzes Meer` -> `s Schwarze Meer`  -- weak ending after das
deutsch/nature/material:17  `r Sand/ä-e` -> `r Sand/e`  -- plural Sande, no umlaut
deutsch/nature/terrain:47  `step, e Heide/n` -> `step, e Steppe/n`  -- Heide = vresovisko/heath
deutsch/nature/mass:44  `hladký, fein` -> `hladký, glatt`  -- fein = jemný (line 46)
deutsch/nature/energy:36  `chladný, eiskalt` -> `chladný, kühl` (eiskalt = ľadový)  -- wrong degree
deutsch/nature/weather:65  `príliv a odliv, Gezeiten` -> `e Gezeiten`  -- missing article (pl.)
deutsch/nature/chemia:16  `-lepidlo` -> `- lepidlo`  -- markup
deutsch/nature/chemia:29  `výbuch, r Aus|bruch` -> `e Explosion/en` (+ Ausbruch = erupcia) ?  -- Ausbruch = eruption/outbreak
deutsch/nature/mass:37  `hmotnosť, s Gewicht` -> `e Masse` (Gewicht = váha) ?  -- physics distinction
deutsch/nature/mass:21  `ohybný, schmiegsam` -> `biegsam` ?  -- schmiegsam = poddajný, prítulný
deutsch/nature/sound:27  `vzlykať, wimmern` -> `schluchzen` (wimmern = kňučať, fňukať) ?
deutsch/nature/sound:43  `knirren` -> drop or `knirschen` ?  -- not standard German
deutsch/nature/sound:63  `hummen` -> drop ?  -- not standard (summen/surren already)
deutsch/nature/sound:94  `škŕkať v bruchu` -> `škvŕkať v bruchu`  -- Slovak spelling (škvŕka v bruchu)
deutsch/nature/terrain:38  `e Wehe/n` ?  -- Wehe = (Schnee)verweja, not dune
deutsch/nature/terrain:46  `r Tümpel` ?  -- Tümpel = jazierko/mláka, not močiar
deutsch/nature/energy:43  `var, e Wallung` ?  -- var = s Sieden; Wallung = vzkypenie [REVIEW: ? -- Duden Wallung = das Wallen (boiling liquid); var acceptable]
deutsch/nature/material:50  `mydlová voda, e Lauge` ?  -- Lauge = lúh; mydlová voda = e Seifenlauge
deutsch/grammar:226  `ä-e: ... Band; ... Match` -> remove Band, Match  -- die Band/Bands, das Match/Matches [REVIEW: wrong -- Band stays: der Band (volume) pl. Bände fits ä-e; only Match (Matches) should go]
deutsch/grammar:227  `ü-e: ... Braut, ... Axt, ... Laus, ... Faust, Angst` -> move to ä-e/äu-e  -- Bräute, Äxte, Läuse, Fäuste, Ängste
deutsch/grammar:119  `/ä-e: ... Not, Post` -> Not = ö-e (Nöte), Post no plural ?
deutsch/grammar:524  `###present (subjunctive)` -> `###present (2./3. sg vowel change)`  -- these are indicative
deutsch/grammar:547  `verbergen -> verbirg` -> `verbirgt`  -- 3sg; verbirg = imperative
deutsch/grammar:548  `verderben -> verdirb` -> `verdirbt`  -- same
deutsch/grammar:93+100  `Wiesel` listed twice under DAS  -- dup
deutsch/grammar:234+238  `Knie/-` twice  -- dup
__theory/alphabet:70  Spanish `ÑÁÉÍÓÚÝÜ` -> drop `Ý`  -- not a Spanish letter
__theory/alphabet:91  Polish `ĄĘĆŁŃŚŹŻ` -> add `Ó`  -- missing letter
__theory/ipa:19  close-mid central `ə/ɵ` -> `ɘ/ɵ`  -- ə is mid, not close-mid
__theory/ipa:14  fricative list contains `j ɥ w`  -- approximants, not fricatives
__theory/ipa:81  French `ɥ(j)` -> `ɥ(u)` ?  -- written u (huit)
__theory/ipa:70  Spanish postalveolar `ʃ` -> `tʃ` ?  -- ch is affricate; ʃ only dialectal
__theory/ipa:97  English velar `x` -> drop ?  -- only Scottish loch
__theory/ipa:129  Japanese `r` -> `ɾ` ?  -- tap
__theory/origin:111  `may: Maya (goddess)` -> `Maia`  -- Roman goddess Maia
__theory/phonetic:23-24  `Whisky`, `Xray` -> `Whiskey`, `X-ray`  -- ICAO spelling
__theory/phonetic:78  `Paris` -> `París`  -- Spanish spelling
__theory/language:131  `#Altaic` incl. Japanese/Korean ?  -- Altaic disputed; Japonic/Koreanic separate families
__theory/language:168  `#Caucasian` ?  -- Georgian (Kartvelian), Chechen (NE), Circassian (NW) = 3 families
__theory/grammar:34  Perfect spanish `ongoing` ?  -- rather recent past / still relevant
english/difficult-words:84  `imprecation, urážka` -> `kliatba`  -- imprecation = curse
english/difficult-words:218  `promiscuous, svojský` -> `promiskuitný / neselektívny`  -- wrong meaning
english/difficult-words:172  `snicker, rehotať sa` -> `chichotať sa / uškŕňať sa`  -- snicker = suppressed laugh
english/difficult-words:106  `loquacious, výrečný` -> `zhovorčivý, táravý` ?  -- výrečný = eloquent
english/difficult-words:108  `meed, zásluha` -> `odmena` ?  -- meed = reward
english/difficult-words:90  `ingress, vniknúť` -> `vstup, vniknutie` ?  -- noun, not verb
english/difficult-words:221  `click, kilometer` -> `klick` ?  -- usual military spelling

## Duplicates / misplaced
### within chunks
deutsch/abstract/movement:12 = :74  vsunúť einschieben (exact dup)
deutsch/abstract/movement:38 = :76  stossen/stösst/stiess/gestossen (vraziť / naraziť)
deutsch/abstract/relation:52-53 vs culture/family:13-14  predok/potomok; `r Vor|fahre/n` vs `r Vor|fahr/en` inconsistent
deutsch/abstract/shape:3 = culture/script:39  =strana, e Seite/n
deutsch/abstract/shape:21 strmý steil vs abstract/movement:106 strmý jäh; algorithm:57 plynulý fliessend vs movement:102 plynulý zügig
deutsch/abstract/movement:56,57,59 zhodiť x3; :62,:75 šmariť x2; :43,:45 roztrieť x2
deutsch/abstract/algorithm:51-52 pôvodný x2; abstract/chance:3 vs :33 možno x2; abstract/time:53 vs :64 niekedy x2
deutsch/abstract/movement:15 vs change/shape:28  quetschen x2
deutsch/change/shape:3,5  einbiegen x2 (prehnúť/zabočiť); :37,:39 aufbinden opposite meanings
deutsch/culture/cloths:54-55  r Slip/s x2
deutsch/culture/family:54 vs :66  nevesta (Schwiegertochter / Braut) -- add (snacha) / (na svadbe)
deutsch/culture/food/meal:8 vs :11  predjedlo x2
deutsch/culture/communication:81 vs :95 požiadavka x2; :3 vs :9 tárať x2; :10 vs :54-55? none
deutsch/culture/magic:26,44,46  zariekadlo/zaklínadlo x3
deutsch/abbreviations:12 vs :16  prípadne x2
deutsch/culture/art:25 čmáranica vs culture/script:14 čarbanica (same concept)
deutsch/pronoun:  fagan x2 (6,7), truľo x2 (13,26), fičúr x2 (23,36), zberba x2 (25,54), chlapec x2 (8,19), bifľoš x2 (39,40)
deutsch/culture/stravovanie:39-51  hunting/forester/camping lines in eating file -> life/ or economy/agriculture
deutsch/culture/family:1-9  people/humanity -> life/human?
deutsch/culture/history:46-60  weapons overlap economy/war (check)
- akcia:163 = akcia:273  `tesný, knapp` exact dup
- akcia:145 = communication:46  `=rozlúčiť sa, verabschieden sich`
- akcia:319 = moznosti:42  `zistiť, ermitteln`
- logika:15 = pouzivanie:21  `=účel, r Zweck/e`
- navigacia:17 = survival:3  `kompas, r Kompass/e`
- šport:17 = šport:28  `prekážka, e Hürde/n`
- vzhlad:16 + vzhlad:21  `príťažlivosť, e Anziehung` twice
- človek/sloboda:4 + :6  `dobrovoľný, freiwillig` twice (once with `|`)
- akcia:109 + ľudské správanie/oslava:8  `nádielka, e Bescherung/en`
- pohyb:8 `=zachytiť, erwischen` + presuny:25 `=prichytiť, erwischen`
- common:3 + prislovky:40 `=obzvlášť, besonders`; prislovky:90 `=obzvlášť, äusserst` (äusserst = mimoriadne)
- common:36 `=všelijaký, allerlei` vs prislovky:53 `=rozličný, allerlei` vs :54 `všelijaký, mancherlei` -- inconsistent
- common:21-26 (statt, dank, mittels, ungeachtet, hinsichtlich) duplicate jazyk/predlozky:31-50
- akcia: many same-Slovak heads (dostupný 23/177, prijať 75/137, uviesť 266/321, zohnať 207/230, oddýchnuť si 183/286, ležérny 237/305, biedny 211/301, ozdoba 295-297)
- hovorove:2 `bľabotať, plappern` vs communication:39 `tárať, plappern`
- emotions:61 `cudný, keusch` -- not an emotion (-> povaha)
- prislovky `#spôsob` holds question words + pronouns (wer, was, jemand, kein...) -- not adverbs
- spojky `#príčinné` holds `dass`, `indem` -- not causal
- zásoby:10 `=pripraviť, vorbereiten`, spánok:33 `=námaha` -- off-topic
within file, same pair:
- cloths:4 `vlna, e Wolle/n` = cloths:16 `vlna, e Wolle`
- media:1 = media:21 `príbeh, e Geschichte/n`
- medicine:20 = medicine:48 `podnapitý, beschwipst`
- medicine:25 = medicine:46 `vytriezvieť, ernüchtern`
- medicine:77 = medicine:82 `krvácať, bluten`
- crime:51 `úplatný, bestechlich` ~ crime:91 `skorumpovaný, bestechlich`
- crime:21 `ukoristiť, erbeuten` / crime:31 `ukoristiť, kapern` (fix :31)
- crime:22 `zneužívať, ausbeuten` ~ industry:19 `vyťažiť, ausbeuten` (homonym, ok)
same Slovak head, diff German (ok synonyms, maybe merge with `+`): construction:7/:17 prístavba; construction:88/:89 hrádza; crime:68/:85 spreneveriť; finance:15/:66/:71 vyplatiť; finance:72/:75 splatiť; finance:73/:74 uhradiť; health:18/:19 čistý; health:30/:31 drhnúť; health:24/:39 zašpiniť; industry:4/:5 stolár; industry:44/:45 puzdro; industry:57/:58 zabaliť; war:43/:44 šarvátka; war:50/:83 vzbura; work:6/:42/:44 zamestnanec; work:35/:41 zamestnanie; work:61/:99 používať; work:14/:77 vykonať
misplaced:
- health = hygiene/cleaning, not health (rename `hygiene`), health:49 `závit, s Gewinde` -> technology/industry
- services:11 `potápač` -> sport/work; services:24-31 hair -> own block
- science:24-35 decide/hesitate/impression/think -> human/wisdom or deutsch/deutsch
- household:79-80 `#drugs` (1 line ohorok) -> medicine (smoking, :50-53)
- agriculture:80-95 dogs/cats/horses -> life/_animalia overlaps (check)
- war:85-88 prügeln family (beating) -> crime
- media:28 `denník, s Tagebuch` -- denník also = Tageszeitung, add `(osobný)`
- trade: empty file
dup: behavior:19 = courage:51 `=smelý, kühn`
dup: body:91 = physiology:19 `slina, r Speichel`
dup: herbs:45 `=žihľava, e Nessel` / herbs:109 `žihľava, e Brenn|nessel` (orphan at file end after 3 blank lines)
dup: wisdom:22 = wisdom:131 `vedomý, bewusst`
dup: behavior:105-107 `nadchnúť be|geistern` / mood:36 `=nadchnúť (sa), begeistern sich`
dup: behavior:118-120 `=rozrušiť, aufregen/Aufregung` / love:63-67 `=rozčúliť, erregen + aufregen`, `rozčúliť sa, aufregen sich`
dup: behavior:95 `nahnevať, verärgern` / love:25 `rozhnevať, ver|ärgern`
dup: duty:8 `mögen` / mood:45 `mögen` (different Slovak)
dup: movement:124 `poklona, r Knicks` + 156 `pokloniť sa, knicksen` / 193-194 `=pokloniť sa, verbeugen`, `=poklona, e Verbeugung`
dup Slovak heads in-file: behavior samoľúby 68/74, chvastať sa 57/85, podozrievať 79/81, pokarhanie 188/192, zmätený 98/100/116/138; body tepna 17/19; movement uchopiť 59/94, brodiť sa 138/189
misplaced: wisdom:124-125 zvyk (r Brauch, e Gepflogenheit) under #plan; also behavior:176 zvyk e Sitte -> one place (culture?)
misplaced: wisdom:137 informácia e Auskunft; wisdom:139 jednoduchý schlicht
misplaced: trust:48 =odpustiť vergeben, trust:55 =fakt Tatsache under #betrayal (odpustiť -> love:75)
misplaced: safety:40-41 nadbytočný/prebytočný (abstract/value?), safety:43 vrátnik (economy/work), safety:27-30 key/lock/cage/pakľúč (household?)
misplaced: love:19-89 anger/quarrel/insult bulk -> own section or mood
misplaced: aves:23 kolibrík under #kurotvaré; aves:27-28 kukučka, drop under #holubotvaré; aves:35-47 plameniak..kormorán under #žeriavotvaré (really dlhokrídlovce/plameniaky/veslonôžky)
misplaced: ferae:29 hyena under #mačkovité; ferae:32 medveď under #psovité; ferae:9,18 mýval, skunk under #lasicovité
misplaced: mammalia:24,28 netopier, šupinavec under #hmyzožravce; mammalia:48-49 zajac, králik under #hlodavce
misplaced: herbs:1 pleseň (fungus) among plants; trees:64 chmeľ (vine) among trees
overlap: life/movement (verbs) vs other folders' movement files (abstract/movement, deutsch/pohyb, deutsch/pohyb-telo); life/shape vs deutsch/vzhlad
note: kiefer = trees:7 borovica / body:41 čeľusť (homonym, fine); feige courage:34 / trees:39 (fine)
nature/terrain:18+65  kráter, r Krater -- same line twice
nature/terrain:34 + weather:68  prameniť (quellen / entspringen) -- split, merge in terrain
nature/sound:20+57+104  hučať x3 (lärmen / schwirren+brausen / gellen+tosen); gellen = vrešťať, schwirren = bzučať
nature/sound:10+11  rámus x2 (Radau / Rabatz) -- join with +
nature/sound:59+60, 80+81  bľabotať x2, fňukať x2 -- join with +
nature/sound:55+140  patschen for čľapotať sa and plieskať
nature/sound:94+129  gluckern twice; 78+94 knurren twice
nature/chemia:16+18  lepidlo x2 (Kleber.. / Kleister); 32+37 spáliť x2; 33+36 zapáliť x2
nature/mass:22+59  pružný x2 (elastisch / geschmeidig+dehnbar); 49+50 suchý x2
nature/light:5 vs space:11  Finsternis (temnota / zatmenie) with different articles
nature/chemia:40 blikať flackern vs light:12 blikať blinken -- fine but unlinked
nature/weather:19  vyschnúť, verdorren -- plant word, fits life/plant or mass (suchý)
nature/energy:2-3 + 22-23  sila/odpor/akcia -- abstract, not energy-specific
deutsch/grammar vs deutsch/_grammar/* (noun, verb, types...) -- same topic two places (other fork's scope)
__theory/hiragana vs other kana: no katakana file

### across files (same Slovak + same German; script over all deutsch/, ~130 pairs; main clusters)
pattern: older Slovak-named tree deutsch/deutsch/* repeats the English-named tree (abstract, culture, economy, human, life) -- most cross dups are one line in each
- life/movement:171-174,189,190,193,194 = deutsch/pohyb-telo:1-5,8,10,11  (ľahnúť si, kľačať, kľaknúť, čupieť, brodiť, rozvaliť, pokloniť, poklona) -- pohyb-telo almost fully duplicated
- life/physiology:1-3,7,10,12-14,16,17 = deutsch/pohyb:74-76,46,66,67,58,55,71,79  (dýchať, vydýchnuť, nadýchnuť, plakať, potiť, vypotiť, sliniť, tráviť, pot, dych)
- human/wisdom:76,111,120 + economy/technology:56 = deutsch/logika:18,16,17,11  (domnienka, úmysel, predpoklad, podmienka)
- human/behavior:26,71,89,97,98,134,135,152,156,161 = deutsch/odhodlanie:11,38,39 / emotions:14,22,27,29 / spravanie-vlastnosti:6 / povaha:1 / akcia:262
- human/love:51,56,88 + human/wisdom:71 + human/wisdom:10 = deutsch/communication:28,30,24,31,34  (hádka, spor, ohovárať, názor, pripomenúť)
- human/safety:1,3,18 = deutsch/survival:14,12 + akcia:49  (dobrodružstvo, dobrodružný, dávať pozor)
- human/courage:1,3 = deutsch/emotions:45,46 (hanba, hanblivosť); human/mood:75 = emotions:53,56 (zábavný)
- abstract/value:1,2,4,20 = deutsch/pouzivanie:13,15,3 + common:3 + prislovky:40  (dôležitý, podstatný, významný, obzvlášť x3)
- abstract/space:34,37,42,51,73 = deutsch/common:9,16 + predlozky:8,4 + umiestnenie:9  (pozdĺž, v, pred, neďaleko, vyčnievať)
- abstract/relation:47 = predlozky:40 (vrátane); abstract/chance:11,23 = moznosti:15,13 (výnimočný, výnimka)
- abstract/time:24,50 = akcia:243 + common:34 (trvalý, okamžite); abstract/algorithm:37,41 = presuny:16 + akcia:61 (zostať, stráviť)
- change/change:7,18,31 = deutsch/tvorenie:7,4 + akcia:4  (stvorenie, stvoriť, upadať)
- abstract/movement:113,114 = štruktúrne zmeny:1,3 (otvoriť, otvorený)
- culture/politics:6,31 = ludske akcie/úrad:1,5 (úrad, preukaz); economy/work:36 = spravanie-socialita:15 (spoločnosť)
- economy/work:68,100 = človek/úspech:6 + pouzivanie:9 (chyba, užitočný); economy/finance:133,134 = odhodlanie:52 + akcia:85 (odoprieť si, dopriať)
- economy/fun:16 = kultúra/hry:5 (pohrávať sa, tändeln); culture/art:46 = kultúra/hry:2 (spielen)
- culture/communication:91 = deutsch/communication:13 (námietka, Einwendung)
- culture/magic:52,55,56,58,59,62 = zodiac animals repeated in life/_animalia + economy/agriculture (ok as zodiac list, but plurals differ: Krebs vs Krebs/e, Löwe vs Löwe/n, Stier vs Stier/e)
- culture/food/fruit:40,48 = life/_plantae/trees:40,47 (moruša, gaštan); culture/magic:2 = life/shape:7 (obor, Hüne)
- economy/agriculture:73,76,83,88 = life/_animalia/ungulata:42,43 + ferae:21 + ungulata:6 (ovca, koza, mačka, kôň)
- economy/war:13 = life/body:121 (pošva, Scheide -- homonym sword sheath / vagina, ok); economy/construction:52 = life/body:15 (komora, homonym ok)
- economy/crime:60 = human/trust:56 (podvod); culture/stravovanie:54 = economy/crime:20 (korisť); culture/religion:24 = human/trust:11 (viera)
- economy/science:8,34 = human/power:13 + human/wisdom:48 (skúsenosť, premýšľať)
- nature/sound:80,97,99,144 = life/physiology:9 + life/movement:47,28 + deutsch/communication:19 (fňukať, grgať, mľaskať, tárať)
- nature/weather:12 = abstract/shape:58 (kvapka); nature/energy:21 = change/change:21 (reagovať); particles:7,12 = spojky:35 + prislovky:29 (doch, fast)
- economy/fun:14 = economy/construction:62 (veža); abstract/shape:39 = economy/transport:42 (koleso); abstract/shape:3 = culture/script:39 (strana)
### notation inconsistent between duplicate lines (decide one)
- `r Vor|fahr/en` culture/family:13 vs `r Vor|fahre/n` abstract/relation:52
- `e Maul|beere/n` food/fruit:40 vs `e Maulbeere/n` trees:40; `ausser|gewöhnlich` moznosti:15 vs abstract/chance:11 without |; `e Ab|sicht` wisdom:111 vs `e Absicht` logika:16; `e Er|fahrung` power:13 vs economy/science:8; `ver|wirren` behavior:97 vs emotions:27; `e Feder/n` household:29 vs `e Feder` animal:21; `e Ordnung/en` structure:1 vs `e Ordnung` health:26; `r Schweiss/e` pohyb:71 vs `r Schweiss` physiology:16
- `e Finsternis/se` nature/space:11 vs `s Finsternis/se` nature/light:5 (s wrong)

## Reorganization proposals
small (minutes each):
1. delete exact in-file dup lines: abstract/movement:74, deutsch/akcia:273, šport:28, človek/sloboda:6, economy/cloths:16, media:21, medicine:46,48,82, human/wisdom:131, nature/terrain:65
2. fill or delete empty files: deutsch/deutsch/shapes, ľudská povaha/hodnoty, economy/trade (or move finance buy/sell/market block into trade)
3. notation pass: `das/die` -> `s/e` (human/safety:28, life/body:16), `e|r` -> `r` (tetrapoda:26), missing articles (religion:7, odhodlanie:29, finance:125, weather:65), missing spaces after `,`/`-` (agriculture:99, construction:38, transport:85, chemia:16)
4. join same-Slovak-head synonym lines with `+` (lists in C/D/E duplicates above: hučať, rámus, lepidlo, spáliť, vyplatiť, zamestnanec ...)
5. fix wrong order headers in life/_animalia/aves, ferae, mammalia (kolibrík, kukučka, hyena, medveď, netopier, zajac)
6. merge 1-4 line stubs: science/nature -> nature/space; human/character -> human/behavior; __difficult-words -> english/difficult-words or a Slovak file; __abbr -> english/
larger:
7. rename deutsch/pronoun -> culture/insults (holds people-type insults, no pronouns); economy/health -> economy/hygiene; culture/stravovanie -> culture/food/eating
8. merge deutsch/grammar into deutsch/_grammar (noun rules -> _grammar/noun, verb classes -> _grammar/verb); consolidate its 2 `členy` + 3 `množné číslo` blocks
9. dissolve the Slovak-named tree deutsch/deutsch/* into the English tree: pohyb-telo -> life/movement, pohyb -> life/physiology+movement, logika -> human/wisdom, emotions/povaha/spravanie* -> human/behavior+mood, jazyk/* + common -> one grammar/function-words folder (predlozky, prislovky, spojky; abstract/space prepositions too), survival/navigacia -> one file; ~130 cross dups disappear
10. split deutsch/akcia (326 unsorted) into the topic files; split human/love (anger/quarrel bulk -> human/anger) and nature/sound (animal / body / speech)
cross-folder: same Slovak concept lists exist in other languages/* (chinese, russkiy ...) -- one shared concept list per topic would keep files aligned (see report/languages.md)

Review note: all 223 Errors proposals checked against the cited lines (line numbers all matched; paths without `deutsch/` prefix resolve under deutsch/); Duplicates/misplaced sampled (~50 entries, all confirmed); Reorganization items checked (empty files, spacing, dup lines) -- nothing misleading found.
## Review: 223 proposals checked, 5 marked wrong, 14 marked uncertain [2026-10-19]
