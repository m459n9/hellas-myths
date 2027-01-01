"use strict";
// The footstep signals are a game convention. Keep the return in Virgil
// distinct from Diodorus' brief account of Persephone granting permission.
const eurydice = (() => {
  const id = "riverEcho";
  function removePanel() {
    $(id)?.remove();
  }
  function prepare(saved) {
    removePanel();
    if (g.kind !== "follow") return;
    g.echo = {
      pass: saved?.pass || 0,
      anchor: saved?.anchor || pos(p.x, p.y),
      mode: "walk",
    };
    g.stageTitle = "Идите к свету. В тумане слушайте шаги";
  }
  function snapshot() {
    const a = g.echo;
    if (a) return { pass: a.pass, anchor: a.anchor };
  }
  function panelWith(s) {
    removePanel();
    const node = document.createElement("div");
    node.id = id;
    node.innerHTML = s;
    $("hud").append(node);
    p.running = held = false;
    p.roll = 0;
    keys.clear();
  }
  function listen() {
    const a = g.echo;
    Object.assign(a, {
      mode: "listen",
      clock: 0,
      cycle: -1,
      signal: 0,
      errors: 0,
    });
    // Silence, a single fall of stone, then the first distinct pair.
    a.pattern = a.pass ? [false, true, false, true] : [false, false, true];
    panelWith(`<div><b id="footsteps">Тишина</b><span id="echoHint">Один удар обманчив. Ждите второго.</span></div>
    <button id="callBack"><kbd>E</kbd> Ответить</button>`);
    $("callBack").onclick = answer;
    goal(
      a.pass
        ? "Ответьте на две пары шагов подряд"
        : "Ответьте, когда услышите два шага",
    );
    a.goal = a.pass ? 2 : 1;
    a.heard = 0;
  }
  function pulse() {
    const a = g.echo;
    a.clock += dt;
    const bar = save.easy ? 2.4 : save.hard ? 1.46 : 1.86;
    const n = Math.floor(a.clock / bar);
    if (n !== a.cycle) {
      a.cycle = n;
      a.signal = 0;
      a.replied = false;
      $("footsteps").textContent = "Тишина";
    }
    const u = a.clock % bar;
    if (!a.signal && u > 0.16) {
      a.signal = 1;
      fx("low");
      $("footsteps").textContent = "◆　·";
      $("echoHint").textContent = a.heard
        ? "Ещё одна пара"
        : "Камень или шаги?";
      explode(g.friends[0], "#b2cbdb", 4);
    } else if (a.signal === 1 && u > 0.54 && a.pattern[n % a.pattern.length]) {
      a.signal = 2;
      fx("bell");
      $("footsteps").textContent = "◆　◆";
      $("echoHint").textContent = "Два шага. Сейчас!";
      explode(g.friends[0], "#a0ffef", 10);
    }
  }
  function answer() {
    const a = g.echo;
    if (!active() || a?.mode !== "listen" || a.replied) return;
    a.replied = true;
    if (a.signal !== 2) {
      a.errors++;
      a.heard = 0;
      fx("low");
      $("footsteps").textContent = "Эхо";
      $("echoHint").textContent = "Рано. Нужны два ромба одновременно.";
      a.signal = -1;
      if (a.errors >= 2) a.pattern = [true, false, true];
      return;
    }
    castGesture(p, g.actors[0]);
    explode(p, gold);
    if (++a.heard < a.goal) {
      $("footsteps").textContent = "✓　·";
      $("echoHint").textContent = "Первый ответ принят";
      return;
    }
    a.pass++;
    a.mode = "walk";
    a.anchor = pos(p.x, p.y);
    removePanel();
    goal(
      a.pass === 1
        ? "Шаги снова слышны. Идите к свету"
        : "Доведите Эвридику до границы света",
    );
    checkpoint();
  }
  function walk(v) {
    const a = g.echo;
    if (v.x < -0.14) {
      const f = g.friends[0];
      Object.assign(p, a.anchor);
      p.roll = 0;
      f.x = p.x - 2;
      f.y = p.y;
      keys.clear();
      tip("Рано! Ведите Эвридику вправо, к свету.");
    } else if (a.pass < 2 && p.x >= [-10, 3][a.pass]) listen();
  }
  function gate() {
    const a = g.echo;
    if (!a || a.chosen || standaloneScene) return false;
    // The gate pillars are wider than the interaction radius. Reframe
    // after the maze, with the two silhouettes on the approach side.
    const exit = g.actors[0];
    Object.assign(p, pos(exit.x - 2.9, exit.y + .95), { face: 1 });
    Object.assign(g.friends[0], pos(p.x - 2.65, p.y + .32));
    a.mode = "decision";
    panelWith(
      '<button id="glance"><kbd>E</kbd> Оглянуться</button><button id="trust"><kbd>J</kbd> Дождаться её на свету</button>',
    );
    $("glance").onclick = () => choose(false);
    $("trust").onclick = () => choose(true);
    goal("За спиной тихо. Ещё шаг до солнца.");
    return true;
  }
  function choose(wait) {
    const a = g.echo;
    if (!active() || a?.mode !== "decision") return;
    removePanel();
    a.chosen = true;
    if (!wait) {
      a.mode = "walk";
      return succeed();
    }
    a.mode = "light";
    a.clock = 0;
    a.old = pos(g.friends[0].x, g.friends[0].y);
    goal("Другой рассказ · Орфей ждёт");
  }
  function freeze() {
    const a = g.echo;
    if (!a || a.mode === "walk") return false;
    if (a.mode === "listen") pulse();
    else if (a.mode === "light") {
      const f = g.friends[0];
      a.clock += dt;
      const u = clamp(a.clock / 1.7, 0, 1),
        q = u * u * (3 - 2 * u);
      f.x = a.old.x + (p.x + 2.21 - a.old.x) * q;
      f.y = a.old.y + (p.y + 1.58 - a.old.y) * q + 1.05 * Math.sin(Math.PI*q);
      if (u === 1) {
        a.mode = "vision";
        castGesture(f, p);
        castGesture(p, f);
        explode(f, gold, 21);
        tell(
          "n Диодор рассказывает, что песня Орфея тронула Персефону. Она разрешила ему вывести жену из Аида. Об оглядке у него нет ни слова.|n Встречу на свету мы вообразили. Вернёмся к порогу, у которого Вергилий прерывает их путь.",
          () => {
            Object.assign(f, a.old);
            a.mode = "walk";
            setState("field");
            succeed();
          },
        );
      }
    }
    return true;
  }
  function key(e) {
    if (!active() || !g.echo || g.echo.mode === "walk") return false;
    if (["Escape", "KeyQ", "KeyM", "Tab", "KeyV"].includes(e.code))
      return false;
    e.preventDefault();
    if (e.repeat) return true;
    if (e.code === "KeyE" || e.code === "Enter")
      $(g.echo.mode === "listen" ? "callBack" : "glance")?.click();
    if (e.code === "KeyJ") $("trust")?.click();
    return true;
  }
  function paint() {
    if (!active() || !g.echo) return;
    const a = g.echo;
    if (a.mode === "listen") {
      const f = g.friends[0];
      if (a.signal > 0) circleAt(f, 1.3, "#7dd8e823", "#97e3eed7");
      if (a.signal === 2) circleAt(f, 1.7, "#f5c46633", "#ffe99c");
    } else if (a.mode === "light" || a.mode === "decision") {
      const f = g.friends[0];
      const z = screen(f.x, f.y, 1.4);
      halo(z.x, z.y, a.mode === "light" ? 200 : 80, "#fff5be96");
    }
  }
  return { prepare, snapshot, gate, freeze, walk, key, paint };
})();
