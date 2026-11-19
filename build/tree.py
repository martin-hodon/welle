"""TREE OF LIFE: the taxa the biology notes name, put together as one tree (js/tree.js draws it).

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
DATA = os.path.join(HERE, "../data")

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
         "Perissodactyla": "Ungulates", "Artiodactyla": "Ungulates", "Cetacea": "Artiodactyla"}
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
            if re.search(r"\bextinct\b", fact, re.I) and not re.search(r"\bnot extinct\b", fact, re.I): n["x"] = True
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
    with open(os.path.join(DATA, "tree.json"), "w", encoding="utf-8") as f:
        json.dump({"nodes": out}, f, ensure_ascii=False, separators=(",", ":"))
    print(f"tree.json: {len(out)} taxa, {sum(1 for o in out if o[5])} extinct, depth {max(depth(out, i) for i in range(len(out)))}")
    return out


def depth(out, i):
    d = 0
    while out[i][1] >= 0: i = out[i][1]; d += 1
    return d


if __name__ == "__main__":
    out = main()
    if "-v" in sys.argv:                                               # (the tree, to read through)
        for i, o in enumerate(out): print("  " * depth(out, i) + o[0] + (f"  [{o[2]}]" if o[2] else "") + (" †" if o[5] else ""))
