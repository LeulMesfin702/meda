import { User } from 'firebase/auth';
import { getTranslations } from '../i18n/translations';
import { Language } from '../types';

interface HeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  user: User | null;
  authReady: boolean;
  activeView: 'browse' | 'bookings';
  bookingsCount: number;
  onNavigate: (view: 'browse' | 'bookings', sectionId?: string) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({
  lang,
  onChangeLang,
  user,
  authReady,
  activeView,
  bookingsCount,
  onNavigate,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const t = getTranslations(lang);
  const firstName = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Player';

  return (
    <header className="sticky top-0 z-30 bg-[#F7F8F7]/95 backdrop-blur-sm border-b border-[#DCE2DE] no-print">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <button
          type="button"
          onClick={() => onNavigate('browse', 'top')}
          className="font-display text-xl font-bold tracking-tight text-[#111815] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15803D]"
        >
          {t.brandName}
        </button>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#526058]"
        >
          <button
            type="button"
            onClick={() => onNavigate('browse', 'book')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#111815] underline-offset-4 ${
              activeView === 'browse' ? 'text-[#111815] hover:underline' : 'hover:underline'
            }`}
          >
            {t.nav.bookPitch}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('browse', 'schedule')}
            className="whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#111815] hover:underline underline-offset-4"
          >
            {t.nav.weeklySchedule}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('bookings')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#111815] underline-offset-4 ${
              activeView === 'bookings' ? 'text-[#15803D] underline font-semibold' : 'hover:underline'
            }`}
          >
            {user && bookingsCount > 0
              ? `${t.nav.myBookings} (${bookingsCount})`
              : t.nav.myBookings}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('browse', 'specs')}
            className="whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#111815] hover:underline underline-offset-4"
          >
            {t.nav.fieldSpecs}
          </button>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Language"
            className="inline-flex items-center border border-[#DCE2DE] rounded-lg bg-white p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-2 py-1 text-[11px] font-mono font-medium rounded-md transition-colors cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#111815] text-white'
                  : 'text-[#526058] hover:text-[#111815]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('am')}
              aria-pressed={lang === 'am'}
              className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                lang === 'am'
                  ? 'bg-[#111815] text-white'
                  : 'text-[#526058] hover:text-[#111815]'
              }`}
            >
              አማ
            </button>
          </div>

          {!authReady ? (
            <span className="px-3 py-2 text-xs font-medium text-[#526058] whitespace-nowrap shrink-0">
              {t.nav.loading}
            </span>
          ) : user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2 text-xs font-medium text-[#111815] bg-white border border-[#DCE2DE] rounded-lg hover:bg-[#EEF1EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
            >
              {firstName} · {t.nav.signOut}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 text-xs font-medium text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
            >
              {t.nav.signIn}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
