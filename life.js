"use strict";
// Living landscapes and remembered consequences.
const places = [
  "Земля и Небо",
  "Сын против отца",
  "Младенец на Крите",
  "Война за Олимп",
  "Сферы власти",
  "Жертва в Меконе",
  "Семья Прометея",
  "Пустые поля",
  "Граница миров",
  "Дар Полидекту",
  "Служба Эврисфею",
  "Путь «Арго»",
  "Афинская дань",
  "Чума в Фивах",
  "Три обещания",
  "Цена гнева",
  "Последняя ночь",
  "В плену",
  "Дорога домой",
  "Узнавание",
];
const linksToHistory = [
  "Пока нет ни дворцов, ни богов Олимпа. Следите за тем, как меняется сама земля.",
  "Крон, будущий отец Зевса, помогает собственной матери Гее.",
  "Та же Гея, которая когда-то помогла Крону, теперь спасает от него внука.",
  "Из темницы выйдут сторукие братья Крона. Их помощь решит исход войны.",
  "Зевс, Посейдон и Аид — трое спасённых Реей братьев.",
  "Прометей — сын Иапета, брата Крона. Зевсу он приходится двоюродным братом.",
  "Гермес несёт Пандору Эпиметею, брату Прометея. В следующей сцене вы увидите судьбу их детей.",
  "Кора — другое имя Персефоны. Деметра ищет дочь, которую увёз Аид, брат самой Деметры.",
  "Та самая Персефона теперь решает, может ли Эвридика вернуться к мужу.",
  "Персей — сын Данаи и Зевса. Афина поможет ему использовать дар богов.",
  "От Персея происходит Алкмена, мать Геракла. В этих подвигах герою нужны союзники.",
  "На корабле Ясона встретились Геракл и Орфей. В Колхиде к ним присоединится Медея.",
  "Медея и Ариадна — двоюродные сёстры. Теперь помощь нужна афинянину Тесею.",
  "Брат Европы Кадм основал Фивы. Эдип — один из его потомков.",
  "Зевс отправляет Гермеса к царевичу Парису. Вы увидите, как начнётся Троянская война.",
  "В начале вы Гектор, сын Приама. Затем увидите войну глазами его врага и его отца.",
  "Ахилла уже нет в живых. Исход войны зависит от хитрости Одиссея.",
  "Отплыв из Трои, Одиссей окажется в пещере сына самого Посейдона.",
  "Проклятие Полифема исполняется. Из всего флота Одиссея остаётся один корабль.",
  "Пенелопа ждёт мужа двадцать лет. Что позволит ей узнать его наверняка?",
];
function addWitness() {
  const [id] = witness[index];
  if (
    !g.memory ||
    (index === 7 && beatNo === 1) ||
    g.kind === "conjure" ||
    g.sea ||
    g.kind === "maze" ||
    g.kind === "return"
  )
    return;
  if (
    id !== p.id &&
    !g.actors.some((a) => a.id === id) &&
    !g.foes.some((a) => a.id === id)
  ) {
    const present = g.decor.find((a) => a.id === id && !a.fallen);
    if (present) {
      g.decor = g.decor.filter((a) => a !== g.memory);
      g.memory = present;
      Object.assign(present, { isEcho: true, label: names[id] });
      return;
    }
    let a = g.memory;
    a.id = id;
    a.h = 2.3;
    a.label = names[id];
    a.isEcho = true;
    let side = p.x > 6 ? -1 : 1;
    for (let [x, y] of [
      [p.x + side * 5.5, p.y + 2.6],
      [p.x - side * 4.7, p.y - 2.2],
      [p.x, p.y + 4],
      [p.x, p.y - 4],
    ]) {
      if (clearance(x, y) && g.actors.every((v) => dist(pos(x, y), v) > 3.3)) {
        a.x = x;
        a.y = y;
        break;
      }
    }
  }
}
function askStory() {
  const [id, q, answer] = witness[index];
  tell("n " + q + "|" + id + " " + answer);
  $("caption").textContent = "Вопрос к герою";
}
function speakMemory() {
  const [id, q, r] = witness[index],
    a = g.memory;
  if (!save.lore.includes(index)) save.lore.push(index);
  write();
  if (a.isEcho) {
    castGesture(p, a);
    castGesture(a, p);
  }
  let lore = extras[index][2];
  const slices = [];
  while (lore.length > 165) {
    const cut = lore.slice(0, 155).lastIndexOf(". ");
    if (cut < 40) break;
    slices.push(lore.slice(0, cut + 1));
    lore = lore.slice(cut + 2);
  }
  slices.push(lore);
  tell(
    (a.isEcho ? id + " " + r + "|" : "") +
      slices.map((s) => "n " + s).join("|"),
    () => {
      if (a.isEcho) settle(a, "Предание сохранено");
      else g.decor = g.decor.filter((o) => o !== a);
      g.memory = null;
      setState("field");
    },
  );
  $("caption").textContent = a.isEcho ? "Отголосок мифа" : "Предание";
}
function settle(a, note) {
  a.response = { at: t, note };
  castGesture(a, p);
}
function defeat(a) {
  if (!g.decor.includes(a) && !g.actors.includes(a)) g.decor.push(a);
  a.fallen = t;
  a.hit = 0;
  a.wind = 0;
  a.showRole = avatars.get(a)?.body?.role;
}
function worldLife() {
  for (const a of g.friends)
    if (a.returnTo) {
      a.x += (a.returnTo.x - 1.5 - a.x) * (1 - Math.exp(-dt * 2.2));
      a.y += (a.returnTo.y - a.y) * (1 - Math.exp(-dt * 2.2));
    }
  applyFate();
  for (const v of g.decor)
    if (v.bound && !g.actors.includes(v.bound)) {
      v.lift = Math.min(1.1, (v.lift || 0) + dt * 2);
      v.face = p.x < v.x ? -1 : 1;
    }
  if (g.kind === "sky" && !g.completed) {
    g.actors[0].lift = g.progress * 1.52;
  }
  if (g.kind === "tree" && g.progress > 0.05) {
    if (!g.sapling) {
      g.sapling = pointAt(g.actors[0].x, g.actors[0].y, "olive");
      g.decor.push(g.sapling);
    }
    g.sapling.scale = 0.13 + g.progress * 0.94;
  }
  if (g.kind === "rise" && g.effect)
    for (let a of g.decor)
      if (a.id === "rock") a.lift = -1.5 * (1 - g.progress);
  if (g.biome === "dry") ground.material.color.setRGB(0.76, 0.51, 0.37);
  if (g.kind === "year" && g.biome === "wheat") {
    skyLight.intensity = 2.25;
  }
  if (
    g.biome === "night" ||
    g.biome === "deep" ||
    g.biome === "maze" ||
    g.biome === "dusk" ||
    g.biome === "dead"
  ) {
    sun.intensity = 1.65 + 0.16 * Math.sin(t * 3.5);
  } else sun.intensity = 2.35;
  if (g.kind === "stealth" && index === 1)
    skyLight.intensity = 1.25 + 0.25 * Math.sin(t);
  else if (g.biome !== "wheat") skyLight.intensity = 1.75;
  if (g.biome === "storm")
    sun.intensity = 1.1 + Math.pow(Math.max(0, Math.sin(2 * t)), 90) * 2;
}
function ambience() {
  livingDetails();
  const drawer = (a, id) => {
    let v = screen(a.x, a.y, a.h || 1);
    sprite(id, v.x, v.y, 65);
  };
  if (g.kind === "arch") return;
  if (g.biome === "storm") {
    for (let j = 0; j < 180; j++) {
      let x = (j * 97 + 1660 - ((t * 175) % 1660)) % 1660,
        y = (j * 53 + t * 680) % 871;
      path([pos(x, y), pos(x - 9, y + 22)], "#b6efff77", 1.5);
    }
  }
  if (
    g.biome === "wheat" ||
    g.biome === "glade" ||
    g.biome === "coast" ||
    g.biome === "gold"
  ) {
    // Graceful fluttering Aegean butterflies (warm gold/ivory wings, no floating dot pairs)
    c.save();
    for (let i = 0; i < 8; i++) {
      let x = ((i * 293 + Math.sin(i * 4 + t * 0.9) * 75 + t * 24) % 1480) - 20,
        y = 220 + Math.sin(i * 1.7 + t * 0.75) * 160 + Math.cos(i * 2.3) * 90;
      let flap = 0.25 + 0.75 * Math.abs(Math.sin(t * 7.5 + i * 2.1));
      c.save();
      c.translate(x, y);
      c.rotate(Math.sin(t * 1.3 + i) * 0.35);
      c.globalAlpha = 0.72;
      c.fillStyle = i % 2 ? "#ffe8a3" : "#fff6dc";
      c.beginPath();
      c.ellipse(-5 * flap, -2, 6 * flap, 4.2, -0.5, 0, pi * 2);
      c.ellipse(5 * flap, -2, 6 * flap, 4.2, 0.5, 0, pi * 2);
      c.fill();
      c.fillStyle = "#c98e48";
      c.beginPath();
      c.ellipse(-3 * flap, 3, 3.6 * flap, 2.8, 0.4, 0, pi * 2);
      c.ellipse(3 * flap, 3, 3.6 * flap, 2.8, -0.4, 0, pi * 2);
      c.fill();
      c.restore();
    }
    c.restore();
  }
  if (["sun", "home", "snow"].includes(g.biome)) {
    for (let i = 0; i < 4; i++) {
      c.save();
      c.globalAlpha = 0.08;
      c.translate(340 * i + Math.sin(t * 0.42 + i) * 61, -100);
      c.rotate(0.4);
      c.fillStyle = "#fff6c2";
      c.fillRect(0, 0, 68 + 24 * i, 1090);
      c.restore();
    }
  }
  if (g.biome === "maze" || g.biome === "cave" || g.biome === "dead") {
    let v = screen(p.x, p.y);
    let gr = c.createRadialGradient(v.x, v.y, 155, v.x, v.y, 850);
    gr.addColorStop(0, "transparent");
    gr.addColorStop(1, "#090524ce");
    c.fillStyle = gr;
    c.fillRect(0, 0, W, H);
  }
  if (g.kind === "siren")
    for (let j = 0; j < 8; j++) {
      let v = screen(j % 2 ? -5 : 7, -6);
      text(
        "♪",
        v.x + Math.sin(j + t) * 60,
        v.y - ((j * 27 + t * 36) % 280),
        31,
        "#ffcae9",
      );
    }
  if (g.kind === "conjure" && g.friends.length)
    trace([g.friends[0], p], "#ffd275", 3);
  if (g.kind === "rise" && g.effect)
    for (let i = 0; i < 30; i++)
      glint(
        720 + Math.cos(i * 17) * g.progress * 313,
        430 + Math.sin(i * 17) * g.progress * 252,
        6,
        white,
      );
  if (g.kind === "chase")
    indicator({ ...g.pursuer, label: "Погоня", hp: true, max: 1 });
  if (g.kind === "shield" && g.raised) {
    let a = screen(p.x, p.y, 1);
    c.save();
    c.beginPath();
    c.arc(a.x + 32, a.y, 49, 0, Math.PI * 2);
    c.clip();
    dot(a.x + 32, a.y, 49, "#b4edea");
    sprite("stone", a.x + 32, a.y + 46, 85, -1);
    c.restore();
    dot(a.x + 32, a.y, 49, "transparent", gold, 4);
  }
  if (g.kind === "torch" || g.kind === "stealth") {
    for (let a of g.hazards) {
      let v = screen(a.x, a.y);
      if (g.kind === "torch") {
        for (let i = 0; i < 3; i++) {
          let x = Math.sin(t * 4 + i) * 20;
          path(
            [pos(v.x + x - 52, v.y - 20 * i), pos(v.x + x + 52, v.y - 20 * i)],
            "#daffffba",
            4,
          );
        }
      } else if (index === 1) {
        dot(v.x, v.y, 38, white, dark, 3, 0.55);
        dot(v.x, v.y, 19, "#cb3053", dark);
        dot(v.x, v.y, 9, dark);
      } else if (index === 17) {
        text("◉", v.x, v.y, 61, white);
      } else sprite(index === 15 ? "hero" : "troyan", v.x, v.y + 20, 113, -1);
    }
  }
}
function objectiveCard() {
  $("role").textContent = titleOf();
  const msg =
    g.kind === "hydra"
      ? "Лерна · Девятиголовая гидра"
      : g.foes.length
        ? "Противник · " + (g.foes[0].label || names[g.foes[0].id])
        : locationName();
  $("place").textContent = msg;
  $("side").textContent = g.stageTitle;
  $("side").title = insertScenes[g.kind]?.why || reasons[index];
}
function contextView() {
  if (!active()) return;
  if (g.crossing) return crossing.help();
  if (g.vault) return vault.help();
  if (g.lab) return labours.help();
  if (g.team) return fleece.guide();
  if (combat.help()) return;
  if (g.biome === "maze") return knossos.help();
  back = "field";
  setState("info");
  const legend = insertScenes[g.kind];
  if (legend)
    return panel(
      legend.title,
      legend.place,
      "<p>" +
        legend.why +
        "</p><p>" +
        legend.help +
        "</p><small>" +
        legend.source +
        '</small><div class="row"><button class="primary" onclick="resume()">Продолжить</button></div>',
      true,
    );
  panel(
    ch.title,
    titleOf() + " · " + locationName(),
    "<p>" +
      reasons[index] +
      "</p><p>" +
      linksToHistory[index] +
      "</p><h3>Сейчас</h3><p>" +
      g.stageTitle +
      "</p><small>" +
      ch.source +
      '</small><div class="row"><button onclick="back=\'field\';setState(\'field\');library(0,index)">Читать историю</button><button onclick="askStory()">Спросить героя</button><button class="primary" onclick="resume()">В путь</button></div>',
    true,
  );
}
function drawTitle() {
  c.drawImage(pics.cover, 0, 0, W, H);
  c.save();
  c.globalCompositeOperation = "lighter";
  halo(691, 237, 109 + Math.sin(t * 2) * 19, "#ff951c61");
  for (let i = 0; i < 68; i++) {
    let x = (i * 1597) % 1440,
      y = 810 - ((i * 127 + t * (7 + (i % 13))) % 810);
    c.globalAlpha = 0.39 + 0.32 * Math.sin(t * 1.6 + i * 7);
    glint(x, y, 1 + (i % 4), "#ffcb7b");
  }
  c.restore();
}
function aftermath() {
  g.completed = t;
  if (g.kind === "lid")
    for (let i = 0; i < 8; i++)
      g.decor.push({ ...pointAt(p.x, p.y, "mist", 1.1), escape: i });
  if (index === 7 && beatNo === 0)
    g.decor.push({ ...pointAt(p.x + 4, p.y, "dead", 3.6), under: true });
  if (g.kind === "river") {
    g.river = true;
    g.decor.push(pointAt(2, 8, "cow", 1.85));
  }
  if (g.kind === "dog" && g.friends.length) {
    const guard = g.friends[0];
    guard.returnTo = g.actors[0];
    settle(guard, "Кербер снова у врат");
  }
  if (index === 16 && beatNo === 2) {
    g.burning = true;
    for (let i = 0; i < 9; i++)
      g.decor.push({ ...pointAt(-16 + i * 4, -8.6, "flame", 3), burn: i });
  }
  if (g.kind === "follow") g.look = true;
  if (g.kind === "conjure" && g.friends.length)
    settle(g.friends[0], "Ночь и Эреб");
  if (g.kind === "share") g.decor.push(pointAt(-2, 1, "zeus", 2.7));
  if (g.kind === "lightning") g.decor.push(pointAt(10, -3, "rock", 2));
  if (g.kind === "shield" && g.actors[0]) defeat(g.actors[0]);
  if (index === 19 && beatNo === 3 && !g.decor.some((a) => a.id === "wife"))
    g.decor.push(pointAt(p.x - 3, p.y, "wife", 2.7));
}
function applyFate() {
  if (!g.completed) return;
  let q = clamp((t - g.completed) / 2.4, 0, 1);
  if (g.kind === "sky") g.actors[0].lift = 2 + q * 4;
  if (g.kind === "follow" && g.friends[0]) {
    p.face = -1;
    g.friends[0].h = Math.max(0.01, 2.5 * (1 - q));
    g.friends[0].x -= dt * 1.55;
  }
  if (index === 7 && beatNo === 0) {
    p.lift = -q * 4;
    ground.material.color.setRGB(1 - q * 0.34, 1 - q * 0.57, 1 - q * 0.75);
  }
  if (g.kind === "year")
    ground.material.color.setRGB(
      0.63 + 0.37 * q,
      0.45 + 0.55 * q,
      0.32 + 0.68 * q,
    );
  for (let a of g.decor) {
    if (a.escape !== undefined) {
      let v = (pi * a.escape) / 4;
      a.x = p.x + Math.cos(v) * q * 12;
      a.y = p.y + Math.sin(v) * q * 8;
      a.lift = q * 3;
      a.h = 1.55 - q;
    }
    if (a.under) {
      a.x = p.x + 4 - q * 3;
      a.lift = -q * 3;
    }
    if (a.burn !== undefined) a.h = 2.5 + Math.sin(t * 8 + a.burn) + q * 1.5;
  }
}
function livingDetails() {
  for (let a of g.fires || []) {
    let v = screen(a.x, a.y, 1.9 * a.s);
    const flicker = 0.88 + 0.14 * Math.sin(t * 11 + a.x);
    const sway = Math.sin(t * 6.5 + a.y) * 5 * a.s;
    halo(v.x, v.y - 4, (56 + Math.sin(t * 8 + a.x) * 9) * a.s, "#ff9d2a88");
    c.save();
    c.translate(v.x, v.y + 6 * a.s);
    c.fillStyle = "#ff6d1f";
    c.beginPath();
    c.moveTo(-12 * a.s, 0);
    c.quadraticCurveTo(-11 * a.s, -18 * a.s, sway, -31 * a.s * flicker);
    c.quadraticCurveTo(11 * a.s, -18 * a.s, 12 * a.s, 0);
    c.closePath();
    c.fill();
    c.fillStyle = "#ffd95e";
    c.beginPath();
    c.moveTo(-7 * a.s, 0);
    c.quadraticCurveTo(-6 * a.s, -12 * a.s, sway * 0.6, -21 * a.s * flicker);
    c.quadraticCurveTo(6 * a.s, -12 * a.s, 7 * a.s, 0);
    c.closePath();
    c.fill();
    c.restore();
    // Rising ember spark
    const ePhase = (t * 0.9 + a.x * 0.37) % 1;
    glint(
      v.x + Math.sin(t * 5 + a.y) * 10,
      v.y - ePhase * 44 * a.s,
      (1 - ePhase) * 4 * a.s + 1,
      "#ffe896",
    );
  }
  if (g.biome === "dead" || g.biome === "deep") {
    for (let j = 0; j < 4; j++) {
      let x = ((t * 27 + j * 375) % 1590) - 90,
        y = 291 + Math.sin(j * 7 + t * 0.6) * 174;
      c.globalAlpha = 0.18;
      sprite("ghost", x, y, 110);
      c.globalAlpha = 1;
    }
  }
  if (g.completed && g.kind === "year")
    for (let i = 0; i < 65; i++)
      glint(
        (i * 289) % 1440,
        810 - (((t - g.completed) * 124 + i * 71) % 810),
        6,
        gold,
      );
  if (g.completed && g.kind === "flood") {
    let q = clamp((t - g.completed) / 2, 0, 1);
    for (let i = 0; i < 8; i++)
      path(
        Array.from({ length: 73 }, (_, j) =>
          pos(
            j * 20,
            H - 205 * q + 37 * i + Math.sin(j * 0.27 + t * 2 + i) * 17,
          ),
        ),
        i % 2 ? "#9effffba" : "#1eb7c6df",
        44,
      );
  }
}
