// Cold air, distant islands and a second, independent sky inside the sphere.
function firmament(inside){
 const cv=document.createElement('canvas'),w=cv.width=inside?1536:3072,h=cv.height=inside?768:1536,c=cv.getContext('2d');
 function grad(y0,y1,colors){
 let g=c.createLinearGradient(0,y0,0,y1);colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v));return g}
 function fade(x,y,r,k){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 c.fillStyle=grad(0,h,inside?['#040c1c','#0b1633','#142841','#29355b','#778aa0']:['#00050e','#020a17','#071429','#0c1f34','#143151','#294663','#587491']);
 c.fillRect(0,0,w,h);c.globalCompositeOperation='lighter';
 for(let i=0;i<2200;i++){
 let x=rnd()*w,y=(.45+.055*sin(x*.007)+.22*(rnd()-.5)+.23*(rnd()-.5))*h;
 fade(x,y,h*(.006+.068*rnd()),i%5?'#396ebc03':'#bfa5a504')
 }
 for(let i=0;i<2700;i++){
 let x=rnd()*w,y=rnd()*h,s=.26+Math.pow(rnd(),12)*1.52;
 c.globalAlpha=rnd()*.72+.24;c.fillStyle=i%4?'#bddfff':'#ffdfaf';c.beginPath();c.arc(x,y,s*.66,0,pi*2);c.fill();
 if(s>1.52){fade(x,y,12,'#86bfff40');fade(x,y,4,'#c4eaff88')}
 }
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 if(!inside){
 // Layered fractal ridges, lit through marine haze.
 for(let j=0;j<5;j++){
 let y0=.786+.062*j,k=['#102c49','#102a44','#10253d','#0e2036','#071526'][j];
 c.fillStyle=grad(h*(y0-.14),h*(y0+.041),[k,k,'#203b59']);c.beginPath();c.moveTo(0,h);
 let height=Array(w).fill(0);
 for(let p=480;p>1;p=Math.floor(p*.5)){
 let f=0,g=0;for(let i=0;i<w;i++){if(i%p===0){f=g;g=rnd()-.5}
 height[i]+=mix(f,g,i%p/p)*Math.pow(p,.817)}
 }
 for(let i=0;i<w;i++){
 let u=i/w,y=h*(y0-.057*sin(u*(27+4*j)+j*5)-.033*sin(4+u*18.8))-height[i]*1.1;
 c.lineTo(i,y-rnd()*3)
 }
 c.lineTo(w,h);c.fill();
 c.save();c.scale(1,.102);for(let i=0;i<90;i++)fade(rnd()*w,(y0+rnd()*.044-.046)*h/.102,280*rnd(),'#88b7df0e');c.restore()
 }
  // A second range of broken peaks cuts through the haze. Keep its seed
 // local so that new stars never move an island or change a fish path.
 let sg=5109;const skyRand=()=>((sg=sg*16807%2147483647)/2147483647);
 for(let j=0;j<3;j++){
  const y0=.831+j*.089;
  c.beginPath();c.moveTo(0,h);
  for(let i=0;i<=w;i++){
   let u=i/w,side=Math.min(u,1-u),peak=.153*exp(-abs(side-.084-.063*j)*9.6);
   let noise=0;
   for(let f=1;f<185;f*=2)noise+=.046*Math.pow(f,-.88)*sin(f*36.6*u+j*29.+sin(f*u*18.2)*1.12);
   c.lineTo(i,h*(y0-peak+noise)+skyRand()*6);
  }
  c.lineTo(w,h);c.fillStyle=grad(h*(y0-.215),h*(y0+.077),[['#0c2039','#1a3858'],['#091d32','#19324c'],['#041324','#0e2336']][j]);c.fill();
  c.save();c.scale(1,.19);
  for(let i=0;i<480;i++){
   let u=skyRand(),y=h*(y0-.022-.06*skyRand()+.032*sin(u*39+j)+.014*sin(u*89.-j));
   fade(u*w,y/.19,24+190*skyRand(),'#6996bd0c')
  }
  c.restore()
 }
 c.globalCompositeOperation='lighter';
 for(let i=0;i<4450;i++){
  let x=skyRand()*w,y=skyRand()*.54*h,s=.29+1.46*skyRand()**8;
  c.globalAlpha=.22+.75*skyRand();c.fillStyle=i%8?'#bddeff':'#ffe6af';
  c.beginPath();c.arc(x,y,s,0,pi*2);c.fill();
  if(s>1.59)fade(x,y,7,'#6f9bda55')
 }
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 for(let [x,y,r] of [[.225,.616,63],[.882,.658,49],[.259,.661,13]]){
 c.save();
 fade(x*w,y*h+r*.65,r*2.61,'#659cce45');
 c.translate(x*w,y*h);c.scale(r,r);
 c.fillStyle=grad(-.65,1,['#15273a','#07172a','#244262']);c.beginPath();
 for(let i=-30;i<=30;i++){let f=i/30;c.lineTo(f,-.13*(1-f*f)-rnd()*.12-.32*exp(-abs(f+.15)*4))}
 for(let i=30;i>=-30;i--){let f=i/30;c.lineTo(f,(1-abs(f)**.71)*(.91+.44*rnd()))}
 c.fill();for(let j=0;j<9;j++){let xx=skyRand()*1.55-.775,yy=-.21-.09*skyRand();c.fillStyle="#0a1b2f";c.beginPath();c.moveTo(xx-.083,yy+.07);c.lineTo(xx,yy-.04-.29*skyRand());c.lineTo(xx+.085,yy+.076);c.fill()}
 // Fissures and broken spires beneath the hanging islands.
 for(let i=-5;i<=5;i++){
  let a=i*.151,depth=(1-abs(a)**.72)*(.92+.38*sin(31.*a+7.));
  c.fillStyle=i%2?'#0c2037bc':'#24476478';c.beginPath();
  c.moveTo(a-.116,-.12);c.lineTo(a+.08,-.14);c.lineTo(a+.035,depth);c.fill()
 }
 c.restore()
 }
 // High veils of ice crystals catch a little of the light below the islands.
 c.save();c.scale(1,.31);
 for(let i=0;i<920;i++){
   let x=skyRand(),r=10+135*skyRand()**3;
   let y=.683+.037*sin(29*x)+.031*sin(9.7*x)+.104*(skyRand()-.5)+.019*sin(109*x);
   fade(x*w,y*h/.31,r,'#6097c00b')
 }
 c.restore()
 }
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;return tex
}
const space=firmament(false),nights=firmament(true);
const skybox=mesh(S,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{nightfall:{value:0},cloud:{value:space},aspect:{value:1},pitch:{value:0},fov:{value:1},moonX:{value:.79},limb:{value:1},t:{value:0}},
 depthTest:true,depthWrite:false,depthFunc:T.LessEqualDepth,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}`,
 fragmentShader:`varying vec2 v;uniform sampler2D cloud;uniform float nightfall,aspect,pitch,fov,moonX,t,limb;
 float lunarHash(vec2 p){
  vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
 }
 float lunarDust(vec2 p){
  vec2 i=floor(p),d=fract(p);d=d*d*(3.-2.*d);
  return mix(mix(lunarHash(i),lunarHash(i+vec2(1.,0.)),d.x),mix(lunarHash(i+vec2(0.,1.)),lunarHash(i+1.),d.x),d.y);
 }
 void main(){
 float h=.5-pitch/fov;vec2 uv=vec2(.5+(v.x-.5)*min(1.,aspect*.61),(v.y-h)*fov*1.27+.122);
 vec3 col=texture2D(cloud,vec2(uv.x,max(.006,uv.y))).rgb*.78+vec3(.0005,.001,.003);
 col+=vec3(.004,.014,.029)*exp(-abs(uv.y-.445)*11.)*(.65+.18*sin(18.*uv.x+21.*uv.y));
 // Daylight grazes only the western limb. The far hemisphere loses
 // contrast in air rather than reading as a dark disc on top of it.
 vec2 q=(v-vec2(moonX,h+(.322+.64*min(0.,pitch))/fov))*vec2(aspect,1.)*fov;
 q=mat2(.921,-.39,.39,.921)*q;
 float m=length(q),r=aspect<1.?.04:.064;
 vec2 a=q/r;
 if(abs(a.x)<2.52 && abs(a.y)<1.52){
  float rho=length(a);
  float z=sqrt(max(0.,1.-dot(a,a)));
  float sun=dot(vec3(a,z),normalize(vec3(-.61,.73,-.59)));
  float crescent=smoothstep(-.18,.68,sun);
  float haze=(1.-smoothstep(.79,1.43,rho))*.22;
  float ice=lunarDust(vec2(a.x+z*.22,a.y+z*.13)*13.);
  float scud=lunarDust(vec2(a.x,a.y+.026*ice)*vec2(7.,42.));
  float striae=.80+.19*ice+.145*scud+.048*sin(43.*a.y+2.*z+3.*ice);
  float alpha=1.-smoothstep(mix(.74,.983,crescent),mix(1.16,1.014,crescent),rho);
  // Attenuate point stars inside the disc while carrying the broad
  // sky gradient through the penumbra. No hard edge in the east.
  vec3 skyTint=textureLod(cloud,uv,3.).rgb*.78+vec3(.0005,.001,.003);
  skyTint+=vec3(.004,.014,.029)*exp(-abs(uv.y-.445)*11.)*(.65+.18*sin(18.*uv.x+21.*uv.y));
  vec3 shade=mix(min(col,skyTint*1.24),skyTint,.82)*.966;
  vec3 lit=vec3(.124,.208,.325)*pow(max(sun,0.),1.64)*striae*(.49+.73*ice+.14*scud);
  lit+=vec3(.168,.262,.38)*exp(-z*6.24)*crescent;
  vec3 planet=shade+lit+vec3(.002,.006,.013)*crescent*ice;
  float terminator=smoothstep(-.39,.48,sun);
  col=mix(col,planet,limb*alpha*mix(.98,1.,terminator));
  col+=limb*vec3(.019,.046,.093)*exp(-22.*abs(rho-1.))*crescent;
  // Rings on the near side cross the unlit face. The opposite arc
  // disappears into shadow behind the planet.
  float ring=length(a*vec2(1.,5.9));
  float bands=.47+.27*cos(25.*ring+1.2)+.079*cos(16.2*ring);
  float edge=exp(-pow(abs(ring-2.13)*20.,2.));
  float gap=1.-.83*exp(-pow(abs(ring-1.83)*16.,2.));
  float belt=smoothstep(1.22,1.47,ring)*(1.-smoothstep(2.08,2.19,ring))*bands*gap;
  float eclipse=(1.-(1.-smoothstep(.96,1.15,rho))*smoothstep(-.025,.013,a.y))*(1.-.64*smoothstep(.2,1.52,a.x)*smoothstep(-.05,.18,a.y));
  col+=limb*vec3(.038,.071,.114)*(.32*edge+belt)*eclipse*(.55+.14*ice);
  col+=limb*vec3(.002,.006,.014)*haze;
 }
 col+=vec3(.004,.007,.015)*exp(-m*5.);
 col+=vec3(.003,.012,.025)*smoothstep(.06,.35,uv.y)*(1.-smoothstep(.32,.84,uv.y));
 // Let the navy vault recede. Pinpoint stars keep their luminance.
 float clear=smoothstep(.01,.44,uv.y)*(1.-smoothstep(.048,.21,col.b));
 col*=1.-clear*vec3(.61,.38,.33);
 col*=mix(vec3(.655,1.17,1.21),vec3(1.),smoothstep(.04,.18,col.b));
 if(nightfall<.99){
  vec2 gap=(uv-vec2(.227,.356))*vec2(4.7,9.1);
  vec2 east=(uv-vec2(.877,.328))*vec2(5.4,9.9);
  float sea=exp(-dot(gap,gap))+exp(-dot(east,east));
  col+=vec3(.017,.046,.092)*sea*(1.-nightfall);
 }
 gl_FragColor=vec4(col,1.);
 }`
}),0,0,0);skybox.frustumCulled=false;// Fill only sky pixels that remain behind the opaque scene.
skybox.renderOrder=81;
const mirror=new T.PerspectiveCamera(),reflection=new T.WebGLRenderTarget(8,8);
// The visible shore lanterns are attached to moving banks. Project each
// foot onto the water anew for both steering and changes of aspect ratio.
const petalPaths=Array.from({length:6},()=>new T.Vector2());
const pathsOfLight=Array.from({length:6},()=>new T.Vector4());
const lowPoint=new T.Vector3(),axisPoint=new T.Vector3();
// World-space roots of the two piers. The axes undo the yaw and the
// scale of the glass harbour, so the contact lines stay put on entry.
const quayMap=[new T.Vector4(),new T.Vector4()];
const wharf=new T.Vector4(),beadRings=Array.from({length:8},()=>new T.Vector4());
const outerWindows=new T.Vector4(),glassFeet=new T.Vector4(),heelContact=[new T.Vector3(),new T.Vector3()];
const windowPaths=Array.from({length:4},()=>new T.Vector4());
const sweepLens={value:1},sillShade={value:0},windowLight={value:1};
const pierGlow=Array.from({length:6},()=>new T.Vector3());
function projectPier(){
 if(!globe.visible||wharf.x<.001)return;
 town.updateWorldMatrix(true,false);
 // Find the two grazing points on the actual sphere, at wave height.
 // At tangency (eye - point) dot (point - centre) is zero. The two
 // solutions have the same forward offset on a still sea. Refine each
 // independently on the displaced surface before projecting to screen.
 const {glassSize,t,travel}=water.uniforms;
 const radius=glassSize.value.x,cy=glassSize.value.y;
 const dx=cam.position.x-globe.position.x,dz=cam.position.z-globe.position.z;
 const L=Math.max(.0001,Math.hypot(dx,dz));
 const X=dx/L,Z=dz/L;
 for(let j=0;j<=2;j+=2){
  let y=0,along=0,x=0,z=0,span=0;
  for(let i=0;i<3;i++){
   let h=cy-y,base2=radius*radius-h*h;
   along=(base2+h*(cam.position.y-y))/L;
   span=base2-along*along;
   if(span<=0)break;
   let side=(j?1:-1)*Math.sqrt(span);
   x=globe.position.x+X*along+Z*side;
   z=globe.position.z+Z*along-X*side;
   const u=z-travel.value,q=t.value;
   y=.036*sin(u*1.7+q+x*.8)+.03*cos(x*1.4-q+u*.55)+.015*sin(4*x+u*3+1.3*q)
  }
  lowPoint.set(x,y,z).project(cam);
  const visible=span>0&&lowPoint.z<1&&lowPoint.z>-1;
  glassFeet.setComponent(j,visible?.5*lowPoint.x*cam.aspect:0);
  glassFeet.setComponent(j+1,visible?.5+.5*lowPoint.y:-1)
 }
 // The two outer rooms and the smaller inner windows face different
 // directions. Project the lit part of each opening at the waterline.
 const lens=2*Math.tan(cam.fov*pi/360)/.975465;
 sweepLens.value=lens;
 const matrix=town.matrixWorld.elements;
 const world=Math.hypot(matrix[0],matrix[1],matrix[2]);
 for(let j=0;j<4;j++){
  const pane=watersideLights[j],frame=sillFrames[j];
  const offset=(frame.w*2-1)*.53*pane.w;
  lowPoint.set(pane.x,0,pane.z).applyMatrix4(town.matrixWorld).project(cam);
  if(!(j%2)){
   outerWindows.setComponent(j,.5*lowPoint.x*cam.aspect);
   outerWindows.setComponent(j+1,.5+.5*lowPoint.y)
  }
  lowPoint.set(pane.x+offset*frame.x,0,pane.z-offset*frame.y)
   .applyMatrix4(town.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
  const aperture=world*pane.w/Math.max(.2,-lowPoint.z);
  lowPoint.applyMatrix4(cam.projectionMatrix);
  const light=1+.46*houseReply.value+.04*sin(water.uniforms.t.value*(1.47+.073*j)+j*2.51);
  windowPaths[j].set(.5*cam.aspect*lowPoint.x,.5+.5*lowPoint.y,aperture,light)
 }
 sillShade.value=catAtSill.value;
 for(let j=0;j<6;j++){
  const s=j<3?-1:1,k=j%3-1;
  // Same placement as the turned boardwalk in harbour.js.
  const dx=s>0&&k===0?-.49:k*1.47;
  lowPoint.set(s*2.29+dx*cos(.1)-s*.29*sin(.1),0,1.65+.29*cos(.1)+s*dx*sin(.1));
  lowPoint.applyMatrix4(town.matrixWorld).project(cam);
  pierGlow[j].set(.5*lowPoint.x*cam.aspect,.5+.5*lowPoint.y,k===0?1.:k*s>0?.116:.085)
 }
}
function followLights(){
 for(const ray of pathsOfLight)ray.w=0;
 if(visit.active)return;
 cam.updateMatrixWorld();projectPier();
 for(const bank of coast){
  if(!bank.visible||bank.userData.routeZ< -38.5)continue;
  const p=bank.position,q=bank.scale.x,z=bank.userData.routeZ+.7;
  let i=Math.floor((1.401-bank.userData.routeZ)/9.1)*2+(p.x>0?1:0);
  if(i<0||i>=pathsOfLight.length)continue;
  const cup=bank.userData.heads[1];
  petalPaths[i].set(p.x+cup.x*q,p.z+cup.z*q);
  lowPoint.copy(bank.userData.lightFoot).multiplyScalar(q).add(p);
  axisPoint.copy(lowPoint);axisPoint.y+=bank.userData.wick.y*q;
  lowPoint.project(cam);axisPoint.project(cam);
  pathsOfLight[i].set(.5+.5*lowPoint.x,.5+.5*lowPoint.y,
   clamp(.52*(axisPoint.y-lowPoint.y),.012,.165),
   smooth(-25.19,-22.85,z)*(1-smooth(-2.4,1.92,z))*smooth(-1.1,0,p.y))
 }
}
// Distance behind the transom is sampled every quarter unit. The boat can
// turn without dragging its old crests sideways. Integrate on simulation
// steps only, including when only one out of many steps reaches the display.
const trailRows=Array.from({length:29},()=>new T.Vector2());
let wakeForce=.52;
function clearTrail(){
 for(const point of trailRows)point.set(0,.52);
 wakeForce=.52
}
function trailStep(dt,travelled){
 if(dt<=0)return;
 const running=phase==='start'?.5:clamp(travelled/dt*.275,0,1.12);
 wakeForce=mix(wakeForce,running,1-exp(-dt*(running>wakeForce?4.6:.96)));
 const shift=clamp(4*(travelled+.47*dt));
 for(let j=28;j>0;j--){
  let f=trailRows[j],old=trailRows[j-1];
  f.x=mix(f.x,old.x,shift);
  f.y=mix(f.y,old.y,shift)*exp(-dt*(running<.08?.66:.073))
 }
 trailRows[0].set(x,wakeForce)
}
// Redistribute the ocean mesh around the waterline. Coarser edges and
// the dense strip under the boat share vertices across the entire sheet.
// Store the water's lattice once. Linear interpolation at a smoothstep
// coordinate replaces four hashes and three mixes per octave per pixel.
const waterField=(()=>{
 const w=512,h=1024,field=new Uint8Array(w*h);
 const f=Math.fround,wrap=x=>f(x-Math.floor(x));
 for(let y=-h/2;y<h/2;y++){
  let b=wrap(f(y*f(.1031)));
  for(let x=-w/2;x<w/2;x++){
   let a=wrap(f(x*f(.1031)));
   const d=f(f(f(a*f(b+f(33.33)))+f(b*f(a+f(33.33))))+f(a*f(a+f(33.33))));
   field[((y+h)%h)*w+(x+w)%w]=Math.round(255*wrap(f(f(f(a+d)+f(b+d))*f(a+d))))
  }
 }
 const data=new T.DataTexture(field,w,h,T.RedFormat);
 data.wrapS=data.wrapT=T.RepeatWrapping;data.minFilter=data.magFilter=T.LinearFilter;
 data.needsUpdate=true;return data
})();
let seaStride=1224;
function waterMesh(){
 const g=new T.PlaneGeometry(220,135,204,182).rotateX(-pi/2),v=g.attributes.position;
 for(let j=0;j<=182;j++){
  // Move existing cells into the two narrow lips in front of the camera.
  // Keep row count and far-field spacing for culling and the reflection pass.
  let z=j<78?-2.1-65.4*((78-j)/78)**1.62:
   j<96?-2.1+(j-78)*.12:j<104?.06+(j-96)*.07:
   j<134?.62+(j-104)*.045:j<150?1.97+(j-134)*.086:
   j<170?3.346+(j-150)*.1233:5.812+(j-170)*5.14;
  const blend=smooth(-.65,.412,z)*(1-smooth(1.88,3.39,z));
  for(let i=0;i<=204;i++){
   let d=abs(i-102),x=d<=78?d*.054:4.212+.055*(d-78)+.18136*(d-78)**2;
   if(blend>0&&d<78){
    const refined=d<=10?d*.052:d<=44?.52+(d-10)*.029:
     d<=57?1.506+(d-44)*.047:2.117+(d-57)*(2.095/21);
    x=mix(x,refined,blend)
   }
   v.setXYZ(j*205+i,Math.sign(i-102)*x,0,z)
  }
 }
 if(pocketGPU){
  // Keep the close bow crests. Spread the rest of the strips over
  // fewer vertices and keep an exact stride for frustum trimming.
  let columns=[],ix=[];
  for(let i=0;i<=204;i++)if(i%2===0||Math.abs(Math.abs(i-102)-26)<9)columns.push(i);
  seaStride=(columns.length-1)*6;
  for(let j=0;j<182;j++)for(let k=1;k<columns.length;k++){
   const a=j*205+columns[k-1],b=j*205+columns[k];
   ix.push(a,a+205,b,a+205,b+205,b)
  }
  g.setIndex(ix)
 }
 return g
}
// The spray and ocean sample the same displaced sheet and delayed course.
const wakeProfile=`uniform float t,travel,vessel,moored;
 uniform vec3 heelContact[2];uniform vec2 route[29];uniform vec4 motion;uniform float course;
 float ridge(float x){return exp(-x*x);}
 vec3 wakePoint(vec3 site,out vec4 breaker,out float lateral){
  vec3 P=site;
  float aft=max(0.,P.z-.55*motion.x);
  // Ahead of the keel the wake is zero and route[0] is the hull.
  // Keep the identical displaced grid without two indexed fetches.
  float row=min(27.999,aft*4.);
  int j=int(row);
  vec2 past=aft<=0.?route[0]:mix(route[j],route[j+1],fract(row));
  float turn=past.x-course;
  float drift=max(.026,aft*.89);
  float lag=turn*motion.y;
  float follow=lag*drift*inversesqrt(drift*drift+lag*lag);
  float centre=vessel+follow+motion.z*min(P.z,1.18);
  float moving=(1.-moored)*motion.w;
  // Follow the hull and avoid stretching the cells near either gunwale.
  P.x+=centre*(1.-smoothstep(4.3,21.,abs(site.x)))*(1.-moored);
  float z=P.z-travel;
  P.y=.036*sin(z*1.7+t+P.x*.8)+.03*cos(P.x*1.4-t+z*.55)+.015*sin(4.*P.x+z*3.+1.3*t);
  float dx=P.x-centre;
  float side=sign(dx);
  float wet=moving*past.y*smoothstep(-.81,.29,P.z)*(1.-smoothstep(3.6,6.55,P.z));
  float width=.132+.044*aft;
  float R=.647*motion.x+.13*clamp(P.z,-.7,.82)+aft*.464;
  float line=abs(dx)-R;
  float slope=0.;
  if(wet>.0001 && abs(line)<2.9){
   float pulse=sin(7.1*z+t*2.36+side*1.52)+.62*cos(13.1*z+1.8*t+side*4.);
   line+=.018*pulse+.029*sin(2.96*z+side*2.3+t*1.17);
   float u=line/width;
   float shoulder=ridge(u*.79);
   float curl=ridge((u-.21)*1.93);
   float pool=ridge((u+1.31)*.81);
   float runnel=smoothstep(.66,1.34,P.z);
   float scale=wet*(.196+.019*pulse+.04*runnel)/(1.+.134*aft);
   float outward=sin(line*14.3-aft*3.4+t*1.34+.36*pulse);
   float fan=outward*.42*smoothstep(.05,.31,line)*exp(-.85*max(line,0.));
   float fringe=ridge((u-1.61)*1.71)*(.149+.072*pulse);
   P.y+=scale*(.728*shoulder+.421*curl-.418*pool+.514*fan+fringe);
   slope=scale/width*(-.909*u*shoulder-3.14*(u-.21)*curl+.55*(u+1.31)*pool-5.84*(u-1.61)*fringe);
   P.x+=side*scale*(.241*curl+.19*shoulder);
   line+=scale*(.241*curl+.19*shoulder);
  }
  if(moored<.5&&P.z>.05&&P.z<1.61){
   vec3 heel=P.x<vessel?heelContact[0]:heelContact[1];
   vec2 d=(P.xz-heel.xz)*vec2(1.,.88);
   float bridge=1.-smoothstep(.0014,.042,dot(d,d));
   P.y+=max(0.,heel.y+.023-P.y)*bridge;
  }
  breaker=vec4(line,side,slope,wet);lateral=dx;
  return P;
 }
`;
const water=new T.ShaderMaterial({uniforms:{lattice:{value:waterField},glassFeet:{value:glassFeet},heelContact:{value:heelContact},reflectSpan:{value:1},stillWater:{value:1},logWidth:{value:new Float32Array(14)},quayShade:{value:1},motion:{value:new T.Vector4(1,1,0,0)},route:{value:trailRows},course:{value:0},t:{value:0},travel:{value:0},banks:{value:pathsOfLight},buds:{value:petalPaths},windowPaths:{value:windowPaths},sweepLens,sillShade,windowLight,pierGlow:{value:pierGlow},quayMap:{value:quayMap},wharf:{value:wharf},beadRings:{value:beadRings},refl:{value:reflection.texture},size:{value:new T.Vector2},moon:{value:.78},lamp:{value:new T.Vector2},moored:{value:0},vessel:{value:0},dome:{value:0}},
 vertexShader:wakeProfile+`varying vec3 P;varying vec4 breaker;varying float lateral;
 void main(){P=wakePoint(position,breaker,lateral);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,
 fragmentShader:`varying vec3 P;varying vec4 breaker;varying float lateral;uniform float logWidth[14],quayShade;uniform float stillWater,t,travel,moon,vessel,dome,moored;uniform vec4 waterLight[3];uniform vec3 festivalHue[3];uniform vec4 banks[6];uniform vec2 buds[6];uniform vec3 petals;uniform vec4 glassFeet,windowPaths[4];uniform float sweepLens,sillShade,windowLight;uniform vec3 heelContact[2];uniform vec3 pierGlow[6];uniform vec4 quayMap[2],wharf,beadRings[8];uniform vec4 echoKnocks[8];uniform vec2 tide;uniform sampler2D refl,fishView;uniform vec4 fishRect;uniform vec4 splashSpot;uniform vec2 glassSize;uniform float depthFish;uniform vec3 fishLocation;uniform vec2 lamp,size;
 uniform sampler2D lattice;uniform float reflectSpan;
 float n(vec2 p){vec2 u=fract(p);u=u*u*(3.-2.*u);return texture2D(lattice,(floor(p)+u+.5)*vec2(1./512.,1./1024.)).r;}
 void main(){
 vec2 s=gl_FragCoord.xy/size,uv=vec2(P.x,P.z-travel);
 // Broad swells turn the small bright facets together. Advection only
 // touches the normal field, never the world-space pickup or ring positions.
 // Widen the swells sideways. Reserve the short crests for disturbed water.
 uv.x*=.571;
 uv.y+=.023*sin(2.03*uv.x+uv.y*1.07+.59*t)+.012*cos(4.12*uv.x-1.97*uv.y-t*.74);
 float d=max(0.,-P.z),a=n(uv*vec2(1.46,3.76)+t*.53)*.6+n(uv*vec2(3.3,11.7)-t*.49)*.4,b=n(uv*vec2(.49,2.4)+t*.32);
 float k=.65*a+.35*b;
 uv.y+=.051*(a-.5)+.011*sin(10.7*uv.x+3.7*uv.y+t*1.79);
 float small=n(uv*vec2(5.89,18.76)+t*.39);
 float rib=n(uv*vec2(2.29,14.31)+vec2(t*.5,t*1.05));
 float stria=n(uv*vec2(7.71,36.3)-vec2(t*.26,t*.47));
 a=mix(a,small,.19)+.26*(rib-.5);
 k+=.18*(rib-.5);
 vec2 offset=(vec2(k,b*.44+a*.56)-.5)*vec2(.014,.136)/(1.+d*.073);
 offset+=vec2(.018*breaker.y,-.085)*breaker.z;
 // Keep a given reflection angle when zooming into the fibres in
 // front of the water. Short cross-ripples interrupt long vertical edges.
 offset.x+=((rib-.5)*.017+(stria-.5)*.011)/(1.+.073*d);
 offset*=reflectSpan;
 vec2 q=vec2(s.x,1.-s.y)+offset;
 // Bilinear taps preserve the weighted centre of the reflected wave.
 vec3 echo=texture2D(refl,q+offset*.084).rgb*.815+texture2D(refl,q-offset*.51).rgb*.185;
 vec3 col=mix(vec3(.001,.006,.012),vec3(.005,.026,.051),k*k);
 float gold=max(echo.r-echo.b*.92,0.);
 float fleck=smoothstep(.531,.872,.7*rib+.17*stria+.13*a);
 float grazing=1.-smoothstep(.036,.57,abs(normalize(cameraPosition-P).y));
 float smoothSea=.38+.62*smoothstep(.22,.72,.57*small+.43*stria);
 col+=echo*vec3(.68,.77,.85)*(.035+.061*a+.196*fleck)*(.51+.63*grazing);
 col+=vec3(.008,.054,.103)*(.23+.49*a)*grazing;
 // Skylight reflected on the flanks of the long waves, falling to
 // ink in the troughs under the boat. Keep the wave crests silver.
 float bankTint=smoothstep(.12,.74,.61*a+.39*b);
 col+=vec3(.0001,.009,.016)*bankTint*(.23+.95*grazing);
 col*=vec3(.805,1.107,1.154);
 col+=vec3(1.,.65,.26)*gold*fleck*fleck*1.46*smoothSea;
 float streak=smoothstep(.64,.94,rib)*smoothstep(.38,.79,small);
 col+=vec3(.019,.063,.109)*streak*(.17+.53*b)/(1.+.155*d);
 float facet=smoothstep(.565,.763,.5*rib+.29*small+.21*a);
 float sheen=facet*facet*(.43+.57*stria);
 col+=vec3(.003,.015,.026)*(.36+.64*b)+vec3(.012,.041,.078)*sheen;
 vec2 torch=(P.xz-lamp);
 float tint=exp(-abs(torch.y-5.4)*.157);
 // Project all six pier lamps through the moving globe. The ripples
 // change their apparent width, but the top stays at the waterline.
 float ripple=smoothstep(.556,.812,.56*rib+.24*stria+.20*a);
 float broken=smoothstep(.43,.864,.52*small+.32*stria+.16*a);
 float flash=smoothstep(.62,.926,.49*small+.35*rib+.16*stria);
 // A second family of capillary waves crosses the long swells.
 // Keep a short, narrow slope lobe at a distance and fade the finest
 // bands below a pixel. The phase moves with the water, not the camera.
 vec2 glintUV=uv*vec2(7.69,49.)+vec2(t*.48,t*1.77)+vec2(1.46*rib,.72*a);
 float resolve=1.-smoothstep(.32,1.82,fwidth(glintUV.y));
 float fine=n(glintUV);
 float thread=mix(stria,.72*fine+.28*stria,resolve);
 float chip=smoothstep(.31,.661,thread+.29*(rib-.5));
 float grain=smoothstep(.536,.797,.55*thread+.19*small+.26*rib);
 float ribbon=smoothstep(.41,.76,.62*stria+.38*rib);
 float rippleBand=smoothstep(.288,.742,.68*b+.32*a);
 float sparks=grain*grain*(.49+.54*resolve)*(.41+.75*rippleBand);
 float fire=.009+.116*fleck+.23*sheen+.39*broken*fleck+.73*flash;
 fire*=.44+.74*chip;
 fire+=2.91*sparks+.92*ribbon*chip*fleck+.13*rippleBand*smoothstep(.43,.91,rib);
 col*=vec3(.709,.787,.87)*(.68+.31*chip)*(.61+.39*rippleBand);
 col+=vec3(.034,.061,.109)*sparks*(.31+.66*grazing);
 // Groups of capillaries ride broad, slow swells. Keep long
 // reflections apart, even as the hull slips between their paths.
 float openSlope=smoothstep(.315,.688,.63*b+.37*k);
 float seam=smoothstep(.32,.78,.55*rib+.29*thread+.16*small);
 float crest=(.094+1.09*openSlope)*(.24+.84*seam);
 float glimmer=(.021+.554*fire+.533*sparks+.166*flash)*crest;
 // Limit the shoulder of the brightest waves so the tips stay amber.
 glimmer/=1.+.357*glimmer;
 col=mix(col,vec3(.0037,.0187,.035)+col*.28,.54*(1.-openSlope));
 float screenX=(s.x-.5)*size.x/size.y;
 #ifndef AT_SEA
 if(wharf.x>.001 && moored<.5){
  float lamplight=0.;
  for(int i=0;i<6;i++){
   vec3 pt=pierGlow[i];
   float y=(pt.y-s.y)*sweepLens;
   float halfWidth=.013+.106*max(y,0.);
   float h=(screenX-pt.x)*sweepLens+halfWidth*((b-.5)*1.16+.78*(small-.5)+.61*(a-.5))+.008*breaker.z*breaker.y;
   float tail=1./(1.+h*h/(halfWidth*halfWidth));
   float run=i==1?.304:i==4?.209:.137;
   float fade=smoothstep(-.012,.008,y)*(1.-smoothstep(run*.39,run,y));
   lamplight+=tail*tail*fade*pt.z;
  }
  col+=vec3(1.,.433,.071)*lamplight*(glimmer+.017*small)*3.09*wharf.x*(.81+.23*dome)
   *(.42+.58*smoothstep(.12,.28,s.y));
 #ifndef IN_PORT
  float pool=exp(-abs(abs(torch.x+(a-.5)*.77)-4.09/max(.48,wharf.w))*4.31);
  col+=vec3(.31,.68,.92)*pool*tint*(.042+.58*fleck*fleck*crest)*dome;
 #endif
  // A turquoise streak falls from each lip of the glass. Window
  // light sits just inside it and breaks on a different slope.
  float axis=.5*(pierGlow[0].x+pierGlow[5].x);
 #ifndef IN_PORT
  vec2 root=screenX<axis?glassFeet.xy:glassFeet.zw;
  float below=(root.y-s.y)*sweepLens;
  float tail=clamp(below,0.,.36);
  float width=.012+.094*tail;
  float arc=(screenX-root.x)*sweepLens-sign(root.x-axis)*tail*.118;
  float side=arc+width*(.96*(a-.5)+1.38*(b-.5)+.71*(small-.5));
  float image=width*width/(width*width+side*side);
  float edge=smoothstep(-.006,.019,below)*(1.-smoothstep(.139,.338,below))*wharf.x*dome;
  float glint=smoothstep(.36,.78,.64*thread+.36*rib);
  float flake=glint*glint*(.34+.86*flash+.64*openSlope);
  float silver=.26*glimmer+.36*sparks+.73*flake;
  col+=vec3(.063,.53,.722)*image*edge*(.019+.112*seam+.072*crest+.113*glimmer);
  col+=vec3(.689,.905,1.)*edge*silver*image*image*(.65+.48*chip);
 #endif
  // Keep the apparent length of each path under a change of lens.
  // A broad amber base, compact gold scales and a few white points
  // ride the same swells. The troughs leave gaps even at full light.
  bool west=screenX<axis;
  vec4 pane=west?windowPaths[0]:windowPaths[2];
  vec4 inner=west?windowPaths[1]:windowPaths[3];
  float belowPane=(pane.y-s.y)*sweepLens;
  float pathLength=west?.395:.356;
  float wash=clamp(belowPane,0.,.37);
  float span=min(.045,.003+.591*pane.z)+.072*wash;
  float offsetPane=(screenX-pane.x)*sweepLens;
  if(belowPane>-.019&&belowPane<pathLength&&abs(offsetPane)<4.25*span){
   float slant=.84*(b-.5)+.63*(a-.5)+.36*(small-.5);
   float across=offsetPane/span+slant+(west?-.036:.042)+.21*(rib-.5);
   float paneShape=1./(1.+across*across);
   float glintMask=smoothstep(.326,.73,.41*thread+.39*rib+.2*small);
   float slopeLight=smoothstep(.281,.77,.54*b+.29*a+.17*stria);
   float crestBand=.19+.81*slopeLight;
   float flares=glintMask*glintMask*crestBand*(.48+.74*chip);
   // A crossing wave shears the broad path into short glints. Reduce
   // fine contrast where an individual wave is smaller than a pixel.
   float chop=n(uv*vec2(20.17,19.91)+vec2(-.51*t+.95*b,.313*t+1.14*small));
   float scaleLight=smoothstep(.31,.74,.615*chop+.185*stria+.2*small);
   float wavePatch=mix(.48,.057+1.048*scaleLight,.73+.27*resolve);
   float lane=smoothstep(-.014,.042,belowPane)*(1.-smoothstep(.166,pathLength,belowPane));
   // When the cat lifts her head she interrupts one part of the lamp.
   float shade=west?0.:sillShade*(1.-smoothstep(.19,.59,abs(across-.329)));
   float shine=lane*paneShape*wharf.x*pane.w*windowLight*(1.-.67*shade);
   vec3 amber=vec3(.97,.417,.077)*(.009+.048*crestBand*chip+.029*seam);
   vec3 liquid=vec3(1.,.472,.103)*(1.28*glimmer+1.73*flares+.081*seam*crestBand);
   vec3 pin=vec3(1.41,1.05,.578)*sparks*(.241+.79*glintMask)*crestBand;
   col+=shine*(amber+paneShape*(.073+1.24*wavePatch)*(liquid+pin));
  }
  float distanceDown=(inner.y-s.y)*sweepLens;
  float inside=.006+.39*inner.z+.038*max(.0,distanceDown);
  float slit=(screenX-inner.x)*sweepLens+(.95*(small-.5)+.93*(b-.5))*inside;
  float honey=inside*inside/(inside*inside+slit*slit);
  float farSide=smoothstep(-.014,.021,distanceDown)*(1.-smoothstep(.047,.157,distanceDown));
  col+=vec3(1.,.435,.073)*windowLight*farSide*inner.w*honey*honey*wharf.x*(.014+.88*glimmer+.083*seam*seam);
 #ifndef IN_PORT
  col+=vec3(.002,.016,.023)*dome*edge*image;
 #endif
 }
 #endif
 float spark=smoothstep(.774,.98,a);
 col+=vec3(.074,.151,.274)*spark*(.45+.55*b);
 col+=vec3(.039,.104,.143)*exp(-abs(s.x-moon+(a-.5)*.19)*26.)*smoothstep(.5,.84,a)*smoothstep(1.,14.,d);
 // A distant lantern casts a path across the facets of the nearer water.
 if(moored<.5){
  float fromShore=0.,dew=0.;
  if(abs(P.x)>4.9){
   for(int i=0;i<6;i++){
    vec2 off=P.xz-buds[i];
    if(banks[i].w>0.&&abs(off.x)<2.1&&abs(off.y)<3.6){
     off.x+=.28*(b-.5)+sign(P.x)*.27;
     off.y=(off.y-.34)*.47;
     dew+=exp(-4.7*length(off))*banks[i].w;
    }
   }
   col+=vec3(.019,.438,.479)*dew*(.23+.53*a+.48*fleck)*(1.+dot(petals,vec3(.67)));
   col+=vec3(.51,.206,.972)*dew*fire*(.28+petals.y);
  }

  for(int i=0;i<6;i++){
   vec4 light=banks[i];
   float y=light.y-s.y;
   float x=screenX-(light.x-.5)*size.x/size.y;
   if(light.w>0. && y>-.006 && y<.41 && abs(x)<.215+.89*y){
    // The projected lamp height sets both the width of its path
    // and the point at which isolated bright crests fade into deep water.
    float farLight=1.-smoothstep(.037,.081,light.z);
    float spread=.0042+.074*max(.0,y)+.081*light.z;
    spread*=1.+.28*(rib-.5)+.25*(a-.5);
    float f=x+spread*(1.18*(b-.5)+.76*(a-.5)+.43*(small-.5))+.011*breaker.z*breaker.y;
    float crossPath=spread*spread/(spread*spread+f*f);
    float vertical=exp(-abs(y-light.z*1.23)*((.707+.28*farLight*farLight)/(light.z+.031)));
    float brokenPath=.018+.044*chip+.193*seam*seam*(.22+.78*rippleBand);
    float flicker=mix(.018+.04*small,brokenPath,farLight);
    float distFade=1.-smoothstep(.037,.052,light.z);
    float core=(glimmer*(4.14-.18*farLight)+flicker)*(1.-.53*distFade);
    fromShore+=light.w*crossPath*vertical*(1.-smoothstep(.25,.397,y))*(.212+.788*crossPath)*core;
   }
  }
  col+=vec3(1.,.471,.102)*fromShore;
 }
 float lx=abs(P.x-lamp.x+(b-.5)*1.4);
 col+=vec3(.73,.365,.085)*exp(-lx*2.3-abs(P.z-lamp.y)*.227)*(.029+.51*ripple);
 col+=vec3(.39,.17,.04)*exp(-abs(P.x-vessel-.55+(b-.5)*.69)*3.-abs(P.z-1.)*.67)*(.024+.91*glimmer);
 // Small isolated silver points between the gold reflections.
 col+=vec3(.059,.097,.128)*sparks*sparks*openSlope*(.33+.53*b);
 #ifndef AT_SEA
 float rad=length(P.xz-lamp);
 // The contact circle sends the player's light across the existing wave field.
 #ifndef IN_PORT
 if(dome>.1 && moored<.5 && tide.y>.001 && rad<glassSize.x+9.){
  float path=rad-sqrt(max(.0,glassSize.x*glassSize.x-glassSize.y*glassSize.y))+(b-.5)*.29+.042*sin(P.x*3.+t)+(small-.5)*.076;
  float swell=0.;
  for(int j=0;j<8;j++){
   float age=t-echoKnocks[j].w;
   if(age>.04 && age<1.84){
    float d=path-(age-.04)*5.04;
    swell+=smoothstep(.04,.19,age)*(1.-smoothstep(.68,1.84,age))*
     (.42*exp(-abs(d)*3.1)+exp(-abs(d)*27.)+.35*exp(-abs(d+.27)*21.));
   }
  }
  float wake=abs(path-tide.x*5.62);
  float reply=smoothstep(0.,.115,tide.x)*(1.-smoothstep(.68,1.61,tide.x))*(exp(-wake*24.)+.4*exp(-wake*2.6));
  vec3 radiance=vec3(1.,.53,.122)*swell+vec3(.33,.884,.995)*reply;
  col+=radiance*tide.y*(.16+.74*fleck+.84*ripple+.31*smoothstep(.73,.9,small));
 }
 #endif
 // Light falls through the gaps between the piles. Work in dock
 // coordinates, so that the old iron bands and their image meet at the tide.
 if(wharf.x>.001 && moored<.5){
  vec4 w=quayMap[int(step(lamp.x,P.x))];
  vec2 rel=P.xz-w.xy;
  vec2 pier=vec2(dot(rel,w.zw),dot(rel,vec2(-w.w,w.z)));
  float reach=abs(pier.x);
  if(reach<2.18&&pier.y>-.39&&pier.y<3.65){
   // Resolve each piling in the moving frame of the quay. Longer waves
   // carry its shadow, short ripples tear thin slivers of gold through it.
   float ahead=max(0.,pier.y);
   float spread=smoothstep(.04,2.8,ahead);
   float drift=(.067+.39*spread)*(b-.5)+(.041+.23*spread)*(rib-.5)+.086*spread*(stria-.5);
   float localX=pier.x+drift;
   float ix=clamp(floor(localX/.49+.5),-3.,3.);
   float centre=P.x<lamp.x?0.:-1.;
   float trunk=abs(ix-centre)<.1?1.:0.;
   float outer=step(2.9,abs(ix));
   float radius=logWidth[int(ix+3.)+(P.x<lamp.x?0:7)];
   float dx=localX-.49*ix;
   float edge=length(vec2(dx,pier.y))-radius;
   float rim=exp(-47.*abs(edge-.016));
   float wave=.5+.5*cos(38.*edge-3.14*t+2.4*b);
   float wash=.23*exp(-7.*abs(edge-.077))*wave*wave;
   float fringe=abs(dx)/max(.038,radius+.028*spread);
   float line=1.-smoothstep(.49,1.24,fringe);
   float beneath=exp(-2.7*abs(pier.y));
   float mask=(1.-smoothstep(1.72,3.6,ahead))*wharf.x*quayShade*
              (1.-smoothstep(1.68,2.16,reach))*smoothstep(-.38,-.16,pier.y);
   float wick=exp(-1.94*abs(localX-.49*centre));
   float split=smoothstep(.32,.76,.46*small+.28*rib+.26*thread);
   float post=line*exp(-.26*ahead)*(.95-.57*split);
   col*=1.-mask*min(.94,.71*beneath+.91*post);
   col+=mask*vec3(.005,.013,.025)*(.61+.42*split);
   col+=mask*(vec3(.099,.181,.21)+vec3(.76,.327,.061)*wick)*(rim+wash)*(.17+.68*chip+.56*sparks);
   float rimLight=exp(-3.91*abs(fringe-.97));
   col+=mask*vec3(.117,.182,.238)*split*(.024+.147*rimLight)*(.44+.56*chip);
   col+=vec3(1.,.493,.16)*mask*(wick+.12*outer)*exp(-.73*ahead)*
        (.048+.57*split)*(.17+2.44*grain*grain+.71*flash)*(.22+.45*rimLight+.54*trunk);
  }
  // Each burst leaves its own broken path. The skyline occludes
  // the top of it. Only water facets facing the shell catch its colour.
  for(int j=0;j<3;j++){
   vec4 loc=waterLight[j];
   if(loc.w>.001){
    float y=loc.y-s.y;
    float dx=screenX-loc.x+.064*(b-.5)+.039*(a-.5)+.022*(small-.5);
    float streak=exp(-abs(dx)*14.8)*smoothstep(.0,.15,y)*(1.-smoothstep(.22,.579,y));
    col+=streak*festivalHue[j]*loc.w*(.097+1.3*fire+.68*grain);
   }
  }
  // Three soft bell waves scatter, then vanish in the wake.
  if(wharf.y>.0 && wharf.y<2.96&&abs((P.z-lamp.y)*wharf.w-1.13)<6.9){
   float dist=length((P.xz-lamp)*wharf.w-vec2(0.,1.13));
   float band=0.;
   for(int j=0;j<3;j++){
    float age=(wharf.y-.38*float(j))/2.18;
    if(age<=0.||age>=1.)continue;
    float r=dist-(.17+age*4.7)+.084*(b-.5)+.024*(a-.5);
    float fall=smoothstep(.0,.08,age)*(1.-smoothstep(.31,1.,age));
    band+=fall*(.51*exp(-45.*abs(r))+.162*exp(-19.*abs(r+.106))+.094*exp(-5.4*abs(r)));
   }
   col+=wharf.x*vec3(1.,.565,.169)*band*(.26+.51*chip+.64*fleck+.87*ribbon*grain);
  }
  // One cold and one golden edge for each bead. Keep them local to the drip.
  if(wharf.z>.5&&abs(pier.y)<1.15){
   float glint=0.,silver=0.;
   for(int i=0;i<8;i++){
    if(float(i)>=wharf.z)break;
    vec4 tap=beadRings[i];
    float age=tap.z;
    float r=length(P.xz-tap.xy)+.019*(b-.5);
    float front=r-(.058+1.67*age);
    float fade=(1.-smoothstep(.14,.84,age))*tap.w;
    glint+=fade*(exp(-37.*abs(front))+.39*exp(-40.*abs(front+.166)));
    silver+=fade*(exp(-19.*abs(front-.051))+.87*exp(-11.*r-10.*age));
   }
   col+=wharf.x*(vec3(1.,.68,.31)*glint+vec3(.075,.46,.694)*silver)*(.374+.713*ribbon+.53*sparks);
  }
 }
 #endif
 // Short capillary rings following launch and re-entry. The same ripples
 // that scatter the lamps break the crest at the edge of each ring.
 if(splashSpot.w>.001&&splashSpot.z>=0.&&splashSpot.z<1.29&&abs(P.z-splashSpot.y)<3.7){
  vec2 delta=P.xz-splashSpot.xy;
  delta.y*=.914;
  float front=length(delta)+.061*(b-.5)+.04*(small-.5)-splashSpot.z*1.62;
  float r=0.;
  for(int i=0;i<3;i++){
   float j=float(i),age=splashSpot.z-.133*j;
   float dist=front+.216*j-.085;
   r+=smoothstep(.0,.126,age)*(1.-smoothstep(.07,1.06,age))*
     (exp(-abs(dist)*42.)+.17*exp(-abs(dist)*8.))/(1.+.51*j);
  }
  col+=vec3(.142,.488,.704)*r*splashSpot.w*(.16+.69*a+.83*fleck);
 }
 #ifndef AT_SEA
 #ifndef IN_PORT
 if(dome>.01&&moored<.5&&glassSize.x>.2&&rad<glassSize.x+7.){
  // Intersection of the scaled sphere with this fragment of the sea.
  float cy=glassSize.y-P.y;
  float base=sqrt(max(.0,glassSize.x*glassSize.x-cy*cy));
  float h=rad-base+.062*(b-.5)+.021*(stria-.5);
  float foot=exp(-abs(h-.037)*9.);
  float fringe=exp(-abs(h-.16)*3.31);
  float beads=smoothstep(.43,.81,.33*stria+.45*rib+.22*small);
  float pulse=pow(.5+.5*cos(16.42*h-2.68*t+1.83*b+.46*stria),7.);
  float wide=exp(-abs(h-.45)*1.6)*smoothstep(-.08,.24,h);
  float cosine=abs(torch.x)/max(.2,rad);
  float glint=.067+.18*smoothstep(.0,.52,cosine)+.753*cosine*cosine;
  float bank=fringe*(.052+.13*beads)+.39*foot*(.28+beads)+wide*pulse*(.06+.43*beads);
  float crestLight=0.;
  if(abs(h)<1.72&&cosine>.53){
   // The line facing shore breaks up into short tangential shards.
   float lick=n(uv*vec2(4.14,19.7)+vec2(.74*t,1.15*t)+vec2(b,1.3*a));
   float facetLight=smoothstep(.417,.8,.28*thread+.29*lick+.28*rib+.15*stria);
   float lip=abs(h-.061-.27*(lick-.5)-.14*(small-.5));
   float skim=exp(-12.7*lip);
   float tip=smoothstep(.53,.947,cosine);
   float spray=exp(-abs(h-.39)*2.45)*smoothstep(-.05,.18,h);
   crestLight=tip*((.34+1.46*facetLight)*skim+facetLight*facetLight*(.57*fringe+1.29*spray));
   bank*=1.-.51*tip*(1.-lick);
  }
  col*=1.-.42*fringe*dome;
  col+=dome*vec3(.05,.509,.661)*glint*bank;
  col+=dome*vec3(.283,.78,.957)*foot*beads*beads*(.13+.87*glint);
  col+=dome*vec3(.487,.873,1.)*crestLight;
  // A small path of gold on the water under the swinging bell. Only
  // the steepest facets show it between the two lines of pilings.
  float ratio=wharf.w;
  vec2 bay=vec2(torch.x+(a-.5)*.63+(b-.5)*.42,torch.y)*ratio;
  float chink=1.-smoothstep(.018,.43,abs(bay.x));
  float reachLight=smoothstep(.9,1.62,bay.y)*(1.-smoothstep(3.76,5.67,bay.y));
  col+=vec3(.86,.409,.093)*chink*reachLight*(.013+.063*chip+.97*grain*grain+.38*flash)*(.52+.83*openSlope)*dome;
 }
 #endif
 #endif
 col*=1.-.86*(1.-smoothstep(.35,1.18,length(vec2(P.x-vessel,.63*P.z))));
 if(moored<.5){
  if(P.z>.05&&P.z<1.61){
   vec3 heel=P.x<vessel?heelContact[0]:heelContact[1];
   float rim=length((P.xz-heel.xz)*vec2(1.,.74));
   float lip=exp(-abs(rim-.075-.041*(rib-.5))*38.);
   col*=.58+.42*smoothstep(.025,.24,rim);
   col+=mix(vec3(.41,.86,.97),vec3(.987,.703,.41),step(vessel,P.x)*.59)*lip*(.036+.33*seam+.36*sheen)*(.32+.68*chip);
  }
  // A low contact wave remains after the wake has come to rest.
  vec2 hullP=P.xz-vec2(vessel,0.);
  float stern=length(vec2(abs(hullP.x)-.633,(hullP.y-.54)*.726));
  float ring=abs(stern-.391-.075*sin(3.34*t+1.6*hullP.y)-.058*(small-.5));
  col+=vec3(.086,.214,.255)*exp(-19.*ring)*(.037+.73*sheen+.17*fleck);
  // The keel smooths the short waves between the shoulders. The broken
  // amber streaks ride the same delayed course as the two crests.
  float sternMask=stillWater*smoothstep(.36,1.15,P.z)*(1.-smoothstep(3.65,6.24,P.z));
  float pool=sternMask*(1.-smoothstep(-.55,-.076,breaker.x))*(.33+.67*min(1.,breaker.w*1.51));
  if(pool>.001){
   float flecks=n(uv*vec2(17.,109.)+vec2(t*.41,t*1.3)+vec2(1.92*small,.86*rib));
   float shimmer=smoothstep(.47,.82,.53*flecks+.27*thread+.2*rib)*(.38+.89*rippleBand);
   float wobble=(.15+.045*P.z)*(.68*(small-.5)+.57*(b-.5)+1.12*(a-.5));
   float torchX=lateral+wobble;
   float twins=exp(-7.8*abs(torchX-.54))+.84*exp(-8.4*abs(torchX+.465));
   col=mix(col,col*vec3(.207,.27,.372)+vec3(.003,.006,.014),pool);
   col+=pool*vec3(1.,.485,.14)*twins*(.013+.059*broken+2.23*shimmer*shimmer+.243*flash)*(.24+.76*smoothstep(1.014,1.827,P.z));
  }
 #ifndef IN_PORT
  if(breaker.w>.001 && abs(breaker.x)<1.25+.19*max(P.z,0.)){
   // Light breaks on the outward face, with a dark return under the lip.
   float aft=max(0.,P.z-.55);
   float crestWidth=.112+.038*aft;
   vec2 foamUV=vec2(breaker.x,P.z-travel-t*.52);
   float froth=n(foamUV*vec2(18.,8.)+vec2(1.33*b,.61*a));
   float film=n(foamUV*vec2(73.,38.)+froth*.99);
   float u=(breaker.x+.047*(small-.5)+.023*(film-.5))/crestWidth;
   float pulse=.63*stria+.37*froth;
   // A cap curls across the slope, leaving islands of tiny bubbles
   // and a second, much thinner outward ripple.
   float crestU=u-.69+.33*(b-.5)+.56*(froth-.5);
   float ridge=exp(-3.68*abs(crestU));
   float ripple2=exp(-3.9*abs(crestU-1.24+.21*stria));
   float frosted=smoothstep(.265,.688,pulse)*(.29+.87*film);
   float lace=smoothstep(.18,.49,abs(film-.53)+.17*stria);
   float edge=exp(-abs(u-.37)*1.51);
   float roll=exp(-u*u*.47);
   float aerated=smoothstep(.39,.87,.42*film+.38*froth+.2*stria);
   float glitter=smoothstep(.647,.857,.67*film+.33*froth);
   float lip=smoothstep(.27,.89,-breaker.z);
   float lift=max(0.,breaker.z);
   float cap=breaker.w/((1.+.291*aft)*(1.+.404*smoothstep(.56,1.09,breaker.w)));
   // The keel shades the returning slope from the lights astern.
   col*=1.-.42*cap*(1.-smoothstep(-.52,.06,breaker.x))*(1.-pool);
   col*=1.-min(.79,cap*(.72*roll+.47*exp(-abs(u+1.34))));
   col+=cap*vec3(.012,.171,.224)*roll*(.117+.69*aerated+.56*lift);
   // Soft blue-green below the crest, with a thin overhanging
   // sheet of white. The heel of the sheet is shaded from the sky.
   float collar=crestU+.51+.17*(film-.5);
   float foamAge=smoothstep(.47,3.12,P.z);
   float rolloff=.26+.74*exp(-1.47*aft);
   float scum=n(foamUV*vec2(111.,57.)+vec2(1.64*froth,1.21*film));
   float knots=smoothstep(.37,.737,.62*froth+.38*film);
   float bubbles=smoothstep(.42,.84,.55*scum+.23*film+.22*stria);
   float tear=smoothstep(.17,.79,film+.39*(froth-.5));
   float fringe=exp(-5.9*abs(collar+.24*(froth-.5)));
   float speckle=tear*tear*(.192+1.247*bubbles);
   float frothLine=fringe*(.19+.18*lip+.96*knots+.87*speckle);
   float scatter=ridge*(.13+lace*.88)+.31*ripple2*(.13+.68*lace);
   float peel=exp(-abs(u-.18)*1.29);
   float split=peel*(.116+.63*lift+.51*lip);
   vec3 foamTint=mix(vec3(.372,.768,.94),vec3(1.286,1.145,.885),rolloff*(.42+.55*thread));
   col+=cap*foamTint*(.83*scatter*frosted+.964*frothLine*rolloff);
   col+=cap*vec3(.015,.198,.246)*(ridge*.569+roll*.31)*(.13+.83*aerated);
   col+=cap*vec3(.046,.293,.37)*lip*(.048+.55*aerated);
   col+=cap*vec3(.095,.471,.558)*edge*(.045+.836*aerated*aerated);
   col+=cap*vec3(.88,1.25,1.38)*speckle*split*(.28+.64*glitter);
   // Bright chips have a tiny dark edge, breaking apart on the return.
   float holes=smoothstep(.17,.376,abs(scum-.47))*(.1+.9*knots);
   col*=1.-.38*min(1.,split)*holes;
   col+=cap*vec3(.61,.993,1.18)*bubbles*bubbles*peel*(.38+.58*tear)*(.43+.34*foamAge);
   // The fine raised outer rim catches occasional distant windows.
   float tip=abs(u-1.14+.27*(froth-.5));
   float glint=exp(-12.*tip)*smoothstep(.196,.665,.57*froth+.43*stria);
   col+=cap*mix(vec3(1.37,1.08,.617),vec3(.54,.908,1.12),smoothstep(.52,2.4,aft))*glint;
   float wing=abs(u-.9)*.6;
   col+=cap*vec3(.033,.203,.261)*exp(-wing)*(.061+.83*glitter);
   float foamline=pow(.5+.5*cos(17.3*breaker.x-3.4*aft+t*1.34+.74*froth),6.);
   col+=cap*vec3(.14,.33,.484)*foamline*exp(-abs(u-.4)*.49)*(.012+.74*glitter+.103*a);
   col+=cap*vec3(1.,.662,.35)*exp(-abs(u-.74)*3.2)*(.06+.62*aerated)*exp(-2.5*aft);
  }
 #endif
 }else{col=mix(col,vec3(.011,.024,.055),smoothstep(11.,45.,abs(P.z))*.87);}
 // Short slivers of foam scatter across the broken water, between long troughs.
 float crossSea=n(vec2(uv.x*14.56,uv.y*26.1+t*1.6));
 float hot=pow(smoothstep(.63,.917,.57*crossSea+.43*stria),2.);
 col+=hot*openSlope*vec3(.045,.135,.222)*(.16+.444*a);
 col*=(.78+.33*smoothstep(.19,.77,b))*(.69+.31*smoothstep(.12,.54,.62*a+.38*small));
 col=mix(col,vec3(.003,.019,.037),smoothstep(12.,50.,d)*.94);
 if(depthFish>.001){
  vec2 bent=s+vec2(.00125*(b-.5),.0034*(a-.5));
  vec2 local=(bent-fishRect.xy)/fishRect.zw;
  if(all(greaterThan(local,vec2(0.)))&&all(lessThan(local,vec2(1.)))){
   vec2 tap=vec2(.0012,.0009);
   vec4 fish=texture2D(fishView,local)*.5+.25*(texture2D(fishView,local+tap)+texture2D(fishView,local-tap));
   float nearFish=exp(-2.26*length(P.xz-fishLocation.xz));
   float shimmer=.88+.12*sin(17.*P.x+9.*P.z+t+3.*b);
   col+=vec3(.008,.148,.219)*nearFish*(.29+.72*a)*depthFish;
   col=col*(1.-fish.a*.837*depthFish)+fish.rgb*vec3(.59,1.032,1.212)*depthFish*shimmer;
  }
 }
 gl_FragColor=vec4(col,.968);}`});
// Share every time, fish, wake and lighting uniform. Only the shader
// for the stretch between pickups omits the hidden harbour and shell.
const offshore=new T.ShaderMaterial({uniforms:water.uniforms,defines:{AT_SEA:1},
 vertexShader:water.vertexShader,fragmentShader:water.fragmentShader});
// Use this variant only when both the shell and the bow wave have faded fully.
const sheltered=new T.ShaderMaterial({uniforms:water.uniforms,defines:{IN_PORT:1},
 vertexShader:water.vertexShader,fragmentShader:water.fragmentShader});
const sea=mesh(S,waterMesh(),water,0,0,-52);
sea.renderOrder=80;
const full=new T.WebGLRenderTarget(8,8),half=new T.WebGLRenderTarget(8,8,{depthBuffer:false}),blur=new T.WebGLRenderTarget(8,8,{depthBuffer:false});
const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
function pass(uniforms,body){return new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position,1.);}`,fragmentShader:'varying vec2 v;'+body})}
const glow=pass({src:{value:full.texture},dir:{value:new T.Vector2},cut:{value:1}},`
uniform sampler2D src;uniform vec2 dir;uniform float cut;
void main(){vec3 a=vec3(0.);float f=0.;
 if(cut<.5){
  // Combine adjacent weights in each bilinear tap of the vertical blur.
  a=texture2D(src,v).rgb*1.07504040;f=6.87039996;
  a+=1.74208386*(texture2D(src,v+dir*1.44754889).rgb+texture2D(src,v-dir*1.44754889).rgb);
  a+=0.89422010*(texture2D(src,v+dir*3.38253432).rgb+texture2D(src,v-dir*3.38253432).rgb);
  a+=0.26137582*(texture2D(src,v+dir*5.29035793).rgb+texture2D(src,v-dir*5.29035793).rgb);
 }else{
  for(int i=-6;i<=6;i++){
   float k=float(i);float w=exp(-k*k*.064);vec3 c=texture2D(src,v+k*dir).rgb;
   a+=c*w*smoothstep(.46,.98,max(c.r,max(c.g,c.b)));f+=w;
  }
 }
 gl_FragColor=vec4(a/f,1.);}`);
full.depthTexture=new T.DepthTexture(8,8,T.UnsignedIntType);
const finish=pass({catchlight:{value:new T.Vector4()},optics:{value:new T.Vector4(.931,1.465,1,1)},glass:{value:new T.Vector4()},viewSpan:{value:new T.Vector3()},focus:{value:new T.Vector2()},zbuf:{value:full.depthTexture},pitch:{value:new T.Vector2},src:{value:full.texture},bloom:{value:blur.texture},flash:{value:0}},`
uniform sampler2D src,bloom,zbuf;uniform float flash;uniform vec2 pitch,focus;uniform vec4 glass,optics,catchlight;uniform vec3 viewSpan;
// Pairs of opposite taps cancel the gradient of a sloping plane. The falloff
// limits shading to nearby surfaces, especially under eaves, earlobes and snow.
// Post targets have only level zero. Pixels disagree on whether to enter
// the depth filter, so never infer mip derivatives inside its loops.
vec4 baseLevel(sampler2D channel,vec2 point){
 #if __VERSION__ >= 300
  return textureLod(channel,point,0.);
 #else
  return texture2D(channel,point);
 #endif
}
float depthAt(vec2 uv){return .1/(1.-baseLevel(zbuf,uv).r*.99933333);}
float proximity(float z,vec2 offset,float radius){
 float d=(z-depthAt(v+offset))/radius;
 return sign(d)*smoothstep(.016,.29,abs(d))*(1.-smoothstep(.42,1.45,abs(d)));
}
float ambientShadow(float z,float defocus,float tag){
 #ifdef POCKET
 if(z>=24.||tag>.957&&tag<.978)return 1.;
 #else
 if(z>=38.)return 1.;
 #endif
 vec2 stride=vec2(pitch.x/pitch.y,1.);
 vec2 axis=vec2(.87,.49);float radius=clamp(z*.038,.22,.62);
 float k=0.;
 // On a defocused wall only the broad contact shadow can survive.
 // Water already carries piling and hull occlusion. A short kernel
 // is enough for the broader near-shore contact shadows.
 bool seaFragment=tag>.957&&tag<.978;
 bool farBehind=defocus>.72||seaFragment||z>22.;
 for(int i=0;i<5;i++){
  #ifdef POCKET
  if(i==2)break;
  float s=(float(i)+1.)*.43;
  #else
  if((farBehind&&i==3)||(seaFragment&&i==2))break;
  float s=(float(i)+1.)*(seaFragment?.5:farBehind?.33333333:.2);
   #endif
  vec2 ray=axis*stride*(.0028+.021*s*s);
  k+=proximity(z,ray,radius)+proximity(z,-ray,radius);
  axis=mat2(.362,.932,-.932,.362)*axis;
 }
  #ifdef POCKET
 return 1.-min(.39,.19*max(0.,k))*(1.-smoothstep(15.,24.,z));
 #endif
 return 1.-min(.46,(seaFragment?.225:farBehind?.1566667:.094)*max(0.,k))*(1.-smoothstep(26.,41.,z));
}
void main(){
 vec4 tex=texture2D(src,v);
 float surfaceDepth=depthAt(v);
 vec3 a=tex.rgb,b=texture2D(bloom,v).rgb;
 // Hair is tagged only in the offscreen alpha channel. Bound local contrast
 // by the centre luminance and ignore lights just outside the silhouette.
 if(tex.a<.91){
  vec4 left=texture2D(src,v-vec2(pitch.x,0.)),right=texture2D(src,v+vec2(pitch.x,0.));
  vec4 top=texture2D(src,v+vec2(0.,pitch.y)),bottom=texture2D(src,v-vec2(0.,pitch.y));
  vec3 high=(a-left.rgb)*(1.-left.a)+(a-right.rgb)*(1.-right.a)
           +(a-top.rgb)*(1.-top.a)+(a-bottom.rgb)*(1.-bottom.a);
  vec3 limit=.147*a+.0019;
  float sparkle=1.-.85*smoothstep(.27,.72,max(a.x,max(a.y,a.z)));
  // Isolated sub-pixel highlights soften into the coat while larger
  // locks keep their directional shading. No cross-silhouette sample.
  float glitter=smoothstep(.21,.76,length(high)/(.122+length(a)));
  float contrast=mix(.021*sparkle,-.131,glitter);
  #ifdef POCKET
  // Join isolated single-pixel tips only to other fur samples.
  // Smooth inside a lock while leaving the outline and wool untouched.
  contrast=mix(-.043,-.139,glitter);
  limit=.285*a+.0045;
  #endif
  a+=clamp(high*contrast,-limit,limit)*(1.-tex.a);
  b*=.91;
 }
 // Intersect the optical shell in view space. Exclude geometry in front of it.
 if(viewSpan.z>.001){
  vec3 rd=normalize(vec3((v-.5)*viewSpan.xy,-1.));
  // A compact diffraction cross at the actual point of incidence. Only
  // the point, not an entire layer of glass, spills over the silhouette.
  vec2 spark=(v-catchlight.xy)*viewSpan.xy*catchlight.z;
  if(dot(spark,spark)<.0225&&surfaceDepth+.02>catchlight.w){
   float taper=1.-smoothstep(.08,.15,length(spark));
   vec2 lens=mat2(.795,-.607,.607,.795)*spark;
   float cut=exp(-abs(lens.x)*337.-abs(lens.y)*34.);
   float sun=exp(-length(lens)*29.);
   float spike=exp(-abs(lens.x+.46*lens.y)*399.-abs(lens.y)*52.);
   float power=optics.w*viewSpan.z*taper;
   a+=vec3(1.,.674,.387)*(.22*cut+.061*spike+.184*sun)*power;
  }
  float q=dot(rd,glass.xyz);
  float disc=q*q+glass.w*glass.w-dot(glass.xyz,glass.xyz);
  if(disc>.0001 && q>.0){
   float front=q-sqrt(disc);
   if(front>0. && surfaceDepth+.018>-rd.z*front){
    float grazing=1.-clamp(sqrt(disc)/glass.w,0.,1.);
    // A hollow sphere. In units of its outer radius, trace the camera
    // ray from air into glass and from glass back into the hollow.
    // Map the second ray onto a shallow plane behind the inner wall.
    float cosine=clamp(sqrt(disc)/glass.w,0.,1.);
    float inside=optics.x;
    float impact2=1.-cosine*cosine;
    float critical=inside*inside-impact2;
    float visibility=clamp(viewSpan.z,0.,1.)*optics.z;
    if(cosine<.91 && visibility>.001){
     vec3 normal=(rd*front-glass.xyz)/glass.w;
     vec3 path=refract(rd,normal,1./optics.y);
     float mu=-dot(path,normal);
     float walk=mu-sqrt(max(0.,mu*mu+inside*inside-1.));
     vec3 wall=(normal+path*walk)/inside;
     vec3 through=refract(path,wall,optics.y);
     float transmit=smoothstep(.0005,.046,critical);
     // Below the critical angle a second, fainter image of the rim
     // remains. Never project a zero vector from total reflection.
     vec3 exitPoint=rd*front+glass.w*walk*path;
     vec3 screen=exitPoint+through*(.19*glass.w*transmit);
     vec2 straight=.5+exitPoint.xy/(-exitPoint.z*viewSpan.xy);
     vec2 image=.5+screen.xy/(max(.1,-screen.z)*viewSpan.xy);
     vec2 normalUV=(glass.xy/max(.1,-glass.z)/viewSpan.xy+.5-v);
     vec2 bend=(image-v)*visibility*(.31+.61*transmit);
     // Only transmitted light bends. Preserve sharp reflections
     // at the incident surface, particularly beyond the critical circle.
     float bright=max(max(a.r,a.g),a.b);
     float coating=1.-.96*smoothstep(.067,.56,bright);
     float fall=smoothstep(.09,.41,1.-cosine)*coating;
     vec2 uv=v+bend;
     float ok=step(-rd.z*front-.035,depthAt(uv));
     vec3 passed=baseLevel(src,uv).rgb;
     // Red and blue diverge over the broader shoulder of the shell.
     if(cosine<.61){
      vec2 prism=bend*(.047+.12*(1.-transmit));
      passed.r=baseLevel(src,uv-prism).r;
      passed.b=baseLevel(src,uv+prism).b;
     }
     a=mix(a,passed,ok*visibility*fall*(.138+.603*transmit));
     if(cosine<.47){
      vec2 ghost=mix(straight,v,.43)+normalUV*(.044+.13*abs(critical));
      float ghostMask=step(-rd.z*front-.035,depthAt(ghost));
      float reflectance=(.106+.111*(1.-transmit))*coating*smoothstep(.0,.078,.47-cosine);
      vec3 folded=baseLevel(src,ghost).rgb*vec3(.78,.91,1.);
      a=mix(a,folded,visibility*reflectance*ghostMask);
     }
    }
    a+=vec3(.006,.014,.027)*grazing*visibility;
   }
  }
 }
 // Circular defocus on distant surfaces. Do not sample the whiskers into the window.
 float blurRadius=smoothstep(.98,2.69,surfaceDepth-focus.x)*focus.y;
 if(blurRadius>.008 && tex.a>.905){
  vec3 sum=a;float total=1.;
  float phi=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  vec2 axis=vec2(cos(phi),sin(phi));
  // Use eleven points across the large circles. The small
  // transition into focus needs fewer positions for the same tap density.
  bool narrowDisc=blurRadius<.45;
  for(int j=0;j<11;j++){
   #ifdef POCKET
   if(j==5)break;
   vec2 circle=axis*sqrt((float(j)+.7)*.2);
   #else
   if(narrowDisc&&j==7)break;
   vec2 circle=axis*sqrt((float(j)+.7)*(narrowDisc?1./7.:1./11.));
    #endif
   vec2 uv=v+circle*vec2(pitch.x/pitch.y,1.)*.0071*blurRadius;
   vec3 col=baseLevel(src,uv).rgb;
   float w=smoothstep(.27,.95,depthAt(uv)-focus.x)*(.76+1.27*max(col.x,col.z));
   sum+=col*w;total+=w;
   axis=mat2(-.737,.676,-.676,-.737)*axis;
  }
  a=mix(a,sum/total,smoothstep(.012,.21,blurRadius));
  a*=1.-.19*blurRadius;
  b*=1.-.44*blurRadius;
 }
 #ifdef POCKET
 // A small, bounded local contrast boost in the focal plane only. Keep it
 // off water, deep sky and out-of-focus lamps. Never create new highlights.
 if(surfaceDepth<32.&&blurRadius<.008&&tex.a>.99){
  vec2 e=pitch*.93;
  vec3 n=texture2D(src,v+vec2(0.,e.y)).rgb;
  vec3 s=texture2D(src,v-vec2(0.,e.y)).rgb;
  vec3 l=texture2D(src,v-vec2(e.x,0.)).rgb;
  vec3 r=texture2D(src,v+vec2(e.x,0.)).rgb;
  vec3 fine=a-(n+s+l+r)*.25;
  vec3 cap=.18*a+.0017;
  a+=clamp(.435*fine,-cap,cap);
  b*=.91;
 }
 #endif
 float bright=max(a.r,max(a.g,a.b));
 if(bright<.91&&surfaceDepth<38.)a*=mix(ambientShadow(surfaceDepth,blurRadius,tex.a),1.,max(.23*(1.-tex.a),smoothstep(.47,.91,bright)));
 // A light roll-off in the shadows keeps the windows warm and the ambient blue.
 float grey=dot(a,vec3(.2126,.7152,.0722));
 a*=mix(vec3(.77,.854,.964),vec3(1.081,1.047,.994),smoothstep(.016,.44,grey));
 a+=vec3(.0009,.0012,.0027)*(1.-smoothstep(.008,.087,grey));
 b*=vec3(.913,.85,.743);
 // Keep luminous glass and snow clear without lifting the dark water.
 vec2 q=v-.5;
 float vignette=1.-.66*dot(q,q);
 a=pow(max(vec3(0.),(a+b*.285)*vignette+vec3(.6,.88,1.)*flash*.33),vec3(.503,.504,.496));
 a+=.023*smoothstep(.21,.69,a)*vignette;
 a+=.011*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5);
 gl_FragColor=vec4(a,1.);}`);
const screenQuad=mesh(post,new T.PlaneGeometry(2,2),glow,0,0,0);screenQuad.frustumCulled=false;
let qLevel=1,aa=!pocketGPU;
if(pocketGPU)finish.defines={POCKET:1};
function size(){
 W=innerWidth;H=innerHeight;
 cursorScale=clamp(H*.026,17,29);
 Object.assign(cursorCam,{left:-W/2,right:W/2,top:H/2,bottom:-H/2});cursorCam.updateProjectionMatrix();cam.aspect=W/H;
 // Integer monitor scale avoids a second fractional resample of fine fur.
 const natural=Math.min(devicePixelRatio,2,Math.sqrt(2560000/W/H));
 let ratio=pocketGPU?Math.min(devicePixelRatio,qLevel<.85?1.88:2.16,Math.sqrt((qLevel<.85?1260000:1670000)/W/H)):qLevel<.85?Math.max(Math.min(1,natural),natural*.83):natural;
 R.setPixelRatio(ratio);R.setSize(W,H);
 let w=R.domElement.width,h=R.domElement.height,div=pocketGPU?5:qLevel<.85?4:3;
 const samples=aa?Math.min(R.capabilities.maxSamples||0,4):0;
 // At DPR 1 the pixel size can stay unchanged on a quality switch. Rebind
 // the multisample framebuffer even when setSize would skip its disposal.
 if(full.samples!==samples&&full.width===w&&full.height===h)full.dispose();
 full.samples=samples;
 full.setSize(w,h);const mirrorScale=pocketGPU?.268:.41;reflection.setSize(Math.ceil(w*mirrorScale),Math.ceil(h*mirrorScale));
 half.setSize(Math.ceil(w/div),Math.ceil(h/div));blur.setSize(half.width,half.height);
 water.uniforms.size.value.set(w,h);finish.uniforms.pitch.value.set(1/w,1/h);
}
// The vertex shader sets the sea in world space and changes only X/Y.
// Clip complete rows wholly outside a frustum plane, with a generous bound
// for lateral motion and wave crests. Do not resample the visible grid.
const seaFrustum=new T.Frustum(),seaProjection=new T.Matrix4();
function trimSea(){
 cam.updateMatrixWorld();
 seaFrustum.setFromProjectionMatrix(seaProjection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 let lo=-100,hi=100;
 for(let plane of seaFrustum.planes){
  const n=plane.normal,c=plane.constant+124*abs(n.x)+.84*abs(n.y);
  if(n.z>1e-6)lo=Math.max(lo,-c/n.z);
  if(n.z< -1e-6)hi=Math.min(hi,-c/n.z)
 }
 let i=0,j=182,grid=sea.geometry.attributes.position;
 while(i<182&&grid.getZ(205*(i+1))<lo)i++;
 while(j>0&&grid.getZ(205*(j-1))>hi)j--;
 sea.geometry.setDrawRange(i*seaStride,Math.max(0,j-i)*seaStride)
}
let frame=0;
function render(flash=0,world=S){
 let u=skybox.material.uniforms;u.t.value=time;u.aspect.value=W/H;u.fov.value=2*Math.tan(cam.fov*pi/360);
 water.uniforms.reflectSpan.value=clamp(.573/u.fov.value,1,5.8);
 u.moonX.value=water.uniforms.moon.value=W<H?.855:.858;
 R.info.autoReset=false;R.info.reset();
 const inside=visit.active&&visit.inside>.91&&visit.z<2.12;
 const openSea=!globe.visible&&!visit.active&&world===S&&wharf.x===0&&water.uniforms.dome.value===0;
 const docked=phase==='play'&&world===S&&!visit.active&&globe.visible&&water.uniforms.dome.value===0&&water.uniforms.motion.value.w===0;
 sea.material=openSea?offshore:docked?sheltered:water;
 if(harbourView&&world===S&&globe.visible)harbourView.select();
 if(!inside){trimSea();followLights();if(tideBanks)tideBanks();paintBelow()}
 if(!inside){
 mirror.copy(cam);mirror.layers.set(wetLayer);mirror.position.y*=-1;mirror.rotation.x*=-1;u.pitch.value=Math.tan(mirror.rotation.x);
 sea.visible=false;finBody.visible=finBody.position.y>0;R.setRenderTarget(reflection);R.render(world,mirror);sea.visible=true;finBody.visible=true;
 }
 u.pitch.value=Math.tan(cam.rotation.x);
 // The reflection pass has already refreshed the scene graph. Both
 // cameras see the same pose, only the view and visibility masks differ.
 sea.visible=!inside;R.setRenderTarget(full);
 const refresh=world.matrixWorldAutoUpdate;
 if(!inside)world.matrixWorldAutoUpdate=false;
 try{R.render(world,cam)}finally{world.matrixWorldAutoUpdate=refresh;sea.visible=true}
 finishFrame(flash)
}
function finishFrame(flash=0){
 screenQuad.material=glow;let g=glow.uniforms;
 g.src.value=full.texture;g.dir.value.set(.96/half.width,0);g.cut.value=1;
 R.setRenderTarget(half);R.render(post,ortho);
 g.src.value=half.texture;g.dir.value.set(0,1./half.height);g.cut.value=0;
 R.setRenderTarget(blur);R.render(post,ortho);
 screenQuad.material=finish;finish.uniforms.flash.value=flash;
 const fu=finish.uniforms;
 fu.viewSpan.value.z=0;
 if(!visit.active&&globe.visible&&shell.visible){
  const c=shell.getWorldPosition(new V()).applyMatrix4(cam.matrixWorldInverse);
  const radius=shell.getWorldScale(new V()).x*6.1;
  const height=2*Math.tan(cam.fov*pi/360);
  fu.glass.value.set(c.x,c.y,c.z,radius);
  // Solve n·v = a for the azimuth that the outer material uses. Matching
  // the off-axis camera prevents a floating flare on the title and in portrait.
  const x=starPath.x,y=starPath.y,d=-x*c.x-y*c.y;
  const span=Math.hypot(d,c.z),incidence=.151+.013*x;
  const range=Math.sqrt(Math.max(0,c.lengthSq()-radius*radius*(1.-incidence*incidence)));
  const theta=Math.atan2(d,-c.z)+Math.acos(clamp((radius+incidence*range)/span,-1,1));
  const z=Math.max(.1,-c.z-radius*cos(theta)),h=radius*sin(theta);
  fu.catchlight.value.set(.5+(c.x+h*x)/(height*cam.aspect*z),.5+(c.y+h*y)/(height*z),z/radius,z);
  fu.viewSpan.value.set(height*cam.aspect,height,shell.material.uniforms.opacity.value*smooth(.02,2,c.length()-radius)*(1+.56*shell.material.uniforms.touch.value));
 }
 fu.focus.value.copy(lensFocus);R.setRenderTarget(null);R.render(post,ortho)
}
