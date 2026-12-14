import { createSeedData } from '../data/seedData';
import { Booking, Member, SkillOffer, SkillSwapState, TimeSlot } from '../types';

export const STORAGE_KEY = 'skillswap_platform_v1';
export const HOUR_MS = 60 * 60 * 1000;
export const SEVEN_DAYS_MS = 7 * 24 * HOUR_MS;
export const MAX_ACTIVE_BOOKINGS = 3;

export function loadState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createSeedData();
      saveState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as SkillSwapState;
    if (!parsed || !Array.isArray(parsed.members) || !Array.isArray(parsed.offers)) {
      const fallback = createSeedData();
      saveState(fallback);
      return fallback;
    }
    return parsed;
  } catch {
    const fallback = createSeedData();
    saveState(fallback);
    return fallback;
  }
}

export function saveState(state: SkillSwapState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function resetDemoState(): SkillSwapState {
  const fresh = createSeedData();
  saveState(fresh);
  return fresh;
}

export function getOfferRating(
  offer: SkillOffer,
  bookings: Booking[]
): { average: number; count: number } {
  const userRatings = bookings
    .filter((b) => b.offerId === offer.id && b.status === 'completed' && typeof b.rating === 'number')
    .map((b) => b.rating as number);

  const totalSum = offer.baseRatingSum + userRatings.reduce((acc, r) => acc + r, 0);
  const totalCount = offer.baseRatingCount + userRatings.length;

  if (totalCount === 0) {
    return { average: 0, count: 0 };
  }
  return {
    average: Number((totalSum / totalCount).toFixed(1)),
    count: totalCount,
  };
}

export function getFuture7DayOpenSlots(
  offerId: string,
  slots: TimeSlot[],
  now: number = Date.now()
): TimeSlot[] {
  const windowEnd = now + SEVEN_DAYS_MS;
  return slots
    .filter(
      (s) =>
        s.offerId === offerId &&
        s.bookedByBookingId === null &&
        s.startTime > now &&
        s.startTime <= windowEnd
    )
    .sort((a, b) => a.startTime - b.startTime);
}

export function getActiveLearnerBookings(bookings: Booking[], memberId: string): Booking[] {
  return bookings.filter((b) => b.learnerId === memberId && b.status === 'booked');
}

export function intervalsOverlap(
  startA: number,
  durationMinA: number,
  startB: number,
  durationMinB: number
): boolean {
  const endA = startA + durationMinA * 60 * 1000;
  const endB = startB + durationMinB * 60 * 1000;
  return startA < endB && startB < endA;
}

export function findOverlappingBooking(
  bookings: Booking[],
  memberId: string,
  candidateStart: number,
  candidateDurationMin: number
): Booking | undefined {
  return bookings.find((b) => {
    if (b.status !== 'booked') return false;
    const involvesMember = b.learnerId === memberId || b.mentorId === memberId;
    if (!involvesMember) return false;
    return intervalsOverlap(candidateStart, candidateDurationMin, b.startTime, b.durationMinutes);
  });
}

export function validateSlotBooking(params: {
  member: Member;
  offer: SkillOffer;
  slot: TimeSlot;
  bookings: Booking[];
  now?: number;
}): { ok: boolean; reason?: string } {
  const { member, offer, slot, bookings, now = Date.now() } = params;

  if (offer.mentorId === member.id) {
    return { ok: false, reason: 'You cannot book your own skill offer.' };
  }

  if (slot.bookedByBookingId !== null) {
    return { ok: false, reason: 'This slot is already booked by another learner.' };
  }

  if (slot.startTime <= now) {
    return { ok: false, reason: 'Past slots cannot be booked.' };
  }

  if (slot.startTime > now + SEVEN_DAYS_MS) {
    return { ok: false, reason: 'Bookings are limited to slots within the next 7 days.' };
  }

  const activeBookings = getActiveLearnerBookings(bookings, member.id);
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      reason: `Maximum of ${MAX_ACTIVE_BOOKINGS} active bookings reached. Complete or cancel an existing session first.`,
    };
  }

  if (member.credits < offer.creditCost) {
    return {
      ok: false,
      reason: `Insufficient balance: need ${offer.creditCost} credits, you have ${member.credits}.`,
    };
  }

  const overlap = findOverlappingBooking(bookings, member.id, slot.startTime, offer.durationMinutes);
  if (overlap) {
    return {
      ok: false,
      reason: `Overlaps with your active booking ${overlap.id} at ${formatDateTime(overlap.startTime)}.`,
    };
  }

  return { ok: true };
}

export function calculateRefund(
  creditCost: number,
  startTime: number,
  now: number = Date.now()
): { refundAmount: number; percentage: 100 | 50; isFullRefund: boolean } {
  const diffMs = startTime - now;
  if (diffMs >= 2 * HOUR_MS) {
    return {
      refundAmount: creditCost,
      percentage: 100,
      isFullRefund: true,
    };
  }
  return {
    refundAmount: Math.floor(creditCost * 0.5),
    percentage: 50,
    isFullRefund: false,
  };
}

export function generateUniqueBookingId(seq: number, existingBookings: Booking[]): string {
  let nextSeq = seq;
  const existingIds = new Set(existingBookings.map((b) => b.id));
  while (existingIds.has(`BK-${nextSeq}`)) {
    nextSeq += 1;
  }
  return `BK-${nextSeq}`;
}

export function formatDateTime(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function formatShortDate(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(ts));
}

export function formatTimeOnly(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ts));
}
