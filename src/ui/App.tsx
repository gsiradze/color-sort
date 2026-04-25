import { useCallback, useEffect, useState } from 'react';
import { todayKey } from '../game/domain/daily';
import { LEVEL_COUNT } from '../game/domain/levels';
import { tierForLevel } from '../game/domain/tiers';
import { EventBus } from '../game/EventBus';
import { useGameState } from './hooks/useGameState';
import { DailyCalendar } from './screens/DailyCalendar';
import { DailyPlay } from './screens/DailyPlay';
import { LevelSelect } from './screens/LevelSelect';
import { MainMenu } from './screens/MainMenu';
import { PlayScreen } from './screens/PlayScreen';
import { Settings } from './screens/Settings';
import { TierAdvance } from './screens/TierAdvance';
import { TutorialStage } from './tutorial/TutorialStage';

type Screen =
  | { kind: 'menu' }
  | { kind: 'tutorial' }
  | { kind: 'play' }
  | { kind: 'levels' }
  | { kind: 'settings' }
  | { kind: 'daily-calendar' }
  | { kind: 'daily-play'; dayKey: string };

interface PendingAdvance {
  readonly fromStop: number;
  readonly toStop: number;
}

export default function App() {
  const { state, actions } = useGameState();
  const [screen, setScreen] = useState<Screen>({ kind: 'menu' });
  const [darkMode, setDarkMode] = useState(false);
  const [pendingAdvance, setPendingAdvance] = useState<PendingAdvance | null>(null);

  useEffect(() => {
    const el = document.documentElement;
    if (darkMode) el.classList.add('dark');
    else el.classList.remove('dark');
    EventBus.emit('workbench:set-dark', darkMode);
  }, [darkMode]);

  const handleResetProgress = useCallback(() => {
    actions.reset();
    setPendingAdvance(null);
    setScreen({ kind: 'menu' });
  }, [actions]);

  const handleReplayTutorial = useCallback(() => {
    actions.resetOnboarding();
    setScreen({ kind: 'tutorial' });
  }, [actions]);

  const handleStartPlay = useCallback(() => {
    // First-run path: route through the tutorial before Level 1.
    if (state.currentLevel === 1 && !state.onboardingCompleted) {
      setScreen({ kind: 'tutorial' });
      return;
    }
    setScreen({ kind: 'play' });
  }, [state.currentLevel, state.onboardingCompleted]);

  const handleCurrentLevel = useCallback(
    (nextLevelId: number) => {
      if (nextLevelId < 1 || nextLevelId > LEVEL_COUNT) return;
      const prevStop = tierForLevel(state.currentLevel).stop;
      const nextStop = tierForLevel(nextLevelId).stop;
      actions.setCurrentLevel(nextLevelId);
      if (nextStop > prevStop) {
        setPendingAdvance({ fromStop: prevStop, toStop: nextStop });
      }
    },
    [actions, state.currentLevel],
  );

  const screenEl = renderScreen();

  return <div className="ps-app-frame">{screenEl}</div>;

  function renderScreen() {
  if (pendingAdvance) {
    return (
      <TierAdvance
        fromStop={pendingAdvance.fromStop}
        toStop={pendingAdvance.toStop}
        onContinue={() => {
          setPendingAdvance(null);
          setScreen({ kind: 'play' });
        }}
        onSkip={() => {
          setPendingAdvance(null);
          setScreen({ kind: 'play' });
        }}
      />
    );
  }

  if (screen.kind === 'tutorial') {
    return (
      <TutorialStage
        onComplete={() => {
          actions.completeOnboarding();
          setScreen({ kind: 'play' });
        }}
        onSkip={() => {
          actions.completeOnboarding();
          setScreen({ kind: 'play' });
        }}
      />
    );
  }

  if (screen.kind === 'menu') {
    const today = todayKey();
    const todayUnplayed = state.daily[today] === undefined;
    const completed = Object.keys(state.progress).length;
    return (
      <MainMenu
        currentLevel={state.currentLevel}
        streakDays={state.streak.current}
        todayUnplayed={todayUnplayed}
        completed={completed}
        onPlay={handleStartPlay}
        onDaily={() => setScreen({ kind: 'daily-calendar' })}
        onLevels={() => setScreen({ kind: 'levels' })}
        onSettings={() => setScreen({ kind: 'settings' })}
      />
    );
  }

  if (screen.kind === 'levels') {
    return (
      <LevelSelect
        state={state}
        onBack={() => setScreen({ kind: 'menu' })}
        onPick={id => {
          actions.setCurrentLevel(id);
          setScreen({ kind: 'play' });
        }}
      />
    );
  }

  if (screen.kind === 'settings') {
    return (
      <Settings
        darkMode={darkMode}
        onToggleDark={setDarkMode}
        onBack={() => setScreen({ kind: 'menu' })}
        onResetProgress={handleResetProgress}
        onReplayTutorial={handleReplayTutorial}
      />
    );
  }

  if (screen.kind === 'daily-calendar') {
    return (
      <DailyCalendar
        state={state}
        onBack={() => setScreen({ kind: 'menu' })}
        onPlayDay={dayKey => setScreen({ kind: 'daily-play', dayKey })}
      />
    );
  }

  if (screen.kind === 'daily-play') {
    return (
      <DailyPlay
        dayKey={screen.dayKey}
        state={state}
        onBack={() => setScreen({ kind: 'daily-calendar' })}
        onDailySolved={actions.recordDailySolve}
      />
    );
  }

  return (
    <PlayScreen
      levelId={state.currentLevel}
      state={state}
      onBack={() => setScreen({ kind: 'menu' })}
      onLevelSelect={() => setScreen({ kind: 'levels' })}
      onSolved={actions.recordSolve}
      onCurrentLevel={handleCurrentLevel}
    />
  );
  }
}
