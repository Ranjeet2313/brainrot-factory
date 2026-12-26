# BRAINROT FACTORY™

A chaotic, colorful idle tycoon, creature collector, and mutation simulator browser game built with **React + TypeScript + Vite**.

## Features

- **Instant Gameplay**: Launches straight into the active factory floor with live conveyor belts, passive-income Containment Pens, and manual crank boosts.
- **7 Rarity Tiers**: `Common`, `Uncommon`, `Rare`, `Epic`, `Legendary`, `Mythical`, and `BRAINROT GOD` — each with distinct animations, visual auras, and income multipliers.
- **Dual Mutation Lab**:
  - **Ingredient Mutator**: Combine creatures with weird ingredients (`Sus Banana`, `Haunted Microwave`, `4AM Refrigerator`, `Angry Toaster`, `Uranium-235 Snack`, `Cosmic Brainrot Goo`, etc.).
  - **Hybrid Blender**: Fuse any two creatures to unlock iconic combinations (`Banandile`, `Microwavacat`, `Fridgechicken`, `Toastshark`, etc.) or endless procedural portmanteau mutants.
- **Factory Upgrades**: Production Speed, Mutation Laboratory, Storage Expansion, Robotic Auto-Collector, up to 4 Parallel Production Lines, and Rare Discovery Magnet.
- **Random Chaos Events**: Golden Mutation Event, Creature Invasion, Factory Meltdown, Double Income Rain, Mysterious Delivery Crates, and Mutation Storm.
- **Progression & Persistence**: 7-day Daily Rewards, date-seeded Daily Mystery Creature, Achievements, Brainrotpedia Collection Milestones, Prestige Ascension (Rebirth), Local+Simulated Global Leaderboard, Web Audio SFX with mute/volume controls, and `localStorage` auto-save + offline progress.

## Local Development

```bash
npm install
npm run dev
```

## Build & Tests

```bash
npm run typecheck
npm test
npm run build
```

## Uploading to Your GitHub Account

This workspace is unlinked from any remote repository so you can push cleanly to your preferred GitHub account:

```bash
git init
git add .
git commit -m "Initial commit: BRAINROT FACTORY"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

For GitHub Pages deployment, `vite.config.ts` is already configured with `base: './'`.
