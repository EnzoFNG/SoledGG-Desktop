// Adiciona runes.situational a cada guia em mockData/guides.json.
// Idempotente: se já existe situational não-vazio, mantém.
const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "..", "src", "renderer", "lib", "mockData", "guides.json");
const j = JSON.parse(fs.readFileSync(FILE, "utf8"));

// Tabela de runas situacionais por (primaryTree -> entries)
// Usadas quando a runa principal é Precision/Domination/Sorcery/Resolve/Inspiration.
const RUNE_HINTS = {
  Precision: [
    { runeId: "lethalTempo", when: "Lutas estendidas vs bruisers/tanks com sustain (>3s de auto-attack)." },
    { runeId: "fleetFootwork", when: "Matchup de poke pesado — você precisa do heal de sustain." },
    { runeId: "presenceOfMind", when: "Você fica sem mana cedo (Riven, Yasuo, Renekton vs APs)." },
    { runeId: "legendBloodline", when: "Você precisa de lifesteal cedo (matchup de all-in com pouco heal)." },
    { runeId: "cutdown", when: "2+ inimigos com 2.4k+ HP (tanks/bruisers stackando vida)." },
  ],
  Domination: [
    { runeId: "darkHarvest", when: "Você consegue stackar (lane lenta, scaling, jungle farm)." },
    { runeId: "hailOfBlades", when: "Você é burst de auto-attacks curto (Kalista, Kayn AD, Kha'Zix)." },
    { runeId: "tasteOfBlood", when: "Você precisa de heal-on-trade no early (matchup de poke)." },
    { runeId: "ultimateHunter", when: "Sua ulti decide teamfights e tem CD alto (Malphite, Kennen, Galio)." },
    { runeId: "treasureHunter", when: "Você consegue tomar takedowns sequenciais (snowball)." },
  ],
  Sorcery: [
    { runeId: "phaseRush", when: "Você precisa de mobilidade pós-combo (Hwei, Ryze, Vladimir)." },
    { runeId: "manaflowBand", when: "Mana é problema no early (matchup de poke trade longo)." },
    { runeId: "absoluteFocus", when: "Lane segura — você fica acima de 70% HP por muito tempo." },
    { runeId: "scorch", when: "Você abusa de poke ranged no early (Q de longa distância)." },
    { runeId: "gatheringStorm", when: "Jogo escala para late game (matchup de scaling vs scaling)." },
  ],
  Resolve: [
    { runeId: "aftershock", when: "Você é tank engager com hard CC (Leona, Maokai, Naut)." },
    { runeId: "guardian", when: "Você está protegendo carry frágil (Lulu, Karma, Yuumi)." },
    { runeId: "shieldBash", when: "Você tem shield no kit (Sett W, Pantheon W, Tahm Kench W)." },
    { runeId: "secondWind", when: "Matchup de poke ranged (Teemo, Vayne, Quinn no top)." },
    { runeId: "unflinching", when: "Time inimigo tem 3+ fontes de CC duro (slow, stun)." },
  ],
  Inspiration: [
    { runeId: "biscuit", when: "Matchup de poke onde você precisa segurar mana e HP." },
    { runeId: "magicalFootwear", when: "Lane segura — 350g economizados valem mais que 10 min de boots." },
    { runeId: "cosmicInsight", when: "Você quer reduzir CD de Flash/Teleport para mais plays." },
  ],
};

function pickSituational(primary, secondary) {
  // Pega 4 runas: 2 da árvore principal (não keystone) + 2 da secundária.
  const out = [];
  const pri = RUNE_HINTS[primary] ?? [];
  const sec = RUNE_HINTS[secondary] ?? [];
  for (let i = 0; i < 2 && i < pri.length; i++) out.push(pri[i]);
  for (let i = 0; i < 2 && i < sec.length; i++) out.push(sec[i]);
  return out.map((entry, idx) => ({ runeId: entry.runeId, when: entry.when, priority: idx }));
}

let count = 0;
for (const arr of [j.solo, j.bot]) {
  for (const g of arr) {
    const r = g.runes;
    if (Array.isArray(r.situational) && r.situational.length > 0) continue;
    // Filtra runas situacionais que conflitam com runas já escolhidas (keystone etc.).
    const chosenIds = new Set([...(r.primary ?? []), ...(r.secondary ?? [])]);
    const candidates = pickSituational(r.primaryTree, r.secondaryTree).filter(
      (s) => !chosenIds.has(s.runeId),
    );
    r.situational = candidates.slice(0, 4).map((s, idx) => ({ ...s, priority: idx }));
    count++;
  }
}

fs.writeFileSync(FILE, JSON.stringify(j, null, 2));
console.log(`Updated runes.situational on ${count} guides.`);
