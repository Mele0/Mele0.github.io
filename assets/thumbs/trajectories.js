ResearchPixels.register('trajectories', {
  alt:'Irregularly spaced patient observations anchor a continuous estimated trajectory. Past the last visit, dotted alternatives spread out to show uncertainty about the future.',
  create({C,rect,dot,line,circle,box,label,cross,cache,gate}) {
    const visits=[[15,72],[35,46],[46,51],[76,68],[94,34]];
    const last=visits.at(-1)[0];
    const path=[];
    // Cubic Hermite segments with finite-difference slopes interpolate only the history.
    function slope(i) {
      const [x0,y0]=visits[Math.max(0,i-1)], [x1,y1]=visits[Math.min(i+1,visits.length-1)];
      return (y1-y0)/(x1-x0);
    }
    for(let i=0;i<visits.length-1;i++){
      const [a,y]=visits[i],[b,z]=visits[i+1];
      for(let x=a;x<=b;x++){
        const u=(x-a)/(b-a),v=1-u;
        path[x]=Math.round((1+2*u)*v*v*y + u*v*v*(b-a)*slope(i)
                      + (1+2*v)*u*u*z - u*u*v*(b-a)*slope(i+1));
      }
    }
    const base=cache(()=>{
      rect(0,0,160,120,C.night);
      for(let j=0;j<3;j++){
        const y=[41,65,84][j],c=[C.sea,C.slate,C.steel][j];
        rect(0,y,160,120-y,c);
        for(let i=0;i<160;i+=2){dot(i,y-1,c);dot(i+1,y-3,c);}
      }
      for(let i=1;i<54;i++)dot((71*i+11)%157,3+((29*i+i*i*7)%67),i%4?C.steel:C.sky);
      circle(18,18,9,C.light);circle(22,15,8,C.night);
      for(const [x,y] of [[40,15],[63,40],[119,10],[11,50]])cross(x,y,C.sky,1);
      // The clinic silhouette keeps the chart grounded without competing with its marks.
      for(let i=0;i<2;i++) for(let x=0;x<160;x++) {
        const y=Math.round(86+4*i+5*Math.sin(.066*x+i)+4*Math.cos(x*.19+2*i));
        rect(x,y,1,120-y,i?C.night:C.sea);
      }
      for(let i=0;i<16;i++){
        const x=i*10-2,h=7+((i*i*7)%11);
        rect(x,105-h,9,h,C.ink);
        for(let j=2;j<h;j+=4)for(let k=1;k<8;k+=3)
          rect(x+k,105-h+j,2,2,(i*j+k)%7===1?C.sand:C.slate);
      }
      box(55,81,22,25,C.ink,2);rect(53,81,26,2,C.fog);
      cross(66,87,C.red,3);rect(63,86,7,3,C.pink);rect(65,84,3,7,C.pink);
      for(let i=0;i<4;i++)rect(58+i*5,94,3,5,C.sky);
      rect(0,102,160,18,C.ink);
      rect(9,105,143,1,C.fog);
      for(const [x] of visits) rect(x-1,103,3,5,C.mint);
      label('VISITS',42,111,C.sky,'center');
      label('FUTURE',124,111,C.sand,'center');
      for(let y=13;y<109;y+=4)rect(last,y,1,2,C.tan);
      label('NOW',last,5,C.light,'center');
    });
    return t=>{
      base();
      const f=gate(t,4.65,6.12,7,7.58);
      function forecast(i,branch) {
        return Math.round(34+13*(1-Math.cos(i*.07)) + branch*i*.56);
      }
      for(let i=1;i<=53*f;i++){
        const top=forecast(i,-1),bottom=forecast(i,1);
        for(let y=top;y<=bottom;y++)if((last+i+y)%3===0)dot(last+i,y,C.plum);
        for(const branch of [-1,0,1]){
          const y=forecast(i,branch);
          if(i%6<2) rect(last+i,y,2,2,branch?C.gold:C.light);
          if(i===53) {circle(last+i,y,3,C.gold);circle(last+i,y,1,C.ink);}
        }
      }
      const stop=15+Math.round(79*gate(t,1.96,4.65,7.41,7.93));
      for(let x=16;x<=stop;x++){
        line(x-1,path[x-1]+1,x,path[x]+1,C.teal,3);
        line(x-1,path[x-1],x,path[x],C.mint,2);
      }
      if(stop>15 && stop<last)circle(stop,path[stop],2,C.white);
      visits.forEach(([x,y],i)=>{
        const glow=gate(t,i*.36,.36+i*.36,7.6,7.99);
        for(let j=y+6;j<102;j+=4)rect(x,j,1,2,i===4?C.tan:C.fog);
        const r=2+Math.round(glow*2);
        circle(x,y,r+1,C.ink);circle(x,y,r,glow>.55?C.mint:C.steel);
        circle(x,y,r-2,glow>.55?C.ice:C.sky);
        if(glow>.2 && glow<.9 && t<2) cross(x,y,C.white,5);
      });
    };
  }
});
