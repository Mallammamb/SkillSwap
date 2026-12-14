import { FormEvent, useMemo, useState } from 'react';
import { Plus, CheckCircle2, AlertCircle, CalendarPlus, Clock } from 'lucide-react';
import {
  Booking,
  Member,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  TimeSlot,
} from '../types';
import {
  SEVEN_DAYS_MS,
  formatDateTime,
  getFuture7DayOpenSlots,
} from '../utils/skillSwap';

interface MentorDeskModuleProps {
  activeMember: Member;
  members: Member[];
  offers: SkillOffer[];
  slots: TimeSlot[];
  bookings: Booking[];
  onCreateOffer: (input: {
    title: string;
    category: SkillCategory;
    level: SkillLevel;
    durationMinutes: number;
    creditCost: number;
    description: string;
    initialSlotTime?: number;
  }) => { ok: boolean; error?: string };
  onAddSlot: (offerId: string, startTime: number) => { ok: boolean; error?: string };
  onCompleteBooking: (bookingId: string) => { ok: boolean; error?: string };
}

const CATEGORIES: SkillCategory[] = [
  'Engineering',
  'Design',
  'Data & AI',
  'Product',
  'Communication',
  'Music & Audio',
];

const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

function getDefaultDatetimeLocal(): string {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  tomorrow.setHours(15, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}T${pad(tomorrow.getHours())}:${pad(tomorrow.getMinutes())}`;
}

export default function MentorDeskModule({
  activeMember,
  members,
  offers,
  slots,
  bookings,
  onCreateOffer,
  onAddSlot,
  onCompleteBooking,
}: MentorDeskModuleProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Engineering');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [creditCost, setCreditCost] = useState(3);
  const [description, setDescription] = useState('');
  const [initialSlotLocal, setInitialSlotLocal] = useState(getDefaultDatetimeLocal);

  const myOffers = useMemo(
    () => offers.filter((o) => o.mentorId === activeMember.id),
    [offers, activeMember.id]
  );

  const [slotOfferId, setSlotOfferId] = useState<string>(() => myOffers[0]?.id ?? '');
  const [newSlotLocal, setNewSlotLocal] = useState(getDefaultDatetimeLocal);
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

  // Display mentor bookings sorted strictly by session start time (ascending)
  const mentorBookings = useMemo(() => {
    return bookings
      .filter((b) => b.mentorId === activeMember.id)
      .sort((a, b) => a.startTime - b.startTime);
  }, [bookings, activeMember.id]);

  const activeSlotOfferId = myOffers.some((o) => o.id === slotOfferId)
    ? slotOfferId
    : myOffers[0]?.id ?? '';

  const handleOfferSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setNotice({ type: 'error', text: 'Please enter both a skill title and description.' });
      return;
    }

    let parsedSlotTime: number | undefined;
    if (initialSlotLocal) {
      const ts = new Date(initialSlotLocal).getTime();
      if (Number.isNaN(ts)) {
        setNotice({ type: 'error', text: 'Invalid initial slot date/time.' });
        return;
      }
      parsedSlotTime = ts;
    }

    const res = onCreateOffer({
      title: title.trim(),
      category,
      level,
      durationMinutes,
      creditCost,
      description: description.trim(),
      initialSlotTime: parsedSlotTime,
    });

    if (res.ok) {
      setTitle('');
      setDescription('');
      setNotice({
        type: 'success',
        text: `Published skill offer "${title.trim()}" to the Marketplace.`,
      });
    } else {
      setNotice({ type: 'error', text: res.error ?? 'Could not create skill offer.' });
    }
  };

  const handleAddSlotSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeSlotOfferId) {
      setNotice({ type: 'error', text: 'Create or select a skill offer first.' });
      return;
    }
    const ts = new Date(newSlotLocal).getTime();
    if (Number.isNaN(ts)) {
      setNotice({ type: 'error', text: 'Please select a valid date and time.' });
      return;
    }

    const res = onAddSlot(activeSlotOfferId, ts);
    if (res.ok) {
      setNotice({
        type: 'success',
        text: `Added open slot for ${formatDateTime(ts)}.`,
      });
    } else {
      setNotice({ type: 'error', text: res.error ?? 'Failed to add slot.' });
    }
  };

  const handleMarkComplete = (bookingId: string) => {
    const res = onCompleteBooking(bookingId);
    if (res.ok) {
      setNotice({
        type: 'success',
        text: `Booking ${bookingId} marked completed! Credits awarded to ${activeMember.name}.`,
      });
    } else {
      setNotice({ type: 'error', text: res.error ?? 'Could not complete booking.' });
    }
  };

  const now = Date.now();
  const maxDate = new Date(now + SEVEN_DAYS_MS);
  const toLocalInputString = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const minInput = toLocalInputString(new Date(now + 10 * 60 * 1000));
  const maxInput = toLocalInputString(maxDate);

  return (
    <section aria-labelledby="mentor-heading" className="space-y-8">
      <div>
        <h2 id="mentor-heading" className="text-xl sm:text-2xl font-bold text-slate-900">
          Mentor Desk ({activeMember.name})
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Create skill offers (1–5 credits), publish open 7-day slots, and complete started sessions to earn credits.
        </p>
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

      {/* Bookings Sorted by Session Start Time */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Mentor Bookings (Sorted by Start Time)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Completion is unlocked only after the session start time; credits are awarded upon completion.
            </p>
          </div>
          <span className="text-xs font-mono-tabular font-semibold text-slate-600">
            {mentorBookings.length} total bookings
          </span>
        </div>

        {mentorBookings.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No learners have booked your skill offers yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Start Time</th>
                  <th className="py-3 px-4">Booking ID</th>
                  <th className="py-3 px-4">Skill Offer</th>
                  <th className="py-3 px-4">Learner</th>
                  <th className="py-3 px-4">Payout</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {mentorBookings.map((b) => {
                  const offer = offerMap.get(b.offerId);
                  const learner = memberMap.get(b.learnerId);
                  const canComplete = b.status === 'booked' && now >= b.startTime;

                  return (
                    <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5 font-mono-tabular text-xs font-semibold text-slate-800 whitespace-nowrap">
                        {formatDateTime(b.startTime)}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                        {b.id}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-900 min-w-[180px]">
                        {offer?.title ?? 'Skill Session'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        {learner?.name ?? 'Learner'}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular font-semibold text-blue-700 whitespace-nowrap">
                        +{b.creditCost} cr
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            b.status === 'booked'
                              ? 'text-blue-700'
                              : b.status === 'completed'
                                ? 'text-emerald-700'
                                : 'text-rose-700'
                          }`}
                        >
                          {b.status === 'booked'
                            ? 'Booked'
                            : b.status === 'completed'
                              ? 'Completed'
                              : 'Cancelled'}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {b.status === 'booked' ? (
                          canComplete ? (
                            <button
                              type="button"
                              onClick={() => handleMarkComplete(b.id)}
                              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer"
                            >
                              Mark Completed (+{b.creditCost} cr)
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled
                              title="Session cannot be completed before its start time"
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-400 bg-slate-100 border border-slate-200 rounded-lg cursor-not-allowed"
                            >
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                              Starts Later
                            </button>
                          )
                        ) : b.status === 'completed' ? (
                          <span className="text-xs font-medium text-emerald-700">
                            Credits Awarded
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">Cancelled</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Skill Offer & Add Available Slots */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form 1: Create New Skill Offer */}
        <form
          onSubmit={handleOfferSubmit}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-blue-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900">Create New Skill Offer</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="offer-title" className="block text-xs font-semibold text-slate-700 mb-1">
                Skill Title
              </label>
              <input
                id="offer-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Next.js App Router & Performance Audit"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label htmlFor="offer-category" className="block text-xs font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                id="offer-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="offer-level" className="block text-xs font-semibold text-slate-700 mb-1">
                Level
              </label>
              <select
                id="offer-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as SkillLevel)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600"
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="offer-duration" className="block text-xs font-semibold text-slate-700 mb-1">
                Duration
              </label>
              <select
                id="offer-duration"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600"
              >
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>

            <div>
              <label htmlFor="offer-cost" className="block text-xs font-semibold text-slate-700 mb-1">
                Credit Cost (1–5 credits)
              </label>
              <select
                id="offer-cost"
                value={creditCost}
                onChange={(e) => setCreditCost(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600 font-mono-tabular"
              >
                {[1, 2, 3, 4, 5].map((c) => (
                  <option key={c} value={c}>
                    {c} {c === 1 ? 'credit' : 'credits'}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="offer-desc" className="block text-xs font-semibold text-slate-700 mb-1">
                Session Description
              </label>
              <textarea
                id="offer-desc"
                rows={2}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will learners practice or leave with after this session?"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="offer-initial-slot" className="block text-xs font-semibold text-slate-700 mb-1">
                First Available Slot (Optional, Next 7 Days)
              </label>
              <input
                id="offer-initial-slot"
                type="datetime-local"
                min={minInput}
                max={maxInput}
                value={initialSlotLocal}
                onChange={(e) => setInitialSlotLocal(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600 font-mono-tabular"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
          >
            Publish Skill Offer
          </button>
        </form>

        {/* Form 2: Add Available Slots to Existing Offers */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleAddSlotSubmit}
            className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <CalendarPlus className="w-5 h-5 text-blue-600" aria-hidden="true" />
              <h3 className="text-base font-bold text-slate-900">Add Available Slot</h3>
            </div>

            {myOffers.length === 0 ? (
              <p className="text-sm text-slate-600">
                Create a skill offer first to publish time slots.
              </p>
            ) : (
              <>
                <div>
                  <label htmlFor="slot-offer-select" className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Skill Offer
                  </label>
                  <select
                    id="slot-offer-select"
                    value={activeSlotOfferId}
                    onChange={(e) => setSlotOfferId(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600"
                  >
                    {myOffers.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.title} ({o.creditCost} cr)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="slot-datetime" className="block text-xs font-semibold text-slate-700 mb-1">
                    Slot Date &amp; Time (Next 7 Days)
                  </label>
                  <input
                    id="slot-datetime"
                    type="datetime-local"
                    required
                    min={minInput}
                    max={maxInput}
                    value={newSlotLocal}
                    onChange={(e) => setNewSlotLocal(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600 font-mono-tabular"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full px-4 py-2.5 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer"
                >
                  Add Open Slot
                </button>
              </>
            )}
          </form>

          {/* Summary of Mentor's Offers & Open Slot Counts */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Your Published Offers ({myOffers.length})
            </h3>
            {myOffers.length === 0 ? (
              <p className="text-xs text-slate-500">You have not published any offers yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {myOffers.map((offer) => {
                  const openCount = getFuture7DayOpenSlots(offer.id, slots, now).length;
                  return (
                    <li key={offer.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{offer.title}</p>
                        <p className="text-xs text-slate-500">
                          {offer.creditCost} cr · {offer.durationMinutes} min · {offer.level}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-semibold whitespace-nowrap shrink-0 font-mono-tabular ${
                          openCount === 0 ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {openCount === 0 ? 'Fully Booked' : `${openCount} open`}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
