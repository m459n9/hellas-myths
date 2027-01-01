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
      offline: true,
      viewport: { width: 1440, height: 810 },
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(pathToFileURL("Эллада.html").href);
    await p.waitForFunction('state==="menu"');
    await p.addScriptTag({
      content: require("./puzzle-driver.cjs").toString(),
    });
    const shot = async (n) => {
      if (process.env.SHOTS)
        await p.screenshot({ path: "/tmp/echo314" + n + ".jpg", quality: 90 });
    };
    await p.evaluate(() => {
      save.sound = false;
      window.requestAnimationFrame = () => 0;
      save.stages[8] = { step: 1, x: -17, y: 7, hp: 5 };
      enter(8, true);
      stopFilm();
      setState("field");
      window.check = (ok, s) => {
        if (!ok) throw Error(s);
      };
      window.playFrames = (n = 1) => {
        for (let i = 0; i < n && active(); i++) {
          dt = 0.04;
          t += dt;
          updateGame();
          trackShot();
          worldLife();
        }
        renderWorld();
        drawUI();
      };
      window.toPair = () => {
        for (let j = 0; j < 220; j++) {
          playFrames();
          if ($("footsteps").textContent === "◆　◆") return;
        }
        throw Error("pair not reached");
      };
      keys.add("KeyD");
      playFrames(34);
      $("callBack").click();
      check(g.echo.errors === 1 && !g.echo.pass, "wrong response");
      toPair();
    });
    await shot("listen");
    await p.keyboard.press("e");
    await p.evaluate(() => {
      check(g.echo.pass === 1, "first pair");
      enter(8, true);
      check(active() && g.echo.pass === 1, "checkpoint");
      keys.add("KeyD");
      playFrames(52);
      toPair();
      $("callBack").click();
      check(g.echo.heard === 1 && g.echo.pass === 1, "second needs two");
      toPair();
      $("callBack").click();
      check(g.echo.pass === 2, "second path");
      keys.add("KeyA");
      playFrames();
      check(p.x === g.echo.anchor.x, "no reverse");
      keys.clear();
      Object.assign(p, pos(g.actors[0].x - 1, g.actors[0].y));
      Object.assign(g.friends[0], pos(p.x - 2, p.y + 0.25));
      playFrames();
      check(state === "riddle", "maze");
      // Check the playable decision before submitting an answer.
      window.gateCheck = () => {
        check(
          g.echo.mode === "decision" && $("glance") && $("trust"),
          "gate buttons",
        );
        const box = $("riverEcho").getBoundingClientRect();
        check(box.left > 0 && box.bottom < 810 && box.right < 1440, "gate fit");
        check(
          document
            .elementFromPoint(box.left + 45, box.top + 30)
            ?.closest("button"),
          "gate target",
        );
      };
      solvePanel(true);
      check(active() && g.echo.mode === "light", "alternative");
      playFrames(46);
      check(
        state === "film" && $("speech").textContent.includes("Диодор"),
        "other account",
      );
    });
    await p.evaluate(()=>{
      trackShot();renderWorld();
      check($("source").textContent.includes("Диодор"),"source");
      check(dist(p,g.friends[0])>2&&dist(p,g.actors[0])>2.5,"staging");
    });
    await p.waitForTimeout(370);
    await shot("light");
    await p.evaluate(() => {
      nextLine();
      check(
        $("speech").textContent.includes("вообразили"),
        "source distinction",
      );
      nextLine();
      check(state === "film" && scene?.plate, "return to album");
      stopFilm();
      titleScreen();
      enter(8, true);
      check(
        state === "riddle" && $("puzzleCard").classList.contains("solved"),
        "resume solved maze",
      );
      $("puzzleOK").click();
      playFrames();
      gateCheck();
    });
    await shot("choice");
    await p.keyboard.press("e");
    assert(
      await p.evaluate(
        () => state === "film" && !!scene?.plate && !$("riverEcho"),
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      "Eurydice · sound off, false cue, checkpoint, trust, alternate scene, gate reload and glance OK",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
