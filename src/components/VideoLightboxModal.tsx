import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ProjectItem } from '../types/portfolio';

interface VideoLightboxModalProps {
  project: ProjectItem | null;
  projects: ProjectItem[];
  isAdmin: boolean;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onEditProject: (project: ProjectItem) => void;
}

export function VideoLightboxModal({
  project,
  projects,
  isAdmin,
  onClose,
  onSelectProject,
  onEditProject,
}: VideoLightboxModalProps) {
  const currentIndex = project ? projects.findIndex((p) => p.id === project.id) : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < projects.length - 1;

  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onSelectProject(projects[currentIndex - 1]);
      if (e.key === 'ArrowRight' && hasNext) onSelectProject(projects[currentIndex + 1]);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, currentIndex, hasPrev, hasNext, onClose, onSelectProject, projects]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e0c14]/90 p-4 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-[980px] flex-col items-center"
          >
            {/* Top Bar */}
            <div className="mb-3 flex w-full items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-white">
                <span className="rounded-full bg-[#6d28d9] px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase">
                  {project.category}
                </span>
                <span className="text-sm font-semibold sm:text-base">{project.title}</span>
              </div>

              <div className="flex items-center gap-2">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onEditProject(project)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit in Studio</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-white px-3.5 py-1.5 text-xs font-bold text-[#0e0c14] transition-transform hover:scale-105"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Close</span>
                </button>
              </div>
            </div>

            {/* Video Stage */}
            <div
              className={`relative overflow-hidden rounded-2xl border border-white/15 bg-black shadow-[0_24px_70px_rgba(0,0,0,0.75)] ${
                project.aspectRatio === '9:16'
                  ? 'aspect-[9/16] max-h-[74vh] w-auto'
                  : 'aspect-video max-h-[74vh] w-full'
              }`}
            >
              <video
                key={project.videoUrl}
                src={project.videoUrl}
                poster={project.thumbnailUrl}
                controls
                autoPlay
                playsInline
                preload="metadata"
                className="h-full w-full object-contain"
              />
            </div>

            {/* Footer details + Prev/Next */}
            <div className="mt-4 flex w-full items-center justify-between gap-4 text-white/80">
              <p className="max-w-[65ch] text-xs leading-relaxed sm:text-sm">
                {project.description || 'Edited with focus on pacing, story flow, and viewer retention.'}
              </p>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled={!hasPrev}
                  onClick={() => hasPrev && onSelectProject(projects[currentIndex - 1])}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35"
                  aria-label="Previous project"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={!hasNext}
                  onClick={() => hasNext && onSelectProject(projects[currentIndex + 1])}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35"
                  aria-label="Next project"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
