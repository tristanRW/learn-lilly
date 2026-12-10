# Filters

Rows of tags above a list (PostList or ProjectCard grid), one row per facet: a muted label and the choices, the first of which is "all". Added for learn.lilly (subject, school year, topic, level).

```html
<section data-list-root data-noun-one="Lernseite" data-noun-many="Lernseiten">
  <div class="ct-listbar" role="search" data-list-bar hidden>…search, sort, count…</div>
  <div class="ct-filters" role="group" aria-label="Filter" data-list-filters hidden>
    <div class="ct-filters__row">
      <p class="ct-filters__label" id="filter-fach">Fach</p>
      <ul class="ct-tags" aria-labelledby="filter-fach" data-list-filter="fach">
        <li><button type="button" class="ct-tag ct-framed" data-value="" aria-current="true">Alle</button></li>
        <li><button type="button" class="ct-tag ct-framed" data-value="mathematik">Mathematik</button></li>
      </ul>
    </div>
  </div>
  <div class="ct-cards" data-list>
    <div class="ct-cards__cell" data-date="2026-12-10" data-fach="mathematik" data-stufe="7 8">…</div>
  </div>
</section>
```

- `bindLists()` shows the box (it ships `hidden`, so without JavaScript the page is the full list), marks the chosen tag with `aria-current="true"` (accent frame, semibold), and keeps each facet in the address (`?fach=mathematik`), so a filtered list can be linked.
- A row matches a facet when its `data-<facet>` lists the value; several values are space-separated (`data-stufe="7 8"`). Facets combine with AND, and with the search.
- "Clear the search" in the empty state also resets the filters.
- Labels in sentence case; the label column is 9rem from 600px, stacked above the tags on phones.
