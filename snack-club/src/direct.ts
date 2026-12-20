import { handheld, keys, vkeys } from "./animations/keys";
import { type Face, neutralFace, pose, type Pose, U } from "./Avatar";
import { clamp, noise1, ramp, TL, type V3 } from "./lib/time";

export type Shot = { pos: V3; look: V3; fov: number; roll: number };
export type Region = "ext" | "bath" | "hall";
export type WorldState = {
  region: Region; cam: Shot; actors: Record<string, Pose>;
  marquee: string; doorSign: string; bathDoor: number; clock: number; meeting: boolean;
  seats: [number, number][]; stars: { at: V3; k: number; rotY: number }; confetti: { at: V3; k: number };
  dim: number; shake: number;
};

export const BX = 100; // bathroom centre x
export const HX = 200; // hallway centre x
export const MQ: V3 = [-2.8, 0, -6.6]; // marquee board on the school lawn
export const MQ_ROT = 0.25;

const PI = Math.PI;
const HEAD_Y = 4 * U + 0.02 + 0.625 * U; // head centre height of a standing avatar
const IDS = ["milo", "janitor", "greg", "principal", "grandpa", "mailman", "e1", "e2", "e3", "e4"];

// ---- timeline helpers (phrase / word starts from the tightened voice track)
const words = TL.words as { w: string; start: number; end: number }[];
const phr = TL.phrases as { text: string; start: number; end: number }[];
const P = (i: number) => phr[i].start;
const PE = (i: number) => phr[i].end;
const Wd = (w: string, nth = 0) => {
  let k = 0;
  for (const x of words) if (x.w.toLowerCase().replace(/[^a-z']/g, "") === w) { if (k === nth) return x.start; k++; }
  throw new Error(`word ${w}#${nth} not in timeline`);
};
export const BOOM = PE(29) + 0.25;

// ---- small vector / pose helpers
const bp = (x: number, y: number, z: number): V3 => [BX + x, y, z];
const hp = (x: number, y: number, z: number): V3 => [HX + x, y, z];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const yawTo = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const around = (c: V3, yaw: number, dist: number, dy = 0): V3 => [c[0] + Math.sin(yaw) * dist, c[1] + dy, c[2] + Math.cos(yaw) * dist];
const head = (p: Pose): V3 => [p.pos[0], p.pos[1] + p.bob + HEAD_Y - 0.02, p.pos[2]];
const lin = (x: number) => x;

const F = (f: Partial<Face>): Face => ({ ...neutralFace(), ...f });
const DEAD = F({ lid: 0.52, mouth: "flat", blush: 0.2 });
const SHOCK = F({ eyeOpen: 1.3, lid: 0, mouth: "o", mouthOpen: 0.6, brow: 0.8 });
const PROUD = F({ squint: true, mouth: "grin", mouthOpen: 0.45, brow: 0.5, blush: 0.75 });
const SMUG = F({ lid: 0.42, mouth: "smirk", brow: 0.35, blush: 0.3 });
const CURIOUS = F({ eyeOpen: 1.2, lid: 0, mouth: "o", mouthOpen: 0.35, brow: 0.6, blush: 0.45 });
const chew = (t: number) => F({ lid: 0.3, mouth: "open", mouthOpen: 0.12 + 0.28 * Math.abs(Math.sin(t * 9)), blush: 0.45 });

const walk = (p: Pose, ph: number, amt = 1) => {
  const s = Math.sin(ph);
  p.legL = 0.6 * s * amt; p.legR = -0.6 * s * amt;
  p.armL = [-0.5 * s * amt, 0.06]; p.armR = [0.5 * s * amt, 0.06];
  p.bob = 0.045 * Math.abs(Math.cos(ph)) * amt;
};
const sit = (p: Pose, seat: number) => { p.pos = [p.pos[0], seat - 2 * U, p.pos[2]]; p.legL = -1.45; p.legR = -1.45; };
const eat = (p: Pose, t: number) => { const c = 0.5 - 0.5 * Math.cos(t * 5); p.armR = [-0.9 - 1.1 * c, -0.15 - 0.35 * c]; };
const clap = (p: Pose, t: number, ph = 0) => { const s = Math.sin(t * 17 + ph); p.armL = [-1.35, -0.22 + 0.2 * s]; p.armR = [-1.35, -0.22 + 0.2 * s]; };
const write = (p: Pose, t: number) => { p.propL = "clipboard"; p.propR = "pencil"; p.armL = [-1.0, -0.42]; p.armR = [-1.05 + 0.05 * Math.sin(t * 22), -0.5 + 0.06 * Math.sin(t * 13)]; };
const life = (p: Pose, t: number, seed: number) => { p.headYaw += 0.07 * noise1(t * 0.7, seed); p.headRoll += 0.03 * noise1(t * 0.5, seed + 3); p.bob += 0.008 * Math.sin(t * 2.2 + seed); };
const lookAt = (p: Pose, target: V3, k = 1) => { p.headYaw = clamp(wrap(yawTo(p.pos, target) - p.rotY), -1.1, 1.1) * k; };

const MSINK = bp(-3.45, 0, 0.2);
const JPOS = bp(2.45, 0, 2.75);
const SEAT: Record<string, [number, number, number]> = { milo: [-0.45, 0.8, PI / 2], e1: [0.4, 1.9, PI], e2: [1.2, 1.9, PI], e4: [0.8, -0.3, 0], greg: [2.05, 0.8, -PI / 2] };
const STAND = bp(-1.6, 0, 2.4); // where Milo takes the trophy / VP badge

export const direct = (t: number): WorldState => {
  const S: WorldState = {
    region: "ext", cam: { pos: [0, 2, 8], look: [0, 2, 0], fov: 45, roll: 0 },
    actors: Object.fromEntries(IDS.map((id) => [id, pose({ visible: false })])),
    marquee: t < P(23) ? "WELCOME|BACK!" : "HAPPY|TUESDAY!",
    doorSign: t < P(15) ? "BOYS" : t < P(28) ? "BUSINESS|MEETING|IN PROGRESS" : "SNACK CLUB|HQ",
    bathDoor: keys(t, [[7.55, 0], [8.05, 1], [11.9, 1], [11.95, 0], [21.82, 0], [22.15, 1], [22.85, 1], [22.92, 0], [P(22) + 0.02, 0], [P(22) + 0.16, 1.12], [P(22) + 0.4, 1], [P(25) - 0.05, 1], [P(25), 0]]),
    clock: keys(t, [[Wd("three"), 0.6], [P(2) + 0.05, 0.6 + PI * 2 * 5]], lin),
    meeting: t >= Wd("business", 1) - 0.01,
    seats: [], stars: { at: [0, -50, 0], k: 0, rotY: 0 }, confetti: { at: [0, -50, 0], k: 0 },
    dim: ramp(t, BOOM, BOOM + 0.35), shake: 0,
  };
  if (S.meeting) S.seats = Object.values(SEAT).map(([x, z]) => [BX + x, z]);
  const A = (id: string, p: Partial<Pose>) => (S.actors[id] = pose(p));
  const stroll = (id: string, a: V3, b: V3, t0: number, t1: number, rate = 8.5) => {
    const k = clamp((t - t0) / (t1 - t0));
    const p = A(id, { pos: [a[0] + (b[0] - a[0]) * k, 0, a[2] + (b[2] - a[2]) * k], rotY: yawTo(a, b) });
    if (k > 0 && k < 1) walk(p, (t - t0) * rate);
    return p;
  };
  const close = (p: Pose, yawOff: number, d0: number, d1: number, lt: number, dur = 1.2, dy = 0, fov = 38, roll = 0): Shot => {
    const h = head(p);
    return { pos: around(h, p.rotY + yawOff, keys(lt, [[0, d0], [dur, d1]]), dy), look: [h[0], h[1] - 0.1, h[2]], fov, roll };
  };
  const sinkMilo = () => {
    const m = A("milo", { pos: [...MSINK] as V3, rotY: PI / 2 });
    sit(m, 0.95); m.legL = m.legR = -1.15; m.propL = "chips"; m.armL = [-1.1, -0.35]; m.armR = [-0.35, -0.1];
    life(m, t, 2);
    return m;
  };
  const seated = (id: string) => {
    const [x, z, r] = SEAT[id];
    const p = A(id, { pos: bp(x, 0, z), rotY: r });
    sit(p, 0.4); life(p, t, id.length * 1.7);
    return p;
  };
  const meeting = () => {
    const m = seated("milo"); m.shades = 1; m.armR = [-1.25 + 0.18 * Math.sin(t * 3.1), -0.1]; m.face = SMUG;
    ["e1", "e2", "e4"].forEach((id, i) => { const k = seated(id); eat(k, t + i * 1.3); k.propL = i === 1 ? "chips" : null; k.armL = [-0.9, -0.35]; k.face = i === 0 ? chew(t + i) : F({ lid: 0.3, mouth: "smile", blush: 0.5 }); });
    const g = seated("greg"); write(g, t); g.headPitch = 0.28; g.face = F({ lid: 0.45, mouth: "flat", pupilY: 0.4 });
    return m;
  };
  const hallCrowd = (lean = 0.22) => {
    const m = A("milo", { pos: hp(-0.7, 0, 0.15), rotY: PI / 2 }); life(m, t, 4);
    const kids: [string, V3][] = [["e1", hp(-1.35, 0, 0.95)], ["e3", hp(-1.35, 0, -0.7)], ["e2", hp(-2.35, 0, 0.5)], ["e4", hp(-2.4, 0, -0.3)]];
    kids.forEach(([id, p], i) => {
      const k = A(id, { pos: p, rotY: yawTo(p, m.pos) }); k.lean = lean; k.armL = [-1.0, 0.12]; k.armR = [-1.0 + 0.25 * Math.sin(t * 7 + i), 0.12];
      k.face = { ...CURIOUS, pupilX: 0.2 * Math.sin(i) }; k.bob = 0.02 * Math.abs(Math.sin(t * 8 + i)); life(k, t, i);
    });
    return m;
  };

  const beats: [number, Region, (lt: number) => Shot][] = [
    // 0 "In this town," — the school, kids walking to class
    [0, "ext", (lt) => {
      stroll("e1", [-7, 0, -3.3], [2, 0, -3.3], -1, 6); stroll("e2", [-8.4, 0, -3.0], [0.6, 0, -3.0], -1, 6);
      stroll("e4", [5, 0, 3.2], [-2, 0, 3.2], -1, 6);
      return { pos: vkeys(lt, [[0, [0.8, 1.0, 9.6]], [0.85, [0.6, 1.35, 7.9]]]), look: [-0.6, 3.6, -13], fov: 56, roll: 0.03 };
    }],
    // 1 "everyone knows me as the guy…" — the whole street points at Milo
    [P(1), "ext", (lt) => {
      const X = -1.4 + 1.2 * lt;
      const m = stroll("milo", [-1.4, 0, 3.4], [6, 0, 3.4], P(1), P(1) + 6.17);
      m.face = F({ lid: 0.5, mouth: "flat", pupilX: -0.5, blush: 0.25 }); m.headYaw = -0.45;
      const pts: [string, V3][] = [["grandpa", [-0.4, 0, -3.3]], ["mailman", [0.9, 0, -3.5]], ["e3", [2.2, 0, -3.2]], ["e1", [-1.8, 0, -3.4]]];
      pts.forEach(([id, p], i) => {
        const a = A(id, { pos: p, rotY: yawTo(p, m.pos) }); a.armR = [-1.55, -0.1];
        a.face = F({ mouth: "grin", mouthOpen: 0.4, squint: i === 0, brow: 0.4, blush: 0.6 }); a.bob = 0.03 * Math.abs(Math.sin(t * 9 + i));
      });
      return { pos: [X + 1.7, 1.3, 8.2], look: [X + 0.4, 1.55, 0], fov: 50, roll: -0.02 };
    }],
    // "…the guy who" — grandpa laughs, mailman whispers
    [Wd("guy"), "ext", (lt) => {
      const g = A("grandpa", { pos: [0.6, 0, -3.3], rotY: 0.3 }); g.armR = [-1.55, -0.1];
      g.face = F({ squint: true, mouth: "open", mouthOpen: 0.6, brow: 0.5, blush: 0.7 }); g.bob = 0.03 * Math.abs(Math.sin(t * 10)); g.headRoll = 0.08 * Math.sin(t * 10);
      const mm = A("mailman", { pos: [1.55, 0, -3.5], rotY: -0.25 }); mm.armL = [-2.0, -0.45]; mm.headYaw = -0.5; mm.lean = 0.08;
      mm.face = F({ mouth: "smirk", lid: 0.35, brow: 0.4, pupilX: -0.6 });
      return { pos: vkeys(lt, [[0, [1.25, 1.55, 0.2]], [0.62, [1.15, 1.6, -0.15]]]), look: [1.05, 1.75, -3.4], fov: 50, roll: 0.02 };
    }],
    // "locked" — tugging the bathroom door
    [Wd("locked"), "bath", (lt) => {
      const m = A("milo", { pos: bp(2.6, 0, 3.25), rotY: 0 });
      const tug = Math.sin(lt * 17);
      m.armL = [-1.45, -0.12]; m.armR = [-1.45, -0.12]; m.lean = -0.14 + 0.07 * tug; m.legL = 0.15; m.legR = -0.25;
      m.headYaw = -0.4; m.face = { ...SHOCK, mouth: "open", mouthOpen: 0.5 };
      S.shake = 0.35;
      S.bathDoor = 0.025 * Math.abs(Math.sin(lt * 31));
      return { pos: vkeys(lt, [[0, bp(1.15, 1.85, -0.3)], [0.77, bp(1.4, 1.78, 0.35)]]), look: bp(2.7, 1.4, 3.9), fov: 50, roll: 0.03 };
    }],
    // "…in the school bathroom" — panic
    [Wd("school"), "bath", (lt) => {
      const m = A("milo", { pos: bp(2.55, 0, 3.2), rotY: PI - 0.25 });
      m.armL = [-2.7, 0.45]; m.armR = [-2.7, 0.45]; m.face = { ...SHOCK, mouth: "open", mouthOpen: 0.85, browTilt: 0.5 };
      m.bob = 0.02 * Math.sin(lt * 30); m.headRoll = 0.06 * Math.sin(lt * 14);
      return close(m, 0, 2.4, 2.0, lt, 0.8, 0.05, 40, -0.03);
    }],
    // "three hours" — the clock spins
    [Wd("three"), "bath", (lt) => ({ pos: vkeys(lt, [[0, bp(2.45, 2.6, 1.9)], [0.56, bp(2.56, 2.75, 2.4)]]), look: bp(2.6, 2.9, 3.98), fov: 44, roll: 0.04 })],
    // 2 "Totally normal."
    [P(2), "bath", (lt) => {
      const m = A("milo", { pos: bp(1.9, 0, 2.7), rotY: PI + 0.4 }); m.face = { ...DEAD, eyeOpen: 1.05 }; m.headRoll = 0.05; life(m, t, 1);
      return close(m, 0.05, 2.1, 1.8, lt, 0.9, 0.02, 36);
    }],
    // 3 "I just wanted a quiet snack." — on the sink with chips
    [P(3), "bath", (lt) => {
      const m = sinkMilo();
      const up = ramp(t, Wd("snack") - 0.05, Wd("snack") + 0.15);
      m.armL = [-1.1 - 0.5 * up, -0.35 + 0.55 * up]; m.armR = [-1.2 + 0.3 * up, -0.35];
      m.face = up > 0.5 ? PROUD : F({ lid: 0.3, mouth: "smile", brow: 0.2, blush: 0.5 });
      return { pos: vkeys(lt, [[0, bp(-0.6, 1.6, 1.9)], [1.4, bp(-0.9, 1.55, 1.6)]]), look: bp(-3.4, 1.75, 0.15), fov: keys(t, [[Wd("snack") - 0.05, 46], [Wd("snack") + 0.1, 36]]), roll: 0 };
    }],
    // 4 "Then the janitor walks in,"
    [P(4), "bath", (lt) => {
      const j = stroll("janitor", bp(2.6, 0, 4.35), bp(2.5, 0, 2.9), Wd("janitor") + 0.2, P(5) - 0.15);
      j.propR = "mop"; j.armR = [j.armR[0] * 0.3 - 0.45, 0.08]; j.face = F({ lid: 0.25, mouth: "flat", brow: 0.1 });
      return { pos: vkeys(lt, [[0, bp(0.3, 1.35, 0.55)], [1.6, bp(0.6, 1.45, 0.95)]]), look: bp(2.55, 1.45, 3.9), fov: 46, roll: -0.02 };
    }],
    // 5 "sees me eating chips on the sink," — over the janitor's shoulder
    [P(5), "bath", () => {
      const j = A("janitor", { pos: JPOS, rotY: yawTo(JPOS, MSINK) }); j.propR = "mop"; j.armR = [-0.35, 0.08]; j.face = F({ lid: 0, eyeOpen: 1.2, mouth: "flat" });
      const m = sinkMilo(); eat(m, t); m.face = chew(t);
      const mh = head(m);
      return { pos: around(head(j), j.rotY + PI + 0.4, 1.35, 0.18), look: [mh[0], mh[1] - 0.2, mh[2]], fov: 34, roll: 0 };
    }],
    // "chips" — munching close-up, eyes slide to the janitor
    [Wd("chips"), "bath", (lt) => {
      const m = sinkMilo(); eat(m, t); m.face = { ...chew(t), pupilX: keys(lt, [[0.2, 0], [0.5, 0.6]]) };
      return close(m, 0.45, 1.85, 1.65, lt, 0.85, 0, 38);
    }],
    // 6–7 "and says, nice setup." — slow nod, fist forward
    [P(6), "bath", (lt) => {
      const j = A("janitor", { pos: JPOS, rotY: yawTo(JPOS, MSINK) }); j.propR = "mop"; j.armR = [-0.35, 0.08];
      const n = Wd("nice"); const up = ramp(t, n - 0.1, n + 0.12);
      j.armL = [-1.55 * up, -0.15 * up]; j.headPitch = t > n ? 0.14 * Math.max(0, Math.sin((t - n) * 9)) : 0;
      const talk = t > n && t < PE(7) ? 0.15 + 0.35 * Math.abs(Math.sin(t * 15)) : 0;
      j.face = F({ lid: 0.38, mouth: talk ? "open" : "flat", mouthOpen: talk, brow: 0.15 + 0.3 * up });
      return close(j, -0.15, 2.0, 1.75, lt, 1.4, 0, 38, 0.02);
    }],
    // 8 "Honestly?"
    [P(8), "bath", (lt) => {
      const m = sinkMilo(); m.face = F({ lid: 0.28, mouth: "smirk", brow: 0.75, browTilt: 0.25, blush: 0.5 }); m.headRoll = 0.12;
      return close(m, 0.15, 1.75, 1.6, lt, 0.64, 0.02, 38, 0.06);
    }],
    // 9 "Best review I ever got." — five gold stars
    [P(9), "bath", (lt) => {
      const m = sinkMilo(); m.face = PROUD; m.armR = [-2.5 + 0.12 * Math.sin(t * 12), 0.3]; m.lean = -0.06; m.headRoll = -0.06;
      S.stars = { at: add(head(m), [0, 0.62, 0]), k: ramp(t, Wd("review"), Wd("review") + 0.6), rotY: m.rotY - 0.05 };
      const c = close(m, -0.05, 2.6, 2.25, lt, 1.5, 0.25, 42); c.look = add(c.look, [0, 0.32, 0]); return c;
    }],
    // 10 "Next day the whole school asks where I was," — hallway, kids rush in
    [P(10), "hall", (lt) => {
      const m = stroll("milo", hp(-4.5, 0, 0.15), hp(-0.7, 0, 0.15), P(10), P(10) + 1.4);
      m.face = F({ lid: 0.4, mouth: "flat" });
      const kids: [string, V3, V3, number][] = [["e1", hp(-7, 0, 1.4), hp(-1.35, 0, 0.95), 0.25], ["e3", hp(-7.6, 0, -1.2), hp(-1.35, 0, -0.7), 0.4], ["e2", hp(-8.2, 0, 0.9), hp(-2.35, 0, 0.5), 0.55], ["e4", hp(-8.6, 0, -0.8), hp(-2.4, 0, -0.3), 0.7]];
      kids.forEach(([id, a, b, d], i) => {
        const k = stroll(id, a, b, P(10) + d, P(10) + d + 1.25, 12);
        if (t >= P(10) + d + 1.25) { k.rotY = yawTo(k.pos, m.pos); k.lean = 0.2; k.armL = [-1.0, 0.12]; k.armR = [-1.0, 0.12]; }
        k.face = { ...CURIOUS, pupilX: 0.2 * Math.sin(i) };
      });
      return { pos: vkeys(lt, [[0, hp(4.6, 1.65, 0.35)], [1.3, hp(3.6, 1.6, 0.25)]]), look: hp(-1.4, 1.45, 0.1), fov: 46, roll: 0 };
    }],
    // "asks" — the crowd leans in
    [Wd("asks"), "hall", (lt) => {
      const m = hallCrowd(0.28); m.face = F({ lid: 0.4, mouth: "flat", pupilX: 0.4 * Math.sin(t * 3) });
      return { pos: vkeys(lt, [[0, hp(2.7, 1.8, 0.2)], [0.9, hp(2.25, 1.78, 0.18)]]), look: hp(-0.8, 1.7, 0.15), fov: 46, roll: 0.02 };
    }],
    // 11 "and I just said," — calm
    [P(11), "hall", (lt) => {
      const m = hallCrowd(); m.face = F({ lid: 0.45, mouth: "smirk", brow: 0.1, blush: 0.3 });
      return close(m, 0.05, 1.9, 1.7, lt, 1.0, 0, 38);
    }],
    // 12 "business meeting." — shades on, hero angle
    [P(12), "hall", (lt) => {
      const m = hallCrowd(0.3); m.shades = ramp(t, P(12), P(12) + 0.28); m.face = SMUG;
      m.armR = t < P(12) + 0.45 ? [-2.45, -0.35] : [0, 0.05];
      ["e1", "e2", "e3", "e4"].forEach((id) => { S.actors[id].face = { ...SHOCK, mouthOpen: 0.4 }; });
      const h = head(m);
      return { pos: around(h, m.rotY - 0.05, keys(lt, [[0, 1.95], [0.76, 1.7]]), -0.85), look: add(h, [0, 0.1, 0]), fov: 46, roll: -0.07 };
    }],
    // 13 "Nobody questioned it." — everyone nods
    [P(13), "hall", (lt) => {
      const row: [string, number, number][] = [["e1", -1.0, -1.15], ["e2", -1.0, 0], ["e4", -1.0, 1.15], ["e3", -2.2, 0.58]];
      row.forEach(([id, x, z], i) => {
        const a = A(id, { pos: hp(x, 0, z), rotY: PI / 2 }); life(a, t, i);
        a.headPitch = 0.25 * Math.max(0, Math.sin((t - P(13)) * 7.5 - i * 0.15)); a.face = F({ lid: 0.45, mouth: "flat", brow: 0.15 });
      });
      return { pos: vkeys(lt, [[0, hp(4.4, 1.75, 0)], [1.0, hp(4.0, 1.72, 0)]]), look: hp(-1.2, 1.75, 0), fov: 56, roll: 0 };
    }],
    // 14 "In this town,"
    [P(14), "ext", (lt) => {
      stroll("e3", [-6, 0, -3.3], [3, 0, -3.3], P(14) - 2, P(14) + 6);
      stroll("grandpa", [4, 0, 3.4], [-3, 0, 3.4], P(14) - 2, P(14) + 8);
      return { pos: vkeys(lt, [[0, [7, 7.5, 9]], [0.76, [6, 7, 7.6]]]), look: [0, 3.2, -13], fov: 52, roll: 0 };
    }],
    // 15 "that's a real thing." — the sign on the bathroom door
    [P(15), "hall", (lt) => {
      const k = A("e4", { pos: hp(5.05, 0, -1.3), rotY: -0.5 }); k.headYaw = keys(lt, [[0.3, -0.9], [0.6, 0]]); k.face = { ...CURIOUS, mouthOpen: 0.25 }; life(k, t, 5);
      return { pos: vkeys(lt, [[0, hp(4.0, 1.6, 0.75)], [1.14, hp(4.02, 1.62, 0.2)]]), look: hp(4.0, 1.62, -2.13), fov: 46, roll: 0 };
    }],
    // 16 "By Friday,"
    [P(16), "hall", (lt) => {
      ["e1", "e2", "e4"].forEach((id, i) => stroll(id, hp(-12.6 - 0.4 * i, 0, -0.9 + 0.9 * i), hp(4, 0, -0.9 + 0.9 * i), P(16) - 0.2, P(16) + 7.5));
      return { pos: vkeys(lt, [[0, hp(-6.4, 2.1, 0.25)], [0.78, hp(-7.2, 2.1, 0.15)]]), look: hp(-13.9, 2.6, 0), fov: 40, roll: 0.02 };
    }],
    // 17 "three kids started their own business meetings…" — they march in
    [P(17), "bath", (lt) => {
      const kids: [string, V3, number][] = [["e1", bp(1.7, 0, 2.3), 0.12], ["e2", bp(2.55, 0, 2.0), 0.42], ["e4", bp(3.3, 0, 2.6), 0.72]];
      kids.forEach(([id, to, d]) => { const k = stroll(id, bp(2.6, 0, 4.35), to, P(17) + d, P(17) + d + 0.7); k.face = F({ lid: 0.3, mouth: "grin", mouthOpen: 0.25, brow: 0.3, blush: 0.6 }); });
      return { pos: vkeys(lt, [[0, bp(-0.5, 1.5, 0.2)], [1.1, bp(-0.3, 1.45, 0.45)]]), look: bp(2.5, 1.3, 3.2), fov: 50, roll: 0 };
    }],
    // "…business meetings in the bathroom." — the first meeting
    [Wd("business", 1), "bath", (lt) => {
      meeting();
      return { pos: vkeys(lt, [[0, bp(-2.3, 3.05, 3.3)], [1.7, bp(-2.05, 2.9, 3.0)]]), look: bp(0.8, 0.6, 0.8), fov: 50, roll: 0 };
    }],
    // 18 "We had an agenda." — Milo presents the whiteboard
    [P(18), "bath", (lt) => {
      const cam = vkeys(lt, [[0, bp(2.2, 1.7, 3.0)], [1.0, bp(2.35, 1.68, 2.75)]]);
      const p = bp(3.4, 0, -0.9);
      const m = A("milo", { pos: p, rotY: yawTo(p, cam) }); m.shades = 1; m.armR = [-1.5, 0.6]; m.face = SMUG; life(m, t, 7);
      return { pos: cam, look: bp(3.85, 1.6, 0.35), fov: 50, roll: 0 };
    }],
    // 19 "We had snacks."
    [P(19), "bath", (lt) => {
      meeting();
      return { pos: vkeys(lt, [[0, bp(0.85, 3.0, 1.25)], [0.96, bp(0.85, 2.75, 1.2)]]), look: bp(0.8, 0.6, 0.78), fov: 46, roll: 0.03 };
    }],
    // 20 "We even had a guy named Greg…" — pan along the table
    [P(20), "bath", (lt) => {
      meeting();
      return { pos: bp(-0.9, 2.4, 2.9), look: vkeys(lt, [[0, bp(-0.45, 1.35, 0.8)], [1.23, bp(2.05, 1.35, 0.8)]]), fov: 48, roll: 0 };
    }],
    // "Greg who took minutes," — Greg, writing
    [Wd("greg"), "bath", (lt) => {
      meeting();
      return close(S.actors.greg, 0, 1.65, 1.45, lt, 1.0, 0.08, 36);
    }],
    // 21 "and I have no idea who invited Greg." — side-eye
    [P(21), "bath", (lt) => {
      const m = meeting(); m.shades = 0.45; m.armR = [0, 0.05]; m.face = F({ lid: 0.5, browTilt: -0.5, brow: -0.2, mouth: "flat", pupilX: 0.5 });
      return close(m, 0.3, 1.75, 1.55, lt, 1.2, 0.02, 38);
    }],
    // "invited" — record scratch: every head snaps to Greg
    [Wd("invited"), "bath", (lt) => {
      meeting(); const inv = Wd("invited");
      const g = S.actors.greg; g.headPitch = keys(t, [[inv + 0.25, 0.28], [inv + 0.6, -0.02]]); g.armR = [-1.05, -0.5];
      g.face = F({ lid: 0.45, mouth: "flat" });
      for (const id of ["e1", "e2", "e4"]) { const k = S.actors[id]; k.armR = [-0.9, -0.2]; lookAt(k, g.pos, ramp(t, inv, inv + 0.12)); k.face = F({ lid: 0.35, mouth: "flat", brow: -0.1 }); }
      return close(g, 0, 1.55, 1.35, lt, 0.78, 0.06, 36);
    }],
    // 22 "Then the principal found out…" — door bursts open
    [P(22), "bath", (lt) => {
      meeting(); const pr = Wd("principal");
      for (const id of ["milo", "e1", "e2", "e4", "greg"]) { const k = S.actors[id]; lookAt(k, bp(2.6, 0, 3.6), ramp(t, pr, pr + 0.15)); if (t > pr) k.face = { ...SHOCK, mouthOpen: 0.4 }; }
      const p = A("principal", { pos: bp(2.6, 0, 3.55), rotY: PI });
      const s = ramp(t, pr - 0.05, pr + 0.1);
      p.armL = [-0.5 * s, 1.0 * s]; p.armR = [-0.5 * s, 1.0 * s]; p.face = t < pr ? F({ eyeOpen: 1.1, mouth: "flat", lid: 0.1 }) : { ...SHOCK, mouth: "open", mouthOpen: 0.8 };
      S.shake = t > pr && t < pr + 0.3 ? 1 - (t - pr) / 0.3 : 0;
      return { pos: vkeys(lt, [[0, bp(1.1, 1.45, 1.0)], [1.25, bp(1.25, 1.5, 1.35)]]), look: bp(2.6, 1.7, 3.8), fov: 46, roll: 0 };
    }],
    // "…and gave me an award" — the principal raises a trophy
    [Wd("gave") - 0.2, "bath", (lt) => {
      const p = A("principal", { pos: bp(2.3, 0, 2.9), rotY: PI - 0.5 }); p.propR = "trophy"; p.armR = [-2.85, 0.1]; p.armL = [-0.3, 0.15];
      p.face = F({ mouth: "grin", mouthOpen: 0.35, brow: 0.5, blush: 0.6, lid: 0.2 }); life(p, t, 9);
      const c = close(p, 0.15, 2.5, 2.2, lt, 0.8, 0.2, 42); c.look = add(c.look, [0, 0.3, 0]); return c;
    }],
    // "award for leadership." — Milo lifts it, confetti, applause
    [Wd("award"), "bath", (lt) => {
      const aw = Wd("award");
      const m = A("milo", { pos: [...STAND] as V3, rotY: PI - 0.15 }); m.shades = 1; m.propR = "trophy"; m.armR = [-2.95, -0.05]; m.armL = [0.1, 0.3]; m.face = PROUD;
      m.bob = 0.05 * Math.max(0, Math.sin((t - aw) * 9)) * (1 - ramp(t, aw + 0.6, aw + 1));
      const crowd: [string, V3, number][] = [["e1", bp(-2.8, 0, 3.1), PI + 0.4], ["e2", bp(-0.4, 0, 3.2), PI - 0.4], ["e4", bp(-1.0, 0, 3.6), PI], ["principal", bp(0.4, 0, 3.3), PI - 0.6]];
      crowd.forEach(([id, p, r], i) => { const a = A(id, { pos: p, rotY: r }); clap(a, t, i); a.face = id === "principal" ? F({ mouth: "grin", mouthOpen: 0.3, brow: 0.4 }) : PROUD; a.bob = 0.03 * Math.abs(Math.sin(t * 9 + i)); });
      const g = A("greg", { pos: bp(-3.3, 0, 2.0), rotY: PI - 0.9 }); write(g, t); g.headPitch = 0.25; g.face = F({ lid: 0.45, mouth: "flat" });
      S.confetti = { at: m.pos, k: clamp((t - aw) / 1.6) };
      const h = head(m);
      return { pos: around(h, m.rotY, keys(lt, [[0, 2.9], [1.17, 2.5]]), -0.95), look: add(h, [0, 0.15, 0]), fov: 52, roll: 0.05 };
    }],
    // 23 "In this town,"
    [P(23), "ext", (lt) => {
      stroll("e2", [-8, 0, -3.3], [2, 0, -3.3], P(23) - 1, P(23) + 6);
      return { pos: vkeys(lt, [[0, [-7, 2.2, 6]], [0.76, [-6.2, 2.6, 5]]]), look: [-1.5, 3.0, -12], fov: 50, roll: -0.02 };
    }],
    // 24 "that's just Tuesday." — the marquee
    [P(24), "ext", (lt) => {
      const f: V3 = [Math.sin(MQ_ROT), 0, Math.cos(MQ_ROT)];
      const d = keys(lt, [[0, 6.3], [1.0, 5.3]]);
      return { pos: [MQ[0] + f[0] * d, 2.1, MQ[2] + f[2] * d], look: [MQ[0], 2.25, MQ[2]], fov: 56, roll: 0.02 };
    }],
    // 25 "Anyway," — whip back to the VP
    [P(25), "bath", (lt) => {
      const m = A("milo", { pos: [...STAND] as V3, rotY: PI - 0.15 }); m.shades = 1; m.badge = true; m.armL = [0.2, 0.5]; m.armR = [0.2, 0.5]; m.lean = -0.06; m.face = SMUG; life(m, t, 3);
      return close(m, keys(lt, [[0, 0.9], [0.25, 0.05]]), 2.4, 2.2, lt, 1.0, 0.05, 40);
    }],
    // "president" — the VP badge
    [Wd("president"), "bath", (lt) => {
      const m = A("milo", { pos: [...STAND] as V3, rotY: PI - 0.15 }); m.shades = 1; m.badge = true; m.armL = [0.2, 0.5]; m.armR = [0.2, 0.5]; m.lean = -0.06; m.face = SMUG;
      const th = m.rotY, lx = -U * 0.55, lz = U / 2;
      const badge: V3 = [m.pos[0] + lx * Math.cos(th) + lz * Math.sin(th), 2 * U + 2 * U * 0.8, m.pos[2] - lx * Math.sin(th) + lz * Math.cos(th)];
      return { pos: around(badge, th + 0.2, keys(lt, [[0, 1.05], [0.87, 0.85]]), 0.06), look: badge, fov: 40, roll: 0.04 };
    }],
    // "snack club," — applause
    [Wd("snack", 1), "bath", (lt) => {
      const m = A("milo", { pos: [...STAND] as V3, rotY: PI - 0.15 }); m.shades = 1; m.badge = true; m.armL = [0.2, 0.5]; m.armR = [-2.7, 0.35 + 0.3 * Math.sin(t * 14)]; m.face = PROUD;
      const crowd: [string, V3][] = [["e1", bp(-3.0, 0, 1.4)], ["e2", bp(-0.2, 0, 1.4)], ["e4", bp(0.3, 0, 2.9)], ["principal", bp(-3.2, 0, 2.9)]];
      crowd.forEach(([id, p], i) => { const a = A(id, { pos: p, rotY: yawTo(p, m.pos) }); clap(a, t, i); a.face = PROUD; a.bob = 0.03 * Math.abs(Math.sin(t * 9 + i)); });
      return { pos: vkeys(lt, [[0, bp(-1.0, 1.65, -1.6)], [0.53, bp(-1.1, 1.6, -1.2)]]), look: bp(-1.6, 1.45, 2.4), fov: 52, roll: 0 };
    }],
    // 27 "and yes," — slow nod
    [P(27), "bath", (lt) => {
      const m = A("milo", { pos: [...STAND] as V3, rotY: PI - 0.15 }); m.shades = 1; m.badge = true; m.armL = [0.2, 0.5]; m.armR = [0.2, 0.5]; m.face = SMUG;
      m.headPitch = 0.16 * Math.max(0, Math.sin((t - P(27)) * 8));
      return close(m, 0.1, 1.8, 1.6, lt, 0.65, 0.02, 38);
    }],
    // 28 "the bathroom is our headquarters." — a queue outside HQ, Greg on the door
    [P(28), "hall", (lt) => {
      ["e1", "e2", "e4"].forEach((id, i) => { const p = hp(3.0 - i * 0.95, 0, -1.3); const a = A(id, { pos: p, rotY: PI / 2 + 0.2 }); life(a, t, i); a.face = F({ lid: 0.3, mouth: "smile", blush: 0.5 }); if (i === 1) { a.propL = "chips"; a.armL = [-1.0, -0.3]; } });
      const g = A("greg", { pos: hp(5.45, 0, -1.25), rotY: -0.35 }); write(g, t); g.headPitch = 0.1; g.face = F({ lid: 0.45, mouth: "flat" });
      return { pos: vkeys(lt, [[0, hp(4.0, 1.6, -0.35)], [1.6, hp(4.3, 1.5, 1.0)]]), look: hp(4.0, 1.5, -2.13), fov: keys(lt, [[0, 46], [1.6, 54]]), roll: 0 };
    }],
    // 29 "Totally normal." — back on the sink. deadpan into the lens. boom.
    [P(29), "bath", (lt) => {
      const m = sinkMilo(); m.badge = true; m.face = F({ eyeOpen: 1.2, lid: 0.08, mouth: "flat", brow: 0.55, blush: 0.2, pupilY: 0.1 });
      S.shake = t > BOOM && t < BOOM + 0.3 ? (1 - (t - BOOM) / 0.3) * 0.8 : 0;
      return close(m, 0, 1.95, 1.65, lt, 1.0, 0.02, 38);
    }],
  ];

  let i = 0;
  for (let k = 0; k < beats.length; k++) if (t >= beats[k][0]) i = k;
  const [t0, region, fn] = beats[i];
  S.region = region;
  const cam = fn(t - t0);
  const hh = handheld(t, 0.018 + 0.08 * S.shake, 4);
  cam.pos = [cam.pos[0] + hh[0], cam.pos[1] + hh[1], cam.pos[2] + hh[2]];
  cam.roll += 0.035 * S.shake * Math.sin(t * 60);
  S.cam = cam;
  return S;
};
