# PaintSort

Color-sort (water-sort) puzzle in a warm-workshop skin. Phaser 4 + React 19 + Capacitor 8.

## Stack

- Phaser 4.0.0 (workbench backdrop only — cans render in React SVG)
- React 19 + TypeScript strict
- Vite 6 + Tailwind 3.4 (React UI only — do NOT style Phaser objects with Tailwind)
- Vitest 3 + Playwright
- Capacitor 8

## Commands

```
npm run dev
npm run build
npm run test
npm run test:cov
npm run test:e2e
npm run typecheck
npm run lint
npm run format
npm run generate-levels      # rebuild src/game/domain/levels.generated.ts
npm run rename -- --name "..." --id "..." --slug "..."
```

## Architecture

```
src/
  game/
    domain/
      types.ts                  # CanState, LevelState, Move, Level
      palette.ts                # 12 warm paint colors
      rng.ts                    # mulberry32 + helpers
      rules.ts                  # Pour mechanics (pure functions)
      solver.ts                 # BFS with canonical-state transposition
      stars.ts                  # moves → 1|2|3
      tiers.ts                  # 5-tier difficulty curve + level specs
      daily.ts                  # Daily puzzle, date-keyed seeds
      generator.ts              # Random-shuffle scramble + solver verify
      levels.generated.ts       # 200 levels, build-time output (AUTO-GENERATED)
      levels.ts                 # Runtime lookup
    scenes/
      BootScene.ts              # Wait for fonts, start Workbench
      WorkbenchScene.ts         # Wood backdrop + pour-arc particles
    rendering/tokens.ts         # Shared tokens with Tailwind vars
    EventBus.ts                 # Typed emitter
    main.ts                     # Phaser config
  storage/
    persistence.ts              # safeGet/safeSet/loadJson
    gameState.ts                # paintsort:state:v1 (levels + daily + streak + session)
    ads.ts                      # Dev-stub AdProvider
  telemetry/
    analytics.ts, crash.ts      # Noop providers
  platform/
    native.ts, share.ts         # Capacitor bootstrap
  ui/
    App.tsx                     # Screen router
    components/
      PaintCan.tsx              # Layered SVG can — the game's visual centerpiece
      PatternGlyph.tsx          # Colorblind pattern glyph
      HDIcon.tsx                # Hand-drawn icon set
      Header.tsx, IconButton
      LevelCompleteModal.tsx
      OnboardingOverlay.tsx
      StarRow.tsx, Wordmark.tsx, MonoLabel.tsx, StreakBadge.tsx
      ErrorBoundary.tsx
    hooks/
      useGameState.ts           # Persistent state hook (loads/saves, actions)
      usePourSession.ts         # Per-level mutable state (state, selected, history, shake)
    screens/
      MainMenu, PlayScreen, LevelSelect, Settings,
      DailyCalendar, DailyPlay, TierAdvance
  styles/globals.css            # Workshop tokens (+ dark mode), animations, safe-area
  main.tsx                      # React entry: bootstrap + StrictMode + ErrorBoundary
```

### Layering rules

- `domain/` is pure TypeScript. No Phaser, no React, no DOM, no localStorage, no network. Fully deterministic.
- `storage/` wraps side-effects; depends on `domain/` types only.
- `game/` (Phaser) draws the wood backdrop + splatter + pour-arc particles.
- `ui/` (React) owns every can, input, and navigation. Cans are SVG, not Phaser.

## Conventions

- Single quotes, 2-space indent, semicolons, trailing commas, 100-char width.
- `import type` for type-only imports; ESLint enforces.
- Strict TypeScript. No `any`.
- Tests under `__tests__/` siblings.
- No `console.log` in committed code outside `scripts/` and tests.
- No comments on obvious code.

## Pour mechanic (the core)

- Only the top consecutive same-color run pours.
- Destination must be empty or have the same top color with free capacity.
- Invalid taps shake the selected can; no error toasts.
- Undo is unlimited and free.

## Level progression

| Tier | Levels | Cans | Colors | Target pours |
|---|---|---|---|---|
| Workshop | 1–40 | 4 | 2 | 2–5 |
| Studio | 41–80 | 6 | 4 | 6–10 |
| The Attic | 81–120 | 8 | 6 | 10–16 |
| The Cellar | 121–160 | 11 | 9 | 16–24 |
| Atelier | 161–200 | 14 | 12 | 24–34 |

First 15 levels are warm-up (2–5 moves).

## Daily puzzle

`generateDaily(dayKey)` produces a deterministic level from `YYYY-MM-DD`. 8 cans / 6 colors / 2 empties. Stars are awarded based on target pours (≤1.2× = 3 stars). Streak increments on on-time same-day completion.

## Swapping stubs for production

| Stub | Swap for |
|---|---|
| `telemetry/analytics.ts` noop | Real `AnalyticsProvider` via `setAnalyticsProvider()` before `initAnalytics()` |
| `telemetry/crash.ts` noop | Real `CrashReporter` via `setCrashReporter()` before `initCrash()` |
| `storage/ads.ts` `DevStubAdProvider` | Install `@capacitor-community/admob`; branch on `Capacitor.isNativePlatform()` in `selectProvider()` |

## Out of scope for v0.1

- Real ad/analytics/crash SDKs
- Backend, accounts, leaderboards
- Haptics / sound (hooks only — toggles are stubs)
- Localization
- Ad-free IAP
- Custom themes / cosmetics
