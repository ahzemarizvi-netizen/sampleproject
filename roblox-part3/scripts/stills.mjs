// Render a set of preview stills with one bundle and tile them into a contact sheet.
// usage: node scripts/stills.mjs 1,4.5,7 [outDir]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BROWSER = process.env.REMOTION_BROWSER ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const times = (process.argv[2] ?? "1,5,8,12,15,18,22,26,29,33,37,41,45,47,50,53,56,59,61,64,67,71,74,77,80,83,86,88").split(",").map(Number);
const out = process.argv[3] ?? "out/stills";
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable: BROWSER, chromiumOptions: { gl: "angle" } });
const inputProps = { audio: false, subtitles: true, quality: "high" };
const composition = await selectComposition({ serveUrl, id: "OneRulePart3", inputProps, puppeteerInstance: browser });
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
