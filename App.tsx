import { useEffect, useMemo, useState } from 'react';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import MarketplaceModule from './components/MarketplaceModule';
import WalletModule from './components/WalletModule';
import BookingModule from './components/BookingModule';
import MySessionsModule from './components/MySessionsModule';
import MentorDeskModule from './components/MentorDeskModule';
import {
  Booking,
  ModuleId,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
  WalletTransaction,
} from './types';
import {
  SEVEN_DAYS_MS,
  calculateRefund,
  generateUniqueBookingId,
  getActiveLearnerBookings,
  getFuture7DayOpenSlots,
  intervalsOverlap,
  loadState,
  resetDemoState,
  saveState,
  validateSlotBooking,
} from './utils/skillSwap';

export default function App() {
  const [state, setState] = useState<SkillSwapState>(() => loadState());
  const [activeModule, setActiveModule] = useState<ModuleId>('marketplace');
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const activeMember = useMemo(
    () => state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0],
    [state.members, state.activeMemberId]
  );

  const activeBookingsCount = useMemo(
    () => getActiveLearnerBookings(state.bookings, activeMember.id).length,
    [state.bookings, activeMember.id]
  );

  const totalOpenSlotsCount = useMemo(() => {
    const now = Date.now();
    return state.offers.reduce(
      (sum, o) => sum + getFuture7DayOpenSlots(o.id, state.slots, now).length,
      0
    );
  }, [state.offers, state.slots]);

  const handleSwitchMember = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      activeMemberId: memberId,
    }));
  };

  const handleSelectOfferToBook = (offerId: string) => {
    setSelectedOfferId(offerId);
    setActiveModule('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookSlot = (
    offerId: string,
    slotId: string
  ): { ok: boolean; bookingId?: string; error?: string } => {
    const now = Date.now();
    const member = state.members.find((m) => m.id === state.activeMemberId);
    const offer = state.offers.find((o) => o.id === offerId);
    const slot = state.slots.find((s) => s.id === slotId && s.offerId === offerId);

    if (!member || !offer || !slot) {
      return { ok: false, error: 'Selected offer or slot could not be found.' };
    }

    const check = validateSlotBooking({
      member,
      offer,
      slot,
      bookings: state.bookings,
      now,
    });
    if (!check.ok) {
      return { ok: false, error: check.reason };
    }

    const mentor = state.members.find((m) => m.id === offer.mentorId);
    const bookingId = generateUniqueBookingId(state.bookingSeq, state.bookings);

    const newBooking: Booking = {
      id: bookingId,
      offerId: offer.id,
      slotId: slot.id,
      learnerId: member.id,
      mentorId: offer.mentorId,
      startTime: slot.startTime,
      durationMinutes: offer.durationMinutes,
      creditCost: offer.creditCost,
      status: 'booked',
      createdAt: now,
      rating: null,
    };

    const debitTx: WalletTransaction = {
      id: `tx-${bookingId}-debit-${now}`,
      memberId: member.id,
      type: 'booking',
      amount: -offer.creditCost,
      description: `Booked "${offer.title}" with ${mentor?.name ?? 'Mentor'}`,
      bookingId,
      timestamp: now,
    };

    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === member.id ? { ...m, credits: m.credits - offer.creditCost } : m
      ),
      slots: prev.slots.map((s) =>
        s.id === slot.id ? { ...s, bookedByBookingId: bookingId } : s
      ),
      bookings: [...prev.bookings, newBooking],
      transactions: [...prev.transactions, debitTx],
      bookingSeq: prev.bookingSeq + 1,
    }));

    return { ok: true, bookingId };
  };

  const handleCancelBooking = (
    bookingId: string
  ): { ok: boolean; refundAmount?: number; error?: string } => {
    const now = Date.now();
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) {
      return { ok: false, error: 'Booking not found.' };
    }
    if (booking.learnerId !== state.activeMemberId) {
      return { ok: false, error: 'You can only cancel your own bookings.' };
    }
    if (booking.status !== 'booked') {
      return { ok: false, error: 'Only booked sessions can be cancelled.' };
    }

    const offer = state.offers.find((o) => o.id === booking.offerId);
    const { refundAmount, percentage } = calculateRefund(booking.creditCost, booking.startTime, now);

    const refundTx: WalletTransaction = {
      id: `tx-${bookingId}-refund-${now}`,
      memberId: booking.learnerId,
      type: 'refund',
      amount: refundAmount,
      description: `${percentage}% refund for cancelled "${offer?.title ?? 'Skill Session'}"`,
      bookingId,
      timestamp: now,
    };

    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === booking.learnerId ? { ...m, credits: m.credits + refundAmount } : m
      ),
      slots: prev.slots.map((s) =>
        s.id === booking.slotId ? { ...s, bookedByBookingId: null } : s
      ),
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, status: 'cancelled', cancelledAt: now, refundAmount }
          : b
      ),
      transactions: [...prev.transactions, refundTx],
    }));

    return { ok: true, refundAmount };
  };

  const handleRateSession = (
    bookingId: string,
    rating: number,
    note: string
  ): { ok: boolean; error?: string } => {
    if (rating < 1 || rating > 5) {
      return { ok: false, error: 'Rating must be between 1 and 5.' };
    }
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) {
      return { ok: false, error: 'Booking not found.' };
    }
    if (booking.learnerId !== state.activeMemberId) {
      return { ok: false, error: 'Only the learner can rate this session.' };
    }
    if (booking.status !== 'completed') {
      return { ok: false, error: 'Sessions can only be rated after completion.' };
    }
    if (typeof booking.rating === 'number') {
      return { ok: false, error: 'This session has already been rated.' };
    }

    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, rating, reviewNote: note.trim() || undefined }
          : b
      ),
    }));

    return { ok: true };
  };

  const handleCreateOffer = (input: {
    title: string;
    category: SkillCategory;
    level: SkillLevel;
    durationMinutes: number;
    creditCost: number;
    description: string;
    initialSlotTime?: number;
  }): { ok: boolean; error?: string } => {
    const now = Date.now();
    if (input.creditCost < 1 || input.creditCost > 5) {
      return { ok: false, error: 'Credit cost must be between 1 and 5 credits.' };
    }

    if (typeof input.initialSlotTime === 'number') {
      if (input.initialSlotTime <= now) {
        return { ok: false, error: 'Initial slot must be in the future.' };
      }
      if (input.initialSlotTime > now + SEVEN_DAYS_MS) {
        return { ok: false, error: 'Initial slot must be within the next 7 days.' };
      }
    }

    const offerId = `offer-${now}`;
    const newOffer: SkillOffer = {
      id: offerId,
      title: input.title,
      mentorId: state.activeMemberId,
      category: input.category,
      level: input.level,
      durationMinutes: input.durationMinutes,
      creditCost: input.creditCost,
      description: input.description,
      baseRatingSum: 0,
      baseRatingCount: 0,
    };

    const newSlots: TimeSlot[] =
      typeof input.initialSlotTime === 'number'
        ? [
            {
              id: `slot-${now}`,
              offerId,
              startTime: input.initialSlotTime,
              bookedByBookingId: null,
            },
          ]
        : [];

    setState((prev) => ({
      ...prev,
      offers: [newOffer, ...prev.offers],
      slots: [...prev.slots, ...newSlots],
    }));

    return { ok: true };
  };

  const handleAddSlot = (
    offerId: string,
    startTime: number
  ): { ok: boolean; error?: string } => {
    const now = Date.now();
    const offer = state.offers.find((o) => o.id === offerId);
    if (!offer || offer.mentorId !== state.activeMemberId) {
      return { ok: false, error: 'You can only add slots to your own skill offers.' };
    }
    if (startTime <= now) {
      return { ok: false, error: 'Slot start time must be in the future.' };
    }
    if (startTime > now + SEVEN_DAYS_MS) {
      return { ok: false, error: 'Slot must be scheduled within the next 7 days.' };
    }

    // Prevent overlapping slots across all of this mentor's offers
    const mentorOfferIds = new Set(
      state.offers.filter((o) => o.mentorId === state.activeMemberId).map((o) => o.id)
    );
    const hasOverlap = state.slots.some((s) => {
      if (!mentorOfferIds.has(s.offerId)) return false;
      const existingOffer = state.offers.find((o) => o.id === s.offerId);
      if (!existingOffer) return false;
      return intervalsOverlap(startTime, offer.durationMinutes, s.startTime, existingOffer.durationMinutes);
    });

    if (hasOverlap) {
      return {
        ok: false,
        error: 'This time overlaps with another slot you already published.',
      };
    }

    const newSlot: TimeSlot = {
      id: `slot-${now}-${Math.floor(Math.random() * 1000)}`,
      offerId,
      startTime,
      bookedByBookingId: null,
    };

    setState((prev) => ({
      ...prev,
      slots: [...prev.slots, newSlot],
    }));

    return { ok: true };
  };

  const handleCompleteBooking = (bookingId: string): { ok: boolean; error?: string } => {
    const now = Date.now();
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) {
      return { ok: false, error: 'Booking not found.' };
    }
    if (booking.mentorId !== state.activeMemberId) {
      return { ok: false, error: 'Only the mentor can mark this session completed.' };
    }
    if (booking.status !== 'booked') {
      return { ok: false, error: 'Only active booked sessions can be marked completed.' };
    }
    if (now < booking.startTime) {
      return {
        ok: false,
        error: 'Completion is allowed only after the session start time.',
      };
    }

    const offer = state.offers.find((o) => o.id === booking.offerId);
    const learner = state.members.find((m) => m.id === booking.learnerId);

    const earningTx: WalletTransaction = {
      id: `tx-${bookingId}-earn-${now}`,
      memberId: booking.mentorId,
      type: 'earning',
      amount: booking.creditCost,
      description: `Mentor earning from "${offer?.title ?? 'Skill Session'}" (${learner?.name ?? 'Learner'})`,
      bookingId,
      timestamp: now,
    };

    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === booking.mentorId ? { ...m, credits: m.credits + booking.creditCost } : m
      ),
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, status: 'completed', completedAt: now } : b
      ),
      transactions: [...prev.transactions, earningTx],
    }));

    return { ok: true };
  };

  const handleResetDemo = () => {
    const fresh = resetDemoState();
    setState(fresh);
    setSelectedOfferId(null);
    setActiveModule('marketplace');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeModule={activeModule}
        onSelectModule={(mod) => setActiveModule(mod)}
        members={state.members}
        activeMember={activeMember}
        onSwitchMember={handleSwitchMember}
      />

      {activeModule === 'marketplace' && (
        <HeroBanner
          activeMember={activeMember}
          totalOffers={state.offers.length}
          activeBookingsCount={activeBookingsCount}
          openSlotsCount={totalOpenSlotsCount}
          onNavigate={setActiveModule}
          onResetDemo={handleResetDemo}
        />
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeModule === 'marketplace' && (
          <MarketplaceModule
            offers={state.offers}
            members={state.members}
            slots={state.slots}
            bookings={state.bookings}
            activeMember={activeMember}
            onSelectOfferToBook={handleSelectOfferToBook}
          />
        )}

        {activeModule === 'wallet' && (
          <WalletModule
            activeMember={activeMember}
            members={state.members}
            transactions={state.transactions}
            onSwitchMember={handleSwitchMember}
          />
        )}

        {activeModule === 'booking' && (
          <BookingModule
            offers={state.offers}
            members={state.members}
            slots={state.slots}
            bookings={state.bookings}
            activeMember={activeMember}
            selectedOfferId={selectedOfferId}
            onSelectOfferId={setSelectedOfferId}
            onBookSlot={handleBookSlot}
            onGoToSessions={() => setActiveModule('sessions')}
          />
        )}

        {activeModule === 'sessions' && (
          <MySessionsModule
            bookings={state.bookings}
            offers={state.offers}
            members={state.members}
            activeMember={activeMember}
            onCancelBooking={handleCancelBooking}
            onRateSession={handleRateSession}
            onBrowseMarketplace={() => setActiveModule('marketplace')}
          />
        )}

        {activeModule === 'mentor' && (
          <MentorDeskModule
            activeMember={activeMember}
            members={state.members}
            offers={state.offers}
            slots={state.slots}
            bookings={state.bookings}
            onCreateOffer={handleCreateOffer}
            onAddSlot={handleAddSlot}
            onCompleteBooking={handleCompleteBooking}
          />
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            SkillSwap – Peer Skill Exchange &amp; Time-Credit Platform · Roll Number: 2601010031
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveModule('marketplace')}
              className="hover:text-blue-700 transition-colors cursor-pointer"
            >
              Marketplace
            </button>
            <button
              type="button"
              onClick={() => setActiveModule('wallet')}
              className="hover:text-blue-700 transition-colors cursor-pointer"
            >
              Credit Wallet
            </button>
            <button
              type="button"
              onClick={() => setActiveModule('booking')}
              className="hover:text-blue-700 transition-colors cursor-pointer"
            >
              Session Booking
            </button>
            <button
              type="button"
              onClick={() => setActiveModule('sessions')}
              className="hover:text-blue-700 transition-colors cursor-pointer"
            >
              My Sessions
            </button>
            <button
              type="button"
              onClick={() => setActiveModule('mentor')}
              className="hover:text-blue-700 transition-colors cursor-pointer"
            >
              Mentor Desk
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
