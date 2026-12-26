import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Factory, FlaskConical, Trophy, Zap } from 'lucide-react';
import { Brainrotpedia } from './components/Brainrotpedia';
import { FactoryFloor } from './components/FactoryFloor';
import { CelebrationModal, OfflineModal, SettingsModal } from './components/Modals';
import { MutationLab } from './components/MutationLab';
import { ParticleLayer, type ParticleHandle } from './components/ParticleLayer';
import { ProgressionHub } from './components/ProgressionHub';
import { TopHud } from './components/TopHud';
import { UpgradesPanel } from './components/UpgradesPanel';
import { CREATURE_MAP, INGREDIENT_MAP, RARITY_META } from './data/creatures';
import { EVENT_MAP } from './data/events';
import { ACHIEVEMENTS, COLLECTION_MILESTONES } from './data/progression';
import { UPGRADES, getUpgradeCost } from './data/upgrades';
import { createUid, formatMoney, getLocalDateKey } from './engine/format';
import {
  addCreatureToStorage,
  blendCreatures,
  buyIngredient,
  buyUpgrade,
  calculateOfflineProgress,
  canClaimDailyMysteryCreature,
  canClaimDailyReward,
  claimAchievement,
  claimCollectionMilestone,
  claimDailyMysteryCreature,
  claimDailyReward,
  claimDeliveryCrate,
  createBeltItem,
  createInitialState,
  getBeltLineCount,
  getBeltSpeedPctPerSec,
  getEffectiveSellValue,
  getPendingRebirthEssence,
  getSpawnIntervalMs,
  getStorageCapacity,
  getTotalIncomePerSec,
  getUnclaimedAchievements,
  loadGameState,
  mutateCreatureWithIngredient,
  parseSavedState,
  performRebirth,
  rarityIndex,
  saveGameState,
  sellCreature,
  sellUnlockedByRarity,
  triggerRandomEvent,
  type MutationOutcome,
} from './engine/gameLogic';
import { soundEngine } from './engine/sound';
import type {
  CreatureInstance,
  FloatingPopup,
  GameState,
  GameTab,
  IngredientId,
  Rarity,
  UpgradeId,
} from './types/game';

interface ToastItem {
  id: string;
  title: string;
  body: string;
  accent: string;
}

interface CelebrationState {
  title: string;
  subtitle: string;
  creature: CreatureInstance | null;
}

export function App() {
  const [state, setState] = useState<GameState>(() => {
    const loaded = loadGameState();
    const { nextState, elapsedSec, coinsEarned } = calculateOfflineProgress(loaded);
    if (elapsedSec >= 20 && coinsEarned > 0) {
      window.setTimeout(() => {
        setOfflineData({ elapsedSec, coinsEarned });
      }, 150);
    }
    return nextState;
  });

  const [now, setNow] = useState<number>(() => Date.now());
  const [activeTab, setActiveTab] = useState<GameTab>('factory');
  const [labInitialMode, setLabInitialMode] = useState<'ingredient' | 'hybrid'>('ingredient');
  const [labPreselectUid, setLabPreselectUid] = useState<string | null>(null);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [celebration, setCelebration] = useState<CelebrationState | null>(null);
  const [offlineData, setOfflineData] = useState<{ elapsedSec: number; coinsEarned: number } | null>(
    null,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const particleRef = useRef<ParticleHandle | null>(null);
  const stateRef = useRef<GameState>(state);
  const lastTickRef = useRef<number>(Date.now());
  const lastLineSpawnRef = useRef<number[]>([Date.now(), Date.now(), Date.now(), Date.now()]);

  stateRef.current = state;

  useEffect(() => {
    soundEngine.setConfig(state.settings.muted, state.settings.volume);
  }, [state.settings.muted, state.settings.volume]);

  const pushToast = useCallback((title: string, body: string, accent = '#38bdf8') => {
    const id = createUid('toast');
    setToasts((prev) => [...prev.slice(-3), { id, title, body, accent }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const triggerShake = useCallback(() => {
    if (stateRef.current.settings.reducedMotion) return;
    setIsShaking(true);
    window.setTimeout(() => setIsShaking(false), 380);
  }, []);

  const spawnPopup = useCallback(
    (x: number, y: number, text: string, color = '#facc15', size: FloatingPopup['size'] = 'md') => {
      const id = createUid('pop');
      setPopups((prev) => [...prev.slice(-18), { id, x, y, text, color, size }]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 950);
    },
    [],
  );

  const burstAtEvent = useCallback(
    (e: React.MouseEvent | undefined, colors?: string[], count?: number) => {
      if (!e) return;
      const x = e.clientX || window.innerWidth / 2;
      const y = e.clientY || window.innerHeight / 2;
      particleRef.current?.burst(x, y, colors, count);
    },
    [],
  );

  // Main real-time 20Hz simulation loop
  useEffect(() => {
    const interval = window.setInterval(() => {
      const currentNow = Date.now();
      const dtMs = Math.min(250, Math.max(10, currentNow - lastTickRef.current));
      const dtSec = dtMs / 1000;
      lastTickRef.current = currentNow;
      setNow(currentNow);

      setState((prev) => {
        let next = prev;

        // 1. Expire active events / crates
        if (next.activeEvent && next.activeEvent.endsAt <= currentNow) {
          next = { ...next, activeEvent: null };
        }
        if (next.pendingCrate && next.pendingCrate.expiresAt <= currentNow) {
          next = { ...next, pendingCrate: null };
        }

        // 2. Trigger new random event if timer reached
        if (!next.activeEvent && currentNow >= next.nextEventAt) {
          const triggered = triggerRandomEvent(next, undefined, Math.random, currentNow);
          next = triggered.nextState;
          const evDef = EVENT_MAP[triggered.event.id];
          soundEngine.playEventAlert();
          pushToast(`${evDef.emoji} ${evDef.name}`, evDef.tagline, evDef.accentColor);
          if (triggered.event.id === 'factory_meltdown' || triggered.event.id === 'creature_invasion') {
            triggerShake();
          }
        }

        // 3. Passive income tick
        const incomeEarned = getTotalIncomePerSec(next, currentNow) * dtSec;
        if (incomeEarned > 0) {
          next = {
            ...next,
            coins: next.coins + incomeEarned,
            stats: {
              ...next.stats,
              totalEarned: next.stats.totalEarned + incomeEarned,
              lifetimeEarned: next.stats.lifetimeEarned + incomeEarned,
            },
          };
        }

        // 4. Advance belt creatures + Auto-Collect / Salvage
        const beltSpeed = getBeltSpeedPctPerSec(next, currentNow);
        const autoActive = next.upgrades.autoCollect > 0 && next.autoCollectEnabled;
        const cap = getStorageCapacity(next);
        const updatedBeltItems = [];

        for (const item of next.beltItems) {
          const movedProgress = item.progress + beltSpeed * item.speedJitter * dtSec;

          if (autoActive && movedProgress >= 90 && next.storage.length < cap) {
            const wasDiscovered = next.discoveredCuratedIds.includes(item.creature.templateId);
            const res = addCreatureToStorage(next, item.creature, true);
            next = res.nextState;
            const bonusCoins =
              next.upgrades.autoCollect > 1
                ? Math.round(
                    getEffectiveSellValue(item.creature, next, currentNow) *
                      ((next.upgrades.autoCollect - 1) * 0.15),
                  )
                : 0;
            if (bonusCoins > 0) {
              next = {
                ...next,
                coins: next.coins + bonusCoins,
                stats: {
                  ...next.stats,
                  totalEarned: next.stats.totalEarned + bonusCoins,
                  lifetimeEarned: next.stats.lifetimeEarned + bonusCoins,
                },
              };
            }
            if (!wasDiscovered && CREATURE_MAP[item.creature.templateId]) {
              pushToast(
                '📖 Auto-Claw New Discovery!',
                `${item.creature.name} (${item.creature.rarity}) added to Brainrotpedia!`,
                RARITY_META[item.creature.rarity].color,
              );
            }
            continue;
          }

          if (movedProgress >= 100) {
            const salvage = Math.max(
              5,
              Math.round(getEffectiveSellValue(item.creature, next, currentNow) * 0.55),
            );
            next = {
              ...next,
              coins: next.coins + salvage,
              stats: {
                ...next.stats,
                totalEarned: next.stats.totalEarned + salvage,
                lifetimeEarned: next.stats.lifetimeEarned + salvage,
              },
            };
            continue;
          }

          updatedBeltItems.push({ ...item, progress: movedProgress });
        }

        // 5. Spawn new creatures onto active conveyor lines
        const lineCount = getBeltLineCount(next);
        const spawnInterval = getSpawnIntervalMs(next, currentNow);
        const spawnedBeltItems = [...updatedBeltItems];

        for (let line = 0; line < lineCount; line += 1) {
          const lastSpawn = lastLineSpawnRef.current[line] ?? 0;
          const staggerOffset = line * 650;
          const lineItems = spawnedBeltItems.filter((i) => i.lineIndex === line);
          const hasSpaceAtStart = !lineItems.some((i) => i.progress < 18);

          if (
            currentNow - lastSpawn >= spawnInterval + (lineItems.length === 0 ? 0 : staggerOffset * 0.15) &&
            lineItems.length < 5 &&
            hasSpaceAtStart
          ) {
            lastLineSpawnRef.current[line] = currentNow;
            spawnedBeltItems.push(createBeltItem(next, line, Math.random, currentNow));
          }
        }

        return {
          ...next,
          beltItems: spawnedBeltItems,
        };
      });
    }, 50);

    return () => window.clearInterval(interval);
  }, [pushToast, triggerShake]);

  // Auto-save every 4 seconds & on unload
  useEffect(() => {
    const saveTimer = window.setInterval(() => {
      saveGameState(stateRef.current);
    }, 4000);
    const handleUnload = () => saveGameState(stateRef.current);
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.clearInterval(saveTimer);
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, []);

  // Handlers
  const handleCollectBeltItem = (uid: string, e: React.MouseEvent) => {
    const item = stateRef.current.beltItems.find((i) => i.uid === uid);
    if (!item) return;

    const wasDiscovered = stateRef.current.discoveredCuratedIds.includes(item.creature.templateId);
    const res = addCreatureToStorage(
      {
        ...stateRef.current,
        beltItems: stateRef.current.beltItems.filter((i) => i.uid !== uid),
      },
      item.creature,
      true,
    );

    setState(res.nextState);
    const meta = RARITY_META[item.creature.rarity];

    if (res.collected) {
      soundEngine.playDiscovery(item.creature.rarity);
      burstAtEvent(e, [meta.color, meta.borderColor, '#ffffff'], item.creature.rarity === 'BRAINROT GOD' ? 40 : 18);
      spawnPopup(
        e.clientX,
        e.clientY - 16,
        wasDiscovered ? `+${item.creature.name}` : `NEW! ${item.creature.name}`,
        meta.color,
        rarityIndex(item.creature.rarity) >= rarityIndex('Epic') ? 'lg' : 'md',
      );
      if (!wasDiscovered && CREATURE_MAP[item.creature.templateId]) {
        pushToast('📖 NEW BRAINROTPEDIA ENTRY!', `${item.creature.name} (${item.creature.rarity})`, meta.color);
      }
      if (item.creature.rarity === 'BRAINROT GOD') {
        triggerShake();
        setCelebration({
          title: '👑 BRAINROT GOD DISCOVERED!',
          subtitle: 'Reality itself trembles before your factory.',
          creature: item.creature,
        });
      }
    } else {
      soundEngine.playCoin();
      burstAtEvent(e, ['#facc15', '#4ade80'], 12);
      spawnPopup(e.clientX, e.clientY - 16, `+${formatMoney(res.salvagedCoins)} Salvage`, '#facc15');
    }
  };

  const handleManualCrank = (e: React.MouseEvent) => {
    soundEngine.playCrank();
    const clickBonus = Math.max(
      4,
      Math.round(4 + stateRef.current.upgrades.speed * 3 + getTotalIncomePerSec(stateRef.current) * 0.25),
    );
    burstAtEvent(e, ['#facc15', '#fb923c', '#ffffff'], 10);
    spawnPopup(e.clientX, e.clientY - 18, `+${formatMoney(clickBonus)} ⚡`, '#facc15', 'sm');

    // Push items forward + fast-forward next spawn timer
    lastLineSpawnRef.current = lastLineSpawnRef.current.map((t) => t - 650);
    setState((prev) => ({
      ...prev,
      coins: prev.coins + clickBonus,
      beltItems: prev.beltItems.map((b) => ({ ...b, progress: Math.min(99, b.progress + 9) })),
      stats: {
        ...prev.stats,
        totalCranks: prev.stats.totalCranks + 1,
        totalEarned: prev.stats.totalEarned + clickBonus,
        lifetimeEarned: prev.stats.lifetimeEarned + clickBonus,
      },
    }));
  };

  const handleSellCreature = (uid: string, e: React.MouseEvent) => {
    const res = sellCreature(stateRef.current, uid, Date.now());
    if (!res) {
      soundEngine.playBonk();
      return;
    }
    setState(res.nextState);
    soundEngine.playCoin();
    burstAtEvent(e, ['#4ade80', '#facc15'], 14);
    spawnPopup(e.clientX, e.clientY - 16, `+${formatMoney(res.earned)}`, '#4ade80', 'md');
  };

  const handleSellBatch = (maxRarity: Rarity, e: React.MouseEvent) => {
    const res = sellUnlockedByRarity(stateRef.current, maxRarity, Date.now());
    if (res.count === 0) return;
    setState(res.nextState);
    soundEngine.playCoin();
    burstAtEvent(e, ['#4ade80', '#facc15', '#fb923c'], 22);
    spawnPopup(
      e.clientX,
      e.clientY - 16,
      `Sold ${res.count} for +${formatMoney(res.earned)}!`,
      '#4ade80',
      'lg',
    );
  };

  const handleToggleLock = (uid: string) => {
    soundEngine.playPop(-60);
    setState((prev) => ({
      ...prev,
      storage: prev.storage.map((c) => (c.uid === uid ? { ...c, locked: !c.locked } : c)),
    }));
  };

  const handleMutateIngredient = (
    creatureUid: string,
    ingredientId: IngredientId,
    e: React.MouseEvent,
  ): MutationOutcome | null => {
    const target = stateRef.current.storage.find((c) => c.uid === creatureUid);
    if (!target) return null;
    const res = mutateCreatureWithIngredient(stateRef.current, target, ingredientId);
    if (!res) {
      soundEngine.playBonk();
      return null;
    }
    setState(res.nextState);
    soundEngine.playMutate();
    window.setTimeout(() => soundEngine.playDiscovery(res.outcome.creature.rarity), 180);

    const meta = RARITY_META[res.outcome.creature.rarity];
    burstAtEvent(e, [meta.color, '#c084fc', '#facc15'], 28);
    spawnPopup(e.clientX, e.clientY - 22, res.outcome.creature.name, meta.color, 'lg');

    if (res.outcome.creature.rarity === 'BRAINROT GOD') {
      triggerShake();
      setCelebration({
        title: '👑 ASCENDED MUTATION!',
        subtitle: 'You forged a BRAINROT GOD in the Mutation Lab!',
        creature: res.outcome.creature,
      });
    } else if (res.outcome.isNewDiscovery) {
      pushToast('🧬 NEW MUTANT DISCOVERED!', res.outcome.creature.name, meta.color);
    }
    return res.outcome;
  };

  const handleBlendCreatures = (
    uidA: string,
    uidB: string,
    e: React.MouseEvent,
  ): MutationOutcome | null => {
    const res = blendCreatures(stateRef.current, uidA, uidB);
    if (!res) {
      soundEngine.playBonk();
      return null;
    }
    setState(res.nextState);
    soundEngine.playMutate();
    window.setTimeout(() => soundEngine.playDiscovery(res.outcome.creature.rarity), 180);

    const meta = RARITY_META[res.outcome.creature.rarity];
    burstAtEvent(e, [meta.color, '#ec4899', '#38bdf8'], 32);
    spawnPopup(e.clientX, e.clientY - 22, res.outcome.creature.name, meta.color, 'lg');

    if (res.outcome.creature.rarity === 'BRAINROT GOD') {
      triggerShake();
      setCelebration({
        title: '👑 HYBRID GOD BORN!',
        subtitle: 'The Hybrid Blender just defied all laws of nature!',
        creature: res.outcome.creature,
      });
    } else if (res.outcome.isNewDiscovery) {
      pushToast('🌪️ NEW HYBRID FUSED!', res.outcome.creature.name, meta.color);
    }
    return res.outcome;
  };

  const handleBuyIngredient = (id: IngredientId, qty: number, e: React.MouseEvent) => {
    const next = buyIngredient(stateRef.current, id, qty);
    if (!next) {
      soundEngine.playBonk();
      return;
    }
    setState(next);
    soundEngine.playPop(110);
    const def = INGREDIENT_MAP[id];
    burstAtEvent(e, [def.themeColor, '#ffffff'], 10);
    spawnPopup(e.clientX, e.clientY - 12, `+${qty} ${def.emoji}`, def.themeColor, 'sm');
  };

  const handleBuyUpgrade = (id: UpgradeId, e: React.MouseEvent) => {
    const next = buyUpgrade(stateRef.current, id);
    if (!next) {
      soundEngine.playBonk();
      return;
    }
    setState(next);
    soundEngine.playUpgrade();
    burstAtEvent(e, ['#4ade80', '#38bdf8', '#facc15'], 22);
    spawnPopup(e.clientX, e.clientY - 18, 'UPGRADED! ⚡', '#4ade80', 'lg');
  };

  const handleClaimCrate = (e: React.MouseEvent) => {
    const res = claimDeliveryCrate(stateRef.current);
    if (!res) return;
    setState(res.nextState);
    soundEngine.playDiscovery(res.creature.rarity);
    triggerShake();
    burstAtEvent(e, ['#e879f9', '#facc15', '#38bdf8'], 36);
    setCelebration({
      title: '📦 NEON AIRDROP UNBOXED!',
      subtitle: `Bonus Ingredient: +1 ${INGREDIENT_MAP[res.bonusIngredient].emoji} ${INGREDIENT_MAP[res.bonusIngredient].name}!`,
      creature: res.creature,
    });
  };

  const handleClaimDaily = (e: React.MouseEvent) => {
    const res = claimDailyReward(stateRef.current);
    if (!res) return;
    setState(res.nextState);
    soundEngine.playUpgrade();
    burstAtEvent(e, ['#facc15', '#4ade80', '#38bdf8'], 30);
    pushToast(`📅 Day ${res.dayNumber} Claimed!`, 'Daily coins & ingredients added to your factory!', '#4ade80');
    if (res.bonusCreature) {
      setCelebration({
        title: `🎁 DAY ${res.dayNumber} BONUS CREATURE!`,
        subtitle: 'Added straight to your Containment Pens!',
        creature: res.bonusCreature,
      });
    }
  };

  const handleClaimDailyMystery = (e: React.MouseEvent) => {
    const res = claimDailyMysteryCreature(stateRef.current);
    if (!res) return;
    setState(res.nextState);
    soundEngine.playDiscovery(res.creature.rarity);
    triggerShake();
    burstAtEvent(e, ['#ec4899', '#facc15', '#c084fc'], 38);
    setCelebration({
      title: '🎁 DAILY MYSTERY CREATURE!',
      subtitle:
        res.salvagedCoins > 0
          ? `Storage was full, so it converted into +${formatMoney(res.salvagedCoins)} Salvage!`
          : 'Welcome to your chaotic Containment Pens!',
      creature: res.creature,
    });
  };

  const handleClaimAchievement = (id: string, e: React.MouseEvent) => {
    const next = claimAchievement(stateRef.current, id);
    if (!next) return;
    setState(next);
    soundEngine.playUpgrade();
    burstAtEvent(e, ['#facc15', '#4ade80'], 20);
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (def) {
      spawnPopup(e.clientX, e.clientY - 16, `+${formatMoney(def.rewardCoins)} 🏆`, '#facc15', 'lg');
    }
  };

  const handleClaimAllAchievements = (e: React.MouseEvent) => {
    const ids = getUnclaimedAchievements(stateRef.current);
    if (ids.length === 0) return;
    let curr = stateRef.current;
    for (const id of ids) {
      const next = claimAchievement(curr, id);
      if (next) curr = next;
    }
    setState(curr);
    soundEngine.playUpgrade();
    burstAtEvent(e, ['#facc15', '#4ade80', '#ec4899'], 36);
    spawnPopup(e.clientX, e.clientY - 18, `Claimed ${ids.length} Achievements! 🏆`, '#facc15', 'lg');
  };

  const handleClaimMilestone = (count: number, e: React.MouseEvent) => {
    const next = claimCollectionMilestone(stateRef.current, count);
    if (!next) return;
    setState(next);
    soundEngine.playUpgrade();
    burstAtEvent(e, ['#facc15', '#c084fc'], 28);
    const m = COLLECTION_MILESTONES.find((x) => x.count === count);
    if (m) {
      pushToast('📖 Milestone Claimed!', m.title, '#facc15');
    }
  };

  const handleRebirth = (e: React.MouseEvent) => {
    const res = performRebirth(stateRef.current);
    if (!res) return;
    setState(res.nextState);
    soundEngine.playDiscovery('BRAINROT GOD');
    triggerShake();
    burstAtEvent(e, ['#c084fc', '#f472b6', '#facc15', '#38bdf8'], 50);
    setActiveTab('factory');
    pushToast(
      '🌀 FACTORY ASCENDED!',
      `Gained +${res.gainedEssence} Brainrot Essence! Permanent income boost increased!`,
      '#c084fc',
    );
  };

  const handleTriggerChaos = () => {
    if (stateRef.current.activeEvent || stateRef.current.coins < 400) {
      soundEngine.playBonk();
      return;
    }
    const spent = { ...stateRef.current, coins: stateRef.current.coins - 400 };
    const { nextState, event } = triggerRandomEvent(spent, undefined, Math.random, Date.now());
    setState(nextState);
    const def = EVENT_MAP[event.id];
    soundEngine.playEventAlert();
    triggerShake();
    pushToast(`${def.emoji} ${def.name}`, def.tagline, def.accentColor);
  };

  // Tab Badges
  const totalIngredientsOwned = useMemo(
    () => Object.values(state.ingredients).reduce((s, n) => s + n, 0),
    [state.ingredients],
  );
  const hasAffordableUpgrade = useMemo(
    () =>
      UPGRADES.some(
        (u) => state.upgrades[u.id] < u.maxLevel && state.coins >= getUpgradeCost(u.id, state.upgrades[u.id]),
      ),
    [state.coins, state.upgrades],
  );
  const unclaimedMilestones = useMemo(
    () =>
      COLLECTION_MILESTONES.filter(
        (m) => state.discoveredCuratedIds.length >= m.count && !state.claimedMilestones.includes(m.count),
      ).length,
    [state.discoveredCuratedIds.length, state.claimedMilestones],
  );
  const hubAlerts = useMemo(() => {
    const dateKey = getLocalDateKey();
    let count = getUnclaimedAchievements(state).length;
    if (canClaimDailyReward(state, dateKey)) count += 1;
    if (canClaimDailyMysteryCreature(state, dateKey)) count += 1;
    if (getPendingRebirthEssence(state) > 0) count += 1;
    return count;
  }, [state]);

  return (
    <div className={`app-shell ${isShaking ? 'screen-shake' : ''}`}>
      <ParticleLayer
        ref={particleRef}
        popups={popups}
        reducedMotion={state.settings.reducedMotion}
      />

      <TopHud
        state={state}
        now={now}
        onToggleMute={() =>
          setState((p) => ({ ...p, settings: { ...p.settings, muted: !p.settings.muted } }))
        }
        onOpenSettings={() => setSettingsOpen(true)}
        onTriggerChaosEvent={handleTriggerChaos}
      />

      <nav className="main-nav" aria-label="Factory Sections">
        <button
          type="button"
          className={`nav-tab ${activeTab === 'factory' ? 'active' : ''}`}
          onClick={() => setActiveTab('factory')}
        >
          <Factory size={17} />
          <span>Factory Floor</span>
          {state.pendingCrate && <span className="nav-dot dot-pink">!</span>}
        </button>

        <button
          type="button"
          className={`nav-tab ${activeTab === 'lab' ? 'active' : ''}`}
          onClick={() => setActiveTab('lab')}
        >
          <FlaskConical size={17} />
          <span>Mutation Lab</span>
          {totalIngredientsOwned > 0 && (
            <span className="nav-badge">{totalIngredientsOwned}</span>
          )}
        </button>

        <button
          type="button"
          className={`nav-tab ${activeTab === 'upgrades' ? 'active' : ''}`}
          onClick={() => setActiveTab('upgrades')}
        >
          <Zap size={17} />
          <span>Upgrades</span>
          {hasAffordableUpgrade && <span className="nav-dot dot-green" />}
        </button>

        <button
          type="button"
          className={`nav-tab ${activeTab === 'index' ? 'active' : ''}`}
          onClick={() => setActiveTab('index')}
        >
          <BookOpen size={17} />
          <span>Brainrotpedia</span>
          {unclaimedMilestones > 0 && <span className="nav-dot dot-gold">{unclaimedMilestones}</span>}
        </button>

        <button
          type="button"
          className={`nav-tab ${activeTab === 'hub' ? 'active' : ''}`}
          onClick={() => setActiveTab('hub')}
        >
          <Trophy size={17} />
          <span>Daily &amp; Ranks</span>
          {hubAlerts > 0 && <span className="nav-dot dot-gold">{hubAlerts}</span>}
        </button>
      </nav>

      <main className="main-content">
        {activeTab === 'factory' && (
          <FactoryFloor
            state={state}
            now={now}
            onCollectBeltItem={handleCollectBeltItem}
            onManualCrank={handleManualCrank}
            onToggleAutoCollect={() =>
              setState((p) => ({ ...p, autoCollectEnabled: !p.autoCollectEnabled }))
            }
            onClaimCrate={handleClaimCrate}
            onSellCreature={handleSellCreature}
            onSellRarityBatch={handleSellBatch}
            onToggleLock={handleToggleLock}
            onSendToMutate={(uid) => {
              setLabInitialMode('ingredient');
              setLabPreselectUid(uid);
              setActiveTab('lab');
            }}
            onSendToBlend={(uid) => {
              setLabInitialMode('hybrid');
              setLabPreselectUid(uid);
              setActiveTab('lab');
            }}
            onOpenUpgrades={() => setActiveTab('upgrades')}
          />
        )}

        {activeTab === 'lab' && (
          <MutationLab
            state={state}
            now={now}
            initialMode={labInitialMode}
            preselectedUidA={labPreselectUid}
            onMutateIngredient={handleMutateIngredient}
            onBlendCreatures={handleBlendCreatures}
            onBuyIngredient={handleBuyIngredient}
          />
        )}

        {activeTab === 'upgrades' && (
          <UpgradesPanel state={state} now={now} onBuyUpgrade={handleBuyUpgrade} />
        )}

        {activeTab === 'index' && (
          <Brainrotpedia state={state} onClaimMilestone={handleClaimMilestone} />
        )}

        {activeTab === 'hub' && (
          <ProgressionHub
            state={state}
            onClaimDaily={handleClaimDaily}
            onClaimDailyMystery={handleClaimDailyMystery}
            onClaimAchievement={handleClaimAchievement}
            onClaimAllAchievements={handleClaimAllAchievements}
            onRebirth={handleRebirth}
            onUpdateCeoName={(name) => {
              soundEngine.playPop(80);
              setState((p) => ({ ...p, ceoName: name }));
              pushToast('🏷️ CEO Name Updated', `Welcome, ${name}!`, '#facc15');
            }}
          />
        )}
      </main>

      {/* Live Toast Feed */}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast-card" style={{ borderLeftColor: t.accent }}>
            <strong>{t.title}</strong>
            <span>{t.body}</span>
          </div>
        ))}
      </div>

      {/* Modals */}
      {celebration && (
        <CelebrationModal
          title={celebration.title}
          subtitle={celebration.subtitle}
          creature={celebration.creature}
          onClose={() => setCelebration(null)}
        />
      )}

      {offlineData && (
        <OfflineModal
          elapsedSec={offlineData.elapsedSec}
          coinsEarned={offlineData.coinsEarned}
          onClose={() => {
            soundEngine.playCoin();
            setOfflineData(null);
          }}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          state={state}
          onClose={() => setSettingsOpen(false)}
          onChangeVolume={(vol) =>
            setState((p) => ({ ...p, settings: { ...p.settings, volume: vol } }))
          }
          onToggleMute={() =>
            setState((p) => ({ ...p, settings: { ...p.settings, muted: !p.settings.muted } }))
          }
          onToggleReducedMotion={() =>
            setState((p) => ({
              ...p,
              settings: { ...p.settings, reducedMotion: !p.settings.reducedMotion },
            }))
          }
          onImportSave={(json) => {
            const parsed = parseSavedState(json);
            if (!parsed) return false;
            setState(parsed);
            saveGameState(parsed);
            return true;
          }}
          onHardReset={() => {
            const fresh = createInitialState();
            setState(fresh);
            saveGameState(fresh);
            setActiveTab('factory');
          }}
        />
      )}
    </div>
  );
}

export default App;
