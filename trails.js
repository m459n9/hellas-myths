"use strict";
// A continuous ribbon of terrain. Distance is measured along the route, z across it.
// The scenery behind the trail is instanced and shares the Blender mesh catalogue.
function trailStage(id, theme, length) {
  const palettes = {
    fire: [0xae5445, 0x533749, 0x985744, 0xe66929, "rock lava brazier"],
    river: [0xb3e3ed, 0x7baba0, 0xc59158, 0x278ba1, "rock pine groveWildOlive"],
    ivory: [0xb7d6f5, 0xe8be89, 0xffe3b3, 0x4aa7c2, "pillar naos olive"],
    coast: [0x92cedc, 0x8ea96b, 0xecbd78, 0x0e8099, "house olive sunGate"],
    gloom: [0x936888, 0x735465, 0xb37b65, 0x42385d, "deadwood pillar brazier"],
    under: [0x454165, 0x393252, 0x645775, 0x33798f, "crystal rock deadwood"],
    wood: [
      0x92c181,
      0x498155,
      0xc69954,
      0x317079,
      "groveWildOlive pine groveBlossom",
    ],
    orchard: [
      0xffc598,
      0x93a349,
      0xe7b864,
      0x227782,
      "rose pearTree appleTree",
    ],
    games: [0xffdead, 0xa8ac65, 0xe9b265, 0x4793a4, "pillar olive pillar"],
    war: [0xf7b471, 0xc07c48, 0xe6a85e, 0x6c9b9c, "gate brazier rock"],
    dusk: [0xbb7293, 0x965958, 0xc38874, 0x695580, "gate brazier rock"],
    alpine: [0xb4cfeb, 0x618373, 0xb6ad83, 0x326a8c, "pine pine rock"],
    hall: [0xd89573, 0xb47251, 0xecaa74, 0x394f78, "minoan brazier pillar"],
    night: [0x554774, 0x584358, 0x966068, 0x282946, "pillar minoan brazier"],
  };
  const [sky, base, hue, water, plants] = palettes[theme];
  const scene3 = new T.Scene(),
    cam = save.flat
      ? new T.OrthographicCamera(-11, 11, 6.1875, -6.1875, 0.1, 125)
      : new T.PerspectiveCamera(
          (2 * Math.atan(6.1875 / 26) * 180) / pi,
          16 / 9,
          0.1,
          125,
        );
  const night = ["fire", "under", "gloom", "night", "dusk"].includes(theme);
  scene3.background = new T.Color(sky);
  scene3.fog = new T.Fog(sky, save.flat ? 43 : 29, save.flat ? 62 : 48);
  const key = new T.DirectionalLight(night ? 0xffba87 : 0xffe6b7, 2.12);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -17,
    right: 17,
    top: 17,
    bottom: -17,
    near: 1,
    far: 65,
  });
  key.shadow.normalBias = 0.037;
  key.shadow.bias = -0.00038;
  scene3.add(
    new T.HemisphereLight(
      night ? 0xc1bdff : 0xfff2ce,
      0xe0a6a9,
      night ? 1.5 : 1.92,
    ),
    key,
    key.target,
  );
  const owned = [],
    groups = {},
    figures = [];
  let n = length * 517 + theme.charCodeAt(0);
  function random() {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  }
  function material(color, lit = true) {
    const mat = lit
      ? new T.MeshLambertMaterial({ color })
      : new T.MeshBasicMaterial({ color });
    owned.push(mat);
    return mat;
  }
  const pathMat = material(hue),
    wallMat = material(0xaa6040),
    trim = material(0xffdc92),
    shade = material(0x53374b);
  const hill = (x) =>
    id === "stone"
      ? 0.245 * x
      : id === "secret"
        ? -x * 0.127
        : id === "hunt" || id === "tusk"
          ? 0.703 * Math.sin(0.22 * x)
          : 0;
  const bend = (x) =>
    ["hunt", "tusk", "gift", "secret", "bind", "spear"].includes(id)
      ? 1.73 * Math.sin(0.133 * x)
      : 0;
  const mesh = (key, x, y, z, k = 1, mat = materials.mesh, parent = scene3) => {
    const o = new T.Mesh(geo[key], mat);
    o.position.set(x, y, z);
    o.scale.setScalar(k);
    o.castShadow = o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  function block(x, y, z, w, h, d, mat) {
    const o = mesh("slab", x, y, z, 1, mat);
    o.scale.set(w, h, d);
    return o;
  }
  function add(key, x, z, k = 1, ang = 0, lift = 0) {
    const o = mesh(key, x, hill(x) + lift, z + bend(x), k);
    o.rotation.y = ang;
    return o;
  }
  function place(key, x, z, k, ang, dy = 0) {
    let o = new T.Object3D();
    o.position.set(x, hill(x) + dy, z + bend(x));
    o.rotation.y = ang;
    o.scale.setScalar(k);
    o.updateMatrix();
    (groups[key] ??= []).push(o.matrix);
  }
  const gaps = id === "ford" ? [16, 36, 56] : [];
  const span = length + 54;
  const stream = block(length / 2, -1.04, 0, span, 0.2, 69, material(water));
  if (id === "stone" || id === "secret") stream.position.y = -9;
  // Fine stone mosaic, soft worn centre and irregular grass at the shoulders.
  const hard = [
    "games",
    "hall",
    "night",
    "ivory",
    "dusk",
    "war",
    "gloom",
  ].includes(theme);
  const paper = document.createElement("canvas");
  paper.width = 2048;
  paper.height = 768;
  const d = paper.getContext("2d");
  const hex = (v) => "#" + v.toString(16).padStart(6, "0");
  d.fillStyle = hex(base);
  d.fillRect(0, 0, 2048, 768);
  const grad = d.createLinearGradient(0, 0, 0, 768);
  for (let [i, col] of [
    [0, base],
    [0.26, base],
    [0.35, hue],
    [0.65, hue],
    [0.74, base],
    [1, base],
  ])
    grad.addColorStop(i, hex(col));
  d.fillStyle = grad;
  d.fillRect(0, 0, 2048, 768);
  if (hard) {
    for (let i = 0; i < 18; i++)
      for (let j = 0; j < 45; j++) {
        let x = j * 48 - (i % 2) * 24,
          y = i * 43;
        d.fillStyle = "rgba(76,34,43,.29)";
        d.fillRect(x, y, 47, 1.6);
        d.fillRect(x, y, 1.35, 43);
        d.fillStyle = random() < 0.5 ? "#fffadd1c" : "#7226160d";
        d.fillRect(x + 2, y + 2, 45, 40);
      }
    for (let y of [245, 515]) {
      d.fillStyle = "#75332f9e";
      d.fillRect(0, y, 2048, 11);
      d.fillStyle = "#ffce79";
      d.fillRect(0, y + 2, 2048, 1.6);
      for (let i = 0; i < 2048; i += 12) d.fillRect(i, y + 5, 7, 3);
    }
  }
  for (let i = 0; i < 24500; i++) {
    let x = random() * 2048,
      y = random() * 768;
    d.fillStyle = random() < 0.52 ? "#552b2722" : "#fffbb62c";
    d.fillRect(x, y, random() * 4 + 0.5, random() * 2 + 0.7);
  }
  const map = new T.CanvasTexture(paper);
  map.colorSpace = T.SRGBColorSpace;
  owned.push(map);
  const earth = material(0xffffff);
  earth.map = map;
  for (let left = -24; left < length + 21; left += 48) {
    const plane = new T.PlaneGeometry(48, 24, 96, 18);
    owned.push(plane);
    plane.rotateX(-pi / 2);
    const v = plane.attributes.position;
    for (let j = 0; j < v.count; j++) {
      let x = v.getX(j) + left + 24,
        z = v.getZ(j),
        gap = gaps.some((f) => x >= f && x < f + 2.5);
      v.setXYZ(
        j,
        x,
        hill(x) +
          (gap || (id === "ford" && Math.abs(z) < 6) ? -2.2 : 0) +
          (Math.abs(z) > 5 && !hard
            ? (Math.abs(z) - 5) * 0.21 * Math.sin(x * 0.46 + z)
            : 0),
        z + bend(x),
      );
    }
    plane.computeVertexNormals();
    const tile = new T.Mesh(plane, earth);
    tile.receiveShadow = true;
    scene3.add(tile);
  }
  if (id === "ford") {
    for (let x = -10; x < length + 12; x += 0.5)
      if (!gaps.some((f) => x >= f - 0.5 && x < f + 2.5)) {
        const o = block(
          x,
          -0.067,
          0,
          0.463,
          0.15,
          5.48,
          x % 2 ? wallMat : pathMat,
        );
        o.receiveShadow = true;
        for (let j of [-1, 1]) {
          block(x, 0.034, j * 2.42, 0.48, 0.08, 0.17, trim);
          if (x % 2 === 0) block(x, 0.12, j * 2.47, 0.18, 0.72, 0.18, shade);
        }
      }
    stream.position.y = -0.21;
    for (const gap of gaps)
      for (let j of [-1, 1]) add("brazier", gap - 0.9, 4.1 * j, 0.57);
  }
  const trojan = ["war", "dusk"].includes(theme);
  if (trojan) {
    for (let x = -18; x < length + 22; x += 6) {
      block(x, 2.8, -9, 6, 5.6, 2, wallMat);
      block(x, 4.9, -9, 6, 0.21, 2.4, trim);
      for (let i = -2; i <= 2; i += 2)
        block(x + i, 6, -9, 1.12, 1.12, 2, wallMat);
      if (x % 24 === 0) block(x, 3.3, -7.6, 3.8, 6.6, 2.8, wallMat);
    }
    for (let x = 0; x <= length; x += 48) {
      place("bolt", x, -5.9, 1.39, 0);
      place("spring", x + 15, -5.9, 1, 0);
      place("figTree", x + 32, -6, 1.28, 0);
    }
  }
  const choices = plants.split(" ");
  for (let i = -19; i < length + 24; i += 2.54) {
    const z = -6.2 - random() * 3.5;
    if (!trojan)
      place(
        choices[Math.floor(random() * choices.length)],
        i,
        z,
        0.79 + random() * 0.69,
        hard ? 0 : random() * 6,
      );
    if (!night && (!hard || theme === "games"))
      for (let j = 0; j < 7; j++) {
        const b = random() < 0.55 ? 1 : -1;
        place(
          random() < 0.18 ? "bloom" : "grass",
          i + random() * 2.54,
          b * (4.03 + random() * 2.85),
          0.3 + random() * 0.8,
          random() * 5,
        );
      }
    if (theme === "fire" || theme === "under")
      place(
        theme === "fire" ? "lava" : "crystal",
        i,
        5.8 + random() * 2,
        0.45 + random() * 0.8,
        random() * 5,
      );
    if (i % 4 < 2)
      place("rock", i, -17 - random() * 4, 3 + random() * 7, random() * 6, -2);
    if (theme === "wood" || theme === "alpine" || theme === "orchard")
      place(
        "rock",
        i,
        6.41 + random() * 2,
        0.53 + random() * 0.74,
        random() * 4,
      );
  }
  if (["hall", "night", "ivory", "coast", "games", "gloom"].includes(theme))
    for (let x = -9; x <= length + 13; x += 13)
      place(theme === "coast" ? "house" : "naos", x, -11, 1.2, 0);
  if (theme === "games")
    for (let x = 0; x <= length; x += 7)
      for (let j of [-1, 1]) place("minoan", x, 5.6 * j, 0.58, 0);
  if (id === "race")
    for (let j of [-1, 1]) place("pillar", length, 3.8 * j, 1.3, 0);
  if (theme === "fire")
    for (let x = -8; x <= length + 6; x += 9)
      place("brazier", x, -4.91, 1.54, 0);
  for (const [id, matrices] of Object.entries(groups)) {
    const group = new T.InstancedMesh(geo[id], materials.mesh, matrices.length);
    matrices.forEach((m, i) => group.setMatrixAt(i, m));
    group.castShadow = group.receiveShadow = true;
    group.computeBoundingSphere();
    scene3.add(group);
    owned.push(group);
  }
  function person(role, x, z, dir = -1, dim = 2.61) {
    const a = {
      id: role,
      showRole: role,
      x,
      y: z,
      rotation: dir * 1.17,
      swing: 0,
    };
    const rig = buildFigure(a);
    scene3.add(rig.base);
    owned.push(rig.mat);
    const actor = {
      a,
      role,
      rig,
      x,
      z,
      dir,
      dim,
      lift: 0,
      tilt: 0,
      angle: dir * 1.17,
      gesture: 0,
      running: false,
    };
    figures.push(actor);
    return actor;
  }
  let cx = -100,
    lower = 0;
  function render(x, focus = false) {
    const focusX = x + (focus ? 1.34 : 3.7);
    cx = cx < -90 ? focusX : cx + (focusX - cx) * (1 - Math.exp(-dt * 7));
    lower += ((this.lower || 0) - lower) * (1 - Math.exp(-dt * 6));
    const y = hill(cx) + 1.08 - lower,
      z = bend(cx);
    const theta = id === "stone" ? 0.33 : 0.483;
    cam.zoom += ((focus ? 1.23 : 1) - cam.zoom) * (1 - Math.exp(-dt * 4));
    cam.updateProjectionMatrix();
    const radius = save.flat ? 40 : 26;
    cam.position.set(
      cx,
      y + theta * radius,
      z + Math.sqrt(1 - theta * theta) * radius,
    );
    cam.lookAt(cx, y, z);
    cam.updateMatrixWorld();
    key.position.set(cx - 9, y + 16, z + 5);
    key.target.position.set(cx, y, z);
    for (const h of figures) {
      const { a, rig } = h;
      a.x = h.x;
      a.y = h.z;
      h.angle += (h.dir * 1.17 - h.angle) * (1 - Math.exp(-dt * 10));
      a.rotation = h.angle;
      a.previewRun = h.running;
      a.swing = Math.max(0, a.swing - dt);
      rig.base.position.set(h.x, hill(h.x) + h.lift, h.z + bend(h.x));
      poseFigure(a, rig, h.dim);
      rig.base.rotation.z = h.tilt;
      if (h.fallen) rig.base.rotation.z = h.fallen;
      const J = rig.joints;
      if (h.gesture) {
        J.armR.rotation.x -= h.gesture * 1.11;
        J.elbowR.rotation.x -= h.gesture * 0.42;
        J.head.rotation.x += h.gesture * 0.19;
      }
      if (h.push) {
        J.torso.rotation.x += 0.36;
        for (let s of ["L", "R"]) {
          J["arm" + s].rotation.x = -1.79;
          J["elbow" + s].rotation.x = -0.46;
        }
      }
      if (h.bound) {
        J.torso.rotation.x += 0.31;
        J.head.rotation.x += 0.29;
      }
    }
    optics.draw(scene3, cam, night ? "night" : "sun");
  }
  function project(x, z, y = 0) {
    const v = new T.Vector3(x, hill(x) + y, z + bend(x)).project(cam);
    return pos((v.x + 1) * 720, (1 - v.y) * 405);
  }
  return {
    render,
    project,
    add,
    person,
    hill,
    bend,
    block,
    trim,
    shade,
    gaps,
    dispose() {
      for (const item of owned) item.dispose();
      key.shadow.dispose();
      scene3.clear();
    },
  };
}
