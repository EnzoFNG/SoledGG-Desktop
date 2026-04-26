/**
 * Catálogo central usado pelos mocks: itens, runas, spells e campeões com URLs reais.
 *
 * Itens / spells / campeões: Data Dragon (Riot oficial)
 *   https://ddragon.leagueoflegends.com/cdn/<patch>/img/...
 * Runas: Community Dragon (Riot oficial mirror, com PNGs prontos)
 *   https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perk-images/styles/...
 */

export const DDRAGON_PATCH = "14.21.1";

const DDRAGON_ITEM = (id: string) =>
  `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_PATCH}/img/item/${id}.png`;

const DDRAGON_SPELL = (id: string) =>
  `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_PATCH}/img/spell/${id}.png`;

const DDRAGON_CHAMP = (id: string) =>
  `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_PATCH}/img/champion/${id}.png`;

const CDRAGON_PERK = (path: string) =>
  `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perk-images/${path}`;

export interface CatalogItem {
  id: string;
  name: string;
  iconUrl: string;
}

export interface CatalogRune {
  id: string;
  name: string;
  tree: string;
  iconUrl: string;
}

export interface CatalogSummoner {
  id: string;
  name: string;
  iconUrl: string;
}

export interface CatalogChampion {
  id: string;
  riotKey: string;
  name: string;
  primaryRole: string;
  iconUrl: string;
}

// ---------------------------------------------------------------------
// Items (Data Dragon numeric IDs)
// ---------------------------------------------------------------------
const I = (id: string, name: string): CatalogItem => ({ id, name, iconUrl: DDRAGON_ITEM(id) });

export const ITEMS: Record<string, CatalogItem> = {
  // Starters
  doransRing: I("1056", "Doran's Ring"),
  doransBlade: I("1055", "Doran's Blade"),
  doransShield: I("1054", "Doran's Shield"),
  relicShield: I("3858", "Relic Shield"),
  spellthiefs: I("3862", "Spellthief's Edge"),
  hailblade: I("1035", "Hailblade"),
  emberknife: I("1039", "Emberknife"),

  // Mythics / core AP
  ludens: I("6655", "Luden's Companion"),
  shadowflame: I("4645", "Shadowflame"),
  rabadon: I("3089", "Rabadon's Deathcap"),
  voidStaff: I("3135", "Void Staff"),
  zhonyas: I("3157", "Zhonya's Hourglass"),
  rylais: I("3116", "Rylai's Crystal Scepter"),
  liandrys: I("6653", "Liandry's Anguish"),
  banshee: I("3102", "Banshee's Veil"),
  morellos: I("3165", "Morellonomicon"),
  cosmicDrive: I("4629", "Cosmic Drive"),
  rocketbelt: I("3152", "Hextech Rocketbelt"),

  // AD / bruiser / fighter
  stridebreaker: I("3748", "Stridebreaker"),
  triforce: I("3078", "Trinity Force"),
  blackCleaver: I("3071", "Black Cleaver"),
  sundered: I("6632", "Sundered Sky"),
  goredrinker: I("6630", "Goredrinker"),
  sterak: I("3053", "Sterak's Gage"),
  deathDance: I("6333", "Death's Dance"),
  ravenousHydra: I("6630", "Ravenous Hydra"),
  titanicHydra: I("3748", "Titanic Hydra"),

  // ADC
  kraken: I("6672", "Kraken Slayer"),
  galeforce: I("6671", "Galeforce"),
  collector: I("6676", "The Collector"),
  ldr: I("3033", "Lord Dominik's Regards"),
  bloodthirster: I("3072", "Bloodthirster"),
  infinityEdge: I("3031", "Infinity Edge"),
  rapidFirecannon: I("3094", "Rapid Firecannon"),
  runaans: I("3085", "Runaan's Hurricane"),
  phantomDancer: I("3046", "Phantom Dancer"),
  guardianAngel: I("3026", "Guardian Angel"),
  mortal: I("3033", "Mortal Reminder"),

  // Assassin
  duskblade: I("6691", "Duskblade of Draktharr"),
  youmuus: I("3142", "Youmuu's Ghostblade"),
  edgeOfNight: I("3814", "Edge of Night"),
  serylda: I("6694", "Serylda's Grudge"),
  axiom: I("6696", "Axiom Arc"),

  // Jungle / bruiser
  goredrinker2: I("6630", "Goredrinker"),
  divineSunderer: I("6632", "Sundered Sky"),
  eclipse: I("6692", "Eclipse"),

  // Tank / support
  sunfire: I("3068", "Sunfire Aegis"),
  jaksho: I("3190", "Jak'Sho, The Protean"),
  thornmail: I("3075", "Thornmail"),
  randuins: I("3143", "Randuin's Omen"),
  forceOfNature: I("4401", "Force of Nature"),
  kaenic: I("4403", "Kaenic Rookern"),
  knightsVow: I("3109", "Knight's Vow"),
  redemption: I("3107", "Redemption"),
  ardentCenser: I("3504", "Ardent Censer"),
  mikaels: I("3222", "Mikael's Blessing"),
  locket: I("3190", "Locket of the Iron Solari"),
  zekes: I("3050", "Zeke's Convergence"),
  shurelyas: I("2065", "Shurelya's Battlesong"),
  imperialMandate: I("4005", "Imperial Mandate"),

  // Boots
  bootsLucidity: I("3158", "Ionian Boots of Lucidity"),
  bootsSorc: I("3020", "Sorcerer's Shoes"),
  bootsSwiftness: I("3009", "Boots of Swiftness"),
  bootsBerserker: I("3006", "Berserker's Greaves"),
  bootsMercury: I("3111", "Mercury's Treads"),
  bootsPlated: I("3047", "Plated Steelcaps"),
  bootsMobility: I("3117", "Boots of Mobility"),
};

// ---------------------------------------------------------------------
// Summoner spells
// ---------------------------------------------------------------------
const S = (id: string, name: string): CatalogSummoner => ({
  id,
  name,
  iconUrl: DDRAGON_SPELL(id),
});

export const SPELLS: Record<string, CatalogSummoner> = {
  flash: S("SummonerFlash", "Flash"),
  ignite: S("SummonerDot", "Ignite"),
  teleport: S("SummonerTeleport", "Teleport"),
  ghost: S("SummonerHaste", "Ghost"),
  exhaust: S("SummonerExhaust", "Exhaust"),
  heal: S("SummonerHeal", "Heal"),
  barrier: S("SummonerBarrier", "Barrier"),
  cleanse: S("SummonerBoost", "Cleanse"),
  smite: S("SummonerSmite", "Smite"),
};

// ---------------------------------------------------------------------
// Runes (Community Dragon paths)
// ---------------------------------------------------------------------
const R = (id: string, name: string, tree: string, path: string): CatalogRune => ({
  id,
  name,
  tree,
  iconUrl: CDRAGON_PERK(path),
});

export const RUNES: Record<string, CatalogRune> = {
  // Precision
  pressTheAttack: R("8005", "Press the Attack", "Precision", "styles/precision/presstheattack/presstheattack.png"),
  lethalTempo: R("8008", "Lethal Tempo", "Precision", "styles/precision/lethaltempo/lethaltempotemp.png"),
  fleetFootwork: R("8021", "Fleet Footwork", "Precision", "styles/precision/fleetfootwork/fleetfootwork.png"),
  conqueror: R("8010", "Conqueror", "Precision", "styles/precision/conqueror/conqueror.png"),
  presenceOfMind: R("8009", "Presence of Mind", "Precision", "styles/precision/presenceofmind/presenceofmind.png"),
  triumph: R("9111", "Triumph", "Precision", "styles/precision/triumph.png"),
  legendAlacrity: R("9104", "Legend: Alacrity", "Precision", "styles/precision/legendalacrity/legendalacrity.png"),
  legendBloodline: R("9103", "Legend: Bloodline", "Precision", "styles/precision/legendbloodline/legendbloodline.png"),
  coupDeGrace: R("8014", "Coup de Grace", "Precision", "styles/precision/coupdegrace/coupdegrace.png"),
  cutdown: R("8017", "Cut Down", "Precision", "styles/precision/cutdown/cutdown.png"),
  lastStand: R("8299", "Last Stand", "Precision", "styles/precision/laststand/laststand.png"),

  // Domination
  electrocute: R("8112", "Electrocute", "Domination", "styles/domination/electrocute/electrocute.png"),
  hailOfBlades: R("9923", "Hail of Blades", "Domination", "styles/domination/hailofblades/hailofblades.png"),
  darkHarvest: R("8128", "Dark Harvest", "Domination", "styles/domination/darkharvest/darkharvest.png"),
  tasteOfBlood: R("8139", "Taste of Blood", "Domination", "styles/domination/tasteofblood/greenterror_tasteofblood.png"),
  suddenImpact: R("8143", "Sudden Impact", "Domination", "styles/domination/suddenimpact/suddenimpact.png"),
  eyeballCollection: R("8138", "Eyeball Collection", "Domination", "styles/domination/eyeballcollection/eyeballcollection.png"),
  treasureHunter: R("8135", "Treasure Hunter", "Domination", "styles/domination/treasurehunter/treasurehunter.png"),
  ultimateHunter: R("8106", "Ultimate Hunter", "Domination", "styles/domination/ultimatehunter/ultimatehunter.png"),
  relentlessHunter: R("8105", "Relentless Hunter", "Domination", "styles/domination/relentlesshunter/relentlesshunter.png"),

  // Sorcery
  summonAery: R("8214", "Summon Aery", "Sorcery", "styles/sorcery/summonaery/summonaery.png"),
  arcaneComet: R("8229", "Arcane Comet", "Sorcery", "styles/sorcery/arcanecomet/arcanecomet.png"),
  phaseRush: R("8230", "Phase Rush", "Sorcery", "styles/sorcery/phaserush/phaserush.png"),
  manaflowBand: R("8226", "Manaflow Band", "Sorcery", "styles/sorcery/manaflowband/manaflowband.png"),
  transcendence: R("8210", "Transcendence", "Sorcery", "styles/sorcery/transcendence/transcendence.png"),
  absoluteFocus: R("8233", "Absolute Focus", "Sorcery", "styles/sorcery/absolutefocus/absolutefocus.png"),
  scorch: R("8237", "Scorch", "Sorcery", "styles/sorcery/scorch/scorch.png"),
  gatheringStorm: R("8236", "Gathering Storm", "Sorcery", "styles/sorcery/gatheringstorm/gatheringstorm.png"),

  // Resolve
  graspOfTheUndying: R("8437", "Grasp of the Undying", "Resolve", "styles/resolve/graspoftheundying/graspoftheundying.png"),
  aftershock: R("8439", "Aftershock", "Resolve", "styles/resolve/veteranaftershock/veteranaftershock.png"),
  guardian: R("8465", "Guardian", "Resolve", "styles/resolve/guardian/guardian.png"),
  demolish: R("8446", "Demolish", "Resolve", "styles/resolve/demolish/demolish.png"),
  shieldBash: R("8473", "Shield Bash", "Resolve", "styles/resolve/shieldbash/shieldbash.png"),
  conditioning: R("8429", "Conditioning", "Resolve", "styles/resolve/conditioning/conditioning.png"),
  secondWind: R("8444", "Second Wind", "Resolve", "styles/resolve/secondwind/secondwind.png"),
  overgrowth: R("8451", "Overgrowth", "Resolve", "styles/resolve/overgrowth/overgrowth.png"),
  unflinching: R("8242", "Unflinching", "Resolve", "styles/resolve/unflinching/unflinching.png"),

  // Inspiration
  glacialAugment: R("8351", "Glacial Augment", "Inspiration", "styles/inspiration/glacialaugment/glacialaugment.png"),
  firstStrike: R("8369", "First Strike", "Inspiration", "styles/inspiration/firststrike/firststrike.png"),
  magicalFootwear: R("8304", "Magical Footwear", "Inspiration", "styles/inspiration/magicalfootwear/magicalfootwear.png"),
  biscuit: R("8345", "Biscuit Delivery", "Inspiration", "styles/inspiration/biscuitdelivery/biscuitdelivery.png"),
  cosmicInsight: R("8347", "Cosmic Insight", "Inspiration", "styles/inspiration/cosmicinsight/cosmicinsight.png"),
};

// ---------------------------------------------------------------------
// Full rune trees (used to render every slot like Blitz, with selected
// vs unselected styling). Each tree has 4 slots: keystone + 3 minor rows.
// IDs match Data Dragon perk ids.
// ---------------------------------------------------------------------

export interface RuneTreeDef {
  id: number;
  key: string;
  name: string;
  iconUrl: string;
  slots: CatalogRune[][]; // [keystoneRow, row1, row2, row3]
}

const TREE_ICON = (path: string) =>
  `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perk-images/styles/${path}`;

export const RUNE_TREES: RuneTreeDef[] = [
  {
    id: 8000,
    key: "Precision",
    name: "Precision",
    iconUrl: TREE_ICON("7201_precision.png"),
    slots: [
      [RUNES.pressTheAttack, RUNES.lethalTempo, RUNES.fleetFootwork, RUNES.conqueror],
      [RUNES.presenceOfMind, R("9101", "Overheal", "Precision", "styles/precision/overheal.png"), RUNES.triumph],
      [RUNES.legendAlacrity, RUNES.legendBloodline, R("9105", "Legend: Tenacity", "Precision", "styles/precision/legendtenacity/legendtenacity.png")],
      [RUNES.coupDeGrace, RUNES.cutdown, RUNES.lastStand],
    ],
  },
  {
    id: 8100,
    key: "Domination",
    name: "Domination",
    iconUrl: TREE_ICON("7200_domination.png"),
    slots: [
      [RUNES.electrocute, RUNES.darkHarvest, RUNES.hailOfBlades],
      [
        RUNES.tasteOfBlood,
        RUNES.suddenImpact,
        R("8136", "Cheap Shot", "Domination", "styles/domination/cheapshot/cheapshot.png"),
      ],
      [
        R("8120", "Zombie Ward", "Domination", "styles/domination/zombieward/zombieward.png"),
        RUNES.eyeballCollection,
        R("8137", "Ghost Poro", "Domination", "styles/domination/ghostporo/ghostporo.png"),
      ],
      [RUNES.treasureHunter, RUNES.relentlessHunter, RUNES.ultimateHunter],
    ],
  },
  {
    id: 8200,
    key: "Sorcery",
    name: "Sorcery",
    iconUrl: TREE_ICON("7202_sorcery.png"),
    slots: [
      [RUNES.summonAery, RUNES.arcaneComet, RUNES.phaseRush],
      [
        RUNES.manaflowBand,
        R("8275", "Nimbus Cloak", "Sorcery", "styles/sorcery/nimbuscloak/6361.png"),
        R("8232", "Nullifying Orb", "Sorcery", "styles/sorcery/nullifyingorb/pokeshield.png"),
      ],
      [
        RUNES.transcendence,
        R("8224", "Celerity", "Sorcery", "styles/sorcery/celerity/celerityicon.png"),
        RUNES.absoluteFocus,
      ],
      [RUNES.scorch, R("8234", "Waterwalking", "Sorcery", "styles/sorcery/waterwalking/waterwalking.png"), RUNES.gatheringStorm],
    ],
  },
  {
    id: 8400,
    key: "Resolve",
    name: "Resolve",
    iconUrl: TREE_ICON("7204_resolve.png"),
    slots: [
      [RUNES.graspOfTheUndying, RUNES.aftershock, RUNES.guardian],
      [RUNES.demolish, RUNES.shieldBash, R("8463", "Font of Life", "Resolve", "styles/resolve/fontoflife/fontoflife.png")],
      [
        RUNES.conditioning,
        RUNES.secondWind,
        R("8401", "Bone Plating", "Resolve", "styles/resolve/boneplating/boneplating.png"),
      ],
      [RUNES.overgrowth, R("8453", "Revitalize", "Resolve", "styles/resolve/revitalize/revitalize.png"), RUNES.unflinching],
    ],
  },
  {
    id: 8300,
    key: "Inspiration",
    name: "Inspiration",
    iconUrl: TREE_ICON("7203_whimsy.png"),
    slots: [
      [RUNES.glacialAugment, RUNES.firstStrike, R("8360", "Unsealed Spellbook", "Inspiration", "styles/inspiration/unsealedspellbook/unsealedspellbook.png")],
      [
        R("8306", "Hextech Flashtraption", "Inspiration", "styles/inspiration/hextechflashtraption/hextechflashtraption.png"),
        RUNES.magicalFootwear,
        R("8316", "Perfect Timing", "Inspiration", "styles/inspiration/perfecttiming/perfecttiming.png"),
      ],
      [
        R("8313", "Triple Tonic", "Inspiration", "styles/inspiration/tripletonic/tripletonic.png"),
        R("8321", "Future's Market", "Inspiration", "styles/inspiration/futuresmarket/futuresmarket.png"),
        R("8352", "Time Warp Tonic", "Inspiration", "styles/inspiration/timewarptonic/timewarptonic.png"),
      ],
      [
        RUNES.biscuit,
        RUNES.cosmicInsight,
        R("8410", "Approach Velocity", "Inspiration", "styles/inspiration/approachvelocity/approachvelocity.png"),
      ],
    ],
  },
];

export const RUNE_TREES_MAP: Record<string, RuneTreeDef> = Object.fromEntries(
  RUNE_TREES.map((t) => [t.key, t]),
);

// Shards (offense / flex / defense) for the 3 small slot rows below the trees.
export interface ShardSlotDef {
  id: string;
  label: string;
  iconUrl: string;
}
const SHARD = (id: string, label: string, file: string): ShardSlotDef => ({
  id,
  label,
  iconUrl: `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perk-images/statmods/${file}`,
});

export const SHARD_ROWS: ShardSlotDef[][] = [
  [
    SHARD("AdaptiveForce", "Adaptive Force", "statmodsadaptiveforceicon.png"),
    SHARD("AttackSpeed", "Attack Speed", "statmodsattackspeedicon.png"),
    SHARD("CDR", "Ability Haste", "statmodscdrscalingicon.png"),
  ],
  [
    SHARD("AdaptiveForce2", "Adaptive Force", "statmodsadaptiveforceicon.png"),
    SHARD("MoveSpeed", "Move Speed", "statmodsmovementspeedicon.png"),
    SHARD("HealthScaling", "Health (Scaling)", "statmodshealthscalingicon.png"),
  ],
  [
    SHARD("HealthFlat", "Health", "statmodshealthplusicon.png"),
    SHARD("Tenacity", "Tenacity & Slow Resist", "statmodstenacityicon.png"),
    SHARD("HealthScaling2", "Health (Scaling)", "statmodshealthscalingicon.png"),
  ],
];

// ---------------------------------------------------------------------
// Champions
// ---------------------------------------------------------------------
const C = (
  riotKey: string,
  name: string,
  primaryRole: string,
): CatalogChampion => ({
  id: `c-${riotKey.toLowerCase()}`,
  riotKey,
  name,
  primaryRole,
  iconUrl: DDRAGON_CHAMP(riotKey),
});

export const CHAMPIONS_MAP: Record<string, CatalogChampion> = {
  // Top
  Darius: C("Darius", "Darius", "Top"),
  Garen: C("Garen", "Garen", "Top"),
  Sett: C("Sett", "Sett", "Top"),
  Mordekaiser: C("Mordekaiser", "Mordekaiser", "Top"),
  Camille: C("Camille", "Camille", "Top"),
  Fiora: C("Fiora", "Fiora", "Top"),

  // Jungle
  LeeSin: C("LeeSin", "Lee Sin", "Jungle"),
  Graves: C("Graves", "Graves", "Jungle"),
  Viego: C("Viego", "Viego", "Jungle"),
  Khazix: C("Khazix", "Kha'Zix", "Jungle"),
  Warwick: C("Warwick", "Warwick", "Jungle"),
  MasterYi: C("MasterYi", "Master Yi", "Jungle"),

  // Mid
  Ahri: C("Ahri", "Ahri", "Mid"),
  Zed: C("Zed", "Zed", "Mid"),
  Syndra: C("Syndra", "Syndra", "Mid"),
  Yasuo: C("Yasuo", "Yasuo", "Mid"),
  Orianna: C("Orianna", "Orianna", "Mid"),
  Akali: C("Akali", "Akali", "Mid"),

  // Bot
  Jinx: C("Jinx", "Jinx", "Adc"),
  Caitlyn: C("Caitlyn", "Caitlyn", "Adc"),
  Kaisa: C("Kaisa", "Kai'Sa", "Adc"),
  Ezreal: C("Ezreal", "Ezreal", "Adc"),
  Aphelios: C("Aphelios", "Aphelios", "Adc"),
  Draven: C("Draven", "Draven", "Adc"),

  // Support
  Lulu: C("Lulu", "Lulu", "Support"),
  Leona: C("Leona", "Leona", "Support"),
  Nami: C("Nami", "Nami", "Support"),
  Thresh: C("Thresh", "Thresh", "Support"),
  Braum: C("Braum", "Braum", "Support"),
  Pyke: C("Pyke", "Pyke", "Support"),
};

export const ALL_CHAMPIONS: CatalogChampion[] = Object.values(CHAMPIONS_MAP);
