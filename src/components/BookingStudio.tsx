import { User } from 'firebase/auth';
import { ArrowLeft, Check, ExternalLink, Smartphone } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  formatBirr,
  formatDateFriendly,
  formatTwoHourBlock,
  getMonthlySessionDates,
  getSlotPeriodLabel,
  getUpcomingDates,
  MATCH_ADDONS,
  MONTHLY_PASS_RATE_BIRR,
  PROMO_CODES,
  SINGLE_PITCH,
  TWO_HOUR_RATE_BIRR,
  TWO_HOUR_SLOTS,
} from '../data/pitches';
import { getTranslations } from '../i18n/translations';
import { fetchPaymentStatus, initializeGatewayPayment } from '../services/paymentService';
import {
  BookingRecord,
  Language,
  PaymentGatewayStatus,
  PaymentOption,
  PendingCheckoutState,
  PlanType,
  SlotLock,
} from '../types';
import { MatchPassReceipt } from './MatchPassReceipt';
import { PitchImage } from './PitchImage';

export const PENDING_CHECKOUT_STORAGE_KEY = 'touchline_pending_checkout';

interface BookingStudioProps {
  lang: Language;
  selectedDate: string;
  selectedHour: number | null;
  locks: SlotLock[];
  loadingLocks: boolean;
  user: User | null;
  verifiedBooking: BookingRecord | null;
  verifyingPayment: boolean;
  externalNotice: string;
  onClearVerifiedBooking: () => void;
  onDateChange: (date: string) => void;
  onHourChange: (hour: number | null) => void;
  onSignIn: () => Promise<User | null>;
  onViewBookings: () => void;
}

type StudioStep = 'configure' | 'payment' | 'receipt';

export function BookingStudio({
  lang,
  selectedDate,
  selectedHour,
  locks,
  loadingLocks,
  user,
  verifiedBooking,
  verifyingPayment,
  externalNotice,
  onClearVerifiedBooking,
  onDateChange,
  onHourChange,
  onSignIn,
  onViewBookings,
}: BookingStudioProps) {
  const t = getTranslations(lang);
  const upcomingDates = useMemo(() => getUpcomingDates(7, lang), [lang]);
  const [activePhotoIndex, setActivePhotoIndex] = useState<0 | 1>(0);
  const [step, setStep] = useState<StudioStep>('configure');
  const [planType, setPlanType] = useState<PlanType>('single_2hr');
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [squadSize, setSquadSize] = useState<number>(SINGLE_PITCH.recommendedPlayers);

  // Real Chapa gateway state
  const [gatewayStatus, setGatewayStatus] = useState<PaymentGatewayStatus>({
    chapaConfigured: false,
  });
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('full');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoFeedback, setPromoFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isInitializing, setIsInitializing] = useState(false);
  const [readyCheckoutUrl, setReadyCheckoutUrl] = useState<string | null>(null);

  useEffect(() => {
    fetchPaymentStatus().then((status) => {
      setGatewayStatus(status);
    });
  }, []);

  useEffect(() => {
    if (verifiedBooking) {
      setStep('receipt');
    }
  }, [verifiedBooking]);

  const lockMap = useMemo(() => {
    const map = new Map<string, Set<number>>();
    for (const lock of locks) {
      if (!map.has(lock.date)) map.set(lock.date, new Set());
      map.get(lock.date)!.add(lock.hour);
    }
    return map;
  }, [locks]);

  const targetSessionDates = useMemo(() => {
    if (planType === 'monthly_pass') {
      return getMonthlySessionDates(selectedDate);
    }
    return [selectedDate];
  }, [planType, selectedDate]);

  const getSlotAvailability = (hour: number): { available: boolean; conflictCount: number } => {
    let conflictCount = 0;
    for (const d of targetSessionDates) {
      if (lockMap.get(d)?.has(hour)) {
        conflictCount += 1;
      }
    }
    return { available: conflictCount === 0, conflictCount };
  };

  useEffect(() => {
    if (step !== 'configure') return;
    if (selectedHour !== null && getSlotAvailability(selectedHour).available) return;
    const firstOpen = TWO_HOUR_SLOTS.find((h) => getSlotAvailability(h).available);
    onHourChange(firstOpen ?? null);
  }, [planType, selectedDate, locks, step]);

  const activeAddOns = useMemo(
    () => MATCH_ADDONS.filter((a) => selectedAddOnIds.includes(a.id)),
    [selectedAddOnIds],
  );

  const baseFieldFee =
    planType === 'monthly_pass' ? MONTHLY_PASS_RATE_BIRR : TWO_HOUR_RATE_BIRR;
  const addOnsTotal = useMemo(
    () => activeAddOns.reduce((sum, item) => sum + item.price, 0),
    [activeAddOns],
  );
  const subtotalAmount = baseFieldFee + addOnsTotal;

  const discountAmount = useMemo(() => {
    if (!appliedPromo || !PROMO_CODES[appliedPromo]) return 0;
    const rule = PROMO_CODES[appliedPromo];
    if (rule.type === 'percent') {
      return Number(((subtotalAmount * rule.value) / 100).toFixed(2));
    }
    return Math.min(subtotalAmount, rule.value);
  }, [appliedPromo, subtotalAmount]);

  const totalAmount = Math.max(100, Number((subtotalAmount - discountAmount).toFixed(2)));
  const dueNowAmount =
    paymentOption === 'deposit_25' ? Number((totalAmount * 0.25).toFixed(2)) : totalAmount;
  const perPlayerShare = totalAmount / Math.max(1, squadSize);

  const toggleAddOn = (id: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedPromo('');
      setPromoFeedback('');
      return;
    }
    const rule = PROMO_CODES[code];
    if (rule) {
      setAppliedPromo(code);
      setPromoFeedback(t.studio.promoApplied(lang === 'am' ? rule.labelAm : rule.label));
    } else {
      setAppliedPromo('');
      setPromoFeedback(t.studio.promoInvalid);
    }
  };

  const handleProceedToChapa = async () => {
    setErrorMsg('');
    if (selectedHour === null || !getSlotAvailability(selectedHour).available) {
      setErrorMsg(t.studio.slotUnavailableError);
      setStep('configure');
      return;
    }

    setIsInitializing(true);
    try {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await onSignIn();
        if (!activeUser) {
          setIsInitializing(false);
          return;
        }
      }

      const initRes = await initializeGatewayPayment(activeUser, {
        gateway: 'chapa',
        planType,
        date: selectedDate,
        sessionDates: targetSessionDates,
        startHour: selectedHour,
        addOnIds: selectedAddOnIds,
        squadSize,
        promoCode: appliedPromo,
        paymentOption,
        phoneNumber: phoneNumber.trim() || undefined,
      });

      const pending: PendingCheckoutState = {
        gateway: 'chapa',
        reference: initRes.reference,
        pendingToken: initRes.pendingToken,
      };
      localStorage.setItem(PENDING_CHECKOUT_STORAGE_KEY, JSON.stringify(pending));
      setReadyCheckoutUrl(initRes.checkoutUrl);

      try {
        if (window.top && window.top !== window.self) {
          window.top.location.assign(initRes.checkoutUrl);
        } else {
          window.location.assign(initRes.checkoutUrl);
        }
        window.setTimeout(() => setIsInitializing(false), 800);
      } catch {
        setIsInitializing(false);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.studio.unableToStartError);
      setIsInitializing(false);
    }
  };

  const handleResetToConfigure = () => {
    onClearVerifiedBooking();
    setErrorMsg('');
    setReadyCheckoutUrl(null);
    setStep('configure');
  };

  const activeAddOnLabelsText = activeAddOns
    .map((a) => (lang === 'am' ? a.labelAm : a.label))
    .join(', ');

  return (
    <section id="book" className="max-w-[1280px] mx-auto px-6 lg:px-10 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Single Field Showcase & Specs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#DCE2DE] bg-[#EEF1EF]">
              <PitchImage
                src={
                  activePhotoIndex === 0
                    ? SINGLE_PITCH.imageUrl
                    : SINGLE_PITCH.secondaryImageUrl
                }
                alt={t.studio.pitchTitle}
                pitchName={t.studio.pitchTitle}
                formatLabel={SINGLE_PITCH.dimensions}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-xs text-[#526058] font-medium">
                {t.studio.pitchMeta} ·{' '}
                <span className="font-mono tabular-nums">{SINGLE_PITCH.dimensions}</span>
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActivePhotoIndex(0)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                    activePhotoIndex === 0
                      ? 'bg-[#111815] text-white border-[#111815]'
                      : 'bg-white text-[#526058] border-[#DCE2DE] hover:text-[#111815]'
                  }`}
                >
                  {t.studio.daylight}
                </button>
                <button
                  type="button"
                  onClick={() => setActivePhotoIndex(1)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                    activePhotoIndex === 1
                      ? 'bg-[#111815] text-white border-[#111815]'
                      : 'bg-white text-[#526058] border-[#DCE2DE] hover:text-[#111815]'
                  }`}
                >
                  {t.studio.sunset}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#111815]">
              {t.studio.pitchTitle}
            </h2>
            <p className="text-sm text-[#526058] leading-relaxed">{t.studio.pitchDescription}</p>
          </div>

          {/* Transparent Rate Summary */}
          <div className="bg-white border border-[#DCE2DE] rounded-xl p-5 space-y-3">
            <p className="text-xs font-semibold text-[#111815]">{t.studio.officialRates}</p>
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="space-y-0.5">
                <span className="text-xs text-[#526058]">{t.studio.single2HrMatch}</span>
                <p className="font-mono text-lg font-semibold text-[#111815] tabular-nums">
                  {formatBirr(TWO_HOUR_RATE_BIRR, lang)}
                </p>
                <p className="font-mono text-[11px] text-[#526058] tabular-nums">
                  {t.studio.perPlayer14v(formatBirr(TWO_HOUR_RATE_BIRR / 14, lang))}
                </p>
              </div>
              <div className="space-y-0.5 pl-4 border-l border-[#DCE2DE]">
                <span className="text-xs text-[#526058]">{t.studio.monthlySquadPass}</span>
                <p className="font-mono text-lg font-semibold text-[#15803D] tabular-nums">
                  {formatBirr(MONTHLY_PASS_RATE_BIRR, lang)}
                </p>
                <p className="font-mono text-[11px] text-[#526058] tabular-nums">
                  {t.studio.fourWeeklySessions}
                </p>
              </div>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 pt-4 border-t border-[#DCE2DE] text-xs">
            <div>
              <dt className="text-[#526058]">{t.studio.specPlayingArea}</dt>
              <dd className="font-mono font-medium text-[#111815] mt-0.5 tabular-nums">
                {SINGLE_PITCH.dimensions}
              </dd>
            </div>
            <div>
              <dt className="text-[#526058]">{t.studio.specGoals}</dt>
              <dd className="font-mono font-medium text-[#111815] mt-0.5">
                {t.studio.specGoalsValue}
              </dd>
            </div>
            <div>
              <dt className="text-[#526058]">{t.studio.specTurf}</dt>
              <dd className="font-medium text-[#111815] mt-0.5">{t.studio.specTurfValue}</dd>
            </div>
            <div>
              <dt className="text-[#526058]">{t.studio.specLighting}</dt>
              <dd className="font-medium text-[#111815] mt-0.5">{t.studio.specLightingValue}</dd>
            </div>
          </dl>
        </div>

        {/* Right Column: Interactive Booking & Chapa Payment Studio */}
        <div className="lg:col-span-7 bg-white border border-[#DCE2DE] rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Step Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DCE2DE] no-print">
            <div className="flex items-center gap-3">
              {step === 'payment' ? (
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setReadyCheckoutUrl(null);
                    setStep('configure');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526058] hover:text-[#111815] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {t.studio.back}
                </button>
              ) : null}
              <h3 className="font-display text-lg font-semibold text-[#111815]">
                {verifyingPayment
                  ? t.studio.stepVerifying
                  : step === 'configure'
                    ? t.studio.stepConfigure
                    : step === 'payment'
                      ? t.studio.stepPayment
                      : t.studio.stepReceipt}
              </h3>
            </div>

            <span className="font-mono text-xs text-[#526058] tabular-nums">
              {selectedHour !== null ? formatTwoHourBlock(selectedHour) : t.studio.pickSlot}
            </span>
          </div>

          {verifyingPayment ? (
            <div className="p-8 rounded-xl border border-[#DCE2DE] bg-[#F7F8F7] text-center space-y-2">
              <p className="font-display text-base font-semibold text-[#111815]">
                {t.studio.confirmingTxTitle}
              </p>
              <p className="text-xs text-[#526058]">{t.studio.confirmingTxBody}</p>
            </div>
          ) : null}

          {externalNotice ? (
            <div
              role="status"
              className="p-3.5 rounded-lg border border-amber-300 bg-amber-50 text-xs text-amber-950 font-medium"
            >
              {externalNotice}
            </div>
          ) : null}

          {errorMsg ? (
            <div
              role="alert"
              className="p-3.5 rounded-lg border border-red-300 bg-red-50 text-xs text-red-900 font-medium"
            >
              {errorMsg}
            </div>
          ) : null}

          {step === 'receipt' && verifiedBooking ? (
            <MatchPassReceipt
              lang={lang}
              booking={verifiedBooking}
              onViewBookings={onViewBookings}
              onClose={handleResetToConfigure}
            />
          ) : step === 'configure' ? (
            <div className="space-y-6">
              {/* Plan Toggle: 4,000 Birr / 2hr vs 16,000 Birr / Month */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#111815]">{t.studio.bookingPlan}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPlanType('single_2hr')}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      planType === 'single_2hr'
                        ? 'border-[#15803D] bg-[#15803D]/5'
                        : 'border-[#DCE2DE] bg-white hover:bg-[#F7F8F7]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#111815]">
                        {t.studio.single2HrMatch}
                      </span>
                      {planType === 'single_2hr' ? (
                        <Check className="w-4 h-4 text-[#15803D]" />
                      ) : null}
                    </div>
                    <p className="font-mono text-base font-semibold text-[#15803D] mt-1 tabular-nums">
                      {formatBirr(TWO_HOUR_RATE_BIRR, lang)}
                    </p>
                    <p className="text-xs text-[#526058] mt-1">{t.studio.singleMatchCardDesc}</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPlanType('monthly_pass')}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      planType === 'monthly_pass'
                        ? 'border-[#15803D] bg-[#15803D]/5'
                        : 'border-[#DCE2DE] bg-white hover:bg-[#F7F8F7]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#111815]">
                        {t.studio.monthlyPassCardTitle}
                      </span>
                      {planType === 'monthly_pass' ? (
                        <Check className="w-4 h-4 text-[#15803D]" />
                      ) : null}
                    </div>
                    <p className="font-mono text-base font-semibold text-[#15803D] mt-1 tabular-nums">
                      {formatBirr(MONTHLY_PASS_RATE_BIRR, lang)} {t.studio.monthlyPassCardRateSuffix}
                    </p>
                    <p className="text-xs text-[#526058] mt-1">{t.studio.monthlyPassCardDesc}</p>
                  </button>
                </div>
              </div>

              {/* Date Selector */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-4">
                  <label className="text-xs font-semibold text-[#111815]">
                    {planType === 'monthly_pass'
                      ? t.studio.startingDateMonthly
                      : t.studio.matchDate}
                  </label>
                  <input
                    type="date"
                    aria-label={t.studio.matchDate}
                    value={selectedDate}
                    min={upcomingDates[0]?.iso}
                    onChange={(e) => {
                      if (e.target.value) onDateChange(e.target.value);
                    }}
                    className="text-xs font-mono border border-[#DCE2DE] rounded-md px-2.5 py-1 text-[#111815] bg-white cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {upcomingDates.map((d) => {
                    const active = d.iso === selectedDate;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => onDateChange(d.iso)}
                        className={`py-2 px-1 rounded-lg border text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#15803D] text-white border-[#15803D]'
                            : 'bg-white text-[#111815] border-[#DCE2DE] hover:bg-[#EEF1EF]'
                        }`}
                      >
                        <div className="text-[10px] opacity-80">{d.dayLabel}</div>
                        <div className="font-mono text-xs font-semibold tabular-nums">
                          {d.dateNum}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {planType === 'monthly_pass' ? (
                  <p className="font-mono text-[11px] text-[#526058] bg-[#F7F8F7] border border-[#DCE2DE] rounded-lg px-3 py-2 tabular-nums">
                    {t.studio.fourLockedDates}{' '}
                    {targetSessionDates.map((d) => formatDateFriendly(d, lang)).join(' · ')}
                  </p>
                ) : null}
              </div>

              {/* 2-Hour Kick-Off Grid */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#111815]">
                    {t.studio.selectTwoHourBlock}
                  </span>
                  <span className="text-[#526058] font-mono tabular-nums">
                    {formatBirr(baseFieldFee, lang)}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {TWO_HOUR_SLOTS.map((hour) => {
                    const { available, conflictCount } = getSlotAvailability(hour);
                    const isSelected = selectedHour === hour;
                    const period = getSlotPeriodLabel(hour, lang);

                    return (
                      <button
                        key={hour}
                        type="button"
                        disabled={!available || loadingLocks}
                        onClick={() => onHourChange(hour)}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer disabled:cursor-not-allowed ${
                          isSelected
                            ? 'bg-[#15803D] text-white border-[#15803D]'
                            : !available
                              ? 'bg-[#EEF1EF] text-[#526058] border-[#DCE2DE] opacity-70'
                              : 'bg-white text-[#111815] border-[#DCE2DE] hover:border-[#15803D]'
                        }`}
                      >
                        <div className="font-mono text-xs font-semibold tabular-nums">
                          {formatTwoHourBlock(hour)}
                        </div>
                        <div
                          className={`text-[11px] mt-1 font-mono tabular-nums ${
                            isSelected ? 'text-white/85' : 'text-[#526058]'
                          }`}
                        >
                          {loadingLocks
                            ? t.studio.checking
                            : !available
                              ? planType === 'monthly_pass'
                                ? t.studio.weeksBooked(conflictCount)
                                : t.studio.booked
                              : period}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Add-ons */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#111815]">{t.studio.optionalMatchKit}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {MATCH_ADDONS.map((addon) => {
                    const checked = selectedAddOnIds.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddOn(addon.id)}
                        className={`p-3 rounded-lg border text-left flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                          checked
                            ? 'border-[#15803D] bg-[#15803D]/5'
                            : 'border-[#DCE2DE] bg-white hover:bg-[#F7F8F7]'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold text-[#111815]">
                            {lang === 'am' ? addon.labelAm : addon.label}
                          </div>
                          <div className="text-[11px] text-[#526058] mt-0.5">
                            {lang === 'am' ? addon.detailAm : addon.detail}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="font-mono text-xs font-medium text-[#111815] tabular-nums">
                            +{formatBirr(addon.price, lang)}
                          </span>
                          {checked ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Squad Split Calculator */}
              <div className="p-4 rounded-xl bg-[#F7F8F7] border border-[#DCE2DE] space-y-2.5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#111815]">
                      {t.studio.squadCostSplit}
                    </p>
                    <p className="text-[11px] text-[#526058]">{t.studio.squadCostSplitHint}</p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#15803D] tabular-nums">
                    {t.studio.perPlayerUnit(formatBirr(perPlayerShare, lang))}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min={2}
                    max={24}
                    value={squadSize}
                    onChange={(e) => setSquadSize(Number(e.target.value))}
                    aria-label={t.studio.squadCostSplit}
                    className="flex-1 accent-[#15803D] cursor-pointer"
                  />
                  <span className="font-mono text-xs font-medium text-[#111815] w-24 text-right tabular-nums">
                    {t.studio.playersCount(squadSize)}
                  </span>
                </div>
              </div>

              {/* Continue CTA */}
              <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#DCE2DE]">
                <div>
                  <p className="text-xs text-[#526058] font-mono tabular-nums">
                    {planType === 'monthly_pass'
                      ? t.studio.monthlySummaryLabel
                      : t.studio.singleSummaryLabel(formatDateFriendly(selectedDate, lang))}
                  </p>
                  <p className="font-mono text-xl font-semibold text-[#111815] tabular-nums">
                    {formatBirr(totalAmount, lang)}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={selectedHour === null || loadingLocks}
                  onClick={() => {
                    setErrorMsg('');
                    setStep('payment');
                  }}
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:bg-[#DCE2DE] disabled:text-[#526058] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  {t.studio.continueToPayment}
                </button>
              </div>
            </div>
          ) : (
            /* STEP 2: CHAPA ETB PAYMENT CHECKOUT */
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-[#F7F8F7] border border-[#DCE2DE] space-y-2.5 text-sm">
                <div className="flex justify-between font-medium text-[#111815] gap-3">
                  <span>
                    {planType === 'monthly_pass'
                      ? t.studio.monthlySummaryRow(
                          selectedHour !== null ? formatTwoHourBlock(selectedHour) : '',
                        )
                      : t.studio.singleSummaryRow(
                          formatDateFriendly(selectedDate, lang),
                          selectedHour !== null ? formatTwoHourBlock(selectedHour) : '',
                        )}
                  </span>
                  <span className="font-mono tabular-nums shrink-0">
                    {formatBirr(baseFieldFee, lang)}
                  </span>
                </div>

                {activeAddOns.length > 0 ? (
                  <div className="flex justify-between text-xs text-[#526058]">
                    <span>{t.studio.kitAddOns(activeAddOnLabelsText)}</span>
                    <span className="font-mono tabular-nums">{formatBirr(addOnsTotal, lang)}</span>
                  </div>
                ) : null}

                {discountAmount > 0 ? (
                  <div className="flex justify-between text-xs text-[#15803D] font-medium">
                    <span>{t.studio.promoLabel(appliedPromo)}</span>
                    <span className="font-mono tabular-nums">
                      -{formatBirr(discountAmount, lang)}
                    </span>
                  </div>
                ) : null}

                <div className="pt-2 border-t border-[#DCE2DE] flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-[#111815]">{t.studio.totalMatchFee}</span>
                    <p className="text-[11px] text-[#526058] font-mono tabular-nums">
                      {t.studio.perPlayerAcross(formatBirr(perPlayerShare, lang), squadSize)}
                    </p>
                  </div>
                  <span className="font-mono text-lg font-semibold text-[#111815] tabular-nums">
                    {formatBirr(totalAmount, lang)}
                  </span>
                </div>
              </div>

              {/* Promo Input */}
              <div className="space-y-1.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={t.studio.promoPlaceholder}
                    className="flex-1 px-3 py-2 text-xs font-mono border border-[#DCE2DE] rounded-lg bg-white text-[#111815] focus:outline-2 focus:outline-[#15803D]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-4 py-2 text-xs font-medium text-[#111815] bg-[#EEF1EF] rounded-lg hover:bg-[#DCE2DE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.studio.applyPromo}
                  </button>
                </div>
                {promoFeedback ? (
                  <p className="text-[11px] text-[#526058]">{promoFeedback}</p>
                ) : null}
              </div>

              {/* Payment Schedule (100% Full vs 25% Deposit) */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#111815]">{t.studio.paymentAmountLabel}</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentOption('full')}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      paymentOption === 'full'
                        ? 'border-[#15803D] bg-[#15803D]/5'
                        : 'border-[#DCE2DE] bg-white hover:bg-[#F7F8F7]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#111815]">
                      {t.studio.payFullAmount}
                    </div>
                    <div className="font-mono text-xs text-[#15803D] mt-0.5 tabular-nums">
                      {t.studio.payFullNow(formatBirr(totalAmount, lang))}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentOption('deposit_25')}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      paymentOption === 'deposit_25'
                        ? 'border-[#15803D] bg-[#15803D]/5'
                        : 'border-[#DCE2DE] bg-white hover:bg-[#F7F8F7]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#111815]">
                      {t.studio.deposit25Title}
                    </div>
                    <div className="font-mono text-xs text-[#15803D] mt-0.5 tabular-nums">
                      {t.studio.deposit25Detail(formatBirr(totalAmount * 0.25, lang))}
                    </div>
                  </button>
                </div>
              </div>

              {/* Dedicated Chapa ETB Checkout Box */}
              <div className="p-4 rounded-xl border border-[#15803D] bg-[#15803D]/5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#15803D]" />
                    <span className="text-sm font-semibold text-[#111815]">
                      {t.studio.chapaGatewayTitle}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[#15803D] font-medium">
                    {gatewayStatus.chapaConfigured ? t.studio.chapaReady : t.studio.chapaNeedsKey}
                  </span>
                </div>
                <p className="text-xs text-[#526058]">{t.studio.chapaMethodDesc}</p>

                <div className="pt-2 border-t border-[#DCE2DE] space-y-2">
                  <label className="block text-xs font-semibold text-[#111815]">
                    {t.studio.chapaPhoneLabel}
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+251 91 123 4567"
                    className="w-full px-3 py-2 text-sm font-mono border border-[#DCE2DE] rounded-lg bg-white text-[#111815] focus:outline-2 focus:outline-[#15803D]"
                  />
                  <p className="text-[11px] text-[#526058]">{t.studio.chapaPhoneHint}</p>
                </div>
              </div>

              {!gatewayStatus.chapaConfigured ? (
                <div className="p-3.5 rounded-lg border border-[#DCE2DE] bg-[#F7F8F7] text-xs text-[#526058] leading-relaxed">
                  {t.studio.chapaMissingKeyNotice}
                </div>
              ) : null}

              {readyCheckoutUrl ? (
                <div className="p-4 rounded-xl border border-[#15803D] bg-[#15803D]/5 space-y-2.5">
                  <p className="text-xs font-semibold text-[#111815]">
                    {t.studio.checkoutReadyTitle}
                  </p>
                  <p className="text-xs text-[#526058]">{t.studio.checkoutReadyDesc}</p>
                  <a
                    href={readyCheckoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors"
                  >
                    <span>{t.studio.openChapaCheckout}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : null}

              <div className="pt-2 border-t border-[#DCE2DE] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#526058]">
                    {paymentOption === 'deposit_25'
                      ? t.studio.dueNowDeposit(formatBirr(totalAmount - dueNowAmount, lang))
                      : t.studio.totalDueNow}
                  </p>
                  <p className="font-mono text-xl font-semibold text-[#111815] tabular-nums">
                    {formatBirr(dueNowAmount, lang)}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isInitializing}
                  onClick={handleProceedToChapa}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>
                    {isInitializing
                      ? t.studio.connectingGateway
                      : !user
                        ? t.studio.signInAndPay(formatBirr(dueNowAmount, lang))
                        : t.studio.payViaChapa(formatBirr(dueNowAmount, lang))}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
