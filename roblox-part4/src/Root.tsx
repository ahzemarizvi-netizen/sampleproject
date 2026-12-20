import { Composition } from "remotion";
import { DURATION_S, FPS, HEIGHT, WIDTH } from "./lib/time";
import { Thumbnail } from "./components/Thumbnail";
import { OneRulePart4Video, type VideoProps } from "./Video";

export const Root: React.FC = () => (
  <>
    <Composition
      id="OneRulePart4"
      component={OneRulePart4Video}
      durationInFrames={DURATION_S * FPS}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ audio: true, subtitles: true, quality: "high" } satisfies VideoProps}
    />
    <Composition id="ThumbnailVertical" component={Thumbnail} durationInFrames={1} fps={FPS} width={1080} height={1920} defaultProps={{ width: 1080, height: 1920 }} />
    <Composition id="ThumbnailWide" component={Thumbnail} durationInFrames={1} fps={FPS} width={1280} height={720} defaultProps={{ width: 1280, height: 720 }} />
  </>
);
