// Render the composition to H.264/AAC MP4.
// usage: node scripts/render.mjs [--preview] [--frames=0-299] [--out=renders/x.mp4]
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, "").split("="); return [k, v ?? true]; }));
const preview = !!args.preview;
const BROWSER = process.env.REMOTION_BROWSER ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const out = args.out ?? (preview ? "renders/preview-540x960.mp4" : "renders/vyrnox-ep2-final-1080x1920.mp4");
const frameRange = args.frames ? args.frames.split("-").map(Number) : null;
fs.mkdirSync(path.dirname(out), { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const inputProps = { audio: true, subtitles: true, quality: preview ? "draft" : "high" };
const composition = await selectComposition({ serveUrl, id: "VyrnoxEp2", inputProps, browserExecutable: BROWSER, chromiumOptions: { gl: "angle" } });
const start = Date.now();
let last = -1;
await renderMedia({
  composition, serveUrl, inputProps, outputLocation: out,
  codec: "h264", audioCodec: "aac", audioBitrate: "192k", crf: preview ? 26 : 17, pixelFormat: "yuv420p",
  x264Preset: preview ? "veryfast" : "slow",
  imageFormat: "jpeg", jpegQuality: 94, scale: preview ? 0.5 : 1,
  concurrency: Number(args.concurrency ?? 4), frameRange, browserExecutable: BROWSER, chromiumOptions: { gl: "angle" },
  timeoutInMilliseconds: 120000,
  onProgress: ({ progress, renderedFrames }) => {
    const pct = Math.floor(progress * 100);
    if (pct !== last) { last = pct; const el = (Date.now() - start) / 1000; console.log(`${pct}% frames=${renderedFrames} elapsed=${el.toFixed(0)}s eta=${progress > 0 ? ((el / progress) - el).toFixed(0) : "?"}s`); }
  },
});
console.log("done", out, ((Date.now() - start) / 1000).toFixed(0) + "s");
