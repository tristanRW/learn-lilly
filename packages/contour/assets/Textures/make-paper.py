"""Regenerates the paper grain tiles paper-a.png and paper-b.png, used by both themes.

Needs Python 3 with NumPy and Pillow. Run from anywhere:
    python3 assets/Textures/make-paper.py

Two tiles per theme, laid over each other with different tile sizes (89 and 71 px, both prime), so the
combined grain only repeats every 6319 px and never looks like a regular pattern. The tiles are transparent
(one mid-tone warm grey ink, alpha 0..11 of 255 per tile: it darkens Paper and lightens Blueprint, so one
pair of tiles serves both themes), so the paper colour always comes from CSS and a new paper tone needs no new image. The clouds are built in Fourier space, so each tile
is seamless in both directions. Use them 1:1 (background-size equal to the tile size); never scale them.
"""
from pathlib import Path

import numpy as np
from PIL import Image


def field(n, seed):
    """Grain plus soft, fibre-like clouds, normalised to 0..1. Periodic, so the tile is seamless."""
    rng = np.random.default_rng(seed)
    grain = rng.normal(0, 1, (n, n))                # fine grain
    c = rng.normal(0, 1, (n, n))                    # low-pass noise, wider in x than in y
    ky = np.fft.fftfreq(n)[:, None]
    kx = np.fft.fftfreq(n)[None, :]
    c = np.real(np.fft.ifft2(np.fft.fft2(c) * np.exp(-((kx / 0.06) ** 2 + (ky / 0.12) ** 2))))
    c = (c - c.mean()) / c.std()
    v = 0.8 * grain + 0.5 * c
    return (v - v.min()) / (v.max() - v.min())


def save(name, n, seed, ink, max_alpha):
    """Indexed PNG: one colour, alpha levels in the palette's transparency table."""
    a = field(n, seed)
    alpha = ((np.abs(a - 0.5) * 2) ** 1.3 * max_alpha).astype(np.uint8)
    levels = sorted(set(alpha.flatten()))
    idx = np.zeros(alpha.shape, np.uint8)
    for i, level in enumerate(levels):
        idx[alpha == level] = i
    img = Image.fromarray(idx, "P")
    img.putpalette(list(ink) * len(levels))
    img.save(Path(__file__).with_name(name), optimize=True, transparency=bytes(levels))


INK = (140, 131, 116)  # #8C8374: darkens Paper (#F2EEE5), lightens Blueprint (#173656)

save("paper-a.png", 89, 11, INK, 11)
save("paper-b.png", 71, 23, INK, 11)
