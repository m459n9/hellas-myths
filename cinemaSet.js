"use strict";
// Camera, sky, cloth and water use the same local timeline. A seek rebuilds
// the pose from time alone. Films never mutate the in-play level or its actors.
function filmStage(film) {
  const root = new T.Scene(),
    lens = new T.PerspectiveCamera(37, 16 / 9, 0.07, 185);
  const resources = [],
    sets = [],
    keepers = new Map();
  let parent,
    light,
    hemi,
    spark,
    seed = 7831;
  const V = (...a) => new T.Vector3(...a),
    mix = (a, b, u) => a + (b - a) * u;
  const own = (x) => (resources.push(x), x);
  const rng = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const smooth = (a, b, x) => {
    let u = clamp((x - a) / (b - a), 0, 1);
    return u * u * (3 - 2 * u);
  };
  const propMat = own(
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  const paint = (hex, lit = true) => {
    const k = hex + "/" + lit;
    if (!keepers.has(k))
      keepers.set(
        k,
        own(
          new (lit ? T.MeshLambertMaterial : T.MeshBasicMaterial)({
            color: hex,
            side: T.DoubleSide,
          }),
        ),
      );
    return keepers.get(k);
  };
  function add(o, x = 0, y = 0, z = 0, size = 1, par = parent) {
    par.add(o);
    o.position.set(x, y, z);
    if (Array.isArray(size)) o.scale.set(...size);
    else o.scale.setScalar(size);
    return o;
  }
  const group = (...a) => add(new T.Group(), ...a);
  function prop(id, x, y, z, s = 1, rot = 0, par = parent, mat = propMat) {
    let o = add(
      new T.Mesh(typeof id === "string" ? geo[id] : id, mat),
      x,
      y,
      z,
      s,
      par,
    );
    o.rotation.y = rot;
    o.castShadow = o.receiveShadow = true;
    return o;
  }
  const block = (x, y, z, w, h, d, color, par) =>
    prop("slab", x, y, z, [w, h, d], 0, par, paint(color));
  const clock = { value: 0 },
    day = { value: 0 },
    sunX = { value: 0 },
    cool = { value: 0 },
    skyGlow = { value: 0 },
    sunH = { value: 0.13 };
  // A sky dome with distant cloud banks, the Milky Way and a moving sun.
  const skyMat = own(
    new T.ShaderMaterial({
      uniforms: { clock, day, sunX, cool, skyGlow, sunH },
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 direction;
    void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 direction;
    uniform float clock,day,sunX,cool,skyGlow,sunH;
    float hash(vec2 p){vec3 k=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));k+=dot(k,k.yzx+19.19);return fract((k.x+k.y)*k.z);}
    float noise(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),q.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),q.x),q.y);}
    void main(){
      vec3 d=normalize(direction);
      vec2 a=vec2(d.x,d.y);
      vec3 sun=normalize(vec3(sunX,sunH,-1.));
      float dist=length(d-sun), h=max(0.,d.y+.034);
      vec3 low=mix(vec3(.041,.029,.121),vec3(1.09,.38,.099),day);
      vec3 high=mix(vec3(.003,.004,.033),vec3(.023,.22,.41),day);
      vec3 sky=mix(low,high,1.-exp(-5.4*h));
      vec2 w=a*vec2(6.,12.)+vec2(clock*.024,1.);
      float v=noise(w)*.6+noise(w*2.1)*.24+noise(w*4.1)*.14+noise(w*11.1)*.052;
      float band=exp(-12.*abs(a.y-.43*a.x-.18+.24*(v-.5)));
      sky+=vec3(.12,.16,.52)*v*band*(1.-day);
      vec2 st=a*186.;float k=hash(floor(st));
      float star=(1.-smoothstep(.025,.16,length(fract(st)-.5)))*smoothstep(.86,1.,k);
      sky+=vec3(.7,.8,1.)*star*(.6+.37*sin(3.*clock+325.*k))*(1.-day);
      sky+=mix(vec3(.18,.5,.88),vec3(1.,.59,.181),day)*(.74*exp(-8.*dist)+1.5*exp(-29.*dist));
      sky+=vec3(2.,1.8,1.26)*(1.-smoothstep(.052,.054,dist));
      float cloud=smoothstep(.51,.67,v)*(1.-smoothstep(.25,.58,h))*.77;
      sky=mix(sky,mix(vec3(.037,.021,.112),vec3(.64,.231,.114),day)*(.45+v)+.19*exp(-10.*dist),cloud);
      for(int i=0;i<4;i++){
        float f=float(i);
        float u=d.x*(14.+f*3.)+d.z*8.+f*11.;
        float ridge=.108-.029*f+.024*sin(u)+.032*sin(u*2.3)+.009*sin(7.*u)+.015*noise(a*80.);
        vec3 tint=mix(vec3(.017,.011,.064),vec3(.49,.214,.21),day)*pow(.66,f);
        sky=mix(sky,tint,1.-smoothstep(ridge,ridge+.004,d.y));
      }
      sky=mix(sky,sky.bgr*vec3(.69,.98,1.12),cool);
      gl_FragColor=vec4(sky+skyGlow,1.);
      #include <colorspace_fragment>
    }`,
    }),
  );
  const sky = add(
    new T.Mesh(own(new T.SphereGeometry(153, 36, 24)), skyMat),
    0,
    0,
    0,
    1,
    root,
  );
  sky.renderOrder = -10;
  const surface = own(new T.PlaneGeometry(110, 110, 168, 168));
  const waterMat = own(
    new T.ShaderMaterial({
      uniforms: { clock, day, sunX, cool, skyGlow },
      side: T.DoubleSide,
      vertexShader: `uniform float clock;varying vec3 v;varying float wave;
    void main(){vec3 p=position;
     p.z=.18*sin(p.x*1.31+clock*1.53+p.y*.64)+.083*cos(p.y*2.2-clock*1.75+p.x*.37)+.044*sin(p.x*3.+p.y*5.+clock*3.);
     wave=p.z;v=(modelMatrix*vec4(p,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
      fragmentShader: `uniform float clock,day,sunX,cool,skyGlow;varying vec3 v;varying float wave;
   void main(){
    vec3 eye=normalize(cameraPosition-v),n=normalize(cross(dFdx(v),dFdy(v)));
    float p=v.z*9.+sin(3.8*v.x+clock+v.z*1.31)+sin(7.*v.z+clock);
    float ripple=.05*sin(p+clock*2.)+.028*sin(2.*p-clock+v.x*.7);
    float h=wave+ripple;
    float f=pow(1.-min(1.,abs(eye.y)),3.);
    vec3 col=mix(vec3(.002,.013,.06),vec3(.007,.147,.204),day)*(.86+1.65*h);
    col+=vec3(.041,.069,.137)*f;
    vec3 dir=normalize(vec3(sunX,.16,-1.));
    float streak=exp(-10.*abs(eye.x+dir.x+ripple))*pow(max(0.,-dir.z*eye.z),1.1);
    float glint=pow(max(0.,dot(reflect(-eye,n),dir)),18.);
    col+=mix(vec3(.115,.5,.95),vec3(1.66,.643,.18),day)*(streak*(.45+smoothstep(.03,.069,ripple))+glint*.51);
    col+=vec3(.21,.46,.56)*smoothstep(.22,.32,h)*(.5+day);
    gl_FragColor=vec4(col+skyGlow*.21,1.);
    #include <colorspace_fragment>
   }`,
    }),
  );
  function sea(level = 0) {
    let o = prop(surface, 0, level, -16, 1, 0, parent, waterMat);
    o.rotation.x = -pi * 0.5;
    o.castShadow = false;
    return o;
  }
  function set(d, sx = 0.34, blue = 0, h = 0.16) {
    parent = group(0, 0, 0, 1, root);
    parent.userData = { d, sx, blue, h, events: [] };
    sets.push(parent);
    return parent;
  }
  function run(cb) {
    parent.userData.events.push(cb);
  }
  hemi = add(new T.HemisphereLight(0xffede5, 0x92657b, 1.08), 0, 3, 0, 1, root);
  light = add(new T.DirectionalLight(0xffdfab, 2.03), -6, 11, 5, 1, root);
  light.castShadow = true;
  light.shadow.mapSize.set(1536, 1536);
  Object.assign(light.shadow.camera, {
    left: -12,
    right: 12,
    top: 11,
    bottom: -11,
    near: 0.3,
    far: 34,
  });
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.bias = -0.00034;
  light.shadow.normalBias = 0.027;
  add(new T.DirectionalLight(0xffbd87, 2.2), 4, 5, -5, 1, root);
  spark = add(new T.PointLight(0xff983c, 0, 9, 1.6), 0, 0, 0, 1, root);
  function fire(x, y, z, s = 1, lit = true) {
    let a = group(x, y, z, s);
    prop("votiveFire", 0, 0, 0, 1, 0, a);
    const coals = [];
    for (let i = 0; i < 14; i++) {
      let b = i * 2.39,
        q = 0.35 * (i / 14);
      let m = prop(
        "rock",
        q * Math.cos(b),
        0.59,
        q * Math.sin(b),
        0.22,
        b,
        a,
        paint(i % 2 ? 0xff8021 : 0xffed80, false),
      );
      m.castShadow = false;
      coals.push(m);
    }
    run((t) => {
      if (lit) {
        spark.position.set(x, y + 0.97 * s, z);
        spark.intensity = (11 + Math.sin(t * 12)) * s;
      }
      coals.forEach((m, i) => {
        let h =
          0.36 +
          0.18 * Math.sin(8 * t + 4 * i) +
          0.12 * Math.cos(5 * t + i * 0.2);
        m.scale.y = h;
        m.position.y = 0.37 + h * 0.44;
        m.rotation.z = 0.205 * Math.cos(t * 8 + i);
      });
    });
    return a;
  }
  function columns(x, y, z, n = 7, s = 1.5, gap = 3.7) {
    for (let i = 0; i < n; i++)
      prop("pillar", x + (i - (n - 1) / 2) * gap, y, z, s);
    block(
      x,
      y + s * 3.72,
      z,
      (n - 1) * gap + s * 1.19,
      0.45 * s,
      1.13 * s,
      0xc89269,
    );
    block(
      x,
      y + s * 3.59,
      z,
      (n - 1) * gap + s * 1.21,
      0.08 * s,
      1.22 * s,
      0xffc871,
    );
  }
  function floor(size = 25, y = 0, color = 0x936454) {
    block(0, y - 0.36, 0, size, 0.68, 16, color);
    for (let i = -4; i <= 4; i++)
      for (let j = -2; j < 3; j++)
        block(
          i * 2.46,
          y - 0.09,
          j * 2.47,
          2.449,
          0.18,
          2.46,
          (i + 2 * j) % 3 ? color : 0xa47256,
        );
  }
  function hill(y = 0, meadow = true) {
    block(0, y - 0.35, 0, 29, 0.665, 10, 0x334846);
    for (let i = 0; i < 40; i++) {
      let x = rng() * 30 - 15,
        z = -4.85 - rng() * 5;
      prop(
        "crag",
        x,
        y - rng() * 0.92,
        z,
        [1 + rng() * 2, 0.67 + rng() * 1.25, 1.2 + rng()],
        rng() * 5,
      );
      if (i % 5 === 0) prop("pine", x, y, z, 1.2 + rng(), rng() * 6);
    }
    if (meadow)
      for (let j = 0; j < 140; j++) {
        let x = (rng() - 0.5) * 19,
          z = (rng() - 0.5) * 10;
        if (Math.abs(x) < 2.7 && z > -0.9 && z < 3.2) continue;
        prop(
          ["grass", "grass", "bloom", "herbs"][j % 4],
          x,
          y,
          z,
          0.28 + 0.57 * rng(),
          rng() * 6,
        );
      }
  }
  const contacts = new Map(),
    placed = new Map();
  function actor(key, role, x, y, z, angle = 0, size = 1, par = parent) {
    let f = buildFigure({ showRole: role, x, y: z });
    if (!f) throw Error(role);
    f.contacts = contacts;
    f.joints.head.userData.fixed = true;
    own(f.mat);
    add(f.base, x, y, z, size, par);
    f.base.rotation.y = angle;
    f.joints.toolR.visible = f.joints.toolL.visible = false;
    let J = f.joints;
    run((t, u, i, s) => {
      let v = f.seed + t * 2.3,
        blink =
          1 - 0.95 * Math.pow(Math.max(0, Math.cos(t * 1.66 + f.seed)), 250);
      const speaking = s.actor === key && u > 0.065 && u < 0.9;
      f.mat.userData.wind.value = t;
      J.eyes.scale.y = blink;
      J.head.rotation.set(
        0.03 + 0.043 * Math.cos(v) + (speaking ? 0.049 * Math.sin(2 * v) : 0),
        0.106 * Math.sin(v * 0.47),
        0.045 * Math.sin(v * 0.63),
      );
      J.torso.rotation.set(
        0.017 * Math.sin(v),
        0.046 * Math.sin(v * 0.45),
        0.014 * Math.cos(v),
      );
      J.mouth.scale.y = 1 + (speaking ? 0.37 + 0.32 * Math.sin(18 * t) : 0);
      if (J.cape) J.cape.rotation.x = 0.13 + 0.043 * Math.sin(v * 1.4);
      for (let sign of [-1, 1]) {
        let side = sign < 0 ? "L" : "R";
        J["arm" + side].rotation.set(
          -0.09 + 0.06 * Math.sin(v),
          0,
          sign * 0.154,
        );
        J["elbow" + side].rotation.set(-0.32 + 0.06 * Math.cos(v), 0, 0);
      }
    });
    return f;
  }
  function cam(a, b, u, focus = null, roll = 0) {
    const k = u * (0.48 + 0.52 * u * (3 - 2 * u));
    const [x, y, z, h, j, l, fov] = a.map((n, i) => mix(n, b[i], k));
    lens.position.set(x, y, z);
    lens.fov = fov * 1.069;
    lens.updateProjectionMatrix();
    lens.lookAt(h, j + 0.076, l);
    lens.rotateZ(roll);
    root.userData.focus = focus ?? lens.position.distanceTo(V(h, j, l));
  }
  function hand(f, side, dip = -1.25, bend = -0.4, open = 0, yaw = 0) {
    let J = f.joints;
    J["arm" + side].rotation.set(dip, yaw, open);
    J["elbow" + side].rotation.x = bend;
  }
  // Sprites are instanced quads anchored in world space, billboarding in the shader.
  function dust(count, color, speed = 1, range = 10, mode = 0) {
    const geom = own(new T.PlaneGeometry(1, 1));
    const m = own(
      new T.ShaderMaterial({
        depthWrite: false,
        transparent: true,
        uniforms: {
          clock,
          mode: { value: mode },
          color: { value: new T.Color(color) },
          speed: { value: speed },
          rad: { value: range },
        },
        vertexShader: `varying vec2 st;varying float alpha;uniform float clock,mode,speed,rad;
     float r(float x){return fract(sin(x*16.01)*3245.132);}
     void main(){float i=float(gl_InstanceID);float a=r(i+3.)*6.283;
       float age=fract(r(i+19.)+clock*speed*(.055+.07*r(i)));
       vec3 p=vec3(cos(a)*rad*sqrt(r(i+9.)),age*10.-1.,sin(a)*rad*sqrt(r(i+9.))-3.);
       p.x+=sin(i+clock*.9)*.5;
       float size=.024+.086*r(i+27.);
       if(mode>.5&&mode<1.5){p.x+=2.*age;p.y=9.-age*12.;size*=.71;}
       if(mode>1.5){p=vec3(cos(a+clock*.17)*age*rad,1.9+sin(a+clock*.17)*age*rad*.65,-8.+age*14.);size*=1.55;}
       vec4 v=modelViewMatrix*vec4(p,1.);
       st=uv;alpha=sin(age*3.14159);
       v.xy+=position.xy*size*(mode>.5&&mode<1.5?vec2(.24,5.):vec2(1.));gl_Position=projectionMatrix*v;}`,
        fragmentShader: `varying vec2 st;varying float alpha;uniform vec3 color;
      void main(){float l=length(st-.5);gl_FragColor=vec4(color,alpha*(1.-smoothstep(.015,.48,l)));}
      `,
      }),
    );
    const swarm = own(add(new T.InstancedMesh(geom, m, count)));
    swarm.frustumCulled = false;
    return swarm;
  }
  // Invisible sets still cost a full matrix traversal in Three.js. Only the
  // live set belongs to the scene graph. The director retains the others.
  let onStage;
  const dawn = new T.Color(0xfba365), daylight = new T.Color(0xffdfab);
  root.fog = new T.Fog(0x383461, 6, 37);
  function play(stage, u, i, t, shot) {
    if (stage !== onStage) {
      if (onStage) root.remove(onStage);
      root.add(stage);
      onStage = stage;
    }
    const { d, sx, blue, h, events } = stage.userData;
    clock.value = t;
    day.value = d;
    sunX.value = sx;
    cool.value = blue;
    sunH.value = h;
    skyGlow.value = 0;
    spark.intensity = 0;
    root.fog.color.setHex(0x383461).lerp(dawn, d);
    root.fog.near = 6;
    root.fog.far = 37;
    hemi.intensity = 0.66 + 0.69 * d;
    light.intensity = 1.38 + 1.06 * d;
    light.color.setHex(0xb0c4ff).lerp(daylight, d);
    // Restore authored positions even when seeking backwards between sets.
    for (const [object, pos] of placed) object.position.copy(pos);
    placed.clear();
    contacts.clear();
    for (let fn of events) fn(t, u, i, shot);
    placeInHands(contacts, placed);
  }
  const lib = {
    prop,
    group,
    block,
    paint,
    cam,
    fire,
    sea,
    actor,
    hand,
    set,
    run,
    play,
    smooth,
    mix,
    columns,
    floor,
    hill,
    dust,
    rng,
    skyGlow,
    mist(strength) {
      root.fog.near = mix(6, 1.4, strength);
      root.fog.far = mix(37, 8.4, strength);
      root.fog.color.lerp(new T.Color(0xa3b8c7), strength);
      skyGlow.value = strength * 0.23;
    },
    day,
    spark,
    lens,
    root,
    hemi,
    light,
  };
  const director = (film.direct || filmStories[film.act])(lib);
  for (const set of sets) if (set !== onStage) root.remove(set);
  return {
    show(shot, seconds) {
      const u = clamp((seconds - shot.start) / shot.length, 0, 1);
      director(shot.index, u, seconds, shot);
      sky.position.copy(lens.position);
      optics.draw(root, lens, day.value < 0.31 ? "night" : "sun");
    },
    dispose() {
      light.shadow.dispose();
      for (let item of resources) item.dispose();
      root.clear();
    },
  };
}
