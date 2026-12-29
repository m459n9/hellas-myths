"use strict";
const wander = (() => {
  const host = $("roads"),
    { hypot, abs, sin, cos, atan2, round, exp, min, max } = Math;
  let land,
    memo,
    h,
    mode,
    area,
    nearest,
    dialog,
    drag,
    way = [],
    goal,
    turn,
    pitch,
    zoom,
    cam,
    selected,
    routeText,
    seconds,
    stepTime,
    oldMark,
    labels = [],
    terrainIcon;
  const D = (a, b) => hypot(a.x - b.x, a.z - b.z);
  function open() {
    memo = save.explore ??= { found: {}, done: {}, met: {} };
    land = country(memo);
    h = land.hero;
    turn = memo.turn || 0;
    zoom = memo.zoom || 9.8;
    pitch = memo.pitch || 0.34;
    if (
      Number.isFinite(memo.x) &&
      Number.isFinite(memo.z) &&
      !land.blocked(memo.x, memo.z)
    ) {
      h.x = memo.x;
      h.z = memo.z;
    }
    h.face = h.a.rotation = pi + turn;
    cam = { x: h.x, z: h.z, yaw: turn, height: pitch, zoom };
    goal = land.stops[memo.target] || null;
    area = land.district(h.x, h.z);
    nearest = null;
    way = [];
    stepTime = seconds = 0;
    host.onpointerdown = down;
    host.onpointermove = move;
    host.onpointerup = up;
    host.onpointercancel = () => (drag = null);
    host.onwheel = wheel;
    host.oncontextmenu = (e) => e.preventDefault();
    terrainIcon = document.createElement("canvas");
    terrainIcon.width = terrainIcon.height = 760;
    const p = terrainIcon.getContext("2d");
    p.fillStyle = "#197e96";
    p.fillRect(0, 0, 760, 760);
    p.save();
    p.beginPath();
    for (let i = 0; i < 520; i++) {
      const a = (i / 520) * pi * 2;
      let r = 111;
      while (r > 0 && land.coast(r * sin(a), r * cos(a)) < 0.2) r -= 0.4;
      p.lineTo(380 + (sin(a) * r * 760) / 224, 380 + (cos(a) * r * 760) / 224);
    }
    p.closePath();
    p.clip();
    p.drawImage(land.terrain, 0, 0, 760, 760);
    p.restore();
    p.strokeStyle = "#f9dfa2";
    p.lineWidth = 2;
    p.stroke();
    savePlace();
    walk();
  }
  function savePlace() {
    if (!land) return;
    save.lastMode = "walk";
    Object.assign(memo, {
      area,
      x: h.x,
      z: h.z,
      turn,
      pitch,
      zoom,
      target: goal?.id ?? null,
    });
    write();
  }
  function clear() {
    if (!land) return;
    savePlace();
    land.dispose();
    land = null;
    terrainIcon = null;
    goal = dialog = nearest = drag = null;
    labels = [];
    way = [];
    host.onwheel =
      host.onpointerup =
      host.onpointercancel =
      host.oncontextmenu =
        null;
  }
  function pause() {
    keys.clear();
    drag = null;
    way = [];
    if (land) savePlace();
  }
  function stop() {
    drag = null;
    way = [];
    h.a.previewRun = false;
    keys.clear();
  }
  const complete = (i) => [1, 2, 3].filter((n) => memo.found[4 * i + n]).length;
  const mark = (s) => (s.j < 0 ? memo.done[s.i] : memo.found[s.id]);
  const count = () => Object.keys(memo.done).length;
  const next = (i) => {
    if (memo.done[i]) {
      const open = regions
        .map((r, k) => land.stops[4 * k])
        .filter((s) => !memo.done[s.i])
        .sort((a, b) => D(a, h) - D(b, h));
      if (open.length) i = open[0].i;
    }
    const list = land.stops.slice(i * 4 + 1, i * 4 + 4);
    return !memo.met[i]
      ? land.stops[i * 4]
      : list.find((s) => !mark(s)) || land.stops[i * 4];
  };
  const task = (s) =>
    s.j < 0
      ? complete(s.i) === 3 && !memo.done[s.i]
        ? "Вернуться к собеседнику"
        : "Встретиться"
      : "Исследовать";
  function walk() {
    land.vignette.clear();
    stop();
    mode = "walk";
    dialog = null;
    oldMark = null;
    selected = null;
    host.className = "roam";
    host.innerHTML = `<div id="locality"><small id="walkLand"></small><strong id="walkTopic"></strong><div id="walkTask"></div></div>
 <button id="walkMap" title="Открыть карту · M"><canvas width="320" height="320"></canvas><span>Карта　M</span></button>
 <button id="walkLeave" onclick="roads.close()">‹　Назад</button>
 <div id="walkKeys">WASD　Ходьба　　 Shift　Бег　　 Мышь / Q R　Камера　　 E　Действие　　 M　Карта</div>
 <button id="walkAction" hidden></button><button id="walkAuto"></button><div id="walkNote" hidden></div>`;
    $("walkMap").onclick = () => map();
    $("walkAction").onclick = interact;
    $("walkAuto").onclick = () => {
      if (way.length) way = [];
      else {
        goal = goal || next(area);
        route(goal);
      }
    };
    refresh();
    // A hidden WKWebView may defer animation callbacks until the window is raised.
    // Paint static scenery, map and button labels synchronously on every entry.
    frame();
  }
  function refresh() {
    const r = regions[area];
    $("walkLand").textContent =
      r.name +
      "　◆　" +
      (memo.done[area] ? "История открыта" : complete(area) + " / 3");
    $("walkTopic").textContent = r.title;
    $("walkTask").textContent = goal
      ? task(goal) + " · " + goal.label
      : memo.done[area]
        ? "Открыто областей　" + count() + " / 9"
        : "Гермес　·　Собеседник — " + r.speaker;
  }
  function message(text) {
    if (!$("walkNote")) return;
    $("walkNote").textContent = text;
    $("walkNote").hidden = false;
    seconds = 3.65;
  }
  function wheel(e) {
    if (mode !== "walk") return;
    e.preventDefault();
    zoom = clamp(zoom + e.deltaY * 0.013, 5, 19);
  }
  function down(e) {
    if (e.target !== host || mode !== "walk") return;
    const p = point(e);
    drag = { ...p, turn, pitch, d: 0, id: e.pointerId };
    host.setPointerCapture?.(e.pointerId);
  }
  function move(e) {
    if (!drag || mode !== "walk") return;
    const p = point(e),
      dx = p.x - drag.x,
      dy = p.y - drag.y;
    drag.d = max(drag.d, hypot(dx, dy));
    if (drag.d > 5) {
      turn = drag.turn - dx * 0.005;
      pitch = clamp(drag.pitch + dy * 0.004, 0.08, 1.07);
    }
  }
  function up(e) {
    if (!drag || mode !== "walk") return;
    const d = drag;
    drag = null;
    if (d.d > 5) return;
    const s = labels
      .filter(
        (l) =>
          abs(l.x - d.x) < l.w / 2 + 18 && d.y >= l.y - 27 && d.y <= l.y + 80,
      )
      .sort((a, b) => abs(a.x - d.x) - abs(b.x - d.x))[0]?.s;
    if (s) {
      if (D(h, s) < 4) talk(s);
      else {
        goal = s;
        route(s);
      }
      return;
    }
    const hit = land.hit(d);
    if (hit) route(hit);
    else message("Укажите место на земле или откройте карту клавишей M.");
  }
  // A* on a one-metre grid. Diagonal steps must have space on both sides.
  function find(from, to, dist) {
    const key = (x, z) => (x + 114) * 229 + z + 114;
    const pass = new Map(),
      seen = new Map(),
      heap = [];
    function safe(x, z) {
      const k = key(x, z);
      if (!pass.has(k)) pass.set(k, !land.blocked(x, z, 0.18));
      return pass.get(k);
    }
    function push(p) {
      let idx = heap.length;
      heap.push(p);
      while (idx > 0) {
        let parent = (idx - 1) >> 1;
        if (heap[parent].f <= p.f) break;
        heap[idx] = heap[parent];
        idx = parent;
      }
      heap[idx] = p;
    }
    function pop() {
      const p = heap[0],
        last = heap.pop();
      if (heap.length) {
        let i = 0;
        while (i * 2 + 1 < heap.length) {
          let child = i * 2 + 1;
          if (heap[child + 1]?.f < heap[child].f) child++;
          if (last.f <= heap[child].f) break;
          heap[i] = heap[child];
          i = child;
        }
        heap[i] = last;
      }
      return p;
    }
    const root = { x: round(from.x), z: round(from.z), g: 0, f: 0 };
    push(root);
    while (heap.length) {
      let p = pop();
      if (p.closed) continue;
      p.closed = true;
      if (D(p, to) <= dist && (p.prev || D(from, to) < dist + 0.2)) {
        const path = [];
        while (p.prev) {
          path.push({ x: p.x, z: p.z });
          p = p.prev;
        }
        return path.reverse();
      }
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          if (!i && !j) continue;
          const x = p.x + i,
            z = p.z + j,
            k = key(x, z),
            g = p.g + (i && j ? 1.414 : 1);
          const old = seen.get(k);
          if (
            (old && old.g <= g) ||
            !safe(x, z) ||
            (i && j && p.prev && (!safe(x, p.z) || !safe(p.x, z)))
          )
            continue;
          if (old) old.closed = true;
          const n = {
            x,
            z,
            g,
            f: g + hypot(x - to.x, z - to.z) * 1.04,
            prev: p,
          };
          seen.set(k, n);
          push(n);
        }
    }
    return null;
  }
  function route(s) {
    way = [];
    if (mode !== "walk") walk();
    if (land.coast(s.x, s.z) < 1.2)
      return message("Дальше море. Выберите точку на суше.");
    const path = find(h, s, s.id == null ? 1.1 : 2.75);
    if (!path)
      return message("Сюда нет прямого прохода. Выберите точку рядом.");
    way = path;
    refresh();
    savePlace();
  }
  function warp(i) {
    const r = regions[i];
    const p = Array.from({ length: 24 }, (_, j) => ({
      x: r.x + sin(j * 0.7) * 6,
      z: r.z + cos(j * 0.7) * 6,
    })).find((p) => !land.blocked(p.x, p.z, 0.45));
    if (!p) return;
    h.x = p.x;
    h.z = p.z;
    area = i;
    turn = atan2(h.x - r.x, h.z - r.z);
    pitch = 0.33;
    Object.assign(cam, { x: h.x, z: h.z, yaw: turn, height: pitch, zoom });
    h.face = h.a.rotation = turn + pi;
    goal = memo.done[i] ? null : next(i);
    walk();
    savePlace();
  }
  function map(i = goal?.i ?? area) {
    land.vignette.clear();
    stop();
    mode = "map";
    selected = i;
    savePlace();
    host.className = "wideMap";
    const r = regions[i];
    host.innerHTML = `<header><button onclick="roads.close()">‹　Назад</button><h2>Карта преданий</h2><button onclick="wander.walk()">Вернуться　×</button></header>
 <div class="mapBody"><div class="mapChart"><canvas id="mapCanvas" width="760" height="760"></canvas>
 ${regions.map((a, j) => `<button class="${i === j ? "pinOn" : ""}" data-area="${j}" style="left:${50 + a.x / 2.24}%;top:${50 + a.z / 2.24}%">${memo.done[j] ? "✓ " : ""}${a.name}</button>`).join("")}</div>
 <article><small>Истории　${count()} / 9　　 Места　${Object.keys(memo.found).length} / 27　　 Сцены　${Object.keys(memo.scenes || {}).length} / 9</small><h3>${r.name}</h3><strong>${r.title}</strong>
 <div class="mapStops">${land.stops
   .slice(4 * i, 4 * i + 4)
   .map(
     (s) =>
       `<button data-goal="${s.id}"><span>${mark(s) ? "✓" : s.j < 0 ? "☉" : s.j + 1}</span>${s.label}${enactments[s.id] && !memo.scenes?.[s.id] ? "　▷" : ""} <small>${round(D(h, s))} м　›</small></button>`,
   )
   .join("")}</div>
 <div class="row"><button id="goNow" class="primary">Дойти пешком</button><button id="warp">Перенестись</button></div>
 <p>Связанные главы</p><div class="chapterLinks">${r.chapters.map((n) => `<button data-link="${n - 1}">${roman(n - 1)} · ${chapters[n - 1].title}</button>`).join("")}</div></article></div>
 <footer>Карта условная. Выберите место для маршрута. Двигайтесь сами или нажмите «Дойти пешком».</footer>`;
    const m = $("mapCanvas").getContext("2d");
    m.drawImage(terrainIcon, 0, 0);
    for (const s of land.stops)
      if (s.j >= 0) {
        m.fillStyle = mark(s) ? "#bcffe3" : "#ffd87b";
        m.strokeStyle = "#553939";
        m.lineWidth = 2;
        m.beginPath();
        m.arc(380 + (s.x * 760) / 224, 380 + (s.z * 760) / 224, 6, 0, 2 * pi);
        m.fill();
        m.stroke();
      }
    m.fillStyle = "#25ffff";
    m.strokeStyle = "#083451";
    m.lineWidth = 4;
    m.beginPath();
    m.arc(380 + (h.x * 760) / 224, 380 + (h.z * 760) / 224, 10, 0, 2 * pi);
    m.fill();
    m.stroke();
    host
      .querySelectorAll("[data-area]")
      .forEach((b) => (b.onclick = () => map(+b.dataset.area)));
    host.querySelectorAll("[data-goal]").forEach(
      (b) =>
        (b.onclick = () => {
          goal = land.stops[+b.dataset.goal];
          walk();
          savePlace();
        }),
    );
    host
      .querySelectorAll("[data-link]")
      .forEach((b) => (b.onclick = () => chapter(+b.dataset.link)));
    $("warp").onclick = () => warp(i);
    $("goNow").onclick = () => {
      goal = goal?.i === i ? goal : memo.done[i] ? land.stops[i * 4] : next(i);
      walk();
      route(goal);
    };
  }
  function chapter(i) {
    const a = annals[i];
    host.innerHTML = `<div class="mapRead"><button id="mapBack">‹　К карте</button><h2>${roman(i)}　${chapters[i].title}</h2><aside><b>${regions[selected].name}</b>　${regions[selected].connections[i + 1]}</aside><p>${a.body.split("|").join("</p><p>")}</p><h3>${a.branch}</h3><p>${a.more}</p><small>${a.source}</small><div class="row"><button onclick="wander.walk()">К прогулке</button><button id="toCampaign">Перейти в кампанию　›</button></div></div>`;
    $("mapBack").onclick = () => map(selected);
    $("toCampaign").onclick = () => {
      roads.close();
      enter(i, true);
    };
  }
  function interact() {
    if (nearest) talk(nearest);
    else if (goal) route(goal);
    else map(area);
  }
  function talk(s, final = false) {
    stop();
    area = s.i;
    mode = "dialog";
    dialog = s;
    const r = regions[s.i],
      obj = s.j >= 0 ? r.sites[s.j] : null;
    const all = complete(s.i) === 3,
      done = !!memo.done[area];
    const ending = !obj && all && (memo.met[area] || final);

    h.face = atan2(s.x - h.x, s.z - h.z);
    if (obj) {
      memo.found[s.id] = true;
      s.pulse = t;
      h.a.examined = t;
      fx("bell");
    } else {
      memo.met[s.i] = true;
      if (ending && !done) {
        memo.done[s.i] = true;
        fx("win");
      }
    }
    savePlace();
    const more = complete(area) === 3;
    const title = obj ? obj[1] : ending ? "Развязка · " + r.speaker : r.speaker;
    const note = obj
      ? obj[4]
      : ending
        ? r.source
        : "Авторская реплика　·　" + r.name;
    const text = obj ? obj[3] : ending ? r.end : r.hello;
    const action =
      obj && done
        ? "Продолжить прогулку"
        : ending
          ? "Продолжить прогулку"
          : !obj && more
            ? "Выслушать развязку"
            : more
              ? "К собеседнику"
              : "Показать путь";
    host.innerHTML = `<div class="mythDialog"><small>${r.name}　 ·　 ${complete(area)} / 3　·　${r.title}</small><h2>${title}</h2><p>${text}</p><small>${note}</small>
 <div class="row">${enactments[s.id] ? '<button id="enact">' + enactments[s.id] + "　␣</button>" : ""}${ending ? `<b>✓　${r.reward}</b>` : '<button id="free">Идти самому</button>'}<button id="goStory" class="primary">${action}　›</button></div></div>`;
    if ($("enact"))
      $("enact").onclick = () => {
        land.vignette.begin(s);
        h.a.examined = t;
        fx("bell");
        $("enact").textContent = "Повторить сцену　␣";
        (memo.scenes ??= {})[s.id] = true;
        savePlace();
      };
    if ($("free"))
      $("free").onclick = () => {
        goal = done ? null : next(area);
        walk();
      };
    $("goStory").onclick = () => {
      if (ending || (obj && done)) {
        goal = null;
        walk();
        if (count() === regions.length)
          message("Все девять историй открыты. Дороги остаются свободными.");
        return;
      }
      if (!obj && more) return talk(s, true);
      goal = next(area);
      walk();
      route(goal);
    };
  }
  function key(k) {
    if (k === "Escape") {
      if (mode === "walk") map();
      else {
        if (mode === "dialog") goal = memo.done[area] ? null : next(area);
        walk();
      }
      return;
    }
    if (k === "KeyM" || k === "Tab") {
      if (mode === "map") walk();
      else map();
      return;
    }
    if (mode === "dialog") {
      if (k === "Space" && $("enact")) return $("enact").click();
      if (["Enter", "KeyE", "Space"].includes(k)) $("goStory").click();
      return;
    }
    if (mode === "map") {
      if (k === "Enter" && document.activeElement?.matches("#roads button"))
        document.activeElement.click();
      return;
    }
    if (k === "KeyE" || k === "Enter") {
      interact();
      return;
    }
    if (k === "Space") {
      if (way.length) way = [];
      else {
        goal = goal || next(area);
        route(goal);
      }
      return;
    }
    if (k === "KeyF") {
      turn = h.face - pi;
      pitch = 0.32;
      zoom = 9.8;
      return;
    }
    if (k === "Equal" || k === "Minus")
      zoom = clamp(zoom + (k === "Equal" ? -1 : 1), 5, 19);
    keys.add(k);
  }
  function drive() {
    const pressed = (a, b) => Number(keys.has(a) || keys.has(b));
    turn +=
      dt *
      1.85 *
      (pressed("KeyQ", "BracketLeft") - pressed("KeyR", "BracketRight"));
    let f = pressed("KeyW", "ArrowUp") - pressed("KeyS", "ArrowDown"),
      r = pressed("KeyD", "ArrowRight") - pressed("KeyA", "ArrowLeft");
    let dx = 0,
      dz = 0;
    if (f || r) {
      way = [];
      dx = -sin(turn) * f + cos(turn) * r;
      dz = -cos(turn) * f - sin(turn) * r;
    }
    if (way.length) {
      let a = way[0];
      if (D(a, h) < 0.23) {
        way.shift();
        a = way[0];
      }
      if (a) {
        dx = a.x - h.x;
        dz = a.z - h.z;
        if (!drag) {
          const yaw = atan2(-dx, -dz);
          turn +=
            atan2(sin(yaw - turn), cos(yaw - turn)) * (1 - exp(-dt * 2.15));
        }
      }
    }
    const length = hypot(dx, dz),
      speed =
        keys.has("ShiftLeft") || keys.has("ShiftRight")
          ? 10.7
          : way.length
            ? 7.6
            : 5.9;
    h.a.sprint = speed > 7;
    h.a.previewRun = false;
    if (length > 0.004) {
      h.face = atan2(dx, dz);
      const k = min(dt * speed, length) / length;
      dx *= k;
      dz *= k;
      let x = h.x,
        z = h.z;
      if (!land.blocked(h.x + dx, h.z + dz)) {
        h.x += dx;
        h.z += dz;
      } else if (!land.blocked(h.x + dx, h.z)) h.x += dx;
      else if (!land.blocked(h.x, h.z + dz)) h.z += dz;
      h.a.previewRun = hypot(h.x - x, h.z - z) > 0.002;
      if (way.length && !h.a.previewRun) {
        way = [];
        message(
          "Проход загорожен. Обойдите препятствие или выберите маршрут на карте.",
        );
      }
      if (h.a.previewRun && (stepTime += dt) > 2.8) {
        stepTime = 0;
        savePlace();
      }
    }
    const a = land.district(h.x, h.z);
    if (a !== area) {
      area = a;
      refresh();
    }
    nearest = null;
    for (const s of land.stops)
      if (D(s, h) < 3.86 && (!nearest || D(s, h) < D(nearest, h))) nearest = s;
    if (way.length && goal && nearest === goal && D(goal, h) < 2.8) way = [];
    if (nearest !== oldMark) {
      oldMark = nearest;
      $("walkAction").hidden = !nearest;
      if (nearest)
        $("walkAction").textContent =
          (nearest.j === -1
            ? "Поговорить · " + nearest.label
            : regions[nearest.i].sites[nearest.j][2]) + "　E";
    }
    const auto = way.length ? "Остановиться" : "Идти по пути";
    $("walkAuto").hidden = !way.length && !goal && count() === regions.length;
    if ($("walkAuto").textContent !== auto) $("walkAuto").textContent = auto;
    if (seconds > 0 && (seconds -= dt) <= 0) $("walkNote").hidden = true;
  }
  function display() {
    const m = $("walkMap").firstChild.getContext("2d");
    m.clearRect(0, 0, 320, 320);
    m.save();
    m.translate(160, 160);
    m.rotate(cam.yaw);
    m.scale(4.4, 4.4);
    m.translate(-h.x, -h.z);
    m.fillStyle = "#277898";
    m.fillRect(-180, -180, 360, 360);
    m.drawImage(terrainIcon, -112, -112, 224, 224);
    if (way.length) {
      m.strokeStyle = "#fffcab";
      m.lineWidth = 0.73;
      m.beginPath();
      m.moveTo(h.x, h.z);
      way.forEach((q) => m.lineTo(q.x, q.z));
      m.stroke();
    }
    for (const s of land.stops) {
      if (D(h, s) > 38) continue;
      m.fillStyle =
        s === goal
          ? "#fff294"
          : mark(s)
            ? "#80ead8"
            : s.j < 0
              ? "#fff"
              : "#f3a74a";
      m.strokeStyle = "#482C4C";
      m.lineWidth = 0.43;
      m.beginPath();
      m.arc(s.x, s.z, s === goal ? 2.4 : 1.49, 0, pi * 2);
      m.fill();
      m.stroke();
    }
    m.restore();
    m.beginPath();
    m.moveTo(160, 139);
    m.lineTo(175, 177);
    m.lineTo(160, 170);
    m.lineTo(145, 177);
    m.closePath();
    m.fillStyle = "#47fffb";
    m.strokeStyle = "#221834";
    m.lineWidth = 4;
    m.fill();
    m.stroke();
    c.save();
    labels = [];
    c.font = "20px Text";
    c.textAlign = "center";
    const target = goal || (count() === regions.length ? null : next(area));
    const spots = land.stops
      .filter((s) => D(s, h) < 23 || s === target)
      .sort((a, b) =>
        a === target ? -1 : b === target ? 1 : D(h, a) - D(h, b),
      );
    for (const s of spots) {
      const d = D(h, s),
        p = land.project(s.x, s.z, (s.top || 2.38) + 0.7),
        sel = target === s;
      if (d > 28 || !p || p.x < 75 || p.x > 1360 || p.y < 82 || p.y > 624) {
        if (sel && d > 3) {
          const a = atan2(s.x - h.x, h.z - s.z) + cam.yaw,
            front = cos(a) > 0.02;
          const x = clamp(720 + sin(a) * 505, 165, 1210),
            y = front ? 158 : 616;
          badge(
            x,
            y,
            (front ? "↑ " : sin(a) > 0 ? "↘ " : "↙ ") +
              s.label +
              "　" +
              round(d) +
              " м",
            true,
            s,
          );
        }
        continue;
      }
      const x = p.x,
        y = p.y;
      if (labels.some((q) => abs(q.x - x) < 137 && abs(q.y - y) < 51)) continue;
      badge(
        x,
        y,
        (mark(s) ? "✓　" : "") +
          s.label +
          (d > 5 ? "　" + round(d) + " м" : ""),
        sel,
        s,
      );
    }
    function badge(x, y, text, lit, s) {
      const w = c.measureText(text).width + 31;
      labels.push({ x, y, w, s });
      c.fillStyle = lit ? "#45284bea" : "#1a1831cc";
      c.strokeStyle = lit ? "#ffdf88" : "#fff6d66b";
      c.lineWidth = 1.7;
      c.beginPath();
      c.roundRect(x - w / 2, y - 22, w, 38, 14);
      c.fill();
      c.stroke();
      c.fillStyle = lit ? "#ffdc80" : "#fff9e7";
      c.fillText(text, x, y + 4);
      if (lit) glint(x, y + 31 + sin(t * 3) * 3, 10, "#ffda73");
    }
    c.restore();
  }
  function frame() {
    if (!land || mode === "map") return;
    if (mode === "walk") drive();
    const talk = mode === "dialog",
      s = dialog,
      k = 1 - exp(-dt * 7);
    let x = h.x,
      z = h.z,
      a = turn,
      b = pitch,
      dist = zoom;
    if (talk) {
      x = (x + s.x) * 0.5;
      z = (z + s.z) * 0.5;
      const angle = atan2(h.x - s.x, h.z - s.z) + pi / 2;
      a = cos(angle - cam.yaw) < 0 ? angle + pi : angle;
      b = 0.24;
      dist = s.j < 0 ? 7.1 : Math.max(7.65, s.top * 2.69);
    }
    cam.lower ??= 0;
    cam.lower +=
      ((talk
        ? dist * 0.203 - (s.j < 0 ? 0 : Math.max(0, s.top - 2) * 0.41)
        : 0) -
        cam.lower) *
      k;
    cam.x += (x - cam.x) * k;
    cam.z += (z - cam.z) * k;
    cam.yaw += atan2(sin(a - cam.yaw), cos(a - cam.yaw)) * k;
    cam.height += (b - cam.height) * k;
    cam.zoom += (dist - cam.zoom) * k;
    cam.item = talk ? s.obj : null;
    land.render(cam.yaw, cam.height, cam.zoom, cam, talk ? s.actor : null);
    c.clearRect(0, 0, W, H);
    if (!talk) display();
  }
  return {
    open,
    clear,
    pause,
    key,
    frame,
    map,
    walk,
    music: () => regions[area]?.tone || "lyre",
    get status() {
      return {
        mode,
        h,
        area,
        nearest,
        walking: way.length,
        goal,
        stops: land?.stops,
        turn,
        zoom,
        pitch,
      };
    },
  };
})();
