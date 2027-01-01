"use strict";
const roads = (() => {
  const host = $("roads");
  let prev,
    run,
    route,
    leg,
    level,
    stage,
    mode,
    started,
    hero,
    friend,
    aux,
    goalX,
    heldPointer,
    notice,
    expires,
    data,
    clock,
    finishTime,
    popup;
  const review = () => (save.trails ??= {});
  const titles = () =>
    paths
      .map(
        (s, n) =>
          `<button class="roadCard" onclick="roads.pick(${n})"><img src="${file("route" + n + ".webp")}"><small>АКТ ${roman(n)}　·　ГЛАВА ${roman(s.chapter - 1)}</small><strong>${s.title}</strong><span>${s.legs.map((l) => l[1]).join(" → ")}</span><b>${review()[n]?.done ? "Пройдено ✓" : review()[n] ? "Продолжить · " + (review()[n].leg + 1) + "/3" : "Открыть путь　›"}</b></button>`,
      )
      .join("");
  function open(n) {
    if (state !== "roads") {
      prev = state;
      speechStop();
      setState("roads");
      $("overlay").hidden = true;
      host.hidden = false;
    }
    stop();
    mode = "list";
    host.className = "roadPanel";
    host.innerHTML = `<div class="cap">ЭЛЛАДА　◆　15 ПОДГЛАВ</div><h2>Большие путешествия</h2><p>Пять дорог в стороне от главного пути. В каждой истории вы смените место, задачу и героя.</p><div class="routes">${titles()}</div><div class="row"><button onclick="roads.close()">‹　Вернуться</button><button onclick="roads.forks()">На перепутье · 10 заданий</button><button onclick="roads.atlas()">Атлас преданий　›</button></div>`;
    if (Number.isInteger(n)) pick(n);
  }
  function stop() {
    if (mode === "walk") wander.clear();
    if (mode === "voices") hearth.clear();
    if (mode === "side") side.clear();
    host.onpointerdown = host.onpointermove = null;
    keys.clear();
    heldPointer = null;
    stage?.dispose();
    stage = null;
    notice = "";
    c.clearRect(0, 0, W, H);
  }
  function close() {
    stop();
    host.hidden = true;
    setState(prev);
    if (prev === "film" && scene) scene.start = t;
    if (prev === "itinerary") itinerary.resume();
    if (prev === "menu") titleScreen();
  }
  function unlockedLeg(state, j) {
    return (
      state?.passed?.includes(j) ||
      Array.from({ length: j }, (_, i) => i).every((i) =>
        state?.passed?.includes(i),
      )
    );
  }
  function pick(i) {
    route = i;
    run = paths[i];
    mode = "pick";
    host.className = "roadPanel";
    const state = review()[route];
    host.innerHTML = `<div class="cap">Глава ${roman(run.chapter - 1)} · ${chapters[run.chapter - 1].title}</div><h2>${run.title}</h2>
 <div class="routeIntro"><div class="routeArt" style="background-image:url('${file("route" + route + ".webp")}')"><b>${run.legs
   .map((a) => pathNames[a[2]])
   .filter((n, i, a) => a.indexOf(n) === i)
   .join("　·　")}</b></div>
 <div>${run.legs.map((s, j) => `<button ${j === (state?.leg || 0) ? 'class="primary"' : ""} ${unlockedLeg(state, j) ? 'onclick="roads.begin(' + j + ')"' : 'disabled title="Сначала завершите предыдущую подглаву"'}>${roman(j)}　${s[1]}　${state?.passed?.includes(j) ? "✓" : unlockedLeg(state, j) ? "›" : "◇"}</button>`).join("")}<p>${run.note}</p><small>${run.source}</small></div></div>
 <div class="row"><button onclick="roads.open()">‹　Все дороги</button>${state?.passed?.length === 3 ? '<button onclick="roads.quiz()">Повторить вопрос</button>' : ""}<button onclick="roads.close()">Вернуться</button></div>`;
  }
  function portal() {
    return `<button class="roadExit" onclick="roads.open()">☰　Все дороги</button>`;
  }
  function page(title, body, next, action, sub) {
    mode = title;
    keys.clear();
    heldPointer = null;
    host.className = "inRoad";
    host.innerHTML =
      portal() +
      `<div class="roadStory"><div><small>${run.title}　 ·　 ${leg + 1} / 3　·　${pathNames[level[2]]}</small><h2>${level[1]}</h2><p>${body}</p><strong>${sub || ""}</strong></div><button id="rGo" class="primary">${next}　›</button></div>`;
    $("rGo").onclick = action;
  }
  function begin(j) {
    if (!unlockedLeg(review()[route], j)) return pick(route);
    stop();
    leg = j;
    level = run.legs[j];
    const [id, title, role, theme, len] = level;
    const memo = (review()[route] ??= { passed: [] });
    memo.leg = j;
    write();
    clock = 0;
    started = false;
    finishTime = 0;
    goalX = len;
    stage = trailStage(id, theme, len);
    hero = stage.person(role, 0, 0, 1);
    friend = aux = null;
    const { add, person } = stage;
    data = {
      id,
      len,
      items: [],
      hits: 0,
      lag: 0,
      jump: 0,
      fall: 0,
      slow: 0,
      safe: 0,
      hide: 0,
      throws: 3,
      delay: 0,
      phase: 0,
      fx: [],
    };
    switch (id) {
      case "forge":
        add("anvil", len, 0, 1.1);
        for (const x of [11, 19, 29])
          data.items.push({ x, z: 0, ob: add("lava", x, 0, 1.04) });
        break;
      case "birth":
        friend = person("zeus", len, 0, -1, 3.25);
        aux = person("athena", len, -0.6, 1, 2.85);
        aux.rig.base.visible = false;
        break;
      case "secret":
        add("spring", len, -2, 1.45);
        friend = person("asopus", len, 0, -1, 2.93);
        break;
      case "bind":
        friend = person("death", -6, -1);
        friend.dir = 1;
        add("targetRing", len - 4, 0, 1.66);
        data.chain = add("fetters", len - 4, 0, 1, 0, -3);
        break;
      case "stone":
        hero.push = true;
        data.rock = add("crag", 2.04, 0, 1, 0, 1.31);
        break;
      case "hunt":
      case "tusk": {
        const x = len;
        data.boar = add(
          id === "hunt" ? "boar1" : "boar0",
          x,
          0,
          id === "hunt" ? 1.24 : 0.99,
        );
        data.feet = [];
        for (const i of [-1, 1])
          for (const s of [-1, 1]) {
            const foot = add("boarFoot", 0, 0, 1);
            data.boar.add(foot);
            foot.position.set(i * 0.657, -0.03, s * 0.344);
            data.feet.push(foot);
          }
        for (let x = 9; x < len - 8; x += 10)
          data.items.push({
            x,
            z: 2.35 * Math.sin(x * 0.22),
            ob: add("rock", x, 2.35 * Math.sin(x * 0.22), 1.44),
          });
        if (id === "hunt") friend = person("meleager", len + 4.5, -2.7);
        break;
      }
      case "gift":
        friend = person("love", len, 0);
        break;
      case "race":
        friend = person("atalanta", -5, -1, 1);
        friend.rig.joints.toolR.visible = false;
        hero.z = 1;
        break;
      case "chase":
        friend = person("fast", -6, -1, 1, 2.89);
        for (let i = 0; i < 9; i++) {
          const x = i * 16 + 13,
            z = [0, 2, -2, -1, 0, 2, 0, -2, 1][i];
          data.items.push({
            x,
            z,
            ob: add(i % 2 ? "rock" : "pillar", x, z, 1.03),
          });
          if (!(i % 2)) {
            data.items.at(-1).ob.rotation.z = pi / 2;
            data.items.at(-1).ob.position.y = 0.5;
          }
        }
        break;
      case "scales":
        add("altar", len, -0.4, 1.08);
        break;
      case "spear":
        friend = person("deiphobus", len, -1);
        aux = person("fast", len + 6, 0, -1, 2.95);
        break;
      case "veil":
        for (let i = 0; i < 4; i++) {
          const x = 13 + 14 * i;
          let npc = person(
            ["envoy", "rower", "hero", "herdsman"][i],
            x,
            -3.7,
            -1,
          );
          data.items.push({ x, npc });
          add("pillar", x - 3, -2.63, 1.17);
        }
        friend = person("eurycleia", len, 0);
        break;
      case "wash":
        friend = person("beggar", len, 0);
        data.bowl = add("bronzeBowl", len - 1.2, 1.04, 1);
        break;
    }
    page("intro", level[6], "В путь", play, level[5]);
  }
  const verbs = {
    forge: "Ударить",
    ford: "Прыгнуть",
    birth: "Рассечь",
    secret: "Заговорить",
    bind: "Замкнуть",
    stone: "Толкать",
    hunt: "Выстрелить",
    gift: "Принять дар",
    race: "Бросить яблоко",
    chase: "Прыгнуть",
    scales: "Положить жребий",
    spear: "Метнуть копьё",
    tusk: "Ударить",
    veil: "Поговорить",
    wash: "Омыть ноги",
  };
  function play() {
    mode = "play";
    keys.clear();
    heldPointer = null;
    host.className = "inRoad";
    host.innerHTML =
      portal() +
      `<div id="rTop"><small>АКТ ${roman(route)}　·　${run.title}　·　${leg + 1} / 3</small><strong>${level[1]}</strong><div><i id="rMeter"></i></div></div><div id="rName">${pathNames[level[2]]}</div><div class="rStatus"><div id="rGoal">${level[5]}</div><div id="rControls">WASD / ← ↑ ↓ →　 Движение　　 Пробел　 Прыжок　　 E / J　 Действие　　 Esc　 Пауза</div></div><button id="rUse">${verbs[data.id]}　E</button>`;
    $("rUse").onpointerdown = (e) => {
      e.preventDefault();
      act();
    };
    host.onpointerdown = (e) => {
      if (e.target === host && mode === "play") {
        const m = point(e);
        if (["chase", "race"].includes(data.id)) act();
        else if (m.y < 240) jump();
        else heldPointer = m;
      }
    };
    host.onpointermove = (e) => {
      if (heldPointer && e.buttons) heldPointer = point(e);
    };
  }
  window.addEventListener("pointerup", () => (heldPointer = null));
  function msg(s, d = 2.1) {
    notice = s;
    expires = t + d;
  }
  function jump() {
    if (data.jump <= 0 && data.id !== "stone") {
      data.jump = 0.78;
      fx("dash");
    }
  }
  function spark(x = hero.x, z = hero.z, y = 1.3) {
    data.fx.push({ x, z, y, at: t });
  }
  function end(delay = 0.75) {
    if (mode !== "play") return;
    mode = "ending";
    finishTime = t;
    data.delay = delay;
    keys.clear();
    hero.running = false;
    heldPointer = null;
    host.innerHTML = portal();
    fx("win");
  }
  function finished() {
    const memo = review()[route];
    if (!memo.passed.includes(leg)) memo.passed.push(leg);
    memo.leg = [0, 1, 2].find((i) => !memo.passed.includes(i)) ?? 0;
    const ok = write();
    page(
      "outro",
      level[7],
      leg === 2 ? "Вспомнить" : "К следующей подглаве",
      () => (leg === 2 ? quiz() : begin(leg + 1)),
      run.source,
    );
    waymark.road(host, level[1], ok);
    album.sideScene(0, route * 3 + leg);
  }
  function quiz() {
    stop();
    mode = "quiz";
    host.className = "roadPanel";
    let [q, ...opts] = run.quiz;
    const why = opts.pop(),
      order = [0, 1, 2];
    for (let i = 2; i > 0; i--) {
      const n = Math.floor(Math.random() * (i + 1));
      [order[i], order[n]] = [order[n], order[i]];
    }
    host.innerHTML = `<div class="cap">ВСПОМНИТЬ　·　${run.title}</div><h2>${q}</h2><div id="rAnswers">${order.map((j, k) => `<button data-n="${j}">${k + 1}　${opts[j]}</button>`).join("")}</div><p id="rWhy"></p><div class="row"><button onclick="roads.open()">Все дороги</button><button onclick="roads.close()">Вернуться</button></div>`;
    host.querySelectorAll("[data-n]").forEach(
      (b) =>
        (b.onclick = () => {
          const correct = +b.dataset.n === 0;
          const memo = review()[route];
          memo.score = correct ? 1 : -1;
          memo.done = memo.passed.length === 3;
          write();
          fx(correct ? "win" : "low");
          host.querySelectorAll("[data-n]").forEach((item) => {
            item.disabled = true;
            if (+item.dataset.n === 0) item.style.background = "#1d6961";
          });
          $("rWhy").innerHTML =
            (correct ? "Верно! " : "Вспомните развязку. ") +
            why +
            (correct && route < 4
              ? `<br><button class="primary" onclick="roads.pick(${route + 1})">Дальше · ${paths[route + 1].title} ›</button>`
              : correct
                ? ""
                : '<br><button onclick="roads.quiz()">Ещё попытка</button>');
        }),
    );
  }
  function waiting() {
    page(
      "pause",
      level[5],
      "Продолжить",
      play,
      "Новая попытка начнётся с этой подглавы.",
    );
    $("rGo").insertAdjacentHTML(
      "afterend",
      '<button onclick="roads.restart()">Сначала</button>',
    );
  }
  function retry(text) {
    page(
      "retry",
      text,
      "Повторить",
      () => {
        begin(leg);
        play();
      },
      level[5],
    );
    fx("low");
  }
  function act() {
    if (mode !== "play" || t < data.lag) return;
    started = true;
    const d = data,
      h = hero,
      id = d.id;
    d.lag = t + 0.21;
    if (id === "ford" || id === "chase") return jump();
    if (id === "stone") {
      d.push = 1;
      return;
    }
    if (id === "race") {
      if (!d.throws) return msg("Яблок больше нет. Бегите!");
      if (d.slow > 0) return msg("Она ещё подбирает яблоко");
      d.throws--;
      d.slow = 1.23;
      h.a.swing = 0.31;
      fx("swipe");
      const apple = stage.add("raceApple", hero.x, hero.z, 1.46);
      d.items.push({ ob: apple, x: hero.x, z: friend.z, at: t });
      return;
    }
    if (id === "bind") {
      if (Math.abs(friend.x - (d.len - 4)) > 2.24)
        return msg("Танатос должен ступить в круг");
      friend.bound = true;
      friend.running = false;
      h.gesture = 0.88;
      fx("break");
      spark(friend.x, friend.z);
      return end(2.65);
    }
    if (id === "hunt") {
      h.a.swing = 0.31;
      fx("swipe");
      if (Math.abs(d.bx - h.x) > 13 || Math.abs(h.z - d.bz) > 1.28)
        return msg("Промах. Совместите след стрелы с вепрем");
      d.arrow = { x: h.x, z: h.z, at: t };
      return end(2.05);
    }
    if (id === "tusk") {
      h.a.swing = 0.32;
      if (Math.abs(d.bx - h.x) > 4.1)
        return msg("Слишком далеко. Вепрь бросится сам");
      fx("hit");
      spark(h.x, h.z);
      h.tilt = -0.24;
      return end(1.68);
    }
    if (h.x < d.len - 4.1)
      return msg("Двигайтесь вправо · ещё " + Math.ceil(d.len - h.x) + " м");
    h.dir = 1;
    switch (id) {
      case "forge":
        h.a.swing = 0.32;
        fx("hit");
        if (Math.abs(Math.sin(clock * 2.75)) > 0.44)
          return msg("Дождитесь центра золотой полосы", 1);
        spark(d.len, 0);
        d.hits++;
        d.lag = t + 0.54;
        fx("bell");
        if (d.hits === 3) end();
        break;
      case "birth":
        h.a.swing = 0.36;
        spark(d.len, 0, 3);
        fx("break");
        end(2.75);
        break;
      case "secret":
      case "gift":
      case "veil":
        friend.gesture = 1;
        h.gesture = 0.6;
        spark(d.len - 0.8, 0);
        if (id === "gift")
          for (let j = 0; j < 3; j++)
            d.items.push({
              ob: stage.add("raceApple", d.len - 1, j * 0.75 - 0.6, 1.06),
              j,
            });
        end(1.78);
        break;
      case "scales":
        d.hits++;
        fx("bell");
        h.gesture = 0.88;
        if (d.hits === 2) $("rUse").textContent = "Поднять весы　E";
        if (d.hits === 3) end(2.4);
        break;
      case "spear":
        if (!d.phase) {
          h.a.swing = 0.32;
          d.phase = t;
          h.rig.joints.toolR.visible = false;
          d.arrow = { x: h.x, z: h.z, at: t };
          fx("swipe");
          $("rGoal").textContent =
            "Щит выдержал удар. Повернитесь к брату и попросите другое копьё.";
          $("rUse").textContent = "Позвать Деифоба　E";
          d.lag = t + 1;
          break;
        }
        h.gesture = 0.83;
        end(2.44);
        break;
      case "wash":
        if (!d.phase) {
          d.phase = 1;
          $("rGoal").textContent = "Остановите руку над шрамом выше колена · E";
          $("rUse").textContent = "Узнать шрам　E";
          return;
        }
        if (Math.abs(Math.sin(clock * 2.08) - 0.42) > 0.25)
          return msg("Касайтесь светлой отметины выше колена", 1.1);
        h.gesture = 0.77;
        friend.gesture = 0.5;
        end(1.83);
        break;
    }
  }
  function drive() {
    const d = data,
      h = hero,
      id = d.id;
    clock += dt;
    const pressed = (k, a) => (keys.has(k) || keys.has(a) ? 1 : 0);
    let dx = pressed("ArrowRight", "KeyD") - pressed("ArrowLeft", "KeyA"),
      dz = pressed("ArrowDown", "KeyS") - pressed("ArrowUp", "KeyW");
    if (heldPointer) {
      const u = stage.project(h.x, h.z);
      dx = clamp((heldPointer.x - u.x) / 64, -1, 1);
      dz = clamp((heldPointer.y - u.y) / 95, -1, 1);
    }
    if (dx || dz) started = true;
    if (d.jump > 0) {
      d.jump = Math.max(0, d.jump - dt);
      h.lift = 2.42 * Math.sin((Math.PI * d.jump) / 0.78);
    }
    const runningRace = id === "chase" || id === "race";
    if (runningRace && !started) return;
    if (id === "race" || id === "stone" || id === "ford") dz = 0;
    let speed = runningRace ? 8.75 : id === "stone" ? 5.89 : 7.71;
    if (id === "stone") {
      if (d.push > 0 || pressed("KeyE", "KeyJ")) dx = 1;
      d.push = Math.max(0, (d.push || 0) - dt);
      if (dx <= 0) dx = -0.32;
    }
    const old = h.x;
    h.z = clamp(h.z + dz * dt * 6.9, -3.5, 3.5);
    const limit = ["race", "ford", "chase", "stone"].includes(id)
      ? d.len
      : id === "bind"
        ? d.len + 3
        : d.len - 2.25;
    h.x = clamp(h.x + speed * dt * dx, 0, limit);
    h.running = Math.abs(h.x - old) > 0.003 || !!dz;
    if (dx) h.dir = id === "stone" ? 1 : Math.sign(dx);
    d.slow = Math.max(0, d.slow - dt);
    if (
      h.x > d.len - 5.4 &&
      id !== "hunt" &&
      !runningRace &&
      id !== "bind" &&
      id !== "stone"
    )
      h.z *= Math.exp(-dt * 4.9);
    if (id === "ford") {
      for (const gap of stage.gaps) {
        if (h.x > gap - 0.1 && h.x < gap + 2.26 && h.lift < 0.16) {
          spark(h.x, 0, 0.41);
          h.x = gap - 7;
          h.lift = 0;
          d.jump = 0;
          fx("low");
          msg("В воду! Прыгайте за два шага до края.");
          break;
        }
      }
      if (h.x >= d.len) end();
    }
    if (id === "race" || id === "chase") {
      friend.x += dt * (id === "race" ? (d.slow > 0 ? 1.12 : 10.35) : 8.59);
      friend.running = d.slow <= 0;
      friend.z = id === "race" ? -1 : h.z - 0.6;
      friend.tilt = d.slow > 0 ? -0.57 : 0;
      if (id === "race")
        for (const apple of d.items) {
          let q = clamp((t - apple.at) / 0.57, 0, 1);
          apple.ob.position.set(
            apple.x - q * 1.38,
            0.991 * (1 - q) + Math.sin(pi * q),
            1 - 2 * q,
          );
          if (t - apple.at > 0.79) {
            apple.ob.position.set(friend.x + 0.7, 0.87, friend.z + 0.2);
            apple.ob.scale.setScalar(0.77);
          }
        }
      if (h.x <= friend.x)
        return retry(
          id === "race"
            ? "Аталанта настигла вас. Бросайте по одному яблоку, когда разрыв станет меньше трёх метров."
            : "Ахилл настиг вас. Меняйте сторону дороги перед завалами или перепрыгивайте их.",
        );
      if (h.x >= d.len) {
        friend.running = false;
        return end(1.15);
      }
    }
    if (["chase", "hunt", "tusk", "forge"].includes(id))
      for (const obj of d.items) {
        if (id === "forge") {
          obj.z = Math.sin(clock * 2 + obj.x) * 3.25;
          obj.ob.position.z = obj.z;
        }
        if (
          Math.abs(obj.x - h.x) < 0.87 &&
          Math.abs(obj.z - h.z) < 1.14 &&
          h.lift < 1.04 &&
          t > (obj.next || 0)
        ) {
          obj.next = t + 2.5;
          h.x = Math.max(0, h.x - (id === "chase" ? 3.02 : 2.17));
          h.a.hit = 0.21;
          fx("hit");
          msg(
            id === "forge"
              ? "Обойдите жар или перепрыгните"
              : "Обойдите по другой стороне",
            1.43,
          );
        }
      }
    h.a.hit = Math.max(0, (h.a.hit || 0) - dt);
    if (id === "bind") {
      const x = d.len - 4;
      friend.running = friend.x < h.x - 1;
      friend.x = Math.min(h.x - 1, friend.x + dt * 6.72);
      friend.z *= Math.exp(-dt * 2);
      if (Math.abs(friend.x - x) <= 2.24)
        msg("Сейчас! Замкните оковы · E", 0.43);
      if (friend.x > x + 2.24) {
        friend.x = x - 10;
        msg("Он прошёл мимо. Ещё попытка!");
      }
    }
    if (id === "stone") {
      d.rock.position.set(h.x + 2.04, stage.hill(h.x + 2.04) + 1.31, 0);
      d.rock.rotation.z = -h.x / 1.33;
      if (h.x >= d.len) end(3.7);
    }
    if (id === "hunt" || id === "tusk") {
      const b = d.boar;
      if (id === "tusk" && h.x > d.len - 12) d.charge = true;
      d.bx = d.charge
        ? Math.max(h.x + 1.95, (d.bx ?? d.len) - dt * 8.8)
        : d.len - 1;
      d.bz = d.charge ? h.z : Math.sin(clock * 1.36) * 2.9;
      b.position.set(d.bx, stage.hill(d.bx), d.bz + stage.bend(d.bx));
      b.rotation.y = d.charge ? 0 : 1.37 * Math.cos(clock * 1.36);
      d.feet.forEach(
        (a, i) =>
          (a.rotation.z =
            (i === 1 || i === 2 ? -1 : 1) * Math.sin(clock * 12) * 0.43),
      );
    }
    if (id === "veil") {
      for (let [j, o] of d.items.entries()) {
        let watch = Math.sin(clock * 1.97 + j * 1.61) > 0.04;
        o.watching = watch;
        o.npc.dir = watch ? -0.31 : 1.4;
        if (watch && Math.abs(h.x - o.x) < 1.54 && h.z < 2.18) {
          h.x = o.x - 4.6;
          fx("low");
          msg("Вас заметили. Ждите или обойдите по нижнему краю.");
          break;
        }
      }
    }
    if (mode === "play") $("rMeter").style.width = (100 * h.x) / d.len + "%";
  }
  function resolve(q) {
    const d = data,
      h = hero,
      L = d.len;
    switch (d.id) {
      case "birth":
        aux.rig.base.visible = q > 0.29;
        aux.x = L + 1.76 * clamp(q - 0.31, 0, 1);
        aux.lift = Math.max(0, 3.11 - 2.87 * Math.pow(q - 0.27, 2));
        aux.dim = 2.75 * clamp((q - 0.29) * 1.8, 0.005, 1);
        friend.tilt = -0.24 * Math.sin(pi * clamp(q / 1.57, 0, 1));
        break;
      case "bind":
        d.chain.position.y = -2.9 + 3.19 * clamp(q * 1.9, 0, 1);
        if (!aux) aux = stage.person("ares", friend.x - 9, -1, 1);
        aux.x = Math.min(friend.x - 2.3, aux.x + dt * 4.42);
        aux.running = aux.x < friend.x - 2.4;
        aux.gesture = aux.running ? 0 : 1;
        if (q > 1.99) {
          d.chain.rotation.z = (q - 1.99) * 2.22;
          friend.bound = false;
        }
        break;
      case "stone": {
        const x = Math.max(2, L + 2.04 - 5 * q * q);
        d.rock.position.set(
          x,
          stage.hill(x) + 1.33,
          -1.65 * clamp(q * 1.87, 0, 1),
        );
        d.rock.rotation.z = -x / 1.3;
        h.push = false;
        h.dir = -1;
        h.z = Math.min(1.77, q * 2);
        h.x = L - Math.max(0, q - 1) * 5.64;
        h.running = q > 1;
        break;
      }
      case "hunt":
      case "tusk":
        if (friend) {
          friend.x = Math.max(L + 1.21, friend.x - 5.32 * dt);
          friend.running = q < 0.71;
          friend.z = Math.min(d.bz, friend.z + dt * 4.4);
          friend.gesture = clamp((q - 0.59) * 2, 0, 1);
        }
        d.boar.rotation.x =
          1.42 * clamp((q - (friend ? 0.98 : 0.25)) * 1.9, 0, 1);
        break;
      case "spear":
        if (q > 0.56 && friend.role === "deiphobus") {
          const { x, z, rig } = friend;
          rig.base.visible = false;
          friend = stage.person("athena", x, z, -1, 2.99);
          spark(x, z, 2);
        }
        if (q > 0.63) {
          friend.lift = 0.58 * Math.sin((q - 0.63) * 1.84);
          aux.x = Math.max(L + 0.51, aux.x - dt * 5.71);
          aux.running = aux.x > L + 0.53;
        }
        break;
      case "gift":
        d.items.forEach(({ ob, j }) => {
          ob.position.y = 1.29 + Math.sin(3 * q + j) * 0.19;
          ob.position.x = L - 1.44 * clamp(q, 0, 1);
        });
        break;
      case "wash":
        d.bowl.rotation.z = -1.39 * clamp(q * 1.38, 0, 1);
        break;
    }
  }
  function drawScale(q) {
    const x = 925,
      y = 235,
      a = clamp(q * 0.919, 0, 1) * 0.31;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    path([pos(-218, 0), pos(218, 0)], gold, 12);
    dot(0, 0, 14, "#fff5bf");
    c.restore();
    for (const s of [-1, 1]) {
      const px = x + 205 * s * Math.cos(a),
        py = y + 205 * s * Math.sin(a);
      path(
        [pos(px - 72, py + 112), pos(px, py), pos(px + 72, py + 112)],
        gold,
        4,
      );
      dot(px, py + 113, 78, "#c57a33", gold, 4, 0.23);
      if (data.hits >= (s < 0 ? 1 : 2))
        dot(px, py + 90, 23, "#211632", gold, 4);
      badge(s < 0 ? "Ахилл" : "Гектор", px, py + 166);
    }
  }
  function effects(q) {
    const d = data,
      h = hero,
      L = d.len,
      P = stage.project,
      playing = mode === "play",
      here = h.x >= L - 4.1;
    const point = P(h.x, h.z, 1.3 + h.lift);
    if (playing || mode === "ending") {
      if (d.id === "ford")
        for (const x of stage.gaps) {
          const v = P(x - 1.92, 0);
          if (v.x > 40 && v.x < 1400) {
            path([P(x - 1.92, -1.32), P(x - 1.92, 1.32)], "#ffe595", 5);
            badge("↑ Прыжок", v.x, v.y - 96, true);
          }
        }
      if (d.id === "forge" && here) {
        box(490, 161, 460, 22, 11, dark, gold, 2);
        box(620, 162, 200, 19, 8, gold);
        dot(720 + 219 * Math.sin(clock * 2.75), 172, 13, white, "#572320", 3);
        badge("Удары · " + d.hits + " / 3", 720, 220);
      }
      if (d.id === "race")
        badge(
          "Яблоки  " +
            d.throws +
            "   ·   Отрыв " +
            Math.max(0, h.x - friend.x)
              .toFixed(1)
              .replace(".", ",") +
            " м",
          720,
          153,
          h.x - friend.x < 3,
        );
      if (d.id === "chase")
        badge(
          "Круг  " +
            Math.min(3, 1 + Math.floor(h.x / 48)) +
            " / 3    ·    До Ахилла " +
            Math.ceil(h.x - friend.x) +
            " м",
          720,
          149,
        );
      if (d.id === "stone" && mode === "ending")
        badge("Камень сорвался!", 720, 161);
      if (d.id === "scales" && here) drawScale(q);
      if (d.id === "wash" && d.phase && playing) {
        box(477, 162, 486, 32, 12, "#b37350", gold, 3);
        path([pos(794, 159), pos(823, 196)], "#fff5c5", 8);
        dot(720 + 209 * Math.sin(clock * 2.08), 177, 15, "#50dfee", white, 3);
        badge("Выше колена", 806, 235);
      }
      if (d.id === "wash" && q > 0) {
        const b = P(L - 1.23, 1.3);
        dot(b.x, b.y, 110 * clamp(q, 0, 1), "#6ae9efb8", white, 2, 0.37);
      }
      if (d.id === "veil")
        for (let { x, watching } of d.items) {
          if (x < h.x - 12 || x > h.x + 17) continue;
          if (watching)
            path(
              [P(x, -3.4), P(x - 1.57, 2.16), P(x + 1.57, 2.16), P(x, -3.4)],
              "#ffbb83",
              2,
              "#da292670",
            );
          const v = P(x, -3.65, 3);
          badge(watching ? "Смотрит" : "Путь открыт", v.x, v.y, !watching);
        }
      if (d.id === "hunt" && h.x > L - 16 && playing) {
        const good = Math.abs(h.z - d.bz) < 1.28;
        c.setLineDash([8, 9]);
        path([point, P(d.bx, h.z, 1.32)], good ? gold : white, 4);
        c.setLineDash([]);
        const v = P(d.bx, d.bz, 1.34);
        dot(v.x, v.y, 21, "#ffffff3a", good ? gold : white, 4);
      }
      if (d.arrow) {
        const a = d.arrow,
          k = clamp((t - a.at) * 2.27, 0, 1),
          hit = d.id === "hunt",
          b = P(hit ? d.bx : aux.x, hit ? d.bz : aux.z, 1.48),
          x = point.x + (b.x - point.x) * k,
          y = point.y + (b.y - point.y) * k - Math.sin(k * pi) * 47;
        path([pos(x - 68, y), pos(x, y)], gold, 5);
        path([pos(x - 11, y - 8), pos(x + 5, y), pos(x - 11, y + 8)], white, 4);
      }
      if (
        here &&
        playing &&
        ["secret", "gift", "birth", "wash", "veil", "spear"].includes(d.id)
      ) {
        const v = P(friend.x, friend.z, friend.dim + 0.43);
        badge(pathNames[friend.role], v.x, Math.max(155, v.y));
      }
      if (d.id === "spear" && q > 0.56) badge("Это Афина!", 720, 159, true);
      if (d.id === "bind" && q > 1.55)
        badge("Арес освобождает Смерть", 720, 156, true);
      if (d.id === "birth" && q > 0.39)
        badge("Афина · дочь Зевса и Метиды", 720, 151, true);
      if (notice && t < expires && playing) badge(notice, 720, 614, true);
    }
    for (const e of d.fx) {
      const age = t - e.at;
      if (age > 1.22) continue;
      const v = P(e.x, e.z, e.y);
      for (let i = 0; i < 22; i++)
        glint(
          v.x + Math.cos(i * 3.81) * age * 176,
          v.y + Math.sin(i * 3.81) * age * 172 + age * age * 83,
          9 * (1 - age / 1.22),
          gold,
        );
    }
  }
  function frame() {
    if (mode === "walk") return wander.frame();
    if (mode === "voices") return hearth.frame();
    if (mode === "side") return side.frame();
    if (!stage) return;
    if (mode === "play") drive();
    const q = mode === "ending" ? t - finishTime : 0;
    if (mode === "ending") resolve(q);
    let focus = mode === "intro" || mode === "outro";
    let x = hero.x;
    if (data.id === "stone" && mode === "ending") {
      const blend = clamp((q - 2.63) / 0.98, 0, 1);
      x +=
        (data.rock.position.x - 1.8 - x) *
        (1 - blend * blend * (3 - 2 * blend));
    }
    if (data.id === "spear" && q) x += 1.5;
    stage.render(x, focus);
    c.clearRect(0, 0, W, H);
    effects(q);
    if (mode === "ending" && q >= data.delay) {
      hero.running = false;
      finished();
    }
  }
  function key(e) {
    if (e.target.tagName === "INPUT" && e.code !== "Escape") return;
    if (e.code === "Tab" && mode !== "walk") return;
    e.preventDefault();
    if (e.repeat) return;
    const k = e.code;
    if (mode === "atlas" && host.classList.contains("codexDesk")) {
      if (k === "Escape") $("caseBack").click();
      else if (/^Digit[123]$/.test(k))
        host.querySelectorAll("[data-word]")[Number(k.at(-1))-1]?.click();
      else if (k === "ArrowUp" || k === "ArrowDown")
        host.querySelector('.strip[data-active=true] [data-shift="'+(k==="ArrowUp"?-1:1)+'"]')?.click();
      else if (k === "KeyQ") $("caseHint")?.click();
      else if (["Enter","Space","KeyE"].includes(k)) {
        if (document.activeElement?.matches("#roads button")) document.activeElement.click();
        else ($("caseCheck") || $("caseNext"))?.click();
      }
      return;
    }
    if (k === "KeyV") return $("sound").click();
    if (mode === "walk") return wander.key(k);
    if (mode === "voices") return hearth.key(k);
    if (mode === "side") return side.key(k);
    if (k === "Escape") {
      if (mode === "play") waiting();
      else if (mode === "pause") play();
      else if (mode === "list") close();
      else open();
      return;
    }
    if (mode === "atlas" && /^Digit[123]$/.test(k))
      return host
        .querySelectorAll("[data-answer]")
        [Number(k.at(-1)) - 1]?.click();
    if (mode === "quiz" && /^Digit[123]$/.test(k))
      return host.querySelectorAll("[data-n]")[Number(k.at(-1)) - 1]?.click();
    if (mode === "play") {
      keys.add(k);
      if (k === "Space" && data.id !== "race") jump();
      if (
        ["KeyJ", "KeyE", "Enter"].includes(k) ||
        (k === "Space" && data.id === "race")
      )
        act();
    } else if (["Enter", "Space", "KeyE", "ArrowRight"].includes(k)) {
      if (document.activeElement?.matches("#roads button"))
        document.activeElement.click();
      else $("rGo")?.click();
    }
  }
  function atlas(chapter) {
    mode = "atlas";
    stop();
    atlasView(host, chapter);
  }
  return {
    open,
    wander() {
      open();
      stop();
      mode = "walk";
      wander.open();
    },
    voices(i) {
      stop();
      mode = "voices";
      if (i === undefined) hearth.list();
      else hearth.start(i);
    },
    forks(i) {
      stop();
      mode = "side";
      if (i === undefined) side.list();
      else side.start(i);
    },
    pick,
    begin,
    close,
    frame,
    play,
    key,
    atlas,
    quiz,
    restart: () => begin(leg),
    pause: () => {
      if (mode === "walk") wander.pause();
      if (mode === "play") waiting();
    },
    get status() {
      return { mode, leg, route, data, hero, friend, clock };
    },
  };
})();
