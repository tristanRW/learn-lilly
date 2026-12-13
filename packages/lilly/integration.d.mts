import type { AstroIntegration } from 'astro';

/** The address the stylesheet is served at: `/lilly/lilly.css`. */
export const LILLY_CSS: string;
/** Serves Lilly's stylesheet at `/lilly/lilly.css`, in `astro dev` and in the build. */
export default function lilly(): AstroIntegration;
