# ProjectsPage

The Projects index: page title and lede, then every project as a ProjectCard in the card grid. A reference, not a component.

- **Order:** ongoing projects first, then by end date, newest first.
- **Grid:** `ct-cards ct-cards--stretch`: one project spans the full width with its plate on the left (as now, with only tristanrw.info); from two it becomes the normal grid (2 columns on tablets, 3 from 900px). No filters and no paging; the page simply grows. If it ever passes about a dozen projects, consider a compact list below the first six cards, like the Notes rows.
- **Landing page:** "Selected projects" shows the projects named in the page (`<SelectedProjects slugs={[…]} />`, one to three), without `--stretch`: one card keeps one column's width, as it would among three.
- Each card links to the project's page: an ArticleHeader with the years instead of a date, the one-line description, and links to the live site or source if there are any, then Prose with Plates.
