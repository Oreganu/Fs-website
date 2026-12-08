import { useState } from 'react';
import { Music, ArrowRight } from 'lucide-react';
import { TAMBURA_IMAGE } from '../data/defaultContent';
import type { TranslationBundle } from '../data/translations';

interface TamburaSectionProps {
  t: TranslationBundle['tambura'];
  onJoinTambura: () => void;
}

export function TamburaSection({ t, onJoinTambura }: TamburaSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="tambura" className="py-16 sm:py-20 bg-[#F1EDE6]/60 border-y border-[#E4DDD3]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B24]">
                {t.sectionKicker}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816] [text-wrap:balance]">
                {t.title}
              </h2>
              <p className="text-base sm:text-lg font-medium text-[#1A1816]/85">
                {t.subtitle}
              </p>
              <p className="text-[15px] text-[#5C554E] leading-relaxed">{t.description}</p>
            </div>

            <div className="p-5 bg-white border border-[#E4DDD3] rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9E1B24]">
                <Music className="w-4 h-4" aria-hidden="true" />
                <span>{t.scheduleTitle}</span>
              </div>
              <p className="text-sm font-medium text-[#1A1816] tabular-nums">{t.scheduleDetail}</p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5C554E]">
                {t.instrumentsTitle}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {t.instruments.map((inst) => (
                  <div
                    key={inst.name}
                    className="p-4 bg-white border border-[#E4DDD3] rounded-xl space-y-1"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-lg font-semibold text-[#1A1816]">
                        {inst.name}
                      </h3>
                      <span className="text-xs text-[#9E1B24] font-medium">{inst.role}</span>
                    </div>
                    <p className="text-xs text-[#5C554E] leading-relaxed">{inst.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={onJoinTambura}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.joinCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] lg:min-h-[480px] rounded-xl overflow-hidden border border-[#E4DDD3] bg-[#F1EDE6]">
              {!imgError ? (
                <img
                  src={TAMBURA_IMAGE}
                  alt="Kroatische Tamburica Instrumente – Bisernica, Brač, Bugarija und Berda"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover lg:h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 text-center">
                  <span className="font-serif text-2xl text-[#9E1B24]">Tamburaški sastav</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
