// contour-code.js — a Shiki transformer for Astro that turns every code block
// into the Contour CodeBlock: a title strip (file name, language, Copy) above
// the framed code, and line numbers on longer blocks.
//
// Use: through shiki-config.js (contourShikiConfig() in astro.config.mjs, see the
// CodeBlock README); it adds this transformer last. Don't wire it up separately.
//
// In a Markdown fence:
//   ```ts title="src/lib/reading-time.ts"     file name in the strip
//   ```ts lines                                force line numbers on
//   ```ts nolines                              force them off
// Blocks of LINES_FROM lines or more get numbers without asking.

const LINES_FROM = 10;

const LANGUAGE_NAMES = {
  astro: 'Astro', ts: 'TypeScript', typescript: 'TypeScript', tsx: 'TSX',
  js: 'JavaScript', javascript: 'JavaScript', mjs: 'JavaScript', jsx: 'JSX',
  css: 'CSS', scss: 'SCSS', html: 'HTML', json: 'JSON', jsonc: 'JSON',
  md: 'Markdown', markdown: 'Markdown', mdx: 'MDX', yaml: 'YAML', yml: 'YAML',
  toml: 'TOML', sh: 'Shell', bash: 'Shell', zsh: 'Shell', shell: 'Shell',
  shellsession: 'Terminal', console: 'Terminal', diff: 'Diff', sql: 'SQL',
  python: 'Python', py: 'Python', ini: 'Config', dotenv: 'Environment',
};

const el = (tagName, properties, children = []) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });

// The theme colours tokens with CSS variables, and Shiki writes them as style attributes
// (style="color:var(--code-keyword)"). A Content Security Policy without 'unsafe-inline'
// for styles blocks those, so they are turned into classes (bundle.css: .ct-tok-keyword …).
// Returns the classes; the hooks add them with Shiki's addClassToHast(), which merges them into
// Shiki's own `class` (setting `className` beside it gave the <pre> two class attributes in
// Markdown, and in MDX dropped `astro-code`, and with it the block's background and line styles).
function classesFromStyle(node) {
  const style = node.properties?.style;
  if (typeof style !== 'string') return [];
  const classes = [];
  const rest = [];
  for (const declaration of style.split(';').map((d) => d.trim()).filter(Boolean)) {
    const [property, value] = declaration.split(':').map((part) => part.trim());
    const color = property === 'color' && /^var\(--code-([a-z]+)\)$/.exec(value);
    if (color) classes.push(`ct-tok-${color[1]}`);
    else if (property === 'font-weight' && value === 'bold') classes.push('ct-tok--bold');
    else if (property === 'font-style' && value === 'italic') classes.push('ct-tok--italic');
    else if (property === 'text-decoration' && value === 'underline') classes.push('ct-tok--underline');
    else if (property === 'background-color' && value === 'var(--code-bg)') continue; // bundle.css: .astro-code
    else if (property === 'overflow-x' && value === 'auto') continue; // bundle.css: .astro-code
    else rest.push(declaration);
  }
  if (rest.length) node.properties.style = rest.join(';');
  else delete node.properties.style;
  return classes;
}

export function contourCode() {
  return {
    name: 'contour-code',
    span(span) {
      for (const name of classesFromStyle(span)) this.addClassToHast(span, name);
    },
    pre(pre) {
      for (const name of classesFromStyle(pre)) this.addClassToHast(pre, name);
      const meta = this.options.meta?.__raw ?? '';
      const lineCount = this.source.replace(/\n$/, '').split('\n').length;
      const on = /(^|\s)lines(\s|$)/.test(meta) || (lineCount >= LINES_FROM && !/(^|\s)nolines(\s|$)/.test(meta));
      if (on) this.addClassToHast(pre, 'has-lines');
    },
    root(root) {
      const index = root.children.findIndex((n) => n.type === 'element' && n.tagName === 'pre');
      if (index < 0) return;
      const pre = root.children[index];
      const meta = this.options.meta?.__raw ?? '';
      const title = /title="([^"]+)"/.exec(meta)?.[1] ?? '';
      const lang = this.options.lang;
      const language = LANGUAGE_NAMES[lang] ?? (lang && !['text', 'plaintext', 'txt'].includes(lang) ? lang : '');

      const bar = el('figcaption', { className: ['ct-code__bar'] }, [
        el('span', { className: ['ct-code__file'] }, title ? [text(title)] : []),
        ...(language ? [el('span', { className: ['ct-code__lang'] }, [text(language)])] : []),
        // shown by Contour.bindCodeCopy(); hidden without JavaScript
        el('button', { type: 'button', className: ['ct-code__copy'], hidden: true, dataCodeCopy: '' }, [text('Copy')]),
      ]);
      root.children[index] = el('figure', { className: ['ct-code'] }, [
        bar,
        el('div', { className: ['ct-framed'] }, [pre]),
      ]);
    },
  };
}
