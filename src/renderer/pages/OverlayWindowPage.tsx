import { useEffect, useMemo, useRef, useState } from "react";
import { useGameStatus } from "../hooks/useGameStatus";
import { liveClientNameToRiotKey } from "../lib/guides";
import { getChampionById, type RoleId } from "../lib/champions";
import OverlayShell, {
  type OverlayShellTip,
} from "../components/overlay/OverlayShell";
import {
  getCachedSoloMatchup,
  preloadSoloMatchup,
  selectTipForState,
} from "../lib/tipsCache";

const ROLE_TO_API: Record<RoleId, string> = {
  top: "Top",
  jungle: "Jungle",
  mid: "Mid",
  adc: "Adc",
  support: "Support",
};

const overlayApi = () => (window as any)?.soledgg?.overlay;

function formatTime(seconds?: number) {
  if (seconds === undefined || seconds === null) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function OverlayWindowPage() {
  const status = useGameStatus();
  const [collapsed, setCollapsed] = useState(false);
  const [activeTip, setActiveTip] = useState<OverlayShellTip | null>(null);
  const [preGameTips, setPreGameTips] = useState<OverlayShellTip[]>([]);
  const lastLevelRef = useRef<number | undefined>(undefined);
  const lastGoldBucketRef = useRef<number>(0);
  const dismissTimerRef = useRef<number | null>(null);

  const championKey = liveClientNameToRiotKey(status.championName) ?? null;
  const enemyKey = liveClientNameToRiotKey(status.enemyChampionName) ?? null;
  const championRole = championKey ? getChampionById(championKey)?.roles[0] : undefined;
  const apiRole = championRole ? ROLE_TO_API[championRole] : null;

  // Preload matchup guide into the in-memory cache as soon as both champions
  // are known (champ-select ou início de jogo). Isso evita refetch durante
  // os triggers seguintes.
  useEffect(() => {
    if (!championKey || !enemyKey || !apiRole) return;
    let cancelled = false;
    preloadSoloMatchup(championKey, enemyKey, apiRole).then((entry) => {
      if (cancelled || !entry) return;
      setPreGameTips(entry.preGameTips);
    });
    return () => {
      cancelled = true;
    };
  }, [championKey, enemyKey, apiRole]);

  // Champ-select: assim que sabemos a matchup, exibe os 2-3 pontos resumidos.
  useEffect(() => {
    if (!status.inChampSelect) return;
    if (!championKey || !enemyKey || !apiRole) return;
    const cached = getCachedSoloMatchup(championKey, enemyKey, apiRole);
    if (cached) setPreGameTips(cached.preGameTips);
  }, [status.inChampSelect, championKey, enemyKey, apiRole]);

  // Limpa as dicas de champ-select assim que o jogo começa para liberar espaço
  // para a dica ativa (level-up / gold diff).
  useEffect(() => {
    if (status.inGame) setPreGameTips([]);
  }, [status.inGame]);

  // Trigger de level-up.
  useEffect(() => {
    const lvl = status.level;
    if (typeof lvl !== "number" || !status.inGame) return;
    const last = lastLevelRef.current;
    lastLevelRef.current = lvl;
    if (last === undefined) {
      // Primeiro frame em jogo: mostra dica do nível 1 imediatamente.
      if (lvl === 1 && championKey && enemyKey && apiRole) {
        const cached = getCachedSoloMatchup(championKey, enemyKey, apiRole);
        if (cached) {
          const tip = selectTipForState(cached, { level: 1, trigger: "champ-select" });
          if (tip) showTip(tip);
        }
      }
      return;
    }
    if (lvl <= last) return;
    if (!championKey || !enemyKey || !apiRole) return;

    const cached = getCachedSoloMatchup(championKey, enemyKey, apiRole);
    if (!cached) return;
    const tip = selectTipForState(cached, {
      level: lvl,
      goldDiff: status.goldDiff,
    });
    if (tip) showTip(tip);
  }, [status.level, status.inGame, status.goldDiff, championKey, enemyKey, apiRole]);

  // Trigger de mudança de bucket de gold (vantagem/desvantagem significativa).
  useEffect(() => {
    if (!status.inGame) return;
    if (!championKey || !enemyKey || !apiRole) return;
    const bucket = bucketOf(status.goldDiff);
    const prev = lastGoldBucketRef.current;
    lastGoldBucketRef.current = bucket;
    if (bucket === prev) return;
    if (bucket === 0) return; // voltou ao normal — não interrompe.
    const cached = getCachedSoloMatchup(championKey, enemyKey, apiRole);
    if (!cached) return;
    const tip = selectTipForState(cached, {
      level: status.level,
      goldDiff: status.goldDiff,
    });
    if (tip) showTip(tip);
  }, [status.goldDiff, status.inGame, status.level, championKey, enemyKey, apiRole]);

  function showTip(tip: OverlayShellTip) {
    setActiveTip(tip);
    if (dismissTimerRef.current) window.clearTimeout(dismissTimerRef.current);
    dismissTimerRef.current = window.setTimeout(() => {
      setActiveTip(null);
    }, 12000);
  }

  useEffect(() => {
    return () => {
      if (dismissTimerRef.current) window.clearTimeout(dismissTimerRef.current);
    };
  }, []);

  const close = async () => {
    const api = overlayApi();
    if (api?.close) await api.close();
  };

  const minimize = async () => {
    const api = overlayApi();
    const next = !collapsed;
    setCollapsed(next);
    if (api?.setCollapsed) await api.setCollapsed(next);
  };

  const setIgnoreMouse = (ignore: boolean) => {
    const api = overlayApi();
    if (api?.setIgnoreMouse) api.setIgnoreMouse(ignore);
  };

  // Drag manual via IPC.
  const dragStateRef = useRef<{
    dragging: boolean;
    offsetX: number;
    offsetY: number;
  }>({ dragging: false, offsetX: 0, offsetY: 0 });

  const onHeaderMouseDown = async (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    const api = overlayApi();
    const pos = api?.getPosition ? await api.getPosition() : { x: 0, y: 0 };
    dragStateRef.current = {
      dragging: true,
      offsetX: e.screenX - pos.x,
      offsetY: e.screenY - pos.y,
    };
  };

  useEffect(() => {
    let pending: { x: number; y: number } | null = null;
    let raf = 0;
    const flush = () => {
      raf = 0;
      if (!pending) return;
      const api = overlayApi();
      api?.dragMove?.(pending);
      pending = null;
    };
    const onMove = (e: MouseEvent) => {
      const st = dragStateRef.current;
      if (!st.dragging) return;
      pending = {
        x: e.screenX - st.offsetX,
        y: e.screenY - st.offsetY,
      };
      if (!raf) raf = requestAnimationFrame(flush);
    };
    const onUp = () => {
      dragStateRef.current.dragging = false;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const statusColor: "green" | "amber" | "gray" = status.inGame
    ? "green"
    : status.clientRunning
      ? "amber"
      : "gray";

  const statusBadge = useMemo(() => {
    if (status.inGame) {
      const goldHint =
        typeof status.goldDiff === "number" && Math.abs(status.goldDiff) >= 800
          ? ` · ${status.goldDiff > 0 ? "+" : ""}${status.goldDiff}g`
          : "";
      return `Lvl ${status.level ?? "?"} · ${formatTime(status.gameTime)}${goldHint}`;
    }
    if (status.inChampSelect) return "Champion Select";
    if (status.clientRunning) return "Cliente";
    return undefined;
  }, [status.inGame, status.level, status.gameTime, status.goldDiff, status.inChampSelect, status.clientRunning]);

  const matchupLabel = championKey
    ? `${championKey}${enemyKey ? ` vs ${enemyKey}` : ""}${championRole ? ` · ${championRole.toUpperCase()}` : ""}`
    : undefined;

  const showPreGameTips = (status.inChampSelect || (status.inGame && (status.level ?? 1) <= 1)) && preGameTips.length > 0;

  return (
    <div
      className="h-screen w-screen"
      onMouseEnter={() => setIgnoreMouse(false)}
      onMouseLeave={() => setIgnoreMouse(true)}
    >
      <OverlayShell
        statusColor={statusColor}
        statusBadge={statusBadge}
        matchupLabel={matchupLabel}
        activeTip={activeTip}
        preGameTips={showPreGameTips ? preGameTips : []}
        emptyMessage={
          !status.clientRunning
            ? "Aguardando o cliente..."
            : status.inChampSelect
              ? "Aguardando picks da matchup..."
              : status.inGame
                ? "A próxima dica aparece quando você subir de nível ou seu gold mudar."
                : "Cliente detectado. Aguardando partida."
        }
        collapsed={collapsed}
        onToggleCollapse={minimize}
        onClose={close}
        onHeaderMouseDown={onHeaderMouseDown}
      />
    </div>
  );
}

function bucketOf(diff?: number): number {
  if (diff === undefined) return 0;
  if (diff <= -1500) return -2;
  if (diff <= -800) return -1;
  if (diff >= 1500) return 2;
  if (diff >= 800) return 1;
  return 0;
}
