ResearchPixels.register('phenotype', {
  alt:'Selected DNA variants enter a decision tree. A path lights up to one prediction. A schematic example shows a boosted tree scoring above a linear model in a similar time. Results varied across the 24 traits studied.',
  still:6.85,
  create({C,rect,dot,line,circle,box,label,cross,cache,ease,gate,mix,tau}) {
    const {round,sin,cos,abs}=Math;
    const levels=[[80],[42,118],[23,61,99,137],[13,33,51,71,89,109,127,147]];
    const branch=[0,1,2,5];
    const yAt=i=>40+14*i;
    const variants=[32,74,128];
    const pairs=[[C.jade,C.orange],[C.pink,C.sky],[C.sky,C.pink],[C.orange,C.jade]];
    const bases=[1,3,1,2,0,2,3,1,0,1,1,3,0,2,0,2,1,3,2,3,0,1,3,2,0];
    const background=cache(()=>{
      rect(0,0,160,120,C.night);
      for(let y=5;y<89;y+=8)for(let x=4;x<160;x+=8)dot(x,y,C.sea);
      for(const [x,y] of [[11,42],[56,36],[148,51],[97,63],[38,16],[17,61],[68,59],[125,39],[141,10]])
        cross(x,y,C.slate,1);
      // The tree is always visible. Only the chosen path changes colour.
      for(let i=1;i<levels.length;i++)levels[i].forEach((x,j)=>{
        const parent=levels[i-1][j>>1],y=yAt(i);
        line(parent-1,y-14,x-1,y,C.ink,3);
        line(parent,y-14,x,y,C.steel,2);
        line(parent,y-14,x,y,C.blue);
      });
      rect(0,92,160,28,C.ink);
      rect(0,92,160,1,C.slate);
      for(let i=0;i<2;i++){
        const y=98+11*i;
        label(i?'LINEAR':'TREE',7,y+1,i?C.sky:C.mint);
        box(37,y-1,86,9,C.slate,2); box(38,y,84,7,C.night,1);
        for(let x=44;x<122;x+=7)rect(x,y+1,1,5,C.sea);
      }
      // Brass stopwatch with a crown and winding button.
      rect(139,95,5,4,C.tan);rect(138,94,7,2,C.gold);rect(139,94,5,1,C.light);
      line(148,100,150,98,C.tan,2);line(149,97,151,99,C.light,2);
      circle(141,108,10,C.rust);circle(141,107,10,C.gold);circle(140,106,9,C.light);
      circle(141,107,8,C.tan);circle(141,107,7,C.paper);
      for(let i=0;i<12;i++){
        const a=tau*i/12;
        dot(141+6*sin(a),107-6*cos(a),C.bark);
      }
    });
    function helix(t){
      const angle=x=>tau*(x/74+t/8)+.42;
      // Split the two helical backbones at the depth plane of the base pairs.
      function strands(front){
        for(let x=5;x<=155;x++){
          const a=angle(x);
          for(const sign of [-1,1]){
            const z=sign*cos(a),y=round(17+10*sign*sin(a));
            if((z>=0)!==front)continue;
            const face=sign===1?C.mint:C.lilac;
            const shade=sign===1?C.teal:C.plum;
            rect(x-1,y-1,3,4,C.ink);
            rect(x-1,y-1,3,3,front?face:shade);
            if(front) {
              rect(x-1,y+1,3,1,sign===1?C.jade:'#8173bd');
              if(z>.52)rect(x-1,y-1,3,1,sign===1?C.ice:C.paper);
            }
          }
        }
      }
      strands(false);
      bases.forEach((base,i)=>{
        const x=8+i*6,dy=round(10*sin(angle(x)));
        const active=variants.includes(x)&&t>.45&&t<7.45;
        for(let k=0;k<2;k++){
          const y=17+(k?dy:-dy);
          const c=active?(k?C.gold:C.light):pairs[base][k];
          if(abs(dy)>1) {
            line(x-1,17, x-1,y,C.slate,3);
            line(x-1,17,x-1,y,c,2);
            if(abs(dy)>4)dot(x-1,y>17?19:15,C.paper);
          }
        }
        rect(x-1,17,3,1,active?C.white:C.steel);
      });
      strands(true);
      // Highlight the sampled sites, then send one token per site to the root.
      variants.forEach((x,i)=>{
        const start=.26+.21*i;
        const lit=gate(t,start,start+.38,7.28,7.8);
        if(lit>0){
          const y=17+round(abs(10*sin(angle(x))));
          const w=round(lit*3);
          rect(x-w,y+3,2*w+1,1,C.gold); rect(x-1,y+4,3,1,C.gold);dot(x,y+5,C.light);
          if(t<start+.78)cross(x,17,C.white,round(lit*2));
        }
        const p=ease(t,start+.65,start+2.01);
        if(!p||p===1)return;
        const x0=mix(x,80,p),y0=mix(17,40,p)+9*sin(Math.PI*p);
        for(let j=1;j<=6;j++){
          const q=Math.max(0,p-j*.032);
          dot(mix(x,80,q),mix(17,40,q)+9*sin(Math.PI*q),j<4?C.gold:C.tan);
        }
        circle(x0,y0,2,C.orange);circle(x0,y0,1,C.light);dot(x0,y0,C.white);
      });
    }
    function node(x,y,i,lit){
      const r=6-Math.min(i,2), a=lit?C.gold:C.blue, b=lit?C.orange:C.steel;
      if(i===3){
        box(x-6,y-4,13,10,C.ink,2); box(x-5,y-3,11,8,b,1);
        box(x-5,y-4,11,7,a,1);rect(x-3,y-3,7,1,lit?C.white:C.sky);
        rect(x-2,y,5,1,lit?C.rust:C.slate);
        return;
      }
      circle(x,y+1,r+1,C.ink);circle(x,y+1,r,b);circle(x,y,r,a);
      circle(x,y,r-1,lit?C.light:C.sky);circle(x,y,r-2,lit?C.orange:C.slate);
      rect(x-1,y-1,3,3,lit?C.paper:C.blue);dot(x-1,y-1,lit?C.white:C.ice);
    }
    return t=>{
      background();
      helix(t);
      const stage=3*gate(t,2.1,4.7,7.36,7.97);
      for(let i=1;i<=3;i++){
        const f=Math.min(1,stage-i+1);
        if(f<=0)continue;
        const x=levels[i-1][branch[i-1]],y=yAt(i-1),u=mix(x,levels[i][branch[i]],f),v=y+14*f;
        line(x-1,y-1,u-1,v-1,C.orange,3);line(x,y,u,v,C.light,2);
        if(f<1)cross(u,v,C.white,2);
      }
      levels.forEach((row,i)=>row.forEach((x,j)=>node(x,yAt(i),i,
        j===branch[i]&&stage>0&&stage>=i)));
      // An illustrative comparison only. No raw metric or across-trait mean is encoded.
      for(let i=0;i<2;i++){
        const y=99+11*i,f=gate(t,4.48,6.82-i*.14,7.25,7.86);
        const w=round((i?57:71)*f);
        if(!w)continue;
        rect(39,y,w,5,i?C.blue:C.jade);rect(39,y,w,3,i?C.sky:C.mint);
        rect(39,y,w,1,i?C.paper:C.ice);
        for(let x=44;x<39+w;x+=7)rect(x,y,1,5,i?C.steel:C.teal);
      }
      const a=tau*ease(t,4.48,6.82);
      line(141,107,141+5*sin(a),107-5*cos(a),C.rust);
      circle(141,107,1,C.ink);dot(141,107,C.orange);
    };
  }
});
