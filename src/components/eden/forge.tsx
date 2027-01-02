import { useState } from "react";
import { CATEGORIES, COMMISSION_DAYS, fociOf, piecesOf, quote, SLOT_LABEL } from "@/eden/craft";
import { Glyph } from "@/components/eden/glyph";
import { ITEMS } from "@/eden/world";
import { useEden } from "@/eden/store";
import { SceneBanner, useSceneReady, PLACE_ART } from "@/components/eden/field";
import { Ghost, P, Primary } from "@/components/eden/ui";

export function ForgeBench() {
  const c = useEden((s) => s.climber);
  const place = useEden((s) => s.placeOrder);
  const deliver = useEden((s) => s.deliverOrder);
  const error = useEden((s) => s.error);
  const [category, setCategory] = useState<string | null>(null);
  const [piece, setPiece] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [reforco, setReforco] = useState(false);
  const [acabamento, setAcabamento] = useState(false);
  const scene = useSceneReady(PLACE_ART.forja);
  if (!c) return null;
  const order = c.commission;
  const priced = piece && focus ? quote(piece, focus, { reforco, acabamento }) : null;
  const pieces = category ? piecesOf(category) : [];
  const foci = category ? fociOf(category) : [];

  return (
    <div className={`flex flex-col gap-4 ${scene.ready && !scene.instant ? "scene-in" : ""}`}>
      <SceneBanner src={scene.src} title="Forja" ready={scene.ready} />
      {scene.ready ? (
      <>
      {error ? <p className="text-sm text-ember">{error}</p> : null}
      {order ? (
        <article className="flex flex-col gap-3">
          <h1 className="font-display text-4xl">{order.name}</h1>
          <P muted>
            Anotado no dia {order.createdDay}. O ferreiro guarda a nota até o dia {order.dueDay}. Hoje é o dia {c.day || 1}.
            Se o material não chegar, ele apaga.
          </P>
          <div className="flex flex-wrap gap-2">
            {order.materials.map((part) => {
              const have = c.inventory[part.id] ?? 0;
              return (
                <span key={part.id} className="rounded-full bg-surface px-3 py-1 text-sm">
                  {ITEMS[part.id]?.name ?? part.id} {have}/{part.count}
                </span>
              );
            })}
          </div>
          <Primary onClick={deliver}>Entregar e concluir</Primary>
        </article>
      ) : (
        <>
          {!category ? (
            <>
              <h1 className="font-display text-4xl">O que vai para o banco</h1>
              <P muted>
                Você define a peça e a propriedade. O ferreiro anota os materiais e espera {COMMISSION_DAYS} dias.
                Patronus não forja isto. A loja vende o que não é minério.
              </P>
              {CATEGORIES.map((cat) => (
                <Ghost key={cat.id} onClick={() => setCategory(cat.id)}>
                  {cat.label}
                </Ghost>
              ))}
            </>
          ) : null}
          {category && !piece ? (
            <>
              <h1 className="font-display text-4xl">{CATEGORIES.find((cat) => cat.id === category)?.label}</h1>
              {pieces.map((row) => (
                <Ghost key={row.id} onClick={() => setPiece(row.id)}>
                  <span className="flex w-full items-center gap-3 text-left">
                    <Glyph id={row.id} className="size-12 shrink-0" />
                    <span>
                      {row.label} · {SLOT_LABEL[row.slot]}
                    </span>
                  </span>
                </Ghost>
              ))}
              <button type="button" className="min-h-11 text-left text-sm text-muted" onClick={() => setCategory(null)}>
                Outra família
              </button>
            </>
          ) : null}
          {piece && !focus ? (
            <>
              <h1 className="font-display text-4xl">Propriedade</h1>
              <P muted>Cada escolha puxa um material diferente. Armadura puxa defesa. O resto puxa o atributo.</P>
              {foci.map((row) => (
                <Ghost key={row.id} onClick={() => setFocus(row.id)}>
                  {row.label}
                </Ghost>
              ))}
              <button type="button" className="min-h-11 text-left text-sm text-muted" onClick={() => setPiece(null)}>
                Outra peça
              </button>
            </>
          ) : null}
          {priced ? (
            <>
              {piece ? <Glyph id={piece} className="size-20" /> : null}
              <h1 className="font-display text-4xl">{priced.name}</h1>
              <P muted>
                {priced.atk ? `Corte ${priced.atk}. ` : ""}
                {priced.def ? `Defesa ${priced.def}. ` : ""}
                {priced.attrKey ? `Inclina ${priced.attrKey} +${priced.attrBonus}. ` : ""}
                O ferreiro espera até o dia {(c.day || 1) + COMMISSION_DAYS}.
              </P>
              <div className="flex gap-2">
                <Ghost onClick={() => setReforco((v) => !v)}>{reforco ? "Reforço anotado" : "Pedir reforço"}</Ghost>
                <Ghost onClick={() => setAcabamento((v) => !v)}>{acabamento ? "Acabamento anotado" : "Pedir acabamento"}</Ghost>
              </div>
              <div className="flex flex-wrap gap-2">
                {priced.materials.map((part) => (
                  <span key={part.id} className="rounded-full bg-surface px-3 py-1 text-sm">
                    {ITEMS[part.id]?.name ?? part.id} ×{part.count}
                  </span>
                ))}
              </div>
              <Primary
                onClick={() => {
                  if (!piece || !focus) return;
                  place(piece, focus, { reforco, acabamento });
                }}
              >
                Deixar anotado
              </Primary>
              <button type="button" className="min-h-11 text-left text-sm text-muted" onClick={() => setFocus(null)}>
                Outra propriedade
              </button>
            </>
          ) : null}
        </>
      )}
      </>
      ) : null}
    </div>
  );
}
