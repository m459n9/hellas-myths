"use strict";
// Runtime for the first landscapes. All distance calculations use world units.
// The sky chart is an illustration of Chaos, with no built structures on it.
const horizon = (() => {
  let animations = [],
    release = [],
    stateSeed = 1;
  const random = () =>
    (stateSeed = (Math.imul(1664525, stateSeed) + 1013904223) >>> 0) /
    4294967296;
  const noise = (a, b) => a + (b - a) * random();
  const tau = 2 * Math.PI;
  const keep = (resource) => {
    release.push(resource);
    return resource;
  };
  const paint = (size, draw) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const q = canvas.getContext("2d");
    q.translate(size / 2, size / 2);
    q.scale(size / 1000, size / 1000);
    draw(q);
    const map = keep(new T.CanvasTexture(canvas));
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return keep(
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
  };
  function flat(material, x, z, size, height, order) {
    const mesh = new T.Mesh(geo.plane, material);
    mesh.position.set(x, height, z);
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.setScalar(size);
    mesh.renderOrder = order;
    land.add(mesh);
    return mesh;
  }
  function badgePath(q, x, y, rad, color, n = 4, tip = 0.22) {
    q.beginPath();
    for (let k = 0; k < n * 2; k++) {
      const a = (k * Math.PI) / n,
        f = k % 2 ? tip : 1;
      q.lineTo(x + Math.cos(a) * f * rad, y + Math.sin(a) * f * rad);
    }
    q.closePath();
    q.fillStyle = color;
    q.fill();
  }
  function lamp(q, x, y, r, col) {
    const glow = q.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, col);
    glow.addColorStop(1, col.slice(0, 7) + "00");
    q.fillStyle = glow;
    q.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function orbit(q, r, color, thickness = 2, x = 0, y = 0, fill = false) {
    q.beginPath();
    q.arc(x, y, r, 0, tau);
    if (fill) {
      q.fillStyle = fill;
      q.fill();
    }
    q.lineWidth = thickness;
    q.strokeStyle = color;
    q.stroke();
  }
  function chaos() {
    const brass = "#ffd895",
      gleam = "#a3eeff";
    let field = paint(1536, (q) => {
      q.globalCompositeOperation = "lighter";
      for (let j = 0; j < 5; j++) {
        for (let k = 0; k < 420; k++) {
          const a = k * 0.006 + (j * tau) / 5,
            d = 108 + k * 0.87;
          let x = d * Math.cos(a) + noise(-22, 22),
            y = d * Math.sin(a) + noise(-22, 22);
          lamp(
            q,
            x,
            y,
            noise(8, 54),
            ["#5a23ff08", "#861a720c", "#4374ab0c"][k % 3],
          );
          if (k % 4 === 0)
            badgePath(
              q,
              x,
              y,
              noise(0.7, 3),
              k % 3 ? "#ffc27798" : "#abfbff9a",
            );
        }
      }
      for (let j = 0; j < 29; j++) {
        const a = j * 2.4,
          d = noise(235, 440);
        q.save();
        q.translate(Math.sin(a) * d, Math.cos(a) * d);
        q.rotate(a * 0.65);
        let x = 0,
          h = 0;
        for (let k = 0; k < 5; k++) {
          const next = x + noise(8, 28),
            y = noise(-20, 20);
          q.beginPath();
          q.moveTo(x, h);
          q.lineTo(next, y);
          q.lineWidth = 0.58;
          q.strokeStyle = "#eabff47d";
          q.stroke();
          badgePath(q, x, h, k === 0 ? 4 : 2, "#fff4bc");
          x = next;
          h = y;
        }
        q.restore();
      }
    });
    const dust = flat(field, 0, 0, 39, 0.017, -4);
    const outer = paint(1536, (q) => {
      lamp(q, 0, 0, 438, "#1979b377");
      orbit(q, 405, "#995cd93d", 38);
      orbit(q, 413, "#4b88ffe0", 2);
      orbit(q, 410, "#8045b77a", 7);
      orbit(q, 397, "#ffdf95a8", 1.7);
      orbit(q, 385, "#75d6fc8a", 1.5);
      for (let i = 0; i < 64; i++) {
        q.rotate(tau / 64);
        if (i % 8 === 0) {
          lamp(q, 398, 0, 50, "#9566ff9e");
          badgePath(q, 398, 0, 41, brass);
          badgePath(q, 398, 0, 30, "#452675");
          badgePath(q, 398, 0, 18, gleam);
        } else if (i % 4 === 0) {
          orbit(q, 8, brass, 2, 397, 0, "#3b2567");
          orbit(q, 2, brass, 2, 397, 0);
        } else {
          q.fillStyle = "#e2cdffb0";
          q.fillRect(387, -0.84, i % 2 ? 7 : 16, 1.68);
        }
      }
      q.save();
      for (let k = 0; k < 16; k++) {
        q.rotate(Math.PI / 8);
        q.beginPath();
        q.arc(0, 0, 355, 0.05, 0.32);
        q.lineWidth = 2.6;
        q.strokeStyle = k % 2 ? "#8de7ff64" : "#ffea9f82";
        q.stroke();
        if (k % 2) badgePath(q, 355, 0, 9, "#ffd281a4");
      }
      q.restore();
      orbit(q, 340, "#c5a1fe32", 2.5);
    });
    const big = flat(outer, 0, 0, 22, 0.035, -3);
    const inner = paint(1024, (q) => {
      lamp(q, 0, 0, 490, "#865eddce");
      orbit(q, 395, "#ffd792e5", 3);
      orbit(q, 407, "#88ccf973", 2);
      orbit(q, 379, "#f7c68d77", 1.35);
      for (let j = 0; j < 16; j++) {
        q.rotate(tau / 16);
        q.beginPath();
        q.moveTo(154, -17);
        q.quadraticCurveTo(216, 9, 354, 0);
        q.quadraticCurveTo(212, 15, 154, 17);
        q.closePath();
        q.fillStyle = j % 2 ? "#95ccff37" : "#ece3c44d";
        q.fill();
        q.lineWidth = 1.5;
        q.strokeStyle = "#97e8ff8e";
        q.stroke();
        badgePath(q, 395, 0, 18, j % 2 ? gleam : brass);
        orbit(q, 4, brass, 2, 334, 51);
        for (let i = 0; i < 4; i++)
          badgePath(q, 159 + i * 36, -36 - i * 6, 2.9, "#ffecac");
      }
      orbit(q, 153, brass, 3);
      orbit(q, 139, gleam, 1.8);
      badgePath(q, 0, 0, 121, "#a0e9efa2", 8, 0.58);
      badgePath(q, 0, 0, 88, "#532777e8", 8, 0.53);
      badgePath(q, 0, 0, 69, brass, 8, 0.32);
    });
    const small = flat(inner, 0, 0, 10, 0.045, -2);
    const wells = paint(512, (q) => {
      lamp(q, 0, 0, 474, "#e3b2ffff");
      lamp(q, 0, 0, 292, "#fff1b480");
      orbit(q, 270, "#ffd895", 6);
      orbit(q, 282, "#a7cdff", 2.8);
      for (let i = 0; i < 12; i++) {
        q.rotate(tau / 12);
        badgePath(q, 269, 0, i % 3 ? 9 : 33, brass);
      }
    });
    const one = flat(wells, -6, -2, 5.8, 0.058, -1);
    const two = flat(wells, 6, 0, 5.8, 0.058, -1);
    const chunks = [];
    for (let i = 0; i < 29; i++) {
      const a = (i * tau) / 29,
        r = noise(11.6, 15.7),
        x = r * Math.cos(a),
        z = r * 0.81 * Math.sin(a);
      const s = noise(0.22, 1.07);
      const mesh = prop("cosmosShard", x, z, s, a, 0);
      mesh.castShadow = false;
      chunks.push({ mesh, s, phase: noise(0, tau) });
    }
    animations.push((time) => {
      dust.rotation.z = time * 0.011;
      small.rotation.z = -time * 0.074;
      big.rotation.z = 0.28 + time * 0.027;
      one.rotation.z = time * 0.23;
      two.rotation.z = -time * 0.23;
      one.visible = !g.count;
      for (let k of chunks) {
        let near = Math.hypot(p.x - k.mesh.position.x, p.y - k.mesh.position.z);
        let s = k.s * clamp((near - 1.5) * 0.6, 0, 1);
        k.mesh.scale.setScalar(s);
        k.mesh.position.y = (1.38 + 0.43 * Math.sin(time * 0.88 + k.phase)) * s;
        k.mesh.rotation.y = k.phase + time * 0.19;
        k.mesh.rotation.z = Math.sin(time * 0.61 + k.phase) * 0.15;
      }
    });
  }
  function terrainPaint(night) {
    // Painted cradles of rock and grass broken by winding trails of pollen.
    const el = document.createElement("canvas");
    const w = (el.width = 2048),
      h = (el.height = 1536),
      q = el.getContext("2d");
    q.fillStyle = night ? "#303870" : "#317573";
    q.fillRect(0, 0, w, h);
    const color = night
      ? ["#8164b6a5", "#131a4ca6", "#3769a1ab", "#a964ac61"]
      : ["#668c61bd", "#155050c3", "#a7ba62b2", "#81bb8c9c"];
    for (let i = 0; i < 335; i++)
      lamp(q, w * random(), h * random(), noise(80, 310), color[i % 4]);
    q.save();
    q.translate(w / 2, h / 2);
    let paths = [
      [
        -1010, -143, -540, 100, -340, -170, 40, 5, 327, 174, 668, -258, 940,
        -403,
      ],
      [
        322, 800, 342, 500, 360, 227, 133, 64, -105, -137, -240, -258, -307,
        -800,
      ],
      [-941, 451, -621, 174, -530, -65, -15, 8, 356, 93, 746, 401, 967, 608],
    ];
    q.beginPath();
    for (let [a, b, ...s] of paths) {
      q.moveTo(a, b);
      q.bezierCurveTo(...s.slice(0, 6));
      q.bezierCurveTo(...s.slice(6));
    }
    for (let j = 8; j >= 0; j--) {
      q.lineWidth = 51 + j * 19;
      q.strokeStyle = night ? "#d689bc2c" : "#f3ce893c";
      q.stroke();
    }
    q.restore();
    for (let i = 0; i < 680; i++) {
      lamp(
        q,
        w * random(),
        h * random(),
        noise(23, 96),
        [...color.slice(0, 2), night ? "#ba7aaf32" : "#ffcd8856"][i % 3].slice(
          0,
          7,
        ) + "38",
      );
    }
    for (let i = 0; i < 32800; i++) {
      let x = w * random(),
        y = h * random(),
        s = noise(0.55, 4.3);
      q.fillStyle = ["#071e2c2a", "#4d234322", "#fffbb434", "#c2fff127"][i % 4];
      q.beginPath();
      q.ellipse(x, y, s, s * 0.68, noise(-2, 2), 0, 6.29);
      q.fill();
    }
    const texture = new T.CanvasTexture(el);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    const old = ground.material.map;
    if (old.isCanvasTexture) {
      for (const k in textures) if (textures[k] === old) delete textures[k];
      old.dispose();
    }
    // Managed by terrain() with the other ground maps.
    ground.material.map = texture;
    ground.material.color.set(night ? 0xc4d3ff : 0xffffff);
  }
  function meadow(biome) {
    const genesis = biome === "birth" || biome === "night",
      night = biome === "night",
      coast = biome === "coast";
    const born = t;
    if (genesis || g.kind === "orchard") terrainPaint(night);
    // Replace the uniform edge rows with clusters. Original instances are
    // retained by land and released by the terrain disposer.
    for (let item of land.children)
      if (item.isInstancedMesh) item.visible = false;
    const library = {};
    function place(id, x, y, s, twist = noise(0, tau), lift = 0) {
      const items = (library[id] ??= []);
      items.push({ x, y, s, twist, lift });
    }
    const trees = coast
      ? ["groveWildOlive", "pine"]
      : biome === "glade"
        ? ["groveWildOlive", "groveJuniper"]
        : ["groveBlossom", "groveJuniper", "groveWildOlive"];
    const flowers = coast
      ? ["groveanemone", "grovehoney"]
      : ["grovemauve", "grovehoney", night ? "grovemauve" : "groveanemone"];
    const pick = (a) => a[Math.floor(random() * a.length)];
    function tuft(x, y, k, flower = true) {
      place("groveSedge", x, y, k * noise(0.65, 1.22));
      if (flower) place(pick(flowers), x + 0.27 * k, y, k);
      for (let i = 0; i < 3; i++)
        place(
          "groveSedge",
          x + noise(-0.84, 0.84) * k,
          y + noise(-0.75, 0.75) * k,
          k * noise(0.23, 0.61),
        );
    }
    for (let i = 0; i < 23; i++) {
      let x = i % 2 ? noise(-23, -21.3) : noise(21.3, 23),
        y = noise(-13, 11.5);
      if (i < 12) {
        x = -21 + i * 3.88 + noise(-0.42, 0.42);
        y = noise(-15, -13.6);
      }
      place(pick(trees), x, y, noise(0.61, 1.25));
      if (i % 3 === 0) place("groveBasalt", x, y + 0.89, noise(1, 1.8));
      for (let j = 0; j < 4; j++)
        tuft(x + noise(-1.4, 1.4), y + noise(-0.6, 1.8), noise(0.59, 1.4));
    }
    for (let j = 0; j < 55; j++) {
      let x = noise(-20, 20),
        y = noise(-11, 11);
      if (Math.abs(x) < 4.8 && Math.abs(y) < 3.7) continue;
      tuft(x, y, noise(0.29, 0.92), j % 3 !== 0);
    }
    if (genesis)
      for (let [x, y, s] of [
        [-10, -8, 0.88],
        [8, -9, 0.91],
        [12, 9, 0.8],
        [-7, 7, 1.05],
        [16, 2, 0.8],
        [-14, 2, 0.68],
        [-3, -6, 0.9],
        [6, 5, 0.68],
        [0, 10, 0.64],
      ]) {
        place("groveBasalt", x, y, s);
        for (let i = 0; i < 7; i++) {
          const a = i * 2.4;
          tuft(
            x + Math.cos(a) * s * 1.3,
            y + Math.sin(a) * s * 0.93,
            s * noise(0.55, 0.92),
          );
        }
        if (night || x < 0)
          place("crystal", x + 0.48 * s, y - 0.58 * s, 0.46 * s);
      }
    // Three tests the whole instance batch as a single object. Pack just
    // the visible plants into its buffer, including a margin for long shadows.
    const bornHere = biome === "birth" && g.kind === "conjure";
    const matrix = new T.Matrix4(),
      groups = [];
    for (const [id, list] of Object.entries(library)) {
      const inst = new T.InstancedMesh(
        geo[id],
        id === "groveBasalt" || id === "crystal"
          ? materials.mesh
          : materials.leaf,
        list.length,
      );
      const tree = trees.includes(id);
      inst.frustumCulled = false;
      inst.castShadow = tree || id === "groveBasalt" || id === "crystal";
      inst.receiveShadow = true;
      land.add(inst);
      const poses = list.map(({ x, y, s, twist, lift }) => {
        const pose = new T.Object3D();
        pose.position.set(x, elevation(x, y) - 0.024 + lift, y);
        pose.rotation.y = twist;
        pose.scale.setScalar(s);
        pose.updateMatrix();
        return { pose, s, delay: Math.hypot(x - 6, y) * 0.065, k: s };
      });
      groups.push({ inst, tree, poses });
    }
    const last = new T.Matrix4();
    let prevX,
      prevY,
      wasGrowing = bornHere;
    animations.push((time) => {
      matrix.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse);
      const growing = bornHere && time - born < 3;
      if (!wasGrowing && prevX === p.x && prevY === p.y && last.equals(matrix))
        return;
      last.copy(matrix);
      prevX = p.x;
      prevY = p.y;
      wasGrowing = growing;
      const m = matrix.elements,
        sn = Math.sin(orbit),
        cs = Math.cos(orbit);
      for (const { inst, tree, poses } of groups) {
        let shown = 0;
        for (const part of poses) {
          const { pose, s, delay } = part,
            { x, y, z } = pose.position;
          const y0 = tree ? y + 2 * s : y;
          const w = m[3] * x + m[7] * y0 + m[11] * z + m[15];
          const pad =
            (tree ? 5 : 1.25) *
            view.projectionMatrix.elements[5] *
            Math.max(0.72, s);
          if (
            Math.abs(m[0] * x + m[4] * y0 + m[8] * z + m[12]) > w + pad ||
            Math.abs(m[1] * x + m[5] * y0 + m[9] * z + m[13]) > w + pad
          )
            continue;
          let k = growing
            ? 1 - Math.pow(clamp(1 - (time - born - delay) * 1.8, 0, 1), 3)
            : 1;
          if (tree) {
            // A near tree should never cover the hero as the camera orbits.
            const dx = x - p.x,
              dz = z - p.y;
            const side = Math.abs(dx * cs - dz * sn),
              front = dx * sn + dz * cs;
            if (front > 0)
              k *= Math.max(
                clamp((side - 2.2 * s) / 1.5, 0, 1),
                clamp((front - 6.1 * s) / 2.5, 0, 1),
                clamp(1 - front, 0, 1),
              );
          }
          if (k < 0.02) continue;
          const size = s * k;
          if (part.k !== size) {
            pose.scale.setScalar(size);
            pose.updateMatrix();
            part.k = size;
          }
          inst.setMatrixAt(shown++, pose.matrix);
        }
        inst.visible = !!shown;
        inst.count = shown;
        inst.instanceMatrix.needsUpdate = true;
      }
    });
    const sparks = paint(64, (q) => {
      lamp(q, 0, 0, 490, night ? "#5ac8ffd9" : "#ffdd6db8");
      badgePath(q, 0, 0, 164, night ? "#cafcff" : "#fffdc4");
    });
    // One draw per field of fireflies; keep the moving billboards out of
    // the shadow map and refresh their instance transforms together.
    const flecks = Array.from({ length: 66 }, () => {
      const x = noise(-20, 20),
        y = noise(-11, 11);
      return {
        x,
        y,
        z: elevation(x, y) + noise(0.2, 1.5),
        phase: noise(0, tau),
      };
    });
    const points = new T.InstancedMesh(geo.plane, sparks, flecks.length);
    points.frustumCulled = false;
    land.add(points);
    const ob = new T.Object3D();
    animations.push((time) => {
      ob.quaternion.copy(view.quaternion);
      for (let i = 0; i < flecks.length; i++) {
        const { x, y, z, phase } = flecks[i];
        ob.position.set(
          x + Math.sin(time * 0.73 + phase) * 1.1,
          z + 0.23 * Math.cos(time * 1.3 + phase),
          y + 0.48 * Math.sin(time * 0.35 + phase),
        );
        ob.scale.setScalar(
          (night ? 0.75 : 0.42) *
            (0.55 + 0.45 * Math.sin(time * 2.11 + phase + x)),
        );
        ob.updateMatrix();
        points.setMatrixAt(i, ob.matrix);
      }
      points.instanceMatrix.needsUpdate = true;
    });
  }
  return {
    dress(biome) {
      for (let r of release) r.dispose();
      release = [];
      animations = [];
      stateSeed = 401 + index * 43 + biome.length * 5;
      if (biome === "void") chaos();
      else if (["birth", "night", "glade", "coast"].includes(biome))
        meadow(biome);
    },
    tick() {
      for (const f of animations) f(t);
    },
  };
})();
function dressLandscape(biome) {
  horizon.dress(biome);
}
function animateLandscape() {
  horizon.tick();
  wonders.tick();
}
