#!/usr/bin/env node
/**
 * npm run media:check
 *
 * Asks every recording's media host whether the file is there, and compares
 * the answer with `mediaMissing` in src/content/interviews.ts. Exits 1 when
 * they disagree: a file has gone missing (flag it) or come back (clear the
 * flag and re-bake). It needs the network, so it is not part of `npm test`.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const src = readFileSync(`${ROOT}src/content/interviews.ts`, "utf8");

// Each record runs from `slug:` to the next one; read its audio URL and flag.
const records = src
  .split(/\n\s*slug: /)
  .slice(1)
  .map((chunk) => ({
    slug: chunk.match(/^"([^"]+)"/)?.[1],
    audio: chunk.match(/\baudio: "([^"]+)"/)?.[1],
    flagged: /\bmediaMissing: true\b/.test(chunk),
  }))
  .filter((r) => r.slug && r.audio);

async function status(url) {
  for (const init of [{ method: "HEAD" }, { method: "GET", headers: { Range: "bytes=0-0" } }]) {
    try {
      const res = await fetch(url, { ...init, redirect: "follow" });
      if (res.status !== 405 && res.status !== 501) return res.status;
    } catch (e) {
      return `error: ${e.cause?.code ?? e.message}`;
    }
  }
  return "no answer";
}

let disagree = 0;
for (const r of records) {
  const code = await status(r.audio);
  const ok = code === 200 || code === 206;
  const note = ok && r.flagged ? "  file is back: clear mediaMissing" : !ok && !r.flagged ? "  file is missing: set mediaMissing" : "";
  if (note) disagree++;
  console.log(`${ok ? "ok  " : "miss"}  ${String(code).padEnd(4)} ${r.slug}${note}`);
}
console.log(`\n${records.length} recordings, ${disagree} disagree with interviews.ts`);
process.exit(disagree ? 1 : 0);
