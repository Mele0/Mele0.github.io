ResearchPixels.register('disparities', {
  alt: 'A purple awareness ribbon turns gently as light moves along the two folds.',
  still: 0.6,
  create({C, rect, dot, cache, mix, tau}) {
    const {sin, cos, round, floor, min, max, abs} = Math;
    const silk = [
      '#271749','#382060','#49237e','#632fa1','#7b3ec2','#9252de',
      '#a866ed','#ba80f9','#cf9cff','#deb9ff','#efdaff'
    ];
    const background = cache(() => {
      const shades=['#111d36','#131d39','#151e3d','#181e42','#1b1e45'];
      rect(0,0,160,120,C.night);
      for (let y=0;y<120;y++) {
        const h=1-((y-53)/70)**2;
        for (let x=0;x<160;x++) {
          const glow=h-((x-80)/75)**2;
          const n=floor(4*glow+((x+y)%2)*.28);
          if(n>=0)dot(x,y,shades[n]);
        }
      }
    });
    // The top loop bends behind the two strips. Each strip has its own inner
    // and outer edge, so the narrow turn and bias-cut tails retain their shape.
    const crown=[
      [[61,20,-2],[67,5,-11],[93,5,-11],[99,20,-2]],
      [[55,39,-6],[65,20,-14],[95,20,-14],[105,39,-6]]
    ];
    const turn=[
      [[61,20,-2],[55,31,-1],[49,39,0],[59,54,1]],
      [[61,20,-2],[61,34,2],[70,43,3],[79,54,2]]
    ];
    const tail=[
      [[59,54,1],[69,69,0],[93,95,-6],[106,109,-4]],
      [[79,54,2],[88,65,2],[109,86,-4],[121,95,-3]]
    ];
    const curve=(points,t)=>points[0].map((_,i)=>{
      const [a,b,c,d]=points, u=1-t;
      return u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i];
    });
    function shape(edges,side,lower=false) {
      const n=lower?64:48;
      return Array.from({length:n+1},(_,i)=>edges.map(edge=>{
        let [x,y,z]=curve(edge,i/n);
        x-=80;
        if(side===1){x=-x;z+=lower?8+3*i/n:8*i/n;}
        return [x,y-60,z];
      }));
    }
    const arch=shape(crown,0);
    const folds=[-1,1].map(side=>[...shape(turn,side),...shape(tail,side,true).slice(1)]);
    const shine=x=>1/(1+x*x);
    // Store palette indices until both folds are drawn, then paint horizontal
    // runs once. Zero leaves the cached background visible.
    const pixels=new Uint8Array(160*120);
    return t=>{
      background();
      pixels.fill(0);
      const p=t*tau/8;
      const yaw=.32*sin(p), roll=.048*sin(p+.2), lift=1.6*sin(2*p);
      const cy=cos(yaw),sy=sin(yaw),cr=cos(roll),sr=sin(roll);
      function project([x,y,z]){
        const drape=max(0,(y-6)/43)**2;
        const u=x*cy+z*sy+2.6*drape*sin(2*p-y*.068+x*.022);
        return [79.5+u*cr-y*sr,59+lift+y*cr+u*sr+1.6*drape*cos(2*p+x*.045)];
      }
      // Interpolate across the weave at sub-pixel intervals and quantise the
      // lighting to a small violet ramp. Paint the crossing strip last.
      function band(sections,side) {
        const beam=side===0 ? .45+.3*sin(p) : .54+.34*sin(p+side*.8);
        let prev;
        for(let i=0;i<sections.length;i++) {
          const edges=sections[i].map(project);
          if (prev) {
            for(let step=0;step<2;step++){
              const s=step/2, u=(i-1+s)/(sections.length-1);
              const x=mix(prev[0][0],edges[0][0],s),y=mix(prev[0][1],edges[0][1],s);
              const dx=mix(prev[1][0],edges[1][0],s)-x,dy=mix(prev[1][1],edges[1][1],s)-y;
              const n=max(1,Math.ceil(1.5*max(abs(dx),abs(dy))));
              const light=side===0
                ? 4.8+1.1*cos((u-.5)*5)+1.55*shine((u-beam)/.15)
                : 4.8+.65*side-1.4*cos(8*u+.3)+.55*sin(11*u+2*p);
              for(let j=0;j<=n;j++){
                const v=j/n, X=x+v*dx,Y=y+v*dy;
                let b;
                if(side===0) {
                  b=light-3.1*v;
                  if(j<2)b+=2;
                }else{
                  b=light+sin(v*3.1)+3.3*shine((u-beam+.06*v)/.082);
                  if(side<0)b-=3.9*shine((X+Y-149-6*sy)/11);
                  if(j===0||j===n)b-=2.2;
                  else if(v>.86)b+=1.3;
                  else if(v<.12)b-=1;
                }
                pixels[round(Y)*160+round(X)]=1+max(0,min(silk.length-1,round(b)));
              }
            }
          }
          prev=edges;
        }
      }
      band(arch,0);band(folds[0],-1);band(folds[1],1);
      for(let y=0;y<120;y++){
        const row=y*160;
        for(let x=0,end;x<160;x=end){
          const shade=pixels[row+x];
          end=x+1;
          while(end<160 && pixels[row+end]===shade)end++;
          if(shade)rect(x,y,end-x,1,silk[shade-1]);
        }
      }
    };
  }
});
