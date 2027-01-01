"use strict";
// The same cues run in the campaign and from the album. The album never enters
// a playable level or writes an autosave. Only the original run earns a plate.
const playScene = (() => {
  let inAlbum = false;
  const children = ["Гестия", "Деметра", "Гера", "Аид", "Посейдон", "Камень"];
  const colors = [
    "#f78c6d",
    "#badd74",
    "#d8a2f9",
    "#94b5f3",
    "#8cf3e9",
    "#ffdc91",
  ];
  const signs = ["очаг", "хлеб", "брак", "мир мёртвых", "море", "подмена"];
  function clear() {
    if (scene?.phase) titanMemory.clear();
    $("film").classList.remove("drama", "stageDrama");
  }
  function show(tag) {
    const { a, n, line, phase, num } = dramas.resolve(tag);
    const continuing = phase && phase === scene?.phase;
    if (!continuing) clear();
    scene = {
      start: t,
      plate: true,
      inset: a,
      n,
      phase,
      num,
      line,
      mainLine: line,
      branch: null,
    };
    const seen = album.isOpen(a);
    const pending = !inAlbum && !seen && a.unlockBeat != null && beatNo < a.unlockBeat;
    const saved = !pending && (inAlbum || album.unlockDrama(a));
    const host = $("plateLayer");
    $("film").className = "illustrated drama" + (phase ? " stageDrama" : "");
    $("script").classList.remove("live");
    $("bust").replaceChildren();
    $("slate").hidden = true;
    $("auto").textContent = "Авто";
    $("auto").classList.toggle("active", auto);
    $("plateToggle").textContent = "Без текста";
    $("plateTitle").textContent = "";
    $("caption").textContent = "Глава " + roman(a.chapter) + "　·　" + a.title;
    $("source").textContent =
      (pending
        ? "В альбоме после зелья"
        : inAlbum
          ? "Повтор"
          : saved
            ? seen
              ? "В альбоме"
              : "Добавлено в альбом"
            : "До закрытия игры") +
      "　·　" +
      (line.heading === "Сказитель" ? "Пересказ" : "Реплика для игры");
    c.clearRect(0, 0, W, H);
    const questions = document.createElement("nav");
    questions.id = "dramaQuestions";
    if (phase) {
      const child = phase === "release" ? 5 - num : num;
      const banner = document.createElement("aside");
      banner.className = "birthRecord";
      banner.style.setProperty("--mark", colors[child]);
      banner.innerHTML =
        "<span>" +
        (phase === "swallow" ? "У трона Крона" : "Возвращение") +
        "</span><b>" +
        children[child] +
        "</b><em>" +
        signs[child] +
        "</em>";
      host.append(banner);
      const b = document.createElement("button");
      b.textContent = "↺　Ещё раз";
      b.id = "playAgain";
      b.onclick = () => {
        scene.start = t;
        voice();
      };
      questions.append(b);
      if (phase === "release" || num === 5)
        $("source").textContent =
          "Сценическая реконструкция　·　" +
          (phase === "release"
            ? "порядок после камня выбран для игры"
            : "каменный свёрток");
    } else {
      host.append(album.art(a, true));
    }
    if (!phase)
      a.questions.forEach(([label], i) => {
        const b = document.createElement("button");
        b.textContent = i + 1 + "　" + label;
        b.dataset.aside = i;
        b.onclick = () => ask(scene.branch === i ? null : i);
        questions.append(b);
      });
    host.append(questions);
    writeLine();
    frame();
  }
  function writeLine() {
    const s = scene.line;
    $("who").textContent = s.heading;
    $("speech").style.fontSize = s.text.length > 148 ? "22px" : "";
    $("speech").textContent = s.text;
    $("next").textContent =
      scene.branch != null
        ? "К сцене ↩"
        : queue.length
          ? "Далее ›"
          : inAlbum
            ? "В альбом"
            : "Продолжить ›";
    $("dramaQuestions")
      .querySelectorAll("[data-aside]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", scene.branch === +b.dataset.aside),
      );
    voice();
  }
  function ask(i) {
    if (!scene?.inset || scene.phase) return;
    scene.branch = i;
    if (i === null) scene.line = scene.mainLine;
    else {
      const [, heading, text] = scene.inset.questions[i];
      scene.line = { id: "n", heading, text };
    }
    scene.start = t;
    $("source").textContent =
      i == null
        ? "По мотивам　·　" + scene.inset.source
        : scene.line.heading === "Сказитель"
          ? "О событии　·　Пересказ"
          : "Авторская реплика";
    writeLine();
  }
  function key(e) {
    if (
      state !== "film" ||
      !scene?.inset ||
      $("plateNote") ||
      $("film").classList.contains("artOnly")
    )
      return false;
    if (!scene.phase && /^(Digit[12]|Numpad[12])$/.test(e.code)) {
      e.preventDefault();
      if (!e.repeat) {
        const v = +e.code.slice(-1) - 1;
        ask(v === scene.branch ? null : v);
      }
      return true;
    }
    if (
      scene.branch != null &&
      ["Escape", "Enter", "Space", "ArrowRight", "ArrowLeft", "KeyE"].includes(
        e.code,
      )
    ) {
      e.preventDefault();
      if (!e.repeat) ask(null);
      return true;
    }
    return false;
  }
  function frame() {
    if (scene?.phase) titanMemory.draw(scene.phase, scene.num, t - scene.start);
  }
  function replay(a, back) {
    const lastAuto = auto;
    inAlbum = true;
    auto = false;
    const order = a.replay || a.dialog.map((_, i) => i);
    tell(order.map((i) => "~" + a.chapter + "." + i).join("|"), () => {
      inAlbum = false;
      auto = lastAuto;
      back();
    });
  }
  return { frame, show, key, ask, replay, clear };
})();
