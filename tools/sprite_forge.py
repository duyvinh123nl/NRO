#!/usr/bin/env python3
"""
sprite_forge.py — Deterministic 2D Sprite Sheet Processor & QC Tool
Modeled after 0x0funky/agent-sprite-forge principles:
  1. Auto-valley band slicing (prevents hair/boot clipping across cell borders)
  2. Outer flood-fill + safe lower-body interior pocket clearing (protects eye whites!)
  3. Binary alpha + crisp dark/selective outline sealing (zero JPEG white/gray fringe)
  4. Shared-palette quantization (eliminates frame-to-frame color flicker)
  5. Single fixed-canvas foot-root registration across all frames (no size pumping)
  6. QC checks: border spill, binary alpha, adjacent near-duplicates, half-cycle duplicates (IoU)
  7. Exports individual PNGs, atlas.png, manifest.json, and review.png contact sheet
"""

from __future__ import annotations

import argparse
import json
from collections import deque
from pathlib import Path
from typing import List, Tuple

import numpy as np
from PIL import Image, ImageDraw


def find_bands(rgb: np.ndarray, vertical: bool, count: int) -> List[Tuple[int, int]]:
    """Split image along lowest-density whitespace valleys."""
    h, w, _ = rgb.shape
    non_white = (rgb[:, :, 0] < 218) | (rgb[:, :, 1] < 218) | (rgb[:, :, 2] < 218)
    density = non_white.sum(axis=1 if vertical else 0)
    length = h if vertical else w

    cuts = [0]
    for k in range(1, count):
        approx = round(k * length / count)
        search = max(4, round(length / (count * 3)))
        lo = max(1, approx - search)
        hi = min(length - 1, approx + search)
        best_pos = approx
        best_val = int(density[approx])
        for i in range(lo, hi):
            val = int(density[i])
            if val < best_val:
                best_val = val
                best_pos = i
        cuts.append(best_pos)
    cuts.append(length)
    return [(cuts[k], cuts[k + 1]) for k in range(count)]


def is_white_like(rgb: np.ndarray, thr: int = 212, sat_max: int = 26) -> np.ndarray:
    r = rgb[:, :, 0].astype(np.int16)
    g = rgb[:, :, 1].astype(np.int16)
    b = rgb[:, :, 2].astype(np.int16)
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    return (r >= thr) & (g >= thr) & (b >= thr) & ((mx - mn) <= sat_max)


def key_and_clean(
    cell_rgb: np.ndarray,
    outline_mode: str = "dark",
    ink_rgb: Tuple[int, int, int] = (10, 10, 15),
    eye_safe_ratio: float = 0.56,
) -> np.ndarray:
    """Return clean binary-alpha RGBA array with protected eye whites and crisp outline."""
    h, w, _ = cell_rgb.shape
    rgba = np.dstack([cell_rgb.copy(), np.full((h, w), 255, dtype=np.uint8)])

    # Pass 1: Border flood-fill on outer white background
    bg_cand = is_white_like(cell_rgb, thr=212, sat_max=26)
    visited = np.zeros((h, w), dtype=bool)
    q: deque[Tuple[int, int]] = deque()
    for x in range(w):
        for y in (0, h - 1):
            if bg_cand[y, x] and not visited[y, x]:
                visited[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if bg_cand[y, x] and not visited[y, x]:
                visited[y, x] = True
                q.append((y, x))

    while q:
        cy, cx = q.popleft()
        rgba[cy, cx, 3] = 0
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and bg_cand[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    # Pass 1b: Clear enclosed white pockets strictly BELOW eye-safe line (arms/waist/legs)
    torso_y = int(round(h * eye_safe_ratio))
    pocket_mask = is_white_like(cell_rgb[torso_y:], thr=200, sat_max=30)
    rgba[torso_y:, :, 3] = np.where(pocket_mask, 0, rgba[torso_y:, :, 3])

    # Pass 2: Binary alpha guaranteed
    alpha = rgba[:, :, 3] > 127
    rgba[:, :, 3] = np.where(alpha, 255, 0)

    # Pass 3: Remove isolated 1px specks
    pad = np.pad(alpha, 1, mode="constant", constant_values=False)
    nb8 = (
        pad[:-2, :-2].astype(np.uint8) + pad[:-2, 1:-1] + pad[:-2, 2:]
        + pad[1:-1, :-2] + pad[1:-1, 2:]
        + pad[2:, :-2] + pad[2:, 1:-1] + pad[2:, 2:]
    )
    specks = alpha & (nb8 <= 1)
    rgba[specks, 3] = 0
    alpha = rgba[:, :, 3] > 0

    # Pass 4: Outline sealing to remove JPEG white/gray halos
    if outline_mode == "dark":
        pad = np.pad(alpha, 1, mode="constant", constant_values=False)
        touches_empty = alpha & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
        rgba[touches_empty, 0] = ink_rgb[0]
        rgba[touches_empty, 1] = ink_rgb[1]
        rgba[touches_empty, 2] = ink_rgb[2]
        rgba[touches_empty, 3] = 255

        # Neutral pale gray JPEG halo pixels inside upper hair spikes only (y < 28%, never touching eyes)
        hair_end = int(round(h * 0.28))
        hair_rgb = rgba[:hair_end, :, :3].astype(np.int16)
        hair_mx = hair_rgb.max(axis=2)
        hair_mn = hair_rgb.min(axis=2)
        hair_gray = alpha[:hair_end] & (hair_rgb[:, :, 0] >= 120) & (hair_rgb[:, :, 1] >= 120) & (hair_rgb[:, :, 2] >= 120) & ((hair_mx - hair_mn) <= 26)
        rgba[:hair_end][hair_gray, :3] = ink_rgb

    elif outline_mode == "defringe":
        pad = np.pad(alpha, 1, mode="constant", constant_values=False)
        touches_empty = alpha & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
        pale = is_white_like(rgba[:, :, :3], thr=155, sat_max=34)
        rgba[touches_empty & pale, 3] = 0

    return rgba


def bbox_of(rgba: np.ndarray) -> Tuple[int, int, int, int]:
    ys, xs = np.where(rgba[:, :, 3] > 0)
    if len(xs) == 0:
        return (0, 0, rgba.shape[1], rgba.shape[0])
    return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def silhouette_iou(a: np.ndarray, b: np.ndarray) -> float:
    ma = a[:, :, 3] > 0
    mb = b[:, :, 3] > 0
    inter = int(np.logical_and(ma, mb).sum())
    union = int(np.logical_or(ma, mb).sum())
    return float(inter / union) if union > 0 else 0.0


def build_shared_palette(frames: List[np.ndarray], max_colors: int = 32) -> Image.Image:
    """Learn one shared palette across all frames (agent-sprite-forge colour consistency)."""
    strips = []
    for fr in frames:
        ys, xs = np.where(fr[:, :, 3] > 0)
        if len(xs) > 0:
            strips.append(fr[ys, xs, :3])
    all_px = np.concatenate(strips, axis=0)
    # Sample evenly if very large
    if len(all_px) > 60000:
        step = max(1, len(all_px) // 60000)
        all_px = all_px[::step]
    side = int(np.ceil(np.sqrt(len(all_px))))
    buf = np.zeros((side * side, 3), dtype=np.uint8)
    buf[: len(all_px)] = all_px
    pal_src = Image.fromarray(buf.reshape(side, side, 3), mode="RGB")
    return pal_src.quantize(colors=max_colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)


def apply_palette(rgba: np.ndarray, palette_img: Image.Image) -> np.ndarray:
    alpha = rgba[:, :, 3] > 0
    rgb_img = Image.fromarray(rgba[:, :, :3], mode="RGB")
    q = rgb_img.quantize(palette=palette_img, dither=Image.Dither.NONE).convert("RGB")
    out = np.dstack([np.array(q), np.where(alpha, 255, 0).astype(np.uint8)])
    return out


def make_checker(w: int, h: int, cell: int = 12) -> Image.Image:
    img = Image.new("RGBA", (w, h), (18, 25, 40, 255))
    dr = ImageDraw.Draw(img)
    for y in range(0, h, cell):
        for x in range(0, w, cell):
            if ((x // cell) + (y // cell)) % 2 == 0:
                dr.rectangle([x, y, x + cell - 1, y + cell - 1], fill=(28, 38, 58, 255))
    return img


def main() -> None:
    parser = argparse.ArgumentParser(description="Clean, register, palette-lock, and QA a sprite sheet.")
    parser.add_argument("--input", required=True, help="Source sprite sheet (JPG/PNG)")
    parser.add_argument("--rows", type=int, required=True, help="Grid rows")
    parser.add_argument("--cols", type=int, required=True, help="Grid columns")
    parser.add_argument("--row-names", default="", help="Comma-separated row names")
    parser.add_argument("--output-dir", required=True, help="Output directory")
    parser.add_argument("--outline", choices=["dark", "defringe", "none"], default="dark")
    parser.add_argument("--colors", type=int, default=32, help="Shared palette max colors (0 = skip)")
    parser.add_argument("--pad", type=int, default=12, help="Padding around shared canvas")
    parser.add_argument("--eye-safe-ratio", type=float, default=0.56)
    args = parser.parse_args()

    out_dir = Path(args.output_dir)
    frames_dir = out_dir / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    src = Image.open(args.input).convert("RGB")
    rgb = np.array(src)

    row_bands = find_bands(rgb, vertical=True, count=args.rows)
    col_bands = find_bands(rgb, vertical=False, count=args.cols)
    row_names = [s.strip() for s in args.row_names.split(",") if s.strip()]
    if len(row_names) != args.rows:
        row_names = [f"row{r}" for r in range(args.rows)]

    cleaned_cells: List[List[np.ndarray]] = []
    flat_frames: List[np.ndarray] = []
    spill_warnings: List[dict] = []
    max_w, max_h = 0, 0

    for r, (y0, y1) in enumerate(row_bands):
        row_list: List[np.ndarray] = []
        for c, (x0, x1) in enumerate(col_bands):
            cell = rgb[y0:y1, x0:x1]
            clean = key_and_clean(cell, outline_mode=args.outline, eye_safe_ratio=args.eye_safe_ratio)
            # Check raw cell border spill
            a = clean[:, :, 3] > 0
            if a[0, :].any() or a[-1, :].any() or a[:, 0].any() or a[:, -1].any():
                spill_warnings.append({"row": row_names[r], "col": c, "issue": "touches_cell_border"})
            bx0, by0, bx1, by1 = bbox_of(clean)
            max_w = max(max_w, bx1 - bx0)
            max_h = max(max_h, by1 - by0)
            row_list.append(clean)
            flat_frames.append(clean)
        cleaned_cells.append(row_list)

    # Shared palette lock (optional)
    palette_img = build_shared_palette(flat_frames, args.colors) if args.colors > 0 else None

    # Single shared canvas & foot-root baseline (NEVER per-frame rescaling!)
    cell_w = max_w + args.pad * 2
    cell_h = max_h + args.pad * 2
    baseline_y = cell_h - args.pad
    anchor_x = cell_w // 2

    atlas = Image.new("RGBA", (cell_w * args.cols, cell_h * args.rows), (0, 0, 0, 0))
    review = make_checker(cell_w * args.cols, cell_h * args.rows, cell=12)
    review_draw = ImageDraw.Draw(review)

    registered_rows: dict[str, List[np.ndarray]] = {}
    manifest_frames: dict[str, dict] = {}
    alpha_non_binary = 0

    for r in range(args.rows):
        rname = row_names[r]
        registered_rows[rname] = []
        for c in range(args.cols):
            fr = cleaned_cells[r][c]
            if palette_img is not None:
                fr = apply_palette(fr, palette_img)
            bx0, by0, bx1, by1 = bbox_of(fr)
            crop = fr[by0:by1, bx0:bx1]
            ch, cw, _ = crop.shape

            canvas = np.zeros((cell_h, cell_w, 4), dtype=np.uint8)
            dx = anchor_x - cw // 2
            dy = baseline_y - ch
            canvas[dy : dy + ch, dx : dx + cw] = crop

            if np.any((canvas[:, :, 3] > 0) & (canvas[:, :, 3] < 255)):
                alpha_non_binary += 1

            registered_rows[rname].append(canvas)
            frame_name = f"{rname}_{c}.png"
            out_img = Image.fromarray(canvas, mode="RGBA")
            out_img.save(frames_dir / frame_name)
            atlas.paste(out_img, (c * cell_w, r * cell_h))
            review.paste(out_img, (c * cell_w, r * cell_h), out_img)
            review_draw.rectangle(
                [c * cell_w, r * cell_h, (c + 1) * cell_w - 1, (r + 1) * cell_h - 1],
                outline=(245, 158, 11, 90),
            )
            manifest_frames[frame_name] = {
                "row": rname,
                "col": c,
                "x": c * cell_w,
                "y": r * cell_h,
                "w": cell_w,
                "h": cell_h,
                "anchor": [anchor_x, baseline_y],
            }

    # QC checks (modeled after agent-sprite-forge sheet_qc.py)
    qc_rows: dict[str, dict] = {}
    for rname, rframes in registered_rows.items():
        n = len(rframes)
        adj_ious = [round(silhouette_iou(rframes[i], rframes[i + 1]), 3) for i in range(n - 1)]
        half = n // 2
        half_cycle = []
        if n >= 4:
            for i in range(half):
                iou = silhouette_iou(rframes[i], rframes[i + half])
                half_cycle.append({"pair": [i, i + half], "iou": round(iou, 3), "warn": iou >= 0.92})
        qc_rows[rname] = {
            "adjacent_iou": adj_ious,
            "half_cycle_iou": half_cycle,
            "has_duplicate_half_cycle": any(x["warn"] for x in half_cycle),
        }

    atlas.save(out_dir / "atlas.png")
    review.save(out_dir / "review.png")

    manifest = {
        "source": str(args.input),
        "grid": {"rows": args.rows, "cols": args.cols, "cell_w": cell_w, "cell_h": cell_h},
        "anchor": [anchor_x, baseline_y],
        "outline": args.outline,
        "palette_colors": args.colors,
        "qc": {
            "alpha_binary": alpha_non_binary == 0,
            "spill_count": len(spill_warnings),
            "spill": spill_warnings,
            "rows": qc_rows,
        },
        "frames": manifest_frames,
    }
    (out_dir / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({"ok": True, "output": str(out_dir), "cell": [cell_w, cell_h], "spill": len(spill_warnings), "alpha_binary": alpha_non_binary == 0}))


if __name__ == "__main__":
    main()
