import React, { useMemo, useState } from 'react';
import { BookOpen, Sparkles, Trophy } from 'lucide-react';
import { CREATURES, RARITY_META, RARITY_ORDER } from '../data/creatures';
import { COLLECTION_MILESTONES } from '../data/progression';
import { formatMoney, formatRate } from '../engine/format';
import type { GameState, Rarity } from '../types/game';
import { CreatureArt } from './CreatureArt';

interface BrainrotpediaProps {
  state: GameState;
  onClaimMilestone: (count: number, e: React.MouseEvent) => void;
}

export const Brainrotpedia: React.FC<BrainrotpediaProps> = ({ state, onClaimMilestone }) => {
  const [section, setSection] = useState<'curated' | 'custom'>('curated');
  const [rarityFilter, setRarityFilter] = useState<Rarity | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'discovered' | 'locked'>('all');

  const discoveredSet = useMemo(
    () => new Set(state.discoveredCuratedIds),
    [state.discoveredCuratedIds],
  );

  const customList = useMemo(
    () =>
      Object.values(state.discoveredCustomHybrids).sort(
        (a, b) => b.discoveredAt - a.discoveredAt,
      ),
    [state.discoveredCustomHybrids],
  );

  const filteredCurated = useMemo(() => {
    return CREATURES.filter((c) => {
      if (rarityFilter !== 'All' && c.baseRarity !== rarityFilter) return false;
      const found = discoveredSet.has(c.id);
      if (statusFilter === 'discovered' && !found) return false;
      if (statusFilter === 'locked' && found) return false;
      return true;
    });
  }, [rarityFilter, statusFilter, discoveredSet]);

  const discoveredCount = state.discoveredCuratedIds.length;
  const totalCurated = CREATURES.length;
  const completionPct = Math.round((discoveredCount / totalCurated) * 100);

  return (
    <div className="index-layout">
      {/* Collection Milestones */}
      <section className="panel milestones-panel">
        <div className="panel-header">
          <div className="panel-title-group">
            <h2>
              <BookOpen size={20} /> Brainrotpedia Index ({discoveredCount}/{totalCurated} Curated •{' '}
              {completionPct}%)
            </h2>
            <span className="chip-info">
              Custom Procedural Hybrids Discovered: {customList.length}
            </span>
          </div>
        </div>

        <div className="completion-bar-wrap">
          <div className="completion-bar-fill" style={{ width: `${completionPct}%` }} />
        </div>

        <div className="milestones-row">
          {COLLECTION_MILESTONES.map((m) => {
            const claimed = state.claimedMilestones.includes(m.count);
            const unlocked = discoveredCount >= m.count;
            return (
              <div
                key={m.count}
                className={`milestone-chip ${claimed ? 'claimed' : unlocked ? 'ready' : ''}`}
              >
                <div className="ms-head">
                  <Trophy size={15} />
                  <strong>
                    {discoveredCount >= m.count ? m.count : `${discoveredCount}/${m.count}`}
                  </strong>
                </div>
                <div className="ms-title">{m.title}</div>
                {claimed ? (
                  <span className="ms-status">✅ Claimed</span>
                ) : unlocked ? (
                  <button
                    type="button"
                    className="btn-3d btn-sm btn-amber"
                    onClick={(e) => onClaimMilestone(m.count, e)}
                  >
                    Claim {formatMoney(m.rewardCoins)}
                  </button>
                ) : (
                  <span className="ms-reward">Reward: {formatMoney(m.rewardCoins)}</span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Filters & Grid */}
      <section className="panel">
        <div className="index-toolbar">
          <div className="lab-mode-tabs">
            <button
              type="button"
              className={`btn-3d btn-sm ${section === 'curated' ? 'btn-purple' : 'btn-slate'}`}
              onClick={() => setSection('curated')}
            >
              📖 Curated Catalog ({discoveredCount}/{totalCurated})
            </button>
            <button
              type="button"
              className={`btn-3d btn-sm ${section === 'custom' ? 'btn-magenta' : 'btn-slate'}`}
              onClick={() => setSection('custom')}
            >
              <Sparkles size={15} />
              <span>Custom Mutants ({customList.length})</span>
            </button>
          </div>

          {section === 'curated' && (
            <div className="filter-controls">
              <div className="sort-pills">
                {(['all', 'discovered', 'locked'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`pill-btn ${statusFilter === st ? 'active' : ''}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st === 'all' ? 'All' : st === 'discovered' ? 'Unlocked' : 'Missing'}
                  </button>
                ))}
              </div>
              <select
                className="rarity-select"
                value={rarityFilter}
                onChange={(e) => setRarityFilter(e.target.value as Rarity | 'All')}
                aria-label="Filter by rarity"
              >
                <option value="All">All Rarities</option>
                {RARITY_ORDER.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {section === 'curated' ? (
          <div className="index-grid">
            {filteredCurated.map((c) => {
              const found = discoveredSet.has(c.id);
              const meta = RARITY_META[c.baseRarity];
              return (
                <article
                  key={c.id}
                  className={`index-card ${found ? 'discovered' : 'undiscovered'}`}
                  style={{ borderColor: found ? meta.borderColor : 'rgba(148,163,184,0.2)' }}
                >
                  <div className="card-top-row">
                    <span
                      className="rarity-badge"
                      style={{
                        backgroundColor: meta.bgColor,
                        color: meta.color,
                      }}
                    >
                      {meta.badgeText}
                    </span>
                    <span className="cat-tag">{c.category.toUpperCase()}</span>
                  </div>

                  <div className="index-art-box">
                    <CreatureArt
                      visual={c.visual}
                      rarity={c.baseRarity}
                      size={82}
                      animate={found && !state.settings.reducedMotion}
                      silhouette={!found}
                    />
                  </div>

                  <h3>{found ? c.name : '??? Unknown Specimen'}</h3>
                  <p className="index-desc">
                    {found
                      ? c.description
                      : c.recipeHint
                        ? `Clue: ${c.recipeHint}`
                        : 'Appears on Conveyor Belts or Mystery Crates!'}
                  </p>
                  {found && (
                    <div className="index-stats mono">
                      <span>Base {formatRate(c.baseIncome)}</span>
                      {c.recipeHint && <span className="recipe-tip">🧪 {c.recipeHint}</span>}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : customList.length === 0 ? (
          <div className="empty-storage-box">
            <p>
              No custom procedural hybrids yet! Go to the <strong>Mutation Lab</strong> and fuse
              any two creatures or ingredients to invent bizarre new abominations!
            </p>
          </div>
        ) : (
          <div className="index-grid">
            {customList.map((entry) => {
              const meta = RARITY_META[entry.rarity];
              return (
                <article
                  key={entry.key}
                  className="index-card discovered"
                  style={{ borderColor: meta.borderColor }}
                >
                  <div className="card-top-row">
                    <span
                      className="rarity-badge"
                      style={{ backgroundColor: meta.bgColor, color: meta.color }}
                    >
                      {meta.badgeText}
                    </span>
                    <span className="cat-tag">CUSTOM</span>
                  </div>
                  <div className="index-art-box">
                    <CreatureArt visual={entry.visual} rarity={entry.rarity} size={82} />
                  </div>
                  <h3>{entry.name}</h3>
                  <p className="index-desc">{entry.description}</p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
