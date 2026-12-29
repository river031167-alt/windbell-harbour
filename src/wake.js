// Water sees a lower-detail version of the same scene. The silhouettes,
// windows and lanterns move with the original transforms on their own layer.
const wetLayer=2;
// A single draw of camera-facing glows per view. Petal highlights are
// visible from the air. The lamp and the blue pool are reflected too.
function lightRibbon(){
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{disc:{value:map}},
  vertexShader:`attribute vec4 site;attribute vec3 lightTint;
   varying vec2 st; varying vec3 hue;
   void main(){
    vec4 p=viewMatrix*vec4(site.xyz,1.);
    p.xy+=position.xy*site.w;
    gl_Position=projectionMatrix*p;st=uv;hue=lightTint;
   }`,
  fragmentShader:`varying vec2 st;varying vec3 hue;uniform sampler2D disc;
   void main(){gl_FragColor=vec4(hue,texture2D(disc,st).a);}`});
 const plane=new T.PlaneGeometry(1,1);
 function batch(mirrorOnly){
  const n=coast.length*(mirrorOnly?2:5);
  const a=new T.InstancedBufferGeometry();
  a.setIndex(plane.index);a.setAttribute('position',plane.attributes.position);a.setAttribute('uv',plane.attributes.uv);
  const site=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);
  const hue=new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
  a.setAttribute('site',site);a.setAttribute('lightTint',hue);
  const quad=mesh(S,a,mat,0,0,0);quad.frustumCulled=false;quad.userData.coastal=true;
  if(mirrorOnly)quad.layers.set(wetLayer);
  return {quad,site,hue}
 }
 const air=batch(false),reflection=batch(true);
 function write(batch,o,s,p,i){
  batch.site.setXYZW(i,p.x+s*o.x,p.y+s*o.y,p.z+s*o.z,s*o.size);
  batch.hue.setXYZ(i,o.c.r,o.c.g,o.c.b)
 }
 function finish(batch,n){
  batch.quad.visible=n!==0;
  batch.quad.geometry.instanceCount=n;
  if(n){batch.site.needsUpdate=true;batch.hue.needsUpdate=true}
 }
 function update(){
  let k=0,j=0;
  for(let g of coast)if(g.visible){
   for(let o of g.userData.glints){
    write(air,o,g.scale.x,g.position,k++);
    if(o.mirror)write(reflection,o,g.scale.x,g.position,j++)
   }
  }
  finish(air,k);finish(reflection,j)
 }
 return {air,reflection,update}
}
const bankLights=lightRibbon();
// The moving banks and their lamps share one reflection draw. The source
// triangles stay fixed. Only their group transforms and visible ranges move.
let tideBanks=null;
function reflectionModels(){
 const reflected=[],sites=coast.map(()=>new T.Vector4());
 const boxes=new T.BoxGeometry().toNonIndexed().getAttribute('position');
 const crowns=new T.ConeGeometry(1,1,7).toNonIndexed().getAttribute('position');
 const rock=new T.IcosahedronGeometry(1,1).getAttribute('position');
 function batch(parent,create){
  const pos=[],rgb=[];
  function piece(geo,c,x,y,z,w,h,d){
   const col=new T.Color(c);
   for(let i=0;i<geo.count;i++){
    pos.push(x+w*geo.getX(i),y+h*geo.getY(i),z+d*geo.getZ(i));
    rgb.push(col.r,col.g,col.b)
   }
  }
  create(piece);
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  if(parent!==town&&parent!==cabin){reflected.push(shareCorners(g));return}
  const out=mesh(parent,g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0);
  out.layers.set(wetLayer)
 }
 for(const a of coast){
  const dir=Math.sign(a.position.x);
  batch(a,put=>{
   put(rock,0x162732,0,.04,0,5.24,.92,4.41);
   put(rock,0x466083,0,.44,0,4.95,.65,4.15);
   for(const tree of a.children)if(tree.material===woodland||tree.material===pineNeedles){
    let h=tree.scale.y;
    put(crowns,0x172936,tree.position.x,.48*h+.62,tree.position.z,h*.263,h,h*.263)
   }
   const fire=a.userData.wick;put(boxes,0xffbd62,fire.x,fire.y,fire.z,.35,.42,.35)
  })
 }
 {
  const merged=new T.BufferGeometry(),points=[],colors=[],source=[],faces=[],ranges=[];
  let size=0;
  for(const [i,g] of reflected.entries()){
   const base=source.length;
   points.push(...g.attributes.position.array);
   colors.push(...g.attributes.color.array);
   for(let j=0;j<g.attributes.position.count;j++)source.push(i);
   const start=faces.length;
   for(const j of g.index.array)faces.push(j+base);
   ranges.push([start,g.index.count]);size+=g.index.count
  }
  merged.setAttribute('position',new T.Float32BufferAttribute(points,3));
  merged.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  merged.setAttribute('bank',new T.Float32BufferAttribute(source,1));
  const all=new Uint16Array(faces);
  const selected=new T.BufferAttribute(new Uint16Array(size),1).setUsage(T.DynamicDrawUsage);
  merged.setIndex(selected);
  const skin=new T.ShaderMaterial({uniforms:{roots:{value:sites}},side:T.DoubleSide,
   vertexShader:`attribute vec3 color;attribute float bank;
    uniform vec4 roots[18];varying vec3 hue;
    void main(){vec4 q=roots[int(bank)];hue=color;
     gl_Position=projectionMatrix*viewMatrix*vec4(q.xyz+q.w*position,1.);}`,
   fragmentShader:`varying vec3 hue;void main(){gl_FragColor=vec4(hue,1.);}`});
  const strip=mesh(S,merged,skin,0,0,0);
  strip.frustumCulled=false;strip.layers.set(wetLayer);
  let previous=-1;
  tideBanks=()=>{
   let active=0;
   for(let i=0;i<coast.length;i++){
    let g=coast[i];if(!g.visible)continue;
    active|=1<<i;sites[i].set(g.position.x,g.position.y,g.position.z,g.scale.x)
   }
   if(previous===active)return;
   let n=0;
   for(let i=0;i<ranges.length;i++)if(active&(1<<i)){
    const [start,count]=ranges[i];selected.array.set(all.subarray(start,start+count),n);n+=count
   }
   strip.visible=n>0;merged.setDrawRange(0,n);previous=active;
   if(n){selected.clearUpdateRanges();selected.addUpdateRange(0,n);selected.needsUpdate=true}
  }
 }
 batch(town,put=>{
  put(rock,0x233750,0,0,-1.,4.6,1.37,3.4);
  // Match the outward slant and the gaps in the two landing stages.
  for(const dock of boardwalks){
   dock.updateMatrix();
   const p=new T.Vector3();
   const local=(col,x,y,z,w,h,d)=>{
    p.set(x,y,z).applyMatrix4(dock.matrix);put(boxes,col,p.x,p.y,p.z,w,h,d)
   };
   const middle=dock.position.x<0?3:2;
   for(let [j,post] of dock.userData.pilings.entries()){
    let {x,r,top}=post;
    local(0x161826,x,.211+top*.5,.29,2.08*r,.483+top,2.08*r);
    local(post.quiet?0x3a4756:0x718ca1,x,.452+top,.29,2.1*r,.052,2.17*r);
    if(j<6)local(0x211b1c,x+.245,.36,.115,.491,.178,.36);
    if(j===middle){
     local(0x3d241b,x,.96,.29,.154,.52,.16);
     local(0xffb944,x,1.31,.29,.239,.254,.245)
    }
   }
  }
  for(let s of [-1,1]){
   for(let k=0;k<2;k++){
    let x=s*(1.52+k*1.74);
    put(boxes,0x492b26,x,1.72,.27,1.22,1.51,1.04);
    put(crowns,0x7592ae,x,2.77,.27,.92,1.1,.89)
   }
  }
  put(boxes,0x533233,-2.5,3.24,-.79,1.1,5.16,1.11);
  put(boxes,0xffcd81,-2.5,6.28,-.79,.963,.74,.981);
  put(boxes,0x533132,1.84,3.3,-1.94,.85,3.63,.93);
  put(crowns,0x25415e,1.84,5.84,-1.94,.66,1.74,.66);
 });
 batch(cabin,put=>{
  put(boxes,0x38221d,0,2,0,10,4.,6.42);
  for(let s of [-1,1])put(boxes,0xffb55b,2.88*s,1.77,3.25,1.8,1.2,.08);
  put(boxes,0x58392a,0,-.14,5.,6.3,.55,3.84)
 });
 // Preserve the real poses, moving lights and the actual folded paper.
 const allow=o=>o.layers.enable(wetLayer);
 for(let a of [skybox,finBody,boat,chime,lanterns,sweeping,returnStar,falling,...tags])a.traverse(allow);
 cat.traverse(o=>o.layers.disable(wetLayer));
 for(let a of [head,haunch,wrap])allow(a);
 for(let scene of [S,jetty])scene.traverse(o=>{if(o.isLight)allow(o)});
 for(let a of [town,port])a.traverse(o=>{
  if(o.material?.userData.dynamic||o.isSprite&&o.scale.x>1.24)allow(o)
 });

 const proxy=new T.SphereGeometry(6.1,42,26);
 for(const o of [inner,shell]){
  const twin=mesh(o,proxy,o.material,0,0,0);twin.renderOrder=o.renderOrder;twin.layers.set(wetLayer)
 }
}
