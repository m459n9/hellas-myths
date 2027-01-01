"use strict";
// Dedicated sets for the four journeys of Heracles. All surfaces use field
// coordinates, including the shoreline and marks in the snow. No game RNG.
const scenery = (() => {
  const sets = ["boar", "cretanBull", "mares", "hippolyta"];
  let owner,
    encounter,
    callbacks = [],
    disposable = [],
    randomState;
  const keep = (resource) => (disposable.push(resource), resource);
  const random = () =>
    (randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0) /
    4294967296;
  const between = (a, b) => a + (b - a) * random();
  const { sin, cos, PI } = Math;

  // Layer brushed colour, limestone, cracks, wheel ruts and relief shadows.
  // Paint directly on the generated map, already owned by terrain().
  function surface() {
    const map = ground.material.map,
      el = map.image,
      q = el.getContext("2d");
    const snow = g.kind === "boar",
      court = g.kind === "cretanBull",
      east = g.kind === "mares";
    q.save();
    q.setTransform(
      el.width / 55,
      0,
      0,
      el.height / 40,
      el.width / 2,
      el.height / 2,
    );
    function brush(x, z, w, h, colour, angle = 0) {
      q.save();
      q.translate(x, z);
      q.rotate(angle);
      q.scale(w, h);
      const grad = q.createRadialGradient(0, 0, 0, 0, 0, 1);
      grad.addColorStop(0, colour);
      grad.addColorStop(1, colour.slice(0, 7) + "00");
      q.fillStyle = grad;
      q.fillRect(-1, -1, 2, 2);
      q.restore();
    }
    const wash = q.createRadialGradient(0, 0, 3, 0, 0, 27);
    wash.addColorStop(
      0,
      snow ? "#e5effcd5" : court ? "#edbb8999" : east ? "#eec387" : "#f6d79f",
    );
    wash.addColorStop(
      0.58,
      snow ? "#8db8dfdc" : court ? "#dfa886c7" : east ? "#b57e4f" : "#9cb679",
    );
    wash.addColorStop(
      1,
      snow ? "#6086b5fc" : court ? "#b57056ff" : east ? "#73503b" : "#305748",
    );
    q.fillStyle = wash;
    q.fillRect(-29, -21, 58, 42);
    for (let i = 0; i < 650; i++) {
      brush(
        between(-25, 25),
        between(-15, 15),
        between(0.3, 5),
        between(0.2, 2.75),
        i % 2
          ? snow
            ? "#396ca53c"
            : "#77384021"
          : snow
            ? "#fffffff0"
            : "#ffe9975f",
        between(-0.5, 0.5),
      );
    }
    if (snow) {
      const drift = g.lab.drift;
      brush(drift.x, drift.y, drift.r * 1.8, drift.r * 1.5, "#719bdedd");
      brush(drift.x, drift.y, drift.r * 1.3, drift.r * 1.1, "#fffffffe");
      for (let i = 0; i < 120; i++) {
        const a = between(0, PI * 2),
          r = between(0.75, 1.14) * drift.r;
        brush(
          drift.x + r * cos(a),
          drift.y + r * sin(a),
          1,
          0.5,
          "#ffffffef",
          a,
        );
      }
    } else if (court) {
      // Knossian double horns; broad gaps keep the combat telegraphs readable.
      q.save();
      q.fillStyle = "#7e2f2566";
      q.strokeStyle = "#72231583";
      for (const r of [4.85, 5.04, 5.7, 5.8, 8.2]) {
        q.beginPath();
        q.arc(0, 0, r, 0, PI * 2);
        q.lineWidth = 0.067;
        q.stroke();
      }
      for (let i = 0; i < 64; i++) {
        q.rotate(PI / 32);
        q.beginPath();
        q.moveTo(5.06, -0.23);
        q.lineTo(5.52, 0);
        q.lineTo(5.06, 0.23);
        q.fill();
      }
      q.fillStyle = "#74231a70";
      q.beginPath();
      q.moveTo(-3.9, -2.45);
      q.bezierCurveTo(-3, -0.5, -1.5, -0.8, 0, 0.3);
      q.bezierCurveTo(1.5, -0.8, 3, -0.5, 3.9, -2.45);
      q.quadraticCurveTo(3.65, 0.47, 1.24, 0.95);
      q.lineTo(0.7, 2.67);
      q.lineTo(-0.7, 2.67);
      q.lineTo(-1.24, 0.95);
      q.quadraticCurveTo(-3.65, 0.47, -3.9, -2.45);
      q.fill();
      q.fillStyle = "#f1cc86b0";
      for (const s of [-1, 1]) {
        q.beginPath();
        q.ellipse(0.71 * s, 0.58, 0.34, 0.115, -s * 0.56, 0, PI * 2);
        q.fill();
      }
      q.restore();
    } else {
      // Trails lead out of the stables or down from the Amazon encampment.
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 95; i++) {
          const k = i / 95,
            x = -18 + 35 * k,
            y = (j - 1) * 4 + sin(k * 5.4 + j) * 2 + 2.5;
          brush(
            x,
            y,
            1.5,
            between(1.6, 2.45),
            east ? "#ffe0a12e" : "#ffe0a14d",
          );
        }
      }
      if (east) {
        const d = g.lab.dike;
        for (let i = 0; i < 82; i++) {
          const x = i * 0.54 - 23;
          brush(x, d.y - Math.sin((x - d.x) * 0.47) * 1.2, 1, 2, "#50332f66");
        }
      }
    }
    for (const a of g.decor) {
      if (
        [
          "pine",
          "olive",
          "minoan",
          "thebanBanner",
          "dike",
          "snowBank",
        ].includes(a.id)
      )
        brush(a.x, a.y, 2, 1.12, snow ? "#264877a4" : "#301724b1");
    }
    for (let i = 0; i < 25200; i++) {
      const x = between(-25, 25),
        y = between(-17, 17),
        w = between(0.02, 0.156);
      q.fillStyle =
        i % 3
          ? snow
            ? "#ffffff83"
            : "#fffacf5a"
          : snow
            ? "#3d62a129"
            : "#603d3536";
      q.beginPath();
      q.ellipse(x, y, w, w * 0.46, between(-0.39, 0.39), 0, PI * 2);
      q.fill();
    }
    q.restore();
    map.needsUpdate = true;
  }

  // A moving, foam-fringed shoreline. A breach grows laterally from the
  // embankment, so water never appears under the player before the action.
  function shoreline() {
    const east = g.kind === "mares",
      d = g.lab.dike,
      ship = g.lab.ship;
    const mat = keep(
      new T.MeshBasicMaterial({ transparent: true, depthWrite: false }),
    );
    const water = {
      clock: stageClock,
      bank: { value: ship.x + (east ? -1.42 : 1.25) },
      signX: { value: east ? 1 : -1 },
      surge: { value: -1 },
      breach: { value: new T.Vector2(d?.x || 0, d?.y || 0) },
    };
    mat.customProgramCacheKey = () => "shore-break";
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, water);
      shader.vertexShader =
        "varying vec2 pos;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n pos=(modelMatrix*vec4(position,1.)).xz;",
        );
      shader.fragmentShader = `varying vec2 pos;
        uniform float clock,bank,signX,surge;uniform vec2 breach;
        void main(){
          float z=pos.y,x=pos.x,t=clock;
          float wave=sin(z*3.5-t*1.36)*.09+sin(z*1.26+t)*.13;
          float coast=(x-bank)*signX+sin(z*.58)*.84+sin(z*1.52)*.35+wave;
          float u=x-breach.x;
          float channel=1.34-abs(z-breach.y+sin(u*.47)*1.2)+sin(x*3.+t)*.07;
          float stream=min(channel,surge-abs(u)*.62);
          float edge=max(coast,stream);
          if(edge<-.16)discard;
          float longwave=.83*sin(x*2.64+z*.97+t)+.57*cos(z*4.67-x*.87-t*.76);
          float swell=sin(z*5.62-x*.66+t*.9+longwave*1.62);
          float ripple=sin(x*.52+z*19.3+longwave*2.01+t*1.36+sin(x*4.83+t*.99));
          float rip=longwave*.64+swell*.55+ripple*.19;
          vec3 col=mix(vec3(.057,.65,.55),vec3(.012,.141,.28),smoothstep(.08,6.,edge));
          col+=vec3(.008,.051,.058)*rip;
          float foam=1.-smoothstep(.045,.25,abs(edge-.14+sin(z*17.-t)*.066));
          foam+=smoothstep(1.52,2.,ripple+swell)*smoothstep(-.12,.7,longwave)+.53*(1.-smoothstep(.01,.074,abs(edge-.68+wave*1.43)));
          col=mix(col,vec3(.87,.99,1.),clamp(foam,0.,1.));
          gl_FragColor=vec4(col,smoothstep(-.16,.11,edge)*.94);
          #include <colorspace_fragment>
        }`;
    };
    const sea = new T.Mesh(geo.plane, mat);
    sea.position.y = 0.024;
    sea.rotation.x = -PI / 2;
    sea.scale.set(120, 120, 1);
    land.add(sea);
    let started;
    callbacks.push(() => {
      if (d && g.lab.flooded) {
        started ??= t;
        const elapsed = t - started;
        water.surge.value = Math.min(40, 0.4 + elapsed * 7.2);
        const rec = avatars.get(d);
        if (rec) {
          rec.obj.position.y = -Math.min(2, elapsed * 2);
          rec.obj.rotation.z = Math.min(0.73, elapsed);
          rec.shade.visible = false;
        }
      }
      const vessel = avatars.get(ship)?.obj;
      if (vessel) {
        vessel.position.y += 0.06 + 0.047 * sin(2.38 * t);
        vessel.rotation.x = 0.036 * sin(2.17 * t);
      }
    });
  }
  function dressing() {
    const batches = new Map();
    function barrel(n, pointed) {
      const shape = keep(new T.BufferGeometry()),
        v = [];
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * PI) / n,
          b = ((i + 1) * 2 * PI) / n;
        const L = [cos(a), -0.5, sin(a)],
          R = [cos(b), -0.5, sin(b)];
        const U = [L[0], 0.5, L[2]],
          V = [R[0], 0.5, R[2]];
        v.push(0, -0.5, 0, ...L, ...R);
        if (pointed) v.push(...L, 0, 0.5, 0, ...R);
        else v.push(...L, ...U, ...R, ...U, ...V, ...R, 0, 0.5, 0, ...V, ...U);
      }
      shape.setAttribute("position", new T.Float32BufferAttribute(v, 3));
      shape.computeVertexNormals();
      return shape;
    }
    const cone = barrel(12, true);
    const rock = keep(new T.SphereGeometry(1, 7, 5));
    const round = barrel(12, false);
    const white = keep(
      new T.MeshLambertMaterial({ color: 0xffffff, flatShading: true }),
    );
    const object = new T.Object3D();
    const add = (shape, col, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => {
      if (!batches.has(shape)) batches.set(shape, []);
      object.position.set(x, y, z);
      object.rotation.set(rx, ry, rz);
      object.scale.set(w, h, d);
      object.updateMatrix();
      batches.get(shape).push([object.matrix.clone(), col]);
    };
    const box = (...args) => add(geo.slab, ...args);
    const place = (id, x, z, s, angle = 0, lift = 0) =>
      add(id, null, x, lift, z, s, s, s, 0, angle);
    // Drop the default edge rows of Olympus & the Aegean. They would put
    // an Olympian temple on Erymanthos, or olive trees in the open sea.
    for (const obj of land.children) {
      if (obj.isInstancedMesh && g.kind !== "cretanBull") obj.visible = false;
    }
    const wood = 0x71402f,
      tan = 0xe5ad62,
      gold = 0xffc454;
    function fence(x, z, n, yaw) {
      for (let j = 0; j <= n; j++) {
        const a = x + 2.2 * j * cos(yaw),
          b = z - 2.2 * j * sin(yaw);
        box(wood, a, 0.81, b, 0.24, 1.67, 0.24, 0, yaw, 0.036 * sin(j));
        box(tan, a, 1.48, b, 0.26, 0.086, 0.26, 0, yaw);
        if (j < n)
          for (const h of [0.57, 1.21])
            box(
              h > 1 ? 0xb86f43 : 0x925a41,
              a + 1.1 * cos(yaw),
              h,
              b - 1.1 * sin(yaw),
              2.24,
              0.18,
              0.19,
              0,
              yaw,
              0.04 * cos(j),
            );
      }
    }
    if (g.kind === "boar") {
      world.background.setHex(0xb3cde7);
      skyLight.color.setHex(0xfff4f9);
      sun.color.setHex(0xf5f9fc);
      for (let i = 0; i < 29; i++) {
        const x = i % 3 === 0 ? (i % 2 ? -18.6 : 18.6) : between(-24, 24);
        const z = i % 3 === 0 ? between(-14, 8) : between(-17.2, -12.25);
        const height = between(2.1, 6.4);
        add(rock, 0x65759d, x, 0.27, z, 2.6, height * 0.36, 1.8, 0.16, i);
        add(
          rock,
          0xdaeeff,
          x,
          height * 0.19,
          z,
          2.44,
          height * 0.23,
          1.86,
          0.03,
          i,
        );
        for (let j = 0; j < 4; j++) {
          const h = height * (0.32 + j * 0.169),
            r = height * (0.264 - j * 0.041);
          add(cone, 0x186865, x, h, z, r, height * 0.46, r, 0, j);
          add(
            cone,
            0xdcedff,
            x,
            h + height * 0.047,
            z,
            r * 0.91,
            height * 0.423,
            r * 0.91,
            0,
            j,
          );
        }
      }
      for (const side of [-1, 1])
        for (let i = 0; i < 46; i++) {
          const x = between(-20, 20),
            z = side * between(9.35, 11.26),
            h = between(0.1, 0.52);
          add(rock, 0x7893b8, x, 0, z, h * 1.26, h, h, 0.13, x);
          add(rock, 0xf4fbff, x, h * 0.58, z, h * 1.3, h * 0.59, h, 0.13, x);
        }
    } else if (g.kind === "cretanBull") {
      world.background.setHex(0xf7d2ab);
      skyLight.color.setHex(0xffddb6);
      for (const i of [-1, 0, 1]) {
        const x = i * 14,
          z = -13.28 - Math.abs(i) * 1.6;
        for (let j = 0; j < 5; j++)
          box(
            j % 2 ? 0xd09371 : 0xffdda7,
            x,
            0.14 + j * 0.25,
            z,
            14,
            0.27,
            6.5 - j * 0.54,
          );
        box(0x965437, x, 3.05, z - 1.8, 14, 4.2, 0.48);
        for (let j = -2; j <= 2; j++) {
          place("minoan", x + j * 2.8, z + 1.92, 1.04, 0, 1.21);
          box(
            j % 2 ? 0x1d3041 : 0x1e827b,
            x + j * 2.8,
            2.91,
            z - 1.4,
            1.7,
            3.65,
            0.27,
          );
        }
        for (let j = 0; j < 5; j++)
          box(
            [0x572738, gold, 0x164d5d, 0x99392d, 0xffddbc][j],
            x,
            5.11 + j * 0.24,
            z,
            14,
            0.25,
            5.3 + 0.16 * j,
          );
        for (let j = -9; j <= 9; j++)
          box(gold, x + j * 0.71, 5.6, z + 2.88, 0.19, 0.19, 0.12, 0, 0, 0.78);
        for (let j = -1; j <= 1; j++) {
          box(0xf8e6bb, x + j * 4.9, 6.36, z + 1.95, 2.46, 0.49, 0.89);
          for (const sign of [-1, 1])
            add(
              cone,
              0xffedc2,
              x + j * 4.9 + sign,
              6.94,
              z + 1.95,
              0.4,
              1.49,
              0.42,
              0,
              0,
              -sign * 0.31,
            );
        }
      }
      for (let i = 0; i < 18; i++)
        place(
          "bloom",
          between(-19, 19),
          between(9.38, 10.15),
          between(0.57, 1.22),
          i,
        );
    } else {
      const east = g.kind === "mares",
        side = east ? -1 : 1;
      world.background.setHex(east ? 0xf0bb8b : 0xa3c8bf);
      skyLight.color.setHex(east ? 0xffc998 : 0xd1eaff);
      sun.color.setHex(east ? 0xffddbe : 0xfff0d9);
      if (east) {
        // Twin open-front stables and pasture post rails, with breach at the ditch.
        for (let i = 0; i < 2; i++) {
          const x = -13 + i * 11,
            z = -13.5;
          box(wood, x, 1.74, z - 1.88, 10.3, 3.54, 0.32);
          for (let n = -2; n <= 2; n++) {
            const b = x + n * 2.43;
            box(0x9a623d, b, 1.82, z + 1.89, 0.27, 3.64, 0.3);
            for (const h of [0.5, 2.73, 3.44])
              box(tan, b, h, z + 1.89, 0.31, 0.12, 0.36);
          }
          for (const sign of [-1, 1]) {
            box(
              0x9e3825,
              x,
              3.99,
              z + 1.16 * sign,
              10.9,
              0.28,
              2.72,
              0.39 * sign,
            );
            for (let j = -10; j <= 10; j++)
              box(
                0xc86c45,
                x + j * 0.524,
                4.18,
                z + 1.16 * sign,
                0.111,
                0.123,
                2.73,
                0.39 * sign,
              );
          }
          box(wood, x, 3.38, z + 2, 10.6, 0.33, 0.36);
          for (let j = 0; j < 4; j++) {
            add(
              round,
              0xe9aa47,
              x - 3.6 + j * 2.4,
              0.45,
              z + 0.31,
              0.74,
              0.9,
              0.74,
            );
            add(
              round,
              wood,
              x - 3.6 + j * 2.4,
              0.44,
              z + 0.31,
              0.753,
              0.1,
              0.753,
            );
          }
        }
        fence(-16.02, -10.13, 10, 0);
        fence(-16.35, 9.9, 6, PI / 2);
        fence(-16.2, 10.11, 9, 0);
      } else {
        // Amazons' camp, conical pavilions with laced canvas and shield bosses.
        for (let i = 0; i < 4; i++) {
          const x = -3 + i * 6.63,
            z = -13.87 - 0.89 * sin(i),
            cloth = i % 2 ? 0x963e4c : 0x206465;
          add(round, cloth, x, 1.31, z, 2.85, 2.64, 2.85);
          add(cone, cloth, x, 3.99, z, 3.36, 3.42, 3.36);
          add(round, tan, x, 2.41, z, 3.29, 0.17, 3.29);
          add(rock, gold, x, 5.63, z, 0.21, 0.36, 0.21);
          for (let n = 0; n < 12; n++) {
            const a = (n * PI) / 6;
            box(
              0x896048,
              x + 2.87 * sin(a),
              1.32,
              z + 2.87 * cos(a),
              0.14,
              2.64,
              0.14,
            );
            box(
              tan,
              x + 1.63 * sin(a),
              4.05,
              z + 1.63 * cos(a),
              0.064,
              4.63,
              0.064,
              -0.77,
              a,
              0,
            );
          }
          box(0x322337, x, 1.09, z + 2.9, 1.5, 2.18, 0.07);
          for (const s of [-1, 1]) {
            const b = x + s * 1.72;
            box(wood, b, 0.99, z + 3.13, 0.13, 2.11, 0.13);
            add(round, gold, b, 1.16, z + 3.21, 0.765, 0.22, 0.765, PI / 2);
            add(round, 0x753340, b, 1.16, z + 3.33, 0.67, 0.082, 0.67, PI / 2);
            add(rock, gold, b, 1.16, z + 3.39, 0.31, 0.31, 0.23);
          }
        }
        for (let j = 0; j < 7; j++)
          place(
            "groveWildOlive",
            17.45,
            between(-13, 11),
            between(0.76, 1.42),
            j,
          );
      }
      for (let i = 0; i < 76; i++) {
        const x = between(-6, 16) * side,
          z = (i % 2 ? -1 : 1) * between(9.46, 10.52);
        place(
          i % 4 ? "groveSedge" : "groveanemone",
          x,
          z,
          between(0.56, 1.24),
          i,
        );
        if (i % 3 === 0)
          place("groveBasalt", x + 0.41, z + 0.27, between(0.27, 0.89), i);
      }
      for (let i = 0; i < 35; i++) {
        const x = between(-5, 19) * side,
          z = between(-11, 11);
        place("groveSedge", x, z, between(0.26, 0.6), i);
      }
      shoreline();
    }
    // Group repeated shapes in instanced draws. terrain() disposes instances.
    for (const [shape, items] of batches) {
      const prop = typeof shape === "string";
      const mesh = new T.InstancedMesh(
        prop ? geo[shape] : shape,
        prop ? materials.mesh : white,
        items.length,
      );
      items.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m);
        if (!prop) mesh.setColorAt(i, new T.Color(c));
      });
      mesh.receiveShadow = mesh.castShadow = true;
      land.add(mesh);
    }
  }
  function snow() {
    const count = 420;
    const flakes = Array.from({ length: count }, () => [
      between(-25, 25),
      between(0, 9),
      between(-18, 18),
      between(1, 2.6),
    ]);
    const material = keep(
      new T.MeshBasicMaterial({
        color: 0xf7fdff,
        transparent: true,
        opacity: 0.85,

        depthWrite: false,
      }),
    );
    const system = new T.InstancedMesh(geo.disc, material, count);
    system.frustumCulled = false;
    land.add(system);
    // Light snow and alternating heel prints. The previous steps gradually fill in.
    const marks = new T.InstancedMesh(
      geo.disc,
      keep(
        new T.MeshBasicMaterial({
          transparent: true,
          opacity: 0.36,
          color: 0x3c5578,
          depthWrite: false,
        }),
      ),
      24,
    );
    marks.frustumCulled = false;
    land.add(marks);
    const trace = [],
      obj = new T.Object3D();
    let foot = 1;
    callbacks.push(() => {
      flakes.forEach(([x, y, z, v], i) => {
        obj.quaternion.copy(view.quaternion);
        obj.scale.setScalar(0.018 + v * 0.008);
        obj.position.set(
          x + sin(t * v + y) * 0.63,
          9 - ((t * v + y) % 9),
          z + cos(t * v + x) * 0.22,
        );
        obj.updateMatrix();
        system.setMatrixAt(i, obj.matrix);
      });
      system.instanceMatrix.needsUpdate = true;
      const last = trace.at(-1),
        dx = p.x - last?.x,
        dz = p.y - last?.z;
      if (!last || Math.hypot(dx, dz) > 0.95)
        trace.push({
          x: p.x,
          z: p.y,
          angle: last ? Math.atan2(dx, dz) : 0,
          side: (foot = -foot),
          at: t,
        });
      if (trace.length > 24) trace.shift();
      marks.count = trace.length;
      trace.forEach(({ x, z, angle, side, at }, i) => {
        obj.position.set(
          x + cos(angle) * side * 0.18,
          0.023,
          z - sin(angle) * side * 0.18,
        );
        obj.rotation.set(-PI / 2, angle, 0, "YXZ");
        obj.scale
          .set(0.146, 0.31, 1)
          .multiplyScalar(Math.max(0.0001, 1 - (t - at) / 16));
        obj.updateMatrix();
        marks.setMatrixAt(i, obj.matrix);
      });
      marks.instanceMatrix.needsUpdate = true;
    });
  }
  function draw() {
    // Two successive coast levels share a biome. Rebuild the base terrain
    // on a change of set, or when resetting an encounter on the same land.
    if (
      owner === land &&
      encounter !== g &&
      (sets.includes(g.kind) || sets.includes(encounter?.kind))
    )
      terrain(g.biome);
    encounter = g;
    if (owner !== land) {
      owner = land;
      for (const item of disposable) item.dispose();
      disposable = [];
      callbacks = [];
      if (sets.includes(g.kind) && g.lab) {
        randomState = 619 + sets.indexOf(g.kind) * 43;
        surface();
        dressing();
        if (g.kind === "boar") snow();
      }
    }
    for (const update of callbacks) update();
    if (!sets.includes(g.kind)) return;
    // Fade intervening scenery when the camera rotates around a participant.
    for (const item of g.decor) {
      if (
        ![
          "pine",
          "olive",
          "thebanBanner",
          "minoan",
          "ship",
          "oracleBoat",
        ].includes(item.id)
      )
        continue;
      const rec = avatars.get(item);
      if (!rec) continue;
      const { x, y } = screen(item.x, item.y, 0.2);
      const width = (item.id === "minoan" ? 46 : 75) * zoom;
      let visibility = 1;
      for (const actor of [p, ...g.foes]) {
        const at = screen(actor.x, actor.y, 0.06);
        if (y - at.y < -13 || y - at.y > 160 * zoom) continue;
        visibility = Math.min(
          visibility,
          clamp((Math.abs(x - at.x) - width * 0.68) / width, 0, 1),
        );
      }
      if (visibility < 1) {
        let faded = rec.scenicMat;
        if (!faded) {
          faded = rec.scenicMat = keep(materials.mesh.clone());
          faded.onBeforeCompile = materials.mesh.onBeforeCompile;
          faded.customProgramCacheKey = () => "hellas-veiled";
          faded.depthWrite = false;
          faded.transparent = true;
        }
        faded.opacity = 0.24 + 0.76 * visibility;
        rec.obj.material = faded;
      } else rec.obj.material = materials.mesh;
    }
  }
  return { draw };
})();
