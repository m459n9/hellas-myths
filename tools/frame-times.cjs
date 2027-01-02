// Same shots, warm-up and frame windows as the native Mac benchmark.
// This is a browser measurement. Keep the GPU identification with the data.
const { chromium } = require("playwright");
const { readFileSync } = require("node:fs");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: [
      "--enable-gpu",
      ...(process.platform === "darwin" ? ["--use-angle=metal"] : []),
    ],
  });
  try {
    const source = readFileSync(join(__dirname, "../mac/main.swift"), "utf8")
      .split("func measure")[1]
      .split('"""')[1];
    const editions = process.argv.slice(2);
    for (const target of editions.length ? editions : ["Эллада.html"]) {
      const page = await browser.newPage({
        offline: true,
        viewport: { width: 1440, height: 810 },
      });
      await page.goto(pathToFileURL(target).href);
      await page.waitForFunction('state==="menu"');
      const gpu = await page.evaluate(() => {
        const gl = renderer.getContext(),
          ext = gl.getExtension("WEBGL_debug_renderer_info");
        return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown";
      });
      let guard;
      try {
        const result = await Promise.race([
          page.evaluate("(async()=>{" + source + "})()"),
          new Promise((_, reject) => {
            guard = setTimeout(
              () => reject(new Error("Benchmark timed out")),
              120000,
            );
          }),
        ]);
        console.log(
          JSON.stringify({ target, gpu, scenes: JSON.parse(result) }),
        );
      } finally {
        clearTimeout(guard);
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
