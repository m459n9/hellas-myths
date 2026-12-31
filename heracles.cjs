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
          for (let j = 0; j < 22; j++) {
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
    await page.click("#laboursPlay");
    await page.evaluate(() => {
      window.check = (cond, msg) => {
        if (!cond)
          throw Error(
            msg + " / " + state + " / " + g.lab?.phase + " / " + p.hp,
          );
      };
      window.start = () => {
        stopFilm();
        setState("field");
        paint();
      };
      start();
      check(
        standaloneScene === "labours" && g.lab.phase === "hunt",
        "standalone",
      );
    });
    await shot("lion");
    for (const sign of [-1, 1]) {
      await page.evaluate((sign) => {
        if (sign === 1) {
          restart();
          start();
        }
        ticks(34);
        attack();
        ticks(42);
        check(g.lab.phase === "block", "retreat");
        p.y = -2.95;
        paint();
      }, sign);
      if (sign < 0) await shot("cave");
      await page.keyboard.down("e");
      const side = sign < 0 ? "a" : "d";
      await page.keyboard.down(side);
      await page.evaluate(() => {
        ticks(40);
        paint();
      });
      await page.keyboard.up(side);
      await page.keyboard.up("e");
      await page.evaluate((sign) => {
        const l = g.lab;
        check(l.exit.x === -5 * sign, "blocked side");
        action();
        check(g.biome === "glade", "no entry through rock");
        p.x = l.exit.x;
        action();
        ticks(42);
        paint();
        check(
          g.biome === "den" &&
            avatars.get(l.lion).obj.position.y >= 0 &&
            l.lion.wind > 0,
          "den",
        );
      }, sign);
      if (sign < 0) await shot("den");
    }
    await page.evaluate(() => {
      ticks(29);
      check(p.hp === 4 && !g.lab.lion.stun, "missed dodge");
      ticks(35);
      keys.add("KeyD");
      dash();
      ticks(6);
      keys.clear();
      ticks(34);
      const a = g.lab.lion;
      check(a.stun > 0, "missed jump");
      p.x = a.x + 1.4;
      p.y = a.y;
      keys.add("KeyE");
      ticks(11);
      keys.clear();
      ticks(1);
      check(!g.lab.grip && active(), "release");
      keys.add("KeyE");
      ticks(31);
      check(state === "film" && g.completed, "lion defeat");
      nextLine(true);
      check(state === "film" && scene.line.id === "n", "Lerna");
      nextLine();
      nextLine();
      check(
        scene.focus === g.lab.helper && $("who").textContent === "Иолай",
        "Iolaus dialogue",
      );
      start();
      check(g.foes.length === 9, "nine heads");
      p.x = 0;
      p.y = 4.9;
      paint();
    });
    await shot("hydra");
    if (process.env.SHOTS) {
      await page.evaluate(() => {
        $("hud").hidden = true;
        $("ink").hidden = true;
        paint();
      });
      await shot("lerna");
      await page.evaluate(() => {
        $("hud").hidden = false;
        $("ink").hidden = false;
      });
    }
    await page.evaluate(() => {
      let l = g.lab,
        a = l.roots[0];
      check(avatars.get(l.helper).body.role === "iolas", "Iolaus");
      p.x = 0;
      p.y = -3.4;
      attack();
      ticks(10);
      check(!l.crown.cut, "crown guarded");
      p.x = a.x - 1;
      p.y = a.y;
      attack();
      ticks(118);
      check(a.twin && g.foes.length === 10, "pair regrows");
      attack();
      ticks(10);
      check(!a.cut && !a.twin, "one of two");
      attack();
      ticks(10);
      paint();
    });
    await shot("wound");
    await page.evaluate(() => {
      const l = g.lab;
      save.easy = true;
      for (const [i, a] of l.roots.entries()) {
        p.x = a.x + 1;
        p.y = a.y;
        if (i) attack();
        action();
        ticks(85);
        check(a.sealed && l.count === i + 1, "seal " + i);
        if (i === 2) {
          p.x = l.crab.x;
          p.y = l.crab.y;
          attack();
          ticks(10);
          check(l.crab.dead, "crab");
        }
      }
      check(l.phase === "heart", "eighth seal");
      p.x = -2;
      p.y = -3;
      paint();
    });
    await shot("crown");
    await page.evaluate(() => {
      const l = g.lab;
      attack();
      check(l.phase === "bury", "last head");
      p.x = 4;
      p.y = -5;
      action();
      ticks(30);
      check(l.phase === "arrows" && dist(l.stone, l.crown) < 1, "burial");
      p.x = 1;
      p.y = -1;
      action();
      ticks(29);
      check(g.completed && state === "film", "arrows");
      nextLine(true);
      check(state === "selection", "return");
    });
    assert.deepEqual(errors, []);
    console.log(
      "Nemea, Lerna · both exits, dodge, grapple, regrowth, Iolaus, crab, rock and arrows OK",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
