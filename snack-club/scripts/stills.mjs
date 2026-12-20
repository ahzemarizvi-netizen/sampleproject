// Render a set of preview stills with one bundle and tile them into a contact sheet.
// usage: node scripts/stills.mjs 1,4.5,7 [outDir]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BROWSER = process.env.REMOTION_BROWSER ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const times = (process.argv[2] ?? "1,3.6,5.5,8,11,12.5,14,15.5,18,20.5,23.5,27,28.8,30.3,32.5,35,37.5,39.5,41.5,43,45,49,52,53.6,55,57.5,58.3,59.2").split(",").map(Number);
const out = process.argv[3] ?? "out/stills";
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable: BROWSER, chromiumOptions: { gl: "angle" } });
const inputProps = { audio: false, subtitles: process.env.SUBS !== "0", quality: "high" };
const composition = await selectComposition({ serveUrl, id: "Proto", inputProps, puppeteerInstance: browser });
const files = [];
for (const t of times) {
  const frame = Math.round(t * 30);
  const file = path.join(out, `t${String(t).padStart(5, "0")}.png`);
  const s = Date.now();
  await renderStill({ composition, serveUrl, frame, output: file, inputProps, puppeteerInstance: browser, chromiumOptions: { gl: "angle" }, scale: 1 });
  console.log(`t=${t}s frame=${frame} ${(Date.now() - s) / 1000}s`);
  files.push(file);
}
await browser.close({ silent: true });
// contact sheet: 6 per row at 1/4 size
const args = [];
files.forEach((f) => args.push("-i", f));
const n = files.length;
const cols = Math.min(6, n);
const rows = Math.ceil(n / cols);
const layout = Array.from({ length: n }, (_, i) => `${(i % cols) * 270}_${Math.floor(i / cols) * 480}`).join("|");
const filter = files.map((_, i) => `[${i}:v]scale=270:480,drawtext=text='${times[i]}s':x=8:y=8:fontsize=26:fontcolor=yellow:box=1:boxcolor=black[v${i}]`).join(";") + ";" + files.map((_, i) => `[v${i}]`).join("") + `xstack=inputs=${n}:layout=${layout}:fill=black[o]`;
if (n > 1) execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args, "-filter_complex", filter, "-map", "[o]", path.join(out, "sheet.png")]);
console.log("sheet:", path.join(out, "sheet.png"));
