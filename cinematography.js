"use strict";
// Stage real actors in place. The camera is independent of the character's
// movement axes, so the original orbit is restored when dialogue ends.
const cinematography = (() => {
  const frame = { weight: 0, dx: 0, dy: 0, level: 0, focus: 0 };
  let light, flare;
  function compose(speaking, cam, x, y, lift) {
    const a = scene?.focus;
    const talk =
      speaking &&
      a &&
      a.id === scene.line.id &&
      studio.roles[castingFor(a)] &&
      !save.flat &&
      !g.sea &&
      !g.geryon &&
      !g.vault?.support &&
      !["maze", "bull", "hydra", "flight"].includes(g.kind) &&
      !a.fallen &&
      !a.under;
    if (frame.stage !== g) {
      frame.weight = 0;
      frame.stage = g;
    }
    frame.weight = clamp(frame.weight + dt * (talk ? 2.8 : -3.65), 0, 1);
    if (!frame.weight) {
      frame.focus = 0;
      return;
    }
    if (talk) {
      // A two-shot when the partner is near enough, otherwise follow the speaker.
      const other = a !== p && dist(p, a) < 5.8 ? p : null;
      const q = other ? 0.42 : 0;
      const height = elevation(a.x, a.y) + (a.lift || 0);
      const lineStart = Math.max(0, t - scene.start);
      const side = other ? Math.sign(p.x - a.x) || 1 : Math.sign(a.face || 1);
      const pan = side * (0.16 + 0.065 * Math.sin(lineStart * 0.65));
      const close = other ? 1.68 : 1.98;
      const speed = frame.weight <= dt * 2.81 ? 1 : 1 - Math.exp(-dt * 6.4);
      const aim = {
        x: a.x + ((other?.x ?? a.x) - a.x) * q,
        y: a.y + ((other?.y ?? a.y) - a.y) * q,
        level: height + (a.h || 2.45) * 0.58 - 0.96,
        turn: orbit + pan,
        lens: close + 0.1 * Math.sin(Math.min(1.55, lineStart * 0.39)),
      };
      for (const [key, value] of Object.entries(aim))
        frame[key] =
          (frame[key] ?? value) + (value - (frame[key] ?? value)) * speed;
    }
    const blend = frame.weight ** 2 * (3 - 2 * frame.weight);
    const target = new T.Vector3(x, lift, y).lerp(
      new T.Vector3(frame.x, frame.level, frame.y),
      blend,
    );
    const range = 18.55,
      up = range * 0.365,
      r = Math.sqrt(range * range - up * up);
    const destination = new T.Vector3(
      frame.x + Math.sin(frame.turn) * r,
      frame.level + up,
      frame.y + Math.cos(frame.turn) * r,
    );
    cam.position.lerp(destination, blend);
    cam.zoom += (frame.lens - cam.zoom) * blend;
    cam.lookAt(target);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    frame.focus = blend > 0.65 ? range - 0.45 : 0;
  }
  function lighting() {
    if (!light) {
      light = new T.PointLight(0xffaf73, 0, 9, 1.73);
      flare = new T.PointLight(0xa2daff, 0, 7, 1.6);
      world.add(light, flare);
    }
    const focus = frame.weight && scene?.focus ? scene.focus : p;
    const ground = elevation(focus.x, focus.y);
    const low = [
      "night",
      "deep",
      "dead",
      "maze",
      "den",
      "cave",
      "dusk",
      "void",
    ].includes(g.biome);
    const glyph = g.team?.bulls.find((a) => a.wind > 0);
    const source =
      glyph ||
      g.foes.find((a) => a.wind > 0) ||
      g.decor.find((a) => a.id === "flame" || a.id === "brazier");
    const pulse = 0.86 + 0.09 * Math.sin(t * 6.6) + 0.05 * Math.cos(t * 21.6);
    if (source) {
      const near = glyph ? dir(glyph, glyph.aim, 2) : pos(0, 0);
      light.position.set(
        source.x + near.x,
        elevation(source.x, source.y) + 1.75,
        source.y + near.y,
      );
      light.intensity = (glyph ? 29 : source.wind ? 9 : 5) * pulse;
    } else light.intensity = 0;
    flare.color.set(low ? 0x89caff : 0xffd090);
    flare.position.set(focus.x + 1.75, ground + 3.7, focus.y - 1.38);
    flare.intensity = (g.sea ? 0 : low ? 6.6 : 2.6) + 6 * frame.weight;
  }
  function sunbeams(shader) {
    shader.uniforms.cloudClock = stageClock;
    shader.fragmentShader =
      "uniform float cloudClock;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
     // Project moving shade onto the ground in world coordinates.
     vec2 field=(vMapUv-.5)*vec2(55.,40.);
     float drift=cloudClock*.27;
     vec2 uv=field*.46+vec2(drift*.25,drift*.38);
     float leaf=sin(uv.x*1.7+sin(uv.y*2.6))+cos(uv.y*2.15+uv.x*.4);
     float dapple=sin(uv.x*7.1+cos(uv.y*4.5+drift))+cos(uv.y*5.7-uv.x*3.2);
     float beam=smoothstep(-1.1,.95,leaf+sin(uv.x*.77+uv.y*.85)+dapple*.28);
     vec3 shade=mix(vec3(.75,.82,.945),vec3(1.095,1.054,1.),beam);
     outgoingLight*=shade*(1.+.024*dapple);
     #include <opaque_fragment>`,
      );
  }
  return { compose, lighting, sunbeams, frame };
})();
