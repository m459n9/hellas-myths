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
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 300));
    });
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    await page.click("#tests");
    if (process.env.SHOTS)
      await page.screenshot({ path: "/tmp/checktests.jpg", quality: 93 });
    await page.click("#atlasFive", { timeout: 3500 });
    assert.equal(await page.locator("#aPrompt [data-answer]").count(), 3);
    await page.click(".atlasPanel header button:last-child");
    const checks = await page.evaluate(() => {
      const check = (ok, n) => {
        if (!ok) throw Error(n);
      };
      window.requestAnimationFrame = () => 0;
      save.sound = false;
      save.fine = true;
      save.easy = false;
      save.hard = false;
      renderer.setPixelRatio(1.5);
      function start(i, j, film = false) {
        const [x, y] = journeys[i][j].start || [-4, 4];
        save.stages[i] = { step: j, x, y, hp: 5 };
        enter(i, true);
        if (!film) {
          stopFilm();
          setState("field");
        }
      }
      function step(n = 1) {
        for (let i = 0; i < n; i++) {
          dt = 0.04;
          t += dt;
          if (active()) updateGame();
          trackShot();
          worldLife();
        }
        renderWorld();
        drawUI();
        check(
          !optics.stats().failed &&
            optics.stats().width >= 1440 &&
            optics.stats().tris !== 0,
          "effects",
        );
        check(renderer.getContext().getError() === 0, "WebGL");
        check(view.matrixWorld.elements.every(Number.isFinite), "camera");
      }
      start(0, 0, true);
      step(20);
      const w = optics.stats().width;
      start(7, 1);
      step();
      check(
        !g.decor.some((o) => o.id === "kore"),
        "Kore appeared before rescue",
      );
      start(8, 0);
      step();
      check(
        g.decor.filter((o) => o.id === "kore").length === 1,
        "duplicate Kore",
      );
      start(11, 2);
      step();
      for (const [i, b] of g.team.bulls.entries()) {
        check(avatars.get(b)?.wild?.type === "ForgeBull", "bull rig");
        Object.assign(p, pos(b.x - 2.3, b.y + 0.6));
        step(2);
        action();
        check(!b.tamed && b.wind > 0.6, "early input");
        if (i === 0) {
          const before = p.hp;
          step(46);
          check(!b.tamed && p.hp === before - 1, "missed horns");
          step(34);
        }
        for (let j = 0; j < 50 && b.wind > 0.26; j++) step();
        check(b.wind > 0 && b.wind < 0.27, "timing");
        action();
        check(b.tamed, "capture");
      }
      step(48);
      check(
        g.team.phase === "together" && g.milestone?.kind === "plow",
        "yoke",
      );
      check(dist(...g.team.bulls) < 2.8, "paired movement");
      check(
        renderer.info.programs.every((p) => p.diagnostics?.runnable !== false),
        "shader program",
      );
      options();
      $("pref-fine").click();
      check(!save.fine && !optics.stats().width, "release");
      $("pref-fine").click();
      start(10, 9);
      step();
      check(
        [...avatars.values()].some((v) => v.wild?.type === "Erythia"),
        "Erythia cattle",
      );
      return [w, renderer.info.programs.length];
    });
    assert.deepEqual(errors, []);
    console.log(
      "Presentation · short quiz, Kore, cinematic focus, horn timing, herds, graphics toggle OK",
      checks,
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
