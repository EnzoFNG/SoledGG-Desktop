/**
 * Migra mockData/guides.json para o novo schema:
 *  - phaseType: "early-behind" -> phaseType "EarlyGame", phaseState "Behind"
 *  - situational: string[] -> { itemId, when, priority }[]
 *  - build.buildPath (= core sequencial) quando ausente
 *  - powerSpikes / enemyCooldowns / waveManagement (placeholders sensatos)
 *  - remove winRate/matches de build e runes
 *
 * Idempotente: re-rodar não corrompe dados já migrados.
 */
const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "..", "src", "renderer", "lib", "mockData", "guides.json");

const PHASE_MAP = {
  "early-behind": ["EarlyGame", "Behind"],
  "early-even":   ["EarlyGame", "Even"],
  "early-ahead":  ["EarlyGame", "Ahead"],
  "early-neutral":["EarlyGame", "Neutral"],
  "mid-behind":   ["MidGame", "Behind"],
  "mid-even":     ["MidGame", "Even"],
  "mid-ahead":    ["MidGame", "Ahead"],
  "mid-neutral":  ["MidGame", "Neutral"],
  "late-behind":  ["LateGame", "Behind"],
  "late-even":    ["LateGame", "Even"],
  "late-ahead":   ["LateGame", "Ahead"],
  "late-neutral": ["LateGame", "Neutral"],
};

const SITUATIONAL_REASONS = {
  thornmail:    "Time inimigo tem 2+ champions com sustain ou crit (Fiora, Kaisa, Aatrox).",
  randuins:     "Inimigo tem ADC crit relevante (Yasuo, Tryndamere, Caitlyn).",
  guardianAngel:"Você é alvo prioritário e morre cedo nas teamfights.",
  banshee:      "Engage AP single-target perigoso (Ahri R, Lissandra R).",
  forceOfNature:"3+ ameaças mágicas no time inimigo.",
  kaenic:       "Burst AP pesado (Syndra, Veigar) — substitui Banshee.",
  zhonyas:      "Existe assassino que te mira (Zed, Talon, Kha'Zix).",
  edgeOfNight:  "CC chave que precisa ser anulado (Morgana Q, Ashe R).",
  serylda:      "2+ tanks ou bruisers na frontline.",
  ldr:          "Inimigo construindo armadura pesada (Randuin, Thornmail).",
  mortal:       "Time inimigo com 2+ fontes de cura (Soraka, Aatrox, BT).",
  voidStaff:    "Inimigo comprou MR (Force of Nature, Kaenic, Banshee).",
  morellos:     "Time inimigo tem cura forte (Soraka, Vladimir).",
  rylais:       "Você precisa de slow para garantir kite/peel.",
  liandrys:     "Time inimigo HP-stack (Cho'Gath, Sion).",
  shadowflame:  "2+ alvos com escudo (Karma, Lulu).",
  rabadon:      "Você está alimentado e pode encerrar antes do late.",
  deathDance:   "Burst AD/AP que precisa ser amenizado.",
  sundered:     "Você precisa de heal on-hit em trades longos.",
  bloodthirster:"Você precisa de escudo + sustain extra.",
};

function reasonFor(itemId) {
  return SITUATIONAL_REASONS[itemId] ?? "Compre quando o cenário descrito acima ocorrer.";
}

function migrateBuild(b) {
  if (!b) return b;
  // Situational
  if (Array.isArray(b.situational) && b.situational.length > 0 && typeof b.situational[0] === "string") {
    b.situational = b.situational.map((id, i) => ({
      itemId: id,
      when: reasonFor(id),
      priority: i,
    }));
  }
  // Build path = ordem core completa (incluindo botas no meio)
  if (!Array.isArray(b.buildPath) || b.buildPath.length === 0) {
    const path = [];
    if (b.core?.[0]) path.push(b.core[0]);
    if (b.boots) path.push(b.boots);
    for (const c of (b.core ?? []).slice(1)) path.push(c);
    b.buildPath = path;
  }
  delete b.winRate;
  delete b.matches;
  return b;
}

function migrateRunes(r) {
  if (!r) return r;
  delete r.winRate;
  delete r.matches;
  return r;
}

function migratePhases(phases) {
  return (phases ?? []).map((p) => {
    const mapped = PHASE_MAP[p.phaseType];
    if (mapped) {
      const [type, state] = mapped;
      p.phaseType = type;
      p.phaseState = state;
    } else if (!p.phaseState) {
      p.phaseState = "Neutral";
    }
    return p;
  });
}

function defaultPowerSpikes(g) {
  return [
    { side: "Ally",  when: "Item 1 + nível 6", note: "Primeiro grande pico — force trade ou objetivo." },
    { side: "Ally",  when: "Item 2 + nível 11", note: "Pico de teamfight — agrupe ou pressione lateral." },
    { side: "Enemy", when: "Item 1 + nível 6", note: "Inimigo também escala aqui — respeite all-in." },
    { side: "Enemy", when: "3 itens",          note: "Cuidado em 1v1 quando o oponente completar o 3º item." },
  ];
}

function defaultEnemyCooldowns(g) {
  return [
    { spell: "Flash", cooldownSeconds: 300, note: "Anote o timer do Flash — abre janela de all-in." },
    { spell: "Ult",   cooldownSeconds: 90,  note: "Sem ulti, o oponente perde a maior ameaça de kill." },
  ];
}

function defaultWaveManagement(g) {
  return {
    level1: "Defenda a primeira wave para chegar no nível 2 com a wave a seu favor.",
    preRecall: "Crash a wave antes do recall para minimizar XP/CS perdido.",
    freezeCondition: "Mantenha freeze quando o inimigo estiver atrás e sem jungler perto.",
    crashTiming: "Crash antes de objetivos (drake/herald/baron) para liberar rotação.",
    notes: [
      "Slow push de 3 ondas garante crash com mais minions sob torre.",
      "Evite empurrar sem visão profunda no rio quando o jungler inimigo está visto top/bot.",
    ],
  };
}

function migrateGuide(g) {
  g.build = migrateBuild(g.build);
  g.runes = migrateRunes(g.runes);
  g.phases = migratePhases(g.phases);
  if (!Array.isArray(g.powerSpikes)) g.powerSpikes = defaultPowerSpikes(g);
  if (!Array.isArray(g.enemyCooldowns)) g.enemyCooldowns = defaultEnemyCooldowns(g);
  if (!g.waveManagement) g.waveManagement = defaultWaveManagement(g);
  return g;
}

function main() {
  const raw = JSON.parse(fs.readFileSync(FILE, "utf8"));
  raw.solo = raw.solo.map(migrateGuide);
  raw.bot = raw.bot.map(migrateGuide);
  fs.writeFileSync(FILE, JSON.stringify(raw, null, 2) + "\n", "utf8");
  console.log(`Migrated ${raw.solo.length} solo + ${raw.bot.length} bot guides.`);
}

main();
