import { RotateCcw } from 'lucide-react';
import { Member, ModuleId } from '../types';

interface HeroBannerProps {
  activeMember: Member;
  totalOffers: number;
  activeBookingsCount: number;
  openSlotsCount: number;
  onNavigate: (module: ModuleId) => void;
  onResetDemo: () => void;
}

export default function HeroBanner({
  activeMember,
  totalOffers,
  activeBookingsCount,
  openSlotsCount,
  onNavigate,
  onResetDemo,
}: HeroBannerProps) {
  return (
    <section className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold text-blue-700 tracking-wide mb-2">
              Roll Number: 2601010031
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight text-balance">
              SkillSwap – Peer Skill Exchange &amp; Time-Credit Platform
            </h1>
            <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-2xl">
              Learn and teach 1-on-1 skills using time credits. New demo members begin with 10
              credits, sessions cost 1–5 credits, and mentors earn credits upon completion.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book a Session
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mentor')}
              className="px-4 py-2.5 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Mentor Desk
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              title="Reset LocalStorage to initial demo dataset"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Demo
            </button>
          </div>
        </div>

        {/* Clean 4-column summary strip */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-500">Active Member</p>
            <p className="mt-1 text-lg font-semibold text-slate-900 truncate">{activeMember.name}</p>
            <p className="text-xs text-slate-500 truncate">{activeMember.title}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Credit Balance</p>
            <p className="mt-1 text-lg font-bold text-blue-700 font-mono-tabular">
              {activeMember.credits} credits
            </p>
            <p className="text-xs text-slate-500">10 starting · 1–5 per session</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Active Bookings</p>
            <p className="mt-1 text-lg font-semibold text-slate-900 font-mono-tabular">
              {activeBookingsCount} / 3
            </p>
            <p className="text-xs text-slate-500">Max 3 concurrent bookings</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Marketplace Availability</p>
            <p className="mt-1 text-lg font-semibold text-slate-900 font-mono-tabular">
              {openSlotsCount} open slots
            </p>
            <p className="text-xs text-slate-500">Across {totalOffers} skill offers</p>
          </div>
        </div>
      </div>
    </section>
  );
}
