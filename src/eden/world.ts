import type { Attributes, MissionSheet, NpcSheet, Rank } from "@/eden/canon";
import { rankPower, softCap } from "@/eden/progression";

export interface SkillDef {
  id: string;
  name: string;
  kind: "strike" | "guard" | "mark" | "mend" | "passive";
  power: number;
  text: string;
  /** Real-time goblin stance this skill nullifies. Turn combat ignores it. */
  liveCounter?: "rapido" | "pesado" | "acumulo" | "reflexo" | "chip";
}

export const SKILLS: Record<string, SkillDef> = {
  flanco: {
    id: "flanco",
    name: "Golpe de flanco",
    kind: "strike",
    power: 1.55,
    liveCounter: "reflexo",
    text: "Anula a reflexão. O ataque físico não volta. No turno, ainda é um corte fundo.",
  },
  guarda: {
    id: "guarda",
    name: "Guarda firme",
    kind: "guard",
    power: 0.55,
    liveCounter: "pesado",
    text: "Anula o golpe pesado. A defesa física não quebra. No turno, fecha a guarda.",
  },
  marca: {
    id: "marca",
    name: "Marca da presa",
    kind: "mark",
    power: 1.35,
    liveCounter: "acumulo",
    text: "Anula o acúmulo. O que você causa nessa postura não volta. No turno, marca o próximo golpe.",
  },
  mao: {
    id: "mao",
    name: "Mão firme",
    kind: "mend",
    power: 0.28,
    liveCounter: "chip",
    text: "Anula o dano contínuo. Só a postura especial fere. No turno, recupera fôlego.",
  },
  sorte: {
    id: "sorte",
    name: "Lâmina incerta",
    kind: "strike",
    power: 1.15,
    liveCounter: "rapido",
    text: "Anula o corte rápido. No turno, o corte continua incerto.",
  },
  passo: { id: "passo", name: "Passo de flanco", kind: "passive", power: 0, text: "O corpo aprende o lado aberto. Agilidade sobe." },
  rasgo: { id: "rasgo", name: "Rasgo", kind: "strike", power: 1.4, text: "Corte curto, mais fundo que o golpe comum." },
  postura: { id: "postura", name: "Postura", kind: "passive", power: 0, text: "A marca começa antes do golpe. Presença sobe." },
  sinal: { id: "sinal", name: "Sinal fundo", kind: "mark", power: 1.35, liveCounter: "reflexo", text: "A marca fica no turno. Fora dele, o ataque básico ignora a reflexão." },
  nervo: { id: "nervo", name: "Nervo", kind: "passive", power: 0, text: "A aposta para de tremer a mão. Mente sobe." },
  moeda: { id: "moeda", name: "Moeda ao ar", kind: "strike", power: 1.2, liveCounter: "reflexo", text: "Outro corte incerto no turno. Fora dele, o físico ignora a reflexão." },
  lastro: { id: "lastro", name: "Lastro", kind: "passive", power: 0, text: "A guarda ganha peso. Vigor sobe." },
  muro: { id: "muro", name: "Muro", kind: "guard", power: 0.45, liveCounter: "reflexo", text: "Fecha mais no turno. Fora dele, o físico deixa de voltar na reflexão." },
  pulso: { id: "pulso", name: "Pulso", kind: "passive", power: 0, text: "A mão acha o ritmo. Mente sobe." },
  amparo: { id: "amparo", name: "Amparo", kind: "mend", power: 0.36, liveCounter: "reflexo", text: "Recupera mais no turno. Fora dele, o físico ignora a reflexão." },
};

export function liveCounters(ids: string[]): string[] {
  const out: string[] = [];
  for (const id of ids) {
    const counter = SKILLS[id]?.liveCounter;
    if (counter && !out.includes(counter)) out.push(counter);
  }
  return out;
}

export interface ItemDef {
  id: string;
  name: string;
  kind: "ore" | "wood" | "part" | "weapon";
  atk?: number;
}

export const ITEMS: Record<string, ItemDef> = {
  cobre: { id: "cobre", name: "Minério de cobre", kind: "ore" },
  ferro: { id: "ferro", name: "Minério de ferro", kind: "ore" },
  prata: { id: "prata", name: "Minério de prata", kind: "ore" },
  oricalco: { id: "oricalco", name: "Oricalco", kind: "ore" },
  madeira: { id: "madeira", name: "Madeira", kind: "wood" },
  couro: { id: "couro", name: "Couro curtido", kind: "part" },
  linho: { id: "linho", name: "Linho", kind: "part" },
  resina: { id: "resina", name: "Resina", kind: "part" },
  prego: { id: "prego", name: "Prego", kind: "part" },
  corda: { id: "corda", name: "Corda", kind: "part" },
  "couro-cru": { id: "couro-cru", name: "Couro cru", kind: "part" },
  "ferro-impuro": { id: "ferro-impuro", name: "Ferro impuro", kind: "part" },
  "linho-rasgado": { id: "linho-rasgado", name: "Linho rasgado", kind: "part" },
  "resina-rala": { id: "resina-rala", name: "Resina rala", kind: "part" },
  "prego-torto": { id: "prego-torto", name: "Prego torto", kind: "part" },
  "corda-fria": { id: "corda-fria", name: "Corda fria", kind: "part" },
  pele: { id: "pele", name: "Pele", kind: "part" },
  presa: { id: "presa", name: "Presa", kind: "part" },
  carne: { id: "carne", name: "Carne de caça", kind: "part" },
  pluma: { id: "pluma", name: "Pluma", kind: "part" },
  juba: { id: "juba", name: "Juba", kind: "part" },
  insignia: { id: "insignia", name: "Insígnia goblin", kind: "part" },
  "faca-cobre": { id: "faca-cobre", name: "Faca de cobre", kind: "weapon", atk: 4 },
  machado: { id: "machado", name: "Machado de lenha", kind: "weapon", atk: 5 },
  "espada-ferro": { id: "espada-ferro", name: "Espada de ferro", kind: "weapon", atk: 8 },
  "lamina-cacador": { id: "lamina-cacador", name: "Lâmina de caçador", kind: "weapon", atk: 14 },
  "filo-prata": { id: "filo-prata", name: "Filo de prata", kind: "weapon", atk: 22 },
  "lamina-oricalco": { id: "lamina-oricalco", name: "Lâmina de oricalco", kind: "weapon", atk: 36 },
};

/** What the floor-1 stall will buy. Orichalcum and weapons stay out of this. */
export const STALL: { id: string; patronus: number }[] = [
  { id: "madeira", patronus: 4 },
  { id: "carne", patronus: 6 },
  { id: "cobre", patronus: 6 },
  { id: "pele", patronus: 8 },
  { id: "presa", patronus: 8 },
  { id: "pluma", patronus: 5 },
  { id: "juba", patronus: 10 },
  { id: "ferro", patronus: 14 },
  { id: "insignia", patronus: 16 },
  { id: "prata", patronus: 28 },
];

export interface ForgeOffer {
  id: string;
  patronus: number;
  cost: { id: string; count: number }[];
  note: string;
}

export const FORGE: ForgeOffer[] = [
  { id: "faca-cobre", patronus: 90, cost: [{ id: "cobre", count: 4 }], note: "Abaixo do equipamento do tier. Serve para sair do zero." },
  { id: "machado", patronus: 160, cost: [{ id: "madeira", count: 6 }, { id: "ferro", count: 2 }], note: "Lenha e osso. Não é a peça do tier." },
  { id: "espada-ferro", patronus: 300, cost: [{ id: "ferro", count: 8 }], note: "Equipamento do tier no andar 1. Âncora: 300 patronus." },
  {
    id: "lamina-cacador",
    patronus: 700,
    cost: [{ id: "ferro", count: 10 }, { id: "prata", count: 2 }],
    note: "Meio do caminho até o aspiracional. O ataque extra para em +25%.",
  },
  { id: "filo-prata", patronus: 1100, cost: [{ id: "prata", count: 6 }, { id: "ferro", count: 4 }], note: "Prata em quantidade. Ainda abaixo do teto da arma." },
  {
    id: "lamina-oricalco",
    patronus: 1500,
    cost: [{ id: "oricalco", count: 4 }, { id: "ferro", count: 8 }],
    note: "Aspiracional do bloco. Oricalco não sai da terra. O bônus de arma tampa em +25%.",
  },
];

export interface Creature {
  id: string;
  name: string;
  role: "presa" | "predador" | "goblin";
  society: boolean;
  threat: Rank;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  line: string;
  drops: { id: string; min: number; max: number; chance: number }[];
}

export const CREATURES: Creature[] = [
  {
    id: "veado",
    name: "Veado",
    role: "presa",
    society: false,
    threat: "F",
    hp: 16,
    atk: 3,
    def: 1,
    spd: 14,
    line: "Presa. Não há gado neste andar — a caça é o que o campo cria.",
    drops: [
      { id: "carne", min: 1, max: 2, chance: 1 },
      { id: "pele", min: 1, max: 1, chance: 0.8 },
    ],
  },
  {
    id: "passaro",
    name: "Bando de pássaros",
    role: "presa",
    society: false,
    threat: "F",
    hp: 12,
    atk: 2,
    def: 0,
    spd: 16,
    line: "Presa miúda. Some no verde se você hesitar.",
    drops: [{ id: "pluma", min: 2, max: 4, chance: 1 }],
  },
  {
    id: "javali",
    name: "Javali",
    role: "presa",
    society: false,
    threat: "E",
    hp: 30,
    atk: 8,
    def: 3,
    spd: 8,
    line: "Presa que investe. Não é predador, mas não é manso.",
    drops: [
      { id: "carne", min: 2, max: 3, chance: 1 },
      { id: "presa", min: 1, max: 2, chance: 0.7 },
      { id: "pele", min: 1, max: 1, chance: 0.6 },
    ],
  },
  {
    id: "hiena",
    name: "Hiena",
    role: "predador",
    society: false,
    threat: "F",
    hp: 28,
    atk: 9,
    def: 3,
    spd: 11,
    line: "Predador de matilha. Ri perto demais.",
    drops: [
      { id: "pele", min: 1, max: 2, chance: 1 },
      { id: "presa", min: 1, max: 1, chance: 0.5 },
    ],
  },
  {
    id: "lobo",
    name: "Lobo",
    role: "predador",
    society: false,
    threat: "F",
    hp: 24,
    atk: 8,
    def: 2,
    spd: 13,
    line: "Predador. Caça o que o campo deixa solto.",
    drops: [{ id: "pele", min: 1, max: 2, chance: 1 }],
  },
  {
    id: "leao",
    name: "Leão",
    role: "predador",
    society: false,
    threat: "E",
    hp: 48,
    atk: 14,
    def: 5,
    spd: 10,
    line: "Predador de território. O céu azul não o torna menos leão.",
    drops: [
      { id: "juba", min: 1, max: 1, chance: 0.85 },
      { id: "pele", min: 1, max: 2, chance: 1 },
    ],
  },
  {
    id: "urso",
    name: "Urso",
    role: "predador",
    society: false,
    threat: "D",
    hp: 62,
    atk: 13,
    def: 7,
    spd: 6,
    line: "Predador pesado. Não negocia o corpo.",
    drops: [
      { id: "pele", min: 2, max: 3, chance: 1 },
      { id: "carne", min: 2, max: 3, chance: 1 },
    ],
  },
  {
    id: "crocodilo",
    name: "Crocodilo",
    role: "predador",
    society: false,
    threat: "D",
    hp: 54,
    atk: 15,
    def: 6,
    spd: 5,
    line: "Predador de riacho. A água verde esconde o golpe.",
    drops: [
      { id: "pele", min: 2, max: 2, chance: 1 },
      { id: "presa", min: 1, max: 2, chance: 0.7 },
    ],
  },
  {
    id: "bufalo",
    name: "Búfalo",
    role: "predador",
    society: false,
    threat: "D",
    hp: 58,
    atk: 12,
    def: 8,
    spd: 7,
    line: "Não caça para comer. Investe para matar. Hostil de verdade.",
    drops: [
      { id: "pele", min: 2, max: 3, chance: 1 },
      { id: "carne", min: 2, max: 4, chance: 1 },
    ],
  },
  {
    id: "hipopotamo",
    name: "Hipopótamo",
    role: "predador",
    society: false,
    threat: "C",
    hp: 78,
    atk: 16,
    def: 9,
    spd: 4,
    line: "O mais hostil do riacho. Territorial até o osso.",
    drops: [{ id: "pele", min: 2, max: 4, chance: 1 }],
  },
  {
    id: "mamba",
    name: "Mamba",
    role: "predador",
    society: false,
    threat: "E",
    hp: 18,
    atk: 13,
    def: 1,
    spd: 15,
    line: "Predador pequeno, veneno rápido. O verde esconde bem.",
    drops: [{ id: "presa", min: 1, max: 1, chance: 0.9 }],
  },
  {
    id: "cacador-rival",
    name: "Caçador de fora",
    role: "predador",
    society: false,
    threat: "E",
    hp: 40,
    atk: 11,
    def: 4,
    spd: 10,
    line: "Não é bicho. É gente que ouviu o seu nome e resolveu cobrar a fama no caminho.",
    drops: [
      { id: "pele", min: 1, max: 1, chance: 0.4 },
      { id: "ferro", min: 1, max: 1, chance: 0.35 },
    ],
  },
  {
    id: "goblin-batedor",
    name: "Goblin batedor",
    role: "goblin",
    society: true,
    threat: "F",
    hp: 22,
    atk: 7,
    def: 2,
    spd: 10,
    line: "A única sociedade deste andar. Batedor de clã, não fera.",
    drops: [
      { id: "insignia", min: 1, max: 1, chance: 0.8 },
      { id: "cobre", min: 1, max: 2, chance: 0.7 },
    ],
  },
  {
    id: "goblin-guerreiro",
    name: "Goblin guerreiro",
    role: "goblin",
    society: true,
    threat: "E",
    hp: 36,
    atk: 10,
    def: 4,
    spd: 8,
    line: "Guerreiro de clã. A cultura deles cabe numa lança e numa ordem.",
    drops: [
      { id: "insignia", min: 1, max: 1, chance: 1 },
      { id: "ferro", min: 1, max: 2, chance: 0.65 },
    ],
  },
  {
    id: "goblin-evoluido",
    name: "Goblin evoluído",
    role: "goblin",
    society: true,
    threat: "D",
    hp: 50,
    atk: 13,
    def: 6,
    spd: 8,
    line: "Sangue de clã que já não cabe no batedor. Pode carregar oricalco.",
    drops: [
      { id: "insignia", min: 1, max: 2, chance: 1 },
      { id: "ferro", min: 1, max: 2, chance: 0.8 },
      { id: "oricalco", min: 1, max: 1, chance: 0.55 },
    ],
  },
  {
    id: "goblin-comandante",
    name: "Comandante goblin",
    role: "goblin",
    society: true,
    threat: "C",
    hp: 72,
    atk: 16,
    def: 8,
    spd: 9,
    line: "Comanda um grupo. O oricalco, nele, é despojo de guerra.",
    drops: [
      { id: "insignia", min: 2, max: 3, chance: 1 },
      { id: "oricalco", min: 1, max: 2, chance: 1 },
      { id: "ferro", min: 1, max: 2, chance: 0.5 },
    ],
  },
  {
    id: "goblin-rei",
    name: "Rei goblin",
    role: "goblin",
    society: true,
    threat: "B",
    hp: 110,
    atk: 20,
    def: 10,
    spd: 8,
    line: "O topo da única cultura deste andar. O oricalco sai em quantidade.",
    drops: [
      { id: "insignia", min: 3, max: 4, chance: 1 },
      { id: "oricalco", min: 3, max: 5, chance: 1 },
    ],
  },
];

export function creature(id: string): Creature {
  const found = CREATURES.find((c) => c.id === id);
  if (!found) throw new Error(`criatura ${id}`);
  return found;
}

export interface Site {
  id: string;
  name: string;
  item: string;
  min: number;
  max: number;
  chance: number;
  line: string;
}

export const SITES: Site[] = [
  { id: "riacho", name: "Barranco do Riacho", item: "cobre", min: 2, max: 4, chance: 1, line: "Cobre comum. O verde desce até a água e o veio aparece na lama." },
  { id: "colina", name: "Colina Clara", item: "cobre", min: 1, max: 3, chance: 1, line: "Cobre de novo, mais exposto ao céu azul." },
  { id: "ravina", name: "Ravina da Pedra Verde", item: "ferro", min: 1, max: 3, chance: 1, line: "Ferro incomum. A pedra aqui é mais escura que o campo." },
  { id: "mina", name: "Boca da Mina", item: "ferro", min: 2, max: 3, chance: 1, line: "Os caçadores abriram a boca. Ferro, não prata." },
  { id: "nuvem", name: "Veio da Nuvem", item: "prata", min: 1, max: 1, chance: 0.55, line: "Prata rara. Às vezes o veio não dá nada além de pedra." },
  { id: "bosque", name: "Bosque da Borda", item: "madeira", min: 3, max: 6, chance: 1, line: "Mata verde, densa, madeira fácil." },
  { id: "mata", name: "Mata do Vento", item: "madeira", min: 2, max: 5, chance: 1, line: "Mais mata. O céu só aparece nas clareiras." },
];

export const ORES = [
  { id: "cobre", rarity: "Comum", where: "Barranco do Riacho, Colina Clara" },
  { id: "ferro", rarity: "Incomum", where: "Ravina da Pedra Verde, Boca da Mina" },
  { id: "prata", rarity: "Raro", where: "Veio da Nuvem — rendimento pequeno" },
  { id: "oricalco", rarity: "Muito raro", where: "Não se minera. Drop de goblin evoluído, comandante ou rei." },
];

export interface RuptureDef {
  id: string;
  rank: Rank;
  name: string;
  line: string;
  creatureId: string;
  patronus: number;
  gold: number;
  xp: number;
}

export const RUPTURES: RuptureDef[] = [
  { id: "r-f", rank: "F", name: "Hienas no milharal", line: "Uma fenda baixa. Matilha no mundo de fora.", creatureId: "hiena", patronus: 48, gold: 200, xp: 28 },
  { id: "r-e", rank: "E", name: "Leão na estrada", line: "A ruptura trouxe território, não só o bicho.", creatureId: "leao", patronus: 80, gold: 320, xp: 40 },
  { id: "r-d", rank: "D", name: "Urso no pátio", line: "Peso demais para quem ainda está abaixo.", creatureId: "urso", patronus: 120, gold: 460, xp: 52 },
  { id: "r-c", rank: "C", name: "Comandante vazado", line: "Um goblin de clã atravessou. Sociedade onde não devia haver.", creatureId: "goblin-comandante", patronus: 170, gold: 640, xp: 64 },
];

export const PLACES: { id: string; name: string; line: string; role: string; className: string }[] = [
  { id: "forja", name: "Forja", line: "Os que concluíram o andar levantaram o fogo aqui.", role: "ferreiro", className: "Ferreiro" },
  { id: "guilda", name: "Guilda dos Caçadores", line: "Quadro de contratos. Você não precisa se registrar. Pode só caçar.", role: "quadro", className: "Caçador" },
  { id: "acampamento", name: "Acampamento", line: "Barracas entre clareiras. Gente que já passou pelo desafio.", role: "veterano", className: "Caçador" },
  { id: "riacho-gente", name: "Beira do riacho", line: "Água clara, margem pisada. Alguém trata ferimento e erva.", role: "herbalista", className: "Suporte de campo" },
  { id: "mina-gente", name: "Boca da Mina", line: "Extração de ferro. O oricalco não está nesta pedra.", role: "minerador", className: "Minerador" },
  { id: "trilha", name: "Trilha dos mascates", line: "Quem sobe e desce o campo sem ficar de clã.", role: "mascate", className: "Mascate" },
];

const NAMES = ["Ivo Serra", "Lena Vasques", "Rui Pinho", "Mara Dantas", "Téo Leme", "Nila Faria", "Caio Lobo", "Dora Quaresma"];
const MOODS = ["calmo", "impaciente", "alegre", "cerrado", "cansado"];
const WEALTH = ["quebrado", "apertado", "estável", "folgado", "rico"] as const;
const PERSONALITY = ["direto", "palavra macia", "desconfiado", "orgulhoso", "prestativo"];

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry(seed: number): () => number {
  let x = seed || 1;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

const TRAITS = ["mão firme", "orgulho quieto", "conta cada moeda", "não dorme direito", "fala pouco"];
const HOOKS = [
  "deve um favor ao herbalista",
  "quer descer e a família do lado de fora não deixa",
  "esconde um pedaço de prata",
  "apostou em quem passa do décimo",
  "carrega um ferimento que ainda não pagou para tratar",
];

export function makeNpcs(seedKey: string): NpcSheet[] {
  const rand = mulberry(hashString(`npc|${seedKey}`));
  return PLACES.map((place, i) => {
    const awakened = rand() > 0.28;
    const patron = rand() > 0.62 ? "uma Constelação sem nome público" : null;
    const guildRoll = rand();
    const guild = guildRoll > 0.55 ? "Sol Ardente" : null;
    const opinion = Math.round((rand() - 0.45) * 36);
    return {
      id: place.id,
      name: NAMES[i % NAMES.length] ?? "Caçador",
      place: place.id,
      placeName: place.name,
      personality: PERSONALITY[Math.floor(rand() * PERSONALITY.length)] ?? "direto",
      mood: MOODS[Math.floor(rand() * MOODS.length)] ?? "calmo",
      wealth: WEALTH[Math.floor(rand() * WEALTH.length)] ?? "estável",
      className: place.className,
      awakened,
      rank: awakened ? (["F", "E", "D", "C"] as const)[Math.min(3, Math.floor(rand() * 4))] : null,
      patron,
      guild,
      relation: opinion,
      opinion,
      trait: TRAITS[Math.floor(rand() * TRAITS.length)] ?? "mão firme",
      hook: HOOKS[Math.floor(rand() * HOOKS.length)] ?? "deve um favor pequeno",
    };
  });
}

export function opinionLabel(opinion: number): string {
  if (opinion >= 75) return "vínculo";
  if (opinion >= 40) return "confiança";
  if (opinion >= 10) return "civil";
  if (opinion > -20) return "distante";
  return "hostil";
}

export function talkLine(npc: NpcSheet, tone: "aberto" | "seco"): { line: string; delta: number } {
  if (tone === "seco") {
    const delta = npc.opinion <= -40 ? -2 : -8;
    return {
      delta,
      line: `${npc.name} fecha a cara. Opinião ${npc.opinion}, traço ${npc.trait}. Seco empurra isso para baixo.`,
    };
  }
  if (npc.opinion <= -40) {
    return {
      delta: 3,
      line: `${npc.name} não abre. "${npc.hook}." Hostil ainda. Aberto só desgasta um pouco o muro.`,
    };
  }
  return {
    delta: 8,
    line: `${npc.name} (${npc.mood}, ${npc.personality}) afrouxa. "${npc.hook}."`,
  };
}

const COLLECT = [
  { id: "cobre", name: "Minério de cobre", count: 4 },
  { id: "ferro", name: "Minério de ferro", count: 3 },
  { id: "madeira", name: "Madeira", count: 6 },
  { id: "pele", name: "Pele", count: 2 },
  { id: "insignia", name: "Insígnia goblin", count: 2 },
  { id: "pluma", name: "Pluma", count: 3 },
];

const HUNTS = ["veado", "passaro", "javali", "hiena", "lobo", "leao", "goblin-batedor", "goblin-guerreiro", "goblin-evoluido", "crocodilo", "mamba", "bufalo", "goblin-comandante", "goblin-rei"];

export interface ReconChoice {
  label: string;
  hint: string;
  next: number | "end";
  severity: number;
  fight?: string;
  log: string;
}

export interface ReconDef {
  id: string;
  title: string;
  description: string;
  objective: string;
  steps: { text: string; choices: ReconChoice[] }[];
  base: number;
}

export const RECONS: ReconDef[] = [
  {
    id: "fogo",
    title: "Por que o bosque queimou",
    description: "O Bosque da Borda apareceu negro numa faixa. O céu continua azul. O quadro quer a causa, não o palpite.",
    objective: "Varrer o bosque e dizer o que pôs fogo.",
    base: 72,
    steps: [
      {
        text: "A faixa queimada é oval, no meio do verde. Não há raio no céu. Há cheiro de panela, não de tempestade.",
        choices: [
          { label: "Entrar pela queimada", hint: "O meio da coisa, sem volta larga.", next: 1, severity: 1, log: "Você cruzou a cinza ainda morna." },
          { label: "Circular procurando trilha", hint: "Mais devagar. Mais informação.", next: 1, severity: 0, log: "A trilha de bota contorna o fogo, não nasce dele." },
        ],
      },
      {
        text: "No centro: pedras de fogueira, botas, um corte de javali mal feito. Não foi raio. Foi gente, e o fogo escapou — ou foi solto para levantar a caça.",
        choices: [
          { label: "Seguir as botas até o acampamento", hint: "A gravidade sobe se eles ainda estão lá.", next: "end", severity: 2, log: "Três caçadores. Queriam o javali no claro. O bosque pagou." },
          { label: "Registrar e voltar sem nomear ninguém", hint: "Fecha como acidente. A recompensa não escala.", next: "end", severity: 0, log: "Você entregou o fogo como descuido. O quadro anota menos." },
        ],
      },
    ],
  },
  {
    id: "goblins",
    title: "Movimento fora do padrão",
    description: "Goblins no meio do dia, descendo para o riacho. O clã não faz isso sem ordem.",
    objective: "Identificar por que o clã quebrou o próprio horário.",
    base: 96,
    steps: [
      {
        text: "A trilha é recente. Lanças, não patas. Sociedade, não matilha.",
        choices: [
          { label: "Observar de longe", hint: "Você conta cabeças antes de descer.", next: 1, severity: 0, log: "Um comandante vai no meio. Não é patrulha comum." },
          { label: "Descer atrás deles", hint: "Mais perto, mais risco.", next: 1, severity: 1, fight: "goblin-guerreiro", log: "Um guerreiro fecha a retaguarda e te vê." },
        ],
      },
      {
        text: "Eles não caçam. Estão mudando um estoque. Caixas pequenas, pesadas demais para cobre. O rumor de oricalco cabe no peso.",
        choices: [
          { label: "Reportar o deslocamento inteiro", hint: "O quadro paga pela gravidade do que você viu.", next: "end", severity: 2, log: "Comandante, estoque, meio-dia. O padrão quebrado fica no relatório." },
          { label: "Enfrentar o comandante", hint: "A missão vira luta. O despojo entra na conta.", next: "end", severity: 3, fight: "goblin-comandante", log: "Você não voltou só com o relatório." },
        ],
      },
    ],
  },
  {
    id: "riacho-mudo",
    title: "O riacho ficou mudo",
    description: "Os pássaros saíram da margem. A água segue verde, mas ninguém bebe.",
    objective: "Dizer o que calou a margem.",
    base: 64,
    steps: [
      {
        text: "Penas no chão, sem corpo. A água tem gosto de pedra molhada e um rasto largo na lama.",
        choices: [
          { label: "Seguir o rasto água acima", hint: "Pode ser ninho, pode ser despejo.", next: "end", severity: 2, fight: "crocodilo", log: "Crocodilos novos, e cobre jogado na margem por minerador apressado. As duas coisas." },
          { label: "Levar a água ao herbalista e encerrar", hint: "Menos grave, menos moeda.", next: "end", severity: 0, log: "A margem foi marcada como suspeita. Sem nome, sem luta." },
        ],
      },
    ],
  },
];

function pick<T>(rand: () => number, list: T[]): T {
  return list[Math.floor(rand() * list.length)] ?? list[0];
}

export function makeBoard(day: string, name: string): MissionSheet[] {
  const rand = mulberry(hashString(`${day}|${name}|board`));
  const missions: MissionSheet[] = [];
  const used = new Set<string>();
  const collect = (cadence: "diaria" | "aleatoria", pay: number) => {
    let item = pick(rand, COLLECT);
    let guard = 0;
    while (used.has(item.id) && guard < 6) {
      item = pick(rand, COLLECT);
      guard += 1;
    }
    used.add(item.id);
    missions.push({
      id: `${cadence}-col-${item.id}-${missions.length}`,
      kind: "coleta",
      cadence,
      title: `Trazer ${item.name.toLowerCase()}`,
      description: `O quadro precisa de ${item.name.toLowerCase()} do próprio andar. Campo, mina ou caça — a origem não importa, a entrega sim.`,
      objective: `Entregar ${item.count} × ${item.name}.`,
      reward: pay + Math.floor(rand() * 80),
      targetId: item.id,
      targetName: item.name,
      targetCount: item.count,
    });
  };
  const hunt = (cadence: "diaria" | "aleatoria", pay: number, rare: boolean) => {
    const pool = rare ? HUNTS : HUNTS.filter((id) => id !== "goblin-rei" && id !== "goblin-comandante");
    const id = pick(rand, pool);
    const c = creature(id);
    const count = rare ? 1 : 1 + (rand() > 0.7 ? 1 : 0);
    missions.push({
      id: `${cadence}-hunt-${id}-${missions.length}`,
      kind: "caca",
      cadence,
      title: `Caçar ${c.name}`,
      description: `${c.line} Ameaça ${c.threat}. Não é gado: é fauna de caçador e caça.`,
      objective: `Abater ${count} × ${c.name}.`,
      reward: pay + Math.floor(rand() * 120),
      targetId: id,
      targetName: c.name,
      targetCount: count,
    });
  };
  collect("diaria", 36);
  hunt("diaria", 48, false);
  collect("diaria", 42);
  hunt("aleatoria", 64, rand() > 0.78);
  collect("aleatoria", 58);
  if (rand() < 0.45) {
    const recon = pick(rand, RECONS);
    missions.push({
      id: `recon-${recon.id}`,
      kind: "reconhecimento",
      cadence: "especial",
      title: recon.title,
      description: recon.description,
      objective: recon.objective,
      reward: recon.base,
      reconId: recon.id,
    });
  }
  return missions;
}

export function reconDef(id: string): ReconDef {
  const found = RECONS.find((r) => r.id === id);
  if (!found) throw new Error(`recon ${id}`);
  return found;
}

export function todayKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function weaponAtk(equipped: string | null): number {
  if (!equipped) return 0;
  return ITEMS[equipped]?.atk ?? 0;
}

export function weaponShare(equipped: string | null): number {
  const atk = weaponAtk(equipped);
  if (atk <= 0) return 0;
  return Math.min(0.25, atk / 144);
}

export interface FighterStats {
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
}

export function playerStats(
  rank: Rank,
  level: number,
  equipped: string | null,
  attrs: Attributes,
  extra?: { weaponAtk?: number; armorDef?: number },
): FighterStats {
  const mult = rankPower(rank);
  const lv = Math.max(1, level);
  const forca = softCap(attrs.forca);
  const agi = softCap(attrs.agilidade);
  const vig = softCap(attrs.vigor);
  const atkFlat = Math.max(weaponAtk(equipped), extra?.weaponAtk ?? 0);
  const share = atkFlat <= 0 ? 0 : Math.min(0.25, atkFlat / 144);
  const atk = (8 + forca * 0.22 + (lv - 1) * 0.35) * mult * (1 + share);
  const hp = (26 + vig * 1.15 + (lv - 1) * 1.5) * mult ** 0.55;
  const def = (2 + vig * 0.08) * mult ** 0.65 + (extra?.armorDef ?? 0) * 0.45;
  const spd = 6 + agi * 0.22 + (lv - 1) * 0.15;
  return {
    maxHp: Math.max(1, Math.round(hp)),
    atk: Math.round(atk * 10) / 10,
    def: Math.round(def * 10) / 10,
    spd: Math.round(spd * 10) / 10,
  };
}
