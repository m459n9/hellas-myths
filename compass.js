"use strict";
// A moving chart of the actual field. Distances are in world units. The
// camera rotates the world opposite to navigate()'s input transformation.
const compass = (() => {
  const keyName = "hellas-minimap";
  let visible = true,
    terrainMesh,
    encounter;
  try {
    visible = localStorage.getItem(keyName) !== "off";
  } catch {}
  const hint = document.createElement("span");
  hint.innerHTML = "<kbd>N</kbd> Мини-карта";
  $("keys").append(hint);

  function key(e) {
    if (
      !active() ||
      g.kind === "flight" ||
      e.code !== "KeyN" ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return false;
    e.preventDefault();
    if (!e.repeat) {
      visible = !visible;
      try {
        localStorage.setItem(keyName, visible ? "on" : "off");
      } catch {}
      tip(
        visible
          ? "Золото — цель　·　Красный — опасность　·　Бирюза — предание"
          : "Мини-карта скрыта　·　Показать снова — N",
      );
    }
    return true;
  }

  const chart = document.createElement("canvas"),
    q = chart.getContext("2d");
  chart.width = 660;
  chart.height = 480;
  const route = [];
  const rim = 69,
    ink = "#170e26",
    amber = "#ffdf80",
    coral = "#ff6372";
  function prepare() {
    // The same UV alignment as the plane in world.js. Resample only on
    // a terrain change, never re-render the 3D scene or advance its RNG.
    terrainMesh = ground;
    q.setTransform(12, 0, 0, 12, 330, 240);
    q.fillStyle = "#211a39";
    q.fillRect(-27.5, -20, 55, 40);
    const image = ground.material.map.image;
    const marsh = g.biome === "swamp" && g.kind === "hydra";
    const w = marsh ? 55 * 1.48 : 55,
      h = marsh ? 40 * 1.67 : 40;
    if (image?.width) q.drawImage(image, -w / 2, -h / 2, w, h);
    q.fillStyle = g.sea ? "#06294761" : "#1a143481";
    q.fillRect(-27.5, -20, 55, 40);
    // Dim the non-walkable strips, respecting the combat enclosures.
    let bounds = [-20, -11.45, 40, 22.9];
    if (g.kind === "hydra") bounds = [-13.6, -8.4, 27.2, 17.9];
    if (["boar", "cretanBull", "mares", "hippolyta"].includes(g.kind))
      bounds = [-14.5, -8.8, 29, 17.6];
    if (g.kind === "beast")
      bounds =
        g.biome === "den"
          ? [-9.3, -6.35, 18.6, 12.7]
          : [-11.5, -5.55, 23, 15.35];
    q.fillStyle = "#140f2c9e";
    q.beginPath();
    q.rect(-27.5, -20, 55, 40);
    q.rect(...bounds);
    q.fill("evenodd");
    q.lineWidth = 0.16;
    q.strokeStyle = "#ffdea899";
    q.strokeRect(...bounds);
    q.strokeStyle = "#fff1d326";
    q.lineWidth = 0.086;
    q.beginPath();
    for (let i = -25; i <= 25; i += 5) {
      q.moveTo(i, -20);
      q.lineTo(i, 20);
      q.moveTo(-27.5, i);
      q.lineTo(27.5, i);
    }
    q.stroke();
    for (const a of g.walls) {
      q.fillStyle = "#efbf89";
      q.strokeStyle = "#3e1e2c";
      q.lineWidth = 0.12;
      q.fillRect(a.x - a.w / 2, a.y - a.h / 2, a.w, a.h);
      q.strokeRect(a.x - a.w / 2, a.y - a.h / 2, a.w, a.h);
    }
  }

  function terrainLayer(scale) {
    c.save();
    c.beginPath();
    c.arc(0, 0, rim, 0, 2 * pi);
    c.clip();
    c.scale(scale, scale);
    c.translate(-p.x, -p.y);
    c.drawImage(chart, -27.5, -20, 55, 40);
    if (g.biome === "maze") {
      c.save();
      knossos.drawMap(c);
      c.restore();
    }
    if (g.kind === "herd") {
      c.lineWidth = 2 / scale;
      c.strokeStyle = amber;
      c.beginPath();
      c.moveTo(13, -11);
      c.lineTo(13, 11);
      c.stroke();
    }
    if (g.thread.length > 1) {
      path(g.thread, ink, 4 / scale);
      path(g.thread, "#ff785c", 2 / scale);
    } else if (route.length > 1) {
      c.setLineDash([0.15, 0.8]);
      path(route, "#fff8d994", 1.8 / scale);
      c.setLineDash([]);
    }
    for (const a of g.hazards) dot(a.x, a.y, 2.18, "#ee102859", coral, 0.14);
    for (const a of g.barrage?.stones || [])
      dot(a.x, a.y, 2.6, "#b12236aa", coral, 0.16);
    for (const a of g.vortex || [])
      dot(a.x, a.y, 2.9, "#270f38bd", coral, 0.19);
    for (const a of g.foes)
      if (a.wind > 0 && a.aim) path([a, a.aim], "#ff5a6483", 1.35);
    for (const a of g.shots)
      dot(a.x, a.y, 2.5 / scale, a.friendly ? amber : coral);
    for (const a of g.friends)
      dot(a.x, a.y, 2.9 / scale, "#b9ecff", ink, 1 / scale);
    c.restore();
  }

  function mark(a, scale, type) {
    if (!a || a === p || a.heard || a.cut) return;
    const x = (a.x - p.x) * scale,
      y = (a.y - p.y) * scale,
      d = Math.hypot(x, y);
    const enemy = type === "foe",
      story = type === "story",
      color = enemy ? coral : story ? "#65ffdc" : amber;
    c.save();
    if (d > rim - 8) {
      c.rotate(Math.atan2(y, x));
      c.translate(rim - 6, 0);
      path(
        [pos(-4, -5), pos(5, 0), pos(-4, 5), pos(-2, 0), pos(-4, -5)],
        ink,
        1.8,
        color,
      );
    } else {
      c.translate(x, y);
      if (enemy) {
        path(
          [pos(0, -5.6), pos(5.2, 4.5), pos(-5.2, 4.5), pos(0, -5.6)],
          ink,
          1.6,
          color,
        );
      } else if (story) {
        dot(0, 0, 4.2, color, ink, 1.8);
      } else {
        c.rotate(pi / 4);
        box(-4.3, -4.3, 8.6, 8.6, 1, color, ink, 1.8);
      }
    }
    c.restore();
  }
  function draw() {
    if (!visible || !active() || g.kind === "flight" || g.vault?.support)
      return;
    if (terrainMesh !== ground) prepare();
    if (encounter !== g) {
      encounter = g;
      route.length = 0;
    }
    if (!route.length || dist(p, route.at(-1)) > 0.42) {
      if (route.length && dist(p, route.at(-1)) > 3) route.length = 0;
      route.push(pos(p.x, p.y));
      if (route.length > 30) route.shift();
    }

    const scale = clamp(zoom, 0.76, 1.55) * (g.biome === "maze" ? 6.25 : 4.95);
    c.save();
    c.translate(115, 712);
    // Keep the inspection text and touch buttons accessible.
    if (!$("inspect").hidden) {
      c.translate(-12, 17);
      c.scale(0.72, 0.72);
    }
    c.lineJoin = "round";
    c.lineCap = "round";
    dot(0, 0, 81, ink, "#180d26c7", 5);
    dot(0, 0, 79, ink, amber, 2.5);
    c.rotate(orbit);
    terrainLayer(scale);
    dot(0, 0, rim, "transparent", "#c58750", 1.5);
    for (let i = 0; i < 32; i++) {
      c.fillStyle = i % 8 === 0 ? amber : "#b77e52";
      c.fillRect(-1, -76, 2, i % 4 === 0 ? 5 : 2.5);
      c.rotate(pi / 16);
    }
    if (g.memory) mark(g.memory, scale, "story");
    if (g.lab) {
      for (const a of labours.markers()) mark(a, scale, a.hp ? "foe" : "goal");
    } else {
      for (const a of g.foes) mark(a, scale, "foe");
      for (const a of g.actors) mark(a, scale, "goal");
      if (g.vault) mark(g.vault.titan, scale, "goal");
    }
    if (g.pursuer) mark(g.pursuer, scale, "foe");
    c.save();
    c.translate(0, -77);
    c.rotate(-orbit);
    dot(0, 0, 10, ink, amber, 1.5);
    text("С", 0, 0.8, 14, amber);
    c.restore();
    // White chevron is the direction of the last step, i.e. the dash heading.
    c.rotate(Math.atan2(p.heading.y, p.heading.x));
    dot(0, 0, 9, "#152641ca");
    path(
      [pos(11, 0), pos(-6, 6.6), pos(-3, 0), pos(-6, -6.6), pos(11, 0)],
      ink,
      1.8,
      "white",
    );
    c.restore();
  }
  return { key, draw };
})();
