// Short noise effects. Bake them on first activation, not during the particle burst.
// This generator has its own seed so enabling audio never changes the route or snow.
const skySound=(()=>{
 const rate=24000,playing=new Set();
 let buffers=null,cursor=0,sequence=[],ctx=null;
 function make(shell,lift){
  const length=lift?.495:[1.62,1.38,1.83][shell];
  const buf=ac.createBuffer(1,Math.ceil(rate*length),rate),a=buf.getChannelData(0);
  let state=68297+shell*8371+(lift?931:0);
  const noise=()=>2*(state=state*16807%2147483647)/2147483647-1;
  let low=0,mid=0,air=0,rumble=0,bass=0,body=0;
  for(let i=0;i<a.length;i++){
   const t=i/rate,u=t/length,w=noise();
   low+=.044*(w-low);mid+=.195*(w-mid);air+=.713*(w-air);
   rumble+=.019*(low-rumble);
   if(lift){
    // Compressed air rising behind the roof. No pitched whistle over the bell.
    const f=u*(1-u),h=f*f*16;
    a[i]=h*(.034*(mid-low)+(.007+.024*u)*(air-mid))+.095*(mid-rumble)*exp(-45*t)*Math.min(1,t*730)
   }else{
    // First the short crack, then the wider air pressure and low, receding reflection.
    const fall=[9.8,12.5,8.1][shell];
    body+=(.133-.065*u)*(mid-body);
    bass+=.079*(low-bass);
    let crack=.31*(air-low)*exp(-t*72);
    let chest=(1.03*(body-rumble)+.475*(mid-low))*exp(-fall*t);
    let tail=(.65*(bass-rumble)+.215*(low-rumble))*exp(-4.9*t);
    a[i]=Math.min(1,t*1200)*(crack+chest+tail)
   }
  }
  if(!lift){
   // Independent embers die away at staggered times. Echoes bounce off two snowy banks.
   const count=[43,59,82][shell];
   for(let j=0;j<count;j++){
    let r=(noise()+1)*.5,off=Math.floor(rate*(.073+(.49*r+.51*r*r)*(length-.22)));
    let brightness=(.058+.034*noise())*(1-.84*r),prev=0;
    for(let i=0;i<410&&off+i<a.length;i++){
     let w=noise();prev+=.65*(w-prev);
     a[off+i]+=prev*brightness*exp(-i/80)*Math.min(1,i/9)
    }
   }
   for(let i=a.length-1;i>0;i--){
    if(i>3220)a[i]+=.198*a[i-3220];
    if(i>6115)a[i]+=.098*a[i-6115]
   }
  }
  if(!lift){
   // A diffuse return from the far hills. A short delay between the
   // reflections keeps the late embers behind the direct pressure wave.
   const bounce=a.slice(0,Math.floor(rate*.46));
   for(let k=0;k<31;k++){
    const u=k/31,lag=Math.round(rate*(.092+u*.804+.025*noise()));
    const gain=(.118+.045*noise())*(1-u)**1.43;
    let lp=0;
    for(let j=0;j<bounce.length;j++){
     lp+=.31*(bounce[j]-lp);a[lag+j]+=gain*lp
    }
   }
  }
  let peak=.0001;for(const v of a)peak=Math.max(peak,abs(v));
  let gain=(lift?.046:[.41,.365,.475][shell])/peak;
  for(let i=0;i<a.length;i++)a[i]*=gain*Math.min(1,(a.length-i-1)/400);
  return buf
 }
 // Mix a short PCM clip from the same pressure waves and bell partials for
 // phones. An explicit tap starts the browser media player directly.
 let clip=null,usingClip=false,playId=0,nativePaused=false;
 function prepareClip(){
  if(clip||!pocketGPU||!buffers||typeof ac?.startRendering==='function')return;
  const samples=new Float32Array(rate*4);
  // Ring the same two resonances as the Web Audio path. Recurrences keep
  // this off the animation loop and avoid thousands of oscillator nodes.
  for(const f of [391,783.5])for(const k of [1,2.03,3.97]){
   const step=2*pi*f*k/rate,r=cos(step),s=sin(step);
   let x=0,y=1,gain=.0001;
   const attack=Math.round(rate*.014),end=Math.round(rate*2/k);
   const up=(1000/k)**(1/attack),down=(k/1000)**(1/(end-attack));
   for(let i=0;i<end;i++){
    samples[i]+=x*gain;const next=x*r+y*s;y=y*r-x*s;x=next;
    gain*=i<attack?up:down
   }
  }
  festival.breaks.forEach((at,i)=>{
   for(const k of [0,1]){
    const a=buffers[i][k].getChannelData(0);
    const start=Math.round(rate*(at+(k?.058:-.508)));
    for(let j=0;j<a.length;j++)samples[start+j]+=a[j]
   }
  });
  const data=new ArrayBuffer(44+samples.length*2),d=new DataView(data);
  const put=(at,s)=>{for(let i=0;i<s.length;i++)d.setUint8(at+i,s.charCodeAt(i))};
  put(0,'RIFF');d.setUint32(4,data.byteLength-8,true);put(8,'WAVEfmt ');
  d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);
  d.setUint32(24,rate,true);d.setUint32(28,rate*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);
  put(36,'data');d.setUint32(40,samples.length*2,true);
  for(let i=0;i<samples.length;i++)d.setInt16(44+2*i,Math.round(clamp(samples[i]*1.54,-.96,.96)*32767),true);
  const player=document.createElement('audio');
  player.preload='auto';player.setAttribute('playsinline','');
  player.src=URL.createObjectURL(new Blob([data],{type:'audio/wav'}));
  clip=player
 }
 function failClip(id){
  if(!usingClip||nativePaused||id!==playId)return;
  const early=ringAt>=0&&time-ringAt<.28;
  stopClip();
  if(early&&loud&&!paused){bell(391);bell(783.5)}
 }
 function playClip(){
  if(!clip||!loud||clip.error||typeof ac?.startRendering==='function')return false;
  const id=++playId;
  try{
   if(clip.currentTime>0)clip.currentTime=0;usingClip=true;
   clip.onerror=()=>failClip(id);
   clip.onended=()=>{if(id===playId)usingClip=false};
   const result=clip.play();
   result?.catch(()=>failClip(id));
   return true
  }catch{stopClip();return false}
 }
 function stopClip(){
  playId++;usingClip=nativePaused=false;if(clip)clip.pause()
 }
 function pauseClip(p){
  if(!usingClip)return;
  nativePaused=p;
  if(p)clip.pause();
  else{
   const id=playId;
   try{clip.play()?.catch(()=>failClip(id))}catch{failClip(id)}
  }
 }


 function prime(){
  if(!ac||ctx===ac)return;
  buffers=Array.from({length:3},(_,i)=>[make(i,true),make(i,false)]);
  ctx=ac;try{prepareClip()}catch{clip=null}
 }
 function silence(){
  stopClip();
  for(const source of playing){try{source.stop()}catch{}}
  playing.clear()
 }
 function reset(){
  silence();sequence=[];cursor=0
 }
 function arm(){
  reset();
  festival.breaks.forEach((at,i)=>{
   sequence.push([at-.508,i,0],[at+.058,i,1])
  });
  sequence.sort((a,b)=>a[0]-b[0])
 }
 function step(age){
  while(cursor<sequence.length&&age>=sequence[cursor][0]){
   const [due,index,kind]=sequence[cursor++];
   if(usingClip||!loud||!buffers||ctx!==ac||age-due>.14)continue;
   const source=ac.createBufferSource();source.buffer=buffers[index][kind];
   source.connect(ac.destination);source.onended=()=>{playing.delete(source);source.disconnect()};
   playing.add(source);source.start(ac.currentTime)
  }
 }
 return {prime,arm,step,reset,silence,playClip,pauseClip}
})();
