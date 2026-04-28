import { app } from "electron";
import { promises as fs } from "node:fs";
import path from "node:path";
import https from "node:https";
import { exec } from "node:child_process";

export type GameStatus = {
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
  /** Quantidade de itens equipados pelo jogador local. Usado para disparar dicas de compra. */
  itemCount?: number;
  lastChecked: number;
};

export type GameStatusListener = (status: GameStatus) => void;

const CLIENT_PROCESS_NAMES = [
  "LeagueClient.exe",
  "LeagueClientUx.exe",
  "RiotClientServices.exe",
];

const GAME_PROCESS_NAMES = ["League of Legends.exe"];

const COMMON_LOCKFILE_PATHS: string[] = (() => {
  if (process.platform === "win32") {
    const localAppData =
      process.env.LOCALAPPDATA ??
      path.join(app.getPath("home"), "AppData", "Local");
    return [
      path.join(localAppData, "Riot Games", "League of Legends", "lockfile"),
      "C:\\Riot Games\\League of Legends\\lockfile",
      "C:\\Program Files\\Riot Games\\League of Legends\\lockfile",
      "C:\\Program Files (x86)\\Riot Games\\League of Legends\\lockfile",
      "D:\\Riot Games\\League of Legends\\lockfile",
      "D:\\Program Files\\Riot Games\\League of Legends\\lockfile",
      "D:\\Program Files (x86)\\Riot Games\\League of Legends\\lockfile",
    ];
  }
  return [
    path.join(
      app.getPath("home"),
      "Library",
      "Application Support",
      "Riot Games",
      "League of Legends",
      "lockfile",
    ),
    "/Applications/League of Legends.app/Contents/LoL/lockfile",
  ];
})();

const LIVE_CLIENT_URL =
  "https://127.0.0.1:2999/liveclientdata/allgamedata";

const POLL_INTERVAL_MS = 3500;
// tasklist e' relativamente caro no Windows. Sondamos processos no maximo a
// cada PROCESS_PROBE_MIN_MS para nao gerar stuttering enquanto o jogo roda.
const PROCESS_PROBE_MIN_MS = 7000;

const insecureAgent = new https.Agent({ rejectUnauthorized: false });

let timer: NodeJS.Timeout | null = null;
let listeners: GameStatusListener[] = [];
let lastStatus: GameStatus = {
  clientRunning: false,
  inGame: false,
  inChampSelect: false,
  lastChecked: 0,
};
let lastProcessProbe = 0;
let cachedClientProcess = false;
let cachedGameProcess = false;

function isProcessRunning(names: string[]): Promise<boolean> {
  return new Promise((resolve) => {
    if (process.platform === "win32") {
      // Build a single tasklist filter call. tasklist returns "INFO: No tasks..." on stderr/stdout
      // when no match exists. We check if any of the requested names appear in stdout.
      const filters = names.map((n) => `/FI "IMAGENAME eq ${n}"`).join(" ");
      exec(
        `tasklist /NH ${filters}`,
        { windowsHide: true, timeout: 4000 },
        (err, stdout) => {
          if (err) {
            resolve(false);
            return;
          }
          const lower = stdout.toLowerCase();
          resolve(names.some((n) => lower.includes(n.toLowerCase())));
        },
      );
      return;
    }

    // macOS / Linux fallback using pgrep
    const pattern = names
      .map((n) => n.replace(/\.exe$/i, "").replace(/[^a-zA-Z0-9 _.-]/g, ""))
      .join("|");
    exec(
      `pgrep -fl "${pattern}"`,
      { timeout: 4000 },
      (err, stdout) => {
        if (err) {
          resolve(false);
          return;
        }
        resolve(stdout.trim().length > 0);
      },
    );
  });
}

async function lockfileExists(): Promise<boolean> {
  for (const p of COMMON_LOCKFILE_PATHS) {
    try {
      await fs.access(p);
      return true;
    } catch {
      // try next
    }
  }
  return false;
}

async function checkClient(): Promise<boolean> {
  // Process-based detection is the most reliable signal.
  if (await isProcessRunning(CLIENT_PROCESS_NAMES)) {
    return true;
  }
  // Fallback: lockfile in any of the well-known install locations.
  return lockfileExists();
}

async function checkInGameProcess(): Promise<boolean> {
  return isProcessRunning(GAME_PROCESS_NAMES);
}

function fetchLiveClient(): Promise<any | null> {
  return new Promise((resolve) => {
    const req = https.get(
      LIVE_CLIENT_URL,
      { agent: insecureAgent, timeout: 2000 },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          resolve(null);
          return;
        }
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            resolve(JSON.parse(data));
          } catch {
            resolve(null);
          }
        });
      },
    );
    req.on("error", () => resolve(null));
    req.on("timeout", () => {
      req.destroy();
      resolve(null);
    });
  });
}

async function poll() {
  // Otimizacao: se a Live Client API ja respondeu, sabemos que o jogo esta
  // rodando e podemos pular tasklist e a checagem de lockfile.
  const live = await fetchLiveClient();

  let clientRunning = false;
  let gameProcessRunning = false;

  if (live) {
    clientRunning = true;
    gameProcessRunning = true;
    cachedClientProcess = true;
    cachedGameProcess = true;
    lastProcessProbe = Date.now();
  } else {
    const now = Date.now();
    if (now - lastProcessProbe >= PROCESS_PROBE_MIN_MS) {
      lastProcessProbe = now;
      cachedClientProcess = await checkClient();
      cachedGameProcess = await checkInGameProcess();
    }
    clientRunning = cachedClientProcess;
    gameProcessRunning = cachedGameProcess;
  }

  let inGame = gameProcessRunning;
  let gameMode: string | undefined;
  let gameTime: number | undefined;
  let summonerName: string | undefined;
  let championName: string | undefined;
  let enemyChampionName: string | undefined;
  let level: number | undefined;
  let goldDiff: number | undefined;
  let itemCount: number | undefined;

  if (live) {
    inGame = true;
    gameMode = live?.gameData?.gameMode;
    gameTime = live?.gameData?.gameTime;
    summonerName = live?.activePlayer?.summonerName;
    level = live?.activePlayer?.level;
    const myGold = typeof live?.activePlayer?.currentGold === "number"
      ? live.activePlayer.currentGold
      : undefined;
    const active = live?.activePlayer?.summonerName;
    if (active && Array.isArray(live?.allPlayers)) {
      const me = live.allPlayers.find(
        (p: any) => p.summonerName === active,
      );
      championName = me?.championName;
      if (Array.isArray(me?.items)) {
        itemCount = me.items.length;
      }
      if (me?.position && me?.team) {
        const enemyTeam = me.team === "ORDER" ? "CHAOS" : "ORDER";
        const opp = live.allPlayers.find(
          (p: any) => p.team === enemyTeam && p.position === me.position,
        );
        enemyChampionName = opp?.championName;
        // Estimativa de gold diff: nosso currentGold vs valor de itens do oponente.
        if (myGold !== undefined && opp?.items && Array.isArray(opp.items)) {
          const enemyItemValue = opp.items.reduce(
            (acc: number, it: any) => acc + (typeof it?.price === "number" ? it.price : 0),
            0,
          );
          goldDiff = Math.round(myGold - enemyItemValue);
        }
      }
    }
  }

  // Detecção de champion select via LCU (apenas quando o cliente está aberto e
  // não estamos em jogo; falhas são silenciosas para não regredir o detector).
  let inChampSelect = false;
  if (clientRunning && !inGame) {
    inChampSelect = await fetchChampSelectActive();
    if (inChampSelect) {
      const cs = await fetchChampSelectMatchup();
      if (cs) {
        championName = championName ?? cs.championName;
        enemyChampionName = enemyChampionName ?? cs.enemyChampionName;
      }
    }
  }

  const next: GameStatus = {
    clientRunning,
    inGame,
    inChampSelect,
    gameMode,
    gameTime,
    summonerName,
    championName,
    enemyChampionName,
    level,
    goldDiff,
    itemCount,
    lastChecked: Date.now(),
  };

  const changed =
    next.clientRunning !== lastStatus.clientRunning ||
    next.inGame !== lastStatus.inGame ||
    next.inChampSelect !== lastStatus.inChampSelect ||
    next.championName !== lastStatus.championName ||
    next.enemyChampionName !== lastStatus.enemyChampionName ||
    next.gameMode !== lastStatus.gameMode ||
    next.level !== lastStatus.level ||
    next.itemCount !== lastStatus.itemCount ||
    bucketGold(next.goldDiff) !== bucketGold(lastStatus.goldDiff);

  lastStatus = next;
  // Em jogo, sempre transmitimos para manter o timer (gameTime) atualizado no overlay.
  // Fora de jogo, transmitimos apenas em mudanças relevantes para evitar re-renders.
  if (changed || next.inGame) {
    for (const l of listeners) l(next);
  }
}

export function startGameDetector(listener: GameStatusListener) {
  listeners.push(listener);
  if (!timer) {
    poll().catch(() => undefined);
    timer = setInterval(() => {
      poll().catch(() => undefined);
    }, POLL_INTERVAL_MS);
  }
  // Emit current status immediately
  listener(lastStatus);
}

export function stopGameDetector() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  listeners = [];
}

export function getCurrentStatus(): GameStatus {
  return lastStatus;
}

// ---------------------------------------------------------------------
// LCU helpers (champion select detection).
// Reads the lockfile to grab port/password, then queries the local LCU
// REST API. All failures are silent — we degrade to the live-client and
// process-based detectors that already exist above.
// ---------------------------------------------------------------------

interface LockfileInfo {
  port: number;
  password: string;
  protocol: string;
}

let cachedLockfile: { info: LockfileInfo; readAt: number } | null = null;
const LOCKFILE_TTL_MS = 15_000;

async function readLockfile(): Promise<LockfileInfo | null> {
  if (cachedLockfile && Date.now() - cachedLockfile.readAt < LOCKFILE_TTL_MS) {
    return cachedLockfile.info;
  }
  for (const p of COMMON_LOCKFILE_PATHS) {
    try {
      const raw = await fs.readFile(p, "utf8");
      const parts = raw.split(":");
      if (parts.length < 5) continue;
      const info: LockfileInfo = {
        port: Number(parts[2]),
        password: parts[3],
        protocol: parts[4]?.trim() ?? "https",
      };
      if (!info.port || !info.password) continue;
      cachedLockfile = { info, readAt: Date.now() };
      return info;
    } catch {
      // try next
    }
  }
  return null;
}

function lcuRequest<T = any>(
  info: LockfileInfo,
  path: string,
): Promise<T | null> {
  return new Promise((resolve) => {
    const auth = Buffer.from(`riot:${info.password}`).toString("base64");
    const req = https.get(
      `${info.protocol}://127.0.0.1:${info.port}${path}`,
      {
        agent: insecureAgent,
        timeout: 1500,
        headers: { Authorization: `Basic ${auth}` },
      },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          resolve(null);
          return;
        }
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            resolve(JSON.parse(data) as T);
          } catch {
            resolve(null);
          }
        });
      },
    );
    req.on("error", () => resolve(null));
    req.on("timeout", () => {
      req.destroy();
      resolve(null);
    });
  });
}

async function fetchChampSelectActive(): Promise<boolean> {
  const info = await readLockfile();
  if (!info) return false;
  const phase = await lcuRequest<string>(info, "/lol-gameflow/v1/gameflow-phase");
  if (typeof phase !== "string") return false;
  return phase === "ChampSelect";
}

interface ChampSelectMatchup {
  championName?: string;
  enemyChampionName?: string;
}

async function fetchChampSelectMatchup(): Promise<ChampSelectMatchup | null> {
  const info = await readLockfile();
  if (!info) return null;

  const session = await lcuRequest<any>(info, "/lol-champ-select/v1/session");
  if (!session) return null;

  const localCellId: number | undefined = session.localPlayerCellId;
  const myTeam: any[] = Array.isArray(session.myTeam) ? session.myTeam : [];
  const theirTeam: any[] = Array.isArray(session.theirTeam) ? session.theirTeam : [];

  const me = myTeam.find((p) => p?.cellId === localCellId);
  const myChampId: number | undefined =
    me?.championId && me.championId > 0 ? me.championId : me?.championPickIntent;

  // Find the opposing player on the same assigned position.
  const myAssigned = String(me?.assignedPosition ?? "").toLowerCase();
  let opp = theirTeam.find(
    (p) => String(p?.assignedPosition ?? "").toLowerCase() === myAssigned,
  );
  if (!opp && theirTeam.length === myTeam.length) {
    const idx = myTeam.indexOf(me);
    if (idx >= 0) opp = theirTeam[idx];
  }
  const enemyChampId: number | undefined =
    opp?.championId && opp.championId > 0 ? opp.championId : opp?.championPickIntent;

  const championName = await championIdToKey(info, myChampId);
  const enemyChampionName = await championIdToKey(info, enemyChampId);

  if (!championName && !enemyChampionName) return null;
  return { championName, enemyChampionName };
}

// id -> Riot key (e.g. 103 -> "Ahri"). Cached for the lifetime of the process.
let championIdCache: Map<number, string> | null = null;
let championCacheAttempted = false;

async function ensureChampionCache(info: LockfileInfo): Promise<void> {
  if (championIdCache || championCacheAttempted) return;
  championCacheAttempted = true;
  const list = await lcuRequest<any[]>(
    info,
    "/lol-game-data/assets/v1/champion-summary.json",
  );
  if (!Array.isArray(list)) return;
  const map = new Map<number, string>();
  for (const c of list) {
    if (typeof c?.id === "number" && typeof c?.alias === "string") {
      map.set(c.id, c.alias);
    }
  }
  championIdCache = map;
}

async function championIdToKey(
  info: LockfileInfo,
  id: number | undefined,
): Promise<string | undefined> {
  if (!id || id <= 0) return undefined;
  await ensureChampionCache(info);
  return championIdCache?.get(id);
}

/**
 * Best-effort summoner detection from the LoL client.
 * Tries the live game API first (works while in match), then falls back
 * to the LCU summoner endpoint via lockfile. Returns null when the
 * client is closed or unreachable.
 */
export type LcuSummoner = {
  summonerName: string;
  summonerLevel?: number;
  puuid?: string;
  region?: string;
};

export async function getLcuSummoner(): Promise<LcuSummoner | null> {
  // 1) live client: works while in a match.
  const live = await fetchLiveClient();
  if (live?.activePlayer?.summonerName) {
    return { summonerName: String(live.activePlayer.summonerName) };
  }

  // 2) LCU lockfile path (works while client is open).
  const info = await readLockfile();
  if (!info) return null;

  const me = await lcuRequest<any>(info, "/lol-summoner/v1/current-summoner");
  if (!me?.displayName && !me?.gameName) return null;
  const region = await lcuRequest<any>(info, "/riotclient/region-locale").catch(
    () => null,
  );

  return {
    summonerName: String(me.displayName ?? me.gameName ?? ""),
    summonerLevel: typeof me.summonerLevel === "number" ? me.summonerLevel : undefined,
    puuid: typeof me.puuid === "string" ? me.puuid : undefined,
    region: typeof region?.region === "string" ? region.region : undefined,
  };
}

/**
 * Buckets the gold diff so listeners only re-render when the strategic
 * picture meaningfully changes. Thresholds align with `selectTipForState`
 * in the renderer (>= 800g triggers ahead/behind tips).
 */
function bucketGold(diff: number | undefined): number {
  if (diff === undefined) return 0;
  if (diff <= -1500) return -2;
  if (diff <= -800) return -1;
  if (diff >= 1500) return 2;
  if (diff >= 800) return 1;
  return 0;
}
