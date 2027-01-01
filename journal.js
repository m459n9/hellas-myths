"use strict";
const journal = (() => {
  const key = (n) => "hellas-slot-1-" + n;
  let origin,
    elapsed = 0,
    idle = 0,
    previous = performance.now();
  for (const e of ["pointermove", "pointerdown", "keydown", "wheel"])
    addEventListener(
      e,
      () => {
        idle = 0;
      },
      { passive: true },
    );
  function clock() {
    const now = performance.now(),
      real = Math.min(2, (now - previous) / 1000);
    previous = now;
    idle += real;
    if (
      standaloneScene ||
      prologue.flag() || prologue.waiting() ||
      document.hidden ||
      idle > 90 ||
      ![
        "field",
        "laurels",
        "film",
        "roads",
        "choice",
        "music",
        "riddle",
        "library",
      ].includes(state)
    )
      return;
    elapsed += real;
    if (elapsed >= 15) flush();
  }
  function flush() {
    if (elapsed > 0) {
      save.played = (save.played || 0) + elapsed;
      elapsed = 0;
      write();
    }
  }
  addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) flush();
  });
  const duration = (data) =>
    Math.floor((data.played || 0) / 3600) +
    " ч " +
    Math.floor(((data.played || 0) / 60) % 60) +
    " мин";
  function label(data) {
    if (data.lastMode === "walk" && data.explore)
      return (
        "Гермес · " +
        (data.explore.abroad
          ? "Ээя"
          : regions[data.explore.area]?.name || "Эллада")
      );
    const s = data.stages[data.index];
    return (
      roman(data.index) +
      " · " +
      chapters[data.index].title +
      (s ? " · " + (s.step + 1) + "/" + journeys[data.index].length : "") +
      (s?.milestone
        ? " · " + s.milestone.label
        : s?.vault
          ? " · яблоки " + s.vault.fruit + "/3"
          : s?.riddle
            ? " · загадка"
            : "")
    );
  }
  function read(n) {
    try {
      const d = JSON.parse(localStorage.getItem(key(n)));
      if (d?.data?.stages) migrateLabours(d.data);
      return d?.data?.stages &&
        chapters[d.data.index] &&
        Array.isArray(d.data.done)
        ? d
        : null;
    } catch {
      return null;
    }
  }
  function keep(n) {
    try {
      const s = JSON.stringify({ time: Date.now(), data: save });
      localStorage.setItem(key(n), s);
      return localStorage.getItem(key(n)) === s;
    } catch {
      return false;
    }
  }
  function open() {
    origin = state;
    if (origin === "roads") {
      wander.pause();
      $("roads").hidden = true;
    }
    flush();
    setState("journal");
    list();
  }
  function list(note = "") {
    const allow = hasJourney() || inHellas();
    panel(
      "Сохранения",
      "В игре　·　" + duration(save),
      '<small id="saveNote" role="status"></small>' +
        [1, 2, 3, 0]
          .map((n) => {
            const d = read(n);
            if (!n && !d) return "";
            return (
              '<div class="savePlace"><div><strong>' +
              (n ? "Запись " + n : "До загрузки") +
              "</strong>　" +
              (d ? label(d.data) : "Свободно") +
              "<small>" +
              (d
                ? new Date(d.time).toLocaleString("ru-RU") +
                  "　·　" +
                  duration(d.data)
                : "") +
              "</small></div>" +
              (n && allow
                ? '<button id="store' +
                  n +
                  '" onclick="journal.choose(' +
                  n +
                  ',false)">Записать</button>'
                : "") +
              (d
                ? '<button id="load' +
                  n +
                  '" class="primary" onclick="journal.choose(' +
                  n +
                  ',true)">Загрузить</button>'
                : "") +
              "</div>"
            );
          })
          .join("") +
        '<small>Запись хранит последнюю контрольную точку. В долгих боях, загадках и Лабиринте есть промежуточные точки. Альбом общий.</small><div class="row"><button id="slotsBack" onclick="journal.back()">‹　Вернуться</button></div>',
    );
    document.querySelector(".panel").classList.add("journalPanel");
    $("saveNote").textContent =
      note ||
      (allow
        ? "Сейчас　·　" + label(save)
        : "Начните путешествие, чтобы сохранить игру.");
  }
  function back() {
    if (origin === "roads") {
      setState("roads");
      $("roads").hidden = false;
      $("overlay").hidden = true;
    } else if (origin === "pause") {
      setState("field");
      pause();
    } else if (origin === "riddle") {
      setState("riddle");
      riddles.show();
    } else options();
  }
  function choose(n, load) {
    const d = read(n);
    function apply() {
      const error = () =>
        list(
          "Запись не удалась. Проверьте доступ к хранилищу и свободное место.",
        );
      if (!load) return keep(n) ? list("Сохранено　·　Запись " + n) : error();
      if (!d) return list("Запись недоступна");
      if ((hasJourney() || inHellas()) && !keep(0)) return error();
      const old = save;
      try {
        localStorage.setItem("hellas-journey-2", JSON.stringify(d.data));
      } catch {
        return error();
      }
      if (origin === "roads") roads.close();
      save = d.data;
      for (const k of [
        "view",
        "sound",
        "talk",
        "flat",
        "fine",
        "hard",
        "easy",
        "musicLevel",
        "effects",
        "noTests",
      ])
        save[k] = old[k];
      write();
      titleScreen();
      startBook();
    }
    if (!d && !load) return apply();
    panel(
      load ? "Вернуться к этой записи?" : "Заменить запись " + n + "?",
      label(d.data),
      "<p>" +
        (load
          ? "Текущий путь останется в строке «До загрузки»."
          : "Предыдущая запись в этой ячейке будет заменена.") +
        '</p><div class="row"><button id="keepPlaying">Отмена</button><button class="primary" id="slotConfirm">' +
        (load ? "Загрузить" : "Заменить") +
        "</button></div>",
    );
    $("keepPlaying").onclick = () => list();
    $("slotConfirm").onclick = apply;
  }
  function keyDown(e) {
    if (state !== "journal") return false;
    if (e.code === "Escape" && !e.repeat) {
      e.preventDefault();
      if ($("keepPlaying")) list();
      else back();
    }
    return true;
  }
  return { clock, open, back, choose, keyDown, flush, duration };
})();
