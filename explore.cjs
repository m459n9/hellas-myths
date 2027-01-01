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
    await page.mouse.move(625, 326);
    await page.mouse.down();
    await page.mouse.move(724, 345, { steps: 4 });
    await page.mouse.up();
    assert.ok(await page.evaluate(() => Math.abs(wander.status.turn) > 0.2));
    await page.mouse.wheel(0, -270);
    await page.waitForFunction("wander.status.zoom<9.5");
    await page.keyboard.press("KeyF");
    await page.keyboard.down("KeyD");
    await page.waitForFunction("wander.status.h.x>.5");
    await page.keyboard.up("KeyD");
    await page.keyboard.press("m");
    await page.click('[data-area="0"]');
    await page.click("#goNow");
    await page.keyboard.press("Space");
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      save.sound = false;
    });
    await page.waitForTimeout(210);
    const results = await page.evaluate(() => {
      const draw = renderer.render.bind(renderer);
      renderer.render = () => {};
      const checked = [],
        chaptersSeen = new Set();
      const tick = () => {
        t += 0.05;
        dt = 0.05;
        roads.frame();
      };
      // Only the test pilot plans paths. The application receives directional keys.
      const { round, hypot } = Math,
        land = wander.status,
        h = land.h,
        D = (a, b) => hypot(a.x - b.x, a.z - b.z);
      // A* on a one-metre grid. Diagonal steps must have space on both sides.
      function find(from, to, dist) {
        const key = (x, z) => (x + 114) * 229 + z + 114;
        const pass = new Map(),
          seen = new Map(),
          heap = [];
        function safe(x, z) {
          const k = key(x, z);
          if (!pass.has(k)) pass.set(k, !land.blocked(x, z, 0.37));
          return pass.get(k);
        }
        function push(p) {
          let idx = heap.length;
          heap.push(p);
          while (idx > 0) {
            let parent = (idx - 1) >> 1;
            if (heap[parent].f <= p.f) break;
            heap[idx] = heap[parent];
            idx = parent;
          }
          heap[idx] = p;
        }
        function pop() {
          const p = heap[0],
            last = heap.pop();
          if (heap.length) {
            let i = 0;
            while (i * 2 + 1 < heap.length) {
              let child = i * 2 + 1;
              if (heap[child + 1]?.f < heap[child].f) child++;
              if (last.f <= heap[child].f) break;
              heap[i] = heap[child];
              i = child;
            }
            heap[i] = last;
          }
          return p;
        }
        const root = { x: round(from.x), z: round(from.z), g: 0, f: 0 };
        push(root);
        while (heap.length) {
          let p = pop();
          if (p.closed) continue;
          p.closed = true;
          if (D(p, to) <= dist && (p.prev || D(from, to) < dist + 0.2)) {
            const path = [];
            while (p.prev) {
              path.push({ x: p.x, z: p.z });
              p = p.prev;
            }
            return path.reverse();
          }
          for (let i = -1; i <= 1; i++)
            for (let j = -1; j <= 1; j++) {
              if (!i && !j) continue;
              const x = p.x + i,
                z = p.z + j,
                k = key(x, z),
                g = p.g + (i && j ? 1.414 : 1);
              const old = seen.get(k);
              if (
                (old && old.g <= g) ||
                !safe(x, z) ||
                (i && j && p.prev && (!safe(x, p.z) || !safe(p.x, z)))
              )
                continue;
              if (old) old.closed = true;
              const n = {
                x,
                z,
                g,
                f: g + hypot(x - to.x, z - to.z) * 1.04,
                prev: p,
              };
              seen.set(k, n);
              push(n);
            }
        }
        return null;
      }

      const go = (id, to = land.stops[id], range = 3.21) => {
        const path = find(h, to, range);
        if (!path) throw Error("No path to " + id);
        const start = { x: h.x, z: h.z };
        tick();
        tick();
        if (D(start, h) > 0) throw Error("Unexpected movement");
        for (const pt of path) {
          for (let n = 0; D(pt, h) > 0.22; n++) {
            if (n > 10)
              throw Error(
                "Stuck " +
                  id +
                  " at " +
                  [h.x, h.z, pt.x, pt.z, wander.status.turn],
              );
            const dx = pt.x - h.x,
              dz = pt.z - h.z;
            if (Math.abs(dx) > 0.15) wander.key(dx > 0 ? "KeyD" : "KeyA");
            if (Math.abs(dz) > 0.15) wander.key(dz > 0 ? "KeyS" : "KeyW");
            tick();
            keys.clear();
          }
        }
      };
      function solve(id) {
        const move = (v) => {
          const b = document.querySelector('[data-move="' + v + '"]');
          if (!b) throw Error("Action " + v + " in " + id);
          b.click();
        };
        if (wander.status.mode !== "trial") throw Error("No trial " + id);
        $("trialHint").click();
        if (document.querySelector(".trialCard").offsetHeight > 780)
          throw Error("Trial overflow " + id);
        const seq = {
          2: "010230101",
          5: "0001",
          10: "01110011010",
          15: "512340",
          19: "743014763478",
          23: "025202",
          27: "00011123033221003011",
        };
        if ([2, 10, 27].includes(id)) {
          wander.key("ArrowUp");
          if (save.explore.boards[id].p === 35)
            throw Error("Arrow ignored " + id);
        } else if (seq[id]) move(seq[id][0]);
        const before = JSON.stringify(save.explore.boards[id]);
        wander.key("Escape");
        tick();
        if (
          save.explore.solved[id] ||
          save.explore.found[id] ||
          save.explore.done[id >> 2]
        )
          throw Error("Skip " + id);
        E();
        if (JSON.stringify(save.explore.boards[id]) !== before)
          throw Error("Lost state " + id);
        $("trialReset").click();
        if (id === 31) {
          function compare(left, right, rest) {
            for (const v of left) move(v);
            for (const v of right) {
              move(v);
              move(v);
            }
            move(9);
            const result =
              document.querySelector(".balance").lastElementChild.textContent;
            return result.includes("<")
              ? left
              : result.includes(">")
                ? right
                : rest;
          }
          const [a, b, c] = compare([0, 1, 2], [3, 4, 5], [6, 7, 8]);
          move(compare([a], [b], [c])[0]);
        } else if (id === 35) {
          [..."001000001100011101111111011110110000"].forEach((v, i) => {
            if (+v) move(i);
          });
        } else for (const n of seq[id]) move(n);
        if (!save.explore.solved[id] || !save.explore.scenes[id])
          throw Error("Unsolved " + id);
      }
      const E = () =>
        dispatchEvent(new KeyboardEvent("keydown", { code: "KeyE" }));
      const check = (i) => {
        const { nearest, h } = wander.status;
        if (nearest?.id !== i)
          throw new Error(
            "Missing " +
              i +
              " near " +
              nearest?.label +
              " at " +
              [h.x, h.z] +
              " " +
              $("walkNote")?.textContent,
          );
      };
      for (let i = 0; i < regions.length; i++) {
        wander.map(i);
        for (const n of regions[i].chapters) {
          document.querySelector('[data-link="' + (n - 1) + '"]').click();
          if (
            document.querySelector(".mapRead").textContent.includes("undefined")
          )
            throw Error("chapter " + n);
          chaptersSeen.add(n);
          $("mapBack").click();
        }
        $("goNow").click();
        for (let j of [0, 1, 2, 3, 0]) {
          go(i * 4 + j);
          check(i * 4 + j);
          E();
          tick();
          const id = i * 4 + j;
          if (id === 21) {
            if (wander.status.mode !== "hoist") throw Error("No well");
            wander.key("Escape");
            tick();
            E();
            for (let n = 0; n < 240 && wander.status.mode === "hoist"; n++) {
              tick();
              const x = parseFloat(
                document.querySelector("#lineGauge b").style.left,
              );
              const y = parseFloat(
                document.querySelector("#lineGauge span").style.left,
              );
              if (x > y + 5 && x < y + 21) E();
            }
          }
          if (id === 17 || id === 26) {
            const site = land.stops[id];
            for (const pt of site.trace) {
              go(id, pt, 1);
              tick();
            }
            go(id);
            E();
            tick();
          }
          if (challenges[id]) solve(id);
          if (wander.status.mode !== "dialog") throw new Error("No dialog");
          if (document.querySelector(".mythDialog").offsetHeight > 420)
            throw Error("Overflow " + i + " " + j);
          if ($("enact")) {
            $("enact").click();
            for (let n = 0; n < 82; n++) tick();
            if (!wander.status.nearest?.obj.visible)
              throw Error("Hidden scene " + i);
          }
          $("goStory").click();
        }
        checked.push(save.explore.done[i]);
        if (!localStorage.getItem("hellas-plates-1"))
          throw Error("No regional plate");
      }
      // Walk to every workshop and sight with the completed world in place.
      for (const pr of land.props.slice().sort((a, b) => a.i - b.i)) {
        wander.map(pr.i, true);
        const pin = document.querySelector('[data-goal="' + pr.id + '"]');
        if (!pin) throw Error("No map entry " + pr.id);
        pin.click();
        go(pr.id, pr, pr.r + 1.95);
        wander.key("KeyE");
        if (wander.status.mode !== "detail" || !save.explore.curios[pr.id])
          throw Error("Cannot inspect " + pr.id);
        const card = document.querySelector(".workbench");
        if (
          card.offsetHeight > 345 ||
          card.scrollWidth > card.clientWidth + 1 ||
          card.textContent.includes("undefined")
        )
          throw Error("Inspect layout " + pr.id);
        wander.key("Escape");
        if (save.explore.crafts[pr.id])
          throw Error("Skipped challenge " + pr.id);
      }
      renderer.render = draw;
      tick();
      return [
        Object.keys(save.explore.curios).length,
        Object.keys(save.explore.scenes).length,
        checked.length,
        checked.every(Boolean),
        Object.keys(save.explore.found).length,
        chaptersSeen.size,
        save.index,
        save.done.length,
      ];
    });
    console.log("Free walk", results);
    assert.deepEqual(results, [86, 9, 9, true, 27, 20, 0, 0]);
    await page.keyboard.press("m");
    await page.click(".wideMap header button:first-child");
    await page.reload();
    await page.waitForFunction('state==="menu"');
    await page.click("#start");
    assert.ok(
      await page.evaluate(
        () =>
          Object.keys(save.explore.done).length === 9 &&
          wander.status.area === 8,
      ),
    );
    await page.keyboard.press("m");
    await page.click('[data-area="6"]');
    await page.click("#goNow");
    assert.ok(
      await page.evaluate(
        () =>
          wander.status.area === 8 &&
          wander.status.goal.i === 6 &&
          Object.keys(save.explore.solved).length === 9,
      ),
    );
    await page.click("#walkLeave");
    await page.click("#newGame");
    await page.click("#campaignMode");
    assert.ok(await page.evaluate(() => state === "film" && index === 0));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
