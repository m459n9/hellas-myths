"use strict";
// A reading and playing itinerary. Selection never changes a chapter save.
const itinerary = (() => {
  const titles = [
    "Пока не было Олимпа",
    "Как уцелел Зевс",
    "Цена огня",
    "За порогом смерти",
    "Сила и хитрость",
    "За золотым руном",
    "Обещания Тесея",
    "Дети пророчеств",
    "По ту сторону стен",
    "Пепел Трои",
    "Море без конца",
    "Вещи, которые помнят",
  ];
  const walks = [0, 4, 5, 8, 7, null, 6, 2, null, 3, 1, null];
  let night = 0;
  function tasks(k) {
    const rows = [],
      group = evenings[k];
    for (const i of group) {
      rows.push([
        "Глава " + roman(i),
        chapters[i].title,
        save.done.includes(i),
        () => enter(i, true),
        !availableChapter(i),
      ]);
      rows.push([
        "Два голоса",
        duets[i][0] || chapters[i].title,
        save.voices?.[i] === 3,
        () => {
          roads.open();
          roads.voices(i);
        },
      ]);
    }
    for (const [i, path] of paths.entries())
      if (group.includes(path.chapter - 1)) {
        rows.push([
          "Три подглавы",
          path.title,
          save.trails?.[i]?.passed?.length === 3,
          () => roads.open(i),
        ]);
      }
    for (const [i, fork] of forks.entries())
      if (group.includes(fork.ch - 1)) {
        rows.push([
          "Две встречи",
          fork.title,
          save.forks?.[2 * i] && save.forks?.[2 * i + 1],
          () => {
            roads.open();
            roads.forks(i);
          },
        ]);
      }
    for (const [i, chapter] of [13,8,13,19,17,10,12,9,18,16,11,3].entries()) {
      if (group.includes(chapter-1)) rows.push([
        "Две версии мифа",
        variants.myths[i].name,
        variants.done(i),
        () => variants.open(() => open(k),i),
      ]);
    }
    const area = walks[k];
    if (area !== null)
      rows.push([
        regions[area].name,
        regions[area].title,
        save.explore?.done?.[area],
        () => {
          roads.wander();
          wander.map(area);
        },
      ]);
    for (const f of fates) if(f.evening===k) rows.push([
      "Судьбы · "+f.hero, f.title, fatePlay.done(f.id),
      () => fatePlay.open(f.id, () => open(k)),
    ]);
    const tale = nightTales[k];
    rows.push([
      "Приключение · " + nightPlay.count(k) + " / 3",
      tale.title,
      nightPlay.count(k) === 3,
      () => nightPlay.open(k, () => open(k)),
    ]);
    return rows;
  }
  function open(
    n = evenings.findIndex((a) => !a.every((i) => save.done.includes(i))),
  ) {
    journal.flush();
    night = n < 0 ? 11 : n;
    const rows = tasks(night);
    setState("itinerary");
    $("overlay").innerHTML =
      `<div class="itinerary${rows.length>=9?" packedItinerary":""}${rows.length>10?" longItinerary":""}"><div class="cap">Полный маршрут　·　В игре ` +
      journal.duration({played:pace.summary().active}) +
      "</div><h2>" +
      titles[night] +
      `</h2><p>Завершено за вечер　${rows.filter(r=>r[2]).length} / ${rows.length}　·　Весь маршрут　${evenings.flatMap((_,i)=>tasks(i)).filter(r=>r[2]).length} / ${evenings.reduce((n,_,i)=>n+tasks(i).length,0)}</p><div class="nightPath">` +
      evenings
        .map(
          (_, i) =>
            '<button aria-label="Вечер ' +
            (i + 1) +
            '" data-night-path="' +
            i +
            '" class="' +
            (night === i ? "primary" : "") +
            '">' +
            (tasks(i).every((r) => r[2]) ? "✓" : i + 1) +
            "</button>",
        )
        .join("") +
      '</div><div class="nightTasks">' +
      rows
        .map(
          ([tag, name, done, , locked], i) =>
            '<button data-night-task="' +
            i +
            '" ' +
            (locked ? "disabled" : "") +
            "><small>" +
            tag +
            (locked ? " · пройдите прошлую главу" : "") +
            "</small>" +
            (done ? "✓　" : "") +
            name +
            "</button>",
        )
        .join("") +
      '</div><div class="row"><button onclick="contents()">‹　Книга</button><button id="nightClock">Время по главам</button><button id="nightAlbum" onclick="album.open()">Альбом</button><span>Загадки　' +
      Object.keys(save.solutions || {}).length +
      " / 20　·　Без подсказок　" +
      Object.values(save.solutions || {}).filter((r) => r.hints === 0).length +
      "</span></div></div>";
    $("nightClock").onclick = () => pace.show(() => open(night));
    document
      .querySelectorAll("[data-night-path]")
      .forEach((el, i) => (el.onclick = () => open(i)));
    document
      .querySelectorAll("[data-night-task]")
      .forEach((el, i) => (el.onclick = rows[i][3]));
  }
  function key(e) {
    if (state !== "itinerary") return false;
    if (e.code === "Escape") contents();
    if (e.code === "ArrowLeft" && night) open(night - 1);
    if (e.code === "ArrowRight" && night < 11) open(night + 1);
    return true;
  }
  return { open, key, resume: () => open(night) };
})();
