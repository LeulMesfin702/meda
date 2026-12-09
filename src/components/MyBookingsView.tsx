import { User } from 'firebase/auth';
import { X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  formatBirr,
  formatDateFriendly,
  formatTwoHourBlock,
  getTodayISO,
  MONTHLY_PASS_RATE_BIRR,
  SINGLE_PITCH,
  TWO_HOUR_RATE_BIRR,
} from '../data/pitches';
import { getTranslations } from '../i18n/translations';
import { cancelPitchBooking } from '../services/bookingService';
import { BookingRecord, Language } from '../types';
import { MatchPassReceipt } from './MatchPassReceipt';
import { PitchImage } from './PitchImage';

interface MyBookingsViewProps {
  lang: Language;
  user: User | null;
  authReady: boolean;
  bookings: BookingRecord[];
  loading: boolean;
  onSignIn: () => void;
  onBookingCancelled: (bookingId: string) => void;
  onBackToBooking: () => void;
}

type BookingTab = 'upcoming' | 'past' | 'cancelled' | 'all';

export function MyBookingsView({
  lang,
  user,
  authReady,
  bookings,
  loading,
  onSignIn,
  onBookingCancelled,
  onBackToBooking,
}: MyBookingsViewProps) {
  const t = getTranslations(lang);
  const [tab, setTab] = useState<BookingTab>('upcoming');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<BookingRecord | null>(null);
  const [actionError, setActionError] = useState<string>('');

  const todayISO = getTodayISO();

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (tab === 'all') return true;
      if (tab === 'cancelled') return b.paymentStatus === 'cancelled';
      if (b.paymentStatus === 'cancelled') return false;
      const latestDate =
        b.sessionDates && b.sessionDates.length > 0
          ? b.sessionDates[b.sessionDates.length - 1]
          : b.date;
      if (tab === 'upcoming') return latestDate >= todayISO;
      return latestDate < todayISO;
    });
  }, [bookings, tab, todayISO]);

  const handleConfirmCancel = async (booking: BookingRecord) => {
    setActionError('');
    setCancellingId(booking.id);
    try {
      await cancelPitchBooking(booking);
      onBookingCancelled(booking.id);
      setConfirmCancelId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to cancel reservation.');
    } finally {
      setCancellingId(null);
    }
  };

  if (!authReady) {
    return (
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14">
        <div className="bg-white border border-[#DCE2DE] rounded-xl p-10 text-center text-sm text-[#526058]">
          {t.bookingsView.checkingSession}
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14">
        <div className="max-w-lg mx-auto bg-white border border-[#DCE2DE] rounded-2xl p-8 text-center space-y-5">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#111815]">
            {t.bookingsView.signInGateTitle}
          </h1>
          <p className="text-sm text-[#526058] leading-relaxed">{t.bookingsView.signInGateDesc}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onSignIn}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.bookingsView.signInWithGoogle}
            </button>
            <button
              type="button"
              onClick={onBackToBooking}
              className="px-5 py-2.5 text-sm font-medium text-[#111815] bg-[#EEF1EF] rounded-lg hover:bg-[#DCE2DE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.bookingsView.backToBooking}
            </button>
          </div>
        </div>
      </section>
    );
  }

  const tabOptions: Array<[BookingTab, string]> = [
    ['upcoming', t.bookingsView.tabs.upcoming],
    ['past', t.bookingsView.tabs.past],
    ['cancelled', t.bookingsView.tabs.cancelled],
    ['all', t.bookingsView.tabs.all],
  ];

  const activeTabLabel = tabOptions.find(([k]) => k === tab)?.[1] || '';

  return (
    <section className="max-w-[1280px] mx-auto px-6 lg:px-10 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCE2DE] pb-6">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#111815]">
            {t.bookingsView.title}
          </h1>
          <p className="text-sm text-[#526058]">
            {t.bookingsView.signedInAs}{' '}
            <span className="font-medium text-[#111815]">{user.email}</span>
          </p>
        </div>

        <div className="inline-flex p-1 bg-[#EEF1EF] rounded-lg gap-1 self-start">
          {tabOptions.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === key
                  ? 'bg-white text-[#111815] shadow-xs'
                  : 'text-[#526058] hover:text-[#111815]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {actionError ? (
        <div className="p-3.5 rounded-lg border border-red-300 bg-red-50 text-xs text-red-900 font-medium">
          {actionError}
        </div>
      ) : null}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 rounded-xl bg-white border border-[#DCE2DE] animate-pulse" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white border border-[#DCE2DE] rounded-xl p-10 text-center space-y-4">
          <p className="font-display text-lg font-semibold text-[#111815]">
            {t.bookingsView.emptyTitle(activeTabLabel, tab === 'all')}
          </p>
          <p className="text-sm text-[#526058]">
            {t.bookingsView.emptyDesc(
              formatBirr(TWO_HOUR_RATE_BIRR, lang),
              formatBirr(MONTHLY_PASS_RATE_BIRR, lang),
            )}
          </p>
          <button
            type="button"
            onClick={onBackToBooking}
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.bookingsView.bookKickOffSlot}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredBookings.map((booking) => {
            const perPlayer = booking.totalAmount / Math.max(1, booking.squadSize);
            const isCancelled = booking.paymentStatus === 'cancelled';
            const isMonthly = booking.planType === 'monthly_pass';
            const latestDate =
              booking.sessionDates && booking.sessionDates.length > 0
                ? booking.sessionDates[booking.sessionDates.length - 1]
                : booking.date;
            const canCancel = !isCancelled && latestDate >= todayISO;

            const statusText =
              booking.paymentStatus === 'paid'
                ? t.bookingsView.statusPaid
                : booking.paymentStatus === 'deposit_paid'
                  ? t.bookingsView.statusDeposit
                  : t.bookingsView.statusCancelled;

            return (
              <article
                key={booking.id}
                className="bg-white border border-[#DCE2DE] rounded-xl p-5 flex flex-col sm:flex-row gap-5"
              >
                <div className="w-full sm:w-36 aspect-[4/3] sm:aspect-square rounded-lg overflow-hidden bg-[#EEF1EF] shrink-0">
                  <PitchImage
                    src={SINGLE_PITCH.imageUrl}
                    alt={t.studio.pitchTitle}
                    pitchName={t.studio.pitchTitle}
                    formatLabel={booking.pitchFormat}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between gap-4 min-w-0">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#111815]">
                        {booking.bookingCode}
                      </span>
                      <span
                        className={`font-medium ${
                          isCancelled ? 'text-[#526058]' : 'text-[#15803D]'
                        }`}
                      >
                        {statusText}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-semibold text-[#111815] truncate">
                      {isMonthly ? t.bookingsView.titleMonthly : t.bookingsView.titleSingle}
                    </h3>

                    <p className="font-mono text-xs text-[#111815] tabular-nums">
                      {isMonthly
                        ? `${booking.sessionDates.map((d) => formatDateFriendly(d, lang)).join(', ')} · ${formatTwoHourBlock(booking.startHour)}`
                        : `${formatDateFriendly(booking.date, lang)} · ${formatTwoHourBlock(booking.startHour)}`}
                    </p>

                    <p className="text-xs text-[#526058] font-mono tabular-nums">
                      {t.bookingsView.totalLine(
                        formatBirr(booking.totalAmount, lang),
                        formatBirr(perPlayer, lang),
                        booking.squadSize,
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#DCE2DE]">
                    <button
                      type="button"
                      onClick={() => setActiveReceipt(booking)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t.bookingsView.viewMatchPass}
                    </button>

                    {canCancel ? (
                      confirmCancelId === booking.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={cancellingId === booking.id}
                            onClick={() => handleConfirmCancel(booking)}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-red-700 rounded-lg hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {cancellingId === booking.id
                              ? t.bookingsView.releasing
                              : t.bookingsView.confirmCancel}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="px-2.5 py-1.5 text-xs text-[#526058] hover:text-[#111815] cursor-pointer"
                          >
                            {t.bookingsView.keep}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(booking.id)}
                          className="px-3 py-1.5 text-xs font-medium text-[#526058] hover:text-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {t.bookingsView.cancelSlot}
                        </button>
                      )
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activeReceipt ? (
        <div
          className="fixed inset-0 z-50 bg-[#111815]/60 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={t.bookingsView.digitalMatchPass}
        >
          <div className="bg-white w-full max-w-2xl rounded-2xl border border-[#DCE2DE] shadow-2xl p-6 sm:p-8 space-y-5 my-auto">
            <div className="flex items-center justify-between border-b border-[#DCE2DE] pb-4 no-print">
              <h2 className="font-display text-lg font-semibold text-[#111815]">
                {t.bookingsView.digitalMatchPass}
              </h2>
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
                aria-label={t.bookingsView.closeMatchPass}
                className="p-1.5 rounded-lg text-[#526058] hover:text-[#111815] hover:bg-[#EEF1EF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <MatchPassReceipt
              lang={lang}
              booking={activeReceipt}
              onClose={() => setActiveReceipt(null)}
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
