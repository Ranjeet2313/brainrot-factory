import type { UpgradeDef, UpgradeId } from '../types/game';

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'speed',
    name: 'Turbo Conveyor Motors',
    shortName: 'Production Speed',
    emoji: '⚡',
    description: 'Overclocks spawner chutes & belt velocity for faster creature production.',
    maxLevel: 15,
    baseCost: 60,
    costMultiplier: 1.55,
    effectLabel: (lvl) => `${(1 + lvl * 0.22).toFixed(2)}x Belt Speed`,
  },
  {
    id: 'storage',
    name: 'Mega Containment Pens',
    shortName: 'Storage Expansion',
    emoji: '📦',
    description: 'Expands factory housing pens so more creatures generate passive $/sec.',
    maxLevel: 12,
    baseCost: 85,
    costMultiplier: 1.65,
    effectLabel: (lvl) => `${6 + lvl * 3} Creature Slots`,
  },
  {
    id: 'mutationLab',
    name: 'Bio-Chaotic Splicer',
    shortName: 'Mutation Lab',
    emoji: '🧬',
    description: 'Boosts tier-up mutation odds, hybrid power, and crazy trait chances.',
    maxLevel: 12,
    baseCost: 120,
    costMultiplier: 1.7,
    effectLabel: (lvl) => `+${lvl * 8}% Mutation Luck & +${lvl * 12}% Power`,
  },
  {
    id: 'rareLuck',
    name: 'Cosmic Brainrot Magnet',
    shortName: 'Rare Discovery',
    emoji: '🧲',
    description: 'Pulls higher-rarity creatures (Rare to BRAINROT GOD) onto your belts.',
    maxLevel: 12,
    baseCost: 150,
    costMultiplier: 1.75,
    effectLabel: (lvl) => `+${lvl * 18}% Rare+ Drop Weight`,
  },
  {
    id: 'autoCollect',
    name: 'Robotic Claw Arm',
    shortName: 'Auto-Collector',
    emoji: '🦾',
    description: 'Lv.1 automatically collects creatures into open pens. Higher levels add bonus cash!',
    maxLevel: 8,
    baseCost: 260,
    costMultiplier: 1.95,
    effectLabel: (lvl) =>
      lvl === 0 ? 'Locked (Manual)' : `Active (+${(lvl - 1) * 15}% Collect Bonus)`,
  },
  {
    id: 'lines',
    name: 'Extra Conveyor Lines',
    shortName: 'Production Lines',
    emoji: '🏭',
    description: 'Installs additional parallel conveyor belts running simultaneously.',
    maxLevel: 3,
    baseCost: 520,
    costMultiplier: 3.4,
    effectLabel: (lvl) => `${1 + lvl} Active Belt${lvl > 0 ? 's' : ''}`,
  },
];

export const UPGRADE_MAP: Record<UpgradeId, UpgradeDef> = Object.fromEntries(
  UPGRADES.map((u) => [u.id, u]),
) as Record<UpgradeId, UpgradeDef>;

export function getUpgradeCost(id: UpgradeId, currentLevel: number): number {
  const def = UPGRADE_MAP[id];
  return Math.floor(def.baseCost * Math.pow(def.costMultiplier, currentLevel));
}
