// Concept sketch only. A toy response function illustrates a possible interaction
// of model scale and source ratio. No empirical score or optimal recipe is encoded.
ResearchPixels.register('bioct', {
  alt:'Illustration of how a candidate training mix might shift with model size. The curve shows hypothetical task gain after fine-tuning, at a fixed total token count.',
  still:6.25,
  create({C,rect,dot,line,circle,box,label,cross,cache,clamp,ease,mix}) {
    // u is biomedical token share. z represents log parameter count on a unit interval.
    const best = z=>.215+.52*(1-(1-z)**1.68);
    const gain = (u,z)=> 4+3*z + (20+11*z)*Math.exp(-(((u-best(z))/.36)**2));
    const point = (u,z,h=gain(u,z)) => [13+97*u+21*z,87-39*z-h];
    const ramp=['#232952','#283665','#2f4979','#305c8c','#28749b','#20879c','#209e9b','#39b49d','#56ceb0'];
    const shade=['#795fa8','#7376bf','#718fe0','#6ba9e8','#5bc8dd','#57d8d0','#72e9ce','#8ceecf','#a8f4d8'];
    const map=(v,a)=>a[Math.min(a.length-1,Math.floor(clamp(v)*a.length))];
    function curve(z,colour,sz=1,limit=1){
      let last=point(0,z);
      for(let i=1;i<=Math.ceil(97*limit);i++){
        const end=point(Math.min(i/97,limit),z);
        line(...last,...end,colour,sz);
        last=end;
      }
    }
    function diamond(x,y,r,c) {
      for(let i=-r;i<=r;i++)rect(x-r+Math.abs(i),y+i,2*(r-Math.abs(i))+1,1,c);
    }
    const base=cache(()=>{
      rect(0,0,160,120,C.night);
      for(let i=0;i<64;i++){
        const x=(i*73+9)%160,y=(i*17+10+i*i*7)%86;
        dot(x,y,i%6?C.sea:C.steel);
      }
      for(const [x,y] of [[37,32],[77,10],[143,22]])cross(x,y,C.fog,1);
      // The level plane is the comparison with the same model fine-tuned directly.
      for(let i=0;i<=12;i++)line(...point(i/12,0,0),...point(i/12,1,0),C.slate);
      for(let j=0;j<=8;j++)line(...point(0,j/8,0),...point(1,j/8,0),C.slate);
      for(let i=0;i<3;i++) {
        const [x,y]=point(0,0,14+i*14);
        line(x,y,x+21,y-39,C.sea);rect(x-2,y,3,1,C.fog);
      }
      line(13,87,13,22,C.sky);
      for(let i=0;i<4;i++)rect(13-i,21+i,2*i+1,1,C.sky);
      label('POST-SFT',5,5,C.sky);label('GAIN',5,13,C.paper);
      // Paint the wire mesh back-to-front, with the height mapped to colour.
      for(let j=96;j>=0;j--){
        const z=j/96;
        for(let i=0;i<=97;i++){
          const u=i/97,[x,y]=point(u,z);
          const level=(gain(u,z)-3)/36;
          rect(x,y,2,2,map(level,ramp));
        }
        if(j%12===0){
          for(let i=0;i<97;i++) {
            const u=i/97;
            line(...point(u,z),...point(u+1/97,z),map((gain(u,z)-3)/36,shade));
          }
        }
        for(let i=0;i<=12;i++) {
          const u=i/12;
          line(...point(u,z),...point(u,Math.min(1,z+1/96)),i===0||i===12?C.sky:map(gain(u,z)/39,shade));
        }
      }
      for(let j=0;j<=96;j++){
        const z=j/96;
        const [x,y]=point(1,z);
        line(x,y,x,87-39*z,j%12===0?C.steel:'#222947');
      }
      line(...point(1,0,0),...point(1,1,0),C.fog);
      for(let j=1;j<=8;j++) {
        const z=j/8;
        line(...point(1,z),...point(1,z,0),C.fog);
        line(...point(1,z-1/8),...point(1,z),C.blue);
      }
      // A dark hanging edge separates the front slice from the zero plane.
      for(let i=0;i<=97;i++){
        const u=i/97,[x,y]=point(u,0);
        rect(x,y,1,Math.round(point(u,0,0)[1])-Math.round(y),C.sea);
      }
      for(let i=0;i<=12;i++){
        const u=i/12;
        line(...point(u,0),...point(u,0,0),C.steel);
      }
      line(...point(0,0,0),...point(1,0,0),C.fog);
      curve(0,C.sky);
      // Model size runs along the right-hand depth axis.
      line(118,87,139,48,C.fog);
      line(135,49,139,48,C.sky);line(139,48,140,52,C.sky);
      for(let i=0;i<=8;i++){
        const x=118+21*i/8,y=87-39*i/8;
        rect(x,y,i%4?2:4,1,C.sky);
      }
      label('MODEL',157,69,C.paper,'right');label('SIZE',155,77,C.sky,'right');
      label('S',126,85,C.sky);label('L',146,46,C.sky);
      // The strip always has 24 slots. Adding a token block replaces one from the other source.
      box(6,96,148,19,C.ink,3);
      box(7,96,146,16,C.steel,2);
      box(8,97,144,14,C.night,1);
      label('BIO',9,114,C.mint);
      label('FIXED TOKENS',80,114,C.sky,'center');
      label('WEB',151,114,C.gold,'right');
    });
    function allocation(u) {
      const n=Math.round(u*24);
      for(let i=0;i<24;i++){
        const x=9+i*6,b=i<n;
        rect(x,99,4,10,b?C.teal:C.rust);
        rect(x,99,4,8,b?C.mint:C.gold);
        rect(x,99,4,1,b?C.ice:C.light);
        if(!b)rect(x+1,104,2,1,C.orange);
      }
      const x=8+6*n;
      for(let i=0;i<4;i++)rect(x-3+i,92+i,7-2*i,1,C.white);
      rect(x,98,1,12,C.white);
    }
    function ridge(z,c,sz) {
      for(let i=0;i<96*z;i++){
        const a=i/96,b=Math.min((i+1)/96,z);
        line(...point(best(a),a),...point(best(b),b),c,sz);
      }
    }
    return t=>{
      base();
      const z=ease(t,1.68,6.18)*(1-ease(t,6.91,7.92));
      const u=mix(.50,best(z),ease(t,.18,1.55)*(1-ease(t,7.37,7.92)));
      const [x,y]=point(u,z);
      // Reveal one constant-scale slice and trace the locus of maxima.
      if(t>=1.55){
        ridge(z,C.ink,3);ridge(z,C.gold,2);
      }
      const sx=118+21*z,sy=87-39*z;
      line(118,87,sx,sy,C.gold,2);
      const end=point(1,z);
      line(...end,sx,sy,C.gold);
      diamond(sx,sy,4,C.ink);diamond(sx,sy,3,C.gold);
      dot(sx,sy,C.white);
      curve(z,C.ink,3);curve(z,C.white,2);
      const xBar=8+Math.round(24*u)*6;
      for(let j=y+6;j<92;j+=4){
        const xpos=mix(x,xBar,(j-y)/(92-y));
        rect(xpos,j,1,2,C.light);
      }
      diamond(x,y,6,C.night);diamond(x,y,5,C.orange);diamond(x,y-1,4,C.gold);
      diamond(x,y-1,2,C.white);
      allocation(u);
    };
  }
});
