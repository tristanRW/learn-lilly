// Remembers the language a visitor picks in a bilingual site's language menu (the kit's
// LanguageMenu, items with data-language-choice), so that "/" opens in it next time (the kit's
// language-redirect.js reads it before the browser's language). Written only on that click, to the
// browser's local storage, key "lang", value "de" or "en"; never sent anywhere. Registered as the
// service "language" (LANGUAGE_SERVICE in ../preset/services.ts, shown in the Cookie settings) and
// described in the privacy policy of tristanrw.info (§ 6); change them together. Written through
// consentStorage, which refuses keys the registry doesn't list and writes this one only with
// Preferences consent (remembering a choice across visits needs consent).
import { consentStorage } from './storage.ts';

for (const item of document.querySelectorAll<HTMLElement>('[data-language-choice]')) {
  item.addEventListener('click', () => {
    // false when storage is blocked (private mode, settings): the choice applies to this visit only.
    consentStorage.set('language', 'lang', item.dataset.languageChoice ?? '');
  });
}
