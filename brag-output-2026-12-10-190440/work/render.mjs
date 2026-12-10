// Usage: node render.mjs stills t1,t2,...   |   node render.mjs video out.mp4
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import os from "node:os";
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const CHROME = path.join(os.homedir(), ".cache/puppeteer/chrome-headless-shell/win64-152.0.7977.75/chrome-headless-shell-win64/chrome-headless-shell.exe");
const FFMPEG = path.resolve(process.env.FFMPEG);
const FPS = 30, DUR = 20, PORT = 9333;
const [mode, arg] = process.argv.slice(2);

const chrome = spawn(CHROME, [`--remote-debugging-port=${PORT}`, "--allow-file-access-from-files", "--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none", `--user-data-dir=${path.join(here, ".chrome")}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (targets.length) break; } catch {} await sleep(200); }
const page = targets.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => (m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result))); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; };

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: 1.5, mobile: false });
await send("Page.navigate", { url: "file:///" + path.join(here, "index.html").replace(/\\/g, "/") });
for (let i = 0; i < 100; i++) { if ((await evaluate("document.readyState")) === "complete") break; await sleep(100); }
await evaluate("window.ready()");
const shot = async (t) => {
  await evaluate(`setTime(${t}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
  const { data } = await send("Page.captureScreenshot", { format: "png", optimizeForSpeed: false });
  return Buffer.from(data, "base64");
};

if (mode === "stills") {
  mkdirSync(path.join(here, "stills"), { recursive: true });
  for (const t of arg.split(",").map(Number)) writeFileSync(path.join(here, "stills", `t${t.toFixed(2)}.png`), await shot(t));
  console.log("stills done");
} else {
  const ff = spawn(FFMPEG, ["-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-r", String(FPS), arg], { stdio: ["pipe", "ignore", "inherit"] });
  const N = FPS * DUR;
  for (let f = 0; f < N; f++) {
    const buf = await shot(f / FPS);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (f % 60 === 0) console.log("frame", f);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  console.log("video done");
}
ws.close(); chrome.kill();
process.exit(0);
