"use strict";
// Aeaea is its own walking area. All anchors are in metres, north is -z.
// The route follows Odyssey X–XII. Hermes is a guide to scenes outside his role.
function aeaea(host, memo, returnHome) {
  const { sin, cos, atan2, hypot, sqrt, min, max, abs, exp } = Math;
  const data = (memo.aeaea ??= { step: 0 });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(52, 16 / 9, 0.1, 360);
  const owned = [],
    keep = (o) => (owned.push(o), o);
  let seed = 389281;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const D = (a, b) => hypot(a.x - b.x, a.z - b.z);
  const pt = (x, z) => ({ x, z });
  const sites = [
    ["Еврилох", 0, 88],
    ["Луг моли", -54, 27],
    ["Одиссей", 11, 4],
    ["Дом Кирки", 19, -55],
    ["Двор спутников", 7, -61],
    ["Корабль", -8, 94],
    ["Мыс Эльпенора", 91, -2],
    ["Дозорная скала", 56, 43],
    ["Станок Кирки", 33, -58],
    ["Звериная тропа", -50, -37],
    ["Залив рассвета", -82, -18],
  ].map(([label, x, z], id) => ({ id, label, x, z }));
  const h = pt(0, 95),
    herbs = [
      [-60, 24],
      [-54, 21],
      [-48, 25],
    ].map(([x, z], i) => ({
      x,
      z,
      id: 11 + i,
      label: ["Медовые лепестки", "Млечные лепестки", "Снежные лепестки"][i],
    }));
  const links = [
    [0, 1],
    [0, 2],
    [1, 2],
    [1, 9],
    [1, 10],
    [9, 10],
    [9, 4],
    [2, 3],
    [2, 7],
    [4, 3],
    [3, 8],
    [8, 6],
    [7, 6],
    [7, 0],
    [2, 6],
    [0, 5],
  ];
  const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const coast = (x, z) =>
    108 +
    4 * sin(0.108 * x + 0.093 * z) +
    3 * cos(0.14 * z - 0.067 * x) +
    5 * sin(0.088 * x - 0.02 * z) -
    hypot(x, z);
  const Y = (x, z) => {
    const u = coast(x, z);
    const undulation =
      5 +
      2.6 * sin(0.055 * x) * sin(0.07 * z) +
      1.4 * cos(0.126 * z - 0.031 * x) +
      0.39 * sin(x * 0.195 + z * 0.277);
    const high = undulation + 8 * exp(-((x - 56) ** 2 + (z - 43) ** 2) / 440);
    const terrace = 1 - smooth((hypot(x - 19, z + 61) - 22) / 15);
    return (
      min(u * 0.17, 0.4) + smooth((u - 3) / 23) * (high + (11 - high) * terrace)
    );
  };
  function mesh(geom, mat, parent = scene) {
    const o = new T.Mesh(geom, mat);
    parent.add(o);
    return o;
  }
  function put(id, x, z, scale = 1, yaw = 0, dy = 0) {
    const o = mesh(
      id === "brightCypress" ? evergreen : geo[id],
      materials.mesh,
    );
    o.position.set(x, Y(x, z) + dy, z);
    o.rotation.y = yaw;
    o.scale.setScalar(scale);
    o.castShadow = o.receiveShadow = true;
    return o;
  }
  // The cypress of the original memory grove is white. Give these trees evergreen foliage.
  const evergreen = keep(geo.brightCypress.clone()),
    ec = evergreen.attributes.color,
    ep = evergreen.attributes.position;
  for (let i = 0; i < ec.count; i++) {
    const v = ec.getX(i),
      sunlit =
        0.67 + ep.getY(i) * 0.04 + 0.18 * sin(ep.getX(i) * 7 + ep.getZ(i) * 5);
    if (v > 0.36) ec.setXYZ(i, 0.022 * sunlit, 0.171 * sunlit, 0.072 * sunlit);
    else ec.setXYZ(i, 0.019, 0.096, 0.067);
  }
  const solid = [],
    pieces = [];
  const block = (x, z, r, o) => {
    solid.push({ x, z, r });
    if (o) pieces.push({ o, x, z, r });
  };
  const place = (id, x, z, k, r, rot = 0, dy = 0) => {
    const o = put(id, x, z, k, rot, dy);
    block(x, z, r, o);
    return o;
  };
  const blocked = (x, z, pad = 0) =>
    coast(x, z) < 1.6 + pad ||
    solid.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + pad) ** 2);
  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 1024;
  skyCanvas.height = 512;
  const skyInk = skyCanvas.getContext("2d"),
    skyGrad = skyInk.createLinearGradient(0, 55, 0, 282);
  ["#234299", "#457bcc", "#8fd6ee", "#fff4d3", "#efb990"].forEach((color, i) =>
    skyGrad.addColorStop([0, 0.35, 0.69, 0.89, 1][i], color),
  );
  skyInk.fillStyle = skyGrad;
  skyInk.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 48; i++) {
    let x = random() * 1024,
      y = 177 + random() * 74;
    for (let j = 0; j < 12; j++) {
      skyInk.fillStyle = "#fff8e528";
      skyInk.beginPath();
      skyInk.ellipse(
        x + random() * 61,
        y - random() * 8,
        random() * 24 + 2,
        1 + random() * 5,
        0,
        0,
        pi * 2,
      );
      skyInk.fill();
    }
  }
  const sunDisk = skyInk.createRadialGradient(290, 214, 5, 290, 214, 120);
  sunDisk.addColorStop(0, "#fffddc");
  sunDisk.addColorStop(0.08, "#ffefa6c2");
  sunDisk.addColorStop(1, "#ffe9a900");
  skyInk.fillStyle = sunDisk;
  skyInk.fillRect(170, 88, 240, 240);
  function texture(canvas) {
    const m = keep(new T.CanvasTexture(canvas));
    m.colorSpace = T.SRGBColorSpace;
    m.anisotropy = 4;
    return m;
  }
  const sky = mesh(
    keep(new T.SphereGeometry(300, 42, 24)),
    keep(
      new T.MeshBasicMaterial({
        map: texture(skyCanvas),
        side: T.BackSide,
        fog: false,
        depthWrite: false,
      }),
    ),
  );
  farShore(sky, keep, 304);
  scene.fog = new T.Fog(0xffedd0, 38, 144);
  const sun = new T.DirectionalLight(0xffe5a9, 2.52),
    ambient = new T.HemisphereLight(0xe8f2ff, 0xa27474, 1.52);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -26,
    right: 26,
    top: 26,
    bottom: -26,
    near: 1,
    far: 106,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.034;
  sun.shadow.bias = -0.00033;
  scene.add(sun, sun.target, ambient);
  // Path texture doubles as the player's nautical chart.
  const paper = document.createElement("canvas");
  paper.width = paper.height = 2048;
  const d = paper.getContext("2d");
  const ink = d.createImageData(512, 512);
  for (let j = 0; j < 512; j++)
    for (let i = 0; i < 512; i++) {
      const x = i / 2 - 128,
        z = j / 2 - 128,
        edge = coast(x, z),
        v =
          0.5 +
          0.23 * cos(0.19 * x - 0.08 * z) +
          0.2 * sin(0.14 * z + 0.07 * x) +
          random() * 0.13;
      const sand = smooth((edge - 8) / 8),
        depth = smooth((edge + 17) / 17),
        n = random() * 14;
      const c =
        edge <= 0
          ? [13 + 14 * depth, 80 + 99 * depth, 119 + 70 * depth]
          : [
              228 - sand * (136 - 60 * v),
              189 - sand * (70 - 37 * v),
              119 - sand * (41 + 25 * v),
            ];
      ink.data.set([c[0] + n, c[1] + n, c[2] + n, 255], (j * 512 + i) * 4);
    }
  const tile = document.createElement("canvas");
  tile.width = tile.height = 512;
  tile.getContext("2d").putImageData(ink, 0, 0);
  d.drawImage(tile, 0, 0, 2048, 2048);
  d.save();
  d.translate(1024, 1024);
  d.scale(8, 8);
  d.lineCap = "round";
  const roadPoints = [];
  for (const [i, j] of links) {
    const a = sites[i],
      b = sites[j];
    d.beginPath();
    for (let m = 0; m <= 50; m++) {
      let u = m / 50,
        w = sin(u * pi) * sin(u * 5 + i) * 4.4;
      let x = a.x + (b.x - a.x) * u + w,
        z = a.z + (b.z - a.z) * u - 0.45 * w;
      d.lineTo(x, z);
      roadPoints.push(pt(x, z));
    }
    for (const [size, col] of [
      [6.4, "#b6935960"],
      [4.6, "#d3a05bac"],
      [3.4, "#eed090de"],
    ]) {
      d.lineWidth = size;
      d.strokeStyle = col;
      d.stroke();
    }
  }
  for (let i = 0; i < 90000; i++) {
    d.fillStyle = random() < 0.45 ? "#fffacca6" : "#40142a41";
    d.globalAlpha = 0.48;
    d.fillRect(
      random() * 240 - 120,
      random() * 240 - 120,
      0.07 + random() * 0.43,
      0.07 + random() * 0.17,
    );
  }
  d.restore();
  const surface = keep(new T.PlaneGeometry(256, 256, 256, 256));
  surface.rotateX(-pi / 2);
  const v = surface.attributes.position;
  for (let i = 0; i < v.count; i++) v.setY(i, Y(v.getX(i), v.getZ(i)));
  surface.computeVertexNormals();
  const earth = keep(new T.MeshLambertMaterial({ map: texture(paper) }));
  earth.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 trailPt;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ntrailPt=position;",
      );
    shader.fragmentShader =
      "varying vec3 trailPt;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
    vec2 p=trailPt.xz;
    float grain=fract(sin(dot(floor(p*17.),vec2(35.1,58.8)))*274.14);
    float clump=sin(7.8*p.x+sin(6.1*p.y)+2.91*sin(p.x*1.65+p.y*5.11))*sin(13.1*p.y+p.x*3.33);
    float stone=smoothstep(.31,.55,diffuseColor.r);
    diffuseColor.rgb*=mix(vec3(.63,.97,.69),vec3(.99,.91,.8),stone)*(1.+.35*(grain-.5)+.117*clump);
    diffuseColor.rgb+=vec3(.24,.19,.13)*smoothstep(.86,1.,clump)*grain;`,
      );
  };
  mesh(surface, earth).receiveShadow = true;
  const water = keep(new T.PlaneGeometry(660, 660));
  water.rotateX(-pi / 2);
  const ocean = keep(new T.MeshLambertMaterial({ color: 0x166d9e }));
  ocean.onBeforeCompile = (shader) => {
    shader.uniforms.seaTime = stageClock;
    shader.vertexShader =
      "varying vec3 where;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nwhere=position;",
      );
    shader.fragmentShader =
      "varying vec3 where;uniform float seaTime;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
   float x=where.x,z=where.z,s=seaTime;
   float edge=length(where.xz)-108.-4.*sin(.108*x+.093*z)-3.*cos(.14*z-.067*x)-5.*sin(.088*x-.02*z);
   float swell=sin(1.33*x-.9*s+sin(z*.63+s))+.7*sin(4.6*z+.58*s+.34*x);
   float foam=smoothstep(.74,1.,sin(3.8*edge+s*2.6+swell))* (1.-smoothstep(.35,4.55,edge));
   diffuseColor.rgb+=vec3(-.01,.34,.22)*(1.-smoothstep(-4.,23.,edge)) + vec3(.5,.71,.63)*(foam+.47*smoothstep(1.49,1.68,swell)) + vec3(.012,.045,.052)*swell;`,
      );
  };
  mesh(water, ocean);
  const groups = [],
    flora = {},
    temp = new T.Object3D(),
    hidden = new T.Matrix4().makeTranslation(0, -45, 0),
    trees = [];
  function instance(id, x, z, k, angle, dy = 0) {
    temp.position.set(x, Y(x, z) + dy, z);
    temp.rotation.y = angle;
    temp.scale.setScalar(k);
    temp.updateMatrix();
    const cell = id + ":" + Math.floor(x / 38) + ":" + Math.floor(z / 38);
    (flora[cell] ??= []).push(temp.matrix.clone());
  }
  for (let i = 0; i < 7800; i++) {
    let x = random() * 234 - 117,
      z = random() * 234 - 117,
      dist = coast(x, z);
    if (
      sites.some(
        (o) => (o.x - x) ** 2 + (o.z - z) ** 2 < (o.id === 3 ? 26 : 11) ** 2,
      ) ||
      herbs.some((o) => D(o, { x, z }) < 5)
    )
      continue;
    if (dist < 0) {
      if (dist > -9 && random() < 0.39 && abs(x) > 10)
        instance("groveBasalt", x, z, 2 + random() * 3, random() * 6, 0.55);
      continue;
    }
    if (roadPoints.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < 12)) continue;
    if (dist < 6) continue;
    const n = random(),
      b = 0.74 + random() * 0.68;
    if (n < 0.115 && !blocked(x, z, 3.4)) {
      const id =
        dist < 12
          ? "rock"
          : n < 0.034
            ? "olive"
            : n < 0.058
              ? "brightCypress"
              : x < 0
                ? n < 0.086
                  ? "groveBlossom"
                  : "pine"
                : "pine";
      const k = id === "rock" ? 1.6 * b : id === "pine" ? 1.38 * b : b;
      block(x, z, k * (id === "rock" ? 1.2 : 0.61));
      instance(id, x, z, k, random() * pi * 2, -0.18);
    } else if (n < 0.43) instance("groveSedge", x, z, b, random() * 6, -0.06);
    else if (n < 0.48)
      instance(
        x < 0 ? "groveanemone" : "bloom",
        x,
        z,
        0.7 * b,
        random() * 6,
        -0.07,
      );
  }
  for (const [i, j] of links) {
    const a = sites[i],
      b = sites[j];
    if (i === 4 || i === 3 || j === 8) continue;
    const dx = b.x - a.x,
      dz = b.z - a.z,
      len = hypot(dx, dz);
    for (let n = 0; n < len * 1.9; n++) {
      const u = random(),
        w = sin(u * pi) * sin(u * 5 + i) * 4.4,
        offset = (random() > 0.5 ? 1 : -1) * (2.6 + random() * 2.3);
      const x = a.x + dx * u + w + (dz / len) * offset,
        z = a.z + dz * u - 0.45 * w - (dx / len) * offset;
      if (
        coast(x, z) < 6 ||
        hypot(x - 19, z + 61) < 19 ||
        herbs.some((o) => D(o, { x, z }) < 2.4)
      )
        continue;
      for (let m = 0; m < 3; m++)
        instance(
          "groveSedge",
          x + random() - 0.5,
          z + random() - 0.5,
          0.58 + random() * 0.93,
          random() * 6,
          -0.048,
        );
      if (n % 5 === 0)
        instance("groveanemone", x, z, 0.65 + random() * 0.42, n);
    }
  }
  for (const [cell, matrices] of Object.entries(flora)) {
    const id = cell.split(":")[0];
    const tiny = /groveSedge|groveanemone|bloom|groveBasalt/.test(id);
    const ob = keep(
      new T.InstancedMesh(
        id === "brightCypress" ? evergreen : geo[id],
        /pine|olive|Sedge|Blossom|bloom/.test(id)
          ? materials.leaf
          : materials.mesh,
        matrices.length,
      ),
    );
    matrices.forEach((m, i) => {
      ob.setMatrixAt(i, m);
      if (!tiny)
        trees.push({ x: m.elements[12], z: m.elements[14], r: 1.95, m, i, ob });
    });
    ob.castShadow = !tiny;
    ob.receiveShadow = true;
    ob.computeBoundingSphere();
    groups.push({
      ob,
      reach: /groveSedge|groveanemone|bloom/.test(id) ? 37 : 107,
    });
    scene.add(ob);
  }
  // Circe's sunny courtyard. Basalt terrace, colonnades and the loom stand on level ground.
  const ochre = keep(new T.MeshLambertMaterial({ color: 0xba6c38 })),
    limestone = keep(new T.MeshLambertMaterial({ color: 0xe8c584 }));
  function bar(parent, x, y, z, w, ht, depth, mat) {
    const o = mesh(geo.slab, mat, parent);
    o.position.set(x, y, z);
    o.scale.set(w, ht, depth);
    o.castShadow = o.receiveShadow = true;
    return o;
  }
  bar(scene, 19, 11.36, -63, 31, 0.16, 22, limestone);
  const mosaic = document.createElement("canvas");
  mosaic.width = 1536;
  mosaic.height = 1024;
  const tileInk = mosaic.getContext("2d");
  tileInk.fillStyle = "#88655a";
  tileInk.fillRect(0, 0, 1536, 1024);
  for (let i = 0; i < 96; i++)
    for (let j = 0; j < 64; j++) {
      const l = Math.min(i, 95 - i, j, 63 - j),
        u = i - 47.5,
        v = j - 31.5,
        r = hypot(u, v),
        a = atan2(v, u);
      let tone =
        l === 0 || l === 4 || l === 7 || (abs(i - 47.5) % 12 < 1 && l < 4)
          ? "#8e3e2d"
          : l === 1 || l === 3
            ? "#244a60"
            : "#dcb07d";
      if (r < 22)
        tone =
          r > 20 || (r < 16 && r > 14) || r < 6
            ? "#b1432f"
            : r < 14 && r > 11
              ? "#285563"
              : r < 18 + 2 * sin(a * 20)
                ? "#f1cb8c"
                : "#285563";
      if (r < 13 && r > 3 && r < 9 + 4 * cos(a * 12)) tone = "#d7832d";
      tileInk.fillStyle = tone;
      tileInk.fillRect(i * 16, j * 16, 15, 15);
      tileInk.fillStyle = random() < 0.5 ? "#fff2c725" : "#5e271e15";
      tileInk.fillRect(i * 16, j * 16, 15, 15);
    }
  const paving = mesh(
    geo.plane,
    keep(new T.MeshLambertMaterial({ map: texture(mosaic) })),
  );
  paving.scale.set(31, 22, 1);
  paving.rotation.x = -pi / 2;
  paving.position.set(19, 11.46, -63);
  paving.receiveShadow = true;
  for (const j of [0, 1, 2, 3])
    for (const s of [-1, 1]) {
      put("roseBed", 19 + s * 4.65, -45 + j * 5.8, 1.2, 0.75 * j);
      put("roseBed", 19 + s * 10.6, -54 - j * 3.7, 1, 0.28 * j);
      if (j % 2 === 0) put("oilLamp", 19 + s * 9.1, -54 - j * 3.7, 0.8);
    }
  place("palace", 19, -71, 1.94, 6.6);
  put("sunGate", 19, -49, 1.58);
  block(16.3, -49, 0.8);
  block(21.7, -49, 0.8);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      place("pillar", 19 + side * 13, -53 - i * 4, 1.35, 0.82);
    bar(scene, 19 + side * 13, 16.45, -61, 1.94, 0.64, 18.4, ochre);
    place("tholos", 19 + side * 23, -71, 1.32, 5.5);
    for (let j = 0; j < 8; j++)
      place(
        "brightCypress",
        19 + side * 6,
        -46 + j * 5.8,
        0.77 + j * 0.04,
        0.8,
      );
  }
  place("oracleLoom", 33, -59, 1.35, 1.4);
  place("roseBed", 29, -57, 1.14, 1.15);
  place("grapeStall", 24, -65, 1, 1.7);
  place("bronzeBowl", 20, -56, 1, 0.48);
  place("offerings", 17, -55, 1, 0.6);
  const boat = place("oracleBoat", -9, 98, 1.65, 3.5, 0.2);
  place("harborGoods", -4, 91, 1.1, 1.4, 0.3);
  place("watchShield", 2, 90, 1, 0.7);
  place("brazier", 3, 86, 1, 0.8);
  place("crossroads", 14, 4, 1.12, 1.12);
  place("spring", -85, -19, 1.3, 2.1);
  place("groveWildOlive", -80, -21, 1.7, 1);
  place("columnLight", 57, 46, 1.65, 1);
  place("stoneSeat", 59, 43, 1, 0.95);
  for (let j = 0; j < 11; j++)
    put(
      "groveanemone",
      -55 + cos(j * 2) * 10,
      24 + sin(j * 2) * 8,
      0.89,
      j * 0.7,
    );
  const flowers = herbs.map((a) => put("molyRoot", a.x, a.z, 1.03));
  flowers[0].material = keep(materials.mesh.clone());
  flowers[0].material.color.setHex(0xff9f40);
  flowers[2].geometry = keep(geo.molyRoot.clone());
  const root = flowers[2].geometry;
  for (let i = 0; i < root.attributes.position.count; i++)
    if (root.attributes.position.getY(i) < 0.52)
      root.attributes.color.setXYZ(i, 0.84, 0.73, 0.45);
  const mound = put("groveBasalt", 91, 0, 1.87, 1.2),
    grave = put("stela", 91, 0, 0.94, 0, 0.67);
  block(91, 0, 2.02);
  const oar = new T.Group();
  scene.add(oar);
  oar.position.set(92, Y(92, 0) + 0.4, 0);
  oar.rotation.z = -0.13;
  bar(oar, 0, 2, 0, 0.115, 4, 0.14, ochre);
  bar(oar, 0, 4.59, 0, 0.44, 1.36, 0.14, limestone);
  bar(oar, 0, 4.17, 0, 0.45, 0.12, 0.145, ochre);
  place("brazier", 88, -1, 1, 0.63);
  const people = [];
  function person(role, x, z) {
    const a = { id: role, showRole: role, x, y: z, rotation: 0, swing: 0 },
      rig = buildFigure(a);
    scene.add(rig.base);
    keep(rig.mat);
    const ent = { x, z, a, rig };
    people.push(ent);
    return ent;
  }
  if (!studio.roles.aeaeanCirce) {
    const { nodes, ...rest } = studio.roles.witch;
    studio.roles.aeaeanCirce = {
      ...rest,
      palette: [
        "bb7654",
        "9e4337",
        "96352b",
        "146c68",
        "ffba4a",
        "123f4f",
        "ffdd6d",
      ],
      nodes: nodes.map(([id, par, x, y, z, parts, scale]) => [
        id,
        par,
        x,
        y,
        z,
        id === "head"
          ? ["matron", "lockswave", "tiara"]
          : id === "torso"
            ? ["nightDress", "sunClasp"]
            : parts,
        scale,
      ]),
    };
  }
  const hero = person("messenger", h.x, h.z),
    eury = person("envoy", 0, 88),
    king = person("sailor", 11, 4),
    circe = person("aeaeanCirce", 19, -55);
  for (const a of [eury, king, circe]) block(a.x, a.z, 0.74);
  const crew = ["rower", "youngSailor", "captain"].map((id, i) =>
    person(id, 10 + 2.3 * i, -61 + (i % 2) * 2),
  );
  const pigs = crew.map((a) => put("boar0", a.x, a.z, 0.63, 1.1));
  // Two placid lions remember the spell on the animals at Circe's gate.
  const lions = [
    [-53, -39],
    [-47, -36],
  ].map(([x, z]) => {
    const root = new T.Group(),
      joints = {};
    scene.add(root);
    for (const [
      name,
      id,
      parent,
      a,
      b,
      c,
      rx,
      ry,
      rz,
      scale,
    ] of wildGraphs.Lion) {
      const part = mesh(
        geo[id],
        materials.mesh,
        parent ? joints[parent] : root,
      );
      part.position.set(a, b, c);
      part.rotation.set(rx, ry, rz);
      part.scale.setScalar(scale);
      part.castShadow = true;
      joints[name] = part;
    }
    root.position.set(x, Y(x, z), z);
    root.scale.setScalar(0.64);
    return { root, joints };
  });
  const birds = Array.from({ length: 7 }, () => put("doveBird", 0, 0, 1));
  const sunbeams = Array.from({ length: 9 }, (_, j) =>
    put("goldBead", 91, 0, 0.75),
  );
  const names = [
    "Единственный свидетель",
    "Чёрный корень",
    "На распутье",
    "Клятва богини",
    "За оградой",
    "Голос у Океана",
    "Весло над морем",
    "Память Ээи",
  ];
  const tasks = [
    "Расспросите Еврилоха у припасов",
    "Сравните три растения на западном лугу",
    "Передайте моли Одиссею",
    "Восстановите порядок событий у Кирки",
    "Найдите товарищей во дворе",
    "Вернитесь к кораблю на юге",
    "Исполните просьбу Эльпенора на восточном мысу",
    "Посетите четыре места с преданиями",
  ];
  const side = [
    [
      "Дозорная скала",
      "С этой высоты Одиссей разглядел дым над чащей. Сам дом скрывали деревья. Когда Одиссей рассказал спутникам об острове, они заплакали. После Полифема и лестригонов даже дым очага внушал им страх.",
      "X, 144–152, 189–209",
      "Почему люди боятся идти к дыму?",
      [
        "Там жерло горящего вулкана",
        "Они уже теряли друзей в чужих землях",
        "Им запрещено сходить с корабля",
      ],
      1,
      "Они вспомнили прежних хозяев, которые вместо гостеприимства принесли гибель.",
    ],
    [
      "Пение за дверью",
      "У входа Полит услышал женское пение. За стеной искусная ткачиха водила челнок. Голос мог принадлежать смертной, но огромная сияющая ткань была под стать богине.",
      "X, 220–231",
      "Что делала Кирка, когда её услышал Полит?",
      ["Ткала и пела", "Звала корабли на скалы", "Варила снадобье на берегу"],
      0,
      "Голос над станком выдал присутствие хозяйки. Корабли песней заманивали сирены.",
    ],
    [
      "Звериная тропа",
      "Львы и волки у дома Кирки виляли хвостами. Воины привыкли ждать нападения, а их встретили, как домашние псы встречают хозяина с пира. Так действовали снадобья богини.",
      "X, 210–219",
      "Чем поразили воинов хищники?",
      ["Они заговорили", "Они бросились в море", "Они ласкались к пришельцам"],
      2,
      "Кирка укротила диких зверей. Гомер не говорит, что в их шкурах тоже скрывались люди.",
    ],
    [
      "Предел рассвета",
      "Вернувшись от мёртвых, Одиссей сошёл на берег Ээи. Гомер помещает здесь дом Эос и место восхода Солнца. Кирка — дочь Гелиоса и океаниды Персы. Эта карта условна, как и путь от Океана к рассвету.",
      "X, 135–139 · XII, 1–7",
      "Кто отец Кирки?",
      ["Гелиос", "Посейдон", "Аид"],
      0,
      "Бог солнца Гелиос — отец Кирки и её брата Ээта, царя Колхиды.",
    ],
  ];
  let mode = "walk",
    turn = data.turn || 0,
    pitch = data.pitch ?? 0.26,
    zoom = data.zoom || 9.6,
    drag,
    nearest,
    choice,
    saveTime = 0,
    toast = 0,
    manual = null,
    changeAt = -20,
    shift = 1,
    speaker = null;
  const inspected = (data.inspected ??= {}),
    learned = (data.learned ??= {});
  const extras = () => side.filter((_, j) => learned[j + 7]).length;
  const target = () =>
    manual ??
    (data.step < 7
      ? sites[data.step]
      : sites.slice(7).find((s) => !learned[s.id]));
  if (
    Number.isFinite(data.x) &&
    Number.isFinite(data.z) &&
    !blocked(data.x, data.z)
  ) {
    h.x = data.x;
    h.z = data.z;
  }
  const focus = { x: h.x, z: h.z, yaw: turn, pitch, zoom };
  hero.a.rotation = hero.face = turn + pi;
  function pause() {
    drag = null;
    keys.clear();
    hero.a.previewRun = false;
    Object.assign(data, { x: h.x, z: h.z, turn, pitch, zoom });
    saveTime = 0;
    write();
  }
  function next() {
    data.step++;
    manual = null;
    pause();
    fx(data.step === 7 ? "win" : "bell");
    walk();
    notice(
      data.step === 7
        ? "Память сохранена · На мысе появилось весло Эльпенора"
        : "Контрольная точка · " + names[data.step],
    );
  }
  function notice(msg) {
    if (!$("walkNote")) return;
    $("walkNote").textContent = msg;
    $("walkNote").hidden = false;
    toast = 3.2;
  }
  function refresh() {
    $("walkLand").textContent =
      "ЭЭЯ　·　" +
      min(7, data.step + 1) +
      " / 7　　 Предания　" +
      extras() +
      " / 4";
    $("walkTopic").textContent = names[data.step];
    $("walkTask").textContent = manual
      ? "Метка · " + manual.label
      : data.step === 7 && extras() === 4
        ? "Все предания открыты · Венец рассвета"
        : tasks[data.step];
  }
  function walk() {
    pause();
    mode = "walk";
    choice = null;
    speaker = null;
    nearest = null;
    host.className = "roam";
    host.innerHTML =
      '<div id="locality"><small id="walkLand"></small><strong id="walkTopic"></strong><div id="walkTask"></div></div><button id="walkMap"><canvas width="320" height="320"></canvas><span>Карта　M</span></button><button id="walkLeave">‹　К материку</button><div id="walkKeys">WASD　Ходьба　　 Shift　Бег　　 Мышь / Q R　Камера　　 E　Действие　　 M　Карта</div><button id="walkAction" hidden></button><div id="walkNote" hidden></div>';
    $("walkMap").onclick = map;
    $("walkLeave").onclick = returnHome;
    $("walkAction").onclick = use;
    refresh();
  }
  function map() {
    pause();
    mode = "map";
    host.className = "wideMap";
    choice = null;
    speaker = null;
    host.innerHTML = `<header><button id="aeReturn">‹　К материку</button><h2>Ээя · остров Кирки</h2><button id="walkSave">Сохранения</button><button id="aeClose">Вернуться　×</button></header>
  <div class="mapBody"><div class="mapChart"><canvas id="aeChart" width="768" height="768"></canvas>
  ${sites.map((a) => `<button data-sail="${a.id}" class="${a === target() ? "pinOn" : ""}" style="font-size:16px;padding:6px 10px;left:${[59, 29, 54, 59, 45, 43, 85, 73, 73, 30, 20][a.id]}%;top:${[83, 61, 52, 30, 23, 89, 49, 67, 23, 35, 43][a.id]}%">${(a.id < 7 ? data.step > a.id : learned[a.id]) ? "✓ " : ""}${a.label}</button>`).join("")}</div>
  <article><small>Одиссея　·　Песни X–XII　·　Сыграно ${data.step} / 7</small><h3>${names[data.step]}</h3><strong>${tasks[data.step]}</strong>
  <div class="row"><button id="aeTrack" class="primary">К цели истории</button><button id="aeHint">Подсказка</button></div><small id="aeClue">Метка укажет направление. Путь по острову выбираете вы.</small>
  <p>Ещё четыре предания　·　${extras()} / 4</p>
  <div class="mapStops">${sites
    .slice(7)
    .map(
      (a) =>
        `<button data-sail="${a.id}"><span>${learned[a.id] ? "✓" : "◇"}</span>${a.label}<small>${roundDist(a)} м　›</small></button>`,
    )
    .join("")}</div>
  <small>Семь сцен и четыре предания откроют Гермесу венец рассвета. Сохранения на обоих берегах общие.</small></article></div><footer>Выберите точку на карте　·　Гермес ведёт по следам Одиссея. Реплики и маршрут созданы для игры.</footer>`;
    const m = $("aeChart").getContext("2d");
    m.drawImage(paper, 0, 0, 768, 768);
    m.save();
    m.translate(384, 384);
    m.scale(3, 3);
    m.lineWidth = 0.8;
    m.strokeStyle = "#ffdf87";
    for (const a of sites) {
      const b = host.querySelector('[data-sail="' + a.id + '"]');
      m.beginPath();
      m.moveTo(a.x, a.z);
      m.lineTo(
        (parseFloat(b.style.left) - 50) * 2.56,
        (parseFloat(b.style.top) - 50) * 2.56,
      );
      m.stroke();
    }
    dotAt(m, h, 3.2, "#28ffea");
    m.restore();
    $("aeReturn").onclick = returnHome;
    $("walkSave").onclick = () => journal.open();
    $("aeClose").onclick = walk;
    $("aeTrack").onclick = () => {
      manual = null;
      walk();
    };
    $("aeHint").onclick = () =>
      ($("aeClue").textContent = [
        "Справа у припасов остался Еври́лох. Спросите, почему он не вошёл в дом.",
        "На лугу подойдите к трём цветам. Осмотрите корень, даже если лепестки белые.",
        "От луга следуйте к развилке в центре. Одиссей ждёт вас там с мечом.",
        "Сначала Кирка подаёт питьё, потом касается жезлом. Одиссей обнажает меч и требует клятвы.",
        "Ищите свиней к западу от Кирки. Сначала нужно добиться освобождения друзей.",
        "В бухте послушайте первую тень. Эльпенор расскажет, как его похоронить.",
        "На восточном мысу сложите костёр, насыпьте холм, поднимите весло.",
        "Найдите на карте места без галочки, прочитайте истории и ответьте на вопросы.",
      ][data.step]);
    host.querySelectorAll("[data-sail]").forEach(
      (b) =>
        (b.onclick = () => {
          manual = sites[+b.dataset.sail];
          walk();
        }),
    );
  }
  function dotAt(m, a, r, color) {
    m.beginPath();
    m.arc(a.x, a.z, r, 0, 2 * pi);
    m.fillStyle = color;
    m.strokeStyle = "#221730";
    m.lineWidth = 0.55;
    m.fill();
    m.stroke();
  }
  function roundDist(a) {
    return Math.round(D(h, a));
  }
  function show(
    title,
    words,
    ref,
    options = [["Продолжить", walk]],
    who = null,
  ) {
    pause();
    mode = "scene";
    speaker = who;
    host.className = "roam";
    host.innerHTML = `<div class="mythDialog"><small>ЭЭЯ　·　${ref}</small><h2>${title}</h2><p>${words}</p><div class="row"><button id="aeCancel">Отойти　Esc</button>${options.map(([name], i) => `<button data-choose="${i}" class="${options.length === 1 ? "primary" : ""}">${options.length === 1 ? "E" : i + 1}　${name}</button>`).join("")}</div></div>`;
    $("aeCancel").onclick = walk;
    choice = options;
    host
      .querySelectorAll("[data-choose]")
      .forEach((b, j) => (b.onclick = () => options[j][1]()));
  }
  function series(title, events, order, clue, done, index = 0, wrong = false) {
    if (index === events.length) return done();
    const ref =
      "Выберите по порядку　·　" + (index + 1) + " / " + events.length;
    const buttons = order
      .filter((i) => i >= index)
      .map((i) => [
        events[i],
        () => {
          fx(i === index ? "bell" : "low");
          series(
            title,
            events,
            order,
            clue,
            done,
            index + Number(i === index),
            i !== index,
          );
        },
      ]);
    show(
      title,
      (index ? events.slice(0, index).join("　→　") + "　→　…<br>" : "") +
        (wrong ? "Вспомните. " + clue[index] : clue[events.length]),
      ref,
      buttons,
    );
  }
  function use() {
    if (!nearest || mode !== "walk") return;
    const a = nearest,
      i = a.id,
      n = data.step;
    if (a === manual) manual = null;
    hero.face = atan2(a.x - h.x, a.z - h.z);
    hero.a.examined = t;
    if (i >= 11) {
      inspected[i] = true;
      const msg = [
        "Корень угольно-чёрный, но лепестки жёлтые, как мёд.",
        "Корень тёмный, словно уголь. Лепестки цвета молока.",
        "Цветок белый, а под землёй светлый клубень.",
      ][i - 11];
      if (n !== 1) return show(a.label, msg, "Луг моли　·　Игровая примета");
      return show(
        a.label,
        msg + " Какое растение поможет против чар Кирки?",
        "Гомер · X, 302–306",
        [
          [
            "Взять корень",
            () => {
              if (i === 12)
                return show(
                  "Гермес",
                  "Боги зовут эту траву моли. Её чёрный корень смертному трудно вырвать. Я передам её Одиссею у развилки.",
                  "Гомер · X, 302–306",
                  [["Сорвать моли", next]],
                );
              fx("low");
              walk();
              notice("Ищите чёрный корень с молочно-белым цветком.");
            },
          ],
          ["Искать дальше", walk],
        ],
      );
    }
    if (i >= 7) {
      const [title, text, ref, question, choices, answer, why] = side[i - 7];
      return show(title, text, "Гомер · " + ref, [
        [
          learned[i] ? "Повторить вопрос" : "Проверить себя",
          () =>
            show(
              title,
              question,
              "Гомер · " + ref,
              choices.map((v, k) => [
                v,
                () => {
                  const ok = k === answer;
                  fx(ok ? "bell" : "low");
                  if (ok) learned[i] = true;
                  show(
                    ok ? "Верно" : "Попробуйте ещё",
                    ok ? why : text,
                    "Гомер · " + ref,
                    [[ok ? "Продолжить" : "К преданию", ok ? walk : useSide]],
                  );
                  function useSide() {
                    mode = "walk";
                    use();
                  }
                },
              ]),
            ),
        ],
      ]);
    }
    if (i !== n) {
      if (i === 5 && n !== 5)
        return show(
          "Корабль Одиссея",
          "Вы можете вернуться на материк в любой момент. Ход исследования сохранится.",
          "Ээя · причал",
          [
            ["Вернуться", returnHome],
            ["Остаться", walk],
          ],
        );
      if (i < n)
        return show(
          a.label,
          [
            "Еврилох остался снаружи. Потому и смог предупредить Одиссея.",
            "Корень моли был чёрный, а цветок белый.",
            "Гермес передал Одиссею траву и объяснил, как противостоять Кирке.",
            "Кирка поклялась больше не вредить Одиссею.",
            "Люди вернулись к человеческому облику.",
            "Одиссей встретил первую тень у Океана.",
            "Весло напомнит путникам об Эльпеноре.",
          ][i],
          "По следам Одиссея",
        );
      return notice(tasks[n]);
    }
    switch (i) {
      case 0:
        return show(
          "Еврилох",
          "За дверью пели. Друзья вошли, я остался у порога. Я долго ждал, а из дома так никто и не вышел. Одиссей уже пошёл искать их.",
          "Гомер · X, 230–269",
          [
            [
              "Выслушать Гермеса",
              () =>
                show(
                  "Гермес",
                  "Кирка примешала зелье к еде и обратила их в свиней. Разум у них остался человеческий. Помоги мне найти на западе белый цветок с чёрным корнем.",
                  "Гомер · X, 233–243, 275–306",
                  [["К лугу", next]],
                  hero,
                ),
            ],
          ],
          eury,
        );
      case 1:
        notice(
          "Сравните три растения на лугу. Подойдите вплотную и нажмите E.",
        );
        return;
      case 2:
        return show(
          "Гермес",
          "Бери моли. После питья Кирка коснётся тебя жезлом. Обнажи меч. Когда она отступит, потребуй клятву, что больше не причинит тебе зла.",
          "Гомер · X, 281–306",
          [
            [
              "Передать моли",
              () => {
                show(
                  "Одиссей",
                  "Другие выпили из этой чаши без защиты. Я войду в дом. Пусть Кирка сама скажет, куда делись мои люди.",
                  "Авторская реплика",
                  [["У дома Кирки", next]],
                  king,
                );
                album.moly();
              },
            ],
          ],
          hero,
        );
      case 3:
        return series(
          "У порога Кирки",
          ["Выпить", "Жезл Кирки", "Обнажить меч", "Клятва"],
          [2, 0, 3, 1],
          [
            "Сначала хозяйка подаёт чашу.",
            "Чары должны вступить в силу после прикосновения.",
            "Против колдовства устоял. Чем пригрозить богине?",
            "Слово богини должно защитить Одиссея.",
            "Что произойдёт дальше? Вспомните совет Гермеса.",
          ],
          () =>
            show(
              "Кирка",
              "Ты выпил моё зелье, а облик твой не изменился. Теперь я знаю, кто ты. Клянусь, Одиссей, больше я не стану тебе вредить.",
              "Гомер · X, 316–347",
              [["К товарищам", next]],
              circe,
            ),
        );
      case 4:
        return show(
          "Одиссей",
          "Кирка подала ужин, а за оградой стонут мои спутники. Я дам ей ответ.",
          "Гомер · X, 366–399",
          [
            [
              "Принять угощение",
              () => {
                walk();
                notice("Клятва защитила одного Одиссея. Вспомните остальных.");
              },
            ],
            [
              "Потребовать свободы друзьям",
              () => {
                changeAt = t;
                show(
                  "Спутники",
                  "Кирка помазала нас другим снадобьем. Слезла щетина. Мы обняли Одиссея и заплакали. На Ээе мы прожили целый год.",
                  "Гомер · X, 388–399, 467–474",
                  [["Год спустя", next]],
                );
              },
            ],
          ],
          king,
        );
      case 5:
        return show(
          "К Океану",
          "Кирка послала Одиссея к тени прорицателя Тиресия. В спешке покидая остров, люди не погребли товарища, сорвавшегося с крыши. У Океана он явился первым.",
          "Гомер · X, 488–495, 551–560 · XI, 51–58",
          [
            [
              "Выслушать тень",
              () =>
                show(
                  "Эльпенор",
                  "Я забыл о лестнице и шагнул с крыши. Вернись на Ээю. Сожги меня вместе с доспехами, насыпь у моря холм. Над ним поставь весло, с которым я грёб рядом с вами.",
                  "Гомер · XI, 59–83",
                  [["Вернуться на Ээю", next]],
                ),
            ],
          ],
        );
      case 6:
        return series(
          "Память о гребце",
          ["Костёр и доспехи", "Курган", "Весло"],
          [2, 1, 0],
          [
            "Тело вместе с доспехами предают огню.",
            "Землю насыпают над пеплом.",
            "Какой знак узнают моряки?",
            "Каким был порядок погребения?",
          ],
          () =>
            show(
              "Обещание исполнено",
              "Утром Одиссей исполнил просьбу Эльпенора. Весло на мысу напомнит о нём каждому, кто пройдёт морем. Дальше Кирка расскажет о сиренах.",
              "Гомер · XII, 1–16, 37–54",
              [["Установить весло", next]],
            ),
        );
    }
  }
  function key(k) {
    if (k === "Tab" || k === "KeyM" || k === "Escape") {
      if (mode === "map" || (mode === "scene" && k === "Escape")) walk();
      else map();
      return;
    }
    if (mode === "scene") {
      if (choice?.length === 1 && ["KeyE", "Enter", "Space"].includes(k))
        choice[0][1]();
      else if (/^Digit[1-4]$/.test(k)) choice[Number(k.slice(-1)) - 1]?.[1]();
      return;
    }
    if (mode === "map") return;
    if (k === "KeyE" || k === "Enter") return use();
    if (k === "KeyF") {
      turn = hero.face - pi;
      pitch = 0.26;
      zoom = 9.6;
      return;
    }
    if (
      k === "KeyQ" ||
      k === "KeyR" ||
      k.includes("Arrow") ||
      k.startsWith("Shift") ||
      ["KeyD", "KeyA", "KeyW", "KeyS"].includes(k)
    )
      keys.add(k);
  }
  host.onpointerdown = (e) => {
    if (e.target === host && mode === "walk") {
      drag = { x: e.clientX, y: e.clientY };
      host.setPointerCapture(e.pointerId);
    }
  };
  host.onpointermove = (e) => {
    if (drag && mode === "walk") {
      turn += (drag.x - e.clientX) * 0.005;
      pitch = clamp(pitch + (e.clientY - drag.y) * 0.004, 0.07, 0.94);
      drag = { x: e.clientX, y: e.clientY };
    }
  };
  host.onpointerup = host.onpointercancel = () => (drag = null);
  host.onwheel = (e) => {
    if (mode === "walk") {
      e.preventDefault();
      zoom = clamp(zoom + e.deltaY * 0.012, 5.3, 18);
    }
  };
  host.oncontextmenu = (e) => e.preventDefault();
  function drive() {
    const on = (a, b) => Number(keys.has(a) || keys.has(b));
    const forward = on("KeyW", "ArrowUp") - on("KeyS", "ArrowDown"),
      side = on("KeyD", "ArrowRight") - on("KeyA", "ArrowLeft");
    turn += dt * 1.89 * (Number(keys.has("KeyQ")) - Number(keys.has("KeyR")));
    const sprint = on("ShiftLeft", "ShiftRight");
    const dx = -forward * sin(turn) + side * cos(turn),
      dz = -forward * cos(turn) - side * sin(turn);
    const v = (dt * (sprint ? 12.8 : 6.4)) / max(1, hypot(dx, dz));
    hero.a.sprint = !!sprint;
    hero.a.previewRun = false;
    if (dx || dz) {
      hero.face = atan2(dx, dz);
      const ox = h.x,
        oz = h.z;
      if (!blocked(h.x + v * dx, h.z)) h.x += v * dx;
      if (!blocked(h.x, h.z + v * dz)) h.z += v * dz;
      hero.a.previewRun = ox !== h.x || oz !== h.z;
      if ((saveTime += dt) > 2.7) {
        Object.assign(data, { x: h.x, z: h.z, turn, zoom, pitch });
        write();
        saveTime = 0;
      }
    }
    const available = [...sites, ...herbs]
      .filter((s) => s.id !== 12 || data.step < 2)
      .filter((s) => D(h, s) < (s.id >= 11 ? 3.6 : 4.65))
      .sort((a, b) => D(h, a) - D(h, b));
    nearest = available[0];
    if (nearest && nearest === manual) {
      manual = null;
      refresh();
    }
    $("walkAction").hidden = !nearest;
    if (nearest)
      $("walkAction").textContent =
        (nearest.id >= 11 ? "Осмотреть · " : "") + nearest.label + "　E";
    if (toast > 0 && (toast -= dt) <= 0) $("walkNote").hidden = true;
  }
  const mini = document.createElement("canvas");
  mini.width = mini.height = 768;
  mini.getContext("2d").drawImage(paper, 0, 0, 768, 768);
  function hud() {
    const m = $("walkMap").firstChild.getContext("2d");
    m.save();
    m.fillStyle = "#136488";
    m.fillRect(0, 0, 320, 320);
    m.translate(160, 160);
    m.rotate(focus.yaw);
    m.scale(3.5, 3.5);
    m.translate(-h.x, -h.z);
    m.drawImage(mini, -128, -128, 256, 256);
    const aim = target();
    for (const a of [...sites, ...herbs]) {
      if (data.step >= 2 && a.id === 12) continue;
      const done =
        a.id >= 11
          ? inspected[a.id]
          : a.id < 7
            ? data.step > a.id
            : learned[a.id];
      dotAt(
        m,
        a,
        a === aim ? 2.9 : 1.65,
        a === aim ? "#ffea71" : done ? "#69ede1" : "#fff8ed",
      );
    }
    m.restore();
    m.beginPath();
    m.moveTo(160, 139);
    m.lineTo(175, 177);
    m.lineTo(160, 170);
    m.lineTo(145, 177);
    m.closePath();
    m.fillStyle = "#63ffff";
    m.strokeStyle = "#301134";
    m.lineWidth = 4;
    m.fill();
    m.stroke();
    if (aim && roundDist(aim) > 4) {
      const angle = atan2(aim.x - h.x, h.z - aim.z) + focus.yaw;
      const txt =
        (cos(angle) > 0.25 ? "↑ " : sin(angle) < 0 ? "↙ " : "↘ ") +
        aim.label +
        "　·　" +
        roundDist(aim) +
        " м";
      badge(720 + sin(angle) * 316, cos(angle) > 0.25 ? 143 : 570, txt, true);
    }
    if (data.step === 1 && D(h, sites[1]) < 22)
      for (const a of herbs) {
        const q = new T.Vector3(a.x, Y(a.x, a.z) + 2.35, a.z).project(cam);
        if (q.z < 1 && abs(q.x) < 0.9 && abs(q.y) < 0.7)
          glint(
            (1 + q.x) * 720,
            (1 - q.y) * 405 + 3 * sin(t * 3),
            11,
            inspected[a.id] ? "#7cecec" : "#ffec88",
          );
      }
  }
  const ember = keep(new T.MeshBasicMaterial({ color: 0xffd84b }));
  const band = keep(new T.PlaneGeometry(1, 1, 56, 1)),
    bv = band.attributes.position;
  for (let j = 0; j < bv.count; j++) {
    const a = ((j % 57) * pi) / 28,
      r = j < 57 ? 1.37 : 1.27;
    bv.setXYZ(j, r * cos(a), r * sin(a), 0);
  }
  band.computeBoundingSphere();
  const ring = mesh(band, ember);
  ember.side = T.DoubleSide;
  ring.rotation.x = -pi / 2;
  const crown = new T.Group();
  hero.rig.joints.head.add(crown);
  for (let i = 0; i < 13; i++) {
    const a = (i * pi) / 12;
    const ray = bar(
      crown,
      1.33 * cos(a),
      1.25 * sin(a) + 0.22,
      -0.57,
      0.088,
      i % 2 ? 0.41 : 0.74,
      0.086,
      ember,
    );
    ray.rotation.z = a - pi / 2;
  }
  const shimmers = Array.from({ length: 24 }, () =>
    put("goldBead", 0, 0, 0.42),
  );
  function render() {
    stageClock.value = t;
    const blend = 1 - exp(-dt * 8),
      story = mode === "scene",
      look = speaker ?? nearest;
    const reveal = t - changeAt < 3.4 && (data.step === 4 || data.step === 5);
    const spot = reveal
      ? pt(12, -60)
      : story && look && D(look, h) < 9
        ? look
        : h;
    const angle =
      story && spot !== h && !reveal
        ? atan2(h.x - spot.x, h.z - spot.z) + 0.63
        : reveal
          ? -0.26
          : turn;
    focus.x += (spot.x - focus.x) * blend;
    focus.z += (spot.z - focus.z) * blend;
    focus.yaw += atan2(sin(angle - focus.yaw), cos(angle - focus.yaw)) * blend;
    focus.zoom += ((reveal ? 8.8 : story ? 6.7 : zoom) - focus.zoom) * blend;
    focus.pitch += ((story ? 0.29 : pitch) - focus.pitch) * blend;
    const { x, z, yaw } = focus,
      offset = cos(focus.pitch) * focus.zoom,
      dx = sin(yaw) * offset,
      dz = cos(yaw) * offset;
    const fy = Y(x, z) + (story ? 0.5 : 1.32),
      cx = x + dx,
      cz = z + dz;
    cam.position.set(
      cx,
      max(fy + sin(focus.pitch) * focus.zoom, Y(cx, cz) + 0.98),
      cz,
    );
    cam.lookAt(x, fy, z);
    cam.updateMatrixWorld();
    sky.position.copy(cam.position);
    moveShore(sky);
    const darkness = data.step === 5 ? 0.45 : 1;
    shift += (darkness - shift) * blend;
    sky.material.color.setRGB(
      0.26 + 0.74 * shift,
      0.14 + 0.86 * shift,
      0.3 + 0.7 * shift,
    );
    scene.fog.color.setRGB(
      0.77 * shift + 0.2,
      0.79 * shift + 0.05,
      0.59 * shift + 0.1,
    );
    sun.intensity = 2.62 * shift;
    ambient.intensity = 1.29 * shift + 0.32;
    sun.position.set(x - 22, fy + 33, z + 18);
    sun.target.position.set(x, fy, z);
    const obscures = (o) => {
      const u = ((o.x - x) * dx + (o.z - z) * dz) / (offset * offset);
      return (
        u > 0.07 &&
        u < 1.2 &&
        hypot(o.x - x - u * dx, o.z - z - u * dz) < o.r + 0.45
      );
    };
    for (const a of pieces) a.o.visible = !obscures(a);
    for (const { ob, reach } of groups) {
      const { center, radius } = ob.boundingSphere;
      ob.visible =
        (center.x - cx) ** 2 + (center.z - cz) ** 2 < (reach + radius) ** 2;
    }
    for (const a of trees) {
      if (!a.hidden && (abs(a.x - x) > 25 || abs(a.z - z) > 25)) continue;
      const hide = obscures(a);
      if (hide !== !!a.hidden) {
        a.ob.setMatrixAt(a.i, hide ? hidden : a.m);
        a.hidden = hide;
        a.ob.instanceMatrix.needsUpdate = true;
      }
    }
    if (data.step >= 3) {
      king.x = 21.8;
      king.z = -54;
    }
    if (data.step >= 4) {
      king.x = 13;
      king.z = -56;
    }
    if (data.step >= 5) {
      king.x = -6;
      king.z = 95;
    }
    Object.assign(hero, h);
    const reward = data.step === 7 && extras() === 4;
    crown.visible = reward;
    for (const person of people) {
      const { a, rig } = person;
      const npc = person !== hero;
      rig.base.visible = D(h, person) < 49;
      if (!rig.base.visible) continue;
      if (npc)
        person.face =
          D(h, person) < 12 ? atan2(h.x - person.x, h.z - person.z) : 0;
      a.rotation +=
        atan2(sin(person.face - a.rotation), cos(person.face - a.rotation)) *
        blend;
      a.monologue = speaker === person;
      a.pilgrim = !npc;
      a.greet = npc && D(h, person) < 7;
      a.x = person.x;
      a.y = person.z;
      rig.base.position.set(person.x, Y(person.x, person.z), person.z);
      poseFigure(a, rig, person === hero ? 2.34 : 2.43);
    }
    pigs.forEach((o, i) => {
      const moving = (data.step > 4 || changeAt > 0) && t - changeAt < 3;
      const q = moving
        ? clamp((t - changeAt - i * 0.42) * 1.35, 0, 1)
        : data.step > 4
          ? 1
          : 0;
      const s = crew[i].rig.base;
      s.visible = q > 0.05 && D(h, crew[i]) < 49;
      if (q < 1) s.scale.multiplyScalar(smooth(q));
      o.visible = q < 0.99;
      o.scale.setScalar(0.64 * (1 - smooth(q)));
      o.rotation.y = 1.2 + sin(t * 0.98 + i) * 0.38;
      o.rotation.x = 0.057 * cos(t * 2 + i);
    });
    for (let j = 0; j < shimmers.length; j++) {
      const a = shimmers[j],
        b = crew[j % 3],
        age = t - changeAt - (j % 3) * 0.42;
      a.visible = age >= 0 && age < 1.4;
      if (a.visible)
        a.position.set(
          b.x + cos(j * 7 + age * 4),
          Y(b.x, b.z) + age * 2.1,
          b.z + sin(j * 7 + age * 4),
        );
    }
    for (const { root, joints } of lions) {
      root.rotation.y = atan2(h.x - root.position.x, h.z - root.position.z);
      joints.body.scale.y = 1 + 0.04 * sin(t * 2);
      if (joints.tail) joints.tail.rotation.y = 0.75 * sin(t * 4);
    }
    boat.rotation.z = 0.035 * sin(t * 2);
    flowers[1].visible = data.step < 2;
    mound.visible = grave.visible = oar.visible = data.step >= 7;
    sunbeams.forEach((a, j) => {
      a.visible = data.step >= 7;
      a.position.set(
        91 + 1.45 * sin(t + j * 3.1),
        Y(91, 0) + 2 + sin(t + j * 1.7) * 2,
        cos(t + j * 3.1) * 1.45,
      );
    });
    birds.forEach((o, i) => {
      const a = i * 4 + t * 0.14;
      o.position.set(66 * cos(a), 18 + 2 * sin(t + i), 71 * sin(a));
      o.rotation.set(0.12 * sin(i + t), -a, 0.22 * sin(t * 2 + i));
    });
    const a = manual || nearest || target();
    ring.visible = !story && !!a && D(a, h) < 34;
    if (a) ring.position.set(a.x, Y(a.x, a.z) + 0.13, a.z);
    optics.draw(scene, cam, "walk");
    c.clearRect(0, 0, W, H);
    if (!story) hud();
  }
  function frame() {
    if (mode === "map") return;
    if (mode === "walk") drive();
    render();
  }
  function dispose() {
    pause();
    host.onwheel =
      host.onpointerdown =
      host.onpointermove =
      host.onpointerup =
      host.onpointercancel =
      host.oncontextmenu =
        null;
    sun.shadow.dispose();
    for (const o of owned) o.dispose();
    scene.clear();
    c.clearRect(0, 0, W, H);
  }
  walk();
  return {
    pause,
    frame,
    dispose,
    key,
    music: () => (data.step === 5 ? "shades" : "homecoming"),
    get status() {
      return {
        mode,
        h,
        area: memo.area,
        abroad: true,
        nearest,
        sites,
        herbs,
        blocked,
        turn,
        zoom,
        pitch,
        goal: target(),
      };
    },
  };
}
