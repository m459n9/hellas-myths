"use strict";
// Selection is contextual. The narrative identifier is kept for the rules and transcript.
function castingFor(a) {
  if (a.showRole) return a.showRole;
  if (a === p && a.id === "hero")
    return { 6: "deucalion", 13: "oedipus", 14: "paris" }[index] || "hero";
  if (a === g?.memory) return a.id;
  if (a.id === "mist" && g.kind === "conjure") return "nyx";
  if (a.id === "prince" && index === 19) return "telemachus";
  if (a.id === "wife" && index === 15) return "andromache";
  if (a.id === "wife" && g.kind === "stones") return "pyrrha";
  if (a.id === "ariadne" && index === 9) return "andromeda";
  if (a.id === "ariadne" && index === 14) return "iphigenia";
  if (a.isWitness)
    return index === 18 ? "tiresias" : a.id === "old" ? "herdsman" : "envoy";
  if (a.bound)
    return (
      ["cottus", "briareus", "gyes"][
        step.objects.findIndex((o) => o.label === a.bound.label)
      ] || "cottus"
    );
  if (a.id === "giant" && g.kind === "lightning") return "briareus";
  if (a.id === "hero") {
    if (g.kind === "rhythm") return a.x < -14 ? "cureteWest" : "cureteEast";
    if (g.kind === "wax") return a.x < 0 ? "rower" : "envoy";
    if (g.kind === "return")
      return (
        [
          "telemachus",
          "andromache",
          "rower",
          "pyrrha",
          "iolas",
          "iphigenia",
          "envoy",
          "creusa",
          "paris",
          "antigone",
          "deucalion",
          "hypermnestra",
          "wife",
        ][g.friends.indexOf(a)] || "rower"
      );
    if (g.kind === "bow")
      return (
        ["envoy", "paris", "rower", "deucalion", "herdsman"][
          g.decor.indexOf(a) - 1
        ] || "hero"
      );
  }
  return a.id;
}
const figurines = new Map();
function sculptMaterial() {
  const mat = new T.MeshLambertMaterial({ vertexColors: true });
  mat.userData.wind = { value: 0 };
  mat.userData.drape = { value: new T.Vector3() };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.windTime = mat.userData.wind;
    shader.uniforms.drape = mat.userData.drape;
    shader.vertexShader =
      "attribute float metal; attribute float fold; uniform float windTime; uniform vec3 drape; varying float sheen;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        sheen=metal;
        if (fold < 0.) {
          float knee=smoothstep(.01,.34,-position.y);
          float hem=fold < -1.5 ? 0. : smoothstep(.67,1.32,-position.y);
          float back=fold < -1.5 ? 0. : smoothstep(.27,1.08,-position.y);
          float front=smoothstep(-.12,.11,position.z);
          float advance=fold < -2.5 ? max(0.,drape.x-.034) : drape.x;
          transformed.z+=front*mix(knee*advance,drape.y,hem)-(1.-front)*back*drape.z;
        } else {
          transformed.z+=fold*(.069*sin(4.7*windTime+5.*position.y+3.*position.x)+.035*sin(6.6*windTime+11.*position.x));
          transformed.x+=fold*.088*sin(3.3*windTime+position.y*2.5);
        }`,
      );
    shader.fragmentShader = "varying float sheen;\n" + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
   vec3 nrm=normalize(normal);
   vec3 V=normalize(vViewPosition);
   vec3 L=normalize(vec3(-.52,.68,.57));
   float facing=clamp(dot(nrm,L)*.66+.5,0.,1.);
   float fresnel=pow(1.-abs(nrm.z),3.);
   float glint=pow(max(dot(nrm,normalize(L+vec3(0.,0.,1.))),0.),mix(24.,56.,sheen));
   vec3 pigment=diffuseColor.rgb;
   vec3 warm=vec3(1.16,1.06,.964);
   vec3 cool=vec3(.35,.323,.45);
   vec3 diffuse=pigment*mix(cool,warm,facing);
   vec3 rim=vec3(.92,.63,.35)*smoothstep(.34,.94,dot(nrm,normalize(vec3(.89,.54,-.22))))*fresnel;
   float horizon=smoothstep(.1,.46,nrm.y)*.46+smoothstep(.61,.74,nrm.y)*.63;
   vec3 alloy=pigment*(.46+facing*.42+horizon)+glint*vec3(1.,.87,.59);
   vec3 reflected=outgoingLight;
   vec3 cloth=.76*diffuse+.283*reflected+glint*.041;
   outgoingLight=mix(cloth,alloy,sheen)+totalEmissiveRadiance+rim*.69;
   outgoingLight+=vec3(.15,.104,.078)*smoothstep(.29,.92,fresnel)*facing;
   outgoingLight*=1.-smoothstep(.56,1.,fresnel)*.34;
   #include <opaque_fragment>
  `,
    );
  };
  return mat;
}
function rigGeometry(role, list) {
  const spec = studio.roles[role],
    key = role + "/" + list.join("-");
  if (figurines.has(key)) return figurines.get(key);
  const vertices = [],
    rgb = [],
    folds = [],
    metals = [],
    tri = [],
    colors = studio.colors.map(
      (hex, i) => new T.Color("#" + (spec.palette[i] || hex)),
    );
  for (let k of list) {
    const [v, f] = studio.parts[k],
      lookup = new Map();
    for (let j = 0; j < f.length; j += 4) {
      const m = f[j + 3],
        color = colors[m];
      for (let n = 0; n < 3; n++) {
        const i = f[j + n],
          slot = 32 * i + m;
        let idx = lookup.get(slot);
        if (idx === undefined) {
          idx = vertices.length / 3;
          lookup.set(slot, idx);
          vertices.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]);
          folds.push(
            ["travelCloak", "cape", "stars", "pall"].includes(k)
              ? Math.min(1, Math.max(0, -v[i * 3 + 1] * 0.67) ** 2)
              : k === "long" ? -1 : k === "split" ? -2 : k === "short" ? -3 : 0,
          );
          rgb.push(color.r, color.g, color.b);
          metals.push([6, 10, 11, 12, 14, 15].includes(m) ? 0.92 : 0);
        }
        tri.push(idx);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  geo.setAttribute("metal", new T.Float32BufferAttribute(metals, 1));
  geo.setAttribute("fold", new T.Float32BufferAttribute(folds, 1));
  geo.setIndex(tri);
  geo.computeVertexNormals();
  figurines.set(key, geo);
  return geo;
}
function buildFigure(a) {
  const role = castingFor(a);
  let spec = studio.roles[role];
  if (!spec) return null;
  // Apply the equipment available at this point in the story, including close-ups.
  if (
    (!a.showRole || a.episode) &&
    (role === "lion" || role === "zeus" || role === "kron" || role === "love")
  ) {
    const bareHead = role === "lion" && g.kind === "beast";
    const held =
      role === "lion" && (g.kind === "birds" || g.kind === "herd")
        ? "bow"
        : role === "lion" && g.kind === "dog"
          ? "-"
          : role === "zeus" && index === 2
            ? "vial"
            : (role === "kron" && index === 0) ||
                (role === "love" && index < 14)
              ? "-"
              : spec.item;
    spec = {
      ...spec,
      item: held,
      nodes: spec.nodes.map(([name, parent, x, y, z, parts, scale]) => {
        if (bareHead && name === "head")
          parts = ["warrior", "lockscurly", "trim"];
        if (name === "toolR") parts = held === "-" ? [] : [held];
        return [name, parent, x, y, z, parts, scale];
      }),
    };
  }
  if (g?.biome === "maze" && (!a.showRole || a.episode || a.fallen != null)) {
    spec = {
      ...spec,
      item: "-",
      shield: false,
      nodes: spec.nodes.map(([name, parent, x, y, z, parts, size]) => [
        name,
        parent,
        x,
        y,
        z,
        name.startsWith("tool") ? [] : parts,
        size,
      ]),
    };
  }
  if (g?.vault && (a === p || a === g.vault.titan)) spec = vault.fruit(spec);
  const joints = {},
    base = new T.Group(),
    mat = sculptMaterial();
  for (const [name, parent, x, y, z, parts, scale] of spec.nodes) {
    const body = parts.length
      ? new T.Mesh(rigGeometry(role, parts), mat)
      : new T.Group();
    body.name = name;
    body.castShadow = !!parts.length;
    body.position.set(x, z, -y);
    body.scale.set(scale[0], scale[2], scale[1]);
    (parent ? joints[parent] : base).add(body);
    joints[name] = body;
  }
  const seed = Math.abs(a.x * 1.193 + a.y * 5.48 + role.length * 0.449);
  return {
    role,
    base,
    joints,
    spec,
    mat,
    seed,
    prevX: a.x,
    prevY: a.y,
    gait: 0,
    walk: 0,
    yaw: a === p || a.showRole ? 0.23 : Math.sign(p.x - a.x) * 0.64,
    speak: 0,
    reach: -100,
    slash: -100,
    previousSwing: 0,
  };
}
function castGesture(a, b) {
  const rig = avatars.get(a)?.body;
  if (!rig) return;
  rig.reach = t;
  rig.partner = b;
}
function poseFigure(a, r, h) {
  const { base: root, joints: J, spec, role } = r;
  const sin = Math.sin,
    cos = Math.cos,
    elapsed = t + r.seed,
    delta = clamp(dt || 0.016, 0.001, 0.05);
  r.mat.userData.wind.value = elapsed;
  const travel =
      a.previewRun && !a.pilgrim
        ? 6 * delta
        : Math.hypot(a.x - r.prevX, a.y - r.prevY),
    moving = a.previewRun || (active() && travel > 0.001);
  const hero = a === p,
    charging = a.charge > 0,
    wind = clamp((a.wind || 0) / 0.82, 0, 1),
    stagger = clamp((a.hit || 0) * 6, 0, 1);
  const speaking =
    state === "film" &&
    scene?.line?.id === a.id &&
    (scene.focus === a || a.showRole);
  const size =
    (h / 3.06) *
    (a.showRole
      ? 1.055
      : role === "bull"
        ? 1.26
        : role === "giant"
          ? 1.22
          : 1.18);
  const motion = fieldMotion.update(a, r, travel, delta, size);
  const breath = sin(elapsed * (motion?.breath ?? 2.86)),
    talkTime = scene ? t - scene.start : t;
  r.speak +=
    ((a.monologue || (speaking && talkTime < scene.line.text.length / 13 + 0.7)
      ? 1
      : 0) -
      r.speak) *
    (1 - Math.exp(-delta * 12));
  const voice = r.speak;
  if (!motion) {
    r.walk +=
      ((moving ? Math.min(1, travel / delta / 4) : 0) - r.walk) *
      (1 - Math.exp(-delta * 20));
    const walking = a.pilgrim && !a.sprint;
    r.pace ??= walking ? 1 : 0;
    r.pace += ((walking ? 1 : 0) - r.pace) * (1 - Math.exp(-delta * 10));
    r.gait +=
      (Math.min(travel, 0.53) * (a.pilgrim ? 1.48 : 1.71) + delta * 0.58) *
      r.walk;
  }
  const walk = r.walk,
    bounce = Math.abs(cos(r.gait)),
    fall = sin(elapsed * 3.2);
  if (a.shieldHit != null) r.slash = a.shieldHit;
  if (a.swing > r.previousSwing) r.slash = t;
  r.previousSwing = a.swing || 0;
  const strikeTime = clamp((t - r.slash) / 0.31, 0, 1),
    attackWeight = sin(pi * strikeTime),
    q = motion?.weapon ? 1 : strikeTime,
    swing = sin(pi * q),
    sweep = sin(2 * pi * q) * swing;
  const reach = sin(pi * clamp((t - r.reach) / 0.78, 0, 1));
  const channel =
    a.raising ||
    (hero &&
      ["sky", "tree"].includes(g.kind) &&
      g.progress > 0 &&
      !g.completed);
  const dash = !motion && hero && a.roll > 0;
  const targetActor = a.showRole
    ? null
    : hero
      ? reach > 0.02
        ? r.partner
        : scene?.focus !== a
          ? scene?.focus
          : null
      : p;
  let yaw = r.yaw;
  if (moving) yaw = Math.atan2(a.x - r.prevX, a.y - r.prevY);
  else if (targetActor && dist(targetActor, a) > 0.15) {
    yaw = Math.atan2(
      targetActor.x - a.x,
      Math.abs(targetActor.y - a.y) * 0.88 + 1.6,
    );
    if (!hero && g.foes.includes(a)) yaw *= 0.86;
  } else if (hero) {
    yaw = (a.face || 1) * 0.32;
    if (state === "film" && g.kind === "follow" && g.completed) yaw = -1.28;
  }
  if (
    hero &&
    g?.hind &&
    g.count === 2 &&
    !moving &&
    g.actors[0] &&
    dist(a, g.actors[0]) < 9
  ) {
    const deer = g.actors[0];
    yaw = Math.atan2(deer.x - a.x, deer.y - a.y);
  }
  if (hero && attackWeight > 0.1) {
    const enemy = a.strikeAt;
    yaw = enemy
      ? Math.atan2(enemy.x - a.x, enemy.y - a.y)
      : (a.face || 1) * 1.18;
  }
  if (!hero && g?.foes?.includes(a) && !a.showRole) {
    const target = (wind || charging) && a.aim ? a.aim : p;
    yaw = Math.atan2(target.x - a.x, target.y - a.y);
  }
  if (hero && g?.kind === "bull" && g.foes.length && (swing > 0 || !moving)) {
    const opponent = g.foes[0];
    yaw = Math.atan2(opponent.x - p.x, opponent.y - p.y);
  }
  if (g?.kind === "bull" && state === "film" && a === g.foes[0])
    yaw = Math.atan2(p.x - a.x, p.y - a.y);
  if (hero && g?.grab && g.foes[0])
    yaw = Math.atan2(g.foes[0].x - p.x, g.foes[0].y - p.y);
  if (hero && g?.lab?.embrace) {
    const target = g.lab.embrace;
    yaw = Math.atan2(target.x - a.x, target.y - a.y);
  }
  const yawDelta = Math.atan2(sin(yaw - r.yaw), cos(yaw - r.yaw));
  r.yaw += yawDelta * (1 - Math.exp(-delta * 13));
  r.prevX = a.x;
  r.prevY = a.y;
  root.scale.set(size * spec.size, size, size * spec.size);
  const floating =
    !a.showRole && (a.float || ["sky", "ghost", "nyx"].includes(role));
  root.position.y += floating ? 0.24 + 0.139 * fall : 0;
  root.rotation.y = a.rotation ?? r.yaw;
  const cycle = 8 * ((r.gait / (2 * pi)) % 1),
    i = Math.floor(cycle),
    frac = cycle - i;
  const powerful = [
    "seaGod",
    "zeus",
    "lion",
    "bull",
    "giant",
    "fast",
    "troyan",
  ].includes(role);
  const dramatic = [
    "antigone",
    "creusa",
    "andromache",
    "wife",
    "hypermnestra",
    "ghost",
    "kore",
    "mother",
    "nauplius",
    "grain",
  ].includes(role)
    ? "lament"
    : [
          "pythia",
          "gaia",
          "initiate",
          "nyx",
          "singer",
          "witch",
          "priest",
          "phigalian",
        ].includes(role)
      ? "appeal"
      : powerful || ["kron", "athena", "dead", "queen", "oxylus"].includes(role)
        ? "command"
        : "welcome";
  const examining = t - (a.examined ?? -100),
    inspect = examining >= 0 && examining < 1.65;
  if (!r.spoke && voice > 0.085) r.spoke = t;
  if (voice < 0.03) r.spoke = 0;
  const speakingFor = t - (r.spoke || t);
  const wave = (t + r.seed) % 6.4;
  const greeting = !motion && a.greet && voice < 0.03 && wave < 2.55;
  const acting = inspect
    ? "inspect"
    : greeting || Math.floor(speakingFor / 3.17) % 2
      ? "welcome"
      : dramatic;
  const at =
    (inspect
      ? examining / 1.65
      : greeting
        ? wave / 2.55
        : (speakingFor % 3.17) / 3.17) * 16;
  const weightClip =
    (inspect ? 1 : greeting ? 0.78 : voice) * (1 - walk) * (1 - swing);
  const clip = studio.actions[acting];
  function keyValue(keys, q, n) {
    const floor = Math.floor(q),
      f = q - floor;
    return keys[floor][n] * (1 - f) + keys[floor + 1][n] * f;
  }
  // Blender walk keys are XYZ in a Z-up system. Three uses Y up.
  function pose(name, x = 0, y = 0, z = 0, weight = walk) {
    const v = J[name],
      keys = studio.run[name];
    if (!v) return;
    if (keys && weight > 0) {
      const a = keys[i],
        b = keys[i + 1];
      x += (a[0] + (b[0] - a[0]) * frac - x) * weight;
      y += (a[1] + (b[1] - a[1]) * frac - y) * weight;
      z += (a[2] + (b[2] - a[2]) * frac - z) * weight;
    }
    const stride = studio.actions.stride[name];
    if (stride && keys && r.pace > 0 && weight > 0) {
      const amount = r.pace * weight;
      x += (keyValue(stride, cycle * 2, 0) - x) * amount;
      y += (keyValue(stride, cycle * 2, 1) - y) * amount;
      z += (keyValue(stride, cycle * 2, 2) - z) * amount;
    }
    const f = clip[name];
    if (f && weightClip > 0 && at >= 0 && at < 16) {
      const gain = weightClip * (name === "armL" && spec.shield ? 0.35 : 1);
      x += keyValue(f, at, 0) * gain;
      y += keyValue(f, at, 1) * gain;
      z += keyValue(f, at, 2) * gain;
    }
    v.rotation.set(x, z, -y, "YZX");
  }
  const dip = wind ? 1 - wind : 0,
    stun = a.stun > 0 ? 1 : 0;
  J.hip.position.y =
    1.442 +
    walk * (0.104 * bounce - 0.053) * (1 - 0.57 * r.pace) +
    0.005 * breath -
    0.112 * dip -
    0.099 * stun;
  const atRest = (1 - walk) * (1 - attackWeight);
  const feminine = ["girl", "matron", "maiden"].includes(
      J.head && spec.nodes.find((node) => node[0] === "head")[5][0],
    ),
    elder = ["old", "herdsman", "tiresias", "laertes"].includes(role);
  const weightShift = (feminine ? 0.043 : powerful ? 0.008 : 0.026) * atRest;
  pose("hip", 0, 0.008 * breath + weightShift, 0);
  J.hip.position.x = -weightShift * 1.03;
  pose(
    "torso",
    (elder ? 0.119 : -0.027) - 0.012 * breath,
    0.013 * fall - weightShift * 1.47,
    0.035 * breath + (spec.shield ? -0.19 : -0.083),
  );
  J.torso.rotation.x +=
    0.24 * swing +
    0.26 * dip -
    0.34 * stagger +
    0.48 * stun +
    (charging ? 0.38 : 0) +
    (dash ? 0.42 : 0);
  J.torso.rotation.y +=
    sweep * 1.11 + reach * 0.29 + voice * 0.087 * sin(talkTime * 5);
  pose(
    "head",
    (a.showRole ? -0.043 : -0.209) + 0.021 * breath - (elder ? 0.064 : 0),
    0.053 * sin(elapsed * 1.71),
    (spec.shield ? 0.172 : 0.059) - 0.032 * breath,
  );
  J.head.rotation.x +=
    0.114 * voice * sin(talkTime * 7.9) - 0.095 * stagger + 0.085 * reach;
  J.head.rotation.y +=
    0.164 * clamp(yawDelta, -1, 1) + 0.088 * voice * sin(talkTime * 3.6);
  J.brow.position.y =
    0.511 + voice * (0.017 + 0.022 * sin(talkTime * 5.5)) - 0.027 * attackWeight;
  if (J.mouth)
    J.mouth.scale.y =
      0.09 +
      voice *
        (0.27 +
          0.58 * Math.abs(sin(talkTime * 12.8) + 0.21 * sin(talkTime * 19))) +
      0.33 * stagger;
  if (J.sparL) {
    const soaring = a.stagePlayer && active() && g.kind === "flight";
    const exhausted =
      soaring && role === "icarus" ? clamp((g.age - 10.9) * 0.75, 0, 1) : 0;
    const phase = elapsed * (soaring ? 4.84 : 1.99);
    for (let s of [-1, 1]) {
      const side = s < 0 ? "L" : "R";
      const spar = J["spar" + side],
        feathers = J["pinion" + side];
      spar.rotation.set(
        -0.46,
        s * 0.27,
        s * (soaring ? 0.32 + 0.588 * sin(phase) : -0.48 + 0.083 * sin(phase)),
      );
      feathers.rotation.z =
        s * (-0.36 + 0.26 * sin(phase - 0.75) - exhausted * 0.73);
      feathers.scale.setScalar(1 - 0.96 * exhausted);
    }
  }
  if (J.wingL)
    for (const [part, side] of [
      [J.wingL, -1],
      [J.wingR, 1],
    ])
      part.rotation.y = side * (-0.35 + 0.32 * sin(elapsed * 4.2));
  J.eyes.scale.y =
    0.065 + 0.935 * clamp(Math.abs(((t + r.seed) % 3.57) - 1.73) * 12, 0, 1);
  pose("cape", 0.112 + 0.027 * fall, 0, 0.073 * sin(elapsed * 2.1));
  if (J.cape) J.cape.rotation.x += walk * 0.28 + attackWeight * 0.19;
  for (const s of [-1, 1]) {
    const side = s < 0 ? "L" : "R",
      right = s > 0,
      hand = right && spec.item !== "-",
      shield = !right && spec.shield;
    const ready = hand || shield,
      gesture = voice * (0.22 + 0.17 * sin(talkTime * 4.4));
    pose(
      "hip" + side,
      floating ? 0.207 * s + 0.087 * fall : -0.061 + s * 0.073 - 0.242 * dip,
      -s * (powerful ? 0.153 : feminine ? 0.041 : 0.086) - weightShift,
      0,
    );
    pose(
      "knee" + side,
      floating ? 0.38 : 0.102 - s * 0.048 + 0.471 * dip,
      0,
      0,
    );
    pose(
      "arm" + side,
      -0.052 + 0.029 * fall * s,
      -s * (ready ? 0.218 : 0.133) - s * 0.025 * breath,
      0,
    );
    const tall = ["staff", "trident", "bident", "spear", "branch"].includes(
      spec.item,
    );
    const carry = [
      "lyre",
      "apple",
      "thread",
      "fruit",
      "vial",
      "spindle",
      "sheaf",
    ].includes(spec.item);
    pose(
      "elbow" + side,
      shield
        ? -1.096
        : hand
          ? tall
            ? -1.32
            : carry
              ? -1.48
              : -0.823
          : -0.213 + 0.054 * breath,
      0,
      0,
    );
    const arm = J["arm" + side],
      elbow = J["elbow" + side],
      tool = J["tool" + side];
    arm.rotation.x -= right
      ? reach * 0.852 +
        gesture * (hand ? 0.26 : 0.61) +
        swing * 1.07 +
        dip * 0.79
      : shield
        ? 0.125
        : 0.26 * gesture;
    arm.rotation.z +=
      s * (channel ? (right && hand ? 0.643 : 1.69) : 0) +
      s *
        (right
          ? gesture * 0.34 + swing * 0.22
          : 0.173 * reach + (shield ? 0 : 0.46 * gesture));
    if (right) arm.rotation.y += sweep * 1.53;
    elbow.rotation.x -= right
      ? sin(q * pi * 2) * 0.38 + gesture * 0.22
      : reach * 0.256;
    const ease = atRest * (1 - voice) * (1 - reach) * (channel ? 0 : 1);
    if (!right && !shield) {
      // Cradle a thread or fruit, lift the lyre, or open the free hand.
      const cradling = [
        "singer",
        "wife",
        "ariadne",
        "love",
        "kore",
        "witch",
      ].includes(role);
      if (cradling) {
        arm.rotation.x -= 0.34 * ease;
        arm.rotation.y += 0.98 * ease;
        elbow.rotation.x -= 1.29 * ease;
      } else if (feminine || elder) {
        arm.rotation.y += (0.62 + 0.06 * breath) * ease;
        elbow.rotation.x -= (0.47 + 0.082 * fall) * ease;
      } else if (powerful) {
        arm.rotation.z -= 0.136 * ease;
        elbow.rotation.x -= 0.224 * ease;
      }
    }
    if (right && tall) arm.rotation.z += 0.091 * ease;
    if (
      right &&
      hand &&
      ["branch", "caduceus", "staff", "trident", "spear"].includes(spec.item)
    ) {
      arm.rotation.z += 0.16;
      elbow.rotation.x += (-1.07 - elbow.rotation.x) * walk * 0.83;
    }
    if (right && spec.item === "bow") {
      arm.rotation.x -= 0.74 * swing;
      arm.rotation.z += 0.36 * swing;
      J.armL.rotation.x -= 0.654 * swing;
      J.elbowL.rotation.x -= 1.42 * swing;
      J.armL.rotation.y += 1.18 * swing;
    }
    // Keep grips at the palm while a staff or shield maintains its independent pitch.
    const leanOut =
      spec.item === "harpe" ? 0.63 : tall ? 0.115 : carry ? 0.077 : 0.333;
    tool.rotation.set(
      shield ? -0.127 : 0.063 + (right ? swing * 1.37 - walk * 0.15 : 0),
      shield ? -0.484 : 0,
      shield ? 0.04 : -leanOut + (right ? sweep * 0.37 : 0),
    );
    if (a.shieldHit != null && right) {
      arm.rotation.y -= 1.13 * swing;
      tool.rotation.z += 1.52 * swing;
    }
    if (!motion) rigInverse(r, arm, elbow, tool);
    if (shield) tool.position.z = 0.172;

    if (
      right &&
      (!a.showRole || a.episode || a.stagePlayer) &&
      role === "sailor" &&
      g.kind !== "bow"
    )
      tool.visible = false;
    if (role === "paris" && right && !a.showRole && g.kind === "judge")
      tool.visible = false;
    if (spec.nodes[1][5][0] === "long") {
      J["hip" + side].rotation.x *= 0.33;
      J["knee" + side].rotation.x *= 0.32;
    }
    for (let j = 0; j < 2; j++)
      pose(
        "fist" + side + j,
        -0.51,
        -s * (1.48 - j * 0.629 + 0.31 * sin(t * 3 + j)),
        0,
      );
  }
  if (role === "iolas" && g?.lab) {
    const raising =
      scene?.line?.id === "iolas" || (g.lab.called && g.lab.wound);
    const reach = g.lab.burn > 0 && g.lab.wound;
    J.armR.rotation.x -= reach
      ? 1.36
      : raising
        ? 0.89 + 0.11 * sin(t * 4)
        : 0.32;
    J.armR.rotation.z += reach ? 0.24 : 0.12;
    J.elbowR.rotation.x += reach ? 0.36 : -0.22;
    if (reach) J.torso.rotation.x += 0.45;
  }
  if (hero && (g?.lab || g?.grab)) {
    const brace = g.grab ? g.foes[0] : g.lab.embrace;
    if (J.toolR) J.toolR.visible = !brace;
    if (brace) {
      J.torso.rotation.x = 0.46 + 0.08 * sin(t * 12);
      for (const [sign, side] of [
        [-1, "L"],
        [1, "R"],
      ]) {
        J["arm" + side].rotation.x = -1.47;
        J["arm" + side].rotation.z = sign * 0.48;
        J["elbow" + side].rotation.x = g.grab || g.lab.grip ? -0.95 : -0.3;
        J["elbow" + side].rotation.z = -sign * 0.55;
      }
    }
  }
  if (
    hero &&
    ["lion", "fast"].includes(role) &&
    a.combo === 2 &&
    spec.item !== "bow"
  ) {
    J.armR.rotation.x -= 0.93 * swing;
    J.armR.rotation.z += 0.34 * sweep;
    J.torso.rotation.y -= 0.78 * sweep;
    J.torso.rotation.x += 0.45 * swing * q;
    J.hip.position.y -= 0.13 * swing;
  }
  if (
    !hero &&
    g?.foes?.includes(a) &&
    ["duel", "mares", "hippolyta"].includes(g.kind)
  ) {
    const tired = Math.min(1, (a.recover || 0) * 3 + (a.stun || 0) * 3);
    const guard = (1 - tired) * (1 - swing);
    J.armL.rotation.x -= 0.62 * guard;
    J.armL.rotation.y += 0.27 * guard;
    J.torso.rotation.x += 0.31 * tired;
    J.armR.rotation.z += 0.66 * dip;
    J.elbowR.rotation.x -= 0.59 * dip;
  }
  if (g?.kind === "bull" && hero && active()) {
    const hook = a.leftHook ? -1 : 1;
    for (const s of [-1, 1]) {
      const side = s > 0 ? "R" : "L",
        extend = s === hook ? swing : 0;
      J["arm" + side].rotation.x =
        -0.61 - 0.95 * extend + 0.14 * walk * sin(r.gait) * s;
      J["arm" + side].rotation.z = s * (0.21 + 0.14 * extend);
      J["elbow" + side].rotation.x = -1.68 + 1.56 * extend;
    }
    J.torso.rotation.y = hook * sweep * 0.72;
    J.head.rotation.x -= 0.13 * swing;
  }
  if (role === "bull" && g?.kind === "bull" && a.fallen == null) {
    const brace = charging ? 1 : wind ? 1 - wind : 0,
      raise = a.slam > 0 ? Math.sin((pi * a.slam) / 0.85) : 0;
    J.head.rotation.x += 0.62 * brace + 0.32 * stun;
    J.torso.rotation.x += 0.31 * brace - 0.38 * raise;
    for (const side of ["R", "L"]) {
      J["arm" + side].rotation.x += 0.67 * brace - 2.55 * raise;
      J["elbow" + side].rotation.x -= 0.41 * raise;
    }
    if (stun) J.head.rotation.z += Math.sin((t - a.impact) * 13) * 0.26;
  }
  if (g?.vault) vault.pose(a, J);
  if (J.sparL && a.stagePlayer && active()) {
    for (const [s, side] of [
      [-1, "L"],
      [1, "R"],
    ]) {
      J["arm" + side].rotation.z = s * (1.32 + 0.22 * sin(elapsed * 4.84));
      J["knee" + side].rotation.x = 0.51 + s * 0.14 * sin(elapsed * 3);
      J["hip" + side].rotation.x = 0.24 + s * 0.12 * sin(elapsed * 3);
    }
    J.head.rotation.x = -0.435;
  }
  if (a.showRole && a.previewRun) root.rotation.y += 0.16 * sin(t * 1.33);
  if (motion) {
    const rest = inspect || channel || a.stun > 0 || charging
      ? 0 : atRest * (1 - voice) * (1 - reach);
    fieldMotion.perform(a, r, motion, delta, strikeTime, rest, dip, stagger);
  }
  r.mat.emissive.setRGB(stagger * 0.61 + dip * 0.2, stagger * 0.063, 0.002);
}
function rigInverse(r, arm, elbow, tool) {
  const inverse = r.inverse || (r.inverse = tool.quaternion.clone());
  tool.quaternion.premultiply(inverse.copy(arm.quaternion).invert());
  tool.quaternion.premultiply(inverse.copy(elbow.quaternion).invert());
}
