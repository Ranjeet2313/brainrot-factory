import { describe, expect, it } from 'vitest';
import { CREATURES, CREATURE_MAP, RARITY_ORDER } from '../data/creatures';
import { RANDOM_EVENTS } from '../data/events';
import { UPGRADES } from '../data/upgrades';
import {
  REBIRTH_MIN_RUN_EARNED,
  addCreatureToStorage,
  blendCreatures,
  buyIngredient,
  buyUpgrade,
  calculateOfflineProgress,
  claimAchievement,
  claimCollectionMilestone,
  claimDailyMysteryCreature,
  claimDailyReward,
  claimDeliveryCrate,
  createInitialState,
  generatePortmanteauName,
  getBeltLineCount,
  getDailyMysteryCreature,
  getPendingRebirthEssence,
  getSpawnIntervalMs,
  getStorageCapacity,
  getTotalIncomePerSec,
  instantiateTemplate,
  mutateCreatureWithIngredient,
  parseSavedState,
  performRebirth,
  sellCreature,
  sellUnlockedByRarity,
  triggerRandomEvent,
} from './gameLogic';

describe('BRAINROT FACTORY core engine', () => {
  it('starts directly in an active playable factory with starter and belt item', () => {
    const state = createInitialState(1_000_000);
    expect(state.storage.length).toBe(1);
    expect(state.beltItems.length).toBe(1);
    expect(state.coins).toBeGreaterThan(0);
    expect(getTotalIncomePerSec(state, 1_000_000)).toBeGreaterThan(0);
    expect(RARITY_ORDER).toEqual([
      'Common',
      'Uncommon',
      'Rare',
      'Epic',
      'Legendary',
      'Mythical',
      'BRAINROT GOD',
    ]);
  });

  it('produces curated iconic ingredient mutations including Banandile, Microwavacat, Fridgechicken, and Toastshark', () => {
    let state = createInitialState(10_000);
    state = {
      ...state,
      ingredients: { ...state.ingredients, banana: 2, microwave: 2, fridge: 2, toaster: 2 },
    };

    const pairs: Array<[string, 'banana' | 'microwave' | 'fridge' | 'toaster', string]> = [
      ['croc', 'banana', 'Banandile'],
      ['cat', 'microwave', 'Microwavacat'],
      ['chicken', 'fridge', 'Fridgechicken'],
      ['shark', 'toaster', 'Toastshark'],
    ];

    for (const [tplId, ingId, expectedName] of pairs) {
      const cr = instantiateTemplate(CREATURE_MAP[tplId]!, 'belt');
      const withCr = { ...state, storage: [cr] };
      const res = mutateCreatureWithIngredient(withCr, cr, ingId, () => 0.5, 10_000);
      expect(res).not.toBeNull();
      expect(res!.outcome.creature.name).toContain(expectedName);
      expect(res!.outcome.outcomeType).toBe('curated');
    }
  });

  it('blends iconic hybrid pairs and generates procedural hybrids for arbitrary pairs', () => {
    const state = createInitialState(50_000);
    const shark = instantiateTemplate(CREATURE_MAP['shark']!, 'belt');
    const toaster = instantiateTemplate(CREATURE_MAP['toaster']!, 'belt');
    const shrimp = instantiateTemplate(CREATURE_MAP['shrimp']!, 'belt');
    const pigeon = instantiateTemplate(CREATURE_MAP['pigeon']!, 'belt');

    const withCurated = { ...state, storage: [shark, toaster] };
    const curatedRes = blendCreatures(withCurated, shark.uid, toaster.uid, () => 0.5, 50_000);
    expect(curatedRes).not.toBeNull();
    expect(curatedRes!.outcome.creature.name).toContain('Toastshark');

    const withProc = { ...state, storage: [shrimp, pigeon] };
    const procRes = blendCreatures(withProc, shrimp.uid, pigeon.uid, () => 0.9, 50_000);
    expect(procRes).not.toBeNull();
    expect(procRes!.nextState.storage.length).toBe(1);
    expect(procRes!.outcome.creature.incomePerSec).toBeGreaterThan(
      shrimp.incomePerSec + pigeon.incomePerSec,
    );
    expect(Object.keys(procRes!.nextState.discoveredCustomHybrids).length).toBe(1);

    expect(generatePortmanteauName('Swamp Crocodile', 'Sentient Banana').length).toBeGreaterThan(3);
  });

  it('supports all 6 factory upgrades and ingredient market purchases', () => {
    expect(UPGRADES.length).toBe(6);
    let state = { ...createInitialState(10_000), coins: 50_000 };
    const baseSpeed = getSpawnIntervalMs(state, 10_000);
    const baseCap = getStorageCapacity(state);
    const baseLines = getBeltLineCount(state);

    for (const u of UPGRADES) {
      const next = buyUpgrade(state, u.id);
      expect(next).not.toBeNull();
      state = next!;
      expect(state.upgrades[u.id]).toBe(1);
    }

    expect(getSpawnIntervalMs(state, 10_000)).toBeLessThan(baseSpeed);
    expect(getStorageCapacity(state)).toBeGreaterThan(baseCap);
    expect(getBeltLineCount(state)).toBe(baseLines + 1);

    const afterIng = buyIngredient(state, 'uranium', 2);
    expect(afterIng).not.toBeNull();
    expect(afterIng!.ingredients.uranium).toBe(2);
  });

  it('applies random factory events and allows claiming mystery airdrop crates', () => {
    expect(RANDOM_EVENTS.length).toBe(6);
    const now = 100_000;
    const base = createInitialState(now);
    const baseIncome = getTotalIncomePerSec(base, now);

    const dbl = triggerRandomEvent(base, 'double_income', () => 0.5, now);
    expect(getTotalIncomePerSec(dbl.nextState, now + 1000)).toBeCloseTo(baseIncome * 2);

    const delivery = triggerRandomEvent(base, 'mystery_delivery', () => 0.5, now);
    expect(delivery.nextState.pendingCrate).not.toBeNull();
    const claimed = claimDeliveryCrate(delivery.nextState, () => 0.5, now + 500);
    expect(claimed).not.toBeNull();
    expect(claimed!.nextState.pendingCrate).toBeNull();
    expect(claimed!.nextState.storage.length).toBe(2);
  });

  it('handles storage overflow salvage, locking, and batch selling', () => {
    let state = createInitialState(10_000);
    const cap = getStorageCapacity(state);
    for (let i = 0; i < cap; i += 1) {
      const res = addCreatureToStorage(state, instantiateTemplate(CREATURE_MAP['cat']!, 'belt'));
      state = res.nextState;
    }
    expect(state.storage.length).toBe(cap);

    // Next collect overflows to salvage cash
    const overflow = addCreatureToStorage(state, instantiateTemplate(CREATURE_MAP['croc']!, 'belt'));
    expect(overflow.collected).toBe(false);
    expect(overflow.salvagedCoins).toBeGreaterThan(0);

    // Locked creature cannot be sold
    const god = instantiateTemplate(CREATURE_MAP['brainrot_god_alpha']!, 'event');
    expect(god.locked).toBe(true);
    const withGod = { ...overflow.nextState, storage: [god, ...overflow.nextState.storage.slice(1)] };
    expect(sellCreature(withGod, god.uid)).toBeNull();

    const batch = sellUnlockedByRarity(withGod, 'Common');
    expect(batch.count).toBeGreaterThan(0);
    expect(batch.earned).toBeGreaterThan(0);
  });

  it('supports daily rewards, deterministic daily mystery creatures, achievements, and milestones', () => {
    const state = createInitialState(10_000);
    const dateKey = '2026-12-27';

    const daily = claimDailyReward(state, dateKey, '2026-12-26');
    expect(daily).not.toBeNull();
    expect(daily!.dayNumber).toBe(1);
    expect(claimDailyReward(daily!.nextState, dateKey, '2026-12-26')).toBeNull();

    const m1 = getDailyMysteryCreature(dateKey);
    const m2 = getDailyMysteryCreature(dateKey);
    expect(m1.id).toBe(m2.id);

    const mysteryClaim = claimDailyMysteryCreature(daily!.nextState, dateKey);
    expect(mysteryClaim).not.toBeNull();
    expect(claimDailyMysteryCreature(mysteryClaim!.nextState, dateKey)).toBeNull();

    // Unlock first_collect achievement
    const collected = addCreatureToStorage(
      mysteryClaim!.nextState,
      instantiateTemplate(CREATURE_MAP['cat']!, 'belt'),
    ).nextState;
    const ach = claimAchievement(collected, 'first_collect');
    expect(ach).not.toBeNull();

    // Collection milestone
    const manyDiscovered = {
      ...ach!,
      discoveredCuratedIds: CREATURES.slice(0, 8).map((c) => c.id),
    };
    const ms = claimCollectionMilestone(manyDiscovered, 8);
    expect(ms).not.toBeNull();
    expect(ms!.claimedMilestones).toContain(8);
  });

  it('performs Prestige Rebirth preserving Brainrotpedia and awards Essence, and persists/recovers saves', () => {
    const now = 500_000;
    let state = createInitialState(now);
    state = {
      ...state,
      discoveredCuratedIds: ['derpy_blob', 'banandile', 'toastshark'],
      stats: {
        ...state.stats,
        totalEarned: REBIRTH_MIN_RUN_EARNED * 2,
        lifetimeEarned: REBIRTH_MIN_RUN_EARNED * 2,
      },
    };
    expect(getPendingRebirthEssence(state)).toBeGreaterThanOrEqual(1);

    const rebirthed = performRebirth(state, now + 1000);
    expect(rebirthed).not.toBeNull();
    expect(rebirthed!.nextState.essence).toBeGreaterThanOrEqual(1);
    expect(rebirthed!.nextState.discoveredCuratedIds).toEqual(['derpy_blob', 'banandile', 'toastshark']);
    expect(rebirthed!.nextState.stats.rebirthCount).toBe(1);
    expect(rebirthed!.nextState.stats.totalEarned).toBe(0);

    // Save parsing + offline earnings
    const json = JSON.stringify(rebirthed!.nextState);
    const parsed = parseSavedState(json);
    expect(parsed).not.toBeNull();
    const offline = calculateOfflineProgress(parsed!, now + 1000 + 120_000);
    expect(offline.elapsedSec).toBe(120);
    expect(offline.coinsEarned).toBeGreaterThan(0);
  });
});
