import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { BANDS } from "@/eden/canon";
import { cn } from "@/lib/cn";

export function BandMeter({ floor }: { floor: number }) {
  const cursor = floor >= 100 ? 100 : floor + 1;
  return (
    <div className="grid grid-cols-9 gap-1" aria-hidden="true">
      {BANDS.map((b) => {
        const done = floor >= b.to;
        const active = cursor >= b.from && cursor <= b.to;
        return (
          <div
            key={b.id}
            className={cn("h-8 rounded-sm", active ? "bg-ember" : done ? "bg-fg" : "bg-line")}
          />
        );
      })}
    </div>
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="text-xs font-medium tracking-widest text-ember uppercase">{children}</p>;
}

export function H({ children, size = "lg" }: { children: ReactNode; size?: "lg" | "md" }) {
  return (
    <h1
      className={cn(
        "font-display text-balance text-fg",
        size === "lg" ? "text-4xl leading-tight" : "text-3xl leading-tight",
      )}
    >
      {children}
    </h1>
  );
}

export function P({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  return (
    <p className={cn("text-pretty leading-relaxed", muted ? "text-sm text-muted" : "text-base text-fg")}>
      {children}
    </p>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="border-l-2 border-line pl-3 text-sm text-pretty text-muted">{children}</p>;
}

export function clockLine(day: number, hour: number): string {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  const phase = h >= 6 && h < 18 ? "dia" : "noite";
  return `Dia ${day || 1} · ${String(h).padStart(2, "0")}h · ${phase}`;
}

export function MenuRow({
  index,
  label,
  hint,
  onClick,
  disabled,
}: {
  index: string;
  label: string;
  hint?: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex min-h-14 w-full items-center gap-3 border-b border-line py-3 text-left transition-colors duration-200 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember disabled:cursor-default disabled:opacity-40"
    >
      <span className="w-8 shrink-0 font-display text-muted tabular-nums">{index}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-base text-fg">{label}</span>
        {hint ? <span className="block truncate text-sm text-muted">{hint}</span> : null}
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
    </button>
  );
}

export function Primary({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex min-h-14 w-full items-center justify-between rounded-card bg-ember px-5 text-left font-medium text-ember-ink transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember disabled:cursor-default disabled:opacity-40"
    >
      <span>{children}</span>
      <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
    </button>
  );
}

export function Ghost({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 w-full items-center justify-center rounded-card border border-line bg-surface px-4 text-fg transition-colors duration-200 hover:border-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
    >
      {children}
    </button>
  );
}

export function ChoiceButton({
  label,
  hint,
  onClick,
}: {
  label: string;
  hint?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-16 w-full flex-col items-start gap-1 rounded-card border border-line bg-surface px-4 py-3 text-left transition-colors duration-200 hover:border-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
    >
      <span className="text-base text-fg">{label}</span>
      {hint ? <span className="text-sm text-pretty text-muted">{hint}</span> : null}
    </button>
  );
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const id = label.replace(/\s+/g, "-").toLowerCase();
  return (
    <label htmlFor={id} className="flex flex-col gap-2">
      <span className="text-sm text-muted">{label}</span>
      <input
        id={id}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-base text-fg placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
      />
    </label>
  );
}

export function SwitchRow({
  on,
  label,
  onClick,
}: {
  on: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className="flex min-h-14 w-full items-center justify-between gap-4 border-b border-line py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
    >
      <span className="text-pretty text-fg">{label}</span>
      <span
        className={cn(
          "w-14 shrink-0 rounded-full px-2 py-1 text-center text-sm",
          on ? "bg-ember text-ember-ink" : "bg-surface-2 text-muted",
        )}
      >
        {on ? "sim" : "não"}
      </span>
    </button>
  );
}

export function SystemPlate({ children }: { children: ReactNode }) {
  return (
    <blockquote className="rounded-card border border-line bg-bg px-4 py-4">
      <div className="mb-2 text-xs font-medium tracking-widest text-ember uppercase">Tela do sistema</div>
      <p className="text-sm text-pretty leading-relaxed text-fg">{children}</p>
    </blockquote>
  );
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="text-xs tracking-wide text-muted uppercase">{label}</div>
      <div className="truncate font-display text-2xl text-fg tabular-nums">{value}</div>
    </div>
  );
}
