// Behind the glass. All distances are expressed in the same harbour coordinates.
const jetty=new T.Scene(),cabin=pos(group(jetty),0,.63,0),shellWood=group(cabin),room=group(cabin),porch=group(cabin),door=pos(group(shellWood),-.78,0,2.97);
const visitingSky=skybox.clone();jetty.add(visitingSky);
jetty.fog=new T.FogExp2(0x22476a,.014);
jetty.add(new T.HemisphereLight(0xffe4c7,0xb68b91,1.33),pos(new T.DirectionalLight(0xffce9a,2),-3,6,2));
const woodMat=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{cedar:{value:cedar},t:{value:0},fire:{value:1},interior:{value:0},walker:{value:new V()},friend:{value:new V()},glowPoint:{value:new T.Vector4()},toes:{value:Array.from({length:8},()=>new T.Vector3())}},
 vertexShader:`uniform float interior;attribute float kind;attribute vec4 lumber;varying vec4 cut; varying float k;varying vec3 P,N,C;
 void main(){vec4 w=modelMatrix*vec4(position,1.);
 #ifdef ROOM
 // Fold the indoor set under the gable in the exterior view. No fragment
 // discard, so occluded surfaces still benefit from the early depth test.
 if(interior<.34)w.y=min(w.y,6.531-.422*abs(w.x));
 #endif
 P=w.xyz-vec3(0.,.63,0.);C=color;k=kind;cut=lumber;N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:textureNoise+plankGLSL+`varying vec3 P,N,C;varying float k;uniform float t,fire,interior;uniform vec3 walker,friend;uniform vec4 glowPoint;uniform vec3 toes[8];
 float sq(float x){return x*x;}
 float pool(vec3 d,vec3 n,float s){return (.17+.83*max(dot(normalize(d),n),0.))/(.54+s*dot(d,d));}
 void main(){
 vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
 vec2 u=abs(n.y)>.62?P.xz:vec2(P.x+.93*P.z,P.y);
 float fine=hash2(floor(443.*u)),coarse=grain2(u*3.1);
 float inside=interior*(1.-smoothstep(2.72,3.11,P.z));
 vec3 c=C;
 #ifndef ROOM
 if(k>9.5){
  vec3 l=normalize(vec3(sign(P.x)*2.91-P.x,1.62-P.y,-.21));
  float edge=pow(1.-abs(dot(n,normalize(cameraPosition-P-vec3(0.,.63,0.)))),2.);
  float light=max(dot(l,n),0.);
  float spec=pow(max(dot(normalize(vec3(.36,.72,.65)),n),0.),14.);
  vec3 rim=vec3(.47,.209,.056);
  vec3 obj=C*(.41+.69*light+.23*n.y)+vec3(.045,.016,.009)+rim*(.57*edge+.45*spec);
  if(k>10.5&&k<11.5){
   float rib=cos(124.*P.x+sin(6.*P.y));
   obj=vec3(1.63,.775,.211)*(.78+.32*max(0.,n.z)+.066*rib);
  }
  if(k>11.5&&k<12.5)obj+=vec3(.038,.11,.023)*(.6+max(0.,n.y))+.44*rim*edge;
  if(k>12.5)obj+=C*(.33+.42*dot(n,vec3(-.54,.78,.31)));
  gl_FragColor=vec4(obj*(.95+.1*fine),1.);return;
 }
 if(k>8.5){
  float slate=grain2(u*vec2(9.,27.)+vec2(.86*coarse));
  float split=grain2(u*vec2(34.,10.)-.67*slate);
  float crag=grain2(u*3.8+slate*.33);
  float shine=pow(max(0.,dot(n,normalize(vec3(-.53,.75,.94)))),7.);
  vec3 shale=mix(vec3(.008,.015,.024),vec3(.044,.063,.103),.61*max(0.,n.y)+.39*crag);
  shale*=.61+.58*slate+.19*split;
  shale+=vec3(.047,.082,.16)*shine*crag*(.41+.59*slate);
  shale+=vec3(.072,.026,.007)*exp(-1.47*length(vec2(abs(P.x)-3.27,P.z-6.43)));
  gl_FragColor=vec4(shale*smoothstep(-.724,-.32,P.y),1.);return;
 }
 if(k>7.5){
  // Honey panes. Ice gathers around the sash and catches the cold outside.
  float ax=abs(P.x)-2.91;
  vec2 q=vec2((ax-.677*floor(ax/.677+.5))/.615,(P.y-1.39-.909*step(1.844,P.y))/.849);
  vec2 gap=.5-abs(q);
  float edge=min(gap.x,gap.y);
  float lace=grain2(u*11.3)+.51*grain2(33.*u)+.28*grain2(76.*u);
  float frost=1.-smoothstep(.01,.103,edge+.091-.113*lace);
  float draft=grain2(vec2(ax*27.,P.y*10.));
  float reflection=pow(.5+.5*cos(7.8*P.y+ax*.9+draft),9.);
  float iceflower=smoothstep(.61,.82,grain2(51.*q+3.1*lace))*(1.-smoothstep(.035,.143,edge));
  vec3 eye=cameraPosition-P-vec3(0.,.63,0.);
  vec2 back=vec2(P.x-2.91*sign(P.x),P.y)-.27*clamp(eye.xy/max(1.3,eye.z),vec2(-1.),vec2(1.));
  float a=back.x,h=back.y;
  float pleat=.66+.24*sin(32.*a+sin(h*3.+P.x))+.091*sin(62.*a+h);
  float lamp=exp(-2.63*length(vec2(a+(P.x<0.?.005:.42),h-(P.x<0.?1.52:1.69))));
  float folds=smoothstep(.86,.914,abs(a)+.20*sq(h-1.56)+.022*sin(h*4.));
  float shelf=1.-smoothstep(.011,.05,abs(h-(P.x<0.?2.19:2.37)));
  float dark=.30*shelf*smoothstep(.37,.82,abs(a-.43*sign(P.x)));
  float shade=1.-.48*smoothstep(2.14,2.94,h)-.18*abs(a);
  vec3 amber=mix(vec3(.84,.319,.071),vec3(.56,.108,.032)*pleat,folds);
  vec3 glow=(amber*shade+vec3(1.73,.797,.233)*lamp)*(1.-dark);
  glow*=.55+.45*smoothstep(.0,.175,edge);
  glow+=vec3(.124,.06,.02)*coarse;
  glow=mix(glow,vec3(.248,.191,.132)+vec3(.34,.247,.137)*lace,.42*frost);
  glow+=vec3(.092,.124,.147)*smoothstep(.11,.3,P.y-2.18)*(.48+.56*coarse);
  glow+=vec3(.114,.178,.216)*(.411*reflection+iceflower);
  gl_FragColor=vec4(glow*(.96+.074*fine),1.);return;
 }
 if(k>6.5){
  vec3 view=normalize(cameraPosition-P-vec3(0.,.63,0.));
  float spec=pow(1.-abs(dot(view,n)),2.);
  float warm=exp(-abs(P.y-3.02)*2.9);
  vec3 ic=mix(vec3(.054,.116,.186),vec3(.68,.411,.209),warm*.71);
  ic+=vec3(.342,.456,.681)*spec+.23*pow(abs(n.x),6.);
  gl_FragColor=vec4(ic*(.65+.32*max(0.,n.z)+.086*coarse),1.);return;
 }
 #endif
 if(k>2.5&&k<3.5){gl_FragColor=vec4(c*(.59+.34*coarse+.09*fine+.08*sin(24.*P.x))*mix(1.,.68+.32*sin(3.19*P.y),smoothstep(2.7,3.11,P.z)),1.);return;}
 float rubbed=0.;
 if(k<1.5){
  if(cut.z>.5){
   vec3 fibre=readCedar();
   rubbed=fibre.y;
   float age=grain2(vec2(cut.x*2.9+cut.z,cut.y*.85+cut.w));
   float lime=.14+.216*(1.-fibre.z)+.091*age;
   c=mix(c,vec3(dot(c,vec3(.33,.55,.12))),lime);
   float rings=clamp(.98+1.33*(fibre.x-.98),.131,1.91);
   c*=rings*(.59+.405*age+.22*fibre.z)*(.87+.26*fine);
   c+=vec3(.067,.043,.027)*rubbed;
  }else c*=.81+.25*coarse+.13*fine;
 }else if(k<2.5){
  c*=.83+.11*fine+.1*grain2(u*16.);
 }else if(k>5.5){
  float f=grain2(u*8.)*.5+grain2(u*22.)*.31+grain2(u*54.)*.19;
  c*=.48+.73*f+.27*coarse+.1*fine;
 }else if(k>4.5){
  vec2 a=(P.xz-vec2(0.,.25))/vec2(2.65,1.65);float r=length(a),theta=atan(a.y,a.x);
  float petal=r+.074*cos(theta*10.)+.021*sin(theta*20.);
  float embroidery=abs(fract(petal*3.37+.18)-.5);
  float gilt=smoothstep(.39,.5,embroidery)*.82;
  gilt=max(gilt,smoothstep(.88,.99,cos(82.*r)));
  if(r>.81)gilt=max(gilt,smoothstep(.5,1.,cos(theta*48.)*sin(43.*r)));
  c=mix(mix(vec3(.054,.115,.118),vec3(.46,.042,.022),smoothstep(.25,.35,cos(r*14.))),vec3(.95,.54,.214),gilt);
  c*=.64+.39*fine+.13*cos(244.*P.x);
 }
 float moon=dot(n,normalize(vec3(-.54,1.,.23)));
 vec3 l=mix(vec3(.074,.124,.203)+vec3(.13,.235,.367)*max(moon,0.),vec3(.071,.053,.054),inside);
 vec3 f=vec3(-3.27,.79,-2.12)-P;
 float flash=fire*(1.+.06*sin(7.*t)+.042*cos(11.5*t));
 l+=vec3(3.89,1.437,.347)*flash*pool(f,n,.54)*inside;
 l+=vec3(1.,.522,.218)*pool(vec3(2.9,1.62,-1.49)-P,n,.37)*inside*2.4;
 l+=vec3(.161,.368,.819)*pool(vec3(.15,2.16,-2.98)-P,n,.22)*inside;
 l+=vec3(.89,.48,.231)*pool(vec3(0.,3.9,.23)-P,n,.123)*inside;
 vec3 wall=vec3(abs(P.x),P.y,P.z);
 l+=vec3(1.,.494,.127)*pool(vec3(1.27,1.96,3.56)-wall,n,.61)*(1.-inside);
 l+=vec3(1.,.527,.211)*pool(vec3(3.,1.,6.17)-wall,n,.42)*(1.-inside);
 l+=vec3(1.02,.51,.23)*pool(vec3(3.,1.52,3.52)-wall,n,.47)*(1.-inside);
 float contact=exp(-length((P.xz-walker.xz)*vec2(1.93,1.45))*2.4)*smoothstep(.24,0.,P.y);
 vec3 luma=l*c;
 float floorBand=1.-smoothstep(.04,.14,P.y);
 float alcove=exp(-3.*length(vec2(max(0.,abs(P.x+3.27)-1.2),max(0.,abs(P.z+2.36)-.54))));
 float underDesk=exp(-2.86*length(vec2(max(0.,abs(P.x-3.2)-1.12),max(0.,abs(P.z+2.)-.84))));
 float underSeat=exp(-4.*length(vec2(max(0.,abs(P.x)-1.12),max(0.,abs(P.z+2.6)-.395))));
 float edge=max(exp(-2.3*abs(4.91-abs(P.x))),exp(-2.6*abs(P.z+3.21)));
 float tight=exp(-3.*abs(P.y))*(1.-floorBand);
 luma*=1.-inside*floorBand*clamp(.81*underSeat+.75*alcove+.71*underDesk+.67*edge,0.,.87);
 luma*=1.-tight*.62*inside;
 if(k<1.5){
  vec3 lightDir=normalize(vec3(-.83,.44,.17));
  float glint=pow(max(0.,dot(n,normalize(lightDir+normalize(cameraPosition-vec3(P.x,P.y+.63,P.z))))),27.);
  luma+=vec3(.099,.047,.019)*glint*coarse;
  if(cut.z>.5){
   float bevel=min(1.,3.1*abs(n.z)*(abs(n.x)+abs(n.y)));
   float warmth=exp(-1.35*abs(abs(P.x)-2.91)-1.41*abs(P.y-1.71));
   float silver=max(0.,n.y-.41*n.x);
   luma+=vec3(.057,.034,.016)*rubbed*(.27+coarse);
   luma+=bevel*(.29+.88*coarse)*(vec3(.088,.103,.123)*silver*(1.-.79*inside)+
   vec3(.196,.087,.023)*(.21+.62*warmth+.12*inside)*(.48+.37*glint));
  }
 }
 float glare=exp(-length(wall-vec3(1.27,2.12,3.51))*2.46)+exp(-length(wall-vec3(3.27,1.12,6.44))*2.58);
 luma+=vec3(.63,.221,.037)*glare*(1.-inside);
 float dc=length(vec2(abs(P.x)-2.89,P.y-1.69));
 if(k>1.5&&k<2.5)luma=mix(luma,vec3(.093,.168,.286)*(1.+.11*coarse)+vec3(.35,.22,.094)*exp(-dc*1.22),.53);
 #ifndef ROOM
 if(k>1.5&&k<2.5){
  vec3 sky=vec3(.118,.178,.261);
  float skyward=clamp(.5+.5*n.y,0.,1.);
  float flakes=grain2(vec2(P.x+P.z*.41,P.y+P.z*.79)*16.);
  float ee=smoothstep(3.2,4.4,P.y);
  vec3 sheen=vec3(.028,.049,.082)+sky*skyward;
  sheen+=vec3(.175,.246,.312)*max(0.,moon)*(.72+.23*coarse+.18*flakes);
  float fringe=pow(1.-abs(dot(n,normalize(cameraPosition-P-vec3(0.,.63,0.)))),3.);
  sheen+=vec3(.059,.102,.151)*fringe*skyward;
  sheen+=vec3(.47,.22,.067)*exp(-1.56*abs(P.y-1.9)-max(0.,dc-1.)*1.27);
  sheen+=vec3(.27,.124,.046)*exp(-1.42*abs(P.y-4.04)-.182*abs(P.x))*(1.-skyward);
  float ridge=length(vec2(P.x+3.12,P.z+.81));
  sheen*=1.-.48*exp(-1.38*ridge)*ee;
  sheen+=vec3(.078,.126,.161)*smoothstep(.125,.6,n.y)*ee;
  sheen+=vec3(.88,.45,.125)*exp(-2.25*length(wall-vec3(3.27,1.22,6.32)));
  sheen+=vec3(.088,.101,.121)*smoothstep(.987,.999,fine)*skyward;
  luma=mix(luma,sheen,.52+.446*ee);
  luma*=.87+.183*flakes+.074*fine;
  float grit=grain2(vec2(P.x-P.z*.37,P.y+P.z*.21)*37.);
  float powderEdge=pow(max(0.,1.-abs(n.z)),2.)*max(0.,n.y);
  luma+=ee*(vec3(.091,.132,.171)*powderEdge*(.46+.73*grit)+vec3(.1,.052,.016)*max(0.,-n.y)*exp(-abs(P.y-4.)));
  luma*=1.+ee*.177*(grit-.52);
 }
 if(k<1.5&&P.z>3.54&&P.y>3.1){
  float depth=smoothstep(3.55,4.205,P.z);
  float uGable=abs(P.x)/5.38;
  float base=6.10-.414*abs(P.x)-.173*sin(3.14159*uGable)+.115*pow(uGable,4.);
  float lower=exp(-6.3*abs(base-.288-P.y));
  float wicker=.5+.5*sin(12.1*P.x+P.y*.47);
  vec3 ember=vec3(.115,.051,.017)*(.42+.58*wicker)*(.52+.48*coarse);
  luma*=.57+.42*depth;
  luma+=depth*ember*(.65+lower+rubbed)*(.32+.68*max(0.,n.z));
  luma+=vec3(.085,.088,.109)*depth*(.68+.32*coarse)*max(n.y,0.);
 }
 if(k<1.5&&P.z>=2.84&&P.z<3.57){
  float porch=1.-smoothstep(3.03,3.28,P.z);
  float over=exp(-3.1*abs(5.942-.416*abs(P.x)-P.y));
  float recess=exp(-10.*abs(abs(P.x)-1.032));
  float sill=exp(-6.3*abs(P.y-2.72))*exp(-max(0.,abs(abs(P.x)-2.91)-1.24)*12.);
  float occlusion=clamp(over*.93+recess*.58+sill*.493,0.,.84);
  float beam=abs(abs(wall.x-2.91)-1.15);
  float corner=exp(-8.*beam)*smoothstep(.1,1.,P.y)*(1.-smoothstep(2.74,3.1,P.y));
  luma*=1.-max(occlusion,.63*corner)*porch;
  luma+=vec3(.034,.016,.007)*pow(max(0.,n.y),4.)*(.53+.64*coarse);
  luma+=rubbed*vec3(.014,.01,.006)*(.54+1.64*glare+.65*max(0.,n.z));
  float brassLight=exp(-length(vec2(abs(wall.x-2.91)-1.09,P.y-1.81)*vec2(7.,1.39)));
  luma+=brassLight*vec3(.124,.057,.014)*(.33+rubbed+.42*coarse);
  luma+=vec3(.084,.029,.005)*exp(-1.66*length(vec2(P.x,P.y-4.87)));
  luma+=vec3(.17,.066,.019)*exp(-2.61*length(vec2(abs(P.x)-1.29,P.y-2.18)))*coarse;
  luma+=vec3(.073,.028,.006)*exp(-3.95*abs(P.y-(4.01-.46*abs(sin(P.x*.675)))));
 }
 if(P.z>3.28&&P.y<.086&&k<1.5){
  float across=abs(abs(P.x)-2.88);
  float sheen=exp(-across*2.11)*exp(-.81*(P.z-3.28));
  float joint=fract((P.z-2.916)/.191);
  luma+=vec3(.269,.105,.026)*sheen*(.4+.6*coarse);
  luma*=.54+.46*smoothstep(.014,.21,joint);
  float path=exp(-abs(P.x)*2.)*(.5+.5*grain2(u*vec2(8.,37.)));
  luma+=vec3(.061,.031,.013)*path;
  luma*=1.-.62*exp(-abs(abs(P.x)-3.27)*4.2);
 }
 #endif
 luma*=.84+.12*coarse;
 if(k>3.5&&k<4.5){
  float h=dot(n,normalize(vec3(-.66,.38,.58)));
  luma+=vec3(1.,.63,.19)*(.098+pow(max(0.,h),12.)+.49*pow(abs(n.x),4.));
 }
 float trim=clamp((4.99-abs(P.x))*1.4,0.,1.)*clamp((3.52+P.z)*1.65,0.,1.);
 luma*=mix(1.,.52+.48*trim,inside);
 vec2 shadowDir=vec2(-.27,-.15);
 float catShadow=length((P.xz-walker.xz+shadowDir)*vec2(.86,1.44));
 float smallShadow=length((P.xz-friend.xz+shadowDir*.55)*vec2(1.49,2.12));
 float softShadow=.59*exp(-catShadow*catShadow*2.7)+friend.y*.51*exp(-smallShadow*smallShadow*3.4);
 luma*=max(.18,1.-.79*contact-floorBand*softShadow);
 float embroidery=sin(P.x*252.)*.056+sin(P.z*283.)*.041;
 if(k>4.5&&k<5.5)luma*=.84+embroidery;
 // Soft pools under individual moving paws. The shadow broadens as a
 // paw lifts, then vanishes when the guest jumps onto the seat.
 if(floorBand>.5 && (catShadow<1.6 || smallShadow<1.8)){
  float shade=0.;
  for(int i=0;i<8;i++){
   vec3 toe=toes[i];
   vec2 d=P.xz-toe.xy;
   float falloff=(i<4?46.:121.)*(.53+.47*toe.z);
   float r=1./(1.+dot(d,d)*falloff);
   shade+=r*r*toe.z;
  }
  luma*=1.-min(.765,.83*shade);
 }
 vec3 g=glowPoint.xyz-P-vec3(0.,.63,0.);
 luma+=vec3(.64,.34,.104)*glowPoint.w*pool(g,n,.87)*c;
 // Soft, widening projections of the crossbars on the rug and floor.
 vec2 panes=vec2(P.x+.27*P.z+.61,P.z-.22*P.x);
 float glassX=1.-smoothstep(1.36,1.67,abs(panes.x));
 float glassZ=smoothstep(-1.83,-.97,panes.y)*(1.-smoothstep(1.23,1.79,panes.y));
 vec2 bar=abs(fract(panes*vec2(1.19,.74))-.5);
 float through=smoothstep(.023,.208,bar.x)*smoothstep(.029,.18,bar.y);
 float lightPatch=glassX*glassZ*through*inside*floorBand;
 luma+=vec3(.029,.07,.182)*lightPatch*(.51+.67*c)*(1.-softShadow);
 float fireFall=exp(-1.12*abs(P.x+3.38)-.72*abs(P.z+.38));
 luma+=vec3(.27,.073,.013)*floorBand*inside*fireFall*flash*(.57+.68*coarse);
 // The amber pools in the cabin fall off into blue shadow.
 float windowSide=exp(-.61*abs(P.z+2.95)-.61*abs(P.x));
 luma*=1.-inside*(.17+.16*smoothstep(1.3,3.9,abs(P.x)))*(1.-smoothstep(.12,.5,luma.r));
 luma+=vec3(.023,.052,.102)*windowSide*inside*(.14+.86*max(0.,moon));
 luma+=vec3(.002,.005,.011)*(.49+.56*moon);
 gl_FragColor=vec4(luma,1.);
 }`});
const timber=['#794327','#925836','#7f4625','#653620','#90532c','#713c21'],chestnut='#50291b',wheat='#c68a4a',cobalt='#254957',iron='#271b18',honey='#dda453',pewter='#59636b',powder='#dbecff';
const pl=(p,k,x,y,z,w,h,d,mode=0)=>{let o=box(p,k,x,y,z,w,h,d);o.userData.kind=mode;if(mode<2)o.userData.dims=[w,h,d];
 if((p===shellWood||p===porch||p===door)&&k[0]!=='!'&&Math.min(w,h,d)>.047&&Math.max(w,h,d)>.35){
  o.geometry=worn(w,h,d,.019+.004*sin(x*21.8+y*73.1+z));o.scale.setScalar(1)
 }
 return o};
function board(p,x,y,z,w,h,d,vertical=false){
 return pl(p,timber[Math.floor(pick()*6)],x,y,z,w,h,d,vertical?1:0)
}
function pillow(p,k,x,y,z,w,h,d,mode=2){
 let o=mesh(p,pawShape,mat(k),x,y,z);o.scale.set(w,h,d);o.userData.kind=mode;return o
}
function joinWood(g){
 g.updateWorldMatrix(true,true);
 const inv=g.matrixWorld.clone().invert(),xyz=[],nor=[],co=[],kind=[],lumber=[],kill=[];
 g.traverse(o=>{
 if(!o.isMesh||o.material.transparent||o.material.isShaderMaterial)return;
 let a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
 cutPlank(lumber,a,o,kill.length+11,o.userData.dims,o.userData.kind===1);
 a.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
 let col=o.material.color,m=o.material.isMeshBasicMaterial?3:o.userData.kind??(o.material===mat(powder)?2:o.material===mat(honey)?4:0);
 for(let j=0;j<a.attributes.position.count;j++){
  co.push(col.r,col.g,col.b);kind.push(m);
  for(let r=0;r<3;r++){xyz.push(a.attributes.position.array[3*j+r]);nor.push(a.attributes.normal.array[3*j+r])}
 }
 kill.push(o)
 });
 kill.forEach(o=>o.removeFromParent());
 let a=new T.BufferGeometry;
 for(let [name,v,size] of [['position',xyz,3],['normal',nor,3],['color',co,3],['kind',kind,1],['lumber',lumber,4]])a.setAttribute(name,new T.Float32BufferAttribute(v,size));
 mesh(g,shareCorners(a),woodMat,0,0,0)
}
// Three depths: illuminated curtains, little objects, then cold outer glass.
function windowsill(x,s){
 const g=group(shellWood);
 const rod=(c,a,y,r,h,b=r,m=10)=>{
  let o=cyl(g,c,x+a,y,3.217,r,h,b,24);o.scale.z=Math.min(1,.062/Math.max(r,b));o.userData.kind=m;return o
 };
 const ink='#593329',brass='#cf8031';
 if(s<0){
  rod(ink,0,1.066,.158,.065,.184);
  rod(brass,0,1.11,.089,.04,.147);
  rod(ink,0,1.27,.026,.307,.034);
  rod(brass,0,1.224,.052,.07,.052);
  rod('#ffdc89',0,1.538,.139,.251,.246,11);
  rod(ink,0,1.666,.147,.025);
  rod(brass,0,1.416,.249,.028);
  rod(brass,0,1.698,.026,.048);
  for(let [i,a,y,c,tilt] of [[0,.437,.42,'#33555c',0],[1,.545,.527,ink,0],[2,.645,.487,'#a85135',0],[3,.786,.381,'#43605b',-.235]]){
   let book=pos(group(g),x+a,1.042+y*.5,3.214);book.rotation.z=tilt;
   pl(book,c,0,0,0,.103,y,.119,10);
   for(let j of [-.38,.29,.36])pl(book,brass,0,j*y,.063,.094,.019,.01,10)
  }
  for(let i=0;i<2;i++){
   pl(g,i?ink:'#4f5454',x-.61+i*.02,1.102+i*.103,3.217,.457-i*.08,.096,.117,10);
   pl(g,'#f6bf7d',x-.62+i*.023,1.102+i*.103,3.277,.39-i*.08,.047,.009,10);
  }
 }else{
  rod('#a34324',.59,1.18,.164,.27,.121);
  rod('#c26935',.59,1.302,.186,.066);
  rod(ink,.59,1.339,.153,.018);
  for(let [base,y,a,b,bend] of [[.59,1.322,.534,1.596,.022],[.54,1.56,.385,1.694,.06],[.55,1.55,.785,1.758,-.018],[.6,1.35,.833,1.497,.053],[.586,1.39,.266,1.504,.069]]){
   let o=thread(g,'#373b20',[[x+base,y,3.19],[x+(a+base)*.5,(b+y)*.5+bend,3.21],[x+a,b,3.21]],.014,7);o.userData.kind=10;
   if(y<1.33)continue;
   let leaf=pillow(g,'#305336',x+.69*a+.31*base,b-.012,3.22,.119,.049,.036,12);leaf.rotation.z=Math.atan2(b-y,a-base)-Math.sign(a-base)*.27;
  }
  // Echo the folds of the boat waiting by the pier.
  pl(g,'#514237',x-.054,1.121,3.211,.558,.157,.126,10);
  pl(g,brass,x-.054,1.199,3.211,.583,.024,.136,10);
  const pt=(a,b,z)=>[x-.038+a*.763,1.211+b*.93,3.211+z],l=pt(-.389,.222,0),r=pt(.389,.222,0),c=pt(0,.361,0),f=pt(0,.142,.069),m=pt(0,.136,-.059),u=pt(-.239,0,.028),v=pt(.239,0,.028);
  for(let [a,b,d,col] of [[l,u,f,'#dca264'],[u,v,f,'#ca6934'],[r,f,v,'#ab5b35'],[l,f,m,'#9e6234'],[m,f,r,'#cd8d48'],[pt(-.15,.08,0),pt(.149,.078,0),c,'#f49b46']]){
   let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...d],3));geom.computeVertexNormals();
   mesh(g,geom,mat(col),0,0,0).userData.kind=13
  }
 }
 const glaze=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:`varying vec3 q;void main(){vec4 w=modelMatrix*vec4(position,1.);q=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:textureNoise+`varying vec3 q;void main(){
   vec2 p=vec2(abs(q.x)-2.91,q.y-2.02);
   vec2 a=.5-abs(fract(p/vec2(.677,.909)+.5)-.5);
   float d=min(a.x,a.y);
   float n=grain2(p*36.)+.55*grain2(85.*p);
   float frost=(1.-smoothstep(.04,.16,d+.097-.12*n))*smoothstep(.32,1.23,n);
   vec3 r=reflect(normalize(q-cameraPosition),vec3(0.,0.,1.));
   float sky=smoothstep(-.34,.02,r.y)*(.4+.6*grain2(r.xy*vec2(22.,6.)));
   float glint=pow(.5+.5*sin(33.*r.x-r.y*15.+.41*n),17.);
   gl_FragColor=vec4(mix(vec3(.49,.66,.91),vec3(1.,.883,.72),frost),.032+.21*frost+.11*sky+.048*glint);
  }`});
 mesh(shellWood,new T.PlaneGeometry(2.011,1.807),glaze,x,1.844,3.296)
}
function oilLamp(p,x,y,z,s=1){
 let lamp=lantern(p,x,y,z);lamp.scale.setScalar(s);
 for(let a of lamp.children)if(a.isSprite)a.material.opacity=.63;
 return lamp
}
function garland(p,x0,x1,y,z,drop,count){
 let a=[];
 for(let i=0;i<=count;i++){
  let u=i/count,x=mix(x0,x1,u),h=y-drop*sin(pi*u);a.push([x,h,z]);
  cyl(p,iron,x,h-.034,z,.024,.069);
  orb(p,i%4?'!#ffd070':'!#ff9c3e',x,h-.098,z,.046,.066,.046);
  shine(p,x,h-.088,z+.02,0xff932d,.68).material.opacity=.58
 }
 thread(p,iron,a,.014,count*2)
}
// Snow accumulates asymmetrically along the sill and heavy outer beams.
function drift(p,x,y,z,w,h,d,seed=0){
 let g=new T.SphereGeometry(1,21,10),a=g.attributes.position;
 for(let i=0;i<a.count;i++){
  let q=a.getX(i),u=a.getZ(i),v=a.getY(i);
  let hot=1+.13*sin(q*12+u*3+seed)+.081*sin(31*q+5*u+seed)+.041*cos(q*71);
  a.setXYZ(i,q*(1+.025*cos(u*7+q*8)),v*hot*.86+.05*sin(q*17),u*(1+.071*cos(q*14+seed)))
 }
 g.computeVertexNormals();let a0=mesh(p,g,mat(powder),x,y,z);a0.scale.set(w,h,d);return a0
}
for(let i=0;i<21;i++){
 board(porch,0,-.115,3.01+.191*i,7.31,.218,.181);
 for(let j of [-1,1])cyl(porch,iron,3.21*j,.002,3.01+.191*i,.022,.012,.022,6)
}
for(let s of [-1,1]){
 board(porch,3.47*s,-.28,4.89,.28,.41,4.24);
 for(let z of [3.5,4.87,6.43]){
  cyl(porch,chestnut,3.27*s,-.056,z,.125,1.74);
  for(let l=0;l<4;l++)hoop(porch,wheat,3.27*s,.5+l*.044,z,.132,.024);
  drift(porch,3.27*s,.841,z,.178,.082,.171,z);
  if(z>5)oilLamp(porch,3.27*s,1.112,z,1.45)
 }
 for(let z of [3.5,4.87])thread(porch,wheat,[[s*3.27,.58,z],[s*3.27,.295,z+.68],[s*3.27,.58,z+1.45]],.033);
 for(let i=0;i<7;i++)drift(porch,(3.21+pick()*.31)*s,.063,3.48+i*.51,.36,.16+.12*pick(),.53,i);
 for(let i=0;i<5;i++){
  let x=(7.45+i*.685)*s,z=-1.36+3.8*sin(i*1.73);
  bank(porch,'#39495b',x,-.63,z,2.16,.85,2.24);
  drift(porch,x,-.17,z,2.14,.64,2.23,i+1);
  if(i<3)for(let v=0;v<5;v++){
   let az=.79+.392*v,k=i*15+v*2.29+s;
   let xx=x-s*1.951*sin(az),zz=z+1.771*cos(az);
   let w=.373+.184*sin(k*4.),height=.24+.118*sin(k*5);
   let stone=bank(porch,'#364854',xx,-.37,zz,w,height+.127,.447);
   stone.userData.kind=9;stone.rotation.y=k;
   if(v%3!==1)drift(porch,xx,-.331+height,zz,w*.973,.115,.402,k)
  }
  snowPine(jetty,x,.68,z,3.83+pick()*4.5)
 }
}
for(let i=0;i<17;i++){
 let x=(i-8)*1.96,z=-16.8-2.9*pick();
 bank(porch,'#405066',x,-.55,z,2.64,.78,1.97);
 drift(porch,x,.004,z,2.31,.62,1.79,i);
 if(abs(x)>1.5)snowPine(jetty,x,.71,z,2.53+pick()*5.72);
 if(i%2)oilLamp(porch,x,.91,z+1.41,1.6)
}

// The front section rises out of the camera's way once the cat crosses the threshold.
function sprig(p,x,y,z,dir,l,seed){
 const xyz=[];
 for(let i=0;i<11;i++){
  const v=i/11,angle=dir+.19*sin(4*v+seed),r=l*(1-v*.62)*(.42+.053*cos(i*11));
  const u=x+l*v*sin(dir),b=y+l*v*cos(dir);
  for(let s of [-1,1]){
   let a=angle+s*(.63+.21*sin(i+seed));
   let ex=u+sin(a)*r,ey=b+cos(a)*r,ez=z+.08*cos(seed+i)+.046;
   xyz.push(u,b,z,ex,ey,ez,u+.016*s*cos(a),b-.016*s*sin(a),z+.01)
  }
 }
 let geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.computeVertexNormals();
 let a=mesh(p,geo,mat(sin(seed)>.21?'#326246':'#195649'),0,0,0);a.userData.kind=6
}
{
const porchSnow=[];
for(let s of [-1,1]){
 for(let j=0;j<14;j++){
  let z=2.87+.013*sin(j*13+s*9);
  board(shellWood,2.89*s,.159+j*.304,z,4.22,.298,.195);
  for(let at of [1.197,4.637]){
   let peg=cyl(shellWood,'#372924',at*s,.149+j*.304,z+.099,.016,.018,.019,7);
   peg.rotation.x=pi/2
  }
 }
 // Broad corner boards sit proud of the siding. Pegs and bevels pick up the lantern.
 for(let at of [1.01,4.83]){
  for(let level of [.18,3.61,3.87]){
   pl(shellWood,'#432c22',at*s,level,3.086,.223,.083,.177);
   let bolt=cyl(shellWood,'#c5813c',s*at,level,3.182,.027,.019,.02,6);bolt.rotation.x=pi/2
  }
 }
 pl(shellWood,'#67381f',s*2.909,.338,3.018,3.768,.221,.169);
 for(let j of [1.01,4.83])pl(shellWood,chestnut,j*s,2.2,3.04,.181,4.4,.19,1);
 let x=s*2.91;windowsill(x,s);
 pl(shellWood,iron,x,1.81,3.032,2.29,2.08,.14);
 for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
  pl(shellWood,i===1?'#f19543':'#ffbb59',x+.677*i,1.39+j*.909,3.11,.615,.849,.063,8);
  if(!j)pl(shellWood,'#774424',x+i*.676,1.843,3.24,.69,.072,.188);
  if(!j&&i)pl(shellWood,chestnut,x+.3385*i,1.84,3.239,.058,1.86,.19,1)
 }
 for(let i of [-1,1]){
  pl(shellWood,chestnut,x+1.073*i,1.79,3.207,.143,2.14,.26,1);
  for(let j=0;j<5;j++)pillow(shellWood,'#723620',x+i*.968,1.16+.324*j,3.171,.11+.04*cos(j),.31,.074,1)
 }
 for(let h of [.806,2.865]){
  board(shellWood,x,h,3.21,2.54,.145,.42);
  pl(shellWood,'#4d261a',x,h-.094,3.158,2.385,.107,.288);
  let sill=snowMantle(shellWood,1.282,.246,h>2?.084:.057,3.88*s+h,false);
  sill.position.set(x,h+.086,3.244);
  for(let i=0;i<5;i++)drift(shellWood,x-.98+.49*i,h+.103,3.255,.342,.062+.026*sin(i*8+s+h),.211,i+s);
  if(h>2)for(let j=0;j<9;j++){
   let a=j*1.811+s*2.5;
   if(j%4!==2)melt(shellWood,x-1.12+j*.26+.07*sin(a),h+.068,3.504,.022,.078+.084*abs(sin(a*4)),a)
  }
 }
 for(let side of [-1,1]){
  let xx=x+side*1.12;
  pl(shellWood,'#43241b',xx,1.84,3.21,.154,1.87,.18,1);
  pl(shellWood,'#aa6133',xx-side*.098,1.82,3.217,.044,1.882,.064,1);
  for(let y of [1.24,2.48]){
   pl(shellWood,'#27232a',xx,y,3.325,.214,.058,.042);
   for(let s of [-1,1])orb(shellWood,'#955426',xx+s*.06,y,3.352,.016,.016,.014)
  }
 }
 for(let i=0;i<11;i++){
  let xx=x-1.015+i*.202;
  sprig(shellWood,xx,1.003,3.406,.47*cos(i),.31+.1*cos(i*3.5),i);
 }
 oilLamp(shellWood,s*1.287,2.12,3.35,1.53);pl(shellWood,iron,s*1.287,2.45,3.166,.071,.068,.468);
 garland(shellWood,0,4.65*s,4.12,3.34,.46,12);
 const bow=roofLine(5.38,.173+.029*s,.115+.029*s,s*1.36,4.12);
 let peak=pos(group(shellWood),s*2.62,5.015,0);peak.rotation.z=-s*.392;
 for(let i=0;i<16;i++)pl(peak,i%2?'#324255':'#2c3647',0,.04,-3.7+i*.49,5.85,.21,.482);
 board(peak,0,-.043,3.943,5.99,.34,.27);
 let cover=snowMantle(peak,3.061,4.04,.204+.024*s,1.83*s,true,true);porchSnow.push(cover);cover.position.set(0,.148,.102);
 for(let j=0;j<11;j++){
  let k=.5+.437*cos(j*1.485+s*4.62);
  if(k>.563&&j!==5)drift(peak,-2.62+j*.517,.215,3.991,.375+.173*k,.098+.053*k,.165+.055*k,j*s)
 }
 // Housed rafter tails, oak dowels and the lower shadow groove.
 pl(peak,'#8f552e',0,-.041,4.067,6.016,.183,.129);
 pl(peak,'#482418',0,-.193,4.022,5.973,.131,.186);
 pl(peak,'#c9945f',0,.043,4.132,6.013,.023,.026);
 pl(peak,'#372015',0,-.121,4.124,6.003,.029,.037);
 for(let i=0;i<13;i++){
  let u=-2.74+i*.457+.047*cos(i*2.13+1.79*s),dip=pick();
  if(i%2===0&&abs(s*2.62+u*cos(.392))>.24){
   pl(peak,'#4b291d',u,-.202,3.81,.167,.262,.762);
   pl(peak,'#86502c',u,-.223,4.176,.151,.173,.081);
   pl(peak,'#bb8251',u,-.156,4.221,.137,.022,.018);
   let peg=cyl(peak,'#462819',u,-.221,4.226,.031,.028,.029,9);peg.rotation.x=pi*.5
  }
  if(i%4!==1){
   let h=.088+.426*pick()**1.45,v=u+.133*sin(11*i+s*2);
   let x=s*2.62+v*cos(.392),y=5.015-s*v*sin(.392)+bow(x,4.19);
   if(dip>.26)melt(shellWood,x,y+.186,4.19,.033+.014*dip,h+.077,i);
   if(i%3!==0)melt(shellWood,x+.074,y+.181,4.185,.018,h*.65+.054,i+1)
  }
 }
 settlePitch(peak,bow,5.38,23);
 let brace=pos(group(shellWood),s*4.484,3.859+bow(s*4.484,4.1),3.596);
 pl(brace,'#4e3021',0,-.187,-.172,.193,.694,.269,1);
 pl(brace,'#996338',0,.02,.103,.178,.161,.874);
 pl(brace,'#67351d',0,-.181,.046,.152,.176,.75).rotation.x=-.648;
 pl(brace,'#422819',0,-.026,.563,.244,.272,.11);
 pl(brace,'#a76834',0,.007,.621,.188,.146,.042);
 cyl(brace,'#4c2f20',0,0,.639,.038,.029,.041,10).rotation.x=pi*.5;
  drift(shellWood,s*3.1,.1,3.12,1.72,.374,.582,s);
}
capRidge(porchSnow,5.38,.414);
}
// A stacked masonry flue and an irregular snow saddle at its flashing.
for(let j=0;j<9;j++){
 const y=4.96+.178*j;
 for(let m=0;m<2;m++){
  let w=.354+.083*cos(j*pi)*(m?1:-1);
  let a=pl(shellWood,['#6c3930','#97412c','#723523','#ad6442'][(j*7+m*5)%4],-3.07+(m?.357:-.357)+(m?-1:1)*w*.5,y,-.874,w-.005,.17,.746,6);
  a.geometry=worn(w-.005,.17,.75,.018);a.scale.setScalar(1)
 }
}
pl(shellWood,'#4e4650',-3.07,6.49,-.874,.84,.15,.89,6);
drift(shellWood,-3.06,6.603,-.874,.482,.132,.517,73);
drift(shellWood,-3.14,5.347,-.61,.692,.276,.571,79);
const curlSmoke=motes(shellWood,Array.from({length:42},()=>[0,0,0,1]),0x99b6d2,.163,false);
function chimneyBreath(t){
 let a=curlSmoke.geometry.attributes;
 for(let i=0;i<42;i++){
  let f=(i/42+t*.201)%1;
  a.position.setXYZ(i,-3.07-f*f*1.34+.079*sin(10*f+t*1.3)+.11*f*sin(i*67),6.73+f*2.421,-.87+.12*sin(i+t));
  a.s.setX(i,(.39+1.15*f+.11*cos(8*f+t))*(1.-smooth(.63,1.,f)))
 }
 a.position.needsUpdate=a.s.needsUpdate=true;curlSmoke.material.uniforms.pixels.value=full.height*.5
}

pl(shellWood,'#59301e',0,5.865,4.169,.279,.279,.14).rotation.z=pi*.25;
pl(shellWood,'#c18138',0,5.865,4.249,.167,.167,.022).rotation.z=pi*.25;
cyl(shellWood,'#633421',0,5.865,4.274,.044,.031,.046,9).rotation.x=.5*pi;
for(let i=0;i<8;i++)board(shellWood,0,4.061+i*.26,2.92,10.16-i*1.25,.247,.19);
for(let j=0;j<5;j++)pl(door,cobalt,.157+.31*j,1.49,.108,.299,2.98,.151,1);
for(let j of [.25,2.79])pl(door,'#14333e',.775,j,.194,1.56,.142,.053);
board(shellWood,0,3.233,2.92,1.91,.459,.21);board(shellWood,0,3.684,2.92,1.91,.453,.21);
for(let y of [.47,2.518]){
 pl(door,'#281f24',.251,y,.223,.478,.074,.05);
 for(let x of [.08,.21,.397])orb(door,'#e29740',x,y,.256,.017,.017,.017)
}
for(let s of [-1,1]){
 pl(door,'#274d56',.775+.689*s,1.45,.21,.115,2.57,.06,1);
 pl(door,'#285464',.775+.32*s,.676,.202,.557,.658,.046,1)
}
pl(door,'#224654',.775,1.08,.221,1.365,.107,.062);
pl(shellWood,'#452219',0,3.074,3.15,2.151,.183,.302);
pl(shellWood,'#9d5829',0,3.19,3.21,2.24,.077,.267);
orb(door,honey,1.33,1.201,.34,.098,.098,.108);
hoop(door,'#163c31',.787,2.037,.295,.426,.106,false);
for(let i=0;i<72;i++){
 let a=i*.765,r=.37+.115*pick();
 let branch=orb(door,i%5===0?'#b42312':i%3?'#236354':'#538a62',.788+r*cos(a),2.037+r*sin(a),.369,.047,.095,.05);branch.rotation.z=a;
 if(i%2===0)sprig(door,.788+.409*cos(a),2.037+.409*sin(a),.409,-a+.71,.142,i)
}
for(let s of [-1,1])pl(door,'#be2823',.783+.079*s,1.47,.39,.099,.328,.07).rotation.z=.28*s;
const doorStar=mesh(door,star.children[0].geometry,mat(cream),.78,2.04,.365);doorStar.scale.setScalar(.239);
let doorGlow=shine(door,.78,2.04,.463,0xffac39,1.61);
cyl(shellWood,chestnut,0,4.912,3.138,.528,.127,.528,39).rotation.x=pi/2;
cyl(shellWood,'!#ffc663',0,4.912,3.227,.416,.087,.416,39).rotation.x=pi/2;
hoop(shellWood,wheat,0,4.912,3.28,.456,.044,false);
for(let j of [-1,1])pl(shellWood,chestnut,0,4.912,3.297,.071,.883,.067).rotation.z=j*pi*.25;
shine(shellWood,0,4.912,3.36,0xff9925,2.37).material.opacity=.46;
for(let s of [-1,1]){
 pl(shellWood,chestnut,3.249*s,4.587,3.162,3.48,.196,.232).rotation.z=-s*.394;
 pl(shellWood,chestnut,3.705*s,3.944,3.184,1.824,.196,.214).rotation.z=s*.68;
 for(let i=0;i<20;i++){
  let a=i*.314;
  let xx=s*2.88+cos(a)*.94, y=1.013+.047*cos(i*8);
  sprig(shellWood,xx,y-.045,3.311,1.6*sin(i*3.7),.25+.081*cos(i*15),i);
  sprig(shellWood,xx,y-.031,3.315,1.27*cos(i*2.4),.184+.051*sin(i),i+9);
  if(i%6===0)drift(shellWood,xx,y+.026,3.311,.117,.065,.065,i);
  orb(shellWood,'#d54128',s*2.88+cos(a)*.94,1.024+.091*cos(i*8),3.363+.037*sin(a),.037,.039,.037)
 }
}
door.removeFromParent();joinWood(door);joinWood(shellWood);shellWood.add(door);
joinWood(porch);
// Interior. Continuous strip floor, inset window, embroidered rug, shelves and a reading desk.
for(let j=0;j<22;j++){
 let z=-3.365+j*.287,q=.892*sin(j*1.619);
 for(let s of [-1,1]){
  board(room,(q+s*5)*.5,-.092,z,4.987-s*q,.184,.28);
  for(let x of [q+s*.08,4.87*s])cyl(room,iron,x,.003,z,.014,.011,.014,6)
 }
}
for(let s of [-1,1]){
 for(let j=0;j<21;j++){
  board(room,3.393*s,.126+j*.247,-3.44,3.262,.237,.224);
  board(room,4.991*s,.126+j*.247,-.38,.254,.236,6.31)
 }
 for(let i=0;i<6;i++)board(room,0,.118+i*.193+(s===1?0:3.98),-3.44,3.565,.18,.22);
 for(let x of [1.73,4.84])pl(room,chestnut,x*s,2.46,-3.221,.177,5.12,.237,1);
 for(let z of [.21,2.71])pl(room,chestnut,s*4.75,2.38,z,.191,4.91,.212,1);
 for(let j=0;j<3;j++)pl(room,'#ae7141',s*1.72,1.414+.995*j,-3.13,.217,.074,.266);
 for(let j=0;j<8;j++)pillow(room,j%2?'#87351f':'#ab4826',s*(1.59+.046*j),2.385,-3.02, .088,1.633,.097+.05*sin(j*1.56),1);
 for(let z of [-3.159])board(room,0,4.27,z,9.995,.23,.28)
}
for(let i=0;i<3;i++)pl(room,chestnut,(i-1)*.839,2.55,-3.279,.061,2.916,.091,1);
for(let h of [1.134,2.727,4.01])board(room,0,h,-3.218,3.721,.101,.28);
board(room,0,1.081,-3.13,3.964,.148,.591);
drift(room,.37,1.197,-3.604,1.48,.15,.301,1);
garland(room,-4.82,0,4.13,-2.78,.432,14);garland(room,0,4.82,4.13,-2.78,.412,14);
const rug=cyl(room,'#973445',0,.026,.25,1,.047,1,96);rug.scale.set(2.65,1,1.65);rug.userData.kind=5;
for(let j=0;j<116;j++){
 let theta=pi*j/58;
 pl(room,wheat,2.68*cos(theta),.026,.25+1.674*sin(theta),.129,.012,.015).rotation.y=-theta
}
const mantel=pos(group(room),-3.29,0,-2.76);
pl(mantel,'#160e0c',0,.926,0,2.28,1.839,1.08,6);
for(let s of [-1,1]){
 for(let j=0;j<7;j++)pl(mantel,j%2?'#857063':'#73625a',s*.958,.14+.25*j,.29,.43+.054*sin(j*17+s),.242,.82,6);
 pl(mantel,iron,s*.665,.223,.637,.064,.445,.108,4)
}
for(let j=0;j<5;j++)pl(mantel,'#a78c70',-.93+j*.46,1.809,.21,.451,.31,.923,6);
for(let j=0;j<9;j++)board(mantel,0,2.058+.246*j,-.18,1.71-j*.066,.241,.74);
pl(mantel,chestnut,0,2.017,.3,2.763,.175,1.196);
pl(mantel,'#827164',0,.101,.513,2.697,.203,1.503,6);
for(let i=0;i<5;i++){
 let l=cyl(mantel,'#4b2614',0,.257+i*.062,.683,.094,1.362,.112,14);l.rotation.set(.31*i,.18*cos(i),1.24+pick()*.52);
}
for(let j=0;j<3;j++)pl(mantel,iron,0,.225+j*.127,.966,1.48,.035,.04);
const fireLight=shine(cabin,-3.29,.768,-1.889,0xff6319,4.4);
const sparksLog=motes(cabin,Array.from({length:44},()=>[-3,0,-2,.11]),0xff9232,1.47);
const flameSheet=mesh(cabin,new T.PlaneGeometry(1.59,1.454),new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},hot:{value:0}},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:textureNoise+`varying vec2 v;uniform float t,hot;
 void main(){
  vec2 u=vec2((v.x-.5)*2.,v.y);
  vec2 p=vec2(u.x*3.62,u.y*2.7-t*1.89);
  float w=grain2(p*.71)*.52+.33*grain2(p*1.84)+.15*grain2(p*4.4);
  float warp=abs(u.x+.27*u.y*sin(9.*u.y-t*4.)+.13*(w-.5));
  float flame=clamp((.76*w+.25+.32*(.5+.5*cos(11.*u.x+t*1.8))-.61*warp-u.y*.86)*hot,0.,1.);
  flame*=smoothstep(.0,.143,v.y)*(1.-smoothstep(.7,1.,v.y));
  vec3 col=vec3(1.42,smoothstep(.081,.85,flame),.21*pow(flame,2.));
  gl_FragColor=vec4(col,smoothstep(.024,.392,flame)*smoothstep(1.,.68,warp));
 }`}),-3.29,.951,-1.84);
const faceClock=pos(group(mantel),0,2.97,.422);
cyl(faceClock,cream,0,0,.05,.462,.124,.462,32).rotation.x=pi/2;
hoop(faceClock,honey,0,0,.132,.473,.056,false);
for(let i=0;i<12;i++)pl(faceClock,iron,.393*sin(i*pi/6),.393*cos(i*pi/6),.123,.027,.086,.039).rotation.z=-i*pi/6;
thread(faceClock,iron,[[-.24,.163,.15],[0,0,.15],[.121,.32,.15]],.019,2);
const paletteBooks=['#467468','#962f22','#b38136','#32536b','#903529','#584338'];
function books(g,x,y,z,n){
 let start=x;
 for(let k=0;k<n;k++){
  let h=.31+pick()*.29,w=.093+pick()*.098;
  pl(g,paletteBooks[k%6],x+w*.5,y+h*.5,z,w-.006,h,.29,1);
  for(let dy of [.053,h-.054])pl(g,honey,x+w*.5,y+dy,z+.148,w-.017,.016,.013,4);
  x+=w
 }
}
for(let i=0;i<6;i++){
 board(room,3.646,.159+i*.7,-2.998,2.043,.081,.543);
 if(i!==2)books(room,2.75,.2+i*.7,-2.87,11)
}
for(let s of [-1,1])board(room,3.636+s*.992,1.99,-2.992,.111,3.91,.568,true);
for(let x of [2.181,4.179])for(let z of [-1.934,-1.279])board(room,x,.48,z,.127,.966,.114,true);
board(room,3.185,.997,-1.61,2.332,.144,1.012);
oilLamp(room,3.846,1.417,-1.59,1.29);
for(let s of [-1,1]){
 let o=pl(room,'#f4dfaa',2.862+.219*s,1.114,-1.536,.439,.066,.617);o.rotation.z=s*.114;
 for(let i=0;i<6;i++)pl(room,'#936e4c',2.857+s*.23,1.155,-1.737+i*.061,.297,.01,.011).rotation.z=.113*s
}
for(let i=0;i<4;i++)pl(room,paletteBooks[i],-1.605,.073+i*.145,-2.11,.765,.139,.53).rotation.y=.12*sin(i);
oilLamp(room,-1.602,.864,-2.113,1.08);
for(let x of [-.82,.82])board(room,x,.27,-2.58,.126,.538,.41,true);
board(room,0,.546,-2.64,2.444,.151,.761);
pillow(room,'#903521',0,.674,-2.598,1.106,.13,.324,0);
for(let s of [-1,1]){
 oilLamp(room,-3.31+s*.933,2.391,-2.389,1.02);
 pl(room,'#133329',s*4.626,.824,-.93,.61,1.63,.55);
 for(let j=0;j<13;j++){
  let a=orb(room,j%2?'#2c6e4b':'#398160',4.614*s+.19*sin(j*7),1.72+pick()*.42,-.94+.17*cos(j),.112,.298,.096);
  a.rotation.z=sin(j)*1.05
 }
}
// Hearth tools, a split log basket, a tasseled bench cushion and a cup left by the book.
for(let s of [-1,1]){
 let p=pillow(room,s<0?'#27605b':'#b34b30',s*.815,.897,-2.724,.346,.303,.102,0);p.rotation.z=-s*.281;
 orb(room,honey,.815*s,.918,-2.616,.038,.032,.018);
 for(let z of [-2.74,-.23,2.37]){
  board(room,s*4.879,3.904,z,.36,.24,.188);
  pl(room,chestnut,s*4.812,3.96,z,.186,1.24,.152,1).rotation.z=-s*.34
 }
}
for(let j=0;j<7;j++){
 let x=-4.22+(j%3)*.241,z=-1.202-.027*j,y=.124+Math.floor(j/3)*.217;
 let log=cyl(room,chestnut,x,y,z,.124,.651,.128,11);log.rotation.x=pi*.5;
 cyl(room,'#ca8c58',x,y,z+.331,.099,.012,.097,11).rotation.x=pi*.5;
 hoop(room,'#825332',x,y,z+.341,.063,.006,false)
}
for(let i=0;i<3;i++){
 let a=i*.136-2.36;
 cyl(room,iron,a,.586,-1.684,.023,.736,.023,8);
 hoop(room,honey,a,1.027,-1.684,.063,.013,false)
}
cyl(room,'#c6ebea',3.522,1.22,-1.359,.123,.244,.094,24);
cyl(room,'#4e2313',3.522,1.346,-1.359,.107,.012,.107,24);
hoop(room,'#c6ebea',3.653,1.22,-1.359,.074,.021,false);
for(let i=0;i<5;i++){
 let h=.086+i*.115,xx=3.11;
 pl(room,paletteBooks[i],xx,1.593+h,-2.893,.664,.097,.347).rotation.y=.107*sin(i*2)
}
cyl(room,honey,4.05,1.631,-2.899,.211,.061,.165,18);
hoop(room,honey,4.05,1.883,-2.877,.205,.018,false);
orb(room,'#295368',4.05,1.883,-2.877,.181,.181,.18);
hoop(room,honey,4.05,1.883,-2.877,.192,.013).rotation.z=.367;
board(room,0,4.426,-3.089,10.24,.245,.418);
for(let j=0;j<11;j++)board(room,0,5.327+.256*j,-3.47,10.04,.254,.197);
for(let s of [-1,1])for(let j=0;j<10;j++)board(room,s*4.99,5.29+.258*j,-.38,.254,.264,6.31);
joinWood(room);
const roomTimber=woodMat.clone();roomTimber.uniforms=woodMat.uniforms;roomTimber.defines={ROOM:1};
room.children.find(o=>o.material===woodMat).material=roomTimber;
const gems=Array.from({length:7},(_,i)=>{
 let a=pos(group(cabin),(i-3)*.437,2.18+.37*sin(i*2.25),-2.89);
 let starlet=mesh(a,star.children[0].geometry,mat(white),0,0,0);starlet.scale.setScalar(.189);
 shine(a,0,0,.07,0xffc042,1.116);return a
});
let houseSnow=motes(jetty,Array.from({length:914},()=>[pick()*26-13,8*pick(),pick()*25-14,.035+.066*pick()]),0xbaddff,.86);
const flurry=houseSnow.geometry.attributes.position.array.slice();
