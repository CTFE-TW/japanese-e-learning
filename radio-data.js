(() => {
  'use strict';

  // CTFE: Japanese-language talk and news, plus music from Japan or centered on Japanese music.
  const stations = [
    {
      id: 'listen-jpop', category: 'music',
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
      id: 'shonan-beach', category: 'music',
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
      id:'gotanno-fm', category:'music', name:'五反野FM', shortName:'五反野FM',
      regionZh:'日本同人音樂・直播', programZh:'東京足立區的同人音樂與日語談話節目',
      streamUrl:'https://radio.gotanno.love/;',
      sourceUrl:'https://gotanno.love/#how-to-listen',
      accent:'#885181', icon:'同'
    },
    {
      id:'box-city-pop', category:'music', name:'BOX : Japan City Pop', shortName:'日本のシティポップ',
      regionZh:'日本 City Pop・直播', programZh:'以日本都會流行音樂為主的電台',
      streamUrl:'https://play.streamafrica.net/japancitypop', sourceUrl:'https://boxradio.net/jp/streams',
      accent:'#a86633', icon:'城'
    },
    {
      id:'vocaloid-radio', category:'music', name:'Vocaloid Radio', shortName:'Vocaloid Radio',
      regionZh:'歌聲合成・電子音樂', programZh:'以 Vocaloid 等歌聲合成作品為主，也播放電子舞曲',
      streamUrl:'https://vocaloid.radioca.st/stream', sourceUrl:'https://vocaloidradio.com/',
      accent:'#26776f', icon:'聲'
    },
    {
      id:'gensokyo-radio', category:'music', name:'Gensokyo Radio', shortName:'Gensokyo Radio',
      regionZh:'東方 Project・同人編曲', programZh:'日本遊戲《東方 Project》的同人音樂與改編作品',
      streamUrl:'https://stream.gensokyoradio.net/1', sourceUrl:'https://stream.gensokyoradio.net/',
      accent:'#695c94', icon:'東'
    },
    {
      id:'animeamaze', category:'music', name:'AnimeAMAZE', shortName:'AnimeAMAZE',
      regionZh:'日本動畫歌曲・直播', programZh:'以日本動畫歌曲為主，不定時播放聽眾點播曲目',
      streamUrl:'https://radio.animeamaze.net:8443/AnimeAMAZE64', sourceUrl:'https://www.animeamaze.net/',
      accent:'#ae565e', icon:'曲'
    },
    {
      id: 'nhk-news', category: 'news', titlePrefix: 'ニュース',
      name: 'NHKラジオニュース',
      shortName: 'NHKラジオニュース',
      regionZh: '日語新聞・回聽',
      programZh: '最近一則 NHK 日語整點新聞（非直播）',
      feedUrl: 'https://www.nhk.or.jp/s-media/news/podcast/list/v1/all.xml',
      sourceUrl: 'https://www.nhk.or.jp/radionews/',
      accent: '#a15135',
      icon: '聞'
    },
    {
      id: 'nhk-easy', category: 'news', titlePrefix: 'NHKやさしいことばニュース',
      name: 'NHK やさしいことばニュース', shortName: 'NHK やさしいことばニュース',
      regionZh: '簡明日語新聞・回聽',
      programZh: '用較容易懂的日語播報新聞',
      feedUrl: 'https://www.nhk.or.jp/s-media/F1164/podcast/list/v1/all.xml',
      sourceUrl: 'https://www.nhk.jp/p/rs/34PY344RPJ/',
      accent: '#387646', icon: '易'
    },
    {
      id:'tbs-session', category:'news', name:'TBS・荻上チキ Session', shortName:'TBS・荻上チキ Session',
      regionZh:'日語時事・回聽', programZh:'TBS 廣播的每日新聞重點',
      feedUrl:'https://feeds.megaphone.fm/TBS7072964704', filterTitles:'ニュース(?:[！!。]|$)',
      mediaRule:'session', accent:'#405b9c', icon:'時'
    },
    {
      id:'nikkei-nagara', category:'news', name:'ラジオNIKKEI・ながら日経', shortName:'ながら日経',
      regionZh:'經濟新聞・回聽', programZh:'以日語播報經濟新聞',
      feedUrl:'https://feeds.megaphone.fm/nagara',
      mediaRule:'nikkei', accent:'#517244', icon:'經'
    },
    {
      id:'nippon-cozy', category:'news', name:'ニッポン放送・OK! Cozy up!', shortName:'OK! Cozy up!',
      regionZh:'日語早間新聞・回聽', programZh:'晨間新聞與來賓解說',
      feedUrl:'https://www.omnycontent.com/d/playlist/67122501-9b17-4d77-84bd-a93d00dc791e/3c31cad9-230a-4a5f-b487-a9de001adcdd/47a5ec59-4c22-496d-b71d-b2a4001ebd5d/podcast.rss',
      mediaRule:'cozy', accent:'#99612a', icon:'朝'
    },
    {
      id:'joqr-news-parade', category:'news', name:'文化放送・ニュースパレード', shortName:'ニュースパレード',
      regionZh:'全國新聞・回聽', programZh:'彙整日本各地廣播電台的新聞',
      feedUrl:'https://www.omnycontent.com/d/playlist/92f07af0-df9c-498e-a68a-ab4201477bd9/53510f47-30f6-4032-9b72-aeca00662d2b/91bdcf3c-d83b-43f5-98b3-aeca0066c8a2/podcast.rss',
      mediaRule:'newsParade', maxAgeHours:36, accent:'#8a3754', icon:'報'
    },
    {
      id:'jwave-headline', category:'news', name:'J-WAVE HEADLINE NEWS', shortName:'J-WAVE NEWS',
      regionZh:'日語快訊・回聽', programZh:'用幾分鐘掌握當日新聞重點',
      feedUrl:'https://feeds.megaphone.fm/j-wave-headline-news',
      mediaRule:'jwave', accent:'#275f91', icon:'快'
    },
    {
      id:'bayfm-ashita', category:'talk', name:'BAYFM78・あしたの音楽', shortName:'あしたの音楽',
      regionZh:'音樂訪談・回聽', programZh:'用日語聊歌曲與創作，並非音樂直播',
      feedUrl:'https://www.omnycontent.com/d/playlist/bb765a38-8102-49b9-a89b-abff012a2b97/01ef91e6-6b43-4306-b299-ac06002d1bc4/22c6ffd7-68d4-4169-a292-ac06002dc836/podcast.rss',
      mediaRule:'bayfm', accent:'#826040', icon:'樂'
    },
    {
      id:'nikkei-taiwan', category:'talk', name:'ラジオNIKKEI・21世紀の台湾と日本', shortName:'21世紀の台湾と日本',
      regionZh:'台日交流・節目典藏', programZh:'好久不見！謝謝台湾！（2023年12月1日）',
      streamUrl:'https://podcasting.radionikkei.jp/podcasting/taiwan/taiwan-231201.mp3',
      recorded:true, accent:'#208476', icon:'台'
    }
  ].map(station => Object.freeze(station));

  window.MARKET_BASE_RADIO = Object.freeze({
    version: '1.0.104',
    defaultStationId: 'listen-jpop',
    stations: Object.freeze(stations)
  });
})();
