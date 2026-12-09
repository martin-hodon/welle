# languages (russkiy, polski, espanol, francais, chinese, basic) -- typos + other report
scope: 6 folders, 271 files, ~11.8k lines; all paths below relative to languages/
counts: applied 87 one-line fixes in 46 files | proposed ~240 (`?` = uncertain) | Gaps skipped (see report/languages.md)

overview of conventions per folder
- russkiy: `slovak, русский` + stress accent U+0301 (missing in many blocks), `=` head, `- ` derived, `#` taxon/topic; Latin letters hidden inside Cyrillic (grammar) -- fixed
- polski: one 719-line dump, column order REVERSED `polish, slovak`; abstract/shape = untranslated ru/de template
- espanol: `slovak, spanish`, no gender/article markers, `(a)/(de)` governed preposition; Slovak+English file names mixed
- francais: flat `area-topic` files, `slovak, french [ipa]` simplified IPA, no le/la markers, no headings
- chinese: `slovak, 汉字 [pīnyīn]`, pinyin spacing mixed (spaced vs joined), `#` group headings, `=N` stroke groups in __radicals
- basic: `english, foreign` (not Slovak); greek/latin = word roots, hindi/malay = travel words
- stray Cyrillic letters inside Slovak words (а́, ӓ) found in polski, francais, chinese -- fixed; worth a repo-wide grep `[а-яӓ]` in Latin-script lines

## Structure

### russkiy + basic
russkiy/ (65 files, 1389 lines)
- alphabet (32) -- Cyrillic -> romanization (cz-style / en-style)
- basic (43) -- conjunctions, particles, prepositions, pronouns
- grammar (35) -- noun gender by ending (#gender)
- phrases (2), pronoun (12) -- one idiom; pronouns + possessives (+ stray `hlupák`)
- abstract/ choice(3) count(1) result(20) risk(5) shape(52) size(10) space(20) structure(10) time(40) value(35)
- culture/ art(13) beauty(11) calendar(4) fantasy(8) food(29) language(4) law(11) living(6) politics(2) religion(6) sport(1)
- economy/ agriculture(103) cloth(46) consumer(16) contruction(28) finance(18) gastro(16) health(18) manufacture(10) transportation(6) war(7) work(1)
- life/ activity(14) behaviour(5) body(63) communication(10) ethiology(2) feeling(22) movement(33) physiology(7) senses(41) sound(9) thinking(24)
- life/_animalia/ animalia(14) arthropoda(50) aves(65) ferae(35) ichthyes(33) mammalia(57) passeri(28) tetrapoda(30) ungulata(47)
- nature/ energy(14) material(7) movement(58) physics(13) terrain(19) weather(5)
conventions: `slovak, русский`; `=` group head, `- ` derived word, `+` synonym join, `#` = section (taxon/topic), no `=Heading`; stress accents (U+0301) on most words
deviations:
- stress marks missing in whole files/blocks: agriculture 1-44 + 50-85, finance 3-13, health, senses, physics, sound 1-4, thinking 1-3, time 12-38, beauty 1-7, all life/_animalia/*
- ё written inconsistently (осётр, ёж-less `ежик`, `орел`, `еще`)
- German entries left in Russian file (shape, mammalia, ungulata)
- tiny files (1-3 lines): count, choice, sport, work, politics, phrases, ethiology
basic/ (4 files, 343 lines) -- word roots, `english, foreign` (NOT slovak): greek (145) latin (137) numerals/prefixes/roots with example words in `()`; hindi (19) malay (42) travel basics
- greek/latin give nom/gen pairs `nyx/nyktos` inconsistently (some only genitive)
- greek:145 reversed order `foreign, english`

### polski + francais
#### polski (3 files, 780 lines)
files:
- __polish-words (719) -- mixed vocabulary, ORDER REVERSED: `polish, slovak` (all other folders `slovak, foreign`); l.1-15 sound-correspondence rules `ks => kn`, `rz => ž`...; months, countries, animals, then ~600 unsorted words
- abstract/shape (48) -- unfinished copy of a shape template: Polish only l.1-23 partly; l.8,13-15,18-19 still Russian (стержень, лист, доска, сеть, квадрат, прямоугольник); l.25-48 still German (`e Ecke/n`, `r Würfel`, `schräg`...)
- culture/cities (13) -- city exonyms (Monachium, Wiedeń, Paryż, Madryt, Rzym, Mediolan, Stambuł, Kair, Nowy Jork); all correct
conventions: `=word` heads in shape; `#1D/#2D/#3D` headings; `- ` derived words in __polish-words; no gender markers

#### francais (36 files, 2207 lines)
files (flat, `area-topic` names, no subfolders):
- abstract-grammar (20) pronouns, qui/que; abstract-logic (57) cause, truth, relation, list/set, et/ou; abstract-number (52) numerals, math terms, quantity; abstract-place (67) location, directions, dimensions, prepositions; abstract-shape (24) geometry with IPA; abstract-time (92) time words, months, weekdays; abstract-value (64) risk, good/bad, importance, frequency
- character (62) traits, no IPA; education (15) school, discover/invent, no IPA
- human-art (42) arts, music, theatre; human-cloth (94) clothes, accessories, sewing, washing, hygiene, hair; human-faith (34) religion; human-food (135) farming + food + kitchen, l.102-134 no IPA; human-govern (68) state, law, crime, army, war; human-industry (107) work, crafts, tools, building, furniture; human-social (95) family, marriage, festivals, speech acts; human-story (52) fantasy creatures, magic, story, knights; human-study (20) school, library, science subjects, hospital; human-travel (61) horse tack, ships, vehicles, roads
- language (24) speech, writing, punctuation, no IPA
- life-animal (144) animals by class; life-eco (37) predator/prey, nests, herds; life-feel (161) emotions + virtues, l.135-160 no IPA; life-move (117) skeleton, body parts, movement verbs, l.86-117 no IPA; life-plant (113) plants, trees, vegetables, fruits, cereals; life-sense (76) eye/ear/nose/mouth/skin + colours, tastes; life-think (43) brain, thinking, memory, sleep
- material (26) water, gases, fuels, no IPA, stray `=====` l.25; medicine (27) illness, doctor, no IPA; movement (11) go/come/carry, orphan `- ` items; shape (41) shapes, no IPA (parallel to abstract-shape)
- world-atmo (52) weather, seasons, air gases; world-cosmos (15) space; world-energy (68) matter, states, energy, light, sound, force, heat; world-geo (38) relief, rocks, metals; world-hydro (53) water bodies, coast
conventions: `slovak, french [ipa]`; `+` joins synonyms/feminine; `- ` derived; no `#`/`=` headings at all; no article/gender markers (le/la missing everywhere -- consider `r/e`-like marker)
IPA: simplified, consistent: `o` for ø/ɔ, `e` for ɛ, `r` for ʁ, `u` for ɥ, nasals ã ẽ õ œ̃; ~10 files (character, education, language, material, medicine, movement, shape, parts of human-food/life-feel/life-move) have no IPA

### espanol
espanol/ 81 files, 3361 lines; 9 topic dirs + 5 top files
- abstract/: count (32) quantity/frequency/demonstratives; material (85) substances, elements, textures; pohyb (81) manipulation verbs; priebeh (23) process/sequence; shape (104) shapes, dimensions, holes; sily (50) weight/speed/heat/light/fire; size (11); space (51) place adverbs + time adverbs; time (18) parts of day
- basic (7) conjunctions; frazy (19) idioms; gramatika (360) articles, plural, pronouns, adj endings, verb irregularity classes, tense endings; other (183) unsorted mixed vocab; pronoun (16) people insults/slang (no pronouns)
- biology/: botany (20) plant parts; ethology (49) hunting/herds/nests; physiology (90) body functions, senses, tastes, sounds
- culture/: calendar (13) units + Jan-Mar only; family (29); history (30) nobility/castle; jazyk (21); jedlo (63) fruit/veg/dairy/baking; náboženstvo (53) church + funeral + marital status; oblecenie (41) clothes/jewelry; politika (21); právo (46); šport (9); umenie (33); vojna (57) weapons/ranks
- economy/: agriculture (75) tools, farm, animals; buildings (25); cloths (19) textiles/sewing; finance (53); furniture (12); gastro (65) meals, utensils, cooking verbs; health (43) injuries, illness, cleaning; industry (66) tools, crafts, roofs; services (18); tovar (51) goods/containers; transportation (75) ships, roads, vehicles
- life/: action (10); body (101) human + animal parts; bývanie (20) settlements/home; life (14) hunting (= ethology); movement (49) gait/hit/carry; names (16) geo proper names; shape (20) hair/appearance; správanie (77) emotions/traits; tajomstvo (12) hiding; terrain (39) astro + water + mountains; work (19)
- nature/: change (2); energy (1); light (16) colours; liquid (2); movement (15); sound (16); terrain (18); weather (42)
- psychology/: behaviour (93); cognitive (44); creativity (45) fantasy, toys, chess; komunikácia (45); opinion (34); plán (18); relationships (27) family again; responsibility (48); security (42); správanie (70); use (9)
- taxonomy/: animalia (9) invertebrates; arthropoda (34); aves (64); cities (20); countries (28); flowers (7); ichthyes (22); mammalia (62); tetrapoda (18); trees (16)
conventions: `slovak, spanish` per line, blank line between groups; `- ` derived word; `+` alternative; `(a)`/`(de)`/`(por)` governed preposition after verb; `(note)` disambiguation on Slovak side. No gender/article markers anywhere (gender implied by -o/-a only). `=word` group head used sporadically (biology/ethology:20, economy/furniture:1,2,6, economy/tovar:39, economy/transportation:69 `=ship`). gramatika: ALLCAPS sections + `#class` + `##` tense + bare `=` separators.
deviations: frazy reversed order (spanish, slovak); gastro:16 `:` instead of `,`; psychology/relationships:1 leading empty line; mixed Slovak/English file and dir names (pohyb, priebeh, sily, jazyk, jedlo, náboženstvo, oblecenie, politika, právo, šport, umenie, vojna, bývanie, správanie, tajomstvo, komunikácia, plán, tovar, frazy, gramatika vs English rest).

### chinese (abstract, basic, culture, economy, grammar/script files)
files:
- abstract/action (79) -- change, create, lose, damage, search, repair verbs
- abstract/beauty (43) -- pretty/ugly, great, fame, honour, liking
- abstract/importance (60) -- strange/common, reason/cause, need/important, urgent
- abstract/information (58) -- same/different, right/wrong, thing/fact/rule/method/state
- abstract/number (40) -- counting, 0-10, 100..亿, SI prefixes, rate
- abstract/process (34) -- repeat, start/end, order/series, plan, estimate
- abstract/risk (21) -- safety, luck, danger, insurance
- abstract/shape (18) -- hole, triangle, ball, net, slope
- abstract/size (61) -- big/small dimensions, increase, enough/much/few, whole/part, full/empty
- abstract/space (40) -- places, here/there, locatives, directions
- abstract/time (78) -- units, seasons, already/still/never/always, today, early/late
- basic (171) -- grammar words: aspect particles, suffixes, complements, negation, degree/modal adverbs, questions, conjunctions, modal verbs, coverbs
- culture/activity (46) -- hobby, meet, games, prizes, choose, ball sports
- culture/art (40) -- arts, music, film/TV, theatre, instruments
- culture/calendar (3) -- week
- culture/ethics (4) -- good/bad
- culture/fantasy (8) -- magic, ghost, vampire
- culture/food/animal (27) -- meat, dairy, eggs (#sub-headings)
- culture/food/drink (5) -- tea, coffee, alcohol
- culture/food/fruit (58) -- fruit + nuts by botanical group
- culture/food/meal (3) -- soup, lollipop, chocolate
- culture/food/vegetable (62) -- vegetables, legumes, cereals by group
- culture/history (3) -- history, ancient, civilisation
- culture/language (2) -- sentence, word
- culture/law (43) -- justice, courts, punishment, crimes
- culture/_people (40) -- famous people, Chinese transcription, no pinyin
- culture/politics (64) -- state, regions, rulers, government, -isms
- economy/agriculture (16) -- field, farm, horse, garden
- economy/cloth (43) -- wear, sew, garments, shoes, jewellery
- economy/construction (51) -- build, settlements, buildings, rooms, roads
- economy/education (53) -- school, teach, test/check, train, invent, research
- economy/finance (52) -- money, debt, prices, rich/poor, obtain/give
- economy/gastro (26) -- dishes, restaurant, cutlery, cooking verbs
- economy/health (59) -- medical, diseases, pain, clean/dirty
- economy/industry (13) -- broom, tools, system
- economy/manufacture (63) -- stationery, electrics, furniture, toiletries, appliances
- economy/religion (41) -- gods, temples, clergy, burial, religions, holidays
- economy/retail (14) -- shops, trade, buy/sell, haircut
- economy/technology (10) -- login, keyboard, upload
- economy/transportation (30) -- ships, vehicles, plane, post
- economy/war (53) -- military, weapons, fighting
- economy/work (66) -- work, wages, help, duty, jobs, employment
- measures (32) -- measure words
- particles (21) -- sentence-final particles, interjections
- phrases (69) -- set phrases + #Chengyu (no pinyin)
- pronoun (12) -- personal pronouns
- pronunciation (78) -- initials/finals/tones with IPA
- __radicals (123) -- radicals/components by stroke count (=N)
- __syntax (5) -- word order templates
- transliteration (56) -- syllable chars for foreign names + #surnames
- writing (45) -- stroke-order rules, stroke types with example chars
conventions: `slovak, 汉字 [pīn yīn]` (+ joins alternatives); `=` head/core word, `- ` derived compound; `#` sub-heading in basic, food/*, phrases, pronunciation, transliteration, writing; `=N` stroke-count group in __radicals. Pinyin spacing inconsistent: per-syllable `[biàn huà]` in most files, word-joined `[jīròu]` in food/*, politics (part), religion, retail, war, space. Chengyu, _people, some basic lines carry no pinyin. Neutral tone sometimes written with tone mark (`[lǐ zǐ]`, `[qián zǐ]`, `[gùn zǐ]`, `[chángzǐ]`).

### chinese (human, life, nature, science)
(chinese part 2: human/, life/, nature/**, science/)
files:
- human/communication (140) -- speech acts: tell, ask, praise, complain, lie, secret
- human/family (43) -- people, relatives, spouses, siblings
- human/mestá (37) -- world cities (Europe, Asia)
- human/society (27) -- society, meeting, festival, gift, grant
- human/štáty (77) -- countries by continent
- life/body (68) -- body parts, organs, bones (+ animal parts: feather, fur, tail, hoof, wing)
- life/feeling (116) -- emotions, character traits (pride, patience, mischief)
- life/pohyby (118) -- body movement: walk, fall, throw, grab, flee
- life/senses (62) -- sleep, voice sounds, breathing, eating, tastes
- life/spravanie (46) -- life/death, age, sex, tiredness, hunger (NOT behaviour)
- life/stromy (47) -- trees (= nature/stromy + 1 line)
- life/thinking (78) -- intelligence, idea, meaning, reality, memory, dream
- life/vision (22) -- colours, light/dark, look/see
- nature/_animals/aves (9) -- birds (only 5)
- nature/_animals/bezstavovce (10) -- molluscs, worms, jellyfish
- nature/_animals/cicavce (47) -- mammals by order (monotremes..primates)
- nature/_animals/cicavce-kopytníky (36) -- ungulates + whales
- nature/_animals/cicavce-mäsožravce (33) -- carnivores
- nature/_animals/dinosaury (32) -- dinosaur genera
- nature/_animals/hmyz (54) -- arthropods (arachnids, crustaceans, insects)
- nature/_animals/tetrapoda (24) -- amphibians + reptiles
- nature/chemia (1) -- single verb "zvlhčiť"
- nature/fyzika (70) -- motion verbs, speed, mass, temperature, light, force, fire
- nature/liquid (10) -- melt, freeze, flow, spray
- nature/material (60) -- materials, metals, elements
- nature/movement (21) -- fix, open/close, twist, insert
- nature/rastliny (76) -- flowers/herbs by APG order headings
- nature/stavba rastlín (21) -- plant parts (leaf, root, fruit)  [file name with space]
- nature/stromy (45) -- trees
- nature/terrain (37) -- landforms, waters, soil
- nature/vesmir (50) -- cosmos, directions, Moon phases + geologic eras + continents
- nature/weather (50) -- weather, temperature, water, wind, precipitation
- science/medicína (27) -- molecular/cell biology terms (not medicine)
- science/taxonomia (7) -- taxonomic ranks
conventions: `slovak, 汉字 [pīnyīn]`; `=word` headword; `- ` derived (shares character); `+` joins synonyms;
  `#Group` headings only in _animals/* and rastliny (taxon groups); `--` separator lines in life/senses:42,47 (only there).
deviations: pinyin spacing mixed (joined `[shuōhuà]` vs spaced `[shuō huà]`, even within one file, e.g. human/mestá 1-27 vs 29-36);
  rastliny headings English/Latin (#Monocots, #Rosales) while _animals headings Slovak (#hlodavce) except #afrotheria;
  science/medicína half the Slovak column in English; folder/file names mix Slovak (mestá, štáty, pohyby, stromy, vesmir, fyzika) and English (body, feeling, terrain, weather).

## Applied fixes (check with `git diff -- languages/{russkiy,polski,espanol,francais,chinese,basic}`)

### russkiy + basic
russkiy/grammar:4  `- тeль` -> `- тель` (Latin e)
russkiy/grammar:5  `- aрь` -> `- арь` (Latin a)
russkiy/grammar:13  `- a` -> `- а` (Latin a)
russkiy/grammar:30  `- детaль` -> `- деталь` (Latin a)
russkiy/grammar:33  `- e` -> `- е` (Latin e)
russkiy/grammar:34  `- o` -> `- о` (Latin o)
russkiy/life/_animalia/arthropoda:15  `Богомол` -> `богомол` (capital)
russkiy/abstract/structure:5  `поочерёднонареч` -> `поочерёдно` (dictionary tag `нареч` glued on)

### polski + francais
polski/__polish-words:380  `v opałach` -> `w opałach`
polski/__polish-words:407  `nehnuteľosť` -> `nehnuteľnosť`
polski/__polish-words:648  `nа́razník` (Cyrillic а + accent) -> `nárazník`
polski/__polish-words:719  `wiśienka` -> `wisienka`
francais/character:3  `krа́sny` (Cyrillic а) -> `krásny`
francais/character:53  `pomstichtivý` -> `pomstychtivý`
francais/world-hydro:12  `zа́toka` (Cyrillic а) -> `zátoka`
francais/life-animal:21  `[burdō]` -> `[burdõ]`
francais/human-faith:27  `[tāpl]` -> `[tãpl]`
francais/abstract-logic:21  `[ʃãze]` -> `[ʃãʒe]`
francais/abstract-logic:22  `[ʃãzmã]` -> `[ʃãʒmã]`
francais/abstract-time:10  `récemment [resamõ]` -> `[resamã]`
francais/human-food:19  `pain [ẽ]` -> `[pẽ]`
francais/human-govern:6  `[papylasjõ]` -> `[popylasjõ]`
francais/human-govern:24  `prison [prisõ]` -> `[prizõ]`
francais/human-industry:107  `[apriratœr]` -> `[aspiratœr]`
francais/human-social:37  `veuf [œ]` -> `[vœf]`
francais/life-animal:93  `alouette [alwer]` -> `[alwet]`
francais/life-animal:96  `rossignol [roziɲol]` -> `[rosiɲol]`
francais/life-animal:115  `chien [ʃje]` -> `[ʃjẽ]`
francais/life-feel:62  `jubilation [ʒubilasjõ]` -> `[ʒybilasjõ]`
francais/life-feel:93  `orgueilleux [orgojo]` -> `[orgœjo]`
francais/life-feel:123  `patience [pãsjãs]` -> `[pasjãs]`
francais/life-move:80  `trembler [trãbl]` -> `[trãble]`
francais/life-plant:26  `vigne, [vijn]` -> `vigne [viɲ]`
francais/life-plant:31  `châtaignier [ʃateŋe]` -> `[ʃateɲe]`
francais/life-think:20  `zapamätať si. mémoriser` -> `zapamätať si, mémoriser`

### espanol
espanol/culture/jedlo:24  `červený kapusta` -> `červená kapusta`
espanol/economy/gastro:28  `tabla de cordar` -> `tabla de cortar`
espanol/frazy:14  `echar agua el mar` -> `echar agua al mar`
espanol/psychology/responsibility:1  `umožňiť` -> `umožniť`
espanol/taxonomy/cities:6  `Rim` -> `Rím`
espanol/taxonomy/countries:10  `Dinemarca` -> `Dinamarca`
espanol/gramatika:49-52  `-és/-ésa` `-ín/-ína` `-ón/-óna` `-án/-ána` -> `-és/-esa` `-ín/-ina` `-ón/-ona` `-án/-ana`  -- feminine loses accent (francesa)

### chinese (abstract, basic, culture, economy, grammar/script files)
chinese/basic:9  `等等 pděng děng]` -> `等等 [děng děng]`
chinese/basic:12  `化 [hùa]` -> `化 [huà]`
chinese/basic:53  `纵然 (zòng rán)` -> `纵然 [zòng rán]`
chinese/abstract/number:10  `两 [liǎng` -> `两 [liǎng]`
chinese/culture/art:27  `[jùy uàn]` -> `[jù yuàn]`
chinese/culture/food/fruit:37  `ríbezla` -> `ríbezľa`
chinese/culture/food/vegetable:48  `粮食 (liáng shi)` -> `粮食 [liáng shi]`
chinese/culture/politics:43  `monarch` -> `monarcha`
chinese/economy/health:1  `[yīs hēng]` -> `[yī shēng]`
chinese/economy/manufacture:4  `剪刀[jiǎn dāo]` -> `剪刀 [jiǎn dāo]`
chinese/economy/manufacture:17  `[làz hú]` -> `[là zhú]`
chinese/economy/transportation:30  `[hángk ōng]` -> `[háng kōng]`
chinese/economy/work:61  `úvӓzok` (Cyrillic ӓ U+04D3) -> `úväzok`

### chinese (human, life, nature, science)
chinese/human/communication:122  `问好" [wèn hǎo]` -> `问好 [wèn hǎo]`
chinese/human/family:10  `伴” [bàn]` -> `伴 [bàn]`
chinese/human/mestá:7  `[bāsèluōnà]` -> `[bāsàiluónà]`
chinese/human/mestá:17  `[mìníhēi]` -> `[mùníhēi]`
chinese/human/society:27  `[cìy ǔ]` -> `[cì yǔ]`
chinese/human/štáty:4  `Južná kórea` -> `Južná Kórea`
chinese/human/štáty:14  `Saudská arábia` -> `Saudská Arábia`
chinese/human/štáty:50  `Južná afrika` -> `Južná Afrika`
chinese/human/štáty:39,40,45,47,48,52,55,59,60,61,71,72  `...yǎ]` -> `...yà]` (亚 = yà; lines 8,9,16,44,76 already yà)
chinese/human/štáty:57  `[āisāiébǐyǎ]` -> `[āisàiébǐyà]`
chinese/life/pohyby:3  `krok,步` -> `krok, 步`
chinese/life/pohyby:48  `[bàn dào]` -> `[bàn dǎo]`
chinese/life/vision:14  `úplná tam` -> `úplná tma`
chinese/nature/_animals/hmyz:53  `虎頭蜂` -> `虎头蜂` (traditional char in simplified file)
chinese/nature/rastliny:13  `[shuǐxiān]` -> `[huángshuǐxiān]` (pinyin missing 黄)
chinese/nature/rastliny:35  `[qiángwéi]` -> `[qiángwēi]`
chinese/nature/terrain:20  `(gōu hè)` -> `[gōu hè]`
chinese/nature/vesmir:17  `[mǎosù xīngtuán]` -> `[mǎoxiù xīngtuán]` (宿 = xiù in lunar mansions)

## Errors (proposed, not applied)

### russkiy + basic
russkiy/abstract/shape:27  `=špička, e Spitze/n` -> `=špička, остриё` -- German left in Russian file
russkiy/abstract/shape:28  `hrana, e Kante/n` -> `hrana, ребро́ + кро́мка` -- German left
russkiy/abstract/shape:38  `lichobežník, s Trapez/e` -> `lichobežník, трапе́ция` -- German left
russkiy/abstract/shape:39  `kosoštvorec, r Rhombus/Rhomben` -> `kosoštvorec, ромб` -- German left
russkiy/life/_animalia/mammalia:41  `svišť, s Murmeltier` -> `svišť, суро́к` -- German left
russkiy/life/_animalia/mammalia:42  `syseľ, сурок` -> `syseľ, су́слик` -- сурок = svišť
russkiy/life/_animalia/ungulata:14  `=ťava, s Kamel` -> `=ťava, верблю́д` -- German left
russkiy/life/_animalia/ungulata:15  `ťava dvojhrbá, верблюд` -> `ťava dvojhrbá, двуго́рбый верблю́д + бактриа́н` -- верблюд = generic camel
russkiy/abstract/shape:49  `=hranatý, квадра́тный` -> `=hranatý, углова́тый` -- квадратный = štvorcový
? russkiy/abstract/shape:42  `=kocka, ку́бик` -> `=kocka, куб` -- кубик = kocka hracia/kocôčka
russkiy/abstract/time:21  `predtým, до` -> `predtým, ра́ньше` -- до = preposition "pred"
russkiy/abstract/time:22  `potom, после` -> `potom, пото́м` -- после = preposition "po" [REVIEW: ? -- после is also an adverb "afterwards, later" (поговорим после); потом is more usual but current not wrong]
russkiy/abstract/space:20  ? `dole, вниз` -> `nadol, вниз` (dole = внизу́) -- direction vs place
russkiy/abstract/value:35  ? `zapadnutie, зака́т` -> `západ (slnka), зака́т` -- odd Slovak
russkiy/basic:29  `osamelý, оди́н` -> `osamelý, одино́кий` -- один = jeden/sám
russkiy/economy/agriculture:22  `=zalievať, заливать` -> `=polievať, поливать` -- заливать = zaplaviť
? russkiy/economy/agriculture:36  `oberať, обирать` -> `oberať, собира́ть` -- обирать = olúpiť (colloq.) [REVIEW: wrong -- обирать = pick/strip fruit is standard (обирать ягоды, яблоки); current OK]
russkiy/economy/agriculture:82  `žrebec, конь` -> `žrebec, жеребе́ц` -- конь = kôň
? russkiy/economy/agriculture:47  `priesek, просек` -> `priesek, про́сека` -- standard form is fem.
russkiy/economy/contruction:25  `komín, ками́н` -> `komín, труба́ + дымохо́д` -- камин = krb
russkiy/economy/finance:15  `špekulácia, ажиота́ж` -> `špekulácia, спекуля́ция` -- ажиотаж = rozruch, horúčka
? russkiy/economy/war:2  `útok, штурм` -> `útok, ата́ка` -- штурм = šturm
russkiy/culture/beauty:9  ? `škaredý, скве́рный` -> `škaredý, некраси́вый + уро́дливый` -- скверный = zlý, mizerný
? russkiy/culture/living:6  `uhynúť, поги́бнуть` -> `zahynúť, поги́бнуть` -- uhynúť = animals, издохнуть
? russkiy/life/feeling:19  `nadšenie, аза́рт` -> `nadšenie, восто́рг` -- азарт = zápal (hry)
russkiy/life/movement:15  `jazdievať, езжа́ть` -> `jazdievať, е́зживать` -- езжать only with prefix [REVIEW: ? -- е́зживать is obsolete/rare; the usual Russian habitual is е́здить; current езжать alone is non-standard, so a fix is right but the target is doubtful]
russkiy/life/thinking:14  `spomínať sa` -> `spomínať si` -- wrong Slovak reflexive
? russkiy/nature/energy:12  `žiariť, сверка́ть` -> `žiariť, сия́ть` -- сверкать = trblietať sa
? russkiy/nature/movement:56  `triasť sa, дро́гнуть` -> `triasť sa, дрожа́ть` -- дрогнуть = perf. zachvieť sa
russkiy/nature/physics:5  `hmotnosť, вес` -> `hmotnosť, ма́сса` (вес = váha) -- mass vs weight
russkiy/nature/weather:4  `búrka, бу́ря` -> `búrka, гроза́` -- буря = víchrica
russkiy/life/_animalia/arthropoda:22  `svrček, крикет` -> `svrček, сверчо́к` -- крикет = sport
russkiy/life/_animalia/arthropoda:33  `lykožrút, ликофаг` -> `lykožrút, коро́ед` -- ликофаг not a word
russkiy/life/_animalia/arthropoda:34  `chrúst, хруст` -> `chrúst, ма́йский жук + хрущ` -- хруст = chrumkanie
russkiy/life/_animalia/aves:48  `kaňa, канюк` -> `kaňa, лунь` (канюк = myšiak) -- wrong raptor
russkiy/life/_animalia/ichthyes:5  `vyza, виза` -> `vyza, белу́га` -- виза = visa
russkiy/life/_animalia/ichthyes:9  `sardela, сарделька` -> `sardela, анчо́ус + хамса́` -- сарделька = sausage
russkiy/life/_animalia/ichthyes:14  `mrena, мерна` -> `mrena, усач` -- мерна not a word
russkiy/life/_animalia/ichthyes:23  `čert, чёрт` -> `morský čert, морско́й чёрт` -- чёрт alone = devil
russkiy/life/_animalia/mammalia:37  `hraboš, полевая мышь` -> `hraboš, полёвка` -- полевая мышь = ryšavka
russkiy/life/_animalia/tetrapoda:8  `=plaz, пресмыкающиеся` -> `=plaz, пресмыка́ющееся` -- plural vs singular
? russkiy/life/_animalia/ungulata:23  `narval, единорог` -> `narval, нарва́л` -- единорог = jednorožec (old name)
russkiy ё missing (file uses ё elsewhere): agriculture:69 ягненок, finance:12 дешевый, aves:13 перепелка, aves:46 орел, ferae:15 хорек, ichthyes:26 конек, mammalia:24 ежик (-> ёж, jež), senses:35/38/39 черный зеленый желтый, physics:6/7 тяжелый легкий, time:32 еще [REVIEW: ? -- ё is optional in standard Russian print; "file uses ё elsewhere" holds only for senses + ichthyes, not agriculture/finance/aves/ferae/mammalia/physics/time (consistency choice, not an error)]
? russkiy/alphabet:8  `ё: ë / ye` -> `ё: ë / yo` -- ye is е, ё = yo
basic/greek:16  ? `against, para` -> `beside, para` (against = anti/kata) -- para = beside/beyond
basic/greek:102  `ear, otis/otos` -> `ear, ous/otos` -- nominative is ous
? basic/greek:104  `(chirurg)` -> `(surgeon/chiropractor)` -- German word in English gloss
? basic/greek:121-123  `andros, gynaikos, paidos` -> `aner/andros, gyne/gynaikos, pais/paidos` -- only genitive given
basic/latin:68  `to think, cogito` -> `to think, cogitare` -- cogito = "I think"
basic/latin:109-112  `cordis, renis, pulmonis, hepatis` -> `cor/cordis, ren/renis, pulmo/pulmonis, iecur/iecoris` -- genitive only; hepatis is Greek [REVIEW: ? -- nom/gen point is right, but hepar/hepatis IS the medical-Latin noun (Greek gen. is hepatos); classical Latin is iecur/iecoris]
? basic/malay:2  `archipelago, nusa` -> `island, nusa; archipelago, kepulauan` -- nusa = island (poetic)
? basic/malay:4  `lake, danau` -> `lake, tasik (MY) / danau (ID)` -- danau is Indonesian
? basic/hindi:16  `chicken, murga` -> `chicken, murgi/murgh` -- murga = rooster

### polski + francais
#### polski
polski/abstract/shape:8,13,14,15,18,19  Russian words -> `pręt`, `płachta`, `deska`, `sieć`, `kwadrat`, `prostokąt` -- template not translated
polski/abstract/shape:25-48  German words -> róg, bok/strona, czubek, krawędź, brzeg, dziura, ukośny, stromy, trapez, romb, sześcian, stożek, prostopadłościan, ostrosłup, walec, okrągły, kanciasty -- template not translated
polski/abstract/shape:17  `kruh, koło` -> `kruh, okrąg` -- koło already l.12 (koleso) [REVIEW: wrong -- koło is the standard Polish geometric term for a circle (= kruh); okrąg = kružnica; koło/koleso homonym is normal]
polski/__polish-words:36  `księżyc, Mesiac` -> `mesiac` -- lowercase common noun
polski/__polish-words:172  `ongiś, kde bolo tam bolo` -> `ongiś, kedysi, voľakedy` -- ongiś = formerly, not fairy-tale formula
polski/__polish-words:188  `uważać, veriť` -> `uważać, dávať pozor + považovať` -- wrong meaning
polski/__polish-words:215  `dzisiaj, dnešok` -> `dzisiaj, dnes` -- adverb, not noun
polski/__polish-words:320  `udawać, napodobňovať` -> `udawać, predstierať` -- false friend
polski/__polish-words:368  `kęs, hlt` -> `kęs, sústo` -- hlt = łyk
polski/__polish-words:532  `maszt, tyč` -> `maszt, stožiar` -- wrong meaning
polski/__polish-words:559  `dźwig, výťah` -> `dźwig, žeriav` -- výťah = winda [REVIEW: ? -- dźwig is also the formal/technical word for a lift (dźwig osobowy); crane is the main sense]
polski/__polish-words:580  `wybaczyć, ospravedlniť` -> `wybaczyć, odpustiť` -- ospravedlniť = usprawiedliwić
polski/__polish-words:598  `treser, tréner` -> `treser, krotiteľ/cvičiteľ zvierat` -- tréner = trener
polski/__polish-words:654  `kołdra, deka` -> `kołdra, perina` -- deka = koc
? polski/__polish-words:200  `podróż, jazda` -> `podróż, cesta/cestovanie` -- jazda = jazda
? polski/__polish-words:246  `awantura, bitka` -> `awantura, hádka/škandál` -- bitka = bójka
? polski/__polish-words:312  `błękit, modrá` -> `błękit, blankyt` -- sky blue noun
? polski/__polish-words:411  `zarzut, námietka` -> `zarzut, obvinenie/výčitka` -- námietka = zastrzeżenie
? polski/__polish-words:413  `pocisk, guľka` -> `pocisk, strela` -- guľka = kula
? polski/__polish-words:471  `wuj, strýko` -> `wuj, ujo` -- wuj = mother's brother
? polski/__polish-words:489  `ganek, prístrešok` -> `ganek, zápraž/veranda`
? polski/__polish-words:551  `grasować, zakrádať sa` -> `grasować, vyčíňať` -- roam/rampage
? polski/__polish-words:574  `zachłanny, zištný` -> `zachłanny, chamtivý`
? polski/__polish-words:622  `gruchot, rachot` -> `gruchot, rachotina` -- old rickety thing [REVIEW: wrong -- SJP gruchot 1. odgłos gruchotania (= rachot), 2. old rickety thing; current gloss is valid]
? polski/__polish-words:443  `wynik, dôsledok` -> drop or `skutek, dôsledok` -- wynik = výsledok (l.444)

#### francais
francais/abstract-logic:15  `byť, exister` -> `existovať, exister` (+ `byť, être`) -- wrong verb
francais/abstract-logic:50  `spôsob, sorte` -> `druh, sorte` (+ `spôsob, manière/façon`) -- sorte = kind
francais/human-govern:14-15  `volebný hlas, vote` / `hlasovanie, suffrage` -> `hlasovanie, vote` / `volebné právo, suffrage` -- swapped-ish [REVIEW: ? -- vote = (volebný) hlas / hlasovanie, both fine; only suffrage -> volebné právo is a real fix]
francais/human-faith:29  `fara, paroisse` -> `farnosť, paroisse` (+ `fara, presbytère`) -- paroisse = parish
francais/human-food:67  `- éplucheur [eplyʃœr]` -> `- škrabka, éplucheur [eplyʃœr]` -- Slovak missing
francais/human-food:99  `- raňajky, <TAB>petit déjeuner` -> `- raňajky, petit déjeuner [pəti deʒœne]` -- tab, no IPA
francais/life-animal:95  `drozd, merle + grive` -> `drozd, grive` + `kos, merle` -- merle = blackbird (kos)
francais/life-feel:95  `- namyslený, fier` -> `- hrdý, fier` -- fier = proud [REVIEW: ? -- fier also = haughty/conceited (fier comme un paon); hrdý is better but namyslený not wrong]
francais/life-plant:62  `tekvica, courgette` -> `cuketa, courgette` (+ `tekvica, citrouille/courge`) -- wrong vegetable
francais/life-plant:88  `ríbezľa, groseillier` -> `ríbezľa, groseille` + `- ker, groseillier` -- fruit vs bush (cf. l.64-82 pattern)
francais/material:23  `prach, poudre` -> `prášok, poudre` (+ `prach, poussière`) -- poudre = powder [REVIEW: ? -- Slovak prach also = gunpowder (poudre à canon); fix only if dust was meant]
francais/human-travel:32  `vozidlo, voiture` -> `vozidlo, véhicule` -- voiture = auto (l.33)
francais/life-sense:74  `- dotyk, touche` -> `- dotyk, toucher (n.) / contact` -- touche = key/stroke
francais/life-think:21  `pamätať si, souvenir` -> `pamätať si, se souvenir` -- reflexive verb
francais/life-move:57  `čupieť, accroupir` -> `s'accroupir` -- reflexive verb
francais/abstract-grammar:11  `oni, eux [o]` -> `oni, ils [il] + eux [o]` -- eux only stressed form
francais/material:25  stray `=====` -> remove or real heading
francais/life-sense:63  `+  douce` double space -> `+ douce`
? francais/abstract-place:16  `samostatný, isolé` -> `izolovaný, isolé` (samostatný = indépendant)
? francais/character:46  `škodoradostný, malicieux` -> `šibalský, malicieux` -- malicieux = mischievous
? francais/human-cloth:40  `čelenka, diadème` -> `diadém, diadème` (čelenka = serre-tête/bandeau)
? francais/human-food:122 + life-plant:60  `paprika, piment` -> `paprika, poivron` (piment = čili)
? francais/human-social:52  `rival, concurrent` -> `rival, rival` / `konkurent, concurrent`
? francais/human-social:80  `schváliť, accepter` -> `prijať, accepter` (schváliť = approuver)
? francais/life-sense:16  `prižmúriť oči, cligner` -> `žmurkať, cligner` (prižmúriť = plisser les yeux) [REVIEW: wrong -- cligner les yeux = fermer à demi = prižmúriť oči; current OK]
? francais/life-think:11  `rozumieť, concevoir` -> `poňať, concevoir`
? francais/world-energy:30  `horenie, ignition` -> `horenie, combustion` / `zapálenie, ignition`
? francais/world-hydro:51  `mokrý, humide` -> `vlhký, humide` (mokrý = mouillé)
? francais/abstract-logic:13  `vlastnosť, qualité` -> `vlastnosť, propriété` (qualité = kvalita, abstract-value:48)
? francais/life-animal:131-133  srnec/los/sob as `- ` under diviak -> own block under jeleň (l.140)

### espanol
espanol/basic:2  `hoci, a pesar de` -> `hoci, aunque` (+ `napriek, a pesar de`)  -- a pesar de = despite
espanol/culture/jedlo:3  `citrón, citrón` -> `citrón, limón`  -- Spanish citrón = citron fruit
espanol/psychology/opinion:20  `skromnosť, orgullo` -> `skromnosť, modestia`  -- orgullo = pride (line 19)
espanol/economy/finance:52  `- strata, perdición` -> `- strata, pérdida`  -- perdición = ruin, perdition
espanol/taxonomy/aves:12  `kura, gallo` -> `kura, gallina` (+ `kohút, gallo`)  -- gallo = rooster
espanol/frazy:19  `mato el rato` -> `matar el rato`  -- infinitive like other entries
espanol/gramatika:286  `ver -> vi/viste/ve` -> `vi/viste/vio`  -- 3sg preterite is vio
espanol/gramatika:90  `solar` under `#e -> ie` -> move to `#o -> ue`  -- suelo, o->ue verb
espanol/gramatika:271+276  identical `#other (all, ...)` header twice -> one header  -- duplicate header
espanol/gramatika:262,290  `##minuly cas` `##minule pricastie` -> `##minulý čas` `##minulé príčastie`  -- Slovak diacritics
espanol/other:118  `nakloniť, desplomar` -> `zrútiť sa, desplomarse`  -- desplomar = collapse
espanol/life/správanie:6  `trpký, aciago` -> `nešťastný/zlovestný, aciago`  -- aciago = ill-fated
espanol/nature/light:13  `okrový, pardo` -> `okrový, ocre` (+ `hnedosivý, pardo`)  -- pardo = dun brown
espanol/biology/physiology:48  `oblizovať, chupar` -> `cmúľať/cicať, chupar`  -- chupar = suck [REVIEW: ? -- RAE chupar also "humedecer con la boca y lengua" (chupar un helado); lamer is the exact oblizovať, but chupar not wrong]
espanol/biology/physiology:35  `emborrachar` -> `emborracharse`  -- reflexive for "opiť sa"
espanol/life/action:9  `konať sa, celebrar` -> `konať sa, celebrarse / tener lugar`  -- reflexive needed
espanol/abstract/sily:19  `teplý, caliente` -> `teplý, cálido/tibio` (+ `horúci, caliente`)  -- caliente = hot
espanol/life/body:99  `sloní kel, marfil` -> `slonovina, marfil`  -- marfil = ivory material
espanol/nature/energy:1  `plameň, lumbre` -> `plameň, llama` (+ `oheň (v ohnisku), lumbre`)  -- lumbre = fire
espanol/culture/vojna:37  `pasca, emboscada` -> `prepad zo zálohy, emboscada`  -- emboscada = ambush
espanol/taxonomy/countries:21  `Tunis, Túnez` -> `Tunisko, Túnez`  -- country name, Tunis = city
espanol/taxonomy/cities:9  `Geneva` -> `Ženeva`  -- Slovak name, Geneva is English
espanol/psychology/creativity:21  `kentaurus` -> `kentaur`  -- Slovak form
espanol/psychology/creativity:32  `hrkálka, cascabel` -> `rolnička, cascabel` (+ `hrkálka, sonajero`)  -- cascabel = jingle bell
espanol/life/movement:28  `brnknutie (prstom), papirotazo` -> `cvrnknutie (prstom), papirotazo`  -- flick, not strum
? espanol/abstract/count:4  `vzácny, precioso` -> `vzácny, raro/escaso`  -- precioso = lovely, precious [REVIEW: wrong -- Slovak vzácny also = precious (vzácny kov = metal precioso); current OK]
? espanol/abstract/pohyb:17  `otáčať sa, rodar` -> `kotúľať sa, rodar`  -- rodar = roll
? espanol/abstract/pohyb:18  `obrátiť, revolver` -> `prehrabať/premiešať, revolver`  -- revolver = rummage, stir
? espanol/abstract/pohyb:20  `ohnúť, agachar` -> `skloniť (hlavu), agachar`  -- agachar = lower, duck
? espanol/abstract/pohyb:47  `odtrhnúť, apartar` -> `odsunúť/oddeliť, apartar`  -- apartar = set aside
? espanol/abstract/shape:62  `roh, punta` -> `hrot/špička, punta`  -- roh = esquina (other:71)
? espanol/abstract/shape:79  `štvorec, cuadro` -> `štvorec, cuadrado`  -- geometric term is cuadrado
? espanol/abstract/sily:13  `zrýchlený, raudo` -> `bystrý/rýchly, raudo`  -- raudo = swift
? espanol/abstract/sily:43  `spálený, agostado` -> `vyprahnutý, agostado`  -- parched by summer
? espanol/abstract/material:37  `keramika, loza` -> `keramika, cerámica` (+ `kamenina, loza`)  -- loza = earthenware/crockery
? espanol/biology/physiology:4  `nárek, sollozo` -> `vzlyk, sollozo`  -- sollozo = sob
? espanol/biology/ethology:27  `nora, gazapera` -> `nora, madriguera`  -- gazapera = rabbit warren only
? espanol/culture/oblecenie:37  `prsteň (lacný), sortija` -> `prsteň, sortija`  -- sortija not "cheap"
? espanol/culture/politika:19  `vodca, cabecilla` -> `vodca, líder` (+ `kolovodca, cabecilla`)  -- cabecilla = ringleader
? espanol/culture/politika:20  `coligación` -> `coalición`  -- common modern form
? espanol/culture/šport:4  `loptička, bola` -> `guľa/lopta, bola`  -- bola = ball, no diminutive
? espanol/culture/vojna:9  `pochodovať, desfilar` -> `pochodovať, marchar`  -- desfilar = parade
? espanol/economy/agriculture:39  `loviť ryby, faenar` -> `loviť ryby, pescar`  -- faenar = work (at sea)
? espanol/economy/cloths:5  `plachta, toldo` -> `markíza/plachta (strecha), toldo`  -- toldo = awning
? espanol/economy/health:9  `contundido` -> `contuso`  -- standard adjective form [REVIEW: wrong -- contundido is the regular participle of contundir (to bruise); valid as is]
? espanol/economy/transportation:5  `čln, barco` -> `čln, bote/barca`  -- barco = ship generally
? espanol/economy/transportation:75  `zabrzdiť, sofrenar` -> `zadržať koňa (uzdou), sofrenar`  -- horse-reining verb
? espanol/life/life:5  `číhať, atisbar` -> `pozorovať/zazrieť, atisbar`  -- číhať = acechar (ethology:10)
? espanol/life/movement:37  `dotýkať sa, rozar` -> `ľahko sa obtrieť, rozar`  -- rozar = graze
? espanol/life/shape:14  `tučný, corpulento` -> `tučný, gordo`  -- corpulento = stout/burly
? espanol/life/správanie:19 (+ psychology/behaviour:19, psychology/správanie:16)  `rozrušiť, emocionar` -> `dojať/nadchnúť, emocionar`  -- emocionar = move, thrill
? espanol/nature/movement:6  `skrčiť, arrugar` -> `pokrčiť/zvrásniť, arrugar`  -- arrugar = crumple, wrinkle
? espanol/nature/movement:10  `pučiť, aplastar` -> `rozpučiť/rozpľaštiť, aplastar`  -- pučiť unclear (also = sprout)
? espanol/nature/sound:8  `kikiríkať, cacarear` -> `kotkodákať, cacarear`  -- cacarear = hen cackle
? espanol/other:16  `pustošiť, estragar` -> `pustošiť, asolar/devastar`  -- estragar = spoil, corrupt
? espanol/other:53  `vyrovnať, alisar` -> `uhladiť, alisar`  -- alisar = smooth
? espanol/other:57  `lístok, tarjeta` -> `karta/kartička, tarjeta`  -- lístok = billete
? espanol/other:84  `byť možný, caber` -> `zmestiť sa, caber`  -- base meaning "fit"
? espanol/other:116  `nariekať, gemir` -> `stonať, gemir`  -- gemir = moan
? espanol/other:164  `kočovný, ambulante` -> `potulný, ambulante`  -- kočovný = nómada
? espanol/other:167  `podlý, malvado` -> `zlý/zlomyseľný, malvado`  -- podlý = vil, ruin
? espanol/pronoun:4  `zástup, fila india` -> `husí pochod, fila india`  -- single file
? espanol/psychology/cognitive:34  `skúmanie, tanteo` -> `skúšanie/odhad, tanteo`  -- tanteo = trial, sounding out
? espanol/psychology/cognitive:43  `predtucha, agüero` -> `znamenie/veštba, agüero`  -- agüero = omen
? espanol/psychology/responsibility:17  `zamietnuť, negar` -> `poprieť/odoprieť, negar`  -- negar = deny
? espanol/psychology/security:14  `odhad, tino` -> `cit/trefa, tino`  -- tino = good judgment/aim
? espanol/psychology/use:7  `chabý, burdo` -> `hrubý/neohrabaný, burdo`  -- burdo = coarse, crude
? espanol/psychology/use:9  `jednotvárny, apelmazado` -> `zľahnutý/hrudkovitý, apelmazado` (+ `jednotvárny, monótono`)  -- apelmazado = compacted
? espanol/taxonomy/arthropoda:9  `vážka, caballito del diablo` -> `šidielko, caballito del diablo`  -- damselfly, not dragonfly [REVIEW: wrong -- RAE: caballito del diablo = libélula; vážka is fine]
? espanol/taxonomy/ichthyes:3  `raja, manta` -> `raja, raya` (+ `manta, manta`)  -- manta = manta ray only
? espanol/taxonomy/countries:15  `Rumania` -> `Rumanía`  -- RAE preferred form
? espanol/gramatika:214-215  `#c -> ce (1. sg) balbucir`  -- balbucir defective, no 1sg
markup: espanol/economy/gastro:16 `- lyžica (množstvo): cucharada` -> `, cucharada`; espanol/life/správanie:43, psychology/behaviour:37, psychology/správanie:37 `súcitný (hacia), compasivo` -> `súcitný, compasivo (hacia)` (prep on Spanish side); espanol/abstract/sily:35 `repeler (a)` prep marker on transitive verb odd; espanol/economy/transportation:69 `=ship` English group head placed after ship block (move above line 4 or drop)

### chinese (abstract, basic, culture, economy, grammar/script files)
chinese/basic:26  `zápor (minulý/budúci), 没` -> `zápor (minulý / 有), 没`  -- 没 not used for future
chinese/basic:27  `zápor (prítomný), 不` -> `zápor (prítomný/budúci), 不`  -- 不 negates future too
chinese/basic:101  `ako? 怎么` -> `ako?, 怎么`  -- missing comma separator
chinese/particles:6  `okej? 哦` -> `okej?, 哦`  -- missing comma separator
chinese/economy/work:29  `povolanie 职业` -> `povolanie, 职业`  -- missing comma separator
chinese/culture/activity:46, economy/industry:6  `, <TAB>台球` / `, <TAB>桶` -> single space  -- stray tab
? chinese/basic:68  `úplne, 十分` -> `veľmi, 十分`  -- 十分 = very, extremely
chinese/abstract/time:40  `=nikdy, 从来` -> `=nikdy, 从来不/没 ` or `vždy doteraz, 从来`  -- 从来 alone = always, all along
chinese/abstract/space:1  `=miesto, 空间` -> `=priestor, 空间`  -- 空间 = space, not place
chinese/abstract/information:30  `=fakt, 实际` -> `=fakt, 事实 [shì shí]` (or `skutočnosť, 实际`)  -- 实际 = reality/actual
chinese/abstract/information:55  `=riešenie, 答案` -> `=odpoveď, 答案`  -- 答案 = answer [REVIEW: ? -- 答案 also = solution/key to a problem or exercise; odpoveď fits better but riešenie not wrong]
? chinese/abstract/shape:18  `okraj, 尽头` -> `koniec, 尽头`  -- 尽头 = end (of road)
? chinese/abstract/beauty:33,35  `reputácia, 荣誉` / `česť, 光荣` -> `česť, 荣誉` / `sláva, 光荣`  -- 荣誉 honour, 光荣 glory
chinese/culture/food/fruit:19  `moruša, 桑树 [sāng shù]` -> `moruša, 桑葚 [sāng shèn]`  -- 桑树 = mulberry tree
? chinese/culture/food/fruit:50  `mandľa, 扁桃` -> `mandľa, 杏仁 [xìng rén]`  -- everyday word for almond
chinese/culture/food/fruit:29  `[lǐ zǐ]` -> `[lǐ zi]`; economy/industry:7,9 `[qián zǐ]`,`[gùn zǐ]` -> `[qián zi]`,`[gùn zi]`  -- suffix 子 neutral tone
? chinese/culture/history:2  `antický, 古老` -> `starobylý, 古老`  -- 古老 = ancient/old, not "classical"
chinese/culture/law:17  `poprava, 死刑` -> `trest smrti, 死刑`  -- 死刑 = death penalty
? chinese/culture/_people: `儒略.恺撒` etc. (15 lines) -> `儒略·恺撒`  -- Chinese name separator is middle dot ·
? chinese/culture/_people:16  `Kleopatra, 埃及艳后` -> add `克利奥帕特拉`  -- 埃及艳后 is nickname "Egyptian beauty queen"
chinese/economy/education:4  `vedec, 学家` -> `vedec, 科学家 [kē xué jiā]`  -- 学家 is only the -ist suffix
? chinese/economy/religion:32  `islam, 回教` -> `islam, 伊斯兰教 [yī sī lán jiào] + 回教`  -- 回教 dated
chinese/economy/religion:18  `biblia` -> `Biblia`  -- proper noun capitalised
chinese/economy/transportation:6  `jachta, 快艇` -> `jachta, 游艇 [yóu tǐng]`  -- 快艇 = speedboat
? chinese/economy/work:28  `povolanie, 行业` -> `odvetvie, 行业`  -- 行业 = industry/trade sector
? chinese/economy/work:53  `zbrzdiť, 压制` -> `potlačiť, 压制`  -- 压制 = suppress
? chinese/economy/health:24  `žltačka, 黄疸 + 肝炎` -> split `hepatitída, 肝炎`  -- 肝炎 = hepatitis, not jaundice
chinese/phrases:2  `s prepáčením, 对不起` -> `prepáč, 对不起`  -- "s prepáčením" = pardon my language
? chinese/phrases:45  `破关斩将` -> `过关斩将`  -- standard idiom form
? chinese/phrases:68  `sme na jednej lodi, 兔死狐悲` -> `súcit s rovnakým osudom, 兔死狐悲`  -- fox mourns hare = sympathy for kin's fate
? chinese/pronunciation:23  `tongue between teeth` -> `tongue behind upper teeth`  -- z/c/s dental, not interdental
chinese/__radicals:123  `高 [gao]` under `=9` -> add `=10` header above  -- 高 has 10 strokes
? chinese/writing:33-34  `- ㇅`, `- ㇎` -> add example chars  -- only strokes without example

### chinese (human, life, nature, science)
chinese/human/communication:47  `oznámiť, 陈述` -> `konštatovať, vyložiť, 陈述` -- 陈述 = state/set forth
chinese/human/communication:101  `podozrivý, 嫌疑` -> `podozrenie, 嫌疑` -- 嫌疑 is noun "suspicion"
chinese/human/communication:116  ? `vyhovoriť, 劝阻` -> `odhovoriť, 劝阻` -- dissuade; vyhovoriť ambiguous
chinese/human/communication:138  `záhada, 神秘` -> `záhadný, 神秘` -- 神秘 adjective "mysterious"
chinese/human/family:12  ? `sused, 隔壁` -> `vedľajší dom, 隔壁` (sused = 邻居 [línjū]) -- 隔壁 = next door
chinese/human/mestá:13  ? `拿波利 [nábōlì]` -> `那不勒斯 [nàbùlèsī]` -- standard mainland name for Naples
chinese/human/society:4  `meeting, 会议` -> `porada, schôdza, 会议` -- English word in Slovak column
chinese/human/society:5  `stretnutie, 约会` -> `rande, 约会` -- 约会 = date/appointment
chinese/human/society:20  ? `rituál, 典礼` -> `obrad, ceremónia, 典礼` -- 典礼 = ceremony
chinese/human/society:23  `blahoželanie, 贺卡` -> `blahoprajná karta, 贺卡` -- 卡 = card
chinese/human/štáty:22  `法国  [fǎguó]` -> `法国 [fǎguó]` -- double space
chinese/life/body:30  ? `noha, 足 + 脚` -> `chodidlo, 足 + 脚` (noha = 腿 [tuǐ]) -- 脚 = foot not leg
chinese/life/feeling:4  `nálada, 气氛` -> `atmosféra, 气氛` -- 气氛 = atmosphere of a place
chinese/life/feeling:12  `strach, 恐怕` -> `obávam sa (že), asi, 恐怕` -- 恐怕 = "I'm afraid/probably"
chinese/life/feeling:29  `ohromiť, 吃惊` -> `byť prekvapený, 吃惊` -- intransitive "be startled"
chinese/life/feeling:50  `ľutovať, 可怜` -> `úbohý, ľutovať, 可怜` -- 可怜 mainly "pitiful"; ľutovať also line 40 [REVIEW: wrong -- ľutovať also = to pity (ľutovať niekoho) = verb 可怜; l.40 后悔 is the "regret" sense, so both lines are right]
chinese/life/feeling:69  `hanblivosť, 胆怯` -> `bojazlivosť, 胆怯` -- 胆怯 = timid, cowardly
chinese/life/feeling:89  `vytrvalý, 一贯` -> `dôsledný, ustálený, 一贯` -- 一贯 = consistent, all along
chinese/life/pohyby:86  ? `chytiť/zviazať, 接` -> `chytiť, prijať, spojiť, 接` -- 接 = catch/receive/connect, not tie
chinese/life/pohyby:96  `pritisnúť sa, 靠近` -> `priblížiť sa, 靠近` -- 靠近 = approach, be near
chinese/life/senses:8  `- 嘶喊 [sī hǎn]` -> `- kričať chrapľavo, 嘶喊 [sī hǎn]` -- Slovak word missing
chinese/life/senses:10  `- 嘶吼 [sī hǒu]` -> `- revať chrapľavo, 嘶吼 [sī hǒu]` -- Slovak word missing
chinese/life/spravanie:40  `=smiech, 笑` -> `=smiať sa, 笑` -- verb, pair with plakať 41
chinese/life/stromy:21 + nature/stromy:19  `datľovník, 枣树` -> `cicimek (jujuba), 枣树` (datľovník = 椰枣 [yēzǎo]) -- 枣 = jujube
chinese/life/thinking:7  `=zložitý, 难` -> `=ťažký, 难` (zložitý = 复杂) -- 难 = difficult
chinese/life/thinking:39-40  `skutočný, 现实` / `skutočnosť, 真实` -> `skutočnosť, 现实` / `skutočný, pravdivý, 真实` -- glosses swapped
chinese/life/thinking:49  ? `predpovedať, 预计` -> `odhadovať, očakávať, 预计` -- 预计 = estimate
chinese/life/thinking:51  `preventívny, 预防` -> `predchádzať, prevencia, 预防` -- verb/noun, not adjective
chinese/life/thinking:63  ? `skúsenosť, 遭遇` -> `zažiť (nepriazeň), 遭遇` -- 遭遇 = encounter misfortune
chinese/life/vision:5  `svetlo červený, 红彤彤 [hóng tóng tóng]` -> `jasne červený, 红彤彤 [hóng tōng tōng]` -- bright red; current standard tōngtōng
chinese/nature/_animals/aves:3  `pštros, 鸵鸟` -> `pštros, 鸵鸟 [tuóniǎo]` -- pinyin missing
chinese/nature/_animals/cicavce:27  `=potkan, 老鼠` -> `=potkan, 大鼠 [dàshǔ]` -- same as myš 26
chinese/nature/_animals/cicavce:35-36  zajac/králik identical `野兔 + 兔子` -> `zajac, 野兔` / `králik, 兔子 [tùzi]` -- 野兔 hare, 兔子 rabbit; neutral tone
chinese/nature/_animals/cicavce:43  ? `红猩猩` -> `猩猩 [xīngxing]` / `红毛猩猩` -- usual name for orangutan
chinese/nature/_animals/cicavce-mäsožravce:14  ? `tchor, 臭猫` -> `tchor, 艾鼬 [àiyòu]` -- 臭猫 colloquial civet/skunk
chinese/nature/_animals/dinosaury:12  `corythosaurus, 冠龙` -> `corythosaurus, 盔龙 [kuī lóng]` -- 冠龙 = Guanlong (tyrannosauroid)
chinese/nature/_animals/dinosaury:20  ? `spinosaurus, 脊背龙` -- duplicate of 16 (棘龙); usual variant 棘背龙
chinese/nature/_animals/dinosaury:24  ? `偷蛋龙 [tōudàn lóng]` -> `窃蛋龙 [qièdàn lóng]` -- standard scientific name
chinese/nature/_animals/tetrapoda:23  ? `anakonda, 蚺 [rán]` -> `anakonda, 森蚺 [sēnrán]` (蚺 = boa) -- 蚺 alone = boa
chinese/nature/fyzika:7  `prehnúť [napol]` -> `prehnúť (napoly)` -- [] reserved for pinyin
chinese/nature/fyzika:12  ? `转 [zhuǎn]` -> `转 [zhuàn]` -- rotate = zhuàn; zhuǎn = turn/shift
chinese/nature/fyzika:51  `- žiarivý, 光辉` -> `- žiara, 光辉` -- 光辉 noun "radiance"
chinese/nature/fyzika:57-58  `silný, 坚强` / `slabý, 脆弱` -> `odolný, 坚强` / `krehký, 脆弱` -- resilient vs fragile (character)
chinese/nature/liquid:7  `=prúd, 潮` -> `=príliv, 潮` -- 潮 = tide
chinese/nature/material:38  `- oceľ, 钢铁 [gāngtiě]` -> `- oceľ, 钢 [gāng]` -- 钢铁 = iron and steel
chinese/nature/material:39  `titánium` -> `titán` -- Slovak word is titán
chinese/nature/material:60  `bavlna, 棉被 [mián bèi]` -> `bavlna, 棉花 [miánhuā]` -- 棉被 = cotton quilt
chinese/nature/rastliny:36  ? `[xúnmá]` -> `[qiánmá]` -- dictionary standard reading of 荨麻
chinese/nature/rastliny:57  `nechtík, 万寿菊` -> `aksamietnica, 万寿菊` (nechtík = 金盏花 [jīnzhǎnhuā]) -- 万寿菊 = Tagetes
chinese/nature/rastliny:61  `=rasca, 茴香` -> `=fenikel, 茴香` (rasca = 葛缕子 [gélǚzi]) -- 茴香 = fennel
chinese/nature/rastliny:63  ? `aníz, 八角` -> `badián, 八角` (aníz = 茴芹) -- 八角 = star anise
chinese/nature/stavba rastlín:19  `zrnko, 粒子 [lì zǐ]` -> `zrnko, 颗粒 [kē lì]` -- 粒子 = particle (physics)
chinese/nature/terrain:9  `rieka [veľká]` -> `rieka (veľká)` -- [] reserved for pinyin
chinese/nature/vesmir:33-44  geologic periods: pinyin missing (古生代 [gǔshēngdài] etc.)
chinese/nature/weather:32  `zore (...)` -> `červánky, 霞` -- Slovak word for rosy clouds
chinese/nature/weather:33  ? `=hmla, 薄雾` -> `=opar, 薄雾` (hmla = 雾 [wù]) -- 薄雾 = thin mist
chinese/science/medicína:4,5,8,9,11,15,16,17,18,19,20  English in Slovak column -> `gén, nukleotid, erytrocyt, leukocyt, ribozóm, melanín, inzulín, hormón, chromozóm, vitamín, metabolizmus` -- Slovak column in English
chinese/nature/_animals/cicavce:19  ? `#hmyzožravce` containing netopier -> own `#letúne` -- bats not insectivores
chinese/nature/_animals/cicavce-mäsožravce:8  `mýval` under `#lasicovité` -> own `#medvedíkovité` -- raccoon is Procyonidae
chinese/nature/_animals/cicavce-mäsožravce:25,28  hyena under `#mačkovité`, medveď under `#psovité` -- separate families (Hyaenidae, Ursidae)
chinese/nature/_animals/hmyz:31,41  voš under `#polokrídlovce`, blcha under `#dvojkrídlovce` -- lice = Psocodea, fleas = Siphonaptera

## Duplicates / misplaced

### russkiy + basic
- basic:35-40 = pronoun:1-5 (ja ty on my vy) -- keep in pronoun only
- pastier: agriculture:6 = agriculture:51
- podpätok каблук: cloth:19 = cloth:33
- blbosť ерунда: value:20 = thinking:21
- tĺcť колотить: life/movement:30 = nature/movement:41
- ísť идти: life/movement:1 = nature/movement:27 (life/movement vs nature/movement overlap)
- farm animals twice: agriculture (kôň, koza, ovca, mačka, morka) vs _animalia ungulata/ferae/aves; kanec кабан (agri:64) vs diviak кабан (ungulata:13), sliepka курица vs kura курица (aves:12)
- гадость: value:21 svinstvo vs beauty:11 hnus
- taxon sections wrong: aves:20 kolibrík under #kurotvaré, aves:24 kukučka under #holubotvaré, aves:29-30 plameniak/čajka under #žeriavotvaré; arthropoda:37 blcha under #dvojkrídlovce (Siphonaptera); ferae:7 mýval under #lasicovité (Procyonidae), ferae:30 medveď under #psovité (Ursidae), ferae:27 hyena under #mačkovité (Hyaenidae); mammalia:23 netopier, :27 šupinavec under #hmyzožravce
- misplaced: pronoun:12 hlupák; finance:18 bezdomovec; cloth:34 prsteň (jewelry); culture/religion:1 manželstvo; beauty:7 výborný
- basic/hindi + basic/malay are travel words, not "basic" roots like greek/latin

### polski + francais
#### polski
polski/__polish-words:402 = :592  `ocknąć się, precitnúť` exact dup
polski/__polish-words:443/:444  wynik dôsledok/výsledok (see Errors)
polski/__polish-words:174, :183  stożek, sześcian -- belong in abstract/shape (which lacks them in Polish)
polski/__polish-words:17-28 months, 30-34 countries, 63-68 elements -- separate topic blocks inside a flat dump; candidates for culture/calendar, culture/countries, nature/chemistry

#### francais (cross-file, same French word, same meaning)
- shape vs abstract-shape: forme, point, ligne, droite, courbe, angle, cercle, croix, triangle, carré, rectangle, sphère, cube, cylindre, cône, pyramide -- merge (shape has no IPA)
- human-food:102-134 vs life-plant:43-100: ~25 fruits/vegetables/nuts duplicated (pomme, poire, ..., haricot, lentille, pois) -- keep in one (life-plant has IPA)
- character vs life-feel:118-131 + abstract-value:60-62: courage, lâche, patient, honnête, généreux, avare/avarice, gentil, vengeance/vindicatif, joli, laid, beau, rare, courant -- traits in 3 files
- human-study vs education: école, écolier; human-study:17-20 vs medicine:19-25: hôpital, pharmacie, médecin, médicament
- language vs human-social:58-66: parler, dire, raconter; language:10 vs human-study:8 livre
- life-move:89-92 vs life-sense:4-7: sourcil, cil, paupière, pupille; life-move:67-68 vs life-sense:73,75: caresser, toucher
- movement:5-6 vs life-move:63,65: pousser, tirer; movement:8-9 orphan `- bežec/plavec` (heads courir/nager in life-move)
- material vs world-*: eau, glace (world-hydro), neige, vapeur, azote (world-atmo), charbon, pétrole, pierre, terre (world-geo), liquide, gaz (world-energy), savon (human-cloth:76)
- world-energy:43-45 vs life-sense:38-40: son, bruit, silence; world-energy:67-68 vs abstract-time:39,42: rapide, lent
- world-geo:36 vs world-hydro:41 plage; world-atmo:2 vs world-energy:60 chaleur
- abstract-logic:17 vs abstract-time:56 cesser; human-social:72 vs life-feel:35 menacer; human-social:82 vs life-feel:109 remercier; abstract-logic:24 vs character:42 vérité; abstract-logic:25 vs character:50 mensonge
- contradiction: material:18 `hlina, terre` vs world-geo:20-21 `zem, terre` / `hlina, argile`
- misplaced: human-art:42 `žart, blague` (humour, not art); human-cloth:76-93 hygiene/hair (not cloth); human-food:1-17 farming (-> economy/agriculture); human-travel:1-5 horse tack; life-move:1-41 body parts in a "move" file; world-atmo:50-52 chemical elements

### espanol
- TRIPLE copy: life/správanie (77) ≈ psychology/správanie (70) ≈ psychology/behaviour lines 4-65 -- same lines úsmev…ctižiadostivý; keep one (psychology/behaviour), merge extras (life/správanie: trpký, zlostný, odvaha arrojo, túžiť, odvážiť sa, upokojiť; psych/správanie: elán, nedôverčivý, vyzvať)
- psychology/behaviour:70 = :86 `potešiť, regocijar` exact dup in-file
- psychology/security:20-22,31-33 (klamať, podviesť, zradiť, strach, báť sa, odvaha) dup správanie files
- life/life (14) ≈ biology/ethology: loviť cazar, chytiť atrapar, utiecť huir, lov caza, predátor depredador, korisť presa -- merge into ethology
- life/movement:3-4,26 (bežať correr, skočiť saltar, uchopiť asir) dup biology/ethology:39-40,43
- abstract/shape internal: `krivý, corvo` :12=:35; `hrana, arista` :21=:65; rovný :8 llano/:34 directo; plochý :9 plano/:36 llano; strmý :7/:37; priamy :11 directo vs rovný :34 directo
- abstract/shape:2,22-29 (veľkosť, krátky…nízky) = abstract/size:1-8 exact
- abstract/shape:18 `uvoľnený, suelto` = abstract/pohyb:77
- nature/weather:1 = :17 `víchrica, vendaval`
- life/terrain vs nature/terrain: rieka río, jazero lago exact; vrchol cúspide/cumbre, pahorok altozano/cerro, priepasť abismo/sima same Slovak -- merge into one terrain file; life/terrain:1-4 (hviezda, planéta, mesiac, kométa) astronomy, not terrain
- material:31 = other:138 `vápenec, caliza`; buildings:12 `trosky, escombro` ≈ other:133 `sutiny, escombro`
- culture/family vs psychology/relationships (dedo/abuelo, vnuk, strýko, brat, nevlastný brat, otec, matka, rodina) -- relationships:2-17 belongs to family
- culture/náboženstvo:47-48 `ženích novio`, `svadba boda` = culture/family:18-19; náboženstvo:50-52 marital status -> family
- economy/cloths vs culture/oblecenie: deka colcha (cloths:6) vs deka manta (oblecenie:41); cloths = textiles/sewing, oblecenie = garments -- rename cloths -> textile, move oblecenie:41 deka to furniture/household
- basic:1 `napriek tomu, no obstante` ≈ frazy:7 `sin embargo, napriek tomu`
- Slovak headword repeated with different Spanish across files (ok but scattered): pánt bisagra/quicio/gozne (industry:18,64, other:147); strecha techo/tejado (buildings:8, industry:47); hrniec olla/puchero (gastro:9, other:41); polica estante/estantería (furniture:4, other:63); dychčať jadear/resoplar (physiology:21, other:70); nariekať sollozar/gemir (physiology:5, other:116); roh punta/esquina (shape:62, other:71)
- misplaced: abstract/space:32-40 time adverbs -> abstract/time; economy/health:29-30,40-43 (špinavý, čistý, čistiť, umyť, prať, žehliť) -> household; economy/services:17-18 leňošiť -> psychology; economy/agriculture:38 vatra, :75 šľahnutie bičom; culture/šport:8-9 hojdačka -> creativity (toys); culture/vojna:5 výprask; life/body:101 pľuzgier -> health; psychology/cognitive:12-13 trest/odmena -> responsibility/právo; other:9-11 opraty/uzda/strmeň -> transportation (horse); life/names (geo names) -> taxonomy (countries/cities) or nature/terrain; pronoun file holds people/insults (no pronouns; pronouns live in gramatika:11-38) -> rename `people`; life/shape = hair/appearance -> rename `appearance` (abstract/shape is real shapes); taxonomy/flowers:5 konope not a flower -> botany
- nature/change(2), nature/energy(1), nature/liquid(2), life/action(10), abstract/size(11) near-empty stubs -> fold into neighbours

### chinese (abstract, basic, culture, economy, grammar/script files)
- 电视机 televízor: culture/art:23 and economy/manufacture:53
- kabát twice in economy/cloth:10 (外套) + :22 (大衣); oblečenie :3 (服装) + :21 (衣服) -- fine as synonyms, but `=` on both
- 哎唷 / 哎哟 particles:17-18 same interjection (variant chars, same pinyin), given different meanings
- 从 `=od` in abstract/space:36 and abstract/time:7 (ok, two senses)
- 坏 abstract/action:44 `pokazený` + culture/ethics:4 `=zlý` (ok, two senses)
- misplaced: abstract/beauty:31 `poznať, 认识` (-> thinking/communication); economy/religion (-> culture/religion, as deutsch/culture/religion); economy/education science words (veda, filozofia, logika, teória -> science); economy/retail:14 `strihať vlasy` (services); economy/health:47,50,51 šialený/opitý/hypnóza and :53-59 wash/clean (-> life/body or household); economy/industry 1-11 household tools (broom, bucket, matches) not industry; economy/manufacture mostly household objects (furniture, toiletries, appliances) -> `household`; culture/food/meal:2-3 lollipop/chocolate are sweets not meals; economy/agriculture:9-10 bič/klietka; abstract/size:58-61 gather/heap (-> action)
- __radicals mixes Kangxi radicals with phonetic components (丁 乃 及 尹 生 包 合 曲 佥 青 其 京 高 -- the ones with [pinyin]); could be two lists

### chinese (human, life, nature, science)
- life/stromy == nature/stromy (identical except life/stromy:1 `rastlina, 植物`) -- keep nature/stromy, move line 1 to nature/rastliny, drop life/stromy
- life/thinking:4 = life/thinking:71 `prefíkaný, 狡猾`
- life/thinking:35 `想象` vs :78 `想像` (variant char) -- merge
- human/communication:39 `návrh, 建议` vs :57 `navrhnúť, 建议`
- science/medicína:17 `hormone, 激素` = :25 `hormón, 激素`
- life/pohyby:84 `stlačiť, 按` = nature/fyzika:11 `pritlačiť, 按`
- life/pohyby:97 `nakloniť, 倾斜` = nature/movement:21
- life/senses:53 `hrýzť, 咬` = life/pohyby:102
- nature/fyzika:45-48 (温 温度 热 冷) vs nature/weather:4-7 (温度 热 冷)
- nature/fyzika:1-3 (动 移动) and :6-19 motion verbs overlap nature/movement + life/pohyby -- three motion files
- nature/chemia (1 line, 滋润 = moisten) -> nature/liquid
- nature/material:1 `z, 由` (preposition) -> particles/grammar
- nature/vesmir:33-44 geologic eras -> science/ or nature/terrain; :46-50 continents -> nature/terrain (next to `kontinent, 洲` :28) or human/štáty
- nature/fyzika:29 `čas` and :36 `obsah` -> abstract/time, abstract
- life/pohyby:1-2 `cesta, vzdialenosť` -> abstract/space or economy/transportation
- life/body:17,18,28,33,45 animal parts (pero, srsť, chvost, kopyto, krídlo) -- ok but could go to _animals
- life/spravanie: content is life cycle/needs, not behaviour (name misleading); life/senses also has sleep/eating/sounds
- science/medicína: content is cell/molecular biology -> rename science/biology
- nature/_animals/hmyz: also arachnids, myriapods, crustaceans -> rename `arthropoda` (as in russkiy/espanol)
- nature/_animals/tetrapoda: only amphibians+reptiles (mammals/birds elsewhere) -- russkiy/espanol use same name, consistent at least

## Reorganization proposals

### small steps (minutes each)
1. `git mv russkiy/economy/contruction russkiy/economy/construction` -- typo in name
2. `chinese/nature/stavba rastlín` -> `chinese/nature/plant-parts` -- only file name with a space
3. chinese/life/stromy == nature/stromy (+ line 1 `rastlina`): move line 1 to nature/rastliny, then user deletes life/stromy
4. espanol: life/správanie ≈ psychology/správanie ≈ psychology/behaviour:4-65 -- keep psychology/behaviour, merge the ~9 unique lines, drop the other two
5. francais: shape -> merge into abstract-shape (same 16 shapes, abstract-shape has IPA)
6. francais: human-food:102-134 fruits/vegetables duplicate life-plant -> keep life-plant
7. polski/abstract/shape: replace the leftover Russian (l.8-19) and German (l.25-48) with Polish (list in Errors) or cut them
8. russkiy/abstract/shape + mammalia + ungulata: 6 German leftovers -> Russian (list in Errors)
9. tiny stubs fold into neighbours: russkiy count/choice/sport/work/politics/phrases/ethiology, espanol nature/change/energy/liquid, chinese nature/chemia, culture/calendar/ethics/history/language/food/meal
10. taxon headers: blcha, mýval, hyena, medveď, netopier, kolibrík, kukučka filed under wrong family in russkiy AND chinese (same template error) -- fix both together [REVIEW: ? -- kolibrík + kukučka are wrong only in russkiy (chinese aves has 5 birds, no taxon headers); chinese additionally has voš under #polokrídlovce]
11. polski: decide column order -- flip `polish, slovak` -> `slovak, polish` (script, one pass) to match all other folders
12. espanol `pronoun` (people/insults) -> rename `people`; pronouns live in gramatika:11-38
13. basic/: glosses English while everything else is Slovak -> translate to Slovak, or state it in a first line; hindi + malay -> own folders `languages/hindi`, `languages/malay` (they are vocab, not roots); basic -> `roots` (greek, latin)

### naming conflicts across languages (pick one each)
- transport (deutsch) vs transportation (ru, es, zh)
- cloth (ru, zh) vs cloths (de, es) vs human-cloth (fr); espanol has cloths (textiles) AND culture/oblecenie (garments)
- behavior (de) vs behaviour (ru, es)
- construction (de, zh) vs contruction (ru) vs economy/buildings (es)
- religion: culture/ (de, ru) vs economy/ (zh) vs culture/náboženstvo (es) vs human-faith (fr)
- education: economy/ (zh) vs economy/school (de) vs top-level education + human-study (fr)
- cities/countries: culture/_names/ (de) vs taxonomy/ (es) vs human/mestá+štáty (zh) vs culture/cities (pl); people names: culture/_people (zh)
- animals: life/_animalia/<taxon> (de, ru) vs taxonomy/<taxon> (es) vs nature/_animals/<slovak name> (zh) vs life-animal (fr)
- plants: life/_plantae/{herbs,trees} (de) vs biology/botany + taxonomy/{flowers,trees} (es) vs nature/{rastliny,stromy,stavba rastlín} (zh) vs life-plant (fr)
- grammar: grammar (de, ru), _grammar/ (de), gramatika (es), abstract-grammar (fr), basic+particles+measures+pronoun+__syntax (zh)
- script: alphabet (ru), pronunciation (de, zh), writing + transliteration + __radicals (zh)
- movement split 2-3 ways in every language: life/movement + nature/movement (ru), abstract/pohyb + life/movement + nature/movement (es), life/pohyby + nature/movement + nature/fyzika (zh), life-move + movement (fr)
- top areas: culture/economy/life/nature (de, ru, es, zh) vs human/world (fr) vs + human/ (de, zh) vs + psychology/ biology/ taxonomy/ (es)
- file names: Slovak in es (pohyb, priebeh, sily, jazyk, jedlo, oblecenie, politika, právo, šport, umenie, vojna, bývanie, správanie, tajomstvo, komunikácia, plán, tovar, frazy, gramatika) and zh (mestá, štáty, pohyby, spravanie, stromy, rastliny, vesmir, fyzika, chemia, medicína, taxonomia, cicavce*, hmyz, dinosaury, bezstavovce); English elsewhere

### proposed shared layout (based on deutsch/ + russkiy/, English ASCII names, no spaces/diacritics)
```
<lang>/
  _grammar/   grammar, pronoun, particles, function-words (basic), measures (zh), syntax (zh)
  _script/    alphabet | pronunciation, writing, radicals, transliteration
  phrases
  abstract/   count, shape, size, space, structure, time, value, change, process, risk, logic
  culture/    art, calendar, family, fantasy, food/{fruit,vegetable,meat,drink,meal}, history, language, law,
              politics, religion, sport, _names/{cities,countries,people}
  economy/    agriculture, cloth, construction, education, finance, gastro, health, household, industry,
              services, technology, trade, transport, war, work
  human/      behaviour, character, communication, society   (traits + social; deutsch human/* fits here)
  life/       body, physiology, senses, movement, feeling, thinking, life-cycle,
              _animalia/{animalia,arthropoda,aves,passeri,ferae,ungulata,mammalia,tetrapoda,ichthyes,dinosauria},
              _plantae/{plants,trees,herbs,plant-parts}
  nature/     material, physics (energy, force, light, sound, heat), chemistry, terrain, water, weather, cosmos
  science/    biology, maths, taxonomy
  _inbox      unsorted (espanol/other, polski/__polish-words)
```

### per-language moves to reach it
- russkiy (closest already): contruction->construction; basic+pronoun+grammar -> _grammar/; alphabet -> _script/; life/communication, life/behaviour -> human/; life/ethiology (dieťa, vek) -> life/life-cycle; merge life/movement+nature/movement verbs into life/movement; culture/living -> economy/household?
- espanol: biology/{physiology,botany,ethology} -> life/physiology, life/_plantae/plant-parts, life/behaviour(animal) ; psychology/* -> human/* (cognitive+creativity+opinion+plán -> life/thinking); taxonomy/{animalia..tetrapoda} -> life/_animalia/; taxonomy/{flowers,trees} -> life/_plantae/; taxonomy/{cities,countries} + life/names -> culture/_names/; abstract/{material,sily} -> nature/{material,physics}; abstract/pohyb -> life/movement; abstract/priebeh -> abstract/process; culture/{jazyk,jedlo,náboženstvo,politika,právo,šport,umenie} -> English names; culture/vojna -> economy/war; culture/oblecenie + economy/cloths -> economy/cloth; economy/{buildings,furniture,tovar} -> construction, household, trade; life/{bývanie,shape,tajomstvo,terrain,work,life,action} -> household, life/body(appearance), human/communication, nature/terrain, economy/work, merge ethology, abstract/change; frazy -> phrases; gramatika+basic+pronoun -> _grammar/
- chinese: basic, particles, measures, pronoun, __syntax -> _grammar/; pronunciation, writing, __radicals, transliteration -> _script/; human/{mestá,štáty} + culture/_people -> culture/_names/{cities,countries,people}; human/family -> culture/family; life/pohyby + nature/movement + nature/fyzika:1-19 -> life/movement (+ nature/physics rest); life/spravanie -> life/life-cycle; life/vision -> life/senses; nature/_animals/{cicavce,cicavce-kopytníky,cicavce-mäsožravce,hmyz,bezstavovce,dinosaury} -> life/_animalia/{mammalia,ungulata,ferae,arthropoda,animalia,dinosauria}; nature/{rastliny,stromy,stavba rastlín} -> life/_plantae/{plants,trees,plant-parts}; nature/{fyzika,chemia,vesmir} -> physics, chemistry, cosmos (geologic eras -> science, continents -> terrain); economy/religion -> culture/religion; economy/manufacture (household objects) -> economy/household; economy/retail -> trade; science/medicína (cell biology) -> science/biology; science/taxonomia -> taxonomy
- francais: flat -> folders: abstract-X -> abstract/X (abstract-place -> space, abstract-number -> count, abstract-grammar -> _grammar/grammar); human-art/faith/story -> culture/art, religion, fantasy; human-govern -> culture/politics + law + economy/war; human-cloth (-:75) -> economy/cloth, hygiene/hair part -> life/body; human-food -> culture/food + economy/agriculture (l.1-17); human-industry -> economy/industry + construction + household; human-social -> human/communication + culture/family; human-study + education -> economy/education; human-travel -> economy/transport; life-animal -> life/_animalia (split by class); life-eco -> life/behaviour; life-feel -> life/feeling (+ traits with character -> human/character); life-move -> life/movement (body parts l.1-41 -> life/body) + movement merged; life-plant -> life/_plantae; life-sense -> life/senses; life-think -> life/thinking; world-atmo -> nature/weather; world-cosmos -> nature/cosmos; world-energy -> nature/physics; world-geo -> nature/terrain; world-hydro -> nature/water; material -> nature/material; medicine -> economy/health; language -> culture/language
- polski: flip column order; split __polish-words blocks (months l.17-28 -> culture/calendar, countries l.30-34 -> culture/_names/countries, elements l.63-68 -> nature/chemistry, rest stays _inbox); culture/cities -> culture/_names/cities
- markers to unify once layout is shared: gender (German r/e/s style) missing in es, fr, pl, ru (ru grammar has ending rules only); pinyin spacing in zh (pick spaced per syllable, the majority); stress accents in ru (fill missing blocks)

## Review: 275 proposals checked, 8 marked wrong, 11 marked uncertain [2026-10-19]
