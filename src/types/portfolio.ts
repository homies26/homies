export type ProjectCategory =
  | 'Elevated Edit'
  | 'Gaming'
  | 'IRL'
  | 'Challenge'
  | 'AI Edit'
  | 'Shorts';

export interface HeroMediaConfig {
  mode: 'gif' | 'video';
  mediaUrl: string;
  sourceVideoUrl?: string;
  posterUrl?: string;
  aspectRatio: '16:9' | '21:9' | '4:3';
  caption: string;
  clipStartSec: number;
  clipDurationSec: number;
  isSample?: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  description: string;
  aspectRatio: '16:9' | '9:16';
  duration: string;
  videoUrl: string;
  previewGifUrl?: string;
  thumbnailUrl: string;
  isSample?: boolean;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ProfileConfig {
  brandName: string;
  monogram: string;
  role: string;
  heroHeadline: string;
  positioning: string;
  experienceYears: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  portraitUrl: string;
  email: string;
  instagramUrl: string;
  youtubeUrl: string;
  xUrl: string;
  turnaroundNote: string;
  specialties: string[];
  skills: string[];
  aiToolsNote: string;
  faqs: FaqItem[];
}

export interface PortfolioData {
  profile: ProfileConfig;
  heroMedia: HeroMediaConfig;
  projects: ProjectItem[];
}

export interface UploadedMediaInfo {
  url: string;
  kind: 'video' | 'gif' | 'image';
  width: number;
  height: number;
  aspectRatio: '16:9' | '9:16';
  durationSeconds: number;
  durationFormatted: string;
  autoThumbnailUrl?: string;
  originalName: string;
  sizeBytes: number;
}

export interface AuthStatus {
  configured: boolean;
  authenticated: boolean;
}

export interface InquiryItem {
  id: string;
  name: string;
  email: string;
  phone?: string;
  service: string;
  message: string;
  createdAt: string;
}
