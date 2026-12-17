"""TREE OF LIFE: the taxa the biology notes name, put together as one tree (code/js/welle/tree.js draws it).

    python3 build/tree.py            # data/notes.json -> data/tree.json  (index.py runs it too)

A taxon is a header, term or item whose name is a scientific one (`Cnidaria`, `=Marsupialia`, `- Casuarius [Cassowary]`,
`Mammut/Mastodon`) or an informal group of them (`Rosids`, `Gymnosperms`), in the files below; under a section that is no
taxon (`#Physiology`, `#Microbiome`) nothing is. Its place: the nearest taxon over it in its file (an item under its
term, a term under its header) -- or, at a file's top, the file's own (aves -> Aves). The same name in several files is
one taxon (its other names too: `Tunicata / Urochordata`), placed by the first file that places it -- the redo
(review/biology) before the original, `life` (the domains, kingdoms, phyla) first of all -- unless that would make a
loop. A fact's `Latin [Common]` (`Carcharodon [Great white]`) is a taxon under the one the fact is about.

data/tree.json: {"nodes": [[name, parent index (-1 the root), also ("Tunicates / Urochordata"), fact, [[file, line]...],
flags ("x" extinct)]], ...} -- in order, parents before children, siblings as the notes order them.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "..", "..", "generated", "welle")

# (the files, first placing first; and what a file's top-level taxa are under)
FILES = [
    ("review/biology/life", "Life"), ("review/biology/bacteria", "Bacteria"), ("review/biology/protista", "Protista"),
    ("review/biology/fungi", "Fungi"), ("review/biology/plants", "Plantae"), ("review/biology/invertebrates", "Animalia"),
    ("review/biology/vertebrates", "Chordata"), ("review/biology/reptilia", "Reptilia"), ("review/biology/aves", "Aves"),
    ("review/biology/mammalia", "Mammalia"),
    ("biology/life", "Life"), ("biology/bacteria", "Bacteria"), ("biology/protozoa", "Protista"), ("biology/fungi", "Fungi"),
    ("biology/botanics", "Plantae"), ("biology/arthropoda", "Arthropoda"), ("biology/bugs", "Coleoptera"),
    ("biology/reptilia", "Reptilia"), ("biology/aves", "Aves"), ("biology/mammalia", "Mammalia"),
]
# (names that look like a group's but are none: sections, facets, kinds of things)
NOT = set("""Life Levels Taxonomy Kingdom Kingdoms Domains Key Classes Reproduction Physiology Hormones Seasons Defense
Communication Water Growth Microbiome Antibiotic Antibiotics Resistance Timeline Geologic Precambrian Phanerozoic Examples
Extinct Early Living Other Others Order Orders Family Families Genus Species Size Habitat Diet Behavior Behaviour Features
Note Notes See Uses Use Food Feeding Body Head Skin Senses Sense Teeth Eyes Legs Wings Tail Color Colour Colors Venom
Toxins Toxin Shell Structure Types Type Groups Group Cell Cells Spread Causes Symptoms Treatment Function Source Deficit
Domestication Domesticated Breeds Pets Pests Pollination Pollinators Flowers Flower Fruit Fruits Seeds Seed Leaves Leaf Roots
Root Stem Wood Trees Tree Shrubs Herbs Grasses Crops Vegetables Spices Medicinal Poisonous Edible Migration Records Record
Largest Smallest Fastest Oldest Longest Mass Extinctions Extinction Evolution Origin Origins Anatomy Morphology Ecology
Metabolism Respiration Photosynthesis Gram Shapes Shape Motility Nutrition Pathogens Pathogen Useful Diseases Disease
Immunity Vaccines Vaccine Fermentation Infection Infections Biofilm Spores Plasmids Genome Genes Gene Dinosaurs Ungulate
Marine Freshwater Terrestrial Aquatic Arboreal Nocturnal Social Solitary Male Males Female Females Young Juveniles Larva
Larvae Adults Adult Eggs Egg Nest Nests Song Flight Flightless Swimming Running Classification Systematics Names Naming
Invertebrates Cambrian Darwin Linnaeus Lamarck Mendel Pyrophyte Phytochemicals Phytoncide Radiosynthesis Anoxygenic Incertae Pioneer Ectomycorrhiza Mycoheterotroph Diazotroph Nitrifiers Endosymbiont Mycorrhiza
Rank Ranks Hierarchy Clade Clades Kingdoms Supergroups Phyla Phylum Divisions Division Mushrooms Molds Lichens Yeasts""".split())
LATIN = re.compile(r"^[A-Z][a-z]{2,}(?:[ -][a-z]{3,})?$")            # (Cnidaria, Otodus megalodon)
PLURAL = re.compile(r"^[A-Z][a-z]+(?:ids|ots|erms|ytes|ates|ae|ns|ids)$")   # (Rosids, Monocots, Gymnosperms, Bryophytes, Ungulates, Algae)
INLINE = re.compile(r"\b([A-Z][a-z]{3,}(?: [a-z]{3,})?) \[([^\]]{2,40})\]")   # (a fact's Carcharodon [Great white])
ENGLISH_2ND = set("""steps by species and or of the in with to from for as at on into like near classes orders phylums phyla
divisions families sedis genera kingdoms""".split())
# (an English word is no taxon -- `Capsule`, `Movement`, `Binary fission` -- unless the dictionary writes it with a
# capital (Mammalia, Euglena) or it is one of the informal groups)
try: WORDS = set(open("/usr/share/dict/words", encoding="utf-8").read().split())
except OSError: WORDS = set()
GROUPS = set("""Bacteria Fungi Algae Monocots Eudicots Gymnosperms Angiosperms Bryophytes Pteridophytes Rosids Asterids Magnoliids
Superrosids Superasterids Amoeba Ungulates Insects Vertebrates Protozoa Mosses Ferns Conifers Cycads Lichens
Methanogens Halophiles Thermophiles Dinosaurs Pterosaurs Sharks Rays Spiders Scorpions Mites Ticks Crustaceans""".split())
# (where the notes write a ladder -- "order basal -> derived": Chordata, Cephalochordata, Vertebrata, Gnathostomata... one
# under the other as siblings -- or a group under a heading of two: the clades' nesting, child -> parent; first of all)
SPINE = {"Agnatha": "Vertebrata", "Cyclostomi": "Agnatha", "Conodonta": "Agnatha", "Ostracodermi": "Agnatha", "Thelodonti": "Agnatha",
         "Gnathostomata": "Vertebrata", "Placodermi": "Gnathostomata", "Acanthodii": "Gnathostomata", "Chondrichthyes": "Gnathostomata",
         "Osteichthyes": "Gnathostomata", "Sarcopterygii": "Osteichthyes", "Tetrapoda": "Sarcopterygii", "Acanthostega": "Tetrapoda",
         "Ichthyostega": "Tetrapoda", "Baphetidae": "Tetrapoda", "Temnospondyli": "Tetrapoda", "Lepospondyli": "Tetrapoda",
         "Amphibia": "Tetrapoda", "Reptiliomorpha": "Tetrapoda", "Amniota": "Reptiliomorpha", "Reptilia": "Amniota", "Synapsida": "Amniota",
         "Therapsida": "Synapsida", "Mammaliaformes": "Therapsida", "Mammalia": "Mammaliaformes", "Dinosauria": "Archosauria",
         "Aves": "Theropoda", "Pancrustacea": "Arthropoda", "Crustacea": "Pancrustacea", "Hexapoda": "Pancrustacea",
         "Insecta": "Hexapoda", "Decapoda": "Malacostraca", "Araneae": "Arachnida",
         "Monotremata": "Mammalia", "Theria": "Mammalia", "Metatheria": "Theria", "Marsupialia": "Metatheria",
         "Placentalia": "Theria", "Xenarthra": "Placentalia", "Afrotheria": "Placentalia", "Euarchontoglires": "Placentalia",
         "Laurasiatheria": "Placentalia", "Glires": "Euarchontoglires", "Euarchonta": "Euarchontoglires", "Primates": "Euarchonta",
         "Rodentia": "Glires", "Lagomorpha": "Glires", "Carnivora": "Laurasiatheria", "Ungulates": "Laurasiatheria",
         "Chiroptera": "Laurasiatheria", "Eulipotyphla": "Laurasiatheria", "Pholidota": "Laurasiatheria",
         "Perissodactyla": "Laurasiatheria", "Artiodactyla": "Laurasiatheria", "Cetacea": "Artiodactyla"}
SAME = {"insects": "Insecta", "birds": "Aves"}                                         # (an English name for one the notes also write in Latin)
LATIN_END = re.compile(r"(a|ae|ota|ia|us|um|es|is|i|on|ida|ii|ensis)$")
CLOSE = set("Physiology Microbiome Antibiotic Levels Taxonomy Taxonomic Geologic Timeline Kingdom".split())


def english(w):
    return w not in GROUPS and w.lower() in WORDS and w not in WORDS


def split_name(raw):
    """`Tunicata / Urochordata [Tunicates]` -> ("Tunicata", ["Urochordata", "Tunicates"]) or None: no taxon."""
    raw = re.sub(r"\s*\([^)]*\)", "", raw).strip().rstrip(":").strip()
    common = re.findall(r"\[([^\]]+)\]", raw)
    raw = re.sub(r"\s*\[[^\]]*\]", "", raw).strip()
    if not raw or len(raw) > 60 or re.search(r"[0-9+<>=,;~?]|->", raw): return None
    alts = [a.strip() for a in re.split(r"\s*/\s*", raw) if a.strip()]
    main = next((a for a in alts if LATIN.match(a) or PLURAL.match(a)), None)
    if not main or main.split()[0] in NOT: return None
    w = main.split()
    if english(w[0]): return None
    if len(w) > 1 and (w[1] in ENGLISH_2ND or w[1] in WORDS and not LATIN_END.search(w[1])): return None
    if common and all(re.fullmatch(r"\d{3,4}s?", c) for c in common):      # (`Koch [1882]`: a discoverer, not a taxon)
        if not LATIN_END.search(w[-1]): return None
        common = []
    return main, [a for a in alts if a != main] + common


def name_of(kind, text, term):
    """the name a line gives: a header's text (before its `:`), a term, an item without one if it is but a name"""
    if kind in ("#", "##", "###", "=", "H"): return text.split(":")[0]
    if term: return text[:term]
    if kind in ("-", "--", "---", "t") and len(text) < 50 and ":" not in text: return text
    return None


def main():
    notes = json.load(open(os.path.join(DATA, "notes.json"), encoding="utf-8"))
    fidx = {f["id"]: i for i, f in enumerate(notes["files"])}
    nodes, key = [], {}                                               # ({name, also, fact, at, x, props}), name -> node
    def node(main, also):
        if main.lower() in SAME: also = [main, *also]; main = SAME[main.lower()]
        k = main.lower()
        for a in [main, *also]:
            if a.lower() in key: k = a.lower(); break
        if k not in key:
            key[k] = n = {"name": main, "also": [], "fact": "", "at": [], "x": False, "props": [], "seq": len(nodes)}
            nodes.append(n)
        n = key[k]
        for a in also:
            if a.lower() not in key and LATIN.match(a): key[a.lower()] = n
            if a != n["name"] and a not in n["also"]: n["also"].append(a)
        return n
    root = node("Life", [])
    for rank, (fid, top) in enumerate(FILES):
        if fid not in fidx: continue
        fi = fidx[fid]; L = notes["files"][fi]["lines"]
        topn = node(top, [])
        taxon = {}                                                     # (line -> node, or None: no taxon and none under it)
        for li, (kind, text, parent, term, years) in enumerate(L):
            # (the nearest line over it that is a taxon; a section that is none closes everything under it)
            p, over, closed = parent, None, False
            while p >= 0:
                if p in taxon:
                    if taxon[p] is None: closed = True
                    else: over = taxon[p]
                    break
                p = L[p][2]
            if closed: taxon[li] = None; continue
            raw = name_of(kind, text, term)
            got = split_name(raw) if raw else None
            if not got and kind in ("#", "##", "###", "=") and raw:
                w = raw.split()[0]
                if w in CLOSE: taxon[li] = None; continue                  # (a section of another kind)
                # (`=Eukaryote supergroups`, `=Animal phyla`, `=Fungi divisions`: a section of a taxon named so)
                same = next((key[k] for k in (w.lower(), w.lower()[:-1] + "a", w.lower() + "ia") if k in key), None)
                if same and same is not over: taxon[li] = same; continue
            if not got and raw and " + " in raw and term:                # (`Juramaia + Eomaia: ...`: two taxa, the same place)
                parts = [split_name(x) for x in raw.split(" + ")]
                if all(parts):
                    for g in parts:
                        n = node(*g); n["at"].append([fi, li])
                        if not n["fact"]: n["fact"] = text[term + 1:].strip()
                        if (over or topn) is not n: n["props"].append((rank, over or topn))
                        if re.search(r"\bextinct\b", text, re.I): n["x"] = True
            if not got: continue
            n = node(*got); taxon[li] = n
            fact = text[term + 1:].strip() if term else (text.split(":", 1)[1].strip() if ":" in text else "")
            if fact and not n["fact"]: n["fact"] = fact
            # (extinct where its fact's first clause says so -- `Equidae: …, grazers; Hippidion extinct`: a member is)
            own = fact.split(";")[0]
            if re.search(r"\bextinct\b", own, re.I) and not re.search(r"\bnot extinct\b", own, re.I): n["x"] = True
            n["at"].append([fi, li])
            up = over or topn
            if up is not n: n["props"].append((rank, up))
            for lat, com in INLINE.findall(fact):                       # (the fact's own examples)
                got2 = split_name(lat)
                if got2 and got2[0] != n["name"]:
                    c = node(got2[0], [com]); c["props"].append((rank + 0.5, n))
                    if [fi, li] not in c["at"]: c["at"].append([fi, li])
                    if not c["fact"]: c["fact"] = com
    # (each placed by its first proposal that makes no loop)
    parent = {}
    def under(a, b):                                                  # (is a, by the parents so far, under b?)
        while a is not None:
            if a is b: return True
            a = parent.get(id(a))
        return False
    for c, p in SPINE.items():
        if c.lower() in key and p.lower() in key: key[c.lower()]["props"].append((-1, key[p.lower()]))
    for n in sorted(nodes, key=lambda n: n["seq"]):
        if n is root: continue
        for _, up in sorted(n["props"], key=lambda p: p[0]):
            if not under(up, n): parent[id(n)] = up; break
        else:
            if not under(root, n): parent[id(n)] = root
    for n in nodes:                                                    # (a top of a file that nothing places: under Life)
        if n is not root and id(n) not in parent: parent[id(n)] = root
    # (out in order: parents first; children by when they were first named)
    kids = {}
    for n in nodes:
        if n is not root: kids.setdefault(id(parent[id(n)]), []).append(n)
    out, at = [], {}
    def walk(n, p):
        at[id(n)] = len(out)
        out.append([n["name"], p, " / ".join(n["also"]), n["fact"][:240], n["at"][:12], "x" if n["x"] else ""])
        for c in sorted(kids.get(id(n), []), key=lambda c: c["seq"]): walk(c, at[id(n)])
    sys.setrecursionlimit(10000); walk(root, -1)
    named = examples(out, notes)
    with open(os.path.join(DATA, "tree.json"), "w", encoding="utf-8") as f:
        json.dump({"nodes": out, "named": named}, f, ensure_ascii=False, separators=(",", ":"))
    print(f"tree.json: {len(out)} taxa, {sum(1 for o in out if o[5])} extinct, depth {max(depth(out, i) for i in range(len(out)))}, "
          f"{len(named)} lines naming {EXAMPLES_MIN}+ as examples")
    return out


# ---- the living things a line names as EXAMPLES -------------------------------------------------------------------------
# `Monogamy: male + female pair (beaver, wolf, swan, eagle, owl)`, `swimmers: shark / ichthyosaur / dolphin`: the names in
# its brackets and after its colon that are taxa -- the kin lens draws them as one small tree (code/js/welle/lenses/kin.js). In the
# files of living things and of their history only (a recipe's `onion + garlic` is no lesson in kinship); a line that is
# a taxon itself has its own lineage instead.
EXAMPLES_MIN, EXAMPLES_MAX, AMBIGUOUS = 2, 12, 3
EXAMPLE_FILES = re.compile(r"^(biology|review/biology|history|nature)/")
EXAMPLE_SPLIT = re.compile(r"\s*(?:,|/|;|<>|->| \+ |\bor\b|\band\b|\bvs\b)\s*")

# (the common names the notes give no taxon, though they say them as examples: `camel`, `hyena`, `human`)
COMMON = {"Homo": ["human"], "Bos": ["cattle", "cow"], "Osteichthyes": ["fish"], "Apis": ["bee"], "Culicidae": ["mosquito"],
          "Hyaenidae": ["hyena"], "Camelidae": ["camel"], "Hippopotamidae": ["hippo", "hippopotamus"],
          "Monotremata": ["monotreme"], "Bovidae": ["bovid"]}
# (not examples: a fruit or food named like an animal -- the kiwi, the melon of a whale's head)
NOT_EXAMPLES = {"kiwi", "melon"}
DIET = re.compile(r"^\w*vores?\b|^diet\b", re.I)                     # (`Omnivore: leaves, fruit, insects`: what it eats)

def fold_name(s):
    """a name as compared, one of many: `Great apes` -> great ape, `Ichthyosauria` -> ichthyosaur"""
    k = " ".join(re.sub(r"[^\w\s]", " ", s.lower()).split())
    if k.endswith("ies") and len(k) > 4: return k[:-3] + "y"
    if k.endswith(("ches", "shes", "xes", "sses")): return k[:-2]
    if k.endswith("s") and not k.endswith(("ss", "us", "is")) and len(k) > 3: return k[:-1]
    if k.endswith("ia") and len(k) > 7: return k[:-2]                  # (the order's name as its members': Pterosauria)
    return k

def name_keys(i, n):
    """a taxon's keys, the surer first: (0) its name and its whole other names; (1) a Latin name's English (Reptilia ->
    reptile, Amphibia -> amphibian, Plantae -> plant) and the parts of an other name joined by ` + ` (`Hawks + eagles`
    -> eagle: under `Hawks + eagles`, but `snakes` still Serpentes' own before Squamata's `Lizards + snakes`)"""
    whole = [n[0], *re.split(r"\s*[/,]\s*", n[2] or ""), *COMMON.get(n[0], [])]
    yield from ((0, fold_name(w)) for w in whole)
    for low in (w.lower() for w in whole):
        if low.endswith("ia"): yield from ((1, k) for k in (low[:-2] + "e", low + "n"))
        if low.endswith("ae") and not low.endswith("eae"): yield 1, low[:-2]   # (not a tribe's: Maleae is no `male`)
        if low.endswith("poda"): yield 1, low[:-1]                    # (Arthropoda -> arthropod)
    for w in whole:
        if " + " in w: yield from ((1, fold_name(p)) for p in w.split(" + "))

def examples(out, notes):
    """{"fi:li": [taxon...]}: the lines naming EXAMPLES_MIN or more taxa -- a name of several taxa (`eagle`) the first
    placed of the surest (the broader), and none of more than AMBIGUOUS"""
    by = {}
    for i, n in enumerate(out):
        for rank, k in name_keys(i, n):
            # (a year is no name: `Koch [1882]`, a discoverer's)
            if len(k) >= 3 and not k.isdigit(): by.setdefault(k, []).append((rank, i))
    own = {(fi, li) for n in out for fi, li in n[4]}
    named = {}
    for fi, f in enumerate(notes["files"]):
        if not EXAMPLE_FILES.match(f["id"]): continue
        for li, line in enumerate(f["lines"]):
            text = line[1]
            if not text or (fi, li) in own or DIET.match(text): continue
            colon = text.find(": ")
            parts = re.findall(r"\(([^)]*)\)", text) + ([re.sub(r"\([^)]*\)", "", text[colon + 2:])] if colon >= 0 else [])
            got = []
            for part in parts:
                for word in EXAMPLE_SPLIT.split(part):
                    word = word.strip(" ?.!")
                    if word.isupper() and len(word) > 1: continue           # (`GULO`: a gene, not the wolverine)
                    k = fold_name(word)
                    hits = sorted(by.get(k, [])) if k not in NOT_EXAMPLES else []
                    sure = {i for r, i in hits if r == hits[0][0]} if hits else set()
                    if sure and len(sure) <= AMBIGUOUS and hits[0][1] not in got: got.append(hits[0][1])
            if len(got) >= EXAMPLES_MIN: named[f"{fi}:{li}"] = got[:EXAMPLES_MAX]
    return named


def depth(out, i):
    d = 0
    while out[i][1] >= 0: i = out[i][1]; d += 1
    return d


if __name__ == "__main__":
    out = main()
    if "-v" in sys.argv:                                               # (the tree, to read through)
        for i, o in enumerate(out): print("  " * depth(out, i) + o[0] + (f"  [{o[2]}]" if o[2] else "") + (" †" if o[5] else ""))
