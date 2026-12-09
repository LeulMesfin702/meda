import { AddOnOption, Language, SoccerPitch } from '../types';

export const HERO_COMPLEX_IMAGE = '/src/assets/images/hero_soccer_complex_1796816156768.jpg';

export const TWO_HOUR_SLOTS = [6, 8, 10, 12, 14, 16, 18, 20] as const;

export const TWO_HOUR_RATE_BIRR = 4000;
export const MONTHLY_PASS_RATE_BIRR = 16000;

export const SINGLE_PITCH: SoccerPitch = {
  id: 'touchline-main-pitch',
  name: 'Touchline Flagship Pitch',
  format: '7v7',
  environment: 'Outdoor Floodlit Turf',
  surface: 'FIFA Quality Pro 50mm Synthetic Turf',
  dimensions: '60m × 40m',
  goalSize: '5m × 2m Aluminum',
  floodlights: '1,100 Lux Anti-Glare LED Masts',
  recommendedPlayers: 14,
  twoHourRate: TWO_HOUR_RATE_BIRR,
  monthlyRate: MONTHLY_PASS_RATE_BIRR,
  imageUrl: '/src/assets/images/pitch_7v7_meadow_1796816157183.jpg',
  secondaryImageUrl: '/src/assets/images/hero_soccer_complex_1796816156768.jpg',
  neighborhood: 'Main Ground · Pitch 01',
  description:
    'One dedicated championship-grade synthetic soccer pitch with mowed emerald stripes, enclosed perimeter netting, covered team dugouts, and uniform evening floodlighting.',
  amenities: [
    'Home & Away Changing Suites',
    'Covered Team Dugouts',
    'Sub-Surface Drainage',
    'Chilled Water Station',
  ],
};

export const MATCH_ADDONS: AddOnOption[] = [
  {
    id: 'match-ball',
    label: 'FIFA Pro Match Ball (x2)',
    labelAm: 'የፊፋ ፕሮ ጨዋታ ኳስ (x2)',
    detail: 'Inflated to match pressure with carry bag',
    detailAm: 'ለጨዋታ የተዘጋጁ 2 ኳሶች ከቦርሳ ጋር',
    price: 250,
  },
  {
    id: 'training-bibs',
    label: '14 Scrimmage Bibs',
    labelAm: '14 የቡድን መለያ ቢብሶች',
    detail: 'Washed two-tone team mesh vests',
    detailAm: 'ንጹህ ባለ ሁለት ቀለም የቡድን መለያዎች',
    price: 200,
  },
  {
    id: 'keeper-kit',
    label: 'Keeper Gloves & Cones',
    labelAm: 'የግብ ጠባቂ ጓንትና ኮኖች',
    detail: '2 pairs latex gloves + 20 agility cones',
    detailAm: '2 ጥንድ ጓንቶች + 20 የልምምድ ኮኖች',
    price: 300,
  },
  {
    id: 'match-referee',
    label: 'On-Pitch Match Referee',
    labelAm: 'የሜዳ ላይ ዋና ዳኛ',
    detail: 'Certified official for your 2-hour fixture',
    detailAm: 'ለ2 ሰዓት ጨዋታዎ የተመሰከረለት ዳኛ',
    price: 800,
  },
];

export const PROMO_CODES: Record<
  string,
  { type: 'percent' | 'flat'; value: number; label: string; labelAm: string }
> = {
  KICKOFF10: { type: 'percent', value: 10, label: '10% Kick-Off Discount', labelAm: '10% የመጀመሪያ ቅናሽ' },
  SQUAD500: { type: 'flat', value: 500, label: '500 Birr Squad Credit', labelAm: 'የ500 ብር የቡድን ቅናሽ' },
};

const AM_SHORT_DAYS = ['እሁድ', 'ሰኞ', 'ማክሰ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'];
const AM_FULL_DAYS = ['እሁድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'];
const AM_SHORT_MONTHS = ['ጃን', 'ፌብ', 'ማር', 'ኤፕ', 'ሜይ', 'ጁን', 'ጁላ', 'ኦገ', 'ሴፕ', 'ኦክ', 'ኖቬ', 'ዲሴ'];

export function formatBirr(amount: number, lang: Language = 'en'): string {
  const formatted = Number.isInteger(amount)
    ? amount.toLocaleString('en-US')
    : amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return lang === 'am' ? `${formatted} ብር` : `${formatted} Birr`;
}

export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

export function formatTwoHourBlock(startHour: number): string {
  return `${formatHour(startHour)} – ${formatHour(startHour + 2)}`;
}

export function getSlotPeriodLabel(startHour: number, lang: Language = 'en'): string {
  if (lang === 'am') {
    if (startHour < 12) return 'ጠዋት';
    if (startHour < 16) return 'ከሰዓት';
    if (startHour < 18) return 'ወርቃማ ሰዓት';
    return 'በመብራት';
  }
  if (startHour < 12) return 'Morning';
  if (startHour < 16) return 'Afternoon';
  if (startHour < 18) return 'Golden Hour';
  return 'Floodlit';
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
  dt.setDate(dt.getDate() + days);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function formatDateFriendly(iso: string, lang: Language = 'en'): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
  if (lang === 'am') {
    const dayName = AM_SHORT_DAYS[dt.getDay()];
    const monthName = AM_SHORT_MONTHS[dt.getMonth()];
    return `${dayName}፣ ${monthName} ${dt.getDate()}`;
  }
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function getUpcomingDates(
  days = 7,
  lang: Language = 'en',
): { iso: string; dayLabel: string; dateNum: string; monthLabel: string; weekdayFull: string }[] {
  const result = [];
  const base = new Date();
  base.setHours(12, 0, 0, 0);
  for (let i = 0; i < days; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dayIdx = d.getDay();
    const monthIdx = d.getMonth();

    result.push({
      iso: `${y}-${m}-${day}`,
      dayLabel:
        lang === 'am'
          ? i === 0
            ? 'ዛሬ'
            : i === 1
              ? 'ነገ'
              : AM_SHORT_DAYS[dayIdx]
          : i === 0
            ? 'Today'
            : i === 1
              ? 'Tmrw'
              : d.toLocaleDateString('en-US', { weekday: 'short' }),
      dateNum: day,
      monthLabel:
        lang === 'am' ? AM_SHORT_MONTHS[monthIdx] : d.toLocaleDateString('en-US', { month: 'short' }),
      weekdayFull:
        lang === 'am' ? AM_FULL_DAYS[dayIdx] : d.toLocaleDateString('en-US', { weekday: 'long' }),
    });
  }
  return result;
}

export function getMonthlySessionDates(startDateISO: string): string[] {
  return [0, 7, 14, 21].map((offset) => addDaysISO(startDateISO, offset));
}
