const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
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
    page.on("pageerror", (e) => errors.push(e.stack.slice(0, 300)));
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      save.sound = false;
      window.showStage = (i, n) => {
        save.index = i;
        save.stages[i] = { step: n, x: 0, y: 0, hp: 4 };
        enter(i, true);
        stopFilm();
        setState("field");
      };
      window.paintField = () => {
        trackShot();
        worldLife();
        renderWorld();
        drawUI();
      };
      window.approach = () => {
        let a = g.actors[0];
        p.x = a.x - 1;
        p.y = a.y;
        p.running = false;
        action();
      };
      window.ticks = (n) => {
        for (let i = 0; i < n; i++) {
          dt = 0.04;
          t += dt;
          updateGame();
        }
      };
    });
    for (let [i, n, ids] of [
      [2, 3, "creteBundle"],
      [11, 2, "seedFurrow seedSprouts"],
      [15, 1, "cosmosShield"],
      [17, 1, "maronSkin"],
      [18, 1, "molyRoot"],
      [18, 5, "shoreBeacon"],
      [19, 0, "oilLamp oracleLoom"],
      [19, 3, "oliveBed"],
      [10, 2, "hoofprints snappedBough reedPool hind"],
    ]) {
      await page.evaluate(
        ([i, n, ids]) => {
          showStage(i, n);
          paintField();
          if (g.kind === "plow") {
            for (const bull of g.team.bulls) {
              p.x = bull.x - 1;
              p.y = bull.y;
              for (
                let q = 0;
                q < 100 && !(bull.wind > 0 && bull.wind < 0.25);
                q++
              )
                ticks(1);
              action();
            }
            approach();
            paintField();
          }
          for (let id of ids.split(" ")) {
            const a = [...g.actors, ...g.decor].find((a) => a.id === id);
            if (!a || !(id === "hind" ? avatars.get(a)?.wild : geo[id]))
              throw Error("Missing " + id + " " + [i, n]);
          }
        },
        [i, n, ids],
      );
    }
    assert.equal(
      await page.evaluate(() => {
        approach();
        enter(10, true);
        if (!active() || g.count !== 1 || g.actors[0].id !== "snappedBough")
          throw Error("Lost first clue");
        approach();
        enter(10, true);
        if (!active() || g.count !== 2 || g.actors[0].id !== "hind")
          throw Error("Lost second clue");
        p.x = 10;
        p.y = -5.7;
        for (let i = 0; i < 48; i++) {
          ticks(1);
          paintField();
        }
        return g.count;
      }),
      2,
    );
    const shot = async (id) => {
      if (process.env.SHOTS)
        await page.screenshot({
          path: "/tmp/story-" + id + ".jpg",
          quality: 94,
        });
    };
    await shot("hind");
    assert.ok(
      await page.evaluate(() => {
        if (
          !["snappedBough", "hoofprints"].every((id) =>
            g.decor.some((a) => a.id === id),
          )
        )
          return false;
        g.hind.time = 3.3;
        keys.add("KeyD");
        ticks(18);
        keys.clear();
        paintField();
        return g.hind.flee > 0;
      }),
    );
    await shot("startle");
    assert.ok(
      await page.evaluate(() => {
        ticks(32);
        paintField();
        pause();
        enter(10, true);
        return active() && g.hind.drink && g.actors[0].x < 9;
      }),
    );
    assert.ok(
      await page.evaluate(() => {
        g.hind.time = 3.1;
        ticks(1);
        approach();
        if (!active()) return false;
        ticks(52);
        action();
        return g.completed || state === "film";
      }),
    );
    assert.deepEqual(errors, []);
    console.log("13 props, tracking, escape, waiting and capture verified");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
