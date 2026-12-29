'use strict';
// Engine, reusable parts and the original voyage's paper boat, house and six outer stars.
const T=THREE,$=id=>document.getElementById(id),pi=Math.PI,{sin,cos,abs,exp}=Math;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,f)=>a+(b-a)*f;
function smooth(a,b,t){let f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
let seed=1226;function rnd(){return (seed=seed*16807%2147483647)/2147483647}
let W,H,time=0,phase='start',walk=0,goal=0,x=0,vel=0,score=0,target=0,paused=false,en=false,loud=true,msg=-1,until=0,keys={},drag=null,ac;
const tr=(a,b)=>en?b:a;
$('fallback').innerText='请用支持 WebGL 的浏览器打开 · WebGL required';
// Keep the desktop renderer on laptops with a touchscreen. Include landscape phones.
const pocketGPU=!!(navigator.maxTouchPoints&&devicePixelRatio>1.25&&Math.min(innerHeight,innerWidth)<=560);
const R=new T.WebGLRenderer({alpha:false,antialias:false,powerPreference:'high-performance'});document.body.insertBefore(R.domElement,$('veil'));$('fallback').remove();
const S=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.1,150);S.fog=new T.FogExp2(0x324876,.012);
const group=(p=S)=>{let a=new T.Group;p.add(a);return a},pos=(m,x,y,z)=>{m.position.set(x,y,z);return m};
function mesh(p,g,m,x,y,z){let a=new T.Mesh(g,m);p.add(a);return pos(a,x,y,z)}
let mats={};function mat(k){return mats[k]??=(k[0]=='!'?new T.MeshBasicMaterial({color:k.slice(1)}):new T.MeshStandardMaterial({color:k,flatShading:true}))}
const cube=new T.BoxGeometry,ball=new T.IcosahedronGeometry(1,1),cone=new T.ConeGeometry(1,1,8),box=(p,k,x,y,z,a,b,d,g=cube)=>{let m=mesh(p,g,mat(k),x,y,z);m.scale.set(a,b,d);return m},orb=(...a)=>box(...a,ball);
S.add(new T.HemisphereLight(0xb7cdff,0xa697be,1.28));S.add(pos(new T.DirectionalLight(0xffddb5,2.5),-4,8,-4));S.add(fillLight());
function fillLight(){return pos(new T.DirectionalLight(0x97dfff,.72),5,4,2)}
let cv=document.createElement('canvas');cv.width=cv.height=128;let ct=cv.getContext('2d'),gr=ct.createRadialGradient(64,64,0,64,64,64);[1,.48,.14,.045,0].forEach((a,i)=>gr.addColorStop([0,.08,.27,.52,1][i],'rgba(255,255,255,'+a+')'));ct.fillStyle=gr;ct.fillRect(0,0,128,128);
const map=new T.CanvasTexture(cv);
function shine(p,x,y,z,k,size){let m=new T.Sprite(new T.SpriteMaterial({map,color:k,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));p.add(m);m.scale.setScalar(size);return pos(m,x,y,z)}
const metal='#614257',trim='#35283f',snow='#bde4ff',brass='#ffa64a',cream='!#ffdda2',white='!#fff7db';
function cyl(p,k,x,y,z,r,h,b=r,N=16){return box(p,k,x,y,z,1,1,1,new T.CylinderGeometry(r,b,h,N))}
function hoop(p,k,x,y,z,r,w,flat=true){let a=mesh(p,new T.TorusGeometry(r,w,6,52),mat(k),x,y,z);if(flat)a.rotation.x=pi/2;return a}
function thread(p,k,arr,r=.014,seg=20){
 let path=new T.CatmullRomCurve3(arr.map(v=>new T.Vector3(...v)));
 return mesh(p,new T.TubeGeometry(path,seg,r,5,false),mat(k),0,0,0)
}
const boat=group(),cat=group(boat),red='#d23234',ivory='#fff3d7',gold='!#ffcd65';
function face(p,k,...arr){let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals();let m=mat(k);m.side=T.DoubleSide;return mesh(p,g,m,0,0,0)}
for(let s of [-1,1]){
let l=[s*.661,.06,.76],r=[s*.46,.06,-.7],v=[s*1.18,.735,.07];
face(boat,ivory,...l,...r,...v);face(boat,'#ffc878',...l,0,.93,1.63,...v);face(boat,'#fff6db',...v,...r,0,1.05,-1.86);
face(boat,'#e9ad59',0,.93,1.63,...l,0,.177,.592);
face(boat,ivory,...l,0,.177,.592,0,.15,0);face(boat,ivory,...r,0,.15,0,0,1.05,-1.86);
face(boat,'#ffd99e',...r,...l,0,.15,0);
}
pos(cat,0,.43,0);orb(cat,ivory,0,.38,0,.35,.44,.32);orb(cat,ivory,0,.96,0,.47,.405,.4);
for(let s of [-1,1]){box(cat,ivory,.29*s,1.29,0,.16,.4,.16,cone).rotation.z=-s*.35;orb(cat,'#edaa55',.31*s,1.27,.1,.105,.13,.07)}
orb(cat,'#ee9c4d',.08,1.17,.225,.23,.16,.15);orb(cat,red,0,.65,0,.43,.145,.41);
let ribbon=new T.PlaneGeometry(1,1,30,3);
let scarf=mesh(cat,ribbon,mat(red),0,0,0);scarf.frustumCulled=false;scarf.material.side=T.DoubleSide;
let seam=thread(cat,'#ffb245',[[.04,.57,.4],[.29,.57,.29],[.4,.57,0]],.012);
for(let s of [-1,1]){
 orb(cat,'#31233a',s*.225,.99,-.354,.038,.057,.02);
 orb(cat,'#ec9553',s*.28,1.255,-.014,.143,.172,.095);
}
orb(cat,'#42273a',-.28,1.145,.244,.126,.151,.062);
let tailTip=group(cat);orb(tailTip,'#fff1cf',.747,.465,.404,.069,.08,.067);
let tail=new T.CatmullRomCurve3([[.17,.24,.15],[.48,.35,.32],[.65,.66,.36],[.75,.45,.4]].map(a=>new T.Vector3(...a)));mesh(tailTip,new T.TubeGeometry(tail,15,.067,7,false),mat('#ffa744'),0,0,0);
function lantern(p,x,y,z){let a=pos(group(p),x,y,z);cyl(a,'!#ffda83',0,0,0,.089,.228,.089,12);hoop(a,'#7a4328',0,.083,0,.098,.009);hoop(a,'#7a4328',0,-.11,0,.095,.012);for(let s of [-1,1]){box(a,'#80351b',0,.16*s,0,.25,.05,.25);for(let j of [-1,1])box(a,trim,.102*j,0,s*.102,.018,.29,.018)}
cyl(a,trim,0,.23,0,.04,.1,.19,4);hoop(a,brass,0,.32,0,.046,.012,false);shine(a,0,0,.12,0xffa326,1.85);return a}
boat.add(new T.PointLight(0xff932e,.41,3.6));boat.children.at(-1).position.set(.63,1.17,.28);
const coast=[];
// Batch static scenery by material, retaining independent scrolling islands.
function bake(p){p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert(),groups=new Map,remove=[];p.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));let v=groups.get(o.material)||[];v.push(...g.attributes.position.array);groups.set(o.material,v);remove.push(o)});remove.forEach(o=>o.removeFromParent());groups.forEach((v,m)=>{let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();mesh(p,g,m,0,0,0)})}
const beacon=group(),star=group(beacon);let shape=new T.Shape();
for(let i=0;i<8;i++){let a=i*pi/4,r=i%2?.208:.72;shape[i?'lineTo':'moveTo'](sin(a)*r*.82,cos(a)*r)}shape.closePath();
mesh(star,new T.ExtrudeGeometry(shape,{depth:.12,bevelThickness:.05,bevelSize:.046,bevelSegments:2}),mat('!#ffed93'),0,0,0);
shine(star,0,0,.21,0xffac23,5.6);shine(star,0,0,.22,0xffffae,2);
let rings=[0,1,2].map(i=>{let m=mesh(beacon,new T.TorusGeometry(1,.014,4,58),new T.MeshBasicMaterial({color:0xffdf90,transparent:true}),0,.12,0);m.rotation.x=pi/2;return m});
const dust=new T.BufferGeometry,pts=new Float32Array(850*3);for(let i=0;i<pts.length;i+=3){pts[i]=rnd()*40-20;pts[i+1]=rnd()*16;pts[i+2]=rnd()*45-38}
dust.setAttribute('position',new T.BufferAttribute(pts,3));S.add(new T.Points(dust,new T.PointsMaterial({size:.041,color:0xc7fcff,map,transparent:true,depthWrite:false,blending:T.AdditiveBlending})));
let sparks;
let hit=-20,origin=0;
const words=[['海忘了岸的名字。','The sea forgot the name of the shore.'],['风还记得，那扇窗朝南。','The wind remembered a south-facing window.'],['屋檐下，风铃少了一片。','One bell was missing from the eaves.'],['我把它系在了船头。','I had tied it to the bow.'],['每响一声，岸就近一点。','With each chime, the shore drew closer.'],['有人在等这串铃声。','Someone was listening for that bell.'],['看，灯亮了。','Look. The light is on.'],['没捞到的星星，会再漂回来。','Missed stars drift back. Try again.']];
function bell(f){if(!ac||!loud)return;for(let k of [1,2.03,3.97]){let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=f*k;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.10/k,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+2/k);o.connect(g).connect(ac.destination);o.start();o.stop(t+2.1)}}
// A looping noise source through two low-pass filters. Wake, wind and bell are effects only.
let ambient,seaFilter;
function audio(){try{
 ac??=new (window.AudioContext||window.webkitAudioContext)();
 ac.resume();
 if(ambient)return;
 let src=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*8,ac.sampleRate),arr=buf.getChannelData(0);
 for(let i=0;i<arr.length;i++)arr[i]=2*rnd()-1;
 src.buffer=buf;src.loop=true;
 seaFilter=ac.createBiquadFilter();seaFilter.type='lowpass';seaFilter.frequency.value=430;seaFilter.Q.value=.48;
 let bass=ac.createBiquadFilter();bass.type='highpass';bass.frequency.value=130;
 ambient=ac.createGain();ambient.gain.value=.07;
 src.connect(bass).connect(seaFilter).connect(ambient).connect(ac.destination);src.start(ac.currentTime);skySound.prime()
 }catch{}}
