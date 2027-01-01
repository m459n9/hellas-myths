const { chromium } = require("playwright"),
  { pathToFileURL } = require("node:url"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({
      offline: true,
      viewport: { width: 1440, height: 810 },
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(pathToFileURL("Эллада.html").href);
    await p.waitForFunction('state==="menu"');
    const shot = async (name) => {
      if (process.env.SHOTS)
        await p.screenshot({
          path: "/tmp/field314" + name + ".jpg",
          quality: 91,
        });
    };
    await p.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      save.sound = false;
      save.hard = true;
      window.check = (ok, msg) => {
        if (!ok) throw Error(msg);
      };
      window.startField = (i, j) => {
        const [x, y] = journeys[i][j].start;
        save.stages[i] = { step: j, x, y, hp: 3 };
        enter(i, true);
        stopFilm();
        setState("field");
        check(!!g.crossing, "encounter");
      };
      window.walkField = (n = 1) => {
        for (let a = 0; a < n && active(); a++) {
          dt = 0.04;
          t += dt;
          updateGame();
          trackShot();
          worldLife();
        }
        renderWorld();
        drawUI();
      };
      window.placeAt = (a, dx = 0, dy = 0) => {
        p.x = a.x + dx;
        p.y = a.y + dy;
      };
      startField(7, 1);
      walkField(38);
    });
    await shot("torch");
    await p.evaluate(() => {
      const r = g.crossing;
      placeAt({ x: -6, y: 10 });
      walkField();
      check(r.next === 0 && r.miss === 1 && p.x < -6, "miss");
      for (let j = 0; j < 2; j++) {
        placeAt(crossing.opening(r));
        walkField();
      }
      check(r.next === 2, "two crossings");
      enter(7, true);
      check(g.crossing.next === 2 && active(), "save recovery");
      contextView();
      check(state === "info", "source");
      resume();
      startField(14, 2);
      walkField(12);
    });
    await shot("call");
    await p.evaluate(() => {
      const r = g.crossing;
      placeAt(r.deer, 1);
      action();
      check(r.led, "call");
      placeAt(r.target, 2);
      walkField();
      check(!r.led, "lost");
      action(r.target);
      check(active(), "no shortcut");
      placeAt(r.deer, -1);
      action();
      keys.add("KeyA");
      walkField(31);
      keys.clear();
      check(r.led && r.deer.x < 5, "follow");
    });
    await shot("deer");
    await p.evaluate(() => {
      startField(17, 1);
      walkField(14);
      const r = g.crossing;
      attack(true);
      check(!r.ring, "strike out of range");
      placeAt(r.stone, 2);
      attack(true);
      walkField(130);
      check(!r.ring && g.actors[0] === r.stone, "retry");
      attack(true);
      check(r.ring > 0 && g.actors[0] === r.target, "noise");
      keys.add("KeyD");
      walkField(29);
      keys.clear();
    });
    await shot("cave");
    await p.evaluate(() => {
      titleScreen();
      contents();
      itinerary.open(3);
      const rows = document.querySelectorAll("[data-night-task]");
      const row = [...rows].find(
        (b) =>
          b.innerText.includes("Персефона") &&
          b.innerText.includes("Две версии"),
      );
      row.click();
      check(state === "variants", "variants");
    });
    await p.keyboard.press("Escape");
    assert.equal(await p.evaluate(() => state), "itinerary");
    await shot("plan");
    await p.click("#nightClock");
    await shot("clock");
    assert.deepEqual(errors, []);
    console.log(
      "Demeter · miss and checkpoint. Artemis · recall and lead. Odysseus · timeout and retry. Variants · itinerary return OK",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
