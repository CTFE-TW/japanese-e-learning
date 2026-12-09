(() => {
  'use strict';

  // CTFE is a Japanese-learning app: only Japanese-language programming.
  const stations = [
    {
      id: 'j1-hits',
      name: 'J1 HITS',
      shortName: 'J1 HITS',
      regionZh: '當紅 J-Pop',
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
      regionZh: '昭和歌謠',
      regionJa: '日本音楽・昭和歌謡',
      programZh: '60～80 年代日本流行歌曲',
      programJa: '60～80年代の日本のヒット曲',
      streamUrl: 'https://jenny.torontocast.com:2000/stream/J1GOLD',
      sourceUrl: 'https://www.j1fm.tokyo/j1/developers/',
      accent: '#2879a3',
      icon: '昭'
    },
    {
      id: 'listen-jpop',
      name: 'LISTEN.moe',
      shortName: 'LISTEN.moe',
      regionZh: '動畫歌曲・J-Pop',
      programZh: '日本動畫歌曲與流行音樂',
      streamUrl: 'https://listen.moe/fallback',
      sourceUrl: 'https://listen.moe/',
      accent: '#a74470',
      icon: '漫'
    },
    {
      id: 'shonan-beach',
      name: '湘南ビーチFM',
      shortName: '湘南ビーチFM',
      regionZh: '爵士樂・湘南生活',
      programZh: '爵士樂、巴薩諾瓦與湘南在地節目',
      streamUrl: 'https://shonanbeachfm.out.airtime.pro/shonanbeachfm_c',
      sourceUrl: 'https://www.beachfm.co.jp/about/help/',
      accent: '#207666',
      icon: '爵'
    },
    {
      id: 'nhk-news',
      name: 'NHKラジオニュース',
      shortName: 'NHKラジオニュース',
      regionZh: '日語新聞・回聽',
      programZh: '最近一則 NHK 日語整點新聞（非直播）',
      feedUrl: 'https://www.nhk.or.jp/s-media/news/podcast/list/v1/all.xml',
      sourceUrl: 'https://www.nhk.or.jp/radionews/',
      accent: '#a15135',
      icon: '聞'
    }
  ].map(station => Object.freeze(station));

  window.MARKET_BASE_RADIO = Object.freeze({
    version: '1.0.76',
    defaultStationId: 'j1-hits',
    stations: Object.freeze(stations)
  });
})();
