import type { Attributes } from "@/eden/canon";
import { attrCap } from "@/eden/progression";
import { playerStats } from "@/eden/world";

export type MoveId = "rapido" | "pesado" | "acumulo" | "reflexo";
export type Phase = "conv" | "tell" | "hit";
export type GoblinId = "leve" | "pesado" | "paladino" | "xama" | "rei" | "hiena";
export type ZoneId = "bosque" | "montanha" | "floresta";
export type ActId = "fisico" | "magico" | "defesa" | "barreira" | "skill";

export const BARRIER_COST = 6;
export const MAG_COST = 4;

export interface MoveSpec {
  tell: number;
  hit: number;
  power: number;
  label: string;
  hint: string;
}

export const MOVES: Record<MoveId, MoveSpec> = {
  rapido: { tell: 2080, hit: 624, power: 1.4, label: "Ataque rápido", hint: "Defesa física. Dá tempo de ler e responder." },
  pesado: { tell: 2880, hit: 768, power: 2.05, label: "Ataque pesado", hint: "Quebra a defesa física. Só a barreira." },
  acumulo: { tell: 3360, hit: 720, power: 2, label: "Acúmulo", hint: "O que ele tomar agora volta em dobro. Se cair, morre." },
  reflexo: { tell: 2880, hit: 704, power: 0.9, label: "Reflexão", hint: "Físico volta. Magia entra. Barreira corta o pulso." },
};

interface FoeSpec {
  name: string;
  hp: number;
  atk: number;
  def: number;
  mdef: number;
  /** Incoming hit multiplier. 1 = the formula stands. Pesado soaks so the heavy can land. */
  soak: number;
  chip: number;
  gap: number;
  /** Multiplier on the shared tell window. */
  wind: number;
  moves: MoveId[];
}

/** Floor-10 boss floor: every attribute at the rank C ceiling, doubled. HP is three times that body. */
export function kingStats(): { hp: number; atk: number; def: number; mdef: number } {
  const cap = attrCap("C") * 2;
  const attrs: Attributes = { forca: cap, agilidade: cap, vigor: cap, mente: cap, presenca: cap, mana: cap };
  const stats = playerStats("C", 10, null, attrs);
  const peerMag = 4 + cap * 0.55 + cap * 0.12;
  const def = Math.round(((stats.atk - stats.atk * 0.6) / 0.35) * 10) / 10;
  const mdef = Math.round(((peerMag * 0.4) / 0.2) * 10) / 10;
  return { hp: stats.maxHp * 3, atk: stats.atk, def, mdef };
}

const KING = kingStats();

export const FOES: Record<GoblinId, FoeSpec> = {
  leve: { name: "Goblin leve", hp: 40, atk: 7, def: 1, mdef: 1, soak: 1, chip: 0.26, gap: 1520, wind: 0.5, moves: ["rapido"] },
  pesado: { name: "Goblin pesado", hp: 76, atk: 12, def: 5, mdef: 5, soak: 0.58, chip: 0.2, gap: 2200, wind: 1, moves: ["pesado"] },
  paladino: { name: "Goblin paladino", hp: 104, atk: 8, def: 8, mdef: 8, soak: 1, chip: 0.216, gap: 2288, wind: 0.65, moves: ["acumulo"] },
  xama: { name: "Goblin xamã", hp: 64, atk: 8, def: 2, mdef: 2, soak: 1, chip: 0.14, gap: 2720, wind: 1, moves: ["reflexo"] },
  hiena: { name: "Hiena", hp: 48, atk: 9, def: 1, mdef: 1, soak: 1, chip: 0.3, gap: 1900, wind: 0.85, moves: ["rapido"] },
  rei: {
    name: "Rei goblin",
    hp: KING.hp,
    atk: KING.atk,
    def: KING.def,
    mdef: KING.mdef,
    soak: 1,
    chip: 0.42,
    gap: 1600,
    wind: 1,
    moves: ["rapido", "pesado", "acumulo", "reflexo"],
  },
};

export const SEQUENCES: Record<ZoneId, GoblinId[]> = {
  bosque: ["leve", "leve", "leve", "hiena", "hiena"],
  montanha: ["leve", "leve", "pesado"],
  floresta: ["leve", "leve", "pesado", "xama"],
};

export function posesOf(id: GoblinId): string[] {
  if (id === "rei") {
    return [
      "rei-conv",
      "rei-rapido",
      "rei-rapido-hit",
      "rei-pesado",
      "rei-pesado-hit",
      "rei-acumulo",
      "rei-acumulo-hit",
      "rei-reflexo",
      "rei-reflexo-hit",
    ];
  }
  return [`${id}-conv`, `${id}-tell`, `${id}-hit`];
}

export function posesForZone(zone: ZoneId): string[] {
  return [...new Set(SEQUENCES[zone].flatMap(posesOf))];
}

/** Floor 1 keeps the full caption. From floor 5 the hint drops; from 8 only the bar remains. */
export function tutorTier(floor: number): "full" | "name" | "quiet" {
  if (floor < 5) return "full";
  if (floor < 8) return "name";
  return "quiet";
}

export function zoneTitle(zone: ZoneId): string {
  if (zone === "montanha") return "Montanha";
  if (zone === "floresta") return "Floresta seca";
  return "Bosque";
}

export function zoneHabitat(zone: ZoneId): { src: string; position: string; dark: boolean } {
  if (zone === "montanha") return { src: "/eden/gauntlet.webp", position: "right center", dark: false };
  if (zone === "floresta") return { src: "/eden/gauntlet.webp", position: "center 38%", dark: true };
  return { src: "/eden/gauntlet.webp", position: "left bottom", dark: false };
}

export function manaPool(manaAttr: number): number {
  return 8 + Math.round(Math.max(0, manaAttr) * 2);
}

export function magicPower(manaAttr: number, mente: number): number {
  return 4 + Math.max(0, manaAttr) * 0.55 + Math.max(0, mente) * 0.12;
}

export interface LiveSkill {
  id: string;
  name: string;
  kind: "strike" | "guard" | "mark" | "mend";
  power: number;
}

export interface LiveFoe {
  id: GoblinId;
  name: string;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  mdef: number;
  soak: number;
  chip: number;
  gap: number;
  wind: number;
  moves: MoveId[];
  moveIndex: number;
  phase: Phase;
  timer: number;
  stored: number;
  /** Magic damage the climber landed during the king's reflection. */
  echo: number;
  /** 1, then ×1.2 each time a fast or heavy attack is blocked. */
  fury: number;
}

export interface LiveStart {
  zone: ZoneId;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  atk: number;
  def: number;
  mag: number;
  spd: number;
  crit: number;
  counters: string[];
  /** Arena: fight this one mob and nothing else. */
  only?: GoblinId;
}

export type RunFight = LiveStart;

export interface LiveState extends LiveStart {
  queue: GoblinId[];
  total: number;
  index: number;
  foe: LiveFoe;
  physUp: boolean;
  magUp: boolean;
  mark: boolean;
  swing: number;
  mendCd: number;
  /** Chip damage accumulated in the current conventional pose, so the log can count it. */
  chipSeen: number;
  log: string[];
  victory: boolean;
  defeat: boolean;
  shake: number;
  poseKey: string;
}

export function tellMs(foe: { id: GoblinId; wind: number }, move: MoveId): number {
  let wind = foe.wind;
  if (foe.id === "rei") {
    if (move === "rapido") wind = 0.5;
    else if (move === "acumulo") wind = 0.65;
    else wind = 1;
  }
  return Math.max(480, Math.round(MOVES[move].tell * wind));
}

export function poseOf(foe: LiveFoe): string {
  if (foe.id === "rei") {
    if (foe.phase === "conv") return "rei-conv";
    const move = moveOf(foe);
    return foe.phase === "hit" ? `rei-${move}-hit` : `rei-${move}`;
  }
  if (foe.phase === "conv") return `${foe.id}-conv`;
  if (foe.phase === "hit") return `${foe.id}-hit`;
  return `${foe.id}-tell`;
}

export function moveOf(foe: LiveFoe): MoveId {
  return foe.moves[foe.moveIndex % foe.moves.length];
}

function spawn(id: GoblinId): LiveFoe {
  const spec = FOES[id];
  const moveIndex = id === "rei" ? Math.floor(Math.random() * spec.moves.length) : 0;
  return {
    id,
    name: spec.name,
    hp: spec.hp,
    maxHp: spec.hp,
    atk: spec.atk,
    def: spec.def,
    mdef: spec.mdef,
    soak: spec.soak,
    chip: spec.chip,
    gap: spec.gap,
    wind: spec.wind,
    moves: spec.moves,
    moveIndex,
    phase: "conv",
    timer: Math.round(spec.gap * 0.85),
    stored: 0,
    echo: 0,
    fury: 1,
  };
}

function push(log: string[], line: string): string[] {
  return [...log, line].slice(-8);
}

function swingTime(kind: "phys" | "mag", spd: number): number {
  const base = kind === "phys" ? 512 : 656;
  const floor = kind === "phys" ? 336 : 432;
  return Math.max(floor, Math.round(base - spd * 6));
}

function hasCounter(s: LiveState, key: string): boolean {
  return (s.counters ?? []).includes(key);
}

export function createLive(input: LiveStart): LiveState {
  const seq = input.only ? [input.only] : SEQUENCES[input.zone];
  const foe = spawn(seq[0]);
  return {
    ...input,
    hp: Math.min(input.maxHp, Math.max(1, input.hp)),
    mana: Math.min(input.maxMana, Math.max(0, input.mana)),
    queue: seq.slice(1),
    total: seq.length,
    index: 1,
    foe,
    physUp: false,
    magUp: false,
    mark: false,
    swing: 0,
    mendCd: 0,
    chipSeen: 0,
    crit: input.crit ?? 0,
    counters: input.counters ?? [],
    log: [`${foe.name} entra.`],
    victory: false,
    defeat: false,
    shake: 0,
    poseKey: poseOf(foe),
  };
}

function hurt(s: LiveState, amount: number, line: string): LiveState {
  if (amount <= 0) return { ...s, log: push(s.log, line) };
  const hp = Math.max(0, s.hp - amount);
  const next: LiveState = { ...s, hp, shake: s.shake + 1, log: push(s.log, line) };
  if (hp <= 0) return { ...next, hp: 0, defeat: true };
  return next;
}

function advance(s: LiveState, line: string): LiveState {
  const [nextId, ...rest] = s.queue;
  if (!nextId) {
    return { ...s, victory: true, queue: [], log: push(s.log, line) };
  }
  const foe = spawn(nextId);
  return {
    ...s,
    queue: rest,
    index: s.index + 1,
    foe,
    physUp: false,
    magUp: false,
    mark: false,
    chipSeen: 0,
    log: push(push(s.log, line), `${foe.name} entra.`),
    poseKey: poseOf(foe),
  };
}

function strikeFoe(s: LiveState, dmg: number, line: string, physical: boolean): LiveState {
  const move = moveOf(s.foe);
  if (physical && s.foe.phase === "tell" && move === "reflexo" && !hasCounter(s, "reflexo")) {
    const back = Math.max(1, Math.round(dmg * 0.5));
    return hurt(s, back, `A reflexão devolve ${back}.`);
  }
  if (physical && s.foe.phase === "tell" && move === "reflexo" && hasCounter(s, "reflexo")) {
    line = `A reflexão não devolve. ${line}`;
  } else if (s.foe.phase === "tell" && move === "acumulo" && hasCounter(s, "acumulo")) {
    line = `O acúmulo não guarda. ${line}`;
  }
  const storeHit = s.foe.phase === "tell" && move === "acumulo" && !hasCounter(s, "acumulo");
  const stored = storeHit ? s.foe.stored + dmg : s.foe.stored;
  const echo =
    !physical && s.foe.id === "rei" && s.foe.phase === "tell" && move === "reflexo" ? s.foe.echo + dmg : s.foe.echo;
  const hp = s.foe.hp - dmg;
  const foe: LiveFoe = { ...s.foe, hp: Math.max(0, hp), stored, echo };
  const next: LiveState = { ...s, foe, mark: false, log: push(s.log, line) };
  if (hp <= 0) return advance(next, `${foe.name} cai.`);
  return next;
}

function resolveHit(s: LiveState): LiveState {
  const move = moveOf(s.foe);
  const spec = MOVES[move];
  const king = s.foe.id === "rei";
  const fury = s.foe.fury || 1;
  let dmg = 0;
  let line = "";
  let blocked = false;
  if (move === "rapido") {
    if (hasCounter(s, "rapido")) {
      line = "A habilidade anula o corte rápido.";
      blocked = true;
    } else if (s.physUp || s.magUp) {
      line = "A defesa segura o corte rápido.";
      blocked = true;
    } else {
      dmg = Math.max(1, Math.round(s.foe.atk * fury * spec.power - s.def * 0.25));
      line = `O corte rápido entra: ${dmg}.`;
    }
  } else if (move === "pesado") {
    if (hasCounter(s, "pesado")) {
      line = "A habilidade anula o golpe pesado.";
      blocked = true;
    } else if (s.magUp) {
      line = "A barreira segura o golpe pesado.";
      blocked = true;
    } else {
      dmg = Math.max(1, Math.round(s.foe.atk * fury * spec.power));
      line = s.physUp ? `A defesa física quebra. ${dmg}.` : `O golpe pesado entra: ${dmg}.`;
    }
  } else if (move === "acumulo") {
    const mult = king ? 3 : 2;
    if (s.foe.stored <= 0) line = "Ele fecha a guarda e não tem o que devolver.";
    else {
      dmg = Math.max(1, Math.round(s.foe.stored * mult * (king ? fury : 1)));
      line = king ? `O acúmulo volta em triplo: ${dmg}.` : `O acúmulo volta em dobro: ${dmg}.`;
    }
  } else if (king) {
    const raw = Math.round(s.foe.echo * 0.6 * fury);
    if (s.magUp) line = "A barreira corta a devolução.";
    else if (raw <= 0) line = "A reflexão fecha. Não houve magia para devolver.";
    else {
      dmg = raw;
      line = `Sessenta por cento da magia volta: ${dmg}.`;
    }
  } else if (s.magUp) line = "A barreira corta o pulso mágico.";
  else {
    dmg = Math.max(1, Math.round(s.foe.atk * spec.power));
    line = s.physUp ? `A guarda física não entra. O pulso acerta: ${dmg}.` : `O pulso mágico acerta: ${dmg}.`;
  }
  let foe: LiveFoe = { ...s.foe, phase: "hit", timer: spec.hit, stored: 0, echo: 0 };
  if (king && blocked && (move === "rapido" || move === "pesado")) {
    foe = { ...foe, fury: Math.round(fury * 1.2 * 100) / 100 };
    line = `${line} Ele fica 20% mais forte.`;
  }
  const posed: LiveState = { ...s, foe, physUp: false, magUp: false, chipSeen: 0, poseKey: poseOf(foe) };
  if (dmg > 0) return hurt(posed, dmg, line);
  return { ...posed, log: push(posed.log, line) };
}

export function tick(s: LiveState, dt: number): LiveState {
  if (s.victory || s.defeat) return s;
  const step = Math.min(80, Math.max(0, dt));
  let next: LiveState = {
    ...s,
    foe: { ...s.foe },
    swing: Math.max(0, s.swing - step),
    mendCd: Math.max(0, s.mendCd - step),
  };
  if (next.foe.phase === "conv" && !hasCounter(next, "chip")) {
    const soften = 1 - Math.min(0.4, next.def * 0.025);
    const loss = next.foe.chip * 8 * (step / 1000) * soften;
    const hp = next.hp - loss;
    const seen = (next.chipSeen || 0) + loss;
    let log = next.log;
    const whole = Math.floor(seen);
    if (whole >= 1) {
      const line = `Dano contínuo: ${whole}.`;
      log = log[log.length - 1]?.startsWith("Dano contínuo") ? [...log.slice(0, -1), line] : push(log, line);
    }
    next = { ...next, hp, chipSeen: seen, log };
    if (next.hp <= 0) return { ...next, hp: 0, defeat: true };
  }
  const foe: LiveFoe = { ...next.foe, timer: next.foe.timer - step };
  next = { ...next, foe };
  if (foe.timer > 0) return next;
  if (foe.phase === "conv") {
    const moveIndex = foe.id === "rei" ? Math.floor(Math.random() * foe.moves.length) : foe.moveIndex;
    const telling: LiveFoe = {
      ...foe,
      moveIndex,
      phase: "tell",
      timer: tellMs(foe, foe.moves[moveIndex % foe.moves.length]),
      stored: 0,
      echo: 0,
    };
    const spec = MOVES[telling.moves[telling.moveIndex % telling.moves.length]];
    return {
      ...next,
      foe: telling,
      physUp: false,
      magUp: false,
      chipSeen: 0,
      poseKey: poseOf(telling),
      log: push(next.log, `${foe.name} muda de postura: ${spec.label}.`),
    };
  }
  if (foe.phase === "tell") return resolveHit(next);
  const back: LiveFoe = {
    ...foe,
    phase: "conv",
    timer: foe.gap,
    moveIndex: foe.id === "rei" ? foe.moveIndex : foe.moveIndex + 1,
    stored: 0,
    echo: 0,
  };
  return {
    ...next,
    foe: back,
    physUp: false,
    magUp: false,
    chipSeen: 0,
    poseKey: poseOf(back),
    log: push(next.log, "O dano contínuo volta."),
  };
}

function physical(s: LiveState, power: number): LiveState {
  if (s.swing > 0) return { ...s, log: push(s.log, "Ainda no gesto.") };
  const marked = s.mark ? 1.35 : 1;
  let dmg = Math.max(1, Math.round((s.atk - s.foe.def * 0.35) * marked * power * (s.foe.soak || 1)));
  let line = `Golpe físico: ${dmg}.`;
  if ((s.crit ?? 0) > 0 && Math.random() < s.crit) {
    dmg = Math.max(1, Math.round(dmg * 1.5));
    line = `Crítico: ${dmg}.`;
  }
  const armed: LiveState = { ...s, swing: swingTime("phys", s.spd) };
  return strikeFoe(armed, dmg, line, true);
}

export function act(s: LiveState, kind: ActId, skill?: LiveSkill): LiveState {
  if (s.victory || s.defeat) return s;
  if (kind === "defesa" || (kind === "skill" && skill?.kind === "guard")) {
    if (s.foe.phase !== "tell") return { ...s, log: push(s.log, "Cedo. Espera a postura mudar.") };
    if (s.physUp) return { ...s, log: push(s.log, "A guarda já está no ar.") };
    return { ...s, physUp: true, log: push(s.log, "Defesa física no ar.") };
  }
  if (kind === "barreira") {
    if (s.foe.phase !== "tell") return { ...s, log: push(s.log, "Cedo. Espera a postura mudar.") };
    if (s.magUp) return { ...s, log: push(s.log, "A barreira já está no ar.") };
    if (s.mana < BARRIER_COST) return { ...s, log: push(s.log, "Mana insuficiente para a barreira.") };
    return { ...s, mana: s.mana - BARRIER_COST, magUp: true, log: push(s.log, "Barreira no ar.") };
  }
  if (kind === "skill" && skill?.kind === "mark") {
    if (s.mark) return { ...s, log: push(s.log, "A marca já está no alvo.") };
    return { ...s, mark: true, log: push(s.log, `${skill.name}. O próximo golpe entra mais.`) };
  }
  if (kind === "skill" && skill?.kind === "mend") {
    if (s.mendCd > 0) return { ...s, log: push(s.log, "A mão ainda não volta.") };
    const heal = Math.max(1, Math.round(s.maxHp * skill.power));
    const hp = Math.min(s.maxHp, s.hp + heal);
    return { ...s, hp, mendCd: 4000, log: push(s.log, `${skill.name}. +${heal}.`) };
  }
  if (kind === "magico") {
    if (s.swing > 0) return { ...s, log: push(s.log, "Ainda no gesto.") };
    if (s.mana < MAG_COST) return { ...s, log: push(s.log, "Mana insuficiente.") };
    const marked = s.mark ? 1.35 : 1;
    const dmg = Math.max(1, Math.round((s.mag - s.foe.mdef * 0.2) * marked * (s.foe.soak || 1)));
    const armed: LiveState = { ...s, mana: s.mana - MAG_COST, swing: swingTime("mag", s.spd) };
    return strikeFoe(armed, dmg, `Magia: ${dmg}.`, false);
  }
  let power = 1;
  if (kind === "skill" && skill?.kind === "strike") {
    power = skill.power;
    if (skill.id === "sorte" || skill.id === "moeda") power *= 0.45 + Math.random() * 1.2;
  }
  return physical(s, power);
}
