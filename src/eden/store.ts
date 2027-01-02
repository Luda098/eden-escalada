import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  clamp,
  EMPTY_DRAFT,
  EMPTY_RUN,
  guildVerdict,
  isMoscow,
  motiveForFloor,
  motiveLabel,
  type AttrKey,
  type Attributes,
  type Climber,
  type Draft,
  type GearSlot,
  type GuildStanding,
  type LogEntry,
  type NpcSheet,
  type PatronMotive,
  type Rank,
  rankIndex,
} from "@/eden/canon";
import { sceneFor, type Choice } from "@/eden/scenes";
import type { CombatState } from "@/eden/combat";
import { playerAct, startCombat } from "@/eden/combat";
import { starById, type StarId } from "@/eden/constellations";
import { QUESTIONS, SKILL_CYCLE, quizResult } from "@/eden/questions";
import { ATTR_BAND, addXp, allocSpent, attrCap, canEnterRupture, creationKit, farmRate, floorReward, rankPower, skimPayout, starterAttrs, walletCap } from "@/eden/progression";
import { asCrafted, emptyEquipment, fitsSlot, gearOf, inferiorOf, orderFrom, payForge, quote, SHOP } from "@/eden/craft";
import { DEFAULT_SETTINGS, normalizeSettings, vibrate, type MesaSettings } from "@/eden/feel";
import { biomeOf } from "@/eden/figures";
import { alchemyById, alchemyIngredients, crudeById, herbById, matById, sellPrice, stallSeed, stallStock, stockAsCrafted, stockById } from "@/eden/stock";
import { manaPool, magicPower, zoneTitle, SEQUENCES, type GoblinId, type RunFight, type ZoneId } from "@/eden/live";
import { arenaStart } from "@/eden/arena";
import { pushCarried } from "@/eden/carry";
import { applyPassives, NODES, nextSkillCost } from "@/eden/skills";
import {
  DESCANSO_ACAMPAMENTO,
  DESCANSO_CURTO,
  OURO_POR_PATRONO,
  POCAO_COMUM,
  QUARTO,
  REFEICAO,
  REPARO_EMERGENCIA,
  ouroNoAndar,
  patronoEncomenda,
  patronoMissao,
  reparoEquipamento,
  taxaMissao,
  vendaEquipamento,
} from "@/eden/money";
import { deleteCampaign, loadCampaign, readCampaigns, saveCampaign } from "@/eden/saves";
import {
  FORGE,
  ITEMS,
  RUPTURES,
  SITES,
  SKILLS,
  STALL,
  liveCounters,
  makeBoard,
  makeNpcs,
  playerStats,
  reconDef,
  talkLine,
} from "@/eden/world";

export type Screen =
  | "title"
  | "awaken"
  | "board"
  | "tower"
  | "floor"
  | "aftermath"
  | "habitat"
  | "rank"
  | "guilds"
  | "hearing"
  | "market"
  | "outside"
  | "breach"
  | "relations"
  | "stars"
  | "settings"
  | "open"
  | "wipe"
  | "patron"
  | "combat"
  | "guildhall"
  | "forge"
  | "place"
  | "extract"
  | "fauna"
  | "recon"
  | "ruptures"
  | "sheet"
  | "social"
  | "wild"
  | "tavern"
  | "saves"
  | "about"
  | "tower-shop"
  | "gold-shop"
  | "herbalist"
  | "alchemist"
  | "business"
  | "local"
  | "arena";

export type WildId = "mina" | "mata" | "caca";
export type Career = "padrao" | "aleatoria";
export type WorldSide = "torre" | "fora";
export type HubTab = "local" | "guild" | "sheet" | "social";

export interface HubMemory {
  local: Screen;
  guild: Screen;
  sheet: Screen;
  social: Screen;
}

export interface Pulse {
  id: string;
  kind: "xp" | "item" | "patronus" | "energy" | "level" | "rank";
  title: string;
  detail: string;
  tone: "gain" | "spend" | "alert" | "error";
  key: string;
  amount: number | null;
  priority: number;
  hold: number;
  stamp: number;
}

export interface LevelBanner {
  title: string;
  line: string;
}

export interface Resolution {
  floor: number;
  choiceLabel: string;
  lines: string[];
  rankFrom?: Rank;
  rankTo?: Rank;
  relicName?: string;
}

interface EdenData {
  climber: Climber | null;
  screen: Screen;
  origin: "title" | "board";
  draft: Draft;
  awakenStep: number;
  activeFloor: number | null;
  habitatFloor: number | null;
  resolution: Resolution | null;
  pendingMotive: PatronMotive | null;
  handoffId: string | null;
  reducedMotion: boolean;
  wipeIntent: "new" | "erase" | "demo" | "random";
  error: string;
  quizAnswers: number[];
  rolledSkill: string;
  skillRerolled: boolean;
  rolledStar: string;
  rolledRank: Rank | null;
  career: Career;
  side: WorldSide;
  hubTab: HubTab;
  hubMemory: HubMemory;
  leavePrompt: HubTab | null;
  activeSlotId: string | null;
  settings: MesaSettings;
  alloc: Attributes | null;
  combat: CombatState | null;
  runFight: RunFight | null;
  placeId: string | null;
  recon: { id: string; step: number; severity: number; missionId: string } | null;
  pulses: Pulse[];
  banner: LevelBanner | null;
  wild: WildId | null;
  arena: boolean;
}

interface EdenActions {
  rehydrateSafe: () => void;
  open: (screen: Screen) => void;
  back: () => void;
  setDraft: (patch: Partial<Draft>) => void;
  beginNew: () => void;
  playDemo: () => void;
  continueClimb: () => void;
  setAwakenStep: (step: number) => void;
  confirmAwaken: () => void;
  enterNext: () => void;
  startRun: (zone: ZoneId) => void;
  restCamp: () => void;
  finishRun: (result: { victory: boolean; hp: number; mana: number }) => void;
  openHabitat: (floor: number) => void;
  choose: (choiceId: string) => void;
  resolvePatron: (accept: boolean) => void;
  requestHearing: () => void;
  acceptGuild: () => void;
  declineGuild: () => void;
  acknowledgeNation: () => void;
  setHandoff: (id: string | null) => void;
  giveRelic: (id: string, person: string, unawakened: boolean) => void;
  leaveAmong: (close: boolean) => void;
  resolveBreach: (close: boolean) => void;
  toggleMotion: () => void;
  askWipe: (intent: "new" | "erase" | "demo") => void;
  confirmWipe: () => void;
  clearError: () => void;
  answerQuiz: (choice: number) => void;
  rerollSkill: () => void;
  beginCareer: (mode: Career) => void;
  rollCareer: () => void;
  enterNode: (id: string) => void;
  workWild: () => void;
  orderTavern: (kind: "drink" | "meal" | "room") => void;
  sellGoods: (id: string) => void;
  sleepNight: (paid: boolean) => void;
  sitWith: (id: string) => void;
  dismissBanner: () => void;
  expirePulse: (id: string) => void;
  openCampo: () => void;
  openPlace: (id: string) => void;
  extractAt: (siteId: string) => void;
  acceptMission: (id: string) => void;
  turnInMission: () => void;
  beginRecon: () => void;
  chooseRecon: (index: number) => void;
  startRupture: (id: string) => void;
  combatAct: (action: "ataque" | "skill" | "pocao", skillId?: string) => void;
  fleeCombat: () => void;
  finishCombat: () => void;
  buyForge: (id: string) => void;
  equipItem: (id: string) => void;
  talkTo: (id: string, tone: "aberto" | "seco") => void;
  startHunt: () => void;
  openHub: (screen: Screen) => void;
  askLeave: (tab: HubTab) => void;
  cancelLeave: () => void;
  leaveTower: () => void;
  buyPotion: () => void;
  restNow: () => void;
  repairBody: () => void;
  trainAttr: (key: AttrKey) => void;
  moveAttr: (from: AttrKey, to: AttrKey) => void;
  prepareAlloc: () => void;
  nudgeAlloc: (key: AttrKey, dir: number) => void;
  learnSkill: (id: string) => void;
  placeOrder: (pieceId: string, focusId: string, extras: { reforco: boolean; acabamento: boolean }) => void;
  deliverOrder: () => void;
  buyShop: (id: string) => void;
  equipSlot: (slot: GearSlot, id: string | null) => void;
  loadSlot: (id: string) => void;
  deleteSlot: (id: string) => void;
  saveNow: () => void;
  setSettings: (patch: Partial<MesaSettings>) => void;
  buyStock: (id: string) => void;
  buyCrude: (id: string) => void;
  syncStall: () => void;
  buyStall: (id: string) => void;
  sellStall: (id: string) => void;
  buyHerb: (id: string) => void;
  useHerb: (id: string) => void;
  buyAlchemy: (id: string) => void;
  useAlchemy: (id: string) => void;
  exchangeGold: (dir: "to-patronus" | "to-ouro", amount?: number) => void;
  offerStar: (amount: number) => void;
  sellStock: (id: string) => void;
  repairGear: (id: string) => void;
  startArena: (id: GoblinId) => void;
  finishArena: () => void;
}

export type EdenState = EdenData & EdenActions;

const WORLD: Screen[] = ["rank", "guilds", "market", "stars", "settings", "open", "saves", "about"];

let seq = 0;
function uid(): string {
  seq += 1;
  return `${Date.now().toString(36)}-${seq}`;
}

function log(floor: number, text: string): LogEntry {
  return { id: uid(), floor, text };
}

function blankNpcBits(n: NpcSheet): NpcSheet {
  const opinion = typeof n.opinion === "number" ? n.opinion : Math.max(-100, Math.min(100, (n.relation ?? 10) - 15));
  return {
    ...n,
    opinion,
    relation: opinion,
    trait: n.trait || "mão firme",
    hook: n.hook || "deve um favor pequeno a alguém do campo",
  };
}

export function migrateClimber(raw: Climber): Climber {
  const rank = raw.rank || "F";
  const seeded = raw.attrs ?? starterAttrs(rank, raw.className || "caca");
  const drafted: Climber = {
    ...raw,
    rank,
    level: raw.level || 1,
    xp: raw.xp || 0,
    patronus: raw.patronus || 0,
    ouro: raw.ouro || 0,
    fragmentos: raw.fragmentos || 0,
    reputacao: raw.reputacao || 0,
    potions: raw.potions || 0,
    attrs: { ...seeded, mana: typeof seeded.mana === "number" ? seeded.mana : (ATTR_BAND[rank]?.[0] ?? 10) },
    farmCounts: raw.farmCounts ?? {},
    skillIds: raw.skillIds?.length ? raw.skillIds : ["flanco"],
    inventory: raw.inventory ?? {},
    equipped: raw.equipped ?? null,
    npcs: (raw.npcs ?? []).map(blankNpcBits),
    boardDay: raw.boardDay ?? "",
    missions: raw.missions ?? [],
    activeMissionId: raw.activeMissionId ?? null,
    missionProgress: raw.missionProgress ?? 0,
    doneMissionIds: raw.doneMissionIds ?? [],
    flags: raw.flags ?? [],
    relics: raw.relics ?? [],
    log: raw.log ?? [],
    contacts: raw.contacts ?? [],
    patrons: raw.patrons ?? [],
    patronId: raw.patronId ?? null,
    energy: typeof raw.energy === "number" ? raw.energy : 100,
    maxEnergy: raw.maxEnergy || 100,
    day: raw.day || 1,
    hour: typeof raw.hour === "number" ? ((raw.hour % 24) + 24) % 24 : 8,
    mealsLeft: typeof raw.mealsLeft === "number" ? raw.mealsLeft : 2,
    drinksLeft: typeof raw.drinksLeft === "number" ? raw.drinksLeft : 3,
    talked: raw.talked ?? [],
    deeds: raw.deeds || 0,
    restedWorks: raw.restedWorks || 0,
    where: raw.where ?? null,
    skillPoints: typeof raw.skillPoints === "number" ? raw.skillPoints : Math.max(0, (raw.level || 1) - 1),
    equipment: raw.equipment ?? emptyEquipment(raw.equipped ?? null),
    crafted: raw.crafted ?? {},
    commission: raw.commission ?? null,
    run: raw.run ?? { ...EMPTY_RUN, bosque: (raw.floor || 0) >= 1, montanha: (raw.floor || 0) >= 1, floresta: (raw.floor || 0) >= 1, rei: (raw.floor || 0) >= 1 },
    vitals: raw.vitals ?? null,
    ailments: raw.ailments ?? [],
    tempAttrs: raw.tempAttrs ?? {},
    stallRoll: raw.stallRoll || 0,
    stallSeed: typeof raw.stallSeed === "number" ? raw.stallSeed : -1,
    stallLeft: raw.stallLeft ?? null,
    knownFoes: raw.knownFoes ?? [],
    missionPays: raw.missionPays || 0,
  };
  return tuneStamina(drafted);
}

function withItems(inv: Record<string, number>, add: Record<string, number>): Record<string, number> {
  const next = { ...inv };
  for (const [id, n] of Object.entries(add)) next[id] = (next[id] ?? 0) + n;
  return next;
}

function takeItems(inv: Record<string, number>, cost: { id: string; count: number }[]): Record<string, number> | null {
  const next = { ...inv };
  for (const part of cost) {
    if ((next[part.id] ?? 0) < part.count) return null;
  }
  for (const part of cost) next[part.id] = (next[part.id] ?? 0) - part.count;
  return next;
}

function ensureBoard(c: Climber): Climber {
  let held = c;
  if (held.commission && (held.day || 1) > held.commission.dueDay) {
    pushPulse({ kind: "energy", title: "Prazo", detail: "o ferreiro apagou a encomenda" });
    held = pushLog({ ...held, commission: null }, log(held.floor, "O prazo acabou. O ferreiro apagou o que estava anotado."));
  }
  const day = `dia-${held.day || 1}`;
  let next = held;
  if (c.boardDay !== day) {
    next = { ...next, farmCounts: {} };
  }
  if (next.boardDay === day && next.missions.length > 0) return next;
  const fresh = makeBoard(day, next.name);
  const active = next.missions.find((m) => m.id === next.activeMissionId);
  const missions = active && !fresh.some((m) => m.id === active.id) ? [active, ...fresh] : fresh;
  return { ...next, boardDay: day, missions };
}

function ensureNpcs(c: Climber): Climber {
  if (c.npcs.length > 0) return c;
  return { ...c, npcs: makeNpcs(c.name) };
}

function blankBody() {
  return {
    patronId: null as string | null,
    energy: 100,
    maxEnergy: 100,
    day: 1,
    hour: 8,
    mealsLeft: 2,
    drinksLeft: 3,
    talked: [] as string[],
    deeds: 0,
    restedWorks: 0,
  };
}

function emptyBody() {
  return {
    ...blankBody(),
    where: null as string | null,
    skillPoints: 0,
    equipment: emptyEquipment(null),
    crafted: {} as Climber["crafted"],
    commission: null as Climber["commission"],
    run: { ...EMPTY_RUN },
    vitals: null as Climber["vitals"],
    ouro: 0,
  };
}

interface PulseSeed {
  kind: Pulse["kind"];
  title: string;
  detail: string;
}

let staged: { pulses: PulseSeed[]; banner: LevelBanner | null } | null = null;

function grant(
  c: Climber,
  xp: number,
  patronus: number,
  drops: Record<string, number>,
  line: string,
  bonus?: { fragmentos?: number; reputacao?: number },
): Climber {
  const gained = addXp(c.rank, c.level, c.xp, xp);
  const skim = skimPayout(c.patronus, patronus, walletCap(c.rank));
  let next: Climber = {
    ...c,
    rank: gained.rank,
    level: gained.level,
    xp: gained.xp,
    patronus: c.patronus + skim.got,
    fragmentos: Math.min(99, c.fragmentos + (bonus?.fragmentos ?? 0)),
    reputacao: c.reputacao + (bonus?.reputacao ?? 0),
    inventory: withItems(c.inventory, drops),
    skillPoints: (c.skillPoints || 0) + gained.notes.length,
  };
  next = pushLog(next, log(next.floor, line));
  if (skim.tax > 0) {
    next = pushLog(next, log(next.floor, `Acima do teto de ${walletCap(c.rank)} patronus, a guarda fica com ${skim.tax}.`));
  }
  for (const note of gained.notes) next = pushLog(next, log(next.floor, note));
  const seeds: PulseSeed[] = [];
  if (xp > 0) seeds.push({ kind: "xp", title: `+${xp}`, detail: "experiência" });
  if (skim.got > 0) seeds.push({ kind: "patronus", title: `+${skim.got}`, detail: "patronos" });
  for (const [id, n] of Object.entries(drops)) {
    if (n > 0) seeds.push({ kind: "item", title: ITEMS[id]?.name ?? id, detail: `×${n}` });
  }
  let banner: LevelBanner | null = null;
  if (next.rank !== c.rank) banner = { title: next.rank, line: `A letra sobe. Você é rank ${next.rank}. Um ponto de habilidade. O próximo nível custa mais.` };
  else if (next.level !== c.level) {
    banner = { title: `Nível ${next.level}`, line: `O corpo registra a subida. Ainda rank ${next.rank}. Um ponto de habilidade.` };
  }
  staged = { pulses: seeds, banner };
  return next;
}

function publish(climber: Climber, extra: Partial<EdenState> = {}) {
  const fx = staged;
  staged = null;
  const prev = useEden.getState();
  useEden.setState({ ...extra, climber, banner: fx?.banner ?? prev.banner });
  if (fx) for (const seed of fx.pulses) pushPulse(seed);
  if (fx?.banner) vibrate(useEden.getState().settings ?? DEFAULT_SETTINGS, "level");
}

function spendPatrono(c: Climber, price: number, detail: string): Climber | null {
  if (price <= 0) return c;
  if (c.patronus < price) {
    pushPulse({ kind: "patronus", title: "Sem patrono", detail });
    return null;
  }
  pushPulse({ kind: "patronus", title: `−${price}`, detail: "patronos" });
  return { ...c, patronus: c.patronus - price };
}

function spendOuro(c: Climber, price: number, detail: string): Climber | null {
  if (price <= 0) return c;
  if ((c.ouro || 0) < price) {
    pushPulse({ kind: "energy", title: "Sem ouro", detail });
    return null;
  }
  pushPulse({ kind: "energy", title: `−${price}`, detail: "ouros" });
  return { ...c, ouro: (c.ouro || 0) - price };
}

function noteFirstFoes(c: Climber, ids: string[]): Climber {
  const known = new Set(c.knownFoes ?? []);
  const fresh = [...new Set(ids)].filter((id) => id && !known.has(id));
  if (fresh.length === 0) return c;
  const bonus = fresh.length * 5;
  pushPulse({ kind: "patronus", title: `+${bonus}`, detail: "primeira caça" });
  return { ...c, knownFoes: [...known, ...fresh], patronus: c.patronus + bonus };
}

function payGuild(c: Climber, mission: { kind: "coleta" | "caca" | "reconhecimento"; cadence: string }): { climber: Climber; pay: number } {
  const base = patronoMissao(mission.kind, mission.cadence);
  const pay = Math.max(1, Math.round(base * taxaMissao(c.missionPays || 0)));
  return { climber: { ...c, missionPays: (c.missionPays || 0) + 1 }, pay };
}

function fameOf(c: Climber): number {
  return rankIndex(c.rank) * 10 + (c.deeds || 0) + (c.patronId ? 8 : 0) + c.patrons.length * 4;
}

function ambushChance(fame: number): number {
  return Math.min(0.46, 0.05 + fame * 0.004);
}

function ambushFoe(c: Climber): string {
  const roll = Math.random();
  if (roll < 0.42) return "cacador-rival";
  const ri = rankIndex(c.rank);
  if (ri >= 4 && roll > 0.82) return "goblin-evoluido";
  if (ri >= 2) return "goblin-guerreiro";
  return "goblin-batedor";
}

const NODE: Record<string, { cost: number; screen: Screen; town: boolean; wild?: WildId }> = {
  mina: { cost: 8, screen: "wild", town: false, wild: "mina" },
  mata: { cost: 8, screen: "wild", town: false, wild: "mata" },
  caca: { cost: 8, screen: "wild", town: false, wild: "caca" },
  forja: { cost: 6, screen: "forge", town: true },
  guilda: { cost: 6, screen: "guildhall", town: true },
  mercado: { cost: 6, screen: "market", town: true },
  taberna: { cost: 6, screen: "tavern", town: true },
};

const LABOR: Record<WildId, number> = { mina: 16, mata: 12, caca: 18 };

function staminaMax(vigor: number): number {
  return 80 + Math.max(0, Math.round(vigor)) * 4;
}

function tuneStamina(c: Climber, oldMax?: number): Climber {
  const max = staminaMax(builtOf(c).attrs.vigor);
  const prev = oldMax ?? (c.maxEnergy || max);
  const current = typeof c.energy === "number" ? c.energy : max;
  const energy = current >= prev ? max : Math.max(0, Math.min(current, max));
  return { ...c, energy, maxEnergy: max };
}

function fillStamina(c: Climber): Climber {
  const max = staminaMax(builtOf(c).attrs.vigor);
  return { ...c, energy: max, maxEnergy: max };
}

function noteStamina(before: Climber, next: Climber): Climber {
  const tuned = tuneStamina(next, before.maxEnergy);
  if (tuned.maxEnergy > before.maxEnergy) {
    pushPulse({ kind: "energy", title: `Fôlego máximo aumentou para ${tuned.maxEnergy}`, detail: "" });
  }
  return tuned;
}

function restGain(c: Climber): number {
  return 20 + Math.max(0, Math.round(builtOf(c).attrs.vigor)) * 2;
}

interface PulseSeed {
  kind: Pulse["kind"];
  title: string;
  detail: string;
}

function toneOf(seed: PulseSeed): Pulse["tone"] {
  const title = seed.title;
  if (/^sem\b/i.test(title) || title.startsWith("Faltam") || title === "Nada disso") return "error";
  if (
    title.startsWith("+") ||
    title.startsWith("Fôlego") ||
    title === "Salvo" ||
    title === "Descanso" ||
    (seed.kind === "item" && /^[×xX]/.test(seed.detail))
  ) {
    return "gain";
  }
  if (title.startsWith("−") || title.startsWith("-") || seed.detail.startsWith("−") || seed.detail.startsWith("-")) return "spend";
  return "alert";
}

function keyOf(seed: PulseSeed): string {
  if (seed.title === "Sem fôlego") return "sem-folego";
  if (seed.title.startsWith("Sem ") || seed.title.startsWith("Faltam") || seed.title === "Nada disso") return `err:${seed.title}`;
  if (seed.title.startsWith("Fôlego máximo")) return "stamina-max";
  if (seed.kind === "xp") return "gain:xp";
  if (seed.kind === "item" && /^[×xX]/.test(seed.detail)) return `gain:item:${seed.title}`;
  if (seed.kind === "item" && /^[−-]/.test(seed.detail)) return `spend:item:${seed.title}`;
  if (seed.kind === "patronus" && seed.title.startsWith("+")) return `gain:patronus:${seed.detail}`;
  if (seed.kind === "patronus" && (seed.title.startsWith("−") || seed.title.startsWith("-"))) return `spend:patronus:${seed.detail}`;
  if (/^[+−-]/.test(seed.title)) return `n:${seed.kind}:${seed.detail}`;
  return `${seed.kind}:${seed.title}:${seed.detail}`;
}

function amountOf(seed: PulseSeed): number | null {
  const title = seed.title.match(/^([+−-])(\d+)/);
  if (title) return title[1] === "+" ? Number(title[2]) : -Number(title[2]);
  const times = seed.detail.match(/^[×xX](\d+)/);
  if (times) return Number(times[1]);
  const minus = seed.detail.match(/^[−-](\d+)/);
  if (minus) return -Number(minus[1]);
  return null;
}

function holdOf(seed: PulseSeed): number {
  return seed.title === "Prazo" ? 3000 : 1800;
}

function priorityOf(tone: Pulse["tone"], seed: PulseSeed): number {
  if (seed.title === "Prazo") return 4;
  if (tone === "error") return 3;
  if (tone === "alert") return 2;
  if (tone === "spend") return 1;
  return 0;
}

function withAmount(pulse: Pulse, add: number): Pulse {
  const amount = (pulse.amount ?? 0) + add;
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "−" : "+";
  if (pulse.kind === "item") {
    return { ...pulse, amount, detail: amount < 0 ? `−${abs}` : `×${abs}`, stamp: Date.now() };
  }
  return { ...pulse, amount, title: `${sign}${abs}`, stamp: Date.now() };
}

function pushPulse(seed: PulseSeed) {
  const tone = toneOf(seed);
  const key = keyOf(seed);
  const amount = amountOf(seed);
  const priority = priorityOf(tone, seed);
  const hold = holdOf(seed);
  useEden.setState((prev) => {
    const idx = prev.pulses.findIndex((p) => p.key === key);
    if (idx >= 0) {
      const next = prev.pulses.slice();
      const held = next[idx];
      next[idx] =
        held.amount != null && amount != null
          ? withAmount(held, amount)
          : { ...held, title: seed.title, detail: seed.detail, stamp: Date.now(), hold };
      return { pulses: next };
    }
    const pulse: Pulse = { ...seed, id: uid(), tone, key, amount, priority, hold, stamp: Date.now() };
    const pulses = prev.pulses.slice();
    if (priority >= 2) {
      const at = pulses.findIndex((p) => p.priority < priority);
      if (at < 0) pulses.push(pulse);
      else pulses.splice(at, 0, pulse);
    } else pulses.push(pulse);
    return { pulses: pulses.slice(0, 8) };
  });
}

function builtOf(c: Climber) {
  const gear = gearOf(c);
  const attrs = applyPassives(c.attrs, c.skillIds, gear.bonus);
  const temp = c.tempAttrs ?? {};
  for (const key of Object.keys(temp) as (keyof Attributes)[]) {
    attrs[key] = (attrs[key] ?? 0) + (temp[key] ?? 0);
  }
  attrs.agilidade = Math.max(1, attrs.agilidade);
  return {
    rank: c.rank,
    level: c.level,
    equipped: gear.weaponId,
    attrs,
    weaponAtk: gear.weaponAtk,
    armorDef: gear.armorDef,
  };
}

function liveOf(c: Climber) {
  const gear = gearOf(c);
  const built = builtOf(c);
  const stats = playerStats(built.rank, built.level, built.equipped, built.attrs, {
    weaponAtk: built.weaponAtk,
    armorDef: built.armorDef,
  });
  return {
    stats,
    maxMana: manaPool(built.attrs.mana),
    mag: Math.round(magicPower(built.attrs.mana, built.attrs.mente) * 10) / 10,
    crit: Math.min(0.35, (gear.crit || 0) / 100),
    counters: liveCounters(c.skillIds),
  };
}

const INSIDE_LOCAL: Screen[] = ["habitat", "wild", "tavern", "forge", "extract", "fauna", "tower-shop", "market", "floor"];
const OUTSIDE_LOCAL: Screen[] = ["local", "gold-shop", "herbalist", "alchemist", "business", "outside", "ruptures", "breach", "tower", "board"];

export function tabOf(screen: Screen): HubTab | null {
  if (screen === "guildhall" || screen === "recon" || screen === "guilds" || screen === "hearing") return "guild";
  if (screen === "sheet") return "sheet";
  if (screen === "social" || screen === "relations" || screen === "stars" || screen === "rank") return "social";
  if (
    screen === "local" ||
    screen === "habitat" ||
    screen === "wild" ||
    screen === "tavern" ||
    screen === "forge" ||
    screen === "extract" ||
    screen === "fauna" ||
    screen === "tower-shop" ||
    screen === "gold-shop" ||
    screen === "herbalist" ||
    screen === "alchemist" ||
    screen === "business" ||
    screen === "outside" ||
    screen === "ruptures" ||
    screen === "breach" ||
    screen === "market" ||
    screen === "floor" ||
    screen === "aftermath" ||
    screen === "tower" ||
    screen === "board" ||
    screen === "place"
  ) {
    return screen === "place" ? "social" : "local";
  }
  return null;
}

function emptyMemory(): HubMemory {
  return { local: "local", guild: "guildhall", sheet: "sheet", social: "social" };
}

function localDest(memory: HubMemory, side: WorldSide): Screen {
  const saved = memory.local;
  if (side === "torre") return INSIDE_LOCAL.includes(saved) ? saved : "habitat";
  return OUTSIDE_LOCAL.includes(saved) ? saved : "local";
}

function placeSide(screen: Screen, prev: WorldSide): WorldSide {
  if (
    screen === "habitat" ||
    screen === "wild" ||
    screen === "tavern" ||
    screen === "forge" ||
    screen === "extract" ||
    screen === "fauna" ||
    screen === "tower-shop" ||
    screen === "floor" ||
    screen === "market"
  ) {
    return "torre";
  }
  if (OUTSIDE_LOCAL.includes(screen)) return "fora";
  return prev;
}

function advanceClock(c: Climber, hours: number): Climber {
  let hour = (c.hour ?? 8) + hours;
  let day = c.day || 1;
  let missionPays = c.missionPays || 0;
  while (hour >= 24) {
    hour -= 24;
    day += 1;
    missionPays = 0;
  }
  return { ...c, hour, day, missionPays };
}

function sideFrom(screen: Screen, prev: WorldSide): WorldSide {
  return placeSide(screen, prev);
}

function snapshot(state: { activeSlotId: string | null; climber: Climber; screen: Screen; wild: WildId | null; career: Career }) {
  return saveCampaign({
    activeSlotId: state.activeSlotId,
    climber: state.climber,
    screen: state.screen,
    wild: state.wild,
    career: state.career,
  });
}

function demoClimber(): Climber {
  return {
    name: "Nara Vale",
    gate: "Lisboa",
    awakenedAt: 14,
    anomaly: false,
    className: "Caçador",
    rank: "C",
    level: 3,
    xp: 90,
    patronus: 420,
    fragmentos: 2,
    reputacao: 18,
    potions: 1,
    attrs: starterAttrs("C", "caca"),
    farmCounts: {},
    skillIds: ["flanco"],
    inventory: { cobre: 6, ferro: 4, madeira: 8, pele: 2, "espada-ferro": 1 },
    equipped: "espada-ferro",
    npcs: makeNpcs("Nara Vale"),
    boardDay: "",
    missions: [],
    activeMissionId: null,
    missionProgress: 0,
    doneMissionIds: [],
    floor: 1,
    exposure: 16,
    adversitySinceRank: true,
    guild: "nenhuma",
    attention: "observada",
    patrons: [],
    strain: 12,
    integrity: 91,
    relics: [
      {
        id: "demo-selo",
        name: "Selo de fronteira",
        note: "Do primeiro reino. Sem preço. Só passa de mão em mão.",
        fromFloor: 11,
        holder: "você",
      },
      {
        id: "demo-lasca",
        name: "Lasca de sinal",
        note: "Do limiar. Já saiu das suas mãos.",
        fromFloor: 1,
        holder: "Ivo",
      },
    ],
    log: [
      log(1, "Ficha pré-definida. O desafio do andar 1 já foi concluído — o campo aberto, a forja e o quadro de caçadores estão de pé."),
      log(1, "O primeiro reino do tutorial antigo não entra nesta beta. O habitat jogável é o campo verde do andar 1."),
      log(0, "Nara Vale despertou aos 14, portão Lisboa, classe Caçador, rank inicial D. A letra cedeu até C."),
    ],
    cycles: 12,
    contacts: ["Ivo"],
    flags: ["breach"],
    ...emptyBody(),
    run: { bosque: true, montanha: true, floresta: true, rei: true },
    deeds: 6,
    patronId: "circo",
    energy: 80,
    ouro: 480,
  };
}

function pushLog(c: Climber, entry: LogEntry): Climber {
  return { ...c, log: [entry, ...c.log].slice(0, 40) };
}

const initial: EdenData = {
  climber: null,
  screen: "title",
  origin: "title",
  draft: EMPTY_DRAFT,
  awakenStep: 0,
  activeFloor: null,
  habitatFloor: null,
  resolution: null,
  pendingMotive: null,
  handoffId: null,
  reducedMotion: false,
  wipeIntent: "erase",
  error: "",
  quizAnswers: [],
  rolledSkill: "flanco",
  skillRerolled: false,
  combat: null,
  runFight: null,
  placeId: null,
  recon: null,
  pulses: [],
  banner: null,
  wild: null,
  arena: false,
  career: "padrao",
  side: "fora",
  hubTab: "local",
  hubMemory: { local: "local", guild: "guildhall", sheet: "sheet", social: "social" },
  leavePrompt: null,
  rolledStar: "",
  rolledRank: null,
  activeSlotId: null,
  settings: DEFAULT_SETTINGS,
  alloc: null,
};

function applyChoice(c: Climber, choice: Choice, floor: number): { climber: Climber; resolution: Resolution } {
  let next: Climber = {
    ...c,
    relics: c.relics.map((r) => ({ ...r })),
    patrons: [...c.patrons],
    contacts: [...c.contacts],
    flags: [...c.flags],
    log: c.log.map((l) => ({ ...l })),
  };
  const lines = [choice.log];
  if (choice.completes) {
    next.floor = floor;
    next.cycles += 1;
  }
  next.exposure += choice.exposure;
  next.strain = clamp(next.strain + choice.strain, 0, 100);
  next.integrity = clamp(next.integrity + choice.integrity, 0, 100);
  if (choice.adversity) next.adversitySinceRank = true;
  if (choice.attention) {
    const order = ["nenhuma", "observada", "dialogo", "patrocinio"] as const;
    if (order.indexOf(choice.attention) > order.indexOf(next.attention)) {
      next.attention = choice.attention;
    }
  }
  let relicName: string | undefined;
  if (choice.relic && !next.relics.some((r) => r.name === choice.relic?.name && r.fromFloor === floor)) {
    next.relics = [
      {
        id: uid(),
        name: choice.relic.name,
        note: choice.relic.note,
        fromFloor: floor,
        holder: "você",
      },
      ...next.relics,
    ];
    relicName = choice.relic.name;
    lines.push(`${choice.relic.name} veio no contato. Sai da Torre livremente; de você, só passa de mão em mão.`);
  }
  if (choice.completes && floor === 10) {
    lines.push("A partir daqui, presença desperta fora da Torre adoece quem não despertou. Pode chegar à loucura.");
  }
  if (choice.completes && floor === 100) {
    lines.push("Cem habitats. A Constelação maior permanece presa pela plausibilidade.");
  }
  next = pushLog(next, log(floor, lines[0] ?? choice.label));
  return {
    climber: next,
    resolution: { floor, choiceLabel: choice.label, lines, relicName },
  };
}

export const useEden = create<EdenState>()(
  persist(
    (set, get) => ({
      ...initial,

      rehydrateSafe: () => {
        const s = get();
        const climber = s.climber ? migrateClimber(s.climber) : null;
        const settings = normalizeSettings(s.settings);
        const combat = s.combat?.foe?.attrs ? s.combat : null;
        let next = s.screen;
        if (!climber && next !== "title" && next !== "arena" && !WORLD.includes(next) && next !== "wipe" && next !== "awaken" && next !== "saves" && next !== "about" && next !== "settings") next = "title";
        if (next === "floor" && (!climber || s.activeFloor == null)) next = climber ? "local" : "title";
        if (next === "aftermath" && !s.resolution) next = climber ? "local" : "title";
        if (next === "patron" && !s.pendingMotive) next = s.resolution ? "aftermath" : "local";
        if (next === "combat" && !combat) next = climber ? "habitat" : "title";
        if (next === "tower" || next === "board") next = "local";
        let activeSlotId = s.activeSlotId;
        if (climber && readCampaigns().slots.length === 0) {
          activeSlotId = snapshot({ activeSlotId, climber, screen: next, wild: s.wild, career: s.career });
        }
        const side = placeSide(next, s.side === "fora" ? "fora" : "torre");
        const hubMemory = { ...emptyMemory(), ...(s.hubMemory ?? {}) };
        const tab = tabOf(next);
        if (tab) hubMemory[tab] = next;
        if (side === "torre") hubMemory.local = localDest({ ...hubMemory, local: INSIDE_LOCAL.includes(next) ? next : "habitat" }, "torre");
        if (side === "fora" && (next === "local" || OUTSIDE_LOCAL.includes(next))) hubMemory.local = next;
        set({
          climber,
          screen: next,
          settings,
          activeSlotId,
          reducedMotion: !settings.transitions,
          combat,
          runFight: null,
          arena: false,
          side,
          hubTab: tab ?? "local",
          hubMemory,
          leavePrompt: null,
        });
      },

      open: (screen) => {
        const cur = get().screen;
        const origin = cur === "local" || cur === "board" || cur === "tower" ? "board" : cur === "title" ? "title" : get().origin;
        const tab = tabOf(screen);
        const hubMemory = { ...emptyMemory(), ...(get().hubMemory ?? {}) };
        if (tab) hubMemory[tab] = screen;
        set({
          screen,
          origin,
          error: "",
          ...(tab ? { hubTab: tab, hubMemory } : {}),
        });
      },

      back: () => {
        const s = get();
        const hop = (screen: Screen, extra?: Partial<EdenData>) => {
          const tab = tabOf(screen);
          const hubMemory = { ...emptyMemory(), ...(s.hubMemory ?? {}) };
          if (tab) hubMemory[tab] = screen;
          set({ screen, hubMemory, ...(tab ? { hubTab: tab } : {}), error: "", ...extra });
        };
        if (s.screen === "awaken") {
          if (s.awakenStep <= 0) set({ screen: "title" });
          else set({ awakenStep: s.awakenStep - 1 });
          return;
        }
        if (s.screen === "local" || s.screen === "board" || s.screen === "tower" || s.screen === "guildhall" || s.screen === "sheet" || s.screen === "social") return;
        if (s.screen === "hearing") return hop("guilds");
        if (s.screen === "guilds") return hop("guildhall");
        if (s.screen === "breach") return hop("ruptures");
        if (s.screen === "recon") return hop("guildhall", { recon: null });
        if (s.screen === "place" || s.screen === "wild" || s.screen === "tavern" || s.screen === "forge" || s.screen === "extract" || s.screen === "fauna" || s.screen === "tower-shop" || s.screen === "market") {
          return hop("habitat");
        }
        if (s.screen === "combat" && !s.combat && !s.runFight) return set({ screen: s.arena ? "arena" : s.climber ? "habitat" : "title", arena: false, runFight: null });
        if (s.screen === "arena") return set({ screen: "title", arena: false, runFight: null });
        if (s.screen === "gold-shop" || s.screen === "herbalist" || s.screen === "alchemist" || s.screen === "business" || s.screen === "outside" || s.screen === "ruptures" || s.screen === "floor" || s.screen === "aftermath") {
          return hop(s.side === "torre" && (s.screen === "floor" || s.screen === "aftermath") ? "habitat" : "local");
        }
        if (s.screen === "relations" || s.screen === "stars" || s.screen === "rank") return hop("social");
        if (s.screen === "wipe") {
          const backTo = s.wipeIntent === "erase" && s.origin === "board" ? "settings" : "title";
          return set({ screen: backTo });
        }
        if (s.screen === "open") return set({ screen: "settings" });
        if (s.screen === "settings" || s.screen === "saves" || s.screen === "about") {
          return hop(!s.climber || s.origin === "title" ? "title" : "local");
        }
        if (WORLD.includes(s.screen)) return hop(s.origin === "title" ? "title" : "local");
      },

      setDraft: (patch) => set({ draft: { ...get().draft, ...patch }, error: "" }),

      beginNew: () => {
        get().beginCareer("padrao");
      },

      beginCareer: (mode) => {
        const s = get();
        if (s.climber) snapshot({ activeSlotId: s.activeSlotId, climber: migrateClimber(s.climber), screen: s.screen, wild: s.wild, career: s.career });
        set({
          career: mode,
          draft: { ...EMPTY_DRAFT },
          awakenStep: 0,
          quizAnswers: [],
          skillRerolled: false,
          rolledStar: "",
          rolledRank: null,
          alloc: null,
          screen: "awaken",
          error: "",
        });
      },

      rollCareer: () => {
        const ids: StarId[] = ["brasa", "circo", "casa", "luz", "cinza"];
        const star = starById(ids[Math.floor(Math.random() * ids.length)]);
        set({ rolledSkill: star.skillId, rolledStar: star.id, rolledRank: "F", awakenStep: 12, error: "" });
      },

      playDemo: () => {
        if (get().climber) {
          set({ wipeIntent: "demo", screen: "wipe", origin: "title" });
          return;
        }
        set({
          climber: tuneStamina(demoClimber()),
          screen: "local",
          origin: "board",
          side: "fora",
          hubTab: "local",
          hubMemory: emptyMemory(),
          error: "",
          draft: { ...EMPTY_DRAFT },
          activeFloor: null,
          resolution: null,
          pendingMotive: null,
        });
      },

      continueClimb: () => {
        const c = get().climber;
        if (!c) return;
        set({ screen: "local", origin: "board", side: "fora", hubTab: "local", hubMemory: { ...emptyMemory(), ...(get().hubMemory ?? {}), local: "local" }, error: "" });
      },

      setAwakenStep: (step) => set({ awakenStep: step }),

      confirmAwaken: () => {
        const d = get().draft;
        const name = d.name.trim().replace(/\s+/g, " ");
        const gate = d.gate.trim().replace(/\s+/g, " ");
        const career = get().career;
        const answers = get().quizAnswers;
        if (name.length < 2 || gate.length < 2) {
          set({ error: "Nome e portão precisam estar fechados." });
          return;
        }
        if (career === "padrao" && answers.length < QUESTIONS.length) {
          set({ error: "As dez respostas ainda não fecharam." });
          return;
        }
        const quiz = career === "padrao" ? quizResult(answers) : null;
        const star = starById(get().rolledStar || quiz?.starId);
        const rank: Rank = "F";
        const kit = creationKit(rank);
        const alloc = get().alloc;
        if (!alloc) {
          set({ error: "Distribua o corpo antes de entrar." });
          return;
        }
        const spent = allocSpent(alloc, kit.base);
        if (spent !== kit.free) {
          set({ error: "Ainda há ponto de atributo solto." });
          return;
        }
        const exposure = quiz?.exposure ?? 0;
        const skill = SKILLS[star.skillId];
        const text = `${star.name} reconhece ${name}, portão ${gate}. A bênção é ${skill?.name ?? star.skillId}. Classe ${star.className}. Rank F, nível 1. A letra sobe com os níveis.`;
        const prev = get();
        if (prev.climber) {
          snapshot({
            activeSlotId: prev.activeSlotId,
            climber: migrateClimber(prev.climber),
            screen: "local",
            wild: prev.wild,
            career: prev.career,
          });
        }
        const climber = tuneStamina({
          name,
          gate,
          awakenedAt: 14,
          anomaly: false,
          className: star.className,
          rank,
          level: 1,
          xp: 0,
          patronus: 0,
          fragmentos: 0,
          reputacao: 0,
          potions: 0,
          farmCounts: {},
          skillIds: [star.skillId],
          inventory: {},
          equipped: null,
          npcs: [],
          boardDay: "",
          missions: [],
          activeMissionId: null,
          missionProgress: 0,
          doneMissionIds: [],
          floor: 0,
          exposure,
          adversitySinceRank: false,
          guild: "nenhuma",
          attention: "patrocinio",
          patrons: star.motive ? [star.motive] : [],
          strain: 0,
          integrity: 100,
          relics: [],
          log: [log(0, text)],
          cycles: 0,
          contacts: [],
          flags: [],
          ...emptyBody(),
          patronId: star.id,
          attrs: alloc,
          skillPoints: 0,
        });
        const activeSlotId = snapshot({ activeSlotId: null, climber, screen: "local", wild: null, career });
        set({
          climber,
          activeSlotId,
          screen: "local",
          side: "fora",
          hubTab: "local",
          hubMemory: emptyMemory(),
          origin: "board",
          draft: { ...EMPTY_DRAFT },
          awakenStep: 0,
          alloc: null,
          error: "",
          banner: {
            title: star.name,
            line: star.voice,
          },
        });
      },

      answerQuiz: (choice) => {
        const step = get().awakenStep;
        const index = step - 2;
        if (index < 0 || index >= QUESTIONS.length) return;
        const quizAnswers = [...get().quizAnswers];
        quizAnswers[index] = choice;
        if (index >= QUESTIONS.length - 1) {
          const result = quizResult(quizAnswers);
          set({ quizAnswers, rolledSkill: result.skillId, rolledStar: result.starId, skillRerolled: false, awakenStep: 12 });
          return;
        }
        set({ quizAnswers, awakenStep: step + 1 });
      },

      rerollSkill: () => {
        if (get().skillRerolled) return;
        const current = get().rolledSkill;
        const i = SKILL_CYCLE.indexOf(current as (typeof SKILL_CYCLE)[number]);
        const next = SKILL_CYCLE[(i + 1) % SKILL_CYCLE.length] ?? "flanco";
        set({ rolledSkill: next, skillRerolled: true });
      },

      enterNode: (id) => {
        const node = NODE[id];
        const raw = get().climber;
        if (!node || !raw) return;
        const c = migrateClimber(raw);
        if (c.floor < 1) {
          pushPulse({ kind: "energy", title: "Ainda não", detail: "O campo abre depois do desafio." });
          return;
        }
        const same = c.where === id;
        const travel = same ? 0 : node.cost;
        if (!same && c.energy < travel) {
          pushPulse({ kind: "energy", title: "Sem fôlego", detail: "Sente na guilda, coma, ou durma." });
          return;
        }
        let next: Climber = { ...c, energy: Math.max(0, c.energy - travel), where: id };
        if (!same) pushPulse({ kind: "energy", title: `−${travel}`, detail: "fôlego na caminhada" });
        if (!same && !node.town && Math.random() < ambushChance(fameOf(next)) * 0.65) {
          const foe = ambushFoe(next);
          const combat = startCombat({ ...builtOf(next), mode: "emboscada", key: id, queue: [foe], biome: biomeOf(id), rand: Math.random });
          combat.log.unshift("A fama te alcançou no caminho.");
          set({ climber: next, wild: node.wild ?? null, combat, screen: "combat" });
          return;
        }
        if (node.screen === "guildhall" || node.screen === "forge") next = ensureBoard(ensureNpcs(next));
        else next = ensureNpcs(next);
        set({ climber: next, wild: node.wild ?? get().wild, screen: node.screen, error: "" });
      },

      workWild: () => {
        const wild = get().wild;
        const raw = get().climber;
        if (!wild || !raw) return;
        const c = migrateClimber(raw);
        const cost = LABOR[wild];
        if (c.energy < cost) {
          pushPulse({ kind: "energy", title: "Sem fôlego", detail: "O dia pede descanso antes de mais uma mão." });
          return;
        }
        let next: Climber = { ...c, energy: Math.max(0, c.energy - cost) };
        pushPulse({ kind: "energy", title: `−${cost}`, detail: "fôlego no trabalho" });
        if (Math.random() < ambushChance(fameOf(next))) {
          const foe = ambushFoe(next);
          const combat = startCombat({ ...builtOf(next), mode: "emboscada", key: wild, queue: [foe], biome: biomeOf(wild), rand: Math.random });
          combat.log.unshift("Não foi o veio. Foi gente, ou clã, no seu encalço.");
          set({ climber: next, combat, screen: "combat" });
          return;
        }
        if (wild === "caca") {
          const pool = ["veado", "javali", "hiena", "lobo", "passaro"];
          const id = pool[Math.floor(Math.random() * pool.length)] ?? "veado";
          set({
            climber: next,
            combat: startCombat({ ...builtOf(next), mode: "campo", key: id, queue: [id], biome: "campo", rand: Math.random }),
            screen: "combat",
          });
          return;
        }
        const table = wild === "mina"
          ? [
              { id: "cobre", w: 6 },
              { id: "ferro", w: 3 },
              { id: "prata", w: 1 },
            ]
          : [{ id: "madeira", w: 1 }];
        const total = table.reduce((s, row) => s + row.w, 0);
        let roll = Math.random() * total;
        let item = table[0].id;
        for (const row of table) {
          roll -= row.w;
          if (roll <= 0) {
            item = row.id;
            break;
          }
        }
        const times = next.farmCounts[wild] ?? 0;
        let n = Math.max(1, Math.round((item === "prata" ? 1 : 2 + Math.floor(Math.random() * 2)) * farmRate(times)));
        if (next.restedWorks > 0) {
          n += 1;
          next = { ...next, restedWorks: next.restedWorks - 1 };
        }
        next = { ...next, farmCounts: { ...next.farmCounts, [wild]: times + 1 } };
        const place = wild === "mina" ? "A montanha" : "A mata";
        const gained = grant(next, 10, 0, { [item]: n }, `${place} deu ${n} × ${ITEMS[item]?.name ?? item}.`);
        publish(gained);
      },

      orderTavern: (kind) => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        if (kind === "room") {
          get().sleepNight(true);
          return;
        }
        const price = kind === "meal" ? REFEICAO : DESCANSO_CURTO;
        const gain = kind === "meal" ? restGain(c) : 16;
        const cap = kind === "meal" ? c.mealsLeft : c.drinksLeft;
        if (cap <= 0) {
          pushPulse({ kind: "energy", title: "A cozinha fechou", detail: "Isso, hoje, já foi. O resto é cama." });
          return;
        }
        const spent = spendOuro(c, price, kind === "meal" ? "a refeição" : "o descanso curto");
        if (!spent) return;
        const energy = Math.min(spent.maxEnergy, spent.energy + gain);
        const got = energy - spent.energy;
        const next: Climber = {
          ...spent,
          energy,
          mealsLeft: kind === "meal" ? c.mealsLeft - 1 : c.mealsLeft,
          drinksLeft: kind === "drink" ? c.drinksLeft - 1 : c.drinksLeft,
        };
        if (got <= 0) pushPulse({ kind: "energy", title: "Fôlego cheio", detail: "O corpo não cabe mais." });
        else pushPulse({ kind: "energy", title: `+${got}`, detail: kind === "meal" ? "prato quente" : "gole" });
        set({ climber: pushLog(next, log(c.floor, kind === "meal" ? "Comeu na taberna. O fôlego sobe. O ouro desce." : "Descanso curto. Não enche o dia, segura a próxima caminhada.")) });
      },

      sellGoods: (id) => {
        const row = STALL.find((entry) => entry.id === id);
        const raw = get().climber;
        if (!row || !raw) return;
        const c = migrateClimber(raw);
        const n = c.inventory[id] ?? 0;
        if (n <= 0) {
          pushPulse({ kind: "item", title: "Nada disso", detail: "A banca não vê esse item na sua mão." });
          return;
        }
        const inventory = { ...c.inventory, [id]: 0 };
        const name = ITEMS[id]?.name ?? id;
        const unit = sellPrice(id) ?? row.patronus;
        const gold = unit * n;
        set({
          climber: pushLog(
            { ...c, inventory, ouro: (c.ouro || 0) + gold },
            log(c.floor, `A banca levou ${n} × ${name} por ${gold} ouros.`),
          ),
        });
        pushPulse({ kind: "energy", title: `+${gold}`, detail: "ouros" });
        pushPulse({ kind: "item", title: name, detail: `−${n}` });
      },

      sleepNight: (paid) => {
        const raw = get().climber;
        if (!raw) return;
        let c = migrateClimber(raw);
        const cost = paid ? QUARTO : 0;
        if (paid) {
          const spent = spendOuro(c, cost, "o quarto");
          if (!spent) return;
          c = spent;
        }
        c = fillStamina({
          ...c,
          day: (c.day || 1) + 1,
          mealsLeft: 2,
          drinksLeft: 3,
          talked: [],
          boardDay: "",
          restedWorks: paid ? 3 : 0,
          stallRoll: (c.stallRoll || 0) + 1,
          stallLeft: null,
          stallSeed: -1,
          tempAttrs: {},
          missionPays: 0,
        });
        c = pushLog(c, log(c.floor, paid ? "Quarto da taberna. A noite inteira. Amanhã a mão rende um pouco mais." : "Dormiu no banco da guilda. O fôlego volta com o dia."));
        c = ensureBoard(c);
        pushPulse({ kind: "energy", title: "Fôlego cheio", detail: `Dia ${c.day}` });
        if (!paid && Math.random() < 0.22) {
          const foe = ambushFoe(c);
          const combat = startCombat({ ...builtOf(c), mode: "emboscada", key: "dawn", queue: [foe], biome: "povoado", rand: Math.random });
          combat.log.unshift("A alvorada não veio quieta.");
          set({ climber: c, combat, screen: "combat" });
          return;
        }
        set({ climber: c, screen: "habitat" });
      },

      sitWith: (id) => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        if (c.talked.includes(id)) {
          pushPulse({ kind: "energy", title: "Já sentou", detail: "Essa pessoa não tem mais fôlego para te dar hoje." });
          return;
        }
        if (c.talked.length >= 2) {
          pushPulse({ kind: "energy", title: "A guilda cansou", detail: "Duas conversas. O resto é cama ou comida." });
          return;
        }
        const gain = restGain(c);
        const energy = Math.min(c.maxEnergy, c.energy + gain);
        const got = energy - c.energy;
        const npcs = c.npcs.map((n) => (n.id === id ? { ...n, relation: Math.min(100, n.relation + 6), opinion: Math.min(100, (n.opinion ?? 0) + 6) } : n));
        const next = pushLog(
          { ...c, energy, talked: [...c.talked, id], npcs },
          log(c.floor, "Ficou um tempo com um caçador. O fôlego economiza quando o corpo para."),
        );
        if (got <= 0) pushPulse({ kind: "energy", title: "Fôlego cheio", detail: "O corpo não cabe mais." });
        else pushPulse({ kind: "energy", title: `+${got}`, detail: "descanso na guilda" });
        set({ climber: next });
      },

      dismissBanner: () => set({ banner: null }),

      expirePulse: (id) => set({ pulses: get().pulses.filter((p) => p.id !== id) }),

      openCampo: () => {
        const raw = get().climber;
        if (!raw || raw.floor < 1) return;
        let c = ensureNpcs(migrateClimber(raw));
        c = ensureBoard(c);
        set({ climber: c, habitatFloor: 1, screen: "habitat", placeId: null, side: "torre", hubTab: "local", hubMemory: { ...emptyMemory(), ...(get().hubMemory ?? {}), local: "habitat" } });
      },

      openPlace: (id) => set({ placeId: id, screen: "place" }),

      extractAt: (siteId) => {
        const raw = get().climber;
        const site = SITES.find((s) => s.id === siteId);
        if (!raw || !site) return;
        const c = migrateClimber(raw);
        if (Math.random() > site.chance) {
          set({ climber: pushLog(c, log(1, `${site.name} não deu ${ITEMS[site.item]?.name ?? site.item} desta vez.`)) });
          return;
        }
        const n = site.min + Math.floor(Math.random() * (site.max - site.min + 1));
        const next = grant(c, 8, 0, { [site.item]: n }, `${site.name}: ${n} × ${ITEMS[site.item]?.name ?? site.item}.`);
        publish(next);
      },

      acceptMission: (id) => {
        const raw = get().climber;
        if (!raw) return;
        let c = ensureBoard(migrateClimber(raw));
        const mission = c.missions.find((m) => m.id === id);
        if (!mission || c.doneMissionIds.includes(id)) return;
        c = { ...c, activeMissionId: id, missionProgress: 0 };
        c = pushLog(c, log(1, `Contrato aceito: ${mission.title}.`));
        set({ climber: c, screen: mission.kind === "reconhecimento" ? "recon" : "guildhall", recon: mission.reconId ? { id: mission.reconId, step: 0, severity: 0, missionId: mission.id } : null });
      },

      turnInMission: () => {
        const raw = get().climber;
        if (!raw?.activeMissionId) return;
        const c = migrateClimber(raw);
        const mission = c.missions.find((m) => m.id === c.activeMissionId);
        if (!mission || mission.kind === "reconhecimento") return;
        if (mission.kind === "coleta") {
          const need = mission.targetCount ?? 1;
          const id = mission.targetId ?? "";
          if ((c.inventory[id] ?? 0) < need) {
            set({ error: "Ainda não há material bastante na mão." });
            return;
          }
          const inventory = { ...c.inventory, [id]: (c.inventory[id] ?? 0) - need };
          const priced = payGuild(c, mission);
          const paid = grant(
            { ...priced.climber, inventory, activeMissionId: null, missionProgress: 0, doneMissionIds: [...c.doneMissionIds, mission.id], deeds: c.deeds + 2 },
            24,
            priced.pay,
            {},
            `Entrega: ${mission.title}. ${priced.pay} patronos.`,
            { reputacao: 4 },
          );
          publish(paid, { error: "" });
          return;
        }
        if (c.missionProgress < (mission.targetCount ?? 1)) {
          set({ error: "A caça ainda não fechou a conta." });
          return;
        }
        const priced = payGuild(c, mission);
        const paid = grant(
          { ...priced.climber, activeMissionId: null, missionProgress: 0, doneMissionIds: [...c.doneMissionIds, mission.id], deeds: c.deeds + 2 },
          36,
          priced.pay,
          {},
          `Caça entregue: ${mission.title}. ${priced.pay} patronos.`,
          { reputacao: 5 },
        );
        publish(paid, { error: "" });
      },

      beginRecon: () => {
        const c = get().climber;
        const mission = c?.missions.find((m) => m.id === c.activeMissionId);
        if (!c || !mission?.reconId) return;
        set({ recon: { id: mission.reconId, step: 0, severity: 0, missionId: mission.id }, screen: "recon" });
      },

      chooseRecon: (index) => {
        const recon = get().recon;
        const raw = get().climber;
        if (!recon || !raw) return;
        const def = reconDef(recon.id);
        const step = def.steps[recon.step];
        const choice = step?.choices[index];
        if (!choice) return;
        const severity = recon.severity + choice.severity;
        let c = pushLog(migrateClimber(raw), log(1, choice.log));
        if (choice.fight) {
          const stats = startCombat({
            mode: "recon",
            key: recon.missionId,
            queue: [choice.fight],
            ...builtOf(c),
            biome: biomeOf(c.where),
            rand: Math.random,
          });
          set({
            climber: c,
            combat: stats,
            screen: "combat",
            recon: { ...recon, severity, step: choice.next === "end" ? def.steps.length : choice.next },
          });
          return;
        }
        if (choice.next === "end") {
          const priced = payGuild(c, { kind: "reconhecimento", cadence: "especial" });
          c = grant(
            { ...priced.climber, deeds: c.deeds + 2, activeMissionId: null, doneMissionIds: [...c.doneMissionIds, recon.missionId] },
            20 + severity * 8,
            priced.pay,
            {},
            `Reconhecimento fechado. ${priced.pay} patronos.`,
            { reputacao: 6 },
          );
          publish(c, { recon: null, screen: "guildhall" });
          return;
        }
        set({ climber: c, recon: { ...recon, severity, step: choice.next } });
      },

      startRupture: (id) => {
        const raw = get().climber;
        const gate = RUPTURES.find((r) => r.id === id);
        if (!raw || !gate) return;
        const c = migrateClimber(raw);
        if (!canEnterRupture(c.rank, gate.rank)) {
          set({ error: `Rank ${c.rank} não entra numa ruptura ${gate.rank}.` });
          return;
        }
        set({
          error: "",
          climber: c,
          combat: startCombat({
            mode: "ruptura",
            key: gate.id,
            queue: [gate.creatureId],
            ...builtOf(c),
            biome: "campo",
            rand: Math.random,
          }),
          screen: "combat",
        });
      },

      startHunt: () => {
        const raw = get().climber;
        if (!raw?.activeMissionId) return;
        const c = migrateClimber(raw);
        const mission = c.missions.find((m) => m.id === c.activeMissionId);
        if (!mission || mission.kind !== "caca" || !mission.targetId) return;
        set({
          climber: c,
          combat: startCombat({
            mode: "caca",
            key: mission.id,
            queue: [mission.targetId],
            ...builtOf(c),
            biome: "campo",
            rand: Math.random,
          }),
          screen: "combat",
        });
      },

      combatAct: (action, skillChosen) => {
        const combat = get().combat;
        const raw = get().climber;
        if (!combat || !raw || combat.victory || combat.defeat) return;
        const c = migrateClimber(raw);
        const skillId = skillChosen || c.skillIds.find((id) => SKILLS[id]?.kind !== "passive") || c.skillIds[0] || "flanco";
        const beforeHp = combat.hp;
        const beforeFoe = combat.foe.hp;
        const nextCombat = playerAct(combat, action, skillId, builtOf(c), Math.random);
        if (nextCombat.hp < beforeHp || nextCombat.foe.hp < beforeFoe) vibrate(get().settings, "hit");
        if (action === "pocao") {
          if (c.potions < 1) return;
          set({
            climber: { ...c, potions: c.potions - 1 },
            combat: nextCombat,
          });
          return;
        }
        set({ combat: nextCombat });
      },

      finishCombat: () => {
        const combat = get().combat;
        const raw = get().climber;
        if (!combat || !raw) return;
        const c = migrateClimber(raw);
        if (combat.defeat || !combat.victory) {
          const wild = combat.mode === "campo" || combat.mode === "emboscada";
          const screen = wild ? "habitat" : combat.mode === "ruptura" ? "ruptures" : combat.mode === "andar" ? "local" : combat.mode === "recon" ? "recon" : "guildhall";
          const climber = wild ? { ...c, energy: Math.min(c.energy, 30) } : c;
          if (wild) pushPulse({ kind: "energy", title: "Você cai", detail: "Acorda no povoado, com pouco fôlego." });
          set({ climber, combat: null, screen });
          return;
        }
        if (combat.mode === "andar") {
          const held = noteFirstFoes(c, [combat.foe?.id].filter(Boolean) as string[]);
          const pay = floorReward(1);
          const cleared = grant(
            { ...held, floor: Math.max(held.floor, 1), cycles: held.cycles + 1, deeds: held.deeds + 3 },
            48,
            pay,
            combat.drops,
            `Andar 1 concluído. ${pay} patronos e 1 fragmento. O campo vira habitat.`,
            { fragmentos: 1 },
          );
          publish(ensureBoard(ensureNpcs(cleared)), { combat: null, screen: "habitat", habitatFloor: 1 });
          return;
        }
        if (combat.mode === "caca") {
          const mission = c.missions.find((m) => m.id === c.activeMissionId);
          const progress = c.missionProgress + 1;
          const done = mission && progress >= (mission.targetCount ?? 1);
          let updated: Climber = noteFirstFoes({ ...c, missionProgress: progress, inventory: withItems(c.inventory, combat.drops) }, [combat.foe?.id, combat.key].filter(Boolean) as string[]);
          updated = pushLog(updated, log(1, done ? `${mission?.targetName ?? "A caça"} fechou a conta do contrato.` : `Abate ${progress}/${mission?.targetCount ?? 1}.`));
          for (const [id, n] of Object.entries(combat.drops)) {
            if (n > 0) pushPulse({ kind: "item", title: ITEMS[id]?.name ?? id, detail: `×${n}` });
          }
          set({ climber: updated, combat: null, screen: "guildhall" });
          return;
        }
        if (combat.mode === "campo" || combat.mode === "emboscada") {
          const held = noteFirstFoes(c, [combat.foe?.id, combat.key].filter(Boolean) as string[]);
          const paid = grant(
            { ...held, deeds: held.deeds + 1 },
            combat.mode === "emboscada" ? 22 : 14,
            0,
            combat.drops,
            combat.mode === "emboscada" ? "A emboscada quebrou. A fama continua, o corpo também." : "A caça do campo ficou na mão.",
          );
          publish(paid, { combat: null, screen: "habitat" });
          return;
        }
        if (combat.mode === "ruptura") {
          const gate = RUPTURES.find((r) => r.id === combat.key);
          const times = gate ? (c.farmCounts[gate.id] ?? 0) : 0;
          const rate = farmRate(times);
          const gold = Math.round((gate?.gold ?? 0) * rate);
          const note = rate < 1 ? ` Repetir a mesma fenda rendeu ${Math.round(rate * 100)}%.` : "";
          const paid = grant(
            { ...c, ouro: (c.ouro || 0) + gold, deeds: c.deeds + 1, farmCounts: gate ? { ...c.farmCounts, [gate.id]: times + 1 } : c.farmCounts },
            gate?.xp ?? 24,
            0,
            combat.drops,
            `${gate?.name ?? "Ruptura"} fechada. ${gold} ouros. Fora da Torre não nasce patrono.${note}`,
          );
          if (gold > 0) pushPulse({ kind: "energy", title: `+${gold}`, detail: "ouros" });
          publish(paid, { combat: null, screen: "ruptures" });
          return;
        }
        const recon = get().recon;
        let updated = noteFirstFoes(
          pushLog({ ...c, inventory: withItems(c.inventory, combat.drops) }, log(1, "O embate do reconhecimento acabou.")),
          [combat.foe?.id].filter(Boolean) as string[],
        );
        if (recon && recon.step >= reconDef(recon.id).steps.length) {
          const priced = payGuild(updated, { kind: "reconhecimento", cadence: "especial" });
          updated = grant(
            { ...priced.climber, deeds: updated.deeds + 2, activeMissionId: null, doneMissionIds: [...updated.doneMissionIds, recon.missionId] },
            20 + recon.severity * 8,
            priced.pay,
            {},
            `Reconhecimento fechado depois da luta. ${priced.pay} patronos.`,
            { reputacao: 6 },
          );
          publish(updated, { combat: null, recon: null, screen: "guildhall" });
          return;
        }
        set({ climber: updated, combat: null, screen: "recon" });
      },

      fleeCombat: () => {
        const combat = get().combat;
        if (!combat) return;
        const screen = combat.mode === "ruptura" ? "ruptures" : combat.mode === "andar" ? "local" : combat.mode === "campo" || combat.mode === "emboscada" ? "habitat" : combat.mode === "recon" ? "recon" : "guildhall";
        set({ combat: null, screen });
      },

      buyForge: (id) => {
        const offer = FORGE.find((f) => f.id === id);
        if (!offer) return;
        pushPulse({ kind: "energy", title: "Banca errada", detail: "Equipamento pronto só sai fora, em ouro." });
      },

      equipItem: (id) => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        if ((c.inventory[id] ?? 0) < 1 || !ITEMS[id] || ITEMS[id].kind !== "weapon") return;
        set({ climber: { ...c, equipped: id } });
      },

      talkTo: (id, tone) => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        const npc = c.npcs.find((n) => n.id === id);
        if (!npc) return;
        const said = talkLine(npc, tone);
        const opinion = Math.max(-100, Math.min(100, npc.opinion + said.delta));
        const npcs = c.npcs.map((n) => (n.id === id ? { ...n, opinion, relation: opinion } : n));
        const next = pushLog({ ...c, npcs }, log(1, said.line));
        set({ climber: next, error: said.line });
      },

      startRun: (zone) => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        const body = liveOf(c);
        const hp = c.vitals ? Math.min(body.stats.maxHp, Math.max(1, c.vitals.hp)) : body.stats.maxHp;
        const mana = c.vitals ? Math.min(body.maxMana, Math.max(0, c.vitals.mana)) : body.maxMana;
        const runFight: RunFight = {
          zone,
          hp,
          maxHp: body.stats.maxHp,
          mana,
          maxMana: body.maxMana,
          atk: body.stats.atk,
          def: body.stats.def,
          mag: body.mag,
          spd: body.stats.spd,
          crit: body.crit,
          counters: body.counters,
        };
        set({ climber: c, combat: null, runFight, screen: "combat", error: "" });
      },

      restCamp: () => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        const spent = spendPatrono(c, DESCANSO_ACAMPAMENTO, "o acampamento");
        if (!spent) return;
        pushPulse({ kind: "energy", title: "Descanso", detail: "Vida e mana no cheio." });
        set({
          climber: pushLog(
            { ...spent, vitals: null, stallRoll: (spent.stallRoll || 0) + 1, stallLeft: null, stallSeed: -1 },
            log(c.floor, `O acampamento devolve o corpo por ${DESCANSO_ACAMPAMENTO} patronos. Vida e mana no cheio. A banca do mapa troca o balcão.`),
          ),
          error: "",
        });
      },

      finishRun: ({ victory, hp, mana }) => {
        if (get().arena) {
          get().finishArena();
          return;
        }
        const run = get().runFight;
        const raw = get().climber;
        if (!run || !raw) return;
        const c = migrateClimber(raw);
        const body = liveOf(c);
        if (!victory) {
          const vitals = {
            hp: Math.max(1, Math.round(body.stats.maxHp * 0.4)),
            mana: Math.max(0, Math.round(body.maxMana * 0.3)),
          };
          const next = pushLog({ ...c, vitals }, log(c.floor, "Você cai no andar 1. O acampamento ainda está aceso."));
          pushPulse({ kind: "energy", title: "Você cai", detail: "O acampamento recupera o que sobrou." });
          set({ climber: next, runFight: null, combat: null, screen: "habitat" });
          return;
        }
        const held = noteFirstFoes(c, SEQUENCES[run.zone]);
        const runFlags = { ...held.run, [run.zone]: true };
        const left = { hp: Math.max(1, Math.round(hp)), mana: Math.max(0, Math.round(mana)) };
        const opened = runFlags.bosque && runFlags.montanha && runFlags.floresta;
        if (opened && !held.run.rei) {
          runFlags.rei = true;
          const pay = floorReward(1);
          const cleared = grant(
            { ...held, floor: Math.max(held.floor, 1), cycles: held.cycles + 1, deeds: held.deeds + 3, run: runFlags, vitals: null },
            48,
            pay,
            {},
            `Bosque, montanha e a floresta seca caíram. Andar 1 concluído. ${pay} patronos e 1 fragmento. O campo vira habitat. O acampamento continua seguro.`,
            { fragmentos: 1 },
          );
          publish(ensureBoard(ensureNpcs(cleared)), { runFight: null, combat: null, screen: "habitat", habitatFloor: 1 });
          return;
        }
        const next = pushLog(
          { ...held, run: runFlags, vitals: left },
          log(0, `${zoneTitle(run.zone)} concluído. O acampamento continua seguro.`),
        );
        pushPulse({ kind: "energy", title: zoneTitle(run.zone), detail: "caminho fechado" });
        set({ climber: next, runFight: null, combat: null, screen: "habitat" });
      },

      enterNext: () => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        if (!c.run.rei) {
          set({ climber: c, combat: null, runFight: null, habitatFloor: 1, screen: "habitat", side: "torre", hubTab: "local", hubMemory: { ...emptyMemory(), ...(get().hubMemory ?? {}), local: "habitat" } });
          return;
        }
        let next = ensureNpcs(c);
        next = ensureBoard(next);
        set({ climber: next, habitatFloor: 1, screen: "habitat", side: "torre", hubTab: "local", hubMemory: { ...emptyMemory(), ...(get().hubMemory ?? {}), local: "habitat" } });
      },

      openHabitat: (floor) => set({ habitatFloor: floor, screen: "habitat" }),

      choose: (choiceId) => {
        const { climber, activeFloor } = get();
        if (!climber || activeFloor == null) return;
        if (activeFloor !== climber.floor + 1) return;
        const scene = sceneFor(activeFloor, climber);
        const choice = scene.choices.find((x) => x.id === choiceId);
        if (!choice) return;
        const { climber: next, resolution } = applyChoice(climber, choice, activeFloor);
        const offer = Boolean(choice.offerPatron && choice.completes);
        set({
          climber: next,
          resolution,
          pendingMotive: offer ? motiveForFloor(activeFloor) : null,
          screen: offer ? "patron" : choice.completes ? "aftermath" : "floor",
          activeFloor: choice.completes ? null : activeFloor,
        });
      },

      resolvePatron: (accept) => {
        const motive = get().pendingMotive;
        const c = get().climber;
        if (!c || !motive) {
          set({ screen: "aftermath", pendingMotive: null });
          return;
        }
        let next = { ...c, patrons: [...c.patrons], log: c.log.map((l) => ({ ...l })) };
        const label = motiveLabel(motive);
        if (accept) {
          if (!next.patrons.includes(motive)) next.patrons = [...next.patrons, motive];
          next.attention = "patrocinio";
          next = pushLog(
            next,
            log(
              next.floor,
              `Vínculo etéreo aceito. Constelação em busca de ${label}. O efeito prático — ganho e perda — segue em aberto no livro.`,
            ),
          );
        } else {
          if (next.attention === "nenhuma" || next.attention === "observada") next.attention = "dialogo";
          next = pushLog(
            next,
            log(next.floor, `A tela foi recusada. A Constelação (${label}) continua do lado de fora.`),
          );
        }
        const line = next.log[0]?.text ?? "";
        const resolution = get().resolution;
        set({
          climber: next,
          pendingMotive: null,
          screen: "aftermath",
          resolution: resolution ? { ...resolution, lines: [...resolution.lines, line] } : resolution,
        });
      },

      requestHearing: () => set({ screen: "hearing" }),

      acceptGuild: () => {
        const c = get().climber;
        if (!c || isMoscow(c.gate) || c.guild === "membro") return;
        if (guildVerdict(c).kind !== "offer") return;
        const next = pushLog(
          { ...c, guild: "membro" as GuildStanding },
          log(c.floor, "Entrou na Guilda do Sol Ardente. Uma só. Tesouraria separada — os números não estão no livro."),
        );
        set({ climber: next, screen: "guilds" });
      },

      declineGuild: () => {
        const c = get().climber;
        if (!c) return;
        const next = pushLog(c, log(c.floor, "Recusou o lugar na Sol Ardente. Continua sem guilda."));
        set({ climber: next, screen: "guilds" });
      },

      acknowledgeNation: () => {
        const c = get().climber;
        if (!c || !isMoscow(c.gate) || c.guild === "nacao") return;
        const next = pushLog(
          { ...c, guild: "nacao" as GuildStanding },
          log(c.floor, "A ficha reconhece Moscou: nação e caçadores são um só. Não há guilda para entrar."),
        );
        set({ climber: next, screen: "guilds" });
      },

      setHandoff: (id) => set({ handoffId: id }),

      giveRelic: (id, person, unawakened) => {
        const c = get().climber;
        if (!c) return;
        const name = person.trim().replace(/\s+/g, " ").slice(0, 40);
        if (name.length < 2) {
          set({ error: "Diga quem recebe. Contato direto exige uma pessoa." });
          return;
        }
        const relic = c.relics.find((r) => r.id === id && r.holder === "você");
        if (!relic) return;
        let strain = c.strain;
        let text = `${relic.name} passou à mão de ${name}. Objetos saem da Torre livremente; de você, só assim.`;
        if (unawakened && c.floor >= 10) {
          strain = clamp(strain + 10, 0, 100);
          text = `${relic.name} passou à mão de ${name}, que não despertou. A presença adoece esse contato.`;
        } else if (unawakened) {
          text = `${relic.name} passou à mão de ${name}. Antes do décimo andar, o contato ainda não adoece.`;
        }
        const relics = c.relics.map((r) => (r.id === id ? { ...r, holder: name } : r));
        const contacts = c.contacts.includes(name) ? c.contacts : [name, ...c.contacts];
        const next = pushLog({ ...c, relics, contacts, strain }, log(c.floor, text));
        set({ climber: next, handoffId: null, error: "" });
      },

      leaveAmong: (close) => {
        const c = get().climber;
        if (!c) return;
        if (!close) {
          const next = pushLog(
            c,
            log(c.floor, "Saiu da Torre e caminhou longe das pessoas. A presença não procurou os não-despertos."),
          );
          set({ climber: next });
          return;
        }
        if (c.floor < 10) {
          const next = pushLog(
            c,
            log(c.floor, "Ainda no tutorial. Ficar entre os não-despertos não adoece ninguém — por enquanto."),
          );
          set({ climber: next });
          return;
        }
        const next = pushLog(
          { ...c, strain: clamp(c.strain + 14, 0, 100) },
          log(c.floor, "Ficou entre os não-despertos. A presença desperta adoece. A loucura deixa de ser abstrata."),
        );
        set({ climber: next });
      },

      resolveBreach: (close) => {
        const c = get().climber;
        if (!c) return;
        const seen = c.flags.includes("breach");
        let next: Climber = {
          ...c,
          flags: seen ? c.flags : [...c.flags, "breach"],
          relics: [...c.relics],
          exposure: c.exposure + (seen ? 0 : 1),
          adversitySinceRank: c.adversitySinceRank || !seen,
        };
        let text = close
          ? "Atendeu a ruptura no meio das pessoas."
          : "Fechou a ruptura à distância, sem plateia.";
        if (c.anomaly && !seen) {
          text += " A primeira ruptura do livro tem a forma do despertar do Apolo — esta ficha carrega essa exceção.";
        } else if (!c.anomaly && !seen) {
          text += " Dungeon Break é ruptura dimensional. A do início do livro foi causada pelo despertar do Apolo, não por este portão.";
        }
        if (close && c.floor >= 10) {
          next.strain = clamp(c.strain + 18, 0, 100);
          text += " Os não-despertos pagaram a proximidade.";
        } else if (close && c.floor < 10) {
          next.strain = clamp(c.strain + 4, 0, 100);
          text += " Antes do décimo, o dano ainda é rumor.";
        }
        if (!c.relics.some((r) => r.name === "Núcleo de ruptura")) {
          next.relics = [
            {
              id: uid(),
              name: "Núcleo de ruptura",
              note: "De um Dungeon Break fechado. Sem preço. Só passa em contato direto.",
              fromFloor: c.floor,
              holder: "você",
            },
            ...next.relics,
          ];
          text += " Um núcleo veio na mão.";
        }
        next = pushLog(next, log(c.floor, text));
        set({ climber: next, screen: "outside" });
      },

      toggleMotion: () => set({ reducedMotion: !get().reducedMotion }),

      askWipe: (intent) => set({ wipeIntent: intent, screen: "wipe" }),

      confirmWipe: () => {
        const intent = get().wipeIntent;
        const settings = get().settings;
        const active = get().activeSlotId;
        if (intent === "erase" && active) deleteCampaign(active);
        if (intent === "random" || intent === "new") {
          set({
            ...initial,
            settings,
            reducedMotion: !settings.transitions,
            career: intent === "random" ? "aleatoria" : "padrao",
            screen: "awaken",
            draft: { ...EMPTY_DRAFT },
          });
          return;
        }
        set({
          ...initial,
          settings,
          reducedMotion: !settings.transitions,
          screen: "title",
          draft: { ...EMPTY_DRAFT },
        });
      },

      clearError: () => set({ error: "" }),

      openHub: (screen) => {
        const raw = get().climber;
        if (!raw) return;
        let c = migrateClimber(raw);
        const unfinished = get().side === "torre" && !c.run.rei;
        if ((screen === "guildhall" || screen === "social") && unfinished) {
          set({ leavePrompt: screen === "guildhall" ? "guild" : "social", climber: c });
          return;
        }
        const tab = tabOf(screen) ?? "local";
        const memory = { ...emptyMemory(), ...(get().hubMemory ?? {}) };
        const cur = tabOf(get().screen);
        if (cur) memory[cur] = get().screen;
        let dest = screen;
        if (tab === "local") dest = localDest(memory, get().side);
        else dest = memory[tab] || screen;
        if (tab === "guild") c = ensureBoard(ensureNpcs(c));
        memory[tab] = dest;
        set({ climber: c, screen: dest, hubTab: tab, hubMemory: memory, error: "", origin: "board" });
      },

      askLeave: (tab) => set({ leavePrompt: tab }),

      cancelLeave: () => set({ leavePrompt: null }),

      leaveTower: () => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        const unfinished = !c.run.rei;
        const floor = Math.max(1, c.floor || 1);
        const cost = unfinished ? 10 + floor : 0;
        if (c.energy < cost) {
          pushPulse({ kind: "energy", title: "Sem fôlego", detail: `Sair agora pede ${cost}.` });
          return;
        }
        let next: Climber = { ...c, energy: Math.max(0, c.energy - cost) };
        if (unfinished) {
          next = advanceClock(next, 2);
          pushPulse({ kind: "energy", title: `−${cost}`, detail: "fôlego ao sair da Torre" });
        }
        const prompt = get().leavePrompt;
        const tab: HubTab = prompt === "guild" || prompt === "social" ? prompt : "local";
        let dest: Screen = tab === "guild" ? "guildhall" : tab === "social" ? "social" : "local";
        if (tab === "guild") next = ensureBoard(ensureNpcs(next));
        const memory = { ...emptyMemory(), ...(get().hubMemory ?? {}), local: "local" as Screen };
        memory[tab] = dest;
        set({
          climber: pushLog(next, log(next.floor, unfinished ? `Saiu da Torre antes da hora. ${cost} de fôlego, duas horas.` : "Saiu da Torre. O habitat continua no lugar.")),
          side: "fora",
          screen: dest,
          hubTab: tab,
          hubMemory: memory,
          leavePrompt: null,
          error: "",
        });
      },

      buyPotion: () => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        const price = ouroNoAndar(POCAO_COMUM, c.floor);
        const spent = spendOuro(c, price, "poção comum");
        if (!spent) return;
        set({
          climber: pushLog({ ...spent, potions: c.potions + 1 }, log(c.floor, `Poção comum, ${price} ouros.`)),
          error: "",
        });
        pushPulse({ kind: "item", title: "Poção", detail: "×1" });
      },

      restNow: () => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        const spent = spendPatrono(c, DESCANSO_ACAMPAMENTO, "o descanso");
        if (!spent) return;
        set({
          climber: pushLog(
            {
              ...spent,
              integrity: Math.min(100, c.integrity + 18),
              strain: Math.max(0, c.strain - 8),
            },
            log(c.floor, `Descanso, ${DESCANSO_ACAMPAMENTO} patronos.`),
          ),
          error: "",
        });
      },

      repairBody: () => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        if (c.integrity >= 100) {
          pushPulse({ kind: "energy", title: "Nada a reparar", detail: "O corpo já está inteiro." });
          return;
        }
        const spent = spendPatrono(c, REPARO_EMERGENCIA, "o reparo");
        if (!spent) return;
        set({
          climber: pushLog(
            { ...spent, integrity: 100 },
            log(c.floor, `Reparo de emergência, ${REPARO_EMERGENCIA} patronos. O corpo volta ao inteiro.`),
          ),
          error: "",
        });
      },

      trainAttr: () => {
        pushPulse({ kind: "patronus", title: "Sem caminho", detail: "Atributo não se compra com patrono." });
      },

      moveAttr: (from, to) => {
        const raw = get().climber;
        if (!raw || from === to) return;
        const c = migrateClimber(raw);
        const lo = ATTR_BAND[c.rank][0];
        if (c.fragmentos < 1) {
          set({ error: "Fragmento não se compra com patronus." });
          return;
        }
        if (c.attrs[from] <= lo) {
          set({ error: "A faixa do rank não deixa esse ponto sair." });
          return;
        }
        if (c.attrs[to] >= attrCap(c.rank)) {
          set({ error: "O destino já está no teto desta letra." });
          return;
        }
        const next = noteStamina(c, {
          ...c,
          fragmentos: c.fragmentos - 1,
          attrs: { ...c.attrs, [from]: c.attrs[from] - 1, [to]: c.attrs[to] + 1 },
        });
        set({
          climber: next,
          error: "",
        });
      },

      prepareAlloc: () => {
        const kit = creationKit("F");
        set({
          awakenStep: 13,
          alloc: { forca: kit.base, agilidade: kit.base, vigor: kit.base, mente: kit.base, presenca: kit.base, mana: kit.base },
          error: "",
        });
      },

      nudgeAlloc: (key, dir) => {
        const kit = creationKit("F");
        const alloc = get().alloc;
        if (!alloc) return;
        const spent = allocSpent(alloc, kit.base);
        if (dir > 0 && spent >= kit.free) return;
        if (dir > 0 && alloc[key] >= kit.cap) return;
        if (dir < 0 && alloc[key] <= kit.base) return;
        set({ alloc: { ...alloc, [key]: alloc[key] + dir }, error: "" });
      },

      learnSkill: (id) => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        const node = NODES.find((n) => n.id === id);
        if (!node || node.className !== c.className || node.cost <= 0) return;
        if (c.skillIds.includes(id)) return;
        if (node.requires && !c.skillIds.includes(node.requires)) return;
        const price = nextSkillCost(c.skillIds, c.className);
        const spent = spendPatrono(c, price, SKILLS[id]?.name ?? id);
        if (!spent) return;
        set({
          climber: noteStamina(c, { ...spent, skillIds: [...c.skillIds, id] }),
          error: "",
        });
      },

      placeOrder: (pieceId, focusId, extras) => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        if (c.commission) {
          set({ error: "O banco da forja já tem uma nota." });
          return;
        }
        const pricedQuote = quote(pieceId, focusId, extras);
        if (!pricedQuote) return;
        const priced = orderFrom(pricedQuote, c.day || 1);
        set({ climber: { ...c, commission: priced }, error: "" });
      },

      deliverOrder: () => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        const order = c.commission;
        if (!order) return;
        if ((c.day || 1) > order.dueDay) {
          set({ climber: ensureBoard(c), error: "O prazo já passou." });
          return;
        }
        const paid = payForge(c.inventory, order.materials);
        if (!paid) {
          set({ error: "Ainda falta material no banco." });
          return;
        }
        const inventory = paid.inventory;
        const made = paid.crude ? inferiorOf(asCrafted(order)) : asCrafted(order);
        inventory[made.id] = 1;
        const equipment = { ...c.equipment };
        if (!equipment[made.slot]) equipment[made.slot] = made.id;
        const equipped = made.slot === "arma" ? (c.equipped ?? made.id) : c.equipped;
        const pay = patronoEncomenda(Boolean(order.attrKey), Boolean(paid.crude));
        const gained = { ...c, inventory, equipment, equipped, crafted: { ...c.crafted, [made.id]: made }, commission: null, patronus: c.patronus + pay };
        pushPulse({ kind: "item", title: made.name, detail: "×1" });
        pushPulse({ kind: "patronus", title: `+${pay}`, detail: "encomenda" });
        set({
          error: "",
          climber: pushLog(gained, log(c.floor, `${made.name} saiu da forja. A nota pagou ${pay} patronos.`)),
        });
      },

      buyShop: (id) => {
        const row = SHOP.find((item) => item.id === id);
        const raw = get().climber;
        if (!row || !raw) return;
        const c = migrateClimber(raw);
        if (row.kind === "tratar") {
          get().restNow();
          return;
        }
        if (row.kind === "reparo") {
          get().repairBody();
          return;
        }
        if (row.kind === "pocao") {
          const price = ouroNoAndar(POCAO_COMUM, c.floor);
          const spent = spendOuro(c, price, row.name);
          if (!spent) return;
          set({ climber: { ...spent, potions: c.potions + 1 } });
          pushPulse({ kind: "item", title: "Poção", detail: "×1" });
          return;
        }
        pushPulse({ kind: "energy", title: "Banca errada", detail: "Equipamento pronto só sai fora, em ouro." });
      },

      buyStock: (id) => {
        const piece = stockById(id);
        const raw = get().climber;
        if (!piece || !raw) return;
        const c = migrateClimber(raw);
        const screen = get().screen;
        if (screen !== "gold-shop" || piece.coin !== "ouro") {
          pushPulse({ kind: "energy", title: "Banca errada", detail: "Equipamento pronto só sai fora, em ouro." });
          return;
        }
        const price = ouroNoAndar(piece.price, c.floor);
        if ((c.inventory[id] ?? 0) >= 1) {
          pushPulse({ kind: "item", title: "Já está na sacola", detail: piece.name });
          return;
        }
        const spent = spendOuro(c, price, piece.name);
        if (!spent) return;
        const made = stockAsCrafted(piece);
        const equipment = { ...c.equipment };
        if (!equipment[piece.slot]) equipment[piece.slot] = id;
        const equipped = piece.slot === "arma" ? (equipment.arma ?? c.equipped) : c.equipped;
        const next = pushLog(
          {
            ...spent,
            inventory: { ...spent.inventory, [id]: 1 },
            equipment,
            equipped,
            crafted: { ...spent.crafted, [id]: made },
          },
          log(c.floor, `${piece.name} saiu da loja de ouro por ${price} ouros. Conjunto ${piece.grade}.`),
        );
        pushPulse({ kind: "item", title: piece.name, detail: "×1" });
        set({ climber: next, error: "" });
      },

      buyCrude: (id) => {
        const row = crudeById(id);
        const raw = get().climber;
        if (!row || !raw) return;
        if (get().screen !== "alchemist") return;
        const c = migrateClimber(raw);
        const price = ouroNoAndar(row.gold, c.floor);
        const spent = spendOuro(c, price, row.name);
        if (!spent) return;
        const inventory = { ...spent.inventory, [id]: (spent.inventory[id] ?? 0) + 1 };
        set({
          climber: pushLog(
            { ...spent, inventory },
            log(c.floor, `${row.name} por ${price} ouros. Qualidade baixa. A forja aceita, e a peça sai inferior.`),
          ),
          error: "",
        });
        pushPulse({ kind: "item", title: row.name, detail: "×1" });
      },

      syncStall: () => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        const seed = stallSeed(c.day || 1, c.stallRoll || 0);
        if (c.stallSeed === seed && c.stallLeft) return;
        const left: Record<string, number> = {};
        for (const row of stallStock(seed)) left[row.id] = row.qty;
        set({ climber: { ...c, stallSeed: seed, stallLeft: left } });
      },

      buyStall: (id) => {
        const row = matById(id);
        const raw = get().climber;
        if (!row || !raw || !row.forge) return;
        const c = migrateClimber(raw);
        const left = { ...(c.stallLeft ?? {}) };
        if ((left[id] ?? 0) <= 0) {
          pushPulse({ kind: "item", title: "Acabou hoje", detail: row.name });
          return;
        }
        const price = ouroNoAndar(row.patronus, c.floor);
        const spent = spendOuro(c, price, row.name);
        if (!spent) return;
        left[id] -= 1;
        const inventory = { ...spent.inventory, [id]: (spent.inventory[id] ?? 0) + 1 };
        set({
          climber: pushLog(
            { ...spent, inventory, stallLeft: left },
            log(c.floor, `${row.name} saiu da banca do mapa por ${price} ouros.`),
          ),
        });
        pushPulse({ kind: "item", title: row.name, detail: "×1" });
      },

      sellStall: (id) => {
        const price = sellPrice(id);
        const row = matById(id);
        const raw = get().climber;
        if (price == null || !row || !raw) return;
        const c = migrateClimber(raw);
        const n = c.inventory[id] ?? 0;
        if (n <= 0) return;
        const inventory = { ...c.inventory, [id]: n - 1 };
        const next = { ...c, ouro: (c.ouro || 0) + price, inventory };
        set({
          climber: pushLog(next, log(c.floor, `A banca comprou 1 × ${row.name} por ${price} ouros.`)),
        });
        pushPulse({ kind: "energy", title: `+${price}`, detail: "ouros" });
      },

      buyHerb: (id) => {
        const row = herbById(id);
        const raw = get().climber;
        if (!row || !raw) return;
        const c = migrateClimber(raw);
        const price = ouroNoAndar(row.gold, c.floor);
        const spent = spendOuro(c, price, row.name);
        if (!spent) return;
        const inventory = { ...spent.inventory, [id]: (spent.inventory[id] ?? 0) + 1 };
        set({
          climber: pushLog({ ...spent, inventory }, log(c.floor, `${row.name} por ${price} ouros.`)),
        });
        pushPulse({ kind: "item", title: row.name, detail: "×1" });
      },

      useHerb: (id) => {
        const row = herbById(id);
        const raw = get().climber;
        if (!row || !raw) return;
        const c = migrateClimber(raw);
        if ((c.inventory[id] ?? 0) <= 0) {
          pushPulse({ kind: "item", title: "Sem erva", detail: row.name });
          return;
        }
        const ailments = c.ailments ?? [];
        if (!ailments.includes(row.mal)) {
          pushPulse({ kind: "energy", title: "Sem esse mal", detail: "A erva fica na sacola." });
          return;
        }
        const inventory = { ...c.inventory, [id]: (c.inventory[id] ?? 0) - 1 };
        set({
          climber: pushLog(
            { ...c, inventory, ailments: ailments.filter((mal) => mal !== row.mal) },
            log(c.floor, `${row.name} tira ${row.mal} do corpo.`),
          ),
        });
      },

      buyAlchemy: (id) => {
        const row = alchemyById(id);
        const raw = get().climber;
        if (!row || !raw) return;
        const c = migrateClimber(raw);
        const parts = alchemyIngredients(row);
        for (const part of parts) {
          if ((c.inventory[part.id] ?? 0) < part.count) {
            pushPulse({ kind: "item", title: "Sem ingrediente", detail: ITEMS[part.id]?.name ?? part.id });
            return;
          }
        }
        const price = ouroNoAndar(row.gold, c.floor);
        const spent = spendOuro(c, price, row.name);
        if (!spent) return;
        const inventory = { ...spent.inventory, [id]: (spent.inventory[id] ?? 0) + 1 };
        for (const part of parts) inventory[part.id] = (inventory[part.id] ?? 0) - part.count;
        set({
          climber: pushLog({ ...spent, inventory }, log(c.floor, `${row.name} por ${price} ouros.`)),
        });
        pushPulse({ kind: "item", title: row.name, detail: "×1" });
      },

      useAlchemy: (id) => {
        const row = alchemyById(id);
        const raw = get().climber;
        if (!row || !raw) return;
        const c = migrateClimber(raw);
        if ((c.inventory[id] ?? 0) <= 0) {
          pushPulse({ kind: "item", title: "Sem frasco", detail: row.name });
          return;
        }
        const inventory = { ...c.inventory, [id]: (c.inventory[id] ?? 0) - 1 };
        if (row.kind === "perm" && row.attr) {
          const cap = attrCap(c.rank);
          if (c.attrs[row.attr] >= cap) {
            pushPulse({ kind: "energy", title: "Teto da letra", detail: `${row.attr} já está em ${cap}.` });
            return;
          }
          const attrs = { ...c.attrs, [row.attr]: c.attrs[row.attr] + 1 };
          const next = noteStamina(c, { ...c, inventory, attrs });
          set({
            climber: pushLog(next, log(c.floor, `${row.name}. ${row.attr} sobe de vez.`)),
          });
          return;
        }
        if (row.kind === "buff" && row.attr) {
          const tempAttrs = { ...(c.tempAttrs ?? {}), [row.attr]: 4 };
          const next = noteStamina(c, { ...c, inventory, tempAttrs });
          set({
            climber: pushLog(next, log(c.floor, `${row.name}. +4 até dormir.`)),
          });
          return;
        }
        const body = liveOf({ ...c, inventory });
        const ratio = id.includes("forte") ? 0.7 : 0.4;
        if (row.kind === "heal-hp") {
          const current = c.vitals ? c.vitals.hp : body.stats.maxHp;
          if (current >= body.stats.maxHp) {
            pushPulse({ kind: "energy", title: "Vida cheia", detail: "A poção fica na sacola." });
            return;
          }
          const hp = Math.min(body.stats.maxHp, current + Math.max(1, Math.round(body.stats.maxHp * ratio)));
          const mana = c.vitals ? c.vitals.mana : body.maxMana;
          set({
            climber: pushLog({ ...c, inventory, vitals: { hp, mana } }, log(c.floor, `Poção de vida. ${Math.round(hp)}.`)),
          });
          return;
        }
        const currentMana = c.vitals ? c.vitals.mana : body.maxMana;
        if (currentMana >= body.maxMana) {
          pushPulse({ kind: "energy", title: "Mana cheia", detail: "A poção fica na sacola." });
          return;
        }
        const mana = Math.min(body.maxMana, currentMana + Math.max(1, Math.round(body.maxMana * ratio)));
        const hp = c.vitals ? c.vitals.hp : body.stats.maxHp;
        set({
          climber: pushLog({ ...c, inventory, vitals: { hp, mana } }, log(c.floor, `Poção de mana. ${Math.round(mana)}.`)),
        });
      },

      startArena: (id) => {
        set({ arena: true, runFight: arenaStart(id), combat: null, screen: "combat", error: "" });
      },

      finishArena: () => {
        set({ arena: false, runFight: null, combat: null, screen: "arena", error: "" });
      },

      exchangeGold: (dir, amount) => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        if (dir === "to-patronus") {
          pushPulse({ kind: "patronus", title: "Sem caminho", detail: "Ouro não vira patrono." });
          return;
        }
        const asked = amount == null ? 1 : Math.floor(amount);
        const n = Math.max(0, Math.min(c.patronus, asked));
        if (n < 1) {
          pushPulse({ kind: "patronus", title: "Sem patrono", detail: "a troca" });
          return;
        }
        const spent = spendPatrono(c, n, "a troca");
        if (!spent) return;
        const gold = n * OURO_POR_PATRONO;
        set({
          climber: pushLog(
            { ...spent, ouro: (spent.ouro || 0) + gold },
            log(c.floor, `${n} patrono${n === 1 ? "" : "s"} viraram ${gold} ouros. O caminho inverso não existe.`),
          ),
        });
        pushPulse({ kind: "energy", title: `+${gold}`, detail: "ouros" });
      },

      offerStar: (amount) => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        const n = Math.floor(Number(amount));
        if (!Number.isFinite(n) || n < 1) {
          pushPulse({ kind: "patronus", title: "Sem patrono", detail: "a oferenda pede pelo menos 1" });
          return;
        }
        const spent = spendPatrono(c, n, "a oferenda");
        if (!spent) return;
        set({
          climber: pushLog(spent, log(c.floor, `Oferenda de ${n} patronos à constelação. Não volta.`)),
        });
      },

      sellStock: (id) => {
        const piece = stockById(id);
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        if (!piece) {
          pushPulse({ kind: "item", title: "Sem caminho", detail: "A loja só recompra o que ela vendeu." });
          return;
        }
        if ((c.inventory[id] ?? 0) < 1) {
          pushPulse({ kind: "item", title: "Nada disso", detail: piece.name });
          return;
        }
        const price = vendaEquipamento(ouroNoAndar(piece.price, c.floor));
        const inventory = { ...c.inventory, [id]: (c.inventory[id] ?? 0) - 1 };
        const equipment = { ...c.equipment };
        for (const slot of Object.keys(equipment) as (keyof typeof equipment)[]) {
          if (equipment[slot] === id) equipment[slot] = null;
        }
        const equipped = c.equipped === id ? null : c.equipped;
        const next = noteStamina(c, { ...c, inventory, equipment, equipped, ouro: (c.ouro || 0) + price });
        pushPulse({ kind: "energy", title: `+${price}`, detail: "ouros" });
        pushPulse({ kind: "item", title: piece.name, detail: "−1" });
        set({
          climber: pushLog(next, log(c.floor, `${piece.name} vendido por ${price} ouros. Quarenta por cento do preço de compra.`)),
        });
      },

      repairGear: (id) => {
        const piece = stockById(id);
        const raw = get().climber;
        if (!piece || !raw) return;
        const c = migrateClimber(raw);
        if ((c.inventory[id] ?? 0) < 1) {
          pushPulse({ kind: "item", title: "Nada disso", detail: piece.name });
          return;
        }
        if (c.integrity >= 100) {
          pushPulse({ kind: "energy", title: "Nada a reparar", detail: "O corpo já está inteiro." });
          return;
        }
        const price = reparoEquipamento(ouroNoAndar(piece.price, c.floor));
        const spent = spendOuro(c, price, piece.name);
        if (!spent) return;
        set({
          climber: pushLog(
            { ...spent, integrity: 100 },
            log(c.floor, `Reparo de ${piece.name}, ${price} ouros. Dez por cento do valor. O corpo volta ao inteiro.`),
          ),
        });
      },

      equipSlot: (slot, id) => {
        const raw = get().climber;
        if (!raw) return;
        const c = migrateClimber(raw);
        if (id && ((c.inventory[id] ?? 0) < 1 || !fitsSlot(c, id, slot))) return;
        const equipment = { ...c.equipment, [slot]: id };
        const equipped = slot === "arma" ? id : c.equipped;
        const next = noteStamina(c, { ...c, equipment, equipped });
        set({ climber: next });
      },

      loadSlot: (id) => {
        const slot = loadCampaign(id);
        if (!slot) return;
        const climber = migrateClimber(slot.climber);
        const screen = ((slot.screen || "local") === "tower" || (slot.screen || "local") === "board" ? "local" : slot.screen || "local") as Screen;
        const side = placeSide(screen === "combat" ? "habitat" : screen, "fora");
        const tab = tabOf(screen === "combat" ? "habitat" : screen);
        const hubMemory = emptyMemory();
        if (tab) hubMemory[tab] = screen === "combat" ? "habitat" : screen;
        set({
          climber,
          activeSlotId: slot.id,
          screen: screen === "combat" ? "habitat" : screen,
          side,
          hubTab: tab ?? "local",
          hubMemory,
          wild: (slot.wild as WildId | null) ?? null,
          career: slot.career,
          combat: null,
          error: "",
        });
      },

      deleteSlot: (id) => {
        deleteCampaign(id);
        if (get().activeSlotId === id) {
          set({ climber: null, activeSlotId: null, screen: "saves", combat: null });
        }
      },

      saveNow: () => {
        const s = get();
        if (!s.climber) return;
        const activeSlotId = snapshot({
          activeSlotId: s.activeSlotId,
          climber: migrateClimber(s.climber),
          screen: s.screen,
          wild: s.wild,
          career: s.career,
        });
        set({ activeSlotId });
        pushPulse({ kind: "energy", title: "Salvo", detail: s.climber.name });
        void pushCarried();
      },

      setSettings: (patch) => {
        const settings = normalizeSettings({ ...get().settings, ...patch });
        set({ settings, reducedMotion: !settings.transitions });
      },
    }),
    {
      name: "eden-escalada-v1",
      skipHydration: true,
      version: 3,
      migrate: (persisted) => {
        const state = persisted as EdenData;
        if (state?.climber) state.climber = migrateClimber(state.climber);
        return state;
      },
      partialize: (s) => ({
        climber: s.climber,
        screen: s.screen,
        origin: s.origin,
        draft: s.draft,
        awakenStep: s.awakenStep,
        activeFloor: s.activeFloor,
        habitatFloor: s.habitatFloor,
        resolution: s.resolution,
        pendingMotive: s.pendingMotive,
        handoffId: s.handoffId,
        reducedMotion: s.reducedMotion,
        wipeIntent: s.wipeIntent,
        quizAnswers: s.quizAnswers,
        rolledSkill: s.rolledSkill,
        skillRerolled: s.skillRerolled,
        rolledStar: s.rolledStar,
        rolledRank: s.rolledRank,
        career: s.career,
        side: s.side,
        hubTab: s.hubTab,
        hubMemory: s.hubMemory,
        activeSlotId: s.activeSlotId,
        settings: s.settings,
        combat: s.combat,
        placeId: s.placeId,
        recon: s.recon,
      }),
    },
  ),
);
