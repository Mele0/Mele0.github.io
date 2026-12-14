// HyperMix · a schematic of cross-omics prediction at fixed sample counts.
// Every point has fixed space coordinates. Only the viewpoint, the visibility
// of known pairings and the held-out prediction overlay change over time.
ResearchPixels.register('hypermix', {
  alt:'The same RNA and plasma protein profiles are shown at increasing paired-donor budgets. A white diamond is a held-out RNA profile. Its dashed path ends in a hollow protein prediction.',
  still:6.42,
  create({C,rect,dot,line,circle,box,label,cross,cache,clamp,mix,gate,tau}) {
    const {sin,cos,round,abs}=Math;
    const ramps=[
      ['#1b3859','#17496a','#195c78','#156c7f','#0f8085','#15978c','#22af97','#3cc6a6','#58ddbb'],
      ['#4c3058','#703856','#943f55','#ae4a51','#c8584f','#dd6a47','#ed8146','#fa9b49','#ffb954']
    ];
    const seams=[
      ['#347397','#428fa5','#4aaeb8','#52d0c0','#6ae6c5','#a0f4d0'],
      ['#92516a','#b96264','#e5825c','#ffa358','#ffbf67','#ffde92']
    ];
    const accent=[C.mint,C.gold],light=[C.ice,C.light];
    function surface(side,u,v) {
      // Two different embeddings; u and v are synthetic coordinates, not features.
      const a=tau*u,b=Math.PI*(v-.5);
      const x=114*(u-.5)+3.4*sin(b*1.6+a/2+side);
      const y=side
        ? 24+6.4*cos(a+.35)+1.1*sin(b+.7*u)+2.6*sin(a*1.4+b)-7*Math.exp(-u*6)*v
        : -24-7.5*sin(a-.12)+2.2*cos(b*1.6+a*.5);
      const z=49*(v-.5)+3.2*sin(a+1.4*side);
      const tone=side ? .51-.24*cos(a+.35)-.24*sin(a*1.4+b)+.52*(v-.5)
                      : .55+.24*sin(a-.12)-.18*cos(b*1.6+a*.5)+.68*(v-.5);
      return {x,y,z,tone:clamp(tone)};
    }
    const U=32,V=14;
    const meshes=[0,1].map(s=>Array.from({length:V+1},(_,j)=>
      Array.from({length:U+1},(_,i)=>surface(s,i/U,j/V))));
    const samples=[
      [0.055, 0.119], [0.662, 0.316], [0.292, 0.89], [0.758, 0.578],
      [0.155, 0.166], [0.476, 0.891], [0.584, 0.891], [0.248, 0.108],
      [0.701, 0.884], [0.332, 0.22], [0.056, 0.89], [0.411, 0.304],
      [0.844, 0.125], [0.178, 0.728], [0.537, 0.407], [0.93, 0.173]
    ];
    const profiles=samples.map(([u,v],i)=>[
      surface(0,u,v),surface(1,u+.022*sin(8*i+2),clamp(v+.10*cos(i*4.8)))]);
    const query=surface(0,.924,.81),estimate=surface(1,.916,.73);
    const background=cache(()=>{
      rect(0,0,160,120,C.night);
      for(let i=0;i<88;i++){
        const x=(43*i+13)%159,y=(7*i*i+19*i+25)%98;
        dot(x,y,i%6?C.sea:C.steel);
      }
      for(const [x,y] of [[6,29],[75,6],[151,40],[144,87],[19,57]])cross(x,y,C.fog,1);
      for(let i=-5;i<6;i++) {
        line(80+i*11,70,53+i*11,97,C.sea);
        line(80+i*11,70,107+i*11,97,C.sea);
      }
      rect(0,102,160,18,C.ink);rect(0,102,160,1,C.slate);
      label('PAIRS',7,109,C.sky);
      for(let i=0;i<16;i++){
        const x=35+i*6;
        box(x,108,5,7,C.slate,1);rect(x+1,109,3,1,C.steel);
      }
    });
    let ca,sa;
    function project(p){
      const x=p.x*ca+p.z*sa, d=p.z*ca-p.x*sa;
      return [round(79+x),round(49+p.y*.94+d*.465),d];
    }
    // Scan-convert each projected quadrilateral, avoiding anti-aliased edges.
    function quad(a,b,c,d,paint){
      const points=[a,b,c,d];
      const hi=Math.max(a[1],b[1],c[1],d[1]);
      for(let y=Math.min(a[1],b[1],c[1],d[1]);y<=hi;y++){
        let lo=160,up=-1;
        for(let i=0;i<4;i++){
          const [x0,y0]=points[i],[x1,y1]=points[(i+1)%4];
          if(y0===y1 || (y-y0)*(y-y1)>0)continue;
          const x=round(x0+(x1-x0)*(y-y0)/(y1-y0));
          lo=Math.min(lo,x);up=Math.max(up,x);
        }
        if(up>=lo)rect(lo,y,up-lo+1,1,paint);
      }
    }
    function sheet(s){
      const mesh=meshes[s],m=mesh.map(row=>row.map(project));
      for(let j=0;j<V;j++){
        for(let i=0;i<U;i++){
          const a=m[j][i],b=m[j][i+1],c=m[j+1][i+1],d=m[j+1][i];
          const value=(mesh[j][i].tone+mesh[j+1][i+1].tone)*.5;
          const col=ramps[s][round(value*8)];
          const grid=seams[s][round(value*5)];
          quad(a,b,c,d,col);
          if(!(j%2))line(a[0],a[1],b[0],b[1],j===0?accent[s]:grid);
          if(!(i%2))line(a[0],a[1],d[0],d[1],!i?accent[s]:grid);
          if(i===U-1)line(b[0],b[1],c[0],c[1],accent[s]);
          if(j===V-1){
            line(d[0],d[1]+1,c[0],c[1]+1,C.ink);
            line(d[0],d[1],c[0],c[1],light[s]);
          }
        }
      }
    }
    function diamond(x,y,r,c){
      for(let j=-r;j<=r;j++)rect(x-r+abs(j),y+j,2*(r-abs(j))+1,1,c);
    }
    function tagged(x,y,name,col) {
      box(x-3,y-2,name.length*4+7,9,C.night,2);
      label(name,x,y,col);
    }
    function link(A,B,f,i) {
      if(f<=0)return;
      const [x,y]=A,[u,v]=B;
      const bright=f<1;
      const col=bright?C.ice:(i<4?'#c2afef':i<8?'#a089da':'#7e71b0');
      const x1=mix(x,u,f),y1=mix(y,v,f);
      line(x,y,x1,y1,col);
      if(bright){circle(x1,y1,2,C.lilac);circle(x1,y1,1,C.white);}
    }
    function marker([x,y],s,f){
      const r=f>.12 && f<.84 ? 3 : 2;
      circle(x,y,r,C.ink);
      circle(x,y,r-1,f>0?C.lilac:light[s]);
      if(f>0)dot(x,y,C.white);
    }
    function path(A,B,f,hold) {
      const [x,y]=A,[u,v]=B;
      const pt=t=>[mix(x,u,t)+8*sin(Math.PI*t),mix(y,v,t)];
      const n=40;
      for(let i=0;i<n*f;i++)if(i%5<2){
        const [h,k]=pt(i/n);
        rect(h,k,2,2,C.white);
      }
      if(f>0 && f<1){
        const [a,b]=pt(f);diamond(a,b,4,C.ink);diamond(a,b,3,C.white);
      }
      if(hold>0){
        const r=3+round(2*hold);
        circle(u,v,r+1,C.ink);circle(u,v,r,C.white);circle(u,v,r-2,C.night);
      }
      diamond(x,y,5,C.ink);diamond(x,y,4,C.white);diamond(x,y,2,C.teal);
    }
    return t=>{
      background();
      const phase=clamp((t-.05)/7.89);
      const a=.035+.32*cos(phase*tau);
      sa=sin(a);ca=cos(a);
      sheet(1);sheet(0);
      const q=project(query),p=project(estimate);
      const pairs=profiles.map(ab=>ab.map(project));
      const known=pairs.map((pair,i)=>{
        const start=i<4?1.24+i*.16:i<8?2.54+(i-4)*.14:3.64+(i-8)*.11;
        return gate(t,start,start+.38,7.02+(15-i)*.024,7.48+(15-i)*.024);
      });
      pairs.forEach(([a,b],i)=>link(a,b,known[i],i));
      pairs.forEach(([a,b],i)=>{
        marker(a,0,known[i]);marker(b,1,known[i]);
      });
      const f=gate(t,4.96,5.97,7.00,7.49),hold=gate(t,5.91,6.15,6.98,7.12);
      const flash=gate(t,5.95,6.12,6.13,6.5);
      if(flash>0){
        const [u,v]=p;
        for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          const k=6+round((1-flash)*3);
          line(u+k*dx,v+k*dy,u+(k+round(2*flash))*dx,v+(k+round(2*flash))*dy,flash>.45?C.light:C.tan);
        }
      }
      path(q,p,f,hold);
      if(t>4.79 && t<7.36){
        const [x,y]=q;
        const a=gate(t,4.79,5.08,7.14,7.36);
        const first=round(mix(y-5,12,a));
        for(let j=first;j<y-5;j+=3)rect(x,j,1,1,C.white);
        if(a>.83)tagged(x-6,5,'NEW',C.white);
      }
      tagged(6,5,'RNA',C.mint);tagged(6,93,'PROTEIN',C.gold);
      const count=known.filter(a=>a>.935).length;
      for(let i=0;i<16;i++){
        const x=35+6*i;
        if(known[i]>.01){
          const h=round(7*known[i]);
          rect(x,115-h,5,h,C.plum);rect(x,115-h,4,h,C.lilac);
          rect(x,115-h,4,1,C.white);
        }
      }
      label(('0'+count).slice(-2),145,106,C.paper,'center',2);
    };
  }
});
