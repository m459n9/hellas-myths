"use strict";
// Each vignette uses the actual find and props in its local camera plane.
const enactments = {
  2: "Проследить за дельфином",
  5: "Раскрыть крылья Фанета",
  10: "Рассыпать землю",
  15: "Увидеть крушение",
  19: "Вынуть три приметы",
  23: "Наполнить сосуд",
  27: "Оживить змею",
  31: "Бросить жребии",
  35: "Показать дельфина и голубя",
};
function makeVignette(scene) {
  const { sin, cos, max, min } = Math,
    root = new T.Group();
  scene.add(root);
  let target, animate, start;
  function add(key, n = 1) {
    const list = Array.from({ length: n }, () => {
      const item = new T.Mesh(geo[key], materials.mesh);
      item.castShadow = true;
      root.add(item);
      return item;
    });
    return n === 1 ? list[0] : list;
  }
  function clear() {
    if (!target) return;
    target.obj.rotation.set(0, 0.22, 0);
    target.obj.position.copy(target.anchor);
    target.pulse = -100;
    target = null;
    animate = null;
    root.clear();
  }
  function begin(s) {
    clear();
    target = s;
    start = t;
    root.position.copy(s.anchor);
    s.pulse = -100;
    const obj = s.obj,
      top = s.top,
      phase = (v) => clamp(v, 0, 1),
      ease = (v) => 0.5 - 0.5 * cos(pi * phase(v));
    const fix = (o, x, y, z, k = 1) => {
      o.position.set(x, y, z);
      o.scale.setScalar(max(0.001, k));
    };
    switch (s.id) {
      case 2: {
        const fish = add("delphin"),
          foam = add("waterBead", 28);
        animate = (u) => {
          const p = (u % 3) / 3;
          obj.position.y = s.anchor.y + 0.15 + 0.13 * sin(4 * u);
          obj.rotation.z = 0.1 * sin(3 * u);
          fix(
            fish,
            4.18 * p - 2.09,
            0.32 + 2.27 * sin(pi * p),
            1.48,
            min(1, 10 * p, 10 - 10 * p),
          );
          fish.rotation.z = 1.04 * cos(pi * p);
          foam.forEach((o, j) =>
            fix(
              o,
              (3.4 * j) / 28 - 1.7,
              0.16 + 0.07 * sin(j + 6 * u),
              1.26 + 0.16 * sin(j),
              0.47 + 0.18 * cos(j + 3 * u),
            ),
          );
        };
        break;
      }
      case 5: {
        const wings = add("wingOfLight", 2),
          lights = add("goldBead", 30);
        animate = (u) => {
          const f = ease(u * 0.84);
          wings.forEach((o, j) => {
            fix(o, j ? 0.53 : -0.53, 1.55, 0.6, 1.54 * f);
            o.rotation.y = j ? 0 : pi;
            o.rotation.z = sin(u * 4) * 0.32 - 0.31;
          });
          lights.forEach((o, j) => {
            const a = (2 * pi * j) / 30 + u * 0.3,
              r = f * (1.76 + 0.18 * sin(u * 5 + j));
            fix(o, r * cos(a), 1.7 + r * sin(a), 0.48, f);
          });
        };
        break;
      }
      case 10: {
        const grains = add("soil", 72);
        animate = (u) =>
          grains.forEach((o, j) => {
            const p = phase((u - j * 0.025) * 0.79);
            fix(
              o,
              (1 - p) * 0.5 + p * sin(45 * j) * (j % 10) * 0.14,
              0.1 + 1.98 * (1 - p * p),
              0.62 + 0.46 * p * (1 + cos(j)),
              min(1, p * 10),
            );
          });
        break;
      }
      case 15: {
        const spray = add("waterBead", 64);
        animate = (u) => {
          const q = ease((u - 0.75) * 0.5);
          obj.rotation.z = 0.19 * sin(4 * u) * (1 - q) + q * 0.74;
          obj.rotation.x = 0.87 * q;
          obj.position.y = s.anchor.y + 0.19 * sin(5 * u) - q * 0.32;
          spray.forEach((o, j) => {
            const f = (u * 0.88 + j * 0.33) % 1;
            fix(
              o,
              2.12 * sin(j * 5),
              0.16 + (1 + q) * sin(f * pi),
              cos(j) * 1.4 + 0.57,
              1.19 * sin(f * pi),
            );
          });
        };
        break;
      }
      case 19: {
        const items = ["ionCloth", "goldCoil", "oliveCrown"].map((k) => add(k));
        animate = (u) =>
          items.forEach((o, j) => {
            const f = ease(u * 1.3 - j * 0.74);
            fix(
              o,
              (j - 1) * 1.24 * f,
              top + f * (0.74 + 0.11 * sin(3 * u + j) - (j === 1 ? 0.43 : 0)),
              0.4,
              f,
            );
            o.rotation.y = 0.31 * sin(u * 2 + j);
          });
        break;
      }
      case 23: {
        const drops = add("waterBead", 48);
        animate = (u) =>
          drops.forEach((o, j) => {
            const p = (j / 48 + u * 0.44) % 1,
              bottom = p > 0.5;
            const v = bottom ? (p - 0.5) * 2 : p * 2,
              r = bottom ? 0.34 + 1.26 * v : 0;
            fix(
              o,
              r * sin(j * 1.41),
              bottom ? 0.12 + 0.36 * sin(v * pi) : top + 1.52 * (1 - v * v),
              bottom ? r * cos(j * 1.41) : 0.1 * sin(j),
              min(1, v * 12, (1 - v) * 12),
            );
          });
        break;
      }
      case 27: {
        const snake = add("grassCoil"),
          leaf = add("herbs");
        animate = (u) => {
          const f = ease(u - 1.15);
          fix(leaf, 0.93, 0.29 + 1.75 * (1 - ease(u)), 0.72, 0.86);
          fix(snake, 1.14, 0.04, 0.86, 1.25);
          snake.scale.y = 0.13 + 1.46 * f;
          snake.rotation.y = sin(u * 3) * 0.56 * f;
        };
        break;
      }
      case 31: {
        const lots = [add("lotStone"), add("lotStone"), add("soil")],
          dust = add("soil", 20);
        animate = (u) => {
          lots.forEach((o, j) => {
            const q = ease(u * 1.52 - j * 0.5),
              rise = j === 2 ? 0 : ease(u - 2 - j * 0.61);
            fix(
              o,
              (j === 2 ? 0 : j ? 1 : -1) * (0.42 + 0.46 * rise),
              top + 1.37 * (1 - q) + 0.9 * rise,
              0.21,
              2.24 * (j === 2 ? 1 - ease((u - 1.47) * 2) : 1),
            );
          });
          dust.forEach((o, j) => {
            const v = phase((u - 1.52) * 0.85);
            fix(
              o,
              cos(j) * 0.66 * v,
              top + 0.24 * sin(pi * v) - 0.55 * v,
              sin(j) * v,
              0.87 * sin(pi * v),
            );
          });
        };
        break;
      }
      case 35: {
        const fish = add("delphin"),
          bird = add("doveBird");
        animate = (u) => {
          const f = ease(u);
          fix(fish, -1.15 * f, top + 0.46 + 0.17 * sin(2 * u), 0.28, 0.91 * f);
          fix(bird, 1.15 * f, top + 0.58 + 0.18 * sin(3 * u), 0.31, 1.74 * f);
          bird.rotation.y = pi + 0.36 * sin(u * 3);
          fish.rotation.z = 0.23 * cos(u * 2);
        };
        break;
      }
    }
  }
  function update(yaw) {
    if (!animate) return;
    root.rotation.y = yaw;
    target.obj.rotation.y = yaw;
    animate(t - start);
  }
  return { begin, clear, update };
}
