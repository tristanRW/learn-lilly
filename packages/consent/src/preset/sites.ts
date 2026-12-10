// Every site in this repository, for the shared cookie declaration: each site's declaration page
// lists the services of every site (src/declaration.ts). `dir` is the site's folder from the
// repository root; its src/consent/consent.generated.json is read at build time. Add a new site
// here (docs/sites.md, "How to add a site"); the build of a site that is missing fails.
export const SITES = [{ host: 'learn-lilly.example', dir: 'sites/main' }] as const;
