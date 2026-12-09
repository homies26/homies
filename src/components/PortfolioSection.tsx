import { useEffect, useMemo, useRef, useState } from 'react';
import { Film, Maximize2, Plus, Volume2, VolumeX } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { ProjectCategory, ProjectItem } from '../types/portfolio';

interface PortfolioSectionProps {
  projects: ProjectItem[];
  isAdmin: boolean;
  lightboxOpen: boolean;
  onSelectProject: (project: ProjectItem) => void;
  onOpenStudioProjects: () => void;
}

const FILTER_TABS: Array<{ id: 'All' | ProjectCategory; label: string }> = [
  { id: 'All', label: 'All Edits' },
  { id: 'IRL', label: 'IRL' },
  { id: 'Gaming', label: 'Gaming' },
  { id: 'AI Edit', label: 'AI Edit' },
  { id: 'Shorts', label: 'Shorts (9:16)' },
];

const GROUP_ORDER: ProjectCategory[] = [
  'IRL',
  'Gaming',
  'AI Edit',
  'Shorts',
];

function ProjectCard({
  project,
  isUnmuted,
  isPreviewActive,
  onHoverChange,
  onBecameVisible,
  onToggleAudio,
  onSelect,
}: {
  project: ProjectItem;
  isUnmuted: boolean;
  isPreviewActive: boolean;
  onHoverChange: (hovering: boolean) => void;
  onBecameVisible: (id: string, visible: boolean) => void;
  onToggleAudio: () => void;
  onSelect: (project: ProjectItem) => void;
}) {
  const isVertical = project.aspectRatio === '9:16';
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.defaultMuted = !isUnmuted;
    el.muted = !isUnmuted;
  }, [isUnmuted]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        onBecameVisible(project.id, entry.isIntersecting && entry.intersectionRatio >= 0.6);
      },
      { threshold: [0, 0.6] }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      onBecameVisible(project.id, false);
    };
  }, [project.id, onBecameVisible]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (isPreviewActive) {
      el.defaultMuted = !isUnmuted;
      el.muted = !isUnmuted;
      if (el.preload !== 'auto') {
        el.preload = 'auto';
      }
      if (el.readyState >= 2) {
        setIsVideoReady(true);
      }
      el.play().catch(() => {});
    } else {
      el.pause();
      setIsVideoReady(false);
    }
  }, [isPreviewActive, isUnmuted]);

  return (
    <article className="group flex flex-col">
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        onMouseEnter={() => onHoverChange(true)}
        onMouseLeave={() => onHoverChange(false)}
        onFocus={() => onHoverChange(true)}
        onBlur={() => onHoverChange(false)}
        onClick={() => onSelect(project)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(project);
          }
        }}
        className={`project-card relative w-full cursor-pointer overflow-hidden rounded-xl border border-[#eae6f3] bg-[#13111c] text-left shadow-[0_2px_8px_rgba(14,12,20,0.04)] ${
          isVertical ? 'aspect-[9/16]' : 'aspect-video'
        }`}
        aria-label={`Open ${project.title} (${project.category}, ${project.duration})`}
      >
        {/* Fast-loading crisp poster image stays visible until video renders real frames */}
        {project.thumbnailUrl && (
          <img
            src={project.thumbnailUrl}
            alt={project.title}
            loading="lazy"
            decoding="async"
            className="project-card-media absolute inset-0 z-0 h-full w-full object-cover"
          />
        )}

        {/* Lightweight faststart video stream: only fades in once frames are actually playing */}
        <video
          ref={videoRef}
          key={project.videoUrl}
          src={project.videoUrl}
          poster={project.thumbnailUrl || undefined}
          loop
          muted={!isUnmuted}
          playsInline
          preload={isPreviewActive ? 'auto' : 'none'}
          onPlaying={() => setIsVideoReady(true)}
          onWaiting={() => {
            const el = videoRef.current;
            if (el && el.readyState < 2) setIsVideoReady(false);
          }}
          className={`project-card-media relative z-[1] h-full w-full object-cover transition-opacity duration-300 ${
            isPreviewActive && isVideoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Subtle bottom gradient for corner controls */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-16 bg-gradient-to-t from-[#0e0c14]/65 via-[#0e0c14]/20 to-transparent" />

        {/* Top-left category pill */}
        <span className="pointer-events-none absolute top-3 left-3 z-[2] rounded-full bg-[#171422]/75 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white uppercase backdrop-blur-xs">
          {project.category}
        </span>

        {/* Top-right Sample badge only when marked as sample */}
        {project.isSample && (
          <span className="pointer-events-none absolute top-3 right-3 z-[2] rounded-full border border-white/25 bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-[#171422] backdrop-blur-xs">
            Sample
          </span>
        )}

        {/* Bottom-left Audio Off / On toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleAudio();
          }}
          aria-pressed={isUnmuted}
          aria-label={isUnmuted ? `Mute audio for ${project.title}` : `Turn on audio for ${project.title}`}
          className={`absolute bottom-3 left-3 z-[2] inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md transition-all ${
            isUnmuted
              ? 'bg-[#6d28d9] text-white shadow-[0_2px_10px_rgba(109,40,217,0.4)]'
              : 'border border-white/15 bg-[#0e0c14]/75 text-white/90 hover:bg-[#171422]'
          }`}
        >
          {isUnmuted ? (
            <>
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sound On</span>
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Muted</span>
            </>
          )}
        </button>

        {/* Bottom-right duration & discreet expand icon */}
        <div className="pointer-events-none absolute right-3 bottom-3 z-[2] flex items-center gap-1.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0e0c14]/75 text-white/90 opacity-0 backdrop-blur-xs transition-opacity duration-200 group-hover:opacity-100">
            <Maximize2 className="h-3 w-3" aria-hidden="true" />
          </span>
          <span className="rounded-md bg-[#0e0c14]/80 px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums backdrop-blur-xs">
            {project.duration}
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-start justify-between gap-2 px-0.5">
        <div>
          <h3 className="text-[15px] leading-snug font-bold tracking-tight text-[#171422] transition-colors group-hover:text-[#6d28d9]">
            {project.title}
          </h3>
          {project.description && (
            <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[#484358]">
              {project.description}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export function PortfolioSection({
  projects,
  isAdmin,
  lightboxOpen,
  onSelectProject,
  onOpenStudioProjects,
}: PortfolioSectionProps) {
  const [activeFilter, setActiveFilter] = useState<'All' | ProjectCategory>('All');
  const [unmutedId, setUnmutedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [autoPreviewId, setAutoPreviewId] = useState<string | null>(null);
  const visibleMapRef = useRef<Set<string>>(new Set());
  const prefersReducedMotion = useReducedMotion();

  const handleBecameVisible = useMemo(() => {
    let timer: number | undefined;
    return (id: string, visible: boolean) => {
      if (visible) {
        visibleMapRef.current.add(id);
      } else {
        visibleMapRef.current.delete(id);
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const firstVisible = Array.from(visibleMapRef.current)[0] ?? null;
        setAutoPreviewId(firstVisible);
      }, 240);
    };
  }, []);

  const activePreviewId = lightboxOpen
    ? null
    : (hoveredId ?? unmutedId ?? (prefersReducedMotion ? null : autoPreviewId));

  const availableTabs = useMemo(() => {
    const presentCategories = new Set(projects.map((p) => p.category));
    return FILTER_TABS.filter(
      (tab) => tab.id === 'All' || tab.id === 'AI Edit' || presentCategories.has(tab.id)
    );
  }, [projects]);

  const groupedSections = useMemo(() => {
    const categoriesToRender =
      activeFilter === 'All'
        ? GROUP_ORDER.filter((cat) => projects.some((p) => p.category === cat))
        : [activeFilter];

    return categoriesToRender
      .map((category) => ({
        category,
        items:
          category === 'Shorts'
            ? projects.filter((p) => p.category === 'Shorts' || p.aspectRatio === '9:16')
            : projects.filter((p) => p.category === category && p.aspectRatio !== '9:16'),
      }))
      .filter((group) => group.items.length > 0);
  }, [projects, activeFilter]);

  return (
    <section id="portfolio" className="mx-auto max-w-[1180px] px-5 pt-10 pb-20 sm:px-8">
      {/* Header + Segmented Pill Filter */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center text-center"
      >
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#eae6f3] bg-white px-3.5 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6d28d9]" aria-hidden="true" />
          <span className="text-[11px] font-bold tracking-[0.05em] text-[#484358] uppercase">
            Selected Work
          </span>
        </div>

        <h2 className="text-[28px] leading-tight font-extrabold tracking-[-0.025em] text-[#0e0c14] sm:text-[34px]">
          Edits Built for Retention &amp; Story
        </h2>

        {/* Segmented pill bar */}
        <div
          className="mt-7 flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl bg-[#f3f1f8] p-1.5 shadow-[inset_0_1px_2px_rgba(14,12,20,0.06)] sm:rounded-full"
          role="tablist"
          aria-label="Filter projects by editing category"
        >
          {availableTabs.map((tab) => {
            const active = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  visibleMapRef.current.clear();
                  setHoveredId(null);
                  setAutoPreviewId(null);
                  setActiveFilter(tab.id);
                  setUnmutedId(null);
                }}
                className={`cursor-pointer rounded-full px-4 py-2 text-[13px] font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-[#171422] text-white shadow-xs'
                    : 'text-[#484358] hover:bg-white/60 hover:text-[#0e0c14]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Admin quick-add bar (hidden from public visitors) */}
      {isAdmin && (
        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={onOpenStudioProjects}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#6d28d9] transition-colors hover:text-[#5b21b6]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add / Manage Videos</span>
          </button>
        </div>
      )}

      {/* Clean category-grouped rows */}
      <div className="mt-10 space-y-14">
        {groupedSections.map((group) => {
          const isShorts = group.category === 'Shorts';
          return (
            <div key={group.category}>
              <div className="mb-5 flex items-center justify-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#eae6f3] bg-white px-4 py-1.5 text-[11px] font-bold tracking-[0.04em] text-[#352f44] uppercase shadow-[0_1px_3px_rgba(14,12,20,0.03)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6d28d9]" aria-hidden="true" />
                  <span>{isShorts ? 'Shorts & Reels (9:16)' : group.category}</span>
                </span>
              </div>

              <div
                className={
                  isShorts
                    ? 'mx-auto grid max-w-[840px] grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6'
                    : 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'
                }
              >
                {group.items.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    isUnmuted={!lightboxOpen && unmutedId === project.id}
                    isPreviewActive={activePreviewId === project.id}
                    onHoverChange={(hovering) =>
                      setHoveredId((prev) =>
                        hovering ? project.id : prev === project.id ? null : prev
                      )
                    }
                    onBecameVisible={handleBecameVisible}
                    onToggleAudio={() =>
                      setUnmutedId((prev) => (prev === project.id ? null : project.id))
                    }
                    onSelect={(selected) => {
                      setUnmutedId(null);
                      onSelectProject(selected);
                    }}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {groupedSections.length === 0 && (
        <div className="mt-12 flex flex-col items-center rounded-2xl border border-dashed border-[#d8d0ec] bg-[#f9f8fc] px-6 py-12 text-center">
          <Film className="h-8 w-8 text-[#6d28d9]" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-[#171422]">No edits in this category yet</p>
          <p className="mt-1 text-xs text-[#746e85]">
            Select another category above to explore available edits.
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenStudioProjects}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#6d28d9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5b21b6]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Media Studio</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
