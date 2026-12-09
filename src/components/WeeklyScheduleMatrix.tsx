import { useMemo } from 'react';
import {
  formatBirr,
  formatTwoHourBlock,
  getUpcomingDates,
  TWO_HOUR_RATE_BIRR,
  TWO_HOUR_SLOTS,
} from '../data/pitches';
import { getTranslations } from '../i18n/translations';
import { Language, SlotLock } from '../types';

interface WeeklyScheduleMatrixProps {
  lang: Language;
  locks: SlotLock[];
  loadingLocks: boolean;
  selectedDate: string;
  selectedHour: number | null;
  onPickSlot: (date: string, hour: number) => void;
}

export function WeeklyScheduleMatrix({
  lang,
  locks,
  loadingLocks,
  selectedDate,
  selectedHour,
  onPickSlot,
}: WeeklyScheduleMatrixProps) {
  const t = getTranslations(lang);
  const days = useMemo(() => getUpcomingDates(7, lang), [lang]);
  const rateText = formatBirr(TWO_HOUR_RATE_BIRR, lang);

  const lockMap = useMemo(() => {
    const map = new Map<string, Set<number>>();
    for (const lock of locks) {
      if (!map.has(lock.date)) map.set(lock.date, new Set());
      map.get(lock.date)!.add(lock.hour);
    }
    return map;
  }, [locks]);

  return (
    <section id="schedule" className="max-w-[1280px] mx-auto px-6 lg:px-10 py-14 border-t border-[#DCE2DE]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#111815]">
            {t.matrix.title}
          </h2>
          <p className="text-sm text-[#526058]">{t.matrix.subtitle(rateText)}</p>
        </div>
        <div className="flex items-center gap-4 text-xs text-[#526058]">
          <span>{t.matrix.twoHourBlocks}</span>
          <span aria-hidden="true">·</span>
          <span>{t.matrix.hoursDaily}</span>
        </div>
      </div>

      <div className="bg-white border border-[#DCE2DE] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-[#DCE2DE] bg-[#EEF1EF]/70">
                <th className="py-3 px-4 text-xs font-semibold text-[#111815] sticky left-0 bg-[#EEF1EF] z-10 w-44">
                  {t.matrix.matchDay}
                </th>
                {TWO_HOUR_SLOTS.map((hour) => (
                  <th
                    key={hour}
                    className="py-3 px-2 text-center font-mono text-[11px] font-medium text-[#526058] tabular-nums"
                  >
                    {formatTwoHourBlock(hour)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE2DE]">
              {days.map((day) => {
                const bookedHours = lockMap.get(day.iso) || new Set<number>();
                return (
                  <tr key={day.iso} className="hover:bg-[#F7F8F7]/60 transition-colors">
                    <td className="py-3 px-4 sticky left-0 bg-white z-10 border-r border-[#DCE2DE]">
                      <div className="text-sm font-semibold text-[#111815] whitespace-nowrap">
                        {day.dayLabel} · {day.monthLabel} {day.dateNum}
                      </div>
                      <div className="text-xs text-[#526058]">{day.weekdayFull}</div>
                    </td>
                    {TWO_HOUR_SLOTS.map((hour) => {
                      const isBooked = bookedHours.has(hour);
                      const isSelected = selectedDate === day.iso && selectedHour === hour;

                      if (loadingLocks) {
                        return (
                          <td key={hour} className="p-1.5">
                            <div className="h-10 rounded bg-[#EEF1EF] animate-pulse" />
                          </td>
                        );
                      }

                      if (isBooked) {
                        return (
                          <td key={hour} className="p-1.5 text-center">
                            <span
                              className="inline-flex items-center justify-center w-full h-10 rounded-lg bg-[#EEF1EF] text-[11px] font-mono text-[#526058] select-none"
                              aria-label={`${day.iso} ${formatTwoHourBlock(hour)} ${t.matrix.booked}`}
                            >
                              {t.matrix.booked}
                            </span>
                          </td>
                        );
                      }

                      return (
                        <td key={hour} className="p-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => onPickSlot(day.iso, hour)}
                            aria-label={`${day.iso} ${formatTwoHourBlock(hour)} — ${rateText}`}
                            className={`w-full h-10 rounded-lg font-mono text-[11px] font-medium tabular-nums transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#15803D] ${
                              isSelected
                                ? 'bg-[#15803D] text-white border border-[#15803D]'
                                : 'bg-white text-[#111815] hover:bg-[#15803D] hover:text-white border border-[#DCE2DE]'
                            }`}
                          >
                            {rateText}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
