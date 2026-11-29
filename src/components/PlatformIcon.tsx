import React from 'react';
import { Globe } from 'lucide-react';
import { PlatformFilter, PlatformType } from '../types.ts';

export const PLATFORM_META: Record<
  PlatformType,
  {
    label: string;
    placeholder: string;
    accentText: string;
    accentBorder: string;
    accentBg: string;
  }
> = {
  tiktok: {
    label: 'TikTok',
    placeholder: 'Paste TikTok link (e.g. tiktok.com/@user/video/... or vt.tiktok.com/...)',
    accentText: 'text-cyan-600 dark:text-cyan-400',
    accentBorder: 'border-cyan-500/40',
    accentBg: 'bg-cyan-500/10',
  },
  youtube: {
    label: 'YouTube',
    placeholder: 'Paste YouTube link (e.g. youtube.com/watch?v=..., youtu.be/..., or /shorts/...)',
    accentText: 'text-rose-600 dark:text-rose-400',
    accentBorder: 'border-rose-500/40',
    accentBg: 'bg-rose-500/10',
  },
  instagram: {
    label: 'Instagram',
    placeholder: 'Paste Instagram Reel or Video link (e.g. instagram.com/reel/...)',
    accentText: 'text-pink-600 dark:text-pink-400',
    accentBorder: 'border-pink-500/40',
    accentBg: 'bg-pink-500/10',
  },
  facebook: {
    label: 'Facebook',
    placeholder: 'Paste Facebook Video or Reel link (e.g. facebook.com/watch/?v=... or fb.watch/...)',
    accentText: 'text-blue-600 dark:text-blue-400',
    accentBorder: 'border-blue-500/40',
    accentBg: 'bg-blue-500/10',
  },
};

interface PlatformIconProps {
  platform: PlatformFilter;
  className?: string;
}

export const PlatformIcon: React.FC<PlatformIconProps> = ({ platform, className = 'w-4 h-4' }) => {
  if (platform === 'tiktok') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.32a6.34 6.34 0 0 0-.86-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.75a8.16 8.16 0 0 0 4.77 1.52V6.82a4.85 4.85 0 0 1-1-.13z" />
      </svg>
    );
  }

  if (platform === 'youtube') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.52 3.5 12 3.5 12 3.5s-7.52 0-9.38.56A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.86.56 9.38.56 9.38.56s7.52 0 9.38-.56a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" />
      </svg>
    );
  }

  if (platform === 'instagram') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    );
  }

  if (platform === 'facebook') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.51 1.49-3.9 3.78-3.9 1.1 0 2.24.2 2.24.2v2.47H15.2c-1.24 0-1.63.77-1.63 1.56v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
      </svg>
    );
  }

  return <Globe className={className} aria-hidden="true" />;
};
