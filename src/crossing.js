// The first star holds its own harbour. Approach → enter → recover → ring → sail out.
const tags=[-1,1].map(s=>{
 let p=group();
 p.userData.halo=hoop(p,cream,0,0,0,.425,.018,false);
 let leaf=bellLeaf(p,s,true);
 leaf.scale.setScalar(2.07);
 leaf.position.set(0,.356*2.07,0);
 p.userData.leaf=leaf;
 p.userData.shine=shine(p,0,0,.11,0xffb427,1.68);
 p.userData.dest=new T.Quaternion();p.userData.eye=new T.Vector3();
 return p
});
sparks=motes(S,Array.from({length:44},()=>[0,0,0,.57]),0xffc03b,1);
let caught=[-10,-10],aimTag=-1;
const tether=[-1,1].map(side=>{
 let g=pos(group(chime),.243*side,-.665,-.146);
 g.userData.leaf=bellLeaf(g,side,false);
 return g
});
const charm=mesh(boat,star.children[0].geometry,mat(cream),.62,1.57,0);
charm.scale.setScalar(.115);
const returnStar=group();
let starMesh=star.children[0].clone();returnStar.add(starMesh);shine(returnStar,0,0,.21,0xffc142,3.1);
// Two thawing icicles remember the intervals between taps on the glass.
// The flight and water disturbance are pure functions of the bell clock.
const thaw=(()=>{
 const metal=new T.ShaderMaterial({
  vertexShader:`varying vec3 n;void main(){
   n=normalMatrix*normal;
   gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
  }`,fragmentShader:`varying vec3 n;void main(){
   vec3 N=normalize(n);float edge=1.-abs(N.z);
   float point=pow(max(dot(N,normalize(vec3(-.43,.53,.74))),0.),22.);
   vec3 col=mix(vec3(.031,.093,.163),vec3(.83,.494,.139),smoothstep(-.59,.61,-N.y));
   gl_FragColor=vec4(col+edge*vec3(.52,.852,.97)+vec3(2.,1.91,1.67)*point,1.);
  }`});
 const beads=new T.InstancedMesh(new T.SphereGeometry(1,10,7),metal,8);
 beads.frustumCulled=false;beads.visible=false;beads.count=0;S.add(beads);
 const tips=[new V(),new V()],point=new V(),mat=new T.Matrix4();
 function tick(t,active,enter){
  beads.count=0;beads.visible=false;wharf.set(0,-1,0,1);quayAnswer.value=0;
  if(!active||!globe.visible||globe.scale.x<.19)return;
  const ring=ringAt<0?-1:t-ringAt;
  wharf.set(smooth(.19,.84,globe.scale.x),ring,0,1/globe.scale.x);
  quayAnswer.value=ring>0?smooth(0,.13,ring)*(1.-smooth(.19,.69,ring)):0.;
  for(let j=0;j<2;j++){
   const jet=boardwalks[j],data=jet.userData;
   jet.geometry=enter>.46?data.near:data.far;
   jet.updateWorldMatrix(true,false);
   const a=jet.matrixWorld.elements;
   point.set(0,0,.29).applyMatrix4(jet.matrixWorld);
   const inv=1/(a[0]*a[0]+a[2]*a[2]);
   quayMap[j].set(point.x,point.z,a[0]*inv,a[2]*inv);
   tips[j].copy(data.drips[0]).applyMatrix4(jet.matrixWorld)
  }
  if(ring<=0||!(stage==='ring'||stage==='stay'))return;
  for(let j=0;j<pattern.marks.length;j++){
   const age=ring-(.676+pattern.marks[j]);
   if(age<-.631||age>=.84)continue;
   const p=tips[j%2],X=p.x,Z=p.z-walk;
   if(age>=0){beadRings[wharf.z++].set(X,p.z,age,1);continue}
   const sea=.036*sin(Z*1.7+t+X*.8)+.03*cos(X*1.4-t+Z*.55)+.015*sin(4*X+Z*3+1.3*t);
   const u=clamp(1+age/.418);
   let grow=smooth(-.631,-.432,age);
   const size=.045*grow*(1.-.21*u);
   const y=mix(p.y-.016,sea,u*u);
   mat.makeScale(size,size*(1.04+.88*u),size).setPosition(X,y,p.z);
   beads.setMatrixAt(beads.count++,mat)
  }
  if(beads.count){beads.visible=true;beads.instanceMatrix.needsUpdate=true}
 }
 return {beads,tick,tips}
})();
let stage='sea',clockIn=0,found=0,ringAt=-1,dist=23,arrival=0,lanes=[0,-3.3,2.9,-1.9,3.5,1,-3],launch=0;
const harbour=()=>stage!=='sea',mobile=()=>W/H<=1.2,canRing=()=>stage==='pier'&&found===3;
const narrow=()=>Math.min(1,W/H*1.46);
function ui(){
 if(visit.active)return roomUI();
 let intro=phase==='start',end=phase==='end',play=phase==='play',pier=stage==='pier',docked=stage==='stay';
 document.documentElement.lang=en?'en':'zh-CN';document.body.className=intro?'intro':end?'ending':harbour()?'harbour':'';
 const points=routePoints;$('route').dataset.drawn='';
 $('route').toggleAttribute('hidden',!score||score===7||paused);
 $('path').setAttribute('d','M'+points.slice(0,score+1).map(p=>p.join(',')).join(' L'));
 $('nodes').innerHTML=points.slice(0,score+1).map(([a,b],i)=>'<g transform="translate('+a+' '+b+') scale('+(i?.73+.12*sin(i*7):.42)+')"><circle r="6" fill="#ffcc66" opacity=".12"/><path d="M0 -11 Q.95 -.94 8 0 Q.95 .94 0 11 Q-.95 .94 -8 0 Q-.95 -.94 0 -11Z"/><circle r="1.85" fill="white"/></g>').join('');
 $('name').innerHTML=tr('记忆星海','Sea of <br>Memories');
 $('sub').textContent=tr('SEA OF MEMORIES','记 忆 星 海');$('title').hidden=!intro;
 $('lang').textContent=tr('EN','中文');
 $('sound').textContent=loud?'♪ '+tr('开','ON'):'♪ '+tr('关','OFF');$('sound').setAttribute('aria-label',tr('音效','Sound'));$('sound').setAttribute('aria-pressed',loud);
 $('pause').hidden=!play;$('pause').textContent=paused?'▷':'Ⅱ';$('pause').setAttribute('aria-label',paused?tr('继续','Resume'):tr('暂停','Pause'));
 $('counter').textContent=end?tr('风铃港  ·  归航','WINDBELL  /  HOME'):intro?tr('夜航日志','NIGHT LOG'):pier||docked||stage==='ring'?tr('风铃港','BELL PORT'):'✦  '+score+' / 7';
 $('go').hidden=!(intro||end||paused||canRing()||docked);
 $('go').textContent=paused?tr('继续航行','Resume'):end?tr('再航行一次','Sail again'):canRing()?tr('摇响风铃','Ring the bell'):docked?tr('带着铃声出港  →','Leave harbour  →'):tr('启 航  →','Set sail  →');
 $('hint').textContent=end?tr('七颗星都到家了。','All seven stars are home.'):paused?'':intro?tr('轻敲玻璃，听风铃港的回声','Tap the glass and listen for the harbour'):pier?(found===3?tr('轻点铜铃，或按空格','Tap the bell or press Space'):tr('左右掌舵，捞起两片铃舌','Steer to the two golden pendants')+'   '+(found?1:0)+' / 2'):docked?tr('可以先靠岸，也可以出港寻星。','Visit the cottage or go star fishing.'):play&&stage==='sea'?tr('左右拖动  ·  或用 ← → 掌舵','Drag sideways  ·  or steer with ← →'):'';
 let l=$('line');l.textContent=paused?tr('暂停','Paused'):end?tr('「我们以前见过吗？」\n「见过。很多次。」','“Have we met before?”\n“Yes. Many times.”'):pier||docked?'':stage==='enter'?tr('第一颗星  ·  风铃港','I   ·   Windbell Harbour'):msg>=0?words[msg][+en]:'';
 l.style.opacity=1;l.classList.remove('reading');beatUI();
 $('land').hidden=paused||!(docked||end);
 $('land').textContent=end?tr('下船回家','Walk home'):tr('下船走走','Go ashore');
 $('go').classList.toggle('harbourPair',!!docked&&!paused);
 $('route').hidden=paused||!score||score===7;
 $('tools').hidden=true;
 if(end)$('go').textContent=tr('重新启航','Sail again')
}
function pause(){if(phase!=='play'&&!visit.active)return;paused=!paused;skySound.pauseClip(paused);resetCursor();drag=null;keys={};if(ac&&loud)(paused?ac.suspend():ac.resume());ui()}
$('pause').onclick=pause;
$('sound').onclick=()=>{loud=!loud;if(!loud)skySound.silence();if(loud&&!paused){audio();bell(640)}else if(ac)ac.suspend();ui()};
$('lang').onclick=()=>{en=!en;ui()};
function change(next){stage=next;clockIn=0;ui()}
function ringBell(){
 if(!canRing()||paused)return;
 if(loud)audio();skySound.arm();ringAt=time;goal=0;if(!skySound.playClip()){bell(391);bell(783.5)}change('ring')
}
function castOff(){
 if(paused)return pause();
 if(visit.active){headBack();return}
 if(phase==='play'){
 if(waiting()){tapGlass();return}
 if(canRing())ringBell();else if(stage==='stay'){change('leave');bell(640)}
 return
 }
 skySound.reset();lastWet=-1;giftAt=-100;Object.keys(gaze).forEach(k=>gaze[k]=0);clearKnock();resetFish();clearTrail();resetVisit();caught=[-10,-10];aimTag=-1;if(loud)audio();bell(420);phase='play';score=target=launch=found=arrival=0;msg=-1;walk=vel=x=goal=0;hit=-20;ringAt=-1;dist=19;keys={};change('sea')
}
$('go').onclick=castOff;
onkeydown=e=>{
 let k=e.key.toLowerCase();if(k==='enter'&&document.activeElement.tagName==='BUTTON')return;
 if(k.startsWith('arrow')||k===' ')e.preventDefault();
 keys[k]=true;if(e.repeat)return;
 if(phase==='end'&&!visit.active&&k==='r'){callVisitor();return}if(k==='escape'){pause();return}if(visit.active&&!paused){if(k==='f'){greetAgain();return}if(k===' '||k==='enter')interactHere();return}if(waiting()&&!paused){if(k===' '){tapGlass();return}if(k==='enter'&&document.activeElement.tagName!=='BUTTON'){echoGlass();return}}if(phase==='end'&&(k===' '||k==='enter')){goAshore();return}
 if(k===' '||k==='enter'&&document.activeElement.tagName!=='BUTTON')castOff()
};
onkeyup=e=>keys[e.key.toLowerCase()]=false;
onblur=()=>{keys={};if(!paused&&(phase==='play'||visit.active))pause()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(phase==='play'||visit.active)&&!paused)pause()});
let el=R.domElement;
el.onpointerdown=e=>{
 if(!visit.active&&phase==='end'&&e.isPrimary&&e.button===0){callVisitor();return}
 if(visit.active){if(!paused&&e.isPrimary&&e.button===0)walkClick(e);return}

 if(phase!=='play'||paused||!e.isPrimary)return;
 if(stage==='stay'){
 const cabinHit=new T.Raycaster();cabinHit.setFromCamera({x:e.clientX*2/W-1,y:1-e.clientY*2/H},cam);
 const hit=cabinHit.intersectObject(town,true)[0];
 if(hit&&hit.point.y>1.69){goAshore();return}
 }
 if(waiting()){tapGlass(e.clientX,e.clientY,e.pointerType!=='mouse');return}
 if(canRing()){
 let v=bowl.getWorldPosition(new T.Vector3()).project(cam);
 if(Math.hypot(e.clientX-(1+v.x)*W*.5,e.clientY-(1-v.y)*H*.5)<Math.max(54,H*.13)){
   if(pocketGPU&&e.pointerType==='touch'){
    const hit=e.pointerId;
    const finish=up=>{
     if(up.pointerId!==hit)return;
     window.removeEventListener('pointerup',finish,true);window.removeEventListener('pointercancel',finish,true);
     if(up.type==='pointerup'&&Math.hypot(up.clientX-e.clientX,up.clientY-e.clientY)<42)ringBell()
    };
    window.addEventListener('pointerup',finish,true);window.addEventListener('pointercancel',finish,true)
   }else ringBell();
   return
  }
 }
 if(stage==='pier'&&found<3){
 aimTag=tags.findIndex((a,j)=>{
 if(found&(1<<j))return false;
 let q=a.getWorldPosition(new T.Vector3()).project(cam);
 return Math.hypot(e.clientX-(q.x+1)*W/2,e.clientY-(1-q.y)*H/2)<Math.max(46,H*.08)
 });
 if(aimTag>=0)goal=(aimTag*2-1)*2.68
 }
 el.setPointerCapture(e.pointerId);drag=[e.clientX,goal,e.pointerId]
};
el.onpointerleave=()=>{if(!pawPoint.touch)resetCursor()};
el.onpointermove=e=>{if(e.pointerType==='mouse'&&waiting())track(e.clientX,e.clientY);if(drag&&drag[2]===e.pointerId)goal=drag[1]+(e.clientX-drag[0])*14/Math.min(W,H*1.15)};
el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{drag=null};
function sailed(){
 pickupZ=-dist;hit=time;origin=target;bell(520+score*47);msg=score++;until=time+3;dist=28;
 if(score===7){phase='arrive';arrival=0;goal=0;drag=null}else target=lanes[score];
 change('sea')
}
function advance(dt){
 const oldWalk=walk;
 advanceVoyage(dt);
 trailStep(dt,walk-oldWalk)
}
function advanceVoyage(dt){
 time+=dt;stepFish(dt);if(!visit.active)watch(dt);let t=time;
 if(visit.active){stepVisit(dt);return}
 if(phase==='start'){walk+=dt*.36;return}
 if(phase!=='play'){
 if(phase==='arrive')approachHome(dt);walk+=dt*5*(1-arrival);x*=exp(-dt*1.35);vel=0;
 
 return
 }
 clockIn+=dt;launch+=dt;
 if(ringAt>=0&&t-ringAt<2.2)skySound.step(t-ringAt);
 let steer=(stage==='sea'&&score>0)||stage==='enter'||stage==='pier'&&found!==3||stage==='stay'||stage==='leave';
 if(steer)goal=clamp(goal+dt*7*((keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0)),-4,4);else goal=0;
 let old=x;x+=(goal-x)*(1-exp(-7*dt));vel=(x-old)/(dt||1);
 if(stage==='sea'){
 let speed=score?5.1+score*.25:3.38*(1-smooth(1.05,2.06,clockIn));walk+=dt*speed;dist-=dt*speed;
 if(score===0){tickAnswer()}
 else if(score>0&&dist<1.48&&dist>-.9&&abs(x-target)<1.22)sailed();
 else if(dist<-1){dist=19;msg=7;until=t+2.3;ui()}
 }else if(stage==='enter'){
 walk+=dt*(1-smooth(0,3.6,clockIn))*2.36;
 if(clockIn>=3.6){change('pier')}
 }else if(stage==='pier'){
 for(let j=0;j<2;j++){
 let side=2*j-1;
 if(!(found&(1<<j))&&abs(x-2.68*side)<.86){
 found|=1<<j;caught[j]=t;if(aimTag===j){goal=0;aimTag=-1}bell(615+155*j);hit=t;origin=2.68*side;
 if(found===3)goal=0;
 ui()
 }
 }
 }else if(stage==='ring'&&clockIn>=2.36)change('stay');
 else if(stage==='leave'){
 walk+=dt*5.1*smooth(0,3.6,clockIn);
 if(clockIn>=3.6)sailed()
 }
}
// Sample the undisturbed long waves at four corners of the waterline.
// Ignore foam peaks: they should wash against the hull, not lift it.
function floatPaper(px,scale,yaw,t){
 const c=cos(yaw),s=sin(yaw);
 function read(x,z){
  const X=px+scale*(c*x+s*z),Z=scale*(c*z-s*x)-walk;
  return .036*sin(Z*1.7+t+X*.8)+.03*cos(X*1.4-t+Z*.55)+.015*sin(4*X+Z*3+1.3*t)
 }
 const a=read(-.661,.76),b=read(.661,.76),d=read(-.46,-.7),e=read(.46,-.7);
 const lift=(a+b+d+e)*.25;
 const pitch=clamp((d+e-a-b)*.286/scale,-.057,.057);
 const roll=clamp(((b-a)/1.322+(e-d)/.92)*.33/scale,-.045,.045);
 pos(boat,px,lift-.083*scale+.005*sin(2.18*t),0);
 boat.rotation.set(pitch+.006*sin(2*t),yaw,roll+.008*cos(t*1.83)-clamp(vel*.008,-.054,.054),'YXZ');
 boat.scale.setScalar(scale);
 takeWater(t,scale,a,b)
}
function draw(){
 paperMaterial.uniforms.seaTime.value=time;
 if(displayLost||R.getContext().isContextLost())return;
 if(visit.active){drawVisit();return}
 let t=time,n=narrow(),game=phase==='play',intro=phase==='start',end=phase==='arrive'||phase==='end',aspect=W/H;
 let house=end||!score,enter=end?smooth(.25,.78,arrival):stage==='enter'?smooth(0,3.6,clockIn):stage==='leave'?1-smooth(0,3.6,clockIn):harbour()?1:0;
 let title=intro?1:1-smooth(0,1.44,launch),ring=ringAt>=0?time-ringAt:0;
 if(end)ring=0;
 let lit=found===3?.31+.69*smooth(0,1.4,ring):found?.18:0;
 let bye=stage==='leave'?smooth(.28,1,clockIn/3.6):0;
 let near=end?smooth(.04,.34,arrival):house?(harbour()?1:smooth(18,6.3,dist)):0;
 if((t>until&&stage!=='enter'||stage==='enter'&&clockIn>1.8)&&phase!=='end'&&!paused)$('line').style.opacity=0;
 let bx=x*n,off=mix(bx,mobile()?0:-1.82,title);
 if(ambient&&loud&&!paused){
 let swell=.5+.5*sin(t*1.41+.6*sin(.65*t)),foam=.5+.5*cos(t*.85);
 ambient.gain.setTargetAtTime(.049+.067*swell+.021*foam+.010*Math.min(abs(vel),6),ac.currentTime,.055);
 seaFilter.frequency.setTargetAtTime(354+223*foam+54*Math.min(abs(vel),6)+890*Math.max(0,1-abs(enter-.71)*6),ac.currentTime,.04)
 }
 floatPaper(off,(1.085-.225*enter)*(1-.067*title),-.53*title-clamp(.018*vel,-.208,.208),t);
 tailTip.rotation.y=.13*sin(t*2);
 
 let z=mix(9.75+(1-n)*1.73,9.7,enter),high=mix(3.54,2.89,enter);
 let fov=mix(W<H?62:52,65,enter);
 pos(cam,bx*mix(.33,.62,enter),high+.027*sin(t*.8),z);
 cam.fov=fov;cam.rotation.set(0,0,0,'YXZ');cam.rotation.x=house?mix(mix(.006,-.033,near)-.034*(1-title)*smooth(.53,1.39,aspect),.075,enter):-.075;
 if(mobile()&&house)cam.rotation.x+=.01*title;
 // The bay has a longer approach than the town square. Keep the same
 // subtended width as the old view. The feet of the pier still meet y=0.
 const passage=house&&!end&&stage!=='leave'?(1-smooth(.0,.79,enter)):0;
 const runout=passage*mix(.69,1,smooth(.68,1.37,aspect));
 cam.rotation.x+=.023*runout;
 cam.updateProjectionMatrix();
 water.uniforms.moored.value=0;skybox.material.uniforms.nightfall.value=end?smooth(0,.85,arrival):0;globe.visible=house;let waterU=water.uniforms;
 if(house){
 let f=2*Math.tan(fov*pi/360),guard=Math.max(1, .806/aspect);
 let far=mobile()?Math.max(25.9,15.65/(f*aspect)):19.95;
 let reach=mix(mobile()?far*.965:18.46,far,clamp((dist-13.74)/5.26));
 if(harbour()||end)reach=mobile()?far*.965:18.46;
 let depth=mix(reach,15.04*guard,enter)+bye*38+(end?38*(1-smooth(0,.36,arrival)):0);
 let xx=title*(mobile()?0:far*f*aspect*.161)+bx*enter*.13;
 let scale=mix(1,2.0,enter)*(1-.992*bye)*(end?smooth(0,.26,arrival):1);
 const distanceGain=1+.461*runout;
 depth*=distanceGain;
 scale*=distanceGain;
 pos(globe,xx*distanceGain,0,z-depth);globe.scale.setScalar(scale);
 town.scale.y=port.scale.y=1+.056*(1-enter);
 inner.scale.setScalar(1+.46*enter);shell.scale.copy(inner.scale);
 inner.position.y=shell.position.y=glassCentre-.476*runout;
 north.position.y=8.497-.426*runout;
 waterU.glassSize.value.set(6.1*scale*shell.scale.x,shell.position.y*scale);
 globe.rotation.y=.082*sin(.27*t)*(1-enter);
 shell.material.uniforms.opacity.value=(1-smooth(.35,.818,enter))*(1-bye);
 shell.visible=shell.material.uniforms.opacity.value>.002;
 // The lights move in parallax with the boat, including on the way
 // through the glass. Repeated draws of a paused pose give the same arcs.
 const approach=1-clamp((dist-13.74)/5.26);
 const sideShift=Math.atan2(off-globe.position.x,Math.max(depth,6.));
 const leftArc=-.978+.229*approach+.116*enter+.97*sideShift+.016*sin(.85*t);
 const rightArc=1.288-.138*approach-.181*enter+.41*sideShift-.011*sin(.82*t);
 starPath.set(sin(leftArc),cos(leftArc),sin(rightArc),cos(rightArc));
 shoal.visible=enter>.38;shoal.scale.y=smooth(.38,.94,enter);tickTown(t,lit,ring);
 waterU.lamp.value.set(globe.position.x,globe.position.z);waterU.dome.value=(1-enter)*(1-bye)
 }else{waterU.dome.value=0;waterU.lamp.value.set(target*n,-dist)}
 tags.forEach((p,j)=>{
 let s=2*j-1,has=found&(1<<j),u=has?smooth(0,.69,t-caught[j]):0;
 p.visible=(stage==='pier'||stage==='ring')&&u<1;
 tether[j].visible=!!has&&u===1;
 // Hinge and twist trail the heavy cup. Each leaf swings behind the silk.
 const age=ring>0?Math.max(0,ring-.047*j):0;
 const lag=age>0?sin(age*8)*exp(-1.28*age):0;
 tether[j].rotation.z=.105*sin(t*2.9+j*1.73)+.033*s-.61*lag+.093*s*sin(age*12.3)*exp(-age);
 tether[j].rotation.y=.14*s+.197*cos(t*2.36+j*.81)+.46*s*lag;
 if(p.visible){
 // Match centre, rotation and size before handing the carving to its hinge.
 const {eye,dest,halo,shine}=p.userData;
 let d=tether[j].localToWorld(eye.set(0,-.356,0));
 pos(p,mix(s*n*2.68,d.x,u),mix(1.03+.126*sin(t*3+j),d.y,u)+1.22*sin(pi*u),mix(.175,d.z,u));
 p.rotation.set(0,.48*sin(t*2+j)+2*pi*u,-.186);
 p.quaternion.slerp(tether[j].getWorldQuaternion(dest),smooth(.814,1,u));
 p.scale.setScalar(mix(1,globe.scale.x/2.07,u));
 halo.scale.setScalar(1.-smooth(.0,.36,u));halo.visible=u<.36;
 shine.material.opacity=.53*(1.-smooth(.07,.86,u))
 }
 });
 thaw.tick(t,house,enter);
 charm.visible=score>0;charm.rotation.y=.4*sin(t*2);
 returnStar.visible=ring>.24&&stage!=='sea';
 if(returnStar.visible){
 let a=smooth(.26,2,ring),b=stage==='leave'?smooth(.15,3.42,clockIn):0;
 let anchor=north.getWorldPosition(new T.Vector3()),h=smooth(.24,1.49,ring);
 let z=mix(anchor.z,-2.7,h);
 let mark=charm.getWorldPosition(new T.Vector3());
 pos(returnStar,mix(mix(anchor.x,.52*sin(pi*2*a),h),mark.x,b),mix(mix(anchor.y,4.76+.83*a+.08*sin(t*3),h),mark.y,b),mix(z,mark.z,b));
 returnStar.scale.setScalar(mix(.665,.115,b));returnStar.rotation.y=.3*sin(t*2)+2*pi*b
 }
 summits.position.y=-18*enter;summits.visible=enter<.995;
 coast.forEach(a=>{a.visible=enter<.94&&(!end||arrival<.79);a.position.y=end?-9*smooth(.05,.88,arrival):0;a.position.z=((a.userData.z+walk+72.3)%80.3)-72.3;a.visible=a.visible&&a.position.z>-57&&a.position.z<1.4;
 // Hold the two nearest banks just outside the cat's path in narrow views.
 // The original world layout is restored as we pass through the glass.
 if(a.userData.openingX!==undefined){
  const home=a.userData.openingX;
  const pinch=house&&!end&&stage!=='leave'?smooth(1.56,1.28,aspect)*(1-smooth(.01,.32,enter)):0;
  const q=mix(1,clamp(.35+.417*aspect,.493,.973),pinch);
  const edge=.866*Math.tan(pi*(W<H?62:52)/360)*aspect*(9.75+(1-n)*1.73+5.97-.7*q);
  a.scale.setScalar(q);
  a.position.x=mix(home,Math.sign(home)*Math.min(abs(home),Math.max(3.35,edge)+4.23*q),pinch)
 }
 // Preserve a little irregularity in the perspective on opposite sides.
 // All the rocks, roots, lanterns and their reflected proxies move together.
 const info=a.userData;
 info.routeZ=a.position.z;
 if(info.openingX===undefined){a.position.x=info.shoreX;a.scale.setScalar(1)}
 if(passage>0&&a.visible){
  const side=Math.sign(info.shoreX), i=info.order, nearBank=i===2;
  const span=passage*mix(.32,1,smooth(.81,1.55,aspect));
  const wide=nearBank?1+(side<0?.407:.335)*span:1+(i===3?.26:.391)*span;
  const ledge=(nearBank?(side<0?.197:.233):i===3?(side<0?.85:1.15):i===4?(side<0?1.97:2.54):.35)*span*smooth(1.32,1.66,aspect);
  const previous=a.scale.x,next=previous*(wide-(nearBank?.103:.121)*span);
  a.position.x=(a.position.x-side*4.23*previous+side*ledge)*wide+side*4.23*next;
  a.position.z=z-(z-a.position.z-.7*previous)*wide-.7*next;
  // The title frames the port to starboard. Carry the far bank out
  // beyond the off-axis shell until the camera centres on the channel.
  if(side>0&&!mobile()&&title>0){
   const framing=.161+.218*Math.max(0,1.65-aspect)+.125*Math.max(0,aspect-1.67);
   a.position.x+=title*framing*(z-a.position.z)
  }
  a.scale.setScalar(next)
 }
 if(a.visible){let b=a.userData;b.bankMesh.geometry=b.routeZ<-24?b.distant:b.nearby;b.cluster.geometry=b.routeZ<-21?b.farGarden:b.closeGarden}});
 bankLights.update();
 for(let [fir,index] of closeTrees){
  let depth=fir.parent.userData.routeZ+fir.position.z;
  fir.geometry=depth>(pocketGPU?-5:qLevel>.8?-19:-11)?closeFirs[index]:woods[index]
 }
 coastalTrees.update();
 starFlight(n,!end&&!house);
 waterU.motion.value.set(boat.scale.x,n,Math.sin(boat.rotation.y),1.-smooth(.08,.96,enter));
 waterU.course.value=x;
 foamAtStern(enter);
 let u=(t-hit)/1.3;sparks.visible=u<1&&stage==='pier';
 if(sparks.visible){
 let attr=sparks.geometry.attributes.position;
 for(let i=0;i<attr.count;i++)attr.setXYZ(i,origin*n+u*3*sin(i*5),.5+u*(i%8+2),u*3*cos(i*5));
 attr.needsUpdate=true;sparks.material.uniforms.alpha.value=1-u;sparks.material.uniforms.pixels.value=full.height*.5
 }
 for(let i=0;i<pts.length;i+=3){pts[i+1]=((13+i*1.21-t*(.27+.2*sin(i)))%16+16)%16;pts[i+2]=((i*1.65+walk+t*.33)%45)-38}
 dust.attributes.position.needsUpdate=true;
 waterU.t.value=t;waterU.travel.value=walk;waterU.vessel.value=off;
 radiance();dressTail(false);
 let crossing=Math.max(0,1-abs(enter-.772)*7);
 render(crossing**2*.68+Math.max(0,1-abs(ring-.32)*3.1)*.114);paintCursor()
}
function step(dt){if(!paused)advance(dt);draw()}
// A graphics reset must not advance the voyage behind a blank canvas.
let displayLost=false,last=performance.now(),slow=0,frames=0,steady=0,recoveryMode=false;
el.addEventListener('webglcontextlost',e=>{
 e.preventDefault();displayLost=true;keys={};drag=null;
 // Release listeners in the original renderer before Three reinitialises it.
 releaseFishTargets();
 for(const target of [full,half,blur,reflection,under,lanternDepth])target.dispose();
 if(!paused&&(phase==='play'||visit.active))pause();
 const label=document.createElement('div');label.id='fallback';
 label.textContent=tr('画面恢复中，航行进度已保留。','Restoring the display. Your voyage is on hold.');
 document.body.appendChild(label)
});
el.addEventListener('webglcontextrestored',()=>{
 displayLost=false;recoveryMode=true;winterShadows();aa=false;qLevel=.74;frame=0;last=performance.now();
 $('fallback')?.remove();size();ui();draw()
});
function adaptView(elapsed){
 if(pocketGPU){
  if(recoveryMode||frames++<22||elapsed>.23)return;
  // Ignore loading spikes. Long windows prevent quality oscillation while turning.
  slow=clamp(slow+(elapsed>.036?1:-.58),0,58);
  steady=clamp(steady+(elapsed<.023?1:-5),0,270);
  if((slow>=42&&qLevel>.85)||(steady>=248&&qLevel<.85)){
   qLevel=slow>=42?.74:1;slow=steady=0;frames=0;size()
  }
  return
 }
 if(frames++>30&&qLevel>.76){
 slow=clamp(slow+(elapsed>.034?1:-.6),0,55);
 if(slow>=40){qLevel=.74;aa=false;steady=slow=0;size()}
 }else if(qLevel<.85&&!recoveryMode){
  steady=clamp(steady+(elapsed<.022?1:-4),0,246);
  if(steady>=240){qLevel=1;aa=true;steady=slow=0;size()}
 }
}
function loop(now){
 let elapsed=(now-last)*.001;last=now;
 if(!displayLost&&!paused&&!document.hidden&&!R.getContext().isContextLost()){
 let dt=clamp(elapsed,0,.12);while(dt>.025){advance(.025);dt-=.025}advance(dt);draw();
 adaptView(elapsed);
 }
 requestAnimationFrame(loop)
}

reflectionModels();
// Warm the three transient materials as well as the offshore water.
function prepareSea(){
 const stage=new T.Scene();
 stage.add(new T.Mesh(sea.geometry,offshore));
 stage.add(new T.Mesh(sea.geometry,sheltered));
 for(const effect of [festival.paths,festival.cloud])stage.add(new T.Mesh(effect.geometry,effect.material));
 R.setRenderTarget(full);
 try{R.compile(stage,cam)}finally{R.setRenderTarget(null)}
}
onresize=()=>{if(displayLost)return;resetCursor();size();draw()};size();ui();draw();prepareSea();

requestAnimationFrame(loop);
