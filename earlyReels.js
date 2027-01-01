"use strict";
// These interludes bridge episodes, not historical dates. Each performance is
// evaluated from the local shot position; rewinding never relies on prior poses.
window.earlyReels = (() => {
  const { sin, cos, PI } = Math;
  const title = () => [3.8, "", "", ""];
  const story = (words, seconds = 6) => [seconds, "Сказитель", words, ""];
  const say = (who, key, words, seconds = 6) => [seconds, who, words, key];
  // A camera mark stores eye, target and vertical angle. A cut can also
  // change the entire set, including its light, weather and animation tracks.
  function cut(lib, marks) {
    // The letterbox hides the outer edge of the projected frame.
    for (const [, a, b] of marks)
      for (const mark of [a, b]) {
        mark[6] *= 1.13;
        mark[4] += 0.106;
      }
    return (i, u, t, shot) => {
      const [stage, start, end] = marks[i];
      lib.play(stage, u, i, t, shot);
      lib.cam(start, end, u);
    };
  }
  function walk(rig, a, b, k) {
    const x = a + (b - a) * k;
    const gait = sin(k * PI) * sin((x - a) * 4.86);
    rig.base.position.x = x;
    for (const sign of [-1, 1]) {
      const side = sign < 0 ? "L" : "R";
      rig.joints["hip" + side].rotation.x = sign * 0.51 * gait;
      rig.joints["knee" + side].rotation.x = 0.38 * Math.max(0, -sign * gait);
      rig.joints["arm" + side].rotation.x -= sign * 0.31 * gait;
    }
  }
  function livingEurydice(rig) {
    // Preserve the braid and dress of the underworld model, but give the
    // living bride a warm skin tone. Shared meshes are never recoloured.
    for (const [key, , , , , parts] of rig.spec.nodes) {
      if (parts.length) rig.joints[key].geometry = rigGeometry("pyrrha", parts);
    }
  }
  function lifted(r, key = "R", tilt = 0) {
    let item = r.joints["tool" + key];
    item.visible = true;
    item.rotation.x = tilt;
    return item;
  }
  function chamber(l, n, base) {
    for (let j = -n; j <= n; j++) {
      const h = 3.1 + 0.53 * cos(j * 2.39);
      l.prop(
        "abyssBasalt",
        1.66 * j,
        base,
        -3.84 - 0.41 * cos(j),
        [1.52, h * 0.49, 1.35],
        j * 0.43,
      );
    }
  }
  function cradle(l, r, child, t, localX, localZ) {
    child.position.set(localX, 1.84 + 0.025 * sin(t * 2.1), localZ);
    child.rotation.set(-0.04, 0.11, 1.06 + 0.067 * sin(2.41 * t));
    filmReach(r, "L", child, [-0.26, 1.02, -0.45]);
    filmReach(r, "R", child, [0.16, -0.85, -0.41]);
    r.joints.head.rotation.x = 0.39 + 0.044 * cos(t * 2.42);
  }
  return [
    {
      chapter: 1,
      name: "Под тяжестью Неба",
      place: "Недра Геи",
      hint: "Ты играешь за Крона. Отыщи Гею под звёздами.",
      source: "Гесиод · Теогония, 147–175",
      note: "Уран прячет новорождённых в глубине самой Геи. Она добывает адамант и делает зубчатый серп. Здесь Бриарей представляет братьев, которые не могут выйти на свет.",
      shots: [
        title(),
        story(
          "Гея дала жизнь горам и морю. А для собственных детей ей не оставили места.",
          6.5,
        ),
        say("Бриарей", "son", "Мать! Я почти выбрался. Вижу звёзды!"),
        say(
          "Гея",
          "earth",
          "Опять Уран навалился всей тяжестью. Сын мой, я чувствую каждую твою руку.",
        ),
        say(
          "Гея",
          "earth",
          "Есть во мне металл крепче камня. Из него я сделаю серп. Позову титанов.",
          6.7,
        ),
      ],
      direct(l) {
        const { set, prop, actor, hand, smooth, run } = l;
        const pit = set(0.065, -0.41, 0.55, 0.19);
        l.hill(0, false);
        chamber(l, 6, -0.71);
        l.dust(360, 0x7ccdfa, 0.47, 7);
        const son = actor("son", "briareus", 0, -0.74, 0.14, -0.16, 1.25);
        const sky = actor("sky", "sky", -0.56, 2.75, -5, 0.2, 1.76);
        const ledges = [-1, 1].map((s) =>
          prop("crag", 2.46 * s, -0.57, 0.24, [1.37, 1.22, 1.35], s),
        );
        run((t, u, i) => {
          const rise = i === 0 ? 0 : i === 1 ? smooth(0.23, 0.95, u) : 1;
          const fall = i < 2 ? 0 : i === 2 ? smooth(0.59, 0.99, u) : 1;
          const strain = rise * (1 - fall);
          son.base.position.y = -1.52 + 1.32 * strain - 1.36 * fall;
          hand(son, "R", -1.73 - 0.91 * strain, -0.48, 0.44);
          hand(son, "L", -1.67 - 0.76 * strain, -0.61, -0.53);
          son.joints.head.rotation.x = -0.43;
          sky.base.position.y = 2.88 - 2.35 * fall;
          for (const s of [-1, 1])
            hand(sky, s < 0 ? "L" : "R", -1.42 + 1.03 * fall, -0.08, s * 0.71);
          ledges.forEach(
            (o, j) => (o.position.x = (j ? 1 : -1) * (2.52 - 1.35 * fall)),
          );
          l.day.value = 0.14 + 0.19 * strain - 0.12 * fall;
        });
        const grove = set(0.1, 0.32, 0.13, 0.24);
        l.hill();
        l.dust(390, 0xffce75, 0.54, 8);
        prop("nightBough", -3.6, 0, -1.51, 1.66);
        prop("earthBough", 4.3, 0, -2.2, 1.73);
        const earth = actor("earth", "gaia", -0.66, 0, 0.16, 0.64);
        const metal = prop("crag", 0.91, 0.01, 0.38, [0.66, 0.64, 0.55], 0.8);
        const edge = prop(
          rigGeometry("kron", ["harpe"]),
          0.08,
          0.74,
          0.71,
          1,
          0.11,
          grove,
          earth.mat,
        );
        run((t, u, i) => {
          const bend =
            i === 3 ? smooth(0.11, 0.8, u) : 1 - smooth(0.11, 0.69, u);
          const forge = i === 4 ? smooth(0.09, 0.64, u) : 0;
          earth.joints.torso.rotation.x = 0.72 * bend;
          earth.joints.head.rotation.x = 0.36 * bend;
          metal.scale.y = 0.69 - 0.31 * forge;
          edge.visible = forge > 0.01;
          edge.position.set(0.12, 0.89 + 1.06 * forge, 0.78);
          edge.scale.setScalar(0.26 + 0.97 * forge);
          edge.rotation.z = 0.65 - 1.24 * forge;
          hand(earth, "L", -0.9 - 0.35 * bend, -0.24, -0.23);
          if (forge > 0.01) filmReach(earth, "R", edge, [0, 0, 0]);
          else hand(earth, "R", -0.71, -0.14, 0.22);
          l.spark.position.set(0.54, 1.31, 0.68);
          l.spark.intensity = 8.1 * sin(PI * forge);
        });
        return cut(l, [
          [pit, [6, 2.5, 14, 0, 3.1, -3, 45], [2, 1.8, 11, 0, 3, -2, 40]],
          [pit, [-3, 1.87, 9, 0, 2, -2, 43], [-1, 0.82, 7.8, 0, 1.84, -1, 39]],
          [
            pit,
            [1.32, 2.94, 6.91, 0, 2.37, 0, 36],
            [-0.8, 1.71, 7.31, 0, 2.12, 0, 38],
          ],
          [
            grove,
            [-0.31, 1.52, 6.1, 0, 1.6, 0, 31],
            [1.3, 1.37, 4.87, -0.1, 1.22, 0, 31],
          ],
          [
            grove,
            [1.4, 1.5, 5.07, 0.28, 1.44, 0.46, 34],
            [0.61, 1.29, 5.68, -0.18, 1.97, 0, 31],
          ],
        ]);
      },
    },
    {
      chapter: 2,
      name: "Наследник",
      place: "Дом Крона и Реи",
      hint: "Ты играешь за Рею. Найди пещеру, где можно укрыть Зевса.",
      source: "Гесиод · Теогония, 453–467",
      note: "Крон отнял власть у своего отца. Теперь слова Геи и Урана о будущем сыне превращают счастливое известие в угрозу. Разговор супругов и видение Крона поставлены для фильма.",
      shots: [
        title(),
        story(
          "На берег Кипра вышла Афродита. А у нового владыки мира появилась семья.",
        ),
        say(
          "Рея",
          "rhea",
          "Крон! Скоро нас будет трое. Я уже приготовила пелёнки.",
        ),
        say(
          "Уран",
          "sky",
          "Сын мой, ты отнял у меня власть. И тебя одолеет твой собственный сын.",
        ),
        say(
          "Крон",
          "king",
          "В день, когда я одолел отца, я думал, что бояться мне больше нечего.",
          6.2,
        ),
      ],
      direct(l) {
        const { set, prop, run, actor, hand, smooth } = l;
        const court = set(0.88, 0.38, 0.06, 0.19);
        l.sea().position.y = -0.78;
        l.floor(22, 0, 0x8b5949);
        for (let d of [-1, 1]) {
          prop("minoan", d * 3.42, 0, -2.9, 1.35);
          prop("roseBed", d * 2.66, 0, -1, 0.72);
          prop("thebanBanner", d * 5.1, 0, -3, 1.14);
        }
        const rhea = actor("rhea", "mother", 1.23, 0, -0.14, -0.8);
        const king = actor("king", "kron", -1.23, 0, 0.12, 0.87);
        const cloth = prop("ionCloth", 0.7, 1.7, 0.39, 0.68, -0.11);
        run((t, u, i) => {
          const step = i === 0 ? 0 : i === 1 ? smooth(0.03, 0.96, u) : 1;
          walk(rhea, 3.07, 1.16, step);
          cloth.position.set(
            rhea.base.position.x - 0.57,
            1.74 + 0.053 * sin(t * 2.4),
            0.32,
          );
          cloth.rotation.z = 0.17 * sin(2 * t);
          cloth.rotation.y = -0.75;
          filmReach(rhea, "L", cloth, [-0.4, 0.08, -0.1]);
          filmReach(rhea, "R", cloth, [0.38, 0.06, -0.1]);
          const turn = i === 4 ? smooth(0.08, 0.8, u) : 0;
          king.base.rotation.y = 0.82 - 1.04 * turn;
          king.joints.head.rotation.x = 0.08 + 0.19 * turn;
          hand(
            king,
            "R",
            -0.58 - 0.46 * step,
            -0.35 - 1.52 * turn,
            0.16,
            -0.19,
          );
          hand(king, "L", -0.72 * step + 0.63 * turn, -0.44, -0.17);
        });
        const dream = set(0.028, -0.31, 0.72, 0.34);
        l.dust(880, 0x83d1ff, 0.61, 9, 2);
        const sky = actor("sky", "sky", 0, -1.24, 0, -0.09, 1.61);
        prop("cosmicIris", 0, 2.3, -2, 2.14);
        run((t, u) => {
          sky.base.position.y = -1.18 + 0.1 * sin(t);
          hand(sky, "R", -0.47 - 1.14 * smooth(0.13, 0.67, u), -0.35, 0.2);
          sky.joints.head.rotation.x = 0.28;
        });
        return cut(l, [
          [court, [6, 2.5, 12, 0, 1.91, -2, 42], [3, 1.73, 9, 0, 1.75, -1, 39]],
          [
            court,
            [-3.5, 1.91, 7, 0.2, 1.56, 0, 32],
            [-1, 2.22, 5.74, 0.29, 1.82, 0, 32],
          ],
          [
            court,
            [-0.44, 2.32, 4.1, 1.1, 1.97, 0, 29],
            [-0.23, 1.98, 3.64, 0.96, 2, 0, 28],
          ],
          [
            dream,
            [2, 0.47, 8, 0, 2.31, 0, 36],
            [-0.55, 1.69, 5.2, 0, 2.53, 0, 31],
          ],
          [
            court,
            [0.86, 2.19, 4.22, -1.17, 2.11, 0.16, 27],
            [-1.75, 1.78, 3.66, -1.23, 2.1, 0.16, 29],
          ],
        ]);
      },
    },
    {
      chapter: 3,
      name: "Две горы",
      place: "Олимп и Офрис",
      hint: "Ты играешь за Зевса. Отыщи узников и разбей их оковы.",
      source: "Гесиод · Теогония, 617–663",
      note: "Уже десять лет дети Крона бьются с титанами. Гея открывает богам путь к победе. Для неё могучие узники — по-прежнему её дети.",
      shots: [
        title(),
        story(
          "Титаны держали гору Офрис. На Олимпе собрались дети Крона, которых Зевс вернул на свет.",
          7,
        ),
        say(
          "Зевс",
          "zeus",
          "Десять лет мы бьёмся здесь. А отец всё ещё на той вершине.",
        ),
        say(
          "Гея",
          "gaia",
          "Посмотри под ноги. Там, в оковах, мои сыновья. У каждого по сто рук.",
        ),
        say(
          "Зевс",
          "zeus",
          "Котт, Бриарей, Гиес… Если я открою им путь, они смогут решить исход войны.",
        ),
      ],
      direct(l) {
        const { prop, set, run, actor, hand, smooth } = l;
        const ridge = set(0.27, -0.09, 0.28, 0.22);
        l.dust(630, 0xc9efff, 2.1, 11, 1);
        for (let d of [-1, 1])
          for (let n = 0; n < 6; n++)
            prop(
              "crag",
              d * (4.7 + 0.62 * n),
              -2.27,
              -n * 1.82,
              [2.17, 2.03, 1.56],
              n,
            );
        for (const d of [-1, 1])
          for (let j = 0; j < 5; j++)
            prop(
              "crag",
              d * (5.6 + j * 0.75),
              -4.55 - j * 3.6,
              -1.2,
              [3.3 + j * 0.62, 3.19, 3.4 + j * 0.64],
              0.4 * j,
            );
        for (const x of [-4.67, 4.67])
          l.block(x, -0.28, -0.22, 3.8, 0.52, 3.98, 0x695d6c);
        const kron = actor("kron", "kron", 4.52, 0, -0.52, -1.11, 1.2);
        const z = actor("zeus", "zeus", -4.22, 0, 0, 1.12);
        const barrage = Array.from({ length: 5 }, () =>
          prop("rock", 0, 1, 0, 0.21),
        );
        run((t, u, i) => {
          lifted(kron, "R", 1.66);
          hand(kron, "R", -2.3 + 0.44 * sin(4 * t), -0.35, 0.3);
          barrage.forEach((b, j) => {
            const p = (t * 0.39 + j * 0.23) % 1;
            b.position.set(
              (j % 2 ? 1 : -1) * (5.1 - 10.2 * p),
              0.1 + sin(PI * p) * (3.1 + j * 0.43),
              -2.87 - j * 0.52,
            );
            b.rotation.z = t * 4 + j;
          });
          z.joints.torso.rotation.x = 0.18 + 0.16 * sin(t * 2.45);
          hand(z, "L", -1.24, -0.71, -0.38);
          hand(z, "R", -1.1 - 0.91 * smooth(0.3, 0.86, u), -0.44, 0.39);
          l.skyGlow.value = 0.83 * Math.pow(Math.max(0, sin(t * 1.4)), 70);
        });
        const depth = set(0.11, 0.54, 0.62, 0.24);
        l.floor(21, 0, 0x393147);
        chamber(l, 5, -0.52);
        l.fire(-3, 0.14, 0, 0.92);
        l.dust(366, 0xffb24b, 0.43, 7);
        const gaia = actor("gaia", "gaia", -1.68, 0, 0.55, 0.69);
        const youth = actor("zeus", "zeus", 1.74, 0, 0.36, -0.89);
        const captive = actor("cottus", "cottus", 0, -0.49, -2, 0.03, 1.25);
        for (let j = -5; j <= 5; j++)
          prop(
            "tartarLink",
            j * 0.58,
            1.22 + 0.032 * j * j,
            -1.1,
            0.53,
            0.05,
          ).rotation.x = j % 2 ? 1.57 : 0;
        run((t, u, i) => {
          const stir = i === 3 ? smooth(0.29, 0.83, u) : 1;
          captive.base.position.y = -1.24 + 0.93 * stir;
          hand(captive, "L", -0.83, -0.45, -0.51);
          hand(captive, "R", -0.87, -0.64, 0.49);
          hand(gaia, "R", -0.57 - 0.87 * stir, -0.31, 0.82, -0.52);
          youth.base.rotation.y = -0.89 - 1.47 * stir;
          youth.joints.head.rotation.y = -0.29 * stir;
          hand(youth, "L", -0.41 - stir, -0.32, -0.41);
        });
        return cut(l, [
          [
            ridge,
            [6.1, 5.3, 19, 0, 0.8, -1, 43],
            [0.6, 2.6, 14, 0, 1.12, -1, 38],
          ],
          [
            ridge,
            [2.4, 0.46, 9, 4.5, 1.61, 0, 37],
            [5.1, 1.53, 6, 4.46, 1.85, 0, 36],
          ],
          [
            ridge,
            [-2.6, 2.1, 5, -4.25, 1.92, 0, 33],
            [-1.42, 0.92, 4.61, -4, 1.83, 0, 30],
          ],
          [
            depth,
            [-0.24, 2.72, 7.2, -1, 1.42, 0, 30],
            [1.02, 1.8, 6, -0.71, 1.47, -1, 32],
          ],
          [
            depth,
            [-1.18, 2.29, 7.7, 0.13, 1.81, 0, 35],
            [1.11, 1.24, 5.47, 0.31, 1.83, -1, 36],
          ],
        ]);
      },
    },
    {
      chapter: 4,
      name: "Доля победителя",
      place: "Врата Тартара и вершина Олимпа",
      hint: "Ты играешь за Зевса. Распредели жребии между тремя братьями.",
      source:
        "Гесиод · Теогония, 713–735, 881–885. Гомер · Илиада, XV, 187–193",
      note: "У Гесиода сами боги дают Зевсу царскую власть. У Гомера Посейдон объясняет, как три брата по жребию получили свои владения. Здесь жребии показаны в виде камешков.",
      shots: [
        title(),
        story(
          "В Тартаре сомкнулись медные врата. Сторукие, вчерашние узники, теперь стерегут титанов.",
          7,
        ),
        say(
          "Зевс",
          "zeus",
          "Боги вручили мне царскую власть. Кому достанется море? Кто примет мёртвых?",
        ),
        say(
          "Аид",
          "hades",
          "Отец лишил света нас троих. Неужели теперь одному из нас снова уходить во тьму?",
          7,
        ),
        say(
          "Посейдон",
          "poseidon",
          "Пусть решит жребий. И ты, Зевс, опустишь руку в ту же чашу, что и мы.",
        ),
      ],
      direct(l) {
        const { prop, set, run, actor, hand, smooth } = l;
        const gate = set(0.035, -0.41, 0.53, 0.25);
        l.floor(25, 0, 0x302439);
        chamber(l, 5, -0.28);
        l.fire(3.68, 0, 0.47, 1.35);
        const guard = actor("guard", "gyes", -3.19, 0, 0.5, 0.91, 1.22);
        prop("gate", 0, 0, -0.83, 0.93);
        const panels = [-1, 1].map((d) => {
          const obj = l.group(d * 2.7, 0, -0.59);
          l.block(0, 1.81, 0, 2.52, 3.68, 0.26, 0x814229, obj);
          for (let y of [0.34, 1.6, 3.22])
            l.block(0, y, 0.18, 2.5, 0.18, 0.19, 0xde9141, obj);
          for (let x of [-1, 0.91])
            l.block(x, 1.72, 0.19, 0.093, 3.67, 0.2, 0xc37337, obj);
          return obj;
        });
        const captive = actor("kron", "kron", 0, 0, -2.1, -0.06);
        captive.joints.head.geometry = rigGeometry("kron", [
          "elder",
          "lockscurly",
          "fork",
        ]);
        run((t, u, i) => {
          const shut = i ? smooth(0.04, 0.62, u) : 0;
          panels.forEach(
            (p, k) => (p.position.x = (k ? 1 : -1) * (3.54 - 2.28 * shut)),
          );
          hand(guard, "R", -1.53 + 0.53 * shut, -0.26, 0.37);
          hand(captive, "L", -1.22, -0.32, -0.38);
          captive.joints.head.rotation.x = 0.12 + 0.34 * (i ? 1 : u);
        });
        const summit = set(0.83, 0.28, 0, 0.24);
        l.floor(24, 0, 0xb98668);
        l.columns(0, 0, -4.92, 8, 1.64, 3.2);
        l.dust(188, 0xffefae, 0.37);
        const king = actor("zeus", "zeus", 0, 0, -0.96, 0.08);
        const hades = actor("hades", "dead", -1.87, 0, 0.13, 0.93);
        const sea = actor("poseidon", "seaGod", 1.8, 0, 0.12, -0.92);
        prop("altar", 0, 0, 0.38, 1.06);
        prop("bronzeBowl", 0, 1.19, 0.38, 0.61);
        const lots = [-1, 0, 1].map((d) =>
          prop("lotStone", 0.28 * d, 1.42, 0.42 + 0.12 * d, 1.29),
        );
        run((t, u, i) => {
          const cast = i === 4 ? smooth(0.13, 0.82, u) : 0;
          hand(king, "L", -0.49, -0.32, -0.79 + 0.29 * sin(t));
          hand(king, "R", -0.6, -0.88, 0.71);
          hand(
            hades,
            "R",
            i === 3 ? -1.08 - 0.25 * sin(PI * u) : -0.48,
            -0.54,
            0.31,
          );
          hand(sea, "L", -1.24, -0.38, -0.56);
          hand(sea, "R", -0.62 - 0.62 * cast, -0.36, 0.33);
          for (let j = 0; j < 3; j++) {
            let p = lots[j],
              d = j - 1;
            const drop =
              i === 4 ? smooth(0.08 + j * 0.14, 0.61 + j * 0.14, u) : 0;
            p.visible = i === 4;
            p.position.set(
              0.84 - (0.84 - 0.21 * d) * drop,
              1.9 + 0.47 * sin(drop * PI) - 0.48 * drop,
              0.44 + d * 0.13,
            );
            p.rotation.z = drop * 6;
          }
          if (i === 4) king.joints.head.rotation.x = 0.36 * cast;
        });
        return cut(l, [
          [
            gate,
            [2.8, 1.9, 11, 0, 1.92, -1, 39],
            [-0.16, 1.12, 7.54, 0, 1.8, -1, 35],
          ],
          [
            gate,
            [-0.67, 1.8, 6, 0, 1.68, -1, 33],
            [-4.46, 2.32, 7.5, -1.99, 1.8, -0.38, 33],
          ],
          [
            summit,
            [1.88, 2.05, 8, 0, 1.58, 0, 32],
            [-0.1, 1.68, 5.45, 0, 1.99, -0.91, 28],
          ],
          [
            summit,
            [0.19, 2.23, 4.94, -1.35, 1.9, 0.19, 29],
            [-1.24, 1.94, 3.92, -1.73, 2, 0.16, 31],
          ],
          [
            summit,
            [0.3, 2.07, 5.3, 1.43, 1.86, 0, 32],
            [0.81, 3.3, 4.51, 0.43, 1.79, 0.43, 35],
          ],
        ]);
      },
    },
    {
      chapter: 5,
      name: "Первая чаша",
      place: "Аттика · у домашнего очага",
      hint: "Перенесёмся к первому разделу жертвы. В Меконе за людей вступится Прометей.",
      source:
        "Гомеровский гимн XXIX «К Гестии», 1–6. Гесиод · Теогония, 535–557",
      note: "В гимне Гестии возливают вино в начале и в конце трапезы. Дом у оливы и разговор семьи придуманы для фильма. От обычая за столом рассказ возвращается к мифу о жертвенной доле.",
      shots: [
        title(),
        say(
          "Хозяйка",
          "keeper",
          "Светильник погас. Подай мне масла с нашей оливы.",
        ),
        say(
          "Дочь",
          "daughter",
          "Вот и огонь. Мама, а почему ты всякий раз отливаешь вино, прежде чем пить?",
        ),
        say(
          "Хозяйка",
          "keeper",
          "Первую чашу мы посвящаем Гестии. И последнюю тоже. Она хранит наш очаг.",
        ),
        story(
          "А как впервые разделили трапезу между людьми и богами? Вернёмся к старому спору в Меконе.",
          7,
        ),
      ],
      direct(l) {
        const { prop, set, run, actor, hand, smooth } = l;
        const house = set(0.4, -0.23, 0.15, 0.125);
        l.floor(22, 0, 0x99533e);
        l.dust(230, 0xffae59, 0.31);
        prop("groveWildOlive", -3.33, 0, -1.75, 1.44, 0.42);
        prop("house", 4.9, 0, -4.11, 1.4, -0.45);
        prop("oliveBed", -4.1, 0, -0.73, 1.07);
        prop("figStall", -0.2, 0, -5.21, 0.83, 0.06);
        prop("altar", -0.24, 0, 0.17, 0.99);
        prop("figBundle", -0.8, 1.12, 0.23, 0.45);
        prop("oilLamp", 0.22, 1.11, 0.25, 0.47);
        const flame = prop(
          "flame",
          0.43,
          1.36,
          0.26,
          0.26,
          0,
          house,
          l.paint(0xffc944, false),
        );
        l.fire(1.89, 0, -0.8, 0.96, false);
        const keeper = actor("keeper", "pyrrha", 1.24, 0, 0.09, -0.74);
        const daughter = actor(
          "daughter",
          "iphigenia",
          -1.74,
          0,
          0.23,
          0.91,
          0.82,
        );
        const vessel = prop("pot", -1.63, 1.16, 0.49, 0.31, 0.13);
        const cup = prop("goldenKylix", 0.69, 1.36, 0.43, 0.49, -0.32);
        run((t, u, i) => {
          const enter = i < 1 ? 0 : i === 1 ? smooth(0.09, 0.85, u) : 1;
          walk(daughter, -2.36, -1.17, enter);
          const pour = i === 2 ? sin(PI * smooth(0.04, 0.76, u)) : 0;
          vessel.position.set(
            daughter.base.position.x + 0.49 + 0.43 * pour,
            1.25 + 0.45 * pour,
            0.61,
          );
          vessel.rotation.z = -1.68 * pour;
          filmReach(daughter, "L", vessel, [-0.5, 0.5, 0]);
          filmReach(daughter, "R", vessel, [0.5, 0.5, 0]);
          const lit = i < 2 ? 0 : i === 2 ? smooth(0.5, 0.72, u) : 1;
          flame.visible = lit > 0;
          flame.scale.y = lit * (0.34 + 0.041 * cos(t * 12));
          const raise = i < 3 ? 0 : i === 3 ? smooth(0.11, 0.75, u) : 1;
          cup.position.set(0.84 - 0.36 * raise, 1.56 + 0.44 * raise, 0.67);
          cup.rotation.z = 0.35 * raise;
          filmReach(keeper, "L", cup, [-0.18, 0.34, 0.11]);
          hand(keeper, "R", -0.96, -0.38, 0.45);
          l.spark.position.set(0.31, 1.82, 0.4);
          l.spark.intensity = 3.9 * lit;
        });
        const altar = set(0.68, 0.22, 0, 0.18);
        l.hill();
        prop("altar", 0, 0, 0.21, 1.25);
        prop("groveWildOlive", -5, 0, -1.6, 1.73);
        prop("cow", 3.2, 0, -2, 1.21, -1.42);
        prop("naos", 7, -0.6, -10, 1.2, -0.6);
        actor("titan", "fire", 1.76, 0, 0.18, -0.92);
        actor("man", "herdsman", -1.86, 0, -0.11, 0.86);
        return cut(l, [
          [
            house,
            [-5.3, 3.3, 10, -2, 1.8, -0.26, 40],
            [-2, 2.07, 7, -0.74, 1.62, 0.25, 34],
          ],
          [
            house,
            [-1.8, 2.12, 5.14, 0.72, 1.83, 0, 32],
            [0.59, 1.84, 4.87, 0.83, 1.8, 0.21, 32],
          ],
          [
            house,
            [0.82, 2.17, 4, -0.91, 1.48, 0.23, 30],
            [-0.38, 1.4, 3.17, -0.42, 1.45, 0.5, 36],
          ],
          [
            house,
            [-0.23, 1.9, 4.9, 0.99, 1.89, 0, 29],
            [1.68, 1.63, 3.49, 0.81, 1.82, 0.37, 32],
          ],
          [
            altar,
            [0.14, 1.39, 4, 0, 1.37, 0.2, 34],
            [3.8, 2.82, 9.84, 0.41, 1.54, -0.71, 37],
          ],
        ]);
      },
    },
    {
      chapter: 6,
      name: "Земля и вода",
      place: "Кузница Гефеста",
      hint: "Ты играешь за Гермеса. Найди Пандору у дома Эпиметея.",
      source: "Гесиод · Труды и дни, 47–89",
      note: "Прометей вернул людям огонь. В ответ Зевс велел создать девушку, которую боги наделили дарами. Эпиметей — брат Прометея. Ему предстоит решить, принимать ли подарок.",
      shots: [
        title(),
        say(
          "Зевс",
          "lord",
          "Прометей вернул людям огонь. Пусть теперь примут от меня и другой дар.",
        ),
        say(
          "Гефест",
          "smith",
          "Горсть земли. Немного воды. Вот глаза, вот пальцы. Смотри, они шевелятся!",
        ),
        say(
          "Афина",
          "weaver",
          "Я покажу тебе, как вести нить. Протяни её между рядами и верни обратно.",
        ),
        say(
          "Гермес",
          "hermes",
          "Каждый из нас дал тебе дар. Потому и имя тебе Пандора. Идём к Эпиметею.",
          6.4,
        ),
      ],
      direct(l) {
        const { actor, prop, hand, smooth, set, run } = l;
        const forge = set(0.21, 0.34, 0.05, 0.17);
        l.floor(22, 0, 0x713a2b);
        chamber(l, 6, 0.04);
        l.fire(-2.19, 0, -1.46, 1.37);
        l.fire(3.5, 0, -1.46, 1.09, false);
        prop("anvil", -2.97, 0.02, 0.87, 1.07);
        l.dust(490, 0xff982a, 1.6, 7);
        const smith = actor("smith", "smith", -1.25, 0, 0.05, 0.82);
        const king = actor("lord", "zeus", 2.23, 0, -0.22, -0.97);
        const clay = prop(
          "crag",
          0,
          0.24,
          0.07,
          0.55,
          0.6,
          forge,
          l.paint(0xbc6946),
        );
        const girl = actor("girl", "pandora", 0.11, 0, 0.12, -0.53);
        const water = Array.from({ length: 13 }, () =>
          prop("waterBead", 0, 0, 0, 0.49),
        );
        const jug = prop("pot", -0.88, 1.53, 0.71, 0.39, 0.16);
        run((t, u, i) => {
          const pour =
            i === 2 ? smooth(0.01, 0.22, u) * (1 - smooth(0.34, 0.52, u)) : 0;
          const life = i === 2 ? smooth(0.42, 0.77, u) : 0;
          hand(
            king,
            "R",
            -0.33 - (i === 1 ? smooth(0.12, 0.77, u) : 0),
            -0.49,
            0.38,
          );
          hand(smith, "R", -0.97, -0.6, 0.35);
          filmReach(smith, "L", jug, [-0.55, 0.47, 0.03]);
          jug.rotation.z = -1.49 * pour;
          jug.position.x = -0.86 + 0.34 * pour;
          water.forEach((p, j) => {
            const k = (t * 1.81 + j / 13) % 1;
            p.position.set(
              -0.22 + 0.27 * k,
              1.5 - 1.21 * k * k,
              0.58 - 0.23 * k,
            );
            p.visible = pour > 0.67;
          });
          clay.scale.set(
            0.61 - 0.17 * life,
            0.48 + 0.72 * life,
            0.57 - 0.14 * life,
          );
          clay.visible = life < 0.43;
          girl.base.visible = life >= 0.43;
          girl.base.scale.setScalar(0.42 + 0.58 * life);
          girl.joints.head.rotation.x = 0.5 * (1 - life);
          hand(girl, "L", -0.29 - 0.52 * life, -1.02 * life, -0.32);
          hand(girl, "R", -0.36 - 0.41 * life, -1.29 * life, 0.23);
          l.skyGlow.value = 0.38 * sin(PI * life);
        });
        const porch = set(0.81, -0.26, 0.03, 0.32);
        l.floor();
        l.columns(0, 0, -4.71, 7, 1.3, 3.28);
        prop("oracleLoom", -0.32, 0, -0.34, 0.94);
        prop("labSpool", -0.61, 0, 1, 0.69);
        const athena = actor("weaver", "athena", -1.49, 0, 0.67, 1.12);
        const apprentice = actor("girl", "pandora", 0.71, 0, 0.68, -0.68);
        const shuttle = prop("sailShuttle", 0.43, 1.7, 0.36, 0.76);
        const herald = actor("hermes", "messenger", 3, 0, 0.48, -0.92);
        run((t, u, i) => {
          const change = i === 4 ? smooth(0.04, 0.76, u) : 0;
          const move = i === 3 ? sin(u * PI) : 0;
          shuttle.position.set(
            0.29 - 1.26 * move,
            1.91 + 0.13 * sin(u * PI * 2),
            0.14,
          );
          shuttle.visible = i === 3;
          hand(athena, "R", -0.81 - 0.51 * move, -0.28, 0.28);
          hand(athena, "L", -0.67, -0.87, -0.16);
          if (i === 3) {
            if (move < 0.77) filmReach(apprentice, "L", shuttle, [0.19, 0, 0]);
            if (move > 0.47) filmReach(athena, "R", shuttle, [-0.43, 0, 0]);
          }
          apprentice.base.rotation.y = -0.66 + 1.41 * change;
          walk(herald, 4.61, 2.53, change);
          hand(herald, "L", -1.19, -0.37, -0.45);
          hand(herald, "R", -0.52, -1.13, 0.3);
          lifted(herald, "R", 1.65).rotation.z = -0.6;
        });
        return cut(l, [
          [
            forge,
            [-1.21, 1.1, 10, 0, 1.09, 0, 38],
            [1.21, 2.56, 7, 0.21, 1.16, 0, 35],
          ],
          [
            forge,
            [-0.9, 2.17, 5, 1.34, 1.94, 0, 31],
            [1.15, 1.69, 4.16, 2.12, 2.07, -0.17, 30],
          ],
          [
            forge,
            [1.68, 2.49, 6.32, -0.4, 1.49, 0.5, 35],
            [-1, 1.9, 6.25, -0.43, 1.74, 0.32, 36],
          ],
          [
            porch,
            [-1.68, 2, 6.47, -0.6, 1.73, 0.21, 32],
            [0.72, 2.4, 5, -0.34, 1.92, 0, 34],
          ],
          [
            porch,
            [2.77, 2.3, 6.2, 1.87, 1.74, 0.42, 34],
            [1.23, 1.93, 4.65, 1.76, 2.01, 0.53, 32],
          ],
        ]);
      },
    },
    {
      chapter: 7,
      name: "Цветок для Коры",
      place: "Нисейский луг",
      hint: "Ты играешь за Персефону. Отыщи нарцисс на краю луга.",
      source: "Гомеровский гимн «К Деметре», 1–32, 405–433",
      note: "Зевс пообещал Аиду Персефону. Гея по воле Зевса выращивает чудесный цветок. Среди подруг Персефоны — дочери Океана.",
      shots: [
        title(),
        story(
          "Вернёмся к детям Реи. Деметра даёт земле хлеб. Но судьбу её дочери решают без неё.",
          6.6,
        ),
        story(
          "Зевс согласился отдать Персефону в жёны своему брату Аиду. Саму девушку никто не спросил.",
          6.6,
        ),
        say(
          "Персефона",
          "kore",
          "У вас уже целые охапки фиалок. А мне для венка не хватает одного цветка.",
        ),
        story(
          "Тогда Гея по воле Зевса вырастила приманку. От одного корня нарцисса расцвела сотня головок.",
          7,
        ),
      ],
      direct(l) {
        const { set, actor, run, prop, hand, smooth } = l;
        const corn = set(0.94, -0.18, 0.06, 0.2);
        l.hill();
        l.dust(360, 0xffc96e, 0.58);
        prop("groveWildOlive", 4.94, 0, -2, 1.21, -0.17);
        const harvest = actor("grain", "grain", 0.31, 0, 0, -0.37);
        const ears = [];
        for (let j = 0; j < 53; j++) {
          const x = ((j % 11) - 5) * 1.06;
          const field = prop(
            "eleusisBarley",
            x,
            0,
            Math.floor(j / 11) * 1.19 - 3.45,
            0.73 + 0.17 * cos(j),
            j * 0.79,
          );
          field.visible = Math.abs(x) > 0.9 || field.position.z < -0.5;
          ears.push(field);
        }
        run((t, u, i) => {
          const lift = i ? smooth(0.05, 0.78, u) : 0;
          hand(harvest, "R", -0.31 - 0.82 * lift, -0.89, 0.41);
          lifted(harvest, "R", 1.2 + 0.82 * lift);
          hand(harvest, "L", -0.43, -0.74, -0.31 - 0.58 * lift);
          ears.forEach((a, n) => {
            a.rotation.z = 0.18 * sin(t * 2.61 + n * 0.57);
            a.scale.y = 0.29 + 0.62 * (i ? 1 : smooth(0, 0.84, u));
          });
        });
        const bargain = set(0.27, 0.35, 0.58, 0.21);
        l.floor();
        l.columns(0, 0, -4.6, 8, 1.45);
        const king = actor("zeus", "zeus", -1.36, 0, 0, 0.88);
        const brother = actor("hades", "dead", 1.34, 0, 0, -0.86);
        run((t, u) => {
          const accept = smooth(0.17, 0.69, u);
          hand(king, "R", -0.54 - 0.69 * accept, -0.45, 0.43);
          hand(brother, "L", -0.49 - 0.75 * accept, -0.4, -0.34);
          brother.joints.head.rotation.x = 0.37 * sin(accept * PI);
          king.joints.head.rotation.x = 0.31 * sin(smooth(0.01, 0.54, u) * PI);
          l.day.value = 0.62 - 0.53 * accept;
        });
        const meadow = set(0.85, -0.34, 0.12, 0.18);
        l.hill();
        l.dust(293, 0xf6df7f, 0.5);
        prop("earthBough", -4.5, 0, -2, 1.53);
        prop("spring", 4, 0, -2, 0.69);
        const kore = actor("kore", "kore", -0.24, 0, 0.1, 0.77);
        for (let [i, role] of [
          "andromeda",
          "hypermnestra",
          "ariadne",
        ].entries()) {
          let x = -3.9 + i * 1.3;
          const maid = actor(
            "maid" + i,
            role,
            x,
            0,
            -1.48 - i * 0.53,
            0.69,
            0.89,
          );
          const flowers = prop(
            "bloom",
            x + 0.32,
            1.22,
            -0.95 - i * 0.53,
            0.79,
            0.19,
          );
          run((t) => {
            flowers.position.y = 1.19 + 0.067 * sin(t * 2 + 0.73 * i);
            filmReach(maid, "R", flowers, [0.22, 0.23, 0]);
            filmReach(maid, "L", flowers, [-0.19, 0.25, 0.04]);
          });
        }
        const crown = l.group(0.23, 1.72, 0.73, 0.58);
        for (let j = 0; j < 23; j++) {
          const a = (0.09 + (0.82 * j) / 22) * 2 * PI;
          prop(
            "rock",
            0.53 * sin(a),
            0.5 * cos(a),
            0,
            [0.115, 0.08, 0.08],
            a,
            crown,
            l.paint(j % 3 === 2 ? 0xcc57a5 : 0x4f9139),
          );
          if (j % 2)
            prop(
              "goldBead",
              0.53 * sin(a),
              0.5 * cos(a),
              0.056,
              1.13,
              a,
              crown,
              l.paint(j % 3 ? 0xff9dde : 0xfcf8c3),
            );
        }
        const bulb = l.group(1.61, 0.01, 1.05);
        for (let i = 0; i < 16; i++) {
          const a = 2.4 * i,
            r = 0.165 * Math.sqrt(i);
          prop(
            "earthAnemone",
            cos(a) * r,
            0,
            sin(a) * r,
            0.76 + 0.34 * cos(i),
            a,
            bulb,
          );
        }
        for (let k = 0; k < 8; k++) {
          const a = (k * PI) / 4;
          const petals = prop(
            "goldBead",
            0.148 * sin(a),
            1.21 + 0.139 * cos(a),
            0,
            1.21,
            a,
            bulb,
            l.paint(0xfff2ca),
          );
          petals.scale.y *= 1.42;
          petals.rotation.z = -a;
        }
        prop("goldBead", 0, 1.21, 0.062, 1.31, 0, bulb, l.paint(0xffab14));
        prop(
          "slab",
          0,
          0.61,
          0,
          [0.04, 1.21, 0.05],
          0,
          bulb,
          l.paint(0x458443),
        );
        run((t, u, i) => {
          const bloom = i === 4 ? smooth(0.03, 0.79, u) : 0;
          bulb.scale.setScalar(0.027 + 0.96 * bloom);
          bulb.rotation.z = 0.063 * sin(t * 2);
          kore.base.rotation.y =
            -0.82 + 1.53 * (i === 4 ? 1 : smooth(0.39, 0.98, u));
          crown.position.x =
            kore.base.position.x + 0.57 * sin(kore.base.rotation.y);
          crown.position.y = 1.79 - 0.49 * bloom;
          crown.rotation.x = 0.42 * cos(t * 2);
          filmReach(kore, "L", crown, [-0.44, 0.13, -0.2]);
          filmReach(kore, "R", crown, [0.5, 0.11, -0.23]);
          kore.joints.head.rotation.x = 0.23 + 0.22 * bloom;
          l.spark.position.set(1.53, 1.39, 1.18);
          l.spark.intensity = 2.48 * bloom;
        });
        return cut(l, [
          [
            corn,
            [5.1, 1.37, 11, 0, 1, -1, 35],
            [1.42, 2.27, 7, 0.11, 1.32, 0, 35],
          ],
          [
            corn,
            [-0.98, 1.17, 6, 0.14, 1.63, 0, 34],
            [1.77, 2.56, 4.4, 0.41, 1.99, 0, 33],
          ],
          [
            bargain,
            [-1.88, 2.94, 7.56, 0, 1.86, 0, 35],
            [1.67, 1.86, 6.69, 0, 1.91, 0, 32],
          ],
          [
            meadow,
            [-2.1, 2.31, 6.17, -1.7, 1.59, -0.34, 32],
            [0.84, 1.83, 4.9, -0.4, 1.91, 0.23, 30],
          ],
          [
            meadow,
            [0.53, 2.06, 4.71, 1.28, 0.71, 0.83, 32],
            [2.46, 0.64, 3.39, 1.46, 1.12, 1, 32],
          ],
        ]);
      },
    },
    {
      chapter: 8,
      name: "Когда стихла свадьба",
      place: "Фракия и дорога в Аид",
      hint: "Ты играешь за Орфея. Сыграй песню, чтобы Аид и Персефона тебя услышали.",
      source: "Овидий · Метаморфозы, X, 1–39. Аполлодор · Библиотека, I.3.2",
      note: "У Овидия свадебный факел дымится и никак не разгорается. Вскоре Эвридику кусает змея. На этом пути Орфею придётся просить о помощи саму Персефону.",
      shots: [
        title(),
        story(
          "На свадьбе Орфея и Эвридики факел всё дымился. Сколько ни размахивали им, он не загорался.",
          7,
        ),
        story(
          "Эвридика пошла с подругами за цветами. В траве, у самой её ноги, притаилась змея.",
          6.2,
        ),
        story(
          "От укуса Эвридика умерла. Орфей оплакал жену и пошёл за ней под землю.",
        ),
        say(
          "Орфей",
          "singer",
          "Персефона, ты знаешь дорогу назад. Выслушай меня. Я пришёл за женой.",
          6.4,
        ),
      ],
      direct(l) {
        const { prop, actor, hand, run, smooth, set } = l;
        const feast = set(0.6, 0.23, 0, 0.15);
        l.hill();
        l.dust(250, 0xffcb93, 0.55);
        prop("roseBed", -1.48, 0, -1, 0.92);
        prop("groveWildOlive", -3.2, 0, -3, 1.61);
        prop("feastSlab", 1.62, 0, -2.14, 0.89);
        prop("goldenKylix", 0.84, 1.34, -1.9, 0.52);
        const singer = actor("singer", "singer", -0.93, 0, 0, 0.83);
        const bride = actor("bride", "ghost", 0.91, 0, 0.05, -0.72);
        livingEurydice(bride);
        const torch = l.group(-0.27, 1.71, 0.72, 0.85);
        l.block(0, 0.12, 0, 0.095, 1.34, 0.093, 0x764026, torch);
        prop("bronzeBowl", 0, 0.6, 0, 0.19, 0, torch);
        prop("rock", 0, 0.74, 0, 0.126, 0, torch, l.paint(0x2f1a26));
        const wisps = Array.from({ length: 9 }, () =>
          prop("mist", 0, 0, 0, 0.23, 0.2),
        );
        run((t, u, i) => {
          torch.position.x = -0.29 + 0.16 * sin(t * 3.1);
          torch.rotation.z = 0.23 * sin(t * 3.1);
          filmReach(singer, "R", torch, [0, 0, 0]);
          hand(bride, "L", -0.62, -1 - 0.37 * sin(2 * t), -0.15);
          bride.joints.head.rotation.z = 0.18 * sin(1.27 * t);
          wisps.forEach((p, j) => {
            const a = (j / 9 + t * 0.49) % 1;
            p.position.set(
              -0.28 + a * 0.47 + 0.12 * sin(t * 2.8 - a * 3.2),
              2.27 + a * 1.42,
              0.69 - 0.18 * a,
            );
            p.scale.setScalar(0.28 * sin(a * PI));
          });
          l.day.value = 0.56 - 0.23 * (i ? 1 : u);
        });
        const lawn = set(0.69, -0.28, 0.19, 0.18);
        l.hill();
        l.dust(211, 0xfae2ce, 0.66);
        const girl = actor("bride", "ghost", -0.22, 0, 0, 1.12);
        livingEurydice(girl);
        for (let j of [-1, 1]) {
          actor(
            "nymph" + j,
            j < 0 ? "andromeda" : "pyrrha",
            j * 2.46,
            0,
            -2,
            -0.53 * j,
            0.89,
          );
          prop("roseBed", j * 1.88, 0, -0.72, 0.76);
        }
        for (let n = 0; n < 14; n++)
          prop("grass", 0.42 + 0.18 * n, 0, 0.25 + 0.32 * cos(n * 4), 0.53, n);
        const serpent = Array.from({ length: 20 }, (_, j) =>
          prop(
            "rock",
            0,
            0,
            0,
            0.09,
            0,
            lawn,
            l.paint(j % 3 === 1 ? 0x967240 : 0x4b4734),
          ),
        );
        const petals = Array.from({ length: 6 }, (_, j) =>
          prop("bloom", 0, 0, 0, 0.29, j),
        );
        run((t, u, i) => {
          const stride = i === 3 ? 1 : smooth(0.06, 0.73, u),
            strike = i === 3 ? 1 : smooth(0.67, 0.85, u);
          walk(girl, -1.77, -0.19, stride);
          girl.joints.torso.rotation.x = 0.48 * strike;
          hand(girl, "R", -0.47 - 0.41 * strike, -0.46, 0.04);
          serpent.forEach((p, j) => {
            const k = j / 19;
            p.position.set(
              0.42 + 1.97 * k - 0.49 * strike * (1 - k),
              0.062 + 0.15 * strike * (1 - k) ** 5,
              0.24 + 0.14 * sin(k * 14 + t * 3.4),
            );
            p.scale
              .set(0.143, 0.074, 0.079)
              .multiplyScalar(j === 0 ? 1.57 : 1 - 0.63 * k);
          });
          petals.forEach((p, j) => {
            const a = i === 3 ? 1 : smooth(0.78 + j * 0.013, 0.99, u);
            p.position.set(
              girl.base.position.x +
                0.695 +
                0.067 * cos(j) +
                (j - 2) * 0.24 * a,
              1.21 * (1 - a * a),
              0.19 + 0.026 * j,
            );
            p.rotation.z = a * 1.52;
          });
          l.day.value = 0.71 - 0.53 * strike;
        });
        const road = set(0.03, -0.33, 0.51, 0.24);
        l.floor(26, 0, 0x37324a);
        prop("gate", 0, 0, -3, 0.99);
        for (let d of [-1, 1]) {
          prop("deadwood", d * 3.68, 0, -1, 1.4);
          prop("tartarSeal", d * 2.54, 0, -0.23, 1.3);
        }
        l.dust(682, 0x859eff, 0.47, 9);
        const musician = actor("singer", "singer", -0.27, 0, 0.15, 0.15);
        const lyre = prop(
          rigGeometry("singer", ["lyre"]),
          0.19,
          1.63,
          0.79,
          1.06,
          0.07,
          road,
          musician.mat,
        );
        run((t, u, i) => {
          const step = i === 3 ? smooth(0.06, 0.78, u) : 1;
          walk(musician, -3.07, -0.27, step);
          musician.base.rotation.y = 1.27 - 1.06 * step;
          const raise = i === 4 ? smooth(0.13, 0.86, u) : 0;
          lyre.position.set(
            musician.base.position.x + 0.49 - 0.29 * raise,
            1.24 + 0.29 * raise + 0.03 * cos(4.1 * t),
            0.69,
          );
          lyre.rotation.z = -0.36 + 0.33 * raise;
          filmReach(musician, "R", lyre, [0.14, 0.13, 0.04]);
          filmReach(musician, "L", lyre, [-0.19, 0.14 + 0.18 * raise, 0.04]);
          musician.joints.head.rotation.x = 0.39 - 0.54 * raise;
          l.spark.position.set(0.12, 1.92, 0.83);
          l.spark.intensity = 0.84 + 1.24 * raise;
        });
        return cut(l, [
          [
            feast,
            [3.4, 2.83, 10, 0, 1.84, -0.9, 39],
            [1.48, 1.94, 7, 0, 1.75, 0, 33],
          ],
          [
            feast,
            [-0.9, 1.88, 4.97, 0, 1.78, 0.1, 32],
            [1.17, 2.34, 4.09, -0.12, 2.31, 0.61, 31],
          ],
          [
            lawn,
            [1.74, 0.48, 3.79, -0.04, 0.39, 0.13, 31],
            [0.74, 0.28, 1.49, 0.24, 0.21, 0.22, 32],
          ],
          [
            road,
            [-4.12, 1.28, 9, -1.28, 1.78, -1, 40],
            [1.84, 2.01, 6, -0.47, 1.64, 0, 36],
          ],
          [
            road,
            [-1.09, 1.83, 4.83, -0.12, 1.83, 0.36, 33],
            [0.34, 2.25, 3.36, -0.23, 2.06, 0.31, 32],
          ],
        ]);
      },
    },
    {
      chapter: 9,
      name: "Медная комната",
      place: "Аргос",
      hint: "Волны уносят ларец от Аргоса к острову Сериф.",
      source: "Аполлодор · Библиотека, II.4.1",
      note: "От Орфея рассказ возвращается к более раннему поколению героев. Аргосский царь Акрисий боится будущего внука. В этой версии Зевс проникает к Данае золотым дождём.",
      shots: [
        title(),
        story(
          "За несколько поколений до Орфея царь Аргоса Акрисий спросил оракула, будет ли у него сын.",
          7,
        ),
        say(
          "Прорицательница",
          "oracle",
          "У твоей дочери Данаи родится сын. И от руки этого мальчика ты умрёшь.",
        ),
        story(
          "Акрисий запер дочь в медной комнате под землёй. Но сквозь крышу к ней пролился золотым дождём Зевс.",
          7,
        ),
        say(
          "Даная",
          "danae",
          "Я назвала сына Персеем. Когда отец узнал о нём, он велел запереть нас в ларце и бросить в море.",
          7,
        ),
      ],
      direct(l) {
        const { prop, set, run, actor, hand, smooth } = l;
        const shrine = set(0.34, 0.32, 0.17, 0.21);
        l.floor();
        l.columns(0, 0, -4.73, 7, 1.68);
        l.fire(2.46, 0, -2.21, 1.16);
        prop("tripod", 0.17, 0, -0.61, 0.66);
        prop("omphalos", -2.9, 0, -1.2, 0.82);
        const king = actor("king", "aegeus", -1.49, 0, 0.1, 0.94);
        const seer = actor("oracle", "pythia", 1.19, 0, -0.19, -0.83);
        l.dust(312, 0xffd886, 0.48);
        run((t, u, i) => {
          const fear = i === 2 ? smooth(0.45, 0.9, u) : 0;
          king.joints.torso.rotation.x = 0.11 - 0.26 * fear;
          hand(king, "R", -0.94, -0.55 - 0.95 * fear, 0.23);
          hand(seer, "L", -0.91, -0.58, -0.32);
          hand(
            seer,
            "R",
            -0.58 - (i === 2 ? 1.31 * sin(u * PI) : 0),
            -0.29,
            0.28,
          );
        });
        const room = set(0.14, 0.1, 0.24, 0.29);
        l.floor(22, 0, 0x5b3028);
        for (let j = -6; j <= 6; j++) {
          l.block(
            j * 1.41,
            2.68,
            -1.79,
            1.4,
            5.57,
            0.28,
            j % 2 === 0 ? 0x8d4e35 : 0x7e4231,
          );
          l.block(j * 1.41 + 0.71, 2.76, -1.57, 0.14, 5.51, 0.16, 0xc6823b);
        }
        for (let h of [0.26, 3.6, 4.53])
          l.block(0, h, -1.46, 18.32, 0.21, 0.19, 0xbc783a);
        const doors = [-1, 1].map((s) =>
          l.block(s * 4.77, 2.45, 1.31, 4.88, 5.18, 0.12, 0x9e5838),
        );
        const danae = actor("danae", "creusa", 0.24, 0, 0.03, -0.47);
        const rain = Array.from({ length: 89 }, (_, j) =>
          prop(
            "goldBead",
            0,
            0,
            0,
            0.32,
            0,
            room,
            l.paint(j % 2 ? 0xffb736 : 0xffef8c, false),
          ),
        );
        run((t, u) => {
          const shut = smooth(0.02, 0.29, u);
          const shower = smooth(0.41, 0.73, u);
          doors.forEach((d, j) => {
            d.position.x = (j ? 1 : -1) * (4.97 - 2.55 * shut);
            d.visible = u < 0.305;
          });
          rain.forEach((b, j) => {
            const k = (0.87 * t + 0.142 * j) % 1;
            b.position.set(
              0.04 + (0.44 + 1.12 * k) * sin(18.31 * j),
              4.98 - 4.81 * k,
              0.03 + 0.81 * cos(1.42 * j),
            );
            b.scale.set(0.26, 1.19, 0.27).multiplyScalar(sin(PI * k) * shower);
          });
          hand(danae, "L", -0.91 - 0.52 * shower, -0.71, -0.49);
          hand(danae, "R", -1.21 - 0.72 * shower, -0.64, 0.39);
          danae.joints.head.rotation.x = 0.35 * shut - 0.87 * shower;
          l.spark.position.set(0.23, 2.86, 0.67);
          l.spark.intensity = 8.71 * shower;
        });
        const interior = set(0.26, 0.12, 0.09, 0.21);
        l.floor(22, 0, 0x532f29);
        l.dust(178, 0xffca69, 0.38);
        for (let j = -5; j <= 5; j++)
          l.block(
            j * 1.03,
            2,
            -0.79,
            1.01,
            4.1,
            0.21,
            j % 2 ? 0x512827 : 0x713627,
          );
        for (let y of [1.24, 2.92])
          l.block(0, y, -0.59, 11, 0.18, 0.16, 0xbd7532);
        const mother = actor("danae", "creusa", 0.35, -0.21, 0, -0.57);
        const child = prop("swaddled1", -0.08, 1.65, 0.57, 0.273);
        const lid = l.block(0, 5, 1.2, 7, 0.18, 4.3, 0x58252a);
        run((t, u) => {
          cradle(l, mother, child, t, -0.08, 0.57);
          child.position.y -= 0.04;
          const close = smooth(0.74, 0.99, u);
          lid.position.y = 4.98 - 1.98 * close;
          mother.joints.head.rotation.x -= 0.69 * smooth(0.53, 0.82, u);
          l.spark.position.set(0, 2.28, 2);
          l.spark.intensity = 4.72 * (1 - close);
          l.day.value = 0.32 * (1 - close);
        });
        return cut(l, [
          [
            shrine,
            [5.2, 2.6, 12, 0, 2.14, -1, 41],
            [1.82, 1.23, 8, 0, 1.73, 0, 35],
          ],
          [
            shrine,
            [0.33, 2.14, 5.77, -1.2, 1.79, 0.19, 34],
            [-2, 1.74, 4.26, -1.17, 1.84, 0, 31],
          ],
          [
            shrine,
            [-1.26, 2.59, 4.77, 0.94, 1.88, 0, 33],
            [0.46, 1.71, 3.31, 1.14, 2.18, -0.14, 32],
          ],
          [
            room,
            [0.73, 1.82, 6.73, 0, 1.83, 0, 38],
            [0.16, 1.33, 4.74, 0.25, 1.89, -0.16, 34],
          ],
          [
            interior,
            [0.08, 2.18, 3.48, 0.16, 1.72, 0.21, 33],
            [0.31, 1.14, 4.05, 0.17, 1.94, 0, 37],
          ],
        ]);
      },
    },
  ];
})();
