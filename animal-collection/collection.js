'use strict';
const pageSize=24;
const series={regional:'日本各地',festival:'台灣節日',achievement:'學習成就'};
const $=sel=>document.querySelector(sel);
const nav=$('.series'),cards=$('#cards'),heading=$('#series-heading'),note=$('#series-note'),notice=$('#notice'),pager=$('.pager');
const previous=$('#previous'),next=$('#next');
let list=[],kind='regional',page=0;
function el(tag,text,cls){
 const node=document.createElement(tag); if(text)node.textContent=text;
 if(cls)node.className=cls;
 return node;
}
function animalProfile(p){
 if(!p||!['name','hobby','saying'].every(key=>typeof p[key]?.zh==='string'&&typeof p[key]?.ja==='string'&&p[key].zh&&p[key].ja))return null;
 const details=el('details',null,'animal-profile-details');
 details.append(el('summary',p.name.zh+'｜角色小檔案'));
 const dl=el('dl');
 for(const [key,label] of [['name','名字'],['hobby','興趣'],['saying','喜歡的一句話']]){
   dl.append(el('dt',label));
   const value=el('dd',p[key].zh);const ja=el('span',p[key].ja);ja.lang='ja';value.append(ja);dl.append(value);
 }
 details.append(dl);return details;
}
function readOnlyAchievement(r){return r?.series==='achievement'&&r.previewOnly===true&&/^A(?:3[3-9]|4[0-9]|50)$/.test(r.id)&&r.portrait==='general-achievement-preview/portraits/'+r.id+'.webp';}
function safePreviewPortrait(r){return r.series!=='regional'&&typeof r.portrait==='string'&&/^(?:animal-collection|general-regional-preview|general-festival-preview|general-achievement-preview)\/portraits\/[a-zA-Z0-9-]+\.webp$/.test(r.portrait)&&r.portrait.split('/').at(-1)===r.id+'.webp'?'../'+r.portrait:r.mask;}
function draw(move=false){
 const subset=list.filter(x=>x.series===kind);
 const pages=Math.ceil(subset.length/pageSize);
 page=Math.max(0,Math.min(page,pages-1));
 cards.replaceChildren();
 for(const item of subset.slice(page*pageSize,(page+1)*pageSize)){
   const card=el('li'); card.dataset.id=item.id;
   const portrait=el('img'); portrait.src=safePreviewPortrait(item); portrait.alt=''; portrait.width=160; portrait.height=160; portrait.decoding='async'; portrait.loading='lazy';
   portrait.addEventListener('error',()=>{list=list.filter(x=>x.id!==item.id); if(list.some(x=>x.series===kind)){buttons();draw();}else if(list.length){kind=list[0].series;page=0;buttons();draw();}else{nav.hidden=true;$('section').hidden=true;notice.hidden=false;notice.textContent='目前無法顯示圖鑑。';}},{once:true});
   card.append(portrait,el('p',item.label,'locality'));
   if(item.ja&&item.label!==item.ja){const ja=el('p',item.ja,'locality-ja');ja.lang='ja';card.append(ja);}
   const profile=animalProfile(item.profile); if(profile)card.append(profile);
   if (item.caption?.zh && item.caption?.ja && /^https:\/\//.test(item.caption.source||'')) {
     const details=el('details',null,'regional-caption');
     const jp=el('p',item.caption.ja);jp.lang='ja';
     const source=el('a','查閱官方資料');source.href=item.caption.source;source.target='_blank';source.rel='noopener';
     details.append(el('summary','看看角色的由來'),el('p',item.caption.zh),jp,source);
     card.append(details);
   }
   card.append(el('p',item.series==='regional'?'尚未開放領取':'圖鑑預覽・不在抽獎池','state'));
   cards.append(card);
 }
 for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.series===kind));
 heading.textContent=series[kind];
 note.textContent=subset.length+' 隻 · 第 '+(page*pageSize+1)+'–'+Math.min((page+1)*pageSize,subset.length)+' 隻';
 pager.hidden=pages<2; previous.disabled=page===0; next.disabled=page>=pages-1;
 $('#page-count').textContent=(page+1)+' / '+pages;
 if(move){heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});}
}
function buttons(){
 nav.replaceChildren();
 for(const [key,label] of Object.entries(series)){
  const total=list.filter(x=>x.series===key).length; if(!total)continue;
  const button=el('button',label+' '+total);button.type='button';button.dataset.series=key;
  button.addEventListener('click',()=>{kind=key;page=0;draw();});nav.append(button);
 }
}
previous.addEventListener('click',()=>{page--;draw(true);});
next.addEventListener('click',()=>{page++;draw(true);});
(async()=>{
 try{
  const response=await fetch('./collection.json?v=263');
  if(!response.ok)throw Error('collection');
  const raw=await response.json();
  const known=new Set();
  list=raw.filter(x=>x&&Object.hasOwn(series,x.series)&&/^[A-Za-z0-9-]+$/.test(x.id)&&(x.mask==='silhouettes/'+x.id+'.svg'||readOnlyAchievement(x))&&typeof x.label==='string'&&x.label&&!known.has(x.id)&&(known.add(x.id),true));
  if(!list.length){notice.textContent='目前沒有可顯示的角色。';return;}
  const requested=new URLSearchParams(location.search).get('series');
  if(list.some(x=>x.series===requested))kind=requested;
  else if(!list.some(x=>x.series===kind))kind=list[0].series;
  buttons();nav.hidden=false;$('section').hidden=false;notice.hidden=true;draw();
 }catch{notice.textContent='圖鑑暫時無法載入，請重新整理。';}
})();
