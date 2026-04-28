import { useEffect, useMemo, useRef, useState } from "react";
import { useGameStatus } from "../hooks/useGameStatus";
import { liveClientNameToRiotKey } from "../lib/guides";
import {
  getChampionById,
  getChampionsByRole,
  type RoleId,
} from "../lib/champions";
import OverlayShell, {
  type OverlayShellMatchup,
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

const MATCHUP_FALLBACK_MS = 15_000;

const ENEMY_ROLE_FOR: Record<RoleId, RoleId> = {
  top: "top",
  jungle: "jungle",
  mid: "mid",
  adc: "adc",
  support: "support",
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
  const [manualEnemyKey, setManualEnemyKey] = useState<string | null>(null);
  const [manualPickerOpen, setManualPickerOpen] = useState(false);
  const [matchupFallbackElapsed, setMatchupFallbackElapsed] = useState(false);
  const lastLevelRef = useRef<number | undefined>(undefined);
  const lastGoldBucketRef = useRef<number>(0);
  const lastItemCountRef = useRef<number | undefined>(undefined);
  const dismissTimerRef = useRef<number | null>(null);
  const initialTipFiredRef = useRef<boolean>(false);

  const championKey = liveClientNameToRiotKey(status.championName) ?? null;
  const detectedEnemyKey =
    liveClientNameToRiotKey(status.enemyChampionName) ?? null;
  const enemyKey = detectedEnemyKey ?? manualEnemyKey;
  const championRole = championKey ? getChampionById(championKey)?.roles[0] : undefined;
  const apiRole = championRole ? ROLE_TO_API[championRole] : null;
  const enemyRole = championRole ? ENEMY_ROLE_FOR[championRole] : undefined;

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
    if (!status.inGame) {
      // Reset baselines quando saímos da partida para evitar disparos espúrios
      // ao iniciar a próxima sessão.
      lastLevelRef.current = undefined;
      lastGoldBucketRef.current = 0;
      lastItemCountRef.current = undefined;
      initialTipFiredRef.current = false;
      setMatchupFallbackElapsed(false);
      setManualEnemyKey(null);
      setManualPickerOpen(false);
    }
  }, [status.inGame]);

  // 15s após o início do jogo, se ainda não detectamos o inimigo, libera o
  // fluxo de fallback (dicas só do campeão aliado + opção de pickar manual).
  useEffect(() => {
    if (!status.inGame) return;
    if (detectedEnemyKey) {
      setMatchupFallbackElapsed(false);
      return;
    }
    const handle = window.setTimeout(() => {
      setMatchupFallbackElapsed(true);
    }, MATCHUP_FALLBACK_MS);
    return () => window.clearTimeout(handle);
  }, [status.inGame, detectedEnemyKey]);

  // Dispara imediatamente uma dica assim que entramos em jogo e temos a
  // matchup em cache (não esperamos o evento de level-up).
  useEffect(() => {
    if (!status.inGame) return;
    if (initialTipFiredRef.current) return;
    if (!championKey || !enemyKey || !apiRole) return;
    const cached = getCachedSoloMatchup(championKey, enemyKey, apiRole);
    if (!cached) return;
    const tip = selectTipForState(cached, {
      level: status.level ?? 1,
      goldDiff: status.goldDiff,
    });
    if (tip) {
      showTip(tip);
      initialTipFiredRef.current = true;
    }
  }, [status.inGame, status.level, status.goldDiff, championKey, enemyKey, apiRole]);

  // Trigger de level-up.
  useEffect(() => {
    const lvl = status.level;
    if (typeof lvl !== "number" || !status.inGame) return;
    const last = lastLevelRef.current;
    lastLevelRef.current = lvl;
    if (last === undefined) return;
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

  // Trigger de compra de item: dispara sempre que o número de itens equipados muda.
  useEffect(() => {
    if (!status.inGame) return;
    const count = status.itemCount;
    if (typeof count !== "number") return;
    const prev = lastItemCountRef.current;
    lastItemCountRef.current = count;
    if (prev === undefined) return; // primeira leitura: apenas armazena baseline.
    if (count <= prev) return; // ignora vendas / consumíveis usados.
    if (!championKey || !enemyKey || !apiRole) return;
    const cached = getCachedSoloMatchup(championKey, enemyKey, apiRole);
    if (!cached) return;
    const tip = selectTipForState(cached, {
      level: status.level,
      goldDiff: status.goldDiff,
      trigger: "item-purchase",
    });
    if (tip) showTip(tip);
  }, [status.itemCount, status.inGame, status.level, status.goldDiff, championKey, enemyKey, apiRole]);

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

  const matchup: OverlayShellMatchup | null = championKey
    ? {
        ally: getChampionById(championKey)?.name ?? championKey,
        allyRole: championRole,
        enemy: enemyKey
          ? getChampionById(enemyKey)?.name ?? enemyKey
          : undefined,
        enemyRole: enemyKey ? enemyRole : undefined,
      }
    : null;

  const showPreGameTips =
    (status.inChampSelect || (status.inGame && (status.level ?? 1) <= 1)) &&
    preGameTips.length > 0;

  // Mostra o seletor manual quando o jogo já está rolando há 15s, ainda não
  // detectamos o inimigo, e o usuário não escolheu manualmente ainda.
  const showManualPicker =
    status.inGame &&
    !!championKey &&
    !detectedEnemyKey &&
    !manualEnemyKey &&
    matchupFallbackElapsed;

  const enemyOptions = useMemo(() => {
    if (!enemyRole) return [];
    return getChampionsByRole(enemyRole);
  }, [enemyRole]);

  const actionSlot = manualPickerOpen && enemyOptions.length > 0 ? (
    <ManualEnemyPicker
      options={enemyOptions}
      onPick={(id) => {
        setManualEnemyKey(id);
        setManualPickerOpen(false);
      }}
      onClose={() => setManualPickerOpen(false)}
    />
  ) : showManualPicker ? (
    <button
      onClick={() => setManualPickerOpen(true)}
      style={{
        background: "rgba(239,68,68,0.16)",
        border: "1px solid rgba(239,68,68,0.45)",
        borderRadius: 4,
        color: "#FCA5A5",
        fontSize: 10,
        padding: "4px 8px",
        cursor: "pointer",
        width: "100%",
        textAlign: "left",
      }}
    >
      Não detectamos o inimigo. Clique para escolher manualmente.
    </button>
  ) : null;

  const emptyMessage = !status.clientRunning
    ? "Aguardando o cliente..."
    : status.inChampSelect
      ? "Aguardando picks da matchup..."
      : status.inGame
        ? matchupFallbackElapsed && !enemyKey
          ? "Sem matchup detectada — exibindo dicas só do seu campeão."
          : "Próxima dica vem com level up, novo item ou virada de gold."
        : "Cliente detectado. Aguardando partida.";

  return (
    <div
      className="h-screen w-screen"
      onMouseEnter={() => setIgnoreMouse(false)}
      onMouseLeave={() => setIgnoreMouse(true)}
    >
      <OverlayShell
        statusColor={statusColor}
        statusBadge={statusBadge}
        matchup={matchup}
        activeTip={activeTip}
        preGameTips={showPreGameTips ? preGameTips : []}
        emptyMessage={emptyMessage}
        actionSlot={actionSlot}
        collapsed={collapsed}
        onToggleCollapse={minimize}
        onClose={close}
        onHeaderMouseDown={onHeaderMouseDown}
      />
    </div>
  );
}

interface ManualEnemyPickerProps {
  options: { id: string; name: string }[];
  onPick: (id: string) => void;
  onClose: () => void;
}

function ManualEnemyPicker({ options, onPick, onClose }: ManualEnemyPickerProps) {
  const [query, setQuery] = useState("");
  const filtered = query
    ? options.filter((o) => o.name.toLowerCase().includes(query.toLowerCase()))
    : options;
  return (
    <div
      style={{
        background: "rgba(0,0,0,0.45)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 4,
        padding: 6,
      }}
    >
      <div className="flex items-center justify-between mb-1">
        <span style={{ fontSize: 9, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: "0.12em" }}>
          Selecione o inimigo
        </span>
        <button
          onClick={onClose}
          style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.5)", cursor: "pointer", fontSize: 10 }}
        >
          ×
        </button>
      </div>
      <input
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar campeão..."
        style={{
          width: "100%",
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 3,
          color: "#fff",
          fontSize: 10,
          padding: "3px 6px",
          marginBottom: 4,
        }}
      />
      <div style={{ maxHeight: 140, overflowY: "auto" }}>
        {filtered.map((c) => (
          <button
            key={c.id}
            onClick={() => onPick(c.id)}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              background: "transparent",
              border: "none",
              color: "rgba(255,255,255,0.85)",
              fontSize: 10.5,
              padding: "3px 4px",
              cursor: "pointer",
            }}
          >
            {c.name}
          </button>
        ))}
        {filtered.length === 0 && (
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.45)", padding: 4 }}>
            Nenhum campeão encontrado.
          </div>
        )}
      </div>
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
