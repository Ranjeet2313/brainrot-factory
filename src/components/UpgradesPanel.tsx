import React from 'react';
import { ArrowUpCircle, CheckCircle2 } from 'lucide-react';
import { UPGRADES, getUpgradeCost } from '../data/upgrades';
import { formatMoney } from '../engine/format';
import {
  getBeltLineCount,
  getSpawnIntervalMs,
  getStorageCapacity,
} from '../engine/gameLogic';
import type { GameState, UpgradeId } from '../types/game';

interface UpgradesPanelProps {
  state: GameState;
  now: number;
  onBuyUpgrade: (id: UpgradeId, e: React.MouseEvent) => void;
}

export const UpgradesPanel: React.FC<UpgradesPanelProps> = ({ state, now, onBuyUpgrade }) => {
  return (
    <div className="upgrades-layout">
      <section className="panel">
        <div className="panel-header">
          <div className="panel-title-group">
            <h2>⚡ Factory Upgrades &amp; Automation</h2>
            <span className="chip-info">Permanent for this Ascension run</span>
          </div>
          <div className="summary-chips">
            <span className="chip-info mono">Lines: {getBeltLineCount(state)}/4</span>
            <span className="chip-info mono">Storage: {getStorageCapacity(state)}</span>
            <span className="chip-info mono">
              Spawn: {(getSpawnIntervalMs(state, now) / 1000).toFixed(2)}s
            </span>
          </div>
        </div>

        <div className="upgrades-grid">
          {UPGRADES.map((up) => {
            const level = state.upgrades[up.id];
            const isMax = level >= up.maxLevel;
            const cost = getUpgradeCost(up.id, level);
            const canAfford = !isMax && state.coins >= cost;
            const pct = Math.round((level / up.maxLevel) * 100);

            return (
              <article key={up.id} className={`upgrade-card ${isMax ? 'upgrade-maxed' : ''}`}>
                <div className="upgrade-head">
                  <div className="upgrade-emoji-box">{up.emoji}</div>
                  <div>
                    <h3>{up.name}</h3>
                    <span className="upgrade-sub">{up.shortName}</span>
                  </div>
                  <span className="level-pill mono">
                    Lv.{level}/{up.maxLevel}
                  </span>
                </div>

                <p className="upgrade-desc">{up.description}</p>

                <div className="upgrade-progress-bar">
                  <div className="upgrade-progress-fill" style={{ width: `${pct}%` }} />
                </div>

                <div className="upgrade-effects">
                  <div>
                    <small>CURRENT</small>
                    <strong>{up.effectLabel(level)}</strong>
                  </div>
                  {!isMax && (
                    <div className="next-effect">
                      <small>NEXT LEVEL</small>
                      <strong>{up.effectLabel(level + 1)}</strong>
                    </div>
                  )}
                </div>

                {isMax ? (
                  <div className="maxed-banner">
                    <CheckCircle2 size={18} />
                    <span>MAXED OUT!</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    className={`btn-3d upgrade-buy-btn ${canAfford ? 'btn-green' : 'btn-slate'}`}
                    disabled={!canAfford}
                    onClick={(e) => onBuyUpgrade(up.id, e)}
                  >
                    <ArrowUpCircle size={18} />
                    <span>UPGRADE — {formatMoney(cost)}</span>
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
