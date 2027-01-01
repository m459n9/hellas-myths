"use strict";
// Apollodorus 1.9.23. Medea's ointment protects Jason from fire.
// The shrinking circle, horn timing and the three furrows are game rules.
const fleece = (() => {
  function prepare(stored) {
    const bulls = [
      [-4.5, 1.8],
      [5.8, -2],
    ].map(([x, y], i) => ({
      ...pointAt(x, y, "cow", 2.9),
      bronze: true,
      label: i ? "Второй бык" : "Первый бык",
      angle: -1.18,
    }));
    const field = g.actors;
    g.team = { bulls, field, number: 0, phase: "wait", cool: 0 };
    g.actors = [bulls[0]];
    g.decor.push(bulls[1], ...field);
    if (stored?.kind === "plow") {
      g.milestone = stored;
      plow(true);
    }
  }
  function plow(restore = false) {
    const m = g.team;
    m.number = 2;
    m.phase = "together";
    g.decor = g.decor.filter(
      (a) => !m.field.includes(a) && !m.bulls.includes(a),
    );
    g.actors = m.field;
    m.bulls.forEach((a, i) => {
      a.tamed = true;
      if (restore) Object.assign(a, pos(p.x - 3, p.y + (i ? 1.16 : -1.16)));
      a.angle = 1.57;
      g.decor.push(a);
    });
    goal("Ведите упряжку к бороздам по порядку. Сейте зубы дракона · E");
  }
  function time() {
    return save.hard ? 0.36 : 0.57;
  }
  function use() {
    const m = g.team,
      b = m.bulls[m.number];
    if (m.cool > 0) return;
    if (dist(b, p) > 3.65)
      return tip("Подойдите к быку. Огонь вам не страшен.");
    if (m.phase !== "fire" || b.wind > time()) {
      m.cool = 0.38;
      return tip("Рано. Дождитесь золотого кольца и нажмите E ещё раз.");
    }
    castGesture(p, b);
    b.tamed = true;
    b.wind = 0;
    m.cool = 0;
    fx("bell");
    explode(b, "#ffd774", 18);
    if (m.number === 0) {
      m.number = 1;
      m.phase = "wait";
      g.actors = [m.bulls[1]];
      g.decor = g.decor.filter((a) => a !== m.bulls[1]);
      g.decor.push(b);
      goal("Второй бык делает короткий разбег. На золотом кольце нажмите E");
    } else {
      plow();
      milestone("Оба быка под ярмом");
    }
  }
  function tick() {
    const m = g.team;
    if (m.phase === "together") {
      const mid = pos(
        (m.bulls[0].x + m.bulls[1].x) * 0.5,
        (m.bulls[0].y + m.bulls[1].y) * 0.5,
      );
      if (dist(p, mid) > 0.4) m.axis = Math.atan2(p.x - mid.x, p.y - mid.y);
      const ang = m.axis ?? 1.57,
        u = Math.sin(ang),
        v = Math.cos(ang);
      m.bulls.forEach((a, i) => {
        const s = i ? 1.05 : -1.05,
          goal = pos(p.x - 3.12 * u + v * s, p.y - 3.12 * v - u * s);
        const d = dir(a, goal, Math.min(dist(a, goal), dt * 8.9));
        a.x += d.x;
        a.y += d.y;
        a.angle = ang;
      });
      return;
    }
    const b = m.bulls[m.number],
      distTo = dist(p, b);
    m.cool = Math.max(0, m.cool - dt);
    if (m.phase === "rest") {
      if ((m.left -= dt) <= 0) m.phase = "wait";
      return;
    }
    if (m.phase === "wait") {
      b.angle = Math.atan2(p.x - b.x, p.y - b.y);
      if (distTo > 3.25) return;
      m.phase = "fire";
      b.wind = m.span = m.number ? 1.27 : 1.78;
      b.aim = pos(p.x, p.y);
      fx("swipe");
    } else if (m.phase === "fire") {
      if ((b.wind -= dt) > 0) return;
      b.wind = 0;
      m.phase = "rest";
      m.left = 1.35;
      if (dist(p, b) < 3.68 && !p.guard) {
        hurt();
        if (!active()) return;
      }
      tip("Пламя погасло, бык бьёт рогами. Ловите на золотой вспышке!");
    }
  }
  function breath(b, m) {
    const head = avatars.get(b)?.wild?.joint.head0;
    if (!head) return;
    const target = screen(b.aim.x, b.aim.y, 0.92);
    const amount =
      clamp((m.span - b.wind) * 4.8, 0, 1) * clamp(b.wind * 9, 0, 1);
    c.save();
    c.globalCompositeOperation = "lighter";
    for (const sign of [-1, 1]) {
      const muzzle = head
        .localToWorld(new T.Vector3(sign * 0.103, -0.173, 0.871))
        .project(view);
      const x = (1 + muzzle.x) * 720,
        y = (1 - muzzle.y) * 405;
      for (let i = 0; i < 15; i++) {
        const f = (i / 15 + t * 1.8) % 1,
          d = f * amount;
        const wave = Math.sin(i * 11 + sign + t * 12);
        const u = x + (target.x - x) * d + wave * d * 14 + sign * d * 10,
          v =
            y +
            (target.y - y) * d +
            Math.sin(f * pi) * 10 -
            d * d * (20 + 12 * wave);
        const s = amount * (1 - f * f);
        c.globalAlpha = s * 0.8;
        halo(u, v, 12 + 30 * d, "#ff4c08ee");
        dot(u, v, 2 + s * (3 + 5 * d), "#ff9a3199");
        if (i % 3 === 0)
          glint(u + wave * d * 24, v - 55 * d * d, 3.8, "#fff6a8");
      }
    }
    c.restore();
  }
  function draw() {
    const m = g.team;
    if (m.phase === "together") {
      const ends = m.bulls.map((a) => screen(a.x, a.y, 1.67));
      if (dist(...m.bulls) > 3.5) return;
      path(ends, "#49221c", 13);
      path(ends, "#df9b40", 6);
      return;
    }
    const b = m.bulls[m.number],
      hot = m.phase === "fire",
      open = hot && b.wind <= time();
    if (!hot) return;
    const a = screen(b.x, b.y, b.h + 0.4),
      golden = open ? "#ffdd73" : "#ff8751";
    circleAt(b, 3.65, open ? "#ffdb6144" : "#df3b161a", golden);
    circleAt(b, (3.65 * b.wind) / m.span, "#ffa94622", golden);
    breath(b, m);
    const h = screen(p.x, p.y, 1.2);
    halo(h.x, h.y, 76, open ? "#ffe279ad" : "#89e7ff87");
    if (a.y > 95 && a.y < 610)
      badge(
        open ? "E · Схватить рога" : "Зелье держит огонь",
        clamp(a.x, 130, 1310),
        a.y,
        open,
      );
  }
  function guide() {
    back = "field";
    setState("info");
    panel(
      "Медея и Ясон",
      "Юноша против пламени",
      "<p>Ээт обещает отдать руно тому, кто запряжёт двух огнедышащих быков и засеет поле зубами дракона. Медея дала Ясону зелье, защищающее от огня до заката.</p><p>Подойдите к быку. Оставайтесь рядом, пока он выдыхает пламя. Когда кольцо станет золотым, нажмите E. Затем подойдите ко второму. Запрягите обоих и проведите их по полю.</p><small>Аполлодор, I, 9, 23 · Время захвата придумано для игры</small><div class='row'><button class='primary' onclick='resume()'>В путь</button></div>",
      true,
    );
  }
  return { prepare, tick, use, draw, guide };
})();
