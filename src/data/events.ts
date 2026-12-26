import type { RandomEventDef, RandomEventId } from '../types/game';

export const RANDOM_EVENTS: RandomEventDef[] = [
  {
    id: 'golden_mutation',
    name: 'GOLDEN MUTATION EVENT',
    emoji: '✨',
    tagline: '24K Midas radiation! Every spawn & mutation turns shiny Gold (+2.5x value)!',
    durationMs: 25_000,
    accentColor: '#facc15',
    bannerGradient: 'linear-gradient(90deg, #b45309, #eab308, #f59e0b)',
  },
  {
    id: 'creature_invasion',
    name: 'CREATURE INVASION',
    emoji: '👾',
    tagline: 'Conveyor belts surge 3x faster! Grab the flood of weird creatures!',
    durationMs: 20_000,
    accentColor: '#4ade80',
    bannerGradient: 'linear-gradient(90deg, #065f46, #16a34a, #10b981)',
  },
  {
    id: 'factory_meltdown',
    name: 'FACTORY MELTDOWN',
    emoji: '☢️',
    tagline: 'Warning! Chaotic reactor overload — 2.5x $/sec & wild unstable mutations!',
    durationMs: 20_000,
    accentColor: '#ef4444',
    bannerGradient: 'linear-gradient(90deg, #991b1b, #ef4444, #f97316)',
  },
  {
    id: 'double_income',
    name: 'DOUBLE INCOME RAIN',
    emoji: '💸',
    tagline: 'Cash printers jammed on MAX! All creature income & sells are 2x!',
    durationMs: 30_000,
    accentColor: '#38bdf8',
    bannerGradient: 'linear-gradient(90deg, #0369a1, #0ea5e9, #6366f1)',
  },
  {
    id: 'mystery_delivery',
    name: 'MYSTERIOUS DELIVERY',
    emoji: '📦',
    tagline: 'An unmarked neon airdrop crate landed on your factory floor! Claim it quick!',
    durationMs: 25_000,
    accentColor: '#e879f9',
    bannerGradient: 'linear-gradient(90deg, #701a75, #c026d3, #ec4899)',
  },
  {
    id: 'mutation_storm',
    name: 'MUTATION STORM',
    emoji: '⛈️',
    tagline: 'Bio-lightning everywhere! Massive rarity tier-up bonus & +100% lab power!',
    durationMs: 25_000,
    accentColor: '#a855f7',
    bannerGradient: 'linear-gradient(90deg, #4c1d95, #7c3aed, #db2777)',
  },
];

export const EVENT_MAP: Record<RandomEventId, RandomEventDef> = Object.fromEntries(
  RANDOM_EVENTS.map((e) => [e.id, e]),
) as Record<RandomEventId, RandomEventDef>;
