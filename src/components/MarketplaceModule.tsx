import { useMemo, useState } from 'react';
import { Search, Star, Clock, ArrowRight } from 'lucide-react';
import { Booking, Member, SkillCategory, SkillLevel, SkillOffer, TimeSlot } from '../types';
import { getFuture7DayOpenSlots, getOfferRating } from '../utils/skillSwap';

interface MarketplaceModuleProps {
  offers: SkillOffer[];
  members: Member[];
  slots: TimeSlot[];
  bookings: Booking[];
  activeMember: Member;
  onSelectOfferToBook: (offerId: string) => void;
}

const CATEGORIES: ('All' | SkillCategory)[] = [
  'All',
  'Engineering',
  'Design',
  'Data & AI',
  'Product',
  'Communication',
  'Music & Audio',
];

const LEVELS: ('All' | SkillLevel)[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];

type SortOption = 'rating-desc' | 'cost-asc' | 'cost-desc';

export default function MarketplaceModule({
  offers,
  members,
  slots,
  bookings,
  activeMember,
  onSelectOfferToBook,
}: MarketplaceModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [sortBy, setSortBy] = useState<SortOption>('rating-desc');

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    members.forEach((m) => map.set(m.id, m));
    return map;
  }, [members]);

  const enrichedOffers = useMemo(() => {
    const now = Date.now();
    return offers.map((offer) => {
      const mentor = memberMap.get(offer.mentorId);
      const rating = getOfferRating(offer, bookings);
      const openSlots = getFuture7DayOpenSlots(offer.id, slots, now);
      return {
        offer,
        mentorName: mentor?.name ?? 'Unknown Mentor',
        mentorTitle: mentor?.title ?? '',
        rating,
        openSlotsCount: openSlots.length,
        isOwnOffer: offer.mentorId === activeMember.id,
        isFullyBooked: openSlots.length === 0,
      };
    });
  }, [offers, memberMap, bookings, slots, activeMember.id]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedOffers
      .filter((item) => {
        if (selectedCategory !== 'All' && item.offer.category !== selectedCategory) return false;
        if (selectedLevel !== 'All' && item.offer.level !== selectedLevel) return false;
        if (q) {
          const haystack = `${item.offer.title} ${item.offer.description} ${item.mentorName} ${item.offer.category}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'cost-asc') return a.offer.creditCost - b.offer.creditCost;
        if (sortBy === 'cost-desc') return b.offer.creditCost - a.offer.creditCost;
        return b.rating.average - a.rating.average || b.rating.count - a.rating.count;
      });
  }, [enrichedOffers, searchQuery, selectedCategory, selectedLevel, sortBy]);

  return (
    <section aria-labelledby="marketplace-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 id="marketplace-heading" className="text-xl sm:text-2xl font-bold text-slate-900">
            Skill Marketplace
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Browse {offers.length} peer skill offers. Sessions cost 1–5 credits and open slots span the next 7 days.
          </p>
        </div>
        <p className="text-sm text-slate-500 font-mono-tabular">
          Showing {filteredOffers.length} of {offers.length} offers
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills, mentors, or topics..."
              aria-label="Search skill offers"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="level-filter" className="sr-only">
              Filter by level
            </label>
            <select
              id="level-filter"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as 'All' | SkillLevel)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl === 'All' ? 'All Levels' : lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label htmlFor="sort-offers" className="sr-only">
              Sort skill offers
            </label>
            <select
              id="sort-offers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600"
            >
              <option value="rating-desc">Sort: Highest Rated</option>
              <option value="cost-asc">Sort: Cost (Low to High)</option>
              <option value="cost-desc">Sort: Cost (High to Low)</option>
            </select>
          </div>
        </div>

        {/* Category segmented buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Offer Grid */}
      {filteredOffers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-base font-semibold text-slate-900">No matching skill offers found</p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing your search query or switching category and level filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setSelectedLevel('All');
            }}
            className="mt-4 px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOffers.map(({ offer, mentorName, rating, openSlotsCount, isOwnOffer, isFullyBooked }) => (
            <article
              key={offer.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-blue-300 transition-colors"
            >
              <div>
                {/* Unboxed metadata line */}
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="truncate">
                    {offer.category} · {offer.level}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-700 shrink-0 tabular-nums">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
                    {rating.count > 0 ? `${rating.average.toFixed(1)} (${rating.count})` : 'New'}
                  </span>
                </div>

                <h3 className="mt-2.5 text-lg font-bold text-slate-900 leading-snug">
                  {offer.title}
                </h3>

                <p className="mt-1 text-sm font-medium text-blue-700">
                  Mentor: {mentorName}
                  {isOwnOffer ? ' (You)' : ''}
                </p>

                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed line-clamp-2">
                  {offer.description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-1.5 text-slate-600 tabular-nums">
                    <Clock className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    {offer.durationMinutes} min
                  </span>
                  <span className="font-bold text-slate-900 font-mono-tabular">
                    {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  {isFullyBooked ? (
                    <span className="text-xs font-semibold text-rose-700">
                      Fully Booked
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                      {openSlotsCount} {openSlotsCount === 1 ? 'slot' : 'slots'} available
                    </span>
                  )}

                  {isOwnOffer ? (
                    <button
                      type="button"
                      disabled
                      className="px-3.5 py-2 text-xs font-semibold text-slate-500 bg-slate-100 border border-slate-200 rounded-lg cursor-not-allowed whitespace-nowrap shrink-0"
                    >
                      Your Offer
                    </button>
                  ) : isFullyBooked ? (
                    <button
                      type="button"
                      disabled
                      className="px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg cursor-not-allowed whitespace-nowrap shrink-0"
                    >
                      Fully Booked
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectOfferToBook(offer.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Book Session
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
