ResearchPixels.register('transcriptomics', {
  alt: 'Two blood drops reveal strands of RNA. Gene associations at baseline and recall slide into pairs. Most point the same way, but the highlighted pair falls on opposite sides of zero.',
  still: 6.15,
  create({C, rect, dot, line, circle, box, label, cross, cache, gate, mix, tau}) {
    const {round, floor, sin, sqrt, max} = Math;
    // Signed illustrations, in pixels. Both visits use the same zero and gene order.
    const visits = [
      {x: 40, title: 'BASELINE', dark: C.teal, mid: C.jade, light: C.mint, edge: C.ice,
       values: [16, -12, 8, 18, -15, -9, 12]},
      {x: 120, title: 'RECALL', dark: C.rust, mid: C.orange, light: C.gold, edge: C.light,
       values: [10, -8, 5, 14, 11, -13, 7]},
    ];
    const plotY = 90;
    const background = cache(() => {
      rect(0, 0, 160, 120, C.ink);
      for (let i=0; i<6; i++) {
        const y = i*10;
        rect(0, y, 160, 11, ['#101d35','#112039','#13233e','#162843','#182c47','#1b314f'][i]);
      }
      for (let x=2; x<160; x+=6) for (let y=5; y<57; y+=6) dot(x, y, C.slate);
      for (const [x,y] of [[11,18],[21,47],[56,10],[98,12],[141,45],[149,21]]) {
        cross(x,y,C.fog,1); dot(x,y,C.sky);
      }
      box(2,63,156,55,C.steel,4);
      box(3,64,154,53,C.ink,3);
      for (const y of [70,80,100,110]) {
        for(let x=10; x<153; x+=4) dot(x,y,C.slate);
      }
      cross(8,73,C.fog,1);
      rect(7,107,3,1,C.fog);
    });

    // A tapered droplet and round lower bulb. The left rim picks up the lab light.
    const radii = Array.from({length:43},(_,i) => i<26
      ? round(i*.22*(1-i/26)+16*(i/26)**2*(3-2*i/26))
      : floor(sqrt(max(0,16.3**2-(i-26)**2))));
    function drop(v, k, t) {
      const x=v.x, top=5+round(1.35*sin(t*tau/4+k*2.7));
      const cy=top+26;
      box(x-12,50,25,2,C.night,1);
      for(let i=0; i<radii.length; i++) {
        const r=radii[i], y=top+i;
        rect(x-r-1,y,2*r+3,1,C.ink);
        rect(x-r,y,2*r+1,1,i<28?'#ff8b89':'#af344e');
        if(i>2 && i<15)dot(x-r,y,C.pink);
        if(r>1)rect(x-r+1,y,r*2-1,1,'#a72c50');
        if(r>2)rect(x-r+1,y,r*2-3,1,'#ed435a');
        if(r>3)rect(x-r+1,y,r-2,1,'#ff6166');
        if(r>5 && i<34)rect(x-r+2,y,r-5,1,'#fa4f60');
      }
      circle(x,cy,13,'#bc2d50');
      circle(x,cy+1,12,'#84254a');
      circle(x,cy,11,'#4e193e');
      // One backbone with short bases. The phase repeats exactly every four seconds.
      const rise=gate(t,.1+k*.78,1.22+k*.78,7.1+k*.08,8);
      const stop=round(6+13*rise);
      const bend=j=>round(4.6*sin(j*.415-t*tau/4+k*1.6));
      for(let j=1; j<=stop; j++){
        const a=x+bend(j)-2, b=x+bend(j+1)-2, y=cy+10-j;
        if(j%3===0 && j<19){
          const c=[C.lilac,C.pink,C.sky,C.light][floor(j/3)%4];
          const n=j===3||j===18?4:6;
          rect(a+1,y,n,1,c); dot(a+n,y,C.white);
        }
        line(a,y,b,y-1,v.dark,2); line(a,y,b,y-1,v.light);
      }
      for(const [a,b,n] of [[-13,1,3],[-12,-3,4],[-11,-5,2],[-10,-7,2],[-9,-8,2],[-7,-10,2]]) {
        rect(x+a,cy+b,2,n,C.pink);
      }
      rect(x-12,cy-3,2,4,C.white);rect(x-11,cy-5,2,2,C.white);
      dot(x-8,cy-9,C.white);rect(x+7,cy+11,3,1,C.red);
      const shine=gate(t,.68+k*1.2,.95+k*1.2,.98+k*1.2,1.36+k*1.2);
      if(shine>.2)cross(x-11,cy-3,C.white,round(3*shine));
      label(v.title,x,54,v.light,'center');
    }
    function bar(x,h,v,slim) {
      const n=round(Math.abs(h));
      if(!n)return;
      const y=plotY-(h>0?n:0);
      const left=x-3+slim, width=7-2*slim;
      rect(left,y,width,n,v.dark);
      rect(left,y,width-1,n,v.mid);
      rect(left+1,y,max(1,width-3),n,v.light);
      rect(left,h>0?y:y+n-1,width-1,1,v.edge);
      if(n>4)rect(left+1,h>0?y+1:y+n-3,1,2,v.edge);
    }
    return t=>{
      background();
      drop(visits[0],0,t);drop(visits[1],1,t);
      // The time cue marks the second blood draw.
      for(let j=0; j<3; j++) {
        const x=67+10*j, f=gate(t,.4+j*.27,.72+j*.27,2+j*.24,2.4+j*.24);
        const c=f>.6?C.white:f>.2?C.sky:C.fog;
        line(x,23,x+5,28,c,2);line(x+5,28,x,33,c,2);
      }
      const join=gate(t,3.8,5.32,7.05,8);
      const focus=gate(t,5.28,5.69,6.83,7.15);
      const slim=round(2*sin(join*Math.PI));
      const gap=round(6*(1-join));
      for(const sign of [-1,1]){
        const mid=80+gap*sign;
        rect(sign<0?10:mid,plotY,70-gap,1,C.fog);
      }
      if(focus>.04){
        const x=101, w=round(15-5*focus);
        rect(x-w+1,69,w*2-1,43,'#32233f');
        rect(x-w+1,plotY,w*2-1,1,C.fog);
        for(const a of [-1,1]) for(const b of [-1,1]){
          const u=x+a*w, v=plotY+b*21;
          line(u,v,u-4*a,v,C.pink); line(u,v,u,v-4*b,C.pink);
        }
      }
      for(let k=0;k<2;k++){
        const v=visits[k];
        for(let i=0; i<v.values.length; i++){
          const start=.62+k*1.1+.19*i;
          const level=gate(t,start,start+.66,7.12+.05*(6-i),7.69+.05*(6-i));
          const origin=15+9*i+78*k, paired=17+20*i+8*k;
          const x=round(mix(origin,paired,join));
          if(level<.05)rect(x-2,plotY-1,5,3,C.steel);
          else bar(x,level*v.values[i],v,slim);
        }
      }
    };
  }
});
