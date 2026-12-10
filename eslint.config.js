import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  // packages/contour/ is the Contour design-system export, replaced as a whole when the
  // design changes.
  globalIgnores([
    '**/dist/',
    '**/.astro/',
    '**/node_modules/',
    '**/.lighthouseci/',
    'packages/contour/',
    // Interactive tools: standalone exports, kept as they are (sites/main/README.md, "Interactive
    // tools").
    'sites/*/public/interaktiv/',
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  astro.configs.recommended,
  {
    languageOptions: { globals: { ...globals.node } },
  },
  {
    // Consent (docs/consent.md): the sites' own code stores and loads nothing behind the consent
    // manager's back. Storage goes through @tristanrw/consent/storage (consentStorage), scripts and
    // iframes added at runtime through window.cookieConsent.load(). Reading a key with
    // localStorage.getItem stays allowed (the language script of "/" runs before the manager).
    // packages/consent is the consent module itself and is not covered.
    files: [
      'sites/*/src/**/*.{js,ts,astro}',
      'sites/*/public/**/*.js',
      'packages/contour-astro/src/**',
    ],
    rules: {
      'no-restricted-globals': [
        'error',
        { name: 'sessionStorage', message: 'Use consentStorage (@tristanrw/consent/storage).' },
        { name: 'indexedDB', message: 'Register the service and use the consent package.' },
      ],
      'no-restricted-properties': [
        'error',
        ...['setItem', 'removeItem', 'clear'].map((property) => ({
          object: 'localStorage',
          property,
          message: 'Write storage with consentStorage (@tristanrw/consent/storage).',
        })),
        {
          object: 'document',
          property: 'cookie',
          message: 'Cookies are set only through the consent package.',
        },
        { object: 'window', property: 'sessionStorage', message: 'Use consentStorage.' },
        {
          object: 'window',
          property: 'indexedDB',
          message: 'Register the service and use the consent package.',
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression[callee.property.name='createElement'][arguments.0.value=/^(script|iframe)$/i]",
          message: 'Add scripts and iframes with window.cookieConsent.load(serviceId, url).',
        },
        {
          selector: 'ImportExpression[source.value=/^(https?:)?\\/\\//]',
          message:
            'No code from other hosts: self-host it, or load it with window.cookieConsent.load().',
        },
      ],
    },
  },
  {
    // Scripts served as plain files (a site's public/ and src/scripts/, the kit's client/) run in
    // the browser.
    files: [
      'sites/*/public/**/*.js',
      'sites/*/src/scripts/**/*.js',
      'packages/contour-astro/src/client/**/*.js',
    ],
    languageOptions: { globals: { ...globals.browser } },
  },
);
