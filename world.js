"use strict";
// All distances are measured on the ground. x runs east, y south.
const T = THREE,
  geo = {},
  textures = {},
  materials = {},
  avatars = new Map();
let renderer,
  world,
  view,
  flatCamera,
  stageCamera,
  orbit = 0,
  sun,
  land,
  skyLight,
  ground,
  layer,
  zoom = 1,
  camX = 0,
  camY = 0,
  stepsFX = [],
  seed = 1;
const rand = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};
const range = (a, b) => a + rand() * (b - a);
const worlds = {
  void: ["chaos", 0x9e8dff, 0xfbafed, "Зияние Хаоса"],
  birth: ["genesis", 0xe0d5ff, 0xffcfab, "Первая суша"],
  night: ["genesis", 0x8365d2, 0x8296ff, "Под сводом Урана"],
  coast: ["shore", 0xffead6, 0xffeda3, "Берег Крита"],
  deep: ["chasm", 0x8894c1, 0x78ffee, "Тартар"],
  snow: ["summit", 0x9ad1ed, 0xffdbc2, "Вершина Олимпа"],
  sun: ["highCourt", 0xffe2cb, 0xffe4b0, "Чертоги богов"],
  wheat: ["meadow", 0xffebca, 0xfff0ac, "Элевсин"],
  dry: ["drought", 0xeb9978, 0xffbe66, "Иссохшие поля"],
  dead: ["underworld", 0x6789a0, 0x61dfeb, "Асфоделевые луга"],
  pass: ["basalt", 0x7b698f, 0xbbcff5, "Пещера горгон"],
  glade: ["grove", 0xc9d9c1, 0xf4ffaf, "Немея"],
  swamp: ["bog", 0x7bb0a0, 0xade090, "Лернейская топь"],
  gold: ["colchis", 0xc7efb1, 0xffe3ae, "Колхида"],
  red: ["palaceCourt", 0xffbb94, 0xffd790, "Кносский дворец"],
  maze: ["passage", 0x7d5b76, 0xff9056, "Лабиринт Дедала"],
  royal: ["brick", 0xffd5ac, 0xffebc2, "Фивы"],
  war: ["terrace", 0xfb9c7e, 0xffc791, "Под стенами Трои"],
  dusk: ["cityGate", 0x786da7, 0x7f96e4, "Ночная Троя"],
  den: ["limestone", 0x9283ae, 0xffad68, "Логово Немейского льва"],
  cave: ["limestone", 0x9b81a3, 0xffb573, "Пещера Полифема"],
  ocean: ["aegean", 0xd6efff, 0xffedbd, "Эгейское море"],
  storm: ["aegean", 0x999bd6, 0x6cabd8, "Море сирен"],
  home: ["palaceCourt", 0xffcb99, 0xffeba1, "Дворец Одиссея"],
};
// The chapter locations are finer grained than the terrain sets. Returning to a
// vineyard or a stretch of coast must not transport the player back to Crete.
function placeTitle() {
  if (g?.biome === "den") return worlds.den[3];
  if (insertScenes[g?.kind]) return insertScenes[g.kind].place;
  const location = [
    ["Зияние Хаоса", "Первая суша", "Первые горы", "Понт"],
    [
      "Под сводом Урана",
      "Под сводом Урана",
      "Под сводом Урана",
      "К берегам Кипра",
    ],
    ["Крит", "Пещера на Крите", "Крит", "Владения Крона", "Чертоги Крона"],
    ["Тартар", "Вершина Олимпа", "Битва с Тифоном"],
    ["Олимп", "Олимп", "Афинский акрополь"],
    ["Мекона", "Олимп", "Очаг людей"],
    ["Дом Эпиметея", "Дом Эпиметея", "Великий потоп", "У подножия Парнаса"],
    ["Нисейская равнина", "Поиски Деметры", "Дом Аида", "Элевсин"],
    ["Дом Аида", "Путь из царства мёртвых"],
    ["Остров Сериф", "Обитель горгон", "Берег Эфиопии"],
    [
      "Немея",
      "Лернейская топь",
      "Погоня за ланью",
      "Гора Эриманф",
      "Элида",
      "Озеро Стимфал",
      "Критский двор",
      "Берег Фракии",
      "Гавань Фемискиры",
      "Стада Гериона",
      "Сад Гесперид",
      "Врата Аида",
    ],
    [
      "Симплегады",
      "Колхида",
      "Поле Ареса",
      "Поле Ареса",
      "Роща Ареса",
      "Берег Фасиса",
    ],
    [
      "Кносский дворец",
      "Лабиринт Дедала",
      "Лабиринт Дедала",
      "Лабиринт Дедала",
      "Афинское побережье",
    ],
    ["Дорога в Фивы", "У ворот Фив", "Фивы"],
    ["Свадьба Пелея и Фетиды", "Гора Ида", "Авлида"],
    ["У ворот Трои", "Ахейский стан", "Под стенами Трои", "Шатёр Ахилла"],
    ["Берег Троады", "Внутри коня", "Ночная Троя"],
    [
      "От лотофагов к киклопам",
      "Пещера Полифема",
      "Пещера Полифема",
      "Пещера Полифема",
      "Пещера Полифема",
    ],
    [
      "На пути к Ээе",
      "Остров Ээя",
      "Мир мёртвых",
      "У берега Ээи",
      "Море сирен",
      "Скилла и Харибда",
    ],
    ["Дворец Одиссея", "Итака", "Пиршественный зал", "Брачная спальня"],
  ];
  return location[index]?.[beatNo] || worlds[g.biome][3];
}

// Compress the distant skyline and extend the floor of each illustrated scene
// over the area the player can actually reach. The same canvas drives the map.
function stagePainting(id) {
  const node = document.createElement("canvas"),
    q = node.getContext("2d");
  node.width = 1920;
  node.height = 1280;
  q.scale(1.5, 1.5);
  const w = 1280,
    h = node.height / 1.5;
  let roll = [...id].reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0), 47);
  const r = () =>
    (roll = (Math.imul(1664525, roll) + 1013904223) >>> 0) / 4294967296;
  function spread(name, x0, x1, y0, y1) {
    const img = pics[name];
    let u = [0, x0, x1, 1],
      v = [0, y0, y1, 1],
      dx = [0, 0.116, 0.884, 1],
      dy = [0, 0.198, 0.82, 1];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        q.drawImage(
          img,
          u[i] * img.width,
          v[j] * img.height,
          (u[i + 1] - u[i]) * img.width,
          (v[j + 1] - v[j]) * img.height,
          dx[i] * w,
          dy[j] * h,
          (dx[i + 1] - dx[i]) * w + 0.7,
          (dy[j + 1] - dy[j]) * h + 0.7,
        );
  }
  function glow(x, y, width, height, c) {
    q.save();
    q.translate(x, y);
    q.scale(width, height);
    let grad = q.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, c);
    grad.addColorStop(1, c.slice(0, 7) + "00");
    q.fillStyle = grad;
    q.fillRect(-1, -1, 2, 2);
    q.restore();
  }
  const field = ["meadow", "drought", "colchis", "bog", "slope"].includes(id);
  if (id === "aegean") {
    // Water in the centre, land only outside the sailing area. The ship's
    // footprint is wider than the player so give the coast an extra margin.
    q.drawImage(pics.argos, 0, 0, w, h);
    let sea = document.createElement("canvas");
    sea.width = node.width;
    sea.height = node.height;
    let m = sea.getContext("2d");
    m.scale(1.5, 1.5);
    const a = pics.argos;
    // Blend overlapping patches of open sea so wavelets never form mirror seams.
    m.fillStyle = "#055879";
    m.fillRect(0, 0, w, h);
    let patch = document.createElement("canvas");
    patch.width = 600;
    patch.height = 356;
    const ctx = patch.getContext("2d");
    ctx.scale(600, 356);
    const feather = ctx.createRadialGradient(0.5, 0.5, 0.18, 0.5, 0.5, 0.5);
    feather.addColorStop(0, "#fff");
    feather.addColorStop(1, "#fff0");
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        ctx.globalCompositeOperation = "source-over";
        ctx.drawImage(
          a,
          (0.274 + 0.085 * r()) * a.width,
          (0.226 + 0.12 * r()) * a.height,
          0.33 * a.width,
          0.241 * a.height,
          0,
          0,
          1,
          1,
        );
        ctx.globalCompositeOperation = "destination-in";
        ctx.fillStyle = feather;
        ctx.fillRect(0, 0, 1, 1);
        m.save();
        m.translate(
          (i * w) / 7 + 64 * (r() - 0.5),
          (j * h) / 7 + 52 * (r() - 0.5),
        );
        m.rotate((r() - 0.5) * 0.73);
        m.scale(0.88 + r() * 0.27, 0.85 + r() * 0.3);
        m.drawImage(patch, -220, -156, 440, 312);
        m.restore();
      }
    m.globalCompositeOperation = "destination-in";
    for (let axis of ["x", "y"]) {
      let fade = m.createLinearGradient(
        0,
        0,
        axis === "x" ? w : 0,
        axis === "y" ? h : 0,
      );
      let inset = axis === "x" ? 0.094 : 0.17;
      for (let [stop, opacity] of [
        [0, 0],
        [inset * 0.24, 0],
        [inset, 1],
        [1 - inset, 1],
        [1 - inset * 0.24, 0],
        [1, 0],
      ])
        fade.addColorStop(stop, "rgba(0,0,0," + opacity + ")");
      m.fillStyle = fade;
      m.fillRect(0, 0, w, h);
    }
    q.drawImage(sea, 0, 0, w, h);
    for (let i = 0; i < 68; i++)
      glow(
        w * r(),
        h * r(),
        75 + r() * 140,
        70 + r() * 120,
        r() < 0.5 ? "#00285f4f" : "#0dc4b84f",
      );
  } else if (field) {
    spread(
      id === "slope" ? "crete" : id === "bog" ? "hollows" : "fields",
      0.18,
      0.82,
      0.38,
      0.58,
    );
    let nature =
      id === "bog"
        ? ["#335655", "#739e74", "#214348", "#c1b55d"]
        : id === "drought"
          ? ["#b58341", "#e4b669", "#704533", "#e6aa44"]
          : id === "colchis"
            ? ["#c7864a", "#ebb453", "#986833", "#c2933b"]
            : ["#9caa41", "#e4bf70", "#527133", "#d7d84e"];
    q.save();
    q.beginPath();
    q.roundRect(129, 145, 1022, 570, 52);
    q.clip();
    q.fillStyle = nature[0];
    q.fillRect(0, 0, w, h);
    for (let i = 0; i < 100; i++)
      glow(
        w * r(),
        h * r(),
        85 + r() * 150,
        67 + r() * 140,
        nature[r() < 0.5 ? 2 : 3] + "a8",
      );
    if (id === "colchis") {
      q.save();
      q.translate(640, 426);
      q.rotate(-0.12);
      for (let j = -16; j <= 15; j++) {
        let y = j * 26;
        q.fillStyle = "#763b294b";
        q.fillRect(-600, y, 1200, 14);
        q.fillStyle = "#ffcb6d66";
        q.fillRect(-600, y + 12, 1200, 4);
      }
      q.restore();
    } else if (id === "bog") {
      for (let j = 0; j < 59; j++) {
        let x = w * r(),
          y = h * r(),
          k = 25 + r() * 97;
        glow(x, y, k * 1.4, k, "#17484bcc");
        glow(x, y, k, k * 0.6, "#257476cd");
        q.strokeStyle = "#8fcdaf66";
        q.lineWidth = 1.4;
        q.beginPath();
        q.ellipse(x, y, k * 0.4, k * 0.23, 0, 0.1, 2.2);
        q.stroke();
      }
    } else {
      const paths = [
        [
          [100, 555],
          [224, 369, 444, 325, 624, 421],
          [793, 502, 924, 597, 1190, 425],
        ],
        [
          [150, 145],
          [431, 170, 366, 451, 661, 407],
          [851, 379, 955, 171, 1186, 247],
        ],
        [
          [358, 747],
          [419, 583, 413, 465, 619, 412],
          [738, 387, 839, 349, 833, 143],
        ],
      ];
      q.beginPath();
      for (let [a, b, c] of paths) {
        q.moveTo(...a);
        q.bezierCurveTo(...b);
        q.bezierCurveTo(...c);
      }
      for (let i = 8; i >= 0; i--) {
        q.lineWidth = 46 + i * 12;
        q.strokeStyle = nature[1] + "4d";
        q.stroke();
      }
      for (let i = 0; i < 140; i++)
        glow(
          w * r(),
          h * r(),
          r() * 75 + 38,
          r() * 60 + 35,
          nature[r() < 0.38 ? 0 : 1] + "83",
        );
    }
    for (let i = 0; i < 25000; i++) {
      let x = w * r(),
        y = h * r(),
        k = 1 + r() * 4;
      q.fillStyle = ["#49233334", "#ffdeab5f", "#58342625", "#fff5b445"][i % 4];
      q.beginPath();
      q.ellipse(x, y, k, k * 0.51, r(), 0, 6.284);
      q.fill();
    }
    q.restore();
    // Join grass and the illustration with broken, uneven leaves / fallen stones.
    for (let i = 0; i < 1700; i++) {
      let x = 129 + 1022 * r(),
        y = 145 + 570 * r(),
        k = 5 + r() * 13;
      if (i % 2) x = (r() < 0.5 ? 129 : 1151) + 25 * (r() - 0.5);
      else y = (r() < 0.5 ? 145 : 715) + 25 * (r() - 0.5);
      q.fillStyle = nature[2];
      q.beginPath();
      q.ellipse(x, y, k, k * 0.83, r(), 0, 6.284);
      q.fill();
      q.fillStyle = nature[r() > 0.35 ? 0 : 3];
      q.beginPath();
      q.ellipse(x - 2, y - 5, k * 0.9, k * 0.72, r(), 0, 6.284);
      q.fill();
    }
  } else if (
    ["basalt", "limestone", "chasm", "summit", "terrace"].includes(id)
  ) {
    // Hexagons share perturbed vertices. Thin rims along the upper faces make
    // continuous rock strata, including the sloping shelf outside the cave.
    const cold = id === "summit",
      canyon = id === "chasm",
      sunset = id === "terrace";
    const palette = {
      basalt: ["#63576e", "#322b44", "#ba7860", "#ffc766"],
      limestone: ["#756573", "#312d4c", "#b68d76", "#ffac61"],
      summit: ["#c6d8ed", "#96abc7", "#f4fbff", "#72bad6"],
      chasm: ["#685579", "#211b3d", "#519699", "#71ffe8"],
      terrace: ["#c2886c", "#93585b", "#ecb377", "#ffd594"],
    }[id];
    let [base, crack, edge, accent] = palette;
    q.fillStyle = base;
    q.fillRect(0, 0, w, h);
    const vertices = new Map(),
      sx = cold ? 59 : 39,
      sy = cold ? 61 : 46;
    function nodeAt(i, j) {
      let k = i + " " + j;
      if (!vertices.has(k))
        vertices.set(k, [
          sx * (i / 2 + r() * 0.54 - 0.27),
          sy * (j / 2 + r() * 0.52 - 0.26),
        ]);
      return vertices.get(k);
    }
    for (let i = -2; i < 24; i++)
      for (let j = -1; j < 13; j++) {
        const x = i * 3,
          y = j * 4 + Math.abs(i % 2) * 2,
          corners = [
            [-1, -2],
            [1, -2],
            [2, 0],
            [1, 2],
            [-1, 2],
            [-2, 0],
          ].map(([a, b]) => nodeAt(x + a, y + b));
        q.beginPath();
        for (let v of corners) q.lineTo(...v);
        q.closePath();
        q.lineWidth = r() * 1.7 + 0.55;
        q.strokeStyle = crack + "8a";
        q.stroke();
        q.fillStyle =
          (r() > 0.5 ? edge : crack) +
          ["05", "16", "1c", "29"][Math.floor(r() * 4)];
        q.fill();
        q.beginPath();
        for (let k of [5, 0, 1])
          q.lineTo(corners[k][0] + 1.6, corners[k][1] + 1.8);
        q.strokeStyle = edge + "7d";
        q.lineWidth = r() * 1.75;
        q.stroke();
        if (r() > 0.66) {
          let [x, y] = corners[1];
          q.beginPath();
          q.moveTo(x, y);
          q.lineTo(x - 13, y + 7);
          q.lineTo(x - 12, y + 13);
          q.lineTo(x - 19, y + 16);
          q.strokeStyle = crack + "75";
          q.lineWidth = 1.15;
          q.stroke();
        }
      }
    for (let i = 0; i < 183; i++)
      glow(
        w * r(),
        h * r(),
        r() * 113 + 35,
        r() * 117 + 20,
        palette[i % 3] + "3d",
      );
    for (let i = 0; i < 13500; i++) {
      let x = w * r(),
        y = h * r(),
        k = 1 + r() * 2.9;
      q.fillStyle = (i % 2 ? edge : crack) + "31";
      q.fillRect(x, y, k, k * 0.65);
    }
    for (let i = 0; i < 30; i++) {
      let x = w * r(),
        y = h * r();
      if (i % 2) x = r() > 0.5 ? 116 : 1164;
      else y = r() > 0.5 ? 138 : 710;
      glow(x, y, 180, 155, crack + "7a");
      glow(x, y, 75, 83, accent + (canyon ? "b2" : "47"));
    }
    if (sunset) {
      // Painted warriors' court with an inset solar bronze seal.
      q.save();
      q.translate(640, 424);
      q.strokeStyle = "#642638ab";
      q.lineWidth = 4;
      for (let k of [32, 38, 105, 110, 134, 144]) {
        q.beginPath();
        q.arc(0, 0, k, 0, Math.PI * 2);
        q.stroke();
      }
      q.lineWidth = 2;
      for (let k = 0; k < 32; k++) {
        q.rotate(Math.PI / 16);
        q.beginPath();
        q.moveTo(42, -4);
        q.lineTo(k % 2 ? 86 : 101, 0);
        q.lineTo(42, 4);
        q.stroke();
        q.strokeRect(115, -7, 14, 14);
      }
      q.restore();
    }
  } else if (id === "chaos") {
    q.fillStyle = "#150d33";
    q.fillRect(0, 0, w, h);
    for (let i = 0; i < 138; i++)
      glow(
        w * r(),
        h * r(),
        75 + r() * 230,
        52 + r() * 120,
        ["#59359752", "#4ba6cd20", "#170931a7", "#c1429033"][i % 4],
      );
    for (let i = 0; i < 1600; i++) {
      let x = w * r(),
        y = h * r(),
        k = 0.18 + 2.6 * r() ** 7;
      q.fillStyle = i % 2 ? "#ffddaa" : "#baa6fc";
      q.beginPath();
      q.arc(x, y, k, 0, 6.29);
      q.fill();
      if (k > 2.18) glow(x, y, k * 6, k * 6, "#ffc58e7c");
    }
  } else {
    const fieldArt = {
      genesis: ["origin", 0.085, 0.911, 0.127, 0.857],
      grove: ["forest", 0.163, 0.84, 0.374, 0.873],
      shore: ["sea", 0.139, 0.84, 0.338, 0.865],
      palaceCourt: ["court", 0.114, 0.864, 0.425, 0.829],
      highCourt: ["olympus", 0.127, 0.89, 0.36, 0.866],
      underworld: ["hades", 0.143, 0.86, 0.39, 0.925],
      passage: ["labyrinth", 0.12, 0.889, 0.373, 0.928],
      cityGate: ["troy", 0.122, 0.91, 0.374, 0.887],
    };
    spread(...fieldArt[id]);
    if (id === "passage") knossos.mosaic(q, w, h);
  }
  // Make the walkable area legible at the boundary, without a HUD rectangle.
  for (let axis of ["x", "y"]) {
    let fade = q.createLinearGradient(
      0,
      0,
      axis === "x" ? w : 0,
      axis === "y" ? h : 0,
    );
    let inset = axis === "x" ? 0.132 : 0.208;
    for (let [stop, opacity] of [
      [0, 0.72],
      [inset * 0.71, 0.22],
      [inset, 0],
      [1 - inset, 0],
      [1 - inset * 0.71, 0.22],
      [1, 0.72],
    ])
      fade.addColorStop(stop, "rgba(22,9,42," + opacity + ")");
    q.fillStyle = fade;
    q.fillRect(0, 0, w, h);
  }
  return new T.CanvasTexture(node);
}
const stageClock = { value: 0 };
// The plants move around their rooted bases. Each clump is phase-shifted by
// its position so the breeze travels across the meadow instead of pulsing.
function greekMeshShader(withWind) {
  return (shader) => {
    shader.uniforms.windTime = stageClock;
    shader.vertexShader =
      "uniform float windTime;\nattribute vec3 surf;\nvarying vec3 vSurf;\nvarying float vBaseY;\nvarying vec3 vObjPos;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      vSurf = surf;
      vBaseY = position.y;
      vObjPos = position;
      ${
        withWind
          ? `#ifdef USE_INSTANCING
        float breezePhase = dot(instanceMatrix[3].xz,vec2(.41,.27)) - windTime*1.58;
        float sway = sin(breezePhase) + .36*sin(breezePhase*2.64 + position.z);
        transformed.x += min(.13, .047*position.y*position.y)*sway;
      #endif`
          : ""
      }
    `,
      );
    shader.fragmentShader =
      "varying vec3 vSurf;\nvarying float vBaseY;\nvarying vec3 vObjPos;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      vec3 gN = normalize(normal);
      vec3 gV = normalize(vViewPosition);
      vec3 gL = normalize(vec3(-.48, .74, .47));
      vec3 gH = normalize(gL + gV);
      float gDiff = dot(gN, gL) * .5 + .5;
      float gSpec = pow(max(dot(gN, gH), 0.), mix(18., 54., vSurf.x));
      float gRim = pow(1. - clamp(abs(dot(gN, gV)), 0., 1.), 2.8);
      // Subtle Mediterranean contact AO near object base and fine stone grain
      float baseAO = mix(.83, 1., smoothstep(-.08, .72, vBaseY));
      float micro = .965 + .035 * sin(vObjPos.x * 13.7 + vObjPos.z * 9.3 + vObjPos.y * 17.1);
      float metal = vSurf.x;
      float gloss = vSurf.y;
      float glow = vSurf.z;
      // Warm sunlit limestone bounce vs soft Aegean shadow tint (lifted floor for dark cave stone)
      vec3 warmTint = vec3(1.06, 1.01, .94);
      vec3 coolTint = vec3(.82, .85, .98);
      vec3 shade = mix(coolTint, warmTint, smoothstep(.22, .85, gDiff));
      vec3 lit = outgoingLight * shade * mix(1., baseAO, 1. - glow) * micro;
      // Gentle ambient floor prevents pitch-black facets on cave rocks & shaded overhangs
      lit = max(lit, diffuseColor.rgb * vec3(.17, .16, .22));
      // Metallic bronze/gold sheen + sky reflection band
      float skyRef = smoothstep(.05, .62, gN.y) * .42 + smoothstep(-.2, .25, gN.y) * .18;
      vec3 alloy = diffuseColor.rgb * (.38 + .44 * gDiff + skyRef) + gSpec * mix(vec3(1., .92, .72), diffuseColor.rgb * 1.45, .35) * 1.15;
      vec3 nonMetal = lit + gSpec * gloss * vec3(1., .95, .82) * .32;
      outgoingLight = mix(nonMetal, alloy, metal);
      // Gentle warm rim catchlight so silhouettes pop against foliage & sky
      outgoingLight += vec3(.98, .86, .66) * gRim * (0.09 + 0.22 * metal + 0.14 * gloss);
      // Restrained self-glow for turquoise springs/crystals and gilded accents
      outgoingLight += diffuseColor.rgb * glow * .32;
      // Soft shoulder compression to prevent blown-out marble/gold highlights
      outgoingLight = outgoingLight / (1. + outgoingLight * .08);
      #include <opaque_fragment>
    `,
      );
  };
}
const windShader = greekMeshShader(true);

const keel = { value: new Float32Array(4) },
  seaMotion = { value: new T.Vector2() };
function waveShader(shader) {
  shader.uniforms.keel = keel;
  shader.uniforms.seaMotion = seaMotion;
  shader.uniforms.seaTime = stageClock;
  shader.fragmentShader =
    "uniform float seaTime; uniform vec4 keel; uniform vec2 seaMotion;\n" +
    shader.fragmentShader.replace(
      "#include <map_fragment>",
      `
     vec2 uv0 = vMapUv;
     vec2 seaPt = (uv0-0.5)*vec2(55.,40.);
     float phase = seaTime*1.2;
     float ripple = sin(phase+seaPt.x*1.72+2.*sin(seaPt.y*1.77-phase*.67));
     vec2 uv1 = uv0 + vec2(.0018*ripple,.0017*sin(seaPt.y*2.23-phase+ripple));
     vec4 water = texture2D(map,uv1);
     float shine = sin(8.7*seaPt.y + 1.8*ripple+phase) * sin(.88*seaPt.x+phase);
     float foam = smoothstep(.868,.995,shine) * smoothstep(.25,1.,ripple);
     water.rgb += vec3(.23,.49,.52) * foam;
     // Thin breaking wave crests, two arms of the ship wake and the whirlpool.
     vec2 ocean = vec2(seaPt.x,-seaPt.y);
     vec2 deltaHull = ocean-keel.xy;
     float aft = -dot(deltaHull,keel.zw);
     float beam = abs(dot(deltaHull,vec2(-keel.w,keel.z)));
     float strip = abs(beam-.63-.35*aft+.11*ripple);
     float froth = (1.-smoothstep(.02,.48,strip))*smoothstep(-1.2,.1,aft)*(1.-smoothstep(1.6,6.2,aft));
     froth += .46*(1.-smoothstep(.1,.88,beam))*smoothstep(.45,1.8,aft)*(1.-smoothstep(2.,5.,aft));
     float tiny = sin(32.*seaPt.y + 2.*phase + ripple*6.)*cos(8.*seaPt.x-2.*phase);
     float swell = sin(3.6*seaPt.y-phase*1.56+ripple*1.6+.41*sin(seaPt.x+phase));
     water.rgb+=vec3(.024,.082,.111)*smoothstep(.38,1.,swell);
     water.rgb+=vec3(.65,.89,.94)*froth*seaMotion.x*(.63+.33*tiny);
     if(seaMotion.y>.5){
       float radius=length(ocean);
       float twist=sin(radius*6.+atan(ocean.y,ocean.x+.0001)*5.+phase*3.+.56*ripple);
       float curl=smoothstep(.12,.95,twist)*(1.-smoothstep(2.4,5.5,radius));
       water.rgb*=.27+.73*smoothstep(0.,3.,radius);
       water.rgb+=vec3(.33,.72,.9)*curl*(.63+.31*tiny)*smoothstep(.38,2.8,radius);
     }
     diffuseColor *= water;
  `,
    );
}
function initWorld() {
  renderer = new T.WebGLRenderer({
    canvas: $("world"),
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(save.fine ? 1.5 : 1);
  renderer.setSize(1440, 810, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  world = new T.Scene();
  stageCamera = new T.PerspectiveCamera(38, 16 / 9, 0.15, 145);
  view = flatCamera = new T.OrthographicCamera(-12, 12, 6.75, -6.75, 0.1, 110);
  sun = new T.DirectionalLight(0xffebbf, 2.35);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -19,
    right: 19,
    top: 19,
    bottom: -19,
    near: 0.1,
    far: 75,
  });
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.035;
  skyLight = new T.HemisphereLight(0xffefff, 0xffbebe, 1.75);
  world.add(sun, sun.target, skyLight);
  layer = new T.Group();
  world.add(layer);
  const surfTable = (m) => {
    if (m === 5) return [0.84, 0.65, 0.16]; // gold
    if (m === 6) return [0.76, 0.52, 0.06]; // bronze
    if (m === 22) return [0.72, 0.58, 0.04]; // steel/iron
    if (m === 27) return [0.0, 0.78, 0.34]; // turquoise water/crystal
    if (m === 16) return [0.0, 0.32, 0.04]; // jade/emerald
    if (m === 0 || m === 1 || m === 13) return [0.0, 0.2, 0.03]; // sunlit marble/ivory
    if (m === 8 || m === 9 || m === 12 || m === 30) return [0.0, 0.24, 0.0]; // terracotta/clay
    if (m === 25 || m === 26) return [0.0, 0.28, 0.1]; // amethyst/violet
    return [0.0, 0.08, 0.0];
  };
  for (let [id, [v, f]] of Object.entries(models)) {
    let pos = [],
      col = [],
      surf = [];
    for (let i = 0; i < f.length; i += 4) {
      let matIdx = f[i + 3];
      let color = new T.Color("#" + palette[matIdx]);
      // Soften overly candy-pink rose tones slightly toward natural Aegean oleander
      if (matIdx === 19 || matIdx === 20)
        color.lerp(new T.Color("#b85a62"), 0.22);
      let sf = surfTable(matIdx);
      for (let j = 0; j < 3; j++) {
        let off = 3 * f[i + j];
        pos.push(v[off], v[off + 1], v[off + 2]);
        col.push(color.r, color.g, color.b);
        surf.push(sf[0], sf[1], sf[2]);
      }
    }
    const geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geom.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    geom.setAttribute("surf", new T.Float32BufferAttribute(surf, 3));
    geom.computeVertexNormals();
    geo[id] = geom;
  }
  // Theseus forgets the promised white sail on the return from Crete.
  geo.blackSail = geo.ship.clone();
  const colors = geo.blackSail.attributes.color;
  for (let i = 0; i < colors.count; i++) {
    const shade = models.ship[1][4 * Math.floor(i / 3) + 3];
    if (shade === 8 || shade === 13) colors.setXYZ(i, 0.012, 0.008, 0.027);
  }
  geo.slab = new T.BoxGeometry(1, 1, 1);
  geo.disc = new T.CircleGeometry(1, 32);
  geo.plane = new T.PlaneGeometry(1, 1);
  // Helper to merge simple transformed low-poly parts with vertex colors & surf attribute
  const buildPropGeo = (parts) => {
    const pos = [],
      col = [],
      surf = [];
    const tmpO = new T.Object3D(),
      v = new T.Vector3();
    for (const [
      g0,
      tx,
      ty,
      tz,
      sx,
      sy,
      sz,
      rx,
      ry,
      rz,
      hex,
      sf = [0, 0.14, 0],
    ] of parts) {
      const gg = g0.index ? g0.toNonIndexed() : g0;
      const pa = gg.attributes.position;
      const c0 = new T.Color(hex);
      tmpO.position.set(tx, ty, tz);
      tmpO.rotation.set(rx, ry, rz);
      tmpO.scale.set(sx, sy, sz);
      tmpO.updateMatrix();
      for (let i = 0; i < pa.count; i++) {
        v.fromBufferAttribute(pa, i).applyMatrix4(tmpO.matrix);
        pos.push(v.x, v.y, v.z);
        col.push(c0.r, c0.g, c0.b);
        surf.push(sf[0], sf[1], sf[2]);
      }
      if (g0.index) gg.dispose();
    }
    const out = new T.BufferGeometry();
    out.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    out.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    out.setAttribute("surf", new T.Float32BufferAttribute(surf, 3));
    out.computeVertexNormals();
    return out;
  };
  // Soft rounded alpine snowbank for the Erymanthian boar trap
  geo.snowBank = buildPropGeo([
    [
      new T.SphereGeometry(1, 12, 8),
      0,
      -0.12,
      0,
      1.65,
      0.52,
      1.35,
      0,
      0,
      0,
      0xe8f4ff,
      [0, 0.36, 0.08],
    ],
    [
      new T.SphereGeometry(1, 10, 7),
      -0.9,
      -0.16,
      0.35,
      1.05,
      0.42,
      0.95,
      0,
      0,
      0,
      0xd7ebfc,
      [0, 0.34, 0.06],
    ],
    [
      new T.SphereGeometry(1, 10, 7),
      0.85,
      -0.14,
      -0.25,
      1.15,
      0.44,
      0.92,
      0,
      0,
      0,
      0xf2f9ff,
      [0, 0.38, 0.08],
    ],
  ]);
  materials.mesh = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  materials.mesh.onBeforeCompile = greekMeshShader(false);
  materials.mesh.customProgramCacheKey = () => "hellas-mesh";
  materials.leaf = materials.mesh.clone();
  materials.leaf.onBeforeCompile = windShader;
  materials.leaf.customProgramCacheKey = () => "hellas-leaf";
  materials.shade = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.29,
    depthWrite: false,
    color: 0x241331,
  });
}
function getTexture(id) {
  if (id === "basalt" && index === 6) id = "meadow";
  if (textures[id]) return textures[id];
  let tex;
  if (pics[id]) tex = new T.Texture(pics[id]);
  else if (id !== "brick") tex = stagePainting(id);
  else {
    let el = document.createElement("canvas");
    el.width = 2048;
    el.height = 1536;
    let q = el.getContext("2d"),
      colors = ["#d29c7d", "#885e58", "#935041"];
    q.fillStyle = colors[1];
    q.fillRect(0, 0, 2048, 1536);
    for (let j = 0; j < 20; j++)
      for (let i = -1; i < 23; i++) {
        let x = i * 92 + (j % 2) * 46,
          y = j * 78;
        q.fillStyle = colors[0];
        q.beginPath();
        q.roundRect(x + 1, y + 1, 90, 76, range(2, 7));
        q.fill();
        q.fillStyle = "rgba(68,28,61," + rand() * 0.145 + ")";
        q.fill();
        q.fillStyle = "rgba(255,250,232,.34)";
        q.fillRect(x + 5, y + 1, 82, 2);
      }
    {
      q.save();
      q.translate(1024, 768);
      q.strokeStyle = colors[2];
      q.lineWidth = 8;
      for (let radius of [82, 102, 217, 264, 274]) {
        q.beginPath();
        q.arc(0, 0, radius, 0, 2 * pi);
        q.stroke();
      }
      for (let i = 0; i < 32; i++) {
        q.rotate(pi / 16);
        q.beginPath();
        q.moveTo(104, 0);
        q.lineTo(i % 2 ? 172 : 211, 14);
        q.lineTo(100, 22);
        q.stroke();
        q.strokeRect(228, -12, 23, 23);
      }
      q.restore();
    }
    for (let i = 0; i < 29000; i++) {
      q.fillStyle = rand() > 0.5 ? "#fff3" : "#49224220";
      q.fillRect(rand() * 2048, rand() * 1536, rand() * 5, rand() * 4);
    }
    tex = new T.CanvasTexture(el);
  }
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return (textures[id] = tex);
}
function elevation(x, y) {
  if (!g || g.flat) return 0;
  return (
    0.35 * Math.cos(0.26 * x + 0.14 * y) +
    0.43 * Math.sin(0.34 * y) +
    0.18 * Math.sin(0.64 * x - 0.23 * y)
  );
}
function prop(id, x, y, s = 1, a = 0, z = 0, group = land) {
  const ob = new T.Mesh(geo[id], materials.mesh);
  ob.castShadow = ob.receiveShadow = true;
  ob.position.set(x, elevation(x, y) + z, y);
  ob.scale.setScalar(s);
  ob.rotation.y = a;
  group.add(ob);
  return ob;
}
function terrain(biome) {
  let [texture, tint, light] = worlds[biome];
  if (g.kind === "beast" && biome === "glade") texture = "meadow";
  if (index === 6 && biome === "pass") {
    texture = "meadow";
    tint = 0xe3dbb2;
    light = 0xffeacb;
  }
  seed = (index + 4) * 137 + biome.length * 11;
  if (land) {
    world.remove(land);
    land.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
    });
    ground.geometry.dispose();
    if (ground.material.map.isCanvasTexture) {
      ground.material.map.dispose();
      for (let key in textures)
        if (textures[key] === ground.material.map) delete textures[key];
    }
    ground.material.dispose();
  }
  land = new T.Group();
  world.add(land);
  g.biome = biome;
  g.walls = [];
  g.obstacles = [];
  g.flat =
    g.kind === "vault" ||
    g.kind === "beast" ||
    g.kind === "hydra" ||
    ![
      "glade",
      "deep",
      "gold",
      "wheat",
      "dry",
      "swamp",
      "birth",
      "night",
    ].includes(biome);
  g.sea = texture === "aegean";
  world.background = new T.Color(tint).multiplyScalar(0.27);
  sun.color.set(light);
  skyLight.color.set(tint);
  skyLight.groundColor.set(0xad99ae);
  let geometry = new T.PlaneGeometry(55, 40, 84, 64);
  geometry.rotateX(-pi / 2);
  let a = geometry.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getZ(i);
    a.setY(i, elevation(x, y));
    // A wider flat marsh keeps the edge of the painting out of the boss shot.
    if (biome === "swamp" && g.kind === "hydra") {
      a.setX(i, x * 1.48);
      a.setZ(i, y * 1.67);
      continue;
    }
    if (Math.abs(x) > 27.49) a.setX(i, x * 3.2);
    if (Math.abs(y) > 19.99) a.setZ(i, y * 3.2);
  }
  geometry.computeVertexNormals();
  ground = new T.Mesh(
    geometry,
    new T.MeshLambertMaterial({
      map: getTexture(texture),
      color: new T.Color(tint).lerp(new T.Color(0xffffff), 0.78),
    }),
  );
  if (g.sea) ground.material.onBeforeCompile = waveShader;
  else if (
    [
      "wheat",
      "coast",
      "glade",
      "sun",
      "royal",
      "gold",
      "home",
      "snow",
      "red",
      "war",
      "dry",
      "birth",
    ].includes(biome)
  )
    ground.material.onBeforeCompile = cinematography.sunbeams;
  ground.receiveShadow = true;
  land.add(ground);
  let objects = [];
  function put(id, x, y, s = 1, a = 0) {
    objects.push([id, x, y, s, a]);
  }
  const flora =
    index === 6 && biome === "pass"
      ? ["pine rock", "grass herbs"]
      : {
          birth: ["rose crystal", "herbs bloom"],
          night: ["rose crystal", "herbs"],
          coast: ["olive pine", "bloom grass"],
          glade: ["olive pine", "grass bloom herbs"],
          dry: ["deadwood", "corn"],
          wheat: ["olive pine", "corn bloom"],
          gold: ["pine olive", "corn"],
          swamp: ["deadwood rock", "herbs grass"],
          deep: ["lava rock", "ice"],
          dead: ["deadwood", "herbs"],
          pass: ["rock crystal", "rock"],
          cave: ["rock", "rock"],
          snow: ["rock ice", "ice"],
        }[biome];
  // Put trunks, buildings and steep rocks behind the navigable area. No random
  // overlap with interactables or passages, even after a chapter changes actor.
  if (flora) {
    let [canopy, plants] = flora.map((set) => set.split(" "));
    const pick = (set) => set[Math.floor(rand() * set.length)];
    for (let i = 0; i < 14; i++) {
      const side = i % 2 ? 1 : -1,
        x = side * range(21.7, 22.85),
        y = -10 + 3.65 * Math.floor(i / 2) + range(-0.3, 0.3);
      if (!["coast", "glade"].includes(biome) || i % 3 === 0)
        put(pick(canopy), x, y, range(0.55, 0.9), rand() * 6);
    }
    for (let i = -4; i <= 4; i++) {
      if (
        ["coast", "glade"].includes(biome) ||
        (!i && ["dead", "snow"].includes(biome))
      )
        continue;
      put(
        pick(canopy),
        4.38 * i + range(-0.55, 0.55),
        range(-14.3, -13.1),
        range(0.75, 1.15),
        rand() * 6,
      );
    }
    for (let j = 0; j < 143; j++) {
      let x = range(-20, 20),
        y = range(-11.5, 11.5);
      if (j % 2) x = (j % 4 === 1 ? 1 : -1) * range(19.68, 21.3);
      else y = (j % 4 === 0 ? 1 : -1) * range(11.47, 12.98);
      put(pick(plants), x, y, range(0.43, 0.96), rand() * 6);
    }
    if (
      [
        "wheat",
        "dry",
        "gold",
        "glade",
        "birth",
        "night",
        "swamp",
        "coast",
        "pass",
        "cave",
        "snow",
      ].includes(biome)
    ) {
      for (let j = 0; j < 52; j++) {
        const x = range(-18.8, 18.8),
          y = range(-10.5, 10.5);
        if (Math.abs(x) < 4 && Math.abs(y) < 4) continue;
        const id = pick(plants);
        for (let k = 0; k < 3; k++)
          put(
            id,
            x + range(-0.67, 0.67),
            y + range(-0.48, 0.48),
            range(0.18, 0.41),
            rand() * 6,
          );
      }
    }
  }
  if (biome === "swamp" && g.kind === "hydra") {
    for (let i = -10; i <= 10; i++) {
      const x = 2.15 * i,
        y = -16.4 + 1.7 * Math.cos(i * 1.64);
      put("rock", x, y, 1.5 + rand() * 1.35, rand() * 6);
      if (i % 2 === 0)
        put("deadwood", x + 0.9, y - 1, 1.5 + rand(), rand() * 3);
      put("grass", x + 0.39, y + 1.7, 1.54);
    }
  }
  if (biome === "maze") knossos.build(put);
  if (["sun", "home", "red", "royal", "war", "dusk", "maze"].includes(biome)) {
    for (let side of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const x = side * 21.36,
          y = -10.8 + i * 4.35;
        put(
          biome === "red" || biome === "maze" ? "minoan" : "pillar",
          x,
          y,
          0.97,
        );
        if (i % 2 === 0) put("brazier", x, y + 1.54, 0.72);
      }
    for (let x of [-6.2, 6.2]) put("brazier", x, -12.35, 0.82);
  }
  if (biome === "cave") {
    for (let i = 0; i < 7; i++)
      put(
        "sheep",
        -14 + i * 3.8,
        range(9, 10.6),
        range(0.71, 0.93),
        rand() * 6,
      );
    put("brazier", -7, -12, 0.8);
    put("brazier", 8, -12, 0.8);
  }
  if (biome === "deep") {
    for (let x of [-17, -11, -6, 6, 11, 17]) put("lava", x, -11.95, 1.6);
  }
  if (biome === "snow") put("naos", 0, -14.4, 0.83);
  if (["war", "dusk", "royal"].includes(biome)) {
    put("gate", 0.7, -12.36, 1.09);
    for (let i = -20; i < 20; i += 2.3)
      if (Math.abs(i - 1) > 3) wall(i, -11.78, 2.26, 1.8, 1.7);
  }
  g.fires = objects
    .filter((a) => a[0] === "brazier")
    .map(([, x, y, s]) => ({ x, y, s }));
  for (let id of new Set(objects.map((a) => a[0]))) {
    const all = objects.filter((e) => e[0] === id);
    const moving = [
      "corn",
      "bloom",
      "grass",
      "herbs",
      "olive",
      "pine",
      "rose",
    ].includes(id);
    const inst = new T.InstancedMesh(
      geo[id],
      moving ? materials.leaf : materials.mesh,
      all.length,
    );
    const obj = new T.Object3D();
    all.forEach(([, x, y, s, a], i) => {
      obj.position.set(
        x,
        elevation(x, y) + (id === "labCoping" ? 1.29 : -0.08),
        y,
      );
      obj.rotation.y = a;
      obj.scale.setScalar(s);
      obj.updateMatrix();
      inst.setMatrixAt(i, obj.matrix);
    });
    inst.castShadow = inst.receiveShadow = true;
    land.add(inst);
  }
  dressLandscape(biome);
}
function wall(x, y, w, h, z = 1.14) {
  g.walls.push({ x, y, w, h });
  const maze = g.biome === "maze";
  for (let [height, level, mat] of [
    [z, z * 0.5, maze ? 0x79404b : 0x946965],
    [0.14, z, maze ? 0xe29956 : 0x673c49],
    [0.09, z + 0.14, maze ? 0xffd98d : 0xd69b73],
  ]) {
    const surface = (materials[mat] ??= new T.MeshLambertMaterial({
      color: mat,
    }));
    const m = new T.Mesh(geo.slab, surface);
    m.castShadow = m.receiveShadow = true;
    m.position.set(x, level, y);
    m.scale.set(w, height, h);
    land.add(m);
  }
  if (!maze) {
    for (let offset of [-0.58, 0.58]) {
      const m = new T.Mesh(geo.slab, materials[0x946965]);
      m.scale.set(0.85, 0.62, h * 0.66);
      m.castShadow = m.receiveShadow = true;
      m.position.set(x + offset, z + 0.49, y);
      land.add(m);
    }
  }
}
// Signed distance in the prop's local axes. Old saves may start inside a
// newly solid prop, so always allow steps which reduce penetration.
function clearOfProps(x, y) {
  for (const b of g.props || []) {
    const gap = (mx, my) => {
      const dx = mx - b.x, dy = my - b.y;
      const u = Math.abs(dx*b.cos - dy*b.sin) - b.w;
      const v = Math.abs(dx*b.sin + dy*b.cos) - b.d;
      return Math.min(Math.max(u,v),0) + Math.hypot(Math.max(u,0),Math.max(v,0));
    };
    const next = gap(x, y);
    if (next < .36 && next <= gap(p.x, p.y)) return false;
  }
  return true;
}
function clearance(x, y) {
  return (
    (!g.lab || labours.pass(x, y)) &&
    (g.biome !== "maze" || knossos.pass(x, y)) &&
    Math.abs(x) < 20 &&
    Math.abs(y) < 11.45 &&
    !g.walls.some(
      (w) =>
        Math.abs(x - w.x) < w.w / 2 + 0.43 &&
        Math.abs(y - w.y) < w.h / 2 + 0.43,
    )
  );
}
function cameraCenter(x, y, snap = false) {
  if (snap) orbit = 0;
  let amount = snap ? 1 : 1 - Math.exp(-dt * 8);
  camX += (x - camX) * amount;
  camY += (y - camY) * amount;
}
function screen(x, y, h = 0) {
  let v = new T.Vector3(x, elevation(x, y) + h, y).project(view);
  return { x: (1 + v.x) * 720, y: (1 - v.y) * 405 };
}
function groundPoint(m) {
  let ray = new T.Raycaster();
  ray.setFromCamera(new T.Vector2(m.x / 720 - 1, 1 - m.y / 405), view);
  let v = ray.intersectObject(ground)[0]?.point;
  return v ? pos(v.x, v.z) : pos(p.x, p.y);
}
function display(a) {
  let id = a.id;
  let rec = avatars.get(a);
  if (rec && rec.id !== id) {
    unshow(a);
    rec = null;
  }

  let dim = a.h || 2.35;
  if (!rec) {
    const body = buildFigure(a),
      wild = body ? null : makeWild(a);
    let obj;
    if (body || wild) {
      obj = (body || wild).base;
      layer.add(obj);
    } else if (id === "scroll") {
      obj = new T.Group();
      layer.add(obj);
      const base = prop("altar", 0, 0, .61, 0, 0, obj);
      base.position.y = -.01;
      const papyrus = prop(id, 0, 0, .94, 0, 0, obj);
      papyrus.position.set(0, .61, .18);
      papyrus.rotation.x = -.32;
    } else if (geo[id])
      obj = prop(
        id === "ship" && index === 12 ? "blackSail" : id,
        0,
        0,
        1,
        0,
        0,
        layer,
      );
    else {
      let tex = getTexture(id),
        mat = new T.MeshBasicMaterial({
          map: tex,
          alphaTest: 0.36,
          side: T.DoubleSide,
        });
      obj = new T.Mesh(geo.plane, mat);
      layer.add(obj);
      obj.castShadow = true;
      if (a === p) {
        mat.depthTest = false;
        mat.transparent = true;
        obj.renderOrder = 5;
      }
    }
    let shade = new T.Mesh(geo.disc, materials.shade);
    shade.rotation.x = -pi / 2;
    layer.add(shade);
    rec = { id, obj, shade, body, wild };
    avatars.set(a, rec);
  }
  const { obj, shade } = rec;
  let z = elevation(a.x, a.y),
    b = a === p && p.running ? Math.abs(Math.sin(p.stride)) * 0.18 : 0;
  obj.position.set(a.x, z + (a.lift || 0), a.y);
  if (rec.body) poseFigure(a, rec.body, dim);
  else if (rec.wild) playWild(a, rec.wild, dim);
  else if (geo[id]) {
    const ratio = { house: 0.72, gate: 0.83, horse: 0.78, naos: 0.61 }[id] || 1;
    obj.scale.setScalar((a.scale || 1) * ratio);
    obj.rotation.y = a.angle || 0;
    if (id === "flame" || id === "mist") {
      const wave = t * 4.7 + a.x;
      obj.rotation.y = orbit + 0.52 * Math.sin(wave * 0.37);
      obj.scale.setScalar(dim * 0.82);
      obj.scale.y *= 1 + 0.17 * Math.sin(wave);
      if (id === "mist") obj.position.y += 0.24 * Math.sin(wave * 0.62);
    }
    if (id === "ship") {
      obj.position.y += 0.07 * Math.sin(t * 3) - 0.19;
      obj.rotation.z = 0.033 * Math.sin(t * 2);
      obj.rotation.x = 0.05 * Math.cos(t * 3);
    }
  } else {
    let sw = a === p ? p.swing : 0;
    obj.quaternion.copy(view.quaternion);
    obj.rotateZ(
      (a.face || 1) * (-sw * 0.82 + (a.wind > 0 ? 0.12 : 0)) +
        (b ? 0.052 * Math.sin(p.stride) : 0),
    );
    const h = dim * (1 + 0.01 * Math.sin(t * 3 + a.x));
    obj.scale.set(((a.face || 1) * h * pics[id].width) / pics[id].height, h, 1);
    let up = new T.Vector3(0, 0.47 * h, 0).applyQuaternion(view.quaternion);
    obj.position.add(up);
    obj.position.y += b + (a.float ? 0.13 * Math.sin(t * 3.2) + 0.25 : 0);
    obj.material.color.set(a.hit > 0 ? 0xff8665 : 0xffffff);
  }
  // Keep the defeated figure on the ground until the scene changes.
  if (a.fallen !== undefined) {
    const fall = clamp((t - a.fallen) / 0.74, 0, 1),
      q = fall * fall * (3 - 2 * fall);
    obj.rotation.z = (a.x < p.x ? 1 : -1) * q * 1.46;
    obj.position.y += 0.19 * q;
    if (rec.body) rec.body.joints.torso.rotation.x += 0.22 * q;
    if (rec.wild) obj.scale.y *= 1 - 0.54 * q;
  } else if (a.response && rec.body) {
    const q = clamp((t - a.response.at) / 1.1, 0, 1);
    rec.body.joints.head.rotation.x += 0.27 * Math.sin(Math.PI * q);
    rec.body.joints.torso.rotation.x += 0.13 * Math.sin(Math.PI * q);
  }
  shade.position.set(a.x, z + 0.045, a.y);
  shade.scale.set(dim * 0.36, dim * 0.2, 1);
}
function unshow(a) {
  let o = avatars.get(a);
  layer.remove(o.obj, o.shade);
  if (o.body) o.body.mat.dispose();
  else if (o.wild) freeWild(o.wild);
  else if (!geo[o.id]) o.obj.material.dispose();
  avatars.delete(a);
}
function renderWorld() {
  const list = new Set([p, ...g.actors, ...g.decor, ...g.foes, ...g.friends]);
  for (let a of avatars.keys()) if (!list.has(a)) unshow(a);
  const speaking = state === "film" && !scene?.full && !scene?.movie;
  view = save.flat ? flatCamera : stageCamera;
  const overview =
    g.kind === "hydra" && speaking && scene?.line?.id === "n" && !g.completed;
  const angle = g.vault?.support
    ? 0.38
    : overview
      ? 0.57
      : g.lab && !speaking
        ? 0.68
        : g.sea
          ? 0.726
          : g.biome === "maze"
            ? 0.83
            : speaking
              ? 0.51
              : 0.59;
  if (active() && !save.flat && !g.vault?.support)
    orbit += dt * 1.55 * (Number(keys.has("KeyZ")) - Number(keys.has("KeyX")));
  if (save.flat) orbit = 0;
  let zoomTo = g.vault?.support
    ? 1.39
    : (overview
        ? 0.85
        : g.lab && !speaking
          ? g.kind === "hydra"
            ? 0.8
            : 1
          : g.sea
            ? 0.79
            : g.biome === "maze"
              ? 0.92
              : speaking
                ? 1.48
                : 1.12) * save.view;
  // Fit both fighters in the safe area, even after turning the camera.
  // Preserve the player's preferred zoom whenever it leaves room for both.
  if (active() && g.battle && g.foes.length) {
    const enemy = g.battle.a;
    const dx = enemy.x - p.x, dz = enemy.y - p.y;
    const across = Math.abs(dx * Math.cos(orbit) - dz * Math.sin(orbit));
    const depth = Math.abs(dx * Math.sin(orbit) + dz * Math.cos(orbit));
    zoomTo = Math.min(zoomTo, 18 / (across + 3.5), 11.4 / (depth + 7));
  }
  zoom += (zoomTo - zoom) * (1 - Math.exp(-dt * 6));
  view.zoom = zoom;
  view.updateProjectionMatrix();
  const limX = 27.4 - 12 / zoom,
    limY = 19.9 - 6.75 / zoom / angle;
  let x = clamp(camX, -limX, limX),
    y = clamp(camY - 0.8, -limY, limY);
  const radius = save.flat ? 42 : 6.75 / Math.tan((19 * pi) / 180);
  const d = Math.sqrt(1 - angle * angle) * radius;
  if (!save.flat) {
    x = camX - Math.sin(orbit) * 0.73;
    y = camY - Math.cos(orbit) * 0.73;
  }
  view.position.set(
    x + Math.sin(orbit) * d,
    angle * radius,
    y + Math.cos(orbit) * d,
  );
  world.fog = save.flat
    ? null
    : world.fog || new T.Fog(world.background, 28, 52);
  if (world.fog) world.fog.color.copy(world.background);
  let lift = 0;
  // Keep both opponents in the shot while Theseus sizes up the charge.
  if (!save.flat && g.kind === "bull" && g.foes.length) {
    const a = g.foes[0];
    if (speaking) {
      g.faceoff = 1;
      g.duelShot = {
        x: (p.x + a.x) / 2,
        y: (p.y + a.y) / 2,
        turn:
          -Math.atan2(a.y - p.y, a.x - p.x) +
          0.12 * Math.sin((t - scene.start) * 0.65),
      };
    } else g.faceoff = Math.max(0, (g.faceoff || 0) - dt * 2.12);
    if (g.faceoff) {
      const q = g.faceoff * g.faceoff * (3 - 2 * g.faceoff),
        shot = g.duelShot;
      view.position.x +=
        (shot.x + 10.1 * Math.sin(shot.turn) - view.position.x) * q;
      view.position.z +=
        (shot.y + 10.1 * Math.cos(shot.turn) - view.position.z) * q;
      view.position.y += (5.45 - view.position.y) * q;
      x += (shot.x - x) * q;
      y += (shot.y - y) * q;
      lift = 1.29 * q;
      view.zoom += (0.79 - view.zoom) * q;
      view.updateProjectionMatrix();
    }
  }
  view.lookAt(x, lift, y);
  view.updateMatrixWorld();
  cinematography.compose(speaking, view, x, y, lift);
  cinematography.lighting();
  sun.position.set(x - 14, 25, y - 12);
  sun.target.position.set(x, 0, y);
  for (let a of list) display(a);
  stageClock.value = t;
  if (g.sea) {
    keel.value.set([p.x, p.y, p.heading?.x ?? 1, p.heading?.y ?? 0]);
    seaMotion.value.set(
      p.id === "ship" ? (p.running ? 1 : 0.18) : 0,
      g.kind === "whirl" && !g.barrage ? 1 : 0,
    );
  }
  animateLandscape();
  scenery.draw();
  geryon.pose();
  enactments3d.draw();
  optics.draw(
    world,
    view,
    g.sea
      ? "sea"
      : g.biome === "void"
        ? "void"
        : ["den", "deep", "maze", "dusk", "cave", "dead"].includes(g.biome)
          ? "night"
          : "sun",
  );
}
