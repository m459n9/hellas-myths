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
    page.on("pageerror", (e) => errors.push(e.stack || e.message));
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    await page.goto(
      pathToFileURL(process.env.HELLAS_GAME || "Эллада.html").href,
    );
    await page.waitForFunction('state==="menu"');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      save.sound = false;
      dt = 0.02;
      window.check = (ok, what) => {
        if (!ok) throw new Error(what);
      };
      window.press = (code) => {
        for (const e of ["keydown", "keyup"])
          window.dispatchEvent(
            new KeyboardEvent(e, { code, cancelable: true }),
          );
      };
    });

    await page.evaluate(() => {
      contents();
      $("arenaPlay").click();
    });
    await page.click("#cpu"); // local versus
    await page.click("#duelGo");
    await page.evaluate(() => {
      window.advance = (n) => {
        for (let j = 0; j < n; j++) {
          t += 0.01;
          arena.step(0.01);
        }
      };
      window.fighters = () => arena.match.pair;
      advance(270);
    });
    await page.keyboard.down("d");
    await page.keyboard.down("ArrowLeft");
    await page.evaluate(() => advance(38));
    await page.keyboard.up("d");
    await page.keyboard.up("ArrowLeft");
    await page.keyboard.press("j");
    await page.evaluate(() => {
      advance(18);
      const [a, b] = fighters();
      check(b.damage === 9 && a.damage === 0, "keyboard strike");
      press("Escape");
      const time = arena.match.time;
      advance(150);
      check(arena.match.paused && time === arena.match.time, "pause");
      press("Escape");
      advance(35);
      press("ArrowUp");
      advance(15);
      press("ArrowUp");
      advance(25);
      check(b.jumps === 2 && b.y > 3, "double jump");
      window.roster = () => {
        if (arena.match) {
          if (!arena.match.over) press("Escape");
          $("returnRoster").click();
        }
      };
      roster();
    });
    const powers = await page.evaluate(() => {
      const results = [];
      for (let i = 0; i < divinity.list.length; i++) {
        document.querySelector('[data-god="' + i + '"]').click();
        document.querySelector('[data-hall="' + (i % 3) + '"]').click();
        $("duelGo").click();
        advance(270);
        const [a, b] = fighters(),
          id = a.id;
        check(
          a.rig.role === id && Number.isFinite(a.rig.joints.head.rotation.x),
          "rig " + id,
        );
        a.x = -1.44;
        b.x = id === "love" ? 4.22 : 1.44;
        press("KeyK");
        if (id === "athena") {
          a.x = -1;
          b.x = 1;
          press("Comma");
        }
        advance(25);
        arena.frame();
        if (id === "hunt") check(arena.match.shots.length === 3, "arrow count");
        if (id === "dead") check(a.hide > 0, "vanish");
        if (id === "kore") {
          check(!!a.anchor, "seed");
          advance(52);
          a.x = -8;
          press("KeyK");
          check(!a.anchor && a.x > -2, "recall");
        }
        advance(id === "zeus" ? 63 : 47);
        if (id === "dead") check(a.x > b.x && !a.hide, "reappear");
        else if (id === "queen") check(b.sleep > 0, "sleep");
        else if (id === "grain") check(b.root > 0, "root");
        else if (id === "love") check(b.x < 1, "charm");
        else if (id !== "kore") check(b.damage > 0, "no damage " + id);
        check(a.cd > 0 && Number.isFinite(a.x + b.y), "cooldown " + id);
        results.push(id);
        roster();
      }
      return results;
    });
    assert.equal(powers.length, 14);
    const outcome = await page.evaluate(() => {
      // Return to normal CPU, win both stocks through actual charged attacks.
      $("cpu").click();
      $("cpu").click();
      document.querySelector('[data-god="0"]').click();
      const original = localStorage.getItem("hellas-journey-2");
      $("duelGo").click();
      fighters()[1].brain = 10;
      advance(265);
      const [a, b] = fighters();
      for (let i = 0; i < 2; i++) {
        Object.assign(a, { x: 5.4, move: 0 });
        Object.assign(b, { x: 7, brain: 10, guard: 0, damage: 128, move: 0 });
        press("KeyL");
        advance(115);
        check(
          b.lives === 1 - i,
          "stock " +
            [
              i,
              a.x,
              a.y,
              b.x,
              b.y,
              b.damage,
              a.cd,
              b.guard,
              b.hide,
              b.action?.n,
              a.stun,
              a.sleep,
            ],
        );
        if (!i) {
          b.brain = 10;
          advance(176);
          check(b.damage === 0, "respawn");
        }
      }
      const logged = JSON.parse(localStorage.getItem("hellas-arena-1"));
      check(
        arena.match.over && arena.match.winner === a && logged.zeus === 1,
        "match result",
      );
      $("nextRound").click();
      advance(270);
      advance(1800);
      check(
        arena.match.pair[0].damage || arena.match.pair[0].lives < 2,
        "CPU must fight",
      );
      roster();
      $("goBook").click();
      check(state === "contents" && !arena.match, "cleanup");
      return original === localStorage.getItem("hellas-journey-2");
    });
    assert(outcome);
    await page.reload();
    await page.waitForFunction('state==="menu"');
    assert.equal(
      await page.evaluate(
        () => JSON.parse(localStorage.getItem("hellas-arena-1")).zeus,
      ),
      1,
    );
    console.log(
      "Offline arena · 14 powers, 3 stages, keyboard, jumps, parry, pause, CPU, stocks and score OK",
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
