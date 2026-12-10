// terrain.ts — the Contour terrain: contour lines of an invented landscape, as SVG paths.
// A TypeScript port of terrain.py for the build of a JavaScript site. It follows the same
// steps (hills + bumps + roll → contour lines → thinned, smoothed curves) and has the same
// presets, but it uses its own seeded random numbers (the Python script uses numpy's), so
// the small bumps and rolls are not the same as the script's for a given seed. The hills are.
//
//   const hero = generateTerrain(PRESETS.hero);            // [['c' | 'ci', 'M…'], …] for inlining
//   const svg = terrainSvg(PRESETS.hero, { contour: '#cfd6dd', index: '#aebccb' });  // standalone

/** x, y, height, spread x, spread y, rotation in radians; in output pixels. */
type Peak = readonly [number, number, number, number, number, number];

export interface TerrainConfig {
  w: number;
  h: number;
  seed: number;
  levels: number;
  peaks: readonly Peak[];
  /** Tolerance of the line thinning, in px. */
  eps?: number;
  /** Size of one sample of the height map, in px. */
  grid?: number;
}

/** [class, path]: `c` is a contour, `ci` an index contour (every fifth line). */
export type Contour = readonly ['c' | 'ci', string];

type Point = [number, number];

// The terrains of the design system, with the settings that made them.
export const PRESETS = {
  hero: {
    w: 640,
    h: 560,
    seed: 11,
    levels: 22,
    eps: 1.3,
    grid: 4,
    peaks: [
      [410, 210, 1.0, 95, 70, 0.5],
      [210, 400, 0.62, 80, 110, -0.3],
      [560, 470, 0.35, 70, 60, 0],
      [120, 120, 0.28, 90, 60, 0.8],
      [300, 300, 0.25, 160, 40, 0.9],
    ],
  },
  'plate-1': {
    w: 320,
    h: 180,
    seed: 3,
    levels: 12,
    eps: 1.1,
    grid: 3,
    peaks: [
      [200, 80, 1.0, 55, 38, 0.4],
      [70, 140, 0.5, 50, 40, 0],
    ],
  },
  'plate-2': {
    w: 320,
    h: 180,
    seed: 5,
    levels: 12,
    eps: 1.1,
    grid: 3,
    peaks: [
      [160, 95, 1.0, 90, 30, 0.1],
      [40, 30, 0.3, 40, 40, 0],
    ],
  },
  'plate-3': {
    w: 320,
    h: 180,
    seed: 21,
    levels: 12,
    eps: 1.1,
    grid: 3,
    peaks: [
      [110, 100, 1.0, 45, 60, -0.6],
      [250, 50, 0.6, 60, 30, 0.2],
    ],
  },
} as const satisfies Record<string, TerrainConfig>;

/** Small seeded random number generator (mulberry32): the same seed gives the same terrain. */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 1. Height map: smooth hills, small random bumps and dips, and a gentle roll. Indexed [row][column]. */
function heightField(w: number, h: number, seed: number, peaks: readonly Peak[]): number[][] {
  const rand = random(seed);
  const uniform = (lo: number, hi: number) => lo + (hi - lo) * rand();
  const z = Array.from({ length: h }, () => new Array<number>(w).fill(0));
  const add = (f: (x: number, y: number) => number) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) z[y]![x]! += f(x, y);
  };

  // the main hills (rotated Gaussians)
  for (const [px, py, amp, sx, sy, rot] of peaks) {
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    add((x, y) => {
      const u = c * (x - px) + s * (y - py);
      const v = -s * (x - px) + c * (y - py);
      return amp * Math.exp(-((u / sx) ** 2 + (v / sy) ** 2) / 2);
    });
  }
  // small bumps and dips, so the lines aren't perfect ellipses
  for (let i = 0; i < 10; i++) {
    const px = uniform(0, w);
    const py = uniform(0, h);
    const sg = uniform(6, 13);
    const amp = uniform(-0.08, 0.12);
    const stretch = sg * uniform(0.6, 1.4);
    add((x, y) => amp * Math.exp(-(((x - px) / sg) ** 2 + ((y - py) / stretch) ** 2) / 2));
  }
  // a low, wide roll so the lines wander
  for (let i = 0; i < 5; i++) {
    const fx = uniform(0.004, 0.014);
    const fy = uniform(0.004, 0.014);
    const px = uniform(0, 6.28);
    const py = uniform(0, 6.28);
    const amp = uniform(0.04, 0.09);
    add((x, y) => amp * Math.sin(x * fx + px) * Math.cos(y * fy + py));
  }
  return z;
}

/**
 * 2a. Trace the line at `level` through the height map (marching squares with
 * linear interpolation). Returns polylines of [column, row] points; a closed
 * line ends where it began.
 */
function traceContours(z: number[][], level: number): Point[][] {
  const rows = z.length;
  const cols = z[0]!.length;
  const at = (r: number, c: number) => z[r]![c]!;

  // A crossing sits on a cell edge: `h` between (r, c) and (r, c+1), `v` between (r, c) and (r+1, c).
  const crossings = new Map<string, Point>();
  const crossing = (kind: 'h' | 'v', r: number, c: number): string => {
    const key = `${kind}${r},${c}`;
    if (!crossings.has(key)) {
      const [r2, c2] = kind === 'h' ? [r, c + 1] : [r + 1, c];
      const a = at(r, c);
      const t = (level - a) / (at(r2, c2) - a);
      crossings.set(key, [c + (c2 - c) * t, r + (r2 - r) * t]);
    }
    return key;
  };

  const links = new Map<string, string[]>();
  const link = (a: string, b: string) => {
    links.set(a, [...(links.get(a) ?? []), b]);
    links.set(b, [...(links.get(b) ?? []), a]);
  };

  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const tl = at(r, c) >= level;
      const tr = at(r, c + 1) >= level;
      const br = at(r + 1, c + 1) >= level;
      const bl = at(r + 1, c) >= level;
      const code = (tl ? 8 : 0) | (tr ? 4 : 0) | (br ? 2 : 0) | (bl ? 1 : 0);
      if (code === 0 || code === 15) continue;
      const top = () => crossing('h', r, c);
      const bottom = () => crossing('h', r + 1, c);
      const left = () => crossing('v', r, c);
      const right = () => crossing('v', r, c + 1);
      const centreHigh = (at(r, c) + at(r, c + 1) + at(r + 1, c + 1) + at(r + 1, c)) / 4 >= level;
      switch (code) {
        case 1:
        case 14:
          link(left(), bottom());
          break;
        case 2:
        case 13:
          link(bottom(), right());
          break;
        case 3:
        case 12:
          link(left(), right());
          break;
        case 4:
        case 11:
          link(top(), right());
          break;
        case 6:
        case 9:
          link(top(), bottom());
          break;
        case 7:
        case 8:
          link(top(), left());
          break;
        case 5: // saddle: top-right and bottom-left are high
          if (centreHigh) {
            link(top(), left());
            link(bottom(), right());
          } else {
            link(top(), right());
            link(left(), bottom());
          }
          break;
        case 10: // saddle: top-left and bottom-right are high
          if (centreHigh) {
            link(top(), right());
            link(left(), bottom());
          } else {
            link(top(), left());
            link(bottom(), right());
          }
          break;
      }
    }
  }

  // Walk the links into polylines: open lines from their ends first, then the closed loops.
  const seen = new Set<string>();
  const walk = (start: string): Point[] => {
    const line: Point[] = [];
    let current: string | undefined = start;
    while (current && !seen.has(current)) {
      seen.add(current);
      line.push(crossings.get(current)!);
      current = links.get(current)!.find((next) => !seen.has(next));
    }
    return line;
  };
  const lines: Point[][] = [];
  for (const [key, next] of links) if (next.length === 1 && !seen.has(key)) lines.push(walk(key));
  for (const key of links.keys()) {
    if (seen.has(key)) continue;
    const loop = walk(key);
    loop.push(loop[0]!);
    lines.push(loop);
  }
  return lines;
}

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** 3a. Drop points that don't change the line's shape (Ramer–Douglas–Peucker). */
function simplify(pts: Point[], eps: number): Point[] {
  if (pts.length < 3) return pts;
  const a = pts[0]!;
  const b = pts[pts.length - 1]!;
  const n = distance(a, b);
  let index = 0;
  let farthest = 0;
  pts.forEach((p, i) => {
    const d =
      n === 0
        ? distance(p, a)
        : Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / n;
    if (d > farthest) [farthest, index] = [d, i];
  });
  if (farthest <= eps) return [a, b];
  return [
    ...simplify(pts.slice(0, index + 1), eps).slice(0, -1),
    ...simplify(pts.slice(index), eps),
  ];
}

/** 3b. Turn the points into smooth curves (Catmull-Rom → cubic Bézier). */
function smoothPath(points: Point[], closed: boolean): string | null {
  const p =
    closed && distance(points[0]!, points[points.length - 1]!) < 1e-6
      ? points.slice(0, -1)
      : points;
  const n = p.length;
  if (n < 3) return null;
  const f = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const wrap = (i: number) => p[((i % n) + n) % n]!;
  let d = `M${f(p[0]!)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = closed || i > 0 ? wrap(i - 1) : p[i]!;
    const p1 = p[i]!;
    const p2 = wrap(i + 1);
    const p3 = closed || i + 2 < n ? wrap(i + 2) : p2;
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1)} ${f(c2)} ${f(p2)}`;
  }
  return d + (closed ? 'Z' : '');
}

/** Contour lines of an invented landscape, as SVG paths. Every fifth line is an index contour. */
export function generateTerrain(config: TerrainConfig): Contour[] {
  const { w, h, seed, levels, peaks, eps = 1.3, grid = 4 } = config;
  // work on a coarser grid for speed
  const scaled = peaks.map(
    ([x, y, a, sx, sy, r]) => [x / grid, y / grid, a, sx / grid, sy / grid, r] as const,
  );
  const z = heightField(Math.floor(w / grid) + 1, Math.floor(h / grid) + 1, seed, scaled);
  const values = z.flat();
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const out: Contour[] = [];
  for (let k = 0; k < levels; k++) {
    const from = lo + (hi - lo) * 0.06;
    const to = hi - (hi - lo) * 0.02;
    const level = levels === 1 ? from : from + ((to - from) * k) / (levels - 1);
    for (const line of traceContours(z, level)) {
      if (line.length < 6) continue;
      const pts = line.map(([x, y]): Point => [x * grid, y * grid]);
      const closed = distance(pts[0]!, pts[pts.length - 1]!) < 1e-6;
      const d = smoothPath(simplify(pts, eps), closed);
      if (d) out.push([(k + 1) % 5 === 0 ? 'ci' : 'c', d]);
    }
  }
  return out;
}

/** The terrain as a standalone SVG file in fixed colours (for share images). */
export function terrainSvg(
  config: TerrainConfig,
  inks: { contour: string; index: string },
): string {
  const paths = generateTerrain(config).map(([cls, d]) => {
    const stroke = cls === 'ci' ? inks.index : inks.contour;
    return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${cls === 'ci' ? 1.5 : 1}"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${config.w} ${config.h}" width="${config.w}" height="${config.h}">${paths.join('')}</svg>`;
}
