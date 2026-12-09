(() => {
  'use strict';

  const stations = [
{
      "id": "tw-fly-895",
      "name": "飛揚調頻 FM89.5",
      "shortName": "飛揚 FM89.5",
      "regionZh": "台灣",
      "regionJa": "台湾",
      "programZh": "經典金曲・華語與台語歌曲",
      "programJa": "懐かしのヒット曲・中国語と台湾語の歌",
      "streamUrl": "https://stream.rcs.revma.com/e0tdah74hv8uv",
      "sourceUrl": "https://www.flyradio.com.tw/",
      "accent": "#1677b8",
      "icon": "飛"
},
{
      "id": "tw-bravo-913",
      "name": "Bravo FM91.3",
      "shortName": "Bravo FM91.3",
      "regionZh": "台灣",
      "regionJa": "台湾",
      "programZh": "爵士・世界音樂・電影配樂",
      "programJa": "ジャズ・ワールドミュージック・映画音楽",
      "streamUrl": "https://onair.bravo913.com.tw:9130/live.mp3",
      "sourceUrl": "https://bravo913.com.tw/",
      "accent": "#1677b8",
      "icon": "樂"
},
{
      "id": "tw-classical-977",
      "name": "古典音樂台 FM97.7",
      "shortName": "古典 FM97.7",
      "regionZh": "台灣",
      "regionJa": "台湾",
      "programZh": "古典音樂・人文生活",
      "programJa": "クラシック音楽・文化と暮らし",
      "streamUrl": "https://onair.family977.com.tw:8977/live.mp3",
      "sourceUrl": "https://www.family977.com.tw/",
      "accent": "#1677b8",
      "icon": "典"
},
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
    },
    {
      id: 'wnyc-939',
      name: 'WNYC 93.9 FM',
      shortName: 'WNYC',
      regionZh: '美國・紐約',
      regionJa: 'アメリカ・ニューヨーク',
      programZh: '公共廣播・新聞・訪談',
      programJa: '公共ラジオ・ニュース・トーク',
      streamUrl: 'https://fm939.wnyc.org/wnycfm',
      sourceUrl: 'https://wnyc.org/audio-other-formats',
      accent: '#12669b',
      icon: 'NY'
    },
    {
      id: 'flamenco-radio',
      name: 'Flamenco Radio',
      shortName: 'Flamenco',
      regionZh: '西班牙・安達盧西亞',
      regionJa: 'スペイン・アンダルシア',
      programZh: '佛朗明哥音樂專門頻道',
      programJa: 'フラメンコ専門チャンネル',
      streamUrl: 'https://rtva-live-radio.flumotion.com/rtva/flamenco.mp3',
      sourceUrl: 'https://www.canalsur.es/radio/flamenco-radio/',
      accent: '#1a6f98',
      icon: 'FL'
    },
    {
      id: 'maui-radio',
      name: 'MauiRadio.net',
      shortName: 'Maui',
      regionZh: '夏威夷・茂宜島',
      regionJa: 'ハワイ・マウイ島',
      programZh: '夏威夷音樂・含 Slack-key 吉他',
      programJa: 'ハワイ音楽・スラックキーギターを含む',
      streamUrl: 'https://listen.radioking.com/radio/154684/stream/195307',
      sourceUrl: 'https://mauiradio.net/',
      accent: '#1681a6',
      icon: 'HI'
    }
  ].map(station => Object.freeze(station));

  window.MARKET_BASE_RADIO = Object.freeze({
    version: '0.4.68',
    defaultStationId: 'tw-fly-895',
    stations: Object.freeze(stations)
  });
})();
