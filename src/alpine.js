// A broken ridgeline with real depth. The folds lean down toward the channel.
// The same two summits stay on the horizon as the boat returns.
function alpinePass(){
 const ridges=group(),seeds=[59,31,17];
 // Profile points in the opening lens, with the channel kept open for the glass.
 const outlines=[
 [[-1290,145],[-947,242],[-824,208],[-749,265],[-704,299],[-632,266],[-592,224],[-554,210],[-481,166],[-427,184],[-360,161],[-255,217],[-126,47],[0,32],[216,106],[348,151],[417,201],[482,229],[512,197],[574,164],[635,142],[702,178],[772,156],[878,268],[1250,114]],
 [[-1280,87],[-891,141],[-802,228],[-743,273],[-716,276],[-671,246],[-638,203],[-568,239],[-538,214],[-441,146],[-360,188],[-282,149],[0,25],[268,109],[370,155],[476,214],[501,204],[569,166],[642,136],[702,132],[811,229],[939,175],[1260,151]],
 [[-1300,60],[-901,219],[-801,196],[-727,164],[-633,152],[-537,179],[-470,164],[-380,117],[-283,130],[-227,106],[0,44],[280,81],[424,163],[484,147],[541,117],[619,137],[713,178],[789,213],[925,106],[1270,44]]];
 for(let j=0;j<3;j++){
  let pos=[],ix=[],strata=[],cols=621,rows=17-j*5,z0=[-93,-74,-59][j],span=9.75-z0;
  let seed=seeds[j],rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<=cols;i++){
   let u=(i/cols-.5)*2.43,s=u<0?-1:1;
   let line=outlines[j],at=line.findIndex(q=>q[0]>u*1000);
   let [u0,h0]=line[at-1],[u1,h1]=line[at];
   let v0=(u*1000-u0)/(u1-u0),height=mix(h0,h1,v0*(.86+.14*v0*(3.-2.*v0)))*.001;
   let f=u*91+j*72;
   let rough=.0043*sin(f+.73*cos(2.1*f))+.0024*cos(2.7*f)+.0013*sin(f*5.49)+.0059*(rnd()-.5);
   height+=rough*(1.-.19*j)+.004*cos(57*u+3*j);
   let crease=.009*sin(f*.49)+.004*sin(1.18*f)+.0017*cos(4.*f);
   for(let k=0;k<=rows;k++){
    let v=k/rows,dx=.0062*sin(f*.22+4*v)+.0014*rnd();
    let x=u+v*(.023*s*Math.tanh((u*s-.65)*22)+dx)+.023*sin(8*u+j)*v*v;
    let y=height*(1-v**1.22)-.041*v+v*(1-v)*(.047*cos(32*u+v*3)+.011*rnd()+.027*sin(f*.355+1.8*sin(v*5+u*7)));
    let depth=.166*v+crease*(1.-.51*v)+.0026*rnd()+.007*sin(v*12+f*.22);
    pos.push(x*span,span*y,z0+depth*span);
    strata.push(v,(1.-v)*height,.39+.61*rnd());
    if(i&&k){let b=i*(rows+1)+k,l=b-rows-1;ix.push(l-1,l,b,b,b-1,l-1)}
   }
  }
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('ridge',new T.Float32BufferAttribute(strata,3));
  geo.setIndex(ix);geo.computeVertexNormals();
  let m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{band:{value:j},drift:water.uniforms.t},
   vertexShader:`attribute vec3 ridge;varying vec3 N,P,R;
   void main(){N=normal;P=position;R=ridge;gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}`,
   fragmentShader:textureNoise+`
   varying vec3 N,P,R;uniform float band,drift;
   void main(){
    vec3 n=normalize(N);
    if(n.y<0.)n=-n;
    float daylight=max(0.,dot(n,normalize(vec3(-.81,.5,.25))));
    vec2 p=vec2(P.x+.28*P.y*sign(P.x),P.y+.044*P.z);
    float r=grain2(p*vec2(.83,1.7)),seams=grain2(p*vec2(3.22,1.17)+r*1.36);
    float h=R.y+.037*(r-.46)+.023*(seams-.52);
    float fissure=grain2(vec2(p.x*6.2+p.y*1.17,p.y*2.23)+seams);
    // Exposed strata run across the mountain. Vertical erosion channels
    // cut through them. Powder settles on ledges but leaves steep faces bare.
    float bedding=p.y-.19*P.x+.75*r+.17*seams;
    float stepEdge=.5+.5*cos(4.6*bedding+.94*fissure+1.3*seams);
    float cleft=grain2(vec2(1.7*p.x-.45*P.y+.38*r,P.y*.32)+seams*.39);
    float channel=smoothstep(.24,.86,cleft);
    float shelf=.46*stepEdge+.265*fissure+.275*seams;
    float hold=n.y*.83+.52*shelf+.24*seams+.11*r-.23*channel;
    float cap=smoothstep(.072+.018*band,.192,h)*smoothstep(.732,1.142,hold);
    cap+=.21*smoothstep(.68,.93,shelf)*smoothstep(.046,.135,h);
    float rock=.2+.49*daylight+.16*seams;
    vec3 slate=mix(vec3(.011,.023,.045),vec3(.002,.006,.016),band*.42);
    vec3 c=slate*(.28+rock)*(.65+.34*shelf+.33*channel);
    c+=vec3(.007,.015,.033)*rock*R.z*(.4+.6*r);
    c+=vec3(.064,.114,.172)*cap*(.19+.89*daylight)*(.45+.55*R.z)*(.47+.27*seams+.39*fissure);
    // A different inversion height in each pass. Distance is local to each
    // range. Fog curls around the shoulders, never over the foreground glass.
    vec2 q=P.xy/(102.75-17.*band)*100.;
    float t=drift*(.148+.025*band);
    float wind=q.x+t+band*29.;
    float broad=grain2(vec2(.071*wind,.125*q.y));
    float eddy=grain2(vec2(wind*.17-.008*t,q.y*.385+1.6*broad));
    float lace=grain2(vec2(.325*wind+.04*t,.79*q.y+.65*eddy+1.4*broad));
    float silk=grain2(vec2(wind*.68,1.55*q.y+.71*lace));
    float cloud=dot(vec4(broad,eddy,lace,silk)-.5,vec4(.39,.32,.2,.09));
    float fleck=grain2(vec2(1.1*wind,1.9*q.y+3.*lace+1.2*silk));
    cloud+=.12*(fleck-.5);
    float loose=grain2(vec2(wind*2.35,3.73*q.y+1.1*silk+1.95*fleck));
    float altitude=q.y+.77*(fleck-.5)+1.36*(lace-.5)+.31*(loose-.5)+.98*sin(.12*q.x+band*2.)+.73*sin(.216*q.x);
    float ceiling=21.3-band*4.72+.85*cos(.153*q.x+band);
    float y=altitude-ceiling-4.9*cloud;
    float low=1.-smoothstep(-3.2,5.,y);
    float curl=exp(-.115*y*y);
    float plume=exp(-.61*abs(y-2.35+1.91*eddy))*(.31+.49*lace+.25*silk);
    float slip=exp(-.43*abs(y+2.8-.93*sin(.26*q.x+eddy)))*(.31+.69*eddy);
    float mixAir=clamp((.44+.31*cloud)*low+(.29+.47*cloud)*curl+.42*plume+.27*slip+.38*cloud,0.,.93);
    float a=1.-.5*band;
    vec3 indigo=mix(vec3(.0019,.0065,.016),vec3(.0075,.021,.044),a);
    vec3 stone=indigo*(.81+.27*rock)+c*(.18+.06*a);
    stone+=vec3(.007,.014,.023)*daylight*cap;
    stone*=.86+.14*broad;
    vec3 vapor=mix(vec3(.014,.046,.092),vec3(.034,.09,.179),a)*(.87+.47*cloud);
    float trail=grain2(vec2(.58*wind,.87*q.y+.42*silk+1.69*lace));
    float finger=smoothstep(.37,.73,eddy*.42+lace*.32+trail*.26);
    float wreathe=exp(-.188*abs(y+.97-3.1*eddy));
    float spray=(.43*fleck+.24*loose+.33*trail-.5);
    vapor*=1.+.42*spray*wreathe;
    mixAir=clamp(mixAir+(.34*(finger-.38)+.28*spray)*wreathe,0.,.96);
    c=mix(stone,vapor,mixAir);
    c+=vec3(.004,.011,.025)*exp(-.107*abs(y))*finger;
    c+=vec3(.012,.029,.056)*(1.-smoothstep(-.1,8.,q.y))*(.61+.39*eddy);
    gl_FragColor=vec4(c,1.);
   }`});
  mesh(ridges,geo,m,0,0,0);
  if(j===2){
   const firs=[];
   for(let i=1;i<=cols;i++)for(let k=0;k<4;k++){
    let start=(i-1)*(rows+1)*3,alpha=rnd(),end=start+3*(rows+1);
    let x=mix(pos[start],pos[end],alpha),y=mix(pos[start+1],pos[end+1],alpha);
    let z=mix(pos[start+2],pos[end+2],alpha),h=.046+(.286+.17*cos(x*2.44)+.224*sin(5.1*x)+.061*sin(9.*x))*alpha*rnd(),w=h*.411;
    firs.push(x-w,y-.14,z,x+w,y-.14,z,x,y+h,z)
   }
   let wood=new T.BufferGeometry();
   wood.setAttribute('position',new T.Float32BufferAttribute(firs,3));
   mesh(ridges,wood,new T.MeshBasicMaterial({color:0x0f2339,fog:false}),0,0,0)
  }
 }
 return ridges
}
const summits=alpinePass();
