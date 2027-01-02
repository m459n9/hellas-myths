"use strict";
const prologue = (() => {
  let reel = null,
    controls = null,
    lastMove = 0,
    track = null;
  const host = $("film");
  const stamp = (v) =>
    Math.floor(v / 60) + ":" + String(Math.floor(v % 60)).padStart(2, "0");
  const duration = overtures.reduce((n, f) => n + f.duration, 0);
  const active = () => !!reel;
  const flag = () => reel?.replay;
  const waiting = () => !!reel?.paused;
  let pageIndex = 0;
  const total = reels.reduce((v, f) => v + f.duration, 0);
  // A screening belongs to the viewer. Loading a campaign slot must never
  // overwrite the cinema bookmark, or create a new campaign from the menu.
  const bookmark = "hellas-screening-1";
  function readBookmark() {
    try {
      const saved = JSON.parse(localStorage.getItem(bookmark));
      if (!saved || !filmOrder.includes(saved.id) || !Number.isFinite(saved.at))
        return null;
      if (saved.at < 0 || saved.at >= reels[saved.id].duration) return null;
      return saved;
    } catch {
      return null;
    }
  }
  function library(page = 0) {
    pageIndex = page;
    setState("screenings");
    drawTitle();
    const entries = page
      ? backstories.slice((page - 1) * 5, page * 5)
      : overtures;
    $("overlay").innerHTML = `<div class="screenings">
   <div class="cap">Книга Эллады　·　Кинозал</div><h2>${page ? "Между главами" : "Пять прологов"}</h2>
   <div class="filmPages">${["Акты", "II — VI", "VII — XI", "XII — XVI", "XVII — Финал"].map((v, j) => `<button data-shelf="${j}" aria-pressed="${j === page}">${v}</button>`).join("")}</div>
   <div class="program">${entries.map((f) => `<button data-film="${reels.indexOf(f)}" style="background-image:linear-gradient(transparent 26%,#0a071cab 48%,#100920fc 80%),url('${file("prologue" + reels.indexOf(f) + ".jpg")}')"><small>${f.end ? "Финал" : f.bridge ? "К главе " + roman(f.chapter) : "Акт " + roman(f.act)}</small><b>${f.name}</b><span>${f.place}　·　${stamp(Math.ceil(f.duration))}</span></button>`).join("")}</div>
   <p>«За кадром» · Сопоставьте свидетельства в каждом фильме. Разгадано ${witnesses.solved.size} из 25. Возможны спойлеры.</p>
   <div class="row"><button id="cinemaBack">‹　К оглавлению</button><button id="playReels">5 прологов　·　${stamp(Math.ceil(duration))}</button><button class="primary" id="playFull">Вся история　·　${stamp(Math.ceil(total))}</button></div></div>`;
    for (let btn of document.querySelectorAll("[data-film]"))
      btn.onclick = () => replay(+btn.dataset.film);
    for (let btn of document.querySelectorAll("[data-shelf]"))
      btn.onclick = () => library(+btn.dataset.shelf);
    $("cinemaBack").onclick = contents;
    $("playReels").onclick = () => replay(0, true);
    $("playFull").onclick = () => replay(0, "all");
    const mark = readBookmark();
    if (mark) {
      const resume = document.createElement("button");
      resume.id = "resumeShow";
      const before = filmOrder.slice(0, filmOrder.indexOf(mark.id));
      resume.textContent =
        "Продолжить　·　" +
        stamp(before.reduce((s, i) => s + reels[i].duration, mark.at));
      resume.title = reels[mark.id].name;
      resume.onclick = () => replay(mark.id, "all", mark.at);
      $("playFull").after(resume);
    }
  }
  function chapter() {
    const act = overtures.findIndex((f) => f.chapter === index);
    const hasBridge = index > 0;
    const primary = act >= 0 && (!hasBridge || g.cinema >= 100);
    return open(primary ? act : index + 4, false, false, primary ? -1 : act);
  }
  function replay(n, all = false, offset = 0) {
    stopFilm();
    spoken = [];
    setState("film");
    open(n, true, all, -1, {}, offset);
  }
  function savePosition(seconds) {
    if (reel.replay) {
      if (reel.all === "all") {
        try {
          if (seconds < 0) localStorage.removeItem(bookmark);
          else
            localStorage.setItem(
              bookmark,
              JSON.stringify({ id: reel.id, at: seconds }),
            );
        } catch {
          // Offline viewing remains available when private storage is disabled.
        }
      }
      return;
    }
    if (reel.film.end) {
      if (seconds < 0) delete save.codaAt;
      else save.codaAt = seconds;
      write();
      return;
    }
    const slot = save.stages[index];
    if (!slot || slot.step !== 0) return;
    slot.cinema = g.cinema = seconds < 0 ? -1 : seconds + reel.base;
    write();
  }
  function unmount() {
    if (!reel) return;
    speechStop();
    if (track) {
      track.pause();
      track.removeAttribute("src");
      track.load();
      track = null;
    }
    reel.art.dispose();
    reel = null;
    controls?.remove();
    controls = null;
    host.classList.remove("filmShow", "idleShow");
    c.clearRect(0, 0, W, H);
  }
  function close(skipDialogue = false) {
    if (!reel) return;
    const {
      all,
      replay: fromLibrary,
      film,
      next,
      id,
      music,
      voice,
      subs,
    } = reel;
    savePosition(fromLibrary && skipDialogue ? reel.at : -1);
    unmount();
    scene = null;
    spoken = [];
    if (fromLibrary) {
      if (all && !skipDialogue) {
        const nextId =
          all === "all"
            ? filmOrder[filmOrder.indexOf(id) + 1]
            : id < 4
              ? id + 1
              : undefined;
        if (nextId !== undefined)
          return open(nextId, true, all, -1, { music, voice, subs });
      }
      return library(pageIndex);
    }
    if (!skipDialogue && next >= 0) {
      g.cinema = 100;
      return open(next, false, false, -1, { music, voice, subs });
    }
    nextLine(skipDialogue);
  }
  function move() {
    lastMove = t;
    host.classList.remove("idleShow");
  }
  function aim(v, respeak = false) {
    let r = reel;
    if (!r) return;
    r.at = clamp(v, 0, r.film.duration - 0.02);
    r.prev = -1;
    r.slider = null;
    if (track && track.readyState) track.currentTime = r.film.start + r.at;
    speechStop();
    paint(respeak && !r.paused);
    move();
  }
  function jump(direction) {
    let r = reel,
      s = r.film.shots[r.prev + direction];
    if (s) aim(s.start, true);
    else if (direction < 0) aim(0, true);
    else close();
  }
  function pause(value) {
    let r = reel;
    if (!r || r.paused === value) return;
    r.paused = value;
    move();
    $("reelPause").textContent = value ? "▶　Смотреть" : "Ⅱ　Пауза";
    $("reelNote").hidden = true;
    $("filmInfo").setAttribute("aria-pressed", "false");
    if (value) {
      speechStop();
      track?.pause();
      savePosition(r.at);
    } else {
      trackPlay();
      speak();
    }
  }
  function trackPlay() {
    if (!track || !reel || !reel.music || reel.paused || !audioOn) return;
    track.play().catch(() => {});
  }
  function mix() {
    if (!track || !reel) return;
    const r = reel;
    const volume = clamp(
      (save.musicLevel ?? 1) *
        (r.voice ? 0.15 : 0.32) *
        Math.min(1, 0.23 + r.at * 0.75, (r.film.duration - r.at) * 0.77),
      0,
      1,
    );
    if (Math.abs(track.volume - volume) > 0.00001) track.volume = volume;
  }
  function speak() {
    if (
      !reel ||
      !reel.voice ||
      reel.paused ||
      !window.speechSynthesis ||
      !scene.line.text
    )
      return;
    const r = reel;
    const line = new SpeechSynthesisUtterance(scene.line.text);
    line.lang = "ru-RU";
    line.rate = 1.02;
    const voices = russianVoices();
    if (!navigator.onLine && !voices.length) {
      $("reelTalk").textContent = "Нет голоса ru-RU";
      $("reelTalk").setAttribute("aria-pressed","false");
      $("reelSubs").setAttribute("aria-pressed","true");
      r.voice = false;
      r.subs = true;
      return;
    }
    if (voices.length)
      line.voice =
        voices[
          ([
            "muse",
            "wife",
            "eris",
            "love",
            "danae",
            "queen",
            "athena",
          ].includes(r.film.shots[r.prev].actor)
            ? 0
            : 1) % voices.length
        ];
    line.onerror = (e) => {
      if (reel === r && e.error !== "interrupted" && e.error !== "canceled") {
        $("reelTalk").textContent = "Голос недоступен";
        r.voice = false;
        r.subs = true;
      }
    };
    speechSynthesis.speak(line);
  }
  function open(
    n,
    fromLibrary = false,
    all = false,
    next = -1,
    prefs = {},
    offset = 0,
  ) {
    const film = reels[n];
    // The first hundred seconds of a chapter bookmark address its bridge.
    // Offset the following act film to resume either part unambiguously.
    const base = n > 0 && n < 5 ? 100 : 0;
    const position = fromLibrary
      ? offset
      : film.end
        ? save.codaAt
        : (g.cinema || 0) - base;
    const at = clamp(
      Number.isFinite(position) ? position : 0,
      0,
      film.duration - 0.03,
    );
    const r = (reel = {
      film,
      at,
      art: filmStage(film),
      id: n,
      next,
      base,
      prev: -1,
      rows: new Map(),
      stableShot: null,
      captionPaints: 0,
      frames: 0,
      replay: fromLibrary,
      all,
      paused: false,
      subs: true,
      voice: !!save.talk && !!save.sound,
      music: !!save.sound,
      ...prefs,
    });
    scene = { act: true, full: true, line: { id: "n", text: "" }, start: t };
    host.className = "filmShow";
    move();
    controls = document.createElement("div");
    controls.className = "reelTools";
    controls.innerHTML = `<div class="reelHead"><strong>${film.end ? "Финал" : roman(film.bridge ? film.chapter : film.act)}　·　${film.name}</strong>
     <button id="witnessOpen">${witnesses.badge(n)}</button>
     <button id="filmInfo" aria-pressed="false">О сцене</button>
     <button id="reelMusic" aria-pressed="${r.music}">Музыка</button>
     <button id="reelTalk" aria-pressed="${r.voice}">Читать вслух</button>
     <button id="reelSubs" aria-pressed="true">Субтитры</button>
     <button id="reelExit">${fromLibrary ? "В кинозал" : film.end ? "К итогам" : next >= 0 ? "К прологу" : "К главе " + roman(film.chapter)}　›</button></div>
   <aside id="reelNote" hidden><div class="cap">${film.place}　·　О сцене</div><h3>${film.name}</h3>
    ${film.chapter > 0 && !film.end ? `<details><summary>Что было в главе ${roman(film.chapter - 1)}?</summary><p>${bridges[film.chapter - 1]}</p></details>` : ""}<p>${film.note}</p><small>${film.source}　·　Реплики написаны для игры</small>
    <p class="leadIn">${film.hint}</p></aside>
   <div class="reelBar"><button id="reelPrev" title="Предыдущий план · ←">‹</button>
    <button id="reelPause" title="Пробел">Ⅱ　Пауза</button><button id="reelNext" title="Следующий план · →">›</button>
    <input id="reelTime" aria-label="Позиция в фильме" type="range" min="0" max="${film.duration}" step=".05" value="0">
    <span id="reelClock"></span></div>`;
    // A close or jump can replace this scene. Keep the original click out
    // of the dialogue handler even after removing the clicked button.
    controls.onclick = (e) => e.stopPropagation();
    host.append(controls);
    $("reelPrev").onclick = () => jump(-1);
    $("reelNext").onclick = () => jump(1);
    $("reelPause").onclick = () => pause(!r.paused);
    $("witnessOpen").onclick = () => {
      const resume = !r.paused;
      pause(true);
      $("reelNote").hidden = true;
      $("filmInfo").setAttribute("aria-pressed", "false");
      witnesses.open(r, controls, () => {
        paint(false);
        move();
        $("witnessOpen").focus({ preventScroll: true });
        if (resume) pause(false);
      });
    };
    $("filmInfo").onclick = () => {
      const show = $("reelNote").hidden;
      if (show && !r.paused) pause(true);
      $("reelNote").hidden = !show;
      $("filmInfo").setAttribute("aria-pressed", String(show));
    };
    $("reelExit").onclick = () => close(fromLibrary);
    $("reelTime").oninput = (e) => aim(Number(e.target.value));
    $("reelTime").onchange = () => {
      if (!r.paused) speak();
    };
    $("reelTalk").onclick = (e) => {
      speechStop();
      r.voice = !r.voice;
      e.currentTarget.setAttribute("aria-pressed", String(r.voice));
      speak();
    };
    $("reelMusic").onclick = (e) => {
      r.music = !r.music;
      e.currentTarget.setAttribute("aria-pressed", String(r.music));
      if (!r.music) track.pause();
      else {
        track.currentTime = r.at + film.start;
        trackPlay();
      }
    };
    $("reelSubs").onclick = (e) => {
      r.subs = !r.subs;
      e.currentTarget.setAttribute("aria-pressed", String(r.subs));
      paint(false);
    };
    score.mute();
    track = new Audio(file(film.music + ".mp3"));
    track.preload = "auto";
    track.currentTime = film.start + r.at;
    mix();
    trackPlay();
    paint(true);
  }
  function title(f, time) {
    c.save();
    const a =
      clamp(time / 0.7, 0, 1) *
      clamp((f.shots[0].length - 0.5 - time) / 1.03, 0, 1);
    c.globalAlpha = a;
    c.fillStyle = "#0b061e88";
    c.fillRect(0, 0, W, H);
    c.translate(720, 389);
    let k = 1 + time * 0.009;
    c.scale(k, k);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.shadowColor = "#0b0019";
    c.shadowBlur = 12;
    c.fillStyle = "#ffdb8e";
    c.font = "26px Title";
    c.fillText(
      f.end
        ? "Э П И Л О Г"
        : f.bridge
          ? "К   Г Л А В Е    " + roman(f.chapter)
          : "А К Т    " +
            roman(f.act) +
            "     ·     " +
            eras[f.act].toUpperCase(),
      0,
      -89,
    );
    c.fillStyle = "#fff6dd";
    c.font = "79px Title";
    c.fillText(f.name, 0, 0, 1220);
    c.fillStyle = "#f9d992";
    for (let dir of [-1, 1]) {
      c.fillRect(dir * 22, 78, dir * (80 + 117 * smooth(0, 3, time)), 1.45);
      for (let j = 0; j < 3; j++) diamond(dir * (36 + j * 14), 79, 4 - j);
    }
    diamond(0, 79, 11);
    c.restore();
  }
  function diamond(x, y, r) {
    c.beginPath();
    c.moveTo(x - r, y);
    c.lineTo(x, y - r);
    c.lineTo(x + r, y);
    c.lineTo(x, y + r);
    c.closePath();
    c.fill();
  }
  function smooth(a, b, x) {
    let u = clamp((x - a) / (b - a), 0, 1);
    return u * u * (3 - 2 * u);
  }
  function captions(f, s, at, subs) {
    c.save();
    c.clearRect(0, 0, W, H);
    // Grade the two ends of the image separately so that eyes, cloth
    // embroidery and faces stay clear above the subtitles.
    let wash = c.createLinearGradient(0, 0, 0, H);
    wash.addColorStop(0, "#0c092694");
    wash.addColorStop(0.32, "#1d0a3400");
    wash.addColorStop(0.57, "#08051c00");
    wash.addColorStop(1, subs ? "#060316fa" : "#06031685");
    c.fillStyle = wash;
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#090714";
    c.fillRect(0, 0, W, 52);
    c.fillRect(0, 758, W, 52);
    if (!s.index) title(f, at);
    if (s.text && subs) {
      c.globalAlpha =
        0.99 *
        smooth(0, 0.24, at - s.start) *
        (1 - smooth(s.length - 0.21, s.length, at - s.start));
      c.font = "31px Text";
      c.textAlign = "center";
      c.textBaseline = "middle";
      let rows = reel.rows.get(s);
      if (!rows) {
        rows = [""];
        for (let word of s.text.split(" ")) {
          let last = rows.length - 1,
            next = (rows[last] + " " + word).trim();
          if (c.measureText(next).width > 1140) rows.push(word);
          else rows[last] = next;
        }
        reel.rows.set(s, rows);
      }
      c.shadowBlur = 7;
      c.shadowColor = "#050316";
      c.shadowOffsetY = 2;
      const top = 706 - 40 * (rows.length - 1);
      c.fillStyle = "#ffdb8b";
      c.font = "24px Title";
      c.fillText(s.who.toUpperCase(), 720, top - 42);
      c.font = "31px Text";
      c.fillStyle = "#fffcf2";
      c.lineWidth = 4;
      c.strokeStyle = "#0a041c86";
      c.lineJoin = "round";
      rows.forEach((l, i) => {
        c.strokeText(l, 720, top + i * 40);
        c.fillText(l, 720, top + i * 40);
      });
    }
    // Brief fade at the end resolves into the first live shot of the play.
    c.globalAlpha = Math.max(
      1 - smooth(0, 0.46, at),
      smooth(f.duration - 0.55, f.duration, at),
    );
    c.fillStyle = "#090714";
    c.fillRect(0, 0, W, H);
    c.restore();
  }
  function paint(withSpeech) {
    const r = reel,
      f = r.film;
    let shot = f.shots.findLast((s) => s.start <= r.at);
    r.art.show(shot, r.at);
    // The 2D overlay has its own persistent canvas. Keep it intact while
    // only the 3D scene is moving. Always repaint fades, title and seeks.
    const local = r.at - shot.start;
    const still = shot.index > 0 && local >= 0.24 &&
      local <= shot.length - 0.21 && r.at <= f.duration - 0.55;
    r.frames++;
    if (!still || r.stableShot !== shot || r.drawnSubs !== r.subs || r.prev < 0) {
      captions(f, shot, r.at, r.subs);
      r.captionPaints++;
      r.stableShot = still ? shot : null;
      r.drawnSubs = r.subs;
    }
    if (r.prev !== shot.index) {
      r.prev = shot.index;
      scene.line = { id: shot.actor, text: shot.text };
      $("who").textContent = shot.who || "Пролог";
      $("speech").textContent = shot.text || f.name;
      $("source").textContent = f.source;
      savePosition(r.at);
      if (withSpeech) {
        speechStop();
        speak();
      }
    }
    const second = Math.floor(r.at);
    if (r.slider == null || Math.abs(r.at - r.slider) >= 0.08 || !withSpeech || r.prevClock !== second) {
      $("reelTime").value = String(r.at);
      r.slider = r.at;
    }
    if (r.prevClock !== second) {
      $("reelClock").textContent = stamp(second) + " / " + stamp(Math.ceil(f.duration));
      r.prevClock = second;
    }
  }
  function tick() {
    if (!reel || reel.paused || document.hidden) return;
    const r = reel;
    if (t - lastMove > 2.4 && !controls.querySelector(":focus-visible"))
      host.classList.add("idleShow");
    if (r.at + dt >= r.film.duration) return close();
    r.at += dt;
    if (
      track &&
      !track.paused &&
      Math.abs(track.currentTime - r.at - r.film.start) > 0.53
    )
      track.currentTime = r.at + r.film.start;
    mix();
    paint(true);
  }
  function key(e) {
    if (state === "screenings") {
      if (e.code === "Escape") contents();
      return true;
    }
    if (!reel) return false;
    if (reel.witness) {
      if (!e.repeat) reel.witness.keyboard(e);
      return true;
    }
    if (e.code === "Tab") {
      move();
      return true;
    }
    if (e.code === "Enter" && e.target.closest?.(".reelTools button"))
      return true;
    e.preventDefault();
    if (e.repeat) return true;
    move();
    switch (e.code) {
      case "ArrowLeft":
        jump(-1);
        break;
      case "ArrowRight":
        jump(1);
        break;
      case "Space":
      case "KeyP":
        pause(!reel.paused);
        break;
      case "KeyQ":
        $("filmInfo").click();
        break;
      case "KeyH":
        $("reelSubs").click();
        break;
      case "KeyV":
        $("reelMusic").click();
        break;
      case "Escape":
        close(true);
        break;
      case "Enter":
      case "KeyE":
        close();
        break;
    }
    return true;
  }
  function click(e) {
    if (e.target === $("skip")) return close(true);
    if (e.target.closest(".reelBar,.reelHead,#reelNote")) return;
    pause(!reel.paused);
  }
  host.addEventListener("pointermove", () => {
    if (reel) move();
  });
  document.addEventListener("visibilitychange", () => {
    if (reel && document.hidden) pause(true);
  });
  window.addEventListener("pagehide", () => {
    if (reel) savePosition(reel.at);
  });
  return {
    active,
    flag,
    waiting,
    open,
    click,
    key,
    library,
    chapter,
    replay,
    unmount,
    close,
    tick,
    aim,
    pause,
    captions,
    get status() {
      return reel;
    },
  };
})();
