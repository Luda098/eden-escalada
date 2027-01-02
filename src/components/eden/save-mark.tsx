import { useState } from "react";
import { useEden } from "@/eden/store";

export function SaveMark({ className }: { className?: string }) {
  const climber = useEden((s) => s.climber);
  const save = useEden((s) => s.saveNow);
  const [on, setOn] = useState(false);
  if (!climber) return null;
  return (
    <button
      type="button"
      onClick={() => {
        save();
        setOn(true);
        window.setTimeout(() => setOn(false), 1400);
      }}
      className={className ?? "min-h-11 shrink-0 text-sm font-medium text-ember"}
    >
      {on ? "Salvo" : "Salvar"}
    </button>
  );
}
