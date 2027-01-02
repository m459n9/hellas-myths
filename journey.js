"use strict";
let standaloneScene = false,
  beatNo = 0,
  step,
  queue = [],
  then,
  manualAim = 0,
  holding = false,
  aim = null,
  spaceDown = false,
  ink = canvas,
  pausedMovie = false;
const movie = $("movie");
const active = () => state === "field";
const pointAt = (x, y, id, h = 2.45) => ({ x, y, id, h, face: 1 });
const dir = (a, b, f = 1) => {
  let d = dist(a, b) || 1;
  return pos(((b.x - a.x) * f) / d, ((b.y - a.y) * f) / d);
};
const setOf = (s, v) => s.split(" ").includes(v);
const roleTitles = [
  "Гея",
  "Крон",
  "Рея",
  "Зевс",
  "Зевс",
  "Прометей",
  "Девкалион",
  "Персефона",
  "Орфей",
  "Персей",
  "Геракл",
  "Ясон",
  "Тесей",
  "Эдип",
  "Парис",
  "Ахилл",
  "Одиссей",
  "Одиссей",
  "Одиссей",
  "Пенелопа",
];
const titleOf = () =>
  laterNames[p.id] ||
  (p.id === "hero"
    ? roleTitles[index]
    : {
        ship:
          index === 11
            ? "Арго"
            : index === 12
              ? "Корабль Тесея"
              : "Корабль Одиссея",
        sheep: "Под бараном",
        chest: "Ларец Девкалиона",
      }[p.id] || names[p.id]);
const chapterCount = () => journeys[index].length;
const posSave = (notify = false, restored = false) => {
  if (standaloneScene) return;
  save.stages[index] = {
    step: beatNo,
    cinema: g.cinema,
    milestone: g.milestone,
    echoPath: eurydice.snapshot(),
    handwork: g.handwork,
    lights: g.crossing?.type === "torch" ? g.crossing.next : undefined,
    vault: vault.snapshot(),
    hunt: g.hind
      ? {
          found: g.count,
          west: g.count === 2 && (g.hind.to || g.actors[0]).x < 11,
        }
      : undefined,
    x: p.x,
    y: p.y,
    hp: p.hp,
    thread: g.thread.map((v) => pos(v.x, v.y)),
    knot: g.knot ? JSON.parse(JSON.stringify(g.knot)) : undefined,
  };
  const ok = write();
  if (notify || !ok) waymark.queue(waymark.label(), ok, restored);
};
const checkpoint = (restored = false) => {
  if (standaloneScene) return;
  save.index = index;
  posSave(true, restored);
};
function enter(i, restore = false, standalone = false) {
  standaloneScene = standalone;
  if (!standalone) save.lastMode = "campaign";
  $("overlay").style.backgroundImage = "";
  stopFilm();
  index = i;
  ch = chapters[i];
  holding = false;
  let prev = restore && save.stages[i];
  beatNo =
    standalone === "wreath"
      ? kleos.selected
      : standalone === "hind"
        ? 2
        : standalone === "vault"
          ? journeys[10].findIndex((s) => s.kind === "vault")
          : standalone === "knossos" || standalone === "labours"
            ? 0
            : standalone
              ? journeys[i].length - 1
              : prev?.step || 0;
  if (!journeys[i][beatNo]) beatNo = 0;
  let loc = prev ? [prev.x, prev.y] : journeys[i][beatNo].start;
  p = { x: loc[0], y: loc[1], hp: prev?.hp || maxHearts() };
  g = {
    savedRiddle: prev?.riddle,
    cinema: prev?.cinema,
    savedMilestone: prev?.milestone,
    savedHandwork: prev?.handwork,
    savedEcho: prev?.echoPath,
    savedLights: prev?.lights,
    savedVault: prev?.vault,
    savedHunt: prev?.hunt,
    thread: prev?.thread?.slice() || [],
    knot: prev?.knot ? JSON.parse(JSON.stringify(prev.knot)) : undefined,
  };
  loadStage(!!prev, prev?.turn);
}
function loadStage(restore = false, savedTurn = null) {
  aerialStage?.dispose();
  aerialStage = null;
  const old = g;
  step = journeys[index][beatNo];
  $("keys").hidden = false;
  album.prepare();
  let [x, y] = !restore && step.start ? step.start : [p.x, p.y];
  let id = step.role;
  p = {
    ...pointAt(x, y, id, 2.5),
    hp: clamp(p.hp, 1, maxHearts()),
    stride: 0,
    running: false,
    roll: 0,
    cd: 0,
    swing: 0,
    guard: ["stealth", "torch"].includes(step.kind) ? 1.4 : 0,
    cool: 0,
    hit: 0,
    heading: pos(1, 0),
    float: id === "messenger",
    scale: id === "ship" ? 0.89 : 1.25,
  };
  if (id === "ship") p.h = 3.6;
  g = {
    handwork: restore ? old.savedHandwork : undefined,
    replay: save.done.includes(index),
    kind: step.kind,
    cinema: restore ? old.cinema : undefined,
    bg: ch.bg,
    actors: [],
    foes: [],
    friends: [],
    decor: [],
    shots: [],
    callouts: [],
    assisted: save.easy,
    particles: [],
    hazards: [],
    rings: [],
    thread: old.thread || [],
    age: 0,
    count: 0,
    light: 0,
    flag: false,
    delay: 0,
    lock: false,
    progress: 0,
    clock: 0,
    stageTitle: step.title,
  };
  if (step.place !== old.biome) {
    terrain(step.place);
    $("world").animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 510 });
  } else
    Object.assign(g, {
      fires: old.fires,
      walls: old.walls,
      obstacles: old.obstacles,
      flat: old.flat,
      sea: old.sea,
      biome: old.biome,
    });
  holding = false;
  if (g.biome !== "maze" && !clearance(p.x, p.y)) {
    p.x = -19;
    p.y = 7;
  }
  for (let v of step.decor)
    g.decor.push({ ...pointAt(v.x, v.y, v.id, 2.4 * v.scale), scale: v.scale });
  for (let v of step.objects) {
    let combat = setOf(
      "lightning typhon monster beast hydra birds dog duel bull",
      step.kind,
    );
    let o = {
      ...pointAt(
        v.x,
        v.y,
        v.id,
        (combat ? 3.25 : 2.35) * (combat ? 1 : v.scale),
      ),
      scale: combat ? 1 : v.scale,
      label: v.label,
      float: ["star", "scroll", "ruby", "bird", "herbs"].includes(v.id),
    };
    if (combat) {
      o.hp = o.max = v.scale;
      o.cool = 1 + g.foes.length * 0.28;
      o.wind = 0;
      g.foes.push(o);
    } else g.actors.push(o);
  }
  if (g.kind === "follow") g.friends.push(pointAt(p.x - 2, p.y, "ghost"));
  if (g.kind === "teeth")
    for (let i = 0; i < 7; i++)
      g.decor.push(pointAt(4 + (i % 3) * 3, (i % 4) * 3 - 5, "bone"));
  if (g.kind === "nobody") g.actors[0].scale = 1;
  if (g.kind === "siren") {
    g.decor.push(pointAt(-5, -6, "bird", 3.5), pointAt(7, -6, "bird", 3.5));
  }

  if (g.kind === "notes") {
    g.music = index === 8 ? [0, 2, 1, 0, 1] : [2, 0, 2, 1];
    g.playing = true;
  }
  if (g.kind === "lots") lotsGoal();
  if (g.kind === "stones") g.lastDrop = pos(p.x + 3, p.y);
  if (g.kind === "chase") g.pursuer = pointAt(19, -10, "hero");
  if (g.kind === "whirl") {
    g.vortex = beatNo === 0 ? [] : [pos(0, 0)];
    if (!beatNo) g.barrage = { delay: 0.35, side: 1, stones: [] };
  }
  if (g.kind === "reefs") {
    g.vortex = [pos(-5, -6), pos(7, 5)];
    g.friends.push(pointAt(p.x + 1, p.y, "hunt", 1.5));
  }
  if (g.kind === "duel") g.foes[0].h = 2.95;
  if (index === 0 && beatNo >= 3)
    for (let i = 0; i < 6; i++)
      g.decor.push({
        ...pointAt(-14 + i, -6, "rock"),
        scale: 2.3 - Math.abs(i - 3) * 0.34,
      });
  if (index === 4 && beatNo === 2) g.decor.push(pointAt(-8, 4, "seaGod"));
  if (g.kind === "return") g.friends.forEach((o) => (o.face = -1));
  if (g.kind === "silence") p.lift = 0;
  if (g.kind === "torch") g.decor.push(pointAt(-16, -7, "brazier"));
  if (g.kind === "storm") g.progress = 0;
  if (g.kind === "shield") g.actors[0].face = -1;
  if (g.kind === "stealth" && index === 17)
    g.decor.push(pointAt(-13, -8, "giant", 4));
  if (index === 15 && beatNo === 0) g.actors[0].id = "wife";
  if (index === 12 && beatNo === 0)
    g.decor.push(pointAt(11, -6, "labHorns", 2.6));
  if (g.kind === "bow") {
    g.decor.push(pointAt(15, 4, "wife"));
    for (let j = 0; j < 5; j++)
      g.decor.push(pointAt(-8 + j * 4, -6, "hero", 1.9));
  }
  if (g.kind === "chase") g.friends.push(pointAt(p.x + 1, p.y + 1, "witch"));
  if (g.kind === "stones") g.friends.push(pointAt(p.x + 1, p.y + 1, "wife"));
  if (g.kind === "conjure") {
    g.actors[0].id = "mist";
    g.actors[0].float = true;
  }
  if (g.kind === "stealth" && index === 16)
    g.decor.push(pointAt(-3, -10, "troyan"));
  if (g.kind === "lightning") g.decor.push(pointAt(-13, 4, "giant", 4));
  if (g.kind === "year") g.decor.push(pointAt(7, -4, "kore"));
  if (index === 7 && beatNo === 0) g.decor.push(pointAt(11, -6, "grain"));
  if (index === 7 && beatNo === 1) g.decor.push(pointAt(-5, 7, "messenger"));
  if (index === 17 && beatNo === 2) g.decor.push(pointAt(-16, -8, "rock"));
  if (g.kind === "reefs") g.friends[0].id = "bird";
  if (g.kind === "sail" && id === "love") p.float = true;
  g.memory =
    insertScenes[g.kind] || save.lore.includes(index)
      ? null
      : {
          ...pointAt(x > 0 ? -5 : 5, y > 0 ? -8 : 8, "scroll", 1.9),
          label: "Предание",
        };
  dressStage();
  if (g.kind === "herd") geryon.prepare();
  if (g.kind === "birds") {
    g.clappers = {
      ...pointAt(-6.25, 1.5, "clappers", 1.34),
      label: "Трещотки Афины",
    };
    g.actors.push(g.clappers);
    for (const a of g.foes) a.lift = -1.15;
  }
  if (g.hind && old.savedHunt) {
    const { found, west } = old.savedHunt;
    if (found === 1 || found === 2) {
      g.count = found;
      g.decor.push(...g.actors.splice(0, found));
      if (found === 2 && west) Object.assign(g.actors[0], pos(7.1, -6));
      huntObjective();
    }
  }
  setupLegend();
  knossos.prepare(old);
  labours.prepare();
  vault.prepare(old.savedVault);
  if (standaloneScene && g.biome === "maze") {
    g.savedThread = g.thread.slice();
    g.savedKnot = JSON.stringify(g.knot);
  }
  if (g.memory && ((index === 19 && beatNo === 3) || g.kind === "rock"))
    g.memory = null;
  if (g.memory && !clearance(g.memory.x, g.memory.y)) g.memory = null;
  if (g.memory) g.decor.push(g.memory);
  addWitness();
  crossing.prepare(old.savedLights);
  divinity.setup();
  eurydice.prepare(old.savedEcho);
  if (g.kind === "plow") fleece.prepare(restore ? old.savedMilestone : null);
  if (
    !g.team &&
    restore &&
    old.savedMilestone?.kind === g.kind &&
    !standaloneScene
  )
    labours.resumeMilestone(old.savedMilestone);
  champions.setup();
  g.entry = pos(p.x, p.y);
  $("number").textContent =
    "Акт " +
    roman(ch.era) +
    "   ·   Глава " +
    roman(index) +
    "  ·  " +
    (beatNo + 1) +
    " / " +
    chapterCount();
  document.querySelector("h1").textContent =
    insertScenes[g.kind]?.title || ch.title;
  $("role").textContent = titleOf();
  $("portrait").style.backgroundImage =
    'url("' +
    portraits.badgeFor(geo[id] ? ch.guide : castingFor(p)) +
    '"),linear-gradient(145deg,#733445,#24162b)';
  hpbar();
  objectiveCard();
  setState("field");
  $("tip").className = "";
  goal(g.stageTitle);
  cameraCenter(p.x, p.y, true);
  checkpoint(restore);
  renderWorld();
  drawUI();
  if (old.savedRiddle && riddles.begin(old.savedRiddle)) return;
  if (savedTurn && midTurns[index + ":" + beatNo] && !standaloneScene) {
    g.lock = true;
    return mythTurn(savedTurn);
  }
  if (g.echo?.pass || g.handwork || g.crossing?.next) return ready();
  if (g.milestone) return ready();
  if (g.vault?.support || (g.hind && g.count > 0)) return ready();
  if (restore && g.kind === "maze" && g.knot.tied) return ready();
  let intro = opening();
  if (intro) tell(intro, ready);
  else ready();
}
function ready() {
  setState("field");
  g.age = 0;
  $("hud").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 310 });
  if (["notes", "loom", "year"].includes(g.kind)) instrument();
  if (g.kind === "birth") fx("win");
}
function succeed(after = step.after) {
  if (g.lock || !active() || riddles.begin() || eurydice.gate()) return;
  kleos.award();
  g.lock = true;
  keys.clear();
  fx("win");
  aftermath();
  explode(p, "#ffe6a3", 18);
  const proceed = () => {
    if (!standaloneScene && midTurns[index + ":" + beatNo]) mythTurn();
    else advanceBeat();
  };
  if (!g.vault?.illustrated) after = album.award(after);
  if (after) tell(after, proceed);
  else proceed();
}
function advanceBeat() {
  if (standaloneScene === "wreath") return kleos.open(beatNo, true);
  if (standaloneScene === "vault" || standaloneScene === "hind")
    return storySelection();
  if (standaloneScene === "labours" && g.kind === "hydra")
    return storySelection();
  if (standaloneScene === "knossos" && g.kind === "sail")
    return storySelection();
  if (beatNo + 1 < chapterCount()) {
    beatNo++;
    loadStage();
  } else chapterEnd();
}
function mythTurn(progress) {
  const id = index + ":" + beatNo;
  const [title, question, options, correct, reasons, source] = midTurns[id];
  if (!progress) {
    const order = [0, 1, 2];
    for (let n = 2; n > 0; n--) {
      const k = Math.floor(Math.random() * (n + 1));
      [order[n], order[k]] = [order[k], order[n]];
    }
    progress = { order, attempts: [] };
  }
  auto = false;
  setState("choice");
  g.midAsked = true;
  const storeProgress = () => {
    delete save.stages[index].riddle;
    save.stages[index].turn = progress;
    write();
  };
  storeProgress();
  panel(
    title,
    "Ход мифа　◆　Глава " + roman(index),
    `<div class="turnBanner"><i></i><p>${question}</p></div>
    ${progress.order.map((n, k) => `<button class="choice" data-i="${n}"><kbd>${k + 1}</kbd>${options[n]}</button>`).join("")}
    <div id="turnWhy" role="status"></div>
    <div class="row"><button id="turnHome">В меню</button><small id="turnRef"></small><button class="primary" id="turnNext" hidden>Продолжить　›</button></div>`,
  );
  const card = $("overlay").firstElementChild;
  card.classList.add("turnCard");
  card.querySelector(".turnBanner i").style.backgroundImage =
    $("portrait").style.backgroundImage;
  $("turnHome").onclick = titleScreen;
  const buttons = [...card.querySelectorAll(".choice")];
  function refreshAnswer() {
    const last = progress.attempts.at(-1),
      solved = last === correct;
    buttons.forEach((b) => {
      const n = +b.dataset.i,
        tried = progress.attempts.includes(n);
      b.disabled = solved || tried;
      b.classList.toggle("miss", tried && n !== correct);
      b.classList.toggle("correct", tried && n === correct);
    });
    $("turnWhy").textContent = last === undefined ? "" : reasons[last];
    $("turnRef").textContent = solved
      ? source
      : "Выберите ответ мышью или клавишами 1–3";
    $("turnNext").hidden = !solved;
    if (solved)
      $("turnNext").onclick = () => {
        if (state !== "choice" || !card.isConnected) return;
        setState("field");
        advanceBeat();
      };
  }
  for (const b of buttons)
    b.onclick = () => {
      if (b.disabled || !card.isConnected) return;
      const n = +b.dataset.i;
      progress.attempts.push(n);
      fx(n === correct ? "bell" : "low");
      storeProgress();
      refreshAnswer();
    };
  refreshAnswer();
}
function chapterEnd() {
  if (standaloneScene) return storySelection();
  if (!save.done.includes(index)) save.done.push(index);
  if (!save.lore.includes(index)) save.lore.push(index);
  delete save.stages[index];
  write();
  if (index === 19) {
    save.codaAt = 0;
    write();
    return tell("@recall", () => tell("@coda", ending));
  }
  tell("@recall", () => enter(index + 1));
}
function ending() {
  pace.finish();
  setState("finish");
  delete save.codaAt;
  save.ending = true;
  write();
  panel(
    "Мир на Итаке",
    "Возвращение",
    '<img src="' +
      file("wife.webp") +
      '" height="148"><img src="' +
      file("sailor.webp") +
      '" height="148"><p>' +
      bridges[19] +
      '</p><p class="faint">Пройдено глав · ' +
      save.done.length +
      " / 20　 Преданий · " +
      save.lore.length +
      ' / 20</p><div class="row"><button id="endAfter" data-chapter="19" onclick="afterwords.open(19)">' + afterwords.label(19) + '</button><button id="endTime" onclick="pace.show(ending)">Время в игре</button><button id="finishBook" class="primary" onclick="folio.open()">Собрать книгу</button><button onclick="album.open()">Альбом</button><button onclick="library()">Книга мифов</button><button onclick="library(6,0)">Повторить мифы</button><button class="primary" onclick="enter(0)">К истокам</button></div>',
  );
}
function stopFilm() {
  prologue.unmount();
  playScene.clear();
  album.hide();
  speechStop();
  movie.pause();
  movie.hidden = true;
  scene = null;
  queue = [];
  pausedMovie = false;
  $("film").classList.remove("compact", "cinematic");
}
let spoken = [];
function tell(spec, done = () => setState("field")) {
  spoken = [];
  queue = spec.split("|");
  then = done;
  setState("film");
  nextLine();
}
function nextLine(skip = false) {
  if (prologue.active()) return prologue.close(skip);
  album.hide();
  $("roadExtra")?.remove();
  $("chapterVoices")?.remove();
  $("quizToggle")?.remove();
  $("remember").hidden = true;
  speechStop();
  movie.pause();
  movie.hidden = true;
  pausedMovie = false;
  if (skip && !scene?.movie) queue = [];
  if (!queue.length) {
    playScene.clear();
    scene = null;
    const fn = then;
    then = null;
    fn();
    return;
  }
  let tag = queue.shift(),
    recap = tag === "@recall",
    full = recap || tag.startsWith("*") || g?.kind === "flight";
  if (tag === "@film") spoken = [];
  else spoken.push(tag);
  $("previous").hidden = spoken.length < 2;
  if (tag === "@act") return prologue.chapter();
  if (tag === "@coda") return prologue.open(24);
  if (tag.startsWith("~")) return playScene.show(tag);
  playScene.clear();
  $("slate").hidden = full || tag === "@film";
  $("slate").innerHTML =
    "<strong>Акт " +
    roman(ch.era) +
    " · " +
    eras[ch.era] +
    "</strong>" +
    locationName() +
    "　·　" +
    titleOf();
  const painted = tag.startsWith("@paint ");
  if (painted) tag = tag.slice(7);
  if (recap) tag = "n " + threads[index][1];
  else if (tag.startsWith("*")) tag = tag.slice(1);
  $("film").className = full ? "" : "compact";
  $("auto").textContent = "Авто";
  $("auto").classList.toggle("active", auto);
  $("next").textContent = queue.length ? "Далее ›" : "Продолжить ›";
  if (tag === "@plate") return album.display();
  if (tag === "@film") {
    scene = { movie: true, start: t };
    $("film").className = "cinematic";
    $("auto").textContent = "Пауза";
    movie.hidden = false;
    if (!movie.src) movie.src = file("troy.mp4");
    movie.currentTime = 0;
    movie.play().catch(() => {
      if (scene?.movie) nextLine();
    });
    return;
  }
  const ref = /^([ab])(\d+)$/.exec(tag);
  let which = ref?.[1] === "b" ? "post" : "pre",
    i = +(ref?.[2] || 0),
    line = ref
      ? ch[which][i]
      : { id: tag.split(" ")[0], text: tag.slice(tag.indexOf(" ") + 1) };
  if (painted) return album.display(line);
  if (recap) line = threadLine(index);
  scene = { which, i, line, start: t, full, recap };
  if (recap) {
    const pathId = paths.findIndex((r) => r.chapter === index + 1);
    if (pathId !== -1) {
      const btn = document.createElement("button");
      btn.id = "roadExtra";
      btn.textContent = "Путешествие · " + paths[pathId].title + " ›";
      btn.onclick = (e) => {
        e.stopPropagation();
        roads.open(pathId);
      };
      $("film").append(btn);
    }
    const menu = document.createElement("div");
    menu.id = "chapterVoices";
    const fork = forks.findIndex((f) => f.ch === index + 1);
    menu.innerHTML =
      '<button id="toVoices">Два голоса　›</button>' +
      (fork < 0 ? "" : '<button id="toFork">На перепутье　›</button>');
    menu.onclick = (e) => {
      e.stopPropagation();
      if (e.target.tagName !== "BUTTON") return;
      roads.open();
      if (e.target.id === "toFork") roads.forks(fork);
      else roads.voices(index);
    };
    const kin = document.createElement("button");
    kin.id = "sceneKin";
    kin.textContent = "Кто есть кто";
    kin.onclick = (event) => {
      event.stopPropagation();
      speechStop();
      kinScenes.open(index, () => {
        setState("film");
        scene.start = t;
      });
    };
    menu.append(kin);
    const trial = document.createElement("button");
    trial.id = "recapTrial";
    trial.textContent = (laurels.won(ch.era) ? "✓ " : "") + "Испытание";
    trial.onclick = (event) => {
      event.stopPropagation();
      speechStop();
      laurels.open(ch.era, () => {
        trial.textContent = (laurels.won(ch.era) ? "✓ " : "") + "Испытание";
        setState("film");
        scene.start = t;
      });
    };
    const coda = document.createElement("button");
    coda.id = "toAfter";
    coda.dataset.chapter = index;
    coda.textContent = afterwords.label(index);
    coda.onclick = (event) => {
      event.stopPropagation();
      afterwords.open(index);
    };
    menu.append(trial, coda);
    const night = nightTales.findIndex(v => v.ch === index+1);
    if (night >= 0) {
      const extra = document.createElement("button");
      extra.id = "playNight";
      const refreshNight = () => {
        extra.textContent = "Приключение · " + nightPlay.count(night) + "/3";
      };
      extra.title = nightTales[night].title;
      refreshNight();
      extra.onclick = e => {
        e.stopPropagation();
        nightPlay.open(night, refreshNight);
      };
      menu.append(extra);
    }
    const tied = fates.filter(f=>f.ch===index+1);
    if (tied.length) {
      const link=document.createElement("button");
      link.id="toFates";
      const label=()=>link.textContent="Судьбы · "+tied.filter(f=>fatePlay.done(f.id)).length+"/"+tied.length;
      link.onclick=e=>{
        e.stopPropagation();
        fatePlay.open((tied.find(f=>!fatePlay.done(f.id)) || tied[0]).id,label,tied);
      };
      label();
      menu.append(link);
    }
    $("film").append(menu);
    const toggle = document.createElement("button");
    toggle.id = "quizToggle";
    const refresh = () => {
      toggle.textContent = save.noTests ? "Показать вопросы" : "Скрыть вопросы";
      $("remember").hidden = !!save.noTests;
    };
    toggle.onclick = (e) => {
      e.stopPropagation();
      save.noTests = !save.noTests;
      write();
      refresh();
    };
    $("film").append(toggle);
    refresh();
    recallQuiz(
      $("remember"),
      index,
      save.recall?.[index + "-0"] === 1 ? 1 : 0,
      true,
    );
    $("next").textContent = index === 19 ? "К финалу ›" : "Дальше ›";
  }
  setShot();
  $("who").textContent = lineName(line);
  $("caption").textContent =
    "Глава " +
    roman(index) +
    " · " +
    (recap ? ch.title : insertScenes[g.kind]?.title || ch.title);
  $("speech").style.fontSize = line.text.length > 195 ? "19px" : "";
  $("speech").textContent = line.quote
    ? "«" + line.text.replace(/,$/, "…") + "»"
    : line.text;
  $("source").textContent =
    g.echo?.mode === "vision"
      ? "Воображаемая встреча · Диодор Сицилийский, IV, 25, 4 · Вергилий, Георгики IV, 485–503"
      : line.text === bridges[index]
      ? "Переход между главами"
      : !recap && insertScenes[g.kind]
        ? (line.id === "n" ? "Пересказ · " : "Сценическая реплика · ") +
          insertScenes[g.kind].source
        : recap
          ? threads[index][2]
            : line.quote
              ? "Цитата · " + ch.source
              : line.id === "n"
                ? "Пересказ · " + ch.source
                : "Сценическая реплика";
  $("script").style.setProperty(
    "--head",
    'url("' + file((pics[line.id] ? line.id : "lyre") + ".webp") + '")',
  );
  portraits.talk();
  $("script").animate(
    [
      { opacity: 0.1, transform: "translateY(14px)" },
      { opacity: 1, transform: "none" },
    ],
    { duration: 170 },
  );
  voice();
}
function previousLine() {
  if (!scene || scene.movie || spoken.length < 2) return;
  queue.unshift(spoken.pop());
  queue.unshift(spoken.pop());
  nextLine();
}
movie.onended = () => {
  if (scene?.movie) nextLine();
};
$("film").onclick = (e) => {
  if (prologue.active()) return prologue.click(e);
  if (e.target.closest("#plateInfo, #plateNote, #dramaQuestions")) return;
  if (
    scene?.inset &&
    scene.branch != null &&
    !e.target.closest("button:not(#next)")
  )
    return playScene.ask(null);
  if ($("remember").contains(e.target)) return;
  if (
    scene?.plate &&
    (e.target === $("plateToggle") || $("film").classList.contains("artOnly"))
  )
    return album.toggle();
  if (e.target === $("previous")) return previousLine();
  if (e.target === $("talk") && !scene.movie) {
    save.talk = !save.talk;
    write();
    voice();
    return;
  }
  if (scene.movie && e.target !== $("skip")) {
    pausedMovie = !pausedMovie;
    if (pausedMovie) movie.pause();
    else movie.play();
    $("auto").textContent = pausedMovie ? "Смотреть" : "Пауза";
    return;
  }
  if (e.target === $("auto")) {
    auto = !auto;
    scene.start = t;
    $("auto").classList.toggle("active", auto);
    return;
  }
  nextLine(e.target === $("skip"));
};
function pause() {
  if (state === "pause" || state === "map" || state === "info") return resume();
  if (!active()) return;
  if (g.biome === "maze" && g.kind !== "bull" && !(g.timer > 0)) posSave();
  if (g.vault?.support || g.hind) posSave();
  back = "field";
  setState("pause");
  panel(
    "Нити мифов",
    ch.title,
    "<p>" +
      g.stageTitle +
      '</p><p><kbd>WASD</kbd> ходьба　<kbd>E</kbd> действие　<kbd>J</kbd> удар　<kbd>K</kbd> сила<br><kbd>Пробел</kbd> рывок　<kbd>Tab</kbd> карта　<kbd>M</kbd> книга</p><small>Z и X поворачивают камеру, C возвращает исходный ракурс. Колесо меняет масштаб. Щелчок действует только вблизи. Игра сохраняется в начале эпизода и на контрольных точках.</small><div class="row"><button onclick="titleScreen()">Главное меню</button><button onclick="library()">Книга</button><button onclick="album.open()">Альбом</button><button onclick="restart()">Повторить эпизод</button><button onclick="easy()" id="easy"></button></div><div class="row"><button class="primary" onclick="resume()">Продолжить</button></div>',
    true,
  );
  if (g.kind === "flight")
    document.querySelector(".panel p:nth-of-type(2)").textContent =
      insertScenes.flight.help;
  if (standaloneScene || g.kind === "flight")
    document.querySelector(".panel small").textContent = standaloneScene
      ? "Отдельная сцена · основное сохранение не меняется."
      : "При потере высоты или перегреве полёт продолжится с ближайшей безопасной точки.";
  if (g.biome === "maze" && !standaloneScene) {
    document.querySelector(".panel small").textContent =
      "В Лабиринте запоминаются путь нити и положение колец. Если Тесей погибнет, бой начнётся заново.";
    document.querySelector('[onclick="restart()"]').textContent =
      "К последней точке";
  }
  if (g.milestone) {
    document.querySelector(".panel small").textContent =
      "Контрольная точка · " +
      g.milestone.label +
      ". После поражения сердца восстановятся.";
    document.querySelector('[onclick="restart()"]').textContent =
      "К последней точке";
  }
  if (standaloneScene === "wreath") {
    const leave = document.querySelector(
      ".panel button[onclick='titleScreen()']",
    );
    leave.textContent = "К подвигам";
    leave.onclick = () => kleos.open();
  }
  if (!standaloneScene) {
    const saveButton = document.createElement("button");
    saveButton.textContent = "Сохранения";
    saveButton.id = "slots";
    saveButton.onclick = journal.open;
    const gifts = document.createElement("button");
    gifts.id="giftButton";
    gifts.textContent="Дары · "+laurels.count()+" / 5";
    gifts.onclick=laurels.giftRoom;
    document.querySelector(".panel .row:last-child").prepend(saveButton, gifts);
  }
  easy(false);
}
function milestone(label, details = {}) {
  if (standaloneScene || !active() || g.lock || p.hp <= 0) return;
  g.milestone = { kind: g.kind, label, ...details };
  checkpoint();
  if (g.battle) tip("Вторая фаза · " + champions.bosses[g.kind][2]);
}
function restart() {
  if (g.milestone && !standaloneScene) {
    save.stages[index].hp = maxHearts();
    return enter(index, true);
  }
  if (g.hind) {
    p.hp = maxHearts();
    return loadStage(false);
  }
  if (g.biome === "maze" && !standaloneScene) {
    save.stages[index].hp = maxHearts();
    return enter(index, true);
  }
  if (g.biome === "maze" && standaloneScene) {
    g.thread = g.savedThread.slice();
    g.knot = JSON.parse(g.savedKnot);
  }
  p.hp = maxHearts();
  p.x = g.entry.x;
  p.y = g.entry.y;
  loadStage(true);
}
function mapView() {
  if (state === "map") return resume();
  if (!active()) return;
  if (g.kind === "flight") return contextView();
  back = "field";
  setState("map");
  panel(
    locationName(),
    "Путь · " + roman(index),
    '<canvas id="chart" width="700" height="392"></canvas><p>' +
      g.stageTitle +
      '</p><small>Белый ромб — вы　◆ — цель　Красный — опасность</small><div class="row"><button onclick="library()">Книга мифов</button><button class="primary" onclick="resume()">Вернуться</button></div>',
    true,
  );
  let q = $("chart").getContext("2d");
  q.drawImage(getTexture(worlds[g.biome][0]).image, 0, 0, 700, 392);
  q.fillStyle = "#170b2799";
  q.fillRect(0, 0, 700, 392);
  q.translate(350, 196);
  q.scale(700 / 55, 392 / 40);
  q.strokeStyle = gold;
  q.lineWidth = 0.15;
  q.strokeRect(-20, -11.45, 40, 22.9);
  q.fillStyle = "#ffb376";
  for (let a of g.walls) q.fillRect(a.x - a.w / 2, a.y - a.h / 2, a.w, a.h);
  if (g.biome === "maze") knossos.drawMap(q);
  if (g.thread.length) {
    q.beginPath();
    for (let a of g.thread) q.lineTo(a.x, a.y);
    q.strokeStyle = "#ff485f";
    q.lineWidth = 0.32;
    q.stroke();
  }
  for (let a of g.lab ? labours.markers() : [...g.actors, ...g.foes, p]) {
    q.save();
    q.translate(a.x, a.y);
    q.rotate(pi / 4);
    q.fillStyle = a === p ? "white" : a.hp ? "#ff535c" : gold;
    q.fillRect(-0.67, -0.67, 1.34, 1.34);
    q.restore();
  }
}
$("mapBtn").onclick = mapView;
function decision(title, message, opts, correct, callback) {
  setState("choice");
  panel(
    title,
    ch.title,
    "<p>" +
      message +
      "</p>" +
      opts
        .map(
          (s, i) =>
            '<button class="choice" data-i="' +
            i +
            '"><kbd>' +
            (i + 1) +
            "</kbd> " +
            s +
            "</button>",
        )
        .join("") +
      '<small id="reply">Выберите действие · 1–3</small>',
  );
  document.querySelectorAll(".choice").forEach(
    (b, i) =>
      (b.onclick = () => {
        if (correct === i) {
          fx("bell");
          setState("field");
          callback();
        } else {
          b.disabled = true;
          b.style.opacity = 0.45;
          fx("low");
          $("reply").textContent = {
            vault: [
              "Стоит ему уйти, и держать свод придётся вам. Как заставить Атланта подставить плечи?",
              "",
              "Атлант только что обрёл свободу. На какую маленькую уступку он согласится?",
            ],
            council: [
              "При таком решении месть продолжится. Афина предлагает иной способ прекратить её.",
              "",
              "Эринии представляют обвинение. Ответ им даёт суд.",
            ],
            judge: [
              "",
              "Афина обещала победы в бою. Кому принадлежало обещание любви?",
              "Гера обещала царскую власть. Париса интересовала Елена.",
            ],
            sphinx: [
              "Лев всю жизнь ходит на четырёх лапах. Подумайте, кому в старости нужна опора.",
              "",
              "Крылья орла не превращаются в третью ногу. Вспомните о посохе.",
            ],
            nobody: [
              "Киклопы смогут найти царя Итаки. Как заставить их подумать, что нападавшего нет?",
              "С этим именем Полифем сможет попросить отца о мести. Пока назовитесь иначе.",
            ],
          }[g.kind][i];
        }
      }),
  );
}
function instrument() {
  setState("music");
  let year = g.kind === "year",
    loom = g.kind === "loom";
  let labels = year
    ? ["Аид", "Деметра"]
    : loom
      ? ["Левая нить", "Середина", "Правая нить"]
      : ["Низкая", "Средняя", "Высокая"];
  let pattern = year ? [1, 1, 0] : loom ? [2, 0, 1, 2, 1] : g.music;
  let seq = [];
  panel(
    loom
      ? "Саван Лаэрта"
      : year
        ? "Круг года"
        : index === 8
          ? "Лира Орфея"
          : "Чары Медеи",
    ch.title,
    '<p id="instruction"></p><div id="sequence"></div><div class="row">' +
      labels
        .map(
          (l, i) =>
            '<button class="keypad" data-i="' +
            i +
            '">' +
            icon(
              year ? (i === 0 ? "dead" : "grain") : loom ? "scroll" : "lyre",
            ) +
            "<br>" +
            l +
            " · " +
            (i + 1) +
            "</button>",
        )
        .join("") +
      '</div><p id="hint"></p><button id="again">Сначала</button>',
  );
  const keys = [...document.querySelectorAll(".keypad")];
  let run = 0;
  function glow(i) {
    fx([330, 440, 587][i]);
    keys[i].animate(
      [
        { background: "#ffa437", transform: "translateY(-6px)" },
        { background: "#362847" },
      ],
      { duration: 490 },
    );
  }
  function replay() {
    seq = [];
    run++;
    let ticket = run;
    $("instruction").textContent = year
      ? "Разделите три части года между Аидом и Деметрой. Порядок не важен."
      : loom
        ? "Дневная работа слева направо. Ночью разбирайте узлы в обратном порядке."
        : "Послушайте и сыграйте мелодию по памяти. Клавиши 1, 2, 3 или кнопки внизу.";
    $("sequence").textContent = loom
      ? pattern
          .slice()
          .reverse()
          .map((n) => n + 1)
          .join("   ◆   ")
      : "◇  ".repeat(pattern.length);
    $("hint").textContent = year
      ? "Под землёй — треть года."
      : loom
        ? "Начните с последней нити."
        : "Слушайте…";
    if (!year && !loom) {
      keys.forEach((k) => (k.disabled = true));
      pattern.forEach((n, i) =>
        setTimeout(
          () => {
            if (run === ticket && state === "music") glow(n);
          },
          400 + i * 660,
        ),
      );
      setTimeout(
        () => {
          if (run === ticket && state === "music") {
            keys.forEach((k) => (k.disabled = false));
            $("hint").textContent = "Ваша очередь.";
          }
        },
        400 + 660 * pattern.length,
      );
    }
  }
  keys.forEach(
    (b, i) =>
      (b.onclick = () => {
        glow(i);
        if (!year && pattern[seq.length] !== i) {
          $("hint").textContent = "Подсказка · " + (pattern[seq.length] + 1);
          return;
        }
        seq.push(i);
        $("sequence").textContent = loom
          ? pattern
              .slice(seq.length)
              .reverse()
              .map((n) => n + 1)
              .join("   ◆   ")
          : seq.map((n) => (year ? labels[n] : n + 1)).join("  ◆  ") +
            "  ◇".repeat(pattern.length - seq.length);
        if (seq.length === pattern.length) {
          if (year && seq.filter((n) => !n).length !== 1) {
            replay();
            return;
          }
          setState("field");
          if (year) {
            terrain("wheat");
            renderWorld();
          }
          succeed();
        }
      }),
  );
  $("again").onclick = replay;
  replay();
}
function explode(a, color = "#ffbf51", n = 12) {
  for (let i = 0; i < n; i++)
    g.particles.push({
      ...pos(a.x, a.y),
      life: range(0.35, 0.88),
      color,
      v: range(0, pi * 2),
    });
}
function remove(a) {
  if (
    (g.kind === "lots" && a.id !== "skyBolt") ||
    g.kind === "wax" ||
    g.kind === "herd"
  ) {
    g.decor.push(a);
    settle(
      a,
      g.kind === "wax"
        ? a.id === "ship"
          ? "Одиссей привязан"
          : "Слух защищён"
        : g.kind === "herd"
          ? "В загоне"
          : a.id === "dead"
            ? "Аид · подземный мир"
            : "Посейдон · море",
    );
  }
  g.actors = g.actors.filter((o) => o !== a);
  explode(a);
  fx("bell");
}
function lotsGoal() {
  g.stageTitle = [
    "Отнесите жребий «Подземный мир» Аиду",
    "Зевсу досталось небо. Поднимите молнию · E",
    "Отнесите жребий «Море» Посейдону",
  ][g.count];
  goal(g.stageTitle);
}
function closest() {
  let nearby = [...g.actors, ...(g.memory ? [g.memory] : [])].sort(
    (a, b) => dist(p, a) - dist(p, b),
  );
  return nearby.length && dist(p, nearby[0]) < (divinity.on("gaia") ? 6 : nearby[0].id === "discordFruit" ? 2.75 : 2.55) ? nearby[0] : null;
}
function meter() {
  return Math.sin(g.age * (g.kind === "rhythm" ? 3.3 : 2.2));
}
// The hind lowers her head to drink. Quick movements startle her. Let the
// player hold still during the warning and walk only when her head is down.
function stalk() {
  const h = g.hind,
    a = g.actors[0];
  if (g.count !== 2) return;
  const d = dist(p, a);
  const close = d < 7;
  if (h.flee > 0) {
    h.flee = Math.max(0, h.flee - dt);
    const f = 1 - h.flee / 0.94;
    a.x = h.from.x + (h.to.x - h.from.x) * f;
    a.y = h.from.y + (h.to.y - h.from.y) * f;
    if (!h.flee) {
      h.time = 0;
      h.alert = 0;
    }
    return;
  }
  h.time += dt;
  h.drink = h.time % 4.9 < 2.96;
  if (!close) return;
  if ((p.running && !h.drink) || p.roll || p.swing)
    h.alert += dt * (p.roll || p.swing ? 3.2 : 1.68);
  else h.alert = Math.max(0, h.alert - dt * 0.8);
  if (h.alert >= 1) {
    h.flee = 0.94;
    h.from = pos(a.x, a.y);
    h.to = a.x > 11 ? pos(7.1, -6) : pos(14.2, -6.7);
    fx("low");
    tip("Лань вспугнули. Остановитесь, когда она поднимет голову.");
  }
}
function track(a) {
  const h = g.hind;
  if (a !== g.actors[0])
    return tip(
      g.count ? "Сначала осмотрите сломанную ветку" : "Найдите следы копыт.",
    );
  if (g.count === 2) {
    if (h.flee || !h.drink || p.running)
      return tip("Остановитесь и подождите, пока лань начнёт пить.");
    castGesture(p, a);
    return succeed();
  }
  remove(a);
  g.decor.push(a);
  g.count++;
  settle(a, g.count === 1 ? "Свежие следы" : "Золотой волосок");
  huntObjective();
  goal(g.stageTitle);
  posSave(true);
}
function huntObjective() {
  g.stageTitle =
    g.count === 1
      ? "Следы ведут к сломанной ветке · E"
      : "Идите, пока лань пьёт. Рядом остановитесь и нажмите E";
  if (g.count === 2) g.actors[0].label = "Лань";
}
function signs() {
  const a = g.actors[0],
    h = g.hind;
  if (!a) return;
  if (g.count === 2 && h.drink && !h.flee) {
    const water = screen(a.x - 1.83, a.y + 1.42, 0.22);
    c.save();
    for (let j = 0; j < 2; j++) {
      const k = (t * 0.76 + j / 2) % 1;
      c.globalAlpha = (1 - k) * 0.9;
      dot(
        water.x,
        water.y,
        (0.1 + k * 0.75) * zoom * 54,
        "transparent",
        "#afffeb",
        2,
        0.44,
      );
    }
    c.restore();
  }
  if (g.count < 2 || dist(p, a) > 8) return indicator(a, true);
  const ready = h.drink && !h.flee;
  const txt = h.flee
    ? "Спугнули"
    : !ready
      ? "Замрите"
      : dist(p, a) < 2.55
        ? "Стойте на месте · E"
        : "Лань пьёт · идите";
  const col = ready ? "#82e6da" : "#ffa678";
  box(521, 540, 398, 79, 21, "#130e26e8", col);
  text(txt, 720, 566, 23, col);
  box(553, 593, 334, 8, 4, "#604561");
  const left = h.time % 4.9;
  const width = h.flee
    ? h.flee / 0.94
    : ready
      ? 1 - left / 2.96
      : (4.9 - left) / 1.94;
  box(553, 593, 334 * clamp(width, 0, 1), 8, 4, col);
  if (h.alert > 0) box(553, 606, 334 * Math.min(h.alert, 1), 4, 2, "#ff5550");
}

function action(a = closest()) {
  if (!active() || g.lock) return;
  if (g.echo && g.echo.pass<2) return tip("Слушайте шаги Эвридики");
  if (g.kind === "birds" && !g.scared) {
    if (dist(p, g.clappers) > 2.8) return tip("К трещоткам на пригорке · E");
    g.scared = true;
    g.actors = [];
    g.decor.push(g.clappers);
    for (const bird of g.foes) {
      bird.cool = 1.7;
      explode(bird, "#ffc86c", 12);
    }
    castGesture(p, g.clappers);
    fx("bell");
    goal("Стая поднялась. Стреляйте из лука · J");
    return;
  }
  if (g.team && g.team.phase !== "together") return fleece.use();
  if (g.geryon) return tip("Дождитесь просвета между щитами · J");
  if (g.vault) return vault.use();
  if (g.lab) return labours.use();
  if (g.biome === "maze" && g.kind !== "bull") return knossos.use();
  if (g.kind === "flight") {
    g.started = true;
    return;
  }
  if (a && dist(p, a) <= 2.75 && a === g.memory) return askWitness();
  if (["time", "lid", "rhythm"].includes(g.kind)) {
    if (g.age - g.delay < 0.23) return;
    if (Math.abs(meter()) < (divinity.on("mother") || divinity.on("kron") ? .64 : .34)) {
      g.delay = g.age;
      fx("bell");
      if (g.kind === "rhythm") {
        for (const warrior of g.decor) {
          if (warrior.id !== "hero") continue;
          warrior.shieldHit = t;
          explode(warrior);
        }
      } else explode(p);
      g.count++;
      if (g.count >= (g.kind === "rhythm" ? 4 : 1)) succeed();
    } else tip("Подождите, пока указатель окажется в золотой полосе");
    return;
  }
  if (g.kind === "stones" || g.kind === "bow") return attack();
  if (!a || dist(p, a) > (divinity.on("gaia") ? 6 : 2.75)) {
    const closestTarget = [...g.actors, ...g.foes].sort(
      (a, b) => dist(p, a) - dist(p, b),
    )[0];
    if (closestTarget)
      tip(
        "Подойдите ближе · " + (closestTarget.label || names[closestTarget.id]),
      );
    return;
  }
  castGesture(p, a);
  if (avatars.get(a)?.body) castGesture(a, p);
  if (a.id === "bronzeCoffer") {
    keys.clear();
    tell(
      "wing Мать говорила, я проспал всю бурю. А она просила море уснуть вместе со мной.|wing Тогда она меня спасла. Теперь моя очередь.",
      () => {
        settle(a, "Рассказ Данаи");
        setState("field");
      },
    );
    return;
  }
  if (crossing.action(a)) return;
  if (g.kind === "visit" && a === g.actors[0] && !g.crafted) {
    const id = index + "." + beatNo;
    if (["5.1", "15.1", "16.0"].includes(id)) {
      const stage = g;
      const leave = () => {
        $("overlay").innerHTML = "";
        setState("field");
      };
      hands.open(id, () => {
        if (g !== stage || g.crafted) return;
        g.crafted = true;
        leave();
        succeed();
      }, leave);
      return;
    }
  }
  if (g.kind === "council" || g.kind === "orchard") return converse(a);
  if (
    [
      "stealth",
      "follow",
      "sail",
      "torch",
      "siren",
      "chase",
      "reefs",
      "whirl",
      "maze",
      "return",
    ].includes(g.kind) &&
    dist(p, a) >= 1.96
  ) {
    tip("Подойдите ещё ближе · WASD");
    return;
  }
  if (["herd", "break", "bow"].includes(g.kind)) return;
  let i = step.objects.findIndex(
    (o) => o.label === a.label && a.x === o.x && a.y === o.y,
  );
  switch (g.kind) {
    case "rock":
    case "share":
      if (a.id !== (g.kind === "rock" ? "rock" : "pot")) {
        tip(
          g.kind === "rock"
            ? "Нужен тяжёлый камень"
            : "Под желудком спрятано мясо для людей",
        );
        return;
      }
      break;
    case "sky":
    case "tree":
      holding = true;
      return;
    case "rise":
    case "flood":
    case "conjure":
      if (g.kind === "conjure" && g.count === 0) {
        if (a.label !== "Ночь") return tip("Начните с Ночи");
        remove(a);
        g.count++;
        g.friends.push(a);
        goal("Отведите Ночь к Эребу");
        return;
      }
      if (g.kind === "rise")
        for (let j = 0; j < 8; j++)
          g.decor.push({
            ...pointAt(a.x + j - 4, a.y - 2 + Math.sin(j), "rock"),
            scale: 1.2 + Math.sin(j * 0.6),
          });
      g.effect = g.kind;
      g.progress = 0;
      g.lock = true;
      fx("win");
      return;
    case "lots":
      if (a.id !== ["dead", "skyBolt", "seaGod"][g.count])
        return tip(
          [
            "Аид правит в царстве теней",
            "Зевс управляет небом",
            "У Посейдона трезубец",
          ][g.count],
        );
      remove(a);
      if (++g.count < 3) {
        lotsGoal();
        return;
      }
      break;
    case "stones":
      return;
    case "shield":
      if (!g.raised) return tip("Удерживайте E");
      return attack();
    case "tracks":
      return track(a);
    case "plow":
      if (i !== g.count)
        return tip("Сейчас нужна цель «" + step.objects[g.count].label + "»");
      g.count++;
      remove(a);
      g.decor.push(a, { ...a, id: "seedSprouts", lift: 0.17 });
      if (g.actors.length) return;
      break;
    case "river":
    case "witness":
      remove(a);
      if (g.kind === "witness") {
        g.decor.push(a);
        castGesture(a, p);
        tell(thebesReports[i], () => {
          setState("field");
          if (!g.actors.length) succeed();
        });
        return;
      }
      g.rings.push(a);
      if (g.actors.length) return;
      break;
    case "teeth":
      if (g.count) return;
      remove(a);
      g.count = 1;
      g.delay = g.age + 1.6;
      goal("Воины сражаются друг с другом · добейте оставшихся");
      return;
    case "sphinx":
      return decision(
        "Загадка Сфинкс",
        "Кто утром ходит на четырёх ногах, днём на двух, вечером на трёх, а голос всегда один?",
        ["Лев", "Человек", "Орёл"],
        1,
        () =>
          tell(riddleAnswer, () => {
            setState("field");
            succeed();
          }),
      );
    case "nobody":
      return decision(
        "Имя для Полифема",
        "Великан выпил вино. Какое имя сделает его крик о помощи бессмысленным?",
        ["Царь Итаки", "Одиссей", "Никто"],
        2,
        () => succeed(),
      );
    case "judge":
      if (a.heard) return tip("Выслушайте оставшихся богинь");
      a.heard = true;
      g.count++;
      return tell("a" + (i + 2), () => {
        setState("field");
        if (g.count === 3)
          decision(
            "Суд Париса",
            "Кому вручить яблоко за обещание любви Елены?",
            ["Афродите", "Афине", "Гере"],
            0,
            () => {
              succeed();
              if (scene) scene.focus = g.actors[2];
            },
          );
      });
    case "wax":
      if (i === 2 && g.actors.length > 1)
        return tip("Сначала защитите обоих гребцов");
      remove(a);
      if (g.actors.length) return;
      break;
  }
  succeed();
}
function hurt() {
  if (!active() || p.guard || save.easy || g.lock) return;
  g.wounds = (g.wounds || 0) + 1;
  p.hp--;
  if (g.battle) g.battle.wounded = true;
  p.guard = save.hard ? 0.84 : 1.25;
  p.hit = 0.17;
  shake = Math.max(shake, 0.24);
  if (g.callouts)
    g.callouts.push({ x: p.x, y: p.y, text: "−1", color: "#ff7272", age: 0 });
  explode(p, "#ff6747");
  hpbar();
  fx("hit");
  if (p.hp <= 0) {
    setState("lost");
    panel(
      "Попробуйте снова",
      ch.title,
      '<p>Красная область предупреждает об ударе. Рывок даёт короткую защиту.</p><div class="row"><button id="retryPeace">Без урона</button><button class="primary" onclick="restart()">К последней точке</button></div>',
    );
    const message = document.querySelector("#overlay .panel p");
    const advice = combat.retryTip();
    if (message)
      message.textContent =
        (g.milestone ? "Контрольная точка · " + g.milestone.label + ". " : "") +
        advice;
    $("retryPeace").onclick = () => {
      save.easy = true;
      save.hard = false;
      write();
      restart();
    };
  }
}
function strike(a, n = 1) {
  if (!g.foes.includes(a) || !active()) return;
  if (g.kind === "bull" && !a.stun) return;
  if (g.battle && !(n = champions.damage(n))) return;
  if (!g.battle && g.kind === "duel" && !a.stun) {
    tip("Дождитесь выпада. Ударьте сбоку, когда противник остановится.");
    return;
  }
  if (!g.battle && ["lightning", "typhon"].includes(g.kind) && a.wind > 0) {
    explode(a, "#c3eaff", 5);
    return;
  }
  a.hp -= n;
  if (
    g.battle &&
    a.hp > 0 &&
    a.hp <= a.max / 2 &&
    !g.milestone
  )
    milestone(
      ({typhon:"Вторая фаза боя с Тифоном",lightning:"Вторая фаза боя с Кроном",monster:"Кет · прибой",duel:"Гектор · щит и копьё"})[g.kind],
      { hp: a.hp },
    );
  a.hit = 0.18;
  shake = Math.max(shake, n > 1 ? 0.18 : 0.09);
  if (g.callouts)
    g.callouts.push({
      x: a.x,
      y: a.y,
      text: n > 1 ? "Сильный удар!" : "Удар!",
      color: n > 1 ? "#ffe078" : "#fff4d2",
      age: 0,
    });
  explode(a, "#ffcd88", n > 1 ? 12 : 7);
  fx("hit");
  if (a.hp > 0) return;
  if (g.kind === "bull") g.knot.body = pos(a.x, a.y);
  g.foes.splice(g.foes.indexOf(a), 1);
  if (g.kind !== "dog") defeat(a);
  explode(a);
  if (!g.foes.length) {
    if (g.kind === "dog") {
      g.friends.push(a);
      settle(a, "Кербер идёт за вами");
      g.actors.push({ ...pointAt(15, -7, "dead"), label: "Вернуть Кербера" });
      goal("Отведите стража обратно к Аиду");
    } else succeed();
  }
}
function attack(pressed = false) {
  if (active() && !g.lock && crossing.strike(pressed)) return;
  if (g.team) return;
  if (g.vault) return;
  if (pressed && active() && champions.parry()) return;
  if (g.battle && !save.easy) {
    // One deliberate press starts a combo. A held key from the previous
    // opening cannot start the next one or parry on the player's behalf.
    if (g.battle.mode !== "open") {
      if (pressed) tip("Дождитесь зелёной подсказки и снова нажмите J.");
      return;
    }
    if (pressed) g.battle.combo = true;
    if (!g.battle.combo) return;
  }
  if (g.kind === "dog") {
    if (pressed) tip("Аид запретил оружие. Уклонитесь и удерживайте E.");
    return;
  }
  if (insertScenes[g.kind]) return;
  if (!active() || p.cool > 0 || g.lock) return;
  if (g.kind === "birds" && !g.scared) {
    if (dist(p, g.clappers) > 2.8)
      return tip("Сначала возьмите трещотки Афины на пригорке · E");
    return action();
  }
  if (g.kind === "rhythm") return action(null);
  p.cool = 0.32;
  p.swing = 0.24;
  p.combo = t - (p.lastStrike ?? -2) < 0.84 ? (p.combo + 1) % 3 : 0;
  p.lastStrike = t;
  p.strikeAt = g.foes.reduce(
    (best, a) => (!a.cut && (!best || dist(p, a) < dist(p, best)) ? a : best),
    null,
  );
  if (g.kind === "bull") p.leftHook = !p.leftHook;
  fx("swipe");
  if (g.geryon) return geryon.hit();
  if (g.lab) return labours.hit(pressed);
  let closestFoe = [...g.foes].sort((a, b) => dist(p, a) - dist(p, b))[0];
  switch (g.kind) {
    case "break":
      for (let a of [...g.actors]) if (dist(p, a) < 3.25) remove(a);
      if (!g.actors.length) succeed();
      return;
    case "stones":
      if (g.lastDrop && dist(p, g.lastDrop) < 2.6)
        return tip("Пройдите ещё пару шагов");
      if (g.count >= 4) return;
      g.lastDrop = pos(p.x, p.y);
      g.decor.push(
        pointAt(
          p.x - p.heading.x * 1.6,
          p.y - p.heading.y * 1.6,
          g.count % 2 ? "wife" : "prince",
          2,
        ),
      );
      explode(p);
      g.count++;
      goal(
        g.count < 4
          ? "Бросьте камни за спину · " + g.count + " / 4"
          : "Спуститесь в долину",
      );
      return;
    case "shield":
      if (g.raised && dist(p, g.actors[0]) < 3.4) succeed();
      return;
    case "bow":
      if (g.arrow) return;
      if (dist(p, g.actors[0]) > 1.65) return tip("Встаньте на метку слева");
      g.arrow = { x: -13, y: 0, s: meter() * 0.28 };
      fx("dash");
      return;
    case "lightning":
    case "typhon":
    case "birds":
      if (closestFoe) {
        g.shots.push({
          ...pos(p.x, p.y),
          dest: closestFoe,
          friendly: true,
          life: 2,
        });
        p.face = closestFoe.x > p.x ? 1 : -1;
      }
      return;
  }
  if (closestFoe) p.face = closestFoe.x > p.x ? 1 : -1;
  for (let a of [...g.foes])
    if (dist(a, p) < (g.kind === "bull" ? 2.92 : 3.58))
      strike(a, p.combo === 2 ? 2 : 1);
}
function fight(dt) {
  if (g.kind === "bull") return knossos.fight(g.foes[0]);
  if (g.battle && g.foes.length) champions.tick();
  if (!active()) return;
  for (let a of g.battle ? [] : [...g.foes]) {
    a.cool -= dt;
    a.hit = Math.max(0, (a.hit || 0) - dt);
    let boss = ["duel", "beast", "dog"].includes(g.kind);
    if (a.stun > 0) {
      if (g.kind === "dog" && combat.catchDog(a)) continue;
      a.stun = Math.max(0, a.stun - dt);
      continue;
    }
    if (a.charge > 0) {
      a.charge -= dt;
      a.x = clamp(a.x + a.run.x * dt, -18.5, 19);
      a.y = clamp(a.y + a.run.y * dt, -11, 11);
      if (dist(a, p) < 1.9) hurt();
      if (a.charge <= 0)
        a.stun =
          g.kind === "dog"
            ? save.hard
              ? 1.85
              : 2.35
            : save.hard
              ? 1.25
              : 1.58;
      continue;
    }
    if (a.wind > 0) {
      a.wind -= dt;
      if (a.wind <= 0) {
        if (boss) {
          a.run = dir(a, a.aim, save.hard ? 22 : 19);
          a.charge = 0.44;
        } else combat.fire(a);
        a.cool = (g.kind === "typhon" ? 1.02 : 1.35) * (save.hard ? 0.79 : 1);
      }
      continue;
    }
    const d = dist(p, a);
    a.face = p.x > a.x ? 1 : -1;
    if (a.cool <= 0 && (d < 10 || !boss)) {
      a.aim = pos(p.x, p.y);
      a.wind = save.hard ? 0.64 : 0.82;
      combat.warn(a);
    } else if (!["hydra", "typhon", "monster"].includes(g.kind) && d > 2.1) {
      let v = dir(a, p, dt * 3.3);
      if (clearance(a.x + v.x, a.y + v.y)) {
        a.x += v.x;
        a.y += v.y;
      }
    }
  }
  for (let a of g.shots) {
    a.life -= dt;
    if (a.friendly) {
      let d = dir(a, a.dest, 31 * dt);
      a.x += d.x;
      a.y += d.y;
      if (dist(a, a.dest) < 1.4) {
        strike(a.dest);
        a.life = 0;
      }
    } else {
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      if (dist(a, p) < 1.18) {
        hurt();
        a.life = 0;
      }
    }
  }
  g.shots = g.shots.filter((a) => a.life > 0);
}
function navigate() {
  let k = (a, b) => +(keys.has(a) || keys.has(b));
  let x = k("KeyD", "ArrowRight") - k("KeyA", "ArrowLeft"),
    y = k("KeyS", "ArrowDown") - k("KeyW", "ArrowUp");
  return dir(
    pos(0, 0),
    pos(
      x * Math.cos(orbit) + y * Math.sin(orbit),
      y * Math.cos(orbit) - x * Math.sin(orbit),
    ),
  );
}
function dash() {
  if (g.vault?.support) return;
  if (g.kind === "flight" || g.grab || g.lab?.grip || g.lab?.pushing) return;
  if (!active() || g.lock || (p.cd > 0 && !laurels.extraStep())) return;
  let v = navigate();
  if (!active()) return;
  p.boost = v.x || v.y ? v : p.heading;
  laurels.step(p);
  fx("dash");
}
function updateGame() {
  const before = g;
  if (g.kind === "flight") return flightStep();
  g.age += dt;
  for (let k of ["roll", "swing", "guard", "cool", "hit", "cd"])
    p[k] = Math.max(0, p[k] - dt);
  $("charge").style.width = (laurels.extraStep() ? 100 : 100 - (p.cd / (p.recovery || 1.1)) * 100) + "%";
  if (g.lock) {
    if (g.effect && (g.progress += dt) > 0.95) {
      if (g.kind === "conjure") terrain("birth");
      g.lock = false;
      succeed();
    }
    return;
  }
  if (eurydice.freeze()) return;
  divinity.tick();
  let v =
    g.vault?.support || g.grab || g.lab?.grip || g.lab?.pushing
      ? pos(0, 0)
      : p.roll
        ? p.boost
        : navigate();
  if (!active() || before !== g) return;
  p.running = !!(v.x || v.y);
  if (p.running) {
    p.stride += dt * 11;
    p.heading = v;
    if (Math.abs(v.x) > 0.04) p.face = Math.sign(v.x);
    if (p.id === "ship") p.angle = Math.atan2(-v.y, v.x);
  }
  let speed = p.roll
    ? 24
    : g.sea
      ? 8.2
      : g.hind && g.count === 2 && dist(p, g.actors[0]) < 7
        ? 2.95
        : 6.65;
  if (!p.roll && (divinity.on("messenger") || divinity.on("love"))) speed *= 1.78;
  let nx = p.x + v.x * speed * dt,
    ny = p.y + v.y * speed * dt;
  if (g.kind === "siren" && p.x > -12 && p.x < 13 && ny > -9) ny -= dt * 3.6;
  if (g.kind === "whirl")
    for (let a of g.vortex) {
      let d = dir(p, a, dt * Math.min(5, 25 / dist(p, a)));
      nx += d.x;
      ny += d.y;
    }
  if (clearance(nx, p.y) && clearOfProps(nx, p.y)) p.x = nx;
  if (clearance(p.x, ny) && clearOfProps(p.x, ny)) p.y = ny;
  if (p.roll) explode(p, "#9cffff", 1);
  if (held || keys.has("KeyJ") || keys.has("KeyF")) attack();
  if (before !== g || !active()) return;
  crossing.tick();
  if (g.team) return fleece.tick();
  if (g.geryon) return geryon.tick();
  if (g.hind) return stalk();
  if (g.vault) return vault.tick();
  if (g.lab) return labours.tick();
  if (g.kind === "birds") {
    if (!g.scared) return;
    for (const f of g.foes) f.lift = Math.min(0, (f.lift || 0) + dt * 2.32);
  }
  if (g.foes.length || g.shots.length) fight(dt);
  if (before !== g || !active()) return;
  if (g.biome === "maze") return knossos.walk();
  for (let [i, a] of g.friends.entries()) {
    let follow = i === 0 ? p : g.friends[i - 1];
    if (g.kind === "reefs") {
      a.x = -14 + Math.min(30, g.age * 4);
      a.y = -a.x * 0.33;
      continue;
    }
    if (g.kind === "conjure") {
      const dx = clamp(p.x + (p.x < -21 ? 2.5 : -2.5), -24, 24) - a.x;
      const dy = clamp(p.y - 0.45, -16, 16) - a.y;
      const easing = 1 - Math.exp(-dt * 8);
      a.x += dx * easing;
      a.y += dy * easing;
      a.face = a.x < p.x ? 1 : -1;
      continue;
    }
    if (dist(follow, a) > 1.62) {
      let d = dir(a, follow, dt * 8.2);
      a.x += d.x;
      a.y += d.y;
      a.face = d.x < 0 ? -1 : 1;
    }
  }
  const a = g.actors[0],
    d = a ? dist(a, p) : 99;
  switch (g.kind) {
    case "follow":
    case "stealth":
    case "sail":
    case "reefs":
    case "siren":
    case "whirl":
    case "chase":
      if (d < 1.96) return succeed();
  }
  switch (g.kind) {
    case "follow":
      eurydice.walk(v);
      break;
    case "stealth":
    case "torch":
      g.hazards = Array.from({ length: 4 }, (_, i) =>
        pos(-10 + i * 6, Math.sin(g.age * 1.32 + i * 1.7) * 8),
      );
      if (
        g.hazards.some((z) => dist(z, p) < 2.18) &&
        !p.guard &&
        dist(g.entry, p) > 2.4
      ) {
        p.x = g.entry.x;
        p.y = g.entry.y;
        p.guard = 1.2;
        fx("low");
        tip(
          g.kind === "torch"
            ? "Искра погасла. Пройдите ветер рывком."
            : "Вас заметили. Рывок поможет миновать дозор.",
        );
      }
      if (g.kind === "torch") {
        if (d < 2) return succeed();
        if (!divinity.on("fire")) g.clock += dt;
        if (g.clock > 15) {
          p.x = g.entry.x;
          p.y = g.entry.y;
          g.clock = 0;
          tip("Возьмите искру снова");
        }
      }
      break;
    case "tree":
    case "sky":
      if (d < (divinity.on("gaia") ? 6 : 2.8) && (holding || keys.has("KeyE") || keys.has("Enter"))) {
        g.progress += dt * (divinity.on("athena") || divinity.on("gaia") ? 2.6 : 1);
        if (g.progress >= 1.4) {
          if (g.kind === "tree") {
            worldLife();
            g.sapling.scale = 1.55;
          } else a.h = 4.1;
          renderWorld();
          succeed();
        }
      }
      break;
    case "stones":
      if (g.count >= 4 && d < 2.32) succeed();
      break;
    case "shield":
      g.raised = keys.has("KeyE") || keys.has("Enter") || holding;
      if (!g.raised && p.x > -6) {
        p.x = g.entry.x;
        p.y = g.entry.y;
        tip("Отражение спасёт вас. Держите E, затем ударьте J.");
      }
      break;
    case "herd":
      for (let a of [...g.actors]) {
        if (dist(a, p) < 3.3) {
          let v = dir(p, a, dt * 5.7);
          a.x = clamp(a.x + v.x, -18, 17);
          a.y = clamp(a.y + v.y, -9, 9);
          a.angle = Math.atan2(-v.y, v.x);
        }
        if (a.x > 13) {
          remove(a);
          if (!g.actors.length) succeed();
        }
      }
      break;
    case "teeth":
      if (g.count === 1) {
        for (let a of g.decor.filter((o) => o.id === "bone")) {
          let v = dir(a, pos(6, 0), dt * 2.8);
          a.x += v.x;
          a.y += v.y;
        }
        if (g.age > g.delay) {
          g.count++;
          for (const warrior of g.decor.filter((o) => o.id === "bone"))
            defeat(warrior);
          for (let i of [-1, 1])
            g.foes.push({
              ...pointAt(6 + 2 * i, 0, "bone"),
              hp: 3,
              max: 3,
              cool: 1,
            });
          explode(pos(6, 0));
        }
      }
      break;
    case "chase": {
      let b = g.pursuer,
        f = dir(b, p, dt * 4.25);
      b.x += f.x;
      b.y += f.y;
      if (!g.decor.includes(b)) g.decor.push(b);
      if (dist(p, b) < 1.9) hurt();
      break;
    }
    case "whirl":
    case "reefs":
      if (g.barrage) {
        combat.harbor();
        break;
      }
      for (let [i, z] of g.vortex.entries()) {
        if (g.kind === "reefs")
          z.y = Math.sign(i - 0.5) * (4.9 + Math.sin(g.age * 1.73) * 3.9);
        if (dist(z, p) < 3) hurt();
      }
      break;
    case "siren":
      if (p.y < -5) {
        hurt();
        p.y = 1;
      }
      break;
    case "silence":
      if (p.running || p.swing > 0 || keys.has("KeyE")) g.progress = 0;
      else g.progress += dt;
      if (g.progress > 4) succeed();
      break;
    case "bow":
      if (g.arrow) {
        let a = g.arrow;
        a.x += dt * 27;
        a.y += dt * 27 * a.s;
        if (Math.abs(a.y) > 0.85) {
          tip("Выстрелите, когда линия станет горизонтальной");
          g.arrow = null;
        } else if (a.x > 13) succeed();
      }
      break;
  }
}
function indicator(a, focus) {
  const actor = avatars.get(a)?.body;
  let v = screen(
      a.x,
      a.y,
      a.h +
        (actor?.role === "bull" ? 1.48 : actor ? 1.02 : 0.53) +
        (a.lift || 0) +
        (a.float ? 0.35 : 0),
    ),
    inside = v.x > 96 && v.x < 1344 && v.y > 165 && v.y < 630;
  let x = clamp(v.x, 128, 1312),
    y = clamp(v.y, 175, 622);
  // Keep badges strictly clear of the top-left portrait/hearts and top-right HUD buttons.
  if (x < 355 && y < 225) y = 225;
  if (standaloneScene === "wreath" && x < 485) y = Math.max(y, 242);
  if (x > 1065 && y < 175) y = 175;
  if (!inside) {
    const at = screen(p.x, p.y, 1),
      angle = Math.atan2(v.y - at.y, v.x - at.x);
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    path(
      [pos(-12, -13), pos(17, 0), pos(-12, 13), pos(-6, 0), pos(-12, -13)],
      dark,
      3,
      a.hp ? "#ff705b" : gold,
    );
    c.restore();
    y = Math.min(y + 34, 626);
  }
  if (a.hp && inside) {
    box(x - 55, y - 32, 110, 12, 6, dark, gold);
    box(x - 52, y - 29, (104 * a.hp) / a.max, 6, 3, "#ff4566");
  }
  if (inside && !a.hp && !a.heard && a !== g.memory) {
    glint(x, y + 23 + 4 * Math.sin(t * 4), 12, dark);
    glint(x, y + 23 + 4 * Math.sin(t * 4), 8, gold);
  }
  let label = a.label || names[a.id];
  if (a.life) label += " · " + Math.ceil(a.life);
  if (!inside && a !== g.memory) label += " · " + Math.round(dist(p, a)) + " м";
  if (a === g.memory && !focus) return;
  if (
    focus &&
    setOf(
      "sail stealth siren whirl follow reefs return maze chase torch",
      g.kind,
    )
  )
    label = "➜  " + label;
  else if (focus && !a.hp)
    label =
      (g.kind === "break" ? "J" : g.kind === "herd" ? "→" : "E") +
      "  ·  " +
      label;
  badge(label, clamp(x, 148, 1292), y, focus);
}
function circleAt(a, r, color, line = "#ffcab0") {
  let v = screen(a.x, a.y);
  dot(v.x, v.y, r * 60 * zoom, color, line, 3, 0.66);
}
function trace(points, color, w) {
  path(
    points.map((o) => screen(o.x, o.y, 0.1)),
    color,
    w,
  );
}
function drawUI() {
  c.clearRect(0, 0, W, H);
  const didShake = shake > 0;
  if (didShake) {
    shake = Math.max(0, shake - dt);
    const amp = shake * 22;
    c.save();
    c.translate(Math.sin(t * 73) * amp, Math.cos(t * 61) * amp * 0.7);
  }
  const _unshake = () => {
    if (didShake) c.restore();
  };
  let hero = screen(p.x, p.y),
    h = screen(p.x, p.y, 1.1);
  if (g.biome === "void") {
    let grad = c.createRadialGradient(hero.x, hero.y, 45, hero.x, hero.y, 680);
    grad.addColorStop(0, "#110d3522");
    grad.addColorStop(1, "#09072670");
    c.fillStyle = grad;
    c.fillRect(0, 0, W, H);
    for (let j = 0; j < 120; j++)
      glint(
        (j * 1117) % 1440,
        (j * 317) % 810,
        1.4 + Math.sin(t * 2 + j),
        white,
      );
  }
  if (g.sea)
    for (let j = 0; j < 34; j++)
      glint(
        (j * 113 + t * 18) % 1440,
        (j * 417) % 810,
        Math.abs(Math.sin(t * 2 + j)) * 4,
        white,
      );
  if (g.thread.length > 1 && !g.arrived && !g.faceoff) {
    trace(g.thread, "#5c1029", 9);
    trace(g.thread, "#ff3959", 5);
    trace(g.thread, "#ffcc78", 1.15);
  }
  if (g.kind === "river")
    for (let a of g.rings) trace([a, pos(3, 6), pos(13, 11)], "#50ceefa8", 34);
  if (g.kind === "herd" && !g.geryon) {
    trace([pos(13, -11), pos(13, 11)], gold, 6);
    indicator({ ...pos(16, 0), h: 2, label: "Загон" });
  }
  if (g.kind === "bow") {
    for (let i = 0; i < 12; i++) {
      let z = screen(-10 + i * 2, 0, 0.85);
      box(z.x - 5, z.y, 10, 60, 3, "#613338", dark);
      dot(z.x, z.y, 22, "#67383833", dark, 8);
      dot(z.x, z.y, 22, "transparent", gold, 4);
    }
    c.setLineDash([12, 6]);
    path(
      [screen(-13, 0, 0.85), screen(10, 23 * meter() * 0.28, 0.85)],
      "#a01932",
      5,
    );
    c.setLineDash([]);
    if (g.arrow) {
      let a = screen(g.arrow.x, g.arrow.y, 0.85);
      path([pos(a.x - 65, a.y), a], dark, 6);
      glint(a.x, a.y, 9, white);
    }
  }
  if (g.kind === "torch") {
    sprite("flame", h.x + 50, h.y - 12, 75);
    badge("Искра · " + Math.ceil(15 - g.clock) + " с", 720, 149);
  }
  if (g.kind === "shield" && g.raised) {
    dot(h.x, h.y, 93, "#9dfaff38", "#b4fff6", 4);
  }
  if (g.kind === "sky" || g.kind === "tree") {
    if (g.progress) {
      dot(h.x, h.y, 45 + g.progress * 80, "#ffd17928", gold, 3);
      glint(h.x, h.y - 120, 28 * g.progress, white);
    }
  }
  if (g.effect) {
    if (g.effect === "flood") {
      c.fillStyle = "rgba(50,186,220," + g.progress * 0.75 + ")";
      c.fillRect(0, H * (1 - g.progress), W, H * g.progress);
    } else halo(720, 390, 1100 * g.progress, "#ffeda8");
  }
  for (let o of g.hazards) {
    circleAt(o, 2.18, "#e91d3366");
    let v = screen(o.x, o.y, 0.42);
    glint(v.x, v.y, 22, "#ffba6a");
  }
  if (g.barrage) combat.warnStones();
  for (let a of g.vortex || []) {
    if (g.kind === "reefs") {
      let v = screen(a.x, a.y);
      circleAt(a, 2.9, "#452642aa");
      text("▲", v.x, v.y, 118, "#826379");
    } else
      for (let j = 0; j < 7; j++)
        circleAt(
          a,
          0.28 + ((j * 0.43 + t * 0.92) % 3),
          "#03254236",
          "#9ffcff99",
        );
  }

  if (g.biome === "maze") knossos.draw();
  champions.draw();
  for (let a of g.foes) {
    if (
      !g.battle && !g.lab &&
      !g.geryon &&
      g.kind !== "bull" &&
      a.wind > 0 &&
      !combat.telegraph(a)
    ) {
      let u = screen(a.x, a.y, 0.3),
        v = screen(a.aim.x, a.aim.y, 0.2);
      path([u, v], "#dc193979", 36);
      circleAt(a.aim, 2.6, "#ff002c55");
      circleAt(a.aim, 2.6 * (1 - a.wind), "#ff627d88");
    }
    if (!g.battle && !g.lab && !g.geryon && a.stun > 0) {
      let v = screen(a.x, a.y, a.h + 0.97);
      text("✦ ✦ ✦", v.x, v.y - 36, 26, gold);
      badge(
        g.kind === "dog"
          ? g.grab
            ? "Держите!"
            : "Удерживайте E"
          : "ОГЛУШЁН · J",
        v.x,
        v.y - 68,
        true,
      );
    }
  }
  for (let a of g.shots) {
    let v = screen(a.x, a.y, 1);
    halo(v.x, v.y, 57, a.friendly ? "#fff870" : "#ef254b");
    glint(v.x, v.y, 21, white);
  }
  if (p.swing > 0 && g.kind !== "bow" && g.kind !== "bull") {
    const heavy = p.combo === 2;
    c.save();
    c.translate(h.x, h.y);
    c.scale(p.face * (heavy ? 1.24 : 1), 0.71 * (heavy ? 1.15 : 1));
    c.rotate((heavy ? 1.15 : 0.87) - p.swing * (heavy ? 8.2 : 7));
    c.globalAlpha = Math.min(1, p.swing * 11);
    c.beginPath();
    c.arc(0, 0, 152, -1.25, 1.4);
    c.quadraticCurveTo(181, 12, 43, -146);
    c.fillStyle = heavy ? "#ffe68a" : "#fffedd";
    c.strokeStyle = heavy ? "#ff9f2e" : "#ffc442";
    c.lineWidth = heavy ? 8 : 6;
    c.fill();
    c.stroke();
    c.restore();
  }
  if (g.callouts?.length) {
    for (let i = g.callouts.length - 1; i >= 0; i--) {
      const o = g.callouts[i];
      o.age += dt;
      if (o.age > 0.75) {
        g.callouts.splice(i, 1);
        continue;
      }
      const sv = screen(o.x, o.y, 2.5 + o.age * 1.9);
      c.save();
      c.globalAlpha = 1 - o.age / 0.75;
      text(o.text, sv.x, sv.y, 22, o.color, "Title");
      c.restore();
    }
  }
  for (let a of g.particles) {
    a.life -= dt;
    a.x += Math.cos(a.v) * dt * 3;
    a.y += Math.sin(a.v) * dt * 3;
    let v = screen(a.x, a.y, 1.35 - a.life + 0.3 * Math.sin(a.v));
    glint(v.x, v.y, Math.max(0, a.life * 14), a.color);
  }
  g.particles = g.particles.filter((a) => a.life > 0);
  if (p.hit) {
    c.fillStyle = "#fe214838";
    c.fillRect(0, 0, W, H);
  }
  if (!g.sea) mote();
  ambience();
  stageFX();
  laurels.drawGift();
  if (p.wingTime !== undefined && t - p.wingTime < 0.49) {
    const q = (t - p.wingTime) / 0.49, v = screen(p.x, p.y, 1.15);
    c.save();
    c.globalAlpha = Math.sin(q * pi);
    c.translate(v.x,v.y);
    c.shadowColor = "#ff9824";
    c.shadowBlur = 11;
    for (let side of [-1,1]) for (let j=0;j<7;j++) {
      c.save();
      c.scale(side,1);
      c.rotate(-.88 + j*.184 - .22*Math.sin(q*pi));
      c.fillStyle = j%2 ? "#ffd269" : "#fff7c6";
      c.beginPath();
      c.moveTo(14,2);
      const w=(68+q*58)*(1-j*.073);
      c.quadraticCurveTo(.48*w,-13,w,-8-14*q);
      c.quadraticCurveTo(w*.6,11,14,2);
      c.fill();
      c.restore();
    }
    c.restore();
  }
  for (const a of [...g.decor, ...g.friends])
    if (a.response && t - a.response.at < 2.6) {
      const q = t - a.response.at,
        v = screen(a.x, a.y, a.h + 0.56);
      c.save();
      c.globalAlpha = clamp((2.6 - q) * 2, 0, 1);
      badge("✓ " + a.response.note, v.x, v.y - Math.min(23, q * 26), true);
      c.restore();
    }
  if (g.vault) {
    vault.draw();
    _unshake();
    compass.draw();
    return;
  }
  if (!active()) {
    _unshake();
    return;
  }
  if (g.hind) {
    signs();
    _unshake();
    compass.draw();
    return;
  }
  if (g.lab) {
    labours.draw();
    _unshake();
    compass.draw();
    return;
  }
  if (g.geryon) {
    geryon.draw();
    _unshake();
    compass.draw();
    return;
  }
  if (g.kind === "dog" && g.foes.length) {
    const f = g.foes[0];
    indicator(f, false);
    if (g.grab) {
      box(575, 552, 290, 14, 6, dark, gold);
      box(578, 555, (284 * g.grab) / (save.hard ? 0.9 : 0.68), 8, 4, gold);
    }
    _unshake();
    compass.draw();
    return;
  }
  if (g.team) {
    fleece.draw();
    if (g.team.phase !== "together" && g.team.phase !== "wait") {
      _unshake();
      compass.draw();
      return;
    }
  }
  // Diegetic ground rings, compass chevron and guiding dashes toward the active target
  const primary =
    (g.kind === "lots"
      ? g.actors.find((a) => a.id === ["dead", "skyBolt", "seaGod"][g.count])
      : ["rock", "share"].includes(g.kind)
        ? g.actors.find((a) => a.id === (g.kind === "rock" ? "rock" : "pot"))
        : g.actors.find((a) => !a.heard)) ||
    g.foes.slice().sort((a, b) => dist(p, a) - dist(p, b))[0] ||
    null;
  const pulseR = 0.85 + 0.14 * Math.sin(t * 4.2);
  for (const a of g.actors) {
    if (a.heard) continue;
    circleAt(
      a,
      (a === primary ? 1.15 : 0.85) * pulseR,
      a === primary ? "#ffd96a30" : "#ffd96a16",
      a === primary ? "#ffdf78d8" : "#ffdf7870",
    );
  }
  for (const a of g.foes) {
    circleAt(a, 1.05 * pulseR, "#ff385826", "#ff687cc8");
  }
  if (g.memory) {
    circleAt(g.memory, 0.88 * pulseR, "#7ff0e61c", "#7ff0e6aa");
  }
  if (
    primary &&
    !["maze", "return", "bull", "stealth", "follow"].includes(g.kind)
  ) {
    const dTo = dist(p, primary);
    if (dTo > 3.1) {
      const fromPt = screen(p.x, p.y, 0.25);
      const toPt = screen(primary.x, primary.y, 0.25);
      const ang = Math.atan2(toPt.y - fromPt.y, toPt.x - fromPt.x);
      // Soft guiding dashed line when far (hidden in maze/return so navigation stays a puzzle)
      if (dTo > 6.5 && !["maze", "return"].includes(g.kind)) {
        const steps = 6;
        const maxLen = Math.min(dTo - 1.5, 11);
        for (let k = 1; k <= steps; k++) {
          const frac = k / steps + ((t * 0.45) % (1 / steps));
          if (frac > 1) continue;
          const pt = pos(
            p.x + ((primary.x - p.x) * (maxLen * frac)) / dTo,
            p.y + ((primary.y - p.y) * (maxLen * frac)) / dTo,
          );
          const sv = screen(pt.x, pt.y, 0.2);
          c.save();
          c.globalAlpha = (1 - frac * 0.72) * 0.58;
          dot(sv.x, sv.y, 5, primary.hp ? "#ff887a" : "#ffe388");
          c.restore();
        }
      }
      // Compass chevron orbiting cleanly around hero feet
      c.save();
      c.translate(fromPt.x + Math.cos(ang) * 58, fromPt.y + Math.sin(ang) * 34);
      c.rotate(ang);
      path(
        [pos(-8, -9), pos(13, 0), pos(-8, 9), pos(-3, 0), pos(-8, -9)],
        dark,
        2.5,
        primary.hp ? "#ff6b6b" : gold,
      );
      c.restore();
    }
  }
  divinity.draw();
  if (active()) crossing.draw();
  eurydice.paint();
  let near = closest();
  let hover = mouse && nearestPoint(mouse);
  canvas.style.cursor = hover ? "pointer" : "default";
  inspectTarget(near || hover);
  for (let a of [...g.actors, ...g.foes])
    if (g.kind !== "maze" || p.x > -11) indicator(a, a === near);
  if (g.memory && g.memory === near) indicator(g.memory, true);
  else if (g.memory?.isEcho) {
    const v = screen(g.memory.x, g.memory.y, g.memory.h + 1.1);
    if (v.x > 90 && v.x < 1350 && v.y > 135 && v.y < 625)
      badge("…  " + g.memory.label, v.x, v.y);
  }
  if (["rhythm", "time", "lid", "silence"].includes(g.kind)) {
    let calm = g.kind === "silence";
    box(438, 564, 564, 58, 13, "#1c132aee", gold, 2);
    box(458, 582, 524, 22, 7, "#5b435f");
    if (calm) {
      box(458, 582, 524 * Math.min(1, g.progress / 4), 22, 6, "#dcb064");
      badge(
        ["Одиссей…", "Ты слышишь меня?", "Это я, Пенелопа…", "Ответь мне!"][
          Math.floor(g.progress)
        ] || "Тишина",
        720,
        528,
      );
    } else {
      const width = divinity.on("mother") || divinity.on("kron") ? 335 : 178;
      box(720-width/2, 580, width, 26, 6, "#f4b751");
      glint(720 + 262 * meter(), 593, 21, white);
      if (g.kind === "rhythm")
        badge("Щиты куретов · " + g.count + " / 4", 720, 532);
    }
  }
  _unshake();
  compass.draw();
}
function startAnimationLoop() {
  // Keep only one animation request alive when WebKit restores a hidden window.
  let pending;
  function tick(now) {
    pending = requestAnimationFrame(tick);
    frame(now);
  }
  function wake() {
    if (document.hidden) return;
    cancelAnimationFrame(pending);
    last = undefined;
    pending = requestAnimationFrame(tick);
  }
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("pageshow", wake);
  window.addEventListener("focus", wake);
  pending = requestAnimationFrame(tick);
}
function frame(now) {
  dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  t += dt;
  journal.clock();
  waymark.frame();
  if (prologue.active()) return prologue.tick();
  score.mix();
  if (state === "fates") return;
  if (state === "night") return nightPlay.frame();
  if (state === "arena") return arena.frame();
  if (active()) updateGame();
  if (state === "roads") roads.frame();
  if (["menu", "settings", "contents", "chooser", "quit", "screenings"].includes(state))
    drawTitle();
  if (state === "gallery" || (state === "film" && !scene?.plate))
    portraits.render();
  if (active() || state === "film") {
    if (scene?.movie) {
      c.clearRect(0, 0, W, H);
      $("subtitles").textContent =
        movie.currentTime < 4
          ? "Греки оставили коня и скрылись за Тенедосом."
          : movie.currentTime < 8.3
            ? "Троянцы сами втащили коня в город."
            : movie.currentTime < 12.9
              ? "Ночью флот вернулся."
              : "Отряд Одиссея открыл ворота.";
    } else if (scene?.inset) {
      playScene.frame();
      if (
        $("film").classList.contains("artOnly") ||
        $("plateNote") ||
        scene.branch != null
      )
        return;
    } else if (scene?.plate) {
      enactments3d.plate();
      if ($("film").classList.contains("artOnly") || $("plateNote")) return;
    } else if (scene?.full) cinema();
    else if (active() && g.kind === "flight") drawFlight();
    else {
      trackShot();
      worldLife();
      renderWorld();
      drawUI();
      kleos.clock();
    }
    if (
      scene &&
      !scene.movie &&
      auto &&
      t - scene.start > Math.max(3.4, scene.line.text.length / 14 + 1) &&
      !window.speechSynthesis?.speaking
    )
      nextLine();
  }
}
function keyAdvance() {
  if (scene?.movie) {
    $("auto").click();
    return;
  }
  nextLine();
}
addEventListener("pointerdown", unlock, { capture: true });
addEventListener("keydown", (e) => {
  if (
    e.metaKey ||
    e.altKey ||
    e.ctrlKey ||
    state === "load" ||
    ["kinSearch", "godSearch", "godGroup"].includes(e.target?.id)
  )
    return;
  unlock();
  if (state === "fates") return fatePlay.key(e);
  if (state === "night") return nightPlay.key(e);
  if (state === "after") return afterwords.key(e);
  if (state === "arena") return arena.key(e);
  if (state === "gifts") {
    if(e.code==="Escape")resume();
    return;
  }
  if (state === "laurels") {
    if (e.code === "Escape") laurels.close();
    return;
  }
  if (
    prologue.key(e) ||
    playScene.key(e) ||
    kleos.keyboard(e) ||
    folio.key(e) ||
    itinerary.key(e) ||
    eurydice.key(e) ||
    pace.key(e) ||
    hands.key(e) ||
    variants.key(e) ||
    journal.keyDown(e) ||
    riddles.key(e) ||
    album.key(e) ||
    handleMenu(e)
  )
    return;
  if (state === "info" && !e.repeat && knossos.key(e.code)) {
    e.preventDefault();
    return;
  }
  if (state === "roads") return roads.key(e);
  if (state === "choice" && $("turnNext")) {
    if (e.repeat) return;
    if (e.code === "Escape") {
      e.preventDefault();
      return titleScreen();
    }
    if (["Enter", "KeyE", "Space"].includes(e.code) && !$("turnNext").hidden) {
      e.preventDefault();
      return $("turnNext").click();
    }
  }
  if (state === "selection") {
    if (e.code === "Escape") contents();
    return;
  }
  if (state === "gallery") {
    if (e.code === "Escape") contents();
    else if (
      e.target.tagName !== "SELECT" &&
      ["ArrowLeft", "ArrowRight"].includes(e.code)
    ) {
      e.preventDefault();
      portraits.move(e.code === "ArrowLeft" ? -1 : 1);
    } else if (/^Digit[1-5]$/.test(e.code))
      portraits.choose(+e.code.slice(-1) - 1);
    return;
  }
  if (
    ((state === "film" && scene?.recap && !save.noTests) ||
      state === "library") &&
    /^Digit[1-3]$/.test(e.code) &&
    !e.repeat
  ) {
    const root = state === "film" ? $("remember") : $("overlay");
    root
      .querySelectorAll(".recallChoices button")
      [+e.code.slice(-1) - 1]?.click();
    return;
  }
  if (state === "menu") {
    if (e.target.tagName === "BUTTON") return;
    if (e.code === "Enter" || e.code === "Space") {
      e.preventDefault();
      startBook();
    }
    if (e.code === "KeyM") library();
    return;
  }
  if (e.code === "Tab") {
    e.preventDefault();
    if (!e.repeat) mapView();
    return;
  }
  if (e.repeat) return;
  if (e.code === "Escape") {
    if (state === "library") closeBook();
    else if (state === "film") nextLine(true);
    else pause();
    return;
  }
  if (e.code === "KeyQ" && active()) {
    contextView();
    return;
  }
  if (e.code === "KeyM") {
    if (state === "library") closeBook();
    else if (active()) library();
    return;
  }
  if (e.code === "KeyV") {
    $("sound").click();
    return;
  }
  if (compass.key(e)) return;
  if (state === "film") {
    // A dodge or rapid E press at the moment of success must not dismiss the reply.
    if (
      g?.completed &&
      t - g.completed < 0.33 &&
      ["Space", "KeyE"].includes(e.code)
    ) {
      e.preventDefault();
      return;
    }
    if (e.code === "ArrowLeft") return previousLine();
    if (["Enter", "Space", "KeyE", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
      keyAdvance();
    }
    return;
  }
  if (!active()) {
    if (/^Digit[1-4]$/.test(e.code))
      document
        .querySelectorAll(".choice,.keypad")
        [Number(e.code.slice(-1)) - 1]?.click();
    return;
  }
  e.preventDefault();
  if (e.code === "KeyK") return divinity.use();
  if (e.code === "KeyC") orbit = 0;
  keys.add(e.code);
  if (g.kind === "flight" && setOf("ArrowDown ArrowUp KeyS KeyW", e.code)) {
    g.started = true;
    g.pointerHeight = null;
  }
  if (e.code === "Enter" || e.code === "KeyE") action();
  if (e.code === "Space" || e.code === "ShiftLeft") dash();
  if (e.code === "KeyJ" || e.code === "KeyF") attack(true);
});
addEventListener("keyup", (e) => {
  keys.delete(e.code);
  if (["KeyE", "Enter"].includes(e.code)) holding = false;
});
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointerdown = (e) => {
  if (!active() || (g.echo && g.echo.mode!=="walk")) return;
  if (g.kind === "flight") {
    g.started = true;
    g.pointerHeight = point(e).y;
    return;
  }
  if (e.button === 2) return dash();
  if (setOf("rhythm time lid", g.kind)) return action(null);
  let m = point(e);
  let item = nearestPoint(m);
  let f = g.foes.includes(item) ? item : null,
    a = f ? null : item;
  if (g.kind === "bow" && dist(p, g.actors[0]) < 1.65) return attack();
  if (f || (a && ["break", "shield"].includes(g.kind))) {
    if (
      !g.geryon &&
      !["lightning", "typhon", "birds"].includes(g.kind) &&
      dist(p, item) > 3.25
    )
      return tip("Подойдите ближе · WASD или стрелки");
    held = true;
    return attack(true);
  }
  if (a) return action(a);
  tip("Движение · WASD или стрелки　　Действие · E");
};
canvas.onpointermove = (e) => {
  mouse = point(e);
  if (active() && g.kind === "flight" && e.buttons === 1) {
    g.pointerHeight = mouse.y;
    return;
  }
};
canvas.onpointerleave = () => (mouse = null);
addEventListener("pointerup", () => {
  held = false;
});
canvas.addEventListener(
  "wheel",
  (e) => {
    if (active()) {
      save.view = clamp(save.view - e.deltaY * 0.001, 0.8, 1.32);
      write();
    }
  },
  { passive: true },
);
addEventListener("blur", () => {
  keys.clear();
  held = false;
  holding = false;
  if (state === "roads") roads.pause();
  if (
    active() &&
    (g.vault?.support || g.hind || g.foes.length || g.kind === "stealth")
  )
    pause();
});
$("hit").onpointerdown = () => {
  held = true;
  attack(true);
};
$("use").onclick = () => action();
$("roll").onclick = dash;
boot();
$("objective").onclick = contextView;
