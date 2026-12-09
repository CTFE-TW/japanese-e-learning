(() => {
  'use strict';

  const DATA = window.APP_DATA;
  const APPLICATION = window.JP_APPLICATION_V07 || {examples:{},basic:{},breakdown:{}};
  const DICTIONARY = Array.isArray(window.DICTIONARY_DATA?.entries) ? window.DICTIONARY_DATA.entries : [];
  if (!DATA || !Array.isArray(DATA.lessons)) {
    document.body.innerHTML = '<p style="padding:24px">學習資料無法載入。</p>';
    return;
  }

  const READING32=window.READING_SUPPORT_V32 || {forms:[],dialogue:{},quick:{},grammar:{}};
  const formItems=DATA.lessons.flatMap(l=>l.items).filter(i=>i.forms?.length);
  if(formItems.length===READING32.forms.length && formItems.every((i,n)=>i.jp===READING32.forms[n].jp && i.forms.length===READING32.forms[n].forms.length && i.forms.every((f,m)=>f.jp===READING32.forms[n].forms[m].jp))){
    formItems.forEach((i,n)=>i.forms.forEach((f,m)=>Object.assign(f,READING32.forms[n].forms[m])));
  }
  for(const i of DATA.lessons.flatMap(l=>l.items))if(i.dialogue){for(const k of ['hear','reply']){const e=READING32.dialogue[i.dialogue[k+'Jp']];if(e&&e.reading===i.dialogue[k+'Reading'])i.dialogue[k+'Romaji']=e.romaji;}}
  for(const c of DATA.quickPhraseCards||[])for(const i of c.items||[]){const e=READING32.quick[i.replyJp];if(e&&e.reading===i.replyReading)i.replyRomaji=e.romaji;}
  function grammarExampleEntry(g){const e=READING32.grammar[g.id];return e?.jp===g.exampleJp?e:{jp:g.exampleJp,reading:grammarExampleReading(g)};}
  const $ = (selector, root = document) => root.querySelector(selector);
  const clone = value => typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value));
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const main = $('#mainContent');
  const modalRoot = $('#modalRoot');
  const toastRoot = $('#toastRoot');
  const networkBadge = $('#networkBadge');
  const reviewNavCount = $('#reviewNavCount');
  const databaseGlobalTab = $('#databaseGlobalTab');
  const riceGlobalTab = $('#riceGlobalTab');
  const japaneseGlobalTab = $('#japaneseGlobalTab');
  const brandTitle = $('#brandTitle');
  const globalSearchForm = $('#globalSearchForm');
  const globalSearchInput = $('#globalSearchInput');
  const weatherButton = $('#weatherButton');
  const updateButton = $('#updateButton');
  const settingsButton = $('#settingsButton');
  const allItems = DATA.lessons.flatMap(lesson => lesson.items);
  const itemMap = new Map(allItems.map(item => [item.id, item]));
  const lessonMap = new Map(DATA.lessons.map(lesson => [lesson.id, lesson]));
  const vocabUnits = Array.isArray(DATA.vocabularyUnits) ? DATA.vocabularyUnits : [];
  const vocabUnitMap = new Map(vocabUnits.map(unit => [unit.unitId, unit]));
  const reviewItemMap = new Map(allItems.map(item => [item.id, { ...item, sourceType:'lesson', sourceTitle:lessonMap.get(item.lessonId)?.titleZh || '' }]));
  vocabUnits.forEach(unit => (unit.items || []).forEach(item => reviewItemMap.set(item.id, {
    ...item, sourceType:'vocab', sourceId:unit.unitId, sourceTitle:unit.titleZh
  })));
  (DATA.quickPhraseCards || []).forEach(card => (card.items || []).forEach(item => reviewItemMap.set(item.id, {
    ...item, sourceType:'quick', sourceId:card.id, sourceTitle:card.titleZh
  })));
  const japaneseTextKey = value => String(value || '').replace(/[。！？!?\s]/g, '');
  const readingByJapaneseText = new Map();
  const rememberReading = (jp, reading) => {
    const key = japaneseTextKey(jp);
    if (key && reading && !readingByJapaneseText.has(key)) readingByJapaneseText.set(key, reading);
  };
  allItems.forEach(item => {
    rememberReading(item.jp, item.reading);
    (item.shortSentences || []).forEach(sentence => rememberReading(sentence.jp, sentence.reading));
  });
  (DATA.quickPhraseCards || []).forEach(card => (card.items || []).forEach(item => {
    rememberReading(item.jp, item.reading);
    rememberReading(item.replyJp, item.replyReading);
  }));
  const STORAGE_KEY = 'jitsuyou-nihongo-progress-v1';
  const KANA_STORAGE_KEY = 'jitsuyou-nihongo.kana.basic92.tw.v4';
  const NEXT_KANA_STORAGE_KEY = 'jitsuyou.nihongo.tw.kana-next.v040';
  const KANA_DATA = window.AKIGUSAKanaFullTW?.data || null;
  const TOOL_SECTIONS = Object.freeze([
    { id:'turn', labelZh:'旋轉・鎖緊', labelJa:'回す・締める' },
    { id:'grip', labelZh:'夾持・剪切', labelJa:'つかむ・切る' },
    { id:'measure', labelZh:'測量・確認', labelJa:'測る・確かめる' },
    { id:'repair', labelZh:'製作・維修', labelJa:'作る・直す' },
    { id:'power', labelZh:'電動・專業', labelJa:'電動・プロ' }
  ]);
  const TOOL_COLLECTION = Object.freeze([
    { id:'ktc-spanner', section:'turn', threshold:0, brand:'KTC', nameZh:'雙頭開口扳手', nameJa:'スパナ', type:'spanner', note:'用來轉動固定尺寸的六角螺帽。' },
    { id:'vessel-driver', section:'turn', threshold:4, brand:'VESSEL', nameZh:'十字螺絲起子', nameJa:'ドライバー', type:'screwdriver', note:'鎖緊或鬆開十字螺絲。' },
    { id:'eight-hex', section:'turn', threshold:8, brand:'EIGHT', nameZh:'六角扳手組', nameJa:'六角棒レンチ', type:'hex', note:'轉動內六角螺絲。' },
    { id:'tone-combination', section:'turn', threshold:12, brand:'TONE', nameZh:'兩用扳手', nameJa:'コンビネーションスパナ', type:'combination', note:'一端是開口、另一端是梅花，適合鎖緊螺帽。' },
    { id:'top-adjustable', section:'turn', threshold:16, brand:'TOP', nameZh:'活動扳手', nameJa:'モンキレンチ', type:'adjustable', note:'調整開口大小，對應不同尺寸的螺帽。' },
    { id:'koken-ratchet', section:'turn', threshold:20, brand:'Ko-ken', nameZh:'棘輪扳手', nameJa:'ラチェットハンドル', type:'ratchet', note:'搭配套筒，快速鎖緊或鬆開螺帽。' },

    { id:'fujiya-nipper', section:'grip', threshold:24, brand:'FUJIYA', nameZh:'斜口鉗', nameJa:'ニッパー', type:'nipper', note:'剪斷電線、銅線或細金屬線。' },
    { id:'engineer-nejisaurus', section:'grip', threshold:28, brand:'ENGINEER', nameZh:'螺絲拆卸鉗', nameJa:'ネジザウルス', type:'pliers', note:'夾住滑牙或生鏽的螺絲頭並轉開。' },
    { id:'tsunoda-longnose', section:'grip', threshold:32, brand:'TSUNODA', nameZh:'尖嘴鉗', nameJa:'ラジオペンチ', type:'longnose', note:'夾持小零件、彎折或剪斷細線。' },
    { id:'merry-cable-cutter', section:'grip', threshold:36, brand:'MERRY', nameZh:'電纜剪', nameJa:'ケーブルカッタ', type:'cablecutter', note:'剪斷通訊電纜等較粗的軟質線材。' },
    { id:'olfa-cutter', section:'grip', threshold:40, brand:'OLFA', nameZh:'折刃式美工刀', nameJa:'折る刃式カッターナイフ', type:'cutter', note:'切割紙箱、薄片與包裝材料。' },
    { id:'mcc-pipe-cutter', section:'grip', threshold:44, brand:'MCC', nameZh:'管切刀', nameJa:'パイプカッタ', type:'pipecutter', note:'環繞管材轉動，逐步切斷管子。' },

    { id:'tajima-tape', section:'measure', threshold:48, brand:'TAJIMA', nameZh:'鋼捲尺', nameJa:'コンベックス', type:'tape', note:'測量長度；日常也常說「メジャー」。' },
    { id:'shinwa-ruler', section:'measure', threshold:52, brand:'SHINWA', nameZh:'不鏽鋼直尺', nameJa:'ステンレス直尺', type:'ruler', note:'測量短距離，也能確認直線。' },
    { id:'mitutoyo-caliper', section:'measure', threshold:56, brand:'Mitutoyo', nameZh:'游標卡尺', nameJa:'ノギス', type:'caliper', note:'測量外徑、內徑、深度與段差。' },
    { id:'niigata-feeler', section:'measure', threshold:60, brand:'Niigata Seiki', nameZh:'厚薄規', nameJa:'シクネスゲージ', type:'feeler', note:'把薄片插入縫隙，確認間隙尺寸。' },
    { id:'hioki-multimeter', section:'measure', threshold:64, brand:'HIOKI', nameZh:'數位萬用電表', nameJa:'デジタルマルチメータ', type:'multimeter', note:'測量電壓、電阻與導通等電氣狀態。' },
    { id:'tone-torque', section:'measure', threshold:68, brand:'TONE', nameZh:'預設型扭力扳手', nameJa:'プレセット形トルクレンチ', type:'torque', note:'用設定好的扭力鎖緊螺栓。' },

    { id:'oh-hammer', section:'repair', threshold:72, brand:'OH', nameZh:'維修用鐵鎚', nameJa:'ハンマー', type:'hammer', note:'敲擊、組裝與微調零件。' },
    { id:'starm-drill-bit', section:'repair', threshold:75, brand:'STAR-M', nameZh:'木工鑽頭', nameJa:'木工用ドリル', type:'drillbit', note:'安裝在電鑽或起子機上，為木材鑽孔。' },
    { id:'zsaw-handsaw', section:'repair', threshold:78, brand:'Z-SAW', nameZh:'替刃式手鋸', nameJa:'替刃式のこぎり', type:'saw', note:'用手往復拉動，切割木材或板材。' },
    { id:'lobster-riveter', section:'repair', threshold:81, brand:'LOBSTER', nameZh:'手動拉釘槍', nameJa:'ハンドリベッター', type:'riveter', note:'用拉釘固定薄板與零件。' },
    { id:'hozan-stripper', section:'repair', threshold:84, brand:'HOZAN', nameZh:'電線剝皮鉗', nameJa:'ワイヤーストリッパー', type:'stripper', note:'剝除電線外皮，同時避免傷到芯線。' },
    { id:'hakko-solder', section:'repair', threshold:87, brand:'HAKKO', nameZh:'電烙鐵', nameJa:'はんだごて', type:'solder', note:'加熱焊錫，連接電子零件與導線。' },

    { id:'ktc-toolbox', section:'power', threshold:89, brand:'KTC', nameZh:'金屬工具箱', nameJa:'メタルケース', type:'toolbox', note:'把已收集的工具分類收納並帶到工作場所。' },
    { id:'makita-drill', section:'power', threshold:91, brand:'Makita', nameZh:'充電式電鑽起子機', nameJa:'充電式ドライバドリル', type:'drill', note:'可鑽孔，也能鎖緊或鬆開螺絲。' },
    { id:'hikoki-circular-saw', section:'power', threshold:93, brand:'HiKOKI', nameZh:'充電式圓鋸機', nameJa:'コードレス丸のこ', type:'circularsaw', note:'用旋轉圓鋸片快速切割木材。' },
    { id:'kyocera-impact', section:'power', threshold:95, brand:'KYOCERA', nameZh:'充電式衝擊起子機', nameJa:'充電式インパクトドライバー', type:'impact', note:'短機頭的標準型衝擊起子機，便於在空間有限的位置鎖緊螺絲。' },
    { id:'max-pin-nailer', section:'power', threshold:97, brand:'MAX', nameZh:'充電式無頭釘槍', nameJa:'充電式ピンネイラ', type:'nailer', note:'打入細小無頭釘，適合收邊與固定薄材。' },
    { id:'makita-impact', section:'power', threshold:99, brand:'Makita', nameZh:'充電式油壓式衝擊起子機', nameJa:'充電式ソフトインパクトドライバ', type:'impact-makita', note:'利用油壓機構減少金屬撞擊聲，適合需要降低作業噪音的鎖附工作。', balanced:true },
    {"id": "achievement-tool-01", "section": "turn", "brand": "KTC", "nameZh": "套筒", "nameJa": "ソケット", "type": "extra-01", "note": "搭配棘輪扳手轉動螺帽。", "achievement": "hiraRead", "target": 15, "condition": "平假名認讀答對", "unit": "字"},
    {"id": "achievement-tool-02", "section": "turn", "brand": "Ko-ken", "nameZh": "延長桿", "nameJa": "エクステンションバー", "type": "extra-02", "note": "延伸套筒的操作距離。", "achievement": "hiraRead", "target": 30, "condition": "平假名認讀答對", "unit": "字"},
    {"id": "achievement-tool-03", "section": "turn", "brand": "EIGHT", "nameZh": "T 型扳手", "nameJa": "T形レンチ", "type": "extra-03", "note": "用雙手或單手轉動螺絲。", "achievement": "hiraRead", "target": 46, "condition": "平假名認讀答對", "unit": "字"},
    {"id": "achievement-tool-04", "section": "turn", "brand": "ASAHI", "nameZh": "梅花扳手", "nameJa": "めがねレンチ", "type": "extra-04", "note": "環繞六角螺帽，穩定施力。", "achievement": "kataRead", "target": 15, "condition": "片假名認讀答對", "unit": "字"},
    {"id": "achievement-tool-05", "section": "turn", "brand": "VESSEL", "nameZh": "一字螺絲起子", "nameJa": "マイナスドライバー", "type": "extra-05", "note": "轉動一字槽螺絲。", "achievement": "kataRead", "target": 30, "condition": "片假名認讀答對", "unit": "字"},
    {"id": "achievement-tool-06", "section": "turn", "brand": "Ko-ken", "nameZh": "套筒轉接頭", "nameJa": "ソケットアダプター", "type": "extra-06", "note": "連接不同尺寸的套筒與工具。", "achievement": "kataRead", "target": 46, "condition": "片假名認讀答對", "unit": "字"},
    {"id": "achievement-tool-07", "section": "grip", "brand": "KTC", "nameZh": "鯉魚鉗", "nameJa": "コンビネーションプライヤー", "type": "extra-07", "note": "調整夾口以夾住不同大小的物件。", "achievement": "writeRows", "target": 5, "condition": "連續書寫完成", "unit": "行"},
    {"id": "achievement-tool-08", "section": "grip", "brand": "TOP", "nameZh": "水管鉗", "nameJa": "ウォーターポンププライヤー", "type": "extra-08", "note": "夾住管材與較大的零件。", "achievement": "writeRows", "target": 10, "condition": "連續書寫完成", "unit": "行"},
    {"id": "achievement-tool-09", "section": "grip", "brand": "LOBSTER", "nameZh": "固定鉗", "nameJa": "ロッキングプライヤー", "type": "extra-09", "note": "鎖定夾口以固定零件。", "achievement": "writeRows", "target": 15, "condition": "連續書寫完成", "unit": "行"},
    {"id": "achievement-tool-10", "section": "grip", "brand": "KTC", "nameZh": "扣環鉗", "nameJa": "スナップリングプライヤー", "type": "extra-10", "note": "安裝或取下扣環。", "achievement": "writeRows", "target": 20, "condition": "連續書寫完成", "unit": "行"},
    {"id": "achievement-tool-11", "section": "grip", "brand": "MORIMITSU", "nameZh": "板金剪", "nameJa": "金切りばさみ", "type": "extra-11", "note": "剪切薄金屬板。", "achievement": "nextKana", "target": 2, "condition": "假名音變化完成", "unit": "組"},
    {"id": "achievement-tool-12", "section": "grip", "brand": "MCC", "nameZh": "鋼絲剪", "nameJa": "ボルトクリッパー", "type": "extra-12", "note": "剪切適合尺寸的金屬桿。", "achievement": "nextKana", "target": 5, "condition": "假名音變化完成", "unit": "組"},
    {"id": "achievement-tool-13", "section": "measure", "brand": "SHINWA", "nameZh": "直角尺", "nameJa": "スコヤ", "type": "extra-13", "note": "確認直角。", "achievement": "vocab", "target": 5, "condition": "單字單元合格", "unit": "單元"},
    {"id": "achievement-tool-14", "section": "measure", "brand": "SHINWA", "nameZh": "水平尺", "nameJa": "水平器", "type": "extra-14", "note": "確認水平或垂直。", "achievement": "vocab", "target": 15, "condition": "單字單元合格", "unit": "單元"},
    {"id": "achievement-tool-15", "section": "measure", "brand": "Mitutoyo", "nameZh": "外徑分厘卡", "nameJa": "外側マイクロメータ", "type": "extra-15", "note": "精密測量外徑。", "achievement": "vocab", "target": 30, "condition": "單字單元合格", "unit": "單元"},
    {"id": "achievement-tool-16", "section": "measure", "brand": "Mitutoyo", "nameZh": "百分錶", "nameJa": "ダイヤルゲージ", "type": "extra-16", "note": "測量細微位移。", "achievement": "quick", "target": 2, "condition": "一句日語卡合格", "unit": "張"},
    {"id": "achievement-tool-17", "section": "measure", "brand": "A&D", "nameZh": "非接觸式溫度計", "nameJa": "放射温度計", "type": "extra-17", "note": "測量物體表面溫度。", "achievement": "quick", "target": 4, "condition": "一句日語卡合格", "unit": "張"},
    {"id": "achievement-tool-18", "section": "measure", "brand": "HIOKI", "nameZh": "鉗式電表", "nameJa": "クランプメータ", "type": "extra-18", "note": "以鉗口測量電流。", "achievement": "quick", "target": 8, "condition": "一句日語卡合格", "unit": "張"},
    {"id": "achievement-tool-19", "section": "repair", "brand": "OH", "nameZh": "橡膠槌", "nameJa": "ゴムハンマー", "type": "extra-19", "note": "敲擊時減少表面損傷。", "achievement": "grammar", "target": 5, "condition": "文法測驗合格", "unit": "項"},
    {"id": "achievement-tool-20", "section": "repair", "brand": "TSUBOSAN", "nameZh": "平銼刀", "nameJa": "平やすり", "type": "extra-20", "note": "修整金屬等材料表面。", "achievement": "grammar", "target": 15, "condition": "文法測驗合格", "unit": "項"},
    {"id": "achievement-tool-21", "section": "repair", "brand": "SHINWA", "nameZh": "中心衝", "nameJa": "センターポンチ", "type": "extra-21", "note": "在鑽孔前標記中心。", "achievement": "grammar", "target": 30, "condition": "文法測驗合格", "unit": "項"},
    {"id": "achievement-tool-22", "section": "repair", "brand": "OSG", "nameZh": "手動攻牙器", "nameJa": "タップ", "type": "extra-22", "note": "加工內螺紋。", "achievement": "particles", "target": 10, "condition": "助詞答對", "unit": "題"},
    {"id": "achievement-tool-23", "section": "repair", "brand": "ERON", "nameZh": "桌上虎鉗", "nameJa": "万力", "type": "extra-23", "note": "固定加工中的工件。", "achievement": "particles", "target": 25, "condition": "助詞答對", "unit": "題"},
    {"id": "achievement-tool-24", "section": "repair", "brand": "YAMADA", "nameZh": "油脂槍", "nameJa": "グリースガン", "type": "extra-24", "note": "將潤滑脂注入指定部位。", "achievement": "particles", "target": 50, "condition": "助詞答對", "unit": "題"},
    {"id": "achievement-tool-25", "section": "power", "brand": "VESSEL", "nameZh": "電動螺絲起子", "nameJa": "電動ドライバー", "type": "extra-25", "note": "協助鎖緊或鬆開螺絲。", "achievement": "office", "target": 15, "condition": "辦公室職業答對", "unit": "項"},
    {"id": "achievement-tool-26", "section": "power", "brand": "Makita", "nameZh": "充電式工作燈", "nameJa": "充電式ワークライト", "type": "extra-26", "note": "照亮工作區域。", "achievement": "office", "target": 40, "condition": "辦公室職業答對", "unit": "項"},
    {"id": "achievement-tool-27", "section": "power", "brand": "Makita", "nameZh": "電動砂紙機", "nameJa": "電動サンダー", "type": "extra-27", "note": "研磨材料表面。", "achievement": "officePro", "target": 10, "condition": "辦公室專業課程答對", "unit": "項"},
    {"id": "achievement-tool-28", "section": "power", "brand": "Makita", "nameZh": "熱風槍", "nameJa": "ヒートガン", "type": "extra-28", "note": "用熱風加熱適合的材料。", "achievement": "industrial", "target": 15, "condition": "機械技術職業答對", "unit": "項"},
    {"id": "achievement-tool-29", "section": "power", "brand": "Makita", "nameZh": "電動往復鋸", "nameJa": "レシプロソー", "type": "extra-29", "note": "用往復鋸片切割材料。", "achievement": "industrial", "target": 40, "condition": "機械技術職業答對", "unit": "項"},
    {"id": "achievement-tool-30", "section": "power", "brand": "Makita", "nameZh": "充電式吸塵器", "nameJa": "充電式クリーナー", "type": "extra-30", "note": "清理工作區域的粉塵與碎屑。", "achievement": "industrialPro", "target": 10, "condition": "機械技術專業課程答對", "unit": "項"}
  ]);

  const TOOL_CHARACTER_TYPES = new Set(["adjustable", "cablecutter", "caliper", "circularsaw", "combination", "cutter", "drill", "drillbit", "extra-01", "extra-02", "extra-03", "extra-04", "extra-05", "extra-06", "extra-07", "extra-08", "extra-09", "extra-10", "extra-11", "extra-12", "extra-13", "extra-14", "extra-15", "extra-16", "extra-17", "extra-18", "extra-19", "extra-20", "extra-21", "extra-22", "extra-23", "extra-24", "extra-25", "extra-26", "extra-27", "extra-28", "extra-29", "extra-30", "feeler", "hammer", "hex", "impact", "impact-makita", "longnose", "multimeter", "nailer", "nipper", "pipecutter", "pliers", "ratchet", "riveter", "ruler", "saw", "screwdriver", "solder", "spanner", "stripper", "tape", "toolbox", "torque"]);
  const isToolArtReady = tool => TOOL_CHARACTER_TYPES.has(tool.type);

  const DEFAULT_STATE = {
    lessonStats: {},
    review: [],
    reviewSchedule: {},
    favorites: [],
    activeLesson: 'L1',
    settings: {
      showReading: true,
      showRomaji: true,
      showZhuyin: true,
      showChinese: true,
      audioRate: 0.9
    },
    kanaDone: [],
    quickPhraseDone: [],
    quickPhraseStats: {},
    grammarSeen: [],
    grammarStats: {},
    grammarReview: [],
    vocabStats: {},
    extraMastery: {career:{}, particles:[]},
    toolCollection: { schemaVersion: 3, unlocked: [], earned: [], highestScore: 0, reveal: null }
  };

  const viewState = {
    route: { name: 'home' },
    wordSearch: '',
    wordLesson: 'all',
    wordFavorites: false,
    reviewTab: 'mistakes',
    quiz: null,
    reading: null,
    vocabQuiz: null,
    quickQuiz: null,
    grammarQuiz: null,
    dictionaryQuery: '',
    dictionaryCategory: 'all'
  };

  let state = loadState();
  const CAREERS=Object.fromEntries(["office","industrial"].map(k=>[k,window.JP_CAREER_V11[k]]));
  const CAREER_LEVELS={basic:['初級','基本單字・簡短會話'],middle:['中級','日常工作・實務會話'],advanced:['上級','專業表達・進階敬語'],pro:['專業人才培訓','秘書口譯・機械技術實戰']};
  const LEVEL_LABEL=k=>CAREER_LEVELS[k]?.[0]||'全部';
  const PROFILE_KEY='japanese-tw-navi-profile-v1';
  let profile=null, profileDraft=null;
  try { const x=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null'); if(x&&typeof x.name==='string'&&['female','male','unspecified'].includes(x.gender)){if(CAREERS[x.job])profile=x;else if(x.job==='sales')profileDraft={...x,job:'',level:CAREER_LEVELS[x.level]?x.level:'basic'};} } catch(_){}
  if(profile&&!CAREER_LEVELS[profile.level]) profile.level='basic';
  let careerTab='phrases', careerQuiz=null, careerGroup='all', careerLevel=profile?.level||'basic';
  const careerPool=(c,k)=>{
    const levels=['basic','middle','advanced','pro'];
    const length=e=>Array.from(e.jp.replace(/[、。！？?!\s]/g,'')).length;
    return c[k].filter(e=>careerLevel==='all'||e.level===careerLevel).sort((a,b)=>levels.indexOf(a.level)-levels.indexOf(b.level)||(a.level==='basic'?length(a)-length(b):0));
  };
  function careerProfileHTML(){
    const c=profile&&CAREERS[profile.job];
    return `<section class="career-home"><div><small>MY JAPANESE · 我的學習</small><h2>${profile?`${escapeHTML(profile.name)}，您好！`:'設定我的學習'}</h2><p>${c?`目前課程：${c.title}｜${LEVEL_LABEL(profile.level)}｜${c.desc}`:'選擇工作類別，找到適合自己的日語課程。'}</p></div><button class="button secondary small" type="button" data-action="edit-profile">${profile?'變更設定':'開始設定'}</button><button class="button primary" type="button" data-route="career">${c?c.title:'職業日語'} →</button></section>`;
  }
  function openProfile(first=false){
    const x=profile||profileDraft||{name:'',gender:'unspecified',job:'',level:'basic'};
    modalRoot.innerHTML=`<div class="modal-backdrop career-profile-backdrop"><section class="modal career-profile" role="dialog" aria-modal="true" aria-labelledby="careerProfileTitle" data-modal-panel><div class="career-profile-hero"><small>CTFE Japanese e-Learning</small><h2 id="careerProfileTitle">${first?'開始我的日語學習':'我的學習設定'}</h2><p>${profileDraft&&!profile?'請重新選擇工作類別。您的暱稱與日語程度已保留。':'選擇職業與日語程度'}</p></div><form id="careerProfileForm" class="modal-body"><label for="careerName">暱稱</label><input id="careerName" name="nickname" maxlength="32" placeholder="不限語言，例如 小美、さくら、Amy" value="${escapeHTML(x.name)}" required autocomplete="nickname"><fieldset><legend>性別（選填）</legend><div class="career-genders">${[['female','女性'],['male','男性'],['unspecified','不指定']].map(([k,v])=>`<label><input type="radio" name="gender" value="${k}" ${x.gender===k?'checked':''}> ${v}</label>`).join('')}</div></fieldset><fieldset><legend>工作類別</legend><div class="career-options">${Object.entries(CAREERS).map(([k,c])=>`<label class="career-option"><input type="radio" name="job" value="${k}" ${x.job===k?'checked':''} required><span><strong>${c.title}</strong><small>${c.desc}</small></span></label>`).join('')}</div></fieldset><fieldset><legend>日語程度</legend><div class="career-options">${Object.entries(CAREER_LEVELS).map(([k,v])=>`<label class="career-option"><input type="radio" name="level" value="${k}" ${x.level===k?'checked':''} required><span><strong>${v[0]}</strong><small>${v[1]}${k==='advanced'?'（辦公室另有日文秘書・口譯）':''}</small></span></label>`).join('')}</div></fieldset><p class="career-note">設定只儲存在此裝置，之後可以修改。其他課程仍可自由學習。</p><button class="button primary block" type="submit">${first?'開始學習':'儲存設定'}</button>${first?'':'<button class="button secondary block modal-close" type="button" data-action="close-modal">取消</button>'}</form></section></div>`;
    document.body.style.overflow='hidden'; $('#app')?.setAttribute('inert','');
  }
  function careerItem(e,i,isWord){
    return `<article class="career-item"><small class="career-number">${String(i+1).padStart(2,'0')}</small><div><strong lang="ja">${learnerText(e)}</strong>${careerLevel==='all'&&e.level?`<small class="career-note"> ${LEVEL_LABEL(e.level)}</small>`:''}${state.settings.showReading?`<div class="example-reading">${escapeHTML(e.reading)}</div>`:''}${state.settings.showRomaji?`<small class="example-romaji">${escapeHTML(e.romaji)}</small>`:''}${state.settings.showZhuyin&&zhuyinFor(e)?`<small class="application-hint">注音近似：${escapeHTML(zhuyinFor(e))}</small>`:''}${state.settings.showChinese?`<p>${escapeHTML(e.zh)}</p><small class="career-note">${escapeHTML(e.note)}</small>`:''}${applicationAudio(isWord?(/^[ァ-ヺー]+$/.test(e.jp)?e.jp:e.reading):e.jp)}${!isWord&&e.tokens?.length?`<details class="application-details"><summary>單字解析・逐詞發音</summary>${applicationTokens(e.tokens)}</details>`:""}</div></article>`;
  }
  function masteryList(job,kind){return Array.isArray(state.extraMastery?.career?.[job]?.[kind])?state.extraMastery.career[job][kind]:[];}
  function recordExtraMastery(job,kind,key){
    const m=state.extraMastery||(state.extraMastery={career:{},particles:[]});
    const list=job?(m.career[job] ||= {}, m.career[job][kind] ||= []):m.particles;
    if(list.includes(key))return;
    list.push(key);saveState();toolCollectionSummary();
  }
  function startCareerQuiz(){
    if(!profile)return;
    const c=CAREERS[profile.job];
    const make=(xs,n,kind)=>{const seen=new Set(masteryList(profile.job,kind));return shuffle([...new Map(xs.map(e=>[e.jp,e])).values()]).sort((a,b)=>Number(seen.has(a.jp))-Number(seen.has(b.jp))).slice(0,n).map(e=>({e,kind,options:shuffle([e.zh,...shuffle([...new Set(xs.filter(x=>x.zh!==e.zh).map(x=>x.zh))]).slice(0,3)])}));};
    careerQuiz={qs:shuffle([...make(careerPool(c,"words"),5,"words"),...make(careerPool(c,"phrases"),5,"phrases")]),i:0,correct:0,selected:null}; careerTab='quiz'; renderCareer();
  }
  function renderCareerQuiz(){
    const q=careerQuiz;
    if(!q)return `<div class="career-quiz"><h2>${LEVEL_LABEL(careerLevel)}｜10 題職業日語測驗</h2><p>5 題單字＋5 題會話，選出正確的中文意思。</p><button class="button primary" data-action="career-quiz-start">開始測驗</button></div>`;
    if(q.i>=q.qs.length)return `<div class="career-quiz"><h2>測驗完成</h2><div class="particle-score">${q.correct} / ${q.qs.length}</div>${cheerResult(q,q.correct,q.qs.length)}<p>${q.correct>=8?'合格！':'再複習一次。'}</p><button class="button primary" data-action="career-quiz-start">再測一次</button> <button class="button secondary" data-action="open-toolbox">查看工具箱</button><p class="career-note">答對的新題目已計入職業學習點數。</p></div>`;
    const item=q.qs[q.i];
    return `<div class="career-quiz"><small>第 ${q.i+1} / ${q.qs.length} 題</small><h2 lang="ja">${learnerText(item.e,true)}</h2>${applicationAudio(item.kind==='phrases'||/^[ァ-ヺー]+$/.test(item.e.jp)?item.e.jp:item.e.reading)}<div class="career-quiz-options">${item.options.map((opt,i)=>`<button class="button secondary ${q.selected!==null&&opt===item.e.zh?'career-correct':q.selected===i?'career-wrong':''}" type="button" data-action="career-quiz-answer" data-option="${i}" ${q.selected!==null?'disabled':''}>${escapeHTML(opt)}</button>`).join('')}</div>${q.selected!==null?`<p role="status">${item.options[q.selected]===item.e.zh?'答對了！':'正確答案：'+escapeHTML(item.e.zh)}</p><p>${escapeHTML(item.e.note)}</p><button class="button primary" data-action="career-quiz-next">下一題 →</button>`:''}</div>`;
  }
  let interpMode='zh-ja', interpSession=null;
  function startInterp(){
    const pool=CAREERS[profile.job].phrases.filter(e=>careerLevel==='pro'?e.level==='pro':e.group==='日文秘書・口譯');
    interpSession={items:shuffle(pool),i:0,revealed:false,known:0,missed:[]};renderCareer();
  }
  function renderInterp(){
    const q=interpSession;
    const modes=`<div class="career-levels interp-modes">${[['zh-ja','中文 → 日語'],['ja-zh','日語 → 中文']].map(([k,v])=>`<button type="button" class="button ${interpMode===k?'primary':'secondary'}" data-action="interp-mode" data-mode="${k}" aria-pressed="${interpMode===k}">${v}</button>`).join('')}</div>`;
    let body='';
    if(!q)body=`<p>先口頭翻譯，再查看參考答案。可以用意思相同的其他自然說法，自己判斷是否答對。</p><button class="button primary block" data-action="interp-start">開始口譯練習</button>`;
    else if(q.i>=q.items.length)body=`<h2>練習完成</h2><p class="particle-score">${q.known} / ${q.items.length}</p>${cheerResult(q,q.known,q.items.length)}<p>已理解 ${q.known} 題・需複習 ${q.missed.length} 題</p>${q.missed.length?'<button class="button primary block" data-action="interp-retry">只複習不熟悉的題目</button>':''}<button class="button secondary block" data-action="interp-start">重新練習全部</button>`;
    else {const e=q.items[q.i];body=`<small>第 ${q.i+1} / ${q.items.length} 題</small><h2 lang="${interpMode==='zh-ja'?'zh-Hant':'ja'}">${interpMode==='zh-ja'?escapeHTML(e.zh):learnerText(e,true)}</h2>${interpMode==='ja-zh'?applicationAudio(e.jp):''}<p class="career-note">先自己說出譯文，不必逐字翻譯。</p>${q.revealed?`<div class="interp-answer"><small>參考答案</small><h3 lang="${interpMode==='zh-ja'?'ja':'zh-Hant'}">${interpMode==='zh-ja'?learnerText(e,true):escapeHTML(e.zh)}</h3>${interpMode==='zh-ja'?applicationAudio(e.jp):''}<p>${escapeHTML(e.reading)}</p><p class="career-note">${escapeHTML(e.note)}</p><details class="application-details"><summary>單字解析・逐詞發音</summary>${applicationTokens(e.tokens)}</details></div><div class="interp-modes career-levels"><button class="button secondary" data-action="interp-rate" data-known="0">還不熟悉</button><button class="button primary" data-action="interp-rate" data-known="1">我會了</button></div>`:`<button class="button primary block" data-action="interp-reveal">顯示參考答案</button>`}`;}
    return `<section class="career-quiz interp-panel"><small>${careerLevel==='pro'?escapeHTML(CAREERS[profile.job].title)+'｜專業人才培訓':'日文秘書・口譯｜上級'}</small><h2>中日口譯練習</h2>${modes}${body}</section>`;
  }
  let dialogueIndex=0;
  function renderProDialogue(){
    const scenes=window.JP_PRO_DIALOGUES_V16[profile.job];const scene=scenes[dialogueIndex]||scenes[0];
    const c=CAREERS[profile.job];
    return `<section class="career-quiz pro-dialogue"><small>專業人才培訓｜情境對話</small><h2>${escapeHTML(scene.title)}</h2><p>${escapeHTML(scene.context)}</p><div class="career-group-list">${scenes.map((e,i)=>`<button class="button ${scene===e?'primary':'secondary'}" data-action="dialogue-scene" data-index="${i}" aria-pressed="${scene===e}">${escapeHTML(e.title)}</button>`).join('')}</div><p class="career-note">先聽對方說話，試著自己回答，再展開參考說法。每句都可跟讀。</p>${scene.turns.map((t,i)=>{const e=t.ref?c.phrases.find(x=>x.jp===t.ref):t;const body=careerItem(e,i,false);return `<div class="pro-turn"><small class="pro-role">${escapeHTML(t.role)}</small>${i%2===1?`<details class="application-details"><summary>試著回答 → 查看參考說法</summary>${body}</details>`:body}</div>`;}).join('')}<p class="career-note">${escapeHTML(scene.tip)}</p></section>`;
  }
  function renderCareer(){
    if(!profile){main.innerHTML='<section class="page"><h1>職業日語</h1><button class="button primary" data-action="edit-profile">選擇工作類別</button></section>';openProfile(true);return;}
    const c=CAREERS[profile.job];
    const canInterp=careerLevel==='pro'||(profile.job==='office'&&['advanced','all'].includes(careerLevel));
    if(careerTab==='interp'&&!canInterp){careerTab='phrases';interpSession=null;}if(careerTab==='dialogue'&&careerLevel!=='pro')careerTab='phrases';
    const items=["words","phrases"].includes(careerTab)?careerPool(c,careerTab):[];
    const groups=[...new Set(items.map(e=>e.group))];
    if(careerGroup!=='all'&&!groups.includes(careerGroup))careerGroup='all';
    const shown=careerGroup==='all'?items:items.filter(e=>e.group===careerGroup);
    const groupPicker=groups.length?`<div class="career-group-list" aria-label="依情境選擇">${[...groups,'all'].map(g=>`<button type="button" class="button ${careerGroup===g?'primary':'secondary'}" data-action="career-group" data-group="${escapeHTML(g)}" aria-pressed="${careerGroup===g}">${g==='all'?'全部':escapeHTML(g)} <small>${g==='all'?items.length:items.filter(e=>e.group===g).length}</small></button>`).join('')}</div><p class="career-note">顯示 ${shown.length} / ${items.length} 項</p>`:'';
    main.innerHTML=`<div class="page career-page"><div class="career-heading"><small>WORK JAPANESE · 職業日語</small><h1>${c.title}</h1><p>${c.desc}</p><p class="career-note">${c.words.length} 個單字・${c.phrases.length} 個會話</p><button class="button secondary small" data-action="edit-profile">變更職業・程度</button></div><div class="career-levels" aria-label="選擇日語程度">${['basic','middle','advanced','pro','all'].map(k=>`<button class="button ${careerLevel===k?'primary':'secondary'}" type="button" data-action="career-level" data-level="${k}" aria-pressed="${careerLevel===k}">${LEVEL_LABEL(k)}</button>`).join('')}</div><p class="career-note">${careerLevel==='all'?'全部程度':LEVEL_LABEL(careerLevel)}：${careerPool(c,'words').length} 個單字・${careerPool(c,'phrases').length} 個會話${profile.job==='office'&&careerLevel==='advanced'?'｜日文秘書・口譯與商務敬語':''}</p><nav class="career-tabs" aria-label="職業日語">${[['phrases','情境會話'],['words','常用單字'],['quiz','10題測驗'],['related','相關課程'],...(canInterp?[['interp','口譯練習']]:[]),...(careerLevel==='pro'?[['dialogue','實戰對話']]:[])].map(([k,v])=>`<button type="button" class="button ${careerTab===k?'primary':'secondary'}" data-action="career-tab" data-tab="${k}" aria-pressed="${careerTab===k}">${v}</button>`).join('')}</nav>${careerTab==='dialogue'?renderProDialogue():careerTab==='interp'?renderInterp():careerTab==='quiz'?renderCareerQuiz():careerTab==='related'?`<h2>情境會話</h2><div class="lesson-grid">${c.lessons.map(id=>lessonMap.get(id)).filter(Boolean).map(l=>renderLessonCard(l,getLessonStat(l.id))).join('')}</div><h2>推薦單字單元</h2><div class="career-links">${c.units.map(id=>vocabUnitMap.get(id)).filter(Boolean).map(u=>`<button class="button secondary" data-action="open-vocab-unit" data-unit="${u.unitId}">${escapeHTML(u.titleZh)} ›</button>`).join('')}</div>${profile.job==='industrial'?'<button class="button secondary" data-action="open-vocab-library" data-book="VOCAB_WORK">全部工業工作單字 →</button>':''}`:`<p class="career-note">建議先學常用單字，再聽情境會話並跟讀，最後做10題測驗。初級由短句開始；注音僅為近似提示，ː 延長一拍，〔短停〕停一拍。請以日語音聲為準。</p>${groupPicker}<div class="career-items">${shown.map((e,i)=>careerItem(e,i,careerTab==='words')).join('')}</div>`}<button class="button secondary block" data-route="home">回到首頁・所有教材</button></div>`;
  }

  let availableVoices = [];
  let toolboxReturnFocus = null;
  let dailyCompanySpinTimer = 0;

  function normalizeToolState(raw, legacy = false) {
    const valid=new Set(TOOL_COLLECTION.map(t=>t.id));
    const ids=x=>[...new Set((Array.isArray(x)?x:[]).filter(id=>valid.has(id)))];
    const unlocked=ids(raw?.unlocked ?? (legacy?['ktc-spanner']:[]));
    const earned=ids(raw?.schemaVersion===3?raw.earned:unlocked);
    return {schemaVersion:3,unlocked,earned,highestScore:Math.max(0,Math.min(100,Number(raw?.highestScore)||0)),reveal:unlocked.includes(raw?.reveal)?raw.reveal:null};
  }
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved) return clone(DEFAULT_STATE);
      return {
        ...clone(DEFAULT_STATE),
        ...saved,
        settings: { ...DEFAULT_STATE.settings, ...(saved.settings || {}) },
        lessonStats: saved.lessonStats || {},
        review: Array.isArray(saved.review) ? saved.review.filter(id => reviewItemMap.has(id)) : [],
        reviewSchedule: saved.reviewSchedule && typeof saved.reviewSchedule === 'object' ? saved.reviewSchedule : {},
        favorites: Array.isArray(saved.favorites) ? saved.favorites.filter(id => itemMap.has(id)) : [],
        kanaDone: Array.isArray(saved.kanaDone) ? saved.kanaDone : [],
        quickPhraseDone: Array.isArray(saved.quickPhraseDone) ? saved.quickPhraseDone : [],
        quickPhraseStats: saved.quickPhraseStats || {},
        grammarSeen: Array.isArray(saved.grammarSeen) ? saved.grammarSeen : [],
        grammarStats: saved.grammarStats || {},
        grammarReview: Array.isArray(saved.grammarReview) ? saved.grammarReview.filter(id => (DATA.grammarRules || []).some(rule => rule.id === id)) : [],
        vocabStats: saved.vocabStats || {},
        extraMastery: {career: saved.extraMastery?.career && typeof saved.extraMastery.career==='object' ? saved.extraMastery.career : {}, particles: Array.isArray(saved.extraMastery?.particles)?saved.extraMastery.particles:[]},
        toolCollection: normalizeToolState(saved.toolCollection, true)
      };
    } catch (error) {
      console.warn('Progress load failed:', error);
      return clone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('Progress save failed:', error);
    }
    updateReviewBadge();
  }

  function getLessonStat(lessonId) {
    if (!state.lessonStats[lessonId]) {
      state.lessonStats[lessonId] = { studied: [], best: 0, stars: 0, passed: false, lastIndex: 0, sessionBest: [0,0,0,0] };
    }
    const stat = state.lessonStats[lessonId];
    stat.studied = Array.isArray(stat.studied) ? stat.studied : [];
    stat.best = Number(stat.best || 0);
    stat.stars = Number(stat.stars || 0);
    stat.passed = Boolean(stat.passed);
    stat.lastIndex = Number(stat.lastIndex || 0);
    stat.sessionBest = Array.isArray(stat.sessionBest) ? [0,1,2,3].map(index => Number(stat.sessionBest[index] || 0)) : [0,0,0,0];
    return stat;
  }

  function getVocabStat(unitId) {
    state.vocabStats = state.vocabStats || {};
    if (!state.vocabStats[unitId]) state.vocabStats[unitId] = { studied: [], best: 0, stars: 0, passed: false };
    const stat = state.vocabStats[unitId];
    stat.studied = Array.isArray(stat.studied) ? stat.studied : [];
    stat.best = Number(stat.best || 0);
    stat.stars = Number(stat.stars || 0);
    stat.passed = Boolean(stat.passed);
    return stat;
  }

  function getQuickPhraseStat(cardId) {
    state.quickPhraseStats = state.quickPhraseStats || {};
    if (!state.quickPhraseStats[cardId]) {
      state.quickPhraseStats[cardId] = { best:0, stars:0, passed:(state.quickPhraseDone || []).includes(cardId) };
    }
    const stat = state.quickPhraseStats[cardId];
    stat.best = Number(stat.best || 0);
    stat.stars = Number(stat.stars || 0);
    stat.passed = Boolean(stat.passed || (state.quickPhraseDone || []).includes(cardId));
    return stat;
  }

  function getGrammarStat(grammarId) {
    state.grammarStats = state.grammarStats || {};
    if (!state.grammarStats[grammarId]) state.grammarStats[grammarId] = { practiceBest:0, testBest:0, passed:false };
    const stat = state.grammarStats[grammarId];
    stat.practiceBest = Number(stat.practiceBest || 0);
    stat.testBest = Number(stat.testBest || 0);
    stat.passed = Boolean(stat.passed || stat.testBest >= 75);
    return stat;
  }

  function reviewCount() {
    return dueReviewIds().length + (state.grammarReview || []).length;
  }

  const REVIEW_INTERVAL_DAYS = Object.freeze([0,1,3,7,14,30]);
  function reviewScheduleFor(id) {
    const now = Date.now();
    state.reviewSchedule = state.reviewSchedule || {};
    const current = state.reviewSchedule[id];
    if (current && Number.isFinite(current.createdAt) && Number.isInteger(current.stage) && current.stage >= 0 && current.stage < REVIEW_INTERVAL_DAYS.length && Number.isFinite(current.dueAt)) return current;
    return state.reviewSchedule[id] = { createdAt:now, stage:0, dueAt:now };
  }
  function dueReviewIds(now = Date.now()) {
    return (state.review || []).filter(id => Number(reviewScheduleFor(id).dueAt || 0) <= now);
  }

  function markVocabStudied(unitId, itemId) {
    const stat=getVocabStat(unitId);
    if (!stat.studied.includes(itemId)) stat.studied.push(itemId);
    saveState();
  }

  function vocabStarSummary() {
    const units=vocabUnits.map(unit=>({unit,stat:getVocabStat(unit.unitId)}));
    return {
      units,
      stars:units.reduce((n,x)=>n+x.stat.stars,0),
      passed:units.filter(x=>x.stat.passed).length,
      mastered:units.filter(x=>x.stat.passed && x.stat.best>=100).length
    };
  }

  function markStudied(lessonId, itemId) {
    const stat = getLessonStat(lessonId);
    if (!stat.studied.includes(itemId)) stat.studied.push(itemId);
    saveState();
  }

  function isFavorite(id) { return state.favorites.includes(id); }
  function isInReview(id) { return state.review.includes(id); }

  function toggleFavorite(id) {
    if (!itemMap.has(id)) return;
    state.favorites = isFavorite(id)
      ? state.favorites.filter(x => x !== id)
      : [...state.favorites, id];
    saveState();
  }

  function addToReview(ids) {
    const set = new Set(state.review);
    ids.filter(id => reviewItemMap.has(id)).forEach(id => { set.add(id); const now=Date.now(); state.reviewSchedule[id]={createdAt:now,stage:0,dueAt:now}; });
    state.review = [...set];
    saveState();
  }

  function removeFromReview(id) {
    if (!state.review.includes(id)) return;
    const schedule = reviewScheduleFor(id);
    if (schedule.dueAt > Date.now()) return;
    const nextStage = Number(schedule.stage || 0) + 1;
    if (nextStage < REVIEW_INTERVAL_DAYS.length) {
      schedule.stage = nextStage;
      schedule.dueAt = Date.now() + (REVIEW_INTERVAL_DAYS[nextStage] - REVIEW_INTERVAL_DAYS[nextStage-1]) * 86400000;
    } else {
      state.review = state.review.filter(x => x !== id);
      delete state.reviewSchedule[id];
    }
    saveState();
  }

  function addGrammarToReview(ids) {
    const known = new Set((DATA.grammarRules || []).map(rule => rule.id));
    const set = new Set(state.grammarReview || []);
    ids.filter(id => known.has(id)).forEach(id => set.add(id));
    state.grammarReview = [...set];
    saveState();
  }

  function removeGrammarFromReview(id) {
    state.grammarReview = (state.grammarReview || []).filter(value => value !== id);
    saveState();
  }

  function starsForScore(score) {
    if (score === 100) return 3;
    if (score >= 90) return 2;
    if (score >= 80) return 1;
    return 0;
  }

  function escapeHTML(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }



  const GRAMMAR_PARTICLE_LITERAL = {
    G014:'は', G015:'が', G016:'を', G017:'に', G018:'で', G019:'へ', G020:'の', G021:'も', G022:'から', G023:'まで'
  };

  function roleBadge(item) {
    const key = item?.role || 'both';
    const labels = DATA.roleLabels || { you_say:'你會說', you_hear:'你可能會聽到', both:'雙向常用' };
    const cls = key === 'you_say' ? 'say' : key === 'you_hear' ? 'hear' : 'both';
    return `<span class="role-badge ${cls}">${escapeHTML(labels[key] || labels.both)}</span>`;
  }
  function shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function sampleDistractors(pool, correct, count, getter, promptGetter = null) {
    const seen = new Set([getter(correct)]);
    const correctPrompt = promptGetter ? promptGetter(correct) : null;
    const choices = [];
    for (const item of shuffle(pool)) {
      const value = getter(item);
      if (!value || seen.has(value)) continue;
      if (promptGetter && promptGetter(item) === correctPrompt) continue;
      seen.add(value);
      choices.push(item);
      if (choices.length >= count) break;
    }
    return choices;
  }

  function renderStars(count) {
    return `<span class="stars" aria-label="${count} 顆星">${'★'.repeat(count)}<span class="empty">${'★'.repeat(3 - count)}</span></span>`;
  }

  // Reading support is independent of career and level. Never guess kanji readings.
  function rubyBase(jp, reading, show=state.settings.showReading) {
    if (!show || !reading) return escapeHTML(jp);
    if(String(jp).length>12 || String(reading).length>18) return `<span class="navi-long-reading">${escapeHTML(jp)}<small>${escapeHTML(reading)}</small></span>`;
    return `<ruby class="navi-ruby"><span>${escapeHTML(jp)}</span><rt>${escapeHTML(reading)}</rt></ruby>`;
  }
  function renderRuby(jp, reading, show = state.settings.showReading) {
    return rubyBase(jp,reading,show);
  }
  function learnerText(e, cues=false){
    const jp=e.jp||'',reading=e.reading||e.kana||e.sound||'';
    const tokens=e.tokens||APPLICATION.breakdown[japaneseTextKey(jp)]||window.JP_BREAKDOWN_V43?.[japaneseTextKey(jp)];
    const usable=Array.isArray(tokens)&&tokens.length&&tokens.every(t=>t.jp&&t.sound)&&japaneseTextKey(tokens.map(t=>t.jp).join(''))===japaneseTextKey(jp);
    const trail=String(jp).match(/[。！？!?]+$/)?.[0]||'';
    const text=usable&&state.settings.showReading?tokens.map(t=>rubyBase(t.jp,t.sound)).join(' ')+escapeHTML(trail):rubyBase(jp,reading);
    const zh=state.settings.showZhuyin?zhuyinFor(e):'';
    return text+(cues&&state.settings.showRomaji&&e.romaji?`<small class="navi-reading-cue">${escapeHTML(e.romaji)}</small>`:'')+(cues&&zh?`<small class="navi-reading-cue">注音近似：${escapeHTML(zh)}</small>`:'');
  }
  const GRAMMAR_PATTERN_READINGS = {"です": "です", "〜ですか／〜ますか": "〜ですか／〜ますか", "ます": "ます", "ました": "ました", "ません": "ません", "てください": "てください", "ないでください": "ないでください", "てもいいですか": "てもいいですか", "たいです": "たいです", "ましょう": "ましょう", "ましょうか": "ましょうか", "ています": "ています", "てあります": "てあります", "は": "わ", "が": "が", "を": "お", "に": "に", "で": "で", "へ": "え", "の": "の", "も": "も", "から": "から", "まで": "まで", "くらい": "くらい", "もう": "もう", "まだ": "まだ", "少し": "すこし", "もう少し": "もうすこし", "たら": "たら", "ので": "ので", "ほうがいい": "ほうがいい", "あります": "あります", "います": "います", "できます": "できます", "必要です": "ひつようです", "大丈夫です": "だいじょうぶです", "これ・それ・あれ・どれ": "これ・それ・あれ・どれ", "この・その・あの・どの": "この・その・あの・どの", "ここ・そこ・あそこ・どこ": "ここ・そこ・あそこ・どこ", "する・なる": "する・なる", "行く・来る・帰る": "いく・くる・かえる", "〜に行く": "〜にいく", "〜てくる": "〜てくる", "〜てみる": "〜てみる", "〜てから": "〜てから", "〜前に": "〜まえに", "〜後に": "〜あとに", "〜中": "〜ちゅう", "〜そうです": "〜そうです", "〜かもしれません": "〜かもしれません", "〜ことがあります": "〜ことがあります", "〜方": "〜かた", "〜すぎます": "〜すぎます", "〜やすい": "〜やすい", "〜にくい": "〜にくい", "より・方が": "より・ほうが", "同じ・違う": "おなじ・ちがう", "だけ": "だけ", "しか〜ない": "しか〜ない", "一つ・二つ": "ひとつ・ふたつ", "一本・二本": "いっぽん・にほん", "一枚・二枚": "いちまい・にまい", "何個・何本・何枚": "なんこ・なんぼん・なんまい", "〜ずつ": "〜ずつ", "〜までに": "〜までに", "〜なら": "〜なら", "〜場合": "〜ばあい", "から・ので": "から・ので", "けど・ですが": "けど・ですが", "自動詞・他動詞": "じどうし・たどうし"};
  const VOCAB_EXAMPLE_READINGS = {"機械を修理します。": "きかいをしゅうりします。", "台湾料理は大丈夫ですか？": "たいわんりょうりはだいじょうぶですか？", "電流を測ります。": "でんりゅうをはかります。", "温度を確認します。": "おんどをかくにんします。", "ここは便利です。": "ここはべんりです。", "材料が足りません。": "ざいりょうがたりません。", "足元に注意してください。": "あしもとにちゅういしてください。", "あのおじさんは誰ですか？": "あのおじさんはだれですか？", "近所のおばさんです。": "きんじょのおばさんです。", "ポンプを止めてください。": "ポンプをとめてください。", "ペンチを持っていますか？": "ペンチをもっていますか？", "サイズはいくつですか？": "サイズはいくつですか？", "ガスを止めてください。": "ガスをとめてください。", "バスで行きます。": "バスでいきます。", "バターを少し入れます。": "バターをすこしいれます。", "コップを一つください。": "コップをひとつください。", "コンクリートに穴を開けます。": "コンクリートにあなをあけます。", "クラッチを確認します。": "クラッチをかくにんします。", "わさびは大丈夫ですか？": "わさびはだいじょうぶですか？", "バッテリーを確認します。": "バッテリーをかくにんします。"};
  function knownLearnerText(jp){
    const entries=pronunciationEntries.get(japaneseTextKey(jp))||[];
    const readings=new Set(entries.map(e=>japaneseTextKey(e.reading||e.kana||e.sound)).filter(Boolean));
    if(readings.size===1)return learnerText({...entries.find(e=>e.reading||e.kana||e.sound),jp},true);
    const reading=readingByJapaneseText.get(japaneseTextKey(jp));
    return readings.size===0&&reading?learnerText({jp,reading},true):escapeHTML(jp);
  }
  function grammarPatternText(jp){
    const reading=GRAMMAR_PATTERN_READINGS[jp];
    const particle=PARTICLE_SOUNDS[jp];
    return reading?learnerText({jp,reading,romaji:particle?.[1]},true):knownLearnerText(jp);
  }
  function grammarQuizText(jp,type){
    if(type==='pattern'||type==='usage')return grammarPatternText(jp);
    const rule=(DATA.grammarRules||[]).find(g=>g.exampleJp===jp);
    return rule?learnerText(grammarExampleEntry(rule),true):knownLearnerText(jp);
  }
  function vocabExampleAudio(jp){
    // These readings are ambiguous when passed to a Japanese speech engine as kanji.
    return ({'十分蒸らします。':'じゅっぷんむらします。','十分予熱します。':'じゅっぷんよねつします。','PLCを確認します。':'ピーエルシーを確認します。','CIP洗浄を開始します。':'シーアイピー洗浄を開始します。'})[jp]||jp;
  }
  function vocabExampleText(jp){
    if(!jp)return '';
    const reviewed=window.VOCAB_EXPLICIT_READINGS_V31?.[jp];
    if(reviewed)return learnerText({jp,...reviewed},true);
    const direct=VOCAB_EXAMPLE_READINGS[jp];
    if(direct)return learnerText({jp,reading:direct},true);
    const out=knownLearnerText(jp);
    if(state.settings.showReading&&!/navi-ruby|navi-long-reading/.test(out))return out+`<small class="navi-reading-cue">可先聽下方日語發音</small>`;
    return out;
  }
  function particleLabel(p){
    const r=PARTICLE_SOUNDS[p];return r?learnerText({jp:p,reading:r[0],romaji:r[1]},true):escapeHTML(p);
  }
  const PARTICLE_SOUNDS={は:['わ','wa'],が:['が','ga'],を:['お','o'],に:['に','ni'],へ:['え','e'],で:['で','de'],と:['と','to'],の:['の','no'],も:['も','mo'],から:['から','kara'],まで:['まで','made'],より:['より','yori'],や:['や','ya'],だけ:['だけ','dake'],しか:['しか','shika']};

  const kanaMap = {
    'きゃ':'ㄎㄧㄚ','きゅ':'ㄎㄧㄨ','きょ':'ㄎㄧㄛ','ぎゃ':'ㄍㄧㄚ','ぎゅ':'ㄍㄧㄨ','ぎょ':'ㄍㄧㄛ',
    'しゃ':'ㄒㄧㄚ','しゅ':'ㄒㄧㄨ','しょ':'ㄒㄧㄛ','じゃ':'ㄐㄧㄚ','じゅ':'ㄐㄧㄨ','じょ':'ㄐㄧㄛ',
    'ちゃ':'ㄑㄧㄚ','ちゅ':'ㄑㄧㄨ','ちょ':'ㄑㄧㄛ','にゃ':'ㄋㄧㄚ','にゅ':'ㄋㄧㄨ','にょ':'ㄋㄧㄛ',
    'ひゃ':'ㄏㄧㄚ','ひゅ':'ㄏㄧㄨ','ひょ':'ㄏㄧㄛ','びゃ':'ㄅㄧㄚ','びゅ':'ㄅㄧㄨ','びょ':'ㄅㄧㄛ',
    'ぴゃ':'ㄆㄧㄚ','ぴゅ':'ㄆㄧㄨ','ぴょ':'ㄆㄧㄛ','みゃ':'ㄇㄧㄚ','みゅ':'ㄇㄧㄨ','みょ':'ㄇㄧㄛ',
    'りゃ':'ㄌㄧㄚ','りゅ':'ㄌㄧㄨ','りょ':'ㄌㄧㄛ','てぃ':'ㄊㄧ','でぃ':'ㄉㄧ',
    'ふぁ':'ㄈㄚ','ふぃ':'ㄈㄧ','ふぇ':'ㄈㄝ','ふぉ':'ㄈㄛ','うぃ':'ㄨㄧ','うぇ':'ㄨㄝ','うぉ':'ㄨㄛ',
    'しぇ':'ㄒㄧㄝ','ちぇ':'ㄑㄧㄝ','じぇ':'ㄐㄧㄝ',
    'あ':'ㄚ','い':'ㄧ','う':'ㄨ','え':'ㄝ','お':'ㄛ',
    'か':'ㄎㄚ','き':'ㄎㄧ','く':'ㄎㄨ','け':'ㄎㄝ','こ':'ㄎㄛ',
    'が':'ㄍㄚ','ぎ':'ㄍㄧ','ぐ':'ㄍㄨ','げ':'ㄍㄝ','ご':'ㄍㄛ',
    'さ':'ㄙㄚ','し':'ㄒㄧ','す':'ㄙㄨ','せ':'ㄙㄝ','そ':'ㄙㄛ',
    'ざ':'ㄗㄚ','じ':'ㄐㄧ','ず':'ㄗㄨ','ぜ':'ㄗㄝ','ぞ':'ㄗㄛ',
    'た':'ㄊㄚ','ち':'ㄑㄧ','つ':'ㄘㄨ','て':'ㄊㄝ','と':'ㄊㄛ',
    'だ':'ㄉㄚ','ぢ':'ㄐㄧ','づ':'ㄗㄨ','で':'ㄉㄝ','ど':'ㄉㄛ',
    'な':'ㄋㄚ','に':'ㄋㄧ','ぬ':'ㄋㄨ','ね':'ㄋㄝ','の':'ㄋㄛ',
    'は':'ㄏㄚ','ひ':'ㄏㄧ','ふ':'ㄈㄨ','へ':'ㄏㄝ','ほ':'ㄏㄛ',
    'ば':'ㄅㄚ','び':'ㄅㄧ','ぶ':'ㄅㄨ','べ':'ㄅㄝ','ぼ':'ㄅㄛ',
    'ぱ':'ㄆㄚ','ぴ':'ㄆㄧ','ぷ':'ㄆㄨ','ぺ':'ㄆㄝ','ぽ':'ㄆㄛ',
    'ま':'ㄇㄚ','み':'ㄇㄧ','む':'ㄇㄨ','め':'ㄇㄝ','も':'ㄇㄛ',
    'や':'ㄧㄚ','ゆ':'ㄧㄨ','よ':'ㄧㄛ',
    'ら':'ㄌㄚ','り':'ㄌㄧ','る':'ㄌㄨ','れ':'ㄌㄝ','ろ':'ㄌㄛ',
    'わ':'ㄨㄚ','を':'ㄛ','ん':'ㄣ','ゔ':'ㄨ',
    'ぁ':'ㄚ','ぃ':'ㄧ','ぅ':'ㄨ','ぇ':'ㄝ','ぉ':'ㄛ','ゃ':'ㄧㄚ','ゅ':'ㄧㄨ','ょ':'ㄧㄛ'
  };

  function katakanaToHiragana(text) {
    return [...String(text)].map(char => {
      const code = char.charCodeAt(0);
      if (code >= 0x30A1 && code <= 0x30F6) return String.fromCharCode(code - 0x60);
      return char;
    }).join('');
  }

  // Bopomofo is a mnemonic, not IPA. Align the full reading and Hepburn before
  // using it to decide long vowels or particle readings; never infer solely from spelling.
  const kanaRomaji={};
  for(const [ks,rs] of [
    ['あ い う え お','a i u e o'],['か き く け こ','ka ki ku ke ko'],['が ぎ ぐ げ ご','ga gi gu ge go'],
    ['さ し す せ そ','sa shi su se so'],['ざ じ ず ぜ ぞ','za ji zu ze zo'],['た ち つ て と','ta chi tsu te to'],
    ['だ ぢ づ で ど','da ji zu de do'],['な に ぬ ね の','na ni nu ne no'],['は ひ ふ へ ほ','ha hi fu he ho'],
    ['ば び ぶ べ ぼ','ba bi bu be bo'],['ぱ ぴ ぷ ぺ ぽ','pa pi pu pe po'],['ま み む め も','ma mi mu me mo'],
    ['や ゆ よ','ya yu yo'],['ら り る れ ろ','ra ri ru re ro'],['わ を ん ゔ','wa o n vu'],
    ['きゃ きゅ きょ ぎゃ ぎゅ ぎょ','kya kyu kyo gya gyu gyo'],['しゃ しゅ しょ じゃ じゅ じょ','sha shu sho ja ju jo'],
    ['ちゃ ちゅ ちょ にゃ にゅ にょ','cha chu cho nya nyu nyo'],['ひゃ ひゅ ひょ びゃ びゅ びょ','hya hyu hyo bya byu byo'],
    ['ぴゃ ぴゅ ぴょ みゃ みゅ みょ りゃ りゅ りょ','pya pyu pyo mya myu myo rya ryu ryo'],
    ['てぃ でぃ ふぁ ふぃ ふぇ ふぉ うぃ うぇ うぉ しぇ ちぇ じぇ','ti di fa fi fe fo wi we wo she che je']
  ])ks.split(' ').forEach((k,i)=>kanaRomaji[k]=rs.split(' ')[i]);
  const moraParts=reading=>katakanaToHiragana(String(reading||'').normalize('NFKC')).match(/(?:[きぎしじちぢにひびぴみり][ゃゅょぇ]|[てでふう][ぁぃぇぉ]|[ぁ-ゖー])/g)||[];
  function alignedZhuyin(reading,romaji){
    if(!reading||!romaji)return null;
    const source=katakanaToHiragana(String(reading).normalize('NFKC')).replace(/[\s、。,.!?！？「」『』（）()・/／]/g,'');
    if(!/^[ぁ-ゖー]+$/.test(source))return null;
    const k=moraParts(reading),words=String(romaji).toLowerCase().normalize('NFC').split(/[\s.,!?！？。、・/／()（）-]+/).map(w=>w.replace(/['’]/g,'')).filter(Boolean),r=words.join('');
    const boundaries=new Set();let offset=0;for(const w of words){offset+=w.length;boundaries.add(offset);}
    // Reviewed common compounds with standard long /eː/; no global ei→ē rule.
    const longEWords=/^(?:sansei|kirei|keisatsu|kaikei|yoyakumei|shōmeisho|shomei|meibutsu|suiheiki|teiden|sokuteiki|ondokei|atsuryokukei|ryūryōkei|teikiteki|keizai|seinō|kōtei|seijō|sokutei|kansei|settei|sekkei|keisan|seiso|keiri|daigakusei|kankei|reigai|antei|teikyō|renkei|tekisei|kakutei|mitei|yoteidōri|keikaku|kōsei|keikoku|kitei|sentei|seiton|kyōtei|yotei|seikyūsho|kenmei|teishutsu|shūsei|chōsei|teisei|meishi|kyūkei|keihi|tokei|shinsei|kettei|teishi|keihō|setteichi|zantei|saigensei|setsumeisho|sokuteichi|teikaku|hantei|kōsei|keikaku|eikyō|nittei|setsumei|gosetsumei|seikaku|seiri|tokutei|hassei|kankeisha|fumei|sensei|shitsurei|gōkei|nanmei|seisan|seihin|seibi|seigen|seizō|seido|eiga|eigo|eigyō|eisei|keiken|keisan|keiyaku|meirei|reigi|teinei|seiketsu|seisō|teiki|seimitsu|teion|seikatsu|seikō|sekinin|seinen|keii|keiji|kōkeisha)$/;
    const longEPositions=new Set();offset=0;for(const w of words){if(longEWords.test(w))for(let i=0;i<w.length-1;i++)if(w.slice(i,i+2)==='ei')longEPositions.add(offset+i);offset+=w.length;}
    if(!r||!k.length||!/^[a-zāīūēō]+$/.test(r))return null;
    const long={a:'ā',i:'ī',u:'ū',e:'ē',o:'ō'},memo=new Map();
    function rec(i,j){
      if(i===k.length)return j===r.length?[]:null;
      const key=i+','+j;if(memo.has(key))return memo.get(key);
      const part=k[i],base=kanaRomaji[part],opts=[];
      if(part==='っ'){
        const next=kanaRomaji[k[i+1]]||'';
        if(next){opts.push([next.startsWith('ch')?'t':next[0],'〔短停〕',1]);if(next.startsWith('ch'))opts.push(['c','〔短停〕',1]);}
      }else if(base&&kanaMap[part]){
        const v=base.slice(-1),following=k[i+1];
        const tail=following==='ー'||following===v.replace('a','あ').replace('i','い').replace('u','う').replace('e','え').replace('o','お')||(v==='o'&&following==='う')||(v==='e'&&following==='い');
        if(long[v]&&tail){opts.push([base.slice(0,-1)+long[v],kanaMap[part]+'ː',2]);
          if(following==='ー'||(!boundaries.has(j+base.length)&&following===({a:'あ',i:'い',u:'う',e:'え',o:'お'})[v]))opts.push([base+v,kanaMap[part]+'ː',2]);
          if(v==='e'&&following==='い'&&longEPositions.has(j+base.length-1))opts.push([base+'i',kanaMap[part]+'ː',2]);}
        opts.push([base,kanaMap[part],1]);
        if(part==='は')opts.push(['wa',kanaMap['わ'],1]);
        if(part==='へ')opts.push(['e',kanaMap['え'],1]);
        if(part==='を')opts.push(['wo',kanaMap['を'],1]);
        if(part==='ん')opts.push(['m',kanaMap['ん'],1]);
      }
      for(const [text,zh,n] of opts){if(r.startsWith(text,j)){const rest=rec(i+n,j+text.length);if(rest){const result=[zh,...(rest.length&&boundaries.has(j+text.length)?['/']:[]),...rest];memo.set(key,result);return result;}}}
      memo.set(key,null);return null;
    }
    const result=rec(0,0);return result?result.join('・').replaceAll('・/・',' / '):null;
  }
  // The original explicit cues are retained as a second source where full alignment fails.
  const pronunciationEntries = new Map();
  const rememberPronunciation=e=>{
    if(!e?.jp||!(e.reading||e.kana))return;
    const key=japaneseTextKey(e.jp);if(!pronunciationEntries.has(key))pronunciationEntries.set(key,[]);
    pronunciationEntries.get(key).push(e);
  };
  for(const e of allItems){rememberPronunciation(e);rememberPronunciation(e.example);(e.shortSentences||[]).forEach(rememberPronunciation);if(e.dialogue){rememberPronunciation({jp:e.dialogue.hearJp,reading:e.dialogue.hearReading,romaji:e.dialogue.hearRomaji});rememberPronunciation({jp:e.dialogue.replyJp,reading:e.dialogue.replyReading,romaji:e.dialogue.replyRomaji});}for(const form of e.forms||[])rememberPronunciation(form);}
  for(const unit of vocabUnits)(unit.items||[]).forEach(rememberPronunciation);
  for(const card of DATA.quickPhraseCards||[])(card.items||[]).forEach(e=>{rememberPronunciation(e);rememberPronunciation({jp:e.replyJp,reading:e.replyReading,romaji:e.replyRomaji});});
  DICTIONARY.forEach(rememberPronunciation);
  for(const c of Object.values(CAREERS)){c.words.forEach(rememberPronunciation);c.phrases.forEach(rememberPronunciation);}
  for(const group of [APPLICATION.basic,APPLICATION.examples])for(const list of Object.values(group||{}))list.forEach(rememberPronunciation);
  function kanaToZhuyin(reading,romaji='') {
    const aligned=alignedZhuyin(reading,romaji);if(aligned)return aligned;
    const text = katakanaToHiragana(String(reading||'').normalize('NFKC'));
    const out = [];
    for (let i = 0; i < text.length;) {
      const two = text.slice(i, i + 2),one=text[i];
      if (kanaMap[two]) { out.push(kanaMap[two]); i += 2; continue; }
      if (one === 'っ') { out.push('〔短停〕'); i += 1; continue; }
      if (one === 'ー') { out.push('ː'); i += 1; continue; }
      if (/\s/.test(one) || one === '／' || one === '/') { out.push('/'); i += 1; continue; }
      if (kanaMap[one]) out.push(kanaMap[one]);
      else if (!/[、。,.!?！？「」『』（）()]/.test(one)) return '';
      i += 1;
    }
    return out.join('・').replaceAll('・/・', ' / ').replaceAll('・ː', 'ː');
  }
  function zhuyinFor(entry) {
    if (!entry) return '';
    const reading=entry.sound||entry.reading||entry.kana||'';
    // Prefer validated full alignment, then supplied original (not Chinese bopomofo).
    const direct=alignedZhuyin(reading,entry.romaji);
    const legacy=entry.zhuyin?.replaceAll('〔停一下〕','〔短停〕');
    const stops=(moraParts(reading).filter(k=>k==='っ')).length;
    // Preserve hand-entered segmentation and lexical long vowels unless the old
    // cue omits a known geminate, has a wrong vowel in the long-e notation, etc.
    if(legacy&&((legacy.match(/〔短停〕/g)||[]).length===stops)&&!(legacy.includes('ㄟ')&&/合計|何名|非常停止/.test(entry.jp||'')))return legacy;
    if(direct)return direct;
    if(legacy)return legacy;
    for(const e of pronunciationEntries.get(japaneseTextKey(entry.jp))||[]){
      if(japaneseTextKey(e.reading||e.kana)!==japaneseTextKey(entry.reading||entry.kana||entry.sound))continue;
      const aligned=alignedZhuyin(e.sound||e.reading||e.kana,e.romaji);
      if(aligned)return aligned;if(e.zhuyin)return e.zhuyin.replaceAll('〔停一下〕','〔短停〕');
    }
    // Token sounds explicitly distinguish particles. Raw sentence readings can be
    // orthographic, so with unresolved は/へ withhold the cue instead of guessing.
    if(entry.tokens?.length){const parts=entry.tokens.map(tokenZhuyin);return parts.every(Boolean)?parts.join(' / '):'';}
    if(/[はへ]/.test(reading)&&/[。！？!?]|[はへ]/.test(entry.jp||''))return '';
    return kanaToZhuyin(reading);
  }
  function tokenZhuyin(t){
    const sound=t.sound||'';
    if(t.romaji){const cue=alignedZhuyin(sound,t.romaji);if(cue)return cue;}
    for(const e of pronunciationEntries.get(japaneseTextKey(t.jp))||[]){
      if(japaneseTextKey(e.reading||e.kana)!==japaneseTextKey(sound))continue;
      const aligned=alignedZhuyin(sound,e.romaji);if(aligned)return aligned;
      if(e.zhuyin)return e.zhuyin.replaceAll('〔停一下〕','〔短停〕');
    }
    if(t.romaji){const cue=alignedZhuyin(sound,t.romaji);if(cue)return cue;}
    // Without evidence about a lexical vowel sequence, avoid misleading hints.
    if(/(?:[おこごそぞとどのほぼぽもよろょ][う]|[えけげせぜてでねへべぺめれ][い])/.test(katakanaToHiragana(sound)))return '';
    return kanaToZhuyin(sound);
  }
  function contextualZhuyin(jp,reading){return zhuyinFor({jp,reading});}
  function grammarZhuyin(g){return zhuyinFor(grammarExampleEntry(g));}

  const GRAMMAR_READING_OVERRIDES = {
    G004:'かくにんしました。', G007:'まださわらないでください。', G008:'ここにおいてもいいですか？',
    G012:'みずがもれています。', G018:'こうじょうでさぎょうします。', G019:'ほてるへいきます。',
    G020:'ほてるのちかくです。', G027:'すこしあついです。', G029:'おわったられんらくしてください。',
    G030:'あぶないのでとめます。', G032:'よびひんがあります。', G033:'たんとうしゃがいます。',
    G034:'きょうこうかんできます。', G038:'このこうぐをつかいます。',
    G040:'おんどをひくくします。／おんどがひくくなります。', G041:'ほてるへいきます。',
    G042:'ぼるとをかいにいきます。', G043:'こうぐをもってきます。', G045:'かくにんしてからはじめます。',
    G046:'さぎょうまえにかくにんします。', G048:'いま、さぎょうちゅうです。', G049:'もうすぐおわりそうです。',
    G051:'ときどきとまることがあります。', G052:'つかいかたをおしえてください。',
    G054:'このこうぐはつかいやすいです。', G055:'このぼるとははずしにくいです。',
    G059:'いっこしかありません。', G061:'ぼるとがよんほんひつようです。', G063:'なんぼんひつようですか？',
    G064:'ひとつずつかくにんします。', G065:'なんじまでにひつようですか？',
    G067:'あわないばあい、こうかんできます。', G068:'あぶないのでとめます。',
    G069:'すこしかくにんしたいんですが…。', G070:'とびらがひらきます。／とびらをあけます。'
  };

  function grammarExampleReading(grammar) {
    if (!grammar) return '';
    const e=READING32.grammar[grammar.id];return (e?.jp===grammar.exampleJp?e.reading:'') || readingByJapaneseText.get(japaneseTextKey(grammar.exampleJp)) || GRAMMAR_READING_OVERRIDES[grammar.id] || '';
  }

  function refreshVoices() {
    if (!('speechSynthesis' in window)) return;
    availableVoices = window.speechSynthesis.getVoices();
  }

  function chooseJapaneseVoice() {
    const ja = availableVoices.filter(v => /^ja(?:[-_]|$)/i.test(v.lang));
    return ja.find(v => /Kyoko|Otoya|Japanese|日本/i.test(v.name)) || ja[0] || null;
  }

  function speakText(text, slow = false, requireJapanese = true) {
    if (!('speechSynthesis' in window)) {
      toast('此裝置不支援語音朗讀。');
      return;
    }
    if (!text) return;
    refreshVoices();
    const voice = chooseJapaneseVoice();
    if (requireJapanese && !voice) { toast('找不到日語語音。請在裝置設定中新增日語語音後再試。'); return; }
    window.RadioUI?.pauseForSpeech?.();
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = slow ? 0.63 : Number(state.settings.audioRate || 0.9);
    utterance.pitch = 1;
    if (voice) utterance.voice = voice;
    if (requireJapanese) utterance.onerror = () => toast('日語語音播放失敗，請確認裝置的日語語音設定。');
    window.speechSynthesis.speak(utterance);
  }

  function toast(message) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    toastRoot.append(el);
    setTimeout(() => el.remove(), 2200);
  }

  function searchText(...values) {
    return values.flat(Infinity).map(value => {
      if (value && typeof value === 'object') return Object.values(value).join(' ');
      return value == null ? '' : String(value);
    }).join(' ').toLocaleLowerCase('zh-Hant');
  }

  function openGlobalSearch(rawQuery) {
    const query = String(rawQuery || '').trim();
    if (!query) {
      globalSearchInput?.focus();
      toast('請輸入日語、假名、中文或關鍵字。');
      return;
    }
    const needle = query.toLocaleLowerCase('zh-Hant');
    const includes = (...values) => searchText(...values).includes(needle);
    const lessonResults = DATA.lessons.filter(lesson => includes(
      lesson.titleZh, lesson.level, lesson.goalZh, lesson.items?.map(item => [item.jp, item.reading, item.zh, item.example?.jp, item.example?.zh])
    )).slice(0, 6).map(lesson => ({
      type:'情境會話', title:lesson.titleZh, subtitle:`${lesson.level}｜20 項單字與短句`,
      button:`data-action="open-lesson" data-lesson="${escapeHTML(lesson.id)}"`
    }));
    const dictionaryResults = DICTIONARY.filter(entry => includes(
      entry.jp, entry.kana, entry.reading, entry.romaji, entry.zh_tw, entry.zh, entry.category,
      entry.examples?.map(example => [example.ja, example.jp, example.zh_tw, example.zh])
    )).slice(0, 8).map(entry => ({
      type:'日語辭典', title:entry.jp, subtitle:[entry.reading || entry.kana, entry.zh_tw || entry.zh].filter(Boolean).join('｜'),
      button:`data-action="global-search-dictionary" data-query="${escapeHTML(entry.jp)}"`
    }));
    const results = [...lessonResults, ...dictionaryResults];
    modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal">
      <section class="modal wide-modal global-search-modal" role="dialog" aria-modal="true" aria-labelledby="globalSearchTitle" data-modal-panel>
        <header class="modal-header"><div><span class="modal-kicker">SEARCH</span><h2 id="globalSearchTitle" tabindex="-1">「${escapeHTML(query)}」搜尋結果</h2></div><button class="modal-close" type="button" data-action="close-modal" aria-label="關閉">×</button></header>
        <div class="modal-body">
          <form class="global-search global-search-modal-form" data-global-search-modal-form><input type="search" value="${escapeHTML(query)}" aria-label="搜尋關鍵字"><button type="submit">重新搜尋</button></form>
          ${results.length ? `<div class="global-search-summary">${results.length} 件顯示</div><div class="global-search-results">${results.map(result => `<button type="button" class="global-search-result" ${result.button}><span>${escapeHTML(result.type)}</span><strong>${escapeHTML(result.title)}</strong><small>${escapeHTML(result.subtitle)}</small><b aria-hidden="true">→</b></button>`).join('')}</div>` : `<div class="empty-state"><span class="empty-state-label">NO RESULT</span><h3>找不到符合的資料</h3><p>請縮短關鍵字，或改用日語、假名、中文單字搜尋。</p></div>`}
        </div>
      </section>
    </div>`;
    document.body.style.overflow = 'hidden';
    $('#app')?.setAttribute('inert', '');
    $('#globalSearchTitle', modalRoot)?.focus?.({ preventScroll:true });
  }

  async function forceAppUpdate() {
    if (window.JPUpdate) return window.JPUpdate.manual();
    toast('請重新開啟網頁以檢查更新。');
  }

  function setRoute(route, { replace = false, scroll = true } = {}) {
    viewState.route = route;
    const hash = routeToHash(route);
    try {
      if (replace) history.replaceState(route, '', hash);
      else history.pushState(route, '', hash);
    } catch (error) {
      location.hash = hash;
    }
    render();
    if (scroll) window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function routeToHash(route) {
    if (route.name === 'study') return `#study/${route.lessonId}/${route.index || 0}`;
    if (route.name === 'quiz') return `#quiz/${route.lessonId}`;
    return `#${route.name}`;
  }
  function routeFromHash() {
    const [name, lessonId, index] = (location.hash.replace(/^#/, '') || 'home').split('/');
    if (name === 'study' && lessonMap.has(lessonId)) return {name, lessonId, index:Math.max(0, Math.floor(Number(index || 0) || 0))};
    if (name === 'quiz' && lessonMap.has(lessonId)) return {name, lessonId};
    if (['home','wordbook','dictionary','reading','writing','review','progress','particles','career'].includes(name)) return {name};
    return {name:'home'};
  }
  function updateNav() {
    const routeName = viewState.route.name;
    document.body.dataset.route = routeName;
    document.body.dataset.section = 'japanese';
    const activeName = ['study','quiz','progress'].includes(routeName) ? 'home' : routeName;
    $$('.nav-button').forEach(button => button.classList.toggle('active', button.dataset.route === activeName));
    updateReviewBadge();
  }

  function updateReviewBadge() {
    if (!reviewNavCount) return;
    const count = reviewCount();
    reviewNavCount.hidden = count === 0;
    reviewNavCount.textContent = count > 99 ? '99+' : String(count);
  }

  function render() {
    updateNav();
    switch (viewState.route.name) {
      case 'wordbook': renderWordbook(); break;
      case 'dictionary': renderDictionary(); break;
      case 'study': renderStudy(viewState.route.lessonId, viewState.route.index); break;
      case 'quiz': renderQuiz(viewState.route.lessonId); break;
      case 'reading': renderReading(); break;
      case 'writing': renderWriting(); break;
      case 'review': renderReview(); break;
      case 'progress': renderProgress(); break;
      case 'particles': renderParticles(); break;
      case 'career': renderCareer(); break;
      default: renderHome();
    }
    main.focus({ preventScroll: true });
  }

  const particleData=window.JP_PARTICLES_V08;
  particleData.parts.forEach(p=>p.examples.forEach(rememberPronunciation));
  particleData.pairs.forEach(p=>p.examples.forEach(rememberPronunciation));
  const PARTICLE_QUIZ_READINGS={"家（　）います。":[["いえ","います"],["ie","imasu"]],"家（　）食べます。":[["いえ","たべます"],["ie","tabemasu"]],"七時（　）起きます。":[["しちじ","おきます"],["shichiji","okimasu"]],"水（　）飲みます。":[["みず","のみます"],["mizu","nomimasu"]],"バス（　）行きます。":[["ばす","いきます"],["basu","ikimasu"]],"友達（　）行きます。":[["ともだち","いきます"],["tomodachi","ikimasu"]],"私（　）本です。":[["わたし","ほんです"],["watashi","hon desu"]],"私（　）行きます。":[["わたし","いきます"],["watashi","ikimasu"]],"九時（　）始めます。":[["くじ","はじめます"],["kuji","hajimemasu"]],"五時（　）働きます。":[["ごじ","はたらきます"],["goji","hatarakimasu"]],"昨日（　）寒いです。":[["きのう","さむいです"],["kinō","samui desu"]],"一つ（　）ありません。":[["ひとつ","ありません"],["hitotsu","arimasen"]],"一つ（　）ください。":[["ひとつ","ください"],["hitotsu","kudasai"]],"北（　）進みます。":[["きた","すすみます"],["kita","susumimasu"]],"雨（　）降ります。":[["あめ","ふります"],["ame","furimasu"]],"これ（　）本です。":[["これ","ほんです"],["kore","hon desu"]],"肉（　）魚を買います。":[["にく","さかなをかいます"],["niku","sakana o kaimasu"]],"パン（　）牛乳です。":[["ぱん","ぎゅうにゅうです"],["pan","gyūnyū desu"]],"母（　）電話します。":[["はは","でんわします"],["haha","denwa shimasu"]],"箸（　）食べます。":[["はし","たべます"],["hashi","tabemasu"]],"学校（　）います。":[["がっこう","います"],["gakkō","imasu"]],"学校（　）勉強します。":[["がっこう","べんきょうします"],["gakkō","benkyō shimasu"]],"駅（　）着きます。":[["えき","つきます"],["eki","tsukimasu"]],"家（　）出ます。":[["いえ","でます"],["ie","demasu"]],"窓（　）開けます。":[["まど","あけます"],["mado","akemasu"]],"本（　）読みます。":[["ほん","よみます"],["hon","yomimasu"]],"風邪（　）休みます。":[["かぜ","やすみます"],["kaze","yasumimasu"]],"電車（　）行きます。":[["でんしゃ","いきます"],["densha","ikimasu"]],"友達（　）電話します。":[["ともだち","でんわします"],["tomodachi","denwa shimasu"]],"兄（　）住みます。":[["あに","すみます"],["ani","sumimasu"]],"「はい」（　）言います。":[["はい","いいます"],["hai","iimasu"]],"会社（　）人です。":[["かいしゃ","ひとです"],["kaisha","hito desu"]],"木（　）机です。":[["き","つくえです"],["ki","tsukue desu"]],"これ（　）買います。":[["これ","かいます"],["kore","kaimasu"]],"家族（　）来ます。":[["かぞく","きます"],["kazoku","kimasu"]],"台北（　）来ました。":[["たいぺい","きました"],["taipei","kimashita"]],"母（　）もらいました。":[["はは","もらいました"],["haha","moraimashita"]],"駅（　）歩きます。":[["えき","あるきます"],["eki","arukimasu"]],"明日（　）待ちます。":[["あした","まちます"],["ashita","machimasu"]],"前（　）上手です。":[["まえ","じょうずです"],["mae","jōzu desu"]],"兄（　）背が高いです。":[["あに","せがたかいです"],["ani","se ga takai desu"]],"机（　）椅子があります。":[["つくえ","いすがあります"],["tsukue","isu ga arimasu"]],"猫（　）犬がいます。":[["ねこ","いぬがいます"],["neko","inu ga imasu"]],"今日（　）休みます。":[["きょう","やすみます"],["kyō","yasumimasu"]],"水（　）ありません。":[["みず","ありません"],["mizu","arimasen"]],"少し（　）食べません。":[["すこし","たべません"],["sukoshi","tabemasen"]],"犬（　）います。":[["いぬ","います"],["inu","imasu"]],"猫（　）好きです。":[["ねこ","すきです"],["neko","suki desu"]],"私（　）台湾人です。":[["わたし","たいわんじんです"],["watashi","taiwanjin desu"]],"出口（　）向かいます。":[["でぐち","むかいます"],["deguchi","mukaimasu"]]};
  function particlePrompt(q,answered=false){const entry=PARTICLE_QUIZ_READINGS[q.prompt];if(!entry)return escapeHTML(answered?q.jp:q.prompt);const [left,right]=q.prompt.split("（　）");const [r,ro]=entry;return learnerText({jp:left,reading:r[0],romaji:ro[0]},true)+" "+(answered?particleLabel(q.answer):"（　）")+" "+learnerText({jp:right,reading:r[1],romaji:ro[1]},true);}
  let particleTab='learn', particleSelected='に', particleQuiz=null;
  let particleQuizMode='10';
  const particleFind=p=>particleData.parts.find(x=>x.p===p);
  function particleExample(e,p){
    const jp=learnerText(e);
    return `<article class="particle-example"><div class="particle-note">${escapeHTML(e.note)}</div><strong lang="ja">${jp}</strong>${state.settings.showReading?`<small lang="ja">${escapeHTML(e.reading)}</small>`:''}${state.settings.showZhuyin&&zhuyinFor(e)?`<small>注音近似：${escapeHTML(zhuyinFor(e))}</small>`:''}${state.settings.showChinese?`<p>${escapeHTML(e.zh)}</p>`:''}${applicationAudio(e.jp.replace("台北","タイペイ"))}</article>`;
  }
  function particleShuffle(list){const out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
  function startParticleQuiz(list=null){const pool=list||particleData.quiz;const seen=new Set(state.extraMastery?.particles||[]);const selected=particleShuffle(pool).sort((a,b)=>Number(seen.has(a.prompt+"|"+a.answer))-Number(seen.has(b.prompt+"|"+b.answer))).slice(0,list||particleQuizMode==='all'?pool.length:10);particleQuiz={list:selected.map(q=>({...q,options:particleShuffle(q.options)})),i:0,selected:null,correct:0,wrong:[]};particleTab='quiz';renderParticles();}
  function renderParticleQuiz(){
    if(!particleQuiz)return `<div class="particle-panel"><h2>助詞填空</h2><p>依中文提示選擇最適合的助詞。每題作答後會顯示理由，也可以聽完整句子的發音。</p><button class="button primary" data-action="particle-start">開始 10 題練習</button> <button class="button secondary" data-action="particle-start-all">全部 ${particleData.quiz.length} 題</button></div>`;
    const s=particleQuiz;
    if(s.i>=s.list.length)return `<div class="particle-panel"><h2>練習結果</h2><div class="particle-score">${s.correct} / ${s.list.length}</div>${cheerResult(s,s.correct,s.list.length)}<p>${s.wrong.length?'再練習答錯的題目，加深印象。':'全部答對！'}</p>${s.wrong.length?`<button class="button primary" data-action="particle-retry">重練錯題 ${s.wrong.length} 題</button>`:''} <button class="button secondary" data-action="particle-start">再練習 10 題</button> <button class="button secondary" data-action="particle-start-all">全部 ${particleData.quiz.length} 題</button> <button class="button secondary" data-action="open-toolbox">查看工具箱</button><p class="career-note">答對的新題目已計入助詞學習進度。</p></div>`;
    const q=s.list[s.i],answered=s.selected!==null;
    return `<div class="particle-panel"><div class="particle-note">第 ${s.i+1} / ${s.list.length} 題 · 答對 ${s.correct} 題</div><h2 class="particle-question" lang="ja">${particlePrompt(q)}</h2><p>${escapeHTML(q.zh)}</p><div class="particle-options">${q.options.map(o=>`<button class="particle-choice ${answered&&o===q.answer?'is-correct':answered&&o===s.selected?'is-wrong':''}" data-action="particle-answer" data-particle="${escapeHTML(o)}" ${answered?'disabled':''}>${particleLabel(o)}</button>`).join('')}</div>${answered?`<div class="particle-feedback" role="status"><strong>${s.selected===q.answer?'答對了！':'正確答案：'+escapeHTML(q.answer)}</strong><p>${escapeHTML(q.note)}</p><b lang="ja">${particlePrompt(q,true)}</b>${applicationAudio(q.jp)}<button class="button primary" data-action="particle-next">${s.i+1===s.list.length?'查看結果':'下一題 →'}</button></div>`:''}</div>`;
  }
  function renderParticles(){
    const item=particleFind(particleSelected)||particleData.parts[0];
    const tabs=[['learn','認識助詞'],['compare','比較用法'],['quiz','填空練習']];
    let content='';
    if(particleTab==='learn')content=`<div class="particle-pills">${particleData.parts.map(p=>`<button type="button" data-action="particle-select" data-particle="${escapeHTML(p.p)}" aria-pressed="${p.p===item.p}" class="${p.p===item.p?'selected':''}">${particleLabel(p.p)}</button>`).join('')}</div><section class="particle-panel"><div class="particle-heading"><span lang="ja">${particleLabel(item.p)}</span><div><h2>${escapeHTML(item.title)}</h2><p>${escapeHTML(item.desc)}</p></div></div><div class="particle-note">5 個基本例句 · 先聽，再跟著說</div><div class="particle-examples">${item.examples.map(e=>particleExample(e,item.p)).join('')}</div></section>`;
    if(particleTab==='compare')content=`<div class="particle-comparisons">${particleData.pairs.map((c,i)=>`<details class="particle-panel" ${i===0?'open':''}><summary>${escapeHTML(c.title)}</summary><p>${escapeHTML(c.desc)}</p><div class="particle-pair">${c.examples.map(e=>`<div><div class="particle-pair-label" lang="ja">${particleLabel(e.p)}</div>${particleExample(e,e.p)}</div>`).join('')}</div></details>`).join('')}</div>`;
    if(particleTab==='quiz')content=renderParticleQuiz();
    main.innerHTML=`<div class="page particle-page"><button class="button secondary small" data-route="home">← 回首頁</button><header class="particle-hero"><div class="particle-kicker">CTFE · PARTICLES</div><h1>日語助詞專區</h1><p>從「に、で、と、の」開始，學會把單字連成自然的日語。</p><div class="particle-metrics">${particleData.parts.length} 個助詞 · ${particleData.parts.reduce((n,p)=>n+p.examples.length,0)} 個短句 · ${particleData.pairs.length} 組比較 · ${particleData.quiz.length} 題練習</div></header><div class="particle-tabs" aria-label="學習方式">${tabs.map(([id,label])=>`<button data-action="particle-tab" data-tab="${id}" aria-pressed="${particleTab===id}" class="${particleTab===id?'selected':''}">${label}</button>`).join('')}</div>${content}<p class="particle-foot">日語發音使用裝置的日語語音。助詞「は、へ、を」作為助詞時分別讀作「わ、え、お」。</p></div>`;
  }

  function lessonStatus(stat) {
    if (stat.passed && stat.best >= 100) return { icon:'★', label:'完全掌握', cls:'mastered' };
    if (stat.passed) return { icon:'✓', label:'已通過', cls:'passed' };
    if ((stat.studied || []).length) return { icon:'◐', label:'學習中', cls:'studying' };
    return { icon:'○', label:'尚未開始', cls:'not-started' };
  }

  function readKanaModuleProgress() {
    try {
      const stored = JSON.parse(localStorage.getItem(KANA_STORAGE_KEY) || 'null');
      return stored?.progress && typeof stored.progress === 'object' ? stored.progress : null;
    } catch (error) {
      console.warn('Kana progress load failed:', error);
      return null;
    }
  }

  function kanaProgressSummary(progress = readKanaModuleProgress()) {
    const doneKeys = new Set((state.kanaDone || []).filter(Boolean));
    let rowsDone = 0;
    const scriptRowsDone = { hiragana: 0, katakana: 0 };
    const scripts = Array.isArray(KANA_DATA?.scripts) ? KANA_DATA.scripts : [];
    scripts.forEach(script => {
      script.rows.forEach(row => {
        const record = progress?.[script.id]?.rows?.[row.id] || {};
        const rowComplete = Number(record.continuousSessions || 0) > 0;
        if (rowComplete) {
          rowsDone += 1;
          scriptRowsDone[script.id] = (scriptRowsDone[script.id] || 0) + 1;
        }
        const freeDone = new Set(Array.isArray(record.free) ? record.free : []);
        row.items.forEach(item => {
          if (rowComplete || freeDone.has(item.id)) doneKeys.add(`${script.id}:${item.char}`);
        });
      });
    });
    const charTotal = Number(KANA_DATA?.scope?.total_character_count || 92);
    const rowsTotal = scripts.reduce((sum, script) => sum + script.rows.length, 0) || 20;
    return {
      charDone: Math.min(charTotal, doneKeys.size),
      charTotal,
      rowsDone,
      rowsTotal,
      scriptRowsDone,
      percent: Math.min(100, Math.round((rowsDone / Math.max(1, rowsTotal)) * 100))
    };
  }

  function nextKanaProgressSummary() {
    try {
      const summary = window.JITSUYOUKanaNextTW?.getProgress?.();
      if (summary) return { done:Number(summary.completed_count || 0), total:Number(summary.total_count || 5) };
      const stored = JSON.parse(localStorage.getItem(NEXT_KANA_STORAGE_KEY) || 'null');
      const groups = stored?.groups && typeof stored.groups === 'object' ? Object.values(stored.groups) : [];
      return { done:groups.filter(group => group?.completed).length, total:5 };
    } catch (error) {
      console.warn('Next kana progress load failed:', error);
      return { done:0, total:5 };
    }
  }

  function progressSummary() {
    const stats = DATA.lessons.map(l => ({lesson:l, stat:getLessonStat(l.id)}));
    const passed = stats.filter(x=>x.stat.passed).length;
    const mastered = stats.filter(x=>x.stat.passed && x.stat.best>=100).length;
    const sentenceStars = stats.reduce((n,x)=>n+x.stat.stars,0);
    const vocabSummary=vocabStarSummary();
    const vocabStars=vocabSummary.stars;
    const stars=sentenceStars+vocabStars;
    const coursePercent = Math.round((passed / Math.max(1,DATA.lessons.length))*100);
    const quickTotal=(DATA.quickPhraseCards||[]).length;
    const quickDone=(state.quickPhraseDone||[]).filter(id=>(DATA.quickPhraseCards||[]).some(c=>c.id===id)).length;
    const quickPercent=Math.round((quickDone/Math.max(1,quickTotal))*100);
    const grammarTotal=(DATA.grammarRules||[]).length;
    const grammarSeen=(state.grammarSeen||[]).filter(id=>(DATA.grammarRules||[]).some(g=>g.id===id)).length;
    const grammarPassed=(DATA.grammarRules||[]).filter(g=>getGrammarStat(g.id).passed).length;
    const grammarPercent=Math.round((grammarPassed/Math.max(1,grammarTotal))*100);
    const kana=kanaProgressSummary();
    const kanaNext=nextKanaProgressSummary();
    const kanaLearningDone=kana.rowsDone+kanaNext.done;
    const kanaLearningTotal=kana.rowsTotal+kanaNext.total;
    const kanaLearningPercent=Math.round(kanaLearningDone/Math.max(1,kanaLearningTotal)*100);
    return {stats,passed,mastered,stars,sentenceStars,vocabStars,vocabSummary,coursePercent,quickTotal,quickDone,quickPercent,grammarTotal,grammarSeen,grammarPassed,grammarPercent,kanaTotal:kana.charTotal,kanaDone:kana.charDone,kanaRowsDone:kana.rowsDone,kanaRowsTotal:kana.rowsTotal,kanaScriptRowsDone:kana.scriptRowsDone,kanaPercent:kana.percent,kanaNextDone:kanaNext.done,kanaNextTotal:kanaNext.total,kanaLearningDone,kanaLearningTotal,kanaLearningPercent};
  }

  function achievementCounts(progress) {
    const saved=readKanaModuleProgress();
    const readCount=scriptId=>{const script=KANA_DATA?.scripts?.find(s=>s.id===scriptId);return (script?.rows||[]).reduce((n,row)=>{const ids=new Set(saved?.[scriptId]?.rows?.[row.id]?.quizCorrect||[]);return n+row.items.filter(i=>ids.has(i.id)).length;},0);};
    const careerCount=(job,pro=false)=>['words','phrases'].reduce((n,kind)=>{const mastered=new Set(masteryList(job,kind));return n+new Set((CAREERS[job]?.[kind]||[]).filter(e=>(!pro||e.level==='pro')&&mastered.has(e.jp)).map(e=>e.jp)).size;},0);
    const particleKeys=new Set(state.extraMastery?.particles||[]);
    return {hiraRead:readCount('hiragana'),kataRead:readCount('katakana'),writeRows:progress.kanaRowsDone||0,nextKana:progress.kanaNextDone||0,vocab:progress.vocabSummary?.passed||0,quick:progress.quickDone||0,grammar:progress.grammarPassed||0,particles:new Set(particleData.quiz.filter(q=>particleKeys.has(q.prompt+'|'+q.answer)).map(q=>q.prompt+'|'+q.answer)).size,office:careerCount('office'),officePro:careerCount('office',true),industrial:careerCount('industrial'),industrialPro:careerCount('industrial',true)};
  }
  function toolCollectionSummary(progress = progressSummary()) {
    const percent = {
      kana: Number(progress.kanaLearningDone || progress.kanaRowsDone || 0) / Math.max(1, Number(progress.kanaLearningTotal || progress.kanaRowsTotal || 20)) * 100,
      lessons: Number(progress.passed || 0) / Math.max(1, DATA.lessons.length) * 100,
      vocabulary: Number(progress.vocabSummary?.passed || 0) / Math.max(1, vocabUnits.length) * 100,
      phrases: Number(progress.quickDone || 0) / Math.max(1, Number(progress.quickTotal || 0)) * 100,
      grammar: Number(progress.grammarPassed || 0) / Math.max(1, Number(progress.grammarTotal || 0)) * 100,
      stars: Number(progress.stars || 0) / Math.max(1, (DATA.lessons.length + vocabUnits.length) * 3) * 100
    };
    Object.keys(percent).forEach(key => { percent[key] = Math.max(0, Math.min(100, percent[key])); });
    const weights = { kana:15, lessons:25, vocabulary:25, phrases:10, grammar:10, stars:15 };
    let breakdown = Object.fromEntries(Object.keys(weights).map(key => [key, {
      percent: Math.round(percent[key]),
      points: percent[key] / 100 * weights[key],
      max: weights[key]
    }]));
    let score = Math.max(0, Math.min(100, Math.round(Object.values(breakdown).reduce((sum, part) => sum + part.points, 0))));
    let balancedReady = ['kana','lessons','vocabulary','phrases','grammar'].every(key => percent[key] >= 80);
    let route='classic';
    let qualifiesFinal=score>=99&&balancedReady;
    // Independent alternative: either job, any level, unique correct answers only.
    for(const job of Object.keys(CAREERS)){
      const c=CAREERS[job], words=new Set(masteryList(job,'words')), phrases=new Set(masteryList(job,'phrases'));
      const w=new Set(c.words.filter(e=>words.has(e.jp)).map(e=>e.jp)).size, ph=new Set(c.phrases.filter(e=>phrases.has(e.jp)).map(e=>e.jp)).size;
      const masteredParticles=new Set(state.extraMastery?.particles||[]);
      const pc=particleData.quiz.filter(q=>masteredParticles.has(q.prompt+'|'+q.answer)).length;
      const alt={kana:percent.kana,lessons:Math.min(100,ph/15*100),vocabulary:Math.min(100,w/15*100),phrases:Math.min(100,progress.quickDone/Math.max(1,progress.quickTotal)*100),grammar:Math.min(100,pc/20*100),stars:Math.min(100,(w+ph)/30*100)};
      const altBreakdown=Object.fromEntries(Object.keys(weights).map(k=>[k,{percent:Math.round(alt[k]),points:alt[k]/100*weights[k],max:weights[k]}]));
      const altScore=Math.round(Object.values(altBreakdown).reduce((n,x)=>n+x.points,0));
      const altBalanced=['kana','lessons','vocabulary','phrases','grammar'].every(k=>alt[k]>=80);
      qualifiesFinal ||= altScore>=99&&altBalanced;
      if(altScore>score||(altScore===score&&altBalanced&&!balancedReady)){score=altScore;breakdown=altBreakdown;balancedReady=altBalanced;route=job;}
    }
    const old=normalizeToolState(state.toolCollection);
    const savedUnlocked=new Set(old.unlocked);
    const earned=new Set(old.earned);
    const achievements=achievementCounts(progress);
    TOOL_COLLECTION.forEach(tool=>{
      const qualifies=tool.achievement?achievements[tool.achievement]>=tool.target:tool.balanced?qualifiesFinal:score>=tool.threshold;
      if(qualifies)earned.add(tool.id);
    });
    const highestScore=Math.max(old.highestScore,score);
    const banked=Math.max(0,Math.min(TOOL_COLLECTION.length-savedUnlocked.size,earned.size-savedUnlocked.size));
    const readyRemaining=TOOL_COLLECTION.filter(t=>isToolArtReady(t)&&!savedUnlocked.has(t.id)).length;
    const available=Math.min(banked,readyRemaining);
    const updated={...old,earned:[...earned],highestScore};
    if(JSON.stringify(updated)!==JSON.stringify(state.toolCollection)){state.toolCollection=updated;saveState();}
    const unlocked=TOOL_COLLECTION.filter(t=>savedUnlocked.has(t.id));
    const next=TOOL_COLLECTION.find(t=>!t.achievement&&!earned.has(t.id))||null;
    const pendingAchievement=TOOL_COLLECTION.find(t=>t.achievement&&!earned.has(t.id))||null;
    return {score,breakdown,route,balancedReady,unlocked,next,remaining:next?Math.max(0,next.threshold-score):0,achievements,pendingAchievement,total:TOOL_COLLECTION.length,available,banked,readyRemaining,earned:earned.size};
  }

  function drawToolGacha(){
    const collection=toolCollectionSummary();
    if(state.toolCollection.reveal||collection.available<1)return;
    const owned=new Set(state.toolCollection.unlocked);
    const pool=TOOL_COLLECTION.filter(t=>isToolArtReady(t)&&!owned.has(t.id));
    if(!pool.length)return;
    const chosen=pool[Math.floor(Math.random()*pool.length)];
    state.toolCollection={...state.toolCollection,unlocked:[...owned,chosen.id],reveal:chosen.id};
    // Commit before revealing the capsule, so closing/reloading cannot reroll.
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch(error){state.toolCollection={...state.toolCollection,unlocked:[...owned],reveal:null};toast('無法保存收藏，請確認瀏覽器儲存設定。');return;}
    openToolboxModal(null,{freshDraw:true});
  }
  function revealToolGacha(){
    const tool=TOOL_COLLECTION.find(t=>t.id===state.toolCollection.reveal);
    if(!tool)return;
    state.toolCollection.reveal=null;
    // Persist opening before showing the prize, or leave the same capsule pending.
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch(error){state.toolCollection.reveal=tool.id;toast('無法保存開啟結果，請確認瀏覽器儲存設定。');return;}
    updateReviewBadge();
    openToolboxModal(tool);
  }
  function gachaHTML(collection,revealed,freshDraw=false){
    const pending=!!state.toolCollection.reveal;
    const done=collection.unlocked.length===collection.total;
    return `<section class="gacha-panel" aria-label="日本工具扭蛋">
      <div class="gacha-machine" aria-hidden="true"><svg viewBox="0 0 180 210"><rect x="28" y="5" width="124" height="14" rx="7" fill="#b62e35"/><rect x="34" y="19" width="112" height="104" rx="14" fill="#d9eef4" stroke="#9db6c3" stroke-width="2"/><g stroke="#fff" stroke-width="2">${[[53,101,'#e9ad43'],[84,101,'#7eb7ae'],[115,101,'#e4938c'],[70,74,'#7fa8df'],[101,74,'#e9ad43'],[88,45,'#e4938c']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="16" fill="${c}"/><path d="M${x-15} ${y}h30"/>`).join('')}</g><rect x="28" y="120" width="124" height="84" rx="10" fill="#b62e35"/><rect x="41" y="133" width="98" height="50" rx="8" fill="#fff4df"/><circle cx="90" cy="154" r="17" fill="#d4d9db" stroke="#56616b" stroke-width="2"/><path d="M77 154h26" stroke="#52616c" stroke-width="8" stroke-linecap="round" transform="rotate(-27 90 154)"/><rect x="74" y="184" width="32" height="12" rx="4" fill="#363e47"/></svg></div>
      <div class="gacha-copy"><span class="gacha-kicker">JAPAN TOOL GACHA</span><h3>日本工具扭蛋</h3><p>每達成一個學習目標，就得到一次扭蛋機會。只會抽到尚未收藏的工具角色！</p><strong class="gacha-credit">可抽 ${collection.available} 次</strong>${collection.banked>collection.available?`<p>另有 ${collection.banked-collection.available} 次機會已保留，待新角色登場即可使用。</p>`:''}<div class="gacha-collection-count">已收藏 ${collection.unlocked.length} / ${collection.total}</div>
      ${pending?`<div class="gacha-capsule${freshDraw?' is-fresh':''}" aria-hidden="true"><span></span></div><button class="button primary" data-action="gacha-reveal">打開扭蛋！</button>`:revealed?`<div class="gacha-prize" role="group" tabindex="-1" aria-labelledby="gachaPrizeTitle"><div class="gacha-prize-stage" aria-hidden="true"><div class="gacha-prize-figure">${toolIcon(revealed.type)}</div></div><div><strong>恭喜！獲得新工具</strong><h4 id="gachaPrizeTitle">${escapeHTML(revealed.nameZh)}</h4><span lang="ja">${escapeHTML(revealed.nameJa)}</span><p>${escapeHTML(revealed.note)}</p></div></div>`:''}
      ${!pending?`<button class="button primary" data-action="gacha-draw" ${collection.available?'':'disabled'}>${done?'已集滿全部工具':collection.available?'轉動扭蛋機':collection.banked?'新角色準備中・機會已保留':'完成學習後再來抽'}</button>`:''}
      ${done&&!pending?'<div class="gacha-complete" role="status">🏆 日本工具收藏・全制霸紀念章</div>':''}</div></section>`;
  }

  function toolIcon(type, compact = false) {
    if(!TOOL_CHARACTER_TYPES.has(type)) return `<span class="tool-art-pending" aria-label="新角色準備中">?</span>`;
    return `<img class="tool-character ${compact?'compact':''}" src="assets/tool-characters/${type}.webp?v=1.0.63" alt="" aria-hidden="true" decoding="async">`;
  }

  function progressBar(percent) {
    const p=Math.max(0,Math.min(100,Number(percent)||0));
    return `<div class="progress-track"><div class="progress-bar" style="width:${p}%"></div></div>`;
  }

  function renderProgress() {
    const s=progressSummary();
    const bookSpecs=(DATA.vocabularyLibrarySpec?.books||[]);
    main.innerHTML=`
      <div class="page progress-page">
        <section class="feature-hero progress-hero">
          <div class="progress-hero-row"><div><div class="eyebrow">PROGRESS</div><h1>學習進度</h1><p>用 ○・◐・✓・★ 一眼確認學到哪裡。每課分為4個SET；每SET學5組、5題答對4題即合格。</p></div><div class="big-progress-ring" style="--p:${s.coursePercent}"><strong>${s.coursePercent}%</strong><span>主要課程</span></div></div>
        </section>
        <section class="progress-summary-grid">
          <div class="progress-summary-card"><span>★</span><strong>${s.stars}</strong><small>星星總數</small></div>
          <div class="progress-summary-card"><span>文</span><strong>★ ${s.sentenceStars}</strong><small>文章・情境課程</small></div>
          <div class="progress-summary-card"><span>字</span><strong>★ ${s.vocabStars}</strong><small>3種單字集</small></div>
          <div class="progress-summary-card"><span>↻</span><strong>${reviewCount()}</strong><small>待複習</small></div>
        </section>

        <section class="progress-section">
          <div class="section-heading compact"><div><h2>單字集</h2><p>三種單字集分開計算。完成20字測驗後才算一個單元完成。</p></div></div>
          <div class="progress-module-grid">${bookSpecs.map(book=>{const units=vocabUnits.filter(u=>u.bookId===book.book_id); const passedUnits=units.filter(u=>getVocabStat(u.unitId).passed).length; const starCount=units.reduce((n,u)=>n+getVocabStat(u.unitId).stars,0); const unitPercent=Math.round((passedUnits/Math.max(1,units.length))*100); return `<article class="progress-module-card"><div class="module-head"><div><strong>${escapeHTML(book.title_zh_tw)}</strong><small>${escapeHTML(book.subtitle_zh_tw||'')}</small></div><span class="status-pill ${passedUnits===units.length&&units.length?'passed':'studying'}">${passedUnits}/${units.length} 單元</span></div><div class="module-number">${unitPercent}% <small>★ ${starCount}</small></div>${progressBar(unitPercent)}<p>每個單元學完後即可進行測驗。</p><button class="button secondary small" type="button" data-action="open-vocab-library" data-book="${book.book_id}">打開單字集</button></article>`}).join('')}</div>
        </section>

        <section class="progress-section">
          <div class="section-heading compact"><div><h2>情境課程</h2><p>4個SET全部合格＝✓、平均100%＝★。</p></div></div>
          <div class="progress-lesson-list">${s.stats.map(({lesson,stat})=>{const st=lessonStatus(stat); const learned=(stat.studied||[]).filter(id=>itemMap.has(id)).length; return `<button type="button" class="progress-lesson-row" data-action="open-lesson" data-lesson="${lesson.id}"><span class="progress-status-icon ${st.cls}">${st.icon}</span><div class="progress-row-main"><strong>${escapeHTML(lesson.titleZh)}</strong><small>${learned}/${lesson.items.length} 已學・最高 ${stat.best}%・${st.label}</small>${progressBar(stat.passed?100:Math.round(learned/lesson.items.length*100))}</div>${renderStars(stat.stars)}<b>›</b></button>`}).join('')}</div>
        </section>

        <section class="progress-section">
          <div class="section-heading compact"><div><h2>其他學習</h2></div></div>
          <div class="progress-module-grid">
            <article class="progress-module-card"><div class="module-head"><strong>一句日語</strong><span class="status-pill ${s.quickPercent===100?'passed':'studying'}">${s.quickDone}/${s.quickTotal}</span></div><div class="module-number">${s.quickPercent}%</div>${progressBar(s.quickPercent)}<p>每張卡以20題完整複習，達80%以上才算完成。</p><button class="button secondary small" type="button" data-action="open-quick-japanese">打開一句日語</button></article>
            <article class="progress-module-card"><div class="module-head"><div><strong>平假名・片假名</strong><small>平 ${s.kanaScriptRowsDone.hiragana || 0}/10・片 ${s.kanaScriptRowsDone.katakana || 0}/10</small></div><span class="status-pill ${s.kanaPercent===100?'passed':'studying'}">${s.kanaRowsDone}/${s.kanaRowsTotal} 行</span></div><div class="module-number">${s.kanaPercent}%</div>${progressBar(s.kanaPercent)}<p>完成連續練習才算一行完成；已練習 ${s.kanaDone}/${s.kanaTotal} 字。</p><button class="button secondary small" type="button" data-route="writing">繼續練習</button></article>
            <article class="progress-module-card"><div class="module-head"><strong>假名下一步</strong><span class="status-pill ${s.kanaNextDone===s.kanaNextTotal?'passed':'studying'}">${s.kanaNextDone}/${s.kanaNextTotal} 組</span></div><div class="module-number">${Math.round(s.kanaNextDone/Math.max(1,s.kanaNextTotal)*100)}%</div>${progressBar(s.kanaNextDone/Math.max(1,s.kanaNextTotal)*100)}<p>濁音・半濁音・拗音・促音・長音，共69個學習項目。</p><button class="button secondary small" type="button" data-route="writing">繼續練習</button></article>
            <article class="progress-module-card"><div class="module-head"><strong>文法小提醒</strong><span class="status-pill ${s.grammarPercent===100?'passed':'studying'}">${s.grammarPassed}/${s.grammarTotal}</span></div><div class="module-number">${s.grammarPercent}%</div>${progressBar(s.grammarPercent)}<p>先完成3題練習，再以8題測驗達75%以上通過。</p><button class="button secondary small" type="button" data-action="open-grammar-guide">查看文法</button></article>
          </div>
        </section>

        <section class="status-legend"><span><b>○</b>尚未開始</span><span><b>◐</b>學習中</span><span><b>✓</b>已通過</span><span><b>★</b>完全掌握</span></section>
      </div>`;
  }

  const cheers=window.JP_CHEERS;
  let homeToolNotice=null;
  function cheerSlot(now=new Date()){const c=cheers.clock(now);return c.date+'-'+c.slot;}
  function homeCheer(){
    if(!cheers)return '';
    const now=new Date();
    if(homeToolNotice&&homeToolNotice.slot!==cheerSlot(now))homeToolNotice=null;
    const e=cheers.hidden?null:(homeToolNotice?.message||cheers.home(now));
    return cheerHTML(e,'home');
  }
  function refreshHomeCheer(){
    if(!cheers||document.hidden||viewState.route.name!=='home')return;
    const el=main.querySelector('.cheers-card');
    if(!el)return;
    const html=homeCheer();
    const tmp=document.createElement('template');tmp.innerHTML=html;
    const next=tmp.content.firstElementChild;
    if(next&&el.dataset.cheerId!==next.dataset.cheerId)el.replaceWith(next);
  }

  function cheerHTML(e,kind='result'){
    if(!cheers)return '';
    const isHome=kind==='home';
    if(cheers.hidden)return isHome?`<aside class="cheers-card is-hidden" data-cheer-id="hidden"><div class="cheers-label"><span>學習陪伴</span><button type="button" data-action="cheer-toggle" class="cheers-toggle">顯示</button></div></aside>`:'';
    if(!e)return '';
    const isWisdom=e.id.startsWith('wisdom-');
    const title=isWisdom?'給今天的一句話':e.id.startsWith('tools-')?'新的收藏':'給你的一句話';
    return `<aside class="cheers-card ${isHome?'':'compact'}" aria-label="學習陪伴" data-cheer-id="${escapeHTML(e.id)}"><div class="cheers-label"><span>${title}</span>${isHome?'<button type="button" class="cheers-toggle" data-action="cheer-toggle">隱藏</button>':''}</div><p class="cheers-message">${escapeHTML(e.zh)}</p><details><summary>日語・發音</summary><p class="cheers-ja" lang="ja">${escapeHTML(e.ja)}</p><div class="cheers-controls"><button type="button" data-action="speak-application" data-text="${escapeHTML(e.ja)}">🔊 日語</button><button type="button" data-action="speak-application" data-slow="1" data-text="${escapeHTML(e.ja)}">慢速</button></div></details>${isHome?'<div class="cheers-controls"><button type="button" data-action="cheer-next">換一句</button></div>':''}</aside>`;
  }
  function cheerResult(session,score,total){return cheers&&!cheers.hidden?cheerHTML(cheers.result(session,score,total)):'';}

  function renderHome() {
    const lessonStats = DATA.lessons.map(lesson => ({ lesson, stat: getLessonStat(lesson.id) }));
    const passed = lessonStats.filter(x => x.stat.passed).length;
    const sentenceStars = lessonStats.reduce((sum, x) => sum + x.stat.stars, 0);
    const vocabStars = vocabStarSummary().stars;
    const stars = sentenceStars + vocabStars;
    const studied = new Set(lessonStats.flatMap(x => x.stat.studied)).size;
    const activeLesson = lessonMap.get(state.activeLesson) || DATA.lessons[0];
    const activeStat = getLessonStat(activeLesson.id);
    const continueIndex = Math.min(activeStat.lastIndex || 0, activeLesson.items.length - 1);
    const homeProgress = progressSummary();
    const kana = { rowsDone:homeProgress.kanaRowsDone, rowsTotal:homeProgress.kanaRowsTotal, charDone:homeProgress.kanaDone, charTotal:homeProgress.kanaTotal };
    const toolbox = toolCollectionSummary(homeProgress);
    const lessonItemTotal = DATA.lessons.reduce((total, lesson) => total + lesson.items.length, 0);
    const vocabItemTotal = vocabUnits.reduce((total, unit) => total + (unit.items || []).length, 0);
    const workUnits = vocabUnits.filter(unit => unit.bookId === 'VOCAB_WORK');
    const workItemTotal = workUnits.reduce((total, unit) => total + (unit.items || []).length, 0);
    const quickPhraseTotal = (DATA.quickPhraseCards || []).reduce((total, card) => total + card.items.length, 0);

    main.innerHTML = `
      <div class="page home-page">
        <section class="hero japanese-editorial-hero"><img class="navi-hero-photo" src="assets/japan-fuji.jpg?v=1.0.63" alt="河口湖與富士山的秋景" fetchpriority="high"><div class="navi-hero-shade" aria-hidden="true"></div>
          <div class="japanese-hero-copy"><span class="navi-hero-label">台灣人的日語學習</span>
            
            <h1>生活與工作日語</h1>
            <p class="hero-copy">從點餐、購物到工作現場，練習常用的日語。</p>
            <div class="hero-actions">
              <button class="button primary" data-action="continue-study" data-lesson="${activeLesson.id}" data-index="${continueIndex}">▶ ${studied > 0 ? '繼續學習' : '開始學習'}</button>
              <button class="button secondary" data-action="open-vocab-library">常用單字</button>
            </div>
          </div>
          <div class="japanese-hero-status" aria-label="目前學習狀態"><b class="editorial-kana" aria-hidden="true">あ</b><span>學習進度</span><strong>${homeProgress.coursePercent}%</strong><small>${passed} / ${DATA.lessons.length} 課合格</small></div><a class="navi-photo-credit" href="https://commons.wikimedia.org/wiki/File:Lake_Kawaguchiko_and_Mount_Fuji_at_sunset_during_the_Momijigari_period.jpg" target="_blank" rel="noopener noreferrer">Photo: Moyan Brenn · CC BY 2.0</a>
        </section>

        ${homeCheer()}
        ${careerProfileHTML()}
        <section class="navi-quick-strip" aria-label="我的學習">
          <button type="button" data-route="progress"><span class="navi-quick-icon" aria-hidden="true">★</span><span><strong>學習進度</strong><small>${homeProgress.coursePercent}% · ${stars} 顆星</small></span><b aria-hidden="true">›</b></button>
          <button type="button" data-action="open-toolbox" aria-haspopup="dialog" aria-controls="toolboxModal"><span class="navi-quick-icon" aria-hidden="true">${toolIcon('toolbox',true)}</span><span><strong>我的日本工具箱</strong><small>${toolbox.unlocked.length} / ${toolbox.total} 件 · 可抽 ${toolbox.available} 次</small></span><b aria-hidden="true">›</b></button>
        </section>

        <section class="particle-home-entry" aria-label="日語助詞專區"><button type="button" class="special-card" data-route="particles"><div class="special-card-icon">助</div><div><strong>日語助詞專區</strong><span>に・と・の・で｜15 個助詞・比較・填空練習</span></div><b>›</b></button></section>

        <section class="learning-concept-grid" aria-label="日語學習內容">
          <button type="button" class="learning-concept-card" data-action="jump-to-lessons">
            <span>01 · CONVERSATION</span><strong>情境會話</strong><small>${DATA.lessons.length} 課・${lessonItemTotal.toLocaleString()} 項</small><b>生活、旅行、購物、工作 →</b>
          </button>
          <button type="button" class="learning-concept-card" data-action="open-vocab-library">
            <span>02 · VOCABULARY</span><strong>常用單字</strong><small>${vocabUnits.length} 單元・${vocabItemTotal.toLocaleString()} 字</small><b>漢字、生活與工作用語 →</b>
          </button>
          <button type="button" class="learning-concept-card" data-action="open-quick-japanese">
            <span>03 · QUICK PHRASE</span><strong>一句日語</strong><small>${DATA.quickPhraseCards.length} 情境・${quickPhraseTotal} 句</small><b>問路、點餐、工作應對 →</b>
          </button>
          <button type="button" class="learning-concept-card" data-route="career">
            <span>04 · WORK</span><strong>${profile?CAREERS[profile.job].title: "職業日語"}</strong><small>${profile?`${LEVEL_LABEL(profile.level)}・${CAREERS[profile.job].phrases.length} 句會話・${CAREERS[profile.job].words.length} 個單字`:'依職業與程度學習・測驗'}</small><b>${profile?CAREERS[profile.job].desc:"選擇職業"} →</b>
          </button>
        </section>

        <section class="learning-method" aria-labelledby="learningMethodTitle">
          <div class="learning-method-head"><div><span>本次練習</span><h2 id="learningMethodTitle">${escapeHTML(activeLesson.titleZh)}</h2></div><b>每組 5 個單字</b></div>

          <button class="button primary learning-method-start" type="button" data-action="continue-study" data-lesson="${activeLesson.id}" data-index="${continueIndex}">開始這一課 →</button>
        </section>

        <section class="kana-first-card" aria-labelledby="kanaFirstTitle">
          <div class="kana-first-mark" aria-hidden="true">あ</div>
          <div class="kana-first-copy">
            <span class="kana-first-step">第一步</span>
            <h2 id="kanaFirstTitle">先學平假名・片假名</h2>
            <p>聽發音、練筆順，認識平假名與片假名。</p>
            <div class="kana-first-meta"><span>基本假名 <strong>${kana.rowsDone}/${kana.rowsTotal} 行</strong></span><span>下一步 <strong>${homeProgress.kanaNextDone}/${homeProgress.kanaNextTotal} 組</strong></span><span>已練習 <strong>${kana.charDone}/${kana.charTotal} 字</strong></span></div>
          </div>
          <button class="button primary kana-first-action" type="button" data-route="writing">${kana.rowsDone || kana.charDone ? '繼續練習' : '開始練習'} →</button>
        </section>

        ${window.RadioUI?.homeCardMarkup?.() || `<section class="radio-home-card" data-radio-home aria-labelledby="radioHomeTitle"><div class="radio-home-heading"><div class="radio-home-symbol" aria-hidden="true"><span>ON</span><b>♫</b></div><div class="radio-home-title"><span>WORLD RADIO · 線上廣播</span><h2 id="radioHomeTitle">線上廣播 <small>Radio</small></h2><p>收聽日本與世界的直播電台。</p></div><button type="button" class="radio-home-play" data-radio-action="toggle"><span aria-hidden="true">▶</span><b>播放電台</b></button></div></section>`}

        <section class="stats-grid" aria-label="學習進度">
          <div class="stat-card"><div class="stat-label">已學項目</div><div class="stat-value">${studied}<small>/ ${allItems.length}</small></div></div>
          <div class="stat-card"><div class="stat-label">合格課程</div><div class="stat-value">${passed}<small>/ ${DATA.lessons.length}</small></div></div>
          <div class="stat-card"><div class="stat-label">星星總數</div><div class="stat-value">${stars}<small>文 ${sentenceStars}・字 ${vocabStars}</small></div></div>
          <div class="stat-card"><div class="stat-label">待復習</div><div class="stat-value">${reviewCount()}<small>項</small></div></div>
        </section>

        <section class="home-progress-card" aria-label="我的學習進度">
          <button type="button" class="home-progress-button" data-route="progress"><div><span>我的學習進度</span><strong>${homeProgress.coursePercent}%</strong><small>文章・情境 ★${homeProgress.sentenceStars} ／ 單字集 ★${homeProgress.vocabStars} ／ 總計 ★${homeProgress.stars}</small></div><div class="mini-progress-wrap">${progressBar(homeProgress.coursePercent)}<b>查看詳細 ›</b></div></button>
        </section>

        <section class="special-card-grid" aria-label="學習指南與一句日語">
          
          <button type="button" class="special-card" data-action="open-vocab-library">
            <div class="special-card-icon">字</div><div><strong>3 種單字集</strong><span>聽起來很像・簡單生活・實用工作，共${vocabUnits.reduce((n,unit)=>n+(unit.items||[]).length,0).toLocaleString()}個單字</span></div><b>›</b>
          </button>
          <button type="button" class="special-card" data-route="dictionary">
            <div class="special-card-icon">辞</div><div><strong>日語辭典・搜尋</strong><span>${DICTIONARY.length.toLocaleString()}件。日語・假名・中文・romaji・例句都能查，離線可用</span></div><b>›</b>
          </button>
          <button type="button" class="special-card" data-action="open-word-goal">
            <div class="special-card-icon">◎</div><div><strong>學會多少，就能開始說日語？</strong><span>依目標選擇適合自己的單字量</span></div><b>›</b>
          </button>
          <button type="button" class="special-card" data-action="open-quick-japanese">
            <div class="special-card-icon">短</div><div><strong>一句日語集</strong><span>${DATA.quickPhraseCards.length} 個情境・${DATA.quickPhraseCards.reduce((n,c)=>n+c.items.length,0)} 句，現場立刻能用</span></div><b>›</b>
          </button>
          <button type="button" class="special-card" data-action="open-grammar-guide">
            <div class="special-card-icon">文</div><div><strong>超簡單文法</strong><span>${DATA.grammarRules.length} 個重點，用繁體中文快速理解</span></div><b>›</b>
          </button>
        </section>

        <div id="lessonList" class="section-heading">
          <div><div class="eyebrow">SITUATION LESSONS</div><h2>情境會話</h2><p>選擇想練習的生活或工作情境。</p></div>
        </div>
        <section class="lesson-grid">
          ${DATA.lessons.map(lesson => renderLessonCard(lesson, getLessonStat(lesson.id))).join('')}
        </section>

        <div class="info-strip">
          <div class="info-strip-icon">🔊</div>
          <div><h3>聽發音，跟著說</h3><p>建議先用一般速度聽，再用慢速確認，最後跟著說一次。</p></div>
        </div>

        <section class="toolbox-home-card" aria-labelledby="toolboxHomeTitle">
          <div class="toolbox-home-copy">
            <span class="toolbox-eyebrow">學習收藏</span>
            <h2 id="toolboxHomeTitle">我的日本工具箱</h2>
            <p>達成學習目標，就能轉動日本工具扭蛋機。60 件工具不會重複抽中。</p>
            <div class="toolbox-score-row"><strong>工具點數 ${toolbox.score} / 100</strong><span>已收集 ${toolbox.unlocked.length} / ${toolbox.total}</span></div>
            ${progressBar(toolbox.score)}
            <small class="toolbox-next">${toolbox.available?`目前可抽 ${toolbox.available} 次！`:toolbox.unlocked.length===toolbox.total?'工具箱完成！':'繼續學習，獲得新的扭蛋機會。'}</small>
          </div>
          <button class="button primary toolbox-open-button" type="button" data-action="open-toolbox" aria-haspopup="dialog" aria-controls="toolboxModal">查看工具箱 →</button>
        </section>
      </div>`;
    window.CTFEHomePhotos?.mount(main.querySelector('.japanese-editorial-hero'));
  }

  function renderLessonCard(lesson, stat) {
    const learned = stat.studied.filter(id => itemMap.has(id)).length;
    const percent = Math.round(learned / lesson.items.length * 100);
    return `
      <button type="button" class="lesson-card" data-action="open-lesson" data-lesson="${lesson.id}">
        <div class="lesson-card-top">
          <div class="lesson-icon">${lesson.icon}</div>
          <div class="lesson-title"><h3>${escapeHTML(lesson.titleZh)}</h3></div>
          <span class="lesson-badge">${escapeHTML(lesson.level)}</span>
        </div>
        <p class="lesson-description">${escapeHTML(lesson.description)}</p>
        <div class="progress-track" aria-label="${percent}%"><div class="progress-bar" style="width:${percent}%"></div></div>
        <div class="lesson-meta"><span>${learned} / ${lesson.items.length} 已學｜${stat.sessionBest.filter(score => score >= 80).length} / 4 SET 合格</span>${renderStars(stat.stars)}</div>
      </button>`;
  }

  function openToolboxModal(revealed=null,{freshDraw=false}={}) {
    const collection = toolCollectionSummary();
    const unlockedIds = new Set(collection.unlocked.map(tool => tool.id).filter(id=>id!==state.toolCollection.reveal));
    const parts = collection.route!=='classic' ? [['kana','假名・音變化'],['lessons','職業會話答對（15句）'],['vocabulary','職業單字答對（15個）'],['phrases','一句日語（8張卡）'],['grammar','助詞答對（20題）'],['stars','職業答對合計（30題）']] : [
      ['kana','假名・音變化'],
      ['lessons','情境課程'],
      ['vocabulary','單字單元'],
      ['phrases','一句日語'],
      ['grammar','文法重點'],
      ['stars','星星熟練度']
    ];
    if(!$('#toolboxModal', modalRoot)) toolboxReturnFocus = document.activeElement;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal">
        <section id="toolboxModal" class="modal wide-modal toolbox-modal" role="dialog" aria-modal="true" aria-labelledby="toolboxModalTitle" aria-describedby="toolboxModalDescription" data-modal-panel>
          <header class="modal-header"><div><div class="toolbox-modal-kicker">日本工具收藏</div><h2 id="toolboxModalTitle" tabindex="-1">我的日本工具箱</h2></div><button class="modal-close" type="button" data-action="close-modal" aria-label="關閉工具箱">×</button></header>
          <div class="modal-body">
            ${gachaHTML(collection,revealed,freshDraw)}
            <section class="toolbox-modal-summary">
              <div><strong>工具點數 ${collection.score} / 100</strong><span>已收集 ${collection.unlocked.length} / ${collection.total} 件</span></div>
              ${progressBar(collection.score)}
              <p id="toolboxModalDescription">工具收藏共規劃 ${TOOL_COLLECTION.length} 件，目前有 ${TOOL_COLLECTION.filter(isToolArtReady).length} 個角色可收集。未使用的扭蛋機會會保留。角色圖為非官方教學插圖。工具點數及各課程達成目標各提供一次扭蛋機會，不重複計算。已收藏的工具不會消失，也不會再次抽中。若要集滿全部工具，需要完成兩種職業的相關目標。<br>目前計分：${collection.route==='classic'?'一般學習':escapeHTML(CAREERS[collection.route].title)+'・職業學習'}。職業路線目標：假名及音變化、15 個職業單字、15 句職業會話、8 張一句日語卡、20 題助詞；職業答對合計 30 項。</p>
              <div class="tool-score-breakdown">${parts.map(([key,label]) => { const part=collection.breakdown[key]; return `<div><span>${label}</span><strong>${Math.round(part.points)} / ${part.max} 點</strong><div class="tool-mini-track"><i style="width:${part.percent}%"></i></div></div>`; }).join('')}</div>
              <div class="toolbox-next-callout">${collection.available?'已有扭蛋機會，現在就可以抽！':collection.banked?'扭蛋機會已保留，等待新角色登場。':collection.next?`下一個點數目標：${collection.next.threshold} 點。`:collection.pendingAchievement?'繼續完成課程目標，獲得更多扭蛋機會。':'所有學習目標的扭蛋機會已取得。'}</div>
              <details class="gacha-goals"><summary>查看學習目標（${collection.earned} / ${collection.total}）</summary><ul>${TOOL_COLLECTION.filter(t=>t.achievement).map(t=>`<li>${escapeHTML(t.condition)}：${Math.min(t.target,collection.achievements[t.achievement])} / ${t.target} ${t.unit}</li>`).join('')}</ul></details>
            </section>

            <div class="tool-section-list">${TOOL_SECTIONS.map((section,sectionIndex) => {
              const sectionTools = TOOL_COLLECTION.filter(tool => tool.section === section.id);
              const sectionCount = sectionTools.filter(tool => unlockedIds.has(tool.id)).length;
              return `<section class="tool-drawer-section" aria-labelledby="toolSection${sectionIndex}">
                <header class="tool-drawer-heading"><div><span class="tool-drawer-number">工具層 ${sectionIndex + 1}</span><h3 id="toolSection${sectionIndex}">${escapeHTML(section.labelZh)} <small lang="ja">${escapeHTML(section.labelJa)}</small></h3></div><strong>已收集 ${sectionCount} / ${sectionTools.length}</strong></header>
                <ul class="tool-collection-grid">${sectionTools.map(tool => {
                  const index = TOOL_COLLECTION.indexOf(tool);
                  const unlocked = unlockedIds.has(tool.id);
                  
                  return `<li class="tool-collection-item ${unlocked ? 'unlocked' : 'locked'}" style="--tool-tone:${index}">
                    <div class="tool-icon">${unlocked&&isToolArtReady(tool)?`<button type="button" class="tool-character-open" data-action="show-tool-character" data-tool="${tool.id}" aria-label="放大${escapeHTML(tool.nameZh)}角色">${toolIcon(tool.type)}</button>`:toolIcon(tool.type)}<span class="tool-lock" aria-hidden="true">${unlocked ? '✓' : !isToolArtReady(tool)?'COMING':'LOCK'}</span></div>
                    <div class="tool-card-copy"><span class="tool-brand">${escapeHTML(tool.brand)}</span><h3>${escapeHTML(tool.nameZh)}</h3><div class="tool-japanese" lang="ja">${escapeHTML(tool.nameJa)}</div><p>${escapeHTML(tool.note)}</p></div>
                    <div class="tool-card-footer"><span class="tool-unlock-status">${unlocked ? (isToolArtReady(tool)?'已收集':'已收集・角色準備中') : !isToolArtReady(tool)?'新角色準備中':'尚未抽中'}</span>${unlocked ? `<button class="tool-audio" type="button" data-action="speak-tool" data-tool="${tool.id}" aria-label="播放${escapeHTML(tool.nameJa)}的日語發音">🔊</button>` : ''}</div>
                  </li>`;
                }).join('')}</ul>
              </section>`;
            }).join('')}</div>
            <p class="toolbox-collection-note">這是 App 內的學習收藏，不是實體贈品。</p>
          </div>
        </section>
      </div>`;
    document.body.style.overflow = 'hidden';
    $('#app')?.setAttribute('inert', '');
    requestAnimationFrame(() => $(revealed ? '.gacha-prize' : freshDraw ? '[data-action="gacha-reveal"]' : '#toolboxModalTitle', modalRoot)?.focus());
  }

  function renderWordbook() {
    main.innerHTML = `
      <div class="page">
        <section class="feature-hero japanese-library-hero compact-feature-hero">
          <div class="subpage-hero-copy"><h1>單字帳</h1><p>共 ${allItems.length} 個學習項目與實用短句。可用日語、假名、羅馬字或繁體中文搜尋。</p></div>
        </section>
        <div class="toolbar-card" style="margin-top:14px">
          <div class="search-row">
            <label class="search-box"><input id="wordSearch" type="search" inputmode="search" autocomplete="off" placeholder="搜尋：ボルト、こうぐ、鏈輪…" value="${escapeHTML(viewState.wordSearch)}"></label>
            <select id="wordLessonFilter" class="select" aria-label="類別">
              <option value="all">全部類別</option>
              ${DATA.lessons.map(l => `<option value="${l.id}" ${viewState.wordLesson === l.id ? 'selected' : ''}>${escapeHTML(l.titleZh)}</option>`).join('')}
            </select>
            <button id="favoriteFilter" class="filter-toggle ${viewState.wordFavorites ? 'active' : ''}" type="button">♥ 收藏</button>
          </div>
        </div>
        <div id="wordCount" class="word-count"></div>
        <section id="wordList" class="word-list"></section>
      </div>`;

    const search = $('#wordSearch');
    const filter = $('#wordLessonFilter');
    const favorite = $('#favoriteFilter');
    search.addEventListener('input', () => { viewState.wordSearch = search.value; updateWordbookList(); });
    filter.addEventListener('change', () => { viewState.wordLesson = filter.value; updateWordbookList(); });
    favorite.addEventListener('click', () => {
      viewState.wordFavorites = !viewState.wordFavorites;
      favorite.classList.toggle('active', viewState.wordFavorites);
      updateWordbookList();
    });
    updateWordbookList();
  }

  function updateWordbookList() {
    const list = $('#wordList');
    const count = $('#wordCount');
    if (!list || !count) return;
    const q = viewState.wordSearch.trim().toLowerCase();
    const items = allItems.filter(item => {
      if (viewState.wordLesson !== 'all' && item.lessonId !== viewState.wordLesson) return false;
      if (viewState.wordFavorites && !isFavorite(item.id)) return false;
      if (!q) return true;
      const sentenceText = (item.shortSentences || [item.example]).filter(Boolean).flatMap(s => [s.jp,s.reading,s.romaji,s.zh]);
      const haystack = [item.jp, item.reading, item.romaji, item.zh, ...sentenceText].join(' ').toLowerCase();
      return haystack.includes(q);
    });
    count.textContent = `${items.length} 項`;
    if (!items.length) {
      list.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⌕</div><h2>找不到符合項目</h2><p>請更換關鍵字或取消收藏篩選。</p></div>`;
      return;
    }
    list.innerHTML = items.map(item => {
      const lesson = lessonMap.get(item.lessonId);
      return `
        <article class="word-row">
          <button type="button" class="word-main" data-action="open-item" data-id="${item.id}" style="border:0;background:transparent;text-align:left;padding:0">
            <div class="word-jp">${renderRuby(item.jp, item.reading)}</div>
            ${state.settings.showReading ? `<div class="word-reading">${escapeHTML(item.reading)}${state.settings.showRomaji ? ` · ${escapeHTML(item.romaji)}` : ''}</div>` : ''}
          </button>
          <div class="word-meta">
            ${state.settings.showChinese ? `<div class="word-zh">${escapeHTML(item.zh)}</div>` : ''}
            <div class="word-tags"><span class="tag">${escapeHTML(lesson.titleZh)}</span><span class="tag">${escapeHTML(item.pos)}</span></div>
          </div>
          <div class="word-actions">
            <button type="button" class="round-button" data-action="speak-item" data-id="${item.id}" aria-label="播放">🔊</button>
            <button type="button" class="round-button favorite ${isFavorite(item.id) ? 'active' : ''}" data-action="favorite-item" data-id="${item.id}" aria-label="收藏">♥</button>
          </div>
        </article>`;
    }).join('');
  }


  function normalizeDictionaryText(value) {
    return String(value ?? '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\s\u3000。、，,.!！?？:：;；・/／\\()\[\]{}「」『』【】〈〉《〉"'’“”\-—_]+/g, '');
  }

  function dictionaryScore(entry, query) {
    const q = normalizeDictionaryText(query);
    if (!q) return 1;
    const fields = [
      entry.jp, entry.kana, entry.romaji, entry.zh_tw,
      ...(entry.aliases || [])
    ].map(normalizeDictionaryText);
    if (fields.some(x => x === q)) return 100;
    if (fields.some(x => x.startsWith(q))) return 80;
    if (fields.some(x => x.includes(q))) return 65;
    if (normalizeDictionaryText(entry.search_blob || '').includes(q)) return 45;
    return 0;
  }

  function dictionaryCategoryLabel(category) {
    return {
      work:'實用工作',
      daily:'簡單生活',
      similar:'漢字・相似',
      lesson:'文章・情境',
      quick:'一句日語'
    }[category] || category;
  }

  function renderDictionary() {
    const query = viewState.dictionaryQuery || '';
    const category = viewState.dictionaryCategory || 'all';
    main.innerHTML = `
      <div class="page dictionary-page">
        <section class="feature-hero dictionary-hero compact-feature-hero">
          <div class="subpage-hero-copy"><div class="eyebrow">DICTIONARY</div><h1>日語辭典・單字搜尋</h1><p>輸入日語、假名、羅馬字或中文，查找單字與例句。</p><div class="dictionary-stat-line"><strong>${DICTIONARY.length.toLocaleString()} 件</strong><span>離線也能搜尋</span></div></div>
        </section>
        <section class="dictionary-search-panel">
          <label class="dictionary-search-box">
            <span>⌕</span>
            <input id="dictionarySearch" type="search" inputmode="search" autocomplete="off"
              placeholder="搜尋：ポンプ、馬達、しゅうり、chain…"
              value="${escapeHTML(query)}">
          </label>
          <div class="dictionary-filter-row">
            ${[
              ['all','全部'],['work','實用工作'],['daily','簡單生活'],
              ['similar','漢字・相似'],['lesson','文章・情境'],['quick','一句日語']
            ].map(([id,label]) => `<button type="button" class="dictionary-filter ${category===id?'active':''}" data-action="dictionary-filter" data-category="${id}">${label}</button>`).join('')}
          </div>
        </section>
        <div id="dictionaryCount" class="word-count"></div>
        <section id="dictionaryResults" class="dictionary-results"></section>
      </div>`;

    const input = $('#dictionarySearch');
    input.addEventListener('input', () => {
      viewState.dictionaryQuery = input.value;
      updateDictionaryResults();
    });
    updateDictionaryResults();
  }

  function updateDictionaryResults() {
    const container = $('#dictionaryResults');
    const count = $('#dictionaryCount');
    if (!container || !count) return;

    const query = (viewState.dictionaryQuery || '').trim();
    const category = viewState.dictionaryCategory || 'all';

    const scored = DICTIONARY
      .map(entry => ({ entry, score: dictionaryScore(entry, query) }))
      .filter(x => x.score > 0 && (category === 'all' || (x.entry.categories || []).includes(category)))
      .sort((a,b) => b.score - a.score || (a.entry.jp || '').length - (b.entry.jp || '').length || String(a.entry.jp || '').localeCompare(String(b.entry.jp || ''), 'ja'));

    count.textContent = `${scored.length} 件`;
    const list = scored.slice(0, 120);

    if (!list.length) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⌕</div><h2>找不到符合項目</h2><p>可改用日語、假名、繁體中文或romaji搜尋。</p></div>`;
      return;
    }

    container.innerHTML = list.map(({entry}) => {
      const example = (entry.examples || [])[0];
      const badges = (entry.categories || []).map(c => `<span class="tag">${escapeHTML(dictionaryCategoryLabel(c))}</span>`).join('');
      const sources = (entry.source_titles || []).slice(0,4).map(escapeHTML).join(' ／ ');
      return `
        <article class="dictionary-card">
          <div class="dictionary-card-head">
            <div class="dictionary-term">
              <div class="dictionary-jp">${learnerText(entry,true)}</div>
              <div class="dictionary-reading">${escapeHTML(entry.kana || '')}${entry.romaji ? ` · ${escapeHTML(entry.romaji)}` : ''}</div>
              ${state.settings.showZhuyin && zhuyinFor(entry) ? `<div class="term-zhuyin dictionary-zhuyin"><small>日語注音近似：</small>${escapeHTML(zhuyinFor(entry))}</div>` : ''}
            </div>
            <button class="round-button" type="button" data-action="speak-static" data-text="${escapeHTML(entry.jp)}" aria-label="播放日語">🔊</button>
          </div>
          <div class="dictionary-zh">${escapeHTML(entry.zh_tw || '')}</div>
          ${entry.warning ? `<div class="dictionary-warning">⚠ ${escapeHTML(entry.warning_label_zh_tw || '意思要注意')}</div>` : ''}
          ${entry.note_zh_tw ? `<div class="dictionary-note"><strong>使用提醒</strong><p>${escapeHTML(entry.note_zh_tw)}</p></div>` : ''}
          <div class="word-tags">${badges}</div>
          ${example ? `<div class="dictionary-example"><strong>${escapeHTML(example.ja || '')}</strong><span>${escapeHTML(example.zh_tw || '')}</span><button class="round-button mini" type="button" data-action="speak-static" data-text="${escapeHTML(example.ja || '')}">🔊</button></div>` : ''}
          ${sources ? `<div class="dictionary-source">出現：${sources}</div>` : ''}
        </article>`;
    }).join('');
  }

  function renderStudy(lessonId, rawIndex = 0) {
    const lesson = lessonMap.get(lessonId) || DATA.lessons[0];
    const index = Math.max(0, Math.min(Math.floor(Number(rawIndex || 0) || 0), lesson.items.length - 1));
    const item = lesson.items[index];
    const stat = getLessonStat(lesson.id);
    stat.lastIndex = index;
    state.activeLesson = lesson.id;
    saveState();
    const studied = stat.studied.includes(item.id);
    const isLast = index === lesson.items.length - 1;
    const sessionIndex = Math.floor(index / 5);
    const positionInSession = index % 5;
    const isSessionEnd = positionInSession === 4 || isLast;

    main.innerHTML = `
      <div class="page study-page">
        <div class="study-head">
          <button class="back-button" type="button" data-route="home" aria-label="回首頁">←</button>
          <div class="study-title"><h1>${escapeHTML(lesson.titleZh)}</h1><p>${escapeHTML(lesson.description)}</p></div>
          <div class="study-progress"><strong>${positionInSession + 1}</strong> / 5 <small>SET ${sessionIndex + 1}/4</small></div>
        </div>
        <div class="study-progress-wrap progress-track"><div class="progress-bar" style="width:${(index + 1) / 20 * 100}%"></div></div>
        <section class="study-method-strip" aria-label="本組學習順序">
          <span><b>CAN-DO</b>${escapeHTML(lesson.goalZh || lesson.description)}</span>
          <span class="active"><b>1</b>語＋短句</span><span><b>2</b>替換組合</span><span><b>3</b>兩輪對話</span><span><b>4</b>5題確認</span>
        </section>
        <div class="display-pills" aria-label="顯示設定">
          ${displayPill('showReading','假名',state.settings.showReading)}
          ${displayPill('showZhuyin','注音近似',state.settings.showZhuyin)}
          ${displayPill('showChinese','繁體中文',state.settings.showChinese)}
          ${displayPill('showRomaji','羅馬字',state.settings.showRomaji)}
        </div>

        <article class="study-card">
          <div class="term-panel">
            <div class="term-index">${escapeHTML(item.pos)} · ${escapeHTML(item.level)} ${roleBadge(item)}</div>
            <div class="term-jp">${renderRuby(item.jp, item.reading)}</div>
            ${state.settings.showReading ? `<div class="term-reading">${escapeHTML(item.reading)}</div>` : ''}
            ${state.settings.showZhuyin && zhuyinFor(item) ? `<div class="term-zhuyin"><small>注音近似：</small>${escapeHTML(zhuyinFor(item))}</div>` : ''}
            ${state.settings.showChinese ? `<div class="term-zh">${escapeHTML(item.zh)}</div>` : ''}
            ${state.settings.showRomaji ? `<div class="term-romaji">${escapeHTML(item.romaji)}</div>` : ''}
            ${item.casual ? `<div class="term-casual">日常口語：<strong>${escapeHTML(item.casual)}</strong></div>` : ''}
            <div class="audio-controls">
              <button class="audio-button" type="button" data-action="speak-item" data-id="${item.id}">🔊 單字</button>
              <button class="audio-button secondary" type="button" data-action="speak-item-slow" data-id="${item.id}">0.7× 慢速</button>
            </div>
          </div>
          <div class="study-details">
            <section class="detail-card">
              <div class="detail-label">實用短句</div>
              ${renderShortSentences(item)}
              ${sentenceList(item).some(s=>japaneseTextKey(s.jp)===japaneseTextKey(item.jp))?'':renderApplicationBreakdown(item.jp)}
            </section>
            ${renderDialoguePractice(item)}
            ${renderForms(item)}
            ${item.note ? `<section class="detail-card note-card"><div class="detail-label">使用提醒</div>${escapeHTML(item.note)}</section>` : ''}
          </div>
        </article>

        <div class="study-actions">
          <button class="button secondary study-action-prev" type="button" data-action="study-prev" data-lesson="${lesson.id}" data-index="${index}" ${index === 0 ? 'disabled' : ''}>← 上一個</button>
          <button class="button study-action-favorite ${isFavorite(item.id) ? 'warm' : 'secondary'}" type="button" data-action="favorite-study" data-id="${item.id}">${isFavorite(item.id) ? '♥ 已收藏' : '♡ 收藏'}</button>
          <button class="button study-action-learned ${studied ? 'success' : 'soft'}" type="button" data-action="toggle-studied" data-lesson="${lesson.id}" data-id="${item.id}">${studied ? '✓ 已學會' : '標記學會'}</button>
          <button class="button primary study-action-next" type="button" data-action="study-next" data-lesson="${lesson.id}" data-index="${index}">${isSessionEnd ? '進行5題確認' : '下一個單字 →'}</button>
        </div>

        ${isSessionEnd ? `<section class="study-footer-cta"><h3>SET ${sessionIndex + 1} 的5組已學完</h3><p>接著用5題確認；答對4題，這一組就算合格。</p><button class="button success block" type="button" data-action="start-quiz" data-lesson="${lesson.id}" data-session="${sessionIndex}">開始5題確認</button></section>` : ''}
      </div>`;
  }

  function displayPill(key, label, active) {
    return `<button type="button" class="display-pill ${active ? 'active' : ''}" data-action="toggle-display" data-key="${key}">${active ? '✓ ' : ''}${label}</button>`;
  }

  function sentenceList(item) {
    const list = Array.isArray(item.shortSentences) && item.shortSentences.length ? item.shortSentences : (item.example ? [item.example] : []);
    return list;
  }

  function renderShortSentences(item) {
    return sentenceList(item).map((s, idx) => `
      <div class="short-sentence-block">
        <div class="example-jp">${learnerText(s)}</div>
        ${state.settings.showReading ? `<div class="example-reading">${escapeHTML(s.reading)}</div>` : ''}
        ${state.settings.showZhuyin && zhuyinFor(s) ? `<div class="term-zhuyin example-zhuyin"><small>注音近似：</small>${escapeHTML(zhuyinFor(s))}</div>` : ''}
        ${state.settings.showChinese ? `<div class="example-zh">${escapeHTML(s.zh)}</div>` : ''}
        ${state.settings.showRomaji ? `<div class="example-romaji">${escapeHTML(s.romaji)}</div>` : ''}
        ${renderGrammarPointTrigger(s.jp)}
        ${renderApplicationBreakdown(s.jp)}
        ${renderApplicationExamples(grammarMatchForText(s.jp)?.rule.id,true)}
        <div class="short-sentence-audio"><button class="audio-button secondary small" type="button" data-action="speak-short" data-id="${item.id}" data-index="${idx}">🔊</button></div>
      </div>`).join('');
  }

  function renderDialoguePractice(item) {
    const d=item?.dialogue;if(!d?.hearJp||!d?.replyJp)return '';
    const line=k=>{const jp=d[k+'Jp'],reading=d[k+'Reading']||readingByJapaneseText.get(japaneseTextKey(jp))||'',romaji=d[k+'Romaji']||'';return `<strong>${learnerText({jp,reading,romaji},true)}</strong>${state.settings.showChinese?`<p>${escapeHTML(d[k+'Zh']||'')}</p>`:''}${applicationAudio(jp,k==='hear'?'聽對方':'聽回答')}`;};
    return `<section class="detail-card dialogue-practice-card"><div class="detail-label">聽到後回答</div><div class="dialogue-hear"><span>① 先聽對方說</span>${line('hear')}</div><details class="dialogue-reply"><summary>② 自己回答後，再看示範</summary>${line('reply')}</details></section>`;
  }

  function openWordGoalModal() {
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal"><section class="modal" role="dialog" aria-modal="true" data-modal-panel>
        <header class="modal-header"><h2>學會多少，就能開始說日語？</h2><button class="modal-close" type="button" data-action="close-modal">×</button></header>
        <div class="modal-body">
          <p class="guide-lead">從簡短的句子開始，把剛學會的單字用在對話裡。</p>
          <div class="goal-list">
            <div><strong>約300項</strong><span>可以應付招呼、簡單回答、方向與基本動作。</span></div>
            <div><strong>約500項</strong><span>可以擴展到旅行、吃飯、購物與簡單工作對話。</span></div>
            <div><strong>約800～1,000項</strong><span>日常生活與工作現場的短句往來會更順暢。</span></div>
            <div><strong>約1,500項</strong><span>目標擴展到出差、工廠、機械維修、接待與商談。</span></div>
          </div>
          <section class="detail-card"><div class="detail-label">一個單字也能變成好幾句</div><div class="example-jp">持つ → 持っていますか？ → 持っていません。 → 持ってきます。</div><div class="example-zh">不要只背「持つ」。一起記住「有帶嗎？」「沒有」「我去拿來」，才更容易在現場直接開口。</div></section>
          <p class="guide-note">※ 以上是本 App 的學習階段參考，不代表背到固定數量就一定能流利對話。能聽懂、能用短句說出口，比單純增加數量更重要。</p>
        </div></section></div>`;
    document.body.style.overflow = 'hidden';
  }


  function applicationAudio(jp, label='發音') {
    if (!jp) return '';
    return `<div class="application-audio"><button type="button" class="audio-button secondary small" data-action="speak-application" data-text="${escapeHTML(jp)}">🔊 ${label}</button><button type="button" class="audio-button secondary small" data-action="speak-application" data-slow="1" data-text="${escapeHTML(jp)}">慢速</button></div>`;
  }
  function applicationTokens(tokens) {
    if (!tokens?.length) return '';
    return `<div class="application-tokens">${tokens.map(t=>`<div class="application-token"><div><b>${learnerText({jp:t.jp,reading:t.sound,sound:t.sound,romaji:t.romaji})}</b>${state.settings.showReading?`<small>${escapeHTML(t.sound)}</small>`:''}${state.settings.showZhuyin&&tokenZhuyin(t)?`<small>注音近似：${escapeHTML(tokenZhuyin(t))}</small>`:''}${state.settings.showRomaji&&t.romaji?`<small>${escapeHTML(t.romaji)}</small>`:''}</div>${state.settings.showChinese?`<span>${escapeHTML(t.zh)}</span>`:'<span></span>'}<button type="button" class="round-button mini" aria-label="播放 ${escapeHTML(t.jp)}" data-action="speak-application" data-text="${escapeHTML(t.sound)}">🔊</button></div>`).join('')}</div>`;
  }
  function renderApplicationBreakdown(text) {
    const tokens = APPLICATION.breakdown[japaneseTextKey(text)] || window.JP_BREAKDOWN_V43?.[japaneseTextKey(text)];
    if (!tokens) return '';
    return `<details class="application-details"><summary>單字解析・逐詞發音</summary><p class="application-hint">遇到不懂的字再查看即可，不必全部背起來。</p>${applicationTokens(tokens)}</details>`;
  }
  function renderApplicationExamples(grammarId, compact=false) {
    const examples=APPLICATION.examples[grammarId];
    const basic=APPLICATION.basic?.[grammarId] || [];
    if (!examples?.length && !basic.length) return '';
    const renderItems = items => items.map(e=>`<article class="application-example"><strong>${learnerText(e)}</strong>${state.settings.showReading?`<div class="example-reading">${escapeHTML(e.reading)}</div>`:''}${state.settings.showZhuyin&&zhuyinFor(e)?`<small class="application-hint">注音近似：${escapeHTML(zhuyinFor(e))}</small>`:''}${state.settings.showRomaji?`<small class="example-romaji">${escapeHTML(e.romaji)}</small>`:''}${state.settings.showChinese?`<div class="example-zh">${escapeHTML(e.zh)}</div>`:''}${applicationAudio(e.jp)}${renderApplicationBreakdown(e.jp)}</article>`).join('');
    return `<details class="application-details application-examples" ${compact?'':'open'}><summary>句型練習｜基本 ${basic.length} 句・延伸 ${examples?.length || 0} 句</summary><p class="application-hint">先從短句開始，再練習不同情境。注音為近似讀音，請以日語語音為準。</p><section class="application-level application-basic"><h4>① 基本短句 <small>先學會開口</small></h4>${renderItems(basic)}</section><details class="application-details application-advanced"><summary>② 延伸應用｜${examples?.length || 0} 個情境</summary>${renderItems(examples || [])}</details></details>`;
  }
  function extraGrammarMatches(text, first) {
    const src=String(text||'');
    const checks=[['G006',/(?:て|で)ください/],['G007',/ないでください/],['G029',/(?:った|いた|いだ|んだ|した|きた|なかった|べた|けた|めた|れた)ら/],['G030',/ので[、，,]|ので(?=止め|休み|帰り|行き|気を|持って|確認)/],['G045',/(?:て|で)から/],['G044',/(?:て|で)みます/]];
    return checks.filter(([id,pattern])=>id!==first?.rule.id && pattern.test(src) && !(id==='G006'&&/ないでください/.test(src))).map(([id])=>grammarRuleMap().get(id)).filter(Boolean);
  }

  function grammarRuleMap() {
    return new Map((DATA.grammarRules || []).map(r => [r.id, r]));
  }

  function grammarMatchForText(text) {
    if (!text || !DATA.grammarMatchers || !DATA.grammarRules) return null;
    const rules = grammarRuleMap();
    const source = String(text);
    const unsafeAuto = new Set(['G009','G014','G015','G016','G017','G018','G019','G020','G021','G022','G023','G042']);
    for (const m of DATA.grammarMatchers) {
      if (unsafeAuto.has(m.grammar_id)) continue;
      let token = '';
      if (m.contains && source.includes(m.contains)) token = m.contains;
      else if (m.regex) {
        try {
          const hit = source.match(new RegExp(m.regex));
          if (hit) token = hit[0] || '';
        } catch (_) {}
      }
      if (token && rules.has(m.grammar_id)) return { rule: rules.get(m.grammar_id), token };
    }
    return null;
  }

  function renderGrammarLinkedText(text) {
    const match = grammarMatchForText(text);
    if (!match) return escapeHTML(text);
    const source = String(text);
    const index = source.indexOf(match.token);
    if (index < 0) return escapeHTML(text);
    const before = source.slice(0,index);
    const after = source.slice(index + match.token.length);
    return `${escapeHTML(before)}<button type="button" class="grammar-inline-link" data-action="open-grammar-point" data-grammar="${escapeHTML(match.rule.id)}" data-source="${escapeHTML(source)}" aria-label="文法小提醒：${escapeHTML(match.rule.titleZh)}">${escapeHTML(match.token)}<span>文法</span></button>${escapeHTML(after)}`;
  }

  function renderGrammarPointTrigger(text) {
    const match = grammarMatchForText(text);
    const rules = [...(match?[match.rule]:[]), ...extraGrammarMatches(text,match)];
    return rules.map(rule=>`<button type="button" class="grammar-point-trigger" data-action="open-grammar-point" data-grammar="${escapeHTML(rule.id)}" data-source="${escapeHTML(text)}"><span>文法小提醒</span>${escapeHTML(rule.titleZh.split('＝')[0])}</button>`).join('');
  }

  function openGrammarPoint(grammarId, sourceText='') {
    const g = grammarRuleMap().get(grammarId);
    if (!g) return;
    const grammarStat = getGrammarStat(grammarId);
    state.grammarSeen = Array.isArray(state.grammarSeen) ? state.grammarSeen : [];
    if (!state.grammarSeen.includes(grammarId)) { state.grammarSeen.push(grammarId); saveState(); }
    modalRoot.innerHTML = `
      <div class="modal-backdrop grammar-backdrop" data-action="close-modal">
        <section class="modal grammar-point-sheet" role="dialog" aria-modal="true" data-modal-panel>
          <header class="modal-header"><div><div class="grammar-sheet-kicker">文法小提醒</div><h2>這裡怎麼用？</h2></div><button class="modal-close" type="button" data-action="close-modal">×</button></header>
          <div class="modal-body">
            ${sourceText ? `<div class="grammar-source-sentence">${knownLearnerText(sourceText)}</div>` : ''}
            <section class="grammar-point-card"><strong>${escapeHTML(g.titleZh)}</strong><p>${escapeHTML(g.easyZh)}</p>${g.tipZh ? `<small>${escapeHTML(g.tipZh)}</small>` : ''}</section>
            <section class="grammar-point-example"><span>例句</span><b>${learnerText(grammarExampleEntry(g),true)}</b><p>${escapeHTML(g.exampleZh || '')}</p>${applicationAudio(g.exampleJp)}${renderApplicationBreakdown(g.exampleJp)}</section>
            ${renderApplicationExamples(g.id)}
            <section class="grammar-practice-actions"><div><strong>${grammarStat.passed ? '✓ 已通過' : '理解後馬上確認'}</strong><small>3題練習最高 ${grammarStat.practiceBest}%・8題測驗最高 ${grammarStat.testBest}%</small></div><div class="result-actions"><button class="button secondary small" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(g.id)}" data-mode="practice">3題練習</button><button class="button primary small" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(g.id)}" data-mode="test">8題測驗</button></div></section>
            <button class="button secondary block" type="button" data-action="open-grammar-guide">查看全部 ${DATA.grammarRules.length} 個文法重點</button>
          </div>
        </section>
      </div>`;
    document.body.style.overflow = 'hidden';
  }

  function openQuickJapaneseModal() {
    const cards = DATA.quickPhraseCards || [];
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal"><section class="modal wide-modal" role="dialog" aria-modal="true" data-modal-panel>
        <header class="modal-header"><h2>一句日語集</h2><button class="modal-close" type="button" data-action="close-modal">×</button></header>
        <div class="modal-body">
          <p class="guide-lead">按照情境選擇。每張卡20句，日語、讀音、繁體中文和短回覆一起記。</p>
          <div class="quick-card-hub">${cards.map((c,i)=>`<button type="button" class="quick-hub-card" data-action="open-quick-card" data-card="${escapeHTML(c.id)}"><span>${i+1}</span><div><strong>${escapeHTML(c.titleZh)}</strong><small>${c.items.length} 句・${escapeHTML(c.level)}</small></div><b>›</b></button>`).join('')}</div>
        </div></section></div>`;
    document.body.style.overflow = 'hidden';
  }

  function openQuickPhraseCard(cardId) {
    const card = (DATA.quickPhraseCards || []).find(c => c.id === cardId);
    if (!card) return;
    const hearFirst = ['QUICK_PHRASES_WORK_COMMANDS_01'].includes(card.id);
    const quickStat = getQuickPhraseStat(card.id);
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal"><section class="modal wide-modal" role="dialog" aria-modal="true" data-modal-panel>
        <header class="modal-header"><button class="back-button modal-back" type="button" data-action="open-quick-japanese" aria-label="回到一句日語集">←</button><h2>${escapeHTML(card.titleZh)}</h2><button class="modal-close" type="button" data-action="close-modal">×</button></header>
        <div class="modal-body">
          <div class="quick-card-completion"><div><strong>${quickStat.passed?'✓ 已通過這張卡':'學完20句後進行小測驗'}</strong><small>20題會完整複習這張卡；答對16題才記錄完成。最高 ${quickStat.best}% ${quickStat.stars ? `・${'★'.repeat(quickStat.stars)}` : ''}</small></div><button type="button" class="button ${quickStat.passed?'soft':'primary'} small" data-action="start-quick-quiz" data-card="${escapeHTML(card.id)}">${quickStat.passed?'再測一次':'開始20題小測驗'}</button></div>
          <div class="quick-phrase-detail-list">${card.items.map((x,i)=>`
          <article class="quick-phrase-detail">
            <div class="quick-num">${i+1}</div>
            <div class="quick-main"><div class="quick-role">${hearFirst ? '你可能會聽到' : '你會說'}</div><strong>${learnerText(x)}</strong>${state.settings.showReading||state.settings.showRomaji?`<div class="quick-reading">${state.settings.showReading?escapeHTML(x.reading):''}${state.settings.showReading&&state.settings.showRomaji?' · ':''}${state.settings.showRomaji?escapeHTML(x.romaji):''}</div>`:''}${state.settings.showZhuyin ? `<div class="term-zhuyin quick-zhuyin"><small>日語注音近似：</small>${escapeHTML(zhuyinFor(x))}</div>` : ''}${state.settings.showChinese?`<div class="quick-zh">${escapeHTML(x.zh)}</div>`:''}${renderGrammarPointTrigger(x.jp)}
            <div class="quick-reply"><span>${hearFirst ? '你可以回答' : '對方可能回答'}</span><b>${learnerText({jp:x.replyJp,reading:x.replyReading,romaji:x.replyRomaji},true)}</b>${state.settings.showChinese?`<small>${escapeHTML(x.replyZh)}</small>`:''}${applicationAudio(x.replyJp)}</div></div>
            <button type="button" class="round-button" data-action="speak-static" data-text="${escapeHTML(x.jp)}" aria-label="播放日語">🔊</button>
          </article>`).join('')}</div></div>
      </section></div>`;
    document.body.style.overflow = 'hidden';
  }

  function buildQuickPhraseQuiz(card) {
    const items = shuffle(card.items || []);
    const modes = shuffle([...Array(5).fill('meaning'), ...Array(5).fill('japanese'), ...Array(5).fill('reply'), ...Array(5).fill('listening')]);
    return items.map((item, index) => {
      const type = modes[index];
      const getter = type === 'japanese' ? x => x.jp : type === 'reply' ? x => x.replyJp : x => x.zh;
      const promptGetter = type === 'japanese' ? x => x.zh : x => x.jp;
      const distractors = sampleDistractors(card.items, item, 3, getter, promptGetter);
      return {
        itemId:item.id,
        type,
        prompt:type === 'japanese' ? item.zh : item.jp,
        answer:getter(item),
        options:shuffle([item, ...distractors]).map(getter),
        selected:null
      };
    });
  }

  function startQuickPhraseQuiz(cardId) {
    const card = (DATA.quickPhraseCards || []).find(item => item.id === cardId);
    if (!card) return;
    viewState.quickQuiz = { cardId, index:0, score:0, wrong:[], questions:buildQuickPhraseQuiz(card), finished:false };
    renderQuickPhraseQuiz();
  }

  function renderQuickPhraseQuiz() {
    const session = viewState.quickQuiz;
    if (!session) return;
    const card = (DATA.quickPhraseCards || []).find(item => item.id === session.cardId);
    if (!card) return;
    if (session.finished) return renderQuickPhraseQuizResult();
    const question = session.questions[session.index];
    const item = card.items.find(candidate => candidate.id === question.itemId);
    const prompt = question.type === 'listening'
      ? `<button class="big-listen" type="button" data-action="quick-quiz-listen" aria-label="播放日語">🔊</button><small>聽日語，選擇正確意思</small>`
      : `<div class="quiz-word">${question.type==='japanese'?escapeHTML(question.prompt):knownLearnerText(question.prompt)}</div><small>${question.type === 'japanese' ? '選擇日語' : question.type === 'reply' ? '選擇最自然的回覆' : '選擇繁體中文意思'}</small>`;
    modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal quiz-modal" role="dialog" aria-modal="true" aria-labelledby="quickQuizTitle" data-modal-panel>
      <header class="modal-header"><button class="modal-close" type="button" data-action="quit-quick-quiz" aria-label="離開小測驗">×</button><div><h2 id="quickQuizTitle">${escapeHTML(card.titleZh)}・小測驗</h2><small>${session.index + 1} / ${session.questions.length}</small></div></header>
      <div class="modal-body"><div class="quiz-progress">${progressBar((session.index + 1) / Math.max(1,session.questions.length) * 100)}</div><div class="quiz-prompt">${prompt}</div>
      <div class="option-list">${question.options.map((option,index) => { let cls=''; if(question.selected!==null){if(option===question.answer)cls='correct';else if(index===question.selected)cls='wrong';} return `<button type="button" class="option-button ${cls}" data-action="quick-quiz-answer" data-index="${index}" ${question.selected!==null?'disabled':''}>${['japanese','reply'].includes(question.type)?knownLearnerText(option):escapeHTML(option)}</button>`; }).join('')}</div>
      ${question.selected!==null ? `<div class="feedback-box ${question.options[question.selected]===question.answer?'correct':'wrong'}"><strong>${learnerText(item,true)}</strong><br><span>${escapeHTML(item.zh)}</span></div><div class="quiz-next"><button class="button primary" type="button" data-action="quick-quiz-next">${session.index===session.questions.length-1?'查看結果':'下一題 →'}</button></div>` : ''}</div></section></div>`;
    document.body.style.overflow = 'hidden';
  }

  function answerQuickPhraseQuiz(index) {
    const session = viewState.quickQuiz;
    if (!session) return;
    const question = session.questions[session.index];
    if (question.selected !== null) return;
    question.selected = index;
    if (question.options[index] === question.answer) session.score += 1;
    else session.wrong.push(question.itemId);
    renderQuickPhraseQuiz();
  }

  function nextQuickPhraseQuiz() {
    const session = viewState.quickQuiz;
    if (!session || session.finished || session.questions[session.index]?.selected == null) return;
    if (session.index >= session.questions.length - 1) { session.finished = true; renderQuickPhraseQuizResult(); }
    else { session.index += 1; renderQuickPhraseQuiz(); }
  }

  function renderQuickPhraseQuizResult() {
    const session = viewState.quickQuiz;
    if (!session) return;
    const card = (DATA.quickPhraseCards || []).find(item => item.id === session.cardId);
    const score = Math.round(session.score / Math.max(1,session.questions.length) * 100);
    const passed = score >= 80;
    const stars = starsForScore(score);
    const stat = getQuickPhraseStat(session.cardId);
    stat.best = Math.max(stat.best, score);
    stat.stars = Math.max(stat.stars, stars);
    stat.passed = stat.passed || passed;
    if (passed && !state.quickPhraseDone.includes(session.cardId)) state.quickPhraseDone.push(session.cardId);
    if (session.wrong.length) addToReview(session.wrong);
    saveState();
    modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal quiz-modal" role="dialog" aria-modal="true" data-modal-panel><header class="modal-header"><h2>一句日語・測驗結果</h2><button class="modal-close" type="button" data-action="close-modal" aria-label="關閉">×</button></header><div class="modal-body"><div class="result-score ${passed?'pass':'fail'}"><strong>${score}%</strong><span>${passed?'✓ 合格':'再複習一次'}</span>${renderStars(stars)}</div><p class="result-note">${passed?'已記錄完成。答錯的句子也已加入複習。':'20題中答對16題即可完成。答錯的句子已加入複習。'}</p><div class="result-actions"><button class="button secondary" type="button" data-action="start-quick-quiz" data-card="${escapeHTML(card.id)}">再測一次</button><button class="button primary" type="button" data-action="open-quick-card" data-card="${escapeHTML(card.id)}">回到20句</button></div></div></section></div>`;
    modalRoot.querySelector('[data-modal-panel] .modal-body')?.insertAdjacentHTML('beforeend',cheerResult(session,session.score,session.questions.length));
  }

  function grammarQuestionValues(rule, type) {
    if (type === 'japanese') return { prompt:rule.exampleZh, answer:rule.exampleJp, getter:item=>item.exampleJp };
    if (type === 'pattern') return { prompt:rule.easyZh, answer:rule.pattern, getter:item=>item.pattern };
    if (type === 'usage') return { prompt:rule.pattern, answer:rule.easyZh, getter:item=>item.easyZh };
    return { prompt:rule.exampleJp, answer:rule.exampleZh, getter:item=>item.exampleZh };
  }

  function buildGrammarQuiz(grammarId, mode) {
    const rules = DATA.grammarRules || [];
    const rule = rules.find(item => item.id === grammarId);
    if (!rule) return [];
    const types = mode === 'practice'
      ? shuffle(['meaning','japanese','pattern','usage']).slice(0, 3)
      : shuffle(['meaning','japanese','pattern','usage','meaning','japanese','pattern','usage']);
    return types.map(type => {
      const values = grammarQuestionValues(rule, type);
      const distractors = sampleDistractors(rules, rule, 3, values.getter);
      return {
        grammarId,
        type,
        prompt:values.prompt,
        answer:values.answer,
        options:shuffle([rule, ...distractors]).map(values.getter),
        selected:null
      };
    });
  }

  function startGrammarQuiz(grammarId, mode='practice') {
    const grammar = grammarRuleMap().get(grammarId);
    if (!grammar) return;
    const quizMode = mode === 'test' ? 'test' : 'practice';
    viewState.grammarQuiz = {
      grammarId,
      mode:quizMode,
      questions:buildGrammarQuiz(grammarId, quizMode),
      index:0,
      score:0,
      wrong:[],
      finished:false
    };
    renderGrammarQuiz();
  }

  function renderGrammarQuiz() {
    const session = viewState.grammarQuiz;
    if (!session) return;
    if (session.finished) return renderGrammarQuizResult();
    const grammar = grammarRuleMap().get(session.grammarId);
    const question = session.questions[session.index];
    if (!grammar || !question) return;
    const total = session.questions.length;
    const labels = { meaning:'例句意思', japanese:'中文選日語', pattern:'用法選形式', usage:'形式選用法' };
    const prompt = question.type === 'meaning'
      ? `<div class="quiz-word">${['meaning','usage'].includes(question.type)?grammarQuizText(question.prompt,question.type):escapeHTML(question.prompt)}</div>`
      : `<div class="quiz-word">${['meaning','usage'].includes(question.type)?grammarQuizText(question.prompt,question.type):escapeHTML(question.prompt)}</div>`;
    modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal quiz-modal" role="dialog" aria-modal="true" aria-labelledby="grammarQuizTitle" data-modal-panel>
      <header class="modal-header"><button class="modal-close" type="button" data-action="quit-grammar-quiz" aria-label="離開文法練習">×</button><div><h2 id="grammarQuizTitle">${escapeHTML(grammar.titleZh)}・${session.mode==='test'?'合格測驗':'練習'}</h2><small>${session.index + 1} / ${total}</small></div></header>
      <div class="modal-body"><div class="quiz-progress">${progressBar((session.index + 1) / total * 100)}</div><span class="question-type">${labels[question.type]}</span><div class="quiz-prompt">${prompt}</div>
      <div class="option-list">${question.options.map((option,index) => { let cls=''; if(question.selected!==null){if(option===question.answer)cls='correct';else if(index===question.selected)cls='wrong';else cls='dim';} return `<button type="button" class="option-button ${cls}" data-action="grammar-quiz-answer" data-index="${index}" ${question.selected!==null?'disabled':''}>${['japanese','pattern'].includes(question.type)?grammarQuizText(option,question.type):escapeHTML(option)}</button>`; }).join('')}</div>
      ${question.selected!==null ? `<div class="feedback-box ${question.options[question.selected]===question.answer?'correct':'wrong'}"><strong>${escapeHTML(grammar.pattern)}</strong><br><span>${escapeHTML(grammar.easyZh)}</span><br><small>${learnerText(grammarExampleEntry(grammar),true)}｜${escapeHTML(grammar.exampleZh)}</small></div><div class="quiz-next"><button class="button primary" type="button" data-action="grammar-quiz-next">${session.index===total-1?'查看結果':'下一題 →'}</button></div>` : ''}</div></section></div>`;
    document.body.style.overflow = 'hidden';
  }

  function answerGrammarQuiz(index) {
    const session = viewState.grammarQuiz;
    if (!session || session.finished) return;
    const question = session.questions[session.index];
    if (!question || question.selected !== null) return;
    question.selected = index;
    if (question.options[index] === question.answer) session.score += 1;
    else session.wrong.push(session.grammarId);
    renderGrammarQuiz();
  }

  function nextGrammarQuiz() {
    const session = viewState.grammarQuiz;
    if (!session || session.finished || session.questions[session.index]?.selected == null) return;
    if (session.index >= session.questions.length - 1) {
      session.finished = true;
      renderGrammarQuizResult();
    } else {
      session.index += 1;
      renderGrammarQuiz();
    }
  }

  function renderGrammarQuizResult() {
    const session = viewState.grammarQuiz;
    if (!session) return;
    const grammar = grammarRuleMap().get(session.grammarId);
    if (!grammar) return;
    const percent = Math.round(session.score / Math.max(1, session.questions.length) * 100);
    const stat = getGrammarStat(session.grammarId);
    const isTest = session.mode === 'test';
    const passed = isTest && percent >= 75;
    if (isTest) {
      stat.testBest = Math.max(stat.testBest, percent);
      stat.passed = stat.passed || passed;
    } else {
      stat.practiceBest = Math.max(stat.practiceBest, percent);
    }
    if (session.wrong.length) addGrammarToReview(session.wrong);
    saveState();
    const heading = isTest ? (passed ? '✓ 合格' : '再複習一次') : '練習完成';
    const resultClass = !isTest || passed ? 'pass' : 'fail';
    const note = isTest
      ? (passed ? '已將這個文法重點記錄為通過。' : '8題中答對6題以上即可合格。答錯的文法已加入複習。')
      : '已確認目前的理解。接著進行8題合格測驗吧。';
    modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal quiz-modal" role="dialog" aria-modal="true" data-modal-panel><header class="modal-header"><h2>文法・${isTest?'測驗':'練習'}結果</h2><button class="modal-close" type="button" data-action="close-modal" aria-label="關閉">×</button></header><div class="modal-body"><div class="result-score ${resultClass}"><strong>${percent}%</strong><span>${heading}</span></div><p class="result-note">${escapeHTML(note)}</p><div class="result-actions">${isTest ? `<button class="button secondary" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(grammar.id)}" data-mode="test">再測一次</button>` : `<button class="button primary" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(grammar.id)}" data-mode="test">進行8題測驗</button>`}<button class="button ${isTest?'primary':'secondary'}" type="button" data-action="open-grammar-point" data-grammar="${escapeHTML(grammar.id)}">回到文法</button></div></div></section></div>`;
    modalRoot.querySelector('[data-modal-panel] .modal-body')?.insertAdjacentHTML('beforeend',cheerResult(session,session.score,session.questions.length));
  }

  function openGrammarGuide() {
    const rules = DATA.grammarRules || [];
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal"><section class="modal wide-modal" role="dialog" aria-modal="true" data-modal-panel>
        <header class="modal-header"><h2>超簡單文法｜${rules.length} 個重點</h2><button class="modal-close" type="button" data-action="close-modal">×</button></header>
        <div class="modal-body"><p class="guide-lead">用繁體中文理解日語文法的使用時機，再透過3題練習與8題測驗加深印象。測驗答對6題即可通過。</p>
          <div class="grammar-guide-list">${rules.map((g,i)=>{const stat=getGrammarStat(g.id);return `<article class="grammar-guide-item"><div class="quick-num">${i+1}</div><div><div class="module-head"><strong>${escapeHTML(g.titleZh)}</strong><span class="status-pill ${stat.passed?'passed':'studying'}">${stat.passed?'✓ 已通過':`最高 ${stat.testBest}%`}</span></div><p>${escapeHTML(g.easyZh)}</p>${g.tipZh?`<small>${escapeHTML(g.tipZh)}</small>`:''}<div class="grammar-example"><b>${learnerText(grammarExampleEntry(g),true)}</b><span>${escapeHTML(g.exampleZh)}</span>${applicationAudio(g.exampleJp)}</div><div class="result-actions"><button class="button secondary small" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(g.id)}" data-mode="practice">3題練習</button><button class="button primary small" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(g.id)}" data-mode="test">8題測驗</button></div></div></article>`;}).join('')}</div>
        </div></section></div>`;
    document.body.style.overflow = 'hidden';
  }

  function renderForms(item) {
    if (!Array.isArray(item.forms) || item.forms.length === 0) return '';
    return `<section class="detail-card"><div class="detail-label">常用變化</div><div class="form-list">${item.forms.map(form => `
      <div class="form-row"><div class="form-label">${escapeHTML(form.label)}</div><div class="form-jp">${form.reading?learnerText(form,true):knownLearnerText(form.jp)}</div>${state.settings.showChinese?`<div class="form-zh">${escapeHTML(form.zh)}</div>`:''}${applicationAudio(form.jp)}</div>`).join('')}</div></section>`;
  }

  function startQuiz(lessonId, rawSessionIndex = 0) {
    const lesson = lessonMap.get(lessonId);
    if (!lesson) return;
    const sessionIndex = Math.max(0, Math.min(3, Number(rawSessionIndex || 0)));
    const pool = lesson.items.slice(sessionIndex * 5, sessionIndex * 5 + 5);
    const items = shuffle(pool);
    const types = shuffle(['meaning','reading','japanese','listening','meaning']);
    const questions = items.map((item, idx) => buildQuestion(item, types[idx], lesson.items));
    viewState.quiz = { lessonId, sessionIndex, questions, index: 0, score: 0, answered: false, wrong: [] };
    setRoute({ name: 'quiz', lessonId });
  }

  function buildQuestion(item, type, pool) {
    let getter;
    if (type === 'reading') getter = x => x.reading;
    else if (type === 'japanese') getter = x => x.jp;
    else getter = x => x.zh;
    const promptGetter = type === 'japanese' ? x => x.zh : x => x.jp;
    const distractors = sampleDistractors(pool, item, 3, getter, promptGetter);
    const options = shuffle([item, ...distractors]).map(getter);
    return { itemId: item.id, type, options, correct: getter(item), selected: null };
  }

  function renderQuiz(lessonId) {
    if (!viewState.quiz || viewState.quiz.lessonId !== lessonId) {
      const lesson = lessonMap.get(lessonId);
      if (!lesson) { setRoute({ name: 'home' }, { replace: true }); return; }
      const sessionIndex = Math.floor(Math.max(0, Math.min(19, getLessonStat(lessonId).lastIndex || 0)) / 5);
      const items = shuffle(lesson.items.slice(sessionIndex * 5, sessionIndex * 5 + 5));
      const types = shuffle(['meaning','reading','japanese','listening','meaning']);
      viewState.quiz = { lessonId, sessionIndex, questions: items.map((item, idx) => buildQuestion(item, types[idx], lesson.items)), index: 0, score: 0, answered: false, wrong: [] };
    }
    const session = viewState.quiz;
    if (session.finished) { renderQuizResult(); return; }
    const question = session.questions[session.index];
    const item = itemMap.get(question.itemId);
    const lesson = lessonMap.get(session.lessonId);
    const typeLabels = { meaning: '看日語選意思', reading: '漢字讀音', japanese: '看中文選日語', listening: '聽語音選意思' };

    main.innerHTML = `
      <div class="page quiz-shell">
        <div class="study-head">
          <button class="back-button" type="button" data-action="quit-quiz" aria-label="離開測驗">×</button>
          <div class="study-title"><h1>${escapeHTML(lesson.titleZh)}・SET ${session.sessionIndex + 1}</h1><p>5題答對4題即合格</p></div>
          <div class="study-progress"><strong>${session.index + 1}</strong> / ${session.questions.length}</div>
        </div>
        <div class="quiz-top">
          <div class="quiz-meta"><span>目前答對 ${session.score} 題</span><span>${Math.round(session.index / session.questions.length * 100)}%</span></div>
          <div class="progress-track"><div class="progress-bar" style="width:${session.index / session.questions.length * 100}%"></div></div>
        </div>
        <article class="quiz-card">
          <span class="question-type">${typeLabels[question.type]}</span>
          <div class="question-prompt">${renderQuestionPrompt(question, item)}</div>
          <div class="option-list">
            ${question.options.map((option, idx) => renderQuizOption(question, option, idx)).join('')}
          </div>
          ${question.selected !== null ? renderQuestionFeedback(question, item) : ''}
          ${question.selected !== null ? `<div class="quiz-next"><button class="button primary" type="button" data-action="quiz-next">${session.index === session.questions.length - 1 ? '查看結果' : '下一題 →'}</button></div>` : ''}
        </article>
      </div>`;
  }

  function renderQuestionPrompt(question, item) {
    if (question.type === 'japanese') return `<div class="question-zh">${escapeHTML(item.zh)}</div>`;
    if (question.type === 'listening') return `<div class="listen-prompt"><button type="button" class="big-listen" data-action="quiz-listen" aria-label="播放日語">🔊</button><span>按下按鈕聽日語</span></div>`;
    return `<div class="question-jp">${question.type==='reading'?escapeHTML(item.jp):learnerText(item,true)}</div>`;
  }

  function renderQuizOption(question, option, idx) {
    let cls = '';
    if (question.selected !== null) {
      if (option === question.correct) cls = 'correct';
      else if (idx === question.selected) cls = 'wrong';
      else cls = 'dim';
    }
    return `<button type="button" class="option-button ${cls}" data-action="quiz-answer" data-index="${idx}" ${question.selected !== null ? 'disabled' : ''}>${question.type==='japanese'?knownLearnerText(option):escapeHTML(option)}</button>`;
  }

  function renderQuestionFeedback(question, item) {
    const chosen = question.options[question.selected];
    const correct = chosen === question.correct;
    return `<div class="feedback-box ${correct ? 'correct' : 'wrong'}">
      ${correct ? '答對了！' : `正確答案：${escapeHTML(question.correct)}`}<br>
      <span>${learnerText(item,true)}｜${escapeHTML(item.zh)}</span>
    </div>`;
  }

  function answerQuiz(index) {
    const session = viewState.quiz;
    if (!session || session.finished) return;
    const question = session.questions[session.index];
    if (question.selected !== null) return;
    question.selected = index;
    if (question.options[index] === question.correct) session.score += 1;
    else session.wrong.push(question.itemId);
    renderQuiz(session.lessonId);
  }

  function nextQuizQuestion() {
    const session = viewState.quiz;
    if (!session || session.finished || session.questions[session.index]?.selected == null) return;
    if (session.index < session.questions.length - 1) {
      session.index += 1;
      renderQuiz(session.lessonId);
      
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    const session = viewState.quiz;
    const lesson = lessonMap.get(session.lessonId);
    const percent = Math.round(session.score / session.questions.length * 100);
    const stat = getLessonStat(session.lessonId);
    stat.sessionBest[session.sessionIndex] = Math.max(stat.sessionBest[session.sessionIndex] || 0, percent);
    stat.best = Math.round(stat.sessionBest.reduce((sum, score) => sum + score, 0) / 4);
    stat.stars = Math.max(stat.stars, starsForScore(stat.best));
    stat.passed = stat.sessionBest.every(score => score >= DATA.passPercent);
    const sessionItems = lesson.items.slice(session.sessionIndex * 5, session.sessionIndex * 5 + 5);
    stat.studied = [...new Set([...stat.studied, ...sessionItems.map(item => item.id)])];
    if (session.wrong.length) addToReview(session.wrong);
    saveState();
    session.percent = percent;
    session.finished = true;
    renderQuizResult();
  }

  function renderQuizResult() {
    const session = viewState.quiz;
    const lesson = lessonMap.get(session.lessonId);
    const percent = session.percent ?? Math.round(session.score / session.questions.length * 100);
    const passed = percent >= DATA.passPercent;
    const stars = starsForScore(percent);
    const wrongUnique = [...new Set(session.wrong)].map(id => itemMap.get(id)).filter(Boolean);
    main.innerHTML = `
      <div class="page">
        <section class="result-card ${passed ? '' : 'fail'}">
          <div class="result-badge" aria-hidden="true">${passed ? '✓' : '↻'}</div>
          <h1>${passed ? '合格！' : '再複習一次'}</h1>
          <div class="result-score">${percent}%</div>${cheerResult(session,session.score,session.questions.length)}
          <p>${passed ? '5題答對4題以上，這一組已合格。' : '答對4題即合格；答錯的內容已加入複習。'}</p>
          <div class="result-stars">${'★'.repeat(stars)}<span style="color:#d8dbe5">${'★'.repeat(3-stars)}</span></div>
          <div class="result-summary">
            <div><strong>${session.score}</strong><span>答對</span></div>
            <div><strong>${session.questions.length - session.score}</strong><span>答錯</span></div>
            <div><strong>${getLessonStat(session.lessonId).sessionBest[session.sessionIndex]}%</strong><span>SET最高</span></div>
          </div>
          <div class="result-actions">
            <button class="button secondary" type="button" data-action="retry-quiz" data-lesson="${lesson.id}" data-session="${session.sessionIndex}">再測一次</button>
            ${passed && session.sessionIndex < 3 ? `<button class="button primary" type="button" data-action="continue-next-set" data-lesson="${lesson.id}" data-session="${session.sessionIndex + 1}">進入下一個 SET</button>` : `<button class="button soft" type="button" data-action="open-lesson" data-lesson="${lesson.id}">回到本課</button>`}
            <button class="button primary" type="button" data-route="home">回首頁</button>
          </div>
          ${wrongUnique.length ? `<div class="wrong-list"><h3>本次錯題</h3><div class="wrong-mini">${wrongUnique.map(item => `<button type="button" class="wrong-mini-item" data-action="open-item" data-id="${item.id}" style="border:0;text-align:left"><strong>${escapeHTML(item.jp)}</strong><small>${escapeHTML(item.reading)}｜${escapeHTML(item.zh)}</small></button>`).join('')}</div></div>` : ''}
        </section>
      </div>`;
  }

  function startReadingDrill() {
    const candidates = allItems.filter(item => /[\u3400-\u9fff]/u.test(item.jp));
    const chosen = shuffle(candidates).slice(0, 10);
    viewState.reading = {
      questions: chosen.map(item => {
        const distractors = sampleDistractors(candidates, item, 3, x => x.reading, x => x.jp);
        const options = shuffle([item, ...distractors]).map(x => x.reading);
        return { itemId: item.id, options, correct: item.reading, selected: null };
      }),
      index: 0, score: 0, wrong: [], finished: false
    };
    renderReading();
  }

  function pronunciationMiniGuide(){
    const groups=[
      ['長音｜多一拍','長音多一拍，意思可能不同。不要把第二拍念成另一個母音。','おばさん','阿姨、伯母','おばあさん','奶奶、年長女性'],
      ['促音｜短停一拍','小「っ」佔一拍，接下來的子音再發出；不要念成「つ」。','来て','來（きて）','切って','切（きって）'],
      ['長音｜短音對比','保持相同的母音，長音多一拍。','ここ','這裡','高校','高中（こうこう）'],
      ['清音・濁音','日語濁音需要聲帶振動，不等於國語的不送氣音。','かき','柿子或牡蠣（依語境）','かぎ','鑰匙'],
      ['拗音｜一拍與兩拍','小「ょ」和前面的假名合成一拍；大「よ」要另外念一拍。','きょ','拗音，一拍','きよ','兩拍'],
      ['撥音｜ん','「ん」佔一拍，口腔位置依後面的音而變；不要固定念成國語韻尾。','ほん','書','ほんだな','書架'],
      ['ら行・う','ら行用舌尖輕碰上顎一次；う通常不必像國語ㄨ那樣圓唇。','りんご','蘋果','うみ','海'],
      ['助詞｜實際讀音','助詞は讀わ、へ讀え、を讀お；一般單字中的は、へ不照此規則。','私は行きます。','我會去。','駅へ行きます。','去車站。']
    ];
    return `<section class="reading-card pronunciation-mini"><h2>日語發音小教室</h2><p class="small-note">先聽日語，再跟讀。注音只是近似提示，不代表日語的高低音或國語聲調。以下使用裝置日語語音，不是專業錄音。</p>${groups.map(([title,note,a,az,b,bz])=>`<details class="application-details"><summary>${escapeHTML(title)}</summary><p>${escapeHTML(note)}</p><div class="particle-pair">${[[a,az],[b,bz]].map(([jp,zh])=>`<div class="particle-example"><strong lang="ja">${escapeHTML(jp)}</strong><p>${escapeHTML(zh)}</p>${applicationAudio(jp)}</div>`).join('')}</div></details>`).join('')}</section>`;
  }

  function renderReading() {
    const session = viewState.reading;
    if (!session) {
      main.innerHTML = `
        <div class="page">
          <section class="feature-hero">
            <h1>漢字讀音特訓</h1>
            <p>只看漢字或日語表現，選出正確假名。利用台灣人的漢字優勢，集中補強日語讀音。</p>
          </section>
          <div class="reading-card reading-start-card">
            <div class="learning-moment-copy"><h2>每次隨機 10 題</h2><p class="small-note">回答後會顯示假名、羅馬字與繁體中文。錯題自動加入複習。</p><button class="button primary" type="button" data-action="start-reading">開始讀音特訓</button></div>
          </div>
          ${pronunciationMiniGuide()}
        </div>`;
      return;
    }
    if (session.finished) {
      const percent = Math.round(session.score / session.questions.length * 100);
      main.innerHTML = `
        <div class="page">
          <section class="result-card">
            <div class="result-badge">讀</div><h1>讀音特訓完成</h1><div class="result-score">${percent}%</div>${cheerResult(session,session.score,session.questions.length)}
            <p>10 題中答對 ${session.score} 題。${session.wrong.length ? '錯題已加入複習。' : '全部答對！'}</p>
            <div class="result-actions"><button class="button primary" type="button" data-action="start-reading">再挑戰</button><button class="button secondary" type="button" data-route="review">查看複習</button></div>
          </section>
        </div>`;
      return;
    }
    const q = session.questions[session.index];
    const item = itemMap.get(q.itemId);
    main.innerHTML = `
      <div class="page">
        <section class="feature-hero"><h1>漢字讀音特訓</h1><p>第 ${session.index + 1} / 10 題｜目前答對 ${session.score} 題</p></section>
        <article class="reading-card">
          <div class="progress-track"><div class="progress-bar" style="width:${session.index / 10 * 100}%"></div></div>
          <div class="reading-question"><div><div class="small-note">讀音是什麼？</div><div class="kanji-only">${escapeHTML(item.jp)}</div></div></div>
          <div class="option-list">${q.options.map((option, idx) => {
            let cls = '';
            if (q.selected !== null) {
              if (option === q.correct) cls = 'correct';
              else if (idx === q.selected) cls = 'wrong';
              else cls = 'dim';
            }
            return `<button class="option-button ${cls}" type="button" data-action="reading-answer" data-index="${idx}" ${q.selected !== null ? 'disabled' : ''}>${escapeHTML(option)}</button>`;
          }).join('')}</div>
          ${q.selected !== null ? `<div class="reading-result"><strong>${escapeHTML(item.jp)}（${escapeHTML(item.reading)}）</strong><br>${escapeHTML(item.romaji)}｜${escapeHTML(item.zh)}<br><button class="audio-button secondary" type="button" data-action="speak-item" data-id="${item.id}" style="margin-top:8px">🔊 聽發音</button></div><div class="quiz-next"><button class="button primary" type="button" data-action="reading-next">${session.index === 9 ? '查看結果' : '下一題 →'}</button></div>` : ''}
        </article>
      </div>`;
  }

  function answerReading(index) {
    const session = viewState.reading;
    if (!session || session.finished) return;
    const q = session.questions[session.index];
    if (q.selected !== null) return;
    q.selected = index;
    if (q.options[index] === q.correct) session.score += 1;
    else session.wrong.push(q.itemId);
    renderReading();
  }

  function nextReading() {
    const session = viewState.reading;
    if (!session || session.finished || session.questions[session.index]?.selected == null) return;
    if (session.index < session.questions.length - 1) {
      session.index += 1;
      renderReading();
      
    } else {
      session.finished = true;
      if (session.wrong.length) addToReview(session.wrong);
      renderReading();
    }
  }

  function renderWriting() {
    if (!KANA_DATA || !customElements.get('akigusa-kana-practice')) {
      main.innerHTML = `<div class="page"><div class="empty-state"><div class="empty-state-icon">あ</div><h1>假名練習目前無法載入</h1><p>請重新整理頁面後再試一次。</p><button class="button primary" type="button" data-route="home">回到首頁</button></div></div>`;
      return;
    }
    main.innerHTML = `
      <div class="page kana-practice-page">
        <akigusa-kana-practice
          id="kanaPractice"
          default-script="hiragana"
          default-row="a"
          default-repeat="3"
          storage-key="${KANA_STORAGE_KEY}">
        </akigusa-kana-practice>
        ${customElements.get('jitsuyou-kana-next') ? `<section class="kana-next-section" aria-label="基本假名的進階學習"><div class="section-heading"><div><span class="kana-first-step">第二步</span><h2>基本92字學完後，繼續學聲音變化</h2><p>同一頁接著練濁音、半濁音、拗音、促音與長音。</p></div></div><jitsuyou-kana-next id="kanaNextPractice"></jitsuyou-kana-next></section>` : ''}
      </div>`;
    setupKanaPracticeBridge();
  }

  function syncKanaStateFromProgress(snapshot) {
    const progress = snapshot?.progress || snapshot;
    if (!progress || !Array.isArray(KANA_DATA?.scripts)) return;
    const done = new Set((state.kanaDone || []).filter(Boolean));
    const before = done.size;
    KANA_DATA.scripts.forEach(script => script.rows.forEach(row => {
      const record = progress?.[script.id]?.rows?.[row.id] || {};
      const rowComplete = Number(record.continuousSessions || 0) > 0;
      const freeDone = new Set(Array.isArray(record.free) ? record.free : []);
      row.items.forEach(item => {
        if (rowComplete || freeDone.has(item.id)) done.add(`${script.id}:${item.char}`);
      });
    }));
    if (done.size !== before) {
      state.kanaDone = [...done];
      saveState();
    }
  }

  function setupKanaPracticeBridge() {
    const element = $('#kanaPractice');
    if (!element || typeof element.getProgress !== 'function') return;
    const snapshot = element.getProgress();
    const migrated = clone(snapshot);
    const legacyDone = new Set((state.kanaDone || []).filter(Boolean));
    let changed = false;
    KANA_DATA.scripts.forEach(script => script.rows.forEach(row => {
      const record = migrated.progress?.[script.id]?.rows?.[row.id];
      if (!record) return;
      if (!Array.isArray(record.free)) record.free = [];
      row.items.forEach(item => {
        const legacyKey = `${script.id}:${item.char}`;
        if (legacyDone.has(legacyKey) && !record.free.includes(item.id)) {
          record.free.push(item.id);
          changed = true;
        }
      });
    }));
    if (changed) element.importProgress(migrated);
    syncKanaStateFromProgress(element.getProgress());
    element.addEventListener('kana-progress-change', event => {syncKanaStateFromProgress(event.detail);toolCollectionSummary();});
  }

  function renderReview() {
    const ids = viewState.reviewTab === 'mistakes' ? dueReviewIds() : state.favorites;
    const items = ids.map(id => reviewItemMap.get(id)).filter(Boolean);
    const grammarItems = viewState.reviewTab === 'mistakes'
      ? (state.grammarReview || []).map(id => grammarRuleMap().get(id)).filter(Boolean)
      : [];
    const hasReviewItems = items.length > 0 || grammarItems.length > 0;
    main.innerHTML = `
      <div class="page">
        <section class="feature-hero"><h1>複習</h1><p>測驗答錯的項目會在第1、3、7、14、30天再次出現。收藏可長期保留常用單字與短句。</p></section>
        <div class="tab-row">
          <button class="tab-button ${viewState.reviewTab === 'mistakes' ? 'active' : ''}" type="button" data-action="review-tab" data-tab="mistakes">錯題 ${reviewCount()}</button>
          <button class="tab-button ${viewState.reviewTab === 'favorites' ? 'active' : ''}" type="button" data-action="review-tab" data-tab="favorites">收藏 ${state.favorites.length}</button>
        </div>
        ${hasReviewItems ? `${items.length ? `<section class="word-list">${items.map(item => {
          const openAction = item.sourceType === 'vocab' ? `data-action="open-vocab-review" data-unit="${escapeHTML(item.sourceId)}"` : item.sourceType === 'quick' ? `data-action="open-quick-review" data-card="${escapeHTML(item.sourceId)}"` : `data-action="open-item" data-id="${escapeHTML(item.id)}"`;
          return `<article class="word-row">
            <button type="button" class="word-main" ${openAction} style="border:0;background:transparent;text-align:left;padding:0"><div class="word-jp">${renderRuby(item.jp,item.reading)}</div><div class="word-reading">${escapeHTML(item.reading)} · ${escapeHTML(item.romaji)}</div>${state.settings.showZhuyin?`<div class="term-zhuyin review-zhuyin"><small>日語注音近似：</small>${escapeHTML(zhuyinFor(item))}</div>`:''}</button>
            <div class="word-meta"><div class="word-zh">${escapeHTML(item.zh)}</div><div class="word-tags"><span class="tag">${escapeHTML(item.sourceTitle)}</span></div></div>
            <div class="word-actions"><button class="round-button" type="button" data-action="speak-static" data-text="${escapeHTML(item.jp)}">🔊</button>${viewState.reviewTab === 'mistakes' ? `<button class="round-button" type="button" data-action="remove-review" data-id="${item.id}" aria-label="已記住">✓</button>` : `<button class="round-button favorite active" type="button" data-action="favorite-item" data-id="${item.id}">♥</button>`}</div>
          </article>`;
        }).join('')}</section>` : ''}${grammarItems.length ? `<section class="progress-section"><div class="section-heading compact"><div><h2>待複習文法</h2><p>再看一次說明，接著完成3題練習或8題測驗。</p></div></div><div class="progress-module-grid">${grammarItems.map(grammar=>{const stat=getGrammarStat(grammar.id);return `<article class="progress-module-card"><div class="module-head"><strong>${escapeHTML(grammar.titleZh)}</strong><span class="status-pill ${stat.passed?'passed':'studying'}">最高 ${stat.testBest}%</span></div><p>${escapeHTML(grammar.easyZh)}</p><div class="grammar-example"><b>${grammarQuizText(grammar.exampleJp,"meaning")}</b><small>${escapeHTML(grammarExampleReading(grammar))}</small><span>${escapeHTML(grammar.exampleZh)}</span></div><div class="result-actions"><button class="button secondary small" type="button" data-action="open-grammar-point" data-grammar="${escapeHTML(grammar.id)}">查看說明</button><button class="button primary small" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(grammar.id)}" data-mode="test">8題測驗</button><button class="round-button" type="button" data-action="remove-grammar-review" data-grammar="${escapeHTML(grammar.id)}" aria-label="已記住">✓</button></div></article>`;}).join('')}</div></section>` : ''}` : `<div class="empty-state review-empty"><span class="empty-state-label">REVIEW</span><h2>${viewState.reviewTab === 'mistakes' ? '目前沒有錯題' : '尚未收藏單字'}</h2><p>${viewState.reviewTab === 'mistakes' ? '完成測驗後，答錯的項目會出現在這裡。' : '在單字卡或單字帳按下愛心即可收藏。'}</p><button class="button primary" type="button" data-route="home">開始學習</button></div>`}
      </div>`;
  }

  function openItemModal(id) {
    const item = itemMap.get(id);
    if (!item) return;
    const lesson = lessonMap.get(item.lessonId);
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal">
        <section class="modal" role="dialog" aria-modal="true" aria-labelledby="itemModalTitle" data-modal-panel>
          <header class="modal-header"><h2 id="itemModalTitle">${escapeHTML(lesson.titleZh)}</h2><button class="modal-close" type="button" data-action="close-modal" aria-label="關閉">×</button></header>
          <div class="modal-body">
            <div class="detail-modal-term">
              <div class="item-role-row">${roleBadge(item)}</div><div class="term-jp">${renderRuby(item.jp,item.reading)}</div>
              <div class="term-reading">${escapeHTML(item.reading)}</div>
              ${state.settings.showZhuyin && zhuyinFor(item) ? `<div class="term-zhuyin"><small>注音近似：</small>${escapeHTML(zhuyinFor(item))}</div>` : ''}
              <div class="term-zh">${escapeHTML(item.zh)}</div>
              ${state.settings.showRomaji ? `<div class="term-romaji">${escapeHTML(item.romaji)}</div>` : ''}
              <div class="audio-controls"><button class="audio-button" type="button" data-action="speak-item" data-id="${item.id}">🔊 單字</button><button class="audio-button secondary" type="button" data-action="speak-item-slow" data-id="${item.id}">0.7× 慢速</button></div>
            </div>
            <section class="detail-card"><div class="detail-label">實用短句</div>${renderShortSentences(item)}</section>
            ${renderDialoguePractice(item)}
            ${renderForms(item)}
            ${item.note ? `<section class="detail-card note-card"><div class="detail-label">使用提醒</div>${escapeHTML(item.note)}</section>` : ''}
            <div style="display:flex;gap:9px;margin-top:15px;flex-wrap:wrap">
              <button class="button ${isFavorite(item.id) ? 'warm' : 'secondary'}" type="button" data-action="favorite-modal" data-id="${item.id}">${isFavorite(item.id) ? '♥ 已收藏' : '♡ 加入收藏'}</button>
              ${isInReview(item.id) ? `<button class="button success" type="button" data-action="remembered-modal" data-id="${item.id}">✓ 已記住</button>` : ''}
            </div>
          </div>
        </section>
      </div>`;
    document.body.style.overflow = 'hidden';
  }

  function openSettings() {
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal">
        <section class="modal" role="dialog" aria-modal="true" aria-labelledby="settingsTitle" data-modal-panel>
          <header class="modal-header"><h2 id="settingsTitle">顯示與語音設定</h2><button class="modal-close" type="button" data-action="close-modal">×</button></header>
          <div class="modal-body">
            <section class="setting-group"><h3>個人學習設定</h3><button class="button secondary" type="button" data-action="edit-profile">變更暱稱、性別與職業</button></section><section class="setting-group"><h3>讀音顯示</h3><p>可依程度逐步隱藏輔助資訊。</p>
              ${settingSwitch('showReading','假名／振假名','最優先的日語讀音',state.settings.showReading)}
              ${settingSwitch('showRomaji','羅馬字','初學者輔助',state.settings.showRomaji)}
              ${settingSwitch('showZhuyin','注音近似','注音僅為近似提示；ː 延長一拍，〔短停〕停一拍。ㄍ／ㄎ等僅借用符號區分日語濁音與清音，並非國語送氣規則；ら行、ふ、う、ん、拗音也不完全相同。注音不標示日語高低音，請以日語語音為準。',state.settings.showZhuyin)}
              ${settingSwitch('showChinese','繁體中文','顯示詞義與例句翻譯',state.settings.showChinese)}
            </section>
            <section class="setting-group"><h3>一般播放速度</h3><p>慢速按鈕固定使用較慢速度。</p><div class="range-row"><input id="audioRateRange" type="range" min="0.65" max="1.15" step="0.05" value="${state.settings.audioRate}"><output id="audioRateValue" class="range-value">${Number(state.settings.audioRate).toFixed(2)}×</output></div><div style="margin-top:10px"><button class="button secondary small" type="button" data-action="test-voice">🔊 試聽：日本語を勉強します。</button></div></section>
            <section class="setting-group"><h3>學習紀錄</h3><p>清除後無法復原。</p><button class="button danger" type="button" data-action="reset-progress">清除所有進度</button></section>
            <section class="setting-group"><p style="margin:0">合格標準 ${DATA.passPercent}%｜共 ${allItems.length} 項</p></section>
          </div>
        </section>
      </div>`;
    document.body.style.overflow = 'hidden';
    const range = $('#audioRateRange', modalRoot);
    const output = $('#audioRateValue', modalRoot);
    range.addEventListener('input', () => { output.value = `${Number(range.value).toFixed(2)}×`; });
    range.addEventListener('change', () => { state.settings.audioRate = Number(range.value); saveState(); });
  }

  function settingSwitch(key, title, help, checked) {
    return `<div class="switch-row"><div class="switch-copy"><strong>${title}</strong><small>${help}</small></div><label class="switch"><input type="checkbox" data-setting="${key}" ${checked ? 'checked' : ''}><span class="switch-track"></span></label></div>`;
  }

  function openVocabularyLibraryModal(filterBook='') {
    const books=DATA.vocabularyLibrarySpec?.books||[];
    const visible=filterBook?books.filter(b=>b.book_id===filterBook):books;
    modalRoot.innerHTML=`<div class="modal-backdrop" data-action="close-modal"><section class="modal wide-modal" role="dialog" aria-modal="true" data-modal-panel>
      <header class="modal-header"><h2>3 種單字集</h2><button class="modal-close" type="button" data-action="close-modal">×</button></header>
      <div class="modal-body"><p class="modal-lead">每個單元20字。學完後做20題測驗，80%以上合格並取得★。</p>
        <div class="vocab-dictionary-search"><input id="vocabDictionarySearch" type="search" placeholder="辭典搜尋：ポンプ、馬達、工具…" autocomplete="off"><button class="button secondary small" type="button" data-action="search-dictionary-from-vocab">搜尋辭典</button></div>
        <div class="vocab-book-grid">${visible.map(book=>{const units=vocabUnits.filter(u=>u.bookId===book.book_id); const stars=units.reduce((n,u)=>n+getVocabStat(u.unitId).stars,0); return `<article class="vocab-book-card"><div class="vocab-book-number">${book.book_id==='VOCAB_SIMILAR'?'①':book.book_id==='VOCAB_DAILY'?'②':'③'}</div><h3>${escapeHTML(book.title_zh_tw)}</h3><p>${escapeHTML(book.subtitle_zh_tw||'')}</p><div class="vocab-book-meta"><span>${units.length} 個可學單元</span><span>★ ${stars}</span></div>${units.map(u=>{const st=getVocabStat(u.unitId); const status=st.passed?(st.best>=100?'★ 完全掌握':'✓ 已通過'):(st.studied.length?'◐ 學習中':'○ 尚未開始'); return `<button type="button" class="vocab-unit-row" data-action="open-vocab-unit" data-unit="${u.unitId}"><div><strong>${escapeHTML(u.titleZh)}</strong><small>${st.studied.length}/20 已學・最高 ${st.best}%</small></div><span>${status}</span>${renderStars(st.stars)}<b>›</b></button>`}).join('')}</article>`}).join('')}</div>
      </div></section></div>`;
    document.body.style.overflow='hidden';
  }

  function openVocabularyUnit(unitId) {
    const unit=vocabUnitMap.get(unitId); if(!unit) return;
    const stat=getVocabStat(unitId);
    modalRoot.innerHTML=`<div class="modal-backdrop" data-action="close-modal"><section class="modal wide-modal vocab-unit-modal" role="dialog" aria-modal="true" data-modal-panel>
      <header class="modal-header"><button class="back-button modal-back" type="button" data-action="open-vocab-library" data-book="${unit.bookId}">←</button><div><h2>${escapeHTML(unit.titleZh)}</h2><small>${escapeHTML(unit.goalZh)}</small></div><button class="modal-close" type="button" data-action="close-modal">×</button></header>
      <div class="modal-body">
        <div class="vocab-unit-progress"><strong>${stat.studied.length}/20 已學</strong>${renderStars(stat.stars)}<span>最高 ${stat.best}%</span></div>${progressBar(Math.round(stat.studied.length/20*100))}
        <div class="vocab-study-list">${unit.items.map((x,i)=>`<article class="vocab-study-item ${stat.studied.includes(x.id)?'done':''}"><div class="vocab-study-index">${i+1}</div><div class="vocab-study-main"><div class="vocab-study-jp">${learnerText(x)}</div><div class="vocab-study-reading">${escapeHTML(x.reading)} · ${escapeHTML(x.romaji)}</div>${state.settings.showZhuyin&&zhuyinFor(x)?`<small class="vocab-jp-zhuyin">日語注音近似：${escapeHTML(zhuyinFor(x))}</small>`:''}<div class="vocab-study-zh">${escapeHTML(x.zh)}</div>${x.zhPronunciation?`<small class="vocab-memory-hook">${x.similarityTier?`近似 ${x.similarityTier}｜`:''}${escapeHTML(x.zhPronunciation)} ${x.bopomofo&&x.bopomofo!=='—'?`｜${escapeHTML(x.bopomofo)}`:''}</small>`:''}<div class="vocab-example"><strong>${vocabExampleText(x.exampleJp)}</strong><span>${escapeHTML(x.exampleZh)}</span>${applicationAudio(vocabExampleAudio(x.exampleJp))}${renderApplicationBreakdown(x.exampleJp)}</div></div><div class="vocab-study-actions"><button class="round-button" type="button" data-action="speak-static" data-text="${escapeHTML(x.audioJp)}">🔊</button><button class="button ${stat.studied.includes(x.id)?'success':'soft'} small" type="button" data-action="toggle-vocab-studied" data-unit="${unitId}" data-id="${x.id}">${stat.studied.includes(x.id)?'✓':'學會'}</button></div></article>`).join('')}</div>
        <div class="study-footer-cta"><h3>學完20字後進行測驗</h3><p>20題中答對16題（80%）以上即可合格。單字集會另外取得星星，並與文章・情境課程的星星一起顯示在總覽頁。</p><button class="button success block" type="button" data-action="start-vocab-quiz" data-unit="${unitId}">開始20題測驗</button></div>
      </div></section></div>`;
    document.body.style.overflow='hidden';
  }

  function buildVocabQuiz(unit) {
    const items=shuffle(unit.items);
    return items.map((item,index)=>{
      const mode=index%3;
      if(mode===0){
        const opts=shuffle([item,...sampleDistractors(unit.items,item,3,x=>x.zh,x=>x.jp)]).map(x=>x.zh);
        return {itemId:item.id,type:'jp-to-zh',prompt:item.jp,options:opts,answer:item.zh,selected:null};
      }
      if(mode===1){
        const opts=shuffle([item,...sampleDistractors(unit.items,item,3,x=>x.jp,x=>x.zh)]).map(x=>x.jp);
        return {itemId:item.id,type:'zh-to-jp',prompt:item.zh,options:opts,answer:item.jp,selected:null};
      }
      const opts=shuffle([item,...sampleDistractors(unit.items,item,3,x=>x.jp)]).map(x=>x.jp);
      return {itemId:item.id,type:'listening',prompt:'',options:opts,answer:item.jp,selected:null};
    });
  }

  function startVocabQuiz(unitId) {
    const unit=vocabUnitMap.get(unitId); if(!unit) return;
    viewState.vocabQuiz={unitId,index:0,score:0,wrong:[],questions:buildVocabQuiz(unit),finished:false};
    renderVocabQuiz();
  }

  function renderVocabQuiz() {
    const qz=viewState.vocabQuiz; if(!qz) return;
    const unit=vocabUnitMap.get(qz.unitId); if(!unit) return;
    if(qz.finished) return renderVocabQuizResult();
    const q=qz.questions[qz.index];
    const prompt=q.type==='listening'?`<button class="big-listen" type="button" data-action="vocab-quiz-listen">🔊</button><small>聽日語，選正確答案</small>`:`<div class="quiz-word">${q.type==='jp-to-zh'?knownLearnerText(q.prompt):escapeHTML(q.prompt)}</div><small>${q.type==='jp-to-zh'?'選擇繁體中文意思':'選擇日語'}</small>`;
    modalRoot.innerHTML=`<div class="modal-backdrop" data-action="close-modal"><section class="modal quiz-modal" role="dialog" aria-modal="true" data-modal-panel><header class="modal-header"><button class="modal-close" type="button" data-action="quit-vocab-quiz">×</button><div><h2>${escapeHTML(unit.titleZh)}</h2><small>${qz.index+1} / 20</small></div></header><div class="modal-body"><div class="quiz-progress">${progressBar((qz.index+1)/20*100)}</div><div class="quiz-prompt">${prompt}</div><div class="option-list">${q.options.map((opt,i)=>{let cls=''; if(q.selected!==null){if(opt===q.answer)cls='correct'; else if(i===q.selected)cls='wrong';} return `<button type="button" class="option-button ${cls}" data-action="vocab-quiz-answer" data-index="${i}" ${q.selected!==null?'disabled':''}>${q.type==='jp-to-zh'?escapeHTML(opt):knownLearnerText(opt)}</button>`}).join('')}</div>${q.selected!==null?`<div class="quiz-next"><button class="button primary" type="button" data-action="vocab-quiz-next">${qz.index===19?'查看結果':'下一題 →'}</button></div>`:''}</div></section></div>`;
    document.body.style.overflow='hidden';
  }

  function answerVocabQuiz(index) {
    const qz=viewState.vocabQuiz; if(!qz) return;
    const q=qz.questions[qz.index]; if(q.selected!==null) return;
    q.selected=index;
    if(q.options[index]===q.answer) qz.score++;
    else qz.wrong.push(q.itemId);
    renderVocabQuiz();
  }

  function nextVocabQuiz() {
    const qz=viewState.vocabQuiz; if(!qz || qz.finished || qz.questions[qz.index]?.selected == null) return;
    if(qz.index>=19){qz.finished=true; renderVocabQuizResult();}
    else {qz.index++; renderVocabQuiz();}
  }

  function renderVocabQuizResult() {
    const qz=viewState.vocabQuiz; if(!qz) return;
    const unit=vocabUnitMap.get(qz.unitId); const stat=getVocabStat(qz.unitId);
    const score=Math.round(qz.score/20*100); const stars=starsForScore(score); const passed=score>=80;
    stat.best=Math.max(stat.best,score); stat.stars=Math.max(stat.stars,stars); stat.passed=stat.passed||passed;
    if(passed) stat.studied=[...new Set([...stat.studied,...unit.items.map(x=>x.id)])];
    if(qz.wrong.length) addToReview(qz.wrong);
    saveState();
    modalRoot.innerHTML=`<div class="modal-backdrop" data-action="close-modal"><section class="modal quiz-modal" role="dialog" aria-modal="true" data-modal-panel><header class="modal-header"><h2>測驗結果</h2><button class="modal-close" type="button" data-action="close-modal">×</button></header><div class="modal-body"><div class="result-score ${passed?'pass':'fail'}"><strong>${score}%</strong><span>${passed?'✓ 合格':'再複習一次'}</span>${renderStars(stars)}</div><p class="result-note">${passed?'已記錄到「學習進度・星星總覽」。文章・情境課程的星星也會一起保留並合算。':'20題中16題以上即可合格。回去複習後再挑戰。'}</p><div class="result-actions"><button class="button secondary" type="button" data-action="retry-vocab-quiz" data-unit="${unit.unitId}">再測一次</button><button class="button primary" type="button" data-action="open-vocab-unit" data-unit="${unit.unitId}">回到20字</button></div></div></section></div>`;
    modalRoot.querySelector('[data-modal-panel] .modal-body')?.insertAdjacentHTML('beforeend',cheerResult(qz,qz.score,20));
  }

  function closeModal() {
    const returnTarget = toolboxReturnFocus;
    toolboxReturnFocus = null;
    modalRoot.innerHTML = '';
    document.body.style.overflow = '';
    $('#app')?.removeAttribute('inert');
    if(returnTarget && viewState.route.name==='home') { const c=toolCollectionSummary(); const quick=$('[data-action="open-toolbox"] small');if(quick)quick.textContent=`${c.unlocked.length} / ${c.total} 件 · 可抽 ${c.available} 次`; const score=$('.toolbox-score-row span');if(score)score.textContent=`已收集 ${c.unlocked.length} / ${c.total}`;const next=$('.toolbox-next');if(next)next.textContent=c.available?`目前可抽 ${c.available} 次！`:c.unlocked.length===c.total?'工具箱完成！':'繼續學習，獲得新的扭蛋機會。'; }
    if (returnTarget?.isConnected) {
      try { returnTarget.focus({ preventScroll:true }); }
      catch (error) { returnTarget.focus(); }
    }
  }

  function updateNetworkBadge() {
    const offline = navigator.onLine === false;
    networkBadge.hidden = !offline;
    networkBadge.textContent = '離線';
  }

  document.addEventListener('click', event => {
    const routeButton = event.target.closest('button[data-route]');
    if (routeButton) {
      event.preventDefault();
      closeModal();
      setRoute({name:routeButton.dataset.route});
      return;
    }

    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;

    if (action === 'close-modal') {
      if (event.target.closest('[data-modal-panel]') && !event.target.matches('.modal-close')) return;
      closeModal();
      return;
    }

    switch (action) {
      case 'cheer-next': homeToolNotice=null;cheers?.home(new Date(),true);refreshHomeCheer();break;
      case 'cheer-toggle': if(cheers){cheers.setHidden(!cheers.hidden);refreshHomeCheer();}break;
      case 'edit-profile': closeModal();openProfile(!profile);break;
      case 'interp-mode': interpMode=actionEl.dataset.mode;interpSession=null;renderCareer();break;
      case 'interp-start': startInterp();break;
      case 'interp-reveal': if(interpSession){interpSession.revealed=true;renderCareer();}break;
      case 'interp-rate': if(interpSession?.revealed&&interpSession.i<interpSession.items.length){if(actionEl.dataset.known==='1')interpSession.known++;else interpSession.missed.push(interpSession.items[interpSession.i]);interpSession.i++;interpSession.revealed=false;renderCareer();}break;
      case 'interp-retry': if(interpSession?.missed.length){interpSession={items:shuffle(interpSession.missed),i:0,revealed:false,known:0,missed:[]};renderCareer();}break;
      case 'dialogue-scene': dialogueIndex=Number(actionEl.dataset.index)||0;renderCareer();break;
      case 'career-tab': careerTab=actionEl.dataset.tab;careerGroup='all';renderCareer();break;
      case 'career-level': if(actionEl.dataset.level==='all'||CAREER_LEVELS[actionEl.dataset.level]){careerLevel=actionEl.dataset.level;careerGroup='all';careerQuiz=null;interpSession=null;renderCareer();}break;
      case 'career-group': careerGroup=actionEl.dataset.group;renderCareer();break;
      case 'career-quiz-start': startCareerQuiz();break;
      case 'career-quiz-answer': if(careerQuiz&&careerQuiz.selected===null){const q=careerQuiz.qs[careerQuiz.i];careerQuiz.selected=Number(actionEl.dataset.option);if(q.options[careerQuiz.selected]===q.e.zh){careerQuiz.correct++;recordExtraMastery(profile.job,q.kind,q.e.jp);}renderCareer();}break;
      case 'career-quiz-next': if(careerQuiz&&careerQuiz.i<careerQuiz.qs.length&&careerQuiz.selected!==null){careerQuiz.i++;careerQuiz.selected=null;renderCareer();}break;
      case 'particle-tab': particleTab=actionEl.dataset.tab; renderParticles(); break;
      case 'particle-select': particleSelected=actionEl.dataset.particle; renderParticles(); break;
      case 'particle-start': particleQuizMode='10';startParticleQuiz(); break;
      case 'particle-start-all': particleQuizMode='all';startParticleQuiz(); break;
      case 'particle-retry': if(particleQuiz?.wrong.length) startParticleQuiz(particleQuiz.wrong); break;
      case 'particle-answer': { const s=particleQuiz;if(!s||s.selected!==null||s.i>=s.list.length)break;const q=s.list[s.i];s.selected=actionEl.dataset.particle;if(s.selected===q.answer){s.correct++;recordExtraMastery(null,null,q.prompt+"|"+q.answer);}else s.wrong.push(q);renderParticles();break; }
      case 'particle-next': if(particleQuiz&&particleQuiz.i<particleQuiz.list.length&&particleQuiz.selected!==null){particleQuiz.i++;particleQuiz.selected=null;renderParticles();}break;
      case 'continue-study':
        setRoute({ name:'study', lessonId:actionEl.dataset.lesson, index:Number(actionEl.dataset.index || 0) });
        break;
      case 'open-lesson': {
        const lessonId = actionEl.dataset.lesson;
        const stat = getLessonStat(lessonId);
        viewState.quiz = null;
        setRoute({ name:'study', lessonId, index:Math.min(stat.lastIndex || 0, 19) });
        break;
      }
      case 'study-prev': {
        const index = Math.max(0, Number(actionEl.dataset.index) - 1);
        setRoute({ name:'study', lessonId:actionEl.dataset.lesson, index }, { replace:true, scroll:true });
        break;
      }
      case 'study-next': {
        const lessonId = actionEl.dataset.lesson;
        const index = Number(actionEl.dataset.index);
        const lesson = lessonMap.get(lessonId);
        markStudied(lessonId, lesson.items[index].id);
        if (index % 5 === 4 || index >= lesson.items.length - 1) {
          startQuiz(lessonId, Math.floor(index / 5));
        } else {
          setRoute({ name:'study', lessonId, index:index + 1 }, { replace:true, scroll:true });
        }
        break;
      }
      case 'toggle-studied': {
        const stat = getLessonStat(actionEl.dataset.lesson);
        const id = actionEl.dataset.id;
        stat.studied = stat.studied.includes(id) ? stat.studied.filter(x => x !== id) : [...stat.studied, id];
        saveState();
        renderStudy(actionEl.dataset.lesson, viewState.route.index);
        break;
      }
      case 'favorite-study':
      case 'favorite-item':
      case 'favorite-modal':
        toggleFavorite(actionEl.dataset.id);
        if (action === 'favorite-modal') openItemModal(actionEl.dataset.id);
        else if (viewState.route.name === 'wordbook') updateWordbookList();
        else if (viewState.route.name === 'review') renderReview();
        else render();
        break;
      case 'open-item': openItemModal(actionEl.dataset.id); break;
      case 'speak-item': speakText(itemMap.get(actionEl.dataset.id)?.jp || ''); break;
      case 'speak-item-slow': speakText(itemMap.get(actionEl.dataset.id)?.jp || '', true); break;
      case 'speak-example': speakText(itemMap.get(actionEl.dataset.id)?.example.jp || ''); break;
      case 'speak-short': { const it=itemMap.get(actionEl.dataset.id); const s=it ? sentenceList(it)[Number(actionEl.dataset.index||0)] : null; if(s) speakText(s.jp); break; }
      case 'speak-application': speakText(actionEl.dataset.text || '', actionEl.dataset.slow === '1', true); break;
      case 'speak-static': speakText(actionEl.dataset.text || ''); break;
      case 'show-tool-character': {
        const tool=TOOL_COLLECTION.find(item=>item.id===actionEl.dataset.tool);
        if(!tool||!isToolArtReady(tool)||!state.toolCollection.unlocked.includes(tool.id)||state.toolCollection.reveal===tool.id) break;
        const dialog=document.createElement('dialog');
        dialog.className='tool-character-detail';
        dialog.setAttribute('aria-label',tool.nameZh+'・'+tool.brand);
        dialog.innerHTML=`<form method="dialog"><button class="button secondary small" aria-label="關閉角色">關閉 ×</button></form>${toolIcon(tool.type)}<h3>${escapeHTML(tool.brand)}｜${escapeHTML(tool.nameZh)}</h3><strong lang="ja">${escapeHTML(tool.nameJa)}</strong><p>你好！我是${escapeHTML(tool.nameZh)}角色。${escapeHTML(tool.note)}</p>`;
        modalRoot.appendChild(dialog);
        dialog.addEventListener('close',()=>{dialog.remove();actionEl.focus();},{once:true});
        dialog.showModal();
        break;
      }
      case 'speak-tool': {
        const tool = TOOL_COLLECTION.find(item => item.id === actionEl.dataset.tool);
        const unlocked = tool && toolCollectionSummary().unlocked.some(item => item.id === tool.id);
        if (unlocked) speakText(tool.nameJa);
        break;
      }
      case 'dictionary-filter':
        viewState.dictionaryCategory = actionEl.dataset.category || 'all';
        renderDictionary();
        break;
      case 'search-dictionary-from-vocab': {
        const input = $('#vocabDictionarySearch', modalRoot);
        viewState.dictionaryQuery = input ? input.value : '';
        viewState.dictionaryCategory = 'all';
        closeModal();
        setRoute({ name:'dictionary' });
        break;
      }
      case 'global-search-dictionary':
        viewState.dictionaryQuery = actionEl.dataset.query || '';
        viewState.dictionaryCategory = 'all';
        closeModal();
        setRoute({ name:'dictionary' });
        break;
      case 'open-daily-company':
        setRoute({ name:'food-machinery', makerId:actionEl.dataset.maker || null });
        break;
      case 'jump-to-lessons':
        $('#lessonList')?.scrollIntoView({ behavior:'smooth', block:'start' });
        break;
      case 'open-toolbox': openToolboxModal(); break;
      case 'gacha-draw': drawToolGacha(); break;
      case 'gacha-reveal': revealToolGacha(); break;
      case 'open-word-goal': openWordGoalModal(); break;
      case 'open-vocab-library': openVocabularyLibraryModal(actionEl.dataset.book || ''); break;
      case 'open-vocab-unit': openVocabularyUnit(actionEl.dataset.unit); break;
      case 'open-vocab-review': openVocabularyUnit(actionEl.dataset.unit); break;
      case 'toggle-vocab-studied': { const unitId=actionEl.dataset.unit; const stat=getVocabStat(unitId); const id=actionEl.dataset.id; stat.studied=stat.studied.includes(id)?stat.studied.filter(x=>x!==id):[...stat.studied,id]; saveState(); openVocabularyUnit(unitId); break; }
      case 'start-vocab-quiz': startVocabQuiz(actionEl.dataset.unit); break;
      case 'vocab-quiz-answer': answerVocabQuiz(Number(actionEl.dataset.index)); break;
      case 'vocab-quiz-next': nextVocabQuiz(); break;
      case 'vocab-quiz-listen': { const qz=viewState.vocabQuiz; const unit=qz?vocabUnitMap.get(qz.unitId):null; const q=qz?qz.questions[qz.index]:null; const item=q&&unit?unit.items.find(x=>x.id===q.itemId):null; if(item)speakText(item.audioJp||item.jp); break; }
      case 'retry-vocab-quiz': startVocabQuiz(actionEl.dataset.unit); break;
      case 'quit-vocab-quiz': if(confirm('要離開目前的單字測驗嗎？尚未完成的成績不會保存。')){viewState.vocabQuiz=null; openVocabularyLibraryModal();} break;
      case 'open-quick-japanese': openQuickJapaneseModal(); break;
      case 'open-quick-card': openQuickPhraseCard(actionEl.dataset.card); break;
      case 'open-quick-review': openQuickPhraseCard(actionEl.dataset.card); break;
      case 'start-quick-quiz': startQuickPhraseQuiz(actionEl.dataset.card); break;
      case 'quick-quiz-answer': answerQuickPhraseQuiz(Number(actionEl.dataset.index)); break;
      case 'quick-quiz-next': nextQuickPhraseQuiz(); break;
      case 'quick-quiz-listen': { const session=viewState.quickQuiz; const card=session?(DATA.quickPhraseCards||[]).find(item=>item.id===session.cardId):null; const question=session?session.questions[session.index]:null; const item=question&&card?card.items.find(candidate=>candidate.id===question.itemId):null; if(item)speakText(item.jp); break; }
      case 'quit-quick-quiz': if(confirm('要離開目前的小測驗嗎？尚未完成的成績不會保存。')){viewState.quickQuiz=null;closeModal();} break;
      case 'toggle-quick-complete': { const id=actionEl.dataset.card; state.quickPhraseDone=Array.isArray(state.quickPhraseDone)?state.quickPhraseDone:[]; state.quickPhraseDone=state.quickPhraseDone.includes(id)?state.quickPhraseDone.filter(x=>x!==id):[...state.quickPhraseDone,id]; saveState(); openQuickPhraseCard(id); toast(state.quickPhraseDone.includes(id)?'已標記完成':'已取消完成'); break; }
      case 'open-grammar-guide': openGrammarGuide(); break;
      case 'open-grammar-point': openGrammarPoint(actionEl.dataset.grammar, actionEl.dataset.source || ''); break;
      case 'start-grammar-quiz': startGrammarQuiz(actionEl.dataset.grammar, actionEl.dataset.mode); break;
      case 'grammar-quiz-answer': answerGrammarQuiz(Number(actionEl.dataset.index)); break;
      case 'grammar-quiz-next': nextGrammarQuiz(); break;
      case 'quit-grammar-quiz': if(confirm('要離開目前的文法練習嗎？尚未完成的成績不會保存。')){viewState.grammarQuiz=null;closeModal();} break;
      case 'toggle-display': {
        const key = actionEl.dataset.key;
        if (key in state.settings) {
          state.settings[key] = !state.settings[key];
          saveState();
          render();
        }
        break;
      }
      case 'start-quiz': startQuiz(actionEl.dataset.lesson, actionEl.dataset.session); break;
      case 'quit-quiz':
        if (confirm('要離開目前的測驗嗎？尚未完成的成績不會保存。')) {
          viewState.quiz = null;
          setRoute({ name:'home' });
        }
        break;
      case 'quiz-answer': answerQuiz(Number(actionEl.dataset.index)); break;
      case 'quiz-next': nextQuizQuestion(); break;
      case 'quiz-listen': {
        const q = viewState.quiz?.questions[viewState.quiz.index];
        if (q) speakText(itemMap.get(q.itemId).jp);
        break;
      }
      case 'retry-quiz': viewState.quiz = null; startQuiz(actionEl.dataset.lesson, actionEl.dataset.session); break;
      case 'continue-next-set':
        viewState.quiz = null;
        setRoute({ name:'study', lessonId:actionEl.dataset.lesson, index:Number(actionEl.dataset.session || 0) * 5 });
        break;
      case 'start-reading': startReadingDrill(); break;
      case 'reading-answer': answerReading(Number(actionEl.dataset.index)); break;
      case 'reading-next': nextReading(); break;
      case 'review-tab': viewState.reviewTab = actionEl.dataset.tab; renderReview(); break;
      case 'remove-review': removeFromReview(actionEl.dataset.id); renderReview(); toast('已記住；會依1・3・7・14・30天再次複習'); break;
      case 'remove-grammar-review': removeGrammarFromReview(actionEl.dataset.grammar); renderReview(); toast('已從文法複習中移除'); break;
      case 'remembered-modal': removeFromReview(actionEl.dataset.id); openItemModal(actionEl.dataset.id); toast('已標記為記住'); break;
      case 'test-voice': speakText('日本語を勉強します。'); break;
      case 'reset-progress':
        if (confirm('確定要清除所有學習進度、星星、錯題與收藏嗎？')) {
          try { localStorage.removeItem(KANA_STORAGE_KEY); } catch (error) { console.warn('Kana progress reset failed:', error); }
          try { window.JITSUYOUKanaNextTW?.resetProgress?.(); localStorage.removeItem(NEXT_KANA_STORAGE_KEY); } catch (error) { console.warn('Next kana progress reset failed:', error); }
          const retainedSettings = {...state.settings};
          state = clone(DEFAULT_STATE);
          state.settings = retainedSettings;
          saveState();
          closeModal();
          viewState.quiz = null;
          viewState.reading = null;
          viewState.vocabQuiz = viewState.quickQuiz = viewState.grammarQuiz = null;
          careerQuiz = interpSession = particleQuiz = null;
          careerTab = "phrases"; careerGroup = "all"; particleTab = "learn"; particleQuizMode = "10";
          homeToolNotice = null;
          setRoute({ name:'home' }, { replace:true });
          toast('學習紀錄已清除');
        }
        break;
    }
    if (['quiz-next','reading-next','career-quiz-next','particle-next'].includes(action)) {
      const selector={'quiz-next':'.quiz-card','reading-next':'.reading-card','career-quiz-next':'.career-quiz','particle-next':'.particle-panel'}[action];
      const panel=main.querySelector(selector);
      if(panel && window.matchMedia('(max-width: 760px)').matches) {
        const top=document.querySelector('.app-header')?.getBoundingClientRect().bottom || 0;
        const r=panel.getBoundingClientRect();
        if(r.top < top+4 || r.top > window.innerHeight*0.46) window.scrollBy({top:r.top-top-8,behavior:'instant'});
      }
    }
  });

  document.addEventListener('keydown', event => {
    const toolboxModal = $('#toolboxModal', modalRoot);
    if (!toolboxModal) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = $$('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', toolboxModal);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const title = $('#toolboxModalTitle', toolboxModal);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === title || !toolboxModal.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === title || !toolboxModal.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  });

  document.addEventListener('change', event => {
    const input = event.target.closest('[data-setting]');
    if (!input) return;
    const key = input.dataset.setting;
    if (key in state.settings) {
      state.settings[key] = input.checked;
      saveState();
    }
  });

  document.addEventListener('submit', event => {
    if(event.target.id==='careerProfileForm'){event.preventDefault();const d=new FormData(event.target);const name=String(d.get('nickname')||'').trim();const job=String(d.get('job')||'');if(!name||!CAREERS[job]){toast('請輸入暱稱並選擇工作類別。');return;}const level=String(d.get('level')||'basic');if(!CAREER_LEVELS[level])return;const old=profile?.job,oldLevel=profile?.level;profile={name,gender:String(d.get('gender')||'unspecified'),job,level};careerLevel=level;profileDraft=null;try{localStorage.setItem(PROFILE_KEY,JSON.stringify(profile));}catch(_){}if(old!==job||oldLevel!==level){careerQuiz=null;interpSession=null;careerTab='phrases';careerGroup='all';}closeModal();render();return;}
    const form = event.target.closest('[data-global-search-modal-form]');
    if (!form) return;
    event.preventDefault();
    openGlobalSearch($('input', form)?.value || '');
  });

  globalSearchForm?.addEventListener('submit', event => {
    event.preventDefault();
    openGlobalSearch(globalSearchInput?.value || '');
  });
  updateButton?.addEventListener('click', forceAppUpdate);
  settingsButton?.addEventListener('click', openSettings);
  window.addEventListener('online', updateNetworkBadge);
  window.addEventListener('offline', updateNetworkBadge);
  window.addEventListener('app-toast', event => toast(event.detail || ''));
  document.addEventListener('visibilitychange',refreshHomeCheer);
  window.addEventListener('pageshow',refreshHomeCheer);
  window.setInterval(refreshHomeCheer,30000);
  window.addEventListener('popstate', () => {
    viewState.route = routeFromHash();
    render();
  });

  if ('speechSynthesis' in window) {
    refreshVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }

  window.RadioUI?.init?.();
  updateNetworkBadge();
  viewState.route = routeFromHash();
  try { history.replaceState(viewState.route, '', routeToHash(viewState.route)); } catch (error) { location.hash = routeToHash(viewState.route); }
  render();
  if(!profile&&!$("#careerProfileForm")) openProfile(true);
})();
