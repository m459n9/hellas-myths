const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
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
    p.on("pageerror", (e) => errors.push(e.stack.slice(0, 400)));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 330));
    });
    const click = (id) => p.click("#" + id, { timeout: 4200 });
    const key = (k) => p.keyboard.press(k);
    const shot = async (label) => {
      if (!process.env.SHOTS) return;
      await p.waitForTimeout(260);
      await p.screenshot({ path: "/tmp/film-" + label + ".jpg", quality: 96 });
    };
    await p.goto(pathToFileURL("Эллада.html").href);
    await p.waitForFunction('state==="menu"');
    const initial = await p.evaluate(() => JSON.stringify(save));
    await click("readBook");
    await shot("contents");
    assert.ok(
      await p.evaluate(() =>
        ["filmLibrary", "openAlbum", "plan"].every((id) => {
          const b = $(id).getBoundingClientRect();
          return b.top >= 0 && b.bottom <= innerHeight;
        }),
      ),
    );
    await click("filmLibrary");
    assert.equal(await p.locator("[data-film]").count(), 5);
    await shot("program");
    await click("playReels");
    await p.waitForFunction("prologue.status?.at>.46");
    await key("Space");
    const time = await p.evaluate(() => prologue.status.at);
    await p.waitForTimeout(320);
    assert.equal(await p.evaluate(() => prologue.status.at), time);
    await click("filmInfo");
    assert.ok(await p.isVisible("#reelNote"));
    await shot("pause");
    await key("ArrowRight");
    assert.equal(await p.evaluate(() => prologue.status.prev), 1);
    await key("ArrowLeft");
    assert.equal(await p.evaluate(() => prologue.status.prev), 0);
    await click("reelSubs");
    assert.equal(await p.evaluate(() => prologue.status.subs), false);
    await click("reelSubs");
    await click("reelMusic");
    assert.equal(await p.evaluate(() => prologue.status.music), false);
    await click("reelMusic");
    await key("Space");
    await p.waitForFunction("prologue.status.at>.15");
    const report = await p.evaluate(() => {
      let count = 0,
        checks = 0,
        ids = [];
      for (let f of overtures) {
        if (prologue.status.film !== f) throw Error("wrong reel");
        ids.push(f.chapter);
        if ($("reelNote").innerText.length === 0) throw Error("note");
        prologue.pause(true);
        $("filmInfo").click();
        if ($("reelNote").scrollHeight > $("reelNote").clientHeight + 1)
          throw Error("overflow " + f.name);
        for (let s of f.shots) {
          for (let q of [0.01, 0.49, 0.96]) {
            prologue.aim(s.start + s.length * q);
            if (
              prologue.status.prev !== s.index ||
              !scene.act ||
              scene.line.text !== s.text
            )
              throw Error("cue");
            if (
              renderer.getContext().getError() ||
              !renderer.info.render.triangles
            )
              throw Error("WebGL");
            checks++;
          }
          count++;
        }
        prologue.aim(f.duration - 0.02);
        prologue.pause(false);
        dt = 0.04;
        prologue.tick();
      }
      if (state !== "screenings" || $("reelPause")) throw Error("Exit");
      return [ids, count, checks];
    });
    assert.deepEqual(report, [[0, 5, 9, 14, 17], 37, 111]);
    for (let shelf = 1; shelf <= 4; shelf++) {
      await p.click('[data-shelf="' + shelf + '"]');
      assert.equal(await p.locator("[data-film]").count(), 5);
      await shot("shelf" + shelf);
    }
    await click("playFull");
    const all = await p.evaluate(() => {
      const ids = [],
        overflow = [];
      let checks = 0;
      for (const n of filmOrder) {
        const f = reels[n];
        ids.push(n);
        if (prologue.status.id !== n) throw Error("film order");
        prologue.pause(true);
        $("filmInfo").click();
        if ($("reelNote").scrollHeight > $("reelNote").clientHeight + 2)
          overflow.push(f.name);
        if (f.bridge)
          for (const s of f.shots)
            for (const u of [0.012, 0.54, 0.981]) {
              prologue.aim(s.start + s.length * u);
              if (
                prologue.status.prev !== s.index ||
                scene.line.text !== s.text ||
                renderer.getContext().getError() ||
                !renderer.info.render.triangles
              )
                throw Error(f.name + "/" + s.index);
              checks++;
            }
        prologue.close();
      }
      if (state !== "screenings") throw Error("finale");
      return [new Set(ids).size, checks, overflow];
    });
    assert.equal(all[0], 25);
    assert.deepEqual(all[2], []);
    await p.click('[data-shelf="0"]');
    await p.click('[data-film="2"]');
    await p.evaluate(() => prologue.aim(13.5));
    await shot("danae");
    await key("Escape");
    assert.equal(await p.evaluate(() => JSON.stringify(save)), initial);
    assert.ok(await p.evaluate(() => state === "screenings"));
    await click("cinemaBack");
    await key("Escape");
    await click("newGame");
    await click("campaignMode");
    await p.waitForFunction("prologue.active()");
    await p.evaluate(() => prologue.aim(14.5));
    await key("Space");
    const at = await p.evaluate(() => prologue.status.at);
    await p.reload();
    await p.waitForFunction('state==="menu"');
    await click("start");
    assert.ok(
      Math.abs((await p.evaluate(() => prologue.status.at)) - at) < 0.85,
    );
    await click("reelExit");
    assert.ok(
      await p.evaluate(
        () => state === "film" && !scene.act && scene.line.quote,
      ),
    );
    await key("Escape");
    assert.ok(await p.evaluate(() => active() && index === 0 && beatNo === 0));
    await p.reload();
    await p.waitForFunction('state==="menu"');
    await click("start");
    assert.ok(await p.evaluate(() => !prologue.active()));
    await p.evaluate(() => {
      for (let f of overtures) {
        enter(f.chapter);
        if (f.chapter > 0) {
          if (!prologue.status.film.bridge) throw Error("missing lead-in");
          prologue.close();
        }
        if (!scene.act || prologue.status.film !== f)
          throw Error("Missing opening");
        prologue.aim(f.duration - 0.02);
        dt = 0.045;
        prologue.tick();
        if (!scene || scene.act || state !== "film")
          throw Error("missing live dialogue");
        nextLine(true);
        if (!active() || beatNo !== 0 || index !== f.chapter)
          throw Error("missing handoff");
        const x = p.x,
          y = p.y;
        keys.add("KeyD");
        for (let i = 0; i < 8; i++) {
          dt = 0.04;
          t += dt;
          updateGame();
        }
        keys.clear();
        if (p.x === x && p.y === y) throw Error("stuck after " + index);
        if (index === 9) {
          const coffer = g.actors.find((a) => a.id === "bronzeCoffer");
          if (!coffer || g.actors[0].id !== "athena")
            throw Error("missing coffer or guide");
          p.x = coffer.x - 1.6;
          p.y = coffer.y + 1.35;
          action();
          if (!scene?.line.text.includes("бурю")) throw Error("missing memory");
          nextLine();
          if (!scene?.line.text.includes("моя очередь"))
            throw Error("missing motivation");
          nextLine();
          if (!active() || beatNo || !g.actors.includes(coffer) || g.lock)
            throw Error("optional memory changed the quest");
        }
      }
      titleScreen();
    });
    await p.evaluate(() => {
      enter(5);
      prologue.aim(9);
      enter(5, true);
      if (!prologue.status.film.bridge || prologue.status.at < 8)
        throw Error("bridge restore");
      prologue.close();
      prologue.aim(14);
      enter(5, true);
      if (prologue.status.film !== overtures[1] || prologue.status.at < 13)
        throw Error("second part restore");
      prologue.close(true);
      if (!active()) throw Error("skip handoff");
    });
    await p.evaluate(() => {
      titleScreen();
      prologue.library();
      prologue.replay(13, "all");
      prologue.aim(12.8);
      prologue.close(true);
    });
    await p.reload();
    await p.waitForFunction('state==="menu"');
    const beforeResume = await p.evaluate(() => JSON.stringify(save));
    await click("readBook");
    await click("filmLibrary");
    await shot("bookmark");
    await click("resumeShow");
    assert.ok(
      await p.evaluate(
        () => prologue.status?.id === 13 && prologue.status.at >= 12.7,
      ),
    );
    await p.evaluate(() => prologue.close());
    assert.equal(await p.evaluate(() => prologue.status.id), 2);
    await key("Escape");
    assert.equal(await p.evaluate(() => JSON.stringify(save)), beforeResume);
    await p.evaluate(() => {
      titleScreen();
      enter(19);
      stopFilm();
      chapterEnd();
      nextLine();
      if (!prologue.status?.film.end) throw Error("missing coda");
      prologue.aim(22);
      prologue.pause(true);
    });
    await p.reload();
    await p.waitForFunction('state==="menu"');
    await click("start");
    assert.ok(
      await p.evaluate(
        () => prologue.status?.film.end && prologue.status.at >= 21.9,
      ),
    );
    await click("reelExit");
    assert.ok(
      await p.evaluate(
        () => state === "finish" && save.ending && save.codaAt == null,
      ),
    );
    console.log("Full programme, bridge samples, overflow", all);
    assert.deepEqual(errors, []);
    console.log(
      "Five films, 37 shots, 111 frame samples, playlist, rewind, pause, sound controls, save, all live handoffs OK",
      report,
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.stack.slice(0, 590));
  process.exitCode = 1;
});
