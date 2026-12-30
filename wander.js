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
    trial,
    drawWater,
    goal,
    turn,
    pitch,
    zoom,
    cam,
    selected,
    seconds,
    stepTime,
    oldMark,
    labels = [],
    terrainIcon;
  const D = (a, b) => hypot(a.x - b.x, a.z - b.z);
  function open() {
    memo = save.explore ??= { found: {}, done: {}, met: {} };
    memo.solved ??= {};
    memo.boards ??= {};
    land = country(memo);
    h = land.hero;
    turn = memo.turn || 0;
    zoom = memo.zoom || 9.8;
    pitch = memo.pitch || 0.25;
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
    trial = land = null;
    terrainIcon = null;
    goal = dialog = nearest = drag = null;
    labels = [];

    host.onwheel =
      host.onpointerup =
      host.onpointercancel =
      host.oncontextmenu =
        null;
  }
  function pause() {
    keys.clear();
    drag = null;

    if (land) savePlace();
  }
  function stop() {
    drag = null;

    h.a.previewRun = false;
    keys.clear();
  }
  const pending = (s) => challenges[s.id] && !memo.solved[s.id];
  const complete = (i) =>
    [1, 2, 3].filter((n) => mark(land.stops[4 * i + n])).length;
  const mark = (s) =>
    s.j < 0 ? memo.done[s.i] : memo.found[s.id] && !pending(s);
  const count = () => Object.keys(memo.done).length;
  const next = (i) => {
    if (memo.done[i] && complete(i) === 3) {
      const open = regions
        .map((r, k) => land.stops[4 * k])
        .filter((s) => !memo.done[s.i] || complete(s.i) < 3)
        .sort((a, b) => D(a, h) - D(b, h));
      if (open.length) i = open[0].i;
    }
    const list = land.stops.slice(i * 4 + 1, i * 4 + 4);
    return !memo.met[i]
      ? land.stops[i * 4]
      : list.find((s) => !mark(s) && !missing(s)) || land.stops[i * 4];
  };
  const task = (s) =>
    s.j < 0
      ? complete(s.i) === 3 && !memo.done[s.i]
        ? "Вернуться к собеседнику"
        : "Встретиться"
      : pending(s)
        ? "Испытание"
        : "Исследовать";
  function walk() {
    drawWater = null;
    trial = null;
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
 <button id="walkAction" hidden></button><div id="walkNote" hidden></div>`;
    $("walkMap").onclick = () => map();
    $("walkAction").onclick = interact;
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
    const [fieldSite] = trace();
    $("walkTask").textContent =
      fieldSite && (!goal || fieldSite === goal)
        ? fieldSite.id === 17
          ? "Ищите ткань под оливой · ✦"
          : "След мыши　" + memo.trackMouse + " / 4　·　✦"
        : goal
          ? task(goal) + " · " + goal.label
          : memo.done[area]
            ? "Открыто областей　" + count() + " / 9"
            : complete(area) === 3
              ? "Вернитесь · " + r.speaker
              : memo.met[area]
                ? "✧ Испытание и находки　·　M Карта"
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
      if (D(h, s) < 3.86) talk(s);
      else {
        goal = s;
        refresh();
        savePlace();
      }
    }
  }
  function map(i = goal?.i ?? area) {
    drawWater = null;
    trial = null;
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
 <article><small>Истории　${count()} / 9　　 Места　${Object.keys(memo.found).length} / 27　　 Испытания　${Object.keys(memo.solved).length} / 9</small><h3>${r.name}</h3><strong>${r.title}</strong>
 <div class="mapStops">${land.stops
   .slice(4 * i, 4 * i + 4)
   .map(
     (s) =>
       `<button data-goal="${s.id}"><span>${mark(s) ? "✓" : s.j < 0 ? "☉" : s.j + 1}</span>${s.label}${pending(s) ? "　✧" : ""} <small>${round(D(h, s))} м　›</small></button>`,
   )
   .join("")}</div>
 <div class="row"><button id="goNow" class="primary">Поставить метку</button><button id="unpin">Снять метку</button></div>
 <p>Связанные главы</p><div class="chapterLinks">${r.chapters.map((n) => `<button data-link="${n - 1}">${roman(n - 1)} · ${chapters[n - 1].title}</button>`).join("")}</div></article></div>
 <footer>✧　Испытание　　 ◆　Выберите место для метки. По острову идите сами · WASD или стрелки</footer>`;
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
    $("unpin").onclick = () => {
      goal = null;
      walk();
      savePlace();
    };
    $("goNow").onclick = () => {
      goal = memo.done[i] && complete(i) === 3 ? land.stops[i * 4] : next(i);
      walk();
      savePlace();
    };
  }
  function chapter(i) {
    const a = annals[i];
    host.innerHTML = `<div class="mapRead"><button id="mapBack">‹　К карте</button><h2>${roman(i)}　${chapters[i].title}</h2><aside><b>${regions[selected].name}</b>　${regions[selected].connections[i + 1]}</aside><p>${a.body.split("|").join("</p><p>")}</p><h3>${a.branch}</h3><p>${a.more}</p><small>${a.source}</small><div class="row"><button onclick="wander.walk()">К прогулке</button><button id="toCampaign">Перейти в кампанию　›</button></div></div>`;
    $("mapBack").onclick = () => map(selected);
    if (!availableChapter(i)) {
      $("toCampaign").replaceWith("Главы кампании открываются по порядку");
      return;
    }
    $("toCampaign").onclick = () => {
      roads.close();
      enter(i, true);
    };
  }
  function interact() {
    if (mode !== "walk") return;
    if (nearest) talk(nearest);
    else message("Подойдите ближе к человеку или находке · WASD");
  }
  function missing(s) {
    const need = challenges[s.id]?.need;
    return need && !memo.found[need] ? land.stops[need] : null;
  }
  function challenge(s) {
    stop();
    land.vignette.clear();
    mode = "trial";
    dialog = s;
    trial = playTrial(
      s,
      host,
      memo,
      savePlace,
      () => {
        memo.solved[s.id] = true;
        talk(s);
        $("enact").click();
      },
      () => {
        goal = s;
        walk();
        savePlace();
      },
    );
  }
  function track(s) {
    if (s.id === 17 && !memo.traceCloth) {
      memo.searchOlive = true;
      goal = s;
      refresh();
      savePlace();
      message("Обойдите оливу и найдите на земле красную ткань.");
      return true;
    }
    if (s.id === 26 && memo.trackMouse !== 4) {
      memo.trackMouse ??= 0;
      goal = s;
      refresh();
      savePlace();
      message("За кем бежал Главк? Пройдите по следу мыши до конца.");
      return true;
    }
    if (s.id === 21) {
      stop();
      mode = "hoist";
      dialog = s;
      h.face = atan2(s.x - h.x, s.z - h.z);
      drawWater = { age: 0, value: 0 };
      s.lift = 0;
      host.innerHTML =
        '<div class="mythDialog hoist"><h2>Вода для Аргоса</h2><p>Тяните за верёвку, когда бегунок внутри золотой полосы. Если поторопитесь, кувшин опустится.</p><div id="lineGauge"><span></span><b></b></div><div class="row"><button id="release">Отойти　Esc</button><button class="primary" id="pull">Тянуть　E　·　0 / 3</button></div></div>';
      $("release").onclick = () => {
        s.lift = 0;
        walk();
      };
      $("pull").onclick = () => {
        if (drawWater.age < 0.25) return;
        const good =
          Math.abs(drawWater.value - [0.62, 0.33, 0.7][s.lift]) <= 0.131;
        s.lift = good ? s.lift + 1 : max(0, s.lift - 1);
        h.a.examined = t;
        fx(good ? "bell" : "low");
        if (s.lift === 3) {
          drawWater = null;
          talk(s, true);
          return;
        }
        $("pull").textContent = "Тянуть　E　·　" + s.lift + " / 3";
        drawWater.age = 0;
      };
      return true;
    }
    return false;
  }
  function trace() {
    const n = memo.searchOlive && !memo.traceCloth ? land.stops[17] : null;
    const m =
      memo.trackMouse != null && memo.trackMouse < 4 ? land.stops[26] : null;
    if (n && area === 4) return [n, n.trace[0]];
    if (m && area === 6) return [m, m.trace[memo.trackMouse]];
    return [];
  }
  function talk(s, final = false) {
    stop();
    if (!final && !memo.found[s.id] && track(s)) return;
    if (pending(s)) {
      const need = missing(s);
      if (!need) return challenge(s);
      goal = need;
      refresh();
      savePlace();
      message(challenges[s.id].lock + " · " + need.label);
      return;
    }
    trial = null;
    area = s.i;
    host.className = "roam";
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
              ? "Отметить собеседника"
              : "Отметить на карте";
    host.innerHTML = `<div class="mythDialog"><small>${r.name}　 ·　 ${complete(area)} / 3　·　${r.title}</small><h2>${title}</h2><p>${text}</p><small>${note}</small>
 <div class="row">${challenges[s.id] ? '<button id="retryTrial">Сыграть ещё</button>' : ""}${enactments[s.id] ? '<button id="enact">' + enactments[s.id] + "　␣</button>" : ""}${ending ? `<b>✓　${r.reward}</b>` : obj && done ? "" : '<button id="free">Закрыть</button>'}<button id="goStory" class="primary">${action}　›</button></div></div>`;
    if ($("retryTrial")) $("retryTrial").onclick = () => challenge(s);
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
        goal = null;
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
      savePlace();
    };
  }
  function key(k) {
    if (mode === "trial") return trial.key(k);
    if (mode === "hoist") {
      if (k === "Escape") $("release").click();
      if (k === "KeyE" || k === "Enter") $("pull").click();
      return;
    }
    if (k === "Escape") {
      if (mode === "walk") map();
      else {
        if (mode === "dialog" && goal === dialog) goal = null;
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
      dx = -sin(turn) * f + cos(turn) * r;
      dz = -cos(turn) * f - sin(turn) * r;
    }
    const length = hypot(dx, dz),
      speed = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 10.7 : 5.9;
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
    const [site, tracePoint] = trace();
    if (site && D(h, tracePoint) < 1.33) {
      if (site.id === 17) {
        memo.traceCloth = true;
        h.a.examined = t;
        message("Ткань с узором · Рассмотрите оливу ещё раз.");
      } else if (++memo.trackMouse === 4)
        message("След обрывается возле кувшина с мёдом. Загляните внутрь.");
      fx("bell");
      refresh();
      savePlace();
    }
    nearest = null;
    for (const s of land.stops)
      if (D(s, h) < 3.86 && (!nearest || D(s, h) < D(nearest, h))) nearest = s;
    if (nearest !== oldMark) {
      oldMark = nearest;
      $("walkAction").hidden = !nearest;
      if (nearest)
        $("walkAction").textContent =
          (nearest.j === -1
            ? "Поговорить · " + nearest.label
            : pending(nearest)
              ? challenges[nearest.id].title
              : regions[nearest.i].sites[nearest.j][2]) + "　E";
    }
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
    const [site, pt] = trace();
    if (site) {
      m.fillStyle = "#fff9a1";
      m.strokeStyle = "#592341";
      m.beginPath();
      m.arc(pt.x, pt.z, 1.08, 0, pi * 2);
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
    if (site) {
      const p = land.project(pt.x, pt.z, 1.12);
      if (p && p.x > 30 && p.x < 1410 && p.y > 100 && p.y < 690)
        glint(p.x, p.y + sin(t * 4) * 5, 16, "#ffec84");
    }
    const target = goal || (!memo.met[area] ? land.stops[area * 4] : null);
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

      badge(
        x,
        y,
        (pending(s) ? "✧　" : mark(s) ? "✓　" : "") +
          s.label +
          (d > 5 ? "　" + round(d) + " м" : ""),
        sel,
        s,
      );
    }
    function badge(x, y, text, lit, s) {
      const w = c.measureText(text).width + 31;
      x = clamp(x, w / 2 + 18, W - w / 2 - 18);
      if (y < 176 && x - w / 2 < 503) y = 190;
      if (y < 244 && x + w / 2 > 1217) y = 251;
      if (
        labels.some(
          (q) => abs(q.x - x) < (w + q.w) / 2 + 8 && abs(q.y - y) < 47,
        )
      )
        return;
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
    if (!land || mode === "map" || mode === "trial") return;
    if (mode === "walk") drive();
    if (mode === "hoist") {
      drawWater.age += dt;
      drawWater.value =
        0.5 - 0.5 * cos(drawWater.age * (2.42 + dialog.lift * 0.38));
      host.querySelector("#lineGauge b").style.left =
        drawWater.value * 100 + "%";
      host.querySelector("#lineGauge span").style.left =
        [62, 33, 70][dialog.lift] - 13.1 + "%";
    }
    const talk = mode === "dialog" || mode === "hoist",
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
      if (s.id === 21) a += 0.66;
      b = mode === "hoist" ? 0.45 : 0.24;
      dist =
        mode === "hoist" ? 9.1 : s.j < 0 ? 7.1 : Math.max(7.65, s.top * 2.69);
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
        blocked: land?.blocked,
        goal,
        stops: land?.stops,
        turn,
        zoom,
        pitch,
      };
    },
  };
})();
