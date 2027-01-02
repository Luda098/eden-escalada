/** Patrono buys power inside the tower. Ouro buys life outside. Ouro never becomes patrono. */

export const OURO_POR_PATRONO = 8;

export const DESCANSO_ACAMPAMENTO = 3;
export const REPARO_EMERGENCIA = 5;

export const QUARTO = 12;
export const REFEICAO = 6;
export const DESCANSO_CURTO = 4;

export const POCAO_COMUM = 15;
export const POCAO_FORTE = 40;
export const ANTIDOTO = 25;

/** First clear of a floor. Floor 1 is 60. */
export function patronoAndar(floor: number): number {
  return 50 + Math.max(1, floor) * 10;
}

/** Separate from the floor clear. Paid only when a floor boss actually falls. */
export function patronoChefe(floor: number): number {
  return 40 + Math.max(1, floor) * 8;
}

/** Skill level 1 is 10. Each skill keeps its own curve. From 6 on, the cost doubles. */
export function custoHabilidade(nivel: number): number {
  const curva = [0, 10, 25, 55, 110, 200];
  if (nivel <= 0) return 0;
  if (nivel <= 5) return curva[nivel] ?? 200;
  return 200 * 2 ** (nivel - 5);
}

/** Same-day repeatable mission: 100%, 60%, 35%, then 20%. */
export function taxaMissao(vezesJaPagas: number): number {
  if (vezesJaPagas <= 0) return 1;
  if (vezesJaPagas === 1) return 0.6;
  if (vezesJaPagas === 2) return 0.35;
  return 0.2;
}

/** Prices outside rise 3% for each floor already cleared. Floor 0 stays at the anchor. */
export function ouroNoAndar(base: number, andaresConcluidos: number): number {
  const n = Math.max(0, andaresConcluidos);
  return Math.max(1, Math.round(base * 1.03 ** n));
}

export function patronoMissao(kind: "coleta" | "caca" | "reconhecimento", cadence: string): number {
  if (kind === "reconhecimento") return 30;
  if (kind === "caca") return cadence === "aleatoria" ? 22 : 18;
  return cadence === "aleatoria" ? 16 : 12;
}

export function patronoEncomenda(rich: boolean, crude: boolean): number {
  if (crude) return 8;
  if (rich) return 20;
  return 14;
}

/** 40% of what the piece cost to buy, at the floor's scaled price. */
export function vendaEquipamento(precoCompra: number): number {
  return Math.max(1, Math.round(precoCompra * 0.4));
}

/** One full repair, outside the tower, in gold. */
export function reparoEquipamento(precoCompra: number): number {
  return Math.max(1, Math.round(precoCompra * 0.1));
}
