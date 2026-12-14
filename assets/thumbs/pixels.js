/* Research Pixels · Canvas 2D · classic scripts, suitable for file:// and GitHub Pages */
(() => {
  'use strict';
  if (window.ResearchPixels) return;
  const W = 160, H = 120, duration = 8, fps = 24;
  const tau = Math.PI * 2;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = (t, a, b) => { const x = clamp((t-a)/(b-a)); return x*x*(3-2*x); };
  const gate = (t, a, b, c=7, d=7.95) => ease(t,a,b) * (1-ease(t,c,d));
  const mix = (a,b,f) => a+(b-a)*f;
  const C = Object.freeze({
    ink:'#0b1429', night:'#101d35', sea:'#182c47', slate:'#243e5c',
    steel:'#375679', fog:'#587c99', blue:'#709fd1', sky:'#a3ceec',
    paper:'#fff2cf', white:'#fffbea', sand:'#e7c595', tan:'#b98c67', bark:'#745267',
    pine:'#164458', teal:'#147675', jade:'#2aa893', mint:'#71edc6', ice:'#c2ffe5',
    rust:'#a34d4e', orange:'#ec8051', gold:'#ffbd59', light:'#ffe291',
    plum:'#634872', lilac:'#ae99e8', pink:'#ff8d97', red:'#e3576c'
  });
  // Each number is one row of a tiny variable-width face, most significant bit first.
  const glyphs = {
    A:[2,5,7,5,5], B:[6,5,6,5,6], C:[3,4,4,4,3], D:[6,5,5,5,6], E:[7,4,6,4,7],
    F:[7,4,6,4,4], G:[3,4,5,5,3], H:[5,5,7,5,5], I:[7,2,2,2,7], J:[1,1,1,5,2],
    K:[5,5,6,5,5], L:[4,4,4,4,7], M:[17,27,21,17,17], N:[9,13,15,11,9], O:[2,5,5,5,2],
    P:[6,5,6,4,4], Q:[6,9,9,11,7], R:[6,5,6,5,5], S:[3,4,2,1,6], T:[7,2,2,2,2],
    U:[5,5,5,5,7], V:[5,5,5,5,2], W:[17,17,21,27,17], X:[5,5,2,5,5], Y:[5,5,2,2,2],
    Z:[7,1,2,4,7], 0:[7,5,5,5,7], 1:[2,6,2,2,7], 2:[6,1,2,4,7], 3:[6,1,2,1,6],
    4:[5,5,7,1,1], 5:[7,4,6,1,6], 6:[3,4,7,5,7], 7:[7,1,2,2,2], 8:[7,5,7,5,7],
    9:[7,5,7,1,6], '?':[6,1,2,0,2], '+':[0,2,7,2,0], '-':[0,0,7,0,0],
    '/':[1,1,2,4,4], ':':[0,2,0,2,0], ' ':[0,0,0,0,0]
  };
  const width = ch => 'MW'.includes(ch) ? 5 : 'NQ'.includes(ch) ? 4 : ch===' ' ? 2 : 3;
  const rnd = Math.round;
  function brush(canvas) {
    let g = canvas.getContext('2d',{alpha:false});
    g.imageSmoothingEnabled=false;
    const rect = (x,y,w,h,c) => {
      if (w<0.5 || h<0.5) return;
      g.fillStyle=c; g.fillRect(rnd(x),rnd(y),rnd(w),rnd(h));
    };
    const dot = (x,y,c) => rect(x,y,1,1,c);
    function line(x,y,u,v,c,size=1) {
      x=rnd(x); y=rnd(y); u=rnd(u); v=rnd(v);
      if (x===u || y===v) return rect(Math.min(x,u),Math.min(y,v),Math.abs(u-x)+size,Math.abs(v-y)+size,c);
      const n=Math.max(Math.abs(u-x),Math.abs(v-y));
      for(let i=0;i<=n;i++) rect(x+(u-x)*i/n,y+(v-y)*i/n,size,size,c);
    }
    function circle(x,y,r,c) {
      r=rnd(r);
      for(let i=-r;i<=r;i++){
        const w=Math.floor(Math.sqrt((r+.32)**2-i*i));
        rect(x-w,y+i,2*w+1,1,c);
      }
    }
    function box(x,y,w,h,c,cut=2) {
      cut=Math.min(cut,Math.floor(Math.min(w,h)/2));
      rect(x,y+cut,w,h-2*cut,c);
      for(let j=0;j<cut;j++){
        rect(x+cut-j,y+j,w-2*(cut-j),1,c);
        rect(x+cut-j,y+h-j-1,w-2*(cut-j),1,c);
      }
    }
    function label(str,x,y,c=C.paper,align='left',size=1) {
      let len=-1;
      for(const ch of str) len+=width(ch)+1;
      if(align==='center') x-=Math.floor(len*size/2);
      if(align==='right') x-=len*size;
      for(const ch of str) {
        const bits=glyphs[ch], n=width(ch);
        for(let r=0;r<5;r++) for(let k=0;k<n;k++)
          if(bits[r] & (1<<(n-k-1))) rect(x+k*size,y+r*size,size,size,c);
        x+=(n+1)*size;
      }
    }
    function cross(x,y,c,sz=2) {
      rect(x-sz,y,sz*2+1,1,c); rect(x,y-sz,1,sz*2+1,c);
    }
    function bolt(x,y) {
      box(x-1,y-1,4,4,C.tan,1); rect(x-1,y-1,3,2,C.sand); line(x-1,y+1,x+1,y-1,C.bark);
    }
    // A shell with separate highlights, a cast shadow and a recessed screen.
    function shell(x,y,w,h) {
      box(x-1,y-1,w+2,h+4,C.ink,5); box(x,y,w,h+1,C.bark,4);
      box(x,y,w,h-2,C.tan,4); box(x,y,w,h-5,C.sand,4);
      box(x+1,y,w-3,h-7,C.paper,3);
      rect(x+4,y,w-8,1,C.white); rect(x,y+4,1,h-12,C.sand);
      rect(x+1,y+4,1,h-13,C.white);
    }
    function screen(x,y,w,h,c=C.night) {
      box(x-1,y-1,w+2,h+3,C.white,4); box(x-1,y-1,w+2,h+1,C.tan,4);
      box(x,y,w,h,C.ink,3); box(x+2,y+2,w-4,h-4,c,2);
    }
    // Static, seeded night sky and work surface. Geometry is generated once per scene.
    function studio(seed=1,horizon=97) {
      let s=seed;
      const rand=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(n*s/4294967296);};
      rect(0,0,W,H,C.night);
      const ramp=[C.sea,C.slate,C.steel];
      ramp.forEach((c,i)=>{
        const y=horizon-[58,32,14][i];
        rect(0,y,W,horizon-y,c);
        for(let x=0;x<W;x+=2) { dot(x,y-1,c); if(x%4===0) dot(x+1,y-3,c); }
      });
      for(let i=0;i<42;i++) {
        const x=rand(W),y=rand(horizon-25);
        if(i%11===2) cross(x,y,C.fog,1); else dot(x,y,i%4?C.steel:C.sky);
      }
      for(let x=-3;x<W;) {
        const w=6+rand(14),h=7+rand(16);
        rect(x,horizon-h,w,h,C.sea);
        for(let j=2;j<w-2;j+=4) for(let k=3;k<h-1;k+=4)
          if(rand(4)===1) rect(x+j,horizon-h+k,2,2,rand(6)?C.steel:C.tan);
        x+=w+1;
      }
      rect(0,horizon,W,H-horizon,C.night); rect(0,horizon,W,2,C.steel);
      rect(0,horizon+2,W,4,C.slate);
      for(let i=0;i<36;i++) rect(rand(W),horizon+7+rand(Math.max(1,H-horizon-7)),2+rand(14),1,C.sea);
    }
    function cache(paint) {
      const layer=document.createElement('canvas'); layer.width=W; layer.height=H;
      const dest=g;
      g=layer.getContext('2d',{alpha:false}); g.imageSmoothingEnabled=false;
      paint(); g=dest;
      return () => g.drawImage(layer,0,0);
    }
    return {C,rect,dot,line,circle,box,label,cross,bolt,shell,screen,studio,cache,clamp,ease,mix,gate,tau};
  }

  const scenes = new Map(), mounted = new Map(), active = new Set();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let raf=null;
  function schedule() {
    if (active.size && raf===null) raf=requestAnimationFrame(tick);
    else if (!active.size && raf!==null) { cancelAnimationFrame(raf); raf=null; }
  }
  function tick(now) {
    raf=null;
    for (const s of active) {
      if (!s.canvas.isConnected) { s.api.destroy(); continue; }
      if (s.last!==null) s.elapsed=(s.elapsed+Math.max(0,now-s.last)/1000)%duration;
      s.last=now;
      const frame=Math.floor(s.elapsed*fps);
      if (frame!==s.frame) { s.draw(frame/fps); s.frame=frame; s.api.onframe?.(s.elapsed); }
    }
    schedule();
  }
  function update(s) {
    if (!s.paused && s.visible && !document.hidden && !reduced.matches) active.add(s);
    else {active.delete(s); s.last=null;}
    schedule();
  }
  function refresh() { mounted.forEach(update); }
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
    for(const entry of entries){
      const s=mounted.get(entry.target);
      if (s) {s.visible=entry.isIntersecting && entry.intersectionRect.width>0 && entry.intersectionRect.height>0;update(s);}
    }
  },{threshold:[0,0.00001]}) : null;
  function measure() {
    for(const [canvas,s] of mounted){
      const r=canvas.getBoundingClientRect();
      s.visible=r.width>0 && r.height>0 && r.bottom>0 && r.top<innerHeight && r.right>0 && r.left<innerWidth;
      update(s);
    }
  }
  if(!observer) {
    window.addEventListener('scroll',measure,{capture:true,passive:true});
    window.addEventListener('resize',measure);
  }
  document.addEventListener('visibilitychange',refresh);
  const preferenceChanged = () => {
    for(const s of mounted.values()) {
      if(reduced.matches) s.api.seek(s.scene.still);
      update(s);
    }
  };
  if(reduced.addEventListener) reduced.addEventListener('change',preferenceChanged);
  else reduced.addListener(preferenceChanged);

  function mount(canvas,id=canvas.dataset.research) {
    if (!scenes.has(id)) throw new Error('Load the scene script for '+id+' before mounting.');
    const scene=scenes.get(id),old=mounted.get(canvas);
    if (old?.scene===scene) return old.api;
    if (old) old.api.destroy();
    canvas.width=W; canvas.height=H;
    canvas.style.imageRendering=CSS.supports('image-rendering','pixelated')?'pixelated':'crisp-edges';
    canvas.setAttribute('role','img');
    if(!canvas.hasAttribute('aria-label') || old) canvas.setAttribute('aria-label',scene.alt);
    const s={canvas,scene,draw:scene.create(brush(canvas)),paused:false,visible:false,elapsed:0,last:null,frame:-1};
    const api=s.api={
      get time(){return s.elapsed;},
      get playing(){return active.has(s);},
      get paused(){return s.paused;},
      seek(seconds) {
        if (!Number.isFinite(seconds)) throw new TypeError('Expected seconds');
        s.elapsed=seconds%duration;
        if(s.elapsed<0) s.elapsed+=duration;
        s.last=null; s.frame=-1; s.draw(s.elapsed); api.onframe?.(s.elapsed);
      },
      pause(){s.paused=true;update(s);},
      play(){if(mounted.get(canvas)===s){s.paused=false;update(s);}},
      destroy(){
        if(mounted.get(canvas)!==s) return;
        api.pause(); api.onframe=null; observer?.unobserve(canvas); mounted.delete(canvas);
      }
    };
    mounted.set(canvas,s);
    api.seek(reduced.matches?scene.still:0);
    if(observer) observer.observe(canvas); else measure();
    return api;
  }
  function scan(root=document){
    return [...root.querySelectorAll('canvas[data-research]')]
      .filter(c=>scenes.has(c.dataset.research)).map(c=>mount(c));
  }
  function register(id,scene){
    scenes.set(id,{still:6.4,...scene});
    if(document.readyState!=='loading') scan();
  }
  window.ResearchPixels=Object.freeze({register,mount,scan,duration});
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>scan(),{once:true});
})();
