// Three answering lights for the harbour bell. The same local clock
// drives ascent, drag, fallout, cooling and the light on the roofs.
const festivalLight=Array.from({length:3},()=>new T.Vector4());
const waterLight=Array.from({length:3},()=>new T.Vector4());
const festivalHue=[
 new T.Vector3(1,.474,.102), new T.Vector3(.205,.753,1), new T.Vector3(1,.281,.164)
];
const festivalUniforms={
 festivalLight:{value:festivalLight},festivalHue:{value:festivalHue}
};
Object.assign(water.uniforms,{waterLight:{value:waterLight},festivalHue:festivalUniforms.festivalHue});
function bellFireworks(parent){
 const family=group(parent),height={value:1},age={value:0};
 const uniforms={...festivalUniforms,age,screenHeight:height};
 const data=[],dyes=[],motion=[],style=[];
 const breaks=[.56,1.125,1.713];
 let seed=19261226;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function star(i,start,life,drag,speed,x,y,z,color,width,tail,power,kind=0){
  data.push(i,start,life,drag);
  motion.push(speed*x,speed*y,speed*z,kind);
  style.push(width,tail,power,rand());
  dyes.push(...color)
 }
 const gold=[1,.423,.089],pale=[1,.788,.422],silver=[.708,.888,1],ice=[.111,.681,1],blush=[1,.192,.133];
 for(let i=0;i<3;i++){
  // Comet and the sparks it sheds before opening.
  star(i,breaks[i]-.508,.508,1,0,0,0,0,pale,1.58,.217,1.58,1);
  for(let j=0;j<48;j++){
   const lag=.047+.424*rand();
   star(i,breaks[i]-.508+lag,.119+.213*rand(),3,1,(rand()-.5)*1.19,-rand()*2,(rand()-.5)*1.2,gold,.59,.065,.45+.47*rand(),2)
  }
  // Fibonacci directions cover the full sphere. One broken outer
  // ring and a warmer inner core give each shell its own shape.
  const count=[110,117,142][i];
  for(let j=0;j<count;j++){
   const arm=i===2&&j%17===1,core=!arm&&j%5===0;
   const q=(j+.21+.57*rand())/count,theta=2.39996323*j+.172*rand()+i*17;
   let y=2*q-1,r=Math.sqrt(1-y*y),x=r*cos(theta),z=r*sin(theta);
   if(arm){
    const theta=Math.PI*.5*(Math.floor(j/17)%4)+.029*(rand()-.5);
    x=cos(theta);y=sin(theta);z=.031*rand()
   }
   const strength=arm?1.225:core?.36+.24*rand():.788+.274*rand();
   const speed=[3.54,3.85,3.91][i]*strength;
   let tint=i===0?rand()<.76?gold:pale:i===1?rand()<.57?ice:silver:rand()<.62?blush:gold;
   const life=(core?.55:.84+.36*rand())*[1.74,1.37,1.41][i]*(arm?1.11:1);
   const tail=arm?.396:core?.148:[.563,.264,.342][i]*(.77+.41*rand());
   const intensity=(.74+.58*rand())*(arm?1.61:core?.62:1);
   star(i,breaks[i]+rand()*.031,life,1.26+rand()*.53,speed,x,y,z,core||arm?pale:tint,(arm?1.48:.76+.43*rand()),tail,intensity);
   // Fine grain separates from a few burning tips, cooling sooner.
   if(!core&&j%3===0){
    for(let l=0;l<3;l++){
     const u=rand(),p=.34+.53*rand();
     star(i,breaks[i]+u*.074,life*(.55+.42*rand()),1.57+.53*rand(),speed*(.77+.21*u),x+.081*(rand()-.5),y+.082*(rand()-.5),z,gold,.42,.044,p,3)
    }
   }
  }
 }
 const g=new T.InstancedBufferGeometry(),vertices=[],indices=[];
 const steps=7;
 for(let j=0;j<=steps;j++){
  let k=j*2;
  vertices.push(-1,j/steps,0,1,j/steps,0);
  if(j)indices.push(k-2,k-1,k,k,k-1,k+1)
 }
 const k=vertices.length/3;
 vertices.push(-1,-1,1,1,-1,1,-1,1,1,1,1,1);
 indices.push(k,k+1,k+2,k+2,k+1,k+3);
 g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 // Only submit the comets and sparks that have actually launched.
 // Sort once, sharing the same order across all four vertex streams.
 const byTime=Array.from({length:data.length/4},(_,k)=>k).sort((a,b)=>data[4*a+1]-data[4*b+1]);
 const ignition=byTime.map(k=>data[4*k+1]);
 for(let [name,arr,n] of [['startLife',data,4],['flight',motion,4],['paint',dyes,3],['burn',style,4]]){
  g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(byTime.flatMap(k=>arr.slice(k*n,k*n+n))),n))
 }
 g.instanceCount=data.length/4;
 const m=new T.ShaderMaterial({uniforms,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`uniform vec4 festivalLight[3];uniform float age,screenHeight;
  attribute vec4 startLife,flight,burn;
  attribute vec3 paint;
  varying vec3 hue;
  varying vec3 tex;
  varying float spark;
  vec3 comet(float a,float side){
   float t=clamp(a/.508,0.,1.);
   return vec3(side*.56*(1.-t)+.017*sin(13.*t)*sin(t*3.14159),-3.56*(1.-t)*(1.-.626*t),.273*(1.-t));
  }
  vec3 offset(float t,float lag,float side){
   if(flight.w==1.)return comet(t,side);
   float drag=startLife.w;
   float ageing=(1.-exp(-drag*t))/drag;
   vec3 d=flight.xyz*ageing;
   d.y-=3.68*(t-ageing)/drag;
   d.x-=.207*(t-ageing)+.083*t*t;
   d.x+=.021*ageing*sin(16.*t+burn.w*19.);
   if(flight.w==2.)d+=comet(lag,side);
   return d;
  }
  void main(){
   float t=age-startLife.y,life=startLife.z;
   if(t<0.||t>life){tex=vec3(0.);hue=vec3(0.);spark=0.;gl_Position=vec4(2.,2.,2.,1.);return;}
   float q=t/life;
   int s=int(startLife.x);
   vec3 origin=festivalLight[s].xyz;
   float lag=startLife.y-(s==0?.56:s==1?1.125:1.713)+.508;
   float side=s==0?1.:-1.;
   float back=position.z>.5?0.:position.y;
   float u=t-back*min(t,burn.y);
   vec3 head=origin+offset(u,lag,side);
   vec4 p=modelViewMatrix*vec4(head,1.);
   float px=max(.706,screenHeight/872.);
   float width=burn.x*px;
   vec2 disp;
   if(position.z>.5){
    disp=position.xy*(3.97*width+.83);
   }else{
    vec3 d=(modelViewMatrix*vec4(offset(u+.005,lag,side)-(head-origin),0.)).xyz;
    vec2 tangent=d.xy-d.z*p.xy/p.z;
    vec2 ortho=vec2(-tangent.y,tangent.x)/max(length(tangent),.00001);
    disp=ortho*position.x*(.62+.77*width*(1.-back*.71));
   }
   p.xy+=disp*(-2.*p.z/(screenHeight*projectionMatrix[1][1]));
   gl_Position=projectionMatrix*p;
   float fleck=.5+.5*sin(24.*u+208.*burn.w+6.*sin(17.*u+burn.w));
   float glow=mix(1.,.34+1.04*fleck,smoothstep(.32,.81,q));
   float strength=burn.z*glow*(1.-smoothstep(.418,1.,q));
   if(flight.w==1.)strength=burn.z*(1.-smoothstep(.934,1.,q));
   if(flight.w==3.)strength*=smoothstep(.218,.42,q)*(.23+fleck*fleck*1.63);
   // White at ignition, then the colour of each star. End the gold
   // willow in a soft copper ember.
   vec3 shade=mix(paint,vec3(1.,.823,.586),.596*(1.-smoothstep(.021,.262,q))+.192*position.z);
   if(s!=1)shade.gb*=1.-.51*smoothstep(.49,.93,q);
   hue=shade*strength;tex=position;spark=burn.w;
  }`,
 fragmentShader:`varying vec3 hue,tex;varying float spark;
  void main(){
   float a;
   if(tex.z>.5){
    float rr=dot(tex.xy,tex.xy);
    a=1.93*exp(-rr*47.)+.298*exp(-rr*6.91);
   }else{
    float trail=tex.y;
    float speck=.5+.5*cos(83.*trail+493.*spark);
    a=exp(-3.49*tex.x*tex.x)*pow(max(.0,1.-trail),1.773)*(.54+.36*speck);
   }
   gl_FragColor=vec4(hue*a,1.);
  }`});
 m.forceSinglePass=true;
 const paths=mesh(family,g,m,0,0,0);
 paths.frustumCulled=false;paths.renderOrder=7;

 // The soft central flash is very short. A sheared veil of lit smoke
 // is left behind for about one second. The lanterns remain visible.
 const veil=new T.PlaneGeometry(1,1),gas=new T.InstancedBufferGeometry();
 gas.setIndex(veil.index);gas.setAttribute('position',veil.attributes.position);
 gas.setAttribute('choice',new T.InstancedBufferAttribute(new Float32Array([0,1,2]),1));gas.instanceCount=3;
 const air=new T.ShaderMaterial({uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`uniform vec4 festivalLight[3];uniform vec3 festivalHue[3];uniform float age;
   attribute float choice;varying float t;varying vec2 st;varying vec3 hue;
   void main(){
    int s=int(choice);t=age-(s==0?.56:s==1?1.125:1.713);
    st=position.xy*2.;hue=festivalHue[s];
    vec4 p=modelViewMatrix*vec4(festivalLight[s].xyz,1.);
    p.xy+=st*length(modelMatrix[0].xyz)*2.86;
    gl_Position=t<0.||t>1.32?vec4(2.,2.,2.,1.):projectionMatrix*p;
   }`,
  fragmentShader:textureNoise+`varying float t;varying vec2 st;varying vec3 hue;
   void main(){
    float r=length(st),f=exp(-16.6*t);
    vec2 drift=st+vec2(.107*t,-.136*t);
    vec2 q=drift*(6.8/(1.+.68*t));
    float dust=grain2(q+grain2(q*1.78+vec2(t*.54,0.)));
    dust=mix(dust,grain2(q*3.6+dust*1.9),.32);
    float spread=.159+.44*(1.-exp(-3.52*t));
    float cloud=smoothstep(.334,.741,dust)*exp(-dot(drift,drift)*3.34/(spread*spread));
    vec3 c=hue*(exp(-r*6.)*.63+1.24*exp(-r*18.))*f;
    c+=vec3(2.,1.68,1.43)*exp(-88.*r)*f;
    c+=mix(hue,vec3(.215,.278,.363),smoothstep(.05,.84,t))*cloud*(.187+.246*f)*(1.-smoothstep(.22,1.32,t));
    gl_FragColor=vec4(c,1.);
   }`});
 const cloud=mesh(family,gas,air,0,0,0);
 cloud.frustumCulled=false;cloud.renderOrder=6;
 const mark=new T.Vector3(),base=new T.Vector3();
 const wide=[[-4.99,6.47,-2.49],[4.04,6.39,-2.48],[-.582,6.18,-2.15]];
 const tall=[[-2.10,7.53,-2.45],[2.57,7.26,-2.47],[-.36,6.26,-2.15]];
 function tick(clock){
  const live=clock>0&&clock<3.51;
  if(!live&&!family.visible)return;
  family.visible=live;age.value=live?clock:0;
  let lo=0,hi=ignition.length;
  while(lo<hi){
   const mid=(lo+hi)>>1;
   if(ignition[mid]<=clock)lo=mid+1;else hi=mid
  }
  g.instanceCount=lo;
  paths.visible=lo>0;cloud.visible=clock>=breaks[0]&&clock<breaks[2]+1.32;
  height.value=full.height;
  const horizontal=smooth(.56,1.57,W/H),lift=1.-smooth(.53,1.12,W/H);
  if(live){cam.updateMatrixWorld();parent.updateWorldMatrix(true,false)}
  for(let i=0;i<3;i++){
   const u=clock-breaks[i];
   const flash=!live||u<0?0:.84*exp(-13.9*u)+.16*exp(-2.7*u)*(1.-smooth(.68,1.39,u));
   const [x,y,z]=wide[i],a=tall[i];
   const center=festivalLight[i];
   center.set(mix(a[0],x,horizontal),mix(a[1],y,horizontal)+lift*(i===0?2.06:i===1?1.67:.78),mix(a[2],z,horizontal),flash);
   const path=waterLight[i];path.w=0;
   if(!live||u<0)continue;
   mark.set(center.x,center.y,center.z).applyMatrix4(parent.matrixWorld);
   base.copy(mark);base.y=0;base.project(cam);
   mark.project(cam);
   path.set(.5*base.x*cam.aspect,.5+.5*base.y,.5*(mark.y-base.y),.73*flash+.27*exp(-1.94*u)*(1.-smooth(.51,1.53,u)))
  }
 }
 return {tick,paths,cloud,family,breaks,age}
}

