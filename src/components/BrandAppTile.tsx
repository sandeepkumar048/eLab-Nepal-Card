import { Contact, Globe, Image, Link2, Mail, Phone, Send, Star, Utensils } from 'lucide-react';
import { PlatformPresetId } from '../types/links';

interface BrandAppTileProps {
  platform: PlatformPresetId;
  size?: 'md' | 'lg';
  className?: string;
}

/**
 * Renders vibrant, full-color rounded-square app icon tiles matching the
 * digital NFC profile card showcase style.
 */
export function BrandAppTile({ platform, size = 'lg', className = '' }: BrandAppTileProps) {
  const box =
    size === 'md'
      ? 'h-12 w-12 rounded-[14px]'
      : 'h-[62px] w-[62px] sm:h-[66px] sm:w-[66px] rounded-[18px]';
  const glyph = size === 'md' ? 'h-6 w-6' : 'h-8 w-8';

  const base = `inline-flex items-center justify-center shrink-0 shadow-[0_6px_16px_-6px_rgba(15,23,42,0.22)] ${box} ${className}`.trim();

  switch (platform) {
    case 'whatsapp':
      return (
        <span className={`${base} bg-[#25D366] text-white`} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={glyph}>
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
            <path d="M9.6 9.5c.2 1.3 1.4 3.2 3.2 4.3.7.4 1.4.6 1.8.5.4-.1.9-.6 1-.9.1-.3 0-.5-.2-.6l-1.1-.5c-.2-.1-.4-.1-.6.1l-.4.5c-.1.1-.3.2-.5.1-.7-.3-1.7-1.2-2-1.9-.1-.2 0-.4.1-.5l.4-.4c.2-.2.2-.4.1-.6l-.4-1.1c-.1-.2-.3-.3-.6-.2-.4.1-.9.5-.8 1.4Z" />
          </svg>
        </span>
      );

    case 'facebook':
      return (
        <span className={`${base} bg-[#1877F2] text-white`} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor" className={glyph}>
            <path d="M13.8 21v-7.8h2.65l.4-3.05h-3.05V8.2c0-.88.25-1.48 1.52-1.48h1.63V3.98c-.28-.04-1.25-.12-2.38-.12-2.35 0-3.95 1.43-3.95 4.06v2.23H7.96v3.05h2.66V21h3.18Z" />
          </svg>
        </span>
      );

    case 'instagram':
      return (
        <span
          className={`${base} bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285AEB_90%)] text-white`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={glyph}>
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
          </svg>
        </span>
      );

    case 'tiktok':
      return (
        <span className={`${base} bg-[#0A0A0A] text-white`} aria-hidden="true">
          <svg viewBox="0 0 24 24" className={glyph}>
            <path
              d="M16.9 6.1A4.2 4.2 0 0 1 15.8 3.3h-2.9v12.1a2.45 2.45 0 0 1-2.45 2.4 2.45 2.45 0 0 1-2.45-2.45c0-1.6 1.5-2.8 3.1-2.3V9.95c-3.3-.45-6.2 2.15-6.2 5.4 0 3.15 2.6 5.45 5.4 5.45 3 0 5.4-2.4 5.4-5.45V9.1a7 7 0 0 0 4.1 1.3V7.5s-1.7.08-2.9-1.4Z"
              fill="#25F4EE"
              transform="translate(-0.7, -0.5)"
            />
            <path
              d="M16.9 6.1A4.2 4.2 0 0 1 15.8 3.3h-2.9v12.1a2.45 2.45 0 0 1-2.45 2.4 2.45 2.45 0 0 1-2.45-2.45c0-1.6 1.5-2.8 3.1-2.3V9.95c-3.3-.45-6.2 2.15-6.2 5.4 0 3.15 2.6 5.45 5.4 5.45 3 0 5.4-2.4 5.4-5.45V9.1a7 7 0 0 0 4.1 1.3V7.5s-1.7.08-2.9-1.4Z"
              fill="#FE2C55"
              transform="translate(0.7, 0.5)"
            />
            <path
              d="M16.9 6.1A4.2 4.2 0 0 1 15.8 3.3h-2.9v12.1a2.45 2.45 0 0 1-2.45 2.4 2.45 2.45 0 0 1-2.45-2.45c0-1.6 1.5-2.8 3.1-2.3V9.95c-3.3-.45-6.2 2.15-6.2 5.4 0 3.15 2.6 5.45 5.4 5.45 3 0 5.4-2.4 5.4-5.45V9.1a7 7 0 0 0 4.1 1.3V7.5s-1.7.08-2.9-1.4Z"
              fill="#FFFFFF"
            />
          </svg>
        </span>
      );

    case 'maps-directions':
      return (
        <span className={`${base} bg-white border border-[#E2ECF5]`} aria-hidden="true">
          <svg viewBox="0 0 24 24" className={glyph}>
            <path d="M12 2.5C7.86 2.5 4.5 5.86 4.5 10c0 5.25 7.5 11.5 7.5 11.5s7.5-6.25 7.5-11.5c0-4.14-3.36-7.5-7.5-7.5Z" fill="#34A853" />
            <path d="M12 2.5C7.86 2.5 4.5 5.86 4.5 10c0 1.8.64 3.45 1.7 4.74L12 10V2.5Z" fill="#EA4335" />
            <path d="M12 2.5V10l5.8 4.74A7.46 7.46 0 0 0 19.5 10c0-4.14-3.36-7.5-7.5-7.5Z" fill="#4285F4" />
            <path d="M6.2 14.74 12 21.5l5.8-6.76L12 10l-5.8 4.74Z" fill="#FBBC05" opacity="0.92" />
            <circle cx="12" cy="9.8" r="2.9" fill="#FFFFFF" />
          </svg>
        </span>
      );

    case 'android-app':
      return (
        <span className={`${base} bg-white border border-[#E2ECF5]`} aria-hidden="true">
          <svg viewBox="0 0 24 24" className={glyph}>
            <path d="M4.2 3c-.3.3-.5.8-.5 1.4v15.2c0 .6.2 1.1.5 1.4l.1.1 8.6-8.6v-.2L4.3 2.9l-.1.1Z" fill="#00C4FF" />
            <path d="M15.8 15.2 12.9 12.3v-.2l2.9-2.9.1.1 3.5 2c1 .6 1 1.5 0 2l-3.5 2-.1-.1Z" fill="#FFB900" />
            <path d="M15.9 15.1 12.9 12.1 4.2 20.8c.4.4 1 .4 1.6 0l10.1-5.7Z" fill="#FF3A44" />
            <path d="M15.9 9.3 5.8 3.6c-.6-.4-1.2-.4-1.6 0l8.7 8.7 3-3Z" fill="#00E676" />
          </svg>
        </span>
      );

    case 'ios-app':
      return (
        <span className={`${base} bg-[#1C85E8] text-white`} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={glyph}>
            <path d="M12 4.5 5.5 18M12 4.5l6.5 13.5M4.5 15h15" />
          </svg>
        </span>
      );

    case 'website':
      return (
        <span className={`${base} bg-[#2E357D] text-white`} aria-hidden="true">
          <Globe className={glyph} strokeWidth={1.9} />
        </span>
      );

    case 'google-reviews':
      return (
        <span className={`${base} bg-[#F7A61C] text-white`} aria-hidden="true">
          <Star className={glyph} fill="currentColor" strokeWidth={1.6} />
        </span>
      );

    case 'youtube':
      return (
        <span className={`${base} bg-[#FF0000] text-white`} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor" className={glyph}>
            <path d="M21.5 7.2a2.7 2.7 0 0 0-1.9-1.9C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.5 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.6.5 7.6.5s5.9 0 7.6-.5a2.7 2.7 0 0 0 1.9-1.9c.5-1.7.5-4.8.5-4.8s0-3.1-.5-4.8ZM10 15.2V8.8l5.4 3.2-5.4 3.2Z" />
          </svg>
        </span>
      );

    case 'linkedin':
      return (
        <span className={`${base} bg-[#0A66C2] text-white`} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor" className={glyph}>
            <path d="M6.94 8.5H3.56V19.5h3.38V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.02c0-3.22-1.72-4.72-4.01-4.72-1.85 0-2.68 1.02-3.14 1.73V8.5H9.91c.04.97 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1.01 1.85 2.48V19.5h3.31v-6.48Z" />
          </svg>
        </span>
      );

    case 'x-twitter':
      return (
        <span className={`${base} bg-[#0F172A] text-white`} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </span>
      );

    case 'telegram':
      return (
        <span className={`${base} bg-[#229ED9] text-white`} aria-hidden="true">
          <Send className={glyph} strokeWidth={2} />
        </span>
      );

    case 'phone':
      return (
        <span className={`${base} bg-[#16A34A] text-white`} aria-hidden="true">
          <Phone className={glyph} strokeWidth={2} />
        </span>
      );

    case 'email':
      return (
        <span className={`${base} bg-[#EA4335] text-white`} aria-hidden="true">
          <Mail className={glyph} strokeWidth={2} />
        </span>
      );

    case 'save-contact':
      return (
        <span className={`${base} bg-[#18223C] text-white`} aria-hidden="true">
          <Contact className={glyph} strokeWidth={2} />
        </span>
      );

    case 'digital-menu':
      return (
        <span className={`${base} bg-[#F7A61C] text-[#111827]`} aria-hidden="true">
          <Utensils className={glyph} strokeWidth={2} />
        </span>
      );

    case 'photo-gallery':
      return (
        <span className={`${base} bg-[#0284C7] text-white`} aria-hidden="true">
          <Image className={glyph} strokeWidth={2} />
        </span>
      );

    case 'custom':
    default:
      return (
        <span className={`${base} bg-[#2E357D] text-white`} aria-hidden="true">
          <Link2 className={glyph} strokeWidth={2} />
        </span>
      );
  }
}
