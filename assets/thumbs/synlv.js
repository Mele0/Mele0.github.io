ResearchPixels.register('synlv', {
  alt:'An incomplete synthetic chart feeds two skill meters. In the severe deletion example the generator-based oracle retains more predictive skill than the fitted survival model.',
  create({C,rect,dot,line,circle,box,label,cross,studio,shell,screen,cache,gate,mix}) {
    const base=cache(()=>{
      studio(47,98);
      // Metal clip, paper stack and a perforated chart.
      box(26,9,108,46,C.ink,4);box(27,8,106,44,C.bark,3);box(27,7,106,43,C.tan,3);
      box(30,10,100,38,C.sand,2);box(31,9,98,37,C.paper,2);
      box(65,4,30,9,C.ink,2);box(66,4,28,8,C.steel,2);
      box(74,2,12,6,C.fog,2);rect(78,3,4,2,C.ink);rect(68,6,24,2,C.sky);
      cross(43,23,C.red,5);rect(41,17,5,13,C.red);rect(37,21,13,5,C.red);
      for(let j=0;j<3;j++)rect(36,33+j*3,14-j*2,2,C.tan);
      for(let i=0;i<8;i++) for(let j=0;j<4;j++) box(55+i*9,15+j*7,7,5,C.sand,1);
      box(13,103,135,10,C.ink,4);
      for(const x of [42,118]){
        const left=Math.min(80,x);
        rect(77,51,6,11,C.ink);rect(left-3,57,44,6,C.ink);rect(x-3,59,6,11,C.ink);
        rect(79,51,2,10,C.fog);rect(left-1,59,40,2,C.fog);rect(x-1,60,2,7,C.fog);
        for(const v of [-19,19]) box(x+v-6,106,13,6,C.steel,2);
        shell(x-32,65,64,44);
        screen(x-27,69,54,26);
        for(let i=0;i<19;i++) {
          const a=-1.24+2.48*i/18;
          const c=i<5?C.orange:i<11?C.gold:C.mint;
          const r=i%3?18:16;
          line(x+Math.sin(a)*r,92-Math.cos(a)*r,x+Math.sin(a)*20,92-Math.cos(a)*20,c,2);
        }
        label(x===42?'ORACLE':'MODEL',x,96,C.slate,'center');
      }
    });
    return t=>{
      base();
      for(let i=0;i<8;i++)for(let j=0;j<4;j++){
        const code=(i*17+j*11+i*j*3)%23;
        const lost=code%5<2 ? gate(t,2+.12*i+.09*j,2.35+.12*i+.09*j,7.28,7.91) : 0;
        const fill=(1-lost)*(.6+.4*gate(t,.15*i,.4+.15*i,7.6,7.95));
        const x=55+i*9,y=15+j*7;
        if(lost>.85) {
          rect(x+1,y+1,5,3,C.bark);rect(x+2,y+2,3,1,C.paper);
        } else {
          const color=[C.teal,C.steel,C.jade,C.fog][code%4];
          const w=Math.round(7*fill);
          box(x+(7-w)/2,y,w,5,color,1);
          if(w>3)rect(x+1,y+1,w-2,1,code%2?C.sky:C.mint);
        }
      }
      for (const x of [42,118]){
        const dir=x<80?-1:1, color=dir<0?C.mint:C.gold;
        for(let i=0;i<3;i++){
          const d=(t-3.5-.29*i)*52;
          if(d<0||d>52) continue;
          const u=80+dir*Math.max(0,Math.min(38,d-8)),v=d<8?52+d:60+Math.max(0,d-46);
          circle(u,v,2,color);dot(u,v,C.white);
        }
        const skill=gate(t,4.43,5.73,7.01,7.7)*(dir<0?.98:.37);
        const a=mix(-1.24,1.24,skill);
        line(x-1,91,x+Math.sin(a)*15,91-Math.cos(a)*15,color,2);
        circle(x,91,3,C.steel);circle(x,91,2,C.sand);dot(x,90,C.white);
      }
    };
  }
});
