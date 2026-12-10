// A small, forgiving scanner for the HTML Astro emits: start tags with their attributes, and the
// text of each <script>. Enough for the build checks; no dependency.

export interface Tag {
  name: string;
  attrs: Record<string, string>;
  /** The text between <script> and </script>. */
  text?: string;
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  '#39': "'",
  apos: "'",
};
const decode = (value: string) =>
  value.replace(/&(amp|lt|gt|quot|#39|apos);/g, (_, name: string) => ENTITIES[name]!);

export function parseAttributes(source: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  for (const match of source.matchAll(
    /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/g,
  ))
    attrs[match[1]!.toLowerCase()] = decode(match[2] ?? match[3] ?? match[4] ?? '');
  return attrs;
}

export function scanTags(html: string): Tag[] {
  const tags: Tag[] = [];
  const withoutComments = html.replace(/<!--[\s\S]*?-->/g, '');
  const pattern = /<([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(withoutComments))) {
    const name = match[1]!.toLowerCase();
    const tag: Tag = { name, attrs: parseAttributes(match[2]!) };
    if (name === 'script') {
      const end = withoutComments.indexOf('</script', pattern.lastIndex);
      tag.text = withoutComments.slice(pattern.lastIndex, end < 0 ? undefined : end);
      if (end >= 0) pattern.lastIndex = end;
    }
    tags.push(tag);
  }
  return tags;
}

/** The URLs of a srcset ("a.png 1x, b.png 2x" → ["a.png", "b.png"]). */
export const srcsetUrls = (srcset: string): string[] =>
  srcset
    .split(/,\s+/)
    .map((part) => part.trim().split(/\s+/)[0] ?? '')
    .filter(Boolean);

export const escapeHtml = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (c) => `&${{ '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot', "'": '#39' }[c]};`,
  );
