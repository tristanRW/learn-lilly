// "/" of a bilingual site shows the home page in the default language (German on every site). This
// script, the first in its <head>, settles the address. The language, in this order:
// 1. the visitor's own choice, saved when they picked a language in the header's dropdown
//    (localStorage "lang", written by @tristanrw/consent/language-choice);
// 2. else the browser's languages, in the visitor's order: the first German (any region: de,
//    de-DE, de-LU …) or English one decides; other languages are skipped, and a list with
//    neither means English;
// 3. else (nothing readable) the default, German.
// The language "/" already shows (German): the address becomes /de/ with
// history.replaceState(), no reload. English: location.replace() to /en/ before anything is
// drawn. The query and hash come along. Same-origin file; nothing is written or sent here.
// Without JavaScript nothing happens: the visitor reads the German home page at "/", and every
// link on it leads into /de/. The paths come from the page map, via data attributes.
// A classic script (not a module): it needs document.currentScript, which modules don't have.
{
  const { dataset } = document.currentScript;

  const saved = () => {
    try {
      const lang = localStorage.getItem('lang');
      return lang && dataset[lang] ? lang : undefined;
    } catch {
      return undefined; // storage blocked: as if nothing was saved
    }
  };
  const fromBrowser = () => {
    let wanted;
    try {
      wanted = navigator.languages?.length ? [...navigator.languages] : [navigator.language];
    } catch {
      return undefined; // no language to go by
    }
    // "de-AT", "de_CH", "en-US": only the language counts, not the region.
    const languages = wanted
      .filter(Boolean)
      .map((tag) => String(tag).toLowerCase().split(/[-_]/)[0]);
    if (!languages.length) return undefined;
    return languages.find((language) => language === 'de' || language === 'en') ?? 'en';
  };

  const lang = saved() ?? fromBrowser();
  const path = lang ? dataset[lang] : dataset.current;
  const target = path + location.search + location.hash;
  if (path === dataset.current) history.replaceState(history.state, '', target);
  else location.replace(target);
}
