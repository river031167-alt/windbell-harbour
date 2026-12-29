const wickHeat={value:1},wickLean={value:0};
// The boat, a hand-knit scarf and a real seven-point chart on the folded sides.
// A separate tide mark per heel. Use the long waves sampled by the
// float solver, in paper space, after applying both roll and pitch.
const dampHeels={value:new T.Vector2(.089,.089)},wetPoint=new V();
let lastWet=-1;
function takeWater(t,scale,a,b){
 
 const dt=t-lastWet,damp=dampHeels.value;
 for(let i=0;i<2;i++){
  wetPoint.set(i?.661:-.661,.06,.76).multiplyScalar(scale).applyQuaternion(boat.quaternion);
  heelContact[i].copy(wetPoint).add(boat.position);
  if(lastWet===t)continue;
  const contact=clamp(.06+((i?b:a)-boat.position.y-wetPoint.y)/scale,.036,.198);
  const old=damp.getComponent(i);
  damp.setComponent(i,lastWet<0||dt<0?contact:mix(old,contact,1-exp(-dt*(contact>old?12.:.74))))
 }
 lastWet=t
}
// A tile of pressed pulp in sheet space. A small local generator keeps
// the fibre orientation, sparse flecks and darker channels fixed per sheet.
// Mipmaps carry the average thickness down to a one-pixel fold.
const laidPaper=(()=>{
 const size=512,data=new Uint8Array(size*size*4),mask=size-1;
 const fibre=new Float32Array(size*size),veins=new Float32Array(fibre.length);
 let seed=7301;
 const next=()=>{seed=seed*48271%2147483647;return seed/2147483647};
 for(let i=0;i<17800;i++){
  const x=next()*size,y=next()*size,n=4+Math.floor(33*next()**2);
  const angle=(next()-.5)*(i%4?1.41:pi)+.27*sin(x*.024+y*.037);
  const curl=(next()-.5)*1.12,scale=(next()-.49)*(i%6?.89:1.38);
  const dx=sin(angle),dy=cos(angle);
  for(let k=0;k<=n;k++){
   const u=k/n,h=u*(1.-u);
   const X=x+k*dx+curl*dy*n*h,Y=y+k*dy-curl*dx*n*h;
   const l=Math.floor(X),m=Math.floor(Y),fx=X-l,fy=Y-m;
   const amount=h*scale;
   for(let j=0;j<=1;j++)for(let a=0;a<=1;a++){
    const index=((m+j)&mask)*size+((l+a)&mask);
    const w=amount*(a?fx:1.-fx)*(j?fy:1.-fy);
    fibre[index]+=w;
    if(i%5===0)veins[index]+=abs(w)*1.64
   }
  }
 }
 const byte=x=>Math.round(clamp(x)*255);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const index=y*size+x,base=4*index;
  const across=fibre[y*size+((x+1)&mask)]-fibre[y*size+((x-1)&mask)];
  data[base]=byte(.5+fibre[index]*1.36);
  data[base+1]=byte(.5+.88*across);
  data[base+2]=byte(veins[index]*2.62);
  data[base+3]=byte(.5+.41*(next()+next()-1.))
 }
 const tex=new T.DataTexture(data,size,size);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true;return tex
})();
const candleInBoat={value:new V()},paperGlow={value:1},tideMark={value:1};
const paperMaterial=new T.ShaderMaterial({side:T.DoubleSide,
 uniforms:{damp:dampHeels,seaTime:{value:0},travel:water.uniforms.travel,heat:wickHeat,
  wick:candleInBoat,laid:{value:laidPaper},transmit:paperGlow,dip:tideMark},
 vertexShader:`varying vec3 p,wPos,hem;varying vec2 grainUV;
 attribute vec3 margin;attribute vec2 page;
 void main(){p=position;hem=margin;grainUV=page;
  wPos=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:textureNoise+`varying vec3 p,wPos,hem;varying vec2 grainUV;
 uniform float seaTime,travel,heat,transmit,dip;
 uniform vec2 damp;uniform vec3 wick;uniform sampler2D laid;
 void main(){
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 float side=sign(p.x);
 bool flap=hem.x>=0.;
 float lipWidth=abs(p.x)-(.93-p.y)*.75977;
 float rim=flap?hem.x:abs(p.y-(.93-.195*abs(p.x)/1.18));
 float ridge=flap?hem.y:abs(lipWidth);
 float seam=exp(-ridge*38.);
 float top=exp(-rim*96.);
 float outer=flap?exp(-hem.z*28.):0.;
 float inset=flap?0.:smoothstep(.38,.69,p.z)*(1.-smoothstep(-.027,.002,lipWidth));
 vec2 uv=grainUV;
 float pulp=grain2(uv*vec2(23.,17.))-.5;
 float cloud=grain2(uv*vec2(7.,5.)+.27*pulp)-.5;
 vec4 silk=texture2D(laid,uv);
 vec4 threads=texture2D(laid,uv*.284+vec2(.12,.43));
 float fibre=.69*(silk.r-.5)+.43*(threads.r-.5);
 float fleck=silk.a-.5;
 float veins=threads.b*.64+silk.b*.36;
 float normal=.68*(silk.g-.5)+.32*(threads.g-.5);
 float density=clamp(.5+.19*pulp+.16*cloud+.37*fibre+.11*fleck,.16,.92);
 float lightness=.956+.194*pulp+.102*cloud+1.21*fibre+.72*normal+.182*fleck+.19*(threads.a-.5);
 // The exposed face is a single layer. The turn-back and the keel
 // overlap it. The line where it was pressed is thinner and takes light.
 float returnEdge=flap?1.-smoothstep(.023,.069,rim):.0;
 float layers=1.+.71*returnEdge+.75*outer+.62*seam+1.42*inset;
 float back=flap?1.:.58;
 float moon=.083+.149*max(0.,n.z)+.079*max(0.,n.y);
 vec3 paper=vec3(.876,.734,.558)*moon+vec3(.037,.052,.071)*(.39+.61*abs(n.x));
 paper*=mix(.54,1.,smoothstep(.014,.81,p.y))*(1.-.65*inset);
 paper*=mix(vec3(1.),vec3(1.22,.88,.56),inset);
 paper*=.73+.316*smoothstep(.18,1.09,length(p.xz));
 paper*=1.-.22*returnEdge-.26*seam-.147*outer;
 // Follow the real flame in local space. The rolled brass reservoir
 // obscures part of the light as it reaches the lower half of the paper.
 vec3 ray=wick-p;
 float r2=dot(ray,ray);
 float cosine=abs(dot(n,ray))*inversesqrt(max(.015,r2));
 float neck=clamp((wick.y-.898)/max(.038,ray.y),0.,1.);
 float cover=length(ray.xz*neck);
 float shade=.43+.57*smoothstep(.084,.266,cover);
 float key=exp(-.97*density*layers)*(.32+.68*cosine);
 float occlusion=smoothstep(-.45,.34,p.x);
 float fire=heat*shade*key*(.145+.855*occlusion)/(.148+r2);
 float flameSide=smoothstep(.34,.91,p.x);
 float soft=exp(-4.16*length(vec2(p.x-.736,.89*(p.y-.791))));
 vec3 scatter=vec3(1.,.512,.161)*(.465*fire+.211*heat*soft);
 scatter+=vec3(.079,.036,.011)*heat*exp(-2.5*abs(p.x-.76));
 // Cool reflected light falls off below the rim. The thin lip stays
 // bright while the single sheets and the recessed valley read separately.
 float bounce=smoothstep(.125,.79,p.y);
 paper*=mix(vec3(.978,.899,.817),vec3(.884,.813,.721),bounce);
 float pressure=grain2(uv*vec2(65.,20.)+vec2(cloud*.67,.57*pulp))-.5;
 vec3 c=(paper+scatter*transmit*(1.-.74*inset)*back*(.744+.203*top))*
        (lightness+.207*pressure+.08*cloud);
 c+=vec3(.013,.008,.004)*inset*(.51+.49*bounce);

 c+=vec3(.047,.039,.028)*(1.-inset)*(.41+.59*smoothstep(.22,.71,p.y));
 c+=vec3(1.,.688,.337)*seam*(.035+.117*fire+.058*normal);
 c+=mix(vec3(.74,.705,.637),vec3(1.,.707,.38),flameSide)*top*(.275+.26*fire+.109*heat);
 c+=vec3(.056,.042,.031)*outer*(.95+.38*fibre);
 // A compressed crease bordered by an unpressed lip, resolved in sheet units.
 c*=1.-.213*exp(-abs(ridge-.015)*128.)*(1.-.69*inset);
 c+=vec3(.121,.099,.075)*exp(-abs(ridge-.026)*139.)*(.55+fibre+.45*veins);
 // One face of the recessed keel catches a little more lantern light.
 c*=1.-inset*(.06+.12*step(p.x,0.)+.19*exp(-abs(p.x)*116.));
 if(p.y<.598){
  float z=wPos.z-travel;
  float level=.036*sin(z*1.7+seaTime+wPos.x*.8)+.03*cos(wPos.x*1.4-seaTime+z*.55)+.015*sin(4.*wPos.x+z*3.+1.3*seaTime);
  float gap=wPos.y-level;
  float mark=mix(damp.x,damp.y,smoothstep(-.32,.32,p.x));
  float line=grain2(vec2(53.*lipWidth,6.*p.y))-.5;
  float wash=.51+.31*sin(z*11.+seaTime*2.03+4.4*p.x)+.18*sin(p.x*12.+z*5.-.73*seaTime);
  float tide=p.y-mark-.107-.114*seam-.075*outer-.039*line-.056*pulp-.036*cloud-.03*veins;
  float wet=1.-smoothstep(-.041,.033,tide);
  float soaked=1.-smoothstep(.006,.103,gap+.023*pulp);
  float salt=exp(-74.*abs(tide-.013));
  float film=exp(-abs(gap-.042-.017*line)*37.);
  float wave=smoothstep(.36,.79,.48*wash+.34*silk.a+.18*threads.r);
  vec3 glaze=mix(vec3(.36,.631,.799),vec3(.949,.544,.223)*heat,flameSide);
  vec3 dampColor=c*(1.-.365*wet-.17*soaked-.22*salt);
  dampColor+=glaze*(.036+.117*wave)*exp(-abs(tide+.018)*69.);
  dampColor+=glaze*wet*(.16*veins+.077*seam+.042*wave)*(.58+.42*wash);
  dampColor+=vec3(.251,.532,.607)*film*(.052+.26*wave+.28*veins)*(.53+.47*wash);
  dampColor+=vec3(.033,.048,.064)*soaked*(.16+.84*wave);
  dampColor+=glaze*(.069+.236*wave)*soaked*seam;
  c=mix(c,dampColor,dip);
 }
 gl_FragColor=vec4(c,1.);}`});
// The three distances are perpendicular distances to the lip, central
// valley and side seam. Linear interpolation is exact on a flat triangle.
const foldedPaper=(()=>{
 const xyz=[],page=[],margin=[];
 for(let part of [...boat.children]){
  if(!part.isMesh||part.geometry.attributes.position.count!==3)continue;
  const p=part.geometry.attributes.position;
  const pts=[0,1,2].map(j=>new V().fromBufferAttribute(p,j));
  const [a,b,c]=pts,axis=c.clone().sub(b).normalize();
  const normal=b.clone().sub(a).cross(c.clone().sub(a));
  const area=normal.length(),down=axis.clone().cross(normal.normalize());
  if(down.dot(a.clone().sub(b))<0)down.negate();
  const flap=b.z>1.61&&abs(c.x)>1.16,sg=a.x<0?-1:1;
  for(let v of pts){
   xyz.push(v.x,v.y,v.z);
   const s=v.clone().sub(b);
   page.push(s.dot(axis)*.82+.19*sg, s.dot(down)*.82+.067*sg);
   if(flap)margin.push(v===a?area/b.distanceTo(c):0,v===c?area/a.distanceTo(b):0,v===b?area/c.distanceTo(a):0);
   else margin.push(-1,0,0)
  }
  part.removeFromParent()
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('page',new T.Float32BufferAttribute(page,2));
 g.setAttribute('margin',new T.Float32BufferAttribute(margin,3));
 return mesh(boat,g,paperMaterial,0,0,0)
})();
// Water beads are pinned to barycentric positions on the two outside
// paper faces. The contact ellipse follows the crease as the boat rolls.
const paperDrops=(()=>{
 let positions=[],normal=[],indices=[];
 for(let s of [-1,1]){
  let a=new V(.661*s,.06,.76),b=new V(0,.93,1.63),c=new V(1.18*s,.735,.07);
  let edge=b.sub(a),side=c.sub(a),n=new V().crossVectors(side,edge).normalize();
  if(n.z<0)n.negate();
  let up=new V(0,1,0);up.addScaledVector(n,-up.dot(n)).normalize();
  let right=new V().crossVectors(up,n).normalize();
  let state=17398+9361*s;
  const sample=()=>{state=state*48271%2147483647;return state/2147483647};
  const used=[];
  for(let i=0;i<48;i++){
   let h=.046+.362*sample()**1.25;
   let fraction=.067+.866*sample();
   let root=a.clone().addScaledVector(edge,h*fraction).addScaledVector(side,h*(1.-fraction));
   let radius=.004+.0089*sample()**3;
   if(i===3||i===9)radius=.016;
   let stretch=1.05+.48*sample();
   if(used.some(q=>root.distanceToSquared(q.pt)<((q.r+radius)*1.33)**2))continue;
   used.push({pt:root,r:radius});
   if(Math.min(h*fraction,h*(1.-fraction))<radius*1.23)continue;
   let start=positions.length/3;
   for(let j=0;j<3;j++){
    let r=[1.,.73,.027][j],height=[-.062,.44,.606][j];
    for(let k=0;k<8;k++){
     let t=pi*.25*k,x=r*cos(t),y=r*sin(t);
     let pt=root.clone().addScaledVector(n,height*radius).addScaledVector(up,y*stretch*radius).addScaledVector(right,x*radius*(1.-y*.18));
     let norm=n.clone().multiplyScalar([.17,.78,1.][j]).addScaledVector(right,x).addScaledVector(up,y/stretch).normalize();
     positions.push(...pt.toArray());normal.push(...norm.toArray());
     if(j){
      let p=start+8*(j-1)+k,q=start+8*(j-1)+((k+1)%8);
      indices.push(p,q,p+8,q,q+8,p+8)
     }
    }
   }
   for(let k=1;k<7;k++)indices.push(start+16,start+16+k,start+17+k)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setIndex(indices);
 return mesh(boat,g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{heat:wickHeat},
  vertexShader:`varying vec3 N,V;varying float side;
  void main(){N=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);side=position.x;V=-p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 N,V;varying float side;uniform float heat;
  void main(){
   vec3 n=normalize(N),v=normalize(V),ray=reflect(-v,n);
   float bright=pow(max(0.,dot(ray,normalize(vec3(-.51,.81,.26)))),8.);
   float base=pow(1.-max(0.,dot(n,v)),3.);
   float warm=pow(max(0.,dot(ray,normalize(vec3(.12,.74,-.61)))),11.)*heat;
   float fireSide=smoothstep(.08,.61,side);
   vec3 c=mix(vec3(.053,.078,.091),vec3(.163,.099,.048),fireSide)+vec3(.217,.279,.295)*base;
   c+=vec3(.68,.41,.177)*pow(max(0.,-ray.y),6.)*(.24+.58*heat*fireSide);
   c+=vec3(.35,.612,.793)*pow(max(0.,dot(ray,normalize(vec3(.1,.88,.23)))),16.);
   c+=vec3(.22,.36,.46)*smoothstep(.36,.92,-ray.y)*(.25+.61*base);
   c+=vec3(1.06,1.35,1.52)*bright+vec3(1.,.48,.1)*warm*step(0.,side);
   // Clear centres let the fibres show through. A tiny caustic collects
   // on the edge opposite the reflection of the lamp.
   float caustic=pow(max(0.,-ray.y),9.);
   float shine=max(bright,warm*fireSide);
   float alpha=clamp(.289+.27*base+.35*caustic+1.46*shine,.239,.955);
   gl_FragColor=vec4(c+vec3(.449,.391,.283)*caustic,alpha);
  }`}),0,0,0)
})();
// Keep the existing deterministic seeds for the coat, landscape and fish.
for(let i=0;i<13;i++){jitter();pick();pick()}
// Calico: a combed undercoat and irregular tufts which flare out at the silhouette.
const alertEars=[];
const wool=[],strandColor=[],snowcoat=new T.Color('#ecdec9'),tortoise=new T.Color('#201c20'),cider=new T.Color('#bd6426');
function coat(x,y,z,head,ripple,light){
 let spots=.021*cos(y*14+x*8)+.028*cos(17*x-z*8)+.029*sin(x*27.+y*7.)+ripple;
 let k=head?Math.hypot((x+.72-.033*y)/.475,(y-.938)/.678)+spots<1?tortoise:Math.hypot((x-.688)/.578,(y-.896)/.694)+spots<1?cider:snowcoat
 :Math.hypot((x+.226-.211*y+.062*sin(7*y))/.328,(y-.242)/.334)+spots<1?tortoise:
  Math.hypot((x-.46)/.268,(y+.393)/.308)+spots<1?tortoise:
  Math.hypot((x+.225)/.364,(y+.208)/.341)+spots<1||x+.14*y>.839+spots?cider:snowcoat;
 let shadow=head?.81+.16*y:clamp(1.11-.98*y,.106,.81);
 shadow*=head?.69+.31*smooth(-.9,-.19,y):(.52+.48*smooth(-.55,.065,y))*(1-.43*smooth(.08,.44,y));
 let rim=clamp(1-abs(z)),glint=1.013*rim**5.49+.16*Math.max(0,y)**10;
 let fill=.126+.248*rim+.014*sin(x*16-y*3)+.013*cos(x*26+y*6)+.049*(1-y*y);
 fill+=.082*smooth(.26,.87,y);
 shadow*=.847+.19*smooth(-.48,.018,y)+.13*smooth(.56,.98,y);
 let warm=.426*Math.max(0,x)**3;
 let col=k.clone().multiplyScalar((fill+glint*.83+warm)*shadow);
 col.r+=(warm*.42+glint*.78)*shadow;
 col.g+=(warm*.214+glint*.367)*shadow;
 col.b+=(glint*.204+rim*rim*.086+.023*Math.max(0,-x))*shadow;
 // Soft light passing through the coat beside the brass lantern.
 let halo=exp(-3.9*((x-.91)**2+(y+(head?.27:-.21))**2));
 let silver=exp(-4.8*((x+.94)**2+(y+.21)**2));
 let flame=halo*(head?.61:1);
 const pigment=k===tortoise?.27:k===cider?.68:1.;
 col.r+=flame*.417*pigment+silver*.064;
 col.g+=flame*.201*pigment+silver*.103;
 col.b+=flame*.072*pigment+silver*.118;
 if(k===tortoise){
  // Cool skylight falls on the charcoal patch, with only the
  // outermost guard hairs transmitting the harbour lights.
  col.r*=.32;col.g*=.32;col.b*=.28;
  col.addScalar(.005);
 }else if(k===cider){col.r*=head?1.08:1.46;col.b*=.63;col.g*=head?.89:1.29}
 if(!head)col.multiplyScalar(1-.38*smooth(.11,.56,y));
 else col.multiplyScalar(1.-.32*smooth(.26,.69,-y))
 if(head&&y>.51){
  // Thin cream undercoat at the part. Reserve the brightest values
  // for the occasional guard hair rather than whitening the whole cap.
  let frost=smooth(.51,.94,y)*(1.-smooth(.36,.73,abs(x)));
  let shine=.28+.75*Math.max(0,col.r-.33);
  col.multiplyScalar(1./(1.+frost*shine*.60));
  col.b+=.023*frost;col.g+=.014*frost
 }
 return col.multiplyScalar(light)
}
const beardFlags=[],lockIndex=[];
function comb(a,head,count){
 let m=new T.SphereGeometry(1,64,42),v=m.attributes.position,cols=[];
 for(let i=0;i<v.count;i++)cols.push(...coat(v.getX(i),v.getY(i),v.getZ(i),head,0,.789).toArray());
 m.setAttribute('color',new T.Float32BufferAttribute(cols,3));a.geometry=m;
 a.material=new T.MeshBasicMaterial({vertexColors:true});
 for(let j=0;j<count;j++){
  let angle=pi*pick(),y=pick()*2-1,r=Math.sqrt(1-y*y),x=r*cos(angle),z=r*sin(angle);
  let dir=new V(x,y,z),root=dir.clone().multiply(a.scale).add(a.position);
  // Part the coat at the crown. Adjacent filaments curl toward the same guide.
  let wave=sin(22*x+6*y+1.6*sin(y*5-x*4))+.49*cos(y*21+x*7)+.32*sin(59*x+5*y);
  const lock=sin(48*x+7*y+3.6*sin(9*x+2*y)-5.8*x*y);
  const ridge=sin(104*x+9*y+4.*sin(28*x+3.*y)+2.*lock);
  // Part above the neck and carry the same broad S curve down each flank.
  const sweep=sin(11*x+1.69*y+.91*cos(x*3-y*3));
  jitter(); // Keep the following seeds fixed across the harbour.
  let bulk=.93+.18*(1-abs(y))+.19*sin(x*23+y*6.3);
  let down=j%5<3,guard=j%13===0;
  let length=(.122+.105*pick())*bulk*(down?.724:guard?1.105:.976),w=(.00149+pick()*.00165)*bulk*(down?1.52:guard?.686:.919);
  let loft=.021+.012*pick()+.015*pick()**4+.004*wave+.002*ridge;
  if(head){
   const crest=smooth(1.048,1.271,root.y)*(.61+.39*abs(x));
   loft+=crest*(.009+.007*sweep+.004*wave+(guard?.017:0));
   const part=smooth(1.108,1.24,root.y)*(1.-smooth(.162,.36,abs(root.x)));
   // A round crown, without a sharp crease where two tufts cross.
   const high=part*smooth(.16,.032,root.z);
   length*=1.-part*(guard?.28:.374)-.19*high;
   w*=1.+.07*crest-.396*part;
   loft*=1.-part*(guard?.207:.298)-.218*high
  }
  const chinLimit=smooth(.724,.861,root.y);
  if(head){length*=chinLimit;loft*=chinLimit}
  else{
   const collar=1-smooth(.536,.636,root.y);
   length*=collar*(.986+.087*sweep);
   loft*=collar*(1.02+.14*sweep+.081*wave)
  }
  // Lay the fibres round the ellipsoid, parting off centre above
  // the nape. Each guide starts and ends on a different latitude.
  const fuzz=jitter(),r0=Math.max(.0001,r),spread=x/r0;
  const sideward=new V(z/r0,0,-spread);
  const combDown=new V(spread*y,-r0,z*y/r0);
  const divide=Math.tanh(6.8*(x+.088+.057*sin(5*y-2*x)));
  const fanOut=head?divide*(.04+.419*smooth(-.33,.72,y))-.132*x
                          +.177*sin(6.3*y-3*x)-.065:(.41+.146*sin(5*y))*divide+.153*sin(4.4*y+2*x);
  const drift=fanOut+.154*sweep+.093*wave+.038*lock+.088*fuzz;
  // Short dense fur floats over the skin. Long fibres keep a slight
  // curl on the way back down. Bend them away from the knitted edge.
  const span=length*(down?.934:1.065)/(head?.391:.449);
  const bendArc=Math.min(span,head?Math.max(.005,Math.asin(y)+.617+.031*wave+.023*fuzz):span);
  const puff=loft*(head?.97:1.)*(.98+.126*sweep);
  const arc=(phase,h)=>{
   const u=bendArc*phase,theta=drift+(.183*wave+.17*sweep-.126*divide)*(1.-phase);
   const v=sin(u)/Math.sqrt(1.+theta*theta);
   const n=dir.clone().multiplyScalar(cos(u)).addScaledVector(combDown,v).addScaledVector(sideward,theta*v);
   const p=n.clone().multiply(a.scale).add(a.position).addScaledVector(n,puff*h);
   if(head&&p.y<.835){
    const rim=smooth(.835,.738,p.y);
    p.x-=rim*x*.009;p.z-=rim*z*.007;
    p.y=Math.max(.729+.011*wave+.008*fuzz,p.y);
   }
   return p
  };
  const mid=arc(.504,head?(down?.761:1.021):(down?.698:.895));
   const tip=arc(1,head?(down?.59:guard?1.26:.799):(down?.64:guard?1.14:.915));
  const side=new V(root.y-tip.y,tip.x-root.x,0).normalize();
  const combLight=.083*wave+.047*ridge+.063*sweep;
  let tint=coat(x,y,z,head,jitter()*.038,.929+pick()*.079+.052*lock+combLight);
  // Short hairs and guard hairs overlap at pigment changes. Carry a
  // little of the underlying coat into the last third of each tuft.
  let endTint=tint;
  if(!head&&length>.058&&z>.21){
   const q=mid.clone().sub(a.position).divide(a.scale).normalize();
   endTint=tint.clone().lerp(coat(q.x,q.y,q.z,false,.013*wave,.91),guard?.22:.55)
  }
  let lum=(guard?1.082:.996)+.042*wave+.047*ridge;
  tint.lerp(new T.Color('#ffe6b4'),.0004+.026*Math.pow(1-abs(z),4));
  w*=down?1.115:.915;
  const L=root.clone().addScaledVector(side,w),R0=root.clone().addScaledVector(side,-w);
  let M=mid.clone().addScaledVector(side,w*.629),N=mid.clone().addScaledVector(side,-w*.629);
  // Discard hidden strands after consuming their random samples. Sampling
  // stays stable across versions, even for the next island and the guide fish.
  if(length<.006||(!head&&root.y<.16&&abs(x)<.72))continue;
  // Keep the silhouette, ear roots and outer coat intact. Thin the
  // short, buried layer at the centre and underneath the scarf.
  if(down&&!guard&&z>.48&&j%4===2&&(!head||y<.78))continue;
  if(head&&y<-.63&&z>.24)continue;
  const k=wool.length/3;
  lockIndex.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4);
  for(let [v,l,tipWeight] of [[L,.91,0],[R0,.94,0],[M,.982,.39],[N,1.026,.39],[tip,lum,1]]){
   const col=tipWeight===1?endTint:tint;
   wool.push(v.x,v.y,v.z);strandColor.push(col.r*l,col.g*l,col.b*l);
   beardFlags.push(tipWeight)
  }
 }
}
let [haunch,head]=cat.children;
haunch.scale.set(.483,.465,.421);head.scale.set(.416,.365,.397);
for(let a of cat.children.slice(2))if(a.geometry===cone||a.position.y>.88)a.visible=false;
// Each strand shares a local wind field with its neighbours. Only its loose tip bends.
const breeze={value:0},pearlCoat={value:1};
function locks(parent){
 const m=new T.ShaderMaterial({defines:parent===cat?{MANTLE:1}:{},vertexColors:true,side:T.DoubleSide,uniforms:{t:breeze,heat:wickHeat,flutter:wickLean,pearl:pearlCoat},
 vertexShader:`uniform float t,heat,flutter,pearl; attribute float looseTip; varying vec3 dye;
 void main(){
 vec3 p=position;
 float strand=looseTip;
 float eddy=sin(5.2*t+8.*p.x+3.*p.y)+.46*sin(8.*t-11.*p.x);
 float loose=strand*(.32+.68*abs(p.x*2.));
  #ifndef MANTLE
   float wisp=smoothstep(1.239,1.352,position.y)*strand;
   float gust=sin(t*2.91+7.*position.x)+.28*sin(t*5.29+21.*position.x);
   p.x-=wisp*(.0049+.0055*gust);
   p.y+=wisp*.0029*gust;
  #endif
 p.x-=loose*(.007+.0046*eddy);p.y+=loose*.0039*eddy;
 // The shoulder lock fans away from its roots, just below the scarf.
 vec3 tuft=(p-vec3(.406,.489,.165))*vec3(9.2,6.6,6.);
 float goldLock=exp(-dot(tuft,tuft));
 float flyaway=exp(-dot((p-vec3(.507,.422,.131))*vec3(15.,8.,7.),(p-vec3(.507,.422,.131))*vec3(15.,8.,7.)));
 float lift=(goldLock+.74*flyaway)*strand*strand;
 p.x+=lift*(.032+.015*eddy);p.y+=lift*(.016*eddy+.67*flutter);
 vec4 eye=modelViewMatrix*vec4(p,1.);
 float sheen=pow(max(0.,1.-abs(position.z)*2.6),3.);
 float spill=exp(-6.7*dot(p-vec3(.625,.76,.161),p-vec3(.625,.76,.161)));
 float silver=exp(-13.*dot(p-vec3(-.48,.954,.177),p-vec3(-.48,.954,.177)));
 dye=color*(.951+.135*strand)+vec3(.71,.48,.26)*sheen*(.13+.05*eddy)*strand+vec3(.009,.009,.009)*strand*pow(.5+.5*sin(54.*p.x+14.*p.y),4.);
 // Warm transmission at the crest, a wider reflected lobe below it.
 float crown=exp(-17.*dot(p.xy-vec2(.102,1.27),p.xy-vec2(.102,1.27)));
 float lobe=pow(.5+.5*cos(13.*p.x+5.*p.y+.57*sin(12.*p.y)),4.);
 dye+=strand*(vec3(.101,.065,.035)*crown+(.013+.029*lobe)*vec3(.66,.83,1.)*silver);
 dye+=strand*(vec3(.19,.099,.036)*spill*(1.+.112*sin(t*6.52))+vec3(.038,.048,.067)*silver);
 #ifdef MANTLE
 // The parted undercoat curves outward as it crosses each scapula.
 float hem=1.-smoothstep(.47,.627,p.y);
 float guideX=(p.x+.046-.019*sin(12.*p.y))/(1.1-.45*smoothstep(.23,.628,p.y));
 float guide=.5+.5*sin(105.*guideX+1.17*sin(41.*guideX+2.*p.y));
 float tuftSheen=.5+.5*cos(48.*guideX+.74*sin(16.*p.y));
 float ivory=smoothstep(.046,.131,color.b);
 float veil=hem*(.42+.58*strand)*(.39+.52*guide+.25*tuftSheen);
 dye*=vec3(.94,.958,1.)*(.813+.203*guide+.128*tuftSheen)*(.39+.63*hem);
 dye+=vec3(.064,.074,.088)*veil*(.16+.82*ivory);
 float backRim=smoothstep(.268,.489,abs(p.x)+.23*(p.y-.38));
 dye+=mix(vec3(.21,.226,.28),vec3(.638,.388,.174)*heat,smoothstep(-.25,.33,p.x))*backRim*veil;
 dye+=vec3(.97,.54,.213)*heat*strand*goldLock*(.51+.6*guide)*hem;
 dye+=vec3(.039,.024,.012)*heat*veil*exp(-23.*abs(p.x+.04));
 #else
 // Wide guide highlights slide toward the tips when the crown turns.
 float bark=1.-smoothstep(.015,.067,color.r);
 // Follow the part down to the nape instead of moving a stripe
  // independently over the back of the head.
  float crownY=p.y-1.;
  float partX=p.x+.031+.023*sin(8.*crownY+2.*p.x);
  float flow=partX*(1.+crownY*(.87+2.65*crownY))+.006*eddy*strand;
 float silk=pow(.5+.5*cos(76.*flow+1.42*sin(flow*29.)),2.);
 dye*=.94+.095*silk+.06*lobe;
 dye+=strand*(vec3(.042,.03,.023)*silk*(.29+crown)+vec3(.011,.008,.006));
 dye*=1.-.54*bark*(1.-sheen);
 // The dark and ginger streaks share the same flow as the broad locks.
 vec2 coatUV=vec2(flow,p.y);
 float u=coatUV.x+.016*sin(10.*coatUV.y+13.*coatUV.x)+.019*cos(5.*coatUV.y+10.*coatUV.x);
 float guide=.5+.5*sin(111.*u+.94*sin(27.*u));
 dye*=.827+.233*guide+.048*sin(194.*u+5.*p.y);
 dye+=strand*vec3(.077,.057,.039)*guide*guide*(.35+.79*crown+.25*spill);
 dye*=1.-.24*exp(-14.*abs(p.y-.749));
 // The lower ends catch the glow through the glass, with a dimmer bounce
 // at the cheek. Use the same clock and power as the actual flame.
 float edgeLight=goldLock*(.19+strand*(.36+.73*guide+.32*silk));
 vec3 cheek=(p-vec3(.389,.872,.129))*vec3(12.,9.,6.);
 float jawLight=exp(-dot(cheek,cheek))*(.09+strand*.47);
 dye+=vec3(1.35,.732,.246)*(.94*edgeLight+.44*jawLight)*heat*heat;
 float filament=pow(max(0.,guide),4.)*strand*goldLock;
 dye+=vec3(1.08,.676,.29)*filament*(.6+.4*eddy)*heat;
 dye+=vec3(1.11,.663,.198)*flyaway*strand*(.39+.43*guide)*heat*heat;
 // Soft shoulder on bright fibres. A warmer thin fringe survives the
 // roll-off, along with the natural contrast between neighbouring locks.
 float cap=pearl*smoothstep(1.015,1.294,p.y)*(1.-smoothstep(.15,.32,abs(p.x)));
 float tuftBand=.5+.5*cos(62.*flow+1.46*sin(28.*flow)+.53*eddy);
 vec3 soft=dye/(1.+.445*max(0.,dye.r-.26));
 soft*=vec3(.99,1.02,1.071)*(.94+.115*tuftBand);
 soft+=strand*(.27+.73*sheen)*(.36+.64*tuftBand)*vec3(.092,.061,.036)*heat;
 // Grazing light through the crown follows the nap, fading into
 // the cool side of the part. Retain the shadows between adjacent locks.
 float nap=smoothstep(1.19,1.356,p.y+.67*p.x*p.x);
 float ivory=smoothstep(.054,.257,color.b);
 float glow=nap*(.24+.76*ivory)*(.82+.25*tuftBand+.052*eddy);
 soft+=glow*vec3(.214,.161,.115)*(.58+.51*strand+.27*heat);
 soft+=vec3(.144,.091,.044)*smoothstep(1.318,1.387,p.y)*(.44+.56*tuftBand);
 float furrow=.5+.5*cos(71.*flow+2.7*p.y+.36*eddy);
  float tip=smoothstep(1.314,1.376,p.y);
  soft*=mix(vec3(1.),vec3(.864,.88,.914)*(.914+.099*furrow),nap);
  soft+=vec3(.292,.176,.071)*tip*strand*strand*(.46+.54*furrow);
  dye=mix(dye,soft,cap);
 // Warm forward scattering along the silhouette. The view direction
 // is evaluated on the combed head, including each turn of the neck.
 if(p.y>.724){
  vec3 radial=normalize(vec3(p.x,(p.y-.96)*1.24,p.z*1.1));
  vec3 facing=normalize(normalMatrix*radial);
  float edge=1.-smoothstep(.0,.384,abs(dot(facing,normalize(-eye.xyz))));
  float veil=smoothstep(.724,.902,p.y)*(.63+.37*strand);
  float rim=edge*edge*veil*(.5+.5*guide)*smoothstep(.12,.353,abs(p.x));
  dye+=vec3(2.32,1.34,.649)*rim*(.63+.33*heat);
  float hollow=1.-smoothstep(.013,.078,abs(partX));
  dye*=1.-.113*hollow*veil;
  dye+=vec3(.045,.036,.022)*veil*ivory;
  float softLight=smoothstep(.116,.407,abs(p.x))*(1.-smoothstep(1.08,1.27,p.y));
  dye+=vec3(.081,.065,.049)*ivory*softLight*(.56+.59*strand)*veil;
  dye+=vec3(.097,.036,.005)*smoothstep(.145,.261,p.x)*smoothstep(.92,1.18,p.y)*veil;
 }
 #endif
 gl_Position=projectionMatrix*eye;
 }`,fragmentShader:`varying vec3 dye;void main(){gl_FragColor=vec4(dye,0.);}`});
 const hair=new T.BufferGeometry();
 hair.setAttribute('position',new T.Float32BufferAttribute(wool,3));
 hair.setAttribute('color',new T.Float32BufferAttribute(strandColor,3));
 hair.setIndex(lockIndex);lockIndex.length=0;
 const f=mesh(parent,hair,m,0,0,0);
 const flags=new Float32Array(beardFlags);beardFlags.length=0;
 f.geometry.setAttribute('looseTip',new T.BufferAttribute(flags,1));
 wool.length=strandColor.length=0;return f
}
comb(haunch,false,12900);
// A handful of longer, tapered fibres escape the undercoat toward the
// lamp. They share the body draw and its root-to-tip wind weights.
for(let i=0;i<204;i++){
 const u=(i*.61803398875)%1,v=(i*.367041)%1;
 const y=.605-.151*u,phi=.086+.627*v;
 const r=Math.sqrt(1-((y-.38)/.465)**2);
 const root=new V(.483*r*cos(phi),y,.421*r*sin(phi));
 const l=.075+.074*(.5+.5*sin(i*7.2));
 const free=i%6===0&&v<.59;
 let mid=root.clone().add(new V(.034+.012*cos(i*.51)+(free?.024:0),-l*.39,.031));
 let tip=root.clone().add(new V(.035+.049*sin(i*2.25)**2+(free?.044:0),-l,.068+.017*sin(i)));
 const k=wool.length/3;
 lockIndex.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4);
 for(let [p,w,f] of [[root,-1,0],[root,1,0],[mid,-.52,.39],[mid,.52,.39],[tip,0,1]]){
  wool.push(p.x+w*.00187,p.y+w*.00039,p.z);
  const c=.13+.092*v+.053*sin(i*.58)+.079*f+(free?.32*f:0);
  strandColor.push(c*1.39,c*.79,c*.414);beardFlags.push(f)
 }
}
const backCoat=locks(cat);
// One rest pose for both the skin and every filament, in the sitting
// cat's coordinates. The shoulders slip under the knit, weight on the hips.
for(const part of [haunch,backCoat]){
 const g=part.geometry,v=g.attributes.position,p=new V();
 for(let i=0;i<v.count;i++){
  p.fromBufferAttribute(v,i);
  if(part===haunch)p.multiply(haunch.scale).add(haunch.position);
  const rise=smooth(.172,.652,p.y);
  const blades=exp(-46*(p.y-.446)**2)*smooth(.05,.295,p.z);
  const hollow=exp(-131*(p.x+.032)**2);
  p.x*=1.112-.293*rise;
  p.z*=1.04-.172*rise;
  p.z+=blades*(.033*exp(-81*(abs(p.x)-.18)**2)-.017*hollow);
  if(part===haunch)p.sub(haunch.position).divide(haunch.scale);
  v.setXYZ(i,p.x,p.y,p.z)
 }
 g.computeBoundingSphere()
}
const nape=pos(group(cat),0,.724,0),faceFrame=pos(group(nape),0,-.724,0);
faceFrame.add(head);comb(head,true,24700);
// A dense layer lies over the round skull. The longer cream fibres
// follow the gust past the skyline instead of looping back into the part.
const crownStart=wool.length/3;
for(let j=0;j<1024;j++){
 const u=(.5+j*.75487766624669)%1,v=(.5+j*.56984029099805)%1;
 const guard=j%7===0, down=!guard&&j%3!==1;
 const x=.327*(u-.566),z=guard?-.072+.121*v:-.018+.177*v;
 const curve=x+.026+.018*sin(13*z+1.1);
 const lock=sin(63*curve+1.17*sin(19*curve)+4*z);
 const tilt=Math.tanh(19*curve);
 const streak=.5+.5*cos(111*curve+.8*lock+7*z);
 const lean=(guard?-.041+.032*tilt+.022*sin(j*4.38):.056*tilt-.008)+.009*lock+.012*cos(6.75*j);
 const spread=.904+.174*sin(j*1.987);
 const back=(guard?.082+.023*streak:down?.096+.038*streak:.135+.039*streak)*spread;
 const halo=.5+.5*sin(47.8*x+2.2*sin(17*x)+2*v);
 const length=(.021+.007*halo+.006*streak+.0036*cos(j*4.131)+.013*exp(-91*(x+.018)**2))*(down?.83:guard?1.45:1.055);
 const base=(down?.00226:guard?.00102:.00141)*(.954+.17*cos(4*j));
 const steps=guard?6:down?3:4,k=wool.length/3;
 // Let the tips meeting the ear inherit some black or ginger. That
 // leaves a patch of white between the ears instead of a white fringe.
 const cream=.324+.069*streak+.039*lock+.059*cos(31*j);
 const blend=smooth(.05,.137,abs(x+.039));
 const warm=x>0;
 for(let l=0;l<=steps;l++){
  const a=l/steps,w=base*(1.-a**1.28);
  const X=x+lean*spread*(.862*a+.138*a*a)-(guard?-.016:.019)*a*(1-a);
  const radius=Math.sqrt(1.-(X/.416)**2);
  const angle=Math.asin(z/(.397*radius))+back*a/.397;
  const Z=.397*radius*sin(angle);
  const Y=.96+.365*radius*cos(angle);
  const rise=guard?a*(1.74-.74*a):a*(2.19-1.39*a);
  const y=Y-.003+length*rise;
  const grey=blend*(.53+.47*a);
  for(const side of (l===steps?[0]:[-1,1])){
   wool.push(X+side*w,y-side*w*tilt*.32,Z);
   const value=cream*(.82+.209*a+.105*sin(pi*a))+.016*side+.018*(1-v);
   strandColor.push(value*(1-grey*(warm?.22:.962)),value*(.92+.029*v)*(1-grey*(warm?.648:.963)),
     value*(.807+.084*v)*(1-grey*(warm?.871:.92)));
   beardFlags.push(a*a)
  }
  const i=k+2*l;
  if(l<steps)lockIndex.push(i,i+1,i+2);
  if(l<steps-1)lockIndex.push(i+2,i+1,i+3)
 }
}
const crownCoat=locks(faceFrame);crownCoat.userData.crownStart=crownStart;
// Comb a soft, light-transmitting edge on the two ears. Local sequences
// leave all voyage and fish random numbers unchanged.
const earVelvet=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,
 uniforms:{clock:breeze,heat:wickHeat,lean:wickLean,loft:{value:1},transmission:{value:1}},
 vertexShader:`attribute vec4 coat;
 uniform float clock,heat,lean,loft,transmission;
 varying vec3 dye;
 void main(){
  float sweep=coat.x,depth=coat.y,tip=coat.z,guard=coat.w;
  vec3 p=position;
  float right=step(0.,p.x);
  float breathing=sin(2.31*clock+6.2*p.x)+.43*cos(clock*4.15+7.4*sweep);
  float fluff=tip*tip*guard*loft;
  p.x+=fluff*(-.0051+.0035*breathing);
  p.y+=fluff*(.002+.0028*breathing);
  float crown=smoothstep(1.206,1.484,p.y);
  float top=smoothstep(.05,.52,sweep)*(1.-smoothstep(.52,1.,sweep));
  float root=smoothstep(1.12,1.32,p.y);
  // Stronger absorption through the thick base. The shell of the
  // backlit ginger ear passes warm light deeper than the black one.
  float density=mix(17.,9.38,right);
  float thin=exp(-depth*density);
  float fine=exp(-depth*39.);
  vec3 normal=normalize(normalMatrix*vec3(1.52*(p.x-.30*sign(p.x)),3.7*(p.y-1.26),.618));
  float sky=.54+.46*max(0.,dot(normal,normalize(vec3(-.32,.85,.36))));
  float bounce=.39+.61*max(0.,dot(normal,normalize(vec3(.87,.33,.34))));
  float flame=(.24+.76*right)*(heat*heat+.92*lean)*bounce;
  float amber=(.57+.39*top+.12*crown)*(.43*sky+.65*flame);
  float grain=.88+.05*cos(71.*sweep+12.*depth)+.023*sin(sweep*136.+depth*29.);
  float tuft=mix(.76,1.,root)*(.88+.14*tip)*(1.-.25*fluff);
  dye=color*(.78+.26*root+.16*tip);
  float glow=(.65*thin+.54*fine)*amber*grain*tuft;
  vec3 light=mix(vec3(1.13,.729,.413),vec3(1.72,.673,.157),right);
  dye+=transmission*(light*glow*1.235+vec3(.316,.108,.019)*pow(top,3.)*right*root*exp(-depth*3.6));
  dye+=transmission*vec3(.918,.602,.312)*(.249+.92*top)*fine*tuft*sky;
  dye+=fluff*(.13+.19*right)*vec3(.76,.47,.212)*(.43+.57*top);
  dye+=transmission*vec3(1.17,.646,.295)*thin*thin*(.29+.71*top)*(.71+.29*fluff);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`varying vec3 dye;void main(){gl_FragColor=vec4(dye,.04);}`});
for(let s of [-1,1]){
 const ear=group(faceFrame),ep=[],ec=[],profile=[],idx=[];
 const path=new T.CatmullRomCurve3([[.117,1.262,.183],[.268,1.397,.119],[.422,1.474,.046],[.455,1.336,.069],[.398,1.114,.105]].map(p=>new V(p[0]*s,p[1],p[2])));
 alertEars.push(ear);
 const core=new V(.323*s,1.231,.175);
 const fur=s<0?tortoise:cider;
 function skin(u,f){
  let v=path.getPoint(u).lerp(core,f);
  v.z+=.056*sin(f*pi);return v
 }
 function point(v,dye,u,f,k=0,guard=0){
  ep.push(v.x,v.y,v.z);ec.push(dye.r,dye.g,dye.b);profile.push(u,f,k,guard)
 }
 // Indexed undercoat and a soft fold of darker velvet at the base.
 for(let j=0;j<=38;j++)for(let i=0;i<=15;i++){
  let u=j/38,f=i/15,id=ep.length/3;
  let dye=fur.clone().multiplyScalar((.249+.412*(1.-f))*(.836+.043*cos(23*u+f)));
  if(s<0)dye.addScalar(.003);
  point(skin(u,f),dye,u,f);
  if(i&&j)idx.push(id-17,id-16,id,id-17,id,id-1)
 }
 function tuft(start,mid,end,axis,width,dye,u,depth,guard){
  const k=ep.length/3;
  idx.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4);
  for(let d of [-1,1])point(start.clone().addScaledVector(axis,width*d),dye,u,depth,0,guard);
  for(let d of [-1,1])point(mid.clone().addScaledVector(axis,width*d*.56),dye,u,guard?depth*.37:depth+.062,.49,guard);
  point(end,dye,u,guard?depth*.136:depth+.16,1,guard)
 }
 // Locks part into a few scalloped clusters, with short tapered tips.
 for(let j=0;j<985;j++){
  // A 2D R2 sequence avoids spokes from correlated placement around the ear.
  let u=.021+.958*((.5+j*.75487766624669)%1),f=.86*((.5+j*.56984029099805)%1);
  const ridge=sin(39*u+2*f+cos(u*9.4));
  const root=skin(u,f);root.z+=.0018;
  const tip=skin(clamp(u+.024*(.46-u)+.0092*ridge+.0031*sin(j*18.79)),Math.min(.987,f+.158+.044*cos(j*7.7)));
  tip.z+=.007+.002*ridge;
  let mid=root.clone().lerp(tip,.52);mid.z+=.006;
  const dye=fur.clone().multiplyScalar((.534+.057*ridge+.093*sin(j*9))*(1.-.36*f));
  tuft(root,mid,tip,path.getTangent(u),.0024*(1.+.3*cos(j*8.36)),dye,u,f,0)
 }
 for(let j=0;j<295;j++){
  let u=.048+.916*j/295;
  const p=skin(u,0),axis=path.getTangent(u);
  const out=new V(-s*axis.y,s*axis.x,-.17).normalize();
  let crest=(.5+.5*cos(58*u+1.3*sin(19*u)))**2;
  const cluster=.5+.5*cos(84*u+3.*sin(19*u));
  const length=.003+.006*crest+.007*cluster+.011*sin(j*19.94)**8+.002*sin(j*2.71);
  const start=skin(u,.042+.073*abs(sin(31.2*j)));
  start.z+=.002;
  let mid=p.clone().addScaledVector(out,length*.49).addScaledVector(axis,.007*cos(3.22*u));
  mid.z+=.008;
  let tip=p.clone().addScaledVector(out,length).addScaledVector(axis,.024*cos(3.22*u)+.008*cos(84*u)+.002*sin(j*1.814));
  let tint=fur.clone().multiplyScalar(.29+.16*cos(7*j));
  tuft(start,mid,tip,axis,.00082+.00095*abs(sin(j*7)),tint,u,.04+.06*abs(cos(1.32*j)),1)
 }
 // Feathers at the join between the ear and the crown follow the
 // rotating ear. The longer hairs overlap the stationary undercoat.
 for(let j=0;j<367;j++){
  const v=(.5+j*.75487766624669)%1, f=(.5+j*.56984029099805)%1;
  const outside=v>.614, a=outside?(1-v)/.386:v/.614;
  const u=outside?1:0, root=skin(u,a);
  const fall=.036+.031*f+.019*sin(a*18)+.024*sin(pi*a);
  const drift=.013*sin(a*34)+.017*sin(a*9)+.013*cos(4.2*j);
  root.y+=.012+.016*f;root.z-=.007+.009*f;
  const end=root.clone().add(new V(s*(drift+(outside?.012:.041)), -fall-.033, .042+.013*f));
  const mid=root.clone().lerp(end,.51);mid.z+=.012;
  const dye=fur.clone().multiplyScalar((s<0?.62:.435)*(.99+.107*cos(17*a)+.16*cos(19*j)));
  if(s<0)dye.addScalar(.003+.004*f);
  else dye.add(new T.Color(.024+.041*f,.014+.022*f,.012+.009*f));
  tuft(root,mid,end,new V(1,drift*6*s,0),.00193+.00138*f,dye,u,.52+.29*f,0)
 }
 // A raised, softly rounded fold beds the finer flyaways in the coat.
 for(let j=0;j<=76;j++){
  let u=.049+.891*j/76,p=skin(u,0),axis=path.getTangent(u);
  const out=new V(-s*axis.y,s*axis.x,-.17).normalize();
  const width=(.0039+.0024*sin(u*27.)**2)*(.46+.54*sin(j*pi/76));
  const k=ep.length/3;
  for(let i=0;i<4;i++){
   const a=pi*i/3;
   let v=p.clone().addScaledVector(out,width*cos(a));v.z+=width*sin(a)+.003;
   point(v,fur.clone().multiplyScalar(.269),u,.014*abs(cos(a))+.015*i/3);
   if(i&&j)idx.push(k+i-5,k+i-4,k+i,k+i-5,k+i,k+i-1)
  }
 }
 let g=vertexGeometry(ep,ec);g.setIndex(idx);
 g.setAttribute('coat',new T.Float32BufferAttribute(profile,4));
 mesh(ear,g,earVelvet,0,0,0);
 for(let i=0;i<4;i++){
  let a=.959-i*.06;
  const length=.695-.018*i+.01*sin(6*i+s),h=.087-.068*i+.006*cos(i*4.2+s);
  const whisker=thread(faceFrame,'!#dec7aa',[[.346*s,a,.14],[s*.446,a+.026,.165],[s*.552,a+.035+.19*h,.192],[s*length,a+h,.213]],.00337,9);
  const g=whisker.geometry,coords=g.attributes.position,norms=g.attributes.normal;
  for(let j=0;j<coords.count;j++){
   const taper=.00292*Math.pow(g.attributes.uv.getX(j),1.13);
   coords.setXYZ(j,coords.getX(j)-taper*norms.getX(j),coords.getY(j)-taper*norms.getY(j),coords.getZ(j)-taper*norms.getZ(j))
  }
 }
}
tailTip.visible=false;
const wrap=cat.children.find(a=>a.geometry===ball&&a.material===mat(red));wrap.scale.setScalar(1);wrap.position.set(0,0,0);seam.visible=false;
// A turned lamp with a ventilated crown, two folded guards, a pinned bail
// and the thin diagonal wire that keeps the blown chimney in its cradle.
// All opaque pieces share one indexed draw in the scene and its reflection.
const oil=pos(group(boat),.746,1.104,.125);oil.scale.setScalar(.968);

const oilUniforms={heat:wickHeat,flutter:wickLean,clock:breeze};
function tendWick(t){
 const breath=sin(t*4.71+.81*sin(1.62*t));
 wickHeat.value=1+.117*breath+.059*sin(9.31*t+.32)+.036*cos(t*15.31);
 wickLean.value=.0085*sin(6.18*t)+.0048*sin(t*10.44)-.009*breath;
 flame.scale.y=.17*wickHeat.value;
  // Luminous centre, including the lean of the flame inside the glass.
  candleInBoat.value.set(flame.position.x+.722*wickLean.value,flame.position.y+.448*flame.scale.y,flame.position.z)
   .multiply(oil.scale).applyQuaternion(oil.quaternion).add(oil.position);
 emberHalo.material.opacity=.245+.53*wickHeat.value
}
function turnedLamp(){
 const points=[],normals=[],alloy=[],faces=[];
 function set(g,kind,m=null){
  if(m)g.applyMatrix4(m);
  const off=points.length/3,a=g.attributes;
  for(let i=0;i<a.position.count;i++){
   points.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));
   normals.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));alloy.push(kind)
  }
  if(g.index)for(let i of g.index.array)faces.push(off+i);
  else for(let i=0;i<a.position.count;i++)faces.push(off+i)
 }
 const spin=(row,kind=0,n=30)=>set(new T.LatheGeometry(row.map(p=>new T.Vector2(...p)),n),kind);
 const curve=(arr,r,kind=0,sides=6,steps=13)=>set(new T.TubeGeometry(new T.CatmullRomCurve3(arr.map(p=>new V(...p))),steps,r,sides,false),kind);
 const pin=(pos,scale,kind)=>set(new T.SphereGeometry(1,10,7),kind,new T.Matrix4().makeScale(...scale).setPosition(...pos));
 // A recessed socket sits directly on the starboard fold.
 spin([[.035,-.582],[.035,-.41],[.067,-.366],[.144,-.353],[.147,-.333],[.035,-.325]],2,18);
 // Dark rolled foot and lacquered reservoir, with two worn brass lips.
 spin([[.001,-.334],[.147,-.334],[.172,-.323],[.177,-.311],[.175,-.299],[.155,-.293],[.151,-.248],[.173,-.225],[.187,-.219],[.186,-.204],[.173,-.192],[.104,-.171],[.032,-.165],[.001,-.165]]);
 spin([[.166,-.32],[.181,-.316],[.181,-.308],[.172,-.305]],1);
 spin([[.15,-.266],[.158,-.265],[.161,-.257],[.15,-.252]],1);
 spin([[.178,-.22],[.193,-.214],[.193,-.203],[.171,-.199]],1);
 spin([[.066,-.184],[.089,-.164],[.082,-.15],[.049,-.143],[.047,-.114],[.001,-.114]],2,20);
 spin([[.032,-.136],[.039,-.131],[.038,-.124],[.03,-.121]],1,16);
 // The two rolled edges are separated by a recessed band of air slots.
 spin([[.095,.138],[.129,.155],[.154,.167],[.159,.177],[.145,.191],[.119,.202],[.102,.229],[.084,.239],[.083,.274],[.121,.291],[.118,.306],[.098,.315],[.064,.326],[.001,.326]]);
 spin([[.151,.164],[.166,.167],[.165,.176],[.146,.181]],1);
 spin([[.107,.212],[.116,.216],[.115,.223],[.101,.227]],1);
 spin([[.118,.29],[.128,.296],[.126,.303],[.116,.306]],1);
 for(let i=0;i<12;i++){
  const a=i*pi/6;
  set(new T.CylinderGeometry(.092,.099,.038,3,1,true,a,.355),0,new T.Matrix4().makeTranslation(0,.257,0))
 }
 for(let s of [-1,1]){
  curve([[s*.128,-.263,0],[s*.197,-.192,.002],[s*.205,-.038,.006],[s*.181,.104,0],[s*.138,.215,0],[s*.096,.245,0]],.0235,0,8,18);
  curve([[s*.127,-.177,.049],[s*.095,-.106,.127],[s*.014,-.018,.157],[-s*.092,.081,.094],[-s*.11,.148,.034]],.0067,2,5,15);
  pin([s*.133,.21,.016],[.034,.032,.021],2);
  pin([s*.133,.21,.032],[.017,.017,.011],1)
 }
 curve([[-.134,.205,.03],[-.16,.309,.008],[-.123,.407,-.014],[.0,.453,-.031],[.124,.402,-.015],[.16,.307,.007],[.134,.205,.03]],.012,0,7,22);
 pin([-.104,-.185,.121],[.034,.017,.028],1);
 const g=new T.BufferGeometry();
 g.setIndex(faces);
 for(let [k,a,s] of [['position',points,3],['normal',normals,3],['alloy',alloy,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));
 return mesh(oil,g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:oilUniforms,
 vertexShader:`attribute float alloy; varying float metal; varying vec3 P,N,E;
 void main(){
  P=position;metal=alloy;N=normalize(normalMatrix*normal);
  vec4 eye=modelViewMatrix*vec4(P,1.);E=-eye.xyz;gl_Position=projectionMatrix*eye;
 }`,
 fragmentShader:textureNoise+`varying vec3 P,N,E; varying float metal; uniform float heat;
 void main(){
  vec3 n=normalize(N),v=normalize(E);if(!gl_FrontFacing)n=-n;
  vec3 r=reflect(-v,n);
  float wear=grain2(vec2(P.x+.57*P.z,P.y)*vec2(66.,101.));
  float tarnish=grain2(vec2(P.x-.41*P.z,P.y)*20.+wear*.58);
  float tool=grain2(vec2(21.*P.x,319.*P.y+wear*.61));
  float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
  float old=smoothstep(.53,.86,tarnish*.81+wear*.19);
  float brass=1.-step(.36,abs(metal-1.));
  float iron=step(1.5,metal);
  vec3 metalColor=mix(vec3(.183,.071,.024),vec3(.47,.214,.051),brass);
  metalColor=mix(metalColor,vec3(.062,.027,.014),iron);
  metalColor=mix(metalColor,vec3(.021,.049,.041),old*(.45+.4*wear));
  float light=clamp(dot(n,normalize(vec3(-.43,.89,.29))),0.,1.);
  float facingFire=max(0.,-n.y*sign(P.y+.022));
  float warmth=exp(-5.3*abs(P.y+.023))*heat;
  vec3 c=metalColor*(.072+.61*light+.26*rim+.86*warmth*facingFire)*(.68+.26*wear+.25*tool);
  float edge=pow(max(0.,dot(r,normalize(vec3(-.74,.56,.35)))),13.);
  float sky=exp(-20.*abs(r.y-.58));
  float key=exp(-18.*abs(r.x-.59))+.47*exp(-31.*abs(r.x+.29));
  key+=.69*exp(-16.*abs(r.x+.82))*smoothstep(-.4,.08,r.z);
  float polish=(.45+.51*brass+.36*wear)*(1.-old*.74);
  c+=polish*(vec3(.31,.307,.25)*(edge+.53*sky)+vec3(1.,.59,.212)*key*(.33+.73*light));
  c+=vec3(.84,.34,.058)*warmth*(.029+.52*facingFire+.2*rim)*(.45+.39*wear);
  c+=vec3(.93,.45,.084)*pow(max(0.,dot(r,normalize(vec3(.11,-.93,-.21)))),8.)*warmth;
  gl_FragColor=vec4(c,1.);
 }`}),0,0,0)
}
const lampCasting=turnedLamp();
const lanternChimney=mesh(oil,new T.LatheGeometry([[.099,-.183],[.137,-.166],[.154,-.127],[.158,-.08],[.15,-.023],[.131,.066],[.112,.141],[.115,.167]].map(p=>new T.Vector2(...p)),36),
 new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:oilUniforms,
 vertexShader:`varying vec3 V,N,P;void main(){
  P=position;vec4 eye=modelViewMatrix*vec4(P,1.);N=normalMatrix*normal;V=-eye.xyz;gl_Position=projectionMatrix*eye;
 }`,
 fragmentShader:textureNoise+`varying vec3 V,N,P;uniform float heat,flutter;
 void main(){
  vec3 n=normalize(N),v=normalize(V);
  float rim=pow(1.-max(0.,dot(n,v)),2.45);
  float waviness=grain2(P.xy*vec2(91.,14.))-.5;
  float bar=exp(-29.*abs(n.x+.648+.017*waviness))+.58*exp(-41.*abs(n.x-.754));
  bar*=.52+.48*smoothstep(-.06,.11,P.y);
  vec2 delta=P.xy-vec2(flutter,-.049);
  float plume=exp(-10.32*length(delta*vec2(.98,.79)));
  float flare=exp(-24.*length(delta))*exp(-29.*min(abs(delta.x),abs(delta.y)));
  float ice=.31*pow(1.-clamp(dot(v,n),0.,1.),1.67);
  float smoke=smoothstep(.036,.149,P.y+.021*waviness);
  vec3 c=vec3(1.62,.783,.204)*plume*heat+vec3(.2,.25,.312)*rim+vec3(1.08,1.03,.791)*bar+vec3(.753,.67,.462)*flare+vec3(.094,.16,.228)*ice;
  gl_FragColor=vec4(c*(1.-.61*smoke),min(.91,.479+.29*rim+.53*bar+.36*plume+.18*smoke));
 }`}),0,0,0);
const flame=mesh(oil,new T.LatheGeometry([[0,0],[.028,.03],[.042,.17],[.04,.39],[.027,.62],[.012,.78],[0,1]].map(p=>new T.Vector2(...p)),16),
 new T.ShaderMaterial({uniforms:oilUniforms,vertexShader:`uniform float flutter;varying vec2 wick;
 void main(){vec3 p=position;wick=p.xy;p.x+=flutter*p.y*(.6+1.11*p.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec2 wick;uniform float heat;
 void main(){
  float centre=1.-smoothstep(.005,.041,abs(wick.x)+.015*wick.y);
  vec3 c=mix(vec3(.36,.42,1.),vec3(1.53,.617,.055),smoothstep(.018,.16,wick.y));
  gl_FragColor=vec4(c+heat*centre*vec3(1.3,.82,.72),1.);
 }`}),0,-.118,0);
const emberHalo=shine(oil,0,-.055,.068,0xffaf42,1.018);
tendWick(0);
// Thin contrasting folded edges and an iridescent chart on the faces nearest the viewer.
const chart=[],inkM=new T.MeshBasicMaterial({color:0xffda77,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
// Cut edges are folded strips, with a thin pale upper leaf above a darker
// return. Use the corners of the original chart so its stars stay attached.
const pageEdges=(()=>{
 const xyz=[],tone=[],idx=[];
 function lay(a,b,wing,s,kind){
  const along=b.clone().sub(a).normalize();
  const toward=wing.clone().sub(a);
  toward.addScaledVector(along,-toward.dot(along)).normalize();
  const out=along.clone().cross(toward).normalize();
  if(kind===2?out.x*s<0:out.z<0)out.negate();
  const steps=kind===0?32:48;
  const lanes=kind===0?[[0,.0005,.37],[.0039,.003,.59],[.0084,.00045,.25]]:
    [[-.0048,-.003,.66],[-.0045,.0035,1.24],[.0022,.0032,.96],[.0041,.0021,.417],[.0086,.0018,.76],[.0108,.0006,.43]];
  for(let j=0;j<=steps;j++){
   const u=j/steps,k=xyz.length/3;
   const wear=.51+.32*sin(43*u+5*s)+.169*sin(119*u+3.7);
   const curl=sin(pi*u)*(.0017+.0024*wear+.0014*sin(17*u+kind));
   const p=a.clone().lerp(b,u);
   for(let i=0;i<lanes.length;i++){
    const [across,h,v]=lanes[i];
    const corner=p.clone().addScaledVector(toward,across*(.838+.236*wear)-curl*.49)
       .addScaledVector(out,h+curl*(kind===0?.15:.58));
    xyz.push(...corner.toArray());tone.push(v*(.863+.27*wear),kind);
    if(j&&i){
     const m=k+i,prev=m-lanes.length;
     idx.push(prev-1,prev,m,m,m-1,prev-1)
    }
   }
  }
 }
 for(const s of [-1,1]){
  const low=new V(s*.661,.06,.76),top=new V(0,.93,1.63),end=new V(s*1.18,.735,.07);
  lay(low,top,end,s,0);lay(top,end,low,s,1);
  lay(end,new V(0,1.05,-1.86),new V(s*.46,.06,-.7),s,2)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('tone',new T.Float32BufferAttribute(tone,2));g.setIndex(idx);
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{heat:wickHeat,wick:candleInBoat,transmit:paperGlow},
  vertexShader:`attribute vec2 tone;varying vec3 dye;uniform float heat,transmit;uniform vec3 wick;
    void main(){
     vec3 ray=position-wick;
     float band=exp(-1.69*dot(ray,ray));
     float warmth=.15+.85*smoothstep(-.32,.52,position.x);
     vec3 pale=vec3(.887,.788,.669)*(.61+.16*abs(position.x));
     pale+=vec3(1.36,.761,.286)*band*heat*warmth*transmit;
     if(tone.y<.5)pale*=vec3(.54,.487,.403)*(.26+.72*position.y);
     else if(tone.y>1.5)pale*=.64;
     dye=tone.x*pale;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`varying vec3 dye;void main(){gl_FragColor=vec4(dye,1.);}`});
 return mesh(boat,g,m,0,0,0)
})();
// Static edges on the same object use the same transform for the whole
// voyage. Preserve their indices and normals without a per-thread draw.
function joinLines(parent,material){
 const group=parent.children.filter(o=>o.material===material&&o.geometry.type==='TubeGeometry');
 if(group.length<2)return;
 const vertices=[],normals=[],indices=[];
 for(let o of group){
  const g=o.geometry,k=vertices.length/3;
  for(let v of g.attributes.position.array)vertices.push(v);
  for(let n of g.attributes.normal.array)normals.push(n);
  for(let i of g.index.array)indices.push(i+k);
  o.removeFromParent()
 }
 const g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
 g.setAttribute("normal",new T.Float32BufferAttribute(normals,3));g.setIndex(indices);
 return mesh(parent,g,material,0,0,0)
}
const seaWhiskers=joinLines(faceFrame,mat('!#dec7aa'));

function fold(s,u,v){return new V(s*(.661*u+1.18*v),.93-.87*u-.195*v,1.63-.87*u-1.56*v+.016)}
const pen=[[-1,.33,.51],[-1,.14,.482],[-1,.36,.279],[-1,.124,.158],[1,.225,.074],[1,.117,.387],[1,.362,.455]].map(k=>fold(...k));
pen.forEach((v,i)=>{
 let g=group(boat);let gem=mesh(g,star.children[0].geometry,inkM,...v.toArray());
 gem.scale.setScalar(.059);
 if(i){
 let prev=pen[i-1],pts=i===4?[prev.toArray(),[0,.928,1.656],v.toArray()]:[prev.toArray(),v.toArray()];
 thread(g,'!#ffd987',pts,.009,8)
 }
 chart.push(g)
});
function updateInk(){
 chart.forEach((g,i)=>{
 g.visible=score>i;
 const show=i===score-1?smooth(.73,.92,time-hit):1;
 if(g.children[1])g.children[1].visible=show>.26;
 g.children[0].scale.setScalar(show*.059*(1+(i===score-1?1.76*exp(-7*abs(time-hit-.893)):0)))
 });
}
let arm=pos(group(cat),.29,.42,-.08);
toe(arm,0xf8dcbc,0,.184,0,.103,.27,.112);
toe(arm,0xffefcf,0,.419,0,.127,.15,.12);
for(let i=-1;i<=1;i++)toe(arm,0xffecd6,i*.076,.54-.031*abs(i),0,.059,.085,.078);
// The nearer ear reacts to the splash. Eyes, shoulders and seat settle in turn.
// Sample the guide on the simulation clock even if a frame has several steps.
const gaze={yaw:0,pitch:0,tilt:0,reach:0,chest:0,shift:0,listen:0,side:0,bank:0};
const guidePoint=new V();
function watch(dt){
 const c=fishClock,active=phase!=='start',n=narrow();
 const guide=active?fishPos(c.t,guidePoint):finBody.position;
 const keel=active?mix(x*n,mobile()?0:-1.82,1-smooth(0,1.44,launch)):boat.position.x;
 const dx=clamp((guide.x-keel)/Math.max(.75,2.26*n),-1,1);
 const leap=active?smooth(-.08,.66,guide.y):0;
 const age=c.t-c.last;
 const splash=active&&age>=0?exp(-4.6*age):0;
 const curious=.5+.5*sin(1.24*time+1.18*sin(.78*time));
 const interest=phase==='play'?Math.max(leap,.64*splash):0;
 const watchFish=interest*(waiting()&&paw.visible?.12:1);
 let yaw=-dx*(.055+curious*.18+.52*watchFish);
 let pitch=-.014-.11*curious+.22*watchFish-.08*splash*(c.landing?1:0);
 let reach=0,tilt=dx*(.067*curious+.114*watchFish);
 if(waiting()){
  const tap=exp(-3.1*(time-pattern.last));
  reach=smooth(1.03,1.75,clockIn)*(.44+.22*curious+(paw.visible?.25:0)+.61*tap);
  if(pattern.answer>=0)reach*=1-smooth(0,.6,time-pattern.answer);
  pitch+=.08+.14*tap;
  if(paw.visible){
   let look=clamp((pawPoint.x-W*.5)/H,-.5,.5);
   yaw=yaw*.23-.83*look;pitch=.31*(.59-pawPoint.y/H);tilt=.14*look
  }
 }else if(phase==='play'&&stage==='pier'){
  // Follow the selected token until its light lifts away from the water.
  const j=aimTag>=0?aimTag:caught[0]>caught[1]?0:1;
  const side=j*2-1,age=time-caught[j];
  const focus=aimTag>=0?1:1-smooth(.09,.58,age);
  const lift=aimTag>=0?0:smooth(0,.36,age);
  yaw=mix(yaw,-side*(.64-.31*lift),focus);
  tilt=mix(tilt,side*.153,focus);
  pitch=mix(pitch,-.125+.36*lift,focus);
 }else if(falling.visible){
  const follow=.42+.58*smooth(2.5,.8,clockIn);
  yaw=mix(yaw,-Math.atan2(falling.position.x-boat.position.x,Math.max(3,dist)),follow);
  pitch=mix(pitch,Math.atan2(falling.position.y-1.35,Math.max(4,dist)),follow);
  // A brief sideways glance, leaving a nearby collectible in focus.
  const glance=.61*watchFish*smooth(3,10,dist);
  yaw=mix(yaw,-dx*.63,glance);
  pitch=mix(pitch,.14,glance);
  tilt=.136*sin(2.28*clockIn)*follow*Math.sign(target||1)+.12*dx*glance
 }else if(phase==='end'){
  const age=time-giftAt;
  yaw=.04*cos(time*1.17);pitch=.19*smooth(0,1,age);tilt=.129*sin(time*1.37);
  reach=.94*smooth(2.12,2.83,age)*(1-smooth(3.83,4.59,age))
 }
 const g=gaze,look=1-exp(-dt*9.6),settle=1-exp(-dt*4.7);
 g.listen=mix(g.listen,splash,1-exp(-dt*32));
 g.side=mix(g.side,dx,1-exp(-dt*20));
 g.yaw=mix(g.yaw,yaw,stage==='pier'&&aimTag>=0?1-exp(-dt*17):look);
 g.pitch=mix(g.pitch,pitch,look);
 g.tilt=mix(g.tilt,tilt,settle);
 g.reach=mix(g.reach,reach,1-exp(-dt*8));
 g.chest=mix(g.chest,g.yaw,settle);
 g.shift=mix(g.shift,g.chest,1-exp(-dt*3.2));
 g.bank=mix(g.bank,clamp(vel*.10,-1,1),1-exp(-dt*6.2));
}
function liftPaw(pulse){
 breeze.value=time;
 let {yaw,pitch,tilt,reach}=gaze,breath=sin(time*2.63+.34*sin(time*1.06));
 reach=clamp(reach+.36*pulse);
 arm.rotation.z=mix(-2.93,-.31,reach)+.15*pulse;
 arm.rotation.x=mix(-.23,-.63,reach)-.73*pulse;
 arm.position.x=.19+.094*reach;arm.position.y=.42+.211*reach;
 arm.scale.y=1+.13*reach;
 for(let i=0;i<2;i++){
  let a=time*1.51+i*21.4+.4*sin(time*1.31),ear=alertEars[i];
  let turn=.18*(i?1:-1)*Math.pow(Math.max(0,cos(a)),22)*sin(a*9)+.12*pulse;
  const near=clamp((i?1:-1)*gaze.side);
  turn+=(i?-1:1)*(.035+.193*near)*gaze.listen;
  turn+=.034*sin(time*3.6+i*2.83)+.125*yaw;
  ear.rotation.z=turn;ear.position.x=1.247*sin(turn);ear.position.y=-(i?.32:-.32)*sin(turn)
 }
 // Keep the hips planted. The neck levels against the hull, the chest follows.
 const balance=.036*gaze.bank-.42*boat.rotation.z;
 cat.rotation.set(.016*breath-.045*pulse-.26*boat.rotation.x,
  .245*gaze.chest-.048*reach,.016*sin(time*1.62)+.17*tilt+balance+.066*gaze.shift);
 cat.scale.set(1-.009*breath,1+.018*breath,1-.008*breath);
 // Rotate both shells about the seat while leaning to watch the guide.
 const lean=.037*reach+.064*gaze.shift-.009*breath;
 backCoat.rotation.z=haunch.rotation.z=lean;
 backCoat.position.set(.14*sin(lean),.14*(1-cos(lean)),0);
 haunch.position.set(-.24*sin(lean),.14+.24*cos(lean),0);
 nape.rotation.set(pitch+.015*breath-.126*pulse-.45*boat.rotation.x,
  yaw-.085*gaze.chest,tilt-.062*reach-.38*boat.rotation.z-.045*gaze.bank,'YXZ');
 nape.position.y=.724+.009*breath+.019*reach+.016*abs(yaw)-.014*abs(gaze.bank);
 tendWick(time)
}
