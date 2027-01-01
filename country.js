"use strict";
// A compact landscape of memory. Roads, minimap and navigation use the same coordinates.
function country(memo) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(53, 16 / 9, 0.12, 320);
  let seed = 761,
    rand = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const { sin, cos, abs, hypot, atan2, min, max, exp } = Math;
  const trash = [],
    disposeOf = (o) => (trash.push(o), o),
    smooth = (x) => x * x * (3 - 2 * x);
  const coast = (x, z) =>
    99 -
    5 * cos(x * 0.094 + z * 0.08) +
    3 * sin(z * 0.245 - x * 0.146) -
    hypot(x, z);
  function y(x, z) {
    const hills = (u, v) =>
      3.8 * sin(u * 0.047 + 0.36) * cos(v * 0.052) +
      1.8 * sin(v * 0.089 + 0.14) +
      0.72 * cos(u * 0.14 + v * 0.115);
    let mountain = hills(x, z);
    for (const a of regions) {
      const d = (x - a.x) ** 2 + (z - a.z) ** 2;
      if (d < 29 ** 2) {
        const k = smooth(clamp((29 - Math.sqrt(d)) / 9, 0, 1));
        mountain += k * (hills(a.x, a.z) - mountain);
        break;
      }
    }
    const r = clamp(coast(x, z) / 9, 0, 1);
    return (
      smooth(r) * (6.36 + mountain) +
      min(0.13, coast(x, z) * 0.25) +
      0.03 * sin(x * 0.35 + z * 0.55)
    );
  }
  const track = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
    [0, 6],
    [0, 7],
    [0, 8],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 8],
    [8, 1],
  ];
  function district(x, z) {
    let best = Infinity,
      idx;
    regions.forEach((r, i) => {
      const d = (x - r.x) ** 2 + (z - r.z) ** 2;
      if (d < best) {
        best = d;
        idx = i;
      }
    });
    return idx;
  }
  // The three places follow each local story. Keep heavy structures inland.
  const offsets = [
    [
      [-13, 7],
      [14, 4],
      [10, -12],
    ],
    [
      [-11, 3],
      [5, 14],
      [14, -4],
    ],
    [
      [-16, 2],
      [12, 9],
      [7, -14],
    ],
    [
      [-13, 8],
      [2, 12],
      [14, -5],
    ],
    [
      [-11, 9],
      [12, -6],
      [5, 16],
    ],
    [
      [-15, 2],
      [9, 8],
      [-7, 12],
    ],
    [
      [-13, 6],
      [12, 1],
      [9, -11],
    ],
    [
      [-14, 6],
      [10, -10],
      [4, 14],
    ],
    [
      [-6, -8],
      [12, 9],
      [-12, 5],
    ],
  ];
  const stops = [];
  for (let i = 0; i < 9; i++) {
    const { x, z, sites, speaker } = regions[i];
    stops.push({ x, z, i, j: -1, label: speaker, id: i * 4 });
    offsets[i].forEach(([u, v], j) =>
      stops.push({
        x: x + u,
        z: z + v,
        i,
        j,
        label: sites[j][1],
        id: i * 4 + j + 1,
      }),
    );
  }
  const terrain = document.createElement("canvas");
  terrain.width = terrain.height = 2048;
  const d = terrain.getContext("2d"),
    scale = terrain.width / 224;
  d.scale(scale, scale);
  d.translate(112, 112);
  d.fillStyle = "#889e52";
  d.fillRect(-112, -112, 224, 224);
  // Paint a subtle sandy Aegean shoreline around the island perimeter
  for (let i = 0; i < 9; i++) {
    const { x, z } = regions[i],
      g = d.createRadialGradient(x, z, 5, x, z, 46);
    const col = [
      "#9db35f", // Delphi: Parnassus olive-sage
      "#4f6965", // Grove of Memory: mossy cypress shade
      "#b59463", // Thebes: Boeotian ochre
      "#b8935c", // Cape Caphereus: windswept limestone
      "#bfa974", // Athens: warm Attic earth
      "#d49f60", // Argos: dry Argolid amber
      "#c97a4b", // Knossos: Minoan terracotta
      "#a8a152", // Laconia: Taygetus valley
      "#55884a", // Arcadia: verdant Phigalia glen
    ][i];
    g.addColorStop(0, col);
    g.addColorStop(0.58, col + "e0");
    g.addColorStop(1, col + "00");
    d.fillStyle = g;
    d.fillRect(x - 46, z - 46, 92, 92);
  }
  for (let j = 0; j < 22000; j++) {
    d.fillStyle =
      j % 3 === 0 ? "#244e1d15" : j % 3 === 1 ? "#fff1a216" : "#6c523010";
    d.beginPath();
    d.ellipse(
      rand() * 212 - 106,
      rand() * 212 - 106,
      rand() * 3.8 + 0.5,
      rand() * 1.4 + 0.3,
      rand() * 6,
      0,
      pi * 2,
    );
    d.fill();
  }
  // Subtle sandy beach apron near coast
  d.save();
  d.strokeStyle = "#dfd0a6";
  d.lineWidth = 10;
  d.beginPath();
  for (let i = 0; i <= 240; i++) {
    const a = (i / 240) * pi * 2;
    let r = 106;
    while (r > 0 && coast(r * sin(a), r * cos(a)) < 0.8) r -= 0.6;
    const bx = r * sin(a),
      bz = r * cos(a);
    i ? d.lineTo(bx, bz) : d.moveTo(bx, bz);
  }
  d.stroke();
  d.restore();
  const map = disposeOf(new T.CanvasTexture(terrain));
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const plane = disposeOf(new T.PlaneGeometry(224, 224, 224, 224));
  plane.rotateX(-pi / 2);
  const v = plane.attributes.position;
  for (let i = 0; i < v.count; i++) v.setY(i, y(v.getX(i), v.getZ(i)));
  plane.computeVertexNormals();
  plane.computeBoundingSphere();
  function mesh(geometry, material) {
    const m = new T.Mesh(geometry, material);
    scene.add(m);
    return m;
  }
  const groundMat = disposeOf(new T.MeshLambertMaterial({ map }));
  groundMat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 gWorld;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ngWorld = position;",
      );
    shader.fragmentShader =
      "varying vec3 gWorld;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      // Subtle limestone/grass grain + warm-sun / cool-shadow contrast
      float grain = sin(gWorld.x * 3.7 + sin(gWorld.z * 2.9)) * sin(gWorld.z * 4.3 + gWorld.x * 1.3);
      float wetSand = 1. - smoothstep(0.12, 1.35, gWorld.y);
      outgoingLight *= .965 + .035 * grain;
      outgoingLight = mix(outgoingLight, outgoingLight * vec3(.78, .73, .66), wetSand * .45);
      // Warm sunlit limestone highlights vs crisp cool shadows
      float lum = dot(outgoingLight, vec3(.299, .587, .114));
      outgoingLight = mix(outgoingLight * vec3(.86, .91, 1.04), outgoingLight * vec3(1.06, 1.01, .92), smoothstep(.18, .55, lum));
      #include <opaque_fragment>
    `,
      );
  };
  const ground = mesh(plane, groundMat);
  ground.receiveShadow = true;
  const skyPaper = document.createElement("canvas");
  skyPaper.width = 1024;
  skyPaper.height = 512;
  const sc = skyPaper.getContext("2d"),
    grad = sc.createLinearGradient(0, 20, 0, 308);
  grad.addColorStop(0, "#1a3c8f");
  grad.addColorStop(0.42, "#3f96dc");
  grad.addColorStop(0.7, "#8bcce9");
  grad.addColorStop(0.84, "#fce4b7");
  grad.addColorStop(1, "#fff1d0");
  sc.fillStyle = grad;
  sc.fillRect(0, 0, 1024, 512);
  // Warm Mediterranean sun halo matching key light direction
  const sunGlow = sc.createRadialGradient(220, 165, 6, 220, 165, 130);
  sunGlow.addColorStop(0, "rgba(255,250,224,0.95)");
  sunGlow.addColorStop(0.16, "rgba(255,232,168,0.52)");
  sunGlow.addColorStop(0.55, "rgba(255,212,135,0.16)");
  sunGlow.addColorStop(1, "rgba(255,212,135,0)");
  sc.fillStyle = sunGlow;
  sc.fillRect(80, 30, 280, 270);
  for (let i = 0; i < 46; i++) {
    const x = rand() * 1024,
      y = 148 + rand() * 82;
    for (let j = 0; j < 9; j++) {
      sc.fillStyle = j % 2 ? "#fffbe82e" : "#ffeccf1e";
      sc.beginPath();
      sc.ellipse(
        x + rand() * 54,
        y - rand() * 8,
        rand() * 25 + 6,
        rand() * 5 + 2,
        0,
        0,
        pi * 2,
      );
      sc.fill();
    }
  }
  const skyMap = disposeOf(new T.CanvasTexture(skyPaper));
  skyMap.colorSpace = T.SRGBColorSpace;
  const sky = mesh(
    disposeOf(new T.SphereGeometry(260, 44, 24)),
    disposeOf(
      new T.MeshBasicMaterial({
        map: skyMap,
        side: T.BackSide,
        fog: false,
        depthWrite: false,
      }),
    ),
  );
  farShore(sky, disposeOf, 292);
  scene.fog = new T.Fog(0xfae8ca, 44, 158);
  const water = disposeOf(new T.PlaneGeometry(520, 520, 1, 1));
  water.rotateX(-pi / 2);
  const oceanMat = disposeOf(new T.MeshLambertMaterial({ color: 0x1c75a8 }));
  let waves;
  oceanMat.onBeforeCompile = (shader) => {
    waves = shader.uniforms.time = { value: 0 };
    shader.vertexShader =
      "varying vec3 sea;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nsea=position;",
      );
    shader.fragmentShader =
      "uniform float time; varying vec3 sea;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
 float dist = length(sea.xz);
 float a = sin(sea.x*1.15 + time*.8 + sin(sea.z*1.75 + time*.9)) * sin(sea.z*1.85 + time*.7);
 float b = sin(sea.z*.24 + time*.25 + sin(sea.x*.46 - time*.15));
 float shallow = 1. - smoothstep(92., 128., dist);
 float surf = smoothstep(.72, .94, sin(dist*1.35 - time*2.1 + b*2.5)) * (1. - smoothstep(94., 112., dist)) * smoothstep(82., 92., dist);
 float glint = smoothstep(.9, .98, a) * (.65 + .35 * sin(sea.x * .21 - time));
 diffuseColor.rgb += vec3(-.02, .19, .18) * shallow + vec3(.018, .048, .085) * b + glint * vec3(.48, .61, .58) + surf * vec3(.46, .52, .48);`,
      );
  };
  mesh(water, oceanMat);
  const sun = new T.DirectionalLight(0xffe3a8, 2.65),
    hemi = new T.HemisphereLight(0xd9ecff, 0x8f7559, 1.08);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -30,
    right: 30,
    top: 30,
    bottom: -30,
    near: 1,
    far: 110,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.00032;
  sun.shadow.normalBias = 0.032;
  scene.add(sun, sun.target, hemi);
  const obstacles = [],
    batches = {},
    tmp = new T.Object3D(),
    items = [],
    people = [],
    scenery = [],
    props = [],
    wonders = [],
    clutter = [],
    blockers = [];
  function put(
    k,
    x,
    z,
    size = 1,
    rotation = 0,
    r = 0,
    dy = 0,
    sx = 1,
    sy = 1,
    sz = 1,
  ) {
    tmp.position.set(x, y(x, z) + dy, z);
    tmp.rotation.set(0, rotation, 0);
    tmp.scale.set(size * sx, size * sy, size * sz);
    tmp.updateMatrix();
    if (r > 0) {
      const obj = mesh(geo[k], materials.mesh);
      obj.applyMatrix4(tmp.matrix);
      obj.castShadow = obj.receiveShadow = true;
      const o = { x, z, r, obj, k };
      const post = {
        causeway: [1.63, 0.99],
        sunGate: [1.12, 0.6],
        gate: [2.24, 1.22],
      }[k];
      if (post) {
        for (const side of [-1, 1]) {
          for (const depth of [-0.68, 0, 0.68]) {
            const u = side * size * post[0],
              v = depth * size;
            obstacles.push({
              x: x + cos(rotation) * u + sin(rotation) * v,
              z: z - sin(rotation) * u + cos(rotation) * v,
              r: post[1] * size,
            });
          }
        }
      } else obstacles.push(o);
      scenery.push(o);
      return obj;
    }
    const key = k + ":" + Math.floor(x / 23) + ":" + Math.floor(z / 23);
    (batches[key] ??= []).push(tmp.matrix.clone());
  }
  const nearBlock = (x, z, pad = 0) =>
    obstacles.some(
      (a) =>
        (a.unlocks === undefined || memo.done[a.unlocks]) &&
        (a.x - x) ** 2 + (a.z - z) ** 2 < (a.r + pad) ** 2,
    );
  const blocked = (x, z, pad = 0) =>
    coast(x, z) < 2 + pad || nearBlock(x, z, pad);
  function actor(role, x, z, h) {
    const a = { id: role, showRole: role, x, y: z, rotation: 0, swing: 0 },
      rig = buildFigure(a);
    scene.add(rig.base);
    trash.push(rig.mat);
    const ob = { a, rig, x, z, h, face: 0 };
    people.push(ob);
    return ob;
  }
  for (let i = 0; i < 9; i++) {
    const { x, z, role } = regions[i],
      id = i * 4;
    stops[id].actor = actor(role, x, z, 2.38);
    obstacles.push({ x, z, r: 0.88 });
    for (const node of stops.slice(id + 1, id + 4)) {
      const k = regions[i].sites[node.j][0],
        s =
          {
            ship: 0.73,
            oracleBoat: 0.66,
            herbs: 1.9,
            deadwood: 1.45,
            rock: 1.33,
            pine: 1.12,
            chest: 1.32,
            bronzeBowl: 1.35,
            bronzeHelm: 1.5,
          }[k] || 1;
      node.obj = put(
        k,
        node.x,
        node.z,
        s,
        0.22,
        ["ship", "oracleBoat"].includes(k)
          ? 2.61
          : ["well", "spring", "olive", "cow"].includes(k)
            ? 1.62
            : ["orphegg", "stela", "bronzeBowl", "chest", "omphalos"].includes(
                  k,
                )
              ? 1.21
              : 0.91,
      );
      if (k === "ship" || k === "oracleBoat") {
        node.ship = true;
        node.obj.position.y += 0.24;
        node.pool = mesh(geo.votivePool, materials.mesh);
        node.pool.position.set(node.x, y(node.x, node.z), node.z);
        node.pool.receiveShadow = true;
      }
      node.anchor = node.obj.position.clone();
      node.base = s;
      node.obj.geometry.computeBoundingBox();
      node.top = min(4.7, node.obj.geometry.boundingBox.max.y * s);
    }
    const build = (k, u, v, s, r, angle = 0, dy = -0.056) => {
      const obj = put(k, x + u, z + v, s, angle, r, dy);
      if (["tripod", "shrine", "altar", "watchShield"].includes(k))
        props.push({
          k,
          x: x + u,
          z: z + v,
          r,
          obj,
          i,
          baseY: obj.position.y,
          baseRot: angle,
          baseScale: s,
        });
      return obj;
    };
    if (i === 0) {
      build("tholos", 0, -10, 1.31, 5.33);
      build("tripod", -4, -3, 0.95, 1.21);
      build("shrine", -15, -8, 0.94, 4, 0.39);
      for (let sign of [-1, 1])
        for (let j = 0; j < 3; j++)
          build("pillar", sign * 5.8, 4 + j * 5, 1.44, 0.78, 0, -0.04);
    } else if (i === 1) {
      build("hollow", 0, -10, 1.21, 4.38);
      for (let j = 0; j < 11; j++) {
        const ox = Math.cos(j * 0.54) * 16.5,
          oz = Math.sin(j * 0.54) * 14 - 4;
        if (
          !(Math.abs(ox) < 6.5 && oz > -1) &&
          !stops
            .slice(id, id + 4)
            .some((s) => hypot(x + ox - s.x, z + oz - s.z) < 6)
        )
          build("crystal", ox, oz, 1.05 + (j % 3) * 0.42, 1.39);
      }
    } else if (i === 2) {
      for (let j = -3; j <= 3; j++)
        build("causeway", j * 5.25, -18, 0.98, 2.36, 0, -0.1);
      build("palace", -8, -9, 1.37, 5.66);
      build("house", 14, -4, 1.1, 2.63, 0.33);
    } else if (i === 3) {
      build("columnLight", -9, -9, 1.12, 1.16, 0.32);
      build("house", 7, -6, 0.96, 2.46, -0.37);
      for (let j = 0; j < 4; j++)
        build("groveBasalt", 10 + j * 2, -10 + 0.36 * j, 1.31, 0.96, 1);
    } else if (i === 4) {
      build("naos", 0, -13, 1.63, 6.6);
      build("sunGate", -12, -5, 1.3, 2.12);
      for (let j = 0; j < 5; j++) build("pillar", j * 3 - 6, 11, 1.2, 0.68);
    } else if (i === 5) {
      for (const [u, v, a] of [
        [-13, -6, 1.1],
        [-8, -12, 0.63],
        [-1, -15, 0.15],
        [6, -13, -0.48],
        [12, -9, -0.95],
        [15, -2, -1.44],
      ])
        build("house", u, v, 1.16, 2.85, a);
      build("shrine", 0, 16, 1, 4, pi);
    } else if (i === 6) {
      build("palace", 0, -10, 1.48, 5.7);
      build("gate", -14, -6, 1.21, 3);
      for (let j = 0; j < 5; j++) build("minoan", j * 3 - 6, 11, 1.42, 0.7);
      build("shrine", 0, 17, 1.04, 4.34, pi);
    } else if (i === 7) {
      build("sunGate", 0, -8, 2.05, 3.2);
      build("house", -12, -7, 1.14, 2.78);
      for (let sign of [-1, 1])
        for (let j = 0; j < 3; j++)
          build("watchShield", sign * (8 + j * 3), -2, 0.83, 0.87);
    } else {
      build("hollow", -1, -10, 1.38, 4.74);
      for (let j = 0; j < 5; j++)
        build("groveBasalt", -7 + j * 3, -14, 2.6, 1.55, j);
    }
  }
  // Group supplies at their place of use, leaving a clear approach on the plaza side.
  const furnishing = [
    {
      roseBed: [
        [-5.8, 6.55],
        [5.8, 6.55],
        [-7, -9],
        [7, -9],
      ],
      stoneSeat: [
        [-9, 1, 1.48],
        [9, 1, -1.48],
      ],
      offerings: [
        [4, -3],
        [-6, -4],
        [-11, 5],
      ],
      harborGoods: [
        [14, 10],
        [16.6, 9],
      ],
    },
    {
      stoneSeat: [
        [10, 1, -1.25],
        [-5, 8, 0.5],
      ],
      offerings: [
        [11, -6],
        [-8, 4],
      ],
      roseBed: [
        [3, 11],
        [7, 11],
      ],
    },
    {
      spearStand: [
        [4, -11],
        [10, -11],
        [-10, 1],
      ],
      offerings: [
        [-13, 3],
        [15, 11],
      ],
      stoneSeat: [
        [-4, 8],
        [4, 8],
      ],
      grapeStall: [[-12, 8, 0.7]],
      harborGoods: [[-15, 9]],
    },
    {
      harborGoods: [
        [9, -2],
        [10, 0],
        [14, 0],
        [16, 1],
        [-16, 9],
      ],
      offerings: [
        [-1, 12],
        [5, 12],
      ],
      stoneSeat: [[-8, -4, 0.8]],
      figStall: [[-10, 3, 0.9]],
    },
    {
      figStall: [[-9, 1, 0.87]],
      grapeStall: [[10, 2, -1.28]],
      roseBed: [
        [-8, -6],
        [8, -6],
        [9, 10],
        [-9, 10],
      ],
      stoneSeat: [
        [-4, -5],
        [4, -5],
      ],
      offerings: [
        [11, 5],
        [13, -3],
        [-11, 5],
      ],
    },
    {
      figStall: [[9, -4, -0.9]],
      grapeStall: [[-7, -5, 0.45]],
      offerings: [
        [-12, 3],
        [-14, 5],
        [-9, 10],
        [6, 10],
      ],
      roseBed: [
        [-5, 15],
        [5, 15],
      ],
      sheaves: [
        [11, 5],
        [12, 6],
      ],
    },
    {
      sheaves: [
        [-16, 6],
        [-15, 9],
        [-11, 9],
      ],
      harborGoods: [
        [15, 2],
        [14, -2],
      ],
      grapeStall: [[9, 6, -1.4]],
      offerings: [
        [9, -7],
        [7, -9],
      ],
      stoneSeat: [
        [-8, -3, 1.3],
        [-10, -3, 1.3],
      ],
    },
    {
      spearStand: [
        [-9, 1],
        [9, 1],
        [14, -6],
        [-15, -3],
      ],
      harborGoods: [
        [-13, 1],
        [12, 2],
      ],
      stoneSeat: [
        [-4, 9],
        [4, 9],
      ],
      offerings: [
        [7, 14],
        [-11, 8],
      ],
    },
    {
      sheaves: [
        [8, 6],
        [6, 8],
        [10, 5],
      ],
      stoneSeat: [[-9, 2, 1]],
      offerings: [
        [-13, 8],
        [-15, 6],
      ],
      roseBed: [
        [-12, 1],
        [-8, 7],
        [4, -6],
      ],
    },
  ];
  const radii = {
    roseBed: 1,
    stoneSeat: 1.42,
    offerings: 1.16,
    harborGoods: 1.11,
    spearStand: 1.25,
    figStall: 1.94,
    grapeStall: 1.94,
    sheaves: 0.7,
  };
  furnishing.forEach((groups, i) => {
    for (const [k, points] of Object.entries(groups))
      for (const [u, v, a = 0] of points) {
        const x = regions[i].x + u,
          z = regions[i].z + v,
          r = radii[k];
        if (!nearBlock(x, z, r + 0.15)) {
          const obj = put(k, x, z, 1, a, r, -0.035);
          if (k.endsWith("Stall"))
            for (const d of [-0.84, 0, 0.84])
              obstacles.push({
                x: x + 1.64 * sin(a) + d * cos(a),
                z: z + 1.64 * cos(a) - d * sin(a),
                r: 0.68,
              });
          props.push({
            k,
            x,
            z,
            r,
            obj,
            i,
            baseY: obj.position.y,
            baseRot: a,
            baseScale: 1,
          });
        }
      }
  });
  // Bake the actual lanes after laying foundations. A distance field around
  // masonry keeps the painted paths and minimap clear of walls and stalls.
  const size = 225,
    at = (x, z) => x + 112 + (z + 112) * size;
  const cost = new Float32Array(size * size).fill(1);
  for (const o of obstacles) {
    const w = Math.ceil(o.r + 3);
    for (let dx = -w; dx <= w; dx++)
      for (let dz = -w; dz <= w; dz++) {
        const x = Math.round(o.x) + dx,
          z = Math.round(o.z) + dz;
        const clearance = hypot(o.x - x, o.z - z) - o.r;
        const i = at(x, z);
        cost[i] = max(
          cost[i],
          clearance < 0 ? 65 : 1 + max(0, 2.1 - clearance) ** 2 * 2,
        );
      }
  }
  function path(a, b, w) {
    const root = at(a.x, a.z),
      end = at(b.x, b.z);
    const distance = new Float32Array(cost.length).fill(Infinity);
    const parent = new Int32Array(cost.length),
      queue = [root],
      queued = new Uint8Array(cost.length);
    distance[root] = 0;
    for (let j = 0; j < queue.length; j++) {
      const i = queue[j];
      queued[i] = 0;
      if (distance[i] >= distance[end]) continue;
      const x = (i % size) - 112,
        z = Math.floor(i / size) - 112;
      if (abs(x) > 92 || abs(z) > 92) continue;
      for (let u = -1; u <= 1; u++)
        for (let v = -1; v <= 1; v++) {
          if (!u && !v) continue;
          const n = i + u + v * size;
          const length = distance[i] + cost[n] * (u && v ? 1.414 : 1);
          if (length >= distance[n] - 0.0001) continue;
          distance[n] = length;
          parent[n] = i;
          if (!queued[n]) {
            queue.push(n);
            queued[n] = 1;
          }
        }
    }
    d.lineCap = d.lineJoin = "round";
    d.beginPath();
    d.moveTo(b.x, b.z);
    let j = 0;
    for (let n = end; n && n !== root; n = parent[n]) {
      if (++j % 3) continue;
      const x = (n % size) - 112,
        z = Math.floor(n / size) - 112;
      const next = parent[n];
      d.quadraticCurveTo(
        x,
        z,
        (x + (next % size) - 112) / 2,
        (z + Math.floor(next / size) - 112) / 2,
      );
    }
    d.lineTo(a.x, a.z);
    for (const [color, delta] of [
      ["#e9c17342", 1.7],
      ["#dba65888", 0.5],
      ["#e7bf80", 0],
      ["#ebcc8f", -0.83],
    ]) {
      d.strokeStyle = color;
      d.lineWidth = w + delta;
      d.stroke();
    }
  }
  for (const [a, b] of track) path(regions[a], regions[b], 3.3);
  for (let i = 0; i < 9; i++) {
    const { x, z } = regions[i];
    for (const place of stops.slice(i * 4 + 1, i * 4 + 4))
      path(regions[i], place, 2.24);
    if ([1, 8].includes(i)) continue;
    d.save();
    d.translate(x, z);
    d.fillStyle = i === 6 ? "#d59a71" : "#dfc492";
    d.beginPath();
    d.arc(0, 0, 7.74, 0, pi * 2);
    d.fill();
    d.clip();
    for (let j = -7; j < 7; j++)
      for (let k = -5; k < 5; k++) {
        d.fillStyle = rand() < 0.5 ? "#fcf0cf52" : "#73391e11";
        d.fillRect(k * 2 + (j % 2), j * 1.33, 1.93, 1.25);
      }
    for (const [r, w, col] of [
      [6.75, 0.34, "#9a5833"],
      [6.25, 0.16, "#af682e"],
      [4.95, 0.15, "#fff1b3"],
      [2.43, 0.17, "#ba8c50"],
    ]) {
      d.strokeStyle = col;
      d.lineWidth = w;
      d.beginPath();
      d.arc(0, 0, r, 0, pi * 2);
      d.stroke();
    }
    for (let n = 0; n < 40; n++) {
      d.rotate(pi / 20);
      d.fillStyle = "#b98547";
      d.fillRect(5.43, -0.19, 0.54, 0.39);
    }
    d.restore();
  }
  const pixels = d.getImageData(0, 0, 2048, 2048);
  const onRoad = (x, z) => {
    const a =
      (Math.floor((x + 112) * scale) + Math.floor((z + 112) * scale) * 2048) *
      4;
    return (
      pixels.data[a] > 216 &&
      pixels.data[a + 1] > 179 &&
      pixels.data[a + 2] > 116
    );
  };
  for (let j = 0; j < 165000; j++) {
    d.fillStyle = rand() < 0.45 ? "#fdf1b44d" : "#582b1728";
    d.fillRect(
      224 * rand() - 112,
      224 * rand() - 112,
      rand() * 0.27 + 0.08,
      rand() * 0.17 + 0.07,
    );
  }

  map.needsUpdate = true;
  // Distant hills use broad layered silhouettes so the horizon reads as Greek ridges.
  for (let i = 0; i < 64; i++) {
    const a = i * 2.4,
      r = 132 + rand() * 42;
    const s = 10 + rand() * 14;
    put(
      "rock",
      sin(a) * r,
      cos(a) * r,
      s,
      a,
      0,
      -5.5,
      1.95 + rand() * 0.8,
      0.56 + rand() * 0.34,
      1.6 + rand() * 0.7,
    );
  }
  for (let i = 0; i < 840; i++) {
    const x = rand() * 196 - 98,
      z = rand() * 196 - 98;
    if (
      coast(x, z) < 4 ||
      onRoad(x, z) ||
      nearBlock(x, z, 2.4) ||
      stops.some((s) => hypot(s.x - x, s.z - z) < 4.4) ||
      regions.some((s) => hypot(s.x - x, s.z - z) < 9.8)
    )
      continue;
    let at = district(x, z),
      trees = [
        "olive",
        "pine",
        "rose",
        "rock",
        "olive",
        "rose",
        "groveBlossom",
        "pine",
        "groveWildOlive",
      ];
    let k = rand() < 0.36 ? "rock" : rand() < 0.64 ? trees[at] : "pine";
    const size = 0.8 + rand() * (k === "rock" ? 1.41 : 1.1);
    if (k === "rock" && coast(x, z) > 10 && rand() > 0.65) continue;
    put(k, x, z, size, rand() * 6, 0, -0.21);
    obstacles.push({ x, z, r: k === "rock" ? size * 0.84 + 0.21 : 0.62 });
  }
  for (let i = 0; i < 3500; i++) {
    let x = rand() * 201 - 100,
      z = rand() * 201 - 100;
    if (
      coast(x, z) < 0.8 ||
      nearBlock(x, z, 0.78) ||
      onRoad(x, z) ||
      onRoad(x + 0.9, z) ||
      onRoad(x - 0.9, z) ||
      onRoad(x, z + 0.9) ||
      onRoad(x, z - 0.9) ||
      regions.some((r) => hypot(x - r.x, z - r.z) < 9.6)
    )
      continue;
    const k = rand() < 0.84 ? "groveSedge" : "bloom";
    put(k, x, z, 0.34 + 0.63 * rand(), rand() * 6);
  }
  for (let i = 0; i < 60; i++) {
    const a = rand() * pi * 2,
      l = 96 + rand() * 4;
    put("rock", l * cos(a), l * sin(a), 1 + rand() * 2, a, 0, -0.5);
  }
  const swayKeys = new Set([
    "olive",
    "pine",
    "rose",
    "groveBlossom",
    "groveWildOlive",
    "groveSedge",
    "bloom",
  ]);
  for (const [key, ms] of Object.entries(batches)) {
    const k = key.split(":")[0],
      group = disposeOf(
        new T.InstancedMesh(
          geo[k],
          swayKeys.has(k) ? materials.leaf : materials.mesh,
          ms.length,
        ),
      );
    ms.forEach((m, j) => {
      group.setMatrixAt(j, m);
      const x = m.elements[12],
        z = m.elements[14];
      if (k !== "groveSedge" && k !== "bloom" && hypot(x, z) < 110) {
        const sc = hypot(m.elements[0], m.elements[2]);
        blockers.push({
          x,
          z,
          m,
          j,
          group,
          r: (k === "pine" ? 1.85 : k === "rock" ? 1.75 : 2.95) * max(1, sc),
          hidden: false,
        });
      }
    });
    group.castShadow = !["groveSedge", "bloom"].includes(k);
    group.receiveShadow = true;
    group.computeBoundingSphere();
    scene.add(group);
    clutter.push(group);
  }
  const hiddenMatrix = new T.Matrix4().makeTranslation(0, -90, 0),
    vignette = makeVignette(scene);
  // In-world evidence stays in the scene when the dialogue closes.
  const clue = (id, k, dx, dz, dy, scale) => {
    const n = stops[id],
      o = mesh(geo[k], materials.mesh);
    o.position.set(n.x + dx, y(n.x + dx, n.z + dz) + dy, n.z + dz);
    o.scale.setScalar(scale);
    o.castShadow = true;
    return o;
  };
  const cloth = clue(17, "ionCloth", -2.26, -1.5, 0.15, 0.92);
  cloth.rotation.x = -pi / 2;
  stops[17].trace = [cloth.position];
  const mouse = clue(26, "fieldMouse", 0, 1, 0, 1.08);
  stops[26].trace = [
    [-5, 0],
    [-8, -4],
    [-4, -4],
    [-1, -1.5],
  ].map(([u, v]) => ({ x: stops[26].x + u, z: stops[26].z + v }));
  const well = stops[21],
    hoist = clue(21, "wellFrame", 0, 0, 0, 1),
    jug = clue(21, "pot", 0, 0, 0.49, 0.59);
  const rope = mesh(geo.wellRope, materials.mesh);
  const hero = actor("messenger", 0, 8, 2.26);
  const traffic = Array.from({ length: 8 }, (_, i) =>
    mesh(geo[i % 2 ? "ship" : "oracleBoat"], materials.mesh),
  );
  const flock = Array.from({ length: 9 }, () =>
    mesh(geo.doveBird, materials.mesh),
  );
  const rewardSets = [
    [
      "columnLight",
      [
        [-4, 1],
        [4, 1],
      ],
    ],
    [
      "cosmosShard",
      Array.from({ length: 19 }, (_, j) => [
        cos(j * 2) * 9,
        sin(j * 2) * 9,
        6 + (j % 4),
      ]),
    ],
    ["thebanBanner", Array.from({ length: 7 }, (_, j) => [(j - 3) * 4.5, -16])],
    [
      "columnLight",
      [
        [-13, -10],
        [-14, -7],
        [-13, -4],
      ],
    ],
    [
      "olive",
      [
        [-15, 2],
        [-15, 8],
        [15, 2],
        [15, 8],
      ],
    ],
    [
      "spring",
      [
        [-4, 0],
        [4, 0],
        [0, 5],
      ],
    ],
    [
      "bloom",
      Array.from({ length: 40 }, (_, j) => [
        7 * sin(2.4 * j),
        7 * cos(2.4 * j),
      ]),
    ],
    [
      "altar",
      [
        [-4, -4],
        [0, -4],
        [4, -4],
      ],
    ],
    [
      "corn",
      Array.from({ length: 48 }, (_, j) => [
        ((j % 12) - 6) * 0.82 + (j % 12 < 6 ? -2 : 3),
        11 + 1.1 * Math.floor(j / 12),
      ]),
    ],
  ];
  rewardSets.forEach(([k, list], i) =>
    list.forEach(([dx, dz, lift = 0], j) => {
      const r = regions[i],
        o = mesh(geo[k], materials.mesh);
      o.position.set(r.x + dx, y(r.x + dx, r.z + dz) + lift, r.z + dz);
      o.castShadow = true;
      const radius = {
        columnLight: 1.06,
        olive: 0.7,
        spring: 1.5,
        altar: 1.2,
        thebanBanner: 0.56,
      }[k];
      if (radius) {
        const at = { obj: o, x: r.x + dx, z: r.z + dz, r: radius, k };
        if (k === "altar")
          props.push({ ...at, i, locked: true, baseRot: 0, baseScale: 1 });
        scenery.push(at);
        obstacles.push({ ...at, unlocks: i });
      }
      wonders.push({
        o,
        i,
        j,
        base: o.position.y,
        size: memo.done[i] ? 1 : 0,
        solid: !!radius,
      });
    }),
  );
  const animateCraft = crafts.install(props, memo, disposeOf);
  function project(x, z, h = 0) {
    const v = new T.Vector3(x, y(x, z) + h, z).project(camera);
    if (v.z >= 1 || v.z < 0) return null;
    return { x: (v.x + 1) * 720, y: (1 - v.y) * 405 };
  }
  const skyTints = [
      0xffffff, // Delphi
      0x68509a, // Grove of Memory
      0xf6d8bc, // Thebes
      0xdce8f4, // Cape Caphereus
      0xfffdf6, // Athens
      0xffe9cc, // Argos
      0xffdfc8, // Knossos
      0xe7f4ea, // Laconia
      0xd2e8d8, // Arcadia
    ].map((c) => new T.Color(c)),
    fogTints = [
      0xfae8ca, // Delphi
      0x4e4873, // Grove of Memory
      0xebd0ad, // Thebes
      0xc7d9e8, // Cape Caphereus
      0xf7ebd2, // Athens
      0xf4d7ad, // Argos
      0xf2caa3, // Knossos
      0xdde8cf, // Laconia
      0xc6dec4, // Arcadia
    ].map((c) => new T.Color(c)),
    sunLevels = [2.65, 1.05, 2.38, 2.15, 2.72, 2.78, 2.58, 2.42, 2.02],
    hemiLevels = [1.08, 1.18, 1.02, 1.14, 1.12, 1.05, 1.02, 1.12, 1.16],
    curSky = new T.Color(0xffffff),
    curFog = new T.Color(0xfae8ca);
  // Subtle pulsing ground ring marking interactive sites and active clues
  const beaconMat = disposeOf(
      new T.MeshBasicMaterial({
        color: 0xffdf7a,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    ),
    beaconRing = mesh(disposeOf(new T.CircleGeometry(1.18, 32)), beaconMat);
  beaconRing.rotation.x = -pi / 2;
  beaconRing.visible = false;
  function render(yaw, pitch, distance, focus, subject, ringAt) {
    stageClock.value = t;
    const { x, z } = hero,
      yy = y(x, z),
      dest = focus || hero;
    const height = y(dest.x, dest.z) + 1.44 - (dest.lower || 0);
    camera.position.set(
      dest.x + sin(yaw) * distance * cos(pitch),
      height + sin(pitch) * distance,
      dest.z + cos(yaw) * distance * cos(pitch),
    );
    camera.position.y = max(
      camera.position.y,
      y(camera.position.x, camera.position.z) + 0.85,
    );
    camera.lookAt(dest.x, height, dest.z);
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    moveShore(sky);
    sun.position.set(x - 20, yy + 32, z + 14);
    sun.target.position.set(x, yy, z);
    const regIdx = district(x, z),
      blend = 1 - exp(-dt * 2.1);
    curSky.lerp(skyTints[regIdx], blend);
    curFog.lerp(fogTints[regIdx], blend);
    sky.material.color.copy(curSky);
    scene.fog.color.copy(curFog);
    hemi.intensity += (hemiLevels[regIdx] - hemi.intensity) * blend;
    sun.intensity += (sunLevels[regIdx] - sun.intensity) * blend;
    if (waves) waves.value = t;
    if (ringAt) {
      beaconRing.visible = true;
      beaconRing.position.set(ringAt.x, y(ringAt.x, ringAt.z) + 0.08, ringAt.z);
      const pulse = 0.86 + 0.16 * sin(t * 3.8);
      beaconRing.scale.setScalar((ringAt.r || 1.2) * pulse);
      beaconMat.opacity = 0.18 + 0.14 * sin(t * 3.8);
      beaconMat.color.setHex(ringAt.color || 0xffdf7a);
    } else beaconRing.visible = false;
    const cx = camera.position.x,
      cz = camera.position.z,
      ux = cx - dest.x,
      uz = cz - dest.z;
    for (const a of scenery) {
      const w = clamp(
        ((a.x - dest.x) * ux + (a.z - dest.z) * uz) /
          (ux * ux + uz * uz + 0.001),
        0,
        1,
      );
      a.obj.visible =
        a.obj === focus?.item ||
        !(
          w > (focus?.item ? 0.01 : 0.18) &&
          hypot(a.x - dest.x - w * ux, a.z - dest.z - w * uz) <
            a.r + (a.k === "crystal" ? 2.45 : focus?.item ? 1.49 : 0.53)
        );
    }
    for (const group of clutter) {
      const b = group.boundingSphere;
      group.visible =
        (b.center.x - cx) ** 2 + (b.center.z - cz) ** 2 < (b.radius + 122) ** 2;
    }
    for (const a of blockers) {
      if (!a.hidden && (abs(a.x - cx) > 26 || abs(a.z - cz) > 26)) continue;
      const w = clamp(
        ((a.x - dest.x) * ux + (a.z - dest.z) * uz) /
          (ux * ux + uz * uz + 0.001),
        0,
        1.15,
      );
      const hidden =
        w > 0.04 &&
        (a.x - dest.x - w * ux) ** 2 + (a.z - dest.z - w * uz) ** 2 <
          (a.r + (focus?.item ? 0.86 : 0)) ** 2;
      if (hidden !== a.hidden) {
        a.group.setMatrixAt(a.j, hidden ? hiddenMatrix : a.m);
        a.group.instanceMatrix.needsUpdate = true;
        a.hidden = hidden;
      }
    }
    for (const person of people) {
      const { a, rig } = person,
        dis = hypot(person.x - x, person.z - z);
      rig.base.visible = dis < 48;
      if (dis >= 48) continue;
      if (person !== hero)
        person.face =
          dis < 10
            ? atan2(x - person.x, z - person.z)
            : sin(t * 0.8 + person.z) * 0.32;
      a.rotation +=
        atan2(sin(person.face - a.rotation), cos(person.face - a.rotation)) *
        (1 - exp(-dt * 13));
      a.pilgrim = person === hero;
      a.greet = person !== hero && dis < 8 && !subject;
      a.monologue = subject === person;
      a.x = person.x;
      a.y = person.z;
      rig.base.position.set(a.x, y(a.x, a.y), a.y);
      poseFigure(a, rig, person.h);
    }
    const target = stops[26].trace[memo.trackMouse ?? 0];
    mouse.visible = !!target && memo.trackMouse != null;
    if (mouse.visible) {
      const dx = target.x - mouse.position.x,
        dz = target.z - mouse.position.z;
      const distance = hypot(dx, dz),
        amount = min(1, (dt * 4.75) / max(0.001, distance));
      mouse.position.x += dx * amount;
      mouse.position.z += dz * amount;
      mouse.position.y =
        y(mouse.position.x, mouse.position.z) +
        abs(sin(t * 14)) * (distance > 0.22 ? 0.13 : 0.02);
      mouse.rotation.y = atan2(dx, dz);
    }
    cloth.visible = !memo.traceCloth;
    jug.visible = hoist.visible = rope.visible = well.obj.visible;
    const lift = memo.found[21] ? 3 : well.lift || 0;
    jug.position.y +=
      (well.anchor.y + 0.5 + 0.44 * lift - jug.position.y) * (1 - exp(-dt * 8));
    const base = jug.position.y + 0.69,
      top = well.anchor.y + 2.95;
    rope.scale.y = top - base;
    rope.position.set(well.x, (base + top) / 2, well.z);
    for (const node of stops) {
      if (!node.obj) continue;
      if (node.ship) {
        node.pool.visible = node.obj.visible;
        node.obj.position.y = node.anchor.y + 0.05 * sin(1.4 * t);
        node.obj.rotation.z = 0.045 * sin(t * 2);
      }
      let q = t - (node.pulse ?? -100);
      if (
        q < 1.25 &&
        ![
          "spring",
          "pine",
          "stela",
          "deadwood",
          "well",
          "olive",
          "brightCypress",
          "omphalos",
          "altar",
          "cow",
        ].includes(regions[node.i].sites[node.j][0])
      ) {
        let a = sin((q * pi) / 1.25);
        node.obj.position.y = node.anchor.y + a * 0.43;
        node.obj.rotation.y = 0.22 + a * 0.45;
      } else if (node.pulse != null) {
        node.obj.position.copy(node.anchor);
        node.obj.rotation.set(0, 0.22, 0);
        delete node.pulse;
      }
    }
    for (let j = 0; j < traffic.length; j++) {
      const o = traffic[j],
        a = j * pi * 0.25 + t * 0.024;
      o.position.set(107 * sin(a), -0.22 + sin(t * 2 + j) * 0.12, 107 * cos(a));
      o.scale.setScalar(1.53);
      o.rotation.set(0.058 * sin(t + j), a, 0.04 * sin(t * 1.8 + j));
    }
    for (let j = 0; j < flock.length; j++) {
      const o = flock[j],
        a = t * 0.27 + j * 2.34,
        r = 16 + j * 5;
      o.position.set(r * sin(a), 14 + 1.04 * cos(t * 0.66 + j), r * cos(a));
      o.rotation.set(0.11 * cos(a), a, 0.18 * sin(a * 4.2));
    }
    for (const r of wonders) {
      if (memo.done[r.i]) r.size = min(1, r.size + dt * 1.38);
      r.o.visible = r.size > 0 && (!r.solid || r.o.visible);
      r.o.scale.setScalar(max(0.001, r.size));
      if (r.i === 1) {
        r.o.position.y = r.base + sin(t + r.j) * 0.71;
        r.o.rotation.y = t;
      }
    }
    animateCraft();
    vignette.update(yaw);
    optics.draw(scene, camera, "walk");
  }
  return {
    vignette,
    terrain,
    stops,
    props,
    hero,
    project,
    render,

    blocked,
    district,
    coast,
    dispose() {
      sun.shadow.dispose();
      for (const item of trash) item.dispose();
      scene.clear();
    },
  };
}
