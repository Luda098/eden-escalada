import { useEffect, useState } from "react";
import { ArrowLeft, Flag, Lock, MapPin, UserRound, Users } from "lucide-react";
import {
  ATTR_INFO,
  ATTR_KEYS,
  KNOWN,
  OPEN_RULES,
  RANKS,
  attentionLabel,
  bandFor,
  guildLabel,
  guildVerdict,
  integrityLabel,
  isMoscow,
  motiveLabel,
  outsideClock,
  type Attributes,
  type AttrKey,
  type Climber,
  type Rank,
} from "@/eden/canon";
import { sceneFor } from "@/eden/scenes";
import { QUESTIONS, quizResult } from "@/eden/questions";
import { starById } from "@/eden/constellations";
import { SKILLS, STALL, ITEMS } from "@/eden/world";
import { whereLabel } from "@/eden/craft";
import { vibrate, type MesaSettings } from "@/eden/feel";
import { NODES, nextSkillCost } from "@/eden/skills";
import { BETA_FLOOR, FLOOR_REWARDS, creationKit, floorReward, rankPower, xpToNext } from "@/eden/progression";
import { listSlots, SAVE_SCHEMA, saveCampaign } from "@/eden/saves";
import { DollSheet } from "@/components/eden/doll";
import { ArenaPicker } from "@/components/eden/arena";
import { SaveMark } from "@/components/eden/save-mark";
import { pullCarried } from "@/eden/carry";
import { ForgeBench } from "@/components/eden/forge";
import { AlchemyShop, BusinessDesk, GearShop, HerbShop, MaterialShop } from "@/components/eden/shop";
import { useEden, tabOf, type HubTab, type Screen } from "@/eden/store";
import { CombatView, ExtractView, FaunaView, GuildHall, PlaceView, ReconView, RuptureList, SocialView } from "@/components/eden/systems";
import { FieldMap, Juice, SceneBanner, TavernView, WildView, useSceneReady, PLACE_ART } from "@/components/eden/field";
import { GauntletMap, LiveCombat } from "@/components/eden/live";
import {
  BandMeter,
  clockLine,
  ChoiceButton,
  Field,
  Ghost,
  H,
  Kicker,
  MenuRow,
  Note,
  P,
  Primary,
  Stat,
  SwitchRow,
  SystemPlate,
} from "@/components/eden/ui";

export function Game() {
  const screen = useEden((s) => s.screen);
  const settings = useEden((s) => s.settings);
  const climber = useEden((s) => s.climber);
  const runFight = useEden((s) => s.runFight);
  const gauntlet = screen === "habitat" && Boolean(climber && !climber.run?.rei);
  const fighting = screen === "combat" && Boolean(runFight);
  const stage = fighting || gauntlet;
  const showHub =
    Boolean(climber) &&
    !fighting &&
    !["title", "awaken", "combat", "patron", "wipe", "wild", "tavern", "saves", "about", "settings", "arena"].includes(screen);
  const immersive = ["title", "habitat", "wild", "tavern"].includes(screen);

  useEffect(() => {
    void useEden.persist.rehydrate().then(async () => {
      useEden.getState().rehydrateSafe();
      await pullCarried();
    });
  }, []);

  useEffect(() => {
    if (!settings) return;
    const root = document.documentElement;
    root.dataset.font = settings.font;
    root.dataset.scale = settings.scale;
    root.classList.toggle("reduce-motion", !settings.transitions);
  }, [settings]);

  useEffect(() => {
    let timer = 0;
    const unsub = useEden.subscribe((state, prev) => {
      if (!state.climber || !state.activeSlotId) return;
      if (state.screen === "awaken" || state.screen === "wipe") return;
      if (state.climber === prev.climber && state.screen === prev.screen && state.wild === prev.wild) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const now = useEden.getState();
        if (!now.climber || !now.activeSlotId) return;
        saveCampaign({
          activeSlotId: now.activeSlotId,
          climber: now.climber,
          screen: now.screen,
          wild: now.wild,
          career: now.career,
        });
      }, 300);
    });
    return () => {
      window.clearTimeout(timer);
      unsub();
    };
  }, []);

  return (
    <main className={`${stage ? "h-dvh overflow-hidden" : "min-h-dvh"} bg-bg text-fg`}>
      <div
        className={`mx-auto flex w-full max-w-xl flex-col ${stage ? "h-full overflow-hidden" : `min-h-dvh ${immersive ? "px-0 pt-0 pb-6" : `px-5 pt-5 ${showHub ? "pb-28" : "pb-10"}`}`}`}
      >
        <Shell />
        <div key={screenKey(screen)} className={`flex min-h-0 flex-1 flex-col ${stage ? "overflow-hidden" : `panel-in ${immersive ? "px-5" : ""}`}`}>
          {screen === "title" && <Title />}
          {screen === "awaken" && <Awaken />}
          {screen === "board" && <Board />}
          {screen === "tower" && <Tower />}
          {screen === "floor" && <Floor />}
          {screen === "aftermath" && <Aftermath />}
          {screen === "rank" && <RankScreen />}
          {screen === "guilds" && <Guilds />}
          {screen === "hearing" && <Hearing />}
          {screen === "market" && <Market />}
          {screen === "outside" && <Outside />}
          {screen === "breach" && <Breach />}
          {screen === "relations" && <Relations />}
          {screen === "stars" && <Stars />}
          {screen === "settings" && <Settings />}
          {screen === "open" && <OpenRules />}
          {screen === "wipe" && <Wipe />}
          {screen === "patron" && <Patron />}
          {screen === "combat" && (runFight ? <LiveCombat /> : <CombatView />)}
          {screen === "habitat" && (climber && !climber.run?.rei ? <GauntletMap /> : <FieldMap />)}
          {screen === "wild" && <WildView />}
          {screen === "tavern" && <TavernView />}
          {screen === "guildhall" && <GuildHall />}
          {screen === "forge" && <ForgeBench />}
          {screen === "tower-shop" && <MaterialShop />}
          {screen === "gold-shop" && <GearShop />}
          {screen === "herbalist" && <HerbShop />}
          {screen === "alchemist" && <AlchemyShop />}
          {screen === "business" && <BusinessDesk />}
          {screen === "local" && <LocalHub />}
          {screen === "place" && <PlaceView />}
          {screen === "extract" && <ExtractView />}
          {screen === "fauna" && <FaunaView />}
          {screen === "recon" && <ReconView />}
          {screen === "ruptures" && <RuptureList />}
          {screen === "sheet" && <DollSheet />}
          {screen === "social" && <SocialView />}
          {screen === "saves" && <Saves />}
          {screen === "about" && <About />}
          {screen === "arena" && <ArenaPicker />}
        </div>
        {showHub ? <Hub /> : null}
        <LeaveAsk />
        <Juice />
      </div>
    </main>
  );
}

function screenKey(screen: Screen): string {
  if (screen === "awaken") return `awaken-${useEden.getState().awakenStep}`;
  if (screen === "floor") return `floor-${useEden.getState().activeFloor ?? 0}`;
  return screen;
}

function Shell() {
  const screen = useEden((s) => s.screen);
  const climber = useEden((s) => s.climber);
  const back = useEden((s) => s.back);
  if (screen === "title" || screen === "patron" || screen === "combat" || screen === "habitat" || screen === "wild" || screen === "tavern" || screen === "local") return null;
  const rooted = screen === "guildhall" || screen === "sheet" || screen === "social";
  return (
    <header className="mb-6 flex items-center justify-between gap-3">
      {rooted ? (
        <span className="min-h-11" />
      ) : (
        <button
          type="button"
          onClick={back}
          className="inline-flex min-h-11 items-center gap-2 text-sm text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar
        </button>
      )}
      <div className="flex items-center gap-3">
        {climber && screen !== "awaken" && screen !== "arena" ? <SaveMark /> : null}
        <div className="min-w-0 text-right">
        <div className="font-display text-lg leading-none text-fg">Éden</div>
        {climber && screen !== "awaken" && screen !== "arena" ? (
          <div className="mt-1 text-xs text-muted tabular-nums">
            {climber.rank} · nv {climber.level} · andar {climber.floor}
          </div>
        ) : (
          <div className="mt-1 text-xs text-muted">A Escalada das Torres</div>
        )}
        </div>
      </div>
    </header>
  );
}

function waitingDot(tab: HubTab, c: Climber): boolean {
  if (tab === "local") {
    if (!c.commission) return false;
    return c.commission.dueDay - (c.day || 1) <= 1;
  }
  if (tab === "guild") {
    const active = c.missions.find((m) => m.id === c.activeMissionId);
    if (active?.kind === "coleta" && (c.inventory[active.targetId ?? ""] ?? 0) >= (active.targetCount ?? 1)) return true;
    if (active?.kind === "caca" && c.missionProgress >= (active.targetCount ?? 1)) return true;
    if (!c.activeMissionId && c.missions.some((m) => !c.doneMissionIds.includes(m.id))) return true;
    return false;
  }
  if (tab === "sheet") {
    if (c.skillPoints > 0) return true;
    const price = nextSkillCost(c.skillIds, c.className);
    return NODES.some(
      (node) =>
        node.className === c.className &&
        node.cost > 0 &&
        !c.skillIds.includes(node.id) &&
        (!node.requires || c.skillIds.includes(node.requires)) &&
        c.patronus >= price,
    );
  }
  return false;
}

function Hub() {
  const screen = useEden((s) => s.screen);
  const climber = useEden((s) => s.climber);
  const side = useEden((s) => s.side);
  const openHub = useEden((s) => s.openHub);
  const hubTab = useEden((s) => s.hubTab);
  const active = tabOf(screen) ?? hubTab ?? "local";
  const locked = side === "torre" && Boolean(climber && !climber.run?.rei);
  const items: { key: HubTab; label: string; icon: typeof MapPin; go: Screen; lock: boolean }[] = [
    { key: "local", label: "Local", icon: MapPin, go: "local", lock: false },
    { key: "guild", label: "Guilda", icon: Flag, go: "guildhall", lock: locked },
    { key: "sheet", label: "Ficha", icon: UserRound, go: "sheet", lock: false },
    { key: "social", label: "Social", icon: Users, go: "social", lock: locked },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg" aria-label="Hubs">
      <div className="mx-auto grid max-w-xl grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          const on = active === item.key;
          const dot = climber ? waitingDot(item.key, climber) : false;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => openHub(item.go)}
              className={`relative flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium ${on ? "text-ember" : "text-muted"}`}
            >
              <span className="relative">
                <Icon className="size-5" aria-hidden="true" />
                {item.lock ? <Lock className="absolute -right-2 -bottom-1 size-3 text-muted" aria-hidden="true" /> : null}
                {dot && !item.lock ? <span className="absolute -top-1 -right-1.5 size-2 rounded-full bg-ember" /> : null}
              </span>
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function LeaveAsk() {
  const prompt = useEden((s) => s.leavePrompt);
  const c = useEden((s) => s.climber);
  const leave = useEden((s) => s.leaveTower);
  const cancel = useEden((s) => s.cancelLeave);
  if (!prompt || !c) return null;
  const cost = c.run.rei ? 0 : 10 + Math.max(1, c.floor || 1);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-bg/80 px-5 pb-28">
      <div className="flex w-full max-w-xl flex-col gap-3 rounded-card border border-line bg-surface p-5">
        <h2 className="font-display text-3xl">Sair da Torre</h2>
        {cost > 0 ? (
          <p className="text-sm text-pretty text-muted">
            O andar ainda não virou habitat. Sair custa {cost} de fôlego e 2 horas. Você tem {c.energy}/{c.maxEnergy}.
          </p>
        ) : (
          <p className="text-sm text-pretty text-muted">O habitat já está de pé. Sair não custa fôlego.</p>
        )}
        <Primary onClick={leave}>{cost > 0 ? `Sair · −${cost} fôlego` : "Sair"}</Primary>
        <Ghost onClick={cancel}>Ficar</Ghost>
      </div>
    </div>
  );
}

function LocalHub() {
  const c = useEden((s) => s.climber);
  const enterNext = useEden((s) => s.enterNext);
  const open = useEden((s) => s.open);
  if (!c) return null;
  const nextFloor = c.floor < 1 ? 1 : c.floor;
  const reward = floorReward(nextFloor);
  const challenge = c.floor < 1 || !c.run.rei;
  const due = c.commission ? c.commission.dueDay - (c.day || 1) <= 1 : false;
  const max = c.maxEnergy || 100;
  const energy = Math.min(max, c.energy ?? max);
  const ratio = max <= 0 ? 0 : Math.max(0, Math.min(1, energy / max));
  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs tracking-widest text-ember uppercase">{clockLine(c.day || 1, c.hour ?? 8)}</p>
        <H>{c.name}</H>
        <p className="mt-1 text-sm text-muted tabular-nums">
          {c.patronus.toLocaleString("pt-BR")} patronos · {(c.ouro || 0).toLocaleString("pt-BR")} ouros
        </p>
      </div>
      <div>
        <div className="mb-1 flex justify-between text-xs text-muted">
          <span>Fôlego</span>
          <span className="tabular-nums text-fg">
            {energy}/{max}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-line">
          <div className="h-full origin-left bg-ember" style={{ transform: `scaleX(${ratio})` }} />
        </div>
      </div>
      <Primary onClick={enterNext}>Entrar na Torre</Primary>
      <p className="-mt-2 text-sm text-muted">
        {challenge
          ? `Andar ${nextFloor} · desafio · ${reward.toLocaleString("pt-BR")} patronos na primeira limpeza`
          : `Andar ${c.floor} · habitat`}
      </p>
      <nav className="flex flex-col">
        <MenuRow index="01" label="Loja" hint="Equipamento pronto, em ouro" onClick={() => open("gold-shop")} />
        <MenuRow index="02" label="Herbalista" hint="Poção, erva, antídoto" onClick={() => open("herbalist")} />
        <MenuRow index="03" label="Alquimista" hint="Transmutação e reagente" onClick={() => open("alchemist")} />
        <MenuRow index="04" label="Negócios" hint={due ? "Encomenda no prazo" : "Venda, troca, encomenda"} onClick={() => open("business")} />
        <MenuRow index="05" label="Rupturas" hint="Fora da Torre, paga ouro" onClick={() => open("ruptures")} />
      </nav>
    </div>
  );
}

function Title() {
  const beginCareer = useEden((s) => s.beginCareer);
  const open = useEden((s) => s.open);
  const [pick, setPick] = useState(false);
  return (
    <div className="relative -mx-5 min-h-dvh">
      <img src="/eden/titulo.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/75 to-bg/15" />
      <div className="relative flex min-h-dvh flex-col justify-end gap-3 px-5 pb-10">
        <p className="text-xs tracking-widest text-ember uppercase">Dez portões · uma Torre</p>
        <h1 className="font-display text-6xl leading-none text-fg">Éden</h1>
        {pick ? (
          <>
            <p className="max-w-sm text-pretty text-muted">A padrão responde. A randômica deixa o céu escolher a constelação. Nas duas, a letra começa em F.</p>
            <Primary onClick={() => beginCareer("padrao")}>Carreira padrão</Primary>
            <Ghost onClick={() => beginCareer("aleatoria")}>Carreira randômica</Ghost>
            <button type="button" onClick={() => setPick(false)} className="min-h-11 text-left text-sm text-muted">
              Voltar
            </button>
          </>
        ) : (
          <>
            <Primary onClick={() => setPick(true)}>Novo jogo</Primary>
            <Ghost onClick={() => open("saves")}>Carregar jogo</Ghost>
            <Ghost onClick={() => open("arena")}>Arena</Ghost>
            <Ghost onClick={() => open("settings")}>Configurações</Ghost>
            <Ghost onClick={() => open("about")}>Sobre o jogo</Ghost>
          </>
        )}
      </div>
    </div>
  );
}

function Awaken() {
  const step = useEden((s) => s.awakenStep);
  const draft = useEden((s) => s.draft);
  const setDraft = useEden((s) => s.setDraft);
  const setStep = useEden((s) => s.setAwakenStep);
  const confirm = useEden((s) => s.confirmAwaken);
  const answer = useEden((s) => s.answerQuiz);
  const roll = useEden((s) => s.rollCareer);
  const career = useEden((s) => s.career);
  const answers = useEden((s) => s.quizAnswers);
  const rolled = useEden((s) => s.rolledSkill);
  const rolledStar = useEden((s) => s.rolledStar);
  const error = useEden((s) => s.error);
  const prepare = useEden((s) => s.prepareAlloc);
  const nudge = useEden((s) => s.nudgeAlloc);
  const alloc = useEden((s) => s.alloc);
  const questionIndex = step - 2;
  const question = QUESTIONS[questionIndex];
  const result = answers.length >= QUESTIONS.length ? quizResult(answers) : null;
  const star = starById(rolledStar || result?.starId);
  const skill = SKILLS[rolled || star.skillId];
  const rank: Rank = "F";

  return (
    <div className="flex flex-col gap-5">
      <Kicker>
        {step < 2 ? "Despertar" : step < 12 ? `Pergunta ${questionIndex + 1} de 10` : star.name}
      </Kicker>
      {step === 0 && (
        <>
          <H>Nome do escalador</H>
          <P muted>
            {career === "aleatoria"
              ? "A constelação escolhe depois do portão. A letra não: todo mundo entra em F."
              : "Dez perguntas escolhem a constelação. A letra não. Todo mundo entra em F."}
          </P>
          <Field label="Nome" value={draft.name} placeholder="Como a Torre vai registrar" onChange={(name) => setDraft({ name })} />
          <Primary disabled={draft.name.trim().length < 2} onClick={() => setStep(1)}>
            Seguir para o portão
          </Primary>
        </>
      )}
      {step === 1 && (
        <>
          <H>Portão físico</H>
          <P muted>Qualquer país cai na mesma Torre. Moscou segue sem guilda separada.</P>
          <Field label="País ou cidade" value={draft.gate} placeholder="De onde você entra" onChange={(gate) => setDraft({ gate })} />
          <Primary disabled={draft.gate.trim().length < 2} onClick={() => (career === "aleatoria" ? roll() : setStep(2))}>
            {career === "aleatoria" ? "Deixar uma constelação escolher" : "Começar as perguntas"}
          </Primary>
        </>
      )}
      {question && step < 12 && career === "padrao" && (
        <>
          <H size="md">{question.prompt}</H>
          <div className="flex flex-col gap-3">
            {question.options.map((option, index) => (
              <ChoiceButton key={option.text} label={option.text} onClick={() => answer(index)} />
            ))}
          </div>
        </>
      )}
      {step === 12 && (
        <>
          <H>{star.name}</H>
          <P>{star.voice}</P>
          <P muted>{star.personality}</P>
          {skill ? <Note>{skill.name}. {skill.text}</Note> : null}
          <p className="font-display text-5xl text-ember">F</p>
          <P muted>Nível 1. Classe {star.className}. Dez níveis fecham a letra. Aí ela sobe.</P>
          <Primary onClick={prepare}>Distribuir o corpo</Primary>
        </>
      )}
      {step >= 13 && rank ? (
        <Alloc rank={rank} alloc={alloc} error={error} onNudge={nudge} onConfirm={confirm} />
      ) : null}
    </div>
  );
}

function Alloc({
  rank,
  alloc,
  error,
  onNudge,
  onConfirm,
}: {
  rank: Rank;
  alloc: Attributes | null;
  error: string;
  onNudge: (key: AttrKey, dir: number) => void;
  onConfirm: () => void;
}) {
  const kit = creationKit(rank);
  const body = alloc ?? {
    forca: kit.base,
    agilidade: kit.base,
    vigor: kit.base,
    mente: kit.base,
    presenca: kit.base,
    mana: kit.base,
  };
  const spent = ATTR_KEYS.reduce((sum, key) => sum + body[key], 0) - kit.base * ATTR_KEYS.length;
  const left = kit.free - spent;
  return (
    <div className="flex flex-col gap-4 border-t border-line pt-2">
      <H size="md">Distribuir o corpo</H>
      <P muted>
        Rank {rank}. Cada atributo já nasce em {kit.base}. Há {kit.free} pontos livres, e nenhum passa de {kit.cap}. Inclui mana. A
        classe já veio da constelação.
      </P>
      <p className="font-display text-4xl text-ember tabular-nums">{left} {left === 1 ? "ponto" : "pontos"}</p>
      {ATTR_INFO.map((row) => (
        <div key={row.key} className="flex items-center justify-between gap-3 border-b border-line py-3">
          <div className="min-w-0">
            <div className="text-fg">{row.label}</div>
            <div className="text-sm text-pretty text-muted">{row.does}</div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label={`Baixar ${row.label}`}
              onClick={() => onNudge(row.key, -1)}
              className="flex size-11 items-center justify-center rounded-full border border-line text-lg text-fg"
            >
              −
            </button>
            <span className="w-10 text-center font-display text-2xl tabular-nums">{body[row.key]}</span>
            <button
              type="button"
              aria-label={`Subir ${row.label}`}
              onClick={() => onNudge(row.key, 1)}
              className="flex size-11 items-center justify-center rounded-full border border-line text-lg text-fg"
            >
              +
            </button>
          </div>
        </div>
      ))}
      {error ? <p className="text-sm text-ember">{error}</p> : null}
      <Primary disabled={left !== 0} onClick={onConfirm}>
        Entrar na Torre
      </Primary>
    </div>
  );
}

function Sheet({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="flex flex-col">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
          <dt className="text-sm text-muted">{k}</dt>
          <dd className="text-right text-fg">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Board() {
  const c = useEden((s) => s.climber);
  const open = useEden((s) => s.open);
  const enterNext = useEden((s) => s.enterNext);
  const openCampo = useEden((s) => s.openCampo);
  if (!c) return null;
  const band = c.floor >= 1 ? bandFor(Math.min(100, c.floor)) : null;
  const need = xpToNext(c.rank, c.level);
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Kicker>{c.anomaly ? "Exceção do livro" : c.className}</Kicker>
        <H>{c.name}</H>
        <p className="mt-2 text-sm text-muted">
          Portão {c.gate}
          {isMoscow(c.gate) ? " · estrutura de nação, sem guilda" : ""}
        </p>
      </div>
      <BandMeter floor={c.floor} />
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Rank" value={c.rank} />
        <Stat label="Nível" value={String(c.level)} />
        <Stat label="Patronus" value={c.patronus.toLocaleString("pt-BR")} />
      </div>
      <XpBar value={c.xp} max={need} />
      <P muted>
        Todo mundo começa no nível 1. Dez níveis fecham a letra e a próxima custa mais experiência. A letra de
        partida não é destino.
        {c.cycles === 0
          ? " O relógio de fora ainda não se separou do seu."
          : ` ${c.cycles} ciclos dentro · cerca de ${outsideClock(c.cycles)} no mundo.`}
        {band ? ` Faixa: ${band.name}.` : " Ainda no limiar do primeiro andar."}
      </P>
      {c.floor < 1 ? (
        <Primary onClick={enterNext}>Entrar no andar 1</Primary>
      ) : (
        <Primary onClick={openCampo}>Campo do andar 1</Primary>
      )}
      {c.floor >= 1 ? (
        <Note>Andares 2 a {BETA_FLOOR} já têm recompensa escrita. O bioma deles ainda não abre.</Note>
      ) : null}
      <nav className="flex flex-col">
        <MenuRow index="01" label="A Torre" hint={c.floor < 1 ? "Desafio do andar 1" : "Habitat do campo"} onClick={() => open("tower")} />
        <MenuRow index="02" label="Fora da Torre" hint="Rupturas por rank" onClick={() => open("outside")} />
        <MenuRow index="03" label="Relações" hint={guildLabel(c)} onClick={() => open("relations")} />
        <MenuRow index="04" label="Ranking de escaladores" onClick={() => open("rank")} />
        <MenuRow index="05" label="Guildas" onClick={() => open("guilds")} />
        <MenuRow
          index="06"
          label="Mercado"
          hint={c.relics.some((r) => r.holder === "você") ? "Objeto na mão" : "Contato direto"}
          onClick={() => open("market")}
        />
        <MenuRow index="07" label="Constelações" hint={attentionLabel(c.attention)} onClick={() => open("stars")} />
        <MenuRow index="08" label="Configurações" onClick={() => open("settings")} />
      </nav>
      {c.anomaly && (
        <Note>Void Walker · SSS · bênção do Observador do Vazio. Custo e limite: em aberto no livro.</Note>
      )}
      <LogList entries={c.log.slice(0, 3)} />
    </div>
  );
}

function XpBar({ value, max }: { value: number; max: number }) {
  const filled = max <= 0 ? 0 : Math.max(0, Math.min(10, Math.round((value / max) * 10)));
  return (
    <div>
      <div className="mb-1 flex justify-between gap-3 text-xs text-muted">
        <span>Experiência neste nível</span>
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

function LogList({ entries }: { entries: Climber["log"] }) {
  if (entries.length === 0) return null;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xs font-medium tracking-widest text-muted uppercase">Registro</h2>
      {entries.map((e) => (
        <p key={e.id} className="border-t border-line pt-3 text-sm text-pretty text-muted">
          <span className="mr-2 text-fg tabular-nums">{e.floor === 0 ? "—" : e.floor}</span>
          {e.text}
        </p>
      ))}
    </section>
  );
}

function Tower() {
  const c = useEden((s) => s.climber);
  const enterNext = useEden((s) => s.enterNext);
  const openCampo = useEden((s) => s.openCampo);
  const open = useEden((s) => s.open);
  if (!c) return null;
  return (
    <div className="flex flex-col gap-6">
      <Kicker>Beta até o andar {BETA_FLOOR}</Kicker>
      <H size="md">{c.name}</H>
      <p className="text-sm text-muted tabular-nums">
        {c.rank} ×{rankPower(c.rank).toLocaleString("pt-BR")} · nível {c.level} · {c.patronus.toLocaleString("pt-BR")} patronus · {(c.ouro || 0).toLocaleString("pt-BR")} ouros
      </p>
      {c.floor < 1 ? (
        <Primary onClick={enterNext}>Entrar no andar 1</Primary>
      ) : (
        <Primary onClick={openCampo}>Campo do andar 1</Primary>
      )}
      <Ghost onClick={() => open("outside")}>Rupturas fora da Torre</Ghost>
      <Note>Loja, herbalista, alquimista e negócios ficam no Local, fora da Torre. Dentro do andar, a banca do mapa só troca matéria-prima.</Note>
      <P muted>
        A próxima decisão fica no topo. A primeira entrada é o desafio. Depois, o andar vira habitat. Do 2 ao 10 a
        recompensa já está escrita; o bioma abre um a um.
      </P>
      <BandMeter floor={c.floor} />
      {FLOOR_REWARDS.map((row) => (
        <section key={row.floor} className="flex flex-col gap-2 border-t border-line pt-4">
          <h2 className="font-display text-2xl text-fg">Andar {row.floor}</h2>
          <p className="text-sm text-muted tabular-nums">
            {row.patronus.toLocaleString("pt-BR")} patronus · {row.xp} XP · {row.note}
          </p>
          {row.floor > 1 ? <p className="text-sm text-muted">Fechado nesta beta. A recompensa fica visível; o andar, não.</p> : null}
        </section>
      ))}
      <Note>Do 11 ao 100 a Torre do livro continua. Não entra nesta construção.</Note>
    </div>
  );
}

function Floor() {
  const c = useEden((s) => s.climber);
  const active = useEden((s) => s.activeFloor);
  const choose = useEden((s) => s.choose);
  if (!c || active == null) return null;
  const scene = sceneFor(active, c);
  return (
    <div className="flex flex-col gap-5">
      <Kicker>{scene.kicker}</Kicker>
      <H size="md">{scene.title}</H>
      <P>{scene.body}</P>
      {scene.system ? <SystemPlate>{scene.system}</SystemPlate> : null}
      <div className="flex flex-col gap-3">
        {scene.choices.map((choice) => (
          <ChoiceButton
            key={choice.id}
            label={choice.label}
            hint={choice.hint}
            onClick={() => choose(choice.id)}
          />
        ))}
      </div>
    </div>
  );
}

function Aftermath() {
  const resolution = useEden((s) => s.resolution);
  const open = useEden((s) => s.open);
  if (!resolution) return null;
  return (
    <div className="flex flex-col gap-5" aria-live="polite">
      <Kicker>Andar {resolution.floor} · habitat</Kicker>
      <H size="md">{resolution.rankTo ? `${resolution.rankFrom} cede a ${resolution.rankTo}` : resolution.choiceLabel}</H>
      {resolution.lines.map((line) => (
        <P key={line}>{line}</P>
      ))}
      {resolution.relicName ? (
        <Note>{resolution.relicName} está na sua mão. No mercado, só sai por contato direto. Não há preço.</Note>
      ) : null}
      <Primary onClick={() => open("local")}>Voltar ao lugar</Primary>
    </div>
  );
}

function namesAt(rank: Rank, c: Climber | null): { key: string; name: string; note: string; you: boolean }[] {
  const rows: { key: string; name: string; note: string; you: boolean }[] = [];
  if (c?.rank === rank) {
    rows.push({
      key: "you",
      name: c.name,
      note: c.anomaly ? `${c.className} · exceção do livro` : c.className,
      you: true,
    });
  }
  for (const known of KNOWN) {
    if (known.rank !== rank) continue;
    if (c?.anomaly && c.name.trim().toLowerCase() === "apolo" && known.name === "Apolo") continue;
    rows.push({ key: known.name, name: known.name, note: known.note, you: false });
  }
  return rows;
}

function RankScreen() {
  const c = useEden((s) => s.climber);
  const ladder = [...RANKS].reverse();
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Força, proficiência, raridade</Kicker>
      <H size="md">Ranking de escaladores</H>
      <P muted>
        F até SSS. O rank mede força e proficiência. Nas habilidades, raridade e utilidade. Jasper Calenbury é
        SS. Apolo é SSS — despertou aos 12, Void Walker, bênção deliberada do Observador do Vazio.
      </P>
      <ol className="flex flex-col">
        {ladder.map((rank) => {
          const rows = namesAt(rank, c);
          const yours = c?.rank === rank;
          return (
            <li key={rank} className="border-b border-line py-3">
              <div className="flex items-baseline gap-4">
                <span className={`w-16 font-display text-3xl tabular-nums ${yours ? "text-ember" : "text-fg"}`}>
                  {rank}
                  <span className="mt-1 block font-sans text-xs font-normal text-muted">
                    ×{rankPower(rank).toLocaleString("pt-BR")}
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  {rows.length === 0 ? (
                    <p className="text-sm text-muted">—</p>
                  ) : (
                    rows.map((row) => (
                      <p key={row.key} className="text-sm text-pretty text-fg">
                        {row.you ? "Você · " : ""}
                        {row.name}
                        <span className="text-muted"> — {row.note}</span>
                      </p>
                    ))
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <Note>
        A letra de partida sai da exposição, somada só no fim das dez perguntas. Dentro do rank, dez níveis. O poder
        desta mesa é ×1,35 por letra — leitura de design, não fórmula do livro. Jasper é SS. O SSS do Apolo continua
        bênção.
      </Note>
    </div>
  );
}

function Guilds() {
  const c = useEden((s) => s.climber);
  const request = useEden((s) => s.requestHearing);
  const acknowledge = useEden((s) => s.acknowledgeNation);
  const moscow = c ? isMoscow(c.gate) : false;
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Facções</Kicker>
      <H size="md">Guildas</H>
      <P>
        Cada guilda é uma organização individual, com líder, poder financeiro e poder real próprios, tesouraria
        separada. Entra-se numa só, por progressão e avaliação. Nunca automático.
      </P>
      <article className="flex flex-col gap-2 rounded-card border border-line bg-surface p-4">
        <Kicker>Sol Ardente</Kicker>
        <h2 className="font-display text-2xl text-fg">Jasper Calenbury</h2>
        <P muted>Rank SS. A guilda do livro. Tesouraria separada — os livros-caixa não estão abertos.</P>
        {c && !moscow && c.guild !== "membro" ? (
          <Primary onClick={request}>Pedir avaliação</Primary>
        ) : null}
        {c?.guild === "membro" ? <Note>Você ocupa um lugar aqui. Não cabe outra guilda.</Note> : null}
      </article>
      <article className="flex flex-col gap-2 rounded-card border border-line bg-surface p-4">
        <Kicker>Exceção</Kicker>
        <h2 className="font-display text-2xl text-fg">Moscou</h2>
        <P muted>Nação e caçadores são um só. Sem guilda separada, sem tesouraria de guilda.</P>
        {c && moscow && c.guild !== "nacao" ? (
          <Primary onClick={acknowledge}>Reconhecer na ficha</Primary>
        ) : null}
        {c && moscow && c.guild === "nacao" ? <Note>A ficha já registra a estrutura da nação.</Note> : null}
      </article>
      {c ? <Note>Sua posição: {guildLabel(c)}.</Note> : <Note>Sem escalador, isto é só o mapa das facções já nomeadas.</Note>}
    </div>
  );
}

function Hearing() {
  const c = useEden((s) => s.climber);
  const accept = useEden((s) => s.acceptGuild);
  const decline = useEden((s) => s.declineGuild);
  const acknowledge = useEden((s) => s.acknowledgeNation);
  if (!c) return null;
  const verdict = guildVerdict(c);
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Avaliação</Kicker>
      <H size="md">{verdict.title}</H>
      <P>{verdict.body}</P>
      {verdict.kind === "offer" ? (
        <>
          <Primary onClick={accept}>Aceitar o lugar</Primary>
          <Ghost onClick={decline}>Recusar</Ghost>
        </>
      ) : null}
      {verdict.kind === "nation" && c.guild !== "nacao" ? (
        <Primary onClick={acknowledge}>Reconhecer na ficha</Primary>
      ) : null}
    </div>
  );
}

function Market() {
  const c = useEden((s) => s.climber);
  const sell = useEden((s) => s.sellGoods);
  const handoffId = useEden((s) => s.handoffId);
  const setHandoff = useEden((s) => s.setHandoff);
  const give = useEden((s) => s.giveRelic);
  const error = useEden((s) => s.error);
  const scene = useSceneReady(PLACE_ART.mercado);
  const held = c?.relics.filter((r) => r.holder === "você") ?? [];
  const given = c?.relics.filter((r) => r.holder !== "você") ?? [];
  const active = held.find((r) => r.id === handoffId);
  const goods = c ? STALL.filter((row) => (c.inventory[row.id] ?? 0) > 0) : [];
  return (
    <div className={`flex flex-col gap-5 ${scene.ready && !scene.instant ? "scene-in" : ""}`}>
      <SceneBanner src={scene.src} title="Mercado" backLabel="Campo" ready={scene.ready} />
      {scene.ready ? (
      <>
      <p className="text-sm text-pretty text-muted">
        A banca compra o que o campo deu, em ouro. Oricalco ela não toca — isso fica para a forja, ou para a mão de alguém.
      </p>
      {c ? <p className="font-display text-3xl tabular-nums">{(c.ouro || 0).toLocaleString("pt-BR")} ouros</p> : null}
      {!c ? <Note>Nada saiu da Torre ainda.</Note> : null}
      {c && goods.length === 0 ? <Note>A sacola não tem nada que a banca queira.</Note> : null}
      <div className="flex flex-col gap-3">
        {goods.map((row) => {
          const n = c?.inventory[row.id] ?? 0;
          return (
            <button
              key={row.id}
              type="button"
              onClick={() => sell(row.id)}
              className="flex min-h-16 items-center justify-between gap-3 rounded-card border border-line bg-surface px-4 py-3 text-left active:scale-[0.98]"
            >
              <span>
                <span className="block font-display text-2xl text-fg">{ITEMS[row.id]?.name}</span>
                <span className="text-sm text-muted">×{n}</span>
              </span>
              <span className="text-ember tabular-nums">+{row.patronus * n} ouros</span>
            </button>
          );
        })}
      </div>
      {active ? (
        <HandoffForm
          name={active.name}
          error={error}
          onCancel={() => setHandoff(null)}
          onGive={(person, raw) => give(active.id, person, raw)}
        />
      ) : held.length > 0 ? (
        <div className="flex flex-col gap-3">
          <h2 className="font-display text-2xl">Na mão</h2>
          {held.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setHandoff(r.id)}
              className="flex min-h-16 flex-col items-start rounded-card border border-line bg-surface px-4 py-3 text-left"
            >
              <span className="text-fg">{r.name}</span>
              <span className="text-sm text-pretty text-muted">Passar em contato direto</span>
            </button>
          ))}
        </div>
      ) : null}
      {given.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h2 className="text-xs font-medium tracking-widest text-muted uppercase">Já passaram de mão</h2>
          {given.map((r) => (
            <p key={r.id} className="text-sm text-pretty text-muted">
              {r.name} · com {r.holder}
            </p>
          ))}
        </section>
      ) : null}
      </>
      ) : null}
    </div>
  );
}

function HandoffForm({
  name,
  error,
  onCancel,
  onGive,
}: {
  name: string;
  error: string;
  onCancel: () => void;
  onGive: (person: string, unawakened: boolean) => void;
}) {
  const person = useEden((s) => s.draft.name);
  const setDraft = useEden((s) => s.setDraft);
  const raw = useEden((s) => s.draft.adversity);
  return (
    <div className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4">
      <h2 className="font-display text-2xl text-fg">{name}</h2>
      <P muted>Quem recebe precisa estar aqui. Não há envio, não há preço.</P>
      <Field label="Pessoa" value={person} placeholder="Nome de quem recebe" onChange={(v) => setDraft({ name: v })} />
      <SwitchRow on={raw} label="Não despertou" onClick={() => setDraft({ adversity: !raw })} />
      {error ? <p className="text-sm text-ember">{error}</p> : null}
      <Primary onClick={() => onGive(person, raw)}>Passar em contato direto</Primary>
      <Ghost onClick={onCancel}>Guardar</Ghost>
    </div>
  );
}

function Outside() {
  const c = useEden((s) => s.climber);
  const open = useEden((s) => s.open);
  if (!c) return null;
  return (
    <div className="flex flex-col gap-5">
      <Kicker>O mundo dos portões</Kicker>
      <H size="md">Fora da Torre</H>
      <P muted>
        Fora da Torre o equipamento pronto está na loja de ouro, no botão de baixo. Erva, poção e alquimia também ficam aqui, em ouro. A matéria-prima se vende por ouro na banca do mapa. Patrono não se compra fora.
      </P>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Ouro" value={(c.ouro || 0).toLocaleString("pt-BR")} />
        <Stat label="Patronus" value={c.patronus.toLocaleString("pt-BR")} />
      </div>
      <Primary onClick={() => open("ruptures")}>Rupturas para farm</Primary>
      <Ghost onClick={() => open("herbalist")}>Herbalista</Ghost>
      <Ghost onClick={() => open("alchemist")}>Alquimista</Ghost>
    </div>
  );
}

function Breach() {
  const c = useEden((s) => s.climber);
  const resolve = useEden((s) => s.resolveBreach);
  if (!c) return null;
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Dungeon Break</Kicker>
      <H size="md">Ruptura</H>
      <P>
        Uma fenda pede caçador. Não é um andar da Torre. É o mundo físico vazando. Fechar é dever; a plateia é
        escolha.
      </P>
      {c.anomaly ? (
        <Note>Se esta ficha é a exceção, a primeira ruptura do livro tem o seu formato.</Note>
      ) : (
        <Note>A ruptura do início do livro não é sua. Foi o despertar do Apolo.</Note>
      )}
      <ChoiceButton
        label="Fechar à distância"
        hint="Sem plateia. A exposição desta ruptura conta uma vez."
        onClick={() => resolve(false)}
      />
      <ChoiceButton
        label="Entrar no meio das pessoas"
        hint={c.floor >= 10 ? "Os não-despertos adoecem com a sua presença." : "Antes do décimo, o dano ainda é contido."}
        onClick={() => resolve(true)}
      />
    </div>
  );
}

function Relations() {
  const c = useEden((s) => s.climber);
  if (!c) return null;
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Quem está escrito com você</Kicker>
      <H size="md">Relações</H>
      <Sheet
        rows={[
          ["Portão", c.gate],
          ["Guilda", guildLabel(c)],
          ["Constelações", attentionLabel(c.attention)],
          ["Habitats", String(c.floor)],
          ["Corpo", integrityLabel(c.integrity)],
        ]}
      />
      {c.anomaly ? <Note>Observador do Vazio: bênção deliberada, não um patrocínio comum.</Note> : null}
      {c.patrons.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h2 className="text-xs font-medium tracking-widest text-muted uppercase">Vínculos etéreos</h2>
          {c.patrons.map((p) => (
            <p key={p} className="text-sm text-fg">
              Constelação em busca de {motiveLabel(p)}
            </p>
          ))}
          <Note>O ganho e a perda práticos desses vínculos seguem em aberto no livro.</Note>
        </section>
      ) : (
        <Note>Nenhum patrocínio aceito. As telas, quando vierem, são o contato que a plausibilidade permite.</Note>
      )}
      {c.contacts.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h2 className="text-xs font-medium tracking-widest text-muted uppercase">Mãos que receberam</h2>
          {c.contacts.map((name) => (
            <p key={name} className="text-sm text-fg">
              {name}
            </p>
          ))}
        </section>
      ) : null}
    </div>
  );
}

function Stars() {
  const c = useEden((s) => s.climber);
  const offer = useEden((s) => s.offerStar);
  const [gift, setGift] = useState("1");
  const motives = [
    ["status", "Querem ser vistas por cima de alguém."],
    ["entretenimento", "A escalada é espetáculo."],
    ["aposta", "Alguém já apostou em quem cruza o portão."],
    ["fim", "Esperam um fim, e observam à procura dele."],
  ] as const;
  const parsed = Math.floor(Number(gift));
  const amount = Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Segundo estágio</Kicker>
      <H size="md">Constelações</H>
      <P>
        Escaladores do segundo estágio observam de fora. A plausibilidade os obriga a interagir de forma etérea
        — daí as telas do sistema. Oferecem bênção e patrocínio.
      </P>
      {motives.map(([id, line]) => {
        const on = c?.patrons.includes(id);
        return (
          <article key={id} className="border-t border-line pt-3">
            <h2 className="font-display text-2xl text-fg">{motiveLabel(id)}</h2>
            <p className="text-sm text-pretty text-muted">{line}</p>
            {on ? <p className="mt-1 text-sm text-ember">Vínculo etéreo nesta ficha.</p> : null}
          </article>
        );
      })}
      <article className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4">
        <Kicker>Oferenda</Kicker>
        <P muted>Valor livre, mínimo 1 patrono. Não volta, e não compra poder de volta.</P>
        <p className="text-sm text-muted tabular-nums">{(c?.patronus ?? 0).toLocaleString("pt-BR")} patronos</p>
        <Field label="Quanto" value={gift} placeholder="1" onChange={setGift} />
        <Ghost onClick={() => offer(amount)}>Oferecer {amount} patronos</Ghost>
      </article>
      <article className="rounded-card border border-line bg-surface p-4">
        <Kicker>Observador do Vazio</Kicker>
        <P muted>
          Não é um patrocinador comum. A bênção do Apolo foi deliberada: Void Walker, SSS, despertar aos 12.
          {c?.anomaly ? " Esta ficha carrega essa exceção." : " Não se pede no mercado de bênçãos."}
        </P>
      </article>
      <Note>O que o patrocínio dá ou tira, na prática, ainda não está fechado. A oferenda só gasta patrono.</Note>
    </div>
  );
}

function Patron() {
  const motive = useEden((s) => s.pendingMotive);
  const resolve = useEden((s) => s.resolvePatron);
  const label = motive ? motiveLabel(motive) : "um motivo sem nome";
  return (
    <div className="flex flex-col gap-5 pt-4">
      <Kicker>Plausibilidade</Kicker>
      <H size="md">A tela acende</H>
      <SystemPlate>
        Uma Constelação observa. Motivo: {label}. Ela não entra no andar. O texto é o contato. Aceitar marca um
        patrocínio etéreo. O que isso muda no corpo, na luta ou na sorte não está escrito.
      </SystemPlate>
      <Primary onClick={() => resolve(true)}>Aceitar o vínculo etéreo</Primary>
      <Ghost onClick={() => resolve(false)}>Recusar sem romper a tela</Ghost>
      <Note>Ganho e perda práticos do patrocínio seguem em aberto no livro. Nenhum número foi inventado aqui.</Note>
    </div>
  );
}

function Saves() {
  const slots = listSlots();
  const active = useEden((s) => s.activeSlotId);
  const load = useEden((s) => s.loadSlot);
  const remove = useEden((s) => s.deleteSlot);
  const save = useEden((s) => s.saveNow);
  const climber = useEden((s) => s.climber);
  return (
    <div className="flex flex-col gap-4">
      <Kicker>Modelo {SAVE_SCHEMA}</Kicker>
      <H size="md">Campanhas</H>
      <P muted>
        Cada campanha fica neste aparelho. Quando o jogo ganhar um modelo novo, a campanha antiga entra nele. Você não
        refaz o personagem.
      </P>
      {climber ? <Primary onClick={save}>Salvar a campanha aberta</Primary> : null}
      {slots.length === 0 ? <Note>Nenhuma campanha gravada ainda.</Note> : null}
      {slots.map((slot) => (
        <article key={slot.id} className="flex flex-col gap-2 border-t border-line pt-4">
          <h2 className="font-display text-3xl text-fg">{slot.summary.name}</h2>
          <p className="text-sm text-muted">
            {slot.summary.rank} · nível {slot.summary.level} · andar {slot.summary.floor} · dia {slot.summary.day}
            {slot.id === active ? " · aberta" : ""}
          </p>
          <p className="text-sm text-muted">
            {slot.summary.className || "Sem classe"} · {whereLabel(slot.summary.where)} · modelo {slot.schema}
          </p>
          <Primary onClick={() => load(slot.id)}>Carregar</Primary>
          <button type="button" onClick={() => remove(slot.id)} className="min-h-11 text-left text-sm text-muted">
            Apagar esta campanha
          </button>
        </article>
      ))}
    </div>
  );
}

function About() {
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Éden</Kicker>
      <H size="md">Sobre o jogo</H>
      <P>
        Beta do andar 1. A Torre tem cem andares no livro; aqui o campo abre depois do primeiro desafio, e os andares
        seguintes ainda mostram a recompensa sem o bioma.
      </P>
      <P muted>
        A campanha salva sozinha neste aparelho, no modelo {SAVE_SCHEMA}. Carregar jogo abre uma campanha antiga mesmo
        depois que o modelo mudar: o jogo converte o que falta e não joga fora o que já entende.
      </P>
      <P muted>
        O fôlego só cai quando você muda de lugar. Voltar ao mapa e entrar de novo onde você já está não cobra a
        caminhada. O golpe vibra o aparelho se a mesa deixar.
      </P>
    </div>
  );
}

function Settings() {
  const settings = useEden((s) => s.settings);
  const setSettings = useEden((s) => s.setSettings);
  const open = useEden((s) => s.open);
  const save = useEden((s) => s.saveNow);
  const c = useEden((s) => s.climber);
  const fonts: { id: MesaSettings["font"]; label: string }[] = [
    { id: "outfit", label: "Outfit" },
    { id: "fraunces", label: "Fraunces" },
    { id: "serif", label: "Serifada" },
    { id: "sistema", label: "Do aparelho" },
  ];
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Mesa</Kicker>
      <H size="md">Configurações</H>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted">Fonte do texto</p>
        <div className="grid grid-cols-2 gap-2">
          {fonts.map((font) => (
            <button
              key={font.id}
              type="button"
              onClick={() => setSettings({ font: font.id })}
              className={`min-h-14 rounded-card border px-3 text-left ${settings.font === font.id ? "border-ember bg-surface text-fg" : "border-line bg-surface text-muted"}`}
            >
              {font.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted">Tamanho</p>
        <div className="grid grid-cols-2 gap-2">
          {(["normal", "grande"] as const).map((scale) => (
            <button
              key={scale}
              type="button"
              onClick={() => setSettings({ scale })}
              className={`min-h-14 rounded-card border px-3 text-left ${settings.scale === scale ? "border-ember bg-surface text-fg" : "border-line bg-surface text-muted"}`}
            >
              {scale === "normal" ? "Normal" : "Grande"}
            </button>
          ))}
        </div>
      </div>
      <SwitchRow on={settings.vibrate} label="Vibração" onClick={() => setSettings({ vibrate: !settings.vibrate })} />
      <SwitchRow on={settings.vibrateHit} label="Impacto no golpe" onClick={() => setSettings({ vibrateHit: !settings.vibrateHit })} />
      <SwitchRow on={settings.vibrateLevel} label="Impacto ao subir de nível" onClick={() => setSettings({ vibrateLevel: !settings.vibrateLevel })} />
      <SwitchRow on={settings.transitions} label="Animação de transição" onClick={() => setSettings({ transitions: !settings.transitions })} />
      <Ghost onClick={() => vibrate(settings, "hit")}>Testar o impacto</Ghost>
      {c ? <Primary onClick={save}>Salvar a campanha</Primary> : null}
      <Ghost onClick={() => open("about")}>Sobre o jogo</Ghost>
      <Ghost onClick={() => open("open")}>O que o livro ainda não fechou</Ghost>
    </div>
  );
}

function OpenRules() {
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Em aberto</Kicker>
      <H size="md">O que não é regra</H>
      <P muted>Isto não foi promovido a sistema. Está aqui para não parecer que foi.</P>
      {OPEN_RULES.map((rule) => (
        <article key={rule.title} className="border-t border-line pt-3">
          <h2 className="font-display text-2xl text-fg">{rule.title}</h2>
          <p className="mt-1 text-sm text-pretty text-muted">{rule.body}</p>
        </article>
      ))}
    </div>
  );
}

function Wipe() {
  const c = useEden((s) => s.climber);
  const intent = useEden((s) => s.wipeIntent);
  const confirm = useEden((s) => s.confirmWipe);
  const back = useEden((s) => s.back);
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Registro local</Kicker>
      <H size="md">
        {intent === "random" ? "Carreira randômica" : intent === "new" ? "Carreira padrão" : "Apagar a escalada"}
      </H>
      <P>
        {c
          ? `Isto apaga a escalada de ${c.name} neste aparelho. Jasper e Apolo continuam no ranking — eles não moram na sua ficha.`
          : "Não há escalada para apagar."}
      </P>
      {c ? (
        <Primary onClick={confirm}>
          {intent === "random" ? "Apagar e deixar o céu escolher" : intent === "new" ? "Apagar e responder" : "Apagar"}
        </Primary>
      ) : null}
      <Ghost onClick={back}>Cancelar</Ghost>
    </div>
  );
}
