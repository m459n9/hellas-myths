"use strict";
const acts = [
  [
    "cosmos",
    "gaia",
    "kron",
    "zeus",
    "Кто будет править миром?",
    "Из Хаоса возникнет мир. Три поколения богов будут делить власть. Начнём с Земли.",
  ],
  [
    "olympus",
    "fire",
    "grain",
    "singer",
    "Что боги оставили людям?",
    "Зевс получил небо, Посейдон — море, Аид — царство теней. Теперь Прометей попробует отстоять долю смертных.",
  ],
  [
    "forest",
    "wing",
    "lion",
    "ariadne",
    "На чью помощь может рассчитывать герой?",
    "От песен об Орфее перейдём к родам героев. Судьбы Персея и Геракла связаны кровью. На «Арго» сойдутся пути людей из разных сказаний.",
  ],
  [
    "troy",
    "love",
    "troyan",
    "fast",
    "Как началась война за Трою?",
    "От Фив перенесёмся к горе Иде. Троянский царевич Парис ещё пасёт стада. Вскоре к нему придут три богини.",
  ],
  [
    "sea",
    "sailor",
    "wife",
    "seaGod",
    "Можно ли вернуться домой?",
    "Война окончена. На Итаке ждут вестей об Одиссее. В морях, по которым ему предстоит пройти, властвует Посейдон.",
  ],
];
function drawAct() {
  const [bgId, first, second, third, question] = acts[ch.era],
    time = t - scene.start;
  bg(bgId, 1.09 + 0.026 * Math.sin(time * 0.27), 18 * Math.sin(time * 0.31));
  let gr = c.createLinearGradient(0, 0, 1440, 220);
  gr.addColorStop(0, "#100924fa");
  gr.addColorStop(0.43, "#130b25ef");
  gr.addColorStop(1, "#14081a2b");
  c.fillStyle = gr;
  c.fillRect(0, 0, W, H);
  const rise = (n) => 1 - Math.pow(1 - clamp((time - n) * 1.45, 0, 1), 3);
  c.save();
  const mid = 1050,
    cy = 288;
  for (let rad of [225, 240, 246]) {
    c.beginPath();
    c.arc(mid, cy, rad, 0, pi * 2);
    c.strokeStyle = "#efca8077";
    c.lineWidth = 2;
    c.stroke();
  }
  for (let j = 0; j < 32; j++) {
    const a = (j * pi) / 16 + time * 0.04;
    glint(
      mid + Math.cos(a) * 232,
      cy + Math.sin(a) * 232,
      j % 4 === 0 ? 7 : 3,
      gold,
    );
  }
  portraits.tableau([
    [third, 1241, 494, 281, -0.58, rise(0.12)],
    [second, 873, 498, 308, 0.55, rise(0.25)],
    [first, 1056, 509, 389, 0.21, rise(0)],
  ]);
  c.restore();
  mote();
  c.save();
  c.textAlign = "left";
  c.textBaseline = "middle";
  c.font = "24px Title";
  c.fillStyle = gold;
  c.fillText("АКТ  " + roman(ch.era) + "    /    V", 108, 140);
  c.font = "67px Title";
  c.fillStyle = white;
  c.fillText(eras[ch.era], 105, 228, 650);
  c.font = "23px Text";
  c.fillStyle = "#ffe2aa";
  c.fillText(question, 108, 307, 650);
  const list = chapters.filter((x) => x.era === ch.era);
  list.forEach((a, j) => {
    let x = 122 + j * 124,
      y = 416;
    if (j) path([pos(x - 105, y), pos(x - 17, y)], "#d5ac69", 2);
    dot(x, y, 23, j === 0 ? gold : "#180e26", gold, 2);
    text(
      roman(chapters.indexOf(a)),
      x,
      y + 1,
      19,
      j === 0 ? dark : white,
      "Title",
    );
  });
  c.restore();
}
function opening() {
  const act = index === 0 || chapters[index - 1].era !== ch.era;
  return [beatNo === 0 && act ? "@act" : "", step.before]
    .filter(Boolean)
    .join("|");
}
function setShot() {
  const id = scene?.line?.id;
  let actor = [p, ...g.actors, ...g.friends, ...g.decor, ...g.foes].find(
    (a) => a.id === id,
  );
  if (actor && actor !== p) {
    p.face = actor.x < p.x ? -1 : 1;
    actor.face = -p.face;
  }
  if (!actor && !g.completed && g.actors.length === 1 && !g.foes.length)
    actor = g.actors[0];
  if (actor && dist(p, actor) > 7 && actor.id !== id) actor = null;
  scene.focus = actor || p;
}
function trackShot() {
  if (g.vault?.support)
    return cameraCenter(g.vault.fruit === 3 ? 0.3 : 1.7, 1.75);
  if (g.hind && g.count === 2 && state === "field") {
    const a = g.actors[0],
      weight = 0.42 * clamp((12 - dist(p, a)) / 5, 0, 1);
    return cameraCenter(p.x + (a.x - p.x) * weight, p.y + (a.y - p.y) * weight);
  }
  if (g.geryon && active()) {
    const a = g.geryon.boss;
    return cameraCenter(p.x * 0.57 + a.x * 0.43, p.y * 0.55 + a.y * 0.45 - 0.7);
  }
  let focus = scene?.focus;
  if (
    g.kind === "hydra" &&
    state === "film" &&
    scene?.line?.id === "n" &&
    !g.completed
  )
    return cameraCenter(0, -2.35);
  if (g.lab && state !== "film") {
    const a = g.lab.lion || g.foes[0];
    if (g.kind === "hydra") return cameraCenter(p.x * 0.71, p.y * 0.55 - 3.2);
    if (g.foes.length)
      return cameraCenter(p.x * 0.7 + a.x * 0.3, p.y * 0.65 + a.y * 0.35);
  }
  if (state !== "film" || !focus) return cameraCenter(p.x, p.y);
  const far = dist(focus, p) > 9;
  const x = far ? focus.x : (p.x + focus.x) * 0.5,
    y = far ? focus.y : (p.y + focus.y) * 0.5;
  // The lower third is occupied by the dialogue.
  cameraCenter(x, y + 2.04);
}
function dressStage() {
  const instance = index + "." + beatNo;
  const swaps = {
    "0.0": [null, "eclipse"],
    0.3: ["spring"],
    1.3: ["cyprus"],
    "2.0": ["hollow"],
    "3.0": ["fetters", "fetters", "fetters"],
    4.2: ["rock"],
    6.3: ["crossroads"],
    "7.0": ["flower"],
    7.1: ["sun"],
    8.1: ["sunGate"],
    10.2: ["hoofprints", "snappedBough", "hind"],
    11.2: ["seedFurrow", "seedFurrow", "seedFurrow"],
    17.1: ["maronSkin"],
    19.3: ["oliveBed"],
    10.4: ["spring", "spring"],
    "11.0": ["islet"],
    12.3: ["sunGate"],
    12.4: ["islet"],
    "13.0": ["crossroads"],
    13.2: ["old", "hero"],
    "14.0": ["apple"],
    15.1: ["cosmosShield"],
    16.2: ["bolt"],
    "17.0": ["islet"],
    17.4: ["hollow"],
    "18.0": ["islet"],
    18.1: ["molyRoot"],
    18.2: ["old"],
    18.4: ["islet"],
    18.5: ["islet"],
    19.2: ["targetRing"],
  };
  g.actors.forEach((a, i) => {
    const replace = swaps[instance]?.[i];
    if (replace) {
      a.id = replace;
      a.float = false;
      a.scale = 1;
    }
    const size = {
      hoofprints: 0.8,
      snappedBough: 1.86,
      hind: 3.28,
      maronSkin: 1.78,
      molyRoot: 1.93,
      oliveBed: 2.23,
      cosmosShield: 2.76,
      seedFurrow: 0.91,
      sunGate: 3.7,
      cyprus: 2.8,
      islet: 3,
      skyBolt: 3.12,
      bolt: 3.7,
      breastplate: 3,
      hollow: 2.55,
      fetters: 1.8,
      flower: 2,
      apple: 2.25,
      spring: 1.2,
      targetRing: 0.55,
    };
    if (size[a.id]) a.h = size[a.id];
    if (a.id === "naos") {
      a.scale = 1;
      a.h = 4;
    }
    if (a.id === "horse") a.h = 4.2;
    if (a.id === "ship") a.h = 4;
    if (a.id === "olive") a.h = 3.9;
    if (a.id === "oliveBed") a.angle = -0.32;
    if (g.kind === "witness" || instance === "18.2") a.isWitness = true;
  });
  if (
    g.sea ||
    g.kind === "conjure" ||
    g.kind === "maze" ||
    g.kind === "return" ||
    g.kind === "silence" ||
    g.kind === "follow" ||
    g.kind === "time" ||
    g.kind === "rhythm" ||
    g.kind === "lid"
  )
    g.memory = null;

  if (g.kind === "tracks") {
    g.hind = { alert: 0, drink: true, time: 0, flee: 0 };
    g.decor.push(
      { ...pointAt(13.1, -5.85, "reedPool"), scale: 1.25, lift: 0.08 },
      {
        ...pointAt(5.38, -4.83, "reedPool"),
        scale: 0.88,
        lift: 0.11,
        angle: -0.45,
      },
    );
  }
  if (instance === "2.3")
    g.decor.push({ ...pointAt(13.16, -7.19, "creteBundle"), scale: 1.03 });
  if (instance === "19.0") {
    g.decor.push(
      pointAt(13, -6.8, "oracleLoom"),
      pointAt(9.1, -5.7, "oilLamp"),
    );
  }
  if (instance === "19.3") g.decor.push(pointAt(9.5, -8.4, "oilLamp"));
  if (instance === "18.5") g.decor.push(pointAt(17.8, 2.5, "shoreBeacon"));
  if (g.kind === "shield")
    g.decor = g.decor.map((a) => ({ ...a, id: "rock", scale: 1.3 }));
  if (g.kind === "sail" && p.id === "love") g.foam = true;
  if (g.kind === "tree")
    g.decor = g.decor.filter((a, i) => a.id !== "seaGod" || !i);
  if (instance === "5.2") g.decor = g.decor.filter((a) => a.id !== "house");
  if (instance === "10.4")
    g.decor.forEach((a) => {
      if (a.id === "house") {
        a.scale = 0.57;
        a.h = 2.6;
      }
    });
  if (instance === "1.2") g.decor.push(pointAt(p.x + 4, p.y - 3, "sky", 4));
  if (instance === "7.1") g.actors[0].float = true;
  if (instance === "14.2") g.decor.push(pointAt(-7, 5, "ariadne", 2.1));
  if (instance === "9.2") g.decor.push(pointAt(15, 4, "ariadne", 2.35));
  if (instance === "19.3") g.decor.push(pointAt(10, 4, "wife", 2.65));
  if (g.kind === "break")
    g.actors.forEach((a) =>
      g.decor.push({ ...pointAt(a.x, a.y - 1.33, "giant", 3.4), bound: a }),
    );
  if (g.kind === "judge")
    g.actors.forEach((a) => (a.face = p.x < a.x ? -1 : 1));
}
const intents = {
  conjure: [
    "Ночь скрывает первые искры света. Коснитесь её, и она пойдёт за вами.",
    "Эреб — мрак глубин. Приведите к нему Ночь, чтобы родились День и Эфир.",
  ],
  sky: [
    "Уран — звёздное Небо. Удерживайте E рядом с ним, пока он не поднимется над Землёй.",
  ],
  rise: ["Здесь Гея поднимет первый горный хребет."],
  flood: ["Из вод у подножия гор родится Понт, первозданное море."],
  stealth: [
    "Пройдите между движущимися зонами опасности. Рывок на мгновение защитит вас.",
  ],
  break: [
    "Оковы удерживают одного из трёх сторуких братьев. Разбейте их ударом.",
  ],
  tree: [
    "У скалы удерживайте E, чтобы вырастить оливу. За этот дар город выберет Афину.",
  ],
  share: [
    "Под тонким слоем жира Прометей спрячет кости. Эту долю предложите Зевсу.",
    "В неприметной оболочке спрятано мясо. Оставьте эту часть людям.",
  ],
  tracks: [
    "Ищите отпечатки копыт у края поляны.",
    "Лань задела ветку золотыми рогами.",
    "У воды можно настигнуть лань живой.",
  ],
  hydra: [
    "Пока рана открыта, позовите Иолая клавишей E. Он прижжёт её факелом.",
  ],
  wax: [
    "Закройте уши гребцу воском, чтобы он не услышал сирен.",
    "Защитите и второго гребца.",
    "После подготовки гребцов привяжите Одиссея к мачте.",
  ],
  judge: [
    "Выслушайте обещание богини. Перед выбором нужно поговорить со всеми тремя.",
  ],
  witness: [
    "Пастух из Фив знает, куда исчез младенец Лая.",
    "У вестника из Коринфа есть новости о приёмных родителях Эдипа.",
  ],
  shield: [
    "Смотрите на отражение, удерживая E. Ударьте J, когда окажетесь рядом.",
  ],
  herd: [
    "Подходите слева. Испуганные коровы бегут от вас к загону на востоке.",
  ],
  plow: ["Пройдите борозды по порядку. В каждую посейте зуб дракона."],
  bow: [
    "У метки выровняйте прицел по отверстиям секир. Нажмите J для выстрела.",
  ],
  river: ["Отведите воду реки к конюшням, чтобы течение унесло навоз."],
  follow: [
    "Не идите влево. Голос Эвридики за спиной значит, что она ещё в царстве мёртвых.",
  ],
};
const objectNotes = {
  1.3: "По преданию, морская пена вынесла Афродиту к берегу Кипра.",
  "2.0": "Здесь Рея укроет Зевса от его отца Крона.",
  2.3: "Подайте Крону камень, завёрнутый в пелёнки. Он ждёт шестого ребёнка.",
  2.4: "Дайте Крону зелье. Оно освободит пятерых старших детей Реи.",
  "7.0": "Цветок привлёк внимание Коры, пока она играла с подругами.",
  7.1: "Гелиос видит землю с высоты. Спросите, кто увёз Персефону.",
  "9.0": "Афина научит Персея пользоваться отражением щита.",
  11.1: "Без снадобья Медеи огненное дыхание быков погубит Ясона.",
  "12.0":
    "Попросите у Ариадны помощь. Войти в Лабиринт проще, чем найти дорогу назад.",
  "15.0": "У Скейских ворот Гектора ждут Андромаха и маленький Астианакт.",
  15.1: "Гефест выковал доспехи по просьбе Фетиды. Старые достались Гектору.",
  "16.0":
    "Внутри спрячется отряд. Остальные греки отплывут и затаятся у Тенедоса.",
  18.2: "Тиресий умеет пророчествовать даже после смерти. Узнайте у него дорогу на Итаку.",
  19.3: "Один из столбов ложа — живое дерево. Об этом знают только близкие Пенелопе люди.",
};
function describe(a) {
  if (insertScenes[g.kind]) return legendHint(a);
  if (a === g.memory)
    return a.isEcho
      ? witness[index][1]
      : "Откройте свиток с дополнительным преданием этой главы.";
  const notes = intents[g.kind],
    i = step.objects.findIndex((item) => item.label === a.label);
  return (
    objectNotes[index + "." + beatNo] ||
    notes?.[i] ||
    notes?.[0] ||
    g.stageTitle
  );
}
function inspectTarget(a) {
  const box = $("inspect");
  if (!a) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  const msg = describe(a);
  if (box.dataset.msg !== msg || box.dataset.label !== a.label) {
    box.dataset.msg = msg;
    box.dataset.label = a.label;
    box.querySelector("b").textContent = a.label || names[a.id];
    box.querySelector("span").textContent = msg;
  }
}
function overActor(o, m) {
  const v = screen(o.x, o.y, o.h * 0.49);
  return (
    Math.abs(m.x - v.x) < o.h * 32 * zoom + 12 &&
    Math.abs(m.y - v.y) < o.h * 39 * zoom + 24
  );
}
function nearestPoint(m) {
  return [...g.actors, ...(g.memory ? [g.memory] : []), ...g.foes]
    .filter((a) => overActor(a, m))
    .sort((a, b) => {
      let dist0 = (o) => dist(screen(o.x, o.y, o.h * 0.5), m);
      return dist0(a) - dist0(b);
    })[0];
}
function stageFX() {
  scenicMotion();
  if (g.kind === "follow") {
    let a = g.actors[0];
    if (a) {
      let v = screen(a.x, a.y, 2);
      halo(v.x, v.y, 155 + Math.sin(t * 3) * 15, "#ffeca1d9");
    }
  }
  if (g.foam || (g.sea && p.id === "chest")) {
    let v = screen(p.x, p.y);
    for (let i = 0; i < 22; i++) {
      let q = (i / 22 + t * 0.8) % 1,
        x = v.x + Math.cos(i * 7) * 55 * q - p.heading.x * 61 * q,
        y = v.y + Math.sin(i * 7) * 23 * q - p.heading.y * 45 * q;
      dot(
        x,
        y,
        5 + q * 10,
        "transparent",
        "rgba(255,255,239," + (1 - q) * 0.9 + ")",
        3,
        0.53,
      );
    }
  }
  if (g.kind === "time" && index === 1) {
    let v = screen(p.x, p.y, 1.4),
      a = -0.71 + 0.4 * meter();
    c.save();
    c.translate(v.x + 35, v.y);
    c.rotate(a);
    path([pos(0, 35), pos(0, -63)], "#6c371e", 11);
    c.beginPath();
    c.moveTo(0, -62);
    c.bezierCurveTo(67, -108, 97, -63, 72, -29);
    c.quadraticCurveTo(82, -95, 0, -43);
    c.fillStyle = "#fff4da";
    c.fill();
    c.restore();
  }
}
function locationName() {
  return placeTitle();
}
function askWitness() {
  const [id, q] = witness[index];
  back = "field";
  setState("info");
  const actor = g.memory?.isEcho;
  panel(
    actor ? names[id] : "Свиток",
    actor ? "Разговор · " + ch.title : "Предание · " + ch.title,
    '<img src="' +
      file((actor ? id : "scroll") + ".webp") +
      '" height="156"><div class="row"><button class="primary" onclick="speakMemory()">' +
      (actor ? q : "Читать предание") +
      '</button></div><div class="row"><button onclick="tell(\'n \'+reasons[index])">Как это связано с моей задачей?</button><button onclick="resume()">Уйти</button></div>',
    true,
  );
}
// A small cutaway inside the wooden horse. While the player holds still,
// the light and Helen's moving silhouette travel past the gaps in the planks.
function insideHorse() {
  c.save();
  c.fillStyle = "#130f20";
  c.fillRect(0, 0, W, H);
  const a = t * 0.58;
  for (let k = 0; k < 13; k++) {
    const y = k * 68,
      col = c.createLinearGradient(0, y, 0, y + 68);
    col.addColorStop(0, "#67382c");
    col.addColorStop(0.36, "#47232a");
    col.addColorStop(1, "#241621");
    box(-12, y, 1460, 64, 6, col, "#231322", 3);
    for (let j = 0; j < 7; j++) {
      let x = (k * 564 + j * 379) % 1470;
      path(
        [
          pos(x - 72, y + j * 7 + 8),
          pos(x - 43, y + j * 7 + 6),
          pos(x + 34, y + j * 7 + 12),
          pos(x + 168, y + j * 7 + 7),
        ],
        "#c28e5333",
        2,
      );
    }
  }
  const lightX = 720 + Math.sin(a) * 473;
  for (let x of [95, 1345, 387, 1053]) {
    box(x - 43, -20, 86, 880, 7, "#31202a", "#1c1119", 8);
    box(x - 31, -20, 44, 870, 7, "#562d24");
    for (let y of [78, 252, 531, 714]) dot(x, y, 12, "#af7850", "#1a101d", 5);
  }
  const opening = () => {
    c.beginPath();
    c.roundRect(434, 60, 572, 156, 22);
    c.clip();
  };
  box(421, 44, 598, 182, 24, "#130e1a", "#85502d", 6);
  c.save();
  opening();
  c.fillStyle = "#574265";
  c.fillRect(434, 60, 572, 156);
  c.fillStyle = "#ffac6044";
  c.fillRect(434, 126, 572, 101);
  halo(lightX, 151, 220, "#ffba54df");
  c.filter = "brightness(0.2)";
  sprite(
    "wife",
    lightX,
    360 + Math.sin(t * 5) * 5,
    277,
    Math.cos(a) > 0 ? 1 : -1,
  );
  c.restore();
  for (let i = 0; i < 4; i++)
    box(460 + 155 * i, 51, 21, 168, 4, "#241622", "#482521");
  const level = Math.min(1, g.progress / 4);
  c.save();
  c.globalAlpha = 0.13 + 0.04 * Math.sin(t * 3);
  path(
    [pos(497, 216), pos(966, 216), pos(1340, 676), pos(85, 676)],
    "#f8ab72",
    1,
    "#efa659",
  );
  c.restore();
  for (let [id, x, h, f, ph] of [
    ["hero", 308, 221, 1, 0.3],
    ["prince", 1106, 234, -1, 0.8],
    ["captain", 468, 256, 1, 0.6],
    ["sailor", 726, 304, 1, 0],
  ]) {
    shadow(x, 550, h * 0.85);
    sprite(
      id,
      x,
      546 + Math.sin(t * 3 + ph) * 4,
      h,
      f,
      Math.sin(t * 2 + ph * 8) * 0.02,
    );
  }
  halo(480 + level * 490, 462, 302, "#ffb47248");
  mote();
  c.restore();
}
function scenicMotion() {
  if (g.kind === "silence") {
    insideHorse();
    return;
  }
  const q = g.completed ? clamp((t - g.completed) / 1.45, 0, 1) : 0;
  if (g.kind === "conjure" && !g.completed) {
    for (let o of g.actors) {
      const v = screen(o.x, o.y, 1);
      halo(v.x, v.y, 149, "#9060ef3d");
      for (let j = 0; j < 12; j++) {
        const a = t * 0.85 + (j * pi) / 6,
          d = 79 + 8 * Math.sin(3 * a);
        glint(
          v.x + Math.cos(a) * d,
          v.y + Math.sin(a) * d * 0.81,
          2 + (j % 4),
          j % 2 ? "#ddbbff" : "#ffe898",
        );
      }
    }
  }
  if (g.kind === "conjure" && q) {
    let v = screen(p.x, p.y, 1.7);
    c.save();
    c.globalAlpha = 1 - q;
    halo(v.x, v.y, 200 + q * 1100, "#fff5c9");
    for (let j = 0; j < 42; j++) {
      let a = j * 2.4,
        r = q * (340 + 12 * j);
      glint(v.x + r * Math.cos(a), v.y + r * Math.sin(a), 12, gold);
    }
    c.restore();
  }
  if (g.kind === "time" && index === 17) {
    let v = screen(p.x, p.y, 1.27);
    c.save();
    c.translate(v.x + 72, v.y);
    c.rotate(-1.03 + meter() * 0.26);
    path([pos(-84, 0), pos(175, 0)], "#291121", 22);
    path([pos(-84, 0), pos(175, 0)], "#c68045", 14);
    path([pos(161, -10), pos(213, 0), pos(161, 10)], "#ff8261", 2, "#ffcb52");
    halo(185, 0, 65, "#ffa437bc");
    c.restore();
  }
  if (g.kind === "chase" || (index === 11 && beatNo === 4 && q)) {
    const v = screen(p.x, p.y, 1.2);
    c.save();
    c.translate(v.x + 44, v.y);
    c.rotate(Math.sin(t * 4) * 0.07);
    halo(0, 0, 98, "#ffb12888");
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++) {
        dot(
          j * 12 - 19 + 4 * (i % 2),
          i * 10 - 34,
          10,
          (i + j) % 2 ? "#f5b641" : "#ffdf74",
          "#ae671c",
          2,
        );
      }
    for (let i of [-1, 1]) dot(i * 23, -36, 10, "#fff4b0", "#8f521c", 3);
    c.restore();
  }
  if (g.kind === "judge" && q) {
    const o = g.actors[2];
    const v = screen(o.x, o.y, 2.9);
    halo(v.x, v.y, 108, "#ffcc4490");
    dot(v.x, v.y - 4, 20, gold, "#693426", 3);
    glint(v.x + 4, v.y - 17, 10, white);
  }
  if (g.kind === "sail" && index === 1 && q) {
    const v = screen(p.x, p.y);
    for (let i = 0; i < 25; i++) {
      let r = (46 + i * 3) * q,
        b = i * 2.4;
      const x = v.x + Math.cos(b) * r,
        y = v.y + Math.sin(b) * r * 0.6 + 22;
      if (y < v.y && Math.abs(x - v.x) < 48) continue;
      path(
        [
          pos(x, y),
          pos(x - 6, y - 12 * q),
          pos(x + 4, y - 6 * q),
          pos(x + 10, y - 19 * q),
        ],
        "#82be64",
        3,
      );
      dot(x + 10, y - 19 * q, 4 * q, i % 2 ? "#ff96a4" : "#ffe596");
    }
  }
}
