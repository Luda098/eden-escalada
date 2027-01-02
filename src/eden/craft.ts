import type { Attributes, AttrKey, Climber, Commission, CraftedItem, Equipment, GearSlot } from "@/eden/canon";
import { CRUDE, stockById } from "@/eden/stock";
import { ITEMS } from "@/eden/world";

export const COMMISSION_DAYS = 4;

export const SLOT_LABEL: Record<GearSlot, string> = {
  arma: "Arma",
  elmo: "Elmo",
  peito: "Peitoral",
  braco: "Braçal",
  calca: "Calça",
  bota: "Bota",
  capa: "Capa",
  vestimenta: "Vestimenta",
  anel: "Anel",
  acessorio: "Acessório",
  utensilio: "Utensílio",
};

export function emptyEquipment(arma: string | null = null): Equipment {
  return {
    arma,
    elmo: null,
    peito: null,
    braco: null,
    calca: null,
    bota: null,
    capa: null,
    vestimenta: null,
    anel: null,
    acessorio: null,
    utensilio: null,
  };
}

interface Piece {
  id: string;
  category: string;
  slot: GearSlot;
  label: string;
  atk: number;
  def: number;
  base: { id: string; count: number }[];
}

interface Focus {
  id: string;
  label: string;
  categories: string[];
  add: { id: string; count: number }[];
  atk: number;
  def: number;
  attrKey: AttrKey | null;
  attrBonus: number;
}

export const CATEGORIES: { id: string; label: string }[] = [
  { id: "arma", label: "Arma" },
  { id: "armadura", label: "Armadura" },
  { id: "vestimenta", label: "Vestimenta" },
  { id: "capa", label: "Capa" },
  { id: "anel", label: "Anel" },
  { id: "acessorio", label: "Acessório" },
  { id: "utensilio", label: "Utensílio" },
];

const PIECES: Piece[] = [
  { id: "faca", category: "arma", slot: "arma", label: "Faca", atk: 4, def: 0, base: [{ id: "cobre", count: 2 }, { id: "madeira", count: 1 }] },
  { id: "espada", category: "arma", slot: "arma", label: "Espada", atk: 8, def: 0, base: [{ id: "ferro", count: 4 }, { id: "madeira", count: 2 }, { id: "prego", count: 1 }] },
  { id: "machado", category: "arma", slot: "arma", label: "Machado", atk: 6, def: 0, base: [{ id: "ferro", count: 2 }, { id: "madeira", count: 3 }] },
  { id: "lanca", category: "arma", slot: "arma", label: "Lança", atk: 7, def: 0, base: [{ id: "ferro", count: 2 }, { id: "madeira", count: 2 }] },
  { id: "elmo", category: "armadura", slot: "elmo", label: "Elmo", atk: 0, def: 2, base: [{ id: "ferro", count: 2 }, { id: "couro", count: 1 }] },
  { id: "peito", category: "armadura", slot: "peito", label: "Peitoral", atk: 0, def: 4, base: [{ id: "ferro", count: 4 }, { id: "couro", count: 2 }, { id: "prego", count: 1 }] },
  { id: "calca", category: "armadura", slot: "calca", label: "Calça", atk: 0, def: 3, base: [{ id: "couro", count: 3 }, { id: "ferro", count: 1 }] },
  { id: "bota", category: "armadura", slot: "bota", label: "Bota", atk: 0, def: 2, base: [{ id: "couro", count: 2 }, { id: "linho", count: 1 }] },
  { id: "bracal", category: "armadura", slot: "braco", label: "Braçal", atk: 0, def: 1, base: [{ id: "couro", count: 2 }, { id: "ferro", count: 1 }] },
  { id: "tunica", category: "vestimenta", slot: "vestimenta", label: "Túnica", atk: 0, def: 1, base: [{ id: "linho", count: 3 }] },
  { id: "capa", category: "capa", slot: "capa", label: "Capa", atk: 0, def: 1, base: [{ id: "linho", count: 2 }, { id: "couro", count: 1 }] },
  { id: "anel", category: "anel", slot: "anel", label: "Anel", atk: 0, def: 0, base: [{ id: "cobre", count: 1 }, { id: "resina", count: 1 }] },
  { id: "amuleto", category: "acessorio", slot: "acessorio", label: "Amuleto", atk: 0, def: 0, base: [{ id: "corda", count: 1 }, { id: "resina", count: 1 }] },
  { id: "cantil", category: "utensilio", slot: "utensilio", label: "Cantil", atk: 0, def: 0, base: [{ id: "couro", count: 1 }, { id: "corda", count: 1 }] },
];

const FOCI: Focus[] = [
  { id: "corte", label: "Corte", categories: ["arma"], add: [{ id: "ferro", count: 2 }], atk: 2, def: 0, attrKey: null, attrBonus: 0 },
  { id: "forca", label: "Força", categories: ["arma", "anel", "acessorio"], add: [{ id: "ferro", count: 2 }, { id: "cobre", count: 1 }], atk: 1, def: 0, attrKey: "forca", attrBonus: 1 },
  { id: "agilidade", label: "Agilidade", categories: ["arma", "armadura", "vestimenta", "anel", "acessorio"], add: [{ id: "pele", count: 1 }, { id: "linho", count: 2 }], atk: 1, def: 0, attrKey: "agilidade", attrBonus: 1 },
  { id: "defesa", label: "Defesa", categories: ["armadura", "capa"], add: [{ id: "ferro", count: 2 }], atk: 0, def: 1, attrKey: null, attrBonus: 0 },
  { id: "vigor", label: "Vigor", categories: ["armadura", "anel", "acessorio", "utensilio"], add: [{ id: "couro", count: 2 }], atk: 0, def: 0, attrKey: "vigor", attrBonus: 1 },
  { id: "presenca", label: "Presença", categories: ["vestimenta", "capa", "anel", "acessorio"], add: [{ id: "linho", count: 2 }, { id: "pluma", count: 1 }], atk: 0, def: 0, attrKey: "presenca", attrBonus: 1 },
  { id: "mente", label: "Mente", categories: ["vestimenta", "anel", "acessorio", "utensilio"], add: [{ id: "resina", count: 1 }, { id: "linho", count: 1 }], atk: 0, def: 0, attrKey: "mente", attrBonus: 1 },
];

function mergeMats(parts: { id: string; count: number }[]): { id: string; count: number }[] {
  const map = new Map<string, number>();
  for (const part of parts) map.set(part.id, (map.get(part.id) ?? 0) + part.count);
  return [...map.entries()].map(([id, count]) => ({ id, count }));
}

export function piecesOf(category: string): Piece[] {
  return PIECES.filter((p) => p.category === category);
}

export function fociOf(category: string): Focus[] {
  return FOCI.filter((f) => f.categories.includes(category));
}

export function pieceById(id: string): Piece | undefined {
  return PIECES.find((p) => p.id === id);
}

export interface Quote {
  name: string;
  slot: GearSlot;
  atk: number;
  def: number;
  attrKey: AttrKey | null;
  attrBonus: number;
  materials: { id: string; count: number }[];
}

export function quote(pieceId: string, focusId: string, extras: { reforco: boolean; acabamento: boolean }): Quote | null {
  const piece = pieceById(pieceId);
  const focus = FOCI.find((f) => f.id === focusId && f.categories.includes(piece?.category ?? ""));
  if (!piece || !focus) return null;
  const weapon = piece.category === "arma";
  let materials = [...piece.base, ...focus.add];
  let atk = weapon ? piece.atk + focus.atk : piece.atk;
  let def = weapon ? piece.def : piece.def + focus.def;
  let attrBonus = focus.attrBonus;
  if (extras.reforco) {
    materials = [...materials, ...focus.add];
    if (weapon && focus.atk > 0) atk += 1;
    if (!weapon && focus.def > 0) def += 1;
    if (focus.attrKey) attrBonus += 1;
  }
  if (extras.acabamento) materials = [...materials, { id: "resina", count: 1 }, { id: "linho", count: 1 }];
  return {
    name: `${piece.label} de ${focus.label.toLowerCase()}`,
    slot: piece.slot,
    atk,
    def,
    attrKey: focus.attrKey,
    attrBonus,
    materials: mergeMats(materials),
  };
}

export function gearOf(c: Pick<Climber, "equipment" | "crafted" | "equipped">): {
  weaponId: string | null;
  weaponAtk: number;
  armorDef: number;
  bonus: Partial<Attributes>;
  crit: number;
} {
  const equipment = c.equipment ?? emptyEquipment(c.equipped);
  const crafted = c.crafted ?? {};
  const weaponId = equipment.arma ?? c.equipped ?? null;
  const bonus: Partial<Attributes> = {};
  let crit = 0;
  const applyStock = (id: string, armor: boolean) => {
    const piece = stockById(id);
    if (!piece) return false;
    if (piece.agi) bonus.agilidade = (bonus.agilidade ?? 0) + piece.agi;
    if (piece.attrKey && piece.attrBonus) bonus[piece.attrKey] = (bonus[piece.attrKey] ?? 0) + piece.attrBonus;
    crit += piece.crit;
    return armor ? piece.def : piece.atk;
  };
  let weaponAtk = 0;
  const stockAtk = weaponId ? applyStock(weaponId, false) : false;
  if (typeof stockAtk === "number") weaponAtk = stockAtk;
  else {
    const weapon = weaponId ? crafted[weaponId] : undefined;
    weaponAtk = weapon ? weapon.atk : weaponId ? (ITEMS[weaponId]?.atk ?? 0) : 0;
    if (weapon?.attrKey && weapon.attrBonus) bonus[weapon.attrKey] = (bonus[weapon.attrKey] ?? 0) + weapon.attrBonus;
  }
  let armorDef = 0;
  (Object.keys(equipment) as GearSlot[]).forEach((slot) => {
    if (slot === "arma") return;
    const id = equipment[slot];
    if (!id) return;
    const fromStock = applyStock(id, true);
    if (typeof fromStock === "number") {
      armorDef += fromStock;
      return;
    }
    const item = crafted[id];
    if (!item) return;
    armorDef += item.def;
    if (item.attrKey && item.attrBonus) bonus[item.attrKey] = (bonus[item.attrKey] ?? 0) + item.attrBonus;
  });
  return { weaponId, weaponAtk, armorDef, bonus, crit: Math.min(35, crit) };
}

export function payForge(
  inv: Record<string, number>,
  materials: { id: string; count: number }[],
): { inventory: Record<string, number>; crude: boolean } | null {
  const next = { ...inv };
  let crude = false;
  for (const part of materials) {
    let need = part.count;
    const have = next[part.id] ?? 0;
    const take = Math.min(have, need);
    if (take) next[part.id] = have - take;
    need -= take;
    if (need <= 0) continue;
    const alt = CRUDE.find((row) => row.standsFor === part.id);
    const altHave = alt ? (next[alt.id] ?? 0) : 0;
    if (!alt || altHave < need) return null;
    next[alt.id] = altHave - need;
    crude = true;
  }
  return { inventory: next, crude };
}

export function inferiorOf(item: CraftedItem): CraftedItem {
  return {
    ...item,
    name: item.name.includes("inferior") ? item.name : `${item.name} inferior`,
    atk: Math.max(0, item.atk - Math.ceil(item.atk * 0.35)),
    def: Math.max(0, item.def - Math.ceil(item.def * 0.35)),
    attrBonus: item.attrBonus > 0 ? Math.max(0, item.attrBonus - 1) : item.attrBonus,
  };
}

export function fitsSlot(c: Pick<Climber, "crafted">, id: string, slot: GearSlot): boolean {
  const made = c.crafted?.[id];
  if (made) return made.slot === slot;
  if (slot === "arma" && ITEMS[id]?.kind === "weapon") return true;
  return false;
}

export const SHOP: { id: string; name: string; patronus: number; kind: "item" | "pocao" | "tratar" | "reparo"; blurb: string }[] = [
  { id: "pocao", name: "Poção", patronus: 30, kind: "pocao", blurb: "No combate, devolve uma parte da vida." },
  { id: "couro", name: "Couro curtido", patronus: 14, kind: "item", blurb: "A forja pede quando o foco sai do metal." },
  { id: "linho", name: "Linho", patronus: 10, kind: "item", blurb: "Tecido. Não se minera." },
  { id: "resina", name: "Resina", patronus: 12, kind: "item", blurb: "Liga anel, amuleto e acabamento." },
  { id: "prego", name: "Prego", patronus: 8, kind: "item", blurb: "Segura a peça. Não é minério." },
  { id: "corda", name: "Corda", patronus: 9, kind: "item", blurb: "Utensílio e amuleto." },
  { id: "tratar", name: "Tratar o corpo", patronus: 5, kind: "tratar", blurb: "Não é cama. Baixa a tensão do dia." },
  { id: "reparo", name: "Reparo do corpo", patronus: 40, kind: "reparo", blurb: "Quando a integridade já desceu." },
];

export function whereLabel(where: string | null): string {
  const names: Record<string, string> = {
    mina: "na montanha",
    mata: "na floresta",
    caca: "na caça",
    forja: "na forja",
    guilda: "na guilda",
    taberna: "na taberna",
    mercado: "no mercado",
  };
  return names[where ?? ""] ?? "no campo";
}

export function orderFrom(quoteResult: Quote, day: number): Commission {
  return {
    id: `enc-${Date.now().toString(36)}`,
    name: quoteResult.name,
    slot: quoteResult.slot,
    atk: quoteResult.atk,
    def: quoteResult.def,
    attrKey: quoteResult.attrKey,
    attrBonus: quoteResult.attrBonus,
    materials: quoteResult.materials,
    createdDay: day,
    dueDay: day + COMMISSION_DAYS,
  };
}

export function asCrafted(order: Commission): CraftedItem {
  return {
    id: order.id,
    name: order.name,
    slot: order.slot,
    atk: order.atk,
    def: order.def,
    attrKey: order.attrKey,
    attrBonus: order.attrBonus,
  };
}
