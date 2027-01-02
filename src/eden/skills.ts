import { ATTR_KEYS, type Attributes, type AttrKey } from "@/eden/canon";
import { custoHabilidade } from "@/eden/money";

export interface SkillNode {
  id: string;
  className: string;
  requires: string | null;
  cost: number;
}

/** Innate node is free and already known. The rest are bought with patrono, on that skill's own curve. */
export const NODES: SkillNode[] = [
  { id: "flanco", className: "Caçador", requires: null, cost: 0 },
  { id: "passo", className: "Caçador", requires: "flanco", cost: 1 },
  { id: "rasgo", className: "Caçador", requires: "passo", cost: 1 },
  { id: "marca", className: "Presença", requires: null, cost: 0 },
  { id: "postura", className: "Presença", requires: "marca", cost: 1 },
  { id: "sinal", className: "Presença", requires: "postura", cost: 1 },
  { id: "sorte", className: "Apostador", requires: null, cost: 0 },
  { id: "nervo", className: "Apostador", requires: "sorte", cost: 1 },
  { id: "moeda", className: "Apostador", requires: "nervo", cost: 1 },
  { id: "guarda", className: "Contenção", requires: null, cost: 0 },
  { id: "lastro", className: "Contenção", requires: "guarda", cost: 1 },
  { id: "muro", className: "Contenção", requires: "lastro", cost: 1 },
  { id: "mao", className: "Suporte", requires: null, cost: 0 },
  { id: "pulso", className: "Suporte", requires: "mao", cost: 1 },
  { id: "amparo", className: "Suporte", requires: "pulso", cost: 1 },
];

const PASSIVE: Partial<Record<string, Partial<Attributes>>> = {
  passo: { agilidade: 2 },
  postura: { presenca: 2 },
  nervo: { mente: 2 },
  lastro: { vigor: 2 },
  pulso: { mente: 2 },
};

export function nextSkillCost(ids: string[], className: string): number {
  const paid = NODES.filter((node) => node.className === className && node.cost > 0 && ids.includes(node.id)).length;
  return custoHabilidade(paid + 1);
}

export function applyPassives(attrs: Attributes, ids: string[], bonus?: Partial<Attributes>): Attributes {
  const next = { ...attrs };
  for (const id of ids) {
    const b = PASSIVE[id];
    if (!b) continue;
    for (const key of ATTR_KEYS) {
      const n = b[key];
      if (n) next[key] += n;
    }
  }
  if (bonus) {
    for (const key of ATTR_KEYS) {
      const n = bonus[key];
      if (n) next[key] += n;
    }
  }
  return next;
}

export function passiveKeys(): AttrKey[] {
  return [...ATTR_KEYS];
}
