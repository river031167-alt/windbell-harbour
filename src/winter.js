// Match each row on the two banks at the ridge in cottage space. Ease
// the slope to horizontal across the crest, and share the seam normals.
function capRidge(covers,width,pitch){
 const rows=covers[0].userData.rows,halves=covers.map((mesh,k)=>{
  mesh.updateMatrix();
  let m=new T.Matrix4().multiplyMatrices(mesh.parent.matrix,mesh.matrix);
  let g=mesh.geometry,p=g.attributes.position,side=k?1:-1,step=k?rows:-rows;
  let inv=m.clone().invert(),start=k?0:p.count-rows;
  return {m,inv,g,p,side,step,start}
 });
 const [l,r]=halves;
 const point=(a,i)=>new T.Vector3().fromBufferAttribute(a.p,i).applyMatrix4(a.m);
 for(let j=0;j<rows;j++){
  let near=point(l,l.start+j),far=point(r,r.start+j);
  const mid=new T.Vector3().lerpVectors(near,far,.5);
  mid.x=0;
  mid.y+=pitch*(far.x-near.x)*.5+width*.011;
  for(let a of halves){
   const pad=abs(point(a,a.start+j+7*a.step).x);
   for(let i=0;i<=7;i++){
    let k=a.start+j+i*a.step,p=point(a,k);
    if(i===0)p.copy(mid);
    else{
     let u=i/7,off=Math.max(0,a.side*p.x);
     let x=pad*u;
     const t=smooth(.015,1,u),arc=Math.hypot(x,width*.047)-width*.047;
     p.y=mix(mid.y-pitch*arc,p.y+pitch*(off-x),t);
     p.z=mix(mid.z,p.z,t);
     p.x=a.side*x;
    }
    p.applyMatrix4(a.inv);
    a.p.setXYZ(k,p.x,p.y,p.z)
   }
  }
 }
 for(let a of halves)a.g.computeVertexNormals();
 for(let j=0;j<rows;j++){
  let sum=new T.Vector3();
  for(let a of halves)sum.add(new T.Vector3().fromBufferAttribute(a.g.attributes.normal,a.start+j).transformDirection(a.m));
  for(let a of halves){
   const n=sum.clone().transformDirection(a.inv);
   a.g.attributes.normal.setXYZ(a.start+j,n.x,n.y,n.z)
  }
 }
}
// A carpenter's line, measured horizontally from each peak. Slopes
// share the same join at the ridge but settle independently on the walls.
function roofLine(span,sag,tip,seed,lip){
 return (x,z)=>{
  const u=clamp(abs(x)/span,0,1.18),wall=smooth(.63,1.,z/lip);
  const dip=sin(pi*u)*(.91+.09*sin(5.1*u+seed));
  const lean=sin(seed+3.1*u+z*.92)*sag*.16*u;
  return -sag*dip+tip*u**4+lean
    +wall*sag*u*(.097*cos(15.3*u+seed)+.046*sin(u*28-seed))
 }
}
// Bevel the corners of the wider eave boards and retain the sawn ends.
// The section remains in unit coordinates for the timber grain sampler.
function eaveStock(n,bevel){
 if(!bevel)return new T.BoxGeometry(1,1,1,n,1,1);
 const line=[[-.5,-.38],[-.395,-.5],[.405,-.5],[.5,-.392],[.5,.39],[.407,.5],[-.371,.5],[-.5,.414]];
 const v=[],idx=[];
 for(let j=0;j<8;j++){
  const b=v.length/3;
  for(let i=0;i<=n;i++){
   let x=i/n-.5,k=b+i*2;
   v.push(x,...line[j],x,...line[(j+1)%8]);
   if(i)idx.push(k-2,k-1,k,k-1,k+1,k)
  }
 }
 for(let s of [-1,1]){
  let b=v.length/3;
  for(let a of line)v.push(s*.5,...a);
  for(let j=1;j<7;j++)if(s<0)idx.push(b,b+j+1,b+j);else idx.push(b,b+j,b+j+1)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return g
}
// Apply the same displacement to deck, verge, snow, rafters and pegs
// before batching. Ice is hung vertically from the resulting lip.
function settlePitch(root,bow,unit,steps,facade){
 root.updateMatrix();
 const from=new T.Matrix4(),to=new T.Matrix4(),v=new T.Vector3();
 for(let o of root.children){
  if(!o.isMesh)continue;
  const long=o.geometry===cube&&o.scale.x>unit*.53;
  if(long){
   o.geometry=eaveStock(steps,o.scale.y>unit*.065&&o.scale.z<unit*.4);
   if(facade&&o.scale.z<unit*.4)o.userData.carpentry={...facade,dims:o.scale.toArray()};
   o.geometry.setAttribute('sawn',o.geometry.attributes.position.clone());
   o.userData.frost=true
  }else if(o.geometry===cube||o.geometry===ball)o.geometry=o.geometry.clone();
  o.updateMatrix();
  from.multiplyMatrices(root.matrix,o.matrix);to.copy(from).invert();
  const p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(from);
   v.y+=bow(v.x,v.z);v.applyMatrix4(to);
   p.setXYZ(i,v.x,v.y,v.z)
  }
  o.geometry.computeVertexNormals()
 }
}
// A continuous mantle of snow. It wraps the lip, rolls underneath and
// gets deeper where the wind piles snow against the ridge. Local +Z faces the bay.
function snowMantle(parent,w,d,h,seed,close,pitched=false){
 const along=close?88:pitched?39:17, depth=close?14:5, positions=[],indices=[];
 // cross-sections run from behind the roof to the tip of the overhang
 let profile=[[-1.02,-.2],[-1.026,.46],[-1,.84]];
 for(let j=1;j<=depth;j++)profile.push([-.995+1.965*j/depth,1]);
 profile.push([.999,.97],[1.019,.76],[1.03,.41],[1.032,.08],[1.026,-.24],[1.008,-.38],[.963,-.12]);
 const rows=profile.length;
 for(let i=0;i<=along;i++){
  let x=i/along*2-1,k=x*3.8+seed;
  let drift=.118*sin(k*1.75)+.062*cos(k*4.6)+.082*sin(k*.8)+.023*cos(k*9.17);
  let drip=.5+.5*sin(x*11+seed+1.4*cos(x*8))*.67+.096*sin(41*x+seed*2);
  let pad=.07+.92*drip**2+.044*cos(x*75+seed);
  let rim=smooth(.924,1,abs(x));
  for(let j=0;j<rows;j++){
   let [z,y]=profile[j],edge=smooth(.74,1,z);
   let lumps=.072*sin(5*x+7*z+seed)+.09*sin(13*x-5*z+seed)+.054*cos(x*29+8*z)+.047*sin(37*x-26*z+seed);
   let front=z*d+edge*h*(.24*pad+.061*sin(21*x+seed)+.024*sin(x*66));
   let lift=h*(y*(.96+drift+lumps+.24*edge*pad)-edge*pad*.64*(1-smooth(-.42,.8,y)));
   if(pitched){
    // The crest is bare where the wind scours it. Soft lobes spill past
    // the lip on the sheltered half. Shorter waves only break the crust.
    const pocket=(c,w)=>exp(-(((x-c)/w)**2));
    const breeze=.45+.5*cos(seed*1.76);
    const bank=pocket(.41*cos(seed*3.31),.325)+.69*pocket(-.71*sin(seed*5.12),.181);
    const scour=pocket(.58*sin(seed*.87),.224);
    const curl=.5+.5*sin(8.6*x+seed+1.03*sin(14*x-seed)+.49*sin(27*x));
    const roll=bank*(.7+.29*edge)+curl*.36;
    const depth=Math.max(.45,.65+.14*breeze+.54*roll-.36*scour);
    const fringe=.14*drip+.22*roll+.42*curl*curl;
    lift=lift*depth+h*(.061*sin(20*x+seed)-edge*fringe*(1.-.55*smooth(.1,.91,y))+.036*edge*cos(x*68+z*4.8+seed));
    front+=edge*h*(.19+.41*roll+.304*curl-.35*scour+.036*sin(x*39+seed));
   }
   let px=x*w*(1+.008*sin(z*14+seed)*rim);
   lift-=rim*h*((pitched?.305:.451)+.09*cos(z*16+seed));
   positions.push(px,lift,front);
   if(i&&j){
    let a=i*rows+j,b=a-rows;
    indices.push(b-1,b,a,a,a-1,b-1)
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
 let out=mesh(parent,g,mat('#e2f1ff'),0,0,0);
 out.userData.rows=rows;out.userData.frost=true;out.userData.kind=2;
 return out
}
// Icicles grow in world gravity even when the roof is steeply pitched.
function melt(p,x,y,z,r,h,seed){
 const pt=[],ix=[];
 for(let j=0;j<5;j++){
  let t=j*.25;
  for(let i=0;i<7;i++){
   let a=i*2*pi/7;
   let radius=r*(.98-.91*t+.034*sin(a*2+seed)+.05*cos(t*7+a));
   pt.push(x+radius*cos(a)+.13*r*sin(t*3.+seed),y-h*t,z+radius*sin(a)+t*t*r*.26);
   if(j){
    const l=j*7+i,f=j*7+(i+1)%7;
    ix.push(l-7,f-7,l,l,f-7,f)
   }
  }
 }
 let a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(pt,3));a.setIndex(ix);a.computeVertexNormals();
 let ice=mesh(p,a,mat('#99cee4'),0,0,0);ice.userData.kind=7;ice.userData.frost=true;return ice
}
// Narrow bevels catch the first strip of light along a worn board.
function worn(x,y,z,r){
 let xx=x/2,yy=y/2;
 r=Math.min(r,x*.23,y*.23);
 let outline=new T.Shape();
 outline.moveTo(-xx+r,-yy);outline.lineTo(xx-r,-yy);
 outline.lineTo(xx,-yy+r);outline.lineTo(xx,yy-r);outline.lineTo(xx-r,yy);
 outline.lineTo(-xx+r,yy);outline.lineTo(-xx,yy-r);outline.lineTo(-xx,-yy+r);outline.closePath();
 let g=new T.ExtrudeGeometry(outline,{steps:1,depth:z-r*1.8,bevelThickness:r*.9,bevelSize:r*.52,bevelSegments:2});
 g.translate(0,0,-z*.5+r*.9);return g
}
