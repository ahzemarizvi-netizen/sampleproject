import { continueRender, delayRender, staticFile } from "remotion";

let loaded = false;
/** Load the bundled Inter weights (SIL OFL) before the first frame is captured. */
export const loadFonts = () => {
  if (loaded) return;
  loaded = true;
  const handle = delayRender("fonts");
  const faces = [
    new FontFace("Inter", `url(${staticFile("fonts/Inter-SemiBold.otf")})`, { weight: "600" }),
    new FontFace("Inter", `url(${staticFile("fonts/Inter-ExtraBold.otf")})`, { weight: "800" }),
    new FontFace("Inter", `url(${staticFile("fonts/Inter-Black.otf")})`, { weight: "900" }),
  ];
  Promise.all(faces.map((f) => f.load().then((ff) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(ff))))
    .then(() => continueRender(handle))
    .catch((e) => { console.error(e); continueRender(handle); });
};
