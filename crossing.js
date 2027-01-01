"use strict";
// Three field encounters. Keep the chapter's real destination as the final
// interaction so the same aftermath, illustrations and riddles still run.
const crossing = (() => {
  function prepare(lights) {
    if (g.kind !== "visit") return;
    const target = g.actors[0],
      id = index + "." + beatNo;
    if (id === "7.1") {
      g.crossing = {
        type: "torch",
        next: 0,
        miss: 0,
        target,
        note: "Деметра девять дней искала дочь с факелами. Геката слышала крик, но не видела похитителя. Вместе богини обратились к Гелиосу.",
        source: "Гомеровский гимн к Деметре, 40–64",
        rule: "Пересекайте ветер в золотых просветах. У каждого свой ритм. Если пламя погаснет, повторите только этот переход.",
      };
      g.crossing.next = clamp(lights || 0, 0, 3);
      g.stageTitle =
        g.crossing.next === 3
          ? "Спросите Гелиоса о дочери · E"
          : "Пронесите огонь через три просвета к Гелиосу";
    } else if (id === "14.2") {
      const deer = Object.assign(pointAt(7, 3, "hind", 2.9), {
        label: "Лань Артемиды",
        scale: 0.88,
        yaw: -1.96,
      });
      g.crossing = {
        type: "deer",
        target,
        deer,
        led: false,
        note: "В этой версии Артемида унесла Ифигению в Тавриду, а на алтаре оставила лань. В «Агамемноне» Эсхила отец приносит дочь в жертву.",
        source: "Псевдо-Аполлодор, Эпитома III, 22",
        rule: "Подойдите к лани и позовите её клавишей E. Идите к алтарю, время от времени останавливаясь. Если лань потеряет вас, подойдите и позовите ещё раз.",
      };
      g.actors.unshift(deer);
      g.stageTitle = "Подзовите лань к себе · E";
    } else if (id === "17.1") {
      const cyclops = g.decor.find((a) => a.id === "giant");
      g.crossing = {
        type: "cave",
        target,
        cyclops,
        ring: 0,
        note: "Вино подарил Одиссею Марон, жрец Аполлона, которого тот пощадил при разгроме Исмара. Позднее это вино усыпит Полифема.",
        source: "Гомер, Одиссея IX, 196–215, 345–374",
        rule: "Оставьте звук за собой. Ударьте по камню слева от входа клавишей J. Пока взгляд Полифема прикован к нему, бегите к бурдюку и возьмите вино клавишей E.",
      };
      const stone = g.decor.find((a) => a.id === "rock");
      Object.assign(stone, { x: -10, y: -4, label: "Камень · удар J", h: 2.4 });
      g.crossing.stone = stone;
      g.decor.splice(g.decor.indexOf(stone), 1);
      g.actors.unshift(stone);
      g.stageTitle = "Отвлеките Полифема ударом по камню · J";
    }
  }
  function select(a, b) {
    g.actors = [a];
    g.decor = g.decor.filter((v) => v !== a && v !== b);
    g.decor.push(b);
  }
  function action(a) {
    const r = g.crossing;
    if (!r) return false;
    if (r.type === "torch") {
      if (r.next === 3) return false;
      tip("Войдите в золотой просвет, чтобы сберечь огонь");
    } else if (r.type === "deer") {
      if (a === r.deer) {
        r.led = true;
        select(r.target, r.deer);
        explode(r.deer, "#ffe799");
        fx("bell");
        goal("Проведите лань к алтарю · не уходите далеко");
      } else if (dist(r.deer, r.target) > 4.1)
        tip("Постойте у алтаря и подождите лань");
      else if (r.led) return false;
    } else {
      if (a === r.stone) strike(true);
      else if (r.ring > 0) return false;
      else tip("Отвлеките Полифема · удар J по камню");
    }
    return true;
  }
  function strike(pressed) {
    const r = g.crossing;
    if (r?.type !== "cave") return false;
    if (!pressed || p.cool > 0) return true;
    if (dist(p, r.stone) > 3) {
      tip("Ближе к камню у входа · J");
      return true;
    }
    castGesture(p, r.stone);
    castGesture(r.cyclops, r.stone);
    p.swing = 0.24;
    p.cool = 0.45;
    explode(r.stone, "#ffe798", 16);
    fx("bell");
    r.ring = save.easy ? 14 : save.hard ? 4.8 : 7;
    select(r.target, r.stone);
    goal("Берите вино, пока Полифем отвлечён · E");
    return true;
  }
  function opening(r) {
    const i = r.next;
    return {
      x: [-6, 1, 10][i],
      y: [1, -3, 3][i] + 3.7 * Math.sin(g.age * (0.78 + 0.13 * i) + 2 * i),
      radius:
        (divinity.on("grain") ? 5.8 : save.easy ? 4.6 : save.hard ? 1.6 : 2.35) + Math.min(2, 0.38 * r.miss),
    };
  }
  function tick() {
    const r = g.crossing;
    if (!r) return;
    if (r.type === "torch" && r.next < 3) {
      const a = opening(r);
      if (p.x < a.x) return;
      if (Math.abs(p.y - a.y) <= a.radius) {
        r.next++;
        r.miss = 0;
        checkpoint();
        explode(p, gold);
        fx("bell");
        goal(
          r.next === 3
            ? "Спросите Гелиоса о дочери · E"
            : "Огонь горит · пройдено " + r.next + " из 3 просветов",
        );
      } else {
        p.roll = 0;
        p.x = a.x - 1.3;
        r.miss++;
        explode(p, "#a7e0fe", 6);
        fx("low");
        tip("Ветер гасит огонь. Ловите золотой просвет");
      }
    }
    if (r.type === "deer" && r.led) {
      const d = dist(p, r.deer);
      if (d > (divinity.on("hunt") ? 16 : save.easy ? 12 : save.hard ? 5.6 : 7.2)) {
        r.led = false;
        select(r.deer, r.target);
        goal("Лань отстала. Подойдите и позовите её · E");
        fx("low");
        return;
      }
      if (d > 2.12) {
        const v = dir(
          r.deer,
          p,
          Math.min(d - 2.12, (divinity.on("hunt") ? 7.4 : save.easy ? 6.55 : 5.08) * dt),
        );
        r.deer.x += v.x;
        r.deer.y += v.y;
        r.deer.yaw = Math.atan2(v.x, v.y);
      }
      const near = dist(r.deer, r.target) <= 4.1;
      if (near !== !!r.atAltar) {
        r.atAltar = near;
        goal(
          near
            ? "У алтаря замените Ифигению ланью · E"
            : "Проведите лань к алтарю · не уходите далеко",
        );
      }
    }
    if (r.type === "cave" && r.ring > 0) {
      r.ring = Math.max(0, r.ring - dt);
      if (!r.ring) {
        select(r.stone, r.target);
        goal("Полифем насторожился · снова ударьте по камню");
        fx("low");
      }
    }
  }
  function draw() {
    const r = g.crossing;
    if (!r) return;
    c.save();
    if (r.type === "torch" && r.next < 3) {
      const { x, y, radius } = opening(r);
      const u = y - radius,
        v = y + radius;
      for (const [bottom, top] of [
        [-11.5, u],
        [v, 11.5],
      ]) {
        if (top < bottom) continue;
        trace([pos(x, bottom), pos(x, top)], "#1a3441a0", 10);
        trace([pos(x, bottom), pos(x, top)], "#d6f7ff", 2.5);
        for (let j = 0; j < 32; j++) {
          const k = (g.age * 1.8 + j * 0.618) % 1,
            h = bottom + (top - bottom) * ((j * 0.346) % 1),
            q = x + 0.55 - 2 * k;
          trace(
            [pos(q, h), pos(q - 0.55, h + 0.08)],
            "rgba(184,242,255," + Math.sin(Math.PI * k) * 0.88 + ")",
            2.7,
          );
        }
      }
      trace([pos(x, u), pos(x, v)], "#ffd46555", 20);
      trace([pos(x, u), pos(x, v)], gold, 3);
      for (const h of [u, v]) circleAt(pos(x, h), 0.29, "#ffd97b", white);
      const spot = screen(x, y, .12);
      const origin = screen(p.x, p.y, .12);
      const bearing = Math.atan2(spot.y-origin.y, spot.x-origin.x);
      if (spot.y < 170 || spot.y > 612 || spot.x<120 || spot.x>1320) {
        const hx = clamp(spot.x, 150, 1290), hy=clamp(spot.y,180,595);
        c.save();
        c.translate(hx,hy);
        c.rotate(bearing);
        dot(0,0,25,"#301627df",gold,2);
        path([pos(-7,-11),pos(9,0),pos(-7,11)],gold,5);
        c.restore();
      }
    } else if (r.type === "deer" && r.led) {
      const d = dist(p, r.deer),
        max = divinity.on("hunt") ? 16 : save.easy ? 12 : save.hard ? 5.6 : 7.2;
      const hue = d > max * 0.72 ? "#ff8f74" : "#f9db88";
      c.setLineDash([7, 9]);
      trace([r.deer, p], hue, 2.5);
      c.setLineDash([]);
      if (d > max * 0.7) badge("Подождите лань", 720, 603, true);
    } else if (r.type === "cave" && r.ring > 0) {
      const a = screen(r.stone.x, r.stone.y, 0.6);
      for (let j = 0; j < 3; j++) {
        const k = (g.age + j / 3) % 1;
        dot(
          a.x,
          a.y,
          20 + 77 * k,
          "transparent",
          "rgba(255,225,156," + (1 - k) + ")",
          3,
          0.54,
        );
      }
      badge(
        "Полифем слушает　·　" + Math.ceil(r.ring) + " с",
        720,
        612,
        r.ring < 2,
      );
    }
    c.restore();
  }
  function help() {
    const r = g.crossing;
    back = "field";
    setState("info");
    panel(
      g.stageTitle,
      "Эпизод мифа",
      "<p>" +
        r.note +
        "</p><small>" +
        r.source +
        "</small><p>Как играть　·　" +
        r.rule +
        '</p><div class="row"><button class="primary" onclick="resume()">Продолжить</button></div>',
      true,
    );
  }
  return { prepare, action, tick, draw, strike, help, opening };
})();
