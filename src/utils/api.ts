import type {
  AuthStatus,
  HeroMediaConfig,
  InquiryItem,
  PortfolioData,
  ProfileConfig,
  ProjectCategory,
  ProjectItem,
  UploadedMediaInfo,
} from '../types/portfolio';
import { STATIC_PORTFOLIO_DATA } from '../data/portfolioData';

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((payload as { error?: string }).error || `Request failed (${res.status})`);
  }
  return payload as T;
}

function isLocalRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

export async function fetchAuthStatus(): Promise<AuthStatus> {
  if (!isLocalRuntime()) {
    return { configured: true, authenticated: false };
  }
  try {
    const res = await fetch('/api/auth/status', { cache: 'no-store', credentials: 'include' });
    if (!res.ok) {
      return { configured: true, authenticated: false };
    }
    return parseJsonResponse<AuthStatus>(res);
  } catch {
    return { configured: true, authenticated: false };
  }
}

export async function setupAdminPasscode(passcode: string): Promise<AuthStatus> {
  const res = await fetch('/api/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ passcode }),
  });
  return parseJsonResponse<AuthStatus>(res);
}

export async function loginAdmin(passcode: string): Promise<AuthStatus> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ passcode }),
  });
  return parseJsonResponse<AuthStatus>(res);
}

export async function logoutAdmin(): Promise<void> {
  const res = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
  await parseJsonResponse<{ ok: boolean }>(res);
}

export async function fetchPortfolio(): Promise<PortfolioData> {
  if (!isLocalRuntime()) {
    return STATIC_PORTFOLIO_DATA;
  }
  try {
    const res = await fetch('/api/portfolio', { cache: 'no-store' });
    if (!res.ok) {
      return STATIC_PORTFOLIO_DATA;
    }
    return parseJsonResponse<PortfolioData>(res);
  } catch {
    return STATIC_PORTFOLIO_DATA;
  }
}

export async function fetchInquiries(): Promise<InquiryItem[]> {
  const res = await fetch('/api/inquiries', { cache: 'no-store', credentials: 'include' });
  const parsed = await parseJsonResponse<{ inquiries: InquiryItem[] }>(res);
  return parsed.inquiries;
}

export async function updateProfile(profile: Partial<ProfileConfig>): Promise<PortfolioData> {
  const res = await fetch('/api/portfolio/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(profile),
  });
  return parseJsonResponse<PortfolioData>(res);
}

export function uploadMediaFile(
  file: File,
  onProgress?: (pct: number) => void
): Promise<UploadedMediaInfo> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload');
    xhr.withCredentials = true;

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });

    xhr.addEventListener('load', () => {
      try {
        const parsed = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(parsed as UploadedMediaInfo);
        } else {
          reject(new Error(parsed.error || `Upload failed (${xhr.status})`));
        }
      } catch {
        reject(new Error(`Invalid server response (${xhr.status})`));
      }
    });

    xhr.addEventListener('error', () => reject(new Error('Network error during file upload')));
    xhr.addEventListener('abort', () => reject(new Error('Upload cancelled')));

    const formData = new FormData();
    formData.append('file', file);
    xhr.send(formData);
  });
}

export async function updateHeroMedia(
  payload: Partial<HeroMediaConfig> & { convertToGif?: boolean }
): Promise<PortfolioData> {
  const res = await fetch('/api/hero/media', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<PortfolioData>(res);
}

export async function createProject(payload: {
  title: string;
  category: ProjectCategory;
  description: string;
  aspectRatio: '16:9' | '9:16';
  duration: string;
  videoUrl: string;
  previewGifUrl?: string;
  thumbnailUrl: string;
  generateHoverGif?: boolean;
}): Promise<{ project: ProjectItem; portfolio: PortfolioData }> {
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<{ project: ProjectItem; portfolio: PortfolioData }>(res);
}

export async function updateProject(
  id: string,
  payload: Partial<ProjectItem> & { generateHoverGif?: boolean; gifStartSec?: number }
): Promise<{ project: ProjectItem; portfolio: PortfolioData }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<{ project: ProjectItem; portfolio: PortfolioData }>(res);
}

export async function captureProjectThumbnail(
  id: string,
  timestampSec: number
): Promise<{ project: ProjectItem; portfolio: PortfolioData }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}/capture-thumb`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ timestampSec }),
  });
  return parseJsonResponse<{ project: ProjectItem; portfolio: PortfolioData }>(res);
}

export async function reorderProjects(orderedIds: string[]): Promise<PortfolioData> {
  const res = await fetch('/api/projects/reorder', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ orderedIds }),
  });
  return parseJsonResponse<PortfolioData>(res);
}

export async function deleteProject(id: string): Promise<PortfolioData> {
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  return parseJsonResponse<PortfolioData>(res);
}

export async function submitContactInquiry(payload: {
  name: string;
  email: string;
  phone?: string;
  service: string;
  message: string;
}): Promise<{ ok: boolean }> {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<{ ok: boolean }>(res);
}
