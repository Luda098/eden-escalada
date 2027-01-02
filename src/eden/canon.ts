export const RANKS = ["F", "E", "D", "C", "B", "A", "S", "SS", "SSS"] as const;
export type Rank = (typeof RANKS)[number];

/** Exposure required before the next letter can yield. Not a book formula. */
const EXPOSURE_FOR_NEXT: Partial<Record<Rank, number>> = {
  F: 4,
  E: 8,
  D: 14,
  C: 22,
  B: 32,
  A: 44,
  S: 60,
};

export type PatronMotive = "status" | "entretenimento" | "aposta" | "fim";

export type Attention = "nenhuma" | "observada" | "dialogo" | "patrocinio";

export type GuildStanding = "nenhuma" | "membro" | "nacao";

export interface Attributes {
  forca: number;
  agilidade: number;
  vigor: number;
  mente: number;
  presenca: number;
  mana: number;
}

export const ATTR_KEYS = ["forca", "agilidade", "vigor", "mente", "presenca", "mana"] as const;
export type AttrKey = (typeof ATTR_KEYS)[number];

export type GearSlot =
  | "arma"
  | "elmo"
  | "peito"
  | "braco"
  | "calca"
  | "bota"
  | "capa"
  | "vestimenta"
  | "anel"
  | "acessorio"
  | "utensilio";

export interface Equipment {
  arma: string | null;
  elmo: string | null;
  peito: string | null;
  braco: string | null;
  calca: string | null;
  bota: string | null;
  capa: string | null;
  vestimenta: string | null;
  anel: string | null;
  acessorio: string | null;
  utensilio: string | null;
}

export interface CraftedItem {
  id: string;
  name: string;
  slot: GearSlot;
  atk: number;
  def: number;
  attrKey: AttrKey | null;
  attrBonus: number;
}

/** A forge order waiting on materials. Expires after dueDay. */
export interface Commission {
  id: string;
  name: string;
  slot: GearSlot;
  atk: number;
  def: number;
  attrKey: AttrKey | null;
  attrBonus: number;
  materials: { id: string; count: number }[];
  createdDay: number;
  dueDay: number;
}

export const ATTR_INFO: { key: AttrKey; label: string; does: string }[] = [
  { key: "forca", label: "Força", does: "Entra no ataque, com retorno menor depois que passa de alto." },
  { key: "agilidade", label: "Agilidade", does: "Quem age primeiro. Não vira esquiva infinita." },
  { key: "vigor", label: "Vigor", does: "Vida, defesa e o fôlego do dia. Quanto maior o vigor, maior o tanque e mais volta em cada descanso." },
  { key: "mente", label: "Mente", does: "Leitura do turno. A habilidade inata nasce daqui, não um segundo ataque grátis." },
  { key: "presenca", label: "Presença", does: "Opinião inicial e um desconto pequeno na loja. Teto de 10% com o resto." },
  { key: "mana", label: "Mana", does: "Barreira e ataque mágico. Sem ponto, a defesa mágica não sobe." },
];

export interface FloorRun {
  bosque: boolean;
  montanha: boolean;
  floresta: boolean;
  rei: boolean;
}

export interface Vitals {
  hp: number;
  mana: number;
}

export const EMPTY_RUN: FloorRun = { bosque: false, montanha: false, floresta: false, rei: false };

export interface Relic {
  id: string;
  name: string;
  note: string;
  fromFloor: number;
  holder: string;
}

export interface LogEntry {
  id: string;
  floor: number;
  text: string;
}

export interface NpcSheet {
  id: string;
  name: string;
  place: string;
  placeName: string;
  personality: string;
  mood: string;
  wealth: "quebrado" | "apertado" | "estável" | "folgado" | "rico";
  className: string;
  awakened: boolean;
  rank: Rank | null;
  patron: string | null;
  guild: string | null;
  relation: number;
  opinion: number;
  trait: string;
  hook: string;
}

export interface MissionSheet {
  id: string;
  kind: "coleta" | "caca" | "reconhecimento";
  cadence: "diaria" | "aleatoria" | "especial";
  title: string;
  description: string;
  objective: string;
  reward: number;
  targetId?: string;
  targetName?: string;
  targetCount?: number;
  reconId?: string;
}

export interface Climber {
  name: string;
  gate: string;
  awakenedAt: 12 | 14;
  anomaly: boolean;
  className: string;
  rank: Rank;
  level: number;
  xp: number;
  patronus: number;
  ouro: number;
  fragmentos: number;
  reputacao: number;
  potions: number;
  attrs: Attributes;
  farmCounts: Record<string, number>;
  skillIds: string[];
  inventory: Record<string, number>;
  equipped: string | null;
  npcs: NpcSheet[];
  boardDay: string;
  missions: MissionSheet[];
  activeMissionId: string | null;
  missionProgress: number;
  doneMissionIds: string[];
  floor: number;
  exposure: number;
  adversitySinceRank: boolean;
  guild: GuildStanding;
  attention: Attention;
  patrons: PatronMotive[];
  patronId: string | null;
  energy: number;
  maxEnergy: number;
  day: number;
  /** Hour of the climber's day, 0–23. Dawn is 6, night is 18. */
  hour: number;
  mealsLeft: number;
  drinksLeft: number;
  talked: string[];
  deeds: number;
  restedWorks: number;
  where: string | null;
  skillPoints: number;
  equipment: Equipment;
  crafted: Record<string, CraftedItem>;
  commission: Commission | null;
  run: FloorRun;
  vitals: Vitals | null;
  /** Negative statuses. Empty until a creature imposes one. */
  ailments?: string[];
  /** Temporary attribute pills. Cleared by sleep. */
  tempAttrs?: Partial<Attributes>;
  /** Bumps when the climber sleeps or rests, so the map stall changes stock. */
  stallRoll?: number;
  stallSeed?: number;
  stallLeft?: Record<string, number> | null;
  /** Mob types that already paid the one-time patrono. Repeats give no patrono. */
  knownFoes?: string[];
  /** Guild missions already paid today. Resets on sleep. */
  missionPays?: number;
  strain: number;
  integrity: number;
  relics: Relic[];
  log: LogEntry[];
  cycles: number;
  contacts: string[];
  flags: string[];
}

export interface Draft {
  name: string;
  gate: string;
  anomaly: boolean;
  className: string;
  lineage: boolean;
  mana: "curta" | "longa";
  adversity: boolean;
}

export const EMPTY_DRAFT: Draft = {
  name: "",
  gate: "",
  anomaly: false,
  className: "",
  lineage: false,
  mana: "curta",
  adversity: false,
};

export interface Band {
  id: string;
  from: number;
  to: number;
  name: string;
  line: string;
}

export const BANDS: Band[] = [
  {
    id: "tutorial",
    from: 1,
    to: 10,
    name: "Tutorial",
    line: "A Torre ensina o corpo a existir aqui.",
  },
  {
    id: "reinos",
    from: 11,
    to: 20,
    name: "Reinos",
    line: "Territórios com lei, corte e fronteira.",
  },
  {
    id: "extintos",
    from: 21,
    to: 30,
    name: "Mundos extintos",
    line: "O que acabou ainda ocupa o chão.",
  },
  {
    id: "simulacao",
    from: 31,
    to: 40,
    name: "Simulação das Constelações",
    line: "Elas ensaiam você antes de falar de verdade.",
  },
  {
    id: "corpo",
    from: 41,
    to: 49,
    name: "Reconstrução final do corpo",
    line: "O que subiu não é mais o que entrou.",
  },
  {
    id: "portao",
    from: 50,
    to: 50,
    name: "Portão do segundo estágio",
    line: "A Torre muda de natureza.",
  },
  {
    id: "reconstruidas",
    from: 51,
    to: 79,
    name: "Constelações reconstruídas",
    line: "Presentes, ainda não plenas.",
  },
  {
    id: "menores",
    from: 80,
    to: 94,
    name: "Constelações menores",
    line: "Nomes pequenos com peso de lei.",
  },
  {
    id: "maiores",
    from: 95,
    to: 100,
    name: "Constelações maiores",
    line: "Ápice preso pela plausibilidade.",
  },
];

export const KNOWN: { name: string; rank: Rank; note: string }[] = [
  {
    name: "Apolo",
    rank: "SSS",
    note: "Void Walker. Despertou aos 12, fora do padrão. Bênção deliberada do Observador do Vazio. A ruptura do início do livro tem a forma desse despertar.",
  },
  {
    name: "Jasper Calenbury",
    rank: "SS",
    note: "Guilda do Sol Ardente.",
  },
];

export const OPEN_RULES: { title: string; body: string }[] = [
  {
    title: "Void Walker",
    body: "Custo e limite não estão fechados. A ficha da exceção registra a bênção; não inventa o preço.",
  },
  {
    title: "Patrocínio",
    body: "Constelações oferecem bênção e vínculo etéreo. Ganho e perda práticos ainda são ponto em aberto no livro. Aqui o vínculo fica anotado. O efeito, não.",
  },
  {
    title: "Ranking",
    body: "O rank de partida sai da exposição, somada só no fim das dez perguntas. Dentro da letra, dez níveis. O poder de combate desta mesa é ×1,35 por letra — leitura de design, não fórmula do livro. SSS de Apolo continua bênção.",
  },
  {
    title: "Patronus",
    body: "Moeda corrente, no papel do ouro: recompensa de andar, loja, manutenção. Sobe cerca de 3% por andar, não aos milhares no primeiro campo. Fragmentos de constelação não se compram. Objetos que saem de você ainda só mudam de mão em contato direto.",
  },
];

export const CLASS_HINTS = ["Caçador", "Contenção", "Rastreio", "Suporte de campo"];

export function bandFor(floor: number): Band {
  const found = BANDS.find((b) => floor >= b.from && floor <= b.to);
  if (!found) return BANDS[0];
  return found;
}

export function isMoscow(gate: string): boolean {
  const g = gate
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
  return g.includes("moscou") || g.includes("moscow") || g.includes("moskva") || g.includes("москва");
}

export function startingRank(draft: Draft): Rank {
  if (draft.anomaly) return "SSS";
  let n = 0;
  if (draft.lineage) n += 1;
  if (draft.mana === "longa") n += 1;
  if (draft.adversity) n += 1;
  return (["F", "E", "D", "C"] as const)[n] ?? "F";
}

export function rankIndex(rank: Rank): number {
  return RANKS.indexOf(rank);
}

export function exposureNeed(rank: Rank): number | null {
  return EXPOSURE_FOR_NEXT[rank] ?? null;
}

export function nextRank(rank: Rank, anomaly: boolean): Rank | null {
  if (anomaly || rank === "SS" || rank === "SSS") return null;
  const i = rankIndex(rank);
  const to = RANKS[i + 1];
  if (!to || to === "SSS") return null;
  return to;
}

export function motiveLabel(motive: PatronMotive): string {
  switch (motive) {
    case "status":
      return "status";
    case "entretenimento":
      return "entretenimento";
    case "aposta":
      return "aposta";
    case "fim":
      return "esperança de um fim";
  }
}

export function motiveForFloor(floor: number): PatronMotive {
  if (floor >= 95) return "fim";
  if (floor >= 80) return "entretenimento";
  if (floor >= 50) return "aposta";
  return "status";
}

export function attentionLabel(a: Attention): string {
  switch (a) {
    case "nenhuma":
      return "Nenhuma Constelação marcada";
    case "observada":
      return "Observada, sem resposta";
    case "dialogo":
      return "Diálogo etéreo, sem vínculo";
    case "patrocinio":
      return "Patrocínio etéreo";
  }
}

export function guildLabel(c: Climber): string {
  if (c.guild === "membro") return "Guilda do Sol Ardente";
  if (c.guild === "nacao" || isMoscow(c.gate)) return "Estrutura de Moscou — não é guilda";
  return "Sem guilda";
}

export function strainLabel(strain: number, floor: number): string {
  if (floor < 10) return "Antes do décimo, a presença ainda não adoece.";
  if (strain <= 15) return "O mundo ainda tolera a sua volta.";
  if (strain <= 40) return "Os não-despertos sentem o ar mudar.";
  if (strain <= 70) return "Quem não despertou adoece perto de você.";
  return "A loucura deixou de ser rumor.";
}

export function integrityLabel(n: number): string {
  if (n >= 80) return "Corpo inteiro";
  if (n >= 50) return "Em reconstrução";
  if (n >= 20) return "Incompleto";
  return "Por um fio";
}

export function outsideClock(cycles: number): string {
  const v = Math.round(cycles * 18) / 10;
  return v.toLocaleString("pt-BR");
}

export type Verdict =
  | { kind: "nation"; title: string; body: string }
  | { kind: "member"; title: string; body: string }
  | { kind: "early"; title: string; body: string }
  | { kind: "wait"; title: string; body: string }
  | { kind: "offer"; title: string; body: string };

export function guildVerdict(c: Climber): Verdict {
  if (isMoscow(c.gate)) {
    return {
      kind: "nation",
      title: "Moscou não tem guilda",
      body: "Nação e caçadores são um só. Não há organização à parte para entrar, nem tesouraria de guilda. A exceção é política, não um convite.",
    };
  }
  if (c.guild === "membro") {
    return {
      kind: "member",
      title: "Você já é da Sol Ardente",
      body: "Uma guilda só. Jasper Calenbury segue à frente, rank SS. A tesouraria é separada — o livro não abre os números.",
    };
  }
  if (c.floor < 10) {
    return {
      kind: "early",
      title: "Ainda é tutorial",
      body: "A guilda avalia por progressão. O décimo andar ainda não virou habitat. Não é recusa: a mesa nem abriu.",
    };
  }
  const deep = c.floor >= 30 || rankIndex(c.rank) >= rankIndex("D");
  if (!deep) {
    return {
      kind: "wait",
      title: "A avaliação espera",
      body: "Entrar nunca é automático. O registro ainda cabe numa carta curta: rank baixo e poucos habitats. Volte quando a adversidade tiver escrito mais. Isto é a leitura da mesa, não um número do livro.",
    };
  }
  return {
    kind: "offer",
    title: "A Sol Ardente abre a mesa",
    body: "A guilda leu o que já é habitat e o rank que a exposição sustentou. Jasper Calenbury não precisa estar na sala para o lugar existir. Aceitar é uma escolha. Recusar também. Uma guilda só.",
  };
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}
