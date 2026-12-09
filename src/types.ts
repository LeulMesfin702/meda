export type Language = 'en' | 'am';
export type PitchFormat = '7v7' | '11v11';
export type PlanType = 'single_2hr' | 'monthly_pass';
export type PaymentMethod = 'chapa';
export type PaymentOption = 'full' | 'deposit_25';
export type PaymentStatus = 'paid' | 'deposit_paid' | 'cancelled';

export interface SoccerPitch {
  id: string;
  name: string;
  format: PitchFormat;
  environment: string;
  surface: string;
  dimensions: string;
  goalSize: string;
  floodlights: string;
  recommendedPlayers: number;
  twoHourRate: number;
  monthlyRate: number;
  imageUrl: string;
  secondaryImageUrl: string;
  neighborhood: string;
  description: string;
  amenities: string[];
}

export interface AddOnOption {
  id: string;
  label: string;
  labelAm: string;
  detail: string;
  detailAm: string;
  price: number;
}

export interface SlotLock {
  id: string;
  pitchId: string;
  date: string;
  hour: number;
  bookingId: string;
  ownerId: string;
  status: 'locked';
}

export interface BookingRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  pitchId: string;
  pitchName: string;
  pitchFormat: PitchFormat;
  planType: PlanType;
  date: string;
  sessionDates: string[];
  startHour: number;
  durationHours: number;
  slotLockIds: string[];
  addOns: string[];
  squadSize: number;
  paymentMethod: PaymentMethod;
  paymentRef: string;
  cardLast4: string;
  promoCode: string;
  subtotalAmount: number;
  discountAmount: number;
  totalAmount: number;
  amountPaid: number;
  paymentStatus: PaymentStatus;
  bookingCode: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CreateBookingPayload {
  pitch: SoccerPitch;
  planType: PlanType;
  date: string;
  sessionDates: string[];
  startHour: number;
  addOnLabels: string[];
  squadSize: number;
  paymentMethod: PaymentMethod;
  paymentRef: string;
  cardLast4: string;
  promoCode: string;
  subtotalAmount: number;
  discountAmount: number;
  totalAmount: number;
  amountPaid: number;
  paymentStatus: 'paid' | 'deposit_paid';
}

export interface PaymentGatewayStatus {
  chapaConfigured: boolean;
}

export interface PendingCheckoutState {
  gateway: PaymentMethod;
  reference: string;
  pendingToken: string;
}
