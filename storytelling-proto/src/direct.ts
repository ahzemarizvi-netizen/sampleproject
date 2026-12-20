import { handheld, keys, vkeys } from "./animations/keys";
import { neutralFace, pose, type Pose, U } from "./Avatar";
import { clamp, cue, noise1, ramp, type V3 } from "./lib/time";

export type Shot = { pos: V3; look: V3; fov: number; roll: number };
export type WorldState = {
  cam: Shot;
  actors: Record<string, Pose>;
  duck: { pos: V3; rotY: number; scale: number; sx: number; sy: number; headPitch: number; headYaw: number; headRoll: number; beakOpen: number; eyeL: number; eyeR: number; zzz: number };
  spray: { origin: V3; k: number; dir: number };
  dim: number; shake: number;
};

const HEAD_Y = 2 * U + 2 * U + 0.02 + 0.625 * U; // head centre height
const IDS = ["milo", "grandpa", "mailman", "e1", "e2", "e3", "e4"];

/** sneaky tiptoe gait: high slow knee lifts, arms up front, a little bounce on the toes */
const tiptoe = (p: Pose, ph: number, amt = 1) => {
  const s = Math.sin(ph);
  p.legL = -0.55 * Math.max(0, s) * amt + 0.12 * Math.max(0, -s) * amt;
  p.legR = -0.55 * Math.max(0, -s) * amt + 0.12 * Math.max(0, s) * amt;
  p.armL = [-1.15 - 0.15 * s * amt, 0.08]; p.armR = [-1.15 + 0.15 * s * amt, 0.08];
  p.bob = 0.06 + 0.05 * Math.abs(Math.cos(ph)) * amt;
  p.lean = 0.12;
  p.face = { ...p.face, mouth: "flat", lid: 0.42, pupilX: 0.4, brow: 0.2, browTilt: 0.25 };
};
const walker = (x: number, z: number, t: number, seed: number, rotY = Math.PI / 2): Pose => {
  const p = pose({ pos: [x, 0, z], rotY });
  tiptoe(p, t * 4.2 + seed);
  p.headYaw = 0.15 * noise1(t * 0.6, seed);
  return p;
};
const shots = (t: number, list: [number, (lt: number) => Shot][]): Shot => {
  let i = 0;
  for (let k = 0; k < list.length; k++) if (t >= list[k][0]) i = k;
  return list[i][1](t - list[i][0]);
};
const around = (c: V3, yaw: number, dist: number, dy = 0): V3 => [c[0] + Math.sin(yaw) * dist, c[1] + dy, c[2] + Math.cos(yaw) * dist];

export const direct = (t: number): WorldState => {
  const C = {
    milo: cue("milo"), tip: cue("tiptoe"), mail: cue("mailman"), gp: cue("grandpa"), inhale: cue("inhale"), choo: cue("choo"),
    duck: cue("duck"), eye: cue("eye"), squeak: cue("squeak"), boom: cue("boom"),
  };
  const actors: Record<string, Pose> = Object.fromEntries(IDS.map((id) => [id, pose({ visible: false })]));
  const dScale = 1.9, DZ = -27;
  const breathe = 1 + 0.012 * Math.sin(t * 1.3);
  const sq = t - C.squeak;
  const duck = {
    pos: [0, 0, DZ] as V3, rotY: 0, scale: dScale,
    sx: keys(sq, [[0, 1], [0.08, 1.1], [0.25, 0.94], [0.45, 1.02], [0.6, 1]]),
    sy: breathe * keys(sq, [[0, 1], [0.08, 0.86], [0.25, 1.12], [0.45, 0.98], [0.6, 1]]),
    headPitch: 0.06 * Math.sin(t * 1.3) - 0.18 * ramp(t, C.squeak, C.squeak + 0.15),
    headYaw: 0, headRoll: 0.08 * ramp(t, C.eye, C.eye + 0.3),
    beakOpen: keys(sq, [[0, 0], [0.06, 1], [0.4, 0.8], [0.6, 0]]),
    eyeL: keys(t, [[C.eye, 0.1], [C.eye + 0.1, 1.25]]),
    eyeR: keys(t, [[C.squeak - 0.05, 0.1], [C.squeak + 0.05, 1.3]]),
    zzz: 1 - ramp(t, C.eye, C.eye + 0.2),
  };
  let spray = { origin: [0, 0, 0] as V3, k: 0, dir: 0 };
  let shake = 0;

  // ---- staging per shot
  if (t < C.milo) {
    // establishing + the sign: a few neighbours tiptoe along the far pavement (establishing shot only)
    if (t < cue("milo") - 1.38) {
    actors.e1 = walker(-1.2 + 0.8 * t, -3.1, t, 0);
    actors.e2 = walker(-2.8 + 0.8 * t, -3.3, t, 1.3);
    actors.e4 = walker(-4.4 + 0.8 * t, -3.0, t, 2.1);
    }
  } else if (t < C.tip) {
    // "I'm Milo." — he stops, turns to us and waves
    const m = pose({ pos: [-0.5, 0, 3.4], rotY: 0.22 });
    const w = t - C.milo;
    m.armR = [-2.75 + 0.1 * Math.sin(w * 18), 0.35 + 0.35 * Math.sin(w * 16)];
    m.armL = [0.05, 0.05];
    m.headRoll = 0.08 * Math.sin(w * 9); m.headYaw = -0.1;
    m.face = { ...neutralFace(), mouth: "grin", mouthOpen: 0.3, lid: 0.32, brow: 0.45, blush: 0.6 };
    actors.milo = m;
    actors.e1 = walker(-3.5 + 0.8 * t, -3.1, t, 0); actors.e3 = walker(-5.2 + 0.8 * t, -3.3, t, 0.7);
  } else if (t < C.mail) {
    // "Everybody tiptoes." — the whole street sneaks past
    const X = -1 + 0.85 * (t - C.tip);
    const line: [string, number, number][] = [["e1", 0, 3.25], ["e2", -1.4, 3.95], ["milo", -2.8, 3.3], ["e3", -4.2, 3.9], ["e4", -5.6, 3.35]];
    line.forEach(([id, dx, z], i) => { actors[id] = walker(X + dx, z, t, i * 1.7); });
  } else if (t < C.gp) {
    // "Even the mailman." — tiptoeing straight at the lens, letter held up
    const X = 1 + 0.7 * (t - C.mail);
    const m = walker(X, 3.6, t, 0.4);
    m.armR = [-0.55, 0.12]; m.armL = [-0.45, 0.1]; m.face = { ...m.face, lid: 0.5, pupilX: 0.6, mouth: "smirk", brow: 0.35 };
    actors.mailman = m;
    actors.e2 = walker(X - 2.0, 3.2, t, 2); actors.e1 = walker(X - 3.4, 3.9, t, 3);
  } else {
    // Grandpa: tiptoes, stops, the nose goes… ahh… ahh… CHOO!
    const g = pose({ pos: [3, 0, 3.6], rotY: 0.45 });
    const walkK = 1 - ramp(t, C.gp + 0.5, C.gp + 0.9);
    tiptoe(g, t * 4 + 1, walkK);
    g.lean = 0.12 * walkK;
    const inh = ramp(t, C.inhale, C.choo - 0.05), snap = ramp(t, C.choo, C.choo + 0.07), rel = ramp(t, C.choo + 0.25, C.choo + 0.8);
    const twitch = t > C.gp + 0.6 && t < C.choo ? 0.03 * Math.sin(t * 55) * (1 - inh * 0.5) : 0;
    g.headPitch = -0.42 * inh * (1 - snap) + 0.22 * snap * (1 - rel) + twitch;
    g.lean += -0.12 * inh * (1 - snap) + 0.18 * snap * (1 - rel);
    if (t > C.gp + 0.8) { g.armL = [-0.35 * inh - 0.5 * snap * (1 - rel), 0.25]; g.armR = [-0.35 * inh - 0.5 * snap * (1 - rel), 0.25]; g.legL = 0; g.legR = 0; g.bob = 0; }
    const sneezing = t >= C.inhale && t < C.choo + 0.3;
    g.face = {
      ...neutralFace(), blush: 0.5,
      eyeOpen: sneezing ? 0.8 : 1, squint: t > C.inhale + 0.45 && t < C.choo + 0.3,
      lid: t < C.inhale ? 0.45 : 0.6, brow: 0.3 + 0.5 * inh, browTilt: 0.5,
      mouth: t < C.inhale ? "o" : t < C.choo ? "o" : t < C.choo + 0.35 ? "open" : "flat",
      mouthOpen: t < C.inhale ? 0.1 : t < C.choo ? 0.3 + 0.7 * inh : 1,
    };
    actors.grandpa = g;
    const k = (t - C.choo) / 0.6;
    const hp: V3 = [3 + Math.sin(0.45) * 0.3, HEAD_Y - 0.08, 3.6 + Math.cos(0.45) * 0.3];
    spray = { origin: hp, k: clamp(k, 0, 1.0001), dir: 0.45 };
    shake = t > C.choo && t < C.choo + 0.35 ? 1 - (t - C.choo) / 0.35 : 0;
    // neighbours in the background
    const frozen = Math.min(t, C.choo);
    const X = 1.6 + 0.7 * (frozen - C.gp);
    actors.e1 = walker(X - 3.2, 2.6, frozen, 0.3); actors.e3 = walker(X - 4.6, 3.2, frozen, 1.1);
    if (t > C.choo) for (const id of ["e1", "e3"]) { actors[id].headYaw = 0.9 * ramp(t, C.choo + 0.05, C.choo + 0.25); actors[id].face = { ...actors[id].face, eyeOpen: 1.3, lid: 0, mouth: "o", mouthOpen: 0.4 }; }
    if (t >= C.squeak) {
      // everyone frozen mid-tiptoe, staring up at the duck
      const crowd: [string, V3][] = [["milo", [-0.4, 0, 4.4]], ["grandpa", [1.2, 0, 4.0]], ["e1", [-1.7, 0, 3.6]], ["e2", [0.5, 0, 2.9]], ["mailman", [2.3, 0, 3.1]], ["e3", [-2.8, 0, 2.8]], ["e4", [-1.0, 0, 2.4]]];
      crowd.forEach(([id, p], i) => {
        const a = pose({ pos: p, rotY: Math.PI + 0.15 * Math.sin(i * 2.3) });
        tiptoe(a, i * 1.9 + 0.8);
        const jump = keys(t, [[C.squeak, 0], [C.squeak + 0.12, 0.35], [C.squeak + 0.32, 0]]);
        a.bob += jump; a.headPitch = -0.38; a.armL = [-2.5, 0.35]; a.armR = [-2.5, 0.35];
        a.face = { ...a.face, eyeOpen: 1.3, lid: 0, mouth: "o", mouthOpen: 0.5 };
        actors[id] = a;
      });
    }
  }
  if (t >= C.boom) {
    // end: Milo stares into the lens. deadpan.
    const m = pose({ pos: [-0.4, 0, 4.4], rotY: 0.1 });
    m.armL = [0, 0.04]; m.armR = [0, 0.04];
    m.face = { ...neutralFace(), eyeOpen: 1.3, lid: 0.05, mouth: "flat", brow: 0.6, blush: 0.2, pupilY: 0.1 };
    actors.milo = m;
  }

  // ---- cameras: a new picture every 0.7–1.5 s, always moving
  const head = (id: string): V3 => { const p = actors[id]; return [p.pos[0], HEAD_Y + p.bob - 0.02, p.pos[2]]; };
  const duckHead: V3 = [0, 10.6 * dScale, DZ + 2.6 * dScale];
  const duckEyeL: V3 = [-1.45 * dScale, (10.6 + 0.75) * dScale, DZ + (2.6 + 2.75) * dScale];
  const off = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const cam = shots(t, [
    [0, (lt) => ({ pos: vkeys(lt, [[0, [5.6, 1.4, 10.5]], [1.3, [4.9, 1.6, 9.2]]]), look: [-0.6, 12.5, DZ], fov: 58, roll: 0.03 })],
    [cue("milo") - 1.38, (lt) => ({ pos: vkeys(lt, [[0, [-1.6, 1.2, 1.2]], [1.4, [-1.4, 1.05, 1.5]]]), look: vkeys(lt, [[0, [-2.6, 1.75, -4.0]], [0.35, [-2.5, 1.9, -4.0]], [1.0, duckHead]]), fov: 50, roll: 0 })],
    [C.milo, (lt) => ({ pos: around(head("milo"), 0.32, keys(lt, [[0, 2.5], [0.75, 2.2]]), 0.05), look: [head("milo")[0], head("milo")[1] - 0.12, head("milo")[2]], fov: 40, roll: -0.02 })],
    [C.tip, (lt) => { const X = -1 + 0.85 * lt; return { pos: [X + 3.7, 1.05, 7.6], look: [X - 2.4, 1.15, 3.6], fov: 48, roll: 0.02 }; }],
    [C.mail, (lt) => { const X = 1 + 0.7 * lt; return { pos: [X + keys(lt, [[0, 2.8], [1, 2.2]]), 0.95, 5.1], look: [X, 1.45, 3.6], fov: 42, roll: -0.03 }; }],
    [C.gp, (lt) => ({ pos: around(head("grandpa"), 0.75, keys(lt, [[0, 3.1], [1.3, 2.7]]), -0.15), look: [3, 1.55, 3.6], fov: 42, roll: 0 })],
    [C.inhale, (lt) => ({ pos: around(head("grandpa"), 0.55, keys(lt, [[0, 2.35], [1.05, 2.05]]), -0.02), look: [head("grandpa")[0], head("grandpa")[1] - 0.12, head("grandpa")[2]], fov: 38, roll: 0 })],
    [C.duck, (lt) => ({ pos: vkeys(lt, [[0, off(duckEyeL, [2.4, -0.9, 11.5])], [0.75, off(duckEyeL, [1.8, -0.6, 9.8])]]), look: off(duckEyeL, [1.1, -1.0, 0]), fov: 40, roll: 0.02 })],
    [C.squeak, (lt) => ({ pos: vkeys(lt, [[0, [1.0, 1.25, 10.2]], [0.75, [0.85, 1.3, 9.4]]]), look: [0, 13, DZ], fov: 60, roll: -0.02 })],
    [C.boom, () => ({ pos: around(head("milo"), 0.1, 1.95, 0.02), look: [head("milo")[0], head("milo")[1] - 0.1, head("milo")[2]], fov: 38, roll: 0 })],
  ]);
  const sqShake = t > C.squeak && t < C.squeak + 0.4 ? (1 - (t - C.squeak) / 0.4) * 0.6 : 0;
  const hh = handheld(t, 0.02 + 0.09 * (shake + sqShake), 4);
  cam.pos = [cam.pos[0] + hh[0], cam.pos[1] + hh[1], cam.pos[2] + hh[2]];
  cam.roll += 0.04 * (shake + sqShake) * Math.sin(t * 60);
  return { cam, actors, duck, spray, dim: ramp(t, C.boom, C.boom + 0.35), shake };
};
