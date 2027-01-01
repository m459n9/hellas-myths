"use strict";
// Field performances. The story, combat timers and actor coordinates are read-only here.
const fieldMotion = (() => {
  const { sin, cos, abs, exp, min, max, hypot, sqrt, acos, atan2, PI } = Math;
  const tau = PI * 2;
  const mix = (a, b, f) => a + (b - a) * f;
  const ease = (x) => (x = clamp(x, 0, 1), x * x * (3 - 2 * x));
  const pulse = (t, a, b, c, d) => ease((t - a) / (b - a)) * ease((d - t) / (d - c));
  // Stride, clearance, stance width, forward lean, arm swing, breath, manner.
  // Stride is measured in model units per *pair* of steps.
  const parts = {};
  function cast(roles, stride, lift, width, lean, arm, breath, manner) {
    for (const role of roles.split(" "))
      parts[role] = { stride, lift, width, lean, arm, breath, manner };
  }
  cast("hero prince captain telemachus meleager youngSailor", 4.25, .35, .265, .07, .98, 2.39, "watch");
  cast("lion giant smith briareus cottus gyes", 4.8, .34, .39, .16, .84, 2.04, "heft");
  cast("fast runner", 4.91, .49, .32, .22, 1.29, 3.26, "challenge");
  cast("troyan ares amazonGuard deiphobus diomedesThrace bone", 3.87, .29, .365, .12, .64, 2.56, "guard");
  cast("athena hippolyta amazon amazonBlade wing", 4.32, .32, .29, .025, .83, 2.09, "guard");
  cast("zeus kron seaGod dead queen aegeus sisKing", 4.5, .26, .31, -.075, .82, 1.69, "rule");
  cast("messenger icarus", 4.88, .48, .207, .14, 1.22, 3.07, "scout");
  cast("atalanta hunt paris", 4.62, .445, .215, .13, 1.16, 2.89, "scout");
  cast("sailor rower iolas deucalion", 4.01, .32, .304, .095, 1.03, 2.52, "horizon");
  cast("old tiresias laertes herdsman beggar oedipus polyidus", 3.16, .21, .255, .21, .56, 1.88, "ponder");
  cast("singer sun", 3.94, .31, .24, -.025, .92, 2.74, "lyre");
  cast("ariadne wife grain eurycleia kore love", 3.72, .21, .21, .018, .72, 2.48, "cradle");
  cast("witch aeaeanCirce pythia gaia nyx initiate hestia", 3.66, .24, .22, -.041, .78, 1.93, "invoke");
  cast("mother ghost andromache antigone iphigenia creusa pyrrha", 3.36, .22, .217, .097, .66, 2.18, "heart");
  cast("bull", 4.86, .39, .43, .23, 1.14, 3.19, "heft");

  // Blender stores each sandal together with the shin. Articulate the complete
  // connected pieces below the ankle without slicing triangles or modifying
  // the shared mesh used by the film sets. Keep one index pair per costume.
  const shoes = new WeakMap();
  const ankle = .678, thigh = .666, sole = .8 - ankle;
  function separate(geometry) {
    if (shoes.has(geometry)) return shoes.get(geometry);
    const vertices = geometry.attributes.position;
    const index = geometry.index.array;
    const group = new Int32Array(vertices.count).map((_, i) => i);
    function find(i) {
      while (group[i] !== i) i = group[i] = group[group[i]];
      return i;
    }
    for (let i = 0; i < index.length; i += 3)
      group[find(index[i])] = group[find(index[i + 1])] = find(index[i + 2]);
    const low = new Set(), below = [], above = [];
    for (let i = 0; i < vertices.count; i++)
      if (vertices.getY(i) < -.705) low.add(find(i));
    for (let i = 0; i < index.length; i += 3)
      (low.has(find(index[i])) ? below : above).push(index[i], index[i + 1], index[i + 2]);
    const pair = [above, below].map((indices) => {
      const result = new T.BufferGeometry();
      for (const [name, attr] of Object.entries(geometry.attributes))
        result.setAttribute(name, attr);
      result.setIndex(indices);
      return result;
    });
    shoes.set(geometry, pair);
    return pair;
  }
  function leg(J, s) {
    const side = s === 1 ? "R" : "L";
    const upper = J["hip" + side], lower = J["knee" + side];
    const [shin, shoe] = separate(lower.geometry);
    lower.geometry = shin;
    const joint = new T.Group(), foot = new T.Mesh(shoe, lower.material);
    joint.position.y = -ankle;
    foot.position.y = ankle;
    foot.castShadow = lower.castShadow;
    joint.add(foot);
    lower.add(joint);
    return { upper, lower, joint, s, scale: upper.scale.clone(),
      target: new T.Vector3(), origin: new T.Vector3() };
  }
  function start(a, r) {
    const long = r.spec.nodes[1][5][0] === "long";
    const style = parts[r.role] || (long ? parts.ariadne : parts.hero);
    return {
      style, long, legs: [leg(r.joints, -1), leg(r.joints, 1)],
      inverse: r.base.quaternion.clone(), turn: 0, dashDir: 1, settle: 0, roll: 0, dash: 0,
      nearby: false, greeted: -100, look: 0, notice: 0, last: -100,
      tempo: 1 + .046 * sin(r.seed * 17), lead: sin(r.seed * 53) < 0 ? -1 : 1,
      breath: style.breath * (1 + .055 * sin(r.seed * 3)),
      // These weapons use individual strike tracks rather than the stage sweep.
      weapon: ["club", "blade", "bolt", "spear", "harpe", "trident", "axe", "bow"].includes(r.spec.item)
        && !(r.role === "sailor" && g?.kind !== "bow" && !a.showRole)
        && !(r.role === "paris" && g?.kind === "judge" && !a.showRole),
    };
  }
  function update(a, r, travel, dt, size) {
    const land = a.pilgrim != null, gallery = (state === "gallery" || state === "arena") && a.showRole;
    if (!(land || gallery || (active() && !a.showRole)) ||
        a.fallen != null || a.bound || a.shieldHit != null || a.float ||
        ["sky", "ghost", "nyx"].includes(r.role) ||
        (!land && !gallery && (g.vault || g.grab || g.lab?.embrace ||
          (g.lab && r.role === "iolas") || g.kind === "flight"))) {
      if (r.motion) {
        for (const { joint, upper, scale } of r.motion.legs) {
          joint.quaternion.identity();
          upper.scale.copy(scale);
        }
        r.mat.userData.drape.value.set(0, 0, 0);
        r.motion.last = -100;
      }
      return null;
    }
    const m = r.motion ??= start(a, r);
    const gap = t - m.last > .15 || travel > 1.5;
    m.last = t;
    m.gallery = gallery;
    m.foe = !land && !gallery && g.foes.includes(a);
    const speed = gap ? 0 : travel / dt;
    const running = !!a.previewRun || (speed > .07 && !gallery);
    const pace = a.pilgrim ? +!a.sprint : 1 - ease((speed - 2.9) / 2.85);
    if (running) {
      r.pace = mix(r.pace ?? pace, pace, 1 - exp(-dt * 9));
      m.settle = 0;
    } else if (m.running) m.settle = 1;
    else m.settle *= exp(-dt * 11);
    r.pace ??= 0;
    m.running = running;
    r.walk = mix(gap ? 0 : r.walk, running ? min(1, speed / 1.9) : 0, 1 - exp(-dt * 19));
    if (a.roll > m.roll) {
      m.dashDir = -m.lead;
      m.lead *= -1;
    }
    m.roll = a.roll || 0;
    m.dash = mix(m.dash, m.roll ? 1 : 0, 1 - exp(-dt * (m.roll ? 34 : 16)));
    // Distance advancing the cycle is local to the scaled rig. A supernatural
    // rush has an airborne phase, never a 24 m/s treadmill under the actor.
    const scale = size * r.spec.size;
    m.stride = m.style.stride * m.tempo * (1 - .27 * r.pace) * (m.long ? .76 : 1);
    if (running && !gap)
      r.gait += tau * min(travel / scale, dt * 2.8 * m.stride) / m.stride;
    m.reset = gap;
    m.near = !gallery && !m.foe && a !== p &&
      (land ? a.greet : dist(p, a) < (m.near ? 5.9 : 4.85));
    if (m.near && !m.nearby && t - m.greeted > 5.5)
      m.greeted = t + .04 + .19 * abs(sin(r.seed));
    m.nearby = m.near;
    m.notice = mix(m.notice, m.near ? 1 : 0, 1 - exp(-dt * 6));
    return m;
  }

  // Place the ankle in root space. Stance moves linearly against ground
  // travel. The returning leg matches its velocity at both ends of the arc.
  function feet(a, r, m) {
    const { base, joints: J, walk, pace } = r;
    const hip = J.hip, yaw = base.rotation.y, scale = base.scale.x;
    const cy = cos(yaw), sy = sin(yaw), distance = m.stride / tau;
    const contact = (m.long ? .68 : .82) + .38 * pace;
    const flight = max(m.dash > .01 ? m.dash : 0, a.charge > 0 ? .85 : 0);
    const cloth = r.mat.userData.drape.value.set(0, 0, 0);
    const width = m.long ? min(.23, m.style.width) : m.style.width;
    hip.position.x += .046 * cos(r.gait) * walk;
    hip.position.y -= (.047 + .049 * cos(2 * r.gait)) * walk;
    hip.position.y += .112 * flight;
    if (m.long) {
      hip.position.y = clamp(hip.position.y, 1.41, 1.45);
      hip.rotation.z *= .45;
    }
    for (const f of m.legs) {
      const { s, origin, target } = f;
      // The original hidden thighs under a robe are flattened in depth.
      // Remove that stretch from the joint chain while solving the ankle.
      f.upper.scale.setScalar(1);
      const phase = ((r.gait + (s < 0 ? 0 : PI)) % tau) - PI;
      const u = (abs(phase) - contact) / (2 * (PI - contact));
      const lift = u > 0 ? sin(PI * u) ** 2 : 0;
      const z = distance * (Math.sign(phase) * tau * ease(u) - phase);
      target.set(
        s * mix(width, .19, walk),
        sole + lift * walk * (m.long ? .081 : m.style.lift) * (1 - .43 * pace) +
          flight * (m.long ? .041 : .19),
        mix(-s * (m.long ? .063 : .132), z, walk),
      );
      const wx = a.x + (target.x * cy + target.z * sy) * scale;
      const wz = a.y + (target.z * cy - target.x * sy) * scale;
      // Hold the foot in world coordinates during contact, including turns.
      const plant = !m.gallery && !m.reset && !flight && u <= 0 && walk > .85 && m.running;
      if (plant && f.planted) {
        const dx = f.x - a.x, dz = f.z - a.y;
        const x = (dx * cy - dz * sy) / scale, z = (dz * cy + dx * sy) / scale;
        if (x * s > .1 && abs(x) < .43 && abs(z) < (m.long ? .42 : .84)) {
          target.x = x;
          target.z = z;
        } else f.planted = false;
      }
      if (!plant || !f.planted) {
        f.x = wx;
        f.z = wz;
      }
      f.planted = plant;
      if (!m.gallery && !a.showRole && !g.flat)
        target.y += (elevation(f.x, f.z) - base.position.y + (a.lift || 0)) / base.scale.y;
      f.pitch = (m.long ? .13 : .46) * lift * walk * (1 - .5 * pace);
      origin.copy(f.upper.position).applyQuaternion(hip.quaternion);
      const dx = target.x - hip.position.x - origin.x, dz = target.z - origin.z;
      const reach = sqrt(max(0, (thigh + ankle - .002) ** 2 - dx * dx - dz * dz));
      hip.position.y = min(hip.position.y, target.y + reach - origin.y);
    }
    // Two-link inverse kinematics, bent forward at the knee. Both legs
    // share the lowest feasible pelvis height. Keep the soles level in stance.
    m.inverse.copy(hip.quaternion).invert();
    for (const { upper, lower, joint, target, pitch } of m.legs) {
      target.sub(hip.position).applyQuaternion(m.inverse).sub(upper.position);
      const d = target.length();
      const bend = acos(clamp((d * d - thigh * thigh - ankle * ankle) / (2 * thigh * ankle), -1, 1));
      const offset = atan2(ankle * sin(bend), thigh + ankle * cos(bend));
      upper.rotation.set(-atan2(target.z, hypot(target.x, target.y)) - offset, 0,
        atan2(target.x, -target.y), "ZXY");
      // Bring the front fold over the most advanced knee, allowing the back
      // and front edges of an ankle-length garment to follow either sandal.
      cloth.x = max(cloth.x, -thigh * sin(upper.rotation.x));
      cloth.y = max(cloth.y, target.z + .03);
      cloth.z = max(cloth.z, -target.z + .01);
      lower.rotation.set(bend, 0, 0);
      joint.quaternion.copy(hip.quaternion).multiply(upper.quaternion).multiply(lower.quaternion).invert();
      joint.rotateX(pitch);
    }
  }

  // A glance leads the shoulders, then the hands answer. A visitor gets one
  // acknowledgement on approach. Afterwards the actor returns to their task.
  function idle(a, r, m, rest, dt) {
    const J = r.joints, { style, notice } = m;
    const time = (t + r.seed) * m.tempo;
    const age = (t - m.greeted) * m.tempo;
    const beat = pulse(age, .13, .53, 1.02, 1.86) * notice;
    const nod = pulse(age, 0, .32, .38, .76) * notice;
    const period = 6.27 + 1.07 * cos(r.seed);
    const phase = time % period;
    const task = pulse(phase, .2, 1.07, 2.28, 3.34) * (1 - notice);
    const glance = pulse(phase, 0, .4, 1.99, 2.76) * (1 - notice);
    const side = Math.floor(time / period) % 2 ? -1 : 1;
    const sway = sin(time * 1.11 + .29 * sin(time * .81));
    const weight = rest * (1 - .68 * notice);
    let look = side * glance * .43;
    if (notice > .01 && !a.showRole) {
      const yaw = atan2(p.x - a.x, p.y - a.y) - r.base.rotation.y;
      look += notice * clamp(atan2(sin(yaw), cos(yaw)), -.69, .69);
    }
    m.look = mix(m.look, look, 1 - exp(-dt * 11));
    J.hip.position.x += weight * .056 * sway;
    J.hip.rotation.z += weight * .033 * sway;
    J.torso.rotation.y += rest * (.32 * m.look + .064 * sway);
    J.torso.rotation.x += rest * (style.lean * .46 + .084 * nod);
    J.torso.rotation.z -= weight * .075 * sway;
    J.head.rotation.y += rest * (.88 * m.look - .055 * sway);
    J.head.rotation.x += rest * (.24 * nod - .3 * style.lean - .064 * beat);
    const hand = J.armL.rotation, elbow = J.elbowL.rotation;
    const right = J.armR.rotation, fore = J.elbowR.rotation;
    const act = rest * task, reply = rest * beat;
    const hold = rest * (.74 + .26 * cos(time * 1.34));
    switch (style.manner) {
      case "guard": // Present the shield and check the spear grip.
        hand.x -= .37 * hold + .28 * reply;
        hand.y += .25 * hold;
        fore.x -= .27 * act;
        right.x -= .33 * reply;
        J.torso.rotation.y -= .18 * hold;
        J.head.rotation.y += .18 * hold;
        J.head.rotation.x += .17 * act;
        break;
      case "challenge":
        hand.x -= .57 * hold;
        hand.y += .26 * hold;
        right.z += .33 * hold + .27 * act;
        fore.x -= .42 * hold;
        J.torso.rotation.y -= .24 * hold;
        J.head.rotation.y += .24 * hold;
        J.toolR.rotation.x += .66 * hold + .37 * reply;
        break;
      case "heft": // Raise the club outside the shoulder.
        right.z += .27 * hold;
        right.x += .19 * hold;
        fore.x -= 1.05 * hold + .37 * act;
        J.toolR.rotation.x -= .56 * hold;
        hand.z -= .14 * hold;
        hand.x -= .68 * reply;
        elbow.x -= .57 * reply + .32 * act;
        break;
      case "rule":
        hand.x -= .33 * hold + .93 * reply + .51 * act;
        hand.z -= .18 * hold + .39 * reply + .32 * act;
        elbow.x -= .12 * hold + .22 * act;
        right.z += .16 * hold;
        J.head.rotation.x -= .075 * hold;
        break;
      case "horizon":
      case "scout": { // Shade the eyes with the free hand, then point.
        const shade = style.manner === "horizon" ? act : act * .72;
        hand.x -= 1.24 * shade + 1.21 * reply;
        hand.y += .79 * shade;
        elbow.x -= 1.81 * shade + .29 * reply;
        hand.z -= .27 * reply;
        J.head.rotation.x -= .12 * shade;
        J.torso.rotation.x += .14 * shade;
        break;
      }
      case "ponder":
        hand.x -= .64 * act + .39 * reply;
        hand.y += .21 * act;
        elbow.x -= 1.32 * act + .34 * reply;
        J.head.rotation.x += .24 * act + .12 * reply;
        J.torso.rotation.x += .087 * act;
        break;
      case "lyre":
      case "cradle": {
        const play = style.manner === "lyre";
        const pluck = play ? .14 * sin(time * 9.1) * act : 0;
        right.y -= .35 * hold;
        fore.x -= play ? .43 * hold : .18 * act;
        hand.x += pluck - .28 * act;
        hand.y += .34 * hold;
        elbow.x += pluck - .37 * act;
        J.head.rotation.x += .39 * act;
        J.head.rotation.y += .26 * act;
        hand.z -= .32 * reply;
        break;
      }
      case "invoke":
        hand.x -= .68 * act + 1.32 * reply;
        hand.z -= .44 * act + .52 * reply;
        elbow.x -= .65 * act + .42 * reply;
        J.head.rotation.x -= .21 * act;
        right.x -= .29 * act;
        break;
      case "heart":
        hand.y += .47 * hold;
        elbow.x -= 1.21 * hold;
        hand.x -= .39 * hold;
        J.head.rotation.x += .23 * act;
        J.head.rotation.z -= .14 * hold;
        right.x -= .79 * reply;
        right.z += .44 * reply;
        break;
      default:
        hand.x -= .83 * reply + .27 * act;
        hand.z -= .47 * reply;
        elbow.x -= .87 * reply + .51 * act;
        if (!r.spec.shield) hand.y += .38 * act;
    }
  }
  function strike(a, r, m, q) {
    const J = r.joints, weapon = r.spec.item;
    const bow = weapon === "bow", bolt = weapon === "bolt";
    const heavy = weapon === "club" || weapon === "axe";
    const thrust = weapon === "spear" || weapon === "trident";
    const combo = m.gallery ? Math.floor(t / 1.22) % 3 : a.combo;
    const overhead = heavy || bolt || combo === 2;
    const reverse = combo === 1 && !heavy;
    const release = overhead ? .52 : .4;
    const lift = pulse(q, 0, .2, release - .17, release + .06);
    const cut = pulse(q, release - .23, release, release + .09, 1);
    const follow = pulse(q, release, release + .17, release + .24, 1);
    const weight = pulse(q, 0, .18, release + .17, 1);
    const hand = J.armR.rotation, elbow = J.elbowR.rotation, tool = J.toolR.rotation;
    const shoulder = J.armL.rotation, fore = J.elbowL.rotation;
    if (bow) {
      const draw = pulse(q, 0, .27, .36, .6);
      hand.x = mix(hand.x, -1.48, weight);
      hand.y -= .46 * weight;
      elbow.x = mix(elbow.x, -.16, weight);
      shoulder.x -= 1.21 * weight;
      shoulder.z -= .26 * draw;
      shoulder.y += 1.09 * weight;
      fore.x = mix(fore.x, -1.57 - .54 * draw, weight);
      J.torso.rotation.y -= .35 * weight;
      J.head.rotation.y += .36 * weight;
      // Keep the bow upright at full draw.
      tool.z = mix(tool.z, -.06, weight);
      return;
    }
    const twist = thrust ? .28 * lift - .42 * cut :
      overhead ? .34 * lift - .46 * cut - .19 * follow :
      (reverse ? -.76 : 1) * (.48 * lift - .56 * cut - .34 * follow);
    J.torso.rotation.y += twist;
    J.head.rotation.y -= .67 * twist;
    J.torso.rotation.x += (overhead ? .39 : .19) * cut - .12 * lift;
    J.head.rotation.x -= .15 * cut;
    J.hip.position.y -= (m.long ? .041 : .102) * cut;
    hand.x = mix(hand.x, overhead ? -1.13 : -.83, weight) -
      (overhead ? .84 : .17) * lift - .49 * cut + .46 * follow;
    hand.z += (thrust ? .13 : .42) * lift + .19 * cut;
    hand.y += thrust ? -.24 * cut : twist * .51;
    elbow.x = mix(elbow.x, -.9, weight) - .35 * lift + .71 * cut;
    tool.x = mix(tool.x, thrust ? 1.43 : .51, weight) +
      (thrust ? .04 : overhead ? 1.12 : .88) * cut -
      (thrust ? .24 : overhead ? 1.13 : .19) * lift;
    tool.z -= .23 * lift;
    tool.y += twist * .37;
    shoulder.x -= .47 * lift - .18 * cut;
    shoulder.z -= .18 * cut;
  }
  function perform(a, r, m, dt, q, rest, wind, stagger) {
    const { joints: J, walk, pace, gait, spec } = r;
    const { style, dash } = m;
    const turn = m.reset ? 0 : r.base.rotation.y - m.yaw;
    m.yaw = r.base.rotation.y;
    m.turn = mix(m.turn, clamp(atan2(sin(turn), cos(turn)) / dt * .078, -1, 1), 1 - exp(-dt * 13));
    const lean = (style.lean - .042) * walk + .44 * dash - .2 * m.settle;
    J.torso.rotation.x += lean;
    J.torso.rotation.z -= .19 * m.turn + .19 * dash * m.dashDir;
    J.head.rotation.x -= lean * .61;
    J.head.rotation.y += .21 * m.turn;
    if (J.cape) {
      J.cape.rotation.y -= .41 * m.turn + .16 * walk * sin(gait - .42);
      J.cape.rotation.x += .46 * dash + .074 * walk * cos(gait * 2 - .8);
    }
    for (const s of [-1, 1]) {
      const side = s === 1 ? "R" : "L";
      const arm = J["arm" + side].rotation, elbow = J["elbow" + side].rotation;
      const held = s === 1 ? spec.item !== "-" : spec.shield;
      const gain = held ? style.arm * .51 : style.arm;
      arm.x += walk * s * (gain - 1) * (.48 - .16 * pace) * sin(gait);
      arm.x += .48 * dash + .19 * m.settle;
      arm.z += s * (.28 * dash + .15 * abs(m.turn));
      elbow.x -= walk * (held ? .32 : .16) + .36 * dash;
      if (held && s === 1 && spec.item === "club") elbow.x -= .47 * walk;
    }
    idle(a, r, m, rest * (1 - dash) * (1 - stagger) * (1 - wind), dt);
    if (m.weapon && q < 1) strike(a, r, m, q);
    if (m.foe && spec.item === "spear") {
      const attack = max(wind, a.charge > 0 ? 1 : 0);
      // Lower Hector's spear along the line he is about to charge.
      J.toolR.rotation.x = mix(J.toolR.rotation.x, 1.45 - J.torso.rotation.x, attack);
      J.armR.rotation.x -= a.charge > 0 ? .79 : 0;
      J.elbowR.rotation.x += .62 * attack;
    }
    J.torso.rotation.z += stagger * .24 * m.lead;
    J.head.rotation.z += stagger * .19 * m.lead;
    J.armL.rotation.z -= stagger * .34;
    const blink = (t + r.seed) * m.tempo % 7.43;
    J.eyes.scale.y = .065 + .935 * (1 - max(
      pulse(blink, .34, .405, .436, .535), pulse(blink, 4.64, 4.71, 4.73, 4.82),
      .83 * stagger,
    ));
    for (const side of ["L", "R"])
      rigInverse(r, J["arm" + side], J["elbow" + side], J["tool" + side]);
    feet(a, r, m);
  }
  return { update, perform };
})();
