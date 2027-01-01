// Deterministic offline render. Use the same 3D scenes, captions, camera
// curves and music cues as the game. No browser screen recording is needed.
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const { spawn, execFileSync } = require("node:child_process");
const { once } = require("node:events");
const fs = require("node:fs");
const path = require("node:path");
const full = process.argv.includes("--full");
const fps = 24,
  out = path.resolve("dist");
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await b.newPage({
      viewport: { width: 1440, height: 810 },
      offline: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.stack.slice(0, 420)));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 280));
    });
    await page.goto(pathToFileURL("Эллада.html").href);
    await page.waitForFunction('state==="menu"');
    const films = await page.evaluate(async (full) => {
      await document.fonts.ready;
      window.requestAnimationFrame = () => 0;
      save.sound = false;
      save.fine = true;
      renderer.setPixelRatio(full ? 1 : 1.25);
      let el = document.createElement("canvas");
      el.width = full ? 1280 : 1440;
      el.height = full ? 720 : 810;
      let layer = el.getContext("2d", { alpha: false }),
        stage = null;
      window.renderAt = (i, at, poster) => {
        let f = reels[i],
          s = f.shots.findLast((q) => q.start <= at);
        if (stage !== i) {
          window.sceneBuilder?.dispose();
          stage = i;
          window.sceneBuilder = filmStage(f);
        }
        sceneBuilder.show(s, at);
        layer.drawImage($("world"), 0, 0, el.width, el.height);
        if (!poster) {
          prologue.captions(f, s, at, true);
          layer.drawImage($("ink"), 0, 0, el.width, el.height);
        }
        return el.toDataURL("image/jpeg", 0.955).split(",")[1];
      };
      return (full ? filmOrder : [0, 1, 2, 3, 4]).map((i) => {
        const { name, music, start, duration } = reels[i];
        return { id: i, name, music, start, duration };
      });
    }, full);
    if (process.argv.includes("--posters")) {
      const points = await page.evaluate(() => {
        const frames = [
          3, 1, 2, 3, 5, 3, 2, 0, 2, 2, 3, 3, 3, 4, 3, 2, 3, 4, 3, 3, 3, 4, 2,
          2, 4,
        ];
        return reels.map((f, i) => {
          const s = f.shots[frames[i]];
          return [15.9, 7.3, 13.2, 18.31, 31.9][i] ?? s.start + 0.55 * s.length;
        });
      });
      for (const [i, at] of points.entries()) {
        let data = await page.evaluate(
          ([i, at]) => renderAt(i, at, true),
          [i, at],
        );
        fs.writeFileSync(
          "assets/prologue" + i + ".jpg",
          Buffer.from(data, "base64"),
        );
      }
      return;
    }
    let filter = [],
      args = [],
      meta =
        ";FFMETADATA1\ntitle=Эллада · " +
        (full ? "От Геликона до Итаки" : "Пять прологов") +
        "\n",
      total = 0;
    for (const [i, f] of films.entries()) {
      const frames =
        Math.round((total + f.duration) * fps) - Math.round(total * fps);
      f.frames = frames;
      f.duration = frames / fps;
      args.push(
        "-ss",
        String(f.start),
        "-t",
        String(f.duration),
        "-i",
        "assets/" + f.music + ".mp3",
      );
      filter.push(
        "[" +
          i +
          ":a]aresample=44100,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS,atrim=duration=" +
          f.duration +
          ",afade=t=in:d=0.8,afade=t=out:st=" +
          (f.duration - 1.3) +
          ":d=1.3[a" +
          i +
          "]",
      );
      meta +=
        "[CHAPTER]\nTIMEBASE=1/1000\nSTART=" +
        Math.round(total * 1000) +
        "\nEND=" +
        Math.round((total + f.duration) * 1000) +
        "\ntitle=" +
        f.name +
        "\n";
      total += f.duration;
    }
    filter.push(
      films.map((f, i) => "[a" + i + "]").join("") +
        "concat=n=" +
        films.length +
        ":v=0:a=1[mix]",
    );
    const temp = fs.mkdtempSync(path.join(out, "reels-"));
    try {
      fs.writeFileSync(temp + "/marks.txt", meta);
      execFileSync("ffmpeg", [
        "-v",
        "error",
        ...args,
        "-filter_complex",
        filter.join(";"),
        "-map",
        "[mix]",
        "-c:a",
        "aac",
        "-b:a",
        full ? "128k" : "192k",
        temp + "/music.m4a",
      ]);
      const enc = spawn(
        "ffmpeg",
        [
          "-v",
          "error",
          "-framerate",
          String(fps),
          "-f",
          "image2pipe",
          "-c:v",
          "mjpeg",
          "-i",
          "pipe:0",
          "-i",
          temp + "/music.m4a",
          "-i",
          temp + "/marks.txt",
          "-map",
          "0:v",
          "-map",
          "1:a",
          "-map_metadata",
          "2",
          "-map_chapters",
          "2",
          "-c:v",
          "libx264",
          "-pix_fmt",
          "yuv420p",
          "-preset",
          "veryfast",
          "-crf",
          full ? "21" : "18",
          "-c:a",
          "copy",
          "-movflags",
          "+faststart",
          temp + "/film.mp4",
        ],
        { stdio: ["pipe", "ignore", "inherit"] },
      );
      const done = once(enc, "close");
      try {
        for (const f of films) {
          console.log(f.name, f.duration);
          for (let n = 0; n < f.frames; n++) {
            let data = await page.evaluate(
              ([i, t]) => renderAt(i, t, false),
              [f.id, n / fps],
            );
            if (errors.length) throw Error(errors[0]);
            if (!enc.stdin.write(Buffer.from(data, "base64")))
              await once(enc.stdin, "drain");
            if (n % 240 === 0) console.log("  ", n / fps);
          }
        }
      } finally {
        enc.stdin.end();
      }
      if ((await done)[0]) throw Error("ffmpeg");
      if (full) {
        fs.renameSync(
          temp + "/film.mp4",
          out + "/Эллада — От Геликона до Итаки.mp4",
        );
        console.log("Done", total);
        return;
      }
      fs.renameSync(temp + "/film.mp4", out + "/Эллада — Пять прологов.mp4");
      // Retain the chapter cues and original AAC soundtrack in the smaller
      // copy for the release. The app itself renders at the display resolution.
      execFileSync("ffmpeg", [
        "-v",
        "error",
        "-y",
        "-i",
        out + "/Эллада — Пять прологов.mp4",
        "-map",
        "0:v:0",
        "-map",
        "0:a:0",
        "-map_metadata",
        "0",
        "-map_chapters",
        "0",
        "-vf",
        "scale=1280:720",
        "-c:v",
        "libx264",
        "-crf",
        "22",
        "-preset",
        "fast",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "copy",
        "-movflags",
        "+faststart",
        temp + "/web.mp4",
      ]);
      fs.renameSync(temp + "/web.mp4", out + "/Hellas-Films.mp4");
      console.log("Done", total);
    } finally {
      fs.rmSync(temp, { recursive: true, force: true });
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.stack.slice(0, 720));
  process.exitCode = 1;
});
