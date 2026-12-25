# English — the English words of the concepts

British English (spelling *colour*, *centre*, *realise*; pronunciation RP), one word per line, in the same topic files
as the concept index (`../concepts/<folder>/<file>.txt` ↔ `en/<folder>/<file>.txt`). Every line names the CONCEPT it
says -- its Slovak ID, exactly as the index writes it (`../DESIGN.md`) -- after ` = `. A concept may have several
English words (synonyms, told apart by their FREQ, register, valence); an English word with two meanings has a line
for each.

    # feelings
    1 N feel|ing [ˈfiːlɪŋ], feelings = pocit
    1 V feel [fiːl], felt/felt = cítiť
    2 AN proud [praʊd] (of) = hrdý
    1 V give_up [ɡɪv ˈʌp], gave up/given up = vzdať sa

THE TOPIC FILES IN TWO HALVES (2026-12-23, `code/tools/deutsch/pairs.py`, as the map's lists are): each topic is two
files of this format, `en/<folder>/<file>.main.txt` and `<file>.more.txt`, READ AS ONE -- every tool reads the topic as
one text (main's families, then more's, section by section) and names it `<folder>/<file>.txt` as before (life/animals.txt).
MAIN holds the most important entries, MORE the rest; the user moves families between them by hand -- a family (a root
line and its `- ` lines) whole, under the same `# section` heading (a half has only the headings it has entries under,
in the topic's order). A NEW entry goes to more (merge.py, dedupe.py and any tool that writes a topic leave every entry in
the half it is in: `pairs.write`). At the split every family went by its root's FREQ: 1 or 2 to main, 3 to more -- and a
1 or 2 that stood after a 3 in its section to more too, so that the two read as one gave the old file back exactly.
On 2026-12-26 every family was put in more, main left empty: the user fills main by hand.
`tests/deutsch/pairscheck.py` checks the halves.

## A line

    [- ]FREQ POS ENGLISH = CONCEPT

- `- ` — a DERIVED word, in the family of the last line without one (as in German: *happy* → `- happiness`);
- `FREQ` — `1` the ~1,000 commonest everyday words, `2` common up to ~5,000, `3` the rest;
- `POS` — `N V AN AV PRE P CON ART NUM PAR INT PHR` (as German);
- the English side: `word [ipa]`, then by POS (below), ending in its COMBINATIONS in parentheses if any:
  what the word typically goes with -- a preposition (`(of)`, `(on, about)`), `(sb)`, `(sth)`, `(to do)`, `(-ing)`;
- ` = ` and the concept's ID (one; nothing after it).

The word is written with `|` at a compound's joint or before a living suffix (`sun|rise`, `feel|ing`,
`un|happy`), `_` for the space between a phrasal verb's verb and its particle (`give_up`, `turn_off`); removing every `|` and
making `_` a space gives the word back. `[ipa]`: British RP, with the stress mark, in the IPA of `../../lang-data/IPA-GUIDE.md`
(`ɹ` is written `r`, the vowel of *bed* `e`; long vowels `iː uː ɑː ɔː ɜː`; diphthongs `eɪ aɪ ɔɪ əʊ aʊ ɪə eə ʊə`).

| POS | laid out | example |
|---|---|---|
| `N` | `word […], PLURAL` -- the plural always written: the same word when it does not change (*sheep … , sheep*), `-` when it has none (*information … , -*), `PL` for a plural-only word (*scissors … , PL*) | `N child [tʃaɪld], children` |
| `V` | `infinitive […]`, then `, PAST/PARTICIPLE` only when IRREGULAR (`went/gone`, `put/put`); a phrasal verb with its particle (`give up`, past `gave up/given up`) | `V go [ɡəʊ], went/gone` · `V walk [wɔːk]` |
| `AN` | `word […]`, then `, COMPARATIVE/SUPERLATIVE` when irregular or written with more/most only where -er/-est would be wrong for a one-syllable word | `AN good [ɡʊd], better/best` |
| `PRE` `AV` `P` `CON` `ART` `NUM` `PAR` `INT` `PHR` | `word […]` | `PHR at home [ət ˈhəʊm]` |

A phrase (`PHR`) does not stand among the words: it is in `data/phrases/en.txt`, under its topic's `# folder/file` heading (as German).

The trainer drills a concept in any pair of languages (Slovak included); its words in a language are all the lines
with its ID. The concept index and the world: `../DESIGN.md`.

## Derived adverbs

An adjective concept of the index may declare its adverb (`AN dobrý : adverb dobre`, code/tools/deutsch/concepts.py). This language
says the adverb concept by an explicit `AV` line where it has one; where it has none and the language has an adverb
rule (code/tools/deutsch/adverbs.py: English -ly, German and Chinese the adjective itself, Spanish and Italian -mente), the
compile derives a line from every adjective word of the parent concept (shown as a derived word of the adjective's
family). `rules/adverbs.txt` silences the rule for an adjective whose derived word is wrong or means something else
(`hard = -`: hardly is not hard's adverb); French, Russian and Polish have no rule, their adverbs are all written.
