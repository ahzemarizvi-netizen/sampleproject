// Render the vertical (1080x1920) and wide (1280x720) thumbnails into renders/.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const BROWSER = process.env.REMOTION_BROWSER ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const [id, file] of [["ThumbnailVertical", "renders/thumbnail-1080x1920.png"], ["ThumbnailWide", "renders/thumbnail-1280x720.png"]]) {
  const composition = await selectComposition({ serveUrl, id, browserExecutable: BROWSER, chromiumOptions: { gl: "angle" } });
  await renderStill({ composition, serveUrl, output: file, browserExecutable: BROWSER, chromiumOptions: { gl: "angle" } });
  console.log("wrote", file);
}
