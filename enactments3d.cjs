"use strict";
const { chromium } = require("playwright"),
  { pathToFileURL } = require("node:url"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 810 },
      offline: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.stack.slice(0, 500)));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 500));
    });
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    const result = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      save.sound = false;
      const realDraw = optics.draw;
      optics.draw = () => {};
      const passed = [];
      let previous;
      for (const key of enactments3d.keys) {
        try {
          const [i, k] = key.split(".").map((n) => n - 1),
            [x, y] = journeys[i][k].start || [0, 0];
          save.stages[i] = { step: k, x, y, hp: 5 };
          enter(i, true);
          stopFilm();
          setState("field");
          if (previous?.parent) throw Error("previous props retained");
          previous = land.getObjectByName("enactment-" + key);
          if (!previous) throw Error("no action for " + g.kind);
          const a = g.actors[0] || g.foes[0] || g.decor[0];
          if (a) {
            p.x = a.x + 1.98;
            p.y = a.y;
          }
          dt = 0.05;
          for (let frame = 0; frame < 7; frame++) {
            t += 0.34;
            g.age += 0.19;
            if (frame === 1) {
              if (g.kind === "rise") {
                g.effect = "rise";
                g.progress = 0.75;
              }
              if (g.kind === "lightning")
                g.shots.push({ friendly: true, x: p.x, y: p.y, dest: a });
              if (g.kind === "river") g.rings.push(...g.actors.splice(0));
              if (g.kind === "stones") attack();
              if (g.kind === "witness") g.decor.push(...g.actors.splice(0));
              if (g.kind === "lots" || g.kind === "wax")
                for (const obj of [...g.actors]) {
                  remove(obj);
                  g.count++;
                }
              if (g.kind === "council") g.count = 3;
              if (g.kind === "rhythm")
                for (const obj of g.decor) obj.shieldHit = t;
            }
            if (frame === 2) aftermath();
            worldLife();
            const state = JSON.stringify([
              p,
              g.actors,
              g.decor,
              g.friends,
              g.count,
            ]);
            renderWorld();
            if (
              state !==
              JSON.stringify([p, g.actors, g.decor, g.friends, g.count])
            )
              throw Error("gameplay mutated");
            previous.updateMatrixWorld(true);
            layer.updateMatrixWorld(true);
            for (const root of [previous, layer])
              root.traverse((o) => {
                if (o.matrixWorld.elements.some((n) => !Number.isFinite(n)))
                  throw Error("invalid transform " + o.name);
                if (o.isMesh && !o.geometry.attributes.position)
                  throw Error("missing model " + o.name);
              });
          }
          passed.push(key);
        } catch (e) {
          throw Error(key + " " + e.message + " " + e.stack.slice(0, 600));
        }
      }
      optics.draw = realDraw;
      renderWorld();
      return passed;
    });
    assert.equal(new Set(result.map((s) => s.split(".")[0])).size, 20);
    assert.deepEqual(errors, []);
    console.log(result.length, "постановок", result.join(", "));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
