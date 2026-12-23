"""Forge butter-smooth 12-frame seamless sinusoidal pixel-art wind atlases
for trees and 8-frame breeze atlas for mushrooms/wildflowers.
Follows agent-sprite-forge rules: locked roots/rocks, binary alpha, zero halo,
seamless loop (no snap-back), leaf-cluster flutter + subtle sunlit shimmer.
"""
import math
import os
import numpy as np
from PIL import Image

BASE = r"f:\ngọc rồng thế giới mở\public\assets\map"
PROPS_DIR = os.path.join(BASE, "props", "frames")
OUT_DIR = os.path.join(BASE, "props_anim")
os.makedirs(OUT_DIR, exist_ok=True)


def make_smooth_tree_atlas(
    src_path: str,
    out_atlas: str,
    n_frames: int,
    root_lock_ratio: float,
    max_shift_px: float,
    flutter_px: float,
):
    im = Image.open(src_path).convert("RGBA")
    arr = np.array(im)
    h, w, _ = arr.shape
    pad_x = int(math.ceil(max_shift_px + flutter_px)) + 4
    pad_y = 4
    cw = w + pad_x * 2
    ch = h + pad_y * 2
    lock_y = int(h * root_lock_ratio)

    # Precompute pixel coordinates and foliage mask (greenish canopy vs brown trunk)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    t_height = np.clip((lock_y - yy) / max(1.0, float(lock_y)), 0.0, 1.0)
    r, g, b, a = arr[:, :, 0].astype(np.int16), arr[:, :, 1].astype(np.int16), arr[:, :, 2].astype(np.int16), arr[:, :, 3]
    is_leaf = (a > 127) & (g > r - 8) & (g > b + 6) & (yy < lock_y)

    atlas = Image.new("RGBA", (cw * n_frames, ch), (0, 0, 0, 0))

    for fi in range(n_frames):
        phase = (2.0 * math.pi * fi) / n_frames
        # Primary smooth wind gust + gentle harmonic
        wind = math.sin(phase) * 0.82 + math.sin(phase * 2.0 - 0.5) * 0.18

        # Inverse mapping (dest -> src) so there are ZERO holes or torn pixels!
        dy_grid, dx_grid = np.mgrid[0:ch, 0:cw].astype(np.float32)
        sy_base = dy_grid - pad_y
        sx_base = dx_grid - pad_x

        t_dst = np.clip((lock_y - sy_base) / max(1.0, float(lock_y)), 0.0, 1.0)
        bend = t_dst ** 1.75

        # Smooth canopy sway + organic per-cluster leaf flutter wave
        wave_x = np.sin(phase + sy_base * 0.055 + sx_base * 0.025) * flutter_px * (t_dst ** 1.2)
        wave_y = np.cos(phase + sx_base * 0.065) * (flutter_px * 0.55) * (t_dst ** 1.3)

        # Sample from source with nearest-neighbor (preserves 100% crisp 16-bit pixels & dark outlines!)
        src_x = np.rint(sx_base - (wind * max_shift_px * bend + wave_x)).astype(np.int32)
        src_y = np.rint(sy_base - (abs(wind) * 1.4 * bend + wave_y)).astype(np.int32)

        valid = (src_x >= 0) & (src_x < w) & (src_y >= 0) & (src_y < h)
        src_x_c = np.clip(src_x, 0, w - 1)
        src_y_c = np.clip(src_y, 0, h - 1)

        frame = np.zeros((ch, cw, 4), dtype=np.uint8)
        frame[valid] = arr[src_y_c[valid], src_x_c[valid]]

        # Enforce strict root lock below lock_y (trunk & roots never shift even 1px)
        frame[pad_y + lock_y : pad_y + h, pad_x : pad_x + w] = arr[lock_y:h, 0:w]

        # Subtle sunlit leaf shimmer ripple on top canopy highlights
        leaf_dst = np.zeros((ch, cw), dtype=bool)
        leaf_dst[valid] = is_leaf[src_y_c[valid], src_x_c[valid]]
        shimmer = leaf_dst & (np.sin(phase + dx_grid * 0.05 - dy_grid * 0.04) > 0.72) & (t_dst > 0.35)
        if shimmer.any():
            f_rgb = frame[shimmer, :3].astype(np.int16)
            f_rgb[:, 0] = np.clip(f_rgb[:, 0] + 10, 0, 255)
            f_rgb[:, 1] = np.clip(f_rgb[:, 1] + 14, 0, 255)
            f_rgb[:, 2] = np.clip(f_rgb[:, 2] + 4, 0, 255)
            frame[shimmer, :3] = f_rgb.astype(np.uint8)

        # Guarantee strict binary alpha
        frame[:, :, 3] = np.where(frame[:, :, 3] > 127, 255, 0)
        atlas.paste(Image.fromarray(frame, "RGBA"), (fi * cw, 0))

    atlas.save(out_atlas)
    print(f"Forged {os.path.basename(out_atlas)}: cell={cw}x{ch}, {n_frames} seamless frames")


def make_smooth_mushroom_atlas(src_path: str, out_atlas: str, n_frames: int = 8):
    im = Image.open(src_path).convert("RGBA")
    arr = np.array(im)
    h, w, _ = arr.shape
    pad_x, pad_y = 6, 6
    cw, ch = w + pad_x * 2, h + pad_y * 2
    # Bottom 38% (mossy rock base) stays locked; tall mushroom caps & flowers gently sway
    lock_y = int(h * 0.68)

    atlas = Image.new("RGBA", (cw * n_frames, ch), (0, 0, 0, 0))
    dy_grid, dx_grid = np.mgrid[0:ch, 0:cw].astype(np.float32)
    sy_base = dy_grid - pad_y
    sx_base = dx_grid - pad_x
    t_dst = np.clip((lock_y - sy_base) / max(1.0, float(lock_y)), 0.0, 1.0)

    for fi in range(n_frames):
        phase = (2.0 * math.pi * fi) / n_frames
        sway_x = np.sin(phase + sx_base * 0.03) * 3.5 * (t_dst ** 1.5)
        bob_y = np.cos(phase * 2.0 + sx_base * 0.04) * 1.6 * (t_dst ** 1.4)

        src_x = np.rint(sx_base - sway_x).astype(np.int32)
        src_y = np.rint(sy_base - bob_y).astype(np.int32)
        valid = (src_x >= 0) & (src_x < w) & (src_y >= 0) & (src_y < h)
        src_x_c = np.clip(src_x, 0, w - 1)
        src_y_c = np.clip(src_y, 0, h - 1)

        frame = np.zeros((ch, cw, 4), dtype=np.uint8)
        frame[valid] = arr[src_y_c[valid], src_x_c[valid]]
        frame[pad_y + lock_y : pad_y + h, pad_x : pad_x + w] = arr[lock_y:h, 0:w]
        frame[:, :, 3] = np.where(frame[:, :, 3] > 127, 255, 0)
        atlas.paste(Image.fromarray(frame, "RGBA"), (fi * cw, 0))

    atlas.save(out_atlas)
    print(f"Forged {os.path.basename(out_atlas)}: cell={cw}x{ch}, {n_frames} seamless frames")


if __name__ == "__main__":
    make_smooth_tree_atlas(
        os.path.join(PROPS_DIR, "prop_0.png"),
        os.path.join(OUT_DIR, "tree_round_sway.png"),
        n_frames=12,
        root_lock_ratio=0.72,
        max_shift_px=7.0,
        flutter_px=2.2,
    )
    make_smooth_tree_atlas(
        os.path.join(PROPS_DIR, "prop_1.png"),
        os.path.join(OUT_DIR, "tree_pine_sway.png"),
        n_frames=12,
        root_lock_ratio=0.78,
        max_shift_px=9.0,
        flutter_px=2.4,
    )
    make_smooth_mushroom_atlas(
        os.path.join(PROPS_DIR, "prop_3.png"),
        os.path.join(OUT_DIR, "mushroom_sway.png"),
        n_frames=8,
    )
