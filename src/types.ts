export type ModuleId = 'marketplace' | 'wallet' | 'booking' | 'sessions' | 'mentor';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SkillCategory =
  | 'Engineering'
  | 'Design'
  | 'Data & AI'
  | 'Product'
  | 'Communication'
  | 'Music & Audio';

export interface Member {
  id: string;
  name: string;
  title: string;
  initials: string;
  bio: string;
  credits: number;
}

export interface SkillOffer {
  id: string;
  title: string;
  mentorId: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMinutes: number;
  creditCost: number; // 1 to 5 credits
  description: string;
  baseRatingSum: number;
  baseRatingCount: number;
}

export interface TimeSlot {
  id: string;
  offerId: string;
  startTime: number; // Unix timestamp in ms
  bookedByBookingId: string | null;
}

export type BookingStatus = 'booked' | 'completed' | 'cancelled';

export interface Booking {
  id: string; // Unique booking ID e.g. BK-1001
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  startTime: number;
  durationMinutes: number;
  creditCost: number;
  status: BookingStatus;
  createdAt: number;
  cancelledAt?: number;
  refundAmount?: number;
  completedAt?: number;
  rating?: number | null; // 1 to 5, submitted once
  reviewNote?: string;
}

export type TransactionType = 'starting' | 'booking' | 'refund' | 'earning';

export interface WalletTransaction {
  id: string;
  memberId: string;
  type: TransactionType;
  amount: number; // positive for credit, negative for debit
  description: string;
  bookingId?: string;
  timestamp: number;
}

export interface SkillSwapState {
  members: Member[];
  activeMemberId: string;
  offers: SkillOffer[];
  slots: TimeSlot[];
  bookings: Booking[];
  transactions: WalletTransaction[];
  bookingSeq: number;
}
