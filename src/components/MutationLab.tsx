import React, { useEffect, useState } from 'react';
import { Dices, FlaskConical, ShoppingBag, Sparkles, Zap } from 'lucide-react';
import {
  CREATURE_MAP,
  INGREDIENTS,
  INGREDIENT_MAP,
  RARITY_META,
  findCuratedHybridId,
  findCuratedIngredientId,
} from '../data/creatures';
import { formatMoney, formatRate } from '../engine/format';
import { isEventActive, type MutationOutcome } from '../engine/gameLogic';
import type { GameState, IngredientId } from '../types/game';
import { CreatureArt } from './CreatureArt';

interface MutationLabProps {
  state: GameState;
  now: number;
  initialMode: 'ingredient' | 'hybrid';
  preselectedUidA: string | null;
  onMutateIngredient: (
    creatureUid: string,
    ingredientId: IngredientId,
    e: React.MouseEvent,
  ) => MutationOutcome | null;
  onBlendCreatures: (
    uidA: string,
    uidB: string,
    e: React.MouseEvent,
  ) => MutationOutcome | null;
  onBuyIngredient: (id: IngredientId, qty: number, e: React.MouseEvent) => void;
}

export const MutationLab: React.FC<MutationLabProps> = ({
  state,
  now,
  initialMode,
  preselectedUidA,
  onMutateIngredient,
  onBlendCreatures,
  onBuyIngredient,
}) => {
  const [mode, setMode] = useState<'ingredient' | 'hybrid'>(initialMode);
  const [selectedUidA, setSelectedUidA] = useState<string | null>(
    preselectedUidA ?? state.storage[0]?.uid ?? null,
  );
  const [selectedUidB, setSelectedUidB] = useState<string | null>(state.storage[1]?.uid ?? null);
  const [selectedIng, setSelectedIng] = useState<IngredientId>('banana');
  const [lastOutcome, setLastOutcome] = useState<MutationOutcome | null>(null);
  const [chamberBusy, setChamberBusy] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (preselectedUidA) {
      setSelectedUidA(preselectedUidA);
    }
  }, [preselectedUidA]);

  // Keep selections valid as storage changes
  useEffect(() => {
    if (selectedUidA && !state.storage.some((c) => c.uid === selectedUidA)) {
      setSelectedUidA(state.storage[0]?.uid ?? null);
    }
    if (!selectedUidA && state.storage.length > 0) {
      setSelectedUidA(state.storage[0]?.uid ?? null);
    }
    if (selectedUidB && (!state.storage.some((c) => c.uid === selectedUidB) || selectedUidB === selectedUidA)) {
      const other = state.storage.find((c) => c.uid !== selectedUidA);
      setSelectedUidB(other?.uid ?? null);
    }
  }, [state.storage, selectedUidA, selectedUidB]);

  const creatureA = state.storage.find((c) => c.uid === selectedUidA) ?? null;
  const creatureB = state.storage.find((c) => c.uid === selectedUidB) ?? null;
  const ingredientDef = INGREDIENT_MAP[selectedIng];
  const ownedIngCount = state.ingredients[selectedIng] ?? 0;

  const stormActive = isEventActive(state, 'mutation_storm', now);
  const goldActive = isEventActive(state, 'golden_mutation', now);

  const curatedMutId = creatureA ? findCuratedIngredientId(creatureA.templateId, selectedIng) : undefined;
  const curatedHybId =
    creatureA && creatureB ? findCuratedHybridId(creatureA.templateId, creatureB.templateId) : undefined;

  const triggerIngredientMutation = (e: React.MouseEvent) => {
    if (!creatureA || ownedIngCount <= 0 || chamberBusy) return;
    setChamberBusy(true);
    const outcome = onMutateIngredient(creatureA.uid, selectedIng, e);
    if (outcome) {
      setSelectedUidA(outcome.creature.uid);
      setLastOutcome(outcome);
    }
    window.setTimeout(() => setChamberBusy(false), 320);
  };

  const triggerHybridBlend = (e: React.MouseEvent) => {
    if (!creatureA || !creatureB || creatureA.uid === creatureB.uid || chamberBusy) return;
    setChamberBusy(true);
    const outcome = onBlendCreatures(creatureA.uid, creatureB.uid, e);
    if (outcome) {
      setSelectedUidA(outcome.creature.uid);
      setLastOutcome(outcome);
    }
    window.setTimeout(() => setChamberBusy(false), 320);
  };

  const pickRandomHybridPair = () => {
    if (state.storage.length < 2) return;
    const idxA = Math.floor(Math.random() * state.storage.length);
    let idxB = Math.floor(Math.random() * state.storage.length);
    while (idxB === idxA) {
      idxB = Math.floor(Math.random() * state.storage.length);
    }
    setSelectedUidA(state.storage[idxA]!.uid);
    setSelectedUidB(state.storage[idxB]!.uid);
  };

  return (
    <div className="lab-layout">
      {/* Lab Top Mode Switcher */}
      <section className="panel lab-chamber-panel">
        <div className="panel-header">
          <div className="panel-title-group">
            <h2>🧬 Bio-Chaotic Mutation Lab</h2>
            <span className="chip-info">Lab Lv.{state.upgrades.mutationLab}</span>
            {stormActive && <span className="chip-purple">⛈️ MUTATION STORM (+Luck &amp; Power!)</span>}
            {goldActive && <span className="chip-gold">✨ GOLDEN MUTATIONS ACTIVE</span>}
          </div>

          <div className="lab-mode-tabs">
            <button
              type="button"
              className={`btn-3d btn-sm ${mode === 'ingredient' ? 'btn-purple' : 'btn-slate'}`}
              onClick={() => setMode('ingredient')}
            >
              <FlaskConical size={15} />
              <span>Ingredient Mutator</span>
            </button>
            <button
              type="button"
              className={`btn-3d btn-sm ${mode === 'hybrid' ? 'btn-magenta' : 'btn-slate'}`}
              onClick={() => setMode('hybrid')}
            >
              <Sparkles size={15} />
              <span>Hybrid Blender (2 Creatures)</span>
            </button>
          </div>
        </div>

        {/* Fusion Stage */}
        <div className={`fusion-stage ${chamberBusy ? 'chamber-shaking' : ''}`}>
          {/* Slot A */}
          <div className="fusion-slot">
            <div className="slot-label">SUBJECT A</div>
            {creatureA ? (
              <div className="slot-filled">
                <CreatureArt visual={creatureA.visual} rarity={creatureA.rarity} size={94} />
                <strong className="slot-name">{creatureA.name}</strong>
                <span
                  className="rarity-badge"
                  style={{
                    background: RARITY_META[creatureA.rarity].bgColor,
                    color: RARITY_META[creatureA.rarity].color,
                  }}
                >
                  {creatureA.rarity} • {formatRate(creatureA.incomePerSec)}
                </span>
              </div>
            ) : (
              <div className="slot-empty">Pick a creature from your pens below</div>
            )}
          </div>

          <div className="fusion-operator">
            <div className="operator-circle">{mode === 'ingredient' ? '🧪' : '🌪️'}</div>
            <span>+</span>
          </div>

          {/* Slot B: Ingredient or Second Creature */}
          {mode === 'ingredient' ? (
            <div className="fusion-slot">
              <div className="slot-label">INGREDIENT</div>
              <div className="slot-filled">
                <div className="ing-big-emoji">{ingredientDef.emoji}</div>
                <strong className="slot-name">{ingredientDef.name}</strong>
                <span className={`chip-info ${ownedIngCount === 0 ? 'chip-danger' : ''}`}>
                  Owned: {ownedIngCount}x
                </span>
                {curatedMutId && (
                  <span className="synergy-pill">
                    {state.discoveredCuratedIds.includes(curatedMutId)
                      ? `✨ Makes: ${CREATURE_MAP[curatedMutId]?.name}`
                      : '🔥 SECRET CURATED RECIPE!'}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="fusion-slot">
              <div className="slot-label">SUBJECT B</div>
              {creatureB ? (
                <div className="slot-filled">
                  <CreatureArt visual={creatureB.visual} rarity={creatureB.rarity} size={94} />
                  <strong className="slot-name">{creatureB.name}</strong>
                  <span
                    className="rarity-badge"
                    style={{
                      background: RARITY_META[creatureB.rarity].bgColor,
                      color: RARITY_META[creatureB.rarity].color,
                    }}
                  >
                    {creatureB.rarity} • {formatRate(creatureB.incomePerSec)}
                  </span>
                  {curatedHybId && (
                    <span className="synergy-pill">
                      {state.discoveredCuratedIds.includes(curatedHybId)
                        ? `✨ Makes: ${CREATURE_MAP[curatedHybId]?.name}`
                        : '🔥 SECRET HYBRID RECIPE!'}
                    </span>
                  )}
                </div>
              ) : (
                <div className="slot-empty">
                  {state.storage.length < 2
                    ? 'Need at least 2 creatures in Storage!'
                    : 'Pick a second creature below'}
                </div>
              )}
            </div>
          )}

          {/* Action CTA */}
          <div className="fusion-cta-col">
            {mode === 'ingredient' ? (
              <>
                <button
                  type="button"
                  className="btn-3d btn-lg btn-purple mutate-go-btn"
                  disabled={!creatureA || ownedIngCount <= 0 || chamberBusy}
                  onClick={triggerIngredientMutation}
                >
                  <Zap size={20} />
                  <span>{ownedIngCount > 0 ? 'MUTATE CREATURE!' : 'BUY INGREDIENT FIRST'}</span>
                </button>
                {ownedIngCount === 0 && creatureA && (
                  <button
                    type="button"
                    className="btn-3d btn-sm btn-amber"
                    disabled={state.coins < ingredientDef.cost}
                    onClick={(e) => onBuyIngredient(selectedIng, 1, e)}
                  >
                    Quick Buy {ingredientDef.emoji} ({formatMoney(ingredientDef.cost)})
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-3d btn-lg btn-magenta mutate-go-btn"
                  disabled={!creatureA || !creatureB || creatureA.uid === creatureB.uid || chamberBusy}
                  onClick={triggerHybridBlend}
                >
                  <Sparkles size={20} />
                  <span>BLEND HYBRIDS!</span>
                </button>
                <button
                  type="button"
                  className="btn-3d btn-sm btn-slate"
                  disabled={state.storage.length < 2}
                  onClick={pickRandomHybridPair}
                >
                  <Dices size={15} />
                  <span>Random Chaos Pair</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Last Mutation Result Spotlight */}
        {lastOutcome && (
          <div
            className={`mutation-result-banner outcome-${lastOutcome.outcomeType}`}
            style={{ borderColor: RARITY_META[lastOutcome.creature.rarity].borderColor }}
          >
            <CreatureArt
              visual={lastOutcome.creature.visual}
              rarity={lastOutcome.creature.rarity}
              size={74}
            />
            <div className="result-details">
              <div className="result-badges">
                <span className="result-tag">
                  {lastOutcome.outcomeType === 'curated'
                    ? '🌟 ICONIC COMBINATION!'
                    : lastOutcome.outcomeType === 'crit'
                      ? '⚡ OVER-MUTATION CRIT!'
                      : lastOutcome.outcomeType === 'backfire'
                        ? '🤡 CHAOTIC BACKFIRE!'
                        : '🧪 MUTATION COMPLETE!'}
                </span>
                {lastOutcome.isNewDiscovery && <span className="new-entry-pill">📖 NEW DISCOVERY!</span>}
                {lastOutcome.rarityUpgraded && <span className="tier-up-pill">⬆️ RARITY UP!</span>}
              </div>
              <h3>{lastOutcome.creature.name}</h3>
              <p>{lastOutcome.creature.description}</p>
            </div>
            <div className="result-metrics mono">
              <div>{lastOutcome.creature.rarity}</div>
              <strong>+{formatRate(lastOutcome.creature.incomePerSec)}</strong>
            </div>
          </div>
        )}

        {/* Creature Picker Grid */}
        <div className="lab-selectors-grid">
          <div className="lab-picker-box">
            <h3>
              {mode === 'ingredient'
                ? '1. Choose Creature to Mutate'
                : '1. Choose Creature A & Creature B'}
            </h3>
            <div className="mini-creature-list">
              {state.storage.map((c) => {
                const isA = c.uid === selectedUidA;
                const isB = mode === 'hybrid' && c.uid === selectedUidB;
                const hasSynergy =
                  mode === 'ingredient'
                    ? Boolean(findCuratedIngredientId(c.templateId, selectedIng))
                    : Boolean(creatureA && c.uid !== creatureA.uid && findCuratedHybridId(creatureA.templateId, c.templateId));

                return (
                  <button
                    key={c.uid}
                    type="button"
                    className={`mini-creature-pill ${isA ? 'selected-a' : ''} ${isB ? 'selected-b' : ''} ${hasSynergy ? 'synergy-glow' : ''}`}
                    onClick={() => {
                      if (mode === 'ingredient') {
                        setSelectedUidA(c.uid);
                      } else {
                        if (isA) return;
                        if (isB) {
                          setSelectedUidB(null);
                        } else if (!selectedUidA) {
                          setSelectedUidA(c.uid);
                        } else if (!selectedUidB) {
                          setSelectedUidB(c.uid);
                        } else {
                          setSelectedUidA(selectedUidB);
                          setSelectedUidB(c.uid);
                        }
                      }
                    }}
                  >
                    <CreatureArt visual={c.visual} rarity={c.rarity} size={38} animate={false} />
                    <div className="mini-pill-text">
                      <span className="mini-pill-name">{c.name}</span>
                      <small style={{ color: RARITY_META[c.rarity].color }}>
                        {c.rarity} • {formatRate(c.incomePerSec)}
                      </small>
                    </div>
                    {isA && <span className="slot-tag a">A</span>}
                    {isB && <span className="slot-tag b">B</span>}
                    {hasSynergy && !isA && !isB && <span className="slot-tag syn">✨</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ingredient Picker / Shop */}
          <div className="lab-picker-box">
            <div className="ing-header-row">
              <h3>
                <ShoppingBag size={16} /> 2. Mutation Ingredients &amp; Market
              </h3>
              <small>Click to equip • Buy anytime</small>
            </div>
            <div className="ingredient-market-grid">
              {INGREDIENTS.map((ing) => {
                const count = state.ingredients[ing.id] ?? 0;
                const isSelected = selectedIng === ing.id;
                const synergyWithA = Boolean(
                  creatureA && findCuratedIngredientId(creatureA.templateId, ing.id),
                );
                return (
                  <div
                    key={ing.id}
                    className={`ingredient-card ${isSelected ? 'selected' : ''} ${synergyWithA ? 'synergy-glow' : ''}`}
                    onClick={() => {
                      setSelectedIng(ing.id);
                      setMode('ingredient');
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        setSelectedIng(ing.id);
                        setMode('ingredient');
                      }
                    }}
                  >
                    <div className="ing-top">
                      <span className="ing-emoji">{ing.emoji}</span>
                      <span className={`ing-count mono ${count > 0 ? 'has-stock' : ''}`}>
                        {count}x
                      </span>
                    </div>
                    <div className="ing-name">{ing.name}</div>
                    {synergyWithA && <div className="ing-synergy-badge">✨ SYNERGY!</div>}
                    <div className="ing-buy-row" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="btn-buy-ing"
                        disabled={state.coins < ing.cost}
                        onClick={(e) => onBuyIngredient(ing.id, 1, e)}
                      >
                        +1 ({formatMoney(ing.cost)})
                      </button>
                      <button
                        type="button"
                        className="btn-buy-ing"
                        disabled={state.coins < ing.cost * 5}
                        onClick={(e) => onBuyIngredient(ing.id, 5, e)}
                      >
                        +5
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
