import { useState } from "react";
import { figureSrc, habitatSrc } from "@/eden/figures";
import { gearOf } from "@/eden/craft";
import { applyPassives } from "@/eden/skills";
import { ATTR_INFO, guildLabel, type AttrKey } from "@/eden/canon";
import { damageRange, foeIntent } from "@/eden/combat";
import { CREATURES, FORGE, ITEMS, ORES, PLACES, RUPTURES, SITES, SKILLS, creature, opinionLabel, playerStats, reconDef } from "@/eden/world";
import { FLOOR_REWARDS, attrCap, canEnterRupture, gearPrice, priceAt, xpToNext } from "@/eden/progression";
import { patronoMissao, taxaMissao } from "@/eden/money";
import { useEden } from "@/eden/store";
import { ChoiceButton, Ghost, H, Kicker, Note, P, Primary } from "@/components/eden/ui";
import { SceneBanner, GuildRest, useSceneReady, PLACE_ART } from "@/components/eden/field";

function missionPay(kind: "coleta" | "caca" | "reconhecimento", cadence: string, pays: number): number {
  return Math.max(1, Math.round(patronoMissao(kind, cadence) * taxaMissao(pays)));
}

function coins(n: number): string {
  return `${n.toLocaleString("pt-BR")} patronos`;
}

function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const filled = max <= 0 ? 0 : Math.max(0, Math.min(10, Math.round((value / max) * 10)));
  return (
    <div>
      <div className="mb-1 flex justify-between gap-3 text-xs text-muted">
        <span>{label}</span>
        <span className="tabular-nums text-fg">
          {value}/{max}
        </span>
      </div>
      <div className="grid grid-cols-10 gap-1" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className={i < filled ? "h-2 rounded-sm bg-ember" : "h-2 rounded-sm bg-line"} />
        ))}
      </div>
    </div>
  );
}

export function Campo() {
  const c = useEden((s) => s.climber);
  const open = useEden((s) => s.open);
  const openPlace = useEden((s) => s.openPlace);
  if (!c) return null;
  const skill = SKILLS[c.skillIds[0] ?? ""];
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Andar 1 · habitat</Kicker>
      <H size="md">Campo aberto</H>
      <P>
        Céu azul, nuvem alta, verde até onde a vista cansa. Clareiras imensas, mata fechada nas bordas, riachos em
        algum ponto do verde. Não há gado. Há caça, predador, e a única sociedade do andar: os goblins.
      </P>
      <P muted>
        Quem já concluiu o desafio começou a construir. A forja e a guilda dos caçadores estão de pé. Você não
        precisa se registrar — pode só caçar, em qualquer guilda ou em nenhuma.
      </P>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Nível" value={String(c.level)} />
        <Stat label="Rank" value={c.rank} />
        <Stat label="Patronus" value={c.patronus.toLocaleString("pt-BR")} />
      </div>
      <p className="text-sm text-muted">
        {c.fragmentos} fragmentos · {c.potions} poções
      </p>
      <Meter value={c.xp} max={xpToNext(c.rank, c.level)} label="Experiência neste nível" />
      {skill ? <Note>Habilidade inata: {skill.name}. {skill.text}</Note> : null}
      <Primary onClick={() => open("guildhall")}>Quadro de contratos</Primary>
      <Ghost onClick={() => open("forge")}>Forja</Ghost>
      <Ghost onClick={() => open("extract")}>Extrair</Ghost>
      <Ghost onClick={() => open("fauna")}>Fauna e atributos</Ghost>
      <div className="flex flex-col gap-2">
        {PLACES.map((place) => (
          <button
            key={place.id}
            type="button"
            onClick={() => openPlace(place.id)}
            className="flex min-h-14 flex-col items-start rounded-card border border-line bg-surface px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            <span className="text-fg">{place.name}</span>
            <span className="text-sm text-pretty text-muted">{place.line}</span>
          </button>
        ))}
      </div>
      <section className="flex flex-col gap-2 border-t border-line pt-4">
        <h2 className="text-xs font-medium tracking-widest text-muted uppercase">Recompensa por andar · beta até o 10</h2>
        {FLOOR_REWARDS.map((row) => (
          <p key={row.floor} className="text-sm text-muted">
            <span className="text-fg tabular-nums">Andar {row.floor}</span>
            {" · "}
            {coins(row.patronus)}
            {" · "}
            {row.floor === 1 ? "aberto" : row.note}
          </p>
        ))}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="text-xs tracking-wide text-muted uppercase">{label}</div>
      <div className="truncate font-display text-2xl text-fg tabular-nums">{value}</div>
    </div>
  );
}

export function GuildHall() {
  const c = useEden((s) => s.climber);
  const accept = useEden((s) => s.acceptMission);
  const turnIn = useEden((s) => s.turnInMission);
  const hunt = useEden((s) => s.startHunt);
  const error = useEden((s) => s.error);
  const scene = useSceneReady(PLACE_ART.guilda);
  const open = useEden((s) => s.open);
  if (!c) return null;
  const active = c.missions.find((m) => m.id === c.activeMissionId);
  const rep = Math.max(0, Math.min(100, c.reputacao));
  return (
    <div className={`flex flex-col gap-5 ${scene.ready && !scene.instant ? "scene-in" : ""}`}>
      <GuildRest scene={scene} />
      {scene.ready ? (
        <>
      <h2 className="font-display text-2xl">Quadro</h2>
      <div>
        <div className="mb-1 flex justify-between text-xs text-muted">
          <span>Reputação · {guildLabel(c)}</span>
          <span className="tabular-nums text-fg">{rep}/100</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-line">
          <div className="h-full origin-left bg-ember" style={{ transform: `scaleX(${rep / 100})` }} />
        </div>
      </div>
      <button type="button" onClick={() => open("guilds")} className="min-h-11 text-left text-sm text-ember">
        Pedir lugar na guilda
      </button>
      {active ? (
        <article className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
          <Kicker>{active.cadence === "especial" ? "Especial" : active.cadence === "diaria" ? "Diária" : "Aleatória"}</Kicker>
          <h2 className="font-display text-2xl text-fg">{active.title}</h2>
          <P>{active.description}</P>
          <P muted>{active.objective}</P>
          <Note>Hoje: {missionPay(active.kind, active.cadence, c.missionPays || 0)} patronos. Repetir no mesmo dia paga menos. Dormir zera a conta.</Note>
          {active.kind === "caca" ? (
            <Primary onClick={hunt}>
              Caçar {active.targetName} ({c.missionProgress}/{active.targetCount ?? 1})
            </Primary>
          ) : null}
          {active.kind === "coleta" ? (
            <Primary onClick={turnIn}>
              Entregar ({c.inventory[active.targetId ?? ""] ?? 0}/{active.targetCount ?? 1})
            </Primary>
          ) : null}
          {active.kind === "caca" ? <Ghost onClick={turnIn}>Receber a recompensa</Ghost> : null}
          {error ? <p className="text-sm text-ember">{error}</p> : null}
        </article>
      ) : (
        <div className="flex flex-col gap-3">
          {c.missions.filter((m) => !c.doneMissionIds.includes(m.id)).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => accept(m.id)}
              className="flex min-h-16 flex-col items-start rounded-card border border-line bg-surface px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              <span className="text-xs tracking-widest text-ember uppercase">
                {m.kind === "caca" ? "Caçar" : m.kind === "coleta" ? "Trazer" : "Olhar"}
                {m.cadence === "diaria" ? " · hoje" : m.cadence === "especial" ? " · especial" : ""}
              </span>
              <span className="font-display text-2xl text-fg">{m.title}</span>
              <span className="text-sm text-pretty text-muted">{m.objective}</span>
              <span className="mt-1 text-sm text-ember tabular-nums">{missionPay(m.kind, m.cadence, c.missionPays || 0)} patronos</span>
            </button>
          ))}
        </div>
      )}
        </>
      ) : null}
    </div>
  );
}

export function ForgeView() {
  const c = useEden((s) => s.climber);
  const buy = useEden((s) => s.buyForge);
  const equip = useEden((s) => s.equipItem);
  const error = useEden((s) => s.error);
  if (!c) return null;
  const floor = Math.max(1, c.floor);
  return (
    <div className="flex flex-col gap-5">
      <SceneBanner src="/eden/forja.webp" title="Forja" />
      <p className="text-sm text-muted tabular-nums">Na bolsa: {coins(c.patronus)}.</p>
      {error ? <p className="text-sm text-ember">{error}</p> : null}
      <div className="grid grid-cols-1 gap-2">
        <Ghost onClick={() => useEden.getState().restNow()}>Tratar o corpo · {priceAt(5, floor)}</Ghost>
        <Ghost onClick={() => useEden.getState().buyPotion()}>
          Poção · {gearPrice(30, c.floor, c.guild, c.reputacao, c.attrs.presenca)} · você tem {c.potions}
        </Ghost>
        <Ghost onClick={() => useEden.getState().repairBody()}>Reparo · {priceAt(40, floor)}</Ghost>
      </div>
      {FORGE.map((offer) => {
        const item = ITEMS[offer.id];
        const owned = (c.inventory[offer.id] ?? 0) > 0;
        const price = gearPrice(offer.patronus, c.floor, c.guild, c.reputacao, c.attrs.presenca);
        const missing = offer.cost.some((part) => (c.inventory[part.id] ?? 0) < part.count);
        return (
          <article key={offer.id} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-2xl text-fg">{item?.name}</h2>
              <p className="text-ember tabular-nums">{price}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {offer.cost.map((part) => {
                const have = c.inventory[part.id] ?? 0;
                return (
                  <span key={part.id} className="rounded-full bg-bg px-3 py-1 text-sm text-muted">
                    {ITEMS[part.id]?.name} <span className={have >= part.count ? "text-fg" : "text-ember"}>{have}/{part.count}</span>
                  </span>
                );
              })}
            </div>
            <Primary disabled={missing || c.patronus < price} onClick={() => buy(offer.id)}>
              {owned ? "Forjar de novo" : "Forjar"}
            </Primary>
            {owned ? (
              <Ghost onClick={() => equip(offer.id)}>{c.equipped === offer.id ? "Na mão" : "Equipar"}</Ghost>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}

export function ExtractView() {
  const extract = useEden((s) => s.extractAt);
  const c = useEden((s) => s.climber);
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Extração</Kicker>
      <H size="md">O que o campo dá</H>
      <div className="flex flex-col gap-2">
        {ORES.map((ore) => (
          <p key={ore.id} className="text-sm text-pretty text-muted">
            <span className="text-fg">{ITEMS[ore.id]?.name}</span> · {ore.rarity}. {ore.where}
          </p>
        ))}
      </div>
      {c ? (
        <p className="text-sm text-muted">
          Na mão:{" "}
          {["cobre", "ferro", "prata", "oricalco", "madeira"]
            .map((id) => `${c.inventory[id] ?? 0} ${ITEMS[id]?.name}`)
            .join(" · ")}
        </p>
      ) : null}
      {SITES.map((site) => (
        <button
          key={site.id}
          type="button"
          onClick={() => extract(site.id)}
          className="flex min-h-16 flex-col items-start rounded-card border border-line bg-surface px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          <span className="text-fg">{site.name}</span>
          <span className="text-sm text-pretty text-muted">{site.line}</span>
        </button>
      ))}
    </div>
  );
}

export function FaunaView() {
  const groups = [
    ["presa", "Presas"],
    ["predador", "Predadores"],
    ["goblin", "Goblins — a única sociedade"],
  ] as const;
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Andar 1</Kicker>
      <H size="md">Fauna</H>
      <P muted>
        Campo vasto, verde, céu azul. Sem criação de gado. O que corre é caça; o que caça precisa dessa caça. Os
        goblins são a única criatura com cultura.
      </P>
      {groups.map(([role, title]) => (
        <section key={role} className="flex flex-col gap-3">
          <h2 className="font-display text-2xl text-fg">{title}</h2>
          {CREATURES.filter((c) => c.role === role).map((c) => (
            <article key={c.id} className="border-t border-line pt-3">
              <p className="text-fg">
                {c.name} <span className="text-ember">ameaça {c.threat}</span>
              </p>
              <p className="text-sm text-pretty text-muted">{c.line}</p>
              <p className="text-sm text-muted tabular-nums">
                Vida {c.hp} · ataque {c.atk} · defesa {c.def} · rapidez {c.spd}
              </p>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}

export function PlaceView() {
  const id = useEden((s) => s.placeId);
  const c = useEden((s) => s.climber);
  const talk = useEden((s) => s.talkTo);
  const line = useEden((s) => s.error);
  const place = PLACES.find((p) => p.id === id);
  const npc = c?.npcs.find((n) => n.place === id);
  if (!place || !npc) return <P muted>Não há ninguém neste ponto.</P>;
  return (
    <div className="flex flex-col gap-5">
      <Kicker>{place.name}</Kicker>
      <H size="md">{npc.name}</H>
      <P>{place.line}</P>
      <Meter value={npc.opinion + 100} max={200} label={`Opinião ${npc.opinion} · ${opinionLabel(npc.opinion)}`} />
      <dl className="flex flex-col">
        {(
          [
            ["Traço", npc.trait],
            ["Gancho", npc.hook],
            ["Personalidade", npc.personality],
            ["Humor", npc.mood],
            ["Bolso", npc.wealth],
            ["Classe", npc.className],
            ["Desperto", npc.awakened ? `sim · rank ${npc.rank ?? "F"}` : "não"],
            ["Patrono", npc.patron ?? "nenhum"],
            ["Guilda", npc.guild ?? "caçador livre"],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 border-b border-line py-2">
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="text-right text-sm text-fg">{v}</dd>
          </div>
        ))}
      </dl>
      {line ? <Note>{line}</Note> : null}
      <ChoiceButton label="Falar aberto" hint="Sobe a opinião. Conversa não deixa patrono." onClick={() => talk(npc.id, "aberto")} />
      <ChoiceButton label="Falar seco" hint="A opinião desce. Hostil quase não piora — já está no chão." onClick={() => talk(npc.id, "seco")} />
    </div>
  );
}

export function ReconView() {
  const recon = useEden((s) => s.recon);
  const choose = useEden((s) => s.chooseRecon);
  const pays = useEden((s) => s.climber?.missionPays || 0);
  if (!recon) return <P muted>Nenhum reconhecimento aberto.</P>;
  const def = reconDef(recon.id);
  const step = def.steps[recon.step];
  if (!step) return <P muted>O relatório já foi entregue.</P>;
  const pay = missionPay("reconhecimento", "especial", pays);
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Reconhecimento</Kicker>
      <H size="md">{def.title}</H>
      <P>{step.text}</P>
      <Note>Fecha em {pay} patronos. A experiência sobe com a gravidade. O patrono do dia cai se você já entregou contrato hoje.</Note>
      {step.choices.map((choice, index) => (
        <ChoiceButton key={choice.label} label={choice.label} hint={choice.hint} onClick={() => choose(index)} />
      ))}
    </div>
  );
}

export function RuptureList() {
  const c = useEden((s) => s.climber);
  const start = useEden((s) => s.startRupture);
  const error = useEden((s) => s.error);
  if (!c) return null;
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Mundo de fora</Kicker>
      <H size="md">Quatro rupturas</H>
      <P>
        Fora da torre. A luta continua em turnos. Paga ouro, nunca patrono. Serve de farm quando o andar trava.
      </P>
      {error ? <p className="text-sm text-ember">{error}</p> : null}
      {RUPTURES.map((gate) => {
        const allowed = canEnterRupture(c.rank, gate.rank);
        const foe = creature(gate.creatureId);
        return (
          <article key={gate.id} className="flex flex-col gap-2 border-t border-line pt-4">
            <h2 className="font-display text-2xl text-fg">
              {gate.rank} · {gate.name}
            </h2>
            <P muted>{gate.line}</P>
            <p className="text-sm text-muted">
              {foe.name} · vida {foe.hp} ataque {foe.atk} defesa {foe.def} · {gate.gold.toLocaleString("pt-BR")} ouros
            </p>
            <Primary disabled={!allowed} onClick={() => start(gate.id)}>
              {allowed ? "Entrar" : `Fechada para rank ${c.rank}`}
            </Primary>
          </article>
        );
      })}
    </div>
  );
}

export function CombatView() {
  const combat = useEden((s) => s.combat);
  const c = useEden((s) => s.climber);
  const act = useEden((s) => s.combatAct);
  const finish = useEden((s) => s.finishCombat);
  const flee = useEden((s) => s.fleeCombat);
  const [shake, setShake] = useState(0);
  if (!combat || !c) return null;
  const gear = gearOf(c);
  const attrs = applyPassives(c.attrs, c.skillIds, gear.bonus);
  const over = combat.victory || combat.defeat;
  const stats = playerStats(c.rank, c.level, gear.weaponId, attrs, { weaponAtk: gear.weaponAtk, armorDef: gear.armorDef });
  const intent = foeIntent(combat.foe.id);
  const incoming = damageRange(combat.foe.atk, stats.def, intent.power);
  const strike = damageRange(stats.atk, combat.foe.def, combat.mark ? 1.35 : 1);
  const acts = c.skillIds.map((id) => SKILLS[id]).filter((skill) => skill && skill.kind !== "passive");
  const last = combat.log.slice(-3);
  const figure = figureSrc(combat.foe.id, combat.foe.klass);
  const habitat = habitatSrc(combat.biome || "campo");
  function hit(action: "ataque" | "skill" | "pocao", id?: string) {
    setShake((n) => n + 1);
    act(action, id);
  }
  const youFirst = stats.spd >= combat.foe.attrs.agilidade;
  return (
    <div className="-mx-5 -mt-5 flex flex-col">
      <div className="relative h-[58dvh] overflow-hidden bg-bg">
        <img src={habitat} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/15 to-bg/35" />
        <img
          key={shake}
          src={figure}
          alt=""
          className={`figure-cut relative z-10 mx-auto h-full w-full object-contain ${shake ? "hit-shake" : ""}`}
        />
      </div>
      <div className="relative z-10 -mt-8 px-5">
        <p className="text-xs tracking-widest text-ember uppercase">{over ? (combat.victory ? "Caiu" : "Você caiu") : intent.label}</p>
        <h1 className="font-display text-4xl text-fg">{combat.foe.name}</h1>
        <p className="text-sm text-muted">
          {youFirst ? "Sua agilidade age primeiro." : "A agilidade dele age primeiro."} Ataque {combat.foe.atk} · defesa {combat.foe.def} · agilidade {combat.foe.attrs.agilidade}
        </p>
      </div>
      <div className="flex flex-col gap-4 px-5 pt-2 pb-4">
        <Meter value={Math.max(0, combat.foe.hp)} max={combat.foe.maxHp} label={combat.foe.name} />
        <Meter value={Math.max(0, combat.hp)} max={combat.maxHp} label="Você" />
        {!over ? <p className="text-sm text-muted">Se você ficar parado, dói {incoming[0]}–{incoming[1]}.</p> : null}
        <div className="flex flex-col gap-1">
          {last.map((line, i) => (
            <p key={`${i}-${line}`} className={i === last.length - 1 ? "text-base text-fg" : "text-sm text-muted"}>
              {line}
            </p>
          ))}
        </div>
        {over ? (
          <Primary onClick={finish}>{combat.victory ? "Recolher" : "Voltar ao campo"}</Primary>
        ) : (
          <>
            <Primary onClick={() => hit("ataque")}>Golpear · {strike[0]}–{strike[1]}</Primary>
            {acts.map((skill) => {
              const power = skill.kind === "strike" ? skill.power * (combat.mark ? 1.35 : 1) : 0;
              const range = power ? damageRange(stats.atk, combat.foe.def, power) : null;
              return (
                <Ghost key={skill.id} onClick={() => hit("skill", skill.id)}>
                  {skill.name}
                  {range ? ` · ${range[0]}–${range[1]}` : ""}
                </Ghost>
              );
            })}
            {c.potions > 0 ? <Ghost onClick={() => hit("pocao")}>Poção · {c.potions}</Ghost> : null}
            <button
              type="button"
              onClick={flee}
              className="min-h-11 text-left text-sm text-muted underline decoration-line underline-offset-4"
            >
              Recuar
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function SheetView() {
  const c = useEden((s) => s.climber);
  const train = useEden((s) => s.trainAttr);
  const move = useEden((s) => s.moveAttr);
  const error = useEden((s) => s.error);
  const [from, setFrom] = useState<AttrKey | null>(null);
  const [open, setOpen] = useState(false);
  if (!c) return null;
  const trainPrice = priceAt(200, Math.max(1, c.floor));
  const bag = Object.entries(c.inventory).filter(([, n]) => n > 0);
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-widest text-ember uppercase">{c.className}</p>
          <h1 className="font-display text-4xl text-fg">{c.name}</h1>
        </div>
        <div className="flex size-16 items-center justify-center rounded-full border border-ember font-display text-3xl text-ember">
          {c.rank}
        </div>
      </div>
      <p className="text-sm text-muted">Nível {c.level}</p>
      <Meter value={c.xp} max={xpToNext(c.rank, c.level)} label="Experiência" />
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="min-h-11 text-left text-sm text-muted underline decoration-line underline-offset-4"
      >
        {open ? "Fechar" : "Como o corpo conta"}
      </button>
      {open ? (
        <Note>
          Ataque sobe com Força, nível e a letra do rank. A arma ajuda, até um teto. Vida e defesa usam Vigor e sobem
          mais devagar. Depois de alto, cada ponto novo vale menos. Treino para no teto {attrCap(c.rank)} desta letra.
          Mover um ponto custa 1 fragmento. Você tem {c.fragmentos}.
        </Note>
      ) : null}
      {ATTR_INFO.map((row) => {
        const value = c.attrs[row.key];
        const cap = attrCap(c.rank);
        const filled = cap <= 0 ? 0 : Math.max(0, Math.min(10, Math.round((value / cap) * 10)));
        return (
          <article key={row.key} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-2xl text-fg">{row.label}</h2>
              <p className="font-display text-2xl tabular-nums">{value}</p>
            </div>
            <div className="grid grid-cols-10 gap-1" aria-hidden="true">
              {Array.from({ length: 10 }, (_, i) => (
                <div key={i} className={i < filled ? "h-1.5 rounded-sm bg-ember" : "h-1.5 rounded-sm bg-line"} />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => train(row.key)}
                className="min-h-11 flex-1 rounded-card border border-line bg-surface text-sm text-fg"
              >
                Treinar · {trainPrice}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!from) {
                    setFrom(row.key);
                    return;
                  }
                  if (from === row.key) {
                    setFrom(null);
                    return;
                  }
                  move(from, row.key);
                  setFrom(null);
                }}
                className="min-h-11 flex-1 rounded-card border border-line text-sm text-muted"
              >
                {from === row.key ? "Cancelar" : from ? "Receber" : "Mover"}
              </button>
            </div>
          </article>
        );
      })}
      <section className="flex flex-col gap-2">
        <h2 className="font-display text-2xl">Sacola</h2>
        {bag.length === 0 ? (
          <p className="text-sm text-muted">Vazia.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {bag.map(([id, n]) => (
              <span key={id} className="rounded-full bg-surface px-3 py-2 text-sm text-fg">
                {ITEMS[id]?.name ?? id} <span className="text-ember tabular-nums">{n}</span>
              </span>
            ))}
          </div>
        )}
      </section>
      {error ? <p className="text-sm text-ember">{error}</p> : null}
    </div>
  );
}

export function SocialView() {
  const c = useEden((s) => s.climber);
  const openPlace = useEden((s) => s.openPlace);
  const open = useEden((s) => s.open);
  if (!c) return null;
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Opinião · −100 a +100</Kicker>
      <H size="md">Social</H>
      <P muted>
        Cada pessoa do campo tem traço, gancho e uma opinião sua. Abaixo de −20, hostil. A partir de 40, confiança.
        Acima de 75, vínculo. Não é um número decorativo: a fala muda.
      </P>
      {c.floor < 1 || c.npcs.length === 0 ? (
        <Note>O campo do andar 1 ainda não está de pé. As pessoas aparecem depois do desafio.</Note>
      ) : (
        c.npcs.map((npc) => (
          <button
            key={npc.id}
            type="button"
            onClick={() => openPlace(npc.id)}
            className="flex min-h-16 flex-col items-start rounded-card border border-line bg-surface px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            <span className="text-fg">
              {npc.name}{" "}
              <span className="text-ember tabular-nums">
                {npc.opinion > 0 ? "+" : ""}
                {npc.opinion}
              </span>
            </span>
            <span className="text-sm text-pretty text-muted">
              {npc.placeName} · {opinionLabel(npc.opinion)} · {npc.trait}
            </span>
          </button>
        ))
      )}
      <button
        type="button"
        onClick={() => open("ruptures")}
        className="flex min-h-14 flex-col items-start rounded-card border border-line bg-surface px-4 py-3 text-left"
      >
        <span className="text-xs tracking-widest text-ember uppercase">Rumor</span>
        <span className="text-fg">Rupturas abertas fora da Torre</span>
        <span className="text-sm text-muted">Pagam ouro. O prazo é o do dia.</span>
      </button>
      <Ghost onClick={() => open("rank")}>Ranking de escaladores</Ghost>
      <Ghost onClick={() => open("stars")}>Constelações</Ghost>
      <Ghost onClick={() => open("relations")}>Ficha de vínculos</Ghost>
      <section className="flex flex-col gap-2">
        <h2 className="font-display text-2xl">Feitos</h2>
        {c.log.length === 0 ? <P muted>Nada registrado ainda.</P> : null}
        {c.log.slice(0, 4).map((entry) => (
          <p key={entry.id} className="border-t border-line pt-3 text-sm text-pretty text-muted">
            {entry.text}
          </p>
        ))}
      </section>
    </div>
  );
}
