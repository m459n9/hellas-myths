// Exercise the visible controls, including a failed check, backtracking and a hint.
function solvePanel(wait = false) {
  const { type, data: d } = riddles.catalog[index + ":" + beatNo];
  const piece = (i) => document.querySelector('[data-piece="' + i + '"]');
  const tap = (i) => piece(i).click();
  const taps = (seq) => seq.forEach(tap);
  if (!document.querySelector("#puzzleHint").hidden) $("puzzleHint").click();
  if (type === "order") $("puzzleOK").click();
  if (state !== "riddle") throw Error("Bypass");
  $("puzzleReset").click();
  switch (type) {
    case "order":
      const b = d.map((_, i) => d.indexOf(piece(i).lastChild.textContent));
      for (let i = 0; i < b.length; i++) {
        const j = b.indexOf(i);
        if (j === i) continue;
        taps([i, j]);
        [b[i], b[j]] = [b[j], b[i]];
      }
      break;
    case "pour": {
      const q = [[[d[0], 0, 0], []]],
        visited = new Set();
      while (q.length) {
        const [b, seq] = q.shift();
        if (visited.has(b.join())) continue;
        visited.add(b.join());
        if (b[0] === b[1] && !b[2]) {
          taps(seq);
          break;
        }
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 3; j++) {
            if (i === j) continue;
            const take = Math.min(b[i], d[j] - b[j]);
            if (!take) continue;
            const next = b.slice();
            next[i] -= take;
            next[j] += take;
            q.push([next, [...seq, i, j]]);
          }
      }
      break;
    }
    case "seals":
      taps(d.presses);
      break;
    case "trail":
      taps(d.slice(1));
      break;
    case "flow":
      for (let n = 1; n < d.length - 1; n++) {
        if (!$("puzzleOK").hidden) break;
        const i = d[n],
          expected = [d[n - 1], d[n + 1]]
            .map((j) => [-5, 1, 5, -1].indexOf(j - i) * 90)
            .sort()
            .join();
        const angles = () =>
          [...piece(i).querySelectorAll(".stroke")]
            .map((e) => parseInt(e.style.rotate))
            .sort()
            .join();
        for (let j = 0; j < 4 && angles() !== expected; j++) tap(i);
      }
      break;
  }
  if (!document.querySelector("#puzzleCard.solved"))
    throw Error("unsolved " + index + " " + type);
  $("puzzleOK").click();
  if (g.echo) {
    if (!$("glance") || !$("trust")) throw Error("No gate decision");
    if (wait) return $("trust").click();
    $("glance").click();
  }
  if (state !== "film" || !scene?.plate)
    throw Error("Missing scene after " + type);
}
module.exports = solvePanel;
