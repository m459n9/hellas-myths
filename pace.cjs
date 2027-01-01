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
      viewport: { width: 1280, height: 720 },
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(pathToFileURL("Эллада.html").href);
    await p.waitForFunction('state==="menu"');
    await p.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      save.played = 125;
      save.stages[0] = { step: 0, x: 0, y: 0, hp: 5 };
      const check = (ok, s) => {
        if (!ok) throw Error(s + " " + JSON.stringify(pace.summary()));
      };
      let now = performance.now(),
        focused = true,
        hidden = false;
      Object.defineProperty(performance, "now", { value: () => now });
      Object.defineProperty(document, "hasFocus", { value: () => focused });
      Object.defineProperty(document, "hidden", { get: () => hidden });
      function run(mode, seconds) {
        setState(mode);
        window.dispatchEvent(new Event("pointermove"));
        pace.clock();
        for (let j = 0; j < seconds; j++) {
          now += 1000;
          pace.clock();
        }
      }
      for (const s of [
        "menu",
        "pause",
        "map",
        "info",
        "settings",
        "lost",
        "itinerary",
        "journal",
      ])
        run(s, 5);
      run("field", 11);
      focused = false;
      run("field", 10);
      focused = true;
      hidden = true;
      run("field", 10);
      hidden = false;
      run("field", 80);
      run("film", 14);
      run("hands", 16);
      run("riddle", 4);
      run("roads", 11);
      run("variants", 9);
      g = { replay: true };
      run("field", 17);
      standaloneScene = "wreath";
      run("field", 13);
      standaloneScene = false;
      now += 61000;
      pace.clock();
      const s = pace.summary();
      check(
        s.first === 105 &&
          s.totals.join(",") === "71,14,20" &&
          s.data.extra === 20 &&
          s.data.replay === 17 &&
          s.active === 142 &&
          s.earlier === 125,
        "clock",
      );
      journal.flush();
      journal.open();
      $("store1").click();
      pace.reset();
      check(pace.summary().active === 0 && save.played === 267, "fresh");
      const saved = JSON.parse(localStorage.getItem("hellas-slot-1-1")).data;
      check(
        saved.pace.parts[0].join(",") === "71,14,20" && saved.played === 267,
        "slot",
      );
      save = saved;
      write();
      titleScreen();
      $("readBook").click();
      $("plan").click();
      $("nightClock").click();
      check(
        document.querySelectorAll(".timeScroll tbody tr").length === 25,
        "act count",
      );
      $("timeReport").click();
      check(
        $("timeText").value.includes("02 мин 22 с") && !$("timeText").hidden,
        "report",
      );
    });
    await p.keyboard.press("Escape");
    assert.equal(await p.evaluate(() => state), "itinerary");
    await p.reload();
    await p.waitForFunction('state==="menu"');
    assert.equal(await p.evaluate(() => pace.summary().active), 142);
    await p.click("#settings");
    await p.click("#slots");
    await p.click("#slotClock");
    assert(
      await p.evaluate(() => {
        let a = document.querySelector(".journeyTime").getBoundingClientRect();
        return a.top >= 0 && a.bottom <= innerHeight + 1;
      }),
    );
    await p.click("#timeBack");
    assert.equal(await p.evaluate(() => state), "journal");
    assert.deepEqual(errors, []);
    console.log(
      "Timing · first pass, replays, focus, idle, reload, manual save, report OK",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
