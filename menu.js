"use strict";
function hasJourney() {
  return !!(save.stages[save.index] || save.done.length || save.index > 0);
}
function inHellas() {
  return !!(save.explore && (!hasJourney() || save.lastMode === "walk"));
}
function titleScreen() {
  standaloneScene = false;
  stopFilm();
  index = save.index;
  ch = chapters[index];
  setState("menu");
  drawTitle();
  const version = "__HELLAS_VERSION__";
  const playing = hasJourney() || inHellas();
  const last = inHellas()
    ? "Гермес　·　" +
      (save.explore.abroad
        ? "Ээя"
        : regions[save.explore.area]?.name || "Эллада")
    : roman(index) + "　·　" + ch.title;
  $("overlay").innerHTML =
    `<div class="titleBox"><div class="cap">Нити мифов</div><h2>Эллада</h2><p>От Хаоса до Итаки</p>
 <nav id="mainMenu" aria-label="Главное меню">
 <button id="newGame" class="${playing ? "" : "primary"}" onclick="chooseJourney()">Новая игра</button>
 <button id="start" ${playing ? 'class="primary"' : "disabled"} onclick="startBook()">Продолжить</button>
 <button id="settings" onclick="options()">Настройки</button>
 <button id="readBook" onclick="contents()">Книга</button>
 <button id="tests" onclick="library(6,0)">Тесты</button>
 <button id="exitGame" onclick="leaveGame()">Выйти</button></nav>
 <small>${!persistent ? "Сохранения недоступны" : playing ? last : "Пять актов　◆　20 глав"}</small>
 <span class="buildNumber">${version.startsWith("_") ? "Сборка для разработки" : "Версия " + version}</span></div>`;
}
function startBook() {
  if (inHellas()) return roads.wander();
  if (!hasJourney()) return chooseJourney();
  if (!save.stages[save.index] && save.done.includes(save.index)) {
    if (save.index === 19) {
      if (Number.isFinite(save.codaAt)) return tell("@coda", ending);
      return ending();
    }
    return enter(save.index + 1, true);
  }
  enter(save.index, true);
}
function chooseJourney() {
  setState("chooser");
  $("overlay").innerHTML =
    `<div class="modeSelection"><div class="cap">Новая игра</div><h2>Откуда начать?</h2>
 <div class="modes"><button id="campaignMode" onclick="beginMode('campaign')"><img src="${file("mode-gaia.webp")}" alt="Гея"><img class="levelPreview" src="${file("preview-story.jpg")}" alt=""><span>С ГЕЕЙ　 ·　 5 АКТОВ</span><strong>Рождение мира</strong>Вид сверху. Пройди путь от рождения Земли до возвращения Одиссея. Меняй героев, сражайся и решай загадки.</button>
 <button id="freeWalk" onclick="beginMode('walk')"><img src="${file("mode-messenger.webp")}" alt="Гермес"><img class="levelPreview" src="${file("preview-walk.jpg")}" alt=""><span>С ГЕРМЕСОМ　 ·　 2 ОСТРОВА</span><strong>Свободная прогулка</strong>Вид со спины. Пройди девять областей от Дельф до Крита. На карте M открой остров Кирки.</button></div>
 <div class="previewTip">Наведи на портрет, чтобы увидеть кадр из игры</div><button onclick="titleScreen()">‹　Назад</button></div>`;
}
function beginMode(which, reset = false) {
  journal.flush();
  const walk = which === "walk",
    existing = walk ? save.explore : hasJourney();
  if (existing && !reset) {
    setState("chooser");
    panel(
      "Начать заново?",
      walk ? "Прогулка с Гермесом" : "Сюжетная кампания",
      `<p>${walk ? "Открыто историй　" + Object.keys(save.explore.done).length + " / 9　·　Ээя　" + (save.explore.aeaea?.step || 0) + " / 7" : "Глава " + roman(save.index) + " · " + chapters[save.index].title}</p><p>Новый старт заменит сохранение этого режима. Отметки в книге, результаты тестов и другой режим сохранятся.</p><div class="row"><button onclick="chooseJourney()">Назад</button><button id="restartMode" onclick="beginMode('${which}',true)">Начать заново</button><button class="primary" id="resumeMode">Продолжить</button></div>`,
    );
    $("resumeMode").onclick = () =>
      walk ? launchWalk() : enter(save.index, true);
    return;
  }
  if (walk) {
    delete save.explore;
    return launchWalk();
  }
  pace.reset();
  delete save.codaAt;
  Object.assign(save, {
    index: 0,
    stages: {},
    done: [],
    ending: false,
    lastMode: "campaign",
  });
  write();
  enter(0);
}
function launchWalk() {
  titleScreen();
  roads.wander();
}
function contents() {
  setState("contents");
  $("overlay").innerHTML =
    `<div class="bookContents"><div class="cap">Книга Эллады</div><h2>Оглавление</h2>
 <button id="openFates" onclick="fatePlay.open(null,contents)">Судьбы · ${fatePlay.total()} / ${fates.length}　›</button>
 <button id="openNights" onclick="nightPlay.open(Math.max(0,nightTales.findIndex(t=>nightPlay.count(t.i)<3)))">Приключения · ${nightTales.reduce((sum,t)=>sum+nightPlay.count(t.i),0)} / 36　›</button>
 <div class="contentsGrid">
 <button id="filmLibrary" onclick="prologue.library()">Кинозал<small>Фильмы всех глав и финал　›</small></button>
 <button id="kinScenesButton" onclick="kinScenes.open(index)">Кто есть кто <small>Узнай героя по поступку　·　20 схем　›</small></button>
 <button onclick="library(0,index)" id="allChapters">Главы, боги и родословная<small>Истории, развязки и источники</small></button>
 <button onclick="roads.open();roads.atlas()" id="allMyths">Атлас преданий<small>Свитки, версии мифов и поиск</small></button>
 <button id="galleryButton" onclick="portraits.open()">Герои Эллады<small>Рассмотри фигуры в движении</small></button>
 <button id="duets" onclick="roads.open();roads.voices()">Два голоса<small>Чтение на двенадцать вечеров</small></button>
 <button id="pathsButton" onclick="roads.open()">Большие путешествия<small>Пять дорог по три подглавы</small></button>
 <button id="forksButton" onclick="roads.open();roads.forks()">На перепутье<small>Десять побочных заданий</small></button>
 <button id="stories" onclick="storySelection()">Отдельные сцены<small>Геракл, Лабиринт, полёт, суд и сад</small></button>
 <button id="visit" onclick="launchWalk()">Дороги Эллады<small>Карта и прогулка с Гермесом</small></button></div>
 <div class="row"><button onclick="titleScreen()">‹　Главное меню</button><button id="laurelTrial" onclick="laurels.open(chapters[index]?.era || 0,contents)">Испытания · ${laurels.count()} / 5</button><button id="arenaPlay" onclick="arena.open()">Поединки богов</button><button id="plan" onclick="itinerary.open()">12 вечеров</button><button class="primary" id="openAlbum" onclick="album.open()">Альбом событий　·　${album.count()}</button></div></div>`;
}
function options() {
  setState("settings");
  const toggles = [
    ["sound", "Звук", false],
    ["talk", "Читать диалоги вслух", false],
    ["noTests", "Вопросы после глав", true],
    ["easy", "Получать урон в бою", true],
    ["hard", "Сложный бой · 3 сердца", false],
    ["flat", "Перспективная камера", true],
    ["fine", "Высокая чёткость 3D", false],
  ];
  const rows = [
    ["musicLevel", "Музыка"],
    ["effects", "Звуки действий"],
  ];
  panel(
    "Настройки",
    "Эллада",
    `<div class="prefGrid">${toggles.map(([id, label]) => `<label>${label}<button role="switch" id="pref-${id}" aria-label="${label}"></button></label>`).join("")}${rows.map(([id, label]) => `<label>${label}<span><input type="range" id="pref-${id}" min="0" max="100" value="${Math.round((save[id] ?? 1) * 100)}"><output>${Math.round((save[id] ?? 1) * 100)}%</output></span></label>`).join("")}</div>
 <small>Для чтения вслух нужен русский системный голос.</small>
 <div class="row"><button id="slots" onclick="journal.open()">Сохранения</button><button class="primary" onclick="titleScreen()">Готово</button></div>`,
  );
  for (const [key, , invert] of toggles) {
    const b = $("pref-" + key);
    const refresh = () => {
      const on = !!save[key] !== invert;
      b.textContent = on ? "Вкл" : "Выкл";
      b.setAttribute("aria-checked", on);
    };
    b.onclick = () => {
      save[key] = !save[key];
      if ((key === "easy" || key === "hard") && save[key]) {
        const other = key === "easy" ? "hard" : "easy";
        save[other] = false;
        const on = other === "easy";
        $("pref-" + other).textContent = on ? "Вкл" : "Выкл";
        $("pref-" + other).setAttribute("aria-checked", on);
      }
      write();
      refresh();
      if (key === "fine") {
        optics.release();
        renderer.setPixelRatio(save.fine ? 1.5 : 1);
      }
      if (key === "sound") sound();
      if (key === "talk" && !save.talk) speechStop();
    };
    refresh();
  }
  for (const [key] of rows) {
    const slider = $("pref-" + key);
    slider.oninput = () => {
      save[key] = +slider.value / 100;
      slider.nextElementSibling.value = slider.value + "%";
      write();
    };
    if (key === "effects") slider.onchange = () => fx("bell");
  }
}
function leaveGame() {
  setState("quit");
  panel(
    "Выйти из игры?",
    "Эллада",
    `<p>${persistent ? "Твой прогресс сохранён на этом устройстве." : "В этом окне не удалось сохранить прогресс."}</p><div class="row"><button onclick="titleScreen()">Отмена</button><button id="confirmExit" class="primary">Выйти</button></div>`,
  );
  $("confirmExit").onclick = () => {
    write();
    score.mute();
    speechStop();
    setState("closed");
    if (window.webkit?.messageHandlers?.quitHellas) {
      window.webkit.messageHandlers.quitHellas.postMessage("exit");
      return;
    }
    panel(
      "До встречи",
      "Эллада",
      '<p>Теперь вкладку можно закрыть.</p><button onclick="titleScreen();sound()">Вернуться в игру</button>',
    );
    window.close();
  };
}
function handleMenu(e) {
  if (state === "menu" && ["ArrowDown", "ArrowUp"].includes(e.code)) {
    const list = [...document.querySelectorAll("#mainMenu button:enabled")];
    let n = list.indexOf(document.activeElement);
    e.preventDefault();
    list[
      n < 0
        ? e.code === "ArrowDown"
          ? 0
          : list.length - 1
        : (n + (e.code === "ArrowDown" ? 1 : -1) + list.length) % list.length
    ].focus();
    return true;
  }
  if (!["chooser", "settings", "quit", "closed", "contents"].includes(state))
    return false;
  if (e.code === "Escape") {
    titleScreen();
    sound();
  }
  return true;
}
