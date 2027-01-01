"use strict";
const $ = (id) => document.getElementById(id),
  canvas = $("ink"),
  ctx = canvas.getContext("2d");
const pics = {},
  music = new Audio(file("lyre.mp3")),
  keys = new Set(),
  W = 1440,
  H = 810,
  pi = Math.PI;
const clamp = (n, l, r) => Math.max(l, Math.min(n, r)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const roman = (i) =>
  [
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI",
    "XII",
    "XIII",
    "XIV",
    "XV",
    "XVI",
    "XVII",
    "XVIII",
    "XIX",
    "XX",
  ][i];
const pos = (x, y) => ({ x, y }),
  icon = (id) => '<img src="' + file(id + ".webp") + '" alt="">';
let save = {
    index: 0,
    done: [],
    lore: [],
    stages: {},
    view: 1,
    fine: (window.devicePixelRatio || 1) > 1,
    sound: true,
    easy: false,
    talk: false,
  },
  persistent = true;
try {
  Object.assign(save, JSON.parse(localStorage.getItem("hellas-journey-2")));
} catch {
  persistent = false;
}
// v3.8 had eight episodes. Translate once, also when reading a manual slot.
function migrateLabours(data) {
  if (data.laboursVersion === 12) return data;
  const stage = data.stages?.[10];
  if (stage && Number.isInteger(stage.step)) {
    stage.step = [0, 1, 2, 4, 5, 9, 10, 11][stage.step] ?? stage.step;
    if (stage.riddle?.where === "10:3") stage.riddle.where = "10:4";
  }
  data.laboursVersion = 12;
  return data;
}
migrateLabours(save);
// Reading and standalone scenes stay open. Campaign entry follows completed chapters.
function availableChapter(i) {
  return (
    !!save.stages[i] ||
    save.done.includes(i) ||
    chapters.slice(0, i).every((_, j) => save.done.includes(j))
  );
}
function chapterButton(i, label, restore = false) {
  return availableChapter(i)
    ? `<button class="primary" onclick="enter(${i},${restore})">${label}</button>`
    : `<small>В кампании сначала пройдите главу ${roman(chapters.findIndex((_, n) => !save.done.includes(n)))}. Читать можно в любом порядке.</small>`;
}
function write() {
  try {
    localStorage.setItem("hellas-journey-2", JSON.stringify(save));
    return true;
  } catch {
    persistent = false;
    return false;
  }
}
let index,
  ch,
  state = "load",
  back,
  p,
  g,
  t = 0,
  dt = 0,
  last,
  context,
  audioOn = false,
  tipTimer,
  auto = false,
  scene,
  actionAt = 0;
let held = false,
  styleScale,
  bookIndex,
  mouse,
  shake = 0;
music.loop = true;
music.volume = 0;
function fit() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  styleScale = scale;
  $("game").style.transform = "scale(" + scale + ") translate(-50%,-50%)";
  document.body.style.backgroundSize = "cover";
}
addEventListener("resize", fit);
fit();
function sound() {
  $("sound").classList.toggle("off", !save.sound);
  if (!save.sound) {
    score.mute();
    return;
  }
  if (audioOn) score.mix(true);
}
function unlock() {
  if (audioOn) return;
  audioOn = true;
  try {
    context = new AudioContext();
  } catch {}
  sound();
}
function fx(type) {
  if (!context || !save.sound || save.effects === 0) return;
  let ac = context,
    now = ac.currentTime,
    o = ac.createOscillator(),
    v = ac.createGain();
  const [f, z, d, kind = "sine"] = {
    swipe: [340, 45, 0.12, "triangle"],
    hit: [135, 34, 0.2, "sawtooth"],
    dash: [490, 130, 0.13],
    win: [520, 1040, 0.35],
    bell: [980, 740, 0.15],
    low: [260, 150, 0.24],
    break: [260, 60, 0.1, "square"],
  }[type] || [type, type, 0.5];
  o.type = kind;
  o.frequency.setValueAtTime(f, now);
  o.frequency.exponentialRampToValueAtTime(z, now + d);
  v.gain.setValueAtTime(
    (kind === "sine" ? 0.08 : 0.045) * (save.effects ?? 1),
    now,
  );
  v.gain.exponentialRampToValueAtTime(0.0001, now + d);
  o.connect(v);
  v.connect(ac.destination);
  o.start();
  o.stop(now + d);
}
function tip(s) {
  $("tip").textContent = s;
  $("tip").className = "show";
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => ($("tip").className = ""), 2300);
}
function setState(s) {
  state = s;
  $("overlay").classList.toggle("arenaView",s==="arena");
  $("hud").classList.toggle("airborne", g?.kind === "flight");
  inspectTarget(null);
  $("overlay").classList.toggle("opening", s === "menu");
  keys.clear();
  held = false;
  $("hud").hidden = !["field", "trial"].includes(s);
  $("overlay").hidden = ["field", "trial", "film"].includes(s);
  $("film").hidden = s !== "film";
}
const maxHearts = () => (save.hard ? 3 : laurels.count() >= 3 ? 6 : 5);
function hpbar() {
  $("hearts").innerHTML = Array.from(
    { length: maxHearts() },
    (_, i) =>
      '<img class="' +
      (p.hp <= i ? "empty" : "") +
      '" alt="" src="' +
      file("ruby.webp") +
      '">',
  ).join("");
}
function goal(text) {
  g.stageTitle = text;
  $("objective").innerHTML = text;
  $("side").textContent = text;
}
const speechStop = () => window.speechSynthesis?.cancel();
// Prefer an installed Russian voice. When offline, never select a voice
// advertised by the platform as a remote service.
function russianVoices() {
  return speechSynthesis.getVoices()
    .filter(v => /^ru(-|_|$)/i.test(v.lang) && (navigator.onLine || v.localService))
    .sort((a,b) => Number(b.localService)-Number(a.localService));
}
function voice() {
  speechStop();
  if (save.talk && window.speechSynthesis) {
    let u = new SpeechSynthesisUtterance(scene.line.text);
    u.lang = "ru-RU";
    u.rate = 0.96;
    const vs = russianVoices();
    if (!navigator.onLine && !vs.length) {
      $("talk").textContent = "Нет голоса ru-RU";
      return;
    }
    if (vs.length)
      u.voice =
        vs[
          [
            "queen",
            "grain",
            "gaia",
            "kore",
            "witch",
            "wife",
            "ariadne",
            "mother",
            "athena",
          ].includes(scene.line.id)
            ? 0
            : 1 % vs.length
        ];
    u.onerror = (e) => {
      if (
        e.error !== "canceled" &&
        e.error !== "interrupted" &&
        save.talk &&
        scene &&
        scene.line?.text === u.text
      ) {
        $("talk").textContent = "Голос недоступен";
        save.talk = false;
        write();
      }
    };
    speechSynthesis.speak(u);
  }
  $("talk").textContent = save.talk ? "Озвучка вкл." : "Читать вслух";
}
function panel(title, tag, content, close = false) {
  $("overlay").innerHTML =
    '<div class="panel">' +
    (close ? '<button class="close" onclick="resume()">×</button>' : "") +
    '<div class="cap">' +
    tag +
    "</div><h2>" +
    title +
    "</h2>" +
    content +
    "</div>";
}
function easy(toggle = true) {
  if (toggle) {
    save.easy = !save.easy;
    if (save.easy) {
      g.assisted = true;
      save.hard = false;
    }
    hpbar();
    write();
  }
  $("easy").textContent = save.easy
    ? "Без урона ✓"
    : save.hard
      ? "Сложный бой"
      : "Обычный бой";
}
function resume() {
  if (back === "menu") return titleScreen();
  if (back === "contents") return contents();
  setState(back);
}
const kin = [
  [
    "Первоосновы",
    "Хаос, затем Гея, Тартар и Эрос",
    "Гея → Уран, горы, Понт",
    "gaia sky",
    "Хаос → Ночь и Эреб → День и Эфир. В начале мира земля, небо и море сами божественны.",
  ],
  [
    "Титаны",
    "Гея + Уран",
    "Океан, Кой, Крий, Гиперион, Иапет, Крон, Тефия, Феба, Фемида, Мнемосина, Тейя и Рея",
    "gaia sky kron mother",
    "От Иапета происходят Атлант, Менетий, Прометей и Эпиметей. Дети Гипериона и Тейи — Солнце Гелиос, Луна Селена и Заря Эос.",
  ],
  [
    "Дети Крона",
    "Крон + Рея",
    "Гестия, Деметра, Гера, Аид, Посейдон, Зевс",
    "kron mother grain queen dead seaGod zeus",
    "Гера и Зевс — брат и сестра, а также супруги. У Зевса и Деметры родилась Персефона, которую Аид увёз в своё царство.",
  ],
  [
    "Дети Зевса",
    "Зевс и его союзы",
    "Метида → Афина · Лето → Аполлон и Артемида · Майя → Гермес · Семела → Дионис · Гера → Арес, Геба и Илифия",
    "zeus athena messenger kore",
    "Аполлон ведает пророчеством и музыкой, Артемида — охотой. Гермес — вестник и проводник душ. Дионис связан с вином и театром. Гефест, бог кузницы, у Гесиода рождён одной Герой.",
  ],
  [
    "Род Персея",
    "Зевс + Даная → Персей",
    "Персей + Андромеда → Электрион → Алкмена",
    "wing zeus lion",
    "Алкмена родила Геракла от Зевса. Так Геракл одновременно потомок Персея и его брат по отцу.",
  ],
  [
    "Крит и Фивы",
    "Зевс + Европа → Минос",
    "Минос + Пасифая → Ариадна и Федра",
    "ariadne bull hero",
    "Минотавр — сын Пасифаи и быка, единоутробный брат Ариадны. Брат Европы Кадм основал Фивы. От него ведут род и мать Диониса Семела, и Эдип.",
  ],
  [
    "Война и дом",
    "Приам + Гекуба → Гектор, Парис, Кассандра",
    "Пелей + Фетида → Ахилл · Одиссей + Пенелопа → Телемах",
    "troyan fast sailor wife",
    "Менелай и Агамемнон — сыновья Атрея. Их жёны Елена и Клитемнестра — сёстры. У Клитемнестры и Агамемнона родились Ифигения, Электра и Орест.",
  ],
];
function library(tab = 0, sel = index, round = 0) {
  if (state !== "library") {
    if (state === "map" || state === "info") back = "field";
    else if (state === "finish") {
      back = "finish";
      window.resultHTML = $("overlay").innerHTML;
    } else if (state !== "pause") back = state;
    setState("library");
  }
  bookIndex = sel;
  $("overlay").innerHTML =
    '<div class="panel library"><button class="close" onclick="closeBook()">×</button><div class="tabs">' +
    [
      "Главы · " + save.done.length + " / 20",
      "Родословная",
      "О текстах",
      "Предания · " + save.lore.length + " / 20",
      "Боги",
      "Ещё мифы",
      "Повторить",
    ]
      .map(
        (s, i) =>
          '<button class="' +
          (tab === i ? "active" : "") +
          '" onclick="library(' +
          i +
          ',0)">' +
          s +
          "</button>",
      )
      .join("") +
    '</div><div class="shelf"><div class="list"></div><div class="page"></div></div></div>';
  let list = document.querySelector(".list"),
    page = document.querySelector(".page");
  if (tab === 6) return reviewPage(list, page, sel, round);
  if (tab === 5) {
    list.innerHTML = branches
      .map(
        ([s], i) =>
          '<button class="' +
          (sel === i ? "active" : "") +
          '" onclick="library(5,' +
          i +
          ')">' +
          s +
          "</button>",
      )
      .join("");
    const [title, body, ref, a, b] = branches[sel];
    page.innerHTML =
      '<img class="wide" src="' +
      file(chapters[a - 1].bg + ".webp") +
      '"><h2>' +
      title +
      "</h2><p>" +
      body +
      "</p><small>" +
      ref +
      '</small><h3>Связанные главы</h3><div class="row">' +
      [a, b]
        .map(
          (n) =>
            '<button onclick="library(0,' +
            (n - 1) +
            ')">' +
            chapters[n - 1].title +
            " ›</button>",
        )
        .join("") +
      "</div>";
    list.scrollTop = Math.max(
      0,
      list.querySelector(".active").offsetTop - list.offsetTop - 175,
    );
    return;
  }
  if (tab === 4) {
    list.innerHTML = gods
      .map(
        ([id, s], i) =>
          '<button class="' +
          (sel === i ? "active" : "") +
          '" onclick="library(4,' +
          i +
          ')">' +
          icon(id) +
          s +
          "</button>",
      )
      .join("");
    const [id, name, area, story, q, n] = gods[sel];
    page.innerHTML =
      '<div class="tree"><img height="142" src="' +
      file(id + ".webp") +
      '"><h2>' +
      name +
      "</h2><h3>" +
      area +
      "</h3><p>" +
      story +
      "</p><hr><p>" +
      q +
      '</p><button onclick="library(0,' +
      n +
      ')">К главе «' +
      chapters[n].title +
      "»</button></div>";
    list.scrollTop = Math.max(
      0,
      list.querySelector(".active").offsetTop - list.offsetTop - 220,
    );
    return;
  }
  if (tab === 3) {
    list.innerHTML = extras
      .map(
        ([s, id], i) =>
          '<button class="' +
          (sel === i ? "active" : "") +
          '" onclick="library(3,' +
          i +
          ')">' +
          icon(id) +
          s +
          "<span>" +
          (save.lore.includes(i) ? "✓" : "◇") +
          "</span></button>",
      )
      .join("");
    const [title, id, body, src] = extras[sel];
    page.innerHTML =
      "<h3>" +
      roman(sel) +
      " · " +
      chapters[sel].title +
      "</h3><h2>" +
      title +
      '</h2><img style="height:155px" src="' +
      file(id + ".webp") +
      '">' +
      (save.lore.includes(sel)
        ? "<p>" + body + "</p><small>" + src + "</small>"
        : "<p>Откройте свиток в этой главе или завершите её, чтобы прочесть предание.</p>") +
      '<div class="row">' +
      chapterButton(sel, "Войти в главу", true) +
      "</div>";
    list.scrollTop = Math.max(
      0,
      list.querySelector(".active").offsetTop - list.offsetTop - 225,
    );
    return;
  }
  if (tab === 2) {
    list.innerHTML =
      '<img style="width:100%" src="' +
      file("cosmos.webp") +
      '"><h3>Эллада · Нити мифов</h3><p>Двадцать глав о богах, героях и том, что их связывает.</p>';
    page.innerHTML =
      "<h3>Как устроена история</h3>Это путь через главные мифы от Гесиода до финала «Одиссеи». Единой античной хронологии нет. Герои разных циклов встречаются, и некоторые главы возвращают нас назад во времени.<h3>Три вида текста</h3>Реплики в кавычках с пометкой «Цитата» взяты из русских переводов. У рассказчика — пересказ. Сценические реплики написаны для этой игры. Тексты и разночтения можно перечитать в главах.<h3>Как играть</h3>Вы принимаете роль героя конкретной сцены. Записи объясняют, где игра сокращает события. Золотой знак показывает цель. Щелчок по предмету ведёт к нему. Клавиша Tab открывает карту. Удары, шкалы времени, расположение мест и условные границы — игровые приёмы.<h3>Звук</h3>В сценах доступно чтение системным голосом, если браузер поддерживает русскую речь. Музыка создана для игры. Иллюстрации созданы с помощью ImageGen.";
    return;
  }
  if (tab === 1) {
    genealogy.render(list, page, sel);
    return;
  } else {
    let c = chapters[sel];
    list.innerHTML = chapters
      .map(
        (a, i) =>
          (i === 0 || a.era !== chapters[i - 1].era
            ? "<h3>" + eras[a.era] + "</h3>"
            : "") +
          '<button class="' +
          (sel === i ? "active" : "") +
          '" onclick="library(0,' +
          i +
          ')">' +
          icon(a.guide) +
          roman(i) +
          " · " +
          a.title +
          "<span>" +
          (save.done.includes(i) ? "✓" : i === index ? "◆" : "") +
          "</span></button>",
      )
      .join("");
    page.innerHTML =
      '<img class="wide" src="' +
      file(c.bg + ".webp") +
      '"><h2>' +
      c.title +
      "</h2><small>" +
      c.source +
      '</small><div class="row">' +
      chapterButton(
        sel,
        sel === index && !["menu", "contents"].includes(back)
          ? "Начать заново"
          : "Перейти к главе",
      ) +
      (index === sel && !["menu", "finish", "contents"].includes(back)
        ? '<button onclick="closeBook()">Вернуться в игру</button>'
        : "") +
      "</div>" +
      '<button onclick="library(6,' +
      sel +
      ',0)">Проверить себя</button>' +
      (paths.some((o) => o.chapter === sel + 1)
        ? '<button onclick="roads.open(' +
          paths.findIndex((o) => o.chapter === sel + 1) +
          ')">Пройти подглавы ›</button>'
        : "") +
      '<button onclick="roads.open();roads.atlas(bookIndex+1)">Атлас преданий</button>' +
      (forks.some((f) => f.ch === sel + 1)
        ? '<button onclick="roads.open();roads.forks(' +
          forks.findIndex((f) => f.ch === sel + 1) +
          ')">На перепутье ›</button>'
        : "") +
      regions
        .map((r, j) =>
          r.chapters.includes(sel + 1)
            ? `<button onclick="roads.wander();wander.map(${j})">Карта · ${r.name}</button>`
            : "",
        )
        .join("") +
      fullStory(sel) +
      "<h3>" +
      threads[sel][0] +
      "</h3><p>" +
      threads[sel][1] +
      "</p><small>" +
      threads[sel][2] +
      "</small>" +
      "<h3>Варианты и детали</h3><p>" +
      c.note +
      "</p><hr><h3>" +
      extras[sel][0] +
      "</h3>" +
      (save.lore.includes(sel)
        ? "<p>" + extras[sel][2] + "</p><small>" + extras[sel][3] + "</small>"
        : "<p>Завершите главу или прочтите её свиток в пути.</p>") +
      "<hr><h3>Сцены и диалоги</h3>" +
      dialogueOf(sel)
        .filter((line) => !line.ref)
        .map(
          (l) =>
            "<p><b>" +
            lineName(l) +
            "</b>　" +
            (l.quote ? "«" + l.text.replace(/,$/, "…") + "»" : l.text) +
            "</p>",
        )
        .join("");
  }
  list.scrollTop = Math.max(
    0,
    list.querySelector(".active").offsetTop - list.offsetTop - 230,
  );
}
function closeBook() {
  resume();
  if (state === "finish") $("overlay").innerHTML = window.resultHTML;
}
$("book").onclick = () => library();
$("pause").onclick = pause;
$("sound").onclick = () => {
  save.sound = !save.sound;
  write();
  sound();
};
function point(e) {
  let r = canvas.getBoundingClientRect();
  return pos((e.clientX - r.x) / styleScale, (e.clientY - r.y) / styleScale);
}
function boot() {
  Promise.all(
    [
      ...new Set([
        ...Object.keys(names).filter(
          (s) => !["n", "h"].includes(s) && !stageNames[s],
        ),
        ...chapters.map((c) => c.bg),
        "labyrinth",
        "origin",
        "crete",
        "fields",
        "hollows",
        "argos",
        "cover",
      ]),
    ].map(
      (id) =>
        new Promise((yes, no) => {
          let img = (pics[id] = new Image());
          img.onload = yes;
          img.onerror = no;
          img.src = file(id + ".webp");
        }),
    ),
  )
    .then(() => {
      initWorld();
      titleScreen();
      $("loading").hidden = true;
      sound();
      startAnimationLoop();
    })
    .catch((err) => {
      console.error(err);
      $("loading").textContent =
        "Ошибка запуска. Откройте «Эллада.html» в Chrome с поддержкой WebGL 2.";
    });
}
