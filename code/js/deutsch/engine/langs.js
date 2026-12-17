// THE LANGUAGES the trainer drills (docs/deutsch.md): each one's dictionary -- made by code/tools/deutsch/compile.py (de), code/tools/deutsch/en.py
// (en, es, fr, it, pl, ru, zh) -- and its words' order (code/tools/deutsch/order.py: the commonest first; none yet: the file order). Slovak is the concept
// index: every entry's concept is a Slovak ID, so any two languages meet in it. `speech`: how the language sounds
// (<lang>/rules/speech.txt: its rhythm, lengths, pauses, pitch -- speak.js says its words' IPA with it); `morph` +
// `irregular`: its verbs' forms (the irregular-verb drill); `ui`: the trainer's words in the language (engine/text.js),
// shown when it is the learner's own; `flag`: the language in every page's title.
export const LANGS = {
  de: { name: "Deutsch", flag: "🇩🇪", dict: "generated/dictionaries/de/dict.tsv", order: "generated/dictionaries/de/order.tsv", speech: "data/rules/de/speech.txt", ui: "data/ui/de.txt" },
  en: { name: "English", flag: "🇬🇧", dict: "generated/dictionaries/en/dict.tsv", order: "generated/dictionaries/en/order.tsv", speech: "data/rules/en/speech.txt", ui: "data/ui/en.txt" },
  es: { name: "Español", flag: "🇪🇸", dict: "generated/dictionaries/es/dict.tsv", order: "generated/dictionaries/es/order.tsv", speech: "data/rules/es/speech.txt", ui: "data/ui/es.txt", morph: "es/morph.js", irregular: "data/rules/es/irregular.txt" },
  fr: { name: "Français", flag: "🇫🇷", dict: "generated/dictionaries/fr/dict.tsv", order: "generated/dictionaries/fr/order.tsv", speech: "data/rules/fr/speech.txt", ui: "data/ui/fr.txt", morph: "fr/morph.js", irregular: "data/rules/fr/irregular.txt" },
  it: { name: "Italiano", flag: "🇮🇹", dict: "generated/dictionaries/it/dict.tsv", order: "generated/dictionaries/it/order.tsv", speech: "data/rules/it/speech.txt", ui: "data/ui/it.txt", morph: "it/morph.js", irregular: "data/rules/it/irregular.txt" },
  pl: { name: "Polski", flag: "🇵🇱", dict: "generated/dictionaries/pl/dict.tsv", order: "generated/dictionaries/pl/order.tsv", speech: "data/rules/pl/speech.txt", ui: "data/ui/pl.txt", morph: "pl/morph.js", irregular: "data/rules/pl/irregular.txt" },
  ru: { name: "Русский", flag: "🇷🇺", dict: "generated/dictionaries/ru/dict.tsv", order: "generated/dictionaries/ru/order.tsv", speech: "data/rules/ru/speech.txt", ui: "data/ui/ru.txt", morph: "ru/morph.js", irregular: "data/rules/ru/irregular.txt" },
  zh: { name: "中文", flag: "🇨🇳", dict: "generated/dictionaries/zh/dict.tsv", order: "generated/dictionaries/zh/order.tsv", speech: "data/rules/zh/speech.txt", ui: "data/ui/zh.txt", morph: "zh/morph.js", irregular: "data/rules/zh/classifiers.txt" },
  sk: { name: "Slovensky", ui: "data/ui/sk.txt" },
};
