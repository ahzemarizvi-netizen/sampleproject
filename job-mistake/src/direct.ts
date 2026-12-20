import { handheld, keys, vkeys } from "./animations/keys";
import { type Face, neutralFace, pose, type Pose, U } from "./Avatar";
import { clamp, easeOut, noise1, ramp, TL, type V3 } from "./lib/time";

export type Shot = { pos: V3; look: V3; fov: number; roll: number };
export type Region = "ext" | "store";
export type WorldState = {
  region: Region; cam: Shot; actors: Record<string, Pose>;
  doors: number; innerDoors: number; openSign: string; beltItems: boolean; stock: number; bags: boolean;
  chicken: { pos: V3; rotY: number; k: number; peck: number; look: number; blink: boolean };
  confetti: { at: V3; k: number }; dim: number; shake: number;
};

export const SX = 100; // store interior centre x
const PI = Math.PI;
const HEAD_Y = 4 * U + 0.02 + 0.625 * U;
const IDS = ["milo", "manager", "customer"];

type Line = { id: string; start: number; end: number };
type Word = { w: string; start: number; end: number; line: string };
const lines = TL.lines as Line[];
const words = TL.words as Word[];
const LS = (id: string) => lines.find((l) => l.id === id)!.start;
const LE = (id: string) => lines.find((l) => l.id === id)!.end;
const W = (w: string, line: string) => {
  const x = words.find((x) => x.line === line && x.w.replace(/[?!]/g, "") === w);
  if (!x) throw new Error(`word ${w} in ${line} not in timeline`);
  return x.start;
};
export const FREEZE = TL.freeze as [number, number];
export const LOOP_CUT = TL.duration - 0.28;
export const YES_AT = W("yes", "n9");
export const NO_AT = W("no", "n9");

const sp = (x: number, y: number, z: number): V3 => [SX + x, y, z];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const yawTo = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const around = (c: V3, yaw: number, dist: number, dy = 0): V3 => [c[0] + Math.sin(yaw) * dist, c[1] + dy, c[2] + Math.cos(yaw) * dist];
const head = (p: Pose): V3 => [p.pos[0], p.pos[1] + p.bob + HEAD_Y - 0.02, p.pos[2]];

const F = (f: Partial<Face>): Face => ({ ...neutralFace(), ...f });
const SHOCK = F({ eyeOpen: 1.3, lid: 0, mouth: "o", mouthOpen: 0.6, brow: 0.8 });
const PROUD = F({ squint: true, mouth: "grin", mouthOpen: 0.45, brow: 0.5, blush: 0.75 });
const ANGRY = F({ eyeOpen: 1.2, lid: 0, brow: -0.5, browTilt: -0.7, mouth: "open", mouthOpen: 0.8, blush: 0.9 });
/** mouth flaps while a line is spoken */
const talk = (t: number, id: string, base: Face, open: Face["mouth"] = "open"): Face => {
  const on = t >= LS(id) && t <= LE(id);
  return on ? { ...base, mouth: open, mouthOpen: 0.15 + 0.5 * Math.abs(Math.sin(t * 15)) } : base;
};

const walk = (p: Pose, ph: number, amt = 1) => {
  const s = Math.sin(ph);
  p.legL = 0.6 * s * amt; p.legR = -0.6 * s * amt;
  p.armL = [-0.5 * s * amt, 0.06]; p.armR = [0.5 * s * amt, 0.06];
  p.bob = 0.045 * Math.abs(Math.cos(ph)) * amt;
};
const run = (p: Pose, ph: number) => {
  const s = Math.sin(ph);
  p.legL = 0.95 * s; p.legR = -0.95 * s; p.armL = [-1.1 * s - 0.2, 0.1]; p.armR = [1.1 * s - 0.2, 0.1];
  p.bob = 0.09 * Math.abs(Math.cos(ph)); p.lean = 0.22;
};
const life = (p: Pose, t: number, seed: number) => { p.headYaw += 0.07 * noise1(t * 0.7, seed); p.headRoll += 0.03 * noise1(t * 0.5, seed + 3); p.bob += 0.008 * Math.sin(t * 2.2 + seed); };
const folded = (p: Pose) => { p.armL = [-0.95, -0.62]; p.armR = [-0.85, -0.6]; };

const MILO_EXT: V3 = [0, 0, -4.5];
const MILO_DESK = sp(-4.3, 0, -1.9);
const MAN_DESK = sp(-4.3, 0, -4.1);
const TILL = sp(-2.0, 0, 1.75);
const CUST_AT = sp(-1.7, 0, 3.55);
const CHICK = sp(-1.1, 0.96, 2.55);

export const direct = (t: number): WorldState => {
  const S: WorldState = {
    region: "ext", cam: { pos: [0, 2, 8], look: [0, 2, 0], fov: 45, roll: 0 },
    actors: Object.fromEntries(IDS.map((id) => [id, pose({ visible: false })])),
    doors: keys(t, [[W("supermarket", "n2") - 0.1, 0], [W("supermarket", "n2") + 0.4, 1], [LE("me6") + 0.9, 1], [LE("me6") + 1.4, 0], [W("say", "n10"), 0], [W("say", "n10") + 0.4, 0.6]]),
    innerDoors: keys(t, [[LS("n5") + 0.1, 0], [LS("n5") + 0.5, 1]]),
    openSign: t < LE("me6") ? "OPEN" : "CLOSED",
    beltItems: t >= LS("n4") && t < LS("m3"), stock: t >= W("stock", "m4") - 0.01 && t < LOOP_CUT ? 0 : 1, bags: t >= W("stock", "m4") - 0.01 && t < LOOP_CUT,
    chicken: { pos: CHICK, rotY: 0.5, k: 0, peck: 0, look: 0, blink: false },
    confetti: { at: [0, -50, 0], k: 0 }, dim: 0, shake: 0,
  };
  const A = (id: string, p: Partial<Pose>) => (S.actors[id] = pose(p));
  const close = (p: Pose, yawOff: number, d0: number, d1: number, lt: number, dur = 1.2, dy = 0, fov = 38, roll = 0): Shot => {
    const h = head(p);
    return { pos: around(h, p.rotY + yawOff, keys(lt, [[0, d0], [dur, d1]]), dy), look: [h[0], h[1] - 0.1, h[2]], fov, roll };
  };
  const work = t >= LS("n4") && t < LOOP_CUT;
  const milo = (p: Partial<Pose>) => { const m = A("milo", p); if (work) m.look = "miloWork"; return m; };

  const hook = (lt: number): Shot => {
    const m = milo({ pos: MILO_EXT, rotY: 0 }); m.armL = [0.2, 0.55]; m.armR = [0.2, 0.55]; m.lean = -0.04;
    m.face = F({ brow: -0.25, browTilt: -0.35, mouth: "smirk", lid: 0.2, blush: 0.35 }); life(m, t, 1);
    const k = easeOut(clamp(lt / 0.95));
    return { pos: [0, 3.2 - 1.35 * k, 14 - 15.9 * k], look: [0, 3.5 - 1.75 * k, -10 + 5.5 * k], fov: 55 - 13 * k, roll: 0.03 * (1 - k) };
  };

  const beats: [number, Region, (lt: number) => Shot][] = [
    // h1 "In this town… getting a job is harder…" — dramatic zoom onto Milo in front of the supermarket
    [0, "ext", hook],
    // "…than getting a girlfriend." 💀
    [W("harder", "h1"), "ext", (lt) => {
      const m = milo({ pos: MILO_EXT, rotY: 0 }); m.armL = [0.2, 0.55]; m.armR = [0.2, 0.55]; life(m, t, 1);
      const g = W("girlfriend", "h1");
      m.face = t < g ? F({ brow: -0.2, browTilt: -0.3, mouth: "flat", lid: 0.3 }) : F({ eyeOpen: 1.25, lid: 0.0, mouth: "flat", brow: 0.6, blush: 0.15, pupilY: 0.1 });
      if (t > g + 0.3) m.headRoll = 0.02 * Math.sin(t * 40) * (1 - ramp(t, g + 0.3, g + 0.8));
      const c = close(m, 0, 2.3, 1.9, lt, 1.0, 0.02, 40);
      c.fov = keys(t, [[g + 0.3, 40], [g + 0.38, 28]]); S.shake = t > g + 0.3 && t < g + 0.6 ? 0.6 : 0;
      return c;
    }],
    // n2 "So I applied for a job…" — walking up to the doors
    [LS("n2"), "ext", (lt) => {
      const z = -1.6 - 1.9 * lt;
      const m = milo({ pos: [0, 0, z], rotY: PI }); walk(m, lt * 8.5); m.face = F({ mouth: "smile", lid: 0.2, brow: 0.3 });
      return { pos: [1.7, 1.9, z + 3.4], look: [0, 2.9, -12], fov: 50, roll: 0 };
    }],
    // "…at the local supermarket." — wide, doors slide open (ding-dong)
    [W("local", "n2"), "ext", (lt) => {
      const z = -1.6 - 1.9 * (t - LS("n2"));
      const m = milo({ pos: [0, 0, Math.max(z, -7.4)], rotY: PI }); walk(m, (t - LS("n2")) * 8.5);
      return { pos: vkeys(lt, [[0, [5.0, 1.5, 3.5]], [0.95, [4.4, 1.6, 2.6]]]), look: [0, 2.5, -9], fov: 52, roll: -0.02 };
    }],
    // n3 "The manager said," — over Milo's shoulder at the manager's desk
    [LS("n3"), "store", () => {
      const m = milo({ pos: MILO_DESK, rotY: PI }); life(m, t, 2);
      const g = A("manager", { pos: MAN_DESK, rotY: 0 }); folded(g); g.face = F({ lid: 0.45, browTilt: -0.4, mouth: "flat" }); life(g, t, 3);
      return { pos: sp(-3.55, 2.05, -0.9), look: sp(-4.3, 1.75, -4.1), fov: 40, roll: 0 };
    }],
    // m1 "Congratulations! You're hired!"
    [LS("m1"), "store", (lt) => {
      const g = A("manager", { pos: MAN_DESK, rotY: 0 });
      const up = ramp(t, LS("m1"), LS("m1") + 0.15);
      g.armL = [-2.7 * up, 0.5 * up]; g.armR = [-2.7 * up, 0.5 * up]; g.face = talk(t, "m1", PROUD, "grin");
      g.bob = 0.05 * Math.max(0, Math.sin((t - LS("m1")) * 8));
      S.confetti = { at: MAN_DESK, k: clamp((t - LS("m1")) / 1.8) };
      return close(g, 0.3, 2.4, 2.1, lt, 1.2, 0.1, 42);
    }],
    // "hired!" — Milo celebrates
    [W("hired", "m1"), "store", (lt) => {
      const m = milo({ pos: MILO_DESK, rotY: PI }); const k = t - W("hired", "m1");
      m.armL = [-2.85, 0.35]; m.armR = [-2.85, 0.35]; m.bob = 0.22 * Math.max(0, Math.sin(k * 7)); m.legL = m.legR = -0.25 * Math.max(0, Math.sin(k * 7)); m.face = PROUD;
      S.confetti = { at: MILO_DESK, k: clamp(k / 1.6) };
      return close(m, 0, 2.6, 2.3, lt, 0.5, 0.15, 44);
    }],
    // me1 "What's the salary?"
    [LS("me1"), "store", (lt) => {
      const m = milo({ pos: MILO_DESK, rotY: PI }); m.armL = [-1.1, -0.45]; m.armR = [-1.1, -0.45]; m.headRoll = 0.1;
      m.face = talk(t, "me1", F({ eyeOpen: 1.25, lid: 0, brow: 0.8, mouth: "smile", blush: 0.6 }), "smile");
      return close(m, 0.15, 1.85, 1.65, lt, 0.85, 0.02, 38);
    }],
    // m2 "Experience."
    [LS("m2"), "store", (lt) => {
      const g = A("manager", { pos: MAN_DESK, rotY: 0 }); folded(g); g.face = talk(t, "m2", F({ lid: 0.5, mouth: "flat", brow: 0.1 }), "flat"); life(g, t, 3);
      if (t < LE("m2")) g.face = { ...g.face, mouth: "o", mouthOpen: 0.15 + 0.3 * Math.abs(Math.sin(t * 12)) };
      return close(g, -0.1, 1.95, 1.7, lt, 0.85, 0.02, 38);
    }],
    // BOOM — crash zoom into Milo's face
    [LE("m2") + 0.03, "store", (lt) => {
      const m = milo({ pos: MILO_DESK, rotY: PI }); m.face = { ...SHOCK, mouth: "flat", mouthOpen: 0, pupilY: 0 };
      S.shake = lt < 0.35 ? 0.8 * (1 - lt / 0.35) : 0;
      return close(m, 0, 2.6, 1.05, lt, 0.22, 0.02, 38);
    }],
    // me2 "Bro, I can't pay my bills…"
    [LS("me2"), "store", (lt) => {
      const m = milo({ pos: MILO_DESK, rotY: PI }); const sh = Math.sin(t * 18);
      m.armL = [-1.25 + 0.15 * sh, 1.05]; m.armR = [-1.25 - 0.15 * sh, 1.05]; m.lean = 0.08;
      m.face = talk(t, "me2", F({ eyeOpen: 1.2, lid: 0, brow: 0.5, browTilt: 0.6, blush: 0.7 }));
      S.shake = 0.25;
      return close(m, -0.25, 1.95, 1.8, lt, 0.9, 0.02, 40, -0.07);
    }],
    // "…with experience!" — the manager shrugs
    [W("with", "me2"), "store", (lt) => {
      const g = A("manager", { pos: MAN_DESK, rotY: 0 }); g.armL = [-0.45, 0.75]; g.armR = [-0.45, 0.75]; g.headRoll = 0.18;
      g.face = F({ lid: 0.5, mouth: "flat", brow: 0.45 }); life(g, t, 3);
      return close(g, 0.2, 2.1, 1.95, lt, 0.7, 0.02, 40);
    }],
    // n4 "So I started working…" — scanning at the till, beep beep beep
    [LS("n4"), "store", (lt) => {
      const m = milo({ pos: TILL, rotY: 0 }); m.propR = "chips"; m.armR = [-1.25, -0.25 + 0.45 * Math.sin(t * 6)]; m.armL = [-0.9, -0.2];
      m.face = F({ lid: 0.55, mouth: "flat", blush: 0.2 }); m.headPitch = 0.15; life(m, t, 4);
      return { pos: vkeys(lt, [[0, sp(-1.1, 1.6, 4.7)], [1.05, sp(-1.35, 1.55, 4.3)]]), look: sp(-2.0, 1.45, 1.9), fov: 44, roll: 0 };
    }],
    // n5 "…and my first customer walked in." — the doors slide, a customer walks to the till
    [LS("n5"), "store", () => {
      const m = milo({ pos: TILL, rotY: 0 }); m.face = F({ lid: 0.3, mouth: "smile" }); life(m, t, 4); m.visible = false;
      const k = clamp((t - LS("n5") - 0.35) / 1.5);
      const from = sp(1.5, 0, 6.5); const pos: V3 = [from[0] + (CUST_AT[0] - from[0]) * k, 0, from[2] + (CUST_AT[2] - from[2]) * k];
      const c = A("customer", { pos, rotY: yawTo(from, CUST_AT) }); if (k > 0 && k < 1) walk(c, (t - LS("n5")) * 8); c.face = F({ mouth: "smile", blush: 0.5 });
      return { pos: sp(-0.4, 1.75, 1.0), look: sp(1.0, 1.3, 5.6), fov: 46, roll: 0 };
    }],
    // c1 "Excuse me, where are the eggs?"
    [LS("c1"), "store", (lt) => {
      const c = A("customer", { pos: CUST_AT, rotY: PI - 0.3 }); c.armR = [-1.0, -0.2]; c.headRoll = 0.08;
      c.face = talk(t, "c1", F({ mouth: "smile", blush: 0.55, brow: 0.35, lid: 0.1 }), "smile"); life(c, t, 5);
      return close(c, -0.45, 1.95, 1.75, lt, 1.5, 0.02, 40);
    }],
    // me3 "In the chicken." — deadpan, pointing
    [LS("me3"), "store", (lt) => {
      const m = milo({ pos: TILL, rotY: 0 }); m.armL = [-1.45, -0.55]; m.face = talk(t, "me3", F({ lid: 0.55, mouth: "flat", blush: 0.2 }), "flat");
      return close(m, -0.2, 1.75, 1.6, lt, 0.6, 0.02, 38);
    }],
    // rimshot — the chicken on the counter looks up
    [LE("me3") + 0.02, "store", (lt) => {
      S.chicken = { pos: CHICK, rotY: 0.5, k: clamp(lt / 0.12), peck: lt < 0.25 ? 0.5 : -0.1, look: keys(lt, [[0.2, 0.6], [0.32, 0]]), blink: lt > 0.42 && lt < 0.5 };
      return { pos: sp(-0.75, 1.35, 3.55), look: add(CHICK, [0, 0.38, 0]), fov: 40, roll: 0.03 };
    }],
    // c2 "What?!" — crash zoom
    [LS("c2") - 0.04, "store", (lt) => {
      const c = A("customer", { pos: CUST_AT, rotY: PI - 0.3 }); c.armL = [-2.6, 0.5]; c.armR = [-2.6, 0.5]; c.face = { ...SHOCK, mouth: "open", mouthOpen: 0.9 };
      c.bob = 0.06 * Math.max(0, Math.sin(lt * 14)); S.shake = 0.6 * (1 - ramp(lt, 0, 0.4));
      return close(c, -0.35, 2.3, 1.25, lt, 0.2, 0.02, 40, 0.05);
    }],
    // me4 "I'm new here, bro!" — nervous shrug
    [LS("me4"), "store", (lt) => {
      const m = milo({ pos: TILL, rotY: 0 }); m.armL = [-0.6, 0.9]; m.armR = [-0.6, 0.9]; m.headRoll = 0.18;
      m.face = talk(t, "me4", F({ mouth: "grin", mouthOpen: 0.25, browTilt: 0.6, brow: 0.4, blush: 0.6 }), "grin");
      return close(m, 0.1, 1.9, 1.75, lt, 0.9, 0.02, 38);
    }],
    // n6 "Suddenly, the manager came running!" — down the aisle, straight at us
    [LS("n6"), "store", (lt) => {
      const z = -5.4 + 4.6 * clamp(lt / 1.45);
      const g = A("manager", { pos: sp(2.4, 0, z), rotY: 0 }); run(g, lt * 13); g.face = ANGRY;
      S.shake = 0.15;
      return { pos: vkeys(lt, [[0, sp(2.4, 0.85, 3.4)], [1.4, sp(2.4, 0.95, 2.6)]]), look: sp(2.4, 1.55, -3), fov: 48, roll: 0.03 * Math.sin(t * 3) };
    }],
    // m3 "YOU'RE FIRED!" — (the video freezes on this frame)
    [LS("m3"), "store", (lt) => {
      const g = A("manager", { pos: sp(-2.0, 0, 3.75), rotY: PI }); g.armR = [-1.55, 0.05]; g.armL = [0.2, 0.3]; g.lean = 0.12; g.face = ANGRY;
      return close(g, 0.15, 2.3, 2.0, lt, 0.12, 0.08, 42, -0.06);
    }],
    // me5 "WHY?!"
    [LS("me5") - 0.04, "store", (lt) => {
      const m = milo({ pos: TILL, rotY: 0 }); m.armL = [-2.7, 0.45]; m.armR = [-2.7, 0.45]; m.face = { ...SHOCK, mouth: "open", mouthOpen: 0.9, browTilt: 0.6 };
      S.shake = 0.5 * (1 - ramp(lt, 0, 0.35));
      return close(m, 0, 2.2, 1.6, lt, 0.25, 0.02, 40);
    }],
    // m4 "You ate the stock!"
    [LS("m4"), "store", (lt) => {
      const g = A("manager", { pos: sp(-2.0, 0, 3.75), rotY: PI - 0.4 }); g.armR = [-1.55, 0.25]; g.face = talk(t, "m4", ANGRY);
      return close(g, -0.35, 1.9, 1.75, lt, 0.7, 0.02, 40);
    }],
    // "stock!" — the reveal: an empty CHIPS shelf, wrappers everywhere
    [W("stock", "m4"), "store", (lt) => {
      const m = milo({ pos: TILL, rotY: 0.1 }); m.propR = "chips"; m.armR = [-1.15, -0.3]; m.face = F({ eyeOpen: 1.2, lid: 0, mouth: "o", mouthOpen: 0.3, blush: 0.8, pupilX: 0.5 });
      return { pos: vkeys(lt, [[0, sp(0.7, 2.75, 3.9)], [0.45, sp(0.45, 2.6, 3.6)]]), look: sp(-2.0, 0.75, 1.15), fov: 56, roll: 0.02 };
    }],
    // me6 "Bro, that was my lunch break!" — still munching
    [LS("me6"), "store", (lt) => {
      const m = milo({ pos: TILL, rotY: 0 }); m.propL = "chips"; m.armL = [-1.1, -0.35];
      const c = 0.5 - 0.5 * Math.cos(t * 5); m.armR = [-0.9 - 1.0 * c, -0.15 - 0.35 * c];
      m.face = talk(t, "me6", F({ brow: 0.6, browTilt: 0.3, lid: 0.15, blush: 0.6 }));
      return close(m, 0.2, 1.85, 1.7, lt, 1.3, 0.02, 38);
    }],
    // sad trombone — shown the door
    [LE("me6") + 0.05, "ext", (lt) => {
      const z = -7.2 + 1.9 * clamp(lt / 1.2);
      const m = milo({ pos: [0, 0, z], rotY: 0 }); if (lt < 1.2) walk(m, lt * 6, 0.6); m.headPitch = 0.3; m.armL = [0.05, 0.05]; m.armR = [0.05, 0.05];
      m.face = F({ lid: 0.45, browTilt: 0.7, brow: 0.2, mouth: "flat", blush: 0.15, pupilY: 0.4 });
      return { pos: vkeys(lt, [[0, [0.6, 1.5, -0.6]], [1.3, [0.5, 1.6, -1.4]]]), look: [0, 1.7, -6.5], fov: 44, roll: 0 };
    }],
    // n7 "So guys, be honest…"
    [LS("n7"), "ext", (lt) => {
      const m = milo({ pos: MILO_EXT, rotY: 0 }); m.armL = [-0.6, 0.5]; m.armR = [-0.6, 0.5]; life(m, t, 6);
      m.face = talk(t, "n7", F({ mouth: "smile", brow: 0.3, blush: 0.45 }), "smile");
      return close(m, 0, 2.7, 2.35, lt, 1.3, 0.08, 42);
    }],
    // n8 "Would YOU work in this town for experience instead of money?" — point at the viewer
    [LS("n8"), "ext", (lt) => {
      const m = milo({ pos: MILO_EXT, rotY: 0 }); const p = ramp(t, W("you", "n8") - 0.08, W("you", "n8") + 0.08) * (1 - ramp(t, W("experience", "n8"), W("experience", "n8") + 0.2));
      m.armR = [-1.55 * p, -0.08 * p]; m.armL = [0.05, 0.05]; life(m, t, 6);
      m.face = talk(t, "n8", F({ mouth: "smirk", brow: 0.55, lid: 0.15, blush: 0.4 }), "smile");
      return close(m, 0, 2.1, 1.75, lt, 2.1, 0.03, 40);
    }],
    // n9 "Comment YES or NO…"
    [LS("n9"), "ext", (lt) => {
      const m = milo({ pos: MILO_EXT, rotY: 0 }); life(m, t, 6);
      m.headYaw = t < YES_AT ? 0 : t < NO_AT ? 0.35 : -0.35; m.face = talk(t, "n9", F({ mouth: "smile", brow: 0.5, blush: 0.45, pupilX: t < YES_AT ? 0 : t < NO_AT ? 0.5 : -0.5 }), "smile");
      m.armL = t >= YES_AT && t < NO_AT ? [-1.5, -0.6] : [0.05, 0.05]; m.armR = t >= NO_AT ? [-1.5, -0.6] : [0.05, 0.05];
      return close(m, 0, 2.6, 2.45, lt, 1.2, 0.1, 42);
    }],
    // n10 "…I'm sending you my manager's number!" — the manager waves from the door
    [LS("n10"), "ext", (lt) => {
      const m = milo({ pos: MILO_EXT, rotY: 0 }); m.propR = "phone"; m.armR = [-0.75, -0.3]; life(m, t, 6);
      const nb = W("number", "n10");
      m.face = t < nb ? talk(t, "n10", F({ mouth: "smirk", lid: 0.3, brow: 0.4, blush: 0.5 }), "smile") : PROUD;
      const g = A("manager", { pos: [0.9, 0, -7.75], rotY: -0.15 }); g.armR = [-2.7, 0.35 + 0.35 * Math.sin(t * 10)]; g.face = F({ mouth: "grin", mouthOpen: 0.3, brow: 0.5 });
      const c = close(m, 0.12, 2.9, 2.6, lt, 1.6, 0.12, 42);
      if (t > nb) {
        const z = easeOut(clamp((t - nb) / 0.3));
        c.pos = around(head(m), m.rotY + 0.12 * (1 - z), 2.6 - 1.75 * z, 0.12 * (1 - z)); c.roll = 0.12 * z; S.shake = 0.35 * (1 - ramp(t, nb + 0.3, nb + 0.7));
      }
      return c;
    }],
    // loop cut: back to the very first frame
    [LOOP_CUT, "ext", () => hook(0)],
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
