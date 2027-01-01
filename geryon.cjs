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
    page.on("pageerror", (e) => errors.push(e.stack.slice(0, 280)));
    await page.goto(
      pathToFileURL(process.env.GERYON_PATH || "Эллада.html").href,
    );
    await page.waitForFunction('state==="menu"');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      save.sound = false;
      window.startBoss = (hard) => {
        save.index = 10;
        save.hard = hard;
        save.easy = false;
        const step = journeys[10].findIndex((q) => q.kind === "herd");
        save.stages[10] = { step, x: -10, y: 4, hp: 5 };
        enter(10, true);
        stopFilm();
        setState("field");
      };
      window.renderBoss = () => {
        trackShot();
        worldLife();
        renderWorld();
        drawUI();
      };
      window.tickBoss = (n, render = false) => {
        for (let i = 0; i < n; i++) {
          dt = 0.04;
          t += dt;
          updateGame();
          if (render) renderBoss();
        }
      };
      startBoss(false);
    });
    await page.waitForTimeout(620);
    const shot = async (id) => {
      if (process.env.SHOTS)
        await page.screenshot({
          path: "/tmp/story-geryon" + id + ".jpg",
          quality: 96,
        });
    };
    assert.ok(
      await page.evaluate(() => {
        tickBoss(14, true);
        const r = g.geryon;
        if (
          !r ||
          r.bodies.length !== 3 ||
          r.boss.max !== 3 ||
          avatars.get(p).body.spec.item !== "bow"
        )
          return false;
        for (const body of r.bodies)
          if (!avatars.get(body).body?.joints.toolL) return false;
        return true;
      }),
    );
    await shot("");
    assert.equal(
      await page.evaluate(() => {
        attack();
        tickBoss(46);
        renderBoss();
        return g.geryon.boss.hp;
      }),
      3,
    );
    await shot("warn");
    assert.ok(
      await page.evaluate(() => {
        tickBoss(15);
        renderBoss();
        return p.hp === 4 && g.geryon.phase === "open";
      }),
    );
    await shot("open");
    for (const hard of [false, true]) {
      const result = await page.evaluate((hard) => {
        startBoss(hard);
        const initialHealth = p.hp;
        let n = 0,
          hits = 0;
        const shapes = new Set();
        while (g.geryon && n++ < 1000 && active()) {
          const r = g.geryon;
          if (r.phase === "warn") {
            shapes.add(r.kind);
            if (r.left < 0.16 && !p.cd) dash();
          }
          if (r.phase === "open" && !p.cool) {
            attack();
            hits++;
          }
          tickBoss(1);
          if (n % 12 === 0) renderBoss();
        }
        renderBoss();
        return [
          hits,
          p.hp - initialHealth,
          shapes.size,
          g.foes.length,
          g.actors.filter((a) => a.id === "cow").length,
          state,
          !!g.geryon,
          !!g.geryonBody,
        ];
      }, hard);
      assert.deepEqual(result, [
        hard ? 4 : 3,
        0,
        3,
        0,
        2,
        "field",
        false,
        true,
      ]);
      await shot("end");
    }
    assert.ok(
      await page.evaluate(() => {
        startBoss(true);
        const hp = p.hp;
        tickBoss(66);
        return (
          p.hp === hp - 1 &&
          g.geryon.phase === "guard" &&
          g.geryon.boss.hp === 4
        );
      }),
    );
    assert.deepEqual(errors, []);
    console.log(
      "Geryon · three rigs, blocked shot, telegraph, damage, dodge, guard break, normal and hard OK",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
