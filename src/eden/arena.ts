import { manaPool, magicPower, type GoblinId, type RunFight, type ZoneId } from "@/eden/live";
import { playerStats } from "@/eden/world";

export const ARENA_MOBS: { id: GoblinId; name: string; line: string; src: string; zone: ZoneId }[] = [
  { id: "leve", name: "Goblin leve", line: "Ataque rápido. O mais simples.", src: "/eden/goblin/leve-conv.webp", zone: "bosque" },
  { id: "pesado", name: "Goblin pesado", line: "Ataque pesado. Aguenta porrada e quebra a defesa física.", src: "/eden/goblin/pesado-conv.webp", zone: "montanha" },
  { id: "paladino", name: "Goblin paladino", line: "Escudo e acúmulo. O dano tomado volta em dobro.", src: "/eden/goblin/paladino-conv.webp", zone: "floresta" },
  { id: "xama", name: "Goblin xamã", line: "Reflexão. Físico volta. Magia entra. Vida dobrada.", src: "/eden/goblin/xama-conv.webp", zone: "floresta" },
  { id: "hiena", name: "Hiena", line: "Ataque rápido. Só no andar. Fora da Torre ela continua em turnos.", src: "/eden/goblin/hiena-conv.webp", zone: "bosque" },
  { id: "rei", name: "Rei goblin", line: "Piso do andar 10. Teto do rank C, dobrado. O rápido carrega como o leve.", src: "/eden/goblin/rei-conv.webp", zone: "floresta" },
];

/** Worst body in the game: rank F, level 1, no gear, no skill. Fresh every fight. */
export function arenaStart(id: GoblinId): RunFight {
  const mob = ARENA_MOBS.find((row) => row.id === id) ?? ARENA_MOBS[0];
  const attrs = { forca: 10, agilidade: 10, vigor: 10, mente: 10, presenca: 10, mana: 10 };
  const stats = playerStats("F", 1, null, attrs);
  const maxMana = manaPool(10);
  return {
    zone: mob.zone,
    only: mob.id,
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    mana: maxMana,
    maxMana,
    atk: stats.atk,
    def: stats.def,
    mag: Math.round(magicPower(10, 10) * 10) / 10,
    spd: stats.spd,
    crit: 0,
    counters: [],
  };
}
