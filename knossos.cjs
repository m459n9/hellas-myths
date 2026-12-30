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
      viewport: { width: 1280, height: 720 },
      offline: true,
    });
    const errors = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e.message.slice(0, 140));
    });
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    const shot = async (id) => {
      if (process.env.SHOTS) {
        await page.waitForTimeout(460);
        await page.screenshot({ path: "/tmp/kn" + id + ".jpg", quality: 93 });
      }
    };
    await page.click("#readBook");
    await page.click("#stories");
    await shot("choose");
    assert.ok(await page.evaluate(() => $("storiesList").scrollHeight < 810));
    const setup = async () =>
      page.evaluate(() => {
        window.requestAnimationFrame = () => 0;
        save.sound = false;
        window.ticks = (n) => {
          dt = 0.04;
          for (let j = 0; j < n && active(); j++) {
            t += dt;
            updateGame();
          }
        };
        window.paint = () => {
          cameraCenter(p.x, p.y, true);
          dt = 0.04;
          for (let j = 0; j < 10; j++) {
            trackShot();
            worldLife();
            renderWorld();
            drawUI();
          }
        };
        window.gotoBeat = (n, x, y) => {
          beatNo = n;
          p.x = x;
          p.y = y;
          loadStage();
          stopFilm();
          setState("field");
          paint();
        };
      });
    await setup();
    await page.evaluate(() => {
      enter(12);
      stopFilm();
      gotoBeat(1, -19, 7);
      keys.add("KeyD");
      ticks(27);
      keys.clear();
      paint();
    });
    assert.ok(await page.evaluate(() => !g.knot.tied && p.x < -16.9));
    await page.keyboard.press("e");
    await page.evaluate(() => {
      p.x = -15.25;
      p.y = 6;
      action();
      ticks(25);
      paint();
    });
    assert.ok(await page.evaluate(() => !g.knot.lower && !clearance(-12, 6)));
    await shot("entrance");
    await page.evaluate(() => {
      p.x = -14.4;
      p.y = -5;
      ticks(2);
      paint();
    });
    await shot("bronze");
    await page.keyboard.press("e");
    await shot("seal");
    await page.keyboard.press("1");
    await page.keyboard.press("Escape");
    assert.ok(
      await page.evaluate(() => active() && !clearance(-12, -5) && g.knot.tied),
    );
    await page.reload();
    await page.waitForFunction('state==="menu"');
    await page.click("#start");
    await page.waitForFunction("active()");
    await setup();
    assert.deepEqual(
      await page.evaluate(() => [
        g.kind,
        g.knot.dials,
        ...[g.thread.length > 1, p.x],
      ]),
      ["maze", [4, 2, 2], true, -14.4],
    );
    await page.keyboard.press("e");
    await page.keyboard.press("2");
    await page.keyboard.press("2");
    await shot("solved");
    await page.keyboard.press("Enter");
    assert.ok(
      await page.evaluate(() => clearance(-12, -5) && !clearance(-12, 6)),
    );
    await page.evaluate(() => {
      gotoBeat(2, 10.5, 0.5);
      ticks(30);
      paint();
    });
    await shot("rush");
    assert.ok(
      await page.evaluate(() => {
        const b = g.foes[0];
        if (
          b.wind <= 0 ||
          avatars.get(p).body.joints.toolR.geometry ||
          avatars.get(b).body.joints.toolR.geometry
        )
          return false;
        const hp = b.hp;
        strike(b);
        if (hp !== b.hp) return false;
        ticks(36);
        if (p.hp !== 4 || !b.stun || b.x > 9.23) return false;
        p.x = b.x + 2;
        p.y = b.y;
        attack();
        paint();
        return b.hp === hp - 1;
      }),
    );
    await shot("hit");
    await page.evaluate(() => {
      while (g.foes[0].stun > 0) ticks(1);
      ticks(11);
      paint();
    });
    await shot("slam");
    assert.ok(
      await page.evaluate(() => {
        ticks(14);
        return p.hp === 3;
      }),
    );
    await page.evaluate(() => {
      p.hp = 1;
      hurt();
      ticks(6);
      if (active()) {
        p.guard = 0;
        hurt();
      }
    });
    await page.click("#overlay .primary");
    assert.ok(
      await page.evaluate(
        () =>
          p.hp === 5 &&
          g.kind === "bull" &&
          g.foes[0].hp === 10 &&
          g.knot.upper,
      ),
    );
    await page.evaluate(() => {
      stopFilm();
      setState("field");
      gotoBeat(3, 13, 1);
      ticks(4);
      paint();
    });
    await shot("companions");
    await page.evaluate(() => {
      p.x = -18.03;
      p.y = 6.24;
      ticks(83);
      paint();
    });
    await shot("home");
    assert.ok(
      await page.evaluate(
        () =>
          g.friends.length === 13 &&
          g.arrived &&
          g.friends.every((a) => clearance(a.x, a.y)),
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      "Knossos: gate timing, saved rings and yarn, charge, impact, retaliation, defeat and 13 companions OK",
    );
  } finally {
    await browser.close();
  }
})();
