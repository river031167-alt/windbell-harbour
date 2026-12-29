// Snowbell shore. Coordinates in the bank's own space stay stable during travel.
// Rasterise the upper surface once. The four channels hold height, visibility
// from the lantern, contact occlusion and shade under the nearest pine boughs.
function powderField(bank,side){
 const size=128,cell=8/size,mid=size/2,foot=bank.userData.lightFoot;
 const height=new Float32Array(size*size),rgba=new Uint8Array(4*height.length);
 const geom=bank.userData.nearby,p=geom.attributes.position.array,faces=geom.index.array;
 const lo=x=>Math.max(0,Math.ceil(x)),hi=x=>Math.min(size-1,Math.floor(x));
 const U=x=>(x-foot.x)/cell+mid-.5,V=z=>(z-foot.z)/cell+mid-.5;
 for(let j=0;j<faces.length;j+=3){
  const i=3*faces[j],b=3*faces[j+1],c=3*faces[j+2];
  let ax=U(p[i]),az=V(p[i+2]),bx=U(p[b]),bz=V(p[b+2]),cx=U(p[c]),cz=V(p[c+2]);
  const x0=lo(Math.min(ax,bx,cx)),x1=hi(Math.max(ax,bx,cx));
  const z0=lo(Math.min(az,bz,cz)),z1=hi(Math.max(az,bz,cz));
  bx-=ax;bz-=az;cx-=ax;cz-=az;let det=bx*cz-bz*cx;
  if(abs(det)<.00001)continue;
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
   const u=((x-ax)*cz-(z-az)*cx)/det,v=((z-az)*bx-(x-ax)*bz)/det;
   if(u<0||v<0||u+v>1)continue;
   let j=z*size+x;
   height[j]=Math.max(height[j],(1-u-v)*p[i+1]+u*p[b+1]+v*p[c+1])
  }
 }
 const at=(x,z)=>height[clamp(z,0,size-1)*size+clamp(x,0,size-1)];
 const ground=(x,z)=>at(Math.round(U(x)),Math.round(V(z)));
 const lamp=new T.Vector3(foot.x,Math.max(1.345,ground(foot.x,foot.z)+.571),foot.z);
 const trees=bank.children.filter(o=>o.material===woodland||o.material===pineNeedles).map(o=>[U(o.position.x),V(o.position.z),o.scale.y/cell]);
 const compass=[1,-1,size,-size,size+1,size-1,1-size,-size-1];
 for(let z=0,j=0;z<size;z++)for(let x=0;x<size;x++,j++){
  let y=height[j],occl=0,block=-1,cover=0;
  let u=mid-.5-x,v=mid-.5-z,n=Math.min(26,Math.ceil(Math.sqrt(u*u+v*v)));
  for(let k=2;k<n;k++){
   let t=k/n;
   let rise=at(Math.round(x+t*u),Math.round(z+t*v))-mix(y,lamp.y,t);
   block=Math.max(block,(rise-.038)/(t+.14))
  }
  if(x>6&&z>6&&x<size-7&&z<size-7)for(let d of compass){
   let gap=Math.max((height[j+d*2]-y)*5.2,(height[j+d*5]-y)*2.21);
   occl+=clamp(gap);
  }
  for(let tree of trees){
   let X=x-tree[0],Z=z-tree[1];
   let along=X*.84-Z*.54,t=clamp(along/tree[2],0,.63);
   let width=tree[2]*(.217-.23*t);
   let r2=((X-t*tree[2]*.84)**2+(Z+t*tree[2]*.54)**2)/(width*width);
   cover=Math.max(cover,smooth(1.83,.02,r2))
  }
  rgba[4*j]=Math.round(clamp(y*.5)*255);
  rgba[4*j+1]=Math.round(smooth(.084,-.091,block)*255);
  rgba[4*j+2]=Math.round(255-occl*26);
  rgba[4*j+3]=Math.round(cover*255)
 }
 const tex=new T.DataTexture(rgba,size,size);
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 return {ground,lamp,tex}
}
// A weak travelling glimmer follows each tap. Harbour echoes run back
// towards the paper boat. All motion samples the same pausable clock.
const flowerAnswer={value:new T.Vector3()};
water.uniforms.petals=flowerAnswer;
function answerFlowers(){
 let v=flowerAnswer.value;
 for(let j=0;j<3;j++){
  let light=0;
  if(waiting()){
   let pulse=a=>a<=0||a>=.488?0:smooth(0,.093,a)*smooth(.488,.093,a);
   for(let mark of pattern.marks)light+=pulse(time-pattern.first-mark-.11-.136*j);
   for(let i=0;i<pattern.echoIndex;i++)light+=pulse(time-pattern.answer-pattern.marks[i]-.093-.136*(2-j));
  }
  v.setComponent(j,Math.min(1,light))
 }
}


// The pool is lit by the centre of the glass, between four corner struts.
// Powder and wet shale take different highlights from the same emitter.
function litPowder(u){
 return new T.ShaderMaterial({uniforms:u,vertexColors:true,side:T.DoubleSide,
 vertexShader:`varying vec3 C,P,N;varying float D,waterGap;
 uniform float tick,travel;
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);P=position;C=color;N=normal;D=-p.z;
  vec3 loc=(modelMatrix*vec4(P,1.)).xyz;
  waterGap=loc.y;
  if(loc.y<.54){
   float x=loc.x,z=loc.z-travel;
   waterGap-=.036*sin(z*1.7+tick+x*.8)+.03*cos(x*1.4-tick+z*.55)+.015*sin(4.*x+z*3.+1.3*tick);
  }
  gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:textureNoise+`
 varying vec3 C,P,N;varying float D,waterGap;
 uniform float tick,seed;uniform vec3 wick,flowers;uniform sampler2D field;
 void main(){
  vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
  vec3 delta=wick-P;
  vec2 coord=.5-delta.xz*.125;
  vec4 grade=texture2D(field,coord);
  float dust=grain2(vec2(P.x+.53*P.z,P.y+.36*P.z)*9.7);
  float crust=grain2((P.xz+P.y*.4)*27.);
  float rough=grain2(P.xz*vec2(2.7,4.31)+1.61*P.y);
  float depth=max(grade.r*2.-P.y,0.);
  float ao=(.30+.70*grade.b)*(.46+.54*exp(-depth*6.8));
  float top=smoothstep(-.34,.83,n.y);
  float daylight=clamp(dot(n,vec3(-.438,.837,.327)),0.,1.);
  float r=length(delta.xz),dist=length(delta);
  float moon=1.-.8*smoothstep(.16,.98,grade.a+.64*(rough-.493));
  float sparkle=hash2(floor((P.xz+P.y*.67)*97.));
  float wet=pow(max(0.,dot(n,normalize(vec3(-.32,.7,.8)))),17.);
  float angle=abs(abs(delta.x)-abs(delta.z))/(.001+r);
  float bars=mix(.58,1.,smoothstep(.01,.224+min(.32,r*.237),angle+.062*(dust-.5)));
  // The field is the top of the drift. A folded lip sees warm bounced light on the lee side.
  float shelter=smoothstep(.006,.29,depth);
  float footprint=smoothstep(.125,.384,r+.042*dust);
  float vis=mix(.38+.62*grade.g,.094,shelter);
  float L=dot(n,delta/dist);
  float lamp=1.+.042*sin(5.17*tick+seed)+.023*sin(9.43*tick+2.*seed);
  float light=lamp*vis*(.29+.71*max(.0,L));
  light*=bars*footprint*smoothstep(.03,.43,P.y);
  light*=1.07/(.31+dist*dist)*exp(-1.09*dist);
  float snow=step(.42,C.b);
  float glint=smoothstep(.989,.999,sparkle)*top;
  vec3 lit;
  if(snow>.5){
   float rind=1.-abs(n.z);
   vec3 shaded=vec3(.011,.024,.046)+vec3(.011,.02,.031)*rough;
   vec3 sky=vec3(.11,.176,.295)*(.31+.69*daylight)*(.33+.67*top);
   sky+=vec3(.032,.054,.087)*rind*rind*daylight+vec3(.038,.061,.105)*wet;
   lit=shaded+sky*(.24+.76*moon);
   float glaze=pow(max(.0,dot(n,normalize(vec3(.12,.78,.59)))),13.);
   lit+=vec3(.039,.068,.11)*glaze*(.63+.63*rough);
   float thaw=1.-smoothstep(.18,.74,P.y+.133*crust+.13*dust);
   float shade=1.-smoothstep(.13,.83,n.y);
   lit*=.705+.226*rough+.148*dust+.123*crust;
   lit*=1.-.56*thaw*shade;
   float lip=shade*pow(max(0.,1.-abs(n.y-.41)),4.)*smoothstep(.13,.42,P.y);
   lit+=vec3(.082,.134,.207)*lip*(.4+.74*crust)*(.35+.65*moon);
   lit+=vec3(.104,.059,.024)*lip*exp(-dist*1.18);
   lit+=vec3(.093,.131,.181)*pow(crust,4.)*shade*(.33+.67*daylight);
   lit+=moon*glint*vec3(.092,.139,.187)*daylight;
   lit*=.37+.63*smoothstep(.08,.68,P.y);
   lit*=ao;
   lit+=vec3(1.04,.414,.107)*light*(.74+.166*dust+.21*crust+.26*glint)*(.51+.49*ao);
   lit+=vec3(.139,.059,.024)*exp(-1.37*dist)*ao*(.59+.41*top);
   lit*=.58+.42*smoothstep(.114,.325,r);
  }else{
   // Damp slate has tilted seams. Thin patches of glaze reflect a moving
   // sliver of the light above the tide, strongest just below the snow.
   vec2 face=vec2(P.x+.74*P.z-.16*P.y,P.y+.18*P.x-.12*P.z);
   float layer=grain2(face*vec2(3.62,16.8)+rough*.61);
   float flake=grain2(face*vec2(27.,5.8)+vec2(1.78*layer,.53*dust));
   float sheen=smoothstep(.44,.81,flake*.58+layer*.42);
   float wetness=1.-smoothstep(.048,.254,waterGap+.071*layer);
   float joint=1.-smoothstep(.02,.224,abs(layer-.4)+.11*crust);
   float facet=daylight*(.29+.71*top);
   lit=vec3(.0031,.0069,.0127)+vec3(.024,.045,.063)*facet*moon;
   lit*=ao*(.46+.86*layer+.44*crust)*(.84-.51*joint);
   lit+=vec3(.084,.142,.208)*wet*(.48+.71*crust);
   float streak=pow(.54+.46*cos(26.*P.y-1.88*tick+P.x*4.2+P.z*3.+3.3*rough),6.);
   lit+=vec3(.019,.039,.056)*wetness*(.077+.76*sheen+.14*flake)*(.68+.6*streak);
   lit+=vec3(.062,.098,.127)*sheen*(.35+.65*wetness)*(.28+.72*top)*(.15+.85*daylight);
   float edge=1.-smoothstep(.006,.048,abs(waterGap-.017-.024*crust));
   lit+=vec3(.051,.086,.117)*edge*(.071+.93*sheen)*(.36+.64*streak);
   lit+=vec3(.521,.193,.063)*light*(.31+wet+crust*.18+sheen*.54);
   lit+=vec3(.316,.161,.068)*sheen*exp(-dist*1.279)*(.51+.49*streak);
  }
  vec3 rad=vec3(abs(P.x)-5.93,P.y-.29,P.z-1.);
  float blue=exp(-3.55*abs(rad.x)-3.2*abs(rad.y)-1.03*abs(rad.z));
  float ripple=dot(flowers,vec3(.39,.35,.26));
  lit+=vec3(.006,.186,.211)*blue*(.41+.59*top)*(1.+2.36*ripple);
  lit*=.745+.255*smoothstep(-.04,.36,P.y);
  gl_FragColor=vec4(mix(lit,vec3(.025,.053,.092),smoothstep(24.,85.,D)),1.);
 }`})
}


function shorelineMaterial(uniforms){
 return new T.ShaderMaterial({uniforms,vertexColors:true,side:T.DoubleSide,
 vertexShader:`
 attribute vec4 shape;
 varying vec3 P,C,N,V; varying vec4 trim; varying float D,reply;
 uniform vec3 flowers; uniform float tick,seed;
 void main(){
  trim=shape;C=color;P=position;
  reply=0.;
  if(shape.x>9.){
   reply=shape.x<15.?flowers.x:shape.x<25.?flowers.y:flowers.z;
   float a=1.67*tick+seed+P.z*1.52;
   P.x+=shape.w*(.032*sin(a)+.011*sin(.71*a+P.x*.43));
   P.z+=shape.w*.018*cos(a*.76);
   P.y-=shape.w*.048*reply;
  }
  vec4 p=modelViewMatrix*vec4(P,1.);
  N=normalMatrix*normal;V=-p.xyz;D=-p.z;
  gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:textureNoise+`
 varying vec3 P,C,N,V; varying vec4 trim; varying float D,reply;
 uniform float tick,seed;uniform vec3 wick;
 void main(){
  vec3 n=normalize(N);vec3 v=normalize(V);
  float k=mod(trim.x+.001,10.);
  float front=abs(dot(n,v));
  float shine=pow(abs(dot(n,normalize(vec3(-.31,.56,.831)))),13.);
  vec3 c=C;
  float u=trim.y,t=trim.z;
  float flicker=.68*sin(tick*5.17+seed)+.32*sin(tick*9.43+2.*seed);
  if(trim.x<9.){
   if(k<.5){
    float grade=grain2(vec2(P.x*165.+P.z*133.,P.y*12.));
    float edge=smoothstep(.1,.23,P.y-wick.y);
    float hit=exp(-6.7*length(wick-P));
    c=C*(.53+.78*grade)+vec3(.714,.248,.043)*hit;
    c+=vec3(.182,.237,.28)*shine*edge;
   }else if(k<1.5){
    // Ground glass. Each face has a dark gasket, a hot core and fine vertical ripples.
    float x=u-.5,y=t-.5;
    float gap=min(.5-abs(x),.5-abs(y));
    float edge=smoothstep(.0,.155,gap);
    float hot=exp(-14.*x*x-5.6*pow(abs(y+.14),2.));
    float fleck=grain2(vec2(u*40.+seed,t*12.));
    float flame=exp(-113.*pow(abs(x-.035*flicker),2.)-18.*pow(abs(y+.09),2.));
    c=mix(vec3(.269,.057,.009),vec3(1.03,.364,.049),edge);
    c+=vec3(1.71,.825,.219)*hot+vec3(1.50,1.551,.73)*flame;
    c*=.92+.095*fleck+.072*flicker;
    c+=vec3(.31,.233,.124)*exp(-abs(x+.31)*66.);
   }else if(k<2.5){
    c*=.63+.54*abs(n.y)+.4*shine;
    c+=vec3(.93,.446,.107)*shine+vec3(.63,.21,.021)*exp(-5.*length(wick-P));
   }else if(k<3.5){
    c*=.58+.39*max(0.,n.y)+.19*grain2(P.xz*45.);
    c+=vec3(.114,.069,.047)*(1.-front);
   }else{
    c*=.52+.56*grain2((P.xz+P.y)*23.);
    c+=vec3(.027,.139,.186)*shine*(1.+reply);
   }
  }else if(k<.5){
   c*=.62+.56*abs(n.y);
   c+=vec3(.126,.273,.316)*shine;
  }else if(k<1.5){
   float spine=exp(-abs(t-.5)*41.);
   float edge=pow(abs(2.*t-1.),6.);
   c*=.53+.52*abs(n.y)+.42*front+.37*spine+.36*edge;
   c+=vec3(.012,.129,.167)*shine;
   c*=.75+2.14*reply;
  }else if(k<2.5){
   float rib=pow(.5+.5*cos(31.41593*t),3.);
   float cup=pow(u,2.);
   c*=.69+.24*rib+.64*cup+.136*(1.-front);
   c+=vec3(.318,.253,.423)*smoothstep(.82,1.,u)+vec3(.178,.137,.192)*shine;
   c+=vec3(1.26,.807,1.744)*reply*(.34+cup);
  }else{
   c*=.71+.24*front+reply*2.;
  }
  gl_FragColor=vec4(mix(c,vec3(.025,.053,.092),smoothstep(24.,67.,D)),1.);
 }`})
}


function dressBank(bank,side,number,roots){
 bank.userData.shoreX=bank.position.x;bank.userData.order=number;
 if(number===2)bank.userData.openingX=bank.position.x;
 const {ground,lamp,tex}=powderField(bank,side);
 let seed=6.71*number+side*1.76;
 const info=bank.userData,u={tick:water.uniforms.t,travel:water.uniforms.travel,wick:{value:lamp},field:{value:tex},flowers:flowerAnswer,seed:{value:seed}};
 info.bankMesh.material=litPowder(u); info.wick=lamp;
 const vertices=[],colors=[],flags=[],ids=[],far=[];
 const vec=(x,y,z)=>new T.Vector3(x,y,z);
 const put=(p,col,k,s=0,t=0,bend=0)=>{
  vertices.push(p.x,p.y,p.z);colors.push(...col);flags.push(k,s,t,bend)
 };
 function join(a,b,c,d,fine){
  ids.push(a,c,b,b,c,d);
  if(!fine)far.push(a,c,b,b,c,d)
 }
 function grid(m,n,fn,fine=false){
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   let a=vertices.length/3;
   fn(j/m,i/n,j,i);
   if(i&&j){
    const du=n>=10?2:1,dv=m>=5&&n!==8?2:1;
    join(a-n-2,a-n-1,a-1,a,true);
    if(!fine&&(i%du===0||i===n)&&(j%dv===0||j===m)){
     let left=i%du||du,up=(j%dv||dv)*(n+1);
     far.push(a-up-left,a-left,a-up,a-up,a-left,a)
    }
   }
  }
 }
 function gem(o,r,h,d,col,k,w=0,fine=true){
  grid(r<.031?2:4,r<.031?4:7,(u,v)=>{
   let t=pi*(u-.5),a=pi*2*v;
   put(vec(o.x+r*cos(a)*cos(t),o.y+h*sin(t),o.z+d*sin(a)*cos(t)),col,k,u,v,w)
  },fine)
 }
 function stalk(points,r,col,k,power=0,fine=true,n=4){
  const path=new T.CatmullRomCurve3(points);
  const count=points.length*2;
  let prev=vec(0,0,1);
  for(let i=0;i<=count;i++){
   const t=i/count,p=path.getPoint(t),axis=path.getTangent(t);
   if(abs(prev.dot(axis))>.994)prev=vec(0,1,0);
   const X=prev.clone().cross(axis).normalize(),Z=axis.clone().cross(X).normalize();
   prev=Z;
   for(let j=0;j<=n;j++){
    let angle=pi*2*j/n,a=vertices.length/3;
    let b=power===1?smooth(0,.87,t):power;
    put(p.clone().addScaledVector(X,r*cos(angle)).addScaledVector(Z,r*sin(angle)),col,k,t,j/n,b);
    if(j&&i)join(a-n-2,a-n-1,a-1,a,fine)
   }
  }
 }
 const timber=[.061,.021,.009],soot=[.016,.012,.015],brass=[.366,.139,.027],steel=[.086,.052,.045];
 const loc=(x,y,z)=>vec(lamp.x+x,lamp.y+y,lamp.z+z);
 function band(rows,col,k,fine=false){
  const corners=[[-.84,1],[.84,1],[1,.84],[1,-.84],[.84,-1],[-.84,-1],[-1,-.84],[-1,.84],[-.84,1]];
  grid(rows.length-1,8,(u,v,j,i)=>{
   let [y,r,bow=0]=rows[j],x=corners[i][0]*r,z=corners[i][1]*r;
   put(loc(x,y+bow,z),col,k,u,v)
  },fine)
 }
 // Cedar foot, recessed brass trim and an overhanging, flared hood.
 band([[-1.4,.086],[-.359,.096],[-.313,.151],[-.269,.166],[-.254,.127],[-.235,.212],[-.193,.208],[-.189,.045]],timber,0);
 band([[-.277,.17],[-.265,.171],[-.253,.159]],brass,2,true);
 band([[-.222,.216],[-.209,.213]],steel,2);
 band([[.177,.173],[.211,.263],[.241,.265],[.26,.215],[.297,.124],[.384,.057],[.402,.02]],soot,0);
 band([[.222,.268],[.238,.272],[.25,.24]],brass,2);
 band([[.368,.064],[.381,.078],[.4,.065],[.43,.041],[.442,.0]],brass,2,true);
 for(let j=0;j<4;j++){
  let a=j*pi*.5;
  let pane=(x,y,z)=>loc(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a));
  grid(1,1,(v,u)=>put(pane(.308*(u-.5),-.198+.386*v,.154),brass,1,u,v));
  const tip=(x,y)=>pane(x,y,.161);
  let frame=(x,y,r)=>pane(x,y,r);
  let corners=[[-1,1],[1,1],[1,-1],[-1,-1],[-1,1]];
  grid(1,4,(h,t,_j,i)=>put(frame(.154+corners[i][0]*.023,-.206+h*.42,.156+corners[i][1]*.023),timber,0));
  // A fine crosspiece frames the illuminated pane below the curved header.
  stalk([tip(-.149,.064),tip(.149,.064)],.0099,soot,0,0);
  stalk([tip(.134,-.184),tip(.134,.177)],.0066,brass,2);
  stalk([tip(-.158,.115),tip(-.085,.139),tip(0,.159),tip(.085,.139),tip(.158,.115)],.0101,soot,0);
  stalk([tip(-.154,-.157),tip(.154,-.157)],.009,soot,0);
  stalk([pane(0,.372,0),pane(.111,.311,.111),pane(.258,.25,.258)],.0125,brass,2);
  gem(tip(0,-.207),.018,.018,.018,brass,2);
 }
 // Uneven powder caught on the windward two faces. Leave a thin strip of metal visible.
 grid(6,28,(u,v)=>{
  const a=2*pi*v,x=cos(a),z=sin(a),edge=Math.max(abs(x),abs(z),.525*(abs(x)+abs(z)));
  const r=(.035+.215*u)*(.945+.078*sin(5*a+seed)+.043*sin(8*a)+.064*z);
  const y=.412-.171*Math.pow(u,.65)+.034*sin(u*pi)-.014*sin(3*a+seed)*u-.012*x;
  put(loc(x*r/edge,y,z*r/edge),[.209,.297,.411],3)
 });
 gem(loc(.0,.466,.0),.046,.062,.046,brass,2,0,false);
 // A collar of blown snow rounds the join between stone and post.
 const footY=ground(lamp.x,lamp.z)-lamp.y;
 band([[footY+.071,.102],[footY+.118,.102],[footY+.121,.094]],brass,2,true);
 band([[footY-.25,.129],[footY+.044,.126],[footY+.082,.097]],steel,0);
 grid(5,22,(u,v)=>{
  let a=pi*2*v,r=.079+.234*u*(1+.16*cos(4.*a+seed));
  let x=lamp.x+cos(a)*r,z=lamp.z+sin(a)*r;
  let y=mix(lamp.y+footY,clamp(ground(x,z),lamp.y+footY-.022,lamp.y+footY+.04),u)+.099*(1-u*u)+.015*sin(3*a+seed)-.096*u*u;
  put(vec(x,y,z),[.407,.302,.24],3)
 },true);
 info.glints=[];
 function halo(x,y,z,color,size,gain,mirror=false){
  info.glints.push({x,y,z,c:new T.Color(color).multiplyScalar(gain),size,mirror})
 }
 halo(lamp.x-side*.067,lamp.y,lamp.z+.226,0xff992f,1.24,.46,true);


 const heads=[];
 const toward=-side;
 for(let j=0;j<3;j++){
  const k=(j+1)*10,q=seed+4.17*j;
  let z=1.82-.832*j+.119*cos(q),x=toward*(5.86+.223*roots[j]+.136*sin(q));
  let y=ground(x,z);
  for(let i=0;i<6&&y>.388;i++){x+=.076*toward;y=ground(x,z)}
  y=Math.max(.107,y-.033);
  const here=(a,b,c)=>vec(x+toward*a,y+b,z+c);
  gem(here(-.087,-.107,.017),.267,.163,.237,[.009,.02,.023],4,0,false);
  for(let m=0;m<5;m++){
   const r=cos(m*2.4+q),d=sin(m*2.4+q);
   gem(here(.217*r,-.156+.046*sin(m+q),.274*d),.114+.043*d,.122+.043*r,.13,[.013,.032,.042],4)
  }
  for(let i=0;i<8;i++){
   let a=2.37*i+.51*q;
   let h=.248+.15*(1+sin(4.89*i+q)),span=.341+.171*cos(q+1.75*i);
   let dx=cos(a),dz=sin(a),wide=(i%3===0?.049:.027)*(.99+.31*cos(a));
   grid(6,2,(u,v)=>{
    let r=span*(.31*u+.69*u*u),b=(2*v-1)*wide*Math.pow(Math.max(.0,sin(pi*u)),.79);
    let c=(i%2?.38:.65)*(.66+.34*sin(3.76*u))*(v===.5?1.16:.63);
    let tip=powTip(u);
    put(here(dx*r+b*dz,h*u-.513*span*u**4-.019*(v===.5?0:1),dz*r-dx*b),[.013*c+.043*tip,.416*c+.255*tip,.439*c+.212*tip],k+1,u,v,.47*u*u)
   },i>=3);
   if(i%3===0)gem(here(span*dx,h-.513*span,span*dz),.011,.013,.011,[.211,1.03,1.14],k+3,.47)
  }
  function powTip(t){return .024+.75*t**7}
  for(let l=0;l<4;l++){
   const rot=2.399*l+q,rr=.232+.104*cos(6.8*l+q),az=cos(rot)*rr,bz=sin(rot)*rr;
   let drop=here(az,.218+.163*sin(rot*3.)+.041*l,bz);
   stalk([here(.032,0,0),here(.48*az,drop.y-y-.09,.39*bz),drop],.0068,[.019,.322,.316],k,.35);
   gem(drop,.014,.021,.014,[.234,1.23,1.41],k+3,.35)
  }
  const h=(j===1?1.012:j===0?.721:.769)+.091*sin(q*1.68);
  const dir=j===0?-.418+.23*cos(seed):j===1?.796:1.17;
  // Let the tall central stem lean out. The two shorter ones never meet its crown.
  const arc=dir*(.344+.108*cos(q+.49)),z1=.14+.067*sin(q);
  const head=here(arc,h-.154,z1);heads.push(head);
  stalk([here(0,-.062,0),here(-.064*dir,h*.44,.019),here(.026*dir,h*.872,z1*.46),
   here(.66*arc,h,z1*.88),head],.0135,[.095,.281,.237],k,1,false,5);
  const size=(j===1?.991:j===0?.84:.796)+.107*cos(q*2);
  function bellCup(p,r,tilt,bud){
   const at=(a,b,c)=>p.clone().add(vec((a+tilt*b)*r,-b*r,(c+.34*b)*r));
   gem(p,.043*r,.039*r,.043*r,[.062,.266,.241],k,1.001);
   // Five lobes on a single thin, fluted bell. Curl the tips back toward the night air.
   grid(bud?5:8,bud?10:20,(u,v)=>{
    const a=v*2*pi+.25*seed;
    let w=.5+.5*cos(5.*a+.7*u);
    let rad=bud?.013+.064*sin(pi*u):.017+.078*sin(u*2.21)+u**5*(.009+.036*w);
    rad*=.884+.144*w;
    let len=u*(bud?.177:.186)+.055*w*u**3-.021*u**7;
    let hue=.65+.2*j;
    put(at(rad*cos(a),len,rad*sin(a)),[.147+.21*u+.077*w,.056+.199*u+.026*w, .372+.64*u*hue],k+2,u,v,1.001)
   },bud);
   if(!bud){
    for(let i=-1;i<=1;i++){
     const root=at(.032*i,.121,.021),tip=at(.047*i,.247-.024*abs(i),.041+.018*i);
     stalk([root,tip],.006,[.97,.45,.122],k+3,1.001);
     gem(tip,.016,.022,.016,[2.16,1.38,.453],k+3,1.001)
    }
   }
  }
  bellCup(head,size,.14*dir+.2*sin(seed+4*j),false);
  if(j===1){
   const bud=here(-.289,h*.668,.026);
   stalk([here(0,.034,0),here(-.07,h*.47,0),here(-.195,h*.79,.03),bud],.011,[.047,.227,.217],k,1);
   bellCup(bud,.792,-.14,true)
  }
  halo(head.x,head.y-.152,head.z+.115,0x9564ff,.71,.41);
  if(j===1){
   halo(x+.13*toward,y+.19,z+.168,0x0af5f7,1.58,.443,true)
  }
 }
 const geo=new T.BufferGeometry(),distant=new T.BufferGeometry();
 for(let [name,a,n] of [['position',vertices,3],['color',colors,3],['shape',flags,4]])geo.setAttribute(name,new T.Float32BufferAttribute(a,n));
 geo.setIndex(ids);geo.computeVertexNormals();
 for(let [key,a] of Object.entries(geo.attributes))distant.setAttribute(key,a);
 distant.setIndex(far);
 const cluster=mesh(bank,geo,shorelineMaterial(u),0,0,0);
 Object.assign(info,{cluster,closeGarden:geo,farGarden:distant,heads});
}
