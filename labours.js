"use strict";
// Apollodorus, Library 2.5.1–2. Timings and combat cues belong to the game.
const labours = (() => {
  const heldE = () => keys.has("KeyE") || keys.has("Enter");
  const near = (a, d = 2.75) => dist(p, a) <= d;
  function walk(a, b, speed) {
    const d = dist(a, b),
      v = dir(a, b, Math.min(speed * dt, d));
    a.x += v.x;
    a.y += v.y;
    return d <= speed * dt;
  }
  function put(x, y, id, h, scale = 1) {
    const a = { ...pointAt(x, y, id, h), scale };
    g.decor.push(a);
    return a;
  }
  function prepare() {
    if (!["beast", "hydra"].includes(g.kind)) return;
    g.memory = null;
    g.decor = [];
    g.friends = [];
    // A save stores the encounter, not transient attacks or the cave interior.
    [p.x, p.y] = step.start;
    if (g.kind === "beast") {
      put(0, -7.75, "nemeaRidge", 5);
      const stone = put(0, -5.1, "labBlock", 3);
      for (const sign of [-1, 1]) {
        put(sign * 11, -3, "olive", 4, 1.28);
        for (let i = 0; i < 6; i++)
          put(sign * (8.4 + i * 0.65), -4 + Math.sin(i) * 1.2, "grass", 1, 0.7);
      }
      g.lab = { phase: "hunt", stone, grip: 0, lion: g.foes[0] };
    } else {
      const crown = g.foes[0],
        helper = pointAt(-6.4, 5, "iolas", 2.42);
      g.friends.push(helper);
      put(0, -5, "lernaBack", 3);
      Object.assign(crown, {
        neck: true,
        immortal: true,
        h: 5.45,
        lift: 1.04,
        cool: 1.3,
      });
      const roots = [];
      for (const sign of [-1, 1])
        for (const [x, y] of [
          [8, -3],
          [7, 0],
          [5, 2],
          [2, 3.1],
        ]) {
          const a = {
            ...pointAt(x * sign, y, "snake", 3.62),
            neck: true,
            cool: 1 + roots.length * 0.18,
            hp: 1,
            max: 1,
          };
          roots.push(a);
          g.foes.push(a);
        }
      g.lab = {
        phase: "heads",
        roots,
        helper,
        crown,
        count: 0,
        stone: put(4, -6.7, "labBlock", 3),
      };
      for (const sign of [-1, 1]) {
        put(11 * sign, -7, "deadwood", 4);
        for (let i = 0; i < 9; i++)
          put((9.6 + Math.cos(i * 1.6)) * sign, -4 + i * 0.6, "herbs", 1, 0.45);
      }
    }
  }
  function pass(x, y) {
    if (g.kind === "hydra") {
      const l = g.lab;
      return (
        Math.abs(x) < 13.6 &&
        y > -8.4 &&
        y < 9.5 &&
        dist({ x, y }, l.crown) > 2.11 &&
        dist({ x, y }, l.stone) > 1.6
      );
    }
    if (g.biome === "den") return Math.abs(x) < 9.3 && Math.abs(y) < 6.35;
    return (
      Math.abs(x) < 11.5 &&
      y > -5.55 &&
      y < 9.8 &&
      dist({ x, y }, g.lab.stone) > 1.68
    );
  }
  function enterDen(l) {
    terrain("den");
    $("tip").className = "";
    g.decor = [];
    for (let i = 0; i < 34; i++) {
      const u = (i * pi) / 17,
        x = 11.8 * Math.cos(u),
        y = 8.5 * Math.sin(u);
      put(x, y, "rock", 2, y > 3 ? 1.05 : 2.55 + 0.47 * Math.cos(5 * u)).angle =
        u;
      if (y < 0) put(x * 1.13, y * 1.25, "rock", 4, 3.63).angle = -u;
    }
    for (const s of [-1, 1]) put(8.6 * s, -6.42, "brazier", 2, 1.2);
    g.foes = [l.lion];
    l.phase = "den";
    l.pushing = false;
    l.embrace = null;
    Object.assign(l.lion, { x: 0, y: -2.6, lift: 0, cool: 1.2 });
    p.x = l.exit.x;
    p.y = 3.5;
    p.roll = 0;
    cameraCenter(p.x, p.y, true);
    $("world").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 620 });
    $("place").textContent = "Логово Немейского льва";
    goal("Уйдите с линии прыжка · Пробел. Затем зажмите E у льва");
  }
  function lionTick(l) {
    const a = l.lion;
    a.hit = Math.max(0, (a.hit || 0) - dt);
    if (l.phase === "hunt") {
      if (dist(a, p) > 2.1) walk(a, p, 1.85);
      else if ((a.cool -= dt) <= 0) {
        hurt();
        a.cool = 1.64;
      }
    } else if (l.phase === "flee") {
      if (walk(a, { x: -5, y: -6.5 }, 6.5)) {
        g.foes = [];
        l.phase = "block";
        goal("У валуна зажмите E и сдвиньте его к любому выходу · A или D");
      }
    } else if (l.phase === "block") {
      l.pushing = heldE() && near(l.stone, 3.1) && !p.roll;
      l.embrace = l.pushing ? l.stone : null;
      if (!l.pushing) return;
      const sign =
        Number(keys.has("KeyD") || keys.has("ArrowRight")) -
        Number(keys.has("KeyA") || keys.has("ArrowLeft"));
      const x = clamp(l.stone.x + sign * dt * 3.5, -5, 5);
      p.x += x - l.stone.x;
      l.stone.x = x;
      if (sign) {
        p.running = true;
        p.stride += dt * 9;
        l.stone.angle = 0.04 * Math.sin(t * 18);
      }
      if (Math.abs(x) === 5) {
        l.phase = "enter";
        l.exit = pointAt(-x, -5, "door", 2.4);
        l.pushing = false;
        l.embrace = null;
        explode(l.stone, "#ffcd88", 18);
        fx("hit");
        goal("Один выход закрыт. Войдите через второй · E");
      }
    } else if (l.phase === "den") {
      if (a.stun > 0) {
        if (heldE() && !p.roll && near(a, 2.85)) {
          l.grip += dt;
          l.embrace = a;
          walk(p, a, Math.max(0, dist(p, a) - 1.3) * 7);
          if (l.grip >= 1.12) {
            defeat(a);
            g.foes = [];
            l.phase = "done";
            l.grip = 0;
            l.embrace = null;
            succeed();
          }
        } else {
          l.grip = 0;
          l.embrace = null;
          a.stun -= dt;
          if (a.stun <= 0) a.cool = 0.9;
        }
      } else if (a.charge > 0) {
        a.charge = Math.max(0, a.charge - dt);
        const q = 1 - a.charge / 0.48;
        a.lift = 1.51 * Math.sin(pi * q);
        a.x = l.start.x + (a.aim.x - l.start.x) * q;
        a.y = l.start.y + (a.aim.y - l.start.y) * q;
        if (!a.charge) {
          if (near(a, 2.45) && !p.guard) {
            hurt();
            a.cool = 1.33;
          } else a.stun = 2.95;
        }
      } else if (a.wind > 0) {
        if ((a.wind -= dt) <= 0) {
          a.charge = 0.48;
          l.start = pos(a.x, a.y);
          fx("swipe");
        }
      } else if ((a.cool -= dt) <= 0) {
        a.aim = pos(p.x, p.y);
        a.wind = 1.06;
      } else if (!near(a, 3.2)) walk(a, p, 2.2);
    }
  }
  function use() {
    const l = g.lab;
    if (l.phase === "enter" && near(l.exit)) return enterDen(l);
    if (l.phase === "heads" && l.wound && !l.called) {
      l.called = true;
      castGesture(p, l.helper);
      return;
    }
    if (l.phase === "bury" && near(l.stone)) {
      l.phase = "drop";
      l.fall = 0;
      castGesture(p, l.stone);
      return;
    }
    if (l.phase === "arrows" && near(l.quiver)) {
      castGesture(p, l.quiver);
      l.phase = "dip";
      l.dip = 0;
      return;
    }
    if (l.phase === "enter") tip("Подойдите к свободному входу");
  }
  function hit() {
    const l = g.lab;
    if (l.phase === "hunt" && near(l.lion, 3.12)) {
      l.lion.hit = 0.18;
      l.phase = "flee";
      fx("hit");
      explode(l.lion, "#ffd474", 12);
      goal("Шкура цела! Лев укрылся в пещере с двумя выходами.");
      return;
    }
    if (l.phase === "den" && !l.grip && near(l.lion))
      return tip("Шкуру не пробить. Дождитесь промаха и удерживайте E.");
    if (l.crab && !l.crab.dead && near(l.crab, 2.52)) {
      l.crab.dead = true;
      defeat(l.crab);
      explode(l.crab);
      fx("hit");
      return;
    }
    if (l.phase === "heart" && near(l.crown, 3.25)) {
      l.phase = "bury";
      l.crown.cut = true;
      l.crown.wind = 0;
      fx("hit");
      explode(l.crown);
      l.head = put(0.2, -4.64, "snake", 3.15);
      Object.assign(l.head, {
        neck: true,
        immortal: true,
        lift: 1.04,
        fallen: t,
      });
      goal("Бессмертная голова всё ещё жива. Сдвиньте камень · E");
      return;
    }
    if (l.phase !== "heads" || l.wound) return;
    const a = l.roots
      .filter((a) => !a.sealed && near(a, 3.14))
      .sort((a, b) => dist(p, a) - dist(p, b))[0];
    if (!a) {
      if (near(l.crown, 3.25))
        tip("Средняя голова бессмертна. Сначала остановите рост боковых.");
      return;
    }
    fx("hit");
    explode(a, "#fbca7a", 9);
    a.wind = 0;
    a.bite = 0;
    a.hit = 0.18;
    if (a.twin) {
      g.foes.splice(g.foes.indexOf(a.twin), 1);
      a.twin = null;
      a.h = 3.62;
      return;
    }
    a.cut = true;
    a.time = 4.6;
    l.wound = a;
    l.called = false;
    l.burn = 0;
    goal("Позовите Иолая · E. Без огня вырастут две головы");
  }
  function wound(l) {
    const a = l.wound,
      b = l.helper;
    if (!a) {
      if (dist(b, p) > 2.25) walk(b, p, 6.25);
      return;
    }
    const target = { x: a.x + Math.sign(a.x) * 1.21, y: a.y + 0.75 };
    if (l.called && walk(b, target, 7.9)) {
      if (!l.burn) {
        castGesture(b, a);
        l.flame = put(a.x, a.y, "flame", 1.2);
        fx("hit");
      }
      l.burn += dt;
      if (l.burn < 0.72) return;
      l.flame.h = 0.52;
      a.sealed = true;
      l.count++;
      l.wound = null;
      explode(a, "#ffac4a");
      if (l.count === 3) {
        l.crab = put(p.x > 0 ? 10 : -10, 7, "lernaCrab", 1.2);
        tip("Рак спешит на помощь гидре. Ударьте его у своих ног · J");
      }
      if (l.count === 8) {
        l.phase = "heart";
        goal("Осталась средняя голова. Срубите её · J");
      } else
        goal("Прижжено " + l.count + " из 8  ·  Ударьте следующую голову · J");
    } else if ((a.time -= dt) <= 0) {
      a.cut = false;
      a.h = 3.25;
      a.cool = 0.65;
      a.twin = {
        ...pointAt(a.x + Math.sign(a.x) * 1.08, a.y - 0.5, "snake", 3.15),
        neck: true,
        hp: 1,
        max: 1,
      };
      g.foes.push(a.twin);
      l.wound = null;
      explode(a, "#7df098");
      goal("Из раны выросли две головы. Два удара · J, затем Иолай · E");
    } else if (l.called && !g.stageTitle.startsWith("Иолай"))
      goal("Иолай несёт огонь. Уклоняйтесь от укусов · Пробел");
  }
  function hydraTick(l) {
    if (l.phase === "drop") {
      l.fall = Math.min(1, l.fall + dt);
      const q = l.fall;
      Object.assign(l.stone, {
        x: 4 * (1 - q),
        y: -6.7 + 2 * q,
        lift: 3.4 * Math.sin(pi * q) + 0.88 * q,
        angle: pi * q,
      });
      if (q >= 1) {
        g.decor.splice(g.decor.indexOf(l.head), 1);
        fx("hit");
        explode(l.stone);
        l.phase = "arrows";
        l.quiver = put(0, -1.78, "lernaQuiver", 2);
        goal("Окуните наконечники стрел в желчь гидры · E");
      }
      return;
    }
    if (l.phase === "dip") {
      l.dip += dt;
      l.quiver.lift = -0.85 * Math.sin(pi * Math.min(1, l.dip));
      if (l.dip >= 1) {
        l.phase = "done";
        explode(l.quiver, "#a5ef62");
        succeed();
      }
      return;
    }
    if (l.phase === "heads") wound(l);
    if (l.crab && !l.crab.dead) {
      const a = l.crab;
      a.angle = Math.atan2(p.x - a.x, p.y - a.y);
      a.lift = 0.08 * Math.abs(Math.sin(t * 13));
      if (!near(a, 1.14)) walk(a, p, 3.25);
      else hurt();
    }
    for (const a of [l.crown, ...l.roots]) {
      a.hit = Math.max(0, (a.hit || 0) - dt);
      if (a.cut) continue;
      a.bite = Math.max(0, (a.bite || 0) - dt);
      if (a.wind > 0) {
        if ((a.wind -= dt) <= 0) {
          a.bite = 0.37;
          if (near(a.aim, 1.67)) hurt();
          a.cool = 2.8;
          explode(a.aim, "#a1d445", 5);
        }
      } else if (
        (a.cool -= dt) <= 0 &&
        near(a, 4.45) &&
        !l.roots.some((b) => b.wind > 0) &&
        !(l.crown.wind > 0)
      ) {
        a.wind = 0.97;
        a.aim = pos(p.x, p.y);
      }
    }
  }
  function tick() {
    if (g.kind === "beast") lionTick(g.lab);
    else hydraTick(g.lab);
  }
  function draw() {
    const l = g.lab;
    const mark = (a, label) => {
      const v = screen(a.x, a.y, a.h + (a.lift || 0) + 0.44);
      if (v.x > 116 && v.x < W - 116 && v.y > 115 && v.y < 630)
        badge(label, v.x, v.y, true);
      else indicator({ ...a, hp: 0, label, heard: true }, false);
    };
    for (const a of g.foes)
      if (a.wind > 0 || a.charge > 0) {
        trace([a, a.aim], "#ed424d99", 12);
        circleAt(a.aim, a.neck ? 1.67 : 2.45, "#f11a3b55", "#ff9e8c");
      }
    if (l.phase === "hunt" && near(l.lion, 3.12)) mark(l.lion, "J  ·  Палица");
    if (l.phase === "block") mark(l.stone, "A  ‹   E   ›  D");
    if (l.phase === "enter") mark(l.exit, "E  ·  Войти");
    if (l.phase === "den") {
      if (l.lion.stun > 0) {
        mark(l.lion, l.grip ? "Держите крепче" : "Зажмите E  ·  Захват");
        const at = screen(l.lion.x, l.lion.y, 0.35);
        box(at.x - 68, at.y, 136, 13, 5, dark, gold);
        box(
          at.x - 65,
          at.y + 3,
          130 * (l.grip ? l.grip / 1.12 : l.lion.stun / 2.95),
          7,
          3,
          l.grip ? gold : "#69ddca",
        );
      } else if (l.lion.wind > 0) mark(l.lion, "Прыжок!");
    }
    if (l.phase === "heads") {
      const a = l.wound;
      if (a) {
        circleAt(a, 0.98, "#fb964444", gold);
        mark(
          { ...a, h: 1.5 },
          l.burn
            ? "Иолай · Огонь!"
            : (l.called ? "Иолай бежит" : "E  ·  Иолай") +
                "  ·  " +
                Math.ceil(a.time) +
                " с",
        );
      } else {
        const closest = l.roots
          .filter((o) => !o.sealed)
          .sort((a, b) => dist(p, a) - dist(p, b))[0];
        if (closest) {
          circleAt(closest, 1, "#f8d17422", gold);
          mark(
            closest,
            closest.twin ? "J × 2  ·  Новые головы" : "J  ·  Гидра",
          );
        }
      }
      if (l.crab && !l.crab.dead) mark(l.crab, "J · Рак");
    }
    if (l.phase === "heart") mark(l.crown, "J  ·  Бессмертная");
    if (l.phase === "bury") mark(l.stone, "E  ·  Сдвинуть");
    if (l.phase === "arrows") mark(l.quiver, "E  ·  Стрелы");
  }
  function help() {
    back = "field";
    setState("info");
    panel(
      g.kind === "beast" ? "Два выхода" : "Девять голов",
      "Геракл · Аполлодор, «Мифологическая библиотека», II, 5, 1–2",
      "<p>" +
        g.stageTitle +
        "</p><p>" +
        (g.kind === "beast"
          ? "Палица загонит льва в пещеру. Встаньте перед валуном и держите E вместе с A или D, пока камень не закроет один выход. Войдите через другой. Когда лев прыгнет, сделайте рывок в сторону пробелом. Пока зверь приходит в себя, подойдите вплотную и удерживайте E."
          : "Подойдите к ближайшей шее. Ударьте палицей (J) и сразу позовите Иолая (E). Ему нужно время, чтобы добежать с факелом. Если он опоздает, придётся сбить обе новые головы. Красный круг предупреждает об укусе. Рака у ног можно раздавить ударом. Последнюю голову придётся похоронить под камнем.") +
        '</p><div class="row"><button class="primary" onclick="resume()">В бой</button></div>',
      true,
    );
  }
  function markers() {
    const l = g.lab;
    const target = {
      block: l.stone,
      enter: l.exit,
      heads: l.helper,
      bury: l.stone,
      arrows: l.quiver,
    }[l.phase];
    const points = g.foes.filter((a) => !a.cut);
    if (l.crab && !l.crab.dead) points.push({ ...l.crab, hp: 1 });
    if (target) points.push(target);
    return [...points, p];
  }
  return { prepare, pass, tick, hit, use, draw, help, markers };
})();
