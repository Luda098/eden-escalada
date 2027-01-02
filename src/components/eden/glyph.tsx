import { GLYPHS } from "@/eden/glyphs";

/** Item and move art, drawn in the page so it does not depend on a file request. */
export function Glyph({ id, className = "" }: { id: string; className?: string }) {
  const raw = GLYPHS[id];
  if (!raw) return <span className={`inline-block rounded-2xl bg-surface-2 ${className}`} />;
  const svg = raw.replace("<svg ", '<svg width="100%" height="100%" ');
  return (
    <span
      className={`inline-block overflow-hidden rounded-2xl bg-bg ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
