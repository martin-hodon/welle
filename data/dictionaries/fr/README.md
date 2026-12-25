# Français — the French words of the concepts

French of France, one word per line, in the same topic files as the concept index (`../concepts/<folder>/<file>.txt`
↔ `fr/<folder>/<file>.txt`). Every line names the CONCEPT it says -- its Slovak ID, exactly as the index writes it
(`../DESIGN.md`) -- after ` = `. A concept may have several French words (synonyms, told apart by FREQ, register,
valence); a word with two meanings has a line for each.

    # feelings
    1 N le senti|ment [sɑ̃tiˈmɑ̃], sentiments = pocit
    1 V sentir [sɑ̃ˈtiʁ], irr, senti = cítiť
    1 V aller [aˈle], irr, être = ísť (pešo)
    2 AN fier [fjɛʁ], fière (de) = hrdý

THE TOPIC FILES IN TWO HALVES (2026-12-23, `code/tools/deutsch/pairs.py`, as the map's lists are): each topic is two
files of this format, `fr/<folder>/<file>.main.txt` and `<file>.more.txt`, READ AS ONE -- every tool reads the topic as
one text (main's families, then more's, section by section) and names it `<folder>/<file>.txt` as before (life/animals.txt).
MAIN holds the most important entries, MORE the rest; the user moves families between them by hand -- a family (a root
line and its `- ` lines) whole, under the same `# section` heading (a half has only the headings it has entries under,
in the topic's order). A NEW entry goes to more (merge.py, dedupe.py and any tool that writes a topic leave every entry in
the half it is in: `pairs.write`). At the split every family went by its root's FREQ: 1 or 2 to main, 3 to more -- and a
1 or 2 that stood after a 3 in its section to more too, so that the two read as one gave the old file back exactly.
On 2026-12-26 every family was put in more, main left empty: the user fills main by hand.
`tests/deutsch/pairscheck.py` checks the halves.

## A line

    [- ]FREQ POS FRENCH = CONCEPT

- `- ` — a DERIVED word, in the family of the last line without one (*heureux* → `- bonheur`);
- `FREQ` — `1` the ~1,000 commonest everyday words, `2` common up to ~5,000, `3` the rest;
- `POS` — `N V AN AV PRE P CON ART NUM PAR INT PHR` (as German);
- the French side: `word [ipa]`, then by POS (below), ending in its COMBINATIONS in parentheses if any: what
  the word typically goes with -- a preposition (`(de)`, `(à, avec)`), `(qn)`, `(qch)`, `(de + inf)`, `(que + subj)`;
- ` = ` and the concept's ID (one; nothing after it).

The word is written with `|` at a compound's joint or before a living suffix (`senti|ment`, `dé|faire`); removing
every `|` gives the word back. `[ipa]`: standard French, in the IPA of
`../../lang-data/IPA-GUIDE.md` (`ʁ`, nasal vowels `ɑ̃ ɛ̃ ɔ̃ œ̃`, the stress mark on the last full syllable of a word of
two or more); a noun's IPA without its article.

| POS | laid out | example |
|---|---|---|
| `N` | `le/la/l'/les WORD […], PLURAL` -- with its article; after `l'` and `les` the gender: `l'eau (f)`, `les gens (m)`; the plural always written: the same word when it does not change (*le bras …, bras*), `-` none, `PL` plural-only | `1 N l'eau (f) [o], eaux = voda` |
| `V` | `infinitive […]`, then `irr` when not regular (-er like *parler*, -ir like *finir*; its forms in `fr/rules/irregular.txt`), its PARTICIPLE when irregular (*fait*, *pris*), `être` when the passé composé takes it; a reflexive verb with `se`/`s'` (`se lever`) | `1 V aller [aˈle], irr, être = ísť (pešo)` · `1 V parler [paʁˈle] = hovoriť` |
| `AN` | `masculine […]`, then its FEMININE when it differs (*petit …, petite*; *rouge* nothing), then `MASC-PL/FEM-PL` when a plural is not the word + s | `1 AN beau [bo], belle, beaux/belles = pekný` |
| `PRE` `AV` `P` `CON` `ART` `NUM` `PAR` `INT` `PHR` | `word […]` | `1 PHR de nouveau [də nuˈvo] = znova` |

A phrase (`PHR`) does not stand among the words: it is in `data/phrases/fr.txt`, under its topic's `# folder/file` heading (as German).

The trainer drills a concept in any pair of languages (Slovak included), and French irregular verbs. The concept index
and the world: `../DESIGN.md`. Checked and compiled by `python3 code/tools/deutsch/words.py fr [--compile]`.

## Derived adverbs

An adjective concept of the index may declare its adverb (`AN dobrý : adverb dobre`, code/tools/deutsch/concepts.py). This language
says the adverb concept by an explicit `AV` line where it has one; where it has none and the language has an adverb
rule (code/tools/deutsch/adverbs.py: English -ly, German and Chinese the adjective itself, Spanish and Italian -mente), the
compile derives a line from every adjective word of the parent concept (shown as a derived word of the adjective's
family). `rules/adverbs.txt` silences the rule for an adjective whose derived word is wrong or means something else
(`hard = -`: hardly is not hard's adverb); French, Russian and Polish have no rule, their adverbs are all written.
