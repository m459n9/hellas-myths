const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
(async function () {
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
      if (m.type() === "error" && /WebGL|Shader|THREE/i.test(m.text()))
        errors.push(m.text().slice(0, 240));
    });
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      save.sound = false;
      window.chapter = (j, b = 0, x, y) => {
        const start = journeys[j][b].start || [0, 0];
        save.stages[j] = { step: b, x: x ?? start[0], y: y ?? start[1], hp: 5 };
        enter(j, true);
        stopFilm();
        setState("field");
      };
      window.findWonder = (id) =>
        land
          .getObjectByName("Wonders")
          .children.find((o) => o.geometry === geo[id]);
      window.wonderFrame = (n = 1) => {
        for (let i = 0; i < n; i++) {
          dt = 0.04;
          t += dt;
          if (active()) updateGame();
          trackShot();
          worldLife();
          if (i === n - 1) renderWorld();
          else animateLandscape();
        }
        drawUI();
        const groups = land.children.filter((o) => o.name === "Wonders");
        if (groups.length !== 1) throw Error("Duplicate landscape group");
        groups[0].traverse((o) => {
          if (
            !o.matrixWorld.elements.every(Number.isFinite) ||
            (o.isInstancedMesh &&
              !o.instanceMatrix.array.every(Number.isFinite))
          )
            throw Error("Invalid sculpture matrix");
        });
      };
    });
    const shot = async (name) => {
      if (process.env.SHOTS) {
        await page.waitForTimeout(770);
        await page.screenshot({
          path: "/tmp/hellas-wonders-" + name + ".jpg",
          quality: 96,
        });
      }
    };
    assert.equal(
      await page.evaluate(() => {
        chapter(0);
        wonderFrame(20);
        return findWonder("chaosRim").count;
      }),
      12,
    );
    await shot("chaos");
    assert.deepEqual(
      await page.evaluate(() => {
        Object.assign(p, pos(-6, -2));
        action();
        wonderFrame(21);
        const released =
          !findWonder("nyxHalo").visible && findWonder("morningStar").visible;
        Object.assign(p, pos(6, 0));
        action();
        wonderFrame(25);
        return [released, g.biome, !!findWonder("earthBough")];
      }),
      [true, "birth", true],
    );
    assert.deepEqual(
      await page.evaluate(() => {
        chapter(0, 2, -12, -4);
        const summit = findWonder("firstSummit");
        const before = summit.visible;
        action();
        wonderFrame(19);
        return [before, summit.visible, summit.scale.y > 0.61];
      }),
      [false, true, true],
    );
    assert.ok(
      await page.evaluate(() => {
        chapter(0, 3, -6, 6);
        wonderFrame(25);
        return (
          findWonder("ammonite").visible && findWonder("firstSummit").visible
        );
      }),
    );
    await shot("pont");
    assert.ok(
      await page.evaluate(() => {
        chapter(1, 0, -8, 2);
        wonderFrame(18);
        return !!findWonder("nightBough");
      }),
    );
    await shot("night");
    assert.ok(
      await page.evaluate(() => {
        chapter(3, 0, 1, -4);
        wonderFrame(24);
        const links = findWonder("tartarLink");
        const before = [...links.instanceMatrix.array];
        Object.assign(p, pos(1, -7));
        attack(true);
        wonderFrame(34);
        return (
          g.actors.length === 2 &&
          links.instanceMatrix.array.some(
            (v, i) => Math.abs(before[i] - v) > 0.2,
          )
        );
      }),
    );
    assert.deepEqual(
      await page.evaluate(() => {
        const results = [];
        for (const [j, b, id] of [
          [3, 2, "abyssBasalt"],
          [4, 0, "eagleStele"],
          [7, 0, "eleusisBarley"],
          [7, 1, "winterStems"],
          [8, 1, "crackedStele"],
        ]) {
          chapter(j, b);
          orbit = 2.1;
          wonderFrame(3);
          results.push(!!findWonder(id));
        }
        return results;
      }),
      Array(5).fill(true),
    );
    assert.deepEqual(errors, []);
    console.log(
      "First ages: moving rings, Nyx, mountain growth, Pontos, chains, courts, spring and winter OK",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
