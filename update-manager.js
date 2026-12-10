(() => {
  'use strict';
  const current=document.querySelector('meta[name="app-version"]')?.content||'0';
  const button=document.getElementById('updateButton');
  const supported=/^https?:$/.test(location.protocol);
  const scope=supported?new URL('./',location.href):null;
  const neededIdle=8000;
  let checking=null, pending='', lastCheck=0, lastInput=0, timer=0, applying=false, manualInProgress=false, reloading=false;
  const tried=new Set();
  const message=msg=>window.dispatchEvent(new CustomEvent('app-toast',{detail:msg}));
  const newer=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0;}return false;};
  async function network(url){
    const controller=new AbortController(), limit=setTimeout(()=>controller.abort(),6000);
    try{const res=await fetch(url,{cache:'no-store',signal:controller.signal});if(!res.ok)throw Error('HTTP '+res.status);return await res.text();}finally{clearTimeout(limit);}
  }
  async function fetchVersion(){
    const url=new URL('version.json',scope);url.searchParams.set('_',String(Date.now()));
    const data=JSON.parse(await network(url));if(!/^\d+\.\d+\.\d+$/.test(data.version))throw Error('invalid version');return data.version;
  }
  async function updateWorker(){
    if(!('serviceWorker' in navigator))return;
    const reg=await navigator.serviceWorker.register(new URL('sw.js',scope),{scope:scope.href,updateViaCache:'none'});
    await reg.update().catch(()=>{});
  }
  function rename(version){
    if(!button)return;
    button.textContent=version?'有新版':'更新';
    button.title=version?'目前 '+current+'；最新 '+version:'目前版本 '+current;
    if(version)button.dataset.updateAvailable=version;else delete button.dataset.updateAvailable;
  }
  function reload(version){
    reloading=true;
    const url=new URL(location.href);url.searchParams.set('_rev',version);url.searchParams.set('_refresh',Date.now().toString());location.replace(url.href);
  }
  function alreadyTried(version){
    if(tried.has(version))return true;
    try{return Boolean(sessionStorage.getItem('jp-update-attempt:'+scope.pathname+':'+version));}catch{return new URL(location.href).searchParams.get('_rev')===version;}
  }
  function recordAttempt(version){
    tried.add(version);
    try{sessionStorage.setItem('jp-update-attempt:'+scope.pathname+':'+version,'1');}catch{}
  }
  function blocked(){
    if(!supported||navigator.onLine===false||document.hidden||document.body?.dataset.route!=='home')return true;
    if(document.getElementById('modalRoot')?.childElementCount)return true;
    if(document.activeElement?.matches('input,select,textarea,[contenteditable="true"]'))return true;
    if(window.speechSynthesis?.speaking||window.speechSynthesis?.pending)return true;
    const radio=window.RadioUI?.getState?.();
    return Boolean(radio?.wantsPlayback||radio?.panelOpen||['playing','loading','buffering'].includes(radio?.status));
  }
  async function ready(version){
    const index=new URL('index.html',scope);
    const correct=text=>text.includes('name="app-version" content="'+version+'"');
    if('serviceWorker' in navigator&&window.caches){
      const key='japanese-tw-navi-scope:'+scope.pathname+':'+version;
      if((await caches.keys()).includes(key)){
        const cached=await (await caches.open(key)).match(index);
        if(cached&&correct(await cached.text()))return true;
      }
      return false;
    }
    index.searchParams.set('_check',String(Date.now()));
    return correct(await network(index));
  }
  function schedule(delay=600){
    clearTimeout(timer);
    if(!pending||reloading||alreadyTried(pending))return;
    timer=setTimeout(applyIfSafe,delay);
  }
  async function applyIfSafe(){
    const version=pending;
    if(!version||applying||manualInProgress||reloading||alreadyTried(version))return;
    if(blocked()){
      if(!document.hidden&&navigator.onLine!==false&&document.body?.dataset.route==='home')schedule(5000);
      return;
    }
    const remaining=neededIdle-(Date.now()-lastInput);
    if(remaining>0){schedule(remaining);return;}
    applying=true;
    try{
      if(await ready(version)){
        if(version===pending&&!blocked()&&Date.now()-lastInput>=neededIdle&&!manualInProgress){
          recordAttempt(version);
          reload(version);
        }else if(pending&&!reloading){schedule();}
      }else schedule(5000);
    }catch{schedule(5000);}
    finally{applying=false;}
  }
  async function check(){
    if(!supported||navigator.onLine===false||manualInProgress||reloading)return;
    if(checking)return checking;
    lastCheck=Date.now();
    checking=(async()=>{try{
      const latest=await fetchVersion();
      pending=newer(latest,current)?latest:'';
      rename(pending);
      await updateWorker().catch(()=>{});
      schedule();
    }catch{/* Offline or incomplete publication: keep the open lesson. */}
    finally{checking=null;}})();
    return checking;
  }
  async function manual(){
    if(!button||button.disabled||reloading)return;
    if(!supported){message('請使用 Safari 或 Chrome 開啟網頁後更新。');return;}
    if(navigator.onLine===false){message('目前離線，連線後再更新。');return;}
    manualInProgress=true;button.disabled=true;button.textContent='確認中';
    try{
      const latest=await fetchVersion();
      await updateWorker().catch(()=>{});
      if(newer(latest,current)){recordAttempt(latest);reload(latest);return;}
      message('目前已是最新版 V'+current.split('.').at(-1)+'。');
    }catch{message('無法確認最新版，已保留目前教材與學習紀錄。');}
    finally{manualInProgress=false;button.disabled=false;if(!reloading){rename(pending);schedule();}}
  }
  window.JPUpdate={manual,check};
  if(supported){
    const activity=()=>{lastInput=Date.now();if(pending)schedule(neededIdle);};
    const resume=()=>{if(document.hidden)return;if(Date.now()-lastCheck>15000)void check();else schedule();};
    lastInput=Date.now();
    window.addEventListener('load',()=>check(),{once:true});
    window.addEventListener('online',()=>check());
    window.addEventListener('pageshow',resume);
    document.addEventListener('visibilitychange',resume);
    window.addEventListener('radio-state-change',()=>schedule());
    window.addEventListener('popstate',resume);
    for(const type of ['pointerdown','keydown','input','scroll','focusout'])window.addEventListener(type,activity,{passive:true,capture:true});
    const observer=new MutationObserver(()=>schedule());
    observer.observe(document.body,{attributes:true,attributeFilter:['data-route']});
    const modal=document.getElementById('modalRoot');if(modal)observer.observe(modal,{childList:true});
    navigator.serviceWorker?.addEventListener('controllerchange',()=>schedule());
    setInterval(()=>{if(!document.hidden)void check();},180000);
  }
})();
