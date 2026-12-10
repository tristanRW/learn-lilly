// The click-to-load placeholder of an external embed, as an HTML string: rendered by
// ConsentEmbed.astro. No preview image (never a hot-linked thumbnail): the service, its provider, what loading means, a
// link to the provider's privacy policy, "Load this once" and "Always allow <category>". The
// iframe keeps its address in data-src until the consent manager activates it.
import { escapeHtml } from './html.ts';
import { fmt, localized, pick, texts } from './texts.ts';
import type { Expanded, Locale } from './types.ts';

export interface EmbedOptions {
  service: string;
  src: string;
  title: string;
  locale: Locale;
}

const button = (label: string, attr: string) =>
  `<button class="ct-btn ct-btn--small ct-framed ct-focusable" type="button" ${attr}>${escapeHtml(label)}</button>`;

export function embedHtml(
  expanded: Expanded,
  { service: id, src, title, locale }: EmbedOptions,
): string {
  const service = expanded.services[id];
  if (!service) throw new Error(`ConsentEmbed: no service "${id}" in the registry`);
  if (service.categories.every((c) => c === 'strictly-necessary'))
    throw new Error(`ConsentEmbed: "${id}" is strictly necessary; embed it directly with its tag`);
  const t = texts(locale);
  const name = pick(service.name, locale);
  const provider = service.provider
    ? localized(service.provider.company, locale).split(',')[0]!
    : name.text;
  const policy = service.provider?.privacyPolicyUrl;
  const policyUrl = policy ? localized(policy, locale) : undefined;
  const category = service.categories.find((c) => c !== 'strictly-necessary')!;
  const allow =
    service.categories.length === 1
      ? button(
          fmt(t.alwaysAllow, { category: t.category[category].name }),
          `data-consent-allow="${category}" hidden`,
        )
      : '';
  const lang = name.lang ? ` lang="${name.lang}"` : '';
  return [
    `<figure class="ct-embed ct-framed" data-consent-embed="${escapeHtml(id)}">`,
    `<div class="ct-embed__notice">`,
    `<p class="ct-embed__title"><span${lang}>${escapeHtml(name.text)}</span>: ${escapeHtml(title)}</p>`,
    `<p class="ct-embed__text">${escapeHtml(fmt(t.embedNote, { provider }))}`,
    policyUrl ? ` <a href="${escapeHtml(policyUrl)}">${escapeHtml(t.privacy)}</a>` : '',
    `</p>`,
    `<p class="ct-embed__text" data-consent-noscript>${escapeHtml(t.noScript)}</p>`,
    `<div class="ct-embed__actions">`,
    button(t.loadOnce, 'data-consent-once hidden'),
    allow,
    `</div></div>`,
    `<iframe class="ct-embed__frame" data-cookie-consent="${escapeHtml(id)}" data-src="${escapeHtml(src)}" title="${escapeHtml(title)}" loading="lazy" allowfullscreen hidden></iframe>`,
    `</figure>`,
  ].join('');
}
