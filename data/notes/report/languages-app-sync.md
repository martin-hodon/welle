# languages -> apps/deutsch sync (2026-10-19)

owner request: words in welle/languages missing in /store/apps/deutsch (e.g. luire, pesant, cordon) -> add them to the app
done in ~/store/apps/deutsch (+ the identical copy apps/multiverse/lang), not committed; check: `git -C ~/store/apps/deutsch diff --stat`

## Result
candidates: 3719 welle words (de 2120, es 556, zh 476, fr 198, ru 194, pl 175) after dropping idioms, names, abbreviations, grammar notes, spelling variants
concepts: 1594 new concepts in the index, 1573 after the 21 dinosaur genera moved to zh/names.txt (below) (concepts/*) -- N 1086, V 321, AN 149, AV 12, INT 8, CON 6, PAR 5, PHR 4, PRE 2, P 1
- most in: life/animals 245, humans/food-cooking 90, life/plants 89, natural-world/matter-energy 88, life/body 77, cognitive/will-character 69, humans/family-social 65, cognitive/emotion 64
mappings: 3732 welle words placed -- 2259 on new concepts, 1473 as extra words of existing concepts (synonyms, register variants)
new dictionary lines per language (every new concept said in all 8 where the language has a usual word):
  de +2586 | en +1966 | es +1909 | fr +1805 | it +1904 | pl +1778 | ru +1699 | zh +2101
index: 11999 -> 13593 -> 13572 concepts; checks: words.py 0 problems for en es fr it pl ru zh, check.py de all lines read, concepts.py 0 problems; world check 16 problems = same as before (cast names)
irregular tables: fr +8 verbs (luire, reluire, médire, enfreindre, découdre, recoudre, rabattre, atteler)

## How (helpers, all checked by the app's own parsers)
1. map: 12 helpers decided per welle word -> existing concept / new concept / skip
2. review: 6 reviewers -> 249 merges (synonyms, aspect pairs), 63 renames, 102 remaps of wrong mappings
3. write: 39 helpers wrote the lines per language (README format: article, plural, forms, IPA/pinyin, FREQ)
4. merge at the end of the concept's section in <lang>/<topic>.txt; 49 German duplicates removed (welle ss spelling = existing ß words)

## Still not in the app (by design)
idioms + phrases (de 80, zh 73, es 20), proper names (zh 27 countries + Halloween, de 98, es 35), abbreviations (de 61), grammar notes (de 41)
-> proposal from languages.md stands: idioms as their own app type
rest (~150): owner words rejected as wrong or rare (below), notation only (`verfügen über`, `je.. desto..`, `r|s Keks`), Smurf names
lists: languages-missing-<lang>.txt (regenerated after the sync)

## Chinese-only names (owner 2026-10-19)
names that are international everywhere except Chinese stay OUT of the concept index: apps/deutsch/zh/names.txt (`伦敦 [Lúndūn] = Londýn -- note`, documented in zh/README.md "Names", not read by words.py)
- 33 people (_people + Ježiš, Eva), 32 cities (mestá), 24 dinosaur genera (dinosaury; the 21 that were concepts removed from the index + all 8 languages, 恐龙 dinosaurus stays a concept), 12 geologic eras/periods, Plejády
- pinyin added for the people (welle has none) and capitalized for names; welle `.` between name parts written `·` (the Chinese separator)
- notes where the Chinese form is not a transliteration: 孔子, 埃及艳后 (epithet; 克利奥帕特拉 is the transliteration), 东京, dinosaurs (Latin meaning + 龙), eras (part transliterated, part translated)
- countries (štáty, 26) stay in languages-missing-zh.txt: the app has countries as concepts (humans/countries.txt), so they would be concepts in all languages

## welle/languages errors found on the way (owner to fix in the word lists)
misplaced language:
- pl лист (plachta) @ polski/abstract/shape:13: not Polish (Cyrillic)
- ru s Trapez/e (lichobežník) @ russkiy/abstract/shape:38: German text in the Russian list
- pl s Trapez/e (lichobežník) @ polski/abstract/shape:37: German text in the Polish list
- ru r Rhombus/Rhomben (kosoštvorec) @ russkiy/abstract/shape:39: German text in the Russian list
- pl r Rhombus/Rhomben (kosoštvorec) @ polski/abstract/shape:38: German text in the Polish list
- pl r Quader (kváder) @ polski/abstract/shape:43: German text in the Polish list
- pl e Pyramide/n (ihlan) @ polski/abstract/shape:44: German text in the Polish list
- ru e Spitze/n (špička) @ russkiy/abstract/shape:27: German text in the Russian list
- pl e Spitze/n (špička) @ polski/abstract/shape:27: German text in the Polish list
- ru e Kante/n (hrana) @ russkiy/abstract/shape:28: German text in the Russian list
- pl e Kante/n (hrana) @ polski/abstract/shape:28: German text in the Polish list
- pl стержень (tyč) @ polski/abstract/shape:8: not Polish (Cyrillic)
- pl доска (doska) @ polski/abstract/shape:14: not Polish (Cyrillic)
- pl сеть (sieť) @ polski/abstract/shape:15: not Polish (Cyrillic)
- pl квадрат (štvorec) @ polski/abstract/shape:18: not Polish (Cyrillic)
- de Reise- (cestovný) @ deutsch/economy/services:10: combining prefix, not a word
- ru сарделька (sardela) @ russkiy/life/_animalia/ichthyes:9: sausage, not the fish
- ru мерна (mrena) @ russkiy/life/_animalia/ichthyes:14: not a Russian word
- ru s Murmeltier (svišť) @ russkiy/life/_animalia/mammalia:41: German word, not Russian
- zh 枣树 (datľovník) @ chinese/life/stromy:21: jujube, not date palm
- zh 枣树 (datľovník) @ chinese/life/stromy:21: jujube, not date palm
wrong or loose Slovak gloss / wrong foreign word (helpers' notes):
- sužovať: pl przygnębiać = deprimovať, skľučovať (nie sužovať = trápiť)
- zakrádať sa: pl grasować = prehŕňať sa, rozbíjať sa (nie zakrádať sa)
- naplniť povrch: es colmar = naplniť po okraj (nie povrch)
- trhlina: de s Leck = netesné miesto, kadiaľ niečo uniká
- hľadisko: hľadisko exists only as viewpoint; Zuschauerraum is the auditorium
- zbytočné reči: Slovak gloss zbytočné reči: Umschweife are really okolky (beating about the bush)
- natrafiť: Slovak gloss natrafiť does not fit: unterlaufen means a mistake slips in
- odpudzujúci: gemein means mean/base (podlý), not odpudzujúci
- žgrliť: žgrliť is rare/colloquial (cf. žgrloš); owner's gloss kept as the concept.
- zneužívať: Ausbeuten means exploit (vykorisťovať), not just zneužívať.
- strata: perdición je skôr záhuba, zánik; blízke je len strata
- strúhadlo: strúhadlo na ceruzky je orezávač, nie strúhadlo
- operadlo: Armlehne je opierka rúk, nie operadlo (operadlo je Lehne)
- štica: štica nie je bežné slovo, správne je asi čupryna
- nákladný: nákladný je v aplikácii "drahý"; freight/cargo = nákladný (vlak, loď), tu zapísané ako prepravný
- zdutý: blasiert nie je zdutý ale namyslený/ľahostajne presýtený; ID blazeovaný
- hej: 嗯 (èn) is "hm / uh-huh", not attention-getting hej; mapped to hmm
- ale nie!: 哎唷 and 哎哟 are the same interjection; both mapped to au
- sliepka: sliepka (hen) exists as an animal; here the silly-woman sense gets hlupana
- otrava: otrava (poisoning) exists; here the annoying-person sense gets dotieravec
- karta: karta exists as bank card; the playing card gets hracia karta
- strelec: chess bishop is "strelec", but N strelec exists as marksman; new ID šachový strelec
- pobrežný ľad: banquise is sea ice, Slovak morský ľad
- de owner entbehrlich: means dispensable, not replaceable @ deutsch/deutsch/moznosti:31
- de owner mulmig: means uneasy/queasy (not rotten); used under nepríjemný @ deutsch/deutsch/kultúra/estetika:38
- de owner astrein: means impeccable/above board, not top-class @ deutsch/abstract/value:11
- de owner bumsbar: vulgar slang for sexually available, wrong for this meaning @ deutsch/culture/sex:7
- de owner zähe: only the inflected form of zäh @ deutsch/nature/mass:32
- de owner entzwei: means in two pieces/broken, not half @ deutsch/abstract/count:17
- de owner einbiegen: means turn into (a street)/bend in, not fold over; used under odbočiť @ deutsch/change/shape:3
- de owner stutzig werden: a phrase (stutzig werden), wrote its verb stutzen @ deutsch/deutsch/akcia:217
- de owner bergen: means rescue/salvage or contain, not hide something @ deutsch/human/trust:79
- de owner geehrt: means honoured / dear (in a salutation), not respectable @ deutsch/human/trust:25
- de owner wennschon: only in fixed phrases (na wenn schon), not a conjunction meaning "hoci" @ deutsch/deutsch/jazyk/spojky:38
- de owner deshalb.. weil: deshalb means "preto" (therefore); the conjunction for pretože is weil @ deutsch/deutsch/jazyk/spojky:46
- de owner geboren sein: that is the state ("je narodený"); the event is geboren werden @ deutsch/life/life:38
- de owner Sporen: that is the plural of Sporn
- de owner Flipper: that is the pinball machine, a narrower thing than a gaming machine @ deutsch/deutsch/kultúra/hry:6
- de owner Popanz: means bogeyman / straw man, not a buffoon @ deutsch/pronoun:15
- de owner zubauen: means to build up / fill with buildings, not to add a part to a building
- de owner Pflicht-: a prefix (as in Pflichtfach), not a word @ deutsch/human/duty:35
- de owner Schläfer: means a sleeper (or sleeper agent), not the dormouse
- de owner Schleiche: the animal is the Blindschleiche, Schleiche alone is not used @ deutsch/life/_animalia/tetrapoda:21
- de owner Königsschlange: used for several snakes (also kingsnake), no clear boa meaning
- de owner verschwitzen: means to soak with sweat or to forget, not to sweat @ deutsch/life/physiology:11
- de owner bumsen gegen: bumsen is mostly the vulgar word for sex @ deutsch/life/movement:103
- de owner aufbinden: means to untie or tie up, not to tie to something @ deutsch/change/shape:37
- de owner Staubfaden: only the filament (thread) of a stamen, not the whole tyčinka; Staubblatt is the word
- de owner quarren: regional and rare, not a usual word for vrešťať @ deutsch/nature/sound:143
- es owner vajilla: means crockery, not the harness this concept has @ espanol/economy/gastro:33
- es owner piltrafa: means a scrap of poor meat or a wreck, not leftovers @ espanol/culture/jedlo:63
- es owner citrón: in Spanish citrón is the citron (cidra), not the lemon @ espanol/culture/jedlo:3
- es owner pajilla: vulgar slang in Spain (pajita is the word) @ espanol/economy/gastro:19
- es owner sarta: a string of things (beads, lies), not a plain cord @ espanol/abstract/pohyb:61
- es owner tanteo: means groping or trial-and-error, not an examination @ espanol/psychology/cognitive:34
- es owner hato: a bundle (of clothes) or a herd, not a backpack @ espanol/economy/tovar:40
- fr owner imaginé: only a participle in this sense; the adjective is imaginaire @ francais/human-story:32
- fr owner poivrer: it means only "to season with pepper", too narrow for ochutiť (assaisonner covers it) @ francais/human-food:53
- fr owner fr ignition: means the starting of a fire (allumage), not burning; the word for the process is combustion
- pl owner zresztą: means "besides, anyway", not "finally" @ polski/__polish-words:281
- pl owner myszkować: means to rummage/snoop about, not to track something down @ polski/__polish-words:546
- ru owner ажиотаж: means frenzied demand / hype, not speculation
- ru owner просек: not the nominative -- the noun is feminine, просека (просек is the genitive plural) @ russkiy/economy/agriculture:47
- ru owner езжать: not a living verb (only езживать/ездить exist); ездить and водить cover it
- ru owner грач: rook, not a raven (ворон is the raven) @ russkiy/life/_animalia/passeri:2
- zh owner 闹: a verb (to make a din), not an adjective; 吵闹 written instead @ chinese/life/senses:31
- zh owner 俗: means vulgar or folk, not 'common'; no word written @ chinese/abstract/importance:11
- zh owner 凡: a bound morpheme (every, ordinary), not a word on its own @ chinese/abstract/importance:12
- zh owner 巨: only attributive (巨大, 巨款), not a free adjective @ chinese/nature/_animals/tetrapoda:14
- zh owner 尽: bound prefix (尽量, 尽快), not a free adverb @ chinese/abstract/shape:18
- zh owner 善: classical/bound (善良), not a free modern adjective @ chinese/culture/ethics:2
- zh owner 简: bound morpheme (简单, 简化) @ chinese/life/thinking:11
- zh owner 污: bound morpheme (污水, 污染) @ chinese/human/communication:90
- zh owner 隐: bound morpheme (隐藏, 隐秘) @ chinese/human/communication:131
- zh owner 异: bound morpheme (异常, 大同小异) @ chinese/nature/_animals/dinosaury:14
- zh owner 末: bound noun (年末, 末尾), not used alone @ chinese/abstract/time:4
- zh owner 初: bound noun (年初, 初期), not used alone @ chinese/abstract/time:3
- zh owner 失: bound/literary (失去, 丧失) @ chinese/abstract/action:38
- zh owner 辈子: bound (needs 一); 一辈子 written instead @ chinese/life/spravanie:8
- zh owner 永: bound adverb/prefix (永远, 永恒) @ chinese/abstract/time:47
- zh owner 情: bound morpheme (感情, 爱情), not a free noun @ chinese/life/feeling:1
- zh owner 意: bound morpheme (意思, 意见) @ chinese/life/thinking:22
- zh owner 思: bound/literary (思考, 思想) @ chinese/life/thinking:27
- zh owner 色: bound in modern usage (红色, 颜色), not a free noun @ chinese/life/vision:1
- zh owner 鼓起: 鼓起 alone means bulge or muster, not dare; 鼓起勇气 written @ chinese/life/feeling:83
- zh owner 恭: bound morpheme (恭敬, 恭喜) @ chinese/life/feeling:116
- zh owner 禽肉: means poultry meat, not the birds @ chinese/culture/food/animal:4
- zh owner 水龙: not a hose (水龙头 is a tap, 水龙带 a hose) @ chinese/economy/industry:4
- zh owner 乳沟: means cleavage (the body), not the cut of a garment @ chinese/economy/cloth:19
- zh owner 访: a bound character (拜访 访问), not a free word @ chinese/human/society:14
- zh owner 女: a bound character (女人 女子), not a free noun @ chinese/human/family:5
- zh owner 伴: a bound character (伙伴 同伴), not a free noun @ chinese/human/family:10
- zh owner 客: a bound character (客人 来宾), not a free noun @ chinese/human/society:15
- zh owner 柿: a bound character; the free word is 柿子 @ chinese/culture/food/fruit:12
- zh owner 韭菜: that is garlic chives, a different plant @ chinese/culture/food/vegetable:37
- zh owner 肠仔: Cantonese/Hong Kong form, not standard Mandarin @ chinese/culture/food/animal:14
- zh owner 椒: a bound character (辣椒 甜椒), not a free noun @ chinese/culture/food/vegetable:10
- zh owner 毛虾: a tiny shrimp (mostly dried), not a prawn @ chinese/nature/_animals/hmyz:14
- zh owner 残害: means to persecute or harm cruelly, not to maim @ chinese/life/spravanie:5
- zh owner 诊: a bound character (诊断 门诊), not a free verb @ chinese/economy/health:6
- zh owner 休息室: a rest room or lounge, not a guest salon @ chinese/economy/construction:19
- zh owner 辨: a bound character (辨别 分辨), not a free verb @ chinese/abstract/information:3
- zh owner 学家: a suffix (科学家), not a word @ chinese/economy/education:4
- zh owner 赞: a bound character, not a verb on its own (only in 赞扬 赞美 点赞) @ chinese/human/communication:77
- zh owner 辩: a bound character, not a word on its own @ chinese/human/communication:35
- zh owner 恶煞: only inside the idiom 凶神恶煞, not a word on its own (恶魔 妖魔 are there) @ chinese/economy/religion:8
- zh owner 主义: only a suffix (-ism), not ideology @ chinese/culture/politics:53
- zh owner 权: a bound character, not a word on its own @ chinese/culture/politics:34
- zh owner 劳: a bound character (劳动 劳力), not a word on its own @ chinese/economy/work:4
- zh owner 虱: a bound character; the word is 虱子 @ chinese/nature/_animals/hmyz:31
- zh owner 臭猫: not the polecat (colloquially skunk or civet); polecat is 艾鼬 @ chinese/nature/_animals/cicavce-mäsožravce:14
- zh owner 啮齿: a verb (gnaw) and the order name only in 啮齿目; the animal is 啮齿动物 @ chinese/nature/_animals/cicavce:25
- zh owner 红猩猩: not the usual name (红毛猩猩; plain 猩猩 also means orangutan) @ chinese/nature/_animals/cicavce:43
- zh owner 水游蛇: not an established name; the colubrid snake is 游蛇 @ chinese/nature/_animals/tetrapoda:21
- zh owner 蚺: that is the boa family (红尾蚺 etc.), the anaconda is 森蚺 @ chinese/nature/_animals/tetrapoda:23
- zh owner 冠龙: that is Guanlong, a different genus; Corythosaurus is 盔龙 @ chinese/nature/_animals/dinosaury:12
- zh owner 脊背龙: not a standard name @ chinese/nature/_animals/dinosaury:20
- zh owner 母: as a word only the mother or a bound prefix (母鸡); the female animal is 雌 @ chinese/life/spravanie:10
notation: German lists write ss for ß (heiss, Strasse, Fussgänger) -- fine for a Swiss style, but the app uses ß

## app issues found (existing, not changed)
- N havran is the raven in other languages (Rabe, raven, corbeau); Slovak havran = rook, raven = krkavec -> rename concept to krkavec
- N riad carries harness words (Geschirr, harness, arnés, harnais); Slovak riad = dishes, harness = postroj -> split Geschirr into riad + postroj
- N vrecko = bag (Tüte); pocket now its own concept `vrecko na oblečení` -> maybe rename both: vrecko (taška) / vrecko (na oblečení)
- PHR pustiť (opposite of držať) holds the verb ru пустить -> should be V pustiť; PHR čím… tým (越…越) -> CON

## Follow-ups (not done)
- order.tsv: new words have no corpus rank (they sort last; most are FREQ 3 anyway) -- rerun code/tools/deutsch/order.py per language when the corpora are unpacked
- world/meaning: new concepts are not annotated (examples/sentences will not use them) -- same helper pass as the 2026-10-13 focus-only block
- native check of rare words (beetles, Polish/Russian IPA) -- helpers flagged them as best guesses
- multi-word verbs (faire des courbettes, hacer deporte) have no conjugation entry, as before in the app
- a temp git worktree is registered at scratchpad/headtree (baseline check); remove with `git -C ~/store/apps/deutsch worktree remove --force <path>`
