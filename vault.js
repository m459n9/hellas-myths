"use strict";
// The Hesperides. Positions, time and balance are in simulation units.
// A rest point is written after every apple, never while the sky is falling.
const vault = (() => {
  const trees = [
      [3, 0.6],
      [6.5, 2.4],
      [4.4, 4.8],
    ],
    base = pos(-1, 2);
  function prepare(saved) {
    if (g.kind !== "vault") return;
    g.memory = null;
    const titan = {
      ...pointAt(base.x, base.y, "atlasTitan", 3.15),
      label: "Атлант",
    };
    g.friends.push(titan);
    for (const [x, y] of trees)
      g.decor.push({
        ...pointAt(x + 2.08, y - 2.65, "appleTree"),
        scale: 0.82,
      });
    const v = (g.vault = {
      titan,
      support: false,
      fruit: 0,
      elapsed: 0,
      tilt: 0,
      target: 0,
      strain: 0,
      leg: 0,
      transfer: 0,
    });
    if (saved?.support) {
      Object.assign(v, saved);
      Object.assign(titan, saved.at);
      position(v);
      sync(v);
    }
  }
  function snapshot() {
    const v = g.vault;
    if (!v?.support) return;
    const { titan, ...s } = v;
    return { ...s, at: pos(titan.x, titan.y) };
  }
  function sync(v) {
    $("keys").hidden = true;
    goal(
      v.transfer
        ? "Передайте свод Атланту"
        : v.fruit === 3
          ? "Удержите небо, пока Атлант возвращается"
          : "Ведите звезду за светлой полосой · A и D",
    );
  }
  function position(v) {
    Object.assign(p, { x: -2.65, y: 2, roll: 0, running: false, face: 1 });
    orbit = 0;
  }
  function use() {
    const v = g.vault;
    if (v.support) return;
    if (dist(p, v.titan) > 2.6)
      return tip("Встаньте рядом с Атлантом и нажмите E");
    position(v);
    v.support = true;
    sync(v);
    checkpoint();
    fx("bell");
  }
  const offer =
    "Отдохну ещё немного. Сам отнесу их Эврисфею. А ты пока постой здесь.";
  function ask() {
    const v = g.vault;
    decision(
      "Слово титана",
      "Атлант прижимает яблоки к груди. «" + offer + "»",
      [
        "Отправить Атланта к царю. Пусть назовёт моё имя.",
        "Согласиться, но попросить о короткой передышке.",
        "Потребовать, чтобы он немедленно вернул долг.",
      ],
      1,
      () => {
        v.transfer = 0.001;
        sync(v);
        tell(step.after.split("|")[1]);
      },
    );
  }
  function tick() {
    const v = g.vault;
    if (!v.support) return;
    if (v.transfer) {
      v.transfer = Math.min(1, v.transfer + dt * 0.55);
      if (v.transfer === 1) succeed(step.after.split("|").slice(2).join("|"));
      return;
    }
    const input =
      Number(keys.has("KeyD") || keys.has("ArrowRight")) -
      Number(keys.has("KeyA") || keys.has("ArrowLeft"));
    v.elapsed += dt;
    const q = v.elapsed;
    v.tilt = clamp(v.tilt + input * dt * 1.62, -1, 1);
    v.target = 0.68 * Math.sin(q * 0.94) + 0.18 * Math.sin(q * 2.12);
    const err = Math.abs(v.tilt - v.target);
    const ok = err < (save.easy ? 0.39 : 0.225);
    v.strain = clamp(
      v.strain + dt * (ok ? -0.67 : err > 0.46 ? 0.45 : 0.11),
      0,
      1,
    );
    if (v.strain >= 1) {
      if (!save.easy) {
        v.leg = 0;
        v.tilt = v.target;
        shake = 0.18;
        fx("low");
        tip("Свод качнулся! Снова поймайте звезду. Яблоки у Атланта.");
      }
      v.strain = 0;
    }
    // Each crossing needs continuous adjustment. Standing still cannot
    // accumulate isolated instants of perfect balance into a victory.
    v.leg = clamp(v.leg + dt * (ok ? 0.23 : err > 0.44 ? -0.5 : -0.045), 0, 1);
    const at = v.fruit ? trees[v.fruit - 1] : [base.x, base.y];
    const to = trees[v.fruit] || [base.x, base.y];
    const f = v.leg;
    Object.assign(v.titan, {
      x: at[0] + (to[0] - at[0]) * f,
      y: at[1] + (to[1] - at[1]) * f,
    });
    if (f < 1) return;
    if (v.fruit < 3) {
      v.fruit++;
      v.leg = 0;
      v.strain = 0;
      explode(v.titan, gold, 14);
      fx("bell");
      sync(v);
      checkpoint();
    } else {
      v.illustrated = true;
      tell(album.award("") + "|" + step.after.split("|")[0], ask);
    }
  }
  function pose(a, J, delta) {
    const v = g.vault;
    if (!v || (a !== p && a !== v.titan)) return;
    const hero = a === p,
      raised = hero
        ? v.support
          ? 1 - v.transfer
          : 0
        : v.support
          ? v.transfer
          : 1;
    const w = (a.brace =
      (a.brace ?? raised) +
      (raised - (a.brace ?? raised)) * (1 - Math.exp(-dt * 7)));
    const tilt = (v.target - v.tilt) * 0.19;
    const carrying = hero ? v.transfer > 0.65 : v.transfer <= 0.65;
    J.fruit0.visible = carrying && v.fruit >= 1;
    J.fruit1.visible = carrying && v.fruit >= 2;
    J.fruit2.visible = carrying && v.fruit >= 3;
    if (carrying && v.fruit) {
      J.elbowR.rotation.x = -1.53;
      J.armR.rotation.x = -0.46;
    }
    if (w < 0.001) return;
    J.torso.rotation.x +=
      w * (0.19 + v.strain * 0.19 + 0.018 * Math.sin(6 * t));
    J.torso.rotation.z += tilt * w;
    J.head.rotation.x -= 0.33 * w;
    for (const s of [-1, 1]) {
      const side = s > 0 ? "R" : "L";
      const blend = (obj, x, y, z) => {
        for (const [i, k] of ["x", "y", "z"].entries())
          obj.rotation[k] += ([x, y, z][i] - obj.rotation[k]) * w;
      };
      blend(
        J["arm" + side],
        -3.18 + 0.055 * Math.sin(t * 7 + s),
        s * 0.06,
        -s * 0.32,
      );
      blend(J["elbow" + side], -0.44, 0, s * 0.48);
      blend(J["hip" + side], -0.38 - v.strain * 0.24, 0, s * 0.31);
      blend(J["knee" + side], 0.64 + 0.36 * v.strain, 0, 0);
    }
    J.hip.position.y -= w * (0.082 + 0.09 * v.strain);
  }
  function fruit(spec) {
    const nodes = spec.nodes.map((n) =>
      n[0] === "toolR" ? [...n.slice(0, 5), [], n[6]] : n,
    );
    for (let i = 0; i < 3; i++)
      nodes.push([
        "fruit" + i,
        "toolR",
        i === 2 ? 0 : i ? 0.18 : -0.18,
        0,
        i === 2 ? 0.25 : 0,
        ["apple"],
        [1.36, 1.36, 1.36],
      ]);
    return { ...spec, item: "-", nodes };
  }
  function draw() {
    const v = g.vault;
    const r = v.support ? Math.min(1, v.elapsed * 2) * (1 - v.transfer) : 0;
    const palms = (actor) => {
      const joints = avatars.get(actor)?.body?.joints;
      if (!joints) return [];
      return [joints.toolR, joints.toolL].map((j) => {
        const hand = j.getWorldPosition(new T.Vector3()).project(view);
        return pos((1 + hand.x) * 720, (1 - hand.y) * 405);
      });
    };
    const a = screen(base.x, base.y, 3.77),
      b = screen(p.x, p.y, 3.06 - v.strain * 0.19);
    const hands = palms(v.support && v.transfer < 0.5 ? p : v.titan).sort(
      (a, b) => a.x - b.x,
    );
    const contact =
      hands.length === 2 && (!v.support || r > 0.98 || v.transfer > 0.97);
    const blend = contact
      ? clamp((hands[1].x - hands[0].x - 24) / 45, 0, 1)
      : 0;
    const x = a.x + (b.x - a.x) * r;
    const height = a.y + (b.y - a.y) * r;
    const y = blend
      ? height + ((hands[0].y + hands[1].y) / 2 + 1 - height) * blend
      : height;
    let angle = (v.tilt - v.target) * 0.16 * r;
    if (blend)
      angle +=
        (clamp(
          Math.atan2(hands[1].y - hands[0].y, hands[1].x - hands[0].x),
          -0.28,
          0.28,
        ) -
          angle) *
        blend;
    if (contact)
      for (const hand of hands) {
        const end = pos(
          hand.x,
          y - (hand.x - x) ** 2 * 0.00024 + (hand.x - x) * Math.tan(angle),
        );
        const shade = c.createLinearGradient(0, end.y, 0, hand.y + 1);
        shade.addColorStop(0, "#90d7ff4d");
        shade.addColorStop(1, "#ffd77dc4");
        path(
          [pos(end.x - 33, end.y), hand, pos(end.x + 33, end.y)],
          "#ffdf940f",
          1,
          shade,
        );
        halo(hand.x, hand.y, 38, "#ffbd5aa3");
        glint(hand.x, hand.y, 10, gold);
      }

    c.save();
    c.translate(x, y);
    c.rotate(angle);
    const grad = c.createLinearGradient(0, -246, 0, 0);
    grad.addColorStop(0, "#0c112eec");
    grad.addColorStop(0.78, "#243976dd");
    grad.addColorStop(1, "#76b5e04d");
    c.beginPath();
    c.moveTo(-2000, -1220);
    c.lineTo(2000, -1220);
    c.lineTo(2000, -960);
    c.quadraticCurveTo(0, 960, -2000, -960);
    c.closePath();
    c.fillStyle = grad;
    c.fill();
    c.strokeStyle = gold;
    c.lineWidth = 3;
    c.stroke();
    c.clip();
    for (let j = 0; j < 245; j++) {
      const u = ((j * 97 + t * 3) % 2400) - 1200,
        h = -((j * 113) % 490) - 6;
      glint(
        u,
        h,
        (j % 7) * 0.94 + 1 + Math.sin(t * 3 + j),
        j % 3 ? white : "#8dcafc",
      );
    }
    const points = [
      [-186, -85],
      [-134, -52],
      [-102, -100],
      [-38, -72],
      [16, -122],
      [75, -98],
      [131, -156],
    ].map(([x, y]) => pos(x, y + 6 * Math.sin(t * 0.73)));
    path(points, "#f6cd8070", 1.8);
    for (const q of points) {
      halo(q.x, q.y, 20, "#effaffbe");
      glint(q.x, q.y, 8, gold);
    }
    c.restore();
    halo(x, y, 86, "#ffd05393");
    if (!active()) return;
    if (!v.support) return indicator(v.titan, true);
    if (v.transfer) return;
    const tone = v.strain > 0.63 ? "#ff8772" : gold;
    box(389, 541, 662, 98, 24, "#120e23e8", tone);
    text(
      "Яблоки  " +
        v.fruit +
        " / 3     ·     " +
        (v.fruit === 3 ? "Путь обратно" : "В саду Гесперид") +
        "     ·     " +
        Math.round(v.leg * 100) +
        " %",
      720,
      566,
      21,
      tone,
    );
    box(460, 596, 520, 10, 5, "#604461");
    const width = 240 * (save.easy ? 0.39 : 0.225);
    box(
      720 + 240 * v.target - width,
      587,
      2 * width,
      28,
      10,
      "#318482d9",
      "#91ffe3",
    );
    glint(720 + 240 * v.tilt, 601, 16, white);
    text("A", 423, 601);
    text("D", 1017, 601);
    if (v.strain > 0.01) box(460, 625, 520 * v.strain, 4, 2, "#ff815f");
  }
  function help() {
    back = "field";
    setState("info");
    panel(
      "Золотые яблоки",
      "Одиннадцатый подвиг",
      "<p>Прометей посоветовал не идти в сад самому. Пока Атлант собирает три яблока, вместо него держите небо.</p><p>Встаньте рядом с титаном и нажмите E. Клавишами A и D или стрелками удерживайте звезду в бирюзовом окне. Чем дальше она от края окна, тем быстрее растёт красная полоса. Если потеряете равновесие, Атлант отступит к последнему дереву.</p><small>Псевдо-Аполлодор, «Мифологическая библиотека», II, 5, 11. Испытание равновесия придумано для игры.</small>",
      true,
    );
  }
  return { offer, prepare, snapshot, tick, pose, fruit, draw, help, use };
})();
