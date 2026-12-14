ResearchPixels.register('compression', {
  alt:'Two five-minute ICU traces compress to hourly minima and maxima. An hourly risk screen selects one entire stay for a second pass in five-minute detail.',
  create({C,rect,dot,line,circle,box,label,studio,shell,screen,cache,gate,mix,tau}) {
    // Eight hours on screen, with exactly twelve samples in each hour.
    const stays=[0,1].map(lane=>Array.from({length:96},(_,i)=>{
      const peak=lane? 10*Math.exp(-(((i-61)/7)**2)) : 0;
      return Math.round(2.4*Math.sin(i*.33+lane)+1.2*Math.sin(i*1.65)-4.5*Math.cos(tau*i/12)+peak);
    }));
    const ranges=stays.map(ys=>Array.from({length:8},(_,i)=>{
      const block=ys.slice(i*12,i*12+12);return [Math.min(...block),Math.max(...block)];
    }));
    const base=cache(()=>{
      studio(62,95);
      box(17,101,128,10,C.ink,4);
      for(const x of [32,127]) box(x-8,98,16,10,C.steel,2);
      box(51,7,58,14,C.bark,4);box(52,6,56,14,C.sand,4);box(57,11,46,10,C.ink,2);
      shell(10,16,140,88);screen(15,21,107,72);
      for(let i=0;i<=8;i++) rect(20+12*i,25,1,64,C.sea);
      for(let i=0;i<8;i++) for(let j=0;j<16;j++) dot(21+j*6,28+i*8,C.steel);
      rect(18,55,100,1,C.steel);
      for(const y of [40,73]){
        box(124,y-13,21,11,C.slate,2);
        circle(134,y+7,7,C.tan);circle(134,y+6,7,C.ink);circle(134,y+6,5,C.fog);
        circle(134,y+5,4,C.sky);
      }
      for(let i=0;i<11;i++)rect(21+i*4,95,2,3,C.tan);
      for(let i=0;i<4;i++)box(83+i*9,95,7,3,C.bark,1);
      rect(130,94,9,3,C.teal);rect(131,94,6,2,C.jade);
    });
    return t=>{
      base();
      const selected=gate(t,4.46,4.86,7,7.38);
      for(let lane=0;lane<2;lane++){
        const y=40+lane*33, color=lane?C.gold:C.mint;
        const fine=lane?gate(t,4.95,5.89,7.77,7.99):0;
        const coarse=gate(t,2,3.8,7.07,7.74)*(1-fine);
        const a=-.85+1.7*coarse;
        line(134,y+6,134+4*Math.sin(a),y+6-4*Math.cos(a),C.ink,1);
        label(coarse>.55?'1H':'5M',134,y-10,coarse>.55?C.paper:color,'center');
        if(lane && selected>.2) {
          rect(118,62,1,22,C.orange);
          for(let j=0;j<4;j++) rect(118-j,72-j,1,2*j+1,C.light);
        }
        const points=stays[lane];
        if(coarse<.98) {
          let prevX=20,prevY=y+points[0];
          for(let i=0;i<96;i++){
            const mid=12*Math.floor(i/12)+5;
            const x=20+mix(i,mid,coarse),v=y+points[i];
            if(i%12===0 && coarse>.06) {prevX=x;prevY=v;}
            const sweep=t<2 && i<=t*48 && i>t*48-6;
            line(prevX,prevY,x,v,sweep?C.white:color);
            if(i%12===0 || i%12===6) rect(x-1,v-1,3,3,color);
            prevX=x;prevY=v;
          }
        }
        if(coarse>.45) ranges[lane].forEach(([lo,hi],i)=>{
          const x=25+i*12,w=Math.round(3*coarse);
          rect(x-1,y+lo,3,hi-lo+1,lane?C.orange:C.jade);
          rect(x,y+lo,1,hi-lo+1,color);
          for(const j of [lo,hi])rect(x-w,y+j,2*w+1,2,color);
        });
      }
    };
  }
});
