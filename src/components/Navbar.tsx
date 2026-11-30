import { useState } from 'react';
import { ArrowUpRight, Film, Menu, X } from 'lucide-react';
import type { ProfileConfig } from '../types/portfolio';

interface NavbarProps {
  profile: ProfileConfig;
  projectCount: number;
  isAdmin: boolean;
  onOpenStudio: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#top' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'About', href: '#about' },
  { label: 'FAQ', href: '#faq' },
];

export function Navbar({ profile, projectCount, isAdmin, onOpenStudio }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#0e0c14]/[0.06] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1180px] items-center justify-between px-5 sm:px-8">
        {/* Brand Cutout Silhouette & Name (No Box/Border) */}
        <a
          href="#top"
          className="group flex items-center gap-2.5 text-[#0e0c14] transition-opacity hover:opacity-85"
          aria-label={`${profile.brandName} home`}
        >
          <img
            src="https://files.catbox.moe/fcue5i.png"
            alt={profile.brandName}
            className="h-10 w-10 object-contain drop-shadow-[0_3px_8px_rgba(109,40,217,0.22)] transition-transform duration-200 group-hover:scale-105"
          />
          <span className="text-sm font-bold tracking-tight text-[#171422]">
            {profile.brandName}
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#484358] transition-colors hover:text-[#0e0c14]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action Cluster */}
        <div className="flex items-center gap-2.5">
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#eae6f3] bg-[#f9f8fc] px-3 py-2 text-xs font-semibold text-[#171422] transition-all hover:border-[#d4cbe9] hover:bg-[#f3f1f8]"
            >
              <Film className="h-3.5 w-3.5 text-[#6d28d9]" aria-hidden="true" />
              <span>Media Studio</span>
              <span className="rounded-full bg-[#eae6f3] px-1.5 py-0.5 text-[10px] font-bold text-[#484358] tabular-nums">
                {projectCount}
              </span>
            </button>
          )}

          <a
            href="#contact"
            className="hidden items-center gap-1 rounded-md bg-[#6d28d9] px-4 py-2 text-sm font-semibold text-white shadow-[0_2px_10px_rgba(109,40,217,0.26)] transition-all hover:bg-[#5b21b6] active:scale-[0.98] sm:inline-flex"
          >
            <span>Let&apos;s Work</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#eae6f3] text-[#171422] transition-colors hover:bg-[#f9f8fc] md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#eae6f3] bg-white px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#484358] transition-colors hover:bg-[#f9f8fc] hover:text-[#0e0c14]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#6d28d9] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(109,40,217,0.24)]"
            >
              <span>Let&apos;s Work</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
