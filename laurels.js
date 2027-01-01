"use strict";
/* Optional games. Each mode has its own resumable board inside the campaign save.
   The invented rules are deliberately separate from the source notes. */
const laurels = (() => {
  const stories = [
    {
      title: "Громовая кузница",
      chapter: 3,
      hero: "zeus",
      genre: "Ритм",
      intro:
        "Киклопы готовят оружие для Зевса. При ударе раскалённую жилу нужно поймать точно под молотом.",
      rule: "Жми «Удар» или пробел, когда белая метка внутри золотой полосы. Точный удар сдвигает цель.",
      plus: "Нужно пять попаданий. Полоса становится уже, а метка движется быстрее.",
      clue: "Дождись обратного хода метки. Время не ограничено.",
      ending:
        "В благодарность за свободу киклопы дали Зевсу гром, молнию и перун. Сторукие стали другими его союзниками и осыпали титанов камнями.",
    },
    {
      title: "Стебель фенхеля",
      chapter: 5,
      hero: "fire",
      genre: "Маршрут",
      intro:
        "Прометей несёт огонь с Олимпа. Ветер остужает угли, горячий воздух раздувает их.",
      rule: "Выбирай один из двух соседних уступов ниже. Сохраняй жар от 1 до 6 и приди к людям с указанным жаром.",
      plus: "Ещё два уступа. Порывы ветра сильнее.",
      ending:
        "После спора о жертвенных долях Зевс скрыл огонь от людей. Прометей вынес его в полом стебле. Наказанием стали цепи и орёл.",
    },
    {
      title: "Поле Ээта",
      chapter: 11,
      hero: "captain",
      genre: "Тактика",
      intro:
        "Из посеянных Ясоном зубов дракона выросли воины. Медея подсказала бросить камень в их гущу.",
      rule: "Выбери двух воинов с одинаковым знаком в одном ряду или столбце. Если между ними пусто, камень поссорит их обоих.",
      plus: "На поле 24 воина вместо 16. Знак может повторяться.",
      ending:
        "Воины не знали, кто бросил камень, и стали биться друг с другом. Хитрость Медеи дала Ясону шанс закончить испытание царя Ээта.",
    },
    {
      title: "Повозка Приама",
      chapter: 15,
      hero: "old",
      genre: "Механика",
      intro:
        "Царь Трои везёт выкуп за тело сына. Помоги Гермесу провести его золотую повозку через стан ахейцев.",
      rule: "Жми на стрелки по краям повозок. Они едут только вдоль своей оси. Доведи золотую до правого края.",
      plus: "Узкий проход за двумя рядами телег. Придётся освободить место в тылу.",
      ending:
        "Гермес усыпил стражников и провёл Приама к Ахиллу. Царь напомнил ему об отце. Ахилл принял выкуп и вернул тело Гектора.",
    },
    {
      title: "Двенадцать секир",
      chapter: 19,
      hero: "sailor",
      genre: "Меткость",
      intro:
        "Пенелопа вынесла лук мужа. Женихи даже не смогли его натянуть. Теперь попробуй выстрелить от лица Одиссея.",
      rule: "Первый ползунок задаёт высоту стрелы у лука. Второй меняет дальний прицел. Проведи стрелу через все 12 колец.",
      plus: "Кольца уже, падение стрелы заметнее.",
      ending:
        "Нищий гость натянул лук и пробил ряд секир. Одиссей открыл своё имя. Позже Пенелопа проверила, знает ли он тайну их брачного ложа.",
    },
  ];
  const puzzles = [forge, fire, field, carts, axes];
  let act,
    mode,
    page,
    board,
    game,
    returnTo,
    note,
    lastWin,
    raf = 0,
    timeout = 0,
    busy = false;
  const random = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[random(a.length)];
  const seq = (n) => Array.from({ length: n }, (_, i) => i);
  const xy = (x, y) => "left:" + x + "px;top:" + y + "px";
  const label = (n) => (n > 0 ? "+" + n : String(n));
  const icon = (id, size = 70) =>
    `<img class="laFace" width="${size}" height="${size}" src="${file(id + ".webp")}" alt="">`;
  const svg = (content) =>
    `<svg class="laArt" aria-hidden="true" viewBox="0 0 840 464">${content}</svg>`;
  const btn = (id, text, style = "") =>
    `<button type="button" class="${style}" data-la="${id}">${text}</button>`;
  const won = (i) => [1, 2].includes(save.laurels?.[i]?.best);
  const count = () => seq(5).filter(won).length;
  function clear() {
    cancelAnimationFrame(raf);
    clearTimeout(timeout);
    busy = false;
  }
  function open(i = 0, onBack) {
    returnTo = typeof onBack === "function" ? onBack : contents;
    setState("laurels");
    $("overlay").innerHTML = '<div id="laStage"></div>';
    page = $("laStage");
    page.onclick = (e) => {
      const el = e.target.closest("[data-la]");
      if (!el || !page?.contains(el)) return;
      const cmd = el.dataset.la;
      if (cmd === "exit") return close();
      if (cmd.startsWith("act")) return choose(Number(cmd.slice(3)));
      if (cmd.startsWith("mode")) return choose(act, Number(cmd.slice(4)));
      if (cmd === "next") return choose((act + 1) % 5);
      if (cmd === "fresh") return choose(act, mode, true);
      if (cmd === "again") return choose(act, mode, false, true);
      if (lastWin || busy) return;
      if (cmd === "hint") {
        note = game.hint ? game.hint() : stories[act].clue;
        $("laNote").textContent = note;
        if (act === 0)
          page.querySelector("[data-la=strike]").focus({ preventScroll: true });
      } else game.play(cmd);
    };
    // Only the focused board receives action keys. Never take the global Escape binding.
    page.onkeydown = (e) => {
      if (act === 0 && e.code === "Space" && e.target.closest(".laBoard")) {
        e.preventDefault();
        if (!e.repeat && !lastWin && !busy) game.play("strike");
      }
    };
    choose(Number.isInteger(i) && stories[i] ? i : 0);
  }
  function close() {
    if (!page) return;
    clear();
    const cb = returnTo;
    page.onclick = page.onkeydown = null;
    returnTo = page = game = board = lastWin = null;
    cb();
  }
  function choose(i, m, fresh = false, again = false) {
    clear();
    act = i;
    note = "";
    lastWin = null;
    save.laurels ??= {};
    const slot = (save.laurels[i] ??= {});
    mode = (m ?? slot.mode) === 1 ? 1 : 0;
    slot.mode = mode;
    game = puzzles[act]();
    if (fresh || !slot[mode]) slot[mode] = game.start();
    board = slot[mode];
    if (again) game.reset();
    write();
    render();
  }
  function update(text = "", sound = "bell") {
    note = text;
    if (sound) fx(sound);
    write();
    paint();
  }
  function victory(result) {
    clear();
    const slot = save.laurels[act],
      first = !won(act);
    slot.best = Math.max(slot.best || 0, mode + 1);
    slot.wins = (slot.wins || 0) + 1;
    lastWin = { first, result };
    delete slot[mode];
    write();
    fx("win");
    render();
  }
  function render() {
    const n = count(),
      s = stories[act];
    page.innerHTML = `
     <div class="laTop">${btn("exit", "‹　Назад")}
      <h2>Лавры Эллады</h2>
      <div class="laAwards"><b>${n} / 5</b>
        <span class="${n >= 3 ? "on" : ""}"><i>♥</i> 3　Сердце</span>
        <span class="${n >= 5 ? "on" : ""}"><i>❯❯</i> 5　Крылья</span>
      </div>
     </div>
     <div class="laTabs">${stories
       .map(
         (item, i) => `
       <button data-la="act${i}" aria-current="${i === act}">${icon(item.hero, 54)}
       <span><small>Акт ${roman(i)}　·　${item.genre}</small>${item.title}</span>
       <b>${save.laurels[i]?.best === 2 ? "✦" : won(i) ? "✓" : ""}</b></button>`,
       )
       .join("")}
     </div>
     <div class="laContent">
      <div class="laGame">
       <div class="laBoard" tabindex="-1" style="background-image:linear-gradient(#10091e59,#090b20ce),url('${file(chapters[s.chapter].bg + ".webp")}')"></div>
       <div id="laNote" aria-live="polite"></div>
      </div>
      <div class="laPanel">
       <div class="laSwitch">${btn("mode0", "Обычное", mode ? "" : "selected")}${btn("mode1", "Мастер ✦", mode ? "selected" : "")}</div>
       <h3>${s.title}</h3>
       ${
         lastWin
           ? `<p>${s.ending}</p><p class="laSource">${chapters[s.chapter].source}</p>
       <strong>Побед здесь　·　${save.laurels[act].wins}</strong>`
           : `<p>${s.intro}</p><p>${s.rule}</p>${mode ? `<p class="laPlus">${s.plus}</p>` : ""}`
       }
       <div class="laTools">${lastWin ? btn("fresh", "Ещё раз") + btn("next", "Дальше　›", "primary") : btn("hint", "Подсказка") + btn("again", "Заново") + btn("fresh", "Сменить поле")}</div>
      </div>
     </div>
     <div class="laBottom">
      <span>${persistent ? "Ход сохранён" : "Ход сохранён до закрытия игры"}　·　${mode ? "Мастер" : "Обычное"}</span>
      <span>Пройди 3 разных испытания и получи +1 сердце со следующей главы или контрольной точки, кроме сложного боя.<br>Пройди все 5 и открой золотые крылья при рывке. Оба уровня испытаний дают награды.</span>
     </div>`;
    if (lastWin) {
      const unlocked =
        lastWin.first && n === 1
          ? "Сандалии Гермеса"
          : lastWin.first && n === 2
            ? "Эгида Афины"
            : lastWin.first && n === 4
              ? "Шаг Ахилла"
              : lastWin.first && n === 3
                ? "Открыто дополнительное сердце"
                : lastWin.first && n === 5
                  ? "Открыты золотые крылья"
                  : mode
                    ? "Печать мастера"
                    : "Испытание пройдено";
      page.querySelector(".laBoard").innerHTML =
        `<div class="laVictory">${icon(s.hero, 188)}<small>${lastWin.first ? "Новый лавр　·　" + n + " из 5" : "Повторная победа"}</small><h2>${unlocked}</h2><p>${lastWin.result}</p></div>`;
      $("laNote").textContent =
        "В кампании открой паузу → Дары. Там можно выбрать стиль рывка.";
    } else paint();
  }
  function paint() {
    const host = page.querySelector(".laBoard");
    host.innerHTML = game.draw();
    $("laNote").textContent = note || game.goal();
    if (game.bind) game.bind(host);
  }
  // I. The marker tracks active frames. Closing the screen always releases the loop.
  function forge() {
    const goal = mode ? 5 : 3,
      width = mode ? 13 : 22;
    let phase = 0,
      x = 0;
    function reset() {
      board.hits = board.miss = 0;
    }
    function animate(host) {
      cancelAnimationFrame(raf);
      host.querySelector("[data-la=strike]").focus({ preventScroll: true });
      const pin = $("laPin");
      let old = performance.now();
      function frame(now) {
        if (!pin.isConnected || state !== "laurels") return;
        phase =
          (phase +
            Math.max(0, Math.min(now - old, 50)) / (mode ? 1020 : 1460)) %
          2;
        old = now;
        x = 100 * (1 - Math.abs(phase - 1));
        pin.style.left = x + "%";
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
    }
    function play(cmd) {
      if (cmd !== "strike") return;
      const good = Math.abs(x - board.mark) <= width / 2;
      if (good) {
        if (++board.hits === goal)
          return victory(
            "Точных ударов　" + goal + "　·　Промахов　" + board.miss,
          );
        board.mark = board.mark > 50 ? 21 + random(20) : 60 + random(20);
      } else board.miss++;
      if (board.miss === 3) {
        reset();
        return update(
          "Металл остыл после трёх промахов. Новая заготовка уже в огне.",
          "low",
        );
      }
      update(
        good
          ? "Точно! Теперь лови следующую полосу."
          : x < board.mark
            ? "Метка была слева от цели. Дождись совпадения."
            : "Метка оказалась справа от цели. Попробуй на обратном ходе.",
        good ? "bell" : "hit",
      );
      const hammer = $("laHammer");
      hammer.animate(
        [
          { transform: "rotate(-32deg)" },
          { transform: "rotate(15deg)" },
          { transform: "rotate(0deg)" },
        ],
        220,
      );
    }
    function draw() {
      return (
        svg(`
      <defs><linearGradient id="laSteel" x2="0" y2="1"><stop stop-color="#e4d2a8"/><stop offset=".35" stop-color="#87677b"/><stop offset="1" stop-color="#302941"/></linearGradient>
      <radialGradient id="laHeat"><stop stop-color="#fffefa"/><stop stop-color="#ffb83b" offset=".26"/><stop stop-color="#e64417" offset=".51"/><stop stop-color="#f64500" stop-opacity="0" offset="1"/></radialGradient></defs>
      <ellipse cx="420" cy="220" rx="245" ry="100" fill="url(#laHeat)" opacity=".7"/>
      <g fill="url(#laSteel)" stroke="#ffcc82" stroke-width="3">
        <path d="M255 210H580L519 240H470L460 263L495 280H325L360 263L350 240H305Z"/>
        <path d="M321 279H500L511 292H310Z"/>
        <g id="laHammer" style="transform-origin:570px 160px"><path fill="#bd7645" d="M399 115L583 151L577 173L396 136Z"/><path d="M394 66L456 79L435 190L373 178Z"/><path d="M373 178L380 146L441 158L435 190Z" fill="#e1b076"/></g>
      </g>
      <path stroke="#ffde79" fill="#fffdd9" stroke-width="4" d="M280 193H434L415 201H552L381 217L401 207H272Z"/>
      ${seq(goal)
        .map(
          (i) =>
            `<path transform="translate(${329 + 44 * i - (goal - 5) * 22} 20)" d="M13 0L-7 24H4L-2 42L22 15H10Z" fill="${i < board.hits ? "#ffdd75" : "#292139"}" stroke="#ffd68f" stroke-width="2"/>`,
        )
        .join("")}
      ${seq(3)
        .map(
          (i) =>
            `<circle cx="${610 + i * 25}" cy="171" r="8" fill="${i < 3 - board.miss ? "#ff934f" : "#291528"}" stroke="#ffe0af"/>`,
        )
        .join("")}`) +
        `<div class="laMeter"><div style="left:${board.mark - width / 2}%;width:${width}%"></div><b id="laPin" style="left:${x}%"></b></div>
       <div class="laStrike">${btn("strike", "Удар　·　Пробел", "primary")}<span>Промахи　${board.miss} / 3</span></div>`
      );
    }
    return {
      play,
      reset,
      draw,
      bind: animate,
      start: () => ({ hits: 0, miss: 0, mark: 38 + random(35) }),
      goal: () =>
        "Попади " +
        goal +
        (mode ? " раз" : " раза") +
        " в золотую полосу. Третий промах остудит металл.",
    };
  }
  // II. A generated downhill graph. At least one viable path is guaranteed by construction.
  function fire() {
    const rows = mode ? 8 : 6;
    function start() {
      const max = mode ? 4 : 3;
      const values = seq(rows).map((r) =>
        seq(r + 2).map(() => pick([-1, 1]) * (1 + random(max))),
      );
      let heat = 3,
        col = 0;
      for (const row of values) {
        col += random(2);
        const v = pick(
          [1, 2, 3, 4, 5, 6].filter(
            (n) => n !== heat && Math.abs(n - heat) <= max,
          ),
        );
        row[col] = v - heat;
        heat = v;
      }
      return { values, target: heat, path: [] };
    }
    function current() {
      const r = board.path.length;
      const heat = board.path.reduce((s, c, i) => s + board.values[i][c], 3);
      return { r, heat, c: board.path.at(-1) || 0 };
    }
    function route(r, c, h) {
      if (r === rows) return h === board.target ? [] : null;
      for (const col of [c, c + 1]) {
        const heat = h + board.values[r][col];
        if (heat < 1 || heat > 6) continue;
        const rest = route(r + 1, col, heat);
        if (rest) return [col, ...rest];
      }
      return null;
    }
    function play(cmd) {
      if (cmd === "undo") {
        board.path.pop();
        return update();
      }
      const col = Number(cmd);
      const { r, c, heat } = current();
      if (r >= rows || ![c, c + 1].includes(col)) return;
      const next = heat + board.values[r][col];
      if (next < 1 || next > 6)
        return update(
          next < 1
            ? "Огонь погаснет. Нужен уступ потеплее."
            : "Стебель прогорит. Нужен ветер похолоднее.",
          "low",
        );
      board.path.push(col);
      if (r + 1 === rows) {
        if (next === board.target)
          return victory("Огонь доставлен　·　Жар " + next + " из 6");
        return update(
          "Финиш с жаром " +
            next +
            ". Нужно " +
            board.target +
            ". Отмени последний шаг или вернись ещё выше.",
          "low",
        );
      }
      update();
    }
    function hint() {
      const { r, c, heat } = current(),
        answer = route(r, c, heat);
      return answer
        ? "Выбери " +
            (c === answer[0] ? "левый" : "правый") +
            " уступ, тогда жар станет " +
            (heat + board.values[r][answer[0]]) +
            "."
        : "Отсюда нужного жара не получить. Отмени шаг и посмотри ещё раз.";
    }
    const position = (r, c) => [
      420 + (c - r / 2) * 82,
      61 + r * (mode ? 46 : 60),
    ];
    function draw() {
      const { r, c, heat } = current();
      let nodes = "",
        paths = "";
      for (let j = 0; j < rows; j++) {
        for (const [k, value] of board.values[j].entries()) {
          const [x, y] = position(j + 1, k),
            selected = board.path[j] === k,
            open = j === r && [c, c + 1].includes(k);
          for (const prev of [k - 1, k])
            if (prev >= 0 && prev <= j) {
              const [u, v] = position(j, prev);
              const hot = selected && prev === (board.path[j - 1] || 0);
              paths += `<path d="M${x} ${y}L${u} ${v}" stroke="${hot ? "#ffcc6f" : "#c8bfbe75"}" stroke-width="${hot ? 5 : 2}"/>`;
            }
          nodes += `<button data-la="${k}" class="laStep ${selected ? "past" : ""} ${value < 0 ? "cold" : "hot"}" style="${xy(x, y)}" ${open ? "" : "disabled"}>${label(value)}</button>`;
        }
      }
      return (
        svg(paths) +
        nodes +
        `<b class="laStart">3</b><div class="laHeat">${icon("flame", 44)} Жар　${heat} / 6</div><div class="laTarget">Цель　${board.target}</div><div class="laUndo">${btn("undo", "↶　Шаг назад")}</div>`
      );
    }
    return {
      start,
      reset: () => (board.path = []),
      play,
      draw,
      hint,
      goal: () =>
        "Спуск　" +
        current().r +
        " / " +
        rows +
        "　·　Синий уступ охлаждает, огненный согревает.",
    };
  }
  // III. Generate from the end. Reversing the placement order is one solution.
  function field() {
    const w = mode ? 6 : 5,
      h = mode ? 5 : 4,
      total = mode ? 24 : 16;
    const figures = [
      ["серп", "#5fd7de", "M38 15Q6 20 9 39T51 41Q24 49 24 32Q23 20 38 15Z"],
      [
        "солнце",
        "#ffbf6e",
        "M30 6L35 18L48 12L42 25L55 30L42 35L48 48L35 42L30 55L25 42L12 48L18 35L5 30L18 25L12 12L25 18Z",
      ],
      ["молния", "#ffe279", "M30 8H46L34 24H47L18 53L25 34H14Z"],
      ["капля", "#98bfff", "M30 6Q21 20 15 30C5 59 55 59 45 30Z"],
      ["наконечник", "#ef91a8", "M30 5L9 44L26 36V53H34V36L51 44Z"],
      ["птица", "#d3c0f4", "M6 11L30 26L54 11L45 31L30 49L15 31Z"],
    ];
    function connected(data, a, b) {
      if (a === b) return false;
      const [lo, hi] = a < b ? [a, b] : [b, a];
      const step =
        lo % w === hi % w
          ? w
          : Math.floor(lo / w) === Math.floor(hi / w)
            ? 1
            : 0;
      if (!step) return false;
      for (let i = lo + step; i < hi; i += step)
        if (data[i] !== null) return false;
      return true;
    }
    function options(data, empty) {
      const pairs = [];
      for (let i = 0; i < data.length; i++) {
        if ((data[i] === null) !== empty) continue;
        for (let j = i + 1; j < data.length; j++)
          if (data[j] === data[i] && connected(data, i, j)) pairs.push([i, j]);
      }
      return pairs;
    }
    function start() {
      for (let attempt = 0; attempt < 30; attempt++) {
        const data = Array(w * h).fill(null);
        for (let i = 0; i < total / 2; i++) {
          const moves = options(data, true);
          if (!moves.length) break;
          const [a, b] = pick(moves);
          data[a] = data[b] = i % figures.length;
        }
        if (data.filter((x) => x !== null).length === total)
          return { initial: data, tiles: data.slice(), history: [], first: -1 };
      }
      // A deterministic solvable fallback even with a degenerate random generator.
      const data = seq(w * h).map((i) => {
        if ((w === 5 && i % w === 4) || (w === 6 && i >= total)) return null;
        return (Math.floor(i / w) * 3 + Math.floor((i % w) / 2)) % 6;
      });
      return { initial: data, tiles: data.slice(), history: [], first: -1 };
    }
    function reset() {
      board.first = -1;
      board.tiles = board.initial.slice();
      board.history = [];
    }
    function solve(data, seen = new Set()) {
      if (data.every((item) => item === null)) return [];
      const key = data.map((n) => (n === null ? "-" : n)).join("");
      if (seen.has(key)) return null;
      seen.add(key);
      for (const [a, b] of options(data, false)) {
        const rest = data.slice();
        rest[a] = rest[b] = null;
        if (solve(rest, seen)) return [a, b];
      }
      return null;
    }
    function hint() {
      const pair = solve(board.tiles);
      page
        .querySelectorAll(".laAdvice")
        .forEach((node) => node.classList.remove("laAdvice"));
      if (!pair)
        return "С этой расстановкой поле уже не расчистить. Отмени ход и попробуй снова.";
      for (const cell of pair)
        page
          .querySelector('[data-la="' + cell + '"]')
          .classList.add("laAdvice");
      return (
        "Попробуй соединить два отмеченных щита. Их знак — " +
        figures[board.tiles[pair[0]]][0] +
        "."
      );
    }
    function play(cmd) {
      if (cmd === "undo") {
        const pair = board.history.pop();
        if (pair) for (const p of pair) board.tiles[p] = board.initial[p];
        board.first = -1;
        return update();
      }
      const k = Number(cmd),
        first = board.first;
      if (board.tiles[k] == null) return;
      if (first < 0 || first === k) {
        board.first = first === k ? -1 : k;
        return update(
          first === k
            ? ""
            : "Выбран знак «" +
                figures[board.tiles[k]][0] +
                "». Найди ему пару в том же ряду или столбце.",
        );
      }
      if (
        board.tiles[first] !== board.tiles[k] ||
        !connected(board.tiles, first, k)
      ) {
        board.first = k;
        return update(
          "Пара не сложилась. Теперь выбран знак «" +
            figures[board.tiles[k]][0] +
            "».",
          "low",
        );
      }
      busy = true;
      for (const p of [first, k]) {
        const target = page.querySelector('[data-la="' + p + '"]');
        target.animate(
          [
            { opacity: 1 },
            { transform: "scale(1.08)", filter: "brightness(2.5)" },
            { opacity: 0, transform: "scale(.4)" },
          ],
          { duration: 220, fill: "forwards" },
        );
      }
      fx("hit");
      timeout = setTimeout(() => {
        busy = false;
        board.first = -1;
        board.history.push([first, k]);
        board.tiles[k] = board.tiles[first] = null;
        if (board.history.length === total / 2)
          return victory("Разоружены все воины　·　Пар " + total / 2);
        update(
          options(board.tiles, false).length
            ? ""
            : "Больше нет открытых пар. Вернись на шаг или начни заново.",
        );
      }, 220);
    }
    function draw() {
      const span = mode ? 84 : 101;
      return `<div class="laShields" style="grid-template-columns:repeat(${w},${span}px);grid-auto-rows:${span}px">${board.tiles
        .map((n, i) => {
          if (n === null) return '<span class="laEmpty"></span>';
          const [name, color, path] = figures[n];
          return `<button data-la="${i}" aria-label="${name}, ряд ${Math.floor(i / w) + 1}, место ${(i % w) + 1}" aria-pressed="${board.first === i}" class="laShield" style="--rune:${color}"><svg viewBox="0 0 60 60"><path d="${path}"/></svg></button>`;
        })
        .join("")}</div><div class="laUndo">${btn("undo", "↶　Назад")}</div>
     <span class="laLeft">На поле<br><b>${total - board.history.length * 2}</b></span>`;
    }
    return {
      play,
      hint,
      start,
      reset,
      draw,
      goal: () =>
        "Камень можно бросить и между соседями. Ещё одно нажатие снимет выбор.",
    };
  }
  // IV. Reverse breadth-first search from every exit position gives an exact hint
  // after *any* move. Car positions are compact strings of cell indices.
  const layouts = [
    ["AABB.C", "DE...C", "DE..XX", "FF.G.H", "I..G.H", "IJJ.G."],
    ["AABB.C", "DE...C", "DE..XX", "FF.G.H", "I..G.H", "IJJ.KK"],
  ];
  function cartGraph(k) {
    const cars = [],
      layout = layouts[k];
    for (const id of "XABCDEFGHIJKLMNO") {
      const cells = seq(36).filter(
        (i) => layout[Math.floor(i / 6)][i % 6] === id,
      );
      if (cells.length)
        cars.push({
          start: cells[0],
          step: cells[1] - cells[0],
          length: cells.length,
        });
    }
    const root = String.fromCharCode(...cars.map((c) => c.start));
    const reverse = new Map([[root, []]]),
      queue = [root],
      goals = [];
    for (let at = 0; at < queue.length; at++) {
      const key = queue[at],
        cells = new Uint8Array(36),
        edges = reverse.get(key);
      if (key.charCodeAt(0) === 16) goals.push(key);
      cars.forEach(({ step, length }, i) => {
        const s = key.charCodeAt(i);
        for (let j = 0; j < length; j++) cells[s + step * j] = 1;
      });
      cars.forEach(({ step, length }, i) => {
        const x = key.charCodeAt(i);
        for (const d of [-1, 1]) {
          const end = d > 0 ? x + step * (length - 1) : x;
          const dest = end + d * step;
          if (
            dest < 0 ||
            dest >= 36 ||
            cells[dest] ||
            (step === 1 && Math.floor(end / 6) !== Math.floor(dest / 6))
          )
            continue;
          const out =
            key.slice(0, i) +
            String.fromCharCode(x + d * step) +
            key.slice(i + 1);
          if (!reverse.has(out)) {
            reverse.set(out, []);
            queue.push(out);
          }
          edges.push({ out, i, d });
        }
      });
    }
    const paths = new Map(goals.map((key) => [key, { depth: 0 }]));
    for (let at = 0; at < goals.length; at++) {
      const key = goals[at];
      for (const { out, i, d } of reverse.get(key)) {
        if (paths.has(out)) continue;
        paths.set(out, { depth: paths.get(key).depth + 1, i, d: -d });
        goals.push(out);
      }
    }
    return { cars, paths };
  }
  function carts() {
    let graph;
    function path() {
      graph ??= cartGraph(board.k);
      return graph.paths.get(board.key);
    }
    function start() {
      const k = mode ? 1 : random(2);
      graph = cartGraph(k);
      const options = [];
      for (const [key, { depth }] of graph.paths) {
        if (mode ? depth >= 13 : depth >= 7 && depth <= 10) options.push(key);
      }
      const key = pick(options);
      return { k, key, initial: key, moves: 0 };
    }
    function reset() {
      board.key = board.initial;
      board.moves = 0;
    }
    function can(i, d) {
      const { step, length } = graph.cars[i];
      const x = board.key.charCodeAt(i);
      const dest = d > 0 ? x + step * length : x - step;
      if (
        dest < 0 ||
        dest >= 36 ||
        (step === 1 && Math.floor(x / 6) !== Math.floor(dest / 6))
      )
        return false;
      return !graph.cars.some(({ step, length }, j) =>
        seq(length).some((t) => board.key.charCodeAt(j) + step * t === dest),
      );
    }
    function play(cmd) {
      const [i, d] = cmd.split(",").map(Number);
      if (!graph.cars[i] || Math.abs(d) !== 1 || !can(i, d)) return;
      board.moves++;
      const step = graph.cars[i].step;
      const x = board.key.charCodeAt(i) + d * step;
      board.key =
        board.key.slice(0, i) + String.fromCharCode(x) + board.key.slice(i + 1);
      if (!path().depth)
        return victory(
          "Повозка миновала лагерь　·　Ходов " +
            board.moves +
            "　·　Лучший путь " +
            graph.paths.get(board.initial).depth,
        );
      update("", "dash");
      page.querySelectorAll(".laCart")[i].animate(
        [
          {
            transform:
              step === 1
                ? "translateX(" + -d * 69 + "px)"
                : "translateY(" + -d * 69 + "px)",
          },
          { transform: "none" },
        ],
        125,
      );
    }
    function hint() {
      const { depth, i, d } = path();
      page
        .querySelectorAll(".laAdvice")
        .forEach((node) => node.classList.remove("laAdvice"));
      page
        .querySelector('[data-la="' + i + "," + d + '"]')
        .classList.add("laAdvice");
      return (
        "Сдвинь отмеченную повозку " +
        (graph.cars[i].step === 1
          ? d > 0
            ? "вправо"
            : "влево"
          : d > 0
            ? "вниз"
            : "вверх") +
        ". Минимум ходов до выхода — " +
        depth +
        "."
      );
    }
    function draw() {
      path();
      return `<span class="laLeft">Ходы<br><b>${board.moves}</b></span>
       <div class="laRoad">Выезд　➜</div>
       <div class="laYard">${graph.cars
         .map(({ step, length }, i) => {
           const start = board.key.charCodeAt(i),
             x = (start % 6) * 69 + 3,
             y = Math.floor(start / 6) * 69 + 3;
           const axis = step === 1 ? "width" : "height",
             arrows = step === 1 ? ["←", "→"] : ["↑", "↓"];
           const side = (d) =>
             `<button aria-label="Повозка ${i + 1} ${arrows[+(d > 0)]}" data-la="${i},${d}" ${can(i, d) ? "" : "disabled"}>${arrows[+(d > 0)]}</button>`;
           return `<div class="laCart ${i ? "" : "gold"} ${step === 1 ? "" : "vert"}" style="${xy(x, y)};${axis}:${length * 69 - 6}px">${side(-1)}<span>${i ? i + 1 : "✦"}</span>${side(1)}</div>`;
         })
         .join("")}</div>`;
    }
    return {
      start,
      draw,
      play,
      hint,
      reset,
      goal: () =>
        "Золотой повозке нужен прямой выезд. Подсказка покажет первый ход кратчайшего пути.",
    };
  }
  // V. Quadratic flight through twelve collinear openings. Slider limits and the
  // generated line guarantee a successful shot without a perfect pixel alignment.
  function axes() {
    const gap = mode ? 9 : 16,
      curve = mode ? 44 : 26;
    const position = (i) => 0.12 + (0.86 * i) / 11,
      px = (u) => 83 + 710 * u;
    const mix = (a, b, t) => a + (b - a) * t;
    const y = (n) => 284 - n * 2.25;
    const ring = (t) => y(mix(board.start, board.end, t));
    const flight = (t) =>
      y(mix(board.left, board.right, t)) - curve * t * (1 - t);
    function start() {
      return {
        start: 22 + random(54),
        end: 22 + random(54),
        left: 10,
        right: 90,
        shots: 0,
        last: null,
      };
    }
    function reset() {
      Object.assign(board, { left: 10, right: 90, shots: 0, last: null });
    }
    function hint() {
      const guide = (v) => Math.round(v - curve / 18);
      return (
        "Проверь высоту около " +
        guide(board.start) +
        ", дальний прицел около " +
        guide(board.end) +
        ". Середина траектории чуть выше прямой."
      );
    }
    function bind(host) {
      host.querySelectorAll("input").forEach((input) => {
        input.oninput = () => {
          if (busy) return;
          board[input.name] = Number(input.value);
          input.previousElementSibling.textContent = input.value;
          $("laBow").setAttribute(
            "transform",
            "translate(0 " + y(board.left) + ")",
          );
          $("laTrace").setAttribute("d", guideLine());
          $("laAim").setAttribute("cy", y(board.right));
          write();
        };
      });
    }
    function play(cmd) {
      if (cmd !== "shoot") return;
      busy = true;
      fx("swipe");
      page
        .querySelectorAll(".laAimTools input,.laAimTools button")
        .forEach((el) => (el.disabled = true));
      const stop = seq(12).find(
        (i) => Math.abs(flight(position(i)) - ring(position(i))) > gap,
      );
      const end = stop === undefined ? 1 : position(stop);
      const arrow = $("laArrow"),
        ts = performance.now();
      board.shots++;
      function frame(now) {
        if (!arrow.isConnected || state !== "laurels") return;
        const u = Math.min(end, Math.max(0, (now - ts) / 920));
        const angle =
          (Math.atan2(flight(u + 0.001) - flight(u), 0.71) * 180) / Math.PI;
        arrow.setAttribute(
          "transform",
          "translate(" + px(u) + " " + flight(u) + ") rotate(" + angle + ")",
        );
        if (u < end) {
          raf = requestAnimationFrame(frame);
          return;
        }
        busy = false;
        if (stop === undefined)
          return victory("Все двенадцать колец　·　Выстрелов " + board.shots);
        const above = flight(end) < ring(end);
        board.last = { start: board.left, end: board.right, stop };
        update(
          "Кольцо " +
            (stop + 1) +
            ". Стрела ушла " +
            (above ? "выше. Уменьши " : "ниже. Увеличь ") +
            (stop < 4 ? "высоту у лука." : "дальний прицел."),
          "hit",
        );
      }
      raf = requestAnimationFrame(frame);
    }
    function guideLine() {
      const length = mode ? 0.26 : 0.52;
      return seq(18)
        .map((i) => {
          const t = (i * length) / 17;
          return (i ? "L" : "M") + px(t) + " " + flight(t);
        })
        .join("");
    }
    function draw() {
      const t = board.last,
        limit = t ? position(t.stop) : 0;
      const previous = t
        ? seq(37)
            .map((i) => {
              const q = (limit * i) / 36;
              return (
                (i ? "L" : "M") +
                px(q) +
                " " +
                (y(mix(t.start, t.end, q)) - curve * q * (1 - q))
              );
            })
            .join("")
        : "";
      const slider = (text, key) =>
        `<label>${text}<b>${board[key]}</b><input type="range" aria-label="${text}" name="${key}" min="0" max="100" step="1" value="${board[key]}"></label>`;
      return (
        svg(`
       <rect x="0" y="0" width="840" height="343" fill="#13132aaa"/>
       ${[0, 25, 50, 75, 100].map((i) => `<path d="M58 ${y(i)}H807" stroke="#d4d6f051" stroke-dasharray="3 6"/><text x="10" y="${y(i) + 6}" fill="#f3dcc4">${i}</text>`).join("")}
       ${seq(12)
         .map((i) => {
           const pos = position(i),
             x = px(pos),
             h = ring(pos);
           return `<g transform="translate(${x},${h})">
          <path d="M0 ${gap + 2}V${312 - h}" stroke="#a86c48" stroke-width="9"/>
          <path d="M0 ${gap + 2}V${312 - h}" stroke="#f5c080" stroke-width="2"/>
          <path d="M-5 -${gap + 4}L-23 -${gap + 20}Q-32 -${gap + 7} -22 -${gap - 4}Z" fill="#c7d6eb" stroke="#d9a26f" stroke-width="3"/>
          <ellipse rx="13" ry="${gap + 2}" fill="#172436" stroke="${t?.stop === i ? "#ff8771" : "#ffdb87"}" stroke-width="5"/>
          <text fill="#fff1da" x="0" y="${334 - h}" text-anchor="middle">${i + 1}</text></g>`;
         })
         .join("")}
       <path d="${previous}" stroke="#ff9c7c" stroke-width="2" fill="none"/>
       <path id="laTrace" d="${guideLine()}" stroke="#9df7e2" stroke-width="3" stroke-dasharray="5 6" fill="none"/>
       <g id="laBow" transform="translate(0 ${y(board.left)})"><path d="M75 -53Q134 0 75 53" fill="none" stroke="#eabc74" stroke-width="7"/>
       <path d="M75 -53L56 0L75 53" fill="none" stroke="#fff5d2" stroke-width="2"/></g>
       <circle id="laAim" cx="799" cy="${y(board.right)}" r="9" fill="#91e7d8" stroke="#fff9ea" stroke-width="2"/>
       <g id="laArrow" transform="translate(-100 0)"><path d="M-67 0H0L-13 6L-13 -6L0 0" fill="#fff1d5" stroke="#ffdf97" stroke-width="4"/></g>`) +
        `<div class="laAimTools">${slider("Высота", "left")}${slider("Дальний прицел", "right")}${btn("shoot", "Выстрел", "primary")}</div>`
      );
    }
    return {
      start,
      reset,
      draw,
      play,
      hint,
      bind,
      goal: () =>
        "Бирюзовый пунктир показывает начало полёта. Коралловая линия — след прошлой стрелы.",
    };
  }
  // Every alternative changes both a benefit and a cost. A player can
  // finish any campaign with the original timing, even after all five wins.
  const gifts = [
    [
      0,
      "hero",
      "Обычный рывок",
      "Ровный шаг и короткая защита. Восстановление за 1,1 секунды.",
    ],
    [
      1,
      "messenger",
      "Сандалии Гермеса",
      "Дальше за один рывок. Повтор через 0,8 секунды, но защита кончается вместе с движением.",
    ],
    [
      2,
      "athena",
      "Эгида Афины",
      "Короткий рывок. Щит держится ещё полсекунды после остановки. Повтор через 1,45 секунды.",
    ],
    [
      4,
      "fast",
      "Шаг Ахилла",
      "Два коротких рывка подряд. Смени направление и нажми ещё раз, пока горит огонёк. После пары отдых 1,7 секунды.",
    ],
  ];
  const equipped = () =>
    !standaloneScene && gifts[save.footwork]?.[0] <= count()
      ? +save.footwork
      : 0;
  function giftRoom() {
    setState("gifts");
    const earned = count(),
      selected = equipped();
    $("overlay").innerHTML = `<div class="giftRoom">
      <div class="cap">Лавры Эллады　·　${earned} из 5</div><h2>Дары для пути</h2>
      <p>Выбери один стиль рывка. Менять его можно в паузе. Награды придуманы для игры.</p>
      <div class="giftRow">${gifts
        .map(
          (
            [need, hero, name, help],
            i,
          ) => `<button data-gift="${i}" aria-pressed="${i === selected}" ${earned < need ? "disabled" : ""}>
        ${icon(hero, 146)}<b>${name}</b><span>${help}</span>
        <em>${earned < need ? "Побед в разных испытаниях · " + need : i === selected ? "✓　Выбрано" : "Выбрать"}</em>
      </button>`,
        )
        .join("")}</div>
      <div class="row"><button id="giftTrials">К испытаниям</button><button id="giftReturn" class="primary">В игру</button></div>
    </div>`;
    $("giftTrials").onclick = () => open(ch.era, giftRoom);
    $("giftReturn").onclick = resume;
    for (const b of document.querySelectorAll("[data-gift]")) {
      b.onclick = () => {
        if (b.disabled) return;
        save.footwork = +b.dataset.gift;
        write();
        fx("bell");
        giftRoom();
        document.querySelector("#overlay [aria-pressed=true]").focus();
      };
    }
  }
  function step(hero) {
    const style = equipped();
    const twice = style === 3 && hero.secondUntil > g.age;
    hero.roll = [0.19, 0.225, 0.155, 0.15][style];
    hero.cd = hero.recovery = twice ? 1.7 : [1.1, 0.8, 1.45, 1.1][style];
    hero.secondUntil = style === 3 && !twice ? g.age + 0.78 : 0;
    hero.emblem = style;
    if (count() === 5) hero.wingTime = t;
    const shield = [0.42, 0.225, 0.655, 0.28][style];
    hero.guard = Math.max(
      save.hard ? (style ? shield * 0.81 : 0.34) : shield,
      hero.guard,
    );
  }
  function extraStep() {
    return p.secondUntil > g.age && !p.roll && equipped() === 3;
  }
  function drawGift() {
    if (!p.emblem) return;
    const v = screen(p.x, p.y, 1.35);
    if (p.emblem === 3 && p.secondUntil > g.age) {
      glint(v.x, v.y - 68, 8 + 4 * Math.sin(t * 21), "#ffe285");
      return;
    }
    const age = p.recovery - p.cd;
    if (p.emblem !== 2 || age > 0.655 || !p.guard) return;
    c.save();
    c.globalAlpha = Math.min(1, p.guard * 5) * 0.77;
    c.translate(v.x, v.y);
    const r = 57 + Math.sin(age * 8) * 4;
    c.strokeStyle = "#ffed97";
    c.lineWidth = 2.5;
    const light = c.createRadialGradient(0, 0, 8, 0, 0, r);
    light.addColorStop(0, "#76dad700");
    light.addColorStop(0.88, "#4ecdd54a");
    light.addColorStop(1, "#f0ffceef");
    c.fillStyle = light;
    c.beginPath();
    c.arc(0, 0, r, 0, pi * 2);
    c.fill();
    c.stroke();
    for (let j = 0; j < 8; j++) {
      c.rotate(pi / 4);
      c.fillStyle = "#ffd684";
      c.fillRect(-3, r - 3, 6, 6);
    }
    c.restore();
  }
  return { open, close, count, won, giftRoom, step, extraStep, drawGift };
})();
