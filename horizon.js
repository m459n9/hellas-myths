"use strict";
// Beyond the playable coastline. A separate seed keeps landscape detailing
// independent of quest positions, trees, paths and collisions.
function farShore(sky, keep, seed) {
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const { sin, cos, PI, abs, max } = Math;
  const sheet = sky.material.map.image;
  const ink = sheet.getContext("2d");
  ink.save();
  const blue = ink.createLinearGradient(0, 116, 0, 260);
  for (const [at, c] of [
    [0, "#21469600"],
    [0.45, "#3986cc99"],
    [0.76, "#55bce6e8"],
    [0.9, "#9ddcedda"],
    [1, "#fddcb1ab"],
  ])
    blue.addColorStop(at, c);
  ink.fillStyle = blue;
  ink.fillRect(0, 116, 1024, 150);
  // Light passes through the edges of each cloud bank. Repeat at the seam.
  for (let i = 0; i < 24; i++) {
    const x = rand() * 1024,
      y = 190 + rand() * 58,
      w = 20 + rand() * 55,
      h = 2 + rand() * 9;
    const clumps = Array.from({ length: 32 }, () => {
      const u = rand() - 0.5;
      return [
        u * w,
        rand() * h * (1 - abs(u) * 1.8),
        1 + rand() * w * 0.15,
        1 + rand() * h * 0.58,
      ];
    });
    const light = ink.createLinearGradient(0, y - h * 1.3, 0, y + h * 0.48);
    light.addColorStop(0, "#fffbebef");
    light.addColorStop(0.55, "#fff6dea8");
    light.addColorStop(0.82, "#ffe6d388");
    light.addColorStop(1, "#eed4ee16");
    ink.fillStyle = light;
    for (const wrap of [-1024, 0, 1024]) {
      if (x + wrap < -w || x + wrap > 1024 + w) continue;
      ink.beginPath();
      for (const [u, v, rx, ry] of clumps) {
        ink.moveTo(x + wrap + u + rx, y - v);
        ink.ellipse(x + wrap + u, y - v, rx, ry, 0, 0, PI * 2);
      }
      ink.fill();
    }
  }
  ink.restore();
  sky.material.map.needsUpdate = true;

  // Two faceted ridges with a common sea line. They move at different
  // fractions of the camera travel to suggest depth beyond the fog.
  for (let layer = 0; layer < 2; layer++) {
    const verts = [],
      colors = [],
      R = layer ? 148 : 203,
      k = layer * 4 + rand() * 3;
    const N = 430,
      high = layer ? new T.Color("#7197b4") : new T.Color("#999ac1"),
      low = layer ? new T.Color("#b4d9db") : new T.Color("#eddcd6");
    const row = [];
    for (let i = 0; i < N; i++) {
      const a = (2 * PI * i) / N;
      const rough =
        sin(a * 5 + k) +
        0.67 * cos(a * 13 + 2) +
        0.31 * sin(a * 18 + k) +
        0.22 * cos(34 * a) +
        0.125 * rand();
      const height =
        R *
        max(
          -0.03,
          (layer ? 0.011 : 0.035) +
            0.04 * rough +
            0.019 * cos(a * 8 + k) +
            0.008 * rand(),
        );
      const r = R + 6 * sin(7 * a) + 1.7 * rand();
      const slope = a + 0.04 * sin(6 * a + k) + 0.01 * cos(14 * a);
      row.push([
        [sin(a) * r, height, cos(a) * r],
        [
          sin(slope) * (r - 11),
          height * (0.49 + 0.13 * cos(51 * a)),
          cos(slope) * (r - 11),
        ],
        [sin(slope + 0.06) * (r - 22), -6, cos(slope + 0.06) * (r - 22)],
      ]);
    }
    function face(a, b, c) {
      const tint = rand() * 0.114;
      for (const v of [a, b, c]) {
        verts.push(...v);
        const color = low
          .clone()
          .lerp(high, Math.min(1, max(0, v[1] / (R * 0.124)) + tint));
        colors.push(color.r, color.g, color.b);
      }
    }
    for (let i = 0; i < N; i++) {
      const a = row[i],
        b = row[(i + 1) % N];
      for (let j = 0; j < 2; j++) {
        face(a[j], a[j + 1], b[j]);
        face(b[j], a[j + 1], b[j + 1]);
      }
    }
    const g = keep(new T.BufferGeometry());
    g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    const mat = keep(
      new T.MeshBasicMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        fog: false,
      }),
    );
    const ridge = new T.Mesh(g, mat);
    ridge.onBeforeRender = () => mat.color.copy(sky.material.color);
    sky.add(ridge);
    ridge.userData.drift = layer ? 0.22 : 0.06;
  }
}
function moveShore(sky) {
  const { x, y, z } = sky.position;
  for (const ob of sky.children) {
    const f = ob.userData.drift;
    ob.position.set(-x * f, -y * 0.62 - 1.2, -z * f);
  }
}
