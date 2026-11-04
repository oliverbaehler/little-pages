# Little Pages

A parent’s workspace for illustrated learning pages, printable books, and activities to explore together. The interface and learning content support **English, German, Italian, French, and Spanish** independently.

## Start

Requires Node.js 20 or later. There are no runtime packages to install.

```sh
cd /Users/pariah/Projects/learning/little-pages
npm run dev
```

Open http://127.0.0.1:4173. Use `PORT=8080 npm run dev` to choose another port.

For a directly openable app without a server:

```sh
npm run build:standalone
open outputs/little-pages.html
```

The generated HTML includes all application code, styles, vocabulary, and SVG illustrations. Web fonts are optional external resources; system fonts work offline. Speech depends on the browser and installed language voices.

## Make a book

- Create books with a learner name, default learning languages, and A4 or US Letter paper.
- **Add page** separates **Language pages** and **Number pages**. Language pages keep the full letter chooser and existing language activity templates; number pages offer tracing, count-and-circle, coloring, missing numbers, comparison, and counting. German Ä/Ö/Ü and Spanish Ñ are included.
- Drag sections onto the canvas or tap to add them. Reorder sections using handles or up/down controls; duplicate and remove sections with undo/redo.
- Drag pages in the Pages panel or thumbnail strip to reorder them. Copy a page, including its custom translations, into another book.
- Edit headings, notes, page palettes, word columns, letter case, and visible translations. **Page picture style → Outlines for coloring** gives pictures black borders and white interiors, including in preview and print.
- Preview the book with an optional answer key. Print through the browser or select **Save as PDF** in its print dialog. Enable background graphics for pastel colors.

Long learning pages flow onto multiple printed sheets. The preview represents a logical learning page and can scroll; print preview shows the physical sheets.

## Languages and vocabulary

The top language selector changes the **parent interface**. The language bar above the canvas changes a page’s **main learning language** and the languages shown on multilingual activities. Custom headings and notes remain as authored.

The catalog has **604 concepts and 3,020 translations**, organized into 12 topics and 11 word categories: nouns, verbs, adjectives, adverbs, pronouns, determiners/articles, prepositions, conjunctions, interjections, number words, and everyday expressions. Search works across all translations and ignores accents; filters combine learning language, word type, topic, and initial letter.

Concepts have stable IDs. For example, `noun.car` resolves to `car`, `Auto`, `automobile`, `voiture`, and `coche`. Changing a language translates the selected meaning and preserves the chosen concepts. To rebuild an alphabet section for the new spelling, select it and use **Fill with letter words**.

Add custom words with a word type, emoji, and any translations you know. Missing custom translations appear as a dash. Vocabulary CSV export includes the current filtered selection, all five language columns, and custom words from the active book.

Words use dictionary forms. Some parts of speech or glosses differ across languages; articles and adjective endings depend on context. Sentence activities use complete authored versions with the appropriate articles, agreement, and word order. The catalog is application data, rather than a comprehensive dictionary or automatic translation service.

## Learning sections and activities

The editor offers 13 reusable sections:

- Letter spotlight, word cards, letter tracing, letter search, drawing space, and notes.
- A picture with its word in every selected language.
- Matching words between two languages.
- Picture sentences and printable sentence ordering.
- Present-tense verb practice with optional answers.
- Word-type sorting, counting pictures, and number play. Counting uses a visible 4 × 3 grid with exactly one picture per occupied cell. A saved seed spreads the pictures randomly and keeps their positions stable until **Shuffle pictures** is clicked.

**Learn together** opens eight interactive activities: counting, comparing groups, missing numbers, translation matching, sentence ordering, verb completion, word-type recognition, and initial-letter recognition. Number practice starts at 1–5, with an optional 1–10 range. Printable number tasks also support zero; coloring tasks always use outlines. Activities have gentle retry feedback, no timer, and a discovery counter. Translation practice can use the current page’s words or the whole library.

There are **32 curated picture sentences**, each written in all five languages, and **24 common verbs** with six explicit present-tense forms per language (720 forms). Other tenses and arbitrary sentence generation are not implemented. New conjugation tables and sentence translations should be reviewed explicitly rather than inferred mechanically.

The 16 original SVG illustrations cover the initial illustrated words. Other concepts use device emoji, which can vary by platform and sometimes provide an approximate visual cue. Custom words can use an emoji chosen by the parent. Outline mode converts SVG shapes to black strokes and white fills; emoji are traced locally into SVG edges using a browser canvas. Unsupported outlines show an availability notice. Emoji contour quality depends on the device’s artwork; the original SVG illustrations give the cleanest coloring shapes.

## Saving and recovery

Books stay in this browser’s local storage. There are no accounts, shared editing, backend, or device sync yet. Standalone-file storage and localhost storage are separate; use a book backup to transfer work.

- Download JSON backups and import them from My books. Import adds separate copies.
- Existing version 1 books and backups migrate to version 2, preserving custom text and unfamiliar words.
- Unreadable stored data is preserved. Download the original data before explicitly starting a fresh workspace.
- A tab that detects edits from another tab blocks content writes until reloaded, so it cannot silently overwrite newer books.
- Save failures remain visible and books can still be downloaded from memory.

## Layout and extension points

| File | Responsibility |
| --- | --- |
| `dist/app.js` | Events, editing actions, dialogs, speech, downloads, printing |
| `dist/views.js` | Parent UI and activity views |
| `dist/model.js` | Books/pages/sections, transactions, undo, schema validation and migration |
| `dist/data/lexicon.js` | Curated concept rows: ID, emoji, five translations |
| `dist/vocabulary.js` | Word lookup, visual resolution, multilingual search and alphabets |
| `dist/i18n.js` | Complete five-language UI and instruction messages |
| `dist/grammar.js` | Explicit conjugations and complete picture sentences |
| `dist/activities.js` | Pure question generation and answer checks |
| `dist/numeracy.js` | Stable randomized grids, number options, sequences, and comparisons |
| `dist/outline.js` | SVG line art and local emoji-edge tracing |
| `dist/page-renderer.js` | Printable learning sections |
| `dist/ui-utils.js` | Escaping, icons, theme CSS |
| `dist/styles.css`, `dist/learning.css` | Base design, multilingual views, responsive and print styling |
| `scripts/build-standalone.mjs` | Dependency-free module bundling into `outputs/little-pages.html` |
| `tests/` | Catalog, model, rendering, and action regression tests |

Follow the repository’s `AGENTS.md`. Keep it slim and reconcile existing instructions when the architecture or workflow changes.

Grammar reference points used during implementation: [Duden: essen](https://www.duden.de/konjugation/essen), [Académie française: manger](https://www.dictionnaire-academie.fr/conjuguer/A9M0490), [Treccani: presente](https://www.treccani.it/enciclopedia/presente_%28Enciclopedia-dell%27Italiano%29/), and [El Colegio de México: regular conjugation paradigms](https://dem.colmex.mx/Conjugacion/Regular). Vocabulary and example sentences are original curated application content, not copied dictionary entries.

## Verification

```sh
npm run check
npm test
npm run build:standalone
```

The 66 dependency-free tests cover complete translations, initial-letter behavior, conjugations, question correctness, all UI locales, migrations, recovery, escaping, page transfer, drag/drop handlers, undo, grouped typing, activities, printing markup, bulk alphabet creation, page categories, coloring export, exact counting grids, stable shuffle seeds, and first-number tasks.

Actual browser checks in Brave covered:

- German interface switching while retaining English learning content.
- Creating a German book with all five learning languages.
- Searching `Auto`, inspecting the shared car concept, and adding a five-language card.
- Completing `Ich esse einen Apfel` through the sentence tiles and receiving correct feedback.
- Incorrect and correct German conjugation answers, plus German-to-Spanish matching.
- Reloading with the book, languages, and added section preserved.
- The editor at 400 px and vocabulary library at 375 px, with readable controls and no horizontal page overflow.
- Browser print preview, including a long logical page flowing to a second sheet. Nothing was sent to a physical printer.
- Keyboard focus wrapping inside the preview dialog and Escape returning focus to the editor.

The new Language-page chooser was also checked in the browser. Coloring output was rendered and inspected separately for all 16 original SVG illustrations and sample raster contours. A full browser pass of the new number templates and emoji-canvas rendering was limited by native automation timeouts and active-window changes.

The Node harness is a logic and rendering check, not a browser-layout engine. Voice playback, every possible printed combination, and physical printing have not been verified.

## Hosting

`dist/` is a complete static site and can be served without a build step. The private Sites project is registered in `.openai/hosting.json`; reuse its identity. Previous publication attempts were blocked by this workspace’s network restrictions, so there is no verified deployed URL. Use the local server or standalone app for now.
