const FIG: Record<string, string> = {
  goblin: "/eden/fig/goblin.webp",
  guerreiro: "/eden/fig/guerreiro.webp",
  barbaro: "/eden/fig/barbaro.webp",
  ladino: "/eden/fig/ladino.webp",
  ladrao: "/eden/fig/ladrao.webp",
  mago: "/eden/fig/mago.webp",
  paladino: "/eden/fig/paladino.webp",
  lobo: "/eden/fig/lobo.webp",
  javali: "/eden/fig/javali.webp",
  hiena: "/eden/fig/hiena.webp",
  passaro: "/eden/fig/passaro.webp",
  mamba: "/eden/fig/mamba.webp",
  veado: "/eden/fig/veado.webp",
};

export const ADVENTURERS = ["guerreiro", "barbaro", "ladino", "ladrao", "mago", "paladino"] as const;
export type Adventurer = (typeof ADVENTURERS)[number];

export const ADVENTURER_NAME: Record<Adventurer, string> = {
  guerreiro: "Guerreiro",
  barbaro: "Bárbaro",
  ladino: "Ladino",
  ladrao: "Ladrão",
  mago: "Mago",
  paladino: "Paladino",
};

export function biomeOf(where: string | null | undefined): "mina" | "mata" | "campo" | "povoado" {
  if (where === "mina") return "mina";
  if (where === "mata") return "mata";
  if (where === "forja" || where === "guilda" || where === "taberna" || where === "mercado") return "povoado";
  return "campo";
}

export function habitatSrc(biome: string): string {
  if (biome === "mina") return "/eden/mina.webp";
  if (biome === "mata") return "/eden/mata.webp";
  if (biome === "povoado") return "/eden/guilda.webp";
  return "/eden/caca.webp";
}

export function figureKey(id: string, klass: string): string {
  if (id.includes("goblin")) return "goblin";
  if (id === "cacador-rival") return FIG[klass] ? klass : "guerreiro";
  if (id.includes("javali")) return "javali";
  if (id.includes("hiena") || id.includes("leao")) return "hiena";
  if (id.includes("passaro")) return "passaro";
  if (id.includes("mamba")) return "mamba";
  if (id.includes("veado")) return "veado";
  if (id.includes("lobo")) return "lobo";
  return "lobo";
}

export function portraitOf(className: string): string {
  if (className === "Caçador") return FIG.ladino;
  if (className === "Presença") return FIG.paladino;
  if (className === "Apostador") return FIG.ladrao;
  if (className === "Contenção") return FIG.guerreiro;
  if (className === "Suporte") return FIG.mago;
  return "/eden/fig/escalador.webp";
}

export function figureSrc(id: string, klass: string): string {
  return FIG[figureKey(id, klass)] ?? FIG.lobo;
}
