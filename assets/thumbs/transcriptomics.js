ResearchPixels.register('transcriptomics', {
  alt:'Whole-blood RNA at baseline and recall. Most illustrated group-level gene associations with long COVID history point in the same direction at both visits, with an exception.',
  create({C,rect,dot,line,circle,box,label,studio,cache,gate,tau}) {
    function tube(x,y,cap,shade,tag) {
      // Rounded glass, a meniscus, a paper ID band and ridged vapour seal.
      const body=(r,top,c)=>{
        rect(x-r,top,2*r+1,y+57-top,c);
        circle(x,y+57,r,c);
      };
      body(10,y+6,C.ink);body(9,y+6,C.sky);body(7,y+6,C.steel);
      body(6,y+20,C.rust);body(5,y+22,C.red);
      rect(x-6,y+19,13,2,C.pink);rect(x+3,y+22,3,36,C.rust);
      rect(x-6,y+9,2,47,C.white);rect(x-5,y+56,2,4,C.pink);
      rect(x+7,y+10,1,44,C.white);rect(x-6,y+12,12,1,C.fog);
      for(let j=0;j<4;j++)rect(x+3,y+24+j*7,4,1,C.sand);
      rect(x-9,y+31,19,15,C.sand);rect(x-8,y+30,15,15,C.paper);
      label(tag,x,y+35,C.slate,'center');rect(x-8,y+31,1,13,C.white);
      box(x-12,y-1,25,11,C.ink,2);box(x-11,y,23,9,shade,1);
      rect(x-10,y,21,6,cap);rect(x-9,y,18,1,C.white);
      for(let j=-9;j<=10;j+=3)rect(x+j,y+2,1,4,shade);
    }
    const base=cache(()=>{
      studio(81,98);
      box(5,99,66,8,C.ink,4);
      tube(20,12,C.mint,C.teal,'T0');tube(48,36,C.gold,C.rust,'T1');
      box(6,84,29,5,C.steel,2);
      for(const x of [10,29])rect(x,72,3,13,C.fog);
      box(6,68,29,6,C.fog,1);rect(7,68,27,2,C.sky);
      for(const [y,title] of [[36,'BASELINE'],[80,'RECALL']]) {
        label(title,115,y===36?15:95,C.paper,'center');
        box(78,y-11,74,23,C.ink,3);box(79,y-10,72,21,C.slate,2);
        for(let i=0;i<7;i++)box(81+10*i,y-8,8,17,C.night,1);
      }
    });
    function strand(x,y,stop,v,t,color,shade,howMuch) {
      const n=stop-x;
      const pos=i=>{
        const u=i/n;
        const bend=y<30 ? u**4 : u;
        return Math.round(y+(v-y)*bend+4*Math.sin(t*tau/4-i*.38));
      };
      for(let i=0;i<n*howMuch;i++){
        const a=pos(i),b=pos(i+1);
        if(i%3===1)rect(x+i,a+1,1,4,i%2?C.lilac:C.pink);
        line(x+i,a,x+i+1,b,shade,2);dot(x+i,a,color);
      }
    }
    const directions=[1,-1,1,1,-1,-1,1];
    return t=>{
      base();
      for(const k of [0,1]){
        const y=k?80:36;
        const color=k?C.light:C.ice,shade=k?C.orange:C.jade;
        // A short sequence is visible even in the opening pose.
        strand(k?59:31,k?78:22,78,y,t,color,shade,.24+.76*gate(t,1.56+k*.28,2.52+k*.28,7.36,8));
        const b=gate(t,k*.58,.56+k*.58,1.2+k*.42,1.7+k*.42);
        if(b>.05) {
          const x=k?48:20,top=k?36:12;
          circle(x,top+29-b*6,1,C.pink);
          for(const d of [-1,1]){
            const u=x+d*12;
            rect(u,top+26-10*b,1,7+17*b,C.sky);
            for(const v of [top+26-10*b,top+33+7*b])line(u,v,u-d*4,v,C.ice);
          }dot(x+2,top+30-b*9,C.paper);
        }
        for(let i=0;i<7;i++) {
          const x=81+10*i, match=i!==4;
          const sign=directions[i]*(k&&!match?-1:1);
          const f=gate(t,2.48+i*.22+k*.35,2.83+i*.22+k*.35,7.17+(6-i)*.043,7.51+(6-i)*.043);
          const h=Math.round(17*f);
          if(h>1)box(x,y+8-h,8,h,sign===1?C.mint:C.gold,1);
          if(h>12){
            rect(x+3,y-3,2,7,C.night);
            for(let j=0;j<3;j++)rect(x+3-j,y-sign*(4-j),2+j*2,1,C.night);
          }
          if(!k && gate(t,4.76+i*.15,5.13+i*.15,7,7.26)>.5) {
            if(match){
              line(x+1,57,x+3,59,C.ice,2);line(x+3,59,x+6,55,C.ice,2);
            }else{
              line(x+2,55,x+6,59,C.pink,2);line(x+2,59,x+6,55,C.pink,2);
            }
          }
        }
      }
    };
  }
});
