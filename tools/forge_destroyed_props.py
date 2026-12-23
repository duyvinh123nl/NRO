"""Forge authentic 16-bit pixel-art destroyed states directly from the
real forged prop sprites (roots/trunk for cut stumps, mossy boulders +
jagged ivory fracture for broken tusk, and Bayer 4x4 dithered scorch crater).
Zero crude geometric shapes!
"""
import math
import os
import numpy as np
from PIL import Image

BASE = r"f:\ngọc rồng thế giới mở\public\assets\map"
PROPS = os.path.join(BASE, "props", "frames")
OUT = os.path.join(BASE, "props_destroyed")
os.makedirs(OUT, exist_ok=True)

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


def make_stump_from_tree(src_path: str, out_path: str, cut_ratio: float):
    """Keep the real tree's lower trunk & roots below cut_ratio, add a jagged
    splintered pixel-art cut line and charred wood cross-section matching the bark."""
    im = Image.open(src_path).convert("RGBA")
    arr = np.array(im)
    h, w, _ = arr.shape
    cut_y = int(h * cut_ratio)

    # Sample actual wood colors from the trunk near cut_y
    band = arr[cut_y : min(h, cut_y + 24)]
    op = band[:, :, 3] > 127
    if op.any():
        med = np.median(band[op, :3], axis=0)
    else:
        med = np.array([120, 76, 42])

    wood_light = np.clip(med * 1.45 + np.array([25, 18, 8]), 0, 255).astype(np.uint8)
    wood_mid = np.clip(med * 1.15, 0, 255).astype(np.uint8)
    wood_ring = np.clip(med * 0.72, 0, 255).astype(np.uint8)
    wood_char = np.clip(med * 0.42, 0, 255).astype(np.uint8)

    # Find horizontal span of the trunk right at cut_y
    row_op = np.where(arr[cut_y : cut_y + 8, :, 3] > 127)[1]
    if len(row_op) > 4:
        x0, x1 = int(row_op.min()), int(row_op.max())
    else:
        x0, x1 = w // 2 - 20, w // 2 + 20
    cx = (x0 + x1) / 2.0
    rx = max(8.0, (x1 - x0) / 2.0)
    ry = max(5.0, rx * 0.34)

    out = arr.copy()
    # Erase everything above the jagged splintered cut curve
    for x in range(w):
        splinter = int(round(math.sin(x * 0.35) * 3.0 + math.cos(x * 0.7) * 2.0))
        cy_x = cut_y + splinter
        out[: max(0, cy_x), x, :] = 0

    # Paint a crisp 2px-block pixel-art oval wood cut face right on top of the trunk
    for y in range(int(cut_y - ry - 4), int(cut_y + ry + 5)):
        if y < 0 or y >= h:
            continue
        for x in range(int(cx - rx - 2), int(cx + rx + 3)):
            if x < 0 or x >= w:
                continue
            # Snap to 2px grid for authentic 16-bit pixel look
            qx = (x // 2) * 2 + 1
            qy = (y // 2) * 2 + 1
            nd = math.hypot((qx - cx) / rx, (qy - cut_y) / ry)
            if nd <= 1.0:
                if nd > 0.84:
                    col = wood_char
                elif nd > 0.52 and nd < 0.68:
                    col = wood_ring
                elif nd < 0.25:
                    col = wood_ring
                else:
                    col = wood_light if qy < cut_y else wood_mid
                out[y, x, :3] = col
                out[y, x, 3] = 255

    # Slight soot darkening on top 12px of remaining bark below cut
    for y in range(cut_y, min(h, cut_y + 18)):
        t = (y - cut_y) / 18.0
        fac = 0.70 + 0.30 * t
        m = out[y, :, 3] > 127
        out[y, m, :3] = np.clip(out[y, m, :3].astype(np.float32) * fac, 0, 255).astype(np.uint8)

    Image.fromarray(out, "RGBA").save(out_path)
    print(f"Forged stump: {os.path.basename(out_path)} ({w}x{h})")


def make_broken_tusk(src_path: str, out_path: str):
    """Keep the real mossy boulders & lower ivory tusk base, snap off the upper
    tusk cleanly along a diagonal jagged 16-bit fracture line."""
    im = Image.open(src_path).convert("RGBA")
    arr = np.array(im)
    h, w, _ = arr.shape
    out = arr.copy()

    # Diagonal jagged snap line around y = 55%..63%
    for x in range(w):
        nx = (x - w * 0.5) / (w * 0.5)
        jag = int(round(math.sin(x * 0.28) * 5.0 + math.cos(x * 0.65) * 3.0))
        cut_y = int(h * 0.58 + nx * 16 + jag)
        # Only erase the upper ivory blade (keep mossy rocks on sides if lower)
        out[: max(0, cut_y), x, :] = 0
        # Paint crisp dark fracture edge & inner bone shadow along the snap
        for dy in range(0, 6):
            yy = cut_y + dy
            if 0 <= yy < h and out[yy, x, 3] > 127:
                fac = 0.48 if dy < 3 else 0.72
                out[yy, x, :3] = np.clip(out[yy, x, :3].astype(np.float32) * fac, 0, 255).astype(np.uint8)

    Image.fromarray(out, "RGBA").save(out_path)
    print(f"Forged broken tusk: {os.path.basename(out_path)} ({w}x{h})")


def make_dithered_scorch(out_path: str, w: int = 96, h: int = 44):
    """Forge a crisp 16-bit Bayer 4x4 pixel-dithered charred scorch crater
    with organic jagged edge (zero smooth flat ellipses!)."""
    out = np.zeros((h, w, 4), dtype=np.uint8)
    cx, cy = w / 2.0, h / 2.0
    rx, ry = w * 0.44, h * 0.42

    for y in range(0, h, 2):
        for x in range(0, w, 2):
            ang = math.atan2((y - cy) / ry, (x - cx) / rx)
            wob = 1.0 + math.sin(ang * 5 + 0.4) * 0.12 + math.cos(ang * 9) * 0.07
            d = math.hypot((x - cx) / (rx * wob), (y - cy) / (ry * wob))
            if d >= 1.0:
                continue
            strength = max(0.0, 1.0 - d)
            b = BAYER4[(y // 2) % 4, (x // 2) % 4]
            if strength * 1.15 > b:
                # 3-stop charred earth palette: deep charcoal core -> burnt umber -> dusty ash rim
                if d < 0.42:
                    col = (24, 18, 14, 190)
                elif d < 0.72:
                    col = (44, 32, 22, 155)
                else:
                    col = (64, 48, 30, 115)
                out[y : y + 2, x : x + 2] = col

    Image.fromarray(out, "RGBA").save(out_path)
    print(f"Forged dithered scorch: {os.path.basename(out_path)} ({w}x{h})")


if __name__ == "__main__":
    make_stump_from_tree(os.path.join(PROPS, "prop_0.png"), os.path.join(OUT, "tree_round_stump.png"), 0.80)
    make_stump_from_tree(os.path.join(PROPS, "prop_1.png"), os.path.join(OUT, "tree_pine_stump.png"), 0.84)
    make_broken_tusk(os.path.join(PROPS, "prop_2.png"), os.path.join(OUT, "tusk_broken.png"))
    make_dithered_scorch(os.path.join(OUT, "scorch_mark.png"))
