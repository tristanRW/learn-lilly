const WORDS_PER_MINUTE = 220;

/**
 * Reading time in minutes of a Markdown/MDX body: words ÷ 220, rounded up, at
 * least 1. Counts running text; fenced code, raw HTML, MDX imports and link
 * URLs are not read. Computed at build time from `entry.body`.
 */
export function readingMinutes(body = ''): number {
  const words = body
    .replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, ' ')
    .replace(/^(import|export) .*$/gm, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
