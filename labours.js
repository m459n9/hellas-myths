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
    if (
      !["beast", "hydra", "boar", "cretanBull", "mares", "hippolyta"].includes(
        g.kind,
      )
    )
      return;
    g.memory = null;
    g.decor = [];
    g.friends = [];
    // A save stores the encounter, not transient attacks or the cave interior.
    [p.x, p.y] = step.start;
    if (g.kind === "boar") {
      const boar = {
        ...pointAt(6, -1.5, "snowTusker", 2.65),
        hp: 2,
        max: 2,
        cool: 1.1,
        wind: 0,
        charge: 0,
        stun: 0,
        scale: 1.38,
        lift: 0,
        label: "Эриманфский вепрь",
      };
      g.foes = [boar];
      const drift = { x: -4.5, y: -3.2, r: 3.15 };
      for (const [sx, sy, sc] of [
        [-4.5, -3.2, 1.55],
        [-6.4, -3.6, 1.18],
        [-2.7, -3.9, 1.1],
      ])
        put(sx, sy, "snowBank", 0.9, sc);
      for (const [px, py] of [
        [-11, -7],
        [10, -7],
        [12, 4],
        [-12, 5],
      ])
        put(px, py, "pine", 4.2, 1.15);
      g.lab = { phase: "lure", boar, drift, bind: 0, grip: 0 };
      return;
    }
    if (g.kind === "cretanBull") {
      const bull = {
        ...pointAt(6, 0, "whiteBull", 2.9),
        hp: 2,
        max: 2,
        cool: 1.0,
        wind: 0,
        charge: 0,
        stun: 0,
        scale: 1.25,
        label: "Критский бык",
      };
      g.foes = [bull];
      for (const [px, py] of [
        [-9.5, -6.2],
        [0, -6.8],
        [9.5, -6.2],
        [-9.5, 6.2],
        [9.5, 6.2],
      ])
        put(px, py, "minoan", 4.2, 1.0);
      put(-12.5, -2.5, "olive", 3.5, 1.1);
      put(12.5, 2.5, "olive", 3.5, 1.1);
      g.lab = { phase: "taunt", bull, rounds: 0, bind: 0, grip: 0 };
      return;
    }
    if (g.kind === "mares") {
      const king = {
        ...pointAt(-2.5, 0, "diomedesThrace", 2.5),
        hp: 2,
        max: 2,
        cool: 1.1,
        wind: 0,
        charge: 0,
        stun: 0,
        label: "Диомед",
      };
      const youth = put(10.5, 2.8, "abderus", 2.4);
      king.hp = king.max = 4;
      const dike = put(-7.5, -4.6, "dike", 2.1, 1.25);
      const ship = put(12.5, 4.8, "oracleBoat", 3.6, 0.85);
      const mares = [
        pointAt(-10.5, 2.8, "wildMare", 2.2),
        pointAt(-6.2, 5.4, "wildMare", 2.2),
        pointAt(-11.2, -2.2, "wildMare", 2.2),
      ];
      mares.forEach((m, i) => {
        m.calmed = false;
        m.tamed = false;
        m.angle = 1.2 + i * 0.4;
        g.decor.push(m);
      });
      g.lab = {
        phase: "dike",
        king,
        youth,
        dike,
        ship,
        mares,
        flooded: false,
        lead: 0,
      };
      return;
    }
    if (g.kind === "hippolyta") {
      const queen = pointAt(4.2, -0.6, "hippolyta", 2.45);
      queen.label = "Ипполита";
      g.decor.push(queen);
      const belt = put(5.5, 0.0, "aresBelt", 1.85, 1.1);
      const ship = put(-10.5, 4.2, "ship", 3.5, 0.78);
      for (const [bx, by] of [
        [2.2, -5.8],
        [8.5, -5.2],
      ])
        put(bx, by, "thebanBanner", 3.5, 1.0);
      g.lab = { phase: "parley", queen, belt, ship, guards: [] };
      return;
    }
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
    if (["boar", "cretanBull", "mares", "hippolyta"].includes(g.kind))
      return (
        Math.abs(x) < 14.5 &&
        y > -8.8 &&
        y < 8.8 &&
        !g.decor.some(
          (a) =>
            ["pine", "minoan", "olive"].includes(a.id) &&
            Math.hypot(a.x - x, a.y - y) < 0.84,
        )
      );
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
    if (g.kind === "boar" && l.phase === "bind" && near(l.boar, 2.95)) {
      castGesture(p, l.boar);
      return;
    }
    if (g.kind === "cretanBull" && l.bull.stun > 0 && near(l.bull, 3.15)) {
      castGesture(p, l.bull);
      return;
    }
    if (g.kind === "mares") {
      if (l.phase === "dike" && near(l.dike, 3.15)) {
        l.flooded = true;
        l.phase = "calm";
        fx("win");
        explode(l.dike, "#64e3ff", 20);
        l.mares.forEach((m) => {
          m.calmed = true;
          explode(m, "#a5f0ff", 10);
        });
        goal("Возьмите трёх кобылиц под уздцы · E");
        return;
      }
      if (l.phase === "calm") {
        const m = l.mares.find((x) => !x.tamed && near(x, 2.85));
        if (m) {
          m.tamed = true;
          l.lead++;
          fx("bell");
          explode(m, "#ffe184", 12);
          castGesture(p, m);
          if (l.lead >= l.mares.length) {
            l.phase = "ship";
            goal("Отведите кобылиц к Абдеру у корабля · E");
          } else {
            goal(
              "Под уздцы · " +
                l.lead +
                " / 3. Подойдите к следующей кобылице · E",
            );
          }
          return;
        }
      }
      if (l.phase === "ship" && near(l.ship, 3.85)) {
        if (l.mares.some((m) => dist(m, l.ship) > 6.4))
          return tip("Подождите у судна, пока подойдут все три кобылицы.");
        l.phase = "king";
        g.foes = [l.king];
        l.king.x = 1;
        l.king.y = 2;
        goal("Задержите Диомеда · J. В золотой момент удар отразит выпад");
        return tell(labourTalk.mares, () => {
          setState("field");
          milestone("На берегу с Диомедом");
        });
      }
      return;
    }
    if (g.kind === "hippolyta") {
      if (l.phase === "parley" && near(l.queen, 3.1)) {
        castGesture(p, l.queen);
        castGesture(l.queen, p);
        fx("bell");
        explode(l.belt, "#ffe184", 16);
        l.phase = "ambush";
        for (const [gx, gy] of [
          [11, -3.5],
          [10.5, 4.2],
          [1.5, -5.8],
        ]) {
          const g1 = {
            ...pointAt(
              gx,
              gy,
              ["amazon", "amazonBlade", "amazonGuard"][l.guards.length],
              2.45,
            ),
            hp: 2,
            max: 2,
            cool: 0.9,
            wind: 0,
            charge: 0,
            stun: 0,
            label: "Амазонка",
          };
          l.guards.push(g1);
          g.foes.push(g1);
        }
        goal("Отбейте нападение · J. Удар в золотой момент парирует выпад");
        return tell(labourTalk.hippolyta, () => {
          defeat(l.queen);
          setState("field");
        });
      }
      if (l.phase === "belt" && near(l.belt, 2.95)) {
        l.belt.h = 0.01;
        l.belt.lift = -5;
        fx("win");
        explode(l.belt, "#ffe184", 20);
        l.phase = "escape";
        goal("Пояс Ареса у вас! Доберитесь до корабля слева · E");
        return;
      }
      if (l.phase === "escape" && near(l.ship, 3.85)) {
        l.phase = "done";
        fx("win");
        succeed();
        return;
      }
      return;
    }
    if (l.phase === "enter" && near(l.exit)) {
      enterDen(l);
      milestone("В логове льва", { exit: l.exit.x });
      return;
    }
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
  const parryWindow = (a) => a.wind > 0 && a.wind < (save.hard ? 0.235 : 0.39);
  function counter(enemy, pressed) {
    p.strikeAt = enemy;
    const timed = pressed && parryWindow(enemy);
    if (!timed && !enemy.recover) {
      if (pressed) {
        fx("low");
        tip("Щит поднят. Ударьте в момент вспышки или сразу после выпада.");
      }
      return 0;
    }
    if (timed) {
      enemy.wind = 0;
      enemy.cool = 1.7;
      enemy.recover = 1.14;
      g.parries = (g.parries || 0) + 1;
      g.callouts.push({
        x: enemy.x,
        y: enemy.y,
        age: 0,
        color: "#ffe27f",
        text: "Парирование",
      });
      fx("bell");
      shake = 0.18;
      explode(enemy, "#ffe58e", 16);
      return 3;
    }
    shake = 0.07;
    return p.combo === 2 ? 2 : 1;
  }
  function hit(pressed = false) {
    const l = g.lab;
    if (g.kind === "boar") {
      return tip(
        l.phase === "bind"
          ? "Удерживайте E рядом с вепрем."
          : "Зайдите за сугроб. Вепрь бросается туда, где вас заметил.",
      );
    }
    if (g.kind === "cretanBull") {
      if (near(l.bull, 3.25)) {
        l.bull.hit = 0.2;
        fx("hit");
        explode(l.bull, "#fff4d0", 9);
        tip(
          l.bull.stun > 0
            ? "Быка нужно взять живым! Удерживайте E."
            : "Уклонитесь от разбега · Пробел, затем накиньте узду · E.",
        );
      }
      return;
    }
    if (g.kind === "mares" && l.phase === "king") {
      if (near(l.king, 3.35)) {
        const damage = counter(l.king, pressed);
        if (!damage) return;
        l.king.hp -= damage;
        l.king.hit = 0.22;
        fx("hit");
        explode(l.king, "#ffcf86", 12);
        if (l.king.hp <= 0) {
          defeat(l.king);
          g.foes = [];
          l.phase = "done";
          defeat(l.youth);
          succeed();
        }
      }
      return;
    }
    if (g.kind === "hippolyta" && l.phase === "ambush") {
      const priority = (a) =>
        pressed && parryWindow(a) ? 0 : a.recover ? 1 : 2;
      const f = l.guards
        .filter((a) => g.foes.includes(a) && near(a, 3.45))
        .sort(
          (a, b) => priority(a) - priority(b) || dist(p, a) - dist(p, b),
        )[0];
      if (f) {
        const damage = counter(f, pressed);
        if (!damage) return;
        f.hp -= damage;
        f.hit = 0.2;
        fx("hit");
        explode(f, "#ffd884", 10);
        if (f.hp <= 0) {
          defeat(f);
          g.foes.splice(g.foes.indexOf(f), 1);
          if (!g.foes.length) {
            l.phase = "belt";
            goal("Путь открыт! Возьмите золотой пояс Ареса · E");
          }
        }
      }
      return;
    }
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
      if (l.count === 4 || l.count === 8)
        milestone("Гидра · прижжено ран " + l.count + " из 8", {
          sealed: l.roots.map((a) => !!a.sealed),
          crab: !!l.crab && !l.crab.dead,
        });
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
  function boarTick(l) {
    const a = l.boar;
    a.hit = Math.max(0, (a.hit || 0) - dt);
    if (l.phase === "bind") {
      if (heldE() && !p.roll && near(a, 3.1)) {
        l.grip += dt;
        l.embrace = a;
        if (l.grip >= 1.15) {
          l.grip = 0;
          l.embrace = null;
          l.phase = "done";
          defeat(a);
          g.foes = [];
          fx("win");
          explode(a, "#bdf6ff", 22);
          succeed();
        }
      } else {
        l.grip = Math.max(0, l.grip - dt * 0.6);
        l.embrace = null;
      }
      return;
    }
    if (a.charge > 0) {
      a.charge = Math.max(0, a.charge - dt);
      const q = 1 - a.charge / 0.56;
      a.x = l.start.x + (a.aim.x - l.start.x) * q;
      a.y = l.start.y + (a.aim.y - l.start.y) * q;
      a.angle = Math.atan2(a.aim.x - l.start.x, a.aim.y - l.start.y);
      explode(a, "#e5f6ff", 1);
      if (dist(a, l.drift) < l.drift.r) {
        a.charge = 0;
        a.wind = 0;
        a.stun = 99;
        l.phase = "bind";
        fx("bell");
        explode(a, "#d4f5ff", 22);
        goal(
          "Вепрь увяз в глубоком снегу! Подойдите и удерживайте E, чтобы связать",
        );
        return;
      }
      if (!a.charge) {
        if (near(a, 2.35) && !p.guard) hurt();
        a.cool = 1.1;
      }
    } else if (a.wind > 0) {
      if ((a.wind -= dt) <= 0) {
        a.charge = 0.56;
        l.start = pos(a.x, a.y);
        fx("swipe");
      }
    } else if ((a.cool -= dt) <= 0) {
      a.aim = pos(p.x, p.y);
      a.wind = 1.05;
    } else if (!near(a, 4.2)) {
      walk(a, p, 2.0);
    }
  }
  function cretanBullTick(l) {
    const a = l.bull;
    a.hit = Math.max(0, (a.hit || 0) - dt);
    if (a.stun > 0) {
      if (heldE() && !p.roll && near(a, 3.15)) {
        l.grip += dt;
        l.embrace = a;
        if (l.grip >= 0.95) {
          l.grip = 0;
          l.embrace = null;
          l.rounds++;
          fx("bell");
          explode(a, "#ffe184", 18);
          if (l.rounds >= 2) {
            l.phase = "done";
            defeat(a);
            g.foes = [];
            succeed();
          } else {
            a.stun = 0;
            a.cool = 0.85;
            milestone("Критский бык · второй разбег");
            goal(
              "Бык слабеет (1 / 2)! Уклонитесь от второго разбега и удерживайте E",
            );
          }
        }
      } else {
        l.grip = 0;
        l.embrace = null;
        if ((a.stun -= dt) <= 0) a.cool = 0.8;
      }
      return;
    }
    if (a.charge > 0) {
      a.charge = Math.max(0, a.charge - dt);
      const q = 1 - a.charge / (l.rounds ? 0.42 : 0.52);
      a.x = l.start.x + (a.aim.x - l.start.x) * q;
      a.y = l.start.y + (a.aim.y - l.start.y) * q;
      a.angle = Math.atan2(a.aim.x - l.start.x, a.aim.y - l.start.y);
      if (!a.charge) {
        if (near(a, 2.35) && !p.guard) {
          hurt();
          a.cool = 1.05;
        } else {
          a.stun = 3.2;
          fx("hit");
          explode(a, "#ffd984", 14);
          goal("Бык замер! Подбегите и удерживайте E, чтобы укротить живым");
        }
      }
    } else if (a.wind > 0) {
      if ((a.wind -= dt) <= 0) {
        a.charge = l.rounds ? 0.42 : 0.52;
        l.start = pos(a.x, a.y);
        fx("swipe");
      }
    } else if ((a.cool -= dt) <= 0) {
      a.aim = pos(p.x, p.y);
      a.wind = l.rounds ? 0.88 : 1.05;
    } else if (!near(a, 3.6)) walk(a, p, 2.2);
  }
  function maresTick(l) {
    if (l.phase === "king") {
      const k = l.king;
      k.recover = Math.max(0, (k.recover || 0) - dt);
      k.hit = Math.max(0, (k.hit || 0) - dt);
      if (k.wind > 0) {
        if ((k.wind -= dt) <= 0) {
          if (near(k.aim, 2.25) && !p.guard) hurt();
          k.cool = 1.5;
          k.recover = save.hard ? 0.7 : 1.02;
          k.swing = 0.24;
          explode(k.aim, "#ff9066", 7);
        }
      } else if ((k.cool -= dt) <= 0 && near(k, 5.2)) {
        k.aim = pos(p.x, p.y);
        k.wind = save.hard ? 0.72 : 0.92;
      } else if (!near(k, 2.4)) walk(k, p, 2.9);
    }
    for (const m of l.mares) {
      if (!m.tamed) continue;
      const i = l.mares.indexOf(m);
      const dest =
        l.phase === "calm"
          ? pos(p.x - 2.4, p.y + (i - 1) * 2.1)
          : pos(l.ship.x - 2.9 - i * 0.58, l.ship.y - 1.2 + (i - 1) * 2.56);
      m.look = dist(m, dest) > 0.22 ? dest : l.ship;
      if (dist(m, dest) > 0.22) walk(m, dest, 4.8);
    }
  }
  function hippolytaTick(l) {
    if (l.phase !== "ambush") return;
    for (const a of g.foes) {
      a.recover = Math.max(0, (a.recover || 0) - dt);
      a.hit = Math.max(0, (a.hit || 0) - dt);
      if (a.wind > 0) {
        if ((a.wind -= dt) <= 0) {
          if (near(a.aim, 2.15) && !p.guard) hurt();
          a.cool = 1.75;
          a.recover = save.hard ? 0.71 : 1.1;
          a.swing = 0.24;
          explode(a.aim, "#ff9468", 6);
        }
      } else if ((a.cool -= dt) <= 0 && near(a, 4.6)) {
        a.aim = pos(p.x, p.y);
        a.wind = save.hard ? 0.75 : 0.98;
      } else if (!near(a, 2.2)) walk(a, p, 2.7);
    }
  }
  function tick() {
    for (const a of g.foes)
      if (a.swing > 0) a.swing = Math.max(0, a.swing - dt);
    if (g.kind === "beast") lionTick(g.lab);
    else if (g.kind === "boar") boarTick(g.lab);
    else if (g.kind === "cretanBull") cretanBullTick(g.lab);
    else if (g.kind === "mares") maresTick(g.lab);
    else if (g.kind === "hippolyta") hippolytaTick(g.lab);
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
        const parry =
          ["king", "ambush"].includes(l.phase) &&
          a.wind > 0 &&
          a.wind < (save.hard ? 0.235 : 0.39);
        if (parry) circleAt(a, 1.59, "#ffda7855", "#ffe17a");
        trace([a, a.aim], parry ? "#ffdf7c" : "#ed424d99", 12);
        circleAt(a.aim, a.neck ? 1.67 : 2.35, "#f11a3b55", "#ff9e8c");
      }
    if (g.kind === "boar") {
      circleAt(l.drift, l.drift.r, "#bcecff33", "#e6faffbb");
      if (l.phase === "lure")
        mark({ ...l.drift, h: 1.8 }, "Сугроб · заманите вепря");
      if (l.phase === "bind") {
        mark(l.boar, l.grip ? "Вяжите крепче!" : "Зажмите E · Связать");
        const at = screen(l.boar.x, l.boar.y, 0.35);
        box(at.x - 68, at.y, 136, 13, 5, dark, gold);
        box(at.x - 65, at.y + 3, 130 * (l.grip / 1.15), 7, 3, "#8cecff");
      }
      return;
    }
    if (g.kind === "cretanBull") {
      if (l.bull.stun > 0) {
        mark(
          l.bull,
          l.grip ? "Укрощайте!" : "Зажмите E · Узда (" + l.rounds + "/2)",
        );
        const at = screen(l.bull.x, l.bull.y, 0.35);
        box(at.x - 68, at.y, 136, 13, 5, dark, gold);
        box(
          at.x - 65,
          at.y + 3,
          130 * (l.grip ? l.grip / 0.95 : l.bull.stun / 3.2),
          7,
          3,
          l.grip ? gold : "#69ddca",
        );
      } else if (l.bull.wind > 0) mark(l.bull, "Разбег! Пробел");
      return;
    }
    if (g.kind === "mares") {
      if (l.phase === "king")
        mark(
          l.king,
          l.king.wind > 0 && l.king.wind < (save.hard ? 0.235 : 0.39)
            ? "J · Отразить"
            : l.king.recover
              ? "J · Ответный удар"
              : "Диомед · " + l.king.hp,
        );
      if (l.phase === "dike") mark(l.dike, "E · Прорвать насыпь");
      if (l.phase === "calm")
        l.mares
          .filter((m) => !m.tamed)
          .forEach((m) => mark(m, "E · Под уздцы"));
      if (l.phase === "ship") mark(l.ship, "E · На корабль");
      return;
    }
    if (g.kind === "hippolyta") {
      if (l.phase === "parley") mark(l.queen, "E · Поговорить");
      if (l.phase === "ambush")
        g.foes.forEach((f) =>
          mark(
            f,
            f.wind > 0 && f.wind < (save.hard ? 0.235 : 0.39)
              ? "J · Отразить"
              : f.recover
                ? "J · Ответный удар"
                : names[f.id],
          ),
        );
      if (l.phase === "belt") mark(l.belt, "E · Пояс Ареса");
      if (l.phase === "escape") mark(l.ship, "E · К кораблю");
      return;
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
    const custom = {
      boar: [
        4,
        "Вепрь на Эриманфе",
        "Царь требует живого зверя. Встаньте за сугробом, на одной линии с вепрем. Красная полоса показывает, куда он бросится. Отойдите вбок и удерживайте E возле увязшего зверя.",
      ],
      cretanBull: [
        7,
        "Бык Посейдона",
        "Бык был обещан Посейдону, но Минос подменил жертву. Когда зверь опустит рога, двигайтесь поперёк красной линии и нажмите пробел. Вернитесь к нему и держите E. Повторите дважды.",
      ],
      mares: [
        8,
        "Кобылицы Диомеда",
        "Пробейте насыпь у берега. Возьмите каждую кобылицу под уздцы клавишей E, подойдите к судну и дождитесь всех трёх. В бою с царём ударьте J в момент золотой вспышки или уходите рывком из красного круга. Насыпь — игровая деталь.",
      ],
      hippolyta: [
        9,
        "Кому поверил Геракл?",
        "Дочь Эврисфея просит пояс царицы. Поговорите с Ипполитой и послушайте, что кричат у берега. Уходите из красного круга или ударьте J в золотой момент. Возьмите пояс и вернитесь к судну.",
      ],
    }[g.kind];
    if (custom)
      return panel(
        "Геракл · Подвиг " + custom[0],
        custom[1],
        "<p>" +
          custom[2] +
          "</p><small>Аполлодор, «Мифологическая библиотека», II, 5, " +
          custom[0] +
          "</small><div class='row'><button class='primary' onclick='resume()'>Продолжить</button></div>",
        true,
      );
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
      lure: l.drift,
      dike: l.dike,
      ship: l.ship,
      parley: l.queen,
      belt: l.belt,
      escape: l.ship,
    }[l.phase];
    const points = g.foes.filter((a) => !a.cut);
    if (l.crab && !l.crab.dead) points.push({ ...l.crab, hp: 1 });
    if (l.mares && l.phase === "calm")
      points.push(...l.mares.filter((m) => !m.tamed));
    if (target) points.push(target);
    return [...points, p];
  }
  // Store completed objectives, never live projectiles, hazards or transient poses.
  function resumeMilestone(s) {
    const l = g.lab;
    switch (g.kind) {
      case "beast":
        l.exit = pointAt(s.exit < 0 ? -5 : 5, -5, "door", 2.4);
        enterDen(l);
        break;
      case "hydra":
        if (
          !Array.isArray(s.sealed) ||
          s.sealed.length !== 8 ||
          ![4, 8].includes(s.sealed.filter(Boolean).length)
        )
          return;
        l.roots.forEach((a, i) => {
          if (s.sealed[i]) {
            l.count++;
            a.sealed = a.cut = true;
            put(a.x, a.y, "flame", 0.52);
          }
        });
        if (s.crab) l.crab = put(10, 7, "lernaCrab", 1.2);
        if (l.count === 8) l.phase = "heart";
        goal(
          l.count === 8
            ? "Осталась средняя голова. Срубите её · J"
            : "Прижжено 4 из 8 · Ударьте следующую голову · J",
        );
        break;
      case "cretanBull":
        l.rounds = 1;
        goal(
          "Бык слабеет (1 / 2)! Уклонитесь от второго разбега и удерживайте E",
        );
        break;
      case "mares":
        Object.assign(l, { phase: "king", lead: 3, flooded: true });
        l.mares.forEach((m, i) =>
          Object.assign(m, {
            tamed: true,
            calmed: true,
            x: l.ship.x - 2.9 - i * 0.58,
            y: l.ship.y - 1.2 + (i - 1) * 2.56,
          }),
        );
        g.foes = [l.king];
        Object.assign(l.king, pos(1, 2));
        Object.assign(p, pos(7, 3));
        goal("Задержите Диомеда · J. В золотой момент удар отразит выпад");
        break;
      case "herd":
        geryon.fallen(g.geryon);
        break;
      case "dog":
        g.count = 2;
        g.foes[0].hp = 3;
        Object.assign(p, pos(...step.start));
        goal("Кербер вырывается · 2 / 3. Уклонитесь и держите E");
        break;
      case "monster":
      case "duel":
      case "lightning":
      case "typhon": {
        const boss = g.foes[0];
        if (!Number.isInteger(s.hp) || s.hp < 1 || s.hp > boss.max / 2) return;
        boss.hp = s.hp;
        boss.cool = 1.25;
        break;
      }
      default:
        return;
    }
    g.milestone = s;
    p.guard = 1.1;
  }
  return {
    prepare,
    pass,
    tick,
    hit,
    use,
    draw,
    help,
    markers,
    resumeMilestone,
  };
})();
