"use strict";
// Sculptures from blender/wonders.py. Locations are relative to the playable
// targets. The same terrain can host several consecutive actions, so follow
// the encounter rather than the biome for creation and cleanup.
const wonders = (() => {
  let root,
    encounter,
    terrainRef,
    release = [],
    steps = [],
    seed;
  const tau = 2 * Math.PI;
  function keep(v) {
    release.push(v);
    return v;
  }
  function noise(a, b) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return a + ((b - a) * seed) / 4294967296;
  }
  function model(id, x, z, s = 1, yaw = 0, h = 0) {
    return prop(id, x, z, s, yaw, h, root);
  }
  // When the camera turns past a large shape it must not block the hero.
  function screenClear(ob, x, z, s, r = 2, height = 3) {
    steps.push(() => {
      const dx = x - p.x,
        dz = z - p.y;
      const near = Math.hypot(dx, dz);
      const front = dx * Math.sin(orbit) + dz * Math.cos(orbit);
      const side = Math.abs(dx * Math.cos(orbit) - dz * Math.sin(orbit));
      let k = clamp((near - r * 0.4) / 1.25, 0, 1);
      if (front > 0 && front < height * 1.7)
        k = Math.min(
          k,
          Math.max(
            clamp((side - r * 0.85) / 1.35, 0, 1),
            clamp((front - height * 1.2) / 2, 0, 1),
          ),
        );
      ob.scale.setScalar(s * k);
      ob.visible = k > 0.03;
    });
  }
  function mass(id, n, shadow = false, m = materials.mesh) {
    const ob = new T.InstancedMesh(geo[id], m, n);
    ob.castShadow = shadow;
    ob.receiveShadow = true;
    // terrain() releases live instanced buffers. A re-dress on the same terrain
    // removes and releases the old set before making the next one.
    root.add(ob);
    return ob;
  }
  function gardens(id, spots) {
    const batch = mass(id, spots.length, false, materials.leaf);
    const o = new T.Object3D();
    spots.forEach(([x, z, s], i) => {
      o.position.set(x, elevation(x, z) - 0.029, z);
      o.rotation.y = noise(0, tau);
      o.scale.setScalar(s);
      o.updateMatrix();
      batch.setMatrixAt(i, o.matrix);
    });
  }
  // Moving colour in the space between the rings. Depth testing keeps the
  // relief of the brass, the figures and the outer rock fragments visible.
  function ether() {
    const mat = keep(
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { clock: stageClock, joining: { value: 0 } },
        vertexShader: `varying vec2 v; void main(){v=uv-.5;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform float clock,joining;varying vec2 v;
       void main(){
         float r=length(v)*35.;
         float w=clock*.18;
         float a=atan(v.y,v.x+.000001);
         float ph=a*4.+r*1.1+w;
         float drape=sin(ph+.83*sin(r*.9-a*3.+w));
         float p=sin(3.*r + .95*drape+sin(a*6.+w)-clock*.67);
         float g=sin(a*5.+2.*r-1.7*w);
         float v1=.68*pow(abs(drape),5.)+.49*pow(abs(p),7.);
         vec3 col=mix(vec3(.102,.52,.91),vec3(.93,.116,.79),.5+.5*g);
         float pulse=.12+.44*smoothstep(6.,11.,r);
         float fall=smoothstep(.3,4.5,r)*(1.-smoothstep(11.,17.,r));
         float beam=exp(-1.8*abs(r-joining*17.))*joining;
         gl_FragColor=vec4(mix(col,vec3(1.,.77,.41),beam),fall*(pulse*v1+.039)+beam);
       }`,
      }),
    );
    const sheet = new T.Mesh(geo.plane, mat);
    sheet.position.y = 0.012;
    sheet.rotation.x = -Math.PI / 2;
    sheet.scale.setScalar(35);
    sheet.renderOrder = -5;
    root.add(sheet);
    steps.push(() => (mat.uniforms.joining.value = g.progress));
  }
  function firmament() {
    ether();
    const rim = mass("chaosRim", 12),
      o = new T.Object3D();
    for (let i = 0; i < 12; i++) {
      o.rotation.y = (tau * i) / 12;
      o.updateMatrix();
      rim.setMatrixAt(i, o.matrix);
    }
    const night = model("nyxHalo", -6, -2),
      moon = model("nyxCrescent", -6, -2),
      sun = model("darkCorona", 6, 0),
      star = model("morningStar", 6, 0);
    for (const ob of [night, moon, sun, star]) ob.castShadow = false;
    const stars = mass("morningStar", 47);
    stars.frustumCulled = false;
    const poses = Array.from({ length: 47 }, (_, i) => {
      const a = i * 2.4,
        d = noise(8.3, 16.5);
      return [
        d * Math.cos(a),
        0.75 * d * Math.sin(a),
        noise(0.8, 4.2),
        noise(0.045, 0.27),
        noise(0, tau),
      ];
    });
    let summoned = 0;
    steps.push(() => {
      const k = 1 - 0.6 * g.progress;
      rim.rotation.y = t * 0.027 + 0.28;
      rim.position.y = 0.02;
      // First Night is released from the golden circle and follows Ge.
      if (g.count) summoned = Math.min(1, summoned + dt * 1.7);
      const a = orbit;
      for (const [mark, x, z, h, s] of [
        [night, -6, -2, 1.57, 0.98 * (1 - summoned)],
        [moon, -6, -2, 1.59, 1.02 * (1 - summoned)],
        [sun, 6, 0, 1.42, 1.04],
      ]) {
        mark.position.set(
          x - Math.sin(a) * 0.91,
          h + 0.08 * Math.sin(t * 1.3),
          z - Math.cos(a) * 0.91,
        );
        mark.rotation.set(
          -0.18,
          a,
          mark === moon
            ? 0.14 * Math.sin(t)
            : mark === sun
              ? t * 0.12
              : -0.08 * t,
          "YXZ",
        );
        mark.scale.setScalar(s * k);
        mark.visible = s > 0.02;
      }
      const nyx = g.friends[0];
      star.visible = !!nyx;
      if (nyx) {
        star.position.set(nyx.x, 3.13 + 0.17 * Math.sin(2 * t), nyx.y);
        star.rotation.set(-0.19, a, t * 0.28, "YXZ");
        star.scale.setScalar(0.33 * summoned * k);
      }
      for (let i = 0; i < poses.length; i++) {
        const [x, z, h, s, q] = poses[i];
        const fade = clamp((Math.hypot(x - p.x, z - p.y) - 2.3) * 0.55, 0, 1);
        o.position.set(x, h + 0.37 * Math.sin(t + q), z);
        o.rotation.set(0, a, t * 0.32 + q, "YXZ");
        o.scale.setScalar(s * (0.61 + 0.4 * Math.sin(1.7 * t + q)) * fade);
        o.updateMatrix();
        stars.setMatrixAt(i, o.matrix);
      }
      stars.instanceMatrix.needsUpdate = true;
    });
  }
  function bough(x, z, s, a, night) {
    const moon = night ? "nightBough" : "earthBough";
    for (const sign of [-1, 1]) {
      const side = sign * 1.92 * s;
      const px = x + Math.cos(a) * side,
        pz = z - Math.sin(a) * side;
      const ob = model(moon, px, pz, s, a + (sign > 0 ? Math.PI : 0));
      ob.position.y = elevation(x, z) - 0.04;
      screenClear(ob, px, pz, s, 1.4 * s, 4 * s);
    }
  }
  function flowering() {
    const night = g.biome === "night",
      stars = [],
      spots = [];
    if (g.kind === "vault") return;
    const arches = night
      ? [
          [-8, -1.7, 1.25, -0.23],
          [7, 1.6, 0.91, 0.58],
          [12, -9, 0.68, 0.44],
          [-2, -10, 0.84, -0.14],
        ]
      : [
          [10, -8.7, 1.22, -0.16],
          [-2.5, 5.6, 0.89, -0.44],
          [-6, -7, 0.77, -0.18],
          [16, 4.2, 1, 0.18],
        ];
    for (const [x, z, s, a] of arches) {
      bough(x, z, s, a, night);
      for (let i = 0; i < 10; i++) {
        const r = noise(1.42, 2.88) * s * (i % 2 ? 1 : -1),
          k = noise(-0.35, 0.97);
        spots.push([
          x + Math.cos(a) * r + k * Math.sin(a),
          z - Math.sin(a) * r + k * Math.cos(a),
          noise(0.54, 1.02),
        ]);
      }
      if (night) stars.push([x, z, 1.8 * s, s]);
    }
    // Follow the bends of the paths with low flowering banks and inner foliage.
    for (let i = 0; i < 9; i++) {
      const x = -17 + i * 4,
        z = 3.9 * Math.sin(1.9 * i) + 0.9;
      for (let j = 0; j < 7; j++) {
        spots.push([
          x + noise(-1.6, 1.6),
          z + noise(-0.93, 0.93),
          noise(0.4, 1.04),
        ]);
      }
      if (i % 2 === 0) {
        const ob = model("pontStone", x, z, 0.89, i);
        screenClear(ob, x, z, 0.89, 1.7, 0.53);
      }
    }
    gardens(night ? "cosmicIris" : "earthAnemone", spots);
    if (night) {
      for (const [x, z, h, s] of stars) {
        const ob = model("morningStar", x, z, 0.28 * s, 0, h);
        ob.castShadow = false;
        const base = ob.position.y;
        steps.push(() => {
          ob.position.y = base + 0.14 * Math.sin(t * 1.3 + x);
          ob.rotation.set(0, orbit, t * 0.29 + x, "YXZ");
          ob.visible = Math.hypot(p.x - x, p.y - z) > 2.6;
        });
      }
    }
    if (g.kind === "sky") {
      const halo = model("nyxHalo", 12, -6);
      halo.castShadow = false;
      steps.push(() => {
        const up = g.progress || 0;
        halo.rotation.set(-0.4, orbit, 0.1 * t, "YXZ");
        halo.position.set(
          12 - Math.sin(orbit),
          elevation(12, -6) + 1.3 + up * 1.7,
          -6 - Math.cos(orbit),
        );
        halo.scale.setScalar(1.19 + up * 0.34);
      });
    }
    if (["rise", "flood"].includes(g.kind)) {
      // Replace the row of oversized temporary rock props with the full ridge.
      // The interactive quarry marker remains visible until the command.
      steps.push(() => {
        for (const a of g.decor)
          if (a.id === "rock" && a.x < -6) {
            const actor = avatars.get(a);
            if (actor) {
              actor.obj.visible = false;
              actor.shade.visible = false;
            }
          }
      });
      for (const [i, x, z, s] of [
        [0, -12, -8.6, 1.38],
        [1, -15.5, -7.7, 0.99],
        [2, -8.6, -8.3, 0.96],
      ]) {
        const ob = model("firstSummit", x, z, s, i);
        screenClear(ob, x, z, s, 2.2, 4 * s);
        steps.push(() => {
          const fraction =
            g.kind === "flood" ? 1 : clamp(g.progress * 1.5 - i * 0.14, 0, 1);
          ob.scale.y *= 1 - (1 - fraction) ** 3;
          ob.visible &&= fraction > 0.02;
        });
      }
    }
  }
  function prisoners() {
    // Animated tension and release between the prisoner and two bronze anchors.
    const rows = [];
    for (const captive of g.decor.filter((a) => a.bound)) {
      const x = captive.x,
        z = captive.y;
      for (const side of [-1, 1]) {
        const ax = x + side * 3.41,
          az = z + 0.9;
        const block = model("tartarSeal", ax, az, 0.76);
        rows.push({ x, z, ax, az, block, captive, side, free: 0 });
      }
    }
    if (!rows.length) return;
    const chain = mass("tartarLink", rows.length * 4, true);
    chain.frustumCulled = false;
    const m = new T.Object3D();
    steps.push(() => {
      let i = 0;
      for (const row of rows) {
        const { x, z, ax, az, side, captive, block } = row;
        if (!g.actors.includes(captive.bound))
          row.free = Math.min(1, row.free + dt * 1.13);
        const q = row.free;
        const r = clamp((Math.hypot(p.x - ax, p.y - az) - 0.5) * 1.76, 0, 1);
        block.scale.setScalar(0.76 * r);
        block.rotation.z = side * 0.41 * q;
        for (let k = 0; k < 4; k++) {
          const f = (k + 0.26) / 4;
          const dx = (ax - x) * f,
            dz = (az - z) * f;
          const yy =
            1.53 -
            0.82 * f -
            0.35 * Math.sin(f * Math.PI) +
            0.044 * Math.sin(2 * t + k);
          m.position.set(
            x + dx + side * q * (1 - f),
            elevation(x + dx, z + dz) +
              0.175 +
              (1 - q) * yy +
              Math.sin(Math.PI * q) * (1 - f) * 0.91,
            z + dz + (k % 2 ? 0.24 : -0.3) * q,
          );
          m.rotation.set(
            q * k + f,
            Math.atan2(-dz, dx),
            side * (1 - q) * (-0.36 + 0.22 * f),
            "YZX",
          );
          m.scale.setScalar(0.75 - 0.19 * q);
          m.updateMatrix();
          chain.setMatrixAt(i++, m.matrix);
        }
      }
      chain.instanceMatrix.needsUpdate = true;
    });
  }
  function halls() {
    const dead = g.biome === "dead";
    const row = dead
      ? [
          [-17, -2],
          [-9, -1],
          [-3, -7],
          [4, -7],
          [12, -9],
          [18, -9],
        ]
      : [
          [-17, -3],
          [-9, -7],
          [-4, -12],
          [4, -12],
          [9, -7],
          [17, -3],
        ];
    const beds = [];
    row.forEach(([x, z], i) => {
      const ob = model(
        dead ? "crackedStele" : "eagleStele",
        x,
        z,
        0.76,
        -x * 0.028,
      );
      screenClear(ob, x, z, 0.76, 2, 4.1);
      for (let j = 0; j < 8; j++)
        beds.push([
          x + noise(-1.57, 1.57),
          z + noise(0.28, 1.16),
          noise(0.54, 0.83),
        ]);
    });
    gardens(dead ? "ashenFlower" : "earthAnemone", beds);
  }
  // Re-use the exact triangles of the wandering ground, so the effect follows
  // its slope and never intersects the ground or a character's feet.
  function surface(uniforms, fragment) {
    const material = keep(
      new T.ShaderMaterial({
        depthWrite: false,
        transparent: true,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -2,
        uniforms: { time: stageClock, ...uniforms },
        vertexShader: `varying vec2 pos;void main(){pos=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 pos;uniform float time;
      ${fragment}
      `,
      }),
    );
    const mesh = new T.Mesh(ground.geometry, material);
    mesh.renderOrder = -4;
    root.add(mesh);
    return mesh;
  }
  function spring() {
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4;
      const x = -3 + Math.cos(a) * (2.2 + 0.3 * i),
        z = 8 + Math.sin(a) * 2.18;
      const shell = model("ammonite", x, z, 0.16 + 0.04 * i, a);
      shell.rotation.x = 0.27 * Math.cos(a);
    }
    surface(
      {
        spread: {
          get value() {
            return g.progress;
          },
        },
      },
      `
   uniform float spread;
   void main(){
      vec2 p=pos-vec2(-3.,8.);
      float d=length(p);
      float swell=.11*sin(p.x*4.+time*1.3)+.065*cos(p.y*6.-time*.94);
      float edge=1.7+spread*spread*31.+swell;
      if(d>edge+.17)discard;
      float caustic=sin(6.*d-3.6*time+swell*5.);
      float froth=1.-smoothstep(.06,.29,abs(d-edge));
      float waves=.7+.3*sin(3.*p.y+swell*9.+time);
      vec3 col=mix(vec3(.017,.22,.33),vec3(.047,.79,.67),waves);
      col+=vec3(.71,1.,1.)*(froth+.42*smoothstep(.87,1.,caustic));
      gl_FragColor=vec4(col,.85*(1.-smoothstep(-.04,.16,d-edge)));
   }`,
    );
  }
  function fault() {
    const kind = g.kind;
    surface(
      { lava: { value: kind === "typhon" ? 1 : 0.48 } },
      `
    uniform float lava;
    float crag(float x){
      float u=floor(x);
      return mix(fract(sin(u*7.194)*256.12),fract(sin((u+1.)*7.194)*256.12),fract(x))-.5;
    }
    float seamLine(float x){
      return crag(x*.81)*2.+crag(x*2.7)*.78+crag(x*8.77)*.28+crag(x*20.8)*.159;
    }
    void main(){
      vec2 p=pos;
      float edge=abs(p.x)-7.58;
      float slash=p.y*.79-p.x*.6;
      if(min(abs(edge),abs(slash))>2.9)discard;
      float a=abs(edge+seamLine(p.y+sign(p.x)*7.3));
      float b=abs(slash+seamLine(p.x*.61));
      float d=min(a,b*1.72);
      if(d>.88)discard;
      float flame=.76+.21*sin(p.y*2.5-time*1.6)+.13*sin(p.x*2.4+time*2.1);
      float seam=1.-smoothstep(.017,.14,d);
      vec3 col=mix(vec3(.16,.02,.07),vec3(1.,.35,.083),seam*flame);
      gl_FragColor=vec4(col,lava*flame*(.48*exp(-d*3.)+seam));
    }`,
    );
    for (let i = 0; i < 12; i++) {
      const x = i % 2 ? noise(-10.1, -7.8) : noise(6.6, 8.7),
        z = noise(-10, 10);
      const size = noise(0.46, 0.88);
      const ob = model("abyssBasalt", x, z, size, noise(-1.1, 1.1));
      screenClear(ob, x + 1, z, size, 2, 0.7);
    }
    // Hot cinders scatter upwards along the split edges.
    const mat = keep(
      new T.MeshBasicMaterial({
        color: 0xffab4d,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      }),
    );
    const batch = mass("plane", 78, false, mat),
      temp = new T.Object3D();
    batch.frustumCulled = false;
    const dust = Array.from({ length: 78 }, (_, i) => {
      const z = noise(-11, 10),
        x = ((i % 2 ? -1 : 1) * (5.63 - Math.sin(z * 1.44))) / 0.74;
      return { x, z, a: noise(0, 1), v: noise(0.18, 0.48), h: elevation(x, z) };
    });
    steps.push(() => {
      dust.forEach(({ x, z, a, v, h }, i) => {
        const f = (v * t + a) % 1;
        temp.position.set(
          x + 0.26 * Math.sin(f * tau + x),
          h + f * 2.9,
          z + 0.17 * Math.sin(t + z),
        );
        temp.quaternion.copy(view.quaternion);
        temp.rotateZ(2 * f);
        temp.scale.set(0.043, 0.095, 1).multiplyScalar(Math.sin(f * Math.PI));
        temp.updateMatrix();
        batch.setMatrixAt(i, temp.matrix);
      });
      batch.instanceMatrix.needsUpdate = true;
    });
  }
  function harvest() {
    // The same planted rows return when Demeter lifts the famine.
    const dry = g.biome === "dry",
      clumps = [];
    seed = 624;
    // The grain in the existing border would stay ripe even in the drought.
    for (const ob of land.children)
      if (ob.isInstancedMesh && ob.geometry === geo.corn) ob.visible = false;
    for (let i = 0; i < 52; i++) {
      const x = i < 26 ? -20 + i * 1.57 : i % 2 ? -20 : 20,
        z = i < 26 ? -11.78 : noise(-10, 10);
      clumps.push([x, z, noise(0.66, 1.15)]);
    }
    for (let i = 0; i < 22; i++) {
      const x = noise(-18, 17),
        z = noise(-10, 10);
      for (let j = 0; j < 7; j++) {
        const px = x + noise(-0.71, 0.9),
          pz = z + noise(-1.93, 1.93);
        if (g.actors.every((a) => Math.hypot(a.x - px, a.y - pz) > 2.24))
          clumps.push([px, pz, noise(0.56, 0.97)]);
      }
    }
    gardens(dry ? "winterStems" : "eleusisBarley", clumps);
    if (!dry) {
      const blossoms = [];
      for (let i = 0; i < 22; i++) {
        const [x, z] = clumps[(i * 7) % clumps.length];
        if (i % 3) blossoms.push([x + 0.37, z + 0.2, 0.71]);
      }
      gardens("earthAnemone", blossoms);
    }
  }
  function rebuild() {
    if (root) {
      root.removeFromParent();
      if (terrainRef === land) {
        root.traverse((o) => {
          if (o.isInstancedMesh) o.dispose();
        });
      }
    }
    release.forEach((r) => r.dispose());
    release = [];
    steps = [];
    encounter = g;
    terrainRef = land;
    root = new T.Group();
    root.name = "Wonders";
    land.add(root);
    seed = index * 530 + 17;
    if (g.biome === "void") firmament();
    if (g.biome === "birth" || g.biome === "night") flowering();
    if (g.kind === "break") prisoners();
    if (g.kind === "break" || g.kind === "typhon") fault();
    if (g.kind === "flood") spring();
    if (g.biome === "wheat" || g.biome === "dry") harvest();
    if (g.biome === "sun" || g.biome === "dead") halls();
  }
  function tick() {
    if (encounter !== g || terrainRef !== land) rebuild();
    for (const fn of steps) fn();
  }
  return { tick };
})();
