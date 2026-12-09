# economy -- report

## Structure
files (lines):
- agriculture (207) -- pesticides, pruning, crop tonnage/yield/producers
- communication (24) -- cellular network, BTS, SIM; + cold call, tabloids
- companies (362) -- GICS sectors, market sizes, companies by sector x country
- compliance (16) -- KYC, AML/CFT, CDD
- crime (78) -- jail/prison, US laws, crime list, organized crime by country
- economy (17) -- schools of economics, cost terms
- education (101) -- learning, conditioning, RL, memory, perception, neural coding (= psychology, not economy)
- energy (295) -- energy mix, grid/plugs/power lines, LNG, oil fields/terminals/pipelines, wind, nuclear, solar, dams
- finance (394) -- debt, securities, stocks, exchanges, statements, ratios, currencies, banking families, tax, loan servicing
- industry (184) -- labels, hazmat, energy per kg, refineries, crude grades, batteries, SAE steel, fabric weave
- legal (68) -- GDPR, IP, contract, legal systems
- management (28) -- paradoxes, biases, goal setting
- marketing (49) -- online ads metrics, distribution channels
- materials (72) -- elements by annual tonnage + uses
- mining (77) -- ores, producers, resource/reserve classes, lapidary
- person (144) -- personal data fields, phone prefixes, ISO country codes, address
- plants (63) -- fibre/stimulant/food crops + livestock tonnage (overlaps agriculture)
- product (41) -- GS1 barcode prefixes
- risks (33) -- business risk categories
- states (209) -- GDP bands, main exports per country
- transport (165) -- airports, cargo, planes, cars, rail gauge, maritime, ship classes, canals
- war (445) -- US/RU/UK agencies + bases, ranks, formations, weapons, aircraft
conventions:
- `#` = section; `=` = sub-group under `#` (war `#United States bases` > `=Naval`; energy `#nuclear reactor types` > `=slow/thermal`); but `=` also used as top-level (agriculture:202 `=Kiwifruit`, crime:55 `=Italy`, energy:57/82 `=Oil fields`/`=Oil terminal`, war:25, war:420)
- `Term: facts`, `- sub`, `-- subsub` (war:206 only); `(MT)` tonnage after item; `[origin]` = etymology in finance currencies
- header case mixed (`#sectors` vs `#Pruning`); country labels mixed (`us`/`usa`, `swiss`, `brasil`/`brazil`)
- empty headers / stubs: finance:58,63,64 (`Currency:`, `Stock:`, `Publicly traded company:`), finance:358 bare `#`, marketing:34 `#Promotion`, companies:125,127 (`SABIC:`, `BIPC:`), war:274-286 (`Jericho:` etc.)
- duplicate headers in same file: finance `#debt` (9, 26), `#stock market indices` (95, 119), `#stock`/`#stocks` (67, 72); companies `#healthcare` (249, 253); war `#USA` (6, 11), `#Explosives` holds `Close air support (CAS)` (193) + `#close air support` (372)
- trailing spaces/colons: agriculture:177,197 `(...):`, coffee `(10MT)` no space, companies:20 `500B$`, :43 `2T$`

## Applied fixes (check with `git diff -- economy`)
agriculture:142  productions -> production
agriculture:204  varietes -> varieties
companies:97  Guiness -> Guinness
economy:9  busines -> business
education:27  minimalization -> minimization
finance:20  short-tem -> short-term
finance:44  fulfull -> fulfill
finance:65  privat -> private
finance:115  Shenzen -> Shenzhen
finance:150  enforcable -> enforceable
finance:179  Profic margin -> Profit margin
finance:191  Lybia -> Libya
finance:212  Brazilia -> Brazil
finance:260  21th -> 21st
finance:345  intristic -> intrinsic
management:10  fullfilment -> fulfilment
materials:42  Molybdenium -> Molybdenum
mining:13  ofter -> often
person:68  Mexiko -> Mexico
product:4  Balcan -> Balkans
states:10  South Afrika -> South Africa
states:30  Lybia -> Libya
states:183  diary -> dairy
transport:3  logictics -> logistics
transport:18,98  Shenzen -> Shenzhen
transport:90  a single countries -> a single country
transport:150  bult -> bulk
war:30  proccess -> process
war:40  Carribean -> Caribbean
war:195  can be release -> can be released
war:267  manouver -> maneuver
war:417  Beoing -> Boeing

## Errors (proposed, not applied)
agriculture
- :13  `Anticoagulant: causes anemia` -> `causes internal bleeding` -- hemorrhage is the killing mechanism
- :7  `banned outdoors` -> `banned outdoors in EU (2018)` -- ban is EU-specific
- :44  `USA (120 MT, midwest), Brazil (120 MT)` -> `Brazil (150 MT), USA (115 MT)` -- Brazil top since 2020
- :95  `Uganda (10 MT), Cameroon, Ghana, DRC` ? -> `DRC, Ghana, Cameroon, Uganda (~4-5 MT each)` -- FAO plantain figures [REVIEW: ? -- FAOSTAT 'plantains and cooking bananas' vs national matooke stats differ widely for Uganda; order not verifiable]
communication
- :9  `Multiplexer: combine signals` ? -> `Combiner/Duplexer` -- tx/rx on one antenna = duplexer
compliance
- :9  `Counter Financing Terrorism` -> `Countering the Financing of Terrorism` -- official expansion
crime
- :9  `#USA federal crimes` -> `#Crimes (USA)` -- most listed (assault, burglary, shoplifting, trespassing) are state crimes
- :15  `- Murder` -> `-- Murder` -- murder is a kind of homicide
economy
- (no factual errors)
education
- :15  `after extinction due to reinforcement` -> `after extinction following rest, without reinforcement` -- definition reversed
- :77  `Bistable perception: unique interpretation` -> `alternating between two interpretations` -- bistable = switching
- :83  `stimulus intensity increases with firing rate` -> `firing rate increases with stimulus intensity` -- causality reversed
- :94-101  Gardner list lacks `Naturalistic: nature` -- 8th intelligence
energy
- :35  `Type M: Commonwealth` -> `Type M: South Africa, 3 large round pins` -- M is South African
- :53  `Gorgon/Wheatstone: Barrow Island` -> `Gorgon: Barrow Island, Wheatstone: Onslow (WA)` -- Wheatstone is on mainland
- :94 + :97  ESPO listed twice -> merge `Russia -> Pacific (Kozmino) + China (Daqing)` -- duplicate entry
- :98  `Sumer pipeline` -> `SUMED (Suez-Mediterranean) pipeline` -- name
- :101  `Bratstvo: Russia -> Ukraine` -> `Russia -> Ukraine -> Slovakia -> EU, transit ended 1/2025` -- incomplete/outdated
- :154  `SFR ... experimental` -> `commercial in Russia (BN-600/800)` -- not only experimental
- :162  `planned phase-out in Belgium and Switzerland` ? -> Belgium repealed phase-out law 2025; Spain planned 2027-35 -- outdated
- :208  `UK: 10%` ? -> `~15%` -- 2023 share ~14%
- :214  `Taiwan: 10%, Maanshan` -> `Taiwan: 0% (Maanshan shut 2025)` -- phase-out completed
- :260  header `India` holds Tarbela (Pakistan) -> `South Asia` -- wrong header
- :278  `GERD: under construction` -> `completed 2025, Blue Nile, 5 GW` -- inaugurated Sept 2025
- :280  header `EU` holds Switzerland, Ukraine, Georgia, Serbia -> `Europe` -- not EU
- :292  `Grande Dixence Dam: pumped storage` -> `gravity dam (tallest)` -- dam type
finance
- :17  `Bond: public, balloon payment` -> `bullet payment` -- bonds repay principal at maturity (see :372)
- :163  `gross income: revenue minus expenses` -> `revenue minus cost of goods sold` -- that def is net income
- :167-168  amortization/depreciation `acquisition cost minus residual value` -> `allocation of (cost - residual value) over useful life` -- defines the base, not the process
- :197  `Leu: Romania (RON), Bulgaria (BGN)` -> `Leu: Romania (RON), Moldova (MDL); Lev: Bulgaria (BGN, euro since 2026)` -- Bulgarian is lev, now euro
- :202  `Rupee: ... Indonesia (IDR)` -> `Rupiah: Indonesia (IDR) [rupee]` -- different currency name
- :210  `Naira: Nigeria (NRN)` -> `NGN` -- ISO code
- :213  `Shekel: Israel (ILR)` -> `ILS` -- ISO code
- :223  `Frank:` -> `Franc:` -- English spelling (German used)
- :243  `Warburg: 16th century` -> `18-20th century (bank founded 1798)` -- date
- :260  `USA, 21st century` lists Microsoft (1975), Apple (1976), News Corp (1980) -> `20-21st century` -- founded earlier
- :275  `VAT 19% to 25% in EU` -> `17% (LU) to 27% (HU)` -- range
- :301-302  `assets / liabilities` -> `current assets / current liabilities` -- definition
industry
- :42-46  largest refineries omit Jamnagar (largest, 1.4 Mb/d) -- listed only at :89
- :59  header `EU` holds Kremenchuk (Ukraine) -> `Europe` -- not EU
- :68  `Wilhelmshaven: 10 Mt` ? -- refinery closed, now terminal
- :135  `#Petrol` -> `#Crude oil` -- petrol = gasoline
- :136-137  `sweet: (0.5%)`, `sour: (2%)` -> `sweet <0.5% S, sour >0.5% S` -- threshold, not typical value
- :152  `lithium manganese oxide`, `size XX/YY mm` -> `lithium manganese dioxide`, `XX mm diameter, YY/10 mm thick` -- chemistry + size code
legal
- :13  `enabling direct identification` -> `direct or indirect identification` -- GDPR Art. 4
- :27  `death + 50 years (+70 in USA/EU/Japan)` -> `life + 50 (Berne minimum), life + 70 USA/EU/Japan` -- reads as 120 years
- :60, :63  `Customary law: India, Indonesia` -> India = common law; Indonesia = civil law (+ adat, Islamic) -- wrong system
- :65  `#USA civil` (Miranda) -> `#USA criminal procedure` -- Miranda is criminal
marketing
- :32  `NPS: ratio of promoters to detractors` -> `% promoters minus % detractors` -- formula
materials
- :33  Caesium under `#kilotons` -> `#tons` -- world output tens of tonnes
- :44  `Silver: antibiotic` -> `antimicrobial` -- silver is not an antibiotic
- :45  `Sodium: preservative` ? -> salt (NaCl) is megatons; Na metal: chemicals, Ti reduction -- metal vs salt mixed
- :67-72  americium..tritium lack a tonnage header -- markup
mining
- :6  `15% aluminium yield` ? -> `~25% (4-5 t bauxite per t Al)` -- yield
- :28  `Indonesia (800kt)` -> `Indonesia (2Mt, >50%)` -- 2020 figure, now 2+ Mt
- :37-38  `Lithium: 130kt ... Australia (60kt)` -> `~200kt, Australia (~90kt), Chile, China, Argentina, Zimbabwe` -- outdated
- :57-58  REE production `China, Australia`, reserves `Brazil, Vietnam` -> production `China, USA, Myanmar, Australia`; reserves `China, Brazil, India, Australia, Russia` -- China largest reserves
person
- :126  `Turkiye` vs :84 `Turkey` -- inconsistent name
plants
- :14  `Flax 3Mt: Kazakhstan, Russia, Canada` labelled `fabric` -> these are linseed; fibre flax ~1Mt: France (~70%), Belgium -- mixes seed and fibre
- :57  `Beef 130Mt: USA (25Mt)` -> `~75Mt: USA (13Mt), Brazil, China, EU` -- FAO cattle meat
- :59  `Pork China (40Mt)` -> `China (55Mt)` -- post-ASF recovery
- :61  `Chicken China (25Mt)` ? -> USA (21Mt) largest chicken; China 25Mt = all poultry -- basis
product
- :8  `470-488: USSR` -> `former USSR (+ 471 Taiwan, 479 Sri Lanka, 480 Philippines)` -- non-USSR codes inside
- missing 858 Slovakia, 729 Israel, 955 Malaysia -- gaps
states
- :10  range `0.35-0.5T` overlaps :9 `0.4-0.5T` -> `0.35-0.4T` -- overlapping bands
- :40  `Djibouti: livestock, coffee` -> `port services, re-export (Ethiopia)` -- main income
- :188  `Bolivia: petroleum` -> `natural gas, zinc, silver, gold, soybeans` -- gas not oil
- :189  `Panama: copper` -> `canal, banking, ship registry, copper (mine closed 2023)` -- main income
- :194  `Brazil: machinery, soybeans, corn, meat` -> add `iron ore, petroleum, sugar, coffee` -- top exports missing
transport
- :19  `West Asia: ... Delhi, Mumbai` -> `West/South Asia` -- India is South Asia
- :18  East Asia airports omit Guangzhou, Hong Kong, Seoul -- top-10 airports [REVIEW: ? -- Guangzhou is top-10 by passengers, Hong Kong and Seoul Incheon are not (top-20 at most)]
- :35  `largest airports` under `#air` -> `largest cargo airports` -- they are cargo hubs
- :42  `Boeing 727: 1.5k` -> `1.8k` -- 1,832 built
- :54  `Trijet: 1980s` -> `1960s-1990s` -- 727 (1963), DC-10/L-1011 (1970s)
- :58  `truck max 7.5t per axle` -> `10-11.5t per axle (EU)` -- EU axle limits
- :98  Asian ports omit Ningbo-Zhoushan (#3 world), Guangzhou -- top ports
- :105  `Hormuz: piracy risk` -> `seizure/military risk` -- piracy is Malacca/Somalia
- :136  `container capacity ~25M TEU` ? -> `~30M TEU (2024)` -- outdated
- :146  `bulk Panamax: max 50k DWT` -> `60-80k DWT` -- 50k is Handymax
- :158  `VLCC: ~400k DWT` -> `VLCC 200-320k, ULCC >320k` -- class limits
- :164  `Grand Canal: Yellow river to Yangtze` -> `Beijing -> Hangzhou, crosses Yellow + Yangtze` -- endpoints
war
- :22  `BCP (Customs and Border Protection)` -> `CBP` -- acronym
- :35-37  `Fort Liberty/Moore/Cavazos` -> `Fort Bragg/Benning/Hood (names restored 2025)` -- renamed back
- :39  `Thule, Greenland` -> `Pituffik (Thule), Greenland` -- renamed 2023
- :75-84  `Western district` -> `Moscow + Leningrad districts (2024)` -- Western MD abolished 2024
- :107  `Private/Trooper/Corporal: lowest` -> `Private/Trooper: lowest; Corporal: junior NCO` -- corporal is NCO
- :108  `non-commissioned official` -> `non-commissioned officer` -- term
- :127-129  battalion `major`, brigade `lieutenant colonel`, division `colonel` -> `lieutenant colonel`, `colonel/brigadier`, `major general` -- ranks one level low
- :149-150  `500-1500 m/s` under Effective range -> move to Muzzle velocity; range = accurate distance (m) -- units mismatch
- :179  `Mortar: caliber 120mm` -> `60-120mm` -- 60/81/82 common
- :204-206  `Sting` with `-- Suicide drone` under it -> `Loitering munition (LM) / suicide drone`; Sting is an interceptor, not LM -- nesting wrong
- :217-221  T-34, M4 Sherman, Panther under `First generation MBT` -> `WWII medium tanks (pre-MBT)` -- not MBTs
- :260-263  missing IRBM `3-5.5Mm`; ICBM `over 5.5Mm` -- band gap
- :293  `Kalibr: supersonic` -> `subsonic (anti-ship variant supersonic terminal stage)` -- speed
- :309  `Pantsir: medium range` -> `short range, gun+missile` -- class
- :318-319  `Cruiser: medium`, `Destroyer: small` -> frigate < destroyer < cruiser; add Frigate -- sizes
- :336  `Reaper: high-altitude, reconnaissance` -> `medium-altitude, armed (hunter-killer)` -- MALE strike UAV
- :337  `Bayraktar: reconnaissance` -> `reconnaissance + strike` -- armed
- :344  `Stryker (modified): Canada` -> `Stryker M-SHORAD: USA (LAV III base)` -- origin
- :346  `Attack helicopter: against infantry` -> `against armour + ground targets` -- primary role
- :383  `B-52: 8 turbojet` -> `8 turbofan (B-52H)` -- engine
- :386  `B-21: in development` -> `in low-rate production (first flight 2023)` -- outdated
- :399  `MiG-25/31` under fourth gen ? -> MiG-25 third gen (1964) -- generation
- :430  `HARM: radar targeting system` -> `anti-radiation missile (AGM-88)` -- type
- :443  `C4IST` -> `C4ISR` -- acronym

## Duplicates / misplaced
- `Opportunity cost`: economy:12 + finance:42
- `Trial and error`: education:8 + management:16
- `Learning curve`, `Spaced repetition`: education:2,10 + biology/psychology:3-4
- `Provision`: finance:298 + finance:389
- `Amortization`: finance:167 (accounting) + finance:371 (loan) -- two meanings, label them
- `Bond`: finance:17 + finance:56
- `Mafia`: crime:56 + crime:78 (Omertà) -> merge under =Italy
- `Penny`: companies:57 twice (standalone + under Rewe)
- `Dior` listed beside LVMH (companies:115), but owned by LVMH -> `LVMH (Louis Vuitton, Dior)`
- `Nivea` (companies:131) is a brand -> `Beiersdorf (Nivea)`; `Daimler` (:70) -> `Mercedes-Benz Group` (renamed 2022); `Deutsche Bahn (Arriva)` (:312) sold 2024; `Unilever (Magnum)` (:87) ice cream spun off 2025
- `Huawei` under `#electric appliance` (companies:181) -> `#telecommunication equipment`; ASML under `#optics` (:199) -> `#semiconductors`
- companies:262 `#defense` holds Embraer, Comac, Airbus (civil) -> `#aerospace & defense`
- companies:238 `#pharmaceutics` -> `#pharmaceuticals`
- crop tonnages twice, numbers disagree: agriculture vs plants (coffee Brazil 4 vs 2.5 Mt, potato 400 vs 350 Mt, banana 130 vs 150 Mt, sunflower 50 vs 60 Mt, tea 30 Mt fresh vs 7 Mt dry, tomato China 70 vs 60)
- materials (element uses/tonnage) vs mining (ore producers) vs science/material, biology/materials
- education (101 lines) is psychology/neuroscience -> biology/psychology (has `#Learning`) or culture/psychology
- communication:22 `Cold email/call` -> marketing; :24 `Yellow journalism` -> culture
- management:1-2 Jevons paradox, diminishing returns -> economy (economics laws)
- finance:239-266 banking families, big companies, historic currencies -> history/economy
- mining:44-46 historic silver vs history/trade `#Silver`
- energy:235-294 dams overlap geography/rivers
- person:1-32 `#personal data` vs legal GDPR; person phone/country codes are reference data, not "person"
- war (445 lines, military) is not economy -> own top folder `military/` or history/
- transport `largest airports` vs life/airports

## Gaps
- economy: supply/demand, GDP per capita/PPP, monetarism, comparative advantage, Gini, unemployment
- finance: central banks ECB/BoJ/PBoC, inflation target 2%, LIBOR -> SOFR/€STR
- companies: Eli Lilly, Novo Nordisk (largest pharma by cap); Samsung + SK Hynix (semis); Haier, Midea, Xiaomi (appliances)
- energy: Kakhovka Dam (destroyed 2023); Loviisa (Finland); Spain nuclear phase-out
- war: Frigate; IRBM; Whiteman AFB (B-2)
- transport: Boeing 787, Airbus A350 counts
- product: Slovakia 858
- mining: Potosí, Kutná Hora, Banská Štiavnica (historic silver)

## Reorganization proposals
small:
1. merge duplicate headers: finance `#debt`x2, `#stock`/`#stocks`, `#stock market indices`x2; companies `#healthcare`x2 (-> `#medtech`, `#clinics`); war `#USA`x2
2. name finance:358 `#` -> `#Loan servicing`; fill or drop stubs finance:58,63,64, marketing:34, companies:125,127
3. one country label style in companies (`usa`, `switzerland`, `brazil`)
4. crime:78 Omertà under crime:56 Mafia; energy:97 ESPO into :94
5. move communication:22,24 to marketing/culture; management:1-2 to economy
6. one `=` rule: `=` only under a `#` (agriculture:202, crime:55, energy:57/82)
larger:
7. merge plants into agriculture (one crop list, one data year, units fresh/dry stated)
8. move education -> biology/psychology (merge `#Learning`)
9. move war -> new top `military/` (agencies, bases, weapons); crime + legal + compliance -> `law/` subfolder
10. split finance (394) into finance (markets, instruments), accounting (statements, ratios), banking (loans, servicing, regulation), currencies
11. finance history parts (families, big companies, historic currencies) -> history/economy
12. materials + mining -> one `resources` file per element (uses, tonnage, producers)

## Review: 104 proposals checked, 0 marked wrong, 2 marked uncertain [2026-10-19]
