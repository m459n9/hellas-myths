"use strict";
// Single reusable HDR scene buffer. The reduced-resolution pass computes contact
// shading from opposing depth samples and filters bright regions. All lettering
// is composed later at display resolution, outside the effects pipeline.
const optics = (() => {
  const vertex = `
 varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`;
  const common = `
 varying vec2 st;
 uniform sampler2D frameTex,depthTex;
 uniform vec2 px;
 uniform vec3 lens;
 float depthAt(vec2 uv){
    float d=texture2D(depthTex,uv).r;
    if(lens.z<.5)return mix(lens.x,lens.y,d);
    return (lens.x*lens.y)/(lens.y-d*(lens.y-lens.x));
 }
 float luma(vec3 c){return dot(c,vec3(.25,.63,.12));}`;
  const gather =
    common +
    `
 float ridge(float d,float r){
   return clamp(d/r,-1.,1.)*(1.-smoothstep(r*.9,r*3.6,abs(d)));
 }
 float pairAt(vec2 delta,float z,float r){
   float a=z-depthAt(st+delta), b=z-depthAt(st-delta);
   return max(0.,ridge(a,r)+ridge(b,r)-.055);
 }
 vec3 hot(vec2 d){
   vec3 col=texture2D(frameTex,st+d*px).rgb;
   float lum=luma(col);
   return min(vec3(2.2),col)*smoothstep(.5,1.38,lum);
 }
 void main(){
    float z=depthAt(st);
    float k=lens.z>.5?clamp(19./max(z,1.),.37,1.8):1.;
    vec2 a=px*k;
    float contact=pairAt(a*vec2(4.,1.),z,.14)+pairAt(a*vec2(-1.,4.),z,.14);
    contact+=pairAt(a*vec2(7.,7.),z,.32)+pairAt(a*vec2(7.,-7.),z,.32);
    contact+=.72*(pairAt(a*vec2(18.,0.),z,.6)+pairAt(a*vec2(0.,18.),z,.6));
    vec3 glow=(hot(vec2(-2.,-2.))+hot(vec2(2.,-2.))+hot(vec2(-2.,2.))+hot(vec2(2.,2.)))*.25;
    // Depth precision falls off beyond the playable foreground.
    gl_FragColor=vec4(glow,min(.73,contact*.145)*(1.-smoothstep(35.,76.,z)));
 }`;
  const finish =
    common +
    `
 uniform sampler2D glowTex;
 uniform vec3 mood;
 uniform float focusDepth;
 // Filter edges along their tangent. Preserve the centre of thin details.
 vec3 edgeAA(vec3 m){
    vec3 n=texture2D(frameTex,st+vec2(0.,px.y)).rgb;
    vec3 s=texture2D(frameTex,st-vec2(0.,px.y)).rgb;
    vec3 w=texture2D(frameTex,st-vec2(px.x,0.)).rgb;
    vec3 e=texture2D(frameTex,st+vec2(px.x,0.)).rgb;
    float h=luma(w-e),v=luma(n-s);
    float energy=dot(vec2(h,v),vec2(h,v));
    vec2 dir=vec2(v,h)*inversesqrt(energy+.0009)*px;
    vec3 soft=.5*(texture2D(frameTex,st-dir*.81).rgb+texture2D(frameTex,st+dir*.81).rgb);
    vec3 raised=m+.115*(m-.25*(w+e+n+s));
    return max(vec3(0.),mix(raised,soft,.67*smoothstep(.003,.076,energy)));
 }
 void main(){
    vec4 mask=texture2D(glowTex,st);
    vec2 s=px*7.5;
    vec3 light=mask.rgb*.25;
    light+=.125*(texture2D(glowTex,st+vec2(s.x,0.)).rgb+texture2D(glowTex,st-vec2(s.x,0.)).rgb+
                  texture2D(glowTex,st+vec2(0.,s.y)).rgb+texture2D(glowTex,st-vec2(0.,s.y)).rgb);
    light+=.0625*(texture2D(glowTex,st+s).rgb+texture2D(glowTex,st-s).rgb+
                  texture2D(glowTex,st+vec2(s.x,-s.y)).rgb+texture2D(glowTex,st-vec2(s.x,-s.y)).rgb);
    vec3 color=edgeAA(texture2D(frameTex,st).rgb);
    if(focusDepth>0.){
      float z=depthAt(st);
      float farDefocus=smoothstep(1.25,7.9,z-focusDepth);
      float closeDefocus=smoothstep(2.8,5.,focusDepth-z);
      float blur=max(farDefocus,closeDefocus);
      if(blur>.03){
        vec3 sum=vec3(0.);
        vec2 d=vec2(5.,0.)*blur;
        for(int i=0;i<8;i++){
          sum+=texture2D(frameTex,st+px*d).rgb;
          d=mat2(.7071,.7071,-.7071,.7071)*d;
        }
        color=mix(color,sum*.125,.86*blur);
      }
    }
    color*=1.-mask.a*vec3(.88,.83,.76);
    float l=luma(color);
    vec2 q=st-.5;
    color*=1.-.23*dot(q,q);
    color+=light*mood.z;
    color=mix(vec3(luma(color)),color,1.065);
    color*=mix(vec3(.95,.98,1.09),vec3(1.06,1.018,.96),smoothstep(.06,.61,l));
    color+=mood.x*vec3(.007,.009,.019);
    color*=mood.y;
    // Preserve midtones, softly roll highlights into display white.
    vec3 hi=max(color-.63,0.);
    color=min(color,vec3(.63))+.37*hi/(.37+hi);
    gl_FragColor=vec4(max(color,0.),1.);
    #include <colorspace_fragment>
 }`;
  let pass,
    failed = false,
    quality = 0,
    previous = 0,
    windowStart = 0,
    frames = 0,
    bad = 0,
    good = 0;
  const size = [2160, 1824, 1440];
  const modes = {
    night: [0.45, 1.17, 0.27],
    sun: [0, 1.04, 0.15],
    walk: [0.13, 1.025, 0.12],
    sea: [0.28, 1.04, 0.21],
    void: [0.19, 1.22, 0.33],
  };
  function create() {
    const type = renderer.extensions.has("EXT_color_buffer_float")
      ? T.HalfFloatType
      : T.UnsignedByteType;
    const source = new T.WebGLRenderTarget(1, 1, {
      type,
      depthTexture: new T.DepthTexture(1, 1),
    });
    const fx = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
    const params = {
      focusDepth: { value: 0 },
      frameTex: { value: source.texture },
      glowTex: { value: fx.texture },
      depthTex: { value: source.depthTexture },
      px: { value: new T.Vector2() },
      mood: { value: new T.Vector3() },
      lens: { value: new T.Vector3() },
    };
    const material = (fragmentShader) =>
      new T.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader,
        uniforms: params,
        depthTest: false,
        depthWrite: false,
        blending: T.NoBlending,
      });
    const down = material(gather),
      final = material(finish),
      screen = new T.Mesh(new T.PlaneGeometry(2, 2), down);
    screen.frustumCulled = false;
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    scene.add(screen);
    return { source, fx, params, down, final, screen, scene, camera };
  }
  function release() {
    if (pass) {
      pass.source.dispose();
      pass.fx.dispose();
      pass.down.dispose();
      pass.final.dispose();
      pass.screen.geometry.dispose();
      pass = null;
    }
    quality = 0;
    previous = frames = bad = good = 0;
  }
  function measure(now) {
    if (now <= previous || now - previous > 300 || !previous) {
      windowStart = previous = now;
      frames = 0;
      return;
    }
    previous = now;
    frames++;
    if (now - windowStart < 1800) return;
    const avg = (now - windowStart) / frames;
    bad = avg > 23 ? bad + 1 : 0;
    good = avg < 18.5 ? good + 1 : 0;
    if (bad >= 2 && quality < 2) {
      quality++;
      good = bad = 0;
    }
    if (good >= 7 && quality > 0) {
      quality--;
      good = bad = 0;
    }
    windowStart = now;
    frames = 0;
  }
  function draw(scene, cam, space) {
    if (!save.fine || failed) return renderer.render(scene, cam);
    if (!pass) pass = create();
    measure(performance.now());
    const { source, fx, params, down, final, screen } = pass;
    const w = size[quality],
      h = (w * 9) / 16;
    if (source.width !== w) {
      source.setSize(w, h);
      fx.setSize(w / 2, h / 2);
      params.px.value.set(1 / w, 1 / h);
    }
    params.mood.value.fromArray(modes[space] || modes.sun);
    params.focusDepth.value = scene === world ? cinematography.frame.focus : (scene.userData.focus || 0);
    params.lens.value.set(cam.near, cam.far, cam.isPerspectiveCamera ? 1 : 0);
    try {
      renderer.setRenderTarget(source);
      renderer.render(scene, cam);
      pass.calls = renderer.info.render.calls;
      pass.tris = renderer.info.render.triangles;
      renderer.setRenderTarget(fx);
      screen.material = down;
      renderer.render(pass.scene, pass.camera);
      renderer.setRenderTarget(null);
      screen.material = final;
      renderer.render(pass.scene, pass.camera);
    } catch (err) {
      renderer.setRenderTarget(null);
      failed = true;
      release();
      console.warn("3D effects disabled", err);
      renderer.render(scene, cam);
    }
  }
  function stats() {
    return {
      failed,
      width: pass?.source.width,
      calls: pass?.calls,
      triangles: pass?.tris,
    };
  }
  return { draw, release, stats };
})();
