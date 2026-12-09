import { Check, Copy, Printer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatBirr, formatDateFriendly, formatTwoHourBlock, MATCH_ADDONS } from '../data/pitches';
import { getTranslations } from '../i18n/translations';
import { BookingRecord, Language } from '../types';

interface MatchPassReceiptProps {
  lang: Language;
  booking: BookingRecord;
  onViewBookings?: () => void;
  onClose?: () => void;
}

function generateQrCells(seedText: string): boolean[][] {
  const size = 13;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const edge = r === 0 || r === 4 || c === 0 || c === 4;
        const center = r === 2 && c === 2;
        grid[r0 + r][c0 + c] = edge || center;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 5);
  drawFinder(size - 5, 0);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 6 && c < 6;
      const inTopRight = r < 6 && c >= size - 6;
      const inBottomLeft = r >= size - 6 && c < 6;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (hash & 1) === 1;
    }
  }
  return grid;
}

export function MatchPassReceipt({
  lang,
  booking,
  onViewBookings,
  onClose,
}: MatchPassReceiptProps) {
  const t = getTranslations(lang);
  const [copied, setCopied] = useState(false);
  const qrGrid = useMemo(() => generateQrCells(booking.bookingCode), [booking.bookingCode]);
  const perPlayer = booking.totalAmount / Math.max(1, booking.squadSize);
  const balanceDue = Math.max(0, booking.totalAmount - booking.amountPaid);
  const isMonthly = booking.planType === 'monthly_pass';
  const timeWindow = formatTwoHourBlock(booking.startHour);

  const localizedAddOns = useMemo(() => {
    if (lang !== 'am') return booking.addOns;
    return booking.addOns.map((label) => {
      const matched = MATCH_ADDONS.find((a) => a.label === label);
      return matched ? matched.labelAm : label;
    });
  }, [booking.addOns, lang]);

  const handleCopyInvite = async () => {
    const datesSummary = isMonthly
      ? t.receipt.inviteDatesMonthly(
          booking.sessionDates.map((d) => formatDateFriendly(d, lang)).join(', '),
        )
      : t.receipt.inviteDateSingle(formatDateFriendly(booking.date, lang));

    const lines = [
      t.receipt.inviteHeader(booking.bookingCode),
      `${t.studio.pitchTitle} (${isMonthly ? t.receipt.titleMonthly : t.receipt.titleSingle})`,
      `${datesSummary} · ${t.receipt.inviteKickoff(timeWindow)}`,
      t.receipt.inviteTotalSplit(
        formatBirr(booking.totalAmount, lang),
        booking.squadSize,
        formatBirr(perPlayer, lang),
      ),
      localizedAddOns.length > 0 ? t.receipt.inviteIncluded(localizedAddOns.join(', ')) : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const statusLabel =
    booking.paymentStatus === 'paid'
      ? t.receipt.statusPaid
      : booking.paymentStatus === 'deposit_paid'
        ? t.receipt.statusDeposit
        : t.receipt.statusCancelled;

  return (
    <div className="space-y-6">
      <div className="border border-[#DCE2DE] rounded-xl bg-[#F7F8F7] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <p className="font-mono text-xs font-medium text-[#15803D]">{statusLabel}</p>
          <h3 className="font-display text-2xl font-semibold tracking-tight text-[#111815]">
            {isMonthly ? t.receipt.titleMonthly : t.receipt.titleSingle}
          </h3>
          <p className="font-mono text-sm text-[#111815] tabular-nums">
            {isMonthly
              ? t.receipt.fourWeeklySessions(timeWindow)
              : `${formatDateFriendly(booking.date, lang)} · ${timeWindow}`}
          </p>
          {isMonthly ? (
            <p className="font-mono text-xs text-[#526058] tabular-nums">
              {booking.sessionDates.map((d) => formatDateFriendly(d, lang)).join(' · ')}
            </p>
          ) : null}
          <p className="text-xs text-[#526058]">
            {t.receipt.passReference}{' '}
            <span className="font-mono font-semibold text-[#111815]">{booking.bookingCode}</span>
          </p>
        </div>

        <div className="bg-white border border-[#DCE2DE] rounded-lg p-3 shrink-0 self-start sm:self-center">
          <svg
            viewBox="0 0 130 130"
            className="w-24 h-24 text-[#111815]"
            role="img"
            aria-label={`QR ${booking.bookingCode}`}
          >
            <rect width="130" height="130" fill="#FFFFFF" />
            {qrGrid.map((row, r) =>
              row.map((filled, c) =>
                filled ? (
                  <rect
                    key={`${r}-${c}`}
                    x={c * 10}
                    y={r * 10}
                    width="9.5"
                    height="9.5"
                    rx="1"
                    fill="#111815"
                  />
                ) : null,
              ),
            )}
          </svg>
        </div>
      </div>

      <div className="bg-white border border-[#DCE2DE] rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-4 text-xs text-[#526058] pb-2 border-b border-[#DCE2DE]">
          <span>{t.receipt.verifiedReceipt}</span>
          <span className="font-mono truncate max-w-[240px]">
            {t.receipt.chapaEtb} · {booking.paymentRef}
          </span>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-[#526058]">
              {isMonthly ? t.receipt.lineMonthly : t.receipt.lineSingle}
            </span>
            <span className="font-mono text-[#111815] tabular-nums">
              {formatBirr(booking.subtotalAmount, lang)}
            </span>
          </div>

          {localizedAddOns.length > 0 ? (
            <div className="flex justify-between gap-4">
              <span className="text-[#526058]">{t.receipt.addOns(localizedAddOns.join(', '))}</span>
              <span className="font-mono text-xs text-[#111815] shrink-0">
                {t.receipt.included}
              </span>
            </div>
          ) : null}

          {booking.discountAmount > 0 ? (
            <div className="flex justify-between text-[#15803D]">
              <span>{t.receipt.promo(booking.promoCode)}</span>
              <span className="font-mono tabular-nums">
                -{formatBirr(booking.discountAmount, lang)}
              </span>
            </div>
          ) : null}

          <div className="pt-2 border-t border-[#DCE2DE] flex justify-between font-semibold">
            <span className="text-[#111815]">{t.receipt.totalFee}</span>
            <span className="font-mono text-[#111815] tabular-nums">
              {formatBirr(booking.totalAmount, lang)}
            </span>
          </div>

          <div className="flex justify-between text-xs text-[#526058]">
            <span>{t.receipt.paidViaChapa}</span>
            <span className="font-mono text-[#111815] tabular-nums">
              {formatBirr(booking.amountPaid, lang)}
            </span>
          </div>

          {balanceDue > 0.5 ? (
            <div className="flex justify-between text-xs font-medium text-[#111815]">
              <span>{t.receipt.remainingAtPitch}</span>
              <span className="font-mono tabular-nums">{formatBirr(balanceDue, lang)}</span>
            </div>
          ) : null}
        </div>

        <div className="pt-3 border-t border-[#DCE2DE] flex items-center justify-between text-xs">
          <span className="text-[#526058]">{t.receipt.squadSplit(booking.squadSize)}</span>
          <span className="font-mono font-semibold text-[#15803D] tabular-nums">
            {t.receipt.perPlayer(formatBirr(perPlayer, lang))}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyInvite}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#111815] bg-white border border-[#DCE2DE] rounded-lg hover:bg-[#EEF1EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? t.receipt.copiedSquadSplit : t.receipt.copySquadInvite}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#111815] bg-white border border-[#DCE2DE] rounded-lg hover:bg-[#EEF1EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            {t.receipt.printReceipt}
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          {onViewBookings ? (
            <button
              type="button"
              onClick={onViewBookings}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.receipt.viewInMyBookings}
            </button>
          ) : null}
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#526058] hover:text-[#111815] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.receipt.bookAnotherSlot}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
