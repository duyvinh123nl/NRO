import os
from collections import deque
from PIL import Image
import numpy as np

OUT_CAST = r"f:\ngọc rồng thế giới mở\public\assets\sprites\goku_skills"
OUT_APE = r"f:\ngọc rồng thế giới mở\public\assets\sprites\goku_ape"
OUT_VFX = r"f:\ngọc rồng thế giới mở\public\assets\vfx\skills"

SRC_APE_TF = r"C:\Users\tongv\.gemini\antigravity\brain\2deec8bd-a8ce-4c61-af5d-06c65791bddb\.user_uploaded\media_1797982294092_df6c4a57.jpg"
SRC_CAST_A = r"C:\Users\tongv\.gemini\antigravity\brain\2deec8bd-a8ce-4c61-af5d-06c65791bddb\.user_uploaded\media_1797982320292_7666517f.jpg"
SRC_CAST_B = r"C:\Users\tongv\.gemini\antigravity\brain\2deec8bd-a8ce-4c61-af5d-06c65791bddb\.user_uploaded\media_1797982294135_5b80fb86.jpg"
SRC_VFX_1 = r"C:\Users\tongv\.gemini\antigravity\brain\2deec8bd-a8ce-4c61-af5d-06c65791bddb\.user_uploaded\media_1797982293975_47b126f1.jpg"
SRC_VFX_2 = r"C:\Users\tongv\.gemini\antigravity\brain\2deec8bd-a8ce-4c61-af5d-06c65791bddb\.user_uploaded\media_1797982294152_c2209118.jpg"

os.makedirs(OUT_CAST, exist_ok=True)
os.makedirs(OUT_APE, exist_ok=True)
os.makedirs(OUT_VFX, exist_ok=True)


def find_runs(mask, min_len=15):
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


def clean_white_bg_rgba(cell_rgb):
    arr = np.dstack([cell_rgb, np.full(cell_rgb.shape[:2], 255, dtype=np.uint8)])
    h, w = arr.shape[:2]
    r = arr[:, :, 0].astype(np.int16)
    g = arr[:, :, 1].astype(np.int16)
    b = arr[:, :, 2].astype(np.int16)
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    sat = mx - mn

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

    # Clear interior bright-white pockets (between legs / arms / tail)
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
                if len(comp) >= 35:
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


def pack_foot_aligned_strip(frames, out_path, pad=6):
    max_fw = max(fr.shape[1] for fr in frames)
    max_fh = max(fr.shape[0] for fr in frames)
    fw = max_fw + pad * 2
    fh = max_fh + pad * 2
    strip = np.zeros((fh, fw * len(frames), 4), dtype=np.uint8)
    for i, fr in enumerate(frames):
        ch, cw = fr.shape[:2]
        ox = i * fw + (fw - cw) // 2
        oy = fh - pad - ch
        strip[oy : oy + ch, ox : ox + cw] = fr
    Image.fromarray(strip, "RGBA").save(out_path)
    print(f"  Saved {os.path.basename(out_path)}: strip={fw*len(frames)}x{fh} (frame={fw}x{fh})")


def extract_ape_transform():
    im = Image.open(SRC_APE_TF).convert("RGB")
    arr = np.array(im)
    h, w = arr.shape[:2]
    arr[h - 45 : h, w - 45 : w] = 255
    cleaned = clean_white_bg_rgba(arr)
    # Use 2D connected components so tails/hands that slightly overlap in X still stay cleanly separated!
    fg = cleaned[:, :, 3] > 0
    labels = np.zeros((h, w), dtype=np.int32)
    comps = []
    cur = 0
    for y in range(h):
        for x in range(w):
            if fg[y, x] and labels[y, x] == 0:
                cur += 1
                q = deque([(y, x)])
                labels[y, x] = cur
                min_x = max_x = x
                min_y = max_y = y
                cnt = 0
                while q:
                    cy, cx = q.popleft()
                    cnt += 1
                    if cx < min_x: min_x = cx
                    if cx > max_x: max_x = cx
                    if cy < min_y: min_y = cy
                    if cy > max_y: max_y = cy
                    for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and fg[ny, nx] and labels[ny, nx] == 0:
                            labels[ny, nx] = cur
                            q.append((ny, nx))
                comps.append((cnt, cur, min_x, max_x, min_y, max_y))
    # Keep the 4 largest connected character bodies, sorted left-to-right!
    top4 = sorted(sorted(comps, key=lambda c: -c[0])[:4], key=lambda c: (c[2] + c[3]) / 2)
    print(f"Ape transform 4 bodies: {[(c[2], c[3], c[4], c[5]) for c in top4]}")
    frames = []
    for _, cid, x0, x1, y0, y1 in top4:
        sub = cleaned[y0 : y1 + 1, x0 : x1 + 1].copy()
        mask = labels[y0 : y1 + 1, x0 : x1 + 1] == cid
        sub[~mask, 3] = 0
        frames.append(sub)
    pack_foot_aligned_strip(frames, os.path.join(OUT_APE, "ape_transform.png"), pad=6)


def extract_cast_sheet(src_path, row_names):
    im = Image.open(src_path).convert("RGB")
    arr = np.array(im)
    h, w = arr.shape[:2]
    arr[h - 45 : h, w - 45 : w] = 255
    rows = len(row_names)
    row_h = h // rows
    col_w = w // 4
    for r_idx, name in enumerate(row_names):
        y0 = r_idx * row_h
        y1 = (r_idx + 1) * row_h if r_idx < rows - 1 else h
        frames = []
        for c in range(4):
            x0 = c * col_w
            x1 = (c + 1) * col_w if c < 3 else w
            cleaned = clean_white_bg_rgba(arr[y0:y1, x0:x1])
            ys = np.where(cleaned[:, :, 3].any(axis=1))[0]
            xs = np.where(cleaned[:, :, 3].any(axis=0))[0]
            frames.append(cleaned[ys[0] : ys[-1] + 1, xs[0] : xs[-1] + 1])
        pack_foot_aligned_strip(frames, os.path.join(OUT_CAST, f"{name}.png"), pad=6)


def black_to_alpha(patch):
    rf = patch[:, :, 0].astype(np.float32)
    gf = patch[:, :, 1].astype(np.float32)
    bf = patch[:, :, 2].astype(np.float32)
    mx = np.maximum(np.maximum(rf, gf), bf)
    alpha_f = np.clip((mx - 10.0) / 245.0, 0.0, 1.0)
    alpha_f = np.power(alpha_f, 0.85)
    alpha_u8 = np.clip(alpha_f * 255.0, 0, 255).astype(np.uint8)
    rgba = np.zeros((patch.shape[0], patch.shape[1], 4), dtype=np.uint8)
    nz = alpha_f > 0.02
    inv = np.where(nz, 1.0 / np.maximum(alpha_f, 0.18), 0.0)
    rgba[:, :, 0] = np.clip(rf * inv, 0, 255).astype(np.uint8)
    rgba[:, :, 1] = np.clip(gf * inv, 0, 255).astype(np.uint8)
    rgba[:, :, 2] = np.clip(bf * inv, 0, 255).astype(np.uint8)
    rgba[:, :, 3] = np.where(nz, alpha_u8, 0)
    return rgba


def extract_vfx_sheet(src_path, row_names, cell_out=256):
    im = Image.open(src_path).convert("RGB")
    arr = np.array(im)
    h, w = arr.shape[:2]
    # Wipe Gemini sparkle watermark in bottom-right corner
    arr[h - 75 : h, w - 75 : w] = 0
    rows = len(row_names)
    row_h = h // rows
    col_w = w // 4
    for r_idx, name in enumerate(row_names):
        y0 = r_idx * row_h
        y1 = (r_idx + 1) * row_h if r_idx < rows - 1 else h
        strip = Image.new("RGBA", (cell_out * 4, cell_out), (0, 0, 0, 0))
        for c in range(4):
            x0 = c * col_w
            x1 = (c + 1) * col_w if c < 3 else w
            rgba = black_to_alpha(arr[y0:y1, x0:x1])
            # Keep relative scale within the row by resizing the full cell cleanly into cell_out x cell_out
            ch, cw = rgba.shape[:2]
            side = max(ch, cw)
            sq = np.zeros((side, side, 4), dtype=np.uint8)
            oy = (side - ch) // 2
            ox = (side - cw) // 2
            sq[oy : oy + ch, ox : ox + cw] = rgba
            fr_im = Image.fromarray(sq, "RGBA").resize((cell_out, cell_out), Image.Resampling.LANCZOS)
            strip.paste(fr_im, (c * cell_out, 0))
        out_path = os.path.join(OUT_VFX, f"{name}.png")
        strip.save(out_path)
        print(f"  Saved VFX anim {name}.png: strip={cell_out*4}x{cell_out} (frame={cell_out}x{cell_out})")


if __name__ == "__main__":
    extract_ape_transform()
    extract_cast_sheet(SRC_CAST_A, ["cast_atomic", "cast_regen", "cast_self_destruct", "cast_shield"])
    extract_cast_sheet(SRC_CAST_B, ["cast_bind", "cast_whistle", "cast_cadic"])
    extract_vfx_sheet(SRC_VFX_1, ["atomic_anim", "regen_anim", "self_destruct_anim", "shield_anim"])
    extract_vfx_sheet(SRC_VFX_2, ["bind_anim", "whistle_anim", "cadic_anim"])
    print("ALL 15 ANIMATION STRIPS DONE!")
