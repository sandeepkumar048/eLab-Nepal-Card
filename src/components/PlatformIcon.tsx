import {
  Contact,
  Globe,
  Image,
  Link2,
  Mail,
  MapPin,
  Phone,
  Send,
  Star,
  Utensils,
} from 'lucide-react';
import { PlatformPresetId } from '../types/links';

interface PlatformIconProps {
  platform: PlatformPresetId;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function PlatformIcon({ platform, size = 'md', className = '' }: PlatformIconProps) {
  const boxSize =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-10 w-10 rounded-[10px]';
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-5 w-5' : 'h-[18px] w-[18px]';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-[#EAF3FC] text-[#2E357D] ${boxSize} ${className}`}
      aria-hidden="true"
    >
      {renderGlyph(platform, iconSize)}
    </span>
  );
}

function renderGlyph(platform: PlatformPresetId, cls: string) {
  switch (platform) {
    case 'phone':
      return <Phone className={cls} strokeWidth={2} />;
    case 'email':
      return <Mail className={cls} strokeWidth={2} />;
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cls}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
          <path d="M9.5 9.5c.2 1.3 1.4 3.2 3.2 4.3.7.4 1.4.6 1.8.5.4-.1.9-.6 1-.9.1-.3 0-.5-.2-.6l-1.1-.5c-.2-.1-.4-.1-.6.1l-.4.5c-.1.1-.3.2-.5.1-.7-.3-1.7-1.2-2-1.9-.1-.2 0-.4.1-.5l.4-.4c.2-.2.2-.4.1-.6l-.4-1.1c-.1-.2-.3-.3-.6-.2-.4.1-.9.5-.8 1.4Z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M13.5 21v-7.5h2.55l.38-2.95H13.5V8.67c0-.85.24-1.44 1.46-1.44h1.56V4.59c-.27-.04-1.2-.12-2.28-.12-2.26 0-3.8 1.38-3.8 3.91v2.17H7.88v2.95h2.56V21h3.06Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cls}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
        </svg>
      );
    case 'google-reviews':
      return <Star className={cls} fill="currentColor" strokeWidth={1.6} />;
    case 'maps-directions':
      return <MapPin className={cls} strokeWidth={2} />;
    case 'digital-menu':
      return <Utensils className={cls} strokeWidth={2} />;
    case 'website':
      return <Globe className={cls} strokeWidth={2} />;
    case 'photo-gallery':
      return <Image className={cls} strokeWidth={2} />;
    case 'save-contact':
      return <Contact className={cls} strokeWidth={2} />;
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cls}>
          <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
          <polygon points="10 9.5 15.5 12 10 14.5 10 9.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M6.94 8.5H3.56V19.5h3.38V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.02c0-3.22-1.72-4.72-4.01-4.72-1.85 0-2.68 1.02-3.14 1.73V8.5H9.91c.04.97 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1.01 1.85 2.48V19.5h3.31v-6.48Z" />
        </svg>
      );
    case 'x-twitter':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={cls}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'android-app':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cls}>
          <polygon points="5 3.5 19.5 12 5 20.5 5 3.5" />
          <path d="M5 4l10.5 10.5M5 20l10.5-10.5" />
        </svg>
      );
    case 'ios-app':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cls}>
          <path d="M12 4.5 5.5 17.5M12 4.5l6.5 13M4.5 15h15" />
        </svg>
      );
    case 'telegram':
      return <Send className={cls} strokeWidth={2} />;
    case 'custom':
    default:
      return <Link2 className={cls} strokeWidth={2} />;
  }
}
