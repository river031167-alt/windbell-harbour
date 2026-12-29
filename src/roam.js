// Walking rig. The back, head, four articulated paws and tail each move on their own pivot.
const visit={active:false},pup=group(cabin),spine=group(pup),chin=pos(group(spine),0,.898,-.411),feet=[],lids=[],swish=[],tufts=[];
const kittenWhite='#ffefda',coal='#2a201f',russet='#bf662b';
pelage(spine,0,.538,.061,.344,.321,.536,kittenWhite,'calico');
pelage(chin,0,0,0,.426,.364,.357,kittenWhite,'mask');
for(let s of [-1,1]){
 tufts.push(kittenEar(chin,s,-1,s>0?russet:coal,'#ffd6a3'));

 lids.push(brightEye(chin,s,-1));
 fineWhiskers(chin,s,-1);
 for(let a of [-1,1]){
  let sh=pos(group(spine),s*.176,.502,.077+a*.312),leg=group(sh);
  pelage(leg,0,-.142,0,a===1?.145:.119,.233,.135,a===1?russet:kittenWhite);
  pelage(leg,0,-.31,-.029,.092,.154,.093,kittenWhite);
  pelage(leg,0,-.416,-.068,.111,.085,.142,kittenWhite,'foot');
  for(let k=-1;k<=1;k++)pelage(leg,k*.054,-.432,-.152,.049,.05,.057,kittenWhite,'foot');
  feet.push([sh,leg,a,s])
 }
}
const muzzle=softNose(chin,-1);
let knot=toe(spine,'#a22b1b',.38,.649,-.249,.093,.088,.097);knot.material=winterWool;
// The brass pin is a tiny memory of the harbour's four-point light.
const pin=pos(group(spine),.473,.661,-.244);pin.rotation.y=1.73;
cyl(pin,'#7e4520',0,0,0,.053,.021,.057,20).rotation.x=pi/2;
hoop(pin,'#edb86f',0,0,.016,.052,.006,false);
const enamel=mesh(pin,star.children[0].geometry,mat('!#ffdb83'),0,0,.016);
enamel.scale.setScalar(.061);
const bellFlash=shine(pin,0,0,.036,0xff9911,.316);bellFlash.material.opacity=.32;
let curl=pos(group(spine),0,.56,.43),tipTail=curl;
for(let i=0;i<7;i++){
 let seg=pos(group(tipTail),0,i?.122:0,0);
 pelage(seg,0,.074,0,.076,.115,.079,i>5?kittenWhite:i%4<2?coal:russet);
 swish.push(seg);seg.rotation.x=i===0?1.08:-.27;tipTail=seg
}
const footprint=mesh(cabin,new T.PlaneGeometry(1.48,1.85),new T.MeshBasicMaterial({color:0x100504,map,transparent:true,opacity:.92,depthWrite:false}),0,.057,0);
footprint.rotation.x=-pi/2;
// Derive paw contact from the posed feet, after the greeting has adjusted
// both rigs. Uniform coordinates follow the moving cabin floor.
const sock=new V();
function groundPaws(){
 const spots=woodMat.uniforms.toes.value;
 for(let i=0;i<8;i++){
  let kit=i>=4;
  if(kit&&!guest.visible){spots[i].set(0,0,0);continue}
  const joint=kit?pawsSmall[i-4][0]:feet[i][1];
  sock.set(0,kit?-.337:-.501,kit?.031:-.093);
  joint.localToWorld(sock);
  spots[i].set(sock.x,sock.z,1.-smooth(.69,.93,sock.y))
 }
}
function walkRig(){
 let s=visit,pace=Math.min(1,s.rate+.34*abs(s.bank)),a=s.steps,hop=s.mode==='board'?sin(pi*clamp((s.board-.84)/.74)):sin(pi*clamp((s.age-.34)/.79));
 const land=exp(-abs((s.mode==='board'?s.board-1.58:s.age-1.13))*16);
 const breath=.5+.5*sin(2.54*time+.4*sin(time));
 const idle=1-pace,hello=score===7&&s.inside>.85?smooth(1.65,.42,Math.hypot(s.x-little.x,s.z-little.z)):0;
 pos(pup,s.x,.037+.032*pace*(.5+.5*cos(2*a-.92))-.005*abs(s.load)+.73*hop,s.z);
 pup.rotation.y=s.dir;pup.scale.setScalar(.895);pup.scale.y*=1-.147*land+.017*breath*idle;
 pos(footprint,s.x,.058,s.z);footprint.material.opacity=.94*(1-hop);footprint.visible=s.z<6.98;
 spine.rotation.set(.156*hop+.028*pace*cos(2*a-.87)+.012*s.load,.08*pace*sin(a)+.14*s.bank,.066*pace*sin(a-.8)-.08*s.bank);
 for(let [sh,leg,front,side] of feet){
  // Hind paw lifts just before its forepaw. The stance passes beneath the
  // shoulder at deck speed, while the swing lifts and curls the toes.
  let phi=a+(side<0?pi:0)+(front<0?1.32:0),lift=Math.max(0,cos(phi));
  let drive=.545*sin(phi)*Math.sqrt(pace)*(1+.13*side*s.bank);
  sh.rotation.x=drive+hop*front*.61;
  leg.position.y=.123*lift**1.72*pace-.5*(1-cos(drive));
  leg.rotation.x=lift*pace*(.19-.14*sin(phi))
 }
 let turn=.158*sin(.91*time)+.068*sin(.37*time),glance=s.focus==='glass'?.31:s.focus==='book'?.17:0;
 chin.rotation.y=turn*idle*.8-.06*sin(a-.31)*pace+.93*s.aim;
 chin.rotation.x=.038*cos(time*1.31)+.024*pace*sin(a*2-.34)-.018*s.load+glance-.19*hello-.14*land;
 chin.rotation.z=.051*idle*sin(.98*time)+.138*hello-.049*pace*sin(a-.61)+.11*s.bank;
 chin.position.y=.898+.014*breath-.062*hello;
 curl.rotation.z=.32*sin(time*1.91)+.146*pace-.59*s.bank;curl.rotation.x=.15*sin(time*1.34);
 swish.forEach((joint,i)=>{
  joint.rotation.z=(.043+.015*i)*sin(2.38*time-i*.54)+.057*pace*sin(a-i*.31);
  joint.rotation.x=(i===0?1.04:-.243)+.052*cos(time*2.04-i*.45)+.044*pace
 });
 tufts.forEach((ear,i)=>{ear.rotation.x=s.aim*(i?.22:-.22);ear.rotation.z=(i?-1:1)*(.313+.147*Math.max(0,cos(time*1.77+3*i))**35)});
 for(let lid of lids)lid.scale.y=1-.939*Math.max(Math.max(0,cos(time*1.51+.37*sin(time*1.29)))**127,.27*hello);
}

const shipParts=[sea,boat,finBody,...pearls,drops];
function resetVisit(){
 Object.assign(visit,{active:false,age:0,x:0,z:7.63,dir:0,steps:0,pace:0,rate:0,bank:0,aim:0,load:0,inside:0,door:0,mode:'hop',target:null,focus:'',note:'',until:-1,read:-1,flare:-10,ringTime:-10});
 $('blackout').style.opacity='0'
}
function goAshore(){
 if(paused||visit.active||stage!=='stay'&&phase!=='end')return;
 resetVisit();resetGreeting();visit.active=true;resetLittle();keys={};drag=null;resetCursor();
 cat.visible=false;jetty.add(...shipParts);
 $('land').blur();ui();draw()
}
function backAtSea(){
 resetGreeting();S.add(...shipParts);cat.visible=true;
 visit.active=false;keys={};drag=null;resetCursor();$('blackout').style.opacity='0';
 $('go').classList.remove('resume');ui()
}
function headBack(){
 if(visit.mode!=='free'||paused)return;
 releaseGreeting();visit.note='';visit.focus='';visit.mode='back';visit.backAge=0;visit.target={x:0,z:6.26};ui()
}
$('land').onclick=goAshore;
$('tools').onclick=()=>{if(paused)return;if(visit.z>2.81)toSpot('in');else if(visit.mode==='free')interactHere()};
function roomUI(){
 let s=visit,inside=s.z<2.81;
 document.documentElement.lang=en?'en':'zh-CN';document.body.className='room';
 $('counter').textContent=inside?tr('守灯人的小屋','Keeper’s Cottage'):tr('风铃港  /  栈桥','Windbell Pier');
 $('lang').textContent=tr('EN','中文');$('sound').textContent=loud?'♪ '+tr('开','ON'):'♪ '+tr('关','OFF');$('sound').setAttribute('aria-pressed',loud);
 $('sound').setAttribute('aria-label',tr('音效','Sound'));
 $('pause').hidden=false;$('pause').textContent=paused?'▷':'Ⅱ';$('pause').setAttribute('aria-label',paused?tr('继续','Resume'):tr('暂停','Pause'));
 for(let id of ['land','route','title','scorebeat'])$(id).hidden=true;
 let free=s.mode==='free';
 $('go').className=paused?'resume':'';$('go').hidden=!paused&&!free;
 $('go').textContent=paused?tr('继续','Resume'):tr('回到船上','Back to boat');
 $('tools').hidden=paused||!free;
 $('tools').textContent=!inside?tr('进屋看看','Step inside'):s.x<-1.71?tr('添一把柴','Feed the fire'):s.x>1.7?tr('翻开书页','Read journal'):score===7?tr('读下一颗星','Next memory'):tr('听窗边的铃','Ring the bell');
 $('hint').textContent=paused?'':!free?s.mode==='back'?tr('银鱼还在等你。','The silver fish is waiting.'):tr('轻轻一跃，落在木栈桥上。','From paper to pine.'):inside?tr('点地面走动，试试壁炉、书和窗边的星','Tap to walk. Try the fire, book or stars.'):tr('点门进去  ·  也可以用方向键走动','Tap the door or use arrow keys');
 let msg=paused?tr('暂停','Paused'):s.until>time&&s.note?s.note[+en]:'';
 $('line').textContent=msg;$('line').style.opacity=msg?1:0
}
function say(note,duration=3.9){visit.note=note;visit.until=time+duration;roomUI()}
function toSpot(name,j=-1){
 let s=visit;
 if(s.mode!=='free')return;
 const at={in:[0,.91],fire:[-3.03,-.971],book:[2.77,-.693],glass:[0,-1.49],out:[0,4.68]};
 releaseGreeting();let [x,z]=at[name];s.target={x,z};s.focus=name;s.want=j;s.until=-1;roomUI()
}
function interactHere(){
 if(visit.mode!=='free'||paused)return;
 if(visit.z>=2.81)toSpot('in');else toSpot(visit.x<-1.71?'fire':visit.x>1.7?'book':'glass')
}
function discover(){
 let s=visit;
 switch(s.focus){
  case 'fire':s.flare=time;bell(211);say(['木柴轻轻响了一声。围巾快烤干了。','A log cracks. Your scarf is almost dry.']);break;
  case 'book':bell(627);say(score===7?['「我们以前见过吗？」\n「见过。很多次。」','“Have we met before?”\n“Yes. Many times.”']:['守灯人的字迹很小。\n「最后一颗星，会认得回家的路。」','The keeper wrote in a tiny hand.\n“The last star knows the way home.”']);break;
  case 'glass':
    if(score===7){s.read=s.want>=0?s.want:(s.read+1)%7;s.glint=time;bell(465+41*s.read);say(words[s.read])}
    else{bell(602);s.ringTime=time;s.echo=0;say(['屋里还空着六个星位。','Six places still wait by the window.'])}break;
  case 'in':say(['风停在了门外。','The wind stays outside.'],2.1)
 }
 s.focus='';s.target=null
}
function onScreen(v){v=v.clone().project(cam);return [(v.x+1)*W*.5,(1-v.y)*H*.5]}
// Keep the head clear of the rope lamps, even when the cat turns sideways.
// Floor taps and keyboard travel share the same centreline limits.
const pierSpan=2.102,frontStep=4.05;
function walkClick(e){
 let s=visit;if(s.mode!=='free')return;
 const r=new T.Raycaster();r.setFromCamera({x:e.clientX*2/W-1,y:1-e.clientY*2/H},cam);
 let point=new V(),inside=s.z<2.81;
 if(!inside){
  if(r.ray.intersectPlane(new T.Plane(new V(0,0,1),-3.2),point)&&abs(point.x)<1.29&&point.y>.38&&point.y<4.7){toSpot('in');return}
 }else{
  let best=-1,dist=Infinity;
  for(let i=0;i<gems.length;i++){
   let [x,y]=onScreen(gems[i].getWorldPosition(new V())),d=Math.hypot(e.clientX-x,e.clientY-y);
   if(d<dist){best=i;dist=d}
  }
  if(dist<Math.max(21,H*.038)){toSpot('glass',best);return}
  if(score===7&&s.inside>.73){
   const [cx,cy]=onScreen(guestHead.getWorldPosition(new V()));
   if(Math.hypot(e.clientX-cx,e.clientY-cy)<Math.max(24,H*.064)){greetAgain();return}
  }
  for(let [name,x,y,z,w,h] of [['fire',-3.29,1.41,-1.95,1.43,1.76],['book',3.31,1.63,-1.59,1.35,1.68],['glass',0,2.57,-2.89,1.6,1.69]]){
   if(r.ray.intersectPlane(new T.Plane(new V(0,0,1),-z),point)&&abs(point.x-x)<w&&abs(point.y-y)<h){toSpot(name);return}
  }
 }
 if(!r.ray.intersectPlane(new T.Plane(new V(0,1,0),-.674),point)){releaseGreeting();return}
 if(!inside&&point.z>6.99){headBack();return}
 if(!inside&&point.z<3.22&&abs(point.x)<1.38){toSpot('in');return}
 releaseGreeting();s.focus='';s.target={x:clamp(point.x,inside?-4.06:-pierSpan,inside?4.06:pierSpan),z:clamp(point.z,inside?(abs(point.x)>1.63?-1:-1.59):frontStep,inside?2.43:6.3)}
}
function stepVisit(dt){
 let s=visit,old=s.z,side=s.x;s.age+=dt;
 if(s.mode==='back'||s.mode==='board')s.backAge+=dt;
 if(s.mode==='hop'){
  s.z=mix(7.63,5.326,smooth(.34,1.13,s.age));s.x=0;
  if(s.age>=1.25){s.mode='free';roomUI()}
 }else if(s.mode==='board'){
  s.board+=dt;s.z=mix(6.26,7.63,smooth(.84,1.58,s.board));
  if(s.board>1.65){backAtSea();return}
 }else{
  let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
  let dz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
  if((dx||dz)&&s.mode==='free'){s.target=null;s.focus=''}
  if(s.target){
   let dest=s.target;
   if((dest.z-2.89)*(s.z-2.89)<0&&abs(s.x)>.34)dest={x:0,z:s.z};
   dx=dest.x-s.x;dz=dest.z-s.z;
  }
  let d=Math.hypot(dx,dz),speed=s.mode==='back'?4.32:s.focus?2.94:2.62,v=s.target?Math.min(dt*speed,d):dt*speed;
  // Face the destination before committing weight to a tight turn.
  const desired=d>.00001?Math.atan2(-dx,-dz):s.dir;
  const delta=Math.atan2(sin(desired-s.dir),cos(desired-s.dir));
  s.aim=mix(s.aim,clamp(delta,-.76,.76),1-exp(-22*dt));
  const envelope=s.target?smooth(.03,.63,d):1;
  const speedTarget=d>.00001?(.16+.84*Math.sqrt(envelope))*(1-.972*smooth(.25,1.63,abs(delta))):0;
  const oldRate=s.rate;s.rate=mix(oldRate,speedTarget,1-exp(-dt*(speedTarget<oldRate?15:8.8)));
  s.bank=mix(s.bank,clamp(delta,-1.2,1.2),1-exp(-dt*6));
  s.load=mix(s.load,(s.rate-oldRate)/Math.max(dt,.0001),1-exp(-dt*9));
  // Preserve short keyboard nudges and let the auto-return round the doorway.
  const control=s.mode==='back'?.62:s.target?0:.84;
  v*=mix(s.rate,1,control);
  if(d>.00001){
   let nx=s.x+v*dx/d,nz=clamp(s.z+v*dz/d,-1.67,6.36);
   const doorway=z=>z>2.54&&z<frontStep;
   if(doorway(nz)&&!doorway(s.z)&&abs(nx)>.51)nz=s.z>=frontStep?frontStep:s.z;
   let width=doorway(nz)?.51:nz>2.92?pierSpan:4.17;
   s.x=clamp(nx,-width,width);s.z=nz;
   if(s.z<-1.026&&abs(s.x)>1.63)s.z=-1.026;
   const pivot=(6.5+control*5)*dt;
   s.dir+=clamp(delta*(1-exp(-dt*(7.8+control*4))),-pivot,pivot)
  }
  if(d>.00001&&s.x===side&&s.z===old){s.rate=0;s.load=0}
  if(s.target&&Math.hypot(s.target.x-s.x,s.target.z-s.z)<.035){
   if(s.mode==='back'){s.mode='board';s.rate=s.bank=s.aim=s.load=0;s.board=0;s.dir=pi;s.target=null}
   else discover()
  }
 }
 let dist=Math.hypot(s.z-old,s.x-side);
 // Keep the scarf and reunion timing tied to actual foot travel.
 s.steps+=dist*4.18+dt*3.65*abs(s.bank);
 s.pace=mix(s.pace,dist>.00012&&s.mode==='free'?1:s.mode==='back'?1:0,1-exp(-12*dt));
 s.inside=mix(s.inside,smooth(3.58,2.11,s.z),1-exp(-dt*6));
 stepLittle(dt);stepGreeting(dt);s.door=mix(s.door,abs(s.z-2.94)<1.6&&abs(s.x)<1.4?1:0,1-exp(-dt*7));
 if(s.ringTime>=0&&s.echo<pattern.marks.length&&time-s.ringTime>=.79+pattern.marks[s.echo]){bell(501);s.echo++}
 if((old-2.81)*(s.z-2.81)<=0||Math.floor(side/1.71)!==Math.floor(s.x/1.71)||s.until>0&&time>=s.until){if(time>=s.until)s.until=-1;roomUI()}
}

function drawVisit(){
 const s=visit,e=s.inside,t=time,wide=W/H,back=s.mode==='back'||s.mode==='board';
 const m=clamp((1.3-wide)*1.32),push=smooth(.29,1.7,s.age);
 // Short focal pull as the front wall clears the view.
 let z=mix(17.67+.88*m-1.31*push,8.54+.46*m,e),y=mix(8.75-2.77*push-.71*m,4.43,e);
 let key=clamp(s.x*(.11+(.67+.224*(1-e))*m),-2.65,2.65);
 let crane=(1.-m)*(1.-e)*(1.82-.97*push);
 pos(cam,key+crane,y,z);cam.fov=43.3+14.7*m;cam.rotation.order='YXZ';cam.lookAt(key,mix(2.99+.328*(1-push)-.35*m,1.79,e),mix(3.48,-.36,e));cam.updateProjectionMatrix();
 $('blackout').style.opacity=Math.max(1-smooth(0,.35,s.age),s.mode==='board'?smooth(1.33,1.65,s.board):back?exp(-abs(s.z-4.57)*8):0);
 if(back&&s.z>4.57){
  pos(cam,1.28*(1-m),2.98,1.62);cam.fov=53+8*m;cam.lookAt(-.66+.66*m,1.089,7.412);cam.updateProjectionMatrix()
 }
 shellWood.visible=e<.34&&!(back&&s.z>4.57);door.rotation.y=-1.47*s.door;
 // The exterior wall occludes the furniture until the door starts turning.
 room.visible=!shellWood.visible||s.door>.005||e>.01;
 for(const [fir,trunk] of porchFirs)fir.visible=trunk.visible=e<.926;
 if(shellWood.visible)chimneyBreath(t);
 doorGlow.material.opacity=.64+.29*cos(t*2.3);
 let fire=.79+1.29*exp(-1.96*(time-s.flare));
 woodMat.uniforms.t.value=t;woodMat.uniforms.fire.value=fire;woodMat.uniforms.interior.value=e;woodMat.uniforms.walker.value.set(s.x,0,s.z);
 fireLight.material.opacity=(.9+.1*sin(t*8))*fire;
 flameSheet.material.uniforms.t.value=t;flameSheet.material.uniforms.hot.value=fire;
 for(let i=0;i<44;i++){let u=(t*.359+i*.741)%1;sparksLog.geometry.attributes.position.setXYZ(i,-3.29+.36*sin(i*9)+.117*sin(t*2+i),.484+1.32*u,-1.931+u*.11)}
 sparksLog.geometry.attributes.position.needsUpdate=true;sparksLog.material.uniforms.pixels.value=full.height*.5;
 const at=houseSnow.geometry.attributes.position;
 for(let j=0;j<at.count;j++){
  let i=3*j,x=flurry[i]+.31*sin(t+i),z=flurry[i+2];
  at.setXYZ(j,x,abs(x)<5.1&&z>-3.7&&z<3.24||e>.3&&z>-3.61?-2:((flurry[i+1]+t*(.35+.14*sin(i)))%8+8)%8,z)
 }
 at.needsUpdate=true;houseSnow.material.uniforms.pixels.value=full.height*.51;
 gems.forEach((g,i)=>{
  let sel=s.read===i?exp(-1.18*(time-s.glint)):0;
  g.position.y=2.18+.37*sin(i*2.25)+.044*cos(time*1.8+i);
  g.children[0].material=i<Math.max(1,score)?mat(white):mat('#796445');g.children[0].scale.setScalar(.165*(1+.096*sin(time*2+i)+sel));
  g.children[1].material.opacity=i<Math.max(1,score)?.78+sel:0
 });
 pos(boat,0,-.031+.035*cos(t*1.46),7.64);boat.rotation.set(.013*cos(t),-pi*.5,.021*cos(t*.91),'XYZ');boat.scale.setScalar(.81);
 walkRig();drawLittle();directGreeting();dressTail(true);groundPaws();swim(t);
 woodMat.uniforms.friend.value.set(guest.position.x,guest.visible&&little.hop>.87?1:0,guest.position.z);
 woodMat.uniforms.glowPoint.value.copy(lamplight.value);
 settleEyes();
 const u=water.uniforms;u.moored.value=1;u.t.value=t;u.vessel.value=0;u.travel.value=walk;u.lamp.value.set(0,5.1);u.dome.value=0;
 if(ambient&&loud&&!paused){ambient.gain.setTargetAtTime(.05-.035*e,ac.currentTime,.12);seaFilter.frequency.setTargetAtTime(329-128*e,ac.currentTime,.08)}
 render(0,jetty)
}
resetVisit();
