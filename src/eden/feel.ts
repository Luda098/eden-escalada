export interface MesaSettings {
  font: "outfit" | "fraunces" | "serif" | "sistema";
  scale: "normal" | "grande";
  vibrate: boolean;
  vibrateHit: boolean;
  vibrateLevel: boolean;
  transitions: boolean;
}

export const DEFAULT_SETTINGS: MesaSettings = {
  font: "outfit",
  scale: "normal",
  vibrate: true,
  vibrateHit: true,
  vibrateLevel: true,
  transitions: true,
};

export function normalizeSettings(raw: Partial<MesaSettings> | null | undefined): MesaSettings {
  return { ...DEFAULT_SETTINGS, ...(raw ?? {}) };
}

/** Phone impact. No-ops on desktop and when the mesa turned it off. */
export function vibrate(settings: MesaSettings, kind: "hit" | "level") {
  if (!settings?.vibrate) return;
  if (kind === "hit" && !settings.vibrateHit) return;
  if (kind === "level" && !settings.vibrateLevel) return;
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(kind === "level" ? [22, 36, 28] : [16, 28, 18]);
  } catch {
    /* some browsers throw if vibration is blocked */
  }
}
