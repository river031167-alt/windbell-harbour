// Knitted cloth runs on two rigs. Work entirely in the local frame of the
// spine, so moving the camera cannot pull the knot away from the collar.
// A small seamless swatch of stockinette, baked once in stitch space.
 // Each interlocking loop is a round yarn following a wavy course. The
 // height field retains the upper strand at a crossing. Mip levels keep
 // the plies from sparkling on the far side of the harbour.
const woolLoops=(()=>{
 const w=384,h=192,density=48,tau=pi*2;
 const height=new Float32Array(w*h).fill(-.17),winding=new Float32Array(w*h);
 for(let row=0;row<8;row++)for(let k=0;k<4*112;k++){
  const a=tau*k/112;
  const cross=a/tau+.243*sin(2*a)+.023*cos(row*tau/8);
  const along=row+.841*cos(a)+.024*sin(3*a+row*tau/8);
  const level=-.16*cos(2*a)+.015*cos(2.25*a+row*tau/4);
  const r=.182+.013*sin(1.75*a+row*tau/8);
  const x=density*along,y=density*cross;
  const phase=a*13.+row*3.79;
  for(let i=Math.floor(x)-11;i<=x+11;i++)for(let j=Math.floor(y)-11;j<=y+11;j++){
   const dx=(i-x)/density,dy=(j-y)/density,head=r*r-dx*dx-dy*dy;
   if(head<=0)continue;
   const idx=((j+h)%h)*w+(i+w)%w,z=level+Math.sqrt(head);
   if(height[idx]<z){height[idx]=z;winding[idx]=phase+21.*(dx+dy)}
  }
 }
 const map=new Uint8Array(w*h*4);
 for(let i=0;i<h;i++)for(let j=0;j<w;j++){
  const k=i*w+j;
  const dx=height[i*w+(j+1)%w]-height[i*w+(j+w-1)%w];
  const dy=height[((i+1)%h)*w+j]-height[((h+i-1)%h)*w+j];
  const shade=.5+.5*cos(winding[k]);
  map[k*4]=255*clamp((height[k]+.092)*2.19);
  map[k*4+1]=255*clamp(.5+9*dy);
  map[k*4+2]=255*clamp(.5+9*dx);
  map[k*4+3]=255*shade
 }
 const tex=new T.DataTexture(map,w,h,T.RGBAFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex
})();
const yarnShader=new T.ShaderMaterial({side:T.DoubleSide,
 uniforms:{lamp:lamplight,clock:hearthClock,stocking:{value:woolLoops}},
 vertexShader:`varying vec3 n,P;varying vec2 st;
 void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  P=p.xyz;n=normalize(mat3(modelMatrix)*normal);st=uv;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`,fragmentShader:textureNoise+`varying vec3 n,P;varying vec2 st;uniform vec4 lamp;uniform float clock;uniform sampler2D stocking;
 void main(){
  vec3 N=normalize(n),eye=normalize(cameraPosition-P);
  N*=dot(eye,N)<0.?-1.:1.;
  float hem=abs(2.*st.y-1.);
  vec2 p=st*vec2(18.58,4.);
  p.y+=.146*sin(11.*st.x+1.1)+.061*sin(21.*st.x+2.3*st.y);
  p.x+=.195*sin(4.8*st.y+8.*st.x)+.062*sin(21.*st.x);
  vec4 loop=texture2D(stocking,p*vec2(.125,.25));
  float braid=loop.r-.58;
  float ply=loop.a-.5;
  float glossa=.54*loop.g+.46*loop.b;
  float fuzz=hash2(floor(st*vec2(573.,148.)));
  float yarn=clamp(.68*loop.r+.19*loop.a+.17*fuzz,.0,1.);
  float filament=grain2(vec2(p.x*7.8,p.y*17.2+loop.r*2.6));
  float shade=.452+.61*loop.r+.211*ply+.142*fuzz+.285*(glossa-.5)+.128*filament;
  float rib=cos(p.y*6.2832);
  shade*=.83+.12*rib+.064*cos(13.8*st.x+st.y*6.7);
  shade*=.84+.272*smoothstep(.67,.974,hem);
  float glint=pow(1.-clamp(dot(N,eye),0.,1.),3.);
  float fire=max(0.,dot(N,normalize(vec3(-3.28,1.6,-1.87)-P)));
  vec3 w=lamp.xyz-P;
  float spark=lamp.w*max(.0,dot(N,normalize(w)))/(.2+dot(w,w));
  float sky=clamp(.48+.52*N.y,0.,1.);
  float back=clamp(.25+dot(N,normalize(vec3(.32,.63,-.76))),0.,1.);
  float L=.155+.38*sky+.3*fire+.32*back+spark;
  vec3 col=vec3(.369,.006,.0038)*shade*L*(.81+.22*sky+.65*braid);
  float high=smoothstep(.39,.877,glossa)*(.32+.68*loop.r);
  col+=vec3(.126,.016,.005)*high*(.45+.7*back+.34*sky);
  col*=1.-.26*smoothstep(.47,.83,1.-loop.r);
  col+=vec3(.17,.019,.009)*smoothstep(.81,1.,hem)*sky*shade;
  col+=vec3(.36,.114,.046)*(glint*.59+.076*pow(yarn,3.))*(.3+.75*back+.5*fire);
  float kiss=pow(max(0.,N.y),3.)*(.27+.73*sky);
  col+=vec3(.53,.148,.047)*kiss*shade*(.43+.75*yarn);
  col+=vec3(.33,.061,.022)*glint*(.32+.68*yarn)*smoothstep(.39,.86,hem);
  float edgeSun=.5+.5*N.y;
  col+=vec3(.121,.013,.004)*edgeSun*edgeSun*shade;
  col*=mix(vec3(.603,.439,.514),vec3(.968,.947,.916),smoothstep(-.19,.76,N.y));
  col+=vec3(.126,.037,.014)*pow(filament,4.)*(.19+.68*yarn+.44*glint);
  col*=.95+.096*cos(19.*st.x+3.*st.y+.43*sin(11.*st.x));
  gl_FragColor=vec4(col,1.);
 }`});
// A folded strip, with rolled edges. The hidden return face has its own normals.
function wovenGrid(nx,ny,span){
 const g=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(3*(nx+1)*(ny+1)),3);
 a.setUsage(T.DynamicDrawUsage);g.setAttribute('position',a);
 let uv=[],indices=[];
 for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
  uv.push(span*i/nx,.5-.5*cos(pi*2*j/ny));
  if(i<nx&&j<ny){let k=i*(ny+1)+j,l=k+ny+1;indices.push(k,l,l+1,k,l+1,k+1)}
 }
 g.setIndex(indices);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.userData={nx,ny,span};return g
}
// Reuse the circular cross sections on both rigs. They are independent
// of head tilt, posture and wind.
const selvedge=Array.from({length:21},(_,i)=>[-cos(2*pi*i/20),sin(2*pi*i/20)]);
const foldedHem=Array.from({length:19},(_,i)=>[-cos(2*pi*i/18),sin(2*pi*i/18)]);
const collar=mesh(spine,wovenGrid(80,20,2.26),yarnShader,0,0,0);
wrap.geometry=wovenGrid(80,20,2.69);wrap.material=yarnShader;
const tie=mesh(spine,wovenGrid(34,18,.797),yarnShader,0,0,0);
ribbon=scarf.geometry=wovenGrid(42,18,1.33);scarf.material=yarnShader;
for(let o of [tie,collar,wrap,scarf])o.frustumCulled=false;
const bight=mesh(cat,new T.SphereGeometry(1,24,20),yarnShader,0,0,0);bight.scale.set(.119,.127,.096);
knot.material=yarnShader;
// Scatter several tufts of yarn around each selvedge. Interpolate neighbouring
// stitches on the live band so the loose ends move with the folds.
// A single small ribbon for each hair. All fibres of a strip share the
// same draw. Only the live root and frame are streamed each tick.
const pileMaterial=new T.ShaderMaterial({
 uniforms:{wind:water.uniforms.t},
 vertexShader:`
 attribute vec3 rootPt,along,outward;
 attribute vec4 curl;
 attribute vec3 dye;
 uniform float wind;
 varying vec4 thread;
 void main(){
  float t=position.y;
  vec3 across=cross(along,outward);
  float bend=sin(t*3.14159);
  float drift=sin(wind*3.31+rootPt.x*5.7+rootPt.y*3.2+curl.z);
  float kink=(.44*curl.z+.18*drift)*bend;
  vec3 dir=outward*(t+.178*bend)+along*(curl.y*t+kink+.22*drift*t*t);
  vec3 pos=rootPt+curl.x*(dir+across*curl.z*(.17*t+.31*bend));
  vec4 view=modelViewMatrix*vec4(pos,1.);
  vec3 tangent=outward*(1.+.56*cos(3.14159*t))+along*(curl.y+1.38*curl.z*cos(3.14159*t));
  vec2 a=(mat3(modelViewMatrix)*tangent).xy;
  view.xy+=vec2(-a.y,a.x)*inversesqrt(dot(a,a)+.00012)*curl.w*position.x;
  float upper=smoothstep(-.58,.69,outward.y);
  float glint=upper*(.61+.39*t);
  vec3 wool=dye*(.57+.61*t+.81*glint);
  thread=vec4(wool,mix(.81,.17,t));
  gl_Position=projectionMatrix*view;
 }`,
 fragmentShader:`
 varying vec4 thread;
 void main(){
  gl_FragColor=thread;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true
});
function spunEdge(o,count){
 const {nx,ny}=o.geometry.userData,tail=ny===18;
 const geom=new T.InstancedBufferGeometry(),picks=[],curls=[],colors=[];
 const frames=new T.InstancedInterleavedBuffer(new Float32Array(count*9),9);
 frames.setUsage(T.DynamicDrawUsage);
 geom.instanceCount=count;
 geom.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-.72,.34,0,.72,.34,0,-.48,.69,0,.48,.69,0,0,1,0],3));
 geom.setIndex([0,1,2,2,1,3,2,3,4,4,3,5,4,5,6]);
 let seed=74+nx;
 function sample(){seed=seed*48271%2147483647;return seed/2147483647}
 for(let i=0;i<count;i++){
  // Clusters lean together, with a few longer flyaways catching the lantern.
  const u=sample()*nx,k=Math.floor(u),j=i%2?ny/2:0;
  const hot=sample()**4,dyed=.34+.63*sample();
  const lean=(tail?.84:.093)+.55*cos(2.21*u)+.28*sin(3.7*u)+.98*(sample()-.5);
  const length=(tail?1.09:.89)*(.008+.016*sample()**1.7+.013*sample()**6);
  curls.push(length,lean,sample()*2-1,.00076+.00069*sample());
  colors.push((.39+.82*hot)*dyed,(.017+.273*hot)*dyed,(.009+.052*hot)*dyed);
  picks.push({k:k*(ny+1)+j,u:u-k,j})
 }
 geom.setAttribute('curl',new T.InstancedBufferAttribute(new Float32Array(curls),4));
 geom.setAttribute('dye',new T.InstancedBufferAttribute(new Float32Array(colors),3));
 for(let [i,name] of ['rootPt','along','outward'].entries())
  geom.setAttribute(name,new T.InterleavedBufferAttribute(frames,3,i*3));
 const hairs=mesh(o,geom,pileMaterial,0,0,0);hairs.frustumCulled=false;
 const p=new V(),q=new V(),dir=new V(),f=new V(),g=new V();
 o.userData.edge=()=>{
  const attr=o.geometry.attributes.position,buffer=frames.array;
  let i=0;
  for(let {k,u,j} of picks){
   const k2=k+ny+1,s=j?-3:ny-3;
   p.fromBufferAttribute(attr,k);q.fromBufferAttribute(attr,k2);
   dir.subVectors(q,p).normalize();p.lerp(q,u);
   // The average of both sides cancels the thickness of the rolled hem.
   f.fromBufferAttribute(attr,k+s).lerp(q.fromBufferAttribute(attr,k2+s),u);
   g.fromBufferAttribute(attr,k+3).lerp(q.fromBufferAttribute(attr,k2+3),u);
   f.lerp(g,.5).sub(p).normalize().negate();
   p.toArray(buffer,i);dir.toArray(buffer,i+3);f.toArray(buffer,i+6);i+=9
  }
  frames.needsUpdate=true
 }
}
spunEdge(collar,952);spunEdge(tie,488);spunEdge(scarf,886);spunEdge(wrap,1110);
// Follow the moving last stitches. Each bundle emerges from inside a fold,
// then counter-twists into a pair of finer plies. Gravity and wind take over
// progressively, with a longer lag at the very ends.
function knittedFringe(strip,land){
 const {nx,ny,span}=strip.geometry.userData, count=land?12:14, knots=14, sides=5;
 const terminal=new T.BufferGeometry(),index=[],uv=[],bundles=[];
 const at=new T.BufferAttribute(new Float32Array(count*2*(knots+1)*sides*3),3);
 at.setUsage(T.DynamicDrawUsage);
 for(let i=0;i<count;i++){
  const y=(i+.5+.12*cos(17*i))/count;
  const arc=Math.acos(1-2*y)*ny/(2*pi);
  const k=Math.floor(arc);
  const len=(land?.173:.399)*(.84+.119*sin(i*4.44)+.136*cos(i*1.154));
  bundles.push({k,frac:arc-k,len,y});
  for(let ply of [-1,1])for(let j=0;j<=knots;j++)for(let r=0;r<sides;r++){
   const a=uv.length/2,b=a+(r===sides-1?1-sides:1);
   uv.push(span-.022+.27*(j/knots),y+.012*cos(2*pi*r/sides)+.014*ply);
   if(j<knots)index.push(a,b,a+sides,a+sides,b,b+sides)
  }
 }
 const normals=new T.BufferAttribute(new Float32Array(at.array.length),3);
  normals.setUsage(T.DynamicDrawUsage);terminal.setAttribute('normal',normals);
  terminal.setAttribute('position',at);terminal.setAttribute('uv',new T.Float32BufferAttribute(uv,2));terminal.setIndex(index);
 const ends=mesh(strip,terminal,yarnShader,0,0,0);
 ends.frustumCulled=false;strip.userData.fringe=ends;
 const a=new V(),q=new V(),section=new V(),prev=new V(),start=new V(),tan=new V(),bend=new V(),axis=new V(),other=new V(),m=new V(),tip=new V();
 function point(attr,row,k,u,out){
  const off=(ny+1)*row;
  out.fromBufferAttribute(attr,off+k).lerp(a.fromBufferAttribute(attr,off+k+1),u);
  section.fromBufferAttribute(attr,off+ny-k).lerp(q.fromBufferAttribute(attr,off+ny-k-1),u);
  return out.lerp(section,.5)
 }
 strip.userData.unravel=(t,pace)=>{
  const attr=strip.geometry.attributes.position;
  let v=0;
  for(let i=0;i<count;i++){
   const {k,frac,len,y}=bundles[i];
   point(attr,nx,k,frac,start);point(attr,nx-2,k,frac,prev);
   tan.subVectors(start,prev).normalize();
   const speed=land?2.08:3.74;
   const fall=land?-.72-.058*pace:-.146;
   for(let ply of [-1,1])for(let j=0;j<=knots;j++){
    const u=j/knots,b=u*u,wind=sin(t*speed-1.75*u-2.3*y)+.35*sin(5.3*t+2*y-4.4*u+i*.53);
    bend.set(land?.083*sin(t*2-i*.63):-.832,fall+(y-.5)*(land?.56:.83)+(land?.13:.24)*wind+.105*sin(i*4.4),land?.72:.31+.2*cos(t*2.39-u+i*.33));
    m.copy(tan).lerp(bend,smooth(0,1,u)*.73).normalize();
    tip.copy(start).addScaledVector(m,len*u-.016);
    tip.y+=u*u*(land?.011:.025)*sin(i*.72+5.16*u-t*3.09);
    axis.set(0,1,0).addScaledVector(m,-m.y).normalize();
    other.crossVectors(m,axis).normalize();
    let plyAngle=9.6*u+i*3.8-.64*wind*u;
    let radius=(land?.0061:.0093)*(1.22-.28*u)*(.98+.13*cos(i*4.29))*(1-.86*smooth(.76,1,u));
    let spread=ply*((land?.0029:.0043)+.002*cos(i*2.1)+.012*b*b);
    tip.addScaledVector(axis,spread*sin(plyAngle)).addScaledVector(other,spread*cos(plyAngle));
    for(let r=0;r<sides;r++){
     let angle=pi*2*r/sides+plyAngle*.36;
     // The two section axes already form the local normal basis.
      q.copy(axis).multiplyScalar(cos(angle)).addScaledVector(other,sin(angle));
      normals.setXYZ(v,q.x,q.y,q.z);
      q.multiplyScalar(radius).add(tip);
     at.setXYZ(v++,q.x,q.y,q.z)
    }
   }
  }
  at.needsUpdate=normals.needsUpdate=true
 }
}
knittedFringe(scarf,false);knittedFringe(tie,true);
// Fur under the scarf compresses. Probe the surface of each animated ellipsoid
// along the outward ray to find a support radius for every row of the cloth.
function shellProbe(x,y,z,rx,ry,rz,quat){
 let scale=new V(1/rx,1/ry,1/rz),inv=quat.clone().invert();
 let origin=new V(x,y,z),o=new V(),d=new V();
 return function(p,dir){
  o.subVectors(p,origin).applyQuaternion(inv).multiply(scale);
  d.copy(dir).applyQuaternion(inv).multiply(scale);
  const b=d.dot(o),a=d.lengthSq(),disc=b*b-a*(o.lengthSq()-1);
  return disc>0?Math.max(0,(Math.sqrt(disc)-b)/a):0
 }
}
function fittedNeck(walk){
 const group=walk?collar:wrap,g=group.geometry,a=g.attributes.position,{nx,ny}=g.userData;
 const tuck=walk?(1-smooth(.04,.63,visit.pace))*smooth(.17,.57,helloShot.close):0;
 drapeEase.value=tuck;
 const rise=walk?.716:0,back=Math.sqrt(1-rise*rise),up=new V(0,back,-rise);
 const center=walk?new V(0,.638,-.203):new V(0,.655,0);
 const hc=walk?chin.position:head.position.clone().add(faceFrame.position).applyQuaternion(nape.quaternion).add(nape.position);
 const skull=walk?shellProbe(hc.x,hc.y,hc.z,.426,.364,.357,chin.quaternion)
                 :shellProbe(hc.x,hc.y,hc.z,.416,.365,.397,nape.quaternion);
 const chest=walk?shellProbe(0,.538,.061,.344,.321,.536,new T.Quaternion())
                 :shellProbe(0,.38,0,.483,.465,.421,new T.Quaternion());
 let o=new V(),dir=new V(),mid=new V();
 for(let i=0;i<=nx;i++){
  let angle=2*pi*i/nx,u=cos(angle),v=sin(angle);
  dir.set(u,v*rise,v*back);
  const slope=.014*sin(angle*2.0+.61)+.006*cos(3*angle+.31*time)+(walk?mix(.108*smooth(0,.84,-v)+.059*exp(-(((v+.53)/.355)**2)),.074*smooth(-.09,.71,-v),tuck):0);
  const width=(walk?.076:.109)*(1+.069*cos(angle*4.));
  for(let j=0;j<=ny;j++){
   const f=selvedge[j][0],outer=selvedge[j][1];
   o.copy(center).addScaledVector(up,slope+width*f+(walk?.017*smooth(.14,.65,-v)*smooth(0,1,-f):0));
   let r1=chest(o,dir),r2=skull(o,dir);
   let r=.5*(r1+r2+Math.hypot(r1-r2,.045));
   // The outside has three soft folds, the lining turns under towards the fur.
   r+=(walk?.025:.051)+.029*outer+.0065*cos(12.56*f+.86*sin(4*angle))+.005*sin(5*angle+2*f);
   r+=.0036*outer*cos(39*angle+3.3*f)*cos(7*f);
   o.addScaledVector(dir,r);
   a.setXYZ(i*(ny+1)+j,o.x,o.y,o.z);
   if(i===(walk?1:32)&&j===5)mid.copy(o)
  }
 }
 a.needsUpdate=true;g.computeVertexNormals();
 if(walk){
  knot.position.copy(mid);knot.position.x+=.014;
  pin.position.copy(knot.position).add(new V(.086,.003,-.014))
 }else bight.position.copy(mid);
 return mid
}
// Precompute the circular section of a flattened, gently rolled ribbon.
function dressTail(walk){
 if(walk){
  spine.updateWorldMatrix(true,false);
  neckInverse.value.copy(spine.matrixWorld).invert()
 }
 const at=fittedNeck(walk),g=walk?tie.geometry:ribbon;
 const a=g.attributes.position,{nx,ny}=g.userData;
 const pace=walk?visit.pace:0,step=walk?visit.steps:0;
 const flutter=walk?.029*pace*sin(step*1.35)+.013*sin(time*2.05):0;
 let p=new V(),q=new V();
 for(let i=0;i<=nx;i++){
  const u=i/nx,flex=smooth(0,.36,u),sag=u*u;
  let twist,width;
  const hem=smooth(.86,1.,u);
  if(walk){
   let free=sin(5.1*u-time*2.13);
   p.set(at.x+(.433-at.x)*flex+.021*sin(4.6*u)*flex+.025*u*pace*sin(step-4*u),
    at.y-.069*flex-.204*sag+.026*flex*free+flutter*u+.023*u*sin(time*3.13-4.83*u),
    at.z+.681*u-.027*sag+.02*pace*u*sin(step-3*u));
   width=.071+.007*flex+.006*free-.012*hem;
   twist=.153+.358*sin(4.7*u+time*1.52)*u+.106*pace*sin(step-u*3)
  }else{
   const billow=.114*sin(time*3.74-u*8.8)+.047*cos(time*2.51-u*12.3);
   p.set(at.x-1.178*u,at.y+u*billow-.056*flex+.022*flex*sin(u*6)+.039*u,
         at.z+.161*flex+.459*u+.066*sin(u*5.+time*2.39)*u);
   twist=.173+.583*sin(u*6.+time*2.28)*u-.15*cos(u*9.-time*2.09);
   width=.101+flex*.009+.014*cos(8*u-time*1.91)-.013*hem
  }
  for(let j=0;j<=ny;j++){
   const f=foldedHem[j][0],outer=foldedHem[j][1];
   const pad=(.031-.024*hem)*outer+.011*cos(f*10+u*4.7)+.007*sin(f*12-u*8)+hem*.006*cos(f*28)+.004*outer*sin(56*u+4*f);
   const h=width*f*cos(twist)-pad*sin(twist),l=width*f*sin(twist)+pad*cos(twist);
   q.copy(p);q.y+=h;
   if(walk){q.x+=l;q.z+=.35*u*h}
   else{q.z+=l;q.x+=.12*h}
   const fold=hem*(.014*cos(f*8.3+time*1.74)+.008*sin(23*f)+.008*cos(13*f+time*.87));
   if(walk)q.z+=fold;else q.x-=fold;
   q.y+=hem*.005*cos(9*f+time*2.02);
   a.setXYZ(i*(ny+1)+j,q.x,q.y,q.z)
  }
 }
 a.needsUpdate=true;g.computeVertexNormals();
 (walk?tie:scarf).userData.edge();(walk?collar:wrap).userData.edge();
 (walk?tie:scarf).userData.unravel(time,pace);
}
