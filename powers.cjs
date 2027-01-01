const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      offline: true,
      viewport: { width: 1440, height: 810 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.stack || e.message));
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    await page.goto(
      pathToFileURL(process.env.HELLAS_GAME || "Эллада.html").href,
    );
    await page.waitForFunction('state==="menu"');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      save.sound = false;
      dt = 0.02;
      window.check = (ok, what) => {
        if (!ok) throw new Error(what);
      };
      window.press = (code) => {
        for (const e of ["keydown", "keyup"])
          window.dispatchEvent(
            new KeyboardEvent(e, { code, cancelable: true }),
          );
      };
    });

    const report = await page.evaluate(() => {
      dt = 0.02;
      const stage = (i, j, commit = true) => {
        const [x, y] = journeys[i][j].start || [-5, 4];
        save.stages[i] = { step: j, x, y, hp: maxHearts() };
        enter(i, true);
        stopFilm();
        setState("field");
        g.lock = false;
        if (commit) checkpoint();
      };
      const tick = (n = 1) => {
        for (let j = 0; j < n && active(); j++) {
          t += dt;
          updateGame();
          waymark.frame();
        }
      };
      const paint = () => {
        trackShot();
        worldLife();
        renderWorld();
        drawUI();
      };
      const mark = () => $("waymark")?.dataset.mode;
      const notes = [];
      stage(3, 1);
      setState("film");
      waymark.frame();
      check(!mark(), "notification during film");
      setState("field");
      tick();
      paint();
      check(
        mark() === "saved" &&
          $("waymark").getAnimations({ subtree: true }).length >= 3,
        "missing animated checkpoint",
      );
      for (const id of ["actions", "champion", "invoke", "objective"]) {
        const a = $(id).getBoundingClientRect(),
          b = $("waymark").getBoundingClientRect();
        check(
          a.right <= b.left ||
            a.left >= b.right ||
            a.bottom <= b.top ||
            a.top >= b.bottom,
          "overlap with " + id,
        );
      }
      setState("pause");
      for (let i = 0; i < 300; i++) waymark.frame();
      setState("field");
      check(mark() === "saved", "expired while paused");
      for (let i = 0; i < 200; i++) waymark.frame();
      check(!mark(), "stale notification");
      stage(3, 1, false);
      tick();
      check(mark() === "restore", "missing restore");
      const old = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, ...args) {
        if (k === "hellas-journey-2") throw new Error("full");
        return old.call(this, k, ...args);
      };
      checkpoint();
      tick();
      check(mark() === "error", "write failure reported as saved");
      Storage.prototype.setItem = old;
      checkpoint();
      tick();
      check(mark() === "saved", "recovery");
      enter(3, false, true);
      waymark.frame();
      check(!mark(), "standalone must not save");
      stage(2, 4);
      check(!g.power && !$("invoke"), "bolt before Cyclopes");
      const roles = new Set();
      for (const [i, j] of [
        [0, 1],
        [1, 1],
        [1, 2],
        [1, 3],
        [2, 1],
        [2, 2],
        [3, 1],
        [3, 2],
        [4, 2],
        [5, 0],
        [5, 2],
        [6, 0],
        [7, 0],
        [7, 1],
        [14, 2],
        [16, 3],
      ]) {
        stage(i, j);
        check(g.power && $("invoke"), "missing power " + p.id + " " + g.kind);
        if (p.id === "hunt") {
          p.x = g.crossing.deer.x - 8;
          p.y = g.crossing.deer.y;
        }
        if (p.id === "zeus")
          g.shots.push({ x: p.x, y: p.y, life: 1, vx: 0, vy: 0 });
        press("KeyK");
        const a = g.power;
        check(divinity.on(p.id) && a.remaining > 0, p.id + " " + g.kind);
        tick(3);
        paint();
        const timer = a.remaining;
        press("KeyK");
        check(a.remaining === timer, "cooldown bypass");
        check(!g.shots.length, "projectile survived");
        if (p.id === "hunt") check(g.crossing.led, "call hind");
        if (p.id === "kore") {
          p.hp--;
          for (let f of a.flowers) {
            p.x = f.x;
            p.y = f.y;
            divinity.tick();
          }
          check(p.hp === maxHearts(), "wreath");
        }
        if (g.kind === "torch") check(g.clock === 0 && p.guard > 0, "ember");
        roles.add(a.id);
      }
      for (const [i, j] of [
        [3, 1],
        [3, 2],
        [9, 2],
        [15, 2],
      ]) {
        stage(i, j);
        keys.add("KeyJ");
        tick(2000);
        check(
          state === "lost" && g.battle.a.hp === g.battle.a.max,
          "passive win " + g.kind,
        );
        stage(i, j);
        const r = g.battle,
          b = r.a;
        strike(b, 40);
        check(b.hp === b.max, "early damage");
        for (let i = 0; i < 360 && r.mode !== "warn"; i++) tick();
        check(r.mode === "warn", "no warning " + g.kind);
        if (g.kind === "duel") {
          p.x = b.x + 2;
          p.y = b.y;
          while (r.left > 0.19) tick();
          press("KeyJ");
          check(r.parries === 1, "no parry");
        }
        for (let n = 0; n < 1800 && active() && !g.milestone; n++) {
          // Isolate the damage limit from the separate keyboard playthrough.
          p.guard = 0.1;
          if (r.mode === "open") strike(b, 20);
          tick();
        }
        check(
          g.milestone &&
            r.phase === 2 &&
            mark() === "saved" &&
            $("waymark").textContent.includes(g.milestone.label),
          "phase " + g.kind,
        );
        check(b.hp === Math.floor(b.max * 0.5), "skipped phase");
        notes.push(g.milestone.label);
        enter(i, true);
        waymark.frame();
        check(
          active() && g.battle.phase === 2 && mark() === "restore",
          "retry phase",
        );
      }
      return { roles: [...roles], notes };
    });
    assert.equal(report.roles.length, 11);
    assert.equal(report.notes.length, 4);
    console.log(
      "Animated saves, write failure, powers and phase gates",
      report,
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
