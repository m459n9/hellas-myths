"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  vm = require("node:vm");
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const steps = {
  hyacinth: [0, 0, 0, 3, 3, 3, 4],
  daphne: [1, 3],
  asclepius: [
    1, 1, 1, 5, 5, 5, 4, 4, 4, 8, 13, 13, 13, 10, 10, 10, 2, 2, 2, 7, 11,
  ],
  semele: [1, 3, 0, 4, 2],
  lycurgus: [0, 2, 5],
  agave: [0, 2, 2, 3, 3, 3, 4],
  cecrops: [1, 8, 10, 17, 24],
  erichthonius: [2, 2, 2, 1, 2, 1, 1, 1, 1, 0, 0, 0, 3],
  erechtheus: [0, 1, 1, 3, 2, 4],
  hypsipyle: [0, 1, 0, 0, 1, 1, 0, 1, 1],
  absyrtus: [1, 4, 5],
  glauce: [3, 1, 4, 2, 0],
  eriphyle: [3, 0, 2, 1, 0],
  alcmaeon: [4, 8, 8, 8, 5, 1, 1, 1, 2, 7, 7, 7, 10, 14, 14, 14],
  callirrhoe: [4, 1, 2, 0, 3],
  memnon: [0, 1, 3, 4],
  philoctetes: [1, 1, 1, 1, 2, 2, 2, 4],
  cassandra: [2, 3, 5],
  idomeneus: [1, 4, 5, 6],
  menelaus: [6, 3, 0, 5, 2, 1, 4],
};
const { fates, fateBoard } = vm.runInNewContext(
  fs.readFileSync("fates.js", "utf8") +
    "\n" +
    fs.readFileSync("fateBoards.js", "utf8") +
    ";({fates,fateBoard})",
  { file: (x) => x, afterPortrait: (x) => x },
);
assert.deepEqual(
  Object.keys(steps),
  Array.from(fates, (f) => f.id),
);
assert.equal(new Set(fates.map((f) => fateBoard(f.id).kind)).size, 13);
for (const f of fates) {
  const b = fateBoard(f.id);
  const plan = steps[f.id];
  assert.equal(!!b.won(b.start), false);
  assert.ok(b.won(plan.reduce(b.move, b.start)), f.id);
  // Check hints after both a good move and a detour from the opening.
  for (const match of b.view(b.start).matchAll(/data-move="(\d+)"[^>]*>/g)) {
    if (match[0].includes("disabled")) continue;
    let s = b.move(b.start, Number(match[1]));
    for (let j = 0; j < 70 && !b.won(s); j++) {
      const [a, text] = b.help(s);
      assert.ok(
        text && !text.includes("undefined") && a != null,
        f.id + " clue",
      );
      s = b.move(s, a);
    }
    assert.ok(b.won(s), f.id + " detour");
  }
}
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
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 240)));
  p.on("request", (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url().slice(0, 120));
  });
  p.setDefaultTimeout(15000);
  const menu = () => p.waitForFunction('state==="menu"');
  const open = async () => {
    await menu();
    await p.click("#readBook");
    await p.click("#openFates");
  };
  const shot = async (key) => {
    if (process.env.SCREEN318)
      await p.screenshot({ path: "/tmp/f318-" + key + ".jpg", quality: 81 });
  };
  try {
    await p.goto(pathToFileURL(process.env.HELLAS_GAME || "Эллада.html").href);
    await open();
    await p.waitForFunction(
      'Array.from(document.querySelectorAll(".fShelf img")).length===20&&Array.from(document.querySelectorAll(".fShelf img")).every(el=>el.naturalWidth>0)',
    );
    await shot("all");
    const start = await p.evaluate(() => {
      save.atlas = { 0: -1, 202: 1 };
      write();
      return JSON.stringify([save.index, save.stages, save.done]);
    });
    await p.click('[data-fate="hyacinth"]');
    await p.click("#fHelp");
    await p.click("#fHelp");
    assert.equal(await p.locator(".fSuggest").getAttribute("data-move"), "0");
    await p.click('[data-move="0"]');
    await p.reload();
    await open();
    await p.click('[data-fate="hyacinth"]');
    assert.deepEqual(await p.evaluate("save.fates.hyacinth.moves"), [0]);
    await p.keyboard.press("Backspace");
    assert.ok(await p.locator("#fUndo").isDisabled());
    await p.click('[data-move="4"]');
    assert.match(await p.innerText("#fBoard"), /Промах/);
    await p.click("#fReset");
    let k = 0;
    for (const f of fates) {
      if (k++) await p.locator('.fDots [data-fate="' + f.id + '"]').click();
      await p.locator(".fLandscape img").evaluate((img) => img.decode());
      if (
        [
          "cecrops",
          "agave",
          "eriphyle",
          "hypsipyle",
          "daphne",
          "idomeneus",
        ].includes(f.id)
      )
        await shot(f.id);
      const res = await p.evaluate(
        ([id, path]) => {
          function layout(keys) {
            for (const q of keys) {
              const el = document.querySelector(q);
              if (
                !el ||
                el.scrollHeight > el.clientHeight + 2 ||
                el.scrollWidth > el.clientWidth + 2
              )
                throw Error(
                  "Overflow " +
                    id +
                    " " +
                    q +
                    " " +
                    (el?.scrollHeight - el?.clientHeight),
                );
            }
          }
          layout([".fIntroText", "#fBoard", "#fTable", "#fateStage"]);
          for (const a of path) {
            const b = document.querySelector('[data-move="' + a + '"]');
            if (!b || b.disabled) throw Error(id + " action " + a);
            if (["hypsipyle", "erichthonius"].includes(id) && a < 4)
              window.dispatchEvent(
                new KeyboardEvent("keydown", {
                  code: ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"][a],
                }),
              );
            else b.click();
          }
          if (
            !fatePlay.done(id) ||
            !$("fRead") ||
            /Промах|Порядок нарушен|Убери один/.test($("fBoard").textContent)
          )
            throw Error(id + " end");
          $("fRead").click();
          layout([".fOutcome", "#fTable"]);
          return $("fTable").innerText;
        },
        [f.id, steps[f.id]],
      );
      assert.ok(
        res.includes(f.end) && res.includes(f.echo) && res.includes(f.source),
        f.id,
      );
      if (f.id === "hyacinth") await shot("ending");
    }
    assert.equal(await p.evaluate("fatePlay.total()"), 20);
    await p.click("#fReplay");
    await p.click('[data-move="6"]');
    await p.click('[data-move="3"]');
    await p.keyboard.press("Escape");
    assert.equal(await p.evaluate("state"), "contents");
    await p.reload();
    await open();
    await p.click('[data-fate="menelaus"]');
    assert.deepEqual(await p.evaluate("save.fates.menelaus.moves"), [6, 3]);
    assert.equal(await p.evaluate("fatePlay.total()"), 20);
    await p.click("#fRead");
    await p.click("#fateExit");
    assert.deepEqual(await p.evaluate("save.atlas"), { 0: -1, 202: 1 });
    assert.equal(
      await p.evaluate("JSON.stringify([save.index,save.stages,save.done])"),
      start,
    );
    await p.click("#allMyths");
    await p.fill("#aSearch", "Идоменей");
    await p.click("#aFate");
    await p.keyboard.press("Escape");
    assert.deepEqual(
      await p.evaluate('[state,$("overlay").hidden,$("aSearch").value]'),
      ["roads", true, "Идоменей"],
    );
    await p.evaluate("roads.close();contents();itinerary.open(5)");
    await p
      .locator("[data-night-task]")
      .filter({ hasText: "Гипсипила" })
      .click();
    await p.click("#fateExit");
    assert.equal(await p.evaluate("state"), "itinerary");
    await p.evaluate("contents();library(0,13)");
    await p.locator(".fateLink").first().click();
    await p.keyboard.press("Escape");
    assert.equal(await p.evaluate("state"), "library");
    await p.evaluate("library(4,0)");
    await p.fill("#godSearch", "Эрихтоний");
    await p.click(".godPage .fateLink");
    assert.equal(await p.evaluate("fatePlay.current()"), "erichthonius");
    await p.click("#fateExit");
    await p.click("#godKin");
    await p.click(".kinCard .fateLink");
    assert.equal(await p.evaluate("fatePlay.current()"), "erichthonius");
    await p.click("#fateExit");
    assert.equal(await p.evaluate("state"), "library");
    await p.evaluate('titleScreen();enter(13);stopFilm();tell("@recall")');
    await shot("recap");
    await p.click("#toFates");
    assert.equal(await p.locator(".fDots button").count(), 4);
    await p.keyboard.press("Escape");
    assert.equal(await p.evaluate("state"), "film");
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(
      pathToFileURL(process.env.HELLAS_BOOK || "Книга Эллады.html").href +
        "#fate-hyacinth",
    );
    await p.waitForSelector("#fate-hyacinth[open]");
    assert.equal(await p.locator("details.fateRead").count(), 20);
    assert.equal(await p.locator("details.atlas").count(), 223);
    assert.equal(
      await p.evaluate(`[...document.querySelectorAll(".fateRead")].every(el=>{
     el.open=true;return el.scrollWidth<=el.clientWidth+1&&el.querySelectorAll(".related a").length===2
   })`),
      true,
    );
    assert.deepEqual(errors, []);
    console.log(
      "20 tales, 13 mechanics, all endings, hints, save, replay, chapters, recap, atlas, itinerary, mobile reader offline OK",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(
    e.message.slice(0, 370),
    e.stack
      .split("\n")
      .filter((t) => t.includes("fates.cjs"))
      .slice(-2),
  );
  process.exitCode = 1;
});
