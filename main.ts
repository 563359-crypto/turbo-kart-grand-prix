// Turbo Kart Grand Prix — entrypoint (Node 22+, standard library only).
// Hands the game in the make.fun way: copies index.html into <output>/game/ and
// screenshots/ into <output>/screenshots/, then writes <output>/dossier.json with
// the vendored make.fun library (vendor/makefun-game.ts), as the kit starter does.
// With --serve it also serves the game over HTTP: / is the game, /healthz
// answers "ok". Without --serve it exits after writing the dossier, like the
// kit starter, so the grader's run completes inside its wall budget.
// Local dossier test: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { createServer } from "node:http";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, "index.html"), "utf8");

// ---- dossier hand-in (same caps as the kit starter) ----
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(join(out, "game"), { recursive: true });
  writeFileSync(join(out, "game", "index.html"), html);
  mkdirSync(join(out, "screenshots"), { recursive: true });
  if (existsSync(join(here, "screenshots"))) {
    cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
  }
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log(`dossier.json written to ${join(out, "dossier.json")}`);
} catch (err) {
  // Outside the grader /output may be unwritable; serving still works.
  // A DossierError means the entry itself would be refused: say so loudly.
  if (err instanceof DossierError) console.error(`dossier refused: ${err.message}`);
  else console.error(`dossier skipped: ${err instanceof Error ? err.message : String(err)}`);
}

// ---- HTTP server (only with --serve; the grader run must exit) ----
if (!process.argv.includes("--serve")) process.exit(0);
const server = createServer((req, res) => {
  const url = (req.url || "/").split("?")[0];
  if (url === "/healthz") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("ok");
    return;
  }
  if (url === "/" || url === "/index.html") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
    return;
  }
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("not found");
});

server.listen(0, "0.0.0.0", async () => {
  const addr = server.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;
  console.log(`Turbo Kart Grand Prix listening on http://localhost:${port}`);
  const envUrl = process.env.MAKEFUN_ENV_URL;
  if (envUrl) {
    try {
      await fetch(`${envUrl}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ port }),
      });
      const done = await fetch(`${envUrl}/done`);
      await done.text().catch(() => "");
      process.exit(0);
    } catch {
      // No grader attached; keep serving.
    }
  }
});
