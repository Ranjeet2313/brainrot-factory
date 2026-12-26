import React, { useState } from 'react';
import { RARITY_META } from '../data/creatures';
import { formatDuration, formatMoney, formatRate } from '../engine/format';
import type { CreatureInstance, GameState } from '../types/game';
import { CreatureArt } from './CreatureArt';

interface CelebrationModalProps {
  title: string;
  subtitle: string;
  creature: CreatureInstance | null;
  onClose: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  title,
  subtitle,
  creature,
  onClose,
}) => {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card celebration-modal" onClick={(e) => e.stopPropagation()}>
        <div className="celebration-rays" />
        <span className="celebration-title-pill">{title}</span>
        {creature && (
          <>
            <div className="celebration-art">
              <CreatureArt visual={creature.visual} rarity={creature.rarity} size={146} />
            </div>
            <h2>{creature.name}</h2>
            <span
              className="rarity-badge"
              style={{
                backgroundColor: RARITY_META[creature.rarity].bgColor,
                color: RARITY_META[creature.rarity].color,
                borderColor: RARITY_META[creature.rarity].borderColor,
              }}
            >
              {creature.isGolden ? '✨ GOLDEN ' : ''}
              {creature.rarity}
            </span>
            <p className="celebration-desc">{creature.description}</p>
            <div className="celebration-income mono">+{formatRate(creature.incomePerSec)}</div>
          </>
        )}
        <p className="celebration-sub">{subtitle}</p>
        <button type="button" className="btn-3d btn-amber" onClick={onClose}>
          AWESOME! KEEP COOKING
        </button>
      </div>
    </div>
  );
};

interface OfflineModalProps {
  elapsedSec: number;
  coinsEarned: number;
  onClose: () => void;
}

export const OfflineModal: React.FC<OfflineModalProps> = ({
  elapsedSec,
  coinsEarned,
  onClose,
}) => {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card offline-modal" onClick={(e) => e.stopPropagation()}>
        <div className="offline-emoji">🏭💤</div>
        <h2>While You Were Gone...</h2>
        <p>
          Your creatures kept grinding away for <strong>{formatDuration(elapsedSec * 1000)}</strong>!
        </p>
        <div className="offline-earnings mono">+{formatMoney(coinsEarned)}</div>
        <button type="button" className="btn-3d btn-green" onClick={onClose}>
          COLLECT OFFLINE PROFITS!
        </button>
      </div>
    </div>
  );
};

interface SettingsModalProps {
  state: GameState;
  onClose: () => void;
  onChangeVolume: (vol: number) => void;
  onToggleMute: () => void;
  onToggleReducedMotion: () => void;
  onImportSave: (json: string) => boolean;
  onHardReset: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  state,
  onClose,
  onChangeVolume,
  onToggleMute,
  onToggleReducedMotion,
  onImportSave,
  onHardReset,
}) => {
  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleCopySave = () => {
    const serialized = JSON.stringify(state);
    void navigator.clipboard?.writeText(serialized);
    setFeedback('Save JSON copied to clipboard!');
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    const ok = onImportSave(importText.trim());
    setFeedback(ok ? 'Save imported successfully!' : 'Invalid save JSON format.');
    if (ok) setImportText('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="inspect-header">
          <h2>⚙️ Factory Settings</h2>
          <button type="button" className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="settings-list">
          <div className="setting-row">
            <span>Sound Effects</span>
            <button type="button" className="btn-3d btn-sm btn-slate" onClick={onToggleMute}>
              {state.settings.muted ? '🔇 Muted' : '🔊 Enabled'}
            </button>
          </div>

          <div className="setting-row">
            <label htmlFor="vol-slider">Master Volume ({Math.round(state.settings.volume * 100)}%)</label>
            <input
              id="vol-slider"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={state.settings.volume}
              onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
            />
          </div>

          <div className="setting-row">
            <span>Reduced Motion &amp; Shake</span>
            <button
              type="button"
              className="btn-3d btn-sm btn-slate"
              onClick={onToggleReducedMotion}
            >
              {state.settings.reducedMotion ? 'ON' : 'OFF'}
            </button>
          </div>

          <hr className="settings-sep" />

          <div className="save-tools">
            <button type="button" className="btn-3d btn-sm btn-amber" onClick={handleCopySave}>
              📋 Export Save JSON
            </button>

            <div className="import-box">
              <textarea
                rows={2}
                placeholder="Paste exported save JSON here..."
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />
              <button type="button" className="btn-3d btn-sm btn-green" onClick={handleImport}>
                Import Save
              </button>
            </div>

            {feedback && <div className="settings-feedback">{feedback}</div>}
          </div>

          <hr className="settings-sep" />

          <div className="danger-zone">
            {confirmReset ? (
              <div className="confirm-row">
                <button
                  type="button"
                  className="btn-3d btn-sm btn-rose"
                  onClick={() => {
                    setConfirmReset(false);
                    onHardReset();
                    onClose();
                  }}
                >
                  YES, WIPE EVERYTHING
                </button>
                <button
                  type="button"
                  className="btn-3d btn-sm btn-slate"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-3d btn-sm btn-rose"
                onClick={() => setConfirmReset(true)}
              >
                🗑️ Hard Reset Save Data
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
