# Data sources

This document lists where the data used by each GeoGal game comes from, how it was processed and how to update it.

## Municipalities of Galicia

Used by **A ruta máis curta**, **Concello misterioso** and the list of municipalities.

| File | Content |
| --- | --- |
| `src/data/municipalities.ts` | Original boundaries of the 313 municipalities, in EPSG:25829 (ETRS89 / UTM zone 29N). |
| `src/data/municipalities-wgs84.ts` | The same boundaries converted to WGS84 longitude/latitude. |
| `src/data/adjacencyMap.json` (and `.ts`) | Which municipalities share a border with which. |

The boundaries were downloaded in GeoJSON format from the [Xunta de Galicia Map Center](https://mapas.xunta.gal/es/mapas/informacion-geografica/centro-de-descargas). The features carry `INSPIREID` values of the form `ES.IGN.BDDAE.*`, so they come from the BDDAE (Base de Datos de Divisiones Administrativas de España) of the © [Instituto Geográfico Nacional](https://www.ign.es), which is the attribution shown in the app footer.

Processing (scripts in `src/data/scripts/`):

1. `transform.js` converts the coordinates from EPSG:25829 to WGS84 with [proj4js](http://proj4js.org) and rounds them to 5 decimal places.
2. `adjacency.js` builds the adjacency map with [Turf.js](https://turfjs.org) `booleanIntersects`.

The README explains map projections and these steps in more detail.

**Concello misterioso** computes centroids, distances and directions from `municipalities-wgs84.ts` at runtime with [d3-geo](https://d3js.org/d3-geo). No extra data is needed.

## Palabra do día

The game uses two word lists.

### Daily answers: `src/games/palabra/dictionary.ts`

A list of about 3,300 five-letter Galician words provided by the project owner. It is kept exactly as received. `src/games/palabra/words.ts` decides which of them can be the word of the day:

- It drops words with letters that are not part of the Galician alphabet (j, k, w, y), such as *kyrie* or *rugby*.
- It drops entries written with a stress mark that normal spelling does not use, such as the verb forms *vótar* or *rétar* (an accented vowel followed by a final *-ar/-er/-ir*). This also drops a few real words such as *dólar* or *líder*.
- It drops an explicit list (`NOT_ANSWERS`) of noise entries, foreign words, units and vulgar or offensive words.
- It removes duplicates once accents are ignored.

Every word in the list is still accepted as a guess.

### Accepted guesses: `src/games/palabra/hunspell-words.ts`

All five-letter word forms from the Galician [Hunspell](https://hunspell.github.io) spelling dictionary, so plurals and verb conjugations are accepted as guesses. The file is generated and must not be edited by hand.

- **Source:** the npm package [`dictionary-gl`](https://www.npmjs.com/package/dictionary-gl), built by [wooorm/dictionaries](https://github.com/wooorm/dictionaries/tree/main/dictionaries/gl) from [meixome/hunspell-gl](https://github.com/meixome/hunspell-gl).
- **Version:** pinned in `package.json` (`devDependencies`). The version used is written at the top of the generated file.
- **License:** GPL-3.0.
- **Generation:** `npm run generate:palabra` runs `scripts/generate-palabra-dictionary.mjs`. It keeps the lower-case entries of the dictionary (dropping proper nouns and multi-word entries), expands them with `unmunch` from hunspell-tools, keeps the forms that are exactly five letters long, and checks each of them with the `hunspell` spell checker. `unmunch` also produces forms that do not exist (it does not handle accented letters well), so only the forms `hunspell` accepts are kept.

To update the dictionary:

1. Install `hunspell` and `unmunch`: `sudo apt-get install hunspell hunspell-tools` on Debian/Ubuntu, or `brew install hunspell` on macOS.
2. Raise the version of `dictionary-gl` in `package.json` and run `npm install`.
3. Run `npm run generate:palabra`.
4. Commit the new `hunspell-words.ts`.

The app loads this list on demand, only when *Palabra do día* is opened. Guesses are compared without accents, and Ñ counts as its own letter.

## Escaleira

Uses the same daily-answer list as *Palabra do día* (see above). Every day a start word is picked and a target word exactly four one-letter changes away, both from that list. The intermediate words a player types are checked against both word lists.

## Contrarreloxo de provincias

Uses the municipality names and provinces from `src/data/municipalities-wgs84.ts` (see *Municipalities of Galicia*).

## Refráns

`src/games/refrans/data.ts` holds 45 proverbs from the page [Proverbios galegos](https://gl.wikiquote.org/wiki/Proverbios_galegos) of Galician Wikiquote, licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The game credits the source. Vulgar and sexist proverbs were left out, and the text is kept as published there. The word between brackets in each proverb is the one the player has to guess.

[refraneirogalego.com](http://refraneirogalego.com) was considered too, but it only works over plain HTTP (its HTTPS certificate belongs to another domain) and states no reuse terms, so nothing was taken from it.

## Content written for the project

The content of these games was written for this project and should be reviewed by a native speaker:

| Game | File | Content |
| --- | --- | --- |
| Catro grupos | `src/games/grupos/data.ts` | Puzzles of four groups of four words on Galician themes (food, mythology, geography, traditions...). |
| Sopa de letras | `src/games/sopa/themes.ts` | Themes of eight words each (seafood, trees, music, mythology, weather...). |
| Enxebrismos | `src/games/enxebrismos/data.ts` | Pairs of a Spanish-influenced word and the correct Galician form. Only clear cases are included, where the first form is not accepted by the dictionary of the [Real Academia Galega](https://academia.gal/dicionario). |
| Ríos e montes | `src/games/rios/data.ts` | Questions about where rivers flow into, which towns they cross, and Galician mountain ranges and peaks, each with three wrong options. |

To add content, edit those files.

## Daily challenge and player data

Every game picks its daily challenge from the date in Europe/Madrid, so every player gets the same one. Progress and statistics are stored only in the player's browser (`localStorage`); there are no accounts or cookies. Visits are counted with [Vercel Web Analytics](https://vercel.com/docs/analytics), which does not use cookies.
