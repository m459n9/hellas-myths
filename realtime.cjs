// A wall-clock check using a new offline profile. No speech skipping,
// accelerated steps, manual clock injection or chapter selection.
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
      viewport: { width: 1280, height: 720 },
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    await p.goto(pathToFileURL(process.argv[2] || "Эллада.html").href);
    await p.waitForFunction('state==="menu"');
    await p.click("#newGame");
    await p.click("#campaignMode");
    await p.waitForFunction("prologue.active()&&!prologue.waiting()");
    const summary = () =>
      p.evaluate(() => ({
        seconds: pace.summary().active,
        film: pace.summary().totals[1],
        position: prologue.status?.at,
      }));
    const duration = await p.evaluate(() => prologue.status.film.duration);
    await p.waitForTimeout(2750);
    await p.keyboard.press("Space");
    await p.waitForFunction("prologue.waiting()");
    const paused = await summary();
    await p.waitForTimeout(3500);
    const after = await summary();
    assert.equal(paused.seconds, after.seconds);
    assert.equal(paused.position, after.position);
    console.log("Pause excluded", paused);
    await p.keyboard.press("Space");
    await p.waitForFunction("!prologue.active()", null, {
      timeout: (duration + 32) * 1000,
    });
    const totals = await summary();
    console.log("Opening uncut", duration, "s · measured", totals.film, "s");
    assert.ok(Math.abs(totals.film - duration) < 2.5);
    await p.reload();
    await p.waitForFunction('state==="menu"');
    const loaded = await summary();
    assert.ok(loaded.film >= totals.film - 0.4);
    assert.deepEqual(errors, []);
    console.log("Real-time offline film, pause and reload OK");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
