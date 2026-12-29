const quayAnswer={value:0};
// A pair of docks in port coordinates. UVs on the moorings run along
// each rope so that the twist follows the turns and the hanging bights.
function makeQuayMaterial(side){
 return new T.ShaderMaterial({uniforms:{hour:water.uniforms.t,centrePost:{value:side>0?-.49:0},waterTravel:water.uniforms.travel,answer:quayAnswer},side:T.DoubleSide,
 vertexShader:`
 attribute vec3 fibre;
 varying vec3 P,N,E,A,W;
 varying vec2 st;
 void main(){
  P=position;N=normal;W=(modelMatrix*vec4(P,1.)).xyz;st=uv;A=fibre;
  vec4 loc=modelViewMatrix*vec4(P,1.);
  E=(cameraPosition-W)*mat3(modelMatrix);
  gl_Position=projectionMatrix*loc;
 }`,
 fragmentShader:textureNoise+`
 uniform float hour,centrePost,waterTravel,answer;
 varying vec3 P,N,E,A,W;varying vec2 st;
 void main(){
  vec3 n=normalize(N),e=normalize(E);
  float id=A.x;
  float y=P.y;
  float top=max(n.y,0.);
  float moon=max(dot(n,normalize(vec3(-.45,.71,.545))),0.);
  float rim=1.-min(1.,abs(dot(n,e)));
  float glow=1.+.035*sin(hour*5.133+P.x)+.022*sin(hour*8.61)+.4*answer;
  vec3 lampPos=vec3(centrePost,.76,.31);
  vec3 L=lampPos-P;
  float d=length(L);
  vec3 l=L/max(.001,d);
  float light=glow*exp(-d*2.43)*(.51+.98*max(dot(n,l),0.));
  vec3 gold=vec3(1.,.536,.216);
  vec3 m=normalize(vec3(-.49,.88,.24));
  float r=grain2(vec2(P.x+P.z*.43,y)*21.9);
  float sparkle=pow(max(.0,dot(n,normalize(m+e))),22.);
  vec3 color=vec3(0.);
  if(id<1.5){
   // Curved latewood and minute pores keep the dark split fibres legible at an angle.
   vec2 wood=id<.5?vec2(st.x*1.46,y):vec2(y+.046*P.z,P.x);
   float seed=A.y;
   float ring=grain2(wood*vec2(5.,2.95)+seed);
   wood.x+=.017*sin(9.*wood.y+seed+2.5*ring)*(.5+.5*ring);
   float k=wood.x+.038*ring+.007*grain2(wood*vec2(13.,4.)+seed);
   float blade=grain2(vec2(62.*k,wood.y*4.42)+seed);
   float cut=grain2(vec2(13.3*k,wood.y*2.4)+seed*.71);
   float furrow=grain2(vec2(192.*k,wood.y*12.)-seed);
   float line=smoothstep(.14,.32,blade+.29*furrow);
   float crack=1.-smoothstep(.066,.18,abs(fract(12.*k+.126*cut+seed)-.5));
   float ridge=clamp(.54+.62*(cut-.5)+.33*(blade-.5)+.22*(furrow-.5),.02,.96);
   vec3 cedar=mix(vec3(.052,.018,.012),vec3(.291,.129,.045),ridge);
   cedar=mix(cedar,vec3(.148,.106,.082),.36*smoothstep(.47,.9,ring));
   vec3 tang=id<.5?normalize(vec3(n.z,.001,-n.x)):vec3(0.,1.,0.);
   vec3 bump=normalize(n+tang*(.36*(blade-.49)+.155*(furrow-.5)));
   float lit=max(.0,dot(bump,m));
   float dim=(.43+.57*line)*(1.-.62*crack*smoothstep(.2,.61,cut))*A.z;
   float below=1.-smoothstep(-.168,.031,y);
   float bay=abs(fract((P.x+1.47)/.49+.5)-.5);
   float contact=id<.5?1.:.56+.44*smoothstep(.16,.38,bay);
   float wear=.70+.30*smoothstep(-.33,.17,y);
   color=(cedar*(vec3(.161,.18,.222)+vec3(.74,.82,.94)*lit+gold*light*1.44)
          +vec3(.004,.009,.017)*(.46+lit)+gold*rim*rim*(.023+.117*light));
   color+=(gold*(.146+.33*lit)*light)*(.22+.78*smoothstep(-.24,.012,y));
   color*=dim*wear*contact;
   if(id>.5)color*=.98-.51*below;
   else{
    float dark=1.-smoothstep(.004,.048,abs(y+.135));
    color*=1.-.37*dark;
   }
   // Use the sea's three swells at the actual world-space point, even inside the glass.
   float z=W.z-waterTravel;
   float h=.036*sin(z*1.7+hour+W.x*.8)+.03*cos(W.x*1.4-hour+z*.55)+.015*sin(4.*W.x+z*3.+1.3*hour);
   float waterline=W.y-h;
   float damp=1.-smoothstep(.035,.366,waterline+.071*(blade-.54)+.103*(ring-.5));
   float meniscus=exp(-31.*abs(waterline-.021));
   vec3 reflected=reflect(-e,bump);
   float strip=pow(max(0.,1.-abs(reflected.x-.27-.16*r)),8.);
   float spill=exp(-abs(P.x-centrePost)*2.1);
   // A dark tide mark on the pile, with a fine broken silver edge.
   float stripe=1.-smoothstep(.012,.041,abs(waterline-.231+.046*ring+.012*blade));
   float hearth=exp(-abs(P.x-centrePost)*1.87-.82*abs(y));
   float bevel=smoothstep(.51,.91,abs(n.x))*(1.-smoothstep(.91,1.,abs(n.x)));
   color*=1.-.51*damp;
   color*=1.-.38*stripe;
   if(id<.5){
    color+=vec3(.022,.038,.061)*bevel*(.23+.74*blade);
    color+=gold*hearth*(.03+.118*bevel)*(.32+.68*cut)*smoothstep(-.37,.02,y);
   }
   color+=damp*(vec3(.007,.018,.032)*(.22+.86*rim+.79*lit)+(.017+.041*lit)*vec3(.54,.81,1.)*strip
           +gold*spill*.176*strip)*(.45+.55*blade);
   color+=meniscus*(vec3(.045,.106,.127)+.174*spill*gold)*(.27+.81*r);
  }else if(id<2.5){
   // Three laid strands. The same phase corrugates the actual silhouette.
   float phase=6.283185*(st.x*A.y-3.*st.y);
   float tooth=.5+.5*cos(phase);
   float ridges=.5+.5*cos(phase*6.+st.x*43.+.89*sin(st.y*37.))*(1.-smoothstep(.12,.65,fwidth(phase)));
   float fuzz=grain2(vec2(st.y*137.-st.x*A.y*33.,st.x*177.+st.y*19.));
   float outer=.46+.54*sqrt(max(.0,tooth));
   float fibre=.73+.28*fuzz+.113*ridges;
   vec3 hemp=mix(vec3(.122,.061,.025),vec3(.532,.318,.132),.17+.59*tooth+.18*fuzz);
   color=hemp*outer*fibre*(.163+.62*moon+.29*top+.73*light)*A.z;
   color+=vec3(.006,.012,.026)+gold*(.041*rim+.114*light+.12*sparkle)*outer;
   float salt=smoothstep(-.29,.135,y+.037*(fuzz-.5));
   float highlight=pow(max(0.,dot(n,normalize(l+e))),12.);
   color*=.46+.54*salt;
   color+=gold*(.33*highlight+.31*light+.084*top)*outer*(.39+.75*fuzz)*salt;
   color*=.67+.33*smoothstep(.006,.17,P.z-.285);
  }else if(id<3.5){
   float h=grain2((P.xz+P.y*.45)*38.);
   vec3 ice=mix(vec3(.016,.038,.078),vec3(.323,.459,.586),.27*top+.73*moon);
   color=ice*(.76+.23*r+.131*h)+vec3(.153,.196,.234)*sparkle;
   color+=gold*light*(.81+.42*h)*(.53+.68*top);
   color*=.63+.37*smoothstep(.061,.164,P.y);
   color+=vec3(.073,.102,.117)*rim*top;
  }else if(id<4.5){
   vec3 metal=mix(vec3(.024,.021,.018),vec3(.242,.107,.024),A.y);
   float reflected=pow(max(0.,dot(n,normalize(e+l))),18.);
   float oxidation=grain2(P.xy*33.+P.z*17.);
   color=metal*(.19+.41*moon+.41*top+.74*light)*(.56+.56*oxidation);
   color+=gold*(.58*sparkle+.048*rim+.26*light+.53*reflected)+vec3(.041,.058,.091)*moon*moon;
   color+=vec3(.226,.242,.265)*pow(max(0.,dot(n,normalize(e+m))),38.);
   color*=.47+.53*smoothstep(-.33,.12,y);
  }else if(id<5.5){
   vec2 q=st-.5;
   float seal=smoothstep(.0,.319,.5-max(abs(q.x),abs(q.y)));
   float wick=exp(-49.*q.x*q.x-9.*pow(abs(q.y+.111),2.));
   color=vec3(.368,.075,.009)+seal*(vec3(.612,.241,.028)+wick*vec3(2.811,1.523,.517))*glow;
   color+=vec3(.36,.216,.083)*exp(-abs(q.x+.276)*54.);
   float star=pow(abs(q.x)*12.,.55)+pow(abs(q.y+.08)*5.,.55);
   color+=vec3(.44,.48,.76)*(1.-smoothstep(.61,1.18,star));
   color*=A.y;
  }else{
   float gleam=pow(max(.0,dot(reflect(-e,n),m)),7.);
   color=vec3(.028,.071,.108)+vec3(.209,.355,.46)*(.68*rim+sparkle+.71*gleam)+gold*light*.83;
   color*=.62+.38*moon;
  }
  gl_FragColor=vec4(color,1.);
 }`})
}
const boardwalks=[];
function buildQuay(parent,side,distant=false){
 const points=[],normals=[],uv=[],kind=[],index=[];
 const v=(x,y,z)=>new T.Vector3(x,y,z);
 function add(geo,k,x=0,y=0,z=0,g=0,t=1){
  const a=geo.attributes,o=points.length/3;
  for(let j=0;j<a.position.count;j++){
   points.push(a.position.getX(j)+x,a.position.getY(j)+y,a.position.getZ(j)+z);
   normals.push(a.normal.getX(j),a.normal.getY(j),a.normal.getZ(j));
   uv.push(a.uv.getX(j),a.uv.getY(j));kind.push(k,g,t)
  }
  if(geo.index){for(let q of geo.index.array)index.push(q+o)}
  else for(let j=0;j<a.position.count;j++)index.push(j+o)
 }
 const pole=(x,y,z,r,h,k=0,b=r,f=0,n=12)=>add(new T.CylinderGeometry(r,b,h,n,1,true),k,x,y,z,f);
 const rail=(x,y,z,w,h,d,k=1,f=0,m=1)=>add(new T.BoxGeometry(w,h,d),k,x,y,z,f,m);
 function pillow(x,y,z,w,h,d,seed){
  const geo=new T.SphereGeometry(1,distant?8:w>.27?15:11,distant?4:6);
  const a=geo.attributes.position;
  for(let i=0;i<a.count;i++){
   let X=a.getX(i),Y=a.getY(i),Z=a.getZ(i);
   let f=sin(X*6.4+Z*3.+seed)+.61*sin(X*13.1+Z*7.2);
   a.setXYZ(i,w*X*(1.+f*.069),h*(Y*(1.+.11*f)+.115*f),d*Z*(1.+.084*f))
  }
  geo.computeVertexNormals();add(geo,3,x,y,z)
 }
 function line(nodes,r,n,turns,shade=1){
  const curve=new T.CatmullRomCurve3(nodes);
  const steps=distant?Math.max(5,Math.ceil(n*.442)):n;
  const tube=new T.TubeGeometry(curve,steps,r,distant?5:9,false);
  let {uv,position,normal}=tube.attributes;
  if(!distant)for(let j=0;j<position.count;j++){
   const a=2*pi*(uv.getX(j)*turns-3*uv.getY(j));
   const offset=r*(.092*cos(a)-.026*cos(2*a));
   position.setXYZ(j,position.getX(j)+normal.getX(j)*offset,position.getY(j)+normal.getY(j)*offset,position.getZ(j)+normal.getZ(j)*offset)
  }
  add(tube,2,0,0,0,turns,shade)
 }
 function upright(x,r,top,seed){
  // Hand-hewn facets taper towards a worn chamfer at the crown.
  const n=distant?10:16,rows=distant?[-.64,-.18,top-.026,top]:[-.64,-.385,-.278,-.183,-.062,.027,top-.036,top-.014,top];
  let geom=new T.CylinderGeometry(1,1,1,n,rows.length-1,true);
  let a=geom.attributes.position;
  for(let j=0;j<rows.length;j++)for(let i=0;i<=n;i++){
   let angle=2*pi*i/n,h=rows[rows.length-j-1],off=Math.max(0.,h-top+.026);
   let radius=r*(1.014-.078*h+.046*sin(3*angle+seed)+.023*cos(5*angle+.45*seed)+.012*sin(9*angle+seed+h*6.4))-.51*off;
   a.setXYZ(j*(n+1)+i,x+sin(angle)*radius+.017*(top-h)*sin(seed*1.76),h,.29+radius*cos(angle)+.009*(top-h)*cos(seed))
  }
  geom.computeVertexNormals();add(geom,0,0,0,0,seed,.87+.155*cos(seed*3.56))
 }
 function band(x,y,r,h,patina){
  let b=[[r-.006,y-h*.56],[r+.004,y-h*.45],[r+.006,y-h*.29],[r+.005,y+h*.36],[r+.002,y+h*.52],[r-.008,y+h*.55]];
  if(distant)b=[b[0],b[2],b[4]];
  add(new T.LatheGeometry(b.map(([a,h])=>new T.Vector2(a,h)),distant?10:15),4,x,0,.29,patina);
  if(!distant)for(let s of [-1,1])add(new T.SphereGeometry(.0104,6,4),4,x+s*r*.57,y,.292+r*.846,.39+.25*patina)
 }
 // One bay towards the bell clears the sightline to the east window.
 const middle=side>0?2:3;
 function lanternPost(x,i){
  const h=1.04,z=.29,scale=i===middle?.94:.797;
  const firstPole=points.length/3;
  const wide=i===middle?.134:.108;
  pole(x,.56,z,.071,.764,0,.091,i,12);
  pole(x,.44,z,.091,.031,4,.099,.28,12);
  pole(x,.78,z,.08,.048,4,.089,.42,12);
  pole(x,.86,z,.095,.023,4,.082,.79,12);
  pole(x,.884,z,.139,.062,4,.078,.23,8);
  pole(x,.899,z,wide*1.43,.029,4,wide*1.39,.81,8);
  for(let a=0;a<4;a++){
   let theta=pi*.5*a;
   let face=new T.PlaneGeometry(2*wide,.268);
   face.translate(0,0,wide);face.rotateY(theta);
   add(face,5,x,h,z);
   let offset=wide*(a<2?1:-1);
   rail(x+offset,h,z+wide*(a===0||a===3?1:-1),.014,.283,.014,4,.21)
  }
  for(let a=0;a<4;a++){
   const rib=new T.BoxGeometry(.009,.274,.009);
   rib.translate(wide*.57,0,wide+.004);rib.rotateY(a*pi*.5);add(rib,4,x,h,z,.64)
  }
  for(let dy of [-.119,.082,.124])rail(x,h+dy,z,wide*2.18,.011,wide*2.18,4,.59);
  pole(x,1.183,z,.189,.042,4,.166,.36,8);
  pole(x,1.211,z,.181,.018,4,.201,.88,8);
  pole(x,1.264,z,.047,.108,4,.211,.44,8);
  pole(x,1.328,z,.026,.04,4,.048,.9,8);
  pillow(x-.021,1.291,z-.014,.137,.042,.136,i+side);
  add(new T.SphereGeometry(.031,7,4),4,x,1.36,z,1);
  const lift=-.165;
  for(let j=firstPole;j<points.length/3;j++){
   let t=j*3;
   points[t]=x+(points[t]-x)*scale;
   points[t+2]=z+(points[t+2]-z)*scale;
   points[t+1]=.187+(points[t+1]-.187)*(1+lift/.853);
   if(kind[t]===5)kind[t+1]=i===middle?1:(side*x<0?.315:.483)
  }
  if(!distant)lamp(side*2.29+x*cos(.1)-side*z*sin(.1),1.48+lift,1.65+z*cos(.1)+side*x*sin(.1),1.14)
 }
 const pilings=[],coils=[],drips=[],ropeEnds=[];
 for(let i=0;i<27;i++){
  const x=(i-13)*.118,seed=i*1.81+side;
  const deck=.049+.0048*sin(i*5.1);
  rail(x,deck,-.231,.115,.114,1.052+.024*sin(seed),1,i,.83+.159*sin(3.9*i));
  if(i%2===0)rail(x,deck+.058,.28,.021,.012,.019,4,.38);
  let tilt=.019*sin(seed*2.3),depth=.155+.018*cos(i*1.63);
  const timber=new T.BoxGeometry(.113,.499,.086);
  timber.rotateZ(tilt);
  add(timber,0,x,-.211,depth-.103,seed,.47+.12*cos(seed))
 }
 rail(0,-.103,.176,3.21,.13,.144,1,4,.68);
 rail(0,-.017,.221,3.224,.048,.125,1,1,.56);
 rail(0,.032,.235,3.235,.061,.135,1,2,.92);
 rail(0,.061,.223,3.239,.013,.17,1,3,1.11);
 // Give the bottom of the dock a few deep, quiet gaps.
 for(let sign of [-1,1]){
  const timber=new T.BoxGeometry(.613,.067,.094);
  timber.rotateZ(sign*.408);add(timber,1,sign*.717,-.234,.181,3+sign,.63)
 }
 for(let i=0;i<7;i++){
  let x=-1.47+i*.49,end=i===0||i===6,lit=i===middle;
  // Keep the seven load-bearing roots. Some finish under the deck edge.
  let quiet=(side<0?[2,4]:[1,3,5]).includes(i);
  let r=lit?.133:end?.103+.006*side:quiet?.068:.085+.011*cos(2*i+side);
  let top=lit?.301:end?.247+.017*sin(i+side):quiet?.078:.221+.018*sin(1.61*i+side);
  if(i===(side>0?4:1)){top=side>0?.365:.39;r=.119}
  if(side<0&&i===0){top=.346;r=.106}
  if(side>0&&i===6){top=.407;r=.112}
  const seed=i*3+side*.81;
  pilings.push({x,r,top,quiet});
  upright(x,r,top,seed);
  band(x,-.182+.018*sin(seed),r*1.05+.006,.047,lit?.49:.16);
  if(quiet){
   band(x,.001,r+.004,.029,.12);
   pillow(x,.085,.267,r*1.08,.015,.094,seed);
   continue
  }
  band(x,top-.046,r+.006,lit?.063:.034,lit?.51:.177);
  pillow(x-.008,top+.003,.29,r*1.168,.025+.007*cos(71*x),r*1.141,i*2+side);
  if(lit)lanternPost(x,i);
  else if(end){
   // The smaller lights are recessed under the snow-capped iron lips.
   const lightY=top-.057;
   rail(x,lightY,.291+r,.119,.079,.028,4,.37);
   rail(x,lightY,.307+r,.083,.045,.008,5,.362);
   if(!distant)lamp(side*2.29+x*cos(.1)-side*(.31+r)*sin(.1),.44+lightY,1.65+(.31+r)*cos(.1)+side*x*sin(.1),.345)
  }

  if(side<0&&i===0)continue;
  let knots=[],wraps=lit?1.5:end?1:2;
  for(let m=0;m<=wraps*16;m++){
   let a=m*2*pi/16+.71;
   knots.push(v(x+(r+.019)*sin(a),top-.105-m*.00261,.29+(r+.019)*cos(a)))
  }
  line(knots,.021,Math.round(wraps*23),Math.round(wraps*10),.94);
  if(!end&&!lit){
   line([v(x-r,top-.083,.282),v(x-r*.73,top-.105,.32+r*.82),v(x+.012,top-.154,.29+r+.057),v(x+r*.88,top-.201,.313+r*.67),v(x+r,top-.176,.267)],.02,21,6,.98);
   line([v(x-.034,top-.17,.311+r),v(x-.036,top-.099,.318+r),v(x-.009,top-.089,.321+r),v(x+.072,top-.18,.336+r),v(x+.082,top-.192,.299+r)],.016,18,5,.86)
  }
 }
 // Three independent bights per side. Vary the span, slack and the part
 // of each loop that rubs over the front of the wet beam.
 const hangs=side<0?[[1,3,.353],[3,5,.061],[5,6,.134]]:[[0,2,.188],[2,4,.306],[4,6,.089]];
 for(const [a,b,dip] of hangs){
   const left=pilings[a],right=pilings[b],span=right.x-left.x,mid=left.x+.5*span;
   const l=v(left.x+left.r*.43,left.top-.121,.29+left.r*.94+.019);
   const r=v(right.x-right.r*.45,right.top-.135,.29+right.r*.94+.02);
   const depth=dip<.10?.307:.455+.017*sin(a+side);
   let sag=Math.min(l.y,r.y)-dip;
   const shift=.04*side*span;
   const path=[v(left.x+left.r*.84,l.y+.001,.29+left.r*.41),l,
    v(l.x+span*.116,l.y*.42+sag*.58,depth-.015),v(mid-.19*span+shift,sag+.09*dip,depth),
    v(mid+shift,sag,depth+.018),v(mid+.198*span+shift,sag+.134*dip,depth+.015),
    v(r.x-span*.107,r.y*.44+sag*.56,depth),r,v(right.x-right.r*.87,r.y+.012,.29+right.r*.42)];
   line(path,dip<.10?.014:.022,span>.7?44:32,Math.round(10*span+14*dip),dip>.22?1.23:dip<.1?.43:.98);
   ropeEnds.push([l,r])
 }
 for(let i=1;i<7;i++){
  const mid=pilings[i-1].x+.245;
  let snow=.026+.012*sin(i+side);
  pillow(mid,.099,.155,.293+.032*cos(i),snow,.155,i+side*5);
  if(i!==middle&&i!==middle+1&&i%2===0)pillow(mid-.073,.095,.32,.144,.046,.065,i*2);
  if(i===middle+1||i===middle||i===(side>0?6:1)){
   const run=i===middle?3:2;
   for(let c=0;c<run;c++){
    let h=.049+.09*abs(sin(i*2.86+c+side));
    const tipX=mid-.101+.048*c,tipZ=.378+.006*(c%2);
    // ice points downwards, rooted in the overhang
    pole(tipX,.072-h*.5,tipZ,.019,h,6,.0015,0,6);
    if(c===1&&i===middle+(side<0?1:0))drips.push(v(tipX,.072-h,tipZ+.005))
   }
   pillow(mid-.069,.085,.327,.128,.044,.087,i*2)
  }
 }
 const host=pilings[side>0?4:5],x=host.x;
 const coil=[v(x+.06*side,host.top-.135,.35),v(x+.054*side,host.top-.137,.441)];
 for(let j=0;j<=63;j++){
  const a=pi*2*j/21,w=(side<0?.069:.113)+.012*j/21;
  coil.push(v(x+side*(w*sin(a)+.018*sin(2*a)+.046),host.top-.14-((side<0?.073:.159)+.018*j/21)*(1.-cos(a))+.011*sin(a*1.7),.441+.00159*j+.014*cos(2*a)))
 }
 line(coil,side<0?.016:.021,94,side<0?22:35);
 coils.push(coil.length);
 line([coil[coil.length-1],v(x-.049*side,.075,.541),v(x-.159*side,.022,.52),v(x-.186*side,-.112,.476),v(x-.174*side,-.164,.487)],.017,22,6,.83);
 if(!distant)for(let j=0;j<4;j++)line([v(x-.174*side,-.16,.487),v(x-.169*side+.009*(j-1.5),-.178,.481+.003*j),v(x-.151*side+.012*(j-1.5),-.23+.022*cos(j*3.8),.485+.009*sin(j))],.006,5,2);
 for(let j=0;j<3;j++){
   let y=host.top-.147-j*.019;
   line([v(x-.059*side,y+.005,.419),v(x-.052*side,y,.508),v(x+.039*side,y-.007,.582),v(x+.12*side,y,.535),v(x+.127*side,y-.012,.405)],.009,11,4,.65)
 }
 if(side<0){
  let mid=pilings[0].x+.245;
  for(let s of [-1,1]){
   const u=mid+s*.134;
   let railG=new T.BoxGeometry(.038,.65,.042);railG.rotateX(-.091);add(railG,0,u,-.166,.43,4+s);
   add(new T.SphereGeometry(.014,6,4),4,u,.031,.426,.7)
  }
  for(let s of [-1,1])rail(mid+s*.134,.02,.362,.033,.037,.173,4,.41);
  for(let j=0;j<4;j++)rail(mid,-.018-j*.126,.44+j*.012,.258,.031,.044,1,j,.78)
 }
 let geo=new T.BufferGeometry();
 for(let [name,attr,size] of [['position',points,3],['normal',normals,3],['uv',uv,2],['fibre',kind,3]])geo.setAttribute(name,new T.Float32BufferAttribute(attr,size));
 geo.setIndex(index);
 if(distant)return geo;
 let jet=mesh(parent,geo,makeQuayMaterial(side),side*2.29,.44,1.65);
 jet.rotation.y=-side*.10;
 jet.userData={pilings,coils,drips,ropeEnds,near:geo,far:buildQuay(parent,side,true)};
 for(const [i,p] of pilings.entries())water.uniforms.logWidth.value[i+(side<0?0:7)]=p.r*1.049;
 boardwalks.push(jet)
}

// Cast brass with a dark return inside the lip. The four-point star
// on the shoulder is cut into the metal, with a narrow bevel round it.
function makeWindbell(parent){
 let profile=[[.001,.006],[.081,.006],[.094,.003],[.098,-.012],[.137,-.026],
  [.191,-.067],[.219,-.113],[.231,-.147],[.239,-.15],[.241,-.16],[.236,-.169],
  [.24,-.21],[.25,-.31],[.269,-.373],[.279,-.385],[.291,-.392],[.295,-.399],
  [.29,-.406],[.303,-.424],[.337,-.462],[.37,-.48],[.389,-.487],[.395,-.496],
  [.394,-.515],[.388,-.521],[.364,-.527],[.347,-.519],[.347,-.506],[.31,-.483],
  [.278,-.446],[.231,-.367],[.199,-.221],[.182,-.145],[.137,-.093],[.001,-.059]];
 const geo=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),96);
 const cast=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{swing:{value:0},strike:{value:0}},
 vertexShader:`varying vec3 N,D,P;varying float h;
 void main(){vec4 q=modelViewMatrix*vec4(position,1.);
  D=-q.xyz;N=normalMatrix*normal;P=position;h=uv.y;gl_Position=projectionMatrix*q;}`,
 fragmentShader:textureNoise+`
 varying vec3 N,D,P;varying float h;uniform float swing,strike;
 float ridge(float x,float w){return exp(-abs(x)/w);}
 float stroke(vec2 p,vec2 a,vec2 b){
  vec2 d=b-a;return length(p-a-clamp(dot(p-a,d)/dot(d,d),0.,1.)*d);
 }
 // Unwrap the skirt in arc length. The guide's tail, dorsal and eye
 // are cut into the same surface as the star, including during a swing.
 float engraving(vec2 q){
  vec2 p=q-vec2(-.154,-.004);
  p.y+=.013*sin(22.*p.x);
  float fish=abs(length(vec2(p.x*.516,p.y))-.030);
  fish=min(fish,stroke(p,vec2(-.056,.002),vec2(-.104,.043)));
  fish=min(fish,stroke(p,vec2(-.056,.002),vec2(-.106,-.024)));
  fish=min(fish,stroke(p,vec2(-.104,.043),vec2(-.086,.007)));
  fish=min(fish,stroke(p,vec2(-.086,.007),vec2(-.106,-.024)));
  fish=min(fish,stroke(p,vec2(-.037,-.023),vec2(-.052,-.046)));
  fish=min(fish,stroke(p,vec2(-.052,-.046),vec2(.005,-.029)));
  fish=min(fish,length(p-vec2(.027,-.005))-.0022);
  // A wake continuing around the other side of the mouth.
  float swell=abs(q.y-.014*sin(q.x*33.-1.)-.014*sin(q.x*14.));
  float spray=abs(q.y-.016-.028*sin(q.x*29.-1.));
  return min(fish,min(max(swell,abs(q.x-.19)-.112),max(spray,abs(q.x-.204)-.069)));
 }
 void main(){
  vec3 n=normalize(N),v=normalize(D);if(!gl_FrontFacing)n=-n;
  float phi=atan(P.x,P.z),y=-P.y;
  vec2 q=vec2(.25*phi,y-.27);
  float g=grain2(q*vec2(89.,109.)),p=grain2(q*vec2(29.,31.));
  float tool=grain2(q*vec2(22.,590.));
  float pits=grain2(q*vec2(337.,272.));
  vec3 r=reflect(-v,normalize(n+vec3(.017*(g-.5),.022*(tool-.5),.025*(p-.5))));
  float fres=pow(1.-clamp(abs(dot(v,n)),0.,1.),2.7);
  float sky=smoothstep(-.2,.72,r.y);
  float side=abs(r.x);
  // Discoloured hollows and rubbed edges share the lathed surface.
  // Reflections use the normal in view space. Wear stays on the bell.
  float etch=ridge(y-.174,.0019)+ridge(y-.367,.0019)+ridge(y-.424,.0023);
  float lip=ridge(y-.497,.008)+ridge(y-.144,.004)+ridge(y-.392,.004);
  float rub=smoothstep(.43,.503,y)*(.54+.46*p);
  float age=grain2(q*vec2(13.,27.)+.43*g);
  float oxide=smoothstep(.48,.87,.42*age+.27*p+.19*g+.12*pits);
  float old=oxide*(1.-.72*rub);
  float polish=clamp(.48+.52*rub+.27*lip-.37*old+.12*(tool-.5),.05,1.);
  float crest=1.-smoothstep(.031,.119,y);
  float frontage=1.-smoothstep(.56,.97,side);
  float litSide=1.-smoothstep(.41,.84,abs(r.y));
  float coarse=.76+.23*tool+.13*pits;
  float scratch=ridge(y-.467+.0011*sin(43.*phi),.0009)*smoothstep(.31,.7,p);
  vec3 alloy=mix(vec3(.145,.055,.013),vec3(.075,.055,.028),old*.68);
  vec3 c=alloy*(.49+.6*sky+.46*frontage+.13*age)*coarse;
  c+=vec3(.133,.071,.018)*(.11+.89*sky)*(.34+.66*frontage)*(.58+.42*age);
  // A broad bank of window light left of the star. The inner bar is
  // nearly lost in the satin finish, unlike the bead on the lower lip.
  float left=r.x+.403-.05*r.y;
  float width=.252-.114*polish;
  float pane=exp(-left*left/(width*width))*litSide;
  float sash=1.-.31*ridge(r.y-.18,.085);
  float edge=ridge(r.x+.877,.097)+.56*ridge(r.x-.872,.137);
  float moon=ridge(r.x-.932,.093)*(.19+.81*sky);
  float roll=ridge(r.y-.496,.27);
  float rail=ridge(r.y+.55,.155);
  float flash=exp(-27.*(strike-.35)*(strike-.35));
  vec3 gold=vec3(1.19,.651,.184);
  float broad=exp(-4.17*left*left)*(.25+.75*sky);
  float shoulder=exp(-8.8*left*left)*(.11+.89*sky)*crest;
  c+=gold*(.29*broad+.53*pane*sash+.155*rail+.093*roll+.15*edge+.21*lip)*(.55+.55*polish);
  c+=vec3(1.,.885,.526)*(.72*shoulder+.17*pane*polish+.084*lip*frontage);
  c+=vec3(.323,.347,.393)*(.31*moon+.24*fres+.054*roll);
  c*=.91+.081*tool+.074*g;
  c*=1.-.65*etch-.23*scratch;
  float bevel=ridge(y-.177,.0017)+ridge(y-.371,.0016)+ridge(y-.428,.0015);
  float worn=bevel*.29+lip*.51+rub*.23;
  c+=gold*worn*(.27+.7*polish)*(.28+.41*frontage+.62*pane);
  float gleam=ridge(r.x+.306-.042*r.y,.044+.021*old);
  c+=vec3(1.21,.958,.644)*gleam*(.147+.72*worn)*(.33+.67*sky+.21*swing);
  c*=1.-.47*(1.-smoothstep(.012,.058,y))*(1.-.61*crest);
  // Tarnish mutes the bell between the burnished beads. The soft
  // occlusion from the canopy deepens the narrow neck.
  float opening=.392+.41*lip+.24*shoulder+.157*pane+.11*bevel;
  float hollow=.37*ridge(r.x-.48,.19)+.21*ridge(r.x+.78,.09);
  c*=vec3(1.02,.908,.786)*opening*(1.-hollow);
  c+=gold*.128*ridge(y-.5,.0036)*(.29+.71*frontage);
  // The upper curve picks up a small round reflection of the lantern.
  vec2 spot=vec2(left+.013,r.y-.746);
  c+=vec3(1.66,1.193,.662)*exp(-86.*dot(spot,spot))*(1.-smoothstep(.076,.14,y));
  c+=vec3(.871,.557,.226)*ridge(y-.486,.0087)*ridge(left+.096,.164);
  if(h>.75)c*=.063+.12*rail;
  else if(abs(q.x)<.344&&abs(q.y)<.102){
   float a=clamp(length(fwidth(q))*.51,.00054,.016);
   float mark=pow(abs(q.x)/.059,.58)+pow(abs(q.y)/.071,.58)-1.;
   float edge=mark*.026;
   float star=1.-smoothstep(-a,a,edge);
   float trace=engraving(q);
   float line=(1.-smoothstep(.0022-a,.0037+a,trace))*min(1.,.0051/a);
   float running=clamp((strike-.428)*.918,-.5,.48);
   float spark=ridge(q.x-running,.065);
   float eye=ridge(length(q-vec2(-.127,-.0163)),.0062)*ridge(running+.127,.042);
   c+=vec3(2.31,1.52,.709)*eye;
   float blaze=smoothstep(.218,.432,strike)*(1.-smoothstep(.56,1.43,strike));
   c=mix(c,c*.158+vec3(.013,.004,.001),max(star,line)*.86);
   // A bevel catches the same moving light as the curved surface.
   c+=gold*(ridge(edge,.0021+a*.29)*.327+ridge(trace-.005,.0014)*.192)*(.69+.39*polish);
   c+=vec3(1.72,1.09,.384)*(line*spark*2.4+star*blaze*1.04+ridge(length(q),.048)*blaze*.53);
  }
  gl_FragColor=vec4(c+gold*flash*.066,1.);
 }`});
 return mesh(parent,geo,cast,0,-.194,0)
}
// Windbell fittings. The boat sees the same two carved faces before and
// after collection. Pack all rigid parts sharing a pivot into one draw.
const bellHardware=new T.ShaderMaterial({
 side:T.DoubleSide,
 uniforms:{strike:{value:0}},
 vertexShader:`attribute float finish;varying float kind;varying vec3 N,P,D;varying vec2 st;
 void main(){
  P=position;st=uv;kind=finish;N=normalMatrix*normal;
  vec4 v=modelViewMatrix*vec4(P,1.);
  D=-v.xyz;gl_Position=projectionMatrix*v;
 }`,
 fragmentShader:textureNoise+`
 uniform float strike;varying float kind;varying vec3 N,P,D;varying vec2 st;
 float stripe(float d,float width){return exp(-abs(d)/width);}
 void main(){
  vec3 n=normalize(N),v=normalize(D);if(dot(n,v)<0.)n=-n;
  vec3 r=reflect(-v,n);
  float face=max(0.,dot(n,normalize(vec3(-.53,.6,.61))));
  float rim=pow(max(0.,1.-abs(dot(n,v))),2.);
  float glow=smoothstep(.34,.59,strike)*(1.-smoothstep(.68,1.52,strike));
  float key=stripe(r.x+.38,.119)*(.26+.74*smoothstep(-.3,.58,r.y));
  float chase=stripe(r.y+.39,.092)+.46*stripe(r.x-.68,.18);
  float pore=grain2(P.xy*293.+P.z*72.);
  vec3 honey=vec3(1.,.56,.153);
  vec3 c;
  if(kind<1.5){
   // Turned bronze and a pair of rubbed gold edges on the striker.
   float lathe=grain2(vec2(P.x*142.,P.y*811.));
   float tarnish=grain2(P.xy*56.+P.z*16.);
   float hard=step(.5,kind);
   c=mix(vec3(.119,.039,.008),vec3(.31,.119,.024),hard);
   c*=.23+.82*face+.53*tarnish;
   c+=honey*(.91*key+.34*chase+.16*rim+.14*glow);
   c+=vec3(.178,.18,.209)*stripe(r.y-.55,.105)*(.44+.56*face);
   c+=vec3(.58,.402,.176)*stripe(r.x+.41,.038)*smoothstep(.12,.56,r.y);
   c*=(.52+hard*.43)*(.64+.21*lathe+.255*pore+.19*tarnish);
   if(kind<.5)c*=.49+.51*smoothstep(.338,.421,-P.y);
  }else if(kind<3.5){
   // Lacquered silk binding and a two-ply hanging line.
   float cord=step(2.5,kind);
   float twist=cos(6.283*(st.x*mix(22.,37.,cord)+st.y*2.));
   float silk=pow(max(0.,1.-abs(dot(n,normalize(vec3(.72,.19,.59))))),3.);
   c=mix(vec3(.475,.011,.009),vec3(.238,.079,.014),cord)*(.283+.74*face+.18*rim);
   c+=vec3(.393,.061,.024)*(silk+.38*rim)+honey*(.24*key+.082*chase);
   c*=.815+.114*twist+.115*pore;
  }else{
   // Thin slivers of cedar, bound with scarlet thread. Carve the
   // moon and star directly in local space, including the flying pieces.
   vec2 p=vec2(P.x,P.y+.356);
   float after=strike-(kind<4.5?.243:.548);
   float note=exp(-66.*after*after);
   float bore=grain2(vec2(81.*p.x,5.*p.y));
   float bark=grain2(vec2(620.*p.x+1.64*bore,p.y*21.));
   float grain=grain2(vec2(271.*p.x+1.7*bark,p.y*22.));
   float bright=clamp(.389+.36*bore+.43*grain+.19*bark,0.,1.);
   c=mix(vec3(.123,.027,.006),vec3(.498,.189,.038),bright);
   float lip=smoothstep(.031,.046,abs(p.x));
   float knot=1.-smoothstep(.015,.0165,abs(p.y+.055));
   float w=clamp(fwidth(p.y)*.58,.00044,.008);
   vec2 q=p-vec2(.0,.021);
   float symbol=kind<4.5?
    max(length(q)-.026,.0245-length(q-vec2(.011,.008))):
    (pow(abs(q.x)/.029,.59)+pow(abs(q.y)/.042,.59)-1.)*.024;
   float mark=1.-smoothstep(-w,w,symbol);
   float gilt=max(lip*.75,stripe(abs(p.y+.055)-.021,.0013));
   gilt=max(gilt,stripe(abs(p.y)-.094,.0016));
   c=mix(c,vec3(.55,.012,.007)*(.79+.17*cos(p.y*997.)),knot);
   c*=.39+.39*face+.17*pore+.26*abs(n.z);
   c*=1.-.62*stripe(p.y-.103,.021);
   c+=vec3(.201,.133,.062)*key+vec3(.112,.132,.161)*rim;
   c=mix(c,c*.27,1.-smoothstep(w,.004+w,symbol));
   c+=honey*(gilt*(.54+.39*face)+mark*(.987+.56*glow+.31*key+note*1.45));
   c+=honey*(.072+.36*glow+.814*note)*stripe(length(q),.032);
  }
  gl_FragColor=vec4(c,1.);
 }`
});
function castParts(parent,make){
 const xyz=[],nor=[],uv=[],finish=[],idx=[];
 function add(g,k,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x,y,z);
  let a=g.attributes,start=xyz.length/3;
  for(let i=0;i<a.position.count;i++){
   xyz.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));
   nor.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));
   uv.push(a.uv.getX(i),a.uv.getY(i));finish.push(k)
  }
  if(g.index)for(let j of g.index.array)idx.push(start+j);
  else for(let j=0;j<a.position.count;j++)idx.push(start+j);
  g.dispose()
 }
 const cord=(path,r,k,steps=18,n=7)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(a=>new T.Vector3(...a))),steps,r,n,false),k);
 make(add,cord);
 const g=new T.BufferGeometry();
 for(let [name,arr,num] of [['position',xyz,3],['normal',nor,3],['uv',uv,2],['finish',finish,1]])g.setAttribute(name,new T.Float32BufferAttribute(arr,num));
 g.setIndex(idx);return mesh(parent,g,bellHardware,0,0,0)
}
function bellWeight(parent){
 return castParts(parent,(add,cord)=>{
  const profile=[[.001,-.312],[.022,-.313],[.026,-.334],[.056,-.356],[.074,-.391],[.084,-.412],[.085,-.431],[.079,-.445],[.069,-.462],[.054,-.471],[.041,-.484],[.031,-.491],[.001,-.492]];
  add(new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),32),0);
  add(new T.CylinderGeometry(.013,.019,.342,10),0,0,-.154);
  for(let [y,r,t] of [[-.337,.031,.005],[-.401,.079,.0042],[-.414,.085,.0022],[-.472,.053,.004]]){
   add(new T.TorusGeometry(r,t,6,32),1,0,y,0,pi/2)
  }
  add(new T.TorusGeometry(.037,.0085,8,30),1,0,-.515,0,0,.16);
  // Pass one bight through the eye, loop behind, tuck under a crossed wrap.
  cord([[-.022,-.566,-.019],[-.043,-.528,-.034],[-.013,-.512,-.02],[.012,-.516,.018],[.039,-.542,.024],[.014,-.582,-.001]],.0148,2);
  cord([[.016,-.58,.005],[-.031,-.566,.011],[-.044,-.542,.026],[-.023,-.528,.023],[.026,-.556,-.014],[.034,-.574,-.026]],.0152,2);
  for(let i=-1;i<=1;i++){
   add(new T.TorusGeometry(.034,.0124,9,26),2,0,-.568+.012*i,.006,pi/2,.14,-.3+.055*i)
  }
  cord([[.032,-.587,.007],[.017,-.58,.042],[-.008,-.556,.052],[-.024,-.541,.035],[-.033,-.54,.008]],.011,2,14);
 })
}
function bellLeaf(parent,side,flying){
 return castParts(parent,(add,cord)=>{
  const outline=new T.Shape();
  outline.moveTo(-.04,-.081);outline.lineTo(-.038,.074);
  outline.quadraticCurveTo(-.037,.103,-.013,.108);outline.lineTo(.011,.108);
  outline.quadraticCurveTo(.039,.104,.039,.072);
  outline.lineTo(.041,-.081);outline.lineTo(.028,-.1);
  outline.quadraticCurveTo(0,-.115,-.028,-.1);outline.closePath();
  const hole=new T.Path();hole.absarc(0,.078,.0139,0,2*pi,true);outline.holes.push(hole);
  add(new T.ExtrudeGeometry(outline,{depth:.013,bevelThickness:.004,bevelSize:.004,bevelSegments:2,curveSegments:6}),side<0?4:5,0,-.356,-.0065);
  add(new T.TorusGeometry(.0118,.0034,6,16),1,0,-.278,.0103);
  add(new T.TorusGeometry(.025,.0044,7,22),1,0,-.257,.0,0,pi*.454);
  if(!flying){
   cord([[0,.017,0],[side*.004,-.092,.009],[-side*.007,-.152,.005],[0,-.229,0],[0,-.247,-.009]],.0055,3,22);
   for(let j=0;j<3;j++)add(new T.TorusGeometry(.008,.003,6,10),2,-.001*side,-.207-.006*j,0,pi/2)
   add(new T.SphereGeometry(.0126,10,7),1,0,-.228,0);
  }
 })
}

// Integrate a unit tangent down the two strips. Travelling bends lag
// behind the clapper while the silk at the knot stays put.
function bellStreamers(parent){
 const fabric=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{hour:water.uniforms.t,swing:{value:0}},
 vertexShader:`varying vec2 cloth;varying vec3 surface;
 void main(){
  cloth=uv;
  vec4 q=modelViewMatrix*vec4(position,1.);
  surface=q.xyz;gl_Position=projectionMatrix*q;
 }`,
 fragmentShader:textureNoise+`
 varying vec2 cloth;varying vec3 surface;uniform float hour,swing;
 void main(){
  vec3 n=normalize(cross(dFdx(surface),dFdy(surface)));
  vec3 v=normalize(-surface);if(dot(n,v)<0.)n=-n;
  float p=cloth.y,u=cloth.x;
  float edge=min(u,1.-u);
  float warp=grain2(cloth*vec2(67.,15.));
  float nap=grain2(cloth*vec2(45.,291.));
  float weft=.47+.53*cos(p*844.);
  float resolve=1.-smoothstep(.001,.006,fwidth(p));
  float fold=.62+.38*sin(14.*u+4.*p+.4*sin(2.3*hour));
  float facing=abs(dot(n,normalize(vec3(-.51,.55,.72))));
  float glint=pow(max(0.,dot(n,normalize(vec3(-.44,.39,.83)))),9.);
  float rim=pow(max(0.,1.-abs(dot(n,v))),3.);
  vec3 c=mix(vec3(.153,.0026,.006),vec3(.662,.017,.012),.67*facing+.33*fold);
  c*=.75+.17*warp+.161*nap+.06*weft*resolve;
  c+=vec3(.25,.035,.017)*glint*(.53+.38*fold+.22*warp);
  c+=vec3(.36,.033,.012)*rim*(.67+.33*nap);
  float seam=exp(-abs(edge-.061)*99.)+exp(-abs(p-.948)*340.);
  float thread=step(.13,fract(p*49.))*.49+.49;
  c+=vec3(.951,.395,.084)*seam*mix(.61,thread,resolve)*(.38+.38*facing+.28*abs(swing));
  c+=vec3(.314,.027,.009)*smoothstep(.963,1.,p)*nap;
  c*=.39+.61*smoothstep(.017,.19,p);
  gl_FragColor=vec4(c,1.);
 }`});
 const rows=32,cols=8,count=(rows+1)*(cols+1);
 const xyz=new T.BufferAttribute(new Float32Array(count*6),3).setUsage(T.DynamicDrawUsage);
 const uv=[],index=[],g=new T.BufferGeometry();
 for(let a=0;a<2;a++)for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  let m=a*count+i*(cols+1)+j;
  uv.push(j/cols,i/rows);
  if(i&&j)index.push(m-cols-2,m-cols-1,m,m-cols-2,m,m-1)
 }
 g.setAttribute('position',xyz);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);
 g.boundingSphere=new T.Sphere(new T.Vector3(0,-.765,.01),.531);
 let tails=mesh(parent,g,fabric,0,0,0);
 tails.userData.wind=(t,age)=>{
  let lag=q=>q>0?sin(q*8)*exp(-.87*q):0;
  for(let a=0;a<2;a++){
   let s=2*a-1,L=a?.324:.404,x=s*.014,y=-.57,z=.004+s*.008;
   for(let i=0;i<=rows;i++){
    let p=i/rows;
    const breeze=t*3.13-6.68*p+.411*s;
    const slack=lag(age-.18*p);
    const release=smooth(.0,.16,p);
    const bend=.113*s+.194*s*exp(-3.*p)+release*((.156+.385*p)*sin(breeze)+.076*cos(8.13*p-1.8*t)-.436*slack);
    const drift=.072+.093*s+release*(.134*cos(1.77*t-5.82*p)+.115*slack);
    if(i){x+=L/rows*sin(bend)*cos(drift);y-=L/rows*cos(bend)*cos(drift);z+=L/rows*sin(drift)}
    const turn=s*.316+.82*sin(.71+breeze+.62*s)*p+.35*p*slack;
    const width=(.051+.046*smooth(0,.23,p)-.018*p)*(.96+.047*cos(4.1*p+s));
    const ax=cos(turn)*cos(bend),ay=cos(turn)*sin(bend),az=sin(turn);
    for(let j=0;j<=cols;j++){
     const u=j/cols-.5;
     const depth=(.0051*cos(u*11.+s*2.5+p*5.41)+.0031*sin(u*19.-p*7.))*(.6+.4*p);
     const cut=(.017*s*u+.013*(.5-abs(u*2)))*smooth(.908,1,p);
     const span=u*width;
     xyz.setXYZ(a*count+i*(cols+1)+j,x+span*ax-depth*az,y+span*ay+cut,z+span*az+depth*cos(turn))
    }
   }
  }
  xyz.needsUpdate=true
 };
 tails.userData.wind(0,0);return tails
}
// Loose powder from the two eaves follows one local clock, even on pause.
// Stagger the two falls to follow the first outward and return strokes.
function loosePowder(){
 const g=new T.BufferGeometry(),origin=[],motion=[];
 for(let i=0;i<46;i++){
  let side=i<27?1:-1,phase=1.718*i,x=.801+.079*cos(phase)+.026*sin(8*i);
  origin.push(side*x,2.6-x*.386,.145+.055*sin(phase*5));
  motion.push((side===1?.117:.478)+.112*(.5+.5*cos(i*17)),.139*side+.124*sin(phase),.045+.067*cos(phase*4),.55+.4*cos(i*7.8))
 }
 g.setAttribute('position',new T.Float32BufferAttribute(origin,3));
 g.setAttribute('flight',new T.Float32BufferAttribute(motion,4));
 const material=new T.ShaderMaterial({
  uniforms:{age:{value:0},pixels:{value:1}},transparent:true,depthWrite:false,
  vertexShader:`uniform float age,pixels;attribute vec4 flight;varying float opacity;
  void main(){
   float t=max(age-flight.x,0.);
   vec3 p=position+vec3(flight.y*t+t*t*.052,flight.z*t-1.56*t*t,.14*t+.086*t*flight.w);
   vec4 q=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*q;
   opacity=smoothstep(0.,.048,t)*(1.-smoothstep(.57,.955,t));
   gl_PointSize=clamp(pixels*projectionMatrix[1][1]*(.004+.016*flight.w)*length(modelViewMatrix[0].xyz)/max(.1,-q.z),1.2,16.);
  }`,
  fragmentShader:`varying float opacity;void main(){
   float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.909,.788,.83*opacity*(1.-smoothstep(.16,.49,d)));
  }`
 });
 const flakes=new T.Points(g,material);flakes.visible=false;flakes.frustumCulled=false;
 port.add(flakes);flakes.position.z=1.02;return flakes
}
