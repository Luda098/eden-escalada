import { ATTR_KEYS, RANKS, type Attributes, type GuildStanding, type Rank } from "@/eden/canon";

/** XP to leave this level. Higher ranks cost more per level. Ten levels promote. */
const WEIGHT: Record<Rank, number> = {
  F: 1,
  E: 1.7,
  D: 2.6,
  C: 4,
  B: 6.2,
  A: 9.5,
  S: 14.5,
  SS: 22,
  SSS: 34,
};

export function xpToNext(rank: Rank, level: number): number {
  const safe = Math.max(1, Math.min(10, level));
  return Math.round(50 * safe * WEIGHT[rank]);
}

export function nextClass(rank: Rank): Rank | null {
  const i = RANKS.indexOf(rank);
  return RANKS[i + 1] ?? null;
}

export interface XpGain {
  rank: Rank;
  level: number;
  xp: number;
  notes: string[];
}

export function addXp(rank: Rank, level: number, xp: number, amount: number): XpGain {
  let r = rank;
  let lv = Math.max(1, Math.min(10, level));
  let pool = Math.max(0, xp) + Math.max(0, amount);
  const notes: string[] = [];
  for (let guard = 0; guard < 40 && pool > 0; guard += 1) {
    const need = xpToNext(r, lv);
    if (pool < need) break;
    pool -= need;
    if (lv < 10) {
      lv += 1;
      notes.push(`Nível ${lv}. Ainda rank ${r}.`);
      continue;
    }
    const up = nextClass(r);
    if (!up) {
      pool = 0;
      notes.push("SSS no nível 10. Esta beta não abre letra acima.");
      break;
    }
    r = up;
    lv = 1;
    notes.push(`Dez níveis fechados. Rank ${up}. A experiência volta a contar do nível 1, mais cara.`);
  }
  return { rank: r, level: lv, xp: pool, notes };
}

export function rankFromExposure(total: number): Rank {
  if (total >= 30) return "SSS";
  if (total >= 28) return "SS";
  if (total >= 25) return "S";
  if (total >= 21) return "A";
  if (total >= 17) return "B";
  if (total >= 13) return "C";
  if (total >= 9) return "D";
  if (total >= 5) return "E";
  return "F";
}

export const BETA_FLOOR = 10;

/** ~3% per floor, for the old service prices that still scale by the floor you are on. */
export function priceAt(base: number, floor: number): number {
  const f = Math.max(1, Math.min(100, floor));
  return Math.max(1, Math.round(base * 1.03 ** (f - 1)));
}

/** First clear of a floor: 50 + floor×10. Not a repeatable farm. */
export function floorReward(floor: number): number {
  return 50 + Math.max(1, floor) * 10;
}

export const FLOOR_REWARDS: { floor: number; patronus: number; xp: number; note: string }[] = Array.from(
  { length: BETA_FLOOR },
  (_, i) => {
    const floor = i + 1;
    return {
      floor,
      patronus: floorReward(floor),
      xp: 40 + floor * 8,
      note: floor === 1 ? "Campo aberto. Primeiro habitat." : "Bioma ainda não aberto.",
    };
  },
);

/** Design reading, not a book formula. F = 1, each letter ×1.35. */
export function rankPower(rank: Rank): number {
  const i = Math.max(0, RANKS.indexOf(rank));
  return Math.round(1.35 ** i * 100) / 100;
}

export const ATTR_BAND: Record<Rank, [number, number]> = {
  F: [10, 18],
  E: [18, 26],
  D: [26, 35],
  C: [35, 45],
  B: [45, 55],
  A: [55, 66],
  S: [66, 78],
  SS: [78, 90],
  SSS: [90, 100],
};

export function softCap(attr: number): number {
  const a = Math.max(0, attr);
  return 60 * (1 - Math.exp(-a / 45));
}

export function creationKit(rank: Rank): { base: number; free: number; cap: number } {
  const [lo, hi] = ATTR_BAND[rank] ?? ATTR_BAND.F;
  const mid = Math.round((lo + hi) / 2);
  return { base: lo, free: Math.max(0, 5 * (mid - lo)), cap: hi };
}

export function starterAttrs(rank: Rank, lean: string): Attributes {
  const [lo, hi] = ATTR_BAND[rank] ?? ATTR_BAND.F;
  const mid = Math.round((lo + hi) / 2);
  const attrs: Attributes = { forca: mid, agilidade: mid, vigor: mid, mente: mid, presenca: mid, mana: mid };
  if (lean === "caca" || lean === "Caçador") {
    attrs.forca = hi;
    attrs.mente = lo;
  } else if (lean === "contencao" || lean === "Contenção") {
    attrs.vigor = hi;
    attrs.agilidade = lo;
  } else if (lean === "rastreio" || lean === "Rastreio") {
    attrs.agilidade = hi;
    attrs.presenca = lo;
  } else if (lean === "presenca" || lean === "Presença") {
    attrs.presenca = hi;
    attrs.forca = lo;
  } else {
    attrs.mente = hi;
    attrs.presenca = hi;
    attrs.forca = lo;
    attrs.mana = hi;
  }
  return attrs;
}

export function allocSpent(attrs: Attributes, base: number): number {
  return ATTR_KEYS.reduce((sum, key) => sum + attrs[key], 0) - base * ATTR_KEYS.length;
}

export function attrCap(rank: Rank): number {
  return (ATTR_BAND[rank]?.[1] ?? 18) + 6;
}

export function walletCap(rank: Rank): number {
  const caps = [2000, 2700, 3600, 5000, 7000, 9500, 13000, 17000, 22000];
  return caps[RANKS.indexOf(rank)] ?? 2000;
}

export function skimPayout(current: number, gain: number, cap: number): { got: number; tax: number } {
  if (gain <= 0) return { got: 0, tax: 0 };
  const room = Math.max(0, cap - current);
  if (gain <= room) return { got: gain, tax: 0 };
  const tax = Math.round((gain - room) * 0.1);
  return { got: gain - tax, tax };
}

/** Discounts stack additively and stop at 10%. Constellation blessing is not in this number. */
export function shopRate(guild: GuildStanding, reputacao: number, presenca: number): number {
  let off = 0;
  if (reputacao >= 30) off += 0.04;
  if (guild === "membro") off += 0.08;
  if (presenca >= 45) off += 0.02;
  if (presenca >= 70) off += 0.02;
  return 1 - Math.min(0.1, off);
}

export function gearPrice(base: number, floor: number, guild: GuildStanding, reputacao: number, presenca: number): number {
  return Math.max(1, Math.round(priceAt(base, Math.max(1, floor)) * shopRate(guild, reputacao, presenca)));
}

export function farmRate(timesAlready: number): number {
  return [1, 0.6, 0.35, 0.2][Math.min(3, Math.max(0, timesAlready))] ?? 0.2;
}

export function canEnterRupture(hunter: Rank, gate: Rank): boolean {
  return RANKS.indexOf(hunter) >= RANKS.indexOf(gate);
}
