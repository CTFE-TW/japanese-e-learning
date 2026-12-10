(() => {
  'use strict';
  const current=document.querySelector('meta[name="app-version"]')?.content||'0';
  const button=document.getElementById('updateButton');
  const supported=/^https?:$/.test(location.protocol);
  const scope=supported?new URL('./',location.href):null;
  const neededIdle=8000, retryCooldown=120000;
  let checking=null, pending='', lastCheck=0, lastInput=0, timer=0, applying=false, manualInProgress=false, reloading=false;
  const tried=new Map();
  let workerCheck=null, fallbackCheck=null;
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
    if(workerCheck)return workerCheck;
    workerCheck=(async()=>{
      const reg=await navigator.serviceWorker.register(new URL('sw.js',scope),{scope:scope.href,updateViaCache:'none'});
      await reg.update().catch(()=>{});
    })().catch(()=>{}).finally(()=>{workerCheck=null;});
    return workerCheck;
  }
  function rename(version){
    if(!button)return;
    if(version){
      const badge=document.createElement('span');badge.className='ctfe-update-kicker';badge.textContent='有新版';
      const cta=document.createElement('strong');cta.className='ctfe-update-cta';cta.textContent='點此更新';
      button.replaceChildren(badge,cta);
      button.dataset.updateAvailable=version;
      button.setAttribute('aria-label','有新版，點此更新');
      button.title='點此更新；目前 '+current+'，最新 '+version;
    }else{
      button.textContent='更新';
      delete button.dataset.updateAvailable;
      button.removeAttribute('aria-label');
      button.title='目前版本 '+current;
    }
  }
  const receiptKey=()=> 'ctfe-manual-update:'+scope.pathname;
  function completedManualVersion(){
    if(!supported)return '';
    try{
      const url=new URL(location.href), stamp=Number(url.searchParams.get('_refresh'));
      const r=JSON.parse(sessionStorage.getItem(receiptKey())||'null');
      return r?.version===current&&r.stamp===stamp&&stamp>0&&Date.now()-stamp>=0&&Date.now()-stamp<300000&&url.searchParams.get('_rev')===current?current:'';
    }catch{return '';}
  }
  function clearManualReceipt(){
    if(!supported)return;
    try{sessionStorage.removeItem(receiptKey());}catch{}
  }
  function reload(version,manual=false){
    reloading=true;
    const stamp=Date.now();
    const url=new URL(location.href);url.searchParams.set('_rev',version);url.searchParams.set('_refresh',stamp.toString());
    if(manual){try{sessionStorage.setItem(receiptKey(),JSON.stringify({version,stamp}));}catch{}}
    location.replace(url.href);
  }
  function alreadyTried(version){
    const key='jp-update-attempt:'+scope.pathname+':'+version;
    let last=tried.get(version)||0;
    try{const saved=Number(sessionStorage.getItem(key));if(saved>1000000)last=Math.max(last,saved);}catch{}
    const url=new URL(location.href);
    if(url.searchParams.get('_rev')===version)last=Math.max(last,Number(url.searchParams.get('_refresh'))||0);
    return last>0&&Date.now()-last<retryCooldown;
  }
  function recordAttempt(version){
    const now=Date.now();
    tried.set(version,now);
    try{sessionStorage.setItem('jp-update-attempt:'+scope.pathname+':'+version,String(now));}catch{}
  }
  function blocked(){
    if(!supported||navigator.onLine===false||document.hidden||document.body?.dataset.route!=='home')return true;
    if(document.getElementById('modalRoot')?.childElementCount||document.querySelector('dialog[open]'))return true;
    if(document.activeElement?.matches('input,select,textarea,[contenteditable="true"]'))return true;
    if(window.speechSynthesis?.speaking||window.speechSynthesis?.pending)return true;
    const radio=window.RadioUI?.getState?.();
    return Boolean(radio?.wantsPlayback||radio?.panelOpen||['playing','loading','buffering'].includes(radio?.status));
  }
  async function ready(version){
    const index=new URL('index.html',scope);
    const correct=text=>text.includes('name="app-version" content="'+version+'"');
    if('serviceWorker' in navigator&&window.caches){
      try{
        const key='japanese-tw-navi-scope:'+scope.pathname+':'+version;
        if((await caches.keys()).includes(key)){
          const cached=await (await caches.open(key)).match(index);
          if(cached&&correct(await cached.text()))return true;
        }
      }catch{/* Cache storage may be disabled independently of the network. */}
    }
    // A usable network release is enough, even if this device cannot build a worker cache.
    if(fallbackCheck?.version===version&&Date.now()-fallbackCheck.time<12000)return fallbackCheck.promise;
    const promise=(async()=>{
      index.searchParams.set('_check',String(Date.now()));
      const html=await network(index);
      if(!correct(html))return false;
      const doc=new DOMParser().parseFromString(html,'text/html');
      const links=[...doc.querySelectorAll('script[src],link[rel="stylesheet"][href]')]
        .map(el=>new URL(el.getAttribute(el.tagName==='SCRIPT'?'src':'href'),index))
        .filter(url=>url.origin===scope.origin&&url.pathname.startsWith(scope.pathname));
      if(!links.some(url=>url.pathname===new URL('app.js',scope).pathname)||links.some(url=>url.searchParams.get('v')!==version))return false;
      // Updating must not navigate to an index while required JS or CSS is still deploying.
      return (await Promise.all(links.map(async url=>{
        url.searchParams.set('_check',String(Date.now()));
        try{const text=await network(url);return Boolean(text.trim())&&!/^\s*</.test(text);}catch{return false;}
      }))).every(Boolean);
    })().catch(()=>false);
    fallbackCheck={version,time:Date.now(),promise};
    return promise;
  }
  function schedule(delay=600){
    clearTimeout(timer);
    if(!pending||reloading)return;
    timer=setTimeout(applyIfSafe,alreadyTried(pending)?Math.max(delay,retryCooldown):delay);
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
      schedule();
      void updateWorker();
    }catch{/* Offline or incomplete publication: keep the open lesson. */}
    finally{checking=null;}})();
    return checking;
  }
  async function manual(){
    if(!button||button.disabled||reloading)return;
    if(!supported){message('請使用 Safari 或 Chrome 開啟網頁後更新。');return;}
    if(navigator.onLine===false){message('目前離線，連線後再更新。');return;}
    manualInProgress=true;button.disabled=true;button.textContent='確認中';button.setAttribute('aria-label','正在確認新版');
    try{
      const latest=await fetchVersion();
      void updateWorker();
      if(newer(latest,current)){
        pending=latest;
        if(await ready(latest)){recordAttempt(latest);reload(latest,true);return;}
        message('新版正在準備中，目前教材與學習紀錄都已保留。');
        return;
      }
      message('目前已是最新版 V'+current.split('.').at(-1)+'。');
    }catch{message('無法確認最新版，已保留目前教材與學習紀錄。');}
    finally{manualInProgress=false;button.disabled=false;if(!reloading){rename(pending);schedule();}}
  }
  window.JPUpdate={manual,check,completedManualVersion,clearManualReceipt};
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
