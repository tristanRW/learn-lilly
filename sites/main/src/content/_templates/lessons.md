---
# Copy this file to src/content/lessons/<kebab-name>.md. The file name is the URL slug:
# /lernen/<kebab-name>/. This template folder is not a collection, so it is never built.

# REQUIRED. Title of the learning page.
title: Satz des Pythagoras

# REQUIRED. One line, max 160 characters. Shown under the title, on cards, in search results and
# link previews.
description: Eine Zeile, worum es geht.

# REQUIRED. One of the subjects in src/lib/taxonomy.ts (SUBJECTS): mathematik, physik, chemie,
# biologie, deutsch, englisch, geschichte, geografie, informatik.
subject: mathematik

# REQUIRED. The topic, in words. Learning pages with the same topic are grouped in the filter.
topic: Satz des Pythagoras

# REQUIRED. The Austrian school years (Schulstufen, 1–13) it is for. 5–8 = 1.–4. Klasse.
grades: [7]

# REQUIRED. einstieg (first contact), grundlagen (the core of the topic) or vertiefung
# (applying it, harder tasks).
level: grundlagen

# REQUIRED. Publication date, YYYY-MM-DD. The list is newest first.
date: 2026-12-10

# OPTIONAL. Date of the last meaningful revision, YYYY-MM-DD. Shown as "Überarbeitet …".
# updated: 2026-12-15

# OPTIONAL. The folder of an interactive tool in public/interaktiv/ (sites/main/README.md).
# interactive: satz-des-pythagoras

# OPTIONAL. Other learning pages (their file names), shown under "Passt dazu".
related: []

# OPTIONAL. Extra words the search finds (not shown).
tags: []

# OPTIONAL. true = visible in `npm run dev` only, never published. Default: false.
draft: false
---

Intro paragraph. Start sections at `##` — the `#` heading comes from `title`.

## First section

Text…

<!--
Markdown (.md) is the default. Write the design system's content patterns as its Prose README
shows them, e.g. a "Merke" box:
  <aside class="ct-inset ct-framed" role="note"><p class="ct-inset__label">Merke</p><p>…</p></aside>
Tables, lists and code blocks are plain Markdown.

Only if this entry needs a component, rename it to .mdx (and delete this comment: MDX allows no
HTML comments). There, without an import (src/components/EntryContent.astro provides them):
  <Inset>…</Inset>, <Inset tone="warning">…</Inset>
  <Quote source="Who said it">The quotation.</Quote>
  <Sidenote n={1}>A short note beside the sentence.</Sidenote>
  ---   (a dimension line)
-->
