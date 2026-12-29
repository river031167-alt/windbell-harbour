// Candlelight, the cold window rim and the light of the little paper boat.
const lamplight={value:new T.Vector4(0,0,0,0)},hearthClock={value:0};
const drapeEase={value:0};
const neckInverse={value:new T.Matrix4()};
const velvet=new T.ShaderMaterial({
 uniforms:{lantern:lamplight,t:hearthClock},vertexColors:true,side:T.DoubleSide,
 vertexShader:`varying vec3 C;
 uniform vec4 lantern;uniform float t;
 #ifdef STRAND
 attribute float taper;
 #endif
 #ifdef GROOM
 uniform mat4 toNeck;uniform float tuck;
 attribute vec3 root;
 attribute float bib;
 #endif
 void main(){
  vec3 n=normalize(mat3(modelMatrix)*normal);
  vec4 pt=modelMatrix*vec4(position,1.);
  #ifdef GROOM
  // Compress each fibre from its root, at the same slant as the knitted band.

  vec3 tr=(toNeck*pt).xyz-vec3(0.,.638,-.203);
  vec3 axis=vec3(0.,.698,-.716);
  vec3 forward=vec3(0.,.716,.698);
  float along=dot(tr,forward)/max(.145,length(tr-axis*dot(tr,axis)));
  float off=mix(.112*smoothstep(0.,.84,-along)+.059*exp(-pow(abs(along+.53)/.355,2.)),.078*smoothstep(-.09,.71,-along),tuck);

  float toEdge=abs(dot(tr,axis)-off);
  float pressed=(1.-smoothstep(.055,.132,toEdge))*(1.-smoothstep(.47,.567,length(tr)));
  pressed*=1.-.742*bib;
  pt=mix(pt,modelMatrix*vec4(root,1.),.948*pressed);
  #endif
  vec3 eye=normalize(cameraPosition-pt.xyz);
  vec3 h=vec3(-3.28,1.47,-1.87)-pt.xyz;
  float warm=clamp(.08+dot(n,normalize(h)),0.,1.)*(.95+.05*sin(t*6.8));
  vec3 sky=normalize(vec3(.36,.74,-.91));
  float cold=max(0.,dot(n,sky));
  float edge=pow(1.-clamp(dot(eye,n),0.,1.),3.);
  float indoor=1.-smoothstep(2.72,4.01,pt.z);
  float under=smoothstep(.657,1.128,pt.y);
  vec3 base=mix(vec3(.096,.134,.219),vec3(.147,.116,.108),indoor);
  vec3 w=lantern.xyz-pt.xyz;
  float s=lantern.w*max(.0,dot(n,normalize(w)))/(.19+dot(w,w));
  vec3 scatter=vec3(1.,.405,.122)*(warm*(.39+2.37/(2.+dot(h,h)))*indoor+.83*s);
  vec3 light=base+vec3(.237,.368,.57)*cold+scatter;
  float up=clamp(n.y*.54+.61,.08,1.);
  vec3 L=normalize(vec3(2.85,2.31,-1.4)-pt.xyz);
  float second=max(0.,dot(n,L));
  light+=vec3(.48,.212,.069)*second;

  float hairline=pow(1.-clamp(abs(dot(eye,n)),0.,1.),3.63);
  // Receive the lit rug and the cool window even in the shadow of the jaw.
  float wrap=clamp(.37+.58*n.y+.32*n.z,.0,1.);
  vec3 fill=mix(vec3(.027,.052,.089),vec3(.084,.077,.078),indoor);
  light+=fill*(.41+.59*wrap);
  C=color*light*(.56+.65*up);
  C+=color*vec3(.12,.095,.087)*up*up;
  C+=hairline*(scatter*.67+vec3(.318,.451,.664)*cold+vec3(.49,.223,.057)*second);
  C+=vec3(.034,.023,.012)*pow(max(0.,dot(normalize(eye+L),n)),21.);
  C*=.63+.37*under;
  float bounce=clamp(-n.y*.85+.33*n.z,0.,1.);
  C+=color*mix(vec3(.049,.081,.128),vec3(.074,.047,.032),indoor)*bounce*(.47+.53*under);
  // A thin glimmer grazes the loose guard hairs at the edge of each lock.
  vec3 edgeTint=vec3(.14,.231,.326)*cold+vec3(.41,.181,.069)*(second+warm*indoor+.46*s);
  C+=edgeTint*hairline*(.18+.15*under);
  C+=color*vec3(.042,.03,.022)*(.35+.65*under);
  // Scattered skylight in upward facing fibres keeps the shadow side cool.
  C+=color*vec3(.021,.032,.057)*(.22+.78*up)*(.35+.65*under);
  C*=.81+.19*smoothstep(.661,.796,pt.y);
  // The grazing lamp lights pale tips while roots stay in soft occlusion.
  #ifdef STRAND
  float fibre=clamp(taper,0.,1.);
  #ifdef SOFT_TIP
  fibre*=.61;
  #endif
  vec3 transmitted=(scatter*.16+vec3(.141,.084,.031)*second+vec3(.066,.106,.143)*cold);
  float fringe=pow(1.-clamp(abs(dot(n,eye)),0.,1.),1.54);
  C*=.977+.047*fibre;
  C+=fibre*(transmitted*(.09+.61*fringe)+vec3(.013,.011,.009)*up);
  C+=sqrt(max(color,vec3(.0)))*(.49+.37*fibre)*vec3(.052,.042,.032)*(.61+.39*wrap);
  #endif
  C/=1.+.112*max(vec3(0.),C-.44);
  #ifdef GROOM
  C*=1.-.237*pressed;
  C+=bib*color*vec3(.025,.012,.009)*(.26+.74*bounce);
  #endif
  gl_Position=projectionMatrix*viewMatrix*pt;
 }`,
 fragmentShader:`varying vec3 C;void main(){gl_FragColor=vec4(C,0.);}`});
const looseFur=velvet.clone();looseFur.defines={STRAND:1};looseFur.uniforms=velvet.uniforms;
const dressedFur=velvet.clone();
dressedFur.defines={GROOM:1,STRAND:1};dressedFur.uniforms={...velvet.uniforms,toNeck:neckInverse,tuck:drapeEase};
if(pocketGPU){looseFur.defines.SOFT_TIP=1;dressedFur.defines.SOFT_TIP=1}
 // Fine face down uses a field in head space. Comb the fibres outwards
// from the nose and roll them down the cheek, including between the locks.
const softDown=velvet.clone();
softDown.uniforms=velvet.uniforms;
softDown.vertexShader=velvet.vertexShader.replace('varying vec3 C;','varying vec3 C;varying vec3 local;').replace('vec3 n=','local=position;vec3 n=');
softDown.fragmentShader=textureNoise+`
 varying vec3 C,local;
 void main(){
  vec2 q=local.xy+vec2(.0,.033);
  float s=1.+.93*smoothstep(.015,.17,-q.y);
  float v=q.x/s+.012*sin(q.y*8.+local.z*5.);
  vec2 uv=vec2(v+.0023*sin(v*87.+q.y*9.),q.y);
  float lock=grain2(uv*vec2(67.,9.));
  float w=grain2(vec2(uv.x*268.+1.77*lock,uv.y*19.));
  float nap=grain2(vec2(uv.x*509.+2.21*lock,uv.y*52.));
  float amount=1.01-.57*smoothstep(.002,.009,fwidth(v));
  vec3 c=C*(1.+amount*(.186*(lock-.5)+.169*(w-.5)+.106*(nap-.5)));
  // Bring the down under the jaw up to the diffuse light of the tips.
  float jaw=smoothstep(.092,.245,-local.y)*smoothstep(.07,.20,abs(local.z));
  c+=vec3(.047,.035,.028)*jaw;
  gl_FragColor=vec4(c,0.);
 }`;
// Ellipsoids and tapered filaments share normals so light flows through the coat.
function pelage(parent,x,y,z,w,h,d,tint,style='plain'){
 let main=style==='calico'||style==='mask',head=style==='mask'||style==='kit',body=style==='calico'||style==='milk';
 let g=new T.SphereGeometry(1,head?80:main?44:body?32:18,head?56:main?32:body?24:13),v=g.attributes.position;
 let colors=[],hair=[],dyes=[],dirs=[],tips=[],roots=[],bib=[],indices=[];
 const compress=main||parent.parent?.parent===spine;
 function pigment(q,y,u){
  let col=tint;
  let a=.047*sin(14*q+u*9)+.041*sin(17*u+q*8)+.016*cos(y*42+u*15);
  if(main){
   let wisps=.023*sin(89*q+12*y+4*sin(13*u))+.019*cos(76*u+14*q+16*y);
   a+=wisps*(head?smooth(.79,.49,-u):1.);
   if(head){
    // Feather the edges of the coloured patches between adjacent locks.
    const edge=.5+.5*sin(q*183.+u*361.+y*171.);
    a+=smooth(.74,.32,-u)*(.036*sin(u*59.+q*7.)+.057*(edge-.48));
   }
   let cap=head? y>.49-.87*abs(q)+.13*sin(q*7+u*3)+a&&u>-.792+.14*q
    :y>.485+.29*sin(u*4.91)+.21*q+a||Math.hypot(q+.83,u-.17)+a<.37;
   if(pocketGPU){
    // Filter the pigment boundary in coat space, before lighting.
    // A dark root may straddle a pale lock without becoming a black dot.
    let edge=head?Math.min(y-(.49-.87*abs(q)+.13*sin(q*7+u*3)+a),u+.792-.14*q)
                 :Math.max(y-(.485+.29*sin(u*4.91)+.21*q+a),.37-Math.hypot(q+.83,u-.17)-a);
    const weight=smooth(-.105,.092,edge);
    const split=smooth(-.024,.024,q+.176*sin(u*6)-.04);
    const patch=new T.Color(coal).lerp(new T.Color(russet),split);
    col=new T.Color(tint).lerp(patch,1.-(1.-weight)**1.55)
   }else if(cap)col=q+.176*sin(u*6)>.04?russet:coal
  }
  let c=new T.Color(col);
  // Blend the first tawny leg tuft into the white sock.
  if(body&&main)c.multiplyScalar(1-.34*smooth(.55,.91,-u)*smooth(-.36,.21,y));
  if(style==='plain'&&tint===russet&&h>.2){
   c.lerp(new T.Color(kittenWhite),smooth(.217,.682,-y+a+.058*sin(17*q+29*u)))
  }
  if(head){
   let face=style==='mask'?-u:u;
   let eye=Math.hypot(1.08*(abs(q)-.372),y-.064);
   let mouth=Math.hypot(q,y+.26);
   if(main)c.lerp(new T.Color(kittenWhite),.96*smooth(.305,.21,eye)*smooth(.57,.79,face));
   c.multiplyScalar(1-smooth(.315,.066,eye)*smooth(.41,.78,face)*.46);
   c.lerp(new T.Color('#d18b70'),.32*exp(-42*(y+.26)**2-47*(abs(q)-.59)**2)*Math.max(0,face));
   c.multiplyScalar(1+.094*smooth(.43,.12,mouth)*Math.max(0,face));
   const lip=smooth(.66,.86,face)*exp(-44*q*q-377*(y+.386)**2);
   const chin=smooth(.35,.83,face)*exp(-15*q*q-58*(y+.542)**2);
   c.multiplyScalar(1-.32*lip+.37*chin-.12*smooth(.55,.73,-y)*smooth(.17,.55,face)*exp(-8*q*q));
   // Cream under the lip, a softer warm bounce under the curve of the jaw.
   const fluff=smooth(.24,.63,-y)*smooth(-.06,.6,face);
   c.lerp(new T.Color('#fff5df'),.25*fluff);
   c.multiplyScalar(1.+.095*fluff);
   c.lerp(new T.Color('#fff7e6'),smooth(.51,.25,mouth)*.34*smooth(.54,.89,face))
  }
  return c.multiplyScalar(.975+.061*sin(q*31+u*7+y*4)+.051*cos(12*u-q*5))
 }
 for(let i=0;i<v.count;i++){
  let a=v.getX(i),b=v.getY(i),c=v.getZ(i);
  colors.push(...pigment(a,b,c).toArray());
  let pt=new V(x+w*a,y+h*b,z+d*c);if(head)nuzzlePoint(pt,main?-1:1);
  // The short underfur is a continuous layer below the longer tips.
  // Leave room for the eyes, whisker pads and pressure of the collar.
  const front=main?-c:c;
  const mask=head?smooth(.78,.27,front)+smooth(.14,.53,-b)*smooth(.27,.78,front):0;
  const chinDown=head?smooth(.32,.75,-b)*smooth(.13,.72,front):0;
  const plush=(.006*mask+.0025*chinDown+(body?.009:head?0:style==='foot'?.0013:.0026))*(1.+.108*sin(a*37+c*22+b*6)+.142*cos(c*17+27*a));
  pt.x+=a*plush;pt.y+=b*plush;pt.z+=c*plush;
  v.setXYZ(i,pt.x,pt.y,pt.z)
 }
 g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 let base=mesh(parent,g,softDown,0,0,0);
 let count=head?(main?19200:15200):body?(main?12900:7900):style==='foot'?490:1030;
 const along=new V(),across=new V();
 for(let i=0;i<count;i++){
  let ang=pick()*pi*2,b=pick()*2-1,r=Math.sqrt(1-b*b),a=r*sin(ang),c=r*cos(ang);
  const n=new V(a/w,b/h,c/d).normalize(),pt=new V(x+w*a,y+h*b,z+d*c);
  if(head){
   const faceDir=main?-1:1;
   if(pt.y<-.121)jawNormal(n,pt,faceDir,along,across);
   else nuzzlePoint(pt,faceDir);
   if(pt.y>=-.121&&faceDir*c>.57){
    let dx=faceLift(pt.x+.002,pt.y)-faceLift(pt.x-.002,pt.y);
    let dy=faceLift(pt.x,pt.y+.002)-faceLift(pt.x,pt.y-.002);
    n.x-=dx/.004*.91;n.y-=dy/.004*.91;n.normalize()
   }
  }
  const front=main?-c:c;
  const ruff=head?smooth(.26,.66,-b)*(.43+.57*smooth(.11,.56,front)):0;
  const close=head?smooth(.39,.91,front)*smooth(.76,.13,b)*(1-.596*ruff):0;
  const beard=head?smooth(.08,.4,front)*smooth(.1,.59,-b):0;
  const throat=head?smooth(.4,.89,-b)*(.71+.29*smooth(-.08,.72,front)):0;
  if(head){
   n.y-=.049*beard*(1.-throat);
   n.z+=(main?-1:1)*.049*beard;
   n.normalize()
  }
  let swirl=.65*sin(a*16+c*12+b*6+1.9*sin(b*4+a*4))+.45*cos(c*29+a*16+b*8);
  // Colour shared by neighbours along the growth direction. Keep darker
  // channels between clumps instead of independent noise on every fibre.
  let lock=sin(47*a+61*c+8*b+2.6*swirl);
  let tuft=sin(101*a+87*c+13*b+3.1*swirl+1.17*lock);
  let band=sin(35*c+19*a+9*b+1.7*swirl);
  // Coarse guides curve across the shoulders and fan from the muzzle.
  // The tight noise only separates tips, leaving roots in the undercoat.
  let flow=sin(a*8.9+c*5.2+1.7*b+.63*sin(a*4+b*5));
  let lean=new V(.36*a+.112*swirl+.043*band+.032*lock+.102*flow,-.98,c*.21+(body?.79:0)+.095*swirl+.031*tuft);
  if(head){
   const flare=close*smooth(.014,.164,Math.abs(pt.x));
   lean.x+=Math.sign(pt.x)*flare*1.18+.13*swirl*ruff;lean.y+=.41*flare;
   lean.x+=a*ruff*.47;lean.y+=.16*throat;
   lean.z-=(main?-1:1)*(.429*throat+.063*beard)
  }
  lean.addScaledVector(n,-lean.dot(n)).normalize();
  // The short, broad undercoat holds air. Only some longer hairs escape it.
  let down=(i%7)<4, guard=!down&&i%11===6;
  let cheek=head?smooth(.14,.59,abs(a))*(1.-smooth(.18,.69,b)):0;
  const length=(down?.783:guard?1.108:.995)*(1.+.175*cheek)*(head?.095:body?.121:style==='foot'?.035:.059)*(.725+.402*pick()+.099*swirl)*(.95-.819*close)*(1.-.224*ruff)*(1.+.021*beard+.074*lock)*(1.-.113*throat-.225*beard);
  const lofty=length*(pocketGPU?(down?.936:guard?.81:.869):1)*(.194+.078*pick()+.062*(.5+.5*band)+.024*ruff)*(down?1.28:1.)*(1.+.13*cheek);
  const centre=(down?.75:.496)+.117*ruff;
  let end=pt.clone().addScaledVector(lean,length).addScaledVector(n,lofty*centre);
  end.y-=ruff*length*(.132+.09*swirl)*(.6+.4*throat);
  let axis=new V().crossVectors(n,lean).normalize();
  end.addScaledVector(axis,length*(pocketGPU?.77:1)*(.094*swirl+.041*tuft+.063*band+.072*flow));
  let side=axis.multiplyScalar((pocketGPU?(down?1.31:1.16):1)*(.00114+.00114*pick())*(1.+ruff*.24)*(1-.31*close)*(down?1.84:guard?.49:.94));
  let color=pigment(a,b,c).multiplyScalar(.974+.055*pick()+.039*swirl+.036*band+.057*lock+.021*tuft+.047*flow);
  if(head){
    let chinLight=beard*exp(-a*a*4.);
    color.multiplyScalar(1.+.052*chinLight+.04*sin(78*a+5*swirl+12*b)*ruff);
   }
  // The border is a mix of white and tinted fibres. Spread the two
  // pigments along the guide instead of ending them on a hard line.
  const tintEdge=head&&main?pigment(end.x/w,(end.y-y)/h,end.z/d):color;
  const p0=pt.clone().add(side),p1=pt.clone().sub(side);
  const curved=(head||body)&&close<.73;
  const j=hair.length/3;
  let shape;
  if(curved&&(!pocketGPU||guard||i%3===0)){
   let m=pt.clone().lerp(end,.55).addScaledVector(n,(down?.61:.73)*lofty).addScaledVector(side,swirl*.98+tuft*.39+.52*band);
   let l=m.clone().addScaledVector(side,down?.52:.42),r=m.clone().addScaledVector(side,down?-.52:-.42);
   shape=[[p0,.944],[p1,.97],[l,.988],[r,1.022],[end,guard?1.076:1.019]];
   indices.push(j,j+1,j+2,j+1,j+3,j+2,j+2,j+3,j+4)
  }else{shape=[[p0,.926],[p1,.955],[end,1.077]];indices.push(j,j+1,j+2)}
  // Match the tip normal to the curvature of the face, rather than
  // carrying a contrasting highlight across an entire triangular tuft.
  const bend=length/(.48+Math.max(w,h,d));
  const curl=(.047*swirl+.035*band+.018*lock)*(1.-.8*beard);
  n.addScaledVector(lean,curl).normalize();
  const tilt=bend*(pocketGPU?.67:1)*(head?.88:body?.76:.34)*(1.-.67*beard);
  for(let [q,f] of shape){
   if(compress){roots.push(pt.x,pt.y,pt.z);bib.push(beard)}
   tips.push(q===end?(guard?1:.894):q===p0||q===p1?0:.491);
   hair.push(q.x,q.y,q.z);
   const dye=tintEdge!==color?color.clone().lerp(tintEdge,(.08+.32*tips[tips.length-1])*(1.-.46*smooth(.3,.64,b))):color;
   if(pocketGPU)f=1+(f-1)*.6;dyes.push(dye.r*f,dye.g*f,dye.b*f);const turn=tilt*tips[tips.length-1];dirs.push(n.x+turn*lean.x,n.y+turn*lean.y,n.z+turn*lean.z)
  }
 }
 const locks=new T.BufferGeometry();locks.setIndex(indices);
 for(let [key,arr] of [['position',hair],['color',dyes],['normal',dirs]])locks.setAttribute(key,new T.Float32BufferAttribute(arr,3));
 if(compress){locks.setAttribute('root',new T.Float32BufferAttribute(roots,3));locks.setAttribute('bib',new T.Float32BufferAttribute(bib,1))}
 locks.setAttribute("taper",new T.Float32BufferAttribute(tips,1));
 mesh(parent,locks,compress?dressedFur:looseFur,0,0,0);return base
}
function kittenEar(p,s,facing,fur,tip){
 const ear=pos(group(p),s*.26,.233,0);
 ear.rotation.z=-s*.29;
 const points=[[0,.314,0],[-.162,-.046,.045],[.181,-.061,.026]].map(([x,y,z])=>new V(x*s,y,z*facing));
 let a=[],c=[],n=[];
 function emit(v,normal,color){
  a.push(...v.toArray());c.push(...color.toArray());n.push(...normal.toArray())
 }
 function skin(u,t,back){
  let q=points[1].clone().lerp(points[2],u).lerp(points[0],t);
  let edge=Math.min(u,1-u)*(1-t),b=sin(pi*u)*sin(pi*t*.94);
  q.x+=s*.024*sin(t*pi);q.z+=facing*((back?-.162:.055)*b+.024*t);
  q.y+=.021*Math.max(0,t-.68)*sin(pi*u);
  let inside=back?0:smooth(.006,.103,edge)*smooth(.09,.29,t)*(1-smooth(.57,.87,t));
  let col=new T.Color(fur).lerp(new T.Color('#d77966'),inside);
  col.lerp(new T.Color(tip),.31*smooth(.052,.004,edge));
  let norm=new V((u-.5)*2*s,t+.24,back?-facing:facing).normalize();
  emit(q,norm,col)
 }
 for(let b of [0,1])for(let i=0;i<15;i++)for(let j=0;j<11;j++){
  for(let [u,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])skin((i+u)/15,(j+t)/11,b)
 }
 for(let i=0;i<1120;i++){
  let f=pick(),u=pick(),v=.08+.87*f;
  if(i<380)u=i%2?.015:.985;
  const rear=i>595;
  let q=points[1].clone().lerp(points[2],u).lerp(points[0],v);
  q.x+=s*.024*sin(v*pi);q.z+=facing*(.024*v+(rear?-.164:.057)*sin(pi*u)*sin(pi*v*.94));
  let color=new T.Color(fur).lerp(new T.Color(tip),.037+.112*pick());
  let inner=rear?0:smooth(.004,.079,Math.min(u,1-u)*(1-v))*smooth(.09,.29,v)*(1.-smooth(.6,.9,v));
  color.lerp(new T.Color('#e99b76'),inner*.83);
  let norm=new V(s*(u-.5)*2,v+.24,rear?-facing:facing).normalize();
  emit(q,norm,color);emit(q.clone().add(new V(.00235,-.0017,.0018)),norm,color);
  emit(q.clone().add(new V(s*(u-.43)*.034,.009+.011*pick(),(rear?-.007:.011)*facing)),norm,color.multiplyScalar(1.087))
 }
 let g=vertexGeometry(a,c);g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
 mesh(ear,g,velvet,0,0,0);return ear
}
// Taper whiskers from a warm, dark root to a nearly transparent point.
function whisker(p,start,bend,tip){
 let line=new T.CatmullRomCurve3([start,bend,tip].map(q=>new V(...q)));
 let g=new T.TubeGeometry(line,16,.00225,5,false),a=g.attributes.position;
 for(let j=0;j<a.count;j++){
  let u=Math.floor(j/6)/16,v=new V().fromBufferAttribute(a,j).lerp(line.getPointAt(u),.87*u);
  a.setXYZ(j,v.x,v.y,v.z)
 }
 return mesh(p,g,whiskerVeil[0],0,0,0)
}
const winterWool=new T.ShaderMaterial({
 uniforms:{rose:{value:new T.Color('#a31e1d')}},side:T.DoubleSide,
 vertexShader:`varying vec3 N;varying vec2 q;void main(){N=normalize(normalMatrix*normal);
  q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:textureNoise+`varying vec3 N;varying vec2 q;uniform vec3 rose;
 void main(){
  vec2 p=q*vec2(54.,12.);
  float edge=abs(fract(p.x)-.5)*1.73;
  float braid=sin(6.283*(p.y+edge));
  float fuzz=grain2(q*vec2(238.,136.));
  float l=clamp(.45+.38*N.y-.24*N.x+.16*N.z,.13,.91);
  vec3 c=rose*l*(.9+.193*braid+.27*fuzz);
  c+=vec3(.191,.059,.012)*pow(max(.0,1.-abs(N.z)),3.)*fuzz;
  gl_FragColor=vec4(c,1.);
 }`});
