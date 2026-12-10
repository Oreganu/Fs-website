import { Instagram } from 'lucide-react';
import type { TranslationBundle } from '../data/translations';
import type { Language } from '../types/club';
import { normalizeInstagramLink } from '../utils/clubLogic';

interface FooterProps {
  t: TranslationBundle['footer'];
  nav: TranslationBundle['nav'];
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  instagramUrl?: string;
  onOpenBoard: () => void;
}

export function Footer({
  t,
  nav,
  language,
  onChangeLanguage,
  instagramUrl,
  onOpenBoard,
}: FooterProps) {
  const instagram = normalizeInstagramLink(instagramUrl ?? '');

  return (
    <footer className="bg-[#1A1816] dark:bg-[#0D0C0A] text-[#FAF8F5] border-t border-[#E4DDD3]/20 dark:border-[#332D27]">
      <div className="max-w-7xl mx-auto px-6 py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          <div className="space-y-2 max-w-md">
            <p className="font-serif text-2xl font-semibold tracking-tight">
              FA Fra Filip Grabovac
            </p>
            <p className="text-sm text-[#FAF8F5]/75">{t.tagline}</p>
            <p className="text-xs text-[#FAF8F5]/55">{t.heritageNote}</p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#FAF8F5]/80"
          >
            <a href="#about" className="hover:text-white transition-colors">
              {nav.about}
            </a>
            <a href="#groups" className="hover:text-white transition-colors">
              {nav.groups}
            </a>
            <a href="#tambura" className="hover:text-white transition-colors">
              {nav.tambura}
            </a>
            <a href="#events" className="hover:text-white transition-colors">
              {nav.events}
            </a>
            <a href="#gallery" className="hover:text-white transition-colors">
              {nav.gallery}
            </a>
            <a href="#contact" className="hover:text-white transition-colors">
              {nav.contact}
            </a>
            {instagram.url && (
              <a
                href={instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Instagram className="w-3.5 h-3.5 text-[#B48327]" aria-hidden="true" />
                <span>Instagram</span>
              </a>
            )}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#FAF8F5]/60">
          <p onDoubleClick={onOpenBoard}>{t.rights}</p>

          <div className="flex items-center gap-2">
            {(['de', 'hr', 'en'] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onChangeLanguage(lang)}
                className={`uppercase font-semibold cursor-pointer ${
                  language === lang ? 'text-white underline underline-offset-4' : 'hover:text-white'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
