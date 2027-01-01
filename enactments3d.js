"use strict";
// Physical business between actors. The game still owns every position, hit,
// dialogue and checkpoint. All modifications below are to the freshly posed
// render skeleton, after display() and before the shadow / colour passes.
const enactments3d = (() => {
  let encounter, stage, set, materialsToFree, animate, current;
  const actions = {};
  function act(key, kind, make) {
    actions[key] = { kind, make };
  }
  const smooth = (x) => {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  };
  const approach = (a, range = 5) =>
    smooth((range - dist(p, a)) / (range - 1.6));
  const finish = (duration = 1, delay = 0) =>
    g.completed ? smooth((t - g.completed - delay) / duration) : 0;
  const v = (x, y, z) => new T.Vector3(x, y, z);
  const at = (a, h = 0) => v(a.x, elevation(a.x, a.y) + h + (a.lift || 0), a.y);
  const rig = (a) => avatars.get(a)?.body;
  const body = (a) => avatars.get(a)?.obj;
  const joints = (a) => rig(a)?.joints;
  const find = (id) => g.decor.find((a) => a.id === id);
  function hand(a, side = "R") {
    return joints(a)?.["tool" + side].getWorldPosition(v()) || at(a, 1);
  }
  function reach(a, side, amount) {
    const j = joints(a);
    if (!j) return;
    const arm = j["arm" + side],
      elbow = j["elbow" + side];
    arm.rotation.x += (-1.19 - arm.rotation.x) * amount;
    elbow.rotation.x += (-0.47 - elbow.rotation.x) * amount;
  }
  function bow(a, q) {
    const j = joints(a);
    if (!j) return;
    j.torso.rotation.x += q * 0.59;
    j.head.rotation.x += q * 0.19;
    j.hip.position.y -= 0.16 * q;
    j.kneeL.rotation.x += q * 0.37;
    j.kneeR.rotation.x += q * 0.37;
  }
  function group(parent = set) {
    const r = new T.Group();
    parent.add(r);
    return r;
  }
  function model(id, size = 1, parent = set) {
    return prop(id, 0, 0, size, 0, 0, parent);
  }
  function equipment(role, part, size = 1, parent = set) {
    const m = sculptMaterial();
    materialsToFree.push(m);
    const o = new T.Mesh(rigGeometry(role, [part]), m);
    o.scale.setScalar(size);
    parent.add(o);
    o.castShadow = o.receiveShadow = true;
    return o;
  }
  function plank(color, w = 1, h = 1, l = 1, parent = set) {
    const m = new T.MeshLambertMaterial({ color });
    materialsToFree.push(m);
    const mesh = new T.Mesh(geo.slab, m);
    parent.add(mesh);
    mesh.scale.set(w, h, l);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
  function span(o, a, b) {
    o.position.copy(a).lerp(b, 0.5);
    o.scale.z = Math.max(0.001, a.distanceTo(b));
    o.lookAt(b);
  }
  // The receiver takes an actual item from the giver's hand during dialogue.
  function gift(a, from, to, o, duration = 1) {
    const q = finish(duration),
      k = approach(a);
    reach(a, from, 0.36 + 0.57 * k - 0.78 * q);
    reach(p, to, 0.75 * k + 0.22 * Math.sin(Math.PI * q));
    o.position.copy(hand(a, from)).lerp(hand(p, to), q);
    o.position.y += 0.31 * Math.sin(Math.PI * q);
    o.rotation.set(
      -0.07 + 0.14 * Math.sin(t * 2.1),
      0.45 + 0.76 * q,
      -0.31 + 0.61 * q,
    );
  }

  act("1.3", "rise", ([a]) => {
    const ridge = Array.from({ length: 7 }, (_, i) => {
      const pine = model("pine");
      pine.position.copy(
        at({ x: a.x + i - 3.2, y: a.y - 3.8 + Math.cos(i) * 0.68 }, -0.03),
      );
      pine.rotation.y = i * 2.35;
      return pine;
    });
    return () => {
      ridge.forEach((pine, i) => {
        const q = smooth(((g.effect ? g.progress : 0) - i * 0.058) * 1.78);
        pine.visible = q > 0;
        pine.scale
          .set(0.33 * q, 0.64 * q, 0.33 * q)
          .multiplyScalar(0.94 + 0.27 * Math.cos(i));
        pine.rotation.z = 0.07 * Math.sin(t + i) * q;
      });
    };
  });
  act("2.1", "visit", ([earth]) => {
    const sickle = equipment("kron", "harpe", 0.93);
    return () => {
      joints(p).toolR.visible = false;
      gift(earth, "L", "R", sickle, 1.3);
    };
  });
  act("3.2", "rhythm", () => {
    const dancers = g.decor.filter((a) => a.id === "hero");
    return () =>
      dancers.forEach((a, i) => {
        const j = joints(a);
        if (!j) return;
        const beat = meter() * (i ? -1 : 1),
          impact = Math.sin(
            Math.PI * clamp((t - (a.shieldHit ?? -1)) / 0.4, 0, 1),
          );
        j.hip.position.y += 0.18 * Math.abs(beat) - 0.17 * impact;
        j.hip.rotation.y += beat * 0.24;
        j.torso.rotation.z += 0.13 * beat;
        j.armL.rotation.x -= 0.38 * impact;
        const side = beat > 0 ? "L" : "R";
        j["hip" + side].rotation.x -= 0.57 * Math.abs(beat);
        j["knee" + side].rotation.x += 0.7 * Math.abs(beat);
      });
  });
  act("4.2", "lightning", () => {
    const bolts = [];
    return () => {
      let i = 0;
      for (const s of g.shots) {
        if (!s.friendly) continue;
        const lightning =
          bolts[i] ?? (bolts[i] = equipment("zeus", "bolt", 0.92));
        i++;
        lightning.visible = true;
        lightning.position.copy(at(s, 1.2 + 0.15 * Math.sin(t * 31)));
        lightning.rotation.set(
          0,
          Math.atan2(s.dest.x - s.x, s.dest.y - s.y),
          0,
        );
        lightning.rotateX(1.57);
        lightning.rotateY(t * 14);
      }
      while (i < bolts.length) bolts[i++].visible = false;
    };
  });
  act("5.1", "lots", (actors) => {
    const urn = model("bronzeBowl", 0.42);
    const lots = actors.map((a, i) => ({
      a,
      stone: model(
        i === 0 ? "lotStone" : i === 1 ? "goldBead" : "waterBead",
        1.31,
      ),
    }));
    return () => {
      reach(p, "L", 0.64);
      urn.position.copy(hand(p, "L"));
      urn.position.y -= 0.11;
      urn.rotation.z = 0.05 * Math.sin(t * 2);
      lots.forEach((item, i) => {
        const { a, stone } = item;
        const start = urn.position
          .clone()
          .add(v(0.21 * Math.sin(2.09 * i), 0.33, 0.18 * Math.cos(2.09 * i)));
        if (g.count > i) {
          item.given ??= { time: t, start };
          const q = smooth((t - item.given.time) * 1.48);
          const recipient = i === 1 ? p : a;
          if (i !== 1) reach(recipient, "L", 0.8 * q);
          const end = i === 1 ? hand(p, "R") : hand(a, "L");
          stone.position.copy(item.given.start).lerp(end, q);
          stone.position.y += 0.63 * Math.sin(Math.PI * q) + 0.07;
          stone.rotation.x = q * 6;
        } else stone.position.copy(start);
      });
    };
  });
  act("6.2", "visit", ([fire]) => {
    const coal = model("flame", 0.42);
    return () => {
      const q = finish(0.95),
        k = approach(fire);
      bow(p, k * 0.73 * (1 - q));
      reach(p, "R", k * (1 - q));
      coal.position.copy(at(fire, 1.21)).lerp(hand(p).add(v(0, 0.58, 0)), q);
      coal.position.y += 0.39 * Math.sin(Math.PI * q);
      coal.scale.setScalar(
        0.31 * (1 - 0.69 * q) * (0.91 + 0.14 * Math.sin(t * 15)),
      );
    };
  });
  act("7.2", "lid", () => {
    const pot = find("pot"),
      lid = group(),
      rim = model("lotStone", 1, lid),
      grip = model("goldBead", 1.1, lid);
    rim.scale.set(4.42, 0.72, 4.42);
    grip.position.y = 0.12;
    return () => {
      const q = finish(0.39),
        lift = (1 - q) * (0.56 + 0.34 * Math.abs(meter()));
      const radius = pot.scale || 1;
      lid.position.copy(at(pot, 1.29 * radius + lift));
      lid.scale.setScalar(radius);
      lid.rotation.z = -lift * 0.53;
      lid.position.x -= lift * 0.78;
      lid.rotation.y = 0.44 * meter();
      reach(p, "R", 0.72 * (1 - q));
      bow(p, 0.28 + 0.42 * Math.sin(Math.PI * q));
    };
  });
  act("7.4", "stones", () => {
    const born = new Map();
    return () => {
      for (const a of g.decor) {
        if (a.id !== "wife" && a.id !== "prince") continue;
        const thrower = a.id === "wife" ? g.friends[0] || p : p;
        if (!born.has(a))
          born.set(a, { start: hand(thrower), time: t, stone: model("rock") });
        const { start, time, stone } = born.get(a);
        const arc = smooth((t - time) / 0.48),
          life = smooth((t - time - 0.45) / 0.89);
        stone.position.copy(start).lerp(at(a, 0.11), arc);
        stone.position.y += Math.sin(Math.PI * arc) * 1.25;
        stone.rotation.x = arc * 5;
        stone.visible = life < 1;
        stone.scale.setScalar(0.26 * (1 - life));
        reach(thrower, "R", 0.83 * Math.sin(Math.PI * arc));
        bow(a, 0.94 * (1 - life));
        body(a).scale.multiplyScalar(Math.max(0.001, life));
        avatars.get(a).shade.scale.multiplyScalar(0.2 + 0.8 * life);
      }
    };
  });
  act("8.2", "visit", ([sun]) => {
    const torches = ["R", "L"].map((side) => {
      const wood = equipment("grain", "torch", 0.84);
      const fire = bead(wood, 0xff8a29, [1.32,2.65,1.32], 0,1.44,0);
      fire.material.emissive.setRGB(1.8,.51,.06);
      const core = bead(fire, 0xffcd72, [.76,.84,1.05], 0,-.013,.006);
      core.material.emissive.setRGB(2,1.52,.38);
      fire.castShadow = core.castShadow = false;
      return { side,wood,fire };
    });
    return () => {
      joints(p).toolR.visible = false;
      const k = approach(sun);
      for (const { side, wood, fire } of torches) {
        const phase = t*11 + (side === "R" ? 1.9 : 0);
        fire.scale.y = 2.65 + Math.sin(phase)*.42 + Math.cos(phase*2.7)*.21;
        fire.position.y = 1.39 + fire.scale.y*.103;
        fire.rotation.z = Math.sin(phase * .56) * .18 + (side === "R" ? .43 : -.43);

        const sign = side === "L" ? -1 : 1;
        reach(p, side, 0.38 + 0.22 * k);
        joints(p)["arm" + side].rotation.z += sign * 0.45;
        wood.position.copy(hand(p, side));
        wood.rotation.set(
          0.14 * Math.sin(t * 3.1),
          body(p).rotation.y,
          -sign * (0.55 + 0.08 * Math.cos(t * 4) + 0.1 * k),
        );
      }
      joints(p).head.rotation.x -= 0.32 * k;
    };
  });
  act("8.3", "visit", ([kore]) => {
    const hades = find("dead"),
      seed = equipment("kore", "fruit", 0.77);
    return () => {
      const q = finish(0.85),
        k = approach(kore);
      joints(kore).toolR.visible = false;
      reach(hades, "L", 0.47 + 0.32 * k - 0.61 * q);
      reach(kore, "R", 0.65 * k);
      seed.position.copy(hand(hades, "L")).lerp(hand(kore), q);
      seed.position.y += Math.sin(Math.PI * q) * 0.39;
      joints(kore).elbowR.rotation.x -= finish(0.87, 0.79) * 0.88;
      bow(kore, 0.27 * q);
    };
  });
  act("9.2", "follow", () => {
    const shade = g.friends[0];
    return () => {
      const k = 0.66 + 0.14 * Math.cos(t * 3.15),
        q = finish(1.44);
      reach(shade, "R", k + q * 0.18);
      reach(shade, "L", 0.76 * q);
      joints(shade).head.rotation.x -= 0.32 * q;
      joints(shade).torso.rotation.x += 0.33 * q;
      reach(p, "L", 0.83 * q);
      joints(p).torso.rotation.y += q * 0.91;
    };
  });
  act("10.1", "visit", ([athena]) => {
    const mirror = model("watchShield", 0.61);
    return () => {
      joints(p).toolL.visible = false;
      gift(athena, "L", "L", mirror);
      mirror.position.y -= 0.56;
      mirror.position.z += 0.24;
      mirror.rotation.y = 0.52 * Math.sin(t * 2.2);
      mirror.rotation.z = 0;
      mirror.rotation.x = -0.35 + 0.38 * finish();
      joints(athena).toolL.visible = false;
    };
  });
  act("11.5", "river", (sources) => {
    const flows = sources.map((s, i) => {
      const gate = plank(0x8a5230, 1.69, 0.63, 0.21),
        edge = plank(0xe1ab5a, 1.83, 0.11, 0.23),
        destination = { x: 3, y: 6 },
        points = [s];
      for (let n = 1; n <= 18; n++) {
        const q = n / 18;
        points.push({
          x: s.x + (destination.x - s.x) * q,
          y:
            s.y +
            (destination.y - s.y) * q +
            Math.sin(Math.PI * q) * (i ? 1.5 : -1.7),
        });
      }
      const water = points
        .slice(1)
        .map((b, n) => ({
          from: at(points[n], 0.09),
          to: at(b, 0.09),
          wave: plank(n % 3 ? 0x36b6c8 : 0x87deeb, 0.92, 0.1),
        }));
      return { s, gate, edge, water };
    });
    return () =>
      flows.forEach((f) => {
        if (g.rings.includes(f.s)) f.time ??= t;
        const q = f.time != null ? smooth((t - f.time) / 1.46) : 0;
        f.gate.position.copy(at(f.s, 0.4 + smooth(q * 3) * 0.97));
        f.edge.position.copy(f.gate.position).y += 0.32;
        f.water.forEach(({ from, to, wave }, j) => {
          let amount = clamp(q * 18 - j, 0, 1);
          wave.visible = amount > 0;
          if (!wave.visible) return;
          span(wave, from, to.clone().lerp(from, 1 - amount));
          wave.scale.z += 0.18;
          wave.scale.x = 0.88 + 0.12 * Math.sin(t * 3 - j);
          wave.position.y += 0.032 * Math.sin(t * 5 - j);
        });
      });
  });
  act("12.2", "visit", ([medea]) => {
    const vial = equipment("witch", "vial", 0.87);
    return () => {
      joints(medea).toolR.visible = false;
      gift(medea, "R", "L", vial);
      const tip = finish(0.68, 1.1);
      vial.rotation.z -= 1.25 * tip;
      joints(p).head.rotation.x += 0.42 * tip;
      joints(p).armR.rotation.y -= 0.4 * tip;
    };
  });
  act("13.1", "visit", ([ariadne]) => {
    const ball = equipment("ariadne", "thread", 0.91),
      thread = Array.from({ length: 9 }, () => plank(0xffba44, 0.04, 0.04));
    return () => {
      joints(ariadne).toolR.visible = false;
      gift(ariadne, "R", "L", ball);
      const k = approach(ariadne),
        q = finish(),
        first = hand(ariadne),
        last = hand(p, "L");
      first.y += 0.055;
      last.y += 0.02;
      thread.forEach((piece, i) => {
        piece.visible = k > 0.02;
        if (!piece.visible) return;
        const point = (r) => {
          const f = (r / 9) * k;
          const v = first.clone().lerp(last, f);
          v.y -=
            Math.sin((r / 9) * Math.PI) *
            (0.42 + 0.06 * Math.sin(t * 4) - 0.21 * q) *
            k;
          return v;
        };
        span(piece, point(i), point(i + 1));
      });
    };
  });
  act("14.3", "witness", (witnesses) => {
    return () => {
      for (const witness of witnesses) {
        if (g.actors.includes(witness)) continue;
        const j = joints(witness);
        const q = approach(witness),
          fear = q * (0.8 + 0.16 * Math.cos(3 * t));
        if (witness.id === "old") {
          bow(witness, fear);
          j.armL.rotation.x -= 0.95 * fear;
          j.elbowL.rotation.x -= 0.93 * fear;
          j.head.rotation.y += fear * 0.52;
        } else {
          reach(witness, "R", 0.78 * q);
          reach(witness, "L", 0.78 * q);
          j.elbowL.rotation.y += 0.67 * q;
          j.elbowR.rotation.y -= 0.67 * q;
          bow(witness, q * 0.43);
        }
      }
      const grief = finish(1.36);
      bow(p, grief);
      joints(p).armL.rotation.x -= 1.09 * grief;
      joints(p).elbowL.rotation.x -= 1.38 * grief;
    };
  });
  act("15.2", "judge", ([hera, athena, aphrodite]) => {
    const apple = equipment("love", "apple", 1.04);
    return () => {
      const chosen = finish(1.08);
      const a = approach(hera),
        b = approach(athena),
        c = approach(aphrodite);
      joints(hera).armR.rotation.x -= 0.53 * a;
      joints(hera).head.rotation.x -= 0.18 * a;
      joints(hera).armL.rotation.z -= 0.76 * a;
      joints(athena).torso.rotation.y -= 0.36 * b;
      joints(athena).armL.rotation.x -= 0.52 * b;
      joints(athena).armR.rotation.z += 0.36 * b;
      joints(aphrodite).toolR.visible = false;
      reach(aphrodite, "R", 0.86 * Math.max(c, chosen));
      reach(p, "R", 0.5 + 0.27 * Math.max(a, b, c));
      bow(hera, 0.48 * chosen);
      bow(athena, 0.31 * chosen);
      apple.position.copy(hand(p)).lerp(hand(aphrodite), chosen);
      apple.position.y += 0.75 * Math.sin(Math.PI * chosen) + 0.02;
      apple.rotation.y = t * 0.68;
    };
  });
  act("15.3", "visit", () => {
    const girl = find("ariadne");
    const {deer,target:altar} = g.crossing;
    return () => {
      const q = finish(1.25),
        k = approach(altar);
      reach(p, "L", 0.93 * k);
      reach(girl, "L", 0.88 * k);
      bow(girl, 0.55 * (1 - q));
      const rising = v(0, 2.13 * Math.sin(Math.PI * q), 0);
      const safe = at({ x: p.x + 1.1, y: p.y - 0.25 });
      body(girl).position.lerp(safe, q).add(rising);
      avatars.get(girl).shade.position.lerp(safe, q);
      if (q > 0) {
        const {wild,shade} = avatars.get(deer);
        const arrival = at(altar, .77);
        wild.base.position.lerp(arrival,q);
        wild.base.position.y += .57*Math.sin(q*Math.PI);
        wild.base.rotation.y += (-.64-wild.base.rotation.y)*q;
        wild.base.scale.lerp(v(.67,.67,.67),q);
        shade.position.lerp(arrival,q);
        wild.joint.neck0.rotation.x = .21 + .31*Math.sin(t*3.6);
        wild.joint.head0.rotation.y = .23*Math.cos(t*2.8);
      }
    };
  });
  function bead(parent, color, scale, x, y, z) {
    const material = new T.MeshLambertMaterial({ color });
    materialsToFree.push(material);
    const shape = new T.Mesh(geo.goldBead, material);
    shape.castShadow = true;
    parent.add(shape);
    shape.position.set(x, y, z);
    shape.scale.set(...scale);
    return shape;
  }
  function child() {
    const cradle = group();
    bead(cradle, 0xffe7b2, [3.3, 1.56, 1.49], 0, 0, 0);
    for (let n = 0; n < 2; n++)
      bead(
        cradle,
        0x317b81,
        [0.46, 1.58, 1.58],
        -0.16 + 0.19 * n,
        0,
        0,
      ).rotation.z = 0.34;
    bead(cradle, 0x713126, [1.51, 1.48, 1.47], 0.27, 0.09, 0);
    bead(cradle, 0xffb885, [1.31, 1.26, 1.23], 0.27, 0.08, 0.055);
    for (let n = 0; n < 2; n++)
      bead(cradle, 0x3c2026, [0.13, 0.11, 0.13], 0.225 + 0.096 * n, 0.1, 0.165);
    return cradle;
  }
  act("16.1", "visit", ([mother]) => {
    const infant = child();
    const helmet = equipment("troyan", "guard", 0.81);
    const bare = rigGeometry("troyan", ["warrior", "lockscurly", "trim"]);
    let original;
    return () => {
      const j = joints(p),
        m = joints(mother),
        q = finish(0.93),
        lift = finish(1.15, 0.94),
        returning = finish(1.32, 4.4),
        receive = lift - returning;
      const fear = approach(mother) * (1 - q);
      original ??= j.head.geometry;
      const bareheaded = q > 0.22;
      j.head.geometry = bareheaded ? bare : original;
      j.toolR.visible = !g.completed;
      j.toolL.visible = !g.completed;
      helmet.visible = bareheaded;
      j.head.getWorldScale(helmet.scale);
      const low = at(p, 0.08).add(v(0.83, 0, 0.61));
      helmet.position
        .copy(j.head.getWorldPosition(v()))
        .lerp(low, smooth((q - 0.22) / 0.78));
      helmet.position.y += Math.sin(Math.PI * smooth((q - 0.22) / 0.78)) * 0.5;
      helmet.rotation.y = body(p).rotation.y + 0.52 * q;
      helmet.rotation.z = 0.43 * q;
      j.armR.rotation.x -= Math.sin(Math.PI * q) * 1.51;
      j.elbowR.rotation.x -= Math.sin(Math.PI * q) * 0.86;
      bow(p, 0.45 * receive + 0.36 * Math.sin(Math.PI * q));
      m.torso.rotation.y -= 0.42 * fear;
      m.head.rotation.x += 0.29 + 0.14 * fear;
      for (const side of ["L", "R"]) {
        reach(mother, side, 0.58 + 0.32 * receive);
        m["elbow" + side].rotation.x -= 0.55;
        reach(p, side, receive * 0.86);
      }
      const centre = (a) => hand(a).lerp(hand(a, "L"), 0.5);
      infant.position.copy(centre(mother)).lerp(centre(p), receive);
      infant.position.y +=
        0.09 +
        0.13 * receive +
        0.24 * Math.sin(Math.PI * receive) +
        0.03 * Math.sin(t * 4);
      infant.rotation.z = 0.32 + 0.14 * fear + 0.046 * Math.cos(t * 3);
      infant.rotation.y =
        body(mother).rotation.y * (1 - receive) + body(p).rotation.y * receive;
    };
  });
  act("16.4", "stealth", ([achilles]) => {
    const treasure = model("chest", 0.48);
    return () => {
      const q = finish(1.22),
        comfort = finish(1.26, 2.33),
        kneel = q - 0.53 * comfort;
      const j = joints(p),
        k = joints(achilles);
      j.toolR.visible = !g.completed;
      k.toolR.visible = k.toolL.visible = !g.completed;
      treasure.visible = !!g.completed;
      treasure.position.copy(at(p, 0.15)).add(v(0.84, 0, 0.62));
      treasure.rotation.y = -0.54;
      bow(p, kneel);
      j.hip.position.y -= 0.58 * kneel;
      j.hipL.rotation.x -= 0.84 * kneel;
      j.kneeL.rotation.x += 1.11 * kneel;
      j.kneeR.rotation.x += 1.19 * kneel;
      reach(p, "R", q);
      reach(p, "L", q);
      reach(achilles, "L", 0.48 * q);
      reach(achilles, "R", 0.73 * comfort);
      bow(achilles, 0.46 * q + 0.2 * comfort);
      const a = j.head.getWorldPosition(v()),
        b = hand(achilles, "L");
      const toward = b.sub(a);
      toward.y = 0;
      body(p).position.addScaledVector(toward, q * 0.87);
      avatars.get(p).shade.position.addScaledVector(toward, q * 0.87);
    };
  });
  act("17.1", "visit", ([horse]) => {
    const ladder = group();
    for (let side of [-1, 1])
      plank(0x734227, 0.13, 2.96, 0.15, ladder).position.set(
        side * 0.49,
        1.47,
        0,
      );
    for (let i = 0; i < 7; i++)
      plank(0xd59955, 1.13, 0.095, 0.16, ladder).position.y = 0.18 + 0.417 * i;
    return () => {
      const q = finish(1.87),
        k = approach(horse, 6);
      ladder.position.copy(at(horse, 0.04)).add(v(-0.61, 0, 1.71));
      ladder.rotation.x = -0.94 + 0.73 * k;
      const rung = ladder.position.clone().add(v(0, 2.36 * q, 0.21 - 0.67 * q));
      const pull = smooth(q * 3);
      body(p).position.lerp(rung, pull);
      const facing = body(p).rotation.y;
      body(p).rotation.y +=
        Math.atan2(Math.sin(Math.PI - facing), Math.cos(Math.PI - facing)) *
        pull;
      avatars.get(p).shade.scale.multiplyScalar(1 - q);
      const j = joints(p);
      const swing = 0.54 * Math.sin(q * 24);
      for (const s of [-1, 1]) {
        const side = s < 0 ? "L" : "R";
        j["arm" + side].rotation.x -= pull * (1.58 + s * swing);
        j["hip" + side].rotation.x -= pull * (0.57 - s * swing);
        j["knee" + side].rotation.x += pull * (0.56 - s * swing);
      }
    };
  });
  act("17.3", "stealth", ([lock]) => {
    const bar = plank(0x80421b, 3.46, 0.25, 0.28);
    const brackets = [-1, 1].map((sign) => {
      const hook = plank(0xe2a255, 0.23, 0.64, 0.43);
      hook.position.copy(at(lock, 1.08)).add(v(sign * 1.31, 0, 0.71));
      return hook;
    });
    return () => {
      const q = finish(0.91);
      bar.position
        .copy(at(lock, 1.16))
        .add(
          v(0.45 * q, 0.76 * Math.sin(Math.PI * q) - 0.93 * q, 0.7 + 0.74 * q),
        );
      bar.rotation.z = 0.46 * Math.sin(Math.PI * q);
      for (const h of brackets) h.rotation.x = -0.47 * q;
      reach(p, "R", approach(lock) * (1 - 0.85 * q));
      bow(p, 0.47 * q);
    };
  });
  act("17.4", "council", ([orestes, fury, apollo, urn]) => {
    const ballot = model("lotStone", 1.56);
    return () => {
      const q = finish(1.04);
      ballot.visible = g.count >= 3 || !!g.completed;
      reach(p, "L", ballot.visible ? 0.71 : 0);
      ballot.position.copy(hand(p, "L")).lerp(at(urn, 1.51), q);
      ballot.position.y += 0.86 * Math.sin(Math.PI * q);
      ballot.rotation.z = q * 4;
      bow(orestes, 0.73 * (1 - q));
      joints(fury).armL.rotation.x -= 0.94 * (1 - q);
      reach(apollo, "L", apollo.heard ? 0.49 : 0);
    };
  });
  act("18.3", "nobody", ([giant]) => {
    const cup = model("bronzeBowl", 0.43);
    return () => {
      const k = approach(giant),
        sip = 0.5 + 0.5 * Math.sin(t * 2.74),
        q = finish(1.8);
      const transfer = smooth((k - 0.29) * 1.44);
      const j = joints(giant);
      reach(p, "R", 0.68 - 0.33 * transfer);
      reach(giant, "L", 0.74 * transfer);
      j.elbowL.rotation.x -= 0.79 * transfer * sip * (1 - q);
      bow(giant, 0.28 * k + 0.87 * q);
      j.head.rotation.x -= 0.26 * transfer * sip;
      j.torso.rotation.z += q * 0.72;
      const target = hand(giant, "L");
      target.y += sip * 0.12;
      cup.position
        .copy(hand(p))
        .lerp(target, transfer)
        .lerp(at(giant, 0.07).add(v(1.23, 0, 0.45)), q);
      cup.position.y += 0.15 * Math.sin(Math.PI * transfer) - 0.08;
      cup.rotation.z = -0.37 * transfer * sip + 1.35 * q;
    };
  });
  act("19.4", "wax", ([a, b]) => {
    const helpers = [a, b].map((a) => ({
      a,
      wax: [model("goldBead", 0.73), model("goldBead", 0.73)],
    }));
    return () => {
      for (const { a, wax } of helpers) {
        const q = a.response ? smooth((t - a.response.at) * 1.43) : 0;
        const j = joints(a);
        for (let i = 0; i < 2; i++) {
          const side = i ? "R" : "L",
            raise = Math.sin(Math.PI * q);
          j["arm" + side].rotation.x -= 1.26 * raise;
          j["elbow" + side].rotation.x -= 1.29 * raise;
          j["arm" + side].rotation.z += (i ? 0.43 : -0.43) * raise;
          wax[i].visible = !!a.response;
          const ear = j.head.localToWorld(v((i ? 1 : -1) * 0.39, 0.31, 0.04));
          wax[i].position.copy(hand(a, side)).lerp(ear, q);
        }
      }
    };
  });
  function embrace(a) {
    return () => {
      const q = finish(1.53);
      const k = approach(a);
      const diff = at(a).sub(at(p));
      diff.y = 0;
      const space = diff.length() - 0.77;
      const advance = diff.normalize().multiplyScalar(space * q * 0.5);
      for (const actor of [a, p]) {
        const j = joints(actor);
        const sign = actor === p ? 1 : -1;
        body(actor).position.addScaledVector(advance, sign);
        avatars.get(actor).shade.position.addScaledVector(advance, sign);
        const theta = Math.atan2((a.x - p.x) * sign, (a.y - p.y) * sign);
        const turn = theta - body(actor).rotation.y;
        body(actor).rotation.y +=
          Math.atan2(Math.sin(turn), Math.cos(turn)) * (0.52 * k + 0.48 * q);
        if (g.completed) j.toolR.visible = false;
        for (const side of ["R", "L"]) {
          reach(actor, side, 0.31 * k + 0.68 * q);
          j["elbow" + side].rotation.y += (side === "R" ? -0.55 : 0.55) * q;
        }
        j.head.rotation.z += 0.32 * q * sign;
        j.head.rotation.y += 0.24 * q;
        j.torso.rotation.x += 0.13 * q;
      }
    };
  }
  act("20.2", "visit", ([son]) => embrace(son));
  act("20.5", "orchard", (actors) => embrace(actors[4]));

  function draw() {
    if (g !== encounter || stage !== land) {
      set?.removeFromParent();
      materialsToFree?.forEach((m) => m.dispose());
      materialsToFree = [];
      encounter = g;
      stage = land;
      current = index + 1 + "." + (beatNo + 1);
      const action = actions[current];
      set = undefined;
      animate = undefined;
      if (action?.kind === g.kind) {
        set = group(land);
        set.name = "enactment-" + current;
        animate = action.make([...g.actors]);
      }
    }
    animate?.();
  }
  // A plate and the animation share a clock. Keep its text, speech, controls
  // and album unlock live from frame one. Only fade the newly created art.
  const overlap = {
    2.1: 1.24,
    5.1: 0.78,
    6.2: 0.92,
    7.2: 0.43,
    8.3: 1.44,
    9.2: 1.32,
    10.1: 1.02,
    11.5: 1.27,
    12.2: 1.49,
    13.1: 1,
    14.3: 1.23,
    15.2: 1.14,
    15.3: 1.3,
    16.1: 2.19,
    16.4: 2.21,
    17.1: 1.75,
    17.3: 0.89,
    17.4: 0.97,
    18.3: 1.48,
    20.2: 1.49,
    20.5: 1.48,
  };
  function plate() {
    const length = overlap[current];
    if (!length || encounter !== g || !g.completed) return;
    const image = $("plateLayer").firstElementChild;
    if (!image) return;
    const q = smooth((t - g.completed - length) / 0.48);
    if (q === 1 || $("film").classList.contains("artOnly") || $("plateNote")) {
      if (image.style.opacity) image.style.opacity = "";
      return;
    }
    image.style.animation = "none";
    image.style.opacity = String(q);
    const a = g.actors.find((a) => dist(p, a) < 3.2) || p;
    cameraCenter((p.x + a.x) * 0.5, (p.y + a.y) * 0.5 + 1.65);
    worldLife();
    renderWorld();
    c.clearRect(0, 0, W, H);
  }
  return { draw, plate, keys: Object.keys(actions) };
})();
