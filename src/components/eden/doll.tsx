import { useState } from "react";
import { ATTR_INFO, type GearSlot } from "@/eden/canon";
import { fitsSlot, SLOT_LABEL, gearOf } from "@/eden/craft";
import { portraitOf } from "@/eden/figures";
import { NODES, nextSkillCost } from "@/eden/skills";
import { HERBS } from "@/eden/stock";
import { ITEMS, SKILLS, playerStats } from "@/eden/world";
import { useEden } from "@/eden/store";
import { Ghost, Note, P } from "@/components/eden/ui";

const LEFT: GearSlot[] = ["arma", "peito", "vestimenta", "capa", "anel"];
const RIGHT: GearSlot[] = ["elmo", "braco", "calca", "bota", "acessorio", "utensilio"];

function itemName(c: { crafted: Record<string, { name: string }> }, id: string | null): string {
  if (!id) return "vazio";
  return c.crafted[id]?.name ?? ITEMS[id]?.name ?? id;
}

export function DollSheet() {
  const c = useEden((s) => s.climber);
  const equip = useEden((s) => s.equipSlot);
  const learn = useEden((s) => s.learnSkill);
  const useHerb = useEden((s) => s.useHerb);
  const open = useEden((s) => s.open);
  const error = useEden((s) => s.error);
  const [slot, setSlot] = useState<GearSlot | null>(null);
  if (!c) return null;
  const body = c;
  const tree = NODES.filter((node) => node.className === c.className);
  const skillPrice = nextSkillCost(c.skillIds, c.className);
  const options = slot
    ? Object.entries(c.inventory).filter(([id, n]) => n > 0 && fitsSlot(c, id, slot))
    : [];

  function column(slots: GearSlot[]) {
    return (
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {slots.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSlot(key)}
            className="min-h-11 rounded-card border border-line bg-surface px-2 py-1 text-left"
          >
            <span className="block text-xs tracking-widest text-muted uppercase">{SLOT_LABEL[key]}</span>
            <span className="block truncate text-sm text-fg">{itemName(body, body.equipment[key])}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs tracking-widest text-ember uppercase">{c.className}</p>
        <h1 className="font-display text-4xl">{c.name}</h1>
        <p className="text-sm text-muted">
          {c.rank} · nível {c.level} · {c.skillPoints} ponto{c.skillPoints === 1 ? "" : "s"} de habilidade
        </p>
      </div>
      <div className="flex items-stretch gap-2">
        {column(LEFT)}
        <img src={portraitOf(c.className)} alt="" className="figure-cut w-[34%] shrink-0 self-center object-contain" />
        {column(RIGHT)}
      </div>
      {slot ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted">{SLOT_LABEL[slot]}</p>
          <Ghost onClick={() => { equip(slot, null); setSlot(null); }}>Tirar</Ghost>
          {options.length === 0 ? <P muted>Nada na sacola cabe aqui.</P> : null}
          {options.map(([id]) => (
            <Ghost key={id} onClick={() => { equip(slot, id); setSlot(null); }}>
              {itemName(c, id)}
            </Ghost>
          ))}
        </div>
      ) : null}
      {error ? <p className="text-sm text-ember">{error}</p> : null}
      <h2 className="font-display text-2xl">Habilidades</h2>
      <div className="flex flex-col gap-2">
        {tree.map((node) => {
          const known = c.skillIds.includes(node.id);
          const ready = !node.requires || c.skillIds.includes(node.requires);
          const skill = SKILLS[node.id];
          const short = ready && !known && node.cost > 0 && c.patronus < skillPrice;
          return (
            <button
              key={node.id}
              type="button"
              disabled={known || !ready}
              onClick={() => learn(node.id)}
              className={`min-h-14 rounded-card border border-line bg-surface px-3 py-2 text-left disabled:opacity-50 ${short ? "opacity-40" : ""}`}
            >
              <span className="block text-fg">{skill?.name ?? node.id}</span>
              <span className="block text-sm text-muted">
                {known ? "Já é sua" : node.cost === 0 ? "Nasce com a classe" : ready ? `${skillPrice} patronos` : "Ainda fechada"}
                {skill ? ` · ${skill.text}` : ""}
              </span>
            </button>
          );
        })}
      </div>
      <Note>Atributo não se compra com patrono. Sobe com a letra, com o que você veste e com o alquimista.</Note>
      <h2 className="font-display text-2xl">Atributos</h2>
      {ATTR_INFO.map((row) => (
        <div key={row.key} className="border-b border-line py-2">
          <div className="flex justify-between gap-3">
            <span className="text-fg">{row.label}</span>
            <span className="tabular-nums text-ember">{c.attrs[row.key]}</span>
          </div>
          <p className="text-sm text-pretty text-muted">{row.does}</p>
        </div>
      ))}
      <PowerLine />
      <h2 className="font-display text-2xl">Mochila</h2>
      {HERBS.every((row) => (c.inventory[row.id] ?? 0) <= 0) ? <P muted>Sem erva na sacola.</P> : null}
      {HERBS.filter((row) => (c.inventory[row.id] ?? 0) > 0).map((row) => (
        <Ghost key={row.id} onClick={() => useHerb(row.id)}>
          Usar {row.name} · {c.inventory[row.id]}
        </Ghost>
      ))}
      <Ghost onClick={() => open("stars")}>Constelações</Ghost>
      <Ghost onClick={() => open("relations")}>Vínculos</Ghost>
    </div>
  );
}

function PowerLine() {
  const c = useEden((s) => s.climber);
  if (!c) return null;
  const gear = gearOf(c);
  const stats = playerStats(c.rank, c.level, gear.weaponId, c.attrs, { weaponAtk: gear.weaponAtk, armorDef: gear.armorDef });
  return (
    <p className="text-sm text-muted tabular-nums">
      Vida {stats.maxHp} · ataque {stats.atk} · defesa {stats.def} · fôlego máximo {c.maxEnergy}
    </p>
  );
}
