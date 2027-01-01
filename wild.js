"use strict";
// Solid creatures made in blender/beasts.py. Meshes are shared, but each
// creature owns its pose and material. Never change a quest's collision anchor.
function makeWild(a) {
  let type;
  if (a.id === "snowTusker") type = "Tusker";
  else if (a.id === "wildMare") type = "Courser";
  else if (a.id === "whiteBull") type = "Cretan";
  else if (a.id === "cow") type = a.bronze ? "ForgeBull" : "Erythia";
  else if (a.id === "hind") type = "Hind";
  else if (a.id === "dog") type = "Hound";
  else if (a.id === "beast") type = "Lion";
  else if (a.id === "snake")
    type =
      { monster: "Keto", typhon: "Typhon", hydra: "Lerna" }[g.kind] ||
      "Colchis";
  else if (a.id === "bird")
    type =
      g.kind === "siren" ? "Siren" : g.kind === "reefs" ? "Dove" : "Stymphalus";
  if (!type) return null;
  const base = new T.Group(),
    mat = materials.mesh.clone(),
    joint = {};
  mat.onBeforeCompile = materials.mesh.onBeforeCompile;
  mat.customProgramCacheKey = materials.mesh.customProgramCacheKey;
  for (const [name, model, parent, x, y, z, rx, ry, rz, scale] of wildGraphs[
    type
  ]) {
    const node = new T.Mesh(geo[model], mat);
    node.castShadow = true;
    node.receiveShadow = true;
    node.position.set(x, y, z);
    node.rotation.set(rx, ry, rz);
    node.scale.setScalar(scale);
    if (name === "wing0" && a.id === "bird") node.scale.x = -scale;
    node.userData.bind = { x, y, z, rx, ry, rz };
    (parent ? joint[parent] : base).add(node);
    joint[name] = node;
  }
  return {
    base,
    mat,
    joint,
    type,
    timer: 0,
    x: a.x,
    y: a.y,
    speed: 0,
    phase: (a.x * 1.129 + a.y * 0.715) % 6.28,
    yaw: Math.atan2(p.x - a.x, Math.abs(p.y - a.y) + 2),
  };
}
function playWild(a, rig, dim) {
  const { base, mat, joint: J, type } = rig,
    body = J.body;
  const delta = Math.max(0.0001, Math.min(0.05, dt || 0.016)),
    clock = t + rig.phase;
  const sin = Math.sin;
  const speed = Math.hypot(a.x - rig.x, a.y - rig.y) / delta;
  const bow = a.wind > 0 ? 1 - clamp(a.wind / 0.82, 0, 1) : 0;
  const hit = clamp((a.hit || 0) / 0.18, 0, 1),
    dash = a.charge > 0,
    dizzy = a.stun > 0;
  const peaceful =
    (type === "Hound" && g.friends.includes(a)) ||
    (type === "Colchis" && !!g.completed);
  const pace = (rig.speed +=
    (Math.min(1, speed / 3) - rig.speed) * (1 - Math.exp(-delta * 16)));
  rig.x = a.x;
  rig.y = a.y;
  rig.timer += delta * (dash ? 19 : 9) * pace;
  const wide = J.head2 !== undefined;
  const yaw =
    type === "Dove"
      ? 1.28
      : Math.atan2(p.x - a.x, Math.abs(p.y - a.y) * 0.57 + 1.25) *
        (wide ? 0.48 : 0.86);
  rig.yaw += (yaw - rig.yaw) * (1 - Math.exp(-delta * 6));
  const fit = {
    Erythia: 1.07,
    ForgeBull: 1.1,
    Tusker: 1.46,
    Cretan: 1.39,
    Courser: 1.48,
    Hind: 1.04,
    Lion: 1.06,
    Hound: 0.96,
    Colchis: 0.93,
    Typhon: 1.21,
    Keto: 1.18,
    Lerna: 0.94,
    Dove: 0.62,
    Stymphalus: 0.68,
    Siren: 0.81,
  }[type];
  base.scale.setScalar((dim / 3.1) * fit);
  base.rotation.y = rig.yaw;
  if (type === "Lion" && g.lab?.phase === "flee")
    base.rotation.y = Math.atan2(-5 - a.x, -6.5 - a.y);
  mat.emissive.setRGB(0.62 * hit + 0.14 * bow, 0.028 * hit, 0.024 * hit);
  const breath = sin(clock * 3);
  const rest = body.userData.bind;
  body.scale.y = 1 + 0.036 * breath;
  body.position.y = rest.y + hit * 0.115;
  if (J.leg0) {
    body.position.y +=
      0.098 * Math.abs(sin(rig.timer)) * pace +
      0.027 * breath -
      0.157 * bow -
      (dizzy ? 0.14 : 0);
    body.rotation.x =
      bow * 0.245 - (dash ? 0.121 : 0.036 * breath) - hit * 0.14;
    body.rotation.z =
      0.052 * sin(rig.timer) * pace + (dizzy ? 0.083 * sin(clock * 22) : 0);
    for (let i = 0; i < 4; i++) {
      const leg = J["leg" + i],
        q = rig.timer + (i === 1 || i === 2 ? Math.PI : 0);
      leg.rotation.x = pace * 0.65 * sin(q) - body.rotation.x;
      leg.position.y =
        leg.userData.bind.y +
        0.186 * pace * Math.max(0, Math.cos(q)) +
        0.26 * bow;
    }
    J.tail.rotation.y = 0.52 * sin(clock * (peaceful ? 9 : 4));
    J.tail.rotation.z = 0.33 * sin(clock * 3);
    J.tail.rotation.x = bow * 0.38;
    if (J.medal) J.medal.rotation.z = 0.34 * pace * sin(rig.timer);
  }
  if (["Tusker", "Courser", "Cretan"].includes(type)) {
    const horse = type === "Courser",
      bull = type === "Cretan";
    const nod = horse
      ? a.tamed
        ? 0.17
        : 0.31 + 0.28 * sin(clock * 1.9)
      : a.stun
        ? 0.47
        : a.wind > 0 || dash
          ? 0.59
          : 0.08;
    J.neck0.rotation.x +=
      (nod + 0.04 * breath - J.neck0.rotation.x) * (1 - Math.exp(-delta * 11));
    J.head0.rotation.x = (horse ? 0.35 : 0) + 0.04 * sin(clock * 3);
    J.head0.rotation.y =
      0.12 * sin(clock * 1.67) + 0.08 * sin(clock * 19) * bow;
    const target = horse ? a.look || p : a.aim || p;
    if (a.stun !== 99 && !a.fallen) {
      const angle = Math.atan2(target.x - a.x, target.y - a.y);
      rig.turn ??= rig.yaw;
      rig.turn +=
        Math.atan2(sin(angle - rig.turn), Math.cos(angle - rig.turn)) *
        (1 - Math.exp(-delta * 10));
    }
    base.rotation.y = rig.turn ?? 0;
    if (a.stun || a.fallen) body.position.y -= bull ? 0.14 : 0.22;
    if (a.wind > 0) J.leg0.rotation.x += sin(clock * 19) * 0.48;
    return;
  }
  if (type === "Erythia" || type === "ForgeBull") {
    const hot = type === "ForgeBull",
      facing = hot
        ? a.angle
        : a.angle != null
          ? Math.PI / 2 + a.angle
          : 1.26 + 0.38 * sin(clock * 0.65);
    rig.turn ??= facing;
    rig.turn +=
      Math.atan2(sin(facing - rig.turn), Math.cos(facing - rig.turn)) *
      (1 - Math.exp(-delta * 8));
    base.rotation.y = rig.turn;
    const graze = hot
      ? 0.14 + 0.36 * bow
      : 0.23 + 0.81 * Math.pow(0.5 + 0.5 * sin(clock * 1.38), 2) * (1 - pace);
    J.neck0.rotation.x = graze;
    J.head0.rotation.x = 0.13 + 0.23 * graze + 0.033 * breath;
    J.head0.rotation.y = 0.17 * sin(clock * 1.1);
    for (let i = 0; i < 2; i++)
      J["ear" + i].rotation.z = 0.13 * sin(clock * 7 + i * 0.5) + 0.08;
    if (hot) {
      mat.emissive.setRGB(0.06 + 0.19 * bow, 0.016 + 0.043 * bow, 0.003);
      J.leg0.rotation.x += 0.21 * bow * sin(clock * 19);
      if (a.wind > 0 && active()) {
        const d = dir(a, a.aim, 1.45 + ((t * 4) % 1) * 1.72);
        explode(pos(a.x + d.x, a.y + d.y), "#ff8935", 1);
      }
    }
    return;
  }
  if (type === "Hind") {
    const h = g.hind || {drink: !g.crossing?.led},
      alert = h.flee || !h.drink;
    mat.emissive.setRGB(0.112, 0.056, 0.007);
    const dip = alert ? 0.01 : 1.47;
    J.neck0.rotation.x +=
      (dip + 0.047 * breath - J.neck0.rotation.x) * (1 - Math.exp(-delta * 9));
    J.head0.rotation.x =
      0.18 + 0.026 * sin(clock * 2.1) - 0.64 * J.neck0.rotation.x;
    J.head0.rotation.y = alert ? 0.21 * sin(clock * 2.2) : 0.043 * breath;
    base.rotation.y = a.yaw ?? (h.flee
      ? Math.atan2(h.to.x - h.from.x, h.to.y - h.from.y)
      : -1.04 + 0.12 * sin(clock));
    return;
  }
  if (a.id === "bird") {
    const q = clock * (type === "Dove" ? 13 : type === "Siren" ? 4.8 : 8.1);
    body.position.y +=
      0.22 * sin(q - 0.78) + 0.21 * sin(clock * 2.9) - 0.35 * bow;
    body.rotation.x = -0.133 * breath + 0.47 * bow;
    body.rotation.z = 0.125 * sin(clock * 2.1) + 0.22 * hit;
    for (let j = 0; j < 2; j++) {
      const wing = J["wing" + j],
        tip = J["tip" + j];
      wing.rotation.z = (j ? 1 : -1) * (0.19 + 0.64 * sin(q) + bow * 0.35);
      wing.rotation.y = (j ? 1 : -1) * (0.123 + 0.17 * sin(q - 0.23));
      tip.rotation.z = -0.28 + 0.56 * sin(q - 0.84);
      tip.rotation.y = 0.157 + 0.21 * sin(q - 1.21);
    }
  }
  if (type === "Lerna" && a.neck) {
    // The roots are joined to the same Blender mesh. Only animate the neck above it.
    body.geometry = geo.lernaEmpty ??= new T.BufferGeometry();
    J.neck0.scale.y +=
      ((a.cut ? 0.12 : 1) - J.neck0.scale.y) * (1 - Math.exp(-delta * 16));
    J.head0.visible = !a.cut;
    if (a.sealed) mat.color.setHex(0x603333);
    else if (a.immortal) mat.emissive.setRGB(0.125 + 0.12 * bow, 0.046, 0.003);
  }
  if (J.neck0) {
    body.rotation.y = 0.147 * sin(clock * 2.15);
    body.scale.x = 1 + 0.024 * sin(clock * 2.31);
    if (J.wing0) {
      J.wing0.rotation.z = J.wing1.rotation.z =
        0.18 + 0.16 * sin(clock * 3.1) + 0.35 * bow;
    }
  }
  for (let i = 0; i < (wide ? 3 : 1); i++) {
    const phase = clock * 2.82 + i * 5.4,
      head = J["head" + i],
      restHead = head.userData.bind;
    const neck = J["neck" + i],
      jaw = J["jaw" + i];
    head.rotation.x =
      restHead.rx +
      0.089 * sin(phase) -
      hit * 0.43 -
      0.35 * bow +
      (dizzy ? 0.25 : 0);
    head.rotation.y =
      restHead.ry +
      0.206 * sin(phase * 0.71) +
      (dizzy ? 0.32 * sin(clock * 12) : 0);
    head.rotation.z = restHead.rz + 0.082 * sin(phase * 1.36) + hit * 0.25;
    if (neck) {
      neck.rotation.z = neck.userData.bind.rz + 0.13 * sin(phase * 0.67);
      neck.rotation.x =
        0.076 * sin(phase) - bow * 0.43 + (peaceful ? 0.69 : 0) + 0.44 * hit;
    }
    if (a.neck && !a.cut && a.aim && (a.wind > 0 || a.bite > 0)) {
      const strike = Math.sin((pi * (a.bite || 0)) / 0.37);
      base.rotation.y = Math.atan2(a.aim.x - a.x, a.aim.y - a.y);
      neck.rotation.x += strike * 1.18;
      neck.scale.y = 1 + strike * 0.3;
      head.rotation.x -= strike * 0.83;
    }
    if (jaw)
      jaw.rotation.x = peaceful
        ? 0.063
        : 0.19 + 0.106 * sin(phase * 1.77) + 0.74 * bow + (dash ? 0.51 : 0);
  }
}
function freeWild(rig) {
  rig.mat.dispose();
}
