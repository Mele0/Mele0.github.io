ResearchPixels.register('epc', {
  alt:'A power station gives way to wind turbines. The energy rating rises on a stepped certificate even though the same brick shop stays lit and unchanged. The grades are illustrative.',
  still:5.8,
  create({C,rect,dot,line,circle,box,label,cross,studio,cache,gate,tau}) {
    // The entire neighbourhood is fixed. Only the distant generators and the certificate change.
    const base=cache(()=>{
      studio(45,64);
      circle(78,14,7,C.light); circle(81,12,6,C.night);
      for(const [x,y] of [[11,10],[51,19],[91,28]]) cross(x,y,C.sky,1);
      for(let x=0;x<160;x++) {
        const y=Math.round(41+3*Math.sin(x*.09));
        rect(x,y,1,52-y,C.pine);
      }
    });
    function plant(x,t){
      for(const dx of [0,20]){
        const h=dx?25:20;
        for(let i=0;i<6;i++) {
          const u=(t/2+i/6)%1;
          circle(x+dx+4+u*19,h-2-u*14,2+u*3,u>.8?C.slate:u>.4?C.steel:C.fog);
        }
        rect(x+dx,h,9,47-h,C.ink);
        rect(x+dx+1,h,7,47-h,C.rust);
        rect(x+dx+1,h,4,47-h,C.orange);
        for(let y=h+2;y<38;y+=8) {
          rect(x+dx+1,y,7,4,C.tan);
          rect(x+dx+1,y,4,4,C.paper);
        }
        rect(x+dx-1,h-1,11,2,C.bark);
      }
      rect(x-7,37,48,13,C.ink); rect(x-6,36,46,2,C.steel);
      for(let i=0;i<9;i++)rect(x-4+i*5,39,3,2,C.gold);
    }
    function turbine(x,y,r,turn) {
      rect(x-1,y,3,50-y,C.fog); rect(x-1,y,2,50-y,C.paper);
      for(let i=0;i<3;i++){
        const a=tau*(turn+i/3),vx=Math.cos(a),vy=Math.sin(a);
        line(x,y,x+vx*r,y+vy*r,C.ice);
        line(x,y,x+vx*r*.58,y+vy*r*.58,C.paper,2);
      }
      circle(x,y,3,C.teal);circle(x,y,2,C.white);dot(x,y,C.steel);
    }
    function sash(x,y,w,h) {
      rect(x-2,y-2,w+4,h+4,C.ink);
      rect(x-2,y-2,w+4,2,C.sand);rect(x-3,y+h+1,w+6,2,C.paper);
      rect(x,y,w,h,C.orange);rect(x+1,y,w-2,h-1,C.gold);
      rect(x+2,y+2,w-4,h-4,C.light);
      rect(x+Math.floor(w/2),y,1,h,C.bark);rect(x,y+5,w,1,C.bark);
      dot(x+1,y+1,C.white);
    }
    function terrace(){
      rect(0,54,160,52,C.bark);
      for(const x of [-14,84]){sash(x,62,15,12);sash(x,84,15,14);}
      rect(8,53,70,53,C.ink); rect(10,55,66,47,C.rust);
      for(let i=0;i<14;i++)for(let j=0;j<7;j++){
        const x=11+9*j+4*(i%2);
        if((i*3+j)%4!==2)rect(x,59+i*3,6,2,(i+j*3)%4?C.bark:C.orange);
      }
      rect(0,44,160,12,C.ink);rect(0,45,160,9,C.slate);
      for(let i=0;i<3;i++) for(let x=3*i-7;x<160;x+=10)rect(x,45+3*i,9,2,C.steel);
      rect(0,54,160,2,C.ink);rect(8,56,70,2,C.sand);
      for(const x of [6,72]){
        rect(x,35,10,14,C.ink); rect(x+1,36,8,11,C.rust);rect(x+1,36,3,11,C.orange);
        rect(x-1,35,12,2,C.sand);rect(x,32,4,3,C.rust);rect(x+6,32,4,3,C.rust);
        rect(x,38,10,1,C.bark);
      }
      rect(8,57,2,45,C.steel);rect(76,57,2,45,C.steel);
      for(const x of [17,37,57])sash(x,62,13,11);
      rect(10,101,66,4,C.sand);
      // A street-level shop with a striped awning and a painted door.
      rect(14,79,36,24,C.tan);rect(19,79,26,24,C.sand);
      for(const x of [17,28,39])sash(x,84,8,14);
      for(let i=0;i<8;i++){
        const x=12+5*i;
        rect(x,77,5,5,i%2?C.paper:C.red);
        box(x,80,5,4,i%2?C.sand:C.rust,1);
        rect(x,80,5,2,i%2?C.white:C.pink);
      }
      rect(54,81,18,23,C.paper);box(54,77,18,12,C.sand,5);
      box(56,79,14,11,C.ink,4);box(58,81,10,7,C.light,3);
      rect(56,85,14,19,C.ink);rect(57,86,12,17,C.teal);
      for(const x of [58,64])for(const y of [87,96]){
        rect(x,y,4,6,C.jade);rect(x,y,3,5,C.pine);
      }
      rect(60,94,6,1,C.gold);rect(67,92,2,2,C.light);
      rect(52,104,22,2,C.paper);
      rect(0,106,160,14,C.night);rect(0,106,160,3,C.steel);rect(0,109,160,2,C.slate);
      for(const x of [0,7,15,22,33,40,47,80,87,94]){
        circle(x,104,5,C.pine);circle(x,102,4,C.teal);circle(x-1,100,2,C.jade);
        dot(x+2,101,C.gold);rect(x-2,102,2,2,C.pink);
      }
      for(let i=0;i<6;i++)rect(i*18+2,113+i%2*4,11,1,C.slate);
    }
    const colours=[C.jade,C.mint,C.ice,C.light,C.gold,C.orange,C.red];
    function certificate(step){
      box(94,8,62,106,C.ink,5); box(95,9,60,101,C.tan,4);box(95,9,60,99,C.paper,4);
      box(98,12,54,93,C.night,3);
      label('EPC',125,16,C.paper,'center',2);
      for(let i=0;i<7;i++){
        const y=30+10*i,w=11+3*i,c=colours[i];
        rect(102,y,w,9,c);
        for(let j=0;j<4;j++)rect(102+w+j,y+1+j,1,7-2*j,c);
        label('ABCDEFG'[i],105,y+2,C.ink);
      }
      const y=Math.round(74-30*step);
      rect(144,44,2,31,C.steel);
      if(step>0)rect(144,y,2,75-y,C.mint);
      circle(145,74,2,C.tan);
      for(let x=134;x>129-9*step;x-=3)dot(x,y,C.paper);
      for(let j=0;j<6;j++)rect(137+j,y-j,1,1+2*j,C.white);
      rect(143,y-5,6,11,C.white);
      rect(144,y-2,2,5,C.steel);
    }
    return t=>{
      base();
      const wind=gate(t,1.8,3.8,6.8,7.99);
      if(wind<1)plant(20-Math.round(86*wind),t);
      if(wind>0){
        const dx=Math.round(95*(1-wind));
        turbine(dx+61,27,11,t/4);
        turbine(dx+29,22,17,t/6);
      }
      terrace();
      certificate(gate(t,3.85,5.55,6.92,7.96));
    };
  }
});
