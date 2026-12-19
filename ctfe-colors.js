(() => {
  'use strict';
  const key = 'ctfe-study-color-theme';
  const palettes = {
    forest: {label:'森林綠', bg:'#f8f7f2'},
    ocean: {label:'海洋藍', bg:'#f3f7fa'},
    clay: {label:'暖陶棕', bg:'#fbf6f1'},
    lavender: {label:'薰衣紫', bg:'#f7f5fb'},
    graphite: {label:'石墨灰', bg:'#f5f6f7'}
  };
  function apply(value) {
    const name = Object.hasOwn(palettes, value) ? value : 'forest';
    document.documentElement.dataset.ctfeColor = name;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#ffffff');
    const control = document.getElementById('ctfeColorChoice');
    if(control) control.value = name;
    return name;
  }
  let stored;
  try {stored=localStorage.getItem(key);} catch (_) {}
  apply(stored);
  function mount() {
    const header=document.querySelector('.app-header');
    if(!header || document.getElementById('ctfeColorChoice')) return;
    const bar=document.createElement('div');
    bar.className='ctfe-appearance';
    bar.innerHTML='<label for="ctfeColorChoice"><span class="ctfe-color-dot" aria-hidden="true"></span>配色</label><select id="ctfeColorChoice" aria-label="網站配色">'+Object.entries(palettes).map(([value,p])=>'<option value="'+value+'">'+p.label+'</option>').join('')+'</select><span class="ctfe-color-status" role="status" aria-live="polite"></span>';
    header.after(bar);
    const select=bar.querySelector('select');
    select.value=document.documentElement.dataset.ctfeColor;
    select.addEventListener('change',()=>{
      const name=apply(select.value);
      let saved=true;
      try {localStorage.setItem(key,name);} catch (_) {saved=false;}
      bar.querySelector('[role="status"]').textContent=saved ? '已套用，這個瀏覽器會記住選擇。' : '已套用，這個瀏覽器無法儲存選擇。';
    });
  }
  window.addEventListener('storage',event=>{if(event.key===key)apply(event.newValue);});
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
