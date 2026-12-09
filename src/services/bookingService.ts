import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { SINGLE_PITCH } from '../data/pitches';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { BookingRecord, CreateBookingPayload, SlotLock } from '../types';

export class SlotConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SlotConflictError';
  }
}

function generateBookingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `TL-${suffix}`;
}

function sanitizeString(input: string, maxLen: number): string {
  return input.trim().slice(0, maxLen);
}

export function buildSlotLockId(pitchId: string, date: string, hour: number): string {
  return `${pitchId}__${date}__${hour}`;
}

export function subscribeToUpcomingLocks(
  fromDate: string,
  onLocks: (locks: SlotLock[]) => void,
  onError?: (message: string) => void,
): () => void {
  const path = 'slotLocks';
  const locksQuery = query(
    collection(db, path),
    where('status', '==', 'locked'),
    limit(200),
  );

  return onSnapshot(
    locksQuery,
    (snapshot) => {
      const locks: SlotLock[] = snapshot.docs
        .map((snap) => {
          const data = snap.data();
          return {
            id: snap.id,
            pitchId: String(data.pitchId),
            date: String(data.date),
            hour: Number(data.hour),
            bookingId: String(data.bookingId),
            ownerId: String(data.ownerId),
            status: 'locked' as const,
          };
        })
        .filter((lock) => lock.pitchId === SINGLE_PITCH.id && lock.date >= fromDate);
      onLocks(locks);
    },
    (error) => {
      if (onError) {
        onError('Unable to refresh live field schedule right now.');
      }
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function fetchUserBookings(userId: string): Promise<BookingRecord[]> {
  const currentUid = auth.currentUser?.uid;
  if (!currentUid || currentUid !== userId) {
    return [];
  }

  const path = 'bookings';
  try {
    const q = query(collection(db, path), where('userId', '==', currentUid), limit(50));
    const snapshot = await getDocs(q);
    const items: BookingRecord[] = snapshot.docs.map((snap) => {
      const data = snap.data();
      return {
        id: String(data.id ?? snap.id),
        userId: String(data.userId),
        userName: String(data.userName),
        userEmail: String(data.userEmail),
        pitchId: String(data.pitchId),
        pitchName: String(data.pitchName),
        pitchFormat: data.pitchFormat,
        planType: data.planType === 'monthly_pass' ? 'monthly_pass' : 'single_2hr',
        date: String(data.date),
        sessionDates: Array.isArray(data.sessionDates)
          ? data.sessionDates.map(String)
          : [String(data.date)],
        startHour: Number(data.startHour),
        durationHours: Number(data.durationHours),
        slotLockIds: Array.isArray(data.slotLockIds) ? data.slotLockIds.map(String) : [],
        addOns: Array.isArray(data.addOns) ? data.addOns.map(String) : [],
        squadSize: Number(data.squadSize),
        paymentMethod: 'chapa' as const,
        paymentRef: String(data.paymentRef ?? 'VERIFIED'),
        cardLast4: String(data.cardLast4 ?? 'NONE'),
        promoCode: String(data.promoCode ?? ''),
        subtotalAmount: Number(data.subtotalAmount),
        discountAmount: Number(data.discountAmount),
        totalAmount: Number(data.totalAmount),
        amountPaid: Number(data.amountPaid),
        paymentStatus: data.paymentStatus,
        bookingCode: String(data.bookingCode),
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    });

    items.sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.startHour - a.startHour;
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createPitchBooking(payload: CreateBookingPayload): Promise<BookingRecord> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with Google before completing payment.');
  }

  const bookingId = `tl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const bookingCode = generateBookingCode();
  const slotLockIds = payload.sessionDates.map((sessionDate) =>
    buildSlotLockId(payload.pitch.id, sessionDate, payload.startHour),
  );

  const safeName = sanitizeString(user.displayName || user.email?.split('@')[0] || 'Squad Captain', 100);
  const safeEmail = sanitizeString(user.email || 'player@touchline.club', 160);
  const safePitchName = sanitizeString(payload.pitch.name, 100);
  const safeAddOns = payload.addOnLabels.slice(0, 5).map((label) => sanitizeString(label, 64));
  const safePaymentRef = sanitizeString(payload.paymentRef, 128);
  const safeCardLast4 = sanitizeString(payload.cardLast4 || 'NONE', 4);
  const safePromo = sanitizeString(payload.promoCode || '', 24);

  const bookingDoc = {
    id: bookingId,
    userId: user.uid,
    userName: safeName,
    userEmail: safeEmail,
    pitchId: payload.pitch.id,
    pitchName: safePitchName,
    pitchFormat: payload.pitch.format,
    planType: payload.planType,
    date: payload.date,
    sessionDates: payload.sessionDates,
    startHour: payload.startHour,
    durationHours: 2,
    slotLockIds,
    addOns: safeAddOns,
    squadSize: Math.max(2, Math.min(24, Math.round(payload.squadSize))),
    paymentMethod: payload.paymentMethod,
    paymentRef: safePaymentRef,
    cardLast4: safeCardLast4,
    promoCode: safePromo,
    subtotalAmount: Number(payload.subtotalAmount.toFixed(2)),
    discountAmount: Number(payload.discountAmount.toFixed(2)),
    totalAmount: Number(payload.totalAmount.toFixed(2)),
    amountPaid: Number(payload.amountPaid.toFixed(2)),
    paymentStatus: payload.paymentStatus,
    bookingCode,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await runTransaction(db, async (transaction) => {
      const lockRefs = slotLockIds.map((lockId) => doc(db, 'slotLocks', lockId));
      const lockSnapshots = await Promise.all(lockRefs.map((ref) => transaction.get(ref)));

      const takenIndex = lockSnapshots.findIndex((snap) => snap.exists());
      if (takenIndex !== -1) {
        const conflictDate = payload.sessionDates[takenIndex];
        throw new SlotConflictError(
          `The ${String(payload.startHour).padStart(2, '0')}:00–${String(payload.startHour + 2).padStart(2, '0')}:00 block on ${conflictDate} was reserved while checkout was in progress (Payment Ref: ${safePaymentRef}).`,
        );
      }

      const bookingRef = doc(db, 'bookings', bookingId);
      transaction.set(bookingRef, bookingDoc);

      lockRefs.forEach((lockRef, idx) => {
        transaction.set(lockRef, {
          pitchId: payload.pitch.id,
          date: payload.sessionDates[idx],
          hour: payload.startHour,
          bookingId,
          ownerId: user.uid,
          status: 'locked',
          createdAt: serverTimestamp(),
        });
      });
    });

    return {
      ...bookingDoc,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    if (error instanceof SlotConflictError) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingId}`);
  }
}

export async function cancelPitchBooking(booking: BookingRecord): Promise<void> {
  const user = auth.currentUser;
  if (!user || user.uid !== booking.userId) {
    throw new Error('Only the booking owner can cancel this reservation.');
  }

  const path = `bookings/${booking.id}`;
  try {
    await runTransaction(db, async (transaction) => {
      const bookingRef = doc(db, 'bookings', booking.id);
      const bookingSnap = await transaction.get(bookingRef);
      if (!bookingSnap.exists()) {
        throw new Error('Booking record no longer exists.');
      }
      if (bookingSnap.data().paymentStatus === 'cancelled') {
        return;
      }

      transaction.update(bookingRef, {
        paymentStatus: 'cancelled',
        updatedAt: serverTimestamp(),
      });

      for (const lockId of booking.slotLockIds) {
        transaction.delete(doc(db, 'slotLocks', lockId));
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
