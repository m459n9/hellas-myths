"use strict";
// Library II.5.10. The three bodies share a single waist. The shield pattern
// is a timing challenge, with one fatal shot when the guard is gone.
const geryon = (() => {
  const phases = ["volley", "thrust", "cross"];
  function setPhase(r, name, seconds) {
    r.phase = name;
    r.span = r.left = seconds;
  }
  function prepare() {
    if (g.kind !== "herd") return;
    const max = save.hard ? 4 : 3;
    const bodies = ["troyan", "ares", "deiphobus"].map((role, i) => ({
      ...pointAt(-3.7, -0.7, role, 3.55),
      showRole: role,
      label: "Герион",
      hit: 0,
      side: i - 1,
    }));
    const boss = bodies[1];
    Object.assign(boss, { hp: max, max });
    g.foes = [boss];
    g.decor.push(bodies[0], bodies[2]);
    g.geryon = {
      boss,
      bodies,
      round: 0,
      aim: null,
      shot: null,
      hard: !!save.hard,
    };
    setPhase(g.geryon, "guard", 1.65);
    g.stageTitle = step.title;
  }
  function aim(r) {
    const a = r.boss,
      dx = p.x - a.x,
      dy = p.y - a.y,
      angle = Math.atan2(dy, dx);
    r.aim = pos(p.x, p.y);
    r.kind = phases[r.round++ % phases.length];
    const spread = r.kind === "cross" ? 0.42 : 0.27;
    r.lines = (r.kind === "thrust" ? [0] : [-1, 0, 1]).map((i) => {
      const theta = angle + spread * i;
      return { x: Math.cos(theta), y: Math.sin(theta) };
    });
    r.radius = r.kind === "volley" ? 2.7 : r.kind === "thrust" ? 1.7 : 1.14;
    if (r.hard) r.radius += 0.24;
    setPhase(r, "warn", r.hard ? 0.88 : 1.26);
    fx("low");
  }
  function inDanger(r) {
    if (r.kind === "volley") return dist(r.aim, p) <= r.radius;
    const dx = p.x - r.boss.x,
      dy = p.y - r.boss.y;
    return (
      r.lines.some(
        ({ x, y }) =>
          dx * x + dy * y >= 0 && Math.abs(dx * y - dy * x) <= r.radius,
      ) || dist(r.boss, p) < 1.5
    );
  }
  function hit() {
    const r = g.geryon;
    if (r.shot || r.phase === "fall") return;
    const open = r.phase === "open";
    p.face = Math.sign(r.boss.x - p.x) || 1;
    const span = clamp(dist(p, r.boss) * 0.03, 0.16, 0.38);
    r.shot = { open, span, left: span, x: p.x, y: p.y };
    if (open) setPhase(r, "shot", span);
    else p.cool = 0.55;
  }
  function impact(r) {
    const a = r.boss;
    const open = r.shot.open;
    r.shot = null;
    if (!open) {
      fx("bell");
      explode(a, "#ffd483", 5);
      if (!r.warned) {
        r.warned = true;
        tip("Стрела отскочила. Стреляйте по сигналу после удара.");
      }
      return;
    }
    a.hp--;
    a.hit = 0.22;
    fx("hit");
    shake = Math.max(shake, 0.15);
    explode(a, "#ffda81", 18);
    if (!a.hp) {
      setPhase(r, "fall", 0.94);
      return;
    }
    g.callouts.push({
      x: a.x,
      y: a.y,
      text: "Щит сбит",
      color: "#ffe299",
      age: 0,
    });
    setPhase(r, "guard", r.hard ? 0.52 : 0.76);
  }
  function tick() {
    const r = g.geryon;
    r.left -= dt;
    r.boss.hit = Math.max(0, r.boss.hit - dt);
    if (r.shot && (r.shot.left -= dt) <= 0) impact(r);
    if (r.left > 0) return;
    switch (r.phase) {
      case "guard":
        return aim(r);
      case "warn":
        const struck = inDanger(r) && !p.guard && !save.easy;
        if (struck) hurt();
        if (r.kind === "volley") explode(r.aim, "#ff7551", 12);
        if (!active()) return;
        shake = Math.max(shake, 0.12);
        fx("swipe");
        if (struck && r.hard) {
          tip("Чтобы открыть щиты, уклонитесь от удара.");
          setPhase(r, "guard", 0.82);
        } else setPhase(r, "open", r.hard ? 0.69 : 1.18);
        break;
      case "open":
        setPhase(r, "guard", 0.54);
        break;
      case "fall":
        fallen(r);
        milestone("Стадо Гериона");
        objectiveCard();
        fx("win");
        break;
    }
  }
  // Each torso has its own skeleton from the cast library. Offset the three
  // hips locally in the common facing, splay the legs and fan out shoulders.
  function pose() {
    const r = g.geryon || g.geryonBody;
    if (!r) return;
    const a = r.boss,
      fall = r.phase === "fall" ? clamp(1 - r.left / r.span, 0, 1) : 0;
    const ease = fall * fall * (3 - 2 * fall);
    const angle = Math.atan2(p.x - a.x, p.y - a.y);
    if (!fall) {
      const goal =
        r.phase === "warn" ? Math.atan2(r.aim.x - a.x, r.aim.y - a.y) : angle;
      const old = r.yaw ?? goal;
      r.yaw =
        old +
        Math.atan2(Math.sin(goal - old), Math.cos(goal - old)) *
          (1 - Math.exp(-dt * 13));
    }
    const yaw = r.yaw ?? angle;
    const charge = r.phase === "warn" ? clamp(1 - r.left / r.span, 0, 1) : 0;
    const opened = r.phase === "open" || r.phase === "shot" || fall > 0;
    const release = opened
      ? r.phase === "open"
        ? clamp((r.span - r.left) * 6, 0, 1)
        : 1
      : 0;
    const hero = avatars.get(p)?.body;
    if (hero && (!p.running || r.shot) && !fall)
      hero.base.rotation.y = angle + pi;
    for (let i = 0; i < r.bodies.length; i++) {
      const actor = r.bodies[i],
        s = actor.side,
        body = avatars.get(actor)?.body;
      if (!body) continue;
      const { base, joints: J } = body;
      const offset = s * 0.68,
        fore = s === 0 ? 0.22 : -0.1;
      base.position.set(
        a.x + Math.cos(yaw) * offset + Math.sin(yaw) * fore,
        elevation(a.x, a.y) + 0.43 * ease,
        a.y - Math.sin(yaw) * offset + Math.cos(yaw) * fore,
      );
      base.rotation.set(-1.51 * ease, yaw, 0, "YXZ");
      // Sink the hip during the fall around its pivot, leaving all six legs visible.
      base.position.x += 1.56 * Math.sin(yaw) * ease;
      base.position.z += 1.56 * Math.cos(yaw) * ease;
      J.torso.rotation.z = -s * (0.67 + 0.034 * Math.sin(t * 3 + s));
      J.torso.rotation.y = s * 0.25;
      J.torso.rotation.x = 0.08 - 0.18 * charge + 0.33 * release - 0.37 * a.hit;
      J.head.rotation.z = s * 0.41;
      J.head.rotation.y = -s * 0.19 + 0.09 * Math.sin(t * 2 + i);
      for (const side of ["L", "R"]) J["hip" + side].rotation.z += s * 0.24;
      J.armR.rotation.x -= charge * 1.27 + 0.72 * release;
      J.armR.rotation.z += s * 0.33;
      J.elbowR.rotation.x -= 0.42 * charge;
      J.armL.rotation.z -= release * 0.71;
      J.armL.rotation.x -= 0.25 * (1 - release);
      J.elbowL.rotation.x += release * 0.52;
      J.toolR.rotation.x += charge * 0.56 + release * 1.11;
      const shieldIndex = i === 1 ? 2 : i === 0 ? 0 : 1;
      J.toolL.visible = a.hp > 0 && shieldIndex >= a.max - a.hp;
      body.mat.emissive.setRGB(
        a.hit * 2.5 + 0.11 * charge,
        0.012 + release * 0.04,
        0.016,
      );
    }
  }
  function danger(r) {
    const a = r.boss,
      w = r.radius,
      q = 1 - r.left / r.span;
    const fill = "rgba(220,28,45," + (0.17 + 0.33 * q) + ")",
      edge = "#ff9985";
    const xy = (x, y) => screen(x, y, 0.07);
    if (r.kind === "volley") {
      const ring = (radius) =>
        Array.from({ length: 49 }, (_, i) =>
          xy(
            r.aim.x + radius * Math.cos((i * pi) / 24),
            r.aim.y + radius * Math.sin((i * pi) / 24),
          ),
        );
      path(ring(w), edge, 3, fill);
      path(ring(w * (1 - q)), "#ffeead", 3);
      if (q > 0.55) {
        const f = (q - 0.55) / 0.45;
        for (const s of [-1, 0, 1]) {
          const at = (k) =>
            screen(
              a.x + (r.aim.x - a.x + s * 1.35) * k,
              a.y + (r.aim.y - a.y + s * 0.77) * k,
              2.48 * (1 - k) + Math.sin(pi * k) * 2.24,
            );
          const start = at(Math.max(0, f - 0.115)),
            end = at(f);
          path([start, end], dark, 7);
          path([start, end], "#ffd893", 3);
          glint(end.x, end.y, 8, "#fff0b7");
        }
      }
    } else
      for (const { x, y } of r.lines) {
        const at = (f, d) => xy(a.x + x * f - y * d, a.y + y * f + x * d);
        // Clip the end of each strip in world coordinates. A horizon crossing
        // would otherwise project a strip in front of the camera backwards.
        const span = Math.min(
          (Math.sign(x) * 20 - a.x) / x || Infinity,
          (Math.sign(y) * 11.45 - a.y) / y || Infinity,
        );
        path(
          [at(0, w), at(span, w), at(span, -w), at(0, -w), at(0, w)],
          edge,
          2,
          fill,
        );
        const f = clamp((q - 0.62) / 0.38, 0, 1);
        const targetDist = dist(a, r.aim);
        const u = at(0, 0),
          v = at(targetDist, 0);
        path([u, v], "#ffe08e80", 2);
        if (f > 0) {
          const pt = (k) =>
            screen(
              a.x + x * k * targetDist,
              a.y + y * k * targetDist,
              2.35 - 1.52 * k,
            );
          const start = pt(Math.max(0, f - 0.35)),
            end = pt(f);
          path([start, end], dark, 8);
          path([start, end], "#ffde80", 4);
          glint(end.x, end.y, 11, "#fff7d1");
        }
      }
  }
  function draw() {
    const r = g.geryon,
      a = r.boss;
    if (!active()) return;
    if (r.phase === "warn") danger(r);
    if (r.shot) {
      const f = 1 - r.shot.left / r.shot.span,
        at = (k) =>
          screen(
            r.shot.x + (a.x - r.shot.x) * k,
            r.shot.y + (a.y - r.shot.y) * k,
            1.5 + k + 0.45 * Math.sin(k * pi),
          );
      const front = at(f);
      path([at(Math.max(0, f - 0.2)), front], "#ffdf82", 4);
      glint(front.x, front.y, 8, white);
    }
    if (r.phase === "fall") return;
    const open = r.phase === "open",
      warning = r.phase === "warn",
      tone = open ? "#98f7d8" : warning ? "#ff9c83" : gold;
    const label = open
      ? "Стреляйте · J"
      : warning
        ? (r.kind === "volley"
            ? "Выйдите из круга"
            : r.kind === "thrust"
              ? "Уйдите в сторону"
              : "Между копьями") + " · Пробел"
        : r.phase === "shot"
          ? "Стрела в полёте"
          : a.max - a.hp === 3
            ? "Готовит выпад"
            : a.max - a.hp === 2
              ? "Последний щит"
              : "Щиты подняты";
    c.save();
    c.translate(0, 40);
    box(464, 543, 512, 78, 17, "#170e26eb", tone, 2);
    text("Герион", 542, 570, 22, gold, "Title");
    for (let i = 0; i < a.max; i++)
      dot(509 + 22 * i, 596, 7, i < a.hp ? "#ff725c" : "#6e4d59", gold, 1.2);
    text(label, 783, 571, 21, tone);
    box(626, 592, 312, 8, 4, "#654051");
    const amount = warning ? 1 - r.left / r.span : r.left / r.span;
    box(626, 592, 312 * clamp(amount, 0, 1), 8, 4, tone);
    c.restore();
  }
  function fallen(r) {
    setPhase(r, "fall", 0.94);
    r.left = 0;
    r.boss.hp = 0;
    g.foes = [];
    g.decor.push(r.boss);
    g.geryonBody = r;
    g.geryon = null;
    goal("Герион пал. Подгоните обеих коров к воротам справа");
  }
  return { prepare, hit, tick, pose, draw, fallen };
})();
