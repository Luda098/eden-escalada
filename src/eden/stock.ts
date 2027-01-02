import type { AttrKey, GearSlot, Rank } from "@/eden/canon";

/** 1 patrono = 8 ouros. O caminho inverso não existe. */
export const GOLD_PER_PATRONUS = 8;

export type Weight = "leve" | "media" | "pesada";
export type Coin = "ouro" | "patronus";
export type Grade = Rank;

export type ShopModule = "armadura" | "arma" | "acessorio" | "utensilio";

export interface StockPiece {
  id: string;
  name: string;
  set: string;
  slot: GearSlot;
  weight: Weight;
  atk: number;
  def: number;
  agi: number;
  crit: number;
  coin: Coin;
  price: number;
  grade: Grade;
  blurb: string;
  glyph: string;
  module: ShopModule;
  family: string;
  attrKey: AttrKey | null;
  attrBonus: number;
}

export interface CrudeMat {
  id: string;
  name: string;
  gold: number;
  standsFor: string;
  blurb: string;
}

const STEPS: { grade: Grade; mult: number }[] = [
  { grade: "F", mult: 1 },
  { grade: "E", mult: 1.35 },
  { grade: "D", mult: 1.75 },
  { grade: "C", mult: 2.15 },
];

const ARMOR_SETS: Record<Weight, string[]> = {
  leve: ["Couro", "Couro batido", "Couro de fronteira", "Couro de patente"],
  media: ["Malha", "Malha cerrada", "Malha de prata", "Malha de patente"],
  pesada: ["Ferro", "Ferro batido", "Aço", "Aço de patente"],
};

interface ArmorBase {
  slot: GearSlot;
  noun: string;
  def: number;
  agi: number;
  crit: number;
  price: number;
  glyph: string;
}

const ARMOR: Record<Weight, ArmorBase[]> = {
  leve: [
    { slot: "elmo", noun: "Elmo", def: 1, agi: 1, crit: 2, price: 150, glyph: "elmo-couro" },
    { slot: "peito", noun: "Peitoral", def: 2, agi: 1, crit: 3, price: 240, glyph: "peito-couro" },
    { slot: "braco", noun: "Braçal", def: 1, agi: 1, crit: 2, price: 150, glyph: "braco-couro" },
    { slot: "calca", noun: "Calça", def: 1, agi: 1, crit: 2, price: 160, glyph: "calca-couro" },
    { slot: "bota", noun: "Bota", def: 1, agi: 2, crit: 1, price: 150, glyph: "bota-couro" },
  ],
  media: [
    { slot: "elmo", noun: "Elmo", def: 2, agi: 0, crit: 1, price: 200, glyph: "elmo-malha" },
    { slot: "peito", noun: "Peitoral", def: 4, agi: 0, crit: 1, price: 360, glyph: "peito-malha" },
    { slot: "braco", noun: "Braçal", def: 2, agi: 0, crit: 0, price: 180, glyph: "braco-malha" },
    { slot: "calca", noun: "Calça", def: 3, agi: 0, crit: 1, price: 260, glyph: "calca-malha" },
    { slot: "bota", noun: "Bota", def: 2, agi: 0, crit: 0, price: 200, glyph: "bota-malha" },
  ],
  pesada: [
    { slot: "elmo", noun: "Elmo", def: 3, agi: -1, crit: 0, price: 280, glyph: "elmo-ferro" },
    { slot: "peito", noun: "Peitoral", def: 6, agi: -2, crit: 0, price: 480, glyph: "peito-ferro" },
    { slot: "braco", noun: "Braçal", def: 2, agi: -1, crit: 0, price: 220, glyph: "braco-ferro" },
    { slot: "calca", noun: "Calça", def: 4, agi: -1, crit: 0, price: 340, glyph: "calca-ferro" },
    { slot: "bota", noun: "Bota", def: 3, agi: -1, crit: 0, price: 260, glyph: "bota-ferro" },
  ],
};

interface WeaponBase {
  family: string;
  id: string;
  name: string;
  weight: Weight;
  atk: number;
  agi: number;
  crit: number;
  price: number;
  glyph: string;
  blurb: string;
}

const WEAPONS: WeaponBase[] = [
  { family: "longa", id: "espada-longa", name: "Espada longa", weight: "pesada", atk: 12, agi: -2, crit: 0, price: 400, glyph: "espada-longa", blurb: "Alcance e peso." },
  { family: "longa", id: "maca", name: "Maça", weight: "pesada", atk: 13, agi: -2, crit: 0, price: 440, glyph: "maca", blurb: "Esmaga." },
  { family: "longa", id: "porrete", name: "Porrete", weight: "pesada", atk: 14, agi: -3, crit: 0, price: 380, glyph: "porrete", blurb: "O mais bruto." },
  { family: "furtiva", id: "espada-uma-mao", name: "Espada de uma mão", weight: "leve", atk: 8, agi: 1, crit: 4, price: 320, glyph: "espada-uma-mao", blurb: "Corte curto, passo solto." },
  { family: "furtiva", id: "adaga", name: "Adaga", weight: "leve", atk: 5, agi: 2, crit: 10, price: 260, glyph: "adaga", blurb: "Pouco corte, muito crítico." },
  { family: "furtiva", id: "adagas-duplas", name: "Adagas duplas", weight: "leve", atk: 7, agi: 1, crit: 12, price: 360, glyph: "adagas-duplas", blurb: "O crítico é o ponto." },
  { family: "furtiva", id: "adaga-longa", name: "Adaga longa", weight: "leve", atk: 6, agi: 2, crit: 7, price: 280, glyph: "adaga-longa", blurb: "Uma mão, lâmina mais comprida." },
  { family: "distancia", id: "arco-leve", name: "Arco leve", weight: "leve", atk: 6, agi: 2, crit: 6, price: 300, glyph: "arco-leve", blurb: "Disparo curto e seguido." },
  { family: "distancia", id: "arco-medio", name: "Arco mediano", weight: "media", atk: 9, agi: 0, crit: 4, price: 360, glyph: "arco-medio", blurb: "Meio termo." },
  { family: "distancia", id: "arco-pesado", name: "Arco pesado", weight: "pesada", atk: 13, agi: -2, crit: 2, price: 460, glyph: "arco-pesado", blurb: "Um tiro pesado." },
];

interface ExtraBase {
  module: "acessorio" | "utensilio";
  family: string;
  id: string;
  name: string;
  slot: GearSlot;
  price: number;
  glyph: string;
  blurb: string;
  attrKey: AttrKey;
  bonus: number;
}

const EXTRAS: ExtraBase[] = [
  { module: "acessorio", family: "fisico", id: "anel-forca", name: "Anel de força", slot: "anel", price: 220, glyph: "anel", blurb: "Força no dedo. Não é arma.", attrKey: "forca", bonus: 1 },
  { module: "acessorio", family: "fisico", id: "fivela-vigor", name: "Fivela de vigor", slot: "acessorio", price: 220, glyph: "amuleto", blurb: "O corpo aguenta um pouco mais.", attrKey: "vigor", bonus: 1 },
  { module: "acessorio", family: "fisico", id: "tira-agilidade", name: "Tira de agilidade", slot: "acessorio", price: 220, glyph: "amuleto", blurb: "Passo mais curto, mais cedo.", attrKey: "agilidade", bonus: 1 },
  { module: "acessorio", family: "magico", id: "anel-mana", name: "Anel de mana", slot: "anel", price: 240, glyph: "anel", blurb: "A reserva sobe. A barreira agradece.", attrKey: "mana", bonus: 1 },
  { module: "acessorio", family: "magico", id: "pingente-mente", name: "Pingente de mente", slot: "acessorio", price: 240, glyph: "amuleto", blurb: "Leitura. Não é um segundo ataque.", attrKey: "mente", bonus: 1 },
  { module: "acessorio", family: "magico", id: "broche-presenca", name: "Broche de presença", slot: "acessorio", price: 240, glyph: "amuleto", blurb: "A banca e a gente te olham diferente.", attrKey: "presenca", bonus: 1 },
  { module: "utensilio", family: "campo", id: "cantil", name: "Cantil", slot: "utensilio", price: 180, glyph: "cantil", blurb: "Água de marcha. Vigor pequeno, o dia inteiro.", attrKey: "vigor", bonus: 1 },
  { module: "utensilio", family: "campo", id: "pedra-amolar", name: "Pedra de amolar", slot: "utensilio", price: 200, glyph: "prego", blurb: "A lâmina rende um pouco mais.", attrKey: "forca", bonus: 1 },
  { module: "utensilio", family: "campo", id: "kit-campo", name: "Kit de campo", slot: "utensilio", price: 200, glyph: "corda", blurb: "Linha, fivela, passo.", attrKey: "agilidade", bonus: 1 },
];

function scaled(base: number, mult: number, allowNeg: boolean): number {
  if (base === 0) return 0;
  const value = Math.round(base * mult);
  if (!allowNeg && base > 0) return Math.max(1, value);
  return value;
}

function buildStock(): StockPiece[] {
  const out: StockPiece[] = [];
  (Object.keys(ARMOR) as Weight[]).forEach((weight) => {
    ARMOR[weight].forEach((piece) => {
      STEPS.forEach((step, index) => {
        const set = ARMOR_SETS[weight][index];
        out.push({
          id: step.grade === "F" ? piece.glyph : `${piece.glyph}-${step.grade}`,
          name: `${piece.noun} · ${set}`,
          set,
          slot: piece.slot,
          weight,
          atk: 0,
          def: scaled(piece.def, step.mult, false),
          agi: piece.agi,
          crit: piece.crit + (weight === "leve" ? index : 0),
          coin: "ouro",
          price: Math.round(piece.price * step.mult),
          grade: step.grade,
          blurb: weight === "pesada" ? "Defesa alta. A agilidade paga." : weight === "leve" ? "Passo e crítico. Defesa baixa." : "Meio termo.",
          glyph: piece.glyph,
          module: "armadura",
          family: weight,
          attrKey: null,
          attrBonus: 0,
        });
      });
    });
  });
  WEAPONS.forEach((piece) => {
    STEPS.forEach((step) => {
      const set = `${familyLabel(piece.family)} · ${step.grade}`;
      out.push({
        id: step.grade === "F" ? piece.id : `${piece.id}-${step.grade}`,
        name: step.grade === "F" ? piece.name : `${piece.name} ${step.grade}`,
        set,
        slot: "arma",
        weight: piece.weight,
        atk: scaled(piece.atk, step.mult, false),
        def: 0,
        agi: piece.agi,
        crit: piece.crit + (piece.family === "furtiva" ? indexBonus(step.grade) : 0),
        coin: "ouro",
        price: Math.round(piece.price * step.mult),
        grade: step.grade,
        blurb: piece.blurb,
        glyph: piece.glyph,
        module: "arma",
        family: piece.family,
        attrKey: null,
        attrBonus: 0,
      });
    });
  });
  EXTRAS.forEach((piece) => {
    STEPS.forEach((step, index) => {
      const set = `${piece.module === "utensilio" ? "Utensílio" : piece.family === "fisico" ? "Físico" : "Mágico"} · ${step.grade}`;
      out.push({
        id: step.grade === "F" ? piece.id : `${piece.id}-${step.grade}`,
        name: step.grade === "F" ? piece.name : `${piece.name} ${step.grade}`,
        set,
        slot: piece.slot,
        weight: "leve",
        atk: 0,
        def: 0,
        agi: 0,
        crit: 0,
        coin: "ouro",
        price: Math.round(piece.price * step.mult),
        grade: step.grade,
        blurb: piece.blurb,
        glyph: piece.glyph,
        module: piece.module,
        family: piece.family,
        attrKey: piece.attrKey,
        attrBonus: piece.bonus + index,
      });
    });
  });
  return out;
}

function indexBonus(grade: Grade): number {
  return grade === "F" ? 0 : grade === "E" ? 1 : grade === "D" ? 2 : 3;
}

export function familyLabel(family: string): string {
  if (family === "leve") return "Leve";
  if (family === "media") return "Mediana";
  if (family === "pesada") return "Pesada";
  if (family === "longa") return "Longa";
  if (family === "furtiva") return "Furtiva";
  if (family === "distancia") return "À distância";
  if (family === "fisico") return "Físico";
  if (family === "magico") return "Mágico";
  return "Campo";
}

export const STOCK: StockPiece[] = buildStock();

/** Fora da Torre, a única banca de equipamento pronto. Qualidade sobe com o conjunto, até o rank C. */
export const STOCK_FORA: StockPiece[] = STOCK;

/** A Torre não vende arma nem armadura. A banca do mapa vende matéria-prima. */
export const STOCK_TORRE: StockPiece[] = [];

export const CRUDE: CrudeMat[] = [
  { id: "couro-cru", name: "Couro cru", gold: 24, standsFor: "couro", blurb: "A forja aceita no lugar do couro curtido, e a peça sai inferior." },
  { id: "ferro-impuro", name: "Ferro impuro", gold: 36, standsFor: "ferro", blurb: "Substitui minério de ferro. A peça sai inferior." },
  { id: "linho-rasgado", name: "Linho rasgado", gold: 20, standsFor: "linho", blurb: "Substitui linho. A peça sai inferior." },
  { id: "resina-rala", name: "Resina rala", gold: 28, standsFor: "resina", blurb: "Substitui resina. A peça sai inferior." },
  { id: "prego-torto", name: "Prego torto", gold: 22, standsFor: "prego", blurb: "Substitui prego. A peça sai inferior." },
  { id: "corda-fria", name: "Corda fria", gold: 26, standsFor: "corda", blurb: "Substitui corda. A peça sai inferior." },
];

export interface MatRow {
  id: string;
  name: string;
  patronus: number;
  /** Forge can ask for it, so the map stall offers it on some days. */
  forge: boolean;
}

export const MATS: MatRow[] = [
  { id: "cobre", name: "Minério de cobre", patronus: 6, forge: true },
  { id: "ferro", name: "Minério de ferro", patronus: 14, forge: true },
  { id: "prata", name: "Minério de prata", patronus: 28, forge: true },
  { id: "oricalco", name: "Oricalco", patronus: 80, forge: true },
  { id: "madeira", name: "Madeira", patronus: 4, forge: true },
  { id: "couro", name: "Couro curtido", patronus: 14, forge: true },
  { id: "linho", name: "Linho", patronus: 10, forge: true },
  { id: "resina", name: "Resina", patronus: 12, forge: true },
  { id: "prego", name: "Prego", patronus: 8, forge: true },
  { id: "corda", name: "Corda", patronus: 9, forge: true },
  { id: "pele", name: "Pele", patronus: 8, forge: true },
  { id: "pluma", name: "Pluma", patronus: 5, forge: true },
  { id: "carne", name: "Carne de caça", patronus: 6, forge: false },
  { id: "presa", name: "Presa", patronus: 8, forge: false },
  { id: "juba", name: "Juba", patronus: 10, forge: false },
  { id: "insignia", name: "Insígnia goblin", patronus: 16, forge: false },
];

export interface HerbRow {
  id: string;
  name: string;
  mal: string;
  gold: number;
  blurb: string;
}

export const HERBS: HerbRow[] = [
  { id: "erva-veneno", name: "Erva contra veneno", mal: "veneno", gold: 25, blurb: "Antídoto. Quando o veneno existir, esta erva tira ele do corpo." },
  { id: "erva-queimadura", name: "Erva de queimadura", mal: "queimadura", gold: 25, blurb: "Antídoto. Apaga queimadura. Ainda não há criatura que a imponha." },
  { id: "erva-corrosao", name: "Erva contra corrosão", mal: "corrosao", gold: 25, blurb: "Antídoto. Para o que come o equipamento e a pele." },
  { id: "erva-atordoamento", name: "Erva de atordoamento", mal: "atordoamento", gold: 25, blurb: "Antídoto. A cabeça volta. O mal ainda não está no andar." },
  { id: "erva-sono", name: "Erva do sono", mal: "sono", gold: 25, blurb: "Antídoto. Acorda quem foi posto para dormir." },
];

export interface AlchemyRow {
  id: string;
  name: string;
  kind: "heal-hp" | "heal-mana" | "buff" | "perm";
  attr?: AttrKey;
  gold: number;
  blurb: string;
}

export const ALCHEMY: AlchemyRow[] = [
  { id: "pocao-vida", name: "Poção de vida", kind: "heal-hp", gold: 15, blurb: "Poção comum. Devolve parte da vida. Some ao beber." },
  { id: "pocao-mana", name: "Poção de mana", kind: "heal-mana", gold: 15, blurb: "Poção comum. Devolve parte da mana. Some ao beber." },
  { id: "pocao-vida-forte", name: "Poção forte de vida", kind: "heal-hp", gold: 40, blurb: "Poção forte. Devolve bem mais vida. Some ao beber." },
  { id: "pocao-mana-forte", name: "Poção forte de mana", kind: "heal-mana", gold: 40, blurb: "Poção forte. Devolve bem mais mana. Some ao beber." },
  { id: "pilula-forca", name: "Pílula de força", kind: "buff", attr: "forca", gold: 30, blurb: "Transmutação comum. Força temporária, até dormir." },
  { id: "pilula-agilidade", name: "Pílula de agilidade", kind: "buff", attr: "agilidade", gold: 30, blurb: "Transmutação comum. Agilidade temporária, até dormir." },
  { id: "aprimora-forca", name: "Aprimoramento de força", kind: "perm", attr: "forca", gold: 80, blurb: "Transmutação especial. Sobe a força de vez, até o teto da letra." },
  { id: "aprimora-agilidade", name: "Aprimoramento de agilidade", kind: "perm", attr: "agilidade", gold: 80, blurb: "Transmutação especial. Sobe a agilidade de vez, até o teto da letra." },
  { id: "aprimora-vigor", name: "Aprimoramento de vigor", kind: "perm", attr: "vigor", gold: 80, blurb: "Transmutação especial. Sobe o vigor de vez, até o teto da letra." },
  { id: "aprimora-mente", name: "Aprimoramento de mente", kind: "perm", attr: "mente", gold: 80, blurb: "Transmutação especial. Sobe a mente de vez, até o teto da letra." },
  { id: "aprimora-presenca", name: "Aprimoramento de presença", kind: "perm", attr: "presenca", gold: 80, blurb: "Transmutação especial. Sobe a presença de vez, até o teto da letra." },
  { id: "aprimora-mana", name: "Aprimoramento de mana", kind: "perm", attr: "mana", gold: 80, blurb: "Transmutação especial. Sobe a mana de vez, até o teto da letra." },
];

const BY_ID = new Map(STOCK.map((piece) => [piece.id, piece]));

export function stockById(id: string | null | undefined): StockPiece | undefined {
  if (!id) return undefined;
  return BY_ID.get(id);
}

export function stockFor(where: "torre" | "fora"): StockPiece[] {
  return where === "fora" ? STOCK_FORA : STOCK_TORRE;
}

export function stockSets(where: "torre" | "fora"): string[] {
  const seen: string[] = [];
  for (const piece of stockFor(where)) if (!seen.includes(piece.set)) seen.push(piece.set);
  return seen;
}

export function armorSets(weight: Weight): { set: string; grade: Grade; pieces: StockPiece[] }[] {
  const names = ARMOR_SETS[weight];
  return names.map((set, index) => ({
    set,
    grade: STEPS[index].grade,
    pieces: STOCK.filter((piece) => piece.module === "armadura" && piece.family === weight && piece.set === set),
  }));
}

export function piecesOfFamily(module: ShopModule, family: string): StockPiece[] {
  return STOCK.filter((piece) => piece.module === module && piece.family === family);
}

export function crudeById(id: string): CrudeMat | undefined {
  return CRUDE.find((row) => row.id === id);
}

export function matById(id: string): MatRow | undefined {
  return MATS.find((row) => row.id === id);
}

export function sellPrice(id: string): number | null {
  const row = matById(id);
  if (!row) return null;
  return row.patronus;
}

export function stallSeed(day: number, roll: number): number {
  return Math.max(0, day) * 17 + Math.max(0, roll);
}

function stallRand(seed: number): () => number {
  let x = (seed + 1) >>> 0;
  return () => {
    x = (1664525 * x + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

export function stallStock(seed: number): { id: string; name: string; qty: number; patronus: number }[] {
  const forge = MATS.filter((row) => row.forge);
  const rand = stallRand(seed);
  const picks = new Set<number>([seed % forge.length]);
  while (picks.size < 5) picks.add(Math.floor(rand() * forge.length));
  return [...picks].map((index) => {
    const row = forge[index];
    return { id: row.id, name: row.name, qty: 2 + Math.floor(rand() * 5), patronus: row.patronus };
  });
}

export function stockAsCrafted(piece: StockPiece): import("@/eden/canon").CraftedItem {
  return {
    id: piece.id,
    name: piece.name,
    slot: piece.slot,
    atk: piece.atk,
    def: piece.def,
    attrKey: piece.attrKey ?? (piece.agi !== 0 ? "agilidade" : null),
    attrBonus: piece.attrBonus || piece.agi,
  };
}

export function weightLabel(weight: Weight): string {
  if (weight === "pesada") return "Pesada";
  if (weight === "media") return "Mediana";
  return "Leve";
}

export function herbById(id: string): HerbRow | undefined {
  return HERBS.find((row) => row.id === id);
}

export function alchemyById(id: string): AlchemyRow | undefined {
  return ALCHEMY.find((row) => row.id === id);
}

/** Common transmutation asks for resin. Special asks for silver. Heals are the herbalist's, with no ingredient. */
export function alchemyIngredients(row: AlchemyRow): { id: string; count: number }[] {
  if (row.kind === "buff") return [{ id: "resina", count: 1 }];
  if (row.kind === "perm") return [{ id: "prata", count: 1 }];
  return [];
}
