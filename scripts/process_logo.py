from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
import rembg

SRC_IMAGE = Path(
    "/Users/ranjeetprjapati/.gemini/antigravity/brain/932a11bb-d7a3-41c3-a221-53c0c661d89d/.user_uploaded/media_1795841290566_013f0268.jpg"
)
OUT_DIR = Path(
    "/Users/ranjeetprjapati/.gemini/antigravity/scratch/video-editor-portfolio/storage/media/brand"
)
OUT_DIR.mkdir(parents=True, exist_ok=True)

GLYPHS_4X5 = {
    "P": ["1110", "1001", "1110", "1000", "1000"],
    "R": ["1110", "1001", "1110", "1010", "1001"],
    "O": ["0110", "1001", "1001", "1001", "0110"],
    "E": ["1111", "1000", "1110", "1000", "1111"],
    "D": ["1110", "1001", "1001", "1001", "1110"],
    "I": ["111", "010", "010", "010", "111"],
    "T": ["111", "010", "010", "010", "010"],
}


def render_pixel_word(word: str, block_px: int = 4, letter_gap: int = 1) -> np.ndarray:
    rows = 5
    glyph_mats = [GLYPHS_4X5[ch] for ch in word]
    total_cols = sum(len(g[0]) for g in glyph_mats) + letter_gap * (len(glyph_mats) - 1)
    mask = np.zeros((rows * block_px, total_cols * block_px), dtype=np.float32)

    cur_col = 0
    for idx, glyph in enumerate(glyph_mats):
        gw = len(glyph[0])
        for r_idx, row_str in enumerate(glyph):
            for c_idx, ch in enumerate(row_str):
                if ch == "1":
                    y0 = r_idx * block_px
                    x0 = (cur_col + c_idx) * block_px
                    mask[y0:y0 + block_px, x0:x0 + block_px] = 1.0
        cur_col += gw + (letter_gap if idx < len(glyph_mats) - 1 else 0)
    return mask


def clear_sunglasses_text(rgb_arr: np.ndarray) -> np.ndarray:
    """Erase garbled text inside both original lenses while preserving bezel & corner sparkle."""
    out = rgb_arr.copy()
    h, w, _ = out.shape
    lum = out.mean(axis=2)

    yy, xx = np.mgrid[0:h, 0:w]
    band = np.zeros((h, w), dtype=bool)
    band[int(h * 0.535):int(h * 0.685), int(w * 0.21):int(w * 0.725)] = True
    corner_gleam = (xx >= int(w * 0.695)) & (yy <= int(h * 0.595))
    band = band & (~corner_gleam)

    dark_glasses = (lum < 85.0) & band
    filled = ndimage.binary_fill_holes(dark_glasses)
    holes = filled & (~dark_glasses)

    inset_glass = ndimage.binary_erosion(filled, iterations=4) & (~corner_gleam)
    target_holes = ndimage.binary_dilation(holes, iterations=2) & inset_glass
    near_dark_glass = ndimage.uniform_filter((lum < 50.0).astype(np.float32), size=25) > 0.42
    target_holes = target_holes | (inset_glass & near_dark_glass & (lum > 46.0))

    if not target_holes.any():
        return out

    clean_glass = filled & (~target_holes) & (lum < 48.0)
    if not clean_glass.any():
        clean_glass = filled & (~target_holes)

    _, nn = ndimage.distance_transform_edt(~clean_glass, return_indices=True)
    inpainted = out.copy()
    for c in range(3):
        nearest_vals = out[:, :, c][nn[0], nn[1]]
        smoothed = ndimage.gaussian_filter(nearest_vals, sigma=3.0)
        blend = ndimage.gaussian_filter(target_holes.astype(np.float32), sigma=0.9)
        blend = np.where(target_holes, 1.0, np.clip(blend, 0.0, 0.65))
        blend = np.where(inset_glass, blend, 0.0)
        inpainted[:, :, c] = out[:, :, c] * (1.0 - blend) + smoothed * blend

    return np.clip(inpainted, 0.0, 255.0)


def stamp_tilted_lens_text(
    rgb_arr: np.ndarray,
    word: str,
    center_xy: tuple[int, int],
    angle_deg: float = 2.6,
    block_px: int = 4,
    letter_gap: int = 1,
    opacity: float = 0.96,
) -> np.ndarray:
    """Stamp crisp white pixel letters inside the cleaned original glasses lenses."""
    word_mask = render_pixel_word(word, block_px=block_px, letter_gap=letter_gap)
    m_img = Image.fromarray((word_mask * 255.0).astype(np.uint8), mode="L")
    pad = 14
    canvas_w = m_img.width + pad * 2
    canvas_h = m_img.height + pad * 2
    padded = Image.new("L", (canvas_w, canvas_h), 0)
    padded.paste(m_img, (pad, pad))
    rotated = padded.rotate(angle_deg, resample=Image.Resampling.BILINEAR, expand=False)
    alpha = np.asarray(rotated, dtype=np.float32) / 255.0

    cx, cy = center_xy
    x0 = cx - canvas_w // 2
    y0 = cy - canvas_h // 2
    x1 = x0 + canvas_w
    y1 = y0 + canvas_h

    out = rgb_arr.copy()
    region = out[y0:y1, x0:x1]
    lum_region = region.mean(axis=2)
    glass_safe = np.clip((115.0 - lum_region) / 24.0, 0.0, 1.0)
    blend = alpha * opacity * glass_safe

    target_rgb = np.array([250.0, 248.0, 255.0], dtype=np.float32)
    for c in range(3):
        region[:, :, c] = region[:, :, c] * (1.0 - blend) + target_rgb[c] * blend
    out[y0:y1, x0:x1] = region
    return out


def extract_faithful_original(src_path: Path) -> Image.Image:
    orig_arr = np.asarray(Image.open(src_path).convert("RGB"), dtype=np.float32)

    # 1. Clear old garbled lens letters & stamp crisp PRO / EDITOR onto original portrait
    glasses_clean = clear_sunglasses_text(orig_arr)
    glasses_clean = stamp_tilted_lens_text(
        glasses_clean, "PRO", center_xy=(362, 541), angle_deg=2.6, block_px=4, letter_gap=2
    )
    glasses_clean = stamp_tilted_lens_text(
        glasses_clean, "EDITOR", center_xy=(564, 535), angle_deg=2.6, block_px=3, letter_gap=1
    )

    # 2. Run isnet-general-use alpha matting on clean-edge original portrait
    rgba_in = Image.fromarray(glasses_clean.astype(np.uint8), mode="RGB").convert("RGBA")
    session = rembg.new_session("isnet-general-use")
    matted = rembg.remove(
        rgba_in,
        session=session,
        alpha_matting=True,
        alpha_matting_foreground_threshold=238,
        alpha_matting_background_threshold=16,
        alpha_matting_erode_size=8,
    )
    res_arr = np.asarray(matted, dtype=np.float32)
    h, w, _ = res_arr.shape

    alpha_f = res_arr[:, :, 3] / 255.0
    r, g, b = glasses_clean[:, :, 0], glasses_clean[:, :, 1], glasses_clean[:, :, 2]
    max_gb = np.maximum(g, b)
    min_gb = np.minimum(g, b)
    red_excess = r - max_gb

    # 3. Restore solid opaque interior forehead skin without touching isnet's smooth hair contour
    head_mask = ndimage.binary_fill_holes(alpha_f > 0.35)
    dist_inside = ndimage.distance_transform_edt(head_mask)
    bright_interior = (dist_inside > 7.5) & (max_gb > 70.0)
    interior_lock = dist_inside > 11.0
    alpha_f = np.where(bright_interior | interior_lock, 1.0, alpha_f)

    # 4. Surgically remove ONLY pure intense exterior red pockets (e.g. under right temple step)
    # Using strict threshold (red_excess > 48 & max_gb < 52) avoids nibbling hair highlights!
    pure_red_cand = (red_excess > 48.0) & (max_gb < 52.0)
    bg_lbl, _ = ndimage.label(pure_red_cand, structure=np.ones((3, 3), dtype=int))
    b_ids = set()
    b_ids.update(np.unique(bg_lbl[0, :]).tolist())
    b_ids.update(np.unique(bg_lbl[-1, :]).tolist())
    b_ids.update(np.unique(bg_lbl[:, 0]).tolist())
    b_ids.update(np.unique(bg_lbl[:, -1]).tolist())
    b_ids.discard(0)
    trapped_red = np.isin(bg_lbl, list(b_ids))
    # Smooth 1.2px falloff right out of trapped_red pockets
    red_dist = ndimage.distance_transform_edt(~trapped_red)
    pocket_fade = np.clip(red_dist / 1.4, 0.0, 1.0)
    alpha_f = np.where(trapped_red, 0.0, np.where(red_dist < 1.6, np.minimum(alpha_f, pocket_fade), alpha_f))

    # Drop faint detached specks (<16/255) outside main head component
    alpha_f = np.clip((alpha_f - 0.03) / 0.95, 0.0, 1.0)
    fg_lbl, n_fg = ndimage.label(alpha_f > 0.08)
    if n_fg > 1:
        sizes = ndimage.sum(alpha_f > 0.08, fg_lbl, range(1, n_fg + 1))
        main_id = int(np.argmax(sizes)) + 1
        alpha_f = np.where(ndimage.binary_dilation(fg_lbl == main_id, iterations=2), alpha_f, 0.0)

    # 5. Neutralize outer red color spill on hair-tip & jaw edges (no cyan cast, keeps natural hair tips smooth)
    edge = (alpha_f > 0.0) & (alpha_f < 0.995)
    out_rgb = glasses_clean.copy()
    dark_edge = edge & (max_gb < 90.0)
    out_rgb[:, :, 0] = np.where(dark_edge, np.minimum(r, max_gb * 1.04 + 6.0), out_rgb[:, :, 0])
    light_edge = edge & (max_gb >= 90.0)
    out_rgb[:, :, 0] = np.where(
        light_edge,
        np.clip(np.maximum(np.minimum(r, max_gb * 1.10 + 10.0), min_gb), 0.0, 255.0),
        out_rgb[:, :, 0],
    )

    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[:, :, :3] = np.clip(out_rgb, 0.0, 255.0).astype(np.uint8)
    rgba[:, :, 3] = np.clip(alpha_f * 255.0, 0.0, 255.0).astype(np.uint8)

    cutout = Image.fromarray(rgba, mode="RGBA")
    bbox = cutout.getbbox()
    if bbox:
        pad = 20
        cutout = cutout.crop((
            max(0, bbox[0] - pad),
            max(0, bbox[1] - pad),
            min(w, bbox[2] + pad),
            min(h, bbox[3] + pad),
        ))
    return cutout


def make_square_icon_badge(cutout: Image.Image, size: int = 256) -> Image.Image:
    max_side = int(size * 0.94)
    scale = min(max_side / cutout.width, max_side / cutout.height)
    nw = int(cutout.width * scale)
    nh = int(cutout.height * scale)
    resized = cutout.resize((nw, nh), Image.Resampling.LANCZOS)

    badge = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    badge.paste(resized, ((size - nw) // 2, (size - nh) // 2), mask=resized)
    return badge


def main() -> None:
    cutout = extract_faithful_original(SRC_IMAGE)
    cutout.save(OUT_DIR / "homies-logo-v2.png", format="PNG")
    cutout.save(OUT_DIR / "homies-logo.png", format="PNG")
    cutout.save(OUT_DIR / "logo-cutout.png", format="PNG")

    icon_badge = make_square_icon_badge(cutout, size=256)
    icon_badge.save(OUT_DIR / "logo-icon.png", format="PNG")

    check = Image.new("RGB", (880, 440), (255, 255, 255))
    check.paste((22, 19, 34), [440, 0, 880, 440])
    thumb = cutout.copy()
    thumb.thumbnail((380, 380), Image.Resampling.LANCZOS)
    check.paste(thumb, ((440 - thumb.width) // 2, (440 - thumb.height) // 2), mask=thumb)
    check.paste(thumb, (440 + (440 - thumb.width) // 2, (440 - thumb.height) // 2), mask=thumb)
    check.save(OUT_DIR / "_edge_check.png", format="PNG")
    print("Faithful original portrait cutout + PRO EDITOR lenses saved.")


if __name__ == "__main__":
    main()
