"use strict";
// The flight path is expressed in screen pixels. Invert our perspective projection at
// each actor's actual depth so a feather on the route is always a valid input cue.
let aerialStage = null;
function flightStage() {
  const s = new T.Scene(),
    cam = new T.PerspectiveCamera(45, 16 / 9, 0.1, 230),
    focus = 405 / Math.tan(pi / 8);
  const { sin, cos } = Math,
    garbage = [];
  const own = (x) => {
    garbage.push(x);
    return x;
  };
  function place(geometry, mat, x, y, z, size) {
    const mesh = new T.Mesh(geometry, mat);
    s.add(mesh);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(size);
    return mesh;
  }
  const paper = document.createElement("canvas");
  paper.width = 1440;
  paper.height = 810;
  const q = paper.getContext("2d"),
    sky = q.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, "#394986");
  sky.addColorStop(0.55, "#ee9479");
  sky.addColorStop(0.94, "#ffd184");
  sky.addColorStop(1, "#ffe8bf");
  q.fillStyle = sky;
  q.fillRect(0, 0, 1440, 810);
  const glow = q.createRadialGradient(1125, 192, 63, 1125, 192, 263);
  glow.addColorStop(0, "#fff9c9");
  glow.addColorStop(0.03, "#ffdc81e8");
  glow.addColorStop(1, "#ffda8300");
  q.fillStyle = glow;
  q.fillRect(0, 0, 1440, 810);
  const back = own(new T.CanvasTexture(paper));
  back.colorSpace = T.SRGBColorSpace;
  s.background = back;
  const key = new T.DirectionalLight(0xffcd97, 2.55);
  key.position.set(6, 9, -10);
  s.add(key, new T.HemisphereLight(0xffedd6, 0xbb8491, 2.17));
  s.fog = new T.Fog(0xffce99, 31, 115);
  const sea = own(new T.PlaneGeometry(395, 195, 360, 169));
  sea.rotateX(-pi / 2);
  const v = sea.attributes.position;
  for (let i = 0; i < v.count; i++)
    v.setY(
      i,
      0.13 *
        sin(v.getX(i) * 1.31 + v.getZ(i) * 3.6) *
        sin(v.getX(i) * 0.64 - v.getZ(i) * 4.81),
    );
  sea.computeVertexNormals();
  const water = own(
    new T.MeshLambertMaterial({ color: 0x135476, flatShading: true }),
  );
  const scroll = { value: 0 },
    clock = { value: 0 };
  water.onBeforeCompile = (shader) => {
    shader.uniforms.elapsed = clock;
    shader.uniforms.moveX = scroll;
    shader.vertexShader =
      "varying vec3 oceanPoint;uniform float elapsed;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 oceanPoint=position; transformed.y+=.11*sin(position.z*2.+elapsed*1.86+position.x*.19);`,
      );
    shader.fragmentShader =
      "varying vec3 oceanPoint;uniform float elapsed;uniform float moveX;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
 float ripples=sin(oceanPoint.z*8.+sin(oceanPoint.x*1.1+elapsed)+elapsed*1.23);
 float spec=abs((oceanPoint.x-moveX)/(97.5-oceanPoint.z)-.411+.064*sin(oceanPoint.z*3.+elapsed*2.));
 outgoingLight+=vec3(.66,.37,.09)*(1.-smoothstep(.02,.17,spec))*smoothstep(-.46,.88,ripples)+vec3(.17,.28,.28)*smoothstep(.95,.999,ripples);
 #include <opaque_fragment>`,
      );
  };
  place(sea, water, 0, 0, -97.5, 1);
  for (let j = 0; j < 66; j++) {
    const scale = 4 + (j % 8) * 1.32;
    const rock = place(
      geo.rock,
      materials.mesh,
      j * 5 - 153,
      -1,
      -37 - (j % 4) * 9,
      scale,
    );
    rock.rotation.y = j * 1.14;
    rock.scale.y *= 0.27 + 0.16 * sin(j * 7);
  }
  for (let j = 0; j < 11; j++) {
    const x = j * 17.1 - 75,
      z = -19 - (j % 3) * 4;
    for (let k = 0; k < 4; k++) {
      const o = place(
        geo.rock,
        materials.mesh,
        x + 2 * k - 4,
        -0.54,
        z + 0.9 * sin(k),
        2.41 + 0.73 * sin(k + j),
      );
      o.rotation.y = j + k;
      o.scale.y *= 0.7;
    }
    const ledge = place(geo.rock, materials.mesh, x, -0.88, z, 3.48);
    ledge.geometry.computeBoundingBox();
    ledge.scale.set(3.46, 1.72 / ledge.geometry.boundingBox.max.y, 2.8);
    place(geo[j % 3 ? "pine" : "shrine"], materials.mesh, x, 0.43, z, 0.56);
  }
  const ships = Array.from({ length: 4 }, (_, i) =>
    place(geo.oracleBoat, materials.mesh, 0, 0, -12.6 - (i % 2) * 4, 0.52),
  );
  const players = ["daedalus", "icarus"].map((role) => {
    const a = {
      x: 0,
      y: 0,
      id: role,
      showRole: role,
      stagePlayer: true,
      rotation: 1.26,
    };
    const r = buildFigure(a);
    s.add(r.base);
    own(r.mat);
    return { a, r };
  });
  function render(u, x, y, ix, iy, fall) {
    const offset = -38 + u * 3.23;
    cam.position.set(offset, 4.05, 0);
    scroll.value = offset;
    clock.value = t;
    ships.forEach((o, j) => {
      o.position.x = j * 26 - 50 - u * 0.46;
      o.rotation.z = 0.073 * sin(t * 2 + j);
      o.position.y = 0.02 + 0.061 * sin(t * 1.9 + j);
    });
    function fly(i, xp, yp, z, tilt, h) {
      const { r, a } = players[i],
        unit = z / focus;
      r.base.position.set(
        offset + (xp - 720) * unit,
        4.05 + (405 - yp) * unit,
        -z,
      );
      a.rotation = 1.22 + sin(t * 1.72 + i) * 0.077;
      poseFigure(a, r, h * unit);
      r.base.rotation.x = tilt;
      r.base.rotation.z = 0.1 * sin(t * 2 + i);
    }
    fly(0, x, y + 42, 17.45, 0.71 + g.velocity * 0.00105, 146);
    fly(1, ix, iy + 32, 19 - 0.96 * sin(u * 0.51), 0.67 + fall * 1.73, 121);
    optics.draw(s, cam, "sea");
  }
  return {
    render,
    dispose() {
      garbage.forEach((o) => o.dispose());
      s.clear();
    },
  };
}
