const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  let e = [];
  p.on("pageerror", (a) => e.push(a.message));
  await p.goto("file://" + process.cwd() + "/Эллада.html");
  await p.waitForFunction("state==='menu'", null, { timeout: 8000 });
  await p.addScriptTag({ content: require("./puzzle-driver.cjs").toString() });
  await p.addScriptTag({ content: require("./hands-driver.cjs").toString() });
  const r = await p.evaluate(() => {
    let errors = [],
      routes = [],
      flows = 0;
    save.easy = true;
    save.talk = false;
    function clickChoice(i) {
      document.querySelectorAll(".choice")[i].click();
    }
    function run(n = 1) {
      for (let j = 0; j < n && active(); j++) {
        dt = 0.04;
        t += dt;
        updateGame();
      }
    }
    function interact(a) {
      if (!a) throw Error("no target");
      p.x = a.x;
      p.y = a.y;
      action(a);
    }
    function walk(a) {
      p.x = a.x;
      p.y = a.y;
      run();
    }
    function win() {
      let stage = g,
        kind = g.kind,
        [a, b, c] = g.actors;
      if (state === "film") nextLine(true);
      if (state === "music") {
        const button = [...document.querySelectorAll(".keypad")];
        for (let n of g.kind === "year"
          ? [0, 1, 1]
          : g.kind === "loom"
            ? [2, 0, 1, 2, 1]
            : g.music) {
          button[n].disabled = false;
          button[n].click();
        }
        return;
      }
      if (state !== "field") throw Error("State " + state);
      if (kind === "birds") interact(g.clappers);
      switch (kind) {
        case "beast": {
          const l = g.lab;
          p.x = l.lion.x;
          p.y = 1;
          attack();
          run(42);
          p.x = 0;
          p.y = -3;
          keys.add("KeyE");
          keys.add("KeyD");
          run(40);
          keys.clear();
          interact(l.exit);
          run(33);
          p.x += 4;
          run(42);
          p.x = l.lion.x + 1;
          p.y = l.lion.y;
          keys.add("KeyE");
          run(33);
          keys.clear();
          break;
        }
        case "hydra": {
          const l = g.lab;
          for (const a of l.roots) {
            p.x = a.x;
            p.y = a.y;
            attack();
            action();
            run(74);
            if (l.crab && !l.crab.dead) {
              p.x = l.crab.x;
              p.y = l.crab.y;
              attack();
              run(10);
            }
          }
          p.x = l.crown.x;
          p.y = l.crown.y;
          attack();
          interact(l.stone);
          run(27);
          interact(l.quiver);
          run(29);
          break;
        }
        case "flight":
          g.started = true;
          for (let j = 0; j < 505 && active(); j++) {
            g.pointerHeight = airRoute(g.age + 0.196);
            run();
          }
          break;
        case "orchard":
        case "council":
          for (let obj of g.actors) {
            interact(obj);
            if (obj.heard) nextLine(true);
          }
          if (state === "choice") clickChoice(1);
          break;
        case "conjure":
          interact(a);
          interact(b);
          run(26);
          break;
        case "tree":
        case "sky":
          interact(a);
          run(36);
          holding = false;
          break;
        case "rise":
        case "flood":
          interact(a);
          run(25);
          break;
        case "sail":
        case "stealth":
        case "whirl":
        case "reefs":
        case "siren":
        case "chase":
          walk(a);
          break;
        case "follow":
          for (const x of [-10,3]) {
            p.x=x;
            run();
            for(let i=0;i<360&&g.echo.mode==="listen";i++){
              run();
              if ($("footsteps").textContent === "◆　◆") $("callBack").click();
            }
            if (g.echo.mode!=="walk") throw Error("missed steps");
          }
          walk(a);
          break;
        case "maze":
          action();
          p.x = -14.5;
          p.y = -5;
          action();
          for (const i of [0, 1, 1])
            document.querySelectorAll("[data-ring]")[i].click();
          $("sealBack").click();
          p.x = 11;
          p.y = 0;
          run();
          break;
        case "boar": {
          const l = g.lab;
          p.x = l.drift.x;
          p.y = l.drift.y;
          l.boar.x = l.drift.x;
          l.boar.y = l.drift.y;
          l.phase = "bind";
          keys.add("KeyE");
          run(34);
          keys.clear();
          break;
        }
        case "cretanBull": {
          const l = g.lab;
          for (let r = 0; r < 2 && active() && stage === g; r++) {
            l.bull.stun = 3;
            p.x = l.bull.x;
            p.y = l.bull.y;
            keys.add("KeyE");
            run(30);
            keys.clear();
          }
          break;
        }
        case "mares": {
          const l = g.lab;
          interact(l.dike);
          for (const m of l.mares) interact(m);
          run(155);
          interact(l.ship);
          nextLine(true);
          p.x = l.king.x;
          p.y = l.king.y;
          for (let j = 0; j < 220 && active(); j++) {
            if ((l.king.wind > 0 && l.king.wind < 0.25) || l.king.recover)
              attack(true);
            run();
          }
          break;
        }
        case "hippolyta": {
          const l = g.lab;
          interact(l.queen);
          nextLine(true);
          for (const f of [...g.foes]) {
            p.x = f.x;
            p.y = f.y;
            for (let j = 0; j < 280 && g.foes.includes(f); j++) {
              p.x = f.x;
              p.y = f.y;
              if ((f.wind > 0 && f.wind < 0.23) || f.recover) attack(true);
              run();
            }
          }
          interact(l.belt);
          interact(l.ship);
          break;
        }
        case "return":
          walk(a);
          run(81);
          action();
          break;
        case "vault": {
          const v = g.vault;
          interact(v.titan);
          for (let k = 0; k < 1400 && active(); k++) {
            keys.clear();
            if (Math.abs(v.target - v.tilt) > 0.045)
              keys.add(v.target > v.tilt ? "KeyD" : "KeyA");
            run();
          }
          keys.clear();
          nextLine(true);
          clickChoice(1);
          nextLine(true);
          run(60);
          break;
        }
        case "rhythm":
        case "time":
        case "lid":
          for (let i = 1; i < 6 && g === stage && active(); i++) {
            g.age = (i * Math.PI) / (kind === "rhythm" ? 3.3 : 2.2);
            action(null);
          }
          break;
        case "rock":
          interact(b);
          break;
        case "break":
          for (let a of [...g.actors]) {
            p.x = a.x;
            p.y = a.y;
            p.cool = 0;
            attack();
          }
          break;
        case "lots":
          interact(a);
          interact(b);
          interact(c);
          break;
        case "stones":
          for (let i = 0; i < 4; i++) {
            p.x = 9 - i * 4;
            p.cool = 0;
            attack();
          }
          walk(a);
          break;
        case "shield":
          g.raised = true;
          interact(a);
          break;
        case "plow":
          for (const bull of g.team.bulls) {
            p.x = bull.x - 1;
            p.y = bull.y;
            for (let q = 0; q < 90 && !(bull.wind > 0 && bull.wind < 0.26); q++)
              run();
            action();
          }
          for (const f of g.team.field) interact(f);
          break;
        case "tracks":
        case "wax":
          interact(a);
          interact(b);
          interact(c);
          break;
        case "river":
        case "witness":
          interact(a);
          if (state === "film") nextLine(true);
          interact(b);
          break;
        case "herd":
          for (let n = 0; n < 1200 && g.geryon; n++) {
            let r = g.geryon;
            if (r.phase === "warn" && r.left < 0.16 && !p.cd) dash();
            if (r.phase === "open" && !p.cool) attack();
            run();
          }
          for (let x of [a, b]) {
            p.x = x.x - 1;
            p.y = x.y;
            keys.add("KeyD");
            for (let j = 0; j < 200 && g.actors.includes(x); j++) {
              p.x = x.x - 1;
              run();
            }
            keys.clear();
          }
          break;
        case "visit": {
          const r = g.crossing;
          if (r?.type === "torch") {
            for (let j=0;j<3;j++){
              Object.assign(p,crossing.opening(r));
              run();
            }
          } else if (r?.type === "deer"){
            interact(r.deer);
            for(let i=0;i<140;i++){
              const v=dir(p,r.target,Math.min(dist(p,r.target),.18));
              p.x+=v.x;p.y+=v.y;run();
            }
          } else if (r?.type === "cave") interact(r.stone);
          interact(g.actors[0]);
          break;
        }
        case "judge":
          for (let x of [a, b, c]) {
            interact(x);
            nextLine(true);
          }
          clickChoice(0);
          break;
        case "sphinx":
        case "nobody":
          interact(a);
          clickChoice(kind === "sphinx" ? 1 : 2);
          break;
        case "silence":
          run(102);
          break;
        case "bow":
          p.x = -13;
          p.y = 0;
          attack();
          run(28);
          break;
        case "teeth":
          interact(a);
          run(45);
        default:
          if (!g.foes.length) {
            interact(a);
            break;
          }
          for (let i = 0; i < 1350 && active() && stage === g; i++) {
            let a = g.foes[0];
            if (kind === "dog" && !a) {
              interact(g.actors[0]);
              break;
            }
            if (!a) break;
            if (kind === "dog") keys.add("KeyE");
            p.x = kind === "bull" ? clamp(a.x - 1.2, 9, 19) : a.x - 1.2;
            p.y = a.y;
            attack();
            if (stage === g) run();
          }
          break;
      }
    }
    let stop = false;
    for (let i = 0; i < 20; i++) {
      try {
        enter(i);
        for (let j = 0; j < journeys[i].length; j++) {
          if (index !== i || beatNo !== j)
            throw Error("step mismatch " + index + "/" + beatNo);
          if (state === "film" && scene.full) cinema();
          let stage = g;
          win();
          if (state === "hands") solveHands();
          if (state === "riddle") solvePanel();
          if (state === "field" && g === stage)
            throw Error(
              "stuck " +
                g.kind +
                " " +
                g.count +
                " " +
                g.foes.length +
                " " +
                g.actors.length,
            );
          while (
            g === stage &&
            (state === "riddle" ||
              state === "film" ||
              (state === "choice" && $("turnNext")))
          ) {
            if (state === "riddle") {
              solvePanel();
              continue;
            }
            if (state === "choice") {
              const q = midTurns[index + ":" + beatNo];
              document.querySelector('.choice[data-i="' + q[3] + '"]').click();
              if ($("turnNext").hidden) throw Error("Unsolved turn");
              $("turnNext").click();
              continue;
            }
            if (!scene.movie && !scene.full) {
              worldLife();
              renderWorld();
              drawUI();
            }
            nextLine(true);
          }
          routes.push(stage.kind);
        }
      } catch (err) {
        errors.push([i, beatNo, g.kind, err.message, err.stack.slice(0, 167)]);
      }
    }
    return { errors, routes: routes.length, done: save.done, state };
  });
  console.log(r, e.slice(0, 8));
  await b.close();
  assert.equal(r.routes, 89);
  assert.equal(r.done.length, 20);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(e, []);
  assert.equal(r.state, "finish");
})().catch((e) => {
  console.log(e);
  process.exit(1);
});
