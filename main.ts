// Turbo Kart Grand Prix — entrypoint.
// Serves the game (index.html) over HTTP. When run by the make.fun grader
// (MAKEFUN_ENV_URL set), registers its port and answers /healthz.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, "index.html"), "utf8");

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
      // Long-poll for the grader's done signal, then exit cleanly.
      const done = await fetch(`${envUrl}/done`);
      await done.text().catch(() => "");
      process.exit(0);
    } catch {
      // No grader attached; keep serving.
    }
  }
});
