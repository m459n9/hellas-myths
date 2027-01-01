// The shipped Three subset and real Blender data, with a fixed simulation clock.
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

const context = vm.createContext({ assert, console });
for (const file of ["three.js", "cast.js", "motion.js", "actors.js"])
  vm.runInContext(readFileSync(join(__dirname, file), "utf8"), context, { filename: file });

function exercise() {
  const T = THREE, pi = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(x, b));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  let dt = 1 / 60, t = 10, index = 15, state = "field", scene = null, p;
  const g = { kind: "duel", foes: [], flat: true };
  const active = () => state === "field";
  const elevation = (x, z) => g.flat ? 0 : .1 * x + .04 * z;
  function actor(id) {
    p = { x: 0, y: 0, id, rotation: 0, swing: 0, face: 1 };
    return buildFigure(p);
  }
  function frame(r, a = p) {
    t += dt;
    r.base.position.set(a.x, elevation(a.x, a.y), a.y);
    const input = JSON.stringify(a);
    poseFigure(a, r, 2.35);
    assert.equal(JSON.stringify(a), input);
    r.base.updateMatrixWorld(true);
  }
  let count = 0, maxSlip = 0, maxHeightError = 0;
  const signatures = new Set();
  for (const id of Object.keys(studio.roles)) {
    const r = actor(id);
    for (let i = 0; i < 18; i++) {
      if (i > 4) p.y += 6.65 * dt;
      p.swing = i === 9 ? .24 : 0;
      frame(r);
      r.base.traverse((o) => {
        if (!o.matrixWorld.elements.every(Number.isFinite)) throw Error(id + "/" + o.name);
      });
    }
    if (r.motion) {
      signatures.add(r.motion.style.manner);
      for (const f of r.motion.legs) {
        const source = rigGeometry(id, r.spec.nodes.find(n => n[0] === f.lower.name)[5]);
        assert.equal(source.index.count, f.lower.geometry.index.count + f.joint.children[0].geometry.index.count);
      }
    }
    count++;
  }
  assert.ok(signatures.size >= 10);
  for (const id of ["messenger", "fast", "lion", "troyan", "zeus", "sailor"]) {
    const phases = [];
    for (const hz of [30, 60, 120]) {
      dt = 1 / hz;
      const r = actor(id);
      g.flat = hz === 120;
      frame(r);
      let contacts = 0;
      for (let i = 0; i < hz * 2; i++) {
        p.y += dt * 6.65;
        frame(r);
        for (const f of r.motion.legs) {
          if (!f.planted) { f.previous = null; continue; }
          const point = f.joint.localToWorld(new T.Vector3(0, -.122, 0));
          maxHeightError = Math.max(maxHeightError, Math.abs(point.y - elevation(point.x, point.z)));
          if (f.previous) {
            maxSlip = Math.max(maxSlip, point.distanceTo(f.previous));
            contacts++;
          }
          f.previous = point;
        }
      }
      assert.ok(contacts > 4, id + " no stance phase");
      phases.push(r.gait);
    }
    assert.ok(Math.max(...phases) - Math.min(...phases) < 1e-6, id + " frame-dependent stride");
  }
  assert.ok(maxSlip < 1e-5, "contact drift " + maxSlip);
  assert.ok(maxHeightError < 1e-5, "height error " + maxHeightError);
  dt = 1 / 60;
  const strikes = [0, 1, 2].map((combo) => {
    const rig = actor("fast");
    t = 20;
    frame(rig);
    p.combo = combo;
    p.swing = .24;
    for (let i = 0; i < 9; i++) frame(rig);
    // The shield's orientation relative to the torso is independent of
    // the grip. A second inverse correction would tilt it with the wrist.
    const { armL, elbowL, toolL, toolR } = rig.joints;
    const shield = armL.quaternion.clone().multiply(elbowL.quaternion).multiply(toolL.quaternion);
    const expected = new T.Group();
    expected.rotation.set(-.127, -.484, .04);
    assert.ok(Math.abs(shield.dot(expected.quaternion)) > .999999);
    return toolR.getWorldPosition(new T.Vector3());
  });
  assert.ok(strikes[0].distanceTo(strikes[1]) > .35, "reverse attack");
  assert.ok(strikes[0].distanceTo(strikes[2]) > .35, "overhead attack");
  const r = actor("fast");
  frame(r);
  p.roll = .19;
  for (let i = 0; i < 8; i++) frame(r);
  const side = r.joints.torso.rotation.z;
  assert.ok(r.motion.dash > .95);
  p.roll = 0;
  for (let i = 0; i < 32; i++) frame(r);
  assert.ok(r.motion.dash < .01);
  p.roll = .19;
  for (let i = 0; i < 8; i++) frame(r);
  assert.ok(side * r.joints.torso.rotation.z < 0, "dash alternates");
  const guest = { id: "athena", x: 2, y: 2 };
  const npc = buildFigure(guest);
  frame(npc, guest);
  const first = npc.motion.greeted;
  for (let i=0; i<420; i++) frame(npc, guest);
  assert.equal(npc.motion.greeted, first, "no repeating wave");
  guest.x = 9;
  frame(npc, guest);
  guest.x = 3;
  frame(npc, guest);
  assert.ok(npc.motion.greeted > first);
  state = "film"; scene = {start:t, line:{id:"hero", text:"Странник"}};
  frame(npc, guest);
  assert.equal(npc.mat.userData.drape.value.length(), 0);
  for (const f of npc.motion.legs) assert.equal(f.joint.quaternion.w, 1);
  const actorOnSet = {showRole: "fast", x: 0, y: 0, stagePlayer: true};
  const film = buildFigure(actorOnSet);
  frame(film, actorOnSet);
  assert.equal(film.motion, undefined);
  state = "gallery";
  scene = null;
  const preview = {showRole:"messenger", x:0, y:0, previewRun:true};
  const gallery = buildFigure(preview);
  for (let i = 0; i < 10; i++) frame(gallery, preview);
  assert.ok(gallery.walk > .9 && gallery.gait > 0, "gallery stride");
  console.log(count, "roles,", signatures.size, "manners, 30/60/120 Hz, planted samples",
    { maxSlip, maxHeightError }, "grip, attacks, dash, greeting, gallery and film isolation OK");
}
// Evaluate the test as a script, so the production functions see the same
// global lexical bindings as in index.html.
vm.runInContext(exercise.toString().slice("function exercise() {".length, -1), context);
