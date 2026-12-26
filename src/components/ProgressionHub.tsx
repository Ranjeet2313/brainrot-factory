import React, { useMemo, useState } from 'react';
import { Calendar, Crown, Gift, Orbit, Trophy } from 'lucide-react';
import { INGREDIENT_MAP, RARITY_META } from '../data/creatures';
import { ACHIEVEMENTS, DAILY_REWARDS, RIVAL_LEADERBOARD } from '../data/progression';
import { formatMoney, getLocalDateKey } from '../engine/format';
import {
  REBIRTH_MIN_RUN_EARNED,
  canClaimDailyMysteryCreature,
  canClaimDailyReward,
  getDailyMysteryCreature,
  getPendingRebirthEssence,
} from '../engine/gameLogic';
import type { GameState, IngredientId } from '../types/game';
import { CreatureArt } from './CreatureArt';

interface ProgressionHubProps {
  state: GameState;
  onClaimDaily: (e: React.MouseEvent) => void;
  onClaimDailyMystery: (e: React.MouseEvent) => void;
  onClaimAchievement: (id: string, e: React.MouseEvent) => void;
  onClaimAllAchievements: (e: React.MouseEvent) => void;
  onRebirth: (e: React.MouseEvent) => void;
  onUpdateCeoName: (name: string) => void;
}

export const ProgressionHub: React.FC<ProgressionHubProps> = ({
  state,
  onClaimDaily,
  onClaimDailyMystery,
  onClaimAchievement,
  onClaimAllAchievements,
  onRebirth,
  onUpdateCeoName,
}) => {
  const [confirmRebirth, setConfirmRebirth] = useState(false);
  const [nameInput, setNameInput] = useState(state.ceoName);

  const dateKey = getLocalDateKey();
  const dailyReady = canClaimDailyReward(state, dateKey);
  const mysteryReady = canClaimDailyMysteryCreature(state, dateKey);
  const todayMysteryTemplate = useMemo(() => getDailyMysteryCreature(dateKey), [dateKey]);

  const currentDayHighlight = dailyReady
    ? (state.dailyStreak % DAILY_REWARDS.length) + 1
    : ((state.dailyStreak - 1) % DAILY_REWARDS.length) + 1;

  const claimableAchievements = useMemo(
    () => ACHIEVEMENTS.filter((a) => !state.claimedAchievements.includes(a.id) && a.check(state)),
    [state],
  );

  const pendingEssence = getPendingRebirthEssence(state);
  const rebirthProgressPct = Math.min(
    100,
    Math.round((state.stats.totalEarned / REBIRTH_MIN_RUN_EARNED) * 100),
  );

  const leaderboard = useMemo(() => {
    const entries = [
      ...RIVAL_LEADERBOARD.map((r) => ({ ...r, isPlayer: false })),
      {
        name: state.ceoName || 'Chief Rotter',
        title:
          state.stats.rebirthCount > 0
            ? `Ascended Factory CEO (Lv.${state.stats.rebirthCount})`
            : 'Rising Brainrot Mogul',
        avatarEmoji: '🏭',
        score: Math.round(state.stats.lifetimeEarned),
        rebirths: state.stats.rebirthCount,
        favoriteCreature: state.storage[0]?.name ?? 'Skibidi Tadpole',
        isPlayer: true,
      },
    ];
    entries.sort((a, b) => b.score - a.score);
    return entries;
  }, [state.ceoName, state.stats.lifetimeEarned, state.stats.rebirthCount, state.storage]);

  return (
    <div className="hub-layout">
      {/* Row 1: Daily Rewards + Daily Mystery Creature */}
      <div className="hub-two-col">
        <section className="panel">
          <div className="panel-header">
            <div className="panel-title-group">
              <h2>
                <Calendar size={20} /> Daily Factory Rewards (Streak: {state.dailyStreak}d)
              </h2>
            </div>
            {dailyReady ? (
              <button type="button" className="btn-3d btn-sm btn-green" onClick={onClaimDaily}>
                CLAIM DAY {currentDayHighlight}!
              </button>
            ) : (
              <span className="chip-info">✅ Claimed Today</span>
            )}
          </div>

          <div className="daily-grid">
            {DAILY_REWARDS.map((r) => {
              const active = dailyReady && r.day === currentDayHighlight;
              const past = !dailyReady && r.day <= currentDayHighlight && state.dailyStreak > 0;
              return (
                <div
                  key={r.day}
                  className={`daily-day-card ${active ? 'day-ready' : ''} ${past ? 'day-claimed' : ''}`}
                >
                  <div className="day-num">DAY {r.day}</div>
                  <strong>{formatMoney(r.coins)}</strong>
                  <div className="day-ings">
                    {Object.entries(r.ingredients).map(([id, qty]) => {
                      const def = INGREDIENT_MAP[id as IngredientId];
                      return (
                        <span key={id} title={def.name}>
                          {def.emoji}x{qty}
                        </span>
                      );
                    })}
                  </div>
                  {r.bonusRarity && <span className="day-bonus">+{r.bonusRarity}</span>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel mystery-daily-panel">
          <div className="panel-header">
            <div className="panel-title-group">
              <h2>
                <Gift size={20} /> Daily Mystery Creature
              </h2>
              <span className="chip-info">Seeded for {dateKey}</span>
            </div>
          </div>

          <div className="mystery-crate-stage">
            <div className={`mystery-box-art ${mysteryReady ? 'pulse-crate' : ''}`}>
              {mysteryReady ? (
                <div className="mystery-question">🎁❓</div>
              ) : (
                <CreatureArt
                  visual={todayMysteryTemplate.visual}
                  rarity={todayMysteryTemplate.baseRarity}
                  size={96}
                />
              )}
            </div>

            <div className="mystery-crate-info">
              {mysteryReady ? (
                <>
                  <h3>Today&apos;s Mystery Specimen Ready!</h3>
                  <p>
                    Guaranteed <strong>Rare – BRAINROT GOD</strong> drop selected uniquely for
                    today&apos;s date.
                  </p>
                  <button
                    type="button"
                    className="btn-3d btn-magenta"
                    onClick={onClaimDailyMystery}
                  >
                    🎁 UNBOX DAILY CREATURE!
                  </button>
                </>
              ) : (
                <>
                  <h3>Unboxed: {todayMysteryTemplate.name}!</h3>
                  <p>
                    Rarity:{' '}
                    <strong style={{ color: RARITY_META[todayMysteryTemplate.baseRarity].color }}>
                      {todayMysteryTemplate.baseRarity}
                    </strong>{' '}
                    • Come back tomorrow for a brand-new Mystery Creature!
                  </p>
                </>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Row 2: Prestige / Rebirth + Global Leaderboard */}
      <div className="hub-two-col">
        <section className="panel prestige-panel">
          <div className="panel-header">
            <div className="panel-title-group">
              <h2>
                <Orbit size={20} /> Factory Ascension (Prestige)
              </h2>
              <span className="chip-purple">Current Essence: {state.essence} (+{state.essence * 25}% Income)</span>
            </div>
          </div>

          <p className="prestige-desc">
            Reset your current run&apos;s coins, belt upgrades, and housed creatures in exchange for{' '}
            <strong>Brainrot Essence</strong> (+25% permanent income &amp; luck boost per Essence!).
            You KEEP your Brainrotpedia, Achievements, Milestones, and Daily Streak!
          </p>

          <div className="prestige-meter">
            <div className="meter-labels">
              <span>Run Earnings: {formatMoney(state.stats.totalEarned)}</span>
              <span>Goal: {formatMoney(REBIRTH_MIN_RUN_EARNED)}</span>
            </div>
            <div className="upgrade-progress-bar">
              <div className="upgrade-progress-fill" style={{ width: `${rebirthProgressPct}%` }} />
            </div>
          </div>

          <div className="prestige-action-box">
            <div>
              <small>ESSENCE ON ASCENSION</small>
              <strong className="mono prestige-gain">+{pendingEssence} Essence</strong>
            </div>

            {pendingEssence > 0 ? (
              confirmRebirth ? (
                <div className="confirm-row">
                  <button
                    type="button"
                    className="btn-3d btn-magenta"
                    onClick={(e) => {
                      setConfirmRebirth(false);
                      onRebirth(e);
                    }}
                  >
                    CONFIRM REBIRTH (+{pendingEssence})
                  </button>
                  <button
                    type="button"
                    className="btn-3d btn-slate"
                    onClick={() => setConfirmRebirth(false)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn-3d btn-purple"
                  onClick={() => setConfirmRebirth(true)}
                >
                  🌀 ASCEND FACTORY!
                </button>
              )
            ) : (
              <span className="chip-info">
                Earn {formatMoney(Math.max(0, REBIRTH_MIN_RUN_EARNED - state.stats.totalEarned))} more
                this run
              </span>
            )}
          </div>
        </section>

        <section className="panel leaderboard-panel">
          <div className="panel-header">
            <div className="panel-title-group">
              <h2>
                <Crown size={20} /> Global Tycoon Leaderboard
              </h2>
              <span className="chip-info">Ranked by Lifetime Brainrot Earnings</span>
            </div>
          </div>

          <form
            className="ceo-rename-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (nameInput.trim()) onUpdateCeoName(nameInput.trim().slice(0, 22));
            }}
          >
            <label htmlFor="ceo-name-input">Your CEO Tag:</label>
            <input
              id="ceo-name-input"
              type="text"
              maxLength={22}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
            />
            <button type="submit" className="btn-3d btn-sm btn-amber">
              Save Name
            </button>
          </form>

          <div className="leaderboard-list">
            {leaderboard.map((row, idx) => (
              <div
                key={`${row.name}_${idx}`}
                className={`lb-row ${row.isPlayer ? 'lb-player' : ''}`}
              >
                <span className="lb-rank mono">#{idx + 1}</span>
                <span className="lb-avatar">{row.avatarEmoji}</span>
                <div className="lb-info">
                  <strong>
                    {row.name} {row.isPlayer && <span className="you-tag">YOU</span>}
                  </strong>
                  <small>
                    {row.title} • Fav: {row.favoriteCreature}
                  </small>
                </div>
                <div className="lb-score mono">
                  <strong>{formatMoney(row.score)}</strong>
                  {row.rebirths > 0 && <small>🌀{row.rebirths}</small>}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Row 3: Achievements */}
      <section className="panel">
        <div className="panel-header">
          <div className="panel-title-group">
            <h2>
              <Trophy size={20} /> Factory Achievements ({state.claimedAchievements.length}/
              {ACHIEVEMENTS.length})
            </h2>
          </div>
          {claimableAchievements.length > 0 && (
            <button
              type="button"
              className="btn-3d btn-sm btn-amber"
              onClick={onClaimAllAchievements}
            >
              Claim All ({claimableAchievements.length})!
            </button>
          )}
        </div>

        <div className="achievements-grid">
          {ACHIEVEMENTS.map((ach) => {
            const claimed = state.claimedAchievements.includes(ach.id);
            const completed = ach.check(state);
            return (
              <article
                key={ach.id}
                className={`ach-card ${claimed ? 'ach-claimed' : completed ? 'ach-ready' : ''}`}
              >
                <div className="ach-emoji">{ach.emoji}</div>
                <div className="ach-body">
                  <h3>{ach.name}</h3>
                  <p>{ach.description}</p>
                  <div className="ach-rewards">
                    <span className="mono">+{formatMoney(ach.rewardCoins)}</span>
                    {ach.rewardIngredients &&
                      Object.entries(ach.rewardIngredients).map(([id, qty]) => {
                        const ing = INGREDIENT_MAP[id as IngredientId];
                        return (
                          <span key={id}>
                            {ing.emoji}x{qty}
                          </span>
                        );
                      })}
                  </div>
                </div>
                <div className="ach-action">
                  {claimed ? (
                    <span className="ach-done">✅</span>
                  ) : completed ? (
                    <button
                      type="button"
                      className="btn-3d btn-sm btn-green"
                      onClick={(e) => onClaimAchievement(ach.id, e)}
                    >
                      Claim!
                    </button>
                  ) : (
                    <span className="ach-locked">🔒</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
