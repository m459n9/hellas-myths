"use strict";

const orchardGoals = [
  "Найдите груши · одно дерево обозначает всю посадку",
  "Укажите, каких деревьев было десять",
  "Найдите сорок деревьев, на которых растёт инжир",
  "Что отец обещал посадить в пятьдесят рядов?",
  "Вернитесь к Лаэрту в центре сада · E",
];
const treeNames = ["13 груш", "10 яблонь", "40 смоковниц", "50 рядов лоз"];
function setupLegend() {
  if (g.kind === "flight")
    Object.assign(g, {
      height: 360,
      velocity: 0,
      started: false,
      danger: 0,
      pointerHeight: null,
      checkpoint: 0,
    });
  if (g.kind === "orchard")
    for (const a of g.actors)
      a.h = a.id === "laertes" ? 2.68 : a.id === "vines" ? 2.8 : 3.68;
  if (g.kind === "council") g.actors[3].h = 1.89;
}
function legendHint(a) {
  const i = g.actors.indexOf(a);
  if (g.kind === "council")
    return a.heard
      ? "Вы уже выслушали эту сторону."
      : [
          "Орест признаёт убийство. Зачем он вернулся в Микены?",
          "Узнайте, почему за Клитемнестрой никто не гнался.",
          "Аполлон велел Оресту мстить. Готов ли он отвечать за приказ?",
          "Здесь судьи оставляют камешки для голосования.",
        ][i];
  if (g.kind === "orchard")
    return a.heard
      ? treeNames[i] + " · отец вспомнил эту посадку."
      : [
          "Отец подарил их больше, чем яблонь, но меньше, чем смоковниц.",
          "Тех деревьев, где зреют красные плоды, меньше всего.",
          "У этого дерева есть другое имя — инжир.",
          "Время сбора гроздей у каждого ряда своё.",
          "Лаэрт ждёт, что вы назовёте деревья по порядку.",
        ][i];
  return g.stageTitle;
}
function converse(a) {
  const i = g.actors.indexOf(a),
    round = insertScenes[g.kind];
  if (i < 0 || a.heard)
    return tip(a.heard ? "Уже отмечено · " + a.label : g.stageTitle);
  if (g.kind === "orchard" && i !== g.count) {
    fx("low");
    return tip(
      [
        "Сначала найдите груши.",
        "Яблонь было на три меньше, чем груш.",
        "Инжир растёт на смоковнице.",
        "Вспомните гроздья, поспевающие по очереди.",
      ][g.count] || orchardGoals[4],
    );
  }
  if (i === round.conversations.length) {
    if (i !== g.count)
      return tip("Пока рано голосовать. Выслушайте всех троих.");
    if (g.kind === "orchard") return succeed();
    return decision(
      "Последний голос",
      "Афина отдаёт голос за Ореста. Какое правило она объявляет судьям перед подсчётом?",
      [
        "При равенстве голосов осудить Ореста",
        "При равенстве голосов оправдать Ореста",
        "Передать последнее слово Эриниям",
      ],
      1,
      () => succeed(),
    );
  }
  a.heard = true;
  g.count++;
  fx("bell");
  explode(a, "#ffdd86", 12);
  if (g.kind === "council") castGesture(a, p);
  else a.label = treeNames[i];
  tell(round.conversations[i], () => {
    setState("field");
    goal(
      g.kind === "orchard"
        ? orchardGoals[g.count]
        : g.count === 3
          ? "Подойдите к урне и объявите правило голосования · E"
          : "Выслушайте стороны у подножия Ареопага · " + g.count + " / 3",
    );
    objectiveCard();
  });
}

// A continuous current flows from right to left. Holding a steady altitude is not enough.
const airRoute = (u) => 364 + 85 * Math.sin(u * 0.87) - 53 * Math.sin(u * 1.47);
const flightDuration = 18;
function flightStep() {
  let d =
    Number(keys.has("KeyS") || keys.has("ArrowDown")) -
    Number(keys.has("KeyW") || keys.has("ArrowUp"));
  if (d) {
    g.started = true;
    g.pointerHeight = null;
  }
  if (!g.started) return;
  if (g.pointerHeight !== null)
    d = clamp((g.pointerHeight - g.height) / 38, -1, 1);
  g.velocity +=
    (d * 266 + 17 * Math.sin(g.age * 3.16) - g.velocity) *
    (1 - Math.exp(-dt * 8));
  g.height = clamp(g.height + dt * g.velocity, 165, 568);
  g.age += dt;
  const drift = g.height - airRoute(g.age);
  if (Math.abs(drift) > 93) {
    g.danger += dt;
    if (g.danger >= 1.18) {
      fx("low");
      g.age = g.checkpoint;
      g.height = airRoute(g.age);
      g.danger = 0;
      g.velocity = 0;
      g.pointerHeight = null;
      tip(
        drift < 0
          ? "Воск тает. Спуститесь к золотым перьям."
          : "Перья намокли. Поднимитесь над брызгами.",
      );
    }
  } else {
    g.danger = Math.max(0, g.danger - 2 * dt);
    // Only rewind to a safe moment, never replay the fall after it has happened.
    if (g.age > 6 && g.age < 9) g.checkpoint = 6;
    if (g.age > 10 && g.age < 12) g.checkpoint = 10;
  }
  if (g.age > 14.6) g.checkpoint = 14.7;
  if (g.age >= flightDuration) {
    g.decor = g.decor.filter((a) => a.id !== "icarus");
    succeed();
  }
}
function plume(x, y, a, h, fill) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(h / 30, h / 30);
  c.beginPath();
  c.moveTo(-13, 3);
  c.bezierCurveTo(-6, -8, 10, -7, 17, -5);
  c.bezierCurveTo(12, 1, 6, 8, -13, 3);
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = 1.2;
  c.strokeStyle = "#a56835";
  c.stroke();
  path([pos(-17, 6), pos(12, -4)], "#9a5829", 1.2);
  c.restore();
}
function drawFlight() {
  const u = g.age,
    x0 = 418,
    y0 = g.height;
  const sky = c.createLinearGradient(0, 0, 0, 645);
  sky.addColorStop(0, "#335599");
  sky.addColorStop(0.51, "#ea9770");
  sky.addColorStop(0.84, "#ffd384");
  sky.addColorStop(1, "#fff4ad");
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  const sunX = 1134 - 10 * u;
  halo(sunX, 187, 298, "#ffdd79ba");
  dot(sunX, 187, 85, "#fff5b6");
  for (let i = 0; i < 14; i++) {
    const x = ((((i * 317 - u * 33 - t * 5) % 1900) + 1900) % 1900) - 180,
      y = 142 + ((i * 189) % 313);
    c.fillStyle = "#fff5ca42";
    c.beginPath();
    c.moveTo(x - 155, y + 8);
    c.bezierCurveTo(x - 61, y + 3, x - 105, y - 25, x - 38, y - 21);
    c.bezierCurveTo(x - 9, y - 71, x + 33, y - 53, x + 50, y - 12);
    c.quadraticCurveTo(x + 86, y - 24, x + 164, y + 6);
    c.fill();
  }
  for (let layer = 0; layer < 3; layer++) {
    c.beginPath();
    c.moveTo(0, 640);
    for (let x = 0; x < W + 9; x += 8) {
      let h = x + u * (24 + layer * 17) + layer * 520;
      let top =
        518 +
        layer * 38 -
        68 * Math.pow(0.5 + 0.5 * Math.sin(h * 0.0069), 2) -
        21 * Math.cos(h * 0.024) -
        7 * Math.sin(h * 0.076);
      c.lineTo(x, top);
    }
    c.lineTo(W, 635);
    c.fillStyle = ["#bd7771", "#895e76", "#434865"][layer];
    c.fill();
  }
  const water = c.createLinearGradient(0, 575, 0, H);
  water.addColorStop(0, "#54adbc");
  water.addColorStop(1, "#063458");
  c.fillStyle = water;
  c.fillRect(0, 575, W, H - 575);
  for (let j = 0; j < 192; j++) {
    let y = 577 + j * 1.23,
      x =
        ((((j * 741.86 - t * (12 + j * 0.13) + 20000) % 1610) + 1610) % 1610) -
        80;
    let w = 9 + j * 0.241;
    dot(
      x,
      y,
      w,
      Math.abs(x - sunX) < 123 + 87 * Math.sin(j * 3)
        ? "#ffe298b8"
        : "#b9faff59",
      "",
      0,
      0.058,
    );
  }
  // Scroll the same mathematical route used by the controls, so the hints stay accurate.
  for (let edge of [-1, 1]) {
    c.beginPath();
    c.moveTo(0, edge < 0 ? 0 : 655);
    for (let x = 0; x <= W; x += 12)
      c.lineTo(x, airRoute(u + (x - x0) / 182) + edge * 93);
    c.lineTo(W, edge < 0 ? 0 : 655);
    c.closePath();
    const band = c.createLinearGradient(
      0,
      edge < 0 ? 135 : 649,
      0,
      edge < 0 ? 395 : 370,
    );
    band.addColorStop(0, edge < 0 ? "#fa6e3340" : "#76dce970");
    band.addColorStop(1, "#ffffff06");
    c.fillStyle = band;
    c.fill();
    c.setLineDash([7, 14]);
    c.strokeStyle = edge < 0 ? "#ffe3a3bd" : "#bdf8ffd9";
    c.lineWidth = 2;
    c.stroke();
    c.setLineDash([]);
  }
  for (let j = Math.ceil(u * 2); j <= u * 2 + 11; j++) {
    let a = j * 0.5;
    if (a > flightDuration) continue;
    let x = x0 + (a - u) * 182,
      y = airRoute(a);
    c.save();
    c.globalCompositeOperation = "lighter";
    halo(x, y, 30, "#ffda7035");
    c.restore();
    plume(
      x,
      y,
      Math.atan2(airRoute(a + 0.1) - airRoute(a - 0.1), 36),
      31,
      "#ffe98e",
    );
  }
  const rise = clamp((u - 8.1) / 2.75, 0, 1),
    fall = clamp((u - 11.4) / 2.71, 0, 1);
  const ix = 220 + 523 * rise + 77 * fall,
    iy = airRoute(u - 0.51) * (1 - rise) + 208 * rise + 413 * fall * fall;
  const glide = sinFlight(t);
  c.save();
  c.translate(0, 92);
  portraits.tableau([
    [
      "icarus",
      ix,
      iy - 33,
      111,
      1.31,
      1 - clamp((iy - 550) / 60, 0, 1),
      0.61 + fall * 1.21,
      0,
    ],
    [
      "daedalus",
      x0,
      y0 - 20 + glide,
      139,
      0.99,
      1,
      0.55 + g.velocity * 0.00091,
      0,
    ],
  ]);
  c.restore();
  if (u < 11.45) badge("Икар", ix, Math.max(128, iy - 93));
  if (u > 10.92)
    for (let k = 0; k < 24; k++) {
      const a = u - 10.92 - k * 0.047;
      if (a < 0) continue;
      plume(
        734 - a * (81 + 18 * Math.sin(k)) + 47 * Math.cos(k * 2.3 + a),
        Math.min(587, 170 + 45 * Math.sin(k) + a * a * 34),
        k + a * 2,
        23,
        "#fff7da",
      );
    }
  if (u > 13.81 && u < 15.4)
    for (let i = 0; i < 26; i++) {
      const a = (u - 13.81) / 1.59;
      dot(
        798 + Math.cos(i * 4) * a * 139,
        583 - Math.sin(pi * a) * (7 + ((i * 17) % 71)),
        3.9 * (1 - a),
        "#e1ffff",
      );
    }
  if (g.danger > 0) {
    c.fillStyle = "rgba(147,32,16," + Math.min(0.36, g.danger * 0.31) + ")";
    c.fillRect(0, 0, W, H);
    badge(
      g.height < airRoute(u) ? "↓  Воск нагревается" : "↑  Брызги на крыльях",
      720,
      625,
      true,
    );
  } else if (!g.started)
    badge("Нажмите ↑ или ↓ либо коснитесь неба", 720, 622, true);
  else if (u > 8.35 && u < 11.8)
    badge("Дедал   ·   Икар, ниже! Воск плавится!", 720, 623);
  else if (u > 14 && u < 17.4) badge("Дедал   ·   Икар! Ответь мне!", 720, 623);
  box(355, 668, 730, 9, 5, "#172138", "#eeba69", 1.2);
  dot(357 + (726 * u) / flightDuration, 672, 7, gold);
  text("Крит", 310, 672, 18);
  text("Сицилия", 1152, 672, 18);
  $("charge").style.width = 100 * (1 - clamp(g.danger / 1.18, 0, 1)) + "%";
}
function sinFlight(v) {
  return 4 * Math.sin(v * 3.6);
}
function flightStory() {
  const lost = !!g.completed;
  bg(lost ? "sea" : "crete", 1.07, 11 * Math.sin(t * 0.21));
  c.fillStyle = lost ? "#25163199" : "#180f285f";
  c.fillRect(0, 0, W, H);
  halo(lost ? 720 : 484, 280, 309, "#ffe3af88");
  if (lost) {
    portraits.tableau([["daedalus", 713, 514, 386, -0.41, 1, 0.196, 0.67]]);
    for (let i = 0; i < 17; i++) {
      const y = (i * 61 + t * 43) % 521;
      plume(
        226 + i * 64 + 23 * Math.sin(i + y * 0.022),
        y,
        y * 0.02 + i,
        18 + (i % 3) * 6,
        "#ffebad",
      );
    }
  } else
    portraits.tableau([
      ["icarus", 1020, 502, 325, -0.62, 1, 0, 0.54],
      ["daedalus", 444, 519, 367, 0.57, 1, 0, 0.88],
    ]);
  mote();
}
function trialStory() {
  const q = clamp((t - scene.start) * 0.62, 0, 1);
  bg("court", 1.12, 9 * Math.sin(t * 0.31));
  c.fillStyle = "#110d24a0";
  c.fillRect(0, 0, W, H);
  halo(716, 307, 328, "#ffd88477");
  portraits.tableau([
    ["orestes", 292, 510, 352, 0.65, 1, 0, q],
    ["fury", 1124, 505, 329, -0.63, 1, 0.13],
    ["athena", 732, 505, 373, 0, 1, 0, 0.18 * q],
  ]);
  for (const [x, s] of [
    [456, "За оправдание"],
    [956, "За осуждение"],
  ]) {
    badge(s, x, 119);
    box(x - 21, 155, 42, 210, 20, "#180f2cca", "#eab977", 2);
    box(x - 14, 344 - 182 * q, 28, 12 + 182 * q, 13, "#ffd173");
  }
  if (q >= 0.995) badge("Голоса разделились поровну", 720, 477, true);
}

function storySelection() {
  stopFilm();
  standaloneScene = false;
  setState("selection");
  const cards = [
    [
      12,
      "sea",
      "Проведите Дедала между волнами и солнцем. Удастся ли Икару удержаться за отцом?",
      "Полёт",
    ],
    [
      16,
      "court",
      "Орест отомстил за отца, убив мать. Выслушайте обвинение и защиту вместе с Афиной.",
      "Суд",
    ],
    [
      19,
      "fields",
      "Лаэрт не узнаёт сына. Помогите Одиссею вспомнить, что росло в саду его детства.",
      "Поиск",
    ],
  ];
  $("overlay").innerHTML =
    `<div id="storiesList"><div class="cap">Эллада · Нити мифов</div><h2>Отдельные сцены</h2>
  <div class="storiesRow">${cards
    .map(([i, img, desc, tag]) => {
      const info = insertScenes[journeys[i].at(-1).kind];
      return `<button class="storyTile" onclick="enter(${i},false,true)"><img alt="" src="${file("scene-" + img + ".webp")}"><span>Глава ${roman(i)}　·　${tag}</span><strong>${info.title}</strong><p>${desc}</p><b>Играть　›</b></button>`;
    })
    .join(
      "",
    )}</div><p>Ваше место в основной истории сохранится.</p><button onclick="titleScreen()">‹　Главное меню</button></div>`;
}

function reunion() {
  const elapsed = t - scene.start,
    approach = clamp((elapsed - 0.38) / 2.2, 0, 1),
    q = approach * approach * (3 - 2 * approach);
  const arms = clamp((elapsed - 1.1) / 1.2, 0, 1);
  bg("fields", 1.13 + q * 0.037, 10 * Math.sin(t * 0.3));
  c.fillStyle = "#2c1a2ba6";
  c.fillRect(0, 0, W, H);
  halo(720, 268, 457, "#ffdc8399");
  const stride = 4 * Math.sin(approach * 6 * pi);
  portraits.tableau([
    [
      "laertes",
      515 + 158 * q,
      512 + stride,
      356,
      1.08 + 0.4 * q,
      1,
      0.035,
      arms,
    ],
    [
      "sailor",
      932 - 161 * q,
      515 - stride,
      375,
      -1.06 - 0.43 * q,
      1,
      0.062,
      arms,
    ],
  ]);
  mote();
}
