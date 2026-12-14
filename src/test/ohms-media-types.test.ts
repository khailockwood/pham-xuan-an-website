/**
 * Each baked viewer page names its media with a <source type>. A type the
 * browser doesn't recognise (the viewer once wrote "audio/m4a") makes video.js
 * refuse a file that plays fine: "No compatible source was found".
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const DIR = join(__dirname, "../../public/ohms-viewer");
const REGISTERED = new Set(["audio/mpeg", "audio/mp4", "audio/wav", "audio/ogg", "video/mp4", "video/webm"]);

describe("baked viewer media types", () => {
  it.each(readdirSync(DIR).filter((f) => f.endsWith(".html")))("%s uses a registered media type", (page) => {
    const html = readFileSync(join(DIR, page), "utf8");
    const types = [...html.matchAll(/<source\b[^>]*\btype="([^"]+)"/g)].map((m) => m[1]);
    expect(types.length).toBeGreaterThan(0);
    for (const type of types) expect(REGISTERED, type).toContain(type);
  });
});
