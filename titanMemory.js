"use strict";
// Rhea's children. A dedicated, reversible stage. All poses are evaluated at
// absolute shot time so replay, pause and a jump to the closing tableau agree.
const titanMemory = (() => {
  let set = null;
  const pi = Math.PI;
  const v = (...args) => new T.Vector3(...args);
  function fade(a, b, u) {
    const f = Math.min(1, Math.max(0, (u - a) / (b - a)));
    return f * f * (3 - 2 * f);
  }

  function build() {
    const stage = new T.Scene();
    const lens = new T.PerspectiveCamera(20, 16 / 9, 0.1, 45);
    const release = [];
    const own = (obj) => (release.push(obj), obj);
    const solid = (
      id,
      x,
      y,
      z,
      s = 1,
      material = materials.mesh,
      parent = stage,
    ) => {
      const ob = new T.Mesh(geo[id] || id, material);
      ob.position.set(x, y, z);
      ob.scale.setScalar(s);
      parent.add(ob);
      return ob;
    };
    function character(id) {
      const figure = buildFigure({ showRole: id, x: 0, y: 0 });
      own(figure.mat);
      stage.add(figure.base);
      figure.joints.toolR.visible = false;
      return figure;
    }
    const king = character("kron"),
      rhea = character("mother"),
      zeus = character("zeus");
    const J = king.joints;
    const lashes = own(
      new T.MeshBasicMaterial({ color: 0x391323, side: T.DoubleSide }),
    );
    const lids = [-1, 1].map((sign) => {
      const lid = solid(
        "disc",
        sign * 0.201,
        0.497,
        0.489,
        1,
        lashes,
        rhea.joints.head,
      );
      lid.scale.set(0.133, 0.013, 1);
      lid.rotation.set(0, sign * 0.44, -sign * 0.086);
      return lid;
    });
    // The beard is animated with the lower jaw. Its geometry is shared with
    // the original model, while the joints belong only to this performance.
    J.head.geometry = rigGeometry("kron", ["elder", "lockscurly", "crown"]);
    const beard = solid(
      rigGeometry("kron", ["fork"]),
      0,
      0,
      0,
      1,
      king.mat,
      J.head,
    );
    J.mouth.visible = false;
    // A curved sliver of teeth only shows while the mouth is open.
    const lips = own(
      new T.ShaderMaterial({
        uniforms: { opening: { value: 0 } },
        side: T.DoubleSide,
        vertexShader: `varying vec2 st; void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 st;uniform float opening;
        void main(){
          float r=length(st);
          vec3 color=mix(vec3(.028,.003,.012),vec3(.143,.017,.009),smoothstep(.73,.94,r));
          float teeth=smoothstep(.52,.59,st.y+.17*st.x*st.x);
          float tongue=1.-smoothstep(.56,.68,length(st*vec2(.86,1.)-vec2(-.09,-.996)));
          color=mix(color,mix(vec3(.43,.068,.066),vec3(.96,.72,.45),teeth),opening*max(teeth,tongue)*(1.-smoothstep(.73,.87,r)));
          gl_FragColor=vec4(color,1.);
          #include <colorspace_fragment>
        }`,
      }),
    );
    const jaw = solid("disc", 0, 0.151, 0.56, 1, lips, J.head);
    stage.background = new T.Color(0x27162e);
    const back = own(
      new T.ShaderMaterial({
        uniforms: { day: { value: 0 }, clock: { value: 0 } },
        depthWrite: false,
        vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 v;uniform float day,clock;
       void main(){
         vec2 p=(v-vec2(.51,.48))*vec2(1.9,1.);
         float sun=length(p-vec2(.08,.117));
         float h=clamp((v.y-.41)*3.,0.,1.);
         vec3 dark=mix(vec3(.37,.068,.065),vec3(.012,.011,.066),h);
         vec3 light=mix(vec3(.95,.34,.134),vec3(.034,.145,.31),h);
         vec3 col=mix(dark,light,day);
         float rays=.82+.11*cos(31.*atan(p.x-.08,p.y-.117)+clock*.074);
         col+=vec3(.42,.126,.046)*rays*exp(-7.1*sun);
         col+=vec3(1.31,.84,.34)*(1.-smoothstep(.054,.056,sun));
         for(int i=0;i<4;i++){
           float n=float(i);
           float crest=.514-n*.036+.017*cos(44.*p.x-n)+.013*sin(55.*p.x+n*4.)+.006*cos(167.*p.x-n);
           col=mix(col,mix(vec3(.044,.013,.05),vec3(.027,.05,.095),day)*(1.14-.24*n),1.-smoothstep(crest,crest+.003,v.y));
         }
         gl_FragColor=vec4(col,1.);
         #include <colorspace_fragment>
       }`,
      }),
    );
    solid("plane", 0, 2, -6, 1, back).scale.set(13, 7.3, 1);
    // Copper fretwork and the colonnade frame the action. All distant pieces
    // sit behind the hands, even while the camera closes on the mouth.
    const bronze = own(new T.MeshLambertMaterial({ color: 0xbb7345 }));
    const ink = own(new T.MeshLambertMaterial({ color: 0x241428 }));
    const faded = own(
      new T.MeshLambertMaterial({ color: 0x6c4a5a, vertexColors: true }),
    );
    for (const x of [-4.35, -3.42, -2.44, 2.34, 3.48, 4.3]) {
      const a = solid("pillar", x, -0.68, -3.6, 1.5, faded);
      a.scale.x = a.scale.z = 0.96;
    }
    for (const x of [-2.22, 2.23]) {
      solid("minoan", x, -0.42, -0.85, 1.37).scale.set(0.76, 1.37, 0.76);
    }
    for (const y of [1.53, 1.65, 1.73])
      solid("slab", 0, y, -3.12, 1, y === 1.65 ? ink : bronze).scale.set(
        9,
        0.062,
        1,
      );
    for (let i = -16; i <= 16; i++)
      solid("slab", i * 0.21, 1.645, -2.61, 0.056, bronze).rotation.z = pi / 4;
    const fires = own(
      new T.ShaderMaterial({
        uniforms: { clock: { value: 0 } },
        vertexColors: true,
        vertexShader: `varying vec3 shade; uniform float clock;
       void main(){
          vec3 pt=position;
          float flame=smoothstep(1.48,2.74,pt.y);
          pt.y+=flame*.19*cos(16.*clock+pt.x*7.);
          pt.x+=flame*.21*sin(8.*clock+pt.y*4.);
          shade=mix(color*.27,color*vec3(2.6,2.,1.)+.48*vec3(1.,.26,.06),smoothstep(1.46,1.57,pt.y));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
       }`,
        fragmentShader: `varying vec3 shade;void main(){
        gl_FragColor=vec4(shade,1.);
        #include <colorspace_fragment>
     }`,
      }),
    );
    for (const x of [-1.72, 1.88]) {
      solid("brazier", x, 1.75, -2.52, 0.27, fires);
    }
    const light = new T.HemisphereLight(0xffedde, 0x896090, 1.34);
    const key = new T.DirectionalLight(0xffdfb3, 2.1);
    key.position.set(-1, 6, 4);
    const rim = new T.DirectionalLight(0xffb250, 2.35);
    rim.position.set(1, 2, -3);
    stage.add(light, key, rim);
    const particles = own(
      new T.MeshBasicMaterial({
        color: 0xffcd72,
        transparent: true,
        opacity: 0.67,
        depthWrite: false,
      }),
    );
    const motes = own(new T.InstancedMesh(geo.disc, particles, 91));
    motes.frustumCulled = false;
    stage.add(motes);
    const bundle = solid("swaddled0", 0, 0, 0);
    const spark = solid("morningStar", 0, 0, 0);
    const dish = solid("delphicDish", 1.44, 1.72, 0.75, 0.291);
    const stone = solid("delphicStone", 1.44, 2.15, 0.75, 0.23);
    const aura = own(
      new T.ShaderMaterial({
        uniforms: { gain: { value: 0 }, tone: { value: new T.Color() } },
        depthWrite: false,
        transparent: true,
        vertexShader: `varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 v;uniform vec3 tone;uniform float gain;
       void main(){
         float r=length(v)*2.;
         gl_FragColor=vec4(tone*1.4,gain*pow(max(0.,1.-r),2.7));
         #include <colorspace_fragment>
       }`,
      }),
    );
    const flare = solid("plane", 0, 0, 0.8, 1, aura);
    const temp = new T.Object3D();
    const palette = [0xff7737, 0xffd359, 0xdd83fd, 0x77a6ff, 0x53ffe7];
    function animate(releasing, n, s) {
      const j = releasing ? 5 - n : n;
      const rock = j === 5; // The optional sixth offering is the substitute stone.
      const emit = releasing ? fade(0.61, 1.3, s) : 0;
      const appear = releasing ? fade(0.66, 1.25, s) : 1 - fade(1.14, 1.62, s);
      const lift = releasing ? 0 : fade(0.26, 1.25, s);
      const open = releasing
        ? fade(0.32, 0.66, s) * (1 - fade(0.91, 1.26, s))
        : fade(0.67, 1.12, s) * (1 - fade(1.51, 1.72, s));
      const recoil = releasing
        ? Math.sin(pi * fade(0.03, 0.99, s))
        : Math.sin(pi * fade(1.37, 2.16, s));
      const throat = releasing ? fade(0.03, 0.56, s) : fade(1.55, 2.07, s);
      const blink =
        1 -
        0.964 *
          Math.pow(
            Math.sin(
              pi * fade(releasing ? 0.48 : 1.53, releasing ? 0.83 : 1.84, s),
            ),
            4,
          );
      const c = s + n * 2.42;
      const liftHand = lift * (1 - fade(1.45, 2.18, s));
      const following = releasing
        ? 0.56 * fade(0.55, 1.13, s)
        : lift * (1 - fade(1.66, 2.31, s));
      const forward = releasing
        ? -0.055 + 0.39 * recoil
        : 0.081 - 0.18 * following;
      const camFocus = releasing
        ? 0.17 * (1 - fade(0.88, 1.63, s))
        : fade(0.09, 1.02, s) * (1 - fade(1.63, 2.4, s));
      lens.position.set(-0.14 - 0.19 * camFocus, 2.43, 7.28 - 1.18 * camFocus);
      lens.lookAt(-0.14 - 0.19 * camFocus, 2.201 + 0.137 * camFocus, 0);
      back.uniforms.day.value = releasing ? 0.68 + 0.064 * n : 0.19 - 0.038 * n;
      back.uniforms.clock.value = fires.uniforms.clock.value = c;
      light.intensity = releasing ? 1.52 : 1.28;
      king.base.position.set(-0.86, 0, 0);
      king.base.rotation.y = 0.986;
      J.hip.rotation.set(0, -0.05, 0);
      J.torso.rotation.set(forward + 0.014 * Math.sin(s * 4), -0.04, 0);
      J.cape.rotation.x = 0.13 + 0.08 * recoil;
      J.head.rotation.set(
        0.21 - 0.48 * following + 0.18 * recoil + 0.011 * Math.sin(c * 3),
        -0.052 - 0.172 * following,
        -0.1 * recoil + 0.018 * Math.sin(c),
      );
      J.eyes.scale.y = blink;
      J.brow.position.y = 0.484 + 0.09 * open;
      beard.position.set(0, -0.17 * open, -0.024 * open);
      beard.rotation.x = 0.18 * open;
      lips.uniforms.opening.value = open;
      jaw.scale.set(0.111 + 0.085 * open, 0.026 + 0.11 * open, 1);
      J.hipL.rotation.x = 0.03;
      J.hipR.rotation.x = -0.04;
      king.mat.userData.wind.value = c;
      king.base.updateMatrixWorld(true);
      const mouth = jaw.localToWorld(v(0, 0, 0.007));
      const face = J.torso.worldToLocal(mouth.clone());
      const home = v(-0.021, 0.994, 0.861);
      const offered = v(0.031, face.y + 0.073, face.z + 0.464);
      const cradle = home.clone().lerp(offered, liftHand);
      const grip = cradle.clone();
      grip.y -= 0.154;
      grip.y += 0.012 * Math.sin(c * 3);
      const collapse = releasing ? 1 : fade(0.978, 1.64, s);
      for (const side of [-1, 1]) {
        const a = grip.clone();
        a.x += side * 0.103;
        if (side > 0) a.z -= 0.094;
        a.lerp(v(side * 0.375, 0.45 + 0.094 * recoil, 0.461), collapse);
        if (side < 0 && releasing)
          a.lerp(v(-0.07, 0.58, 0.34), 0.42 + 0.5 * recoil);
        reach(J, side, a);
      }
      const actor = releasing ? zeus : rhea;
      zeus.base.visible = releasing;
      rhea.base.visible = !releasing;
      const R = actor.joints;
      actor.mat.userData.wind.value = c;
      actor.base.position.set(1.24 - 0.081 * following, 0.11, -0.59);
      actor.base.rotation.y = -0.89;
      actor.base.scale.setScalar(0.916);
      R.torso.rotation.x = 0.084 + 0.056 * following + 0.015 * Math.sin(3 * s);
      R.head.rotation.set(
        0.06 +
          0.18 * following +
          (!releasing
            ? 0.21 * fade(1.51, 2.27, s)
            : 0.11 * fade(1.51, 2.22, s)),
        -0.088,
        -0.088 + 0.045 * recoil,
      );
      const grief = !releasing && !rock ? fade(1.39, 1.82, s) : 0;
      R.eyes.scale.y =
        1 -
        0.94 *
          (releasing || rock
            ? Math.pow(Math.sin(pi * fade(1.41, 1.73, s)), 4)
            : grief);
      R.eyes.visible = grief < 0.82;
      for (const lid of lids) lid.visible = !R.eyes.visible;
      if (R.cape) R.cape.rotation.x = 0.14;
      if (releasing) {
        // Zeus catches each sibling. The stone descends to the bronze dish.
        const caught = rock ? 0 : fade(0.49, 1.72, s);
        for (const side of [-1, 1]) {
          reach(
            R,
            side,
            v(
              side * (0.28 - 0.157 * caught),
              0.43 + 0.42 * caught,
              0.47 + 0.24 * caught,
            ),
          );
        }
      } else {
        const protect = fade(0.88, 1.94, s) * (rock ? 0.31 : 1);
        R.armR.rotation.set(-1.31 - 0.43 * liftHand, -0.11, 0.12);
        R.elbowR.rotation.set(-0.66 * protect, 0.19, -0.36 * protect);
        R.armL.rotation.set(-0.23 - 0.27 * liftHand, -0.49, -0.11);
        R.elbowL.rotation.set(-1.98, 0, 0.24);
      }
      actor.base.updateMatrixWorld(true);
      const landing = rock
        ? v(1.44, 2.15, 0.75)
        : R.torso.localToWorld(v(0, 1.026, 0.78));
      const inTransit = J.torso.localToWorld(cradle);
      const enter = fade(1.01, 1.609, s);
      const travel = fade(0.67, rock ? 1.93 : 2.12, s);
      const pos = releasing
        ? mouth.clone().lerp(landing, travel)
        : inTransit.lerp(mouth, enter);
      if (releasing) {
        pos.y += Math.sin(travel * pi) * (rock ? 0.145 : 0.22);
        pos.z += 0.21 * Math.sin(travel * pi);
      }
      bundle.geometry = rock ? geo.delphicStone : geo["swaddled" + j];
      bundle.position.copy(pos);
      bundle.scale.setScalar(
        Math.max(0.0001, appear * (rock ? (releasing ? 0.246 : 0.328) : 0.269)),
      );
      bundle.rotation.set(
        -0.053,
        -0.27 + 0.19 * emit,
        rock
          ? releasing
            ? travel * 5.91
            : 0.733 + 0.64 * liftHand
          : 0.72 + 0.931 * liftHand - 0.26 * travel,
        "YXZ",
      );
      bundle.visible = appear > 0.012;
      dish.visible = releasing;
      stone.visible = releasing && !rock;
      stone.rotation.z = 5.91;
      const flarePos = mouth.clone();
      const pulse = Math.sin(pi * throat);
      flarePos.y += (releasing ? throat - 1 : -throat) * 0.78;
      flarePos.z += 0.55;
      flare.position.copy(flarePos);
      flare.scale.setScalar(0.77 + 0.63 * pulse);
      aura.uniforms.tone.value.set(rock ? 0xffe8a9 : palette[j]);
      aura.uniforms.gain.value = 0.73 * pulse + 0.26 * open;
      spark.position.copy(flarePos);
      spark.rotation.z = 2 * c;
      spark.scale.setScalar(0.088 * pulse);
      spark.visible = pulse > 0.01;
      for (let i = 0; i < 91; i++) {
        const speed = 0.041 * (1 + (i % 5)),
          phase = (c * speed + i * 0.169) % 1;
        temp.position.set(
          3.37 * Math.cos(i * 77.31) + Math.sin(phase * 4.1) * 0.051,
          1.57 + phase * 2.1,
          -1.75 + 0.52 * Math.cos(i * 8.3),
        );
        temp.scale.setScalar((0.006 + 0.002 * (i % 5)) * Math.sin(phase * pi));
        temp.updateMatrix();
        motes.setMatrixAt(i, temp.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;
      optics.draw(stage, lens, releasing ? "sun" : "night");
    }
    return {
      animate,
      close() {
        for (const obj of release) obj.dispose();
        stage.clear();
      },
    };
  }
  // Position the palm in torso coordinates, then bend its two rigid segments
  // without stretching the arm. Both legs and the opposite arm stay independent.
  function reach(J, side, target) {
    const arm = J[side < 0 ? "armL" : "armR"],
      elbow = J[side < 0 ? "elbowL" : "elbowR"];
    const first = 0.447,
      second = 0.505;
    const dir = target.clone().sub(arm.position);
    const d = Math.max(0.128, Math.min(first + second - 0.0001, dir.length()));
    dir.normalize();
    const along = (d * d + first * first - second * second) / (2 * d);
    const perpendicular = v(0.48 * side, -1, -0.19);
    perpendicular.addScaledVector(dir, -perpendicular.dot(dir)).normalize();
    const elbowOffset = dir
      .clone()
      .multiplyScalar(along)
      .addScaledVector(
        perpendicular,
        Math.sqrt(Math.max(0, first * first - along * along)),
      );
    const forearm = dir.multiplyScalar(d).sub(elbowOffset).normalize();
    arm.quaternion.setFromUnitVectors(v(0, -1, 0), elbowOffset.normalize());
    forearm.applyQuaternion(arm.quaternion.clone().invert());
    elbow.quaternion.setFromUnitVectors(v(0, -1, 0), forearm);
  }
  return {
    draw(phase, n, elapsed) {
      set ??= build();
      set.animate(phase === "release", n, Math.max(0, elapsed));
    },
    clear() {
      set?.close();
      set = null;
    },
  };
})();
