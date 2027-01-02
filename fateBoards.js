"use strict";
// Boards are deterministic. Only accepted button ids go into a save, so that
// replay, undo and hints all use the same transition as the live interface.
function fateBoard(id) {
  const btn = (a, txt, cls = "", label = "", disabled = false) =>
    `<button data-move="${a}" class="${cls}" ${label ? 'aria-label="' + label + '"' : ""} ${disabled ? "disabled" : ""}>${txt}</button>`;
  const row = (...s) => '<div class="fRow">' + s.join("") + "</div>";
  const grid = (n, items, c = "") =>
    `<div class="fGrid ${c}" style="--cols:${n}">${items.join("")}</div>`;
  const svg = (w, h, s) =>
    `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${s}</svg>`;
  const seq = (n) => Array.from({ length: n }, (_, i) => i);
  const mod = (n, m) => ((n % m) + m) % m;
  const add = (s, i, by, max) =>
    s.map((v, j) => (j === i ? mod(v + by, max) : v));
  // Sort witnesses by their own clues. Wrong assignments remain editable.
  if (id === "cecrops") {
    const salt = [14, 19, 23, 2, 5, 21, 15];
    const clashes = (a, b) =>
      Math.floor(a / 5) === Math.floor(b / 5) ||
      a % 5 === b % 5 ||
      (Math.abs((a % 5) - (b % 5)) === 1 &&
        Math.abs(((a / 5) | 0) - ((b / 5) | 0)) === 1);
    function complete(placed) {
      if (placed.length === 5) return placed;
      const y = seq(5).find((r) => !placed.some((x) => ((x / 5) | 0) === r));
      for (const x of seq(5)) {
        const a = y * 5 + x;
        if (!salt.includes(a) && !placed.some((b) => clashes(a, b))) {
          const result = complete([...placed, a]);
          if (result) return result;
        }
      }
    }
    return {
      kind: "оливы",
      prompt:
        "Спаси пять саженцев после потопа Посейдона. В каждом ряду и столбце нужна одна олива. Деревья не должны касаться углами. В солёной воде сажать нельзя.",
      clue: "Бледные точки показывают занятые линии. Когда упёрся в тупик, убери дерево повторным нажатием.",
      start: [],
      won: (s) => s.length === 5,
      move: (s, a) =>
        s.includes(a)
          ? s.filter((b) => a !== b)
          : salt.includes(a) || s.some((b) => clashes(a, b))
            ? s
            : [...s, a],
      help: (s) => {
        const sol = complete([]),
          n =
            s.find((a) => !sol.includes(a)) ?? sol.find((a) => !s.includes(a));
        return [
          n,
          (s.includes(n) ? "Убери оливу" : "Посади оливу") +
            " в ряду " +
            (1 + ((n / 5) | 0)) +
            ", столбец " +
            ((n % 5) + 1) +
            ".",
        ];
      },
      view: (s) =>
        grid(
          5,
          seq(25).map((i) => {
            const blocked = s.some((b) => b !== i && clashes(i, b));
            const tree = svg(
              44,
              41,
              '<path d="M22 38V18m0 12L9 17m13 9 11-13" stroke="#ffd387" fill="none" stroke-width="3"/><path d="M20 19Q5 19 4 8Q18 7 20 19M25 20Q26 7 40 6Q38 18 25 20M22 15Q13 8 22 1Q30 6 22 15" fill="#a6f5ce"/>',
            );
            return btn(
              i,
              salt.includes(i)
                ? "≈"
                : s.includes(i)
                  ? tree
                  : blocked
                    ? "·"
                    : "",
              salt.includes(i) ? "water" : s.includes(i) ? "chosen" : "",
              "Ряд " + (1 + ((i / 5) | 0)) + ", столбец " + ((i % 5) + 1),
              blocked || salt.includes(i),
            );
          }),
          "fOlive",
        ) +
        row(
          "Оливы　" + s.length + " / 5",
          s.length < 5 && !complete(s)
            ? "Свободного решения нет. Пересади дерево."
            : "≈　Солёная вода",
        ),
    };
  }
  if (id === "eriphyle") {
    // Three overlapping reversals compose a permutation of the necklace.
    const pieces = ["◆", "◈", "✦", "●", "✿", "☾", "✧"];
    const flip = (s, a) => [
      ...s.slice(0, a),
      ...s.slice(a, a + 4).reverse(),
      ...s.slice(a + 4),
    ];
    const start = [1, 0, 3, 1, 2, 3, 2].reduce(flip, seq(7));
    const won = (s) => s.every((x, i) => i === x);
    const beads = (s) =>
      '<div class="fJewels">' +
      s
        .map(
          (v, i) =>
            `<b style="--gem:${["#a0e8e3", "#ffac86", "#ffd071", "#bbaaff", "#f697b6", "#ffe4b0", "#b8eb86"][v]}">${pieces[v]}<small>${i + 1}</small></b>`,
        )
        .join("") +
      "</div>";
    return {
      kind: "ожерелье",
      prompt:
        "Восстанови порядок камней на ожерелье Гармонии по верхнему образцу. Каждая застёжка переворачивает свой отрезок из четырёх камней.",
      clue: "Заметь, что крайний левый камень можно сдвинуть только первой застёжкой, а правый — только последней.",
      start,
      won,
      move: flip,
      help: (s) => {
        const queue = [[s, null]],
          seen = new Set([s.join()]);
        for (const [v, step] of queue) {
          if (won(v))
            return [
              step,
              "Переверни участок с " + (step + 1) + " по " + (step + 4) + ".",
            ];
          for (let a = 0; a < 4; a++) {
            const u = flip(v, a),
              k = u.join();
            if (!seen.has(k)) {
              seen.add(k);
              queue.push([u, step ?? a]);
            }
          }
        }
      },
      view: (s) =>
        beads(seq(7)) +
        '<div class="fRule"></div>' +
        beads(s) +
        row(...seq(4).map((i) => btn(i, "↶　" + (i + 1) + " – " + (i + 4)))),
    };
  }
  if (id === "daphne") {
    const left = ["Золото", "Остриё", "Любовь", "Аполлон"],
      right = ["Свинец", "Тупой конец", "Отвращение", "Дафна"];
    const shaft = (a, b) =>
      svg(
        250,
        46,
        `<g fill="${a ? "#b5b6ce" : "#ffcd76"}"><path d="M2 2L38 3 60 20H204V26H60L38 43H2L24 23Z"/>${b ? '<rect x="197" y="9" width="37" height="28" rx="7"/>' : '<path d="M195 3L248 23 195 43Z"/>'}</g>`,
      );
    const won = (s) => s[0] === s[1] && s[1] === s[2] && s[2] === s[3];
    return {
      kind: "стрелы",
      prompt:
        "Собери обе стрелы Купидона. Нажимай на золотые кнопки между колонками, чтобы обменять свойства и получателей.",
      clue: "У свинцовой стрелы тупой конец. За Дафной погнался тот, кого ранила золотая стрела.",
      start: [0, 1, 0, 1],
      won,
      move: (s, a) => add(s, a, 1, 2),
      help: (s) => {
        const a = s.findIndex((v) => v !== s[0]);
        return [a, "Поменяй местами «" + left[a] + "» и «" + right[a] + "»."];
      },
      view: (s) =>
        row(shaft(s[0], s[1]), shaft(1 - s[0], 1 - s[1])) +
        grid(
          1,
          s.map((v, i) =>
            row(
              "<span>" + (v ? right : left)[i] + "</span>",
              btn(i, "⇄", "switchArrow", "Поменять · " + left[i]),
              "<span>" + (v ? left : right)[i] + "</span>",
            ),
          ),
          "fArrows",
        ),
    };
  }
  const pairs = {
    lycurgus: [
      "У Гомера Диомед говорит о кормилицах и слепоте. В «Библиотеке» царь видит лозу, а казнь ждёт его в горах. Отметь три детали Гомера.",
      "«Илиада»",
      "«Библиотека»",
      [
        "Кормилицы",
        "Погоняло для быков",
        "Зевс ослепляет",
        "Сын вместо лозы",
        "Кони на горе",
        "Топор",
      ],
      "Чем погоняют стадо? Второе орудие годится для рубки.",
    ],
    absyrtus: [
      "Отметь три детали Аполлония. У него брат сам ведёт погоню. В «Библиотеке» за беглецами гонится отец, а брат ещё ребёнок.",
      "Поэма",
      "«Библиотека»",
      [
        "Предводитель погони",
        "Встреча на берегу",
        "Удар Ясона",
        "Отец ищет останки",
        "Брат ещё ребёнок",
        "Удар Медеи",
      ],
      "В поэме Медея заманила брата к месту, где его поджидал Ясон.",
    ],
    cassandra: [
      "Раздели двух Аяксов. Выбери три признака обидчика Кассандры. Его тёзка, соперник Одиссея, пришёл с Саламина.",
      "Малый Аякс",
      "Большой Аякс",
      [
        "Оилей",
        "Локрида",
        "Святилище Афины",
        "Теламон",
        "Доспехи Ахилла",
        "Саламин",
      ],
      "Кассандра видела в храме сына Оилея. Вспомни его прозвище.",
    ],
  };
  if (pairs[id]) {
    const [prompt, left, right, items, clue] = pairs[id];
    const order = {
      lycurgus: [2, 4, 0, 5, 3, 1],
      absyrtus: [5, 0, 4, 3, 2, 1],
      cassandra: [3, 4, 1, 2, 5, 0],
    }[id];
    const next = (s) => s.findIndex((v, i) => v !== +(order[i] < 3));
    return {
      kind: "разбор",
      prompt,
      clue,
      start: seq(6).map(() => 0),
      won: (s) => next(s) < 0,
      move: (s, i) => add(s, i, 1, 2),
      help: (s) => [
        next(s),
        (s[next(s)] ? "Сними отметку" : "Отметь") +
          " «" +
          items[order[next(s)]] +
          "».",
      ],
      view: (s) => {
        const n = s.reduce((a, b) => a + b);
        return (
          row(
            `<span class="fSeal">${left} · ${n} / 3</span>`,
            right + " · " + (6 - n),
          ) +
          grid(
            2,
            order.map((v, i) =>
              btn(
                i,
                items[v] + "<small>" + (s[i] ? left : right) + "</small>",
                s[i] ? "chosen" : "",
              ),
            ),
            "fPairs",
          ) +
          row(
            next(s) < 0
              ? "Все знаки на месте."
              : n === 3
                ? "Проверь, нет ли двух перепутанных знаков."
                : n > 3
                  ? "Сними лишние отметки."
                  : "Нажимай на знаки, чтобы менять сторону.",
          )
        );
      },
    };
  }
  const chains = {
    semele: [
      "Проследи, как клятва связала руки Зевсу. Восстанови пять событий от обещания до второго рождения.",
      [
        "Зевс даёт слово",
        "Гера подсказывает просьбу",
        "Зевс является с молниями",
        "Семела погибает в огне",
        "Зевс сам донашивает сына",
      ],
    ],
    glauce: [
      "Восстанови путь Ясона и Медеи. Начни в Иолке с обмана Пелиад. Закончи у отца Тесея.",
      [
        "Медея показывает ягнёнка",
        "Дочери убивают Пелия",
        "Ясон выбирает Главку",
        "Невеста надевает подарок",
        "Медея бежит в Афины",
      ],
    ],
    callirrhoe: [
      "Проследи путь реликвий. Их обещали отнести в Дельфы дважды. Отметь по порядку, почему первое обещание не исполнилось.",
      [
        "Каллироя требует подарки",
        "Фегей верит рассказу о храме",
        "Слуга выдаёт обман",
        "Братья убивают Алкмеона",
        "Сыновья несут вещи в храм",
      ],
    ],
  };
  if (chains[id]) {
    const [text, parts] = chains[id];
    const order = {
      semele: [2, 0, 4, 1, 3],
      glauce: [4, 1, 3, 0, 2],
      callirrhoe: [3, 1, 2, 4, 0],
    }[id];
    const next = (s) => order.indexOf(s.length);
    return {
      kind: "цепочка",
      prompt: text,
      clue: "Прочти завязку слева. После каждого выбора сверь причину со следствием. Лишний шаг можно отменить.",
      start: [],
      won: (s) =>
        s.length === parts.length && s.every((v, i) => order[v] === i),
      move: (s, a) => (s.includes(a) ? s.slice(0, s.indexOf(a)) : [...s, a]),
      help: (s) => {
        const wrong = s.findIndex((v, i) => order[v] !== i);
        return wrong >= 0
          ? [s[wrong], "Вернись к шагу " + (wrong + 1) + ". Нажми его ещё раз."]
          : [next(s), "Дальше — «" + parts[s.length] + "»."];
      },
      view: (s) =>
        grid(
          1,
          order.map((v, i) =>
            btn(
              i,
              `<b>${s.includes(i) ? s.indexOf(i) + 1 : "·"}</b>${parts[v]}`,
              s.includes(i) ? "chosen" : "",
            ),
          ),
          "fChain",
        ) +
        row(
          s.length === 5 && s.every((v, i) => order[v] === i)
            ? "Цепочка восстановлена."
            : s.length === 5
              ? "Порядок нарушен. Нажми на неверный шаг."
              : "Можно нажать на сделанный шаг и вернуться к нему.",
        ),
    };
  }
  // A continuous ballistic curve. The same path drives the dashed preview
  // and the flight. The guide rings are part of the reconstruction.
  if (id === "hyacinth" || id === "philoctetes") {
    const hunt = id === "philoctetes",
      tx = hunt ? 5 : 3,
      ty = hunt ? 3 : 5;
    function arc([x, y]) {
      const d = 181 + x * 44,
        h = 38 + y * 22;
      return {
        d,
        h,
        path:
          `M45 201 q${d / 2} ${-2 * h} ${d} 0` +
          (hunt ? "" : `q${d / 4} ${-h} ${d / 2} 0`),
      };
    }
    const goal = arc([tx, ty]);
    return {
      kind: "полёт",
      prompt: hunt
        ? "Настрой тренировочный выстрел на Лемносе. Стрела должна пройти через верхнее кольцо и попасть в центр мишени."
        : "Восстанови бросок по следам на земле. Совмести вершину дуги с золотым кольцом, а первый удар — с отметиной на песке.",
      clue: "Дальность задаёт точку первого касания. Высота двигает вершину дуги. Совмести их и запусти снаряд.",
      start: [hunt ? 1 : 6, hunt ? 6 : 2, 0],
      won: ([x, y, go]) => go && x === tx && y === ty,
      move: ([x, y], a) =>
        a === 4 ? [x, y, 1] : [...add([x, y], a >> 1, a % 2 ? 1 : -1, 7), 0],
      help: ([x, y]) =>
        x !== tx
          ? [+(x < tx), "Поставь дальность на " + (tx + 1) + "."]
          : y !== ty
            ? [2 + +(y < ty), "Поставь высоту на " + (ty + 1) + "."]
            : [4, "Теперь запусти."],
      view: (s) => {
        const { path } = arc(s);
        const control = (i, label) =>
          row(
            btn(i * 2, "−", "", "Уменьшить · " + label),
            label + "　" + (s[i] + 1),
            btn(i * 2 + 1, "+", "", "Увеличить · " + label),
          );
        return (
          svg(
            736,
            245,
            `<path d="M10 202H725" stroke="#bf8662" stroke-width="3"/>
          <circle cx="${45 + goal.d / 2}" cy="${201 - goal.h}" r="13" fill="none" stroke="#f5b95a" stroke-width="4"/>
          <path d="M${45 + goal.d} 180v40m-17 -20h34" stroke="#ffc16a" stroke-width="5"/>
          <path d="${path}" fill="none" stroke="#78e6d2" stroke-width="3" stroke-dasharray="6 6"/>
          <g fill="#ffda83" stroke="#6f4224" stroke-width="2">${hunt ? '<path d="M-34 -3H4V-9L20 0 4 9V3H-34Z"/>' : '<circle r="13"/><circle r="7" fill="#bd8252"/>'}
          <animateMotion path="${path}" rotate="auto" dur="${s[2] ? "1.05" : "3"}s" repeatCount="${s[2] ? 1 : "indefinite"}" fill="freeze"/></g>`,
          ) +
          row(
            control(0, "Дальность"),
            control(1, "Высота"),
            btn(4, hunt ? "Стрелять" : "Бросить", "chosen"),
          ) +
          row(
            s[2] && s[0] === tx && s[1] === ty
              ? "Цель достигнута."
              : s[2]
                ? "Промах. Поправь дугу по кольцу и отметине."
                : "Бирюзовая дуга показывает траекторию.",
          )
        );
      },
    };
  }
  if (id === "asclepius" || id === "alcmaeon") {
    const river = id === "alcmaeon";
    // A channel is a simple path. Measure actual flow from inlet to outlet,
    // including alternative layouts. No comparison to one exact solution.
    const trail = river
      ? [0, 4, 8, 9, 5, 1, 2, 3, 7, 6, 10, 14, 15]
      : [0, 1, 5, 4, 8, 12, 13, 9, 10, 6, 2, 3, 7, 11, 15];
    const dir = (u, v) => [-4, 1, 4, -1].indexOf(v - u);
    const bends = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 2],
      [1, 3],
    ];
    const goal = seq(16).map((n) => {
      const i = trail.indexOf(n);
      if (i < 0) return n % 6;
      const a = dir(n, i ? trail[i - 1] : -1),
        b = dir(n, i === trail.length - 1 ? 16 : trail[i + 1]);
      return bends.findIndex((d) => d.includes(a) && d.includes(b));
    });
    function flow(s) {
      const cells = [];
      let pos = 0,
        input = 3;
      while (cells.length < 16) {
        const edges = bends[s[pos]];
        if (!edges.includes(input)) break;
        cells.push(pos);
        const d = edges.find((k) => k !== input);
        if (d === 1 && pos % 4 === 3) return { cells, won: pos === 15 };
        if (d === 3 && pos % 4 === 0) break;
        pos += [-4, 1, 4, -1][d];
        if (pos < 0 || pos > 15) break;
        input = (d + 2) % 4;
      }
      return { cells, won: false };
    }
    const turn = (n) => (n > 3 ? (n === 4 ? 5 : 4) : (n + 1) % 4);
    return {
      kind: "русло",
      prompt: river
        ? "Поверни участки русла. Проведи Ахелой от истока слева вверху к устью справа внизу, чтобы река намыла новую землю."
        : "Соедини правую жилу Горгоны с чашей Асклепия. Ток идёт от верхней стрелки к нижней. Нажимай на изгибы, чтобы повернуть их.",
      clue: "Начни от левой стрелки. Светятся только те участки, до которых дошёл поток. Иногда нужно повернуть последнюю светящуюся плитку.",
      start: goal.map((g, i) => (i % 3 ? turn(g) : g)),
      won: (s) => flow(s).won,
      move: (s, a) => s.map((v, i) => (i === a ? turn(v) : v)),
      help: (s) => {
        const n = trail.find((n) => goal[n] !== s[n]);
        return [
          n,
          "Поверни участок в ряду " +
            (1 + (n >> 2)) +
            ", столбец " +
            (1 + (n % 4)) +
            ".",
        ];
      },
      view: (s) => {
        const lit = flow(s).cells;
        const tiles = s.map((n, i) =>
          btn(
            i,
            svg(
              66,
              66,
              `<path d="${n > 3 ? "M33 0V66" : "M33 0Q33 33 66 33"}" transform="rotate(${(n > 3 ? n - 4 : n) * 90} 33 33)" stroke="${lit.includes(i) ? (river ? "#72eaff" : "#ff827a") : "#afa2b2"}" stroke-width="14" fill="none"/>`,
            ),
            "",
            "Ряд " + (1 + (i >> 2)) + ", столбец " + (1 + (i % 4)),
          ),
        );
        return row(
          '<b class="fIn">' + (river ? "Исток" : "Правая жила") + "　→</b>",
          grid(4, tiles, "fPipe"),
          '<b class="fOut">→　' + (river ? "Устье" : "Чаша") + "</b>",
        );
      },
    };
  }
  if (id === "hypsipyle" || id === "erichthonius") {
    const sneak = id === "hypsipyle";
    const walls = sneak
      ? [2, 12, 16, 17, 25, 26, 28]
      : [1, 3, 4, 7, 9, 13, 15, 20, 22, 24];
    const finish = sneak ? 5 : 10,
      dirs = [-6, 1, 6, -1, 0],
      arrows = ["↑", "→", "↓", "←", "Ждать"];
    const guard = (t) => [6 + (t % 6), 23 - (t % 6)];
    function legal([p, t], a) {
      const q = p + dirs[a];
      if (
        q < 0 ||
        q >= 30 ||
        walls.includes(q) ||
        Math.abs((p % 6) - (q % 6)) > 1
      )
        return false;
      return !sneak || (!guard(t + 1).includes(q) && !guard(t).includes(q));
    }
    const change = ([p, t], a) => [p + dirs[a], (t + 1) % 6];
    function path(s) {
      const queue = [[s, []]],
        seen = new Set([s.join()]);
      for (const [v, steps] of queue) {
        if (v[0] === finish) return steps;
        for (const a of seq(sneak ? 5 : 4))
          if (legal(v, a)) {
            const z = change(v, a);
            if (!seen.has(z.join())) {
              seen.add(z.join());
              queue.push([z, [...steps, a]]);
            }
          }
      }
      return [];
    }
    return {
      kind: "путь",
      prompt: sneak
        ? "Проведи Фоанта к укрытию. Красным отмечены дозорные, точками — их следующий шаг. Обходи обе клетки или жди в стороне."
        : "Проведи змея к ларцу Пандросы через двор святилища. Колонны преграждают путь. Стрелки двигают на одну плиту.",
      clue: sneak
        ? "Дозоры ходят вдоль рядов. На краю стража начинает обход с другой стороны. Пропусти её и пересекай ряд."
        : "Дорога к ларцу проходит через нижний ряд. Ищи зазор между колоннами.",
      start: [sneak ? 24 : 0, 0],
      won: (s) => s[0] === finish,
      arrows: true,
      move: (s, a) => (legal(s, a) ? change(s, a) : s),
      help: (s) => {
        const a = path(s)[0];
        return a == null
          ? [null, "Отмени последний ход."]
          : [a, "Следующий ход　" + arrows[a]];
      },
      view: ([p, t]) =>
        grid(
          6,
          seq(30).map((i) => {
            const v =
              i === p
                ? "self"
                : i === finish
                  ? "home"
                  : walls.includes(i)
                    ? "wall"
                    : sneak && guard(t).includes(i)
                      ? "patrol"
                      : sneak && guard(t + 1).includes(i)
                        ? "warn"
                        : "";
            return `<span class="${v}">${{ self: sneak ? "♟" : "∿", home: "✦", wall: "Ⅱ", patrol: "♜", warn: "••" }[v] || ""}</span>`;
          }),
          "fMaze",
        ) +
        row(
          ...arrows
            .slice(0, sneak ? 5 : 4)
            .map((a, i) => btn(i, a, "", "Ход " + a, !legal([p, t], i))),
        ),
    };
  }
  if (id === "agave") {
    const shift = [3, 1, 2, 3, 2];
    return {
      kind: "портрет",
      prompt:
        "Помоги Агаве узнать лицо. Нажатие поднимает одну полоску мозаики и опускает соседнюю справа. Крайняя справа сдвигается одна.",
      clue: "Собирай слева направо. Выровняй золотую кайму поверху. Смотри на глаза и корону.",
      start: shift,
      move: (s, a) => add(add(s, a, 1, 4), a + 1, -1, 4),
      won: (s) => s.every((n) => !n),
      help: (s) => {
        const n = s.findIndex(Boolean);
        return [
          n,
          "Подними полосу " + (n + 1) + " ещё " + (4 - s[n]) + " раз.",
        ];
      },
      view: (s) =>
        row(
          grid(
            5,
            s.map((n, i) =>
              btn(
                i,
                `<span style="background-image:url('${file("tale-pentheus.webp")}');background-position:-${i * 68}px -${n * 85}px"><i style="top:${mod(-n, 4) * 85}px"></i></span>`,
                "",
                "Полоса " + (i + 1),
              ),
            ),
            "fFace",
          ),
        ),
    };
  }
  if (id === "erechtheus") {
    const family = ["Эрихтоний", "Пандион", "Эрехтей", "Бут", "Кекроп"];
    const labels = ["Прародитель", "Его сын", "Царь", "Жрец", "Новый царь"];
    const seats = [3, 0, 4, 1, 2];
    const first = (s) => s.findIndex((n, i) => n !== i);
    return {
      kind: "родство",
      prompt:
        "Восстанови род афинских царей. Кекроп, сын Эрехтея, наследует отцу. Двое братьев делят власть и жречество. Выбери два имени, чтобы поменять их местами.",
      clue: "Начни с Эрихтония. Пандион — его сын. Бут становится жрецом, а его брат правит Афинами.",
      start: [seats, -1],
      won: ([s]) => first(s) < 0,
      move: ([s, p], a) =>
        p === -1
          ? [s, a]
          : [s.map((n, i) => (i === p ? s[a] : i === a ? s[p] : n)), -1],
      help: ([s, p]) => {
        const i = first(s),
          a = p < 0 || p !== i ? i : s.indexOf(i);
        return [
          a,
          p >= 0 && p !== i
            ? "Выбери «" + family[s[i]] + "», потом сверь первый неверный ряд."
            : "Выбери «" + family[s[a]] + "».",
        ];
      },
      view: ([s, p]) => {
        const seat = (i) =>
          btn(
            i,
            "<small>" + labels[i] + "</small>" + family[s[i]],
            i === p ? "chosen" : "",
          );
        return (
          '<div class="fTree">' +
          seat(0) +
          "↓" +
          seat(1) +
          '<div class="forkLine">↙　　　↘</div>' +
          row(seat(2), seat(3)) +
          '<div class="fHeir">↓' +
          seat(4) +
          "</div></div>"
        );
      },
    };
  }
  if (id === "memnon") {
    // The controls are involutions. Find a shortest remaining sequence.
    const switches = [3, 6, 12, 24, 48, 32];
    const missing = (s) =>
      seq(64).find(
        (n) =>
          switches.reduce((v, m, i) => v ^ ((n >> i) & 1 ? m : 0), s) === 0,
      );
    const birds = (s) =>
      svg(
        640,
        260,
        seq(6)
          .map((i) => {
            const y = 28 + i * 41;
            const wing =
              '<path d="M-30 -5 Q-8 -10 0 9 Q10 -12 31 -5 Q12 -3 0 16 Q-10 -3 -30 -5" fill="currentColor"/>';
            return (
              [-1, 1]
                .map(
                  (d) =>
                    `<g transform="translate(${320 + d * (50 + 36 * i)} ${y}) scale(1 ${d === 1 && (s >> i) & 1 ? -1 : 1})" color="${d === 1 ? "#83ebdf" : "#ffce85"}">${wing}</g>`,
                )
                .join("") +
              `<text x="320" y="${y + 7}" text-anchor="middle" fill="#eddabc" font-size="19">${i + 1}</text>`
            );
          })
          .join(""),
      );
    return {
      kind: "стая",
      prompt:
        "Поверни бирюзовых птиц так же, как золотых. Крик меняет строй в выбранном ряду и в следующем за ним. Последний откликается один.",
      clue: "Пройди стаю сверху вниз. Каждый следующий крик оставляет верхние ряды в покое.",
      start: 45,
      won: (s) => !s,
      move: (s, a) => s ^ switches[a],
      help: (s) => {
        const n = seq(6).find((i) => (missing(s) >> i) & 1);
        return [n, "Позови ряд " + (n + 1) + "."];
      },
      view: (s) =>
        birds(s) +
        row(...seq(6).map((i) => btn(i, i + 1, "", "Позвать ряд " + (i + 1)))),
    };
  }
  if (id === "idomeneus") {
    const sizes = [21, 18, 29, 17, 22, 26, 14, 31];
    const total = (s) => s.reduce((n, i) => n + sizes[i], 0);
    const won = (s) => s.length === 4 && total(s) === 80;
    const choices = seq(256)
      .map((mask) => seq(8).filter((i) => (mask >> i) & 1))
      .filter(won);
    return {
      kind: "флот",
      prompt:
        "Собери для Крита 80 кораблей из четырёх отрядов. У Гомера указано общее число. Разбиение на отряды придумано для задачи.",
      clue: "Выбирай отряды парами. Если первая пара даёт 39, вторая должна дать 41. Нажми ещё раз, чтобы убрать отряд.",
      start: [],
      won,
      move: (s, a) =>
        s.includes(a) ? s.filter((i) => i !== a) : s.length < 4 ? [...s, a] : s,
      help: (s) => {
        const cost = (u) => s.filter((i) => !u.includes(i)).length;
        const group = choices.slice().sort((a, b) => cost(a) - cost(b))[0];
        const off = s.find((i) => !group.includes(i)),
          n = off ?? group.find((i) => !s.includes(i));
        return [
          n,
          (off == null ? "Добавь" : "Убери") +
            " отряд из " +
            sizes[n] +
            " кораблей.",
        ];
      },
      view: (s) =>
        row(
          '<span class="fSeal">Корабли　' + total(s) + " / 80</span>",
          "Отряды　" + s.length + " / 4",
        ) +
        grid(
          4,
          sizes.map((n, i) =>
            btn(
              i,
              svg(
                110,
                62,
                `<path fill="#ecc085" d="M4 44 Q44 54 106 39 L89 57H23Z M52 4V44H25Q43 30 52 4 M56 6Q86 20 89 39H56Z"/>`,
              ) + n,
              s.includes(i) ? "chosen" : "",
              n + " кораблей",
              s.length === 4 && !s.includes(i),
            ),
          ),
          "fShips",
        ) +
        row(
          won(s)
            ? "Все корабли в сборе."
            : s.length === 4
              ? "Убери один из выбранных отрядов и замени его."
              : "Осталось набрать　" + (80 - total(s)),
        ),
    };
  }
  if (id === "menelaus") {
    const forms = ["Лев", "Змея", "Барс", "Вепрь", "Вода", "Дерево"];
    const order = [1, 4, 3, 0, 5, 2];
    return {
      kind: "память",
      prompt:
        "Запомни шесть превращений Протея. Переверни табличку и повтори их в том же порядке. Можно подсматривать сколько угодно.",
      clue: "Сначала четыре зверя. Потом вода, потом дерево. Если забыл, открой табличку и продолжай с того же места.",
      start: [false, 0, false],
      won: (s) => s[1] === 6,
      move: ([hide, n], a) =>
        a === 6
          ? [!hide, n, false]
          : order[a] === n
            ? [true, n + 1, false]
            : [true, n, true],
      help: ([hide, n]) =>
        hide
          ? [order.indexOf(n), "Теперь — " + forms[n].toLowerCase() + "."]
          : [6, "Нажми «Скрыть порядок»."],
      view: ([hide, n, err]) =>
        row(
          ...forms.map(
            (t, i) =>
              `<span class="fRune ${i < n ? "lit" : ""}">${hide && i >= n ? "◇" : t}</span>`,
          ),
        ) +
        row(btn(6, hide ? "Подсмотреть" : "Скрыть порядок", "chosen")) +
        grid(
          3,
          order.map((v, i) =>
            btn(i, forms[v], v < n ? "chosen" : "", forms[v], !hide || v < n),
          ),
          "fForms",
        ) +
        row(
          err
            ? "Это обличье появится позже. Попробуй ещё."
            : "Удержано　" + n + " / 6",
        ),
    };
  }
  throw Error("Нет испытания для " + id);
}
