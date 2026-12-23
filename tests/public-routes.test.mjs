// Run after `npm run build`: node --test tests/public-routes.test.mjs
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import assert from "node:assert/strict";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("public pages work and editor routes and actions are unavailable", async () => {
  const socket = createServer();
  await new Promise((resolve, reject) => {
    socket.once("error", reject);
    socket.listen(0, "127.0.0.1", resolve);
  });
  const port = socket.address().port;
  await new Promise((resolve, reject) => socket.close((error) => error ? reject(error) : resolve()));

  const server = spawn(process.execPath, [
    path.join(root, "node_modules", "next", "dist", "bin", "next"),
    "start", "--port", String(port), "--hostname", "127.0.0.1",
  ], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("Server did not start")), 15000);
      let output = "";
      server.once("error", (error) => { clearTimeout(timeout); reject(error); });
      server.once("exit", (code) => { clearTimeout(timeout); reject(new Error(`Server exited: ${code}`)); });
      server.stdout.on("data", (chunk) => {
        output += chunk.toString();
        if (output.includes("Ready")) {
          clearTimeout(timeout);
          resolve();
        }
      });
    });
    const publicPaths = ["/", "/about", "/leadership", "/research", "/speaking", "/recognition", "/contact"];
    const removedPaths = ["/edit", "/login", "/edit2490", "/audit-neha-2490"];
    for (const [paths, expected] of [[publicPaths, 200], [removedPaths, 404]]) {
      for (const route of paths) {
        const response = await fetch(`http://127.0.0.1:${port}${route}`);
        assert.equal(response.status, expected, route);
        if (expected === 200) {
          const html = await response.text();
          assert.match(html, /Dr\. Neha/);
          assert.doesNotMatch(html, /The future of artificial intelligence must be intelligent/);
          assert.match(html, /aria-label="Footer navigation"/);
        }
      }
    }
    const manifest = JSON.parse(await readFile(path.join(root, ".next", "server", "server-reference-manifest.json"), "utf8"));
    const actions = Object.values(manifest.node);
    assert.ok(actions.some((action) => action.exportedName === "sendContactEnquiry"));
    assert.ok(actions.every((action) => action.filename !== "lib/portfolio/actions.ts"));
  } finally {
    server.kill();
  }
});
