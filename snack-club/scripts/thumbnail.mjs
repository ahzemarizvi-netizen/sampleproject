// Render the thumbnails into renders/. usage: node scripts/thumbnail.mjs [variant] [outPrefix]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const BROWSER = process.env.REMOTION_BROWSER ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const v = Number(process.argv[2] ?? -1);
const prefix = process.argv[3] ?? "renders/thumbnail";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const [id, size, w, h] of [["ThumbnailVertical", "1080x1920", 1080, 1920], ["ThumbnailWide", "1280x720", 1280, 720]]) {
  const inputProps = { width: w, height: h, v };
  const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable: BROWSER, chromiumOptions: { gl: "angle" } });
  const file = `${prefix}-${size}.png`;
  await renderStill({ composition, serveUrl, output: file, inputProps, browserExecutable: BROWSER, chromiumOptions: { gl: "angle" } });
  console.log("wrote", file);
}
