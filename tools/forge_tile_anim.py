"""Forge a 6-frame seamless sinusoidal wind-rippling 16-bit meadow grass tile
directly from public/assets/map/tiles/grass.png following agent-sprite-forge rules
(crisp nearest-neighbor pixels, zero blur, 100% seamless wrap on all 4 edges).
"""
import math
import os
import numpy as np
from PIL import Image

TILES_DIR = r"f:\ngọc rồng thế giới mở\public\assets\map\tiles"
SRC = os.path.join(TILES_DIR, "grass.png")
OUT = os.path.join(TILES_DIR, "grass_anim.png")


def forge_grass_anim(n_frames: int = 6):
    im = Image.open(SRC).convert("RGB")
    arr = np.array(im)
    h, w, _ = arr.shape
    r, g, b = arr[:, :, 0].astype(np.int16), arr[:, :, 1].astype(np.int16), arr[:, :, 2].astype(np.int16)

    # Identify swaying features: bright sunlit grass blade tips + tiny wildflowers (red/yellow/blue)
    is_flower = ((r > 165) & (r > g + 25)) | ((b > 140) & (b > r + 20)) | ((r > 180) & (g > 165) & (b < 110))
    is_blade_tip = (g > 138) & (g > r + 14) & (g > b + 28)
    sway_mask = is_flower | is_blade_tip

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    atlas = Image.new("RGB", (w * n_frames, h))

    for fi in range(n_frames):
        phase = (2.0 * math.pi * fi) / n_frames
        # Periodic diagonal wind wave (integer cycles across w & h => 100% seamless wrap!)
        wave = np.sin(phase + (xx / w) * 2.0 * math.pi + (yy / h) * 2.0 * math.pi)
        # Shift grass blade tips & flowers horizontally by -1, 0, or +1 crisp pixel block (2px step)
        shift_x = np.where(sway_mask, np.rint(wave) * 2, 0).astype(np.int32)
        src_x = (xx.astype(np.int32) - shift_x) % w
        src_y = yy.astype(np.int32)

        frame = arr[src_y, src_x].copy()

        # Subtle moving sunlit wind-sheen ripple across the meadow blades
        sheen = (wave > 0.65) & is_blade_tip
        if sheen.any():
            f = frame[sheen].astype(np.int16)
            f[:, 0] = np.clip(f[:, 0] + 10, 0, 255)
            f[:, 1] = np.clip(f[:, 1] + 14, 0, 255)
            f[:, 2] = np.clip(f[:, 2] + 4, 0, 255)
            frame[sheen] = f.astype(np.uint8)

        atlas.paste(Image.fromarray(frame, "RGB"), (fi * w, 0))

    atlas.save(OUT)
    print(f"Forged seamless animated grass tile: {OUT} ({w}x{h} x {n_frames} frames)")


if __name__ == "__main__":
    forge_grass_anim(6)
