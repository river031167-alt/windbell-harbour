// Windbell Harbour • timestamps stay in this voyage. No saved data or mic.

const pattern={marks:[],first:0,limit:8,last:-20,answer:-1,echoIndex:0,entry:-1,homeIndex:0,homeAge:0,flash:-20,history:[],replyAt:-20};

const waiting=()=>phase==='play'&&score===0&&stage==='sea';
function clearKnock(){
 Object.assign(pattern,{marks:[],answer:-1,last:-20,entry:-1,first:0,echoIndex:0,homeAge:0,homeIndex:0,history:[],flash:-20,replyAt:-20});
 resetCursor();knocks.forEach(k=>k.w=-20);$('scorebeat').replaceChildren()
}
// The paw is a small independent 3D scene. Ray hits use the very same camera and shell as the picture.
const knocks=Array.from({length:8},()=>new T.Vector4(0,0,0,-20));
water.uniforms.echoKnocks={value:knocks};
water.uniforms.tide={value:new T.Vector2(20,0)};
shell.material.uniforms.knocks={value:knocks};
shell.material.uniforms.touch={value:0};
const pickGlass=new T.Raycaster();
const cursorWorld=new T.Scene(),cursorCam=new T.OrthographicCamera(-1,1,1,-1,.1,50);
cursorCam.position.z=15;
cursorWorld.add(new T.HemisphereLight(0xfff2e3,0x8d7597,1.76));
cursorWorld.add(pos(new T.DirectionalLight(0xffdfb6,2.23),-3,6,5));
const paw=group(cursorWorld),pawPoint={x:-1,y:-1,touch:false},pawShape=new T.SphereGeometry(1,24,16);
function toe(parent,c,x,y,z,w,h,d){
 let part=mesh(parent,pawShape,new T.MeshStandardMaterial({color:c,roughness:.7}),x,y,z);
 part.scale.set(w,h,d);return part
}
const furWhite=0xffeacc,pink=0xff9088;
toe(paw,furWhite,0,-.73,0,.69,.65,.37);
toe(paw,furWhite,0,-1.17,-.08,.454,.55,.36);
for(let i of [-1.5,-.5,.5,1.5]){
 let x=i*.389,y=-.16-.189*x*x*2.9;
 toe(paw,furWhite,x,y,.07,.228,.325,.24).rotation.z=-.24*i;
 toe(paw,pink,x,y,.295,.13,.174,.064).rotation.z=-.24*i
}
for(let i of [-1,0,1])toe(paw,pink,.171*i,-.608-.166*abs(i),.356,.185,.19,.072);
toe(paw,pink,0,-.77,.372,.27,.17,.072);
toe(paw,0xaf2421,0,-1.35,.006,.54,.155,.39);
toe(paw,0xd38939,0,-1.39,.382,.111,.115,.071);
let cursorScale=18;
function pickPoint(px,py){
 if(px<0||py<0||px>W||py>H)return;
 cam.updateMatrixWorld();shell.updateWorldMatrix(true,false);
 pickGlass.setFromCamera({x:px*2/W-1,y:1-py*2/H},cam);
 let v=pickGlass.intersectObject(shell,false)[0];
 if(!v||v.point.y<.016)return;
 return shell.worldToLocal(v.point.clone()).normalize()
}
function track(px,py,isTouch=false){
 Object.assign(pawPoint,{x:px,y:py,touch:isTouch});
 const over=waiting()&&!paused&&pattern.answer<0&&!!pickPoint(px,py);
 el.style.cursor=over?'none':'';
 paw.visible=over
}
function resetCursor(){track(-1,-1)}
function tapGlass(px,py,isTouch=false){
 if(!waiting()||paused||pattern.answer>=0||pattern.marks.length>=pattern.limit)return;
 let key=!Number.isFinite(px);
 if(key){px=W*.5;py=H*.46}
 let point=pickPoint(px,py);
 if(!point)return;
 track(px,py,key||isTouch);let a=pattern.marks;
 if(time-pattern.last<.086)return;
 if(!a.length)pattern.first=time;
 knocks[a.length].set(point.x,point.y,point.z,time);
 pattern.last=time;
 let e=document.createElement('i');if(a.length)e.style.marginLeft=Math.min(33,(time-pattern.first-a.at(-1))*25)+'px';
 $('scorebeat').append(e);a.push(time-pattern.first);
 if(loud)audio();bell(910);ui()
}
// Absolute offsets on one pausable clock prevent cumulative drift, even after a long rest.
function echoGlass(){
 const p=pattern;
 if(!p.marks.length||p.answer>=0)return;
 resetCursor();p.answer=time+.19;p.entry=p.answer+p.marks.at(-1)+.87;ui()
}
function pulse(where,due,offset,observed){
 let p=pattern;
 if(where==='harbour'){
  p.replyAt=due;bell(546);
 }else{
  p.flash=time-(observed-offset);bell(432)
 }
 p.history.push({where,at:observed,offset})
}
function tickAnswer(){
 let p=pattern;
 // One tap is a complete call. A second tap opens up the spaces in a longer phrase.
 const count=p.marks.length;
 const rest=count===p.limit?.32:count===1?1.05:1.45;
 if(p.answer<0&&count&&time-p.last>rest)echoGlass();
 if(p.answer<0)return;
 while(p.echoIndex<p.marks.length&&time>=p.answer+p.marks[p.echoIndex]){
  pulse('harbour',p.answer+p.marks[p.echoIndex],p.marks[p.echoIndex],time-p.answer);p.echoIndex++
 }
 if(time>=p.entry){
  $('scorebeat').hidden=true;
  change('enter');bell(330)
 }
}
function approachHome(dt){
 const p=pattern,begin=4.68;
 p.homeAge+=dt;
 arrival=clamp(Math.min(p.homeAge,begin)/6+Math.max(0,p.homeAge-begin-p.marks.at(-1)) /6);
 if(p.homeAge>=begin){
  const age=p.homeAge-begin;
  while(p.homeIndex<p.marks.length&&age>=.45+p.marks[p.homeIndex]){
   let mark=p.marks[p.homeIndex++];
   pulse('home',0,mark,age-.45)
  }
 }
 if(arrival>.9999&&phase!=='end'){arrival=1;phase='end';giftAt=time;ui()}
}
function beatUI(){
 let p=pattern,n=p.marks.length,show=waiting()&&!paused;
 $('scorebeat').hidden=!show||!n;
 if(!show)return;
 $('hint').textContent=p.answer>=0?tr('听，港里有回声。','Listen. The harbour answers.'):n>1?tr('暗号飘过去了……','Your rhythm drifts across the water…'):n?tr('听，海的那一边……','Listen across the water…'):tr('轻敲一下玻璃  ·  或按空格','Tap the glass once  ·  or press Space');
 $('counter').textContent=tr('第一颗星   /   风铃港','I   /   Windbell Harbour')
}
function flicker(age){
 return age<0?0:Math.pow(Math.max(0,1-age/.235),1.6)*.68+.32*exp(-7*age)
}
function radiance(){
 answerFlowers();
 let p=pattern,b=flicker(time-p.replyAt);
 water.uniforms.tide.value.set(time-p.replyAt,1-smooth(1.85,2,Math.min(time-p.last,time-p.replyAt)));
 if(waiting()){
  [...$('scorebeat').children].forEach((e,i)=>e.classList.toggle('lit',p.echoIndex===i+1&&b>.07));
  answer.material.opacity=.25+b;
  chime.rotation.z+=.23*b;
 }
 let last=p.marks.length?p.marks.at(-1):0;
 if(phase==='arrive'||phase==='end'){
  let age=p.homeAge-4.68,wake=smooth(.71,1.18,age-last);
  let intensity=.016+.09*(1-wake)*smooth(.1,.51,arrival)+.74*wake;
  if(age>-.9&&age<last+.71)intensity=.022;
  let flash=flicker(time-p.flash);
  let level=intensity+flash*1.9;
  for(let tag of dark)mat(tag).color.copy(litMat.color).multiplyScalar(level);
  lanterns.material.uniforms.alpha.value=.34+level*.61;
  answer.material.opacity=.29+flash*1.25;
  goldGlow.material.opacity=.73+flash;
  if(age>-.45&&age<last+.71)$('line').style.opacity=0;
 }
 let age=time-p.last,a=flicker(age);
 shell.material.uniforms.touch.value=a+.53*b;
 if(pawPoint.touch&&age>.64)resetCursor();
 if(!pawPoint.touch&&pawPoint.x>=0)track(pawPoint.x,pawPoint.y);
 if(paw.visible){
  let k=cursorScale*(1-.22*exp(-age*9)+.07*exp(-age*3)*sin(age*18));
  paw.scale.setScalar(k);paw.rotation.z=.33+.11*a;
  pos(paw,pawPoint.x-W*.5,H*.5-pawPoint.y,0)
 }
 liftPaw(a);
 if(waiting()){
  for(let tag of dark)mat(tag).color.lerp(litMat.color,clamp(a*1.3+b));
  lanterns.material.uniforms.alpha.value=.65+1.33*a+1.62*b
 }else if(phase==='play'||phase==='start')lanterns.material.uniforms.alpha.value=.75;
 updateInk();swim(time);northLight(time,b);
}
function paintCursor(){
 if(!paw.visible||!waiting())return;
 let saved=R.autoClear;R.autoClear=false;
 R.clearDepth();R.render(cursorWorld,cursorCam);R.autoClear=saved
}
