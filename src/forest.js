// Shape families for the islands. One copy of each fir mesh, reused with different transforms.
let seedShore=313;
const pick=()=>((seedShore=seedShore*16807%2147483647)/2147483647);
const textureNoise=`
float hash2(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float grain2(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),u.x),mix(hash2(i+vec2(0.,1.)),hash2(i+1.),u.x),u.y);}
`;
function vertexGeometry(p,c){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g
}
// Each crown is an independent set of whorls. Near and distant versions
// share their seeds, branch lengths and snow lines, including the bent leader.
function pineGeometry(seed,close=false){
 const p=[],normal=[],shade=[],index=[];
 const v=(x,y,z)=>new T.Vector3(x,y,z),up=v(0,1,0);
 const put=(a,b,k,l,t)=>{
  p.push(a.x,a.y,a.z);normal.push(b.x,b.y,b.z);shade.push(k,l,t);return p.length/3-1
 };
 const quad=(a,b,c,d)=>index.push(a,b,c,b,d,c);
 let state=seed*3751+86;
 const rand=()=>((state=state*16807%2147483647)/2147483647);
 function trunk(y){
  const dx=(.009*sin(9*y+seed)+.005*sin(18*y+seed)+.037*cos(seed*4)*y)*y;
  return v(dx,y,.014*sin(11*y+seed)*y)
 }
 function wood(path,r,h,m,n){
  let side=v(1,0,0);
  for(let i=0;i<=m;i++){
   let a=i/m,o=path(a),axis=path(a+.006).sub(path(a-.006)).normalize();
   if(Math.abs(axis.dot(side))>.95)side=v(0,0,1);
   let along=axis.clone().cross(side).normalize();side=along.clone().cross(axis).normalize();
   for(let j=0;j<=n;j++){
    let t=2*pi*j/n,d=side.clone().multiplyScalar(cos(t)).addScaledVector(along,sin(t));
    let rad=mix(r,h,a)*(1.+.076*cos(5*t+2*a)+.043*sin(3*t-9*a));
    const id=put(o.clone().addScaledVector(d,rad),d,-1,.65+.32*cos(t*7+seed),a);
    if(j&&i)quad(id-n-2,id-n-1,id-1,id)
   }
  }
 }
 wood(trunk,.024,.0014,close?14:7,close?9:5);
 const tiers=[.163,.294,.451,.571,.684,.768,.862,.93,.982];
 for(let row=0;row<tiers.length;row++){
  const base=tiers[row]+.019*sin(seed*4+row*5),count=[6,5,6,5,5,5,4,4,3][row];
  for(let j=0;j<count;j++){
   const ang=(j+.31*rand())*pi*2/count+row*2.49+seed;
   const F=v(cos(ang),0,sin(ang)),S=v(-sin(ang),0,cos(ang));
   const y=base+(.119*rand()-.052)*(1.08-.89*base);
   const widthFactor=(.82+.351*rand())*(.86+.152*sin(seed*2+row*2+j));
   let len=(1.065-y)**.733*widthFactor*(.328+.083*rand());
   if(row===0)len*=.88; if(row>2&&row<8&&j===row%count)len*=.58;
   const lift=(.039+.068*rand())*len;
   const tip=(.174+.268*rand())*len,lean=(rand()-.5)*.53;
   const phase=rand()*6.28,patch=rand(),branch=trunk(y);
   const load=.012+.085*len;
   const start=.006+.17*rand(),stop=.88+.11*rand();
   const exposure=.68+.39*rand();
   function joint(t){
    let bend=lean*t*t+.038*sin(6*t+phase)*t;
    let level=lift*sin(pi*t)-tip*(.31*t+.69*t*t)+.018*t*cos(6*t+phase)+.019*t*y+(.018+.017*y)*t**7;
    return branch.clone().addScaledVector(F,t*len).addScaledVector(S,len*bend).addScaledVector(up,level)
   }
   if(close&&row<5)wood(joint,.0071,.0015,3,4);
   // Side shoots leave the branch at different angles. Each spray
   // ends in many tapering needles, with sky visible between them.
   function sprig(x,z,side,reach,dip,breadth,light,detail){
    let dir=F.clone().addScaledVector(S,z).normalize();
    let across=v(-dir.z,0,dir.x);
    let root=joint(x).addScaledVector(S,side);
    let steps=detail?(row<5?3:2):reach<.146?1:2,lastL,lastR,lastMid;
    for(let i=0;i<=steps;i++){
     let t=i/steps,a=t*5+phase+side*71;
     let mid=root.clone().addScaledVector(dir,t*reach).addScaledVector(up,-dip*(.27*t+.73*t*t)+.006*sin(t*pi));
     let w=(detail?1.0:1.37)*breadth*(.66+.38*sin(t*pi))*(1-.94*t*t),b=.58+.42*t;
     let N=up.clone().addScaledVector(dir,.36+t).normalize();
     let t0=put(mid,N,0,(.39+.32*t)*light,t),edges=[];
     for(let sign of [-1,1]){
      let lateral=sign*w*(1.+.24*cos(a*4+sign));
      let axis=N.clone().addScaledVector(across,sign*1.07).normalize();
      let edge=mid.clone().addScaledVector(across,lateral).addScaledVector(up,-w*.56);
      let k=put(edge,axis,0,light*(.43+.41*t),b);
      if(i){
       let last=sign===1?lastR:lastL;
       quad(lastMid,last,t0,k);
       let count=detail&&i===steps?2:1;
       for(let b=0;b<count;b++){
        const f=(b+.26)/count;
        const l=mid.clone().lerp(edge,.38+.53*f);
        const sprout=l.clone().addScaledVector(dir,reach*(.177+.061*sin(7*a+f*3.12))).addScaledVector(across,sign*(.48+f*.47)*breadth);
        sprout.y-=breadth*(.42+.69*f+.49*sin(11*a+4*f));
        const tip=put(sprout,axis,0,light*(.71+.39*cos(a*2+sign+f)),1.);
        if(b===0)index.push(last,k,tip);
        else{
         const one=put(l,N,0,.34*light,.17);
         const two=put(l.addScaledVector(dir,reach*.059),axis,0,.58*light,.53);
         index.push(one,two,tip)
        }
       }
      }
      edges.push(k)
     }
     lastL=edges[0];lastR=edges[1];lastMid=t0
    }
   }
   let span=.021+.317*len;
   sprig(.11,0,0,len*.94,tip+.007,.126*len+.003,exposure,close);
   let offshoots=close?(row<6?3:2):1;
   for(let i=0;i<offshoots;i++)for(let sign of [-1,1]){
    let u=(close?.113:.315)+.637*i/offshoots+.062*sin(3*i+phase+sign);
    let a=phase+3.64*i+sign;
    sprig(u,sign*(1.12-.38*u+.33*cos(a)),0,span*(1.17-.53*u+.114*sin(a)),(.016+.202*len)*(.84+.21*sin(2*a)+.24*u),(.005+.104*len)*(1.16-.57*u),exposure*(.76+.18*cos(a)),close)
   }
   if(patch<.095&&row<6)continue;
   // A shared ridge curves towards the tip. Snow gathers over the two
   // sides irregularly. Keep pockets of dark green in between the lobes.
   function mantle(steps,sides,lo,hi,offset,sweep,wide,deep,chip=false){
    let apex;
    for(let i=0;i<=steps;i++){
     const t=.5-.5*cos(pi*i/steps),x=mix(lo,hi,t);
     const pad=Math.pow(Math.max(0,sin(pi*t)),chip?.42:.38);
     const centre=joint(x).addScaledVector(S,offset+sweep*t);
     const r=(.71+.36*pad)*deep;
     let w=wide*pad*(1.08-.28*t);
     const tip=i===0||i===steps;
     let base=p.length/3;
     for(let k=0;k<=(tip?0:sides);k++){
      const a=tip?0:(k/sides-.5)*4.9,b=sin(a),h=cos(a);
      let lobe=.144*sin(17*x+phase+2*b)+.089*cos(9*x-3*b+phase)+.095*sin(31*x+1.36*b);
      let drop=b*b*b*b*(.23+.77*(.5+.5*sin(23*x+3*b+phase))**3);
      const Y=(.35+.86*h)*r*pad-drop*.68*r*pad;
      const height=Y+lobe*r+.009*sin(x*pi)-.009*t**5-.002;
      const o=centre.clone().addScaledVector(S,(1+lobe)*w*b).addScaledVector(up,height);
      const n=up.clone().multiplyScalar(tip?.45:h).addScaledVector(S,b*(.74+.21*t)).addScaledVector(F,.17+.14*t+1.34*t**6-1.22*(1-t)**4+.18*sin(x*21+phase+b)).normalize();
      const ice=(.565+.41*t+.23*y)*(.94+lobe*.35)*exposure;
      let id=put(o,n,chip?2:1,ice,.79+.21*h);
      if(k){
       if(i===1)index.push(apex,id-1,id);
       else quad(id-sides-2,id-sides-1,id-1,id)
      }
     }
     if(i===0)apex=base;
     if(i===steps)for(let k=0;k<sides;k++)index.push(base-sides-1+k,base-sides+k,base);
    }
   }
   let w=.004+len*(.203+.041*sin(phase));
   mantle(close?(row<4?9:7):4,close?6:3,start,stop,0,0,w,load*(.478+.346*patch));
   if(close){
    for(let side of [-1,1]){
     let a=phase+side*1.46,t=.18+.109*sin(a);
     if(row<7&&patch>.146){
      mantle(4,3,t,t+.31+.078*sin(a*2),side*w*.45,side*w*(.98+.21*sin(a)),w*.53,load*.42,true)
     }
     if(len>.105&&cos(phase+side*2.9)>-.72){
      let edge=.59+.13*cos(2.37*a),size=.69+.28*sin(a*2.4);
      mantle(3,3,edge-.028,Math.min(.963,edge+.206*size),side*w*.66,side*w*.51,w*.364*size,load*.418*size,true);
     }
    }
    if(patch>.31&&len>.088){
     mantle(3,3,stop-.096,stop+.032,.09*w*sin(phase),-.25*w*cos(phase),w*.31,load*.37,true)
    }
   }
  }
 }
 const g=new T.BufferGeometry();
 for(let [name,data] of [['position',p],['normal',normal],['color',shade]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
 g.setIndex(index);return g
}
const woods=[pineGeometry(1),pineGeometry(2),pineGeometry(3)];
const closeTrees=[];
const closeFirs=woods.map((_,i)=>pineGeometry(i+1,true));
// Frozen start of the original coast sequence. Changing needles cannot
// rearrange the harbour or resample the cat's coat.
seedShore=93555124;
function firMaterial(detail){
 return new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,defines:detail?{CLOSE_FIR:1}:{},
 uniforms:{night:water.uniforms.t},
 vertexShader:`varying vec3 C,P;varying float depth,snow;
 uniform float night;
 void main(){
  #ifdef USE_INSTANCING
  mat4 tree=modelMatrix*instanceMatrix;
  #else
  mat4 tree=modelMatrix;
  #endif
  vec4 root=tree[3];
  vec3 pt=position;
  float sway=sin(night*.83+root.x*.716+position.y*4.)+.34*cos(1.74*night+root.x+position.z*13.);
  pt.x+=sway*(.0027*pt.y*pt.y+.0032*length(pt.xz));
  vec4 worldPos=tree*vec4(pt,1.);
  vec4 loc=viewMatrix*worldPos;
  vec3 n=normalize(mat3(tree)*normal);
  vec3 world=worldPos.xyz;
  vec3 view=normalize(cameraPosition-world);
  vec3 moon=normalize(vec3(-.41,.78,.34));
  float light=max(0.,dot(n,moon));
  float rim=1.-min(1.,abs(dot(n,view)));
  float top=max(0.,n.y),height=smoothstep(.03,.91,pt.y);
  vec3 edge=normalize(vec3(-sign(root.x)*.78,.44,-.51));
  float glint=max(0.,dot(n,edge));
  float back=pow(glint,5.)*(.34+.96*rim);
  float air=smoothstep(.006,.098,length(pt.xz)+.041*height);
  vec3 amber=vec3(.919,.629,.298);
  if(color.r<-.5){
   float face=.25+.75*max(0.,dot(n,normalize(vec3(-sign(root.x),.0,.48))));
   C=(vec3(.024,.013,.011)+vec3(.066,.028,.006)*face)*color.g+vec3(.023,.045,.064)*light;
   C*=.41+.59*(.5+.5*cos(39.*position.y));
  }else if(color.r<.5){
   vec3 cold=vec3(.001,.004,.006)+vec3(.019,.042,.039)*light*light;
   C=cold*(.55+.69*color.b)*color.g*(.55+.62*air);
   C+=vec3(.133,.149,.122)*back*color.b*color.g;
   C+=amber*color.b*max(0.,1.-pt.y*3.)*glint*glint*.055;
  }else{
   vec3 cool=vec3(.008,.018,.039)+vec3(.046,.078,.142)*top;
   vec3 ice=cool+vec3(.145,.244,.391)*light*light;
   ice+=vec3(.06,.088,.127)*rim*rim*light+vec3(.217,.337,.475)*pow(glint,3.);
   ice+=vec3(.867,.797,.656)*back*(.416+.789*height);
   C=ice*color.b*color.g*(.46+.573*air);C=C/(1.+.59*C);
   if(color.r>1.5)C+=vec3(.055,.082,.111)*color.g*(.27+.73*rim);
   C+=amber*(.056*glint+.071*back)*smoothstep(.04,.8,height);
  }
  P=position;snow=color.r;depth=-loc.z;
  gl_Position=projectionMatrix*loc;
 }`,fragmentShader:textureNoise+`
 varying vec3 C,P;varying float depth,snow;
 void main(){
  vec3 col=C;
  #ifdef CLOSE_FIR
  vec2 p=P.xy+P.z*vec2(.46,.29);
  if(snow<-.5){
   float bark=grain2(vec2(atan(P.x,P.z)*5.2,P.y*10.));
   col*=.61+.75*bark;
  }else{
   float r=grain2(p*vec2(79.,115.));
   float grit=grain2(p*vec2(338.,237.)+r);
   col*=.73+.345*r+.198*grit;
   col+=vec3(.052,.079,.096)*snow*smoothstep(.764,.944,grit)*r;
  }
  #endif
  float fog=smoothstep(14.,48.,depth);
  // Deep blue gaps under the branches, pale light on the upper faces.
  col*=mix(vec3(.54,.63,.68),vec3(1.05,1.12,1.14),smoothstep(.011,.132,col.g));
  gl_FragColor=vec4(mix(col,vec3(.012,.034,.061),fog*.86),1.);
 }`})
}
const woodland=firMaterial(false),pineNeedles=firMaterial(true);
const porchFirs=[];
function snowPine(parent,x,y,z,h){
 let trunk=cyl(parent,'#412a23',x,y+h*.43,z,h*.003,h*.86,h*.011,7);
 let detailed=parent.isScene&&z>-5&&Math.abs(x)<9.3;
 let fine=detailed||parent.userData.z!==undefined&&h>4.75;
 let o=mesh(parent,(fine?closeFirs:woods)[Math.floor(pick()*3)],fine?pineNeedles:woodland,x,y,z);
 if(detailed)porchFirs.push([o,trunk]);
 if(fine&&!detailed)closeTrees.push([o,closeFirs.indexOf(o.geometry)]);
 o.scale.set(h*(.93+pick()*.34),h,h);o.rotation.y=pick()*pi*2;
 return o
}
// Local-space grain continues across batched meshes. Stronger warm bounce near the quay.
// Eight cuts of the same cedar, sawn once on load. U wraps along a length,
// V crosses a board. Use mipmaps so the knots disappear gradually at sea.
function millCedar(){
 const w=768,h=512,px=new Uint8Array(w*h*4),tau=2*pi;
 let key=77903;const rand=()=>((key=key*16807%2147483647)/2147483647);
 let bits=Float32Array.from({length:4096},()=>rand()-.5);
 const line=(v,seed)=>{let j=Math.floor(v),t=v-j;return mix(bits[(seed+j)&4095],bits[(seed+j+1)&4095],t*t*(3-2*t))};
 for(let cut=0;cut<8;cut++){
  let phase=tau*rand(),knot=.17+.66*rand(),centre=.21+.57*rand(),rad=.076+.091*rand(),split=.1+.83*rand();
  for(let i=0;i<w;i++){
   let x=i/w,a=tau*x,bend=.026*cos(a+phase)+.027*sin(a*2+phase)+.011*sin(a*5-phase)+.004*cos(a*14);
   let dx=6.09*(x-knot),swirl=exp(-11*dx*dx);
   let fleck=sin(3*a+phase)*.021+.015*sin(9*a+phase)+.006*cos(20*a);
   for(let j=0;j<64;j++){
    let v=(j+.5)/64,dy=v-centre+.37*bend,e=Math.sqrt(dx*dx+dy*dy),r=e/rad;
    let y=v+1.62*bend+fleck*(v-.5)+swirl*dy*exp(-29*dy*dy)*1.42;
    let figure=y*8.3+line(y*5,cut*123)*.82+.27*sin(8*y+a)+.079*cos(a*7+y*7);
    let growth=Math.max(0,cos(tau*figure)),fibre=line(y*72+.16*sin(a*7),cut*341);
    let vein=line(figure*2.2,cut*711),ray=line(figure*.37,cut*119);
    let burr=Math.max(0,1-abs(y-split-.004*sin(11*a))*105)*Math.max(0,sin(a*3+phase));
    let pit=exp(-r*r*.85),knotLine=sin(18*r+7*dy+fibre);
    let shade=.552+.193*ray+.25*vein+.21*fibre-.178*growth**4-.42*burr
              +pit*(.214*knotLine-.39)+.085*(rand()-.5);
    let idx=((cut*64+j)*w+i)*4;
    px[idx]=Math.min(255,Math.max(3,shade*255));
    px[idx+1]=Math.min(255,Math.max(0,128+119*(vein+fibre*.61+ray*.4)));
    px[idx+2]=Math.min(255,Math.max(0,128+120*ray+61*fibre+25*rand()));
    // The fourth channel carries earlywood/latewood relief and small
    // weathered chips. Periodic along each plank, stable as the camera moves.
    let pores=.29*line(y*12,cut*163+Math.floor(9*x))+.28*line(i*.034,cut*733+Math.floor(j*.29));
    px[idx+3]=Math.min(255,Math.max(0,(.57+.26*vein-.34*growth**3-.21*pit+pores-.25*burr)*255));
   }
  }
 }
 const map=new T.DataTexture(px,w,h,T.RGBAFormat);
 map.wrapS=T.RepeatWrapping;map.generateMipmaps=true;map.magFilter=T.LinearFilter;
 map.minFilter=T.LinearMipmapLinearFilter;map.anisotropy=2;map.needsUpdate=true;
 return map
}
const cedar=millCedar();
// Hand-planed stock. Each arris is worn by a different amount along
// the beam. Keep the sawn faces planar and the end grain perpendicular.
function easedStock(size,id){
 const d=size[1]>size[0]?1:0,u=(d+1)%3,v=(d+2)%3;
 const L=size[d],b=size[u],h=size[v],thin=Math.min(b,h);
 const count= L>thin*6?5:3;
 const seed=id*41.315;
 const points=[],indices=[];
 for(let j=0;j<=count;j++){
  const x=j/count,ends=Math.pow(Math.abs(2*x-1),3);
  const scale=thin*(.132+.039*ends);
  for(let k=0;k<4;k++){
   const p=k*1.57+seed;
   const wear=.98+.27*sin(p+4.15*x)+.27*cos(2*p+14*x);
   const nick=k===id%4&&j===1+(id%(count-1))?.59:0;
   let radius=scale*(wear+nick);
   const X=k===1||k===2?1:-1,Y=k<2?-1:1;
   for(let i=0;i<2;i++){
    const top=(i+k)%2===1,r=radius*(top?.98:1.04);
    const val=[0,0,0];val[d]=x-.5;
    val[u]=X*(.5-(top?r:.049*r)/b);
    val[v]=Y*(.5-(top?.049*r:r)/h);
    points.push(val)
   }
  }
 }
 for(let j=0;j<count;j++)for(let k=0;k<8;k++){
  let a=j*8+k,b=j*8+((k+1)%8);
  indices.push(a,b,a+8,b,b+8,a+8)
 }
 const e=count*8;
 for(let j=1;j<7;j++)indices.push(0,j+1,j,e,e+j,e+j+1);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(indices.flatMap(i=>points[i]),3));
 g.computeVertexNormals();return g
}
// Bake coordinates before transforms and batching. A diagonal brace keeps
// its own fibres. The local normal chooses the right across-axis on returns.
function cutPlank(data,g,o,id,size,vertical=false){
 const a=g.attributes.sawn||g.attributes.position,n=g.attributes.normal;
 if(!size){for(let i=0;i<a.count;i++)data.push(0,0,0,0);return}
 const axis=vertical?1:size[2]>Math.max(size[0],size[1])?2:size[0]>size[1]?0:1;
 const u=(axis+1)%3,v=(axis+2)%3,scale=o.scale.toArray();
 const offset=(id*.61803398875)%1,cut=1+Math.floor(((id*.75487766)%1)*8);
 for(let i=0;i<a.count;i++){
  let k=i*3,c=abs(n.array[k+v])>=abs(n.array[k+u])?u:v;
  let along=a.array[k+axis]*scale[axis],across=a.array[k+c]*scale[c]/size[c];
  let length=Math.max(size[u],size[v],size[axis]*.046);
  // Negative W identifies an actual crosscut. The two in-plane
  // coordinates now describe radial growth rather than the side fibres.
  if(abs(n.array[k+axis])>.9985){
   data.push(a.array[k+u]*scale[u]/size[u],a.array[k+v]*scale[v]/size[v],cut,-1-offset)
  }else data.push(along/(9.8*length)+offset,across,cut,offset)
 }
}
const plankGLSL=`
 uniform sampler2D cedar;
 varying vec4 cut;
 vec3 readCedar(){
  vec2 sampleAt=vec2(cut.x,(cut.z-.5+clamp(cut.y,-.5,.5)*.892)*.125);
  vec4 raw=texture2D(cedar,sampleAt);
  float width=clamp(fwidth(cut.y),.009,.52);
  float edge=abs(cut.y);
  if(cut.w<0.){
   vec2 radial=cut.xy+vec2(.163+.13*sin(cut.z),.079*cos(cut.z));
   float d=length(radial*vec2(1.,.813))+.031*(raw.g-.5);
   float line=cos(61.*d+cut.z)*max(0.,1.-6.6*width);
   float split=abs(radial.x+.237*radial.y+.016*raw.b);
   float rip=1.-smoothstep(.003,.024+.3*width,split);
   return vec3((.79+.142*line+.28*(raw.r-.5))*(1.-.59*rip*smoothstep(.16,.42,radial.y)),.064,.38);
  }
  float hair=.024*(raw.g-.5)+.033*(raw.a-.52);
  float crack=smoothstep(.47-width*.33,.51+width*.26,edge+hair);
  float arc=abs(edge-.425+hair+.014*(raw.r-.48));
  float polish=(1.-smoothstep(.003,.072+width*.42,arc))*(.26+.88*raw.g);
  float worn=polish*smoothstep(.074,.747,raw.a)*max(0.,1.-1.67*width);
  float stain=clamp(.064+raw.r*1.94,.167,1.81)*(.85+.32*cut.w);
  stain*=.83+.31*raw.a+.075*raw.g;
  return vec3(stain*(1.-.66*crack),worn*(.44+1.35*raw.b),raw.b);
 }
`;

const finishWood=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,
 vertexShader:`varying vec3 C,P,N;varying float D;
 #ifdef HARBOR
 attribute vec4 lumber;varying vec4 cut;attribute vec2 elevation;varying vec2 facade;
 #endif
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);P=position;C=color;N=normal;D=-p.z;
 #ifdef HARBOR
 cut=lumber;facade=elevation;
 #endif
 gl_Position=projectionMatrix*p;}`,
 fragmentShader:textureNoise+`
 varying vec3 C,P,N;varying float D;
 #ifdef HARBOR
 `+plankGLSL+`
 varying vec2 facade;
 uniform vec4 festivalLight[3];
 uniform vec3 festivalHue[3];
 uniform mat4 moonView;
 uniform vec4 watersideLights[4],sillFrames[4];uniform float homeGlow,doorTime,sillTime,catAtSill;
 uniform sampler2D shadeMap;
 float litByMoon(vec3 p,vec3 n){
  vec3 v=(moonView*vec4(p+n*.012,1.)).xyz*.5+.5;
  float shade=0.;
  vec2 o=vec2(.74,.68);
  for(int j=0;j<6;j++){
   float z=texture2D(shadeMap,v.xy+o*(.00039+.000223*float(j))).r;
   shade+=smoothstep(-.00044,.00013,z-v.z+.00024);
   o=mat2(-.737,.676,-.676,-.737)*o;
  }
  return shade/6.;
 }
 #endif
 void main(){
 vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
 vec2 p=vec2(P.x+.81*P.z,P.y);
 float boards=grain2(6.*p);
 float f=grain2(vec2(4.*p.x,105.*p.y+boards*2.));
 float g=hash2(floor(p*360.));
 float moon=max(0.,dot(n,normalize(vec3(-.48,1.,.33))));
 float snow=step(.42,C.b);
 vec3 c=vec3(0.);
 float grain=grain2(vec2(p.x*97.,p.y*4.1+boards*.6));
 #ifdef HARBOR
 bool baseFinish=facade.x<=4.9&&(snow>.5||cut.z<=.5);
 #else
 bool baseFinish=snow>.5||C.b<=C.r;
 #endif
 if(baseFinish){
 float light=.107+.54*moon;
 float nearby=length(vec2(abs(P.x)-4.21,P.z-.7));
 
 light*=.86+.14*grain2(p*2.85);
 float d=length(P.xy-vec2(0.,1.25));
 float pool=exp(-.57*d)+.85*exp(-1.7*abs(P.y-1.48))*smoothstep(-.4,1.6,P.z);
 float textureShade=.47+.33*f+.28*boards+.09*g+.27*(grain-.5);
 light+=snow*.23*pow(max(0.,1.-abs(n.z)),8.)*grain;
 light*=.76+.24*smoothstep(.16,.43,P.y);
 c=C*mix(vec3(.49,.445,.41),vec3(.54,.71,.88),snow)*(light*textureShade);
 c+=C*vec3(.46,.195,.063)*pool*(.24+.68*max(n.z,0.));
 c+=vec3(.004,.013,.028)*(.42+.79*moon);
 c+=vec3(.111,.064,.022)*exp(-nearby*1.71)*smoothstep(.02,1.,P.y);
 c+=vec3(.009,.016,.031)*g*g*max(0.,n.y);
 if(C.b>.2&&C.g>.18)c*=.68+.32*grain2(1.85*P.xz);
 if(C.b>.2&&C.g>.18)c+=vec3(.014,.033,.043)*grain2(P.xz*23.);
 c+=C*vec3(.36,.23,.13)*pow(max(0.,n.y),3.)*grain2(21.*P.xz);
 c*=.68+.32*smoothstep(.04,.61,P.y);
 if(snow>.5){
  float m=grain2(P.xz*9.+P.y)+grain2(P.xz*29.-P.y)*.31;
  float back=pow(1.-abs(n.z),2.);
  vec3 ice=vec3(.043,.085,.14)+vec3(.21,.273,.355)*(.24+.76*moon)*(.57+.41*m);
  ice+=vec3(.066,.119,.169)*back*moon+vec3(.068,.059,.043)*g*g*g;
  ice+=vec3(.292,.133,.037)*exp(-1.51*nearby);
  // In shadow on the lee side of the bank, warm by the lantern.
  if(C.r<.34&&C.b<.53)ice*=.39+.31*smoothstep(2.7,4.85,length(P.xz));
  c=mix(c,ice,.73)*(.32+.68*smoothstep(.08,.74,P.y));
  c*=.56+.43*moon+.23*back;
  c+=vec3(.027,.056,.081)*pow(g,16.0)*moon;
 }else{
  c*=.66+.22*grain2(1.87*p);
  c*=.78+.22*smoothstep(.09,.5,P.y);
  float knots=sin(195.*p.x+4.1*boards+f*2.32);
  c*=.98+.069*knots;
  c+=vec3(.186,.089,.035)*pool*pow(max(n.y,0.),3.)*grain;
  c+=vec3(.047,.029,.016)*max(n.x,0.)*grain;
  c+=C*vec3(.137,.065,.031)*pow(abs(n.x),3.);
 }
 if(C.b<.54 && C.b>.115){
  float edgeLight=.4+.5*grain2(vec2(P.x*.85,P.z*.79));
  c*=edgeLight*(.64+.17*moon);
 }
 }
 #ifdef HARBOR
 float exposed=litByMoon(P,n);
 float key=max(0.,dot(n,normalize(vec3(-.54,.803,.341))));
 float bounce=exp(-1.34*length(P-vec3(-2.51,6.22,-.64)));
 vec3 gold=vec3(1.,.464,.123);
 float sheen=pow(max(0.,dot(n,normalize(vec3(-.48,.81,.39)+vec3(0.,.05,.99)))),14.);
 if(baseFinish){
 c*=.66+.38*exposed;
 c+=vec3(.128,.197,.288)*C*key*exposed*(.55+.47*grain);
 c+=gold*bounce*(.63+.23*grain)*(.26+.74*abs(n.y));
 c+=vec3(.12,.16,.22)*sheen*exposed*grain*(.25+.75*snow);
 }
 // Amber pools in the eaves. Lanterns sit below the fresh, cooler snow.
 // Use the actual, rotated panes. Measure from a short band of light
 // instead of painting independent hotspots into the old rock ledge.
 float sq=100.;int closestWindow=0;
 for(int j=0;j<4;j++){
  vec4 lampAt=watersideLights[j];
  vec3 q=abs(P-lampAt.xyz);
  q.x=max(0.,q.x-.76*lampAt.w);
  q.y=max(0.,q.y-.126);
  float gap=dot(q,q);if(gap<sq){closestWindow=j;sq=gap;}
 }
 float pool2=exp(-2.96*sqrt(sq));
 if(baseFinish){
 c+=gold*(.078+.22*C)*pool2;
 c+=gold*exp(-2.72*length(vec3(abs(P.x)-1.46,P.y-1.06,P.z-1.87)))*.19;
 c+=vec3(.121,.169,.205)*(snow*exposed)*(.18+.82*key)*(.25+.53*f);
 }
 if(facade.x>4.9){
  float quartz=grain2(vec2(P.x*83.+P.z*53.,P.y*107.));
  float ridges=grain2((P.xz+.6*P.y)*9.);
  float lamp=exp(-3.16*length(vec2(abs(P.x)-1.49,P.z-1.894)));
  float interior=min(1.,pool2*2.91);
  float luma=(.63*interior+.37*lamp)*(.31+.69*max(0.,n.y));
  if(facade.x<5.5){
   float high=smoothstep(-.44,.93,n.y);
   c=mix(vec3(.023,.045,.084),vec3(.225,.337,.509),high)*(.63+.47*exposed);
   c+=vec3(.165,.226,.271)*key*(.26+.74*exposed);
   c+=vec3(.884,.418,.113)*luma;
   c+=vec3(.16,.22,.36)*sheen*(.25+.75*quartz);
   c*=.831+.14*quartz+.125*ridges;
  }else{
   float vein=grain2(vec2(4.*P.x+1.3*P.z,33.*P.y-4.7*P.x+ridges*1.43));
   float split=smoothstep(.53,.91,vein);
   c=vec3(.028,.042,.066)*(.31+.66*key+.27*exposed);
   c*=.46+.57*vein+.33*quartz+.16*ridges;
   c+=vec3(.025,.036,.055)*split*(.41+.59*key);
   c+=vec3(.222,.132,.063)*luma*(.6+.31*vein);
   c+=vec3(.074,.132,.178)*sheen*quartz;
  }
  c*=facade.y;
 }else if(snow>.5){
  float top=smoothstep(-.59,.81,n.y);
  float crust=grain2((P.xy+.33*P.z)*15.3);
  vec3 blues=mix(vec3(.034,.056,.094),vec3(.236,.344,.497),top);
  blues+=vec3(.117,.161,.197)*moon;
  blues*=.64+.36*exposed;
  blues+=vec3(.31,.155,.058)*pool2;
  blues+=vec3(.096,.149,.192)*sheen*(.54+.46*crust);
  float lace=grain2(P.xy*39.+P.z*29.);
  float fold=grain2(P.xz*8.4+P.y*3.);
  vec3 snowLight=blues*(.72+.18*crust+.085*grain+.115*fold);
  float rim=pow(max(0.,1.-abs(n.z)),3.);
  snowLight+=vec3(.053,.082,.122)*rim*key*(.46+.54*lace);
  snowLight+=vec3(.076,.044,.018)*max(0.,-n.y)*(.35+.65*lace);
  c=mix(c,snowLight,.78);
 }else if(cut.z>.5){
  // Local light of the two tall windows and the small loft window. The
  // lintel and verge boards shelter the cladding from both snow and light.
  vec3 timber=readCedar();
  vec2 gable=vec2(abs(facade.x),facade.y);
  float lowBank=step(.16,P.z)*step(.87,abs(P.x));
  vec2 dw=max(vec2(0.),abs(gable-vec2(0.,.48-.032*lowBank))-vec2(.267,.167)-.02*lowBank);
  vec2 dg=max(vec2(0.),abs(gable-vec2(0.,1.316))-vec2(.097,.14));
  float candle=exp(-length(dw*vec2(13.,10.)))+.83*exp(-10.4*length(dg));
  float eave=smoothstep(-.153,.26,2.-gable.y-gable.x*2.);
  float under=1.-.53*exp(-23.*abs(gable.y-.826));
  float facing=max(0.,n.z);
  float silver=clamp(.29*timber.z+.24*(1.-candle)+.1*grain,0.,.61);
  float ring=clamp(1.+(timber.x-.97)*1.47,.095,1.94);
  vec3 patina=mix(C,vec3(dot(C,vec3(.31,.55,.14)))*vec3(1.19,1.05,1.015),silver*.71);
  vec3 stain=patina*ring*(.676+.71*timber.z);
  vec3 keyLight=vec3(.196,.233,.34)*(.47+.79*key+.26*exposed);
  vec3 lantern=vec3(.96,.704,.445)*(.142+.88*candle+.41*pool2);
  c=(stain*(keyLight+lantern)+vec3(.0025,.005,.011))*(.64+.36*facing);
  c+=vec3(.026,.013,.004)*candle*(.25+.75*timber.x);
  c+=timber.y*(vec3(.019,.022,.034)*(.58+.87*key)+vec3(.067,.033,.012)*(.26+candle));
  c+=vec3(.088,.078,.068)*max(0.,n.y)*(.36+.65*timber.z)*(.27+exposed*.44+candle*.73);
  float underRafter=1.-.61*exp(-31.*abs(gable.y+2.*gable.x-1.773));
  c*=mix(.5,1.,eave)*under*underRafter;
  c+=vec3(.114,.082,.047)*timber.y*(.36+.69*exposed+.62*candle)*(.36+.64*facing);
  // A broken line of cold light wraps over the high edges.
  // Lower planes pick up the reflected heat of the windows.
  float bevel=clamp(3.4*abs(n.z)*(abs(n.y)+abs(n.x)),0.,1.);
  float ease=bevel*(.35+.58*timber.z+.22*timber.x);
  c+=vec3(.116,.136,.176)*ease*max(.0,.08+n.y*.95-.39*n.x)*(.33+.71*key);
  c+=vec3(.141,.069,.018)*ease*(.19+candle+.38*pool2)*(.4+.54*max(0.,-n.y));
  c+=vec3(.032,.015,.005)*timber.y*(.29+.64*candle);
  float peg=exp(-21.*abs(gable.y+2.*gable.x-1.904));
  c+=vec3(.058,.033,.015)*peg*timber.x*(.11+.69*key+.28*exposed);
  c+=vec3(.009,.006,.003)*timber.x*(.26+.74*exposed);
  if(facade.x< -6.){
   // Side spill falls off rapidly inside the porch. The sheltered face
   // of the boards retains a cool tint, even when the house answers.
   float x=abs(P.x),y=P.y-.05,z=P.z-1.02;
   float rad=exp(-3.5*abs(x-.57)-1.72*abs(y-1.13));
   // Two steps pass through the light under the door after the bell.
   float stepX=P.x+.815-1.37*clamp(doorTime-.143,0.,1.32);
   float foot=1.-smoothstep(.025,.144,min(abs(stepX),abs(stepX-.241)));
   float shade=foot*smoothstep(.142,.31,doorTime)*(1.-smoothstep(1.17,1.47,doorTime));
   float heat=(.18+.82*homeGlow)*(1.-.91*shade);
   float inside=1.-smoothstep(-.416,-.24,z);
   float rim=exp(-35.*abs(x-.535))+.66*exp(-37.*abs(x-.022));
   float edge=exp(-11.*abs(y-.512))+.24*exp(-5.*abs(y-1.92));
   float inset=1.-.52*exp(-27.*abs(x-.491))-.32*exp(-28.*abs(y-.67));
   vec3 deep=vec3(.017,.027,.042)*(.53+.48*timber.x)*(.46+.64*facing);
   vec3 amber=vec3(1.,.437,.12);
   vec3 wall=deep+stain*(.44+.61*rad)*vec3(.45,.514,.64);
   wall*=inset*(.67+.42*exp(-3.2*abs(y-1.29)));
   wall+=amber*(.022+.117*rad+.063*edge)*(.14+.78*ease+.52*timber.y);
   wall+=amber*(.24+.76*heat)*(.057*rim+.065*edge)*(.56+.44*grain);
   c=mix(c,wall,inside);
   if(z<-.611&&x<.556&&y<1.989&&y>.47){
    float slit=max(1.-smoothstep(.009,.023,x),1.-smoothstep(.506,.522,y));
    c=amber*(.049+slit*(.31+2.57*heat)*(.45+.42*grain+.22*cos(6.*y)))+.12*deep;
   }
   if(y<.491){
    float polish=exp(-8.2*x);
    float tread=smoothstep(.09,.85,n.y);
    c=vec3(.026,.034,.046)*(.38+.59*key)+stain*(.238+.65*tread)*(.67+.56*timber.z);
    c+=amber*(.104+.33*heat)*(.12+.72*tread+.15*ease)*(.11+.39*polish+.81*rad);
    c*=.73+.16*grain+.21*timber.z;
    c+=vec3(.121,.119,.106)*ease*(.74+.23*tread);
    c+=amber*(.082+.73*heat)*tread*exp(-5.3*abs(z+.473))*(.51+.47*timber.x);
    if(y>.405&&z<.123)c+=amber*heat*exp(-29.*abs(y-.49))*.34;
   }
  }
  // Recess shadows in the wood under the joinery. Work in the local
  // coordinates of the bell frame, independent of camera and boat travel.
  if(P.z>.858&&P.z<1.208&&abs(P.x)<.9){
   vec2 q=vec2(abs(P.x),P.y-.05);
   float distanceToLamp=length((q-vec2(.92,1.16))*vec2(1.43,.91));
   float honey=.182+1.16*exp(-1.86*distanceToLamp);
   float groove=exp(-53.*abs(q.x-.657))+.81*exp(-72.*abs(q.x-.782));
   float shine=exp(-3.51*abs(q.y-1.71));
   c*=1.29+.48*timber.z;
   c+=vec3(1.,.46,.14)*honey*(.061+.171*ease+.102*groove+.112*timber.y+.097*shine)*(.34+.61*timber.x);
   c+=vec3(.267,.175,.11)*(.46+.54*homeGlow)*ease*(.51+.43*timber.z);
   float seat=min(length(q-vec2(.69,1.75)),min(length(q-vec2(.366,2.068)),length(q-vec2(.717,2.132))+.042));
   float halo=1.-smoothstep(.028,.053+.012*grain,seat);
   float diagonal=abs((q.x-.516)*.731+(q.y-1.91)*.682);
   float brace=exp(-63.*max(.0,diagonal-.041))*smoothstep(.27,.36,q.x)*(1.-smoothstep(.724,.802,q.x));
   float shoulder=exp(-49.*abs(q.x-.051))*smoothstep(2.,2.09,q.y);
   float dark=max(halo*.72,(brace*.67+shoulder*.45)*(1.-smoothstep(1.04,1.084,P.z)));
   c*=1.-min(.84,dark);
   float seam=smoothstep(.049,.055,abs(diagonal))*exp(-86.*abs(diagonal-.059));
   c+=vec3(.085,.052,.025)*seam*brace*(.21+grain);
  }
 }else if(C.r>C.b*1.4){
  float fibres=grain2(vec2(118.*p.x,6.*p.y+boards));
  float veins=.5+.5*cos(98.*p.x+boards*5.+f*1.4);
  c*=.85+.292*fibres+.061*veins;
  c+=C*vec3(.193,.128,.058)*(.5+.45*fibres)*(.34+.66*exposed);
  c+=vec3(.054,.023,.008)*pool2;
  c=mix(c,vec3(dot(c,vec3(.244,.647,.109))),.257);
  c*=.84+.17*exposed;
  c+=gold*.112*pool2;
  c+=vec3(.044,.057,.071)*max(0.,n.y)*exposed*(.54+.46*grain);
 }else if(C.b>C.r&&P.y<1.28){
  float fracture=grain2(vec2(p.x*6.7,p.y*22.)+f*.46);
  c*=.58+.39*fracture;
  c+=vec3(.017,.032,.055)*sheen*exposed;
 }
 // The iron pulls pick up a thin arc of light from the quay.
 if(abs(abs(P.x)-.358)<.09&&abs(P.y-1.104)<.131&&P.z>.557&&P.z<.654&&cut.z<.5){
  float shine=pow(max(0.,dot(n,normalize(vec3(.39,.74,.82)))),4.);
  c+=vec3(1.,.523,.144)*(.049+.66*shine+.072*max(0.,n.y));
 }
 // Cool ambient light is occluded beneath the lintels. Keep
 // highlights on bevels and on the upward facing snow.
 float daylight=smoothstep(.028,.277,c.g);
 vec3 warmWood=mix(vec3(.382,.343,.168),vec3(.746,.699,.524),daylight);
 float topFace=max(.0,n.y);
 vec3 whiteSnow=mix(vec3(.734,.881,1.05),vec3(1.18,1.26,1.33),topFace*exposed);
 c*=mix(warmWood,whiteSnow,snow);
 c/=1.+.31*snow*c;
 // Project only the closest room onto the sill, siding and bank beneath.
 // As light travels away from the glass, the muntin shadows widen and soften.
 if(sq<1.42 && P.y<1.58 && P.z>.46 && P.z<2.21){
  int i=closestWindow;
  vec4 src=watersideLights[i],frame=sillFrames[i];
  vec3 ray=P-src.xyz;
  float drop=-ray.y-frame.z;
  float depth=dot(ray.xz,frame.yx);
  float span=ray.x*frame.x-ray.z*frame.y;
  float travel=max(0.,depth+.23*drop);
  float emitter=src.w*(frame.w*2.-1.);
  float x=(span-emitter*travel*.54)/(1.+travel*.54);
  float u=x/(2.*src.w);
  vec3 bars=i==0?vec3(-.227,.021,.256):i==1?vec3(-.092,.196,1.):i==2?vec3(-.244,.014,.353):vec3(-.196,.175,1.);
  vec3 dist=abs(u-bars);
  float bar=min(min(dist.x,dist.y),dist.z);
  float blur=.009+.059*travel;
  float stripe=1.-smoothstep(.008,.017+blur,bar);
  float panes=1.-smoothstep(.381-blur,.527+blur,abs(u));
  float glow=exp(-6.1*abs(x-emitter)*abs(x-emitter));
  float corner=smoothstep(-.19,.03,depth)*(1.-smoothstep(.52,1.07,depth));
  float vertical=smoothstep(-.14,-.028,drop)*(1.-smoothstep(.36,.84,drop));
  float beam=corner*panes*vertical*(1.-smoothstep(.64,1.38,sq));
  float mask=1.-stripe*.71/(1.+travel*3.7);
  if(i==2){
   float shade=u-.179+.044*catAtSill;
   float head=1.-smoothstep(.084,.146+blur,abs(shade));
   float ears=1.-smoothstep(.013,.043+blur,abs(abs(shade)-.072));
   mask*=1.-min(.87,(.37+.38*catAtSill)*head+.216*ears);
  }
  float pulse=.987+.013*sin(sillTime*2.2+float(i)*4.13)+homeGlow*.17;
  float nearSnow=smoothstep(-.022,.05,depth)*(1.-smoothstep(.155,.389,depth));
  float ledge=1.-smoothstep(.042,.142,abs(drop));
  float down=smoothstep(.061,.17,drop)*(1.-smoothstep(.26,.63,drop));
  float wall=down*(1.-smoothstep(-.04,.11,depth))*(.39+.61*max(0.,n.z));
  float lit=beam*mask*(.233+.767*glow)*pulse;
  float facingUp=.19+.81*max(0.,n.y);
  float wash=lit*mix(.348*ledge*nearSnow*(.71+.29*facingUp)+.247*wall, (.495+.57*ledge)*facingUp,snow);
  c=mix(c,c*vec3(.98,.793,.48),clamp(wash*1.26,0.,.87));
  c+=vec3(1.,.424,.109)*wash;
 }
 for(int j=0;j<3;j++){
  vec4 source=festivalLight[j];
  if(source.w>.001){
   vec3 delta=source.xyz-P;
   float spill=source.w/(1.+.117*dot(delta,delta));
   float top=max(.0,dot(n,normalize(delta)));
   c+=festivalHue[j]*spill*(.052+.743*snow)*(.14+.86*top);
  }
 }
 #else
 // Diffuse blue on snow in shade, clear wet facets and amber lamplight.
 vec3 delta=vec3(abs(P.x)-4.23,P.y-1.43,P.z-.7);
 float spill=exp(-1.81*length(delta));
 float top=smoothstep(-.33,.85,n.y);
 float bay=smoothstep(.03,.49,P.y);
 float lichen=grain2(vec2(P.x+P.z*.6,P.y*2.4)*7.36+boards*.54);
 vec3 wetHalf=normalize(vec3(-.48,.78,.94));
 float gleam=pow(max(0.,dot(wetHalf,n)),18.)*(.18+.82*lichen);
 if(snow>.5){
  float edge=1.-abs(n.z);
  float wind=grain2(P.xz*vec2(3.,1.8)+P.y*2.+.4*boards);
  float deep=.28+.72*smoothstep(.02,.79,P.y);
  vec3 shadow=vec3(.016,.04,.084)+vec3(.015,.028,.043)*wind;
  vec3 slope=mix(shadow,vec3(.214,.314,.49),(.18+.82*moon)*(.18+.82*top));
  slope+=vec3(.056,.077,.088)*edge*edge*moon+gleam*vec3(.086,.13,.184);
  slope*=(.74+.33*wind+.085*lichen+.048*g)*deep;
  slope+=vec3(.126,.163,.207)*smoothstep(.97,.998,g)*top*moon*moon*bay;
  // Long cool shadows across the banks, broken by snow ridges and lamps.
  float sheltered=smoothstep(.5,2.66,abs(P.x)-3.4);
  float canopy=smoothstep(.19,.74,grain2(P.xz*vec2(.42,.89)+.19*wind));
  slope*=mix(.71,.32,sheltered)*(.82+.38*canopy);
  c=mix(c,slope,.942);
  c+=vec3(.038,.059,.093)*pow(top,3.)*gleam;
 }else if(C.b>C.r){
  c=vec3(.0042,.008,.015)*(.83+lichen)+vec3(.021,.034,.049)*top*moon;
  c*=.64+.36*smoothstep(.21,.48,lichen+.08*grain);
  c+=vec3(.027,.057,.089)*gleam*(.56+.44*grain);
  c+=vec3(.003,.021,.031)*(1.-bay)*smoothstep(.1,.7,abs(n.z))
    *smoothstep(.38,.78,lichen);
 }
 c+=vec3(1.31,.57,.161)*spill*(.11+.41*top+.33*moon)*(.36+.64*snow);
 c+=vec3(.009,.17,.206)*exp(-2.35*abs(abs(P.x)-5.77)-2.5*abs(P.y-.32)-1.45*abs(P.z-.89));
 c*=.57+.43*smoothstep(-.03,.32,P.y);
 #endif
 gl_FragColor=vec4(mix(c,vec3(.025,.053,.092),smoothstep(24.,85.,D)),1.);
 }`});
// Flatten each bank once, retaining the indices of all smooth surfaces.
// Distant views share the same vertex streams and skip the small rim pieces.
function packBank(g){
 const xyz=[],rgb=[],normals=[],near=[],far=[];
 for(const o of [...g.children]){
  if(!o.isMesh||o.material===woodland||o.material===pineNeedles)continue;
  const data=o.geometry.clone();
  o.updateMatrix();data.applyMatrix4(o.matrix);
  const col=o.material.color,p=data.attributes.position,n=data.attributes.normal;
  const base=xyz.length/3;
  for(let i=0;i<p.count;i++){
   xyz.push(p.getX(i),p.getY(i),p.getZ(i));
   normals.push(n.getX(i),n.getY(i),n.getZ(i));rgb.push(col.r,col.g,col.b)
  }
  const a=data.index?.array;
  for(let i=0;i<(a?a.length:p.count);i+=3){
   const x=a?a[i]:i,y=a?a[i+1]:i+1,z=a?a[i+2]:i+2;
   if(Math.max(p.getY(x),p.getY(y),p.getY(z))<-.26)continue;
   near.push(x+base,y+base,z+base);
   if(!o.userData.shoreDetail)far.push(x+base,y+base,z+base)
  }
  o.removeFromParent()
 }
 const nearby=new T.BufferGeometry(),distant=new T.BufferGeometry();
 for(let [key,a] of [['position',xyz],['normal',normals],['color',rgb]]){
  let data=new T.Float32BufferAttribute(a,3);
  nearby.setAttribute(key,data);distant.setAttribute(key,data)
 }
 nearby.setIndex(near);distant.setIndex(far);
 const bankMesh=mesh(g,nearby,finishWood,0,0,0);
 Object.assign(g.userData,{nearby,distant,bankMesh})
}
// On the joined houses the two faces of each triangle pair often have
// exactly the same attributes at shared corners. Weld only exact matches.
// Working in place is safe because the write cursor never passes the reader.
function shareCorners(g){
 const arrays=Object.values(g.attributes),p=g.attributes.position,n=p.count;
 const bits=new Uint32Array(p.array.buffer),table=new Uint32Array(2**Math.ceil(Math.log2(n*1.6)));
 const idx=n>65534?new Uint32Array(n):new Uint16Array(n);
 let used=0;
 for(let i=0;i<n;i++){
  let h=Math.imul(bits[3*i],73856093)^Math.imul(bits[3*i+1],19349663)^Math.imul(bits[3*i+2],83492791);
  let k=(h^(h>>>16))&(table.length-1);
  scan:while(table[k]){
   const v=table[k]-1;
   for(let a of arrays){
    const size=a.itemSize;
    for(let j=0;j<size;j++)if(a.array[v*size+j]!==a.array[i*size+j]){
     k=(k+1)&(table.length-1);continue scan
    }
   }
   break
  }
  if(!table[k]){
   table[k]=++used;
   for(let a of arrays){
    const size=a.itemSize;
    for(let j=0;j<size;j++)a.array[(used-1)*size+j]=a.array[i*size+j]
   }
  }
  idx[i]=table[k]-1
 }
 for(let a of arrays){a.array=a.array.slice(0,used*a.itemSize);a.count=used}
 g.setIndex(new T.BufferAttribute(idx,1));return g
}
function weather(p){
 p.updateWorldMatrix(true,true);
 let shelfCount=0,inv=p.matrixWorld.clone().invert(),xyz=[],rgb=[],soft=[],lumber=[],elevation=[],keep=[],lights=[],lightCols=[];
 p.traverse(o=>{
 if(!o.isMesh||(o.material===woodland||o.material===pineNeedles)||o.material.userData.dynamic)return;
 if(o.userData.shelf)shelfCount++;
 const siding=o.userData.carpentry;
 const dims=siding?.dims;
 const plane=o.geometry===cube&&dims&&Math.min(...dims)>.032&&Math.max(...dims)>.19;
 let g=plane?easedStock(dims,keep.length+21-shelfCount):o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
 let col=o.material.color.clone(),s=o.material.isMeshBasicMaterial;
 if(!s){
  cutPlank(lumber,g,o,keep.length+21-shelfCount,siding?.dims,siding?.vertical);
  if(siding){
   let {root,w,h,r}=siding,view=new T.Matrix4().multiplyMatrices(root.matrixWorld.clone().invert(),o.matrixWorld),q=new T.Vector3();
   for(let i=0;i<g.attributes.position.count;i++){
    q.fromBufferAttribute(g.attributes.position,i).applyMatrix4(view);
    elevation.push(siding.gate?-7:q.x/w,q.y<h?q.y/h:1+(q.y-h)/r)
   }
   }else if(o.userData.bluff){
   for(let w of g.attributes.shelter.array)elevation.push(o.userData.bluff,w)
  }else for(let i=0;i<g.attributes.position.count;i++)elevation.push(0,0)
 }
 g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
 let dest=s?lights:xyz,colors=s?lightCols:rgb;
 if(!s){
   // Keep curved snow normals. Each timber bevel takes its own light.
   const n=g.attributes.normal;
   if(!o.userData.frost)g.computeVertexNormals();
   for(let v of n.array)soft.push(v)
  }

 if(!s&&!siding&&col.b<.4&&col.r>.1&&col.g<.28)col.lerp(new T.Color('#532d22'),.43);
 if(o.userData.attic){
  let [side,level,house]=o.userData.attic,uv=g.attributes.uv;
  for(let j=0;j<uv.count;j++){
   let u=uv.getX(j)-.5,v=uv.getY(j)-.5;
   let t=Math.max(0.,1.-1.91*Math.max(abs(u),abs(v)));
   let bulb=exp(-1.94*Math.hypot(u+.52*side+.38*cos(house*3),v+.52*level+.21));
   let sun=.284+.429*Math.sqrt(t)+.135*level+.086*cos(house*2+6*u+v);
   colors.push(.197+.878*sun+1.1*bulb,.039+.39*sun+.61*bulb,.019+.063*sun+.196*bulb)
  }
 }else for(let j=0;j<g.attributes.position.count;j++)colors.push(col.r,col.g,col.b);
 for(let v of g.attributes.position.array)dest.push(v);
 keep.push(o)
 });
 keep.forEach(o=>o.removeFromParent());
 if(xyz.length){
  let joined=vertexGeometry(xyz,rgb),bankMesh=mesh(p,joined,finishWood,0,0,0);
  if(soft.length){
   joined.setAttribute('normal',new T.Float32BufferAttribute(soft,3));
   joined.setAttribute('lumber',new T.Float32BufferAttribute(lumber,4));
   joined.setAttribute('elevation',new T.Float32BufferAttribute(elevation,2));
   shareCorners(joined);

  }
 }
 if(lights.length)mesh(p,shareCorners(vertexGeometry(lights,lightCols)),new T.MeshBasicMaterial({vertexColors:true}),0,0,0);
}
function snowCap(p,x,y,z,w,h,d,seed=0,fluff=.09){
 const g=new T.SphereGeometry(1,w>3?40:w>.6?16:10,w>3?19:w>.6?9:6),a=g.attributes.position;
 for(let i=0;i<a.count;i++){
  let u=a.getX(i),v=a.getY(i),q=a.getZ(i);
  let lumps=.56*sin(seed+q*6.8+u*12.)+.29*cos(q*11.+u*22.)+.24*sin(u*44.+seed+q*3.);
  let edge=1.+fluff*lumps,depth=1+fluff*.43*sin(u*16.+seed+q*4.);
  a.setXYZ(i,Math.sign(u)*abs(u)**.79*edge,v*(1.+fluff*lumps*1.65)+.18*lumps,Math.sign(q)*abs(q)**.79*depth)
 }
 g.computeVertexNormals();let patch=mesh(p,g,mat('#d0e2f6'),x,y,z);patch.scale.set(w,h,d);patch.userData.frost=true;patch.userData.shoreDetail=w<.57;return patch
}
function bank(g,m,x,y,z,w,h,d){
 let geo=new T.IcosahedronGeometry(1,2),a=geo.attributes.position;
 for(let i=0;i<a.count;i++){
 let q=a.getX(i),v=a.getY(i),u=a.getZ(i),f=1+.081*sin(q*7.+u*2.)*cos(u*8.+v*4.)+.04*sin(v*5.+q*9.);
 a.setXYZ(i,f*q,v*f,u*f)
 }
 geo.computeVertexNormals();
 let normals=geo.attributes.normal;
 for(let i=0;i<a.count;i++){
  let n=new T.Vector3().fromBufferAttribute(normals,i);
  n.lerp(new T.Vector3().fromBufferAttribute(a,i).normalize(),w>2?.89:.52).normalize();
  normals.setXYZ(i,n.x,n.y,n.z)
 }
 return box(g,m,x,y,z,w,h,d,geo)
}
const rimeClump=new T.SphereGeometry(1,6,4);
// Basalt and its drift share an irregular footprint. The last rings fold
// under the snow towards the stone, exposing the damp face at the water.
function tidalRock(g,x,z,w,d,h,phase,small=false,dry=false){
 const segments=small?12:23,tip=1/segments;
 const bend=.18*sin(phase*3.1),lean=.116*cos(phase*1.94);
 const arc=a=>Math.sign(a)*Math.pow(abs(a),.78);
 const profile=[];
 for(let i=0;i<segments;i++){
  const a=2*pi*i*tip,px=arc(cos(a)),pz=arc(sin(a));
  const chip=.054*sin(5*a+phase)+.037*cos(8*a-phase)+.08*cos(a*3+phase*.5);
  const drift=.307*(.5+.5*cos(a*5+phase))**3+.243*(.5+.5*cos(a*8-phase))**5;
  const frost=.67+.39*abs(sin(phase*1.2+a*2));
  profile.push([px,pz,chip,drift,px*bend+pz*lean,frost])
 }
 function shell(levels,snow){
  const points=[],ids=[];
  for(let j=0;j<levels.length;j++){
   const [r,y,hang]=levels[j];
   for(let i=0;i<segments;i++){
    const [px,pz,wave,drop,slope,frost]=profile[i];
    const rim=r*(1+wave)+.032*cos(y*5+i*7+phase)*r;
    const reach=snow?rim*(1.+.045*frost+.143*hang*drop):rim;
    let X=(px*reach-.093*y)*w,Z=(pz*reach+.033*y)*d;
    const Y=h*(y+(slope+.47*wave)*r-.94*hang*drop+.038*r*sin(3*px+5*pz+phase));
    points.push(X+.17*Z*sin(phase),Y,Z+.09*X*cos(phase*2));
    if(j){
     let next=(i+1)%segments,k=(j-1)*segments,a=k+i,b=k+next;
     ids.push(a,a+segments,b,b,a+segments,b+segments)
    }
   }
  }
  // Drips of refrozen snow sit where powder hangs lowest over stone.
  if(snow&&!small){
   for(let i=0;i<segments;i++){
    let n=profile[i][3];
    if(n<.132||n<profile[(i+segments-1)%segments][3]||n<profile[(i+1)%segments][3])continue;
    const p=(segments*2+i)*3;
    const R=.044+.216*n;
    const clump=box(g,'#cbd9f1',x+points[p]*.989,points[p+1]+.021,z+points[p+2]*.994,R,R*.888,R*.815,rimeClump);
    clump.userData.shoreDetail=true;
   }
  }
  const mid=points.length/3;
  points.push(-w*.08,h*levels.at(-1)[1],d*.04);
  for(let i=0;i<segments;i++)ids.push(mid,mid-segments+(i+1)%segments,mid-segments+i);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setIndex(ids);geo.computeVertexNormals();
  const piece=mesh(g,geo,mat(snow?'#dce6fc':'#1c3346'),x,0,z);
  piece.userData.frost=snow;
  piece.userData.shoreDetail=small;
  return piece
 }
 shell([ [1.05,-.55,0],[1.07,.22,0],[.963,.471,0],[.906,.683,0],[.695,.865,0],[.32,.944,0] ],false);
 if(!dry){
  const rise=.088*sin(phase*2.1);
  shell([[.635,.604+rise,.39],[.832,.638+rise,.79],[.954,.754+rise,1],
    [.932,.879+rise,.45],[.663,1.023+rise,.16],[.361,1.116+rise,0]],true)
 }
}

for(let s of [-1,1])for(let i=0;i<9;i++){
 let g=group();g.userData={z:7-i*9.1};coast.push(g);g.position.x=s*(14.32+pick()*3.3);
 bank(g,'#21313c',0,-.94,0,5.5,1.93,4.8);bank(g,'#8396ae',.21*s,-.42,0,5.04,1.46,4.37);
 let drift=snowCap(g,.231*s,.613,0,4.93,.581,4.16,i+10*s,.084);
 drift.material=mat('#b9cfe8');
 for(let j=0;j<7;j++){let a=.35+j*.43;let xx=-s*4.76*sin(a),zz=4.1*cos(a),h=.33+pick()*.35;let k=j*21.8+3*i+4*s;
  let swell=.53+.42*sin(k);
  h+=.15*swell;xx-=s*.31*swell;
  const breadth=.877+.12*cos(k*2.42);
  // Leave the dark leading edge visible under the bank, especially
  // where the drift has been washed away near the water.
  tidalRock(g,xx-s*.184,zz,1.022,breadth,h*1.179,k);
  const lip=xx-s*(.752+.191*swell+.113*cos(k*3)),toe=lip-s*.332;
  let depth=.535+.104*cos(k*1.73);
  tidalRock(g,lip,h*.31+zz,.573+.19*swell,depth,h*(.645+.308*sin(k*2.1)),k*1.27,true,swell<.296);
  if(j>0&&j<6){
   tidalRock(g,toe-s*.098,zz+.39,.359+.138*swell,.337,h*.393,k+.38,true,swell>.45);
   if(swell>.27)tidalRock(g,toe-s*.269,zz+.66,.248,.204,h*.263,k+.71,true,swell<.59)
  }

 }
 for(let j=0;j<4;j++){
 let x=pick()*6-3,z=pick()*5-2.5;
 let size=1.83+5.43*pick()+1.04*sin(i*12+j*4+s*3)+(j===1&&i%3===2?.81:0);
 // Frame the channel with two tall evergreens. Leave open sky
 // between the inner crowns, stepping down with distance.
 if(i===2&&j===(s<0?3:1)){
  x=s*(s<0?12.57:13.11)-g.position.x;z=s<0?-.42:-1.1;size=s<0?5.79:6.32
 }else if(i===2&&j===(s<0?2:0)){
  x=s*(s<0?12.48:13.49)-g.position.x;z=s<0?-3.72:-3.43;size=s<0?5.17:4.04
 }else if(i===3&&j===(s<0?1:0)){
  x=s*(s<0?14.24:14.03)-g.position.x;z=s<0?.47:-1.46;size=s<0?4.87:5.72
 }else if(i===3){size*=.614;if(s>0&&j===1)size*=.66;}
 else if(i===4)size*=.75;
 else if(i===5)size*=.651;
 snowPine(g,x,.64,z,size)
 }
 g.userData.lightFoot=new T.Vector3(-s*4.23,0,.7);
 // Keep the original shore sequence. Later fir groups consume the same draws.
 const roots=[pick(),pick(),pick()];
 // A cold shadow under the snow and exposed groups of wet stones.
 for(let j=0;j<7;j++){
  let a=s*3.+i*.42+j*1.711,dx=-s*(4.75+.62*cos(a)),z=2.72*sin(a);
  let w=.45+.28*cos(a*17.);
  orb(g,'#142531',dx,.045,z,w,.177+.089*sin(3.*a),w*.82);
  if(j%3===0)snowCap(g,dx,.168,z,w*.891,.092,.62*w,j,.15)
 }
 packBank(g);dressBank(g,s,i,roots)
}
// Preserve the individual trees as placement data for light baking and
// reflection proxies. Only six shared meshes reach the colour pass.
function coastPines(){
 const limit=coast.length*4;
 const sets=new Map(),bounds=new T.Box3(),clip=new T.Frustum();
 const matrix=new T.Matrix4(),combined=new T.Matrix4();
 for(let geo of [...woods,...closeFirs]){
  geo.computeBoundingBox();
  geo.boundingBox.expandByScalar(.009);
  const batch=new T.InstancedMesh(geo,woods.includes(geo)?woodland:pineNeedles,limit);
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  batch.frustumCulled=false;batch.count=0;batch.visible=false;
  batch.userData.coastal=true;
  sets.set(geo,batch);S.add(batch)
 }
 for(let g of coast){
  const trees=g.children.filter(o=>o.material===woodland||o.material===pineNeedles);
  g.userData.pines=trees;
  for(let o of trees){o.visible=false;o.updateMatrix();o.matrixAutoUpdate=false}
 }
 function update(){
  for(let b of sets.values())b.count=0;
  cam.updateMatrixWorld();
  clip.setFromProjectionMatrix(combined.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(let g of coast)if(g.visible){
   g.updateMatrix();
   for(let o of g.userData.pines){
    matrix.multiplyMatrices(g.matrix,o.matrix);
    bounds.copy(o.geometry.boundingBox).applyMatrix4(matrix);
    if(!clip.intersectsBox(bounds))continue;
    const b=sets.get(o.geometry);b.setMatrixAt(b.count++,matrix)
   }
  }
  for(let b of sets.values()){
   b.visible=b.count!==0;
   if(b.visible){
    b.instanceMatrix.clearUpdateRanges();
    b.instanceMatrix.addUpdateRange(0,b.count*16);
    b.instanceMatrix.needsUpdate=true
   }
  }
 }
 return {sets,update}
}
const coastalTrees=coastPines();
