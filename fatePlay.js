"use strict";
const fatePlay = (() => {
  let root,
    origin,
    onExit,
    focus,
    tale,
    board,
    run,
    s,
    cycle,
    selected,
    guide = 0,
    stored = true;
  const bridges = {
    hyacinth: "У Дафны свой рассказ о том, что значит быть любимой Аполлоном.",
    daphne: "А что случилось, когда Коронида предпочла богу смертного?",
    semele:
      "Но прежде чем вернуться в Фивы, Дионис и сам бежал от смертного царя.",
    lycurgus:
      "В Фивах Дионис встретит другого царя. На этот раз пострадает его собственная семья.",
    cecrops: "Следующую тайну Акрополя Афина доверила дочери Кекропа.",
    erichthonius: "Какую цену заплатил внук Эрихтония за спасение Афин?",
    hypsipyle:
      "За Лемносом лежала Колхида. Теперь на борту «Арго» дочь её царя.",
    absyrtus:
      "Медея помогла Ясону увезти руно. Дома он попросил её ещё об одной услуге.",
    eriphyle: "Та же семья, вторая плата. Теперь в поход отправится сын.",
    alcmaeon: "Каллироя потребует от мужа вернуть свадебный дар Гармонии.",
    memnon:
      "Узнай, кто поразит самого Париса и почему за лучником придётся плыть на Лемнос.",
    cassandra:
      "Вместе с Аяксом из Трои вышли и критяне. До берега им повезло больше.",
    idomeneus:
      "У Нестора Телемах услышал о критянах. За вестью об отце он отправился к Менелаю.",
  };
  const done = (id) => !!save.fates?.[id]?.done;
  const total = () => fates.filter((f) => done(f.id)).length;
  const current = () => root && tale?.id;
  const portrait = (f) =>
    `<img src="${file(f.art + ".webp")}" alt="${f.hero}" draggable="false">`;
  function open(id = null, back, subset = fates) {
    if (root) return;
    pace.flush();
    speechStop();
    origin = state;
    focus = document.activeElement;
    onExit = back;
    selected = subset;
    root = document.createElement("section");
    root.id = "fateStage";
    root.tabIndex = -1;
    root.setAttribute("aria-label", "Судьбы · главы преданий");
    $("game").append(root);
    setState("fates");
    $("overlay").hidden = true;
    root.innerHTML =
      '<div class="fScenery"></div><header><button id="fateExit">‹　Вернуться</button><b id="fateCaption"></b><span id="fateStatus" aria-live="polite"></span></header><div id="fateMain"></div>';
    root.onclick = click;
    if (id) enterTale(id);
    else shelf();
  }
  function update() {
    $("fateStatus").textContent = stored
      ? "Завершено　" + total() + " / " + fates.length
      : "Не удалось сохранить";
  }
  function store() {
    (save.fates ??= {})[tale.id] = run;
    stored = write();
    update();
  }
  function close() {
    if (!root) return;
    pace.flush();
    root.remove();
    root = tale = board = null;
    setState(origin);
    if (origin === "roads") $("overlay").hidden = true;
    if (origin === "film" && scene) scene.start = t;
    if (onExit) onExit();
    if (focus?.isConnected) focus.focus({ preventScroll: true });
  }
  function background(id) {
    root.firstChild.style.backgroundImage = "url(" + file(id + ".webp") + ")";
  }
  function shelf() {
    pace.flush();
    tale = null;
    board = null;
    selected = fates;
    background("olympus");
    $("fateCaption").textContent = "Судьбы";
    update();
    $("fateMain").innerHTML =
      `<div class="fIntro">Семь циклов　◆　Можно начать с любой истории. Каждый ход сохраняется.</div>
    <div class="fShelf">${fates
      .map((f, i) => {
        const label = done(f.id)
          ? "✓　Развязка"
          : save.fates?.[f.id]?.moves?.length
            ? "Продолжить"
            : fateCycles[f.cycle][0];
        return `<button data-fate="${f.id}" class="fc${f.cycle} ${done(f.id) ? "read" : ""}">${portrait(f)}<span><small>${label}</small><b>${f.hero}</b>${f.title}</span></button>`;
      })
      .join(
        "",
      )}</div><div class="fFoot">Реплики и игровые задачи придуманы для этих сцен. В историях есть насилие, гибель детей и утрата близких.</div>`;
    root.focus({ preventScroll: true });
  }
  function enterTale(id, replay = false) {
    pace.flush();
    tale = fates.find((f) => f.id === id);
    cycle = fateCycles[tale.cycle];
    guide = 0;
    board = fateBoard(id);
    const prior = save.fates?.[id];
    run = {
      done: !!prior?.done,
      moves: !replay && Array.isArray(prior?.moves) ? prior.moves.slice() : [],
      replay: replay || !!prior?.replay,
    };
    s = board.start;
    if (replay) store();
    // Ignore a truncated or invalid tail, never eval a saved command.
    for (const [i, a] of run.moves.entries()) {
      if (
        !Number.isInteger(a) ||
        a < 0 ||
        a > 15 ||
        board.won(s) ||
        !board.view(s).includes('data-move="' + a + '"')
      ) {
        run.moves.length = i;
        break;
      }
      s = board.move(s, a);
    }
    background(cycle[2]);
    $("fateCaption").textContent = cycle[0] + "　·　" + tale.hero;
    update();
    $("fateMain").innerHTML = `<div class="fSpread">
      <aside><div class="fLandscape">${portrait(tale)}<span>Глава ${roman(tale.ch - 1)}　◆　${tale.hero}</span></div>
        <div class="fIntroText"><h2>${tale.title}</h2><p>${tale.lead}</p>
        <blockquote><b>${tale.voice[0]}</b>${tale.voice[1]}</blockquote></div>
      </aside>
      <div id="fTable"></div></div>
      <div class="fBottom"><button id="fShelf">Все судьбы</button>
      <div class="fDots">${selected.map((f) => `<button data-fate="${f.id}" aria-label="${f.hero}" title="${f.hero}" class="fc${f.cycle} ${done(f.id) ? "read" : ""}" aria-current="${tale === f}">${portrait(f)}</button>`).join("")}</div></div>`;
    root.querySelector(".fLandscape").style.backgroundImage =
      "url(" + file(cycle[2] + ".webp") + ")";
    if (run.done && !run.replay) return ending();
    $("fTable").innerHTML =
      `<div class="fType">Испытание　·　${board.kind}</div>
      <p class="fPrompt">${board.prompt}</p>
      <div id="fBoard"></div><div id="fHint" aria-live="polite"></div>
      <div id="fTools"><button id="fUndo">Назад на ход</button><button id="fReset">Сначала</button>
      <button id="fHelp">Подсказка</button>${run.done ? '<button id="fRead">Развязка</button>' : ""}</div>`;
    draw();
    root.focus({ preventScroll: true });
  }
  function draw() {
    $("fBoard").innerHTML = board.view(s);
    $("fUndo").disabled = $("fReset").disabled = !run.moves.length;
    $("fHint").textContent = guide === 1 ? board.clue : "";
    $("fHelp").textContent = guide ? "Подсказать ход" : "Подсказка";
    if (guide === 2) {
      const [a, txt] = board.help(s);
      $("fHint").textContent = txt;
      root.querySelector('[data-move="' + a + '"]')?.classList.add("fSuggest");
    }
  }
  function act(a) {
    if (!board || !$("fBoard") || board.won(s)) return;
    const el = root.querySelector('[data-move="' + a + '"]');
    if (!el || el.disabled) return;
    const next = board.move(s, a);
    if (next === s) return;
    run.moves.push(a);
    s = next;
    guide = 0;
    if (!board.won(s)) {
      store();
      draw();
      const keep = root.querySelector('[data-move="' + a + '"]');
      (keep && !keep.disabled ? keep : root).focus({ preventScroll: true });
      return;
    }
    run.done = true;
    run.replay = false;
    run.moves = [];
    store();
    root.querySelector('[data-fate="' + tale.id + '"]')?.classList.add("read");
    // Keep the solved object visible until the player chooses to turn the page.
    $("fBoard").innerHTML = board.view(s);
    $("fBoard")
      .querySelectorAll("button")
      .forEach((b) => (b.disabled = true));
    $("fBoard").classList.add("solved");
    $("fHint").textContent = stored
      ? "✓　Испытание пройдено. Развязка сохранена."
      : "Испытание пройдено. Сохранение недоступно.";
    $("fTools").innerHTML =
      '<button class="primary" id="fRead">Узнать, что случилось　›</button>';
    $("fRead").focus({ preventScroll: true });
  }
  function ending() {
    const j = selected.indexOf(tale),
      next = selected[j + 1];
    $("fTable").innerHTML = `<div class="fOutcome">
      <div class="fType">Развязка　◆　${tale.hero}</div><p>${tale.end}</p>
      <div class="fRule"></div><p>${tale.echo}</p>
      <small>${tale.source}</small>
      ${next === fates[fates.indexOf(tale) + 1] && bridges[tale.id] ? '<div class="fBridge">' + bridges[tale.id] + "</div>" : ""}</div>
      <div id="fTools"><button id="fReplay">Пройти ещё раз</button>
      ${next ? `<button class="primary" data-fate="${next.id}">Дальше · ${next.hero}　›</button>` : '<button class="primary" id="fFinish">К списку судеб</button>'}</div>`;
    root.focus({ preventScroll: true });
  }
  function click(e) {
    const el = e.target.closest("button");
    if (!el || el.disabled) return;
    if (el.dataset.fate) return enterTale(el.dataset.fate);
    if (el.dataset.move != null) return act(+el.dataset.move);
    switch (el.id) {
      case "fateExit":
        return close();
      case "fShelf":
      case "fFinish":
        return shelf();
      case "fReplay":
        return enterTale(tale.id, true);
      case "fRead":
        return ending();
      case "fHelp":
        guide = Math.min(2, guide + 1);
        draw();
        break;
      case "fReset":
      case "fUndo":
        if (el.id === "fReset") run.moves = [];
        else run.moves.pop();
        s = run.moves.reduce(board.move, board.start);
        guide = 0;
        store();
        draw();
        break;
    }
  }
  function key(e) {
    if (e.code === "Escape") {
      e.preventDefault();
      if (!e.repeat) close();
      return;
    }
    if (!board || !$("fBoard")) return;
    if (e.code === "Backspace") {
      e.preventDefault();
      $("fUndo")?.click();
    }
    if (e.code === "KeyH" && !e.repeat) $("fHelp")?.click();
    const d = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].indexOf(
      e.code,
    );
    if (d >= 0 && board.arrows) {
      e.preventDefault();
      act(d);
    }
  }
  return { open, close, key, total, done, current };
})();
