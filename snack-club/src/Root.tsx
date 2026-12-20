import { Composition } from "remotion";
import { DURATION_S, FPS, HEIGHT, WIDTH } from "./lib/time";
import { Proto, type VideoProps } from "./Video";

export const Root: React.FC = () => (
  <Composition id="Proto" component={Proto} durationInFrames={Math.round(DURATION_S * FPS)} fps={FPS} width={WIDTH} height={HEIGHT}
    defaultProps={{ audio: true, subtitles: true, quality: "high" } satisfies VideoProps} />
);
