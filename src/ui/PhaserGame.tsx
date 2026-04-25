import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Game } from 'phaser';
import { startGame } from '../game/main';
import { EventBus } from '../game/EventBus';

interface PhaserGameProps {
  readonly onReady?: (sceneKey: string) => void;
  readonly inputDisabled?: boolean;
}

export function PhaserGame({ onReady, inputDisabled }: PhaserGameProps) {
  const gameRef = useRef<Game | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [sceneReady, setSceneReady] = useState(false);

  useLayoutEffect(() => {
    if (gameRef.current !== null) return;
    if (!containerRef.current) return;
    containerRef.current.id = 'game-container';
    gameRef.current = startGame('game-container');
    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
      setSceneReady(false);
    };
  }, []);

  useEffect(() => {
    const handler = (name: string): void => {
      setSceneReady(true);
      onReady?.(name);
    };
    EventBus.on('scene-ready', handler);
    return () => {
      EventBus.off('scene-ready', handler);
    };
  }, [onReady]);

  useEffect(() => {
    const game = gameRef.current;
    if (!game || !sceneReady) return;
    game.input.enabled = !inputDisabled;
  }, [sceneReady, inputDisabled]);

  return <div ref={containerRef} className="w-full h-full touch-none select-none" />;
}
