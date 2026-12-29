// Analytic world-space flight paths. At any simulation time the head and its
// trail agree, even on pause, resize, a retried lane or a very short frame.
function starLight(parent,cool=false){
 const m=new T.ShaderMaterial({depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 uniforms:{t:{value:0},bright:{value:1},ice:{value:cool?1:0}},
 vertexShader:`varying vec2 q;
 void main(){q=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
 p.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec2 q;uniform float t,bright,ice;
 void main(){
 vec2 p=abs(q);float r=length(q);
 float flare=.94+.05*sin(t*4.14)+.065*cos(t*7.42);
 float shaft=exp(-p.x*109./flare-p.y*5.35)+exp(-p.y*98./flare-p.x*7.52);
 float inner=pow(sqrt(p.x*1.35)+sqrt(p.y*.93),2.);
 float star=1.-smoothstep(.225*flare,.296*flare,inner);
 float glint=exp(-abs(p.x-p.y)*114.-r*16.);
 vec3 cold=mix(vec3(1.,.426,.065),vec3(.18,.78,1.),ice);
 vec3 c=cold*(.44*exp(-r*4.8)+2.17*exp(-r*14.)+1.54*shaft+.24*glint);
 c+=vec3(1.,.9,.6)*(star+2.6*exp(-r*29.)+.48*shaft);
 gl_FragColor=vec4(c,bright*(1.-smoothstep(.69,1.,r)));
 }`});
 let s=mesh(parent,new T.PlaneGeometry(1,1),m,0,0,0);
 s.renderOrder=7;s.frustumCulled=false;return s
}
function shineAt(s,p,diameter,brightness=1){
 s.position.copy(p);s.visible=brightness>.0001;s.scale.setScalar(diameter);
 s.material.uniforms.t.value=time+p.x*.24;s.material.uniforms.bright.value=brightness
}
function plume(parent){
 const n=40,g=new T.PlaneGeometry(1,1,1,n);
 const m=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{power:{value:1}},vertexShader:`varying vec2 q;
 void main(){q=vec2(uv.x*2.-1.,uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 q;uniform float power;
 void main(){
 float d=abs(q.x),a=pow(q.y,1.57);
 float core=exp(-d*38.)+.35*exp(-d*11.);
 vec3 color=mix(vec3(.083,.39,1.),vec3(1.,.493,.098),smoothstep(.12,.78,q.y));
 vec3 c=color*(.33*exp(-d*4.)+core)+vec3(1.,.95,.79)*core*core;
 gl_FragColor=vec4(c,a*power*(1.-smoothstep(.7,.99,d)));
 }`});
 let obj=mesh(parent,g,m,0,0,0);obj.frustumCulled=false;obj.renderOrder=6;
 const dots=motes(parent,Array.from({length:26},(_,i)=>[0,0,0,.044+.134*((i*17)%23)/23]),0xffdf9a,1);
 const positions=g.attributes.position,attr=dots.geometry.attributes.position;
 return function drawTrail(fn,age,lifetime,width,power){
  obj.visible=dots.visible=power>.002;
  if(!obj.visible)return;
  m.uniforms.power.value=power;
  for(let i=0;i<=n;i++){
   let a=i/n,t=age-a*lifetime,v=fn(t),w=fn(t+.01).sub(fn(t-.01));
   let side=w.cross(cam.position.clone().sub(v)).normalize().multiplyScalar(width*(.7+.44*a));
   positions.setXYZ(2*i,v.x-side.x,v.y-side.y,v.z-side.z);
   positions.setXYZ(2*i+1,v.x+side.x,v.y+side.y,v.z+side.z)
  }
  for(let j=0;j<attr.count;j++){
   let u=(j*.618+time*.58)%1,v=fn(age-u*lifetime),w=u*width;
   attr.setXYZ(j,v.x+w*sin(j*22),v.y+w*1.22*cos(j*58),v.z+.44*w*sin(j))
  }
  attr.needsUpdate=positions.needsUpdate=true;dots.material.uniforms.pixels.value=full.height*.5;
  dots.material.uniforms.alpha.value=.93*power
 }
}
const falling=starLight(S),caughtLight=starLight(S),rainTrail=plume(S),inkTrail=plume(S);
star.visible=false;
let giftAt=-100,pickupZ=-1.36;
const routePoints=[[12,60],[94,18],[162,50],[239,15],[291,49],[371,17],[440,45],[522,19]];
function traceMap(){
 if(!score||score>=7)return;
 let u=smooth(.04,.91,time-hit);
 if($('route').dataset.drawn===String(score)&&u===1)return;
 const [a,b]=routePoints[score-1],[x,y]=routePoints[score],dx=x-a,dy=y-b;
 let length=Math.hypot(dx,dy),path=$('path'),gem=$('nodes').lastElementChild;
 // SVG dash length covers the remaining distance from the end of this stroke.
 path.style.strokeDasharray=(routePoints.slice(1,score+1).reduce((d,[x,y],i)=>d+Math.hypot(x-routePoints[i][0],y-routePoints[i][1]),0)-(1-u)*length)+' 1000';

 gem.setAttribute('opacity',smooth(.64,.98,u));
 $('quill').setAttribute('transform','translate('+mix(a,x,u)+' '+mix(b,y,u)+') scale('+(1+.59*u)+')');
 const tail=$('sparktrail'),tailU=Math.max(0,u-.395);
 tail.setAttribute('d','M'+mix(a,x,tailU)+' '+mix(b,y,tailU)+' L'+mix(a,x,u)+' '+mix(b,y,u));
 tail.setAttribute('opacity',smooth(1,.74,u));
 $('quill').setAttribute('opacity',Math.min(1,(1-u)*8));
 $('route').dataset.drawn=u===1?String(score):''
}
function starFlight(n,open){
 const dt=time-hit,at=target*n;
 const flight=1.38,age=clockIn-.14,turn=Math.sign(target)||1;
 let width=Math.min(21,14.7*W/H),speed=5.1+score*.25;
 function incoming(t){
  let u=clamp(t/flight),q=1-u;
  let y=mix(1.41+sin(time*2.07+score)*.13,13.95,q)+1.11*sin(u*pi);
  let z=-dist-q*6.6-speed*(age-t);
  return new V(at-turn*width*q*(1+.19*u),y,z)
 }
 const p=incoming(age),lit=open?smooth(0,.13,age):0;
 shineAt(falling,p,3.66+.29*sin(time*2.6)+2*exp(-abs(age-flight)*7),lit);
 rainTrail(incoming,age,.6,.418,lit*(1-smooth(flight,flight+.59,age)));
 beacon.visible=open&&age>flight-.15;pos(beacon,at,0,-dist);
 if(open){
  water.uniforms.lamp.value.set(p.x,p.z);
  rings.forEach((r,i)=>{let k=((age-flight+.16)*.53+i/3)%1;
   r.scale.setScalar(.18+1.57*k);r.material.opacity=.71*(1-k)**2*smooth(flight-.15,flight+.08,age)})
 }
 let collecting=score>0&&dt<1.36;
 if(collecting){
  const to=chart[score-1].children[0].getWorldPosition(new V());
  const from=score===1?charm.getWorldPosition(new V()):new V(origin*n,1.41+.13*sin(hit*2.07+score-1),pickupZ);
  let sign=score%2?1:-1;
  function toPaper(t){
   let u=smooth(0,.91,t),a=sin(pi*u);
   return from.clone().lerp(to,u).add(new V(sign*a*n*(1.43-.34*u),a*(1.25-.56*u),1.14*a*u))
  }
  shineAt(caughtLight,toPaper(dt),mix(2.52,.65,smooth(0,.91,dt))+.88*exp(-13*abs(dt-.91)),1-smooth(.92,1.36,dt));
  inkTrail(toPaper,dt,.31,.116,1-smooth(.87,1.2,dt))
 }else{caughtLight.visible=false;inkTrail(null,0,0,0,0)}
 traceMap();nightVisitor()
}

// Return gift. The seven creases remember their positions. Light travels from
// the actual folds to the ears and cheeks of a constellation above the bell.
const visitor=group(),whiskerPaths=[],littleStars=[],launchers=[];
const catPoints=[[-.87,.246],[-.826,.918],[-.312,.583],[.312,.583],[.826,.918],[.87,.246],[0,-.688]];
const outline=[[[-.87,.246],[-.871,.84],[-.826,.918],[-.312,.583],[0,.609],[.312,.583],[.826,.918],[.871,.84],[.87,.246],[.935,-.13],[.7,-.486],[0,-.688],[-.7,-.486],[-.935,-.13],[-.87,.246]]];
for(let s of [-1,1]){
 outline.push([[s*.187,.007],[s*.322,.072],[s*.465,.02]]);
 outline.push([[0,-.179],[.087*s,-.259],[.184*s,-.211]]);
 for(let j=0;j<2;j++)outline.push([[.61*s,-.157-j*.103],[.93*s,-.127-j*.152],[1.197*s,-.081-j*.216]])
}
for(let pts of outline){
 let curve=new T.CatmullRomCurve3(pts.map(([x,y])=>new V(x,y,0)));
 let line=mesh(visitor,new T.TubeGeometry(curve,pts.length*9,.009,5,false),
 new T.MeshBasicMaterial({color:0xffdf8c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),0,0,0);
 whiskerPaths.push(line)
}
for(let j=0;j<7;j++){littleStars.push(starLight(S,j===2||j===3));launchers.push(plume(S))}
function nightVisitor(){
 const a=time-giftAt,show=phase==='end'&&score===7;
 visitor.visible=show;
 if(!show){
  littleStars.forEach((o,i)=>{o.visible=false;launchers[i](null,0,0,0,0)});
  return
 }
 let mobileView=W/H<=1.2;
 let posX=mobileView?-.008:-.024,posY=mobileView?.295:.183;
 const d=8.45,f=d*2*Math.tan(cam.fov*pi/360);
 visitor.position.set(posX*f,(.5-posY+.003*sin(1.8*time))*f,-d).applyQuaternion(cam.quaternion).add(cam.position);
 visitor.quaternion.copy(cam.quaternion);visitor.rotateZ(.046*sin(time*1.61));
 visitor.scale.setScalar(f*(mobileView?.056:.077));
 whiskerPaths.forEach((o,i)=>{
  const delay=i?2.18+i*.026:1.42,u=smooth(delay,delay+(i?.35:.86),a);
  o.geometry.setDrawRange(0,Math.floor(o.geometry.index.count*u/3)*3);
  o.material.opacity=(.63+.15*cos(time*2.14+i))*(i?.91:1)
 });
 for(let i=0;i<7;i++){
  const from=chart[i].children[0].getWorldPosition(new V()),to=visitor.localToWorld(new V(...catPoints[i],.01));
  const age=a-.165*i-.12;
  function arc(t){
   let u=smooth(0,1.13,t),r=sin(pi*u);
   return from.clone().lerp(to,u).add(new V((i%2?1:-1)*narrow()*r*(.85+.23*i),r*.54,r*2.41))
  }
  const power=smooth(0,.09,age),pop=exp(-abs(age-1.07)*9);
  shineAt(littleStars[i],arc(age),f*(.068+.094*pop+.066*(1-smooth(.3,1.2,age))),power*(.8+.18*cos(i+time*2.61)));
  launchers[i](arc,age,.295,.115,power*(1-smooth(1.01,1.4,age)))
 }
}
function callVisitor(){
 if(phase==='end'&&!visit.active&&score===7&&!paused){giftAt=time;bell(683)}
}

// A small guest on the cushion. It wakes on the final visit, waits for the
// traveller to come closer, then springs down and pads along beside them.
const little={},guest=group(cabin),guestHead=pos(group(guest),0,.683,.203);
const cloudcoat='#f7e7ca',bean='#473137',pawsSmall=[],blinks=[];
pelage(guest,0,.391,-.048,.356,.323,.456,cloudcoat,'milk');
pelage(guestHead,0,0,0,.436,.368,.359,cloudcoat,'kit');
const smallEars=[];
for(let side of [-1,1]){
 smallEars.push(kittenEar(guestHead,side,1,cloudcoat,'#fff6dc'));
 blinks.push(brightEye(guestHead,side,1));

 fineWhiskers(guestHead,side,1);
 for(let end of [-1,1]){
  let root=pos(group(guest),side*.166,.347,end*.247);
  pelage(root,0,-.111,0,.104,.209,.108,cloudcoat);
  pelage(root,0,-.251,.031,.119,.086,.124,cloudcoat,'foot');
  pawsSmall.push([root,end,side])
 }
}
const smallNose=softNose(guestHead,1);
const bib=hoop(guest,'#2a7680',0,.538,.145,.35,.072);
bib.material=winterWool.clone();bib.material.uniforms.rose.value.set('#176e78');
const cottonTail=pos(group(guest),0,.322,-.34);
for(let i=0;i<8;i++){
 const u=i/7;
 pelage(cottonTail,.306*u*u,.61*u,-.231*sin(u*2.04),.068,.102,.079,i>4?'#ffedd9':'#edd6b1')
}
const guestGem=starLight(guestHead),underGuest=footprint.clone();cabin.add(underGuest);underGuest.material=footprint.material.clone();
function resetLittle(){
 Object.assign(little,{age:0,x:0,z:-2.52,dir:0,hop:-1,call:-20,steps:0,speed:0,side:1})
}
resetLittle();
function stepLittle(dt){
 if(score!==7||visit.inside<.51)return;
 let p=little,s=visit;p.age+=dt;
 let near=Math.hypot(p.x-s.x,p.z-s.z);
 if(p.hop<0&&(near<2.59||time-p.call<.85||p.age>3.05)){
  p.hop=0;p.side=s.x>1?-1:1;
 }
 if(p.hop<0)return;
 p.hop+=dt;
 if(p.hop<.88){
  const u=smooth(.21,.88,p.hop);p.x=.595*u*p.side;p.z=-2.52+1.17*u;
  p.dir=.32*p.side*sin(u*pi);return
 }
 if(s.x>3.32)p.side=-1;
 if(s.x<-3.32)p.side=1;
 const dx=clamp(s.x+.787*p.side,-3.43,3.43)-p.x,dz=clamp(s.z+.112,-1.36,2.19)-p.z;
 const d=Math.hypot(dx,dz),step=Math.min(2.92*dt,d*(1-exp(-5.6*dt)));
 if(d>.003){
  p.x+=step*dx/d;p.z+=step*dz/d;p.steps+=step*7.5
 }
 p.speed=mix(p.speed,clamp(d*2.8),1-exp(-dt*12));
 let turn=(d>.26?Math.atan2(dx,dz):Math.atan2(s.x-p.x,s.z-p.z))-p.dir;
 p.dir+=Math.atan2(sin(turn),cos(turn))*(1-exp(-dt*7.4))
}
function drawLittle(){
 let p=little;
 guest.visible=underGuest.visible=score===7&&visit.inside>.14;
 if(!guest.visible)return;
 let u=smooth(.21,.88,p.hop),hop=sin(pi*u),awake=smooth(.04,.71,p.age);
 let snuggle=p.hop>.88?1-smooth(.64,1.16,Math.hypot(visit.x-p.x,visit.z-p.z)):0;
 let y=.04+.766*(1-u),chime=exp(-3.8*(time-p.call));
 pos(guest,p.x,y+.369*hop+.042*p.speed*abs(sin(p.steps)),p.z);
 guest.scale.setScalar(.59);guest.scale.y*=.72+.28*awake+.027*sin(3.45*time);
 guest.rotation.set(.114*hop,p.dir,0);
 guestHead.position.y=.676-.026*snuggle+.053*chime;
 guestHead.rotation.set(.134*(1-awake)-.22*snuggle-.134*chime,clamp((visit.x-p.x)*.36,-.58,.58)*(1-u),.129*cos(time*1.8)-.216*chime);
 for(let eye of blinks)eye.scale.y=.08+.92*awake*(1-.29*snuggle)*(1-.96*Math.max(0,cos(time*1.81))**96);
 cottonTail.rotation.z=.61*sin(time*2.63)-.47*snuggle;cottonTail.rotation.x=.07-.38*u;
 for(let [root] of pawsSmall)root.position.y=.347;
 for(let [root,a,b] of pawsSmall)root.rotation.x=sin(p.steps+a*.76+b*1.58)*.61*p.speed-a*hop*.42;
 pos(underGuest,p.x,y+.014,p.z);underGuest.scale.setScalar(.54);underGuest.material.opacity=.91*(1-hop);
 shineAt(guestGem,new V(0,.209,.336),.485+.56*chime,.96)
}

// Short veils and droplets rising from the moving crest. The immutable
// attributes give the launch sites, local time offsets and exit speeds.
// No per-frame vertex upload. A single indexed draw for both sides.
const spray=(()=>{
 const sites=[],flight=[],ribbon=[],index=[];
 let state=41782;
 function next(){state=state*16807%2147483647;return state/2147483647}
 for(const side of [-1,1]){
  for(let i=0;i<137;i++){
   const sheet=i<19,groups=sheet?6:1;
   const aft=next()**1.48,h=next(),v=next(),phase=next();
   const reach=.078+.286*next(),life=.29+.254*next();
   const width=sheet?.015+.049*next():.0039+.0082*next()**1.91;
   const z=.564+aft*(sheet?.791:1.037);
   const lift=(sheet?.042:.058)+(sheet?.095:.212)*h*h;
   for(let j=0;j<=groups;j++){
    const k=sites.length/3;
    for(let s of [-1,1]){
     sites.push(side,z,phase);
     flight.push(lift,reach,life,v);
     ribbon.push(j/groups,s,width,sheet?1:0)
    }
    if(j)index.push(k-2,k-1,k,k,k-1,k+1)
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(sites,3));
 g.setAttribute('flight',new T.Float32BufferAttribute(flight,4));
 g.setAttribute('ribbon',new T.Float32BufferAttribute(ribbon,4));
 g.setIndex(index);
 const u=water.uniforms;
 const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{motion:u.motion,route:u.route,t:u.t,travel:u.travel,vessel:u.vessel,course:u.course,moored:u.moored,heelContact:u.heelContact,amount:{value:1},wakeGlints:{value:1}},
 vertexShader:wakeProfile+`
 attribute vec4 flight,ribbon;
 uniform float amount;
 varying vec4 strand;
 varying vec3 dye;
 void main(){
  float side=position.x,launch=position.y;
  float age=fract(t/flight.z+position.z);
  float energy=clamp(route[0].y,.0,1.);
  float speed=mix(.46,1.,energy);
  float trail=ribbon.x,lip=ribbon.w;
  float u=mix(age,trail*age,lip);
  float z=launch+(.14+.29*flight.w)*u;
  float aft=max(0.,z-.55*motion.x);
  float R=.647*motion.x+.13*min(z,.82)+aft*.464;
  float lateral;
  vec4 breaker;
  vec3 p=wakePoint(vec3(side*(R+.016),0.,z),breaker,lateral);
  float force=amount*clamp(breaker.w,0.,1.);
  float arc=u*(1.-u)*4.;
  float sink=flight.x*min(1.,u*u)*1.41;
  float jump=speed*flight.x;
  p.y+=jump*arc-sink-.012;
  p.x+=side*u*flight.y*speed;
  float w=ribbon.z;
  vec3 dir=vec3(side*flight.y*speed,jump*4.*(1.-2.*u)-2.82*flight.x*u,.14+.29*flight.w);
  if(lip>.5){
   p.z+=w*ribbon.y*(1.-.81*trail);
   p.y-=w*.26*ribbon.y*trail;
  }else{
   vec3 eye=normalize(cameraPosition-p);
   vec3 normal=normalize(cross(eye,dir));
   p+=w*(ribbon.y*normal+normalize(dir)*(trail-.5)*(2.3+1.69*abs(2.*age-1.)));
  }
  float sparkle=.54+.46*sin(15.*position.z+age*5.754);
  float weight=mix(.62+.71*sparkle,.283+.32*flight.w,lip);
  float fading=smoothstep(.0,.131,age)*(1.-smoothstep(.52,.87,age));
  strand=vec4(trail,ribbon.y,lip,force*fading*weight*(1.-.42*smoothstep(.64,1.37,launch)));
  dye=mix(vec3(.429,.88,1.17),vec3(1.573,1.346,.87),(.226+.62*sparkle)*(1.-smoothstep(.69,1.54,z)));
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`
 varying vec4 strand;
 varying vec3 dye;
 uniform float wakeGlints;
 void main(){
  float u=strand.x,y=strand.y;
  float radius=length(vec2(u*2.-1.,y));
  float bead=1.-smoothstep(.17,.991,radius);
  float glint=1.-smoothstep(.06,.531,length(vec2(u*2.-.73,y-.11)));
  float wave=smoothstep(.0,.139,u)*(1.-smoothstep(.68,1.,u));
  float thread=wave*(1.-smoothstep(.13,1.,abs(y)));
  float edge=wave*exp(-12.*abs(y-.68));
  gl_FragColor=vec4(dye,wakeGlints*strand.w*mix(bead+.94*glint,.38*thread+.77*edge,strand.z));
 }`});
 const o=mesh(S,g,m,0,0,0);o.frustumCulled=false;return o
})();
function foamAtStern(enter){
 spray.visible=enter<.955&&wakeForce>.04;
 spray.material.uniforms.amount.value=1-enter
}
const northRay=starLight(north);
