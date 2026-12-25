/* Kampungku - the cinematic finish.
   The scene is drawn in high range, then: contact shadows, glow, depth blur, sunbeams and a colour grade.
   GRADES hold the colour choices; edit those to change the mood. */
const Look = {
  on: true, level: 3, ready: false, // 3 everything, 2 cheaper edge smoothing, 1 without contact shadows, 0 also without depth blur

  /* exp brightness, con contrast, sat colour strength, sh / hi tint of shadows and highlights,
     lift faded blacks, vig dark corners, glow bloom strength, cut how bright before it glows, beam sunbeams */
  GRADES: {
    malam: { exp: 1.1, con: .2, sat: 1.04, sh: [.8, .93, 1.22], hi: [1.03, 1, 1], lift: .006, vig: .42, glow: .95, cut: .5, beam: 0 },
    fajar: { exp: 1, con: .24, sat: 1.04, sh: [.93, .94, 1.14], hi: [1.1, 1, .92], lift: .012, vig: .3, glow: .55, cut: .8, beam: .9 },
    siang: { exp: .8, con: .26, sat: 1.06, sh: [.86, .99, 1.2], hi: [1.06, 1, .93], lift: .004, vig: .32, glow: .4, cut: .95, beam: .22 },
    petang: { exp: .92, con: .3, sat: 1.06, sh: [.86, .95, 1.22], hi: [1.12, 1.01, .84], lift: .004, vig: .36, glow: .55, cut: .78, beam: 1 },
    senja: { exp: 1.12, con: .36, sat: 1.06, sh: [.84, .88, 1.34], hi: [1.15, 1, .84], lift: .008, vig: .42, glow: .9, cut: .62, beam: 1.7 },
    hujan: { exp: 1, con: .14, sat: .78, sh: [.9, 1.02, 1.1], hi: [.97, 1.01, 1.03], lift: .012, vig: .36, glow: .35, cut: .85, beam: 0 },
    kabus: { exp: 1.04, con: .04, sat: .84, sh: [.98, 1, 1.05], hi: [1.03, 1.01, .97], lift: .03, vig: .26, glow: .6, cut: .75, beam: .8 },
    sedih: { exp: .96, con: .12, sat: .5, sh: [.92, .99, 1.12], hi: [1, 1, 1.02], lift: .014, vig: .5, glow: .4, cut: .85, beam: .25 },
    api: { exp: 1.05, con: .3, sat: 1.06, sh: [.88, .92, 1.12], hi: [1.14, .98, .84], lift: 0, vig: .5, glow: 1.1, cut: .5, beam: 0 }
  },
  HOURS: [[0, 'malam'], [5.7, 'malam'], [6.9, 'fajar'], [8.8, 'siang'], [15, 'siang'], [17, 'petang'], [18.6, 'senja'], [19.7, 'malam'], [24, 'malam']],
  now: null,

  mix(a, b, k) { const o = {}; for (const i in a) o[i] = Array.isArray(a[i]) ? a[i].map((v, j) => lerp(v, b[i][j], k)) : lerp(a[i], b[i], k); return o; },
  grade(dt) {
    const G = this.GRADES, H = this.HOURS, h = S.hour; let i = 0; while (i < H.length - 2 && H[i + 1][0] < h) i++;
    let g = this.mix(G[H[i][1]], G[H[i + 1][1]], clamp((h - H[i][0]) / (H[i + 1][0] - H[i][0]), 0, 1)); g = this.mix(g, G.hujan, W.rain * (1 - night * .55) * .85); g = this.mix(g, G.kabus, W.mist * (1 - night * .6) * .85); g.beam *= 1 - W.cloud * .75;
    const sad = Story.mourning || S.tok === 'hospital' ? 1 : 0, hot = Story.fire ? 1 : 0; if (sad) g = this.mix(g, G.sedih, .85); if (hot) g = this.mix(g, G.api, .8);
    this.now = this.now ? this.mix(this.now, g, 1 - Math.exp(-dt * 1.6)) : g; return this.now;
  },

  init() {
    if (!renderer.capabilities.isWebGL2) { this.on = false; return; }
    const half = { type: T.HalfFloatType, depthBuffer: false }, rt = o => new T.WebGLRenderTarget(4, 4, { ...half, ...o });
    this.full = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType) });
    this.ao = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.soft = [rt(), rt()]; this.b1 = [rt(), rt()]; this.b2 = [rt(), rt()];
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), null); this.quad.frustumCulled = false; this.stage = new T.Scene(); this.stage.add(this.quad);
    const V = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mat = (uni, fs) => new T.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(uni).map(([k, v]) => [k, { value: v }])), vertexShader: V, fragmentShader: 'varying vec2 u;' + fs, depthTest: false, depthWrite: false, toneMapped: false });
    const Z = 'uniform sampler2D tD;uniform vec2 uNF,uT;float vz(vec2 p){float d=texture2D(tD,p).x;return uNF.x*uNF.y/((uNF.y-uNF.x)*d-uNF.y);}';
    // Contact shadows from the depth of nearby points
    this.mAO = mat({ tD: null, uNF: new T.Vector2(), uT: new T.Vector2(), uPx: new T.Vector2(), uR: 1.1 }, Z + `uniform vec2 uPx;uniform float uR;
      vec3 P(vec2 p){float z=vz(p);return vec3((p*2.-1.)*uT*-z,z);}
      void main(){vec3 p=P(u),r=P(u+vec2(uPx.x,0.))-p,l=p-P(u-vec2(uPx.x,0.)),t=P(u+vec2(0.,uPx.y))-p,b=p-P(u-vec2(0.,uPx.y));
        vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
        vec2 c=mod(floor(gl_FragCoord.xy),4.);float j=fract((c.x*4.+c.y)*.6180339),s=0.;float R=uR/(-p.z*uT.y*2.);
        for(int i=0;i<10;i++){float k=(float(i)+j)/10.,a=float(i)*2.399+j*6.2832;vec2 q=u+vec2(cos(a)*uT.y/uT.x,sin(a))*R*k;vec3 v=P(q)-p;float d=dot(v,v);s+=max(0.,dot(v,n)-.045)/(d+.06)*step(d,uR*uR*2.);}
        gl_FragColor=vec4(vec3(clamp(1.-s*.085,0.,1.)),1.);}`);
    this.mBright = mat({ t: null, uPx: new T.Vector2(), uCut: 1 }, `uniform sampler2D t;uniform vec2 uPx;uniform float uCut;vec3 g(vec2 o){vec3 c=min(texture2D(t,u+o*uPx).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));return c*smoothstep(uCut,uCut+.55,l)/(1.+l*.25);}void main(){gl_FragColor=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.);}`);
    this.mCopy = mat({ t: null, uPx: new T.Vector2() }, 'uniform sampler2D t;uniform vec2 uPx;void main(){gl_FragColor=vec4((min(texture2D(t,u+uPx*vec2(-.5,-.5)).rgb,4.)+min(texture2D(t,u+uPx*vec2(.5,-.5)).rgb,4.)+min(texture2D(t,u+uPx*vec2(-.5,.5)).rgb,4.)+min(texture2D(t,u+uPx*vec2(.5,.5)).rgb,4.))*.25,1.);}');
    this.mBlur = mat({ t: null, uD: new T.Vector2() }, 'uniform sampler2D t;uniform vec2 uD;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+uD*1.385).rgb+texture2D(t,u-uD*1.385).rgb)*.316;c+=(texture2D(t,u+uD*3.231).rgb+texture2D(t,u-uD*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
    this.mOut = mat({ tC: null, tD: null, tA: null, tS: null, t1: null, t2: null, uNF: new T.Vector2(), uT: new T.Vector2(), uAP: new T.Vector2(), uFx: new T.Vector3(), uOn: new T.Vector2(1, 1), uAO: 1, uF: new T.Vector2(), uSun: new T.Vector2(), uPan: 0, uTime: 0, uAsp: 1, uSunC: new T.Color(), sh: new T.Vector3(), hi: new T.Vector3(), exp1: 1, con: 0, sat: 1, lift: 0, vig: 0, glow: 0, beam: 0 }, Z + `
      uniform sampler2D tC,tA,tS,t1,t2;uniform vec2 uAP,uOn,uF,uSun;uniform vec3 uFx;uniform vec3 sh,hi,uSunC;uniform float uAO,uPan,uTime,uAsp,exp1,con,sat,lift,vig,glow,beam;
      float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float lm(vec3 c){float l=dot(c,vec3(.3,.6,.1));return sqrt(l/(1.+l));}
      vec3 smoothEdge(){vec3 m=texture2D(tC,u).rgb;if(uFx.z<.5)return m;vec2 p=uFx.xy;float a=lm(texture2D(tC,u+p*vec2(-.5,-.5)).rgb),b=lm(texture2D(tC,u+p*vec2(.5,-.5)).rgb),d=lm(texture2D(tC,u+p*vec2(-.5,.5)).rgb),e=lm(texture2D(tC,u+p*vec2(.5,.5)).rgb),o=lm(m);
        float lo=min(o,min(min(a,b),min(d,e))),hi2=max(o,max(max(a,b),max(d,e)));if(hi2-lo<max(.02,hi2*.09))return m;
        vec2 g=vec2((d+e)-(a+b),(a+d)-(b+e));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+d+e)*.03,.004)),-6.,6.)*p;
        vec3 x=.5*(texture2D(tC,u+g*-.1667).rgb+texture2D(tC,u+g*.1667).rgb),y=x*.5+.25*(texture2D(tC,u+g*-.5).rgb+texture2D(tC,u+g*.5).rgb);float l=lm(y);return l<lo||l>hi2?x:y;}
      void main(){vec3 c=smoothEdge();
        if(uOn.x>.5){float a=(texture2D(tA,u+uAP*vec2(-1.,-1.)).r+texture2D(tA,u+uAP*vec2(1.,-1.)).r+texture2D(tA,u+uAP*vec2(-1.,1.)).r+texture2D(tA,u+uAP*vec2(1.,1.)).r)*.25;float l0=dot(c,vec3(.3,.6,.1));a=mix(1.,mix(a,1.,smoothstep(.7,1.4,l0)),uAO);c*=mix(vec3(.3,.36,.52),vec3(1.),a);}
        if(uOn.y>.5){float k=smoothstep(uF.y*.32,uF.y,abs(vz(u)-uF.x))*.9;c=mix(c,texture2D(tS,u).rgb,k);}
        c+=(texture2D(t1,u).rgb*.55+texture2D(t2,u).rgb*.75)*glow;
        // Low sun: a warm wash from the sun's side with slow, soft beams that stay with the ground
        vec2 q=(u-.5)*vec2(uAsp,1.);float side=dot(q,uSun),ac=dot(q,vec2(-uSun.y,uSun.x))+uPan;float w=smoothstep(-.75,.95,side);
        float ray=smoothstep(.15,.95,.5+.28*sin(ac*7.+uTime*.05)+.22*sin(ac*17.3-uTime*.08)+.12*sin(ac*31.+1.7));c+=uSunC*beam*w*(.05+.2*ray);
        c*=exp1;
        // Calm the yellow-green of grass so skin, roofs and flowers stand out
        float lf=smoothstep(.0,.2,c.g-c.r)*smoothstep(.05,.3,c.g-c.b);c*=mix(vec3(1.),vec3(.76,.86,1.35),lf*.85);
        c=c/(1.+max(vec3(0.),c-.62)*.62);                         // roll bright areas off softly instead of clipping
        float l=dot(c,vec3(.2126,.7152,.0722));c*=mix(sh,hi,smoothstep(.02,.55,l));l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,sat));
        c=mix(12.92*c,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
        c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),con);c=c*(1.-lift*3.)+lift*3.*vec3(.9,.97,1.1)*.55;
        float v=length((u-.5)*vec2(mix(1.,uAsp,.35),1.)*1.25);c*=1.-vig*smoothstep(.38,1.05,v);
        c+=(rnd(u*917.+fract(uTime))-.5)*.022;gl_FragColor=vec4(c,1.);}`);
    // Dust that catches the light by day
    const p = [], r = []; for (let i = 0; i < 110; i++) { p.push(Math.random() * 40, Math.random() * 7 + .5, Math.random() * 40); r.push(Math.random()); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('r', new T.Float32BufferAttribute(r, 1));
    this.dustM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: U.time, uC: { value: new T.Vector2() }, uA: { value: 0 }, uS: { value: 1 } }, vertexShader: 'uniform float uTime,uS;uniform vec2 uC;attribute float r;varying float a;void main(){vec3 p=position;p.x+=uTime*(.25+r*.3);p.z+=sin(uTime*.3+r*30.)*.8;p.y+=sin(uTime*.4+r*50.)*.5;p.xz=mod(p.xz-uC,vec2(40.))-20.+uC;a=.35+.65*smoothstep(-.2,1.,sin(uTime*.9+r*80.));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=(3.+r*4.)*uS;}', fragmentShader: 'uniform float uA;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.93,.74)*smoothstep(1.,.1,d)*a*uA,1.);}' });
    this.dust = new T.Points(g, this.dustM); this.dust.frustumCulled = false; scene.add(this.dust);
    // A faint light from behind picks out edges
    this.rim = new T.DirectionalLight('#fff', .4); scene.add(this.rim, this.rim.target);
    this.ready = true; this.resize();
  },
  resize() {
    if (!this.ready) return; const w = renderer.domElement.width, h = renderer.domElement.height, s = (t, k) => t.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k)));
    s(this.full, 1); s(this.ao, 2); this.soft.forEach(t => s(t, 2)); this.b1.forEach(t => s(t, 4)); this.b2.forEach(t => s(t, 12));
  },
  setLevel(n) { this.level = n; const s = n > 2 ? 4 : 0; if (this.full.samples !== s) { this.full.samples = s; this.full.dispose(); } },
  // Called after the day's lights are set
  update(dt) {
    if (!this.ready) return; const g = this.grade(dt), on = this.on && S.cine; this.rim.position.set(view.x * 2 - sun.position.x, 16, view.z - 26); this.rim.target.position.set(view.x, 0, view.z); this.rim.color.copy(hemi.color); this.rim.intensity = on ? (.75 - night * .2) * (1 - W.cloud * .4) : 0;
    if (on) { sun.intensity *= 1.1; hemi.intensity *= .84; } this.dust.visible = on; this.dustM.uniforms.uA.value = (1 - night) * (1 - W.rain) * (.16 + g.beam * .4); this.dustM.uniforms.uC.value.set(view.x, view.z); this.dustM.uniforms.uS.value = renderer.domElement.height / 1000;
  },
  pass(m, to) { this.quad.material = m; renderer.setRenderTarget(to); renderer.render(this.stage, this.cam); },
  blur([a, b], k) { const m = this.mBlur.uniforms; m.t.value = a.texture; m.uD.value.set(k / a.width, 0); this.pass(this.mBlur, b); m.t.value = b.texture; m.uD.value.set(0, k / a.height); this.pass(this.mBlur, a); },
  render() {
    if (!this.on || !this.ready || !S.cine) { renderer.setRenderTarget(null); return renderer.render(scene, camera); }
    const g = this.now || this.grade(1), F = this.full, o = this.mOut.uniforms, ty = Math.tan(camera.fov * Math.PI / 360), set = m => { m.tD.value = F.depthTexture; m.uNF.value.set(camera.near, camera.far); m.uT.value.set(ty * camera.aspect, ty); };
    // Shadows move slowly, so phones and slower laptops refresh them every other frame
    const half = this.level < 3; if (half) { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = (this.tick = (this.tick || 0) + 1) % 2 === 0; }
    renderer.setRenderTarget(F); renderer.render(scene, camera); if (half) renderer.shadowMap.autoUpdate = true; const shadows = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    if (this.level > 1) { const m = this.mAO.uniforms; set(m); m.uPx.value.set(1 / F.width, 1 / F.height); this.pass(this.mAO, this.ao); }
    if (this.level > 0) { const m = this.mCopy.uniforms; m.t.value = F.texture; m.uPx.value.set(1 / F.width, 1 / F.height); this.pass(this.mCopy, this.soft[0]); this.blur(this.soft, this.level > 2 ? 1 : 1.4); if (this.level > 2) this.blur(this.soft, 1.6); }
    { const m = this.mBright.uniforms; m.t.value = F.texture; m.uPx.value.set(1 / F.width, 1 / F.height); m.uCut.value = g.cut; this.pass(this.mBright, this.b1[0]); this.blur(this.b1, 1); this.mCopy.uniforms.t.value = this.b1[0].texture; this.mCopy.uniforms.uPx.value.set(2 / this.b1[0].width, 2 / this.b1[0].height); this.pass(this.mCopy, this.b2[0]); this.blur(this.b2, 1); this.blur(this.b2, 1.8); }
    set(o); o.tC.value = F.texture; o.tA.value = this.ao.texture; o.tS.value = this.soft[0].texture; o.t1.value = this.b1[0].texture; o.t2.value = this.b2[0].texture; o.uAP.value.set(1 / this.ao.width, 1 / this.ao.height); o.uOn.value.set(this.level > 1 ? 1 : 0, this.level > 0 ? 1 : 0);
    // Focus on the player; the sharp zone grows as the camera pulls out
    { const f = Cam.get(); f ? tmp.set(f.x, f.y, f.z) : tmp.copy(player.g.position); } tmp.y += .8; tmp.applyMatrix4(camera.matrixWorldInverse); o.uF.value.set(tmp.z, 26 * camD / 52); tmp.copy(sun.position).sub(sun.target.position).transformDirection(camera.matrixWorldInverse); const n = Math.hypot(tmp.x, tmp.y) || 1; o.uSun.value.set(tmp.x / n, tmp.y / n);
    o.uPan.value = (view.x * Math.cos(view.yaw) - view.z * Math.sin(view.yaw)) * .035; o.uFx.value.set(1 / F.width, 1 / F.height, this.level > 2 ? 0 : 1); o.uAO.value = 1 - W.mist * .85; o.uTime.value = U.time.value % 600; o.uAsp.value = camera.aspect; o.uSunC.value.copy(sun.color); o.sh.value.set(...g.sh); o.hi.value.set(...g.hi); o.exp1.value = g.exp; for (const k of ['con', 'sat', 'lift', 'vig', 'glow', 'beam']) o[k].value = g[k];
    this.pass(this.mOut, null); renderer.shadowMap.autoUpdate = shadows;
  }
};
