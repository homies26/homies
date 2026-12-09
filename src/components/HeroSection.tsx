import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { HeroMediaConfig, ProfileConfig } from '../types/portfolio';

interface HeroSectionProps {
  profile: ProfileConfig;
  heroMedia: HeroMediaConfig;
  isAdmin: boolean;
  onOpenHeroManager: () => void;
}

const ASPECT_CLASSES: Record<HeroMediaConfig['aspectRatio'], string> = {
  '16:9': 'aspect-video',
  '21:9': 'aspect-[21/9]',
  '4:3': 'aspect-[4/3]',
};

export function HeroSection({
  profile,
  heroMedia,
  isAdmin,
  onOpenHeroManager,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);

  useEffect(() => {
    setIsVideoReady(false);
    const el = videoRef.current;
    if (!el || heroMedia.mode === 'gif') return;
    el.defaultMuted = true;
    el.muted = true;
    el.play().catch(() => {});
  }, [heroMedia.mediaUrl, heroMedia.mode]);

  return (
    <section id="top" className="mx-auto max-w-[1060px] px-5 pt-14 pb-12 sm:px-8 sm:pt-20 sm:pb-16">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-[880px] text-center"
      >
        {/* Role pill matching reference visual anchor */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#eae6f3] bg-white px-3.5 py-1.5 shadow-[0_1px_4px_rgba(14,12,20,0.03)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6d28d9]" aria-hidden="true" />
          <span className="text-[11px] font-bold tracking-[0.06em] text-[#352f44] uppercase">
            {profile.role}
          </span>
        </div>

        {/* Bold tight uppercase headline matching Framer reference */}
        <h1 className="mx-auto max-w-[820px] text-[clamp(34px,5.3vw,64px)] leading-[1.06] font-black tracking-[-0.035em] text-[#0e0c14] uppercase">
          {profile.heroHeadline}
        </h1>

        <p className="mx-auto mt-5 max-w-[60ch] text-[15px] leading-[1.65] font-normal text-[#484358] sm:text-base">
          {profile.positioning}
        </p>

        {/* Dual CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <a
            href="#contact"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#6d28d9] px-6 py-3 text-[15px] font-semibold text-white shadow-[0_6px_18px_rgba(109,40,217,0.24)] transition-all hover:-translate-y-0.5 hover:bg-[#5b21b6] active:translate-y-0"
          >
            <span>Let&apos;s Work</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <a
            href="#portfolio"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#eae6f3] bg-white px-6 py-3 text-[15px] font-semibold text-[#171422] shadow-[0_1px_3px_rgba(14,12,20,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#d5cce9] hover:bg-[#f9f8fc] active:translate-y-0"
          >
            <span>View Portfolio</span>
          </a>
        </div>
      </motion.div>

      {/* Integrated Looping GIF / Muted Video Showcase */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto mt-10 max-w-[960px] sm:mt-12"
      >
        <div
          className={`group relative w-full overflow-hidden rounded-2xl border border-[#eae6f3] bg-[#13111c] shadow-[0_20px_56px_rgba(23,20,34,0.09)] ${ASPECT_CLASSES[heroMedia.aspectRatio] || 'aspect-video'}`}
        >
          {heroMedia.mode === 'gif' ? (
            <img
              key={heroMedia.mediaUrl}
              src={heroMedia.mediaUrl}
              alt={heroMedia.caption || 'Hero video editing showcase loop'}
              className="h-full w-full object-cover"
              loading="eager"
              decoding="async"
            />
          ) : (
            <>
              {heroMedia.posterUrl && (
                <img
                  src={heroMedia.posterUrl}
                  alt={heroMedia.caption || 'Hero video editing showcase loop'}
                  loading="eager"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              <video
                ref={videoRef}
                key={heroMedia.mediaUrl}
                src={heroMedia.mediaUrl}
                poster={heroMedia.posterUrl}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                onPlaying={() => setIsVideoReady(true)}
                onLoadedData={(e) => {
                  const el = e.currentTarget;
                  el.defaultMuted = true;
                  el.muted = true;
                  if (el.paused) {
                    el.play().catch(() => {});
                  }
                }}
                aria-label={heroMedia.caption || 'Hero video editing showcase loop'}
                className={`relative z-[1] h-full w-full object-cover transition-opacity duration-300 ${
                  isVideoReady ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </>
          )}

          {/* Admin-only quick trigger to swap Hero GIF or video */}
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenHeroManager}
              className="absolute top-3.5 right-3.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-[#171422]/75 px-3 py-1.5 text-xs font-semibold text-white opacity-0 backdrop-blur-md transition-all duration-200 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-[#6d28d9]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Change Hero GIF / Video</span>
            </button>
          )}
        </div>

        {/* Clean footer metadata bar below the stage so nothing overlaps the looping GIF */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#6d28d9]" aria-hidden="true" />
            <span className="truncate text-xs font-medium text-[#484358]">
              {heroMedia.caption}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {heroMedia.isSample && (
              <span className="rounded-full border border-[#eae6f3] bg-[#f9f8fc] px-2.5 py-0.5 text-[11px] font-semibold text-[#484358]">
                Sample Loop
              </span>
            )}
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenHeroManager}
                className="cursor-pointer text-xs font-semibold text-[#6d28d9] transition-colors hover:text-[#5b21b6] sm:hidden"
              >
                Replace Media
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
