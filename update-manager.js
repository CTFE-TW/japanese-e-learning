(() => {
  'use strict';
  const current = document.querySelector('meta[name="app-version"]')?.content || '0';
  const button = document.getElementById('updateButton');
  const supported = /^https?:$/.test(location.protocol);
  const scope = supported ? new URL('./', location.href) : null;
  let checking = null, lastCheck = 0;
  const message = msg => window.dispatchEvent(new CustomEvent('app-toast', {detail:msg}));
  const newer = (a,b) => { const x=a.split('.').map(Number),y=b.split('.').map(Number); for(let i=0;i<Math.max(x.length,y.length);i++){const diff=(x[i]||0)-(y[i]||0);if(diff)return diff>0;}return false; };
  async function fetchVersion() {
    const url = new URL('version.json',scope);url.searchParams.set('_',String(Date.now()));
    const controller = new AbortController();const timer=setTimeout(()=>controller.abort(),6000);
    try { const res=await fetch(url,{cache:'no-store',signal:controller.signal}); if(!res.ok)throw Error('version '+res.status);const data=await res.json();if(!/^\d+\.\d+\.\d+$/.test(data.version))throw Error('invalid version');return data.version; }
    finally{clearTimeout(timer);}
  }
  async function updateWorker() {
    if(!('serviceWorker' in navigator))return;
    const reg=await navigator.serviceWorker.register(new URL('sw.js',scope),{scope:scope.href,updateViaCache:'none'});
    await reg.update().catch(()=>{});
  }
  function reload(version) {
    const url=new URL(location.href);url.searchParams.set('_rev',version);url.searchParams.set('_refresh',Date.now().toString());location.replace(url.href);
  }
  function mark(version) {if(button){button.textContent='有新版';button.title='目前 '+current+'；最新 '+version;button.dataset.updateAvailable=version;}}
  function attempted(version){try{const key='jp-update-attempt:'+scope.pathname+':'+version;if(sessionStorage.getItem(key))return true;sessionStorage.setItem(key,'1');return false;}catch{return new URL(location.href).searchParams.get('_rev')===version;}}
  async function check(startup=false){
    if(!supported||navigator.onLine===false)return;
    if(checking)return checking;
    lastCheck=Date.now();
    checking=(async()=>{try{const latest=await fetchVersion();if(newer(latest,current)){mark(latest);if(startup&&!attempted(latest)){reload(latest);return;} }else if(button){button.textContent='更新';button.title='目前版本 '+current;delete button.dataset.updateAvailable;}await updateWorker().catch(()=>{});}catch{ /* keep offline access, and never clear study progress */ }finally{checking=null;}})();return checking;
  }
  async function manual(){
    if(!button||button.disabled)return;
    if(!supported){message('請使用 Safari 或 Chrome 開啟網頁後更新。');return;}
    if(navigator.onLine===false){message('目前離線，連線後再更新。');return;}
    button.disabled=true;button.textContent='確認中';
    try{const latest=await fetchVersion();if(newer(latest,current)){mark(latest);reload(latest);return;}message('目前已是最新版 V'+current.split('.').at(-1)+'。');await updateWorker().catch(()=>{});reload(current);}
    catch{message('無法確認最新版，已保留目前教材與學習紀錄。');button.textContent='更新';button.disabled=false;}
  }
  window.JPUpdate={manual,check};
  if(supported){window.addEventListener('load',()=>check(true),{once:true});window.addEventListener('online',()=>check(false));document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastCheck>15000)check(false);});window.addEventListener('pageshow',e=>{if(e.persisted)check(false);});setInterval(()=>{if(!document.hidden)check(false);},180000);}
})();
