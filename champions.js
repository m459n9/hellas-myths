"use strict";
// The warning is the hit region. Reuse its frozen coordinates for the strike,
// including when the player rolls, the camera turns or combat is paused.
const champions = (() => {
  const bosses = {
    lightning: [
      "Крон",
      "Камнепад",
      "Грохот гор",
      "Смотрите на следы камней. Во второй фазе ждите повторного обвала. Выйдите из кругов и ответьте молнией, пока противник открыт.",
    ],
    typhon: [
      "Тифон",
      "Дыхание Тифона",
      "Огненный вихрь",
      "Уходите поперёк огненного веера. Во второй фазе Тифон чередует веер и огненные полосы. Гром Зевса (K) гасит снаряды.",
    ],
    monster: [
      "Кет",
      "Укус из глубины",
      "Прибой",
      "Бегите поперёк красного следа укуса. Уйдите с гребня волны, потом сблизьтесь и ударьте по открытой голове.",
    ],
    duel: [
      "Гектор",
      "Выпад копьём",
      "Щит и копьё",
      "Уходите вбок от выпада. Во второй фазе Гектор бьёт щитом вокруг себя. Нажмите J в момент золотой вспышки вблизи, чтобы парировать удар.",
    ],
  };
  function setup() {
    $("champion")?.remove();
    if (!bosses[g.kind]) return;
    const a = g.foes[0];
    g.battle = {
      a,
      mode: "step",
      left: 0.98,
      cycle: 0,
      phase: a.hp <= a.max / 2 ? 2 : 1,
      mark: [],
      hits: 0,
      elapsed: 0,
    };
    const b = document.createElement("div");
    b.id = "champion";
    b.innerHTML =
      "<div><strong>" +
      bosses[g.kind][0] +
      '</strong><span></span><b></b></div><div class="foeLife"><i></i></div><div class="forecast"></div>';
    $("hud").append(b);
    update();
  }
  function update() {
    const r = g.battle,
      b = $("champion");
    if (!r || !b) return;
    const { a, mode, left } = r;
    const parry =
      g.kind === "duel" && mode === "warn" && left <= 0.24 && dist(p, a) < 3.7;
    const text = parry
      ? "Парируйте · J"
      : mode === "warn"
        ? r.label + "　·　Уйти из красной зоны"
        : mode === "charge"
          ? "Выпад"
          : mode === "open"
            ? (r.combo || save.easy
                ? "Открыт · J　"
                : "Нажмите J для ответа　") +
              left.toFixed(1) +
              " с"
            : mode === "step"
              ? "Под защитой"
              : "Смена стойки";
    if (r.last !== text || r.life !== a.hp) {
      r.last = text;
      r.life = a.hp;
      b.dataset.state = parry ? "parry" : mode;
      b.querySelector("b").textContent = a.hp + " / " + a.max;
      b.querySelector("span").textContent =
        "Фаза " + r.phase + "　·　" + bosses[g.kind][r.phase];
      b.querySelector("i").style.width = (100 * a.hp) / a.max + "%";
      b.lastElementChild.textContent = text;
    }
  }
  function set(mode, delay) {
    const r = g.battle;
    r.mode = mode;
    r.left = r.length = delay;
    r.a.wind = mode === "warn" ? delay : 0;
    r.a.charge = mode === "charge" ? delay : 0;
    r.a.stun = mode === "open" ? delay : 0;
  }
  function open() {
    const r = g.battle;
    const time = save.easy ? 3.1 : save.hard ? 1.69 : 2.16;
    r.hits = 0;
    r.combo = r.parried || false;
    r.mark = [];
    r.a.stones = null;
    set("open", time + (g.kind === "monster" ? 0.52 : 0));
    update();
  }
  function parry() {
    const r = g.battle;
    if (
      !r ||
      g.lock ||
      g.kind !== "duel" ||
      r.mode !== "warn" ||
      r.left > 0.24 ||
      dist(r.a, p) > 3.7 ||
      p.cool > 0
    )
      return false;
    p.swing = 0.22;
    p.cool = 0.27;
    p.guard = Math.max(0.36, p.guard);
    r.parried = true;
    r.parries = (r.parries || 0) + 1;
    open();
    explode(r.a, gold, 14);
    fx("bell");
    tip("Копьё отбито · атакуйте сейчас");
    return true;
  }
  function prepare(next = false) {
    const r = g.battle,
      a = r.a,
      k = g.kind,
      hard = save.hard && !save.easy;
    if (!next) {
      r.cycle++;
      r.wounded = r.parried = false;
    }
    r.again = next;
    const second = r.phase === 2;
    const aim = pos(p.x, p.y);
    a.aim = aim;
    const v = dir(a, aim);
    const angle = Math.atan2(v.y, v.x);
    a.face = v.x < 0 ? -1 : 1;
    r.mark = [];
    const circle = (x, y, radius) => r.mark.push({ x, y, radius });
    let delay = next ? 0.78 : 1.02;
    if (k === "lightning") {
      r.label = next ? "Второй обвал" : "Камнепад";
      circle(aim.x, aim.y, next ? 2.35 : 2.68);
      if (hard || second) {
        const u = ((r.cycle % 3) * pi) / 3 + (next ? pi / 2 : 0);
        for (let d of [-1, 1])
          circle(
            aim.x + d * 5 * Math.cos(u),
            aim.y + d * 5 * Math.sin(u),
            2.15,
          );
      }
    } else if (k === "typhon") {
      if (second && r.cycle % 2 === 0) {
        r.label = "Полосы огня";
        r.mark.push({ band: true, x: aim.x, y: aim.y, radius: 2.15 });
        if (hard)
          r.mark.push({
            band: true,
            x: aim.x,
            y: aim.y + (aim.y > 0 ? -6 : 6),
            radius: 1.6,
          });
      } else {
        r.label = "Огненный веер";
        const n = (second ? 3 : 2) + (hard ? 1 : 0);
        a.spread = Array.from(
          { length: n * 2 + 1 },
          (_, i) => (i - n) * (second ? 0.32 : 0.29),
        );
        a.aim = dist(p, a) < 0.01 ? pos(a.x + 1, a.y) : aim;
      }
    } else if (k === "monster") {
      if (second && r.cycle % 2 === 0) {
        r.label = "Гребень волны";
        r.mark.push({ x: p.x, y: p.y, band: true, radius: 2.48 });
      } else {
        r.label = "Укус";
        circle(aim.x, aim.y, 3.1);
        if (second) circle((a.x + aim.x) / 2, (a.y + aim.y) / 2, 2.1);
      }
    } else if (second && r.cycle % 2 === 0) {
      r.label = "Взмах щитом";
      circle(a.x, a.y, 4.3);
      delay = 1.13;
    } else {
      r.label = "Выпад";
      delay = 0.89;
      const reach = clamp(dist(p, a) + 1.1, 3.2, 9.4);
      r.origin = pos(a.x, a.y);
      r.end = pos(
        clamp(a.x + reach * Math.cos(angle), -19, 19),
        clamp(a.y + reach * Math.sin(angle), -11, 11),
      );
      a.aim = r.end;
    }
    if (k === "lightning") {
      for (const m of r.mark) {
        m.stone = Object.assign(pointAt(a.x, a.y, "rock", 1.5), {
          scale: 0.64,
          lift: 3,
        });
        g.decor.push(m.stone);
      }
    }
    castGesture(a, p);
    fx("swipe");
    set("warn", delay + (save.easy ? 0.44 : hard ? -0.12 : 0));
  }
  function release() {
    const r = g.battle,
      a = r.a;
    if (g.kind === "lightning") {
      const stones = new Set(r.mark.map((m) => m.stone));
      g.decor = g.decor.filter((o) => !stones.has(o));
    }
    a.swing = 0.24;
    if (!r.mark.length && g.kind === "duel") {
      set("charge", 0.38);
      return;
    }
    if (!r.mark.length && g.kind === "typhon") combat.fire(a);
    for (let m of r.mark) {
      if ((m.band ? Math.abs(p.y - m.y) : dist(p, m)) < m.radius) hurt();
      if (m.band)
        for (let x = -18; x <= 18; x += 3)
          explode(pos(x, m.y), g.kind === "monster" ? "#81f7ff" : "#ff7130", 6);
      else explode(m, "#ffb278", 16);
    }
    shake = Math.max(0.1, shake);
    fx("break");
    if (g.kind === "lightning" && r.phase === 2 && !r.again && active())
      prepare(true);
    else open();
  }
  function tick() {
    const r = g.battle,
      a = r.a;
    r.elapsed += dt;
    r.left -= dt;
    a.swing = Math.max(0, (a.swing || 0) - dt);
    a.hit = Math.max(0, (a.hit || 0) - dt);
    // Keep a clear gap after passing the player, even if the lunge ends at a wall.
    if (
      g.kind === "duel" &&
      r.mode !== "charge" &&
      dist(a, p) < 1.85 &&
      !p.roll
    ) {
      const angle = Math.atan2(a.y - p.y, a.x - p.x);
      let x = p.x + 1.85 * Math.cos(angle),
        y = p.y + 1.85 * Math.sin(angle);
      if (Math.abs(x) > 19 || Math.abs(y) > 11) {
        x = p.x - Math.sign(p.x || 1) * 1.35;
        y = p.y - Math.sign(p.y || 1) * 1.35;
      }
      a.x = x;
      a.y = y;
    }
    if (r.mode === "step") {
      if (g.kind === "duel" || g.kind === "lightning") {
        const close = g.kind === "duel" ? 2.8 : 8;
        if (dist(a, p) > close) {
          const v = dir(a, p, (g.kind === "duel" ? 5.05 : 2.85) * dt);
          a.x += v.x;
          a.y += v.y;
          a.face = v.x > 0 ? 1 : -1;
        }
      }
      if (r.left <= 0 && (g.kind !== "duel" || dist(a, p) < 8.7)) prepare();
    } else if (r.mode === "warn") {
      a.wind = Math.max(0, r.left);
      if (g.kind === "lightning") {
        const u = clamp(1 - r.left / r.length, 0, 1);
        for (const m of r.mark)
          Object.assign(m.stone, {
            x: a.x + (m.x - a.x) * u,
            y: a.y + (m.y - a.y) * u,
            lift: (1 - u) * (3 + 19 * u),
            angle: u * 9,
          });
      }
      if (r.left <= 0) release();
    } else if (r.mode === "charge") {
      const q = Math.min(1, 1 - r.left / r.length);
      a.x = r.origin.x + (r.end.x - r.origin.x) * q;
      a.y = r.origin.y + (r.end.y - r.origin.y) * q;
      a.charge = Math.max(0, r.left);
      if (dist(p, a) < 1.88) hurt();
      if (r.left <= 0) open();
    } else if (r.mode === "open") {
      a.stun = Math.max(0, r.left);
      if (r.left <= 0) set("step", save.hard ? 0.36 : 0.54);
    }
    update();
  }
  function damage(n) {
    const r = g.battle;
    if (!r) return n;
    if (r.mode !== "open") {
      if (!r.notice || g.age > r.notice) {
        tip("Враг защищён. Дождитесь окончания атаки.");
        r.notice = g.age + 3.5;
      }
      return 0;
    }
    // Distinct attack cycles, even when a bolt arrives on the same tick as K.
    const cap = save.easy
      ? 7
      : r.parried
        ? 4
        : r.wounded
          ? 1
          : save.hard
            ? 2
            : 3;
    n = Math.max(0, Math.min(n, cap - r.hits, r.a.hp));
    if (r.phase === 1) n = Math.min(n, r.a.hp - Math.floor(r.a.max / 2));
    r.hits += n;
    if (r.a.hp - n <= r.a.max / 2 && r.phase === 1) {
      r.phase = 2;
      r.cycle = 1;
      tip("Вторая фаза · " + bosses[g.kind][2]);
      set("step", 0.96);
    } else if (r.hits >= cap) set("step", 0.64);
    return n;
  }
  function draw() {
    const r = g.battle;
    if (!r || r.mode !== "warn") return;
    const q = clamp(1 - r.left / r.length, 0, 1);
    if (!r.mark.length) {
      if (g.kind === "typhon") combat.telegraph(r.a);
      else {
        const v = screen(r.a.x, r.a.y),
          w = screen(r.end.x, r.end.y);
        path([v, w], "#ec344670", Math.max(12, 3.76 * zoom * 60));
        path([v, w], r.left < 0.24 ? gold : "#ff9c65", 5);
        circleAt(r.end, 1.88, "#f354453f", "#ff8063");
      }
    }
    for (const m of r.mark) {
      if (m.band) {
        const pts = [
          [-20, -1],
          [20, -1],
          [20, 1],
          [-20, 1],
        ].map(([x, j]) => screen(x, m.y + j * m.radius, 0.13));
        c.beginPath();
        pts.forEach((v) => c.lineTo(v.x, v.y));
        c.closePath();
        c.fillStyle = "#ff3f4e66";
        c.fill();
        c.strokeStyle = "#ff8466";
        c.lineWidth = 3;
        c.stroke();
        trace([pos(-20, m.y), pos(20, m.y)], "#ffcc8b99", 3 + q * 16);
      } else {
        circleAt(m, m.radius, "#e21e3760", "#ff865a");
        circleAt(
          m,
          0.04 + m.radius * q,
          "#f4575366",
          r.left < 0.24 ? gold : "#ffbfa1",
        );
      }
    }
  }
  return { setup, parry, tick, damage, draw, bosses };
})();
