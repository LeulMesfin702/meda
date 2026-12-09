import { Language } from '../types';

export interface Translations {
  brandName: string;
  nav: {
    bookPitch: string;
    weeklySchedule: string;
    myBookings: string;
    fieldSpecs: string;
    loading: string;
    signIn: string;
    signOut: string;
  };
  hero: {
    eyebrowPrefix: string;
    headline: string;
    subtitle: (twoHourFormatted: string, monthlyFormatted: string) => string;
    cta: string;
    openBlocksToday: (openCount: number, totalCount: number) => string;
  };
  studio: {
    daylight: string;
    sunset: string;
    pitchMeta: string;
    pitchTitle: string;
    pitchDescription: string;
    officialRates: string;
    single2HrMatch: string;
    perPlayer14v: (amount: string) => string;
    monthlySquadPass: string;
    fourWeeklySessions: string;
    specPlayingArea: string;
    specGoals: string;
    specTurf: string;
    specTurfValue: string;
    specLighting: string;
    specLightingValue: string;
    specGoalsValue: string;
    stepVerifying: string;
    stepConfigure: string;
    stepPayment: string;
    stepReceipt: string;
    pickSlot: string;
    confirmingTxTitle: string;
    confirmingTxBody: string;
    bookingPlan: string;
    singleMatchCardDesc: string;
    monthlyPassCardTitle: string;
    monthlyPassCardRateSuffix: string;
    monthlyPassCardDesc: string;
    startingDateMonthly: string;
    matchDate: string;
    fourLockedDates: string;
    selectTwoHourBlock: string;
    checking: string;
    weeksBooked: (count: number) => string;
    booked: string;
    optionalMatchKit: string;
    squadCostSplit: string;
    squadCostSplitHint: string;
    perPlayerUnit: (amount: string) => string;
    playersCount: (count: number) => string;
    monthlySummaryLabel: string;
    singleSummaryLabel: (dateStr: string) => string;
    continueToPayment: string;
    back: string;
    monthlySummaryRow: (timeBlock: string) => string;
    singleSummaryRow: (dateStr: string, timeBlock: string) => string;
    kitAddOns: (labels: string) => string;
    promoLabel: (code: string) => string;
    totalMatchFee: string;
    perPlayerAcross: (amount: string, count: number) => string;
    promoPlaceholder: string;
    applyPromo: string;
    promoInvalid: string;
    promoApplied: (label: string) => string;
    paymentAmountLabel: string;
    payFullAmount: string;
    payFullNow: (amount: string) => string;
    deposit25Title: string;
    deposit25Detail: (amount: string) => string;
    chapaGatewayTitle: string;
    chapaReady: string;
    chapaNeedsKey: string;
    chapaMethodDesc: string;
    chapaSubtitle: string;
    chapaPhoneLabel: string;
    chapaPhoneHint: string;
    chapaMissingKeyNotice: string;
    checkoutReadyTitle: string;
    checkoutReadyDesc: string;
    openChapaCheckout: string;
    dueNowDeposit: (remaining: string) => string;
    totalDueNow: string;
    connectingGateway: string;
    signInAndPay: (amount: string) => string;
    payViaChapa: (amount: string) => string;
    slotUnavailableError: string;
    unableToStartError: string;
  };
  matrix: {
    title: string;
    subtitle: (rate: string) => string;
    twoHourBlocks: string;
    hoursDaily: string;
    matchDay: string;
    booked: string;
  };
  specs: {
    title: string;
    subtitle: string;
    cards: Array<{ index: string; title: string; detail: string }>;
  };
  receipt: {
    statusPaid: string;
    statusDeposit: string;
    statusCancelled: string;
    titleMonthly: string;
    titleSingle: string;
    fourWeeklySessions: (timeWindow: string) => string;
    passReference: string;
    verifiedReceipt: string;
    chapaEtb: string;
    lineMonthly: string;
    lineSingle: string;
    addOns: (labels: string) => string;
    included: string;
    promo: (code: string) => string;
    totalFee: string;
    paidViaChapa: string;
    remainingAtPitch: string;
    squadSplit: (count: number) => string;
    perPlayer: (amount: string) => string;
    copiedSquadSplit: string;
    copySquadInvite: string;
    printReceipt: string;
    viewInMyBookings: string;
    bookAnotherSlot: string;
    inviteHeader: (code: string) => string;
    inviteDatesMonthly: (dates: string) => string;
    inviteDateSingle: (date: string) => string;
    inviteKickoff: (timeWindow: string) => string;
    inviteTotalSplit: (total: string, count: number, perPlayer: string) => string;
    inviteIncluded: (labels: string) => string;
  };
  bookingsView: {
    checkingSession: string;
    signInGateTitle: string;
    signInGateDesc: string;
    signInWithGoogle: string;
    backToBooking: string;
    title: string;
    signedInAs: string;
    tabs: {
      upcoming: string;
      past: string;
      cancelled: string;
      all: string;
    };
    emptyTitle: (tabLabel: string, isAll: boolean) => string;
    emptyDesc: (twoHourRate: string, monthlyRate: string) => string;
    bookKickOffSlot: string;
    statusPaid: string;
    statusDeposit: string;
    statusCancelled: string;
    titleMonthly: string;
    titleSingle: string;
    totalLine: (total: string, perPlayer: string, squadSize: number) => string;
    viewMatchPass: string;
    releasing: string;
    confirmCancel: string;
    keep: string;
    cancelSlot: string;
    digitalMatchPass: string;
    closeMatchPass: string;
  };
  app: {
    paymentCancelledNotice: string;
    signInToFinalizeNotice: string;
    unableToVerifyNotice: string;
    signInPopupError: string;
    dismiss: string;
    footerTagline: (twoHourRate: string, monthlyRate: string) => string;
    copyright: (year: number) => string;
    unableToRefreshSchedule: string;
  };
  errorBoundary: {
    title: string;
    defaultMessage: string;
    reload: string;
  };
}

const EN_TRANSLATIONS: Translations = {
  brandName: 'Touchline',
  nav: {
    bookPitch: 'Book Pitch',
    weeklySchedule: 'Weekly Schedule',
    myBookings: 'My Bookings',
    fieldSpecs: 'Field Specs',
    loading: 'Loading...',
    signIn: 'Sign In',
    signOut: 'Sign Out',
  },
  hero: {
    eyebrowPrefix: '60m × 40m FIFA Pro Turf',
    headline: 'One Regulation Pitch, Built for Matchday',
    subtitle: (twoHour, monthly) =>
      `Reserve our floodlit synthetic turf for a 2-hour match at ${twoHour} or lock a recurring weekly kick-off for the entire month at ${monthly}.`,
    cta: 'Book Kick-Off',
    openBlocksToday: (openCount, totalCount) =>
      `${openCount} of ${totalCount} two-hour blocks open today`,
  },
  studio: {
    daylight: 'Daylight',
    sunset: 'Sunset',
    pitchMeta: '7v7 · Outdoor Floodlit Turf',
    pitchTitle: 'Touchline Flagship Pitch',
    pitchDescription:
      'One dedicated championship-grade synthetic soccer pitch with mowed emerald stripes, enclosed perimeter netting, covered team dugouts, and uniform evening floodlighting.',
    officialRates: 'Official Field Rates',
    single2HrMatch: 'Single 2-Hr Match',
    perPlayer14v: (amount) => `${amount} / player (14v)`,
    monthlySquadPass: 'Monthly Squad Pass',
    fourWeeklySessions: '4 weekly 2-hr sessions',
    specPlayingArea: 'Playing Area',
    specGoals: 'Goals',
    specTurf: 'Turf Surface',
    specTurfValue: 'FIFA Quality Pro 50mm Synthetic Turf',
    specLighting: 'Lighting',
    specLightingValue: '1,100 Lux Anti-Glare LED Masts',
    specGoalsValue: '5m × 2m Aluminum',
    stepVerifying: 'Verifying Chapa Payment...',
    stepConfigure: '01. Choose Plan & Kick-Off',
    stepPayment: '02. Chapa Checkout (ETB)',
    stepReceipt: '03. Match Pass Confirmed',
    pickSlot: 'Pick slot',
    confirmingTxTitle: 'Confirming transaction with Chapa...',
    confirmingTxBody: 'Locking your pitch slot and issuing your digital QR pass.',
    bookingPlan: 'Booking Plan',
    singleMatchCardDesc: 'One 2-hour session on your chosen date',
    monthlyPassCardTitle: 'Monthly Squad Pass',
    monthlyPassCardRateSuffix: '/ month',
    monthlyPassCardDesc: 'Same weekday & 2-hr slot for 4 consecutive weeks',
    startingDateMonthly: 'Starting Match Date (Locks 4 Weeks)',
    matchDate: 'Match Date',
    fourLockedDates: '4 Locked Dates:',
    selectTwoHourBlock: 'Select 2-Hour Kick-Off Block',
    checking: 'Checking...',
    weeksBooked: (count) => `${count}/4 wk booked`,
    booked: 'Booked',
    optionalMatchKit: 'Optional Match Kit',
    squadCostSplit: 'Squad Cost Split',
    squadCostSplitHint: 'Automatically added to your digital match pass',
    perPlayerUnit: (amount) => `${amount} / player`,
    playersCount: (count) => `${count} players`,
    monthlySummaryLabel: 'Monthly Pass (4 weeks × 2 hrs)',
    singleSummaryLabel: (dateStr) => `${dateStr} · 2 hrs`,
    continueToPayment: 'Continue to Payment',
    back: 'Back',
    monthlySummaryRow: (timeBlock) => `Monthly Squad Pass (4 × 2hr · ${timeBlock})`,
    singleSummaryRow: (dateStr, timeBlock) => `2-Hour Match (${dateStr} · ${timeBlock})`,
    kitAddOns: (labels) => `Kit Add-ons (${labels})`,
    promoLabel: (code) => `Promo (${code})`,
    totalMatchFee: 'Total Match Fee',
    perPlayerAcross: (amount, count) => `${amount}/player across ${count} players`,
    promoPlaceholder: 'Promo code (KICKOFF10 or SQUAD500)',
    applyPromo: 'Apply',
    promoInvalid: 'Try KICKOFF10 (10% off) or SQUAD500 (500 Birr off).',
    promoApplied: (label) => `Applied ${label}`,
    paymentAmountLabel: 'Payment Amount',
    payFullAmount: 'Pay Full Amount',
    payFullNow: (amount) => `${amount} now`,
    deposit25Title: '25% Booking Deposit',
    deposit25Detail: (amount) => `${amount} now · 75% at pitch`,
    chapaGatewayTitle: 'Chapa Checkout (ETB)',
    chapaReady: 'Live / Test Ready',
    chapaNeedsKey: 'Needs CHAPA_SECRET_KEY',
    chapaMethodDesc: 'Telebirr, CBE Birr, Amole, M-Pesa & Ethiopian bank cards',
    chapaSubtitle: 'Hosted Chapa ETB Payment',
    chapaPhoneLabel: 'Mobile Number for Telebirr / CBE Birr (Optional)',
    chapaPhoneHint:
      'You will be redirected to Chapa’s secure checkout page to pay via Telebirr, CBE Birr, Amole, or card in ETB, then returned here for instant slot confirmation.',
    chapaMissingKeyNotice:
      'To process real Chapa ETB transactions, add CHAPA_SECRET_KEY in AI Studio Settings → Secrets (test keys like CHASECK_TEST-... work immediately).',
    checkoutReadyTitle: 'Chapa Checkout Ready — Open Payment Page',
    checkoutReadyDesc:
      'If automatic redirect did not open inside the preview frame, click below to complete payment in a new tab:',
    openChapaCheckout: 'Open Chapa Checkout',
    dueNowDeposit: (remaining) => `Due now (25%) · ${remaining} at pitch`,
    totalDueNow: 'Total due now',
    connectingGateway: 'Connecting to Chapa...',
    signInAndPay: (amount) => `Sign in & Pay ${amount}`,
    payViaChapa: (amount) => `Pay ${amount} via Chapa`,
    slotUnavailableError: 'That 2-hour kick-off slot is unavailable. Please select an open slot.',
    unableToStartError: 'Unable to start Chapa checkout.',
  },
  matrix: {
    title: '7-Day Field Availability',
    subtitle: (rate) =>
      `Click any open 2-hour block (${rate}) to load it directly into your booking above.`,
    twoHourBlocks: '2-Hour Match Blocks',
    hoursDaily: '06:00 to 22:00 Daily',
    matchDay: 'Match Day',
    booked: 'Booked',
  },
  specs: {
    title: 'Field Specifications & Rates',
    subtitle:
      'Dedicated solely to one full-service soccer field—maintained daily for balanced ball roll, crisp boundary markings, and reliable evening play.',
    cards: [
      {
        index: '01.',
        title: 'FIFA Quality Pro Turf Surface',
        detail:
          '60m × 40m playing area surfaced with 50mm non-abrasive synthetic turf, shock-absorbing underpad, and rapid sub-surface storm drainage.',
      },
      {
        index: '02.',
        title: '1,100 Lux Floodlighting & Suites',
        detail:
          'Asymmetric anti-glare LED masts illuminate evening fixtures until 22:00, paired with covered home and away dugouts and dedicated locker suites.',
      },
      {
        index: '03.',
        title: 'Transparent Birr Match Rates',
        detail:
          'Book any 2-hour kick-off slot for 4,000 Birr, or lock your weekly slot across 4 consecutive weeks for 16,000 Birr per month.',
      },
    ],
  },
  receipt: {
    statusPaid: 'Confirmed · Paid in Full',
    statusDeposit: 'Confirmed · 25% Deposit Paid',
    statusCancelled: 'Cancelled',
    titleMonthly: 'Monthly Squad Pass',
    titleSingle: '2-Hour Match Pass',
    fourWeeklySessions: (timeWindow) => `4 Weekly Sessions · ${timeWindow}`,
    passReference: 'Pass Reference:',
    verifiedReceipt: 'Verified Chapa Payment Receipt',
    chapaEtb: 'Chapa ETB',
    lineMonthly: 'Monthly Field Pass (4 × 2hr sessions)',
    lineSingle: 'Single Field Session (2 hours)',
    addOns: (labels) => `Add-Ons (${labels})`,
    included: 'Included',
    promo: (code) => `Promo (${code})`,
    totalFee: 'Total Fee',
    paidViaChapa: 'Paid via Chapa ETB',
    remainingAtPitch: 'Remaining Balance Due at Pitch',
    squadSplit: (count) => `Squad Split (${count} players)`,
    perPlayer: (amount) => `${amount} / player`,
    copiedSquadSplit: 'Copied Squad Split',
    copySquadInvite: 'Copy Squad Invite',
    printReceipt: 'Print Receipt',
    viewInMyBookings: 'View in My Bookings',
    bookAnotherSlot: 'Book Another Slot',
    inviteHeader: (code) => `Touchline Match Pass · ${code}`,
    inviteDatesMonthly: (dates) => `Dates (4 Weeks): ${dates}`,
    inviteDateSingle: (date) => `Date: ${date}`,
    inviteKickoff: (timeWindow) => `Kick-off: ${timeWindow}`,
    inviteTotalSplit: (total, count, perPlayer) =>
      `Total: ${total} — Split ${count} ways = ${perPlayer}/player`,
    inviteIncluded: (labels) => `Included: ${labels}`,
  },
  bookingsView: {
    checkingSession: 'Checking your Touchline session...',
    signInGateTitle: 'Sign in to View Your Match Passes',
    signInGateDesc:
      'Access your 2-hour sessions and monthly squad passes, digital QR check-in codes, and instant cancellations.',
    signInWithGoogle: 'Sign In with Google',
    backToBooking: 'Back to Field Booking',
    title: 'My Field Bookings',
    signedInAs: 'Signed in as',
    tabs: {
      upcoming: 'Upcoming',
      past: 'Past',
      cancelled: 'Cancelled',
      all: 'All',
    },
    emptyTitle: (tabLabel, isAll) =>
      isAll ? 'No field bookings yet' : `No ${tabLabel.toLowerCase()} field bookings yet`,
    emptyDesc: (twoHourRate, monthlyRate) =>
      `Book a 2-hour session (${twoHourRate}) or Monthly Squad Pass (${monthlyRate}) to generate your digital match pass.`,
    bookKickOffSlot: 'Book a Kick-Off Slot',
    statusPaid: 'Paid in Full',
    statusDeposit: '25% Deposit Paid',
    statusCancelled: 'Cancelled',
    titleMonthly: 'Monthly Squad Pass (4 Weeks)',
    titleSingle: '2-Hour Match Session',
    totalLine: (total, perPlayer, squadSize) =>
      `Total ${total} · ${perPlayer}/player (${squadSize}v)`,
    viewMatchPass: 'View Match Pass',
    releasing: 'Releasing...',
    confirmCancel: 'Confirm Cancel',
    keep: 'Keep',
    cancelSlot: 'Cancel Slot',
    digitalMatchPass: 'Digital Match Pass',
    closeMatchPass: 'Close match pass',
  },
  app: {
    paymentCancelledNotice: 'Payment was cancelled before completion. No pitch slot was charged.',
    signInToFinalizeNotice: 'Please sign in with Google to finalize and verify your Chapa payment.',
    unableToVerifyNotice: 'Unable to verify your payment with Chapa.',
    signInPopupError: 'Unable to complete Google sign-in. Please allow popups and try again.',
    dismiss: 'Dismiss',
    footerTagline: (twoHourRate, monthlyRate) =>
      `Single Soccer Field · ${twoHourRate} / 2 hrs · ${monthlyRate} / month · Chapa ETB`,
    copyright: (year) => `© ${year} Touchline Football Club`,
    unableToRefreshSchedule: 'Unable to refresh live field schedule right now.',
  },
  errorBoundary: {
    title: 'Matchday Session Interrupted',
    defaultMessage: 'Something interrupted your booking session. Refresh to restore live pitch availability.',
    reload: 'Reload Touchline',
  },
};

const AM_TRANSLATIONS: Translations = {
  brandName: 'Touchline',
  nav: {
    bookPitch: 'ሜዳ ይያዙ',
    weeklySchedule: 'ሳምንታዊ መርሐግብር',
    myBookings: 'ቦታ ማስያዣዎቼ',
    fieldSpecs: 'የሜዳ መረጃ',
    loading: 'በመጫን ላይ...',
    signIn: 'ይግቡ',
    signOut: 'ውጣ',
  },
  hero: {
    eyebrowPrefix: '60m × 40m የፊፋ ፕሮ ሰው ሠራሽ ሳር',
    headline: 'አንድ ደረጃውን የጠበቀ የእግር ኳስ ሜዳ፣ ለጨዋታ ቀን የተዘጋጀ',
    subtitle: (twoHour, monthly) =>
      `መብራት የተገጠመለትን የእግር ኳስ ሜዳችንን ለ2 ሰዓት ጨዋታ በ${twoHour} ወይም በየሳምንቱ ለሙሉ ወር በ${monthly} ይያዙ።`,
    cta: 'ጨዋታ ይያዙ',
    openBlocksToday: (openCount, totalCount) =>
      `ዛሬ ከ${totalCount}ቱ የ2 ሰዓት ክፍለ ጊዜያት ${openCount}ቱ ክፍት ናቸው`,
  },
  studio: {
    daylight: 'የቀን ብርሃን',
    sunset: 'ምሽት',
    pitchMeta: '7v7 · በመብራት የደመቀ ውጫዊ ሜዳ',
    pitchTitle: 'ተችላይን ዋና የእግር ኳስ ሜዳ',
    pitchDescription:
      'ለውድድር ደረጃ የተሠራ አንድ ልዩ የእግር ኳስ ሜዳ፤ በዙሪያው መረብ፣ የቡድን መቀመጫ ዳስ፣ የውሃ ማፍሰሻ እና ለምሽት ጨዋታዎች ጠንካራ LED መብራት ያለው።',
    officialRates: 'መደበኛ የሜዳ ዋጋዎች',
    single2HrMatch: 'የ2 ሰዓት ጨዋታ',
    perPlayer14v: (amount) => `${amount} / ተጫዋች (14 ተጫዋቾች)`,
    monthlySquadPass: 'ወርሃዊ የቡድን ፓስ',
    fourWeeklySessions: '4 ሳምንታዊ የ2 ሰዓት ጨዋታዎች',
    specPlayingArea: 'የጨዋታ ስፋት',
    specGoals: 'ግቦች',
    specTurf: 'የሳር አይነት',
    specTurfValue: 'የፊፋ ፕሮ 50ሚሜ ሰው ሠራሽ ሳር',
    specLighting: 'መብራት',
    specLightingValue: '1,100 ሉክስ LED የምሽት መብራት',
    specGoalsValue: '5ሜ × 2ሜ አልሙኒየም',
    stepVerifying: 'የቻፓ ክፍያ በማረጋገጥ ላይ...',
    stepConfigure: '01. እቅድና የጨዋታ ሰዓት ይምረጡ',
    stepPayment: '02. በቻፓ (ETB) ክፍያ ይፈጽሙ',
    stepReceipt: '03. የጨዋታ ፓስዎ ተረጋግጧል',
    pickSlot: 'ሰዓት ይምረጡ',
    confirmingTxTitle: 'ክፍያዎን ከቻፓ ጋር በማረጋገጥ ላይ...',
    confirmingTxBody: 'የመረጡትን የሜዳ ሰዓት በመቆለፍ እና ዲጂታል QR ፓስዎን በማዘጋጀት ላይ።',
    bookingPlan: 'የቦታ ማስያዣ እቅድ',
    singleMatchCardDesc: 'በመረጡት ቀን አንድ የ2 ሰዓት ጨዋታ',
    monthlyPassCardTitle: 'ወርሃዊ የቡድን ፓስ',
    monthlyPassCardRateSuffix: '/ በወር',
    monthlyPassCardDesc: 'በተመሳሳይ የሳምንቱ ቀንና ሰዓት ለ4 ተከታታይ ሳምንታት',
    startingDateMonthly: 'መጀመሪያ ቀን (ለ4 ሳምንታት ይያዛል)',
    matchDate: 'የጨዋታ ቀን',
    fourLockedDates: 'የሚያዙ 4 ቀናት፡',
    selectTwoHourBlock: 'የ2 ሰዓት የጨዋታ ሰዓት ይምረጡ',
    checking: 'በማጣራት ላይ...',
    weeksBooked: (count) => `${count}/4 ሳምንት ተይዟል`,
    booked: 'ተይዟል',
    optionalMatchKit: 'ተጨማሪ የጨዋታ እቃዎች',
    squadCostSplit: 'የቡድን ክፍያ ክፍፍል',
    squadCostSplitHint: 'በዲጂታል የጨዋታ ፓስዎ ላይ በራስ-ሰር ይታከላል',
    perPlayerUnit: (amount) => `${amount} / ተጫዋች`,
    playersCount: (count) => `${count} ተጫዋቾች`,
    monthlySummaryLabel: 'ወርሃዊ ፓስ (4 ሳምንታት × 2 ሰዓት)',
    singleSummaryLabel: (dateStr) => `${dateStr} · 2 ሰዓት`,
    continueToPayment: 'ወደ ክፍያ ይቀጥሉ',
    back: 'ተመለስ',
    monthlySummaryRow: (timeBlock) => `ወርሃዊ የቡድን ፓስ (4 × 2ሰዓት · ${timeBlock})`,
    singleSummaryRow: (dateStr, timeBlock) => `የ2 ሰዓት ጨዋታ (${dateStr} · ${timeBlock})`,
    kitAddOns: (labels) => `ተጨማሪ እቃዎች (${labels})`,
    promoLabel: (code) => `የቅናሽ ኮድ (${code})`,
    totalMatchFee: 'ጠቅላላ የጨዋታ ክፍያ',
    perPlayerAcross: (amount, count) => `ለ${count} ተጫዋቾች ${amount}/ተጫዋች`,
    promoPlaceholder: 'የቅናሽ ኮድ (KICKOFF10 ወይም SQUAD500)',
    applyPromo: 'ተግብር',
    promoInvalid: 'KICKOFF10 (10% ቅናሽ) ወይም SQUAD500 (500 ብር ቅናሽ) ይሞክሩ።',
    promoApplied: (label) => `ተግብሯል፡ ${label}`,
    paymentAmountLabel: 'የክፍያ አማራጭ',
    payFullAmount: 'ሙሉ ክፍያ ይክፈሉ',
    payFullNow: (amount) => `አሁን ${amount}`,
    deposit25Title: '25% ቅድሚያ ክፍያ',
    deposit25Detail: (amount) => `አሁን ${amount} · 75% በሜዳ ላይ`,
    chapaGatewayTitle: 'ቻፓ ክፍያ (Chapa ETB)',
    chapaReady: 'ዝግጁ ነው',
    chapaNeedsKey: 'CHAPA_SECRET_KEY ያስፈልጋል',
    chapaMethodDesc: 'ቴሌብር (Telebirr)፣ CBE Birr፣ አሞሌ፣ M-Pesa እና የባንክ ካርዶች',
    chapaSubtitle: 'በቻፓ የተረጋገጠ የኢትዮጵያ ብር ክፍያ',
    chapaPhoneLabel: 'የቴሌብር / CBE Birr ስልክ ቁጥር (አማራጭ)',
    chapaPhoneHint:
      'በቴሌብር፣ CBE Birr፣ አሞሌ ወይም በባንክ ካርድ በኢትዮጵያ ብር ደህንነቱ በተጠበቀ ሁኔታ ለመክፈል ወደ ቻፓ መክፈያ ገጽ ይወሰዳሉ፤ ከዚያም ሰዓቱ ወዲያውኑ ይረጋገጥልዎታል።',
    chapaMissingKeyNotice:
      'ትክክለኛ የቻፓ ክፍያ ለማካሄድ በAI Studio Settings → Secrets ውስጥ CHAPA_SECRET_KEY ያስገቡ (CHASECK_TEST-... የሙከራ ቁልፍ ወዲያውኑ ይሰራል)።',
    checkoutReadyTitle: 'የቻፓ መክፈያ ገጽ ዝግጁ ነው',
    checkoutReadyDesc: 'ገጹ በራስ-ሰር ካልተከፈተ ክፍያውን በአዲስ ታብ ለመፈጸም ከታች ያለውን ቁልፍ ይጫኑ፡',
    openChapaCheckout: 'የቻፓ መክፈያ ገጽ ክፈት',
    dueNowDeposit: (remaining) => `አሁን የሚከፈል (25%) · ${remaining} በሜዳ ላይ`,
    totalDueNow: 'አሁን የሚከፈል ጠቅላላ',
    connectingGateway: 'ከቻፓ ጋር በመገናኘት ላይ...',
    signInAndPay: (amount) => `ይግቡና ${amount} ይክፈሉ`,
    payViaChapa: (amount) => `በቻፓ ${amount} ይክፈሉ`,
    slotUnavailableError: 'ይህ የ2 ሰዓት የጨዋታ ሰዓት ተይዟል። እባክዎ ሌላ ክፍት ሰዓት ይምረጡ።',
    unableToStartError: 'የቻፓ ክፍያን ማስጀመር አልተቻለም።',
  },
  matrix: {
    title: 'የ7 ቀን የሜዳ ክፍት ሰዓታት',
    subtitle: (rate) =>
      `ማንኛውንም ክፍት የ2 ሰዓት ክፍለ ጊዜ (${rate}) ጠቅ በማድረግ ከላይ ባለው ማስያዣ ላይ በቀጥታ ይጫኑ።`,
    twoHourBlocks: 'የ2 ሰዓት የጨዋታ ሰዓታት',
    hoursDaily: 'በየቀኑ ከ06:00 እስከ 22:00',
    matchDay: 'የጨዋታ ቀን',
    booked: 'ተይዟል',
  },
  specs: {
    title: 'የሜዳው መገለጫዎች እና ዋጋዎች',
    subtitle:
      'ለአንድ ሙሉ አገልግሎት ለሚሰጥ የእግር ኳስ ሜዳ ብቻ የተዘጋጀ—ለተመጣጠነ የኳስ እንቅስቃሴ፣ ለግልጽ መስመሮችና ለምሽት ጨዋታዎች በየቀኑ የሚጠበቅ።',
    cards: [
      {
        index: '01.',
        title: 'የፊፋ ፕሮ ሰው ሠራሽ ሳር',
        detail:
          '60ሜ × 40ሜ ስፋት ያለው 50ሚሜ ለስላሳ ሰው ሠራሽ ሳር፣ አስደንጋጭ መከላከያ እና ፈጣን የዝናብ ውሃ ማፍሰሻ ያለው።',
      },
      {
        index: '02.',
        title: '1,100 ሉክስ መብራት እና መልበሻ ክፍሎች',
        detail:
          'እስከ ምሽቱ 22:00 ድረስ ግልጽ ብርሃን የሚሰጡ ዓይን የማይጎዱ LED መብራቶች፣ የቡድን መቀመጫዎች እና የመልበሻ ክፍሎች።',
      },
      {
        index: '03.',
        title: 'ግልጽ የብር ዋጋ ተመኖች',
        detail:
          'ማንኛውንም የ2 ሰዓት ሰዓት በ4,000 ብር ይያዙ፤ ወይም ለ4 ተከታታይ ሳምንታት ሳምንታዊ ሰዓትዎን በወር በ16,000 ብር ይቆልፉ።',
      },
    ],
  },
  receipt: {
    statusPaid: 'ተረጋግጧል · ሙሉ በሙሉ ተከፍሏል',
    statusDeposit: 'ተረጋግጧል · 25% ቅድሚያ ተከፍሏል',
    statusCancelled: 'ተሰርዟል',
    titleMonthly: 'ወርሃዊ የቡድን ፓስ',
    titleSingle: 'የ2 ሰዓት የጨዋታ ፓስ',
    fourWeeklySessions: (timeWindow) => `4 ሳምንታዊ ጨዋታዎች · ${timeWindow}`,
    passReference: 'የፓስ መለያ፡',
    verifiedReceipt: 'በቻፓ የተረጋገጠ የክፍያ ደረሰኝ',
    chapaEtb: 'ቻፓ ETB',
    lineMonthly: 'ወርሃዊ የሜዳ ፓስ (4 × 2ሰዓት)',
    lineSingle: 'ነጠላ የሜዳ ጨዋታ (2 ሰዓት)',
    addOns: (labels) => `ተጨማሪ እቃዎች (${labels})`,
    included: 'ተካትቷል',
    promo: (code) => `የቅናሽ ኮድ (${code})`,
    totalFee: 'ጠቅላላ ክፍያ',
    paidViaChapa: 'በቻፓ (ETB) የተከፈለ',
    remainingAtPitch: 'በሜዳ ላይ የሚከፈል ቀሪ ሂሳብ',
    squadSplit: (count) => `የቡድን ክፍፍል (${count} ተጫዋቾች)`,
    perPlayer: (amount) => `${amount} / ተጫዋች`,
    copiedSquadSplit: 'የቡድን ግብዣ ተቀድቷል',
    copySquadInvite: 'የቡድን ግብዣ ቅዳ',
    printReceipt: 'ደረሰኝ አትም',
    viewInMyBookings: 'በቦታ ማስያዣዎቼ ይመልከቱ',
    bookAnotherSlot: 'ሌላ ሰዓት ይያዙ',
    inviteHeader: (code) => `Touchline የጨዋታ ፓስ · ${code}`,
    inviteDatesMonthly: (dates) => `ቀናት (4 ሳምንታት)፡ ${dates}`,
    inviteDateSingle: (date) => `ቀን፡ ${date}`,
    inviteKickoff: (timeWindow) => `የመጀመሪያ ሰዓት፡ ${timeWindow}`,
    inviteTotalSplit: (total, count, perPlayer) =>
      `ጠቅላላ፡ ${total} — ለ${count} ሲካፈል = ${perPlayer}/ተጫዋች`,
    inviteIncluded: (labels) => `የተካተቱ፡ ${labels}`,
  },
  bookingsView: {
    checkingSession: 'የTouchline መለያዎን በማጣራት ላይ...',
    signInGateTitle: 'የጨዋታ ፓሶችዎን ለማየት ይግቡ',
    signInGateDesc:
      'የ2 ሰዓት ጨዋታዎችዎንና ወርሃዊ የቡድን ፓሶችዎን፣ ዲጂታል QR ኮዶችን እና ስረዛዎችን እዚህ ያስተዳድሩ።',
    signInWithGoogle: 'በGoogle ይግቡ',
    backToBooking: 'ወደ ሜዳ ማስያዣ ተመለስ',
    title: 'የእኔ የሜዳ ቦታ ማስያዣዎች',
    signedInAs: 'የገቡበት መለያ፡',
    tabs: {
      upcoming: 'የሚመጡ',
      past: 'ያለፉ',
      cancelled: 'የተሰረዙ',
      all: 'ሁሉም',
    },
    emptyTitle: (tabLabel, isAll) =>
      isAll ? 'እስካሁን ምንም የሜዳ ቦታ ማስያዣ የለም' : `ምንም ${tabLabel} የሜዳ ቦታ ማስያዣ የለም`,
    emptyDesc: (twoHourRate, monthlyRate) =>
      `ዲጂታል የጨዋታ ፓስ ለማግኘት የ2 ሰዓት ጨዋታ (${twoHourRate}) ወይም ወርሃዊ የቡድን ፓስ (${monthlyRate}) ይያዙ።`,
    bookKickOffSlot: 'የጨዋታ ሰዓት ይያዙ',
    statusPaid: 'ሙሉ ተከፍሏል',
    statusDeposit: '25% ቅድሚያ ተከፍሏል',
    statusCancelled: 'ተሰርዟል',
    titleMonthly: 'ወርሃዊ የቡድን ፓስ (4 ሳምንታት)',
    titleSingle: 'የ2 ሰዓት ጨዋታ',
    totalLine: (total, perPlayer, squadSize) =>
      `ጠቅላላ ${total} · ${perPlayer}/ተጫዋች (${squadSize}v)`,
    viewMatchPass: 'የጨዋታ ፓስ ይመልከቱ',
    releasing: 'በመልቀቅ ላይ...',
    confirmCancel: 'መሰረዝን አረጋግጥ',
    keep: 'ይቆይ',
    cancelSlot: 'ሰዓት ሰርዝ',
    digitalMatchPass: 'ዲጂታል የጨዋታ ፓስ',
    closeMatchPass: 'የጨዋታ ፓስ ዝጋ',
  },
  app: {
    paymentCancelledNotice: 'ክፍያው ከመጠናቀቁ በፊት ተሰርዟል። ምንም ክፍያ አልተቆረጠም።',
    signInToFinalizeNotice: 'የቻፓ ክፍያዎን ለማረጋገጥና ለማጠናቀቅ እባክዎ በGoogle ይግቡ።',
    unableToVerifyNotice: 'ክፍያዎን ከቻፓ ጋር ማረጋገጥ አልተቻለም።',
    signInPopupError: 'በGoogle መግባት አልተቻለም። እባክዎ popups ፈቅደው እንደገና ይሞክሩ።',
    dismiss: 'ዝጋ',
    footerTagline: (twoHourRate, monthlyRate) =>
      `አንድ የእግር ኳስ ሜዳ · ${twoHourRate} / 2 ሰዓት · ${monthlyRate} / ወር · ቻፓ ETB`,
    copyright: (year) => `© ${year} Touchline Football Club`,
    unableToRefreshSchedule: 'የሜዳውን ቀጥታ መርሐግብር ማደስ አልተቻለም።',
  },
  errorBoundary: {
    title: 'የጨዋታ ክፍለ ጊዜ ተቋርጧል',
    defaultMessage: 'የቦታ ማስያዣ ክፍለ ጊዜዎ ተቋርጧል። ቀጥታ የሜዳ ሰዓታትን ለመመለስ ገጹን ያድሱ።',
    reload: 'Touchline አድስ',
  },
};

export function getTranslations(lang: Language): Translations {
  return lang === 'am' ? AM_TRANSLATIONS : EN_TRANSLATIONS;
}
