import type { APIRoute, GetStaticPaths } from 'astro';
import satori from 'satori';
import sharp from 'sharp';
import {
  HEIGHT,
  WIDTH,
  shareFonts,
  shareImage,
} from '@tristanrw/contour/assets/Share/share-image.js';
import { getLessons, getPage, lessonFacts } from '../../lib/content';
import { LESSONS_SLUG, PAGES, type PageKey } from '../../lib/routes';
import { SITE } from '../../lib/site';
import { isoDate } from '@tristanrw/contour-astro/lib/format';
import { PRESETS, terrainSvg } from '@tristanrw/contour-astro/lib/terrain';
import { PAPER_TERRAIN_INKS } from '@tristanrw/contour-astro/lib/tokens';

// One share image (Open Graph, 1200 × 630) per page, drawn with Satori at build time and turned
// into a PNG with sharp. The path is the page's path without slashes: /og/home.png,
// /og/lernen.png, /og/lernen/<name>.png.
type Card = {
  title: string;
  kind?: string;
  date?: string;
};

export const getStaticPaths = (async () => {
  const cards: Record<string, Card> = {};
  for (const key of Object.keys(PAGES) as PageKey[]) {
    cards[PAGES[key].slug || 'home'] = { title: (await getPage(key)).data.title };
  }
  for (const lesson of await getLessons()) {
    const facts = lessonFacts(lesson);
    cards[`${LESSONS_SLUG}/${lesson.id}`] = {
      title: lesson.data.title,
      kind: `${facts.subject} · ${facts.grades}`,
      date: isoDate(lesson.data.date),
    };
  }
  return Object.entries(cards).map(([slug, card]) => ({ params: { slug }, props: card }));
}) satisfies GetStaticPaths;

// The same for every image: read and drawn once per build, not once per page.
// The fonts come in through Vite (as data URLs, inlined into the build-time bundle only; nothing
// reaches the site), so they are found wherever the build is started from.
const fontFiles = import.meta.glob<string>('@contour-share/*.ttf', {
  query: '?inline',
  import: 'default',
  eager: true,
});
const readFont = (name: string): Buffer => {
  const url = Object.entries(fontFiles).find(([path]) => path.endsWith(`/${name}`))?.[1];
  if (!url)
    throw new Error(`Share image font ${name} is missing in @tristanrw/contour/assets/Share/`);
  return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
};
const fonts = shareFonts(readFont);
const terrain = terrainSvg(PRESETS.hero, PAPER_TERRAIN_INKS);

export const GET: APIRoute = async ({ props }) => {
  const { title, kind, date } = props as Card;
  const svg = await satori(
    shareImage({
      title,
      kind,
      date,
      terrain,
      brand: { ...SITE.wordmark, site: SITE.name },
    }),
    {
      width: WIDTH,
      height: HEIGHT,
      fonts,
    },
  );
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
