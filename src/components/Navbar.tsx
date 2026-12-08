import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { Language } from '../types/club';
import type { TranslationBundle } from '../data/translations';

interface NavbarProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  t: TranslationBundle['nav'];
  onJoinClick: () => void;
}

const LANGUAGES: { code: Language; label: string; aria: string }[] = [
  { code: 'de', label: 'DE', aria: 'Deutsch' },
  { code: 'hr', label: 'HR', aria: 'Hrvatski' },
  { code: 'en', label: 'EN', aria: 'English' },
];

export function Navbar({ language, onChangeLanguage, t, onJoinClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#about', label: t.about },
    { href: '#tambura', label: t.tambura },
    { href: '#events', label: t.events },
    { href: '#gallery', label: t.gallery },
    { href: '#contact', label: t.contact },
  ];

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E4DDD3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-serif text-lg sm:text-2xl font-semibold tracking-tight text-[#1A1816] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E1B24]"
        >
          FA Fra Filip Grabovac
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#5C554E]"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#9E1B24] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E1B24]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Language Switcher + Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="Language"
            className="flex items-center bg-[#F1EDE6] p-0.5 rounded-lg border border-[#E4DDD3]"
          >
            {LANGUAGES.map((item) => {
              const active = language === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeLanguage(item.code)}
                  aria-label={item.aria}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E1B24] ${
                    active
                      ? 'bg-white text-[#9E1B24] shadow-xs'
                      : 'text-[#5C554E] hover:text-[#1A1816]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onJoinClick}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E1B24]"
          >
            {t.joinCta}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.menuClose : t.menuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E4DDD3] bg-white text-[#1A1816] hover:bg-[#F1EDE6] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#FAF8F5] border-t border-[#E4DDD3] px-6 py-4 space-y-3">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="py-2.5 text-base font-medium text-[#1A1816] hover:text-[#9E1B24] border-b border-[#E4DDD3]/60 last:border-none"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onJoinClick();
            }}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] transition-colors"
          >
            {t.joinCta}
          </button>
        </div>
      )}
    </header>
  );
}
