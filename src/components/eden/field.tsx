import { useEffect, useState } from "react";
import { starById } from "@/eden/constellations";
import { whereLabel } from "@/eden/craft";
import { ITEMS, SKILLS } from "@/eden/world";
import { useEden, type Pulse, type WildId } from "@/eden/store";
import { DESCANSO_CURTO, QUARTO, REFEICAO } from "@/eden/money";
import { Primary, clockLine } from "@/components/eden/ui";
import { SaveMark } from "@/components/eden/save-mark";

const NODES: { id: string; label: string; x: number; y: number }[] = [
  { id: "mata", label: "Floresta", x: 14, y: 42 },
  { id: "mina", label: "Montanha", x: 72, y: 30 },
  { id: "caca", label: "Caça", x: 22, y: 53 },
  { id: "forja", label: "Forja", x: 18, y: 81 },
  { id: "guilda", label: "Guilda", x: 50, y: 63 },
  { id: "taberna", label: "Taberna", x: 82, y: 64 },
  { id: "mercado", label: "Mercado", x: 78, y: 87 },
];

export const PLACE_ART: Record<string, string> = {
  mina: "/eden/mina.webp",
  mata: "/eden/mata.webp",
  caca: "/eden/caca.webp",
  forja: "/eden/forja.webp",
  guilda: "/eden/guilda.webp",
  taberna: "/eden/taberna-sala.webp",
  mercado: "/eden/mercado.webp",
  map: "/eden/map.webp",
  gauntlet: "/eden/gauntlet.webp",
};

const decoded = new Map<string, string>();

function candidates(src: string): [string, string] {
  if (/\.webp$/i.test(src)) return [src, src.replace(/\.webp$/i, ".jpg")];
  const webp = src.replace(/\.jpe?g$/i, ".webp");
  return [webp === src ? src : webp, src];
}

export function preloadScene(src: string) {
  if (!src || decoded.has(src)) return;
  const [first, second] = candidates(src);
  const img = new Image();
  const finish = () => {
    const mark = () => decoded.set(src, img.src);
    if (img.decode) void img.decode().then(mark).catch(mark);
    else mark();
  };
  img.onload = finish;
  img.onerror = () => {
    if (second && img.src !== second && !img.src.endsWith(second)) {
      img.src = second;
      return;
    }
    decoded.set(src, second);
  };
  img.src = first;
}

export function preloadFloorArt() {
  for (const src of Object.values(PLACE_ART)) preloadScene(src);
}

export interface SceneState {
  ready: boolean;
  instant: boolean;
  src: string;
}

export function useSceneReady(src: string): SceneState {
  const [instant, setInstant] = useState(() => decoded.has(src));
  const [state, setState] = useState(() =>
    decoded.has(src) ? { ready: true, src: decoded.get(src) || src } : { ready: false, src: candidates(src)[0] },
  );
  useEffect(() => {
    if (decoded.has(src)) {
      setInstant(true);
      setState({ ready: true, src: decoded.get(src) || src });
      return;
    }
    setInstant(false);
    setState({ ready: false, src: candidates(src)[0] });
    let live = true;
    const [first, second] = candidates(src);
    const img = new Image();
    const finish = () => {
      decoded.set(src, img.src);
      if (live) setState({ ready: true, src: img.src });
    };
    img.onload = () => {
      if (img.decode) void img.decode().then(finish).catch(finish);
      else finish();
    };
    img.onerror = () => {
      if (second && !String(img.src).endsWith(second)) {
        img.src = second;
        return;
      }
      finish();
    };
    img.src = first;
    return () => {
      live = false;
    };
  }, [src]);
  return { ready: state.ready, instant, src: state.src };
}

function noticeLine(p: Pulse): string {
  if (p.kind === "item") {
    const neg = p.detail.startsWith("−") || p.detail.startsWith("-");
    const pos = /^[×xX]/.test(p.detail);
    const n = p.detail.replace(/^[×xX−-]/, "");
    if (pos) return `+${n} ${p.title}`;
    if (neg) return `−${n} ${p.title}`;
  }
  if (/^[+−-]/.test(p.title)) return `${p.title} ${p.detail}`.trim();
  if (p.detail) return `${p.title}. ${p.detail}`;
  return p.title;
}

const TONE = {
  gain: "text-ward",
  spend: "text-muted",
  alert: "text-brass",
  error: "text-ember",
} as const;

export function Juice() {
  const pulses = useEden((s) => s.pulses);
  const banner = useEden((s) => s.banner);
  const dismiss = useEden((s) => s.dismissBanner);
  const expire = useEden((s) => s.expirePulse);
  const head = pulses[0];
  const [phase, setPhase] = useState<"in" | "out">("in");
  useEffect(() => {
    if (!head) return;
    setPhase("in");
    const life = head.hold || 1800;
    const out = window.setTimeout(() => setPhase("out"), life);
    const gone = window.setTimeout(() => expire(head.id), life + 200);
    return () => {
      window.clearTimeout(out);
      window.clearTimeout(gone);
    };
  }, [head?.id, head?.stamp, head?.hold, expire]);
  return (
    <>
      {head ? (
        <div className="pointer-events-none fixed inset-x-0 top-2 z-[60] flex justify-center px-5">
          <p
            key={`${head.id}-${head.stamp}`}
            className={`${phase === "out" ? "notice-out" : "notice-in"} max-w-sm rounded-full border border-line bg-bg/90 px-4 py-2 text-center text-sm shadow-lg ${TONE[head.tone] || "text-fg"}`}
          >
            {noticeLine(head)}
          </p>
        </div>
      ) : null}
      {banner ? (
        <button
          type="button"
          onClick={dismiss}
          className="banner-in fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-bg/90 px-8 text-center"
        >
          <p className="text-xs tracking-widest text-ember uppercase">O corpo sobe</p>
          <p className="font-display text-7xl text-fg">{banner.title}</p>
          <p className="max-w-sm text-pretty text-muted">{banner.line}</p>
          <p className="mt-6 text-sm text-fg">Toque para seguir</p>
        </button>
      ) : null}
    </>
  );
}

const SATCHEL = ["cobre", "ferro", "prata", "oricalco", "madeira", "couro", "linho", "resina", "prego", "corda", "couro-cru", "ferro-impuro", "linho-rasgado", "resina-rala", "prego-torto", "corda-fria", "carne", "pele", "presa", "insignia"];

function Satchel() {
  const inventory = useEden((s) => s.climber?.inventory);
  const held = SATCHEL.filter((id) => (inventory?.[id] ?? 0) > 0);
  if (held.length === 0) return <p className="text-sm text-muted">A sacola ainda está vazia.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {held.map((id) => (
        <span key={id} className="rounded-full bg-surface px-3 py-1 text-sm text-fg">
          {ITEMS[id]?.name} <span className="text-ember tabular-nums">{inventory?.[id]}</span>
        </span>
      ))}
    </div>
  );
}

export function FieldMap() {
  const c = useEden((s) => s.climber);
  const enter = useEden((s) => s.enterNode);
  const open = useEden((s) => s.open);
  const askLeave = useEden((s) => s.askLeave);
  const leave = useEden((s) => s.leaveTower);
  const sleep = useEden((s) => s.sleepNight);
  const map = useSceneReady(PLACE_ART.map);
  useEffect(() => {
    preloadFloorArt();
  }, []);
  if (!c) return null;
  const star = c.patronId ? starById(c.patronId) : null;
  const max = c.maxEnergy || 100;
  const energy = Math.min(max, c.energy ?? max);
  const ratio = max <= 0 ? 0 : Math.max(0, Math.min(1, energy / max));
  return (
    <div className="relative -mx-5 -mt-5">
      <div className="bg-bg px-4 pt-14 pb-3">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (c.run.rei ? leave() : askLeave("local"))}
            className="min-h-12 shrink-0 text-left text-sm text-muted"
          >
            {c.run.rei ? "Sair · livre" : `Sair · −${10 + Math.max(1, c.floor || 1)}`}
          </button>
          <SaveMark />
          <div className="text-right">
            <div className="font-display text-xl leading-none">{c.name}</div>
            <div className="text-xs text-muted">
              {c.rank} · nível {c.level}
              {star ? ` · ${star.name}` : ""}
            </div>
          </div>
        </div>
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs text-muted">
            <span>Fôlego · {clockLine(c.day || 1, c.hour ?? 8)}</span>
            <span className="tabular-nums text-fg">
              {energy}/{max}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-line">
            <div
              className="h-full origin-left bg-ember transition-transform duration-500 ease-out"
              style={{ transform: `scaleX(${ratio})` }}
            />
          </div>
        </div>
        <p className="mt-2 text-xs text-muted">
          {c.patronus.toLocaleString("pt-BR")} patronos · {(c.ouro || 0).toLocaleString("pt-BR")} ouros · você continua {whereLabel(c.where)}
        </p>
        <button type="button" onClick={() => open("tower-shop")} className="mt-2 min-h-11 text-sm font-medium text-ember">
          Banca do mapa · matéria-prima
        </button>
        {energy < 12 ? (
          <button type="button" onClick={() => sleep(false)} className="mt-2 min-h-11 text-sm text-ember">
            Dormir no campo e fechar o dia
          </button>
        ) : null}
      </div>
      <div className={`relative ${map.ready && !map.instant ? "scene-in" : ""}`}>
        {map.ready ? (
          <img src={map.src} alt="Campo do andar 1: mata, montanha, caça, forja, guilda, taberna e mercado." className="block h-auto w-full" width={1008} height={1792} />
        ) : (
          <div className="flex min-h-[70dvh] items-center justify-center bg-bg px-6">
            <h1 className="text-center font-display text-5xl">Campo</h1>
          </div>
        )}
        {map.ready
          ? NODES.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => enter(n.id)}
                onPointerEnter={() => preloadScene(PLACE_ART[n.id])}
                onPointerDown={() => preloadScene(PLACE_ART[n.id])}
                style={{ left: `${n.x}%`, top: `${n.y}%` }}
                className="absolute flex min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 flex-col items-center active:scale-[0.96]"
              >
                <span className={`size-3 rounded-full ring-4 ${c.where === n.id ? "bg-fg ring-ember" : "bg-ember ring-bg/70"}`} />
                <span className="mt-1 rounded-full bg-bg/85 px-2 py-1 text-xs text-fg">
                  {n.label}
                  {c.where === n.id ? " · aqui" : ""}
                </span>
              </button>
            ))
          : null}
      </div>
    </div>
  );
}

const WILD: Record<WildId, { src: string; title: string; line: string; act: string; cost: number }> = {
  mina: {
    src: "/eden/mina.webp",
    title: "Montanha",
    line: "Pedra, cobre, ferro. Prata quando o veio deixa. Oricalco não mora aqui.",
    act: "Minerar",
    cost: 16,
  },
  mata: {
    src: "/eden/mata.webp",
    title: "Floresta",
    line: "Tronco, sombra, madeira. A mão cansa antes da mata acabar.",
    act: "Cortar",
    cost: 12,
  },
  caca: {
    src: "/eden/caca.webp",
    title: "Caça",
    line: "Veado, javali, o que anda no claro. Não é gado. Pode não ser só bicho.",
    act: "Caçar",
    cost: 18,
  },
};

export function WildView() {
  const wild = useEden((s) => s.wild);
  const c = useEden((s) => s.climber);
  const work = useEden((s) => s.workWild);
  const back = useEden((s) => s.back);
  const [swing, setSwing] = useState(false);
  const art = useSceneReady(wild ? WILD[wild].src : PLACE_ART.mata);
  if (!wild || !c) return null;
  const scene = WILD[wild];
  const max = c.maxEnergy || 100;
  const energy = Math.min(max, Math.max(0, c.energy));
  const tired = energy < scene.cost;
  const ratio = max <= 0 ? 0 : energy / max;
  function act() {
    if (tired) {
      work();
      return;
    }
    setSwing(true);
    window.setTimeout(() => setSwing(false), 420);
    work();
  }
  return (
    <div className="-mx-5 -mt-5">
      <div className={`relative min-h-[62dvh] bg-bg ${art.ready && !art.instant ? "scene-in" : ""}`}>
        {art.ready ? (
          <button type="button" onClick={act} className="block w-full text-left" aria-label={scene.act}>
            <img
              src={art.src}
              alt=""
              className={`block max-h-[78dvh] min-h-[62dvh] w-full object-cover object-center ${swing ? "dig" : ""}`}
            />
          </button>
        ) : (
          <div className="flex min-h-[62dvh] items-center justify-center px-6">
            <h1 className="text-center font-display text-5xl">{scene.title}</h1>
          </div>
        )}
        <button type="button" onClick={back} className="absolute top-14 left-4 z-10 min-h-11 rounded-full bg-bg/80 px-4 text-sm">
          Campo
        </button>
        <SaveMark className="absolute top-14 right-4 z-10 min-h-11 rounded-full bg-bg/80 px-4 text-sm font-medium text-ember" />
        {art.ready ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg/88 to-transparent px-5 pt-20 pb-5">
            <h1 className="font-display text-4xl">{scene.title}</h1>
            <p className="mt-1 max-w-sm text-sm text-pretty text-muted">{scene.line}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
              <div className="h-full origin-left bg-ember transition-transform duration-500" style={{ transform: `scaleX(${ratio})` }} />
            </div>
          </div>
        ) : null}
      </div>
      {art.ready ? (
        <div className="flex flex-col gap-3 px-5 py-4">
          <Satchel />
          <div className={tired ? "opacity-40" : ""}>
            <Primary onClick={act}>{tired ? "Sem fôlego para isso" : scene.act}</Primary>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function TavernView() {
  const c = useEden((s) => s.climber);
  const order = useEden((s) => s.orderTavern);
  const back = useEden((s) => s.back);
  const art = useSceneReady(PLACE_ART.taberna);
  if (!c) return null;
  return (
    <div className="-mx-5 -mt-5">
      <div className={`relative min-h-[42dvh] bg-bg ${art.ready && !art.instant ? "scene-in" : ""}`}>
        {art.ready ? (
          <img src={art.src} alt="" className="block w-full" />
        ) : (
          <div className="flex min-h-[42dvh] items-center justify-center px-6">
            <h1 className="text-center font-display text-5xl">Taberna</h1>
          </div>
        )}
        <button type="button" onClick={back} className="absolute top-14 left-4 z-10 min-h-11 rounded-full bg-bg/80 px-4 text-sm">
          Campo
        </button>
        <SaveMark className="absolute top-14 right-4 z-10 min-h-11 rounded-full bg-bg/80 px-4 text-sm font-medium text-ember" />
        {art.ready ? (
          <>
            <button
              type="button"
              onClick={() => order("drink")}
              style={{ left: "22%", top: "46%" }}
              className="absolute z-10 min-h-11 -translate-x-1/2 rounded-full bg-bg/85 px-3 py-2 text-sm"
            >
              Balcão · {DESCANSO_CURTO} ouros
            </button>
            <button
              type="button"
              onClick={() => order("meal")}
              style={{ left: "48%", top: "60%" }}
              className="absolute z-10 min-h-11 -translate-x-1/2 rounded-full bg-bg/85 px-3 py-2 text-sm"
            >
              Mesa · {REFEICAO} ouros
            </button>
            <button
              type="button"
              onClick={() => order("room")}
              style={{ left: "72%", top: "46%" }}
              className="absolute z-10 min-h-11 -translate-x-1/2 rounded-full bg-bg/85 px-3 py-2 text-sm"
            >
              Quarto · {QUARTO} ouros
            </button>
          </>
        ) : null}
      </div>
      {art.ready ? (
        <p className="px-5 py-4 text-sm text-muted">
          O balcão bebe, a mesa come, o quarto fecha a noite. Ainda {c.drinksLeft} goles e {c.mealsLeft} pratos hoje.
        </p>
      ) : null}
    </div>
  );
}

export function SceneBanner({ src, title, backLabel, ready = true }: { src: string; title: string; backLabel?: string; ready?: boolean }) {
  const back = useEden((s) => s.back);
  return (
    <div className="relative -mx-5 -mt-5 mb-4 min-h-[42dvh] bg-bg">
      {ready ? (
        <img src={src} alt="" className="block max-h-[42dvh] min-h-[42dvh] w-full object-cover" />
      ) : (
        <div className="flex min-h-[42dvh] items-center justify-center px-6">
          <h1 className="text-center font-display text-5xl">{title}</h1>
        </div>
      )}
      <button type="button" onClick={back} className="absolute top-14 left-4 z-10 min-h-11 rounded-full bg-bg/80 px-4 text-sm">
        {backLabel ?? "Campo"}
      </button>
      {ready ? <span className="absolute right-4 bottom-4 rounded-full bg-bg/80 px-3 py-1 font-display text-3xl">{title}</span> : null}
    </div>
  );
}

export function GuildRest({ scene }: { scene: SceneState }) {
  const c = useEden((s) => s.climber);
  const sit = useEden((s) => s.sitWith);
  const sleep = useEden((s) => s.sleepNight);
  if (!c) return null;
  const hunters = c.npcs.slice(0, 3);
  const skill = SKILLS[c.skillIds[0] ?? ""];
  return (
    <div className="flex flex-col gap-3">
      <SceneBanner src={scene.src} title="Guilda" ready={scene.ready} />
      {scene.ready ? (
        <>
          <p className="text-pretty text-sm text-muted">
            Sentar recupera o fôlego. Duas vezes no dia. O banco fecha a noite de graça.
            {skill ? ` Bênção: ${skill.name}.` : ""}
          </p>
          {hunters.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => sit(n.id)}
              className="flex min-h-14 flex-col items-start rounded-card border border-line bg-surface px-4 py-3 text-left active:scale-[0.98]"
            >
              <span className="text-fg">{n.name}</span>
              <span className="text-sm text-muted">
                {n.personality}, {n.mood}
                {(c.talked ?? []).includes(n.id) ? " · já sentou hoje" : " · sentar e recuperar fôlego"}
              </span>
            </button>
          ))}
          <Primary onClick={() => sleep(false)}>Dormir no banco</Primary>
        </>
      ) : null}
    </div>
  );
}
