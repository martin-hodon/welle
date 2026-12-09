# apps -- report

## Structure
tracked: chess/ (17: board.js core.js pieces.js canvas.js game.html + 12 piece png), canvas/ (4 html: archimedes_trammel, aristotles_wheel, doppler, strokes), story/birds (37 lines, Slovak children's story + 13 hanzi), sk (Slovak xkb keyboard layout, 8 KB), index (search index, 864 KB)
untracked: data/ (index.py = notes index builder, index.html = SMILES drawer demo), libs/ (alasql.js, smiles-drawer.js), maps/parser.py (bz2 parser), corpus (13114 lines `lang|topic|slovak|hanzi|pinyin|...`, 849 KB), world maps (BlankMap-World.svg, World_Map_(political).svg, world.svg, world-50m.json.zip, equirec-2.htm)
deleted in working tree (not by this audit): apps/language/* (5), apps/multiverse/* (49) -- moved to ~/store/apps/{language,multiverse}

## Applied fixes
none

## Errors / issues
- index: was stale [29 May build, 11884 entries, typos fixed today still in] -> REBUILT [2026-10-19]: 12217 entries, apps/index + apps/data/index identical, built with a scratch copy of index.py that also skips report/, review/, *.zip (git diff -- apps/index)
- data/index.py keeps only lines splitting into exactly 2 parts on `': '` -> 31 note lines with a 2nd colon are silently missing from search; review/biology follows one-colon-per-line, so it indexes fully
- data/index.py skip regex `.*(apps|data|languages|pics...)` matches any path containing these words -> abstract/data is never indexed
- data/ + libs/ untracked: index.py (builds the tracked apps/index) and the SMILES demo are not in git
- git: 54 deletions (language, multiverse) pending -- commit or restore, else every status shows them

## Reorganization proposals
small
1. done: index rebuilt; to rebuild again add `report|review|\.zip` to skip_folders first (else it indexes the redo and crashes on files.zip after truncating the index)
2. fix skip regex to anchor folder names (`^(apps|data|languages|pics|report|review)/`) -> abstract/data indexed
3. commit the language/multiverse deletions (they live in ~/store/apps now)
larger
4. index.py: split on first `': '` only (`maxsplit=1`) instead of dropping lines -- or keep the one-colon rule everywhere
5. world maps + corpus (untracked, 7 MB) -> ~/store/apps/map or ~/store/apps/language (where their users live); keep apps/ for notes tools only (index builder, chess, canvas demos)
6. story/birds -> stories/ (it is a story, not an app); sk keyboard -> it/linux or configs

## Content review
chess/ -- 2-player hot-seat chess on canvas (drag & drop, promotion dialog, mate/stalemate end)
- core.js: colors, directions, fields, MovePart/GameMove, abstract Piece (visible fields -> standard + special moves -> check filter -> adjust)
- board.js: setup, do/undo move parts, isChecked via opponent visible fields, evaluateEnd (no legal move -> mate or stalemate)
- pieces.js: Pawn (step/double/capture/en passant/promotion x4), Bishop, Rook, Knight, Queen, King (castling to fixed c/d, g/f squares)
- canvas.js: drawing, mouse drag, move choice buttons; game.html: preloads 12 png, 75 px fields, New game button
- rules OK: knight 8 jumps, sliders stop at first piece, castling (king/rook unmoved, path empty incl. b-file, king not in/through/into check), promoted rook counts as moved, double step only unmoved pawn, mate vs stalemate
- rule gaps: en passant check-tested BEFORE victim removed (core.js:225-226 filter, then pieces.js adjustMoves adds capture) -> illegal EP through a rank pin allowed, legal EP capturing the checking pawn refused; no draw by insufficient material / 50-move / threefold repetition; no "check" message
- UI: release outside board -> piece stays glued to cursor; during promotion dialog board only faded (other pieces still movable); coords via e.x - offsetLeft (wrong when scrolled); handlers use global `canvas` not `this`; implicit globals `piece`/`color` (board.js:92, pieces.js:362, game.html:9-10); dead getForwardAllDirections (pushes nested array), dead keydown handler, restore() without save
canvas/archimedes_trammel.html -- trammel of Archimedes: 2 sliders on crossed rails, bar end traces ellipse
- math OK: constraint (x1-cx)^2+(y2-cy)^2=d^2, tracer at (3a,-2b) -> ellipse semi-axes 3d x 2d; steps 1 px in the slower coordinate (non-uniform angular speed, fine)
- erases by white overdraw (ghosts), fillStyle stays red after frame 1 (slider discs red), unused param otherCenter, implicit globals
canvas/aristotles_wheel.html -- wheel rolls 1 turn: rim (red), half-radius (green), hub (blue) loci
- PHYSICS WRONG: point angle uses +sin -> wheel spins backwards while moving right; red curve has cusps at the top, contact point slides at 2R*w (cycloid needs x = Rt - R sin t)
- inner R/2 circle (the paradox itself) not drawn; dead posX/posY/maxWaves (copied from doppler)
canvas/doppler.html -- source circling, emits a ring per frame (Mach ~0.5)
- `step + 1 % 360` precedence slip (step never wraps; harmless)
- ring radius `i*speed + step%speed` -> rings jump 6,6,6,6,1 px per frame instead of uniform 5 (wavefront speed not constant)
canvas/strokes.html -- freehand stroke split into straight/curved segments (red line, cyan curve, green start/centroid marks)
- crash: mouseup without prior mousedown (fresh page) -> segment [undefined] -> TypeError at :134
- calculateAngle normalization dead (`> 2*PI` never true) -> angle in [0,2pi) side of pi set by atan2 seam, not by bend side
- dead: thresholds :23-24, random rgb :145-147, calculateSize/average/calculateAngles/getDirection/distanceToLine/angle(); angle() reassigns a const; implicit globals (length, sameLine, ...); no mouseleave end
- all 4 canvas pages put <script> inside <canvas> fallback (works, invalid structure); strokes OK there
story/birds -- Slovak children's story (Sofia + grandma: awl/beak, flight, geese, woodpecker, crops/scarecrow, swans' island nest) + header of 13 hanzi with bird radicals (9 x 隹, 4 x 鸟); facts plausible
- 10 spelling/grammar slips + ~12 missing commas before subordinate clauses; unclosed quote :14
sk -- custom xkb "Slovak" 8-level layout: L1/L2 US-like (digits on Shift), L3/L4 Cyrillic (RAlt), L5 Arabic, L6 IPA/extra (RCtrl), L7/L8 Greek; dead keys for Slovak diacritics; keypad digits fixed + hex b-f
- Unicode comments checked OK (＆＜＞ ə θ ʒ æ ʃ ð ɲ ŋ); Greek 24/24, Arabic 28/28 complete
- Cyrillic: no г (ghe), no ё; х twice (h, x); `Nosymbol` typo; stray `W` at q L6; F1-F12 all voidsymbol (kills F-keys incl. Ctrl+Alt+Fn VT switch -- intentional?); hex keypad lacks `a`; backslash/bar only on LSGT (unreachable on ANSI boards)
- header says install to /usr/share/X11/xkb/symbols as `sk` -> overwrites stock Slovak file, lost on xkeyboard-config update
maps/parser.py -- streams central-america OSM .bz2, shortens tags (node->n, lat->x ...), drops version/timestamp + source/addr/tiger/created_by tags, rewrites .bz2
- verified on its output (/home/martin/store/data/central-america.xml.bz2, 1.30 GB vs 1.31 GB input): 99 k="source" tags in first 20 MB -> source filter never matched
- last line (`</osm>`) never written; chunk boundary lines glued; lat->x/lon->y inverted axis naming; non-raw `\-\:` escapes (SyntaxWarning 3.12+); one BZ2Decompressor (fails on multistream bz2)
data/index.py -- builds `term|description|file` index from `Term: description` note lines (see Errors / issues above)
- 4 index rows carry `|` inside description (Gonane, Sterol, Tau, West-East) -> 4-5 fields; files never closed, no encoding; glob needs trailing slash on arg; prints every match
data/index.html -- CORRECTION to Structure: not a search page; SMILES chemical-structure drawer demo (input + Render -> canvas + svg) on libs/smiles (SmilesDrawer, draw(data,target,theme,infoOnly) API matches); title "Data"; no parse error callback; comment "Clean the input" but no cleaning
- no file in the repo reads apps/index or data/index; libs/alasql (448 KB) referenced by nothing
equirec-2.htm -- d3 v3 equirectangular world map, countries greedily colored (category10, neighbor max+1)
- BROKEN: loads world-50m.json, only world-50m.json.zip present; d3.json fails on file:// anyway (needs http server); CDN-only libs (offline blank)
- d3-geo-projection loaded but unused (equirectangular is core v3); `self.frameElement` bl.ocks leftover; scale 153 leaves ~20 px side margins (1000/2pi = 159.2 fills)
heads only: corpus (13114 rows `lang|topic|sk|hanzi|pinyin|bool|bool|kind|`), index = data/index (12217 rows), BlankMap-World.svg (Wikimedia blank map, CSS-styled), World_Map_(political).svg (1920x975 Inkscape), world.svg (Simplemaps MIT), world-50m.json.zip (1 file, 744 KB topojson), libs/smiles (SmilesDrawer bundle + README), libs/alasql (alasql.js + LICENSE)

## Errors (proposed)
chess
- chess/core.js:225-226 `filter(isMoveValid)` then `adjustMoves` -> `moves = this.adjustMoves(moves); moves = moves.filter(i => this.isMoveValid(i));` -- en passant victim must be off the board during the check test
- chess/canvas.js:66-67 `isPieceMoving = false; drawGame()` inside `if (newField != null ...)` -> move both after the if -- release outside the board leaves piece dragging without button
- chess/canvas.js:83 showMoveChoices -> add `this.isActive = false;` (and `this.isActive = true;` in hideMoveChoices :99) -- board is only faded, other moves still possible during promotion choice
- chess/canvas.js:126-127 `x - this.htmlElement.offsetLeft` with e.x -> pass `e.offsetX, e.offsetY` -- wrong field when page scrolled
- chess/canvas.js:121 notification -> append `(this.board.isChecked(this.board.activeColor) ? " Check!" : "")` -- check never announced
- chess/board.js:150 evaluateEnd -> add halfmove clock (50-move), position-key counter (threefold), insufficient material (K v K, K+B/N v K) -- draw rules missing
- chess/board.js:92 `for (piece of this.pieces)` -> `for (var piece of this.pieces)` -- implicit global; same pieces.js:362, game.html:9-10 (`for (const color of`, `for (const piece of`)
- chess/core.js:165 `directions.push(this.getForwardDiagonalDirections())` -> `directions.push(...this.getForwardDiagonalDirections())` -- nested array (method unused: or delete)
- chess/core.js:2 `columnDirection` -> `rowDirection` -- value is the forward row step
- chess/canvas.js:141 `fillRect(0, 0, 800, 800)` -> `fillRect(0, 0, this.htmlElement.width, this.htmlElement.height)` -- hardcoded size
- chess/canvas.js:202 `this.ctx.restore();` -> delete -- no matching save(); canvas.js:23-27 empty keydown handler -> delete
- chess/pieces.js:188 `emtpy` -> `empty` -- typo
canvas
- canvas/aristotles_wheel.html:57,64,73 `Math.sin(pos)` -> `-Math.sin(pos)` -- rolling without slipping: x = c + R*t - R*sin t (cusps on the road, wheel turns clockwise)
- canvas/aristotles_wheel.html:51 after big arc -> add `ctx.arc(startX + radius*pos, startY, radius/2, 0, 2*Math.PI)` stroke -- the inner wheel of the paradox is not drawn
- canvas/aristotles_wheel.html:13,47-48 `maxWaves`, `posX`, `posY` -> delete -- unused
- canvas/doppler.html:27 `step = step + 1 % 360` -> `step = (step + 1) % 360` -- precedence
- canvas/doppler.html:54,60 `{x, y}` + `radius = i*speed + step%speed` -> store `{x, y, t: step}`, `radius = (step - wave.t) * speed` (emit every k frames if denser rings wanted) -- constant wavefront speed
- canvas/strokes.html:46 endStroke -> start with `if (!isDrawing) return;` -- mouseup without mousedown -> TypeError at :134
- canvas/strokes.html:276 `if (angle > 2 * Math.PI)` -> `if (angle > Math.PI)` -- interior angle in [0, pi]
- canvas/strokes.html:57 -> add `canvas.addEventListener('mouseleave', endStroke)` -- stroke never ends when leaving canvas
- canvas/strokes.html:23-24,145-147,174-195,203-205,222-234,256-263,283-294 -> delete -- unused (angle() would throw: const reassigned)
- canvas/archimedes_trammel.html:118 fillStyle red leaks -> set `ctx.fillStyle = color` before the slider discs (:108) -- discs drawn red after frame 1
- canvas/*.html:10-143 `<script>` inside `<canvas>` -> close `</canvas>` before `<script>` -- valid structure
story/birds
- :5 `niečim` -> `niečím`; `babičku ako` -> `babičku, ako`
- :7 `ihle ale` -> `ihle, ale`; `tvrdá." odpovedala` -> `tvrdá," odpovedala`
- :8 `premýšľaľa` -> `premýšľala`
- :9 `Nato za zamyslene` -> `Nato sa zamyslene`; `sledovať vtákov` -> `sledovať vtáky` -- A pl of animals = N pl
- :10 `vycítiť ked` -> `vycítiť, keď`
- :12 `velmi` -> `veľmi`; `nepripravených" uvažovala` -> `nepripravených," uvažovala`
- :14 `lahšie` -> `ľahšie`; `ty alebo ja.` -> `ty alebo ja."` -- unclosed quote
- :16 `nerobia pretože` -> `nerobia, pretože`; `preto aby` -> `preto, aby`
- :17 `nie len` -> `nielen`
- :20 `pozorovala ako` -> `pozorovala, ako`
- :22 `Chvílu` -> `Chvíľu`
- :23 `Počkaj keď` -> `Počkaj, keď`
- :25 `ku stromom` -> `k stromom`; :33 `ku jazeru` -> `k jazeru` -- ku only before k/g
- :27 `stromu aby` -> `stromu, aby`
- :33 `labutí prilietajúci` -> `labutí prilietajúcich` -- agreement (G pl)
- :36 `majú radi pretože` -> `majú rady, pretože` -- subject labute (fem.)
sk
- sk:71 `Nosymbol` -> `NoSymbol` -- keysym names are case-sensitive (unrecognized keysym warning)
- sk:42 L6 `W` -> `NoSymbol` -- stray Latin W on q (L5 Arabic_qaf); probable typo
- sk:60 `Cyrillic_ya, Cyrillic_YA` -> `Cyrillic_ghe, Cyrillic_GHE` and sk:71 `Cyrillic_ha, Cyrillic_HA` -> `Cyrillic_ya, Cyrillic_YA` -- г missing, х duplicated on h
- sk:27 `grave, asciitilde` (L3/L4) -> `Cyrillic_io, Cyrillic_IO` -- ё missing
- sk:95 `comma, comma, comma, comma` -> `comma, comma, a, A` -- hex keypad b-f lacks a
- sk:14-25 F-keys voidsymbol -> delete these lines (keeps defaults) unless disabling is intended -- F1-F12 and Ctrl+Alt+Fn VT switch dead
- sk:3 install path -> `~/.config/xkb/symbols/<own name>` (libxkbcommon user dir) -- replacing system `sk` clobbers stock Slovak variants, lost on package update
maps/parser.py
- :40 `b'k="source[":]'` (literal `in` test) -> `b'k="source"', b'k="source:'` -- never matched (99 source tags in first 20 MB of output)
- :56-58 before final flush -> `f2.write(compressor.compress(unused_data))` -- last line `</osm>` dropped, XML not closed
- :44 `b'\n'.join(new_lines)` -> `b'\n'.join(new_lines) + b'\n'` -- chunk-boundary lines glued
- :28 `b' timestamp="[0-9TZ\-\:]*"'` -> `rb' timestamp="[0-9TZ:-]*"'` -- invalid escape SyntaxWarning
- :29-30 `lat -> x`, `lon -> y` -> `lat -> y`, `lon -> x` -- x is longitude by convention (check consumers first)
- :4,15-19 manual BZ2Decompressor -> `with bz2.open(src, 'rb') as f: for line in f:` -- handles multistream bz2, removes chunk logic
data/
- data/index.py:39 `definition['description']` -> `.replace('|', '/')` (or tab separator) -- 4 rows with extra `|` fields
- data/index.py:15 `file = open(file_name, "r")` -> `with open(file_name, encoding='utf-8', errors='replace') as file:` -- leaks handles, crashes on binaries
- data/index.py:12 `folder + '**/**'` -> `os.path.join(folder, '**')` -- arg without trailing slash globs wrong path
- data/index.py:27 `print(parts)` -> delete -- 12k lines of noise
- data/index.html:27 `SmilesDrawer.parse(input.value, cb)` -> `SmilesDrawer.parse(input.value.trim(), cb, err => alert(err))` -- invalid SMILES silent; :5 `Data` -> `SMILES` (or rename file smiles.html)
- libs/alasql -> drop or move to its user -- referenced by no file
equirec-2.htm
- :80 `d3.json("world-50m.json"` -> unzip world-50m.json.zip beside it and open via `python -m http.server` -- file missing + file:// XHR blocked
- :39 d3-geo-projection script -> delete -- unused; :105 `d3.select(self.frameElement)...` -> delete -- bl.ocks leftover
- :49 `.scale(153)` -> `.scale(width / (2 * Math.PI))` -- fill the 1000x500 frame

## Review: 15 files read [2026-10-19]
