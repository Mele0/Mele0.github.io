ResearchPixels.register('timing', {
  alt:'Two ICU records each lose four of eight readings. Losing the latest four leaves a longer gap to the same 24-hour prediction time than scattered loss.',
  create({C,rect,dot,line,circle,box,label,studio,cache,gate,tau}) {
    const x0=22, step=15, end=139, cx=79, cy=31;
    const pulse=[0,0,-1,-1,0,1,1,-1,-5,-11,-4,4,7,2,0,0,-1,-2,-2,-1,0,0,0];
    const background=cache(()=>{
      studio(57,96);
      // A twin-bell alarm clock. The dial is shared by the two copies of the chart.
      box(14,101,135,8,C.ink,4);
      for(const sign of [-1,1]){
        const x=cx+sign*16;
        line(cx+sign*12,43,x,52,C.ink,4);line(cx+sign*12,43,x,51,C.tan,2);
        line(cx+sign*10,19,x,10,C.ink,4);line(cx+sign*10,19,x,10,C.sand,2);
        circle(x+sign*2,7,2,C.gold);
        circle(x,14,9,C.ink);circle(x,14,8,C.orange);circle(x-1,13,6,C.gold);
        rect(x-3,8,4,2,C.light);
        line(x-sign*7,8,x+sign*7,19,C.ink,3);line(x-sign*7,8,x+sign*7,19,C.gold,2);
      }
      rect(cx-1,7,3,6,C.tan);box(cx-5,5,11,4,C.gold,1);rect(cx-3,5,6,1,C.light);
      circle(cx,cy+1,22,C.ink); circle(cx,cy,21,C.rust);circle(cx,cy-1,20,C.orange);
      circle(cx-1,cy-2,19,C.gold);circle(cx-1,cy-1,18,C.light);
      circle(cx,cy,18,C.tan);circle(cx,cy,17,C.ink);circle(cx,cy,16,C.sand);circle(cx,cy+1,15,C.paper);
      for(let j=0;j<12;j++) {
        const a=tau*j/12;
        line(cx+14*Math.sin(a),cy-14*Math.cos(a),cx+(j%3?13:11)*Math.sin(a),cy-(j%3?13:11)*Math.cos(a),C.slate,j%3?1:2);
      }
      // Punched paper edges and a single vertical cut-off at hour 24.
      box(7,53,146,53,C.ink,4);box(9,53,142,50,C.tan,3);box(9,53,142,47,C.sand,3);
      box(9,53,142,45,C.paper,3);
      for(let i=0;i<18;i++) {
        rect(12+i*8,55,4,2,C.bark);rect(12+i*8,94,4,2,C.bark);
      }
      for(let i=0;i<8;i++) rect(x0+step*i,59,1,33,C.sand);
      rect(10,75,140,1,C.sand);
      for(const y of [65,82]) {
        rect(x0,y-1,end-x0,2,C.tan);
        for(let i=0;i<8;i++) circle(x0+step*i,y,2,C.tan);
      }
      rect(end-1,54,2,45,C.rust);
      box(end-11,43,23,11,C.ink,2);label('24H',end,46,C.light,'center');
      for(let j=0;j<4;j++) rect(end-3+j,53+j,7-j*2,1,C.rust);
    });
    return t=>{
      background();
      const a=tau*t/8;
      for(let i=0;i<46;i++){
        const y=30+pulse[i%pulse.length];
        const c=(i+46-((t*23)%46))%46<9?C.ice:C.jade;
        for(const x of [5+i,108+i]) line(x,y,x+1,30+pulse[(i+1)%pulse.length],c,2);
      }
      // The second hand returns to 12 precisely at the loop boundary.
      line(cx-1,cy-1,cx-7,cy-6,C.ink,2);line(cx,cy,cx+6,cy-9,C.ink,2);
      line(cx-3*Math.sin(a),cy+3*Math.cos(a),cx+12*Math.sin(a),cy-12*Math.cos(a),C.red);
      circle(cx,cy,2,C.rust);dot(cx,cy,C.white);
      for(let lane=0;lane<2;lane++){
        const y=65+lane*17, missing=lane?[4,5,6,7]:[1,3,4,6];
        const start=x0+(lane?3:7)*step;
        const f=gate(t,4.7,5.75,7.05,7.45);
        const color=lane?C.rust:C.teal;
        if(f>0) {
          const left=Math.round(end-(end-start)*f);
          rect(left,y+5,end-left,2,color);rect(left,y+3,1,4,color);rect(end-1,y+3,2,4,color);
          for(let x=left+4;x<end-2;x+=4) dot(x,y+2,color);
        }
        for(let i=0;i<8;i++){
          const x=x0+i*step, j=missing.indexOf(i);
          const loss=j<0?0:gate(t,2+j*.48,2.52+j*.48,7.38+j*.06,7.78+j*.06);
          const pop=gate(t,i*.18,.28+i*.18,.4+i*.18,.65+i*.18);
          circle(x,y,3,C.tan);circle(x,y,2,C.paper);
          if(loss<.96) {
            const r=Math.round((3+pop)*(1-loss));
            circle(x,y,r+1,C.ink);circle(x,y,r,C.teal);circle(x,y-1,Math.max(0,r-1),C.jade);
            if(r>1)rect(x-1,y-2,2,2,C.ice);
          }
        }
      }
    };
  }
});
