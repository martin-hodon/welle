# stories -- report

## Structure
14 files, 2995 lines; flat folder, extension-less
animated (143) -- animated films by studio, `Title [year]: characters, plot`
books (651) -- books by genre (#genre, `=author`), fables, fairy-tale collections, series with characters + plot
cartoon (64) -- TV cartoons by studio/channel (=Hanna-Barbera, =Marvel, =Jetix, =Disney)
comics (77) -- DC / Marvel heroes + villains (no studio headers), Stan Lee era block
computer_games (76) -- game titles by genre, no years
fairy-tales (93) -- fairy tales by type/origin, Lang colour books (mostly empty), Afanasyev with morals
ideas (6) -- 6 first names, no context
inspiration (13) -- derivation chains (robin hood -> zorro -> batman)
manga (100) -- manga series with characters, settings, One Piece arcs
movies (558) -- live-action films by genre, `[year]`
movies-fairy-tales (64) -- fairy-tale films by country (Czech/Slovak focus)
mythology (755) -- myths by culture: gods as family lines `A + B => C`, creatures, heroes, Greek genealogy + myth summaries
shows (242) -- TV series by genre with characters
story (193) -- archetypes (Vogler, Dramatica, Propp, 12 archetypes), Reiss desires, genres, hero's journey, ATU + Thompson indexes

conventions
- `#genre/culture` top, `=studio/author/collection` sub (books, cartoon, fairy-tales, shows, mythology none); books:461 `=Neil Gaiman: + American Gods ...` header carries items
- year brackets: `[year]` animated, movies, movies-fairy-tales; `(year)` books, cartoon, manga, shows; mixed in movies (222 fixed, 335, 553-558 still `()`)
- `!Name` villain only in animated + movies; books/manga/shows use `- antagonists:` instead
- `*` before titles (animated, books, movies, movies-fairy-tales) -- meaning undefined in files
- `- characters:` vs `characters:` (no dash) mixed: cartoon:23-28, manga:2-3 + 46-99, shows:62, 105
- mythology: `+` couple, `=>` offspring, `+1..+7` Zeus's wives in order, `[Epithet]` (Poseidon [Hippios]); #Roman uses 2-space indent `  Terra=Gaia` (only indent in folder)
- separators `--` (fairy-tales, story `--major`), `###` (movies:515) and empty `#` (books:647) as unnamed headers
- stubs: `todo` (movies-fairy-tales 13,19,23,41,42,46), `Title:` empty (books, movies), empty headers (fairy-tales:15, 59-71; story:56)

## Applied fixes (check with `git diff -- stories`)
rule: ordinary-word typos; proper names only where the same file has the correct spelling elsewhere
fairy-tales:23  birgs -> birds
fairy-tales:79  daugter -> daughter
movies-fairy-tales:15  pricess fall in live -> princess fall in love
movies-fairy-tales:16  falls in live in human worls -> falls in love in human world
animated:46  Raia -> Raya
animated:104  loggeres -> loggers
animated:107  pidgeon -> pigeon
manga:81  `Aoi Kunieda,  Aoi Kunieda` -> `Aoi Kunieda`  (doubled)
books:247  baloon -> balloon
books:278  John Warson -> John Watson
books:305  scientists travels -> scientist travels
books:389  pursue of Horn -> pursuit of Horn
books:422  fight again Cinder King -> fight against Cinder King
books:448  werewolfs -> werewolves
books:491  vengence -> vengeance
movies:199  `[1998: killer` -> `[1998]: killer`
movies:222  `(2016)` -> `[2016]`
movies:296  elfs -> elves
movies:462  #superher -> #superhero
mythology:19  Innana -> Inanna
mythology:81  `+ - Sphinx` -> `+ Sphinx`
mythology:84  Helios (son) -> Helios (sun)
mythology:224  Hectos -> Hector
mythology:265  Colchys -> Colchis
mythology:342  secude -> seduce
mythology:344, 348  Laelops -> Laelaps
mythology:354  king Crean -> king Creon
mythology:557  gold board -> gold boar
mythology:603  Godesses -> Goddesses
mythology:663  Condeferacy -> Confederacy
story:80  immitation -> imitation

## Errors (proposed, not applied)
### books
books:216  `Pride and Prejudice ... (1815)` -> `(1813)`
books:495  `Bílá nemoc (1936)` -> `(1937)`
books:130  `Hans Christian Andersen (1835-1837)` -> `(1835-1872)`  -- Ugly Duckling 1843, Snow Queen 1844, Match Girl 1845
books:209  `Don Quixote (1615)` -> `(1605-1615)`  -- two parts
books:254  `Santer kills Klekih-petra` -> `Rattler kills Klekih-petra`  -- Santer kills Intschu-tschuna + Nscho-tschi
books:255-256  Winnetou II/III summaries = 1964/65 film plots (Forrester, Rollins) ?  -- novel: Ribanna marries Old Firehand
books:116  The Pied Piper is in Deutsche Sagen, not Kinder- und Hausmärchen
books:94  Donkeyskin = Perrault verse tale 1694, not in Mother Goose Tales 1697 ?
books:269  `gorilla Kerchak` -> `ape Kerchak` ?  -- gorilla is Disney
books:540  Pinocchio (1882) -> (1883) ?  -- book edition; serial 1881-83
books:614  Hermine Granger -> Hermione Granger  -- English name
books:525  `- Childhood's End (1953)` indented under Rama  -- separate novel
books:352  The Dying Earth - Jack Vance: missing (1950)
### movies
movies:388 + 392  Star Wars character lists swapped: IV-VI = Luke, Leia, Han, Vader, Jabba; I-III = Anakin, Padmé, Jar Jar, Dooku
movies:319  Hook (1991) under #Disney live-action  -- TriStar/Sony, not Disney
movies:349  Deathly Hallows [2010] -> Part 1 [2010] + Part 2 [2011]
movies:248 + 260  `#adventure` header twice
movies:515  `###` unnamed header (list of romcoms without years)
### animated
animated:130  `#Studio Ghibli: Hayao Miyazaki`: Whisper of the Heart (135, Kondō), Arrietty (140, Yonebayashi), From Up on Poppy Hill (141, Gorō Miyazaki) not directed by Hayao
animated:22  Pumba -> Pumbaa
animated:124  Legend of the Guardians -> add [2010]
animated:29  `!Kronk` ?  -- henchman who turns good
### cartoon / comics / games
cartoon:12  `Tom and Jerry (1980)` -> `(1940)` ?  -- 1980 = Comedy Show revival
comics:62  `Captain Marvel = Carol Danvers` in Stan Lee 1961-1972 block -> `Captain Marvel = Mar-Vell (1967)`; Carol Danvers = Captain Marvel only since 2012
comics:41, 51, 58  Scott Lang (1979), Justin Hammer (1979), Pyro (1981) postdate Stan Lee block 1961-1972
comics:10, 33  no `=DC` / `=Marvel` headers (Namor + Captain America sit after DC block)
computer_games:72  `Elder Scrolls (Skyrim)` under MMORPG  -- Skyrim single-player RPG; Elder Scrolls Online = MMORPG
### manga
manga:91  `My Hero Academia (2014-)` -> `(2014-2024)`  -- ended Aug 2024
manga:45  `Hunter x Hunter (1998-2012, unfinished)` -> `(1998-, hiatus)`  -- chapters 2014-2024
manga:80  `Beelzebub (2009-2015)` -> `(2009-2014)`
manga:2  Kakarrot -> Kakarot
### shows
shows:37  `The Wheel of Time (2021-2023)` -> `(2021-2025)`  -- season 3 2025
shows:186  `Spin City (1996-2000)` -> `(1996-2002)`
shows:230  `The Rookie (2018-2022)` -> `(2018-)`  -- still running
shows:36  `The Witcher (2019-2023)` -> `(2019-)`  -- season 4 2025
shows:56  `Doctor Who (2005-2023)` -> `(1963-1989, 2005-)`
shows:26  The Queen's Gambit under #Fantasy  -- drama
shows:164  Felicity Smoke -> Smoak; :167 Catilin -> Caitlin; :170 Alex Denvers -> Danvers; :172 Nora Darkh -> Darhk; :123 Macgyver -> MacGyver
### movies-fairy-tales
movies-fairy-tales:4  Tale of Tsar Saltan [1967] -> [1966] ?
movies-fairy-tales:29  `Fantaghirò I-IV [1991-1994]` -> `I-V [1991-1996]`
### mythology
mythology:12  `Enki/Ea + Ninhursag => Marduk (water) + Ninurta` -> Marduk = Enki + Damkina (Babylon, chief god); Ninurta = Enlil + Ninlil/Ninhursag
mythology:42  `Set + Nephthys => Anubis` -> usual version `Osiris + Nephthys => Anubis`
mythology:38  Shu + Tefnut from Atum alone (Heliopolis) ?  -- Hathor only as `hand of Atum`
mythology:164  `Hesperus + ? => Daedalion + Ceyx` -> `Eosphorus/Phosphorus (morning star)`  -- Ovid Met. 11
mythology:212  `Sparta: Menelaus + Agamemnon, Achilles ...` -> `Greeks (Achaeans):`  -- Agamemnon = Mycenae
mythology:239  `Ten Labours of Heracles` lists 12 -> `Twelve Labours (10 + 2 not accepted)`; 282 says Twelve
mythology:465  `Shesha ... mount of Vishnu` -> `bed of Vishnu`  -- vahana is Garuda (466)
mythology:484  `Lakshmi ... on elephant` -> `on lotus, vahana owl`  -- elephants flank (Gaja Lakshmi)
mythology:503  Rakshasa under Asura ?  -- separate class
mythology:623  Philosopher's stone under #Slavic Heroes  -- European alchemy
mythology:634  Gorloise -> Gorlois
mythology:636  `Morgause + Lot => Gawain + Mordred` -> Mordred = Arthur + Morgause (Malory)
### story
story:5  `narrative role (Campbell)` -> `(Vogler, after Campbell)`  -- 8 archetypes from The Writer's Journey
story:36  `Jung's 12 archetypes` -> `12 archetypes (Mark + Pearson, after Jung)`
story:117-126  hero's journey misses `Approach to the inmost cave`, `Resurrection`; `Return back` -> `Return with the elixir` (Vogler 12 stages) [REVIEW: ? -- Vogler also has `The road back` (stage 10); `Return back` may stand for it, so add `Resurrection` + `Return with the elixir` after it rather than rename]

## Duplicates / misplaced
books:1-3 `#Chinese fairy tales` (dog + cat, Great bell) = fairy-tales:2 + 29
books:100-128 Grimm list vs fairy-tales:21-26 (Six Swans, Jorinde, Sweet Porridge); books:192-194 Lang vs fairy-tales:36-70 Lang colour books
fairy-tales:7-8 Cinderella, Snow White repeated at 39, 57 (type list vs Lang list)
story:191-193 `#Characters` Protagonist/Antagonist = story:17-18
mythology:51 + 81 Sphinx; 50 Bennu vs 144 Phoenix (same motif, fine) 
mythology:610 Baba Yaga vs fairy-tales:9, 90
Pokémon: cartoon:16 (anime) + computer_games:66; Shaman King cartoon:52 + manga:51; One Piece manga:5 + shows:240
DuckTales/Disney: cartoon:59-63 vs comics:6-8 (same characters) vs story:50-54 (archetype examples)
Robin Hood: mythology:662, inspiration:1, animated:14, movies:134
Ella Enchanted movies:34 (comedy) vs books:478; Ever After only in movies-fairy-tales:64 -- fairy-tale films split over movies #Fantasy and movies-fairy-tales
movies:530-539 Karl May films vs books:253-260 (plots in books are film plots)
mythology #Hindu/#Jewish/#Christian vs culture/religion; mythology:740-747 vs culture/holidays:2-9
ideas (6 bare names) -- unclear purpose, maybe life/names

## Gaps (general knowledge)
books: Dante Divine Comedy, Victor Hugo Les Misérables, Moby-Dick, Bulgakov Master and Margarita, García Márquez One Hundred Years of Solitude, Agatha Christie (Poirot) under #crimi, Terry Pratchett Discworld, Douglas Adams Hitchhiker's Guide
animated: Pixar Cars (2006), WALL-E (2008), Up (2009); Ghibli Nausicaä (1984), Grave of the Fireflies (1988)
movies: The Godfather (1972), Indiana Jones Dial of Destiny (2023)
mythology: Mesopotamian Enuma Elish / Tiamat, Aztec Huitzilopochtli + Tlaloc, Inca Viracocha + Inti
story: three-act structure, Freytag's pyramid, Chekhov's gun; ATU 327A Hansel and Gretel, 333 Red Riding Hood, 510A Cinderella; ATU ranges 750-2399
computer_games: Civilization, Zelda, Street Fighter / Mortal Kombat (fighting genre missing)

## Reorganization proposals
small (minutes each)
1. movies:388/392 swap the two Star Wars character lists
2. define `*` (read? favourite?) once at top of each file or drop it
3. one year bracket for the folder (`[year]` like animated/movies) -- books, cartoon, manga, shows use `()`
4. `!Name` villain marker or `- antagonists:` -- pick one; add `- ` to bare `characters:` lines (cartoon:23-28, manga, shows:62/105)
5. comics: add `=DC` (before 10) and `=Marvel` (before 33) headers; put post-1972 characters only in the second Marvel block
6. merge movies `#adventure` (248 + 260); name `###` (515) and books `#` (647)
7. delete story:191-193 (covered by 17-18); fill or delete empty Lang colour-book headers (fairy-tales:59-71)
larger
8. fairy tales in one place: fairy-tales = tale list by type (ATU), books = collections/authors; move books:1-3 and fairy-tales Grimm/Lang duplicates accordingly
9. screen: movies-fairy-tales into movies `#fairy tale` (or move movies fairy-tale titles there); cartoon + shows #Animated in one file; animated stays films
10. mythology: split by culture is fine; move #Christian (739-747) next to culture/holidays or keep and cross-reference; Philosopher's stone (623) + Elementals (751-755) -> #European/alchemy
11. ideas + inspiration -> one `writing` file with story (archetypes/narrative), or ideas -> life/names
## Review: 55 proposals checked, 0 marked wrong, 1 marked uncertain [2026-10-19]
