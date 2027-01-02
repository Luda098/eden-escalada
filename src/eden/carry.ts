import { createServerFn } from "@tanstack/react-start";
import carried from "@/eden/carried-save.json";
import { absorbCarried, readCampaigns } from "@/eden/saves";

async function carriedFile(): Promise<string> {
  const { existsSync } = await import("node:fs");
  const { resolve } = await import("node:path");
  const candidates = [
    "/workspace/src/eden/carried-save.json",
    resolve(process.cwd(), "src/eden/carried-save.json"),
  ];
  return candidates.find((file) => existsSync(file)) ?? candidates[0];
}

const readCarried = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { readFileSync } = await import("node:fs");
    return { payload: readFileSync(await carriedFile(), "utf8") };
  } catch {
    return { payload: "" };
  }
});

const carrySave = createServerFn({ method: "POST" })
  .validator((data: { payload: string }) => {
    if (!data || typeof data.payload !== "string" || data.payload.length < 2 || data.payload.length > 500_000) {
      throw new Error("save inválido");
    }
    const parsed = JSON.parse(data.payload) as { slots?: unknown };
    if (!parsed || !Array.isArray(parsed.slots)) throw new Error("save inválido");
    return { payload: data.payload };
  })
  .handler(async ({ data }) => {
    try {
      const { writeFileSync } = await import("node:fs");
      writeFileSync(await carriedFile(), data.payload);
      return { ok: true as const };
    } catch {
      return { ok: false as const };
    }
  });

export async function pushCarried(): Promise<boolean> {
  try {
    const payload = JSON.stringify(readCampaigns());
    const res = await carrySave({ data: { payload } });
    return Boolean(res?.ok);
  } catch {
    return false;
  }
}

export async function pullCarried(): Promise<void> {
  let file: { slots?: unknown[] } | null = null;
  try {
    const res = await readCarried();
    if (res?.payload) file = JSON.parse(res.payload) as { slots?: unknown[] };
  } catch {
    file = null;
  }
  const bundled = carried as { slots?: unknown[] };
  if (!file?.slots?.length && Array.isArray(bundled.slots) && bundled.slots.length > 0) file = bundled;
  if (file) absorbCarried(file);
}
