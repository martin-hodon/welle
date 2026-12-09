# history -- report

## Structure
files (lines) -- content
- history_1_stone_age (32) -- hominins (Sahelanthropus..Denisovan), Late Neolithic river cultures
- history_2_bronze_age (136) -- Egypt Early Dyn.-New Kingdom, Kerma, Punt, Sumer/Akkad/Babylon/Assyria, Mitanni, Hittites, Minoan/Mycenae, Indus, Xia/Shang, LBA collapse
- history_3_iron_age (59) -- Egypt 3rd Interm., Kush, Phrygia/Lydia, Neo-Assyria, Neo-Babylon, Media, Saba, Zhou
- history_4_antiquity (513) -- Egypt Late Period, Carthage, steppe nomads, Achaemenids, Greece (wars, Philip, Alexander, Diadochi), Seleucids, India Magadha/Maurya, China Warring States-Jin, Etruscans, Celts, Rome Republic -> Severans
- history_5_migration_period (198) -- Huns/Xionites/Avars, Migration Period, Goths, Rome 222-476, Byzantium to 668, Sasanians, Aksum, Idrisid/Aghlabid, Gupta
- history_6_middle_ages (453) -- SE Asia mandalas, Arab conquests/caliphates, Bulgaria/Khazars, Venice, Reconquista, Vikings, HRE/Franks/Ottonians-Staufer, Normandy/Plantagenet/Capet, universities, Song, Crusades, Templars, Mongols, Teutonic Order, Ethiopia, Benin
- history_7_renaissance (318) -- crisis 14th c., Valois/Lancaster/York/Tudor, Hansa, Luxembourgs, Ottoman wars, Italian Wars, Ming, Imjin War, witch trials, wars of religion, Portuguese/Spanish empires, VOC/EIC, Sahel + southern/central African kingdoms
- history_8_modern (896) -- (starts with ancient-region list + early-medieval China/Aksum), Ottomans 1299-1922, Japan periods, Mughals, Russia, Northern Wars, Habsburgs, Bourbons, Stuarts-Windsor, imperialism, earthquakes, South Africa, slave trade, Qing, revolutions, Napoleon, Latin America, USA, Italy/Germany unification, WWI, Russian Revolution, WWII
- history_9_contemporary (391) -- Cold War, Arab-Israeli, Iran, China, Russia, Africa, decolonization, EU, Iraq, War on Terror, Ukraine, Sudan, USA 2017-2025, oil spills
- cloths (92) -- garment glossary (not history)
- coats-of-arms (60) -- heraldic terms + arms of states/regions
- earth (120) -- eons/periods of Earth: orogenies, supercontinents, life milestones, LGM land bridges, pluvial lakes
- economy (77) -- medieval trades/occupations, bubbles + crashes
- fauna (312) -- prehistoric animals by period (Cambrian -> Holocene)
- future (14) -- megastructures, FTL, Kardashev (not history)
- geography (13) -- region acronyms (EMEA, DACH, MENA..), Maghreb/Mashrek/Nordics/Baltics (not history)
- geologic_time_scale (126) -- GTS units, eons/periods with dates, Cenozoic epochs, carbon/sulfur cycles, paleoclimate proxies, eruption types + big eruptions
- philosophy (121) -- Japanese concepts, paradoxes, epistemology, ethics, Greek -> 20th c. philosophers (mostly names only)
- politics (820) -- ideologies, systems, elections, UN + alliances, EU, country cards (parties, parliaments, regions), autonomous areas, separatism, Grundgesetz, US Bill of Rights, West Africa/Nepal/DRC/Sudan/Colombia country cards
- science (579) -- history of science/technology: agriculture, scientists with dates, inventions, disasters, space, Manhattan Project, paleontology, medicine
- state (17) -- generic state budget/tax shares (not history)
- trade (135) -- historic sources of gold/silver/copper/spices/textiles/incense; largest empires timeline; largest cities timeline

conventions
- era files: line 1 = era title, mostly `=` (`=Iron Age`, `=Classical Antiquity`, `=Contemporary period`) but history_1/2 plain (`Stone age`, `Bronze Age`), history_5/6/7 none
- inside era files `#` = state/topic; `=` used BOTH as higher level (history_2 `=Egypt` > `#Old Kingdom`, history_8 era dividers `=Early modern period`) AND as lower level (history_5 `#Goths` > `=Visigoths`; history_6 `#Arab conquests` > `=Umayyad Caliphate`, `#Byzantine`...); history_6 has `#East Francia`:193 and `=East Francia`:206 for the same thing
- `##` only in history_4 (`##Roman Republic`, `##Punic Wars` > `#first`, `##Servile Wars`)
- bare `=` as separator lines (history_8:46,53,55,58,69,84,90; trade:56,66,69,77,82,86,102), bare `#` (history_7:150,188), `--`/`---` separators (history_4:433,436; history_8:247; fauna:251)
- `Term: fact` standard; cloths uses `Term = fact` (but `Onesie / Jumpsuit:` :59); coats-of-arms mixes `:` and `=`; politics uses `= A + B - C` membership formulas
- dates: `(1066)` standard; `(52BC)` without space history_4:391-404; `[1839]` in science:130-135, 425-437 vs `(year)` elsewhere; `11. century` history_6:129, `15. century` :418, `~12 century` history_2:133, `2th` science (fixed); en-dash vs hyphen ranges mixed; many wars only with start year (history_8:630-633, history_9:33,37,49,56,175; Korean War `(1950)`)
- `-` items / `--` sub-items consistent; `- ` missing space politics:585 `-Likud`
- empty fields after colon: history_4:163-164 (Granicus, Issus), 345,348,349; history_6:64,212,232,271-279,297-304; history_8:59,65,224,312-314; history_9:54,55; science:204-207,534-536
- flag notation politics: `/` and `|` used inconsistently for horizontal/vertical stripes (Spain:199 `|` horizontal; Guinea:727, Ivory Coast:748 `/` vertical; Mali:781 `|` vertical, Ghana:753 `/` horizontal)

## Applied fixes (check with `git diff -- history`)
history_4_antiquity
- 9 `31th dynasty` -> `31st dynasty`
- 115, 117 `Peloponnesse` -> `Peloponnese`
- 133 `unsuccessfull` -> `unsuccessful`
- 192 `Seleuces` -> `Seleucus`
- 310 `officiers` -> `officers`
- 322 `#first (264-261 BC)` -> `(264-241 BC)` (First Punic War)
- 325 `Hannibal lead army` -> `led`
- 394 `Efgypt` -> `Egypt`
- 403 `Markus Antionus ... commited` -> `Marcus Antonius ... committed`
history_5_migration_period
- 37 `Galia` -> `Gallia`; 43 `Balcan` -> `Balkans`; 49 `agains` -> `against`
- 77 `Constantius Chlorus (305-305)` -> `(305-306)`
- 96 `Byzantine renamed Constantinople` -> `Byzantium renamed`
- 107 `Valentian II` -> `Valentinian II`; 138 `seeked` -> `sought`; 182 `connquered` -> `conquered`
history_6_middle_ages
- 40 `Franks lead by` -> `led by`; 59 `Sammara` -> `Samarra`; 86 `Twenty Year's` -> `Twenty Years'`
- 226 `William Longsword (927-948)` -> `(927-942)` (killed 942; Richard I from 942 on :227)
- 236 `after dead of` -> `after death of`; 380 `Ayuubid` -> `Ayyubid`; 387 `Nicaee` -> `Nicaea`; 434 `capitol` -> `capital`
history_7_renaissance
- 12 `Hundred Year's War` -> `Hundred Years' War`; 73 `Edirna` -> `Edirne`; 147, 148 `commited` -> `committed`
- 165 `Battle of Okpo (1952)` -> `(1592)`; 176 `Japenese` -> `Japanese`
- 190 `Malleus Maleficarium ... Hammer on Witches` -> `Malleus Maleficarum ... Hammer of Witches`
- 234 `Polant-Lithuania` -> `Poland-Lithuania`; 273 `nazionalization` -> `nationalization`
history_8_modern
- 50, 56 `vasal` -> `vassal`; 62 `fatricide` -> `fratricide`; 70 `wifes` -> `wives`
- 255 `anexes` -> `annexes`; 259 `annule` -> `annul`; 263 `Protestand` -> `Protestant`; 299 `Protestans` -> `Protestants`; 303 `Hugenots` -> `Huguenots`
- 360 `Lybia` -> `Libya`; 362 `Tanganika` -> `Tanganyika`; 365 `philanthrophy` -> `philanthropy`
- 448 `Battle of Anqing (1960-1961)` -> `(1860-1861)`
- 588 `#Mexiko` -> `#Mexico`; 664 `arms supplied` -> `arms supplier`; 816 `reestablised` -> `reestablished`
- 836 `Occupation of Czechoslovakia (1938): Slovak State` -> `(1939)`
- 857 `geman` -> `german`
history_9_contemporary
- 63 `Stringer missiles` -> `Stinger`; 75 `invastion` -> `invasion`; 84 `Libanon` -> `Lebanon`; 119 `millitants` -> `militants`
- 231 `Mobutu Sese Seko (MSS, 1965-1977)` -> `1965-1997`
- 315 `Lybia` -> `Libya`; 334 `infrastrucure` -> `infrastructure`
cloths: 9 `bra without underline` -> `underwire`; 24 `nightware` -> `nightwear`; 58 `over other cloths` -> `clothes`
earth: 96 `new remnant` -> `now remnant`; 110 `Younger Drayds` -> `Younger Dryas`
economy: 68 `Black Wednesday (19992)` -> `(1992)`
geography: 5 `(Balcan)` -> `(Balkans)`
geologic_time_scale: 18 `Archean (4-2.5 GProterozoicy)` -> `(4-2.5 Gy)` (paste damage); 93 `H20` -> `H2O`; 108 `fractation` -> `fractionation`
trade: 61 `Terracota` -> `Terracotta`; 100 `ALexander II` -> `Alexander II`; 103 `Grand Armée` -> `Grande Armée`
philosophy: 15 `meats immovable object` -> `meets`
politics: 161 `authocratic` -> `autocratic`; 574 `Shenzen` -> `Shenzhen`; 653 `Republika Srbska ... Bosna` -> `Srpska ... Bosnia`; 795 `Democratic Republic of Kongo` -> `Congo`
science: 89 `Wright brothers: Airplane (1904)` -> `(1903)`; 112, 146 `(2th century BC)` -> `(2nd ...)`; 306 `Quartz wristwatch (Seiko, 1967)` -> `1969` (Astron); 427 `sattelite` -> `satellite`; 569 `Penicilin` -> `Penicillin`
fauna: 156 `shorth horns` -> `short`; 299 `Xenartha` -> `Xenarthra`; 304 `giant vombat` -> `wombat`

## Errors (proposed, not applied)
history_1_stone_age
- 4 `Ardipithecus: (6-4 Mya):` -> `Ardipithecus (6-4 Mya):` -- stray colon
- 15 `Homo sapiens:` empty -> `Homo sapiens (300 kya-): Africa, out of Africa ~70-50 kya` -- empty entry
- 31-32 `Capsian culture` under Late Neolithic (7000-4500 BC) -> Capsian ~10000-6000 BC, Epipaleolithic ? -- older than section
history_2_bronze_age
- 36 `#Middle Kingdom (2050-1650 BC): capital Thebes` -> `capital Thebes, 12th dyn. Itjtawy` -- 12th dynasty moved capital
- 48 `#New Kingdom (1550-1050 BC)` -> `(1550-1077 BC)` -- 20th dyn. ends 1077 (:70, history_3:5)
- 64 `polytheism , new capital` -> `polytheism, new capital` -- stray space
- 66 `Haremheb` -> `Horemheb` -- name spelling
- 86 `#Phoenicia/Canaan` under `=Mesopotamia` -> own `=Levant` -- wrong region heading
- 91-92 Phoenician colonies Gades/Carthage are Iron Age (Carthage 814 BC, history_4:11) -- era mismatch, note only
- 103-104 `Early Assyrian period`, `Old Assyrian period` without `#` -> `#...` like :105 -- markup
- 108 `#Mitanni (1600-1260 BC): southeast Anatolia` -> `northern Syria + upper Mesopotamia` -- core was Syria/Jazira
- 131 `Shang dynasty (1600-1045 BC)` -> `(1600-1046 BC)` -- Zhou starts 1046 (history_3:56)
- 133 `(~12 century BC)` -> `(~12th century BC)` -- ordinal
history_3_iron_age
- 12 `=Kingdom of Kush ... capital Meroë` -> `capital Napata, later Meroë` -- :15 says Napata
- 25 `Phrygia ... conquered by Lydia` -> `overrun by Cimmerians (~675 BC), later Lydian` ? -- end date 675 = Cimmerians
- 30 `Neo-Assyrian Empire ... capital Nimrud, Aramaic language` -> `capital Nimrud -> Dur-Sharrukin -> Nineveh, Akkadian + Aramaic` -- capital moved (:34)
- 36 `Siege of Babylon (689)` -> `(689 BC)`; 59 `(771-481)` -> `(771-481 BC)` -- missing BC
history_4_antiquity
- 17 `Cimmerians (7th century BC): ... Scythian` -> `(9th-7th century BC), Iranic?, displaced by Scythians` ? -- preceded Scythians
- 51 `Bactria (Mazar-i-Sharif)` -> `Bactria (Bactra/Balkh)` -- capital was Balkh
- 62 `capital Persepolis` (Cyrus) -> `capital Pasargadae` -- Persepolis founded by Darius I
- 64, 67 Darius I, Xerxes I no dates -> `(522-486 BC)`, `(486-465 BC)` -- missing dates
- 93 Dorians `... Achaea ...` -> drop Achaea -- contradicts :95 Achaeans
- 116 `Ceadas` -> `Caeadas/Keadas` ? -- spelling [REVIEW: wrong -- `Ceadas` is an attested Latinized spelling (Keadas/Kaiadas), not an error]
- 125 `Battle of Artemisium (480 BC): naval, persian victory` -> `indecisive, Greeks withdrew` -- not a Persian victory
- 180 `partition of Macedonian Empire (321 BC)` lists Seleucid (312-) and Ptolemaic (305-) -> `kingdoms of Diadochi` -- date heading mismatch
- 193 `Syria to Ptolemy` (Triparadisus) -> `Syria stays with Laomedon (Ptolemy seized it 319/318)` -- wrong
- 195 `between Antipater's sons Polyperchon and Cassander` -> `between regent Polyperchon and Antipater's son Cassander` -- Polyperchon not a son
- 214 `Seleucia (Ctesiphon)` -> `Seleucia on the Tigris (opposite later Ctesiphon)` -- different cities
- 265 Jin `capital Luoyang, later Xi'an` -> `Luoyang, Eastern Jin Jiankang (Nanjing)` -- Eastern Jin moved south [REVIEW: ? -- Chang'an (Xi'an) really was capital 312-316 after Luoyang fell, so better `Luoyang, Chang'an 312-316, Eastern Jin Jiankang (Nanjing)`]
- 281 `Ambianum (Amiens)` -> `Samarobriva (Amiens)` -- Ambiani = tribe [REVIEW: wrong -- Ambianum is the attested late-Roman name of Amiens (Samarobriva the earlier one); at most add Samarobriva]
- 306-308 `assembly of plebeians, elected two consules` -> `Comitia Centuriata elected consuls` -- plebeian council elected tribunes
- 310-312 `2*4 aediles` -> `4 aediles (2 curule + 2 plebeian)` -- unclear notation
- 332 `Cartago` -> `Carthage` (or `Carthago` as :339) -- spelling
- 333 Archimedes mirrors -> mark `(legend)` -- unhistorical
- 347 `Jugurthine War (111-105 BC)` -> `(112-106 BC)` ? -- usual dating
- 408 `Mithridates I (165-132 BC)` -> `(171-132 BC)` ? -- usual dating
- 419 Indo-Greek `language: Greek + Sanskrit` -> `Greek + Prakrit (Kharosthi)` -- coins Prakrit
- 464 `Hibernia: Scotland` -> `Hibernia: Ireland, Caledonia: Scotland` -- wrong
- 479 `Boudican revolt (60)` placed before Nero (54-68) -> under Nero -- chronology
- 508-513 Bellum Batonianum (6-9), Arminius/Teutoburg (9-16) after Severans -> under Augustus/Tiberius :469-475 -- chronology
history_5_migration_period
- (no era title) -> `=Migration Period` line 1 -- markup
- 9 `Avar Khaganate ... turkic` -> `origin disputed (Rouran?)` ? -- uncertain ethnicity
- 23 `Anglo-Saxon settlement of Britain: Saxons + Jutes` -> `Angles + Saxons + Jutes` -- Angles missing
- 35 Alaric `helped Rome defeat Franks` -> `helped Theodosius at Frigidus (394) against Eugenius/Arbogast` -- wrong enemy
- 51 `near Neapol` -> `near Neapolis (Naples)` -- name
- 61 `Plague of Cyprian (250-270)` -> `(249-262)` ? -- usual dating
- 64 `Palmyrene Empire (260-273)` -> `(270-273)` ? -- empire proclaimed 270
- 99 `Constantinus: east` -> `Constantius II: east` -- wrong son
- 100-101 Julian, Jovian no dates -> `(361-363)`, `(363-364)`
- 118 `Antioch earthquake (526)` before Marcian (450) -> after Justin I :123 -- chronology
- 119 Theodosius II (408-450) missing before Marcian -- gap in list
- 134-143 Gothic Wars (248-253, 376-382) placed after Byzantine list -> into `#Roman Empire` :54-111 -- chronology
- 158 Ardashir II (379-383) missing before Shapur III -- gap
- 184 `Aksum ... Ethiopia/Sudan` -> `Ethiopia/Eritrea` -- location; also dup history_8:11
- 188-189 Idrisid (788), Aghlabid (800) -> history_6 -- era
history_6_middle_ages
- 44 `Kufa (=Najaf)` -> `Kufa (near Najaf)` -- separate cities
- 107 `muslim rules area` -> `muslim-ruled area`
- 131 Fourth Lateran Council (1215) inside Viking section -> after Crusades/near Magna Carta :445 -- misplaced
- 136-138 `Thaler (silver)` (from 1500s), `Pfennig (copper)` -> Pfennig medieval silver ? -- anachronism in HRE header [REVIEW: ? -- line was 137-138; header covers HRE 800-1806 so Thaler fits; Pfennig point is right (silver, copper only from 18th c.)]
- 140-149 duchies: `Swabia: south-eastern Germany`, `Bavaria: south-western Germany` -> swap (Swabia SW, Bavaria SE) -- swapped
- 140, 143, 145 Austrasia/Neustria/Aquitaine are Frankish sub-kingdoms, not HRE duchies -- label
- 155 `Margraviate of Brandenburg (1157-1806): House of Hohenzollern` -> `Ascanians, Hohenzollern from 1415` -- dynasty
- 178 `Lothar I: middle, Burgundy + Lorraine` -> `Italy + Burgundy + Lorraine` -- Italy missing (cf. :185)
- 183 `Lothair II :` -> `Lothair II:`; Lothar (:178) vs Lothair (:183,186) spelling
- 193 `#East Francia` and 206 `=East Francia`, 188 `#West Francia` and 211 `=West Francia` -> one level -- markup
- 236 `The Anarchy ... after death of Adelin` -> `after death of Henry I (1135), heir William Adelin drowned 1120` -- cause
- 281-283 Conrad III (1138-1152) missing between Lothair III and Barbarossa -- gap
- 297-304 Přemyslids without dates; 302 `Ottakar` vs `Otakar` :301
- 314 `Thule ... 10-12 century` -> `(~1000-1600)` ? -- culture lasted longer
- 371 `Donation of Constantine` in Crusades -> 8th-c. forgery, near Franks/Papacy -- misplaced
- 379 `Baldwin IV (1161-1185)` -> `king 1174-1185` -- birth year, not reign
- 425 `Kalka River (1223): Mongol victory over Cumans` -> `over Rus' + Cumans` -- incomplete
- 433 `Teutonic Order (1226-1466)` -> state `(1226-1525)` ? -- 1466 = 2nd Peace of Thorn
- 448 `Ifat (1275-1403)` -> `(1285-1415)` ? -- usual dating
history_7_renaissance
- 6 `Schism(1378-1417)` -> `Schism (1378-1417)`; 19 `Philip VI  (` double space
- 59-70 `=Luxembourg dynasty` lists Louis IV (Wittelsbach) and Rupert (Palatinate/Wittelsbach) -> mark dynasty -- mislabelled
- 83 `Siege of Thessalonica (1422)` -> `(1422-1430)` -- Ottomans took city 1430
- 93 `(1684-1699):Venetians` -> `(1684-1699): Venetians`
- 99 `Fornovo (1495): French victory` -> `indecisive, French escaped` ? -- disputed result
- 135-136 `Yingzong (1435-1464)`, `Battle of Tumu` -> `(1435-1449, 1457-1464)`, `Tumu (1449)` -- Jingtai between
- 177 `Chongyu war` -> `Jeongyu War (1597-1598)` -- romanization + date
- 198 Hussite Wars between Safavid and wars of religion -> to `#Holy Roman Empire` or wars of religion -- misplaced
- 230-231 Francis II (1559-1560) missing -- gap
- 239 `Gujarats` -> `Gujarat Sultanate`; 268 `Malukan` -> `Maluku`
- 253 `Fall of Tenochtitlan (1521): captured ruler Moctezuma II` -> `captured Cuauhtémoc (Moctezuma II died 1520)` -- wrong ruler
- 264 `Mutiny on Bounty: English vessel` -> `Mutiny on the Bounty (1789): British vessel` + to history_8 -- date, era
- 270-273 EIC block (Plassey 1757, 1857) -> history_8 -- era
- 272 `Plassey (1757): victory over french in Bengal` -> `over Nawab of Bengal (French-allied)` -- wrong opponent
- 286-293 Sosso/Mali/Songhai (1200-1600) -> history_6 or own Africa file -- era
- 301 `Mapungubwe (1220-1300)` -> `(~1075-1220)` -- dates
- 311 `Afonso I: (1509-1542):` -> `Afonso I (1509-1542):`
- 313 `Kimpa Vita ... executed by Portuguese` -> `burned by order of Kongo king Pedro IV` -- wrong executor
- 315 `Ndongo (1518-1683)` -> `(1515-1671)` ? -- usual dating
history_8_modern
- 1-9 ancient region -> modern country list -> history/geography; also Thrace `+ Greece + Turkey`, Epirus `+ Greece`, Levant `+ Jordan + Palestine`, Nubia `+ southern Egypt` -- misplaced + incomplete
- 11-13 `Aksum (150BC-960)` -> delete, dup of history_5:184 `(100-960)` -- duplicate, contradicting
- 15-32 Dorset, China 304-979 under `=Early Middle Ages` -> history_5/6 -- era
- 47 `Osman I (1299-1323): ... capital Bursa` -> `capital Söğüt; Bursa taken by Orhan 1326` -- anachronism
- 57, 59 `Murad II (1421-1444)`, `Mehmed II (1444-1481)` -> `(1421-1444, 1446-1451)`, `(1444-1446, 1451-1481)` -- two reigns
- 72-74 Murad III, Mehmed III, Ahmed I no dates -> `(1574-1595)`, `(1595-1603)`, `(1603-1617)`
- 101 `Erdoğan (2013-)` -> `(PM 2003-2014, president 2014-)` -- wrong start
- 117 `Egypt supported by France and Spain` -> `by France` ? -- Spain not involved
- 121 Polish-Ottoman War (1497) under Muhammad Ali -> Ottoman block -- chronology
- 127 `independent Crete` -> `autonomous Cretan State (1898)` -- not independent
- 128 `Rhodos` -> `Dodecanese (incl. Rhodes)`
- 158 `capital Edo / Tokio` -> `Edo renamed Tokyo (1868)`
- 177 `Third Anglo-Maratha War (1817-1819)` -> `(1817-1818)` ? -- usual dating
- 181 `Ivan the Terrible (1547 – 1575)` -> `(1547-1584)` -- reign to death
- 189-191 Michael I `conquers Siberia, Stroganov family finances` -> Yermak's conquest 1580s under Ivan IV -- misattributed; Michael I `(1613-1645)` no dates
- 198 + 230 Swedish Deluge twice -- duplicate
- 253 `end of rivalry with France and alliance with Britain` -> `Diplomatic Revolution (1756): Austria allied with France` -- contradicts :425 [REVIEW: ? -- line can be read as "end of rivalry with France and [of] alliance with Britain" = the Diplomatic Revolution itself; misplaced under the 1740 war and needs name/date, not a factual contradiction]
- 255 `forms German confederation` -> `North German Confederation` (as :660)
- 258-261 Henry VIII block -> delete, dup of history_7:38-41 -- duplicate
- 267 `War of the Spanish Succession (1700):` -> `(1701-1714)` -- war dates
- 283 `((1595–1598))` -> `(1595-1598)` -- double brackets
- 296 Ferdinand VI (1746-1759) missing -- gap
- 332 `#House of Windsor` Edward VII -> `Saxe-Coburg and Gotha (renamed Windsor 1917)`; Charles III (2022-) missing
- 356 `Berlin Conference (1884)` -> `(1884-1885)`
- 373-382 earthquake list in modern era -> disasters file (see reorg) -- misplaced
- 391 `Vereeniging (1902): Boer republics independent under british control` -> `Boer republics annexed as British colonies` -- wrong
- 419 `- Haitian Revolution: leader, general` -> `- Toussaint Louverture: leader, general` -- name lost
- 459, 467-469 Elizabeth, Alexander II/III, Nicholas II no dates -> `(1741-1762)`, `(1855-1881)`, `(1881-1894)`, `(1894-1917)`
- 492 `Second Hundred Years' War (1714-1815)` -> `(1689-1815)` -- usual dating
- 501 `Chouannerie (1793-1796)` -> `(1794-1800)`
- 561 `Saxony to Prussia` -> `northern Saxony to Prussia` -- only ~40%
- 567 Entente Cordiale (1904) after Napoleon -> before WWI :706 -- chronology
- 592 `Juan Perón (1946-1974)` -> `(1946-1955, 1973-1974)` -- exile between
- 598 `president Fidel Castro (1965-2011)` -> `leader 1959-2008 (party head 1965-2011)` -- wrong office dates
- 617 `Confederation (south)` -> `Confederacy`
- 690 `War of Canudos (1893-1897)` -> `(1896-1897)` -- war dates (settlement 1893)
- 708 `Central Powers: Germany, Austria-Hungary, Ottoman Empire` -> `+ Bulgaria` -- missing member
- 739 `Treaty of Trianon` -> `(1920)`
- 740-741 occupation zones (Erfurt, Leipzig, Pilsen, western Berlin) under WWI `End` -> WWII 1945 -- misplaced
- 743 `Sayfo ... Syrian christians` -> `Assyrian/Syriac christians`
- 746 + 749 Turkish War of Independence twice; 720 + 730 Hundred Days Offensive twice -- duplicate
- 766 `famine, collectivization, blame on Kulaks` in Civil War -> Stalin era (1929-) -- anachronism
history_9_contemporary
- 51 `German reunification, fall of wall in 1989` -> `fall of wall 1989, reunification 1990`
- 114 `Operation Ajax ... replaced by Reza Pahlavi` -> `replaced by PM Zahedi, Shah's power restored` -- wrong
- 134 `Hu Jintao: (2002-2012):` -> `Hu Jintao (2002-2012):`
- 135 `Li Keqiang (2012-2022)` -> `(2013-2023)` -- premier term
- 143 `Bangladesh genocide ... against Bengali Hindus, 2M dead` -> `against Bengalis (esp. Hindus), 0.3-3M dead` ? -- scope/estimate
- 146 `=Kampuchea (1976-1989)` -> `Democratic Kampuchea (1975-1979)` ? -- regime dates
- 190 + 193 Isaaq genocide twice -- duplicate
- 230 `Lumumba ... assassinated by Mobutu + Belgium` -> `handed over by Mobutu, killed by Katangan forces with Belgian officers` -- precision
- 233 Dervish movement (1899-1920) under Decolonization -> colonial era/history_8 -- era
- 328 `Yuschenko` -> `Yushchenko`
- 333 `Invasion of Ukraine (2022-2024)` -> `(2022-)` -- ongoing, :348 is 2025
- 386-389 oil spills -> disasters file -- misplaced
- 391 `Anachronism:` definition at end of contemporary -> culture/language or philosophy -- misplaced
- 95-96, 173, 324, 352-353 (2026 events) not checked against sources
cloths
- file name `cloths` -> `clothes` (cloths = fabrics)
- 10 `Plunge bra = top part bare` -> `deep V between cups, low centre` ? -- definition
- 34 `skirt under another cloth` -> `under another skirt/dress`
- 69 `Cylinder hat` -> `Top hat` -- English term (de Zylinder)
- 80 `Socks = woven` -> `knitted`
- 84 `split thumb/toes` -> `between big toe and toes`
coats-of-arms
- 38 `Schleswig = three azure lions on gold` -> `two azure lions on gold` -- Denmark has three
- 60 `Milan = azure serpent eating a man` -> `Visconti/Duchy of Milan (Biscione); city of Milan = red cross on white` ? -- attribution
- 9 `cross` empty item
earth
- 22-23 `Pannotia supercontinent` under Cambrian -> Proterozoic/Ediacaran ? -- formed ~600 Mya
- 57 `#Permian reptiles` -> reptiles from Late Carboniferous (Hylonomus, fauna:32) -- too late
- 62-63 `Uralian orogeny` under Triassic -> Carboniferous-Permian -- wrong period
- 71 `first ... turtles` (Jurassic) -> turtles Late Triassic (Proganochelys); same in geologic_time_scale:60 -- too late
- 76 `climate cools` (Cretaceous) -> `hot greenhouse, cooling late` ? -- misleading
- 83 `Iceland` under Paleogene -> Neogene (island ~16 Mya; hotspot/NAIP Paleogene) ? -- dating
- 95 `#Oligocene` same level as `#Paleogene`/`#Neogene`; 112 `#Pleistocene` same level as `#Quaternary` -- epoch vs period
- 104 `Sahul: ... Papua New Guinea` -> `New Guinea` (whole island)
- 109 `Champlain Sea` under LGM -> postglacial (~13-10 kya) ? -- after LGM
- 117 `Lake Cahuilla` under Pleistocene -> Holocene lake ? -- dating
- K-Pg extinction missing (only fauna:231, gts:62) -- gap
geologic_time_scale
- 4-8 units `Eon 100+ My, Era 10-100, Period 1-10, Epoch 0.1-1, Age 1-100 ky` -> `Eon 500+ My, Era 100+ My, Period 10-80 My, Epoch 1-30 My, Age 1-10 My` -- too small by ~10x [REVIEW: ? -- direction right, but proposed ranges also break: Cenozoic era 66 My, Holocene epoch 11.7 ky, Holocene ages ~3-4 ky]
- 14 `Theia Impact: formation of Earth and Moon` -> `formation of Moon` -- Earth existed
- 60 `Jurassic ... turtles` -> Triassic (see earth:71); 66 `Cenozoic: ... snakes` vs earth:71 Jurassic -- contradicts
- 86 `Holocene:` empty
- 94 `metamorphosis in mantle` -> `metamorphism`
- 98-99 two lines `by mineralization of organic sulfur` (sulfides, sulfur) -> sulfur also `by oxidation of H2S` ? -- duplicated cause
geologic_time_scale/earth overlap -> see Duplicates
economy
- 16 `Draper: clothing seller` -> `cloth seller` -- drapers sell fabric
- 64 `Great depression (1929-1939)` vs history_8:803 `(1929-1941)` -- inconsistent
- 54-61 one-line `#` headers per bubble vs plain lines :63-75 -- markup
trade
- 104 `Austrian Empire (1800-1850)` -> `(1804-1867)`; 105 `Austria-Hungary (1850-1918)` -> `(1867-1918)`
- 108 `Soviet Union (1918-1990)` -> `(1922-1991)`; 109 `People's Republic of China (1945-)` -> `(1949-)`
- 97 `German Empire (1870-1918)` -> `(1871-1918)`
- 81 `Black Death (1340-1350)` among empires -- not an empire
- 90 `Eugen of Savoy` vs `Eugene` (history_8:246)
- 135 `Guangzhou (40M)` ? -- depends on metro definition
philosophy
- 47-62 Heraclitus/Democritus before Thales/Anaximander, `=ancient greek` and `#greece` two groups -> one chronological group
- 95 `thesis–antithesis–synthesis` -> mark `(Fichte's terms, not Hegel's)`
politics (current-affairs, as of 2026-10)
- 59-60 `NAFTA` -> `USMCA (2020, replaced NAFTA)`
- 64 ASEAN missing Brunei, Timor-Leste (2025)
- 66 SCO + Belarus (2024)
- 69 NATO `EU - Austria - Ireland + Albania + North Macedonia` -> `EU - Austria - Ireland - Cyprus - Malta + Iceland + Montenegro + Albania + North Macedonia`
- 72 BRICS `2024: Argentina, Saudi Arabia, Iran, Egypt, Ethiopia` -> `2024: Egypt, Ethiopia, Iran, UAE; 2025: Indonesia; Argentina declined, Saudi undecided` -- wrong members
- 76 G20 + African Union (2023)
- 79 OPEC: Angola left 2024; add Gabon, Rep. Congo, Equatorial Guinea
- 81 OPEC+: `Philippines` -> not member ?; add Bahrain, Brunei, South Sudan
- 84 EU formula also minus Iceland, Montenegro, North Macedonia, Kosovo, microstates
- 93 `European Parliament: 705 members` -> `720 (2024)`
- 98-99 EFTA + Liechtenstein; Switzerland not in EEA single market (bilaterals)
- 102 OECD formula: not all EU (no Bulgaria, Croatia, Cyprus, Malta, Romania); + Iceland, Costa Rica
- 185 `Family affair` -> `Family affairs`
- 235-246 France region names pre-2016 -> Île-de-France, Bourgogne-Franche-Comté, Centre-Val de Loire, Nouvelle-Aquitaine, Auvergne-Rhône-Alpes, PACA; 248 `Corsica` is not overseas -> metropolitan collectivity
- 279 `Bundestag ... (598+ total), elects president and chancellor` -> `630 seats (2025), elects chancellor; president by Federal Convention` -- wrong
- 297 `Venetia` -> `Veneto`; 310 `South Tyrol` -> `Trentino-South Tyrol`; 311 `Friuli-Venezia` -> `Friuli-Venezia Giulia`
- 318 `Prime minister: Silvio Berlusconi` -> add `Giorgia Meloni (2022-)` -- outdated
- 360 `~150 electors` -> `150 members`
- 381 Canada `338 MPs` -> `343 (2025)`; 383 Liberal `Justin Trudeau` -> add `Mark Carney (2025-)`
- 387 `Mariana Islands` -> `Northern Mariana Islands`
- 458 India `President: elected by parliament` -> `electoral college (MPs + state MLAs)`; 460 `union territory basis` -> `elected by state/UT legislatures`
- 466 `New Delhi: capital` under States -> Delhi is a union territory
- 583 Israel `autonomous areas - Palestine` -> Palestinian territories (PA autonomy under Oslo, State of Palestine partly recognized) -- wrong category
- 596-597 Svalbard, Jan Mayen not autonomous (treaty area / integral) ?
- 606-607 Georgia: Abkhazia + Adjara = autonomous republics; South Ossetia breakaway (Russian-occupied) -- Adjara missing
- 624 Kosovo: independent 2008, partly recognized -- status
- 652 `Kurdistan: eastern Turkey` -> `southeastern Turkey`
- 653 Republika Srpska is a constitutional entity of BiH, not unrecognized state -> move to autonomy/separatism
- 649-655 missing Somaliland, Abkhazia, South Ossetia, Taiwan, Western Sahara -- incomplete list
state
- 3-6 `mandatory: 70%` but healthcare/social/pension 30% each (=90%) -> clarify base (% of mandatory?) -- sums
- 13-17 tax shares sum 70%, `capital gains` empty; no country/source stated -- unclear
science
- 3 `Pottery (30 000 BC)` -> `~18000 BC (Xianrendong, China)` ? -- earliest vessels [REVIEW: ? -- fired-clay figurines (Dolní Věstonice ~29-25 kya BC) are older than vessels; 30 000 BC may mean ceramics in general]
- 28 `Green Revolution: fertilizers (1970s)` -> `(1950s-1960s), HYV seeds + fertilizers` ?
- 30 `Imhotep (~2500 BC)` -> `(~2650 BC)` -- Djoser 2686-2613 (history_2:22)
- 45 `Brahmagupta (~650) zero` -> `Brahmagupta (~650): zero` -- colon
- 84 `Clipper (18th century)` -> `(19th century)` -- 1840s-1860s
- 90 `Henry Ford: Car mass production (1908)` -> `Model T 1908, assembly line 1913` ?
- 100 `Arquebus: (15th century)` -> `Arquebus (15th century)` -- stray colon
- 110 `Alphabet (12th century BC)` -> `Proto-Sinaitic ~1800 BC, Phoenician ~1050 BC` ?
- 171 `James Cook [Australia]` -> `[east coast of Australia, 1770]` -- 18th c., Dutch earlier
- 187 `Schrödinger equation (1925)` -> `(1926)` -- published 1926
- 207 `Becquerel: Radioactivity (1896): X-rays` -> `uranium salts emit rays` -- not X-rays
- 225 `Louis Pasteur + Robert Koch: Antibiotics (1877)` -> `antibiosis observed (Pasteur 1877); first antibiotic penicillin (Fleming 1928, :569)` -- wrong
- 239-240 + 251 Hennig Brand phosphorus twice; 302 + 510 Huygens pendulum clock twice; 372 `Television (1928)` vs 384 `Farnsworth (1927)` -- duplicates
- 361 `Gondwana (1861)` -> `(1885)` -- Suess named it 1885
- 403 `Oppau Explosion ... Mannheim` -> `Ludwigshafen`
- 405 `Texas City Disaster ... port, Houston` -> `port of Texas City (Galveston Bay)`
- 419 `Nuclear power plant (1954): core meltdown, Red Forest` -> `Obninsk (1954)`; meltdown/Red Forest to Chernobyl :420 -- mixed up
- 430 `Astronaut, Vostok` -> `Cosmonaut`
- 442 `Mir (1996): USSR` -> `(1986-2001)` -- launched 1986
- 453 `LLM (2017): ChatGPT` -> `Transformer (2017), ChatGPT (2022)`
- 480 `Iodine (1811)` (Gay-Lussac) -> `discovered by Courtois 1811, named by Gay-Lussac 1813`
- 511 `Balance spring (1657)` -> `(1675)` -- Huygens' spring watch 1675
- 552 `Dimetrodon (1877)` -> `(1878)`
- 567 `Antibiotic (1910): syphilis cure` -> `Salvarsan (1910), first chemotherapeutic` -- not antibiotic
fauna
- 31 `Araeoscelis` under Carboniferous -> Early Permian; 31-32 `small lizard` -> `lizard-like` -- not lizards
- 38 `Anapsida: primitive tetrapods` -> `primitive reptiles`
- 41 `Pelycosauria: primitive mammals` -> `early synapsids (stem-mammals)`
- 157 `Triceratops + Torosaurus: ... frill with holes` -> Triceratops solid frill, Torosaurus with holes -- contradicts biology/reptilia:125
- 182 `Dicraeosaurus` under Cretaceous -> Late Jurassic (Amargasaurus Cretaceous)
- 208 `Dryptosaurus` in Tyrannosauridae -> Tyrannosauroidea
- 231 `Cretaceous–Tertiary (K–T)` -> `Cretaceous–Paleogene (K–Pg)` (as gts:62)
- 287-288 `Elephantidae - Mammut/Mastodon` -> `Mammutidae` -- not elephantid
- 294 `saber-toothed tiger` -> `saber-toothed cat`
future
- 9 `Tokamak` exists since 1950s (power plant = future) -- note

## Duplicates / misplaced
duplicates (keep one)
- Aksum history_5:184 (100-960) vs history_8:11 (150BC-960) -- contradicting start
- Henry VIII history_7:38-41 vs history_8:258-261
- Hundred Years' War history_7:5 vs :12 block; Hundred Days Offensive history_8:720 vs :730; Turkish War of Independence history_8:746 vs :749; Swedish Deluge history_8:198 vs :230; Paraguayan War history_8:581 vs :685; Isaaq genocide history_9:190 vs :193
- distinctive clothing for non-muslims/Jews history_6:57, :108, :131
- Zheng He history_7:133 vs science:163; Tay Bridge history_8:699 vs science:466
- plagues science:138-142 vs history_5:126 (Justinian), history_7:3 (Black Death 1346-1353), history_8:754 (Spanish flu), history_9:359 (COVID)
- Great Depression history_8:803 (1929-1941) vs economy:64 (1929-1939)
- War on drugs history_9:58 vs :166
- earth vs geologic_time_scale: same eon/period story twice (Hadean earth:1-6 / gts:13-16; Huronian, Columbia, Rodinia, Cryogenian, P-Tr, K-Pg, Pleistocene megafauna); contradictions turtles/snakes/mammals
- K-Pg extinction fauna:231-234 vs gts:62-64
- fauna dinosaurs (by period) vs biology/reptilia:105- (by clade): same genera, Triceratops frill contradicts
- volcanic eruption types gts:113-120 vs geography/geography:186-201 (volcano types)
- trolley problem philosophy:28 vs science/logic:27
- region names history/geography + history_8:1-9 vs geography/countries (Maghreb/Mashrek/Balcan) and geography/europe (historical regions, see report/geography.md)
- history/state vs economy/states + economy/economy
- trade #Gold/#Silver/#Copper (historic sites) vs economy/mining (modern production) -- complementary, cross-reference only
misplaced (not history, or wrong file)
- future -> science/technology (or science/future)
- cloths -> culture/fashion (already has hairstyles, Hanfu)
- coats-of-arms -> culture (heraldry/flags)
- philosophy -> culture/philosophy or new top `philosophy`; Fermi paradox + Simulation hypothesis :8-13, :44 -> science/astronomy / science/logic; Malthusianism :17 -> economy
- politics -> mostly current state: UN/alliances/EU + ideologies/elections -> economy/states or new top `politics`; country cards (:198-645, :722-820) -> geography/countries; Grundgesetz + US Bill of Rights -> economy/legal
- state -> economy/economy
- geography -> geography/countries
- economy: trades :1-52 keep (historic occupations) but rename `trades`; bubbles/crashes :54-77 -> economy/finance (has `Bubble:` definition :345)
- trade: `#Largest empires` + `#Largest cities` (:48-135) are a history overview -> own file `history/overview`
- earth + geologic_time_scale (+ fauna) -> geology/paleontology, better geography/ (next to plate tectonics) or science/; carbon/sulfur cycles gts:91-103 -> science/chemistry or biology/life
- disasters scattered: earthquakes history_8:373-382, eruptions gts:122-126, explosions/bridges science:402-413, 466-469, oil spills history_9:386-389, Titanic history_8:700 -> one `history/disasters`
- within era files: see Errors (history_4:508-513, history_5:118,134-143,188-189, history_6:131,371, history_7:198,264,270-273,286-293, history_8:1-32,121,567,740-741, history_9:233,391)

## Gaps (general-knowledge, max ~15)
- Stone age: Paleolithic/Mesolithic/Neolithic split, cave art (Chauvet, Lascaux), Göbekli Tepe, Çatalhöyük, Jericho, Out of Africa
- Pre-Columbian Americas as civilizations: Olmec, Maya, Teotihuacan, Aztec, Inca (only their conquest is noted)
- Ancient Israel/Judah (David, Solomon, split, exile); Kingdom of Rome (753 BC, kings) + early Republic founding events
- Athens: Solon, Cleisthenes, Pericles (only wars listed)
- Late Rome: Edict of Milan (313), Council of Nicaea (325), division 395, Odoacer/Romulus Augustulus (476)
- Muhammad (570-632) + Rashidun caliphs; Battle of Manzikert (1071) [REVIEW: ? -- Rashidun Caliphate (632-661) already at history_6:25; only Muhammad + Manzikert missing]
- Byzantium after 802: Macedonian dynasty, Basil II, Komnenoi, Palaiologoi
- Central Europe (user-relevant): Samo, Great Moravia (833-907), Kingdom of Hungary (1000, Stephen I), Árpáds
- Medieval battles: Las Navas de Tolosa 1212, Crécy 1346, Agincourt 1415, Grunwald 1410
- Capetians after 1226: Louis IX, Philip IV (Templar context)
- Crimean War (1853-1856), Russo-Japanese War (1904-1905)
- Chinese Civil War (1927-1949) + PRC founding 1949
- Indian independence + partition (1947), Gandhi
- founding dates: UN (1945), NATO (1949), ECSC 1951 / Treaties of Rome 1957
- Czechoslovakia dissolution (1993), Slovak independence

## Reorganization proposals
small (minutes each)
1. Give every era file a `=` title on line 1 (history_1, 2, 5, 6, 7, 8 lack it; history_1/2 have a plain title line without `=`); inside, use only `#` for states/topics and `-`/`--` for items; replace inner `=` subheads (history_5:32,40,49; history_6:2,26,27,39,56,61,66,206,211,283,289,296,312; history_7:59,151,152,221,315; history_8:192,235,280,294,400,408,485,777,781; history_9:146,194,204,350) and history_4 `##` with `#`
2. Delete bare `=` separators (history_8, trade) and empty `#` (history_7:150,188)
3. Date format: `(52BC)` -> `(52 BC)` history_4:391-404; `11. century`/`~12 century` -> `11th century`; science `[1839]` -> `(1839)`; add end years to wars with start-only year
4. Fill/remove empty colon entries (Granicus/Issus etc.)
5. Delete duplicate lines listed above (keep the more complete one)
6. Move history_8:1-9 into history/geography
7. Move single misplaced blocks to the right era file (list in Duplicates/misplaced)
larger
8. Split history_8_modern (896 lines): `history_8_early_modern` (1500-1789: Ottomans, Russia, Habsburgs, Bourbons, Stuarts, colonial) + `history_8b_long_19th` (1789-1914) + `history_8c_world_wars` (1914-1945)
9. One `history/disasters` file (earthquakes, eruptions, plagues, explosions, bridges, oil spills, shipwrecks) with `(year): place, cause, toll`
10. `trade` -> keep goods/sources; move empires + cities timelines to `history/overview` as the backbone index of the era files
11. Merge `earth` + `geologic_time_scale` into one Earth-history file (GTS dates + events per period), attach `fauna` as period index pointing to biology/reptilia + mammalia; long-term move to geography/ (geology) together with geography/geography plate tectonics + volcano types
12. Move non-history files out: future -> science; cloths -> culture/fashion; coats-of-arms -> culture; philosophy -> culture/philosophy (or top `philosophy`); geography -> geography/countries; state + economy bubbles -> economy; politics -> new top `politics` (ideologies, systems, elections, organizations) with country cards -> geography/countries and constitutions -> economy/legal
13. Rename `science` -> `science_history` (keeps discoveries timeline; concepts stay in science/physics etc.); group by century instead of mixed topics
14. Politics current-affairs lines date-stamp `(as of 2026)` so outdated leaders/memberships are visible
## Review: 251 proposals checked, 2 marked wrong, 6 marked uncertain [2026-10-19]
