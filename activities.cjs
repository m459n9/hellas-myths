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
      viewport: { width: 1200, height: 675 },
      offline: true,
    });
    const errors = [];
    page.on("pageerror", (e) => {
      if (errors.length < 3) console.log(e.stack.slice(0, 400));
      errors.push(e.message);
    });
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 200));
    });
    page.setDefaultTimeout(12000);
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    await page.click("#newGame");
    await page.click("#freeWalk");
    await page.waitForFunction('wander.status.mode==="walk"');
    const shot = async (n) => {
      if (process.env.SHOTS) {
        await page.waitForTimeout(410);
        await page.screenshot({ path: "/tmp/ww" + n + ".jpg", quality: 93 });
      }
    };
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      save.sound = false;
      window.tick = (n, draw = false) => {
        const original = renderer.render;
        try {
          renderer.render = () => {};
          for (let i = 0; i < n; i++) {
            dt = 0.05;
            t += dt;
            if (draw && i === n - 1) renderer.render = original;
            roads.frame();
          }
        } finally {
          renderer.render = original;
        }
      };
      window.visit = (kind) => {
        const s = wander.status;
        const p = s.props.find((pr) => pr.k === kind);
        if (!p) throw Error("Missing " + kind);
        wander.map(p.i);
        $("things").click();
        const pin = document.querySelector('[data-goal="' + p.id + '"]');
        if (!pin) throw Error("No map pin for " + kind);
        pin.click();
        if (wander.status.goal !== p) throw Error("Wrong pin");
        let ok = false;
        for (let n = 0; n < 32 && !ok; n++) {
          const a = p.baseRot + (Math.PI * n) / 16,
            d = p.r + 1.7;
          const x = p.x + d * Math.sin(a),
            z = p.z + d * Math.cos(a);
          if (!s.blocked(x, z, 0.35)) {
            s.h.x = x;
            s.h.z = z;
            ok = true;
          }
        }
        if (!ok) throw Error("Unreachable " + p.id);
        tick(3);
        wander.key("KeyE");
        tick(25, true);
        if (wander.status.mode !== "detail")
          throw Error("Failed to inspect " + kind);
        window.current = p;
      };
    });
    console.log(
      await page.evaluate(() => {
        const props = wander.status.props;
        if (new Set(props.map((p) => p.id)).size !== props.length)
          throw Error("prop id collision");
        return [
          props.length,
          props.reduce((a, p) => {
            a[p.k] = (a[p.k] || 0) + 1;
            return a;
          }, {}),
        ];
      }),
    );
    await page.evaluate(() => {
      // Deliberately stand between a story stop and a workshop.
      const w = wander.status;
      for (const p of w.props.filter((p) => !p.locked)) {
        const s = w.stops.find((s) => Math.hypot(s.x - p.x, s.z - p.z) < 6.1);
        if (!s) continue;
        const x = (s.x + p.x) / 2,
          z = (s.z + p.z) / 2;
        if (w.blocked(x, z, 0.15)) continue;
        w.h.x = x;
        w.h.z = z;
        tick(1);
        if (!wander.status.nearest || !wander.status.extra) continue;
        wander.key("KeyX");
        if (wander.status.mode !== "detail")
          throw Error("Could not inspect secondary object");
        wander.key("Escape");
        wander.map(0);
        $("things").click();
        return;
      }
      throw Error("No mixed interaction tested");
    });
    await shot("things");
    await page.evaluate(() => {
      wander.walk();
      visit("figStall");
      wander.key("Digit2");
      tick(20, true);
    });
    await shot("market");
    await page.evaluate(() => {
      if (save.explore.crafts[current.id]) throw Error("Premature victory");
      wander.key("Digit2");
      let mask = 0;
      for (let i = 1; i < 32; i++) {
        const sum = [1, 3, 5, 7, 9].reduce(
          (s, v, j) => s + v * ((i >> j) & 1),
          0,
        );
        if (sum === current.target) {
          mask = i;
          break;
        }
      }
      for (let j = 0; j < 5; j++)
        if ((mask >> j) & 1) wander.key("Digit" + (1 + j));
      if (!mask || save.explore.crafts[current.id] !== mask)
        throw Error("Balance");
      tick(25, true);
    });
    await shot("wonMarket");
    await page.evaluate(() => {
      if ($("pinStory").offsetHeight === 0) throw Error("No follow-up");
      wander.key("KeyF");
      if (wander.status.goal?.i !== current.i || wander.status.mode !== "walk")
        throw Error("No local clue pin");
      visit("tripod");
      for (let j = 0; j < 5; j++) wander.key("KeyE");
      if (current.heat !== 0 || save.explore.crafts[current.id])
        throw Error("Overheating failed");
      for (let j = 0; j < 3; j++) wander.key("KeyE");
      tick(24);
      wander.key("KeyE");
      tick(3, true);
    });
    await shot("bowl");
    await page.evaluate(() => {
      for (let j = 0; j < 60; j++) {
        if (current.heat < 51) wander.key("KeyE");
        tick(1);
      }
      if (!save.explore.crafts[current.id]) throw Error("Flame failed");
      wander.key("Escape");
      visit("watchShield");
      if (!document.querySelector("[data-tool]").disabled)
        throw Error("Early input");
    });
    await shot("shield");
    await page.evaluate(() => {
      const notes = [];
      for (let j = 0; j < 112; j++) {
        if (current.struck === t) notes.push(current.side + 2);
        tick(1);
      }
      if (notes.length < 4) throw Error("Missing strikes");
      wander.key("Digit" + ((notes[0] % 3) + 1));
      if (!$("workStatus").textContent.includes("Сбит"))
        throw Error("Accepted mismatch");
      for (const n of notes) wander.key("Digit" + n);
      if (!save.explore.crafts[current.id]) throw Error("Signal failed");
      wander.key("Escape");
      wander.map(7, true);
      if (document.querySelector('[data-goal*=":altar:"]'))
        throw Error("Early unlock");
      save.explore.done[7] = true;
      visit("altar");
    });
    await shot("altar");
    await page.evaluate(() => {
      wander.key("Escape");
      visit("stoneSeat");
      if (!$("pinStory").offsetHeight) throw Error("No reading");
    });
    await shot("seat");
    await page.keyboard.press("Escape");
    await page.reload();
    await page.waitForFunction('state==="menu"');
    await page.click("#start");
    await page.waitForFunction('wander.status.mode==="walk"');
    assert.equal(
      await page.evaluate(() => Object.keys(save.explore.crafts).length),
      3,
    );
    assert.ok(
      await page.evaluate(
        () => wander.status.props.find((p) => p.k === "tripod").heat > 0,
      ),
    );
    const order = await page.evaluate(() => {
      roads.close();
      enter(0);
      stopFilm();
      beatNo = 1;
      loadStage();
      stopFilm();
      setState("field");
      succeed("");
      if (!scene?.plate) throw Error("Missing illustration");
      nextLine(true);
      const bad = (midTurns["0:1"][3] + 1) % 3;
      document.querySelector('.choice[data-i="' + bad + '"]').click();
      return save.stages[0].turn.order;
    });
    await page.click("#turnHome");
    await page.reload();
    await page.waitForFunction('state==="menu"');
    await page.click("#start");
    await page.waitForSelector("#turnHome");
    assert.deepEqual(
      await page.evaluate(() => save.stages[0].turn.order),
      order,
    );
    assert.equal(await page.locator(".choice.miss:disabled").count(), 1);
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("#turnNext").isHidden(), true);
    await page.evaluate(() =>
      document
        .querySelector('.choice[data-i="' + midTurns["0:1"][3] + '"]')
        .click(),
    );
    await shot("turn");
    await page.keyboard.press("Enter");
    assert.equal(await page.evaluate(() => beatNo), 2);
    assert.deepEqual(errors, []);
    console.log("Passed market, coals, shield, reload and campaign checkpoint");
  } finally {
    await browser.close();
  }
})();
