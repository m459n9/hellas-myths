"use strict";
// Time windows are in simulation seconds. Reading a line or pausing freezes them.
const combat = (() => {
  const advice = {
    dog: [
      "Пёс у врат",
      "Аид разрешил увести стража лишь без оружия. Дождитесь красной полосы. Уйдите поперёк броска пробелом, подойдите к уставшему псу и держите E. Повторите захват, затем верните Кербера Аиду.",
      "Аполлодор, II, 5, 12",
    ],
    herd: [
      "Три тела Гериона",
      "На острове Эрифия Гераклу противостоит сын Хрисаора и Каллирои. Дождитесь конца замаха и уйдите из опасной зоны. Когда щиты разойдутся, стреляйте из лука клавишей J. После победы заходите за коров и гоните их направо.",
      "Аполлодор, II, 5, 10",
    ],
    duel: [
      "Выпад Гектора",
      "Ахилл вернулся в бой после гибели Патрокла. Гектор прикрыт щитом. Попробуйте увести его к стене. Пока он заносит копьё, уйдите в сторону. Ударьте J, пока он разворачивается. Третий удар подряд сильнее.",
      "Гомер, «Илиада», XXII",
    ],
    lightning: [
      "Гром против камня",
      "Киклопы дали Зевсу молнии. Нажмите J для броска. Следите за красными кругами под ногами. Когда Крон поднимает камни, он защищён. Уходите с места удара и отвечайте, как только пропадёт защита.",
      "Гесиод, «Теогония», 617–735",
    ],
    typhon: [
      "Последний противник Зевса",
      "Когда Тифон набирает огонь, чешуя неуязвима. Дождитесь залпа и метните молнии клавишей J. Ищите просветы в огненном веере. На второй половине боя огонь расходится шире.",
      "Гесиод, «Теогония», 820–885",
    ],
    birds: [
      "Медный грохот",
      "Птицы укрылись в зарослях у озера. Возьмите трещотки Афины клавишей E и стреляйте из лука клавишей J, когда стая окажется над водой.",
      "Аполлодор, II, 5, 6",
    ],
  };
  function help() {
    const a = g.barrage
      ? [
          "Камни с утёсов",
          "Лестригоны разбили корабли в тесной гавани. Одиссей остался у выхода. Камни летят туда, где окажется судно, если держать курс. Когда появится красный круг, смените направление. Пробел даёт короткий рывок.",
          "Гомер, «Одиссея», X, 80–132",
        ]
      : g.battle
        ? [champions.bosses[g.kind][0],champions.bosses[g.kind][3],ch.source]
        : advice[g.kind];
    if (!a) return false;
    back = "field";
    setState("info");
    panel(
      ch.title,
      a[0],
      "<p>" +
        a[1] +
        "</p><small>" +
        a[2] +
        " · Правила боя придуманы для игры</small><div class='row'><button class='primary' onclick='resume()'>Продолжить</button></div>",
      true,
    );
    return true;
  }
  function catchDog(a) {
    if (
      !a.stun ||
      p.roll ||
      dist(a, p) > 3.38 ||
      !(keys.has("KeyE") || keys.has("Enter"))
    ) {
      g.grab = 0;
      return false;
    }
    g.grab = (g.grab || 0) + dt;
    if (g.grab >= (save.hard ? 0.9 : 0.68)) {
      a.stun = 0;
      a.cool = 0.65;
      g.grab = 0;
      g.count++;
      strike(a, 3);
      if (g.count === 2 && g.foes.length)
        milestone("Кербер · два захвата из трёх");
      if (g.foes.length)
        goal("Кербер вырывается · " + g.count + " / 3. Уклонитесь и держите E");
    }
    return true;
  }
  function warn(a) {
    const enraged = a.hp <= a.max / 2;
    if (g.kind === "lightning") {
      const n = (enraged ? 2 : 0) + (save.hard ? 2 : 0);
      a.stones = [a.aim];
      const angle = Math.atan2(p.heading.y, p.heading.x);
      for (let i = 0; i < n; i++) {
        const u = angle + (i % 2 ? pi : 0) + (i >= 2 ? pi / 2 : 0);
        a.stones.push(
          pos(a.aim.x + 4.25 * Math.cos(u), a.aim.y + 4.25 * Math.sin(u)),
        );
      }
    }
    if (g.kind === "typhon") {
      const n = (enraged ? 3 : 2) + (save.hard ? 1 : 0);
      a.spread = Array.from(
        { length: n * 2 + 1 },
        (_, i) => (i - n) * (enraged ? 0.29 : 0.26),
      );
    }
  }
  function fire(a) {
    if (g.kind === "lightning") {
      for (const target of a.stones || [a.aim]) {
        if (dist(p, target) < 2.5) hurt();
        explode(target, "#db9261", 14);
      }
      a.stones = null;
      return;
    }
    const v = dir(a, a.aim, save.hard ? 10.6 : 8.1);
    for (const j of a.spread || [0]) {
      g.shots.push({
        ...pos(a.x, a.y),
        vx: v.x * Math.cos(j) - v.y * Math.sin(j),
        vy: v.y * Math.cos(j) + v.x * Math.sin(j),
        life: 4,
      });
    }
  }
  function telegraph(a) {
    if (g.kind === "lightning") {
      for (const z of a.stones || [a.aim]) {
        circleAt(z, 2.5, "#ff153552", "#ff8966");
        circleAt(z, 2.5 * clamp(1 - a.wind / 0.82, 0, 1), "#ff604c80");
      }
      return true;
    }
    if (g.kind === "typhon") {
      const angle = Math.atan2(a.aim.y - a.y, a.aim.x - a.x);
      for (const offset of a.spread || [0]) {
        const x = angle + offset;
        trace(
          [a, pos(a.x + Math.cos(x) * 18, a.y + Math.sin(x) * 18)],
          "#ffa66082",
          6,
        );
      }
      return true;
    }
    if (g.kind === "duel" || g.kind === "dog") {
      const d = dir(a, a.aim, save.hard ? 9.68 : 8.36);
      const z = pos(clamp(a.x + d.x, -18.5, 19), clamp(a.y + d.y, -11, 11));
      trace([a, z], "#e2304869", 96);
      trace([a, z], "#ff854bcb", 5);
      circleAt(z, 1.85, "#ff233855", "#ff8764");
      return true;
    }
    return false;
  }
  function harbor() {
    const wave = g.barrage;
    wave.delay -= dt;
    if (wave.delay <= 0) {
      wave.delay = save.hard ? 1.13 : 1.5;
      const flight = save.hard ? 0.84 : 1;
      const v = navigate();
      const tx = clamp(p.x + v.x * flight * 7, -19, 19),
        ty = clamp(p.y + v.y * flight * 7, -11, 11);
      const lanes = save.hard ? [0, wave.side] : [0];
      for (const offset of lanes) {
        const target = pos(tx, clamp(ty + offset * 4.9, -11, 11));
        const start = pos(tx + 4, 18 * (offset ? -wave.side : wave.side));
        const rock = pointAt(start.x, start.y, "rock", 1.4);
        rock.scale = 0.59;
        g.decor.push(rock);
        wave.stones.push({ ...target, start, rock, flight, left: flight });
      }
      wave.side *= -1;
      fx("swipe");
    }
    for (const z of wave.stones) {
      z.left -= dt;
      const u = clamp(z.left / z.flight, 0, 1);
      Object.assign(z.rock, {
        x: z.x + (z.start.x - z.x) * u,
        y: z.y + (z.start.y - z.y) * u,
        lift: u * (22 - 16 * u),
        angle: u * 8,
      });
      if (u === 0) {
        if (dist(p, z) < 2.6) hurt();
        explode(z, "#cdf3fe", 18);
        g.decor = g.decor.filter((a) => a !== z.rock);
      }
    }
    wave.stones = wave.stones.filter((z) => z.left > 0);
  }
  function warnStones() {
    for (const z of g.barrage.stones) {
      circleAt(z, 2.6, "#e7373c77", "#ffb283");
      circleAt(z, (2.6 * z.left) / z.flight, "#e5383844", "#fff0bf");
    }
  }
  function retryTip() {
    if (g.battle) return champions.bosses[g.kind][3] + " После уклонения нажмите J заново и удерживайте для серии.";
    if (g.barrage)
      return "Лестригоны целятся с упреждением. Дождитесь кругов и резко смените курс.";
    return (
      {
        plow: "Зелье защищает от огня. Не отходите от быка, нажмите E на золотой вспышке, пока он не ударил рогами.",
        beast:
          "В логове дождитесь прыжка, уйдите с линии атаки и удерживайте E у льва.",
        hydra:
          "Позовите Иолая сразу после удара. Пока он прижигает рану, уклоняйтесь от других голов.",
        mares:
          "Подождите, пока Диомед занесёт оружие. Во время золотой вспышки нажмите J один раз.",
        hippolyta:
          "Держитесь у края отряда. В золотой момент нажмите J, чтобы отбить удар.",
        cretanBull:
          "Сместитесь поперёк разбега. Пока бык оглушён, подойдите и удерживайте E.",
        boar: "Встаньте за сугробом, чтобы вепрь увяз в снегу.",
        whirl:
          "Идите широкой дугой у края пролива. Пробел поможет вырваться из течения.",
      }[g.kind] ||
      advice[g.kind]?.[1] ||
      "Красная область предупреждает об ударе. Рывок даёт короткую защиту."
    );
  }
  return {
    catchDog,
    help,
    warn,
    fire,
    telegraph,
    harbor,
    warnStones,
    retryTip,
  };
})();
