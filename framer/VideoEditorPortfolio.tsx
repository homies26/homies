import * as React from "react"
import { useEffect, useMemo, useRef, useState } from "react"
import { addPropertyControls, ControlType } from "framer"

type ProjectCategory = "Gaming" | "IRL" | "Challenge" | "AI Edit" | "Shorts"

export interface FramerProjectItem {
    title: string
    category: ProjectCategory
    description: string
    aspectRatio: "16:9" | "9:16"
    duration: string
    videoFile: string
    videoUrl: string
    thumbnail: string
    hoverGif: string
}

export interface VideoEditorPortfolioProps {
    brandName: string
    monogram: string
    logoImage: string
    role: string
    heroHeadline: string
    positioning: string
    heroMode: "gif" | "video"
    heroGifOrVideoFile: string
    heroExternalUrl: string
    heroCaption: string
    aboutHeading: string
    aboutParagraph1: string
    aboutParagraph2: string
    aboutParagraph3: string
    portraitImage: string
    experienceYears: string
    email: string
    instagramUrl: string
    xUrl: string
    formEndpoint: string
    projects: FramerProjectItem[]
}

const DEFAULT_PROJECTS: FramerProjectItem[] = [
    {
        title: "IRL Edit 01 · 1-Star vs 5-Star Parks",
        category: "IRL",
        description: "Testing the planet's most extreme theme parks. Fast story hooks, sound design, and momentum.",
        aspectRatio: "16:9",
        duration: "0:30",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/irl-04.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/irl-04.jpg",
        hoverGif: "",
    },
    {
        title: "IRL Edit 02 · Stranger's Name Challenge",
        category: "IRL",
        description: "Guessing strangers' names in the fewest attempts. High-retention street challenge with natural reaction pacing.",
        aspectRatio: "16:9",
        duration: "0:38",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/elevated-02.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/elevated-02.jpg",
        hoverGif: "",
    },
    {
        title: "IRL Edit 03 · Luxury Flight Story",
        category: "IRL",
        description: "Grounded business-class travel story balancing humor, pacing, and clean cinematic flow.",
        aspectRatio: "16:9",
        duration: "0:24",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/irl-01.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/irl-01.jpg",
        hoverGif: "",
    },
    {
        title: "IRL Edit 04 · Adult Cruise Story",
        category: "IRL",
        description: "Real-world creator travel documentary driven by sharp J-cuts and reaction timing.",
        aspectRatio: "16:9",
        duration: "0:31",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/irl-02.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/irl-02.jpg",
        hoverGif: "",
    },
    {
        title: "IRL Edit 05 · Tokyo Capsule Hotel",
        category: "IRL",
        description: "Tight observational Japan travel vlog keeping every single second engaging.",
        aspectRatio: "16:9",
        duration: "0:23",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/irl-03.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/irl-03.jpg",
        hoverGif: "",
    },
    {
        title: "IRL Edit 06 · Most Dangerous Toys in the World",
        category: "IRL",
        description: "Testing the world's most dangerous toys. High-energy retention intro, dynamic pacing, and punchy impact sound design.",
        aspectRatio: "16:9",
        duration: "0:13",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/irl-06.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/irl-06.jpg",
        hoverGif: "",
    },
    {
        title: "IRL Edit 07 · I Tested AI Beds!",
        category: "IRL",
        description: "High-voltage intro hook & live race testing viral AI products—rapid stunt sizzle cuts, motion-tracked callouts, and human vs. robot dog comedy.",
        aspectRatio: "16:9",
        duration: "0:25",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/irl-07.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/irl-07.jpg",
        hoverGif: "",
    },
    {
        title: "Gaming Edit 01 · Kinetic Clutch Highlights",
        category: "Gaming",
        description: "Fast-paced competitive montage featuring beat-synced gun taps, dynamic speed ramps, and impact sound design.",
        aspectRatio: "16:9",
        duration: "0:22",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/gaming-05.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/gaming-05.jpg",
        hoverGif: "",
    },
    {
        title: "Gaming Edit 02 · Highlight Sequencing",
        category: "Gaming",
        description: "Fast-paced gaming edit with beat-synced cuts, impact timing, and momentum.",
        aspectRatio: "16:9",
        duration: "0:30",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/gaming-01.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/gaming-01.jpg",
        hoverGif: "",
    },
    {
        title: "Gaming Edit 03 · Clutch Moment Pacing",
        category: "Gaming",
        description: "Tight comms pacing, punch-ins, and high-retention highlight sequencing.",
        aspectRatio: "16:9",
        duration: "0:35",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/gaming-02.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/gaming-02.jpg",
        hoverGif: "",
    },
    {
        title: "Gaming Edit 04 · Sound-Layered Clutches",
        category: "Gaming",
        description: "Clutch moment storytelling with layered sound effects and snappy transitions.",
        aspectRatio: "16:9",
        duration: "0:30",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/gaming-03.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/gaming-03.jpg",
        hoverGif: "",
    },
    {
        title: "AI Edit 01",
        category: "AI Edit",
        description: "When the market bleeds, only the believers see the pattern. High-voltage narrative pacing and AI visual shifts.",
        aspectRatio: "16:9",
        duration: "0:30",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/ai-edit-01.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/ai-edit-01.jpg",
        hoverGif: "",
    },
    {
        title: "AI Edit 02",
        category: "AI Edit",
        description: "A surreal descent into synthetic dreams. Cinematic camera glides, atmospheric depth, and visual momentum.",
        aspectRatio: "16:9",
        duration: "0:35",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/ai-edit-02.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/ai-edit-02.jpg",
        hoverGif: "",
    },
    {
        title: "AI Edit 03",
        category: "AI Edit",
        description: "Billions on the line, seconds on the clock. Pulse-pounding storytelling cut with glitch-driven tension.",
        aspectRatio: "16:9",
        duration: "0:18",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/ai-edit-03.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/ai-edit-03.jpg",
        hoverGif: "",
    },
    {
        title: "AI Edit 04",
        category: "AI Edit",
        description: "Pure internet chaos turned into visual adrenaline. Rapid-fire hooks built to break through the scroll.",
        aspectRatio: "16:9",
        duration: "0:14",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/ai-edit-04.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/ai-edit-04.jpg",
        hoverGif: "",
    },
    {
        title: "AI Edit 05",
        category: "AI Edit",
        description: "Four realities colliding on one timeline. Synchronized multi-perspective rhythm that demands a rewatch.",
        aspectRatio: "16:9",
        duration: "0:10",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/ai-edit-05.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/ai-edit-05.jpg",
        hoverGif: "",
    },
    {
        title: "Shorts 01",
        category: "Shorts",
        description: "Vertical 9:16 cut built around an immediate visual hook and crisp payoff.",
        aspectRatio: "9:16",
        duration: "0:34",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/shorts-01.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/shorts-01.jpg",
        hoverGif: "",
    },
    {
        title: "Shorts 02",
        category: "Shorts",
        description: "High-retention 9:16 short-form tech unboxing edit with tight motion and audio rhythm.",
        aspectRatio: "9:16",
        duration: "0:31",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/shorts-02.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/shorts-02.jpg",
        hoverGif: "",
    },
    {
        title: "Shorts 03",
        category: "Shorts",
        description: "Punchy vertical framing and sound-synced transitions for Reels & Shorts.",
        aspectRatio: "9:16",
        duration: "0:25",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/shorts-03.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/shorts-03.jpg",
        hoverGif: "",
    },
    {
        title: "Shorts 04 · Ranking Indian YouTubers",
        category: "Shorts",
        description: "Blind ranking popular Indian creators. High-velocity typography, dynamic After Effects pop-ins, and fast retention pacing.",
        aspectRatio: "9:16",
        duration: "0:45",
        videoFile: "",
        videoUrl: "https://homies26.github.io/homies/media/projects/shorts-04.mp4",
        thumbnail: "https://homies26.github.io/homies/media/projects/shorts-04.jpg",
        hoverGif: "",
    },
]

function formatSocialLink(
    raw: string,
    baseUrl: string,
    fallbackLabel: string
): { href: string; label: string } | null {
    const val = (raw || "").trim()
    if (!val) return null
    if (val.startsWith("http://") || val.startsWith("https://")) {
        const cleaned = val.replace(/\/+$/, "")
        const slug = cleaned.split("/").pop() || ""
        return {
            href: cleaned,
            label: slug ? `@${slug.replace(/^@/, "")}` : fallbackLabel,
        }
    }
    const handle = val.replace(/^@/, "")
    return { href: `${baseUrl}/${handle}`, label: `@${handle}` }
}

const FILTER_TABS: Array<{ id: "All" | ProjectCategory; label: string }> = [
    { id: "All", label: "All Edits" },
    { id: "IRL", label: "IRL" },
    { id: "Gaming", label: "Gaming" },
    { id: "AI Edit", label: "AI Edit" },
    { id: "Shorts", label: "Shorts (9:16)" },
]

const SUGGESTED_CATEGORIES = ["Gaming", "IRL", "Challenge", "AI Edit", "Shorts / Reels"]

function FramerVideoCard({
    project,
    isVertical,
    isUnmuted,
    onToggleAudio,
    onOpenLightbox,
}: {
    project: FramerProjectItem
    isVertical: boolean
    isUnmuted: boolean
    onToggleAudio: () => void
    onOpenLightbox: () => void
}) {
    const videoRef = useRef<HTMLVideoElement>(null)
    const videoSrc = (project.videoFile || project.videoUrl || "").trim()

    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.muted = !isUnmuted
        }
    }, [isUnmuted])

    useEffect(() => {
        const el = videoRef.current
        if (!el) return
        el.muted = true
        if (typeof IntersectionObserver === "undefined") return
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.play().catch(() => {})
                } else {
                    el.pause()
                }
            },
            { rootMargin: "260px 0px" }
        )
        observer.observe(el)
        return () => observer.disconnect()
    }, [videoSrc])

    return (
        <div>
            <div
                role="button"
                tabIndex={0}
                className="vep-card"
                style={{ aspectRatio: isVertical ? "9 / 16" : "16 / 9" }}
                onClick={onOpenLightbox}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        onOpenLightbox()
                    }
                }}
            >
                {videoSrc ? (
                    <video
                        ref={videoRef}
                        src={videoSrc}
                        poster={project.thumbnail || undefined}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block",
                        }}
                    />
                ) : project.thumbnail ? (
                    <img
                        src={project.thumbnail}
                        alt={project.title}
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block",
                        }}
                    />
                ) : (
                    <div
                        style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#c4b5fd",
                            fontSize: 12,
                            padding: 12,
                            textAlign: "center",
                        }}
                    >
                        {project.title}
                    </div>
                )}

                {!isVertical && (
                    <span
                        style={{
                            position: "absolute",
                            top: 10,
                            left: 10,
                            background: "rgba(23,20,34,0.8)",
                            color: "#fff",
                            borderRadius: 9999,
                            padding: "3px 10px",
                            fontSize: 10,
                            fontWeight: 700,
                        }}
                    >
                        {project.category}
                    </span>
                )}

                {videoSrc && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation()
                            onToggleAudio()
                        }}
                        style={{
                            position: "absolute",
                            bottom: 10,
                            left: 10,
                            border: isUnmuted
                                ? "none"
                                : "1px solid rgba(255,255,255,0.2)",
                            background: isUnmuted
                                ? "#6d28d9"
                                : "rgba(14,12,20,0.78)",
                            color: "#fff",
                            borderRadius: 9999,
                            padding: "4px 10px",
                            fontSize: 11,
                            fontWeight: 600,
                            cursor: "pointer",
                        }}
                    >
                        {isUnmuted ? "🔊 Sound On" : "🔇 Muted"}
                    </button>
                )}

                <span
                    style={{
                        position: "absolute",
                        bottom: 10,
                        right: 10,
                        background: "rgba(14,12,20,0.82)",
                        color: "#fff",
                        borderRadius: 6,
                        padding: "2px 8px",
                        fontSize: 11,
                        fontWeight: 600,
                    }}
                >
                    {project.duration}
                </span>
            </div>

            <h3
                style={{
                    margin: "10px 0 4px",
                    fontSize: isVertical ? 14 : 15,
                    fontWeight: 700,
                }}
            >
                {project.title}
            </h3>
            {!isVertical && (
                <p style={{ margin: 0, fontSize: 13, color: "#484358" }}>
                    {project.description}
                </p>
            )}
        </div>
    )
}

export default function VideoEditorPortfolio(
    props: Partial<VideoEditorPortfolioProps>
) {
    const {
        brandName = "homies.vfx",
        monogram = "HV",
        logoImage = "https://homies26.github.io/homies/media/brand/homies-logo-v2.png",
        role = "Video Editor & Creative Storyteller",
        heroHeadline = "I CRAFT VIDEOS & STORIES THAT HOLD ATTENTION",
        positioning = "I don't just edit videos. I create engaging visual experiences through storytelling, pacing, creative ideas, and strong editing.",
        heroMode = "video",
        heroGifOrVideoFile = "",
        heroExternalUrl = "https://homies26.github.io/homies/media/projects/hero-showreel.mp4",
        heroCaption = "Video Editing Showreel · IRL, Gaming, VFX & AI Cuts",
        aboutHeading = "Video Editor & Creative Storyteller focused on retention, pacing, and ideas.",
        aboutParagraph1 = "With 1.5 years of hands-on video editing experience, I focus on turning raw footage into engaging stories that feel intentional from the very first second.",
        aboutParagraph2 = "While my core specialties are gaming videos, IRL content, and challenge-based edits, I can adapt to any editing format or custom video style you bring.",
        aboutParagraph3 = "Beyond timeline assembly, I bring scriptwriting, creative direction, and social media workflow sense—plus custom AI edits and visual sequences.",
        portraitImage = "",
        experienceYears = "1.5+",
        email = "homiesvfx@gmail.com",
        instagramUrl = "https://www.instagram.com/homies.vfx/",
        xUrl = "https://x.com/editingHomies",
        formEndpoint = "https://formspree.io/f/xnpdyoby",
        projects = DEFAULT_PROJECTS,
    } = props

    const [mobileOpen, setMobileOpen] = useState(false)
    const [activeFilter, setActiveFilter] = useState<"All" | ProjectCategory>("All")
    const [unmutedKey, setUnmutedKey] = useState<string | null>(null)
    const [activeProject, setActiveProject] = useState<FramerProjectItem | null>(
        null
    )
    const [openFaq, setOpenFaq] = useState<number>(0)

    const [name, setName] = useState("")
    const [visitorEmail, setVisitorEmail] = useState("")
    const [categoryInput, setCategoryInput] = useState("")
    const [brief, setBrief] = useState("")
    const [sending, setSending] = useState(false)
    const [sent, setSent] = useState(false)

    const heroMediaSrc = (heroGifOrVideoFile || heroExternalUrl || "").trim()
    const profileCutout = (logoImage || portraitImage || "").trim()
    const igLink = formatSocialLink(
        instagramUrl,
        "https://www.instagram.com",
        "Instagram DM"
    )
    const xLink = formatSocialLink(xUrl, "https://x.com", "X")

    const availableTabs = useMemo(() => {
        const present = new Set(projects.map((p) => p.category))
        return FILTER_TABS.filter(
            (t) => t.id === "All" || t.id === "AI Edit" || present.has(t.id)
        )
    }, [projects])

    const filteredProjects = useMemo(() => {
        if (activeFilter === "All") return projects
        if (activeFilter === "Shorts") {
            return projects.filter(
                (p) => p.category === "Shorts" || p.aspectRatio === "9:16"
            )
        }
        return projects.filter((p) => p.category === activeFilter)
    }, [projects, activeFilter])

    const landscapeProjects = filteredProjects.filter(
        (p) => p.aspectRatio !== "9:16"
    )
    const verticalProjects = filteredProjects.filter(
        (p) => p.aspectRatio === "9:16"
    )

    useEffect(() => {
        if (!activeProject) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setActiveProject(null)
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [activeProject])

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setSending(true)
        if (formEndpoint && formEndpoint.trim().startsWith("http")) {
            try {
                await fetch(formEndpoint.trim(), {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Accept: "application/json" },
                    body: JSON.stringify({
                        name,
                        email: visitorEmail,
                        category: categoryInput || "Custom Video Editing",
                        message: brief,
                    }),
                })
                setSent(true)
            } catch {
                window.location.href = `mailto:${email}?subject=${encodeURIComponent(
                    `Video Edit Inquiry (${categoryInput || "Custom"}) — ${name}`
                )}&body=${encodeURIComponent(`From: ${name} (${visitorEmail})\n\n${brief}`)}`
            }
        } else {
            window.location.href = `mailto:${email}?subject=${encodeURIComponent(
                `Video Edit Inquiry (${categoryInput || "Custom"}) — ${name}`
            )}&body=${encodeURIComponent(`From: ${name} (${visitorEmail})\n\n${brief}`)}`
            setSent(true)
        }
        setSending(false)
    }

    const faqs = [
        {
            q: "What types of videos do you edit?",
            a: "My core specialties are elevated edits, gaming videos, IRL content, challenge-based videos, AI edits, and short-form Shorts/Reels—and I can edit any custom video format or category you need.",
        },
        {
            q: "How do you approach storytelling and pacing?",
            a: "Every edit starts with the hook and core narrative beat. I combine tight cutting, sound design, pattern interrupts, and creative direction so viewers stay locked in.",
        },
        {
            q: "Do you help with scripts or AI edits?",
            a: "Yes. Along with video editing, I assist with scriptwriting, creative direction, and custom AI edits using Google Veo, Seedance, and Runway when generated scenes elevate the edit.",
        },
        {
            q: "How can we start working together?",
            a: "Send your project details in the form below or DM me directly on Instagram (@homies.vfx) with your footage link and target style.",
        },
    ]

    return (
        <div className="vep-root">
            <style>{`
                .vep-root {
                    width: 100%;
                    min-height: 100vh;
                    background: #ffffff;
                    color: #0e0c14;
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                    box-sizing: border-box;
                }
                .vep-root *, .vep-root *::before, .vep-root *::after {
                    box-sizing: border-box;
                }
                .vep-header {
                    position: sticky;
                    top: 0;
                    z-index: 40;
                    width: 100%;
                    background: rgba(255, 255, 255, 0.94);
                    backdrop-filter: blur(12px);
                    border-bottom: 1px solid rgba(14, 12, 20, 0.06);
                }
                .vep-header-inner {
                    max-width: 1180px;
                    height: 68px;
                    margin: 0 auto;
                    padding: 0 24px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 16px;
                }
                .vep-brand {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    text-decoration: none;
                    color: #0e0c14;
                    font-weight: 700;
                    font-size: 14px;
                }
                .vep-monogram {
                    width: 32px;
                    height: 32px;
                    border-radius: 8px;
                    background: #171422;
                    color: #ffffff;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 12px;
                    font-weight: 800;
                }
                .vep-nav {
                    display: flex;
                    align-items: center;
                    gap: 28px;
                }
                .vep-nav a {
                    text-decoration: none;
                    color: #484358;
                    font-size: 14px;
                    font-weight: 500;
                }
                .vep-nav a:hover { color: #0e0c14; }
                .vep-btn-primary {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 6px;
                    background: #6d28d9;
                    color: #ffffff;
                    border: none;
                    border-radius: 8px;
                    padding: 10px 18px;
                    font-size: 14px;
                    font-weight: 600;
                    text-decoration: none;
                    cursor: pointer;
                    box-shadow: 0 4px 14px rgba(109, 40, 217, 0.24);
                    transition: background 0.2s ease, transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
                }
                .vep-btn-primary:hover {
                    background: #5b21b6;
                    transform: translateY(-1px);
                }
                .vep-btn-secondary {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    background: #ffffff;
                    color: #171422;
                    border: 1px solid #eae6f3;
                    border-radius: 8px;
                    padding: 12px 24px;
                    font-size: 15px;
                    font-weight: 600;
                    text-decoration: none;
                    cursor: pointer;
                    transition: background 0.2s ease, transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
                }
                .vep-btn-secondary:hover {
                    background: #f9f8fc;
                    transform: translateY(-1px);
                }
                .vep-mobile-toggle {
                    display: none;
                    width: 36px;
                    height: 36px;
                    border-radius: 8px;
                    border: 1px solid #eae6f3;
                    background: #ffffff;
                    color: #171422;
                    cursor: pointer;
                    align-items: center;
                    justify-content: center;
                    font-size: 18px;
                }
                .vep-pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 6px 14px;
                    border-radius: 9999px;
                    border: 1px solid #eae6f3;
                    background: #ffffff;
                    font-size: 11px;
                    font-weight: 700;
                    letter-spacing: 0.05em;
                    text-transform: uppercase;
                    color: #484358;
                }
                .vep-dot {
                    width: 6px;
                    height: 6px;
                    border-radius: 9999px;
                    background: #6d28d9;
                }
                .vep-hero {
                    max-width: 1060px;
                    margin: 0 auto;
                    padding: 64px 24px 48px;
                    text-align: center;
                }
                .vep-h1 {
                    max-width: 820px;
                    margin: 20px auto 0;
                    font-size: clamp(34px, 5.2vw, 64px);
                    font-weight: 900;
                    line-height: 1.06;
                    letter-spacing: -0.035em;
                    text-transform: uppercase;
                    color: #0e0c14;
                }
                .vep-positioning {
                    max-width: 60ch;
                    margin: 18px auto 0;
                    font-size: 16px;
                    line-height: 1.65;
                    color: #484358;
                }
                .vep-hero-stage {
                    max-width: 960px;
                    margin: 44px auto 0;
                }
                .vep-hero-frame {
                    width: 100%;
                    aspect-ratio: 16 / 9;
                    border-radius: 16px;
                    border: 1px solid #eae6f3;
                    background: #13111c;
                    overflow: hidden;
                    box-shadow: 0 20px 56px rgba(23, 20, 34, 0.09);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .vep-hero-frame img, .vep-hero-frame video {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    display: block;
                }
                .vep-section {
                    max-width: 1180px;
                    margin: 0 auto;
                    padding: 56px 24px 72px;
                }
                .vep-tabs {
                    display: inline-flex;
                    flex-wrap: wrap;
                    justify-content: center;
                    gap: 4px;
                    padding: 5px;
                    background: #f3f1f8;
                    border-radius: 9999px;
                    margin-top: 24px;
                }
                .vep-tab {
                    border: none;
                    border-radius: 9999px;
                    padding: 8px 16px;
                    font-size: 13px;
                    font-weight: 600;
                    cursor: pointer;
                    background: transparent;
                    color: #484358;
                }
                .vep-tab.active {
                    background: #171422;
                    color: #ffffff;
                }
                .vep-grid-3 {
                    display: grid;
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                    gap: 24px;
                    margin-top: 24px;
                }
                .vep-shorts-grid {
                    max-width: 840px;
                    margin: 24px auto 0;
                    display: grid;
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                    gap: 24px;
                }
                .vep-card {
                    position: relative;
                    width: 100%;
                    border-radius: 12px;
                    overflow: hidden;
                    border: 1px solid #eae6f3;
                    background: #13111c;
                    cursor: pointer;
                    padding: 0;
                    text-align: left;
                    box-shadow: 0 2px 8px rgba(14, 12, 20, 0.04);
                    transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease;
                }
                .vep-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 14px 32px rgba(23, 20, 34, 0.09);
                }
                .vep-play {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 48px;
                    height: 48px;
                    border-radius: 9999px;
                    background: rgba(23, 20, 34, 0.86);
                    color: #ffffff;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 16px;
                    transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), background 0.25s ease;
                }
                .vep-card:hover .vep-play {
                    transform: translate(-50%, -50%) scale(1.1);
                    background: #6d28d9;
                }
                .vep-cap-band {
                    background: #f9f8fc;
                    border-top: 1px solid #eae6f3;
                    border-bottom: 1px solid #eae6f3;
                    padding: 72px 24px;
                }
                .vep-two-col {
                    max-width: 1040px;
                    margin: 0 auto;
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 40px;
                }
                .vep-about {
                    max-width: 1040px;
                    margin: 0 auto;
                    padding: 72px 24px;
                    display: grid;
                    grid-template-columns: 320px 1fr;
                    gap: 48px;
                    align-items: center;
                }
                .vep-contact-band {
                    background: #f9f8fc;
                    border-top: 1px solid #eae6f3;
                    padding: 72px 24px;
                }
                .vep-form-card {
                    max-width: 620px;
                    margin: 28px auto 0;
                    background: #ffffff;
                    border: 1px solid #eae6f3;
                    border-radius: 16px;
                    padding: 28px;
                    box-shadow: 0 6px 28px rgba(14, 12, 20, 0.04);
                }
                .vep-input {
                    width: 100%;
                    border: 1px solid #dfd9ed;
                    border-radius: 10px;
                    padding: 10px 14px;
                    font-size: 14px;
                    color: #0e0c14;
                    background: #ffffff;
                    outline: none;
                    margin-top: 6px;
                }
                .vep-input:focus {
                    border-color: #6d28d9;
                    box-shadow: 0 0 0 3px rgba(109, 40, 217, 0.14);
                }
                .vep-footer {
                    border-top: 1px solid #eae6f3;
                    background: #ffffff;
                    padding: 48px 24px;
                }
                @media (max-width: 860px) {
                    .vep-nav, .vep-header-cta { display: none; }
                    .vep-mobile-toggle { display: inline-flex; }
                    .vep-grid-3 { grid-template-columns: 1fr; }
                    .vep-shorts-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
                    .vep-two-col { grid-template-columns: 1fr; }
                    .vep-about { grid-template-columns: 1fr; }
                    .vep-input { font-size: 16px; }
                }
            `}</style>

            <header className="vep-header">
                <div className="vep-header-inner">
                    <a href="#top" className="vep-brand">
                        {profileCutout ? (
                            <img
                                src={profileCutout}
                                alt={brandName}
                                style={{
                                    width: 38,
                                    height: 38,
                                    objectFit: "contain",
                                    display: "block",
                                    filter: "drop-shadow(0 3px 8px rgba(109, 40, 217, 0.22))",
                                }}
                            />
                        ) : (
                            <span className="vep-monogram">{monogram}</span>
                        )}
                        <span>{brandName}</span>
                    </a>

                    <nav className="vep-nav">
                        <a href="#top">Home</a>
                        <a href="#portfolio">Portfolio</a>
                        <a href="#capabilities">Capabilities</a>
                        <a href="#about">About</a>
                        <a href="#faq">FAQ</a>
                    </nav>

                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <a href="#contact" className="vep-btn-primary vep-header-cta">
                            Let&apos;s Work ↗
                        </a>
                        <button
                            type="button"
                            className="vep-mobile-toggle"
                            onClick={() => setMobileOpen((p) => !p)}
                            aria-label="Toggle menu"
                        >
                            {mobileOpen ? "✕" : "☰"}
                        </button>
                    </div>
                </div>

                {mobileOpen && (
                    <div
                        style={{
                            borderTop: "1px solid #eae6f3",
                            padding: "16px 24px",
                            display: "flex",
                            flexDirection: "column",
                            gap: 10,
                            background: "#ffffff",
                        }}
                    >
                        <a href="#top" onClick={() => setMobileOpen(false)}>Home</a>
                        <a href="#portfolio" onClick={() => setMobileOpen(false)}>Portfolio</a>
                        <a href="#capabilities" onClick={() => setMobileOpen(false)}>Capabilities</a>
                        <a href="#about" onClick={() => setMobileOpen(false)}>About</a>
                        <a href="#faq" onClick={() => setMobileOpen(false)}>FAQ</a>
                        <a
                            href="#contact"
                            onClick={() => setMobileOpen(false)}
                            className="vep-btn-primary"
                            style={{ marginTop: 6 }}
                        >
                            Let&apos;s Work ↗
                        </a>
                    </div>
                )}
            </header>

            <section id="top" className="vep-hero">
                <div className="vep-pill">
                    <span className="vep-dot" />
                    <span>{role}</span>
                </div>
                <h1 className="vep-h1">{heroHeadline}</h1>
                <p className="vep-positioning">{positioning}</p>
                <div
                    style={{
                        marginTop: 28,
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "center",
                        gap: 14,
                    }}
                >
                    <a
                        href="#contact"
                        className="vep-btn-primary"
                        style={{ padding: "12px 24px", fontSize: 15 }}
                    >
                        Let&apos;s Work ↗
                    </a>
                    <a href="#portfolio" className="vep-btn-secondary">
                        View Portfolio
                    </a>
                </div>

                <div className="vep-hero-stage">
                    <div className="vep-hero-frame">
                        {heroMediaSrc ? (
                            heroMode === "gif" || heroMediaSrc.toLowerCase().endsWith(".gif") ? (
                                <img src={heroMediaSrc} alt={heroCaption} />
                            ) : (
                                <video
                                    src={heroMediaSrc}
                                    poster={!heroGifOrVideoFile ? "https://homies26.github.io/homies/media/projects/hero-showreel.jpg" : undefined}
                                    autoPlay
                                    loop
                                    muted
                                    playsInline
                                />
                            )
                        ) : (
                            <div style={{ padding: 24, color: "#c4b5fd", fontSize: 14 }}>
                                Upload your Hero GIF or looping MP4 in Framer&apos;s right-hand
                                Properties panel (`heroGifOrVideoFile`).
                            </div>
                        )}
                    </div>
                    <div
                        style={{
                            marginTop: 10,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            fontSize: 12,
                            color: "#484358",
                        }}
                    >
                        <span>● {heroCaption}</span>
                    </div>
                </div>
            </section>

            <section id="portfolio" className="vep-section">
                <div style={{ textAlign: "center" }}>
                    <div className="vep-pill">
                        <span className="vep-dot" />
                        <span>Selected Work</span>
                    </div>
                    <h2
                        style={{
                            marginTop: 14,
                            fontSize: 32,
                            fontWeight: 800,
                            letterSpacing: "-0.025em",
                        }}
                    >
                        Edits Built for Retention &amp; Story
                    </h2>

                    <div className="vep-tabs" role="tablist">
                        {availableTabs.map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                onClick={() => setActiveFilter(t.id)}
                                className={`vep-tab ${activeFilter === t.id ? "active" : ""}`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                {landscapeProjects.length > 0 && (
                    <div className="vep-grid-3">
                        {landscapeProjects.map((p, idx) => {
                            const cardKey = `l-${p.title}-${idx}`
                            return (
                                <FramerVideoCard
                                    key={cardKey}
                                    project={p}
                                    isVertical={false}
                                    isUnmuted={!activeProject && unmutedKey === cardKey}
                                    onToggleAudio={() =>
                                        setUnmutedKey((prev) =>
                                            prev === cardKey ? null : cardKey
                                        )
                                    }
                                    onOpenLightbox={() => {
                                        setUnmutedKey(null)
                                        setActiveProject(p)
                                    }}
                                />
                            )
                        })}
                    </div>
                )}

                {verticalProjects.length > 0 && (
                    <div style={{ marginTop: 48 }}>
                        <div style={{ textAlign: "center" }}>
                            <span className="vep-pill">Vertical Shorts &amp; Reels (9:16)</span>
                        </div>
                        <div className="vep-shorts-grid">
                            {verticalProjects.map((p, idx) => {
                                const cardKey = `v-${p.title}-${idx}`
                                return (
                                    <FramerVideoCard
                                        key={cardKey}
                                        project={p}
                                        isVertical={true}
                                        isUnmuted={!activeProject && unmutedKey === cardKey}
                                        onToggleAudio={() =>
                                            setUnmutedKey((prev) =>
                                                prev === cardKey ? null : cardKey
                                            )
                                        }
                                        onOpenLightbox={() => {
                                            setUnmutedKey(null)
                                            setActiveProject(p)
                                        }}
                                    />
                                )
                            })}
                        </div>
                    </div>
                )}
            </section>

            <section id="capabilities" className="vep-cap-band">
                <div className="vep-two-col">
                    <div>
                        <div className="vep-pill">
                            <span className="vep-dot" />
                            <span>Editing Specialties</span>
                        </div>
                        <h2 style={{ marginTop: 14, fontSize: 28, fontWeight: 800 }}>
                            Built for Pace, Hook &amp; Narrative
                        </h2>
                        <p style={{ fontSize: 14, lineHeight: 1.65, color: "#484358" }}>
                            I can edit across any video style or format you bring, with dedicated
                            depth in the core specialties below.
                        </p>
                        <ul
                            style={{
                                listStyle: "none",
                                padding: 0,
                                margin: "20px 0 0",
                                display: "grid",
                                gap: 10,
                            }}
                        >
                            {[
                                "Gaming video editing",
                                "IRL content",
                                "Challenge-based videos",
                                "Elevated storytelling edits",
                                "AI Edits & visual integration",
                            ].map((item) => (
                                <li
                                    key={item}
                                    style={{
                                        background: "#ffffff",
                                        border: "1px solid #eae6f3",
                                        borderRadius: 12,
                                        padding: "12px 16px",
                                        fontSize: 14,
                                        fontWeight: 600,
                                    }}
                                >
                                    ✓ {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div
                        style={{
                            background: "#ffffff",
                            border: "1px solid #eae6f3",
                            borderRadius: 16,
                            padding: 28,
                        }}
                    >
                        <div
                            style={{
                                fontSize: 11,
                                fontWeight: 700,
                                color: "#6d28d9",
                                textTransform: "uppercase",
                            }}
                        >
                            Storytelling &amp; Production Workflow
                        </div>
                        <h3 style={{ marginTop: 10, fontSize: 20, fontWeight: 800 }}>
                            More Than Cutting Clips Together
                        </h3>
                        <p style={{ fontSize: 14, lineHeight: 1.65, color: "#484358" }}>
                            Strong edits start before the timeline—shaping the premise, hook
                            structure, sound pacing, and visual transitions so audiences stay
                            invested from second one.
                        </p>
                        <div
                            style={{
                                marginTop: 18,
                                paddingTop: 18,
                                borderTop: "1px solid #f0ecf8",
                                display: "grid",
                                gap: 10,
                                fontSize: 14,
                            }}
                        >
                            <div>• Video editing &amp; storytelling</div>
                            <div>• Scriptwriting &amp; creative direction</div>
                            <div>• Content creation &amp; social media workflows</div>
                            <div
                                style={{
                                    marginTop: 8,
                                    background: "#f9f8fc",
                                    border: "1px solid #eae6f3",
                                    borderRadius: 10,
                                    padding: 12,
                                    fontSize: 12,
                                    color: "#484358",
                                }}
                            >
                                Supporting tools in workflow: Google Veo, Seedance, and Runway used
                                for AI edits and custom visual sequences inside full video edits.
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="about" className="vep-about">
                {profileCutout ? (
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <img
                            src={profileCutout}
                            alt={brandName}
                            style={{
                                width: "100%",
                                maxWidth: 300,
                                aspectRatio: "1 / 1",
                                objectFit: "contain",
                                filter: "drop-shadow(0 18px 36px rgba(109, 40, 217, 0.20))",
                            }}
                        />
                    </div>
                ) : (
                    <div
                        style={{
                            borderRadius: 14,
                            overflow: "hidden",
                            border: "1px solid rgba(14,12,20,0.08)",
                            aspectRatio: "1 / 1",
                            background: "#161322",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#ffffff",
                            fontSize: 40,
                            fontWeight: 800,
                        }}
                    >
                        {monogram}
                    </div>
                )}

                <div>
                    <div className="vep-pill">
                        <span className="vep-dot" />
                        <span>About Me</span>
                    </div>
                    <h2 style={{ marginTop: 14, fontSize: 26, fontWeight: 800 }}>
                        {aboutHeading}
                    </h2>
                    <p style={{ fontSize: 14, lineHeight: 1.65, color: "#484358" }}>
                        {aboutParagraph1}
                    </p>
                    <p style={{ fontSize: 14, lineHeight: 1.65, color: "#484358" }}>
                        {aboutParagraph2}
                    </p>
                    <p style={{ fontSize: 14, lineHeight: 1.65, color: "#484358" }}>
                        {aboutParagraph3}
                    </p>
                    <div
                        style={{
                            marginTop: 22,
                            paddingTop: 18,
                            borderTop: "1px solid #f0ecf8",
                            display: "flex",
                            gap: 32,
                        }}
                    >
                        <div>
                            <div style={{ fontSize: 28, fontWeight: 800 }}>{experienceYears}</div>
                            <div style={{ fontSize: 12, color: "#746e85" }}>
                                Years Video Editing Experience
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize: 28, fontWeight: 800, color: "#6d28d9" }}>
                                Story-First
                            </div>
                            <div style={{ fontSize: 12, color: "#746e85" }}>
                                Pacing, Narrative &amp; Retention
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="faq" style={{ maxWidth: 800, margin: "0 auto", padding: "16px 24px 72px" }}>
                <div style={{ textAlign: "center" }}>
                    <div className="vep-pill">
                        <span className="vep-dot" />
                        <span>FAQ</span>
                    </div>
                    <h2 style={{ marginTop: 14, fontSize: 30, fontWeight: 800 }}>
                        Answers to Common Questions
                    </h2>
                </div>

                <div
                    style={{
                        marginTop: 28,
                        border: "1px solid #eae6f3",
                        borderRadius: 16,
                        overflow: "hidden",
                        background: "#ffffff",
                    }}
                >
                    {faqs.map((f, i) => {
                        const open = openFaq === i
                        return (
                            <div
                                key={f.q}
                                style={{ borderTop: i > 0 ? "1px solid #f0ecf8" : "none" }}
                            >
                                <button
                                    type="button"
                                    onClick={() => setOpenFaq(open ? -1 : i)}
                                    style={{
                                        width: "100%",
                                        padding: "18px 24px",
                                        background: "transparent",
                                        border: "none",
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        cursor: "pointer",
                                        fontSize: 15,
                                        fontWeight: 600,
                                        color: "#171422",
                                        textAlign: "left",
                                    }}
                                >
                                    <span>{f.q}</span>
                                    <span style={{ color: open ? "#6d28d9" : "#746e85" }}>
                                        {open ? "−" : "+"}
                                    </span>
                                </button>
                                {open && (
                                    <p
                                        style={{
                                            margin: 0,
                                            padding: "0 24px 18px",
                                            fontSize: 14,
                                            lineHeight: 1.65,
                                            color: "#484358",
                                        }}
                                    >
                                        {f.a}
                                    </p>
                                )}
                            </div>
                        )
                    })}
                </div>
            </section>

            <section id="contact" className="vep-contact-band">
                <div style={{ textAlign: "center", maxWidth: 620, margin: "0 auto" }}>
                    <div className="vep-pill">
                        <span className="vep-dot" />
                        <span>Let&apos;s Talk</span>
                    </div>
                    <h2
                        style={{
                            marginTop: 14,
                            fontSize: 30,
                            fontWeight: 900,
                            textTransform: "uppercase",
                        }}
                    >
                        Let&apos;s Create Something Great
                    </h2>
                    <p style={{ fontSize: 14, color: "#484358" }}>
                        Tell me what style or video category you need—I edit across any format
                        while specializing in Gaming, IRL, and Challenge videos.
                    </p>
                </div>

                <div className="vep-form-card">
                    {sent ? (
                        <div style={{ textAlign: "center", padding: "24px 8px" }}>
                            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                                Inquiry Prepared
                            </h3>
                            <p style={{ fontSize: 14, color: "#484358" }}>
                                Reach out directly via email or DM on Instagram / X anytime.
                            </p>
                            <button
                                type="button"
                                className="vep-btn-secondary"
                                onClick={() => setSent(false)}
                            >
                                Send Another Brief
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
                            <label style={{ fontSize: 12, fontWeight: 600 }}>
                                Name *
                                <input
                                    className="vep-input"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Your name or channel"
                                />
                            </label>
                            <label style={{ fontSize: 12, fontWeight: 600 }}>
                                Email *
                                <input
                                    type="email"
                                    className="vep-input"
                                    required
                                    value={visitorEmail}
                                    onChange={(e) => setVisitorEmail(e.target.value)}
                                    placeholder="you@example.com"
                                />
                            </label>
                            <label style={{ fontSize: 12, fontWeight: 600 }}>
                                Video Category / Style Needed *
                                <input
                                    className="vep-input"
                                    required
                                    value={categoryInput}
                                    onChange={(e) => setCategoryInput(e.target.value)}
                                    placeholder="Type any category you need (e.g., Gaming, IRL, Documentary, Vlog...)"
                                />
                                <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 6 }}>
                                    {SUGGESTED_CATEGORIES.map((c) => (
                                        <button
                                            key={c}
                                            type="button"
                                            onClick={() => setCategoryInput(c)}
                                            style={{
                                                borderRadius: 9999,
                                                border: "1px solid #eae6f3",
                                                background:
                                                    categoryInput === c ? "rgba(109,40,217,0.1)" : "#f9f8fc",
                                                color: categoryInput === c ? "#6d28d9" : "#484358",
                                                padding: "3px 10px",
                                                fontSize: 11,
                                                cursor: "pointer",
                                            }}
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </div>
                            </label>
                            <label style={{ fontSize: 12, fontWeight: 600 }}>
                                Tell me about your project *
                                <textarea
                                    rows={4}
                                    className="vep-input"
                                    required
                                    value={brief}
                                    onChange={(e) => setBrief(e.target.value)}
                                    placeholder="Share your reference vibe, footage length, and deadline..."
                                />
                            </label>
                            <button
                                type="submit"
                                disabled={sending}
                                className="vep-btn-primary"
                                style={{ width: "100%", padding: "12px 18px", fontSize: 15 }}
                            >
                                {sending ? "Sending..." : "Let's Work Together ↗"}
                            </button>
                            <div
                                style={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    justifyContent: "space-between",
                                    gap: 10,
                                    fontSize: 12,
                                    color: "#746e85",
                                }}
                            >
                                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                                    {igLink && (
                                        <a
                                            href={igLink.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{ color: "#6d28d9", fontWeight: 600 }}
                                        >
                                            DM {igLink.label}
                                        </a>
                                    )}
                                    {xLink && (
                                        <a
                                            href={xLink.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{ color: "#484358", fontWeight: 600 }}
                                        >
                                            𝕏 {xLink.label}
                                        </a>
                                    )}
                                </div>
                                <a href={`mailto:${email}`} style={{ color: "#484358" }}>
                                    {email}
                                </a>
                            </div>
                        </form>
                    )}
                </div>
            </section>

            <footer className="vep-footer">
                <div
                    style={{
                        maxWidth: 1040,
                        margin: "0 auto",
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 16,
                        fontSize: 12,
                        color: "#746e85",
                    }}
                >
                    <span>
                        © {new Date().getFullYear()} {brandName}. {role}.
                    </span>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        {igLink && (
                            <a
                                href={igLink.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    borderRadius: 9999,
                                    border: "1px solid #eae6f3",
                                    background: "#f9f8fc",
                                    padding: "5px 12px",
                                    color: "#171422",
                                    fontWeight: 600,
                                    textDecoration: "none",
                                }}
                            >
                                DM {igLink.label}
                            </a>
                        )}
                        {xLink && (
                            <a
                                href={xLink.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    borderRadius: 9999,
                                    border: "1px solid #eae6f3",
                                    background: "#f9f8fc",
                                    padding: "5px 12px",
                                    color: "#171422",
                                    fontWeight: 600,
                                    textDecoration: "none",
                                }}
                            >
                                𝕏 {xLink.label}
                            </a>
                        )}
                    </div>
                </div>
            </footer>

            {activeProject && (
                <div
                    onClick={() => setActiveProject(null)}
                    style={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 9999,
                        background: "rgba(14,12,20,0.9)",
                        backdropFilter: "blur(10px)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: 20,
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{ maxWidth: 960, width: "100%", color: "#ffffff" }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginBottom: 12,
                            }}
                        >
                            <strong>{activeProject.title}</strong>
                            <button
                                type="button"
                                onClick={() => setActiveProject(null)}
                                style={{
                                    background: "#ffffff",
                                    color: "#0e0c14",
                                    border: "none",
                                    borderRadius: 9999,
                                    padding: "6px 14px",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                }}
                            >
                                ✕ Close
                            </button>
                        </div>
                        <div
                            style={{
                                background: "#000",
                                borderRadius: 14,
                                overflow: "hidden",
                                aspectRatio:
                                    activeProject.aspectRatio === "9:16" ? "9 / 16" : "16 / 9",
                                maxHeight: "74vh",
                                margin: "0 auto",
                            }}
                        >
                            {activeProject.videoFile || activeProject.videoUrl ? (
                                <video
                                    src={activeProject.videoFile || activeProject.videoUrl}
                                    poster={activeProject.thumbnail}
                                    controls
                                    autoPlay
                                    playsInline
                                    style={{
                                        width: "100%",
                                        height: "100%",
                                        objectFit: "contain",
                                    }}
                                />
                            ) : (
                                <div
                                    style={{
                                        height: "100%",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        padding: 24,
                                        color: "#c4b5fd",
                                        fontSize: 13,
                                    }}
                                >
                                    Upload a video file or URL for this project in Framer&apos;s
                                    Properties sidebar.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

if (typeof addPropertyControls === "function") {
    addPropertyControls(VideoEditorPortfolio, {
        brandName: { type: ControlType.String, title: "Brand Name", defaultValue: "homies.vfx" },
        monogram: { type: ControlType.String, title: "Monogram", defaultValue: "HV" },
        logoImage: { type: ControlType.Image, title: "Logo Cutout (PNG)" },
        role: {
            type: ControlType.String,
            title: "Role",
            defaultValue: "Video Editor & Creative Storyteller",
        },
        heroHeadline: {
            type: ControlType.String,
            title: "Hero Headline",
            defaultValue: "I CRAFT VIDEOS & STORIES THAT HOLD ATTENTION",
        },
        positioning: {
            type: ControlType.String,
            title: "Positioning",
            displayTextArea: true,
            defaultValue:
                "I don't just edit videos. I create engaging visual experiences through storytelling, pacing, creative ideas, and strong editing.",
        },
        heroMode: {
            type: ControlType.Enum,
            title: "Hero Mode",
            options: ["gif", "video"],
            optionTitles: ["Animated GIF", "Muted Video Loop"],
            defaultValue: "video",
        },
        heroGifOrVideoFile: {
            type: ControlType.File,
            title: "Hero Upload (GIF/MP4)",
            allowedFileTypes: ["gif", "mp4", "mov", "webm"],
        },
        heroExternalUrl: {
            type: ControlType.String,
            title: "Hero External URL",
            defaultValue: "https://files.catbox.moe/92js4n.mp4",
        },
        heroCaption: {
            type: ControlType.String,
            title: "Hero Caption",
            defaultValue: "Video Editing Showreel · High-Retention IRL & Challenge Cuts",
        },
        portraitImage: {
            type: ControlType.Image,
            title: "About Portrait",
        },
        experienceYears: {
            type: ControlType.String,
            title: "Experience",
            defaultValue: "1.5+",
        },
        email: {
            type: ControlType.String,
            title: "Contact Email",
            defaultValue: "homiesvfx@gmail.com",
        },
        instagramUrl: {
            type: ControlType.String,
            title: "Instagram",
            defaultValue: "https://www.instagram.com/homies.vfx/",
        },
        xUrl: {
            type: ControlType.String,
            title: "X Profile",
            defaultValue: "https://x.com/editingHomies",
        },
        formEndpoint: {
            type: ControlType.String,
            title: "Formspree URL",
            defaultValue: "https://formspree.io/f/xnpdyoby",
        },
        projects: {
            type: ControlType.Array,
            title: "Video Projects",
            control: {
                type: ControlType.Object,
                controls: {
                    title: { type: ControlType.String, title: "Title" },
                    category: {
                        type: ControlType.Enum,
                        title: "Category",
                        options: ["Elevated Edit", "Gaming", "IRL", "Challenge", "AI Edit", "Shorts"],
                    },
                    description: { type: ControlType.String, title: "Description" },
                    aspectRatio: {
                        type: ControlType.Enum,
                        title: "Aspect Ratio",
                        options: ["16:9", "9:16"],
                    },
                    duration: { type: ControlType.String, title: "Duration" },
                    videoFile: {
                        type: ControlType.File,
                        title: "Upload Video",
                        allowedFileTypes: ["mp4", "mov", "webm"],
                    },
                    videoUrl: { type: ControlType.String, title: "Or Video URL" },
                    thumbnail: { type: ControlType.Image, title: "Thumbnail" },
                    hoverGif: {
                        type: ControlType.File,
                        title: "Hover GIF",
                        allowedFileTypes: ["gif"],
                    },
                },
            },
            defaultValue: DEFAULT_PROJECTS,
        },
    })
}
