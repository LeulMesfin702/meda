import {
  formatBirr,
  HERO_COMPLEX_IMAGE,
  MONTHLY_PASS_RATE_BIRR,
  SINGLE_PITCH,
  TWO_HOUR_RATE_BIRR,
  TWO_HOUR_SLOTS,
} from '../data/pitches';
import { getTranslations } from '../i18n/translations';
import { Language } from '../types';
import { PitchImage } from './PitchImage';

interface HeroSectionProps {
  lang: Language;
  onBookPitch: () => void;
  openBlocksToday: number;
}

export function HeroSection({ lang, onBookPitch, openBlocksToday }: HeroSectionProps) {
  const t = getTranslations(lang);
  const twoHourText = formatBirr(TWO_HOUR_RATE_BIRR, lang);
  const monthlyText = formatBirr(MONTHLY_PASS_RATE_BIRR, lang);

  return (
    <section id="top" className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-6 pb-8">
      <div className="relative overflow-hidden rounded-2xl border border-[#DCE2DE] bg-[#111815] min-h-[420px] lg:h-[470px] flex items-end lg:items-center">
        <PitchImage
          src={HERO_COMPLEX_IMAGE}
          alt={t.studio.pitchTitle}
          pitchName={t.studio.pitchTitle}
          formatLabel={SINGLE_PITCH.dimensions}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#111815]/92 via-[#111815]/62 to-[#111815]/20 lg:bg-gradient-to-r lg:from-[#111815]/92 lg:via-[#111815]/68 lg:to-[#111815]/15"
        />

        <div className="relative z-10 w-full max-w-2xl px-7 py-10 sm:px-12 lg:py-14 space-y-5">
          <p className="font-mono text-xs tracking-wide text-white/85 tabular-nums">
            {t.hero.eyebrowPrefix} · {twoHourText} / {lang === 'am' ? '2 ሰዓት' : '2 hrs'} · {monthlyText} /{' '}
            {lang === 'am' ? 'ወር' : 'month'}
          </p>
          <h1
            className="font-display font-semibold tracking-tight text-white leading-[1.12]"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.35rem)', textWrap: 'balance' }}
          >
            {t.hero.headline}
          </h1>
          <p className="text-base text-white/85 max-w-xl leading-relaxed">
            {t.hero.subtitle(twoHourText, monthlyText)}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onBookPitch}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t.hero.cta}
            </button>
            <span className="font-mono text-xs text-white/80 tabular-nums">
              {t.hero.openBlocksToday(openBlocksToday, TWO_HOUR_SLOTS.length)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
