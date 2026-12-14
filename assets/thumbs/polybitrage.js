// A market on a narrower event is compared with the market on its parent.
// The two traces are synthetic executable quotes, in cents, over a rolling window.
ResearchPixels.register('polybitrage', {
  alt:'A gold bid for the narrower event crosses above the mint ask for the broader event. The lit blocks show how much order-book depth still has a positive difference.',
  still:4.85,
  create({C,rect,dot,line,circle,box,label,cross,cache,mix,tau}) {
    const {round,floor,sin,max,abs}=Math;
    // Each list wraps once in eight seconds. Interpolation gives continuous scrolling.
    const ask=[58,56,57,59,55,57,54,55,52,54,51,50,51,48,50,49,47,50,47,49,48,52,51,54,55,57,54,55,58,56,60,58];
    const bid=[44,45,43,47,44,43,45,48,46,48,46,49,53,51,53,55,52,57,56,55,58,54,55,51,54,51,48,49,46,48,44,46];
    const levels=[0,1,3,5,8,11,15,19];
    const sample=(ys,t)=>{
      const p=(4*t+32)%32,i=floor(p);
      return mix(ys[i],ys[(i+1)%32],p-i);
    };
    const screenY=price=>round(53-(price-51)*3.25);
    const backdrop=cache(()=>{
      rect(0,0,160,120,C.night);
      box(2,2,156,116,C.steel,5); box(3,3,154,114,C.ink,4);
      rect(8,3,144,1,C.fog);
      rect(5,18,150,1,C.slate);
      for(const [x,txt,c] of [[10,'BROAD',C.mint],[62,'NARROW',C.gold]]){
        box(x,9,6,6,c,1);rect(x+1,10,4,1,C.white);label(txt,x+10,9,c);
      }
      for(let i=0;i<4;i++) rect(133+4*i,13-2*i,3,2+i*2,C.jade);
      rect(7,21,146,69,C.night);
      for(let x=10;x<153;x+=16)rect(x,21,1,69,C.sea);
      for(let y=24;y<90;y+=15)rect(7,y,146,1,C.sea);
      for(let x=9;x<152;x+=4)dot(x,54,C.steel);
      rect(6,92,148,1,C.steel);
      label('DEPTH',36,103,C.sky);
    });
    function coin(x,y,n){
      for(let i=0;i<n;i++){
        const v=y-i*4;
        box(x,v-3,15,6,C.rust,2);rect(x+1,v,13,2,C.orange);
        for(let j=3;j<=11;j+=4)rect(x+j,v,2,2,C.gold);
        box(x,v-4,15,5,C.light,2);box(x+2,v-3,11,3,C.gold,1);
        rect(x+3,v-4,6,1,C.white);
      }
    }
    function price(y,tag,value,col){
      line(104,y,113,y,col);line(113,y,120,tag,col);
      circle(104,y,4,C.ink);circle(104,y,3,col);circle(104,y,1,C.white);
      box(119,tag-9,33,18,C.ink,3);box(120,tag-8,31,16,col,2);
      label(String(value),124,tag-5,C.ink,'left',2);
      // A tiny cent sign.
      rect(141,tag-2,1,4,C.ink);
      for(const d of [-3,2])rect(142,tag+d,4,1,C.ink);
      rect(143,tag-5,1,10,C.ink);
    }
    return t=>{
      backdrop();
      const broad=round(sample(ask,t)),narrow=round(sample(bid,t));
      const spread=narrow-broad;
      const a=screenY(broad),b=screenY(narrow);
      // Trace a moving five-second history. Gold shading marks crossed quotes only.
      let pa,pb;
      for(let x=9;x<=104;x++){
        const u=t-(104-x)/19;
        const ya=screenY(sample(ask,u)),yb=screenY(sample(bid,u));
        if(ya>yb)rect(x,yb,1,ya-yb,x%3===0?C.bark:'#49364c');
        if(x>9){
          line(x-1,pa,x,ya,C.mint,2);
          line(x-1,pb,x,yb,C.gold,2);
        }
        pa=ya;pb=yb;
      }
      for(let y=22;y<90;y+=4)dot(104,y,C.fog);
      if(spread>2){
        rect(110,b+2,1,a-b-3,C.paper);
        rect(108,b+2,5,1,C.paper);rect(108,a-2,5,1,C.paper);
      }
      const separate=max(0,10-floor(abs(a-b)/2));
      const shift=(a>b?1:-1)*separate;
      price(a,a+shift,broad,C.mint);
      price(b,b-shift,narrow,C.gold);
      const n=levels.filter(cost=>spread>cost).length;
      // Successive blocks are equal lots at progressively worse combined quotes.
      for(let i=0;i<8;i++){
        const x=61+11*i,ok=i<n;
        box(x,99,9,13,ok?C.teal:C.slate,1);
        rect(x+1,100,7,9,ok?C.mint:C.steel);
        rect(x+1,100,7,1,ok?C.ice:C.fog);
        if(!ok)rect(x+3,104,3,1,C.ink);
      }
      coin(9,110,3);coin(17,112,2);
      const glint=round(2+2*sin(t*tau/2));
      if(glint>2)cross(12,98,C.white,glint-2);
    };
  }
});
