#!/usr/bin/env python3
"""
terrain.py — generates the Contour terrain: contour lines of an invented
landscape, as an SVG.

Requirements: Python 3.9+, numpy, scikit-image
    pip install numpy scikit-image

Usage
    python terrain.py --preset hero > hero.svg              # themeable: paths carry class="c" / class="ci"
    python terrain.py --preset hero --ink paper > paper.svg # standalone file in Paper inks
    python terrain.py --preset plate-2 --ink blueprint > plate.svg
    python terrain.py --list                                # show the presets

See the Patterns README for how it works and how each preset is used.
"""
import argparse, json, sys
import numpy as np
from skimage.measure import find_contours

# Every terrain that exists in the design system, with the exact settings that made it.
# peaks: (x, y, height, spread-x, spread-y, rotation in radians), in output pixels.
PRESETS = {
    "hero": dict(w=640, h=560, seed=11, levels=22, eps=1.3, grid=4, peaks=[
        (410, 210, 1.0, 95, 70, 0.5), (210, 400, 0.62, 80, 110, -0.3), (560, 470, 0.35, 70, 60, 0),
        (120, 120, 0.28, 90, 60, 0.8), (300, 300, 0.25, 160, 40, 0.9)]),
    "plate-1": dict(w=320, h=180, seed=3, levels=12, eps=1.1, grid=3, peaks=[
        (200, 80, 1.0, 55, 38, 0.4), (70, 140, 0.5, 50, 40, 0)]),
    "plate-2": dict(w=320, h=180, seed=5, levels=12, eps=1.1, grid=3, peaks=[
        (160, 95, 1.0, 90, 30, 0.1), (40, 30, 0.3, 40, 40, 0)]),
    "plate-3": dict(w=320, h=180, seed=21, levels=12, eps=1.1, grid=3, peaks=[
        (110, 100, 1.0, 45, 60, -0.6), (250, 50, 0.6, 60, 30, 0.2)]),
}

# Line colours for standalone files (the contour and contour-index tokens).
INKS = {
    "paper": ("#cfd6dd", "#aebccb"),
    "blueprint": ("#27486c", "#3c6690"),
}


def height_field(w, h, seed, peaks):
    """1. Build a height map: smooth hills, small random bumps, and a gentle roll."""
    rng = np.random.default_rng(seed)
    ys, xs = np.mgrid[0:h, 0:w].astype(float)
    z = np.zeros((h, w))
    for (px, py, amp, sx, sy, rot) in peaks:                 # the main hills (rotated Gaussians)
        c, s = np.cos(rot), np.sin(rot)
        u = c * (xs - px) + s * (ys - py)
        v = -s * (xs - px) + c * (ys - py)
        z += amp * np.exp(-((u / sx) ** 2 + (v / sy) ** 2) / 2)
    for _ in range(10):                                       # small bumps and dips, so lines aren't perfect ellipses
        px, py = rng.uniform(0, w), rng.uniform(0, h)
        sg = rng.uniform(6, 13)
        z += rng.uniform(-0.08, 0.12) * np.exp(-(((xs - px) / sg) ** 2 + ((ys - py) / (sg * rng.uniform(0.6, 1.4))) ** 2) / 2)
    for _ in range(5):                                        # a low, wide roll so the lines wander
        fx, fy = rng.uniform(0.004, 0.014, 2)
        ph = rng.uniform(0, 6.28, 2)
        z += rng.uniform(0.04, 0.09) * np.sin(xs * fx + ph[0]) * np.cos(ys * fy + ph[1])
    return z


def simplify(pts, eps):
    """3a. Drop points that don't change the line's shape (Ramer–Douglas–Peucker)."""
    if len(pts) < 3:
        return pts
    a, b = pts[0], pts[-1]
    ab = b - a
    n = np.hypot(*ab)
    rel = pts - a
    d = np.hypot(*rel.T) if n == 0 else np.abs(ab[0] * rel[:, 1] - ab[1] * rel[:, 0]) / n
    i = int(np.argmax(d))
    if d[i] > eps:
        return np.vstack([simplify(pts[:i + 1], eps)[:-1], simplify(pts[i:], eps)])
    return np.vstack([a, b])


def smooth_path(p, closed):
    """3b. Turn the points into smooth curves (Catmull-Rom → cubic Bézier)."""
    if closed and np.allclose(p[0], p[-1]):
        p = p[:-1]
    n = len(p)
    if n < 3:
        return None
    f = lambda q: f"{q[0]:.1f} {q[1]:.1f}"
    d = f"M{f(p[0])}"
    for i in (range(n) if closed else range(n - 1)):
        p0 = p[(i - 1) % n] if (closed or i > 0) else p[i]
        p1, p2 = p[i], p[(i + 1) % n]
        p3 = p[(i + 2) % n] if (closed or i + 2 < n) else p2
        c1 = p1 + (p2 - p0) / 6
        c2 = p2 - (p3 - p1) / 6
        d += f"C{f(c1)} {f(c2)} {f(p2)}"
    return d + ("Z" if closed else "")


def contours(w, h, seed, peaks, levels, eps=1.3, grid=4, index_every=5):
    """2. Trace contour lines at evenly spaced heights. Returns [(is_index, path_d), ...]."""
    gw, gh = w // grid, h // grid                             # work on a coarser grid for speed
    pk = [(x / grid, y / grid, a, sx / grid, sy / grid, r) for (x, y, a, sx, sy, r) in peaks]
    z = height_field(gw + 1, gh + 1, seed, pk)
    lo, hi = z.min(), z.max()
    heights = np.linspace(lo + (hi - lo) * 0.06, hi - (hi - lo) * 0.02, levels)
    out = []
    for k, level in enumerate(heights):
        for c in find_contours(z, level):
            pts = c[:, ::-1] * grid                           # (row, col) → (x, y) in output pixels
            if len(pts) < 6:
                continue
            closed = np.allclose(pts[0], pts[-1])
            d = smooth_path(simplify(pts, eps), closed)
            if d:
                out.append(((k + 1) % index_every == 0, d))   # every fifth line is an index contour
    return out


def to_svg(paths, w, h, ink=None):
    """4. Write the SVG: themeable classes by default, or fixed inks."""
    head = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
    body = []
    for is_index, d in paths:
        if ink is None:
            body.append(f'<path class="{"ci" if is_index else "c"}" d="{d}"/>')
        else:
            stroke = INKS[ink][1] if is_index else INKS[ink][0]
            body.append(f'<path d="{d}" fill="none" stroke="{stroke}" stroke-width="{1.5 if is_index else 1}"/>')
    return head + "".join(body) + "</svg>\n"


def main():
    ap = argparse.ArgumentParser(description="Generate a Contour terrain SVG.")
    ap.add_argument("--preset", choices=PRESETS, help="one of the terrains already in the system")
    ap.add_argument("--config", help='JSON settings for a new terrain, e.g. \'{"w":320,"h":180,"seed":42,"levels":12,"peaks":[[160,90,1,60,40,0]]}\'')
    ap.add_argument("--ink", choices=INKS, help="write fixed line colours instead of the c / ci classes")
    ap.add_argument("--list", action="store_true", help="print the presets and exit")
    a = ap.parse_args()
    if a.list:
        print(json.dumps(PRESETS, indent=1))
        return
    if not a.preset and not a.config:
        ap.error("give --preset or --config")
    cfg = dict(PRESETS[a.preset]) if a.preset else json.loads(a.config)
    cfg.setdefault("eps", 1.3)
    cfg.setdefault("grid", 4)
    sys.stdout.write(to_svg(contours(**cfg), cfg["w"], cfg["h"], a.ink))


if __name__ == "__main__":
    main()
