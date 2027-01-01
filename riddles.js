"use strict";
// Each puzzle belongs to a specific action. The layout, measurements and
// constraints are game rules. Only the resulting scene enters the myth album.
const riddles = (() => {
  const catalog = {};
  function add(where, type, title, story, rule, clue, data, ending) {
    catalog[where] = { where, type, title, story, rule, clue, data, ending };
  }
  const trail = (id, title, story, clue, path, ending) =>
    add(
      id,
      "trail",
      title,
      story,
      "От ◆ до ✦. Каждую плиту пройдите один раз, числа — по порядку. Без диагоналей.",
      clue,
      path,
      ending,
    );
  const flow = (id, title, story, clue, path, ending) =>
    add(
      id,
      "flow",
      title,
      story,
      "Поверните секции щелчком. Проведите линию от солнца до звезды через три кольца.",
      clue,
      path,
      ending,
    );
  const pour = (id, title, story, clue, caps, ending) =>
    add(
      id,
      "pour",
      title,
      story,
      "Поделите поровну между большими кувшинами. Выберите откуда и куда лить. Поток остановится у края.",
      clue,
      caps,
      ending,
    );
  const seals = (id, title, story, clue, n, goal, presses, ending) =>
    add(
      id,
      "seals",
      title,
      story,
      "Повторите узор справа. Нажатие меняет знак и его соседей по стороне.",
      clue,
      { n, goal, presses },
      ending,
    );
  const order = (id, title, story, clue, words, ending) =>
    add(
      id,
      "order",
      title,
      story,
      "Соберите по порядку. Нажмите на две строки для обмена.",
      clue,
      words.split("|"),
      ending,
    );
  seals(
    "0:2",
    "Хребет Геи",
    "Камень под пальцами дрожит. Поднимите пять вершин и оставьте между ними низины, куда сбежит вода.",
    "Начните с верхнего ряда. Чтобы исправить одну плиту, троньте соседнюю прямо под ней.",
    3,
    [0, 2, 4, 6, 8],
    [1, 3, 4, 8],
    "Из складок Земли поднимаются горы.",
  );
  trail(
    "1:1",
    "Тропа в темноте",
    "Крон крадётся с серпом. Примните траву по всей поляне, чтобы следы не выдали место засады.",
    "Из верхнего левого угла идите вдоль верхней кромки. В правый карман есть лишь один вход и один выход.",
    [0, 1, 2, 7, 8, 3, 4, 9, 14, 13, 18, 23, 22, 17, 12, 11, 6, 5],
    "Трава примята. Уран спускается к Гее.",
  );
  order(
    "2:4",
    "Последний станет первым",
    "В нашей постановке Крон возвращает всё проглоченное в обратном порядке. Восстановите эту цепочку. Первой была Гестия, сразу за ней Деметра. После Геры пришёл черёд двух братьев. Посейдон младше Аида. Последним Крон проглотил свёрток Реи.",
    "Нужен обратный порядок. Кому ближе всего был выход? Начните с того, что даже не дышит.",
    "Камень|Посейдон|Аид|Гера|Деметра|Гестия",
    "Камень падает первым. За ним выходят на свет дети Крона.",
  );
  seals(
    "3:0",
    "Засовы Тартара",
    "Зевс сбил наружные оковы. За ними ещё одна дверь. Поднимите все бронзовые засовы, чтобы вывести сторуких из тьмы.",
    "Работайте сверху вниз. Крайний засов задевает меньше соседей.",
    3,
    [0, 1, 2, 3, 4, 5, 6, 7, 8],
    [0, 2, 3, 4, 7],
    "Освобождённые сторукие идут за Зевсом.",
  );
  pour(
    "4:2",
    "Первая давильня",
    "Афина дала городу оливу. Отмерьте две равные доли масла для светильников и кухни. На глине нет делений.",
    "Заполните средний кувшин. Если отлить из него в малый, останутся две меры. Повторите это с двумя мерами в малом.",
    [8, 5, 3],
    "Часть масла пойдёт в светильники. Остальное останется для еды.",
  );
  flow(
    "5:2",
    "Уголь в стебле",
    "Ветер задувает искру Прометея. Состыкуйте полые отрезки тростника. Огонь должен пройти под защитой сердцевины до самого очага.",
    "Поверните первый изгиб вверх. Проследите путь от очага в обратную сторону.",
    [20, 15, 10, 11, 16, 17, 12, 7, 8, 13, 14, 9, 4, 3, 2, 1, 0, 5, 6],
    "Под золой вспыхивает первый человеческий очаг.",
  );
  seals(
    "6:1",
    "Одна искра",
    "Беды вырываются из пифоса. Закройте все щели вокруг единственного огонька на дне. Это Надежда.",
    "Начните с крайних плиток. Центральную можно трогать, если в конце она снова светится.",
    3,
    [4],
    [0, 3, 5, 6, 7, 8],
    "Под крышкой остаётся Надежда.",
  );
  flow(
    "7:1",
    "Взгляд Гелиоса",
    "Деметра ищет дочь. Проведите солнечный луч над полями до разлома в земле, куда скрылась колесница Аида.",
    "Кольца отмечают следы колёс. Луч начинает путь в правом нижнем углу и идёт вверх.",
    [24, 19, 18, 23, 22, 21, 20, 15, 10, 11, 12, 7, 8, 9, 4, 3, 2, 1, 6, 5],
    "Одному Гелиосу было видно, куда ушла колесница.",
  );
  trail(
    "8:1",
    "Там, где молчат шаги",
    "За спиной Орфея тишина. Пройдите между тенями, не возвращаясь по своим следам. Выход из Аида уже виден.",
    "Держитесь вдоль внешнего края, пока не доберётесь до нижней стороны. Не отрежьте проход к центру.",
    [4, 3, 2, 1, 0, 5, 10, 15, 20, 21, 22, 17, 16, 11, 6, 7, 8, 13, 18, 23, 24],
    "Уже виден свет. Но успела ли Эвридика выйти следом?",
  );
  flow(
    "9:1",
    "Полированная бронза",
    "Персей смотрит только в щит. Направьте отблеск по чеканным бороздам от края щита к отражению Медузы.",
    "Начало в середине левого края. Обойдите пустое место сверху. К звезде подведите луч с запада.",
    [
      10, 5, 0, 1, 6, 11, 12, 13, 8, 3, 4, 9, 14, 19, 24, 23, 22, 21, 20, 15,
      16, 17,
    ],
    "Теперь рука Персея может следовать за отражением.",
  );
  flow(
    "10:4",
    "Двор Авгия",
    "Оба берега вскрыты. Проложите русло через скотный двор, чтобы поток прошёл через все загоны и вышел за стену.",
    "От истока идите вниз, потом налево. Последний поворот ведёт к стоку сверху.",
    [
      2, 7, 6, 5, 10, 15, 20, 21, 22, 17, 18, 23, 24, 19, 14, 9, 4, 3, 8, 13,
      12, 11, 16,
    ],
    "Вода подхватывает грязь. К вечеру двор будет чист.",
  );
  trail(
    "11:2",
    "Борозда Ареса",
    "Огнедышащие быки тянут плуг Ясона. Засейте зубами дракона каждую делянку, не вспахивая одну землю дважды.",
    "От нижнего края выйдите к левому. Сначала обогните поле, только потом возвращайтесь внутрь.",
    [
      20, 15, 10, 5, 0, 1, 2, 3, 4, 9, 14, 19, 24, 23, 22, 21, 16, 11, 6, 7, 8,
      13, 18, 17, 12,
    ],
    "В бороздах задвигались острия копий.",
  );
  order(
    "12:0",
    "Обещание Тесея",
    "Ариадна хочет знать, как вы выведете пленников. Соберите план от первого шага до последнего. Сменить парус надо до того, как Эгей увидит корабль с берега.",
    "Сначала закрепите конец. Идти с клубком назад можно лишь после встречи с чудовищем. Белый парус — обещание живого сына.",
    "Привязать нить у входа|Разматывать клубок на пути вглубь|Найти Минотавра|Смотать нить на обратном пути|Вывести пленников на корабль|Поднять белый парус",
    "План готов. Сумеет ли Тесей сдержать все обещания?",
  );
  order(
    "13:2",
    "Две судьбы",
    "Пастух отдал ребёнка коринфянину. Сын Полиба бежал от пророчества, а старика встретил ещё до Сфинкс. Царь Фив начал поиски во время чумы. Соедините показания в одну жизнь.",
    "Начните с находки на горе. Между бегством из Коринфа и разгадкой Сфинкс поставьте встречу у трёх дорог.",
    "Ребёнка уносят с Киферона|Полиб растит приёмного сына|Юноша покидает Коринф|Путник убивает старика|Чужеземец побеждает Сфинкс|Царь разыскивает убийцу Лая",
    "У всех этих людей одно имя. Эдип искал самого себя.",
  );
  order(
    "14:0",
    "На склоне Иды",
    "Гермес собирается представить Парису трёх богинь. За каждой положите её дар. Сначала выступит жена Зевса, последней — рождённая из пены. Шлем принадлежит той, кто обещает победу.",
    "Составьте три пары. Гера правит вместе с Зевсом. Афина покровительствует воинам. Афродита обещает любовь.",
    "Гера|Царская власть|Афина|Победа в битвах|Афродита|Любовь Елены",
    "Три дара. Яблоко можно вручить лишь одной богине.",
  );
  seals(
    "15:1",
    "Край щита",
    "Гефест выковал города войны и мира. Замкните вокруг них обод Океана. Середину щита оставьте тёмной.",
    "Попробуйте тронуть две угловые плитки верхнего ряда, а затем добирайте недостающие звёзды рядом снизу.",
    4,
    [0, 1, 2, 3, 4, 7, 8, 11, 12, 13, 14, 15],
    [0, 3, 4, 6, 8, 9, 13, 14, 15],
    "Океан опоясывает щит. Фетида несёт доспехи сыну.",
  );
  trail(
    "16:2",
    "Ночная стража",
    "У ворот Трои ещё стоят часовые. Снимите по одному засову с каждой секции. Пройденная панель падает в темноту.",
    "Идите от звезды в обратном порядке мысленно. В углу с двумя соседями придётся повернуть.",
    [
      19, 24, 23, 22, 21, 20, 15, 10, 5, 0, 1, 6, 11, 16, 17, 12, 7, 2, 3, 4, 9,
      8, 13, 18,
    ],
    "Ворота раскрыты. Греки возвращаются к городу.",
  );
  pour(
    "17:1",
    "Крепкое вино",
    "Мех Марона полон. Отделите половину для Полифема. Не потеряйте ни капли в темноте пещеры.",
    "Из семи дважды вычтите три. Остаток в одну меру поможет отлить ровно две из следующего полного кувшина.",
    [10, 7, 3],
    "Одиссей подносит великану вино Марона.",
  );
  pour(
    "18:1",
    "Дар Гермеса",
    "Белый цветок, чёрный корень. Сохраните половину настоя моли про запас, прежде чем войти в дом Кирки.",
    "Оставьте в среднем сосуде две меры и перелейте их в малый. В следующий раз в малый войдут лишь три.",
    [12, 7, 5],
    "Одиссей готов к встрече с волшебницей.",
  );
  seals(
    "19:0",
    "Пока дом спит",
    "При свете факела Пенелопа разбирает дневную работу. Распустите все золотые стежки до рассвета.",
    "Начните с двух внутренних стежков в верхнем ряду. Теперь смотрите, какие из них остались, и нажимайте строго под ними.",
    4,
    [],
    [1, 2, 4, 5, 7, 8, 10, 12, 13, 15],
    "К рассвету ткань снова той же длины. Женихам придётся ждать.",
  );
  let puzzle,
    s,
    selected = -1,
    message = "";
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const dx = [-5, 1, 5, -1];
  const adjacent = (i, j, n) =>
    Math.abs((i % n) - (j % n)) +
      Math.abs(Math.floor(i / n) - Math.floor(j / n)) ===
    1;
  const turn = (a, k = 1) => ((a << k) | (a >> (4 - k))) & 15;
  function pipe(i) {
    const l = puzzle.data,
      k = l.indexOf(i);
    if (k < 0) return [5, 3, 12, 10][i % 4];
    return (
      (k ? 1 << dx.indexOf(l[k - 1] - i) : 0) |
      (k < l.length - 1 ? 1 << dx.indexOf(l[k + 1] - i) : 0)
    );
  }
  const nodes = () =>
    [0.23, 0.5, 0.77].map(
      (q) => puzzle.data[Math.floor(puzzle.data.length * q)],
    );
  function water(b) {
    const wet = [puzzle.data[0]];
    while (wet.length <= 25) {
      const a = wet.at(-1);
      const j = dx.findIndex(
        (d, i) =>
          b[a] & (1 << i) &&
          !wet.includes(a + d) &&
          adjacent(a, a + d, 5) &&
          b[a + d] & (1 << ((i + 2) % 4)),
      );
      if (j < 0) break;
      wet.push(a + dx[j]);
    }
    return wet;
  }
  function flip(b, i) {
    return b.map(
      (v, j) => v ^ Number(j === i || adjacent(i, j, puzzle.data.n)),
    );
  }
  const pattern = () =>
    range(puzzle.data.n ** 2).map((i) => Number(puzzle.data.goal.includes(i)));
  function initial() {
    const d = puzzle.data;
    switch (puzzle.type) {
      case "trail":
        return [d[0]];
      case "pour":
        return [d[0], 0, 0];
      case "order":
        return [
          [4, 2, 1, 5, 0, 3],
          [2, 0, 5, 1, 3, 4],
          [3, 5, 1, 4, 0, 2],
          [1, 5, 3, 4, 2, 0],
        ][index % 4];
      case "seals":
        return d.presses.reduce(flip, pattern());
      case "flow":
        return range(25).map((i) =>
          [d[0], d.at(-1)].includes(i)
            ? pipe(i)
            : turn(pipe(i), 1 + ((i * 7 + index) % 3)),
        );
    }
  }
  function solved(b) {
    const d = puzzle.data;
    switch (puzzle.type) {
      case "seals":
        return pattern().every((e, i) => b[i] === e);
      case "trail":
        return b.length === d.length && b.at(-1) === d.at(-1);
      case "pour":
        return !b[2] && b[0] === b[1];
      case "order":
        return b.every((v, i) => v === i);
      case "flow": {
        const wet = water(b);
        return wet.includes(d.at(-1)) && nodes().every((i) => wet.includes(i));
      }
    }
  }
  function commit() {
    if (!standaloneScene) {
      save.stages[index].riddle = s;
      write();
    }
  }
  function begin(stored) {
    puzzle = catalog[index + ":" + beatNo];
    if (!puzzle || standaloneScene || g.answered) return false;
    selected = -1;
    message = "";
    s = stored || { board: initial(), past: [], hints: 0, moves: 0 };
    if (!stored) {
      Object.assign(save.stages[index], { x: p.x, y: p.y, hp: p.hp });
    }
    setState("riddle");
    commit();
    show();
    return true;
  }
  function check() {
    if (state !== "riddle") return;
    if (!solved(s.board)) {
      fx("low");
      return notify(
        puzzle.type === "order"
          ? "Проверьте соседей. На своём месте " +
              s.board.filter((v, i) => i === v).length +
              " из 6."
          : "Ещё не всё сходится.",
      );
    }
    const book = (save.solutions ??= {});
    const best = book[puzzle.where];
    if (
      !best ||
      s.hints < best.hints ||
      (s.hints === best.hints && s.moves < best.moves)
    )
      book[puzzle.where] = { hints: s.hints, moves: s.moves };
    g.answered = true;
    // Leave the solved panel resumable until the next checkpoint. Closing
    // the app while reading the illustration must not restart a tough fight.
    write();
    setState("field");
    succeed();
  }
  function notify(txt) {
    message = txt;
    $("puzzleNotice").textContent = txt;
  }
  function play(i) {
    if (state !== "riddle" || solved(s.board)) return;
    const d = puzzle.data,
      b = s.board.slice();
    let next = b;
    switch (puzzle.type) {
      case "trail": {
        if (b.at(-2) === i) return undo();
        if (b.includes(i) || !adjacent(b.at(-1), i, 5))
          return notify("Выберите соседнюю свободную плиту.");
        if (i === d.at(-1) && b.length !== d.length - 1)
          return notify("До выхода нужно пройти все плиты.");
        const marks = nodes();
        if (marks.includes(i) && marks.find((n) => !b.includes(n)) !== i)
          return notify("Сначала пройдите меньшие числа.");
        b.push(i);
        break;
      }
      case "seals":
        next = flip(b, i);
        break;
      case "flow":
        if ([d[0], d.at(-1)].includes(i)) return;
        b[i] = turn(b[i]);
        break;
      case "order":
      case "pour": {
        if (selected < 0 || selected === i) {
          if (puzzle.type === "pour" && !b[i])
            return notify("Этот сосуд пуст.");
          selected = selected === i ? -1 : i;
          if (s.guide && selected >= 0 && s.guide[0][0] !== selected) {
            delete s.guide;
            commit();
          }
          message = "";
          return draw();
        }
        if (puzzle.type === "order") [b[i], b[selected]] = [b[selected], b[i]];
        else {
          const volume = Math.min(b[selected], d[i] - b[i]);
          if (!volume) return notify("В этом сосуде больше нет места.");
          b[i] += volume;
          b[selected] -= volume;
        }
        selected = -1;
        break;
      }
    }
    delete s.guide;
    s.past.push(s.board);
    if (s.past.length > 120) s.past.shift();
    s.board = next;
    s.moves++;
    message = "";
    commit();
    draw();
    fx(solved(next) ? "win" : "bell");
  }
  function undo(reset = false) {
    if (state !== "riddle") return;
    selected = -1;
    message = "";
    delete s.guide;
    s.board = reset ? initial() : s.past.pop() || s.board;
    if (reset) {
      s.past = [];
      s.moves = 0;
    }
    commit();
    draw();
  }
  // Suggest one legal move from the board the player actually sees.
  // Pair moves retain the suggested second endpoint while a vessel/row is held.
  function advice(b) {
    const d = puzzle.data;
    const cell = (i, n = 5) => "АБВГД"[i % n] + (Math.floor(i / n) + 1);
    switch (puzzle.type) {
      case "seals": {
        // A choice of first row forces every press below it.
        const n = d.n,
          goal = pattern();
        let best;
        for (let mask = 0; mask < 1 << n; mask++) {
          const moves = [];
          let work = b;
          for (let i = 0; i < b.length; i++) {
            if (i < n ? mask & (1 << i) : work[i - n] !== goal[i - n]) {
              work = flip(work, i);
              moves.push(i);
            }
          }
          if (solved(work) && (!best || best.length > moves.length))
            best = moves;
        }
        const i = best[0];
        return [
          [i],
          "Нажмите " + cell(i, n) + ". Поменяются и соседние знаки.",
        ];
      }
      case "order": {
        const i = b.findIndex((k, n) => k !== n),
          j = b.indexOf(i);
        return [
          [i, j],
          "Смените местами строки " + (i + 1) + " и " + (j + 1) + ".",
        ];
      }
      case "pour": {
        const queue = [[b, null]],
          seen = new Set([b.join()]);
        for (const [at, first] of queue) {
          if (solved(at)) {
            const [i, j] = first;
            return [
              first,
              "Из сосуда " + (i + 1) + " в сосуд " + (j + 1) + " до упора.",
            ];
          }
          for (let i = 0; i < 3; i++)
            for (let j = 0; j < 3; j++) {
              const amount = Math.min(at[i], d[j] - at[j]);
              if (!amount || i === j) continue;
              const next = at.slice();
              next[i] -= amount;
              next[j] += amount;
              if (!seen.has(next.join())) {
                seen.add(next.join());
                queue.push([next, first || [i, j]]);
              }
            }
        }
        break;
      }
      case "flow": {
        const i = d.find((k) => pipe(k) !== b[k]);
        return [[i], "Поверните секцию " + cell(i) + " на четверть оборота."];
      }
      case "trail": {
        // Search all remaining routes, including alternatives to the design path.
        const marks = nodes(),
          end = d.at(-1),
          dead = new Set();
        const links = d.map(() => []);
        for (const i of d) links[i] = d.filter((j) => adjacent(i, j, 5));
        function walk(i, used, left) {
          if (i === end) return left === 0 ? end : null;
          const key = used * 25 + i;
          if (dead.has(key)) return null;
          const due = marks.find((k) => !(used & (1 << k)));
          for (const j of links[i]) {
            if (used & (1 << j) || (marks.includes(j) && j !== due)) continue;
            if (walk(j, used | (1 << j), left - 1) !== null) return j;
          }
          dead.add(key);
          return null;
        }
        const j = walk(
          b.at(-1),
          b.reduce((mask, i) => mask | (1 << i), 0),
          d.length - b.length,
        );
        if (j === null)
          return [[], "Отсюда все плиты не обойти. Отмените последний шаг."];
        return [[j], "Следующая свободная плита — " + cell(j) + "."];
      }
    }
    return [[], "Вернитесь на шаг назад."];
  }
  function hint() {
    if (solved(s.board)) return;
    if (!s.hints) s.hints = 1;
    else {
      s.hints = 2;
      selected = -1;
      s.guide = advice(s.board);
    }
    commit();
    draw();
  }
  function grid(n, content, micro = false) {
    let html =
      '<div class="pGrid' +
      (micro ? " motif" : "") +
      '" style="--n:' +
      n +
      '"><i></i>';
    for (let i = 0; i < n; i++) html += "<i>" + "АБВГД"[i] + "</i>";
    for (let i = 0; i < n; i++) {
      html += "<i>" + (i + 1) + "</i>";
      for (let j = 0; j < n; j++) html += content(i * n + j);
    }
    return html + "</div>";
  }
  function draw() {
    const b = s.board,
      d = puzzle.data,
      ok = solved(b);
    const btn = (i, body, classes = "", more = "") =>
      '<button class="pPiece ' +
      classes +
      (selected === i ? " picked" : "") +
      '" data-piece="' +
      i +
      '" aria-label="Позиция ' +
      (i + 1) +
      '" ' +
      more +
      ">" +
      body +
      "</button>";
    let html = "",
      note = "";
    switch (puzzle.type) {
      case "order":
        html =
          '<div class="wordOrder">' +
          b.map((k, i) => btn(i, "<b>" + (i + 1) + "</b>" + d[k])).join("") +
          "</div>";
        note =
          selected >= 0 ? "Выберите вторую строку" : "Меняйте строки местами";
        break;
      case "pour":
        html =
          '<div class="clay">' +
          b
            .map((k, i) =>
              btn(
                i,
                '<svg viewBox="0 0 130 190"><defs><clipPath id="jug' +
                  i +
                  '"><path d="M45 15H85V42C145 70 91 144 80 159V171H50V159C39 144 -15 70 45 42Z"/></clipPath></defs><path d="M48 30Q-8 9 21 91M82 30Q138 9 109 91" fill="none" stroke="#c68452" stroke-width="8"/><g clip-path="url(#jug' +
                  i +
                  ')"><rect width="130" height="185" fill="#672f39"/><rect y="' +
                  (171 - (155 * k) / d[i]) +
                  '" width="130" height="170" fill="#f2b152"/><path d="M34 9V185" stroke="#ffffff29" stroke-width="18"/><path d="M0 55H130 M0 63H130 M0 133H130" stroke="#220e21" stroke-width="4"/></g><path d="M40 14H90M44 174H86" stroke="#edb16f" stroke-width="9" stroke-linecap="round"/></svg><strong>' +
                  k +
                  " / " +
                  d[i] +
                  "</strong>",
              ),
            )
            .join("") +
          "</div>";
        note = "Нужно получить　" + [d[0] / 2, d[0] / 2, 0].join("　·　");
        break;
      case "seals":
        html =
          grid(d.n, (i) => btn(i, b[i] ? "✦" : "◇", b[i] ? "lit" : "")) +
          "<aside>Образец" +
          grid(
            d.n,
            (i) =>
              '<span class="' +
              (d.goal.includes(i) ? "lit" : "") +
              '">' +
              (d.goal.includes(i) ? "✦" : "◇") +
              "</span>",
            true,
          ) +
          "</aside>";
        note = "Золотой знак поднят, полый опущен";
        break;
      case "trail":
        html = grid(5, (i) => {
          if (!d.includes(i)) return "<span></span>";
          let m = nodes().indexOf(i);
          const line = (a, j) => {
            if (j < 0 || j >= b.length) return "";
            const dir = dx.indexOf(b[j] - a);
            return '<i class="stroke" style="rotate:' + dir * 90 + 'deg"></i>';
          };
          const k = b.indexOf(i);
          return btn(
            i,
            (k >= 0 ? line(i, k - 1) + line(i, k + 1) : "") +
              "<b>" +
              (i === b.at(-1)
                ? "◆"
                : i === d.at(-1)
                  ? "✦"
                  : m >= 0
                    ? m + 1
                    : "") +
              "</b>",
            k >= 0 ? "visited" : m >= 0 || i === d.at(-1) ? "mark" : "",
          );
        });
        note =
          "Пройдено　" +
          b.length +
          " / " +
          d.length +
          "　·　Назад на шаг — нажмите прошлую плиту";
        break;
      case "flow": {
        const wet = water(b);
        html = grid(5, (i) =>
          btn(
            i,
            range(4)
              .map((k) =>
                b[i] & (1 << k)
                  ? '<i class="stroke" style="rotate:' + 90 * k + 'deg"></i>'
                  : "",
              )
              .join("") +
              "<b>" +
              (i === d[0]
                ? "☀"
                : i === d.at(-1)
                  ? "✦"
                  : nodes().includes(i)
                    ? "◉"
                    : "") +
              "</b>",
            (wet.includes(i) ? "wet " : "") +
              (nodes().includes(i) ? "mark " : ""),
            [d[0], d.at(-1)].includes(i) ? "disabled" : "",
          ),
        );
        note =
          "Кольца на пути　" +
          nodes().filter((i) => wet.includes(i)).length +
          " / 3";
        break;
      }
    }
    $("puzzleSurface").innerHTML = html;
    $("puzzleSurface")
      .querySelectorAll("button")
      .forEach((el) => (el.onclick = () => play(+el.dataset.piece)));
    $("puzzleNotice").textContent = ok ? puzzle.ending : message || note;
    $("puzzleMoves").textContent = "Ходов　" + s.moves;
    $("puzzleHint").hidden = ok;
    $("puzzleHint").textContent = s.hints
      ? "Подсветить ход · Q"
      : "Подсказка · Q";
    $("puzzleUndo").classList.remove("guideMove");
    $("puzzleTip").textContent = ok
      ? ""
      : s.guide?.[1] || (s.hints === 1 ? puzzle.clue : "");
    if (s.guide && !ok) {
      const [moves] = s.guide;
      const target = moves.length
        ? document.querySelector(
            '[data-piece="' +
              (selected === moves[0] && moves.length === 2
                ? moves[1]
                : moves[0]) +
              '"]',
          )
        : $("puzzleUndo");
      target.classList.add("guideMove");
    }
    $("puzzleOK").hidden = !ok && puzzle.type !== "order";
    $("puzzleOK").textContent = ok ? "Продолжить　›" : "Проверить";
    $("puzzleCard").classList.toggle("solved", ok);
  }
  function show() {
    $("overlay").innerHTML =
      '<div id="puzzleCard"><div class="pDescr"><div class="cap">' +
      roman(index) +
      "　·　" +
      locationName() +
      "</div><h2>" +
      puzzle.title +
      "</h2><p>" +
      puzzle.story +
      "</p><p>" +
      puzzle.rule +
      '</p><div id="puzzleTip"></div><button id="puzzleHint"></button></div><div><div id="puzzleSurface"></div><p id="puzzleNotice" role="status"></p></div><footer><button id="puzzleExit">В меню</button><button id="slots">Сохранения</button><span id="puzzleMoves"></span><button id="puzzleUndo">Отменить ход</button><button id="puzzleReset">Сначала</button><button id="puzzleOK" class="primary"></button></footer></div>';
    $("puzzleHint").onclick = hint;
    $("puzzleOK").onclick = check;
    $("slots").onclick = journal.open;
    $("puzzleExit").onclick = titleScreen;
    $("puzzleUndo").onclick = () => undo();
    $("puzzleReset").onclick = () => undo(true);
    draw();
  }
  function key(e) {
    if (state !== "riddle") return false;
    if (e.repeat) return true;
    if (e.code === "Escape") {
      e.preventDefault();
      journal.open();
    } else if (e.code === "Backspace") {
      e.preventDefault();
      undo();
    } else if (e.code === "KeyQ" && !$("puzzleHint").hidden) hint();
    else if (e.code === "Enter" && solved(s.board)) {
      e.preventDefault();
      check();
    } else if (puzzle.type === "trail" && e.code.startsWith("Arrow")) {
      const j = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].indexOf(
        e.code,
      );
      const i = s.board.at(-1) + dx[j];
      if (puzzle.data.includes(i)) play(i);
    }
    return true;
  }
  return { begin, show, key, catalog };
})();
