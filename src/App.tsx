import { useCallback, useEffect, useState } from 'react';
import { CapabilitiesAndAbout } from './components/CapabilitiesAndAbout';
import { FaqAndContact } from './components/FaqAndContact';
import { HeroSection } from './components/HeroSection';
import { MediaStudioModal, type StudioTab } from './components/MediaStudioModal';
import { Navbar } from './components/Navbar';
import { PortfolioSection } from './components/PortfolioSection';
import { StudioAuthScreen } from './components/StudioAuthScreen';
import { VideoLightboxModal } from './components/VideoLightboxModal';
import type { AuthStatus, PortfolioData, ProjectItem } from './types/portfolio';
import { fetchAuthStatus, fetchPortfolio } from './utils/api';

function isStudioUrl(): boolean {
  return (
    window.location.pathname === '/studio' ||
    window.location.pathname === '/admin' ||
    window.location.hash === '#studio'
  );
}

export function App() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [auth, setAuth] = useState<AuthStatus>({ configured: true, authenticated: false });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [studioRoute, setStudioRoute] = useState<boolean>(isStudioUrl);
  const [studioOpen, setStudioOpen] = useState<boolean>(isStudioUrl);
  const [studioTab, setStudioTab] = useState<StudioTab>('projects');
  const [studioProjectId, setStudioProjectId] = useState<string | undefined>(undefined);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPortfolio(), fetchAuthStatus()])
      .then(([portfolioRes, authRes]) => {
        if (!active) return;
        setData(portfolioRes);
        setAuth(authRes);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load portfolio');
        setLoading(false);
      });

    const onPopState = () => {
      const inStudio = isStudioUrl();
      setStudioRoute(inStudio);
      setStudioOpen(inStudio);
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      active = false;
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const navigateTo = useCallback((path: '/' | '/studio') => {
    window.history.pushState({}, '', path);
    const inStudio = path === '/studio';
    setStudioRoute(inStudio);
    setStudioOpen(inStudio);
  }, []);

  const openStudio = useCallback(
    (tab: StudioTab, projectId?: string) => {
      setStudioTab(tab);
      setStudioProjectId(projectId);
      navigateTo('/studio');
    },
    [navigateTo]
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="flex items-center gap-3 text-sm font-medium text-[#484358]">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#6d28d9]" />
          <span>Loading portfolio...</span>
        </div>
      </div>
    );
  }

  if (loadError || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
        <p className="text-base font-bold text-[#0e0c14]">Could not reach local media server</p>
        <p className="mt-1.5 text-sm text-[#484358]">{loadError}</p>
      </div>
    );
  }

  // Private /studio route requires verified admin passcode session
  if (studioRoute && !auth.authenticated) {
    return (
      <StudioAuthScreen
        configured={auth.configured}
        onAuthenticated={(nextAuth) => {
          setAuth(nextAuth);
          setStudioOpen(true);
        }}
        onBackToPortfolio={() => navigateTo('/')}
      />
    );
  }

  const isAdmin = auth.authenticated;

  return (
    <div className="min-h-screen bg-white text-[#0e0c14]">
      <Navbar
        profile={data.profile}
        projectCount={data.projects.length}
        isAdmin={isAdmin}
        onOpenStudio={() => openStudio('projects')}
      />

      <main>
        <HeroSection
          profile={data.profile}
          heroMedia={data.heroMedia}
          isAdmin={isAdmin}
          onOpenHeroManager={() => openStudio('hero')}
        />

        <PortfolioSection
          projects={data.projects}
          isAdmin={isAdmin}
          lightboxOpen={Boolean(activeProject)}
          onSelectProject={(project) => setActiveProject(project)}
          onOpenStudioProjects={() => openStudio('projects')}
        />

        <CapabilitiesAndAbout profile={data.profile} />

        <FaqAndContact profile={data.profile} />
      </main>

      <VideoLightboxModal
        project={activeProject}
        projects={data.projects}
        isAdmin={isAdmin}
        onClose={() => setActiveProject(null)}
        onSelectProject={(proj) => setActiveProject(proj)}
        onEditProject={(proj) => {
          setActiveProject(null);
          openStudio('projects', proj.id);
        }}
      />

      {isAdmin && (
        <MediaStudioModal
          open={studioOpen}
          initialTab={studioTab}
          initialProjectId={studioProjectId}
          data={data}
          onClose={() => navigateTo('/')}
          onLoggedOut={() => {
            setAuth({ configured: true, authenticated: false });
            navigateTo('/');
          }}
          onDataChange={(next) => setData(next)}
        />
      )}
    </div>
  );
}

export default App;
