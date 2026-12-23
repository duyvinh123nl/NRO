import os
from collections import deque
from PIL import Image
import numpy as np

OUT_ICONS = r"f:\ngọc rồng thế giới mở\public\assets\ui\skills"
OUT_APE = r"f:\ngọc rồng thế giới mở\public\assets\sprites\goku_ape"
OUT_VFX = r"f:\ngọc rồng thế giới mở\public\assets\vfx\skills"

SRC_ICONS = r"C:\Users\tongv\.gemini\antigravity\brain\2deec8bd-a8ce-4c61-af5d-06c65791bddb\.user_uploaded\media_1797964173201_19bedafc.jpg"
SRC_APE = r"C:\Users\tongv\.gemini\antigravity\brain\2deec8bd-a8ce-4c61-af5d-06c65791bddb\.user_uploaded\media_1797964173307_b5616fa6.jpg"
SRC_VFX = r"C:\Users\tongv\.gemini\antigravity\brain\2deec8bd-a8ce-4c61-af5d-06c65791bddb\.user_uploaded\media_1797964173293_eb2573a0.jpg"

os.makedirs(OUT_ICONS, exist_ok=True)
os.makedirs(OUT_APE, exist_ok=True)
os.makedirs(OUT_VFX, exist_ok=True)


def find_runs(mask, min_len=20):
    runs = []
    in_run = False
    start = 0
    for i, v in enumerate(mask):
        if v and not in_run:
            in_run = True
            start = i
        elif not v and in_run:
            in_run = False
            if i - start >= min_len:
                runs.append((start, i))
    if in_run and len(mask) - start >= min_len:
        runs.append((start, len(mask)))
    return runs


def extract_icons():
    im = Image.open(SRC_ICONS).convert("RGBA")
    arr = np.array(im)
    # Non-white pixels
    is_fg = (arr[:, :, 0] < 240) | (arr[:, :, 1] < 240) | (arr[:, :, 2] < 240)
    row_runs = find_runs(is_fg.mean(axis=1) > 0.05, min_len=40)
    col_runs = find_runs(is_fg.mean(axis=0) > 0.05, min_len=40)
    print(f"Icons grid detected: {len(row_runs)}x{len(col_runs)} rows={row_runs} cols={col_runs}")
    names = [
        "galick_punch",
        "atomic",
        "regen_energy",
        "giant_ape",
        "self_destruct",
        "energy_shield",
        "energy_bind",
        "whistle_buff",
        "cadic_barrage",
    ]
    idx = 0
    for r0, r1 in row_runs[:3]:
        for c0, c1 in col_runs[:3]:
            cell = arr[r0:r1, c0:c1].copy()
            # Tight crop to non-white border inside cell
            cfg = (cell[:, :, 0] < 238) | (cell[:, :, 1] < 238) | (cell[:, :, 2] < 238)
            ys = np.where(cfg.any(axis=1))[0]
            xs = np.where(cfg.any(axis=0))[0]
            cell = cell[ys[0] : ys[-1] + 1, xs[0] : xs[-1] + 1]
            # Fix tiny bottom-right watermark fold on icon #9 (cadic_barrage)
            if idx == 8:
                h, w = cell.shape[:2]
                patch = max(24, int(min(h, w) * 0.12))
                # Mirror bottom-left gold frame corner onto bottom-right
                cell[h - patch : h, w - patch : w] = cell[h - patch : h, 0:patch][:, ::-1]
            # Make outer pure-white corner pixels (outside rounded pixel frame) transparent
            ch, cw = cell.shape[:2]
            for (sy, sx) in [(0, 0), (0, cw - 1), (ch - 1, 0), (ch - 1, cw - 1)]:
                if cell[sy, sx, 0] > 235 and cell[sy, sx, 1] > 235 and cell[sy, sx, 2] > 235:
                    q = deque([(sy, sx)])
                    while q:
                        cy, cx = q.popleft()
                        if cell[cy, cx, 3] == 0:
                            continue
                        if cell[cy, cx, 0] > 225 and cell[cy, cx, 1] > 225 and cell[cy, cx, 2] > 225:
                            cell[cy, cx, 3] = 0
                            for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                                ny, nx = cy + dy, cx + dx
                                if 0 <= ny < ch and 0 <= nx < cw and cell[ny, nx, 3] > 0:
                                    q.append((ny, nx))
            out_im = Image.fromarray(cell, "RGBA").resize((96, 96), Image.Resampling.LANCZOS)
            out_path = os.path.join(OUT_ICONS, f"{names[idx]}.png")
            out_im.save(out_path)
            print(f"  Saved {names[idx]}.png (96x96)")
            idx += 1


def clean_white_bg_rgba(cell_rgb):
    arr = np.dstack([cell_rgb, np.full(cell_rgb.shape[:2], 255, dtype=np.uint8)])
    h, w = arr.shape[:2]
    r = arr[:, :, 0].astype(np.int16)
    g = arr[:, :, 1].astype(np.int16)
    b = arr[:, :, 2].astype(np.int16)
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    sat = mx - mn

    # Flood fill from all 4 borders
    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if mn[y, x] > 215 and sat[y, x] < 30:
                visited[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if not visited[y, x] and mn[y, x] > 215 and sat[y, x] < 30:
                visited[y, x] = True
                q.append((y, x))

    while q:
        cy, cx = q.popleft()
        arr[cy, cx, 3] = 0
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                if mn[ny, nx] > 205 and sat[ny, nx] < 36:
                    visited[ny, nx] = True
                    q.append((ny, nx))

    # Also clear large interior bright-white pockets (between legs / arms / tail)
    bg_like = (arr[:, :, 3] > 0) & (mn > 235) & (sat < 18)
    seen = np.zeros((h, w), dtype=bool)
    for y in range(h):
        for x in range(w):
            if bg_like[y, x] and not seen[y, x]:
                comp = []
                cq = deque([(y, x)])
                seen[y, x] = True
                while cq:
                    cy, cx = cq.popleft()
                    comp.append((cy, cx))
                    for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and not seen[ny, nx] and bg_like[ny, nx]:
                            seen[ny, nx] = True
                            cq.append((ny, nx))
                if len(comp) >= 45:
                    for cy, cx in comp:
                        arr[cy, cx, 3] = 0

    # 2-pass 8-connected outer white-halo defringing
    for thresh_mn, thresh_sat in [(165, 38), (135, 34)]:
        alpha = arr[:, :, 3]
        trans = alpha == 0
        near_trans = np.zeros((h, w), dtype=bool)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dy == 0 and dx == 0:
                    continue
                ys0 = max(0, -dy)
                ys1 = min(h, h - dy)
                xs0 = max(0, -dx)
                xs1 = min(w, w - dx)
                near_trans[ys0:ys1, xs0:xs1] |= trans[ys0 + dy : ys1 + dy, xs0 + dx : xs1 + dx]
        fringe = (alpha > 0) & near_trans & (mn > thresh_mn) & (sat < thresh_sat)
        arr[fringe, 3] = 0

    return arr


def extract_ape():
    im = Image.open(SRC_APE).convert("RGB")
    arr = np.array(im)
    h, w = arr.shape[:2]
    # Wipe potential bottom-right watermark
    arr[h - 45 : h, w - 45 : w] = 255
    row_h = h // 2
    col_w = w // 4

    for row_idx, out_name in [(0, "ape_walk.png"), (1, "ape_action.png")]:
        frames = []
        max_fw, max_fh = 0, 0
        for c in range(4):
            y0 = row_idx * row_h
            y1 = (row_idx + 1) * row_h if row_idx == 0 else h
            x0 = c * col_w
            x1 = (c + 1) * col_w if c < 3 else w
            cleaned = clean_white_bg_rgba(arr[y0:y1, x0:x1])
            ys = np.where(cleaned[:, :, 3] > 0)[0]
            xs = np.where(cleaned[:, :, 3] > 0)[0]
            # Wait: xs must be axis=0!
            xs = np.where(cleaned[:, :, 3].any(axis=0))[0]
            ys = np.where(cleaned[:, :, 3].any(axis=1))[0]
            crop = cleaned[ys[0] : ys[-1] + 1, xs[0] : xs[-1] + 1]
            frames.append(crop)
            max_fh = max(max_fh, crop.shape[0])
            max_fw = max(max_fw, crop.shape[1])

        pad = 6
        fw = max_fw + pad * 2
        fh = max_fh + pad * 2
        strip = np.zeros((fh, fw * 4, 4), dtype=np.uint8)
        for i, fr in enumerate(frames):
            ch, cw = fr.shape[:2]
            ox = i * fw + (fw - cw) // 2
            oy = fh - pad - ch  # foot-root bottom aligned!
            strip[oy : oy + ch, ox : ox + cw] = fr

        out_path = os.path.join(OUT_APE, out_name)
        Image.fromarray(strip, "RGBA").save(out_path)
        print(f"  Saved {out_name}: strip={fw*4}x{fh} (frame={fw}x{fh})")


def extract_vfx():
    im = Image.open(SRC_VFX).convert("RGB")
    arr = np.array(im)
    h, w = arr.shape[:2]
    # Wipe Gemini sparkle watermark in bottom-right corner
    arr[h - 80 : h, w - 80 : w] = 0
    mid_y = h // 2
    mid_x = w // 2
    panels = [
        ("atomic.png", arr[0:mid_y, 0:mid_x]),
        ("self_destruct.png", arr[0:mid_y, mid_x:w]),
        ("energy_shield.png", arr[mid_y:h, 0:mid_x]),
        ("cadic_barrage.png", arr[mid_y:h, mid_x:w]),
    ]
    for name, patch in panels:
        rf = patch[:, :, 0].astype(np.float32)
        gf = patch[:, :, 1].astype(np.float32)
        bf = patch[:, :, 2].astype(np.float32)
        mx = np.maximum(np.maximum(rf, gf), bf)
        # Smooth black-to-alpha un-premultiplication for luminous additive/alpha VFX
        alpha_f = np.clip((mx - 10.0) / 245.0, 0.0, 1.0)
        # Boost glow slightly on midtones so it pops nicely on sunlit Kame Beach
        alpha_f = np.power(alpha_f, 0.85)
        alpha_u8 = np.clip(alpha_f * 255.0, 0, 255).astype(np.uint8)
        rgba = np.zeros((patch.shape[0], patch.shape[1], 4), dtype=np.uint8)
        nz = alpha_f > 0.02
        # Un-premultiply color gently while clamping to 255
        inv = np.where(nz, 1.0 / np.maximum(alpha_f, 0.18), 0.0)
        rgba[:, :, 0] = np.clip(rf * inv, 0, 255).astype(np.uint8)
        rgba[:, :, 1] = np.clip(gf * inv, 0, 255).astype(np.uint8)
        rgba[:, :, 2] = np.clip(bf * inv, 0, 255).astype(np.uint8)
        rgba[:, :, 3] = np.where(nz, alpha_u8, 0)

        ys = np.where(rgba[:, :, 3] > 12)[0]
        xs = np.where(rgba[:, :, 3] > 12)[1]
        crop = rgba[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
        # Make square canvas so rotation/centering is dead-center
        ch, cw = crop.shape[:2]
        side = max(ch, cw)
        sq = np.zeros((side, side, 4), dtype=np.uint8)
        oy = (side - ch) // 2
        ox = (side - cw) // 2
        sq[oy : oy + ch, ox : ox + cw] = crop
        out_im = Image.fromarray(sq, "RGBA").resize((256, 256), Image.Resampling.LANCZOS)
        out_im.save(os.path.join(OUT_VFX, name))
        print(f"  Saved VFX {name} (256x256)")


if __name__ == "__main__":
    extract_icons()
    extract_ape()
    extract_vfx()
    print("ALL DONE!")
