// Contour ships no framework components: every component is HTML + the
// classes in bundle.css (see each component's README). bundle.js only adds
// the helpers below, as window.Contour.

export type ContourTheme = 'light' | 'dark';

/** The saved theme, else the reader's prefers-color-scheme. */
export declare function preferredTheme(): ContourTheme;
/** Sets data-theme on <html>; saves it when persist is true; updates toggle labels. */
export declare function setTheme(theme: ContourTheme, persist?: boolean): void;
/** Flips between Paper (light) and Blueprint (dark) and saves the choice. */
export declare function toggleTheme(): void;
/** Makes every [data-theme-toggle] button flip the theme on click. */
export declare function bindThemeToggles(): void;
/** Mobile menu: Escape closes it (focus returns to the button); a click outside or on a link closes it. */
export declare function bindMenus(): void;

/** Settings for one kind of peel. Every field is optional; the defaults are the tuned values. */
export interface PeelSettings {
  /** Bend angle at the lifted edge at full strength, in degrees. Cards 45, buttons 60. */
  lift?: number;
  /** How far the bend reaches into the sheet, as a share (0–1) measured in the peel direction. Cards and buttons 0.25. */
  curl?: number;
  /** Perspective viewing distance in px. Default 1500. */
  distance?: number;
  /** Distance in px outside the sheet where it starts to lift. Default 20. */
  approach?: number;
  /** Hatched-shadow offset per px of lift height. Default 0.5. */
  reach?: number;
  /** Pressing the mouse button presses the sheet flat. Cards false, buttons true. */
  press?: boolean;
  /** Spring stiffness and damping; the defaults (320, 34) feel like card stock. */
  stiffness?: number;
  damping?: number;
  /** Number of bent strips. Default 8. */
  strips?: number;
}
export interface PeelOptions {
  card?: PeelSettings;
  button?: PeelSettings;
}
/**
 * Makes every sheet peel up toward the mouse: .ct-card with a .ct-card__sheet
 * (project cards) and .ct-btn with a .ct-btn__sheet (primary and secondary
 * buttons; disabled ones stay flat). A sheet starts to lift `approach` px
 * outside, is half lifted at its edge and fully at its centre; the drawn frame
 * stays put. Mouse and pen only; off under prefers-reduced-motion. Safe to call
 * again after new elements are added (e.g. on Astro's astro:page-load event).
 */
export declare function bindPeel(options?: PeelOptions): void;
/** Shows and wires every code block's Copy button ([data-code-copy]); copies without line numbers or removed diff lines. Safe to call again. */
export declare function bindCodeCopy(): void;
/** Notes index: shows the search-and-sort bar and wires it ([data-list-root]); keeps ?q= and ?sort= in the address. Safe to call again. */
export declare function bindLists(): void;

declare global {
  interface Window {
    Contour: {
      preferredTheme: typeof preferredTheme;
      setTheme: typeof setTheme;
      toggleTheme: typeof toggleTheme;
      bindThemeToggles: typeof bindThemeToggles;
      bindMenus: typeof bindMenus;
      bindPeel: typeof bindPeel;
      bindCodeCopy: typeof bindCodeCopy;
      bindLists: typeof bindLists;
    };
  }
}
