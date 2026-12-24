"""Seamless tissue texture for the ground: a soft, histology-like cobblestone of cells."""
import sys, numpy as np
from PIL import Image, ImageFilter
N, K = 1024, 120
r = np.random.default_rng(4)
p = r.random((K, 2))
for _ in range(6):   # relax so the cells are even
    s = r.random((9000, 2)); d = np.abs(s[:, None] - p[None]); d = np.minimum(d, 1 - d); k = (d ** 2).sum(-1).argmin(1)
    for i in range(K):
        q = s[k == i]
        if len(q): p[i] = (p[i] + (((q - p[i] + .5) % 1) - .5).mean(0)) % 1
y, x = np.mgrid[0:N, 0:N] / N
wob = lambda a, b: .006 * np.sin(2 * np.pi * (3 * a + 2 * b)) + .004 * np.sin(2 * np.pi * (7 * b - 5 * a))
X, Y = x + wob(x, y), y + wob(y, x)
D = np.full((N, N, 2), 9.); I = np.zeros((N, N), int)
for i, (a, b) in enumerate(p):
    dx = np.abs(X - a) % 1; dy = np.abs(Y - b) % 1
    d = np.hypot(np.minimum(dx, 1 - dx), np.minimum(dy, 1 - dy))
    m = d < D[..., 0]; D[..., 1] = np.where(m, D[..., 0], np.minimum(D[..., 1], d)); I[m] = i; D[..., 0] = np.where(m, d, D[..., 0])
edge = np.clip((D[..., 1] - D[..., 0]) / .02, 0, 1); edge = edge * edge * (3 - 2 * edge)
nuc = np.clip((.024 + .006 * np.sin(I * 2.3) - D[..., 0]) / .008, 0, 1)
tone = (r.random(K) - .5)[I]
c = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)
img = c('fdeff7') + (c('f3d5e8') - c('fdeff7')) * edge[..., None]
img += tone[..., None] * np.array([6, 9, 7]) * edge[..., None]
img += (c('d9b7e0') - img) * (nuc * .55)[..., None]
Image.fromarray(np.clip(img, 0, 255).astype('uint8')).save(sys.argv[1], quality=86)
