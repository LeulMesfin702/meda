import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookingStudio, PENDING_CHECKOUT_STORAGE_KEY } from './components/BookingStudio';
import { ClubSpecsSection } from './components/ClubSpecsSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MyBookingsView } from './components/MyBookingsView';
import { WeeklyScheduleMatrix } from './components/WeeklyScheduleMatrix';
import {
  formatBirr,
  getTodayISO,
  MONTHLY_PASS_RATE_BIRR,
  SINGLE_PITCH,
  TWO_HOUR_RATE_BIRR,
  TWO_HOUR_SLOTS,
} from './data/pitches';
import { getTranslations } from './i18n/translations';
import { auth, googleProvider } from './lib/firebase';
import {
  createPitchBooking,
  fetchUserBookings,
  SlotConflictError,
  subscribeToUpcomingLocks,
} from './services/bookingService';
import { verifyGatewayPayment } from './services/paymentService';
import { BookingRecord, Language, PendingCheckoutState, SlotLock } from './types';

const LANGUAGE_STORAGE_KEY = 'touchline_lang';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      return localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'am' ? 'am' : 'en';
    } catch {
      return 'en';
    }
  });

  const t = useMemo(() => getTranslations(lang), [lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // Ignore storage quota errors
    }
  }, [lang]);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authNotice, setAuthNotice] = useState('');

  const [activeView, setActiveView] = useState<'browse' | 'bookings'>('browse');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayISO());
  const [selectedHour, setSelectedHour] = useState<number | null>(18);

  const [upcomingLocks, setUpcomingLocks] = useState<SlotLock[]>([]);
  const [loadingLocks, setLoadingLocks] = useState<boolean>(true);
  const [locksError, setLocksError] = useState<string>('');

  const [userBookings, setUserBookings] = useState<BookingRecord[]>([]);
  const [loadingBookings, setLoadingBookings] = useState<boolean>(false);

  const [verifiedBooking, setVerifiedBooking] = useState<BookingRecord | null>(null);
  const [verifyingPayment, setVerifyingPayment] = useState<boolean>(false);
  const [paymentNotice, setPaymentNotice] = useState<string>('');
  const verifiedRefHandled = useRef<string | null>(null);

  const todayISO = useMemo(() => getTodayISO(), []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    setLoadingLocks(true);
    setLocksError('');
    const unsubscribe = subscribeToUpcomingLocks(
      todayISO,
      (locks) => {
        setUpcomingLocks(locks);
        setLoadingLocks(false);
      },
      (msg) => {
        setLocksError(msg);
        setLoadingLocks(false);
      },
    );
    return unsubscribe;
  }, [todayISO]);

  const refreshUserBookings = useCallback(async (uid: string) => {
    setLoadingBookings(true);
    try {
      const items = await fetchUserBookings(uid);
      setUserBookings(items);
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setUserBookings([]);
      return;
    }
    refreshUserBookings(user.uid);
  }, [authReady, user, refreshUserBookings]);

  // Handle return from Chapa hosted checkout
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment_cancelled') === '1') {
      localStorage.removeItem(PENDING_CHECKOUT_STORAGE_KEY);
      window.history.replaceState({}, '', window.location.pathname);
      setPaymentNotice(t.app.paymentCancelledNotice);
      return;
    }

    const gatewayParam = params.get('payment_gateway');
    const referenceParam = params.get('tx_ref');
    if (gatewayParam !== 'chapa' || !referenceParam || !authReady) {
      return;
    }

    if (!user) {
      setPaymentNotice(t.app.signInToFinalizeNotice);
      return;
    }

    if (verifiedRefHandled.current === referenceParam) {
      return;
    }

    const rawPending = localStorage.getItem(PENDING_CHECKOUT_STORAGE_KEY);
    if (!rawPending) {
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }

    let pending: PendingCheckoutState | null = null;
    try {
      pending = JSON.parse(rawPending) as PendingCheckoutState;
    } catch {
      localStorage.removeItem(PENDING_CHECKOUT_STORAGE_KEY);
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }

    if (!pending || pending.reference !== referenceParam || pending.gateway !== 'chapa') {
      return;
    }

    verifiedRefHandled.current = referenceParam;
    setVerifyingPayment(true);
    setPaymentNotice('');

    (async () => {
      try {
        const verified = await verifyGatewayPayment(
          user,
          'chapa',
          referenceParam,
          pending.pendingToken,
        );

        const created = await createPitchBooking({
          pitch: SINGLE_PITCH,
          planType: verified.order.planType,
          date: verified.order.date,
          sessionDates: verified.order.sessionDates,
          startHour: verified.order.startHour,
          addOnLabels: verified.order.addOnLabels,
          squadSize: verified.order.squadSize,
          paymentMethod: 'chapa',
          paymentRef: verified.paymentRef,
          cardLast4: verified.cardLast4,
          promoCode: verified.order.promoCode,
          subtotalAmount: verified.order.subtotalAmount,
          discountAmount: verified.order.discountAmount,
          totalAmount: verified.order.totalAmount,
          amountPaid: verified.order.dueNowAmount,
          paymentStatus: verified.order.paymentStatus,
        });

        localStorage.removeItem(PENDING_CHECKOUT_STORAGE_KEY);
        window.history.replaceState({}, '', window.location.pathname);
        setUserBookings((prev) => [created, ...prev]);
        setVerifiedBooking(created);
        setActiveView('browse');
        requestAnimationFrame(() => {
          document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
        });
      } catch (err) {
        localStorage.removeItem(PENDING_CHECKOUT_STORAGE_KEY);
        window.history.replaceState({}, '', window.location.pathname);
        if (err instanceof SlotConflictError) {
          setPaymentNotice(err.message);
        } else {
          setPaymentNotice(
            err instanceof Error ? err.message : t.app.unableToVerifyNotice,
          );
        }
      } finally {
        setVerifyingPayment(false);
      }
    })();
  }, [authReady, user, t.app.paymentCancelledNotice, t.app.signInToFinalizeNotice, t.app.unableToVerifyNotice]);

  const handleSignIn = useCallback(async (): Promise<User | null> => {
    setAuthNotice('');
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return cred.user;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthNotice(t.app.signInPopupError);
      }
      return null;
    }
  }, [t.app.signInPopupError]);

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
    setUserBookings([]);
    if (activeView === 'bookings') {
      setActiveView('browse');
    }
  }, [activeView]);

  const handleNavigate = useCallback((view: 'browse' | 'bookings', sectionId?: string) => {
    setActiveView(view);
    if (view === 'browse' && sectionId) {
      requestAnimationFrame(() => {
        if (sectionId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    } else if (view === 'bookings') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openBlocksToday = useMemo(() => {
    const bookedToday = new Set(
      upcomingLocks.filter((l) => l.date === todayISO).map((l) => l.hour),
    );
    return Math.max(0, TWO_HOUR_SLOTS.length - bookedToday.size);
  }, [upcomingLocks, todayISO]);

  const upcomingBookingsCount = useMemo(() => {
    return userBookings.filter((b) => {
      if (b.paymentStatus === 'cancelled') return false;
      const latest =
        b.sessionDates && b.sessionDates.length > 0
          ? b.sessionDates[b.sessionDates.length - 1]
          : b.date;
      return latest >= todayISO;
    }).length;
  }, [userBookings, todayISO]);

  const handlePickSlotFromMatrix = (date: string, hour: number) => {
    setVerifiedBooking(null);
    setSelectedDate(date);
    setSelectedHour(hour);
    handleNavigate('browse', 'book');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8F7] text-[#111815]">
      <Header
        lang={lang}
        onChangeLang={setLang}
        user={user}
        authReady={authReady}
        activeView={activeView}
        bookingsCount={upcomingBookingsCount}
        onNavigate={handleNavigate}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {authNotice ? (
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 pt-4 w-full">
          <div className="p-3 rounded-lg bg-white border border-[#DCE2DE] text-xs text-[#111815] flex items-center justify-between">
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice('')}
              className="text-[#526058] hover:text-[#111815] font-medium cursor-pointer"
            >
              {t.app.dismiss}
            </button>
          </div>
        </div>
      ) : null}

      <main className="flex-1">
        {activeView === 'bookings' ? (
          <MyBookingsView
            lang={lang}
            user={user}
            authReady={authReady}
            bookings={userBookings}
            loading={loadingBookings}
            onSignIn={handleSignIn}
            onBookingCancelled={(id) =>
              setUserBookings((prev) =>
                prev.map((b) => (b.id === id ? { ...b, paymentStatus: 'cancelled' } : b)),
              )
            }
            onBackToBooking={() => handleNavigate('browse', 'book')}
          />
        ) : (
          <>
            <HeroSection
              lang={lang}
              openBlocksToday={openBlocksToday}
              onBookPitch={() => handleNavigate('browse', 'book')}
            />

            {locksError ? (
              <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
                <div className="p-3.5 rounded-lg border border-amber-300 bg-amber-50 text-xs text-amber-900">
                  {t.app.unableToRefreshSchedule}
                </div>
              </div>
            ) : null}

            <BookingStudio
              lang={lang}
              selectedDate={selectedDate}
              selectedHour={selectedHour}
              locks={upcomingLocks}
              loadingLocks={loadingLocks}
              user={user}
              verifiedBooking={verifiedBooking}
              verifyingPayment={verifyingPayment}
              externalNotice={paymentNotice}
              onClearVerifiedBooking={() => {
                setVerifiedBooking(null);
                setPaymentNotice('');
              }}
              onDateChange={setSelectedDate}
              onHourChange={setSelectedHour}
              onSignIn={handleSignIn}
              onViewBookings={() => handleNavigate('bookings')}
            />

            <WeeklyScheduleMatrix
              lang={lang}
              locks={upcomingLocks}
              loadingLocks={loadingLocks}
              selectedDate={selectedDate}
              selectedHour={selectedHour}
              onPickSlot={handlePickSlotFromMatrix}
            />

            <ClubSpecsSection lang={lang} />
          </>
        )}
      </main>

      <footer className="border-t border-[#DCE2DE] bg-white no-print">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#526058]">
          <div className="space-y-1">
            <span className="font-display text-sm font-bold text-[#111815]">{t.brandName}</span>
            <p>
              {t.app.footerTagline(
                formatBirr(TWO_HOUR_RATE_BIRR, lang),
                formatBirr(MONTHLY_PASS_RATE_BIRR, lang),
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavigate('browse', 'book')}
              className="hover:text-[#111815] transition-colors cursor-pointer"
            >
              {t.nav.bookPitch}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('browse', 'schedule')}
              className="hover:text-[#111815] transition-colors cursor-pointer"
            >
              {t.nav.weeklySchedule}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('bookings')}
              className="hover:text-[#111815] transition-colors cursor-pointer"
            >
              {t.nav.myBookings}
            </button>
            <span>{t.app.copyright(new Date().getFullYear())}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
