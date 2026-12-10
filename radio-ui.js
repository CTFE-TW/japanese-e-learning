(() => {
  'use strict';

  const DATA = window.MARKET_BASE_RADIO;
  if (!DATA || !Array.isArray(DATA.stations) || DATA.stations.length === 0) return;

  const STORAGE_KEY = 'market-base-tw.radio.v1';
  const stationMap = new Map(DATA.stations.map(station => [station.id, station]));
  const escapeHTML = value => String(value ?? '').replace(/[&<>'"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[char]));
  const loadPreference = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        stationId: stationMap.has(saved.stationId) ? saved.stationId : DATA.defaultStationId,
        volume: Number.isFinite(Number(saved.volume)) ? Math.min(1, Math.max(0, Number(saved.volume))) : 0.78
      };
    } catch (error) {
      return { stationId: DATA.defaultStationId, volume: 0.78 };
    }
  };
  const preference = loadPreference();
  const state = {
    stationId: preference.stationId,
    catalog: 'music',
    volume: preference.volume,
    status: 'idle',
    message: '',
    hasInteracted: false,
    panelOpen: false,
    wantsPlayback: false,
    sourceStationId: '',
    initialized: false
  };
  const RECOVERY_DELAY_MS = 8000;
  let audio = null;
  let playerRoot = null;
  let recoveryTimer = null;
  let playGeneration = 0;
  const newsCache = new Map();
  const newsRequests = new Map();
  const episodeRules = {
    nhk: /^https:\/\/www\.nhk\.or\.jp\/s-media\/(?:news|F1164)\/podcast\/audio\/[a-z0-9_]+\.mp3$/i,
    nikkei: /^https:\/\/traffic\.megaphone\.fm\/NRBC\d+\.mp3(?:\?[^#]*)?$/i,
    session: /^https:\/\/(?:pdst\.fm\/e\/pscrb\.fm\/rss\/p\/)?traffic\.megaphone\.fm\/TBS\d+\.mp3(?:\?[^#]*)?$/i,
    jwave: /^https:\/\/traffic\.megaphone\.fm\/JWAV\d+\.mp3(?:\?[^#]*)?$/i,
    newsParade: /^https:\/\/traffic\.omny\.fm\/d\/clips\/92f07af0-df9c-498e-a68a-ab4201477bd9\/53510f47-30f6-4032-9b72-aeca00662d2b\/[a-f0-9-]+\/audio\.mp3(?:\?[^#]*)?$/i,
    bayfm: /^https:\/\/traffic\.omny\.fm\/d\/clips\/bb765a38-8102-49b9-a89b-abff012a2b97\/01ef91e6-6b43-4306-b299-ac06002d1bc4\/[a-f0-9-]+\/audio\.mp3(?:\?[^#]*)?$/i,
    cozy: /^https:\/\/traffic\.omny\.fm\/d\/clips\/67122501-9b17-4d77-84bd-a93d00dc791e\/3c31cad9-230a-4a5f-b487-a9de001adcdd\/[a-f0-9-]+\/audio\.mp3(?:\?[^#]*)?$/i
  };
  const isRecorded = station => !!(station.feedUrl || station.recorded);
  function resolveNews(station) {
    const cached = newsCache.get(station.id);
    if (cached && Date.now() - cached.fetched < 5 * 60_000) return Promise.resolve(cached);
    if (newsRequests.has(station.id)) return newsRequests.get(station.id);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const request = (async () => {
      const response = await fetch(station.feedUrl, { signal: controller.signal, cache: 'no-cache', credentials: 'omit' });
      if (!response.ok) throw new Error('News feed unavailable');
      const xml = new DOMParser().parseFromString(await response.text(), 'text/xml');
      const entries = [...xml.querySelectorAll('channel > item')].map(item => ({
        title: item.querySelector('title')?.textContent?.trim() || '',
        date: Date.parse(item.querySelector('pubDate')?.textContent || ''),
        url: item.querySelector('enclosure')?.getAttribute('url') || ''
      })).filter(item => item.title && (!station.titlePrefix || item.title.startsWith(station.titlePrefix)) &&
        (!station.filterTitles || new RegExp(station.filterTitles).test(item.title)) && item.date <= Date.now() && (!station.maxAgeHours || item.date >= Date.now() - station.maxAgeHours * 3_600_000) &&
        episodeRules[station.mediaRule || 'nhk']?.test(item.url))
        .sort((a, b) => b.date - a.date);
      if (!entries.length) throw new Error('No available bulletin');
      const data = { ...entries[0], fetched: Date.now() };
      newsCache.set(station.id, data);
      return data;
    })().finally(() => { clearTimeout(timer); newsRequests.delete(station.id); });
    newsRequests.set(station.id, request);
    return request;
  }
  const currentProgram = station => (station.feedUrl && newsCache.get(station.id)?.title) || station.programZh;
  const warmNews = station => { if (station.feedUrl) resolveNews(station).catch(() => {}); };
  function retireAudio() {
    const old = audio; audio = null; state.sourceStationId = "";
    if(old){old.pause();old.removeAttribute("src");old.load();old.remove?.();}
  }

  function clearRecoveryTimer() {
    if (recoveryTimer !== null) clearTimeout(recoveryTimer);
    recoveryTimer = null;
  }

  const currentStation = () => stationMap.get(state.stationId) || DATA.stations[0];
  const isBusyOrPlaying = () => ['loading', 'playing', 'buffering'].includes(state.status);
  const statusCopy = () => {
    if (state.status === 'loading') return '正在連線…';
    if (state.status === 'playing') return isRecorded(currentStation()) ? '播放中' : '直播中';
    if (state.status === 'buffering') return '緩衝中…';
    if (state.status === 'paused') return '已暫停';
    if (state.status === 'offline') return '目前離線';
    if (state.status === 'error') return state.message || '電台暫時無法連線';
    return '尚未播放';
  };
  const savePreference = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ stationId: state.stationId, volume: state.volume }));
    } catch (error) {
      console.warn('Radio preference save failed:', error);
    }
  };
  const dispatchState = () => window.dispatchEvent(new CustomEvent('radio-state-change', { detail: getState() }));

  const catalogs = { music: '音樂', news: '新聞', talk: '生活與對談' };
  const catalogItems = DATA.stations;
  function catalogMarkup() {
    const entries = catalogItems.filter(station => station.category === state.catalog);
    return `<div class="ctfe-radio-catalog">
      <div class="ctfe-radio-categories" role="group" aria-label="廣播類型">
        ${Object.entries(catalogs).map(([key,label]) => `<button type="button" data-radio-action="category" data-radio-category="${key}" aria-pressed="${key===state.catalog}">${label} <small>${catalogItems.filter(s=>s.category===key).length}</small></button>`).join('')}
      </div>
      <p class="ctfe-radio-tap-hint">點一下電台即可收聽</p>
      <div class="radio-station-grid ctfe-radio-grid" role="group" aria-label="${catalogs[state.catalog]}">
        ${entries.map(station => {
          const selected=station.id===state.stationId;
          const inner=`<span class="radio-station-chip-mark" aria-hidden="true" style="--station-accent:${escapeHTML(station.accent)}">${escapeHTML(station.icon)}</span>
            <span class="ctfe-radio-item-copy"><strong>${escapeHTML(station.shortName)}</strong><small>${escapeHTML(station.regionZh)}</small></span>`;
          return `<button type="button" class="radio-station-chip${selected?' selected':''}" data-radio-action="select" data-radio-station="${escapeHTML(station.id)}" aria-pressed="${selected}">${inner}</button>`;
        }).join('')}
      </div>
    </div>`;
  }

  function homeBodyMarkup() {
    const station = currentStation();
    const active = isBusyOrPlaying();
    return `<div class="radio-home-heading">
      <div class="radio-home-symbol" aria-hidden="true"><span>ON</span><b>♫</b></div>
      <div class="radio-home-title"><h2 id="radioHomeTitle">日本廣播</h2></div>
      <button type="button" class="radio-home-play${active ? ' is-playing' : ''}" data-radio-action="toggle" aria-label="${active ? '暫停' : '播放'} ${escapeHTML(station.name)}">
        <span aria-hidden="true">${active ? 'Ⅱ' : '▶'}</span><b>${active ? '暫停' : state.status === 'paused' ? '繼續播放' : '播放電台'}</b>
      </button>
    </div>
    ${catalogMarkup()}
    <div class="radio-home-now" data-radio-status="${escapeHTML(state.status)}">
      <span class="radio-live-dot" aria-hidden="true"></span>
      <div><small>${escapeHTML(statusCopy())}</small><strong>${escapeHTML(station.name)}</strong><p><b>節目／類型</b> ${escapeHTML(currentProgram(station))}　<span>${escapeHTML(station.regionZh)}</span></p></div>
    </div>`;
  }

  function homeCardMarkup() {
    return `<section class="radio-home-card" data-radio-home data-radio-state="${escapeHTML(state.status)}" aria-labelledby="radioHomeTitle">${homeBodyMarkup()}</section>`;
  }

  function playerMarkup() {
    const station = currentStation();
    const active = isBusyOrPlaying();
    return `<section class="radio-side-dock${state.panelOpen ? ' is-open' : ' is-closed'}" data-radio-state="${escapeHTML(state.status)}" data-radio-panel="${state.panelOpen ? 'open' : 'closed'}" role="region" aria-label="線上廣播 Radio 右側播放器">
      <button type="button" class="radio-dock-handle" data-radio-action="panel-toggle" aria-expanded="${state.panelOpen ? 'true' : 'false'}" aria-controls="radioDockPanel" aria-label="${state.panelOpen ? '收合' : '開啟'}線上廣播播放器">
        <span class="radio-live-dot" aria-hidden="true"></span><b aria-hidden="true">${state.panelOpen ? '›' : '‹'}</b><small>RADIO</small>
      </button>
      <div id="radioDockPanel" class="radio-dock-panel"${state.panelOpen ? '' : ' inert aria-hidden="true"'}>
        <header class="radio-dock-header">
          <div class="radio-dock-mark" style="--station-accent:${escapeHTML(station.accent)}" aria-hidden="true">${escapeHTML(station.icon)}</div>
          <div><span><i class="radio-live-dot" aria-hidden="true"></i>${escapeHTML(statusCopy())}</span><strong>日本廣播</strong></div>
          <button type="button" class="radio-dock-stop" data-radio-action="panel-close" aria-label="收合播放器，繼續播放">×</button>
        </header>
        <div class="radio-dock-current">
          <strong title="${escapeHTML(station.name)}">${escapeHTML(station.name)}</strong>
          <span>${escapeHTML(station.regionZh)}</span>
          <p>${escapeHTML(currentProgram(station))}</p>
        </div>
        <div class="radio-dock-controls" aria-label="播放控制">
          <button type="button" data-radio-action="previous" aria-label="上一個電台">‹</button>
          <button type="button" class="radio-dock-play" data-radio-action="toggle" aria-label="${active ? '暫停' : '播放'} ${escapeHTML(station.name)}"><span aria-hidden="true">${active ? 'Ⅱ' : '▶'}</span><b>${active ? '暫停' : state.status === 'paused' ? '繼續' : '播放'}</b></button>
          <button type="button" data-radio-action="next" aria-label="下一個電台">›</button>
        </div>
        ${catalogMarkup()}
        <label class="radio-dock-volume"><span>音量</span><input type="range" min="0" max="1" step="0.05" value="${state.volume}" data-radio-volume aria-label="廣播音量"></label>
      </div>
    </section>`;
  }

  function renderPlayer() {
    if (!playerRoot) return;
    playerRoot.hidden = false;
    document.body.classList.toggle('radio-panel-open', state.panelOpen);
    playerRoot.innerHTML = playerMarkup();
  }

  function syncMediaSession(){
    if(!navigator.mediaSession)return;
    try {
      const station=currentStation();
      if(typeof MediaMetadata==='function')navigator.mediaSession.metadata=new MediaMetadata({title:station.name,artist:station.programZh,album:'實用日語 Radio',artwork:[{src:new URL('icons/icon-512.png',location.href).href,sizes:'512x512',type:'image/png'}]});
      navigator.mediaSession.playbackState=state.status==='playing'?'playing':state.status==='idle'?'none':'paused';
    }catch{}
  }
  function initMediaSession(){
    if(!navigator.mediaSession)return;
    const actions={play:()=>play(),pause:()=>pause(),stop:()=>stop(),previoustrack:()=>stepStation(-1),nexttrack:()=>stepStation(1)};
    for(const [action,handler] of Object.entries(actions)){try{navigator.mediaSession.setActionHandler(action,handler);}catch{}}
  }
  function sync() {
    document.querySelectorAll('[data-radio-home]').forEach(card => {
      card.dataset.radioState = state.status;
      card.innerHTML = homeBodyMarkup();
    });
    renderPlayer();
    syncMediaSession();
    dispatchState();
  }

  function markPlaybackFailure(message) {
    clearRecoveryTimer();
    state.wantsPlayback = false;
    state.status = navigator.onLine === false ? 'offline' : 'error';
    state.message = navigator.onLine === false ? '目前離線，連線後請再試一次。' : (message || '此電台暫時無法連線，請稍後再試或換一個電台。');
    sync();
  }

  async function reconnectLiveStream() {
    recoveryTimer = null;
    if (!state.wantsPlayback || navigator.onLine === false || isRecorded(currentStation())) return false;
    const generation = ++playGeneration;
    retireAudio();
    const element = ensureAudio();
    state.status = 'loading';
    state.message = '';
    loadSelectedSource(element, { force: true });
    sync();
    try {
      await element.play();
      return generation === playGeneration && state.wantsPlayback;
    } catch (error) {
      if (generation !== playGeneration || !state.wantsPlayback) return false;
      markPlaybackFailure('直播連線中斷，重新連線失敗。請再按一次播放或更換電台。');
      return false;
    }
  }

  function scheduleRecovery() {
    if (recoveryTimer !== null || !state.wantsPlayback || navigator.onLine === false) return;
    recoveryTimer = setTimeout(() => {
      if (state.wantsPlayback && state.status === 'buffering') reconnectLiveStream();
      else recoveryTimer = null;
    }, RECOVERY_DELAY_MS);
  }

  function bindAudioEvents(element) {
    let lastPosition=null, playedSeconds=0, milestoneSent=false;
    const resetPosition=()=>{lastPosition=null;};
    ['seeking','pause','waiting','stalled'].forEach(type=>element.addEventListener(type,resetPosition));
    element.addEventListener('timeupdate', () => {
      if(element!==audio || milestoneSent || !state.wantsPlayback || state.status!=='playing' || element.paused || element.seeking || element.muted || element.volume===0){resetPosition();return;}
      const pos=element.currentTime;
      if(!Number.isFinite(pos)){resetPosition();return;}
      const delta=lastPosition===null?0:pos-lastPosition;
      lastPosition=pos;
      if(delta>0&&delta<=2)playedSeconds+=delta;
      if(playedSeconds>=10){
        milestoneSent=true;
        window.dispatchEvent(new CustomEvent('ctfe-radio-listened'));
      }
    });
    element.addEventListener('loadstart', () => {
      if (element !== audio || !state.wantsPlayback) return;
      state.status = 'loading';
      state.message = '';
      sync();
    });
    element.addEventListener('playing', () => {
      if (element !== audio || !state.wantsPlayback) return;
      clearRecoveryTimer();
      state.status = 'playing';
      state.message = '';
      sync();
    });
    ['waiting', 'stalled'].forEach(type => element.addEventListener(type, () => {
      if (element !== audio || !state.wantsPlayback) return;
      state.status = 'buffering';
      sync();
      scheduleRecovery();
    }));
    element.addEventListener('pause', () => {
      if (element !== audio || state.wantsPlayback || ['idle', 'offline', 'error'].includes(state.status)) return;
      state.status = 'paused';
      sync();
    });
    const fail = () => {if(element === audio && state.wantsPlayback) markPlaybackFailure();};
    element.addEventListener('error', fail);
    element.addEventListener('ended', () => {
      if (element !== audio || !state.wantsPlayback) return;
      if (!isRecorded(currentStation())) { fail(); return; }
      state.wantsPlayback = false;
      clearRecoveryTimer();
      state.status = 'idle';
      sync();
    });
  }

  function ensureAudio() {
    if (audio) return audio;
    audio = document.createElement('audio');
    audio.id='naviRadioAudio';
    audio.setAttribute('playsinline','');
    audio.setAttribute('aria-hidden','true');
    // Outside the rendering roots, so SPA navigation never destroys the stream.
    document.body.appendChild(audio);
    audio.preload = 'none';
    audio.volume = state.volume;
    bindAudioEvents(audio);
    return audio;
  }

  function loadSelectedSource(element, { force = false, source = currentStation().streamUrl } = {}) {
    if (!force && state.sourceStationId === state.stationId && element.src) return;
    element.pause();
    element.removeAttribute('src');
    element.load();
    element.src = source;
    state.sourceStationId = state.stationId;
  }

  async function play() {
    const generation = ++playGeneration;
    state.hasInteracted = true;
    if (navigator.onLine === false) {
      state.wantsPlayback = false;
      state.status = 'offline';
      state.message = '目前離線，直播廣播需要網路連線。';
      sync();
      return false;
    }
    window.dispatchEvent(new Event('ctfe-reader-stop'));
    window.speechSynthesis?.cancel?.();
    const selected = currentStation();
    const resumeNews = isRecorded(selected) && audio && state.sourceStationId === state.stationId && state.status === 'paused';
    if (!resumeNews && (selected.feedUrl || state.sourceStationId !== state.stationId || ["paused", "error", "offline", "loading", "buffering"].includes(state.status))) retireAudio();
    const element = ensureAudio();
    const previousStatus = state.status;
    state.wantsPlayback = true;
    state.status = 'loading';
    state.message = '';
    clearRecoveryTimer();
    if (selected.feedUrl && !resumeNews) {
      const cached = newsCache.get(selected.id);
      let latest = cached && Date.now() - cached.fetched < 5 * 60_000 ? cached : null;
      try {
        if (!latest) { sync(); latest = await resolveNews(selected); }
      } catch (error) {
        if (generation === playGeneration && state.wantsPlayback) markPlaybackFailure('暫時取不到節目，請再試一次。');
        return false;
      }
      if (generation !== playGeneration || !state.wantsPlayback) return false;
      loadSelectedSource(element, { force: true, source: latest.url });
    } else if (!resumeNews) {
      loadSelectedSource(element, { force: ['paused', 'error', 'offline'].includes(previousStatus) });
    }
    sync();
    try {
      await element.play();
      if (generation !== playGeneration || !state.wantsPlayback) return false;
      if (state.wantsPlayback) {
        state.status = 'playing';
        sync();
      }
      return true;
    } catch (error) {
      if (generation !== playGeneration || !state.wantsPlayback) return false;
      markPlaybackFailure('瀏覽器阻擋播放，或電台暫時無法連線。請再按一次播放。');
      return false;
    }
  }

  function pause() {
    ++playGeneration;
    clearRecoveryTimer();
    state.wantsPlayback = false;
    if (audio && !audio.paused) audio.pause();
    if (!['idle', 'offline', 'error'].includes(state.status)) state.status = 'paused';
    sync();
  }

  function toggle() {
    return isBusyOrPlaying() ? (pause(), false) : play();
  }

  function selectStation(stationId, { continuePlayback = true, startPlayback = false } = {}) {
    if (!stationMap.has(stationId)) return false;
    const wasActive = isBusyOrPlaying() || state.wantsPlayback;
    if (stationId === state.stationId && wasActive && (startPlayback || continuePlayback)) return true;
    state.stationId = stationId;
    state.catalog = currentStation().category;
    warmNews(currentStation());
    state.message = '';
    savePreference();
    if (startPlayback || (wasActive && continuePlayback)) {
      play();
    } else {
      if (wasActive) pause();
      if (state.status === 'error' || state.status === 'offline') state.status = 'idle';
      sync();
    }
    return true;
  }

  function stepStation(direction) {
    const index = DATA.stations.findIndex(station => station.id === state.stationId);
    const nextIndex = (index + direction + DATA.stations.length) % DATA.stations.length;
    selectStation(DATA.stations[nextIndex].id, { continuePlayback: true });
  }

  function stop() {
    ++playGeneration;
    clearRecoveryTimer();
    state.wantsPlayback = false;
    retireAudio();
    state.sourceStationId = '';
    state.status = 'idle';
    state.message = '';
    state.hasInteracted = false;
    state.panelOpen = false;
    sync();
  }

  function togglePanel(force) {
    state.panelOpen = typeof force === 'boolean' ? force : !state.panelOpen;
    sync();
    return state.panelOpen;
  }

  function pauseForSpeech() {
    if (!isBusyOrPlaying()) return false;
    pause();
    return true;
  }

  function setVolume(value) {
    const next = Math.min(1, Math.max(0, Number(value)));
    if (!Number.isFinite(next)) return;
    state.volume = next;
    if (audio) audio.volume = next;
    savePreference();
    document.querySelectorAll('[data-radio-volume]').forEach(input => { if (input !== document.activeElement) input.value = String(next); });
  }

  function getState() {
    return Object.freeze({
      stationId: state.stationId,
      status: state.status,
      volume: state.volume,
      hasInteracted: state.hasInteracted,
      panelOpen: state.panelOpen,
      wantsPlayback: state.wantsPlayback
    });
  }

  function handleRadioClick(event) {
    const control = event.target.closest('[data-radio-action]');
    if (!control) return;
    event.preventDefault();
    const action = control.dataset.radioAction;
    if (action === 'category') {
      const key = control.dataset.radioCategory;
      if (!Object.hasOwn(catalogs,key) || key === state.catalog) return;
      const dock = control.closest('#radioDockPanel');
      const scroll = dock?.scrollTop || 0;
      state.catalog = key;
      sync();
      const nextRoot = document.querySelector(dock ? '#radioDockPanel' : '[data-radio-home]');
      if (dock && nextRoot) nextRoot.scrollTop = scroll;
      nextRoot?.querySelector(`[data-radio-category="${key}"]`)?.focus({preventScroll:true});
    } else if (action === 'toggle') toggle();
    else if (action === 'panel-toggle') togglePanel();
    else if (action === 'panel-close') {
      togglePanel(false);
      document.querySelector('.radio-dock-handle')?.focus?.({ preventScroll: true });
    } else if (action === 'select') selectStation(control.dataset.radioStation, { startPlayback: true });
    else if (action === 'previous') stepStation(-1);
    else if (action === 'next') stepStation(1);
    else if (action === 'stop') stop();
  }

  function handleVolume(event) {
    if (!event.target.matches('[data-radio-volume]')) return;
    setVolume(event.target.value);
  }

  function handleKeydown(event) {
    if (event.key !== 'Escape' || !state.panelOpen) return;
    event.preventDefault();
    togglePanel(false);
    document.querySelector('.radio-dock-handle')?.focus?.({ preventScroll: true });
  }

  function handleOffline() {
    if (!state.hasInteracted) return;
    ++playGeneration;
    clearRecoveryTimer();
    state.wantsPlayback = false;
    if (audio && !audio.paused) audio.pause();
    state.status = 'offline';
    state.message = '目前離線，直播廣播需要網路連線。';
    sync();
  }

  function handleOnline() {
    if (state.status !== 'offline') return;
    state.status = 'paused';
    state.message = '';
    sync();
  }

  function init() {
    if (state.initialized) return;
    playerRoot = document.querySelector('#radioPlayerRoot');
    if (!playerRoot) return;
    state.initialized = true;
    playerRoot.hidden = false;
    document.addEventListener('click', handleRadioClick);
    document.addEventListener('input', handleVolume);
    document.addEventListener('keydown', handleKeydown);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    initMediaSession();
    warmNews(currentStation());
    renderPlayer();
  }

  window.RadioUI = Object.freeze({
    init,
    homeCardMarkup,
    sync,
    play,
    pause,
    toggle,
    selectStation,
    previousStation: () => stepStation(-1),
    nextStation: () => stepStation(1),
    togglePanel,
    stop,
    pauseForSpeech,
    setVolume,
    getState
  });
})();
