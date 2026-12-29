// Nested celestial sphere. Reflected glints follow the eye, waves travel on the glass itself.
const globe=group(),town=group(globe),port=group(globe),lightSeeds=[],chimneys=[];
const sphere=new T.SphereGeometry(6.1,pocketGPU?88:144,pocketGPU?52:82),glassCentre=4.24;
const inner=mesh(globe,sphere,new T.ShaderMaterial({side:T.BackSide,uniforms:{night:{value:nights},t:{value:0},light:{value:0}},
 vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D night;uniform float t,light;varying vec3 p;
 float wave(float x){return .5+.5*sin(x*24.+.32*sin(8.*x));}
 void main(){
 vec3 n=normalize(p);
 vec2 uv=vec2(.5+n.x*.49,.42+.56*n.y);
 vec3 c=texture2D(night,uv).rgb*.48+vec3(.002,.013,.024);
 float y=n.y;
 float x=n.x+.177*y+.043*sin(6.*y+4.*n.x);
 c+=vec3(.023,.056,.102)*exp(-abs(y-.068)*5.11);
 c+=vec3(.006,.011,.018)*smoothstep(.12,.39,y);
 float frost=.07*wave(x*2.)+.023*wave(x*5.)+.011*sin(x*251.)+.013*cos(445.*x);
 for(int i=0;i<2;i++){
  float z=x+float(i)*.46+t*.011;
  float a=.166+.212*sin(3.75*z-.47)+.084*cos(8.*z+t*.095)+float(i)*.441;
  float h=y-a-frost*.338;
  vec3 hue=mix(vec3(.228,.102,.499),vec3(.022,.504,.397),smoothstep(.05,.87,wave(.28*z)));
  float lace=.37+frost*6.1+.17*wave(8.*z);
  c+=hue*(.58+light*.146)*smoothstep(-.082,.023,h)*exp(-max(0.,h)*11.)*lace*(.707+.41*sin(z*16.+1.1))*(1.-.4*exp(-abs(n.x+.26)*8.));
 }
 vec2 q=(n.xy-vec2(.128,.736))*vec2(1.,1.31);
 float m=length(q);
 float eclipse=smoothstep(.102,.108,length(q-vec2(.031,.021)));
 c+=vec3(1.,.65,.31)*(.21*exp(-m*12.)+.88*eclipse*(1.-smoothstep(.096,.103,m)));
 gl_FragColor=vec4(c,1.);
 }`}),0,glassCentre,0);
inner.renderOrder=78;
const starPath=new T.Vector4();
const shell=mesh(globe,sphere,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{starPath:{value:starPath},optics:finish.uniforms.optics,shift:water.uniforms.travel,opacity:{value:1},t:{value:0}},
 vertexShader:`varying vec3 N,V,L,W;void main(){vec4 p=modelViewMatrix*vec4(position,1.);W=(modelMatrix*vec4(position,1.)).xyz;V=-p.xyz;N=normalMatrix*normal;L=position;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 N,V,L,W;uniform float opacity,t,touch,shift;uniform vec4 knocks[8];uniform vec4 starPath,optics;
 float band(float a,float v,float w){return exp(-abs(a-v)/w);}
 void main(){
 vec3 v=normalize(V),n=normalize(N);float a=max(0.,dot(v,n)),r=1.-a;
 // In the clear centre only a very faint blue wash remains. Avoid
 // evaluating the rim and every knock in this region between strikes.
 float footprint=clamp(fwidth(a),.002,.046);
 float ageLast=t-max(max(max(knocks[0].w,knocks[1].w),max(knocks[2].w,knocks[3].w)),max(max(knocks[4].w,knocks[5].w),max(knocks[6].w,knocks[7].w)));
 if(a>.51&&W.y>1.21&&touch<.00001&&ageLast>1.6){
  gl_FragColor=vec4(.023,.041,.066,opacity*(.008+.15*r*r));return;
 }
 // Two distinct caustics. The angular separation comes from the
 // projected inner radius, with the cooler return slightly displaced.
 vec2 radial=normalize(n.xy+.000001);
 float dr=length(radial-starPath.xy);
 float dl=length(radial-starPath.zw);
 vec2 ghostAxis=mat2(.9982,-.060,.060,.9982)*starPath.xy;
 float dg=length(radial-ghostAxis);
 float outer=.151+.013*n.x;
 float inner=sqrt(max(.0,1.-optics.x*optics.x))+.012*n.y;
 float aa=min(.046,footprint)*.38;
 float sky=.5+.5*cos(n.y*4.28-n.x*5.41);
 float tideLight=.5+.5*sin(6.8*n.x+3.1*n.y);
 float broken=.5+.5*cos(16.*n.y-7.3*n.x);
 float shoulder=exp(-dr*6.)+.72*exp(-dl*8.);
 float bloom=exp(-dg*8.4)+.53*exp(-dl*9.);
 float key=band(a,outer,.029+aa)*exp(-dr*33.);
 float counter=band(a,.188,.027+aa)*exp(-dl*35.);
 float ghost=band(a,inner+.009,.010+aa*.44)*exp(-dg*37.);
 float fil=band(a,.083,.013+aa)*(.46+.54*tideLight);
 float seam=band(a,outer,.013+aa);
 float doublet=band(a,inner,.007+aa*.52);
 float polish=band(a,.242+.017*sky,.021+aa*.61);
 float fres=pow(r,9.);
 float caustic=(4.42*key+2.27*counter+3.13*ghost)*optics.w;
 float dark=band(a,inner-.059,.047);
 // The bright seam follows the same broad waves as the water.
 float sea=0.,skin=0.,fringe=0.;
 if(W.y<1.21){
  float z=W.z-shift;
  float level=.036*sin(z*1.7+t+W.x*.8)+.03*cos(W.x*1.4-t+z*.55)+.015*sin(4.*W.x+z*3.+1.3*t);
  // A nearly frontal view lets us see through to the sea under the
  // bell. Keep the stronger light at the glancing edges of the shell.
  float air=W.y-level;
  float roll=.61+.21*sin(4.1*W.x+z*2.4-t*1.27)+.18*sin(8.*z+t*.98);
  float w=max(.017,.52*fwidth(air));
  float fold=.5+.26*sin(8.23*z+6.72*W.x+t*1.7)+.24*sin(13.8*W.x-7.6*z-t*1.14);
  float fleck=smoothstep(.38,.82,.56*roll+.44*fold);
  sea=(.14+.68*roll)*band(air,.063,.087);
  skin=band(air,.039+.027*fold,.017+w)*(.074+.42*roll+1.32*fleck);
  fringe=exp(-abs(air-.149-.042*fold)*20.)*(.26+.49*r+.82*fleck);
  float beam=.205+.795*smoothstep(.07,.72,abs(n.x)+.13*r);
  sea*=beam;skin*=beam;fringe*=beam;
 }

 vec3 c=vec3(.013,.033,.069)*(.45+.52*sky);
 c+=vec3(.205,.36,.526)*(.57+.42*broken)*fres;
 c+=vec3(.351,.618,.85)*fil*(.22+.41*sky);
 c+=vec3(.62,.68,.795)*seam*(.17+.19*sky+.46*shoulder);
 c+=vec3(.973,.478,.145)*band(a,outer+.031,.013+aa)*(.27+.44*tideLight)*(.24+.76*shoulder);
 c+=vec3(.095,.316,.435)*polish*(.18+.66*sky);
 c+=vec3(.275,.48,.81)*doublet*(.19+.62*bloom+.27*sky);
 c+=vec3(.035,.162,.204)*band(a,inner-.094,.018+aa)*broken;
 c+=vec3(.137,.243,.364)*band(a,.305+.023*sky,.011+aa)*(.29+.71*sky);
 c+=vec3(.207,.314,.415)*band(a,.43+.009*tideLight,.012+aa)*(.17+.83*shoulder);
 c*=1.-.59*dark;
 // Fine dispersion only on the illuminated arcs, leaving a clear
 // interval of night sky between the near and far reflections.
 vec3 spectrum=exp(-abs(vec3(a-outer-.054)+vec3(.021,0.,-.021))/(.010+aa));
 vec3 second=exp(-abs(vec3(a-inner)+vec3(-.014,0.,.013))/(.008+aa*.48));
 c+=spectrum*vec3(.83,.556,.734)*(.255+1.15*shoulder)*(.73+.27*broken);
 c+=second*vec3(.66,.37,.895)*(.196+.91*bloom);
 c+=(vec3(1.,.787,.521)*(4.07*key+2.04*counter)+vec3(.782,.853,1.28)*2.94*ghost)*optics.w;
 c+=optics.w*(vec3(.88,.353,.183)*shoulder*band(a,outer,.089)*.53+
              vec3(.324,.346,.72)*bloom*band(a,inner,.043)*.68);
 c+=vec3(.044,.344,.51)*sea+vec3(.568,.917,1.046)*skin+fringe*vec3(.056,.133,.189);
 c+=vec3(.04,.46,.55)*band(a,.27,.038)*exp(-abs(L.y+3.72)*1.61);
 float alpha=.008+.162*r*r+.84*fres+.61*fil+.78*seam+.29*polish+.57*doublet+dark*.22+
   .41*shoulder*band(a,.21,.103)+.29*bloom*band(a,inner,.069)+caustic+sea*.36+skin*.49+fringe*.21;
 vec3 up=normalize(L);
 for(int i=0;i<8;i++){
 float age=t-knocks[i].w;
 if(age<1.58&&age>=0.){
 float d=length(up-knocks[i].xyz);
 float ring=band(d,age*1.42,.021)+.39*band(d,age*1.42-.086,.015);
 float strike=exp(-d*18.-age*4.);
 float z=(ring*.88+strike*2.6)*(1.-smoothstep(.16,1.48,age));
 c+=mix(vec3(.28,.82,1.),vec3(1.,.71,.24),exp(-age*3.))*z;
 alpha+=z;
 }}
 float pulse=touch*(.12+1.16*pow(r,2.));
 c=mix(c,vec3(1.,.76,.32),min(1.,touch*.93));
 alpha+=pulse;
 gl_FragColor=vec4(c,opacity*min(1.,alpha));}`}),0,glassCentre,0);shell.renderOrder=12;
function lamp(x,y,z,size=.57){lightSeeds.push(x,y,z,size)}
// Eight windows, drawn locally once. Back wall and sill have independent
// depth in the glass shader. All distances on one cell are in 384 x 256 units.
const households=['clockmaker','bakery','winter citrus','reading light','tea for two','sleeping cat','paper harbour','star mobile'];
function householdLayer(front){
 const cv=document.createElement('canvas');cv.width=1536;cv.height=512;
 const c=cv.getContext('2d');
 const cocoa='#44221c',edge='#301c1b',oak='#8a4325',honey='#efac54',linen='#ffdf8a';
 function box2(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function stroke(col,w,...pts){c.beginPath();c.moveTo(pts[0],pts[1]);for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function oval(x,y,w,h,col,tilt=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,tilt,0,pi*2);c.fill()}
 function poly(col,...pts){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=col;c.fill()}
 function glow(x,y,r,col){
  let l=c.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,col);l.addColorStop(1,'#ffac4000');box2(x-r,y-r,r*2,r*2,l)
 }
 function books(x,y,s,n){
  c.save();c.translate(x,y);c.scale(s,s);
  for(let i=0;i<n;i++){
   let w=15+5*sin(i*18),h=45+17*cos(32*i),col=['#45242a','#8b3b20','#3a3e37','#572921','#9c582c'][i%5];
   c.save();c.translate(i*17,0);c.rotate(i===n-1?.28:.012*i);
   box2(0,-h,w,h,col);for(let f of [.86,.79,.2])box2(1,-h*f,w-2,1.7,'#d39852');
   c.restore()
  }c.restore()
 }
 function plant(x,y,s,berries){
  c.save();c.translate(x,y);c.scale(s,s);
  poly('#61291a',-22,-35,22,-35,15,0,-15,0);box2(-25,-38,50,7,'#41221c');box2(-18,-31,31,3,'#b0612f');
  for(let j=0;j<6;j++){
   let a=(j-2.4)*.375,u=54*sin(a),v=-45-62*cos(a)+13*sin(j*5.77);
   stroke('#383420',3,0,-36,u*.44,(v-43)*.5,u,v);
   oval(u,v,10,23,j%2?'#343622':'#515027',a*.97);
   oval(u*.59+11,v+12,8,16,'#423723',.89);
   if(berries&&j%2){oval(u+6,v+8,10,10,'#dd5b12');oval(u+3,v+4,3,3,'#ffb44c')}
  }c.restore()
 }
 function lamp(x,y,k){
  c.save();c.translate(x,y);c.scale(k,k);
  oval(0,0,25,8,edge);box2(-4,-60,8,59,cocoa);oval(0,-17,9,18,oak);box2(-7,-52,13,9,cocoa);
  glow(0,-78,98,'#fff183ed');
  poly('#7d3c1d',-25,-116,25,-116,46,-59,-46,-59);
  poly('#fff0a8',-23,-114,22,-114,42,-62,-42,-62);
  for(let i=-2;i<=2;i++)stroke('#ffc66e',2,i*9,-113,i*16,-62);
  oval(0,-62,41,6,'#ffef99');oval(0,-62,17,8,'#fffada');c.restore()
 }
 function cup(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);oval(0,0,24,4,cocoa);
  c.beginPath();c.arc(18,-15,8,0,2*pi);c.lineWidth=4;c.strokeStyle=cocoa;c.stroke();
  oval(0,-14,17,14,'#853921');box2(-17,-24,34,10,'#82381f');oval(0,-24,18,3,linen);oval(0,-24,15,2,edge);c.restore()
 }
 function star(x,y,r){
  poly('#fff0a4',x,y-r,x+r*.19,y-r*.22,x+r*.71,y,x+r*.19,y+r*.18,x,y+r,x-r*.19,y+r*.18,x-r*.71,y,x-r*.2,y-r*.21)
 }
 function pendant(x,y,s){
  stroke(edge,3,x,0,x,y);box2(x-6,y-10,12,17,cocoa);
  glow(x,y+18,93*s,'#fff38bee');oval(x,y+21*s,13*s,15*s,'#ffffba');
  poly('#71301d',x-8*s,y,x+8*s,y,x+39*s,y+22*s,x-39*s,y+22*s);
  oval(x,y+22*s,39*s,5*s,'#ffda73')
 }
 c.lineCap='round';
 for(let i=0;i<8;i++){
  c.save();c.translate(i%4*384,i<4?0:256);c.beginPath();c.rect(0,0,384,256);c.clip();
  if(!front){
   const light=[263,123,206,125,254,234,236,175][i];
   let shade=c.createLinearGradient(0,0,0,253);shade.addColorStop(0,'#9f411b');shade.addColorStop(.35,'#f9993d');shade.addColorStop(.75,'#ffc76a');shade.addColorStop(1,'#b64516');box2(0,0,384,256,shade);
   for(let j=0;j<15;j++)box2(j*27,0,1.5,255,'#7b36162b');
   box2(0,15,384,8,'#7f3f22');box2(0,24,384,8,'#79351338');
   if(i===3||i===1||i===6){
    let u=i===6?12:214;
    box2(u,36,137,142,'#7b351895');
    for(let f of [89,143]){
     books(u+13,f,.69,7);box2(u,f,137,8,'#6c301b');box2(u,f,137,2,honey)
    }
   }else{
    let u=i===5?31:60;
    box2(u,46,90,64,oak);box2(u+6,52,78,52,'#eea052');
    poly('#b56130',u+6,95,u+30,65,u+51,86,u+63,75,u+84,98,u+84,104,u+6,104)
   }
   // Warm plaster near a lamp, cool falloff behind the shelf.
   // The timber trim casts a narrow contact shadow along its underside.
   const xLit=i===5?117:light;
   // Board joints, a ledge and three tiny objects between lamp and cot.
   for(let k=1;k<5;k++){
    box2(0,47*k,384,1.3,'#67251043');box2(0,47*k+1,384,1.1,'#ffd38d47')
   }
   const ceiling=c.createLinearGradient(0,23,0,154);
   ceiling.addColorStop(0,'#240f16c0');ceiling.addColorStop(.18,'#401c1b65');
   ceiling.addColorStop(1,'#71321900');box2(0,22,384,135,ceiling);
   glow(xLit,i===3?117:93,i===5?122:145,'#fff2a8de');
   glow(380-light,159,107,i===6?'#ffda79b1':'#ffb55162');
   if(i===5){
    glow(262,164,109,'#ffdf8bc9');
    box2(215,38,126,68,'#542d2077');
    books(223,102,.61,4);plant(309,102,.49,false);
    box2(211,102,138,7,'#552315');box2(213,102,136,1.8,honey);
    box2(219,109,117,6,'#652c173f')
   }
   if(i===3||i===1||i===6){
    let u=i===6?12:214;
    for(const f of [89,143]){
     box2(u,f+8,137,5,'#28121a77');box2(u,f,137,1.6,'#ffb86797')
    }
   }
   if([0,1,2,4,5].includes(i))pendant(i===5?117:light,[64,50,54,0,44,48][i],i===5?1.16:.92);
   if(i===4||i===2){
    let u=i===4?23:239;
    box2(u,128,121,6,cocoa);plant(u+33,128,.39,true);
    oval(u+92,117,12,11,'#914a28');box2(u+84,97,16,15,oak)
   }
  }else{
   box2(0,211,384,46,'#522419');box2(0,208,384,5,honey);box2(0,217,384,8,'#34191b');
   for(let j=0;j<8;j++)box2(24+j*51,227,3,29,'#33191a');
   switch(i){
    case 0:
     box2(59,136,93,74,edge);oval(105,133,50,50,edge);oval(105,133,41,41,'#efad55');
     for(let j=0;j<12;j++)oval(105+33*cos(pi*j/6),133+33*sin(pi*j/6),3,3,edge);
     stroke(edge,6,84,118,105,133,131,120);oval(105,132,5,5,honey);books(226,210,1.23,5);break;
    case 1:
     for(let j=0;j<3;j++){
      let y=106+51*j;box2(174,y,198,9,cocoa);
      for(let k=0;k<3;k++){
       let x=206+54*k;oval(x,y-14,25,15,'#aa5220');for(let z=-1;z<=1;z++)stroke('#ffd176',4,x+z*11-3,y-24,x+z*11+3,y-15)
      }
     }cup(100,209,1.5);break;
    case 2:plant(108,208,1.25,true);plant(266,208,.83,true);break;
    case 3:lamp(130,204,1.15);books(199,207,1.14,6);cup(71,204,.92);break;
    case 4:
     plant(50,206,.58,false);cup(221,208,1.24);cup(291,208,.88);
     oval(121,174,42,31,'#562c25');poly(cocoa,92,171,58,145,66,164,91,187);
     oval(121,147,29,7,'#562820');oval(121,138,6,6,edge);
     c.beginPath();c.arc(160,169,20,-1.78,1.52);c.lineWidth=7;c.strokeStyle=cocoa;c.stroke();stroke('#ec9a46',4,100,158,112,156);break;
    case 5:
     books(36,209,.84,5);cup(151,207,.96);oval(241,204,98,9,'#994827');break;
    case 6:
     books(38,208,1.,4);plant(321,208,.62,false);
     stroke('#6a331d',4,213,185,213,82);poly('#fff2b2',206,93,155,167,206,165);poly('#ffdfa2',218,107,263,166,218,164);
     poly('#7b311b',125,169,211,187,294,167,259,205,158,205);
     poly('#ffd985',125,169,211,187,184,202);poly('#f5a24c',294,167,211,187,241,201);star(212,79,21);break;
    case 7:
     lamp(274,206,.87);plant(86,208,.81,false);
     for(let j=0;j<5;j++){let x=74+56*j,y=71+33*sin(1.6*j);stroke(oak,2,x,0,x,y);glow(x,y,45,'#fff495');star(x,y,22)}
   }
  }
  c.restore()
 }
 const m=new T.CanvasTexture(cv);m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter;
 return m
}
const litWalls=householdLayer(false),sillLife=householdLayer(true),houseReply={value:0};
const windowsAtSea=[];
function pane(g,x,y,z,w,h,lit){
 box(g,trim,x,y,z,w+.066,h+.064,.045);
 box(g,lit,x,y,z+.026,w,h,.018);
 for(let s of [-1,1])box(g,brass,x+s*w*.5,y,z+.04,.024,h+.028,.025);
 box(g,trim,x,y,z+.044,.023,h,.024);
 box(g,trim,x,y+h*.085,z+.044,w,.021,.022);
 box(g,snow,x,y-h*.51,z+.045,w+.09,.04,.095)
}
const dark=['!#df984a','!#ac5726','!#d37528','!#cf7e3b'],litMat=mat('!#ffc26a');let buildings=0;
// Project the shelf and the back wall at different depths. Keep the panes
// on the four existing live chime materials, including their final reply.
for(let k of dark){
 let glass=mat(k);glass.userData.dynamic=true;
 glass.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{interiorWall:{value:litWalls},onTheSill:{value:sillLife},nightClock:water.uniforms.t,reply:houseReply});
  let vary='varying vec2 paneUV; varying float roomID; varying vec2 eyeAtGlass;\n';
  shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    roomID=floor(uv.x*.5+.01);
    paneUV=vec2(uv.x-roomID*2.,uv.y);
    vec3 eyeDir=normalize(cameraPosition-(modelMatrix*vec4(position,1.)).xyz);
    eyeAtGlass=vec2(dot(eyeDir,normalize(modelMatrix[0].xyz)),dot(eyeDir,normalize(modelMatrix[1].xyz)));
  `);
  shader.fragmentShader=vary+`
    uniform sampler2D interiorWall,onTheSill;
    uniform float nightClock,reply;
    vec2 cell(vec2 x){return (vec2(mod(roomID,4.),1.-floor(roomID*.25))+clamp(x,.039,.961))*vec2(.25,.5);}
  `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float id=roomID,t=nightClock;
    vec2 at=paneUV;
    vec2 farUV=at-.162*eyeAtGlass;
    vec2 closeUV=at-.049*eyeAtGlass;
    vec3 wall=texture2D(interiorWall,cell(farUV)).rgb;
    vec4 shelf=texture2D(onTheSill,cell(closeUV));
    // Pendants hang from the lintel, the reading lamp is on the sill.
    float bulbX=id<.5?.685:id<1.5?.32:id<2.5?.537:id<3.5?.339:id<4.5?.661:id<5.5?.305:id<6.5?.615:.456;
    float bulbY=id<.5?.666:id<2.5?.723:id<3.5?.567:id<5.5?.739:.476;
    vec2 toLamp=(farUV-vec2(bulbX,bulbY))*vec2(1.37,1.);
    float central=exp(-15.*dot(toLamp,toLamp));
    float hearth=exp(-4.86*dot(toLamp,toLamp));
    float beams=smoothstep(.027,.283,1.-farUV.y);
    float veil=.389+.481*hearth+.353*central+.076*reply;
    float table=exp(-19.*abs(at.y-.228))*hearth;
    float stepLight=(.019*sin(t*3.62+id)+.024*sin(t*1.97+id*5.8))*(.31+.69*hearth);
    vec3 light=vec3(.47,.315,.218)+diffuse.rgb*vec3(.55,1.16,2.31);
    vec3 back=wall*wall*light*(1.16+stepLight);
    vec3 obj=shelf.rgb*shelf.rgb*(light*1.31+vec3(.04,.023,.007));
    back*=vec3(1.,.963,.889)*veil*(.46+.54*beams);
    back+=vec3(.096,.062,.023)*central+vec3(.141,.059,.009)*table;
    if(abs(id-5.)<.2){
     vec2 basket=farUV-vec2(.692,.405);
     back+=vec3(.413,.194,.044)*exp(-19.*dot(basket,basket));
    }
    // The cup, books and cat catch a thin amber rim. Preserve the
    // bright fabric of the reading lamp and the tiny folded sail.
    float linen=smoothstep(.45,.83,shelf.g);
    obj*=mix(vec3(.582,.494,.463)+hearth*.346,vec3(.971,.94,.89),linen);
    obj+=vec3(.116,.054,.011)*table;
    vec3 color=mix(back,obj,shelf.a);
    if(abs(id-4.)<.2){
     float h=closeUV.y-.474,phase=h*32.-t*1.62;
     float curl=abs(closeUV.x-.316-.027*sin(phase)-.05*h);
     color+=vec3(.54,.35,.135)*smoothstep(0.,.05,h)*(1.-smoothstep(.07,.42,h))*(1.-smoothstep(.006,.04,curl));
    }
    // Open drapery bows out in a small draught as the bell rings.
    float v=at.y;
    float side=step(.5,at.x);
    float hem=min(at.x,1.-at.x);
    float profile=.047+.022*sin(3.*id+side)+(.128+.064*sin(4.*id+side))*pow(abs(v-.31),1.47)+(.124+.057*cos(4.1*id+side))*v*v;
    float fold=profile-hem+.016*sin(t*1.24+side*2.+id)*(1.-v)-.037*reply;
    float silk=.44+.19*sin(fold*125.)+.16*cos(fold*56.+id)+.27*exp(-abs(fold)*15.);
    vec3 cloth=mix(vec3(.327,.061,.012),vec3(.19,.099,.037),step(.48,fract(.383*id)));
    cloth*=silk*(.87+.28*reply);
    cloth+=vec3(.24,.083,.018)*(1.-smoothstep(.006,.027,abs(v-.32)));
    if(id>2.5&&id<6.5){
     // Lamp light grazes the counter. Let the rafters stay in shade.
     float pool=1.-smoothstep(.07,.59,length((at-vec2(.51+.14*sin(id*2.),.38))*vec2(.98,1.3)));
     color*=vec3(1.03,1.1,1.1)*(.839+.391*pool);
     color+=vec3(.061,.031,.005)*pool*pool*(1.-.91*shelf.a);
     cloth+=vec3(.12,.052,.009)*exp(-abs(fold)*53.);
    }
    color=mix(color,cloth,smoothstep(-.016,.018,fold)*.93);
    vec2 gap=min(at,1.-at);
    float edge=min(gap.x,gap.y);
    color*=.26+.74*smoothstep(.009,.124,edge);
    color+=vec3(.012,.019,.04)*(.48+.52*sin(13.*at.x+6.*v+id+1.8*eyeAtGlass.x));
    color+=vec3(.018,.038,.062)*(1.-smoothstep(.01,.072,edge));
    // A cooler pane over a hot, straw-coloured lamp. Keep dark
    // objects and the window muntins legible in the spill.
    float watt=smoothstep(.219,.987,color.r);
    color*=vec3(.91,.962,.862);
    color+=vec3(.017,.069,.101)*watt*watt;
    color+=vec3(.014,.032,.055)*pow(max(0.,1.-abs(at.x+.194*at.y-.257-eyeAtGlass.x*.063)*9.3),2.)*at.y;
    diffuseColor.rgb=color;
  `)
 }
}
// A small, articulated silhouette behind the east window. Body, head and
// eyelids are three rigid batches so its paws stay planted as it looks up.
let neighbour;
function windowCat(g,ww,hh,y,face){
 const cat=pos(group(g),.179*ww,y-.416*hh,face+.016);
 cat.scale.set(hh*.154,hh*.154,.006);
 const ink='!#341f21',warm='!#693021',lit='!#d6853b';
 const round=new T.SphereGeometry(1,14,9);
 const form=(p,k,x,y,z,a,b,d)=>box(p,k,x,y,z,a,b,d,round);
 function join(p){
  p.updateWorldMatrix(true,true);
  let inv=p.matrixWorld.clone().invert(),xyz=[],rgb=[];
  for(let o of p.children){
   let a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),v=a.attributes.position;
   a.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
   const k=o.material.color;
   for(let j=0;j<v.count;j++){xyz.push(v.getX(j),v.getY(j),v.getZ(j));rgb.push(k.r,k.g,k.b)}
  }
  p.clear();
  let material=new T.MeshBasicMaterial({vertexColors:true});material.userData.dynamic=true;
  mesh(p,vertexGeometry(xyz,rgb),material,0,0,0)
 }
 form(cat,warm,-.48,.83,-.11,1.28,.83,.62);
 form(cat,ink,-.4,.76,-.03,1.26,.82,.65);
 form(cat,warm,.39,.16,.56,.74,.21,.46);
 form(cat,ink,.5,.17,.77,.54,.18,.4);
 form(cat,'!#793923',-.65,.22,.73,1.03,.25,.31);
 form(cat,ink,-.74,.24,.75,.98,.22,.32);join(cat);
 const head=pos(group(cat),.08,.91,.41);
 form(head,lit,0,.197,.07,1.01,.853,.79);
 form(head,ink,0,.146,.13,.99,.849,.84);
 for(let s of [-1,1]){
  let ear=cyl(head,ink,.681*s,.932,0,.04,1.054,.485,8);ear.rotation.z=-s*.342;
  let blush=cyl(head,warm,.701*s,.99,.24,.016,.645,.249,8);blush.rotation.z=-s*.342
 }
 form(head,'!#d99254',-.072,-.103,.994,.085,.061,.054);
 join(head);
 let eyes=pos(group(head),-.075,.146,1.063);
 for(let s of [-1,1]){
  form(eyes,'!#ffc969',.383*s,0,0,.139,.148,.063);
  form(eyes,ink,.383*s-.035,0,.061,.047,.125,.04)
 }
 join(eyes);neighbour={cat,head,eyes}
}
function listenForBell(t,ring){
 const {cat,head,eyes}=neighbour;
 let awake=smooth(.22,.98,ring)*(1.-smooth(2.04,3.42,ring));
 let blink=1.-smooth(.072,.157,abs(ring-1.74));
 let breath=.043*sin(2.13*t+.9);
 head.position.y=.857+breath+.712*awake;
 head.position.x=.02-.187*awake;
 head.rotation.z=-.293+.438*awake+.032*sin(1.1*t);
 head.rotation.y=-.095-.21*awake;
 eyes.scale.y=.097+.912*awake*(1.-blink);
 cat.userData.awake=awake
}
const watersideLights=[],sillFrames=[],catAtSill={value:0};
function pictureWindow(g,wall,w,h,x,z,id){
 const lowBank=id>=3&&id<=6;
 const ww=w*[.533,.59,.562,.596,.571,.588,.563,.543][id],hh=h*[.339,.35,.321,.38,.386,.36,.387,.362][id];
 const y=h*(lowBank?.448:.481),top=y+hh*.5,low=y-hh*.5,face=wall+.068;
 const geo=new T.PlaneGeometry(ww,hh),uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)+2*id);
 box(g,'#321b16',0,y,wall+.036,ww+.107,hh+.086,.059);
 let win=mesh(g,geo,mat(dark[id%4]),0,y,face);
 if(lowBank){
  const pt=win.position.clone().applyEuler(g.rotation).add(g.position);
  watersideLights.push(new T.Vector4(pt.x,pt.y,pt.z,ww*.5));
  // Orientation, half height and position of the lamp inside each room.
  sillFrames.push(new T.Vector4(cos(g.rotation.y),sin(g.rotation.y),hh*.5,[.339,.661,.305,.615][id-3]))
 }
 win.userData.home=id;windowsAtSea.push(win);
 if(id===5)windowCat(g,ww,hh,y,face);
 // Slim muntins sit in front of the glass. The bottom rail is in shadow.
 let bars=[[-.166,.166],[-.248,0,.248],[-.172,.172],[-.227,.021,.256],[-.092,.196],[-.244,.014,.353],[-.196,.175],[-.248,0,.248]][id];
 let width=(lowBank?.023:.016)+.0015*cos(x);
 for(let q of bars)box(g,'#472a18',q*ww,y,face+.048,width,hh,.034);
 for(let q of (id===1||id===3||id===6?[-.193,.167]:[id===5?.153:.073])){
  box(g,'#49301b',0,y+hh*q,face+.049,ww,width*.966,.036);
  box(g,'#a56837',0,y+hh*q+.008,face+.068,ww,.004,.008)
 }
 for(let side of [-1,1]){
  let u=(ww*.5+.024)*side;
  box(g,'#694124',u,y,face+.016,.047,hh+.078,.103);
  box(g,'#9c6331',u+.027*side,y,face+.069,.015,hh+.065,.023);
  for(let k of [-.344,.344]){
   box(g,'#392627',u,y+hh*k,face+.071,.061,.025,.021);
   cyl(g,'#ce8e4b',u,y+hh*k,face+.085,.007,.009,.009,7).rotation.x=pi*.5
  }
  let shoulder=side*(ww*.5+.087);
  box(g,'#503324',shoulder,y,wall+.046,.052,hh+.198,.09);
  box(g,'#794b2c',shoulder,h*(lowBank?.719:.728),wall+.084,.164*w,.043,.056).rotation.z=.743*side;
  box(g,'#835237',side*ww*.378,low-.078,wall+.075,.06,.117,.121);
  if(id===2||id===3||id===5||id===7)for(let j=0;j<5;j++){
   let p=side*(.147+j*.046)*w;
   orb(g,'#234830',p,low+.003,wall+.165,.041,.028+.012*sin(j+x),.028);
   if(j%2)orb(g,'#aa3023',p,low+.023,wall+.195,.014,.017,.012)
  }
  const lightAt=new T.Vector3(side*w*.173,y,wall+.061).applyEuler(g.rotation).add(g.position);
  lamp(lightAt.x,lightAt.y,lightAt.z,(lowBank?.313:.558)*w);
  if(z>-.95)for(let j=0;j<5;j++)pick()
 }
 box(g,'#56301c',0,low-.027,wall+.095,ww+.176,.058,.179);
 box(g,'#9c6840',0,low-.012,wall+.18,ww+.184,.024,.033);
 let powder=snowMantle(g,ww*.5+.097,.063,.019+.005*sin(x),x,false);
 powder.position.set(0,low+.002,wall+.172);
 box(g,'#392218',0,top+.033,wall+.071,ww+.168,.088,.126);
 box(g,'#a26938',0,top+.017,wall+.142,ww+.099,.021,.032);
 let ridge=snowMantle(g,ww*.5+.081,.053,.023+.013*abs(cos(x*2)),x+3,false);
 ridge.position.set(0,top+.081,wall+.113)
}
function cottage(x,y,z,w,h,k,angle=0,style=0){
 let g=pos(group(town),x,y,z);g.rotation.y=angle;
 const lowBank=buildings>=3&&buildings<=6;
 let a=w*.5,d=w*(lowBank?.69:.75),r=w*(lowBank?[.566,.589,.613,.58][buildings-3]:.514+style*.081+[.052,.014,-.046,.048,.045,.049,-.041,.017][buildings]),roof=style%2?'#5a2941':'#26416a';
 // Recessed dark backing. Split each board to the actual pitch of the roof,
 // including a narrow, sloping arris on each edge of the timber.
 const walnut=['#774b2e','#865434','#67472e','#91643e','#73442b','#5d422c'];
 let stains=buildings===1||buildings===6?['#535249','#51493e','#4e4743','#695340','#4f4235','#564638']:
  buildings===4||buildings===0?['#936c4c','#a8794f','#79593d','#936039','#8a644a','#735235']:
  buildings===3||buildings===7?['#545042','#655344','#715947','#71543f','#564638','#624532']:walnut;
 box(g,'#2d201a',0,h*.5,0,w,h,d);
 let wall=d*.5;
 const covers=[];
 const settle=[.046,.029,.044,.039,.052,.049,.044,.026][buildings];
 const reach=(lowBank?1.222:1.196)+.024*cos(x*6.1);
 const slopes=[-1,1].map(s=>{
   const wind=.5+.5*sin(5.47*x+2.91*s);
   const run=reach+.029*s*sin(x*6.66);
   const bow=roofLine(a*run,w*settle*(.77+wind*.44),w*(.039+.025*wind),x*4.4+s*.96,wall+.143);
   return {run,bow,wind}
 });
 for(let side of [-1,1])for(let i=0;i<5;i++){
  let step=(i)=>i===0?0:i===5?a:(i+.102*sin(x*14+i*2.28))*w*.1;
  let left=step(i)+.0015,right=step(i+1)-.0015;
  let mid=side*(left+right)*.5,b=(right-left)*.5,thick=.011+.004*cos(91*mid+x);
  let shape=new T.BufferGeometry(),vtx=[];
  const end=(u,z,up)=>[u,up?h+r*(1-abs(mid+u)/a)+slopes[side>0?1:0].bow(mid+u,wall)-.007:0,z];
  for(let j=-1;j<2;j++){
   const p=[-b,-b+.006,b-.006,b],depth=[.0003,thick,thick,.0003];
   const A=end(p[j+1],depth[j+1],false),B=end(p[j+2],depth[j+2],false);
   const C=end(p[j+2],depth[j+2],true),D=end(p[j+1],depth[j+1],true);
   vtx.push(...A,...B,...C,...C,...D,...A)
  }
  shape.setAttribute('position',new T.Float32BufferAttribute(vtx,3));shape.computeVertexNormals();
  let board=mesh(g,shape,mat(stains[(i+side+7+buildings)%6]),mid,0,wall);
  board.userData.carpentry={root:g,w,h,r,dims:[2*b,h+r,thick],vertical:true};
 }
 // Tenons and a wider shadow line at the base of the gable.
 box(g,'#3a241a',0,h*.95,wall+.038,w,.089,.093);
 box(g,'#995c2d',0,h*.969,wall+.086,w+.009,.012,.017);
 box(g,'#39261d',0,h*.747,d*.5+.031,w*1.02,lowBank?.087:.054,.089);
 box(g,'#9d643b',0,h*.753,d*.5+.058,w*1.03,.022,.058);
 for(let s of [-1,1]){
 face(g,"#2d201a",-a,h,s*d*.5,a,h,s*d*.5,0,h+r,s*d*.5);
 let sl=Math.atan2(r,a),l=Math.hypot(a,r);
 // The roof starts at the ridge. Snow recedes on the exposed side,
 // with deeper pockets on the lee side and a few pendants at the lip.
 let ridgeRoot=pos(group(g),0,h+r,0);ridgeRoot.rotation.z=-s*sl;
 const {run,bow,wind}=slopes[s>0?1:0];
 const len=run*l,lip=wall+.161;
 box(ridgeRoot,roof,s*len*.497,0,0,len*1.019,.073,d+.246);
 let deep=(.049+.012*cos(x*1.29+s)+.016*wind+.006*s)*Math.min(lowBank?.95:1.16,w);
 let blanket=snowMantle(ridgeRoot,len*.524,lip,deep,3.14*x+s*2.45,false,true);
 covers.push(blanket);blanket.position.set(s*len*.482,.039,0);
 // Fascia with a dark undercut, a warm rubbed edge and short tenons.
 for(let [timber,base,hgt,depth,reach] of [['#39251d',-.058,.108,.104,.088],['#804b2a',-.012,.066,.062,.129],['#c08b51',.018,.012,.016,.163],['#53311b',-.101,.025,.039,.122]]){
  let start=-base*r/a,tip=len+.004;
  box(ridgeRoot,timber,s*(start+tip)*.5,base,wall+reach,tip-start,hgt,depth)
 }
 for(let i=0;i<5;i++){
  let u=s*len*(.139+.196*i+.022*sin(i*4.2+x*5.3));
  let nick=.5+.5*cos(x*4+s*2+i*17);
  box(ridgeRoot,'#4f2b1c',u,-.076,wall+.079,.06,.122,.183);
  box(ridgeRoot,'#95603a',u,-.086,wall+.177,.058,.062,.021);
  cyl(ridgeRoot,'#412112',u,-.088,wall+.194,.011,.012,.009,7).rotation.x=pi*.5;
  if(nick>.59){
   let along=u+s*.031,at=along*cos(sl)+s*.023*sin(sl);
   melt(g,at,h+r-s*along*sin(sl)+.036*cos(sl)+bow(at,lip),lip+.016,.009+.006*nick,.038+.111*nick**3,i+s)
  }
 }
 settlePitch(ridgeRoot,bow,w,13,{root:g,w,h,r});
 // A pair of brackets under the outer ends of the gable.
 box(g,'#503321',s*a*1.005,h-r*.122,wall+.081,.143,.059,.181);
 box(g,'#8a5130',s*a*.92,h-r*.209,wall+.119,.176,.04,.081).rotation.z=s*.861;
 cyl(g,'#c48c4a',s*a*.947,h-r*.125,wall+.173,.012,.009,.014,8).rotation.x=pi*.5;
  if(!lowBank||s<0)box(g,trim,0,h*.82,s*(d*.51),w,.05,.043);
 for(let j of [-1,1]){
 box(g,trim,s*a*.93,h*.49,j*d*.5,.067,h,.062);
 let q=pos(group(g),a*s,h*.58,j*d*.22);q.rotation.y=s*pi/2;
 pane(q,0,0,0,.20*w,h*.30,j===1?'!#ffaf51':'!#78403b')
 }
 box(g,'#4a3021',s*.699*a,h+r*.116,d*.5+.032,.043,r*.297,.057);
 if(lowBank){
  // The lintel sits on two pitched braces, with the plaster in shadow between them.
  let post=s*(a-.077);
  box(g,'#614128',post,h*.808,wall+.061,.101,.25*h,.106);
  box(g,'#784728',post-s*w*.084,h*.847,wall+.091,w*.293,.063,.074).rotation.z=s*(.815+.048*sin(x*4));
  box(g,'#392216',post,h*.751,wall+.112,.118,.059,.032)
 }else box(g,'#714427',s*w*.256,h*.881,d*.5+.049,.486*w,.056,.06);
 box(g,'#774326',s*a*.546,h+.191*r,d*.5+.047,.50*a,.05,.052).rotation.z=-.676*s;
 for(let j=0;j<3;j++){
   let y=h*(.22+j*.291);
   box(g,'#8e5636',s*a*.93,y,d*.5+.05,.098,.052,.067);
   box(g,'#4b2919',s*a*.93,y-.046,d*.5+.03,.075,.045,.055)
 }
 }
 capRidge(covers,w*.604,r/a);
 pictureWindow(g,wall,w,h,x,z,buildings);
 // Four panes in a recessed square attic window, with a projecting stool.
 if(lowBank){
  // A heel beam and scarred uprights carry the house down to the quay.
  box(g,'#40291f',0,-.05,0,w*.983,.351,d*.975);
  box(g,'#563625',0,.105,wall+.037,w*1.012,.109,.114).rotation.z=.009*sin(x*5);
  box(g,'#8c5d37',0,.162,wall+.078,w*.991,.028,.048);
  for(let j of [-1,1]){
   let u=j*.38*w;
   box(g,'#503428',u,-.047,wall+.09,.113,.5,.112);
   box(g,'#392d27',u,.075,wall+.151,.125,.043,.014)
  }
 }
 let loft=h+.316*r,ww=(lowBank?.191:.18)*w,hh=(lowBank?.324:.311)*r;
 
 box(g,'#291b15',0,loft,wall+.044,ww+.087,hh+.082,.081);
 for(let s of [-1,1]){
  for(let j of [-1,1]){
   let pane=mesh(g,new T.PlaneGeometry(ww*.448,hh*.45,4,4),mat('!#ffc05c'),s*ww*.249,loft+j*hh*.25,wall+.093);
   pane.userData.attic=[s,j,buildings]
  }
  box(g,'#824323',s*(ww*.5+.017),loft,wall+.093,.032,hh+.031,.057);
  box(g,'#643d24',0,loft+s*(hh*.5+.021),wall+.097,ww+.083,.039,.062);
 }
 box(g,'#b47940',0,loft-hh*.5-.041,wall+.119,ww+.126,.021,.081);
 box(g,'#54301a',0,loft,wall+.102,.017,hh,.021);
 box(g,'#54301a',0,loft,wall+.101,ww,.016,.021);
 box(g,'#4d2d19',0,loft+hh*.5+.063,wall+.073,ww+.126,.028,.131);
 snowCap(g,0,loft+hh*.5+.083,wall+.113,ww*.72,.018,.039,x,.09);
 box(g,'#934753',w*.25,h+r*.75,-.08,.158*w,.75*r,.188*w);
 snowCap(g,w*.25,h+r*1.13,-.08,.122*w,.046,.143*w,x,.104);
 for(let j=0;j<2;j++)cyl(g,'#502927',w*(.205+j*.092),h+r*1.16,-.08,.031,.122,.046,9);
 box(g,'#352b23',w*.25,h+r*1.05,-.08,.201*w,.064,.22*w);
 for(let i=0;i<5;i++){
  box(g,'#603f33',w*.25,h+r*(.614+.093*i),-.08,.17*w,.017,.198*w)
 }
 // Keep lamp glass, snow, metal and stone out of the timber batch.
 g.traverse(o=>{
  if(o.geometry!==cube||o.material.isMeshBasicMaterial||o.material.userData.dynamic)return;
  let c=o.material.color;
  if(c.b>c.g||c.g>c.r||c.g>.29||o.scale.z>.43)return;
  o.userData.carpentry={root:g,w,h,r,dims:o.scale.toArray()}
 });
 buildings++;chimneys.push([x+w*.25*cos(angle)-.08*sin(angle),y+h+r*1.163,z-.08*cos(angle)-w*.25*sin(angle)]);
}
function firTree(x,y,z,h){snowPine(port,x,y-.29,z,h)}
// Stepped stone foundations leave the channel open in the foreground.
// Cut the two inhabited banks into inclined beds. A broken outline is
// sampled once per ledge, then shared between the stone and its snow.
// This keeps the old number of static pieces (the cedar seed depends on it).
function doorstep(x,y,z,w,d){
 function bed(cx,cz,rx,rz,base,crest,depth,seed,n,kind){
  const main=kind===0,pocket=kind===2,cap=kind!==3,outline=[];
  const squash=t=>main?t:Math.sign(t)*abs(t)**.71;
  for(let i=0;i<n;i++){
   let a=2*pi*i/n,u=squash(cos(a)),v=squash(sin(a));
   let jut=(.054*sin(a*3+seed)+.046*cos(a*5+seed*3)+.029*sin(a*9-seed*7))*(main?.32:1);
   let drift=(.5+.5*cos(a*(main?19:4)+seed))**3;
   let hollows=(.5+.5*sin(a*(main?13:3)+seed*7))**5;
   let slope=(.036*sin(a*4+seed)+.019*cos(a*7+seed)+.03*drift)*(pocket?.31:.72);
   if(!main)slope+=(pocket?.32:1)*(rx*.136*cos(seed*5)*u+.036*v*sin(seed));
   outline.push([u,v,jut,drift,hollows,slope])
  }
  function shape(snow,rows){
   let xyz=[],idx=[],shade=[],level=crest-base;
   for(let j=0;j<rows.length;j++){
    const [r,h,ao]=rows[j];
    for(let i=0;i<n;i++){
     let [u,v,jut,drift,hole,slope]=outline[i];
     let radius=r*(1+jut),height=crest+slope*r;
     if(snow){
      radius*=1.+(.034*drift-.046*hole)*r*(main?.34:1);
      height+=depth*(h*(1.09+.17*drift-.24*hole)-(.285*drift+.086*hole)*r*r*r);
     }else{
      radius*=1.+(main?.018:.069)*sin(i*7.43+seed+2*h);
      height-=level*(1.-h);
     }
     const scarp=snow||pocket?0:(1.-h)*.127*sin(seed*4);
     // Keep a shoulder under the towers while the apron slopes down to the dock.
     height+=smooth(.015,.79,-cz-rz*v*radius)*smooth(.05,.518,height)*(x<0?.65:.33);
     let px=cx+rx*(u*radius+scarp),pz=cz+rz*(v*radius+(pocket&&!snow?-.78*(1.-h):(!snow?.052*cos(seed+h*4):0)));
     // Round the apron back inside the shell at low tide. The snow
     // shares the same shoulder so it cannot float off its stone.
     const reach=Math.hypot(px,pz),r0=4.01+.71*height-.14*height*height;
     if(reach>r0){
      const f=(r0+.269*Math.tanh((reach-r0)/.269))/reach;
      px*=f;pz*=f
     }
     xyz.push(px,height,pz);
     shade.push(ao*(1.-.16*hole));
     if(j){
      let a0=(j-1)*n+i,b=(j-1)*n+(i+1)%n;
      idx.push(a0,a0+n,b,b,a0+n,b+n)
     }
    }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   g.setAttribute('shelter',new T.Float32BufferAttribute(shade,1));
   g.setIndex(idx);g.computeVertexNormals();
   const m=mesh(town,g,mat(snow?'#d0e2f6':'#303c51'),0,0,0);
   m.userData.frost=snow;m.userData.bluff=snow?5:6;m.userData.shelf=pocket&&!snow
  }
  if(pocket)shape(false,[[.63,.15,.24],[.86,.58,.54],[1.04,.86,.76],[.94,1.,.58],[0,1.,.35]]);
  else shape(false,[[.76,0,.24],[.97,.12,.54],[1.02,.58,.81],[1.01,.74,1],[.942,.954,.56],[.83,1,.31],[0,1,.31]]);
  if(cap)shape(true,[[.76,-.29,.26],[.96,-.18,.38],[1.029,.106,.61],[1.018,.49,.92],[.948,.76,1],[.73,.918,.96],[.4,.99,.98],[0,1,1]])
 }
 bed(x,z,w*.889,d*.888,-.19,.824*y,.193*y,x,57,0);
 bed(x,z,w*.96,d*.912,-.31,.577*y,0,x+4,23,3);
 for(let j=0;j<9;j++){
  let seed=4.92*j+x*2.63,a=.41+j*.289+.024*sin(seed);
  const rx=.343+.087*cos(seed),rz=.316+.058*sin(seed*7);
  const cx=x+w*.817*cos(a),cz=z+d*(.796+.022*sin(seed))*sin(a);
  const crest=.77*y+.084*cos(seed*7);
  bed(cx,cz,rx,rz,.027,crest,.126+.04*cos(seed*3),seed,14,1);
  if(j%3!==1)bed(cx+.14*rx*sin(seed),cz+.824*rz,rx*.69,rz*.456,crest-.53,crest-.202-.052*sin(seed),.064,seed*1.67,10,2)
 }
}
function bluff(x,y,z,w,d){
 if(z>-.6)doorstep(x,y,z,w,d);
 else{
 bank(town,'#242e40',x,y*.31-.11,z,w,y*.77+.12,d);
 bank(town,'#414358',x,y*.70,z,w*.95,y*.31,d*.95);
 snowCap(town,x,y*.926,z,w*.923,y*.161,d*.915,x,.064);
 for(let i=0;i<9;i++){
  let a=pi*(.14+i*.093);
  snowCap(town,x+.768*w*cos(a),y*.918+.046*cos(i*9),z+.792*d*sin(a),w*.234,y*.109,d*.164,i,.071)
 }
 for(let j=0;j<9;j++){
  let a=.42+j*.278+.032*sin(j*48+x),height=(.116+.133*abs(cos(x+4*j)))*y;
  let lip=x+w*.902*cos(a),face=z+d*.896*sin(a);
  let ledge=bank(town,'#324253',lip,y*.651,face,.301+.069*cos(41*j),height,.184);
  ledge.rotation.set(.155*cos(a),.39*cos(x+j),.149*sin(j));ledge.userData.frost=true;
  if(j%3!==1)snowCap(town,lip,y*.651+height*.79,face,.312,.093,.193,x+j+1,.088)
 }
 }
 for(let j=0;j<12;j++){let a=2*pi*j/12,s=.23+rnd()*.38;
 const px=x+.88*w*cos(a),pz=z+.87*d*sin(a);
 const setback=z>-.6?Math.min(1,(4.286-s)/Math.hypot(px,pz)):1;
 orb(town,'#292a4c',px*setback,.055,pz*setback,s,s*(.52+rnd()),s*.83)}
}
bluff(0,1.4,-2.75,4.46,1.75);bluff(-2.85,.706,-.42,2.07,2.12);bluff(2.82,.682,-.08,2.3,1.95);
bluff(.72,2.11,-2.55,2.33,1.37);
for(let [x,y,z,h] of [[-4.32,1,-1.24,2.6],[-3.72,1.2,-1.5,3.77],[-1.65,1.22,-2.6,4.54],[.14,1.87,-2.94,3.52],[2.3,1.61,-2.4,3.83],[3.05,1.19,-2.6,4.06],[4.12,.95,-1.1,3.49],[4.51,.71,.42,2.48],[-4.5,.7,.42,1.57],[-.78,1.1,-1.78,1.6],[.55,1.61,-1.86,1.96],[4.344,.666,.837,1.7]])firTree(x,y,z,h);
cottage(1.06,2.0,-2.4,1.2,1.73,'#aa4943',-.28,1);
cottage(2.55,1.32,-1.46,1.22,1.61,'#246481',-.36,0);
cottage(-.65,1.39,-2.52,1.03,1.59,'#985139',.08,1);
cottage(-3.56,.65,.465,1.46,1.72,'#a5393e',.362,0);
cottage(-1.71,.642,.41,1.35,1.447,'#c76840',.19,2);
cottage(3.46,.647,.43,1.54,1.84,'#b34935',-.399,1);
cottage(1.582,.617,.398,1.217,1.31,'#42838b',-.18,2);
cottage(.05,1.13,-1.4,.81,.91,'#914051',0,0);
// Curved copper cap, weathered limewash, open gallery and bull's-eye lens.
// Build the metalwork locally so the radial axes of each part stay true.
const tower=pos(group(),-2.51,1.18,-.78),clock=pos(group(),1.84,1.5,-1.94);
const signalLine=[];let signalStart=-1;
function finishPart(o,layer=0){o.userData.layer=layer;return o}
function lathe(p,k,profile,n=32){
 return mesh(p,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),n),mat(k),0,0,0)
}
{
 const tin='#483634',gilt='#dd9243',iron='#2a2423';
 // Continuous tapered shell. A single angle wraps the two faded bands.
 finishPart(cyl(tower,'#ffe7cf',0,2.14,0,.387,4.28,.707,48),1);
 for(let i=0;i<3;i++){
  const y=.51+1.71*i,r=.707-.32*y/4.28;
  let inset=pos(group(tower),0,y,0);inset.rotation.y=.24;
  box(inset,iron,0,0,r+.008,.229,.393,.057);
  finishPart(box(inset,cream,0,.003,r+.038,.15,.301,.02),8);
  for(let side of [-1,1])box(inset,'#ac7441',side*.088,0,r+.043,.023,.334,.034);
  box(inset,tin,0,.039,r+.056,.176,.023,.025);
  box(inset,tin,0,0,r+.057,.014,.314,.022);
  box(inset,iron,0,.19,r+.033,.277,.04,.108);
  box(inset,'#f4dcc5',0,-.186,r+.05,.266,.036,.124);
  lamp(-2.51+.24*r,1.18+y,-.78+r+.07,.73)
 }
 for(let [y,r,h,k] of [[.1,.8,.21,tin],[4.21,.46,.14,tin],[4.28,.51,.048,gilt],[4.43,.692,.09,tin],[4.505,.761,.087,iron],[4.572,.787,.042,gilt],[4.61,.772,.037,iron],[4.69,.486,.17,tin],[4.78,.47,.048,gilt],[5.53,.481,.067,iron],[5.58,.578,.059,gilt],[5.626,.66,.067,tin],[6.218,.106,.118,gilt],[6.42,.021,.41,gilt]])cyl(tower,k,0,y,0,r,h,r,32);
 lathe(tower,'#77482e',[[.412,4.204],[.508,4.334],[.681,4.423],[.71,4.462]]);
 lathe(tower,'#ac4925',[[.656,5.65],[.65,5.688],[.561,5.746],[.479,5.867],[.378,5.998],[.221,6.086],[.091,6.154],[.07,6.218]],48);
 finishPart(cyl(tower,cream,0,5.145,0,.422,.718,.422,48),2);
 orb(tower,gilt,0,6.65,0,.061,.061,.061);
 for(let i=0;i<12;i++){
  const a=(i+.5)*pi/6,s=sin(a),c=cos(a);
  thread(tower,'#cc803c',[[.652*s,5.674,.652*c],[.56*s,5.753,.56*c],[.375*s,6.001,.375*c],[.079*s,6.173,.079*c]],.012,8);
  cyl(tower,iron,.434*s,5.14,.434*c,.019,.769,.021,6);
  cyl(tower,iron,.75*s,4.799,.75*c,.016,.403,.02,6);
  orb(tower,gilt,.75*s,5.011,.75*c,.029,.029,.029);
  orb(tower,gilt,.765*s,4.505,.765*c,.025,.025,.025);
  let bracket=group(tower);bracket.rotation.y=a;
  thread(bracket,tin,[[0,4.021,.411],[0,4.222,.486],[0,4.396,.663],[0,4.483,.749]],.041,6);
  box(bracket,gilt,0,4.083,.428,.094,.039,.065)
 }
 for(let [h,r,w,k] of [[4.811,.441,.015,tin],[5.422,.44,.009,tin],[5.515,.455,.02,gilt],[4.986,.75,.021,gilt],[4.785,.75,.012,iron],[5.669,.656,.017,gilt]])hoop(tower,k,0,h,0,r,w);
 thread(tower,gilt,[[0,6.47,0],[.48,6.47,0]],.017,2)
}
let pennant=mesh(port,new T.PlaneGeometry(.63,.18,16,3),new T.MeshStandardMaterial({color:0xce3625,emissive:0x550901,side:T.DoubleSide}),-2.18,7.605,-.78);
const sweeping=pos(group(port),-2.51,6.32,-.78);
// A ray through the rotating frustum. The drifting haze stays in the
// harbour frame while the optical axis and the Fresnel bands turn.
const beamMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending,
 uniforms:{strength:{value:.85},hour:{value:0},vapour:{value:1}},vertexShader:`
 varying vec3 localPt,viewer;
 void main(){
  localPt=position;viewer=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:textureNoise+`
 varying vec3 localPt,viewer;
 uniform float strength,hour,vapour;
 uniform mat4 modelMatrix;
 void main(){
  // The two intersections of the cone bound the integral. Use the exit
  // plane for rays looking almost along the axis or through an end cap.
  vec3 d=normalize(localPt-viewer);
  float r0=.245+.178*(3.76-localPt.y);
  float k=.178*d.y;
  float A=dot(d.xz,d.xz)-k*k;
  float B=dot(localPt.xz,d.xz)+r0*k;
  float C=dot(localPt.xz,localPt.xz)-r0*r0;
  float depth=(d.y>0.?3.76-localPt.y:localPt.y+3.76)/max(abs(d.y),.001);
  if(A>.0001)depth=min(depth,(-B+sqrt(max(0.,B*B-A*C)))/A);
  depth=clamp(depth,0.,5.6);
  float stepLen=depth*.125;
  vec3 p=localPt+d*(.5*stepLen);
  // Transform displacement only. Do not translate fog with the camera.
  vec3 anchor=mat3(modelMatrix)*(p-vec3(0.,3.76,0.));
  vec3 stride=mat3(modelMatrix)*d*stepLen;
  vec2 wind=vec2(hour*.113,-hour*.034);
  vec2 field=vec2(anchor.x+.63*anchor.z,anchor.y-.14*anchor.z);
  float veil=grain2(field*vec2(.86,3.23)-wind);
  float wisps=grain2(field*vec2(2.4,9.6)-2.16*wind+veil*.93);
  float cloud=.72*veil+.28*wisps;
  vec3 energy=vec3(0.);
  for(int i=0;i<8;i++){
   float z=clamp(3.76-p.y,0.,7.52);
   float r=.166+.132*z;
   vec2 q=p.xz/r;
   float s=dot(q,q);
   float y=q.x;
   float top=exp(-22.*(y-.27)*(y-.27));
   float bottom=exp(-17.*(y+.36)*(y+.36));
   float ribbon=.48+.56*top+.38*bottom+.041*cos(33.*y+1.1);
   float aperture=smoothstep(.33,.62,z);
   float g=grain2(vec2(anchor.x+.69*anchor.z,anchor.y-.17*anchor.z)*vec2(1.49,5.35)-wind*1.6+cloud);
   float mist=mix(1.,.36+.65*cloud+.82*g,vapour);
   float reachEnd=6.93+vapour*(1.38*cloud-.69);
   float reach=(1.-smoothstep(1.14,reachEnd,z));
   float shaft=exp(-2.42*s)*ribbon*(1.-smoothstep(.59,1.25,s));
   float fringe=exp(-1.21*s)*(1.-smoothstep(.78,1.69,s));
   float extinction=exp(-.134*z);
   vec3 lit=vec3(1.,.647,.335)*shaft*reach*extinction;
   vec3 haze=vec3(.49,.391,.341)*fringe*(1.-smoothstep(1.,7.46,z))*(.11+.12*mist);
   energy+=(lit+haze)*aperture*mist*stepLen/r;
   p+=d*stepLen;anchor+=stride;
  }
  gl_FragColor=vec4(energy,.303*strength);
 }`});
mesh(sweeping,new T.CylinderGeometry(.245,1.58356,7.52,40,1,false),beamMaterial,3.76,0,0).rotation.z=pi/2;
sweeping.rotation.order='YXZ';sweeping.rotation.z=-.118;
shine(port,-2.51,6.32,-.32,0xffae54,2.48);
shine(port,-2.51,6.32,-.26,0xffcf88,1.22);
// Octagonal belfry. The four posts carry the projecting dial case.
{
 const oak='#935a30',heart='#482516',bronze='#c47a34',ink='#322120';
 clock.rotation.y=-.13;
 finishPart(cyl(clock,oak,0,1.7,0,.43,3.44,.469,8),3).rotation.y=pi/8;
 for(let j=0;j<8;j++){
  let side=group(clock);side.rotation.y=(j+.5)*pi/4;
  finishPart(box(side,heart,0,1.76,.439,.071,3.35,.063),3);
  for(let y of [2.16,3.358])box(side,bronze,0,y,.462,.091,.092,.049);
  box(side,heart,0,3.367,.483,.077,.314,.103).rotation.x=.591
 }
 for(let [y,r,h,k] of [[2.15,.505,.079,heart],[2.21,.533,.036,bronze],[2.24,.526,.038,'#bccdd7'],[2.344,.48,.074,heart],[3.38,.498,.082,heart],[3.438,.538,.043,bronze],[3.49,.58,.066,ink]])cyl(clock,k,0,y,0,r,h,r,8).rotation.y=pi/8;
 // Staggered rows of slate and a light dusting of powder.
 for(let j=0;j<9;j++){
  const r=.64-.067*j,y=3.51+j*.173;
  finishPart(cyl(clock,'#3d5063',0,y+.095,0,r-.091,.19,r,8),4).rotation.y=pi/8;
 }
 cyl(clock,ink,0,5.093,0,.049,.15,.088,8);
 cyl(clock,bronze,0,5.236,0,.017,.41,.031,10);
 orb(clock,bronze,0,5.205,0,.075,.069,.075);
 finishPart(orb(clock,cream,0,5.451,0,.041,.062,.041),8);
 for(let i=0;i<8;i++){
  let a=(i+.5)*pi/4;
  thread(clock,'#ac885b',[[.638*sin(a),3.5,.638*cos(a)],[.326*sin(a),4.326,.326*cos(a)],[.042*sin(a),5.078,.042*cos(a)]],.009,3)
 }
 const face=pos(group(clock),0,2.855,.429);
 cyl(face,heart,0,0,.014,.411,.153,.422,32).rotation.x=pi/2;
 hoop(face,bronze,0,0,.081,.386,.033,false);
 hoop(face,ink,0,0,.098,.355,.024,false);
 hoop(face,'#ffbc65',0,0,.117,.354,.009,false);
 finishPart(mesh(face,new T.CircleGeometry(.347,48),mat(cream),0,0,.11),5);
 for(let j=0;j<12;j++){
  let a=j*pi/6;
  orb(face,'#f7c26c',.391*sin(a),.391*cos(a),.113,.014,.014,.012)
 }
}
function cord(x0,y0,z0,x1,y1,z1,sag,count){
 signalStart=lightSeeds.length/4;
 thread(clockWire,'#412b25',[[x0,y0,z0],[(x0+x1)/2,(y0+y1)/2-sag,(z0+z1)/2],[x1,y1,z1]],.012);
 for(let i=0;i<=count;i++){
  let u=i/count,x=mix(x0,x1,u),y=mix(y0,y1,u)-sag*4*u*(1-u)-.047,z=mix(z0,z1,u);
  cyl(clockWire,'#715230',x,y+.04,z,.014,.052,.024,5);
  let bulb=finishPart(orb(clockWire,i%5===0?'!#ff6e34':cream,x,y,z,.038,.047,.038),6);
  bulb.userData.distance=u;signalLine.push(u);lamp(x,y,z+.049,.38)
 }
}
const clockWire=group();
cord(-2.205,5.365,-.431,1.41,4.768,-1.695,.81,20);
// One indexed draw for the two silhouettes. The dial and the light share
// simulation time, including pauses, replays and the reply to the bell.
const watchLight=new T.ShaderMaterial({
 uniforms:{hour:beamMaterial.uniforms.hour,sweep:{value:0},reply:{value:-1},cedar:{value:cedar}},
 vertexShader:`attribute vec3 dye;attribute vec2 code;
 varying vec3 P,N,K;varying vec2 kit,st;
 void main(){
 P=position;N=normal;K=dye;kit=code;st=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:textureNoise+`
 uniform sampler2D cedar;uniform float hour,sweep,reply;
 varying vec3 P,N,K;varying vec2 kit,st;
 float stroke(vec2 p,float a,float l,float w,float px){
  vec2 d=vec2(sin(a),cos(a));
  float y=dot(p,d);
  float taper=w*(1.-.57*smoothstep(.22*l,l,y));
  return 1.-smoothstep(taper-px,taper+px,length(p-d*clamp(y,-.124,l)));
 }
 vec3 dial(vec2 p,float bloom){
  float r=length(p),px=max(.0038,.57*fwidth(r));
  float a=atan(p.x,p.y+.00001);
  float mark=abs(fract(a*1.90986+.5)-.5)*.5236;
  float dot60=abs(fract(a*9.5493+.5)-.5)*.10472;
  float ticks=(1.-smoothstep(.052-px,.052+px,mark))*smoothstep(.726-px,.726+px,r);
  ticks=max(ticks,(1.-smoothstep(.015-px,.015+px,dot60))*smoothstep(.914-px,.914+px,r)*.72);
  ticks=max(ticks,.46*(1.-smoothstep(.009-px,.009+px,abs(r-.665))));
  float minutes=9.+hour/60.;
  float hands=max(stroke(p,(10.+minutes/60.)*.523599,.465,.070,px),stroke(p,minutes*.10472,.728,.052,px));
  float hub=1.-smoothstep(.094-px,.094+px,r);
  vec3 light=mix(vec3(1.69,1.05,.385),vec3(.83,.325,.053),pow(r,2.3));
  light*=1.+.054*grain2(p*11.)-.13*p.y+.29*bloom;
  vec3 enamel=mix(light,vec3(.024,.007,.002),max(ticks,max(hands,hub)));
  return enamel+vec3(.94,.5,.073)*(1.-smoothstep(.043-px,.043+px,r));
 }
 void main(){
  float id=kit.x;
  vec3 n=normalize(N),v=P-vec3(-2.51,1.18,-.78);
  float x=atan(v.x,v.z+.00001),y=v.y;
  float moon=max(dot(n,normalize(vec3(-.63,.82,.6))),0.);
  float lamp=max(0.,dot(n,normalize(vec3(.46,.22,.76))));
  float echo=reply>0.?exp(-15.*abs(reply-.864)):0.;
  vec3 c;
  if(id<.5){
   float flake=grain2(vec2(P.x*13.+P.z*17.,P.y*33.));
   float cold=pow(max(0.,dot(n,normalize(vec3(-.57,.46,1.)))),14.);
   float heat=pow(max(0.,dot(n,normalize(vec3(.48,.31,.926)))),18.);
   float gleam=exp(-3.*abs(y-5.1))*(.35+.41*lamp)*step(P.x,0.);
   c=K*(vec3(.14,.16,.235)+vec3(.29,.41,.61)*moon+vec3(.41,.24,.12)*lamp+vec3(2.1,1.21,.38)*gleam);
   c+=vec3(.071,.114,.175)*cold+vec3(.34,.195,.076)*heat;
   c*=.66+.61*flake;
   c+=vec3(.181,.087,.021)*gleam+.005;
  }else if(id<1.5){
   vec2 q=vec2(x*.61,y);
   float salt=grain2(q*32.),dust=grain2(q*85.);
   float streak=grain2(q*vec2(34.,2.4)),stain=grain2(q*vec2(7.,4.));
   float bands=abs(fract((y+.008+.019*(salt-.5))/1.71)-.75);
   float ragged=smoothstep(.69,.87,.35*salt+.38*streak+.27*dust);
   float stripe=(1.-smoothstep(.243,.255,bands))*(1.-.54*ragged);
   vec3 plaster=mix(vec3(.801,.733,.642),vec3(.476,.054,.041),stripe);
   float ooze=smoothstep(.55,.88,streak)*(.48+.52*stain)*smoothstep(3.32,4.21,y);
   float plasterAO=.71+.26*stain+.172*(salt-.5)+.139*(dust-.5)-.37*ooze;
   float light=exp(-abs(x-.24)*3.72-abs(mod(y,1.71)-.51)*4.2);
   float shadow=1.-.49*smoothstep(3.84,4.26,y);
   c=plaster*plasterAO*(vec3(.117,.175,.291)+vec3(.33,.425,.532)*moon+vec3(.202,.141,.084)*lamp)*shadow;
   c+=vec3(.269,.111,.028)*light+vec3(.117,.049,.009)*exp(-abs(4.1-y)*3.)*lamp;
   c+=vec3(.054,.021,.006)*stripe*streak;
  }else if(id<2.5){
   // Bull's-eye moving behind a faceted cylindrical window, with a hot
   // centre, concentric prisms and a cool reflection along the outside.
   vec2 lens=vec2(v.x-.126*cos(sweep),y-5.148);
   float r=length(lens);
   float rim=smoothstep(.09,.38,abs(v.x));
   float ridge=cos(r*129.)*(1.-smoothstep(.015,.053,fwidth(r)));
   float focus=.81+.32*max(0.,-sin(sweep))+.89*echo;
   c=vec3(.31,.074,.014)+vec3(.073,.129,.163)*rim;
   c+=vec3(1.49,.63,.089)*exp(-12.*r*r)*focus*(.66+.24*ridge);
   c+=vec3(3.,2.21,1.12)*(1.-smoothstep(.082,.176,r))*focus;
   c+=vec3(.421,.213,.04)*exp(-44.*abs(lens.y));
   c+=vec3(.26,.293,.354)*exp(-103.*abs(v.x+.321));
   c*=1.-.72*smoothstep(.22,.376,abs(lens.y));
  }else if(id<3.5){
   float u=st.x*32.;
   vec3 grain=texture2D(cedar,vec2(P.y*.62,(mod(floor(u),8.)+.08+.84*fract(u))*.125)).rgb;
   float seam=1.-.58*smoothstep(.4,.50,abs(fract(u)-.5));
   float light=exp(-4.3*abs(P.y-4.331));
   c=K*(.51+1.08*grain.r)*seam*(vec3(.09,.128,.213)+moon*vec3(.25,.29,.42)+vec3(.77,.382,.093)*light);
   c+=vec3(.045,.023,.011)*light+.005;
  }else if(id<4.5){
   float row=floor((P.y-5.01)*5.78+.01);
   vec2 q=vec2(st.x*max(8.,32.-floor(row*.333)*8.)+.5*mod(row,2.),st.y);
   float f=grain2(P.xy*32.+P.z*8.);
   float tone=hash2(vec2(floor(q.x),row));
   float tile=q.y+.068*abs(2.*fract(q.x)-1.);
   float powder=1.-smoothstep(.048,.165,tile-.108*f+.214*tone);
   float seam=smoothstep(.42,.51,abs(fract(q.x)-.5));
   c=vec3(.039,.068,.114)*(.327+moon)*(.628+.58*tone+.32*f)*(1.-.61*seam)*(.69+.31*st.y);
   c+=vec3(.244,.336,.399)*powder*(.48+.69*moon)+vec3(.047,.024,.011)*lamp;
  }else if(id<5.5)c=dial(st*2.-1.,echo);
  else if(id<7.5){
   float glint=reply>0.?exp(-21.*abs(reply-.11-.742*(1.-kit.y))):0.;
   c=K*vec3(1.14,.952,.655)*(1.+3.11*glint);
  }else c=vec3(1.67,.84,.229);
  gl_FragColor=vec4(c,1.);
 }`
});
function joinWatches(){
 const attributes={position:[],normal:[],dye:[],uv:[],code:[]},idx=[];
 // Preserve the indexed normals on turned profiles and sharp edges on oak.
 for(let root of [tower,clock,clockWire]){
  root.updateMatrixWorld(true);
  root.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry.clone().applyMatrix4(o.matrixWorld),a=g.attributes,b=attributes.position.length/3;
   const col=o.material.color;
   for(let i=0;i<a.position.count;i++){
    attributes.dye.push(col.r,col.g,col.b);
    attributes.code.push(o.userData.layer||0,o.userData.distance||0)
   }
   for(let key of ['position','normal','uv'])attributes[key].push(...a[key].array);
   if(g.index)for(let i of g.index.array)idx.push(i+b);
   else for(let i=0;i<a.position.count;i++)idx.push(i+b)
  });
  root.removeFromParent();root.clear()
 }
 let g=new T.BufferGeometry();
 for(let [k,a] of Object.entries(attributes))g.setAttribute(k,new T.Float32BufferAttribute(a,k==='code'||k==='uv'?2:3));
 g.setIndex(idx);
 return mesh(town,g,watchLight,0,0,0)
}
for(let s of [-1,1]){
 buildQuay(port,s);
 // One low cask just past each outer shoulder, clear of the window sills.
 {
 const r=.122,y=.682,x=s*3.994,z=1.532;
 snowCap(town,x,y+.158,z,.14,.031,.137,s*2.57);
 cyl(town,'#67402a',x,y-.061,z,r+.011,.17,r-.012,12);
 cyl(town,'#78402a',x,y+.086,z,r-.011,.153,r+.011,12);
 for(let dy of [-.111,.026,.14])cyl(town,trim,x,y+dy,z,r+.016,.022);
 }
}

// One swinging bell, a returning red sail and a tiny brass clapper.
let chime=pos(group(port),0,2.02,1.02);
// The scarfs across the two braces and the bargeboards follow the grain.
const belfry=pos(group(town),0,.05,1.02);
{
// One measured camber for the two rafters and the snow bridging the ridge.
const crest=2.461,run=.924,slope=Math.tan(.36);
function bow(x,z){
 const t=clamp(abs(x)/run);
 const hollow=sin(pi*t)**1.47;
 const basin=(.076+.009*x+.018*z)*hollow;
 const rounded=.359*(Math.hypot(x,.113)-.113);
 return -rounded-basin+.059*t**4+.006*sin(11*x+.61)*t
}
function bellOak(k,x,y,z,w,h,d,a=0){
 let plank=box(belfry,k,x,y,z,w,h,d);
 plank.rotation.z=a;
 plank.userData.carpentry={root:belfry,w:1.76,h:2.12,r:.38,dims:[w,h,d]};
 return plank
}
for(let s of [-1,1]){
 const pole=s*.717;
 bellOak('#785036',pole,1.087,0,.154,2.17,.171);
 bellOak('#5f3824',pole,.812,.003,.193,.506,.194);
 bellOak('#865b37',pole,2.097,0,.219,.131,.243);
 for(let y of [.61,1.057,2.072]){
  box(belfry,'#372928',pole,y,0,.20,.041,y>2?.253:.211);
  orb(belfry,'#d79445',pole,y,y>2?.13:.109,.017,.017,.011)
 }
 const hood=pos(group(belfry),0,2.461,0);hood.rotation.z=-s*.36;
 const bend=(x,z)=>bow(x,z)+s*slope*x;
 for(let [color,y,z,w,h,d] of [['#71422b',0,0,1.016,.136,.277],['#b6844d',.018,.141,1.014,.025,.027],['#4e3022',-.055,.133,1.01,.033,.039]]){
  const beam=box(hood,color,s*.466,y,z,w,h,d);
  beam.userData.carpentry={root:belfry,w:1.76,h:2.12,r:.38,dims:[w,h,d]}
 }
 settlePitch(hood,bend,1.,32);
 for(let j of [.323,.796]){
  const x=s*j*cos(.36),y=crest+bow(x,.16);
  orb(belfry,'#bd8953',x,y,.164,.018,.018,.012)
 }
 // Individual backing boards behind the open triangle of the belfry.
 for(let j=0;j<5;j++){
  const x=s*(.072+j*.142),h=crest+bow(x,-.12)-2.113;
  bellOak(j%2?'#4d3021':'#5f3921',x,2.113+h*.5,-.134,.14,h,.071);
 }
 bellOak('#946139',s*.516,1.91,0,.586,.089,.125,-s*.82);
 // Recess each tenon into the face it belongs to. The braces are
 // 0.125 deep but the posts and their upper collars project farther.
 for(let [x,y,faceZ] of [[.69,1.75,.0855],[.366,2.068,.0625],[.717,2.132,.1215]]){
  const ring=(k,offset,front,back,depth)=>{
   const o=cyl(belfry,k,s*x,y,faceZ+offset,front,depth,back,12);
   o.rotation.x=.5*pi;o.rotation.y=s*y*3.4;
  };
  ring('#291812',-.0005,.034,.041,.006);
  ring('#a0673b',.004,.026,.032,.0065);
  ring('#52311e',.008,.022,.026,.007);
 }
}
bellOak('#6b432a',0,2.116,-.052,1.71,.134,.132);
bellOak('#7c5232',0,2.251,0,.118,.382,.181);
// A closed snowbank with a rolled edge. Its lower rim varies more
// slowly than the surface crust, especially above the two brackets.
const sections=112,ring=18,vertices=[],index=[];
const drift=(x,c,r)=>exp(-(((x-c)/r)**2));
for(let i=0;i<=sections;i++){
 const u=2*i/sections-1,x=.942*u,end=smooth(.936,1,abs(u));
 const wind=.029*drift(x,-.487,.189)+.023*drift(x,.655,.169)-.013*drift(x,.363,.135);
 const cornice=.021*drift(x,-.744,.071)+.026*drift(x,.509,.088)+.016*drift(x,-.24,.103);
 const roll=.0041*cos(21*x+1.03)+.0031*sin(42*x)+.0019*cos(71*x+3.8);
 const thick=.063+wind+.018*drift(x,-.031,.198)+roll;
 for(let j=0;j<ring;j++){
  const a=2*pi*j/ring,front=cos(a),up=sin(a);
  const bank=(1-.81*end);
  const z=.011+bank*(.181+roll+.4*cornice)*Math.sign(front)*abs(front)**.51;
  const edge=smooth(.1,.179,z);
  const wave=roll+.0039*sin(48*x+13*z)+.0041*cos(25*x-18*z);
  const cap=up>0?thick+.49*wave:.037+edge*cornice;
  const height=.069+bank*cap*Math.sign(up)*abs(up)**.659;
  const lift=height+edge*(.41*wave-.76*cornice)-end*.023;
  vertices.push(x,crest+bow(x,z)+lift,z);
  if(i){
   let k=i*ring+j,b=i*ring+(j+1)%ring;
   index.push(k-ring,k,b,b,b-ring,k-ring)
  }
 }
}
for(let j=1;j<ring-1;j++){
 const last=sections*ring;
 index.push(0,j,j+1,last,last+j+1,last+j)
}
const crust=new T.BufferGeometry();
crust.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
crust.setIndex(index);crust.computeVertexNormals();
const cap=mesh(belfry,crust,mat('#e2f1ff'),0,0,0);cap.userData.frost=true;
belfry.userData.eave={bow,crest,run,crust,ring,sections};
for(const s of [-1,1]){
 const x=s*.709,y=crest+bow(x,-.082)+.088;
 const pin=cyl(belfry,'#573620',x,y,-.087,.071,.127,.066,12);
 snowCap(belfry,x,y+.052,-.085,.095,.044+.006*s,.101,8*s,.077);
 const frost=x-.12*s;
 melt(belfry,frost,crest+bow(frost,.18)+.048,.184,.011,.071+.018*s,s+.2)
}

}
thread(town,brass,[[0,2.48,1.02],[0,2.014,1.02]],.028,2);
hoop(chime,brass,0,-.108,0,.117,.023,false);
let bowl=makeWindbell(chime),dusting=loosePowder();
let tongue=pos(group(chime),0,-.39,0);
let clapper=bellWeight(tongue);
let streamers=bellStreamers(tongue);
let answer=shine(chime,0,-.51,.35,0xffb238,1.36);


// Additional shore silhouettes come into view beyond the two ends of the pier.
const shoal=group(globe);
for(let s of [-1,1]){
 for(let j=0;j<18;j++){
 let a=j*1.85,x=s*(4.82+j*.222),z=-2.24+cos(a)*.52,h=.67+.48*sin(a*.54)+.36*rnd();
 orb(shoal,'#23254a',x,-.11,z,.89,.54,.98);
 orb(shoal,'#6985bd',x,.12,z,.85,.35,.74);
 if(j%3===1){let sapling=group(port);snowPine(sapling,x,.137,z,h*2.32);sapling.userData.edge=true}
 if(j%4===2){
  const q=z+.67,high=.85+.079*cos(j*4.23+s);
  orb(shoal,'#23254a',x,-.016,q,.344,.311,.32);
  orb(shoal,'#6985bd',x,.173,q,.261,.137,.281);
  cyl(shoal,trim,x,.51,q,.032,.77,.051,8);
  cyl(shoal,trim,x,high-.096,q,.107,.031,.079,6);
  cyl(shoal,cream,x,high,q,.079,.157,.078,6);
  cyl(shoal,trim,x,high+.104,q,.022,.084,.137,6);
  for(let k of [-1,1])box(shoal,trim,x+k*.059,high,q+.054,.014,.167,.015);
  orb(shoal,'#6985bd',x-.014,high+.14,q,.08,.037,.083)
 }
 }
}
bake(shoal);
// Keep lit window materials live after geometry batching.
// Retain the carved details until all static faces can be streamed to the weather shader.
for(let k of dark)mat(k).userData.dynamic=true;
// A recessed double door, sheltered by the bell frame. Append after
// the cottages so the established cuts and knots stay on the same timbers.
const haven=pos(group(town),0,.05,1.02);
{
 const oak=(k,x,y,z,w,h,d)=>{
  const o=box(haven,k,x,y,z,w,h,d);
  o.userData.carpentry={root:haven,w:1.76,h:2.12,r:.38,dims:[w,h,d],gate:true};
  return o
 };
 // The lamp is visible in the reveals, behind the eight separate boards.
 oak('#412a23',0,1.216,-.661,1.62,1.858,.075);
 oak('#533120',0,.111,-.095,1.538,.29,1.136);
 for(let i=0;i<2;i++){
  const w=1.384-.131*i;
  oak('#6d4832',0,.278+.137*i,.001-.244*i,w,.132,1.046-.28*i);
  oak('#b6804f',0,.334+.137*i,.519-.384*i,w+.016,.036,.064)
 }
 oak('#91643a',0,2.056,-.502,1.394,.129,.172);
 for(const s of [-1,1]){
  oak('#694028',s*.706,1.246,-.339,.139,1.637,.546);
  oak('#895532',s*.595,1.232,-.529,.105,1.547,.173);
  oak('#b07a46',s*.545,1.23,-.441,.029,1.53,.038);
  for(let j=0;j<4;j++)oak(['#553523','#664331','#583929','#674433'][j],s*(.073+.131*j),1.245,-.554+.004*sin(5*j+s),.128,1.469-.004*cos(4*j+s),.092);
  for(let y of [.604,1.827]){
   oak('#5b3421',.271*s,y,-.488,.517,.093,.059);
   box(haven,'#382a24',s*.417,y,-.445,.28,.038,.024);
   for(let x of [.311,.464,.56])orb(haven,'#c48040',s*x,y,-.426,.015,.015,.01)
  }
  oak('#875033',s*.503,1.201,-.469,.043,1.106,.046);
  // Brass rosettes and hanging pulls sit clear of the clapper.
  const x=s*.358;
  oak('#53301e',x,1.058,-.481,.094,.168,.044);
  orb(haven,'#bd8341',x,1.091,-.441,.038,.038,.027);
  hoop(haven,'#b67b36',x,1.037,-.414,.049,.01,false);
  // A second lintel and ledges along the short return walls.
  for(let h of [1.096,2.019])oak('#805330',.656*s,h,-.286,.111,.084,.596);
  for(let j=0;j<3;j++)oak('#593522',.651*s,1.398,-.15-.137*j,.042,.553,.124);
  for(let j=0;j<2;j++)oak('#835435',s*.534,1.974,-.093-.253*j,.094,.082,.294)
 }
 // Drifts survive where the newel shelters the corners of each tread.
 for(let s of [-1,1]){
  snowCap(haven,.632*s,.353,.249+.07*s,.113,.037,.226,3.62*s,.139);
  snowCap(haven,.536*s,.346,.362+.054*s,.086,.017,.089,6.1*s,.118);
  snowCap(haven,.55*s,.491,.052,.103,.027,.092,2.9*s,.128);
 }
 for(let i=0;i<4;i++)oak('#67422c',0,2.085,-.174*i-.076,1.567,.061,.17);
}
weather(town);
const beacons=joinWatches();
// Share the three fir crowns per visibility set. Keep the edge trees on
// their own switch so the crossing still hides the outer shoal.
function batchGrove(edge){
 const groups=new Map();
 port.updateWorldMatrix(true,true);
 const inv=port.matrixWorld.clone().invert();
 for(let node of port.children){
  if(!!node.userData.edge!==edge)continue;
  node.traverse(o=>{
   if(o.material!==woodland&&!(o.isMesh&&o.material===mat('#412a23')))return;
   const key=o.material===woodland?o.geometry:o.material;
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(o)
  })
 }
 for(let parts of groups.values()){
  const batch=new T.InstancedMesh(parts[0].geometry,parts[0].material,parts.length);
  parts.forEach((o,i)=>{
   batch.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
   o.removeFromParent()
  });
  batch.userData.edge=edge;batch.userData.firs=true;
  port.add(batch)
 }
}
batchGrove(false);batchGrove(true);

// The snow roofs, belfry and pier keep their local shape for the whole trip.
// Build a moon depth map in that space once and again after context recovery.
const lanternDepth=new T.WebGLRenderTarget(1536,1536,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
lanternDepth.depthTexture=new T.DepthTexture(1536,1536,T.UnsignedIntType);
const dryTown=new T.Scene(),moonLens=new T.OrthographicCamera(-7.7,7.7,7.7,-7.7,1,41);
moonLens.position.set(-10.8,19.45,6.82);moonLens.lookAt(0,3.39,0);moonLens.updateMatrixWorld();
const moonView=new T.Matrix4().multiplyMatrices(moonLens.projectionMatrix,moonLens.matrixWorldInverse);
const townLight=finishWood.clone();
townLight.defines={HARBOR:1};
townLight.uniforms={...festivalUniforms,homeGlow:houseReply,doorTime:bellHardware.uniforms.strike,watersideLights:{value:watersideLights},sillFrames:{value:sillFrames},sillTime:water.uniforms.t,catAtSill,cedar:{value:cedar},moonView:{value:moonView},shadeMap:{value:lanternDepth.depthTexture}};
const caster=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
// Stable buckets along the harbour's local Z axis. Draw shingles
// before the hidden rooms and let early depth testing reject them.
// Reorder indices only. Geometry and the moon shadow map are shared.
function nearFacesFirst(g){
 const ix=g.index.array,xyz=g.attributes.position.array;
 const count=ix.length,band=new Uint8Array(count/3),head=new Uint32Array(48);
 for(let i=0;i<count;i+=3){
  const z=xyz[ix[i]*3+2]+xyz[ix[i+1]*3+2]+xyz[ix[i+2]*3+2];
  const bin=Math.min(47,Math.max(0,Math.floor(15-z*2.23)));
  band[i/3]=bin;head[bin]+=3
 }
 let base=0;
 for(let i=0;i<head.length;i++){let n=head[i];head[i]=base;base+=n}
 const order=new ix.constructor(count);
 for(let i=0;i<count;i+=3){
  const bin=band[i/3],j=head[bin];
  order[j]=ix[i];order[j+1]=ix[i+1];order[j+2]=ix[i+2];head[bin]+=3
 }
 ix.set(order)
}
for(const chunk of town.children){
 if(chunk===beacons){dryTown.add(new T.Mesh(chunk.geometry,caster));continue}
 if(chunk.material!==finishWood)continue;
 nearFacesFirst(chunk.geometry);
 dryTown.add(new T.Mesh(chunk.geometry,caster));chunk.material=townLight
}
function winterShadows(){
 const saved=R.getRenderTarget();R.setRenderTarget(lanternDepth);R.clear();
 R.render(dryTown,moonLens);R.setRenderTarget(saved)
}
winterShadows();
// Batch all the glowing halos and chimney plumes as independent particles.
function motes(parent,items,col,alpha,additive=true){
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(items.flatMap(v=>v.slice(0,3)),3));
 g.setAttribute('s',new T.Float32BufferAttribute(items.map(v=>v[3]),1));
 let m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending,
 uniforms:{tex:{value:map},col:{value:new T.Color(col)},alpha:{value:alpha},pixels:{value:1}},
 vertexShader:`uniform float pixels;attribute float s;void main(){vec4 p=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*p;gl_PointSize=max(1.,s*pixels*projectionMatrix[1][1]*length(modelMatrix[0].xyz)/(-p.z));}`,
 fragmentShader:`uniform sampler2D tex;uniform vec3 col;uniform float alpha;
 void main(){gl_FragColor=vec4(col,alpha*texture2D(tex,gl_PointCoord).a);}`});
 let a=new T.Points(g,m);a.frustumCulled=false;parent.add(a);return a
}
let lanterns=motes(port,Array.from({length:lightSeeds.length/4},(_,i)=>lightSeeds.slice(4*i,4*i+4)),0xffbb60,.74);
// Two narrow curls leave each pair of chimney pots. A puff carries its
// birth time through a rising column. Neighbours share a slow crosswind.
const plumes=(()=>{
 const g=new T.BufferGeometry(),roots=[],birth=[];
 for(const [x,y,z] of chimneys){
  for(let i=0;i<36;i++){
   const lane=i%2?1:-1;
   roots.push(x+.051*lane,y+.042,z);
   birth.push((i+.5)/36,lane,x)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(roots,3));
 g.setAttribute('birth',new T.Float32BufferAttribute(birth,3));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{pixels:{value:1},hour:water.uniforms.t,alpha:{value:.184}},
  vertexShader:`
   uniform float pixels,hour,alpha;
   attribute vec3 birth;
   varying vec4 ash;
   void main(){
    float lane=birth.y,seed=birth.z;
    float age=fract(hour*(.239+.025*sin(seed))+birth.x+.36*seed);
    float u=age*(.74+.26*age);
    float w=sin(hour*1.35-6.8*age+2.1*seed);
    float curl=sin(hour*1.73-13.1*age+3.1*seed+.76*w);
    float waft=sin(hour*.52+seed*1.92);
    vec3 p=position;
    p.x+=u*(.536*u+.225*waft+.161*w)+(.032+.075*u)*curl*u+.063*lane*u*sin(8.*u+seed);
    p.y+=(1.26+.18*cos(seed*15.))*u+.035*w*u;
    p.z+=u*(.11+.108*curl+.17*lane*w);
    float extent=(.126+.479*u+.138*curl*u+.34*u*u)*(.937+.092*sin(22.*birth.x));
    vec4 view=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*view;
    gl_PointSize=max(1.,extent*pixels*projectionMatrix[1][1]*length(modelMatrix[0].xyz)/(-view.z));
    float a=smoothstep(.0,.087,age)*(1.-smoothstep(.33,1.,age));
    ash=vec4(mix(vec3(.69,.539,.409),vec3(.401,.506,.671),smoothstep(.0,.37,u)),
      alpha*(.72+.26*w+.12*curl)*a);
   }`,
  fragmentShader:`
   varying vec4 ash;
   void main(){
    vec2 q=gl_PointCoord*2.-1.;
    float d=dot(q,q);
    float fall=max(.0,1.-d);
    gl_FragColor=vec4(ash.rgb,ash.a*fall*fall*fall);
   }`});
 const points=new T.Points(g,m);points.frustumCulled=false;port.add(points);return points
})();
// Each pocket sits in a gap between actual roofs. The depth buffer
// holds back the light at the eaves and the dark faces of the foreground.
const snowAir=(()=>{
 const v=[],uv=[],ink=[],index=[];
 for(const [x,y,z,w,h,c] of [
  [.22,3.47,-1.79,4.61,2.32,.214],
  [1.04,4.38,-1.45,3.11,1.48,.08],
  [-1.77,2.95,-.865,2.97,1.65,.161],
  [2.22,3.16,-.61,2.63,1.78,.169],
  [-.07,2.867,-.347,3.12,1.285,.089]
 ]){
  const base=v.length/3;
  for(const j of [-1,1])for(const i of [-1,1]){
   v.push(x+w*i,y+j*h,z);uv.push(i,j);ink.push(c)
  }
  index.push(base,base+1,base+2,base+2,base+1,base+3)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('opacity',new T.Float32BufferAttribute(ink,1));
 g.setIndex(index);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{hour:water.uniforms.t,amount:{value:1},hazeField:water.uniforms.lattice,answer:houseReply},
  vertexShader:`attribute float opacity;varying vec3 fall,P;
   void main(){fall=vec3(uv,opacity);P=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader:`varying vec3 fall,P;uniform float hour,amount,answer;
   uniform sampler2D hazeField;
   float noiseAt(vec2 p){
    vec2 u=fract(p);u=u*u*(3.-2.*u);
    return texture2D(hazeField,(floor(p)+u+.5)*vec2(1./512.,1./1024.)).r;
   }
   void main(){
    vec2 d=fall.xy;
    float f=1.-smoothstep(.09,1.,dot(d,d));
    vec2 pt=(P.xy+vec2(.89,-1.25)*P.z)*vec2(1.14,2.22);
    vec2 wind=vec2(.122,.026)*hour;
    float drift=noiseAt(pt-wind);
    float grain=noiseAt(pt*2.7-wind*2.2+drift);
    float smoke=noiseAt(pt*5.-wind*3.6+grain);
    float blanket=.42+.71*drift+.258*grain+.15*smoke;
    float dawn=exp(-1.2*abs(P.y-3.19))*(.49+.32*drift+.19*answer);
    vec3 air=mix(vec3(.086,.151,.244),vec3(.231,.167,.139),dawn);
    vec2 window=P.xy-vec2(1.06,3.147);
    vec2 loft=P.xy-vec2(-.65,2.69);
    float glass=max(exp(-4.2*dot(window,window)),exp(-5.1*dot(loft,loft)));
    gl_FragColor=vec4(air,amount*f*fall.z*blanket*(1.-.68*glass));
   }`});
 const band=mesh(port,g,m,0,0,0);
 band.renderOrder=-2;return band
})();
let flakes=motes(port,Array.from({length:680},()=>{
 let a=2*pi*rnd(),d=5.59*Math.sqrt(rnd());return [d*cos(a),rnd()*8,d*sin(a),.033+rnd()**4*.135]
}),0xfff2cb,1);
const flock=flakes.geometry.attributes.position.array.slice();
// Precompute each flake's chord and phase. The same simulation clock drives all of them.
const snowfall=new Float64Array(flock.length);
for(let i=0;i<flock.length;i+=3){
 const x=flock[i],z=flock[i+2];
 snowfall[i]=Math.sqrt(35-x*x-z*z);snowfall[i+1]=Math.sin(i);snowfall[i+2]=Math.cos(i)
}
// Keep the seeded sampling order of the fish, fur and snowfall.
for(let j=0;j<369;j++)rnd();
const festival=bellFireworks(port);
let signalInFlight=false;
function tickTown(t,lit,ring){
 // A light runs along the existing halos from the clock to the watch.
 // Update only the festoon sizes, including one last reset on departure.
 const replying=ring>0&&ring<1.31;
 if(replying||signalInFlight){
  const scales=lanterns.geometry.attributes.s;
  for(let i=0;i<signalLine.length;i++){
   let delay=.11+.742*(1-signalLine[i]);
   scales.setX(signalStart+i,.38+(replying?.895*exp(-224*(ring-delay)**2):0))
  }
  scales.clearUpdateRanges();scales.addUpdateRange(signalStart,signalLine.length);
  scales.needsUpdate=true
 }
 signalInFlight=replying;
 
 festival.tick(ring);
 for(let a of port.children)if(a.userData.edge)a.visible=shoal.visible;
 let flg=pennant.geometry.attributes.position;
 for(let j=0;j<flg.count;j++){
  let u=(j%17)/16,sy=Math.floor(j/17)/3;
  flg.setXYZ(j,(u-.5)*.75,(.5-sy)*.196*(1-.69*u)-.061*u+.051*sin(t*4.41-u*7.)*u,.115*u*sin(u*7.9-4*t))
 }
 flg.needsUpdate=true;pennant.geometry.computeVertexNormals();
 shell.material.uniforms.t.value=t;
 inner.material.uniforms.t.value=t;inner.material.uniforms.light.value=lit;
 dark.forEach((tag,j)=>mat(tag).color.set(tag.slice(1)).lerp(litMat.color,.13*lit+.87*smooth(.13*j,.13*j+.34,ring)));
 sweeping.rotation.y=.14+.94*sin(t*.62-1.26);beamMaterial.uniforms.hour.value=t;
 watchLight.uniforms.sweep.value=sweeping.rotation.y;watchLight.uniforms.reply.value=ring;
 beamMaterial.uniforms.strength.value=1.245+lit*.47;
 let wobble=ring>0?sin(ring*8)*exp(-ring*.87):0;
 chime.rotation.z=.048*sin(t*2.35)+.64*wobble;
 tongue.rotation.z=.11*sin(2.35*t-.85)-wobble*.707;
 bowl.material.uniforms.swing.value=abs(wobble);
 streamers.material.uniforms.swing.value=-wobble;
 bellHardware.uniforms.strike.value=ring;
 streamers.userData.wind(t,ring);
 bowl.material.uniforms.strike.value=ring;
 dusting.visible=ring>.117&&ring<1.55;
 dusting.material.uniforms.age.value=ring;
 dusting.material.uniforms.pixels.value=full.height*.5;
 answer.material.opacity=.049+.017*sin(3*t)+lit*.087+.214*exp(-23*(ring-.434)**2);
 houseReply.value=lit;listenForBell(t,ring);catAtSill.value=neighbour.cat.userData.awake;
 for(let a of [lanterns,plumes,flakes])a.material.uniforms.pixels.value=full.height*.5;
 let fl=flakes.geometry.attributes.position; const st=Math.sin(t),ct=Math.cos(t);
 for(let j=0;j<fl.count;j++){
 let i=j*3,x=flock[i],z=flock[i+2],d=snowfall[i];
 let u=(flock[i+1]+t*(.084+.024*snowfall[i+1]))%1;
 fl.setXYZ(j,x+.07*(st*snowfall[i+2]+ct*snowfall[i+1]),shell.position.y+d*(1-2*u),z)
 }
 fl.needsUpdate=true
}

// The colour pass sees the town from a limited corridor. Keep the untouched
// buffers for moon shadows, the title, unusual cameras and the final pull-away.
function prepareHarbourView(){
 if(!pocketGPU)return null;
 const house=town.children.find(m=>m.material===townLight);
 if(!house)return null;
 const whole=house.geometry,index=whole.index.array;
 if(index.length!==sightLines.n*3)return null;
 // Reject an out-of-date visibility table after a change to the generator.
 let sig=2166136261;
 for(const arr of [index,whole.attributes.position.array]){
  for(const x of new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength))sig=Math.imul(sig^x,16777619)>>>0
 }
 if(sig!==sightLines.sig)return null;
 const bits=atob(sightLines.base),kept=new index.constructor(sightLines.num*3);
 let k=0;
 for(let i=0;i<sightLines.n;i++)if(bits.charCodeAt(i>>3)&(1<<(i&7))){
  kept[k++]=index[i*3];kept[k++]=index[i*3+1];kept[k++]=index[i*3+2]
 }
 if(k!==kept.length)return null;
 const visible=new T.BufferGeometry(),eye=new T.Vector3();
 for(let [key,attr] of Object.entries(whole.attributes))visible.setAttribute(key,attr);
 visible.setIndex(new T.BufferAttribute(kept,1));
 if(!whole.boundingSphere)whole.computeBoundingSphere();
 visible.boundingSphere=whole.boundingSphere;
 function select(){
  const {x,y,z}=house.worldToLocal(eye.copy(cam.position));
  const close=z>=7.48&&z<10.5&&y>1.3&&y<2.17;
  const far=z>=10.5&&z<36&&y>1.3&&y<3.43;
  house.geometry=phase!=='start'&&stage!=='enter'&&stage!=='leave'&&abs(x)<z*.127&&(close||far)?visible:whole
 }
 return {select,whole,visible,house}
}
const harbourView=prepareHarbourView();

