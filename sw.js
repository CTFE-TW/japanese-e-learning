const VERSION='1.0.105';
const SCOPE=new URL(self.registration.scope);
const PREFIX='japanese-tw-navi-scope:'+SCOPE.pathname+':';
const CACHE=PREFIX+VERSION;
const ASSETS=["workshop-collection-v99.js?v=1.0.105","general-kanji-v88.js?v=1.0.105", "general-course-v87.js?v=1.0.105", "home-photos-v54.js?v=1.0.105", "assets/ctfe-logo.png?v=1.0.105", "breakdown-v43.js?v=1.0.105", "reading-support-v32.js?v=1.0.105", "vocab-readings-v31.js?v=1.0.105", "layout-v26.css?v=1.0.105", "cheers-v21.js?v=1.0.105", "app.js?v=1.0.105", "application-v07.js?v=1.0.105", "assets/CREDITS.txt?v=1.0.105", "assets/japan-fuji.jpg?v=1.0.105", "career-v11.css?v=1.0.105", "career-v11.js?v=1.0.105", "data.js?v=1.0.105", "dictionary-lesson-merge-v040.js?v=1.0.105", "dictionary.js?v=1.0.105", "foundation-lessons-v040.js?v=1.0.105", "icons/icon-192.png?v=1.0.105", "icons/icon-512.png?v=1.0.105", "kana-next-v040.js?v=1.0.105", "kana-practice-full.js?v=1.0.105", "manifest.webmanifest?v=1.0.105", "navi-theme.css?v=1.0.105", "navigation.js?v=1.0.105", "particles-v08.css?v=1.0.105", "particles-v08.js?v=1.0.105", "pro-dialogues-v16.js?v=1.0.105", "radio-data.js?v=1.0.105", "radio-ui.js?v=1.0.105", "sky-theme.css?v=1.0.105", "styles.css?v=1.0.105", "update-manager.js?v=1.0.105", "assets/tool-characters/spanner.webp?v=1.0.105", "assets/tool-characters/screwdriver.webp?v=1.0.105", "assets/tool-characters/hex.webp?v=1.0.105", "assets/tool-characters/combination.webp?v=1.0.105", "assets/tool-characters/adjustable.webp?v=1.0.105", "assets/tool-characters/ratchet.webp?v=1.0.105", "assets/tool-characters/nipper.webp?v=1.0.105", "assets/tool-characters/pliers.webp?v=1.0.105", "assets/tool-characters/longnose.webp?v=1.0.105", "assets/tool-characters/cablecutter.webp?v=1.0.105", "assets/tool-characters/cutter.webp?v=1.0.105", "assets/tool-characters/pipecutter.webp?v=1.0.105", "assets/tool-characters/tape.webp?v=1.0.105", "assets/tool-characters/ruler.webp?v=1.0.105", "assets/tool-characters/caliper.webp?v=1.0.105", "assets/tool-characters/feeler.webp?v=1.0.105", "assets/tool-characters/multimeter.webp?v=1.0.105", "assets/tool-characters/torque.webp?v=1.0.105", "assets/tool-characters/hammer.webp?v=1.0.105", "assets/tool-characters/drillbit.webp?v=1.0.105", "assets/tool-characters/saw.webp?v=1.0.105", "assets/tool-characters/riveter.webp?v=1.0.105", "assets/tool-characters/stripper.webp?v=1.0.105", "assets/tool-characters/solder.webp?v=1.0.105", "assets/tool-characters/toolbox.webp?v=1.0.105", "assets/tool-characters/drill.webp?v=1.0.105", "assets/tool-characters/circularsaw.webp?v=1.0.105", "assets/tool-characters/impact.webp?v=1.0.105", "assets/tool-characters/nailer.webp?v=1.0.105", "assets/tool-characters/impact-makita.webp?v=1.0.105", "assets/tool-characters/extra-01.webp?v=1.0.105", "assets/tool-characters/extra-02.webp?v=1.0.105", "assets/tool-characters/extra-03.webp?v=1.0.105", "assets/tool-characters/extra-04.webp?v=1.0.105", "assets/tool-characters/extra-05.webp?v=1.0.105", "assets/tool-characters/extra-06.webp?v=1.0.105", "assets/tool-characters/extra-14.webp?v=1.0.105", "assets/tool-characters/extra-07.webp?v=1.0.105", "assets/tool-characters/extra-08.webp?v=1.0.105", "assets/tool-characters/extra-09.webp?v=1.0.105", "assets/tool-characters/extra-10.webp?v=1.0.105", "assets/tool-characters/extra-11.webp?v=1.0.105", "assets/tool-characters/extra-12.webp?v=1.0.105", "assets/tool-characters/extra-13.webp?v=1.0.105", "assets/tool-characters/extra-15.webp?v=1.0.105", "assets/tool-characters/extra-16.webp?v=1.0.105", "assets/tool-characters/extra-17.webp?v=1.0.105", "assets/tool-characters/extra-18.webp?v=1.0.105", "assets/tool-characters/extra-19.webp?v=1.0.105", "assets/tool-characters/extra-20.webp?v=1.0.105", "assets/tool-characters/extra-21.webp?v=1.0.105", "assets/tool-characters/extra-22.webp?v=1.0.105", "assets/tool-characters/extra-23.webp?v=1.0.105", "assets/tool-characters/extra-24.webp?v=1.0.105", "assets/tool-characters/extra-25.webp?v=1.0.105", "assets/tool-characters/extra-26.webp?v=1.0.105", "assets/tool-characters/extra-27.webp?v=1.0.105", "assets/tool-characters/extra-28.webp?v=1.0.105", "assets/tool-characters/extra-29.webp?v=1.0.105", "assets/tool-characters/extra-30.webp?v=1.0.105", "icons/ctfe-icon.svg?v=1.0.105", "icons/apple-touch-icon.png?v=1.0.105"];
const INDEX=new URL('index.html',SCOPE).href;
const URLS=new Set(ASSETS.map(f=>new URL(f,SCOPE).href));
const fresh=request=>fetch(new Request(request,{cache:'no-store'}));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const index=await fresh(INDEX+'?_install='+VERSION+'-'+Date.now());
  if(!index.ok||!(await index.clone().text()).includes('content="'+VERSION+'"'))throw Error('Release index mismatch');
  await cache.addAll(ASSETS.map(f=>new Request(new URL(f,SCOPE),{cache:'reload'})));
  await cache.put(INDEX,index);
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
    else if(/^japanese-tw-navi-v\d+[-a-z0-9]*$/.test(key)){const old=await caches.open(key);const requests=await old.keys();if(requests.length&&requests.every(req=>req.url.startsWith(SCOPE.href))){const oldIndex=await old.match(INDEX);if(oldIndex)await caches.delete(key);}}
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);if(req.method!=='GET'||!url.href.startsWith(SCOPE.href))return;
  if(url.pathname===new URL('version.json',SCOPE).pathname||url.pathname===new URL('sw.js',SCOPE).pathname)return;
  if(req.destination==='audio'||req.destination==='video'||req.headers.has('range'))return;
  if(req.mode==='navigate'){
    event.respondWith((async()=>{try{const response=await fresh(req);if(response.ok)return response;throw Error('HTTP '+response.status);}catch{const cached=await (await caches.open(CACHE)).match(INDEX);return cached||Response.error();}})());return;
  }
  if(URLS.has(url.href))event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(req)||await fresh(req);})());
});
