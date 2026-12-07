"""Soft paper texture (for multiply blend) -> public/paper.png"""
import numpy as np
from PIL import Image, ImageFilter

W, H = 1080, 1920
rng = np.random.default_rng(3)
fine = rng.normal(0, 7, (H, W))
blot = Image.fromarray((rng.random((H // 40, W // 40)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
blot = np.asarray(blot.filter(ImageFilter.GaussianBlur(30)), dtype=float)
fib = Image.fromarray((rng.random((H, W)) > 0.9985).astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(1.2))
fib = np.asarray(fib.resize((W, H)).transform((W, H), Image.AFFINE, (1, 0.25, 0, 0, 1, 0)), dtype=float)
val = 246 + fine - (blot - 128) * 0.06 - fib * 0.25
val = np.clip(val, 200, 255)
rgb = np.stack([val, val * 0.995, val * 0.985], -1).astype(np.uint8)
Image.fromarray(rgb).save("public/paper.png", optimize=True)
print("ok")
