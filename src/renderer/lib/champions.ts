// Champion data inspired by Data Dragon
const DDRAGON_VERSION = "14.8.1";
const DDRAGON_BASE = `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}`;

export type RoleId = "top" | "jungle" | "mid" | "adc" | "support";

export interface Champion {
  id: string;
  name: string;
  roles: RoleId[];
}

export const getChampionIconUrl = (championId: string) =>
  `${DDRAGON_BASE}/img/champion/${championId}.png`;

export const ROLES: { id: RoleId; name: string }[] = [
  { id: "top", name: "Top" },
  { id: "jungle", name: "Jungle" },
  { id: "mid", name: "Mid" },
  { id: "adc", name: "ADC" },
  { id: "support", name: "Support" },
];

export const ROLE_ICON_URLS: Record<RoleId, string> = {
  top: "https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-clash/global/default/assets/images/position-selector/positions/icon-position-top.png",
  jungle:
    "https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-clash/global/default/assets/images/position-selector/positions/icon-position-jungle.png",
  mid: "https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-clash/global/default/assets/images/position-selector/positions/icon-position-middle.png",
  adc: "https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-clash/global/default/assets/images/position-selector/positions/icon-position-bottom.png",
  support:
    "https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-clash/global/default/assets/images/position-selector/positions/icon-position-utility.png",
};

export const CHAMPIONS: Champion[] = [
  { id: "Aatrox", name: "Aatrox", roles: ["top"] },
  { id: "Ahri", name: "Ahri", roles: ["mid"] },
  { id: "Akali", name: "Akali", roles: ["mid", "top"] },
  { id: "Akshan", name: "Akshan", roles: ["mid", "top"] },
  { id: "Alistar", name: "Alistar", roles: ["support"] },
  { id: "Amumu", name: "Amumu", roles: ["jungle", "support"] },
  { id: "Anivia", name: "Anivia", roles: ["mid"] },
  { id: "Annie", name: "Annie", roles: ["mid", "support"] },
  { id: "Aphelios", name: "Aphelios", roles: ["adc"] },
  { id: "Ashe", name: "Ashe", roles: ["adc", "support"] },
  { id: "AurelionSol", name: "Aurelion Sol", roles: ["mid"] },
  { id: "Azir", name: "Azir", roles: ["mid"] },
  { id: "Bard", name: "Bard", roles: ["support"] },
  { id: "Blitzcrank", name: "Blitzcrank", roles: ["support"] },
  { id: "Brand", name: "Brand", roles: ["support", "mid"] },
  { id: "Braum", name: "Braum", roles: ["support"] },
  { id: "Caitlyn", name: "Caitlyn", roles: ["adc"] },
  { id: "Camille", name: "Camille", roles: ["top"] },
  { id: "Cassiopeia", name: "Cassiopeia", roles: ["mid"] },
  { id: "Darius", name: "Darius", roles: ["top"] },
  { id: "Diana", name: "Diana", roles: ["jungle", "mid"] },
  { id: "Draven", name: "Draven", roles: ["adc"] },
  { id: "Ekko", name: "Ekko", roles: ["jungle", "mid"] },
  { id: "Ezreal", name: "Ezreal", roles: ["adc"] },
  { id: "Fiora", name: "Fiora", roles: ["top"] },
  { id: "Fizz", name: "Fizz", roles: ["mid"] },
  { id: "Galio", name: "Galio", roles: ["mid", "support"] },
  { id: "Gangplank", name: "Gangplank", roles: ["top", "mid"] },
  { id: "Garen", name: "Garen", roles: ["top"] },
  { id: "Heimerdinger", name: "Heimerdinger", roles: ["mid", "top"] },
  { id: "Irelia", name: "Irelia", roles: ["top", "mid"] },
  { id: "Janna", name: "Janna", roles: ["support"] },
  { id: "Jayce", name: "Jayce", roles: ["top", "mid"] },
  { id: "Jhin", name: "Jhin", roles: ["adc"] },
  { id: "Jinx", name: "Jinx", roles: ["adc"] },
  { id: "Kaisa", name: "Kai'Sa", roles: ["adc"] },
  { id: "Karma", name: "Karma", roles: ["support", "mid"] },
  { id: "Kassadin", name: "Kassadin", roles: ["mid"] },
  { id: "Katarina", name: "Katarina", roles: ["mid"] },
  { id: "KogMaw", name: "Kog'Maw", roles: ["adc"] },
  { id: "Leblanc", name: "LeBlanc", roles: ["mid"] },
  { id: "LeeSin", name: "Lee Sin", roles: ["jungle"] },
  { id: "Leona", name: "Leona", roles: ["support"] },
  { id: "Lucian", name: "Lucian", roles: ["adc", "mid"] },
  { id: "Lulu", name: "Lulu", roles: ["support"] },
  { id: "Lux", name: "Lux", roles: ["support", "mid"] },
  { id: "Malphite", name: "Malphite", roles: ["top", "support"] },
  { id: "Maokai", name: "Maokai", roles: ["support", "jungle"] },
  { id: "MissFortune", name: "Miss Fortune", roles: ["adc"] },
  { id: "Morgana", name: "Morgana", roles: ["support", "mid"] },
  { id: "Nami", name: "Nami", roles: ["support"] },
  { id: "Nautilus", name: "Nautilus", roles: ["support"] },
  { id: "Orianna", name: "Orianna", roles: ["mid"] },
  { id: "Pantheon", name: "Pantheon", roles: ["support", "mid", "top"] },
  { id: "Pyke", name: "Pyke", roles: ["support"] },
  { id: "Rakan", name: "Rakan", roles: ["support"] },
  { id: "Renekton", name: "Renekton", roles: ["top"] },
  { id: "Riven", name: "Riven", roles: ["top"] },
  { id: "Samira", name: "Samira", roles: ["adc"] },
  { id: "Senna", name: "Senna", roles: ["support", "adc"] },
  { id: "Seraphine", name: "Seraphine", roles: ["support", "mid"] },
  { id: "Sett", name: "Sett", roles: ["top", "support"] },
  { id: "Sivir", name: "Sivir", roles: ["adc"] },
  { id: "Soraka", name: "Soraka", roles: ["support"] },
  { id: "Swain", name: "Swain", roles: ["support", "mid"] },
  { id: "Sylas", name: "Sylas", roles: ["mid", "top"] },
  { id: "Syndra", name: "Syndra", roles: ["mid"] },
  { id: "Thresh", name: "Thresh", roles: ["support"] },
  { id: "Tristana", name: "Tristana", roles: ["adc", "mid"] },
  { id: "Twitch", name: "Twitch", roles: ["adc"] },
  { id: "Varus", name: "Varus", roles: ["adc"] },
  { id: "Vayne", name: "Vayne", roles: ["adc", "top"] },
  { id: "Vi", name: "Vi", roles: ["jungle"] },
  { id: "Viktor", name: "Viktor", roles: ["mid"] },
  { id: "Xayah", name: "Xayah", roles: ["adc"] },
  { id: "Xerath", name: "Xerath", roles: ["support", "mid"] },
  { id: "Yasuo", name: "Yasuo", roles: ["mid", "top"] },
  { id: "Yone", name: "Yone", roles: ["mid", "top"] },
  { id: "Yuumi", name: "Yuumi", roles: ["support"] },
  { id: "Zed", name: "Zed", roles: ["mid"] },
  { id: "Zeri", name: "Zeri", roles: ["adc"] },
  { id: "Ziggs", name: "Ziggs", roles: ["mid", "adc"] },
  { id: "Zyra", name: "Zyra", roles: ["support"] },
];

export const getChampionById = (id: string) => CHAMPIONS.find((c) => c.id === id);

export const getChampionsByRole = (role: RoleId) =>
  CHAMPIONS.filter((c) => c.roles.includes(role));

export const searchChampions = (query: string, role?: RoleId) => {
  let list = CHAMPIONS;
  if (role) list = list.filter((c) => c.roles.includes(role));
  if (query) {
    const q = query.toLowerCase();
    list = list.filter((c) => c.name.toLowerCase().includes(q));
  }
  return list;
};

export type PhaseId = "early" | "mid" | "late" | "teamfight";

export const PHASE_CONFIG: Record<
  PhaseId,
  { id: PhaseId; label: string; short: string; order: number; color: string }
> = {
  early: { id: "early", label: "Early Game", short: "Early", order: 1, color: "#22c55e" },
  mid: { id: "mid", label: "Mid Game", short: "Mid", order: 2, color: "#f59e0b" },
  late: { id: "late", label: "Late Game", short: "Late", order: 3, color: "#a855f7" },
  teamfight: {
    id: "teamfight",
    label: "Team Fight",
    short: "Team Fight",
    order: 4,
    color: "#e5062f",
  },
};

export type StatusId =
  | "draft"
  | "pending_review"
  | "approved"
  | "outdated"
  | "deprecated";

export const STATUS_CONFIG: Record<
  StatusId,
  { id: StatusId; label: string; color: string; bg: string }
> = {
  draft: { id: "draft", label: "Rascunho", color: "#a3a3a3", bg: "#262626" },
  pending_review: {
    id: "pending_review",
    label: "Em revisão",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
  },
  approved: {
    id: "approved",
    label: "Aprovado",
    color: "#22c55e",
    bg: "rgba(34,197,94,0.12)",
  },
  outdated: {
    id: "outdated",
    label: "Desatualizado",
    color: "#f97316",
    bg: "rgba(249,115,22,0.12)",
  },
  deprecated: {
    id: "deprecated",
    label: "Obsoleto",
    color: "#ef4444",
    bg: "rgba(239,68,68,0.12)",
  },
};
