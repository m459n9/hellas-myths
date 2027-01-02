const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const p = await b.newPage({
    viewport: { width: 1440, height: 810 },
    offline: true,
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (x) => errors.push(x.message));
  p.on("request", (r) => {
    if (/^https?:/.test(r.url())) errors.push("network");
  });
  try {
    p.setDefaultTimeout(13500);
    await p.goto(pathToFileURL(process.env.HELLAS_GAME || "Эллада.html").href);
    const menu = () => p.waitForFunction('state==="menu"');
    const shot = async (name) => {
      if (process.env.SCREEN317)
        await p.screenshot({ path: "/tmp/n317-" + name + ".jpg", quality: 80 });
    };
    const data = () => p.evaluate("save.nightQuests");
    await menu();
    await p.click("#readBook");
    await p.click("#plan");
    await p.locator("[data-night-task]").last().click();
    assert.equal(await p.evaluate("state"), "night");
    await p.click("#nHint");
    await p.click("#nHint");
    await p.click('[data-na="0"]');
    await p.click('[data-na="3"]');
    const old = await data();
    assert.equal(old[0].run.moves.length, 1);
    await p.reload();
    await menu();
    await p.click("#readBook");
    await p.click("#plan");
    await p.locator("[data-night-task]").last().click();
    assert.deepEqual(await data(), old);
    await p.keyboard.press("Backspace");
    assert.equal((await data())[0].run.moves.length, 0);
    let inputs = 0;
    for (let i = 0; i < 12; i++) {
      await p.click('[data-night="' + i + '"]');
      for (let level = 0; level < 3; level++) {
        const label = i + "." + level;
        const result = await p.evaluate(
          async ([i, l]) => {
            const o = nightBoard(i, l),
              path = o.solve(o.start),
              end = path.reduce(o.change, o.start);
            if (!o.won(end) || o.won(o.start)) throw Error("board " + [i, l]);
            await Promise.all(
              [...document.querySelectorAll("#nightMain img")].map((a) =>
                a.decode(),
              ),
            );
            if (
              document
                .getElementById("nightMain")
                .textContent.includes("undefined")
            )
              throw Error("text");
            const overflow = [
              ...document.querySelectorAll("#nightMain aside,#nBoard,.nTable"),
            ]
              .filter(
                (el) =>
                  el.scrollHeight > el.clientHeight + 2 ||
                  el.scrollWidth > el.clientWidth + 2,
              )
              .map((x) => [
                x.className,
                x.scrollHeight,
                x.clientHeight,
                x.scrollWidth,
                x.clientWidth,
              ]);
            return { path, overflow };
          },
          [i, level],
        );
        if (result.overflow.length)
          console.log("layout", label, result.overflow);
        if (process.env.SCREEN317 && (level === 2 || level === 0))
          await shot(label);
        if (i === 5) {
          await p.click("#nSlow");
          for (let j of result.path) {
            await p.waitForFunction((c) => {
              const needle = +$("nNeedle").style.left.replace("%", "") / 100;
              return Math.abs(needle - c) < 0.035;
            }, [0.47, 0.59, 0.37][level]);
            await p.keyboard.press("Space");
            inputs++;
          }
        } else {
          if (i === 8)
            await p.waitForFunction('!document.querySelector(".nForm.reveal")');
          inputs += await p.evaluate(
            ([i, l, path]) => {
              const spec = nightBoard(i, l);
              let n = 0;
              function press(j) {
                const el = document.querySelector('[data-na="' + j + '"]');
                if (!el || el.disabled) throw Error("button " + [i, l, j]);
                el.click();
                n++;
              }
              for (let a of path) {
                if (spec.pair) {
                  press(Math.floor(a / 10));
                  press(a % 10);
                } else if (spec.arrows) {
                  window.dispatchEvent(
                    new KeyboardEvent("keydown", {
                      code: ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"][
                        a
                      ],
                    }),
                  );
                  n++;
                } else press(a);
              }
              return n;
            },
            [i, level, result.path],
          );
        }
        assert.ok(await p.locator("#nNext").count(), label);
        await p.click("#nNext");
      }
      await shot("end" + i);
      assert.ok(await p.locator("#nReturn").count());
      const fit = await p.evaluate(
        'document.querySelector(".nEnding").scrollHeight<=document.querySelector(".nEnding").clientHeight+2',
      );
      if (!fit) console.log("layout end", i);
      console.log("evening", i + 1, inputs);
    }
    assert.equal(
      await p.evaluate(
        "Object.values(save.nightQuests).filter(x=>x.cleared===3).length",
      ),
      12,
    );
    assert.equal(await p.evaluate("save.done.length"), 0);
    assert.ok(await p.evaluate("save.pace.nights[8]>8"));
    await p.click("#nReturn");
    assert.equal(await p.evaluate("state"), "itinerary");
    await p.reload();
    await menu();
    assert.equal(
      await p.evaluate(
        "Object.values(save.nightQuests).filter(x=>x.cleared===3).length",
      ),
      12,
    );
    await p.evaluate('enter(10);stopFilm();tell("@recall")');
    await shot("rec");
    await p.click("#playNight");
    await p.click("#nReplay");
    await p.keyboard.press("Escape");
    assert.equal(await p.evaluate("state"), "film");
    assert.deepEqual(errors, []);
    await p.goto(
      pathToFileURL(process.env.HELLAS_BOOK || "Книга Эллады.html").href +
        "#night-11",
    );
    await p.waitForSelector("#night-11[open]");
    assert.equal(await p.locator("details.nightRead").count(), 12);
    assert.equal(await p.locator(".atlas").count(), 203);
    console.log(
      "36 trials, 12 conclusions, undo, input, real-time movement, timer, save, replay, recap and reader OK",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
