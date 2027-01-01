"use strict";
// Delay until the first controllable frame. The screen may still belong to
// a film or a puzzle when the checkpoint is written.
const waymark = (() => {
  let pending, live;
  const make = () => {
    const badge = document.createElement("aside");
    badge.id = "waymark";
    badge.setAttribute("role", "status");
    const leaves = Array.from(
      { length: 7 },
      (_, j) =>
        `<path style="--j:${j}" transform="rotate(${j * 20} 40 40)" d="M34 71 Q20 73 16 59 Q30 60 34 71 M34 71 Q29 57 20 55 Q23 66 34 71"/>`,
    ).join("");
    badge.innerHTML = `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36"/><g>${leaves}</g><g transform="translate(80 0)scale(-1 1)">${leaves}</g><path class="proof" d="M26 40 36 50 55 29"/></svg><div><b></b><span></span></div>`;
    return badge;
  };
  function queue(message, ok = true, resume = false) {
    if (standaloneScene) return;
    pending = { stage: g, message, ok, resume };
  }
  function show(host, info) {
    $("waymark")?.remove();
    const b = make();
    host.appendChild(b);
    const { ok, resume, message } = info;
    b.dataset.mode = ok ? (resume ? "restore" : "saved") : "error";
    b.querySelector("b").textContent = ok
      ? resume
        ? "Продолжаем отсюда"
        : "Контрольная точка"
      : "Не удалось сохранить";
    b.querySelector("span").textContent = ok
      ? message
      : "Проверьте доступ к хранилищу";
    if (!ok)
      b.querySelector(".proof").setAttribute("d", "M28 28 52 52M52 28 28 52");
    if (ok && !resume && (host.id === "roads" || g.milestone)) fx("bell");
    live = { host, stage: g, left: ok ? 3.5 : 6 };
  }
  function frame() {
    if (live) {
      const mark = $("waymark");
      const onRoad = live.host.id === "roads";
      if (
        !mark ||
        (onRoad ? state !== "roads" : live.stage !== g) ||
        ((onRoad || active()) && (live.left -= dt) <= 0)
      ) {
        mark?.remove();
        live = null;
      } else if (live.left < 0.5) mark.style.opacity = live.left * 2;
    }
    if (!pending) return;
    if (pending.stage !== g) {
      pending = null;
      return;
    }
    if (!active() || g.lock || prologue.active()) return;
    show($("hud"), pending);
    pending = null;
  }
  function label() {
    if (g.milestone) return g.milestone.label;
    if (g.crossing?.next) return "Огонь Деметры · " + g.crossing.next + " / 3";
    if (g.echo?.pass) return "Шаги Эвридики · " + g.echo.pass + " / 2";
    if (g.handwork) return "Ходы головоломки сохранены";
    if (g.hind && g.count) return "Следы лани · " + g.count + " / 2";
    if (g.vault?.support)
      return "Небо Атланта · яблоки " + g.vault.fruit + " / 3";
    if (g.kind === "maze" && g.knot?.tied) return "Нить Ариадны · Лабиринт";
    return (
      "Глава " + roman(index) + "　·　" + (beatNo + 1) + " / " + chapterCount()
    );
  }
  return {
    queue,
    frame,
    label,
    road: (host, message, ok) => show(host, { message, ok }),
  };
})();
