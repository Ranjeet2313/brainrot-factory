import {
  CREATURES,
  CREATURE_MAP,
  INGREDIENTS,
  INGREDIENT_MAP,
  RARITY_META,
  RARITY_ORDER,
  findCuratedHybridId,
  findCuratedIngredientId,
} from '../data/creatures';
import { EVENT_MAP, RANDOM_EVENTS } from '../data/events';
import {
  ACHIEVEMENTS,
  COLLECTION_MILESTONES,
  DAILY_REWARDS,
} from '../data/progression';
import { UPGRADE_MAP, getUpgradeCost } from '../data/upgrades';
import type {
  ActiveEvent,
  BeltItem,
  CreatureInstance,
  CreatureOrigin,
  CreatureTemplate,
  CreatureVisual,
  GameState,
  IngredientId,
  RandomEventId,
  Rarity,
  UpgradeId,
} from '../types/game';
import {
  createSeededRng,
  createUid,
  getLocalDateKey,
  getPreviousDateKey,
} from './format';

export const SAVE_STORAGE_KEY = 'brainrot_factory_save_v1';
export const SAVE_VERSION = 1;

const CHAOS_PREFIXES = [
  'Turbo',
  'Deep-Fried',
  '4K Ultra',
  'Ohio-Grade',
  'Sigma',
  'Hyper-Cursed',
  'Soggy',
  'Glitched',
  'Quantum',
  'Nuclear',
];

const BACKFIRE_PREFIXES = [
  'Lukewarm',
  'Slightly Burnt',
  'Suspicious',
  'Soggy',
  'Bootleg',
  'Sleep-Deprived',
];

export function rarityIndex(r: Rarity): number {
  return RARITY_ORDER.indexOf(r);
}

export function stepRarity(r: Rarity, steps: number): Rarity {
  const idx = Math.min(RARITY_ORDER.length - 1, Math.max(0, rarityIndex(r) + steps));
  return RARITY_ORDER[idx] ?? 'Common';
}

export function createDefaultIngredients(): Record<IngredientId, number> {
  return {
    banana: 2,
    toaster: 1,
    microwave: 1,
    fridge: 0,
    pickle: 1,
    cheese: 0,
    espresso: 0,
    croissant: 0,
    hot_sauce: 0,
    rgb_chair: 0,
    uranium: 0,
    mystery_goo: 0,
  };
}

export function instantiateTemplate(
  template: CreatureTemplate,
  origin: CreatureOrigin,
  options?: {
    isGolden?: boolean;
    rarityOverride?: Rarity;
    traitPrefix?: string;
    incomeMult?: number;
    generation?: number;
  },
): CreatureInstance {
  const rarity = options?.rarityOverride ?? template.baseRarity;
  const rarityShiftMult =
    rarity === template.baseRarity
      ? 1
      : Math.max(1, RARITY_META[rarity].multiplier / RARITY_META[template.baseRarity].multiplier);
  const goldMult = options?.isGolden ? 1.65 : 1;
  const extraMult = options?.incomeMult ?? 1;
  const combinedMult = rarityShiftMult * goldMult * extraMult;

  const prefixParts: string[] = [];
  if (options?.isGolden) prefixParts.push('Golden');
  if (options?.traitPrefix) prefixParts.push(options.traitPrefix);
  const fullName =
    prefixParts.length > 0 ? `${prefixParts.join(' ')} ${template.name}` : template.name;

  const visual: CreatureVisual = {
    ...template.visual,
    aura: options?.isGolden
      ? template.visual.aura === 'rainbow'
        ? 'rainbow'
        : 'gold'
      : template.visual.aura,
  };

  return {
    uid: createUid('cr'),
    templateId: template.id,
    name: fullName,
    rarity,
    incomePerSec: Math.max(1, Math.round(template.baseIncome * combinedMult)),
    sellValue: Math.max(8, Math.round(template.baseSellValue * combinedMult)),
    description: template.description,
    visual,
    discoveredAt: Date.now(),
    origin,
    traitPrefix: options?.traitPrefix,
    isGolden: options?.isGolden ?? false,
    locked: rarityIndex(rarity) >= rarityIndex('Epic'),
    generation: options?.generation ?? 1,
  };
}

export function createInitialState(now: number = Date.now()): GameState {
  const starter = instantiateTemplate(CREATURE_MAP['derpy_blob']!, 'starter');
  const firstBeltCreature = instantiateTemplate(CREATURE_MAP['croc']!, 'belt');

  return {
    version: SAVE_VERSION,
    ceoName: 'Chief Rotter',
    coins: 75,
    essence: 0,
    storage: [starter],
    beltItems: [
      {
        uid: createUid('belt'),
        lineIndex: 0,
        progress: 34,
        creature: firstBeltCreature,
        speedJitter: 1,
      },
    ],
    ingredients: createDefaultIngredients(),
    upgrades: {
      speed: 0,
      mutationLab: 0,
      storage: 0,
      autoCollect: 0,
      lines: 0,
      rareLuck: 0,
    },
    autoCollectEnabled: true,
    discoveredCuratedIds: ['derpy_blob'],
    discoveredCustomHybrids: {},
    claimedAchievements: [],
    claimedMilestones: [],
    dailyStreak: 0,
    lastDailyClaimDate: null,
    lastMysteryCreatureDate: null,
    activeEvent: null,
    nextEventAt: now + 32_000,
    pendingCrate: null,
    stats: {
      totalEarned: 0,
      lifetimeEarned: 0,
      totalCollected: 0,
      totalSold: 0,
      totalMutations: 0,
      totalHybrids: 0,
      totalCranks: 0,
      eventsWitnessed: 0,
      godsDiscovered: 0,
      rebirthCount: 0,
    },
    settings: {
      muted: false,
      volume: 0.7,
      reducedMotion: false,
      autoSellCommonWhenFull: false,
    },
    lastSavedAt: now,
  };
}

export function getStorageCapacity(state: GameState): number {
  return 6 + state.upgrades.storage * 3;
}

export function getBeltLineCount(state: GameState): number {
  return 1 + Math.min(3, state.upgrades.lines);
}

export function isEventActive(state: GameState, id: RandomEventId, now: number = Date.now()): boolean {
  return Boolean(state.activeEvent && state.activeEvent.id === id && state.activeEvent.endsAt > now);
}

export function getSpawnIntervalMs(state: GameState, now: number = Date.now()): number {
  const speedMult = 1 + state.upgrades.speed * 0.22;
  const eventMult = isEventActive(state, 'creature_invasion', now)
    ? 2.6
    : isEventActive(state, 'factory_meltdown', now)
      ? 1.35
      : 1;
  return Math.max(450, Math.round(3100 / (speedMult * eventMult)));
}

export function getBeltSpeedPctPerSec(state: GameState, now: number = Date.now()): number {
  const speedMult = 1 + state.upgrades.speed * 0.14;
  const eventMult = isEventActive(state, 'creature_invasion', now) ? 2.1 : 1;
  return 13.5 * speedMult * eventMult;
}

export function getGlobalIncomeMultiplier(state: GameState, now: number = Date.now()): number {
  const prestigeMult = 1 + state.essence * 0.25;
  const milestonePct = COLLECTION_MILESTONES.reduce((sum, m) => {
    return state.claimedMilestones.includes(m.count) ? sum + m.bonusIncomePct : sum;
  }, 0);
  const collectionMult = 1 + milestonePct / 100;
  let eventMult = 1;
  if (isEventActive(state, 'double_income', now)) eventMult *= 2;
  if (isEventActive(state, 'factory_meltdown', now)) eventMult *= 2.5;
  return prestigeMult * collectionMult * eventMult;
}

export function getTotalIncomePerSec(state: GameState, now: number = Date.now()): number {
  const baseSum = state.storage.reduce((sum, c) => sum + c.incomePerSec, 0);
  return baseSum * getGlobalIncomeMultiplier(state, now);
}

export function getEffectiveSellValue(
  creature: CreatureInstance,
  state: GameState,
  now: number = Date.now(),
): number {
  let mult = 1 + state.essence * 0.1;
  if (isEventActive(state, 'double_income', now)) mult *= 2;
  if (isEventActive(state, 'golden_mutation', now)) mult *= 1.5;
  return Math.max(1, Math.round(creature.sellValue * mult));
}

export function rollRarity(
  state: GameState,
  rng: () => number = Math.random,
  minRarity?: Rarity,
  now: number = Date.now(),
): Rarity {
  const luckBonus = 1 + state.upgrades.rareLuck * 0.18 + state.essence * 0.08;
  const stormBoost = isEventActive(state, 'mutation_storm', now) ? 2.4 : 1;
  const goldBoost = isEventActive(state, 'golden_mutation', now) ? 1.5 : 1;
  const rareMult = luckBonus * stormBoost * goldBoost;

  const baseWeights: Record<Rarity, number> = {
    Common: 62,
    Uncommon: 24 * (1 + state.upgrades.rareLuck * 0.05),
    Rare: 9.5 * rareMult,
    Epic: 3.2 * rareMult,
    Legendary: 1.0 * Math.pow(rareMult, 1.08),
    Mythical: 0.25 * Math.pow(rareMult, 1.12),
    'BRAINROT GOD': 0.045 * Math.pow(rareMult, 1.15),
  };

  const minIdx = minRarity ? rarityIndex(minRarity) : 0;
  const eligible = RARITY_ORDER.filter((_, i) => i >= minIdx);
  const totalWeight = eligible.reduce((acc, r) => acc + baseWeights[r], 0);
  let cursor = rng() * totalWeight;
  for (const r of eligible) {
    cursor -= baseWeights[r];
    if (cursor <= 0) return r;
  }
  return eligible[eligible.length - 1] ?? 'Common';
}

export function pickTemplateForRarity(
  rarity: Rarity,
  rng: () => number = Math.random,
  preferBelt: boolean = true,
): CreatureTemplate {
  let pool = CREATURES.filter(
    (c) => c.baseRarity === rarity && (!preferBelt || c.category === 'belt' || c.category === 'starter'),
  );
  if (pool.length === 0) {
    pool = CREATURES.filter((c) => c.baseRarity === rarity);
  }
  if (pool.length === 0) {
    pool = CREATURES;
  }
  const idx = Math.floor(rng() * pool.length);
  return pool[idx] ?? CREATURES[0]!;
}

export function spawnBeltCreature(
  state: GameState,
  rng: () => number = Math.random,
  now: number = Date.now(),
): CreatureInstance {
  const rarity = rollRarity(state, rng, undefined, now);
  const template = pickTemplateForRarity(rarity, rng, true);
  const isGolden =
    isEventActive(state, 'golden_mutation', now) || rng() < 0.02 + state.upgrades.rareLuck * 0.004;

  let traitPrefix: string | undefined;
  if (isEventActive(state, 'factory_meltdown', now) && rng() < 0.35) {
    traitPrefix = 'Radioactive';
  }
  return instantiateTemplate(template, 'belt', {
    isGolden,
    traitPrefix,
    incomeMult: traitPrefix ? 1.25 : 1,
  });
}

export function recordDiscovery(state: GameState, creature: CreatureInstance): GameState {
  let discoveredCuratedIds = state.discoveredCuratedIds;
  if (CREATURE_MAP[creature.templateId] && !discoveredCuratedIds.includes(creature.templateId)) {
    discoveredCuratedIds = [...discoveredCuratedIds, creature.templateId];
  }
  let godsDiscovered = state.stats.godsDiscovered;
  if (creature.rarity === 'BRAINROT GOD') {
    godsDiscovered += 1;
  }
  return {
    ...state,
    discoveredCuratedIds,
    stats: {
      ...state.stats,
      godsDiscovered,
    },
  };
}

export function addCreatureToStorage(
  state: GameState,
  creature: CreatureInstance,
  originCountAsCollect: boolean = true,
): { nextState: GameState; collected: boolean; salvagedCoins: number } {
  const cap = getStorageCapacity(state);
  if (state.storage.length < cap) {
    let next: GameState = {
      ...state,
      storage: [creature, ...state.storage],
      stats: {
        ...state.stats,
        totalCollected: state.stats.totalCollected + (originCountAsCollect ? 1 : 0),
      },
    };
    next = recordDiscovery(next, creature);
    return { nextState: next, collected: true, salvagedCoins: 0 };
  }

  // Storage is full -> salvage into instant coins so progress never stalls
  const salvage = Math.max(5, Math.round(getEffectiveSellValue(creature, state) * 0.55));
  return {
    nextState: {
      ...state,
      coins: state.coins + salvage,
      stats: {
        ...state.stats,
        totalEarned: state.stats.totalEarned + salvage,
        lifetimeEarned: state.stats.lifetimeEarned + salvage,
      },
    },
    collected: false,
    salvagedCoins: salvage,
  };
}

function extractCoreNoun(name: string): string {
  const cleaned = name
    .replace(/^(Golden|Turbo|Deep-Fried|4K Ultra|Ohio-Grade|Sigma|Hyper-Cursed|Soggy|Glitched|Quantum|Nuclear|Radioactive|Swamp|Sentient|Haunted|4AM|Angry|Wednesday|Tax-Evading|5G|Trash Goblin|Cursed|Low-Poly|Krill-ionaire|Unbothered|Porcelain|Screaming|Skibidi|CRT)\s+/i, '')
    .trim();
  const words = cleaned.split(/\s+/);
  return words[words.length - 1] || cleaned || 'Creature';
}

export function generatePortmanteauName(nameA: string, nameB: string): string {
  const wordA = extractCoreNoun(nameA).replace(/[^a-zA-Z]/g, '');
  const wordB = extractCoreNoun(nameB).replace(/[^a-zA-Z]/g, '');
  if (!wordA || !wordB) return `${nameA}-${nameB}`;
  if (wordA.toLowerCase() === wordB.toLowerCase()) {
    return `Mega-${wordA}`;
  }
  const splitA = Math.max(3, Math.ceil(wordA.length * 0.52));
  const splitB = Math.min(wordB.length - 3, Math.floor(wordB.length * 0.42));
  const left = wordA.slice(0, splitA);
  const right = wordB.slice(Math.max(0, splitB));
  const raw = `${left}${right.toLowerCase()}`;
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export interface MutationOutcome {
  creature: CreatureInstance;
  outcomeType: 'curated' | 'crit' | 'normal' | 'backfire';
  rarityUpgraded: boolean;
  isNewDiscovery: boolean;
}

export function mutateCreatureWithIngredient(
  state: GameState,
  creature: CreatureInstance,
  ingredientId: IngredientId,
  rng: () => number = Math.random,
  now: number = Date.now(),
): { nextState: GameState; outcome: MutationOutcome } | null {
  const ingCount = state.ingredients[ingredientId] ?? 0;
  if (ingCount <= 0) return null;

  const ing = INGREDIENT_MAP[ingredientId];
  const labLvl = state.upgrades.mutationLab;
  const stormActive = isEventActive(state, 'mutation_storm', now);
  const goldEvent = isEventActive(state, 'golden_mutation', now);
  const meltdown = isEventActive(state, 'factory_meltdown', now);

  const curatedId = findCuratedIngredientId(creature.templateId, ingredientId);
  let resultCreature: CreatureInstance;
  let outcomeType: MutationOutcome['outcomeType'] = 'normal';
  let rarityUpgraded = false;

  if (curatedId && CREATURE_MAP[curatedId]) {
    const template = CREATURE_MAP[curatedId]!;
    const labPowerMult = 1 + labLvl * 0.1 + (stormActive ? 0.35 : 0);
    const critChance = 0.12 + labLvl * 0.02 + (stormActive ? 0.2 : 0);
    const isCrit = rng() < critChance;
    const isGolden = goldEvent || creature.isGolden || rng() < 0.06;
    const trait = isCrit ? CHAOS_PREFIXES[Math.floor(rng() * CHAOS_PREFIXES.length)] : undefined;

    resultCreature = instantiateTemplate(template, 'mutation', {
      isGolden,
      traitPrefix: trait,
      incomeMult: labPowerMult * (isCrit ? 1.35 : 1),
      generation: creature.generation + 1,
    });
    outcomeType = 'curated';
    rarityUpgraded = rarityIndex(resultCreature.rarity) > rarityIndex(creature.rarity);
  } else {
    const tierUpChance = Math.min(
      0.78,
      0.22 + ing.power * 0.08 + labLvl * 0.045 + (stormActive ? 0.28 : 0) + (meltdown ? 0.15 : 0),
    );
    const backfireChance = Math.max(0.03, 0.14 - labLvl * 0.01);
    const roll = rng();

    let nextRarity = creature.rarity;
    let prefix: string | undefined;
    let mult = 1.32 + ing.power * 0.22 + labLvl * 0.09 + (stormActive ? 0.3 : 0);

    if (roll < tierUpChance) {
      const jump = stormActive && rng() < 0.35 ? 2 : 1;
      const bumped = stepRarity(creature.rarity, jump);
      rarityUpgraded = rarityIndex(bumped) > rarityIndex(creature.rarity);
      nextRarity = bumped;
      outcomeType = 'crit';
      prefix = CHAOS_PREFIXES[Math.floor(rng() * CHAOS_PREFIXES.length)];
      mult *= rarityUpgraded ? 1.55 : 1.3;
    } else if (roll > 1 - backfireChance) {
      outcomeType = 'backfire';
      prefix = BACKFIRE_PREFIXES[Math.floor(rng() * BACKFIRE_PREFIXES.length)];
      mult = 1.12;
    }

    const core = extractCoreNoun(creature.name);
    const fusedBaseName = `${ing.prefixWord}${core.toLowerCase()}`;
    const newName = prefix ? `${prefix} ${fusedBaseName}` : fusedBaseName;

    const rarityRatio =
      RARITY_META[nextRarity].multiplier / Math.max(1, RARITY_META[creature.rarity].multiplier);
    const finalMult = mult * Math.max(1, Math.pow(rarityRatio, 0.72));
    const isGolden = goldEvent || creature.isGolden || rng() < 0.04;

    const newVisual: CreatureVisual = {
      ...creature.visual,
      accentColor: ing.themeColor,
      secondaryAccessory: creature.visual.accessory !== 'none' ? creature.visual.accessory : undefined,
      accessory: ing.accessory,
      eyes: outcomeType === 'backfire' ? 'spiral' : outcomeType === 'crit' ? 'star' : creature.visual.eyes,
      pattern: outcomeType === 'crit' ? 'sparkle' : creature.visual.pattern,
      aura: isGolden
        ? 'gold'
        : rarityIndex(nextRarity) >= rarityIndex('Mythical')
          ? 'cosmic'
          : rarityIndex(nextRarity) >= rarityIndex('Rare')
            ? 'neon'
            : creature.visual.aura,
    };

    const desc =
      outcomeType === 'backfire'
        ? `An unstable ${ing.name} accident turned ${creature.name} into this questionable creature. Somehow still profitable.`
        : `Fused ${creature.name} with ${ing.name}! Emits chaotic ${ing.prefixWord.toLowerCase()} energy at high volume.`;

    resultCreature = {
      uid: createUid('cr'),
      templateId: `mut_${creature.templateId}_${ingredientId}`,
      name: isGolden && !newName.startsWith('Golden') ? `Golden ${newName}` : newName,
      rarity: nextRarity,
      incomePerSec: Math.max(2, Math.round(creature.incomePerSec * finalMult)),
      sellValue: Math.max(15, Math.round(creature.sellValue * finalMult)),
      description: desc,
      visual: newVisual,
      discoveredAt: now,
      origin: 'mutation',
      traitPrefix: prefix,
      isGolden,
      locked: rarityIndex(nextRarity) >= rarityIndex('Epic'),
      generation: creature.generation + 1,
    };
  }

  const wasDiscovered = Boolean(
    CREATURE_MAP[resultCreature.templateId]
      ? state.discoveredCuratedIds.includes(resultCreature.templateId)
      : state.discoveredCustomHybrids[resultCreature.templateId],
  );

  let nextStorage = state.storage.map((c) => (c.uid === creature.uid ? resultCreature : c));
  // If mutated creature wasn't in storage for some reason, ensure array stays clean
  if (!nextStorage.some((c) => c.uid === resultCreature.uid)) {
    nextStorage = [resultCreature, ...nextStorage];
  }

  let nextState: GameState = {
    ...state,
    storage: nextStorage,
    ingredients: {
      ...state.ingredients,
      [ingredientId]: ingCount - 1,
    },
    stats: {
      ...state.stats,
      totalMutations: state.stats.totalMutations + 1,
    },
  };

  if (CREATURE_MAP[resultCreature.templateId]) {
    nextState = recordDiscovery(nextState, resultCreature);
  } else {
    nextState = {
      ...nextState,
      discoveredCustomHybrids: {
        ...nextState.discoveredCustomHybrids,
        [resultCreature.templateId]: {
          key: resultCreature.templateId,
          name: resultCreature.name,
          rarity: resultCreature.rarity,
          description: resultCreature.description,
          visual: resultCreature.visual,
          discoveredAt: now,
        },
      },
      stats: {
        ...nextState.stats,
        godsDiscovered:
          nextState.stats.godsDiscovered + (resultCreature.rarity === 'BRAINROT GOD' ? 1 : 0),
      },
    };
  }

  return {
    nextState,
    outcome: {
      creature: resultCreature,
      outcomeType,
      rarityUpgraded,
      isNewDiscovery: !wasDiscovered,
    },
  };
}

export function blendCreatures(
  state: GameState,
  uidA: string,
  uidB: string,
  rng: () => number = Math.random,
  now: number = Date.now(),
): { nextState: GameState; outcome: MutationOutcome } | null {
  if (uidA === uidB) return null;
  const a = state.storage.find((c) => c.uid === uidA);
  const b = state.storage.find((c) => c.uid === uidB);
  if (!a || !b) return null;

  const labLvl = state.upgrades.mutationLab;
  const stormActive = isEventActive(state, 'mutation_storm', now);
  const goldEvent = isEventActive(state, 'golden_mutation', now);

  const curatedId = findCuratedHybridId(a.templateId, b.templateId);
  let hybrid: CreatureInstance;
  let outcomeType: MutationOutcome['outcomeType'] = 'normal';
  let rarityUpgraded = false;

  const maxParentIdx = Math.max(rarityIndex(a.rarity), rarityIndex(b.rarity));
  const highestParentRarity = RARITY_ORDER[maxParentIdx] ?? 'Common';

  if (curatedId && CREATURE_MAP[curatedId]) {
    const template = CREATURE_MAP[curatedId]!;
    const isGolden = goldEvent || Boolean(a.isGolden || b.isGolden) || rng() < 0.08;
    const parentPowerBoost = Math.max(
      1,
      (a.incomePerSec + b.incomePerSec) / Math.max(1, template.baseIncome * 1.4),
    );
    hybrid = instantiateTemplate(template, 'hybrid', {
      isGolden,
      incomeMult: Math.min(2.5, Math.max(1, parentPowerBoost * 0.75) * (1 + labLvl * 0.08)),
      generation: Math.max(a.generation, b.generation) + 1,
    });
    outcomeType = 'curated';
    rarityUpgraded = rarityIndex(hybrid.rarity) > maxParentIdx;
  } else {
    const upgradeChance = Math.min(
      0.85,
      0.32 + labLvl * 0.055 + (stormActive ? 0.3 : 0),
    );
    const didUpgrade = rng() < upgradeChance;
    rarityUpgraded = didUpgrade && maxParentIdx < RARITY_ORDER.length - 1;
    const resultRarity = rarityUpgraded
      ? stepRarity(highestParentRarity, 1)
      : highestParentRarity;
    outcomeType = rarityUpgraded ? 'crit' : 'normal';

    const baseHybridName = generatePortmanteauName(a.name, b.name);
    const isGolden = goldEvent || Boolean(a.isGolden && b.isGolden) || rng() < 0.06;
    const prefix =
      rarityUpgraded && rng() < 0.45
        ? CHAOS_PREFIXES[Math.floor(rng() * CHAOS_PREFIXES.length)]
        : undefined;
    const displayName = [
      isGolden ? 'Golden' : '',
      prefix ?? '',
      baseHybridName,
    ]
      .filter(Boolean)
      .join(' ');

    const combinedIncome = (a.incomePerSec + b.incomePerSec) * (1.28 + labLvl * 0.08) * (rarityUpgraded ? 1.45 : 1) * (isGolden ? 1.25 : 1);
    const combinedSell = (a.sellValue + b.sellValue) * (1.25 + labLvl * 0.07) * (rarityUpgraded ? 1.4 : 1);

    const visual: CreatureVisual = {
      body: a.visual.body,
      primaryColor: a.visual.primaryColor,
      secondaryColor: b.visual.primaryColor,
      accentColor: b.visual.accentColor,
      eyes: rarityUpgraded ? 'star' : b.visual.eyes,
      mouth: a.visual.mouth,
      accessory: b.visual.accessory !== 'none' ? b.visual.accessory : a.visual.accessory,
      secondaryAccessory: a.visual.accessory !== 'none' && b.visual.accessory !== 'none' ? a.visual.accessory : undefined,
      pattern: rarityUpgraded ? 'sparkle' : b.visual.pattern ?? a.visual.pattern,
      aura: isGolden
        ? 'gold'
        : rarityIndex(resultRarity) >= rarityIndex('Mythical')
          ? 'cosmic'
          : rarityIndex(resultRarity) >= rarityIndex('Rare')
            ? 'neon'
            : undefined,
    };

    const customKey = `hyb_${[a.templateId, b.templateId].sort().join('_')}`;
    hybrid = {
      uid: createUid('cr'),
      templateId: customKey,
      name: displayName,
      rarity: resultRarity,
      incomePerSec: Math.max(3, Math.round(combinedIncome)),
      sellValue: Math.max(25, Math.round(combinedSell)),
      description: `An illegal hybrid fusion of ${a.name} and ${b.name}. Scientists refuse to explain it.`,
      visual,
      discoveredAt: now,
      origin: 'hybrid',
      traitPrefix: prefix,
      isGolden,
      locked: rarityIndex(resultRarity) >= rarityIndex('Epic'),
      generation: Math.max(a.generation, b.generation) + 1,
    };
  }

  const wasDiscovered = Boolean(
    CREATURE_MAP[hybrid.templateId]
      ? state.discoveredCuratedIds.includes(hybrid.templateId)
      : state.discoveredCustomHybrids[hybrid.templateId],
  );

  const remaining = state.storage.filter((c) => c.uid !== uidA && c.uid !== uidB);
  let nextState: GameState = {
    ...state,
    storage: [hybrid, ...remaining],
    stats: {
      ...state.stats,
      totalHybrids: state.stats.totalHybrids + 1,
    },
  };

  if (CREATURE_MAP[hybrid.templateId]) {
    nextState = recordDiscovery(nextState, hybrid);
  } else {
    nextState = {
      ...nextState,
      discoveredCustomHybrids: {
        ...nextState.discoveredCustomHybrids,
        [hybrid.templateId]: {
          key: hybrid.templateId,
          name: hybrid.name,
          rarity: hybrid.rarity,
          description: hybrid.description,
          visual: hybrid.visual,
          discoveredAt: now,
        },
      },
      stats: {
        ...nextState.stats,
        godsDiscovered:
          nextState.stats.godsDiscovered + (hybrid.rarity === 'BRAINROT GOD' ? 1 : 0),
      },
    };
  }

  return {
    nextState,
    outcome: {
      creature: hybrid,
      outcomeType,
      rarityUpgraded,
      isNewDiscovery: !wasDiscovered,
    },
  };
}

export function buyUpgrade(state: GameState, id: UpgradeId): GameState | null {
  const def = UPGRADE_MAP[id];
  const currentLvl = state.upgrades[id];
  if (currentLvl >= def.maxLevel) return null;
  const cost = getUpgradeCost(id, currentLvl);
  if (state.coins < cost) return null;

  return {
    ...state,
    coins: state.coins - cost,
    upgrades: {
      ...state.upgrades,
      [id]: currentLvl + 1,
    },
  };
}

export function buyIngredient(state: GameState, id: IngredientId, qty: number = 1): GameState | null {
  const ing = INGREDIENT_MAP[id];
  const totalCost = ing.cost * qty;
  if (state.coins < totalCost) return null;

  return {
    ...state,
    coins: state.coins - totalCost,
    ingredients: {
      ...state.ingredients,
      [id]: (state.ingredients[id] ?? 0) + qty,
    },
  };
}

export function sellCreature(state: GameState, uid: string, now: number = Date.now()): { nextState: GameState; earned: number } | null {
  const creature = state.storage.find((c) => c.uid === uid);
  if (!creature || creature.locked) return null;
  // Don't leave player with zero creatures unless they're fine, actually belts always produce!
  const earned = getEffectiveSellValue(creature, state, now);
  return {
    nextState: {
      ...state,
      coins: state.coins + earned,
      storage: state.storage.filter((c) => c.uid !== uid),
      stats: {
        ...state.stats,
        totalSold: state.stats.totalSold + 1,
        totalEarned: state.stats.totalEarned + earned,
        lifetimeEarned: state.stats.lifetimeEarned + earned,
      },
    },
    earned,
  };
}

export function sellUnlockedByRarity(
  state: GameState,
  maxRarity: Rarity,
  now: number = Date.now(),
): { nextState: GameState; count: number; earned: number } {
  const maxIdx = rarityIndex(maxRarity);
  const toSell = state.storage.filter((c) => !c.locked && rarityIndex(c.rarity) <= maxIdx);
  if (toSell.length === 0) return { nextState: state, count: 0, earned: 0 };

  const earned = toSell.reduce((sum, c) => sum + getEffectiveSellValue(c, state, now), 0);
  const sellIds = new Set(toSell.map((c) => c.uid));

  return {
    nextState: {
      ...state,
      coins: state.coins + earned,
      storage: state.storage.filter((c) => !sellIds.has(c.uid)),
      stats: {
        ...state.stats,
        totalSold: state.stats.totalSold + toSell.length,
        totalEarned: state.stats.totalEarned + earned,
        lifetimeEarned: state.stats.lifetimeEarned + earned,
      },
    },
    count: toSell.length,
    earned,
  };
}

export function triggerRandomEvent(
  state: GameState,
  forcedId?: RandomEventId,
  rng: () => number = Math.random,
  now: number = Date.now(),
): { nextState: GameState; event: ActiveEvent } {
  const def = forcedId
    ? EVENT_MAP[forcedId]
    : RANDOM_EVENTS[Math.floor(rng() * RANDOM_EVENTS.length)]!;
  const activeEvent: ActiveEvent = {
    id: def.id,
    startedAt: now,
    endsAt: now + def.durationMs,
  };

  let pendingCrate = state.pendingCrate;
  if (def.id === 'mystery_delivery') {
    pendingCrate = {
      uid: createUid('crate'),
      spawnedAt: now,
      expiresAt: now + def.durationMs + 15_000,
    };
  }

  return {
    nextState: {
      ...state,
      activeEvent,
      pendingCrate,
      nextEventAt: now + def.durationMs + 38_000 + Math.floor(rng() * 28_000),
      stats: {
        ...state.stats,
        eventsWitnessed: state.stats.eventsWitnessed + 1,
      },
    },
    event: activeEvent,
  };
}

export function claimDeliveryCrate(
  state: GameState,
  rng: () => number = Math.random,
  now: number = Date.now(),
): { nextState: GameState; creature: CreatureInstance; bonusIngredient: IngredientId; salvaged: number } | null {
  if (!state.pendingCrate) return null;
  const rarity = rollRarity(state, rng, 'Rare', now);
  const template = pickTemplateForRarity(rarity, rng, false);
  const creature = instantiateTemplate(template, 'event', {
    isGolden: rng() < 0.25,
  });

  const ingPool = INGREDIENTS.slice(4); // Better ingredients!
  const bonusIng = ingPool[Math.floor(rng() * ingPool.length)]!.id;

  const { nextState: afterStorage, salvagedCoins } = addCreatureToStorage(state, creature, true);
  return {
    nextState: {
      ...afterStorage,
      pendingCrate: null,
      ingredients: {
        ...afterStorage.ingredients,
        [bonusIng]: (afterStorage.ingredients[bonusIng] ?? 0) + 1,
      },
    },
    creature,
    bonusIngredient: bonusIng,
    salvaged: salvagedCoins,
  };
}

export function getDailyMysteryCreature(dateKey: string = getLocalDateKey()): CreatureTemplate {
  const rng = createSeededRng(`brainrot_daily_${dateKey}`);
  const pool = CREATURES.filter((c) => rarityIndex(c.baseRarity) >= rarityIndex('Rare'));
  return pool[Math.floor(rng() * pool.length)] ?? CREATURES[0]!;
}

export function canClaimDailyReward(state: GameState, dateKey: string = getLocalDateKey()): boolean {
  return state.lastDailyClaimDate !== dateKey;
}

export function claimDailyReward(
  state: GameState,
  dateKey: string = getLocalDateKey(),
  yesterdayKey: string = getPreviousDateKey(),
): { nextState: GameState; dayNumber: number; bonusCreature: CreatureInstance | null } | null {
  if (!canClaimDailyReward(state, dateKey)) return null;

  const isConsecutive = state.lastDailyClaimDate === yesterdayKey;
  const nextStreak = isConsecutive ? state.dailyStreak + 1 : 1;
  const dayIndex = (nextStreak - 1) % DAILY_REWARDS.length;
  const reward = DAILY_REWARDS[dayIndex]!;

  const nextIngredients = { ...state.ingredients };
  for (const [key, amt] of Object.entries(reward.ingredients)) {
    const id = key as IngredientId;
    nextIngredients[id] = (nextIngredients[id] ?? 0) + (amt ?? 0);
  }

  let nextState: GameState = {
    ...state,
    coins: state.coins + reward.coins,
    ingredients: nextIngredients,
    dailyStreak: nextStreak,
    lastDailyClaimDate: dateKey,
    stats: {
      ...state.stats,
      totalEarned: state.stats.totalEarned + reward.coins,
      lifetimeEarned: state.stats.lifetimeEarned + reward.coins,
    },
  };

  let bonusCreature: CreatureInstance | null = null;
  if (reward.bonusRarity) {
    const tpl = pickTemplateForRarity(reward.bonusRarity, Math.random, false);
    bonusCreature = instantiateTemplate(tpl, 'mystery', { isGolden: reward.day === 7 });
    const res = addCreatureToStorage(nextState, bonusCreature, true);
    nextState = res.nextState;
  }

  return {
    nextState,
    dayNumber: reward.day,
    bonusCreature,
  };
}

export function canClaimDailyMysteryCreature(state: GameState, dateKey: string = getLocalDateKey()): boolean {
  return state.lastMysteryCreatureDate !== dateKey;
}

export function claimDailyMysteryCreature(
  state: GameState,
  dateKey: string = getLocalDateKey(),
): { nextState: GameState; creature: CreatureInstance; salvagedCoins: number } | null {
  if (!canClaimDailyMysteryCreature(state, dateKey)) return null;
  const template = getDailyMysteryCreature(dateKey);
  const rng = createSeededRng(`daily_roll_${dateKey}_${state.stats.rebirthCount}`);
  const creature = instantiateTemplate(template, 'mystery', {
    isGolden: rng() < 0.2,
  });
  const res = addCreatureToStorage(
    {
      ...state,
      lastMysteryCreatureDate: dateKey,
    },
    creature,
    true,
  );
  return {
    nextState: res.nextState,
    creature,
    salvagedCoins: res.salvagedCoins,
  };
}

export function getUnclaimedAchievements(state: GameState): string[] {
  return ACHIEVEMENTS.filter(
    (a) => !state.claimedAchievements.includes(a.id) && a.check(state),
  ).map((a) => a.id);
}

export function claimAchievement(state: GameState, achievementId: string): GameState | null {
  if (state.claimedAchievements.includes(achievementId)) return null;
  const def = ACHIEVEMENTS.find((a) => a.id === achievementId);
  if (!def || !def.check(state)) return null;

  const nextIngredients = { ...state.ingredients };
  if (def.rewardIngredients) {
    for (const [k, v] of Object.entries(def.rewardIngredients)) {
      const id = k as IngredientId;
      nextIngredients[id] = (nextIngredients[id] ?? 0) + (v ?? 0);
    }
  }

  return {
    ...state,
    coins: state.coins + def.rewardCoins,
    ingredients: nextIngredients,
    claimedAchievements: [...state.claimedAchievements, achievementId],
    stats: {
      ...state.stats,
      totalEarned: state.stats.totalEarned + def.rewardCoins,
      lifetimeEarned: state.stats.lifetimeEarned + def.rewardCoins,
    },
  };
}

export function claimCollectionMilestone(state: GameState, count: number): GameState | null {
  if (state.claimedMilestones.includes(count)) return null;
  if (state.discoveredCuratedIds.length < count) return null;
  const milestone = COLLECTION_MILESTONES.find((m) => m.count === count);
  if (!milestone) return null;

  return {
    ...state,
    coins: state.coins + milestone.rewardCoins,
    claimedMilestones: [...state.claimedMilestones, count],
    stats: {
      ...state.stats,
      totalEarned: state.stats.totalEarned + milestone.rewardCoins,
      lifetimeEarned: state.stats.lifetimeEarned + milestone.rewardCoins,
    },
  };
}

export const REBIRTH_MIN_RUN_EARNED = 15_000;

export function getPendingRebirthEssence(state: GameState): number {
  if (state.stats.totalEarned < REBIRTH_MIN_RUN_EARNED) return 0;
  return Math.max(1, Math.floor(Math.pow(state.stats.totalEarned / REBIRTH_MIN_RUN_EARNED, 0.55)));
}

export function performRebirth(state: GameState, now: number = Date.now()): { nextState: GameState; gainedEssence: number } | null {
  const gained = getPendingRebirthEssence(state);
  if (gained <= 0) return null;

  const fresh = createInitialState(now);
  return {
    gainedEssence: gained,
    nextState: {
      ...fresh,
      ceoName: state.ceoName,
      essence: state.essence + gained,
      coins: 150 + state.essence * 50,
      discoveredCuratedIds: state.discoveredCuratedIds,
      discoveredCustomHybrids: state.discoveredCustomHybrids,
      claimedAchievements: state.claimedAchievements,
      claimedMilestones: state.claimedMilestones,
      dailyStreak: state.dailyStreak,
      lastDailyClaimDate: state.lastDailyClaimDate,
      lastMysteryCreatureDate: state.lastMysteryCreatureDate,
      settings: state.settings,
      stats: {
        ...fresh.stats,
        lifetimeEarned: state.stats.lifetimeEarned,
        totalCollected: state.stats.totalCollected,
        totalSold: state.stats.totalSold,
        totalMutations: state.stats.totalMutations,
        totalHybrids: state.stats.totalHybrids,
        totalCranks: state.stats.totalCranks,
        eventsWitnessed: state.stats.eventsWitnessed,
        godsDiscovered: state.stats.godsDiscovered,
        rebirthCount: state.stats.rebirthCount + 1,
      },
    },
  };
}

export function calculateOfflineProgress(
  state: GameState,
  now: number = Date.now(),
): { nextState: GameState; elapsedSec: number; coinsEarned: number } {
  const elapsedSec = Math.min(28_800, Math.max(0, Math.floor((now - state.lastSavedAt) / 1000)));
  if (elapsedSec < 20) {
    return { nextState: { ...state, lastSavedAt: now }, elapsedSec: 0, coinsEarned: 0 };
  }
  const rate = getTotalIncomePerSec(state, state.lastSavedAt);
  const efficiency = state.upgrades.autoCollect > 0 ? 0.75 : 0.5;
  const coinsEarned = Math.floor(rate * elapsedSec * efficiency);
  return {
    elapsedSec,
    coinsEarned,
    nextState: {
      ...state,
      coins: state.coins + coinsEarned,
      lastSavedAt: now,
      activeEvent: state.activeEvent && state.activeEvent.endsAt > now ? state.activeEvent : null,
      stats: {
        ...state.stats,
        totalEarned: state.stats.totalEarned + coinsEarned,
        lifetimeEarned: state.stats.lifetimeEarned + coinsEarned,
      },
    },
  };
}

export function saveGameState(state: GameState, now: number = Date.now()): void {
  try {
    const payload: GameState = {
      ...state,
      lastSavedAt: now,
    };
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function parseSavedState(raw: string): GameState | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const obj = parsed as Partial<GameState>;
    if (typeof obj.coins !== 'number' || !Array.isArray(obj.storage)) return null;

    const fallback = createInitialState();
    return {
      ...fallback,
      ...obj,
      ingredients: { ...fallback.ingredients, ...(obj.ingredients ?? {}) },
      upgrades: { ...fallback.upgrades, ...(obj.upgrades ?? {}) },
      stats: { ...fallback.stats, ...(obj.stats ?? {}) },
      settings: { ...fallback.settings, ...(obj.settings ?? {}) },
      beltItems: Array.isArray(obj.beltItems) ? obj.beltItems : fallback.beltItems,
      discoveredCuratedIds: Array.isArray(obj.discoveredCuratedIds)
        ? obj.discoveredCuratedIds
        : fallback.discoveredCuratedIds,
      discoveredCustomHybrids: obj.discoveredCustomHybrids ?? {},
      claimedAchievements: Array.isArray(obj.claimedAchievements) ? obj.claimedAchievements : [],
      claimedMilestones: Array.isArray(obj.claimedMilestones) ? obj.claimedMilestones : [],
    };
  } catch {
    return null;
  }
}

export function loadGameState(): GameState {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = parseSavedState(raw);
    return parsed ?? createInitialState();
  } catch {
    return createInitialState();
  }
}

export function createBeltItem(
  state: GameState,
  lineIndex: number,
  rng: () => number = Math.random,
  now: number = Date.now(),
): BeltItem {
  return {
    uid: createUid('belt'),
    lineIndex,
    progress: 0,
    creature: spawnBeltCreature(state, rng, now),
    speedJitter: 0.94 + rng() * 0.14,
  };
}
