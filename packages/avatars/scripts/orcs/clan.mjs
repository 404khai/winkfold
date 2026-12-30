import {
  INK, IVORY, ORANGE, RED, WHITE, YELLOW,
  blink, cut, dot, ears, eyes, gape, grin, head, jaw, limb, line, mirror, oval, part, path, pose, strap, tusk, tusks,
} from "./kit.mjs";

const disc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const foot = "50% 100%";
const body = (stops, from, to) => ({ pivot: foot, frames: pose(stops, from, to) });
const twitch = (...at) => ({ pivot: "0% 90%", frames: `0%,${at.map(t => `${t - 3}%,${t + 9}%`).join(",")},100%{transform:none}${at.map(t => `${t}%{transform:rotate(-13deg)}${t + 3}%{transform:rotate(7deg)}${t + 6}%{transform:rotate(-4deg)}`).join("")}` });
const chew = pose({ "36%,48%,60%": "translate(1.5px,2px)", "42%,54%": "translate(-1.5px,-1px)" }, 30, 68);

const LIME = { skin: "#C5DA62", edge: "#689E44" };
const GREEN = { skin: "#52B95F", edge: "#1E7443" };
const PINK = { skin: "#F698B7", edge: "#DF477D" };
const FIRE = { skin: "#FF6519", edge: "#CB321F" };
const CHERRY = { skin: "#F7334A", edge: "#A6103F" };
const SUN = { skin: "#FFD633", edge: "#FF8A0F" };
const SKY = { skin: "#A0CAD7", edge: "#4484AE" };
const COBALT = { skin: "#3F8CFF", edge: "#1B4DB8" };
const VIOLET = { skin: "#9A86F5", edge: "#5238BE" };
const TEAL = { skin: "#2CB5A0", edge: "#0C6E6E" };

const EAR = "M68 42C80 36 90 26 96 10C104 34 96 56 74 66Z";
const VASH = "M50 4C76 4 88 18 85 38C81 62 66 97 50 97C34 97 19 62 15 38C12 18 24 4 50 4Z";
const SIDE_EAR = "M72 36C82 33 92 28 100 20C103 40 94 56 74 60Z";
const FLOP_EAR = "M72 44C92 36 105 58 100 88C89 86 79 78 76 64Z";
const SCOWL = [[0, 28], [50, 45], [100, 28]];

/**
 * Each orc has a skin and a darker edge. `head` stays still,
 * `face` follows the pointer, and `front` (jaw, hats and hair) sits on top.
 * In a shape the skin fills the frame, and `frame` is the height it centers on and its scale.
 */
export const CLAN = [
  {
    slug: "grub", name: "Grub", ...LIME, time: 5.4,
    head: (s, e) => head(s, e, ears(EAR), mirror(8, [70, 8, 81, 22, 81, 44], [81, 66, 82, 88, 50, 88])),
    face: (s, e, id) => eyes(id, [[38, 41, 12, 13, 6, 3, 3], [61, 41, 12, 13, 6, -1, 3]], { lids: SCOWL, color: s }),
    front: (s, e) => jaw(s, e, mirror(66, [64, 66, 72, 58, 82, 58], [94, 58, 97, 68, 96, 76], [94, 92, 74, 96, 50, 96]), tusk(23, 68, 13, 25, -1), tusk(77, 68, 13, 25)),
    motion: { jaw: chew, gaze: pose({ "10%,22%": "translateX(-5px)" }, 5, 28), eyes: blink(25, 78), ear: twitch(82) },
  },
  {
    slug: "krag", name: "Krag", ...FIRE, time: 4.4, frame: [51, 1.144],
    head: (s, e) => head(s, e, "M12 83L10 40L4 14L24 26L30 2L45 20L56 0L66 21L84 6L82 28L97 20L90 44L88 83Z"),
    face: (s, e, id) => eyes(id, [[38, 41, 11, 11, 5, 3, 3], [62, 41, 11, 11, 5, -3, 3]], { lids: [[0, 30], [50, 48], [100, 30]], color: s }),
    front: (s, e) => part("maw", path("M23 58Q50 54 77 58L79 84.5H21Z", INK)) + jaw(s, e, "M8 78L24 84H76L92 78L90 97H10Z", tusk(30, 84, 13, 20, -1), tusk(70, 84, 13, 20)),
    motion: {
      jaw: pose({ "34%": "translateY(-9px)", "41%,47%,53%,59%": "translateY(1px)", "44%,50%,56%": "translateY(-1px)" }, 26, 70),
      body: body({ "34%": "scale(1.03,.96)", "41%,47%,53%,59%": "translateX(-1px)", "44%,50%,56%": "translateX(1px)" }, 26, 68),
      eyes: blink(14, 84),
    },
  },
  {
    slug: "ogg", name: "Ogg", ...COBALT, time: 5.6, frame: [54, 1.1],
    head: (s, e) => head(s, e, ears("M80 42C88 40 95 34 99 26C103 44 97 58 82 64Z"), mirror(6, [76, 6, 90, 26, 90, 50], [90, 78, 74, 95, 50, 95])),
    face: (s, e, id) => eyes(id, [[50, 41, 25, 25, 12, 5, 3]], { lids: [[0, 22], [100, 22]], color: s }),
    front: (s, e, id) => grin(id, "M30 79Q52 88 76 78", cut(IVORY, e, tusk(65, 84, 13, 20))),
    motion: { gaze: "0%,10%,82%,100%{transform:none}16%,28%{transform:translateX(-13px)}36%,48%{transform:translate(1px,4px)}56%,70%{transform:translate(2px,-4px)}", eyes: blink(32, 76, 88), ear: twitch(40) },
  },
  {
    slug: "thudd", name: "Thudd", ...GREEN, time: 6.8, frame: [45, 1.36],
    head: (s, e) => head(s, e, ears("M74 42C86 38 95 31 100 21C104 40 96 56 78 62Z"), mirror(4, [72, 4, 82, 20, 82, 42], [82, 66, 72, 80, 50, 80])),
    face: (s, e, id) => eyes(id, [[36, 39, 13, 7, 5, 5, 0], [64, 39, 13, 7, 5, 5, 0]]),
    front: (s, e) => tusks(e, tusk(26, 62, 11, 20, -1), tusk(74, 62, 11, 20))
      + part("beard", cut(IVORY, "#D9A95B", "M12 58C24 64 38 62 50 54C62 62 76 64 88 58C94 74 88 84 80 92L70 84L62 97L50 87L38 97L30 84L20 92C12 84 6 74 12 58Z")),
    motion: {
      eyes: "0%,26%,60%,100%{transform:none}36%,52%{transform:scaleY(.1)}56%{transform:scaleY(1.2)}",
      beard: { pivot: "50% 0%", frames: pose({ "40%": "scaleY(1.04)", "57%": "scaleY(.93) rotate(2deg)", "61%": "rotate(-2deg)" }, 26, 68) },
      body: body({ "38%,52%": "rotate(-3.5deg)", "57%": "rotate(1.5deg)" }, 24, 66),
    },
  },
  {
    slug: "tuft", name: "Tuft", ...VIOLET, time: 4.8, frame: [60, 1.08],
    head: (s, e) => head(s, e, limb("tuft", "M36 30C28 12 44 0 66 3C58 8 60 14 72 14C72 24 68 30 60 34Z"), ears("M84 44C91 42 96 36 99 28C104 46 98 62 84 66Z"), mirror(20, [77, 20, 90, 37, 90, 58], [90, 82, 74, 95, 50, 95])),
    face: (s, e, id) => eyes(id, [[35, 50, 16, 16, 9, 4, 1], [66, 50, 15, 15, 8.5, -2, 1]]),
    front: (s, e, id) => part("maw", gape(id, "M31 73C44 77 56 77 69 73C69 86 60 91 50 91C40 91 31 86 31 73Z", [tusk(40, 74, 8, -10, -1), tusk(60, 74, 8, -10)])),
    motion: {
      tuft: { pivot: foot, frames: pose({ "30%": "rotate(-16deg)", "38%": "rotate(13deg)", "46%": "rotate(-8deg)", "54%": "rotate(4deg)" }, 24, 62) },
      body: body({ "25%": "scale(1.04,.94)", "33%": "scale(.98,1.02)", "41%": "scale(1.02,.98)" }, 20, 50),
      gaze: pose({ "64%,72%": "translateX(-5px)", "78%,86%": "translateX(4px)" }, 58, 92),
      eyes: blink(12, 75),
    },
  },
  {
    slug: "snik", name: "Snik", ...SUN, time: 4.8, frame: [52, 1.144],
    head: (s, e) => head(s, e, ears("M66 36C80 32 92 24 101 11C106 34 92 54 68 57Z"), mirror(3, [70, 3, 75, 18, 75, 34], [75, 52, 79, 62, 79, 76], [78, 90, 68, 96, 50, 96])),
    face: (s, e, id) => eyes(id, [[38.5, 35, 12.5, 7.5, 5.5, 5.5, 0], [63.5, 35, 12.5, 7.5, 5.5, 5.5, 0]]),
    front: (s, e) => jaw(s, e, "M22 70C40 76 60 74 79 64C79.5 72 79 79 78 84C74 95 64 97 50 97C34 97 22 90 22 70Z", tusk(66, 71, 12, 21)),
    motion: { gaze: pose({ "16%,34%": "translateX(-10px)", "42%,52%": "translateX(-3px)" }, 10, 60), eyes: blink(13, 57, 80), jaw: pose({ "18%,34%": "translate(-2px,1px)", "66%,74%": "translateY(2px)" }, 10, 84), ear: twitch(66) },
  },
  {
    slug: "gorm", name: "Gorm", ...TEAL, time: 6.4,
    head: (s, e) => head(s, e, ears("M84 34C92 30 97 24 100 16C103 34 99 50 86 58Z"), "M16 24C16 18 20 16 26 16H74C80 16 84 18 84 24V80H16Z"),
    face: (s, e, id) => eyes(id, [[43, 38, 7.5, 8, 3.8, 1.5, 1.5], [57, 38, 7.5, 8, 3.8, -1.5, 1.5]], { lids: [[0, 35], [100, 35]], color: s }),
    front: (s, e) => jaw(s, e, "M6 68C6 60 12 58 20 60H80C88 58 94 60 94 68V78C94 88 88 92 78 92H22C12 92 6 88 6 78Z", tusk(23, 64, 17, 40, -1), tusk(77, 64, 17, 40)),
    motion: { jaw: pose({ "40%,56%": "translateY(3px)", "48%": "translateY(-1px)" }, 32, 66), gaze: pose({ "10%,18%": "translateX(-3px)", "72%,84%": "translateX(2px)" }, 5, 90), eyes: blink(24, 88) },
  },
  {
    slug: "snorl", name: "Snorl", ...SKY, time: 5.2,
    head: (s, e) => head(s, e, ears("M78 52C88 48 95 42 99 34C103 52 96 66 80 72Z"), mirror(20, [74, 20, 83, 34, 83, 54], [83, 80, 74, 90, 50, 90])),
    face: () => part("eyes", line("M27 59Q36 67 45 59M55 59Q64 67 73 59", 4.8)),
    front: (s, e) => jaw(s, e, mirror(77, [64, 77, 74, 73, 82, 72], [92, 71, 94, 76, 93, 82], [91, 94, 74, 97, 50, 97]), tusk(23, 79, 11, 18, -1), tusk(77, 79, 11, 18))
      + part("helmet", cut(CHERRY.skin, CHERRY.edge, "M13 44C13 18 29 2 50 2C71 2 87 18 87 44Z", "M6 40H94C97 40 97 48 94 48H6C3 48 3 40 6 40Z"))
      + part("bubble", cut(WHITE, SKY.edge, disc(62, 74, 6.5))),
    motion: {
      body: body({ "45%": "scale(1.03,.97)" }, 0, 100), helmet: pose({ "45%": "translateY(-2.5px)" }, 0, 100),
      bubble: { pivot: "10% 10%", frames: "0%,100%{transform:scale(.3)}50%{transform:scale(1.15)}" },
    },
  },
  {
    slug: "nettle", name: "Nettle", ...PINK, time: 5, frame: [50, 1],
    head: (s, e) => head(s, e, ears("M72 48C84 42 93 30 97 12C105 38 98 58 78 68Z"), "M50 16C62 4 88 8 88 40C88 70 72 95 50 95C28 95 12 70 12 40C12 8 38 4 50 16Z"),
    face: (s, e, id) => eyes(id, [[35, 45, 14, 15, 7.5, 4, 1]]) + part("wink", line("M56 48Q66 37 77 47", 5)),
    front: (s, e, id) => grin(id, "M29 71Q50 84 71 71", cut(IVORY, e, tusk(38, 78, 11, 18, -1), tusk(62, 78, 11, 18)))
      + part("flower", cut(YELLOW, ORANGE, "M74 2C80 0 84 6 81 11C87 9 92 14 88 20C86 23 82 23 80 21C82 27 77 32 71 29C67 27 67 23 69 20C63 22 58 17 61 11C63 7 67 7 70 9C68 6 70 3 74 2Z"), dot(75, 16, 4, RED)),
    motion: { flower: pose({ "30%": "rotate(50deg) scale(1.15)", "44%": "rotate(-14deg)" }, 20, 56), wink: { pivot: foot, frames: pose({ "32%,44%": "scaleY(1.3)" }, 24, 54) }, body: body({ "32%,44%": "rotate(-2.5deg)" }, 22, 58), eyes: blink(72), ear: twitch(82) },
  },
  {
    slug: "mogga", name: "Mogga", ...GREEN, time: 5,
    head: (s, e) => part("horns", cut(IVORY, "#D9A95B", "M66 34C82 32 88 20 82 2C102 14 102 46 74 50Z", "M34 34C18 32 12 20 18 2C-2 14 -2 46 26 50Z"))
      + head(s, e, mirror(18, [70, 18, 82, 30, 82, 50], [82, 70, 82, 88, 50, 88])),
    face: (s, e, id) => eyes(id, [[39, 46, 11, 12, 5.5, 3, 3], [61, 46, 11, 12, 5.5, -3, 3]], { lids: [[0, 34], [50, 50], [100, 34]], color: s }),
    front: (s, e) => jaw(s, e, mirror(74, [66, 74, 74, 66, 82, 66], [92, 66, 95, 74, 94, 80], [92, 94, 74, 97, 50, 97]), tusk(24, 75, 12, 21, -1), tusk(76, 75, 12, 21))
      + part("ring", line("M44 66A7.5 7.5 0 1 0 56 66", 4.6, YELLOW)),
    motion: { body: body({ "30%,46%": "translateY(2px) rotate(-3deg)", "38%,54%": "translateY(2px) rotate(3deg)" }, 22, 64), ring: { pivot: "50% 0%", frames: pose({ "30%,46%": "rotate(20deg)", "38%,54%": "rotate(-20deg)" }, 24, 64) }, eyes: blink(12, 80) },
  },
  {
    slug: "vash", name: "Vash", ...FIRE, time: 5.2, frame: [53, 1.1],
    head: (s, e) => head(s, e, ears(SIDE_EAR), VASH),
    face: (s, e, id) => eyes(id, [[35, 40, 12, 12, 6, 4, 2]], { lids: [[0, 26], [100, 46]], color: s })
      + strap(id, VASH, part("patch", line("M-10 22.5L110 33.5", 4.4), path("M50 30H82C83 48 76 56 66 56C56 56 49 48 50 30Z", INK))),
    front: (s, e, id) => grin(id, "M31 71Q50 84 69 71", cut(IVORY, e, tusk(39, 78, 11, 18, -1)), cut(YELLOW, e, tusk(61, 78, 11, 18))),
    motion: { patch: pose({ "40%,56%": "translateY(-5px) rotate(-3deg)" }, 32, 64), gaze: pose({ "12%,22%": "translateX(-6px)" }, 6, 28), eyes: blink(26, 82), ear: twitch(72) },
  },
  {
    slug: "moss", name: "Moss", ...LIME, time: 6.4,
    head: (s, e) => part("cap", cut(IVORY, "#D9A95B", "M44 14H58V36H44Z"), cut(RED, CHERRY.edge, "M26 23C26 9 38 3 51 3C64 3 76 9 76 23Z"), dot(41, 14, 3.6, WHITE), dot(56, 10.5, 3, WHITE), dot(65, 17, 2.6, WHITE))
      + head(s, e, ears(FLOP_EAR), mirror(26, [70, 26, 80, 40, 80, 58], [80, 78, 84, 92, 50, 92])),
    face: (s, e, id) => eyes(id, [[38, 52, 12, 12, 6, 0, 4], [63, 52, 12, 12, 6, 0, 4]], { lids: [[0, 51], [100, 51]], color: e }),
    front: (s, e) => jaw(s, e, mirror(76, [66, 76, 74, 72, 83, 71], [92, 70, 94, 76, 93, 82], [91, 94, 74, 97, 50, 97]), tusk(27, 78, 11, 16, -1)),
    motion: { cap: { pivot: foot, frames: pose({ "34%": "scale(1.08,.86)", "42%": "scale(.96,1.08)" }, 26, 54) }, gaze: pose({ "20%,60%": "translateX(-5px)", "70%,84%": "translateX(4px)" }, 10, 94), eyes: blink(16, 66), ear: { pivot: "0% 0%", frames: pose({ "36%": "rotate(8deg)", "46%": "rotate(-5deg)" }, 28, 58) } },
  },
  {
    slug: "dodd", name: "Dodd", ...COBALT, time: 5.8, frame: [48, 1.144],
    head: (s, e) => head(s, e, ears("M60 28C70 24 76 16 79 4C87 20 85 44 68 58Z"), mirror(6, [63, 6, 70, 14, 70, 28], [70, 50, 70, 60, 50, 60])),
    face: (s, e, id) => eyes(id, [[42, 29, 8, 8.5, 4, 2, 2], [58, 29, 8, 8.5, 4, -2, 2]], { lids: [[0, 19], [50, 33], [100, 19]], color: s }),
    front: (s, e) => jaw(s, e, mirror(50, [66, 50, 70, 44, 80, 44], [98, 44, 99, 58, 98, 72], [97, 92, 78, 96, 50, 96]), tusk(19, 50, 14, 24, -1), tusk(81, 50, 14, 24)),
    motion: { jaw: { pivot: foot, frames: pose({ "34%,50%": "scale(1.02,1.07)", "42%,58%": "scale(.99,.96)" }, 26, 68) }, gaze: pose({ "10%,20%": "translateX(-3px)" }, 5, 25), eyes: blink(22, 80), ear: twitch(82) },
  },
  {
    slug: "ruk", name: "Ruk", ...SUN, time: 4, frame: [57, 1.08],
    head: (s, e) => head(s, e, ears("M82 34C90 32 96 26 99 18C104 36 98 52 84 58Z"), mirror(6, [78, 6, 91, 25, 91, 50], [91, 78, 76, 95, 50, 95])),
    face: () => part("eyes", line("M23 38Q34 22 45 36M55 36Q66 22 77 38", 5.4)),
    front: (s, e, id) => part("maw", gape(id, "M17 50C38 56 62 56 83 50C84 74 70 87 50 87C30 87 16 74 17 50Z", [tusk(31, 52, 12, -17, -1), tusk(69, 52, 12, -17)], oval(50, 86, 19, 13, RED))),
    motion: {
      body: body({ "20%,40%,60%": "translateY(-2px) rotate(-4deg)", "30%,50%": "translateY(2px) rotate(2deg)" }, 12, 72),
      maw: { pivot: "50% 0%", frames: pose({ "20%,40%,60%": "scaleY(1.08)", "30%,50%": "scaleY(.82)" }, 12, 72) },
      ear: twitch(82),
    },
  },
  {
    slug: "boggit", name: "Boggit", ...SKY, time: 4.8, frame: [50, 1.02],
    head: (s, e) => head(s, e, ears("M64 34C78 30 90 26 101 12C105 36 92 54 66 58Z"), mirror(12, [68, 12, 74, 24, 74, 42], [74, 70, 68, 97, 50, 97])),
    face: (s, e, id) => eyes(id, [[37, 39, 14, 16, 4, 1, 0], [63, 39, 14, 16, 4, -1, 0]]),
    front: (s, e, id) => part("maw", gape(id, "M50 63C59 63 63.5 69 63.5 77C63.5 86 58 91 50 91C42 91 36.5 86 36.5 77C36.5 69 41 63 50 63Z", [tusk(42, 90, 7, 14, -1), tusk(58, 90, 7, 14)]))
      + part("bone", `<g transform="rotate(-9 50 11)">${cut(IVORY, "#D9A95B", "M28 7H72V15H28Z", disc(27, 6.5, 5), disc(27, 15.5, 5), disc(73, 6.5, 5), disc(73, 15.5, 5))}</g>`),
    motion: {
      bone: pose({ "34%": "translateY(-1.5px) rotate(-6deg)", "42%": "rotate(5deg)" }, 28, 54),
      gaze: "0%,14%,62%,100%{transform:none}18%,24%{transform:translateX(-6px)}28%{transform:translateX(6px)}34%,52%{transform:scale(.7)}",
      body: { pivot: foot, frames: `0%,28%,64%,100%{transform:none}34%{transform:scale(.98,1.015)}38%,46%,54%{transform:translateX(-1px)}42%,50%,58%{transform:translateX(1px)}` },
      eyes: blink(10, 80),
    },
  },
  {
    slug: "dregg", name: "Dregg", ...PINK, time: 5.2, frame: [47, 1.25],
    head: (s, e) => head(s, e, ears(SIDE_EAR), "M18 26C18 14 24 10 34 10H66C76 10 82 14 82 26V84H18Z"),
    face: () => part("goggles", line("M10 34H90", 9), dot(34, 37, 18, INK), dot(66, 37, 18, INK), part("eyes", dot(34, 37, 12.5, YELLOW), dot(66, 37, 12.5, YELLOW), part("gaze", dot(37, 39, 5.5, INK), dot(69, 39, 5.5, INK)))),
    front: (s, e) => jaw(s, e, "M9 74C9 66 16 64 24 68C40 74 60 74 76 68C84 64 91 66 91 74V80C91 92 82 96 70 96H30C18 96 9 92 9 80Z", tusk(27, 74, 12, 17, -1), "M45 80V66C45 62 57 62 57 66V80Z", tusk(73, 74, 12, 17)),
    motion: { goggles: pose({ "30%,44%": "translateY(-4px)", "37%": "translateY(-2px)" }, 22, 56), gaze: pose({ "66%,74%": "translateX(-6px)", "80%,88%": "translateX(1px)" }, 60, 94), eyes: blink(14, 58), jaw: pose({ "32%,42%": "translateY(2px)" }, 24, 54) },
  },
  {
    slug: "hexa", name: "Hexa", ...VIOLET, time: 5.6, frame: [58, 1.12],
    head: (s, e) => head(s, e, ears("M76 48C86 42 94 34 99 20C105 44 98 62 80 70Z"), mirror(4, [58, 16, 88, 28, 88, 66], [88, 80, 90, 88, 92, 95], [78, 97, 64, 97, 50, 97])),
    face: (s, e, id) => gape(id, mirror(30, [68, 30, 75, 46, 75, 60], [75, 80, 66, 87, 50, 87]), [tusk(39, 87, 9, 18, -1), tusk(61, 87, 9, 18)])
      + eyes(id, [[39, 54, 10, 9, 4, 3, 1], [61, 54, 10, 9, 4, -3, 1]], { lids: [[0, 40], [50, 58], [100, 40]], color: INK, white: YELLOW }),
    motion: { gaze: pose({ "20%,34%": "translateX(-3px)", "44%,58%": "translateX(3px)" }, 12, 68), eyes: blink(16, 76), body: body({ "50%": "translateY(-2px) scale(.99,1.02)" }, 0, 100), ear: twitch(84) },
  },
  {
    slug: "skab", name: "Skab", ...TEAL, time: 4.6,
    head: (s, e) => part("mohawk", cut(FIRE.skin, FIRE.edge, "M28 34L18 10L36 16L40 -2L52 12L64 -2L66 16L83 10L72 34Z"))
      + head(s, e, ears(EAR), mirror(22, [72, 22, 82, 32, 82, 52], [82, 70, 82, 88, 50, 88])),
    face: (s, e, id) => eyes(id, [[37, 46, 13, 13, 6, 3, 2], [64, 48, 10, 10, 5, 0, 1]], { lids: [[0, 48], [51, 48], [51.1, 30], [100, 30]], color: s }),
    front: (s, e) => jaw(s, e, "M7 78C6 68 14 66 24 70C44 76 62 72 80 62C90 58 95 66 94 76C92 92 74 97 50 97C26 97 9 92 7 78Z", tusk(74, 70, 13, 21)),
    motion: { mohawk: { pivot: foot, frames: pose({ "24%,48%": "scale(1.04,1.12)", "36%,60%": "scale(.98,.9)" }, 14, 72) }, body: body({ "24%,48%": "rotate(-3deg)", "36%,60%": "rotate(3deg)" }, 14, 72), gaze: pose({ "80%,90%": "translateX(-5px)" }, 74, 96), eyes: blink(10, 78) },
  },
  {
    slug: "stew", name: "Stew", ...SKY, time: 5, frame: [52, 1.05],
    head: (s, e) => head(s, e, ears("M78 50C88 46 95 40 99 30C104 50 98 66 80 72Z"), mirror(24, [76, 24, 86, 38, 86, 58], [86, 82, 72, 96, 50, 96])),
    face: (s, e, id) => eyes(id, [[37, 53, 12, 12, 6, 3, -2], [62, 53, 12, 12, 6, 3, -2]]),
    front: (s, e) => tusks(e, tusk(30, 78, 10, 15, -1), tusk(70, 78, 10, 15))
      + part("moustache", path("M50 71C58 62 70 68 74 74C78 79 84 78 88 73C88 90 62 93 50 81C38 93 12 90 12 73C16 78 22 79 26 74C30 68 42 62 50 71Z", INK))
      + part("hat", cut(WHITE, "#B9C2D0", "M26 38V25C10 24 10 5 27 6C31 -4 44 -4 50 0C56 -4 69 -4 73 6C90 5 90 24 74 25V38Z")),
    motion: { moustache: pose({ "30%,46%": "rotate(-5deg)", "38%,54%": "rotate(5deg)" }, 22, 64), hat: { pivot: foot, frames: pose({ "34%": "scale(1.04,.88)", "42%": "scale(.97,1.08)" }, 26, 56) }, gaze: pose({ "70%,84%": "translate(-5px,4px)" }, 62, 92), eyes: blink(16, 66) },
  },
  {
    slug: "dubb", name: "Dubb", ...CHERRY, time: 6,
    head: (s, e) => head(s, e, "M14 40C6 34 1 24 1 8C10 16 16 22 22 26Z", "M88 54C94 50 98 42 99 30C91 34 86 38 80 42Z", "M10 88V30C10 0 48 0 49 28V44C51 24 90 24 90 52V88Z"),
    face: (s, e, id) => eyes(id, [[23, 34, 9.5, 10, 5, 3, 2], [39, 34, 8, 8.5, 4.5, 2, 2]], { lids: [[0, 20], [31, 38], [52, 32], [100, 32]], color: s })
      + eyes(id, [[62, 53, 9.5, 11, 4.5, -3, -3], [79, 53, 8.5, 10, 4, -3, -3]], { name: "-2" }),
    front: (s, e) => jaw(s, e, "M4 76C4 68 10 66 18 69C38 76 62 76 82 69C90 66 96 68 96 76C96 92 80 97 50 97C20 97 4 92 4 76Z", tusk(20, 74, 12, 20, -1), tusk(50, 78, 11, 19), tusk(79, 74, 11, 15)),
    motion: { "gaze": pose({ "20%,40%": "translate(-1px,1px)", "50%,62%": "translateX(-4px)" }, 12, 70), "gaze-2": pose({ "22%,40%": "translate(3px,4px)", "50%,62%": "translateX(-1px)" }, 14, 72), eyes: blink(16, 76), "eyes-2": blink(46, 84), jaw: chew },
  },
  {
    slug: "hilda", name: "Hilda", ...GREEN, time: 5, frame: [50, 1.05],
    head: (s, e) => part("braids", cut(YELLOW, ORANGE, "M82 40C98 42 98 56 92 60C99 64 99 74 92 77C98 82 96 92 90 97H78C74 90 72 82 78 77C70 72 70 40 82 40Z", "M18 40C2 42 2 56 8 60C1 64 1 74 8 77C2 82 4 92 10 97H22C26 90 28 82 22 77C30 72 30 40 18 40Z"))
      + head(s, e, mirror(10, [72, 10, 80, 24, 80, 46], [80, 74, 74, 92, 50, 92])),
    face: (s, e, id) => eyes(id, [[38, 53, 12, 13, 7, 3, 1], [62, 53, 12, 13, 7, -1, 1]]),
    front: (s, e, id) => grin(id, "M29 77Q50 90 71 77", cut(IVORY, e, tusk(37, 84, 12, 20, -1), tusk(63, 84, 12, 20)))
      + part("hair", cut(YELLOW, ORANGE, "M50 4C76 2 90 18 88 46C74 44 58 34 50 20C42 34 26 44 12 46C10 18 24 2 50 4Z")),
    motion: { braids: { pivot: "50% 0%", frames: pose({ "26%": "rotate(5deg)", "36%": "rotate(-5deg)", "46%": "rotate(3deg)" }, 16, 60) }, body: body({ "26%": "rotate(-4deg)", "36%": "rotate(4deg)" }, 16, 48), gaze: pose({ "68%,82%": "translateX(-4px)" }, 60, 90), eyes: blink(12, 64) },
  },
  {
    slug: "trig", name: "Trig", ...PINK, time: 5.6, frame: [54, 1.08],
    head: (s, e) => head(s, e, ears("M70 42C80 38 87 29 90 15C100 34 96 54 84 62Z"), "M50 3C56 3 60 6 63 12L97 80C101 89 96 95 88 95H12C4 95 -1 89 3 80L37 12C40 6 44 3 50 3Z"),
    face: (s, e, id) => eyes(id, [[50, 29, 10.5, 11, 5.5, 1, 1], [36, 52, 11.5, 12, 6, 3, 1], [63, 52, 11.5, 12, 6, -1, 1]]),
    front: (s, e, id) => grin(id, "M22 78Q50 90 78 78", cut(IVORY, e, tusk(31, 85, 12, 19, -1), tusk(69, 85, 12, 19))),
    motion: { gaze: "0%,12%,84%,100%{transform:none}20%,32%{transform:translateX(-4px)}42%,54%{transform:translate(0,4px)}64%,74%{transform:translate(2px,-4px)}", eyes: blink(37, 90), body: body({ "44%,52%": "scale(1.03,.96)" }, 38, 60) },
  },
  {
    slug: "mopp", name: "Mopp", ...TEAL, time: 5.4,
    head: (s, e) => head(s, e, ears("M80 48C90 46 97 40 101 32C104 50 98 64 80 68Z"), mirror(20, [74, 20, 84, 34, 84, 54], [84, 80, 74, 92, 50, 92])),
    face: (s, e, id) => eyes(id, [[39, 50, 12, 12, 6, 2, 2], [65, 53, 13, 13, 7, -1, 2]]),
    front: (s, e) => jaw(s, e, mirror(76, [66, 76, 74, 70, 82, 70], [92, 70, 95, 76, 94, 82], [92, 94, 74, 97, 50, 97]), tusk(25, 78, 12, 19, -1), tusk(75, 78, 12, 19))
      + part("hair", cut(FIRE.skin, FIRE.edge, "M50 1C72 1 92 12 92 40C92 47 91 51 88 56L79 44L72 50L62 40L52 60L44 53L35 70L28 55L16 64C10 58 8 50 8 40C8 12 28 1 50 1Z")),
    motion: { hair: { pivot: "50% 0%", frames: pose({ "32%,56%": "scaleY(.64)", "44%": "scaleY(.68)" }, 24, 66) }, gaze: pose({ "36%,42%": "translateX(-5px)", "48%,54%": "translateX(4px)" }, 30, 62), eyes: blink(45), jaw: pose({ "74%,86%": "translateY(2px)", "80%": "translateY(-1px)" }, 68, 94) },
  },
  {
    slug: "nib", name: "Nib", ...LIME, time: 4.6, frame: [55, 1.05],
    head: (s, e) => part("curl", line("M50 24C47 12 54 4 61 8C66 12 60 18 56 14", 4.6)) + head(s, e, ears("M84 52C91 50 96 45 99 38C103 54 98 68 84 72Z"), mirror(20, [78, 20, 91, 38, 91, 60], [91, 82, 76, 95, 50, 95])),
    face: (s, e, id) => eyes(id, [[33, 53, 15, 16, 9.5, 3, 2], [67, 53, 15, 16, 9.5, -3, 2]]),
    front: () => part("dummy", line("M40.5 84A9.5 9.5 0 1 0 59.5 84", 4.6, ORANGE), cut(RED, CHERRY.edge, "M39 74H61C70 74 70 86 61 86H39C30 86 30 74 39 74Z")),
    motion: { dummy: pose({ "20%,32%,44%": "scale(.88)", "26%,38%,50%": "scale(1.05)" }, 14, 58), curl: { pivot: foot, frames: pose({ "26%": "rotate(12deg)", "38%": "rotate(-12deg)" }, 18, 50) }, gaze: pose({ "66%,78%": "translate(-3px,-5px)" }, 58, 88), eyes: blink(12, 62), ear: twitch(84) },
  },
];
