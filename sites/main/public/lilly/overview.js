// learn.lilly overview (/, src/views/OverviewView.astro): The overview's filters: one choice per row (subject, school year), combined; kept in the
// address. A row matches when its data-<facet> lists the chosen value.
const box = document.querySelector('[data-lilly-filters]');
const rows = [...document.querySelectorAll('.lilly-list > li')];
const count = document.querySelector('[data-lilly-count]');
const empty = document.querySelector('[data-lilly-empty]');
const groups = [...document.querySelectorAll('[data-lilly-filter]')];

const chosen = new Map();
const params = new URLSearchParams(location.search);
for (const group of groups) {
  const key = group.dataset.lillyFilter ?? '';
  const value = params.get(key) ?? '';
  const known = [...group.querySelectorAll('button')].some((b) => b.dataset.value === value);
  chosen.set(key, known ? value : '');
}

function apply() {
  for (const group of groups) {
    const value = chosen.get(group.dataset.lillyFilter ?? '') ?? '';
    for (const button of group.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.value === value));
    }
  }
  let shown = 0;
  for (const row of rows) {
    const match = [...chosen].every(
      ([key, value]) => !value || (row.dataset[key] ?? '').split(' ').includes(value),
    );
    row.hidden = !match;
    if (match) shown++;
  }
  if (count) count.textContent = `${shown} ${shown === 1 ? 'Lernseite' : 'Lernseiten'}`;
  if (empty) empty.hidden = shown > 0;
  const query = new URLSearchParams([...chosen].filter(([, v]) => v));
  const search = query.size ? `?${query}` : '';
  if (search !== location.search) history.replaceState(null, '', `${location.pathname}${search}`);
}

for (const group of groups) {
  group.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    chosen.set(group.dataset.lillyFilter ?? '', button.dataset.value ?? '');
    apply();
  });
}
document.querySelector('[data-lilly-reset]')?.addEventListener('click', () => {
  for (const key of chosen.keys()) chosen.set(key, '');
  apply();
});

if (box) box.hidden = false;
apply();
