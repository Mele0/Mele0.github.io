ResearchPixels.register('acds', {
  alt:'A tumbling CubeSat slows its spin. Its pointing axis settles on a target on Earth and holds steady.',
  still:5.8,
  create({C,rect,dot,line,cross,cache,ease,tau}) {
    const {sin,cos,sqrt,round,abs} = Math;
    const orbit=cache(()=>{
      rect(0,0,160,120,C.ink);
      let seed=251;
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      // A thin atmosphere and foreshortened weather systems on the near limb.
      for(let x=0;x<160;x++){
        const dx=x-72, rim=round(227-sqrt(145*145-dx*dx));
        rect(x,rim-19,1,16,C.night);
        rect(x,rim-7,1,7,C.sea);
        rect(x,rim-3,1,3,C.steel);
        rect(x,rim-1,1,2,C.sky);
        rect(x,rim,1,1,C.ice);
        for(let y=rim+1;y<120;y++){
          const d=y-rim, v=sqrt(d)*7, u=x+.34*v;
          const land=sin(u*.082+sin(v*.44))+.6*cos(v*.27)+.6*sin(.24*u+.17*v)+rand()*.45;
          const wave=v+4*sin(u*.07)+2*sin(u*.21+v*.31)+2*cos(u*.16-v*.34);
          const cloud=cos(wave*.58)+.7*sin(u*.12+v*.23)+rand()*.72;
          const shade=(d+.15*x+rand()*5);
          let c=land>1.34?(land>1.92?C.jade:C.teal):shade<19?C.blue:shade<31?'#356ea7':shade<47?'#254f86':'#193961';
          if(cloud>1.4) c=cloud>1.85?(shade<32?C.paper:C.sky):(shade<32?C.sky:C.blue);
          if(d<3)c=d===1?C.sky:C.blue;
          dot(x,y,c);
        }
      }
      for(let i=0;i<94;i++)dot(rand()*160,rand()*74,i%9===1?C.sky:i%4?C.slate:C.fog);
      for(const [x,y] of [[15,18],[132,13],[37,62],[147,71]])cross(x,y,C.blue,1);
    });
    // The local texel coordinates belong to each face, so even the rivets rotate with it.
    function panel(u,v,w,h,light){
      if(u===0||v===0)return C.sky;
      if(u===w-1||v===h-1)return C.fog;
      if(u%8===0||v%7===0)return C.blue;
      if(u%8===1||v%7===1)return C.night;
      if((u+v*2+round(light*15))%38<3)return '#4975ae';
      return light>.55?'#2f5797':light>-.05?'#24467c':'#23375d';
    }
    function hull(u,v,w,h,light,face){
      const a=Math.min(u,w-u-1), b=Math.min(v,h-v-1);
      const gold=light>.55?C.light:light>.08?C.gold:C.tan;
      if(a<3||b<3){
        if(a===1&&b===1)return C.bark;
        return u===0||v===0?C.paper:a===2||b===2?C.orange:gold;
      }
      if(a===3||b===3)return C.ink;
      if(face===2){
        const x=u-w/2,y=v-h/2, d=x*x+y*y;
        if(d<62){
          if(d>47)return C.ink;
          if(d>31)return x+y<0?C.blue:C.steel;
          if((x+2)**2+(y+2)**2<4)return C.ice;
          return d>14?C.pine:C.ink;
        }
        if(b<7&&a<7)return C.steel;
        if(v===h-6&&u>8&&u<13)return C.mint;
        return (u*5+v*7)%19<4?gold:C.tan;
      }
      if(b<6)return C.steel;
      if(a<6)return gold;
      if(face===1)return a<8||b<8?C.tan:C.ink;
      return v%5<2?C.fog:C.sea;
    }
    return t=>{
      orbit();
      // A periodic angular-speed envelope restarts acceleration across the loop boundary.
      const s=(t+1.1)%8, f=Math.min(1,s/6);
      const turn=tau*(f-sin(tau*f)/tau);
      const roll=-.29+2*turn, pitch=.39+.56*sin(turn), yaw=.37+.83*sin(2*turn);
      const A=cos(roll),B=sin(roll),D=cos(pitch),E=sin(pitch),F=cos(yaw),G=sin(yaw);
      const basis=[[A*F-B*E*G,B*F+A*E*G,-D*G],[-B*D,A*D,E],[A*G+B*E*F,B*G-A*E*F,D*F]];
      const locked=ease(s,4.7,5.75)*(1-ease(s,6.65,7.8));
      const cx=80,cy=56-11*locked;
      const target=[95,95];
      const aim=locked>.85?C.mint:C.gold;
      // The target stays on the terrain, the dotted boresight follows the body.
      for(const i of [-1,1])for(const j of [-1,1]){
        const x=target[0]+i*6,y=target[1]+j*6;
        for(const [offset,c] of [[-1,C.ink],[1,C.ink],[0,aim]]){
          line(x,y+offset,x-i*3,y+offset,c);
          line(x,y+offset,x,y-j*3+offset,c);
        }
      }
      if(locked>.85){cross(...target,C.ink,3); cross(...target,C.mint);}
      if(s>4.5&&s<7.7)for(let k=25;k<52;k+=4)
        dot(cx+basis[1][0]*k,cy+basis[1][1]*k,aim);
      // Orthographic box renderer. Cull back faces and sample visible faces by inverse projection.
      function cuboid(x0,half,paint){
        for(let i=0;i<3;i++){
          const normal=basis[i],side=Math.sign(normal[2]);
          if(abs(normal[2])<.001)continue;
          const j=i===0?2:0,k=i===1?2:1, u=basis[j],v=basis[k];
          const w=2*half[j],h=2*half[k];
          const ox=cx+(basis[0][0]*x0+normal[0]*half[i]*side);
          const oy=cy+(basis[0][1]*x0+normal[1]*half[i]*side);
          const rx=(abs(u[0])*half[j]+abs(v[0])*half[k]);
          const ry=(abs(u[1])*half[j]+abs(v[1])*half[k]);
          const inv=1/(u[0]*v[1]-v[0]*u[1]);
          const light=side*(.66*normal[2]-.45*normal[0]-.6*normal[1]);
          for(let y=Math.ceil(oy-ry);y<=oy+ry;y++)for(let x=Math.ceil(ox-rx);x<=ox+rx;x++){
            const a=Math.floor(((x-ox)*v[1]-(y-oy)*v[0])*inv+half[j]);
            const b=Math.floor(((y-oy)*u[0]-(x-ox)*u[1])*inv+half[k]);
            if(a>=0&&a<w&&b>=0&&b<h)dot(x,y,paint(a,b,w,h,light,i));
          }
        }
      }
      function wing(sign){
        cuboid(sign*17,[4,2,2],(a,b,w,h,l)=>l>.3?C.gold:C.tan);
        cuboid(sign*37,[17,11,1],(a,b,w,h,l,i)=>i===2?panel(a,b,w,h,l):C.steel);
      }
      const near=basis[0][2]>0?1:-1;
      wing(-near); cuboid(0,[14,16,11],hull); wing(near);
      if(s>6.56&&s<7.24){
        const v=basis.map((q,i)=>q.map(a=>a*[-14,-16,11][i]));
        cross(cx+v[0][0]+v[1][0]+v[2][0],cy+v[0][1]+v[1][1]+v[2][1],C.white,round(3*sin((s-6.56)*Math.PI/.68)));
      }
    };
  }
});
