import { useMemo, useState } from 'react';
import { Star, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Booking, BookingStatus, Member, SkillOffer } from '../types';
import { calculateRefund, formatDateTime } from '../utils/skillSwap';

interface MySessionsModuleProps {
  bookings: Booking[];
  offers: SkillOffer[];
  members: Member[];
  activeMember: Member;
  onCancelBooking: (bookingId: string) => { ok: boolean; refundAmount?: number; error?: string };
  onRateSession: (bookingId: string, rating: number, note: string) => { ok: boolean; error?: string };
  onBrowseMarketplace: () => void;
}

const STATUS_LABELS: Record<BookingStatus, string> = {
  booked: 'Booked',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export default function MySessionsModule({
  bookings,
  offers,
  members,
  activeMember,
  onCancelBooking,
  onRateSession,
  onBrowseMarketplace,
}: MySessionsModuleProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [ratingDrafts, setRatingDrafts] = useState<Record<string, { stars: number; note: string }>>({});
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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

  const myBookings = useMemo(() => {
    return bookings
      .filter((b) => b.learnerId === activeMember.id)
      .sort((a, b) => {
        if (a.status === 'booked' && b.status !== 'booked') return -1;
        if (a.status !== 'booked' && b.status === 'booked') return 1;
        if (a.status === 'booked' && b.status === 'booked') return a.startTime - b.startTime;
        return b.startTime - a.startTime;
      });
  }, [bookings, activeMember.id]);

  const counts = useMemo(() => {
    return {
      all: myBookings.length,
      booked: myBookings.filter((b) => b.status === 'booked').length,
      completed: myBookings.filter((b) => b.status === 'completed').length,
      cancelled: myBookings.filter((b) => b.status === 'cancelled').length,
    };
  }, [myBookings]);

  const visibleBookings = useMemo(() => {
    if (statusFilter === 'all') return myBookings;
    return myBookings.filter((b) => b.status === statusFilter);
  }, [myBookings, statusFilter]);

  const handleConfirmCancel = (bookingId: string) => {
    const res = onCancelBooking(bookingId);
    setConfirmCancelId(null);
    if (res.ok) {
      setNotice({
        type: 'success',
        text: `Booking ${bookingId} cancelled. ${res.refundAmount ?? 0} credits refunded and slot released.`,
      });
    } else {
      setNotice({
        type: 'error',
        text: res.error ?? 'Failed to cancel session.',
      });
    }
  };

  const handleSubmitRating = (bookingId: string) => {
    const draft = ratingDrafts[bookingId];
    const stars = draft?.stars ?? 0;
    if (stars < 1 || stars > 5) {
      setNotice({ type: 'error', text: 'Please select a star rating between 1 and 5.' });
      return;
    }
    const res = onRateSession(bookingId, stars, draft?.note ?? '');
    if (res.ok) {
      setNotice({
        type: 'success',
        text: `Thank you! Submitted ${stars}/5 rating for ${bookingId}.`,
      });
    } else {
      setNotice({ type: 'error', text: res.error ?? 'Unable to submit rating.' });
    }
  };

  return (
    <section aria-labelledby="sessions-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 id="sessions-heading" className="text-xl sm:text-2xl font-bold text-slate-900">
            My Sessions ({activeMember.name})
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Manage booked, completed, and cancelled sessions. Cancel ≥2 hours ahead for a 100% refund, or 50% rounded down thereafter.
          </p>
        </div>

        {/* Segmented status filter */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {(['all', 'booked', 'completed', 'cancelled'] as const).map((tab) => {
            const active = statusFilter === tab;
            const label = tab === 'all' ? 'All' : STATUS_LABELS[tab];
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  active
                    ? 'bg-white text-blue-700 font-semibold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label} ({counts[tab]})
              </button>
            );
          })}
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className={`rounded-xl p-4 border flex items-center gap-3 ${
            notice.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
          )}
          <p className="text-sm font-medium">{notice.text}</p>
        </div>
      )}

      {visibleBookings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            No {statusFilter === 'all' ? '' : STATUS_LABELS[statusFilter].toLowerCase() + ' '}sessions yet
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Explore the Skill Marketplace to book your next peer learning session.
          </p>
          <button
            type="button"
            onClick={onBrowseMarketplace}
            className="mt-4 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
          >
            Browse Marketplace
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleBookings.map((booking) => {
            const offer = offerMap.get(booking.offerId);
            const mentor = memberMap.get(booking.mentorId);
            const refundPreview = calculateRefund(booking.creditCost, booking.startTime);
            const isConfirmingCancel = confirmCancelId === booking.id;
            const draft = ratingDrafts[booking.id] ?? { stars: 0, note: '' };

            return (
              <article
                key={booking.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-tabular font-semibold text-slate-700">
                        {booking.id}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          booking.status === 'booked'
                            ? 'text-blue-700'
                            : booking.status === 'completed'
                              ? 'text-emerald-700'
                              : 'text-rose-700'
                        }`}
                      >
                        {STATUS_LABELS[booking.status]}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="text-slate-600 font-mono-tabular">
                        {formatDateTime(booking.startTime)}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">
                      {offer?.title ?? 'Skill Session'}
                    </h3>

                    <p className="text-sm text-slate-600">
                      Mentor: <span className="font-medium text-slate-800">{mentor?.name ?? 'Mentor'}</span> ·{' '}
                      {booking.durationMinutes} min ·{' '}
                      <span className="font-semibold text-slate-900 font-mono-tabular">
                        {booking.creditCost} {booking.creditCost === 1 ? 'credit' : 'credits'}
                      </span>
                    </p>
                  </div>

                  {/* Booked Session Action */}
                  {booking.status === 'booked' && !isConfirmingCancel && (
                    <div className="shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setNotice(null);
                          setConfirmCancelId(booking.id);
                        }}
                        className="px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Cancel Session
                      </button>
                    </div>
                  )}
                </div>

                {/* Inline Cancel Refund Confirmation */}
                {booking.status === 'booked' && isConfirmingCancel && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="text-sm">
                      <p className="font-semibold text-slate-900">
                        Confirm Cancellation for {booking.id}?
                      </p>
                      <p className="text-slate-600 mt-0.5">
                        {refundPreview.isFullRefund ? (
                          <>
                            Cancelled ≥2 hours before start: <strong className="text-emerald-700">100% refund ({refundPreview.refundAmount} credits)</strong>.
                          </>
                        ) : (
                          <>
                            Cancelled &lt;2 hours before start: <strong className="text-amber-700">50% rounded-down refund ({refundPreview.refundAmount} credits)</strong>.
                          </>
                        )}{' '}
                        The slot will be released for other learners.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(null)}
                        className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        Keep Booking
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmCancel(booking.id)}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                      >
                        Confirm Cancel (+{refundPreview.refundAmount} cr)
                      </button>
                    </div>
                  </div>
                )}

                {/* Cancelled Summary */}
                {booking.status === 'cancelled' && (
                  <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span>
                      Refunded:{' '}
                      <strong className="font-mono-tabular text-slate-900">
                        {booking.refundAmount ?? 0} credits
                      </strong>
                    </span>
                    {booking.cancelledAt && (
                      <span>Cancelled on {formatDateTime(booking.cancelledAt)}</span>
                    )}
                    <span>Slot released</span>
                  </div>
                )}

                {/* Completed Rating Area (1-5 stars, once only) */}
                {booking.status === 'completed' && (
                  <div className="pt-4 border-t border-slate-100">
                    {typeof booking.rating === 'number' ? (
                      <div className="flex flex-wrap items-center gap-3 text-sm">
                        <span className="font-semibold text-slate-800">Your Rating:</span>
                        <span className="inline-flex items-center gap-1 text-amber-500 font-semibold font-mono-tabular">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              className={`w-4 h-4 ${
                                idx < (booking.rating ?? 0) ? 'fill-amber-500 text-amber-500' : 'text-slate-300'
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                          <span className="ml-1 text-slate-900">{booking.rating} / 5</span>
                        </span>
                        {booking.reviewNote && (
                          <span className="text-slate-600 italic">“{booking.reviewNote}”</span>
                        )}
                        <span className="text-xs text-slate-500">(Submitted)</span>
                      </div>
                    ) : (
                      <div className="bg-blue-50/60 border border-blue-200 rounded-lg p-4 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              Rate this completed session (1–5 stars, once only)
                            </p>
                            <p className="text-xs text-slate-600">
                              Your rating updates the mentor&apos;s Marketplace score.
                            </p>
                          </div>
                          <div className="flex items-center gap-1" role="group" aria-label="Star rating">
                            {[1, 2, 3, 4, 5].map((starVal) => {
                              const selected = draft.stars >= starVal;
                              return (
                                <button
                                  key={starVal}
                                  type="button"
                                  onClick={() =>
                                    setRatingDrafts((prev) => ({
                                      ...prev,
                                      [booking.id]: { ...draft, stars: starVal },
                                    }))
                                  }
                                  aria-label={`Rate ${starVal} out of 5`}
                                  className="p-1.5 rounded-md hover:bg-blue-100 transition-colors cursor-pointer"
                                >
                                  <Star
                                    className={`w-5 h-5 ${
                                      selected ? 'fill-amber-500 text-amber-500' : 'text-slate-400'
                                    }`}
                                  />
                                </button>
                              );
                            })}
                            <span className="ml-2 text-xs font-mono-tabular font-semibold text-slate-700">
                              {draft.stars > 0 ? `${draft.stars}/5` : 'Select'}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={draft.note}
                            onChange={(e) =>
                              setRatingDrafts((prev) => ({
                                ...prev,
                                [booking.id]: { ...draft, note: e.target.value },
                              }))
                            }
                            placeholder="Optional short feedback for your mentor..."
                            className="flex-1 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                          />
                          <button
                            type="button"
                            onClick={() => handleSubmitRating(booking.id)}
                            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Submit Rating
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
