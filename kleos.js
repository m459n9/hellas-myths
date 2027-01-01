"use strict";
// Replays are isolated from the campaign. A bronze seal records completion,
// silver a clean run, and gold a clean run inside the optional time target.
const kleos = (() => {
  const names = [
    "Немейский лев",
    "Лернейская гидра",
    "Керинейская лань",
    "Эриманфский вепрь",
    "Конюшни Авгия",
    "Стимфалийские птицы",
    "Критский бык",
    "Кобылицы Диомеда",
    "Пояс Ипполиты",
    "Коровы Гериона",
    "Яблоки Гесперид",
    "Кербер",
  ];
  const targets = [19, 34, 17, 10, 11, 9, 13, 19, 17, 39, 29, 28];
  const tasks = [
    "Закройте один выход валуном. В логове уклонитесь и удерживайте льва голыми руками.",
    "Ударьте по шее и сразу зовите Иолая. Последнюю голову погребите под камнем.",
    "Найдите два следа. К лани подходите, пока она пьёт.",
    "Поставьте сугроб между собой и вепрем. Свяжите увязшего зверя.",
    "Направьте Алфей и Пеней в конюшни. В этом режиме засчитывается только работа в поле.",
    "Разбудите стаю медной трещоткой. Стреляйте, пока птицы над водой.",
    "Пропустите быка мимо себя. Дважды схватите его за рога.",
    "Выведите кобылиц к морю. Удержите берег в схватке с Диомедом.",
    "Поговорите с Ипполитой. Отразите натиск амазонок и доберитесь до корабля.",
    "Пробейте оборону трёхтелого Гериона из лука. Гоните стадо к воротам справа.",
    "Примите ношу Атланта. Удержите равновесие, пока он собирает яблоки.",
    "Трижды перехватите пса после броска клавишей E. Верните стража Аиду.",
  ];
  const key = "hellas-wreath-1";
  let best = {},
    chosen = 0,
    lastResult,
    persistent = true;
  try {
    best = JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    persistent = false;
  }
  function time(v) {
    return v.toFixed(1).replace(".", ",") + " с";
  }
  function begin(i) {
    chosen = i;
    enter(10, false, "wreath");
  }
  function award() {
    if (standaloneScene !== "wreath") return;
    const i = beatNo,
      seconds = Math.ceil(g.age * 10) / 10;
    const clean = !g.wounds && !g.assisted && !save.easy;
    const rank = clean ? (seconds <= targets[i] ? 3 : 2) : 1;
    const old = best[i] || {};
    best[i] = {
      rank: Math.max(rank, old.rank || 0),
      runs: (old.runs || 0) + 1,
      seconds: clean ? Math.min(old.seconds || Infinity, seconds) : old.seconds,
    };
    lastResult = {
      rank,
      seconds,
      clean,
      assisted: g.assisted || save.easy,
      newTime: clean && seconds < (old.seconds || Infinity),
    };
    try {
      localStorage.setItem(key, JSON.stringify(best));
    } catch {
      persistent = false;
    }
  }
  function open(n = chosen, finish = false) {
    stopFilm();
    standaloneScene = false;
    setState("wreath");
    chosen = n;
    const rank = best[n]?.rank || 0;
    const count = Object.values(best).filter((e) => e.rank === 3).length;
    const msg = finish
      ? ["", "Подвиг совершён", "Без единой раны", "Золотой лавр"][
          lastResult.rank
        ] +
        "　·　" +
        time(lastResult.seconds) +
        (lastResult.newTime ? "　·　Личный рекорд" : "")
      : "Подвиг " + roman(n) + "　·　" + place(n);
    const title = count === 12 ? "Венок Геракла собран" : "Двенадцать подвигов";
    const blurb = finish
      ? lastResult.assisted
        ? "Помощь включена. Для серебра и золота включите урон в настройках."
        : echoes[album.labour(n).id].reason
      : tasks[n];
    $("overlay").innerHTML =
      '<section id="wreath"><header><button id="wBack">‹　К сценам</button><h2>' +
      title +
      "</h2><small>Золотые лавры　" +
      count +
      ' / 12</small></header><div class="wBody"><div id="wList"></div><article><div id="wView"></div><div class="wWords"><small>' +
      msg +
      "</small><h2>" +
      names[n] +
      "</h2><p>" +
      blurb +
      '</p><div class="wStats">Без ранений за ' +
      targets[n] +
      " с　·　Лучшее время　" +
      (best[n]?.seconds ? time(best[n].seconds) : "—") +
      "</div></div></article></div><footer><span>" +
      (persistent
        ? "Бронза за победу　·　Серебро без ранений　·　Золото ещё и за время"
        : "Рекорды доступны до закрытия игры") +
      '</span><button id="wPlay" class="primary">' +
      (rank ? "Ещё раз" : "Начать подвиг") +
      "　›</button>" +
      (finish && n < 11 ? '<button id="wNext">Следующий　›</button>' : "") +
      "</footer></section>";
    const list = $("wList");
    for (let i = 0; i < 12; i++) {
      const a = document.createElement("button");
      a.classList.toggle("marked", i === n);
      const mark = best[i]?.rank || 0;
      a.dataset.labour = i;
      a.innerHTML =
        "<i>" +
        roman(i) +
        "</i>" +
        names[i] +
        '<b class="wRank' +
        mark +
        '">' +
        ["◇", "◆", "◆◆", "◆◆◆"][mark] +
        "</b>";
      a.onclick = () => open(i);
      list.append(a);
    }
    const art = album.labour(n);
    if (album.isOpen(art)) $("wView").append(album.art(art));
    else {
      const img = album.art(art);
      img.classList.add("preview");
      img.setAttribute("aria-hidden", "true");
      $("wView").append(img);
      $("wView").insertAdjacentHTML(
        "beforeend",
        "<strong>Иллюстрация откроется после победы</strong>",
      );
    }
    $("wBack").onclick = storySelection;
    $("wPlay").onclick = () => begin(n);
    if ($("wNext")) $("wNext").onclick = () => open(n + 1);
  }
  function place(n) {
    return [
      "Немея",
      "Лерна",
      "Керинея",
      "Эриманф",
      "Элида",
      "Стимфал",
      "Крит",
      "Фракия",
      "Фемискира",
      "Эрифия",
      "За Океаном",
      "Царство Аида",
    ][n];
  }
  function keyboard(e) {
    if (state !== "wreath") return false;
    if (e.code === "Escape") storySelection();
    if (["ArrowUp", "ArrowDown"].includes(e.code)) {
      e.preventDefault();
      open((chosen + (e.code === "ArrowDown" ? 1 : 11)) % 12);
    }
    return true;
  }
  function clock() {
    if (standaloneScene !== "wreath" || !active()) return;
    if (save.easy) g.assisted = true;
    const left = targets[beatNo] - g.age;
    const label =
      g.assisted || save.easy
        ? "С помощью"
        : g.wounds
          ? "Есть рана"
          : left <= 0
            ? "Без ранений"
            : "До золота";
    box(50, 158, 254, 42, 15, "#1a1027e8", "#bd8759");
    text(
      label + "  " + time(label === "До золота" ? left : g.age),
      177,
      180,
      19,
      left > 0 && !g.wounds ? gold : white,
    );
  }
  return {
    open,
    award,
    keyboard,
    clock,
    get selected() {
      return chosen;
    },
  };
})();
