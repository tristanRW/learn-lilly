// The consent manager: a same-origin module in <head> (ConsentHead.astro). It reads the stored
// decision, checks it (consent ID, policy version, lifetime, service lists; fail closed), activates tagged elements the decision allows, runs the banner, the
// Cookie settings dialog and the embed placeholders, and deletes what a withdrawal revokes.
// docs/consent.md describes it; the decision logic is in ../decision.ts.
import {
  allChoices,
  buildRecord,
  isEligible,
  needsDecision,
  readDecision,
  revokedServices,
  type State,
} from '../decision.ts';
import type { Choice, ConsentRecord, Method, OptionalCategory, RuntimeConfig } from '../types.ts';
import { OLD_KEYS, readConfig, STORAGE_KEY } from './config.ts';

type Listener = (state: Partial<State>) => void;

const ACTIVE = 'data-consent-active';
const URL_ATTRIBUTES = ['src', 'srcset', 'href', 'poster', 'data', 'imagesrcset'];

function start(config: RuntimeConfig) {
  const gpc =
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  const listeners = new Set<Listener>();
  let state: Partial<State>;
  let record: ConsentRecord | null;
  let raw: string | null;

  for (const key of OLD_KEYS)
    try {
      localStorage.removeItem(key);
    } catch {
      // storage blocked: nothing was stored
    }
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null; // storage blocked: undecided on every page
  }
  ({ state, record } = readDecision(raw, config, Date.now()));

  // ---------- Activation ----------
  let queue: Promise<void> = Promise.resolve();

  function runScript(old: HTMLScriptElement): Promise<void> {
    const script = document.createElement('script');
    for (const { name, value } of Array.from(old.attributes))
      if (name !== 'type' && name !== 'data-type') script.setAttribute(name, value);
    if (old.dataset.type) script.type = old.dataset.type;
    script.setAttribute(ACTIVE, '');
    script.text = old.text;
    const external = Boolean(old.src);
    const wait =
      external && !old.async
        ? new Promise<void>((resolve) => {
            script.addEventListener('load', () => resolve(), { once: true });
            script.addEventListener('error', () => resolve(), { once: true });
          })
        : Promise.resolve();
    old.replaceWith(script);
    return wait;
  }

  function activate(element: Element) {
    if (element.hasAttribute(ACTIVE)) return;
    if (element instanceof HTMLScriptElement) {
      element.setAttribute(ACTIVE, '');
      // In document order; a blocking external script finishes before the next one starts.
      queue = queue.then(() => runScript(element));
      return;
    }
    for (const attr of URL_ATTRIBUTES) {
      const value = element.getAttribute(`data-${attr}`);
      if (value === null) continue;
      element.setAttribute(attr, value);
      element.removeAttribute(`data-${attr}`);
    }
    element.setAttribute(ACTIVE, '');
    const embed = element.closest('[data-consent-embed]');
    if (embed) {
      embed.querySelector<HTMLElement>('.ct-embed__notice')?.setAttribute('hidden', '');
      element.removeAttribute('hidden');
    }
  }

  const eligible = (id: string) => isEligible(id, config, state);

  function activateAll(root: ParentNode = document) {
    for (const element of root.querySelectorAll('[data-cookie-consent]')) {
      const id = element.getAttribute('data-cookie-consent') ?? '';
      if (eligible(id)) activate(element);
    }
  }

  // An attribute on <html> per service that may run, for code without the API (Contour's theme).
  function applyRootAttributes() {
    for (const [id, service] of Object.entries(config.services))
      if (service.a) document.documentElement.toggleAttribute(service.a, eligible(id));
  }
  applyRootAttributes();

  // ---------- Deletion: what services that may not run stored on this site ----------
  function deleteItems(serviceIds: string[]) {
    const host = location.hostname;
    const parts = host.split('.');
    const domains = [
      '',
      host,
      ...parts
        .slice(1)
        .map((_, i) => parts.slice(i + 1).join('.'))
        .filter((d) => d.includes('.')),
    ];
    const cookieNames = document.cookie
      .split(';')
      .map((c) => c.split('=')[0]!.trim())
      .filter(Boolean);
    const keys = (storage: Storage) =>
      Array.from({ length: storage.length }, (_, i) => storage.key(i) ?? '');
    for (const id of serviceIds)
      for (const [name, type, prefix] of config.services[id]?.i ?? []) {
        const matches = (candidate: string) =>
          prefix ? candidate.startsWith(name) : candidate === name;
        try {
          if (type === 'cookie')
            for (const cookie of cookieNames.filter(matches))
              for (const domain of domains)
                document.cookie = `${cookie}=; Max-Age=0; Path=/${domain ? `; Domain=${domain}` : ''}`;
          else if (type === 'localStorage' || type === 'sessionStorage') {
            const storage = type === 'localStorage' ? localStorage : sessionStorage;
            for (const key of keys(storage).filter(matches)) storage.removeItem(key);
          } else if (type === 'indexedDB') indexedDB.deleteDatabase(name);
        } catch {
          // storage blocked: nothing to delete
        }
      }
  }

  // ---------- Decisions ----------
  function decide(choices: Partial<Record<OptionalCategory, Choice>>, method: Method) {
    const before = state;
    record = buildRecord(choices, method, config, { now: Date.now(), gpc });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      // storage blocked: the decision holds for this page only
    }
    state = { ...record.categories };
    const revoked = revokedServices(config, before, state);
    // Whatever a service that may not run left on this site goes, also what was stored before
    // the decision (keys from an earlier version of the site); a reload only if one was running.
    deleteItems(Object.keys(config.services).filter((id) => !eligible(id)));
    applyRootAttributes();
    for (const listener of listeners) listener(state);
    document.dispatchEvent(
      new CustomEvent('consent:change', { detail: { state, consentID: record.consentID } }),
    );
    if (revoked.length) {
      location.reload();
      return;
    }
    activateAll();
    renderUi();
  }

  // ---------- Banner, dialog, embeds ----------
  const dialog = () => document.getElementById('cookie-settings') as HTMLDialogElement | null;
  const banner = () => document.querySelector<HTMLElement>('[data-consent-banner]');

  function renderUi() {
    const show = config.categories.length > 0 && needsDecision(state);
    const b = banner();
    if (b) b.hidden = !show || Boolean(dialog()?.open);
    for (const element of document.querySelectorAll<HTMLElement>('[data-consent-gpc]'))
      element.hidden = !gpc;
    for (const element of document.querySelectorAll<HTMLElement>('[data-consent-id]'))
      element.textContent = record?.consentID ?? '';
    for (const element of document.querySelectorAll<HTMLTimeElement>('[data-consent-date]')) {
      element.dateTime = record?.ts ?? '';
      element.textContent = record?.ts.slice(0, 10) ?? '';
    }
    for (const element of document.querySelectorAll<HTMLElement>('[data-consent-id-block]'))
      element.hidden = !record;
    for (const element of document.querySelectorAll<HTMLElement>('[data-consent-id-none]'))
      element.hidden = Boolean(record);
  }

  function syncToggles() {
    for (const input of document.querySelectorAll<HTMLInputElement>(
      'input[data-consent-category]',
    )) {
      const category = input.dataset.consentCategory as OptionalCategory;
      // No pre-ticked boxes: only what was granted is on (GPC's categories start off anyway).
      input.checked = state[category] === 'granted';
    }
  }

  function openSettings() {
    const d = dialog();
    if (!d) {
      location.hash = 'cookie-settings';
      return;
    }
    syncToggles();
    renderUi();
    if (!d.open) d.showModal();
    const b = banner();
    if (b) b.hidden = true;
  }

  function bindUi() {
    for (const opener of document.querySelectorAll('[data-cookie-settings]'))
      opener.addEventListener('click', (event) => {
        event.preventDefault();
        openSettings();
      });
    for (const button of document.querySelectorAll<HTMLElement>(
      '[data-consent-banner] [data-consent-action]',
    ))
      button.addEventListener('click', () => onAction(button.dataset.consentAction));
    const d = dialog();
    if (d) {
      d.addEventListener('click', (event) => {
        if (event.target === d) d.close();
      });
      d.addEventListener('close', renderUi);
      d.querySelector('form')?.addEventListener('submit', (event) => {
        const submitter = (event as SubmitEvent).submitter as HTMLElement | null;
        onAction(submitter?.dataset.consentAction);
      });
      d.querySelector<HTMLButtonElement>('[data-consent-copy]')?.addEventListener(
        'click',
        async (event) => {
          const button = event.currentTarget as HTMLButtonElement;
          if (!record) return;
          try {
            await navigator.clipboard.writeText(record.consentID);
            button.textContent = button.dataset.copied ?? button.textContent;
          } catch {
            // clipboard refused: the ID stays visible to copy by hand
          }
        },
      );
    }
    for (const embed of document.querySelectorAll('[data-consent-embed]')) {
      for (const element of embed.querySelectorAll<HTMLElement>('[data-consent-noscript]'))
        element.hidden = true;
      for (const button of embed.querySelectorAll<HTMLButtonElement>(
        '[data-consent-once], [data-consent-allow]',
      )) {
        button.hidden = false;
        button.addEventListener('click', () => {
          const frame = embed.querySelector('[data-cookie-consent]');
          if (button.hasAttribute('data-consent-once')) {
            // This element only; the stored decision is unchanged.
            if (frame) activate(frame);
            return;
          }
          const category = button.dataset.consentAllow as OptionalCategory;
          decide({ ...current(), [category]: 'granted' }, 'embed');
        });
      }
    }
    addEventListener('hashchange', () => {
      if (location.hash === '#cookie-settings') openSettings();
    });
    if (location.hash === '#cookie-settings') openSettings();
  }

  /** The current choices, undecided ones as denied (what "save" would store). */
  const current = (): Partial<Record<OptionalCategory, Choice>> =>
    Object.fromEntries(
      config.categories.map((c) => [c, state[c] === 'granted' ? 'granted' : 'denied']),
    );

  function onAction(action: string | undefined) {
    if (action === 'accept-all') decide(allChoices(config, true, gpc), 'accept-all');
    else if (action === 'reject-all') decide(allChoices(config, false, gpc), 'reject-all');
    else if (action === 'settings') openSettings();
    else if (action === 'save') {
      const choices: Partial<Record<OptionalCategory, Choice>> = {};
      for (const input of document.querySelectorAll<HTMLInputElement>(
        '#cookie-settings input[data-consent-category]',
      ))
        choices[input.dataset.consentCategory as OptionalCategory] = input.checked
          ? 'granted'
          : 'denied';
      decide(choices, 'dialogue');
    }
  }

  // ---------- API ----------
  window.cookieConsent = {
    has: (idOrCategory) =>
      idOrCategory in config.services
        ? eligible(idOrCategory)
        : idOrCategory === 'strictly-necessary' ||
          state[idOrCategory as OptionalCategory] === 'granted',
    load(serviceId, url, attrs = {}) {
      if (!eligible(serviceId)) return null;
      const tag = attrs.tag === 'iframe' ? 'iframe' : 'script';
      const element = document.createElement(tag);
      for (const [name, value] of Object.entries(attrs))
        if (name !== 'tag') element.setAttribute(name, value);
      element.setAttribute('data-cookie-consent', serviceId);
      element.setAttribute(ACTIVE, '');
      element.setAttribute('src', url);
      (tag === 'script' ? document.head : document.body).append(element);
      return element;
    },
    id: () => record?.consentID ?? null,
    state: () => ({ ...state }),
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    openSettings,
  };

  const ready = () => {
    bindUi();
    renderUi();
    activateAll();
    new MutationObserver((mutations) => {
      for (const mutation of mutations)
        for (const node of mutation.addedNodes)
          if (node instanceof Element) {
            const id = node.getAttribute('data-cookie-consent');
            if (id !== null && eligible(id)) activate(node);
            activateAll(node);
          }
    }).observe(document.documentElement, { childList: true, subtree: true });
    document.dispatchEvent(
      new CustomEvent('consent:ready', { detail: { state, consentID: record?.consentID ?? null } }),
    );
  };
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', ready, { once: true });
  else ready();
}

const config = readConfig();
// Fail closed: without a readable configuration nothing optional runs, and there is no API.
if (config) start(config);
