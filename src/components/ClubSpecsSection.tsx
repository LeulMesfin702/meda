import { getTranslations } from '../i18n/translations';
import { Language } from '../types';

interface ClubSpecsSectionProps {
  lang: Language;
}

export function ClubSpecsSection({ lang }: ClubSpecsSectionProps) {
  const t = getTranslations(lang);

  return (
    <section id="specs" className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14 border-t border-[#DCE2DE]">
      <div className="max-w-xl mb-10 space-y-2">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#111815]">
          {t.specs.title}
        </h2>
        <p className="text-sm text-[#526058] leading-relaxed">{t.specs.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {t.specs.cards.map((item) => (
          <div key={item.index} className="pt-5 border-t border-[#DCE2DE] space-y-2.5">
            <h3 className="font-display text-lg font-semibold text-[#111815]">
              <span className="font-mono text-sm text-[#15803D] mr-2">{item.index}</span>
              {item.title}
            </h3>
            <p className="text-sm text-[#526058] leading-relaxed">{item.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
