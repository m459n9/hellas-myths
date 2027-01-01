"use strict";
// Separate portrait stage: moving a model here never edits the active episode.
const repertoire = [
  [
    "gaia",
    "Гея",
    "Первая земля",
    "Сама Земля. Даёт жизнь Урану, горам и морю. Из её совета родится замысел Крона.",
    0,
  ],
  [
    "nyx",
    "Ночь",
    "Из Хаоса",
    "От Ночи и Эреба рождаются Эфир и День. В первой сцене им предстоит встретиться.",
    0,
  ],
  [
    "sky",
    "Уран",
    "Звёздное небо",
    "Сын и супруг Геи. Он не даёт детям выйти из недр Земли.",
    1,
  ],
  [
    "kron",
    "Крон",
    "Младший из титанов",
    "С серпом матери восстаёт против Урана. Позже и сам будет бояться собственного сына.",
    1,
  ],
  [
    "love",
    "Афродита",
    "Киприда",
    "В рассказе Гесиода она выходит из морской пены. Выросшая у её ног трава выдаёт прибытие богини.",
    1,
  ],
  [
    "mother",
    "Рея",
    "Мать олимпийцев",
    "Укрывает младшего сына на Крите и заворачивает в пелёнки тяжёлый камень.",
    2,
  ],
  [
    "zeus",
    "Зевс",
    "Громовержец",
    "Освобождает отцовских братьев. В дар от киклопов получает гром и молнию.",
    3,
  ],
  [
    "seaGod",
    "Посейдон",
    "Землеколебатель",
    "По жребию владеет морем. В пути Одиссей узнает, чего стоит гнев бога волн.",
    4,
  ],
  [
    "dead",
    "Аид",
    "Владыка теней",
    "Брат Зевса и Посейдона. Вместе с Персефоной правит миром мёртвых.",
    4,
  ],
  [
    "athena",
    "Афина",
    "Покровительница города",
    "Посейдон ударил трезубцем в скалу. В ответ Афина вырастила оливу.",
    4,
  ],
  [
    "fire",
    "Прометей",
    "Друг смертных",
    "Там, где Зевс видит неповиновение, титан видит шанс вернуть людям огонь.",
    5,
  ],
  [
    "pandora",
    "Пандора",
    "Дар богов",
    "Получает дары от многих бессмертных. Когда она поднимает крышку сосуда, беды расходятся по земле.",
    6,
  ],
  [
    "deucalion",
    "Девкалион",
    "После потопа",
    "Вместе с Пиррой спасается в ларце. Там, где падают их камни, появляются люди.",
    6,
  ],
  [
    "kore",
    "Персефона",
    "Кора",
    "Дочь Деметры и царица мира теней. С её возвращением земля снова приносит плоды.",
    7,
  ],
  [
    "grain",
    "Деметра",
    "Хранительница хлеба",
    "В поисках дочери останавливает рост посевов. Даже Зевс вынужден услышать её.",
    7,
  ],
  [
    "singer",
    "Орфей",
    "Певец из Фракии",
    "Играет перед Аидом и Персефоной. Впереди путь, на котором нельзя оглянуться.",
    8,
  ],
  [
    "ghost",
    "Эвридика",
    "За спиной Орфея",
    "После укуса змеи оказывается среди мёртвых. Сумеет ли муж довести её до света?",
    8,
  ],
  [
    "wing",
    "Персей",
    "Щит Афины",
    "Отправился за головой Медузы. Чтобы остаться в живых, должен смотреть на отражение.",
    9,
  ],
  [
    "stone",
    "Медуза",
    "Горгона",
    "Единственная смертная из трёх сестёр. Её взгляд обращает живых в камень.",
    9,
  ],
  [
    "atlasTitan",
    "Атлант",
    "На краю земли",
    "Брат Прометея. Держит небо на плечах. Ради яблок Гесперид Геракл ненадолго разделит его участь.",
    10,
  ],
  [
    "lion",
    "Геракл",
    "Сын Алкмены",
    "Носит шкуру Немейского льва. Чтобы освободиться от службы Эврисфею, совершит двенадцать подвигов.",
    10,
  ],
  [
    "hippolyta",
    "Ипполита",
    "Царица амазонок",
    "Её пояс был знаком власти, даром отца Ареса. Геракл попросил пояс для Адметы. Гера воспользовалась тем, что амазонки бросились на защиту царицы.",
    10,
  ],
  [
    "abderus",
    "Абдер",
    "Товарищ Геракла",
    "Сын Гермеса из Опунта. В рассказе Аполлодора Абдер погибает у берега Фракии, когда Геракл поручает ему кобылиц. С его именем связывали основание города Абдеры.",
    10,
  ],
  [
    "diomedesThrace",
    "Диомед",
    "Царь бистонов",
    "Кобылиц фракийского царя кормили человеческим мясом. В Троянской войне появится другой Диомед, сын Тидея. У царя бистонов отец — Арес.",
    10,
  ],
  [
    "hunt",
    "Артемида",
    "Владычица охоты",
    "Керинейская лань посвящена этой богине. Гераклу придётся доставить животное живым.",
    10,
  ],
  [
    "captain",
    "Ясон",
    "Предводитель аргонавтов",
    "Отправляется в Колхиду за золотым руном. Условия царя Ээта кажутся невыполнимыми.",
    11,
  ],
  [
    "witch",
    "Медея",
    "Дочь Ээта",
    "Помогает Ясону укротить быков и усыпить стража руна.",
    11,
  ],
  [
    "prince",
    "Тесей",
    "Афинский царевич",
    "Спускается в Лабиринт вместе с другими афинянами. На берегу его будет ждать отец.",
    12,
  ],
  [
    "ariadne",
    "Ариадна",
    "Хозяйка нити",
    "Дочь царя Миноса. Узнала у Дедала, как можно найти дорогу обратно.",
    12,
  ],
  [
    "bull",
    "Минотавр",
    "В сердце Лабиринта",
    "Сын Пасифаи и критского быка. В бою страшен его разбег.",
    12,
  ],
  [
    "oedipus",
    "Эдип",
    "У ворот Фив",
    "Решает загадку Сфинкс. Ответ на вопрос о собственном происхождении дастся куда тяжелее.",
    13,
  ],
  [
    "queen",
    "Гера",
    "Царица богов",
    "Обещает Парису власть. За золотое яблоко с ней спорят Афина и Афродита.",
    14,
  ],
  [
    "paris",
    "Парис",
    "Суд на горе Ида",
    "Сын Приама выбирает между тремя богинями. Его решение изменит судьбу Трои.",
    14,
  ],
  [
    "troyan",
    "Гектор",
    "Защитник Трои",
    "Встречает жену и сына у городских ворот. За стенами его ждёт Ахилл.",
    15,
  ],
  [
    "fast",
    "Ахилл",
    "Сын Фетиды",
    "После смерти Патрокла возвращается в бой. На новом щите героя Гефест изобразил мир.",
    15,
  ],
  [
    "old",
    "Приам",
    "Царь Трои",
    "Пробирается в стан ахейцев и просит Ахилла отдать тело Гектора.",
    15,
  ],
  [
    "giant",
    "Полифем",
    "Сын Посейдона",
    "Этот киклоп запирает пещеру камнем, который не сдвинуть даже всем спутникам Одиссея.",
    17,
  ],
  [
    "messenger",
    "Гермес",
    "Вестник богов",
    "Проводит Приама через вражеский стан. Позже даёт Одиссею траву против чар Кирки.",
    18,
  ],
  [
    "sailor",
    "Одиссей",
    "Царь Итаки",
    "Придумал, как проникнуть за стены Трои. Дома его ждёт испытание с луком и двенадцатью секирами.",
    19,
  ],
  [
    "wife",
    "Пенелопа",
    "Тайна оливы",
    "Днём ткёт саван, ночью разбирает нити. Один вопрос поможет ей узнать вернувшегося мужа.",
    19,
  ],
  [
    "daedalus",
    "Дедал",
    "Мастер из Афин",
    "Построил Лабиринт по приказу Миноса. Оказавшись в нём пленником, нашёл для себя и сына дорогу по воздуху.",
    12,
  ],
  [
    "icarus",
    "Икар",
    "Сын Дедала",
    "Сначала он лишь играет с пухом и воском у отцовских рук. В воздухе Икар так радуется полёту, что забывает о предостережении.",
    12,
  ],
  [
    "orestes",
    "Орест",
    "Сын Агамемнона и Клитемнестры",
    "Мать убила отца. По велению Аполлона Орест убил мать. В Афинах он должен ответить за пролитую кровь.",
    16,
  ],
  [
    "fury",
    "Эринии",
    "Хор трагедии Эсхила",
    "Родились из крови Урана. Преследуют Ореста за убийство матери. Одна фигура на сцене представляет весь хор.",
    16,
  ],
  [
    "smith",
    "Гефест",
    "Кузнец Олимпа",
    "В одной из версий рождения Афины Гефест рассекает топором голову Зевса. Богиня выходит сразу в доспехах.",
    4,
    0,
  ],
  [
    "sisKing",
    "Сизиф",
    "Царь Коринфа",
    "За тайну похитителя Эгины её отец Асоп дарит городу источник. Теперь Сизифу придётся отвечать перед Зевсом.",
    8,
    1,
  ],
  [
    "asopus",
    "Асоп",
    "Отец Эгины",
    "Речной бог ищет пропавшую дочь. Сизиф знает, кто её унёс. У их сделки окажется высокая цена.",
    8,
    1,
  ],
  [
    "death",
    "Танатос",
    "Сын Ночи",
    "Смерть приходит за Сизифом и сама оказывается в цепях. Пока Танатос связан, люди перестают умирать.",
    8,
    1,
  ],
  [
    "ares",
    "Арес",
    "Бог войны",
    "Когда Сизиф перехитрил саму Смерть, Арес освободил Танатоса и передал ему хитреца.",
    8,
    1,
  ],
  [
    "sisDead",
    "Сизиф в Аиде",
    "За гребнем горы",
    "Царь навечно прикован к труду. Одиссей видит, как у самой вершины камень срывается и катится вниз.",
    8,
    1,
  ],
  [
    "atalanta",
    "Аталанта",
    "Охотница",
    "Первой ранит вепря на Калидонской охоте. Состязание с ней в беге станет смертельным испытанием для женихов.",
    11,
    2,
  ],
  [
    "meleager",
    "Мелеагр",
    "Сын Ойнея",
    "Сражает вепря и отдаёт шкуру Аталанте. Ссора из-за награды оборачивается расправой над родичами и его собственной смертью.",
    11,
    2,
  ],
  [
    "runner",
    "Меланион",
    "Три золотых яблока",
    "Чтобы победить Аталанту в беге, жених просит Афродиту о помощи. У Овидия соперника охотницы зовут Гиппомен.",
    11,
    2,
  ],
  [
    "deiphobus",
    "Облик Деифоба",
    "У стен Трои",
    "Брат Гектора остался в городе. Кто же вышел за стены и пообещал сражаться рядом с ним?",
    15,
    3,
  ],
  [
    "youngSailor",
    "Юный Одиссей",
    "На Парнасе",
    "На охоте с братьями матери получает рану от клыка вепря. След этой встречи сохранится на всю жизнь.",
    19,
    4,
  ],
  [
    "beggar",
    "Нищий на Итаке",
    "Под чужим лицом",
    "С помощью Афины Одиссей возвращается во дворец неузнанным. Однако не всё может скрыть волшебство.",
    19,
    4,
  ],
  [
    "eurycleia",
    "Эвриклея",
    "Кормилица",
    "Она нянчила Одиссея ещё младенцем. Омывая ноги страннику, узнаёт хозяина дома по старому шраму.",
    19,
    4,
  ],
  [
    "laertes",
    "Лаэрт",
    "Отец Одиссея",
    "Пока сын скитается по морям, старик ухаживает за садом. У каждого дерева здесь есть история, известная им обоим.",
    19,
  ],
];
const portraits = (() => {
  repertoire.push(
    ...regions.map((r, i) => [
      r.role,
      r.speaker,
      r.name,
      r.hello,
      r.chapters[0] - 1,
      undefined,
      i,
    ]),
  );
  let engine,
    stage,
    cam,
    rig,
    actor,
    idx = 0,
    turn = 0.28,
    drag,
    action = 0,
    last = 0,
    mode;
  function setup() {
    if (!engine) {
      engine = new T.WebGLRenderer({ alpha: true, antialias: true });
      engine.setClearColor(0, 0);
      stage = new T.Scene();
      cam = new T.OrthographicCamera(-2, 2, 2, -2, 0.01, 40);
      const light = new T.DirectionalLight(0xffeac1, 2);
      light.position.set(-2, 6, 5);
      stage.add(light, new T.HemisphereLight(0xfff4dd, 0xa083c2, 1.5));
    }
  }
  function use(role, where, newMode) {
    setup();
    release();
    Object.assign(cam, { left: -2, right: 2, top: 2, bottom: -2, far: 40 });
    if (engine.getPixelRatio() !== (save.fine ? 1.5 : 1))
      engine.setPixelRatio(save.fine ? 1.5 : 1);
    const surface = engine.domElement;
    where.appendChild(surface);
    if (newMode !== mode)
      engine.setSize(
        newMode === "gallery" ? 784 : 300,
        newMode === "gallery" ? 784 : 300,
        false,
      );
    mode = newMode;
    actor = {
      showRole: role,
      episode: mode !== "gallery",
      x: 0,
      y: 0,
      id: role,
      rotation: 0.23,
      swing: 0,
    };
    rig = buildFigure(actor);
    stage.add(rig.base);
    cam.position.set(0, mode === "gallery" ? 2.33 : 2.35, 8);
    cam.lookAt(0, mode === "gallery" ? 1.38 : 2.17, 0);
    cam.zoom = mode === "gallery" ? (rig.joints.sparL ? 0.91 : 1.164) : 2.35;
    cam.updateProjectionMatrix();
    turn = 0.29;
    drag = null;
    last = 0;
    action = 0;
    render();
  }
  function render() {
    if (!rig || mode !== state || !engine.domElement.isConnected) return;
    const inGallery = state === "gallery";
    if (!inGallery && (!scene || scene.full || scene.movie || t - last < 0.042))
      return;
    last = t;
    if (inGallery) {
      actor.previewRun = action === 1;
      actor.swing = action === 2 ? Math.max(0, 0.34 - (t % 1.22)) : 0;
      actor.raising = action === 3;
      actor.monologue = action === 4;
      actor.rotation = turn + (drag ? 0 : 0.155 * Math.sin(t * 1.36));
    } else actor.rotation = 0.33 + 0.061 * Math.sin(t * 3);
    poseFigure(actor, rig, 2.43);
    engine.render(stage, cam);
  }
  function talk() {
    const line = scene.line;
    const role =
      lineName(line) === "Фиванский пастух"
        ? "herdsman"
        : lineName(line) === "Коринфский вестник"
          ? "envoy"
          : line.id;
    const show = !scene.full && !!studio.roles[role];
    $("script").classList.toggle("live", show);
    $("bust").replaceChildren();
    if (show) use(role, $("bust"), "film");
  }
  function move(n) {
    idx = (idx + n + repertoire.length) % repertoire.length;
    const [role, name, subtitle, info, chapter, route] = repertoire[idx];
    $("statue").replaceChildren();
    $("heroTitle").textContent = name;
    $("heroTag").textContent = subtitle;
    $("heroInfo").textContent = info;
    $("heroJump").textContent =
      "Глава " + roman(chapter) + " · " + chapters[chapter].title + "  ›";
    if (laterNames[role])
      $("heroJump").textContent =
        insertScenes[journeys[chapter].at(-1).kind].title + "  ›";
    $("heroJump").onclick = () =>
      laterNames[role] ? enter(chapter, false, true) : enter(chapter, true);
    if (!laterNames[role] && !availableChapter(chapter)) {
      $("heroJump").textContent = "Читать · " + chapters[chapter].title + "　›";
      $("heroJump").onclick = () => {
        contents();
        library(0, chapter);
      };
    }
    if (route !== undefined) {
      $("heroJump").textContent = paths[route].title + "　›";
      $("heroJump").onclick = () => roads.open(route);
    }
    const area = repertoire[idx][6];
    if (area !== undefined) {
      $("heroJump").textContent = "На карте · " + regions[area].name + "　›";
      $("heroJump").onclick = () => {
        launchWalk();
        wander.map(area);
      };
    }
    $("roster").value = idx;
    use(role, $("statue"), "gallery");
    choose(0);
  }
  function choose(n) {
    action = n;
    document
      .querySelectorAll("#moves button")
      .forEach((el, i) => el.classList.toggle("active", n === i));
    if (n === 2) {
      rig.slash = t;
      actor.swing = 0.31;
    }
  }
  function open() {
    setState("gallery");
    $("overlay").innerHTML = `<div id="theatre">
  <button class="returnTitle" onclick="contents()">‹　Книга</button>
  <div class="showpiece"><div class="stars"></div><div id="statue"></div><small>Потяните мышью, чтобы повернуть</small></div>
  <div id="profile"><div class="cap">Герои Эллады</div>
  <div class="row"><button aria-label="Предыдущий персонаж" onclick="portraits.move(-1)">‹</button><select id="roster" aria-label="Персонаж">${repertoire.map((v, i) => '<option value="' + i + '">' + String(i + 1).padStart(2, "0") + "　" + v[1] + "</option>").join("")}</select><button aria-label="Следующий персонаж" onclick="portraits.move(1)">›</button></div>
  <h2 id="heroTitle"></h2><b id="heroTag"></b><p id="heroInfo"></p>
  <div class="row" id="moves">${["Покой", "Бег", "Удар", "Жест", "Речь"].map((n, i) => '<button onclick="portraits.choose(' + i + ')">' + n + "</button>").join("")}</div>
  <button id="heroJump" class="primary"></button></div></div>`;
    $("roster").onchange = (e) => move(+e.target.value - idx);
    let el = $("statue");
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, turn };
    };
    el.onpointermove = (e) => {
      if (drag) turn = drag.turn + ((e.clientX - drag.x) * 0.014) / styleScale;
    };
    el.onlostpointercapture = () => (drag = null);
    move(0);
  }
  // The gallery renderer also projects the dramatic interludes onto the game's canvas.
  // One shared, transparent pass keeps poses and costumes consistent across scenes.
  let ensemble = [],
    shot;
  function tableau(blocking) {
    setup();
    if (mode !== "tableau" || shot !== scene) {
      release();
      shot = scene;
      if (mode !== "tableau") engine.setSize(1440, 560, false);
      mode = "tableau";
      cam.position.set(720, 280, 2200);
      cam.lookAt(720, 280, 0);
      Object.assign(cam, {
        left: -720,
        right: 720,
        top: 280,
        bottom: -280,
        zoom: 1,
        far: 3600,
      });
      cam.updateProjectionMatrix();
    }
    blocking.forEach(
      ([id, x, y, height, angle, opacity = 1, tilt = 0, gesture = 0], i) => {
        let member = ensemble[i];
        if (member && member.a.id !== id) {
          stage.remove(member.r.base);
          member.r.mat.dispose();
          member = null;
        }
        if (!member) {
          const a = {
            id,
            showRole: id,
            x: i + 1,
            y: 0,
            rotation: angle,
            stagePlayer: true,
          };
          const r = buildFigure(a);
          r.mat.transparent = true;
          member = ensemble[i] = { a, r };
          stage.add(r.base);
        }
        const { a, r } = member;
        a.rotation = angle;
        r.mat.opacity = clamp(opacity, 0, 1);
        r.base.visible = opacity > 0.002;
        if (!r.base.visible) return;
        r.base.position.set(x, 560 - y, 15 * i);
        poseFigure(a, r, height * 0.935);
        r.base.rotation.x = tilt;
        if (
          g.kind === "orchard" &&
          scene?.line?.id === "laertes" &&
          scene.full
        ) {
          for (let side of [-1, 1]) {
            const key = side === -1 ? "L" : "R";
            const upper = r.joints["arm" + key],
              lower = r.joints["elbow" + key];
            const reach = i === 0 ? -1.32 : -1.53;
            upper.rotation.x += (reach - upper.rotation.x) * gesture;
            upper.rotation.z += (side * 0.29 - upper.rotation.z) * gesture;
            upper.rotation.y += (side * 0.28 - upper.rotation.y) * gesture;
            lower.rotation.x += (-0.36 - lower.rotation.x) * gesture;
            lower.rotation.z += (-side * 0.53 - lower.rotation.z) * gesture;
          }
          r.joints.head.rotation.x += 0.17 * gesture;
          r.joints.head.rotation.y += 0.32 * gesture;
        } else {
          r.joints.armL.rotation.x -= gesture * 0.87;
          r.joints.elbowL.rotation.x -= gesture * 0.64;
          r.joints.armL.rotation.z -= gesture * 0.35;
        }
        r.joints.head.rotation.y += 0.16 * Math.sin(t * 1.18 + i);
        c.save();
        c.globalAlpha *= opacity;
        if (!active() || g.kind !== "flight") shadow(x, y, height * 0.58);
        c.restore();
      },
    );
    engine.render(stage, cam);
    c.drawImage(engine.domElement, 0, 0);
  }
  function release() {
    for (const b of ensemble) {
      stage.remove(b.r.base);
      b.r.mat.dispose();
    }
    ensemble = [];
    shot = null;
    if (rig) {
      stage.remove(rig.base);
      rig.mat.dispose();
      rig = null;
    }
  }
  const icons = new Map();
  function badgeFor(role) {
    if (!studio.roles[role]) return file(ch.guide + ".webp");
    const key = role + ":" + g.kind + ":" + index;
    if (!icons.has(key)) {
      use(role, document.createDocumentFragment(), "badge");
      poseFigure(actor, rig, 2.43);
      cam.zoom = 2.93;
      cam.lookAt(0, 2.223, 0);
      cam.updateProjectionMatrix();
      engine.render(stage, cam);
      icons.set(key, engine.domElement.toDataURL("image/webp", 0.9));
      release();
    }
    return icons.get(key);
  }
  return { open, move, choose, render, talk, tableau, badgeFor };
})();
