import React from 'react';
import { Settings, Volume2, VolumeX, Zap } from 'lucide-react';
import { EVENT_MAP } from '../data/events';
import { formatDuration, formatMoney, formatRate } from '../engine/format';
import { getGlobalIncomeMultiplier, getStorageCapacity, getTotalIncomePerSec } from '../engine/gameLogic';
import type { GameState } from '../types/game';

interface TopHudProps {
  state: GameState;
  now: number;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onTriggerChaosEvent: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  state,
  now,
  onToggleMute,
  onOpenSettings,
  onTriggerChaosEvent,
}) => {
  const incomePerSec = getTotalIncomePerSec(state, now);
  const globalMult = getGlobalIncomeMultiplier(state, now);
  const storageCap = getStorageCapacity(state);

  const activeEventDef =
    state.activeEvent && state.activeEvent.endsAt > now
      ? EVENT_MAP[state.activeEvent.id]
      : null;
  const eventRemaining =
    state.activeEvent && state.activeEvent.endsAt > now
      ? state.activeEvent.endsAt - now
      : 0;
  const nextEventIn = Math.max(0, state.nextEventAt - now);
  const canForceChaos = !activeEventDef && state.coins >= 400;

  return (
    <header className="top-hud">
      <div className="hud-inner">
        <div className="brand-block">
          <div className="brand-badge">🏭</div>
          <div>
            <div className="brand-title">
              BRAINROT FACTORY<span className="tm">™</span>
            </div>
            <div className="brand-sub">
              CEO: <strong>{state.ceoName}</strong>
              {state.stats.rebirthCount > 0 && (
                <span className="rebirth-pill">🌀 Rebirth {state.stats.rebirthCount}</span>
              )}
            </div>
          </div>
        </div>

        <div className="hud-stats">
          <div className="stat-pill coins-pill" title="Current Brainrot Coins">
            <span className="stat-emoji">🪙</span>
            <div>
              <div className="stat-label">COINS</div>
              <div className="stat-value mono">{formatMoney(state.coins)}</div>
            </div>
          </div>

          <div className="stat-pill income-pill" title="Passive Income from Storage Creatures">
            <span className="stat-emoji">💸</span>
            <div>
              <div className="stat-label">
                INCOME {globalMult > 1.01 && <span className="mult-tag">x{globalMult.toFixed(1)}</span>}
              </div>
              <div className="stat-value mono">{formatRate(incomePerSec)}</div>
            </div>
          </div>

          <div className="stat-pill storage-pill" title="Creature Containment Capacity">
            <span className="stat-emoji">📦</span>
            <div>
              <div className="stat-label">STORAGE</div>
              <div className="stat-value mono">
                {state.storage.length}/{storageCap}
              </div>
            </div>
          </div>

          {(state.essence > 0 || state.stats.rebirthCount > 0) && (
            <div className="stat-pill essence-pill" title="Prestige Brainrot Essence (+25% Income each)">
              <span className="stat-emoji">🔮</span>
              <div>
                <div className="stat-label">ESSENCE</div>
                <div className="stat-value mono">{state.essence}</div>
              </div>
            </div>
          )}
        </div>

        <div className="hud-actions">
          {!activeEventDef && (
            <button
              type="button"
              className="btn-chaos"
              disabled={!canForceChaos}
              onClick={onTriggerChaosEvent}
              title="Spend $400 to summon a random factory chaos event immediately!"
            >
              <Zap size={15} />
              <span>Chaos ($400)</span>
            </button>
          )}
          <button
            type="button"
            className={`icon-btn ${state.settings.muted ? 'muted' : ''}`}
            onClick={onToggleMute}
            aria-label={state.settings.muted ? 'Unmute sounds' : 'Mute sounds'}
            title={state.settings.muted ? 'Unmute Sounds' : 'Mute Sounds'}
          >
            {state.settings.muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label="Factory Settings"
            title="Settings & Save Management"
          >
            <Settings size={19} />
          </button>
        </div>
      </div>

      {activeEventDef ? (
        <div
          className="event-banner active-event-banner"
          style={{ background: activeEventDef.bannerGradient }}
        >
          <div className="event-banner-content">
            <span className="event-pulse-dot" />
            <strong>
              {activeEventDef.emoji} {activeEventDef.name}:
            </strong>
            <span>{activeEventDef.tagline}</span>
            <span className="event-timer mono">{formatDuration(eventRemaining)}</span>
          </div>
        </div>
      ) : (
        <div className="event-radar-bar">
          <span>📡 Next Chaos Event in</span>
          <strong className="mono">{formatDuration(nextEventIn)}</strong>
          <span className="radar-sep">•</span>
          <span>Click creatures on the belt to collect or mutate them in the Lab!</span>
        </div>
      )}
    </header>
  );
};
