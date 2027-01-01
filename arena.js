"use strict";
// A match is isolated from the campaign. All distances are in stage metres.
// Both players use the same actions and recovery timers, including the CPU.
const arena = (() => {
  const halls = [
    {
      name: "Мыс Сунион",
      day: 0.93,
      steps: [
        [-5, 4.22, 4],
        [5, 4.22, 4],
      ],
      edge: 9,
    },
    { name: "Врата Аида", day: 0.08, steps: [[0, 4.28, 6]], edge: 8 },
    {
      name: "Дельфы",
      day: 0.54,
      steps: [
        [-6, 4.25, 3],
        [0, 5.12, 4],
        [6, 4.25, 3],
      ],
      edge: 9,
    },
  ];
  const controls = [
    ["KeyA", "KeyD", "KeyW", "Space", "KeyJ", "KeyK", "KeyL"],
    [
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Comma",
      "Period",
      "Slash",
    ],
  ];
  const recordKey = "hellas-arena-1";
  const pick = [0, 9],
    modes = ["Тренировка", "Соперник", "На двоих"];
  let side = 0,
    hall = 0,
    mode = 1,
    match,
    film,
    cam,
    vg,
    results = {};
  try {
    results = JSON.parse(localStorage.getItem(recordKey)) || {};
  } catch {}
  const label = (a) => names[a.id],
    ui = () => $("overlay"),
    chosen = (i) => divinity.list[pick[i]];
  const paint = (s, i) =>
    '<span class="rune" style="color:' +
    s.color +
    '">' +
    divinity.icon(s.id) +
    "</span>" +
    i;
  function close() {
    keys.clear();
    if (film) {
      film.dispose();
      for (const mat of match.materials) mat.dispose();
      for (const a of match.pair) a.rig.mat.dispose();
      film = cam = match = null;
    }
    c.clearRect(0, 0, 1440, 810);
  }
  function leave() {
    close();
    contents();
  }
  function open() {
    close();
    setState("arena");
    function card(i) {
      const a = chosen(i);
      return `<section style="--tone:${a.color}" class="heroPick ${side === i ? "current" : ""}">
   <button data-side="${i}">${i === 0 ? "Первый игрок" : mode === 2 ? "Второй игрок" : "Компьютер"}　↻</button>
   <img alt="" src="${file(a.id + ".webp")}">
   <h3>${label(a)}</h3>
   <strong>${paint(a, a.name)}</strong>
   <p>${a.rule}</p><p class="legend">${a.myth}</p><small>${a.source}</small></section>`;
    }
    ui().innerHTML = `<div id="duels"><header><button id="goBook">‹　В книгу</button><h2>Поединки богов</h2><button id="cpu">${modes[mode]}　↻</button></header>
 <div class="vsGrid">${card(0)}
 <article><div class="matchRule">Вымышленное состязание　·　Две жизни</div>
 <p>Сбейте соперника с уступа дважды. Чем больше урона он накопил, тем дальше отлетит от удара.</p>
 <div class="pickSide">Выбор　·　${side ? (mode === 2 ? "Второй игрок" : "Компьютер") : "Первый игрок"}</div>
 <div class="roster">${divinity.list.map((a, i) => `<button data-god="${i}" class="${pick[side] === i ? "primary" : ""}"><img src="${file(a.id + ".webp")}" alt="">${label(a)}</button>`).join("")}</div>
 <div class="venues">${halls.map((h, i) => `<button data-hall="${i}" class="${i === hall ? "active" : ""}">${h.name}</button>`).join("")}</div>
 <button class="primary" id="duelGo">Начать поединок　›</button>
 <small>${mode === 2 ? "Два игрока на одной клавиатуре" : mode === 0 ? "Соперник атакует реже. Победы в тренировке не учитываются." : "Побед за персонажа　·　" + (Number(results[chosen(0).id]) || 0)}</small>
 </article>${card(1)}</div></div>`;
    $("goBook").onclick = leave;
    $("duelGo").onclick = start;
    $("cpu").onclick = () => {
      mode = (mode + 1) % 3;
      open();
    };
    for (const b of ui().querySelectorAll("[data-side]"))
      b.onclick = () => {
        side = +b.dataset.side;
        open();
      };
    for (const b of ui().querySelectorAll("[data-god]"))
      b.onclick = () => {
        pick[side] = +b.dataset.god;
        open();
      };
    for (const b of ui().querySelectorAll("[data-hall]"))
      b.onclick = () => {
        hall = +b.dataset.hall;
        open();
      };
  }
  function fighter(i) {
    const gift = chosen(i),
      id = gift.id;
    const a = { i, gift, id, showRole: id, lives: 2 };
    reset(a);
    a.rig = buildFigure(a);
    return a;
  }
  function reset(a) {
    Object.assign(a, {
      x: a.i ? 4 : -4,
      y: 0,
      face: a.i ? -1 : 1,
      move: 0,
      vx: 0,
      vy: 0,
      fall: 0,
      ground: true,
      jumps: 0,
      damage: 0,
      hit: 0,
      swing: 0,
      cool: 0,
      cast: 0,
      dash: 0,
      roll: 0,
      stun: 0,
      sleep: 0,
      root: 0,
      counter: 0,
      guard: 0,
      hide: 0,
      cd: 0,
      anchor: null,
      action: null,
      brain: 0,
      combo: 0,
    });
  }
  const other = (a) => match.pair[1 - a.i];
  function start() {
    close();
    const pair = [fighter(0), fighter(1)];
    match = {
      pair,
      materials: [],
      time: 0,
      ready: 2.6,
      paused: false,
      over: false,
      fx: [],
      shots: [],
      cx: 0,
      zoom: 21,
      shake: 0,
      scene: halls[hall],
    };
    vg = new T.Vector3();
    film = filmStage({ direct: stage });
    ui().innerHTML = `<div id="roundUI"><div id="scoreRow">${pair.map((a) => `<div class="vsLife" style="--tone:${a.gift.color}"><img src="${file(a.id + ".webp")}" alt=""><div><strong>${label(a)}　<b></b></strong><span>${paint(a.gift, a.gift.name)} <em></em></span></div><i></i></div>`).join("")}</div>
 <button id="vsPause">Ⅱ　Пауза</button><div id="versusKeys">A D　Ходьба　 ·　 W × 2　Двойной прыжок　 ·　 Пробел　Рывок　 ·　 J　Удар　 ·　 K　Сила　 ·　 L　Мощный удар${mode === 2 ? "<br>Второй игрок　← →　Ходьба　 ·　 ↑ × 2　Прыжок　 ·　 ↓　Рывок　 ·　 Б / Ю / .　Удар, сила и мощный удар" : ""}</div>
 <div id="timeOut" hidden></div></div>`;
    $("vsPause").onclick = pause;
    pair.forEach((a, i) => (a.panel = ui().querySelectorAll(".vsLife")[i]));
    frame();
  }
  function pause() {
    if (!match || match.over) return;
    keys.clear();
    match.paused = !match.paused;
    dialog();
  }
  function dialog() {
    const m = match,
      b = $("timeOut");
    b.hidden = !m.paused && !m.over;
    if (b.hidden) return;
    b.innerHTML = `<div><small>${m.scene.name}　·　${modes[mode]}</small><h2>${m.over ? (m.winner ? label(m.winner) + " · победа " + (m.winner.i ? (mode === 2 ? "второго игрока" : "соперника") : "первого игрока") : "Ничья") : "Пауза"}</h2>
 <p>${m.error ? "Не удалось записать счёт. " : m.record ? "Победа записана. " : ""}У края оставляйте второй прыжок и рывок для возвращения.</p>
 <button id="returnRoster">Выбрать героев</button> <button class="primary" id="nextRound">${m.over ? "Ещё поединок" : "Продолжить"}</button></div>`;
    $("returnRoster").onclick = open;
    $("nextRound").onclick = m.over ? start : pause;
  }
  function key(e) {
    const k = e.code;
    if (e.repeat || k === "Space" || k.startsWith("Arrow")) e.preventDefault();
    if (e.repeat) return;
    if (k === "Escape") {
      if (!match) leave();
      else if (match.over) open();
      else pause();
      return;
    }
    if (!match || match.over || match.paused) {
      if (k === "Enter" && !e.target.matches("button")) {
        e.preventDefault();
        if (match?.paused) pause();
        else start();
      }
      return;
    }
    for (const a of match.pair) {
      if (a.i && mode !== 2) continue;
      const n = controls[a.i].indexOf(k);
      if (n < 0) continue;
      e.preventDefault();
      keys.add(k);
      if (!match.ready) {
        a.move = +keys.has(controls[a.i][1]) - keys.has(controls[a.i][0]);
        act(a, n);
      }
    }
  }
  addEventListener("blur", () => {
    if (match && !match.paused) pause();
  });
  function effect(x, y, color, kind = "impact", r = 1, span = 0.32) {
    match.fx.push({ x, y, color, kind, r, span, age: 0 });
  }
  function act(a, n) {
    if (a.stun || a.sleep || a.action || a.roll || a.hide || a.cast) return;
    if (n === 2 && !a.root && a.jumps < 2) {
      a.vy = 17.03;
      a.ground = false;
      a.jumps++;
      effect(a.x, a.y, a.gift.color, "ring");
      fx("bell");
      return;
    }
    if (n === 3 && !a.root && !a.dash) {
      a.dash = 1.18;
      a.roll = 0.21;
      a.guard = Math.max(a.guard, 0.21);
      a.vx = 17 * (a.move || a.face);
      a.vy = Math.max(a.vy, 1.5);
      fx("swipe");
      return;
    }
    if (n < 4 || a.cool) return;
    if (n === 5 && a.anchor) {
      a.x = a.anchor.x;
      a.y = a.anchor.y;
      a.vx = a.vy = 0;
      a.anchor = null;
      a.guard = 0.32;
      a.cd = a.gift.cd;
      effect(a.x, a.y + 1, a.gift.color, "ring", 2);
      fx("bell");
      return;
    }
    if (n === 5 && a.cd) return;

    const b = other(a),
      d = Math.sign(b.x - a.x) || a.face;
    if (!a.move || Math.abs(b.x - a.x) < 3.6) a.face = d;
    if (n === 5 && a.id === "athena") {
      a.counter = 0.72;
      a.cd = a.gift.cd;
      a.cool = 0.45;
      fx("bell");
      return;
    }
    const wind = n === 6 ? 0.43 : n === 5 ? 0.19 : 0.105;
    a.action = { n, wait: wind, total: wind, face: a.face };
    a.cool = wind + (n === 6 ? 0.54 : n === 5 ? 0.38 : 0.28);
    if (n === 5) a.cd = a.gift.cd;
  }
  function hit(a, b, damage, force, lift, sign, style = "") {
    if (b.guard || b.hide) return false;
    if (b.counter) {
      b.counter = 0;
      b.guard = 0.3;
      effect(b.x, b.y + 1, b.gift.color, "ring", 2);
      hit(b, a, 18, 11, 9, Math.sign(a.x - b.x) || b.face);
      return true;
    }
    b.action = null;
    b.sleep = b.root = b.roll = b.cast = 0;
    b.hit = 0.19;
    b.guard = 0.23;
    b.stun = 0.24;
    const dir = sign || Math.sign(b.x - a.x) || a.face;
    b.damage = Math.min(300, b.damage + damage);
    const mult = 1 + b.damage / 80;
    b.vx = dir * force * mult;
    b.vy = lift * Math.sqrt(mult);
    if (style === "sleep") {
      b.sleep = 1.45;
      b.stun = 0;
    }
    if (style === "root") {
      b.root = 1.42;
      b.stun = 0;
    }
    if (style === "pull") {
      b.vx = (a.x - b.x) * 4;
      b.vy = 3;
      b.stun = 0.42;
    }
    match.shake = 0.13;
    fx("break");
    effect(b.x, b.y + 1, a.gift.color);
    return true;
  }
  function unleash(a) {
    const b = other(a),
      { n, face: d } = a.action,
      x = a.x,
      y = a.y,
      dx = b.x - x,
      dy = b.y - y;
    a.action = null;
    a.face = d;
    a.swing = 0.24;
    fx("swipe");
    if (n !== 5) {
      const strong = n === 6;
      effect(
        x + d * 1.05,
        y + 1.25,
        strong ? "#ffca72" : "#fff6dd",
        "slash",
        d * (strong ? 2.03 : 1.45),
        0.25,
      );
      if (
        dx * d >= -0.52 &&
        dx * d < (strong ? 3.2 : 2.56) &&
        Math.abs(dy) < 2
      ) {
        const combo = !strong && a.combo > 0;
        if (
          hit(
            a,
            b,
            strong ? 21 : combo ? 12 : 9,
            strong ? 12 : combo ? 7 : 4.8,
            strong ? 9 : combo ? 7 : 4,
            d,
          )
        )
          a.combo = strong || combo ? 0 : 0.68;
      }
      return;
    }
    a.cast = 0.3;
    const color = a.gift.color;
    effect(x, y + 1, color, "ring", 1.6);
    // Each hazard has a telegraph and a short live span, in seconds.
    function shot(kind, x, y, r, h, wait, duration, vx = 0, vy = 0) {
      match.shots.push({
        a,
        kind,
        x,
        y,
        r,
        h,
        wait,
        duration,
        vx,
        vy,
        age: 0,
        d,
        color,
      });
    }
    switch (a.id) {
      case "zeus":
        shot("bolt", b.x, 3, 1.6, 8, 0.62, 0.18);
        break;
      case "seaGod":
        shot("wave", x, 0.7, 1.45, 0.8, 0.25, 2, 13 * d);
        break;
      case "hunt":
        for (let v of [-4, 0, 4])
          shot("arrow", x, y + 1, 0.62, 0.23, 0.13, 1.75, 16 * d, v);
        break;
      case "dead":
        a.hide = 0.47;
        break;

      case "grain":
        shot("root", b.x, b.y + 0.65, 1.45, 0.75, 0.46, 0.5);
        break;
      case "kore":
        a.anchor = {
          x: clamp(x, -match.scene.edge + 0.1, match.scene.edge - 0.1),
          y: Math.max(y, 0),
        };
        a.cd = 0;
        break;
      case "gaia":
        for (let i = 1; i <= 4; i++)
          shot("stone", x + 1.55 * d * i, y + 0.85, 0.82, 1.35, 0.12 * i, 0.21);
        break;
      case "kron":
        shot("blade", x, y + 1, 0.82, 0.74, 0, 1.65, 13 * d);
        break;
      case "mother":
        match.shots = match.shots.filter((q) => q.a === a || !q.vx);
        effect(x, y + 1, color, "ring", 4.7, 0.55);
        if (Math.hypot(dx, dy) < 4.7) hit(a, b, 12, 10, 7, d);
        break;
      case "messenger":
        a.guard = 0.29;
        a.vx = 26 * d;
        a.vy = 4;
        shot("dash", x, y + 1, 1, 1, 0, 0.26, 26 * d, 2);
        break;
      case "fire":
        shot("fire", x + 2.4 * d, y + 0.48, 2.35, 0.63, 0.19, 2.45);
        break;
      case "love":
        if (Math.abs(dx) > 3 && Math.abs(dx) < 12) {
          effect((x + b.x) / 2, (y + b.y) / 2 + 1, color, "bond", dx / 2, 0.43);
          hit(a, b, 5, 0, 0, d, "pull");
        }
        break;
      case "queen":
        effect(x, y + 1, color, "ring", 3.86, 0.66);
        if (Math.hypot(dx, dy) < 3.86) hit(a, b, 0, 0, 0, d, "sleep");
        break;
    }
  }
  function advanceShot(q, d) {
    q.age += d;
    let elapsed = q.age - q.wait;
    if (elapsed < 0) return true;
    if (elapsed > q.duration) return false;
    const a = q.a,
      b = other(a),
      kind = q.kind;
    if (kind === "blade" && elapsed > 0.79) {
      q.back = true;
      q.vx = (a.x - q.x) / Math.max(0.08, q.duration - elapsed);
      q.vy = (a.y + 1 - q.y) / Math.max(0.08, q.duration - elapsed);
    }
    q.x += q.vx * d;
    q.y += q.vy * d;
    if (
      Math.abs(b.x - q.x) < q.r + 0.41 &&
      Math.abs(b.y + 1.1 - q.y) < q.h + 1.07
    ) {
      const pull = kind === "blade" && q.back;
      const values = {
        bolt: [20, 9, 12],
        wave: [15, 10, 7],
        arrow: [9, 5, 5],
        root: [6, 0, 0],
        stone: [14, 7, 14],
        blade: [10, 4, 4],
        dash: [11, 7, 6],
        fire: [13, 5, 12],
      }[kind];
      if (
        hit(a, b, ...values, Math.sign(q.vx) || q.d, pull ? "pull" : kind) &&
        kind !== "blade"
      )
        return false;
    }
    return true;
  }
  function think(a, d) {
    const b = other(a),
      dif = b.x - a.x,
      dir = Math.sign(dif),
      gap = Math.abs(dif),
      edge = match.scene.edge;
    a.brain -= d;
    if (a.brain > 0) return;
    a.brain = mode ? 0.15 + Math.random() * 0.1 : 0.31 + Math.random() * 0.25;
    if (Math.abs(a.x) > edge - 0.44 || a.y < -0.2) {
      a.move = -Math.sign(a.x);
      if (a.vy < 1 && a.jumps < 2) act(a, 2);
      else if (a.y < 0 && !a.dash) act(a, 3);
      return;
    }
    a.move = gap > 1.84 ? dir : 0;
    if (a.ground && a.y > b.y + 1.5 && gap < 2.5) {
      const plane = match.planes.find(([, y]) => y === a.y);
      a.move = plane && plane[0] === 0 ? 1 : a.x > 0 ? -1 : 1;
      return;
    }
    if (a.anchor && (a.damage > 45 || gap < 1.4)) {
      act(a, 5);
      return;
    }
    if (
      mode &&
      ((b.action?.n === 6 && gap < 3.6) ||
        match.shots.some((q) => q.a === b && Math.abs(q.x - a.x) < 2.4)) &&
      Math.random() < 0.64
    ) {
      if (a.id === "athena" && !a.cd) act(a, 5);
      else if (Math.random() < 0.55) act(a, 2);
      else act(a, 3);
      return;
    }
    if (b.y > a.y + 1.4 && a.vy < 1) act(a, 2);
    else if (
      !a.cd &&
      Math.random() < 0.54 &&
      (!["queen", "mother", "athena", "gaia"].includes(a.id) || gap < 3.6)
    )
      act(a, 5);
    else if (
      gap < 2.63 &&
      Math.abs(b.y - a.y) < 2 &&
      Math.random() < (mode ? 0.88 : 0.58)
    )
      act(
        a,
        (b.damage > 40 && Math.random() < 0.68) || Math.random() < 0.27 ? 6 : 4,
      );
  }
  const timers =
    "guard hit sleep stun root swing cool dash roll cd counter cast combo".split(
      " ",
    );
  function move(a, d) {
    const b = other(a);
    for (const n of timers) a[n] = Math.max(0, a[n] - d);
    if (a.hide) {
      a.hide = Math.max(0, a.hide - d);
      if (!a.hide) {
        a.x = clamp(
          b.x - b.face * 1.92,
          -match.scene.edge + 0.3,
          match.scene.edge - 0.3,
        );
        a.y = Math.max(0, b.y);
        a.vx = a.vy = 0;
        a.face = b.face;
        a.guard = 0.24;
        effect(a.x, a.y + 1, a.gift.color, "ring", 1.7);
      }
      return;
    }
    if (a.action) {
      a.action.wait -= d;
      if (a.action.wait <= 0) unleash(a);
    }
    const control =
      a.stun || a.sleep || a.root || a.roll
        ? 0
        : a.move * (a.action ? 0.26 : a.cast ? 0.32 : 1);
    if (!a.action && !a.stun && !a.roll && !a.sleep)
      a.face = control ? Math.sign(control) : Math.sign(b.x - a.x) || a.face;
    a.previewRun = !!control && a.ground;
    const prev = a.y;
    a.x += d * (a.vx + control * (a.ground ? 7.8 : 7.25));
    if (!a.roll && !(a.cast && a.id === "messenger"))
      a.vx *= Math.exp(-d * (a.ground ? 6.7 : a.stun ? 1.56 : 2.88));
    a.vy = Math.max(-23, a.vy - 32 * d);
    a.y += a.vy * d;
    a.ground = false;
    if (a.vy <= 0) {
      for (const [x, y, w] of match.planes) {
        if (Math.abs(a.x - x) > w / 2 || prev < y - 0.001 || a.y > y) continue;
        a.y = y;
        a.vy = 0;
        a.ground = true;
        a.jumps = 0;
        break;
      }
    }
    if (!a.ground && a.jumps === 0) a.jumps = 1;
  }
  function step(d) {
    const m = match;
    if (!m || m.paused || m.over) return;
    m.time += d;
    m.shake = Math.max(0, m.shake - d);
    if (m.ready) {
      m.ready = Math.max(0, m.ready - d);
      return;
    }
    for (const a of m.pair) {
      if (a.i && mode !== 2) think(a, d);
      else a.move = +keys.has(controls[a.i][1]) - keys.has(controls[a.i][0]);
    }
    // Resolve simultaneous attacks in alternating order.
    const first = Math.floor(m.time * 60) % 2;
    move(m.pair[first], d);
    move(m.pair[1 - first], d);
    const [a, b] = m.pair,
      dir = Math.sign(a.x - b.x) || 1;
    if (
      !a.roll &&
      !b.roll &&
      !a.hide &&
      !b.hide &&
      !a.cast &&
      !b.cast &&
      Math.abs(a.y - b.y) < 1.45 &&
      Math.abs(a.x - b.x) < 1.15
    ) {
      const delta = dir * (1.15 - Math.abs(a.x - b.x)) * 0.5;
      a.x += delta;
      b.x -= delta;
    }
    m.shots = m.shots.filter((q) => advanceShot(q, d));
    m.fx = m.fx.filter((e) => (e.age += d) < e.span);
    const gone = m.pair.filter((a) => a.y < -4.1 || Math.abs(a.x) > 13.8);
    if (gone.length) {
      for (const a of gone) {
        a.lives--;
        effect(
          clamp(a.x, -10, 10),
          Math.max(-1, a.y),
          a.gift.color,
          "ring",
          4,
          0.8,
        );
      }
      m.shots = [];
      keys.clear();
      if (m.pair.some((a) => !a.lives)) {
        m.over = true;
        m.winner = m.pair.find((a) => a.lives);
        if (mode === 1 && m.winner === a) {
          results[a.id] = (Number(results[a.id]) || 0) + 1;
          try {
            localStorage.setItem(recordKey, JSON.stringify(results));
            m.record = true;
          } catch {
            m.error = true;
          }
        }
        fx(m.winner === a ? "win" : "low");
        dialog();
      } else {
        for (const a of gone) {
          reset(a);
          a.guard = 1.2;
        }
        const survivor = m.pair.find((a) => !gone.includes(a));
        if (survivor) {
          const damage = survivor.damage;
          reset(survivor);
          survivor.damage = damage;
        }
        m.ready = 1.5;
        fx("low");
      }
    }
  }
  function stage(lib) {
    const m = match,
      s = m.scene;
    cam = lib.lens;
    const scene = lib.set(s.day, 0.37, hall === 0 ? 0.58 : 0, 0.14);
    lib.sea(-4);
    const { block, prop } = lib;
    const bridges = [];
    const navy = [0x134b63, 0x492248, 0x852d32][hall],
      brass = 0xe6a649;
    function slab(x, y, w, base) {
      const from = scene.children.length;
      const h = base ? 1.02 : 0.48;
      block(x, y - h / 2 - 0.16, 0, w - 0.2, h, base ? 3.5 : 2, navy);
      block(x, y - 0.11, 0, w, 0.22, base ? 3.78 : 2.26, 0xe9c598);
      block(x, y - 0.29, 0, w - 0.05, 0.1, base ? 3.62 : 2.12, brass);
      block(x, y - 0.67, 0, w - 0.03, 0.09, base ? 3.59 : 2.09, brass);
      for (let j = 0.48; j < w; j += 1) {
        const piece = block(
          x - w / 2 + j,
          y - 0.48,
          base ? 1.76 : 1.01,
          0.172,
          0.172,
          0.05,
          0xf7c065,
        );
        piece.rotation.z = pi / 4;
      }
      if (!base) {
        const meshes = scene.children.slice(from);
        for (const piece of meshes) {
          piece.material = piece.material.clone();
          piece.material.transparent = true;
          piece.material.depthWrite = false;
          m.materials.push(piece.material);
        }
        bridges.push({ x, y, w, meshes });
      }
      if (base) {
        block(0, -1.04, 0, w - 0.5, 0.53, 3.67, 0xa57156);
        block(0, -1.39, 0, w - 0.75, 0.19, 3.53, 0x532e39);
        for (let j = -w / 2 + 1; j < w / 2; j += 2)
          prop("pillar", j, -5.78, 1.16, 1.21);
      }
    }
    m.planes = [...s.steps, [0, 0, s.edge * 2]].sort((a, b) => b[1] - a[1]);
    for (const [x, y, w] of m.planes) slab(x, y, w, y === 0);
    for (const sign of [-1, 1]) {
      const x = sign * 10.4;
      lib.columns(x, -5, -8, 3, 3, 3.3);
      block(x, -2.78, -5.3, 9, 5.6, 3.4, 0x75404a);
      block(x, -0.14, -5.3, 9.4, 0.38, 3.7, 0xc89163);
      lib.fire(sign * 7.5, 0, -4.7, 1.44);
      prop(
        hall === 1 ? "deadwood" : "brightCypress",
        sign * 11.9,
        0,
        -4.8,
        1.23,
      );
      prop("rock", sign * 14, -5, -19, [10, 6.4, 7], 2);
      if (hall === 2) prop("naos", sign * 8, -3.5, -22, 2);
    }
    if (hall === 1) lib.columns(0, -5, -21, 7, 4.3, 5.1);
    else prop("ship", 1, -4, -24, 2, 0.91);
    lib.dust(50, 0xfdb865, 1, 14);
    for (const a of m.pair) scene.add(a.rig.base);
    return (i, u, time, shot) => {
      lib.play(scene, u, i, time, shot);
      lib.root.fog.near = 24;
      lib.root.fog.far = 55;
      const [a, b] = m.pair;
      for (const slab of bridges) {
        const obscures = m.pair.some(
          (v) =>
            Math.abs(v.x - slab.x) < slab.w / 2 + 0.5 &&
            v.y < slab.y &&
            v.y + 3.87 > slab.y,
        );
        for (const mesh of slab.meshes)
          mesh.material.opacity = obscures ? 0.22 : 1;
      }
      const k = 1 - Math.exp(-dt * 6);
      m.cx += (clamp((a.x + b.x) / 2, -3.9, 3.9) - m.cx) * k;
      m.zoom +=
        (clamp(
          16 + Math.abs(a.x - b.x) * 0.42 + Math.max(a.y, b.y) * 0.63,
          17.8,
          26,
        ) -
          m.zoom) *
        k;
      const height = 2.5 + Math.max(0, a.y - 3, b.y - 3) * 0.52;
      const view = [m.cx, 3.25 + height, m.zoom, m.cx, height, 0, 33];
      lib.cam(view, view, 0, null, m.shake * 0.04 * Math.cos(time * 125));
      for (const a of m.pair) {
        const r = a.rig;
        poseFigure(a, r, 2.97);
        r.base.visible = !a.hide;
        r.base.position.set(a.x, a.y, a.i ? -0.09 : 0.09);
        r.base.rotation.y = a.face * 1.19;
        if (!a.ground) {
          r.joints.kneeL.rotation.x += 0.81;
          r.joints.hipL.rotation.x -= 0.64;
          r.joints.kneeR.rotation.x += 0.38;
          r.joints.torso.rotation.x += a.vy * 0.019;
        }
        if (a.roll) r.joints.torso.rotation.x += 0.83;
        if (a.cast || a.counter) r.joints.armL.rotation.x = -1.52;
        if (a.action)
          r.joints.armR.rotation.x -=
            1.53 * (1 - a.action.wait / a.action.total);
        if (a.sleep) r.joints.head.rotation.x += 0.69;
      }
    };
  }
  function project(x, y, z = 0) {
    vg.set(x, y, z).project(cam);
    return pos(720 * (1 + vg.x), 405 * (1 - vg.y));
  }
  function shotArt(q) {
    const { x, y, r, h, d, kind, color } = q;
    const center = project(x, y),
      sz = Math.abs(project(x + 1, y).x - center.x),
      w = sz * r;
    if (q.age < q.wait) {
      const b = project(x, y - h);
      if (kind === "bolt") b.y = project(x, 0).y;
      dot(b.x, b.y, w, "#ff745855", "#ffbe89", 3, 0.22);
      dot(b.x, b.y, (w * q.age) / q.wait, "#ffb58080", "", 1, 0.22);
      path([pos(b.x, b.y - 85), b], "#fff0b9", 3);
      return;
    }
    const draw = (pts, width = 3, fill) =>
      path(
        pts.map(([i, j]) => project(x + i * d, y + j)),
        color,
        width,
        fill,
      );
    if (kind === "bolt") {
      const chain = Array.from({ length: 22 }, (_, i) =>
        project(x + 0.29 * Math.sin(i * 421 + t * 63), 10 - i * 0.53),
      );
      path(chain, color + "88", 20);
      path(chain, white, 6);
    } else if (kind === "wave") {
      draw(
        [
          [-1.5, -0.65],
          [-0.64, 0.73],
          [0.41, 1.22],
          [1.2, 0.98],
          [0.42, 0.72],
          [1, -0.7],
        ],
        6,
        color + "bb",
      );
    } else if (kind === "stone")
      draw(
        [
          [-0.84, -1],
          [0.18, 1.5],
          [0.84, -1],
        ],
        5,
        color + "a1",
      );
    else if (kind === "blade") {
      c.beginPath();
      c.arc(center.x, center.y, w, t * 12, t * 12 + 4.35);
      c.strokeStyle = color;
      c.lineWidth = 9;
      c.stroke();
    } else if (kind === "arrow")
      draw(
        [
          [-1.16, 0],
          [0.5, 0],
          [0.1, 0.2],
          [0.1, -0.2],
          [0.5, 0],
        ],
        4,
      );
    else if (kind === "dash")
      draw(
        [
          [-3, 0.6],
          [0.5, 0],
          [-3, -0.6],
        ],
        3,
        color + "a0",
      );
    else
      for (let j = -r; j <= r; j += 0.25) {
        const k = Math.sin(j * 7 + t * 8) * 0.36;
        draw(
          [
            [j, -h],
            [j + 0.27, 0.16],
            [j + 0.19 * k, h + k],
          ],
          4,
        );
      }
    halo(center.x, center.y, w, color + "6a");
  }
  function draw() {
    c.clearRect(0, 0, 1440, 810);
    c.save();
    const m = match;
    for (const q of m.shots) shotArt(q);
    for (const e of m.fx) {
      const v = e.age / e.span,
        q = project(e.x, e.y),
        w = project(e.x + 1, e.y).x - q.x;
      c.globalAlpha = 1 - v;
      if (e.kind === "slash") {
        const arc = Array.from({ length: 11 }, (_, i) =>
          project(
            e.x + e.r * Math.cos(v * 3 + i * 0.14 - 1.45),
            e.y + 1.35 * Math.sin(1.45 - v * 3 - i * 0.14),
          ),
        );
        path(arc, e.color, 8);
      } else if (e.kind === "bond")
        path([project(e.x - e.r, e.y), project(e.x + e.r, e.y)], e.color, 7);
      else {
        halo(q.x, q.y, w * 1.4, e.color + "aa");
        if (e.kind === "ring")
          dot(q.x, q.y, w * e.r * (v + 0.08), "transparent", e.color, 4);
        else
          for (let j = 0; j < 9; j++)
            path(
              [
                pos(
                  q.x + v * w * Math.cos(j * 4.2),
                  q.y + v * w * Math.sin(j * 4.2),
                ),
                pos(
                  q.x + (v + 0.5) * w * Math.cos(j * 4.2),
                  q.y + (v + 0.5) * w * Math.sin(j * 4.2),
                ),
              ],
              e.color,
              4,
            );
      }
    }
    c.globalAlpha = 1;
    for (const a of m.pair) {
      const color = a.i ? "#ff9c82" : "#86f5ff",
        f = project(a.x, a.y),
        h = project(a.x, a.y + 3.65);
      const u = a.panel;
      u.querySelector("i").textContent = a.damage + "%";
      u.querySelector("b").textContent =
        "◆".repeat(a.lives) + "◇".repeat(2 - a.lives);
      u.querySelector("em").textContent = a.anchor
        ? "Возврат"
        : a.cd
          ? Math.ceil(a.cd) + " с"
          : "Готово";
      if (a.anchor) {
        const v = project(a.anchor.x, a.anchor.y);
        dot(v.x, v.y, 13, "#dd2a52", a.gift.color, 4);
        halo(v.x, v.y, 50, a.gift.color + "aa");
      }
      if (a.hide) continue;
      dot(f.x, f.y, 43, "#1a122266", color, 3, 0.22);
      path(
        [
          pos(h.x - 11, h.y),
          pos(h.x + 11, h.y),
          pos(h.x, h.y + 11),
          pos(h.x - 11, h.y),
        ],
        "#2c153b",
        2,
        color,
      );
      if (a.guard || a.counter) {
        const q = project(a.x, a.y + 1.35);
        dot(q.x, q.y, 88, color + "22", a.counter ? gold : color, 4, 1.16);
      }
      if (a.action || a.sleep || a.root) {
        const lbl = a.sleep
          ? "Сон"
          : a.root
            ? "Корни"
            : a.action.n === 6
              ? "Замах"
              : a.action.n === 5
                ? a.gift.name
                : "";
        if (lbl) badge(lbl, h.x, Math.max(120, h.y - 23), true);
      }
    }
    if (m.ready)
      badge(
        m.ready > 0.64 ? "Приготовьтесь　·　" + Math.ceil(m.ready) : "Бой!",
        720,
        260,
        true,
      );
    c.restore();
  }
  function frame() {
    if (!match) {
      drawTitle();
      return;
    }
    if (match.paused || match.over) return;
    const loops = Math.ceil(dt * 90);
    for (let i = 0; i < loops; i++) step(dt / loops);
    film.show({ start: 0, length: 99999, index: 0 }, match.time);
    draw();
  }
  return {
    open,
    key,
    frame,
    step,
    get match() {
      return match;
    },
  };
})();
