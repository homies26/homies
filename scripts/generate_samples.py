import json
import math
import os
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT_DIR = Path(__file__).resolve().parent.parent
SAMPLES_DIR = ROOT_DIR / "storage" / "media" / "samples"
DATA_FILE = ROOT_DIR / "data" / "portfolio.json"
SAMPLES_DIR.mkdir(parents=True, exist_ok=True)
DATA_FILE.parent.mkdir(parents=True, exist_ok=True)


def find_font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = (
        [
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
            "/System/Library/Fonts/HelveticaNeue.ttc",
            "/System/Library/Fonts/SFNS.ttf",
        ]
        if bold
        else [
            "/System/Library/Fonts/Supplemental/Arial.ttf",
            "/System/Library/Fonts/HelveticaNeue.ttc",
            "/System/Library/Fonts/SFNS.ttf",
        ]
    )
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size=size)
            except Exception:
                pass
    return ImageFont.load_default()


FONT_BIG = find_font(60, bold=True)
FONT_SM = find_font(22, bold=False)
FONT_TAG = find_font(17, bold=True)
FONT_BIG_V = find_font(52, bold=True)


def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    h = hex_color.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def lerp_color(c1: tuple[int, int, int], c2: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    t = max(0.0, min(1.0, t))
    return (
        int(c1[0] + (c2[0] - c1[0]) * t),
        int(c1[1] + (c2[1] - c1[1]) * t),
        int(c1[2] + (c2[2] - c1[2]) * t),
    )


def render_editorial_frame(
    width: int,
    height: int,
    t: float,
    duration: float,
    accent_hex: str,
    secondary_hex: str,
    scenes: list[tuple[str, str]],
    mode: str,
) -> Image.Image:
    progress = (t / duration) % 1.0
    scene_count = len(scenes)
    scene_idx = min(scene_count - 1, int(progress * scene_count))
    local_p = (progress * scene_count) - scene_idx
    headline, subline = scenes[scene_idx]

    bg_dark = hex_to_rgb("#0D0B14")
    accent = hex_to_rgb(accent_hex)
    secondary = hex_to_rgb(secondary_hex)

    y_grid, x_grid = np.mgrid[0:height, 0:width]
    nx = x_grid / float(width)
    ny = y_grid / float(height)

    pulse = 0.5 + 0.5 * math.sin(progress * math.pi * 4.0)
    cx = 0.5 + 0.22 * math.cos(progress * math.pi * 2.0)
    cy = 0.45 + 0.15 * math.sin(progress * math.pi * 2.0)
    dist = np.sqrt((nx - cx) ** 2 + (ny - cy) ** 2)
    glow = np.clip(1.0 - dist * 1.45, 0.0, 1.0) ** 2.1

    c_mix = lerp_color(accent, secondary, 0.35 + 0.3 * pulse)
    arr = np.zeros((height, width, 3), dtype=np.uint8)
    for ch in range(3):
        base_val = bg_dark[ch] + (c_mix[ch] - bg_dark[ch]) * (0.28 * glow)
        band = 4.0 * np.sin((ny * 28.0 + progress * 8.0) * math.pi)
        arr[:, :, ch] = np.clip(base_val + band, 0, 255).astype(np.uint8)

    img = Image.fromarray(arr, mode="RGB")
    draw = ImageDraw.Draw(img, "RGBA")

    margin = int(min(width, height) * 0.06)
    draw.rectangle(
        [margin, margin, width - margin, height - margin],
        outline=(255, 255, 255, 36),
        width=2,
    )

    if local_p < 0.08:
        flash_alpha = int((1.0 - local_p / 0.08) * 65)
        draw.rectangle([0, 0, width, height], fill=(255, 255, 255, flash_alpha))

    if mode == "timeline":
        track_y0 = int(height * 0.68)
        track_h = int(height * 0.045)
        gap = int(height * 0.016)
        tracks = [
            (0.08, 0.34, accent),
            (0.36, 0.62, secondary),
            (0.64, 0.90, accent),
        ]
        for row in range(3):
            y0 = track_y0 + row * (track_h + gap)
            draw.rounded_rectangle(
                [margin + 18, y0, width - margin - 18, y0 + track_h],
                radius=6,
                fill=(255, 255, 255, 16),
            )
            for s_x, e_x, col in tracks:
                shift = ((row * 0.14) + progress * 0.18) % 0.2
                x0 = int(width * min(0.88, s_x + shift * 0.4))
                x1 = int(width * min(0.93, e_x + shift * 0.25))
                draw.rounded_rectangle(
                    [x0, y0 + 3, x1, y0 + track_h - 3],
                    radius=5,
                    fill=(*col, 190 if row == 0 else 130),
                )

        px = int(margin + 24 + (width - 2 * margin - 48) * progress)
        draw.line([(px, track_y0 - 16), (px, height - margin - 12)], fill=(255, 255, 255, 235), width=3)
        draw.polygon([(px - 7, track_y0 - 20), (px + 7, track_y0 - 20), (px, track_y0 - 10)], fill=(*accent, 255))

    elif mode == "waveform":
        bars = 32 if width > height else 20
        bar_area_w = width - margin * 2 - 40
        bar_w = max(4, int(bar_area_w / (bars * 1.65)))
        step = bar_area_w / bars
        base_y = int(height * 0.78)
        for i in range(bars):
            amp = abs(math.sin(i * 0.55 + t * 9.0) * math.cos(i * 0.22 - t * 4.5))
            bh = int(12 + amp * height * 0.14)
            bx = int(margin + 20 + i * step)
            col = accent if i % 3 == 0 else (235, 230, 255)
            draw.rounded_rectangle([bx, base_y - bh, bx + bar_w, base_y], radius=3, fill=(*col, 200))

    tc_sec = int(t)
    tc_frm = int((t - tc_sec) * 24)
    tc_text = f"00:00:{tc_sec:02d}:{tc_frm:02d}"
    draw.rounded_rectangle([margin + 18, margin + 16, margin + 178, margin + 48], radius=99, fill=(14, 12, 20, 185))
    draw.ellipse([margin + 30, margin + 27, margin + 40, margin + 37], fill=(*accent, 255))
    draw.text((margin + 48, margin + 22), tc_text, font=FONT_TAG, fill=(255, 255, 255, 235))

    sample_label = "SAMPLE REEL"
    sb = draw.textbbox((0, 0), sample_label, font=FONT_TAG)
    sw_label = sb[2] - sb[0]
    pill_w = sw_label + 28
    draw.rounded_rectangle(
        [width - margin - 18 - pill_w, margin + 16, width - margin - 18, margin + 48],
        radius=99,
        fill=(255, 255, 255, 28),
    )
    draw.text(
        (width - margin - 18 - pill_w + 14, margin + 22),
        sample_label,
        font=FONT_TAG,
        fill=(245, 243, 255, 220),
    )

    ease_in = min(1.0, local_p / 0.25)
    y_offset = int((1.0 - (1.0 - (1.0 - ease_in) ** 3)) * 18)
    main_font = FONT_BIG if width > height else FONT_BIG_V

    bbox = draw.textbbox((0, 0), headline, font=main_font)
    tw = bbox[2] - bbox[0]
    tx = (width - tw) // 2
    ty = int(height * (0.36 if width > height else 0.40)) + y_offset

    draw.rounded_rectangle([tx, ty - 22, tx + min(tw, 84), ty - 15], radius=4, fill=(*accent, 255))
    draw.text((tx, ty), headline, font=main_font, fill=(255, 255, 255, 250))

    sub_bbox = draw.textbbox((0, 0), subline, font=FONT_SM)
    sw = sub_bbox[2] - sub_bbox[0]
    sx = (width - sw) // 2
    draw.text((sx, ty + (78 if width > height else 68)), subline, font=FONT_SM, fill=(216, 208, 240, 225))

    return img


def encode_clip(
    filename: str,
    width: int,
    height: int,
    duration: float,
    fps: int,
    accent_hex: str,
    secondary_hex: str,
    scenes: list[tuple[str, str]],
    mode: str,
    make_gif: bool = False,
) -> tuple[str, str, str | None]:
    mp4_path = SAMPLES_DIR / f"{filename}.mp4"
    thumb_path = SAMPLES_DIR / f"{filename}.webp"
    gif_path = SAMPLES_DIR / f"{filename}.gif" if make_gif else None

    cmd = [
        "ffmpeg",
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-s",
        f"{width}x{height}",
        "-pix_fmt",
        "rgb24",
        "-r",
        str(fps),
        "-i",
        "-",
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        str(mp4_path),
    ]

    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    total_frames = int(duration * fps)
    thumb_frame_idx = max(1, int(total_frames * 0.35))

    for frame_idx in range(total_frames):
        t = frame_idx / float(fps)
        img = render_editorial_frame(width, height, t, duration, accent_hex, secondary_hex, scenes, mode)
        if frame_idx == thumb_frame_idx:
            img.save(thumb_path, format="WEBP", quality=88)
        proc.stdin.write(img.tobytes())

    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"FFmpeg exited with code {ret} for {filename}")

    if make_gif and gif_path is not None:
        gif_w = 960 if filename == "hero-sample" else (420 if height > width else 600)
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(mp4_path),
                "-t",
                "3.6" if filename == "hero-sample" else "2.8",
                "-vf",
                f"fps=15,scale={gif_w}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=180:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3",
                "-loop",
                "0",
                str(gif_path),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

    return (
        f"/media/samples/{filename}.mp4",
        f"/media/samples/{filename}.webp",
        f"/media/samples/{filename}.gif" if gif_path else None,
    )


def generate_portrait() -> str:
    size = 640
    img = Image.new("RGB", (size, size), hex_to_rgb("#161322"))
    draw = ImageDraw.Draw(img, "RGBA")

    for r in range(260, 20, -6):
        alpha = int((1.0 - r / 260.0) * 28)
        draw.ellipse([320 - r, 290 - r, 320 + r, 290 + r], fill=(124, 58, 237, alpha))

    draw.rounded_rectangle([32, 32, size - 32, size - 32], radius=28, outline=(255, 255, 255, 32), width=2)
    draw.ellipse([210, 175, 430, 395], outline=(167, 139, 250, 140), width=3)
    draw.ellipse([240, 205, 400, 365], fill=(109, 40, 217, 70), outline=(255, 255, 255, 90), width=2)

    title = "RR"
    bbox = draw.textbbox((0, 0), title, font=FONT_BIG)
    draw.text((320 - (bbox[2] - bbox[0]) // 2, 250), title, font=FONT_BIG, fill=(255, 255, 255, 245))

    caption = "REPLACE WITH YOUR PORTRAIT"
    cbbox = draw.textbbox((0, 0), caption, font=FONT_TAG)
    draw.text((320 - (cbbox[2] - cbbox[0]) // 2, 468), caption, font=FONT_TAG, fill=(196, 181, 253, 220))

    sub = "Upload via private /studio -> Identity"
    sbbox = draw.textbbox((0, 0), sub, font=FONT_TAG)
    draw.text((320 - (sbbox[2] - sbbox[0]) // 2, 502), sub, font=FONT_TAG, fill=(160, 152, 184, 210))

    out_path = SAMPLES_DIR / "portrait-sample.webp"
    img.save(out_path, format="WEBP", quality=90)
    return "/media/samples/portrait-sample.webp"


def main() -> None:
    print("Generating Hero looping GIF and 12 sample Video Editing reels (Gaming, IRL, Challenge, Shorts)...")
    hero_mp4, hero_thumb, hero_gif = encode_clip(
        "hero-sample",
        1280,
        720,
        4.0,
        24,
        "#7C3AED",
        "#4F46E5",
        [
            ("HOOK IN 0.8s", "Story-First Pacing & Retention Cuts"),
            ("GAMING & IRL", "Sharp Transitions & Sound Rhythm"),
            ("CHALLENGE ARCS", "Tension, Stakes & Viewer Payoff"),
            ("SAMPLE REEL", "Replace Anytime via Private Studio"),
        ],
        mode="timeline",
        make_gif=True,
    )

    sample_specs = [
        # Gaming (3)
        {
            "id": "sample-gaming-1",
            "slug": "sample-gaming-1",
            "title": "Sample: Valorant Clutch & Pacing Reel",
            "category": "Gaming",
            "description": "Replaceable sample — fast-cut gaming edit with beat-synced transitions and kinetic HUD rhythm.",
            "w": 1280,
            "h": 720,
            "aspect": "16:9",
            "duration_sec": 4.0,
            "duration_str": "0:04",
            "accent": "#7C3AED",
            "secondary": "#2563EB",
            "scenes": [
                ("CLUTCH OPENER", "Zero-Dead-Air Gaming Pacing"),
                ("BEAT SYNC CUTS", "SFX Layered Impact Moments"),
                ("MOMENTUM ARC", "Sample Video — Replace in Studio"),
            ],
            "mode": "waveform",
        },
        {
            "id": "sample-gaming-2",
            "slug": "sample-gaming-2",
            "title": "Sample: Ranked Comms & Highlight Cut",
            "category": "Gaming",
            "description": "Replaceable sample — squad banter timing, subtle zoom punches, and clean audio ducking.",
            "w": 1280,
            "h": 720,
            "aspect": "16:9",
            "duration_sec": 3.5,
            "duration_str": "0:04",
            "accent": "#6D28D9",
            "secondary": "#0EA5E9",
            "scenes": [
                ("COMMS TIMING", "Comedic Beat Cutting"),
                ("HUD FOCUS", "Speed-Ramped Transitions"),
            ],
            "mode": "timeline",
        },
        {
            "id": "sample-gaming-3",
            "slug": "sample-gaming-3",
            "title": "Sample: Tournament Storyline Montage",
            "category": "Gaming",
            "description": "Replaceable sample — narrative buildup into crisp multi-POV payoff cuts.",
            "w": 1280,
            "h": 720,
            "aspect": "16:9",
            "duration_sec": 3.5,
            "duration_str": "0:04",
            "accent": "#5B21B6",
            "secondary": "#EC4899",
            "scenes": [
                ("MATCH POINT", "Storyline Tension Build"),
                ("FINAL PLAY", "Sample Video — Replace in Studio"),
            ],
            "mode": "waveform",
        },
        # IRL (3)
        {
            "id": "sample-irl-1",
            "slug": "sample-irl-1",
            "title": "Sample: City Run — IRL Story Cut",
            "category": "IRL",
            "description": "Replaceable sample — observational IRL vlog edit balancing humor, pacing, and narrative flow.",
            "w": 1280,
            "h": 720,
            "aspect": "16:9",
            "duration_sec": 4.0,
            "duration_str": "0:04",
            "accent": "#8B5CF6",
            "secondary": "#0EA5E9",
            "scenes": [
                ("IRL STORY ARC", "Grounded Pacing & Cut Timing"),
                ("DYNAMIC SUBTITLES", "Creator-Led Narrative Beats"),
                ("CLEAN FINISH", "Sample Video — Replace in Studio"),
            ],
            "mode": "timeline",
        },
        {
            "id": "sample-irl-2",
            "slug": "sample-irl-2",
            "title": "Sample: Behind the Scenes — Creator Day",
            "category": "IRL",
            "description": "Replaceable sample — natural J-cuts/L-cuts keeping handheld footage tight and engaging.",
            "w": 1280,
            "h": 720,
            "aspect": "16:9",
            "duration_sec": 3.5,
            "duration_str": "0:04",
            "accent": "#7C3AED",
            "secondary": "#10B981",
            "scenes": [
                ("J-CUT FLOW", "Seamless Audio-Led Transitions"),
                ("VLOG RHYTHM", "Sample Video — Replace in Studio"),
            ],
            "mode": "waveform",
        },
        {
            "id": "sample-irl-3",
            "slug": "sample-irl-3",
            "title": "Sample: Street Interview — Rapid Cut",
            "category": "IRL",
            "description": "Replaceable sample — quick reaction cutting, clean captions, and energetic pacing.",
            "w": 1280,
            "h": 720,
            "aspect": "16:9",
            "duration_sec": 3.5,
            "duration_str": "0:04",
            "accent": "#6D28D9",
            "secondary": "#F59E0B",
            "scenes": [
                ("STREET HOOK", "Fast Reaction Sequencing"),
                ("PAYOFF LINE", "Sample Video — Replace in Studio"),
            ],
            "mode": "timeline",
        },
        # Challenge (3)
        {
            "id": "sample-challenge-1",
            "slug": "sample-challenge-1",
            "title": "Sample: Last to Leave — Challenge Escalation",
            "category": "Challenge",
            "description": "Replaceable sample — challenge-format retention edit built around stakes, payoffs, and pacing shifts.",
            "w": 1280,
            "h": 720,
            "aspect": "16:9",
            "duration_sec": 4.0,
            "duration_str": "0:04",
            "accent": "#6D28D9",
            "secondary": "#EC4899",
            "scenes": [
                ("THE STAKES", "0:00 Retention Hook Breakdown"),
                ("ESCALATION", "Multi-Angle Reaction Cutting"),
                ("PAYOFF CUT", "Sample Video — Replace in Studio"),
            ],
            "mode": "waveform",
        },
        {
            "id": "sample-challenge-2",
            "slug": "sample-challenge-2",
            "title": "Sample: 24-Hour Survival Twist Edit",
            "category": "Challenge",
            "description": "Replaceable sample — tension music swells, countdown graphics, and multi-cam pacing.",
            "w": 1280,
            "h": 720,
            "aspect": "16:9",
            "duration_sec": 3.5,
            "duration_str": "0:04",
            "accent": "#7C3AED",
            "secondary": "#EF4444",
            "scenes": [
                ("CLOCK RUNNING", "Countdown Tension & SFX"),
                ("TWIST REVEAL", "Sample Video — Replace in Studio"),
            ],
            "mode": "timeline",
        },
        {
            "id": "sample-challenge-3",
            "slug": "sample-challenge-3",
            "title": "Sample: $1 vs $1000 Format Opener",
            "category": "Challenge",
            "description": "Replaceable sample — comparison pacing, split-screen timing, and crisp retention hook.",
            "w": 1280,
            "h": 720,
            "aspect": "16:9",
            "duration_sec": 3.5,
            "duration_str": "0:04",
            "accent": "#5B21B6",
            "secondary": "#06B6D4",
            "scenes": [
                ("SPLIT REVEAL", "High-Retention Opener"),
                ("VERDICT CUT", "Sample Video — Replace in Studio"),
            ],
            "mode": "waveform",
        },
        # Shorts (3)
        {
            "id": "sample-shorts-1",
            "slug": "sample-shorts-1",
            "title": "Sample Short: 3-Second Hook Formula",
            "category": "Shorts",
            "description": "Replaceable sample — vertical 9:16 retention cut engineered for Shorts and Reels.",
            "w": 720,
            "h": 1280,
            "aspect": "9:16",
            "duration_sec": 3.5,
            "duration_str": "0:04",
            "accent": "#7C3AED",
            "secondary": "#3B82F6",
            "scenes": [
                ("9:16 HOOK", "Instant Visual Grab"),
                ("FAST PAYOFF", "Replace in Studio"),
            ],
            "mode": "waveform",
        },
        {
            "id": "sample-shorts-2",
            "slug": "sample-shorts-2",
            "title": "Sample Short: Gaming Reaction Cut",
            "category": "Shorts",
            "description": "Replaceable sample — tight vertical punch-ins and sound-driven comedic timing.",
            "w": 720,
            "h": 1280,
            "aspect": "9:16",
            "duration_sec": 3.5,
            "duration_str": "0:04",
            "accent": "#6D28D9",
            "secondary": "#EC4899",
            "scenes": [
                ("REACTION", "Snap Punch-In Timing"),
                ("LOOP END", "Replace in Studio"),
            ],
            "mode": "timeline",
        },
        {
            "id": "sample-shorts-3",
            "slug": "sample-shorts-3",
            "title": "Sample Short: IRL Challenge Clip",
            "category": "Shorts",
            "description": "Replaceable sample — vertical challenge highlight with punchy sound cues.",
            "w": 720,
            "h": 1280,
            "aspect": "9:16",
            "duration_sec": 3.5,
            "duration_str": "0:04",
            "accent": "#5B21B6",
            "secondary": "#06B6D4",
            "scenes": [
                ("IRL CLIP", "Crisp Story Beat"),
                ("YOUR REEL", "Replace in Studio"),
            ],
            "mode": "waveform",
        },
    ]

    projects = []
    for spec in sample_specs:
        mp4_url, thumb_url, gif_url = encode_clip(
            spec["slug"],
            spec["w"],
            spec["h"],
            spec["duration_sec"],
            24,
            spec["accent"],
            spec["secondary"],
            spec["scenes"],
            mode=spec["mode"],
            make_gif=True,
        )
        projects.append(
            {
                "id": spec["id"],
                "title": spec["title"],
                "category": spec["category"],
                "description": spec["description"],
                "aspectRatio": spec["aspect"],
                "duration": spec["duration_str"],
                "videoUrl": mp4_url,
                "previewGifUrl": gif_url,
                "thumbnailUrl": thumb_url,
                "isSample": True,
                "createdAt": "2026-11-28T00:00:00.000Z",
            }
        )

    portrait_url = generate_portrait()

    portfolio = {
        "profile": {
            "brandName": "homies.vfx",
            "monogram": "HV",
            "role": "Video Editor & Creative Storyteller",
            "heroHeadline": "I CRAFT VIDEOS & STORIES THAT HOLD ATTENTION",
            "positioning": "I don't just edit videos. I create engaging visual experiences through storytelling, pacing, creative ideas, and strong editing.",
            "experienceYears": "1.5+",
            "aboutHeading": "Video Editor & Creative Storyteller focused on retention, pacing, and ideas.",
            "aboutParagraphs": [
                "With 1.5 years of hands-on video editing experience, I focus on turning raw footage into engaging stories that feel intentional from the very first second.",
                "While my core specialties are gaming videos, IRL content, and challenge-based edits, I can adapt to any editing format or custom video style you bring.",
                "Beyond timeline assembly, I bring scriptwriting, creative direction, and social media workflow sense—plus custom AI edits and visual sequences.",
            ],
            "portraitUrl": portrait_url,
            "email": "hello@yourstudio.com",
            "instagramUrl": "https://www.instagram.com/homies.vfx/",
            "youtubeUrl": "",
            "xUrl": "https://x.com/editingHomies",
            "turnaroundNote": "Share your brief and footage link — replies within 24–48 hours.",
            "specialties": [
                "Gaming video editing",
                "IRL content",
                "Challenge-based videos",
                "Elevated storytelling edits",
                "AI Edits & visual integration",
            ],
            "skills": [
                "Video editing and storytelling — pacing, hooks, sound design, and narrative flow",
                "Scriptwriting and creative direction — shaping concepts before the edit begins",
                "Content creation and social media workflows — long-form YouTube and 9:16 vertical cuts",
                "AI editing and visual sequences integrated seamlessly into your timeline",
            ],
            "aiToolsNote": "Supporting tools in workflow: Google Veo, Seedance, and Runway used for AI edits and custom visual sequences inside full video edits.",
            "faqs": [
                {
                    "id": "faq-1",
                    "question": "What types of videos do you edit?",
                    "answer": "My core specialties are elevated edits, gaming videos, IRL content, challenge-based videos, AI edits, and short-form Shorts/Reels—and I can edit any custom video format you need.",
                },
                {
                    "id": "faq-2",
                    "question": "How do you approach storytelling and pacing?",
                    "answer": "Every edit starts with the hook and core narrative beat. I combine tight cutting, sound design, pattern interrupts, and script/creative direction so viewers stay locked in without feeling visual clutter.",
                },
                {
                    "id": "faq-3",
                    "question": "Do you help with ideas, scripts, or AI edits?",
                    "answer": "Yes. Along with video editing, I assist with scriptwriting, creative direction, and custom AI edits using tools like Google Veo, Seedance, and Runway whenever generated scenes elevate the story.",
                },
                {
                    "id": "faq-4",
                    "question": "How do we share footage and start a project?",
                    "answer": "Type your requested video category and project details in the contact form below with your raw footage link and reference style, and we can lock in scope and delivery milestones.",
                },
            ],
        },
        "heroMedia": {
            "mode": "gif",
            "mediaUrl": hero_gif,
            "sourceVideoUrl": hero_mp4,
            "posterUrl": hero_thumb,
            "aspectRatio": "16:9",
            "caption": "Video Editing Showreel · Pacing & Storytelling Loop",
            "clipStartSec": 0,
            "clipDurationSec": 3.6,
            "isSample": True,
        },
        "projects": projects,
    }

    DATA_FILE.write_text(json.dumps(portfolio, indent=2), encoding="utf-8")
    print(f"Generated {len(projects)} sample projects + hero GIF in {SAMPLES_DIR}")


if __name__ == "__main__":
    main()
