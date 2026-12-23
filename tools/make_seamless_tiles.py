"""Make 16-bit pixel-art map tiles 100% seamlessly tileable using
half-tile offset + Bayer 4x4 ordered-dither cross-blending (keeps crisp
16-bit pixel art with ZERO blurry smudge while erasing all tile seams!).
Also removes any tiny AI watermark in the bottom-right corner of cobble.
"""
import os
import numpy as np
from PIL import Image

SRC = r"C:\Users\tongv\.gemini\antigravity\brain\2deec8bd-a8ce-4c61-af5d-06c65791bddb\.user_uploaded\media_1797927520529_509e207e.jpg"
OUT_DIR = r"f:\ngọc rồng thế giới mở\public\assets\map\tiles"
SCRATCH = r"C:\Users\tongv\.gemini\antigravity\brain\2deec8bd-a8ce-4c61-af5d-06c65791bddb\scratch"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(SCRATCH, exist_ok=True)

BAYER4 = (
    np.array(
        [
            [0, 8, 2, 10],
            [12, 4, 14, 6],
            [3, 11, 1, 9],
            [15, 7, 13, 5],
        ],
        dtype=np.float32,
    )
    / 16.0
)


def make_seamless(tile_rgb: np.ndarray, mode: str = "both", px_block: int = 2) -> np.ndarray:
    """mode='both' for 2D ground tiles (grass, dirt, cobble),
    mode='x' for horizontal-only cliff wall strips."""
    h, w, _ = tile_rgb.shape
    # Step 1: Roll by half-tile so original seams move to the center
    if mode == "both":
        rolled = np.roll(np.roll(tile_rgb, h // 2, axis=0), w // 2, axis=1)
    else:
        rolled = np.roll(tile_rgb, w // 2, axis=1)

    # Step 2: Build smooth weight mask (0 near center where original seam sits, 1 near outer border)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    # Normalized distance from center [0..1]
    dx = np.abs(xx - w / 2.0) / (w / 2.0)
    dy = np.abs(yy - h / 2.0) / (h / 2.0)

    if mode == "both":
        # Diamond/radial falloff: center (original seam) gets weight=0 (uses unrolled tile_rgb),
        # outer edges (new wrap boundary) get weight=1 (uses rolled, which is continuous across edges!)
        dist = np.maximum(dx, dy)
        # Smooth ramp between 0.18 and 0.62
        weight = np.clip((dist - 0.18) / 0.44, 0.0, 1.0)
    else:
        # Horizontal-only seam blend (for cliff wall)
        weight = np.clip((dx - 0.22) / 0.42, 0.0, 1.0)

    # Step 3: Crisp pixel-art Bayer 4x4 ordered dither at px_block scale (zero blur!)
    by = (np.arange(h) // px_block) % 4
    bx = (np.arange(w) // px_block) % 4
    thresh = BAYER4[np.ix_(by, bx)]
    use_rolled = weight > thresh

    out = np.where(use_rolled[:, :, None], rolled, tile_rgb)

    # Step 4: Roll back so original center stays centered and edges wrap 100% seamlessly
    if mode == "both":
        out = np.roll(np.roll(out, -(h // 2), axis=0), -(w // 2), axis=1)
    else:
        out = np.roll(out, -(w // 2), axis=1)
    return out.astype(np.uint8)


im = Image.open(SRC).convert("RGB")
w, h = im.size
hw, hh = w // 2, h // 2
m = 10  # generous inset to eliminate any border bleed between quadrants

# Crop cobble slightly tighter at bottom-right to drop the tiny AI sparkle watermark
quads = {
    "grass": ((m, m, hw - m, hh - m), "both"),
    "dirt": ((hw + m, m, w - m, hh - m), "both"),
    "cliff": ((m, hh + m, hw - m, h - m), "x"),
    "cobble": ((hw + m, hh + m, w - 58, h - 58), "both"),
}

preview = Image.new("RGB", (512, 512))
positions = {"grass": (0, 0), "dirt": (256, 0), "cliff": (0, 256), "cobble": (256, 256)}

for name, (box, mode) in quads.items():
    crop = im.crop(box).resize((256, 256), Image.Resampling.NEAREST)
    seamless = make_seamless(np.array(crop), mode=mode, px_block=2)
    tile_im = Image.fromarray(seamless, "RGB")
    tile_im.save(os.path.join(OUT_DIR, f"{name}.png"))

    # Render a 2x2 tiled preview (128px each) into the review sheet to verify ZERO seams
    sm = tile_im.resize((128, 128), Image.Resampling.NEAREST)
    px0, py0 = positions[name]
    for ry in range(2):
        for rx in range(2):
            preview.paste(sm, (px0 + rx * 128, py0 + ry * 128))
    print(f"Forged seamless {name}.png (mode={mode})")

prev_path = os.path.join(SCRATCH, "tiles_seamless_check.png")
preview.save(prev_path)
print(f"Saved 2x2 seam check: {prev_path}")
