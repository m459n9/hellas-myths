"use strict";
// Two-link arm in torso space. Keep the elbow pole on the outside of
// the rib cage while holding a child, apple or loom shuttle.
function filmReach(rig, side, object, offset, final = false) {
  if (!final && rig.contacts) {
    if (!rig.contacts.has(object)) rig.contacts.set(object, []);
    rig.contacts.get(object).push({ rig, side, offset });
    return;
  }
  const J = rig.joints,
    arm = J["arm" + side],
    elbow = J["elbow" + side];
  const v = (...a) => new T.Vector3(...a);
  const target = J.torso
    .worldToLocal(object.localToWorld(v(...offset)))
    .sub(arm.position);
  const n = target.clone().normalize(),
    d = clamp(target.length(), 0.095, 0.944),
    l = 0.447,
    m = 0.502;
  const h = (d * d + l * l - m * m) / (2 * d);
  const p = v(side === "L" ? -0.69 : 0.69, -1, -0.08);
  p.addScaledVector(n, -p.dot(n)).normalize();
  const to = n
    .clone()
    .multiplyScalar(h)
    .addScaledVector(p, Math.sqrt(Math.max(0, l * l - h * h)));
  const wrist = n.multiplyScalar(d).sub(to).normalize();
  arm.quaternion.setFromUnitVectors(v(0, -1, 0), to.normalize());
  elbow.quaternion.setFromUnitVectors(
    v(0, -1, 0),
    wrist.applyQuaternion(arm.quaternion.clone().invert()),
  );
}
// Resolve the prop once both actors have taken their final pose. Each grip
// defines a ball of reachable prop origins, including on a moving ship.
function placeInHands(contacts, placed) {
  const vec = (...xyz) => new T.Vector3(...xyz);
  for (const [object, grips] of contacts) {
    if (!object.visible) continue;
    if (!object.userData.fixed) {
      const origin = object.getWorldPosition(vec());
      const limits = grips
        .filter((g) => g.rig.base.visible)
        .map(({ rig, side, offset }) => {
          const shoulder = rig.joints["arm" + side];
          const center = shoulder
            .getWorldPosition(vec())
            .add(origin)
            .sub(object.localToWorld(vec(...offset)));
          return {
            center,
            radius: 0.939 * rig.joints.torso.getWorldScale(vec()).x,
          };
        });
      for (let n = 0; n < 8 && limits.length; n++) {
        const delta = vec();
        let outside = 0;
        for (const { center, radius } of limits) {
          const direction = center.clone().sub(origin),
            distance = direction.length();
          if (distance > radius + 0.0001) {
            delta.addScaledVector(direction, 1 - radius / distance);
            outside++;
          }
        }
        if (!outside) break;
        origin.addScaledVector(delta, 1 / outside);
      }
      placed.set(object, object.position.clone());
      object.position.copy(object.parent.worldToLocal(origin));
    }
    for (const { rig, side, offset } of grips)
      filmReach(rig, side, object, offset, true);
  }
}
const filmStories = [
  // The poet receives his laurel. The camera passes through a ring of stars
  // and leaves the singer's time for a vision of the primordial gods.
  function helicon({
    set,
    hill,
    prop,
    actor,
    hand,
    run,
    cam,
    play,
    smooth,
    dust,
    group,
    paint,
  }) {
    const hilltop = set(0.115, 0.24, 0, 0.18);
    hill();
    prop("groveWildOlive", -5, 0, -1, 1.51);
    prop("groveWildOlive", 6, 0, -3, 1.48, 2.3);
    for (let i = 0; i < 6; i++)
      prop("sheep", -5.5 + i * 0.87, 0, 1 + Math.sin(1.18 * i), 0.68, i * 0.85);
    const poet = actor("poet", "herdsman", -1.37, 0, 0, 0.86);
    const muses = [
      "pythia",
      "andromeda",
      "iphigenia",
      "creusa",
      "pyrrha",
      "ariadne",
      "antigone",
      "hypermnestra",
      "andromache",
    ];
    const sisters = muses.map((key, j) =>
      actor(
        "muse" + j,
        key,
        j === 0 ? 1.41 : (((j - 1) % 4) - 1.5) * 2.12,
        0,
        j === 0 ? 0 : -3 - (j > 4 ? 1.54 : 0),
        j === 0 ? -0.95 : -0.26,
        1,
      ),
    );
    const muse = sisters[0],
      laurel = prop("laurelOfSong", 0, 0, 0, 0.77, 0);
    dust(380, 0xffdc76, 0.44);
    run((t, u, i) => {
      const rise = smooth(9, 15, t),
        offer = smooth(14.5, 18, t);
      sisters.forEach((m, j) => {
        m.base.visible = i >= 2;
        if (j) {
          m.base.position.x = (((j - 1) % 4) - 1.5) * 2.12 + (j > 4 ? 0.8 : 0);
          m.base.position.y = 0.23 * Math.sin(t * 1.2 + j) + 0.11;
          hand(m, "R", -0.1, -0.65, 0.58 + 0.3 * Math.sin(t * 1.26 + j));
          hand(m, "L", -0.16, -0.74, -0.45 - 0.27 * Math.sin(t * 1.26 + j));
        }
      });
      muse.base.position.x = 2.61 - rise * 1.57;
      poet.base.position.x = -1.37 + 0.29 * smooth(12, 17, t);
      muse.base.position.y = 0.32 * (1 - rise);
      muse.joints.head.rotation.y = -0.21 + 0.26 * offer;
      hand(muse, "L", -0.46 - 0.83 * offer, -0.72, 0.14);
      hand(muse, "R", -0.03, -0.72 + 0.22 * Math.sin(t * 0.95), 0.31);
      poet.base.rotation.y = 0.42 + 0.57 * smooth(5, 10, t);
      poet.joints.head.rotation.x =
        -0.34 * smooth(5, 8, t) +
        0.42 * smooth(15, 17.3, t) -
        0.46 * smooth(23, 25.5, t);
      hand(poet, "R", -0.14 - 1.17 * smooth(16, 19, t), -0.51, -0.08);
      hand(poet, "L", -0.35, -1, 0.1);
      laurel.visible = i >= 2;
      const holder = t < 19 ? muse.joints.toolL : poet.joints.toolR;
      holder.getWorldPosition(laurel.position);
      laurel.position.lerp(
        new T.Vector3(0, 2, 0.5),
        smooth(16, 18.7, t) * (1 - smooth(19, 21, t)),
      );
      laurel.rotation.z =
        0.38 - 0.57 * smooth(18.1, 20.1, t) + Math.sin(t) * 0.074;
      if (t >= 16 && t < 19.2) filmReach(muse, "L", laurel, [0.08, -0.12, 0]);
      if (t >= 18.4) filmReach(poet, "R", laurel, [0.02, 0.05, 0]);
    });
    const vision = set(0.025, 0.43, 0, 0.19);
    const mother = actor("", "gaia", 0, 0.07, -1, 0.05, 1.09);
    const sky = actor("", "sky", 2.5, 0.31, -2, -0.42, 1.23);
    const titan = actor("", "kron", -2.76, 0.12, -2.41, 0.34, 1.26);
    const stars = group(0, 2, -4, 1);
    for (let j = 0; j < 76; j++) {
      let a = (j * 2 * Math.PI) / 76;
      prop(
        "morningStar",
        Math.cos(a) * 4.9,
        Math.sin(a) * 4.9,
        0,
        j % 4 ? 0.038 : 0.133,
        0,
        stars,
        paint(0xffc458, false),
      );
    }
    dust(500, 0xffb465, 0.61, 7, 2);
    run((t, u, i) => {
      sky.base.visible = titan.base.visible = mother.base.visible = i === 5;
      stars.rotation.z = t * 0.137;
      stars.scale.setScalar(i === 6 ? 1 + u * 4 : 1);
      mother.joints.head.rotation.x = 0.34 - 0.45 * u;
      hand(mother, "R", -0.37, -0.37, 0.32 + 0.67 * u);
      hand(mother, "L", -0.37, -0.37, -0.32 - 0.67 * u);
      titan.joints.toolR.visible = true;
      hand(titan, "R", -0.17, -1.23, 0.36);
      titan.joints.toolR.rotation.x = 1.35;
      sky.joints.toolR.visible = true;
      hand(sky, "R", -0.48, -0.91, 0.24);
      sky.joints.toolR.rotation.x = 1.35;
    });
    return (i, u, t, s) => {
      play(i < 5 ? hilltop : vision, u, i, t, s);
      switch (i) {
        case 0:
          return cam(
            [-6.3, 2.18, 12, 0, 3.1, 0, 41],
            [-3, 1.5, 9, 0, 2.82, 0, 38],
            u,
          );
        case 1:
          return cam(
            [-3.6, 1.24, 5, -1, 1.98, 0, 36],
            [0.46, 2.39, 3.38, -1.08, 2.44, 0, 33],
            u,
          );
        case 2:
          return cam(
            [-1, 2.6, 8, 1, 2, -2, 39],
            [0.75, 1.91, 6, 0.4, 2, -2, 37],
            u,
          );
        case 3:
          return cam(
            [0.224, 1.99, 4, 0.36, 2, 0, 34],
            [0.04, 2.25, 2.2, 0.08, 2.19, 0.42, 32],
            u,
          );
        case 4:
          return cam(
            [0.56, 2.33, 2.48, -1.02, 2.46, 0, 31],
            [0.22, 2.12, 2.04, -1.23, 2.62, 0, 33],
            u,
          );
        case 5:
          return cam(
            [-1.87, 1.42, 9, 0, 2, -1, 35],
            [1.1, 2, 6, 0, 2.3, -1, 34],
            u,
          );
        case 6:
          return cam([0, 2, 6, 0, 2, -5, 42], [0, 2, -4, 0, 2, -12, 57], u);
      }
    };
  },
  function sacrifice({
    set,
    prop,
    group,
    block,
    fire,
    cam,
    play,
    run,
    dust,
    actor,
    hand,
    hill,
    sea,
    columns,
    floor,
    smooth,
  }) {
    const kings = set(0.96, 0.31, 0.39, 0.18);
    sea(-0.2);
    for (let x of [-6.7, 0, 6.7]) {
      prop("crag", x, -0.86, 0, [2.5, 0.94, 1.9]);
      prop("altar", x, -0.97, 0, 1.08);
    }
    const seaGod = actor("sea", "seaGod", -6.7, 0.22, 0, 0.43),
      zeus = actor("zeus", "zeus", 0, 0.22, 0, 0.03),
      dead = actor("dead", "dead", 6.7, 0.22, 0, -0.43);
    dust(340, 0xffda92, 0.46, 12);
    run((t, u, i) => {
      for (let v of [zeus, seaGod, dead]) {
        v.joints.toolR.visible = true;
        hand(v, "R", -0.36, -1.21, 0.26);
        v.joints.toolR.rotation.x = 1.53;
      }
      hand(seaGod, "L", -0.38, -0.79, -0.4 - 0.86 * Math.sin(u * pi));
      hand(zeus, "R", -0.67 - 0.53 * u, -0.75, 0.2 + 0.33 * u);
    });
    const plain = set(0.93, -0.17, 0.24);
    hill();
    dust(350, 0xffd588, 0.81);
    prop("crag", -4, -0.48, -2, 1.07);
    prop("groveWildOlive", -5, 0, -1, 1.5, 0.83);
    prop("naos", 8, -0.3, -11, 1.39, -0.64);
    prop("cow", 3.92, 0, -2, 1.36, -1.1);
    prop("cow", 6.1, 0, -2, 1.27, -1.7);
    prop("earthBough", 6, 0, -1, 1.3);
    prop("altar", 0, 0, 0.17, 1.04);
    prop("bronzeBowl", 0.56, 1.17, 0.22, 0.436, 0.15);
    const meat = prop("meconeCuts", -0.52, 1.57, 0.22, 1.15);
    const bones = prop("meconeBones", 0.57, 1.58, 0.22, 1.12);
    run((t, u, i) => (meat.visible = bones.visible = i === 6));
    prop("bronzeBowl", -0.52, 1.17, 0.22, 0.436, -0.21);
    const man = actor("man", "rower", -1.82, 0, -0.3, 1.16),
      titan = actor("titan", "fire", 1.4, 0, -0.26, -1);
    fire(-3.25, 0, 0.96, 1.13);
    run((t, u, i) => {
      man.joints.head.rotation.x = 0.22 + 0.22 * Math.sin(t * 0.93);
      hand(man, "R", -0.63, -0.54, 0.13);
      hand(man, "L", -0.5 - 0.46 * Math.sin(pi * u), -0.68, -0.37);
      titan.base.rotation.y = -1 + 0.64 * smooth(28, 35, t);
      hand(titan, "L", -0.58 - 0.46 * Math.sin(u * pi), -0.68);
      hand(titan, "R", -0.92, -0.26, 0.24);
      titan.joints.head.rotation.x = 0.1 + smooth(34, 36, t) * 0.37;
    });
    return (i, u, t, s) => {
      play(i < 3 ? kings : plain, u, i, t, s);
      switch (i) {
        case 0:
          return cam(
            [-7, 3.46, 22, 0, 2, 0, 34],
            [0, 2.1, 17, 0, 1.98, 0, 36],
            u,
          );
        case 1:
          return cam(
            [-7.45, 1.42, 5, -6.12, 2.3, 0, 36],
            [-6.24, 2.13, 3.85, -6.36, 2.43, 0, 35],
            u,
          );
        case 2:
          return cam(
            [2.62, 1.89, 8, 2.98, 2.02, 0, 39],
            [-2.88, 1.05, 5, 0.19, 2.18, 0, 31],
            u,
          );
        case 3:
          return cam(
            [-3, 1.53, 5.2, -1.48, 2.15, -0.2, 38],
            [-0.48, 2.57, 3, -1.51, 2.36, -0.22, 31],
            u,
          );
        case 4:
          return cam(
            [0.21, 3.28, 6.9, 0.6, 1.66, -0.4, 38],
            [1.14, 2.63, 5.63, 0.22, 1.96, -0.4, 39],
            u,
          );
        case 5:
          return cam(
            [-0.99, 1.77, 3.9, 1.16, 2.34, -0.36, 29],
            [0.78, 2.11, 2.42, 1.23, 2.52, -0.26, 33],
            u,
          );
        case 6:
          return cam(
            [0.33, 2.81, 3, 0, 1.64, 0, 38],
            [-0.65, 2.28, 2.11, 0, 1.3, 0.14, 36],
            u,
          );
      }
    };
  },
  function danae({
    set,
    prop,
    group,
    block,
    fire,
    cam,
    play,
    run,
    dust,
    actor,
    hand,
    sea,
    skyGlow,
    day,
    smooth,
    spark,
  }) {
    const storm = set(0.112, 0.23, 0.85, 0.148);
    sea();
    const chest = prop("bronzeCoffer", 0, 0, 0, 1, 0.13);
    const rain = dust(1990, 0x779bbc, 4, 9, 1);
    const dawn = group();
    for (let i = 0; i < 12; i++)
      prop(
        "crag",
        7 + i * 0.87,
        -0.77,
        -6 + Math.sin(i * 2.6),
        [2, 1 + i * 0.09, 2],
        i,
        dawn,
      );
    prop("pine", 12, 1, -5, 1.31, 0, dawn);
    const ship = prop("ship", 5, -0.17, -1, 0.84, 0.11, dawn);
    let net = prop("fisherNet", 2.84, 1.53, 0.5, [0.91, 0.76, 1], 0.1, dawn);
    run((t, u, i) => {
      const morning = i >= 5;
      if (morning) {
        day.value = i === 6 ? 0.94 : 0.18 + u * 0.6;
        skyGlow.value = i === 5 ? u * 0.06 : 0;
      } else
        skyGlow.value =
          0.58 * (1 - smooth(0, 0.148, Math.abs(7.33 - t))) +
          0.3 * (1 - smooth(0, 0.12, Math.abs(7.65 - t)));
      rain.visible = !morning;
      dawn.visible = i === 6;
      ship.position.y = -0.17 + 0.11 * Math.sin(t * 1.37);
      ship.rotation.z = 0.044 * Math.sin(2 * t);
      net.position.y = 2.84 - 2.54 * smooth(0.21, 0.85, u);
      net.position.x = 3.69 - 2.19 * smooth(0.16, 0.81, u);
      net.rotation.z = 0.18 * u;
      chest.position.set(
        0.2 * Math.sin(1.23 * t) + (i === 6 ? u * 1.1 : 0),
        -0.38 + 0.138 * Math.sin(1.52 * t),
        0.18 * Math.cos(t),
      );
      chest.rotation.set(
        0.127 * Math.sin(t * 1.61),
        0.37 * Math.sin(0.42 * t),
        0.159 * Math.cos(1.64 * t),
      );
    });
    const inside = set(0.15, -0.31);
    const box = group(0, 0, 0);
    for (let i = 0; i < 13; i++)
      block(
        -4.18 + i * 0.69,
        2.45,
        -1.11,
        0.676,
        5,
        0.14,
        [0x5c3029, 0x42213a, 0x753628][i % 3],
        box,
      );
    for (let x of [-2.56, -1.8, 0.65, 2.57])
      block(x, 2, -0.88, 0.18, 5, 0.23, 0x976332, box);
    for (let y of [1.3, 3.7]) block(0, y, -0.86, 8, 0.18, 0.25, 0xab6241, box);
    prop("fleeceCouch", 0, 0.24, 0, 1, 0, box);
    const mother = actor("danae", "creusa", 0.35, -0.21, 0, -0.57, 1, box);
    const baby = prop("swaddled1", -0.08, 1.65, 0.57, 0.273, 0, box);
    dust(132, 0xffd694, 0.31, 4);
    run((t, u, i) => {
      spark.position.set(-1.6, 2.51, 1.18);
      spark.intensity = 3.7 + smooth(22, 27, t) * 2.8;
      box.rotation.z = 0.078 * Math.cos(t * 1.52);
      baby.position.y = 1.7 + 0.037 * Math.sin(t * 2.78);
      baby.rotation.set(0.09, 0.18, 1.1 + 0.067 * Math.sin(t * 1.52));
      filmReach(mother, "L", baby, [-0.31, 1.04, -0.47]);
      filmReach(mother, "R", baby, [0.11, -0.85, -0.44]);
      mother.joints.head.rotation.x =
        0.53 + 0.093 * Math.sin(0.96 * t) - 0.82 * smooth(26, 29, t);
      mother.joints.head.rotation.y = -0.28 + 0.15 * Math.sin(1.3 * t);
      if (i === 3)
        skyGlow.value = 0.66 * (1 - smooth(0.004, 0.1, Math.abs(u - 0.27)));
    });
    return (i, u, t, s) => {
      play(i < 2 || i > 4 ? storm : inside, u, i, t, s);
      switch (i) {
        case 0:
          return cam(
            [-9, 2.54, 16, 0, 1, 0, 35],
            [-2, 1.09, 9, 0, 1, 0, 33],
            u,
            null,
            0.065 * Math.sin(t),
          );
        case 1:
          return cam(
            [4, 1.62, 6.16, 0, 0.64, 0, 33],
            [-1.83, 0.66, 4.68, 0.06, 0.62, 0, 31],
            u,
            null,
            0.03 * Math.cos(t * 2),
          );
        case 2:
          return cam(
            [-1.75, 1.7, 3.1, 0.03, 1.94, 0.07, 32],
            [0.11, 2.32, 2.68, 0.09, 1.98, 0.21, 35],
            u,
          );
        case 3:
          return cam(
            [-0.31, 2.36, 1.78, -0.14, 1.64, 0.57, 37],
            [0.22, 1.71, 1.88, -0.08, 1.6, 0.54, 35],
            u,
            null,
            0.094 * Math.sin(t * 2.1),
          );
        case 4:
          return cam(
            [-1.4, 1.86, 2, 0.04, 2.16, 0, 36],
            [-0.44, 2.22, 1.98, 0.11, 2.32, 0.12, 37],
            u,
          );
        case 5:
          return cam(
            [-0.71, 1.09, 4.74, 0, 0.63, 0, 34],
            [4.62, 1.53, 9.11, 0, 1.27, 0, 32],
            u,
          );
        case 6:
          return cam(
            [-6, 2.33, 11.4, 2.56, 1, 0, 32],
            [0.28, 2.45, 5.49, 1.78, 1, 0.08, 37],
            u,
          );
      }
    };
  },
  function wedding({
    set,
    prop,
    group,
    block,
    fire,
    cam,
    play,
    run,
    dust,
    actor,
    hand,
    hill,
    sea,
    columns,
    floor,
    smooth,
    spark,
  }) {
    const palace = set(0.98, 0.3, 0.19, 0.164);
    sea(-0.72);
    floor();
    columns(0, 0, -4.8, 8, 1.69, 3.71);
    for (let d of [-1, 1]) {
      prop("groveWildOlive", d * 7, 0, -1, 0.96, d * 0.56);
      prop("brazier", d * 6.27, 0, -0.42, 0.93);
      prop("roseBed", d * 5.19, 0, 1.95, 0.54);
      prop("thebanBanner", d * 5.46, 0, -4, 0.97);
    }
    prop("feastSlab", 0, 0, 0.24);
    for (let x of [-2.8, -2.31, 1.75, 2.69, -1.86])
      prop("goldenKylix", x, 1.465, 0.11, 0.63);
    for (let x of [-2.39, 2.27]) prop("figBundle", x, 1.49, 0.72, 0.47);
    const apple = prop("discordFruit", 0, 1.79, 0.46, 0.91);
    const eris = actor("eris", "fury", -5, 0, -1.94, 0.41);
    const queen = actor("queen", "queen", -1.68, 0, -1.08, 0.56);
    const love = actor("love", "love", 0, 0, -1.34, 0.03);
    const athena = actor("athena", "athena", 1.63, 0, -1.08, -0.49);
    block(1.21, 0.12, -3.56, 3.47, 0.26, 1.62, 0xb57552);
    const pair = [
      actor("bride", "andromeda", 0.6, 0.25, -3.57, 0.38),
      actor("groom", "envoy", 1.83, 0.25, -3.51, -0.41),
    ];
    const z = actor("zeus", "zeus", 3.41, 0, -2.56, -0.61);
    const herald = actor("", "messenger", 5.13, 0, -1.04, -0.99);
    dust(320, 0xffbf55, 0.38);
    run((t, u, i) => {
      const release = smooth(15.7, 18.6, t);
      eris.base.visible = i === 2 || i === 3;
      eris.base.position.set(
        -4.7 + smooth(11, 16, t) * 1.18,
        0,
        -1.94 + smooth(11, 16, t) * 2.74,
      );
      hand(
        eris,
        "R",
        -0.73 - 1.62 * smooth(15, 16.4, t) + 0.65 * release,
        -1 + 0.73 * release,
        0.22,
        0.42,
      );
      if (t < 15.7) eris.joints.toolR.getWorldPosition(apple.position);
      else {
        let v = clamp((t - 15.7) / 1.62, 0, 1),
          jump = Math.max(0, t - 17.32);
        apple.position.set(
          -2.62 + v * 2.27 + 0.71 * smooth(0, 1.6, jump),
          1.736 +
            (1 - v) * 0.87 +
            5.26 * v * (1 - v) +
            0.27 * Math.abs(Math.sin(7 * jump)) * Math.exp(-jump * 2.3),
          0.79 - 0.19 * v,
        );
      }
      apple.rotation.set(0.16, 0.5 * t, 0.1 - 6.29 * release);
      if (i === 2 || i === 3) {
        const phase = smooth(15.12, 15.7, t);
        if (t < 15.7)
          apple.position.lerp(new T.Vector3(-2.62, 2.648, 0.79), phase);
        if (t < 15.73) filmReach(eris, "R", apple, [0, -0.33, 0]);
      }
      apple.visible = i >= 2;
      spark.position.copy(apple.position);
      spark.position.z += 0.27;
      spark.position.y += 0.45;
      spark.intensity = i >= 2 ? 0.74 : 0;
      hand(queen, "R", -0.37 - 1.12 * smooth(19, 22, t), -0.46, -0.1);
      hand(athena, "L", -0.08 - 0.87 * smooth(25, 26.5, t), -0.82, -0.24);
      hand(love, "R", -0.44, -0.87, 0.3);
      hand(z, "L", -0.13 - 1.16 * smooth(37, 39, t), -0.51, -0.21);
      herald.base.rotation.y = -1.12 - 0.8 * smooth(36.5, 38.5, t);
      herald.joints.toolR.visible = true;
      herald.joints.toolR.rotation.x = 0.59;
      love.joints.head.rotation.y = 0.63 * smooth(30, 32, t);
      pair[0].joints.head.rotation.y = 0.55;
      pair[1].joints.head.rotation.y = -0.67;
      z.base.rotation.y = -0.61 + 1.56 * smooth(34, 37, t);
      for (let f of [queen, love, athena])
        f.joints.head.rotation.x +=
          0.32 * smooth(16, 18, t) * (1 - smooth(23, 25, t));
    });
    return (i, u, t, s) => {
      play(palace, u, i, t, s);
      switch (i) {
        case 0:
          return cam(
            [-7.2, 3.28, 12, -0.59, 2.39, -0.42, 36],
            [0, 2.63, 10, 0, 2.3, -0.5, 36],
            u,
          );
        case 1:
          return cam(
            [2, 4, 8.6, 0.63, 2.15, -0.3, 41],
            [-1.15, 3.7, 5, 0.41, 2.34, -0.03, 36],
            u,
          );
        case 2:
          return cam(
            [-4.23, 2.26, 2, -4.34, 2.19, -1.05, 34],
            [-2.34, 2.8, 3.07, -3.48, 2.33, 0.74, 31],
            u,
          );
        case 3:
          return cam(
            [
              apple.position.x - 0.53,
              2.17,
              3.5,
              apple.position.x,
              apple.position.y,
              0.66,
              28,
            ],
            [
              apple.position.x + 0.16,
              2,
              2.34,
              apple.position.x,
              apple.position.y,
              0.66,
              29,
            ],
            u,
          );
        case 4:
          return cam(
            [0.07, 1.89, 2.24, -1.48, 2.27, -1.07, 29],
            [-1.8, 2.78, 1.6, -1.43, 2.45, -1.06, 27],
            u,
          );
        case 5:
          return cam(
            [0.16, 2.11, 1.78, 1.49, 2.35, -1, 31],
            [2, 2.48, 1.93, 1.43, 2.4, -1, 32],
            u,
          );
        case 6:
          return cam(
            [-0.65, 2.48, 1.94, 0.04, 2.37, -1.35, 31],
            [0.96, 2.49, 1.3, 0.14, 2.43, -1.39, 30],
            u,
          );
        case 7:
          return cam(
            [4.84, 2.02, 0.8, 3.72, 2.29, -2.34, 35],
            [1.74, 2.44, 2.17, 4.09, 2.17, -1.8, 34],
            u,
          );
      }
    };
  },
  function ithaca({
    set,
    prop,
    group,
    block,
    fire,
    cam,
    play,
    run,
    dust,
    actor,
    hand,
    sea,
    columns,
    floor,
    smooth,
    day,
    rng,
  }) {
    const troy = set(0.78, -0.21, 0, 0.092);
    sea();
    let city = group(0, 0, -12);
    for (let i = 0; i < 23; i++) {
      let x = (i - 11) * 1.47;
      prop("crag", x, -0.4, 1, [1.7, 1.08, 2.04], i, city);
      block(x, 1.51, 0, 1.451, 3.11, 2, 0x67404a, city);
      block(x, 3.34, 0, 0.92, 0.62, 1.98, 0xa97e65, city);
      if (i % 2) prop("house", x, 2.44, -2.53, 1.12, rng() * 0.65, city);
    }
    prop("naos", 1.97, 3.47, -5, 1.24, 0.32, city);
    prop("horse", -3, 1, 0.62, 1.19, -0.34, city);
    const fires = Array.from({ length: 18 }, (_, j) =>
      fire(-13 + j * 1.51, 3 + rng(), -12.89, 1.44 + rng(), false),
    );
    const boat = group();
    prop("ship", 0, 0, 0, 1.34, 0.18, boat);
    for (let i = 0; i < 4; i++)
      prop("ship", -11 + i * 5.95, -0.27, -6 + rng() * 2, 0.64, 0.15);
    dust(880, 0xff9528, 1.44, 16);
    run((t, u) => {
      boat.position.set(-2 + u * 3, 0.044 * Math.sin(t * 1.6) - 0.24, 0.38);
      boat.rotation.z = 0.068 * Math.cos(t * 1.64);
      fires.forEach((a, j) => (a.scale.y = 1.5 + Math.sin(t * 5 + j) * 0.35));
    });
    const deck = set(0.92, 0.32, 0, 0.21);
    sea(-0.68);
    const rail = group();
    block(0, -0.61, 0.31, 6.6, 1.1, 3.89, 0x542d24, rail);
    const king = actor("king", "sailor", 0, 0, 0.25, 0.37, 1, rail);
    for (let i = -6; i <= 6; i++)
      block(i * 0.51, 0, 0.31, 0.5, 0.12, 3.91, 0x894334, rail);
    block(-1.72, 3, -1, 0.32, 6, 0.32, 0x572938, rail);
    for (let y of [0.3, 0.58, 0.89])
      block(0, y, -1.12, 7, 0.27, 0.24, 0x8c4528, rail);
    for (let i of [-1, 1])
      block(
        i * 2 - 0.76,
        3,
        -1.42,
        0.034,
        6,
        0.034,
        0xf4c276,
        rail,
      ).rotation.z = 0.39 * i;
    prop("ship", 7, -0.92, -10, 0.98, 0);
    prop("ship", -7, -1.03, -6, 1.35, 0.2);
    dust(320, 0xffc864, 0.49);
    run((t, u) => {
      rail.rotation.z = 0.068 * Math.sin(t * 1.43);
      king.base.rotation.y = 0.76 - 1.21 * smooth(7, 13, t);
      king.joints.head.rotation.y = 0.35 * Math.cos(t * 0.94);
      hand(king, "R", -0.38, -0.89, 0.26);
    });
    const palace = set(0.002, 0.2, 0.29, 0.161);
    sea(-0.72);
    floor();
    columns(0, 0, -4, 6);
    prop("oracleLoom", -1.36, 0.04, 0.01, 1.05, 0.19);
    const wife = actor("wife", "wife", 0.48, 0, 0.44, -0.87);
    const shuttle = prop("sailShuttle", 0, 0, 0, 0.88);
    prop("altar", 2.67, 0, -0.3, 1.08);
    prop("oilLamp", 2.76, 1.19, -0.3, 0.69, 0.96);
    fire(2.44, 1.77, 0.12, 0.37);
    prop("labSpool", -0.54, 0.02, 1.13, 0.63);
    dust(294, 0xf1994a, 0.42);
    const thread = block(0, 0, 0, 0.015, 0.015, 0.015, 0xffbd62);
    run((t, u, i) => {
      day.value = i === 3 ? 0.92 * (1 - u) : 0.08;
      let lift = 0.56 + 0.36 * Math.sin(t * 2);
      hand(wife, "L", -0.8 - lift * 0.41, -0.73, -0.1);
      hand(wife, "R", -0.54, -0.58 - lift * 0.49, 0.16);
      wife.joints.head.rotation.x = 0.36 - 0.48 * smooth(29, 33, t);
      wife.joints.head.rotation.y = -0.21 + 0.64 * smooth(29, 33, t);
      wife.joints.toolL.getWorldPosition(shuttle.position);
      shuttle.rotation.z = 0.21 * Math.sin(t * 2.4);
      const { x, y, z } = shuttle.position;
      thread.position.set((x - 1.47) * 0.5, (y + 1.8) * 0.5, (z + 0.23) * 0.5);
      thread.scale.z = Math.hypot(x + 1.47, y - 1.8, z - 0.23);
      thread.lookAt(x, y, z);
    });
    const horizon = set(0.9, 0.17, 0.18, 0.14);
    sea();
    const fleet = Array.from({ length: 6 }, (_, j) =>
      prop("ship", 0, 0, 0, 1.06 - j * 0.052, -0.18),
    );
    prop("islet", 13, -0.3, -16, 3);
    run((t, u) =>
      fleet.forEach((f, j) => {
        f.position.set(
          -4 + u * 7 + (j % 2 ? -1 : 1) * j * 1.68,
          0.19 * Math.sin(t * 1.66 + j) - 0.32,
          -j * 2.72,
        );
        f.rotation.z = 0.063 * Math.sin(1.27 * t + j);
      }),
    );
    return (i, u, t, s) => {
      play(
        i === 0 ? troy : i <= 2 ? deck : i === 7 ? horizon : palace,
        u,
        i,
        t,
        s,
      );
      switch (i) {
        case 0:
          return cam(
            [-8.54, 4.16, 15.51, -0.47, 2.41, -3, 35],
            [2.05, 4.8, 12.37, 0.9, 2.63, -2, 32],
            u,
          );
        case 1:
          return cam(
            [-2.98, 1.27, 6.12, 0, 2.26, 0, 35],
            [2.1, 2.09, 3.34, 0.31, 2.2, 0.24, 33],
            u,
          );
        case 2:
          return cam(
            [1.94, 1.97, 3.2, 0.13, 2.44, 0.22, 32],
            [-0.18, 2.56, 2.48, -0.19, 2.57, 0.22, 34],
            u,
          );
        case 3:
          return cam(
            [3.22, 2.46, 9.3, 0, 1.97, 0, 35],
            [-2.8, 1.77, 6.7, -0.21, 1.64, 0.25, 33],
            u,
          );
        case 4:
          return cam(
            [-0.51, 2.41, 4.52, 0, 2.02, 0.25, 34],
            [1.15, 1.86, 4.4, -0.16, 2, 0.38, 32],
            u,
          );
        case 5:
          return cam(
            [-1.85, 1.51, 2.85, -0.6, 1.74, 0.54, 33],
            [-0.16, 2.26, 2.71, -0.32, 1.92, 0.56, 34],
            u,
          );
        case 6:
          return cam(
            [-1.61, 2.14, 2.47, 0.15, 2.46, 0.38, 35],
            [-0.43, 2.33, 2.31, 0.28, 2.54, 0.32, 34],
            u,
          );
        case 7:
          return cam(
            [6.43, 2.19, 6, 0, 1.74, -3, 37],
            [-1.41, 6.53, 11, 2, 1.3, -5, 44],
            u,
          );
      }
    };
  },
];
