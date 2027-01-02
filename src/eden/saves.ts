import type { Attributes, Climber } from "@/eden/canon";
import { ATTR_BAND } from "@/eden/progression";

/**
 * Campaign save model.
 * Bump SAVE_SCHEMA and push one function onto STEPS when a future model
 * changes the slot shape. Old campaigns walk every missing step, in order.
 * Do not rewrite a shipped step: add a new one.
 */
export const SAVE_SCHEMA = 3;
const FILE_KEY = "eden-campanhas";
const MAX_SLOTS = 8;

export interface CampaignSummary {
  name: string;
  rank: string;
  level: number;
  floor: number;
  day: number;
  className: string;
  where: string;
}

export interface CampaignSlot {
  id: string;
  schema: number;
  savedAt: number;
  summary: CampaignSummary;
  climber: Climber;
  screen: string;
  wild: string | null;
  career: "padrao" | "aleatoria";
}

interface CampaignFile {
  schema: number;
  slots: CampaignSlot[];
}

export interface SaveInput {
  activeSlotId: string | null;
  climber: Climber;
  screen: string;
  wild: string | null;
  career: "padrao" | "aleatoria";
}

function makeId(): string {
  return `c-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

function summarize(c: Climber): CampaignSummary {
  return {
    name: c.name || "Sem nome",
    rank: c.rank || "F",
    level: c.level || 1,
    floor: c.floor || 0,
    day: c.day || 1,
    className: c.className || "",
    where: c.where || "",
  };
}

function safeScreen(screen: string, floor: number): string {
  if (screen === "tower" || screen === "board") return "local";
  if (screen === "combat" || screen === "arena") return floor >= 1 ? "habitat" : "local";
  if (screen === "wipe" || screen === "awaken" || screen === "saves") {
    return floor >= 1 ? "habitat" : "local";
  }
  return screen || "local";
}

/** schema 0 (raw climber or half-written slot) -> schema 1 */
function step0(raw: Record<string, unknown>): CampaignSlot {
  const climber = (raw.climber ?? raw) as Climber;
  const floor = climber?.floor || 0;
  return {
    id: typeof raw.id === "string" ? raw.id : makeId(),
    schema: 1,
    savedAt: typeof raw.savedAt === "number" ? raw.savedAt : Date.now(),
    summary: summarize(climber),
    climber,
    screen: safeScreen(typeof raw.screen === "string" ? raw.screen : "local", floor),
    wild: (raw.wild as string | null) ?? null,
    career: raw.career === "aleatoria" ? "aleatoria" : "padrao",
  };
}

const STEPS: Array<(raw: Record<string, unknown>) => Record<string, unknown>> = [
  (raw) => step0(raw) as unknown as Record<string, unknown>,
  (raw) => step1(raw),
  (raw) => step2(raw),
];

/** schema 1 -> 2: mana competes for the same free points; floor-1 run and vitals. */
function step1(raw: Record<string, unknown>): Record<string, unknown> {
  const climber = { ...(raw.climber as Climber) };
  const rank = climber.rank || "F";
  const attrs = { ...(climber.attrs || {}) } as Attributes;
  if (typeof attrs.mana !== "number") attrs.mana = ATTR_BAND[rank]?.[0] ?? 10;
  const cleared = (climber.floor || 0) >= 1;
  climber.attrs = attrs;
  climber.run = climber.run ?? { bosque: cleared, montanha: cleared, floresta: cleared, rei: cleared };
  if (climber.vitals === undefined) climber.vitals = null;
  return { ...raw, schema: 2, climber };
}

/** schema 2 -> 3: gold exists outside the tower. Ouro never becomes patrono. */
function step2(raw: Record<string, unknown>): Record<string, unknown> {
  const climber = { ...(raw.climber as Climber) };
  if (typeof climber.ouro !== "number") climber.ouro = 0;
  return { ...raw, schema: 3, climber };
}

export function migrateSlot(raw: unknown): CampaignSlot | null {
  if (!raw || typeof raw !== "object") return null;
  let cur = raw as Record<string, unknown>;
  let schema = typeof cur.schema === "number" ? cur.schema : 0;
  if (schema > SAVE_SCHEMA) return null;
  while (schema < SAVE_SCHEMA) {
    const step = STEPS[schema];
    if (!step) return null;
    cur = step(cur);
    schema = typeof cur.schema === "number" ? cur.schema : schema + 1;
  }
  if (!cur.climber || typeof cur.climber !== "object") return null;
  return cur as unknown as CampaignSlot;
}

function emptyFile(): CampaignFile {
  return { schema: SAVE_SCHEMA, slots: [] };
}

export function readCampaigns(): CampaignFile {
  if (typeof localStorage === "undefined") return emptyFile();
  try {
    const text = localStorage.getItem(FILE_KEY);
    if (!text) return emptyFile();
    const parsed = JSON.parse(text) as { schema?: number; slots?: unknown[] };
    const slots = Array.isArray(parsed?.slots) ? parsed.slots.map(migrateSlot).filter((s): s is CampaignSlot => Boolean(s)) : [];
    return { schema: SAVE_SCHEMA, slots };
  } catch {
    return emptyFile();
  }
}

function writeFile(file: CampaignFile) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(FILE_KEY, JSON.stringify({ schema: SAVE_SCHEMA, slots: file.slots }));
}

export function listSlots(): CampaignSlot[] {
  return readCampaigns().slots;
}

/** Writes the open campaign. Returns the slot id so a first save can be remembered. */
export function saveCampaign(input: SaveInput): string {
  const file = readCampaigns();
  const id = input.activeSlotId && file.slots.some((s) => s.id === input.activeSlotId) ? input.activeSlotId : input.activeSlotId || makeId();
  const slot: CampaignSlot = {
    id,
    schema: SAVE_SCHEMA,
    savedAt: Date.now(),
    summary: summarize(input.climber),
    climber: input.climber,
    screen: safeScreen(input.screen, input.climber.floor || 0),
    wild: input.wild,
    career: input.career,
  };
  const slots = [slot, ...file.slots.filter((s) => s.id !== id)].slice(0, MAX_SLOTS);
  writeFile({ schema: SAVE_SCHEMA, slots });
  return id;
}

export function deleteCampaign(id: string) {
  const file = readCampaigns();
  writeFile({ schema: SAVE_SCHEMA, slots: file.slots.filter((s) => s.id !== id) });
}

export function loadCampaign(id: string): CampaignSlot | null {
  return readCampaigns().slots.find((s) => s.id === id) ?? null;
}

/** Merges a carried copy into this device. Newer savedAt wins per slot. */
export function absorbCarried(raw: unknown): void {
  if (!raw || typeof raw !== "object") return;
  const slotsRaw = (raw as { slots?: unknown }).slots;
  if (!Array.isArray(slotsRaw) || slotsRaw.length === 0) return;
  const incoming = slotsRaw.map(migrateSlot).filter((slot): slot is CampaignSlot => Boolean(slot));
  if (incoming.length === 0) return;
  const local = readCampaigns();
  const byId = new Map<string, CampaignSlot>();
  for (const slot of local.slots) byId.set(slot.id, slot);
  for (const slot of incoming) {
    const prev = byId.get(slot.id);
    if (!prev || slot.savedAt >= prev.savedAt) byId.set(slot.id, slot);
  }
  const slots = [...byId.values()].sort((a, b) => b.savedAt - a.savedAt).slice(0, MAX_SLOTS);
  writeFile({ schema: SAVE_SCHEMA, slots });
}
