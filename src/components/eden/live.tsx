import { useEffect, useRef, useState } from "react";
import { BARRIER_COST, MAG_COST, MOVES, act, createLive, moveOf, posesForZone, tellMs, tick, tutorTier, zoneHabitat, zoneTitle, type ActId, type GoblinId, type LiveSkill, type LiveState, type MoveId } from "@/eden/live";
import { vibrate } from "@/eden/feel";
import { useEden } from "@/eden/store";
import { SKILLS } from "@/eden/world";
import { SaveMark } from "@/components/eden/save-mark";
import { Glyph } from "@/components/eden/glyph";
import { Primary, clockLine } from "@/components/eden/ui";
import { PLACE_ART, useSceneReady } from "@/components/eden/field";

const SPOTS: { id: "montanha" | "bosque" | "floresta"; label: string; x: number; y: number }[] = [
  { id: "floresta", label: "Floresta seca", x: 36, y: 40 },
  { id: "montanha", label: "Montanha", x: 78, y: 56 },
  { id: "bosque", label: "Bosque", x: 22, y: 66 },
];

export function GauntletMap() {
  const c = useEden((s) => s.climber);
  const start = useEden((s) => s.startRun);
  const rest = useEden((s) => s.restCamp);
  const askLeave = useEden((s) => s.askLeave);
  const open = useEden((s) => s.open);
  const art = useSceneReady(PLACE_ART.gauntlet);
  if (!c) return null;
  function go(id: (typeof SPOTS)[number]["id"]) {
    start(id);
  }
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden pb-24">
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 pt-14 pb-2">
        <button type="button" onClick={() => askLeave("local")} className="min-h-12 shrink-0 text-left text-sm text-muted">
          Sair · −{10 + Math.max(1, c.floor || 1)}
        </button>
        <div className="min-w-0 text-center">
          <div className="truncate font-display text-xl leading-none">{c.name}</div>
          <div className="mt-1 text-xs text-muted tabular-nums">
            {clockLine(c.day || 1, c.hour ?? 8)} · fôlego {c.energy}/{c.maxEnergy}
          </div>
        </div>
        <button type="button" onClick={() => rest()} className="min-h-11 text-sm text-muted">
          Descansar
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`relative h-full max-h-full w-auto max-w-full aspect-[9/16] bg-bg ${art.ready && !art.instant ? "scene-in" : ""}`}>
            {art.ready ? (
              <img src={art.src} alt="Andar 1 incompleto: bosque, caverna, floresta seca e o acampamento seguro." className="absolute inset-0 h-full w-full" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center px-6">
                <h1 className="text-center font-display text-4xl">Andar 1</h1>
              </div>
            )}
            {art.ready
              ? SPOTS.map((n) => {
              const done = c.run[n.id];
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => go(n.id)}
                  style={{ left: `${n.x}%`, top: `${n.y}%` }}
                  className="absolute flex min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 flex-col items-center active:scale-[0.96]"
                >
                  <span className={`size-3 rounded-full ring-4 ${done ? "bg-fg ring-ember" : "bg-ember ring-bg/70"}`} />
                  <span className="mt-1 rounded-full bg-bg/85 px-2 py-1 text-xs text-fg">
                    {n.label}
                    {done ? " · feito" : ""}
                  </span>
                </button>
              );
            })
              : null}
            {art.ready ? (
            <button
              type="button"
              onClick={() => rest()}
              style={{ left: "48%", top: "88%" }}
              className="absolute flex min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 flex-col items-center active:scale-[0.96]"
            >
              <span className="size-3 rounded-full bg-ward ring-4 ring-bg/70" />
              <span className="mt-1 rounded-full bg-bg/85 px-2 py-1 text-xs text-fg">Acampamento · seguro</span>
            </button>
            ) : null}
          </div>
        </div>
      </div>
      <div className="grid shrink-0 grid-cols-2 border-t border-line">
        <SaveMark className="flex h-12 items-center justify-center border-r border-line text-sm font-medium text-ember" />
        <button
          type="button"
          onClick={() => open("tower-shop")}
          className="flex h-12 items-center justify-center text-sm font-medium text-ember"
        >
          Matéria-prima
        </button>
      </div>
    </div>
  );
}

function poseSrc(key: string): string {
  return `/eden/goblin/${key}.webp`;
}

function warmPoses(keys: string[]): Promise<void> {
  return Promise.all(
    keys.map(
      (key) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          const done = () => resolve();
          img.onload = done;
          img.onerror = done;
          img.src = poseSrc(key);
          if (img.decode) img.decode().then(done).catch(done);
        }),
    ),
  ).then(() => undefined);
}

function moveFromKey(key: string): MoveId {
  if (key.includes("pesado")) return "pesado";
  if (key.includes("acumulo")) return "acumulo";
  if (key.includes("reflexo")) return "reflexo";
  if (key.startsWith("leve") || key.includes("rapido")) return "rapido";
  if (key.startsWith("paladino")) return "acumulo";
  if (key.startsWith("xama")) return "reflexo";
  return "rapido";
}

export function LiveCombat() {
  const run = useEden((s) => s.runFight);
  const climber = useEden((s) => s.climber);
  const finish = useEden((s) => s.finishRun);
  const startArena = useEden((s) => s.startArena);
  const arena = useEden((s) => s.arena);
  const fight = useRef<LiveState | null>(null);
  const [frame, setFrame] = useState<LiveState | null>(null);
  const [painted, setPainted] = useState("");
  const ended = useRef(false);

  useEffect(() => {
    if (!run) return;
    const state = createLive(run);
    fight.current = state;
    setFrame(state);
    setPainted(state.poseKey);
    ended.current = false;
    let raf = 0;
    let dead = false;
    let last = 0;
    let acc = 0;
    const loop = (now: number) => {
      const cur = fight.current;
      if (!cur || cur.victory || cur.defeat) return;
      const dt = Math.min(80, now - last);
      last = now;
      const next = tick(cur, dt);
      fight.current = next;
      acc += dt;
      const changed = next.foe.phase !== cur.foe.phase || next.foe.name !== cur.foe.name || next.victory || next.defeat || next.shake !== cur.shake;
      if (acc >= 80 || changed) {
        acc = 0;
        setFrame(next);
        if (next.shake !== cur.shake) vibrate(useEden.getState().settings, "hit");
      }
      raf = requestAnimationFrame(loop);
    };
    warmPoses(posesForZone(run.zone)).then(() => {
      if (dead) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
    };
  }, [run]);

  useEffect(() => {
    if (!frame) return;
    const key = frame.poseKey;
    let cancel = false;
    const img = new Image();
    const apply = () => {
      if (!cancel) setPainted(key);
    };
    img.onload = apply;
    img.onerror = apply;
    img.src = poseSrc(key);
    if (img.complete && img.naturalWidth > 0) apply();
    return () => {
      cancel = true;
    };
  }, [frame?.poseKey]);

  if (!run || !frame) return null;
  if (!arena && !climber) return null;
  const habitat = zoneHabitat(run.zone);
  const pose = painted || frame.poseKey;
  const inSync = pose === frame.poseKey;
  const move = inSync ? moveOf(frame.foe) : moveFromKey(pose);
  const spec = MOVES[move];
  const phase = inSync ? frame.foe.phase : pose.endsWith("-conv") ? "conv" : pose.endsWith("-hit") ? "hit" : "tell";
  const liveMove = moveOf(frame.foe);
  const tellWindow = tellMs(frame.foe, liveMove);
  const windowMs = frame.foe.phase === "tell" ? tellWindow : frame.foe.phase === "hit" ? MOVES[liveMove].hit : frame.foe.gap;
  const ratio = windowMs <= 0 ? 0 : Math.max(0, Math.min(1, frame.foe.timer / windowMs));
  const over = frame.victory || frame.defeat;
  const tier = arena || !climber ? "full" : tutorTier(climber.floor);
  const skills = arena || !climber ? [] : climber.skillIds.map((id) => SKILLS[id]).filter((skill) => skill && skill.kind !== "passive");
  const wantDef = phase === "tell" && move === "rapido" && !frame.physUp;
  const wantBar = phase === "tell" && (move === "pesado" || move === "reflexo") && !frame.magUp;
  const wantMag = phase === "tell" && move === "reflexo";
  const label = over
    ? arena
      ? frame.victory
        ? "Teste vencido"
        : "Teste perdido"
      : frame.victory
        ? "Caminho aberto"
        : "Você cai"
    : phase === "conv"
      ? "Dano contínuo"
      : spec.label;
  const hint =
    phase === "tell"
      ? frame.foe.id === "rei" && move === "acumulo"
        ? "O que ele tomar volta em triplo. Se cair, morre."
        : frame.foe.id === "rei" && move === "reflexo"
          ? "Físico volta. Magia entra. No fim, 60% dessa magia volta. Barreira corta."
          : spec.hint
      : phase === "conv"
        ? "Só ele fere sozinho. Você só causa dano se apertar."
        : "";
  const countered =
    !over &&
    (phase === "conv"
      ? (frame.counters ?? []).includes("chip")
      : phase === "tell" && (frame.counters ?? []).includes(move));
  const counterLine =
    phase === "conv"
      ? "Sua habilidade anula o dano contínuo."
      : move === "reflexo"
        ? "Seu físico não volta."
        : move === "pesado"
          ? "O pesado não entra."
          : move === "acumulo"
            ? "O acúmulo não guarda o seu dano."
            : "O corte rápido não entra.";
  const plate =
    phase === "conv"
      ? "text-muted"
      : move === "pesado"
        ? "text-ember"
        : move === "acumulo"
          ? "text-brass"
          : move === "reflexo"
            ? "text-ward"
            : "text-fg";
  const edge =
    phase === "conv"
      ? "border-line"
      : move === "pesado"
        ? "border-ember"
        : move === "acumulo"
          ? "border-brass"
          : move === "reflexo"
            ? "border-ward"
            : "border-fg";
  const bar =
    phase === "tell" && move === "pesado"
      ? "bg-ember"
      : phase === "tell" && move === "acumulo"
        ? "bg-brass"
        : phase === "tell" && move === "reflexo"
          ? "bg-ward"
          : phase === "tell"
            ? "bg-fg"
            : "bg-fg/50";
  const poseIcon = phase === "conv" ? "continuo" : move;
  const last = frame.log[frame.log.length - 1] ?? "";

  function press(kind: ActId, skill?: { id: string; name: string; kind: string; power: number }) {
    const cur = fight.current;
    if (!cur || cur.victory || cur.defeat) return;
    const live: LiveSkill | undefined =
      skill && skill.kind !== "passive"
        ? { id: skill.id, name: skill.name, kind: skill.kind as LiveSkill["kind"], power: skill.power }
        : undefined;
    const next = act(cur, kind, live);
    fight.current = next;
    setFrame(next);
    if (next.shake !== cur.shake) vibrate(useEden.getState().settings, "hit");
  }

  function done() {
    const cur = fight.current;
    if (!cur || ended.current) return;
    ended.current = true;
    finish({ victory: cur.victory, hp: cur.hp, mana: cur.mana });
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <header className="shrink-0 space-y-1 px-3 pt-2">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="truncate font-display text-2xl leading-none text-fg">{frame.foe.name}</h1>
          <p className="shrink-0 text-xs text-muted tabular-nums">
            {zoneTitle(run.zone)} · {frame.index}/{frame.total}
          </p>
        </div>
        <ThinBar value={Math.max(0, frame.foe.hp)} max={frame.foe.maxHp} label="Goblin" />
        <div className="grid grid-cols-2 gap-2">
          <ThinBar value={over && frame.defeat ? 0 : Math.max(0, frame.hp)} max={frame.maxHp} label="Vida" />
          <ThinBar value={Math.max(0, frame.mana)} max={frame.maxMana} label="Mana" tone="fg" />
        </div>
      </header>
      <div className="relative min-h-0 flex-[3] overflow-hidden">
        <img src={habitat.src} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: habitat.position }} />
        {habitat.dark ? <div className="absolute inset-0 bg-bg/55" /> : <div className="absolute inset-0 bg-bg/20" />}
        <div key={frame.shake} className={frame.shake ? "hit-shake absolute inset-0" : "absolute inset-0"}>
          <img
            src={poseSrc(pose)}
            alt=""
            className="absolute inset-x-0 top-1/2 h-[150%] w-full -translate-y-[58%] object-contain"
            onError={(event) => {
              event.currentTarget.src = "/eden/fig/goblin.webp";
            }}
          />
        </div>
        <div className="pointer-events-none absolute inset-x-3 bottom-2 z-20">
          <div className={`mx-auto rounded-card border-2 bg-bg/85 px-3 py-2 text-center ${edge}`}>
            {tier !== "quiet" ? (
              <div className="flex items-center justify-center gap-2">
                <Glyph id={poseIcon} className="size-10 shrink-0" />
                <p className={`font-display text-3xl leading-none ${plate}`}>{label}</p>
              </div>
            ) : null}
            {tier === "full" && hint ? <p className="mt-1 text-sm text-muted">{hint}</p> : null}
            {tier === "full" && arena && over ? <p className="mt-1 text-sm text-muted">Nada foi contabilizado. A próxima luta começa inteira.</p> : null}
            {tier === "full" && countered ? <p className={`mt-1 text-sm ${plate}`}>{counterLine}</p> : null}
            {phase === "tell" && move === "acumulo" ? (
              <p className="mt-1 text-sm text-brass">
                Acumulado {Math.round(frame.foe.stored)} · volta {Math.round(frame.foe.stored) * (frame.foe.id === "rei" ? 3 : 2)}
              </p>
            ) : null}
            <div className="mx-auto mt-2 h-1.5 w-2/3 overflow-hidden rounded-full bg-line">
              <div className={`h-full origin-left ${bar}`} style={{ transform: `scaleX(${ratio})` }} />
            </div>
            {last ? <p className="mt-1 truncate text-xs text-fg">{last}</p> : null}
          </div>
        </div>
      </div>
      <div className="flex min-h-0 flex-[2] flex-col gap-2 px-3 pt-1 pb-3">
        {over ? (
          <div className="flex flex-1 flex-col justify-end gap-2">
            <Primary onClick={arena && run.only ? () => startArena(run.only as GoblinId) : done}>
              {arena ? "Outra luta" : frame.victory ? "Voltar ao mapa" : "Acordar no acampamento"}
            </Primary>
            {arena ? (
              <button type="button" onClick={done} className="min-h-11 text-sm text-muted">
                Escolher outro
              </button>
            ) : null}
          </div>
        ) : (
          <>
            {skills.length > 0 ? (
              <div className="flex shrink-0 gap-2">
                {skills.map((skill) => (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => press("skill", skill)}
                    className="h-11 min-w-0 flex-1 truncate rounded-card border border-line bg-surface px-2 text-sm font-medium text-fg active:scale-[0.96]"
                  >
                    {skill.name}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-2">
              <FightButton icon="fisico" onClick={() => press("fisico")} label="Ataque físico" hint={tier === "full" ? (frame.swing > 0 ? "No gesto" : "Aperte") : ""} />
              <FightButton icon="defesa" onClick={() => press("defesa")} label="Defesa física" hint={tier === "full" ? (frame.physUp ? "No ar" : "Rápido") : frame.physUp ? "No ar" : ""} hot={wantDef} />
              <FightButton icon="magico" onClick={() => press("magico")} label="Ataque mágico" hint={tier === "full" ? `${MAG_COST} mana` : ""} hot={wantMag} />
              <FightButton icon="barreira" onClick={() => press("barreira")} label="Barreira" hint={tier === "full" ? (frame.magUp ? "No ar" : `${BARRIER_COST} mana`) : frame.magUp ? "No ar" : ""} hot={wantBar} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ThinBar({ value, max, label, tone }: { value: number; max: number; label: string; tone?: "fg" }) {
  const ratio = max <= 0 ? 0 : Math.max(0, Math.min(1, value / max));
  return (
    <div>
      <div className="mb-0.5 flex justify-between text-xs text-muted">
        <span>{label}</span>
        <span className="tabular-nums text-fg">
          {Math.max(0, Math.round(value))}/{Math.max(1, Math.round(max))}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line">
        <div className={`h-full origin-left ${tone === "fg" ? "bg-fg" : "bg-ember"}`} style={{ transform: `scaleX(${ratio})` }} />
      </div>
    </div>
  );
}

function FightButton({ icon, onClick, label, hint, hot }: { icon: string; onClick: () => void; label: string; hint: string; hot?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-full flex-col items-center justify-center gap-1 rounded-card border px-2 text-center select-none active:scale-[0.96] ${hot ? "border-ember bg-ember text-ember-ink" : "border-line bg-surface text-fg"}`}
    >
      <Glyph id={icon} className="size-8 shrink-0" />
      <span className="text-base leading-tight font-medium">{label}</span>
      {hint ? <span className={`text-xs ${hot ? "text-ember-ink" : "text-muted"}`}>{hint}</span> : null}
    </button>
  );
}