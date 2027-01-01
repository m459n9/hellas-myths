"use strict";
// Three tabletop scenes. All boards, gears and formations are invented for play.
// Nothing here owns campaign progress. The two callbacks resume the field.
const hands = (() => {
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const circle = (r, color, width = 1, fill = "none") =>
    `<circle r="${r}" stroke="${color}" stroke-width="${width}" fill="${fill}"/>`;
  const radial = (n, r, art) =>
    repeat(
      n,
      (i) =>
        `<g transform="rotate(${(360 * i) / n}) translate(0 -${r})">${art}</g>`,
    );
  const petals = (n, r) =>
    radial(
      n,
      r,
      `<path d="M0 -${r} Q${r * 0.72} 0 0 ${r} Q-${r * 0.72} 0 0 -${r}"/>`,
    );
  const gold = "url(#handGold)",
    wood = "url(#handWood)";
  const svg = (
    art,
  ) => `<svg class="handScene" viewBox="0 0 760 600" aria-hidden="true">
    <defs>
      <linearGradient id="handGold" x2="0.8" y2="1">
        <stop stop-color="#ad582a"/><stop offset=".24" stop-color="#fff0a5"/>
        <stop offset=".53" stop-color="#e7a04a"/><stop offset=".85" stop-color="#99522d"/>
        <stop offset="1" stop-color="#f3b967"/>
      </linearGradient>
      <linearGradient id="handWood" x2=".1" y2="1">
        <stop stop-color="#f3be72"/><stop offset=".52" stop-color="#ad5d34"/>
        <stop offset="1" stop-color="#54273a"/>
      </linearGradient>
      <radialGradient id="handGlow"><stop stop-color="#ffbe33"/><stop offset=".35" stop-color="#ff541a" stop-opacity=".7"/><stop offset="1" stop-color="#ad1117" stop-opacity="0"/></radialGradient>
    </defs>
    ${repeat(120, (i) => `<circle cx="${(i * 187.83) % 758}" cy="${(i * i * 17.2) % 596}" r="${1 + (i % 3) * 0.45}" fill="#ffe8a9" opacity="${0.13 + (i % 5) * 0.07}"/>`)}
    ${art}</svg>`;

  // Search from the current position, including after any sequence of mistakes.
  function suggest(board, moves, shift, goal) {
    const queue = [[board]],
      seen = new Set();
    for (const [pos, first] of queue) {
      if (seen.has(String(pos))) continue;
      seen.add(String(pos));
      if (goal(pos)) return first;
      for (const m of moves) {
        const next = shift(pos, m);
        if (next != null) queue.push([next, first ?? m]);
      }
    }
  }
  const dirs = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"];
  const arrows = ["↑", "→", "↓", "←"];
  const directions = ["вверх", "вправо", "вниз", "влево"];

  function ember() {
    const grate = [
      "...#...",
      "......#",
      ".......",
      "....#.#",
      "..#...~",
      "#~.#...",
    ];
    const obstacles = `<rect x="-35" y="-32" width="70" height="70" rx="12" fill="#100d1d"/>
      <rect x="-35" y="-36" width="70" height="66" rx="12" fill="${wood}" stroke="#ffca7b" stroke-width="2"/>
      <g transform="translate(0 -3)" fill="#ffd98c">${circle(26, "#f1bc6c", 2, "#532d34")}${petals(8, 11)}${circle(4, "#734035", 2, "#ffeab2")}</g>`;
    const wind = `<g stroke="#89f5f6" stroke-width="5" class="handBreeze">
      <path d="M-25 -6h29a9 9 0 1 0-9 -10 M-16 3h34a9 9 0 1 0-3 -17 M-24 12H3a8 8 0 1 1-8 9"/></g>`;
    const scene = svg(`
      <path d="M61 175Q-33 300 61 435 M636 65V530" stroke="${wood}" stroke-width="21"/>
      <rect x="46" y="42" width="603" height="518" rx="34" fill="#311629" stroke="${gold}" stroke-width="18"/>
      <rect x="62" y="58" width="570" height="484" rx="19" fill="#110f21" stroke="#915039" stroke-width="3"/>
      ${repeat(
        42,
        (
          i,
        ) => `<g transform="translate(${104 + (i % 7) * 81} ${100 + Math.floor(i / 7) * 80})">
        <rect x="-39" y="-38" width="78" height="76" rx="8" fill="#391c29" stroke="#522432"/>
        ${
          grate[Math.floor(i / 7)][i % 7] === "#"
            ? obstacles
            : grate[Math.floor(i / 7)][i % 7] === "~"
              ? wind
              : repeat(
                  8,
                  (j) =>
                    `<path d="M${((i * 13 + j * 31) % 60) - 31} ${((i * 23 + j * 19) % 60) - 30} l6 -4 4 4 -5 3Z" fill="${j % 4 ? "#261520" : "#df5831"}" opacity=".55"/>`,
                )
        }</g>`,
      )}
      ${repeat(15, (i) => `<circle cx="${71 + i * 39.5}" cy="43" r="4" fill="#693033"/><circle cx="${71 + i * 39.5}" cy="558" r="4" fill="#693033"/>`)}
      <g transform="translate(652 260)">
        <path d="M28 -24Q91 -73 53 -147 M43 -41Q9 -85 44 -133 M59 -58Q98 -90 81 -127" stroke="#97ab58" stroke-width="4"/>
        ${repeat(3, (i) => `<g fill="#f5cc60" transform="translate(${[44, 53, 81][i]} ${[-133, -147, -127][i]})">${petals(10, 9)}</g>`)}
        <path d="M0 -38L108 -31V31L0 38Z" fill="#879443" stroke="#ffd587" stroke-width="2"/>
        <path d="M31 -26L110 -19 M31 -16L110 -11 M31 20H111 M35 4H110" stroke="#cfd36d" stroke-width="3"/>
        <ellipse rx="33" ry="43" fill="#40212a" stroke="#ebd88b" stroke-width="10"/>
        <path d="M-70 -13l12 13 -12 13M-50 -13l12 13 -12 13" stroke="#ffe897" stroke-width="5"/>
      </g>
      <g id="handEmber">
        ${circle(67, "none", 0, "url(#handGlow)")}
        <path d="M0 -37Q-1 -17 15 -11L18 -27Q46 7 12 23Q-41 25 -20 -14L-18 -8Z" fill="#ff8122" stroke="#ffc338" stroke-width="3"/>
        <path d="M-20 8L-6 -10L17 -4L23 10L7 25L-11 22Z" fill="#922933" stroke="#ffe360" stroke-width="4"/>
        <path d="M-6 -10L4 6L-11 22M4 6L17 -4" stroke="#fff59b" stroke-width="5"/>
      </g>`);
    const start = [0, 4];
    const win = ([x]) => x === 7;
    function slide([x, y], dir) {
      const dx = [0, 1, 0, -1][dir],
        dy = [-1, 0, 1, 0][dir];
      while (true) {
        const cell = grate[y + dy]?.[x + dx];
        if (cell === "~") return null;
        if (x === 6 && y === 2 && dx === 1) return [7, 2];
        if (cell !== ".") return [x, y];
        x += dx;
        y += dy;
      }
    }
    return {
      place: "Олимп · Прометей",
      title: "Уголь Прометея",
      rule: "Наклоняйте жаровню. Уголь катится до упора. Обойдите голубые вихри и направьте его в полый стебель справа.",
      keys: "Проведите по жаровне или нажмите стрелку",
      source: "Гесиод · Теогония, 507–616",
      fiction: "Жаровня с упорами придумана для игры.",
      end: "Сердцевина нартека тлеет. Теперь можно спускаться к людям.",
      scene,
      start,
      win,
      controls: `<div class="handPad">${repeat(4, (i) => `<button data-hand="go${i}" aria-label="Наклон ${directions[i]}">${arrows[i]}</button>`)}</div>`,
      draw([x, y]) {
        $("handEmber").style.transform =
          `translate(${x === 7 ? 652 : 104 + x * 81}px,${100 + y * 80}px)`;
      },
      act(pos, cmd) {
        const next = slide(pos, +cmd[2]);
        if (!next)
          return warn(
            "Вихрь погасил уголь. На его месте уже тлеет новый. Смените направление.",
          );
        if (String(next) === String(pos))
          return warn("Здесь упор. Попробуйте другой наклон.");
        return next;
      },
      tip(pos) {
        const d = suggest(pos, [0, 1, 2, 3], slide, win);
        if (d === undefined) return backtrack();
        guide("go" + d, `Наклоните жаровню ${directions[d]}. ${arrows[d]}`);
      },
      key(code) {
        return dirs.includes(code) ? "go" + dirs.indexOf(code) : null;
      },
    };
  }

  function shield() {
    const names = ["Небо", "Города", "Жатва"];
    const mark = (r) => `<g transform="translate(0 -${r})">
      <path d="M0 -28L19 0 0 28 -19 0Z" fill="#2d1934" stroke="#ffdf79" stroke-width="3"/>
      <path d="M0 -19L12 0 0 19 -12 0Z" fill="#fe6d44" stroke="#fff5af" stroke-width="2"/>
      <path d="M0 -13L7 0 0 -3 -7 0Z" fill="#fff7cc"/></g>`;
    const city = `<path d="M-45 24V-18h6v6h6v-6h6v33h7v-19h40v19h7v-33h6v6h6v-6h6v42H9V12a9 9 0 0 0-18 0v12Z" fill="#ffe7a2"/>
      <path d="M-20 -9L0 -25 20 -9Z" fill="#ffe7a2"/>
      <path d="M-36 -2v8M36 -2v8" stroke="#67312e" stroke-width="5"/>`;
    // The two cities are flanked by lyres for the wedding and spears for the siege.
    const lyre = `<path d="M-17 -18C-33 40 33 40 17 -18M-19 -12H19M-8 14H8" stroke="#ffe7a2" stroke-width="5"/>
      <path d="M-10 -12V16M-5 -12V19M0 -12V19M5 -12V19M10 -12V16" stroke="#ffe7a2" stroke-width="2"/>`;
    const spear = `<path d="M0 24V-13" stroke="#ffe7a2" stroke-width="3"/><path d="M0 -27L6 -8H-6Z" fill="#ffe7a2"/>`;
    const battle = `<g transform="rotate(42)">${spear}</g><g transform="rotate(-42)">${spear}</g>
      ${circle(13, "#ffe7a2", 3, "#86332f")}<path d="M-6 5L0 -6L6 5" stroke="#ffe7a2" stroke-width="2.5"/>`;
    const towns = [
      null,
      lyre,
      city,
      lyre,
      `<g fill="#ffe7a2">${petals(10, 12)}</g>`,
      battle,
      city,
      battle,
    ]
      .map((motif, i) =>
        motif
          ? `<g transform="rotate(${45 * i}) translate(0 -144)">${motif}</g>`
          : "",
      )
      .join("");
    const wheat = `<path d="M0 22V-19" stroke="#ffe58a" stroke-width="2"/>
      ${repeat(3, (i) => `<path transform="translate(0 ${i * 10 - 8})" d="M0 6Q3 -8 11 -10Q12 2 0 6Q-3 -8 -11 -10Q-12 2 0 6" fill="#ffe593"/>`)}`;
    const scene = svg(`<g transform="translate(380 306)">
      ${circle(280, "#552d31", 10, gold)}${circle(270, "#663125", 4)}
      ${radial(64, 260, '<path d="M-13 9Q-12 -12 1 -8Q12 -5 5 4Q0 7 -1 2" stroke="#532739" stroke-width="3"/>')}
      ${circle(247, "#6e3838", 2)}
      <g id="handRing2">${circle(212, "#19565a", 58)}
        ${radial(36, 212, wheat)}${mark(212)}</g>
      ${circle(179, "#68303c", 2)}
      <g id="handRing1">${circle(144, "#883f36", 59)}
        ${towns}${mark(144)}</g>
      ${circle(109, "#603438", 2)}
      <g id="handRing0">${circle(75, "#232441", 58)}
        ${radial(16, 77, '<path d="M0 -12L3 -3 10 0 3 3 0 12 -3 3 -10 0 -3 -3Z" fill="#ffe9a1"/><circle cx="9" cy="-17" r="2" fill="white"/>')}
        <path d="M-21 63A21 21 0 1 0 21 63Q0 90 -21 63" fill="#ffeeae"/>${mark(75)}</g>
      ${circle(43, "#5f2e35", 3, "#782f32")}<g fill="${gold}">${petals(14, 20)}</g>${circle(16, "#4b2132", 2, gold)}
      <path d="M-23 -297H23L0 -258Z" fill="#f76242" stroke="#fff7b2" stroke-width="4"/>
      </g>`);
    const start = [2, 5, 4],
      moves = ["0-", "0+", "1-", "1+", "2-", "2+"];
    const turn = (pos, m) =>
      pos.map(
        (v, i) =>
          v + (m[1] === "+" ? 1 : -1) * [1, -1, 0][Math.abs(i - Number(m[0]))],
      );
    const win = (pos) => pos.every((v) => !(v % 8));
    let activeRing = 0;
    return {
      place: "Кузница Гефеста · Ахилл",
      title: "Мир на щите",
      rule: "Сведите три красных ромба под стрелкой наверху. Поворот кольца увлекает соседние в обратную сторону.",
      keys: "↑ ↓ Выбор кольца     ← → Поворот",
      source: "Гомер · Илиада, XVIII",
      fiction: "Кольца и механизм поворота придуманы для игры.",
      end: "На щите Гефест выковал два города. В одном празднуют свадьбы, другой в осаде.",
      scene,
      start,
      win,
      reset() {
        activeRing = 0;
      },
      controls: repeat(
        3,
        (i) => `<div class="handTurn" id="handTurn${i}">
        <button data-hand="${i}-" aria-label="${names[i]} против часовой стрелки">↶</button>
        <span>${names[i]} <b id="handNotch${i}"></b></span>
        <button data-hand="${i}+" aria-label="${names[i]} по часовой стрелке">↷</button></div>`,
      ),
      draw(pos) {
        pos.forEach((v, i) => {
          $("handRing" + i).style.transform = `rotate(${v * 45}deg)`;
          $("handTurn" + i).classList.toggle("handActive", i === activeRing);
          $("handNotch" + i).textContent = v % 8 ? "" : "✓";
        });
      },
      act(pos, cmd) {
        if (cmd[0] === "s") {
          activeRing = +cmd[1];
          return;
        }
        activeRing = +cmd[0];
        return turn(pos, cmd);
      },
      tip(pos) {
        const mod = (p) => p.map((v) => ((v % 8) + 8) % 8);
        const m = suggest(mod(pos), moves, (p, a) => mod(turn(p, a)), win);
        guide(
          m,
          `${names[m[0]]} · один шаг ${m[1] === "+" ? "по" : "против"} часовой стрелки.`,
        );
      },
      key(code) {
        const i = dirs.indexOf(code);
        if (i >= 0)
          return i % 2
            ? activeRing + (i === 1 ? "+" : "-")
            : "s" + ((activeRing + (i === 0 ? 2 : 1)) % 3);
      },
    };
  }

  function horse() {
    const wheel = (x) => `<g transform="translate(${x} 533)">
      ${circle(49, "#311622", 8, wood)}${circle(39, "#ffe198", 3, "#231734")}
      ${radial(10, 20, '<path d="M0 -18V14" stroke="#b97041" stroke-width="6"/>')}
      ${circle(13, "#552439", 3, gold)}</g>`;
    const scene = svg(`
      <path d="M0 470Q250 427 520 452L760 365V599H0Z" fill="#312539"/>
      ${repeat(9, (i) => `<path transform="translate(${i * 97 - 20} ${410 + (i % 2) * 43})" d="M0 120V20H22V0H32V9H46V0H56V20H81V125Z" fill="#19162b"/>`)}
      <path d="M151 212C39 147 92 384 16 406Q84 400 79 326Q83 371 39 435Q118 403 111 274L162 241" fill="${wood}" stroke="#411f2d" stroke-width="6"/>
      <path d="M80 367Q103 180 137 215 M69 319Q72 270 87 235" stroke="#da9350" stroke-width="4"/>
      <path d="M408 253Q424 60 576 11L620 100L492 280Z" fill="#872f37" stroke="#ffc570" stroke-width="3"/>
      ${repeat(10, (i) => `<path transform="translate(${557 - 16 * i} ${19 + 6 * i + 1.42 * i * i})" d="M0 0l24 43" stroke="#d45b38" stroke-width="5"/>`)}
      <path d="M158 344L121 519H195L247 372H440L465 519H543L533 300Z" fill="${wood}" stroke="#e8ae6c" stroke-width="5"/>
      <path d="M173 382L149 495M196 379L170 495M488 395L499 495M514 394L520 495" stroke="#512436" stroke-width="4"/>
      <path d="M257 149L451 149Q484 79 563 53L597 17L599 55L629 31L622 70L728 151Q747 176 708 194L621 169L567 351Q541 474 412 463L222 463Q97 454 97 301Q99 146 257 149Z" fill="${wood}" stroke="#ffc480" stroke-width="5"/>
      <path d="M150 197H472L567 75M116 241H512L595 150 M105 289H553M106 339H548M126 388H544M158 429H509 M562 61L624 166 M675 114L655 172M687 125L667 178" stroke="#4e2434" stroke-width="6"/>
      <path d="M565 78Q650 336 530 265L490 250 M695 178l22 2" stroke="#fac574" stroke-width="5"/>
      <path d="M603 96Q622 78 645 103Q623 125 603 96" fill="#ffda8c" stroke="#502632" stroke-width="4"/>
      <circle cx="623" cy="99" r="9" fill="#17162f"/><circle cx="712" cy="157" r="6" fill="#32172a"/>
      <path d="M103 495H575L601 518H72Z" fill="${wood}" stroke="#ffd789" stroke-width="4"/>
      ${wheel(177)}${wheel(486)}
      <g fill="#612e31">${repeat(10, (i) => `<circle cx="${194 + i * 31}" cy="168" r="4"/>`)}</g>
      <path d="M140 249H208V181H480V249H548V385H480V453H208V385H140Z" fill="#251631" stroke="#41212a" stroke-width="10"/>
      <path d="M140 249H208V181H480V249H548V385H480V453H208V385H140Z" stroke="#edb862" stroke-width="3"/>
    `);
    const shapes = [
      [
        [0, 0],
        [0, 1],
        [0, 2],
        [1, 2],
      ],
      [
        [0, 0],
        [1, 0],
        [2, 0],
        [3, 0],
      ],
      [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ],
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [2, 1],
      ],
      [
        [0, 0],
        [1, 0],
        [0, 1],
        [0, 2],
      ],
    ];
    const colors = ["#f9b05b", "#95eadd", "#ef887d", "#c4a2fd", "#a8d885"];
    const cells = Array.from({ length: 24 }, (_, n) => n).filter(
      (n) => ![0, 5, 18, 23].includes(n),
    );
    // The anchor is always the first cell of the top row, even after a turn.
    function rotate(piece, angle) {
      let points = shapes[piece];
      for (let j = 0; j < angle; j++) points = points.map(([x, y]) => [-y, x]);
      const [[u, v]] = points.sort(([a, b], [x, y]) => b - y || a - x);
      return points.map(([x, y]) => [x - u, y - v]);
    }
    function seats(piece, angle, anchor) {
      const ns = rotate(piece, angle).map(([x, y]) => {
        const col = (anchor % 6) + x;
        return col < 0 || col >= 6 ? -1 : anchor + x + y * 6;
      });
      if (ns.every((n) => cells.includes(n))) return ns;
    }
    const fits = shapes.map((_, piece) => {
      const list = [];
      for (let angle = 0; angle < 4; angle++)
        for (const anchor of cells) {
          const ns = seats(piece, angle, anchor);
          if (ns && !list.some((s) => String(s.ns) === String(ns)))
            list.push({ piece, angle, anchor, ns });
        }
      return list;
    });
    function solve(placed) {
      const open = cells.find((n) => !placed.some((s) => s.ns.includes(n)));
      if (open === undefined) return [];
      for (const list of fits)
        for (const s of list) {
          if (
            s.anchor !== open ||
            placed.some(
              (p) => s.piece === p.piece || p.ns.some((n) => s.ns.includes(n)),
            )
          )
            continue;
          const rest = solve([...placed, s]);
          if (rest) return [s, ...rest];
        }
    }
    const helmet = `<svg viewBox="0 0 56 56" aria-hidden="true">
      <path d="M8 42Q-5 0 29 4Q45 4 49 16L43 21Q28 5 16 23Z" fill="#482038"/>
      <path d="M13 32Q16 7 36 16Q46 19 45 30L49 40L44 39L42 34L33 32L35 37L41 38L40 51L24 43L20 36L12 41Z" fill="#341c30"/>
      <path d="M16 30L42 27" stroke="currentColor" stroke-width="2"/></svg>`;
    const slots = repeat(24, (n) =>
      cells.includes(n)
        ? `<button class="handSlot" data-hand="seat${n}" aria-label="Ряд ${1 + Math.floor(n / 6)}, место ${1 + (n % 6)}" style="left:${142 + (n % 6) * 68}px;top:${183 + Math.floor(n / 6) * 68}px"></button>`
        : "",
    );
    function miniature(piece, angle) {
      const shape = rotate(piece, angle);
      const left = Math.min(...shape.map(([x]) => x));
      const width = Math.max(...shape.map(([x]) => x)) - left + 1;
      const height = Math.max(...shape.map(([, y]) => y)) + 1;
      return `<svg viewBox="0 0 88 88" aria-hidden="true"><g transform="translate(${44 - 21 * (left + width / 2)} ${44 - (21 * height) / 2})">${shape.map(([x, y], i) => `<rect x="${x * 21}" y="${y * 21}" width="19" height="19" rx="3" fill="${colors[piece]}"/>${i ? "" : '<circle cx="9.5" cy="9.5" r="5" fill="#251831"/>'}`).join("")}</g></svg>`;
    }
    const initial = [2, 1, 0, 1, 3];
    let selected = 0,
      cursor = 1,
      angles = initial.slice();
    function reset() {
      selected = 0;
      cursor = 1;
      angles = initial.slice();
    }
    const win = (placed) => placed.length === 5;
    function preview(placed) {
      const ns = seats(selected, angles[selected], cursor);
      const clear = ns && !placed.some((s) => s.ns.some((n) => ns.includes(n)));
      for (const n of cells) {
        const b = button("seat" + n);
        b.classList.toggle("handGhost", clear && ns.includes(n));
        b.classList.toggle("handCursor", n === cursor);
        b.style.setProperty("--handGhost", colors[selected]);
      }
    }
    return {
      place: "У стен Трои · Одиссей",
      title: "В чреве коня",
      rule: "Спрячьте пять групп под обшивкой. Выберите фигуру, затем место для точки. Чтобы вывести группу, нажмите на её воина.",
      keys: "1–5 Группа   Q Поворот   Стрелки и Enter",
      source: "Гомер · Одиссея, IV и VIII",
      fiction: "Число воинов и схема мест придуманы для игры.",
      end: "Все на местах. Троянцы могут втаскивать коня за стены города.",
      scene: scene + slots,
      start: [],
      reset,
      win,
      controls: `<div class="handGroups">${repeat(5, (i) => `<button data-hand="group${i}" style="--troop:${colors[i]}" aria-label="Группа ${i + 1}"></button>`)}</div>
        <button data-hand="rotate" class="handRotate">↷ Повернуть группу</button>`,
      hover(placed, cmd) {
        if (!cmd?.startsWith("seat")) return;
        cursor = +cmd.slice(4);
        preview(placed);
      },
      draw(placed) {
        if (placed.some((p) => p.piece === selected) && !win(placed))
          selected = shapes.findIndex(
            (_, i) => !placed.some((p) => i === p.piece),
          );
        shapes.forEach((_, i) => {
          const b = button("group" + i);
          b.disabled = placed.some((p) => p.piece === i);
          b.innerHTML =
            miniature(i, angles[i]) +
            `<span>${b.disabled ? "✓" : i + 1}</span>`;
          b.setAttribute("aria-pressed", i === selected);
        });
        for (const n of cells) {
          const b = button("seat" + n);
          const p = placed.find((s) => s.ns.includes(n));
          b.style.setProperty("--troop", p ? colors[p.piece] : "");
          b.innerHTML = p ? helmet : "";
          b.classList.remove("handGhost", "handCursor");
        }
        if (!win(placed)) preview(placed);
      },
      act(placed, cmd) {
        if (cmd === "rotate") {
          angles[selected] = (angles[selected] + 1) % 4;
          return;
        }
        if (cmd.startsWith("group")) {
          selected = +cmd.slice(5);
          return;
        }
        if (cmd.startsWith("move")) {
          const dir = +cmd[4],
            next = cursor + [-6, 1, 6, -1][dir];
          if (cells.includes(next) && Math.abs((next % 6) - (cursor % 6)) <= 1)
            cursor = next;
          return;
        }
        cursor = +cmd.slice(4);
        const prev = placed.find((s) => s.ns.includes(cursor));
        if (prev) {
          selected = prev.piece;
          return placed.filter((s) => s !== prev);
        }
        const ns = seats(selected, angles[selected], cursor);
        if (!ns)
          return warn(
            "Группа задевает обшивку. Поверните её или выберите другое место для точки.",
          );
        if (placed.some((s) => s.ns.some((n) => ns.includes(n))))
          return warn(
            "Здесь уже сидят воины. Группы не могут занимать одно место.",
          );
        return [...placed, { piece: selected, ns }];
      },
      tip(placed) {
        const next = solve(placed)?.[0];
        if (!next) return backtrack();
        const { piece, anchor, ns } = next;
        if (selected !== piece)
          return guide("group" + piece, `Выберите группу ${piece + 1}.`);
        if (String(seats(piece, angles[piece], anchor)) !== String(ns))
          return guide("rotate", "Поверните группу на четверть круга.");
        cursor = anchor;
        preview(placed);
        guide(
          "seat" + anchor,
          `Поставьте точку в ряду ${1 + Math.floor(anchor / 6)} на светлую метку.`,
        );
      },
      key(code) {
        if (/^Digit[1-5]$/.test(code)) return "group" + (+code[5] - 1);
        if (code === "KeyQ") return "rotate";
        if (["Enter", "Space"].includes(code)) return "seat" + cursor;
        if (dirs.includes(code)) return "move" + dirs.indexOf(code);
      },
    };
  }

  const catalog = { 5.1: ember, 15.1: shield, "16.0": horse };
  const button = (cmd) => $("handBoard").querySelector(`[data-hand="${cmd}"]`);
  let game, board, history, onWin, onCancel, tabbing;
  function note(msg, kind = "") {
    $("handNote").textContent = msg;
    $("handNote").className = kind;
  }
  function warn(msg) {
    note(msg, "handError");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      $("handNote").animate([{ opacity: 0.25 }, { opacity: 1 }], {
        duration: 230,
      });
    fx("low");
  }
  function guide(cmd, msg) {
    button(cmd).classList.add("handGuide");
    note(msg, "handTip");
  }
  function backtrack() {
    guide("undo", "Отсюда решения нет. Вернитесь на один ход назад.");
  }
  function keepProgress() {
    if(standaloneScene || save.stages[index]?.step!==beatNo) return;
    const slot=save.stages[index];
    if(!history.length) {
      if (!g.handwork) return;
      delete g.handwork;
      delete slot.handwork;
    } else {
      slot.handwork = g.handwork = {
        id: index+"."+beatNo,board,history:history.slice(-80)
      };
      slot.x=p.x; slot.y=p.y;
    }
    const ok = write();
    waymark.queue(g.handwork ? 'Ходы головоломки сохранены' : 'Начало головоломки', ok);
  }
  function act(cmd) {
    if (state !== "hands" || !game) return;
    if (cmd === "cancel" || (cmd === "win" && game.win(board))) {
      const finish = cmd === "cancel" ? onCancel : onWin;
      if(cmd==="win"){history=[];keepProgress()}
      game = onWin = onCancel = null;
      $("handBoard").remove();
      finish();
      return;
    }
    const solved = game.win(board);
    if (solved && cmd !== "reset" && cmd !== "undo") return;
    $("handBoard").querySelector(".handGuide")?.classList.remove("handGuide");
    note("");
    if (cmd === "tip") return game.tip(board);
    if (cmd === "restore") {
      board = g.handwork.board;
      history = g.handwork.history.slice();
      game.reset?.();
    } else if (cmd === "reset") {
      board = game.start;
      history = [];
      game.reset?.();
    } else if (cmd === "undo") {
      if (!history.length) return;
      board = history.pop();
    } else {
      const next = game.act(board, cmd);
      if (next) {
        history.push(board);
        board = next;
        fx("bell");
      }
    }
    if(cmd!=="restore")keepProgress();
    const won = game.win(board);
    game.draw(board);
    $("handMoves").textContent = "Ходов · " + history.length;
    button("undo").disabled = !history.length;
    button("tip").disabled = won;
    $("handTools").hidden = won;
    $("handPrize").hidden = !won;
    $("handBoard").classList.toggle("handWon", won);
    if (won) fx("win");
  }
  function open(id, win, cancel) {
    game = catalog[id]();
    board = game.start;
    onWin = win;
    onCancel = cancel;
    setState("hands");
    $("overlay").innerHTML =
      `<article id="handBoard" data-table="${id}" role="dialog" aria-labelledby="handTitle">
      <div class="handArt">${game.scene}</div>
      <div class="handSource"><b>${game.source}</b><span>${game.fiction}</span></div>
      <div class="handPlay">
        <div class="handCaption">${game.place}</div>
        <h2 id="handTitle">${game.title}</h2>
        <div id="handTools">
          <div class="handRule">${game.rule}</div>
          <div class="handControls">${game.controls}</div>
          <div class="handKeys">${game.keys}</div>
          <div id="handNote" role="status"></div>
        </div>
        <div id="handPrize" hidden><div>◆</div>${game.end}<button class="primary" data-hand="win">Далее · Enter</button></div>
      </div>
      <footer>
        <button data-hand="cancel">К предмету <kbd>Esc</kbd></button>
        <span id="handMoves"></span>
        <button data-hand="undo">Шаг назад <kbd>⌫</kbd></button>
        <button data-hand="reset">Сначала <kbd>R</kbd></button>
        <button data-hand="tip">Подсказка <kbd>H</kbd></button>
      </footer>
    </article>`;
    const root = $("handBoard");
    tabbing = false;
    root.onpointerdown = () => {
      tabbing = false;
    };
    root.onclick = (e) => {
      const target = e.target.closest("[data-hand]");
      if (target && !target.disabled) act(target.dataset.hand);
    };
    if (game.hover)
      root.onpointerover = (e) => {
        if (game && !game.win(board) && e.pointerType !== "touch")
          game.hover(board, e.target.closest("[data-hand]")?.dataset.hand);
      };
    if (String(id) === "5.1") {
      const art = root.querySelector(".handArt");
      let start;
      art.onpointerdown = (e) => {
        start = e;
        art.setPointerCapture(e.pointerId);
      };
      art.onpointerup = (e) => {
        if (!start || e.pointerId !== start.pointerId) return;
        const dx = e.clientX - start.clientX,
          dy = e.clientY - start.clientY;
        start = null;
        if (
          Math.max(Math.abs(dx), Math.abs(dy)) <
          art.getBoundingClientRect().width * 0.04
        )
          return;
        act(
          "go" +
            (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0),
        );
      };
      art.onpointercancel = () => {
        start = null;
      };
    }
    act(!standaloneScene && g.handwork?.id === id ? "restore" : "reset");
  }
  function key(e) {
    if (state !== "hands" || !game) return false;
    const code = e.code;
    if (code === "Tab") {
      tabbing = true;
      return true;
    }
    e.preventDefault();
    if (e.repeat) return true;
    if (
      tabbing &&
      ["Enter", "Space"].includes(code) &&
      e.target?.closest?.("#handBoard button")
    ) {
      e.target.click();
      return true;
    }
    tabbing = false;
    const common = {
      Escape: "cancel",
      KeyR: "reset",
      Backspace: "undo",
      KeyH: "tip",
    };
    const cmd =
      common[code] ||
      (game.win(board)
        ? ["KeyE", "Enter", "Space"].includes(code)
          ? "win"
          : null
        : game.key(code));
    if (cmd && !button(cmd)?.disabled) act(cmd);
    return true;
  }
  return { open, key };
})();
