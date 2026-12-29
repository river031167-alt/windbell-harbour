(()=>{
const pick=id=>document.getElementById(id),main=pick('port'),log=pick('log'),start=pick('sail'),lang=pick('locale'),vol=pick('volume'),full=pick('expand');
let english=!/^zh/i.test(navigator.language||'en'),ready=false,failed=false;
const tr=(a,b)=>english?b:a;
function setLang(){
 document.documentElement.lang=tr('zh-CN','en');
 document.title=tr('记忆星海 · 风铃港','Sea of Memories · Windbell Harbour');
 main.querySelectorAll('[data-zh]').forEach(n=>n.textContent=english?n.dataset.en:n.dataset.zh);
 lang.textContent=tr('EN','中文');lang.setAttribute('aria-label',tr('English','简体中文'));
 vol.setAttribute('aria-label',tr('音效','Sound'));
 pick('closeLog').setAttribute('aria-label',tr('关闭指南','Close guide'));
 pick('sailLabel').textContent=failed?tr('重新加载','Retry'):ready?tr('启航','Set sail'):tr('点亮海面…','Lighting the sea…');
 pick('errNote').textContent=tr('海面没能亮起来。请在支持 WebGL 2 的 Safari、Chrome 或 Edge 中打开。','The sea could not load. Open in Safari, Chrome or Edge with WebGL 2 enabled.');
 updateFull();
}
function updateFull(){
 const active=!!document.fullscreenElement;
 full.setAttribute('aria-label',active?tr('退出全屏','Exit fullscreen'):tr('全屏','Fullscreen'));
 full.querySelector('path').setAttribute('d',active?'M4 10h6V4m4 0v6h6m0 4h-6v6m-4 0v-6H4':'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6');
}
if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
 full.hidden=false;
 full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{full.hidden=true}};
 document.addEventListener('fullscreenchange',updateFull);
}
setLang();
lang.onclick=()=>{english=!english;if(ready)pick('lang').click();setLang()};
vol.onclick=()=>{const next=vol.getAttribute('aria-pressed')!=='true';if(ready)pick('sound').click();vol.setAttribute('aria-pressed',next)};
pick('guide').onclick=()=>log.showModal();
pick('closeLog').onclick=()=>log.close();
log.onclick=e=>{if(e.target===log){let box=log.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY>box.bottom||e.clientY<box.top)log.close()}};
start.onclick=()=>{if(failed){location.reload();return}if(ready){start.blur();pick('go').click()}};
window.addEventListener('keydown',e=>{
 if(!document.body.classList.contains('intro'))return;
 e.stopImmediatePropagation();
 if(log.open||e.target.closest('button, a'))return;
 if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)start.click()}
},true);
document.addEventListener('DOMContentLoaded',()=>{
 if(!document.querySelector('canvas')||!pick('go')||pick('go').hidden||pick('fallback')){
  failed=true;main.classList.add('fault');pick('errNote').hidden=false;start.disabled=false;vol.hidden=true;setLang();return;
 }
 if(english)pick('lang').click();
 if(vol.getAttribute('aria-pressed')==='false')pick('sound').click();
 ready=true;setLang();start.disabled=false;
 requestAnimationFrame(()=>requestAnimationFrame(()=>main.classList.add('live')));
});
})();