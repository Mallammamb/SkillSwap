import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, AlertCircle, Clock, ShieldCheck } from 'lucide-react';
import { Booking, Member, SkillOffer, TimeSlot } from '../types';
import {
  MAX_ACTIVE_BOOKINGS,
  SEVEN_DAYS_MS,
  formatDateTime,
  formatShortDate,
  formatTimeOnly,
  getActiveLearnerBookings,
  getOfferRating,
  validateSlotBooking,
} from '../utils/skillSwap';

interface BookingModuleProps {
  offers: SkillOffer[];
  members: Member[];
  slots: TimeSlot[];
  bookings: Booking[];
  activeMember: Member;
  selectedOfferId: string | null;
  onSelectOfferId: (offerId: string | null) => void;
  onBookSlot: (offerId: string, slotId: string) => { ok: boolean; bookingId?: string; error?: string };
  onGoToSessions: () => void;
}

export default function BookingModule({
  offers,
  members,
  slots,
  bookings,
  activeMember,
  selectedOfferId,
  onSelectOfferId,
  onBookSlot,
  onGoToSessions,
}: BookingModuleProps) {
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    bookingId?: string;
  } | null>(null);

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  const offerMap = useMemo(() => {
    const map = new Map<string, SkillOffer>();
    offers.forEach((o) => map.set(o.id, o));
    return map;
  }, [offers]);

  const activeBookings = useMemo(
    () => getActiveLearnerBookings(bookings, activeMember.id),
    [bookings, activeMember.id]
  );

  // Filter future slots within the next 7 days
  const futureSlots = useMemo(() => {
    const now = Date.now();
    const windowEnd = now + SEVEN_DAYS_MS;

    return slots
      .filter((slot) => {
        if (slot.startTime <= now || slot.startTime > windowEnd) return false;
        if (selectedOfferId && slot.offerId !== selectedOfferId) return false;
        return offerMap.has(slot.offerId);
      })
      .sort((a, b) => a.startTime - b.startTime);
  }, [slots, selectedOfferId, offerMap]);

  const handleBook = (offerId: string, slotId: string) => {
    const result = onBookSlot(offerId, slotId);
    if (result.ok && result.bookingId) {
      setFeedback({
        type: 'success',
        bookingId: result.bookingId,
        message: `Session confirmed! Booking ID ${result.bookingId} created and credits deducted.`,
      });
    } else {
      setFeedback({
        type: 'error',
        message: result.error ?? 'Could not complete booking.',
      });
    }
  };

  const selectedOffer = selectedOfferId ? offerMap.get(selectedOfferId) : null;

  return (
    <section aria-labelledby="booking-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 id="booking-heading" className="text-xl sm:text-2xl font-bold text-slate-900">
            Session Booking (Next 7 Days)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Select a future slot within the next 7 days. One learner per slot; credits are deducted immediately.
          </p>
        </div>
      </div>

      {/* Booking Guards Status Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Your Credit Balance</p>
            <p className="mt-1 text-lg font-bold text-blue-700 font-mono-tabular">
              {activeMember.credits} credits
            </p>
          </div>
          <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" aria-hidden="true" />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Active Bookings Limit</p>
            <p
              className={`mt-1 text-lg font-bold font-mono-tabular ${
                activeBookings.length >= MAX_ACTIVE_BOOKINGS ? 'text-rose-700' : 'text-slate-900'
              }`}
            >
              {activeBookings.length} / {MAX_ACTIVE_BOOKINGS}
            </p>
          </div>
          <Calendar className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <label htmlFor="booking-offer-filter" className="block text-xs font-medium text-slate-500">
            Filter by Skill Offer
          </label>
          <select
            id="booking-offer-filter"
            value={selectedOfferId ?? ''}
            onChange={(e) => {
              setFeedback(null);
              onSelectOfferId(e.target.value || null);
            }}
            className="mt-1 w-full text-sm font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="">All Skill Offers ({offers.length})</option>
            {offers.map((o) => {
              const mentor = memberMap.get(o.mentorId);
              return (
                <option key={o.id} value={o.id}>
                  {o.title} — {mentor?.name ?? 'Mentor'} ({o.creditCost} cr)
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Confirmation or Validation Feedback */}
      {feedback && (
        <div
          role="status"
          className={`rounded-xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-start gap-3">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div>
              <p className="text-sm font-semibold">{feedback.message}</p>
              {feedback.bookingId && (
                <p className="text-xs mt-0.5 text-emerald-800">
                  Your slot is reserved under unique ID <span className="font-mono-tabular font-semibold">{feedback.bookingId}</span>.
                </p>
              )}
            </div>
          </div>
          {feedback.type === 'success' && (
            <button
              type="button"
              onClick={onGoToSessions}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View in My Sessions
            </button>
          )}
        </div>
      )}

      {/* Selected Offer Summary if filtered */}
      {selectedOffer && (
        <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Selected Offer · {selectedOffer.category} · {selectedOffer.level}
            </p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">{selectedOffer.title}</h3>
            <p className="mt-1 text-sm text-slate-600">
              Mentor: {memberMap.get(selectedOffer.mentorId)?.name} · {selectedOffer.durationMinutes} min ·{' '}
              <span className="font-semibold text-slate-900 font-mono-tabular">
                {selectedOffer.creditCost} {selectedOffer.creditCost === 1 ? 'credit' : 'credits'}
              </span>{' '}
              · ★ {getOfferRating(selectedOffer, bookings).average.toFixed(1)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectOfferId(null)}
            className="px-3.5 py-2 text-xs font-semibold text-blue-700 bg-white border border-blue-200 hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Show All Offers
          </button>
        </div>
      )}

      {/* Future Slots List */}
      {futureSlots.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            No future slots in the next 7 days
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {selectedOffer
              ? 'This skill offer is currently fully booked for the next 7 days.'
              : 'Add new slots in the Mentor Desk or check back later.'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              7-Day Schedule ({futureSlots.length} slots)
            </h3>
            <span className="text-xs text-slate-500">
              Past slots are automatically excluded
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {futureSlots.map((slot) => {
              const offer = offerMap.get(slot.offerId)!;
              const mentor = memberMap.get(offer.mentorId);
              const validation = validateSlotBooking({
                member: activeMember,
                offer,
                slot,
                bookings,
              });
              const isBooked = slot.bookedByBookingId !== null;
              const isBookedByMe =
                isBooked &&
                bookings.some(
                  (b) => b.id === slot.bookedByBookingId && b.learnerId === activeMember.id
                );

              return (
                <div
                  key={slot.id}
                  className="p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-semibold text-blue-700 font-mono-tabular">
                        {formatShortDate(slot.startTime)} · {formatTimeOnly(slot.startTime)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        {offer.durationMinutes} min
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {offer.category} · {offer.level}
                      </span>
                    </div>

                    <p className="text-base font-bold text-slate-900">{offer.title}</p>

                    <p className="text-sm text-slate-600">
                      Mentor: <span className="font-medium text-slate-800">{mentor?.name ?? 'Mentor'}</span>
                      {offer.mentorId === activeMember.id ? ' (You)' : ''} ·{' '}
                      <span className="font-semibold text-slate-900 font-mono-tabular">
                        {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                      </span>
                    </p>

                    {!validation.ok && !isBooked && (
                      <p className="text-xs text-amber-700 font-medium pt-0.5">
                        {validation.reason}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {isBooked ? (
                      <span className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 border border-slate-200 rounded-lg whitespace-nowrap">
                        {isBookedByMe
                          ? `Booked by You (${slot.bookedByBookingId})`
                          : 'Slot Taken'}
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!validation.ok}
                        onClick={() => handleBook(offer.id, slot.id)}
                        title={validation.ok ? `Book for ${offer.creditCost} credits` : validation.reason}
                        className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                          validation.ok
                            ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                            : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                        }`}
                      >
                        Confirm Booking ({offer.creditCost} cr)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
