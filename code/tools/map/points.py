"""STAGE 5 -- THE POINTS: cities of 100,000 people or more (70,000 in Europe: MIN_POP_BY, by the continents
local/map/full/world.topo.json gives the states and countries), and monuments with 100,000 visitors a year or more.

    local/venv/bin/python code/tools/map/points.py [cities] [monuments] [airports]   # -> data/map/cities, monuments, airports .main.csv + .more.csv (code/tools/map/lists.py)

CITIES (layer 6): every place=city or place=town node OSM has, with its population tag -- or, where it has none (or
none that reads as a number), the latest population Wikidata gives the item the node links to (P1082, by its date).
The population shown is the URBAN one where the English Wikipedia article's infobox gives it (population_urban:
Larnaca is a town of 52,000 in a built-up area of 130,000), else the municipal count. Districts of a big city that
OSM maps as cities of their own (Istanbul's, Tokyo's wards, New York's boroughs) are left out: see districts(); and so
is any place Wikidata knows as a part of a city -- a suburb, a ward, a city district, a township: see city_parts().
A city is a point, so the file is a table: its place and its properties, no more -- the population shown and nothing
of where it came from --, grouped by country (and in GB, US, DE, IN, CN by state), the counts short (1.4M, 65k):
code/tools/map/citiescsv.py writes and reads it. The monuments, the airports and the natural points (code/tools/map/areas.py) are plain
tables: write_points.

MONUMENTS (layer 5): OSM knows no visitor numbers; Wikidata does (P1174, visitors per year). Every item with one, a
place (P625) and a latest yearly count of 100,000 or more, whose kind (P31, read up through its classes, P279) is a
building or a work of architecture -- a castle, a palace, a church, a temple, a tower, a bridge, a monument, a ruin, an
archaeological site -- or a work of nature -- a national park, a protected area, a waterfall, a cave, a mountain, a
canyon. Not museums as such, zoos, theme parks, stadiums, theatres, shops or stations -- unless they are also one of
the former (the Louvre is a palace).

...and the WELL KNOWN ones whatever their count: castles, palaces, cathedrals, temples, forts, ancient sites... that
enough Wikipedias write about (code/tools/map/fetch_points.py FAMOUS: 15 or more for a castle, 40 for a church), and the World
Heritage Sites that 10 or more do. A count Wikidata lacks is taken from the English Wikipedia's infobox
(visitation_num...). Each monument has a LEVEL, 1 to 3, by its visitors (MONUMENT_LEVELS) -- or, with no count, by
its Wikipedias (FAME_LEVELS) -- which the map shows it by; the Wikipedias themselves are not written.

AIRPORTS: OurAirports' airports with scheduled service -- the large ones, and the medium ones with routes (OpenFlights)
to MIN_INTL_DESTINATIONS or more airports abroad -- with their passengers a year (Wikidata, P3872) and a LEVEL by
them (AIRPORT_LEVELS) -- not one of seasonal flights only (SEASONAL AIRPORTS, by the English Wikipedia).

All get the country and state they are in from the map's own faces (local/map/work/topology.pkl), so a point and the polygon it
is drawn on always agree.
"""
import os, sys, re, io, csv, json, time, pickle, collections
import numpy as np, requests, shapely
from shapely import STRtree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import config, wdnames, citiescsv

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")
RAW = os.path.join(ROOT, "local/map/raw")
MIN_POP = 100_000
ALSO_CITIES = {"Q326956", "Q4011", "Q4074", "Q6226", "Q783210", "Q646225",
    "Q648696", "Q18651998", "Q10565907",   # (2026-12-15, user: Xinjiang's Tacheng, Kokdala, Khorgas -- the border towns by Kazakhstan, 60-71k)
    "Q701651", "Q680842", "node/60655645",   # (2026-12-15, user: Taiwan's Miaoli, Yilan, Magong -- 62-96k; Magong's node names no item)
    "Q185940", "Q699125", "Q713323", "Q594843", "Q1016720",   # (2026-12-15, user: Jilin's Fuyu, Helong, Tumen, Linjiang, Ji'an -- 56-170k)
    "Q163094", "Q1362976", "Q1332600", "Q1333360", "Q1022983", "Q1241426", "Q117542", "Q1321612",   # (2026-12-15, user: Heilongjiang's Mohe, Wudalianchi, Nehe, Fuyuan, Tongjiang, Dongning, Hailin, Ning'an -- 37-89k)
    "Q1209710", "Q1001036", "Q1354108",   # (2026-12-15, user: Inner Mongolia's Ergun, Erenhot, Genhe -- 53-77k)
    "Q319114", "Q729562",   # (2026-12-15, user: Gansu's Dunhuang, Yumen -- on the Hexi Corridor's west end)
    "Q893092", "Q1017223",   # (2026-12-14, user: Borama -- Somaliland, Awdal -- and Las Anod -- Sool, held by SSC-Khatumo since 2023)
    "Q693237",   # (2026-12-14, user: Chitose, Hokkaido -- 98k, New Chitose Airport's city)
    "Q838666", "Q873578", "Q485583",   # (2026-12-14, user: Shikoku -- Shikokuchuo, Ehime; Mitoyo, Kagawa; Anan, Tokushima)
    "Q305640", "Q820496", "Q1011145", "Q15720", "Q496479", "Q817273", "Q390792", "Q317827", "Q841129", "Q841125", "Q819689", "Q328610",   # (2026-12-13, user: Japan's Abashiri, Kōnan, Itoshima,
    # Satsumasendai, Yokote, Sanjō, Kanuma, Hanamaki, Iida, Tsuyama, Tajimi, Ikoma -- 35-119k; Ikoma, Tajimi, Kōnan kept out of Osaka's and Nagoya's rounds)
    "Q42092", "Q42093", "Q42077", "Q42087", "Q42109", "Q42095", "Q42102",   # (2026-12-13, user: South Korea's Dongducheon, Donghae, Gimje, Namwon, Sokcho, Mungyeong, Samcheok -- 69-97k)
    "Q208750", "Q192904", "Q146363", "Q156080", "Q48194", "Q146342", "Q191793", "Q191805", "Q146307", "Q146356",   # (2026-12-10, user: Prievidza;
    # Czechia's Havířov, Most, Opava, Frýdek-Místek, Teplice, Karviná, Mladá Boleslav, Děčín, Chomutov -- 42-69k)
    "Q3634988", "Q7187342", "Q3695618", "Q2592708", "Q3075413", "Q4518335", "Q2449537", "Q2657702", "Q99735485", "Q3049021", "Q3696367",   # (2026-12-10, user: Pakistan's
    "Q3246361", "Q4519132",   # Barikot, Phool Nagar, ... Shabqadar -- 2023 census by Wikipedia, CITY_POPULATION)
    "Q988103", "Q18572348", "Q6433723", "Q3243452", "Q7504795", "Q954036", "Q2977109", "Q4311575", "Q2998238", "Q2662991",   # (2026-12-10, user: Pakistan's Kahuta,
    "Q3251369", "Q3695872", "Q2985681", "Q5683547", "Q3695697",   # Bholari, Kot Abdul Malik, Jampur, ... Lala Musa -- 2023 census by Wikipedia, CITY_POPULATION)
    "Q1251249", "Q2580069", "Q5445217",   # (2026-12-10, user: Pakistan's Vehari, Hub -- by Karachi --, Ferozewala -- by Lahore; CITY_ITEM, CITY_POPULATION)
    "Q10269065", "Q446394",   # (2026-12-10, user: Pakistan's Dunyapur, Malakwal -- their tehsils' counts were taken; the town's, CITY_POPULATION, under 100,000)
    "Q944395", "Q1014375", "Q1247205",   # (2026-12-10, user: Afghanistan's Charikar, Khulm, Khan Abad -- CITY_POPULATION)
    "Q532244", "Q2580112", "Q130329704", "Q5276491", "Q3695300", "Q6403122", "Q3776565", "Q5278157", "Q2353077", "Q33687",   # (2026-12-10, user: Pakistan's Uch, Dera Allah Yar, ... Tando Jam -- 42 towns of 74-99k, 2023 census by Wikipedia's ranking; CITY_POPULATION)
    "Q520821", "Q5491590", "Q6444811", "Q3243491", "Q3695832", "Q7798734", "Q3695904", "Q64181", "Q5105558", "Q6138129",
    "Q1226177", "Q3246255", "Q3246396", "Q1069835", "Q141592159", "Q3321376", "Q1740586", "Q5555250", "Q56304924", "Q250478",
    "Q3246249", "Q8076090", "Q268353", "Q7131436", "Q3249151", "Q7124531", "Q3308397", "Q4460662", "Q7267726", "Q252748",
    "Q6787679", "Q7682470",
    "Q3695624", "Q5208782", "Q3306408", "Q30304289",   # (2026-12-11, user: Pakistan's Kandhkot, Daharki, Mirpur Mathelo, Taxila -- 2023 census under 100,000; CITY_POPULATION)
    "Q3472203", "Q4726830", "Q3243456", "Q3696284", "Q3777358", "Q3250492", "Q2578608", "Q2364754", "Q71037", "Q3321393",   # (2026-12-10, user: Pakistan's Sanghar, Alipur, ... Khairpur Nathan Shah -- 50 towns of 50-74k, Gwadar and Sahiwal (Sargodha) among them, listed before at 140k and 260k, 2023 census by Wikipedia's ranking; CITY_POPULATION; Makli has no item: by its node, Khalabat by EXTRA_PLACES)
    "Q3695838", "Q6965345", "Q61072313", "Q6540185", "Q7195018", "Q2580372", "Q3694562", "Q3695241", "Q3696336", "Q86001810",
    "Q55615610", "Q8050625", "Q3321415", "Q6433737", "Q5519605", "Q3243495", "Q13641386", "Q2579936", "Q3248274", "Q12126543",
    "Q19462750", "Q4159993", "Q13139064", "Q3694673", "Q142571", "Q4494956", "Q6076674", "node/767436872", "Q3695612", "Q16319283",
    "Q3298223", "Q10280269", "Q15244462", "Q27212", "Q7876431", "Q21854871", "Q10304899", "Q28105395", "Q580533", "Q7399661",
    "Q21879823",   # (2026-12-10, user: Austria's Dornbirn -- 51k)   # (2026-12-06: St Albans, Bracknell, Woking -- in the Greater London conurbation, data/map/cities.csv)
    "Q765806", "Q3015863", "Q1820789", "Q720710", "Q720392", "Q720048", "Q720064", "Q643359", "Q765594", "Q720616", "Q645855",   # (2026-12-09, user: Iran's
    "Q2427450", "Q720689", "Q888926", "Q720045", "Q720657", "Q643166", "Q720059", "Q719776", "Q772940", "Q4168823", "Q888697",   # Salmas ... Golpayegan,
    "Q518985", "Q862519", "Q7135454", "Q2629400", "Q2438632", "Q720750", "Q1773455", "Q1773458", "Q783176", "Q655078", "Q814594",   # 62 towns; Nurabad twice:
    "Q531943", "Q862547", "Q643187", "Q10881114", "Q42284", "Q720053", "Q217067", "Q765715", "Q765671", "Q2112778", "Q691052",   # Lorestan's Q720657 and
    "Q720298", "Q888701", "Q719982", "Q888365", "Q580084", "Q664115", "Q147736", "Q721060", "Q721029", "Q719977",   # Fars' Q719764; Zarrin
    "Q192928", "Q720952", "Q719764", "Q81440", "Q2431335", "Q720421", "node/4441227123",   # Shahr has no item: by its node)
    "Q990427", "Q4165411", "Q1023334", "Q4532296", "Q4120217", "Q421302", "Q2353893", "Q4164784", "Q4164616", "Q2349664", "Q2350519",
    "Q25630332", "Q2076861", "Q2422345", "Q2617652", "Q1778824", "Q4523051", "Q3160754", "Q29512591", "Q4445103", "Q26840693", "Q1029645",
    "Q803712", "Q842407", "Q605544", "Q2353905", "Q804598", "Q4120086", "Q1529881", "Q2625858", "Q4532299",   # (2026-12-07: Iraq's Baiji, Umm Qasr,
    # Halabja, Al-Qa'im, Balad Ruz, Al-Qasim, Soran, Qaladiza, Al-Rumaitha -- under 100,000 by the 2024 census, CITY_POPULATION; kept)
    "node/2093693402", "node/2487995243", "node/6205753608", "node/2482665099",   # (2026-12-07, user: Iraq's Tal Afar, Suq al-Shuyukh,
    # Tuz Khurmatu, Al-Rifa'i, Al-Majar al-Kabir, Akre, Muqdadiyah, Al-Hamzah, Al-Suwaira, An-Numaniyah, Al-Hay, Said Sadiq, Qalat Sukkar,
    # Hit, Al-Khalis, Koy Sanjaq, Al-Shirqat, Jalawla, Al-Midhatiya, Al-Gharraf, Al-Shamiya, Balad; Al-Iskandariya, Al-Aziziyah, Hajiawa, Al-Nasr)
    "Q1146939", "Q504657", "Q238217", "Q311099", "Q575774", "Q310892", "Q728226", "Q1822804", "Q175923", "Q75621",   # (2026-12-07, user: Syria's Manbij, Idlib,
    # Daraa, Suwayda, As-Safira, Al-Bab, Ma'arrat an-Nu'man, Al-Tabqah (Al-Thawrah), Jableh, Salamiyah -- 54-99k)
    "Q158923", "Q1000446", "Q52193", "Q158904", "Q1025181", "Q572366", "Q146453", "Q158491", "Q219595", "Q156704", "Q156825", "Q706857",   # (2026-12-06, user: Ukraine's
    # Stryi, Pokrovsk (Donetsk), Kolomyia, Korosten, Pervomaisk (Mykolaiv), Dovzhansk (Sverdlovsk), Kalush, Feodosia, Smila, Kovel, Sheptytskyi, Bakhmut -- 59-69k)
    "Q201243", "Q955359", "Q200905", "Q909612",   # (2026-12-06, user: Belarus's Slutsk, Svietlahorsk, Zhodzina, Rechytsa -- 61-65k)
                  # (2026-11-30: Wesel, Euskirchen)
    "Q213465", "Q172157",   # (2026-12-06, user: England's Guildford, Winchester -- 67k, 38k)
    "Q986007", "Q537323", "Q984613", "Q913499",   # (2026-12-06, user: England's Lowestoft, Loughborough, Kettering, Wellingborough -- 47-64k)
    "Q525508", "Q743521",   # (2026-12-06, user: England's Dewsbury, Scarborough -- 54k, 62k)
    "Q132931", "Q141666", "Q196845", "Q134693", "Q198163", "Q2029443", "Q184200",   # (2026-12-06, user: Russia's Buynaksk, Izberbash, Urus-Martan,
    # Gudermes, Shali, Sunzha, Prokhladny -- the North Caucasus, 51-64k)
    "Q132832", "Q105413", "Q196702", "Q195662", "Q16985", "Q16978", "Q15774", "Q196658",   # (2026-12-06, user: Russia's Budyonnovsk, Georgiyevsk, Tuapse,
    # Slavyansk-na-Kubani, Labinsk, Krymsk, Belorechensk, Tikhoretsk -- Stavropol and Krasnodar, 54-68k)
    "Q134699", "Q159081",   # (2026-12-06, user: Russia's Gukovo, Rostov oblast -- 65k; Mikhaylovka, Volgograd oblast -- 58k)
    "Q193333", "Q157622", "Q132698",   # (2026-12-06, user: Voronezh oblast's Rossosh, Liski, Borisoglebsk -- 52-60k)
    "Q177839", "Q198102", "Q157458", "Q155455", "Q15335",   # (2026-12-06, user: Russia's Pavlovo, Chistopol, Leninogorsk, Kotlas, Sosnovy Bor -- 58-67k)
    "Q155974", "Q196705", "Q104778", "Q104703", "Q155968", "Q194438", "Q158798", "Q196694", "Q196357", "Q175802", "Q198155",
    "Q189295", "Q175393", "Q193277", "Q104059", "Q143334", "Q154630",   # (2026-12-06, user: the Urals and Bashkortostan -- Kungur, Tuymazy, Beloretsk,
    # Belebey, Kumertau, Sibay, Meleuz, Troitsk (Chelyabinsk oblast), Snezhinsk, Ozyorsk, Shadrinsk, Serov, Novouralsk, Revda, Asbest, Ishim, Kogalym)
    "Q175576", "Q158405", "Q6494", "Q143274", "Q6025", "Q158751", "Q104717", "Q157482", "Q198824", "Q153663", "Q103620",   # (2026-12-06, user:
    # Siberia -- Nyagan, Megion, Salekhard, Iskitim, Gorno-Altaysk, Mezhdurechensk, Belovo, Leninsk-Kuznetsky, Yurga, Kiselyovsk, Anzhero-Sudzhensk)
    "Q178835", "Q7968", "Q172470", "Q7769", "Q104735", "Q196946", "Q196925", "Q158990", "Q157566", "Q104232", "Q144345", "Q126758",   # (2026-12-06, user:
    # Lebanon's Baalbek; Russia's Magadan, Neryungri, Birobidzhan, Belogorsk (Amur oblast), Ust-Ilimsk, Usolye-Sibirskoye, Minusinsk, Lesosibirsk,
    # Achinsk, Kansk, Chernogorsk)
    "Q153715", "Q103439", "Q103377", "Q198358", "Q191465", "Q198087", "Q164001", "Q157779", "Q177908", "Q102334", "Q196498",   # (2026-12-06, user:
    # Russia's Klintsy, Aleksin, Alexandrov, Shuya, Rzhev; round Moscow Chekhov, Naro-Fominsk, Lytkarino, Pavlovsky Posad, Dmitrov, Stupino -- 55-69k)
    "Q174665", "Q192269", "Q212561", "Q202351", "Q204850", "Q145292", "Q202362",   # (2026-12-06, user: Romania's county seats Alba Iulia, Vaslui, Călărași, Giurgiu, Deva, Zalău, Sfântu Gheorghe -- 55-65k)
    "Q810963", "Q323873", "Q1101382", "Q5724", "Q3088741", "Q508753",   # (2026-12-05: Sri Lanka's east coast, user: Batticaloa, Trincomalee, Kalmunai -- 91-99k; Anuradhapura, 63k; Puttalam, 45k; Ratnapura, 52k)
    "Q202158", "Q103717", "Q6157", "Q190583", "Q207891",   # (2026-12-01: Finland's Hämeenlinna, Rovaniemi, Seinäjoki, Mikkeli, Kokkola -- regional capitals of 48-69k)
    "Q26518", "Q26040", "Q26152", "Q26521", "Q26498", "Q26515",   # (2026-12-01: Sweden's Södertälje, Borås, Växjö, Halmstad, Eskilstuna, Östersund -- 44-70k)
    "Q26345", "Q200733",   # (2026-12-01: Sweden's Kalmar, Montenegro's Nikšić)
    "Q93347",   # (2026-12-01: Bosnia's Mostar)
    "Q13320", "Q33962",   # (2026-12-01: Liguria's Savona, Sanremo -- 55-61k)
    "Q6231", "Q40832",   # (2026-12-01: Lombardy's Cremona, Vigevano -- 58-60k)
    "Q50195", "Q52981",   # (2026-12-01: Emilia-Romagna's Imola, Faenza -- 59-70k)
    "Q13370",   # (2026-12-01: Tuscany's Massa -- 66k)
    "Q3437", "Q13142", "Q3476",   # (2026-12-01: Perugia, Umbria's capital; Fano; L'Aquila, Abruzzo's capital)
    "Q13395", "Q241717", "Q243172", "Q159605",   # (2026-12-01: Lazio's Viterbo, Anzio, Pomezia, Tivoli -- 54-67k)
    "Q3497",   # (2026-12-01: Campobasso, Molise's capital -- 47k)
    "Q13437",   # (2026-12-01: Benevento -- 60k)
    "Q19300", "Q19277",   # (2026-12-01: Apulia's Molfetta, Cerignola -- 57-60k)
    "Q13616", "Q3543", "Q53643", "Q6681", "Q13619",   # (2026-12-01: Basilicata's Matera and Potenza, its capital; Calabria's Lamezia Terme, Crotone, Cosenza -- 60-67k)
    "Q13630", "Q3040241", "Q13678", "node/67256910", "Q13680",   # (2026-12-01: Sardinia's Olbia; Sicily's Trapani, Agrigento, Vittoria -- no Wikidata item on its node --, Caltanissetta -- 55-65k)
    "Q130994", "Q132404", "Q5489", "Q71724", "Q165090", "Q184159", "Q172593", "Q8848",   # (2026-12-01: France's Colmar, Bourges, Troyes, Lorient, Chambéry, Niort, Montauban, Valence -- 58-68k)
    "Q24012545", "Q24014203",   # (2026-12-01: Spain's Lorca, Pontevedra -- 64k each)
    "Q488869", "Q13148", "Q210093",   # (2026-12-01: Andalusia's Benalmádena, La Línea de la Concepción, Motril)
    "Q494777", "Q47483", "Q15098", "Q11967", "Q12164", "Q31916306",   # (2026-12-01: Spain's Alcoy, Sagunto, Cuenca, Huesca, Ponferrada, Ferrol)
    "Q159457",   # (2026-12-01: Portugal's Faro)
    "Q485581", "Q117676",   # (2026-12-01: Portugal's Aveiro, Viseu)
    "Q208403",   # (2026-12-01: Greece's Komotini)
    "Q192980", "Q180176", "Q193409",   # (2026-12-02: Greece's regional seats Lamia, Kozani, Tripoli -- 31-52k)
    "Q131495", "Q205942",   # (2026-12-02: Şırnak, Yalova -- their provinces' seats)
    "Q209925", "Q127063", "Q211811", "Q75445",   # (2026-12-02: Çankırı, Kars, Burdur, Yozgat -- their provinces' seats)
    "Q206895", "Q1012862", "Q169974", "Q719537",   # (2026-12-02: Hakkâri, its province's seat; Tatvan, Akşehir, Mustafakemalpaşa -- user)
    "Q189502", "Q180131", "Q191871",   # (2026-12-02: Bulgaria's Vratsa, Gabrovo -- province seats of ~60k; Asenovgrad, 55k -- user)
    "Q129649", "Q80561", "Q206116",   # (2026-12-02: İzmit, Antakya -- OSM's "Kocaeli" and "Hatay" city nodes are the provinces', NOT_CITIES; Gebze)
    "Q175323",   # (2026-12-02: Adapazarı, Sakarya's seat -- OSM's "Sakarya" city node is the province's, NOT_CITIES)
    "Q641",   # (2026-12-01: Venice -- OSM's node counts the old city on its islands, 43,879; Veneto's capital)
    "Q208038", "Q192606", "Q190774", "Q201125", "Q206317", "Q201442", "Q211645", "Q208015",   # (2026-12-01: Serbia's Čačak, Leskovac, Smederevo, Zrenjanin, Kraljevo, Kruševac, Vranje, Valjevo -- 51-70k)
    "Q181276", "Q187821", "Q178878", "Q60037", "Q167109",   # (2026-12-01: Hungary's county seats Szolnok, Tatabánya, Békéscsaba, Zalaegerszeg, Eger -- 49-66k)
    "Q52845", "Q158004", "Q378821", "Q236083", "Q106268", "Q51432", "Q730929", "Q66013", "Q52892",   # (2026-12-01: Poland's Konin, Piotrków Trybunalski, Inowrocław, Suwałki, Stargard, Gniezno, Ostrowiec Świętokrzyski, Głogów, Leszno,
    "Q393171", "Q145972", "Q215633", "Q61480", "Q234184", "Q157994", "Q658861", "Q208473", "Q751140",   #  Żory, Zamość, Łomża, Ełk, Chełm, Tomaszów Mazowiecki, Mielec, Przemyśl, Stalowa Wola -- 57-70k)
    "Q488987", "Q812715", "Q1983850", "Q115864157",   # (2026-11-30: Türkmenbaşy, Baýramaly, Tejen, Arkadag)
    "Q8066566", "Q609649", "Q486195", "Q422197",   # (2026-11-30: Zarafshon, Guliston, Khiva, Kattakurgan)
    "Q936510", "Q891949",   # (2026-11-30: Istaravshan; Nurafshon, Tashkent Region's capital)
    "Q174224",   # (2026-11-30: Wilmington, Delaware)
    "Q740832", "Q1816833",   # (2026-11-30: Jezkazgan, Ulytau's capital; Qonaev, Almaty Region's)
    "Q40811",   # (2026-11-30: Sukhumi)
    "Q3933", "Q4062", "Q3951", "Q4044", "Q4051", "Q4019",   # (2026-11-30: Celle, Hamelin, Aalen, Offenburg, Friedrichshafen, Sindelfingen)
    "Q1355944", "Q933866", "Q997593", "Q174123", "Q283300", "Q1027734", "Q934465", "Q197378", "Q1376419",   # (2026-11-29: Wanyuan, Sichuan; Shangri-La, Yunnan; Wanning, Dongfang -- Hainan; Lipu, Pingxiang -- Guangxi; Nanxiong, Guangdong; Zhangping, Fujian; Jinggangshan, Jiangxi -- the revolution's base, 1927)
               "Q3952", "Q4077", "Q4178", "Q3994", "Q3942", "Q4007", "Q4126",   # (2026-11-29: Plauen, Görlitz, Wetzlar, Kempten, Aschaffenburg, Rosenheim, Schweinfurt -- German towns of 52-72,000)
               "Q3955", "node/240061254", "Q4024", "Q4098", "Q4065", "Q3958",   # (2026-11-30: Weimar, Dessau-Roßlau, Frankfurt (Oder), Greifswald, Stralsund, Neubrandenburg -- East German towns of 56-75,000)
               "Q988", "Q6903267", "Q9799", "Q3322237", "Q52101", "Q211037", "Q173219", "Q189692", "Q108223", "Q8082545", "Q230104", "Q234783", "Q175459", "Q228811", "Q1023712",   # (2026-11-28: Almelo, Roosendaal, Heerlen, Venlo, Middelburg (Zeeland's capital); Roeselare, Tournai, Genk; Belize City (64,000, its biggest); Shirvan, Nakhchivan, Shaki, Yevlakh, Lankaran (Azerbaijan); San Fernando (Trinidad) -- OSM counts their towns, 64-69,000; their municipalities CITY_POPULATION)
               "Q3370", "Q4656", "Q27001", "Q26175", "Q145002", "Q26393", "Q200133", "Q1915327", "Q384544", "Q183111", "Q13375", "node/240088844",
               "Q167895", "Q206957", "Q210470", "Q210296", "Q188731", "Q182299", "Q207467", "Q190847",
               "node/688986898", "node/626639326", "node/29215168", "node/252217933",
               "Q4190", "Q4045", "Q33581", "Q2751", "Q155993", "Q483522", "Q178582", "Q82500", "Q29303", "Q6454", "Q157032", "Q9125", "Q7024", "Q133315", "Q183551", "Q179815", "Q209055", "Q776662", "Q204720", "Q549761", "Q180918", "Q5420", "Q3617", "Q4686", "Q205905", "Q27168", "Q190235", "Q27119", "Q27116", "Q102158", "Q194452", "Q230628", "Q235571", "Q1722", "Q542678", "Q225376", "Q737270", "Q2320876", "Q27176", "Q27274", "Q7672929", "Q276747", "Q1683958", "Q867586"}   # (2026-11-28: Mafraq, 60,000, Madaba, 65,000, As-Salt, 89,000 -- Jordan; Dubrovnik, 42,000; Rustaq, 56,000, Ibri, 98,000, Sur, 120,000 -- Oman; Seiyun, Yemen, 120,000; Al-Baha, 95,000, Rabigh, 92,000, Tabarjal, 49,000 -- Saudi Arabia) (2026-11-27: Erdenet, 87,000, Darkhan, 75,000 -- Mongolia; Karakol, Kyrgyzstan, 84,000; Narva, 53,000; Randers, Horsens, Kolding, Vejle, 59-63,000; Lancaster, 46,000; Varaždin, 36,000; Karlovac, 42,000; Slavonski Brod, 45,000; Paphos; Canterbury, 43,000; Durham, 42,000; Hereford, 59,000; Warwick, 31,000; Torquay, 65,000; Paignton, 50,000; Calais, 67,000; Prilep, 63,000; Lugano, 67,000; Limerick, 58,000; Waterford, 60,000; Sloviansk, 40,000 by OSM now, 106,000 before the war; Siena, 54,000; Kladno, 67,000; Villach, Wels, St. Pölten -- Lower Austria's capital --, 60,000 each) (2026-11-26: Fujairah, OSM's 94,000 -- an emirate's capital; Zamora, Ávila, Segovia, Mérida -- Spanish provincial and regional capitals of 50-60,000, by OSM node: Zamora's and Ávila's items there are their towns'; Passau, 54,000)   # (2026-11-09: Kalamata, Serres, Katerini, Xanthi, Rhodes, Chania, Trikala, Alexandroupolis -- Greek cities of 45-62,000 wanted on the map)   # (under the floor, wanted all the same, by Wikidata item -- or by OSM node, where the node names none: Zadar, Pula, Martin, Trnava, Trenčín, Poprad, Chalcis, Nizwa, Karlovy Vary, Jihlava, Pisa, Fulda)
MONUMENT_NAMES = {"Q3491338": "Bohemian Switzerland National Park"}   # (the English name wanted, over Wikidata's label: České Švýcarsko)
CITY_ALIAS = {"Q1001036": "Erlianhaote", "Q10565907": "Korgas", "Q2427450": "Talesh", "Q720750": "Khomein", "Q572366": "Sverdlovsk", "Q955359": "Svetlogorsk", "Q200905": "Zhodino", "Q909612": "Rechitsa", "Q4702167": "Hofuf", "Q487689": "Jalal-Abad", "Q2773": "Braunschweig", "Q4062": "Hameln", "Q1822804": "Al-Thawrah", "Q75621": "Salamiyya"}   # (2026-11-28) other names a city goes by, written after a slash in data/map/cities.csv ("Al Ahsa/Hofuf"): in its tooltip, matched by search and the games
CITY_ITEM = {"node/10136749369": "Q224908",   # (2026-12-13, user: North Korea's Chollima -- Chollima-guyok, a ward of Nampho; its node names no item)
    "node/290392914": "Q4726830", "node/4089248793": "Q3696284", "node/89383797": "Q3250492", "node/4307674400": "Q3321393", "node/1932752713": "Q61072313", "node/2992443535": "Q2580372", "node/895554359": "Q3694562", "node/290394056": "Q86001810", "node/89420944": "Q5519605", "node/2980368195": "Q3243495", "node/2487039858": "Q13641386", "node/8488590709": "Q2579936", "node/3105923429": "Q7399661", "node/2756053459": "Q13139064", "node/89460058": "Q7876431", "node/2517865351": "Q21854871", "node/1932752691": "Q28105395",   # (2026-12-10, user: Pakistan's 50 more -- their nodes untagged or tagged otherwise: Sahiwal's with the tehsil)
    "node/2992365369": "Q2580112", "node/867737724": "Q130329704", "node/251156411": "Q3695300", "node/282302998": "Q3776565", "node/89437566": "Q33687", "node/3962599957": "Q7798734", "node/89404097": "Q64181", "node/279654090": "Q6138129", "node/8660800791": "Q141592159", "node/66319295": "Q5555250", "node/3315115680": "Q56304924", "node/2936255027": "Q250478", "node/2571130930": "Q268353", "node/2771687204": "Q7124531", "node/256824759": "Q4460662", "node/2907888325": "Q7267726",   # (2026-12-10, user: Pakistan's 42 -- their nodes untagged or tagged otherwise)
    "node/3070502506": "Q3634988", "node/251316988": "Q7187342", "node/3467286705": "Q3695618", "node/2421644170": "Q4518335", "node/271909324": "Q2449537", "node/603555700": "Q99735485", "node/282300023": "Q3243452", "node/8455746340": "Q1251249", "node/253185684": "Q2580069", "node/9325952207": "Q5445217", "node/1129900561": "Q1247205", "node/163298513": "Q12164", "node/11092959754": "Q488869", "node/240126519": "Q3994", "node/240047795": "Q3942", "node/246974873": "Q4178", "node/572557865": "Q173545"}   # (2026-11-29) the Wikidata item a node should name: Kempten's and Aschaffenburg's name their inner towns' items, Wetzlar's none (its population then Wikidata's); 2026-12-01: Arroyo de la Miel-Benalmádena Costa's node is Benalmádena's, Ponferrada's its municipality's (63,186; the town item 38,961)
CITY_NAMES = {"Q680842": "Yilan", "node/60655645": "Magong",   # (2026-12-15, user: OSM's Yilan City, Magong City)
    "Q1972757": "Ocumare del Tuy",   # (2026-12-16, user: OSM's English name is its neighbour's, Santa Teresa del Tuy)
    "Q1001036": "Erenhot",   # (2026-12-15, user: OSM's English name is the pinyin, Erlianhaote)
    "Q10280269": "Fatehpur", "Q61072313": "Mehar", "Q580533": "Gwadar", "Q6540185": "Liaqatpur", "Q71037": "Hasan Abdal", "Q6076674": "Pir Jo Goth", "Q4494956": "Khalabat",   # (2026-12-10, user: OSM's Mehar Taluka, Gwādar, Liaquatpur, Pir jo Goth, Fateh Pur, Khalabat Township; Hasan Abdal's name begins with a mark)
    "Q532244": "Uch", "Q6138129": "Takht-i-Bahi", "Q1069835": "Chenab Nagar", "Q268353": "Alipur Chatha", "Q3249151": "Bahrain",   # (2026-12-10, user: OSM's Uch Sharif, Takht Bhai, Rabwah, Ali Pur Chatha, Behrain)
    "Q238217": "Daraa", "Q175923": "Jableh",   # (2026-12-07: OSM's Dar'a, Jable)
    "Q1014375": "Khulm", "Q1247205": "Khan Abad",
    "Q1250229": "Chishtian", "Q5445217": "Ferozewala",
    "Q3695697": "Lala Musa", "Q2985681": "Dipalpur",
    "Q3243471": "Taunsa",   # (2026-12-10, user: OSM's Taunsa Sharif)   # (2026-12-10, user: OSM's Lalamusa, Depalpur)   # (2026-12-10, user: OSM's Chishtian Sharif)   # (2026-12-10, user: Wikidata's Kholm; Khan Abad's OSM node has only Pashto names)
    "Q2427450": "Hashtpar", "Q719776": "Omidiyeh", "Q2438632": "Bumahen", "node/4441227123": "Zarrin Shahr", "Q720750": "Khomeyn",   # (2026-12-09, user's spellings: OSM's Talesh, Omidieh, Bumehen, Zarrinshahr, Khomein; Bandar Kangan added then dropped, 2026-12-10: too small)
    "Q3160754": "Jalawla", "Q25630332": "Said Sadiq", "Q4165411": "Suq al-Shuyukh", "Q1023334": "Tuz Khurmatu", "Q4523051": "Al-Shirqat",
    "Q2350519": "Al-Hay", "node/2487995243": "Al-Aziziyah", "node/2093693402": "Al-Iskandariya", "node/2482665099": "Al-Nasr",   # (2026-12-07: OSM's Gulala, Saidsadiq,
    # Suq al Shyukh, Tuz Khormato, Sharqat, Al Hai, Al ‘Azīzīyah...)
              "Q196705": "Tuymazy", "Q104703": "Belebey", "Q15335": "Sosnovy Bor", "Q128147": "Kingston upon Hull", "Q201243": "Slutsk", "Q2176882": "Yüksekova", "Q719537": "Mustafakemalpaşa",   # (2026-12-02: not "... district", user)
    "Q6817536": "Muğla",   # (2026-12-02: the map's row is Menteşe, its central district -- the city of Muğla)
              "Q293927": "Ödemiş",   # (2026-12-02: the town, not "Ödemiş district")
              "Q31925679": "Valladolid", "Q494777": "Alcoy", "Q47483": "Sagunto", "Q488869": "Benalmádena", "Q24014203": "Pontevedra", "Q13630": "Olbia", "Q161595": "Mysłowice", "Q61480": "Ełk", "Q487070": "Dessau-Roßlau", "Q4062": "Hamelin", "Q986429": "Olmaliq", "Q8066566": "Zarafshon", "Q609649": "Guliston", "Q486195": "Khiva", "Q422197": "Kattakurgan", "Q891949": "Nurafshon", "Q740832": "Jezkazgan", "Q1816833": "Qonaev", "Q40811": "Sukhumi", "Q234783": "Shaki", "Q31026": "Yaren", "Q276747": "Mafraq", "Q867586": "As-Salt", "Q466216": "Taiz", "Q182640": "Taif", "Q27430": "Jubail", "Q626199": "Arar", "Q27359": "Majmaah", "Q27176": "Al-Baha", "Q2320876": "Seiyun", "Q542678": "Rustaq", "Q7672929": "Tabarjal", "Q135617761": "Kolar", "Q956371": "Mirzapur", "Q16121944": "Jebrat El Sheikh", "Q740687": "Guéckédou", "Q16251875": "Mardin", "Q107658630": "Zamora", "Q55695431": "Ávila", "Q200133": "Chalcis", "Q466027": "Yanbu"}   # (the English name wanted, over OSM's and Wikidata's: Chalkida; OSM's `Yanbu`` with a stray backtick)
MIN_POP_BY = {"Europe": 70_000}   # ...or this many in these continents (by the city's state's continent, else its country's)
MIN_VISITORS = 100_000
POP_STEP = 5_000
URBAN_FACTOR = 3        # a place's urban population counts when it is at most this many times its municipal one
URBAN_FACTOR_BIG = (200_000, 6)   # ...or this many, for a place of so many people or more (Paris: 2.0 million in the city, 11 in its urban area)
METRO_FACTOR = (3, 7)   # where no urban figure is given, the METRO one (population_metro) counts when at most so many times the
                        # municipal one -- the second for a place of URBAN_FACTOR_BIG[0] or more (Lisbon: 550,000 in the city,
                        # 3.35 million in its metro area; 2026-11-26) -- not in URBAN_FACTOR_BIG_NOT's countries either
METRO_KM = 60          # ...and only for a region's main city: none bigger within so many km
URBAN_FACTOR_BIG_NOT = {"CN", "TW"}   # ...but not in these countries (a county-level city's "urban" is nearly its whole county; Taoyuan's, Taipei's)
# CHINA'S CITIES (2026-11-25): OSM's and Wikidata's count for a prefecture-level city is its whole prefecture -- its
# counties and their villages too (Zhoukou 9.0 million, its city 1.6) -- and a county-level city's is its county. So
# a city of these countries shows the larger of Wikipedia's urban figure and its municipal districts' together
# (Wikidata: its P150 parts whose class is "Municipal district", each by its latest count), never more than the
# whole -- the larger of that total and every district's -- (Guangzhou's urban area, 27 million, runs on into Foshan:
# its 19); one with neither keeps the total (a county-level city: its seat and townships). The province-level
# municipalities (Beijing, Shanghai, Tianjin, Chongqing) are not cut: their districts reach far into the country.
CITY_PROPER_BY_DISTRICTS = {"CN"}
CITY_PROPER_NOT = {"Q956", "Q8686", "Q11736", "Q11725"}
# TURKEY'S CITIES (2026-11-26): OSM's count for a province's main city is often its whole province -- a metropolitan
# municipality's (Bursa 3.2 million, its city 2.0), or the province's own (Sivas 620,000, its city 370,000) -- and its
# central districts are mapped as cities of their own (Osmangazi, Yıldırım, Nilüfer). So a city of these countries
# whose count is PROVINCE_SHARE of its state's or more shows the largest of: Wikipedia's urban figure (Şanlıurfa's is
# old), its places within PARTS_KM x sqrt(its count in millions), at least PARTS_KM, together (Ankara's reach 36 km:
# Sincan), and its article's population_total -- the first and last only when under PROPER_UNDER of the count (Erzurum's "urban" is its province's;
# Sivas's, Afyonkarahisar's total is the city's), and never more than it. The places within are dropped: they are its
# districts. (proper_by_parts)
CITY_PROPER_BY_PARTS = {"TR"}
PROVINCE_SHARE = 0.6
PARTS_KM = 15
PROPER_UNDER = 0.95
# A METRO FIGURE OVER A BORDER (2026-11-26): Ciudad Juárez's (with El Paso), Matamoros's (with Brownsville), Nuevo
# Laredo's (with Laredo) -- the city keeps its own. (The US side's urban figures are the Census's: one side only.)
METRO_NOT = {"Q26590", "Q738353", "Q328846",
             "Q200589"}   # (2026-12-13, user: Utsunomiya -- its metro figure, 1.1 million, is the region's; the city keeps its own, 519,000)
# OSM places that are no towns, without a Wikidata item (hidden till 2026-11-26 by a filter's slip, view.js): a node named
# CAPITAL RIFT on Bouvet Island, Chinese development zones, Indian villages with a district's count
NOT_CITIES = {"node/427554448", "node/678337697", "node/13695462013", "node/6071918568",   # (2026-12-15, user: Nirgi, Jiagedaqi, Zhaozhou County; Dongshan -- a district of Hegang, taken for the city)
    "node/4881465630", "node/5110427825", "node/2289219894", "node/5110371378", "node/244075714", "node/2288701952", "node/2289263602", "node/244080538", "node/2199770184", "node/3303910347", "node/5110354041",   # (2026-12-15, user: Inner Mongolia's banners -- Dalad, Ongniud, Aohan, Tumed Right Banner, Alxa Left Banner, Ar Horqin Banner, Bairin Left Banner, Hangjinhou, Jarud, Naiman Banner, Urad Front Banner: not wanted)
    "node/2952157008",   # (2026-12-15, user: Shaanxi's Caijiapo -- a town, not wanted)
    "node/3409842155",   # (2026-12-15, user: Gansu's Liulin -- a township; its OSM count, 100,000, is not its own)
    "node/1108891177", "node/820110092", "node/1012320253", "node/551363275", "node/343731139", "node/264045740", "node/1946483224", "node/2097342990", "node/264047428", "node/256631749", "node/3706928752",   # (2026-12-13, user: Tochigi, Kazo, Sakaide; Izumisano, node/551363275; North Korea's Sukchon-up, Ongjin-eup, Pukchang-up, Musan-eup, Pyeongsan-eup, Gyeongseong-eup, Unjeon-eup -- not wanted)
    "node/1141791875", "node/918147526",   # (2026-12-12, user: Zambia's Mumbwa and Serenje -- small towns, OSM's counts their districts')
    "node/253748822",   # (2026-12-10: OSM's untagged "Joharabad" -- Jauharabad's second node, EXTRA_PLACES has it)
    "node/2091003080", "node/4029819717", "node/2676932805",   # (2026-12-10, user: Pakistan's Naushehra -- Punjab's, not Nowshera --, Skardu, Dadyal)
    "node/2674313017",   # (2026-12-10, user: Forward Kahuta, Azad Kashmir -- its tehsil's count; Kahuta by Rawalpindi instead)
    "node/1938752882", "node/5531917208", "node/1029602169", "node/6453095507", "node/2479350717", "node/279777458",   # (2026-12-10, user: Pakistan's Surab, Bhimber, Bhawana, Allai, Islamkot, Mastuj -- small towns with their tehsils' counts)
    "node/312726837", "node/2388513950", "node/318097349",   # (2026-12-10, user: Afghanistan's Balkh, Pul-i-Alam, Sar-e Pol)
    "node/10060610996", "node/246215983", "node/246987846",   # (2026-11-30: Uzbekistan's Pskent, Quva, Asaka)
    "node/2421209186", "node/836434376",   # (2026-12-09, user: Iran's Rudsar, Amiriyeh -- counties' figures, 140k and 190k)
    "node/2487918582", "node/348089814", "node/4389450002", "node/9641985372", "node/2488475713", "node/2486329955", "node/1418004700",   # (2026-12-07,
    # user: Iraq's Abu al-Khaseeb, Kufa, Al-Midaina, Al-Faw, Yathrib, Jurf al-Sakhar, Bardarash)
    "node/573517691", "node/567044303",   # (2026-12-07, user: Syria's Jaramana, Duma -- by Damascus)
    "node/20960034",   # (2026-12-06, user: South Shields)
    "node/1036673662",   # (2026-12-08, user: San Cristóbal de La Laguna -- under Santa Cruz de Tenerife)
    "node/191870333",   # (2026-12-06, user: Kopeysk, by Chelyabinsk)
    "node/5522106653", "node/258842202",   # (2026-12-06, user: Lebanon's Joub Jannine, Jounieh)
    "node/3673183717", "node/2135849341",   # (2026-12-06, user: Ukraine's Brovary -- by Kyiv --, Rovenky)
    "node/3275779630", "node/9649624598", "node/634253347", "node/633759246", "node/1135433343", "node/1877296501", "node/247220841",   # (2026-12-05, user: Sri Jayewardenepura Kotte, part of Colombo; Hikkaduwa, a resort town with its division's count; Kilinochchi, Mullaitivu, Moneragala, Ampara, Hambantota -- their districts' counts)
    "node/31264129", "node/33767375", "node/25963545", "node/30871749",   # (2026-12-01: Oslo's Sandvika and Asker, Helsinki's Espoo and Vantaa -- its suburbs)
    "node/62517071",   # (2026-12-01: Busto Arsizio, among Milan's northern towns)
    "node/8647442778", "node/4784580877",   # (2026-12-02: Turkey's Silivri and Kapaklı -- district-sized towns)
    "node/11212606075", "node/12110587584",   # (2026-12-02: "Kocaeli", "Hatay" -- the provinces' items and counts; the cities are İzmit and Antakya)
    "node/212661866", "node/130177715", "node/3583978567",   # (2026-12-02: Alaşehir, Suruç, Akçakale -- district counts)
    "node/28967289", "node/203340671", "node/27013442", "node/212899700", "node/130193871", "node/158753769", "node/8097170572",   # (2026-12-02: Marmaris, Serik, Fatsa, Torbalı, Midyat, Samandağ, Defne (Kırıkhan back, user))
    "node/778990623", "node/32998738",   # (2026-12-02: Çubuk, Milas)
    "node/893918781",   # (2026-12-02: Turkey's Edremit, a district count -- Mustafakemalpaşa back, user)
    "node/251435023", "node/251431533", "node/251430615", "node/8250973367",   # (2026-12-02: Körfez, Gölcük, Derince, Kartepe -- İzmit's districts, came with it; user)
    "node/158685518", "node/258376969",   # (2026-12-02: Silifke, Erdemli -- user)
    "node/11212641962",   # (2026-12-02: "Sakarya" -- tagged with the province (Q83069) and its 1.1M; the city is Adapazarı, node/25869708)
    "node/68580454", "node/68580893", "node/68581163", "node/68581423",   # (2026-12-01: Naples's Casoria, Pozzuoli, Giugliano in Campania, Torre del Greco)
    "node/26692357",   # (2026-12-01: Boulogne-sur-Mer)
    "node/10837737854",   # (2026-12-01: Albania's Korçë)
    "node/158223559",   # (2026-12-01: Columbia, Maryland -- a planned community between Baltimore and Washington)
    "node/240054393", "node/1583777951", "node/1918903451",   # (2026-11-30: Marl, Dorsten, Velbert)
    "node/258398514", "node/21452708", "node/1587464574", "node/60573962", "node/228821181",   # (2026-11-30: the Ruhr's Witten, Lünen, Gladbeck, Castrop-Rauxel, and Viersen -- towns among bigger ones)
    "node/244080654", "node/4793209056", "node/3424558254",   # (2026-11-29: Sichuan's Huili, Jintang, Pengzhou)
              "node/240052046", "node/27453538",   # (2026-11-30: Bad Bramstedt -- OSM's count of 154,390 for a town of 15,000 -- and Norderstedt, Hamburg's suburb)
              "node/7001646422", "node/469625132", "node/244079172", "node/469624519", "node/469623089", "node/305914818", "node/7027757479", "node/6846531757",   # (2026-11-29: Yunnan's towns Zaxi, Jiangna, Xinhua, Yilong, Liancheng, Aihua, Shishan, Jinniu)
              "node/4531885134", "node/4531936663", "node/4531946568", "node/4531910028",   # (2026-11-29: Hainan's towns Wancheng, Basuo -- Wanning's and Dongfang's seats, those cities over them --, Lincheng, Lingao's, Jinjiang, Chengmai's)
              "node/5548205250", "node/4565466967",   # (2026-11-29: Liuzhite, Liupanshui's special district; Jingxi, Guangxi)
              "node/3116165183", "node/2512839992", "node/621912245", "node/8375462729",   # (2026-11-29: Yuanzhou, Shijiao, Longxian, Shiwan -- Guangdong's towns)
              "node/2445434507", "node/3771328057", "node/3728601227", "node/1675935515", "node/3849103304", "node/4866256364",   # (2026-11-29: Xiangtang, a town of Nanchang County; Wuwei, Guangde, Ningguo, Qianshan -- Anhui's county-level cities, not wanted -- and Wucheng, Wuwei's seat, its town)
              "node/295933353", "node/14205452481", "node/6951193885", "node/6558055831", "node/7880514500", "node/13523413013", "node/367674569",
              "node/10154769796", "node/5724142117", "node/132021012", "node/132021927", "node/4476611340", "node/26487735", "node/2155586788", "node/52245055", "node/2703828268", "node/244082126", "node/244081322", "node/244082146",
              "node/694036638", "node/244082158", "node/244080913", "node/244081092", "node/244082099", "node/3900049026", "node/244082032",
              "node/244080531", "node/622384940", "node/244075832", "node/5099912772",
              "node/855287547", "node/244077400",
              "node/10748339643", "node/5080659452", "node/244081367", "node/6546353838",
              "node/4960798741", "node/244077026"}   # (2026-11-28: Jiashan, Changxing; Zhenjiang New Area beside Zhenjiang, Shuyang, Pei Xian; Beibei, a district of Chongqing; Nagqu; Changsha County beside Changsha)   # (2026-11-28: Tiantai, Xianju, Ninghai, Xiangshan, Qingtian, Wuyi (Zhejiang), Kaihua, Longyou, Xinchang, Chun'an, Tonglu, Haiyan, Deqing, Anji, Pujiang -- county seats with their counties' counts)   # (2026-11-27: Wexford, its county's 160,000 for a town of 21,000; one place twice: a second Tenth of Ramadan, Guéckédou, Takoradi and Sekondi beside Sekondi-Takoradi, Süleymanpaşa on Tekirdağ, the Mardin node carrying the province's item on Artuklu, Kemaman district on Chukai)
# GREATER AREAS (2026-11-26): where a city's figure is its whole conurbation's, the municipalities that conurbation
# is made of are not cities of their own on the map (Guarulhos, Osasco by São Paulo; Quezon City by Manila). By the
# city's Wikidata item: (its English Wikipedia article on the area, the sections of it that list the members -- None:
# the whole page --, the area's population). A member is a place the sections link to, or one lying in such (P131:
# Buenos Aires's localities in its partidos, Tehran's cities in its counties), within GREATER_KM. A capital among them
# stays (Karaj, Alborz's), with the members in its state when that is not the core's (Fardis), and their counts come
# off the area's. Places further out stay as they were (São José dos Campos, Santos; Pretoria by Johannesburg; Toluca;
# Sete Lagoas, in Belo Horizonte's metropolitan belt). The area's other members are on the map no more.
GREATER = {
    "Q174": ("Greater São Paulo", ["Municipalities in RMSP"], 21_555_260),          # (metro, the article's infobox)
    "Q8678": ("Greater Rio de Janeiro", ["Municipalities"], 12_022_050),            # (2022)
    "Q1486": ("Greater Buenos Aires", ["List of partidos", "List of cities"], 13_985_794),   # (the city and the 24 partidos, 2022)
    "Q1489": ("Greater Mexico City", ["Mexico City", "Hidalgo", "State of Mexico"], 21_436_911),   # (2020)
    "Q65": ("Greater Los Angeles", ["Cities in Los Angeles County", "Cities in Orange County", "Cities in Riverside County",
                                    "Cities and towns in San Bernardino County", "Cities in Ventura County"], 18_316_743),   # (the CSA, 2023)
    "Q1461": ("Metro Manila", ["Local Government Units"], 14_001_751),            # (Wikidata, 2024)
    "Q42800": ("Greater Belo Horizonte", ["Cities"], 6_006_887),                   # (2020; not its metropolitan belt)
    "Q34647": ("Template:Greater Johannesburg", None, 9_167_045),                   # (Johannesburg, Ekurhuleni and the West Rand, 2016)
    "Q3616": ("Greater Tehran", None, 15_000_000),                                  # (metro, the article's infobox)
}
GREATER_KM = 150
GREATER_KEPT = {"Q3616": {"Q518985", "Q862519", "Q7135454", "Q2629400", "Q2438632"}}   # (2026-12-09, user: members kept as cities of their own, their people off the area's figure -- Tehran's Varamin, Eslamshahr, Parand, Pardis, Bumahen)
# ...and where no article lists the members, every place within so many km, but these (2026-11-26: Tokyo's urban
# figure, 39 million, is the whole Kantō conurbation; Kawasaki, Sagamihara, Saitama, Yokohama and Chiba stay, their
# counts off its, and the rest within 50 km go -- Kawaguchi, Funabashi, Hachiōji, Fujisawa; Tsukuba, Hiratsuka stay)
# Madrid's urban figure, 6.2 million, is its whole urban area: the places within 35 km go, all of them -- Móstoles,
# Alcalá de Henares, Leganés, Getafe; Guadalajara stays)
# Barcelona's, 4.8 million, likewise: within 30 km all go but Terrassa, Sabadell and Mataró, their counts off it
# (2026-12-01) -- L'Hospitalet, Badalona, Cornellà; Vilanova i la Geltrú and Manresa stay)
# Seoul's metro figure, 26 million, is the Capital Area's: within 50 km all go but Incheon and Suwon, the two state
# capitals, their counts off it -- Goyang, Seongnam, Bucheon, Yongin; Pyeongtaek and Icheon stay. Jakarta's, 42
# million, is Jabodetabek's: within 65 km all go -- Bekasi, Tangerang, Depok, Bogor and Bogor Regency's districts;
# Rangkasbitung stays. Bangkok's, 17 million, is its metropolitan region's: Nonthaburi goes. Phoenix's urban area, 4.0
# million: within 55 km all go -- Mesa, Chandler, Scottsdale, Gilbert. Dallas's, 6.0 million, is Dallas-Fort Worth's:
# within 55 km all go but Fort Worth, its count off it -- Arlington, Plano, Irving, Frisco; Denton stays. Each the
# same, its figure kept: Monterrey (5.3 million, metro: Guadalupe, Apodaca, San Nicolás; Ramos Arizpe stays),
# Salvador (3.5: Camaçari, Lauro de Freitas), Recife (4.3, its metropolitan region: Jaboatão, Olinda, Paulista,
# Ipojuca; Vitória de Santo Antão stays), Asunción (2.5: San Lorenzo, Luque, Capiatá), Paris (11, its unité urbaine:
# Boulogne-Billancourt, Saint-Denis, Argenteuil, Versailles), Brussels (the Region's 1.25: its communes, Anderlecht,
# Schaerbeek; Leuven, Mechelen stay), Stockholm (1.6: Solna, Nacka, Huddinge), Moscow (19: Podolsk, Mytishchi,
# Zelenograd, Korolyov; Ramenskoye, Elektrostal stay), Porto Alegre (4.2, metro: Canoas, Gravataí, Novo Hamburgo),
# Toronto (5.6, urban: Mississauga, Brampton, Markham, Vaughan; Oshawa, Burlington, Hamilton stay), Mumbai (18,
# metro: Thane, Navi Mumbai, Kalyan-Dombivli, Vasai-Virar), San Francisco (4.6, metro: Oakland, Berkeley, Hayward,
# Fremont; San Jose, Sunnyvale stay). A third number is the area's figure, where the city's is its own: Kolkata (OSM's
# 4.5 million, the municipal corporation; the urban agglomeration's 14.1, 2011 census: Howrah, Bhatpara, Barasat,
# Kalyani), Manila (Metro Manila's 14; Greater Manila's 26.7, the Metro Manila article's metro figure: Antipolo,
# Bacoor, Dasmariñas, San Jose del Monte, Imus, Malolos -- three provincial capitals among them). Las Vegas (2.2,
# urban: Henderson, North Las Vegas, Paradise), Denver (2.7, urban: Aurora, Lakewood; Boulder stays), Seattle (3.5,
# the Seattle-Tacoma urban area: Bellevue, Kent, Renton; Tacoma and Everett stay, their counts off it), Vancouver
# (2.6, Metro Vancouver: Surrey, Burnaby, Richmond, Langley; Abbotsford stays).)
# (2026-12-06, user: Moscow's satellite cities on the map after all, their counts off its 19 million -- Podolsk, Domodedovo,
# Zhukovsky, Korolyov, Pushkino, Mytishchi, Lobnya, Lytkarino, Shchyolkovo, Lyubertsy, Khimki)
SEOUL_KEPT = {"Q20934", "Q20714",   # (Incheon, Suwon -- the state capitals)
    "Q42061", "Q18459", "Q42099", "Q42108", "Q42117", "Q42120", "Q42160", "Q42153", "Q42135", "Q42080", "Q42113", "Q42069", "Q42066", "Q42075", "Q42084", "Q42092"}
    # (2026-12-13, user: Seoul's satellite cities on the map, their counts off the Capital Area's -- Goyang, Yongin, Bucheon, Seongnam, Ansan,
    #  Anyang, Hwaseong, Paju, Uijeongbu, Gimpo, Siheung, Gwangju (Gyeonggi's), Gwangmyeong, Gunpo, Namyangju, and Dongducheon; the
    #  conurbation {Greater Seoul} in data/map/cities.more.csv)
MOSCOW_KEPT = {"Q19520", "Q135410", "Q136435", "Q155309", "Q184322", "Q23185", "Q157666", "Q157779", "Q198369", "Q141358", "Q197582"}
GREATER_ROUND = {"Q1490": (50, {"Q164234", "Q209779", "Q134635", "Q38283", "Q170616", "Q271417", "Q208863", "Q387136", "Q498011", "Q200267", "Q328651", "Q163888", "Q386697", "Q389711", "Q376023", "Q734442", "Q207881", "Q497952", "Q319740", "Q165857", "Q319743", "Q209785", "Q200578", "Q320943"}),   # (2026-12-13, user: + Yachiyo, Ageo, Yamato, Atsugi, Kasukabe, Sōka, Ichihara, Koshigaya, Kawagoe, Tokorozawa, Kashiwa, Ichikawa, Yokosuka, Matsudo; 2026-12-13, user: + Funabashi, Hachiōji, Kawaguchi kept; + Sakura, Kamakura)
                 "Q2807": (35, set()), "Q1492": (30, {"Q13939", "Q12258", "Q11492"}),
                 "Q8684": (50, SEOUL_KEPT), "Q3630": (65, set()), "Q1861": (30, set()),
                 "Q16556": (55, set()), "Q16557": (55, {"Q16558"}),
                 "Q81033": (35, set()), "Q36947": (40, set()), "Q48344": (43, set()), "Q2933": (25, set()),
                 "Q90": (30, set()), "Q239": (10, set()), "Q1754": (20, set()), "Q649": (40, MOSCOW_KEPT),
                 "Q40269": (40, set()), "Q172": (40, set()), "Q1348": (46, set(), 14_112_536), "Q1156": (42, set()),
                 "Q1461": (42, set(), 26_700_000), "Q62": (46, set()),
                 "Q23768": (25, set()), "Q16554": (25, set()), "Q5083": (45, {"Q199797", "Q392599"}), "Q24639": (40, set()),
                 # (2026-11-26, the worldwide pass: every city of a million whose figure is its urban area or metro, and the
                 #  places of its country around it that figure covers; a state's capital, a famous or a big city of its own
                 #  kept, its count off the area's -- Kobe, Kyoto's Nara, Giza, Newark, Delft, Bonn, Shah Alam)
                 "Q35765": (30, {"Q193428", "Q48320", "Q169134", "Q243853", "Q213318", "Q328610", "Q609350", "Q696412", "Q326956", "Q335444", "Q740456", "Q823967", "Q389633", "Q502403", "Q490872", "Q653510", "Q335423", "Q467479", "Q270912", "Q243863"}),   # (2026-12-13, user: + Izumi, Uji, Itami, Kishiwada, Takarazuka, Neyagawa, Ibaraki, Yao, Suita, Takatsuki, Toyonaka, Hirakata, Higashiōsaka; 2026-12-13, user: + Nishinomiya, Amagasaki, Ikoma kept; + Kawanishi)
                 "Q11751": (30, {"Q45798", "Q201117", "Q819689", "Q820496", "Q496472", "Q641491", "Q26101", "Q270810"}),   # (2026-12-13, user: + Kasugai, Ichinomiya; 2026-12-13, user: + Tajimi, Kōnan kept; + Kuwana, Kakamigahara)
                 "Q55741": (23, {"Q55740"}),
                 "Q85": (30, {"Q81788"}), "Q3110": (17, {"Q723246"}), "Q4361": (27, set()), "Q60": (45, {"Q25395"}),
                 "Q10389": (30, set()), "Q33935": (14, set()), "Q34370": (14, {"Q690"}), "Q171617": (26, set()), "Q727": (16, {"Q9920", "Q9954"}),
                 "Q3718": (20, set()), "Q365": (20, {"Q586", "Q2938"}), "Q597": (17, set()), "Q1718": (10, {"Q2948"}), "Q490": (16, set()),
                 "Q9022": (20, set()), "Q34261": (13, set()), "Q35381": (19, {"node/3275779630"}), "Q1070": (27, {"Q11910"}),
                 "Q11462": (25, set()), "Q43463": (26, set()), "Q12439": (31, set()), "Q83189": (26, set()), "Q26600": (17, set()),
                 "Q12829733": (19, set()), "Q6106": (26, {"Q234053"}), "Q41819": (18, set()), "Q160320": (18, set()), "Q5217": (21, set()),
                 "Q3572": (12, set()), "Q3894": (20, set()), "Q5972": (21, set()), "Q16552": (22, set()), "Q11445": (20, set()),
                 "Q61092": (10, set()), "Q1022": (14, set()), "Q1794": (10, set()), "Q80484": (10, set()), "Q16553": (14, set()),
                 "Q131620": (15, set()), "Q2090": (8, set()), "Q12892": (6, set()), "Q23337": (19, set()), "Q3854": (8, set()),
                 "Q8717": (16, set()), "Q648": (13, set()), "Q1865": (40, {"Q500033", "Q182378"}), "Q36529": (12, set()),
                 "Q7903": (21, set()), "Q656": (27, set()),
                 # (and the cities of 400,000 to a million so: one or a few suburbs each -- Villeurbanne, Frederiksberg,
                 #  Metairie, Sparks; twin cities of their own kept: Valparaíso and Viña del Mar, La Paz and El Alto, Ottawa and
                 #  Gatineau, Athens and Piraeus, Khartoum's Omdurman, La Serena and Coquimbo, Kitchener and Waterloo)
                 "Q16555": (18, set()), "Q3897": (20, set()), "Q1352": (25, set()), "Q3787": (16, set()), "Q1781": (17, set()),
                 "Q191642": (17, set()), "Q18013": (23, set()), "Q3926": (11, set()), "Q456": (5, set()), "Q6346": (24, set()),
                 "Q8818": (10, set()), "Q28441": (16, set()), "Q1761": (11, set()), "Q36433": (3, set()), "Q1748": (4, set()),
                 "Q11506": (6, set()), "Q42763": (7, set()), "Q167436": (12, set()), "Q204271": (7, set()), "Q41087": (14, set()),
                 "Q170762": (7, set()), "Q1479": (6, set()), "Q34404": (10, set()), "Q40435": (13, set()), "Q273014": (14, set()),
                 "Q79848": (9, set()), "Q243766": (18, set()), "Q208669": (8, set()), "Q51111": (4, set()), "Q137271": (9, set()),
                 "Q1880": (6, set()), "Q187805": (13, set()), "Q49225": (6, set()), "Q35775": (16, set()), "Q217432": (19, set()),
                 "Q1335": (24, set()), "Q376749": (20, set()),
                 # (cities by their own count, their contiguous neighbours added: Metro Cebu, Gran Mendoza, Barranquilla's
                 #  Soledad, Barquisimeto's Cabudare, Kathmandu's Gokarneshwar (Lalitpur, Patan, kept); a place that is a part
                 #  of the city itself dropped: Ciudad Guayana's San Félix and Puerto Ordaz, Al Ahsa's Hofuf, Havana's Guanabacoa)
                 "node/259009337": (12, set(), "sum"), "Q44237": (13, set(), "sum"), "Q62823": (10, set(), "sum"),
                 "Q4709": (11, set(), "sum"), "Q3037": (7, {"Q6647"}, "sum"),
                 "Q507080": (10, set(), "own"), "Q4702167": (4, set(), "own"), "Q1563": (7, set(), "own"),
                 # (...and where the city's figure is its own: "sum" adds the suburbs' counts to it -- Gran Santo Domingo, the
                 #  Aburrá valley, Soacha, Abidjan's Anyama; "own": they are inside it already -- Algiers's communes, Sutton Coldfield)
                 "Q34820": (17, set(), "sum"), "Q48278": (12, set(), "sum"), "Q333928": (16, set(), "sum"), "Q54880": (15, set(), "sum"),
                 "Q2841": (17, set(), "sum"), "Q1515": (21, set(), "sum"), "Q3761": (16, set(), "sum"),
                 "Q2256": (14, set(), 1_600_000),   # (2026-11-27: its own 1.04 million with West Bromwich, Solihull and Dudley as the map had them; Sutton Coldfield is in it already)
                 "Q3561": (16, set(), "own"),
                 "Q10686": (14, set(), "sum"), "Q4093": (14, set(), "sum"),
                 "Q134902": (5, set(), "sum"), "Q18125": (10, set(), "sum"), "Q24826": (4, set(), "sum"), "Q3826": (20, set()), "Q47492": (4, set(), "sum"), "Q1425428": (3, set(), "sum"),
                 "Q3882": (16, set()), "Q34932": (32, set()), "Q23661": (14, set(), "sum"), "Q1897": (8, set(), "sum"), "Q11181489": (15, set(), 890_000), "Q185684": (20, set()), "Q1361": (10, set()), "Q1538": (14, set(), "sum"), "Q175323": (5, set(), "sum")}   # (2026-12-02: Adapazarı with Serdivan, 4 km off, the two counts added; 2026-11-28: Pune with Pimpri-Chinchwad, summed; Hyderabad over Secunderabad, its own figure; Hefei over Shangpai and Dianbu, its own figure; Longgang with Pingyang and Cangnan, the three figures the map had (460, 280, 150 thousand: "sum" took the counties' whole counts, 1.5 million); Cagliari with Quartu Sant'Elena; Brisbane with Logan City and Ipswich -- its 2.3 million counts them already; Wellington with Lower Hutt, the two cities' counts added; 2026-11-27: Belfast with Lisburn, 12 km off; Glasgow with Paisley and East Kilbride; Stoke-on-Trent with Newcastle-under-Lyme; Manama, its urban figure, without Hamad Town, Riffa and A'ali)
STATE = re.compile(r"^(state|province) of |^region$|^first-level administrative", re.I)
# (the country and state wanted, over the map's faces', which are simplified: a city by a border can fall on the
#  wrong side -- Mexicali in California, Villa del Rosario in Venezuela -- or in the neighbour's state: 2026-11-26,
#  every city's country checked against Wikidata's P17)
CITY_PLACE = {"Q199440": ("MX", "MX-BCN"), "Q923525": ("CO", "CO-NSA"), "Q14773": ("MO", None), "Q1410": ("GI", None),
              "Q193522": ("RU", "RU-NIZ")}   # (2026-12-06, user: Sarov, Nizhny Novgorod oblast's, by the Mordovian border)
# SPAIN'S MUNICIPALITIES (2026-11-26): OSM's count for a Spanish place is its main settlement's (the núcleo: Toledo
# 60,505, Tarragona 69,000), Wikidata's the municipality's (87,000; 144,000) -- of the same year. Here the larger.
MUNICIPAL_BY_WIKIDATA = {"ES"}
COUNTY_MAX = 500_000
STATE_CAPITAL = {"Q173545",   # (2026-12-07, user: Hama, its governorate's seat -- its OSM node names no item, CITY_ITEM)
    "Q605544",   # (2026-12-10, user: Halabja, Halabja Governorate's seat, IQ-HA -- the map's regions have it in Sulaymaniyah, so Wikidata's seat never matched)
    "Q189502", "Q180131", "Q206895", "Q6817536", "Q75445", "Q80036",   # (2026-12-02: Yozgat; Amasya, its province's seat -- neither OSM nor the region's Wikidata seat came through)
                 "Q16251875",   # (2026-12-02: Mardin -- the map's row is Artuklu, its central district, named Mardin; Wikidata's seat is the old town's item)
                 "Q31925679", "Q5836", "Q24008392",   # (2026-11-30: Valladolid, Castile and León's seat; Toledo, Castilla-La Mancha's; Vitoria-Gasteiz, the Basque Country's -- OSM tags none)
                 "Q491879", "Q644008",   # (2026-11-30: Termez, Surxondaryo's; Karshi, Qashqadaryo's -- OSM tags neither)
                 "Q79880", "Q102397", "Q130212", "Q45779", "Q134494", "Q81581", "Q171223", "Q171357", "Q42007", "Q146317", "Q184998",   # (2026-12-01: Hungary's county seats -- OSM tags them capital=6, its counties' level: Debrecen, Miskolc, Székesfehérvár, Pécs, Győr, Szeged, Nyíregyháza, Kecskemét, Szombathely, Veszprém, Kaposvár,
                 "Q181276", "Q187821", "Q178878", "Q60037", "Q167109",   #  Szolnok, Tatabánya, Békéscsaba, Zalaegerszeg, Eger; Salgótarján and Szekszárd, ~30k, are not on the map)
                 "Q598", "Q102317", "Q82765", "Q92212", "Q104731",   # (2026-12-01: Poland's voivodeship seats OSM tags none of: Rzeszów, Kielce, Olsztyn, Opole, Gorzów -- Lubusz's voivode's)
                 "Q477232", "Q486545", "Q61944", "Q491123", "Q198989", "Q848638", "Q491102", "Q740832", "Q1816833"}   # (2026-11-30: Kazakhstan's Aktobe, Taraz, Semey (Abai), Kyzylorda, Aktau (Mangystau), Turkistan, Taldykorgan (Jetisu), Jezkazgan (Ulytau), Qonaev (Almaty Region))
# countries whose states' capitals are not marked, the map showing one or two of them (2026-11-30; before, by city):
# Denmark (Aalborg only), Kyrgyzstan (Karakol only, the others too small), Armenia (Gyumri only), Georgia (Batumi only)
NO_STATE_CAPITALS = {"DK", "KG", "AM", "GE"}
# cities OSM tags a state's capital that are none of the map's states (2026-12-01: Mostar, capital=4 as
# Herzegovina-Neretva canton's seat -- the map's Bosnian states are its entities, the Federation's seat Sarajevo;
# Besançon, Wikidata's second capital of Bourgogne-Franche-Comté for its regional council -- the prefecture is Dijon;
# a state's government counts, not where its assembly sits: Toruń and Zielona Góra -- Kuyavia-Pomerania's and Lubusz's
# assemblies, their voivodes in Bydgoszcz and Gorzów --, Nagpur and Belagavi -- Maharashtra's and Karnataka's winter
# sessions, their capitals Mumbai and Bengaluru)
NOT_STATE_CAPITAL = {"Q93347", "Q37776", "Q47554", "Q104720", "Q1513", "Q270176"}
# PLACES OSM MAPS AS AN AREA, not a place node (local/map/raw/osm_places.json holds nodes only): written as one, at its centre
EXTRA_PLACES = [{"type": "wikidata", "id": "Q4494956", "lat": 34.0201, "lon": 72.9099, "tags": {"name": "کھلابٹ", "name:en": "Khalabat", "place": "town", "wikidata": "Q4494956"}},   # (2026-12-10, user: Khyber Pakhtunkhwa's Khalabat Township -- a suburb in OSM, not in the extract; at its point)
    {"type": "wikidata", "id": "Q3075413", "lat": 32.2919, "lon": 72.2736, "tags": {"name": "جوہرآباد", "name:en": "Jauharabad", "place": "town", "wikidata": "Q3075413"}},   # (2026-12-10, user: Punjab's Jauharabad -- no place in the OSM extract; at Wikipedia's point)
    {"type": "wikidata", "id": "Q18572348", "lat": 25.3167, "lon": 68.2167, "tags": {"name": "بھولاری", "name:en": "Bholari", "place": "town", "wikidata": "Q18572348"}},   # (2026-12-10, user: Sindh's Bholari -- no place in OSM, only its station; at Wikidata's point)
    {"type": "way", "id": 287897721, "lat": 34.0013, "lon": 44.1528, "tags": {"name": "بلد", "name:en": "Balad", "place": "town", "wikidata": "Q1029645"}}]   # (2026-12-07, user: Iraq's Balad)
SHARED_KM = 50   # (one round urban figure of two cities this near: their common area -- the urban figures, below)
CITY_POPULATION = {"Q10565907": 71_466,   # (2026-12-15, user: Khorgas -- 2020 census, citypopulation.de; OSM's 20,600 is old)
    "node/10136749369": 139_489,   # (2026-12-13, user: Chollima -- Chollima-guyok, 2008 census, citypopulation.de via Wikipedia)
    "Q893092": 398_609, "Q1017223": 156_438,   # (2026-12-14, user: Borama, Las Anod -- UN/UNFPA 2014 district estimates, as Burao's; via Wikipedia)
    "Q3808": 5_027_120,   # (2026-12-12, user: Yaoundé: 2026 projection -- OSM's count a district's or region's)
    "Q528432": 657_875,   # (2026-12-12, user: Bamenda: 2026 projection -- OSM's count a district's or region's)
    "Q157915": 402_371,   # (2026-12-12, user: Garoua: 2026 projection -- OSM's count a district's or region's)
    "Q312209": 90_090,   # (2026-12-12, user: Buea: 2005 census (the projection, 47k, below it) -- OSM's count a district's or region's)
    "Q745906": 231_257,   # (2026-12-12, user: Ngaoundéré: 2026 projection -- OSM's count a district's or region's)
    "Q910616": 87_875,   # (2026-12-12, user: Ebolowa: 2026 projection -- OSM's count a district's or region's)
    "Q2708429": 25_199,   # (2026-12-12, user: Kaélé: 2026 projection -- OSM's count a district's or region's)
    "Q239580": 625_000,   # (2026-12-12, user: Kitwe: 2022 census -- OSM's count a district's or region's)
    "Q856151": 141_800,   # (2026-12-12, user: Chipata: 2022 census -- OSM's count a district's or region's)
    "Q219671": 624_579,   # (2026-12-12, user: Ndola: 2022 census -- OSM's count a district's or region's)
    "Q1022290": 71_573,   # (2026-12-12, user: Kafue: 2010 census -- OSM's count a district's or region's)
    "Q644799": 148_972,   # (2026-12-12, user: Mongu: 2022 census -- OSM's count a district's or region's)
    "Q871209": 90_856,   # (2026-12-12, user: Solwezi -- OSM's 1,000,000 a guess; the 2010 census, the last count Wikipedia and Wikidata give)
    "Q141844": 298_126,   # (2026-12-12, user: Gatineau -- not the Ottawa urban area's 1,068,821 (2024), Wikidata)
    "Q608985": 55_222,   # (2026-12-12, user: Elda -- not the Elda-Petrer urban area's (2025), Wikidata)
    "Q1751353": 34_022,   # (2026-12-12, user: Petrer -- likewise (2025), Wikidata)
    "Q818824": 319_941,   # (2026-12-12, user: Maroua -- OSM's 3,119,000 is the Far North region's; Wikipedia's 2026 projection)
    "Q523778": 538_344, "Q3695624": 99_155, "Q5208782": 90_177, "Q3306408": 74_651, "Q30304289": 75_444,   # (2026-12-11, user: Pakistan's Sahiwal, Kandhkot, Daharki, Mirpur Mathelo, Taxila -- 2023 census by Wikipedia; listed at 390k, 100k, 100k, 100k, 120k)
    "Q3472203": 74_112, "Q4726830": 74_095, "Q3243456": 73_967, "Q3696284": 72_040, "Q3777358": 70_921, "Q3250492": 71_094, "Q580533": 70_852, "Q2578608": 70_759, "Q2364754": 69_300, "Q71037": 69_529, "Q3321393": 68_622, "Q3695838": 67_164, "Q6965345": 67_137, "Q61072313": 67_082, "Q6540185": 66_933, "Q7195018": 66_511, "Q2580372": 64_632, "Q3694562": 63_810, "Q3695241": 63_411, "Q3696336": 62_453, "Q86001810": 62_184, "Q55615610": 60_941, "Q8050625": 60_738, "Q3321415": 60_131, "Q6433737": 59_870, "Q5519605": 59_790, "Q3243495": 59_639, "Q13641386": 58_307, "Q2579936": 58_065, "Q3248274": 57_978, "Q7399661": 57_374, "Q12126543": 57_157, "Q19462750": 57_113, "Q4159993": 57_011, "Q13139064": 57_002, "Q3694673": 56_254, "Q142571": 56_642, "Q4494956": 55_850, "Q6076674": 54_266, "node/767436872": 54_137, "Q3695612": 52_846, "Q16319283": 52_639, "Q3298223": 52_542, "Q10280269": 52_255, "Q15244462": 51_746, "Q27212": 51_723, "Q7876431": 50_981, "Q21854871": 50_458, "Q10304899": 50_318, "Q28105395": 50_786,   # (2026-12-10, user: Pakistan's 50 more, 2023 census)
    "Q532244": 98_852, "Q2580112": 98_761, "Q130329704": 98_627, "Q5276491": 96_934, "Q3695300": 98_325, "Q6403122": 96_743, "Q3776565": 95_921, "Q5278157": 94_252, "Q2353077": 94_988, "Q33687": 92_135, "Q520821": 91_915, "Q5491590": 91_932, "Q6444811": 90_905, "Q3243491": 89_638, "Q3695832": 89_679, "Q7798734": 88_554, "Q3695904": 87_547, "Q64181": 87_416, "Q5105558": 87_376, "Q6138129": 85_040, "Q1226177": 84_629, "Q3246255": 83_192, "Q3246396": 81_935, "Q1069835": 81_695, "Q141592159": 81_550, "Q3321376": 81_321, "Q1740586": 80_806, "Q5555250": 80_320, "Q56304924": 80_097, "Q250478": 79_567, "Q3246249": 79_431, "Q8076090": 76_979, "Q268353": 76_964, "Q7131436": 76_942, "Q3249151": 76_728, "Q7124531": 76_027, "Q3308397": 75_167, "Q4460662": 74_867, "Q7267726": 74_523, "Q252748": 74_479, "Q6787679": 74_402, "Q7682470": 74_303,   # (2026-12-10, user: Pakistan's 42, 2023 census)
    "Q3634988": 115_045, "Q7187342": 114_530, "Q3695618": 114_406, "Q2592708": 113_735, "Q3075413": 113_188, "Q4518335": 109_717, "Q2449537": 107_646,   # (2026-12-10: Pakistan's
    "Q2657702": 106_615, "Q99735485": 103_709, "Q3049021": 103_284, "Q3696367": 103_036, "Q3246361": 102_717, "Q4519132": 102_340,   # 2023 census by Wikipedia; Sangla Hill: its tehsil's urban people)
    "Q988103": 75_349, "Q18572348": 169_613, "Q6433723": 162_030, "Q3243452": 155_243, "Q7504795": 151_115, "Q954036": 146_743, "Q2977109": 142_685,   # (2026-12-10:
    "Q4311575": 140_112, "Q2998238": 137_553, "Q2662991": 137_278, "Q3251369": 126_742, "Q3695872": 125_431, "Q2985681": 122_759, "Q5683547": 122_389, "Q3695697": 121_036,   # Pakistan's 2023 census by Wikipedia)
    "Q110017": 463_501, "Q159273": 1_008_290,   # (2026-12-10: Caxias do Sul, Arequipa -- their own counts; Wikipedia's metro figures, 830k and 1.3M, refetched that day, are their areas')
    "Q10269065": 51_888, "Q446394": 51_327, "Q1251249": 210_288, "Q2580069": 195_661, "Q5445217": 177_238,   # (2026-12-10: Pakistan's 2023 census by Wikipedia -- Dunyapur, Malakwal, Vehari, Hub, Ferozewala)
    "Q944395": 69_110, "Q1014375": 57_800, "Q1247205": 75_546,   # (2026-12-10: Charikar 2022 by Wikidata -- OSM has 34,900 --; Khulm 2022, Khan Abad 2002 by Wikipedia)
    "Q7135454": 97_464, "Q1773455": 93_836,   # (2026-12-09: Iran's Parand, Alvand -- 2016 census by Wikidata; OSM's 450,000 and Mohammadiyeh's 90,513 copied)
    "Q990427": 178_457, "Q4165411": 143_688, "Q1023334": 120_712, "Q4532296": 108_105, "Q4120217": 107_559, "Q421302": 105_370,   # (2026-12-07,
    "Q2353893": 98_006, "Q4164784": 93_977, "Q4164616": 91_954, "Q2349664": 85_388, "Q2350519": 83_316, "Q25630332": 77_122, "Q2076861": 72_128,   # user: Iraq's
    "Q2422345": 70_052, "Q1029645": 69_499, "Q2617652": 68_793, "Q1778824": 68_379, "Q4523051": 67_339, "Q3160754": 63_875, "Q29512591": 62_886,   # towns: the
    "Q4445103": 60_163, "Q26840693": 57_651, "node/2093693402": 107_980, "node/2487995243": 78_555, "node/6205753608": 63_180, "node/2482665099": 60_027,   # 2024 census,
    # urban, by citypopulation.de -- OSM's counts are old censuses', Wikipedia's often a district's) -- and so every other Iraqi city (user, 2026-12-07):
    "Q1530": 7_837_463, "Q48195": 1_293_052, "Q83317": 1_529_384, "Q243846": 470_917, "Q132754": 1_001_219, "Q168193": 830_664, "Q192961": 295_105,
    "Q173310": 1_249_197, "Q191204": 828_850, "Q38811": 704_976, "Q199909": 784_219, "Q694939": 396_257, "Q366010": 668_356, "Q328030": 506_067,
    "Q227509": 351_185, "Q170047": 203_089, "Q191170": 308_457, "Q4120374": 101_873, "Q270821": 385_551, "Q165444": 150_628, "Q2669841": 198_705,
    "Q750679": 256_689, "Q2625872": 147_530, "Q2574863": 134_174, "Q152831": 452_967, "Q167800": 297_254, "Q803712": 61_604, "Q1004283": 101_504,
    "Q4120086": 93_546, "Q605544": 75_922, "Q2625858": 85_791, "Q1656131": 114_173, "Q1529881": 91_589, "Q4532299": 89_532, "Q2617657": 139_578,
    "Q1724848": 152_512, "Q2618734": 122_384, "Q842407": 53_179, "Q2353905": 87_666, "Q804598": 67_772,
"Q706857": 71_094, "Q1101382": 91_457, "Q641": 249_881, "Q3437": 162_529, "Q891949": 60_000, "Q487070": 74_000, "Q211037": 65_000, "Q189692": 67_000, "Q52101": 49_000, "Q988": 74_000, "Q6903267": 78_000, "Q9799": 87_000, "Q3322237": 103_000, "Q239": 1_250_000, "Q2088506": 104_083, "Q205905": 87_246, "Q662291": 118_632, "Q1722": 41_562, "Q225376": 98_000, "Q737270": 120_000, "Q2320876": 120_137, "Q27274": 92_072, "Q867586": 88_900}   # (2026-12-05: Kalmunai, Wikidata's 2001 count -- OSM has 25,000) (2026-11-28: As-Salt -- OSM has none --; Wikidata's over OSM's older or smaller figures: Dubrovnik 2021, Ibri 2006, Sur 2017, Seiyun 2005, Rabigh -- its governorate -- 2010) (2026-11-27: Rundu, Namibia -- its 2023 census, Wikidata; OSM has 2011's 63,431; Lancaster with Morecambe, 52,660 + 34,586, both 2021 by Wikidata; Nkayi, Congo -- its 2023 count, Wikidata; OSM has 2007's 71,620) (the population wanted, over OSM's, Wikidata's and Wikipedia's: Brussels -- OSM's node is the City of Brussels, a municipality of 200,000; its article gives the Region's 1.25 million and no urban figure)   (2026-12-01: Venice, its comune with Mestre by Wikidata -- OSM's node has the islands' 43,879; Perugia's comune -- OSM's 68,946)
ALSO_MONUMENTS = {"Q857763": ("Caminito del Rey", "landform", -4.773, 36.916, 25, "relation/4678863")}   # (wanted all the same, though of no kind KINDS knows and with no count, by Wikidata item: its name, kind, lon, lat, Wikipedias, OSM -- a walkway in a gorge)
MIN_HERITAGE_WIKIPEDIAS = 10   # a World Heritage Site's item is kept when this many Wikipedias write about it (not each part)
CATALOGUE = re.compile(r"[A-Z]{1,4} ?\d+[A-Za-z]?")     # a name that is only a number in a list: the Valley of the
                                # Kings' tombs, KV1 to KV63 (the valley itself kept) -- left out, they crowd round Luxor
MONUMENT_LEVELS = (2_000_000, 500_000)   # visitors a year: a monument of level 1 has the first, of 2 the second, of 3 fewer
FAME_LEVELS = (80, 40)          # ...and one with no count, as many Wikipedias (how well known: in its place)
AIRPORT_LEVELS = (20_000_000, 5_000_000)   # passengers a year: an airport of level 1, of 2 (of 3 fewer, or no count)
MIN_INTL_DESTINATIONS = 3       # an airport is international when its routes reach this many airports abroad (or it is large)
UA = {"User-Agent": "welle-map-builder/0.1 (world map layers from OSM + Wikidata)", "Accept": "application/sparql-results+json"}

# the kinds of monument (Wikidata classes: an item is of a kind if one of its classes is, or is under, one of these)
KINDS = [   # (first match wins: the more telling kinds first)
    ("castle", ["Q23413", "Q57821", "Q1785071", "Q88291"]),                      # castle, fortification, fort, citadel
    ("palace", ["Q16560", "Q53536964", "Q1802963"]),                             # palace, royal palace, mansion
    ("religious", ["Q24398318", "Q1370598", "Q16970", "Q44539", "Q32815", "Q44613", "Q160742", "Q2977"]),   # religious building, place of worship, church, temple, mosque, monastery, abbey, cathedral
    ("archaeological", ["Q839954", "Q109607", "Q15661340", "Q3950"]),            # archaeological site, ruins, ancient city, (villa)
    ("tomb", ["Q381885", "Q162875", "Q12516"]),                                  # tomb, mausoleum, pyramid
    ("monument", ["Q4989906", "Q5003624", "Q179700", "Q575759", "Q1368898"]),    # monument, memorial, statue, war memorial, (national memorial)
    ("tower", ["Q12518", "Q11303", "Q1440300"]),                                 # tower, skyscraper, observation tower
    ("bridge", ["Q12280"]),
    ("dam", ["Q12323"]),
    ("garden", ["Q1107656", "Q167346"]),                                         # garden, botanical garden
    ("national park", ["Q46169"]),
    ("protected area", ["Q473972", "Q179049", "Q23790", "Q1377575"]),            # protected area, nature reserve, natural monument, wildlife refuge
    ("waterfall", ["Q34038"]),
    ("cave", ["Q35509"]),
    ("landform", ["Q271669", "Q8502", "Q150784", "Q39816", "Q8072", "Q40080", "Q23397"]),  # landform, mountain, canyon, valley, volcano, beach, lake
    ("heritage", ["Q358", "Q1081138", "Q2319498", "Q9259"]),                     # heritage site, historic site, landmark, World Heritage Site
]   # (not "building" or "structure" as such: that is streets, rail lines, chairlifts and libraries too)
# ...and what is not a monument by itself (an item that is only one of these is left out)
NOT = ["Q33506", "Q207694", "Q43501", "Q2416723", "Q194195", "Q483110", "Q641226", "Q24354", "Q7075", "Q11315", "Q55488", "Q1248784",
       "Q3918", "Q16917", "Q1076486", "Q5773747", "Q27686", "Q41253", "Q22698", "Q1059478", "Q132510", "Q2154459",
       "Q472577", "Q44782", "Q79007", "Q34442", "Q54114", "Q728937", "Q15079663"]
       # museum, art museum, zoo, theme park, amusement park, stadium, arena, theatre, library, shopping centre, railway
       # station, airport, university, hospital, sports venue, historic house museum?, hotel, cinema, park,
       # (garden) centre, market, (convention) centre, retail park, port, street, road, boulevard, railway line,
       # (rapid transit line)
STRONG = {"castle", "palace", "religious", "archaeological", "tomb", "monument", "national park", "waterfall", "cave", "dam"}
       # (a kind that is a monument whatever else the item is; the others -- a landform, a protected area, a tower, a
       # bridge, a garden, a heritage site -- count only if the item is not also one of NOT)


def num(s):
    """a population tag as a number: '1234567', '1 234 567', '1,234,567', '1.234.567', '122’937', '~120000 (2011)' -> int | None"""
    if s is None:
        return None
    s = str(s).strip().lstrip("~≈ca. ")
    m = re.match(r"^\d{1,3}(?:[ ,.'’  ]\d{3})+(?!\d)|^\d+", s)   # (’: Swiss -- Winterthur's '122’937' was read as 122)
    if not m:
        return None
    return int(re.sub(r"\D", "", m.group(0)))


def sparql(q):
    for attempt in range(6):
        r = requests.post("https://query.wikidata.org/sparql", data={"query": q, "format": "json"}, headers=UA, timeout=600)
        if r.status_code == 200:
            return r.json()["results"]["bindings"]
        print("wdqs", r.status_code, "- retrying", flush=True); time.sleep(30 * (attempt + 1))
    raise SystemExit("wikidata failed")


def wd_population(qids):
    """the latest population Wikidata gives each item (cached in local/map/raw/wd_population.json)"""
    path = os.path.join(RAW, "wd_population.json")
    have = json.load(open(path)) if os.path.exists(path) else {}
    need = [q for q in qids if q not in have]
    for i in range(0, len(need), 400):
        vals = " ".join("wd:" + q for q in need[i:i + 400])
        for b in sparql(f"""SELECT ?item ?pop ?date WHERE {{ VALUES ?item {{ {vals} }} ?item p:P1082 ?st . ?st ps:P1082 ?pop .
                            FILTER NOT EXISTS {{ ?st wikibase:rank wikibase:DeprecatedRank }} OPTIONAL {{ ?st pq:P585 ?date }} }}"""):
            q = b["item"]["value"].rsplit("/", 1)[-1]
            d = b.get("date", {}).get("value", "")[:4]
            cur = have.get(q)
            if cur is None or (d or "0") > (cur[1] or "0"):
                have[q] = [int(float(b["pop"]["value"])), d or None]
        for q in need[i:i + 400]:
            have.setdefault(q, None)
        json.dump(have, open(path, "w"))
        print(f"  wikidata populations {min(i + 400, len(need))}/{len(need)}", flush=True)
    return have


class Where:
    """the country (and state) at a point, from the map's own faces"""
    def __init__(self):
        T = pickle.load(open(os.path.join(ROOT, "local/map/work/topology.pkl"), "rb"))
        info = T["info"]
        code = lambda d, k: ("AQ" if d == "AQ" else info[d][k]) if d else None
        cf = [(shapely.from_wkb(w), code(l, "country")) for (w, _), l in zip(T["country_faces"], T["country_labels"])]
        rf = [(shapely.from_wkb(w), code(l, "region")) for (w, _), l in zip(T["region_faces"], T["region_labels"]) if l]
        self.cg, self.cc = [g for g, _ in cf], [c for _, c in cf]
        self.rg, self.rc = [g for g, _ in rf], [c for _, c in rf]
        self.ct, self.rt = STRtree(self.cg), STRtree(self.rg)

    def __call__(self, x, y):
        pts = shapely.points(x, y)
        out_c, out_r = [None] * len(pts), [None] * len(pts)
        for tree, codes, out in ((self.ct, self.cc, out_c), (self.rt, self.rc, out_r)):
            pi, gi = tree.query(pts, predicate="within")
            for p, g in zip(pi.tolist(), gi.tolist()):
                out[p] = codes[g]
            miss = [i for i in range(len(pts)) if out[i] is None]
            if miss:                                         # (on the coast, or a city on its islet: the nearest face within 5 km)
                ni, d = tree.query_nearest(pts[miss], return_distance=True, all_matches=False)
                for (p, g), dd in zip(zip(ni[0].tolist(), ni[1].tolist()), d.tolist()):
                    if dd < 0.05:
                        out[miss[p]] = codes[g]
        return out_c, out_r


MONUMENT_COLUMNS = ["name", "lon", "lat", "kind", "level", "visitors", "visitors_year", "country", "region", "name_local", "wikidata", "osm"]


COORD_DECIMALS = 3          # a point's lon and lat: 0.001 degree, 111 m -- finer than the map's grid (config.QUANT_DEG, 278 m) needs


def write_points(rows, columns, name, head=""):
    """points (dicts with lon, lat) as a table: a header line of the columns, one point a line, an empty field for
    none (code/html/map.html pointsOf reads it back); lon and lat to COORD_DECIMALS -- the list `name` (data/map/<name>.main.csv
    and .more.csv: each row kept in the file it is in, code/tools/map/lists.py)"""
    import lists
    f = io.StringIO()
    f.write(head)
    w = csv.writer(f, lineterminator="\n")
    w.writerow(columns)
    for r in rows:
        w.writerow(["" if r.get(c) is None else round(r[c], COORD_DECIMALS) + 0.0 if c in ("lon", "lat") else r[c] for c in columns])
    return lists.save(name, f.getvalue())


def round_pop(n):
    """a population to two significant digits, and never finer than POP_STEP: 193,456 -> 190,000; 1,215,026 ->
    1,200,000 (a count is not more accurate than that, and not of the same year everywhere)"""
    step = 10 ** max(0, len(str(int(n))) - 2)
    step = max(POP_STEP, step) if n >= POP_STEP else step   # (a town under it, a small capital -- Vatican City's 760 -- by its two digits)
    return int(round(n / step) * step)


def wd_classes(qids):
    """{qid: the English names of its classes (P31)} (cached in local/map/raw/wd_place_classes.json)"""
    path = os.path.join(RAW, "wd_place_classes.json")
    have = json.load(open(path)) if os.path.exists(path) else {}
    need = sorted({q for q in qids if q and re.match(r"^Q\d+$", q) and q not in have})
    for i in range(0, len(need), 400):
        vals = " ".join("wd:" + q for q in need[i:i + 400])
        for b in wdnames.sparql(f'SELECT ?item ?l WHERE {{ VALUES ?item {{ {vals} }} ?item wdt:P31 ?c . ?c rdfs:label ?l . FILTER(LANG(?l) = "en") }}'):
            have.setdefault(b["item"]["value"].rsplit("/", 1)[-1], []).append(b["l"]["value"])
        for q in need[i:i + 400]:
            have.setdefault(q, [])
        json.dump(have, open(path, "w"), ensure_ascii=False)
    return {q: have.get(q, []) for q in qids}


def wd_districts(qids):
    """{qid: the population of its municipal districts together (each its latest P1082), or None} -- cached in
    local/map/raw/wd_districts.json as {qid: {district: [pop, date]}}"""
    path = os.path.join(RAW, "wd_districts.json")
    have = json.load(open(path)) if os.path.exists(path) else {}
    need = sorted({q for q in qids if q and re.match(r"^Q\d+$", q) and q not in have})
    for i in range(0, len(need), 200):
        vals = " ".join("wd:" + q for q in need[i:i + 200])
        for b in sparql(f"""SELECT ?item ?d ?pop ?date WHERE {{ VALUES ?item {{ {vals} }} ?item wdt:P150 ?d . ?d wdt:P31 ?c .
                            ?c rdfs:label "Municipal district"@en . ?d p:P1082 ?st . ?st ps:P1082 ?pop .
                            FILTER NOT EXISTS {{ ?st wikibase:rank wikibase:DeprecatedRank }} OPTIONAL {{ ?st pq:P585 ?date }} }}"""):
            q, d = b["item"]["value"].rsplit("/", 1)[-1], b["d"]["value"].rsplit("/", 1)[-1]
            date, pop = b.get("date", {}).get("value", "")[:10], int(float(b["pop"]["value"]))
            cur = have.setdefault(q, {}).get(d)
            if cur is None or (date or "0") > (cur[1] or "0") or (date == cur[1] and pop > cur[0]):
                have[q][d] = [pop, date or None]
        for q in need[i:i + 200]:
            have.setdefault(q, {})
        json.dump(have, open(path, "w"))
        print(f"  wikidata districts {min(i + 200, len(need))}/{len(need)}", flush=True)
    return {q: sum(v[0] for v in have.get(q, {}).values()) or None for q in qids}


def wp_urban(qids):
    """{qid: the urban population its English Wikipedia article's infobox gives (population_urban), or None}"""
    def read(text):
        m = re.search(r"\|\s*population_urban\s*=([^\n]*)", text)
        return infobox_number(m.group(1)) if m else None
    return wp_infobox(qids, "wp_urban2.json", read, "urban populations")   # (2026-11-22: refetched; wp_urban.json had Paris and Lyon without one)


def region_capitals():
    """{ISO 3166-2 code: [items]} -- each region's capital now by Wikidata (P36 without an end, not deprecated, of a
    region not dissolved): a city of the list that is its own region's is marked its state's capital, whatever OSM
    tags it (2026-12-01: Hungary's county seats carry capital=6, Poland's Rzeszów none, Turkey's 55 provinces' seats
    nothing that read as a state's). Cached in local/map/raw/wd_region_capitals.json."""
    path = os.path.join(RAW, "wd_region_capitals.json")
    if not os.path.exists(path):
        have = collections.defaultdict(list)
        for b in sparql("""SELECT ?code ?cap WHERE { ?r wdt:P300 ?code; p:P36 ?st. ?st ps:P36 ?cap.
                                   FILTER NOT EXISTS { ?st pq:P582 ?end } FILTER NOT EXISTS { ?r wdt:P576 ?gone }
                                   FILTER NOT EXISTS { ?st wikibase:rank wikibase:DeprecatedRank } }"""):
            have[b["code"]["value"]].append(b["cap"]["value"].rsplit("/", 1)[-1])
        json.dump(have, open(path, "w"))
    return json.load(open(path))


def national_capitals(rows, where):
    """a country with more than one capital by OSM's tags keeps those Wikidata names its capitals (P36): Mali's regional
    towns carry admin_level=2 (2026-11-26: nine capitals); Bolivia's La Paz and Sucre, South Africa's three stay.
    The others become their state's capital. (Cached in local/map/raw/wd_capitals.json: {ISO code: [items]}.)"""
    path = os.path.join(RAW, "wd_capitals.json")
    if not os.path.exists(path):
        have = collections.defaultdict(list)
        for b in sparql("""SELECT ?iso ?cap WHERE { ?c wdt:P297 ?iso . ?c p:P36 ?st . ?st ps:P36 ?cap .
                                   FILTER NOT EXISTS { ?st pq:P582 ?end } FILTER NOT EXISTS { ?st wikibase:rank wikibase:DeprecatedRank } }"""):
            have[b["iso"]["value"]].append(b["cap"]["value"].rsplit("/", 1)[-1])
        json.dump(have, open(path, "w"))
    wd = json.load(open(path))
    by = collections.defaultdict(list)
    for r in rows:
        if r["capital"] == "country":
            by[r["country"]].append(r)
    for cc, rs in by.items():
        named = [r for r in rs if r["wikidata"] in wd.get(cc, [])]
        if len(rs) > 1 and named:
            for r in rs:
                if r not in named and r["wikidata"]:   # (one without an item is not judged: Sri Jayewardenepura Kotte's node)
                    r["capital"] = "state"
                    print(f"  not a capital of {cc} (Wikidata): {r['name']}")
    # a country with none: its Wikidata capital -- a row of another code (Jerusalem, placed in the West Bank by its
    # node) made this one's, else the item itself added, from Wikidata (Vatican City, Yaren, Ngerulmud, Marigot,
    # Philipsburg: no city node of OSM, or one tagged a lesser capital and too small)
    T = json.load(open(os.path.join(ROOT, "local/map/full/world.topo.json")))["objects"]
    want = sorted(g["properties"]["iso"] for g in T["countries"]["geometries"] if g["properties"].get("subtype") == "country"
                  and g["properties"].get("iso") and not by.get(g["properties"]["iso"]) and wd.get(g["properties"]["iso"]))
    by_q = {r["wikidata"]: r for r in rows if r["wikidata"]}
    add = []
    for cc in want:
        for q in wd[cc]:
            if q in by_q:
                by_q[q]["country"], by_q[q]["capital"] = cc, "country"; print(f"  the capital of {cc}: {by_q[q]['name']}")
            else:
                add.append((cc, q))
    if not add:
        return
    path = os.path.join(RAW, "wd_capital_items.json")
    have = json.load(open(path)) if os.path.exists(path) else {}
    need = [q for _, q in add if q not in have]
    if need:
        vals = " ".join("wd:" + q for q in need)
        for b in sparql(f"""SELECT ?item ?name ?coord (MAX(?p) AS ?pop) WHERE {{ VALUES ?item {{ {vals} }} ?item wdt:P625 ?coord .
                            ?item rdfs:label ?name . FILTER(LANG(?name) = "en") OPTIONAL {{ ?item wdt:P1082 ?p }} }} GROUP BY ?item ?name ?coord"""):
            q = b["item"]["value"].rsplit("/", 1)[-1]
            lon, lat = map(float, re.findall(r"-?[\d.]+", b["coord"]["value"])[:2])
            have.setdefault(q, {"name": b["name"]["value"], "lon": lon, "lat": lat, "population": int(float(b.get("pop", {}).get("value", 0)))})
        json.dump(have, open(path, "w"))
    for cc, q in add:
        h = have.get(q)
        if not h:
            continue
        _, rc = where(np.array([h["lon"]]), np.array([h["lat"]]))
        rows.append({"name": CITY_NAMES.get(q) or h["name"], "lon": round(h["lon"], 3), "lat": round(h["lat"], 3), "population": h["population"], "population_municipal": h["population"],
                     "population_source": "wikidata", "population_year": None, "place": "town", "capital": "country", "country": cc,
                     "region": rc[0] if str(rc[0] or "").startswith(cc + "-") else None, "name_local": None, "wikidata": q, "osm": None})
        print(f"  the capital of {cc}, from Wikidata: {h['name']}")
    rows.sort(key=lambda r: -r["population"])


def wp_links(title, sections):
    """{qid: title} of the articles a Wikipedia page links to -- in the named sections alone (their own text, up to the
    next heading of any level), or anywhere on it (cached in local/map/raw/wp_greater.json by title and sections)"""
    path = os.path.join(RAW, "wp_greater.json")
    have = json.load(open(path)) if os.path.exists(path) else {}
    key = "|".join([title, *(sections or [])])
    if key in have:
        return have[key]
    def get(params):
        for attempt in range(6):
            r = requests.get("https://en.wikipedia.org/w/api.php", headers={"User-Agent": UA["User-Agent"]}, timeout=120,
                             params={**params, "format": "json", "formatversion": "2"})
            if r.status_code == 200:
                return r.json()
            print("wikipedia", r.status_code, "- retrying", flush=True)
            time.sleep(20 * (attempt + 1))
        raise SystemExit("wikipedia failed")
    text = get({"action": "parse", "page": title, "prop": "wikitext", "redirects": "1"})["parse"]["wikitext"]
    if sections:
        bare = lambda h: re.sub(r"'{2,}|<[^>]+>", "", h).strip()   # (a heading without its italics: List of ''partidos'')
        parts = re.split(r"^(=+)[ \t]*(.*?)[ \t]*\1[ \t]*$", text, flags=re.M)   # (text, =s, heading, text, ...)
        want = {bare(h) for h in sections}
        text = "\n".join(parts[i + 1] for i in range(2, len(parts) - 1, 3) if bare(parts[i]) in want)
    links = sorted({re.split(r"[|#]", m)[0].strip() for m in re.findall(r"\[\[([^\[\]]+)\]\]", text)} - {""})
    links = [t for t in links if ":" not in t]
    out = {}
    for i in range(0, len(links), 50):
        res = get({"action": "query", "prop": "pageprops", "ppprop": "wikibase_item", "redirects": "1", "titles": "|".join(links[i:i + 50])})
        for page in res["query"]["pages"]:
            if page.get("pageprops", {}).get("wikibase_item"):
                out[page["pageprops"]["wikibase_item"]] = page["title"]
        time.sleep(0.5)
    have[key] = out
    json.dump(have, open(path, "w"), ensure_ascii=False)
    print(f"  wikipedia {title}: {len(out)} members", flush=True)
    return out


def wd_located_in(qids):
    """{qid: [the items it lies in (P131)]} (cached in local/map/raw/wd_located_in.json)"""
    path = os.path.join(RAW, "wd_located_in.json")
    have = json.load(open(path)) if os.path.exists(path) else {}
    need = sorted({q for q in qids if q and re.match(r"^Q\d+$", q) and q not in have})
    for i in range(0, len(need), 200):
        vals = " ".join("wd:" + q for q in need[i:i + 200])
        for b in sparql(f"SELECT ?item ?in WHERE {{ VALUES ?item {{ {vals} }} ?item wdt:P131 ?in }}"):
            have.setdefault(b["item"]["value"].rsplit("/", 1)[-1], []).append(b["in"]["value"].rsplit("/", 1)[-1])
        for q in need[i:i + 200]:
            have.setdefault(q, [])
        json.dump(have, open(path, "w"))
    return {q: have.get(q, []) for q in qids}


def greater(rows):
    """GREATER: the core city gets its area's figure, and the area's members go (rows sorted biggest first)"""
    def km(a, b):
        y = np.radians(a["lat"])
        return 2 * 6371 * np.arcsin(np.sqrt(np.sin((np.radians(b["lat"]) - y) / 2) ** 2 + np.cos(y) * np.cos(np.radians(b["lat"]))
                                            * np.sin(np.radians(b["lon"] - a["lon"]) / 2) ** 2))
    drop = set()
    for r in rows:
        if r["wikidata"] not in GREATER:
            continue
        title, sections, pop = GREATER[r["wikidata"]]
        mem = wp_links(title, sections)
        cl = wd_classes(list(mem))                     # (not a state the page names: Tehran province, Hidalgo)
        mem = {q: t for q, t in mem.items() if q != r["wikidata"] and not any(STATE.search(c) for c in cl.get(q) or [])}
        bare = lambda t: re.sub(r"\s*(,.*|\(.*\)|\bmunicipality|\bpartido|\bcounty)$", "", t, flags=re.I).strip()
        names = {bare(t) for t in mem.values()}
        near = [o for o in rows if o is not r and o["country"] == r["country"] and km(r, o) < GREATER_KM]
        up1 = wd_located_in([o["wikidata"] for o in near if o["wikidata"] not in mem])
        up2 = wd_located_in(sorted({q for v in up1.values() for q in v}))
        en = wdnames.english(sorted(up2))
        ucl = wd_classes(sorted({q for v in up2.values() for q in v} | set(up2)))
        def same(n):   # (a name as the page has it, or its first words: Tultitlán, Tultitlán de Mariano Escobedo)
            return n and n != bare(r["name"]) and (n in names or any(m.startswith(n + " de ") for m in names))
        named = lambda q: not any(STATE.search(c) for c in ucl.get(q) or []) and same(bare(en.get(q) or ""))
        def member(o):   # (the place, what it lies in, what that lies in -- by item, or by the English name: Tultitlán)
            if o["wikidata"] in mem or ((not o["wikidata"] or km(r, o) < GREATER_KM / 3) and same(bare(o["name"]))):   # (by its name: Cuautitlán, Chicoloapan)
                return True
            ups = [q for p in up1.get(o["wikidata"], []) for q in [p, *up2.get(p, [])]]
            return any(q in mem or named(q) for q in ups)
        inside = [o for o in near if member(o)]
        caps = [o for o in inside if o["capital"]]
        keep = [o for o in inside if o["capital"] or o["wikidata"] in GREATER_KEPT.get(r["wikidata"], ()) or any(c["region"] == o["region"] != r["region"] for c in caps)]
        gone = [o for o in inside if o not in keep]
        drop |= {id(o) for o in gone}
        r["population"] = pop - sum(o["population_municipal"] for o in keep)
        r["population_source"], r["population_year"] = "greater", None
        print(f'{r["name"]}: {title} {r["population"]:,}; {len(gone)} of its places dropped ({", ".join(o["name"] for o in gone)})'
              + (f'; kept: {", ".join(o["name"] for o in keep)}' if keep else ""), flush=True)
    for r in rows:
        g = r["wikidata"] if r["wikidata"] in GREATER_ROUND else r["osm"]   # (by its OSM node, a city without an item: Cebu City)
        if g not in GREATER_ROUND:
            continue
        reach, kept, *pop = GREATER_ROUND[g]
        how = pop[0] if pop else "area"
        if isinstance(how, int):                       # (the area's figure, where the city's own is less: Kolkata's)
            r["population"] = how
        if id(r) in drop:
            continue
        near = [o for o in rows if o is not r and o["country"] == r["country"] and km(r, o) < reach and id(o) not in drop]
        keep = [o for o in near if o["wikidata"] in kept or o["osm"] in kept]
        gone = [o for o in near if o not in keep]
        drop |= {id(o) for o in gone}
        if how == "sum":                               # (the city's own count, its suburbs' added: Medellín's Bello, Itagüí)
            r["population"] += sum(o["population_municipal"] for o in gone)
        elif how != "own":                             # (own: the dropped are inside the city's own count -- Birmingham's Sutton Coldfield)
            r["population"] -= sum(o["population_municipal"] for o in keep)
        r["population_source"], r["population_year"] = "greater", None
        print(f'{r["name"]}: {r["population"]:,}; {len(gone)} places within {reach} km dropped ({", ".join(o["name"] for o in gone[:12])}...); kept: {", ".join(o["name"] for o in keep)}', flush=True)
    return sorted([r for r in rows if id(r) not in drop], key=lambda r: -r["population"])


def wp_total(qids):
    """{qid: the population its English Wikipedia article's infobox gives (population_total), or None}"""
    def read(text):
        m = re.search(r"\|\s*population_total\s*=([^\n]*)", text)
        return infobox_number(m.group(1)) if m else None
    return wp_infobox(qids, "wp_total.json", read, "total populations")


def proper_by_parts(seen, rpop, urban):
    """CITY_PROPER_BY_PARTS: a city counted as its province gets its city proper, and its districts (the places within
    PARTS_KM of it) go -- seen ({key: row}) is changed in place"""
    vs = [r for r in seen.values() if r["_cc"] in CITY_PROPER_BY_PARTS]
    big = [r for r in vs if rpop.get(r["_rg"]) and r["population_municipal"] >= PROVINCE_SHARE * rpop[r["_rg"]]]
    total = wp_total([r["wikidata"] for r in big])
    gone, done = set(), []
    for r in sorted(big, key=lambda r: -r["population_municipal"]):
        if id(r) in gone:
            continue
        m, b = r["population_municipal"], np.radians(r["lat"])
        def km(o):
            return 2 * 6371 * np.arcsin(np.sqrt(np.sin((np.radians(o["lat"]) - b) / 2) ** 2 + np.cos(b) * np.cos(np.radians(o["lat"]))
                                                * np.sin((np.radians(o["lon"] - r["lon"])) / 2) ** 2))
        reach = PARTS_KM * max(1, (m / 1e6) ** 0.5)
        parts = [o for o in vs if o is not r and id(o) not in gone and o["population_municipal"] < m and not o["capital"] and o["wikidata"] not in NOT_PART and km(o) < reach]
        under = lambda v: v if v and v < PROPER_UNDER * m else 0
        proper = min(m, max(under(urban.get(r["wikidata"])), sum(o["population_municipal"] for o in parts), under(total.get(r["wikidata"]))))
        if proper:
            r["population"] = r["population_municipal"] = proper
            r["population_source"], r["population_year"] = "city-proper", None
            gone |= {id(o) for o in parts}
            done.append(f'{r["name"]} {m:,} -> {proper:,}' + (f' ({len(parts)} parts)' if parts else ''))
    for k in [k for k, o in seen.items() if id(o) in gone]:
        del seen[k]
    print(len(done), "cities counted as their province cut to the city:", "; ".join(done[:12]), "...;", len(gone), "of their districts dropped", flush=True)


def wp_metro(qids):
    """{qid: the metro population its English Wikipedia article's infobox gives (population_metro), or None}"""
    def read(text):
        m = re.search(r"\|\s*population_metro\s*=([^\n]*)", text)
        return infobox_number(m.group(1)) if m else None
    return wp_infobox(qids, "wp_metro.json", read, "metro populations")


def wp_infobox(qids, cache, read, what):
    """{qid: read(the lead section's wikitext of its English Wikipedia article), or None} -- 50 articles a request
    (cached in local/map/raw/<cache>)"""
    path = os.path.join(RAW, cache)
    have = json.load(open(path)) if os.path.exists(path) else {}
    need = sorted({q for q in qids if q and re.match(r"^Q\d+$", q) and q not in have})
    titles = {}
    for i in range(0, len(need), 400):
        vals = " ".join("wd:" + q for q in need[i:i + 400])
        for b in wdnames.sparql(f"""PREFIX schema: <http://schema.org/> SELECT ?item ?t WHERE {{ VALUES ?item {{ {vals} }}
            ?a schema:about ?item . ?a schema:isPartOf <https://en.wikipedia.org/> . ?a schema:name ?t . }}"""):
            titles[b["t"]["value"]] = b["item"]["value"].rsplit("/", 1)[-1]
    todo = sorted(titles)
    for i in range(0, len(todo), 50):
        for attempt in range(6):
            try:
                r = requests.get("https://en.wikipedia.org/w/api.php", headers={"User-Agent": UA["User-Agent"]}, timeout=120, params={
                    "action": "query", "prop": "revisions", "rvprop": "content", "rvslots": "main", "rvsection": "0",
                    "format": "json", "formatversion": "2", "titles": "|".join(todo[i:i + 50])})
                if r.status_code == 200:
                    break
                print("wikipedia", r.status_code, "- retrying", flush=True)
            except requests.RequestException as e:
                print("wikipedia", type(e).__name__, "- retrying", flush=True)
            time.sleep(20 * (attempt + 1))
        else:
            raise SystemExit("wikipedia failed")
        res = r.json()["query"]
        back = {n["to"]: n["from"] for n in res.get("normalized", [])}
        for page in res["pages"]:
            q = titles.get(page["title"]) or titles.get(back.get(page["title"], ""))
            text = page.get("revisions", [{}])[0].get("slots", {}).get("main", {}).get("content", "")
            if q:
                have[q] = read(text) if text else None
        for t in todo[i:i + 50]:
            have.setdefault(titles[t], None)
        json.dump(have, open(path, "w"))
        print(f"  wikipedia {what} {min(i + 50, len(todo))}/{len(todo)}", flush=True)
        time.sleep(0.5)
    for q in need:
        have.setdefault(q, None)
    json.dump(have, open(path, "w"))
    return {q: have.get(q) for q in qids}


def wp_visitors(qids):
    """{qid: [visitors a year, the year or None] its English Wikipedia article's infobox gives (visitation_num,
    visitors...), or None}"""
    def read(text):
        m = re.search(r"\|\s*(?:visitation_num|visitation|visitors_num|annual_visitors|visitors|annual_visitation)\s*=([^\n|]*)", text)
        if not m:
            return None
        v = re.sub(r"^\s*(?:over|more than|about|around|approx(?:imately|\.)?|c(?:a)?\.|est(?:imated|\.)?)\s*", "", m.group(1), flags=re.I)
        n = infobox_number(v)
        y = re.search(r"\|\s*(?:visitation_year|visitors_year|visitation_date)\s*=\D*((?:19|20)\d\d)", text) or re.search(r"\b((?:19|20)\d\d)\b", m.group(1))
        return [n, int(y.group(1)) if y else None] if n and n >= 1000 else None
    return wp_infobox(qids, "wp_visitors.json", read, "visitors")


def level(n, steps):
    """1, 2 or 3: n reaches steps[0], steps[1] or neither (None: 3)"""
    return 1 if n is not None and n >= steps[0] else 2 if n is not None and n >= steps[1] else 3


def wd_passengers(codes):
    """{IATA code: [passengers a year, the year]} -- Wikidata's (P3872, the airport's item by its code, P238): the
    most of its last five years' counts (so not a year of the pandemic), cached in local/map/raw/wd_passengers.json"""
    path = os.path.join(RAW, "wd_passengers.json")
    if os.path.exists(path):
        return json.load(open(path))
    P = ("PREFIX p: <http://www.wikidata.org/prop/> PREFIX ps: <http://www.wikidata.org/prop/statement/> "
         "PREFIX pq: <http://www.wikidata.org/prop/qualifier/>\n")
    years = collections.defaultdict(dict)
    for i in range(0, len(codes), 300):
        vals = " ".join(f'"{c}"' for c in codes[i:i + 300])
        for b in wdnames.sparql(P + f"""SELECT ?iata ?n ?date WHERE {{ VALUES ?iata {{ {vals} }} ?item wdt:P238 ?iata .
                ?item p:P3872 ?s . ?s ps:P3872 ?n . ?s pq:P585 ?date }}"""):
            y, n = int(b["date"]["value"][:4]), float(b["n"]["value"])
            c = years[b["iata"]["value"]]
            c[y] = max(c.get(y, 0), n)
    out = {}
    for c, ys in years.items():
        last = max(ys)
        y = max((y for y in ys if y > last - 5), key=lambda y: ys[y])
        out[c] = [int(ys[y]), y]
    json.dump(out, open(path, "w"))
    return out


# SEASONAL AIRPORTS (2026-12-16, the user's: "from airports remove only seasonally operational such as pecs"): an airport
# whose every passenger flight is a seasonal one -- by the English Wikipedia's "Airlines and destinations" (its article
# by the code's Wikidata item, P238): each airline's destinations after a bold "Seasonal:" (or "Seasonal charter:")
# mark are seasonal, the rest -- before any mark, after "Charter:" -- the year's; none of the year's, some seasonal:
# out. An airport with no article or no such section stays (SEASONAL_BY_HAND: those known so). Cached in
# local/map/raw/wiki_airports.json ({code: [title, "seasonal-only" | "year-round" | "none" | "no-section", year's, seasonal]}).
SEASONAL_BY_HAND = {"PEV"}   # (Pécs-Pogány: no English article; seasonal charters only -- the user's example)


def _wiki_section_seasons(text):
    def clean(t):
        t = re.sub(r"<!--.*?-->", "", t, flags=re.S)
        t = re.sub(r"<ref[^>/]*/>", "", t)
        t = re.sub(r"<ref[^>]*>.*?</ref>", "", t, flags=re.S)
        while True:                                          # (templates out, innermost first -- the destination list's kept, as «...»)
            u = re.sub(r"\{\{[^{}]*\}\}", lambda m: ("«" + m.group(0)[2:-2] + "»") if re.match(r"\{\{\s*airport[ -]?dest", m.group(0), re.I) else "", t)
            if u == t:
                break
            t = u
        return re.sub(r"\[\[(?:[^\]|]*\|)?([^\]|]*)\]\]", r"[[\1]]", t)
    m = re.search(r"^==\s*Airlines?\s*(?:and|&)\s*destinations\s*==\s*$", text, re.M | re.I)
    if not m:
        return "no-section", 0, 0
    sec = text[m.end():]
    n = re.search(r"^==[^=]", sec, re.M)
    sec = sec[:n.start()] if n else sec
    c = re.search(r"^===\s*Cargo", sec, re.M | re.I)
    sec = clean(sec[:c.start()] if c else sec)
    pairs = []
    tm = re.search(r"«([^«»]*)»", sec)
    if tm:
        cells = tm.group(1).split("|")[1:]
        step = 3 if re.search(r"3rdcol", tm.group(1), re.I) else 2
        cells = [x for x in cells if not re.match(r"\s*\w+\s*=", x)]
        pairs = [(cells[i], cells[i + 1]) for i in range(0, len(cells) - 1, step)]
    elif "{|" in sec:
        for r in re.split(r"\n\|-", sec):
            cs = [x for line in r.split("\n") if line.startswith("|") and not line.startswith("|}") for x in line[1:].split("||")]
            if len(cs) >= 2:
                pairs.append((cs[0], cs[1]))
    Q = chr(39) * 3
    yr = se = 0
    for _, dest in pairs:
        lab = None
        for x in re.findall(r"\[\[[^\]]*\]\]|'''[^']+'''", dest):
            if x.startswith(Q):
                lab = x.strip(chr(39)).strip(": ").lower(); continue
            if x.lower().startswith(("[[file:", "[[image:")):
                continue
            if lab and "seasonal" in lab: se += 1
            else: yr += 1
    return ("seasonal-only" if se and not yr else "year-round" if yr else "none"), yr, se


def wiki_seasons(codes):
    """{IATA code: [title, kind, year's destinations, seasonal ones]} (SEASONAL AIRPORTS above)"""
    path = os.path.join(RAW, "wiki_airports.json")
    have = json.load(open(path)) if os.path.exists(path) else {}
    need = sorted(c for c in codes if c not in have)
    titles = {}
    for i in range(0, len(need), 300):
        vals = " ".join(json.dumps(c) for c in need[i:i + 300])
        for b in wdnames.sparql(f"""PREFIX schema: <http://schema.org/> SELECT ?c ?t WHERE {{ VALUES ?c {{ {vals} }} ?i wdt:P238 ?c .
                ?a schema:about ?i ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?t }}"""):
            titles.setdefault(b["c"]["value"], b["t"]["value"])
    ua = {"User-Agent": wdnames.UA["User-Agent"]}
    ts = sorted(set(titles.values()))
    text = {}
    for i in range(0, len(ts), 10):                          # (ten a request, slowly: Wikipedia's rate limit)
        for k in range(8):
            r = requests.get("https://en.wikipedia.org/w/api.php", headers=ua, timeout=60, params={"action": "query", "prop": "revisions",
                             "rvprop": "content", "rvslots": "main", "format": "json", "formatversion": 2, "redirects": 1, "titles": "|".join(ts[i:i + 10])})
            if r.status_code != 429:
                break
            time.sleep(10 * (k + 1))
        q = r.json()["query"]
        red = {x["from"]: x["to"] for x in q.get("redirects", [])}
        norm = {x["from"]: x["to"] for x in q.get("normalized", [])}
        got = {pg["title"]: pg["revisions"][0]["slots"]["main"]["content"] for pg in q["pages"] if pg.get("revisions")}
        for t in ts[i:i + 10]:
            u = red.get(norm.get(t, t), norm.get(t, t))
            if u in got:
                text[t] = got[u]
        time.sleep(1.5)
    for c in need:
        t = titles.get(c)
        have[c] = [t, *(_wiki_section_seasons(text[t]) if t in text else ("no-text", 0, 0))]
    if need:
        json.dump(have, open(path, "w"), ensure_ascii=False)
    return {c: have.get(c) for c in codes}


def infobox_number(v):
    """an infobox value as a number: '130.000', '39,105,000<ref>...</ref>', '{{formatnum:1234}}', '1.2 million' -> int | None"""
    v = re.sub(r"<!--.*?-->|<ref[^>]*/>|<ref[^>]*>.*?</ref>", " ", v)
    v = re.sub(r"\{\{\s*formatnum:\s*([^}|]+)[^}]*\}\}", r"\1", v)
    v = re.sub(r"\{\{[^}]*\}\}|&nbsp;", " ", v).strip()
    m = re.match(r"^~?\s*(\d+(?:\.\d+)?)\s*million\b", v, re.I)
    if m:
        return int(float(m.group(1)) * 1e6)
    return num(v)


DISTRICT = re.compile(r"(?<!urban )(?<!rural )\b(district|ward|borough|neighbou?rhood|quarter|arrondissement|subdistrict|suburb|mahalle|kecamatan|kelurahan|barangay|locality of India)\b", re.I)
CITY = re.compile(r"\b(city of|big city|large city|million city|prefecture-level city|county-level city|sub-provincial city|highly urbanized city|"
                  r"city designated|independent city|urban municipality|municipal corporation|municipality of|commune of|commune in|"
                  r"city in the|locality of Mexico|charter city|metropolitan city|special city|core city|satellite city|"
                  r"provincial capital|prefectural capital|state capital|national capital|county seat|town of|town in)\b", re.I)


# (2026-12-06) a place kept by its core in GREATER_ROUND is no district of it either (Khimki, Lytkarino by Moscow:
# Wikidata only "city or town")
# (2026-12-10, user) towns of their own by a big city, which Wikidata's classes do not call a city: Hub by Karachi
# (in another province), Ferozewala by Lahore
NOT_DISTRICT = {"Q2580069", "Q5445217", "Q6433723", "Q2657702"}
KEPT_BY_CORE = set().union(*(v[1] for v in GREATER_ROUND.values()), *GREATER_KEPT.values(), NOT_DISTRICT)


def districts(rows):
    """a place that is a district of a much bigger city (Istanbul's, Tokyo's wards, New York's boroughs: OSM maps
    them as cities of their own) is dropped: one within 2.5 km x sqrt(population / 100,000) of a city of a million or
    more (by the municipal counts), under a fifth of its size, and not a capital -- unless Wikidata's classes for it
    say it is a city or municipality of its own and not a district (Kawasaki, Saitama and Chiba by Tokyo; Kunshan by
    Suzhou; the Ruhr's cities are each other's neighbours, none a district). A bigger one there (Harbin's Daoli, a
    million people) only when Wikidata calls it a district. rows are sorted biggest first."""
    from scipy.spatial import cKDTree
    import geo
    xyz = geo.to_xyz(np.array([[r["lon"], r["lat"]] for r in rows]))
    tree, cand = cKDTree(xyz), {}
    for r, p in zip(rows, xyz):
        if r["population_municipal"] < 1_000_000:
            continue
        km = 2.5 * (r["population_municipal"] / 1e5) ** 0.5
        for j in tree.query_ball_point(p, 2 * np.sin(km / geo.R_KM / 2)):
            o = rows[j]
            if o is not r and o["population_municipal"] < r["population_municipal"] and o["capital"] != "country" and o["wikidata"] not in KEPT_BY_CORE:
                cand.setdefault(j, (r["name"], o["population_municipal"] < 0.2 * r["population_municipal"]))
    classes = wd_classes([rows[j]["wikidata"] for j in cand])
    drop = set()
    for j, (core, small) in cand.items():
        cl = classes.get(rows[j]["wikidata"]) or []
        if any(DISTRICT.search(c) for c in cl) or (small and not any(CITY.search(c) for c in cl)):
            drop.add(j)
    print(len(drop), "of", len(cand), "places by a bigger city dropped as its districts:",
          ", ".join(f'{rows[j]["name"]} ({cand[j][0]})' for j in sorted(drop)[:40]), "...", flush=True)
    return [r for j, r in enumerate(rows) if j not in drop]


# a PART of a city, whatever its distance to the centre: a suburb, a ward, a city's district (China's urban districts,
# Turkey's), a South African township, a region of Brasília -- by Wikidata's classes, when none of them is a settlement
# of its own (Üsküdar is "municipality of Turkey, town, city": kept). Its population is a part's, not a city's.
PART = re.compile(r"\b(suburb|neighbou?rhood|quarter|ward|barangay|mahalle|South African township|township of China|district of Turkey|"
                  r"district of China|subdistrict in China|sub-provincial district|administrative region of the Federal District|district of Taiwan)\b", re.I)
SETTLEMENT = re.compile(r"\b(city|town|human settlement|village|metropolis|urban|settlement)\b", re.I)


NOT_PART = {"Q206116", "Q205942"}   # (2026-12-02: Yalova, across the gulf from İstanbul, a province's seat; Gebze -- a "district of Turkey" by its classes and within İstanbul's reach (proper_by_parts), a city of 400,000 in Kocaeli)


def city_parts(rows):
    """the rows without the parts of a city (PART); a capital stays (a country's or a state's: Dong Hoi's item is a ward)"""
    classes = wd_classes([r["wikidata"] for r in rows])
    def part(r):
        cl = classes.get(r["wikidata"]) or []
        return not r["capital"] and r["wikidata"] not in NOT_PART and any(PART.search(c) for c in cl) and not any(SETTLEMENT.search(c) and not PART.search(c) for c in cl)
    drop = [r for r in rows if part(r)]
    print(len(drop), "places dropped as parts of a city:", ", ".join(r["name"] for r in drop[:30]), "...", flush=True)
    return [r for r in rows if not part(r)]


# A CHINESE CITY'S TOWNS (2026-11-26): a "town of China" (a township-level town) lying in a city's municipal district,
# or straight in a city on the map (Dongguan and Zhongshan have no districts: their towns are their parts), is counted
# in that city's people already -- Humen, Chang'an, Shishan, Dali were cities of their own in the Pearl River Delta. A
# town in a county the map does not show stays (a county seat on its own). By Wikidata's P131 and its classes.
TOWN = "town of China"


def city_towns(rows):
    """the rows without the Chinese towns that are a mapped city's parts (TOWN)"""
    classes = wd_classes([r["wikidata"] for r in rows])
    towns = [r for r in rows if not r["capital"] and TOWN in (classes.get(r["wikidata"]) or [])]
    up = wd_located_in([r["wikidata"] for r in towns])
    pc = wd_classes(sorted({q for v in up.values() for q in v}))
    mapped = {r["wikidata"] for r in rows if r["wikidata"]}
    drop = {id(r) for r in towns if any(p in mapped or any("district" in c.lower() for c in pc.get(p) or []) for p in up.get(r["wikidata"], []))}
    print(len(drop), "of", len(towns), "Chinese towns dropped as a city's parts:", ", ".join(r["name"] for r in towns if id(r) in drop)[:300], "...", flush=True)
    return [r for r in rows if id(r) not in drop]


def cities(where):
    els = json.load(open(os.path.join(RAW, "osm_places.json")))["elements"] + json.loads(json.dumps(EXTRA_PLACES))
    for e in els:
        if (q := CITY_ITEM.get(f"node/{e['id']}")):
            e["tags"]["wikidata"] = q
    need = sorted({e["tags"]["wikidata"] for e in els if num(e["tags"].get("population")) is None and re.match(r"^Q\d+$", e["tags"].get("wikidata", ""))})
    print(len(els), "OSM cities and towns;", len(need), "without a population tag but with a Wikidata item", flush=True)
    wdp = wd_population(need)
    caps = sorted({e["tags"]["wikidata"] for e in els if (e["tags"].get("capital") in ("yes", "2") or e["tags"].get("admin_level") == "2")
                   and re.match(r"^Q\d+$", e["tags"].get("wikidata", ""))})
    wdcap = wd_population(caps)                            # (a capital: the larger of OSM's count and Wikidata's)
    rows, seen = [], {}
    for e in els:
        t = e["tags"]
        pop, src, year = num(t.get("population")), "osm", (t.get("population:date") or t.get("source:population") or "")[:4] or None
        if pop is None and wdp.get(t.get("wikidata")):
            pop, year = wdp[t["wikidata"]]; src = "wikidata"
        osm = f"{e.get('type', 'node')}/{e['id']}"
        if pop is None and (CITY_POPULATION.get(t.get("wikidata")) or CITY_POPULATION.get(osm)):
            pop, src, year = CITY_POPULATION.get(t.get("wikidata")) or CITY_POPULATION[osm], "set", None
        cap = "country" if t.get("capital") in ("yes", "2") or t.get("admin_level") == "2" else "state" if t.get("capital") == "4" else None
        if cap == "country" and wdcap.get(t.get("wikidata")) and wdcap[t["wikidata"]][0] > (pop or 0):
            pop, year = wdcap[t["wikidata"]]; src = "wikidata"   # (a capital's node can be its old town: Muscat's)
        if pop is None or (pop < min(MIN_POP, *MIN_POP_BY.values()) / URBAN_FACTOR and cap != "country" and t.get("wikidata") not in ALSO_CITIES) or not (t.get("name") or t.get("name:en") or t.get("int_name")):
            continue
        r = {"name": t.get("name") or t.get("name:en") or t.get("int_name"), "_tags": t, "population": pop, "population_municipal": pop, "population_source": src,
             "population_year": year if year and year.isdigit() else None, "place": t.get("place"), "capital": cap,
             "wikidata": t.get("wikidata"), "osm": osm, "lon": e["lon"], "lat": e["lat"]}
        k = t.get("wikidata") or f"{t.get('name')}|{round(e['lat'], 1)}|{round(e['lon'], 1)}"
        if k in seen:                                      # (the same city twice: keep the city over the town, then the bigger)
            o = seen[k]
            if (o["place"] == "city", o["population"]) >= (r["place"] == "city", r["population"]):
                continue
        seen[k] = r
    # each city's floor: its continent's (a state's own: Russia's European oblasts, Istanbul's; else its country's)
    T = json.load(open(os.path.join(ROOT, "local/map/full/world.topo.json")))["objects"]
    cont = {g["properties"]["iso"]: g["properties"].get("continent") for o in ("countries", "regions") for g in T[o]["geometries"] if "iso" in g["properties"]}
    seen = {k: r for k, r in seen.items() if r["osm"] not in NOT_CITIES}
    vs = list(seen.values())
    for r, c, g in zip(vs, *where(np.array([r["lon"] for r in vs]), np.array([r["lat"] for r in vs]))):
        r["_cc"], r["_rg"] = c, g
        r["_floor"] = 0 if r["wikidata"] in ALSO_CITIES or r["osm"] in ALSO_CITIES else MIN_POP_BY.get(cont.get(g) or cont.get(c), MIN_POP)
    mw = wd_population([r["wikidata"] for r in vs if r["_cc"] in MUNICIPAL_BY_WIKIDATA and r["wikidata"]])
    for r in vs:
        w = mw.get(r["wikidata"]) if r["_cc"] in MUNICIPAL_BY_WIKIDATA else None
        if w and w[0] > r["population"]:
            r["population"] = r["population_municipal"] = w[0]
            r["population_source"], r["population_year"] = "wikidata", w[1]
    seen = {k: r for k, r in seen.items() if r["population"] >= r["_floor"] / URBAN_FACTOR or r["capital"] == "country"}
    urban = wp_urban([r["wikidata"] for r in seen.values()])
    # (2026-12-12, the user: Gatineau with Ottawa's 1,068,821) ONE URBAN FIGURE OF TWO CITIES: a neighbour's urban area
    # (Ottawa's on Gatineau's page, Elda-Petrer's on both), or a count copied from one article to another (Suzhou's on
    # Wuxi's, Waco's and Cedar Rapids' one figure) -- taken by the biggest alone: two cities of one exact count (not a round
    # one), or of one round count within SHARED_KM
    by_u = collections.defaultdict(list)
    for r in seen.values():
        if urban.get(r["wikidata"]): by_u[urban[r["wikidata"]]].append(r)
    shared = set()
    for v, rs in by_u.items():
        if len(rs) < 2: continue
        near = v % 1000 == 0 and any(abs(a["lon"] - b["lon"]) + abs(a["lat"] - b["lat"]) < SHARED_KM / 111 for a in rs for b in rs if a is not b)
        if v % 1000 or near:                              # (the biggest of them keeps it: the area is its -- Ottawa's, Seattle's)
            shared |= {r["wikidata"] for r in sorted(rs, key=lambda r: -r["population_municipal"])[1:]}
    if shared:
        print(f"cities: {len(shared)} with an urban figure of another city's too, not taken:", ", ".join(sorted(str(r.get("name") or r.get("_tags", {}).get("name")) for r in seen.values() if r["wikidata"] in shared)[:16]), file=sys.stderr)
        urban = {q: v for q, v in urban.items() if q not in shared}
    metro = wp_metro([r["wikidata"] for r in seen.values() if not urban.get(r["wikidata"]) and r["population_municipal"] >= 50_000
                      and r["_cc"] not in CITY_PROPER_BY_DISTRICTS | URBAN_FACTOR_BIG_NOT])
    # (a metro figure is a region's: Dallas-Fort Worth's, Rhine-Neckar's -- it goes to the region's MAIN city alone, so
    #  not to a place with a bigger one within METRO_KM: Fort Worth, Mannheim's neighbours, Secunderabad, Gdynia)
    vs = list(seen.values())
    lon, lat, mun = (np.radians([r["lon"] for r in vs]), np.radians([r["lat"] for r in vs]), np.array([r["population_municipal"] for r in vs]))
    def main_city(r):
        a, b = np.radians(r["lon"]), np.radians(r["lat"])
        d = 2 * 6371 * np.arcsin(np.sqrt(np.sin((lat - b) / 2) ** 2 + np.cos(b) * np.cos(lat) * np.sin((lon - a) / 2) ** 2))
        return not np.any((d < METRO_KM) & (mun > r["population_municipal"]))
    by_q = {r["wikidata"]: r for r in vs}
    metro = {q: v for q, v in metro.items() if v and main_city(by_q[q]) and q not in METRO_NOT}
    proper_by_parts(seen, {g["properties"]["iso"]: g["properties"].get("population") for g in T["regions"]["geometries"] if "iso" in g["properties"]}, urban)
    dsum = wd_districts([r["wikidata"] for r in seen.values() if r["_cc"] in CITY_PROPER_BY_DISTRICTS])
    for r in seen.values():                                    # the urban population where Wikipedia gives one that is
        u = urban.get(r["wikidata"])                           # bigger (and not absurdly: a district's article can carry
        m = r["population_municipal"]                          # the whole city's)
        cc, _ = r.pop("_cc", None), r.pop("_rg", None)
        if r["population_source"] == "city-proper":            # (proper_by_parts's)
            continue
        if cc in CITY_PROPER_BY_DISTRICTS and r["wikidata"] not in CITY_PROPER_NOT:
            d = dsum.get(r["wikidata"]) or 0
            proper, whole = max(u or 0, d), max(m, d)    # (the whole: OSM's tag can be an old count -- Guangzhou's 14 million)
            if proper:
                r["population"], r["population_source"], r["population_year"] = min(proper, whole), "city-proper", None
            continue
        big = m >= URBAN_FACTOR_BIG[0] and cc not in URBAN_FACTOR_BIG_NOT
        if u and m < u <= (URBAN_FACTOR_BIG[1] if big else URBAN_FACTOR) * m:
            r["population"], r["population_source"], r["population_year"] = u, "wikipedia-urban", None
        elif not u and cc not in URBAN_FACTOR_BIG_NOT and (mt := metro.get(r["wikidata"])) and m < mt <= METRO_FACTOR[big] * m:
            r["population"], r["population_source"], r["population_year"] = mt, "wikipedia-metro", None
        if (p := CITY_POPULATION.get(r["wikidata"]) or CITY_POPULATION.get(r["osm"])):
            r["population"], r["population_source"], r["population_year"] = p, "set", None
    rows = sorted([r for r in seen.values() if r.pop("_floor") <= r["population"] or r["capital"] == "country"], key=lambda r: -r["population"])
    cc, rc = where(np.array([r["lon"] for r in rows]), np.array([r["lat"] for r in rows]))
    # the names: English (OSM's name:en, else Wikidata's English label, else its name), and the one in its country's
    # official language, where that is another
    en = wdnames.english([r["wikidata"] for r in rows])
    for r, c, g in zip(rows, cc, rc):
        t = r.pop("_tags")
        # (a node named for another item and renamed: its own name is its settlement's -- Arroyo de la Miel, not Benalmádena)
        local = None if r["osm"] in CITY_ITEM and r["wikidata"] in CITY_NAMES else wdnames.local_name(t, c)
        r["name"] = CITY_NAMES.get(r["wikidata"]) or CITY_NAMES.get(r["osm"]) or t.get("name:en") or en.get(r["wikidata"]) or local or t.get("name")
        r["name_local"] = local if local and local != r["name"] else None
        r["country"], r["region"] = CITY_PLACE.get(r["wikidata"], (c, g))
    rows = city_towns(city_parts(districts(rows)))
    national_capitals(rows, where)
    # (2026-12-12) a state of another country -- the shapes' finding for a city on a border, or in a country of no
    # states drawn (Vaduz in St. Gallen, Monaco in Provence): none; a state set by hand stays (the list's `keep`)
    wrong = [r for r in rows if r.get("region") and r.get("country") and not r["region"].startswith(r["country"] + "-")]
    for r in wrong:
        r["region"] = None
    if wrong:
        print(f"cities: {len(wrong)} with a state of another country, left without:", ", ".join(r["name"] for r in wrong[:12]), file=sys.stderr)
    rows = greater(rows)
    by = collections.Counter(r["population_source"] for r in rows)
    for r in rows:
        r["population"] = round_pop(r["population"])
    path = citiescsv.PATH
    # (a state's capital only where the map has the country's states: none in Israel, Lebanon, Madagascar... -- 2026-11-28)
    stated = {r["country"] for r in rows if r.get("region")}
    # (a Chinese county's seat, 县, written with the whole county's count -- a town of 30,000 with 300,000 -- is no city
    #  of that size: left out up to COUNTY_MAX; a bigger one kept and named, to be looked at -- 2026-11-28)
    big = [r for r in rows if r["country"] == "CN" and (r.get("name_local") or "").endswith("县") and r["population"] > COUNTY_MAX]
    n = len(rows)
    rows = [r for r in rows if not (r["country"] == "CN" and (r.get("name_local") or "").endswith("县") and r["population"] <= COUNTY_MAX)]
    print(f"  {n - len(rows)} Chinese county seats (县) left out; kept, over {COUNTY_MAX:,}:", ", ".join(f"{r['name']} {r['name_local']} {r['population']:,}" for r in big) or "none")
    seats = region_capitals()
    for r in rows:
        if not r["capital"] and (r["wikidata"] in STATE_CAPITAL or r["wikidata"] in seats.get(r.get("region") or "", ())):
            r["capital"] = "state"
        if r["capital"] == "state" and (r["country"] not in stated or r["country"] in NO_STATE_CAPITALS or r["wikidata"] in NOT_STATE_CAPITAL):
            r["capital"] = ""
    import cityrivers                                       # (the rivers each sits on: 2026-12-19)
    on = cityrivers.rivers_of(rows)
    for r in rows:
        r["rivers"] = on.get(r.get("wikidata") or r["name"]) or None
    citiescsv.write([wdnames.drop_unread({**r, "name": "/".join([r["name"]] + ([CITY_ALIAS[r["wikidata"]]] if r["wikidata"] in CITY_ALIAS else []))}) for r in rows], path, coord=lambda v: round(v, COORD_DECIMALS) + 0.0)   # (grouped by country, and state: citiescsv.py)
    # (where each figure came from -- osm, wikidata, wikipedia-urban, wikipedia-metro, city-proper, set -- and the
    #  municipal count it replaced: tests/map/popcheck.py --spill reads it)
    json.dump({r["osm"] or r["wikidata"]: [r["population_source"], r["population_municipal"]] for r in rows}, open(os.path.join(RAW, "city_sources.json"), "w"))
    print(f"data/map/{path}.<main|more>.csv: {len(rows)} cities of {MIN_POP:,}+ ({', '.join(f'{v:,}+ in {k}' for k, v in MIN_POP_BY.items())}; population from {dict(by)})", flush=True)


# the same place twice (twice()): words that only wrap a name ("archaeological excavations of Pompeii", "Castle Clinton
# National Monument", "wreck of the RMS Titanic") -- and a kind, the building of a place named as itself ("Devín
# Castle" and the village Devín, "Karnak Temple Complex" and Karnak)
WRAP = {"the", "of", "and", "in", "at", "complex", "compounds", "national", "monument", "monuments", "park", "memorial",
        "archaeological", "excavations", "site", "sites", "ruins", "area", "associated", "wreck", "rms", "historic",
        "historical", "ancient", "city", "kingdom", "unesco", "world", "heritage"}
BUILDING = {"castle", "citadel", "fortress", "fort", "palace", "temple", "cathedral", "abbey", "church", "mosque",
            "monastery", "pyramid"}
TWICE_KM = 3.0      # (two such names this near: one place)
CITY_KM = 10.0      # a monument named as a city this near is the city (Wikidata's Athens is an archaeological site too)


def twice(out, why):
    """the monuments without the cities (named as a city of data/map/cities.csv near) and without the second of a place
    named twice (WRAP, BUILDING): of a name and its wrapping the better known kept (its visitors the larger of the two),
    of a place and its building the building -- unless the place is twice as well known"""
    import unicodedata
    from scipy.spatial import cKDTree
    fold = lambda s: unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower().strip()
    words = lambda s: frozenset(re.findall(r"[a-z0-9]+", fold(s)))
    xy = lambda r: (r["lon"] * np.cos(np.radians(r["lat"])), r["lat"])
    cities = citiescsv.read()
    ct = cKDTree([xy({"lon": float(c["lon"]), "lat": float(c["lat"])}) for c in cities])
    drop, gone = set(), []
    for i, r in enumerate(out):
        if any(fold(r["name"]) in (fold(cities[j]["name"]), fold(cities[j]["name_local"]), *map(fold, cities[j]["aka"].split(" / "))) for j in ct.query_ball_point(xy(r), CITY_KM / 111)):
            drop.add(i); why["a city's own item"] += 1
    t = cKDTree([xy(r) for r in out])
    fame = lambda r: r.get("wikipedias") or 0
    for i, j in sorted(t.query_pairs(TWICE_KM / 111)):
        if i in drop or j in drop:
            continue
        a, b = out[i], out[j]
        wa, wb = words(a["name"]), words(b["name"])
        if not wa or not wb or not (wa <= wb or wb <= wa):
            continue
        short, long_ = (i, j) if len(wa) < len(wb) or (len(wa) == len(wb) and fame(a) >= fame(b)) else (j, i)
        extra = words(out[long_]["name"]) - words(out[short]["name"])
        if extra <= WRAP:                                      # (the same, wrapped: the better known, with the count)
            keep, lose = (short, long_) if fame(out[short]) >= fame(out[long_]) else (long_, short)
            if (out[lose].get("visitors") or 0) > (out[keep].get("visitors") or 0):
                out[keep]["visitors"], out[keep]["visitors_year"] = out[lose]["visitors"], out[lose].get("visitors_year")
        elif len(extra - WRAP) == 1 and extra - WRAP <= BUILDING:   # (a place and its building)
            keep, lose = (short, long_) if fame(out[short]) > 2 * fame(out[long_]) else (long_, short)
        else:
            continue
        drop.add(lose); gone.append(f"{out[lose]['name']} ({out[keep]['name']})"); why["the same place twice"] += 1
    print(len(gone), "monuments the same as another:", ", ".join(gone[:40]), "...", flush=True)
    return [r for i, r in enumerate(out) if i not in drop]


def monuments(where):
    rows = json.load(open(os.path.join(RAW, "wd_visitors.json")))
    classes = json.load(open(os.path.join(RAW, "wd_classes.json")))
    kinds = [(k, set(qs)) for k, qs in KINDS]
    NOTS = set(NOT)
    items = collections.defaultdict(list)
    for b in rows:
        items[b["item"]["value"].rsplit("/", 1)[-1]].append(b)
    feats, why = [], collections.Counter()
    for q, bs in items.items():
        # the count: the preferred statements if any, else all; the latest year among them (then the largest)
        pref = [b for b in bs if b["rank"]["value"].endswith("PreferredRank")] or bs
        best = max(pref, key=lambda b: (int(b.get("year", {}).get("value", 0) or 0), float(b["visitors"]["value"])))
        v = float(best["visitors"]["value"])
        if v < MIN_VISITORS:
            why["under 100,000 a year"] += 1
            continue
        types = {t.rsplit("/", 1)[-1] for b in bs for t in b.get("types", {}).get("value", "").split() if t}
        up = set().union(*(set(classes.get(t, {})) | {t} for t in types)) if types else set()
        kind = next((k for k, qs in kinds if up & qs), None)
        if kind is None:
            why["not a monument (by its classes)"] += 1
            continue
        if (up & NOTS) and kind not in STRONG:
            why["a museum, park, venue... first"] += 1
            continue
        if re.match(r"^Q\d+$", best["itemLabel"]["value"]):
            why["no name"] += 1
            continue
        if CATALOGUE.fullmatch(best["itemLabel"]["value"]):
            why["only a number (KV62)"] += 1
            continue
        m = re.match(r"Point\(([-\d.eE]+) ([-\d.eE]+)\)", best["coord"]["value"], re.I)     # (WDQS: Point, QLever: POINT)
        if not m:
            continue
        lon, lat = float(m.group(1)), float(m.group(2))
        osm = ("way/" + best["osmway"]["value"]) if "osmway" in best else ("relation/" + best["osmrel"]["value"]) if "osmrel" in best else None
        feats.append((lon, lat, {"name": best["itemLabel"]["value"], "kind": kind, "visitors": int(v),
                                 "visitors_year": int(best["year"]["value"]) if best.get("year") else None, "wikidata": q, "osm": osm}))
    # ...and the well-known ones, counted or not: by how many Wikipedias write about them (local/map/raw/wd_famous.json)
    have, fame = {p["wikidata"] for _, _, p in feats}, {}
    famous = json.load(open(os.path.join(RAW, "wd_famous.json")))
    for r in famous:
        if r["kind"] == "heritage" and r["n"] < MIN_HERITAGE_WIKIPEDIAS:   # (a World Heritage Site's lesser parts)
            continue
        if r["item"] in have or not r.get("label") or re.match(r"^Q\d+$", r["label"]):
            continue
        if CATALOGUE.fullmatch(r["label"]):
            why["only a number (KV62)"] += 1
            continue
        o = fame.get(r["item"])
        if o is None or (o["kind"] == "heritage" and r["kind"] != "heritage"):   # (the telling kind over "heritage")
            fame[r["item"]] = r
    for q, r in fame.items():
        m = re.match(r"Point\(([-\d.eE]+) ([-\d.eE]+)\)", r["coord"], re.I)
        if m:
            feats.append((float(m.group(1)), float(m.group(2)), {"name": r["label"], "kind": r["kind"], "wikipedias": r["n"], "wikidata": q}))
    # ...and the ones wanted all the same (ALSO_MONUMENTS)
    for q, (name, kind, lon, lat, n, osm) in ALSO_MONUMENTS.items():
        if q not in have and q not in fame:
            feats.append((lon, lat, {"name": name, "kind": kind, "wikipedias": n, "wikidata": q, "osm": osm}))
    # (a cave is in its own list now -- code/tools/map/caves.py, data/map/caves.csv, 2026-12-11: not a monument too)
    import lists
    caves = {r["wikidata"] for r in lists.rows("caves") if r.get("wikidata")} if lists.exists("caves") else set()
    why["a cave (its own list)"] = sum(p["wikidata"] in caves for _, _, p in feats)
    feats = [f for f in feats if f[2]["wikidata"] not in caves]
    # (and so is a bridge -- code/tools/map/bridges.py, data/map/bridges.csv, 2026-12-11: its ends, kind and length there)
    bridges = {r["wikidata"] for r in lists.rows("bridges") if r.get("wikidata")} if lists.exists("bridges") else set()
    why["a bridge (its own list)"] = sum(p["wikidata"] in bridges for _, _, p in feats)
    feats = [f for f in feats if f[2]["wikidata"] not in bridges]
    for _, _, p in feats:
        p["name"] = MONUMENT_NAMES.get(p["wikidata"], p["name"])
    langs = {}
    for r in famous:
        langs[r["item"]] = max(langs.get(r["item"], 0), r["n"])
    for _, _, p in feats:
        p.setdefault("wikipedias", langs.get(p["wikidata"]))
    # (a count where Wikidata has none: the English Wikipedia's infobox)
    wp = wp_visitors([p["wikidata"] for _, _, p in feats if not p.get("visitors")])
    for _, _, p in feats:
        if not p.get("visitors") and wp.get(p["wikidata"]):
            p["visitors"], p["visitors_year"] = wp[p["wikidata"]]
            why["(a count from Wikipedia)"] += 1
    why["well known (Wikipedias), no visitor count"] = sum(not p.get("visitors") for _, _, p in feats)
    feats.sort(key=lambda f: (-(f[2].get("visitors") or 0), -(f[2].get("wikipedias") or 0)))
    cc, rc = where(np.array([f[0] for f in feats]), np.array([f[1] for f in feats]))
    local = wdnames.local_labels([(p["wikidata"], c) for (_, _, p), c in zip(feats, cc)])   # (its name in its country's language)
    for (_, _, p), l in zip(feats, local):
        p["name_local"] = l if l and l != p["name"] else None
    out = [{**p, "lon": lon, "lat": lat, "country": c, "region": g} for (lon, lat, p), c, g in zip(feats, cc, rc)]
    out = twice(out, why)
    # (its level: by its visitors -- or, with no count, by how many Wikipedias write about it; the first first)
    for r in out:
        r["level"] = level(r["visitors"], MONUMENT_LEVELS) if r.get("visitors") else level(r.get("wikipedias"), FAME_LEVELS)
    out.sort(key=lambda r: (r["level"], -(r.get("visitors") or 0), -(r.get("wikipedias") or 0)))
    path = "data/map/monuments.<main|more>.csv"
    write_points([wdnames.drop_unread(dict(r)) for r in out], MONUMENT_COLUMNS, "monuments")
    print(f"{path}: {len(out)} monuments ({dict(collections.Counter(r['kind'] for r in out).most_common())};",
          f"by level {dict(sorted(collections.Counter(r['level'] for r in out).items()))}); left out: {dict(why)}", flush=True)


def airports(where):
    """the airports with scheduled flights abroad: OurAirports' airports with scheduled service whose routes
    (OpenFlights') reach MIN_INTL_DESTINATIONS airports in other countries or more; a large one 2 or more (or any,
    if it is newer than the routes)"""
    import csv
    ap = {}
    with open(os.path.join(RAW, "ourairports.csv"), newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            if r["type"] in ("large_airport", "medium_airport") and r["scheduled_service"] == "yes" and r["iata_code"]:
                ap[r["iata_code"]] = r
    abroad, routed = collections.defaultdict(set), set()
    with open(os.path.join(RAW, "openflights_routes.dat"), encoding="utf-8", errors="replace") as f:
        for line in f:
            x = line.rstrip("\n").split(",")
            if len(x) >= 5:
                routed.update((x[2], x[4]))
                if x[2] in ap and x[4] in ap and ap[x[2]]["iso_country"] != ap[x[4]]["iso_country"]:
                    abroad[x[2]].add(x[4]); abroad[x[4]].add(x[2])
    # (a large airport with flights to 2 or more airports abroad -- or newer than the routes (2014), like Berlin's)
    keep = [r for c, r in ap.items() if len(abroad[c]) >= MIN_INTL_DESTINATIONS
            or (r["type"] == "large_airport" and (len(abroad[c]) >= 2 or c not in routed))]
    seasons = wiki_seasons(sorted(r["iata_code"] for r in keep))
    gone = sorted(r["iata_code"] for r in keep if r["iata_code"] in SEASONAL_BY_HAND or (seasons.get(r["iata_code"]) or [None, ""])[1] == "seasonal-only")
    keep = [r for r in keep if r["iata_code"] not in gone]
    print(f"{len(gone)} airports of seasonal flights only left out: {' '.join(gone)}", flush=True)
    pax = wd_passengers(sorted(r["iata_code"] for r in keep))
    keep.sort(key=lambda r: -pax.get(r["iata_code"], [0])[0])
    lon, lat = np.array([float(r["longitude_deg"]) for r in keep]), np.array([float(r["latitude_deg"]) for r in keep])
    cc, rc = where(lon, lat)
    out = [{"name": r["name"], "lon": x, "lat": y, "iata": r["iata_code"], "icao": r["icao_code"] or r["gps_code"] or None,
            "city": r["municipality"] or None, "level": level(pax.get(r["iata_code"], [None])[0], AIRPORT_LEVELS),
            "passengers": pax.get(r["iata_code"], [None])[0],
            "country": c or r["iso_country"], "region": g}
           for r, x, y, c, g in zip(keep, lon.tolist(), lat.tolist(), cc, rc)]
    path = citiescsv.AIRPORTS
    citiescsv.write_airports([{**r, "lon": round(r["lon"], COORD_DECIMALS) + 0.0, "lat": round(r["lat"], COORD_DECIMALS) + 0.0} for r in out], path)   # (grouped by country)
    print(f"{path}: {len(out)} international airports ({sum(r['passengers'] is not None for r in out)} with a passenger count;",
          f"by level {dict(sorted(collections.Counter(r['level'] for r in out).items()))})", flush=True)


def main():
    where = Where()
    parts = sys.argv[1:] or ["cities", "monuments", "airports"]
    if "cities" in parts:
        cities(where)
    if "monuments" in parts:
        monuments(where)
    if "airports" in parts:
        airports(where)


if __name__ == "__main__":
    main()
