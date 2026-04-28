import { useEffect, useState } from "react";

export interface GameStatus {
  clientRunning: boolean;
  inGame: boolean;
  inChampSelect: boolean;
  gameMode?: string;
  gameTime?: number;
  summonerName?: string;
  championName?: string;
  enemyChampionName?: string;
  level?: number;
  /** Estimativa de gold diff entre o jogador local e seu oponente direto. Positivo = ahead. */
  goldDiff?: number;
  /** Número de itens equipados pelo jogador (usado para detectar compras). */
  itemCount?: number;
  lastChecked: number;
}

const DEFAULT_STATUS: GameStatus = {
  clientRunning: false,
  inGame: false,
  inChampSelect: false,
  lastChecked: 0,
};

export function useGameStatus(): GameStatus {
  const [status, setStatus] = useState<GameStatus>(DEFAULT_STATUS);

  useEffect(() => {
    const api = (window as any)?.soledgg?.game;
    if (!api) return;

    let cancelled = false;
    api.getStatus?.().then((s: GameStatus) => {
      if (!cancelled && s) setStatus(s);
    });
    const off = api.onStatus?.((s: GameStatus) => {
      if (s) setStatus(s);
    });
    return () => {
      cancelled = true;
      if (typeof off === "function") off();
    };
  }, []);

  return status;
}
