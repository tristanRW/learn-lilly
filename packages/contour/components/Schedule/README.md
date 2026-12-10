# Schedule

The About page's background table — focus areas, education, occupations — drawn like a schedule on a technical drawing: a drafted frame, a small header row, construction lines between rows, a stronger `line` between groups, and each group's name as an italic Literata annotation in the first column. Years sit right-aligned in tabular figures.

```html
<div class="ct-framed">   <!-- the frame overshoots by 6px around a schedule -->
  <table class="ct-schedule">
    <caption class="ct-visually-hidden">Focus, education and occupation</caption>
    <thead><tr><th scope="col"><span class="ct-visually-hidden">Group</span></th><th scope="col">What</th><th scope="col">Details</th><th scope="col" class="ct-schedule__when">When</th></tr></thead>
    <tbody>
      <tr><th scope="rowgroup" rowspan="2">Education</th>
          <td class="ct-schedule__what">[Degree]</td><td class="ct-schedule__where">[School]</td><td class="ct-schedule__when">2015–2020</td></tr>
      <tr><td class="ct-schedule__what">[Degree]</td><td class="ct-schedule__where">[School]</td><td class="ct-schedule__when">2011–2015</td></tr>
    </tbody>
    <!-- one <tbody> per group: Focus, Education, Occupation -->
  </table>
</div>
```
- One `<tbody>` per group, the group name in a `<th scope="rowgroup" rowspan="n">` on its first row.
- **Focus** rows have no years: leave the When cell empty. **Details** holds the school or organisation, or for a focus area one line on what it covers.
- Newest first within each group; "now" for something ongoing ("2023 – now").
- Below 600px the table becomes a stack: the group name above its rows, the years to the right of each entry, the details below it.
- A real table, so screen readers announce the columns; the empty header cell over the group names is labelled "Group".
