#!/usr/bin/env bash
# Makes the four web fonts in ../../fonts/ from the master files in this folder.
# Needs Python 3 with fontTools and brotli:  pip install fonttools brotli
#
# Narrowed to what the design uses: weights 300–500 (the serif styles run 320–500),
# optical sizes 14–72 (the serif styles run from 14 to 68 px; the design never goes below 14px),
# and English and German characters. About 110 KB each instead of 190 KB.
# Atkinson Hyperlegible Next keeps all weights and a wider Latin set (Latin-1, Latin Extended-A and
# the usual punctuation, so Polish, Czech, Turkish and so on still work); it only drops Greek,
# maths symbols and a few rare letters. About 43 KB and 47 KB. See README.md in this folder.
set -euo pipefail
cd "$(dirname "$0")"

unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
atkinson_unicodes="U+0020-007E,U+00A0-00AC,U+00AE-00B4,U+00B6-0107,U+010A-0113,U+0116-011B,U+011E-0123,U+0126-0127,U+012A-012B,U+012E-0133,U+0136-0137,U+0139-013E,U+0141-0148,U+0150-0155,U+0158-015B,U+015E-0165,U+016A-016B,U+016E-017E,U+0192,U+0218-021B,U+02C6-02C7,U+02D8-02DD,U+0300-0304,U+0306-0308,U+030A-030C,U+0326-0328,U+1E9E,U+2009,U+2013-2014,U+2018-201A,U+201C-201E,U+2020-2022,U+2026,U+2030,U+2039-203A,U+2044,U+20AC,U+2122,U+2212,U+2215,U+2248,U+2260,U+2264-2265"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

narrow() { # master, result
  python3 -m fontTools.varLib.instancer "$1" wght=300:500 opsz=14:72 -o "$tmp/narrow.ttf" >/dev/null
  python3 -m fontTools.subset "$tmp/narrow.ttf" --unicodes="$unicodes" --layout-features='*' \
    --flavor=woff2 --output-file="../../fonts/$2"
}
narrow Literata-VariableFont_opsz_wght.ttf Literata-Variable-latin.woff2
narrow Literata-Italic-VariableFont_opsz_wght.ttf Literata-Italic-Variable-latin.woff2

subset() { # master, result, unicodes (no narrowing: every weight stays)
  python3 -m fontTools.subset "$1" --unicodes="$3" --layout-features='*' \
    --flavor=woff2 --output-file="../../fonts/$2"
}
subset AtkinsonHyperlegibleNext-VariableFont_wght.ttf AtkinsonHyperlegibleNext-Variable-latin.woff2 "$atkinson_unicodes"
subset AtkinsonHyperlegibleNext-Italic-VariableFont_wght.ttf AtkinsonHyperlegibleNext-Italic-Variable-latin.woff2 "$atkinson_unicodes"
ls -l ../../fonts
