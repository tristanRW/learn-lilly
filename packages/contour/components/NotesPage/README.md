# NotesPage

The Notes index: page title and lede, a search-and-sort bar, and every note in one vertical list, newest first. A reference, not a component.

- **Rows** are PostList rows (date, title, one-line description, reading time). No tags and no groups for now.
- **Search** matches every word typed, ignoring case and accents, in the title and description, as you type. The count on the right says "2 notes" or "1 of 2 notes"; with no match the list is replaced by an EmptyState ("No notes match “…”.") with a quiet **clear the search**.
- **Sort:** Newest first (default), Oldest first, Shortest read, Longest read. Ties fall back to newest first.
- The query and sort are kept in the address (`/notes?q=astro&sort=shortest`), so a search can be linked and survives Back.
- **Without JavaScript** the bar stays hidden and the page is simply the full list, newest first. With JavaScript (`<html class="js">`, set by `theme-init.js`) the bar's room is reserved from the start (`visibility: hidden`), so showing it moves nothing: no layout shift. `Contour.bindLists()` shows and wires it; the markup is in the preview (`data-list-root`, `data-list-bar`, `data-list-search`, `data-list-sort`, `data-list-count`, `data-list`, `data-list-empty`).
- **Growing:** one list is fine for the first hundred or so notes; the search keeps it usable. Past that, add year markers in the date column or split by year — not before.
- The sort menu is the site's Dropdown (`ct-dropdown ct-dropdown--field`, see Dropdown): a native `<details>` with a framed button and a panel of four buttons (`data-value`), styled like the language menu in the header. `bindLists()` reads the chosen value, marks it `aria-current` and shows its text in `[data-dropdown-value]`.
