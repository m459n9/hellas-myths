// Synchronous for the headless campaign. Same visible controls as pointer play.
module.exports = function solveHands() {
  const root = document.getElementById("handBoard");
  if (!root || state !== "hands") throw Error("Missing tabletop scene");
  const id = root.dataset.table;
  function click(cmd) {
    const b = root.querySelector('[data-hand="' + cmd + '"]');
    if (!b || b.disabled || b.closest("[hidden]"))
      throw Error(id + " unavailable " + cmd);
    b.click();
  }
  click("reset");
  switch (id) {
    case "5.1":
      // Tilt the tray to roll the ember into the stem.
      for (const dir of "URDRURULDR") click("go" + "URDL".indexOf(dir));
      break;
    case "15.1":
      // One turn of the sky, three of the cities, a reverse turn of the wheat.
      ["0+", "1+", "1+", "1+", "2-"].forEach(click);
      break;
    case "16.0":
      // Piece, clockwise quarter turns, anchor in the 6 by 4 seating plan.
      for (const [piece, turns, anchor] of [
        [0, 2, 9],
        [1, 1, 1],
        [2, 0, 10],
        [3, 1, 12],
        [4, 2, 6],
      ]) {
        click("group" + piece);
        for (let i = 0; i < turns; i++) click("rotate");
        click("seat" + anchor);
      }
      break;
    default:
      throw Error("Unknown tableau " + id);
  }
  if (!root.classList.contains("handWon")) throw Error("Unsolved " + id);
  click("win");
  if (state === "hands") throw Error("No return after " + id);
};
