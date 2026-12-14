import { SkillSwapState, TimeSlot } from '../types';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

/**
 * Computes a clean future timestamp offset by `days` and set to a specific local hour/minute.
 */
function futureAt(now: number, daysAhead: number, hour: number, minute = 0): number {
  const d = new Date(now + daysAhead * DAY_MS);
  d.setHours(hour, minute, 0, 0);
  // Ensure strictly in future relative to `now`
  if (d.getTime() <= now + 30 * 60 * 1000) {
    return now + daysAhead * DAY_MS + 3 * HOUR_MS;
  }
  return d.getTime();
}

export function createSeedData(now: number = Date.now()): SkillSwapState {
  const members = [
    {
      id: 'm-maya',
      name: 'Maya Lin',
      title: 'Frontend & React Architect',
      initials: 'ML',
      bio: '8+ years building accessible web apps, TypeScript design systems, and state management.',
      credits: 8,
    },
    {
      id: 'm-arjun',
      name: 'Arjun Patel',
      title: 'Data & Backend Engineer',
      initials: 'AP',
      bio: 'Focuses on SQL tuning, Python data pipelines, and applied machine learning workflows.',
      credits: 7,
    },
    {
      id: 'm-elena',
      name: 'Elena Rostova',
      title: 'Product & UX Designer',
      initials: 'ER',
      bio: 'Design systems lead mentoring Figma component libraries, wireframing, and UX critiques.',
      credits: 10,
    },
    {
      id: 'm-marcus',
      name: 'Marcus Vance',
      title: 'Writing & Career Strategist',
      initials: 'MV',
      bio: 'Helps engineers and designers sharpen portfolios, technical writing, and interview storytelling.',
      credits: 7,
    },
  ];

  const offers = [
    {
      id: 'offer-1',
      title: 'React State Architecture & Hooks',
      mentorId: 'm-maya',
      category: 'Engineering' as const,
      level: 'Intermediate' as const,
      durationMinutes: 60,
      creditCost: 3,
      description: 'Refactor messy component state into clean custom hooks and predictable data flows.',
      baseRatingSum: 49,
      baseRatingCount: 10,
    },
    {
      id: 'offer-2',
      title: 'Figma Design Systems Workshop',
      mentorId: 'm-elena',
      category: 'Design' as const,
      level: 'Intermediate' as const,
      durationMinutes: 45,
      creditCost: 2,
      description: 'Build reusable tokens, auto-layout components, and scalable UI kits from scratch.',
      baseRatingSum: 24,
      baseRatingCount: 5,
    },
    {
      id: 'offer-3',
      title: 'SQL Query Optimization Lab',
      mentorId: 'm-arjun',
      category: 'Data & AI' as const,
      level: 'Advanced' as const,
      durationMinutes: 60,
      creditCost: 3,
      description: 'Read query plans, eliminate N+1 bottlenecks, and design composite indexes effectively.',
      baseRatingSum: 38,
      baseRatingCount: 8,
    },
    {
      id: 'offer-4',
      title: 'Technical Resume & Portfolio Review',
      mentorId: 'm-marcus',
      category: 'Communication' as const,
      level: 'Beginner' as const,
      durationMinutes: 30,
      creditCost: 2,
      description: 'Line-by-line review of your resume, case studies, and GitHub showcase for clarity and impact.',
      baseRatingSum: 47,
      baseRatingCount: 10,
    },
    {
      id: 'offer-5',
      title: 'TypeScript Generics & Type Safety',
      mentorId: 'm-maya',
      category: 'Engineering' as const,
      level: 'Advanced' as const,
      durationMinutes: 60,
      creditCost: 4,
      description: 'Master discriminated unions, utility types, and inference patterns for safer codebases.',
      baseRatingSum: 29,
      baseRatingCount: 6,
    },
    {
      id: 'offer-6',
      title: 'Accessible UI & Keyboard Navigation',
      mentorId: 'm-maya',
      category: 'Design' as const,
      level: 'Beginner' as const,
      durationMinutes: 45,
      creditCost: 2,
      description: 'Audit ARIA attributes, focus rings, and screen-reader flows in live web interfaces.',
      baseRatingSum: 19,
      baseRatingCount: 4,
    },
    {
      id: 'offer-7',
      title: 'Python Pandas Data Cleaning Clinic',
      mentorId: 'm-arjun',
      category: 'Data & AI' as const,
      level: 'Beginner' as const,
      durationMinutes: 45,
      creditCost: 2,
      description: 'Handle missing values, normalize messy CSV exports, and build fast vectorized transforms.',
      baseRatingSum: 32,
      baseRatingCount: 7,
    },
    {
      id: 'offer-8',
      title: 'Prompt Engineering & Evaluation',
      mentorId: 'm-arjun',
      category: 'Data & AI' as const,
      level: 'Intermediate' as const,
      durationMinutes: 60,
      creditCost: 5,
      description: 'Design structured LLM evaluation harnesses, rubrics, and deterministic JSON outputs.',
      baseRatingSum: 44,
      baseRatingCount: 9,
    },
    {
      id: 'offer-9',
      title: 'Product Discovery & User Interviews',
      mentorId: 'm-elena',
      category: 'Product' as const,
      level: 'Beginner' as const,
      durationMinutes: 45,
      creditCost: 3,
      description: 'Craft unbiased interview scripts and synthesize customer pain points into roadmap bets.',
      baseRatingSum: 23,
      baseRatingCount: 5,
    },
    {
      id: 'offer-10',
      title: 'Rapid Wireframing & Flow Critique',
      mentorId: 'm-elena',
      category: 'Design' as const,
      level: 'Advanced' as const,
      durationMinutes: 60,
      creditCost: 4,
      description: 'Bring an active product flow and get live layout, hierarchy, and usability feedback.',
      baseRatingSum: 20,
      baseRatingCount: 4,
    },
    {
      id: 'offer-11',
      title: 'Clear Technical Documentation Writing',
      mentorId: 'm-marcus',
      category: 'Communication' as const,
      level: 'Intermediate' as const,
      durationMinutes: 45,
      creditCost: 1,
      description: 'Structure RFCs, onboarding guides, and API docs so teammates actually read them.',
      baseRatingSum: 28,
      baseRatingCount: 6,
    },
    {
      id: 'offer-12',
      title: 'Acoustic Fingerpicking Basics',
      mentorId: 'm-marcus',
      category: 'Music & Audio' as const,
      level: 'Beginner' as const,
      durationMinutes: 30,
      creditCost: 1,
      description: 'Learn alternating thumb bass patterns, clean chord transitions, and rhythm control.',
      baseRatingSum: 14,
      baseRatingCount: 3,
    },
    {
      id: 'offer-13',
      title: 'Product Prioritization Frameworks',
      mentorId: 'm-elena',
      category: 'Product' as const,
      level: 'Intermediate' as const,
      durationMinutes: 60,
      creditCost: 5,
      description: 'Apply RICE, opportunity scoring, and trade-off matrices to real quarterly roadmaps.',
      baseRatingSum: 15,
      baseRatingCount: 3,
    },
  ];

  // Sample slots including past/imminent/future slots for immediate testing
  const pastStart1 = now - 90 * 60 * 1000; // 90 mins ago (ready to mark completed on Mentor Desk!)
  const pastStart2 = now - 26 * HOUR_MS; // Yesterday (already completed, ready for 1-5 rating!)
  const imminentStart = now + 75 * 60 * 1000; // 75 mins from now (<2h -> 50% refund test)
  const futureStart = now + 26 * HOUR_MS; // 26h from now (>=2h -> 100% refund test)

  const slots: TimeSlot[] = [
    // Booked sample slots
    { id: 'slot-b1', offerId: 'offer-1', startTime: pastStart1, bookedByBookingId: 'BK-1001' },
    { id: 'slot-b2', offerId: 'offer-2', startTime: pastStart2, bookedByBookingId: 'BK-1002' },
    { id: 'slot-b3', offerId: 'offer-3', startTime: imminentStart, bookedByBookingId: 'BK-1003' },
    { id: 'slot-b4', offerId: 'offer-4', startTime: futureStart, bookedByBookingId: 'BK-1004' },

    // Open future slots across next 7 days
    { id: 'slot-101', offerId: 'offer-1', startTime: futureAt(now, 1, 10, 0), bookedByBookingId: null },
    { id: 'slot-102', offerId: 'offer-1', startTime: futureAt(now, 2, 15, 0), bookedByBookingId: null },
    { id: 'slot-103', offerId: 'offer-1', startTime: futureAt(now, 4, 11, 0), bookedByBookingId: null },

    { id: 'slot-201', offerId: 'offer-2', startTime: futureAt(now, 1, 14, 0), bookedByBookingId: null },
    { id: 'slot-202', offerId: 'offer-2', startTime: futureAt(now, 3, 16, 30), bookedByBookingId: null },

    { id: 'slot-301', offerId: 'offer-3', startTime: futureAt(now, 2, 10, 0), bookedByBookingId: null },
    { id: 'slot-302', offerId: 'offer-3', startTime: futureAt(now, 5, 14, 0), bookedByBookingId: null },

    { id: 'slot-401', offerId: 'offer-4', startTime: futureAt(now, 2, 11, 0), bookedByBookingId: null },
    { id: 'slot-402', offerId: 'offer-4', startTime: futureAt(now, 4, 17, 0), bookedByBookingId: null },

    { id: 'slot-501', offerId: 'offer-5', startTime: futureAt(now, 1, 16, 0), bookedByBookingId: null },
    { id: 'slot-502', offerId: 'offer-5', startTime: futureAt(now, 3, 10, 30), bookedByBookingId: null },

    { id: 'slot-601', offerId: 'offer-6', startTime: futureAt(now, 2, 13, 0), bookedByBookingId: null },
    { id: 'slot-602', offerId: 'offer-6', startTime: futureAt(now, 6, 11, 0), bookedByBookingId: null },

    { id: 'slot-701', offerId: 'offer-7', startTime: futureAt(now, 1, 11, 30), bookedByBookingId: null },
    { id: 'slot-702', offerId: 'offer-7', startTime: futureAt(now, 4, 15, 0), bookedByBookingId: null },

    { id: 'slot-801', offerId: 'offer-8', startTime: futureAt(now, 3, 13, 0), bookedByBookingId: null },
    { id: 'slot-802', offerId: 'offer-8', startTime: futureAt(now, 6, 16, 0), bookedByBookingId: null },

    { id: 'slot-901', offerId: 'offer-9', startTime: futureAt(now, 1, 9, 30), bookedByBookingId: null },
    { id: 'slot-902', offerId: 'offer-9', startTime: futureAt(now, 5, 11, 0), bookedByBookingId: null },

    // offer-10 intentionally has NO open slots so "Fully Booked" is demonstrated in Marketplace!

    { id: 'slot-1101', offerId: 'offer-11', startTime: futureAt(now, 2, 16, 0), bookedByBookingId: null },
    { id: 'slot-1102', offerId: 'offer-11', startTime: futureAt(now, 5, 10, 0), bookedByBookingId: null },

    { id: 'slot-1201', offerId: 'offer-12', startTime: futureAt(now, 1, 18, 0), bookedByBookingId: null },
    { id: 'slot-1202', offerId: 'offer-12', startTime: futureAt(now, 3, 18, 30), bookedByBookingId: null },
    { id: 'slot-1203', offerId: 'offer-12', startTime: futureAt(now, 6, 17, 0), bookedByBookingId: null },

    { id: 'slot-1301', offerId: 'offer-13', startTime: futureAt(now, 2, 14, 30), bookedByBookingId: null },
    { id: 'slot-1302', offerId: 'offer-13', startTime: futureAt(now, 4, 10, 0), bookedByBookingId: null },
  ];

  const bookings = [
    {
      id: 'BK-1001',
      offerId: 'offer-1',
      slotId: 'slot-b1',
      learnerId: 'm-arjun',
      mentorId: 'm-maya',
      startTime: pastStart1,
      durationMinutes: 60,
      creditCost: 3,
      status: 'booked' as const,
      createdAt: now - 2 * DAY_MS,
      rating: null,
    },
    {
      id: 'BK-1002',
      offerId: 'offer-2',
      slotId: 'slot-b2',
      learnerId: 'm-maya',
      mentorId: 'm-elena',
      startTime: pastStart2,
      durationMinutes: 45,
      creditCost: 2,
      status: 'completed' as const,
      createdAt: now - 3 * DAY_MS,
      completedAt: pastStart2 + 50 * 60 * 1000,
      rating: null,
    },
    {
      id: 'BK-1003',
      offerId: 'offer-3',
      slotId: 'slot-b3',
      learnerId: 'm-marcus',
      mentorId: 'm-arjun',
      startTime: imminentStart,
      durationMinutes: 60,
      creditCost: 3,
      status: 'booked' as const,
      createdAt: now - 1 * DAY_MS,
      rating: null,
    },
    {
      id: 'BK-1004',
      offerId: 'offer-4',
      slotId: 'slot-b4',
      learnerId: 'm-elena',
      mentorId: 'm-marcus',
      startTime: futureStart,
      durationMinutes: 30,
      creditCost: 2,
      status: 'booked' as const,
      createdAt: now - 12 * HOUR_MS,
      rating: null,
    },
  ];

  const transactions = [
    // Starting 10 credits for every demo member
    {
      id: 'tx-start-maya',
      memberId: 'm-maya',
      type: 'starting' as const,
      amount: 10,
      description: 'Starting demo member credit grant',
      timestamp: now - 5 * DAY_MS,
    },
    {
      id: 'tx-start-arjun',
      memberId: 'm-arjun',
      type: 'starting' as const,
      amount: 10,
      description: 'Starting demo member credit grant',
      timestamp: now - 5 * DAY_MS,
    },
    {
      id: 'tx-start-elena',
      memberId: 'm-elena',
      type: 'starting' as const,
      amount: 10,
      description: 'Starting demo member credit grant',
      timestamp: now - 5 * DAY_MS,
    },
    {
      id: 'tx-start-marcus',
      memberId: 'm-marcus',
      type: 'starting' as const,
      amount: 10,
      description: 'Starting demo member credit grant',
      timestamp: now - 5 * DAY_MS,
    },

    // Sample ledger entries matching sample bookings
    {
      id: 'tx-bk-1002-debit',
      memberId: 'm-maya',
      type: 'booking' as const,
      amount: -2,
      description: 'Booked "Figma Design Systems Workshop" with Elena Rostova',
      bookingId: 'BK-1002',
      timestamp: now - 3 * DAY_MS,
    },
    {
      id: 'tx-bk-1002-earn',
      memberId: 'm-elena',
      type: 'earning' as const,
      amount: 2,
      description: 'Mentor earning from "Figma Design Systems Workshop" (Maya Lin)',
      bookingId: 'BK-1002',
      timestamp: pastStart2 + 50 * 60 * 1000,
    },
    {
      id: 'tx-bk-1001-debit',
      memberId: 'm-arjun',
      type: 'booking' as const,
      amount: -3,
      description: 'Booked "React State Architecture & Hooks" with Maya Lin',
      bookingId: 'BK-1001',
      timestamp: now - 2 * DAY_MS,
    },
    {
      id: 'tx-bk-1003-debit',
      memberId: 'm-marcus',
      type: 'booking' as const,
      amount: -3,
      description: 'Booked "SQL Query Optimization Lab" with Arjun Patel',
      bookingId: 'BK-1003',
      timestamp: now - 1 * DAY_MS,
    },
    {
      id: 'tx-bk-1004-debit',
      memberId: 'm-elena',
      type: 'booking' as const,
      amount: -2,
      description: 'Booked "Technical Resume & Portfolio Review" with Marcus Vance',
      bookingId: 'BK-1004',
      timestamp: now - 12 * HOUR_MS,
    },
  ];

  return {
    members,
    activeMemberId: 'm-maya',
    offers,
    slots,
    bookings,
    transactions,
    bookingSeq: 1005,
  };
}
