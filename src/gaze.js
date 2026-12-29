// Both kittens have a continuous face, from brow to nose bridge, muzzle and chin.
// All coordinates are in head space. The calico looks down -Z and the guest up +Z.
function faceLift(x,y){
 const spot=(cx,cy,rx,ry)=>Math.exp(-(((Math.abs(x)-cx)/rx)**2+((y-cy)/ry)**2));
 return .057*spot(.061,-.103,.081,.067)+.027*spot(0,-.049,.053,.092)
  +.036*spot(.012,-.181,.113,.061)+.018*spot(.218,-.092,.128,.099)
  -.017*spot(.158,.029,.082,.079)+.008*spot(.166,.121,.119,.058)
}
function faceDepth(x,y,sign){
 let w=sign<0?.426:.436,h=sign<0?.364:.368,d=sign<0?.357:.359;
 return d*Math.sqrt(Math.max(0,1-(x/w)**2-(y/h)**2))+faceLift(x,y)
}
// Keep the mouth, whisker roots and eye sockets on the original surface.
// Below the lip the narrow chin rolls continuously into a higher throat.
// No extra mesh at the jaw line, even when the kitten tips its head back.
function nuzzlePoint(p,sign){
 const x=p.x,y=p.y,z=sign*p.z;
 if(z>.104)p.z+=sign*smooth(.104,.194,z)*faceLift(x,y);
 if(y<-.122){
  const jaw=smooth(.122,.357,-y),front=smooth(-.157,.198,z);
  const turn=smooth(.187,.319,-y);
  const centre=exp(-x*x*39);
  const chin=centre*exp(-((y+.19)**2)*508)*smooth(.122,.174,-y);
  const amount=sign<0?1:.72;
  p.y+=amount*jaw*(-.012+.040*front-.012*centre);
  p.z+=sign*front*amount*(.015*chin-.022*turn+.014*centre*jaw);
  p.x*=1-.092*jaw
 }
 return p
}
// Pull the fibre normals around the same bend as the skin. Two local
// tangents avoid the parameter singularity at the underside of the head.
function jawNormal(n,pt,sign,along,across){
 const v=Math.hypot(n.y,n.z);
 along.set(0,-n.z/v,n.y/v);
 across.crossVectors(n,along);
 along.multiplyScalar(.00048).add(pt);
 across.multiplyScalar(.00048).add(pt);
 nuzzlePoint(pt,sign);
 nuzzlePoint(along,sign).sub(pt);
 nuzzlePoint(across,sign).sub(pt);
 return n.crossVectors(along,across).normalize()
}
// Short, tapered creases lie on the cheeks. The points stay attached as the lips rise.
const faceInk=new Map;
function strokeOnFace(head,sign,points,radius,color,lift=.004){
 let curve=new T.CatmullRomCurve3(points.map(([x,y])=>new V(x,y,0)));
 let geo=new T.TubeGeometry(curve,22,radius,6,false),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
  let t=Math.floor(i/7)/22,mid=curve.getPointAt(t);
  let q=new V().fromBufferAttribute(p,i).lerp(mid,.99-.99*Math.pow(Math.max(0,sin(pi*t)),.48));
  p.setXYZ(i,q.x,q.y,sign*(faceDepth(q.x,q.y,sign)+lift)+q.z)
 }
 geo.computeVertexNormals();
 let material=faceInk.get(color);
 if(!material)faceInk.set(color,material=new T.MeshBasicMaterial({color,side:T.DoubleSide}));
 return mesh(head,geo,material,0,0,0)
}
function softNose(head,sign){
 // Rounded leather triangle with a light top ridge and a softly split lower tip.
 const geo=new T.SphereGeometry(1,34,23),p=geo.attributes.position,cols=[];
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  let w=.041*(1.+.42*y),bend=.004*(1.-x*x);
  let u=w*x,v=.026*y+.005*x*x;
  let nostril=Math.exp(-(((abs(x)-.615)/.211)**2+((y-.027)/.218)**2));
  let c=new T.Color('#dc8075').lerp(new T.Color('#773b3b'),.68*nostril+.16*(1-y));
  c.lerp(new T.Color('#ffae92'),.41*Math.max(0,y));
  p.setXYZ(i,u,v,sign*(.02*z+bend-.0031*nostril));
  cols.push(c.r,c.g,c.b)
 }
 geo.computeVertexNormals();
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 const material=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,
 vertexShader:`varying vec3 C,N;void main(){C=color;N=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 C,N;
 void main(){vec3 n=normalize(N);if(n.z<0.)n=-n;
 float spec=pow(max(0.,dot(n,normalize(vec3(-.31,.61,.79)))),31.);
 gl_FragColor=vec4(C*(.38+.56*max(0.,n.y*.81+n.z*.35))+
 vec3(.54,.275,.158)*spec+.012,1.);}`});
 const nose=mesh(head,geo,material,0,-.061,sign*.395);
 const detail=group(head);
 strokeOnFace(detail,sign,[[0,-.066],[0,-.084],[0,-.104]],.0044,'#6a3932',.006);
 for(let s of [-1,1]){
  strokeOnFace(detail,sign,[[0,-.098],[.018*s,-.115],[.046*s,-.123],[.072*s,-.12],[.094*s,-.105]],.0045,'#5a342d',.0059);
  for(let j=0;j<5;j++){
   const x=s*(.103+.024*(j%3)+.01*(j>2)),y=-.068-.008*(j%3)-.027*(j>2);
   const spot=orb(detail,'#946f57',x,y,sign*(faceDepth(x,y,sign)+.002),.0037,.003,.003);
   spot.material=freckles
  }
 }
 bake(detail);
 return nose
}
const freckles=new T.MeshBasicMaterial({color:0x95684e,side:T.DoubleSide});
const whiskerVeil=[.47,.29].map(opacity=>new T.MeshBasicMaterial({color:0xffe1bc,transparent:true,opacity,depthWrite:false}));
function fineWhiskers(head,s,sign){
 const detail=group(head);
 for(let j=0;j<5;j++){
  let x=s*(.132+.013*cos(j*4.5)),y=-.074-j*.012;
  whisker(detail,[x,y,sign*(faceDepth(x,y,sign)+.004)],
   [s*(.291+.015*cos(j)),-.037-.031*j,sign*(.396+.014*cos(j))],
   [s*(.496+.069*sin(j*.9+.61)),.001-.072*j-.015*cos(j),sign*(.322+.035*sin(j*1.97))])
 }
 for(let j=0;j<2;j++){
  let x=s*(.19+.037*j),y=.138-.012*j;
  const w=whisker(detail,[x,y,sign*faceDepth(x,y,sign)],[s*(.244+.044*j),.21,sign*.309],[s*(.277+.08*j),.274-.029*j,sign*.266]);
  w.material=whiskerVeil[1]
 }
 bake(detail);
}

// A curved cornea seated in the orbital hollow. The blink travels over that
// surface, leaving the pupil round. The lower rim lifts slightly on the smile.
function brightEye(parent,s,sign){
 const eye=group(parent),k=sign>0,cols=34,rows=17;
 let vertices=[],shut=[],uv=[],ix=[],line=[];
 const cx=(k?.161:.159)*s,cy=k?.02:.023,rx=k?.074:.071,ry=k?.067:.066;
 for(let i=0;i<=cols;i++){
  let u=-cos(pi*i/cols),arc=sin(pi*i/cols),x=cx+rx*u;
  let seam=cy+.0055*s*u+.020*(1-u*u)-.01;
  if(i%2===0)line.push([x,seam]);
  for(let j=0;j<=rows;j++){
   let v=j/rows*2-1,y=cy+ry*v*arc*(1.+.024*v)+.007*s*u;
   let bulge=.024*arc*arc*(1.-v*v);
   vertices.push(x,y,sign*(faceDepth(x,y,sign)+.0048+bulge));
   shut.push(x,seam,sign*(faceDepth(x,seam,sign)+.0063));
   uv.push(u,v);
   if(i&&j){let a=i*(rows+1)+j,b=a-rows-1;ix.push(b-1,b,a,a,a-1,b-1)}
  }
 }
 const geo=new T.BufferGeometry();
 for(const [key,values,n] of [['position',vertices,3],['shut',shut,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(values,n));
 geo.setIndex(ix);
 const glass=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{
  aperture:{value:1},irisShift:{value:new T.Vector2()},joy:{value:0},
  star:{value:0},accent:{value:sign},turn:{value:s},t:hearthClock,
  stone:{value:new T.Color(k?'#669c95':'#ab6a2c')},
  honey:{value:new T.Color(k?'#bfd4aa':'#ffc976')}
 },
 vertexShader:`attribute vec3 shut;uniform float aperture;
 varying vec2 guide;varying vec2 P;
 void main(){
  guide=uv;
  vec3 base=mix(shut,position,aperture);
  P=vec2(uv.x,(base.y-.024)/.068);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(base,1.);
 }`,
 fragmentShader:`varying vec2 guide,P;
 uniform vec2 irisShift;uniform float aperture,joy,star,accent,turn,t;
 uniform vec3 stone,honey;
 float lens(vec2 xy,vec2 origin,vec2 r){vec2 d=(xy-origin)/r;return exp(-dot(d,d));}
 void main(){
  vec2 q=P-irisShift;
  float r=length(q),a=atan(q.y,q.x);
  float rim=length(vec2(guide.x,guide.y*sqrt(max(.000001,1.-guide.x*guide.x))));
  float fleck=.135*cos(39.*a+sin(22.*a)*1.68+3.8*r)+.067*sin(94.*a+.8*cos(r*9.));
  float glow=clamp(.4-.59*q.y+.17*turn*q.x,0.,1.);
  vec3 color=mix(stone,honey,pow(glow,2.49))*(.27+.376*glow+.59*fleck);
  float pupil=length(q*vec2(1.151+.095*star,1.));
  float dilate=.769+.021*cos(1.84*t)+.034*joy-.017*star;
  vec3 night=vec3(.004,.0031,.0038)+vec3(.012,.018,.03)*max(0.,q.y+.22);
  color=mix(night,color,smoothstep(dilate-.029,dilate+.027,pupil));
  color=mix(color,vec3(.023,.011,.006),smoothstep(.831,.99,r));
  color*=1.-.48*smoothstep(.055,.79,P.y);
  color+=vec3(.042,.064,.099)*lens(P,vec2(.01,.4),vec2(.69,.31));
  // Warm window reflection and one small, cool pin of light.
  vec2 shift=irisShift*.54;
  vec2 window=vec2(-.27*accent,.32)+shift;
  color+=vec3(1.62,1.47,1.19)*lens(P,window,vec2(.112,.143));
  color+=vec3(.9,1.03,1.12)*lens(P,window+vec2(-.173*accent,.073),vec2(.067,.089));
  color+=vec3(.48,.295,.117)*lens(P,vec2(.395*accent,-.168)+shift,vec2(.076,.078));
  color+=vec3(.096,.054,.028)*lens(P,vec2(.11,-.689),vec2(.393,.115));
  vec2 m=P-vec2(-.088*accent,.082)-shift;
  float crosslight=exp(-abs(m.x)*36.-abs(m.y)*7.)+exp(-abs(m.x)*8.-abs(m.y)*40.);
  color+=star*vec3(.72,.43,.184)*crosslight;
  vec3 lid=mix(vec3(.026,.011,.007),vec3(.121,.063,.039),smoothstep(.18,.91,-guide.y));
  color=mix(color,lid,smoothstep(.929-.09*guide.y,.993-.055*guide.y,rim));
  color=mix(lid,color,smoothstep(.11,.48,aperture));
  gl_FragColor=vec4(color,1.);
 }`});
 const lens=mesh(eye,geo,glass,0,0,0);
 let closed=strokeOnFace(parent,sign,line,.0067,'#42261e',.0086);
 closed.visible=false;
 eye.userData={close:closed,sign,side:s,glass:glass.uniforms,lens};
 return eye
}
// Resolve the two sight lines separately. A short lead of the eyes makes
// the head turn read as a response to the little folded light.
function settleEyes(){
 let c=helloShot,a=c.age,w=c.weight,lit=smooth(3.25,4.02,a)*w;
 let meet=smooth(.59,1.54,a)*(1.-smooth(3.08,3.92,a))*w;
 let glance=smooth(4.77,5.56,a)*lit;
 let fire=smooth(3.34,3.99,a)*(1.-smooth(5.47,6.37,a))*w;
 for(let face of [...lids,...blinks]){
  const {sign,side,glass,close}=face.userData,kit=sign>0;
  let amount=clamp(face.scale.y,0,1);
  const blinkAge=a-(kit?.268:0);
  const nod=smooth(5.66,5.949,blinkAge)*(1.-smooth(6.036,6.388,blinkAge));
  if(a>3.18)amount=mix(amount,.991-.041*glance-(kit?.56:.946)*nod,lit);
  const aim=new V(0,0,0);
  if(meet>0)aim.addScaledVector((kit?muzzle:smallNose).getWorldPosition(new V()),meet);
  if(lit>0)aim.addScaledVector(pocket.position,lit);
  let weight=meet+lit;
  if(weight>.0001)aim.multiplyScalar(1/weight);
  const share=kit?glance*.32:glance;
  if(share>0)aim.lerp(cam.position,share);
  if(weight>.0001){
   face.parent.worldToLocal(aim);
   aim.x-=.156*side;aim.y-=.022;aim.z-=.318*sign;aim.normalize();
  }
  const idle=1.-clamp(weight);
  let gazeX=.247*aim.x*clamp(weight)-.042*side;
  let gazeY=.228*aim.y*clamp(weight);
  glass.irisShift.value.set(gazeX+.067*idle*sin(time*1.44+sign),gazeY+.027*idle*cos(time*2.72));
  glass.aperture.value=smooth(.06,1,amount);
  glass.joy.value=meet+glance;
  glass.star.value=fire*(.74+.26*cos(a*5.6));
  face.scale.y=1;
  close.visible=amount<.27;face.visible=!close.visible
 }
}
