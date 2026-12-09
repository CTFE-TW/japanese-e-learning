(() => {
  'use strict';

  // CTFE is a Japanese-learning app: only Japanese-language programming.
  const stations = [
    {
      id: 'j1-hits',
      name: 'J1 HITS',
      shortName: 'J1 HITS',
      regionZh: '日本音樂・全球配信',
      regionJa: '日本音楽・世界配信',
      programZh: '現在的 J-Pop・日本 FM 熱門歌曲',
      programJa: '今日のJ-Pop・日本のFMヒット',
      streamUrl: 'https://jenny.torontocast.com:2000/stream/J1HITS',
      sourceUrl: 'https://www.j1fm.tokyo/j1/developers/',
      accent: '#1677b8',
      icon: '日'
    },
    {
      id: 'j1-gold',
      name: 'J1 GOLD',
      shortName: 'J1 GOLD',
      regionZh: '日本音樂・昭和年代',
      regionJa: '日本音楽・昭和歌謡',
      programZh: '60～80 年代日本流行歌曲',
      programJa: '60～80年代の日本のヒット曲',
      streamUrl: 'https://jenny.torontocast.com:2000/stream/J1GOLD',
      sourceUrl: 'https://www.j1fm.tokyo/j1/developers/',
      accent: '#2879a3',
      icon: '昭'
    }
  ].map(station => Object.freeze(station));

  window.MARKET_BASE_RADIO = Object.freeze({
    version: '1.0.75',
    defaultStationId: 'j1-hits',
    stations: Object.freeze(stations)
  });
})();
