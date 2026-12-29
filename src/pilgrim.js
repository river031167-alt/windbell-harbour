// The silvery guide. Fins and scales share a flexible centreline, in fish space.
// +X is the snout. The wave reaches the tail only after the peduncle turns.
const finBody=group();
const finDrive={value:new T.Vector4()};
const spineWave=`
 uniform vec4 stroke;
 vec3 flex(vec3 p){
  float x=max(0.,.24-p.x);
  float tail=smoothstep(.04,.99,x);
  float phase=stroke.x-3.82*x;
  float bend=tail*(.69+.31*min(x,1.9));
  p.z+=bend*((.193-.067*stroke.y)*sin(phase)+.234*stroke.z);
  p.y+=bend*(.044*sin(phase*.87+.73)+.081*stroke.w);
  p.x+=.021*bend*(1.-cos(phase*2.));
  return p;
 }
`;
const fishMat=new T.ShaderMaterial({uniforms:{stroke:finDrive},
 vertexShader:spineWave+`varying vec3 p,n;
 void main(){
  p=position;
  vec3 t=normalize(flex(position+vec3(.003,0.,0.))-flex(position-vec3(.003,0.,0.)));
  n=normalMatrix*normalize(vec3(normal.x-dot(t.yz,normal.yz),normal.yz));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(flex(p),1.);
 }`,
 fragmentShader:textureNoise+`varying vec3 p,n;uniform vec4 stroke;
 void main(){
  vec3 N=normalize(n);
  float x=p.x,y=p.y-.018*sin(p.x*5.);
  float high=smoothstep(-.066,.129,y);
  float side=1.-smoothstep(.012,.119,abs(y+.014));
  float rim=pow(1.-abs(N.z),2.);
  float gill=x-.185-.048*pow(y*7.,2.)+.018*sin(y*24.);
  vec2 tile=vec2(x*24.+.93*y,y*25.+.17*sin(9.*x));
  tile.x+=.5*mod(floor(tile.y),2.);
  vec2 cell=fract(tile)-vec2(.74,.5);
  float filigree=1.-smoothstep(.029,.167,abs(length(cell*vec2(.89,.68))-.49));
  float scale=hash2(floor(tile));
  float armor=(1.-smoothstep(-.024,.019,gill))*smoothstep(-.439,-.31,x);
  float light=dot(N,normalize(vec3(-.28,.69,.72)));
  vec3 base=mix(vec3(.566,.683,.647),vec3(.027,.125,.23),smoothstep(-.119,.016,y));
  base=mix(base,vec3(.014,.069,.153),high*.93);
  base+=vec3(.112,.197,.199)*side*(.52+.48*max(0.,N.y));
  base*=.71+.46*max(0.,light);
  float interference=.5+.5*sin(15.*x-9.*y+3.5*N.x+N.y*3.5);
  vec3 pearl=mix(vec3(.17,.349,.436),vec3(.397,.291,.162),interference);
  float glint=pow(max(0.,dot(N,normalize(vec3(.02,.41,.91)))),15.);
  base+=armor*pearl*(.17*filigree+.33*(scale-.44)+(.15+.38*scale)*glint);
  float glimmer=pow(.5+.5*sin(31.*x+39.*y-1.24*stroke.x+4.*scale),8.);
  base+=vec3(.61,.86,1.)*glimmer*armor*smoothstep(.56,.98,scale)*(.11+.56*glint);
  float lateral=abs(y+.016-.018*sin(6.*x));
  base+=vec3(.26,.382,.41)*exp(-lateral*121.)*armor;
  float edge=exp(-abs(gill)*121.)*(1.-smoothstep(.059,.132,abs(y)));
  base*=1.-.47*edge;
  base+=vec3(.46,.349,.154)*exp(-abs(gill-.015)*148.)*(1.-smoothstep(.052,.126,abs(y)));
  float cheek=length(vec2((x-.263)*.74,y+.041));
  base+=vec3(.226,.144,.084)*exp(-cheek*13.);
  float lip=abs(y+.017+.023*smoothstep(.419,.483,x));
  base*=1.-.66*exp(-lip*222.)*smoothstep(.395,.452,x);
  base+=rim*mix(vec3(.378,.649,.803),vec3(.824,.785,.521),max(0.,N.y));
  base+=vec3(.426,.589,.76)*smoothstep(.16,.91,N.y)*high*(.64+.32*interference);
  gl_FragColor=vec4(base,1.);
 }`});
const profile=[];
for(let j=0;j<=48;j++){
 let u=j/48;
 const h=.156*(Math.pow(Math.max(0,sin(u*pi)),.654)*(.345+1.052*u)+.13*(1-u));
 profile.push(new T.Vector2(h,u-.5))
}
const swimmingBody=new T.LatheGeometry(profile,28);
swimmingBody.rotateZ(-pi/2);swimmingBody.scale(1.045,1,.637);
{
 const a=swimmingBody.attributes.position;
 for(let i=0;i<a.count;i++){
  const x=a.getX(i);
  a.setY(i,a.getY(i)+.016*sin(5*x)+.011*smooth(.23,.5,x));
 }
 // Preserve the joined radial seam and its smooth normals.
}
mesh(finBody,swimmingBody,fishMat,0,0,0);
const guideEye=new T.ShaderMaterial({
 vertexShader:`varying vec3 N,Q;void main(){
  N=normalMatrix*normal;Q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,fragmentShader:`varying vec3 N,Q;
 void main(){
  vec3 n=normalize(N);
  float r=length(Q.xy);
  vec3 iris=mix(vec3(.982,.521,.148),vec3(.224,.09,.021),smoothstep(-.7,.7,Q.y));
  iris+=vec3(.319,.204,.09)*exp(-abs(r-.71)*19.);
  vec3 c=mix(vec3(.003,.006,.014),iris,smoothstep(.488,.611,r))*(1.-.89*smoothstep(.777,.945,r));
  c+=vec3(1.87,2.05,2.14)*exp(-27.*dot(n.xy-vec2(-.25,.346),n.xy-vec2(-.25,.346)));
  c+=vec3(.72,.93,1.)*exp(-68.*dot(n.xy-vec2(.22,.081),n.xy-vec2(.22,.081)));
  gl_FragColor=vec4(c,1.);
 }`});
for(let side of [-1,1]){
 let eye=mesh(finBody,new T.SphereGeometry(1,20,14),guideEye,.36,.047,.084*side);
 eye.scale.set(.048,.047,.026);eye.rotation.y=side*.281
}
const fins=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{stroke:finDrive},
 vertexShader:spineWave+`attribute vec2 kind;varying vec2 v;varying float lit,part;
 void main(){
  v=uv;part=kind.x;
  vec3 p=position;
  float phase=stroke.x-4.31*v.x+1.19*kind.y;
  float flap=(.029+.027*kind.x)*v.x*v.x;
  p.y+=flap*sin(phase+.7)+stroke.w*v.x*.044;
  p.z+=flap*(1.45-.71*stroke.y)*sin(phase);
  p.y+=.019*sin(phase*1.5+v.y*3.1)*v.x*(v.y-.5);
  lit=.5+.5*sin(phase+v.y*1.82+p.x*2.6);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(flex(p),1.);
 }`,
 fragmentShader:`varying vec2 v;varying float lit,part;
 void main(){
  float u=v.x,y=v.y;
  float edge=min(y,1.-y);
  float rim=1.-smoothstep(.019,.114+min(.151,fwidth(y)*.36),edge);
  float q=y+.084*sin(3.1*u+2.63*y)*u;
  float vein=pow(.5+.5*cos(6.283185*q*(part<.5?6.:4.)),5.);
  float stripe=smoothstep(.41,.99,.5+.5*cos(q*17.+1.44*u+lit));
  float fade=.63+.37*sin(u*2.75);
  vec3 color=mix(vec3(.033,.119,.216),vec3(.307,.529,.644),.19+.39*lit+.31*stripe);
  color+=vec3(.227,.359,.42)*vein*(.38+.62*lit);
  color+=mix(vec3(.737,.853,.954),vec3(.961,.762,.44),.17+.28*y)*rim;
  color+=vec3(.36,.32,.23)*exp(-abs(y-.833)*34.)*(1.-u);
  float density=(.197+.13*lit+.129*vein+.11*stripe+.405*rim)*fade;
  gl_FragColor=vec4(color,clamp(density,.04,.98));
 }`});
// Build continuous, cupped membranes. The two lobes, the swept dorsal fin,
// and the paired pectoral and pelvic fins all taper to independent tips.
function moonFins(){
 const vertices=[],uv=[],tags=[],ix=[];
 function leaf(part,sign,x,y,z,len,sweep,width,depth,arch,curl){
  const start=vertices.length/3,rows=part===0?36:24,cols=12;
  for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
   const u=j/rows,v=k/cols,b=v-.5;
   const spread=Math.pow(Math.max(0,sin(pi*u)),.735);
   const w=width*(spread*(1.24-.47*u)+.071*(1-u)+.009);
   const a=x-u*len+b*spread*.078;
   const h=y+sweep*u+arch*sin(u*pi)+curl*sin(2.*pi*u)+w*b;
   const c=z+depth*u+sign*spread*(.033*(1-4*b*b)+.06*b);
   vertices.push(a,h,c);uv.push(u,v);tags.push(part,sign);
   if(j&&k){let i=start+j*(cols+1)+k;ix.push(i-cols-2,i-1,i,i-cols-2,i,i-cols-1)}
  }
 }
 leaf(0,1,-.452,.005,0,1.029,.174,.163,.089,.069,-.072);
 leaf(0,-1,-.452,-.013,0,.916,-.182,.169,-.073,-.037,-.044);
 leaf(1,1,.166,.102,-.019,.515,.062,.102,-.012,.047,.008);
 for(let s of [-1,1]){
  leaf(2,s,.233,-.023,.094*s,.637,-.19,.119,.159*s,-.047,.016);
  leaf(1,s,.027,-.104,.046*s,.486,-.183,.076,.1*s,-.037,.007)
 }
 let g=new T.BufferGeometry();
 for(const [key,a,n] of [['position',vertices,3],['uv',uv,2],['kind',tags,2]])g.setAttribute(key,new T.Float32BufferAttribute(a,n));
 g.setIndex(ix);return g
}
const sailFins=mesh(finBody,moonFins(),fins,0,0,0);
sailFins.frustumCulled=false;
let finGlow=shine(finBody,.125,.02,0,0x51daff,.86);finGlow.material.opacity=.088;
// Restrict the underwater pass to a square around the moving fish. The
// rendering camera is a crop of the live view, including at portrait aspect.
const belowScene=new T.Scene(),ghost=finBody.clone(),under=new T.WebGLRenderTarget(8,8);
const fishCam=new T.PerspectiveCamera(),fishViewPoint=new T.Vector3();
belowScene.add(ghost);
water.uniforms.fishView={value:under.texture};
water.uniforms.depthFish={value:0};
water.uniforms.fishLocation={value:new T.Vector3()};
water.uniforms.fishRect={value:new T.Vector4(0,0,1,1)};
// Changing fish distance used to destroy and recreate framebuffer storage.
// Keep one per size on phones. Their combined area is bounded by 221184 pixels.
const fishTargets=new Map();
function releaseFishTargets(){
 for(const target of fishTargets.values())target.dispose();
 fishTargets.clear();water.uniforms.fishView.value=under.texture
}
function paintBelow(){
 if(water.uniforms.depthFish.value<.001)return;
 ghost.position.copy(finBody.position);ghost.quaternion.copy(finBody.quaternion);ghost.scale.copy(finBody.scale);
 cam.updateMatrixWorld();
 let q=fishViewPoint.copy(finBody.position).applyMatrix4(cam.matrixWorldInverse);
 if(q.z>-.18){water.uniforms.depthFish.value=0;return}
 const w=full.width,h=full.height;
 const r=1.84*finBody.scale.x;
 const span=Math.ceil(Math.max(80,h*cam.projectionMatrix.elements[5]*r/Math.max(1.4,-q.z-r)));
 q.applyMatrix4(cam.projectionMatrix);
 const sx=Math.round((w*(q.x+1)-span)*.5),sy=Math.round((h*(1-q.y)-span)*.5);
 if(sx>w||sy>h||sx+span<0||sy+span<0){water.uniforms.depthFish.value=0;return}
 const size=pocketGPU?Math.min(320,Math.max(128,Math.ceil(span/64)*64)):qLevel>.86?512:320;
 let target=under;
 if(pocketGPU){
  if(!fishTargets.has(size))fishTargets.set(size,new T.WebGLRenderTarget(size,size));
  target=fishTargets.get(size)
 }else under.setSize(size,size);
 water.uniforms.fishView.value=target.texture;
 fishCam.copy(cam);fishCam.setViewOffset(w,h,sx,sy,span,span);
 water.uniforms.fishRect.value.set(sx/w,1-(sy+span)/h,span/w,span/h);
 R.setRenderTarget(target);R.setClearAlpha(0);R.render(belowScene,fishCam);R.setClearAlpha(1)
}
// Volume droplets. Both the surface spray and the beads released by the
// tail are batched, and their centres follow ballistic paths in sea space.
const dropSkin=new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:`varying vec3 n;void main(){
  n=normalMatrix*mat3(instanceMatrix)*normal;
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`,fragmentShader:`varying vec3 n;void main(){
  vec3 N=normalize(n);
  float rim=pow(1.-abs(N.z),1.71);
  float pearl=exp(-15.*dot(N.xy-vec2(-.276,.369),N.xy-vec2(-.276,.369)));
  float lens=smoothstep(.13,.8,-N.y)*(.57+.43*N.x);
  vec3 c=vec3(.014,.078,.143)+vec3(.632,.99,1.25)*rim+vec3(.421,.807,1.12)*lens;
  c+=vec3(2.04,1.93,1.63)*pearl;
  gl_FragColor=vec4(c,min(1.,.49+rim+.8*pearl+.36*lens));
 }`});
const dropletMesh=new T.SphereGeometry(1,12,9);
function dropCloud(n){
 const m=new T.InstancedMesh(dropletMesh,dropSkin,n);
 m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;
 m.count=0;m.visible=false;m.renderOrder=5;S.add(m);return m
}
const pearls=[dropCloud(8)],drops=dropCloud(26);
const waterBeads=Array.from({length:8},()=>({birth:-22,point:new T.Vector3(),vx:0,vy:0,vz:0}));
const dropPose=new T.Matrix4();
function putBead(m,x,y,z,r,stretch){
 if(y<-.04||r<.003)return;
 dropPose.makeScale(r,r*stretch,r);
 dropPose.setPosition(x,y,z);
 m.setMatrixAt(m.count++,dropPose)
}
function releaseBeads(c,age,nextAge){
 for(let j=0;j<8;j++){
  let mark=-.381+.06*j;
  if(age>=mark||nextAge<mark)continue;
  const bead=waterBeads[j],birth=c.peak+mark;
  let p=fishPos(birth),d=fishPos(birth+.015).sub(fishPos(birth-.015)).normalize();
  const yaw=Math.atan2(-d.z,d.x)+.127*sin(4.91*(time+birth-c.t));
  const size=mobile()?.71:.933,tail=(1.31+.091*sin(8.14*j))*size;
  const lean=-mark*1.17;
  bead.point.set(p.x-cos(yaw)*tail,Math.max(.071,p.y-tail*sin(lean)-.177*size),p.z+sin(yaw)*tail-walk);
  bead.vx=-cos(yaw)*(.382+.22*sin(13.41*j));
  bead.vy=.712+.28*cos(j*5.27);
  bead.vz=sin(yaw)*.52;
  bead.birth=birth
 }
}
water.uniforms.splashSpot={value:new T.Vector4(0,0,44,0)};
water.uniforms.glassSize={value:new T.Vector2(6.1,4.24)};
const fishClock={stroke:0,t:0,half:0,peak:2.36,next:9.33,last:-5,splashX:0,splashZ:0,track:.45};
function resetFish(){
 for(const m of waterBeads)m.birth=-22;
 fishClock.start=finBody.position.clone();fishClock.bearing=finBody.rotation.y;fishClock.lead=0;
 Object.assign(fishClock,{stroke:time*5.7,t:0,half:0,peak:2.36,next:9.33,last:-5,track:.45})
}
function stepFish(dt){
 let c=fishClock;
 if(phase==='start')return;
 let age=c.t-c.peak;c.t+=dt;
 let toward=phase==='play'&&score>0&&stage==='sea'?clamp(target-x,-3,3):0;
 c.lead=mix(c.lead,toward,1-exp(-dt*2.35));
 if(c.t>=c.next-2.36){
  c.half++;c.peak=c.next;c.next+=6.34+1.77*rnd();c.track=.35+rnd()*.34
 }
 let newAge=c.t-c.peak;
 c.stroke+=dt*(6.45-2.53*smooth(.71,.15,abs(newAge))+.47*sin(1.85*c.t));
 releaseBeads(c,age,newAge);
 if(newAge>=-.53&&age<-.53||newAge>=.54&&age<.54){
  let spot=fishPos(c.t);
  c.splashX=spot.x;c.splashZ=spot.z-walk;c.last=c.t;c.landing=newAge>0
 }
}
function fishPos(t,out=new V()){
 let c=fishClock,dt=t-c.peak;
 // Keep angular velocity continuous on either side of each leap.
 let a=.45*dt+(pi-.45*(c.next-c.peak))*smooth(0,c.next-c.peak-2.36,dt);
 let angle=pi*(c.half+1)+.565+a+.086*sin(2.04*t);
 let side=narrow(),r=(mobile()?2.73:4.49)+.38*cos(t*.736)+.16*cos(t*1.12);
 let z=(2.69+.26*sin(t*1.18))*sin(angle)-.49;
 if(visit.active)z=7.64+Math.max(-.65,z);
 let lead=(c.lead||0)*smooth(-.28,-2.69,z);
 z-=abs(lead)*.57;
 // Use the current simulation position even when several steps pass between draws.
 const keel=visit.active?0:mix(x*side,mobile()?0:-1.82,1-smooth(0,1.44,launch));
 let xx=keel+side*lead*.61+side*r*cos(angle)+c.track*side*sin(t*.89)*smooth(2.36,0,abs(dt));
 if(!c.half&&!visit.active)xx-=.656*clamp((W/H-.972)*1.45)*smooth(1.77,.53,abs(dt));
 let height=(c.half%3===2?.88:1.31)+.116*sin(c.peak*1.4);
 let baseline=-.279-.078*cos(2.66*t)-.083*sin(t);
 let y=Math.max(baseline,height*(1-dt*dt/.292)+.034);
 let p=out.set(xx,y,z);
 if(t<1.54&&c.start){let u=smooth(0,1.54,t);p.lerp(c.start,1-u);p.y-=.37*sin(pi*u);p.z-=.61*sin(pi*u)}
 return p
}
function swim(t){
 const c=fishClock,age=c.t-c.peak,dt=c.t-c.last;
 let v=fishPos(c.t),dir=fishPos(c.t+.025).sub(fishPos(c.t-.025)).normalize();
 if(phase==='start'){
  v.set(boat.position.x+3.36*narrow()+.42*sin(t*.82),-.234+.095*sin(t*1.6),-.98-.64*sin(t*1.17));
  dir.set(-1,.013,.27*sin(t*1.78))
 }
 // Smooth the pitch of the arc; the supple tail trails behind the leading edge.
 let rise=clamp(-age*2.05,-1,1)*smooth(.826,.34,abs(age));
 let pitch=phase==='start'?.064*sin(t*2.2):.618*rise+.054*cos(2.52*t);
 let yaw=Math.atan2(-dir.z,dir.x)+.127*sin(4.91*t);
 if(phase!=='start'&&c.t<.43){
  const delta=yaw-c.bearing;
  yaw=c.bearing+Math.atan2(sin(delta),cos(delta))*smooth(0,.43,c.t)
 }
 if(visit.active&&(visit.mode==='back'||visit.mode==='board')){
  // The guide surfaces to meet the cat as the camera turns towards the sea.
  let meet=smooth(0,.63,visit.backAge),leap=visit.mode==='board'?clamp(visit.board/1.14):0;
  v.lerp(new V((2.71-1.17*leap)*(mobile()?.63:1),-.13+1.23*4*leap*(1-leap),9.55+.32*leap),meet);
  yaw+=Math.atan2(sin(-yaw),cos(-yaw))*meet;pitch=mix(pitch,.62*sin(pi*2*leap),meet);
 }
 finBody.position.copy(v);
 finBody.rotation.set(.104*sin(t*2.47),yaw,pitch,'YXZ');
 let sc=mobile()?.71:.933;finBody.scale.setScalar(sc);
 // Phase is integrated by the simulation. Rendering a paused frame never
 // adds a tail beat. Signed curvature lets the distal fin lag on a turn.
 const a=fishPos(c.t-.117),b=fishPos(c.t+.117);
 let sideA=Math.atan2(v.z-a.z,v.x-a.x),sideB=Math.atan2(b.z-v.z,b.x-v.x);
 const turn=phase==='start'||visit.active?0:clamp(Math.atan2(sin(sideB-sideA),cos(sideB-sideA))*1.62,-1.,1.);
 const flight=smooth(-.094,.764,v.y);
 finDrive.value.set((phase==='start'?t*5.7:c.stroke)+.58,flight,turn,clamp(-age*1.86,-1,1)*flight);

 water.uniforms.depthFish.value=smooth(.32,-.13,v.y);
 water.uniforms.fishLocation.value.copy(v);
 const beads=pearls[0];
 beads.count=drops.count=0;
 if(v.y>-.046&&!visit.active)for(let j=0;j<8;j++){
  const m=waterBeads[j],q=c.t-m.birth;
  if(q<0||q>.686)continue;
  let height=m.point.y+m.vy*q-4.88*q*q;
  let radius=sc*(.021+.026*(.5+.5*cos(9.91*j)))*smooth(0,.038,q)*smooth(-.034,.083,height);
  putBead(beads,m.point.x+m.vx*q,height,m.point.z+walk+m.vz*q,radius,1+.19*abs(m.vy-9.76*q))
 }
 // The wake moves forward in scene coordinates as travel increases.
 const impactZ=c.splashZ+walk;
 const portCall=visit.active&&(visit.mode==='back'||visit.mode==='board');
 water.uniforms.splashSpot.value.set(c.splashX,impactZ,dt,portCall?0:c.landing?1.:.73);
 if(dt>=0&&dt<.78&&!portCall)for(let i=0;i<26;i++){
  let a=i*2.4+.35,q=dt-.043*(1+sin(18*i));
  if(q<0)continue;
  let r=.064+q*(.61+.79*(1+sin(i*11)));
  let dy=1.15+1.29*(.5+.5*sin(7.27*i));
  const h=.032+q*dy-4.95*q*q;
  const radius=sc*(.008+.014*(.5+.5*cos(6.99*i)))*smooth(-.05,.069,h);
  putBead(drops,c.splashX+cos(a)*r,h,impactZ+sin(a)*r,radius,1+.17*abs(dy-9.9*q))
 }
 for(let cloud of [drops,beads]){
  cloud.visible=cloud.count>0;if(cloud.visible)cloud.instanceMatrix.needsUpdate=true
 }
}
// A sculpted four-point memory replaces the regular pickup in the upper sky of the harbour.
const north=group(port);
let northGem=mesh(north,star.children[0].geometry,mat(white),0,0,0);
let goldGlow=shine(north,0,0,.08,0xffae31,1.83);
pos(north,2.21,8.497,-1.67);
function northLight(t,b){
 north.visible=ringAt<0||time-ringAt<=.24;
 const f=.85+.18*sin(t*2.25)+b*1.08;
 northGem.scale.setScalar(.316*f);goldGlow.material.opacity=.32*f;shineAt(northRay,new V(0,0,.035),2.24*f,.915)
}
