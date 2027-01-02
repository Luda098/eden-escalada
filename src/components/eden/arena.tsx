import { ARENA_MOBS } from "@/eden/arena";
import { useEden } from "@/eden/store";
import { H, Kicker, Note, P } from "@/components/eden/ui";

export function ArenaPicker() {
  const start = useEden((s) => s.startArena);
  return (
    <div className="flex flex-col gap-5">
      <Kicker>Menu inicial · não entra na campanha</Kicker>
      <H size="md">Arena</H>
      <P muted>
        Escalador de teste. Rank F, nível 1, sem classe, sem equipamento, sem habilidade. O pior corpo que existe.
        Cada luta começa com vida e mana cheias. Vencer ou cair não dá experiência, ouro, patronus, ferimento, nem muda a campanha.
      </P>
      <Note>Só os mobs do combate em tempo real. O resto do mundo continua em turnos.</Note>
      {ARENA_MOBS.map((mob) => (
        <button
          key={mob.id}
          type="button"
          onClick={() => start(mob.id)}
          className="flex min-h-24 items-center gap-3 rounded-card border border-line bg-surface px-3 py-3 text-left active:scale-[0.98]"
        >
          <span className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-bg">
            <img src={mob.src} alt="" className="figure-cut h-full w-full object-cover object-top" />
          </span>
          <span className="min-w-0">
            <span className="block font-display text-2xl leading-none text-fg">{mob.name}</span>
            <span className="mt-1 block text-sm text-pretty text-muted">{mob.line}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
