const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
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
    p.on("pageerror", (e) => errors.push(e.stack.slice(0, 220)));
    await p.goto(pathToFileURL("Эллада.html").href);
    await p.waitForFunction('state==="menu"');
    const snap = async (name) => {
      if (process.env.SHOTS)
        await p.screenshot({ path: "/tmp/" + name + ".jpg", quality: 94 });
    };
    await p.click("#readBook");
    await p.click("#filmLibrary");
    await snap("newcinema");
    await p.click('[data-film="0"]');
    await p.click("#witnessOpen");
    await p.keyboard.press("1");
    await p.keyboard.press("2");
    await snap("witnessA");
    await p.keyboard.press("Escape");
    assert(await p.evaluate(() => !prologue.status.paused));
    const result = await p.evaluate(() => {
      prologue.close(true);
      const initial = JSON.stringify(save);
      const checks = [];
      for (const id of filmOrder) {
        prologue.replay(id);
        prologue.pause(true);
        const r = prologue.status;
        const at = r.film.duration * 0.37;
        prologue.aim(at);
        const head = document.querySelector(".reelHead");
        if (head.scrollWidth > head.clientWidth + 1)
          checks.push([id, "head", head.scrollWidth]);
        $("witnessOpen").click();
        const click = (i) =>
          document.querySelectorAll("[data-voice-index]")[i].click();
        click(id % 2);
        checkFit();
        click(1 - (id % 2));
        const buttons = () =>
          Array.from(document.querySelectorAll("[data-inference]"));
        function checkFit() {
          for (const selector of [
            ".wNotes",
            ".witnessPanel footer",
            ".wLeaf",
          ]) {
            const el = document.querySelector(selector),
              rect = el.getBoundingClientRect();
            if (
              rect.bottom > 807 ||
              rect.right > 1440 ||
              el.scrollWidth > el.clientWidth + 1
            )
              checks.push([id, selector, Math.round(rect.bottom)]);
            if (
              selector === ".wLeaf" &&
              rect.bottom + 4 >
                document
                  .querySelector(".witnessPanel footer")
                  .getBoundingClientRect().top
            )
              checks.push([id, "overlap", rect.bottom]);
          }
        };
        const answer = witnesses.stories[id][3];
        buttons()
          .find((el) => el.textContent !== answer)
          .click();
        if (witnesses.solved.has(id) || !document.querySelector(".wHint"))
          throw Error("false positive");
        checkFit();
        buttons()
          .find((el) => el.textContent === answer)
          .click();
        if (!witnesses.solved.has(id)) throw Error("missed decision");
        checkFit();
        $("wReturn").click();
        if (!r.paused || r.at !== at || r.witness || state !== "film")
          throw Error("position");
        prologue.close(true);
      }
      if (JSON.stringify(save) !== initial) throw Error("campaign changed");
      return checks;
    });
    await p.reload();
    await p.waitForFunction('state==="menu"');
    assert.equal(await p.evaluate(() => witnesses.solved.size), 25);
    await p.click("#readBook");
    await p.click("#filmLibrary");
    await p.click('[data-shelf="1"]');
    await p.click('[data-film="6"]');
    await p.click("#witnessOpen");
    await p.keyboard.press("1");
    await p.keyboard.press("2");
    await p.evaluate(() =>
      [...document.querySelectorAll("[data-inference]")]
        .find((b) => b.textContent === witnesses.stories[6][3])
        .click(),
    );
    await snap("witnessB");
    await p.click("#wReturn");
    await p.click("#reelExit");
    const gaps = await p.evaluate(() => {
      const old = filmReach,
        issues = {};
      let current, index;
      try {
        filmReach = function (r, side, obj, offset, final) {
          old(r, side, obj, offset, final);
          if (!final || !r.base.visible || !obj.visible) return;
          const tip = obj.localToWorld(new T.Vector3(...offset));
          const wrist = r.joints["tool" + side].getWorldPosition(
            new T.Vector3(),
          );
          const gap = tip.distanceTo(wrist);
          if (gap > 0.12)
            issues[[current, index, r.role, side].join("/")] = gap;
        };
        for (current = 0; current < reels.length; current++) {
          const stage = filmStage(reels[current]);
          for (const shot of reels[current].shots) {
            index = shot.index;
            for (let j = 0; j <= 8; j++)
              stage.show(shot, shot.start + (shot.length * j) / 8);
          }
          stage.dispose();
        }
        return issues;
      } finally {
        filmReach = old;
      }
    });
    assert.deepEqual(gaps, {});
    assert.deepEqual(errors, []);
    assert.deepEqual(result, []);
    console.log(
      "25 decisions, both branches, saved results, film resume, layout and reach in 141 shots OK",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
