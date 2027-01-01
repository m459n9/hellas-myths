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
      viewport: { width: 1440, height: 810 },
      offline: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.stack?.slice(0, 350)));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 220));
    });
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    await page.evaluate(() => {
      save.sound = false;
      $("newGame").click();
      $("freeWalk").click();
      wander.map(0);
      $("sailAeaea").click();
    });
    assert.deepEqual(errors, []);
    await page.keyboard.press("m");
    await page.click("#walkSave");
    await page.click("#store2");
    await page.click("#slotsBack");
    await page.click("#aeClose");
    const result = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const realDraw = optics.draw;
      optics.draw = () => {};
      const tick = () => {
        dt = 0.05;
        t += dt;
        roads.frame();
      };
      // Only the test pilot plans paths. The application receives directional keys.
      const { round, hypot } = Math,
        land = wander.status,
        h = land.h,
        D = (a, b) => hypot(a.x - b.x, a.z - b.z);
      // A* on a one-metre grid. Diagonal steps must have space on both sides.
      function find(from, to, dist) {
        const key = (x, z) => (x + 129) * 259 + z + 129;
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

      const go = (
        id,
        to = [...land.sites, ...land.herbs].find((s) => s.id === id),
        range = 2.29,
      ) => {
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

      const d = save.explore.aeaea;
      function check(ok, msg) {
        if (!ok)
          throw Error(
            [
              msg,
              wander.status.mode,
              d.step,
              $("roads").innerText.slice(0, 120),
            ].join(" "),
          );
      }
      function visit(n, seq = []) {
        go(n);
        tick();
        check(wander.status.nearest?.id === n, "wrong anchor " + n);
        wander.key("KeyE");
        for (const i of seq) {
          check(
            wander.status.mode === "scene",
            "expected a dialogue " + n + " " + i,
          );
          wander.key(i === 0 ? "KeyE" : "Digit" + i);
        }
        check(wander.status.mode === "walk", "expected return " + n);
      }
      visit(0, [0, 0]);
      visit(11, [1]);
      check(d.step === 1, "Wrong root accepted");
      visit(12, [1, 0]);
      visit(2, [0, 0]);
      check(
        album.collected().some((a) => a.id === "circe0"),
        "moly illustration",
      );
      visit(3, [1, 2, 3, 1, 0, 0]);
      visit(4, [1]);
      check(d.step === 4, "Must free crew");
      visit(4, [2, 0]);
      visit(5, [0, 0]);
      visit(6, [3, 2, 0, 0]);
      for (const [i, k] of [
        [7, 2],
        [8, 1],
        [9, 3],
        [10, 1],
      ])
        visit(i, [0, k, 0]);
      const count = Object.keys(d.learned).length;
      check(count === 4, "wrong score");
      optics.draw = realDraw;
      tick();
      wander.key("KeyM");
      return [d.step, count];
    });
    assert.deepEqual(result, [7, 4]);
    await page.reload();
    await page.waitForFunction('state==="menu"');
    await page.click("#start");
    assert.deepEqual(
      await page.evaluate(() => [
        wander.status.abroad,
        save.explore.aeaea.step,
        $("walkTask").textContent.includes("Венец"),
      ]),
      [true, 7, true],
    );
    await page.keyboard.press("m");
    await page.click("#aeReturn");
    await page.waitForFunction("wander.status.stops?.length===36");
    await page.keyboard.press("m");
    await page.click("#walkSave");
    await page.click("#load2");
    await page.click("#slotConfirm");
    assert.deepEqual(
      await page.evaluate(() => [
        wander.status.abroad,
        save.explore.aeaea.step,
      ]),
      [true, 0],
    );
    await page.evaluate(() => wander.map(4));
    assert.ok(
      await page.evaluate(
        () => !!document.querySelector('[data-area="4"].pinOn'),
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      "Aeaea · 7 scenes, 4 legends, wrong choices, walkable routes, reload, manual save and return OK",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
