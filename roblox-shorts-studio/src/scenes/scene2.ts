import { blinkAt, handheld, headYawTo, keys, path, vkeys } from "../animations/keys";
import { cue, ramp, type V3 } from "../lib/time";
import { ln } from "./lines";
import { shots, type World } from "./types";

/** SCENE 2 — THE RULES (10–24 s): walk in, door slams, floating message, push to the front door. */
export const scene2 = (t: number, w: World) => {
  const a = w.alex;
  const slam = 13.75;
  const walkIn = path(t, [[10.0, [0, 0, 9.6]], [11.7, [0, 0, 6.6]], [12.4, [0, 0.3, 5.6]], [13.3, [0, 0.3, 4.3]], [14.0, [0, 0, 2.6]]], 0.85);
  const wander = path(t, [[14.9, [0, 0, 2.6]], [16.6, [-1.5, 0, 1.3]]], 0.85);
  const p = t < 14.9 ? walkIn : wander;
  a.pos = p.pos;
  a.phase = p.phase;
  a.gait = p.speed * 0.5;
  const facingDoor = keys(t, [[16.6, Math.PI + 0.9], [17.4, 0.25]]);
  a.rotY = t < 14.9 ? Math.PI : t < 16.6 ? p.heading : facingDoor;
  // look back at the slammed door, then up at the message, then at the camera-ish
  if (t > slam && t < 14.9) a.headYaw = keys(t, [[slam, 0], [slam + 0.35, -1.2], [14.9, -0.6]]);
  if (t >= 14.9 && t < 16.6) a.headYaw = headYawTo(a.pos, a.rotY, [0, 2, 4]);
  a.headPitch = t > cue("s2_msg1") && t < cue("s2_msg2") ? -0.18 : 0;
  const joke = ln("2_3");
  // shrug + smirk on "I thought it was just some stupid joke"
  const shrug = ramp(t, joke.start + 0.2, joke.start + 0.6) * (1 - ramp(t, joke.end + 0.4, joke.end + 1.0));
  a.armL = [-0.5 * shrug, 0.55 * shrug];
  a.armR = [-0.5 * shrug, 0.55 * shrug];
  a.headRoll = 0.12 * shrug;
  a.face.mouth = t > joke.start ? "smirk" : t > slam && t < slam + 1.2 ? "o" : "neutral";
  a.face.mouthOpen = t > slam && t < slam + 1.2 ? 0.5 : 0;
  a.face.eyeOpen = t > slam && t < slam + 1.2 ? 1.25 : t > joke.start ? 0.85 : 1;
  a.face.browY = t > slam && t < slam + 1.2 ? 0.8 : t > joke.start ? 0.3 : 0;
  a.face.browAngle = t > joke.start ? -0.3 : 0;
  a.face.blink = blinkAt(t, 2);

  // the door opens by itself (creak), then slams after Alex is inside
  w.doorAngle = keys(t, [[10.25, 0], [11.6, 1.35], [slam - 0.12, 1.35], [slam, 0]], (x) => x * x * (3 - 2 * x));
  w.doorRattle = t > slam && t < slam + 0.35 ? Math.sin((t - slam) * 90) * (1 - (t - slam) / 0.35) * 3 : 0;
  w.lights.bulb = 1;
  w.lights.lamp = 0.9;
  w.screen.mode = "off";
  w.clockMinute = keys(t, [[16, 58], [19.5, 59]], (x) => (x > 0.5 ? 1 : 0));
  w.fog = 0.04;

  w.cam = shots(t, [
    [10, (_t, lt) => ({ pos: vkeys(lt, [[0, [1.6, 1.15, 12.8]], [3.3, [0.7, 1.75, 8.2]]]), look: vkeys(lt, [[0, [0, 1.6, 8]], [3.3, [0, 1.8, 3.8]]]), fov: 40, roll: 0 })],
    [13.3, (_t, lt) => ({ pos: vkeys(lt, [[0, [-1.9, 1.5, -1.4]], [3.4, [-1.3, 1.75, -0.4]]]), look: vkeys(lt, [[0, [0, 1.7, 3.6]], [3.4, [-0.2, 2.1, 3.0]]]), fov: 38, roll: 0 })],
    [cue("s2_doorPush") - 0.2, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.35, 1.7, -0.4]], [3.8, [0.05, 2.05, 2.55]]]), look: vkeys(lt, [[0, [0, 1.6, 4]], [3.8, [0, 2.45, 4]]]), fov: keys(lt, [[0, 40], [3.8, 34]]), roll: 0 })],
    [joke.start - 0.35, (_t, lt) => ({ pos: vkeys(lt, [[0, [-0.65, 1.95, 3.0]], [3.5, [-0.85, 2.0, 2.65]]]), look: [-1.5, 2.0, 1.3] as V3, fov: 34, roll: 0 })],
  ]);
  const h = handheld(t, 0.012, 4);
  w.cam.pos = [w.cam.pos[0] + h[0], w.cam.pos[1] + h[1], w.cam.pos[2] + h[2]];
};
