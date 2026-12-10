/**
 * Wraps rendered slot HTML in a paragraph unless it already starts with a block element. MDX
 * wraps a component's children in <p> when they stand on lines of their own and leaves them bare
 * when they share the tags' line, and Prettier moves them between the two; content components
 * (Inset, Quote) use this so that their output does not depend on how the MDX is formatted.
 */
export function asBlock(html: string): string {
  const body = html.trim();
  return /^<(p|ul|ol|div|blockquote|figure|pre|dl)[\s>]/.test(body) ? body : `<p>${body}</p>`;
}
