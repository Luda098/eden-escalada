import type { Attributes, Rank } from "@/eden/canon";
import { ADVENTURER_NAME, ADVENTURERS, type Adventurer } from "@/eden/figures";
import { CREATURES, SKILLS, creature, playerStats, type Creature } from "@/eden/world";

export interface FoeAttrs {
  forca: number;
  agilidade: number;
  vigor: number;
  mente: number;
  presenca: number;
}

export interface FoeState {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  threat: Rank;
  klass: string;
  attrs: FoeAttrs;
}

export interface CombatState {
  mode: "andar" | "caca" | "ruptura" | "recon" | "campo" | "emboscada";
  key: string;
  queue: string[];
  foe: FoeState;
  hp: number;
  maxHp: number;
  guard: boolean;
  mark: boolean;
  log: string[];
  drops: Record<string, number>;
  victory: boolean;
  defeat: boolean;
  opened: boolean;
  biome: string;
}

export interface Build {
  rank: Rank;
  level: number;
  equipped: string | null;
  attrs: Attributes;
  weaponAtk?: number;
  armorDef?: number;
}

function statsOf(built: Build) {
  return playerStats(built.rank, built.level, built.equipped, built.attrs, {
    weaponAtk: built.weaponAtk,
    armorDef: built.armorDef,
  });
}

export function foeIntent(id: string): { label: string; power: number } {
  if (id.includes("rei") || id.includes("comandante")) return { label: "Ordem de clã", power: 1.15 };
  if (id.includes("mamba") || id.includes("passaro")) return { label: "Bote rápido", power: 1 };
  if (id.includes("goblin")) return { label: "Lança", power: 1 };
  if (id.includes("leao") || id.includes("hiena") || id.includes("lobo")) return { label: "Mordida", power: 1 };
  return { label: "Golpe direto", power: 1 };
}

export function damageRange(atk: number, def: number, power: number): [number, number] {
  const min = Math.max(1, Math.round(atk * 0.9 * power - def * 0.45));
  const max = Math.max(1, Math.round(atk * 1.12 * power - def * 0.45));
  return [Math.min(min, max), Math.max(min, max)];
}

function foeFrom(c: Creature): FoeState {
  return {
    id: c.id,
    name: c.name,
    hp: c.hp,
    maxHp: c.hp,
    atk: c.atk,
    def: c.def,
    spd: c.spd,
    threat: c.threat,
    klass: "",
    attrs: {
      forca: c.atk,
      agilidade: c.spd,
      vigor: Math.max(1, Math.round(4 + c.def * 2)),
      mente: 6 + Math.round(c.spd / 5),
      presenca: c.society ? 8 : 4,
    },
  };
}

function tuneAdventurer(foe: FoeState, klass: Adventurer): FoeState {
  const next: FoeState = { ...foe, attrs: { ...foe.attrs }, klass, name: ADVENTURER_NAME[klass] };
  if (klass === "barbaro") {
    next.atk += 3;
    next.spd -= 1;
    next.hp += 8;
    next.maxHp += 8;
  } else if (klass === "ladino" || klass === "ladrao") {
    next.spd += klass === "ladrao" ? 5 : 4;
    next.atk += klass === "ladrao" ? 1 : -1;
    next.def = Math.max(0, next.def - (klass === "ladrao" ? 1 : 0));
  } else if (klass === "mago") {
    next.atk += 2;
    next.def = Math.max(0, next.def - 1);
    next.attrs.mente += 4;
  } else if (klass === "paladino") {
    next.def += 2;
    next.hp += 6;
    next.maxHp += 6;
  }
  next.spd = Math.max(1, next.spd);
  next.attrs.forca = next.atk;
  next.attrs.agilidade = next.spd;
  next.attrs.vigor = Math.max(1, Math.round(4 + next.def * 2));
  return next;
}

export function rollDrops(c: Creature, rand: () => number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const drop of c.drops) {
    if (rand() > drop.chance) continue;
    const span = drop.max - drop.min;
    const n = drop.min + (span > 0 ? Math.floor(rand() * (span + 1)) : 0);
    if (n > 0) out[drop.id] = (out[drop.id] ?? 0) + n;
  }
  return out;
}

function mergeDrops(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = (out[k] ?? 0) + v;
  return out;
}

export function startCombat(args: Build & {
  mode: CombatState["mode"];
  key: string;
  queue: string[];
  rand: () => number;
  biome?: string;
}): CombatState {
  const firstId = args.queue[0];
  if (!firstId) throw new Error("combate sem alvo");
  const stats = statsOf(args);
  let foe = foeFrom(creature(firstId));
  if (foe.id === "cacador-rival") {
    const klass = ADVENTURERS[Math.floor(args.rand() * ADVENTURERS.length)] ?? "guerreiro";
    foe = tuneAdventurer(foe, klass);
  }
  const state: CombatState = {
    mode: args.mode,
    key: args.key,
    queue: args.queue.slice(1),
    foe,
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    guard: false,
    mark: false,
    log: [`${foe.name} ocupa o lugar.`],
    drops: {},
    victory: false,
    defeat: false,
    opened: false,
    biome: args.biome ?? "campo",
  };
  if (foe.attrs.agilidade > stats.spd) {
    state.log.push("A agilidade dele leva a prioridade.");
    return enemyStrike(state, args, args.rand);
  }
  state.log.push("Sua agilidade segura a prioridade.");
  state.opened = true;
  return state;
}

function hit(atk: number, def: number, power: number, rand: () => number): number {
  const swing = 0.9 + rand() * 0.22;
  return Math.max(1, Math.round(atk * swing * power - def * 0.45));
}

function enemyStrike(state: CombatState, built: Build, rand: () => number): CombatState {
  if (state.defeat || state.victory) return state;
  const stats = statsOf(built);
  const intent = foeIntent(state.foe.id);
  let dmg = hit(state.foe.atk, stats.def, intent.power, rand);
  if (state.guard) dmg = Math.max(1, Math.round(dmg * 0.55));
  const hp = state.hp - dmg;
  const log = [...state.log, `${state.foe.name}: ${intent.label} acerta por ${dmg}.`];
  if (hp <= 0) {
    log.push("Você cai. O andar não foi concluído.");
    return { ...state, hp: 0, guard: false, log, defeat: true, opened: true };
  }
  return { ...state, hp, guard: false, log, opened: true };
}

export function playerAct(
  state: CombatState,
  action: "ataque" | "skill" | "pocao",
  skillId: string,
  built: Build,
  rand: () => number,
): CombatState {
  if (state.victory || state.defeat) return state;
  const stats = statsOf(built);
  const skill = action === "skill" ? SKILLS[skillId] : undefined;
  let next: CombatState = { ...state, log: [...state.log], foe: { ...state.foe } };
  if (action === "pocao") {
    const heal = Math.max(1, Math.round(next.maxHp * 0.35));
    next.hp = Math.min(next.maxHp, next.hp + heal);
    next.log.push(`Poção devolve ${heal}.`);
    return enemyStrike(next, built, rand);
  }
  if (skill?.kind === "guard") {
    next.guard = true;
    next.log.push("Você fecha a guarda. O próximo golpe chega pela metade.");
  } else if (skill?.kind === "mend") {
    const heal = Math.max(1, Math.round(next.maxHp * skill.power));
    next.hp = Math.min(next.maxHp, next.hp + heal);
    next.log.push(`Mão firme devolve ${heal}.`);
  } else if (skill?.kind === "mark") {
    next.mark = true;
    next.log.push(`Você marca ${next.foe.name}. O próximo ataque seu entra mais fundo.`);
  } else if (skill?.kind === "passive") {
    next.log.push("Isso não é um golpe.");
  } else {
    const marked = next.mark ? 1.35 : 1;
    const base = skill?.kind === "strike" ? skill.power : 1;
    const gamble = skill?.id === "sorte" || skill?.id === "moeda" ? (rand() < 0.34 ? 0.5 : 1.65) : 1;
    const dmg = hit(stats.atk, next.foe.def, base * marked * gamble, rand);
    next.foe.hp -= dmg;
    next.mark = false;
    next.log.push(`${skill ? skill.name : "Ataque"} causa ${dmg} em ${next.foe.name}.`);
  }
  if (next.foe.hp <= 0) {
    const beaten = creature(next.foe.id);
    next.drops = mergeDrops(next.drops, rollDrops(beaten, rand));
    next.log.push(`${next.foe.name} cai.`);
    const upcoming = next.queue[0];
    if (upcoming) {
      const foe = foeFrom(creature(upcoming));
      const intent = foeIntent(foe.id);
      const [lo, hi] = damageRange(foe.atk, stats.def, intent.power);
      next.queue = next.queue.slice(1);
      next.foe = foe;
      next.log.push(`${foe.name} entra. Intenção: ${intent.label}, ${lo}–${hi}.`);
      if (foe.attrs.agilidade > stats.spd) return enemyStrike(next, built, rand);
      return next;
    }
    next.victory = true;
    next.log.push("O claro fica seu, por este instante.");
    return next;
  }
  return enemyStrike(next, built, rand);
}

export function knownCreatures(): Creature[] {
  return CREATURES;
}