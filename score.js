"use strict";
// Use separate media elements so that a passage can resume at its last musical phrase.
const score = (() => {
  const tracks = { lyre: music };
  let current = "lyre",
    pending = "",
    since = 0;
  const levels = { lyre: 0.3, pursuit: 0.21, homecoming: 0.26, shades: 0.156 };
  function pick() {
    if (state === "roads") {
      const { mode, data } = roads.status;
      if (mode === "walk") return wander.music();
      if (mode === "side") return side.music();
      if (["play", "ending", "intro", "outro"].includes(mode)) {
        if (["bind", "stone", "secret", "veil"].includes(data.id))
          return "shades";
        if (
          ["tusk", "hunt", "race", "chase", "spear", "forge"].includes(
            data.id,
          ) &&
          ["play", "ending"].includes(mode)
        )
          return "pursuit";
        return "homecoming";
      }
    }
    if (["field", "trial", "film", "info", "pause"].includes(state)) {
      if (scene?.movie) return "pursuit";
      if (
        active() &&
        !g?.completed &&
        [
          "hydra",
          "duel",
          "beast",
          "monster",
          "bull",
          "bow",
          "chase",
          "lightning",
          "typhon",
          "reefs",
          "whirl",
          "vault",
          "time",
          "birds",
        ].includes(g?.kind)
      )
        return "pursuit";
      if (
        g?.bg === "hades" ||
        [7, 8, 13, 16].includes(index) ||
        ["stealth", "silence", "maze"].includes(g?.kind)
      )
        return "shades";
      if (
        index >= 17 ||
        ["sail", "flight", "orchard", "return", "flood"].includes(g?.kind) ||
        (state === "film" && scene?.recap)
      )
        return "homecoming";
    }
    return "lyre";
  }
  function mute() {
    for (const a of Object.values(tracks)) {
      a.pause();
      a.volume = 0;
    }
  }
  function mix(force = false) {
    if (!audioOn || !save.sound || state === "closed") return;
    const next = pick();
    if (next !== pending) {
      pending = next;
      since = t;
    }
    if (force || t - since > 0.35) current = next;
    if (!tracks[current]) {
      const a = new Audio(file(current + ".mp3"));
      a.volume = 0;
      a.loop = true;
      tracks[current] = a;
    }
    const energy =
      state === "film" ||
      state === "library" ||
      state === "pause" ||
      state === "info" ||
      (state === "roads" &&
        !["play", "side", "walk"].includes(roads.status.mode))
        ? 0.48
        : 1;
    for (const [id, a] of Object.entries(tracks)) {
      const dest =
        id === current ? levels[id] * energy * (save.musicLevel ?? 1) : 0;
      if (
        a.paused &&
        dest &&
        !a.awaiting &&
        (force || !a.nextTry || a.nextTry < t)
      ) {
        a.awaiting = true;
        a.nextTry = t + 2;
        a.play()
          .catch(() => {})
          .finally(() => (a.awaiting = false));
      }
      a.volume = clamp(
        a.volume +
          clamp(dest - a.volume, -0.22 * (dt || 0.016), 0.17 * (dt || 0.016)),
        0,
        1,
      );
      if (!dest && a.volume < 0.001 && !a.paused) a.pause();
    }
  }
  return {
    mix,
    mute,
    get current() {
      return current;
    },
  };
})();
