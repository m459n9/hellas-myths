"use strict";
// Chapter XIII. The doors and combat patterns are a dramatization of the journey.
const knossos = (() => {
  const start = { x: -19, y: 7 },
    north = { x: -14.45, y: -5 },
    south = { x: -15.25, y: 6 };
  const doors = [
    [-12, -5],
    [-12, 6],
    [8, -3.8],
  ];
  const court = { left: 9.22, right: 19.14, top: -5.66, bottom: 4.7 };
  const here = () => g.biome === "maze";
  const say = (s) => {
    if (g.stageTitle !== s) goal(s);
  };
  // Inlay in the court floor, painted in world coordinates so both cameras see the same marks.
  function mosaic(q, w, h) {
    q.save();
    q.translate(w * 0.5, h * 0.5);
    q.scale(w / 55, h / 40);
    q.translate(14, -0.5);
    q.globalAlpha = 0.67;
    function ring(r, c, width) {
      q.strokeStyle = c;
      q.lineWidth = width;
      q.beginPath();
      q.arc(0, 0, r, 0, 2 * pi);
      q.stroke();
    }
    q.fillStyle = "#142033";
    q.beginPath();
    q.arc(0, 0, 4.9, 0, 2 * pi);
    q.fill();
    ring(5.04, "#b37741", 0.12);
    ring(4.8, "#edb250", 0.06);
    ring(4.38, "#357679", 0.64);
    ring(3.95, "#efb95a", 0.08);
    ring(3.75, "#945743", 0.07);
    for (let j = 0; j < 36; j++) {
      q.rotate(pi / 18);
      q.fillStyle = j % 3 ? "#ebb865" : "#f07d53";
      q.beginPath();
      q.moveTo(-0.32, -4.38);
      q.lineTo(0, -4.63);
      q.lineTo(0.32, -4.38);
      q.lineTo(0, -4.13);
      q.fill();
    }
    for (const s of [-1, 1]) {
      q.save();
      q.scale(s, 1);
      q.fillStyle = "#e7b05a";
      q.beginPath();
      q.moveTo(0.68, -0.94);
      q.bezierCurveTo(2.7, -0.65, 2.62, -1.55, 2.39, -2.62);
      q.bezierCurveTo(3.56, -1.3, 3.38, 0.06, 1.34, 0.02);
      q.closePath();
      q.fill();
      q.fillStyle = "#cd6741";
      q.beginPath();
      for (const [x, y] of [
        [0, -1.3],
        [1.26, -0.83],
        [1.63, 0.28],
        [0.78, 1.8],
        [0.74, 2.32],
        [0, 2.58],
      ])
        q.lineTo(x, y);
      q.fill();
      q.fillStyle = "#122037";
      q.beginPath();
      q.moveTo(0.32, 0.47);
      q.lineTo(1.28, 0.19);
      q.lineTo(0.76, 0.81);
      q.fill();
      q.fillRect(0.26, 1.77, 0.23, 0.23);
      q.restore();
    }
    ring(0.43, "#ffcd61", 0.12);
    q.globalAlpha = 0.8;
    q.translate(0, 2.52);
    ring(0.42, "#f1b852", 0.12);
    q.restore();
  }
  function build(put) {
    // Break the first spine in two places. The outer wall closes the old bypass.
    for (const [x, y, w, h] of [
      [-17, -6, 1, 10],
      [-12, -9.5, 1, 5.6],
      [-12, 0.5, 1, 7.6],
      [-12, 9.75, 1, 4.1],
      [-7, -4.5, 1, 14],
      [-2, 4, 1, 14],
      [3, -6, 1, 12],
      [8, 4.85, 1, 13.9],
      [8, -8.7, 1, 6.4],
      [-14.5, -7, 5, 1],
      [-5, 7, 5, 1],
      [14, -7, 12, 1],
      [14, 6, 12, 1],
      [20.5, -0.5, 1, 14],
    ]) {
      wall(x, y, w, h);
      const vertical = h > w,
        span = vertical ? h : w,
        n = Math.floor(span);
      for (let j = 0; j < n; j++) {
        const offset = j - (n - 1) * 0.5;
        put(
          "labCoping",
          x + (vertical ? 0 : offset),
          y + (vertical ? offset : 0),
          1,
          vertical ? pi / 2 : 0,
        );
      }
      for (const s of [-1, 1])
        put(
          "minoan",
          x + (vertical ? 0 : (s * w) / 2),
          y + (vertical ? (s * h) / 2 : 0),
          0.5,
        );
    }
    for (const [x, y] of [
      [-16.85, -1],
      [-9.5, 9.9],
      [-4.7, -9],
      [0.4, 8.6],
      [5.52, -10],
      [8, -6.6],
      [8, 5.9],
      [20, 5.9],
      [20, -6.6],
    ])
      put("brazier", x, y, 0.67);
    for (const [x, y] of [
      [14, -7.94],
      [-14.5, -8.18],
      [-4.6, 8.14],
      [14, 7.03],
    ])
      put("labHorns", x, y, 1.24);
    put("labPlate", south.x, south.y, 0.91);
    put("labPlate", north.x, north.y, 0.89, Math.PI / 2);
    put("labSpool", -19.85, 7, 1.32);
    g.grilles = doors.map(([x, y]) =>
      prop("labLattice", x, y, 1, pi / 2, 0, land),
    );
  }
  function prepare(old) {
    if (!here()) {
      g.thread = [];
      return;
    }
    g.grilles ??= old.grilles;
    const entered = g.kind !== "maze";
    if (g.kind === "maze") g.decor.push(pointAt(-19.25, 5.3, "ariadne", 2.36));
    const previous = old.knot;
    const legacy = !previous && entered;
    g.knot = previous || {
      tied: entered,
      upper: legacy,
      lower: legacy,
      dials: [3, 1, 2],
    };
    if (!g.thread.length && g.knot.tied) g.thread = [{ ...start }];
    if (!entered && p.x > -11 && !previous) {
      p.x = start.x;
      p.y = start.y;
    }
    if (g.kind === "bull") {
      p.x = clamp(p.x, 9.6, 18);
      p.y = clamp(p.y, -5, 4);
      g.foes[0].cool = 0.85;
    }
    if (g.kind === "return") {
      const a = g.actors[0];
      Object.assign(a, {
        id: "ariadne",
        label: "Ариадна",
        h: 2.38,
        x: -19.25,
        y: 6.1,
      });
      if (g.knot.body)
        g.decor.push({
          ...g.knot.body,
          id: "bull",
          h: 3.25,
          fallen: t - 2,
          face: -1,
        });
      g.trail = g.knot.trail || [];
      if (!g.trail.length) {
        let a = pos(9.2, -4.7);
        for (const b of [
          pos(18.8, -4.7),
          pos(18.8, 3.8),
          pos(10, 3.8),
          pos(p.x, p.y),
        ]) {
          const n = Math.ceil(dist(a, b) / 0.25);
          for (let i = 1; i <= n; i++)
            g.trail.push(
              pos(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n),
            );
          a = b;
        }
      }
      for (let i = 0; i < 13; i++) {
        const q = g.trail[Math.max(0, g.trail.length - 1 - (i + 1) * 4)];
        g.friends.push({ ...pointAt(q.x, q.y, "hero", 1.77 + 0.09 * (i % 3)) });
      }
    }
    if (g.kind === "maze") g.actors[0].h = 3.25;
    g.memory = null;
    g.saveAt = 4;
    animate(true);
  }
  function shut(i) {
    if (i === 2) return g.kind === "bull";
    return i === 0
      ? !g.knot.upper
      : !g.knot.lower && !(g.timer > 0 && g.rushed);
  }
  function pass(x, y) {
    if (g.kind === "bull")
      return x >= 8.95 && x <= 19.9 && y >= -6.04 && y <= 5.04;
    if (!g.knot?.tied && dist(start, { x, y }) > 2.04) return false;
    return !doors.some(
      ([cx, cy], i) =>
        shut(i) && Math.abs(x - cx) < 0.74 && Math.abs(y - cy) < 2.13,
    );
  }
  function animate(snap = false) {
    g.grilles.forEach((mesh, i) => {
      const level = shut(i) && !(i === 1 && g.timer > 0) ? 0 : -2.57;
      mesh.position.y +=
        (level - mesh.position.y) * (snap ? 1 : 1 - Math.exp(-dt * 18));
    });
  }
  function drawMap(q) {
    for (const [i, [x, y]] of doors.entries()) {
      q.fillStyle = shut(i) ? "#ff6262" : "#54f0cc";
      q.fillRect(x - 0.37, y - 1.72, 0.74, 3.44);
    }
    for (const [v, label] of [
      [north, "I"],
      [south, "II"],
    ]) {
      q.fillStyle = "#fff3bb";
      q.font = "bold 1.52px Georgia";
      q.textAlign = "center";
      q.fillText(label, v.x, v.y + 0.46);
    }
  }
  function help() {
    const text =
      g.kind === "maze"
        ? "У двери закрепите нить клавишей E. В первой стене два прохода. На севере (I) соберите узор колец, на юге (II) встаньте на плиту и по сигналу сделайте рывок вправо. Достаточно одного прохода. Карта открывается по Tab."
        : g.kind === "bull"
          ? "Красная полоса показывает весь путь разбега. Уходите в сторону, затем бейте кулаками у стены (J). Когда пол под ногами краснеет, выйдите за круг или проскочите удар рывком. На второй половине боя Минотавр разгоняется быстрее."
          : "Нить ведёт обратно к двери. Афиняне идут по вашим следам. Выйдите к Ариадне, дождитесь остальных и нажмите E.";
    back = "field";
    setState("info");
    panel(
      "Нить Ариадны",
      "Кносс　◆　Глава XIII",
      "<p>" +
        text +
        '</p><p>Дедал открыл Ариадне способ выйти из Лабиринта. В «Эпитоме» Тесей закрепляет нить у двери, убивает Минотавра кулаками и на обратном пути сматывает нить.</p><small>Аполлодор, «Эпитома», I, 8–9. Ворота, механизмы и приёмы боя придуманы для игры.</small><div class="row"><button class="primary" onclick="resume()">В путь</button></div>',
      true,
    );
  }
  function ringPanel() {
    back = "field";
    setState("info");
    panel(
      "Печать Дедала",
      "Северный проход　◆　I",
      `<div class="sealBody"><div id="seal"><b></b>${[0, 1, 2].map((j) => `<i style="--gap:${j * 46 + 12}px"></i>`).join("")}<em>◆</em></div><div><p>Проведите золотую линию от центра к метке наверху. Каждый поворот сдвигает два кольца на четверть круга.</p>
   ${["Внешнее и среднее", "Среднее и внутреннее", "Внешнее и внутреннее"].map((name, i) => `<button data-ring="${i}"><kbd>${i + 1}</kbd> ${name}　↻</button>`).join("")}<small id="matched"></small></div></div><div class="row"><button id="sealBack" onclick="resume()">Отойти　Esc</button></div>`,
      true,
    );
    const rings = [...document.querySelectorAll("#seal i")];
    function paint() {
      const aligned = g.knot.dials.filter((n) => n % 4 === 0).length;
      rings.forEach((el, i) => {
        el.style.transform = "rotate(" + g.knot.dials[i] * 90 + "deg)";
        el.classList.toggle("aligned", g.knot.dials[i] % 4 === 0);
      });
      $("matched").textContent = "Совпало　" + aligned + " / 3";
      if (aligned === 3) {
        g.knot.upper = true;
        fx("win");
        $("matched").textContent = "Путь открыт. Идите через северные ворота.";
        $("sealBack").textContent = "К воротам　E";
        document
          .querySelectorAll("[data-ring]")
          .forEach((b) => (b.disabled = true));
      }
    }
    document.querySelectorAll("[data-ring]").forEach(
      (b, i) =>
        (b.onclick = () => {
          if (g.knot.upper) return;
          g.knot.dials[i]++;
          g.knot.dials[(i + 1) % 3]++;
          fx("low");
          paint();
          posSave(true);
        }),
    );
    paint();
  }
  function key(code) {
    if (state !== "info" || !$("seal") || !here()) return false;
    if (/^Digit[123]$/.test(code))
      document
        .querySelector('[data-ring="' + (+code.at(-1) - 1) + '"]')
        .click();
    else if (["Enter", "KeyE", "Escape"].includes(code)) resume();
    else return false;
    return true;
  }
  function use() {
    if (g.kind === "maze") {
      if (!g.knot.tied) {
        g.knot.tied = true;
        g.thread = [pos(-19.85, 7), pos(p.x, p.y)];
        p.examined = t;
        fx("bell");
        posSave(true);
        return;
      }
      if (!g.knot.upper && dist(p, north) < 2.22) return ringPanel();
      if (!g.knot.lower && dist(p, south) < 1.25 && !(g.timer > 0)) {
        if (p.cd > 0) return tip("Подождите, пока восстановится рывок");
        g.rushed = false;
        g.timer = 0.86;
        fx("low");
        return;
      }
      tip(
        p.x < -12
          ? "Встаньте на бронзовую плиту. Посмотрите на карту · Tab"
          : "Идите к залу Минотавра · Tab",
      );
    } else if (g.kind === "return" && dist(p, g.actors[0]) < 2.5) {
      if (!g.arrived) return tip("Подождите, пока подойдут последние афиняне");
      g.thread = [];
      succeed();
    }
  }
  // Keep short samples at corners and unwind a loop when the hero doubles back.
  function yarn() {
    let a = g.thread;
    if (!a.length) return;
    if (g.kind === "maze") {
      if (dist(p, a.at(-1)) < 0.29) return;
      for (let i = a.length - 2; i >= 0; i--)
        if (dist(a[i], p) < 0.46) {
          a.length = i + 1;
          break;
        }
      a.push(pos(p.x, p.y));
    } else if (g.kind === "return") {
      for (let i = 0; i < a.length; i++)
        if (dist(a[i], p) < 1.02) {
          a.length = i + 1;
          break;
        }
    }
  }
  function escort() {
    const trail = g.trail;
    const d = dist(p, trail.at(-1));
    if (d > 0.22) {
      const from = trail.at(-1),
        count = Math.ceil(d / 0.3);
      for (let i = 1; i <= count; i++)
        trail.push(
          pos(
            from.x + ((p.x - from.x) * i) / count,
            from.y + ((p.y - from.y) * i) / count,
          ),
        );
      if (trail.length > 104) trail.splice(0, trail.length - 104);
    }
    const near = dist(p, g.actors[0]) < 2.5;
    if (near && !g.knot.arrived) g.gather = (g.gather || 0) + dt;
    if (g.gather > 2.77) g.knot.arrived = true;
    g.arrived = !!g.knot.arrived;
    // Trace actual footsteps. A follower never seeks the leader through a wall.
    let j = trail.length - 1;
    const gathered = g.arrived ? 13 : Math.floor((g.gather || 0) / 0.19);
    for (const [i, a] of g.friends.entries()) {
      const gap = i < gathered ? 0 : 1.09;
      let s = 0;
      while (j > 0 && s < gap) {
        s += dist(trail[j], trail[j - 1]);
        j--;
      }
      if (i < gathered) {
        const x = -19.48 + (i % 5) * 1.17,
          y = 10.84 - Math.floor(i / 5) * 1.13;
        const k = 1 - Math.exp(-dt * 7);
        a.x += (x - a.x) * k;
        a.y += (y - a.y) * k;
        a.rotation = pi - 0.35 + 0.13 * (i % 5);
      } else {
        a.x = trail[j].x;
        a.y = trail[j].y;
      }
    }
    g.knot.trail = trail;
    say(
      g.arrived && near
        ? "Все у выхода · E — позвать Ариадну"
        : near
          ? "Афиняне у выхода · " + gathered + " / 13"
          : "Сматывайте нить и ведите афинян к Ариадне",
    );
  }
  function walk() {
    animate();
    yarn();
    if (g.kind === "return") escort();
    if (g.kind === "maze") {
      const k = g.knot;
      if (g.timer > 0) {
        if (p.roll > 0) g.rushed = true;
        g.timer -= dt;
        if (p.x > -11.23 && g.rushed) {
          k.lower = true;
          g.timer = 0;
          fx("win");
          posSave(true);
        } else if (g.timer <= 0) {
          if (p.x > -12.76) p.x = -12.8;
          p.roll = 0;
          tip("Створки закрылись. С плиты нажмите E, затем D + пробел.");
        }
      }
      say(
        !k.tied
          ? "Привяжите нить к двери · E"
          : p.x > -11.23
            ? "Найдите зал Минотавра · Tab — план"
            : dist(p, north) < 2.22 && !k.upper
              ? "E · Повернуть кольца северных ворот"
              : g.timer > 0
                ? "Сейчас! Рывок под решётку · направление + пробел"
                : dist(p, south) < 1.25 && !k.lower
                  ? Math.abs(orbit) > 0.1
                    ? "E · Поднять решётку, затем рывок по стрелке"
                    : "E · Поднять решётку, затем D + пробел"
                  : k.upper
                    ? "Северный проход открыт · идите через решётку"
                    : k.lower
                      ? "Южный проход открыт"
                      : "Север · кольца　или　юг · рывок　◆　Tab",
      );
      if (
        k.tied &&
        (k.upper || k.lower) &&
        p.x > 10 &&
        p.y > -5.5 &&
        p.y < 5 &&
        dist(g.actors[0], p) < 5.3
      ) {
        g.thread.push(pos(p.x, p.y));
        posSave(true);
        succeed();
        return;
      }
    }
    if (g.kind !== "bull" && g.age >= g.saveAt && !(g.timer > 0)) {
      g.saveAt = g.age + 4;
      posSave(true);
    }
  }
  function windup(a) {
    const target = dir(a, p);
    if (!target.x && !target.y) target.x = a.x > 14 ? -1 : 1;
    const limit = (u, d, lo, hi) =>
      d === 0 ? Infinity : ((d > 0 ? hi : lo) - u) / d;
    const run = Math.min(
      limit(a.x, target.x, court.left, court.right),
      limit(a.y, target.y, court.top, court.bottom),
    );
    a.aim = pos(a.x + run * target.x, a.y + run * target.y);
    a.wind = a.hp > 5 ? 0.96 : 0.68;
    a.duration = a.wind;
    a.rotation = Math.atan2(target.x, target.y);
    say("Уйдите с красной полосы · направление + пробел");
  }
  function fight(a) {
    a.hit = Math.max(0, (a.hit || 0) - dt);
    if (a.stun > 0) {
      a.stun = Math.max(0, a.stun - dt);
      if (!a.stun) {
        a.slam = 0.85;
        say("Минотавр поднимается! Выйдите из круга");
      }
    } else if (a.slam > 0) {
      a.slam = Math.max(0, a.slam - dt);
      if (!a.slam) {
        if (dist(a, p) < 4.1) hurt();
        fx("hit");
        explode(a, "#e6a468", 22);
        a.cool = 0.85;
        a.pounded = t;
        delete a.rotation;
      }
    } else if (a.charge > 0) {
      const d = dist(a, a.aim),
        v = Math.min(d, dt * (a.hp > 5 ? 13.8 : 17.2));
      const delta = dir(a, a.aim, v);
      a.x += delta.x;
      a.y += delta.y;
      if (dist(a, p) < 1.62) hurt();
      if (v === d) {
        a.charge = 0;
        a.stun = a.hp > 5 ? 2.17 : 1.81;
        a.impact = t;
        fx("break");
        explode(a, "#ffc36e", 26);
        say("Оглушён · подойдите и бейте кулаками · J");
      }
    } else if (a.wind > 0) {
      a.wind = Math.max(0, a.wind - dt);
      if (!a.wind) {
        a.charge = 1;
        fx("dash");
      }
    } else {
      a.cool -= dt;
      say(
        a.hp > 5
          ? "Заманите Минотавра к стене"
          : "Разбег стал быстрее · следите за рогами",
      );
      if (a.cool <= 0) windup(a);
      else {
        // Step away from the wall before lining up the next charge.
        const v = dir(a, { x: 14, y: -0.5 }, dt * 2.45);
        if (dist(a, { x: 14, y: -0.5 }) > 0.24) {
          a.x += v.x;
          a.y += v.y;
        }
      }
    }
  }
  function banner(v, label) {
    const s = screen(v.x, v.y, dist(v, p) < 2.1 ? 4.25 : 2.05);
    if (s.x > 95 && s.x < 1345 && s.y > 106 && s.y < 700)
      badge(
        label,
        clamp(s.x, 176, 1264),
        clamp(s.y, 185, 613),
        dist(v, p) < 2.2,
      );
  }
  function draw() {
    if (g.kind === "maze" && !g.knot.tied)
      circleAt(start, 1.14, "#ebb43332", "#ffd876");
    if (g.kind === "maze" && g.knot.tied && p.x < -10) {
      if (!g.knot.upper) banner(north, "I　Кольца · E");
      if (g.timer > 0) {
        const v = screen(south.x, south.y, 3.4);
        box(v.x - 83, v.y - 8, 166, 16, 7, "#1c1128", gold);
        box(v.x - 80, v.y - 5, (160 * g.timer) / 0.86, 10, 5, "#95f4cc");
      } else if (!g.knot.lower) banner(south, "II　Рывок · E");
    }
    if (g.kind === "return" && !g.arrived && g.thread.length) {
      const last = g.thread.at(-1),
        v = screen(last.x, last.y, 0.2);
      glint(v.x, v.y, 14, "#ffe79a");
    }
    const a = g.foes[0];
    if (!a) return;
    if (a.slam > 0) {
      const zone = (r) =>
        Array.from({ length: 65 }, (_, j) =>
          screen(
            a.x + r * Math.cos((j * pi) / 32),
            a.y + r * Math.sin((j * pi) / 32),
            0.11,
          ),
        );
      path(zone(4.1), "#ff965d", 3, "#dc204557");
      path(zone(4.1 * (1 - a.slam / 0.85)), "#ffd28a", 3, "#ff543577");
    }
    if (a.wind > 0 || a.charge > 0) {
      const n = dir(a, a.aim, 1.62);
      const edge = (u, s) => screen(u.x + s * n.y, u.y - s * n.x, 0.11);
      const corners = [
        edge(a, -1),
        edge(a, 1),
        edge(a.aim, 1),
        edge(a.aim, -1),
      ];
      path([...corners, corners[0]], "#ff916e", 3, "#d40e385e");
      const q = 1 - a.wind / a.duration;
      path(
        [
          screen(a.x, a.y, 0.1),
          screen(a.x + (a.aim.x - a.x) * q, a.y + (a.aim.y - a.y) * q, 0.1),
        ],
        "#ffb178",
        6,
      );
    }
  }
  return {
    mosaic,
    build,
    prepare,
    pass,
    drawMap,
    use,
    walk,
    help,
    key,
    fight,
    draw,
  };
})();
