import React, { useMemo, useState } from 'react';
import { Bot, FlaskConical, Lock, Unlock, Sparkles, Trash2, Wrench } from 'lucide-react';
import { RARITY_META, RARITY_ORDER } from '../data/creatures';
import { formatMoney, formatRate } from '../engine/format';
import {
  getBeltLineCount,
  getEffectiveSellValue,
  getGlobalIncomeMultiplier,
  getSpawnIntervalMs,
  getStorageCapacity,
  isEventActive,
  rarityIndex,
} from '../engine/gameLogic';
import type { CreatureInstance, GameState, Rarity } from '../types/game';
import { CreatureArt } from './CreatureArt';

interface FactoryFloorProps {
  state: GameState;
  now: number;
  onCollectBeltItem: (uid: string, e: React.MouseEvent) => void;
  onManualCrank: (e: React.MouseEvent) => void;
  onToggleAutoCollect: () => void;
  onClaimCrate: (e: React.MouseEvent) => void;
  onSellCreature: (uid: string, e: React.MouseEvent) => void;
  onSellRarityBatch: (maxRarity: Rarity, e: React.MouseEvent) => void;
  onToggleLock: (uid: string) => void;
  onSendToMutate: (uid: string) => void;
  onSendToBlend: (uid: string) => void;
  onOpenUpgrades: () => void;
}

type SortMode = 'income' | 'rarity' | 'newest';

export const FactoryFloor: React.FC<FactoryFloorProps> = ({
  state,
  now,
  onCollectBeltItem,
  onManualCrank,
  onToggleAutoCollect,
  onClaimCrate,
  onSellCreature,
  onSellRarityBatch,
  onToggleLock,
  onSendToMutate,
  onSendToBlend,
  onOpenUpgrades,
}) => {
  const [sortMode, setSortMode] = useState<SortMode>('income');
  const [selectedCreature, setSelectedCreature] = useState<CreatureInstance | null>(null);

  const lineCount = getBeltLineCount(state);
  const storageCap = getStorageCapacity(state);
  const storageFull = state.storage.length >= storageCap;
  const globalMult = getGlobalIncomeMultiplier(state, now);
  const spawnIntervalSec = (getSpawnIntervalMs(state, now) / 1000).toFixed(1);
  const autoUnlocked = state.upgrades.autoCollect > 0;
  const invasionActive = isEventActive(state, 'creature_invasion', now);
  const goldActive = isEventActive(state, 'golden_mutation', now);

  const sortedStorage = useMemo(() => {
    const copy = [...state.storage];
    copy.sort((a, b) => {
      if (sortMode === 'income') return b.incomePerSec - a.incomePerSec;
      if (sortMode === 'rarity') {
        const diff = rarityIndex(b.rarity) - rarityIndex(a.rarity);
        return diff !== 0 ? diff : b.incomePerSec - a.incomePerSec;
      }
      return b.discoveredAt - a.discoveredAt;
    });
    return copy;
  }, [state.storage, sortMode]);

  const unlockedCommonsCount = state.storage.filter(
    (c) => !c.locked && c.rarity === 'Common',
  ).length;
  const unlockedLowCount = state.storage.filter(
    (c) => !c.locked && rarityIndex(c.rarity) <= rarityIndex('Uncommon'),
  ).length;

  return (
    <div className="factory-floor">
      {/* Mysterious Delivery Crate Alert */}
      {state.pendingCrate && state.pendingCrate.expiresAt > now && (
        <div className="airdrop-banner">
          <div className="airdrop-info">
            <span className="airdrop-icon">📦✨</span>
            <div>
              <strong>MYSTERIOUS NEON CRATE LANDED!</strong>
              <p>Contains a guaranteed Rare–Mythical creature + rare mutation ingredient!</p>
            </div>
          </div>
          <button type="button" className="btn-3d btn-magenta" onClick={onClaimCrate}>
            OPEN CRATE NOW!
          </button>
        </div>
      )}

      {/* Conveyor Belt Section */}
      <section className="panel conveyor-section">
        <div className="panel-header">
          <div className="panel-title-group">
            <h2>🏭 Production Conveyors ({lineCount} / 4 Lines)</h2>
            <span className="chip-info mono">Spawn every {spawnIntervalSec}s</span>
            {goldActive && <span className="chip-gold">✨ 100% GOLD SPAWNS</span>}
            {invasionActive && <span className="chip-green">👾 3X INVASION SPEED</span>}
          </div>

          <div className="conveyor-controls">
            <button
              type="button"
              className="btn-3d btn-amber crank-btn"
              onClick={onManualCrank}
              title="Tap to speed up conveyor belts and get instant crank cash!"
            >
              <Wrench size={16} />
              <span>CRANK BELT! (+Cash &amp; Rush)</span>
            </button>

            {autoUnlocked ? (
              <button
                type="button"
                className={`btn-3d ${state.autoCollectEnabled ? 'btn-green' : 'btn-slate'}`}
                onClick={onToggleAutoCollect}
              >
                <Bot size={16} />
                <span>Auto-Claw: {state.autoCollectEnabled ? 'ON' : 'PAUSED'}</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn-3d btn-slate"
                onClick={onOpenUpgrades}
                title="Unlock Robotic Auto-Collector in Upgrades"
              >
                <Bot size={16} />
                <span>Unlock Auto-Claw</span>
              </button>
            )}
          </div>
        </div>

        <div className="belts-stack">
          {Array.from({ length: lineCount }).map((_, lineIdx) => {
            const itemsOnLine = state.beltItems.filter((item) => item.lineIndex === lineIdx);
            return (
              <div key={lineIdx} className={`conveyor-lane ${invasionActive ? 'lane-turbo' : ''}`}>
                <div className="spawner-chute" title={`Production Line #${lineIdx + 1}`}>
                  <span className="chute-gear">⚙️</span>
                  <span className="chute-label">LINE {lineIdx + 1}</span>
                </div>

                <div className="belt-track">
                  <div
                    className="belt-treads"
                    style={{
                      animationDuration: `${Math.max(0.35, 1.4 / (1 + state.upgrades.speed * 0.2) / (invasionActive ? 2 : 1))}s`,
                    }}
                  />

                  {itemsOnLine.map((item) => {
                    const meta = RARITY_META[item.creature.rarity];
                    const isGod = item.creature.rarity === 'BRAINROT GOD';
                    return (
                      <button
                        key={item.uid}
                        type="button"
                        className={`belt-creature-node ${isGod ? 'god-belt-node' : ''}`}
                        style={{
                          left: `${Math.min(92, Math.max(2, item.progress))}%`,
                          borderColor: meta.borderColor,
                          boxShadow: `0 4px 16px ${meta.glowColor}`,
                        }}
                        onClick={(e) => onCollectBeltItem(item.uid, e)}
                        title={`Click to collect ${item.creature.name} (${item.creature.rarity})!`}
                      >
                        <CreatureArt
                          visual={item.creature.visual}
                          rarity={item.creature.rarity}
                          size={52}
                          animate={false}
                        />
                        <span
                          className="belt-rarity-pill"
                          style={{ background: meta.bgColor, color: meta.color }}
                        >
                          {item.creature.isGolden ? '✨ ' : ''}
                          {item.creature.rarity === 'BRAINROT GOD' ? 'GOD' : item.creature.rarity}
                        </span>
                        <span className="belt-tap-hint">TAP!</span>
                      </button>
                    );
                  })}

                  {itemsOnLine.length === 0 && (
                    <div className="belt-empty-hint">Manufacturing next weird creature...</div>
                  )}
                </div>

                <div
                  className={`end-collector ${autoUnlocked && state.autoCollectEnabled ? 'claw-active' : ''}`}
                  title={
                    autoUnlocked && state.autoCollectEnabled
                      ? 'Auto-Claw collects creatures here if storage has room!'
                      : 'Salvage Chute: missed creatures sell automatically for 55% value'
                  }
                >
                  <span>{autoUnlocked && state.autoCollectEnabled ? '🦾' : '♻️'}</span>
                  <small>{autoUnlocked && state.autoCollectEnabled ? 'CLAW' : 'SALVAGE'}</small>
                </div>
              </div>
            );
          })}
        </div>

        {storageFull && (
          <div className="storage-full-alert">
            ⚠️ Containment Pens Full ({state.storage.length}/{storageCap})! Tapping or finishing belt
            creatures converts them into instant salvage coins. Sell creatures or expand storage!
          </div>
        )}
      </section>

      {/* Storage Pens Section */}
      <section className="panel storage-section">
        <div className="panel-header">
          <div className="panel-title-group">
            <h2>
              🧬 Containment Pens ({state.storage.length} / {storageCap})
            </h2>
            <span className="chip-info">Creatures generate passive $/sec while housed</span>
          </div>

          <div className="storage-toolbar">
            <div className="sort-pills">
              <button
                type="button"
                className={`pill-btn ${sortMode === 'income' ? 'active' : ''}`}
                onClick={() => setSortMode('income')}
              >
                Top $/s
              </button>
              <button
                type="button"
                className={`pill-btn ${sortMode === 'rarity' ? 'active' : ''}`}
                onClick={() => setSortMode('rarity')}
              >
                Rarity
              </button>
              <button
                type="button"
                className={`pill-btn ${sortMode === 'newest' ? 'active' : ''}`}
                onClick={() => setSortMode('newest')}
              >
                Newest
              </button>
            </div>

            {unlockedCommonsCount > 0 && (
              <button
                type="button"
                className="btn-3d btn-sm btn-rose"
                onClick={(e) => onSellRarityBatch('Common', e)}
                title="Sell all unlocked Common creatures"
              >
                <Trash2 size={14} />
                <span>Sell Commons ({unlockedCommonsCount})</span>
              </button>
            )}

            {unlockedLowCount > unlockedCommonsCount && (
              <button
                type="button"
                className="btn-3d btn-sm btn-orange"
                onClick={(e) => onSellRarityBatch('Uncommon', e)}
                title="Sell all unlocked Common & Uncommon creatures"
              >
                <Trash2 size={14} />
                <span>Sell ≤Uncommon ({unlockedLowCount})</span>
              </button>
            )}
          </div>
        </div>

        {sortedStorage.length === 0 ? (
          <div className="empty-storage-box">
            <p>Your containment pens are empty! Tap a creature on the conveyor belt above to collect it.</p>
          </div>
        ) : (
          <div className="creature-grid">
            {sortedStorage.map((creature) => {
              const meta = RARITY_META[creature.rarity];
              const effectiveRate = creature.incomePerSec * globalMult;
              const sellPrice = getEffectiveSellValue(creature, state, now);

              return (
                <article
                  key={creature.uid}
                  className={`creature-card rarity-card-${RARITY_ORDER.indexOf(creature.rarity)}`}
                  style={{
                    borderColor: meta.borderColor,
                    boxShadow: `0 6px 22px ${meta.glowColor}`,
                  }}
                >
                  <div className="card-top-row">
                    <span
                      className="rarity-badge"
                      style={{
                        backgroundColor: meta.bgColor,
                        color: meta.color,
                        borderColor: meta.borderColor,
                      }}
                    >
                      {creature.isGolden ? '✨ ' : ''}
                      {meta.badgeText}
                    </span>

                    <button
                      type="button"
                      className={`lock-btn ${creature.locked ? 'is-locked' : ''}`}
                      onClick={() => onToggleLock(creature.uid)}
                      title={
                        creature.locked
                          ? 'Locked (Protected from selling). Click to unlock.'
                          : 'Click to lock & protect from selling'
                      }
                    >
                      {creature.locked ? <Lock size={14} /> : <Unlock size={14} />}
                    </button>
                  </div>

                  <button
                    type="button"
                    className="card-art-trigger"
                    onClick={() => setSelectedCreature(creature)}
                    title="Inspect creature lore"
                  >
                    <CreatureArt
                      visual={creature.visual}
                      rarity={creature.rarity}
                      size={88}
                      animate={!state.settings.reducedMotion}
                    />
                  </button>

                  <h3 className="creature-name" title={creature.name}>
                    {creature.name}
                  </h3>

                  <div className="creature-stats-row">
                    <span className="income-badge mono">+{formatRate(effectiveRate)}</span>
                    <span className="gen-badge">Gen {creature.generation}</span>
                  </div>

                  <p className="creature-blurb">{creature.description}</p>

                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-card btn-mutate"
                      onClick={() => onSendToMutate(creature.uid)}
                      title="Open in Mutation Lab with an Ingredient"
                    >
                      <FlaskConical size={13} />
                      <span>Mutate</span>
                    </button>
                    <button
                      type="button"
                      className="btn-card btn-blend"
                      onClick={() => onSendToBlend(creature.uid)}
                      title="Blend with another creature into a Hybrid"
                    >
                      <Sparkles size={13} />
                      <span>Blend</span>
                    </button>
                    <button
                      type="button"
                      className="btn-card btn-sell"
                      disabled={Boolean(creature.locked)}
                      onClick={(e) => onSellCreature(creature.uid, e)}
                      title={
                        creature.locked
                          ? 'Unlock this creature first to sell it'
                          : `Sell for ${formatMoney(sellPrice)}`
                      }
                    >
                      <span>{creature.locked ? 'Locked' : `Sell ${formatMoney(sellPrice)}`}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {selectedCreature && (
        <div className="modal-backdrop" onClick={() => setSelectedCreature(null)}>
          <div className="modal-card inspect-modal" onClick={(e) => e.stopPropagation()}>
            <div className="inspect-header">
              <span
                className="rarity-badge"
                style={{
                  backgroundColor: RARITY_META[selectedCreature.rarity].bgColor,
                  color: RARITY_META[selectedCreature.rarity].color,
                }}
              >
                {selectedCreature.rarity}
              </span>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedCreature(null)}
              >
                ✕
              </button>
            </div>
            <div className="inspect-body">
              <CreatureArt
                visual={selectedCreature.visual}
                rarity={selectedCreature.rarity}
                size={140}
              />
              <h2>{selectedCreature.name}</h2>
              <p className="inspect-desc">{selectedCreature.description}</p>
              <div className="inspect-grid">
                <div>
                  <small>INCOME RATE</small>
                  <strong className="mono">
                    {formatRate(selectedCreature.incomePerSec * globalMult)}
                  </strong>
                </div>
                <div>
                  <small>SELL VALUE</small>
                  <strong className="mono">
                    {formatMoney(getEffectiveSellValue(selectedCreature, state, now))}
                  </strong>
                </div>
                <div>
                  <small>ORIGIN</small>
                  <strong>{selectedCreature.origin.toUpperCase()}</strong>
                </div>
                <div>
                  <small>GENERATION</small>
                  <strong>Gen {selectedCreature.generation}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
