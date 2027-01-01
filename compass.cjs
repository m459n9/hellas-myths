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
    await page.goto(
      pathToFileURL(process.env.COMPASS_PATH || "Эллада.html").href,
    );
    await page.waitForFunction('state==="menu"');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      save.sound = false;
      window.resetField = (i, n) => {
        save.index = i;
        save.stages[i] = { step: n, x: 0, y: 0, hp: 4 };
        enter(i, true);
        stopFilm();
        setState("field");
      };
      window.paintMap = () => {
        dt = 0.04;
        t += dt;
        trackShot();
        worldLife();
        renderWorld();
        drawUI();
      };
      window.sample = (x, y) => Array.from(c.getImageData(x, y, 1, 1).data);
      window.headingWhite = () => sample(115, 712)[0] > 240;
      resetField(10, 2);
      paintMap();
    });
    await page.waitForTimeout(650);
    await page.evaluate(() => {
      paintMap();
    });
    if (process.env.SHOTS)
      await page.screenshot({ path: "/tmp/story-compass.jpg", quality: 95 });
    assert.ok(await page.evaluate(() => headingWhite()));
    await page.keyboard.press("KeyN");
    assert.ok(
      await page.evaluate(() => {
        paintMap();
        return (
          !headingWhite() && localStorage.getItem("hellas-minimap") === "off"
        );
      }),
    );
    await page.keyboard.press("KeyN");
    assert.ok(
      await page.evaluate(() => {
        paintMap();
        return headingWhite();
      }),
    );
    // Use a known target and a stationary actor to measure icon position, not just a change of pixels.
    const probe = await page.evaluate(() => {
      g.actors = [{ ...g.actors[0], x: 8, y: 0 }];
      g.memory = null;
      p.x = 0;
      p.y = 0;
      orbit = 0;
      zoom = 1;
      const scan = () => {
        c.clearRect(0, 0, W, H);
        compass.draw();
        let sx = 0,
          sy = 0,
          n = 0;
        const pixels = c.getImageData(65, 662, 101, 101).data;
        for (let i = 0; i < pixels.length; i += 4) {
          const x = ((i / 4) % 101) - 50,
            y = Math.floor(i / 404) - 50;
          if (
            pixels[i] === 255 &&
            pixels[i + 1] === 223 &&
            pixels[i + 2] === 128 &&
            Math.hypot(x, y) < 50
          ) {
            n++;
            sx += x;
            sy += y;
          }
        }
        return [Math.round(sx / n), Math.round(sy / n)];
      };
      const points = [scan()];
      keys.add("KeyD");
      for (let i = 0; i < 10; i++) {
        dt = 0.04;
        t += dt;
        updateGame();
      }
      keys.clear();
      points.push(scan());
      orbit = pi / 2;
      points.push(scan());
      zoom = 1.4;
      points.push(scan());
      g.actors[0].x = 6;
      points.push(scan());
      return points;
    });
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3], [x4, y4]] = probe;
    assert.ok(
      x0 > 35 && x1 < x0 - 8 && Math.abs(y0) < 2 && Math.abs(y1) < 2,
      "Walk " + probe,
    );
    assert.ok(Math.abs(x2) < 2 && Math.abs(y2 - x1) < 2, "Rotate " + probe);
    assert.ok(Math.abs(x3) < 2 && y3 > y2 + 5, "Zoom " + probe);
    assert.ok(Math.abs(x4) < 2 && y4 < y3 - 8, "Actor " + probe);
    for (const [i, n] of [
      [12, 1],
      [10, 1],
      [0, 0],
      [17, 0],
      [19, 0],
    ]) {
      assert.ok(
        await page.evaluate(
          ([i, n]) => {
            resetField(i, n);
            paintMap();
            return headingWhite();
          },
          [i, n],
        ),
      );
      if (process.env.SHOTS)
        await page.screenshot({
          path: "/tmp/story-map" + i + ".jpg",
          quality: 90,
        });
    }
    assert.deepEqual(errors, []);
    console.log(
      "Mini-map · toggle, walking, orbit, zoom, moving target, maze and encounters OK",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
