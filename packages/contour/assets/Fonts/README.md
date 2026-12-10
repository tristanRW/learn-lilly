# Fonts

The master files for both typefaces, straight from Google Fonts, plus their licences. Both are under the SIL Open Font License 1.1: free to use, embed and self-host, and modified versions may not use the original font name.

| file | family | axes | version |
| --- | --- | --- | --- |
| `Literata-VariableFont_opsz_wght.ttf` | Literata, upright | optical size 7–72, weight 200–900 | 3.103 |
| `Literata-Italic-VariableFont_opsz_wght.ttf` | Literata, italic | optical size 7–72, weight 200–900 | 3.103 |
| `AtkinsonHyperlegibleNext-VariableFont_wght.ttf` | Atkinson Hyperlegible Next, upright | weight 200–800 | 2.001 |
| `AtkinsonHyperlegibleNext-Italic-VariableFont_wght.ttf` | Atkinson Hyperlegible Next, italic | weight 200–800 | 2.001 |

- `make-web-fonts.sh`: makes the four web fonts in `../../fonts/` from these masters (see below).
- `OFL-Literata.txt`, `OFL-AtkinsonHyperlegibleNext.txt`: the licences. Keep them next to the fonts wherever you ship them.

The four TTF files are complete. Every static weight in the Google Fonts download (Regular, SemiBold, the `Literata_18pt` / `_24pt` / `_36pt` / `_60pt` optical-size cuts, and so on) is a fixed point inside them, so no other font file is needed.

## Webfonts in use

`fonts/` holds the four variable web fonts. `tokens.json` declares them, and the page, the previews and the site use them. Literata is **narrowed to what the design uses**; Atkinson is the plain Latin subset.

| file | size | what is in it | the unsubsetted font (not shipped) |
| --- | --- | --- | --- |
| `fonts/Literata-Variable-latin.woff2` | 111 KB | weights 300–500, optical sizes 14–72, English and German | 393 KB |
| `fonts/Literata-Italic-Variable-latin.woff2` | 109 KB | the same, italic | 396 KB |
| `fonts/AtkinsonHyperlegibleNext-Variable-latin.woff2` | 43 KB | all weights, Latin, Latin Extended-A | 48 KB |
| `fonts/AtkinsonHyperlegibleNext-Italic-Variable-latin.woff2` | 47 KB | all weights, Latin, Latin Extended-A, italic | 52 KB |

Why narrowed: the serif styles run at weights 320–500 and from 14 to 68 px, so the other weights are never drawn, and the design never goes below 14px, so the optical sizes 7–14 are never drawn either. Keeping them made the files 190 KB each, and that kept the pages below a Lighthouse performance of 0.95 (measured: 0.88–0.91 with them, 0.96 with the narrowed ones; the text widths are identical to within 0.1 px). `make-web-fonts.sh` in this folder makes them from the master files. If a design style ever needs a weight above 500 or a size below 14px, widen the ranges there and in `tokens.css` / `tokens.json` (`font-weight`), and run it again.

The narrowed files keep every OpenType feature and cover English and German (including ß and ẞ), typographic quotes and dashes, €, ™ and arrows. Unicode ranges:

```
U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD
```

There are no full, unsubsetted WOFF2 files in the system any more (the site never used them). If a page ever needs characters outside the subset or weights above 500, widen the ranges in `make-web-fonts.sh` and in `tokens.json` (`font-weight`), regenerate `tokens.css` (`assets/Tokens/make-tokens.mjs`) and run the script again; or make a second file for the remaining range and add it as another `@font-face` with the remaining `unicode-range`, so browsers download it only when such a character appears.

**Atkinson Hyperlegible Next** keeps all weights (no narrowing) and a wider Latin set than Literata: Basic Latin, Latin-1, most of Latin Extended-A (Polish, Czech, Turkish, Romanian and so on), the usual punctuation, € and ™. It drops Greek, maths symbols and a few rare letters (335 of the master's 362 characters; 43 KB and 47 KB). `make-web-fonts.sh` makes these two files as well, with its own Unicode list: it is not the Literata list, which would cut Latin Extended-A.

**Reproducibility.** Running the script gives the two Atkinson files byte for byte as committed. The two Literata files come out with the same characters, glyphs, axes, features and metrics, but a few dozen bytes different, because the committed ones were packed by another fontTools version. Commit the regenerated files only when you change a range; otherwise leave them.

**What is checked.** `npm run check:contour` (repository root) fails if `fonts/` is missing a file that `tokens.json` declares, or if a removed file (the full WOFF2 files) comes back.

## Generating other variants

With Python and fontTools (`pip install fonttools brotli`):

```sh
# the same variable WOFF2 as in fonts/
fonttools ttLib.woff2 compress -o Literata-Variable.woff2 Literata-VariableFont_opsz_wght.ttf

# a smaller file: Latin only (covers English and German; make-web-fonts.sh also narrows weights and optical sizes)
pyftsubset Literata-VariableFont_opsz_wght.ttf --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD" \
  --layout-features='*' --flavor=woff2 --output-file=Literata-latin.woff2

# a static instance, e.g. the hero headline at weight 320, optical size 72
fonttools varLib.instancer Literata-VariableFont_opsz_wght.ttf wght=320 opsz=72 -o Literata-Display-320.ttf

# a narrower variable range, e.g. keep weights 300–600 only
fonttools varLib.instancer Literata-VariableFont_opsz_wght.ttf wght=300:600 -o Literata-300-600.ttf
```

`make-web-fonts.sh` is the exact recipe for all four files in `fonts/`. Keep `layout-features='*'` so ligatures, small caps and tabular figures survive.
