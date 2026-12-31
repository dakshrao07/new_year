const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sky=(()=>{
  const canvas=document.getElementById('sky'),ctx=canvas.getContext('2d');
  const rand=(a,b)=>a+Math.random()*(b-a);
  const colors=['#ff4e92','#ffafdb','#ffbd53','#957bff','#65e3ff','#ff6a59'];
  // Bake soft light once per colour instead of applying a blur to every spark.
  const lights=colors.map(color=>{
    const c=document.createElement('canvas');c.width=c.height=64;
    const b=c.getContext('2d'),g=b.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#fffce2');g.addColorStop(.09,'#fff9ee');
    g.addColorStop(.2,color);g.addColorStop(.45,color+'64');g.addColorStop(1,color+'00');
    b.fillStyle=g;b.fillRect(0,0,64,64);return c;
  });
  let width,height,pixel,stars=[],warp=[],showStart=0,scheduled=0,nextStreak=0,streak,rockets=[],bursts=[],petals=[];
  const sequence=[
    [0,.50,.31,.68,0],[.48,.18,.48,.31,2],[.73,.82,.40,.32,4],
    [1.05,.32,.19,.33,1],[1.35,.69,.26,.45,3],[1.76,.5,.47,.67,0],
    [2.15,.15,.24,.28,5],[2.3,.87,.29,.29,2],[2.68,.5,.23,.4,2],
    [3.07,.20,.55,.35,3],[3.25,.80,.53,.37,0],[3.72,.24,.17,.3,0],
    [3.87,.76,.16,.28,1],[4.22,.5,.59,.35,0],[4.64,.14,.36,.23,2],
    [4.8,.86,.33,.25,4],[5.05,.5,.38,.87,0]
  ];
  function resize(){
    width=innerWidth;height=innerHeight;
    const dpr=Math.min(devicePixelRatio||1,3,Math.sqrt(8800000/(width*height)));
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    pixel=Math.max(1,Math.min(2.8,width/630));
    stars=Array.from({length:Math.min(360,Math.max(95,width*height/5800))},(_,i)=>({
      x:Math.random(),y:Math.random()*.69,k:rand(0,6.28),v:rand(.6,2.5),size:rand(.55,1.34),cross:i%10===0,color:['#ffd7a4','#c3abff','#ffeaff','#f2a0da'][i%4]
    }));
    warp=Array.from({length:Math.min(460,width*.4)},()=>({angle:rand(0,6.284),offset:Math.random(),v:rand(.6,1.4)}));
    petals=Array.from({length:34},()=>({x:Math.random(),y:Math.random(),v:rand(.045,.105),a:rand(0,6),size:rand(2,4)}));
  }
  addEventListener('resize',resize);resize();
  function starfield(time){
    for(const s of stars){
      let x=Math.floor(s.x*width),y=Math.floor(s.y*height),n=Math.max(1,Math.round(s.size*pixel));
      let phase=(Math.sin(s.v*time+s.k)+1)*.5;
      const behindText=s.y>.15&&Math.abs(s.x-.5)<(width<650 ? .44 : .27);
      ctx.fillStyle=s.color;ctx.globalAlpha=(.15+phase*.8)*(behindText ? .23 : 1);
      ctx.fillRect(x,y,n,n);
      if(!behindText && s.cross && phase>.42){
        let length=phase>.83?3*n:1.5*n;
        ctx.fillRect(x-length,y,2*length+n,n);ctx.fillRect(x,y-length,n,2*length+n);
      }
    }
    if(reduced.matches)return;
    if(time>nextStreak){
      streak={x:rand(.34,.98)*width,y:rand(.01,.19)*height,t:time};
      nextStreak=time+rand(3.6,6.8);
    }
    if(streak){
      let p=(time-streak.t)/.97;
      if(p>1){streak=null;return}
      ctx.fillStyle='#ffe7cd';
      for(let i=0;i<28;i++){
        let d=p*width*.32-i*pixel*2;
        ctx.globalAlpha=Math.sin(p*Math.PI)*(1-i/28)**2;
        ctx.fillRect(streak.x-d,streak.y+d*.48,2*pixel,pixel);
      }
    }
  }
  function speed(t){
    ctx.save();ctx.translate(width/2,height*.39);
    ctx.lineWidth=pixel;ctx.globalAlpha=.7*Math.min(1,(2.4-t)*2);
    for(const s of warp){
      let p=(t*s.v*.84+s.offset)%1;
      let x=Math.cos(s.angle)*width*.72,y=Math.sin(s.angle)*height*.78;
      ctx.strokeStyle=s.offset>.5?'#ffe8c7':'#ddacff';
      ctx.beginPath();ctx.moveTo(x*p*p*.78,y*p*p*.78);ctx.lineTo(x*p*p,y*p*p);ctx.stroke();
    }
    ctx.restore();
  }
  function glow(x,y,size,color,factor){
    ctx.globalAlpha=Math.min(1,Math.max(0,factor));
    ctx.drawImage(lights[color],x-size/2,y-size/2,size,size);
  }
  function launch(x,y,size,color,originX=rand(.24,.76),originY=1.06){
    rockets.push({x,y,size,color,originX,originY,start:performance.now()*.001,duration:rand(.42,.61)});
    sounds.whoosh();
  }
  function explode(x,y,size,color,time){
    const sparks=[];
    const diameter=Math.min(width,height*.81)*size;
    const count=Math.floor(Math.min(235,Math.max(89,diameter*.53)));
    for(let i=0;i<count*2;i++){
      const a=Math.PI*2*i/count;
      // A parametric heart with a bright rim and a drifting inner layer.
      let r=diameter/32*(i<count?rand(.982,1.018):rand(.58,1.04));
      const dx=r*16*Math.sin(a)**3;
      const dy=-r*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2.5);
      sparks.push({dx,dy,vx:rand(-12,12),vy:rand(-10,9),phase:rand(0,6.28),life:rand(1.12,1.79),light:rand(.63,1.3),rim:i<count});
    }
    bursts.push({x,y,sparks,color,time,diameter});
    if(bursts.length>7)bursts.shift();
    sounds.pop();
  }
  function fireworkFrame(time){
    ctx.globalCompositeOperation='lighter';
    rockets=rockets.filter(r=>{
      const t=(time-r.start)/r.duration;
      if(t>=1){explode(r.x*width,r.y*height,r.size,r.color,time);return false}
      for(let j=0;j<29;j++){
        const p=Math.max(0,t-j*.009),q=1-(1-p)**1.6;
        let x=(r.originX+(r.x-r.originX)*q)*width,y=(r.originY+(r.y-r.originY)*q)*height;
        glow(x+rand(-1,1)*j*.12,y,(j===0?16:5)*pixel,r.color,1-j/29);
      }
      return true;
    });
    bursts=bursts.filter(b=>{
      const t=time-b.time;
      if(t>1.8)return false;
      if(t<.23)glow(b.x,b.y,b.diameter*.55,b.color,(1-t/.23)*.78);
      const spread=1-Math.exp(-5.75*t);
      const tail=1-Math.exp(-5.75*Math.max(0,t-.06));
      for(const s of b.sparks){
        if(t>s.life)continue;
        const fall=21*t*t;
        let x=b.x+s.dx*spread+s.vx*t*t,y=b.y+s.dy*spread+s.vy*t*t+fall;
        const fade=Math.min(1,(s.life-t)*1.55)*(.78+.22*Math.sin(t*25+s.phase))*(s.rim?1:.58);
        const size=s.light*(s.rim?10:6)*Math.min(2.5,pixel*1.07);
        if(t<.55){
          ctx.strokeStyle=colors[b.color];ctx.globalAlpha=fade*.65*(1-t/.55);
          ctx.lineWidth=pixel;ctx.beginPath();ctx.moveTo(b.x+s.dx*tail,b.y+s.dy*tail+fall);
          ctx.lineTo(x,y);ctx.stroke();
        }
        glow(x,y,size,b.color,fade);
      }
      return true;
    });
    ctx.globalCompositeOperation='source-over';
  }
  function petalsFrame(t){
    ctx.globalAlpha=.88;
    petals.forEach((p,i)=>{
      const x=p.x*width+Math.sin(t*1.7+p.a)*24,y=((p.y+t*p.v)%1)*height;
      if(x>width*.19&&x<width*.81)return;
      ctx.save();ctx.translate(x,y);ctx.rotate(t+p.a);ctx.scale(p.size*Math.sin(t*2+p.a),p.size);
      ctx.fillStyle=i%3?'#ff89b3':'#fff0d3';ctx.fillRect(-1,-2,2,3);ctx.fillRect(-2,-1,4,2);ctx.restore();
    });
  }
  function frame(ms){
    const t=ms*.001;
    ctx.clearRect(0,0,width,height);
    starfield(reduced.matches?0:t);ctx.globalAlpha=1;
    if(showStart&&!reduced.matches){
      let elapsed=t-showStart;
      if(elapsed<2.4 && elapsed>0)speed(elapsed);
      while(scheduled<sequence.length&&elapsed>=sequence[scheduled][0]){
        const [when,...params]=sequence[scheduled++];
        if(elapsed-when<.35)launch(...params);
      }
    }
    if(!reduced.matches){
      fireworkFrame(t);
      if(document.body.dataset.screen==='promise')petalsFrame(t);
    }
    ctx.globalAlpha=1;requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return {
    start(){showStart=performance.now()*.001;scheduled=0},
    stop(){showStart=0;rockets=[];bursts=[]},
    wish(x,y,i){if(!reduced.matches)launch(x,.19,.41,[0,2,3][i],x,y)},
    tap(x,y){if(!reduced.matches&&rockets.length<4)launch(x,y,.4,Math.floor(rand(0,6)),x,1)}
  };
})();
