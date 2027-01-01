"use strict";
// A fork is a place to walk through. A second visit can follow the other witness.
const side = (() => {
  const host = $("roads"),
    memo = () => (save.forks ??= {});
  let idx,
    story,
    stage,
    hero,
    points,
    phase,
    choice,
    goal,
    near,
    activePuzzle,
    born,
    progress,
    values,
    focus;
  const id = (j) => 2 * idx + j,
    checked = (j) => !!memo()[id(j)];
  function clear() {
    keys.clear();
    stage?.dispose();
    stage = null;
    host.onpointerdown = null;
    goal = null;
    c.clearRect(0, 0, W, H);
  }
  function list() {
    clear();
    phase = "list";
    host.className = "roadPanel";
    host.innerHTML = `<div class="cap">ДЕСЯТЬ ПОБОЧНЫХ ЗАДАНИЙ　·　${Object.values(memo()).filter(Boolean).length} / 10</div><h2>На перепутье</h2><p>Выберите, чью историю прожить. На развилке можно вернуться и увидеть другую сторону события.</p>
 <div class="routes">${forks.map((f, i) => `<button data-fork="${i}" class="roadCard"><img src="${file(f.bg + ".webp")}"><small>ГЛАВА ${roman(f.ch - 1)} · ${f.player}</small><strong>${f.title}</strong><span>${f.branches.map((b, j) => (memo()[i * 2 + j] ? "✓ " : "") + b[0]).join("<br>")}</span><b>К развилке　›</b></button>`).join("")}</div>
 <div class="row"><button onclick="roads.open()">Все путешествия</button><button onclick="roads.close()">Вернуться　×</button></div>`;
    host
      .querySelectorAll("[data-fork]")
      .forEach((b) => (b.onclick = () => start(+b.dataset.fork)));
  }
  function top() {
    return '<button class="roadExit" onclick="side.list()">‹　Все развилки</button>';
  }
  function start(i) {
    clear();
    idx = i;
    story = forks[i];
    phase = "intro";
    host.className = "inRoad";
    stage = trailStage("side", story.land, 42);
    hero = stage.person(story.role, 21, 0, 1, 2.8);
    stage.add("crossroads", 21, -3.7, 0.67);
    points = story.branches.map((b, j) => {
      const x = j ? 39 : 3,
        dir = j ? 1 : -1;
      const person = stage.person(b[1], x + dir * 1.85, -0.78, -dir, 2.77);
      const obj = stage.add(
        b[3],
        x,
        1.26,
        b[3] === "gate" ? 0.56 : b[3] === "rock" ? 0.89 : 1,
        0.25,
      );
      const extra = [];
      if (b[5] === "wall") {
        obj.position.z = -4.7;
        obj.scale.setScalar(0.84);
      }
      if (b[5] === "helm") {
        obj.visible = false;
        obj.position.z = 0.56;
      }
      if (b[5] === "bed") obj.position.z = 0.25;
      if (b[5] === "sluice") extra.push(stage.add("cow", x - 3, -2));
      if (b[5] === "field")
        for (let m = 0; m < 5; m++)
          extra.push(stage.add("corn", x - 3 + m * 1.09, 2.1, 0.04));
      if (b[5] === "wall") extra.push(stage.add("figTree", x - 3, -2.8, 0.77));
      if (b[5] === "bed") extra.push(stage.add("olive", x + 3, -2.8, 0.66));
      if (b[5] === "beat")
        extra.push(stage.person("cureteEast", x + 4, -2, -1, 2.55));
      if (b[5] === "hydra") extra.push(stage.add("deadwood", x - 2, -1, 0.9));
      if (b[5] === "torch") extra.push(stage.add("brazier", x - 3, -1, 0.78));
      return { x, person, obj, extra, dir, base: obj.scale.x };
    });
    focus = 21;
    hero.gesture = 0.52;
    dialog(
      story.player,
      story.title,
      story.intro,
      "Авторская сцена по мотивам мифа · " + story.source,
      "Выйти на дорогу",
      walk,
    );
  }
  function dialog(speaker, title, body, note, action, fn) {
    keys.clear();
    hero.running = false;
    goal = null;
    hero.a.monologue = speaker === story.player;
    for (const pt of points)
      pt.person.a.monologue = phase === "talk" && pt === points[choice];
    host.innerHTML =
      top() +
      `<div class="roadStory"><div><small>${speaker}　·　Глава ${roman(story.ch - 1)}</small><h2>${title}</h2><p>${body}</p><strong>${note}</strong></div><button class="primary" id="sideGo">${action}　›</button></div>`;
    $("sideGo").onclick = fn;
    if (phase === "answer" || phase === "outcome")
      album.sideScene(1, id(choice));
  }
  function walk() {
    hero.a.monologue = false;
    for (const pt of points) pt.person.a.monologue = false;
    phase = "walk";
    near = -1;
    hero.gesture = 0;
    goal = null;
    keys.clear();
    host.innerHTML =
      top() +
      `<div id="rTop"><small>${story.player}　·　Глава ${roman(story.ch - 1)}</small><strong>${story.title}</strong></div>
 <div class="forkBar">${story.branches.map((b, j) => `<button data-way="${j}"><small>${j ? "Направо　→" : "←　Налево"}　 ${checked(j) ? "✓" : ""}</small>${b[0]}</button>`).join("")}</div>
 <div id="forkHint"></div><button id="forkUse" hidden></button>`;
    for (const btn of host.querySelectorAll("[data-way]"))
      btn.onclick = () => {
        goal = +btn.dataset.way;
      };
    $("forkUse").onclick = interact;
    host.onpointerdown = (e) => {
      if (phase !== "walk" || e.target !== host) return;
      const pt = point(e);
      if (
        near !== -1 &&
        Math.abs(pt.x - stage.project(points[near].x, 0).x) < 170
      )
        interact();
      else goal = pt.x < stage.project(hero.x, 0).x ? 0 : 1;
    };
  }
  function interact() {
    if (near < 0) return;
    choice = near;
    phase = "talk";
    const b = story.branches[choice],
      pt = points[choice];
    pt.person.gesture = 1;
    hero.dir = pt.dir;
    dialog(
      b[2],
      b[0],
      b[6],
      "Предмет рядом · " + b[4],
      "Взяться за дело",
      task,
    );
  }
  const rules = {
    wrap: [
      "Сверните пелёнки",
      "Закройте сначала бока камня, затем закрепите ткань поперёк.",
      ["Левый край", "Правый край", "Перевязь"],
    ],
    beat: [
      "Перекличка щитов",
      "Отвечайте на вспышку бронзы. Нужно три удара, пропуск не отнимает успех.",
      ["Ударить в щит"],
    ],
    torch: [
      "Свет на дороге",
      "Сведите лучи обоих факелов к дороге в центре.",
      ["Повернуть левый", "Повернуть правый"],
    ],
    field: [
      "Возвращение весны",
      "Коснитесь каждой борозды. Пробуждаются и соседние семена. Осветите все пять.",
      ["I", "II", "III", "IV", "V"],
    ],
    hydra: [
      "Не дать вырасти снова",
      "Срубите голову и сразу прижгите рану. Два удара подряд дадут новый росток.",
      ["Меч", "Головня"],
    ],
    sluice: [
      "Изменить русло",
      "Откройте выход из двора, затем впустите обе реки. Иначе вода затопит стойла.",
      ["Алфей", "Пеней", "Выход"],
    ],
    wall: [
      "Уязвимый участок",
      "Передвиньте дозор к смоковнице и закрепите пост. Люди должны охранять подход с обеих сторон дерева.",
      ["←", "Поставить дозор", "→"],
    ],
    helm: [
      "Успокоить ребёнка",
      "Придержите гребень, снимите шлем, затем протяните руки ребёнку.",
      ["Удержать гребень", "Снять шлем", "Обнять сына"],
    ],
    scar: [
      "На ощупь",
      "Проведите ладонью от стопы вверх до старой раны. Проверьте место выше колена.",
      ["Ниже", "Коснуться", "Выше"],
    ],
    bed: [
      "Неподвижная ножка",
      "Пробуйте поднять углы ложа. Найдите ножку, которая не поддаётся, и исследуйте её.",
      ["I", "II", "III", "IV", "Осмотреть"],
    ],
  };

  function task() {
    points[choice].person.a.monologue = false;
    phase = "task";
    const b = story.branches[choice];
    activePuzzle = b[5];
    const [title, help, buttons] = rules[activePuzzle];
    born = t;
    progress = 0;
    values = [0, 0, 0, 0, 0];
    values[4] = activePuzzle === "bed" ? -1 : 0;
    host.innerHTML =
      top() +
      `<div class="forkTask"><small>${b[4]}　·　${story.player}</small><h2>${title}</h2><div>${help}</div><div id="forkDisplay"></div><div class="row">${buttons.map((v, i) => `<button data-step="${i}">${i + 1}　${v}</button>`).join("")}</div><div id="feedback" aria-live="polite">Выбирайте мышью или цифрами　·　Esc к развилке</div></div>`;
    for (const btn of host.querySelectorAll("[data-step]"))
      btn.onclick = () => move(+btn.dataset.step);
    draw();
  }
  function lit() {
    return (t - born) % 1.65 < 0.85;
  }
  function draw() {
    const v = values,
      p = progress;
    const dots = (n) =>
      Array.from({ length: n }, (_, i) => (i < p ? "◆" : "◇")).join("　");
    const line = (arr) =>
      arr.map((s, i) => (i === p ? "【" + s + "】" : s)).join("　");
    const text = {
      wrap: [v[0] ? "▰" : "◁", "◆", v[1] ? "▰" : "▷"].join("　"),
      beat: (lit() ? "◉　Удар!" : "◯　Слушайте") + "　　 " + dots(3),
      torch:
        ["↑", "↗", "→", "↓"][v[0]] + "　　 ◆ 　　" + ["↑", "↖", "←", "↓"][v[1]],
      field: v.map((n) => (n ? "✦" : "·")).join("　　 "),
      hydra: dots(3) + (v[0] ? "　　Рана открыта" : "　　Голова"),
      sluice: ["Алфей", "Пеней", "Двор"]
        .map((s, j) => s + (v[j] ? " ≋" : " ▣"))
        .join("　　 "),
      wall: line([
        "Стена",
        v[1] ? "⚑" : "Пост",
        "Дерево",
        v[3] ? "⚑" : "Пост",
        "Башня",
      ]),
      helm: ["Шлем на голове", "Гребень неподвижен", "Шлем на земле"][p],
      scar: line(["Стопа", "Голень", "Колено", "Бедро", "Пояс"]),
      bed: v
        .slice(0, 4)
        .map((n, j) => (n ? (j === 2 ? "▣" : "↑") : "◇"))
        .join("　　 "),
    }[activePuzzle];
    if ($("forkDisplay").textContent !== text)
      $("forkDisplay").textContent = text;
  }
  function move(n) {
    if (phase !== "task" || n >= rules[activePuzzle][2].length) return;
    let ok = false,
      hint = "";
    const v = values,
      pt = points[choice];
    hero.a.swing = 0.31;
    hero.gesture = 0.44;
    pt.person.gesture = 0.2;
    switch (activePuzzle) {
      case "wrap":
        if (n < 2) {
          v[n] = 1;
          pt.obj.rotation.y += 0.7;
        } else if (v[0] && v[1]) {
          pt.obj.visible = false;
          pt.obj = stage.add("wrapped", pt.x, 1.26, 1.33);
          ok = true;
        } else hint = "Из ткани ещё виден камень.";
        break;
      case "beat":
        if (lit()) {
          born = t - 0.89;
          pt.person.a.swing = 0.34;
          pt.extra[0].a.swing = 0.34;
          ok = ++progress === 3;
        } else hint = "Дождитесь сигнала «Удар!»";
        break;
      case "torch":
        v[n] = (v[n] + 1) % 4;
        [pt.obj, pt.extra[0]][n].rotation.z = (n ? 1 : -1) * v[n] * 0.16;
        ok = v[0] === 2 && v[1] === 2;
        break;
      case "field":
        for (let j = Math.max(n - 1, 0); j <= Math.min(4, n + 1); j++) {
          v[j] = 1 - v[j];
          pt.extra[j].scale.setScalar(v[j] ? 1.34 : 0.04);
        }
        ok = v.every(Boolean);
        if (!ok && v.some(Boolean))
          hint =
            "Если запутались, начните заново через Esc. Подсказка для чистого поля — II и V.";
        break;
      case "hydra":
        if (n && v[0]) {
          v[0] = 0;
          ok = ++progress === 3;
          pt.extra[0].scale.y *= 0.65;
        } else if (n) hint = "Сначала нужен удар мечом.";
        else if (v[0]) {
          hint = "Новая голова! Нужен огонь.";
          progress = Math.max(0, progress - 1);
        } else v[0] = 1;
        break;
      case "sluice":
        if (n !== 2 && !v[2]) hint = "Двор заперт. Вода не сможет уйти.";
        else {
          v[n] = 1;
          pt.obj.position.y = -0.41 * v.filter(Boolean).length;
          ok = v[0] && v[1] && v[2];
        }
        break;
      case "wall":
        if (n !== 1) progress = clamp(progress + n - 1, 0, 4);
        else if (progress !== 1 && progress !== 3)
          hint = "Нужен подход рядом с деревом.";
        else if (!v[progress]) {
          v[progress] = 1;
          stage.person(
            progress === 1 ? "envoy" : "hero",
            pt.x + (progress === 1 ? -4.4 : -1.9),
            -1.9,
            1,
            2.35,
          );
          ok = v[1] && v[3];
        }
        break;
      case "helm":
        if (n === progress) {
          progress++;
          if (progress === 2) {
            hero.rig.joints.head.geometry = rigGeometry("troyan", [
              "warrior",
              "lockscurly",
              "trim",
            ]);
            hero.rig.joints.toolR.visible = false;
            pt.obj.visible = true;
            pt.obj.rotation.z = -0.54;
            pt.obj.scale.setScalar(0.56);
          }
          ok = progress === 3;
        } else hint = "Ребёнок всё ещё боится движения гребня.";
        break;
      case "scar":
        if (n === 1) {
          ok = progress === 3;
          if (!ok)
            hint = "Здесь кожа гладкая. Вспомните, куда пришёлся удар клыка.";
        } else progress = clamp(progress + n - 1, 0, 4);
        break;
      case "bed":
        if (n < 4) {
          v[n] = 1;
          v[4] = n;
          pt.obj.rotation.z = n === 2 ? 0 : 0.084 * (n % 2 ? 1 : -1);
          hint =
            n === 2
              ? "Не шелохнулась. Осмотрите опору."
              : "Этот угол поддаётся.";
        } else {
          ok = v[4] === 2;
          hint = "Попробуйте другой угол.";
        }
        break;
    }
    if (ok) return finish();
    fx(hint ? "low" : "bell");
    $("feedback").textContent = hint || "Продолжайте　·　Esc к развилке";
    draw();
  }
  function finish() {
    phase = "answer";
    memo()[id(choice)] = true;
    write();
    fx("win");
    const b = story.branches[choice];
    const pt = points[choice];
    pt.obj.rotation.z = 0;
    hero.gesture = 0.91;
    pt.person.gesture = 0;
    dialog(
      story.player,
      b[0],
      b[7],
      "Реплики написаны для игры. Действия с предметами условны.",
      "Чем всё кончилось",
      () => {
        phase = "outcome";
        hero.gesture = 0;
        pt.person.gesture = 0.44;
        dialog(
          "После встречи",
          b[0],
          b[8],
          story.source,
          checked(1 - choice) ? "Все развилки" : "Другая дорога",
          checked(1 - choice)
            ? list
            : () => {
                walk();
                goal = 1 - choice;
              },
        );
      },
    );
  }
  function frame() {
    if (!stage) return;
    if (phase === "walk") {
      const mx =
        Number(keys.has("KeyD") || keys.has("ArrowRight")) -
        Number(keys.has("KeyA") || keys.has("ArrowLeft"));
      const mz =
        Number(keys.has("KeyS") || keys.has("ArrowDown")) -
        Number(keys.has("KeyW") || keys.has("ArrowUp"));

      if (goal !== null && Math.abs(points[goal].x - hero.x) < 3.3) goal = null;
      const dx = mx;
      hero.x = clamp(hero.x + dx * dt * 6.53, 4.55, 37.45);
      hero.z = clamp(hero.z + mz * dt * 5, -2.05, 2.25);
      hero.running = !!(dx || mz);
      if (dx) hero.dir = dx;
      near = points.findIndex((p) => Math.abs(p.x - hero.x) < 3.3);
      const label =
        goal !== null
          ? goal
            ? "Идите вправо　·　D / →"
            : "Идите влево　·　A / ←"
          : near < 0
            ? "Выберите направление　·　WASD / стрелки"
            : story.branches[near][2] + "　·　" + story.branches[near][4];
      if ($("forkHint").textContent !== label) {
        $("forkHint").textContent = label;
        $("forkUse").hidden = near < 0;
        $("forkUse").textContent = "Заговорить　E";
      }
      for (const p of points)
        p.person.gesture = Math.abs(p.x - hero.x) < 5 ? 0.5 : 0;
    }
    if (phase === "task" && activePuzzle === "beat") draw();
    stage.lower = phase === "task" ? 1.48 : phase === "walk" ? 0 : 0.88;
    const target =
      phase === "walk"
        ? hero.x + 1.95 * hero.dir
        : phase === "intro"
          ? 21
          : points[choice].x;
    focus += (target - focus) * (1 - Math.exp(-5 * dt));
    const close = phase !== "walk";
    stage.render(focus - (close ? 1.34 : 3.7), close);
    c.clearRect(0, 0, W, H);
    if (phase === "walk")
      for (let j = 0; j < 2; j++) {
        const p = points[j],
          v = stage.project(p.x, -1, 3.48);
        if (v.x < 70 || v.x > 1370) continue;
        const text = story.branches[j][2] + (checked(j) ? "　✓" : "");
        c.save();
        c.font = "22px Text";
        c.textAlign = "center";
        const w = c.measureText(text).width + 38;
        c.fillStyle = "#211832e8";
        c.beginPath();
        c.roundRect(v.x - w / 2, v.y - 24, w, 41, 15);
        c.fill();
        c.fillStyle = "#ffdf92";
        c.fillText(text, v.x, v.y + 4);
        c.restore();
      }
  }
  function key(k) {
    if (k === "Escape") {
      if (phase === "list") roads.open();
      else if (phase === "task") start(idx);
      else list();
      return;
    }
    if (phase === "task" && /^Digit[1-5]$/.test(k)) return move(+k.at(-1) - 1);
    if (phase === "walk") {
      keys.add(k);
      if (["KeyE", "Enter", "Space"].includes(k)) interact();
      return;
    }
    if (["KeyE", "Enter", "Space"].includes(k))
      (
        $("sideGo") || document.activeElement?.closest("#roads button")
      )?.click();
  }
  return {
    list,
    start,
    clear,
    frame,
    key,
    music: () =>
      phase === "task" && [0, 2].includes(idx)
        ? "pursuit"
        : idx === 1 || idx === 3
          ? "shades"
          : "homecoming",
    get status() {
      return { phase, choice, hero, near, activePuzzle };
    },
  };
})();
