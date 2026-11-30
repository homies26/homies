import json
import subprocess
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
PROJECTS_DIR = ROOT_DIR / "storage" / "media" / "projects"
DATA_FILE = ROOT_DIR / "data" / "portfolio.json"
PROJECTS_DIR.mkdir(parents=True, exist_ok=True)

USER_VIDEOS = [
    {
        "id": "elevated-01",
        "slug": "elevated-01",
        "title": "Elevated Edit 01",
        "category": "Elevated Edit",
        "description": "High-craft pacing, rhythmic transitions, and atmospheric sound design.",
        "aspectRatio": "16:9",
        "duration": "0:45",
        "videoSrc": "https://files.catbox.moe/92js4n.mp4",
        "thumbSrc": "https://files.catbox.moe/dju7j2.webp",
    },
    {
        "id": "elevated-02",
        "slug": "elevated-02",
        "title": "Elevated Edit 02",
        "category": "Elevated Edit",
        "description": "Story-driven framing, crisp motion flow, and retention-focused cutting.",
        "aspectRatio": "16:9",
        "duration": "0:38",
        "videoSrc": "https://files.catbox.moe/kxwrub.mp4",
        "thumbSrc": "https://files.catbox.moe/v5upcr.webp",
    },
    {
        "id": "gaming-01",
        "slug": "gaming-01",
        "title": "Gaming Edit 01",
        "category": "Gaming",
        "description": "Fast-paced gaming edit with beat-synced cuts, impact timing, and momentum.",
        "aspectRatio": "16:9",
        "duration": "0:30",
        "videoSrc": "https://files.catbox.moe/55w5fz.mp4",
        "thumbSrc": "https://files.catbox.moe/l4gtjs.webp",
    },
    {
        "id": "gaming-02",
        "slug": "gaming-02",
        "title": "Gaming Edit 02",
        "category": "Gaming",
        "description": "Tight comms pacing, punch-ins, and high-retention highlight sequencing.",
        "aspectRatio": "16:9",
        "duration": "0:35",
        "videoSrc": "https://files.catbox.moe/7uqek3.mp4",
        "thumbSrc": "https://files.catbox.moe/xgau28.webp",
    },
    {
        "id": "gaming-03",
        "slug": "gaming-03",
        "title": "Gaming Edit 03",
        "category": "Gaming",
        "description": "Clutch moment storytelling with sound-layered transitions.",
        "aspectRatio": "16:9",
        "duration": "0:30",
        "videoSrc": "https://files.catbox.moe/m7kgkl.mp4",
        "thumbSrc": "https://files.catbox.moe/0e9yss.webp",
    },
    {
        "id": "irl-01",
        "slug": "irl-01",
        "title": "IRL Edit 01",
        "category": "IRL",
        "description": "Grounded IRL story cut balancing humor, pacing, and natural flow.",
        "aspectRatio": "16:9",
        "duration": "0:24",
        "videoSrc": "https://files.catbox.moe/068fb8.mp4",
        "thumbSrc": "https://files.catbox.moe/s462fx.webp",
    },
    {
        "id": "irl-02",
        "slug": "irl-02",
        "title": "IRL Edit 02",
        "category": "IRL",
        "description": "Real-world creator narrative driven by clean J-cuts and reaction timing.",
        "aspectRatio": "16:9",
        "duration": "0:31",
        "videoSrc": "https://files.catbox.moe/n1ezot.mp4",
        "thumbSrc": "https://files.catbox.moe/7650q1.webp",
    },
    {
        "id": "irl-03",
        "slug": "irl-03",
        "title": "IRL Edit 03",
        "category": "IRL",
        "description": "Tight observational pacing keeping every moment engaging.",
        "aspectRatio": "16:9",
        "duration": "0:23",
        "videoSrc": "https://files.catbox.moe/29xcr8.mp4",
        "thumbSrc": "https://files.catbox.moe/u0wrv8.webp",
    },
    {
        "id": "shorts-01",
        "slug": "shorts-01",
        "title": "Shorts 01",
        "category": "Shorts",
        "description": "Vertical 9:16 cut built around an immediate visual hook and crisp payoff.",
        "aspectRatio": "9:16",
        "duration": "0:34",
        "videoSrc": "https://files.catbox.moe/n54wxq.mp4",
        "thumbSrc": "https://files.catbox.moe/x3k27v.webp",
    },
    {
        "id": "shorts-02",
        "slug": "shorts-02",
        "title": "Shorts 02",
        "category": "Shorts",
        "description": "High-retention 9:16 short-form edit with tight motion and audio rhythm.",
        "aspectRatio": "9:16",
        "duration": "0:31",
        "videoSrc": "https://files.catbox.moe/bppsyg.mp4",
        "thumbSrc": "https://files.catbox.moe/ewkwmd.webp",
    },
    {
        "id": "shorts-03",
        "slug": "shorts-03",
        "title": "Shorts 03",
        "category": "Shorts",
        "description": "Punchy vertical framing and sound-synced transitions for Reels & Shorts.",
        "aspectRatio": "9:16",
        "duration": "0:25",
        "videoSrc": "https://files.catbox.moe/o7wc6t.mp4",
        "thumbSrc": "https://files.catbox.moe/0qc9b2.webp",
    },
]


def download_file(url: str, dest: Path) -> None:
    if dest.exists() and dest.stat().st_size > 1024:
        return
    subprocess.run(
        [
            "curl",
            "-fsSL",
            "--retry",
            "3",
            "-A",
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
            "-o",
            str(dest),
            url,
        ],
        check=True,
    )


def make_hover_gif(mp4_path: Path, gif_path: Path, is_vertical: bool) -> None:
    width = 360 if is_vertical else 540
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-ss",
            "1.0",
            "-t",
            "2.6",
            "-i",
            str(mp4_path),
            "-vf",
            f"fps=12,scale={width}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3",
            "-loop",
            "0",
            str(gif_path),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def build_hero_montage(clip_paths: list[Path], out_mp4: Path, out_gif: Path, out_poster: Path) -> None:
    seg_paths: list[Path] = []
    for idx, src in enumerate(clip_paths):
        seg = PROJECTS_DIR / f"_hero_seg_{idx}.mp4"
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-ss",
                "1.5",
                "-t",
                "1.4",
                "-i",
                str(src),
                "-an",
                "-vf",
                "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=24,setsar=1",
                "-c:v",
                "libx264",
                "-preset",
                "veryfast",
                "-pix_fmt",
                "yuv420p",
                str(seg),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        seg_paths.append(seg)

    concat_txt = PROJECTS_DIR / "_hero_concat.txt"
    concat_txt.write_text("\n".join(f"file '{p.name}'" for p in seg_paths), encoding="utf-8")

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_txt),
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            str(out_mp4),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(out_mp4),
            "-vf",
            "fps=16,scale=920:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=192:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3",
            "-loop",
            "0",
            str(out_gif),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-ss",
            "0.4",
            "-i",
            str(out_mp4),
            "-frames:v",
            "1",
            "-q:v",
            "3",
            "-update",
            "1",
            str(out_poster),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    for seg in seg_paths:
        seg.unlink(missing_ok=True)
    concat_txt.unlink(missing_ok=True)


def main() -> None:
    portfolio = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    new_projects = []

    for item in USER_VIDEOS:
        slug = item["slug"]
        mp4_path = PROJECTS_DIR / f"{slug}.mp4"
        thumb_path = PROJECTS_DIR / f"{slug}.webp"
        gif_path = PROJECTS_DIR / f"{slug}.gif"

        print(f"Downloading {item['title']}...")
        download_file(item["videoSrc"], mp4_path)
        download_file(item["thumbSrc"], thumb_path)
        make_hover_gif(mp4_path, gif_path, item["aspectRatio"] == "9:16")

        new_projects.append(
            {
                "id": item["id"],
                "title": item["title"],
                "category": item["category"],
                "description": item["description"],
                "aspectRatio": item["aspectRatio"],
                "duration": item["duration"],
                "videoUrl": f"/media/projects/{slug}.mp4",
                "previewGifUrl": f"/media/projects/{slug}.gif",
                "thumbnailUrl": f"/media/projects/{slug}.webp",
                "isSample": False,
                "createdAt": "2026-11-28T00:00:00.000Z",
            }
        )

    hero_mp4 = PROJECTS_DIR / "hero-showreel.mp4"
    hero_gif = PROJECTS_DIR / "hero-showreel.gif"
    hero_poster = PROJECTS_DIR / "hero-showreel.jpg"
    print("Building Hero montage GIF from your real edits...")
    build_hero_montage(
        [
            PROJECTS_DIR / "elevated-01.mp4",
            PROJECTS_DIR / "gaming-01.mp4",
            PROJECTS_DIR / "irl-01.mp4",
        ],
        hero_mp4,
        hero_gif,
        hero_poster,
    )

    portfolio["projects"] = new_projects
    portfolio["heroMedia"] = {
        "mode": "gif",
        "mediaUrl": "/media/projects/hero-showreel.gif",
        "sourceVideoUrl": "/media/projects/hero-showreel.mp4",
        "posterUrl": "/media/projects/hero-showreel.jpg",
        "aspectRatio": "16:9",
        "caption": "Video Editing Showreel · Elevated, Gaming & IRL Cuts",
        "clipStartSec": 0,
        "clipDurationSec": 4.2,
        "isSample": False,
    }

    # Ensure specialties cover Elevated Edit + Gaming + IRL + Challenge + AI Edits
    portfolio["profile"]["specialties"] = [
        "Gaming video editing",
        "IRL content",
        "Challenge-based videos",
        "Elevated storytelling edits",
        "AI Edits & visual integration",
    ]
    portfolio["profile"]["faqs"][0]["answer"] = (
        "My core specialties are elevated storytelling edits, gaming videos, IRL content, "
        "challenge-based videos, AI edits, and short-form Shorts/Reels—and I can edit any custom video format you need."
    )

    DATA_FILE.write_text(json.dumps(portfolio, indent=2), encoding="utf-8")
    print(f"Successfully imported {len(new_projects)} real videos + Hero GIF!")


if __name__ == "__main__":
    main()
