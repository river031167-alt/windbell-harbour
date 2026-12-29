// A voluntary pause on the rug. The simulation owns the camera and both cats.
// Any ordinary move or object interaction hands control straight back.
const helloShot={},lensFocus=new T.Vector2();
const shortestTurn=(from,to,v)=>from+Math.atan2(sin(to-from),cos(to-from))*v;
function resetGreeting(){
 Object.assign(helloShot,{age:-1,released:-1,played:false,still:0,weight:0,beats:0,flash:-50,sign:1,close:0});
 lensFocus.set(0,0);lamplight.value.set(0,0,0,0);
 document.body.removeAttribute('data-near');
 if(typeof purring!=='undefined'&&purring&&ac)purring.gain.setTargetAtTime(0,ac.currentTime,.056)
}
function releaseGreeting(){
 let c=helloShot;
 c.still=0;
 if(c.age>=0&&c.released<0)c.released=c.age
}
function greetAgain(){
 if(!visit.active||visit.mode!=='free'||paused||score!==7||visit.inside<.68)return;
 let c=helloShot;
 little.call=time;
 if(c.age>=0){releaseGreeting();return}
 c.played=false;c.still=0;bell(824);
 if(abs(visit.x)>1.91||visit.z<-.21||visit.z>1.97)toSpot('in')
}
function stepGreeting(dt){
 let s=visit,p=little,c=helloShot;
 let quiet=s.mode==='free'&&s.inside>.96&&s.pace<.045&&!s.target&&p.hop>1.71&&p.speed<.23&&abs(s.x)<2&&s.z>-.36&&s.z<2.14;
 if(!quiet&&c.age>=0)releaseGreeting();
 c.still=quiet?c.still+dt:0;
 if(score===7&&c.still>.31&&!c.played&&c.age<0){
  c.age=0;c.sign=p.side;c.played=true;c.released=-1;c.beats=0;c.flash=-50
 }
 if(c.age<0)return;
 c.age+=dt;
 const delay=pattern.marks.at(-1)||0;
 if(c.age>6.35+delay)releaseGreeting();
 if(c.released<0){
  while(c.beats<pattern.marks.length&&c.age>=3.38+pattern.marks[c.beats]){
   c.beats++;c.flash=time
  }
 }
 c.weight=c.released<0?1:1-smooth(0,s.mode==='free'?.72:.46,c.age-c.released);
 if(c.weight===0){c.age=-1;c.close=0}
}
function directGreeting(){
 const c=helloShot,s=visit,a=c.age,t=time;
 const push=smooth(.04,2.49,a)*c.weight;
 c.close=push;hearthClock.value=t;
 document.body.toggleAttribute('data-near',push>.46&&!paused);
 lensFocus.set(0,0);lamplight.value.w=0;
 pocket.visible=orbitLights.visible=false;
 if(a<0||score!==7||!guest.visible){setPurr(0);return}
 const side=c.sign,turn=smooth(0,1.46,a)*c.weight;
 const lean=smooth(1.26,2.43,a)*(1-smooth(2.92,3.84,a))*c.weight;
 const look=smooth(3.15,4.04,a)*c.weight,shy=smooth(4.48,5.72,a);
 const share=smooth(4.89,5.71,a)*c.weight;
 const nod=sin(pi*smooth(5.55,6.48,a))*c.weight;
 const together=1.064-.135*lean+.142*look;
 const paws=smooth(.42,1.62,a)*(1-smooth(1.63,1.91,a))*c.weight;
 pup.rotation.y=shortestTurn(s.dir,-side*(1.975+.164*look),turn);
 chin.rotation.set(mix(chin.rotation.x,-.168-.137*lean+.527*look+.041*cos(t*3),turn),
  mix(chin.rotation.y,side*(.006-.289*look-.156*shy),turn),mix(chin.rotation.z,side*(.118+.052*sin(3.22*t)-.19*look),turn),'YXZ');
 chin.position.y=mix(chin.position.y,.847-.055*lean+.11*look+.012*sin(2.57*t),turn);
 // The little boat is up there. Then the voyager notices who has been watching.
 chin.rotation.y-=side*.418*share;
 chin.rotation.x-=.156*share+.072*nod;
 chin.rotation.z+=side*(.205*share+.019*nod);
 chin.position.y-=.019*nod;
 tufts.forEach((ear,i)=>{
  let s=i?1:-1;
  ear.rotation.z+=s*(.074*share-.128*Math.exp(-((a-5.42-.16*s*side)**2)*73)*c.weight);
  ear.rotation.x=-.071*share+.046*nod;
 });
 spine.rotation.x-=.041*lean;
 for(let [sh,leg,f,b] of feet){
  const k=(b*side<0?pi:0)+a*9.+f*1.08;
  sh.rotation.x+=.27*sin(k)*paws;
  leg.position.y+=.133*Math.max(0,cos(k))*paws
 }
 curl.rotation.x+=turn*(.47+.082*sin(time*2));
 curl.rotation.z+=turn*.246*side;
 for(let eye of lids)eye.scale.y=mix(eye.scale.y,.081,smooth(.59,.96,lean));
 guest.rotation.y=shortestTurn(guest.rotation.y,side*(-1.267+.145*look),turn);
 guest.position.x=mix(guest.position.x,s.x+side*together,turn);
 guest.position.z=mix(guest.position.z,s.z+.044,turn);
 guestHead.position.y=mix(guestHead.position.y,.732+.067*lean+.031*look+.012*sin(3.28*t),turn);
 guestHead.rotation.set(mix(guestHead.rotation.x,-.357-.137*lean-.194*look,turn),
  mix(guestHead.rotation.y,side*(.031+.22*look+.082*shy),turn),mix(guestHead.rotation.z,-.152*side*lean+.096*sin(3.1*t),turn),'YXZ');
 guestHead.rotation.y+=.124*side*share;
 guestHead.rotation.x+=.292*share;
 guestHead.rotation.z-=.049*side*share;
 smallEars.forEach((o,i)=>o.rotation.z=(i?-1:1)*(.292+.173*turn*Math.max(0,sin(t*2.13+i))**19));
 // Use both nose transforms as constraints so the contact follows the breath.
 let m=muzzle.getWorldPosition(new V()),n=smallNose.getWorldPosition(new V());
 let diff=m.clone().sub(n);
 diff.x+=side*.032;
 guest.position.addScaledVector(diff,lean*.976);
 guest.position.y=Math.max(.034,guest.position.y);
 cottonTail.rotation.x-=.26*turn;
 for(let e of blinks)e.scale.y=mix(e.scale.y,.08,smooth(.42,.91,lean));
 for(let [p,f,b] of pawsSmall){
  p.position.y=.347;
  p.rotation.x+=paws*.253*cos(t*8+f*1.46+b*1.81);
  p.position.y-=Math.max(0,guest.position.y-.04)*1.58;
 }
 underGuest.position.x=guest.position.x;underGuest.position.z=guest.position.z;
 n=smallNose.getWorldPosition(new V());
 const center=new V(s.x+side*.48,1.34,s.z+.056);
 const tapPoint=m.clone().lerp(n,.5);
 setPurr((.47*turn+.53*lean)*(.83+.17*cos(t*3.48)));
 candleBoat(a,c.weight,tapPoint,center);
 const aspect=W/H,portrait=clamp((1.45-aspect)/.91);
 let fov=mix(38,46,portrait);
 let radius=Math.max(3.41,2.95/(aspect*2*Math.tan(fov*pi/360)));
 let view=new V(center.x-.082*side+.056*sin(a*.68),1.922+.073*look,center.z+radius);
 let aim=new V(center.x,1.341+.267*look,center.z);
 let oldTarget=new V(0,0,-1).applyQuaternion(cam.quaternion).multiplyScalar(cam.position.distanceTo(center)).add(cam.position);
 cam.position.lerp(view,push);cam.lookAt(oldTarget.lerp(aim,push));
 cam.fov=mix(cam.fov,fov,push);cam.updateProjectionMatrix();
 lensFocus.set(cam.position.distanceTo(center),push);
}

// A smaller echo of the paper boat, assembled from two wings and a folded keel.
const pocket=group(jetty),orbitLights=group(jetty),boatWings=[],beamStitches=[];
const budLight=starLight(pocket),firstSpark=starLight(orbitLights),knotLights=[];
const pGlow=shine(pocket,0,.064,-.03,0xff952b,1.49);
const foil=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:true,
 uniforms:{heat:{value:0},alpha:{value:0}},vertexShader:`varying vec3 p;varying vec3 N;void main(){
 p=position;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:textureNoise+`varying vec3 N,p;uniform float heat,alpha;
 void main(){
  float dim=.53+.35*abs(normalize(N).x)+.29*normalize(N).y;
  float flame=exp(-length(vec2(p.x,p.y-.12))*4.);
  vec3 color=mix(vec3(.303,.059,.016),vec3(1.,.73,.29),dim*dim*.61);
  color+=vec3(.31,.19,.061)*flame*(1.+heat);
  gl_FragColor=vec4(color*(.83+.21*hash2(p.xy)),alpha);
 }`});
function foldPaper(g,tri){
 let shape=new T.BufferGeometry;
 shape.setAttribute('position',new T.Float32BufferAttribute(tri.flat(),3));shape.computeVertexNormals();
 let o=mesh(g,shape,foil,0,0,0);o.renderOrder=4;
 for(let i=0;i<3;i++){
  let threadMat=new T.MeshBasicMaterial({color:0xffecb4,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  let curve=new T.LineCurve3(new V(...tri[i]),new V(...tri[(i+1)%3]));
  let seam=mesh(g,new T.TubeGeometry(curve,2,.0035,4,false),threadMat,0,0,0);seam.renderOrder=5;beamStitches.push(seam)
 }
}
for(let s of [-1,1]){
 let f=group(pocket);boatWings.push(f);
 let keel=[s*.255,-.137,.005],point=[s*.506,.149,0],left=[0,.019,.163],far=[0,.019,-.163];
 foldPaper(f,[keel,point,left]);foldPaper(f,[keel,far,point]);
 foldPaper(f,[keel,left,[0,-.142,.069]]);foldPaper(f,[keel,[0,-.142,-.069],far]);
 foldPaper(f,[[0,.241,0],[s*.21,.02,0],left])
}
for(let i=0;i<7;i++)knotLights.push(starLight(orbitLights,!!(i%3===2)));
const dancing=motes(orbitLights,Array.from({length:74},(_,i)=>[0,0,0,.031+.037*sin(1.17*i)**2]),0xffda8a,.84);
function candleBoat(a,weight,tip,center){
 const seed=smooth(2.21,2.55,a)*weight;
 if(seed<.001)return;
 let rise=smooth(2.48,3.88,a),flash=exp(-5.8*(time-helloShot.flash));
 let form=smooth(3.13,4.11,a),fade=(1-smooth(5.87,6.99,a-(pattern.marks.at(-1)||0)))*weight;
 if(fade<=0)return;
 let goal=center.clone().add(new V(.039+.068*sin(a*2),.936+.049*cos(3.6*a),.10));
 let v=tip.clone().lerp(goal,rise);v.x+=.128*sin(pi*rise);v.z+=.28*sin(pi*rise);
 pocket.position.copy(v);pocket.scale.setScalar(.264+.478*form+.057*flash);
 pocket.rotation.set(.092+.096*sin(a*2.1),.41*sin(1.7*a)+.19,.083*cos(a*2.7));
 pocket.visible=form>0;orbitLights.visible=true;
 boatWings.forEach((o,i)=>o.rotation.z=(i?1:-1)*1.22*(1-form));
 foil.uniforms.heat.value=flash;foil.uniforms.alpha.value=.86*form*fade;
 beamStitches.forEach(o=>o.material.opacity=form*.29*fade);
 shineAt(budLight,new V(.024,.267,.012),.49+.206*flash,form*fade);
 pGlow.material.opacity=(.28+.22*flash)*form*fade;
 lamplight.value.set(v.x,v.y,v.z,seed*fade*(.237+.23*flash));
 shineAt(firstSpark,v,.37+.27*flash,seed*(1-form)*fade);
 for(let i=0;i<7;i++){
  let t=i*2.399+time*1.54,r=.074+rise*.49;
  let p=v.clone().add(new V(r*cos(t),r*.33*sin(1.13*t)-.034,r*.71*sin(t)));
  shineAt(knotLights[i],p,.105+.061*sin(t+time),fade*seed*(.75+.21*cos(t*3)))
 }
 const xy=dancing.geometry.attributes.position;
 for(let i=0;i<xy.count;i++){
  let u=(time*.47+i*.618)%1,t=i*5.59+u*1.71;
  let mote=tip.clone().lerp(v,u),r=.089+.51*u**1.6;
  xy.setXYZ(i,mote.x+r*sin(t),mote.y+.087*cos(t)+.18*u*u,mote.z+.035+r*.71*cos(t))
 }
 xy.needsUpdate=true;dancing.material.uniforms.alpha.value=.83*seed*fade;
 dancing.material.uniforms.pixels.value=full.height*.5
}
// A quiet, non-musical breath texture. Air noise is pulsed at a varying rate
// and filtered into a low rumble, controlled by the existing sound switch.
let purring=null;
function setPurr(amount){
 if(!ac||!loud||paused)return;
 if(!purring&&amount>.001){
  const src=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*6,ac.sampleRate),wave=buf.getChannelData(0);
  let state=858,phase=0,last=0;
  for(let i=0;i<wave.length;i++){
   state=state*16807%2147483647;
   let t=i/ac.sampleRate,breath=.5+.5*sin(t*2*pi/2);
   phase+=(23.1+3.45*breath+.62*sin(8*t))/ac.sampleRate;
   let pulse=Math.pow(.5+.5*sin(phase*2*pi),4);
   last=.72*last+.28*(2*state/2147483647-1);
   wave[i]=last*(.19+.81*pulse)*(.48+.52*breath)*smooth(0,.093,t)*smooth(6,5.93,t)
  }
  let filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=294;
  src.buffer=buf;src.loop=true;purring=ac.createGain();purring.gain.value=0;
  src.connect(filter).connect(purring).connect(ac.destination);src.start()
 }
 if(purring)purring.gain.setTargetAtTime(amount*.195,ac.currentTime,.107)
}
resetGreeting();
