import { useEffect, useState } from "react";
import { ALCHEMY, CRUDE, HERBS, MATS, alchemyIngredients, armorSets, familyLabel, matById, piecesOfFamily, sellPrice, stockById, type Grade, type ShopModule, type StockPiece, type Weight } from "@/eden/stock";
import { OURO_POR_PATRONO, ouroNoAndar, reparoEquipamento, vendaEquipamento } from "@/eden/money";
import { ITEMS, STALL } from "@/eden/world";
import { useEden } from "@/eden/store";
import { Glyph } from "@/components/eden/glyph";
import { Ghost, H, Kicker, Note, P } from "@/components/eden/ui";

type ShopStep =
  | { at: "root" }
  | { at: "armadura" }
  | { at: "peso"; weight: Weight }
  | { at: "conjunto"; weight: Weight; set: string; grade: Grade }
  | { at: "arma" }
  | { at: "familia"; module: ShopModule; family: string };

export function GearShop() {
  const c = useEden((s) => s.climber);
  const buy = useEden((s) => s.buyStock);
  const [step, setStep] = useState<ShopStep>({ at: "root" });
  if (!c) return null;
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Mundo de fora · equipamento pronto</Kicker>
      <div className="flex items-end justify-between gap-3">
        <H size="md">Loja de ouro</H>
        {step.at !== "root" ? (
          <button type="button" onClick={() => setStep(backOf(step))} className="min-h-11 text-sm text-muted">
            Voltar
          </button>
        ) : null}
      </div>
      <div className="rounded-card border-2 border-brass bg-brass/10 px-4 py-4">
        <p className="text-xs tracking-widest text-muted uppercase">Esta banca só aceita</p>
        <p className="font-display text-5xl leading-none text-brass">OURO</p>
        <p className="mt-2 text-sm text-pretty text-fg">
          Conjuntos do F ao C. A qualidade muda com o conjunto, não com uma lista de peça ruim. Arma pronta não se vende dentro da Torre.
        </p>
      </div>
      <p className="text-sm text-muted tabular-nums">Na bolsa: {(c.ouro || 0).toLocaleString("pt-BR")} ouros.</p>
      {step.at === "root" ? <Root onPick={setStep} /> : null}
      {step.at === "armadura" ? <Weights onPick={setStep} /> : null}
      {step.at === "peso" ? <Sets weight={step.weight} onPick={setStep} /> : null}
      {step.at === "conjunto" ? <PieceList pieces={armorSets(step.weight).find((row) => row.set === step.set)?.pieces ?? []} owned={c.inventory} floor={c.floor} onBuy={buy} /> : null}
      {step.at === "arma" ? <Families module="arma" families={["longa", "furtiva", "distancia"]} onPick={setStep} /> : null}
      {step.at === "familia" ? <FamilyGoods module={step.module} family={step.family} owned={c.inventory} floor={c.floor} onBuy={buy} /> : null}
      {step.at === "root" ? <OwnedGear /> : null}
      <TrocaPatrono />
    </div>
  );
}

function backOf(step: ShopStep): ShopStep {
  if (step.at === "peso" || step.at === "arma") return { at: "root" };
  if (step.at === "conjunto") return { at: "peso", weight: step.weight };
  if (step.at === "familia") return step.module === "arma" ? { at: "arma" } : { at: "root" };
  return { at: "root" };
}

function Root({ onPick }: { onPick: (step: ShopStep) => void }) {
  const modules: { id: ShopModule; label: string; line: string; go: ShopStep }[] = [
    { id: "armadura", label: "Armaduras", line: "Leve, mediana, pesada. Cada uma abre os conjuntos.", go: { at: "armadura" } },
    { id: "arma", label: "Armas", line: "Longa, furtiva, à distância.", go: { at: "arma" } },
    { id: "utensilio", label: "Utensílios", line: "Cantil, pedra, kit. Do F ao C.", go: { at: "familia", module: "utensilio", family: "campo" } },
    { id: "acessorio", label: "Acessórios", line: "Físico ou mágico.", go: { at: "root" } },
  ];
  return (
    <div className="flex flex-col gap-3">
      {modules.map((row) =>
        row.id === "acessorio" ? (
          <div key={row.id} className="flex flex-col gap-2">
            <h2 className="font-display text-2xl">Acessórios</h2>
            <P muted>Físico ou mágico. O bônus está na peça.</P>
            <div className="grid grid-cols-2 gap-2">
              <Ghost onClick={() => onPick({ at: "familia", module: "acessorio", family: "fisico" })}>Físico</Ghost>
              <Ghost onClick={() => onPick({ at: "familia", module: "acessorio", family: "magico" })}>Mágico</Ghost>
            </div>
          </div>
        ) : (
          <button
            key={row.id}
            type="button"
            onClick={() => onPick(row.go)}
            className="flex min-h-20 flex-col items-start justify-center rounded-card border border-line bg-surface px-4 py-3 text-left active:scale-[0.98]"
          >
            <span className="font-display text-2xl text-fg">{row.label}</span>
            <span className="text-sm text-muted">{row.line}</span>
          </button>
        ),
      )}
    </div>
  );
}

function Weights({ onPick }: { onPick: (step: ShopStep) => void }) {
  const weights: Weight[] = ["leve", "media", "pesada"];
  return (
    <div className="flex flex-col gap-3">
      {weights.map((weight) => (
        <button
          key={weight}
          type="button"
          onClick={() => onPick({ at: "peso", weight })}
          className="min-h-16 rounded-card border border-line bg-surface px-4 text-left font-display text-2xl active:scale-[0.98]"
        >
          {familyLabel(weight)}
        </button>
      ))}
    </div>
  );
}

function Sets({ weight, onPick }: { weight: Weight; onPick: (step: ShopStep) => void }) {
  return (
    <div className="flex flex-col gap-3">
      {armorSets(weight).map((row) => (
        <button
          key={row.set}
          type="button"
          onClick={() => onPick({ at: "conjunto", weight, set: row.set, grade: row.grade })}
          className="flex min-h-16 items-center justify-between rounded-card border border-line bg-surface px-4 text-left active:scale-[0.98]"
        >
          <span className="font-display text-2xl">{row.set}</span>
          <span className="text-sm text-brass">Rank {row.grade}</span>
        </button>
      ))}
    </div>
  );
}

function Families({ module, families, onPick }: { module: ShopModule; families: string[]; onPick: (step: ShopStep) => void }) {
  return (
    <div className="flex flex-col gap-3">
      {families.map((family) => (
        <button
          key={family}
          type="button"
          onClick={() => onPick({ at: "familia", module, family })}
          className="min-h-16 rounded-card border border-line bg-surface px-4 text-left font-display text-2xl active:scale-[0.98]"
        >
          {familyLabel(family)}
        </button>
      ))}
    </div>
  );
}

function FamilyGoods({ module, family, owned, floor, onBuy }: { module: ShopModule; family: string; owned: Record<string, number>; floor: number; onBuy: (id: string) => void }) {
  const pieces = piecesOfFamily(module, family);
  const grades: Grade[] = ["F", "E", "D", "C"];
  return (
    <div className="flex flex-col gap-5">
      {grades.map((grade) => (
        <section key={grade} className="flex flex-col gap-3">
          <h2 className="font-display text-2xl">Rank {grade}</h2>
          <PieceList pieces={pieces.filter((piece) => piece.grade === grade)} owned={owned} floor={floor} onBuy={onBuy} />
        </section>
      ))}
    </div>
  );
}

function PieceList({ pieces, owned, floor, onBuy }: { pieces: StockPiece[]; owned: Record<string, number>; floor: number; onBuy: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-3">
      {pieces.map((piece) => {
        const has = (owned[piece.id] ?? 0) > 0;
        const price = ouroNoAndar(piece.price, floor);
        return (
          <button
            key={piece.id}
            type="button"
            disabled={has}
            onClick={() => onBuy(piece.id)}
            className="flex min-h-20 items-center gap-3 rounded-card border border-line bg-surface px-3 py-3 text-left active:scale-[0.98] disabled:opacity-50"
          >
            <Glyph id={piece.glyph} className="size-16 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-fg">{piece.name}</span>
              <span className="block text-xs tracking-widest text-brass uppercase">Rank {piece.grade}</span>
              <span className="block text-sm text-muted">
                {piece.atk ? `ataque ${piece.atk}` : ""}
                {piece.def ? `defesa ${piece.def}` : ""}
                {piece.agi ? ` · agilidade ${piece.agi > 0 ? "+" : ""}${piece.agi}` : ""}
                {piece.crit ? ` · crítico ${piece.crit}` : ""}
                {piece.attrKey && piece.attrBonus ? ` · ${piece.attrKey} +${piece.attrBonus}` : ""}
              </span>
              <span className="block text-sm text-pretty text-muted">{piece.blurb}</span>
            </span>
            <span className="shrink-0 text-right text-brass tabular-nums">{has ? "Na sacola" : `${price} ouros`}</span>
          </button>
        );
      })}
    </div>
  );
}

export function TrocaPatrono() {
  const c = useEden((s) => s.climber);
  const exchange = useEden((s) => s.exchangeGold);
  if (!c) return null;
  const purse = c.patronus;
  return (
    <section className="flex flex-col gap-3 border-t border-line pt-4">
      <h2 className="font-display text-2xl">Troca</h2>
      <P muted>1 patrono vira {OURO_POR_PATRONO} ouros. Qualquer quantidade. Ouro não volta a ser patrono.</P>
      <p className="text-sm text-muted tabular-nums">{purse.toLocaleString("pt-BR")} patronos na bolsa.</p>
      <div className="grid grid-cols-2 gap-2">
        <Ghost onClick={() => exchange("to-ouro", 1)}>1 patrono → {OURO_POR_PATRONO} ouros</Ghost>
        <Ghost onClick={() => exchange("to-ouro", purse)}>Todo o patrono</Ghost>
      </div>
    </section>
  );
}

function OwnedGear() {
  const c = useEden((s) => s.climber);
  const sell = useEden((s) => s.sellStock);
  const repair = useEden((s) => s.repairGear);
  if (!c) return null;
  const rows = Object.entries(c.inventory)
    .map(([id, n]) => ({ id, n, piece: stockById(id) }))
    .filter((row) => row.n > 0 && row.piece);
  if (rows.length === 0) return null;
  return (
    <section className="flex flex-col gap-3 border-t border-line pt-4">
      <h2 className="font-display text-2xl">Sua sacola</h2>
      <P muted>A loja recompra por 40% do preço de hoje. Reparo completo custa 10% e só faz sentido com o corpo machucado.</P>
      {rows.map((row) => {
        const piece = row.piece;
        if (!piece) return null;
        const buy = ouroNoAndar(piece.price, c.floor);
        return (
          <article key={row.id} className="flex flex-col gap-2 rounded-card border border-line bg-surface px-3 py-3">
            <span className="text-fg">{piece.name}</span>
            <div className="grid grid-cols-2 gap-2">
              <Ghost onClick={() => sell(row.id)}>Vender · {vendaEquipamento(buy)} ouros</Ghost>
              <Ghost onClick={() => repair(row.id)}>Reparar · {reparoEquipamento(buy)} ouros</Ghost>
            </div>
          </article>
        );
      })}
    </section>
  );
}

export function MaterialShop() {
  const c = useEden((s) => s.climber);
  const sync = useEden((s) => s.syncStall);
  const buy = useEden((s) => s.buyStall);
  const sell = useEden((s) => s.sellStall);
  useEffect(() => {
    sync();
  }, [sync]);
  if (!c) return null;
  const left = c.stallLeft ?? {};
  const offers = Object.entries(left)
    .map(([id, qty]) => ({ id, qty, row: matById(id) }))
    .filter((row) => row.row && row.qty > 0);
  const selling = MATS.filter((row) => (c.inventory[row.id] ?? 0) > 0);
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Mapa da Torre · dia {c.day || 1}</Kicker>
      <H size="md">Matéria-prima</H>
      <P muted>
        Compra e venda de matéria-prima, em ouro. Não compra arma. O balcão muda quando você dorme ou descansa no acampamento.
      </P>
      <p className="text-sm text-muted tabular-nums">{(c.ouro || 0).toLocaleString("pt-BR")} ouros</p>
      <h2 className="font-display text-2xl">Hoje</h2>
      {offers.length === 0 ? <P muted>O balcão está vazio até o próximo descanso.</P> : null}
      {offers.map((offer) => (
        <button
          key={offer.id}
          type="button"
          onClick={() => buy(offer.id)}
          className="flex min-h-16 items-center justify-between gap-3 rounded-card border border-ember/40 px-3 py-3 text-left"
        >
          <span>
            <span className="block text-fg">{offer.row?.name}</span>
            <span className="block text-sm text-muted">No balcão: {offer.qty}</span>
          </span>
          <span className="text-ember tabular-nums">{ouroNoAndar(offer.row?.patronus ?? 1, c.floor)} ouros</span>
        </button>
      ))}
      <h2 className="font-display text-2xl">Vender</h2>
      {selling.length === 0 ? <P muted>Nada de matéria-prima na sacola.</P> : null}
      {selling.map((row) => (
        <button
          key={row.id}
          type="button"
          onClick={() => sell(row.id)}
          className="flex min-h-16 items-center justify-between gap-3 rounded-card border border-line px-3 py-3 text-left"
        >
          <span>
            <span className="block text-fg">{row.name}</span>
            <span className="block text-sm text-muted">Na sacola: {c.inventory[row.id]}</span>
          </span>
          <span className="text-fg tabular-nums">{sellPrice(row.id)} ouros</span>
        </button>
      ))}
      <Note>Relíquia não entra nesta banca. Continua de mão em mão.</Note>
      <TrocaPatrono />
    </div>
  );
}

export function HerbShop() {
  const c = useEden((s) => s.climber);
  const buy = useEden((s) => s.buyHerb);
  const buyFlask = useEden((s) => s.buyAlchemy);
  const use = useEden((s) => s.useHerb);
  const drink = useEden((s) => s.useAlchemy);
  if (!c) return null;
  const heals = ALCHEMY.filter((row) => row.kind === "heal-hp" || row.kind === "heal-mana");
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Mundo de fora · ouro</Kicker>
      <H size="md">Herbalista</H>
      <P muted>
        Poção comum, poção forte e antídoto. Comprar guarda. A erva só tira o mal se ele estiver no corpo.
      </P>
      <p className="text-sm text-muted tabular-nums">{(c.ouro || 0).toLocaleString("pt-BR")} ouros</p>
      {heals.map((row) => {
        const n = c.inventory[row.id] ?? 0;
        return (
          <article key={row.id} className="flex flex-col gap-2 border-t border-line pt-4">
            <h2 className="font-display text-2xl">{row.name}</h2>
            <P muted>{row.blurb}</P>
            <p className="text-sm text-muted">Na sacola: {n}</p>
            <div className="grid grid-cols-2 gap-2">
              <Ghost onClick={() => buyFlask(row.id)}>{ouroNoAndar(row.gold, c.floor)} ouros</Ghost>
              <Ghost onClick={() => drink(row.id)}>{n > 0 ? "Beber" : "Sem frasco"}</Ghost>
            </div>
          </article>
        );
      })}
      {HERBS.map((row) => {
        const n = c.inventory[row.id] ?? 0;
        const on = (c.ailments ?? []).includes(row.mal);
        return (
          <article key={row.id} className="flex flex-col gap-2 border-t border-line pt-4">
            <h2 className="font-display text-2xl">{row.name}</h2>
            <P muted>{row.blurb}</P>
            <p className="text-sm text-muted">Na sacola: {n}{on ? " · este mal está no corpo" : ""}</p>
            <div className="grid grid-cols-2 gap-2">
              <Ghost onClick={() => buy(row.id)}>{ouroNoAndar(row.gold, c.floor)} ouros</Ghost>
              <Ghost onClick={() => use(row.id)}>{n > 0 ? "Usar" : "Sem erva"}</Ghost>
            </div>
          </article>
        );
      })}
      <TrocaPatrono />
    </div>
  );
}

export function AlchemyShop() {
  const c = useEden((s) => s.climber);
  const buy = useEden((s) => s.buyAlchemy);
  const buyCrude = useEden((s) => s.buyCrude);
  const use = useEden((s) => s.useAlchemy);
  if (!c) return null;
  const services = ALCHEMY.filter((row) => row.kind === "buff" || row.kind === "perm");
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Mundo de fora · ouro</Kicker>
      <H size="md">Alquimista</H>
      <P muted>
        Transmutação comum, 30 ouros mais ingrediente. Especial, 80 ouros mais ingrediente. Reagentes que a mata não dá ficam entre 20 e 60 ouros. O preço sobe 3% a cada andar concluído.
      </P>
      <p className="text-sm text-muted tabular-nums">{(c.ouro || 0).toLocaleString("pt-BR")} ouros</p>
      <h2 className="font-display text-2xl">Reagentes</h2>
      {CRUDE.map((row) => (
        <article key={row.id} className="flex flex-col gap-2 border-t border-line pt-4">
          <h2 className="font-display text-2xl">{row.name}</h2>
          <P muted>{row.blurb}</P>
          <p className="text-sm text-muted">Na sacola: {c.inventory[row.id] ?? 0}</p>
          <Ghost onClick={() => buyCrude(row.id)}>{ouroNoAndar(row.gold, c.floor)} ouros</Ghost>
        </article>
      ))}
      <h2 className="font-display text-2xl">Transmutação</h2>
      {services.map((row) => {
        const n = c.inventory[row.id] ?? 0;
        const parts = alchemyIngredients(row);
        const needs = parts.map((part) => `${part.count} ${ITEMS[part.id]?.name ?? matById(part.id)?.name ?? part.id}`).join(", ");
        return (
          <article key={row.id} className="flex flex-col gap-2 border-t border-line pt-4">
            <h2 className="font-display text-2xl">{row.name}</h2>
            <P muted>{row.blurb}</P>
            <p className="text-sm text-muted">Na sacola: {n}{needs ? ` · pede ${needs}` : ""}</p>
            <div className="grid grid-cols-2 gap-2">
              <Ghost onClick={() => buy(row.id)}>{ouroNoAndar(row.gold, c.floor)} ouros</Ghost>
              <Ghost onClick={() => use(row.id)}>{n > 0 ? "Usar" : "Sem frasco"}</Ghost>
            </div>
          </article>
        );
      })}
      <TrocaPatrono />
    </div>
  );
}

export function BusinessDesk() {
  const c = useEden((s) => s.climber);
  const sell = useEden((s) => s.sellGoods);
  const deliver = useEden((s) => s.deliverOrder);
  const open = useEden((s) => s.open);
  if (!c) return null;
  const order = c.commission;
  const day = c.day || 1;
  const goods = STALL.filter((row) => (c.inventory[row.id] ?? 0) > 0);
  const due = order ? order.dueDay - day : 0;
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Fora da Torre · ouro</Kicker>
      <H size="md">Negócios</H>
      <p className="text-sm text-muted tabular-nums">
        {(c.ouro || 0).toLocaleString("pt-BR")} ouros · {c.patronus.toLocaleString("pt-BR")} patronos
      </p>
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-2xl">Encomenda</h2>
        {order ? (
          <article className="flex flex-col gap-2 rounded-card border border-line bg-surface px-4 py-3">
            <p className="text-fg">{order.name}</p>
            <p className="text-sm text-muted">
              Prazo: dia {order.dueDay}
              {due < 0 ? " · vencida" : due === 0 ? " · vence hoje" : ` · faltam ${due} dia${due === 1 ? "" : "s"}`}
            </p>
            <div className="flex flex-wrap gap-2">
              {order.materials.map((part) => (
                <span key={part.id} className="rounded-full bg-bg px-3 py-1 text-sm text-muted">
                  {ITEMS[part.id]?.name ?? part.id}{" "}
                  <span className={(c.inventory[part.id] ?? 0) >= part.count ? "text-fg" : "text-ember"}>
                    {c.inventory[part.id] ?? 0}/{part.count}
                  </span>
                </span>
              ))}
            </div>
            <Ghost onClick={deliver}>Entregar</Ghost>
          </article>
        ) : c.floor >= 1 && c.run.rei ? (
          <Ghost
            onClick={() => {
              useEden.setState({ side: "torre", hubTab: "local" });
              open("forge");
            }}
          >
            Abrir nota na forja
          </Ghost>
        ) : (
          <P muted>A forja abre quando o andar vira habitat. Sem nota, não há prazo correndo.</P>
        )}
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-2xl">Matéria-prima</h2>
        <P muted>Vende o que está na sacola. O preço é o da tabela, em ouro.</P>
        {goods.length === 0 ? <P muted>Nada de matéria-prima para vender.</P> : null}
        {goods.map((row) => {
          const n = c.inventory[row.id] ?? 0;
          const unit = sellPrice(row.id) ?? row.patronus;
          return (
            <button
              key={row.id}
              type="button"
              onClick={() => sell(row.id)}
              className="flex min-h-16 items-center justify-between gap-3 rounded-card border border-line px-3 py-3 text-left"
            >
              <span>
                <span className="block text-fg">{ITEMS[row.id]?.name ?? row.id}</span>
                <span className="block text-sm text-muted">Na sacola: {n}</span>
              </span>
              <span className="text-fg tabular-nums">{unit * n} ouros</span>
            </button>
          );
        })}
      </section>
      <TrocaPatrono />
      <Note>Propriedade ainda não existe neste mundo. Quando existir, entra aqui.</Note>
    </div>
  );
}
