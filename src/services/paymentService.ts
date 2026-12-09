import { User } from 'firebase/auth';
import { PaymentGatewayStatus, PaymentMethod, PaymentOption, PlanType } from '../types';

export interface InitializePaymentInput {
  gateway: PaymentMethod;
  planType: PlanType;
  date: string;
  sessionDates: string[];
  startHour: number;
  addOnIds: string[];
  squadSize: number;
  promoCode: string;
  paymentOption: PaymentOption;
  phoneNumber?: string;
}

export interface InitializePaymentResponse {
  gateway: PaymentMethod;
  checkoutUrl: string;
  reference: string;
  pendingToken: string;
}

export interface VerifiedPaymentOrder {
  planType: PlanType;
  date: string;
  sessionDates: string[];
  startHour: number;
  addOnLabels: string[];
  squadSize: number;
  promoCode: string;
  paymentOption: PaymentOption;
  subtotalAmount: number;
  discountAmount: number;
  totalAmount: number;
  dueNowAmount: number;
  paymentStatus: 'paid' | 'deposit_paid';
}

export interface VerifyPaymentResponse {
  verified: boolean;
  gateway: PaymentMethod;
  paymentRef: string;
  cardLast4: string;
  order: VerifiedPaymentOrder;
}

async function safeParseJson<T>(res: Response): Promise<T | null> {
  const raw = await res.text();
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function fetchPaymentStatus(): Promise<PaymentGatewayStatus> {
  try {
    const res = await fetch('/api/payments/status');
    if (!res.ok) {
      return { chapaConfigured: false };
    }
    const parsed = await safeParseJson<PaymentGatewayStatus>(res);
    if (!parsed || typeof parsed.chapaConfigured !== 'boolean') {
      return { chapaConfigured: false };
    }
    return parsed;
  } catch {
    return { chapaConfigured: false };
  }
}

export async function initializeGatewayPayment(
  user: User,
  payload: InitializePaymentInput,
): Promise<InitializePaymentResponse> {
  const idToken = await user.getIdToken();
  const res = await fetch('/api/payments/initialize', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Firebase-Auth': idToken,
    },
    body: JSON.stringify(payload),
  });

  const data = await safeParseJson<Partial<InitializePaymentResponse> & { error?: string }>(res);
  if (!data) {
    throw new Error(
      `Payment endpoint returned HTTP ${res.status} without JSON. Please refresh and try again.`,
    );
  }
  if (!res.ok || !data.checkoutUrl || !data.reference || !data.pendingToken) {
    throw new Error(data.error || 'Unable to start Chapa checkout.');
  }

  return data as InitializePaymentResponse;
}

export async function verifyGatewayPayment(
  user: User,
  gateway: PaymentMethod,
  reference: string,
  pendingToken: string,
): Promise<VerifyPaymentResponse> {
  const idToken = await user.getIdToken();
  const res = await fetch('/api/payments/verify', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Firebase-Auth': idToken,
    },
    body: JSON.stringify({ gateway, reference, pendingToken }),
  });

  const data = await safeParseJson<Partial<VerifyPaymentResponse> & { error?: string }>(res);
  if (!data) {
    throw new Error(
      `Payment verification returned HTTP ${res.status} without JSON. Please try again.`,
    );
  }
  if (!res.ok || !data.verified || !data.order || !data.paymentRef) {
    throw new Error(data.error || 'Unable to verify payment with Chapa.');
  }

  return data as VerifyPaymentResponse;
}
