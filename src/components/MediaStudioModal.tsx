import { useEffect, useState, type DragEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Check,
  Film,
  GripVertical,
  Image as ImageIcon,
  Inbox,
  LogOut,
  Plus,
  Sparkles,
  Trash2,
  User,
  Wand2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  HeroMediaConfig,
  InquiryItem,
  PortfolioData,
  ProjectCategory,
  ProjectItem,
  UploadedMediaInfo,
} from '../types/portfolio';
import {
  captureProjectThumbnail,
  createProject,
  deleteProject,
  fetchInquiries,
  logoutAdmin,
  reorderProjects,
  updateHeroMedia,
  updateProfile,
  updateProject,
} from '../utils/api';
import { DropzoneUploader } from './DropzoneUploader';

export type StudioTab = 'hero' | 'projects' | 'inquiries' | 'profile';

interface MediaStudioModalProps {
  open: boolean;
  initialTab: StudioTab;
  initialProjectId?: string;
  data: PortfolioData;
  onClose: () => void;
  onLoggedOut: () => void;
  onDataChange: (next: PortfolioData) => void;
}

const CATEGORIES: ProjectCategory[] = ['Elevated Edit', 'Gaming', 'IRL', 'Challenge', 'AI Edit', 'Shorts'];

export function MediaStudioModal({
  open,
  initialTab,
  initialProjectId,
  data,
  onClose,
  onLoggedOut,
  onDataChange,
}: MediaStudioModalProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab);
  const [statusToast, setStatusToast] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Inquiries state
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  // Hero draft state
  const [heroMode, setHeroMode] = useState<HeroMediaConfig['mode']>(data.heroMedia.mode);
  const [heroMediaUrl, setHeroMediaUrl] = useState(data.heroMedia.mediaUrl);
  const [heroSourceVideoUrl, setHeroSourceVideoUrl] = useState(data.heroMedia.sourceVideoUrl || '');
  const [heroPosterUrl, setHeroPosterUrl] = useState(data.heroMedia.posterUrl || '');
  const [heroAspect, setHeroAspect] = useState<HeroMediaConfig['aspectRatio']>(
    data.heroMedia.aspectRatio
  );
  const [heroCaption, setHeroCaption] = useState(data.heroMedia.caption);
  const [heroClipStart, setHeroClipStart] = useState(data.heroMedia.clipStartSec || 0);
  const [heroClipDuration, setHeroClipDuration] = useState(data.heroMedia.clipDurationSec || 4);
  const [heroConvertGif, setHeroConvertGif] = useState(false);
  const [savingHero, setSavingHero] = useState(false);

  // Projects studio state
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialProjectId || data.projects[0]?.id || ''
  );
  const [showNewForm, setShowNewForm] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Add new project draft state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ProjectCategory>('Gaming');
  const [newDesc, setNewDesc] = useState('');
  const [newAspect, setNewAspect] = useState<'16:9' | '9:16'>('16:9');
  const [newDuration, setNewDuration] = useState('0:30');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newThumbUrl, setNewThumbUrl] = useState('');
  const [newGifUrl, setNewGifUrl] = useState('');
  const [newGenerateGif, setNewGenerateGif] = useState(true);
  const [creatingProject, setCreatingProject] = useState(false);

  // Selected project edit draft
  const selectedProject = data.projects.find((p) => p.id === selectedProjectId) || null;
  const [editTitle, setEditTitle] = useState(selectedProject?.title || '');
  const [editCategory, setEditCategory] = useState<ProjectCategory>(
    selectedProject?.category || 'Gaming'
  );
  const [editDesc, setEditDesc] = useState(selectedProject?.description || '');
  const [editAspect, setEditAspect] = useState<'16:9' | '9:16'>(
    selectedProject?.aspectRatio || '16:9'
  );
  const [editDuration, setEditDuration] = useState(selectedProject?.duration || '');
  const [editVideoUrl, setEditVideoUrl] = useState(selectedProject?.videoUrl || '');
  const [editThumbUrl, setEditThumbUrl] = useState(selectedProject?.thumbnailUrl || '');
  const [editGifUrl, setEditGifUrl] = useState(selectedProject?.previewGifUrl || '');
  const [captureTs, setCaptureTs] = useState(1);
  const [savingProject, setSavingProject] = useState(false);

  // Profile draft state
  const [brandName, setBrandName] = useState(data.profile.brandName);
  const [monogram, setMonogram] = useState(data.profile.monogram);
  const [heroHeadline, setHeroHeadline] = useState(data.profile.heroHeadline);
  const [positioning, setPositioning] = useState(data.profile.positioning);
  const [aboutHeading, setAboutHeading] = useState(data.profile.aboutHeading);
  const [portraitUrl, setPortraitUrl] = useState(data.profile.portraitUrl);
  const [email, setEmail] = useState(data.profile.email);
  const [youtubeUrl, setYoutubeUrl] = useState(data.profile.youtubeUrl);
  const [instagramUrl, setInstagramUrl] = useState(data.profile.instagramUrl);
  const [xUrl, setXUrl] = useState(data.profile.xUrl);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      if (initialProjectId) {
        setSelectedProjectId(initialProjectId);
        setShowNewForm(false);
      }
    }
  }, [open, initialTab, initialProjectId]);

  useEffect(() => {
    if (open && activeTab === 'inquiries') {
      setLoadingInquiries(true);
      fetchInquiries()
        .then(setInquiries)
        .catch((err) => setErrorMsg(err instanceof Error ? err.message : 'Unable to load inquiries'))
        .finally(() => setLoadingInquiries(false));
    }
  }, [open, activeTab]);

  useEffect(() => {
    setHeroMode(data.heroMedia.mode);
    setHeroMediaUrl(data.heroMedia.mediaUrl);
    setHeroSourceVideoUrl(data.heroMedia.sourceVideoUrl || '');
    setHeroPosterUrl(data.heroMedia.posterUrl || '');
    setHeroAspect(data.heroMedia.aspectRatio);
    setHeroCaption(data.heroMedia.caption);
    setHeroClipStart(data.heroMedia.clipStartSec || 0);
    setHeroClipDuration(data.heroMedia.clipDurationSec || 4);
    setHeroConvertGif(false);
  }, [data.heroMedia]);

  useEffect(() => {
    if (selectedProject) {
      setEditTitle(selectedProject.title);
      setEditCategory(selectedProject.category);
      setEditDesc(selectedProject.description);
      setEditAspect(selectedProject.aspectRatio);
      setEditDuration(selectedProject.duration);
      setEditVideoUrl(selectedProject.videoUrl);
      setEditThumbUrl(selectedProject.thumbnailUrl);
      setEditGifUrl(selectedProject.previewGifUrl || '');
      setConfirmDeleteId(null);
    }
  }, [selectedProject]);

  useEffect(() => {
    setBrandName(data.profile.brandName);
    setMonogram(data.profile.monogram);
    setHeroHeadline(data.profile.heroHeadline);
    setPositioning(data.profile.positioning);
    setAboutHeading(data.profile.aboutHeading);
    setPortraitUrl(data.profile.portraitUrl);
    setEmail(data.profile.email);
    setYoutubeUrl(data.profile.youtubeUrl);
    setInstagramUrl(data.profile.instagramUrl);
    setXUrl(data.profile.xUrl);
  }, [data.profile]);

  function notify(msg: string) {
    setErrorMsg('');
    setStatusToast(msg);
    window.setTimeout(() => setStatusToast(''), 3200);
  }

  async function handleLogout() {
    await logoutAdmin();
    onLoggedOut();
  }

  function handleHeroFileUploaded(info: UploadedMediaInfo) {
    if (info.kind === 'gif') {
      setHeroMode('gif');
      setHeroMediaUrl(info.url);
      setHeroConvertGif(false);
      notify('GIF uploaded — preview ready below. Click Save Hero Showcase to publish.');
    } else if (info.kind === 'video') {
      setHeroSourceVideoUrl(info.url);
      setHeroMediaUrl(info.url);
      setHeroPosterUrl(info.autoThumbnailUrl || '');
      setHeroMode('video');
      setHeroConvertGif(true);
      notify('Video uploaded — preview ready. Save as looping video or convert a slice to GIF.');
    } else {
      setErrorMsg('Please upload a video (.mp4/.mov/.webm) or animated .gif for the hero showcase.');
    }
  }

  async function saveHeroChanges() {
    setSavingHero(true);
    setErrorMsg('');
    try {
      const next = await updateHeroMedia({
        mode: heroConvertGif && heroSourceVideoUrl ? 'gif' : heroMode,
        mediaUrl: heroMediaUrl,
        sourceVideoUrl: heroSourceVideoUrl || undefined,
        posterUrl: heroPosterUrl || undefined,
        aspectRatio: heroAspect,
        caption: heroCaption,
        clipStartSec: heroClipStart,
        clipDurationSec: heroClipDuration,
        convertToGif: heroConvertGif && Boolean(heroSourceVideoUrl),
        isSample: false,
      });
      onDataChange(next);
      setHeroConvertGif(false);
      notify('Hero showcase updated and saved to disk.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update hero media');
    } finally {
      setSavingHero(false);
    }
  }

  function handleNewProjectVideo(info: UploadedMediaInfo) {
    if (info.kind === 'video') {
      setNewVideoUrl(info.url);
      setNewAspect(info.aspectRatio);
      setNewDuration(info.durationFormatted);
      if (info.aspectRatio === '9:16') setNewCategory('Shorts');
      if (info.autoThumbnailUrl) setNewThumbUrl(info.autoThumbnailUrl);
      if (!newTitle) {
        setNewTitle(info.originalName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
      }
      notify('Video uploaded with auto-probed duration & thumbnail. Review preview and save.');
    } else if (info.kind === 'gif') {
      setNewGifUrl(info.url);
      notify('Hover GIF uploaded.');
    } else {
      setNewThumbUrl(info.url);
      notify('Thumbnail uploaded.');
    }
  }

  async function handleCreateProject() {
    if (!newTitle.trim() || !newVideoUrl) {
      setErrorMsg('Upload a project video and enter a title first.');
      return;
    }
    setCreatingProject(true);
    setErrorMsg('');
    try {
      const res = await createProject({
        title: newTitle.trim(),
        category: newCategory,
        description: newDesc.trim(),
        aspectRatio: newAspect,
        duration: newDuration,
        videoUrl: newVideoUrl,
        previewGifUrl: newGifUrl || undefined,
        thumbnailUrl: newThumbUrl,
        generateHoverGif: newGenerateGif && !newGifUrl,
      });
      onDataChange(res.portfolio);
      setSelectedProjectId(res.project.id);
      setShowNewForm(false);
      setNewTitle('');
      setNewDesc('');
      setNewVideoUrl('');
      setNewThumbUrl('');
      setNewGifUrl('');
      notify('New project added to portfolio.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not create project');
    } finally {
      setCreatingProject(false);
    }
  }

  async function handleSaveProjectEdit(extra?: { generateHoverGif?: boolean }) {
    if (!selectedProject) return;
    setSavingProject(true);
    setErrorMsg('');
    try {
      const res = await updateProject(selectedProject.id, {
        title: editTitle,
        category: editCategory,
        description: editDesc,
        aspectRatio: editAspect,
        duration: editDuration,
        videoUrl: editVideoUrl,
        thumbnailUrl: editThumbUrl,
        previewGifUrl: editGifUrl,
        generateHoverGif: extra?.generateHoverGif,
        isSample: false,
      });
      onDataChange(res.portfolio);
      notify(
        extra?.generateHoverGif
          ? 'Generated 3s hover GIF preview and saved project.'
          : 'Project changes saved.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save project');
    } finally {
      setSavingProject(false);
    }
  }

  async function handleCaptureThumb() {
    if (!selectedProject) return;
    setSavingProject(true);
    setErrorMsg('');
    try {
      const res = await captureProjectThumbnail(selectedProject.id, captureTs);
      onDataChange(res.portfolio);
      setEditThumbUrl(res.project.thumbnailUrl);
      notify(`Captured frame at ${captureTs}s as new thumbnail.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Frame capture failed');
    } finally {
      setSavingProject(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      const next = await deleteProject(id);
      onDataChange(next);
      setConfirmDeleteId(null);
      setSelectedProjectId(next.projects[0]?.id || '');
      notify('Project removed.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete project');
    }
  }

  async function commitOrder(nextList: ProjectItem[]) {
    try {
      const next = await reorderProjects(nextList.map((p) => p.id));
      onDataChange(next);
      notify('Project order updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Reorder failed');
    }
  }

  function moveProject(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= data.projects.length) return;
    const copy = [...data.projects];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    void commitOrder(copy);
  }

  function handleCardDrop(targetId: string, e: DragEvent) {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) return;
    const fromIdx = data.projects.findIndex((p) => p.id === draggedId);
    const toIdx = data.projects.findIndex((p) => p.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const copy = [...data.projects];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    setDraggedId(null);
    void commitOrder(copy);
  }

  async function saveProfileChanges() {
    setSavingProfile(true);
    setErrorMsg('');
    try {
      const next = await updateProfile({
        brandName,
        monogram,
        heroHeadline,
        positioning,
        aboutHeading,
        portraitUrl,
        email,
        youtubeUrl,
        instagramUrl,
        xUrl,
      });
      onDataChange(next);
      notify('Profile & identity saved.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save profile');
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09080f]/80 p-2 backdrop-blur-md sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Private Media Studio"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-[94vh] w-full max-w-[1260px] flex-col overflow-hidden rounded-2xl border border-[#2b2540] bg-[#110f1a] text-[#f5f3ff] shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
          >
            {/* Studio Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26203a] bg-[#151221] px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6d28d9] text-white">
                  <Film className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-bold tracking-tight text-white">
                    Private Media Studio · Admin Only
                  </h2>
                  <p className="text-[11px] text-[#9b93b5]">
                    Protected behind your passcode session. Hidden from public visitors.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-lg bg-[#0d0b14] p-1">
                  {(
                    [
                      { id: 'hero', label: 'Hero GIF / Video', icon: Sparkles },
                      { id: 'projects', label: 'Project Library', icon: Film },
                      { id: 'inquiries', label: 'Inquiries', icon: Inbox },
                      { id: 'profile', label: 'Identity', icon: User },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#6d28d9] text-white'
                            : 'text-[#9b93b5] hover:text-white'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#2c2643] bg-[#191627] px-3 py-1.5 text-xs font-semibold text-[#c4bbd9] transition-colors hover:bg-rose-950/50 hover:text-rose-200"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lock</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#2c2643] bg-[#191627] text-[#c4bbd9] transition-colors hover:bg-[#242038] hover:text-white"
                  aria-label="View Public Site"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Notification Bar */}
            {(statusToast || errorMsg) && (
              <div
                className={`border-b px-5 py-2 text-xs font-medium ${
                  errorMsg
                    ? 'border-rose-500/30 bg-rose-950/50 text-rose-200'
                    : 'border-[#6d28d9]/30 bg-[#6d28d9]/15 text-[#ddd6fe]'
                }`}
              >
                {errorMsg || statusToast}
              </div>
            )}

            {/* Studio Content */}
            <div className="studio-scroll flex-1 overflow-y-auto p-5">
              {/* TAB 1: HERO GIF / VIDEO MANAGER */}
              {activeTab === 'hero' && (
                <div className="mx-auto grid max-w-[1060px] grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <div className="rounded-xl border border-[#26203a] bg-[#171324] p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-bold tracking-wide text-[#c4bbd9] uppercase">
                          Pre-Save Hero Preview (
                          {heroConvertGif && heroSourceVideoUrl
                            ? 'GIF Export'
                            : heroMode.toUpperCase()}
                          )
                        </span>
                        <span className="rounded-full bg-[#241e38] px-2.5 py-0.5 text-[11px] font-semibold text-[#c4b5fd]">
                          {heroAspect}
                        </span>
                      </div>

                      <div className="aspect-video w-full overflow-hidden rounded-xl border border-[#2e2747] bg-black">
                        {heroMode === 'gif' && !heroConvertGif ? (
                          <img
                            key={heroMediaUrl}
                            src={heroMediaUrl}
                            alt="Hero GIF preview"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <video
                            key={heroSourceVideoUrl || heroMediaUrl}
                            src={heroSourceVideoUrl || heroMediaUrl}
                            autoPlay
                            loop
                            muted
                            playsInline
                            controls
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>

                      <p className="mt-3 text-[11px] text-[#9b93b5]">
                        On the public portfolio, this plays automatically, muted, continuously
                        looped, and free of playback controls.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 lg:col-span-5">
                    <div className="space-y-4 rounded-xl border border-[#26203a] bg-[#171324] p-4">
                      <h3 className="text-sm font-bold text-white">
                        Upload or Replace Hero Video / GIF
                      </h3>

                      <DropzoneUploader
                        accept=".mp4,.mov,.webm,.m4v,.gif"
                        label="Drop video or GIF here, or click to browse"
                        hint="Supports MP4, MOV, WebM (auto-converts clip to GIF) or direct .GIF"
                        onUploaded={handleHeroFileUploaded}
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (heroSourceVideoUrl) {
                              setHeroConvertGif(true);
                              setHeroMode('gif');
                            } else {
                              setHeroMode('gif');
                            }
                          }}
                          className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                            heroMode === 'gif' || heroConvertGif
                              ? 'border-[#7c3aed] bg-[#6d28d9]/25 text-white'
                              : 'border-[#2c2643] bg-[#120f1c] text-[#9b93b5]'
                          }`}
                        >
                          Optimized Looping GIF
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (heroSourceVideoUrl) {
                              setHeroMediaUrl(heroSourceVideoUrl);
                            }
                            setHeroConvertGif(false);
                            setHeroMode('video');
                          }}
                          className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                            heroMode === 'video' && !heroConvertGif
                              ? 'border-[#7c3aed] bg-[#6d28d9]/25 text-white'
                              : 'border-[#2c2643] bg-[#120f1c] text-[#9b93b5]'
                          }`}
                        >
                          Muted Looping Video
                        </button>
                      </div>

                      {heroSourceVideoUrl && (heroMode === 'gif' || heroConvertGif) && (
                        <div className="space-y-3 rounded-lg border border-[#2f2847] bg-[#120f1c] p-3">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#c4b5fd]">
                            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>FFmpeg Clip-to-GIF Trimmer</span>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <label className="text-[11px] text-[#b4accb]">
                              Start Time (sec)
                              <input
                                type="number"
                                min={0}
                                step={0.5}
                                value={heroClipStart}
                                onChange={(e) => {
                                  setHeroClipStart(Number(e.target.value));
                                  setHeroConvertGif(true);
                                }}
                                className="mt-1 w-full rounded-md border border-[#2e2747] bg-[#191528] px-2.5 py-1.5 text-xs text-white"
                              />
                            </label>
                            <label className="text-[11px] text-[#b4accb]">
                              Loop Duration (1–8s)
                              <input
                                type="number"
                                min={1}
                                max={8}
                                step={0.5}
                                value={heroClipDuration}
                                onChange={(e) => {
                                  setHeroClipDuration(Number(e.target.value));
                                  setHeroConvertGif(true);
                                }}
                                className="mt-1 w-full rounded-md border border-[#2e2747] bg-[#191528] px-2.5 py-1.5 text-xs text-white"
                              />
                            </label>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-3">
                        <label className="text-[11px] font-medium text-[#b4accb]">
                          Aspect Ratio
                          <select
                            value={heroAspect}
                            onChange={(e) =>
                              setHeroAspect(e.target.value as HeroMediaConfig['aspectRatio'])
                            }
                            className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#120f1c] px-2.5 py-2 text-xs text-white"
                          >
                            <option value="16:9">16:9 Widescreen</option>
                            <option value="21:9">21:9 Cinema</option>
                            <option value="4:3">4:3 Classic</option>
                          </select>
                        </label>
                        <label className="text-[11px] font-medium text-[#b4accb]">
                          Overlay Micro-Caption
                          <input
                            type="text"
                            value={heroCaption}
                            onChange={(e) => setHeroCaption(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#120f1c] px-2.5 py-2 text-xs text-white"
                          />
                        </label>
                      </div>

                      <button
                        type="button"
                        disabled={savingHero}
                        onClick={saveHeroChanges}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#6d28d9] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#5b21b6] disabled:opacity-60"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {savingHero
                            ? 'Processing & Saving...'
                            : heroConvertGif && heroSourceVideoUrl
                              ? 'Convert Clip to GIF & Save Hero'
                              : 'Save Hero Showcase'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PROJECTS LIBRARY */}
              {activeTab === 'projects' && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          Portfolio Projects ({data.projects.length})
                        </h3>
                        <p className="text-[11px] text-[#9b93b5]">
                          Drag cards to reorder or click any project to inspect, swap video/GIF, or
                          change thumbnail.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowNewForm(true)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#6d28d9] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#5b21b6]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add Project</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {data.projects.map((proj, index) => {
                        const selected = !showNewForm && selectedProjectId === proj.id;
                        return (
                          <div
                            key={proj.id}
                            draggable
                            onDragStart={() => setDraggedId(proj.id)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => handleCardDrop(proj.id, e)}
                            onClick={() => {
                              setShowNewForm(false);
                              setSelectedProjectId(proj.id);
                            }}
                            className={`group cursor-pointer rounded-xl border p-2.5 transition-all ${
                              selected
                                ? 'border-[#7c3aed] bg-[#1e1930] shadow-[0_0_0_1px_rgba(124,58,237,0.5)]'
                                : 'border-[#26203a] bg-[#161322] hover:border-[#3c345c]'
                            }`}
                          >
                            <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
                              <img
                                src={proj.thumbnailUrl}
                                alt={proj.title}
                                className="h-full w-full object-cover"
                              />
                              <span className="absolute top-2 left-2 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-bold text-white">
                                {proj.category}
                              </span>
                              <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                                {proj.duration}
                              </span>
                            </div>

                            <div className="mt-2.5 flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-1.5">
                                <GripVertical
                                  className="h-3.5 w-3.5 shrink-0 text-[#6e6785]"
                                  aria-hidden="true"
                                />
                                <span className="truncate text-xs font-bold text-white">
                                  {proj.title}
                                </span>
                              </div>

                              <div
                                className="flex shrink-0 items-center gap-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  disabled={index === 0}
                                  onClick={() => moveProject(index, -1)}
                                  className="cursor-pointer rounded p-1 text-[#9b93b5] hover:bg-[#2a2440] hover:text-white disabled:opacity-30"
                                  aria-label={`Move ${proj.title} earlier`}
                                >
                                  <ArrowUp className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={index === data.projects.length - 1}
                                  onClick={() => moveProject(index, 1)}
                                  className="cursor-pointer rounded p-1 text-[#9b93b5] hover:bg-[#2a2440] hover:text-white disabled:opacity-30"
                                  aria-label={`Move ${proj.title} later`}
                                >
                                  <ArrowDown className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right: Add Form OR Asset Inspector */}
                  <div className="lg:col-span-5">
                    {showNewForm ? (
                      <div className="space-y-4 rounded-xl border border-[#2c2544] bg-[#161322] p-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold text-white">Add New Video Project</h3>
                          <button
                            type="button"
                            onClick={() => setShowNewForm(false)}
                            className="cursor-pointer text-xs text-[#9b93b5] hover:text-white"
                          >
                            Cancel
                          </button>
                        </div>

                        <DropzoneUploader
                          accept=".mp4,.mov,.webm,.m4v"
                          label="Drop project video (.mp4 / .mov / .webm)"
                          hint="Auto-detects duration, 16:9 vs 9:16 aspect ratio, and generates thumbnail"
                          onUploaded={handleNewProjectVideo}
                        />

                        {newVideoUrl && (
                          <div className="overflow-hidden rounded-lg border border-[#2f2847] bg-black">
                            <video
                              src={newVideoUrl}
                              poster={newThumbUrl}
                              controls
                              muted
                              className="aspect-video w-full object-contain"
                            />
                          </div>
                        )}

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <label className="text-[11px] text-[#b4accb] sm:col-span-2">
                            Project Title *
                            <input
                              type="text"
                              value={newTitle}
                              onChange={(e) => setNewTitle(e.target.value)}
                              placeholder="e.g. Valorant Ranked Storyline Cut"
                              className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-3 py-2 text-xs text-white"
                            />
                          </label>

                          <label className="text-[11px] text-[#b4accb]">
                            Category
                            <select
                              value={newCategory}
                              onChange={(e) => setNewCategory(e.target.value as ProjectCategory)}
                              className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-2.5 py-2 text-xs text-white"
                            >
                              {CATEGORIES.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="text-[11px] text-[#b4accb]">
                            Aspect Ratio
                            <select
                              value={newAspect}
                              onChange={(e) => setNewAspect(e.target.value as '16:9' | '9:16')}
                              className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-2.5 py-2 text-xs text-white"
                            >
                              <option value="16:9">16:9 Landscape</option>
                              <option value="9:16">9:16 Vertical Shorts</option>
                            </select>
                          </label>
                        </div>

                        <label className="block text-[11px] text-[#b4accb]">
                          Short Description
                          <textarea
                            rows={2}
                            value={newDesc}
                            onChange={(e) => setNewDesc(e.target.value)}
                            placeholder="Pacing style, retention hook, or editing breakdown..."
                            className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-3 py-2 text-xs text-white"
                          />
                        </label>

                        <DropzoneUploader
                          compact
                          accept=".jpg,.jpeg,.png,.webp"
                          label="Optional: Upload custom thumbnail"
                          hint={newThumbUrl ? 'Custom / auto thumbnail ready' : 'Auto-extracted if skipped'}
                          onUploaded={(info) => {
                            setNewThumbUrl(info.url);
                            notify('Custom thumbnail ready.');
                          }}
                        />

                        <label className="flex cursor-pointer items-center gap-2 text-xs text-[#c4bbd9]">
                          <input
                            type="checkbox"
                            checked={newGenerateGif}
                            onChange={(e) => setNewGenerateGif(e.target.checked)}
                            className="accent-[#7c3aed]"
                          />
                          <span>Auto-generate 3s hover GIF preview via FFmpeg</span>
                        </label>

                        <button
                          type="button"
                          disabled={creatingProject || !newVideoUrl || !newTitle.trim()}
                          onClick={handleCreateProject}
                          className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#6d28d9] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#5b21b6] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>{creatingProject ? 'Saving Project...' : 'Save Project to Portfolio'}</span>
                        </button>
                      </div>
                    ) : selectedProject ? (
                      <div className="space-y-4 rounded-xl border border-[#2c2544] bg-[#161322] p-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold text-white">Asset Inspector</h3>
                          {selectedProject.isSample && (
                            <span className="rounded-full bg-[#2b2442] px-2 py-0.5 text-[10px] font-semibold text-[#c4b5fd]">
                              Sample Example
                            </span>
                          )}
                        </div>

                        <div className="overflow-hidden rounded-lg border border-[#2e2747] bg-black">
                          {editVideoUrl ? (
                            <video
                              key={editVideoUrl}
                              src={editVideoUrl}
                              poster={editThumbUrl || undefined}
                              controls
                              className="aspect-video w-full object-contain"
                            />
                          ) : (
                            <div className="flex aspect-video items-center justify-center text-xs text-[#9b93b5]">
                              No video uploaded
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <label className="text-[11px] text-[#b4accb] sm:col-span-2">
                            Title
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-3 py-2 text-xs text-white"
                            />
                          </label>

                          <label className="text-[11px] text-[#b4accb]">
                            Category
                            <select
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value as ProjectCategory)}
                              className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-2.5 py-2 text-xs text-white"
                            >
                              {CATEGORIES.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="text-[11px] text-[#b4accb]">
                            Aspect Ratio
                            <select
                              value={editAspect}
                              onChange={(e) => setEditAspect(e.target.value as '16:9' | '9:16')}
                              className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-2.5 py-2 text-xs text-white"
                            >
                              <option value="16:9">16:9 Landscape</option>
                              <option value="9:16">9:16 Vertical Shorts</option>
                            </select>
                          </label>
                        </div>

                        <label className="block text-[11px] text-[#b4accb]">
                          Description
                          <textarea
                            rows={2}
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-3 py-2 text-xs text-white"
                          />
                        </label>

                        <div className="space-y-2.5 border-t border-[#26203a] pt-3">
                          <DropzoneUploader
                            compact
                            accept=".mp4,.mov,.webm,.m4v"
                            label="Replace project video"
                            hint={`Current duration: ${editDuration}`}
                            onUploaded={(info) => {
                              setEditVideoUrl(info.url);
                              setEditDuration(info.durationFormatted);
                              setEditAspect(info.aspectRatio);
                              if (info.autoThumbnailUrl) setEditThumbUrl(info.autoThumbnailUrl);
                              notify('Replacement video uploaded — click Save Changes.');
                            }}
                          />

                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <DropzoneUploader
                              compact
                              accept=".jpg,.jpeg,.png,.webp"
                              label="Replace thumbnail"
                              hint="JPG, PNG, or WebP"
                              onUploaded={(info) => {
                                setEditThumbUrl(info.url);
                                notify('New thumbnail uploaded — click Save Changes.');
                              }}
                            />

                            <DropzoneUploader
                              compact
                              accept=".gif"
                              label="Replace hover GIF"
                              hint="Animated .gif on hover"
                              onUploaded={(info) => {
                                setEditGifUrl(info.url);
                                notify('Hover GIF uploaded — click Save Changes.');
                              }}
                            />
                          </div>

                          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#28213e] bg-[#110e1b] p-2.5">
                            <input
                              type="number"
                              min={0}
                              step={0.5}
                              value={captureTs}
                              onChange={(e) => setCaptureTs(Number(e.target.value))}
                              className="w-16 rounded border border-[#2e2747] bg-[#191528] px-2 py-1 text-xs text-white"
                              aria-label="Timestamp in seconds to capture thumbnail"
                            />
                            <button
                              type="button"
                              disabled={savingProject}
                              onClick={handleCaptureThumb}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#342c50] bg-[#1c182c] px-2.5 py-1.5 text-[11px] font-semibold text-[#ddd6fe] hover:bg-[#27213d]"
                            >
                              <Camera className="h-3 w-3" aria-hidden="true" />
                              <span>Snap Thumb</span>
                            </button>

                            <button
                              type="button"
                              disabled={savingProject}
                              onClick={() => handleSaveProjectEdit({ generateHoverGif: true })}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#342c50] bg-[#1c182c] px-2.5 py-1.5 text-[11px] font-semibold text-[#ddd6fe] hover:bg-[#27213d]"
                            >
                              <ImageIcon className="h-3 w-3" aria-hidden="true" />
                              <span>Auto Hover GIF</span>
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-1">
                          {confirmDeleteId === selectedProject.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleDelete(selectedProject.id)}
                                className="cursor-pointer rounded-lg bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700"
                              >
                                Confirm Remove
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="cursor-pointer text-xs text-[#9b93b5]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(selectedProject.id)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/30 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-950/50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={savingProject}
                            onClick={() => handleSaveProjectEdit()}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#6d28d9] px-4 py-2 text-xs font-bold text-white hover:bg-[#5b21b6] disabled:opacity-60"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{savingProject ? 'Saving...' : 'Save Changes'}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-[#2c2544] p-8 text-center text-xs text-[#9b93b5]">
                        Select a project on the left or click Add Project.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: PRIVATE INQUIRIES */}
              {activeTab === 'inquiries' && (
                <div className="mx-auto max-w-[820px] space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white">Client Project Inquiries</h3>
                    <p className="text-[11px] text-[#9b93b5]">
                      Submitted through your public contact form. Only visible when authenticated in
                      Media Studio.
                    </p>
                  </div>

                  {loadingInquiries ? (
                    <p className="text-xs text-[#9b93b5]">Loading inquiries...</p>
                  ) : inquiries.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#2c2544] bg-[#161322] p-8 text-center text-xs text-[#9b93b5]">
                      No inquiries submitted yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {inquiries.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-[#26203a] bg-[#161322] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-white">{item.name}</span>
                              <span className="rounded-full bg-[#6d28d9]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#ddd6fe]">
                                {item.service}
                              </span>
                            </div>
                            <span className="text-[11px] text-[#8f87a8]">
                              {new Date(item.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-3 text-xs text-[#b4accb]">
                            <span>{item.email}</span>
                            {item.phone && <span>· {item.phone}</span>}
                          </div>
                          <p className="mt-3 text-xs leading-relaxed text-[#e9e4f5]">
                            {item.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: IDENTITY & PROFILE */}
              {activeTab === 'profile' && (
                <div className="mx-auto max-w-[780px] space-y-5 rounded-xl border border-[#26203a] bg-[#161322] p-5">
                  <h3 className="text-sm font-bold text-white">
                    Personal Branding, Portrait &amp; Contact Settings
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <label className="text-[11px] text-[#b4accb] sm:col-span-2">
                      Display / Studio Name
                      <input
                        type="text"
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-3 py-2 text-xs text-white"
                      />
                    </label>
                    <label className="text-[11px] text-[#b4accb]">
                      Monogram (2–3 chars)
                      <input
                        type="text"
                        maxLength={3}
                        value={monogram}
                        onChange={(e) => setMonogram(e.target.value.toUpperCase())}
                        className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-3 py-2 text-xs text-white"
                      />
                    </label>
                  </div>

                  <label className="block text-[11px] text-[#b4accb]">
                    Hero Headline
                    <input
                      type="text"
                      value={heroHeadline}
                      onChange={(e) => setHeroHeadline(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-3 py-2 text-xs text-white"
                    />
                  </label>

                  <label className="block text-[11px] text-[#b4accb]">
                    Positioning Statement
                    <textarea
                      rows={2}
                      value={positioning}
                      onChange={(e) => setPositioning(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-3 py-2 text-xs text-white"
                    />
                  </label>

                  <div className="grid grid-cols-1 items-center gap-4 rounded-xl border border-[#28213e] bg-[#110e1b] p-3.5 sm:grid-cols-[88px_1fr]">
                    {portraitUrl ? (
                      <img
                        src={portraitUrl}
                        alt="Portrait preview"
                        className="h-20 w-20 object-contain"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-[#1a1629] text-xs text-[#9b93b5]">
                        No photo
                      </div>
                    )}
                    <DropzoneUploader
                      compact
                      accept=".jpg,.jpeg,.png,.webp"
                      label="Upload or replace your About Me portrait"
                      hint="Square 1:1 photo works best"
                      onUploaded={(info) => {
                        setPortraitUrl(info.url);
                        notify('Portrait uploaded — click Save Identity.');
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="text-[11px] text-[#b4accb]">
                      About Heading
                      <input
                        type="text"
                        value={aboutHeading}
                        onChange={(e) => setAboutHeading(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-3 py-2 text-xs text-white"
                      />
                    </label>
                    <label className="text-[11px] text-[#b4accb]">
                      Contact Email
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-3 py-2 text-xs text-white"
                      />
                    </label>
                    <label className="text-[11px] text-[#b4accb]">
                      YouTube URL
                      <input
                        type="url"
                        value={youtubeUrl}
                        onChange={(e) => setYoutubeUrl(e.target.value)}
                        placeholder="https://youtube.com/@..."
                        className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-3 py-2 text-xs text-white"
                      />
                    </label>
                    <label className="text-[11px] text-[#b4accb]">
                      Instagram Handle or URL
                      <input
                        type="text"
                        value={instagramUrl}
                        onChange={(e) => setInstagramUrl(e.target.value)}
                        placeholder="@yourhandle or https://instagram.com/..."
                        className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-3 py-2 text-xs text-white"
                      />
                    </label>
                    <label className="text-[11px] text-[#b4accb] sm:col-span-2">
                      X (Twitter) Handle or URL
                      <input
                        type="text"
                        value={xUrl}
                        onChange={(e) => setXUrl(e.target.value)}
                        placeholder="@yourhandle or https://x.com/..."
                        className="mt-1 w-full rounded-lg border border-[#2e2747] bg-[#110e1b] px-3 py-2 text-xs text-white"
                      />
                    </label>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={savingProfile}
                      onClick={saveProfileChanges}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#6d28d9] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#5b21b6] disabled:opacity-60"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>{savingProfile ? 'Saving...' : 'Save Identity Settings'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
