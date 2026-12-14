import { Member, ModuleId } from '../types';
import { UserCheck } from 'lucide-react';

interface NavbarProps {
  activeModule: ModuleId;
  onSelectModule: (module: ModuleId) => void;
  members: Member[];
  activeMember: Member;
  onSwitchMember: (memberId: string) => void;
}

const NAV_ITEMS: { id: ModuleId; label: string }[] = [
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'wallet', label: 'Credit Wallet' },
  { id: 'booking', label: 'Session Booking' },
  { id: 'sessions', label: 'My Sessions' },
  { id: 'mentor', label: 'Mentor Desk' },
];

export default function Navbar({
  activeModule,
  onSelectModule,
  members,
  activeMember,
  onSwitchMember,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectModule('marketplace')}
            className="text-xl font-bold tracking-tight text-blue-700 hover:text-blue-800 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            SkillSwap
          </button>

          {/* Zone 2: 5 concise single-line module links (desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectModule(item.id)}
                  className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isActive
                      ? 'border-blue-600 text-blue-700 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Member switcher & live balance */}
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="member-switcher" className="sr-only">
              Switch demo member
            </label>
            <div className="relative flex items-center">
              <UserCheck
                className="w-4 h-4 text-blue-600 pointer-events-none absolute left-3"
                aria-hidden="true"
              />
              <select
                id="member-switcher"
                value={activeMember.id}
                onChange={(e) => onSwitchMember(e.target.value)}
                className="pl-9 pr-8 py-2 text-sm font-medium bg-blue-50 text-slate-900 border border-blue-200 rounded-lg hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer tabular-nums"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.credits} cr)
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Compact mobile module switcher */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden flex items-center gap-1 overflow-x-auto pb-2.5 -mx-1 px-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectModule(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
