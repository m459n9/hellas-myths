"use strict";
const c = ctx,
  gold = "#ffdc81",
  white = "#fff7d1",
  dark = "#170f25";
function box(x, y, w, h, r, fill, line, l = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (line) {
    c.lineWidth = l;
    c.strokeStyle = line;
    c.stroke();
  }
}
function dot(x, y, r, fill, line = "", l = 2, sy = 1) {
  c.beginPath();
  c.ellipse(x, y, r, r * sy, 0, 0, pi * 2);
  c.fillStyle = fill;
  c.fill();
  if (line) {
    c.strokeStyle = line;
    c.lineWidth = l;
    c.stroke();
  }
}
function path(points, color, w = 3, fill) {
  c.beginPath();
  points.forEach((a, i) => (i ? c.lineTo(a.x, a.y) : c.moveTo(a.x, a.y)));
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  c.lineWidth = w;
  c.strokeStyle = color;
  c.stroke();
}
function glint(x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    let a = (pi * i) / 4,
      d = i % 2 ? 0.27 * r : r;
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 1.24);
  }
  c.fill();
}
function halo(x, y, r, col) {
  let grad = c.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, col);
  grad.addColorStop(1, "transparent");
  dot(x, y, r, grad);
}
function text(s, x, y, size = 21, color = white, font = "Text") {
  c.font = size + "px " + font;
  c.fillStyle = color;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(s, x, y);
}
function badge(s, x, y, active = false) {
  c.font = "20px Text";
  let w = c.measureText(s).width + 34;
  box(
    x - w / 2,
    y - 18,
    w,
    36,
    14,
    active ? "#f9d17f" : "#21152eed",
    active ? "#381e2a" : "#e4b674",
    2,
  );
  text(s, x, y + 1, 20, active ? dark : white);
}
function shadow(x, y, h) {
  let gr = c.createRadialGradient(x, y, 0, x, y, h * 0.53);
  gr.addColorStop(0, "#1e102ae0");
  gr.addColorStop(0.58, "#2a143a65");
  gr.addColorStop(1, "#1e102a00");
  c.save();
  c.translate(x, y);
  c.scale(1, 0.29);
  c.translate(-x, -y);
  dot(x, y, h * 0.53, gr);
  c.restore();
}
function sprite(id, x, y, h, face = 1, rot = 0) {
  let img = pics[id];
  if (!img) return;
  let w = (h * img.width) / img.height;
  c.save();
  c.translate(x, y);
  c.scale(face, 1);
  c.rotate(rot);
  c.drawImage(img, -w / 2, -h, w, h);
  c.restore();
}
function bg(id, zoom = 1, pan = 0) {
  c.drawImage(
    pics[id],
    (1 - zoom) * 720 + pan,
    (1 - zoom) * 405,
    W * zoom,
    H * zoom,
  );
  if (id === "cosmos") {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 50; i++) {
      let x = 490 + ((i * 151) % 930),
        y = (i * 37) % 242;
      glint(x, y, 1.2 + 1.2 * Math.sin(t * 3 + i * 5), "#ffde9b");
    }
    halo(720, 185, 95 + Math.sin(t * 2) * 16, "#fa80d555");
    for (let x of [624, 816])
      halo(x, 200, 52 + Math.sin(t * 9) * 5, "#37ffff65");
    c.restore();
  }
}
function mote() {
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 54; i++) {
    let y = 750 - ((i * 127 + t * (17 + (i % 17))) % 730),
      x = ((i * 191) % 1440) + Math.sin(i + t) * 15;
    c.globalAlpha =
      (0.52 + 0.42 * Math.sin(t * 2 + i)) * Math.min(1, (750 - y) / 60);
    glint(x, y, 2 + (i % 4), "#ffda83");
  }
  c.restore();
}
// Each shot has a fixed cast. Positions and gestures follow the time within that line.
function cinema() {
  if (scene.recap) return drawRecall();
  if (scene.act) return prologue.tick();
  if (g.kind === "orchard" && scene.line.id === "laertes") return reunion();
  if (g.kind === "flight") return flightStory();
  if (g.kind === "council") return trialStory();
  const elapsed = t - scene.start,
    after = scene.which === "post",
    i = scene.i;
  const ease = (delay, duration = 1) => {
    const x = clamp((elapsed - delay) / duration, 0, 1);
    return x * x * (3 - 2 * x);
  };
  const location =
    {
      birth: "cosmos",
      sickle: "cosmos",
      swap: "crete",
      war: "olympus",
      lots: "olympus",
      torch: "forest",
      year: "hades",
      song: "hades",
      mirror: "hollows",
      maze: "sea",
      wine: "sea",
      bow: "argos",
    }[ch.mode] || g.bg;
  bg(
    pics[location] ? location : g.bg,
    1.12 + 0.03 * Math.sin(elapsed * 0.39),
    Math.sin(t * 0.23) * 34,
  );
  c.fillStyle = "#10092682";
  c.fillRect(0, 0, W, H);
  if (ch.mode === "birth" && i === 0 && !after) {
    c.fillStyle = "#09051df6";
    c.fillRect(0, 0, W, H);
    for (let j = 0; j < 340; j++) {
      let a = j * 1.9 + elapsed * 0.48,
        r = 42 + ((j * 113 + elapsed * 44) % 730);
      glint(
        720 + Math.cos(a + r * 0.004) * r,
        292 + Math.sin(a + r * 0.004) * r * 0.59,
        1 + (j % 4),
        j % 3 ? "#b6b0ff" : gold,
      );
    }
    halo(720, 294, 246, "#9054ffbf");
    dot(720, 294, 58, "#09051d", "#9d7bff", 2, 0.7);
    mote();
    return;
  }
  const turn = ease(0.33, 1.28),
    rise = ease(0.42, 1.6),
    fade = ease(1.36, 1.79);
  const cast = [];
  function player(...args) {
    cast.push(args);
  }
  function glowAt(x, y, r = 300) {
    halo(x, y, r, "#ffd68f99");
  }
  function subtitleAt(str, x, y) {
    badge(str, x, y, true);
  }
  const captions = [];
  switch (ch.mode) {
    case "birth":
      glowAt(460, 300);
      player("gaia", 442, 521, 394, 0.62, 1, 0, rise);
      player("sky", 951, 472, 376, -0.7, 1, 0, turn);
      for (let j = 0; j < 3; j++)
        player(
          ["cottus", "briareus", "gyes"][j],
          630 + 121 * j,
          545 + 130 * fade,
          182,
          0,
          1 - fade,
        );
      break;
    case "sickle":
      player("sky", 909 + 116 * turn, 510, 401, -0.74, 1 - fade, -0.24 * turn);
      player("kron", 418 + 170 * turn, 528, 409, 0.8, 1, 0.14 * turn);
      glowAt(714, 310, 224);
      break;
    case "swap":
      glowAt(705, 276);
      if (!after) {
        player("mother", 990, 499, 341, -0.63, 1, -0.05);
        player("kron", 475, 526, 424, 0.52, 1, 0, 0.92 * rise);
      } else {
        player("kron", 720, 312, 230, -0.26, 1, 0.342 * turn);
        const kin = ["seaGod", "dead", "queen", "grain", "hestia"];
        kin.forEach((id, j) => {
          const q = ease(0.17 + j * 0.46, 0.71),
            x = 307 + j * 206;
          player(id, x, 510 + 81 * (1 - q), 228, (2 - j) * 0.207, q);
          if (q > 0.84)
            captions.push([
              ["Посейдон", "Аид", "Гера", "Деметра", "Гестия"][j],
              x,
              235,
            ]);
        });
      }
      break;
    case "war":
      player("kron", 1099, 502, 296, -0.56, 1 - fade, 0.68 * fade);
      ["cottus", "briareus", "gyes"].forEach((id, j) => {
        const q = ease(0.2 + j * 0.28, 0.91);
        player(
          id,
          309 + 244 * j,
          505,
          321,
          0.73,
          1,
          0.29 * q,
          Math.sin(pi * q),
        );
        for (let k = 0; k < 6; k++) {
          const flight = ease(0.32 + j * 0.28 + k * 0.053, 1.01);
          if (flight > 0 && flight < 1)
            dot(
              347 + j * 244 + (802 - 244 * j) * flight,
              236 +
                45 * Math.sin(k * 3) -
                143 * Math.sin(flight * pi) +
                196 * flight,
              8 + k,
              "#927060",
              "#362335",
              3,
            );
        }
      });
      break;
    case "lots":
      player("zeus", 497, 515, 371, 0.37, 1, 0.096 * turn);
      glowAt(692, 174, 140 + 130 * turn);
      player(
        "athena",
        540 + 394 * turn,
        245 + 262 * turn,
        111 + 269 * turn,
        -0.64,
        turn,
      );
      break;
    case "torch":
      player("fire", 913, 512, 358, -0.54, 1, 0.25 * (1 - rise), rise);
      player("lion", 453 + 86 * turn, 519, 379, 0.682, 1, 0, turn);
      break;
    case "year":
      glowAt(502, 342, 206 * (1 - fade));
      player(
        "kore",
        423 + 329 * rise,
        507 + 152 * fade,
        357,
        0.64,
        1 - fade,
        -0.17 * rise,
        turn,
      );
      player(
        "dead",
        1080 - 203 * turn,
        497 + 141 * fade,
        399,
        -0.75,
        1 - fade * 0.81,
        0,
        turn,
      );
      break;
    case "song":
      glowAt(423, 290);
      player("ghost", 867 + 205 * fade, 501, 333, -0.62, 1 - fade, 0, turn);
      player(
        "singer",
        440 + 62 * turn,
        517,
        383,
        -1.18 + 2.16 * turn,
        1,
        0,
        fade,
      );
      break;
    case "mirror":
      player(
        "stone",
        970,
        488 + 139 * turn,
        352,
        -0.613,
        1 - turn,
        0.49 * turn,
      );
      player(
        "wing",
        427 + 208 * turn,
        519,
        392,
        -0.35 + 0.62 * turn,
        1,
        0.17 * turn,
      );
      break;
    case "maze": {
      // Aegeus watches the black sail approaching the cape.
      const x = 1020 - 145 * rise,
        y = 373 + 5 * Math.sin(t * 1.7);
      path(
        [
          pos(x - 101, y),
          pos(x - 64, y + 36),
          pos(x + 77, y + 36),
          pos(x + 112, y),
          pos(x - 101, y),
        ],
        "#221732",
        6,
        "#73422b",
      );
      path([pos(x, y), pos(x, y - 213)], "#301a1d", 7);
      path(
        [
          pos(x - 87, y - 183),
          pos(x + 75, y - 181),
          pos(x + 104, y - 34),
          pos(x - 55, y - 27),
          pos(x - 87, y - 183),
        ],
        "#3c2533",
        4,
        "#110f1b",
      );
      player(
        "aegeus",
        421 + 49 * turn,
        514,
        368,
        0.92,
        1,
        0.317 * fade,
        1 - fade,
      );
      break;
    }
    case "wine":
      player("giant", 973, 521, 326, -0.589, 1, 0.28, turn);
      player("seaGod", 441, 519, 414, 0.644, 1, 0, rise);
      break;
    case "bow":
      if (g.kind === "orchard" && elapsed < 1.25) {
        let flash =
          Math.max(0, Math.sin(Math.min(elapsed / 0.95, 1) * pi)) ** 2;
        c.save();
        c.globalAlpha = flash;
        c.fillStyle = "#fff0b039";
        c.fillRect(0, 0, W, H);
        path(
          [
            pos(791, 0),
            pos(677, 153),
            pos(736, 133),
            pos(637, 293),
            pos(695, 267),
            pos(614, 486),
          ],
          "#ffcc61",
          14,
        );
        path(
          [
            pos(791, 0),
            pos(677, 153),
            pos(736, 133),
            pos(637, 293),
            pos(695, 267),
            pos(614, 486),
          ],
          "#fff9dc",
          6,
        );
        c.restore();
      }
      glowAt(722, 262);
      player("laertes", 312, 491, 282, 0.565);
      player("telemachus", 1101, 483, 278, -0.66);
      player("sailor", 496, 519, 325, 0.676);
      player("athena", 813, 453 + 66 * turn, 388, -0.38, turn, 0, fade);
      break;
    default:
      player(ch.guide, 720, 518, 392, 0.425);
  }
  portraits.tableau(cast);
  for (const label of captions) subtitleAt(...label);
  mote();
}
