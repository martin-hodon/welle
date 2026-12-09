# it -- report

## Structure
files (lines):
- ai (87) -- AI concepts, ML basics, neural nets, attention, LLM, generative AI, Moravec
- algorithm (141) -- string distance, NP-complete, optimal stopping, explore/exploit, cache, scheduling, relaxation, complexity, randomness, game theory, distributed, hill climbing, congestion
- architecture (6) -- hexagonal, microservices, IODA, ADR
- bpmn (34) -- BPMN elements + event types
- cryptology (7) -- substitution + transposition ciphers
- development (17) -- SDLC phases, agile, DevOps, microservices, CVE
- dns (55) -- DNS, TLDs, record syntax/types, CAA/SOA/zone examples
- git (72) -- git command cheat sheet by task
- graphics (8) -- mipmapping, tessellation, LOD, SDF, bump/parallax mapping
- gui (15) -- UI widget names
- hardware (55) -- tube/transistor/MOSFET, components, RAM, storage media, resistor color code, NPU
- html (231) -- HTML elements + attributes by group
- http (81) -- methods, URL parts, status codes, headers
- internet (55) -- web servers, search engines, social media, video, ecommerce, travel sites
- javascript (79) -- IndexedDB, localStorage, npm/yarn, events, History API
- linux (165) -- shell commands: general, chmod, filesystem, grep/sed/awk, network
- machine-learning (48) -- learning types, SVM, decision tree, clustering, OCR, Markov/HMM
- media-formats (44) -- image/video/audio formats, MIME types
- network (16) -- greylisting, load balancing, polling, CDN, cloud, WebSocket
- operating-system (36) -- OSes, distros, desktops, file managers, browsers, file systems
- osm (123) -- OSM XML (node/way/relation/tag) + common tags
- programming (66) -- flow control, types, collections, functions, OOP, memory errors
- search (22) -- search + sorting algorithms by complexity
- SMILES (16) -- chemical line notation syntax + melatonin
- sql (58) -- operators, queries, aggregates, DML, types
- svg (53) -- shapes, path commands, style attrs
- text (11) -- ASCII, Unicode encodings, ISO 8859, JIS, Big5
- visualization (36) -- chart/map/diagram types, BPMN, UML
- [REVIEW: ? -- css (278 lines) is missing from this list though css:* proposals are cited below]
conventions:
- headers: mostly `#` only, single level; `=` used as top level in http (`=request`, `=response`, `=headers`), ai:13 `=Large Language Model` (lone, inside `#` file), graphics:6 `=Texture mapping:`, linux:106 `=awk`; linux:74,160 bare `=` as separator
- header case mixed: lowercase in bpmn/css/git/html/linux/sql/svg/programming, Capitalized in ai/algorithm/hardware/internet/visualization
- `#Header: definition` style (ai:36, algorithm:11,24,32,40, hardware:36,54, osm:3-21) -- header doubles as entry
- trailing colon on header: git:8 `#references:`, graphics:6 `=Texture mapping:`
- sub-item markers inconsistent in linux: `- x` (132-149), `. x` (34-41), bare `-h` / `-r` (27, 29, 43, 58-67, 83-90, 151-159)
- git:35-36 `git diff` with `git` prefix, all other commands without
- empty definitions: ai:82-83 (GAN, VAE), hardware:2-3 (Dataflow, Control flow), algorithm:4-5, ml:15-16, 25-26
- osm uses bare `--` as group separators (35, 40, 62, 84, 107)

## Applied fixes (check with `git diff -- it`)
ai:5  pursu -> pursue
algorithm:17  immediatelly -> immediately
algorithm:36  FIFO: replaced old data -> FIFO: replaces old data
algorithm:59  codefinitionntinuous -> continuous
algorithm:86  events to be process -> events to be processed
css:243  milimeter -> millimeter
git:13  1 commits backwards -> 1 commit backwards
graphics:2  Tesselation -> Tessellation
hardware:13  converts AD to DC -> converts AC to DC
html:35  refrest after -> refresh after
html:130  <Map> -> <map>
html:134  x1,y1,y2,y2 -> x1,y1,x2,y2
html:180  (when outside of form0 -> (when outside of form)
linux:153  run in backgroundk -> run in background
machine-learning:31  k-mean clustering -> k-means clustering

## Errors (proposed, not applied)
ai:40  `train until performance on test data stops improving` -> `... on validation data ...`  -- test set must stay unseen
ai:43  `dimensions same as loss function` -> `dimensions = number of parameters`  -- gradient lives in parameter space ?
ai:69  `test data generation at sleep phase` -> `generated ("dreamed") data trains recognition network at sleep phase`  -- not test data ?
ai:73  `RNN: bidirectional neural network` -> `RNN: cyclic connections, output fed back as input`  -- bidirectional RNN is a variant
ai:86  `intelligence tasks (task)` -> `reasoning tasks (chess)`  -- placeholder example
algorithm:52  `minimize weighted completion time is NP-complete ... (Knapsack problem)` -> `minimize weighted number of late tasks: NP-hard (Knapsack); weighted completion time on 1 machine: Smith's rule (weight/time)`  -- knapsack link is late-jobs variant ? [REVIEW: ? -- the note's claim itself is true (weighted completion time on 2+ parallel machines, P2||ΣwjCj, is NP-hard); only the Knapsack attribution fits the late-jobs variant better, so the proposed rewrite drops a correct fact]
algorithm:64  `PSPACE = NSPACE` -> `PSPACE = NPSPACE`  -- Savitch corollary, class name
algorithm:121  `messengers can fail` -> `some generals are traitors sending conflicting messages`  -- unreliable messengers = Two Generals problem
bpmn:21  `swim line` -> `swimlane`  -- BPMN term
cryptology:4  `Scytale: written diagonally down` -> `strip wound on rod, written along rod, read unwound`  -- not diagonal ?
cryptology:7  `read  by columns` -> `read by columns`  -- double space
css:17-18  `following: selector+selector` / `preceding: selector~selector` -> `adjacent sibling: a+b` / `any following sibling: a~b`  -- `~` selects following, not preceding
css:66  `outline-style: ... | hidden` -> drop `hidden` (add `auto`)  -- hidden invalid for outline
css:196  `text-shadow: width height blur color` -> `h-offset v-offset blur color`  -- offsets, not size
css:252-255  `device: vw` -> `viewport: vw` (vh, vmin, vmax)  -- viewport units
dns:39  `issuewild: only subdomains` -> `issuewild: wildcard certificates`  -- CAA tag meaning
dns:44  `@ IN SOA ns.example.org. (` -> `@ IN SOA ns.example.org. admin.example.org. (`  -- RNAME (admin mail) missing
dns:48  `expire (caching)` -> `expire (secondary stops answering)`  -- not a cache TTL
git:29-30  `rm (unmodified)` / `rm --cached (modified)` -> `remove from git + disk: rm` / `untrack, keep file: rm --cached`  -- --cached = keep working copy
hardware:21  `DDR to DDR5: multiple data transfers` -> `DDR: two transfers per clock (both edges), DDR2-5 faster`  -- precise meaning ?
hardware:33  `Digital video disc` -> `Digital versatile disc`  -- official name
html:25  `<footer>: after body` -> `<footer>: footer of page/section (inside body)`  -- footer is in body
html:98,127,132  `_top (new window)` -> `_top (whole window, leaves frames)`  -- _blank opens new
html:152-153,180,201  `formular` -> `form`  -- non-English word
http:26-48  missing 302 found, 304 not modified, 500 internal server error  -- most common codes
internet:4  `Node.js` under `#Web server`  -> separate `#Runtime` or note "used to build servers"  -- runtime, not server ?
internet:33  `Youtube` -> `YouTube`  -- brand spelling
internet:53  `Trivago.com` -> `- Trivago.com` under Expedia.com  -- majority-owned by Expedia
linux:11-13  `u: cpu/memory`, `x: all processes` -> `u: user-oriented format (cpu/mem)`, `x: include processes without terminal`  -- flag meanings
linux:64-65  `rmdir ... -r: recursive` -> `rmdir: only empty directory; recursive: rm -r`  -- rmdir has no -r
linux:68  `find name` -> `find path`  -- first arg is start dir
linux:96  `'1,2 s/find/replace/:` -> `'1,2 s/find/replace/':`  -- missing closing quote
linux:97-102  `'pattern/p'` etc. -> `'/pattern/p'` (p with `sed -n`)  -- address needs leading slash
machine-learning:12  `learns without training data` -> `learns from unlabeled data`  -- contradicts ai:21
machine-learning:25-26  `#Neural network` / `supervised learning` -> `mostly supervised, also unsupervised (autoencoder) / RL`  -- not only supervised ?
operating-system:4  `Mac OS X` -> `macOS (Mac OS X until 2016)`  -- renamed
operating-system:11  `CentOS: Fedora based` -> `CentOS: RHEL rebuild (RHEL from Fedora), ended 2024; Rocky/Alma successors`  -- based on RHEL
operating-system:26  `Google Chrome: WebKit engine` -> `Blink engine (WebKit fork, 2013)`  -- engine changed
operating-system:30  `Edge: Windows` -> `Edge: Windows, Chromium/Blink based (2020)`  -- add engine, consistent with siblings
programming:7-8  `loop exit: end current iteration and start next` / `loop continuation: ... exit loop` -> swap definitions  -- break/continue swapped
search:6  `#Sorting array: O(n*log n)` -> note `Quicksort, Tree sort: worst O(n^2)`  -- average only
search:16  `Insert sort` -> `Insertion sort`  -- standard name
sql:8  `match regex: LIKE '%name%'` -> `match pattern (% any, _ one): LIKE`  -- LIKE is not regex
SMILES:6-7  `[_+X]` / `[_-X]` -> `[Na+]`, `[O-]`, `[Fe+2]`  -- unclear placeholder ?

## Duplicates / misplaced
- ai:13 `=Large Language Model` + ai:16 `Transformer` duplicate ai:75-76 (same file)
- ai #Machine learning (18-31) vs machine-learning:1-13, 25-31: supervised/unsupervised, neural network, K-means defined twice, contradictory (ai:21 unlabeled vs ml:12 "without training data")
- ai:36 Overfitting vs machine-learning:21 overfitting
- architecture:2-3 Microservices vs development:13-15 Microservices
- algorithm:87 Polling vs network:7 Polling
- bpmn (whole) vs visualization:24-27 #BPMN diagram (task types only in visualization)
- svg vs media-formats:9 SVG
- search (sorting/search) vs algorithm -- same topic, separate file
- algorithm:138-141 #Networking (backoff, AIMD) -> network
- algorithm:86 Interrupt coalescing -> hardware or operating-system
- algorithm:89-114 #Game theory + auctions -> economy or science (math); science/logic:99 + culture/psychology:231 also mention auctions
- algorithm:122-123 proof of work/stake -> also fits economy/finance (crypto)
- hardware:5-15, 36-52 (tube, capacitor, diode, transformer, resistor) = electronics -> science/engineering or physics (physics:560-595 has semiconductors)
- SMILES -> science/chemistry (chemistry 559 lines, no SMILES/notation there); keep only if seen as file format
- cryptology: classical ciphers only; history/history_8_modern:831 Enigma -- link or merge with modern crypto (gap)
- internet:16-55 company/service lists overlap economy/companies:228-259 (Alibaba, Alphabet, Meta, Netflix, HBO)
- machine-learning:41-47 Markov chain/HMM -> fits science/probability (15 lines, sparse)
- network: no networking basics, while http/dns/internet are separate files

## Gaps
- network: OSI / TCP-IP layers, TCP vs UDP, IP v4/v6, NAT, ports, DHCP, TLS/HTTPS
- cryptology: symmetric (AES) vs asymmetric (RSA), hash (SHA-256), digital signature, Vigenere, Enigma
- http: 302, 304, 500; Set-Cookie, Location, CORS headers
- html: <section>, <button>, <pre>; input types email/range/tel/search
- sql: JOIN types (inner/left/right/full), CREATE/ALTER/DROP TABLE, PRIMARY/FOREIGN KEY, UNION, LIMIT
- git: fetch, rebase, cherry-pick, remote add, switch/restore, .gitignore
- javascript: language basics (let/const, promise, async/await, fetch, JSON, querySelector, addEventListener, modules)
- programming: paradigms (OOP, functional, procedural), compiled vs interpreted, recursion link
- search: hash table O(1) lookup; merge sort stable (only "not stable" marked)
- algorithm: graph algorithms (BFS/DFS, Dijkstra, A*), big-O definition, P vs NP
- ai: GAN/VAE definitions empty; RAG, fine-tuning, tokens/embeddings
- visualization: scatter plot, histogram, box plot
- media-formats: codecs vs containers (H.264, H.265, AV1, Opus), AVIF
- operating-system: process vs thread, kernel/user space, virtual memory
- SMILES: aromatic lowercase atoms (used in melatonin example)

## Reorganization proposals
small:
1. apply the swaps/term fixes above (programming:7-8, css:17-18, algorithm:64, ml:12) -- one line each
2. unify headers to `#` (http `=`, linux:106 `=awk`, graphics:6, ai:13), drop trailing colons (git:8, graphics:6)
3. linux: one flag marker (`- -h`) throughout; replace bare `=` separators (74, 160) with `#` headers (`#file content`, `#legacy network`)
4. remove in-file dup ai:75-76 vs 13-16 (keep 75-76 under #Neural network)
5. fill or drop empty stubs (ai:82-83, hardware:2-3, algorithm:4-5)
medium:
6. merge machine-learning into ai (or ai #Machine learning -> machine-learning), one definition each of supervised/unsupervised/neural network/K-means
7. merge architecture + development (one Microservices entry)
8. merge bpmn + visualization:24-27 (keep bpmn file, add task types)
9. merge search into algorithm (`#Search`, `#Sorting`)
10. network folder group: move algorithm #Networking + Polling to network; consider dns/http/internet/network as `it/web/` or prefix `net-*`
larger:
11. move electronics (hardware:5-15, 36-52) to science/engineering; keep computer parts in hardware
12. move SMILES to science/chemistry (or keep as format but cross-ref)
13. move game theory + auctions (algorithm:89-114) to science/math or economy; Markov/HMM to science/probability
14. split it/ into reference (html, css, sql, svg, linux, git, javascript, osm, dns, http) vs concepts (ai, algorithm, programming, architecture, hardware) -- cheat sheets vs knowledge

## Review: 44 proposals checked, 0 marked wrong, 1 marked uncertain [2026-10-19]
