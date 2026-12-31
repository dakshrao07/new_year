const get=id=>document.getElementById(id);
const sounds=(()=>{
  let audio,buffer,enabled=true;
  function activate(){
    if(!enabled)return;
    try {
      const WebAudio=window.AudioContext||window.webkitAudioContext;
      if(!WebAudio)return;
      if(!audio){
        audio=new WebAudio();
        buffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
        const data=buffer.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    } catch {audio=null}
  }
  function noise(type,start,end,duration,volume,attack){
    if(!enabled||!audio||!buffer||document.hidden)return;
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
    source.buffer=buffer;source.connect(filter);filter.connect(gain);gain.connect(audio.destination);
    const t=audio.currentTime;
    filter.type=type;filter.frequency.setValueAtTime(start,t);filter.frequency.exponentialRampToValueAtTime(end,t+duration);
    gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume,t+attack);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    source.start(t);source.stop(t+duration);
  }
  get('audio').onclick=()=>{
    enabled=!enabled;get('audio').setAttribute('aria-pressed',String(enabled));
    get('audio').setAttribute('aria-label','Turn sound effects '+(enabled?'off':'on'));
    if(enabled){activate();sounds.click()} else if(audio)audio.suspend().catch(()=>{});
  };
  return {
    activate,click(){noise('bandpass',2100,600,.105,.16,.003)},
    whoosh(){noise('bandpass',380,4500,.49,.058,.24)},
    pop(){
      noise('lowpass',1700,100,.85,.29,.012);
      noise('highpass',3100,8000,.49,.029,.045);
    }
  };
})();
const full=get('full');
if(!document.fullscreenEnabled)full.hidden=true;
full.onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{full.hidden=true}
};
document.addEventListener('fullscreenchange',()=>{
  full.classList.toggle('active',!!document.fullscreenElement);
  full.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Enter full screen');
});

const sections=[...document.querySelectorAll('main section')];
const rockets=[...document.querySelectorAll('.rocket')];
const wishText=[
  'I am so blessed to have you in my life, Dishaaaaa.',
  'More love and more success to you, Dishaaaaa! I hope you get everything you have been working so hard for.',
  'I hope 2027 brings even more smiles to your face and happiness to your heart.'
];
let showTimer,typing,opened=new Set(),launching=false;
function change(id){
  clearInterval(typing);clearTimeout(showTimer);sky.stop();
  document.body.dataset.screen=id;
  for(const section of sections)section.hidden=section.id!==id;
  window.scrollTo(0,0);
  const panel=get(id);
  panel.tabIndex=-1;panel.style.outline='none';panel.focus({preventScroll:true});
}
function typeGreeting(){
  const glyphs=[...document.querySelectorAll('h1 path')],cursor=document.querySelector('.cursor');
  glyphs.forEach(el=>el.style.opacity=reduced.matches?'1':'0');
  cursor.hidden=true;
  if(reduced.matches)return;
  let n=0;
  typing=setInterval(()=>{
    let el=glyphs[n++];
    el.style.opacity='1';
    const line=el.ownerSVGElement;
    const first=line.closest('.happy');
    const container=first||line.closest('.name');
    if(cursor.parentElement!==container)container.append(cursor);
    cursor.hidden=false;
    cursor.style.left=100*Number(el.dataset.end)/line.viewBox.baseVal.width+(first?1.5:3)+'%';
    if(n===glyphs.length)clearInterval(typing);
  },77);
}
function start(){
  opened.clear();launching=false;
  rockets.forEach((r,i)=>{
    r.className='rocket';r.setAttribute('aria-label','Launch wish '+(i+1));r.setAttribute('aria-pressed','false');
  });
  get('hint').textContent='Tap each rocket to reveal a wish';
  get('message').replaceChildren();
  get('promiseBtn').hidden=true;
  change('hello');typeGreeting();
}
get('begin').onclick=()=>{
  sounds.activate();sounds.click();change('show');sky.start();
  showTimer=setTimeout(()=>change('note'),reduced.matches?1200:7030);
};
get('show').onclick=e=>{
  if(!e.target.closest('button'))sky.tap(e.clientX/innerWidth,e.clientY/innerHeight);
};
get('skip').onclick=()=>{sounds.click();change('note')};
get('next').onclick=()=>{sounds.click();change('wishes')};
function reveal(i){
  opened.add(i);
  rockets[i].className='rocket done';
  rockets[i].setAttribute('aria-label','Read wish '+(i+1)+' again');
  rockets.forEach((r,j)=>r.setAttribute('aria-pressed',String(i===j)));
  const msg=document.createElement('p');msg.textContent=wishText[i];
  get('message').replaceChildren(msg);
  if(opened.size===3){
    get('promiseBtn').hidden=false;
    get('hint').textContent='Tap a heart to read a wish again';
  }else get('hint').textContent=opened.size===1?'Two more rockets to launch':'One more rocket to launch';
  launching=false;
}
rockets.forEach((rocket,i)=>{
  rocket.onclick=()=>{
    if(launching)return;
    sounds.click();
    if(opened.has(i)){reveal(i);return}
    launching=true;
    const pos=rocket.getBoundingClientRect();
    sky.wish((pos.x+pos.width/2)/innerWidth,pos.y/innerHeight,i);
    rocket.classList.add('flying');
    setTimeout(()=>reveal(i),reduced.matches?0:625);
  };
});
get('promiseBtn').onclick=()=>{sounds.click();change('promise')};
get('replay').onclick=()=>{sounds.click();start()};
start();
