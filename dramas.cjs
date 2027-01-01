const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 1440, height: 810 },
      offline: true,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.stack?.slice(0, 300)));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 310));
    });
    const shot = async (n) => {
      if (process.env.SHOTS) {
        await p.waitForTimeout(310);
        await p.screenshot({ path: "/tmp/drama-" + n + ".jpg", quality: 96 });
      }
    };
    await p.goto(pathToFileURL("Эллада.html").href);
    await p.waitForFunction('state==="menu"');
    await p.evaluate(() => {
      save.sound = false;
      save.fine = true;
      renderer.setPixelRatio(1.5);
      write();
      localStorage.setItem(
        "hellas-plates-1",
        JSON.stringify(dramas.all.map((a) => a.id)),
      );
    });
    await p.reload();
    await p.waitForFunction('state==="menu"');
    await p.click("#readBook");
    await p.click("#openAlbum");
    const initial = await p.evaluate(() => JSON.stringify(save));
    const rhea = await p.evaluate(() =>
      dramas.all[2].replay.map((i) => dramas.all[2].dialog[i][1]).join(" "),
    );
    assert.match(rhea, /Шестого ребёнка/);
    assert.doesNotMatch(rhea, /Шестого сына/);
    let route = [],
      lines = 0;
    for (let i = 0; i < 20; i++) {
      await p.selectOption("#albumFilter", String(i));
      await p.click(".albumGrid button:not([disabled])", { timeout: 3000 });
      if (i === 2) await shot("viewer");
      await p.click("#replayDrama", { timeout: 3000 });
      if ([0, 2, 4, 8, 10, 13, 15, 16, 18, 19].includes(i)) await shot(i + 1);
      await p.keyboard.press("1");
      assert.equal(await p.evaluate(() => scene.branch), 0);
      await p.keyboard.press("2");
      assert.equal(await p.evaluate(() => scene.branch), 1);
      await p.keyboard.press("Escape");
      await p.click("#plateInfo");
      assert.ok(
        await p.evaluate(() =>
          $("plateNote").innerText.includes(scene.inset.source),
        ),
      );
      await p.keyboard.press("Escape");
      const s = await p.evaluate(() => {
        const rect = (id) => $(id).getBoundingClientRect();
        function fit() {
          if (
            rect("speech").bottom > rect("source").top + 1 ||
            (rect("source").right > rect("previous").left &&
              !$("previous").hidden) ||
            !$("who").textContent ||
            !$("speech").innerText.trim()
          )
            throw Error("Caption " + $("speech").textContent);
        }
        const out = [];
        let frames = 0;
        const first = scene.n;
        if (queue.length) {
          nextLine();
          previousLine();
          if (first !== scene.n) throw Error("back");
        }
        while (state === "film" && frames++ < 30) {
          if (!scene?.inset) throw Error("lost scene");
          fit();
          if (scene.phase) {
            out.push(scene.phase + scene.num);
            for (const n of [0, 0.62, 1.55, 2.4]) {
              scene.start = t - n;
              playScene.frame();
            }
            if (renderer.getContext().getError()) throw Error("WebGL");
          } else {
            playScene.ask(1);
            fit();
            playScene.ask(0);
            fit();
            playScene.ask(null);
          }
          nextLine();
        }
        if (state !== "album") throw Error("return");
        return [out, frames];
      });
      route.push(...s[0]);
      lines += s[1];
      await p.click("#albumReturn");
    }
    assert.deepEqual(
      route,
      ["swallow", "release"].flatMap((a) =>
        [0, 1, 2, 3, 4, 5].map((n) => a + n),
      ),
    );
    assert.equal(await p.evaluate(() => JSON.stringify(save)), initial);
    await p.evaluate(() => {
      titleScreen();
      enter(2);
      stopFilm();
      tell("@recall|n Проверка возврата");
    });
    await shot("recap");
    await p.click("#sceneKin");
    assert.equal(await p.evaluate(() => state), "kinScenes");
    await shot("kin");
    await p.keyboard.press("Escape");
    assert.ok(await p.evaluate(() => state === "film" && scene.recap));
    await p.evaluate(() => {
      stopFilm();
      titleScreen();
      enter(2);
      prologue.close();
    });
    await p.keyboard.press("ArrowRight");
    await p.waitForTimeout(870);
    await shot("hestia");
    await p.click("#playAgain");
    await p.keyboard.press("h");
    await p.keyboard.press("Escape");
    await p.keyboard.press("Escape");
    assert.equal(await p.evaluate(() => state), "field");
    // The chapter III replay reveals the ending. Entering the chapter or
    // restoring the last stage before the puzzle must not unlock it.
    await p.evaluate(() => {
      save.done = [];
      save.index = 2;
      save.stages[2] = { step: 4, x: -14, y: 7, hp: 5 };
      write();
      localStorage.removeItem("hellas-plates-1");
    });
    await p.reload();
    await p.waitForFunction('state==="menu"');
    assert.ok(await p.evaluate(() => {
      enter(2);
      prologue.close();
      nextLine();
      return scene?.phase === "swallow" && !album.isOpen(dramas.all[2]);
    }));
    assert.ok(await p.evaluate(() => {
      stopFilm();
      beatNo = 4;
      loadStage();
      stopFilm();
      album.award(step.after);
      return album.isOpen(dramas.all[2]);
    }));
    await p.goto(pathToFileURL("Книга Эллады.html").href);
    await p.evaluate(async () => {
      for (const image of document.querySelectorAll("figure.inBook img"))
        await image.decode();
    });
    assert.equal(await p.locator("figure.inBook img").count(), 20);
    assert.equal(await p.locator("figure.inBook details").count(), 40);
    assert.deepEqual(errors, []);
    console.log(
      "Interludes: 20 album replays, 40 asides, 12 3D actions, undo, no save changes, reader OK",
      lines,
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
