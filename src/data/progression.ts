import type { AchievementDef, DailyRewardDef } from '../types/game';
import { CREATURES } from './creatures';

export const DAILY_REWARDS: DailyRewardDef[] = [
  {
    day: 1,
    label: 'Starter Soup',
    coins: 250,
    ingredients: { banana: 2, toaster: 1 },
  },
  {
    day: 2,
    label: 'Microwave Check',
    coins: 600,
    ingredients: { microwave: 2, pickle: 2 },
  },
  {
    day: 3,
    label: 'Midnight Snack',
    coins: 1250,
    ingredients: { fridge: 2, cheese: 2, espresso: 1 },
  },
  {
    day: 4,
    label: 'Gamer Fuel',
    coins: 2500,
    ingredients: { rgb_chair: 2, hot_sauce: 2 },
    bonusRarity: 'Rare',
  },
  {
    day: 5,
    label: 'Uranium Lunch',
    coins: 5500,
    ingredients: { uranium: 2, croissant: 2 },
    bonusRarity: 'Epic',
  },
  {
    day: 6,
    label: 'Goo Jackpot',
    coins: 12000,
    ingredients: { mystery_goo: 2, uranium: 2 },
    bonusRarity: 'Legendary',
  },
  {
    day: 7,
    label: 'ASCENDED CRATE',
    coins: 30000,
    ingredients: { mystery_goo: 3, rgb_chair: 3, uranium: 3 },
    bonusRarity: 'Mythical',
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_collect',
    name: 'Belt Picker',
    emoji: '🤏',
    description: 'Collect your very first creature off the conveyor belt.',
    rewardCoins: 100,
    rewardIngredients: { banana: 1 },
    check: (s) => s.stats.totalCollected >= 1,
  },
  {
    id: 'collect_25',
    name: 'Creature Hoarder',
    emoji: '🧺',
    description: 'Collect 25 creatures from the conveyor belts.',
    rewardCoins: 450,
    rewardIngredients: { microwave: 1, toaster: 1 },
    check: (s) => s.stats.totalCollected >= 25,
  },
  {
    id: 'first_mutation',
    name: 'Illegal Biology',
    emoji: '🧬',
    description: 'Perform your first Ingredient Mutation in the Lab.',
    rewardCoins: 200,
    rewardIngredients: { pickle: 2 },
    check: (s) => s.stats.totalMutations >= 1,
  },
  {
    id: 'first_hybrid',
    name: 'Blender Enjoyer',
    emoji: '🌪️',
    description: 'Fuse two creatures together in the Hybrid Blender.',
    rewardCoins: 300,
    rewardIngredients: { fridge: 1 },
    check: (s) => s.stats.totalHybrids >= 1,
  },
  {
    id: 'discover_banandile',
    name: 'Potassium Predator',
    emoji: '🐊',
    description: 'Discover the legendary Banandile (Banana + Crocodile).',
    rewardCoins: 600,
    rewardIngredients: { espresso: 2 },
    check: (s) => s.discoveredCuratedIds.includes('banandile'),
  },
  {
    id: 'discover_microwavacat',
    name: 'MMMMMM-Meow',
    emoji: '📡',
    description: 'Discover Microwavacat (Microwave + Cat).',
    rewardCoins: 650,
    rewardIngredients: { cheese: 2 },
    check: (s) => s.discoveredCuratedIds.includes('microwavacat'),
  },
  {
    id: 'discover_fridgechicken',
    name: 'Frozen Nuggets',
    emoji: '🍗',
    description: 'Discover Fridgechicken (Refrigerator + Chicken).',
    rewardCoins: 700,
    rewardIngredients: { hot_sauce: 2 },
    check: (s) => s.discoveredCuratedIds.includes('fridgechicken'),
  },
  {
    id: 'discover_toastshark',
    name: 'Crunchy Jaws',
    emoji: '🦈',
    description: 'Discover Toastshark (Shark + Toaster).',
    rewardCoins: 1400,
    rewardIngredients: { uranium: 1 },
    check: (s) => s.discoveredCuratedIds.includes('toastshark'),
  },
  {
    id: 'index_12',
    name: 'Junior Rotologist',
    emoji: '📘',
    description: 'Discover 12 unique curated creatures in Brainrotpedia.',
    rewardCoins: 1000,
    rewardIngredients: { rgb_chair: 1 },
    check: (s) => s.discoveredCuratedIds.length >= 12,
  },
  {
    id: 'index_25',
    name: 'Senior Chaos Archivist',
    emoji: '📚',
    description: 'Discover 25 unique curated creatures in Brainrotpedia.',
    rewardCoins: 4000,
    rewardIngredients: { mystery_goo: 1 },
    check: (s) => s.discoveredCuratedIds.length >= 25,
  },
  {
    id: 'multi_line',
    name: 'Industrial Overlord',
    emoji: '🏭',
    description: 'Unlock at least 3 Conveyor Production Lines.',
    rewardCoins: 2500,
    rewardIngredients: { uranium: 2 },
    check: (s) => s.upgrades.lines >= 2,
  },
  {
    id: 'earn_10k',
    name: 'Five-Figure Brainrot',
    emoji: '💵',
    description: 'Earn $10,000 lifetime coins.',
    rewardCoins: 1200,
    rewardIngredients: { espresso: 2, croissant: 1 },
    check: (s) => s.stats.lifetimeEarned >= 10_000,
  },
  {
    id: 'earn_250k',
    name: 'Meme Magnate',
    emoji: '🤑',
    description: 'Earn $250,000 lifetime coins.',
    rewardCoins: 15000,
    rewardIngredients: { mystery_goo: 2 },
    check: (s) => s.stats.lifetimeEarned >= 250_000,
  },
  {
    id: 'crank_30',
    name: 'Manual Labor',
    emoji: '🔧',
    description: 'Smash the Manual Crank button 30 times.',
    rewardCoins: 350,
    rewardIngredients: { banana: 2, toaster: 1 },
    check: (s) => s.stats.totalCranks >= 30,
  },
  {
    id: 'events_3',
    name: 'Storm Chaser',
    emoji: '⛈️',
    description: 'Witness 3 random factory events.',
    rewardCoins: 800,
    rewardIngredients: { rgb_chair: 1 },
    check: (s) => s.stats.eventsWitnessed >= 3,
  },
  {
    id: 'first_god',
    name: 'ASCENDED CREATOR',
    emoji: '👑',
    description: 'Acquire a BRAINROT GOD creature!',
    rewardCoins: 25000,
    rewardIngredients: { mystery_goo: 3 },
    check: (s) => s.stats.godsDiscovered >= 1,
  },
  {
    id: 'first_rebirth',
    name: 'Born Again Rotter',
    emoji: '🌀',
    description: 'Ascend (Prestige / Rebirth) your factory at least once.',
    rewardCoins: 5000,
    rewardIngredients: { uranium: 2, mystery_goo: 1 },
    check: (s) => s.stats.rebirthCount >= 1,
  },
];

export interface CollectionMilestone {
  count: number;
  title: string;
  rewardCoins: number;
  bonusIncomePct: number;
}

export const COLLECTION_MILESTONES: CollectionMilestone[] = [
  { count: 8, title: 'Weird Collector (+10% Income)', rewardCoins: 500, bonusIncomePct: 10 },
  { count: 16, title: 'Lab Lunatic (+25% Income)', rewardCoins: 2000, bonusIncomePct: 25 },
  { count: 26, title: 'Hybrid Master (+50% Income)', rewardCoins: 8500, bonusIncomePct: 50 },
  { count: 36, title: 'Brainrot Visionary (+100% Income)', rewardCoins: 35000, bonusIncomePct: 100 },
  { count: CREATURES.length, title: 'COMPLETE BRAINROTPEDIA (+200% Income)', rewardCoins: 150000, bonusIncomePct: 200 },
];

export interface RivalTycoon {
  name: string;
  title: string;
  avatarEmoji: string;
  score: number;
  rebirths: number;
  favoriteCreature: string;
}

export const RIVAL_LEADERBOARD: RivalTycoon[] = [
  { name: 'BrainrotOverlord', title: 'Supreme God Crafter', avatarEmoji: '👑', score: 250_000_000, rebirths: 14, favoriteCreature: 'THE GRAND BRAINROT ARCHITECT' },
  { name: 'ToastSharkCEO', title: 'Sourdough Predator', avatarEmoji: '🦈', score: 42_000_000, rebirths: 9, favoriteCreature: 'Thermonuclear Toastshark' },
  { name: 'PotassiumQueen', title: 'Peel Billionaire', avatarEmoji: '🍌', score: 8_500_000, rebirths: 6, favoriteCreature: 'ASCENDED BANANDILE PRIME' },
  { name: 'MicrowavaWhisperer', title: '3AM Appliance Guru', avatarEmoji: '📡', score: 1_800_000, rebirths: 4, favoriteCreature: 'Microwavacat' },
  { name: 'OhioConveyorKing', title: '4-Belt Menace', avatarEmoji: '🏭', score: 420_000, rebirths: 2, favoriteCreature: 'Emperor of Ohio' },
  { name: 'CapybaraChill99', title: 'Unbothered Founder', avatarEmoji: '🍊', score: 95_000, rebirths: 1, favoriteCreature: 'Cosmic Capybara' },
  { name: 'FridgeRaider4AM', title: 'Cold Nugget Tycoon', avatarEmoji: '🧊', score: 28_000, rebirths: 0, favoriteCreature: 'Fridgechicken' },
  { name: 'SigmaEspressoDev', title: '400 BPM Intern', avatarEmoji: '☕', score: 7_500, rebirths: 0, favoriteCreature: 'Hyper-Toad' },
  { name: 'SoggyCatFan', title: 'Belt Picker', avatarEmoji: '🐱', score: 1_800, rebirths: 0, favoriteCreature: 'Soggy Cat' },
  { name: 'SkibidiTadpoleJr', title: 'Day-1 Trainee', avatarEmoji: '🐸', score: 300, rebirths: 0, favoriteCreature: 'Skibidi Tadpole' },
];
