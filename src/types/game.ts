export type Rarity =
  | 'Common'
  | 'Uncommon'
  | 'Rare'
  | 'Epic'
  | 'Legendary'
  | 'Mythical'
  | 'BRAINROT GOD';

export type BodyShape =
  | 'blob'
  | 'croc'
  | 'cat'
  | 'chicken'
  | 'shark'
  | 'frog'
  | 'capybara'
  | 'duck'
  | 'shrimp'
  | 'pigeon'
  | 'toilet'
  | 'banana'
  | 'microwave'
  | 'fridge'
  | 'toaster'
  | 'tv'
  | 'cheese'
  | 'goblin'
  | 'pickle'
  | 'raccoon';

export type EyeStyle =
  | 'googly'
  | 'derpy'
  | 'laser'
  | 'spiral'
  | 'star'
  | 'angry'
  | 'sleepy'
  | 'sunglasses'
  | 'void';

export type MouthStyle =
  | 'blep'
  | 'grin'
  | 'pog'
  | 'fangs'
  | 'drool'
  | 'uwu'
  | 'scream'
  | 'zipper';

export type Accessory =
  | 'none'
  | 'bananaPeel'
  | 'microwaveDoor'
  | 'fridgeDoor'
  | 'toasterSlots'
  | 'sharkFin'
  | 'catEars'
  | 'chickenComb'
  | 'crown'
  | 'halo'
  | 'antenna'
  | 'gamingHeadset'
  | 'toiletSeat'
  | 'rocketJet'
  | 'espressoCup'
  | 'cheeseHoles'
  | 'duckBill'
  | 'crocSnout'
  | 'goldChain'
  | 'horns';

export type VisualPattern = 'none' | 'spots' | 'stripes' | 'glitch' | 'sparkle' | 'cheese';
export type VisualAura = 'none' | 'gold' | 'neon' | 'cosmic' | 'rainbow';

export interface CreatureVisual {
  body: BodyShape;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  eyes: EyeStyle;
  mouth: MouthStyle;
  accessory: Accessory;
  secondaryAccessory?: Accessory;
  pattern?: VisualPattern;
  aura?: VisualAura;
}

export interface CreatureTemplate {
  id: string;
  name: string;
  baseRarity: Rarity;
  baseIncome: number;
  baseSellValue: number;
  description: string;
  category: 'starter' | 'belt' | 'mutation' | 'hybrid' | 'mystery' | 'god';
  visual: CreatureVisual;
  recipeHint?: string;
}

export type CreatureOrigin = 'starter' | 'belt' | 'mutation' | 'hybrid' | 'mystery' | 'event';

export interface CreatureInstance {
  uid: string;
  templateId: string;
  name: string;
  rarity: Rarity;
  incomePerSec: number;
  sellValue: number;
  description: string;
  visual: CreatureVisual;
  discoveredAt: number;
  origin: CreatureOrigin;
  traitPrefix?: string;
  isGolden?: boolean;
  locked?: boolean;
  generation: number;
}

export type IngredientId =
  | 'banana'
  | 'microwave'
  | 'fridge'
  | 'toaster'
  | 'espresso'
  | 'uranium'
  | 'pickle'
  | 'rgb_chair'
  | 'croissant'
  | 'cheese'
  | 'hot_sauce'
  | 'mystery_goo';

export interface IngredientDef {
  id: IngredientId;
  name: string;
  emoji: string;
  cost: number;
  power: number;
  themeColor: string;
  prefixWord: string;
  accessory: Accessory;
  description: string;
}

export interface BeltItem {
  uid: string;
  lineIndex: number;
  progress: number; // 0 -> 100
  creature: CreatureInstance;
  speedJitter: number;
}

export type UpgradeId =
  | 'speed'
  | 'mutationLab'
  | 'storage'
  | 'autoCollect'
  | 'lines'
  | 'rareLuck';

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  shortName: string;
  emoji: string;
  description: string;
  maxLevel: number;
  baseCost: number;
  costMultiplier: number;
  effectLabel: (level: number) => string;
}

export type RandomEventId =
  | 'golden_mutation'
  | 'creature_invasion'
  | 'factory_meltdown'
  | 'double_income'
  | 'mystery_delivery'
  | 'mutation_storm';

export interface RandomEventDef {
  id: RandomEventId;
  name: string;
  emoji: string;
  tagline: string;
  durationMs: number;
  accentColor: string;
  bannerGradient: string;
}

export interface ActiveEvent {
  id: RandomEventId;
  startedAt: number;
  endsAt: number;
}

export interface DeliveryCrate {
  uid: string;
  spawnedAt: number;
  expiresAt: number;
}

export interface CustomHybridEntry {
  key: string;
  name: string;
  rarity: Rarity;
  description: string;
  visual: CreatureVisual;
  discoveredAt: number;
}

export interface AchievementDef {
  id: string;
  name: string;
  emoji: string;
  description: string;
  rewardCoins: number;
  rewardIngredients?: Partial<Record<IngredientId, number>>;
  check: (state: GameState) => boolean;
}

export interface DailyRewardDef {
  day: number;
  label: string;
  coins: number;
  ingredients: Partial<Record<IngredientId, number>>;
  bonusRarity?: Rarity;
}

export interface GameStats {
  totalEarned: number;
  lifetimeEarned: number;
  totalCollected: number;
  totalSold: number;
  totalMutations: number;
  totalHybrids: number;
  totalCranks: number;
  eventsWitnessed: number;
  godsDiscovered: number;
  rebirthCount: number;
}

export interface GameSettings {
  muted: boolean;
  volume: number;
  reducedMotion: boolean;
  autoSellCommonWhenFull: boolean;
}

export interface GameState {
  version: number;
  ceoName: string;
  coins: number;
  essence: number; // Prestige currency
  storage: CreatureInstance[];
  beltItems: BeltItem[];
  ingredients: Record<IngredientId, number>;
  upgrades: Record<UpgradeId, number>;
  autoCollectEnabled: boolean;
  discoveredCuratedIds: string[];
  discoveredCustomHybrids: Record<string, CustomHybridEntry>;
  claimedAchievements: string[];
  claimedMilestones: number[];
  dailyStreak: number;
  lastDailyClaimDate: string | null;
  lastMysteryCreatureDate: string | null;
  activeEvent: ActiveEvent | null;
  nextEventAt: number;
  pendingCrate: DeliveryCrate | null;
  stats: GameStats;
  settings: GameSettings;
  lastSavedAt: number;
}

export type GameTab = 'factory' | 'lab' | 'upgrades' | 'index' | 'hub';

export interface FloatingPopup {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}
