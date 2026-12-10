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
  const coinRewardRoot=document.createElement('div');
  coinRewardRoot.className='ctfe-coin-reward-region';
  coinRewardRoot.setAttribute('role','status');
  coinRewardRoot.setAttribute('aria-atomic','true');
  toastRoot.after(coinRewardRoot);
  const coinNoticeDuration=7500;
  let coinTimer=0;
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
  const TOOL_SERIES_TWO = Object.freeze({"ctfe-series2-01":[1,"圓管咬合","收集舊水管接頭","M5 9h25v8H16v11h-6v41H4V26h6V14H5z M20 21h8v13h-8z"],"ctfe-series2-02":[2,"星孔對準","看星星","M7 12h7v47h24v7H7z M6 6l4-3 4 3 5 1-2 5v5l-7-3-6 3v-5L2 7z"],"ctfe-series2-03":[3,"不留夾痕","編織掛帶","M12 8a18 18 0 1 1 9 34v24h-8V38a16 16 0 0 0 12-25 11 11 0 1 0-13 17l-3 5a17 17 0 0 1 3-27z"],"ctfe-series2-04":[4,"大螺帽定位","收集六角螺帽","M14 5h15l7 10-5 12-6 3v21l8 5v9H9v-9l8-5V30L8 25 5 14z M15 12l-4 7 5 6h10l5-6-4-7z"],"ctfe-series2-05":[5,"狹處轉向","整理迷你模型","M17 5h5v29h6l4 8v19l-8 6H14l-7-6V42l5-8h5z"],"ctfe-series2-06":[6,"雙手均勻施力","保養手推車","M17 4h9v24h14v11H26v25h-9V39H2V28h15z"],"ctfe-series2-07":[7,"固定桌邊","做木製書架","M35 8H10L4 15v37l8 8h23v-7H14l-4-4V19l5-4h20z M22 37h6v26h-6z M15 64h21v4H15z"],"ctfe-series2-08":[8,"沿曲線剪裁","做金屬書籤","M16 6h11v11l-5 7 8 35-7 5-8-32-5 32-8-4 9-39 5-7z"],"ctfe-series2-09":[9,"管口剪平","拼裝小水道","M8 10h24l5 10-9 9-8 2 12 31-8 4-12-31-4 27-7-2 6-38h14l5-6H8z"],"ctfe-series2-10":[10,"薄板裝螺紋","修理收納盒","M17 5h7v12h5v14l10 32-9 3-10-30-9 30-9-3 10-32V17h5z"],"ctfe-series2-11":[11,"依端子選鉗口","分類端子","M9 6h8v9h7V6h8v20l-8 7 10 29-7 4-8-25-8 25-7-4 8-29-3-7z"],"ctfe-series2-12":[12,"木板對齊","拼木紋圖案","M3 9h38v6H3z M6 15h7v18h10v6H6z M33 15h7v25H23v-7h10z M27 40h10v15h-8z"],"ctfe-series2-13":[13,"通止判定","收集精密小零件","M12 3h13v20h8v28h-9v14H13V51H5V23h7z"],"ctfe-series2-14":[14,"圓筒量徑","記錄樹幹粗細","M9 20q13-17 25 0t-2 22q-11 11-24 0T9 20z M12 25q-10 10 1 15t17-3q4-9-2-13t-16 1z M23 39l16 18-4 5-20-19z"],"ctfe-series2-15":[15,"找準斜角","畫多邊形","M4 49h28v16H4z M21 51L36 8l6 3-16 43z"],"ctfe-series2-16":[16,"螺紋齒形配對","排列量片","M16 34L3 8l6-3 16 25V5h6l1 30 4-23 6 2-8 25-2 23q-9 11-19 0z"],"ctfe-series2-17":[17,"遠距對準","測量房間","M11 5h18l5 8v48l-5 6H10l-5-6V13z M16 0h7v6h-7z"],"ctfe-series2-18":[18,"旋轉角度讀取","做紙風車","M4 21a17 17 0 1 1 25 15l10 28-6 2-10-27-4 1v14h-7V38A17 17 0 0 1 4 21z"],"ctfe-series2-19":[19,"清修槽角","雕木印章","M14 4h14v26h-4v15h10v18H8V45h10V30h-4z"],"ctfe-series2-20":[20,"刨出薄木片","聞木材香氣","M2 38h12l5-23 12 2-6 21h11l6 7v11H2z M23 27l8-11 5 3-7 12z"],"ctfe-series2-21":[21,"穩定扶正絲攻","修復老螺帽","M2 23h14v-6h12v6h13v7H28v8h-4v24h-5V38h-3v-8H2z"],"ctfe-series2-22":[22,"平行劃線","做手工盒","M11 6h7v29h20v7H18v25h-7V42H3v-7h8z M29 42h5l-3 10z"],"ctfe-series2-23":[23,"孔邊修整","磨平壓克力角","M9 34h14v32H9z M14 22h6v14h-6z M16 8h16l5 7-4 10-6-2 3-8H16z"],"ctfe-series2-24":[24,"輕壓劃直線","拼彩色玻璃","M13 28h11v34h-3l-3 5-3-5h-2z M15 5h6l6 9-5 13h-8l-4-13z"],"ctfe-series2-25":[25,"螺絲深度一致","組裝模型牆","M3 11h31l7 6-3 11H27l-7 17 7 9v10H10V51l6-23H3z M0 15h7v6H0z"],"ctfe-series2-26":[26,"表面整平","打理金屬模型","M2 13a13 13 0 1 1 17 12l17 23-9 9-19-29A13 13 0 0 1 2 13z"],"ctfe-series2-27":[27,"曲線沿線切割","做木製拼圖","M12 9h19l9 13v21H27v12h8v6H6v-6h15V43H7V22z M15 14l-3 9h21l-5-9z"],"ctfe-series2-28":[28,"木邊修圓","做相框","M13 5h17l5 10v39H25v9h12v6H5v-6h12v-9H7V15z"],"ctfe-series2-29":[29,"角落吹拂","整理工作檯","M0 12h19l6-4h12l5 8v18l-8 3-6 14 6 6v9H15v-9l5-21-7-6H0z"],"ctfe-series2-30":[30,"均勻壓接","收藏接頭樣品","M9 5h19v7H16v12h12v-8h7v18H24l-5 14 9 8v10H7V55l6-22-4-4z"]});
  const GACHA_COST = 5; // Legacy reward units; this also governs saved draws and entitlement.
  const COINS_PER_REWARD_UNIT = 100;
  const coinNumberFormat = new Intl.NumberFormat('zh-TW');
  const coinDisplay = units => coinNumberFormat.format(units * COINS_PER_REWARD_UNIT);
  const WORKSHOP = window.CTFE_WORKSHOP;
  const TOOL_STUDIO=window.CTFE_TOOL_STUDIO_V106||{};
  const WORKSHOP_PROFILES=window.CTFE_WORKSHOP_PROFILE_V107||{};
  function studioPortrait(id,profile,workshop=false,compact=false){
    const family=workshop?'workshop-studio':'tool-studio';
    const variant=workshop?' workshop-portrait':' tool-character-studio';
    return `<span class="ctfe-portrait-plate${workshop?' is-workshop':''}"><img class="tool-character${variant}${compact?' compact':''}" src="assets/${family}/${id}.webp?v=1.0.108" alt="" aria-hidden="true" decoding="async">${profile.brand?`<span class="ctfe-maker-plaque" aria-hidden="true">${escapeHTML(profile.brand)}</span>`:''}</span>`;
  }
  function studioMakerLine(tool){
    const x=TOOL_STUDIO[tool.type];
    return x?.product?`<small class="tool-reference-maker">參考品牌：<a href="${escapeHTML(x.product)}" target="_blank" rel="noopener noreferrer">${escapeHTML(x.brand)}</a></small>`:'';
  }
  function studioProfile(tool){
    const x=TOOL_STUDIO[tool.type];
    if(!x)return '';
    return `<div class="tool-studio-profile"><strong class="tool-studio-name">${escapeHTML(x.nick)}</strong>${studioMakerLine(tool)}<dl class="ctfe-latest-tool-personality"><div><dt>出身地</dt><dd>${x.company?`<a href="${escapeHTML(x.company)}" target="_blank" rel="noopener noreferrer">${escapeHTML(x.city)}</a> <small>（角色設定，參考品牌總部）</small>`:escapeHTML(x.city)}</dd></div><div><dt>特技</dt><dd>${escapeHTML(x.skill)}</dd></div><div><dt>興趣</dt><dd>${escapeHTML(x.hobby)}</dd></div></dl></div>`;
  }
  const HIDDEN_COINS = new Set(['dictionary','writing','review','progress','toolbox']);
  const GACHA_STUDY_LABELS = Object.freeze({lesson:'情境會話',vocab:'單字',grammar:'文法',phrase:'短句',career:'職業日語',particle:'助詞',reading:'漢字讀音',kana:'假名整行書寫'});
  const TOOL_SERIES_THREE = Object.freeze({"ctfe-series3-01":[1,"雙手快轉","修理腳踏車","M1 5h33v8H22v35h4v10H11V48h4V13H1z"],"ctfe-series3-02":[2,"轉進窄角","解立體拼圖","M4 5h8v18h17v25h-8V31H4z M20 47h10v10H20z"],"ctfe-series3-03":[3,"直探深處","收集筆芯","M11 4h14v12h-4v32h7v11H8V48h7V16h-4z"],"ctfe-series3-04":[4,"轉彎傳力","摺紙","M5 3h13l6 12-4 12-8 6-8-9 5-9z M17 34l10-8 8 12-5 6 5 12-12 5-6-14z"],"ctfe-series3-05":[5,"取出斷螺絲","解繩結","M10 4h16v12l-3 3v7l4 3-5 5 4 5-6 5 3 6-7 9-6-9 5-7-5-4 6-7-6-3 5-7-5-4z"],"ctfe-series3-06":[6,"省力旋轉","玩陀螺","M3 6h22l8 8-7 11H17v24l-6 10H6V22H3z"],"ctfe-series3-07":[7,"精準扣環","串珠","M6 3h5l5 21h3L24 3h5l-3 27 8 25-8 4-8-22-8 22-8-4 7-25z"],"ctfe-series3-08":[8,"剪開束帶","整理工具櫃","M2 7l12-2 7 18 11-3 3 6-14 10 13 15-7 8-13-20-7 20-7-4 8-25z"],"ctfe-series3-09":[9,"弧口剪切","修理風箏","M6 5q13-6 17 8L13 24l8 3 7-16 6 4-3 16 7 22-8 4-10-18-9 18-8-4 7-22z"],"ctfe-series3-10":[10,"瞬間夾合","夾照片","M2 7l12-4 5 18L25 3l11 4-8 22 7 23-9 6-7-17-9 17-8-6 7-23z"],"ctfe-series3-11":[11,"固定邊角","做金工小物","M0 3h13v8H7v12h18V11h-7V3h17v28H24l8 24-8 4-9-24-6 21-8-3 7-23H0z"],"ctfe-series3-12":[12,"遠距撿螺絲","收集磁鐵","M6 5h21v15H6z M14 19h5v23h5v17H9V42h5z"],"ctfe-series3-13":[13,"看見微小位移","修理掛鐘","M18 2A16 16 0 0 1 22 34v17h-2v9h-4v-9h-2V34A16 16 0 0 1 18 2z"],"ctfe-series3-14":[14,"量出細微厚度","觀察硬幣","M18 3h13v9H18Q7 12 7 26t11 15h13v9H18Q0 50 0 26T18 3z M17 19h18v14H17z"],"ctfe-series3-15":[15,"直讀深度","量貝殼","M1 3h34v12H22v44H13V15H1z"],"ctfe-series3-16":[16,"氣泡找平","掛畫","M4 3h22l7 9v39l-7 8H4z M12 21h13v19H12z"],"ctfe-series3-17":[17,"隔空測溫","看天氣","M1 5h28l6 7v15H21l-2 17-9 14H2l5-31H1z"],"ctfe-series3-18":[18,"找出直角","排方塊","M2 3h10v43h23v12H2z"],"ctfe-series3-19":[19,"修順弧面","磨光小木件","M17 2l7 4v33h4v18H7V39h6V6z"],"ctfe-series3-20":[20,"柔和敲合","組木製玩具","M0 5l7-4h23l7 6v18l-7 4H23v30H13V29H7l-7-4z"],"ctfe-series3-21":[21,"準確找中心","畫圓","M8 3h19v11l-3 5v26l-7 13-6-13V19l-3-5z"],"ctfe-series3-22":[22,"定點滴油","照顧老機器","M1 33l11-7h10l6-19 7-4 3 6-7 5-3 12 7 8v21H1z"],"ctfe-series3-23":[23,"平整刮除","整理工作檯","M1 3h34v13l-10 10h-5v13h6v18H9V39h5V26H10L1 16z"],"ctfe-series3-24":[24,"等距畫線","畫設計草圖","M8 3h11v15h17v10H19v26l-7 5-4-8V28H0V18h8z"],"ctfe-series3-25":[25,"熱風收縮","做標籤","M1 7h28l8 8v13H21l-2 25-5 7H5l5-31H1z M29 12h8v11h-8z"],"ctfe-series3-26":[26,"快速打亮","擦亮金屬牌","M2 5h27l6 9-5 10H19v18h9l8 7v8H0v-8l9-7h3V24H2z"],"ctfe-series3-27":[27,"窄處微修","做小模型","M8 1h16l6 8-4 31-7 5v4h14v9H0v-9h12v-4l-7-5L2 10z"],"ctfe-series3-28":[28,"電動快轉","整理套筒架","M22 2q14 0 14 12l-9 10h-6L16 58H2l5-16 7-22q-5-14 8-18z"],"ctfe-series3-29":[29,"細部研磨","刻迷你印章","M12 1h13v9l-3 10h7v34l-6 6H9l-3-7V20h8l1-10h-3z"],"ctfe-series3-30":[30,"補足氣壓","騎單車","M1 25h20V10l6-7h9v6h-7l-2 5v13l7 5v23H1z"]});
  const TOOL_MILESTONES = Object.freeze([{"id":"ctfe-series3-01","section":"turn","brand":"CTFE 原創","nameZh":"T 型套筒扳手","nameJa":"T形ボックスレンチ","type":"ctfe-series3-01","note":"用雙手轉動 T 形握把，快速旋轉螺帽。","achievement":"firstKana","target":1,"condition":"試做一次あ行／ア行練習","unit":"次"},{"id":"ctfe-series3-02","section":"turn","brand":"CTFE 原創","nameZh":"偏位起子","nameJa":"オフセットドライバー","type":"ctfe-series3-02","note":"彎折的桿身能轉動窄處的螺絲。","achievement":"firstRadio","target":1,"condition":"第一次收聽日語廣播 10 秒","unit":"次"},{"id":"ctfe-series3-03","section":"turn","brand":"CTFE 原創","nameZh":"套筒延長桿","nameJa":"エクステンションバー","type":"ctfe-series3-03","note":"延伸棘輪扳手的長度，方便轉動深處的螺栓。","achievement":"visitStreak","target":3,"condition":"連續 3 天開啟 CTFE","unit":"天"},{"id":"ctfe-series3-04","section":"turn","brand":"CTFE 原創","nameZh":"萬向接頭","nameJa":"ユニバーサルジョイント","type":"ctfe-series3-04","note":"連接扳手與套筒，在有角度的位置轉動螺栓。","achievement":"visitStreak","target":7,"condition":"連續 7 天開啟 CTFE","unit":"天"},{"id":"ctfe-series3-05","section":"turn","brand":"CTFE 原創","nameZh":"螺絲取出器","nameJa":"エキストラクター","type":"ctfe-series3-05","note":"協助取出斷在孔內的螺絲。","achievement":"visitStreak","target":14,"condition":"連續 14 天開啟 CTFE","unit":"天"},{"id":"ctfe-series3-06","section":"turn","brand":"CTFE 原創","nameZh":"快速旋鈕扳手","nameJa":"スピンナーハンドル","type":"ctfe-series3-06","note":"在手部容易施力的位置轉動套筒。","achievement":"visitStreak","target":30,"condition":"連續 30 天開啟 CTFE","unit":"天"},{"id":"ctfe-series3-07","section":"grip","brand":"CTFE 原創","nameZh":"扣環鉗","nameJa":"スナップリングプライヤー","type":"ctfe-series3-07","note":"夾住扣環兩端的小孔，方便裝卸扣環。","achievement":"studySessions","target":3,"condition":"完成 3 次學習練習","unit":"次"},{"id":"ctfe-series3-08","section":"grip","brand":"CTFE 原創","nameZh":"手動鋼帶剪","nameJa":"帯鉄カッター","type":"ctfe-series3-08","note":"剪開固定包裝的薄鋼帶。","achievement":"studySessions","target":10,"condition":"完成 10 次學習練習","unit":"次"},{"id":"ctfe-series3-09","section":"grip","brand":"CTFE 原創","nameZh":"鋼絲剪","nameJa":"ワイヤーロープカッター","type":"ctfe-series3-09","note":"用弧形刀口剪斷鋼索。","achievement":"studySessions","target":20,"condition":"完成 20 次學習練習","unit":"次"},{"id":"ctfe-series3-10","section":"grip","brand":"CTFE 原創","nameZh":"彈簧夾","nameJa":"スプリングクランプ","type":"ctfe-series3-10","note":"靠彈簧快速固定薄片或小物。","achievement":"studySessions","target":25,"condition":"完成 25 次學習練習","unit":"次"},{"id":"ctfe-series3-11","section":"grip","brand":"CTFE 原創","nameZh":"焊接定位鉗","nameJa":"溶接用グリッププライヤー","type":"ctfe-series3-11","note":"把兩塊材料暫時夾在一起，方便對齊。","achievement":"studySessions","target":30,"condition":"完成 30 次學習練習","unit":"次"},{"id":"ctfe-series3-12","section":"grip","brand":"CTFE 原創","nameZh":"磁性拾取棒","nameJa":"マグネットピックアップツール","type":"ctfe-series3-12","note":"用磁鐵取回掉在狹窄處的螺絲。","achievement":"studySessions","target":35,"condition":"完成 35 次學習練習","unit":"次"},{"id":"ctfe-series3-13","section":"measure","brand":"CTFE 原創","nameZh":"百分錶","nameJa":"ダイヤルゲージ","type":"ctfe-series3-13","note":"用指針顯示很小的位移變化。","achievement":"studySessions","target":40,"condition":"完成 40 次學習練習","unit":"次"},{"id":"ctfe-series3-14","section":"measure","brand":"CTFE 原創","nameZh":"外徑分厘卡","nameJa":"外側マイクロメーター","type":"ctfe-series3-14","note":"量測零件外徑或薄板厚度。","achievement":"studySessions","target":45,"condition":"完成 45 次學習練習","unit":"次"},{"id":"ctfe-series3-15","section":"measure","brand":"CTFE 原創","nameZh":"深度尺","nameJa":"デプスゲージ","type":"ctfe-series3-15","note":"量孔、槽或台階的深度。","achievement":"studySessions","target":50,"condition":"完成 50 次學習練習","unit":"次"},{"id":"ctfe-series3-16","section":"measure","brand":"CTFE 原創","nameZh":"水平尺","nameJa":"水平器","type":"ctfe-series3-16","note":"看氣泡的位置，確認表面是否水平。","achievement":"studySessions","target":60,"condition":"完成 60 次學習練習","unit":"次"},{"id":"ctfe-series3-17","section":"measure","brand":"CTFE 原創","nameZh":"紅外線測溫槍","nameJa":"赤外線温度計","type":"ctfe-series3-17","note":"不碰到物件，也能量到表面溫度。","achievement":"studySessions","target":70,"condition":"完成 70 次學習練習","unit":"次"},{"id":"ctfe-series3-18","section":"measure","brand":"CTFE 原創","nameZh":"直角尺","nameJa":"スコヤ","type":"ctfe-series3-18","note":"確認兩個表面是否形成直角。","achievement":"studySessions","target":80,"condition":"完成 80 次學習練習","unit":"次"},{"id":"ctfe-series3-19","section":"repair","brand":"CTFE 原創","nameZh":"圓銼","nameJa":"丸やすり","type":"ctfe-series3-19","note":"修整圓孔或內側弧面。","achievement":"studySessions","target":90,"condition":"完成 90 次學習練習","unit":"次"},{"id":"ctfe-series3-20","section":"repair","brand":"CTFE 原創","nameZh":"橡膠槌","nameJa":"ゴムハンマー","type":"ctfe-series3-20","note":"敲擊時較不容易在零件表面留下痕跡。","achievement":"studySessions","target":100,"condition":"完成 100 次學習練習","unit":"次"},{"id":"ctfe-series3-21","section":"repair","brand":"CTFE 原創","nameZh":"中心沖","nameJa":"センターポンチ","type":"ctfe-series3-21","note":"在需要鑽孔的位置打上小凹點。","achievement":"studySessions","target":115,"condition":"完成 115 次學習練習","unit":"次"},{"id":"ctfe-series3-22","section":"repair","brand":"CTFE 原創","nameZh":"注油壺","nameJa":"オイラー","type":"ctfe-series3-22","note":"把少量潤滑油滴在需要的位置。","achievement":"studySessions","target":130,"condition":"完成 130 次學習練習","unit":"次"},{"id":"ctfe-series3-23","section":"repair","brand":"CTFE 原創","nameZh":"刮刀","nameJa":"スクレーパー","type":"ctfe-series3-23","note":"刮除表面殘膠或鬆動的塗料。","achievement":"studySessions","target":145,"condition":"完成 145 次學習練習","unit":"次"},{"id":"ctfe-series3-24","section":"repair","brand":"CTFE 原創","nameZh":"游標畫線規","nameJa":"けがきゲージ","type":"ctfe-series3-24","note":"依照刻度設定距離，沿材料邊緣劃線。","achievement":"studySessions","target":160,"condition":"完成 160 次學習練習","unit":"次"},{"id":"ctfe-series3-25","section":"power","brand":"CTFE 原創","nameZh":"熱風槍","nameJa":"ヒートガン","type":"ctfe-series3-25","note":"用熱風吹縮熱縮管或軟化材料。","achievement":"studySessions","target":180,"condition":"完成 180 次學習練習","unit":"次"},{"id":"ctfe-series3-26","section":"power","brand":"CTFE 原創","nameZh":"電動拋光機","nameJa":"ポリッシャー","type":"ctfe-series3-26","note":"搭配拋光墊整理表面。","achievement":"studySessions","target":200,"condition":"完成 200 次學習練習","unit":"次"},{"id":"ctfe-series3-27","section":"power","brand":"CTFE 原創","nameZh":"多功能震動工具","nameJa":"マルチツール","type":"ctfe-series3-27","note":"更換配件後，可在窄處切割或打磨。","achievement":"studySessions","target":225,"condition":"完成 225 次學習練習","unit":"次"},{"id":"ctfe-series3-28","section":"power","brand":"CTFE 原創","nameZh":"充電式棘輪扳手","nameJa":"充電式ラチェットレンチ","type":"ctfe-series3-28","note":"以電動方式旋轉套筒，方便在狹窄空間操作。","achievement":"studySessions","target":250,"condition":"完成 250 次學習練習","unit":"次"},{"id":"ctfe-series3-29","section":"power","brand":"CTFE 原創","nameZh":"電動刻磨機","nameJa":"ハンドグラインダー","type":"ctfe-series3-29","note":"以小型磨頭修整細部或去除毛邊。","achievement":"firstUpdate","target":1,"condition":"首次手動完成新版更新","unit":"次"},{"id":"ctfe-series3-30","section":"power","brand":"CTFE 原創","nameZh":"電動打氣機","nameJa":"充電式空気入れ","type":"ctfe-series3-30","note":"為輪胎或球類打氣。","achievement":"studySessions","target":300,"condition":"完成 300 次學習練習","unit":"次"}]);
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
    {"id": "achievement-tool-30", "section": "power", "brand": "Makita", "nameZh": "充電式吸塵器", "nameJa": "充電式クリーナー", "type": "extra-30", "note": "清理工作區域的粉塵與碎屑。", "achievement": "industrialPro", "target": 10, "condition": "機械技術專業課程答對", "unit": "項"},
    {"id":"ctfe-series2-01","section":"turn","brand":"CTFE 原創","nameZh":"管鉗","nameJa":"パイプレンチ","type":"ctfe-series2-01","note":"夾住圓管後轉動，常用於金屬管接頭。","achievement":"office-basic","target":10,"condition":"辦公室・初級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-02","section":"turn","brand":"CTFE 原創","nameZh":"星形扳手","nameJa":"トルクスレンチ","type":"ctfe-series2-02","note":"轉動有六瓣星形凹槽的螺絲。","achievement":"office-basic","target":25,"condition":"辦公室・初級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-03","section":"turn","brand":"CTFE 原創","nameZh":"張力帶式扳手","nameJa":"ベルトレンチ","type":"ctfe-series2-03","note":"用帶子包住圓形零件，避免金屬夾爪刮傷表面。","achievement":"office-basic","target":45,"condition":"辦公室・初級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-04","section":"turn","brand":"CTFE 原創","nameZh":"敲擊梅花扳手","nameJa":"打撃めがねレンチ","type":"ctfe-series2-04","note":"厚實的尾端用來承受敲擊，適用於大型螺帽。","achievement":"industrial-basic","target":10,"condition":"機械技術・初級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-05","section":"turn","brand":"CTFE 原創","nameZh":"手轉螺絲起子","nameJa":"スタビードライバー","type":"ctfe-series2-05","note":"短柄設計，能在手放不開的空間轉動螺絲。","achievement":"industrial-basic","target":25,"condition":"機械技術・初級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-06","section":"turn","brand":"CTFE 原創","nameZh":"交叉套筒扳手","nameJa":"クロスレンチ","type":"ctfe-series2-06","note":"十字形四端有不同尺寸的套筒，可用雙手轉動。","achievement":"industrial-basic","target":45,"condition":"機械技術・初級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-07","section":"grip","brand":"CTFE 原創","nameZh":"C 型夾","nameJa":"Cクランプ","type":"ctfe-series2-07","note":"把工件夾在工作檯上，讓加工時的位置不易移動。","achievement":"office-middle","target":10,"condition":"辦公室・中級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-08","section":"grip","brand":"CTFE 原創","nameZh":"斜口剪","nameJa":"金属用ニブラー","type":"ctfe-series2-08","note":"逐次剪去小片金屬，方便在薄板上修出曲線。","achievement":"office-middle","target":25,"condition":"辦公室・中級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-09","section":"grip","brand":"CTFE 原創","nameZh":"PVC 管剪","nameJa":"塩ビ管カッター","type":"ctfe-series2-09","note":"棘輪逐步推動刀刃，用來剪斷塑膠管。","achievement":"office-middle","target":45,"condition":"辦公室・中級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-10","section":"grip","brand":"CTFE 原創","nameZh":"拉鉚螺母槍","nameJa":"ハンドナッター","type":"ctfe-series2-10","note":"讓鉚螺母固定在薄板上，薄板也能鎖上螺絲。","achievement":"industrial-middle","target":10,"condition":"機械技術・中級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-11","section":"grip","brand":"CTFE 原創","nameZh":"端子壓接鉗","nameJa":"圧着ペンチ","type":"ctfe-series2-11","note":"把端子壓緊在導線上，使接頭不易鬆脫。","achievement":"industrial-middle","target":25,"condition":"機械技術・中級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-12","section":"grip","brand":"CTFE 原創","nameZh":"木工快夾","nameJa":"バークランプ","type":"ctfe-series2-12","note":"沿著長桿移動夾口，把木板暫時夾在一起。","achievement":"industrial-middle","target":45,"condition":"機械技術・中級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-13","section":"measure","brand":"CTFE 原創","nameZh":"塞規","nameJa":"栓ゲージ","type":"ctfe-series2-13","note":"用通端與止端確認孔徑是否落在要求範圍。","achievement":"office-advanced","target":10,"condition":"辦公室・上級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-14","section":"measure","brand":"CTFE 原創","nameZh":"鋼捲尺式圓周尺","nameJa":"パイテープ","type":"ctfe-series2-14","note":"繞住圓筒外側，直接讀取外徑。","achievement":"office-advanced","target":25,"condition":"辦公室・上級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-15","section":"measure","brand":"CTFE 原創","nameZh":"數位角度尺","nameJa":"デジタル角度計","type":"ctfe-series2-15","note":"讀出兩面之間的角度，適合檢查斜面。","achievement":"office-advanced","target":45,"condition":"辦公室・上級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-16","section":"measure","brand":"CTFE 原創","nameZh":"螺距規","nameJa":"ピッチゲージ","type":"ctfe-series2-16","note":"把有齒的量片貼上螺紋，用吻合的量片確認螺距。","achievement":"industrial-advanced","target":10,"condition":"機械技術・上級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-17","section":"measure","brand":"CTFE 原創","nameZh":"雷射測距儀","nameJa":"レーザー距離計","type":"ctfe-series2-17","note":"用雷射量出儀器到目標面的距離。","achievement":"industrial-advanced","target":25,"condition":"機械技術・上級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-18","section":"measure","brand":"CTFE 原創","nameZh":"扭力角度規","nameJa":"トルクアングルゲージ","type":"ctfe-series2-18","note":"在扳手轉動時量出旋轉角度。","achievement":"industrial-advanced","target":45,"condition":"機械技術・上級答對不同題目","unit":"題"},
    {"id":"ctfe-series2-19","section":"repair","brand":"CTFE 原創","nameZh":"木工鑿","nameJa":"木工のみ","type":"ctfe-series2-19","note":"沿木紋削除少量木料，可修整榫槽。","achievement":"office-pro","target":10,"condition":"辦公室・專業人才培訓答對不同題目","unit":"題"},
    {"id":"ctfe-series2-20","section":"repair","brand":"CTFE 原創","nameZh":"手鉋","nameJa":"かんな","type":"ctfe-series2-20","note":"薄薄地刨去木材表面，使它平整。","achievement":"office-pro","target":25,"condition":"辦公室・專業人才培訓答對不同題目","unit":"題"},
    {"id":"ctfe-series2-21","section":"repair","brand":"CTFE 原創","nameZh":"攻牙鉸手","nameJa":"タップハンドル","type":"ctfe-series2-21","note":"夾住絲攻，雙手轉動以加工內螺紋。","achievement":"office-pro","target":45,"condition":"辦公室・專業人才培訓答對不同題目","unit":"題"},
    {"id":"ctfe-series2-22","section":"repair","brand":"CTFE 原創","nameZh":"木工劃線器","nameJa":"毛引き","type":"ctfe-series2-22","note":"沿木板邊緣劃出一條等距的加工線。","achievement":"industrial-pro","target":10,"condition":"機械技術・專業人才培訓答對不同題目","unit":"題"},
    {"id":"ctfe-series2-23","section":"repair","brand":"CTFE 原創","nameZh":"去毛邊刀","nameJa":"バリ取り工具","type":"ctfe-series2-23","note":"去除鑽孔或切斷後邊緣突起的毛邊。","achievement":"industrial-pro","target":25,"condition":"機械技術・專業人才培訓答對不同題目","unit":"題"},
    {"id":"ctfe-series2-24","section":"repair","brand":"CTFE 原創","nameZh":"玻璃割刀","nameJa":"ガラス切り","type":"ctfe-series2-24","note":"在玻璃表面劃一道線，方便沿線分開。","achievement":"industrial-pro","target":45,"condition":"機械技術・專業人才培訓答對不同題目","unit":"題"},
    {"id":"ctfe-series2-25","section":"power","brand":"CTFE 原創","nameZh":"電動起子機（石膏板用）","nameJa":"ボード用スクリュードライバー","type":"ctfe-series2-25","note":"裝石膏板時使用，便於讓螺絲頭維持適當深度。","achievement":"office-all","target":70,"condition":"辦公室・全程度答對不同題目","unit":"題"},
    {"id":"ctfe-series2-26","section":"power","brand":"CTFE 原創","nameZh":"電動砂輪機","nameJa":"ディスクグラインダー","type":"ctfe-series2-26","note":"搭配適合的砂輪片研磨金屬表面。","achievement":"office-all","target":120,"condition":"辦公室・全程度答對不同題目","unit":"題"},
    {"id":"ctfe-series2-27","section":"power","brand":"CTFE 原創","nameZh":"電動線鋸機","nameJa":"ジグソー","type":"ctfe-series2-27","note":"用上下往復的鋸條，沿著材料上的曲線切割。","achievement":"office-all","target":180,"condition":"辦公室・全程度答對不同題目","unit":"題"},
    {"id":"ctfe-series2-28","section":"power","brand":"CTFE 原創","nameZh":"電動修邊機","nameJa":"トリマー","type":"ctfe-series2-28","note":"以旋轉刀具修整木板的邊緣，也能加工淺槽。","achievement":"industrial-all","target":70,"condition":"機械技術・全程度答對不同題目","unit":"題"},
    {"id":"ctfe-series2-29","section":"power","brand":"CTFE 原創","nameZh":"充電式鼓風機","nameJa":"充電式ブロワ","type":"ctfe-series2-29","note":"用風把工作檯上的灰塵或木屑吹離。","achievement":"industrial-all","target":120,"condition":"機械技術・全程度答對不同題目","unit":"題"},
    {"id":"ctfe-series2-30","section":"power","brand":"CTFE 原創","nameZh":"充電式壓接工具","nameJa":"充電式圧着工具","type":"ctfe-series2-30","note":"以電動機構壓合大型端子與導線。","achievement":"industrial-all","target":180,"condition":"機械技術・全程度答對不同題目","unit":"題"},
    ...TOOL_MILESTONES
  ]);

  const TOOL_CHARACTER_TYPES = new Set(["adjustable", "cablecutter", "caliper", "circularsaw", "combination", "cutter", "drill", "drillbit", "extra-01", "extra-02", "extra-03", "extra-04", "extra-05", "extra-06", "extra-07", "extra-08", "extra-09", "extra-10", "extra-11", "extra-12", "extra-13", "extra-14", "extra-15", "extra-16", "extra-17", "extra-18", "extra-19", "extra-20", "extra-21", "extra-22", "extra-23", "extra-24", "extra-25", "extra-26", "extra-27", "extra-28", "extra-29", "extra-30", "feeler", "hammer", "hex", "impact", "impact-makita", "longnose", "multimeter", "nailer", "nipper", "pipecutter", "pliers", "ratchet", "riveter", "ruler", "saw", "screwdriver", "solder", "spanner", "stripper", "tape", "toolbox", "torque"]);
  const isToolArtReady = tool => TOOL_CHARACTER_TYPES.has(tool.type) || Object.hasOwn(TOOL_SERIES_TWO,tool.type) || Object.hasOwn(TOOL_SERIES_THREE,tool.type);

  // Taiwan DGPA calendar and Tourism Administration festival dates:
  // https://www.dgpa.gov.tw/information?pid=12983&uid=2, https://www.tad.gov.tw/m1.aspx?sNo=0001020
  const FESTIVALS = [
    ['newyear','元旦','01-01'], ['spring','春節',[1,1],'02-06'], ['lantern','元宵節',[1,15],'02-20'],
    ['children','兒童節','04-04'], ['labor','勞動節','05-01'], ['mother','母親節','may-sunday'],
    ['dragon','端午節',[5,5],'06-09'], ['qixi','七夕',[7,7],'08-08'], ['moon','中秋節',[8,15],'09-15'],
    ['teacher','教師節','09-28'], ['october','雙十節','10-10'], ['winter','聖誕節','12-25']
  ].map(([id,title,date,verified])=>({id,title,date,verified}));
  const FESTIVAL_GIFTS = [
    ['newyear-rise','newyear','初日捲尺','初日の出の巻尺','tape','畫出第一道曙光','在山頂等日出','新的一年，從一小步開始。','sun','#8d4427','#ffd675'],
    ['newyear-time','newyear','跨年棘輪','年越しラチェット','ratchet','準時敲響倒數','收集老時鐘','三、二、一，新年快樂！','clock','#243c69','#ffdf88'],
    ['spring','spring','招福扳手','福を招くスパナ','spanner','送出好運紅包','逛年貨大街','新年快樂！把好運收進工具箱。','envelope','#922d2b','#ffd58b'],
    ['spring-lion','spring','舞獅鐵鎚','獅子舞のハンマー','hammer','敲出舞獅鼓點','跟著鼓聲練舞','鼓聲一響，好運就跟著來。','lion','#82242c','#fed779'],
    ['lantern-riddle','lantern','猜燈謎電鑽','なぞ解き提灯のドリル','drill','用光影出燈謎','沿街賞花燈','提一盞花燈，猜一道燈謎。','lantern','#775088','#ffe39d'],
    ['children-kit','children','玩具工具箱','おもちゃの工具箱','toolbox','把紙箱變成遊樂園','做迷你模型','今天想拿工具做什麼呢？','blocks','#326985','#f9b35d'],
    ['labor-mender','labor','維修職人扳手','整備職人のレンチ','adjustable','修好卡住的小機關','整理工作桌','辛苦了。今天也別忘了休息。','glove','#426654','#eec875'],
    ['mother-bloom','mother','花束尖嘴鉗','花束のラジオペンチ','longnose','把花枝排成圓形','寫手作卡片','把平常沒說出口的謝謝，放進花束裡。','flowers','#914461','#f9b6bd'],
    ['dragon-boat','dragon','龍舟螺絲起子','龍舟のドライバー','screwdriver','把划槳節奏帶到同一拍','練龍舟鼓','跟著鼓聲，一起把龍舟划過終點。','boat','#176c67','#f6d473'],
    ['dragon-zongzi','dragon','綁粽工具鉗','ちまき結びのプライヤー','pliers','把粽繩打成不鬆的結','研究不同的粽子餡料','粽葉一拆開，就聞到端午的香氣。','zongzi','#476537','#d9c786'],
    ['qixi-stars','qixi','星橋六角扳手','星の橋の六角棒レンチ','hex','用星星接成一座橋','找夏夜的星座','抬頭看看，今天的銀河就在那裡。','stars','#423664','#f6cf79'],
    ['moon','moon','賞月工作燈','月見のワークライト','extra-26','點亮賞月小徑','提燈賞月','中秋節快樂！今晚提著燈，一起去賞月。','moonlantern','#283f66','#f7d98b'],
    ['moon-rabbit','moon','月兔游標卡尺','月うさぎのノギス','caliper','把月餅切得一樣大','畫月亮的形狀','月亮圓了，月餅也分好了。','rabbit','#514370','#f5d28d'],
    ['teacher-note','teacher','老師的削筆美工刀','先生の鉛筆削りカッター','cutter','削好寫評語的鉛筆','收集學生的卡片','老師，謝謝您教我把難題想明白。','book','#654431','#f1c97d'],
    ['october-ribbon','october','雙十彩帶扭力扳手','双十節のリボンレンチ','torque','把彩帶拉到剛剛好','看遊行','今天的街頭，多了一點熱鬧的色彩。','ribbon','#294c77','#f6c886'],
    ['winter-star','winter','星光修飾鋸','星の飾りを作るノコギリ','saw','鋸出木星星','替小樹掛飾品','給寒冷的夜晚，留一點暖光。','tree','#27634d','#ffd479']
  ].map(([id,event,name,jp,art,skill,hobby,line,prop,ink,glow])=>({id,event,name,jp,art,skill,hobby,line,prop,ink,glow}));
  const FESTIVAL_MAKERS = Object.freeze({"newyear-rise":"TAJIMA","newyear-time":"Ko-ken","spring":"KTC","spring-lion":"OH","lantern-riddle":"Makita","children-kit":"KTC","labor-mender":"TOP","mother-bloom":"TSUNODA","dragon-boat":"VESSEL","dragon-zongzi":"ENGINEER","qixi-stars":"EIGHT","moon":"Makita","moon-rabbit":"Mitutoyo","teacher-note":"OLFA","october-ribbon":"TONE","winter-star":"Z-SAW"});

  const TEXT_SIZES = Object.freeze({normal:'標準', large:'較大', largest:'最大'});
  function appliedTextSize(value) { return Object.hasOwn(TEXT_SIZES,value) ? value : 'normal'; }
  function applyTextSize(value) { document.documentElement.dataset.textSize = appliedTextSize(value); }

  const DEFAULT_STATE = {
    lessonStats: {},
    review: [],
    reviewSchedule: {},
    favorites: [],
    activeLesson: 'L1',
    settings: {
      showReading: true,
      showRomajiHelp: false,
      showZhuyin: true,
      showZhuyinUpper: false,
      showChinese: true,
      textSize: 'normal',
      audioRate: 1,
      audioSlowRate: null,
      audioRateVersion: 2
    },
    kanaDone: [],
    quickPhraseDone: [],
    quickPhraseStats: {},
    grammarSeen: [],
    grammarStats: {},
    grammarReview: [],
    vocabStats: {},
    extraMastery: {career:{}, particles:[]},
    festivalGifts: [],
    workshop: [],
    hiddenCoins: [],
    manualUpdateClaims:[],
    careerCoinRewards: {items:[],scenes:[],mini:[],miniSets:[],tests:[]},
    gachaMilestones: {study:0,radio:false,update:false,visitDate:"",streak:0,bestStreak:0,studyDate:"",studyDays:0,firstModes:[]},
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
  applyTextSize(state.settings.textSize);
  const CAREERS={general:window.JP_GENERAL_V87,...Object.fromEntries(["office","industrial"].map(k=>[k,window.JP_CAREER_V11[k]]))};
  const industrialPhraseAliases=CAREERS.industrial.phraseAliases||{};
  const industrialLegacyCoinKeys=new Map(Object.entries(industrialPhraseAliases).map(([old,value])=>[japaneseTextKey(value),japaneseTextKey(old)]));
  const industrialStudy=state.extraMastery?.career?.industrial;
  if(Array.isArray(industrialStudy?.phrases))industrialStudy.phrases=[...new Set(industrialStudy.phrases.map(jp=>Object.hasOwn(industrialPhraseAliases,jp)?industrialPhraseAliases[jp]:jp))];
  // Keep the general course packaged, but do not offer it until enabled for release.
  const GENERAL_COURSE_ENABLED=false;
  const isSelectableCareer=job=>Object.hasOwn(CAREERS,job)&&(job!=='general'||GENERAL_COURSE_ENABLED);
  const availableCareers=Object.entries(CAREERS).filter(([job])=>isSelectableCareer(job));
  const generalLevels=()=>CAREERS.general.curriculum.levels;
  const generalCurriculum=CAREERS.general.curriculum;
  let generalAudience=generalCurriculum.defaultAudience;
  const generalAudienceMatch=e=>!e.audiences?.length||e.audiences.includes(generalCurriculum.defaultAudience)||e.audiences.includes(generalAudience);
  const generalAudiences=()=>[generalCurriculum.defaultAudience,...new Set(Object.values(window.JP_GENERAL_SCENES_V87).flat().flatMap(e=>e.audiences||[]).filter(k=>k!==generalCurriculum.defaultAudience&&Object.hasOwn(generalCurriculum.audiences,k)))];
  function generalAudiencePicker(){
    const options=generalAudiences();
    return options.length>1?`<div class="career-topic-picker"><label for="generalAudience">依使用情境選擇</label><select id="generalAudience" data-general-audience>${options.map(k=>`<option value="${escapeHTML(k)}" ${k===generalAudience?'selected':''}>${escapeHTML(generalCurriculum.audiences[k])}</option>`).join('')}</select></div>`:'';
  }
  const CAREER_LEVELS={basic:['初級','基本單字・簡短會話'],middle:['中級','日常工作・實務會話'],advanced:['上級','專業表達・進階敬語'],pro:['專業人才培訓','秘書口譯・機械技術實戰']};
  const LEVEL_LABEL=k=>CAREER_LEVELS[k]?.[0]||'全部';
  const PROFILE_KEY='japanese-tw-navi-profile-v1';
  let profile=null, profileDraft=null;
  try { const x=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null'); if(x&&typeof x.name==='string'&&['female','male','unspecified'].includes(x.gender)){if(isSelectableCareer(x.job))profile=x;else if(x.job==='sales'||x.job==='general')profileDraft={...x,job:'',level:CAREER_LEVELS[x.level]?x.level:'basic'};} } catch(_){}
  if(profile&&(!CAREER_LEVELS[profile.level]||(profile.job==='general'&&!generalLevels().includes(profile.level)))) profile.level='basic';
  let careerTab=profile?.job==='general'?'general-path':'phrases', careerQuiz=null, careerGroup='all', careerLevel=profile?.level||'basic';
  const careerRanks=['basic','middle','advanced','pro'];
  const isUpperLevel=level=>level==='advanced'||level==='pro';
  function zhuyinSettingKey(entryLevel) {
    const activeLevel=viewState.route?.name==='career'?careerLevel:profile?.level;
    return isUpperLevel(entryLevel)||isUpperLevel(activeLevel)?'showZhuyinUpper':'showZhuyin';
  }
  const showZhuyin=(entryLevel)=>Boolean(state.settings[zhuyinSettingKey(entryLevel)]);
  let applySettingsOnClose=false;

  const meetsCareerFloor=(itemLevel,floor)=>careerRanks.includes(itemLevel)&&(floor==='all'||careerRanks.indexOf(itemLevel)>=careerRanks.indexOf(floor));
  const CAREER_FLOOR_LABEL=level=>level==='all'?'全部程度':level==='pro'?LEVEL_LABEL(level):LEVEL_LABEL(level)+'以上';
  const careerPool=(c,k,level=careerLevel)=>{
    const length=e=>Array.from(e.jp.replace(/[、。！？?!\s]/g,'')).length;
    return c[k].filter(e=>meetsCareerFloor(e.level,level)&&(c!==CAREERS.general||generalAudienceMatch(e))).sort((a,b)=>careerRanks.indexOf(a.level)-careerRanks.indexOf(b.level)||(a.level==='basic'&&c!==CAREERS.general?length(a)-length(b):0));
  };
  const hasScenarioTraining=level=>profile?.job!=='general'&&['advanced','pro'].some(k=>meetsCareerFloor(k,level));
  const careerScenes=(job,level)=>careerRanks.filter(k=>meetsCareerFloor(k,level)).flatMap(k=>
    (job==='general'?(window.JP_GENERAL_SCENES_V87[k]||[]).filter(generalAudienceMatch):k==='pro'?window.JP_PRO_DIALOGUES_V16?.[job]||[]:window.JP_PRO_DIALOGUES_V16?.[k]?.[job]||[]).map(scene=>({...scene,level:k}))
  );
  const careerCountText=(c,level)=>`${careerPool(c,'phrases',level).length} 句會話・${careerPool(c,'words',level).length} 個單字`;
  function careerTrainingLink(label,detail,tab,scope='career'){
    return `<button class="button secondary" type="button" data-action="${scope==='home'?'career-from-home':'career-tab'}" data-tab="${tab}"><strong>${label}</strong><small>${detail}</small></button>`;
  }
  function careerTrainingSummary(c,level,scope='career'){
    const sceneCount=careerScenes(profile.job,level).length;
    return `<div class="career-training-links">
      ${careerTrainingLink('學會話',careerPool(c,'phrases',level).length+' 句', 'phrases',scope)}
      ${careerTrainingLink('學單字',careerPool(c,'words',level).length+' 個','words',scope)}
      ${sceneCount?careerTrainingLink(level==='pro'?'實戰對話':'情境對話',sceneCount+' 個情境','dialogue',scope):''}
      ${hasScenarioTraining(level)?careerTrainingLink('口譯練習','每組最多 10 題','interp',scope):careerTrainingLink(profile.job==='general'?'會話與單字測驗':'職業日語測驗','每組 10 題','quiz',scope)}
    </div>`;
  }
  function careerProfileHTML(){
    const c=profile&&CAREERS[profile.job];
    return `<section class="career-home"><div><small>MY JAPANESE · 我的學習</small><h2>${profile?`${escapeHTML(profile.name)}，您好！`:'設定我的學習'}</h2><p>${c?`目前課程：${c.title}｜${CAREER_FLOOR_LABEL(profile.level)}｜${c.desc}`:'選擇想學的日語課程。'}</p></div><button class="button secondary small" type="button" data-action="edit-profile">${profile?'變更設定':'開始設定'}</button><button class="button primary" type="button" data-action="career-from-home" data-tab="phrases">${c?c.title:'職業日語'} →</button></section>`;
  }
  function openProfile(first=false){
    const x=profile||profileDraft||{name:'',gender:'unspecified',job:'',level:'basic'};
    modalRoot.innerHTML=`<div class="modal-backdrop career-profile-backdrop"><section class="modal career-profile" role="dialog" aria-modal="true" aria-labelledby="careerProfileTitle" data-modal-panel><div class="career-profile-hero"><small>CTFE Japanese e-Learning</small><h2 id="careerProfileTitle">${first?'開始我的日語學習':'我的學習設定'}</h2><p>${profileDraft&&!profile?'請重新選擇課程。您的暱稱與日語程度已保留。':'選擇課程與日語程度'}</p></div><form id="careerProfileForm" class="modal-body"><label for="careerName">暱稱</label><input id="careerName" name="nickname" maxlength="32" placeholder="不限語言，例如 小美、さくら、Amy" value="${escapeHTML(x.name)}" required autocomplete="nickname"><fieldset><legend>性別（選填）</legend><div class="career-genders">${[['female','女性'],['male','男性'],['unspecified','不指定']].map(([k,v])=>`<label><input type="radio" name="gender" value="${k}" ${x.gender===k?'checked':''}> ${v}</label>`).join('')}</div></fieldset><fieldset><legend>學習課程</legend><div class="career-options">${availableCareers.map(([k,c])=>`<label class="career-option"><input type="radio" name="job" value="${k}" ${x.job===k?'checked':''} required><span><strong>${c.title}</strong><small>${c.desc}</small></span></label>`).join('')}</div></fieldset><fieldset><legend>日語程度</legend><div class="career-options">${Object.entries(CAREER_LEVELS).map(([k,v])=>`<label class="career-option" data-profile-level="${k}"><input type="radio" name="level" value="${k}" ${x.level===k?'checked':''} required><span><strong>${v[0]}</strong><small>${v[1]}</small></span></label>`).join('')}</div></fieldset><p class="career-note">設定只保存在此裝置，可隨時修改。</p><button class="button primary block" type="submit">${first?'開始學習':'儲存設定'}</button>${first?'':'<button class="button secondary block modal-close" type="button" data-action="close-modal">取消</button>'}</form></section></div>`;
    updateProfileLevels();
    document.body.style.overflow='hidden'; $('#app')?.setAttribute('inert','');
  }
  function updateProfileLevels(){
    const form=$('#careerProfileForm');
    if(!form)return;
    const general=form.querySelector('[name="job"]:checked')?.value==='general';
    for(const label of form.querySelectorAll('[data-profile-level]')){
      const input=label.querySelector('input');
      label.hidden=input.disabled=general&&!generalLevels().includes(input.value);
      if(input.disabled&&input.checked)form.querySelector('[name="level"][value="basic"]').checked=true;
      label.querySelector('small').textContent=general?({basic:'簡短日常會話',middle:'接待、旅行與臨場應對'}[input.value]||''):CAREER_LEVELS[input.value][1]+(input.value==='advanced'?'（辦公室另有日文秘書・口譯）':'');
    }
  }
  function careerItem(e,i,isWord){
    const glossary=e.tokens?.length?e.tokens:e.gloss;
    return `<article class="career-item"><small class="career-number">${String(i+1).padStart(2,'0')}</small><div><strong lang="ja">${learnerText(e)}</strong>${careerLevel!=='pro'&&e.level?`<small class="career-note"> ${LEVEL_LABEL(e.level)}</small>`:''}${state.settings.showRomajiHelp?`<small class="example-romaji">${escapeHTML(e.romaji)}</small>`:''}${renderZhuyinCue(e,isWord)}${state.settings.showChinese?`<p>${escapeHTML(e.zh)}</p>${e.note?`<small class="career-note">${escapeHTML(e.note)}</small>`:''}`:''}${isWord?(e.exampleJp?`<details class="application-details general-word-example"><summary>看例句</summary><p lang="ja">${learnerText({jp:e.exampleJp,reading:e.exampleReading,romaji:e.exampleRomaji})}</p>${state.settings.showChinese?`<p>${escapeHTML(e.exampleZh)}</p>`:''}</details>`:''):applicationAudio(e.jp)}${!isWord&&glossary?.length?`<details class="application-details"><summary>單字解析</summary>${applicationTokens(glossary)}</details>`:""}</div></article>`;
  }
  function masteryList(job,kind){return Array.isArray(state.extraMastery?.career?.[job]?.[kind])?state.extraMastery.career[job][kind]:[];}
  function recordExtraMastery(job,kind,key){
    const m=state.extraMastery||(state.extraMastery={career:{},particles:[]});
    const list=job?(m.career[job] ||= {}, m.career[job][kind] ||= []):m.particles;
    if(list.includes(key))return;
    const prior=gachaCoinBalance(state.toolCollection);
    list.push(key);saveState();checkMilestoneReward(true,prior);
  }
  function startCareerQuiz(){
    if(!profile)return;
    const c=CAREERS[profile.job];
    const make=(xs,n,kind)=>{const seen=new Set(masteryList(profile.job,kind));return shuffle([...new Map(xs.map(e=>[e.jp,e])).values()]).sort((a,b)=>Number(seen.has(a.jp))-Number(seen.has(b.jp))).slice(0,n).map(e=>({e,kind,options:shuffle([e.zh,...shuffle([...new Set(xs.filter(x=>x.zh!==e.zh).map(x=>x.zh))]).slice(0,3)])}));};
    const target=careerLevel;
    const quizItems=kind=>careerPool(c,kind).filter(e=>target==='all'||e.level===target);
    careerQuiz={qs:shuffle([...make(quizItems("words"),5,"words"),...make(quizItems("phrases"),5,"phrases")]),i:0,correct:0,selected:null}; careerTab='quiz'; renderCareer();
  }
  function renderCareerQuiz(){
    const q=careerQuiz;
    if(!q)return `<div class="career-quiz"><h2>${LEVEL_LABEL(careerLevel)}｜10 題${profile.job==='general'?'一般會話':'職業日語'}測驗</h2><p>本測驗只出${careerLevel==='all'?'各程度混合題':'「'+LEVEL_LABEL(careerLevel)+'」的題目'}。5 題單字＋5 題會話，選出正確的中文意思。</p><p>本程度首次答對 8 題以上，可獲得 300 枚扭蛋幣。</p><button class="button primary" data-action="career-quiz-start">開始測驗</button></div>`;
    if(q.i>=q.qs.length)return `<div class="career-quiz"><h2>測驗完成</h2><div class="particle-score">${q.correct} / ${q.qs.length}</div>${cheerResult(q,q.correct,q.qs.length)}<p>${q.correct>=8?'合格！':'再複習一次。'}</p><button class="button primary" data-action="career-quiz-start">再測一次</button> <button class="button secondary" data-action="open-toolbox">查看工具箱</button><p class="career-note">答對的新題目已計入學習點數。</p></div>`;
    const item=q.qs[q.i];
    return `<div class="career-quiz"><small>第 ${q.i+1} / ${q.qs.length} 題</small><h2 lang="ja">${learnerText(item.e,true)}</h2>${item.kind==='phrases'?applicationAudio(item.e.jp):''}<div class="career-quiz-options">${item.options.map((opt,i)=>`<button class="button secondary ${q.selected!==null&&opt===item.e.zh?'career-correct':q.selected===i?'career-wrong':''}" type="button" data-action="career-quiz-answer" data-option="${i}" ${q.selected!==null?'disabled':''}>${escapeHTML(opt)}</button>`).join('')}</div>${q.selected!==null?`<p role="status">${item.options[q.selected]===item.e.zh?'答對了！':'正確答案：'+escapeHTML(item.e.zh)}</p><p>${escapeHTML(item.e.note)}</p><button class="button primary" data-action="career-quiz-next">下一題 →</button>`:''}</div>`;
  }
  let interpMode='zh-ja', interpSession=null, interpGroupsDone=new Set();
  const interpPool=()=>[...new Map(careerPool(CAREERS[profile.job],'phrases').filter(x=>['advanced','pro'].includes(x.level)).map(x=>[x.jp,x])).values()];
  function startInterp(){
    const pool=interpPool();
    let available=pool.filter(e=>!interpGroupsDone.has(e.jp));
    if(!available.length){interpGroupsDone.clear();available=pool;}
    interpSession={items:shuffle([...available]).slice(0,10),i:0,revealed:false,known:0,missed:[]};
    renderCareer();
  }
  function renderInterp(){
    const q=interpSession;
    const modes=`<div class="career-levels interp-modes">${[['zh-ja','中文 → 日語'],['ja-zh','日語 → 中文']].map(([k,v])=>`<button type="button" class="button ${interpMode===k?'primary':'secondary'}" data-action="interp-mode" data-mode="${k}" aria-pressed="${interpMode===k}">${v}</button>`).join('')}</div>`;
    let body='';
    if(!q)body=`<p>${careerLevel==='pro'?'專業人才培訓':'上級與專業人才培訓'}共有 ${interpPool().length} 句可練習，每組最多 10 題。先口頭翻譯，再查看參考答案；意思相同的自然說法也可以。</p><button class="button primary block" data-action="interp-start">開始口譯練習</button>`;
    else if(q.i>=q.items.length)body=`<h2>練習完成</h2><p class="particle-score">${q.known} / ${q.items.length}</p>${cheerResult(q,q.known,q.items.length)}<p>已理解 ${q.known} 題・需複習 ${q.missed.length} 題</p>${q.missed.length?'<button class="button primary block" data-action="interp-retry">只複習不熟悉的題目</button>':''}<button class="button secondary block" data-action="interp-start">${interpPool().every(e=>interpGroupsDone.has(e.jp))?'從頭開始練習':'練習下一組'}</button>`;
    else {const e=q.items[q.i];body=`<small>第 ${q.i+1} / ${q.items.length} 題</small><h2 lang="${interpMode==='zh-ja'?'zh-Hant':'ja'}">${interpMode==='zh-ja'?escapeHTML(e.zh):learnerText(e,true)}</h2>${interpMode==='ja-zh'?applicationAudio(e.jp):''}<p class="career-note">先自己說出譯文，不必逐字翻譯。</p>${q.revealed?`<div class="interp-answer"><small>參考答案</small><h3 lang="${interpMode==='zh-ja'?'ja':'zh-Hant'}">${interpMode==='zh-ja'?learnerText(e,true):escapeHTML(e.zh)}</h3>${interpMode==='zh-ja'?applicationAudio(e.jp):''}<p>${escapeHTML(e.reading)}</p><p class="career-note">${escapeHTML(e.note)}</p>${e.tokens?.length?`<details class="application-details"><summary>單字解析</summary>${applicationTokens(e.tokens)}</details>`:''}</div><div class="interp-modes career-levels"><button class="button secondary" data-action="interp-rate" data-known="0">還不熟悉</button><button class="button primary" data-action="interp-rate" data-known="1">我會了</button></div>`:`<button class="button primary block" data-action="interp-reveal">顯示參考答案</button>`}`;}
    return `<section class="career-quiz interp-panel"><small>${escapeHTML(CAREERS[profile.job].title)}｜${careerLevel==='pro'?'專業人才培訓':'上級・專業人才培訓'}</small><h2>中日口譯練習</h2>${modes}${body}</section>`;
  }
  const generalUnitKey=(level,unit)=>level+'-'+unit.num;
  const generalUnitLabel=(level,unit)=>LEVEL_LABEL(level)+' '+unit.num+'｜'+unit.title;
  const generalUnitWords=new Map();
  for(const level of generalLevels()){
    const index=new Map((window.JP_GENERAL_SCENES_V87[level]||[]).flatMap(scene=>[[scene.id,scene.id],[scene.title,scene.id]]));
    for(const unit of generalCurriculum.paths[level]){
      const ids=new Set([...unit.ids,...(unit.practiceIds||[])]);
      for(const word of CAREERS.general.words.filter(word=>word.level===level&&ids.has(index.get(word.sceneId)||index.get(word.group))))generalUnitWords.set(word,generalUnitKey(level,unit));
    }
  }
  function renderGeneralPath(){
    const level=careerLevel==='middle'?'middle':'basic';
    const scenes=careerScenes('general',level).filter(scene=>scene.level===level);
    const byId=new Map(scenes.map(scene=>[scene.id,scene]));
    const paths=generalCurriculum.paths[level];
    const pathIds=new Set(paths.flatMap(unit=>[...unit.ids,...(unit.practiceIds||[])]));
    const sceneButton=scene=>`<button class="button secondary" type="button" data-action="general-path-scene" data-scene="${escapeHTML(scene.id)}"><span>${escapeHTML(scene.title)}</span></button>`;
    const extra=scenes.filter(scene=>!pathIds.has(scene.id));
    return `<section class="career-training general-learning-path"><div class="general-path-heading"><h2>${LEVEL_LABEL(level)}學習路線</h2><p>${level==='basic'?'從打招呼開始，練到能自己買票、問路、購物和點餐。':'從聯絡接待開始，練到能提出條件、改變計畫和處理旅途中的問題。'}</p><p>在臺灣接待訪客、自己去日本，兩種情境交錯練習。可照順序學，也可直接挑想練的場景。</p></div>
      <div class="general-path-grid">${paths.map(unit=>`<article class="career-quiz general-path-unit"><small>單元 ${unit.num}</small><h3>${escapeHTML(unit.title)}</h3><p>${escapeHTML(unit.goal)}</p><div class="general-path-scenes">${unit.ids.map(id=>byId.has(id)?sceneButton(byId.get(id)):'').join('')}</div>${(unit.practiceIds||[]).some(id=>byId.has(id))?`<details class="general-path-practice"><summary>情境加練（${unit.practiceIds.filter(id=>byId.has(id)).length}）</summary><div class="general-path-scenes">${unit.practiceIds.filter(id=>byId.has(id)).map(id=>sceneButton(byId.get(id))).join('')}</div></details>`:''}<button class="button secondary general-path-word-button" type="button" data-action="general-unit-words" data-group="${escapeHTML(generalUnitKey(level,unit))}">複習本單元單字</button></article>`).join('')}</div>
      ${extra.length?`<section><h3>其他情境</h3><div class="general-path-scenes">${extra.map(sceneButton).join('')}</div></section>`:''}
      <div class="general-path-review"><h3>練完了嗎？</h3><button class="button primary" data-action="career-tab" data-tab="quiz">做 ${LEVEL_LABEL(level)} 10 題測驗</button></div>
      </section>`;
  }
  let dialogueIndex=0, generalDialogueTopic='all';
  function renderProDialogue(){
    const allScenes=careerScenes(profile.job,careerLevel);
    const general=profile.job==='general';
    const topics=generalCurriculum.topics;
    const availableTopics=general?['all',...Object.keys(topics).filter(k=>allScenes.some(e=>e.topic===k))]:[];
    if(general&&!availableTopics.includes(generalDialogueTopic)){generalDialogueTopic='all';dialogueIndex=0;}
    const scenes=general&&generalDialogueTopic!=='all'?allScenes.filter(e=>e.topic===generalDialogueTopic):allScenes;
    const topicPicker=general?`<div class="career-topic-picker"><label for="generalDialogueTopic">選擇主題</label><select id="generalDialogueTopic" data-general-dialogue-topic>${availableTopics.map(k=>`<option value="${escapeHTML(k)}" ${generalDialogueTopic===k?'selected':''}>${escapeHTML(k==='all'?'全部主題':topics[k])}</option>`).join('')}</select></div>`:'';

    const scene=scenes[dialogueIndex]||scenes[0];
    if(!scene)return '<p class="career-note">目前沒有情境對話。</p>';
    activeSceneCoinKey=careerCoinSceneKey(profile.job,scene);
    const c=CAREERS[profile.job];
    const sceneItems=scene.turns.map(t=>t.ref?c.phrases.find(x=>x.jp===t.ref):t).filter(Boolean);
    const dialoguePractice=miniBlock('career-dialogue',sceneItems,'做 3 題對話小練習');
    const sceneOptions=careerRanks.map(k=>{
      const options=scenes.map((e,i)=>e.level===k?'<option value="'+i+'" '+(e===scene?'selected':'')+'>'+escapeHTML(e.title)+'</option>':'').join('');
      return options?'<optgroup label="'+LEVEL_LABEL(k)+'">'+options+'</optgroup>':'';
    }).join('');
    return `<section class="career-quiz pro-dialogue"><small>${CAREER_FLOOR_LABEL(careerLevel)}｜${scenes.length} 個情境</small>
      ${topicPicker}<div class="career-topic-picker"><label for="ctfeDialogueScene">選擇對話情境</label><select id="ctfeDialogueScene" data-career-scene>${sceneOptions}</select></div>
      <h2>${escapeHTML(scene.title)}</h2><small class="career-note">${LEVEL_LABEL(scene.level)}</small><p>${escapeHTML(scene.context)}</p>
      <p class="career-note">先聽，再試著回答。</p>
      ${scene.turns.map((t,i)=>{
        const e=t.ref?c.phrases.find(x=>x.jp===t.ref):t;
        if(!e?.jp)return '';
        const body=careerItem({...e,level:e.level||scene.level},i,false);
        const answer=typeof t.reply==='boolean'?t.reply:i%2===1;
        return `<div class="pro-turn"><small class="pro-role">${escapeHTML(t.role)}</small>${answer?`${t.hint&&state.settings.showChinese?`<p class="career-note">${escapeHTML(t.hint)}</p>`:''}<details class="application-details"><summary>試著回答，再看參考說法</summary>${body}</details>`:body}</div>`;
      }).join('')}
      ${dialoguePractice}
      <div class="ctfe-study-coins"><button type="button" class="button secondary small" data-action="career-coins-scene" ${state.careerCoinRewards.scenes.includes(activeSceneCoinKey)?'disabled':''}>${state.careerCoinRewards.scenes.includes(activeSceneCoinKey)?'✓ 已完成這段對話':'完成這段對話 · ＋200 枚'}</button></div>
      ${scene.tip?`<p class="career-note">${escapeHTML(scene.tip)}</p>`:''}${scene.source?`<a class="career-note" href="${escapeHTML(scene.source)}" target="_blank" rel="noopener noreferrer">參考：鐵路公司購票說明</a>`:''}</section>`;
  }
  function renderCareerRelated(c){
    const supplements=`<div class="lesson-grid">${c.lessons.map(id=>lessonMap.get(id)).filter(Boolean).map(l=>renderLessonCard(l,getLessonStat(l.id))).join('')}</div>
      <h3>補充單字集</h3><div class="career-links">${c.units.map(id=>vocabUnitMap.get(id)).filter(Boolean).map(u=>`<button class="button secondary" data-action="open-vocab-unit" data-unit="${u.unitId}">${escapeHTML(u.titleZh)} ›</button>`).join('')}</div>
      ${profile.job==='industrial'?'<button class="button secondary" data-action="open-vocab-library" data-book="VOCAB_WORK">全部工業工作單字 →</button>':''}`;
    return `<section class="career-training">
      <h2>${CAREER_FLOOR_LABEL(careerLevel)}｜職業練習</h2>${careerTrainingSummary(c,careerLevel)}
      ${careerLevel==='basic'||careerLevel==='all'?`<h3>通用會話與複習</h3>${supplements}`:''}
    </section>`;
  }
  function renderGeneralReference(){
    const examples=CAREERS.general.phrases.filter(e=>/午後三時に|片道一枚|四月八日|午後五時ごろ/.test(e.jp));
    return `<section class="career-training general-reference"><h2>數字・時間・日期</h2>
    <div class="career-items">${window.JP_GENERAL_REFERENCE_V87.map(([title,tip,items])=>`<details class="career-quiz"><summary><strong>${escapeHTML(title)}</strong></summary><p>${escapeHTML(tip)}</p><div class="general-reference-grid">${items.map(([text,reading])=>`<div lang="ja"><b>${escapeHTML(text)}</b><span>${escapeHTML(reading)}</span></div>`).join('')}</div></details>`).join('')}</div>
    <h3>整句練習</h3><div class="career-items">${examples.map((e,i)=>careerItem(e,i,false)).join('')}</div></section>`;
  }
  let generalKanjiSection='same';
  function renderGeneralKanji(){
    const sections=window.JP_GENERAL_KANJI_V88;
    const selected=sections.find(section=>section.id===generalKanjiSection)||sections[0];
    return `<section class="career-training general-reference"><h2>實用字詞・讀音</h2><div class="career-topic-picker"><label for="generalKanjiSection">選擇練習</label><select id="generalKanjiSection" data-general-kanji>${sections.map(({id,title,items})=>`<option value="${escapeHTML(id)}" ${id===selected.id?'selected':''}>${escapeHTML(title)}（${items.length}）</option>`).join('')}</select></div><p>${escapeHTML(selected.intro)}</p>
      <div class="career-items">${selected.items.map(e=>`<article class="career-quiz"><strong lang="ja">${escapeHTML(e.term)}</strong><details><summary>看讀音與例句</summary><p lang="ja"><b>${escapeHTML(e.reading)}</b></p>${state.settings.showChinese?`<p>${escapeHTML(e.meaning)}</p>`:''}<p lang="ja">${learnerText(e.example,true)}</p>${state.settings.showChinese?`<p>${escapeHTML(e.example.zh)}</p>`:''}${applicationAudio(e.example.jp)}</details></article>`).join('')}</div></section>`;
  }
  function renderGeneralParticles(){
    const prompts=[
      ['basic','この電車（　）京都まで行きますか？','は','詢問「這班車」要去哪裡，用「は」提出主題。'],
      ['basic','どの電車（　）京都に先に着きますか？','が','詢問「哪一班車」先到時，用「が」標示所問的主詞。'],
      ['basic','これを一つ（　）水を一つお願いします。','と','用「と」連接一起點的兩樣東西。'],
      ['basic','台北駅（　）会いましょう。','で','「で」標示會面發生的地點。'],
      ['middle','荷物が多いので、タクシー（　）行きませんか？','で','「で」標示交通方式。'],
      ['middle','明日の朝、田中さん（　）打ち合わせをします。','と','「と」也可以標示一起做事的對象。']
    ];
    return `<section class="career-training general-reference"><h2>助詞練習｜は・が・と・で</h2><p>先試著填空，再查看答案。</p><div class="career-items">${prompts.filter(([level])=>meetsCareerFloor(level,careerLevel)).map(([,jp,answer,note])=>`<article class="career-quiz"><p lang="ja">${escapeHTML(jp)}</p><details><summary>看答案</summary><strong lang="ja">${escapeHTML(jp.replace('（　）',answer))}</strong><p>${escapeHTML(note)}</p></details></article>`).join('')}</div></section>`;
  }
  function renderCareer(){
    careerPageCoinKeys=[];activeSceneCoinKey=null;
    if(!profile){main.innerHTML='<section class="page"><h1>職業日語</h1><button class="button primary" data-action="edit-profile">選擇工作類別</button></section>';openProfile(true);return;}
    const c=CAREERS[profile.job];
    const general=profile.job==='general';
    if(!general&&careerTab.startsWith('general-'))careerTab='phrases';
    const canInterp=hasScenarioTraining(careerLevel);
    const canDialogue=careerScenes(profile.job,careerLevel).length>0;
    if(careerTab==='interp'&&!canInterp){careerTab='phrases';interpSession=null;}
    if(careerTab==='dialogue'&&!canDialogue)careerTab='phrases';
    const items=["words","phrases"].includes(careerTab)?careerPool(c,careerTab):[];
    const unitWords=general&&careerTab==='words';
    const groupFor=e=>unitWords?(generalUnitWords.get(e)||'other'):e.group;
    const labels=new Map(generalLevels().flatMap(l=>generalCurriculum.paths[l].map(u=>[generalUnitKey(l,u),generalUnitLabel(l,u)])));
    const available=new Set(items.map(groupFor));
    const groups=unitWords?[...labels.keys(),'other'].filter(g=>available.has(g)):[...available];
    if(careerGroup!=='all'&&!groups.includes(careerGroup))careerGroup='all';
    const shown=careerGroup==='all'?items:items.filter(e=>groupFor(e)===careerGroup);
    const topicOptions=['all',...groups].map(g=>{
      const n=g==='all'?items.length:items.filter(e=>groupFor(e)===g).length;
      const label=g==='all'?(unitWords?'全部單元':'全部情境'):(unitWords?(labels.get(g)||'其他單字'):g);
      return '<option value="'+escapeHTML(g)+'" '+(careerGroup===g?'selected':'')+'>'+escapeHTML(label)+'（'+n+'）</option>';
    }).join('');
    const beginnerCount=profile.job==='industrial' && careerTab==='phrases' && (careerLevel==='basic'||careerLevel==='all') ? c.phrases.filter(e=>e.level==='basic').length : 0;
    const groupPicker=groups.length?`<div class="career-topic-picker"><label for="ctfeCareerTopic">${unitWords?'依單元選擇':'依情境選擇'}</label><select id="ctfeCareerTopic" data-career-topic>${topicOptions}</select></div><p class="career-note">顯示 ${shown.length} / ${items.length} 項</p>`:'';
    main.innerHTML=`<div class="page career-page"><div class="career-heading"><small>${general?'EVERYDAY JAPANESE · 一般會話':'WORK JAPANESE · 職業日語'}</small><h1>${c.title}</h1><p>${c.desc}</p><div class="ctfe-study-coins"><strong data-career-coin-balance>扭蛋幣 ${coinDisplay(gachaCoinBalance(state.toolCollection))} 枚</strong><button class="button secondary small" type="button" data-action="open-toolbox">開啟工具箱</button></div><button class="button secondary small" data-action="edit-profile">切換課程・預設程度</button></div><div class="career-levels" aria-label="選擇最低顯示程度"> ${(general?generalLevels():['basic','middle','advanced','pro','all']).map(k=>`<button class="button ${careerLevel===k?'primary':'secondary'}" type="button" data-action="career-level" data-level="${k}" aria-pressed="${careerLevel===k}">${general&&careerTab==='general-path'?LEVEL_LABEL(k):CAREER_FLOOR_LABEL(k)}</button>`).join('')}</div>${general?generalAudiencePicker():''}<p class="career-note" aria-live="polite">${general&&careerTab==='general-path'?LEVEL_LABEL(careerLevel)+'：'+careerScenes('general',careerLevel).filter(e=>e.level===careerLevel).length+' 個情境':CAREER_FLOOR_LABEL(careerLevel)+'：'+careerCountText(c,careerLevel)+(canDialogue?'・'+careerScenes(profile.job,careerLevel).length+' 個對話情境':'')}</p><nav class="career-tabs" aria-label="${general?'一般會話':'職業日語'}">${[...(general?[['general-path','學習路線']]:[]),['phrases','情境會話'],['words','常用單字'],['quiz','10題測驗'],['related',general?'數字・時間・日期':'相關課程'],...(general?[['general-kanji','實用字詞・讀音'],['general-particles','助詞練習']]:[]),...(canInterp?[['interp','口譯練習']]:[]),...(canDialogue?[['dialogue',careerLevel==='pro'?'實戰對話':'完整對話']]:[])].map(([k,v])=>`<button type="button" class="button ${careerTab===k?'primary':'secondary'}" data-action="career-tab" data-tab="${k}" aria-pressed="${careerTab===k}">${v}</button>`).join('')}</nav>${careerTab==='general-path'?renderGeneralPath():careerTab==='dialogue'?renderProDialogue():careerTab==='interp'?renderInterp():careerTab==='quiz'?renderCareerQuiz():careerTab==='general-kanji'?renderGeneralKanji():careerTab==='general-particles'?renderGeneralParticles():careerTab==='related'?(general?renderGeneralReference():renderCareerRelated(c)):` ${general&&careerTab==='words'?'<p>依單元複習單字。</p>':''}${beginnerCount?`<p class="career-note">初級 ${beginnerCount} 句 · 可依情境挑選</p>`:''}${groupPicker}${studyList('career',shown,(e,i)=>careerItem(e,i,careerTab==='words'),'career-items',true)}`}<button class="button secondary block" data-route="home">回到首頁・所有教材</button></div>`;
  }

  const CTFE_PAGE_SIZE=10;
  const listPositions=new Map(), miniPools=new Map();
  let miniReview=null, returnRoute=null;
  function pageFor(scope,rows){
    const total=rows.length, pages=Math.max(1,Math.ceil(total/CTFE_PAGE_SIZE));
    const index=Math.min(pages-1,Math.max(0,listPositions.get(scope)||0));
    listPositions.set(scope,index);
    const from=index*CTFE_PAGE_SIZE, current=rows.slice(from,from+CTFE_PAGE_SIZE);
    return {scope,total,pages,index,from,current};
  }
  function pager(page,place='top',practice=false){
    if(page.pages<2&&!practice)return '';
    const {scope,total,index,pages,from,current}=page;
    const button=(delta,label)=>`<button type="button" class="button secondary small" data-action="list-page" data-list="${escapeHTML(scope)}" data-step="${delta}" ${(delta<0?index===0:index+1>=pages)?'disabled':''}>${label}</button>`;
    const jump=pages>2&&place==='top'?`<select class="ctfe-page-jump" aria-label="跳到頁碼" data-jump-list="${escapeHTML(scope)}">${Array.from({length:pages},(_,i)=>`<option value="${i}" ${i===index?'selected':''}>第 ${i+1} 頁</option>`).join('')}</select>`:'';
    const next=pages>1?`${button(-1,'← 上一頁')}${jump}${button(1,'下一頁 →')}`:'';
    const review=practice&&place==='bottom'?`<button type="button" class="button primary small" data-action="mini-page-quiz" data-list="${escapeHTML(scope)}">做 3 題小練習</button>`:'';
    if(!next&&!review)return '';
    return `<nav class="ctfe-list-pager" data-pager="${escapeHTML(scope)}" data-pager-place="${place}" aria-label="${place==='top'?'清單上方翻頁':'清單下方翻頁'}">
      <span class="ctfe-page-count" tabindex="-1" aria-live="polite">第 ${index+1} / ${pages} 頁 · ${from+1}–${from+current.length} / ${total} 項</span><span class="ctfe-page-actions">${next}${review}</span></nav>`;
  }
  function studyList(scope,rows,renderRow,grid,practice=false){
    const page=pageFor(scope,rows);
    if(practice)miniPools.set(scope,miniItems(page.current));
    const enabled=practice&&new Set((miniPools.get(scope)||[]).map(e=>e.zh)).size>=3;
    let claim='';
    if(scope==='career'&&page.current.length){
      careerPageCoinKeys=page.current.map(e=>careerCoinItemKey(profile.job,careerTab,e));
      const known=new Set(state.careerCoinRewards.items);
      const added=new Set(careerPageCoinKeys.filter(k=>!known.has(k))).size;
      const count=state.careerCoinRewards.items.length;
      const current=2*(Math.floor((count+added)/5)-Math.floor(count/5));
      claim=`<div class="ctfe-study-coins"><button type="button" class="button secondary small" data-action="career-coins-page" ${added?'':'disabled'}>${added?'完成這頁學習':'✓ 已完成這頁學習'}</button><small>${added&&current?`這頁可獲得 ${coinDisplay(current)} 枚`:'每學完 5 個新項目送 200 枚'} · 已累積 ${count%5}/5</small></div>`;
    }
    return `${pager(page,'top')}<div class="${grid}">${page.current.map((e,i)=>renderRow(e,page.from+i)).join('')}</div>${claim}${pager(page,'bottom',enabled)}`;
  }
  function paginate(scope,delta){
    listPositions.set(scope,Math.max(0,(listPositions.get(scope)||0)+delta));
    if(scope==='career')renderCareer();
    else if(scope==='wordbook')updateWordbookList();
    else if(scope==='dictionary')updateDictionaryResults();
    else if(scope==='review' || scope==='review-grammar')renderReview();
    else if(scope==='home-lessons')renderHome();
    else if(scope==='lessons-modal')openGeneralLessonLibrary(generalLessonsReturnFocus);
    else if(scope==='grammar')openGrammarGuide();
    else if(scope.startsWith('unit:'))openVocabularyUnit(scope.slice(5));
    else if(scope.startsWith('book:'))openVocabularyLibraryModal(scope.slice(5));
    else if(scope.startsWith('phrase:'))openQuickPhraseCard(scope.slice(7));
    const p=document.querySelector(`[data-pager="${CSS.escape(scope)}"][data-pager-place="top"]`);
    if(p){p.scrollIntoView({block:'start',behavior:'instant'});p.querySelector('.ctfe-page-count')?.focus({preventScroll:true});}
  }
  function miniItems(rows){
    return rows.map(e=>e?.entry?{jp:e.entry.jp,zh:e.entry.zh_tw}:e?.exampleJp&&e.exampleZh&&!e.jp?{jp:e.exampleJp,zh:e.exampleZh}:e)
      .filter(e=>typeof e?.jp==='string'&&e.jp.trim()&&typeof e.zh==='string'&&e.zh.trim());
  }
  function miniBlock(scope,rows,label='做 3 題小練習'){
    const xs=miniItems(rows);
    if(new Set(xs.map(e=>e.zh)).size<3){miniPools.delete(scope);return '';}
    miniPools.set(scope,xs);
    return `<div class="ctfe-study-coins ctfe-inline-practice"><button type="button" class="button primary small" data-action="mini-page-quiz" data-list="${escapeHTML(scope)}">${escapeHTML(label)}</button></div>`;
  }
  function startMiniReview(scope,trigger){
    const pool=miniPools.get(scope)||[];
    const distinct=[...new Map(pool.map(e=>[e.zh,e])).values()];
    if(distinct.length<3)return;
    const questions=shuffle(distinct).slice(0,3).map(e=>({e,options:shuffle([e.zh,...shuffle(distinct.filter(other=>other.zh!==e.zh)).slice(0,2).map(other=>other.zh)])}));
    const box=document.createElement('dialog');box.className='ctfe-mini-review';box.setAttribute('aria-labelledby','ctfeMiniTitle');
    const careerCoins=(scope==='career'||scope==='career-dialogue')&&Boolean(profile);
    const kind=scope==='career-dialogue'?'phrases':careerTab;
    const heading=scope==='career-dialogue'?'這段對話的小練習':scope.startsWith('grammar-use:')?'這個句型的小練習':'這一頁的小練習';
    miniReview={box,questions,heading,index:0,selected:null,correct:0,coinKeys:careerCoins?[]:null,coinJob:profile?.job,coinKind:kind,coinSet:careerCoins?coinKey(...distinct.map(e=>careerCoinItemKey(profile.job,kind,e)).sort()):null,coinReward:null};
    document.body.append(box);
    box.addEventListener('close',()=>{miniReview=null;box.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});},{once:true});
    renderMiniReview();box.showModal();
  }
  function renderMiniReview(){
    const q=miniReview;
    if(!q)return;
    const item=q.questions[q.index], finished=!item;
    q.box.innerHTML=`<header><h2 id="ctfeMiniTitle" tabindex="-1"${finished&&q.coinReward?' aria-describedby="ctfeMiniReward"':''}>${q.heading}</h2><form method="dialog"><button class="button secondary small" type="submit" aria-label="關閉小練習">關閉 ×</button></form></header>
    ${finished?`<p>答對 ${q.correct} / ${q.questions.length} 題。</p>${q.coinReward?`<div id="ctfeMiniReward">${coinRewardMarkup(q.coinReward)}</div>`:''}<form method="dialog"><button class="button primary">回到教材</button></form>`:
    `<p>第 ${q.index+1} / ${q.questions.length} 題 · 選出日語的意思</p>${q.coinKeys?'<p>每頁首次答對至少 2 道未計獎的題目，可獲得 300 枚扭蛋幣。</p>':''}<h3 lang="ja">${escapeHTML(item.e.jp)}</h3><div class="option-list">${item.options.map((x,i)=>`<button type="button" class="option-button ${q.selected!==null&&x===item.e.zh?'correct':q.selected===i?'wrong':''}" data-action="mini-answer" data-option="${i}" ${q.selected!==null?'disabled':''}>${escapeHTML(x)}</button>`).join('')}</div>
    ${q.selected===null?'':`<p role="status">正確答案：${escapeHTML(item.e.zh)}</p><button class="button primary" type="button" data-action="mini-next">${q.index+1===q.questions.length?'看結果':'下一題 →'}</button>`}`}`;
  }

  let availableVoices = [];
  let toolboxReturnFocus = null;
  let generalLessonsReturnFocus=null;
  let dailyCompanySpinTimer = 0;

  function normalizeToolState(raw, legacy = false) {
    const valid=new Set(TOOL_COLLECTION.map(t=>t.id));
    const ids=x=>[...new Set((Array.isArray(x)?x:[]).filter(id=>valid.has(id)))];
    const unlocked=ids(raw?.unlocked ?? (legacy?['ktc-spanner']:[]));
    const earned=ids(raw?.schemaVersion===3?raw.earned:unlocked);
    return {schemaVersion:3,unlocked,earned,highestScore:Math.max(0,Math.min(100,Number(raw?.highestScore)||0)),reveal:unlocked.includes(raw?.reveal)?raw.reveal:null};
  }
  function normalSpeechRate(value) {
    const n=Number(value);
    return Number.isFinite(n)&&n>0?Math.round(Math.max(.65,Math.min(1.15,n))*100)/100:1;
  }
  function maximumSlowRate(normal) {
    return Math.round(Math.min(.95,normalSpeechRate(normal)-.10)*100)/100;
  }
  function slowSpeechRate(settings) {
    const normal=normalSpeechRate(settings.audioRate);
    const chosen=settings.audioSlowRate;
    const requested=Number.isFinite(chosen)&&chosen>0?chosen:normal*.70;
    return Math.round(Math.max(.40,Math.min(maximumSlowRate(normal),requested))*100)/100;
  }
  function migrateSpeechSettings(settings, prior) {
    // 0.90 was the old default; retain any other individually selected speed.
    const resetDefault=prior?.audioRateVersion!==2 && Number(prior?.audioRate)===.9;
    settings.audioRate=normalSpeechRate(resetDefault?1:settings.audioRate);
    settings.audioRateVersion=2;
    settings.audioSlowRate=Number.isFinite(settings.audioSlowRate)&&settings.audioSlowRate>0?slowSpeechRate(settings):null;
    return settings;
  }
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!saved) return clone(DEFAULT_STATE);
      return {
        ...clone(DEFAULT_STATE),
        ...saved,
        settings: migrateSpeechSettings({ ...DEFAULT_STATE.settings, ...(saved.settings || {}) }, saved.settings),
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
        festivalGifts: normalizeFestivalGifts(saved.festivalGifts),
        workshop: WORKSHOP.status(0,saved.workshop).unlocked,
        hiddenCoins: [...new Set((Array.isArray(saved.hiddenCoins)?saved.hiddenCoins:[]).filter(id=>HIDDEN_COINS.has(id)))],
        gachaMilestones: normalizeMilestones(saved.gachaMilestones),
        manualUpdateClaims: normalizeManualUpdates(saved.manualUpdateClaims),
        careerCoinRewards: normalizeCareerCoins(saved.careerCoinRewards),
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
    const src=String(jp||'');
    if(!show||!reading||!/\p{Script=Han}/u.test(src))return escapeHTML(src);
    const parts=src.match(/[\p{Script=Han}々〆]+|[ぁ-ゖァ-ヺー]+|[^\p{Script=Han}々〆ぁ-ゖァ-ヺー]+/gu)||[];
    const yomi=katakanaToHiragana(String(reading).normalize('NFKC')).replace(/[^ぁ-ゖー]/gu,'');
    if(!yomi||yomi.length>100)return escapeHTML(src);
    const memo=new Map();
    function match(i,j){
      if(i===parts.length)return j===yomi.length?[[]]:[];
      const key=i+','+j;if(memo.has(key))return memo.get(key);
      const part=parts[i],choices=[];
      if(/\p{Script=Han}/u.test(part)){
        for(let end=j+1;end<=yomi.length&&choices.length<2;end++){
          for(const tail of match(i+1,end)){choices.push([yomi.slice(j,end),...tail]);if(choices.length>=2)break;}
        }
      }else if(/^[ぁ-ゖァ-ヺー]/u.test(part)){
        const base=katakanaToHiragana(part), orthographic=yomi.slice(j,j+base.length);
        if(orthographic===base||/^[はへを]$/u.test(part)&&orthographic===({は:'わ',へ:'え',を:'お'})[part])choices.push(...match(i+1,j+base.length).map(t=>['',...t]));
      }else{
        choices.push(...match(i+1,j).map(t=>['',...t]));
      }
      memo.set(key,choices);
      return choices;
    }
    const matches=match(0,0);
    return matches.length===1?parts.map((part,i)=>matches[0][i]?`<ruby class="navi-ruby">${escapeHTML(part)}<rt>${escapeHTML(matches[0][i])}</rt></ruby>`:escapeHTML(part)).join(''):escapeHTML(src);
  }
  function renderRuby(jp, reading, show = state.settings.showReading) {
    return rubyBase(jp,reading,show);
  }
  function learnerText(e, cues=false){
    const jp=e.jp||'',reading=checkedSpokenForm(jp).replaceAll('、','')||e.reading||e.kana||e.sound||'';
    const tokens=reviewedCueParts[PHRASE_CUE_KEY(jp)]?.map(([jp,sound])=>({jp,sound}))||entryBreakdown(e);
    let text=rubyBase(jp,reading);
    if(state.settings.showReading&&tokens?.length){
      let pos=0, parts=[];
      for(const t of tokens){
        const i=jp.indexOf(t.jp,pos);
        if(i<0){parts=[];break;}
        parts.push(escapeHTML(jp.slice(pos,i)),rubyBase(t.jp,t.sound));
        pos=i+t.jp.length;
      }
      if(parts.length)text=parts.join('')+escapeHTML(jp.slice(pos));
    }
    return text+(cues?renderZhuyinCue(e):'')+(cues&&state.settings.showRomajiHelp&&e.romaji?`<small class="navi-reading-cue" lang="ja-Latn">${escapeHTML(e.romaji)}</small>`:'');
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
  for(const [,c] of availableCareers){c.words.forEach(rememberPronunciation);c.phrases.forEach(rememberPronunciation);}
  if(GENERAL_COURSE_ENABLED) for(const section of window.JP_GENERAL_KANJI_V88)for(const entry of section.items)rememberPronunciation(entry.example);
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
  const PHRASE_CUE_KEY = text => String(text||'').replace(/[\s、。，．,.！？!?「」『』]/gu,'');
  const reviewedCueParts=Object.freeze({
    '私は台湾人です':[['私','わたし','watashi'],['は','わ','wa'],['台湾人','たいわんじん','taiwanjin'],['です','です','desu']],
    '今日は休みです':[['今日','きょう','kyō'],['は','わ','wa'],['休みです','やすみです','yasumi desu']],
    'こんにちは今日は暑いですね':[['こんにちは','こんにちわ','konnichiwa'],['今日','きょう','kyō'],['は','わ','wa'],['暑い','あつい','atsui'],['ですね','ですね','desu ne']],
    'そうですね朝から暑いですね':[['そうですね','そうですね','sō desu ne'],['朝から','あさから','asa kara'],['暑い','あつい','atsui'],['ですね','ですね','desu ne']],
    'お腹が空きました':[['お腹','おなか','onaka'],['が','が','ga'],['空きました','すきました','sukimashita']],
    'すみません駅はどこですか':[['すみません','すみません','sumimasen'],['駅','えき','eki'],['は','わ','wa'],['どこですか','どこですか','doko desu ka']]
  });
  function entryBreakdown(entry){
    const display=japaneseTextKey(entry.jp), key=PHRASE_CUE_KEY(entry.jp);
    if(!key)return [];
    return [entry.tokens,APPLICATION.breakdown[display],window.JP_BREAKDOWN_V43?.[display],APPLICATION.breakdown[key],window.JP_BREAKDOWN_V43?.[key]].find(tokens=>Array.isArray(tokens)&&tokens.length&&tokens.every(t=>t?.jp&&t.sound)&&PHRASE_CUE_KEY(tokens.map(t=>t.jp).join(''))===key)||[];
  }
  const dialogueWords=Object.freeze((window.CTFE_DIALOGUE_WORDS_V93||[]).map(([jp,sound,zh,romaji])=>({jp,sound,zh,romaji})).sort((a,b)=>b.jp.length-a.jp.length));
  function dialogueTokens(jp){
    const existing=entryBreakdown({jp});
    if(existing.some(t=>t.zh))return existing.filter(t=>t.zh);
    const seen=new Set(), items=[];
    for(let i=0;i<jp.length;){
      const hit=dialogueWords.find(t=>jp.startsWith(t.jp,i));
      if(!hit){i++;continue;}
      if(!seen.has(hit.jp)){items.push(hit);seen.add(hit.jp);}
      i+=hit.jp.length;
    }
    if(items.length)return items;
    return existing;
  }
  function renderDialogueVocabulary(jp){
    const list=dialogueTokens(jp);
    return list.length?`<details class="application-details application-breakdown dialogue-vocab"><summary>單字與用法</summary>${applicationTokens(list)}</details>`:'';
  }
  function cueParts(entry){
    const key=PHRASE_CUE_KEY(entry.jp);
    if(!key)return [];
    const checked=reviewedCueParts[key]?.map(([jp,sound,romaji])=>({jp,sound,romaji}));
    const candidates=[checked,entry.tokens,APPLICATION.breakdown[japaneseTextKey(entry.jp)],window.JP_BREAKDOWN_V43?.[japaneseTextKey(entry.jp)],APPLICATION.breakdown[key],window.JP_BREAKDOWN_V43?.[key]];
    for(const tokens of candidates){
      if(!Array.isArray(tokens)||tokens.length<2||!tokens.every(t=>t.jp&&t.sound)||PHRASE_CUE_KEY(tokens.map(t=>t.jp).join(''))!==key)continue;
      const parts=tokens.map(t=>[t.jp,tokenZhuyin(t)]);
      if(parts.every(([,cue])=>cue))return parts;
    }
    return [];
  }
  function cueSymbols(value){
    return String(value||'').split(/\s*[/／]\s*/u).filter(Boolean).map(group=>`<span class="ctfe-zh-group">${group.split(/\s*・\s*|\s+/u).filter(Boolean).map(s=>`<span class="ctfe-zh-mora">${escapeHTML(s)}</span>`).join('')}</span>`).join('');
  }
  function renderZhuyinCue(entry,joined=false){
    if(!entry||!showZhuyin(entry.level))return '';
    const parts=joined?[]:cueParts(entry);
    if(parts.length)return `<span class="ctfe-zh-cue is-chunked"><span class="ctfe-zh-label">注音近似</span><span class="ctfe-zh-parts">${parts.map(([jp,cue])=>`<span class="ctfe-zh-part"><span lang="ja" class="ctfe-zh-word">${escapeHTML(jp)}</span><span lang="zh-Hant" class="ctfe-zh-sounds">${cueSymbols(cue)}</span></span>`).join('')}</span></span>`;
    const cue=zhuyinFor(entry);
    return cue?`<span class="ctfe-zh-cue"><span class="ctfe-zh-label">注音近似</span><span class="ctfe-zh-sounds" lang="zh-Hant">${cueSymbols(cue)}</span></span>`:'';
  }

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
    fillJapaneseVoiceSelect($('#japaneseVoiceSelect', modalRoot));
  }

  let currentUtterance = null;
  let speechPauseTimer = null;
  let speechGeneration = 0;
  function stopCTFESpeech(){
    ++speechGeneration;
    if(speechPauseTimer!==null){clearTimeout(speechPauseTimer);speechPauseTimer=null;}
    const synth=window.speechSynthesis;
    const owned=!!currentUtterance;
    currentUtterance=null;
    if(owned)synth?.cancel?.();
  }
  function slowSpeechChunks(sentence){
    // Add listening space at existing punctuation, not inside words or names.
    const groups=sentence.match(/[^、，。！？!?…]+[、，。！？!?…]*|[、，。！？!?…]+/gu)||[];
    return groups.map(x=>x.trim()).filter(x=>/[^、，。！？!?…\s]/u.test(x));
  }
  const voiceSample = '明日の打ち合わせは、何時からですか？ 午前十時からです。';
  function japaneseVoices() {
    const rank = v => {
      const label = [v.name, v.voiceURI].join(' ');
      return (/premium|enhanced|natural|neural|高品質|拡張|プレミアム|エンハンスド/i.test(label) ? 10 : 0)
        + (/^ja[-_]JP$/i.test(v.lang) ? 4 : 0) + (v.default ? 2 : 0) + (v.localService ? 1 : 0);
    };
    return availableVoices.filter(v => /^ja(?:[-_]|$)/i.test(v.lang)).sort((a,b) => rank(b)-rank(a));
  }
  function fillJapaneseVoiceSelect(select) {
    if (!select) return;
    select.length = 1;
    const voices = japaneseVoices();
    for (const v of new Map(voices.filter(v=>v.voiceURI).map(v=>[v.voiceURI,v])).values()) select.add(new Option(v.name,v.voiceURI));
    select.value = voices.some(v=>v.voiceURI===state.settings.japaneseVoiceURI) ? state.settings.japaneseVoiceURI : '';
    const hint=$('#ctfeJapaneseVoiceHint',modalRoot);
    if(hint){
      const count=select.options.length-1;
      hint.hidden=count>1;
      hint.textContent=count===1?'此瀏覽器只提供一款日語聲音。自動選擇也會使用同一款。':'此瀏覽器未列出可選的日語聲音。';
    }
  }
  function chooseJapaneseVoice() {
    const voices = japaneseVoices();
    return voices.find(v => v.voiceURI === state.settings.japaneseVoiceURI) || voices[0] || null;
  }
  // Spoken forms are separate from ordinary Japanese spelling. Only use
  // reviewed whole examples, not blanket replacement of は・へ・を.
  const checkedSpeechReadings = new Map(Object.entries({
    // Contextual readings verified against the learning cards. Keep these
    // distinct even when the same kanji can be read several other ways.
    'いいえ空の箱です':'いいえ、からのはこです',
    '空の箱':'からのはこ',
    '箱は四つあります':'はこわ よっつあります',
    'トレーも四つありますか':'トレーも よっつありますか',
    '箱が四つトレーが二つですね':'はこがよっつ、トレーがふたつですね',
    'お腹が空きました':'おなかがすきました',
    '午前の回は満席ですが午後の回には空きがあります':'ごぜんのかいわ まんせきですが、 ごごのかいにわ あきがあります',
    '画面を共有できる会議室は三時から空いています':'がめんおきょうゆうできるかいぎしつわ、 さんじからあいています',
    '今のところファイルを確認できれば十分です':'いまのところ、ファイルおかくにんできれば じゅうぶんです',
    '電車が十分遅れています':'でんしゃが じゅっぷんおくれています',
    '私は台湾人です':'わたしわ、たいわんじんです',
    '私は日本人です':'わたしわ、にほんじんです',
    '今日は休みです':'きょうわやすみです',
    'これは本です':'これわほんです',
    '肉は食べません':'にくわたべません',
    '明日は行きます':'あしたわいきます',
    '私は行きます':'わたしわいきます',
    'この部品は新しいです':'このぶひんわあたらしいです',
    '駅へ行きます':'えきえいきます',
    '日本へ行きます':'にほんえいきます',
    '家へ帰ります':'いええかえります',
    '北へ進みます':'きたえすすみます',
    '出口へ向かいます':'でぐちえむかいます',
    '水を飲みます':'みずおのみます',
    '本を読みます':'ほんおよみます',
    '窓を開けます':'まどおあけます',
    '道を歩きます':'みちおあるきます',
    '家を出ます':'いえおでます',
    '箸を持ちます':'はしおもちます',
    '猫を見ます':'ねこおみます',
    '九時に会社へ行きます':'くじにかいしゃえいきます',
    '台湾へようこそ':'たいわんえようこそ',
    '工場へ行きます':'こうじょうえいきます',
    '今日は八月二十四日です':'きょうわはちがつにじゅうよっかです',
    '八月二十四日です':'はちがつにじゅうよっかです',
    'この薬は一日三回飲んでください':'このくすりわいちにちさんかいのんでください',
    'ここは台北です':'ここわたいぺいです',
    '私は日本語を勉強しています':'わたしわにほんごおべんきょうしています',
    '十分蒸らします':'じゅっぷんむらします',
    '十分予熱します':'じゅっぷんよねつします',
    '三十分浸漬します':'さんじゅっぷんしんせきします',
    'こんにちは今日は暑いですね':'こんにちわ。きょうわあついですね',
    'そうですね朝から暑いですね':'そうですね。あさからあついですね',
    '五分間攪拌します':'ごふんかんかくはんします',
    '圧力計を見てください':'あつりょくけいおみてください',
    '締付トルクを確認します':'しめつけトルクおかくにんします'
  }));
  function checkedSpokenForm(jp) {
    const text=String(jp||'');
    const form=checkedSpeechReadings.get(japaneseTextKey(text).replace(/[、，,]/gu,''));
    return form ? form+(text.trim().match(/[。！？!?]+$/)?.[0]||'') : '';
  }
  function japaneseSpeechText(text) {
    const written=String(text || '');
    const spoken=checkedSpokenForm(written) || written
      // Keep the rest of the written sentence so the device can preserve phrasing.
      // Only substitute reviewed words or context-specific phrases.
      .replace(/空の(?=(?:段ボール箱|段ボール|箱|容器|ボトル|袋|缶|瓶))/gu,'からの')
      .replace(/空き(?=状況|がある|があります|はあります)/gu,'あき')
      .replace(/お腹が空(?=き|く|い)/gu,'おなかがす')
      .replace(/おなかが空(?=き|く|い)/gu,'おなかがす')
      .replace(/四つ(?=(?:あります|ありました|必要|です|ください|、|。|[?!！？]|$))/gu,'よっつ')
      .replace(/今日中/gu,'きょうじゅう')
      .replace(/今朝/gu,'けさ')
      .replace(/[台臺][湾灣]人(?![形口民])/gu,'タイワンジン')
      .replace(/日本人(?![形口民])/gu,'にほんじん')
      .replace(/[台臺]北[ \u3000]*101/gu,'タイペイいちまるいち')
      .replace(/[台臺]北/gu,'タイペイ')
      .replace(/寧夏夜市/gu,'ねいかよいち')
      .replace(/龍山寺/gu,'りゅうざんじ')
      .replace(/夜市/gu,'よいち')
      .replace(/小籠包/gu,'しょうろんぽう')
      .replace(/何人(?=(?:で行|で来|来ます|います|です))/gu,'なんにん')
      .replace(/一人前(?=でお願いします)/gu,'ひとりまえ')
      .replace(/何時(?=(?:から|ですか|に|まで|ごろ|頃))/gu,'なんじ')
      .replace(/三十分(?=(?:くらい|浸漬|遅らせ))/gu,'さんじゅっぷん')
      .replace(/(?<![一二三四五六七八九十百千〇零0-9０-９])十分(?=(?:で着き|ほど遅れ|予熱|蒸らし|遅れ|かかり|くらい待))/gu,'じゅっぷん')
      .replace(/(?<![一二三四五六七八九十百千〇零0-9０-９])十分(?=(?:疲れ|あります|だよ|です))/gu,'じゅうぶん')
      .replace(/三階(?=です)/gu,'さんがい')
      .replace(/\b(?:PLC|CIP|MRT|Wi-Fi)\b/gu,m=>({PLC:'ピーエルシー',CIP:'シーアイピー',MRT:'エムアールティー','Wi-Fi':'ワイファイ'})[m]);
    return spoken
      .replace(/[／/]([\s\n]*)(?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])/gu,'、')
      .replace(/([。？！!?…])\s*、/gu,'$1')
      .replace(/([。？！!?…])\s*/gu,'$1 ')
      .replace(/[\s\u3000]+/gu,' ').trim();
  }
  function speakText(text, slow = false, requireJapanese = true) {
    if (!('speechSynthesis' in window)) {
      toast('此裝置不支援語音朗讀。');
      return;
    }
    const sentence = japaneseSpeechText(text);
    if (!sentence) return;
    refreshVoices();
    const voice = chooseJapaneseVoice();
    if (requireJapanese && !voice) { toast('找不到日語語音。請在裝置設定中新增日語語音後再試。'); return; }
    window.RadioUI?.pauseForSpeech?.();
    const synth = window.speechSynthesis;
    const replacing=!!currentUtterance;
    stopCTFESpeech();
    if(!replacing&&(synth.speaking||synth.pending))synth.cancel();
    const generation=speechGeneration;
    const chunks=slow?slowSpeechChunks(sentence):[sentence];
    if(!chunks.length)return;
    const rate=slow?slowSpeechRate(state.settings):normalSpeechRate(state.settings.audioRate);
    function read(index){
      if(generation!==speechGeneration)return;
      const utterance=new SpeechSynthesisUtterance(chunks[index]);
      utterance.lang='ja-JP';
      utterance.rate=rate;
      utterance.pitch=1;
      if(voice)utterance.voice=voice;
      currentUtterance=utterance;
      utterance.onend=()=>{
        if(generation!==speechGeneration||currentUtterance!==utterance)return;
        currentUtterance=null;
        if(index+1<chunks.length){
          speechPauseTimer=setTimeout(()=>{speechPauseTimer=null;read(index+1);},/[。！？!?…]$/.test(chunks[index])?420:320);
        }
      };
      utterance.onerror=event=>{
        if(generation!==speechGeneration||currentUtterance!==utterance)return;
        currentUtterance=null;
        if(requireJapanese&&!['canceled','interrupted'].includes(event.error))toast('日語語音播放失敗，請換一個日語聲音再試。');
      };
      synth.speak(utterance);
    }
    read(0);
  }

  function toast(message) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    toastRoot.append(el);
    setTimeout(() => el.remove(), 2200);
  }

  function coinRewardMarkup({amount,balance,detail}){
    return `<div class="ctfe-coin-reward"><span class="ctfe-coin-reward-emblem" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><span class="ctfe-coin-reward-mark">＋${coinDisplay(amount)}</span></span><div class="ctfe-coin-reward-copy"><strong>獲得 ${coinDisplay(amount)} 枚扭蛋幣！</strong><span>目前共有 ${coinDisplay(balance)} 枚${detail?` · ${escapeHTML(detail)}`:''}</span></div></div>`;
  }
  function showCoinReward(amount,balance,detail=''){
    if(amount<=0)return;
    const reward={amount,balance,detail};
    // Native modal dialogs sit above fixed positions. Put the reward on the
    // quiz result instead, keeping the amount visible until the learner leaves.
    if(miniReview?.box?.open){
      const previous=miniReview.coinReward;
      if(previous)reward.amount+=previous.amount;
      miniReview.coinReward=reward;
      if(miniReview.index>=miniReview.questions.length)renderMiniReview();
      return;
    }
    const header=document.querySelector('.app-header');
    if(header)coinRewardRoot.style.setProperty('--ctfe-coin-notice-y',Math.max(12,Math.round(header.getBoundingClientRect().bottom)+8)+'px');
    coinRewardRoot.innerHTML=coinRewardMarkup(reward);
    clearTimeout(coinTimer);
    coinTimer=setTimeout(()=>coinRewardRoot.replaceChildren(),coinNoticeDuration);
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
    if(window.JPUpdate)return await window.JPUpdate.manual();
    toast('請重新開啟網頁以檢查更新。');
  }

  function setRoute(route, { replace = false, scroll = true } = {}) {
    if(viewState.route.name!==route.name){
      stopCTFESpeech();
      if(!replace)returnRoute={...viewState.route,scrollY:window.scrollY};
    }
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
    const back=$('[data-action="study-return"]');
    if(back)back.hidden=routeName==='home';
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
    const coin=hiddenCoinHTML(viewState.route.name);
    if(coin)main.insertAdjacentHTML('beforeend',`<div class="ctfe-secret-spot">${coin}</div>`);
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
    const phonetic=checkedSpokenForm(e.jp);
    const reading=phonetic?.replaceAll('、','')||e.reading;
    const example=reading===e.reading?e:{...e,reading};
    const jp=learnerText(example);
    return `<article class="particle-example"><div class="particle-note">${escapeHTML(e.note)}</div><strong lang="ja">${jp}</strong>${renderZhuyinCue(example)}${state.settings.showChinese?`<p>${escapeHTML(e.zh)}</p>`:''}${applicationAudio(e.jp)}</article>`;
  }
  function particleShuffle(list){const out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
  function startParticleQuiz(list=null){const pool=list||particleData.quiz;const seen=new Set(state.extraMastery?.particles||[]);const selected=particleShuffle(pool).sort((a,b)=>Number(seen.has(a.prompt+"|"+a.answer))-Number(seen.has(b.prompt+"|"+b.answer))).slice(0,list||particleQuizMode==='all'?pool.length:10);particleQuiz={list:selected.map(q=>({...q,options:particleShuffle(q.options)})),i:0,selected:null,correct:0,wrong:[]};particleTab='quiz';renderParticles();}
  function renderParticleQuiz(){
    if(!particleQuiz)return `<div class="particle-panel"><h2>助詞填空</h2><p>依中文提示選助詞。作答後可看解說、聽例句。</p><button class="button primary" data-action="particle-start">開始 10 題練習</button> <button class="button secondary" data-action="particle-start-all">全部 ${particleData.quiz.length} 題</button></div>`;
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
    main.innerHTML=`<div class="page particle-page"><button class="button secondary small" data-route="home">← 回首頁</button><header class="particle-hero"><div class="particle-kicker">CTFE · PARTICLES</div><h1>日語助詞專區</h1><p>選一個助詞看例句。</p><div class="particle-metrics">${particleData.parts.length} 個助詞 · ${particleData.parts.reduce((n,p)=>n+p.examples.length,0)} 個短句 · ${particleData.pairs.length} 組比較 · ${particleData.quiz.length} 題練習</div></header><div class="particle-tabs" aria-label="學習方式">${tabs.map(([id,label])=>`<button data-action="particle-tab" data-tab="${id}" aria-pressed="${particleTab===id}" class="${particleTab===id?'selected':''}">${label}</button>`).join('')}</div>${content}<p class="particle-foot">「は、へ、を」當助詞時，讀作「わ、え、お」。</p></div>`;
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

  function normalizeMilestones(raw) {
    const num = (value,max)=>Math.max(0,Math.min(max,Math.trunc(Number(value)||0)));
    const date=value=>typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) ? value : '';
    const visitDate=date(raw?.visitDate), studyDate=date(raw?.studyDate);
    const streak=visitDate?num(raw?.streak,36600):0;
    const firstModes=[...new Set((Array.isArray(raw?.firstModes)?raw.firstModes:[]).filter(mode=>Object.hasOwn(GACHA_STUDY_LABELS,mode)))];
    return {study:num(raw?.study,1e7),radio:raw?.radio===true,update:raw?.update===true,visitDate,streak,bestStreak:Math.max(streak,num(raw?.bestStreak,36600)),studyDate,studyDays:studyDate?num(raw?.studyDays,36600):0,firstModes};
  }
  const visitGap=(today,previous)=>(Date.parse(today)-Date.parse(previous))/86400000;
  function recordGachaVisit() {
    const m=state.gachaMilestones;
    const today=taipeiDay(), gap=visitGap(today,m.visitDate);
    if(today===m.visitDate || gap<0)return false;
    m.streak=gap===1?m.streak+1:1;
    m.bestStreak=Math.max(m.streak,m.bestStreak);
    m.visitDate=today;
    saveState();
    return true;
  }
  function firstKanaPracticed(saved) {
    return ['hiragana','katakana'].some(script=>{
      const row=saved?.[script]?.rows?.a;
      const chars=script==='hiragana'?'あいうえお':'アイウエオ';
      return Number(row?.continuousSessions)>0 || ['trace','free','quizCorrect'].some(mode=>Array.isArray(row?.[mode])&&row[mode].length>0) ||
        [...chars].some(char=>state.kanaDone.includes(script+':'+char));
    });
  }
  function checkMilestoneReward(show=true,previousBalance=null,detail='') {
    const prior=previousBalance??gachaCoinBalance(state.toolCollection);
    const c=toolCollectionSummary();
    const bonus=Math.max(0,c.balance-prior);
    if(show&&bonus)showCoinReward(bonus,c.balance,detail);
    refreshGachaHome(c);
    return bonus;
  }
  function recordStudySession(kind,previousBalance=null) {
    if(!Object.hasOwn(GACHA_STUDY_LABELS,kind))return;
    const m=state.gachaMilestones, prior=previousBalance??gachaCoinBalance(state.toolCollection), today=taipeiDay();
    m.study++;
    if(!m.studyDate || visitGap(today,m.studyDate)>0){m.studyDate=today;m.studyDays++;}
    if(!m.firstModes.includes(kind))m.firstModes.push(kind);
    saveState();
    checkMilestoneReward(true,prior);
  }
  function gachaCoinsFor(t) {
    if(['firstKana','firstRadio','firstUpdate'].includes(t.achievement))return 1;
    if(t.achievement==='visitStreak')return t.target===3?2:GACHA_COST;
    if(t.achievement==='studySessions'){
      if(t.target===3)return 2;
      if(t.target<=20)return 3;
    }
    return GACHA_COST;
  }
  function normalizeManualUpdates(raw){
    return [...new Map((Array.isArray(raw)?raw:[]).filter(x=>x&&/^\d+\.\d+\.\d+$/.test(x.version)&&typeof x.extra==='boolean').map(x=>[x.version,{version:x.version,extra:x.extra}])).values()];
  }
  function awardManualUpdate(){
    const version=window.JPUpdate?.completedManualVersion?.();
    if(!version)return;
    const claims=state.manualUpdateClaims;
    if(claims.some(x=>x.version===version)){window.JPUpdate.clearManualReceipt();return;}
    const old=state.gachaMilestones.update;
    const before=gachaCoinBalance(state.toolCollection);
    // A first successful update already pays through the original milestone.
    claims.push({version,extra:old});
    state.gachaMilestones.update=true;
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
    catch{claims.pop();state.gachaMilestones.update=old;return;}
    window.JPUpdate.clearManualReceipt();
    if(!checkMilestoneReward(true,before,'已更新至 V'+version.split('.').at(-1)))toast('已更新至 V'+version.split('.').at(-1)+'。');
  }
  function normalizeCareerCoins(raw) {
    const keys=(v)=>[...new Set((Array.isArray(v)?v:[]).filter(x=>typeof x==='string'&&x.length>0&&x.length<=4000))];
    return {items:keys(raw?.items),scenes:keys(raw?.scenes),mini:keys(raw?.mini),miniSets:keys(raw?.miniSets),tests:keys(raw?.tests)};
  }
  function careerCoinValue(r) {
    return 2*Math.floor(r.items.length/5)+2*r.scenes.length+3*(r.miniSets.length+r.tests.length);
  }
  const coinKey=(...parts)=>JSON.stringify(parts);
  const careerCoinItemKey=(job,kind,e)=>{
    const jp=japaneseTextKey(e.jp);
    return coinKey(job,kind,job==='industrial'&&kind==='phrases'?(industrialLegacyCoinKeys.get(jp)||jp):jp);
  };
  const careerCoinSceneKey=(job,scene)=>coinKey(job,scene.level,scene.id||scene.title);
  let careerPageCoinKeys=[], activeSceneCoinKey=null;
  function careerCoinMark(kind,keys,{record=true,min=1,set=null}={}) {
    const r=state.careerCoinRewards,known=new Set(r[kind]);
    const fresh=[...new Set(keys)].filter(x=>x&&!known.has(x));
    if(fresh.length<min||(kind==='mini'&&(!set||r.miniSets.includes(set))))return false;
    const prior=gachaCoinBalance(state.toolCollection);
    r[kind].push(...fresh);
    if(kind==='mini')r.miniSets.push(set);
    if(record)recordStudySession('career',prior);
    return true;
  }
  function gachaCoinBalance({earned,unlocked}) {
    const ids=earned instanceof Set?earned:new Set(earned);
    const draws=unlocked instanceof Set?unlocked.size:unlocked.length;
    const m=state.gachaMilestones;
    const rewardCoins=TOOL_COLLECTION.reduce((sum,t)=>sum+(ids.has(t.id)?gachaCoinsFor(t):0),0);
    return Math.max(0,Math.min(TOOL_COLLECTION.length*GACHA_COST,m.studyDays+m.firstModes.length+(state.hiddenCoins?.length||0)+rewardCoins+careerCoinValue(state.careerCoinRewards)+state.manualUpdateClaims.filter(x=>x.extra).length)-draws*GACHA_COST);
  }
  function achievementCounts(progress) {
    const saved=readKanaModuleProgress();
    const readCount=scriptId=>{const script=KANA_DATA?.scripts?.find(s=>s.id===scriptId);return (script?.rows||[]).reduce((n,row)=>{const ids=new Set(saved?.[scriptId]?.rows?.[row.id]?.quizCorrect||[]);return n+row.items.filter(i=>ids.has(i.id)).length;},0);};
    const careerCount=(job,level='all')=>['words','phrases'].reduce((n,kind)=>{const mastered=new Set(masteryList(job,kind));return n+new Set((CAREERS[job]?.[kind]||[]).filter(e=>(level==='all'||e.level===level)&&mastered.has(e.jp)).map(e=>e.jp)).size;},0);
    const particleKeys=new Set(state.extraMastery?.particles||[]);
    const milestones=Object.fromEntries(['office','industrial'].flatMap(job=>['basic','middle','advanced','pro','all'].map(level=>[job+'-'+level,careerCount(job,level)])));
    return {...milestones,firstKana:Number(firstKanaPracticed(saved)),firstRadio:Number(state.gachaMilestones.radio),firstUpdate:Number(state.gachaMilestones.update),studySessions:state.gachaMilestones.study,visitStreak:state.gachaMilestones.bestStreak,hiraRead:readCount('hiragana'),kataRead:readCount('katakana'),writeRows:progress.kanaRowsDone||0,nextKana:progress.kanaNextDone||0,vocab:progress.vocabSummary?.passed||0,quick:progress.quickDone||0,grammar:progress.grammarPassed||0,particles:new Set(particleData.quiz.filter(q=>particleKeys.has(q.prompt+'|'+q.answer)).map(q=>q.prompt+'|'+q.answer)).size,office:careerCount('office'),officePro:milestones['office-pro'],industrial:careerCount('industrial'),industrialPro:milestones['industrial-pro']};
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
    for(const [job,c] of availableCareers){
      const words=new Set(masteryList(job,'words')), phrases=new Set(masteryList(job,'phrases'));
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
    const balance=gachaCoinBalance({earned,unlocked:savedUnlocked});
    const banked=Math.min(TOOL_COLLECTION.length-savedUnlocked.size,Math.floor(balance/GACHA_COST));
    const readyRemaining=TOOL_COLLECTION.filter(t=>isToolArtReady(t)&&!savedUnlocked.has(t.id)).length;
    const available=Math.min(banked,readyRemaining);
    const updated={...old,earned:[...earned],highestScore};
    if(JSON.stringify(updated)!==JSON.stringify(state.toolCollection)){state.toolCollection=updated;saveState();}
    const unlocked=TOOL_COLLECTION.filter(t=>savedUnlocked.has(t.id));
    const next=TOOL_COLLECTION.find(t=>!t.achievement&&!earned.has(t.id))||null;
    const pendingAchievement=TOOL_COLLECTION.find(t=>t.achievement&&!earned.has(t.id))||null;
    return {score,breakdown,route,balancedReady,unlocked,next,remaining:next?Math.max(0,next.threshold-score):0,achievements,pendingAchievement,total:TOOL_COLLECTION.length,available,banked,balance,readyRemaining,earned:earned.size};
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
    const latestHomePanel=$('.home-page > .ctfe-latest-tool', main);
    if(latestHomePanel)latestHomePanel.innerHTML=latestToolCardHTML();
    openToolboxModal(tool);
  }
  const TOOL_CHARACTER_PROFILES=Object.freeze({"spanner":["六角鎖定","逛老五金行"],"screwdriver":["十字一轉","修復老收音機"],"hex":["內六角精準轉","組模型機器人"],"combination":["雙面快切換","收集雙面小物"],"adjustable":["萬用開口","逛跳蚤市場"],"ratchet":["喀喀快轉","聽節拍器"],"nipper":["俐落剪線","編彩色手環"],"pliers":["滑牙救援","整理舊零件"],"longnose":["微件夾取","做微縮盆栽"],"cablecutter":["粗線俐落剪","整理音響線"],"cutter":["直線開箱","做紙雕卡片"],"pipecutter":["逐圈切管","畫同心圓"],"tape":["一拉就量","量老街店面的寬度"],"ruler":["直線校準","用方格本畫圖"],"caliper":["三向量測","量各種瓶蓋"],"feeler":["縫隙偵察","壓花做書籤"],"multimeter":["電路尋跡","玩電子積木"],"torque":["定扭鎖緊","整理單車工具"],"hammer":["敲擊微調","打節奏"],"drillbit":["木孔定位","觀察木頭紋路"],"saw":["手鋸推拉","做小木椅"],"riveter":["薄板扣合","收集牛仔扣"],"stripper":["剝皮留芯","編織彩線"],"solder":["微點接合","修老電子鐘"],"toolbox":["分類就位","替小物畫收納地圖"],"drill":["鑽鎖切換","組裝層架"],"circularsaw":["直切板材","畫木作設計圖"],"impact":["窄處鎖付","拼空間方塊"],"nailer":["細釘藏頭","做迷你相框"],"impact-makita":["靜音鎖付","聽雨聲"],"extra-01":["套住六角","收集舊螺帽"],"extra-02":["深處支援","用望遠鏡看鳥"],"extra-03":["T字穩旋","拼字母積木"],"extra-04":["環抱鎖定","看戒指工藝"],"extra-05":["一字對位","練寫招牌字"],"extra-06":["尺寸接力","交換拼圖"],"extra-07":["多段夾口","做各種夾子造型"],"extra-08":["圓管穩夾","研究水路圖"],"extra-09":["夾口扣鎖","收集各式扣件"],"extra-10":["扣環快拆","製作鑰匙圈"],"extra-11":["薄板剪形","剪金屬紙花"],"extra-12":["金屬桿俐落剪","做鐵線小雕塑"],"extra-13":["九十度校對","畫等角圖"],"extra-14":["水泡找平","走訪老建築"],"extra-15":["微距量測","量小石子的直徑"],"extra-16":["細微位移偵測","觀察鐘錶指針"],"extra-17":["遠距測溫","記下不同茶的水溫"],"extra-18":["鉗口測流","讀電路漫畫"],"extra-19":["柔面敲合","玩軟木拼圖"],"extra-20":["表面磨平","保養手作模型"],"extra-21":["中心標記","練習點描"],"extra-22":["內牙成形","畫螺旋紋"],"extra-23":["穩穩固定","壓葉做標本"],"extra-24":["潤滑到位","保養自行車"],"extra-25":["電動快轉","組裝小家具"],"extra-26":["工位照明","夜裡觀察昆蟲"],"extra-27":["表面研磨","磨亮舊徽章"],"extra-28":["熱風均勻加熱","觀察熱縮片變形"],"extra-29":["往復切割","組立木板拼圖"],"extra-30":["碎屑清場","整理工作桌"]});

  const TOOL_BRAND_HQ=Object.freeze({"KTC":["京都府・久御山町","https://ktc.co.jp/company/summary/"],"VESSEL":["大阪府・大阪市東成區","https://www.vessel.co.jp/about/"],"EIGHT":["大阪府・大阪市生野區","https://www.eight-tool.co.jp/%E4%BC%9A%E7%A4%BE%E6%A6%82%E8%A6%81"],"TONE":["東京都・荒川區","https://www.tonetool.co.jp/company/history.php"],"TOP":["新潟縣・三條市","https://www.toptools.co.jp/company/profile/"],"Ko-ken":["靜岡縣・掛川市","https://www.koken-tool.co.jp/info.html"],"FUJIYA":["大阪府・東大阪市","https://www.fujiya-kk.com/company/group-info/"],"ENGINEER":["大阪府・大阪市東成區","https://www.nejisaurus.engineer.jp/access"],"TSUNODA":["新潟縣・燕市","https://www.tsunoda-japan.com/profile"],"MERRY":["大阪府・枚方市","https://www.muromoto.co.jp/company/profile.html"],"OLFA":["大阪府・大阪市東成區","https://www.olfa.co.jp/company/overview.html"],"MCC":["三重縣・津市","https://mcccorp.co.jp/company/overview/"],"TAJIMA":["東京都・板橋區","https://www.tjmdesign.com/"],"SHINWA":["新潟縣・三條市","https://www.shinwasokutei.co.jp/corporate-top/corporate/"],"Mitutoyo":["神奈川縣・川崎市","https://www.mitutoyo.co.jp/corporate/network/japan/head-office/"],"Niigata Seiki":["新潟縣・三條市","https://www.niigataseiki.co.jp/company/"],"HIOKI":["長野縣・上田市","https://www.hioki.com/ja/corporate/outline.html"],"OH":["大阪府・東大阪市","https://ohnet.co.jp/profile.html"],"STAR-M":["兵庫縣・三木市","https://www.starminfo.com/jp/company/gaiyo.html"],"Z-SAW":["兵庫縣・三木市","https://www.z-saw.co.jp/saiyou/07_kaisya_mb_gaiyou.html"],"LOBSTER":["大阪府・東大阪市","https://www.lobtex.co.jp/company/outline/honsha/tabid/76/Default.aspx"],"HOZAN":["大阪府・大阪市浪速區","https://www.hozan.co.jp/corp/company/pg/1CompanyProfile/"],"HAKKO":["大阪府・大阪市浪速區","https://www.hakko.com/japan/company/profile.php"],"Makita":["愛知縣・安城市","https://www.makita.co.jp/company/about/data/"],"HiKOKI":["東京都・港區","https://www.koki-holdings.co.jp/corporate/info.html"],"KYOCERA":["廣島縣・福山市","https://www.kyocera-industrialtools.co.jp/company/summary.html"],"MAX":["東京都・中央區","https://www.max-ltd.co.jp/about/company/overview/base01.html"],"ASAHI":["新潟縣・燕市","https://www.asahi-tool.co.jp/company/profile.html"],"MORIMITSU":["東京都・台東區","https://morimitu.co.jp/showroom/"],"A&D":["東京都・豐島區","https://www.aandd.co.jp/company/domestic.html"],"TSUBOSAN":["廣島縣・吳市","https://tsubosan.co.jp/company/about/"],"OSG":["愛知縣・豐川市","https://www.osg.co.jp/about_us/company/profile.html"],"ERON":["岐阜縣・岐阜市","https://www.nabeya.co.jp/company/"],"YAMADA":["東京都・大田區","https://yamadacorp.co.jp/corporate/company/"]});

  function latestToolCardHTML({titleId="ctfeLatestToolTitle", hideEmpty=false}={}){
    const opened=state.toolCollection.unlocked.filter(id=>id!==state.toolCollection.reveal);
    const tool=TOOL_COLLECTION.find(item=>item.id===opened[opened.length-1]);
    if(!tool && hideEmpty)return '';
    const count=opened.length, level=1+Math.floor(count/5), next=5-count%5;
    const progress=count>=TOOL_COLLECTION.length?'已收集全部角色':`再收集 ${next} 個角色升級`;
    const header=`<div class="ctfe-latest-tool-head"><div><h2 id="${titleId}">最新收藏角色</h2></div><strong>Lv.${level}</strong></div>`;
    if(!tool)return `${header}<div class="ctfe-latest-tool-empty"><p>還沒有收藏角色。</p><small>${progress}</small></div>`;
    const studio=TOOL_STUDIO[tool.type];
    const original=TOOL_SERIES_TWO[tool.type] || TOOL_SERIES_THREE[tool.type];
    const [skill,hobby]=studio?[studio.skill,studio.hobby]:original?original.slice(1,3):TOOL_CHARACTER_PROFILES[tool.type];
    const [city,officialUrl]=studio?[studio.city,studio.company]:TOOL_BRAND_HQ[tool.brand]||[];
    const bases={turn:[61,66],grip:[65,71],measure:[52,76],repair:[70,62],power:[78,57]};
    const variation=[...tool.id].reduce((n,c)=>n+c.charCodeAt(0),0);
    const [baseAttack,baseDefense]=bases[tool.section];
    const attack=baseAttack+variation%7+2*(level-1), defense=baseDefense+Math.floor(variation/7)%7+2*(level-1);
    return `${header}<div class="ctfe-latest-tool-card">
      <div class="ctfe-latest-tool-art">${toolIcon(tool.type)}</div>
      <div class="ctfe-latest-tool-info"><small>${escapeHTML(studio?.nick||tool.brand)}</small>${studioMakerLine(tool)}<h3>${escapeHTML(tool.nameZh)}</h3><p lang="ja">${escapeHTML(tool.nameJa)}</p><p>${escapeHTML(tool.note)}</p>
        <dl class="ctfe-latest-tool-stats"><div><dt>攻擊力</dt><dd>${attack}</dd></div><div><dt>防禦力</dt><dd>${defense}</dd></div></dl>
        <dl class="ctfe-latest-tool-personality"><div><dt>出身地</dt><dd>${city&&officialUrl?`<a href="${escapeHTML(officialUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(city)}</a> <small>（${studio?'角色設定，參考品牌總部':'品牌總部'}）</small>`:escapeHTML(city||'CTFE 工具工坊（虛構）')}</dd></div><div><dt>特技</dt><dd>${escapeHTML(skill)}</dd></div><div><dt>興趣</dt><dd>${escapeHTML(hobby)}</dd></div></dl>
        <small>${progress}。每收集 5 個升 1 級。</small>
      </div>
    </div>`;
  }

  function gachaHTML(collection,revealed,freshDraw=false){
    const pending=!!state.toolCollection.reveal;
    const done=collection.unlocked.length===collection.total;
    return `<section class="gacha-panel gacha-stage-v86${freshDraw?' is-drawing':revealed?' is-prize':''}" aria-label="日本工具扭蛋">
      <div class="gacha-machine" aria-hidden="true"><div class="gacha-machine-deck">
      <svg viewBox="0 0 180 210" focusable="false"><defs>
      <linearGradient id="g86Cabinet" x1="0" x2="1" y2="1"><stop stop-color="#f3bb64"/><stop offset=".31" stop-color="#c96b48"/><stop offset=".72" stop-color="#9b392e"/><stop offset="1" stop-color="#682a22"/></linearGradient>
      <linearGradient id="g86Glass" x1="0" x2="1" y2="1"><stop stop-color="#f0f8ea"/><stop offset=".35" stop-color="#b9dfcd"/><stop offset="1" stop-color="#689a92"/></linearGradient>
      <linearGradient id="g86Steel" x1="0" x2="1" y2="1"><stop stop-color="#fff6d6"/><stop offset=".4" stop-color="#c1ccc1"/><stop offset="1" stop-color="#617970"/></linearGradient></defs><rect x="28" y="5" width="124" height="14" rx="7" fill="url(#g86Cabinet)" stroke="#f4c780" stroke-width="1.5"/><rect x="34" y="19" width="112" height="104" rx="14" fill="url(#g86Glass)" stroke="#dff4d7" stroke-width="2"/><g class="gacha-machine-globe" stroke="#fff2dd" stroke-width="1.35">${[[53,101,'#e9ad43'],[84,101,'#7eb7ae'],[115,101,'#e4938c'],[70,74,'#7fa8df'],[101,74,'#e9ad43'],[88,45,'#e4938c']].map(([x,y,c])=>`<g><circle cx="${x}" cy="${y}" r="16" fill="${c}"/><path d="M${x-15} ${y}q15 4 30 0"/><ellipse cx="${x-4}" cy="${y-7}" rx="6" ry="3" fill="#fff" stroke="none" opacity=".45"/></g>`).join('')}</g><path d="M46 31q12-8 26-5M130 37v64" stroke="#fff" stroke-width="3" opacity=".57" stroke-linecap="round" fill="none"/><rect x="28" y="120" width="124" height="84" rx="10" fill="url(#g86Cabinet)" stroke="#f4c780" stroke-width="1.5"/><rect x="41" y="133" width="98" height="50" rx="8" fill="#ffe2a2" stroke="#74372b" stroke-width="2"/><path d="M49 146h13m-13 5h13m56-5h13m-13 5h13" stroke="#a86d46" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="90" cy="154" r="18" fill="url(#g86Steel)" stroke="#36514a" stroke-width="2"/><g class="gacha-machine-handle"><g transform="rotate(-27 90 154)"><path d="M77 154h26" stroke="#304b43" stroke-width="8" stroke-linecap="round"/><path d="M77 151h26" stroke="#f5f5de" stroke-width="3" stroke-linecap="round"/><circle cx="104" cy="154" r="4.5" fill="#a74531" stroke="#f8c87e"/></g></g><rect x="74" y="184" width="32" height="12" rx="4" fill="#19312b" stroke="#f3c57d"/><path d="M80 190h20" stroke="#061c18" stroke-width="3" stroke-linecap="round"/></svg>
      ${pending?'<div class="gacha-capsule gacha-capsule-v86"><span></span></div>':''}
      </div><span class="gacha-machine-lights"><i></i><i></i></span></div>
      <div class="gacha-copy"><h3>日本工具扭蛋</h3><p id="toolboxModalDescription">集滿 ${coinDisplay(GACHA_COST)} 枚扭蛋幣就能抽 1 次，角色不會重複。</p><strong class="gacha-credit" data-gacha-credit>扭蛋幣 ${coinDisplay(collection.balance)} 枚</strong><p class="gacha-balance" data-gacha-balance>${gachaHomeGoal(collection)}</p>${collection.banked>collection.available?`<p>另有 ${collection.banked-collection.available} 次已保留。</p>`:''}<div class="gacha-collection-count">已收藏 ${Math.max(0,collection.unlocked.length-(pending?1:0))} / ${collection.total}</div>
      ${pending?`<button type="button" class="button primary" data-action="gacha-reveal">打開扭蛋！</button>`:revealed?`<div class="gacha-prize" role="group" tabindex="-1" aria-labelledby="gachaPrizeTitle"><div class="gacha-prize-stage" aria-hidden="true"><div class="gacha-prize-figure">${toolIcon(revealed.type)}</div><span class="gacha-shell"></span><span class="ctfe-gacha-confetti">${Array.from({length:24},(_,i)=>{const angle=(i*137.508)*Math.PI/180;const radius=90+(i*23)%58;return `<i style="--dx:${Math.round(Math.cos(angle)*radius)}px;--dy:${Math.round(Math.sin(angle)*radius)}px;--rot:${(i%2?-1:1)*(135+(i*27)%240)}deg;--wait:${(i%7)*19}ms;--col:${['#f1b93e','#ffe49d','#45a8a0','#dd7b47','#ffe082','#6999d0'][i%6]}"></i>`;}).join('')}</span><span class="gacha-prize-stars"><i style="--x:9%;--y:23%;--in-x:17px;--in-y:11px"></i><i style="--x:79%;--y:13%;--in-x:-14px;--in-y:12px;--delay:.08s"></i><i style="--x:86%;--y:56%;--in-x:-16px;--in-y:-3px;--delay:.04s"></i><i style="--x:20%;--y:69%;--in-x:11px;--in-y:-12px;--delay:.12s"></i></span></div><div><strong>恭喜！獲得新工具</strong><h4 id="gachaPrizeTitle">${escapeHTML(revealed.nameZh)}</h4>${TOOL_STUDIO[revealed.type]?`<strong class="tool-studio-name">${escapeHTML(TOOL_STUDIO[revealed.type].nick)}</strong>${studioMakerLine(revealed)}`:''}<span lang="ja">${escapeHTML(revealed.nameJa)}</span><p>${escapeHTML(revealed.note)}</p></div></div>`:''}
      ${!pending?`<button class="button primary" data-action="gacha-draw" ${collection.available?'':'disabled'}>${done?'已集滿全部工具':collection.available?`用 ${coinDisplay(GACHA_COST)} 枚扭蛋幣抽 1 次`:collection.banked?'抽獎機會已保留':'扭蛋幣不足'}</button>`:''}
      ${done&&!pending?'<div class="gacha-complete" role="status">🏆 日本工具收藏・全制霸紀念章</div>':''}</div></section>`;
  }

  const TOOL_SILHOUETTES = {"adjustable":"M124 4h1v1h-1zM126 4h1v1h-1zM118 5h9v1h-9zM115 6h12v1h-12zM113 7h13v1h-13zM112 8h13v1h-13zM111 9h13v1h-13zM110 10h14v1h-14zM109 11h14v1h-14zM130 11h1v1h-1zM132 11h1v1h-1zM108 12h14v1h-14zM129 12h4v2h-4zM47 14h9v1h-9zM108 13h13v2h-13zM128 14h5v1h-5zM44 15h15v1h-15zM107 15h15v1h-15zM127 15h6v1h-6zM43 16h18v1h-18zM107 16h16v1h-16zM126 16h7v1h-7zM41 17h8v1h-8zM51 17h11v1h-11zM107 17h17v1h-17zM125 17h8v1h-8zM40 18h4v1h-4zM55 18h9v1h-9zM39 19h3v1h-3zM57 19h7v1h-7zM108 18h25v2h-25zM38 20h2v1h-2zM58 20h7v1h-7zM79 20h2v1h-2zM37 21h2v1h-2zM59 21h7v1h-7zM76 21h8v1h-8zM108 20h24v2h-24zM36 22h2v1h-2zM60 22h6v1h-6zM74 22h11v1h-11zM109 22h23v1h-23zM35 23h2v1h-2zM61 23h6v1h-6zM73 23h4v1h-4zM79 23h7v1h-7zM109 23h22v1h-22zM35 24h1v1h-1zM62 24h5v1h-5zM72 24h2v1h-2zM80 24h6v1h-6zM109 24h21v1h-21zM63 25h4v1h-4zM81 25h6v1h-6zM109 25h19v1h-19zM63 26h5v1h-5zM82 26h5v1h-5zM108 26h18v1h-18zM64 27h4v1h-4zM108 27h17v1h-17zM63 28h5v1h-5zM108 28h16v1h-16zM62 29h6v1h-6zM82 27h4v3h-4zM107 29h16v1h-16zM61 30h7v1h-7zM81 30h5v1h-5zM106 30h16v1h-16zM60 31h8v1h-8zM81 31h4v1h-4zM102 31h1v1h-1zM104 31h17v1h-17zM59 32h10v1h-10zM80 32h5v1h-5zM101 32h19v1h-19zM45 33h1v1h-1zM56 33h14v1h-14zM80 33h4v1h-4zM100 33h19v1h-19zM44 34h4v1h-4zM54 34h17v1h-17zM79 34h4v1h-4zM99 34h20v1h-20zM43 35h32v1h-32zM78 35h4v1h-4zM96 35h1v1h-1zM98 35h22v1h-22zM43 36h39v1h-39zM95 36h26v1h-26zM42 37h40v1h-40zM95 37h27v1h-27zM42 38h41v1h-41zM94 38h28v2h-28zM42 39h42v2h-42zM93 40h29v1h-29zM41 41h43v1h-43zM32 42h6v1h-6zM40 42h44v1h-44zM32 43h53v2h-53zM93 41h30v4h-30zM33 45h53v1h-53zM92 45h31v1h-31zM33 46h54v1h-54zM91 46h32v1h-32zM34 47h89v1h-89zM35 48h87v1h-87zM36 49h86v1h-86zM37 50h85v1h-85zM38 51h83v1h-83zM37 52h84v1h-84zM30 53h2v1h-2zM36 53h84v1h-84zM30 54h89v1h-89zM30 55h88v1h-88zM29 56h88v1h-88zM29 57h87v1h-87zM29 58h86v1h-86zM29 59h84v1h-84zM29 60h81v1h-81zM29 61h80v1h-80zM29 62h79v1h-79zM29 63h78v1h-78zM30 64h76v1h-76zM31 65h72v1h-72zM30 66h72v1h-72zM29 67h72v1h-72zM28 68h71v1h-71zM27 69h70v1h-70zM26 70h67v1h-67zM25 71h64v1h-64zM24 72h63v1h-63zM22 73h64v1h-64zM21 74h64v2h-64zM20 76h66v1h-66zM21 77h66v1h-66zM20 78h68v1h-68zM19 79h81v1h-81zM18 80h86v1h-86zM18 81h88v1h-88zM17 82h91v1h-91zM17 83h92v1h-92zM16 84h93v1h-93zM17 85h93v2h-93zM16 87h95v1h-95zM15 88h96v1h-96zM14 89h97v1h-97zM12 90h99v1h-99zM12 91h100v1h-100zM11 92h102v3h-102zM10 95h102v1h-102zM10 96h103v1h-103zM10 97h104v1h-104zM10 98h105v2h-105zM10 100h106v1h-106zM10 101h107v1h-107zM11 102h107v1h-107zM11 103h108v1h-108zM11 104h110v1h-110zM12 105h110v1h-110zM12 106h111v1h-111zM13 107h110v1h-110zM13 108h111v1h-111zM14 109h111v1h-111zM15 110h110v1h-110zM16 111h109v1h-109zM17 112h108v1h-108zM18 113h107v1h-107zM18 114h108v1h-108zM17 115h110v2h-110zM16 117h112v1h-112zM15 118h114v1h-114zM14 119h116v3h-116zM13 122h118v7h-118zM12 129h119v1h-119zM12 130h120v2h-120zM11 132h122v1h-122zM12 133h120v1h-120zM14 134h117v1h-117zM17 135h110v1h-110zM22 136h100v1h-100zM28 137h88v1h-88zM37 138h69v1h-69zM53 139h38v1h-38z","cablecutter":"M44 2h7v1h-7zM74 2h5v1h-5zM42 3h12v1h-12zM71 3h10v1h-10zM40 4h16v1h-16zM70 4h12v1h-12zM38 5h6v1h-6zM51 5h6v1h-6zM69 5h14v1h-14zM37 6h4v1h-4zM54 6h5v1h-5zM68 6h15v1h-15zM35 7h5v1h-5zM55 7h5v1h-5zM67 7h17v1h-17zM34 8h4v1h-4zM56 8h5v1h-5zM66 8h18v1h-18zM33 9h4v1h-4zM55 9h7v1h-7zM65 9h19v1h-19zM32 10h3v1h-3zM54 10h30v1h-30zM32 11h2v1h-2zM50 11h34v1h-34zM31 12h2v1h-2zM47 12h37v1h-37zM110 12h6v1h-6zM30 13h3v1h-3zM46 13h38v1h-38zM107 13h12v1h-12zM29 14h3v1h-3zM44 14h40v1h-40zM106 14h13v1h-13zM28 15h3v1h-3zM43 15h40v1h-40zM104 15h13v1h-13zM28 16h2v1h-2zM42 16h41v1h-41zM103 16h13v1h-13zM27 17h2v1h-2zM102 17h13v1h-13zM26 18h3v1h-3zM41 17h41v2h-41zM102 18h12v1h-12zM122 18h3v1h-3zM26 19h2v1h-2zM40 19h43v1h-43zM40 20h44v1h-44zM101 19h12v2h-12zM122 19h4v2h-4zM25 20h2v2h-2zM122 21h5v1h-5zM39 21h45v2h-45zM100 21h12v2h-12zM24 22h2v2h-2zM38 23h46v1h-46zM122 22h6v2h-6zM37 24h46v1h-46zM121 24h7v1h-7zM23 24h2v2h-2zM37 25h45v1h-45zM120 25h8v1h-8zM36 26h45v1h-45zM100 23h11v4h-11zM119 26h9v1h-9zM22 26h2v2h-2zM35 27h45v1h-45zM101 27h11v1h-11zM118 27h10v1h-10zM35 28h44v1h-44zM101 28h12v1h-12zM116 28h12v1h-12zM21 28h2v2h-2zM35 29h43v1h-43zM101 29h27v1h-27zM21 30h1v1h-1zM102 30h26v2h-26zM20 31h2v2h-2zM101 32h26v1h-26zM20 33h1v1h-1zM100 33h27v1h-27zM35 30h42v5h-42zM98 34h28v1h-28zM19 34h2v2h-2zM36 35h41v1h-41zM97 35h28v1h-28zM96 36h27v1h-27zM36 36h42v2h-42zM96 37h24v1h-24zM36 38h43v1h-43zM95 38h20v1h-20zM19 36h1v4h-1zM35 39h44v1h-44zM94 39h20v1h-20zM34 40h45v1h-45zM93 40h20v1h-20zM33 41h4v1h-4zM38 41h41v1h-41zM91 41h22v1h-22zM32 42h3v1h-3zM39 42h40v1h-40zM31 43h3v1h-3zM40 43h40v1h-40zM31 44h2v1h-2zM41 44h40v1h-40zM90 42h22v3h-22zM30 45h2v1h-2zM40 45h44v1h-44zM89 45h23v1h-23zM29 46h2v1h-2zM39 46h46v1h-46zM88 46h24v1h-24zM28 47h3v1h-3zM40 47h46v1h-46zM87 47h25v1h-25zM28 48h2v1h-2zM41 48h72v2h-72zM27 49h2v2h-2zM40 50h74v1h-74zM39 51h76v1h-76zM26 51h2v2h-2zM38 52h77v1h-77zM26 53h1v1h-1zM37 53h78v1h-78zM37 54h79v1h-79zM36 55h79v1h-79zM35 56h80v3h-80zM36 59h79v1h-79zM36 60h78v1h-78zM37 61h77v1h-77zM36 62h77v1h-77zM29 63h5v1h-5zM35 63h77v1h-77zM26 64h86v1h-86zM24 65h87v1h-87zM22 66h87v1h-87zM21 67h87v1h-87zM20 68h85v1h-85zM19 69h85v1h-85zM19 70h72v1h-72zM93 70h10v1h-10zM18 71h72v1h-72zM94 71h9v1h-9zM18 72h71v1h-71zM95 72h7v1h-7zM94 73h8v1h-8zM17 73h71v2h-71zM94 74h7v1h-7zM16 75h71v1h-71zM93 75h8v2h-8zM16 76h70v2h-70zM94 77h6v1h-6zM16 78h71v1h-71zM95 78h5v1h-5zM16 79h72v1h-72zM16 80h73v1h-73zM17 81h73v1h-73zM17 82h74v1h-74zM16 83h79v1h-79zM16 84h80v1h-80zM16 85h81v1h-81zM17 86h81v1h-81zM17 87h83v1h-83zM17 88h84v1h-84zM18 89h83v1h-83zM18 90h12v1h-12zM32 90h69v1h-69zM19 91h10v1h-10zM33 91h67v1h-67zM20 92h8v1h-8zM34 92h67v1h-67zM20 93h7v1h-7zM35 93h67v1h-67zM21 94h5v2h-5zM36 94h66v2h-66zM22 96h3v1h-3zM35 96h67v3h-67zM34 99h67v1h-67zM33 100h68v2h-68zM32 102h69v1h-69zM31 103h71v1h-71zM32 104h71v1h-71zM32 105h74v1h-74zM31 106h77v1h-77zM31 107h78v1h-78zM30 108h80v1h-80zM29 109h82v4h-82zM28 113h84v2h-84zM27 115h86v1h-86zM26 116h88v1h-88zM25 117h91v1h-91zM25 118h92v1h-92zM24 119h94v1h-94zM23 120h96v1h-96zM21 121h99v1h-99zM21 122h100v2h-100zM20 124h101v1h-101zM20 125h102v6h-102zM19 131h103v1h-103zM19 132h104v1h-104zM18 133h105v1h-105zM19 134h104v1h-104zM20 135h102v1h-102zM22 136h98v1h-98zM26 137h90v1h-90zM31 138h80v1h-80zM40 139h62v1h-62zM56 140h30v1h-30z","caliper":"M71 2h7v1h-7zM70 3h11v1h-11zM69 4h13v1h-13zM68 5h15v1h-15zM67 6h17v1h-17zM66 7h19v2h-19zM65 9h21v1h-21zM64 10h22v1h-22zM63 11h24v1h-24zM61 12h27v1h-27zM91 12h5v1h-5zM57 13h41v1h-41zM54 14h46v1h-46zM53 15h48v1h-48zM52 16h37v1h-37zM94 16h8v1h-8zM51 17h36v1h-36zM95 17h7v1h-7zM50 18h36v1h-36zM50 19h35v1h-35zM96 18h7v2h-7zM50 20h34v1h-34zM49 21h35v1h-35zM97 20h7v2h-7zM48 22h37v1h-37zM31 23h5v1h-5zM46 23h39v1h-39zM30 24h8v1h-8zM98 22h6v3h-6zM29 25h10v1h-10zM45 24h41v2h-41zM29 26h11v1h-11zM44 26h42v1h-42zM99 25h5v2h-5zM29 27h12v1h-12zM43 27h44v1h-44zM100 27h4v1h-4zM101 28h2v1h-2zM15 31h6v1h-6zM29 28h59v4h-59zM13 32h11v1h-11zM28 32h60v1h-60zM12 33h14v1h-14zM27 33h61v1h-61zM12 34h76v3h-76zM12 37h75v1h-75zM12 38h74v1h-74zM12 39h73v2h-73zM112 40h2v1h-2zM111 41h10v1h-10zM13 41h71v2h-71zM110 42h12v1h-12zM13 43h70v1h-70zM110 43h14v1h-14zM13 44h69v1h-69zM109 44h16v1h-16zM14 45h68v1h-68zM108 45h17v1h-17zM14 46h69v1h-69zM108 46h18v1h-18zM14 47h70v1h-70zM107 47h19v1h-19zM15 48h70v1h-70zM106 48h20v1h-20zM16 49h70v1h-70zM89 49h4v1h-4zM105 49h21v1h-21zM16 50h71v1h-71zM88 50h6v1h-6zM104 50h22v1h-22zM17 51h78v1h-78zM103 51h23v1h-23zM18 52h78v1h-78zM98 52h28v1h-28zM19 53h106v1h-106zM21 54h103v1h-103zM22 55h102v1h-102zM23 56h99v1h-99zM22 57h99v1h-99zM21 58h98v1h-98zM19 59h99v1h-99zM18 60h99v1h-99zM17 61h99v1h-99zM16 62h99v1h-99zM15 63h98v1h-98zM15 64h97v1h-97zM14 65h97v1h-97zM14 66h96v1h-96zM14 67h95v1h-95zM15 68h94v1h-94zM16 69h92v1h-92zM18 70h89v1h-89zM22 71h2v1h-2zM27 71h75v1h-75zM28 72h72v1h-72zM29 73h70v1h-70zM28 74h70v1h-70zM27 75h72v1h-72zM27 76h73v1h-73zM26 77h75v2h-75zM25 79h77v2h-77zM24 81h78v2h-78zM23 83h79v1h-79zM23 84h78v4h-78zM23 88h77v3h-77zM23 91h78v1h-78zM24 92h77v3h-77zM25 95h76v1h-76zM25 96h74v1h-74zM26 97h72v1h-72zM26 98h71v1h-71zM27 99h69v2h-69zM28 101h69v1h-69zM29 102h69v1h-69zM30 103h4v1h-4zM35 103h64v1h-64zM31 104h2v1h-2zM36 104h64v1h-64zM37 105h67v1h-67zM36 106h69v2h-69zM36 108h70v1h-70zM35 109h71v2h-71zM36 111h71v1h-71zM35 112h72v1h-72zM34 113h74v1h-74zM33 114h76v1h-76zM30 115h83v2h-83zM29 117h85v1h-85zM28 118h87v1h-87zM27 119h89v1h-89zM26 120h91v1h-91zM25 121h92v1h-92zM25 122h93v4h-93zM24 126h94v3h-94zM24 129h95v3h-95zM23 132h96v1h-96zM23 133h97v2h-97zM24 135h95v1h-95zM27 136h89v1h-89zM31 137h81v1h-81zM36 138h71v1h-71zM45 139h54v1h-54zM60 140h23v1h-23z","circularsaw":"M82 2h5v1h-5zM79 3h8v1h-8zM77 4h10v1h-10zM67 5h3v1h-3zM75 5h13v1h-13zM66 6h5v1h-5zM74 6h15v1h-15zM92 6h9v1h-9zM64 7h8v1h-8zM73 7h28v1h-28zM64 8h37v1h-37zM57 9h2v1h-2zM63 9h38v1h-38zM55 10h5v1h-5zM62 10h40v1h-40zM55 11h48v1h-48zM54 12h54v1h-54zM53 13h58v1h-58zM52 14h61v1h-61zM51 15h62v1h-62zM50 16h63v1h-63zM50 17h62v1h-62zM49 18h63v1h-63zM49 19h64v1h-64zM49 20h65v1h-65zM49 21h66v1h-66zM48 22h68v1h-68zM47 23h70v1h-70zM42 24h3v1h-3zM46 24h74v1h-74zM42 25h79v1h-79zM42 26h81v1h-81zM42 27h82v1h-82zM42 28h83v1h-83zM42 29h84v1h-84zM43 30h82v1h-82zM43 31h81v1h-81zM43 32h79v1h-79zM43 33h78v1h-78zM42 34h78v1h-78zM41 35h79v1h-79zM40 36h81v1h-81zM40 37h82v1h-82zM40 38h84v1h-84zM41 39h84v1h-84zM41 40h85v1h-85zM42 41h84v1h-84zM43 42h84v1h-84zM43 43h85v2h-85zM43 45h86v1h-86zM42 46h87v1h-87zM41 47h87v1h-87zM40 48h85v1h-85zM40 49h84v1h-84zM40 50h83v1h-83zM41 51h82v1h-82zM43 52h81v1h-81zM44 53h81v1h-81zM45 54h80v1h-80zM46 55h80v1h-80zM47 56h79v1h-79zM48 57h78v1h-78zM49 58h77v1h-77zM48 59h79v1h-79zM47 60h80v1h-80zM42 61h85v1h-85zM40 62h87v1h-87zM38 63h89v1h-89zM37 64h86v1h-86zM36 65h86v1h-86zM36 66h85v1h-85zM35 67h86v1h-86zM34 68h87v1h-87zM34 69h88v2h-88zM33 71h89v1h-89zM32 72h90v1h-90zM31 73h90v1h-90zM31 74h86v1h-86zM118 74h3v1h-3zM30 75h86v1h-86zM29 76h86v2h-86zM28 78h87v1h-87zM28 79h88v1h-88zM27 80h89v1h-89zM27 81h88v2h-88zM26 83h88v1h-88zM26 84h87v2h-87zM26 86h86v1h-86zM26 87h85v2h-85zM26 89h84v1h-84zM26 90h83v1h-83zM27 91h82v1h-82zM28 92h82v1h-82zM27 93h82v1h-82zM21 94h4v1h-4zM26 94h83v1h-83zM19 95h90v1h-90zM19 96h91v1h-91zM19 97h90v1h-90zM20 98h88v1h-88zM21 99h86v1h-86zM22 100h84v1h-84zM22 101h83v1h-83zM22 102h82v1h-82zM21 103h82v2h-82zM21 105h83v1h-83zM21 106h84v1h-84zM20 107h87v1h-87zM19 108h89v1h-89zM16 109h94v2h-94zM16 111h95v1h-95zM18 112h93v1h-93zM26 113h86v1h-86zM27 114h85v1h-85zM28 115h84v1h-84zM29 116h84v1h-84zM28 117h86v1h-86zM27 118h90v1h-90zM26 119h92v1h-92zM26 120h93v1h-93zM25 121h94v1h-94zM24 122h96v1h-96zM24 123h97v1h-97zM23 124h98v5h-98zM22 129h100v1h-100zM21 130h102v1h-102zM19 131h106v2h-106zM20 133h104v1h-104zM24 134h96v1h-96zM28 135h89v1h-89zM33 136h78v1h-78zM42 137h60v1h-60zM55 138h36v1h-36z","combination":"M58 2h7v1h-7zM71 2h5v1h-5zM57 3h21v1h-21zM53 4h1v1h-1zM55 4h25v1h-25zM52 5h28v1h-28zM51 6h30v1h-30zM50 7h32v1h-32zM49 8h34v1h-34zM46 9h41v1h-41zM45 10h44v1h-44zM45 11h45v1h-45zM44 12h47v1h-47zM44 13h48v1h-48zM43 14h49v2h-49zM42 16h50v2h-50zM109 17h6v1h-6zM41 18h51v1h-51zM108 18h7v1h-7zM106 19h8v1h-8zM40 19h51v2h-51zM105 20h9v1h-9zM40 21h49v1h-49zM105 21h8v1h-8zM120 21h1v1h-1zM40 22h48v1h-48zM104 22h8v1h-8zM119 22h3v1h-3zM103 23h9v1h-9zM118 23h4v1h-4zM40 23h47v2h-47zM103 24h8v1h-8zM117 24h5v1h-5zM40 25h48v1h-48zM103 25h9v1h-9zM116 25h6v1h-6zM40 26h49v1h-49zM103 26h10v1h-10zM115 26h7v1h-7zM40 27h50v1h-50zM91 27h3v1h-3zM103 27h19v1h-19zM40 28h54v1h-54zM40 29h55v1h-55zM40 30h56v1h-56zM103 28h18v3h-18zM40 31h55v1h-55zM102 31h18v1h-18zM101 32h18v1h-18zM39 32h55v2h-55zM100 33h17v1h-17zM39 34h54v1h-54zM99 34h14v1h-14zM40 35h52v1h-52zM98 35h14v1h-14zM40 36h51v1h-51zM96 36h15v1h-15zM41 37h49v1h-49zM96 37h14v1h-14zM42 38h47v1h-47zM43 39h45v1h-45zM95 38h15v2h-15zM42 40h45v1h-45zM95 40h16v1h-16zM42 41h44v1h-44zM43 42h44v1h-44zM94 41h17v2h-17zM44 43h44v1h-44zM93 43h17v1h-17zM45 44h44v1h-44zM46 45h43v1h-43zM92 44h18v2h-18zM47 46h41v1h-41zM93 46h17v1h-17zM46 47h41v1h-41zM92 47h19v1h-19zM45 48h42v1h-42zM92 48h20v1h-20zM44 49h44v1h-44zM91 49h21v1h-21zM43 50h46v1h-46zM90 50h23v1h-23zM40 51h73v1h-73zM40 52h72v3h-72zM41 55h71v2h-71zM42 57h70v2h-70zM43 59h69v2h-69zM42 61h69v1h-69zM41 62h70v1h-70zM31 64h2v1h-2zM41 63h69v2h-69zM29 65h5v1h-5zM40 65h69v1h-69zM27 66h6v1h-6zM39 66h69v1h-69zM26 67h7v1h-7zM39 67h66v1h-66zM25 68h8v1h-8zM39 68h65v1h-65zM24 69h8v1h-8zM39 69h64v1h-64zM39 70h63v1h-63zM23 70h9v2h-9zM39 71h64v1h-64zM39 72h65v1h-65zM22 72h10v2h-10zM39 73h66v1h-66zM40 74h66v1h-66zM21 74h12v2h-12zM41 75h66v1h-66zM20 76h13v1h-13zM42 76h66v1h-66zM20 77h14v1h-14zM43 77h65v1h-65zM20 78h15v1h-15zM44 78h65v1h-65zM20 79h16v1h-16zM43 79h66v1h-66zM20 80h18v1h-18zM42 80h67v1h-67zM20 81h89v1h-89zM20 82h90v2h-90zM20 84h89v2h-89zM21 86h88v1h-88zM21 87h87v1h-87zM22 88h86v1h-86zM22 89h85v2h-85zM23 91h83v1h-83zM24 92h83v2h-83zM25 94h81v1h-81zM26 95h79v1h-79zM27 96h77v1h-77zM28 97h76v1h-76zM30 98h74v1h-74zM31 99h73v1h-73zM32 100h72v1h-72zM31 101h73v1h-73zM31 102h74v1h-74zM31 103h75v1h-75zM31 104h79v1h-79zM30 105h81v1h-81zM29 106h83v3h-83zM30 109h83v3h-83zM30 112h84v1h-84zM29 113h86v1h-86zM28 114h88v1h-88zM27 115h90v2h-90zM26 117h92v1h-92zM25 118h94v1h-94zM24 119h96v1h-96zM23 120h98v4h-98zM22 124h99v2h-99zM22 126h100v5h-100zM21 131h101v1h-101zM20 132h103v1h-103zM21 133h102v2h-102zM24 135h98v1h-98zM28 136h89v1h-89zM33 137h78v1h-78zM40 138h63v1h-63zM55 139h36v1h-36z","cutter":"M62 2h5v1h-5zM61 3h8v1h-8zM95 3h2v1h-2zM61 4h10v1h-10zM95 4h3v1h-3zM61 5h11v1h-11zM94 5h5v1h-5zM60 6h13v1h-13zM94 6h6v1h-6zM60 7h14v1h-14zM94 7h7v1h-7zM60 8h15v1h-15zM93 8h9v1h-9zM60 9h16v1h-16zM92 9h10v1h-10zM91 10h12v1h-12zM59 10h18v2h-18zM84 11h20v1h-20zM59 12h19v1h-19zM82 12h22v1h-22zM59 13h20v1h-20zM80 13h25v1h-25zM59 14h46v1h-46zM60 15h45v2h-45zM60 17h46v1h-46zM61 18h45v2h-45zM62 20h45v1h-45zM62 21h46v1h-46zM61 22h48v1h-48zM60 23h49v1h-49zM59 24h50v1h-50zM58 25h51v1h-51zM56 26h53v1h-53zM52 27h58v1h-58zM51 28h59v1h-59zM49 29h61v1h-61zM48 30h62v1h-62zM47 31h62v2h-62zM46 33h63v1h-63zM45 34h64v2h-64zM44 36h65v1h-65zM43 37h66v1h-66zM42 38h67v1h-67zM41 39h68v2h-68zM40 41h68v1h-68zM39 42h69v1h-69zM39 43h68v1h-68zM38 44h69v1h-69zM38 45h68v1h-68zM37 46h67v1h-67zM37 47h66v1h-66zM38 48h64v2h-64zM38 50h65v1h-65zM37 51h67v1h-67zM36 52h69v1h-69zM36 53h70v1h-70zM36 54h72v1h-72zM35 55h74v3h-74zM34 58h75v1h-75zM34 59h76v2h-76zM34 61h77v1h-77zM35 62h77v1h-77zM36 63h76v2h-76zM36 65h77v1h-77zM36 66h76v2h-76zM35 68h77v1h-77zM34 69h78v1h-78zM33 70h78v2h-78zM32 72h79v1h-79zM31 73h80v1h-80zM31 74h81v1h-81zM30 75h83v1h-83zM29 76h84v1h-84zM28 77h85v1h-85zM27 78h18v1h-18zM46 78h67v1h-67zM26 79h18v1h-18zM47 79h67v1h-67zM48 80h66v1h-66zM25 80h18v2h-18zM49 81h64v1h-64zM24 82h19v1h-19zM50 82h63v1h-63zM24 83h20v1h-20zM23 84h21v2h-21zM51 83h62v3h-62zM23 86h20v1h-20zM50 86h62v1h-62zM24 87h18v1h-18zM49 87h63v1h-63zM23 88h20v1h-20zM46 88h65v1h-65zM23 89h19v1h-19zM45 89h65v1h-65zM23 90h18v1h-18zM46 90h63v1h-63zM23 91h17v1h-17zM45 91h64v1h-64zM23 92h16v1h-16zM45 92h63v1h-63zM23 93h15v1h-15zM44 93h63v1h-63zM22 94h15v1h-15zM43 94h63v1h-63zM21 95h15v1h-15zM42 95h64v1h-64zM20 96h15v1h-15zM41 96h65v1h-65zM20 97h10v1h-10zM40 97h67v1h-67zM19 98h10v1h-10zM39 98h69v1h-69zM18 99h10v1h-10zM39 99h70v1h-70zM18 100h9v1h-9zM39 100h73v1h-73zM17 101h8v1h-8zM39 101h74v1h-74zM17 102h7v1h-7zM39 102h75v1h-75zM16 103h6v1h-6zM38 103h77v1h-77zM16 104h5v1h-5zM37 104h78v1h-78zM15 105h4v1h-4zM36 105h79v1h-79zM15 106h3v1h-3zM36 106h80v1h-80zM15 107h2v1h-2zM35 107h81v1h-81zM15 108h1v1h-1zM34 108h82v1h-82zM34 109h83v2h-83zM33 111h84v1h-84zM32 112h85v1h-85zM27 113h90v1h-90zM26 114h92v1h-92zM25 115h94v1h-94zM24 116h96v1h-96zM23 117h98v1h-98zM23 118h99v1h-99zM22 119h100v2h-100zM21 121h101v1h-101zM21 122h102v7h-102zM20 129h103v1h-103zM20 130h104v2h-104zM19 132h106v2h-106zM20 134h104v1h-104zM21 135h102v1h-102zM24 136h97v1h-97zM28 137h88v1h-88zM34 138h76v1h-76zM43 139h59v1h-59zM59 140h26v1h-26z","drill":"M86 3h5v1h-5zM54 4h4v1h-4zM84 4h8v1h-8zM54 5h5v1h-5zM78 5h1v1h-1zM82 5h17v1h-17zM53 6h7v1h-7zM76 6h4v1h-4zM81 6h18v1h-18zM52 7h8v1h-8zM75 7h25v1h-25zM52 8h9v1h-9zM72 8h29v1h-29zM51 9h11v1h-11zM69 9h34v1h-34zM51 10h13v1h-13zM67 10h38v1h-38zM50 11h15v1h-15zM66 11h41v1h-41zM50 12h58v1h-58zM49 13h58v1h-58zM49 14h57v1h-57zM49 15h58v1h-58zM119 15h4v1h-4zM48 16h60v1h-60zM117 16h7v1h-7zM48 17h61v1h-61zM115 17h9v1h-9zM48 18h62v1h-62zM113 18h12v1h-12zM48 19h77v1h-77zM47 20h78v3h-78zM47 23h79v2h-79zM48 25h78v3h-78zM49 28h77v2h-77zM50 30h76v2h-76zM51 32h74v2h-74zM50 34h75v1h-75zM49 35h76v1h-76zM49 36h75v2h-75zM48 38h75v1h-75zM47 39h76v1h-76zM47 40h75v1h-75zM47 41h74v1h-74zM46 42h74v1h-74zM29 43h5v1h-5zM37 43h2v1h-2zM45 43h74v1h-74zM24 44h93v1h-93zM23 45h93v1h-93zM22 46h93v1h-93zM21 47h93v1h-93zM20 48h95v1h-95zM9 49h4v1h-4zM15 49h1v1h-1zM19 49h96v1h-96zM8 50h106v1h-106zM8 51h105v1h-105zM9 52h103v1h-103zM18 53h95v1h-95zM19 54h95v1h-95zM20 55h93v1h-93zM21 56h91v1h-91zM22 57h88v1h-88zM23 58h86v1h-86zM25 59h83v1h-83zM29 60h78v1h-78zM32 61h71v1h-71zM33 62h69v1h-69zM34 63h67v1h-67zM34 64h68v1h-68zM33 65h69v1h-69zM33 66h67v1h-67zM33 67h66v1h-66zM33 68h65v1h-65zM34 69h63v1h-63zM34 70h64v1h-64zM102 70h6v1h-6zM34 71h65v1h-65zM100 71h9v1h-9zM34 72h75v2h-75zM35 74h74v1h-74zM35 75h73v1h-73zM35 76h74v1h-74zM36 77h72v2h-72zM37 79h71v1h-71zM36 80h71v1h-71zM35 81h72v1h-72zM34 82h72v1h-72zM33 83h73v2h-73zM32 85h73v1h-73zM32 86h72v1h-72zM32 87h71v1h-71zM32 88h70v1h-70zM32 89h69v1h-69zM111 89h1v1h-1zM33 90h67v1h-67zM110 90h2v1h-2zM34 91h65v1h-65zM105 91h7v1h-7zM49 92h49v1h-49zM103 92h10v1h-10zM50 93h49v1h-49zM102 93h11v1h-11zM51 94h49v1h-49zM101 94h12v1h-12zM50 95h62v2h-62zM49 97h62v3h-62zM49 100h61v1h-61zM48 101h55v1h-55zM104 101h4v1h-4zM47 102h55v1h-55zM47 103h53v1h-53zM46 104h53v1h-53zM46 105h52v1h-52zM47 106h51v1h-51zM46 107h53v2h-53zM45 109h55v1h-55zM45 110h56v1h-56zM45 111h57v1h-57zM44 112h59v1h-59zM43 113h60v1h-60zM42 114h62v1h-62zM41 115h64v1h-64zM40 116h66v1h-66zM36 117h73v1h-73zM32 118h80v1h-80zM31 119h82v1h-82zM31 120h83v1h-83zM30 121h84v1h-84zM29 122h86v1h-86zM28 123h88v5h-88zM28 128h89v2h-89zM27 130h90v1h-90zM26 131h92v1h-92zM25 132h94v1h-94zM24 133h95v1h-95zM26 134h92v1h-92zM29 135h86v1h-86zM34 136h77v1h-77zM41 137h62v1h-62zM61 138h23v1h-23z","drillbit":"M60 5h12v1h-12zM57 6h18v1h-18zM56 7h32v1h-32zM54 8h36v1h-36zM53 9h39v1h-39zM52 10h41v1h-41zM51 11h43v1h-43zM50 12h44v1h-44zM48 13h47v1h-47zM46 14h49v1h-49zM45 15h50v1h-50zM44 16h51v1h-51zM43 17h52v1h-52zM42 18h52v1h-52zM41 19h53v1h-53zM41 20h52v1h-52zM40 21h52v1h-52zM40 22h53v1h-53zM39 23h54v1h-54zM39 24h55v1h-55zM38 25h57v2h-57zM105 26h3v1h-3zM37 27h59v1h-59zM103 27h6v1h-6zM37 28h60v1h-60zM102 28h7v1h-7zM37 29h62v1h-62zM101 29h8v1h-8zM36 30h73v2h-73zM36 32h72v1h-72zM36 33h71v1h-71zM35 34h73v1h-73zM35 35h74v1h-74zM36 36h75v1h-75zM36 37h74v1h-74zM36 38h73v2h-73zM36 40h74v1h-74zM37 41h71v1h-71zM109 41h2v1h-2zM37 42h70v1h-70zM38 43h65v1h-65zM104 43h2v1h-2zM39 44h63v1h-63zM40 45h61v1h-61zM41 46h60v1h-60zM41 47h59v2h-59zM41 49h58v1h-58zM41 50h57v1h-57zM41 51h56v1h-56zM42 52h55v1h-55zM25 53h4v1h-4zM42 53h56v1h-56zM24 54h8v1h-8zM42 54h57v1h-57zM23 55h10v1h-10zM41 55h59v1h-59zM22 56h12v1h-12zM40 56h61v1h-61zM16 57h17v1h-17zM39 57h63v1h-63zM14 58h20v1h-20zM38 58h66v1h-66zM14 59h21v1h-21zM36 59h69v1h-69zM16 60h90v1h-90zM19 61h90v1h-90zM20 62h90v1h-90zM21 63h91v1h-91zM20 64h93v1h-93zM20 65h94v1h-94zM20 66h95v1h-95zM20 67h96v1h-96zM20 68h106v1h-106zM21 69h107v1h-107zM21 70h108v1h-108zM22 71h107v2h-107zM23 73h106v1h-106zM24 74h105v1h-105zM25 75h103v1h-103zM26 76h93v1h-93zM122 76h5v1h-5zM26 77h92v1h-92zM26 78h91v1h-91zM27 79h89v1h-89zM28 80h88v1h-88zM29 81h86v1h-86zM30 82h85v1h-85zM31 83h84v1h-84zM33 84h81v1h-81zM35 85h78v1h-78zM37 86h75v1h-75zM38 87h73v1h-73zM39 88h71v1h-71zM39 89h59v1h-59zM99 89h9v1h-9zM38 90h59v1h-59zM37 91h59v1h-59zM38 92h59v1h-59zM39 93h59v1h-59zM38 94h62v1h-62zM38 95h64v1h-64zM38 96h65v1h-65zM38 97h66v3h-66zM38 100h67v1h-67zM39 101h66v1h-66zM40 102h66v2h-66zM41 104h66v1h-66zM40 105h67v1h-67zM41 106h66v1h-66zM42 107h65v3h-65zM41 110h66v1h-66zM40 111h67v1h-67zM39 112h68v1h-68zM38 113h68v1h-68zM37 114h70v1h-70zM36 115h72v1h-72zM35 116h74v1h-74zM29 117h86v1h-86zM26 118h91v1h-91zM25 119h93v1h-93zM24 120h95v2h-95zM23 122h97v1h-97zM22 123h99v5h-99zM22 128h100v1h-100zM21 129h101v2h-101zM20 131h102v1h-102zM19 132h103v2h-103zM21 134h100v1h-100zM23 135h96v1h-96zM27 136h89v1h-89zM32 137h78v1h-78zM40 138h62v1h-62zM61 139h21v1h-21z","extra-01":"M53 2h4v1h-4zM59 2h1v1h-1zM52 3h10v1h-10zM79 3h3v1h-3zM89 3h2v1h-2zM49 4h14v1h-14zM77 4h6v1h-6zM85 4h6v1h-6zM48 5h17v1h-17zM76 5h15v1h-15zM47 6h19v1h-19zM75 6h16v1h-16zM46 7h21v1h-21zM70 7h22v1h-22zM46 8h47v1h-47zM45 9h51v2h-51zM44 11h51v1h-51zM43 12h53v1h-53zM43 13h54v1h-54zM43 14h56v1h-56zM103 14h2v1h-2zM106 14h3v1h-3zM43 15h57v1h-57zM101 15h9v1h-9zM43 16h70v1h-70zM43 17h71v2h-71zM43 19h72v1h-72zM43 20h73v2h-73zM36 23h2v1h-2zM26 24h2v1h-2zM30 24h9v1h-9zM44 22h73v3h-73zM25 25h15v1h-15zM45 25h72v1h-72zM23 26h18v1h-18zM46 26h71v1h-71zM47 27h71v1h-71zM22 27h20v2h-20zM21 29h21v1h-21zM21 30h22v1h-22zM48 28h70v3h-70zM20 31h23v1h-23zM48 31h69v1h-69zM21 32h23v1h-23zM47 32h70v1h-70zM21 33h24v1h-24zM46 33h71v1h-71zM21 34h96v1h-96zM21 35h95v1h-95zM22 36h94v1h-94zM22 37h93v1h-93zM22 38h92v1h-92zM23 39h90v2h-90zM24 41h88v1h-88zM24 42h85v1h-85zM23 43h84v1h-84zM22 44h84v1h-84zM22 45h83v1h-83zM21 46h83v2h-83zM21 48h84v2h-84zM21 50h83v1h-83zM21 51h82v1h-82zM21 52h83v1h-83zM22 53h82v1h-82zM22 54h81v1h-81zM23 55h80v1h-80zM24 56h78v2h-78zM25 58h78v1h-78zM26 59h78v1h-78zM27 60h79v1h-79zM28 61h79v1h-79zM30 62h78v1h-78zM32 63h77v1h-77zM33 64h76v1h-76zM34 65h76v1h-76zM35 66h75v1h-75zM37 67h74v1h-74zM38 68h73v1h-73zM41 69h69v1h-69zM43 70h67v1h-67zM45 71h65v1h-65zM49 72h61v1h-61zM50 73h59v1h-59zM51 74h58v1h-58zM50 75h58v1h-58zM49 76h59v1h-59zM48 77h60v1h-60zM47 78h60v1h-60zM47 79h59v1h-59zM46 80h59v1h-59zM46 81h58v1h-58zM45 82h58v1h-58zM45 83h56v1h-56zM45 84h55v1h-55zM45 85h54v1h-54zM45 86h53v1h-53zM44 87h54v4h-54zM45 91h53v1h-53zM46 92h51v1h-51zM47 93h49v1h-49zM48 94h47v1h-47zM47 95h47v1h-47zM46 96h48v1h-48zM46 97h49v1h-49zM45 98h50v1h-50zM44 99h52v1h-52zM43 100h54v1h-54zM42 101h55v2h-55zM42 103h56v2h-56zM41 105h57v1h-57zM41 106h58v1h-58zM42 107h58v1h-58zM42 108h60v1h-60zM42 109h61v1h-61zM41 110h62v1h-62zM40 111h64v1h-64zM39 112h65v2h-65zM39 114h66v1h-66zM38 115h68v1h-68zM37 116h70v1h-70zM35 117h75v1h-75zM32 118h80v2h-80zM31 120h82v1h-82zM30 121h84v1h-84zM29 122h86v6h-86zM29 128h87v1h-87zM28 129h89v1h-89zM28 130h90v1h-90zM28 131h91v1h-91zM27 132h93v1h-93zM28 133h91v1h-91zM29 134h88v1h-88zM31 135h82v1h-82zM33 136h78v1h-78zM38 137h67v1h-67zM50 138h44v1h-44z","extra-02":"M57 3h5v1h-5zM76 3h5v1h-5zM56 4h7v1h-7zM72 4h14v1h-14zM55 5h9v1h-9zM70 5h20v1h-20zM54 6h11v1h-11zM68 6h23v1h-23zM53 7h13v1h-13zM67 7h26v1h-26zM53 8h41v1h-41zM52 9h43v1h-43zM100 9h5v1h-5zM52 10h44v1h-44zM98 10h8v1h-8zM51 11h55v1h-55zM51 12h56v3h-56zM50 15h57v1h-57zM50 16h58v5h-58zM51 21h57v1h-57zM50 22h58v1h-58zM50 23h57v2h-57zM49 25h58v2h-58zM49 27h57v1h-57zM50 28h56v1h-56zM49 29h57v1h-57zM48 30h57v1h-57zM46 31h60v1h-60zM45 32h61v1h-61zM44 33h62v1h-62zM26 34h5v1h-5zM43 34h63v1h-63zM25 35h7v1h-7zM23 36h10v1h-10zM23 37h11v1h-11zM43 35h62v3h-62zM22 38h14v1h-14zM42 38h62v1h-62zM21 39h16v1h-16zM41 39h62v1h-62zM21 40h18v1h-18zM40 40h63v1h-63zM20 41h84v1h-84zM20 42h85v1h-85zM20 43h86v2h-86zM19 45h86v1h-86zM19 46h87v1h-87zM20 47h86v2h-86zM22 49h83v1h-83zM23 50h82v1h-82zM25 51h81v1h-81zM26 52h81v1h-81zM108 52h5v1h-5zM27 53h90v1h-90zM28 54h90v1h-90zM29 55h91v1h-91zM30 56h91v1h-91zM30 57h92v2h-92zM30 59h93v1h-93zM30 60h94v1h-94zM31 61h93v2h-93zM32 63h93v3h-93zM33 66h92v2h-92zM34 68h91v1h-91zM35 69h90v1h-90zM34 70h91v1h-91zM35 71h90v1h-90zM35 72h89v2h-89zM36 74h87v2h-87zM37 76h84v1h-84zM38 77h81v1h-81zM40 78h78v1h-78zM42 79h75v1h-75zM43 80h73v1h-73zM44 81h71v1h-71zM43 82h72v1h-72zM42 83h73v1h-73zM42 84h72v1h-72zM41 85h72v2h-72zM40 87h72v1h-72zM39 88h72v1h-72zM39 89h71v1h-71zM39 90h70v1h-70zM39 91h69v1h-69zM39 92h68v1h-68zM38 93h68v2h-68zM38 95h69v1h-69zM39 96h67v1h-67zM40 97h66v1h-66zM41 98h64v1h-64zM42 99h63v1h-63zM41 100h57v1h-57zM99 100h5v1h-5zM41 101h56v1h-56zM101 101h2v1h-2zM40 102h56v1h-56zM40 103h57v1h-57zM41 104h55v1h-55zM42 105h53v3h-53zM42 108h54v2h-54zM41 110h56v1h-56zM40 111h58v1h-58zM38 112h62v1h-62zM36 113h65v1h-65zM36 114h66v1h-66zM35 115h68v1h-68zM34 116h70v1h-70zM31 117h77v1h-77zM28 118h84v1h-84zM27 119h86v1h-86zM26 120h87v1h-87zM25 121h89v1h-89zM24 122h91v1h-91zM24 123h92v1h-92zM23 124h93v6h-93zM23 130h94v2h-94zM22 132h96v1h-96zM21 133h98v2h-98zM24 135h93v1h-93zM27 136h85v1h-85zM33 137h74v1h-74zM42 138h56v1h-56z","extra-03":"M88 9h2v1h-2zM83 10h12v1h-12zM82 11h15v1h-15zM73 12h7v1h-7zM81 12h18v1h-18zM71 13h29v1h-29zM49 14h6v1h-6zM70 14h32v1h-32zM48 15h8v1h-8zM69 15h35v1h-35zM47 16h10v1h-10zM69 16h44v1h-44zM43 17h15v1h-15zM69 17h46v1h-46zM41 18h17v1h-17zM68 18h48v1h-48zM39 19h20v1h-20zM67 19h50v1h-50zM37 20h22v1h-22zM65 20h53v1h-53zM35 21h24v1h-24zM64 21h55v1h-55zM33 22h27v1h-27zM63 22h57v1h-57zM31 23h30v1h-30zM62 23h58v1h-58zM29 24h92v1h-92zM28 25h93v1h-93zM25 26h96v1h-96zM24 27h98v1h-98zM23 28h99v1h-99zM21 29h101v1h-101zM19 30h103v1h-103zM18 31h104v1h-104zM17 32h104v1h-104zM16 33h106v2h-106zM16 35h105v2h-105zM16 37h104v1h-104zM16 38h16v1h-16zM35 38h85v1h-85zM17 39h12v1h-12zM37 39h83v1h-83zM17 40h10v1h-10zM38 40h81v1h-81zM18 41h7v1h-7zM39 41h79v1h-79zM19 42h4v1h-4zM40 42h78v1h-78zM39 43h78v1h-78zM39 44h77v1h-77zM38 45h78v1h-78zM37 46h79v6h-79zM37 52h78v1h-78zM37 53h77v1h-77zM36 54h77v1h-77zM36 55h76v1h-76zM36 56h74v1h-74zM36 57h72v1h-72zM36 58h68v1h-68zM36 59h67v1h-67zM37 60h65v1h-65zM36 61h66v1h-66zM35 62h68v1h-68zM28 63h75v1h-75zM25 64h79v1h-79zM24 65h80v1h-80zM23 66h82v1h-82zM22 67h82v1h-82zM21 68h83v1h-83zM20 69h84v1h-84zM20 70h83v1h-83zM19 71h84v1h-84zM18 72h86v2h-86zM17 74h88v2h-88zM17 76h89v1h-89zM17 77h90v1h-90zM17 78h91v1h-91zM16 79h93v1h-93zM16 80h94v1h-94zM17 81h93v1h-93zM17 82h92v4h-92zM18 86h90v2h-90zM19 88h88v1h-88zM19 89h87v1h-87zM20 90h87v1h-87zM20 91h88v1h-88zM21 92h88v1h-88zM22 93h87v1h-87zM23 94h86v1h-86zM24 95h85v1h-85zM25 96h84v1h-84zM27 97h82v1h-82zM28 98h81v1h-81zM30 99h78v1h-78zM31 100h76v1h-76zM32 101h75v1h-75zM31 102h75v1h-75zM32 103h73v1h-73zM33 104h73v1h-73zM33 105h74v1h-74zM32 106h79v1h-79zM31 107h83v1h-83zM30 108h85v1h-85zM28 109h88v1h-88zM27 110h89v1h-89zM26 111h91v1h-91zM25 112h92v1h-92zM24 113h94v1h-94zM23 114h96v3h-96zM22 117h98v1h-98zM21 118h100v6h-100zM20 124h102v1h-102zM19 125h104v1h-104zM18 126h106v1h-106zM17 127h109v1h-109zM18 128h107v1h-107zM22 129h100v1h-100zM25 130h92v1h-92zM33 131h76v1h-76zM46 132h51v1h-51z","extra-04":"M48 2h6v1h-6zM47 3h9v1h-9zM46 4h11v1h-11zM89 4h2v1h-2zM45 5h13v1h-13zM87 5h5v1h-5zM44 6h15v1h-15zM86 6h6v1h-6zM44 7h17v1h-17zM84 7h8v1h-8zM43 8h19v1h-19zM64 8h2v1h-2zM82 8h11v1h-11zM43 9h27v1h-27zM81 9h12v1h-12zM42 10h30v1h-30zM79 10h14v1h-14zM42 11h31v1h-31zM74 11h3v1h-3zM78 11h15v1h-15zM41 12h53v2h-53zM40 14h54v6h-54zM39 20h55v1h-55zM40 21h54v1h-54zM39 22h55v1h-55zM38 23h56v1h-56zM37 24h57v1h-57zM36 25h58v2h-58zM36 27h57v1h-57zM36 28h58v1h-58zM35 29h59v1h-59zM34 30h60v1h-60zM33 31h60v2h-60zM119 32h3v1h-3zM116 33h10v1h-10zM115 34h12v1h-12zM34 33h58v3h-58zM35 36h57v2h-57zM114 35h14v3h-14zM113 38h16v1h-16zM34 38h59v2h-59zM35 40h58v1h-58zM113 39h15v2h-15zM36 41h58v1h-58zM37 42h58v1h-58zM112 41h16v2h-16zM112 43h15v1h-15zM38 43h56v2h-56zM112 44h14v1h-14zM38 45h55v1h-55zM111 45h14v1h-14zM38 46h54v1h-54zM101 46h3v1h-3zM110 46h9v1h-9zM39 47h53v1h-53zM100 47h5v1h-5zM108 47h10v1h-10zM38 48h54v1h-54zM99 48h7v1h-7zM107 48h10v1h-10zM31 49h5v1h-5zM37 49h54v1h-54zM99 49h17v1h-17zM27 50h62v1h-62zM98 50h17v1h-17zM27 51h61v1h-61zM97 51h16v1h-16zM26 52h61v1h-61zM95 52h17v1h-17zM25 53h63v1h-63zM94 53h17v1h-17zM24 54h62v1h-62zM21 55h1v1h-1zM23 55h62v1h-62zM93 54h18v2h-18zM20 56h64v1h-64zM92 56h19v1h-19zM19 57h66v1h-66zM91 57h19v1h-19zM19 58h67v1h-67zM90 58h20v1h-20zM18 59h92v1h-92zM17 60h92v1h-92zM17 61h91v2h-91zM16 63h92v3h-92zM16 66h91v2h-91zM16 68h90v1h-90zM17 69h88v1h-88zM17 70h87v1h-87zM16 71h87v2h-87zM16 73h86v1h-86zM17 74h84v1h-84zM17 75h82v1h-82zM18 76h80v1h-80zM19 77h78v1h-78zM20 78h78v1h-78zM21 79h77v1h-77zM22 80h77v1h-77zM21 81h78v1h-78zM22 82h78v1h-78zM23 83h78v1h-78zM25 84h77v1h-77zM27 85h77v1h-77zM29 86h76v1h-76zM30 87h76v1h-76zM31 88h75v1h-75zM31 89h76v2h-76zM32 91h75v1h-75zM32 92h74v1h-74zM33 93h73v1h-73zM39 94h67v1h-67zM40 95h66v1h-66zM41 96h64v1h-64zM40 97h65v2h-65zM39 99h65v1h-65zM38 100h66v1h-66zM38 101h65v1h-65zM37 102h66v1h-66zM37 103h65v1h-65zM37 104h64v1h-64zM37 105h65v1h-65zM37 106h64v2h-64zM37 108h65v1h-65zM37 109h66v1h-66zM36 110h69v1h-69zM35 111h72v1h-72zM35 112h73v1h-73zM35 113h74v1h-74zM34 114h75v2h-75zM33 116h77v2h-77zM33 118h78v1h-78zM32 119h79v1h-79zM31 120h81v1h-81zM30 121h83v1h-83zM29 122h85v2h-85zM28 124h87v2h-87zM27 126h89v1h-89zM26 127h90v2h-90zM26 129h91v4h-91zM25 133h93v1h-93zM24 134h95v1h-95zM23 135h96v1h-96zM25 136h92v1h-92zM30 137h83v1h-83zM36 138h71v1h-71zM50 139h43v1h-43z","extra-05":"M53 4h2v1h-2zM52 5h5v1h-5zM52 6h7v1h-7zM51 7h10v1h-10zM51 8h12v1h-12zM50 9h14v1h-14zM50 10h16v1h-16zM49 11h18v1h-18zM85 11h4v1h-4zM49 12h19v1h-19zM84 12h6v1h-6zM49 13h21v1h-21zM75 13h17v1h-17zM108 13h3v1h-3zM48 14h23v1h-23zM73 14h20v1h-20zM106 14h5v1h-5zM48 15h45v1h-45zM104 15h7v1h-7zM48 16h46v1h-46zM101 16h10v1h-10zM48 17h47v1h-47zM99 17h13v1h-13zM47 18h49v1h-49zM97 18h15v1h-15zM47 19h65v1h-65zM25 20h2v1h-2zM23 21h5v1h-5zM24 22h4v1h-4zM24 23h5v2h-5zM46 20h66v5h-66zM25 25h5v2h-5zM47 25h64v3h-64zM26 27h4v2h-4zM46 28h65v1h-65zM27 29h4v1h-4zM45 29h66v1h-66zM28 30h3v1h-3zM46 30h65v2h-65zM28 31h4v2h-4zM29 33h3v1h-3zM47 32h63v2h-63zM29 34h4v1h-4zM48 34h62v1h-62zM30 35h3v1h-3zM49 35h60v1h-60zM50 36h59v1h-59zM30 36h4v2h-4zM49 37h59v1h-59zM48 38h61v1h-61zM31 38h4v2h-4zM46 39h62v1h-62zM32 40h4v1h-4zM45 40h63v1h-63zM32 41h5v1h-5zM32 42h6v1h-6zM46 41h62v2h-62zM32 43h9v1h-9zM47 43h60v1h-60zM31 44h10v1h-10zM48 44h59v1h-59zM49 45h57v1h-57zM31 45h11v2h-11zM50 46h56v1h-56zM51 47h54v1h-54zM30 47h12v2h-12zM50 48h55v1h-55zM31 49h12v1h-12zM49 49h55v1h-55zM32 50h12v1h-12zM48 50h55v1h-55zM33 51h71v1h-71zM32 52h73v1h-73zM31 53h75v1h-75zM30 54h76v1h-76zM29 55h76v1h-76zM29 56h75v1h-75zM29 57h73v1h-73zM29 58h72v1h-72zM29 59h71v1h-71zM29 60h70v1h-70zM29 61h69v1h-69zM30 62h67v2h-67zM30 64h68v1h-68zM30 65h69v1h-69zM31 66h69v1h-69zM32 67h70v1h-70zM32 68h71v1h-71zM33 69h71v1h-71zM34 70h70v1h-70zM36 71h68v1h-68zM38 72h66v1h-66zM39 73h65v1h-65zM40 74h2v1h-2zM43 74h62v1h-62zM45 75h59v1h-59zM46 76h59v1h-59zM29 77h3v1h-3zM39 77h2v1h-2zM47 77h58v1h-58zM30 78h6v1h-6zM38 78h4v1h-4zM48 78h58v1h-58zM30 79h13v1h-13zM49 79h57v1h-57zM30 80h14v1h-14zM50 80h56v1h-56zM30 81h15v1h-15zM51 81h55v1h-55zM30 82h16v1h-16zM50 82h55v1h-55zM29 83h19v1h-19zM49 83h55v1h-55zM28 84h76v1h-76zM26 85h79v1h-79zM27 86h78v1h-78zM26 87h80v1h-80zM27 88h79v1h-79zM27 89h80v1h-80zM28 90h79v1h-79zM28 91h78v1h-78zM29 92h77v1h-77zM30 93h76v2h-76zM30 95h75v1h-75zM31 96h74v1h-74zM32 97h72v1h-72zM34 98h70v1h-70zM35 99h69v1h-69zM36 100h67v1h-67zM35 101h67v2h-67zM34 103h67v2h-67zM33 105h68v3h-68zM33 108h69v1h-69zM32 109h71v1h-71zM31 110h75v1h-75zM31 111h76v1h-76zM30 112h78v2h-78zM30 114h79v1h-79zM29 115h80v1h-80zM30 116h79v1h-79zM29 117h80v1h-80zM29 118h81v1h-81zM28 119h82v1h-82zM28 120h83v1h-83zM28 121h84v1h-84zM27 122h86v1h-86zM26 123h88v1h-88zM25 124h90v6h-90zM24 130h92v1h-92zM23 131h94v1h-94zM21 132h99v1h-99zM20 133h100v1h-100zM23 134h95v1h-95zM28 135h84v1h-84zM34 136h72v1h-72zM47 137h46v1h-46z","extra-06":"M81 7h2v1h-2zM78 8h6v1h-6zM77 9h8v1h-8zM75 10h11v1h-11zM74 11h13v1h-13zM56 12h2v1h-2zM73 12h14v1h-14zM36 13h3v1h-3zM55 13h4v1h-4zM72 13h16v1h-16zM34 14h10v1h-10zM55 14h11v1h-11zM71 14h17v1h-17zM33 15h13v1h-13zM54 15h15v1h-15zM70 15h19v1h-19zM33 16h15v1h-15zM53 16h36v1h-36zM32 17h18v1h-18zM52 17h37v1h-37zM32 18h57v1h-57zM31 19h58v1h-58zM31 20h59v5h-59zM109 24h4v1h-4zM30 25h60v1h-60zM108 25h8v1h-8zM30 26h61v1h-61zM108 26h10v1h-10zM31 27h60v2h-60zM107 27h12v3h-12zM31 29h61v2h-61zM106 30h13v1h-13zM31 31h62v1h-62zM106 31h12v1h-12zM105 32h13v1h-13zM32 32h62v2h-62zM104 33h14v1h-14zM102 34h15v1h-15zM31 34h63v2h-63zM32 36h62v1h-62zM33 37h62v1h-62zM100 35h17v3h-17zM34 38h62v1h-62zM99 38h19v1h-19zM35 39h62v1h-62zM98 39h21v1h-21zM36 40h83v2h-83zM35 42h85v1h-85zM35 43h86v1h-86zM34 44h88v2h-88zM35 46h87v1h-87zM34 47h88v1h-88zM33 48h89v1h-89zM32 49h90v1h-90zM30 50h92v1h-92zM29 51h93v1h-93zM28 52h93v1h-93zM29 53h92v1h-92zM30 54h90v1h-90zM32 55h88v1h-88zM33 56h87v1h-87zM35 57h84v1h-84zM36 58h83v1h-83zM38 59h80v1h-80zM40 60h77v1h-77zM41 61h75v1h-75zM42 62h73v1h-73zM43 63h70v1h-70zM30 64h8v1h-8zM42 64h69v1h-69zM29 65h10v1h-10zM41 65h69v1h-69zM26 66h83v1h-83zM25 67h83v1h-83zM24 68h84v1h-84zM23 69h84v1h-84zM21 70h85v1h-85zM21 71h84v1h-84zM20 72h84v2h-84zM20 74h83v1h-83zM19 75h83v1h-83zM18 76h83v1h-83zM18 77h82v1h-82zM18 78h81v1h-81zM18 79h80v1h-80zM18 80h81v1h-81zM18 81h82v1h-82zM17 82h84v1h-84zM18 83h84v1h-84zM18 84h86v1h-86zM18 85h87v1h-87zM18 86h88v1h-88zM19 87h88v2h-88zM20 89h88v2h-88zM20 91h89v1h-89zM21 92h88v1h-88zM22 93h87v1h-87zM22 94h88v2h-88zM23 96h87v1h-87zM25 97h85v1h-85zM26 98h72v1h-72zM103 98h7v1h-7zM27 99h70v1h-70zM105 99h5v1h-5zM27 100h69v1h-69zM106 100h5v1h-5zM29 101h67v1h-67zM107 101h3v1h-3zM31 102h64v1h-64zM108 102h3v1h-3zM33 103h62v1h-62zM109 103h1v1h-1zM37 104h1v1h-1zM39 104h2v1h-2zM43 104h52v1h-52zM44 105h51v1h-51zM45 106h51v1h-51zM44 107h52v1h-52zM43 108h53v1h-53zM42 109h53v1h-53zM41 110h54v2h-54zM40 112h56v1h-56zM39 113h58v1h-58zM35 114h69v1h-69zM33 115h73v2h-73zM32 117h75v1h-75zM31 118h77v1h-77zM30 119h79v5h-79zM30 124h80v1h-80zM29 125h82v1h-82zM28 126h86v1h-86zM28 127h88v1h-88zM29 128h87v1h-87zM32 129h80v1h-80zM38 130h71v1h-71zM49 131h56v1h-56zM84 132h10v1h-10z","extra-07":"M60 2h9v1h-9zM58 3h13v1h-13zM57 4h15v1h-15zM56 5h17v1h-17zM55 6h19v1h-19zM53 7h21v1h-21zM52 8h23v1h-23zM50 9h26v1h-26zM49 10h27v1h-27zM46 11h31v1h-31zM42 12h35v1h-35zM40 13h38v1h-38zM37 14h41v1h-41zM36 15h42v1h-42zM35 16h43v1h-43zM34 17h45v1h-45zM33 18h47v1h-47zM27 19h54v1h-54zM25 20h58v1h-58zM24 21h59v1h-59zM23 22h61v1h-61zM22 23h63v1h-63zM21 24h65v2h-65zM21 26h64v1h-64zM20 27h66v1h-66zM20 28h67v1h-67zM20 29h66v1h-66zM94 30h2v1h-2zM20 30h65v2h-65zM21 32h64v1h-64zM92 31h5v2h-5zM21 33h63v1h-63zM91 33h7v1h-7zM21 34h62v1h-62zM90 34h8v1h-8zM22 35h61v1h-61zM89 35h9v1h-9zM22 36h60v1h-60zM23 37h58v2h-58zM88 36h10v3h-10zM24 39h56v1h-56zM25 40h56v1h-56zM87 39h11v2h-11zM26 41h56v1h-56zM86 41h12v1h-12zM26 42h58v1h-58zM85 42h13v1h-13zM25 43h73v1h-73zM25 44h72v1h-72zM26 45h71v1h-71zM27 46h71v1h-71zM27 47h72v1h-72zM26 48h74v1h-74zM101 48h3v1h-3zM26 49h80v1h-80zM27 50h81v1h-81zM28 51h81v1h-81zM28 52h82v1h-82zM28 53h83v1h-83zM30 54h81v1h-81zM33 55h79v1h-79zM37 56h2v1h-2zM40 56h73v1h-73zM41 57h72v1h-72zM42 58h71v1h-71zM41 59h72v1h-72zM40 60h73v1h-73zM39 61h74v2h-74zM38 63h74v2h-74zM39 65h73v1h-73zM26 66h1v1h-1zM28 66h3v1h-3zM39 66h72v1h-72zM24 67h10v1h-10zM38 67h72v1h-72zM21 68h14v1h-14zM37 68h72v1h-72zM20 69h87v1h-87zM19 70h87v1h-87zM18 71h87v2h-87zM17 73h89v1h-89zM16 74h91v1h-91zM17 75h91v1h-91zM16 76h94v1h-94zM15 77h96v1h-96zM16 78h95v1h-95zM16 79h96v1h-96zM15 80h98v4h-98zM14 84h99v4h-99zM15 88h97v3h-97zM16 91h96v1h-96zM16 92h95v1h-95zM17 93h93v2h-93zM18 95h92v2h-92zM19 97h90v1h-90zM20 98h88v1h-88zM21 99h86v1h-86zM22 100h85v1h-85zM23 101h84v1h-84zM25 102h82v1h-82zM27 103h79v1h-79zM28 104h77v1h-77zM29 105h77v1h-77zM29 106h78v1h-78zM29 107h79v1h-79zM29 108h81v1h-81zM29 109h82v1h-82zM29 110h83v2h-83zM29 112h84v2h-84zM30 114h83v1h-83zM30 115h84v1h-84zM31 116h83v2h-83zM32 118h83v1h-83zM33 119h82v1h-82zM32 120h83v1h-83zM31 121h83v1h-83zM30 122h84v1h-84zM29 123h86v1h-86zM28 124h87v1h-87zM28 125h88v1h-88zM27 126h90v1h-90zM26 127h91v5h-91zM25 132h93v1h-93zM24 133h95v1h-95zM23 134h98v2h-98zM24 136h95v1h-95zM29 137h85v1h-85zM35 138h73v1h-73zM49 139h46v1h-46z","extra-08":"M42 2h16v1h-16zM72 2h6v1h-6zM40 3h20v1h-20zM70 3h11v1h-11zM38 4h23v1h-23zM69 4h13v1h-13zM37 5h26v1h-26zM68 5h15v1h-15zM36 6h28v1h-28zM67 6h17v1h-17zM35 7h30v1h-30zM66 7h19v1h-19zM34 8h52v1h-52zM33 9h53v1h-53zM32 10h55v2h-55zM31 12h56v2h-56zM30 14h58v2h-58zM29 16h59v2h-59zM115 17h2v1h-2zM29 18h58v1h-58zM112 18h12v1h-12zM28 19h60v1h-60zM110 19h18v1h-18zM109 20h19v1h-19zM28 20h61v2h-61zM108 21h19v1h-19zM28 22h62v1h-62zM107 22h19v1h-19zM106 23h19v1h-19zM28 23h63v2h-63zM106 24h20v1h-20zM28 25h64v1h-64zM105 25h22v1h-22zM29 26h64v1h-64zM105 26h24v1h-24zM28 27h70v1h-70zM104 27h25v1h-25zM27 28h71v1h-71zM24 29h73v1h-73zM104 28h24v2h-24zM23 30h72v1h-72zM103 30h24v1h-24zM24 31h70v1h-70zM103 31h23v1h-23zM103 32h22v1h-22zM24 32h69v2h-69zM102 33h22v1h-22zM102 34h21v1h-21zM25 34h69v2h-69zM102 35h16v1h-16zM101 36h14v1h-14zM26 36h68v2h-68zM100 37h14v1h-14zM27 38h67v1h-67zM99 38h14v1h-14zM28 39h67v1h-67zM98 39h13v1h-13zM28 40h68v1h-68zM97 40h13v1h-13zM28 41h81v1h-81zM30 42h79v1h-79zM31 43h3v1h-3zM39 43h71v1h-71zM40 44h71v1h-71zM41 45h71v1h-71zM40 46h72v1h-72zM39 47h74v2h-74zM40 49h74v1h-74zM41 50h73v2h-73zM40 52h73v1h-73zM39 53h74v1h-74zM38 54h74v1h-74zM36 55h76v1h-76zM35 56h76v2h-76zM34 58h76v1h-76zM34 59h75v1h-75zM33 60h76v1h-76zM32 61h77v1h-77zM31 62h77v1h-77zM30 63h78v1h-78zM29 64h78v1h-78zM28 65h78v1h-78zM28 66h77v1h-77zM28 67h74v1h-74zM29 68h72v1h-72zM29 69h71v1h-71zM29 70h70v1h-70zM28 71h69v1h-69zM27 72h69v1h-69zM28 73h67v1h-67zM29 74h67v1h-67zM29 75h68v1h-68zM30 76h69v1h-69zM30 77h70v1h-70zM30 78h72v1h-72zM31 79h73v1h-73zM23 80h2v1h-2zM22 81h4v1h-4zM32 80h73v2h-73zM22 82h5v1h-5zM31 82h74v1h-74zM21 83h7v1h-7zM30 83h75v1h-75zM21 84h85v1h-85zM20 85h86v4h-86zM20 89h85v1h-85zM19 90h87v1h-87zM19 91h86v2h-86zM20 93h85v1h-85zM20 94h84v2h-84zM21 96h82v1h-82zM21 97h81v1h-81zM22 98h80v1h-80zM23 99h79v1h-79zM24 100h78v1h-78zM25 101h77v2h-77zM28 103h73v1h-73zM29 104h71v1h-71zM30 105h69v1h-69zM31 106h69v2h-69zM30 108h71v1h-71zM29 109h73v1h-73zM29 110h74v1h-74zM29 111h77v1h-77zM29 112h78v1h-78zM29 113h79v1h-79zM28 114h81v1h-81zM29 115h80v1h-80zM29 116h81v1h-81zM30 117h80v2h-80zM31 119h80v1h-80zM31 120h81v1h-81zM30 121h83v1h-83zM29 122h85v1h-85zM28 123h86v1h-86zM28 124h87v2h-87zM27 126h89v1h-89zM26 127h91v5h-91zM25 132h93v1h-93zM24 133h95v1h-95zM23 134h97v2h-97zM25 136h93v1h-93zM29 137h84v1h-84zM35 138h72v1h-72zM50 139h43v1h-43z","extra-09":"M47 2h16v1h-16zM47 3h19v1h-19zM51 4h17v1h-17zM53 5h17v1h-17zM33 6h1v1h-1zM54 6h18v1h-18zM32 7h3v1h-3zM55 7h18v1h-18zM30 8h5v1h-5zM55 8h2v1h-2zM58 8h16v1h-16zM29 9h5v1h-5zM59 9h16v1h-16zM28 10h5v1h-5zM60 10h16v1h-16zM27 11h6v1h-6zM59 11h18v1h-18zM26 12h6v1h-6zM137 12h1v1h-1zM25 13h7v1h-7zM59 12h19v2h-19zM136 13h3v1h-3zM24 14h8v1h-8zM64 14h15v1h-15zM135 14h4v1h-4zM23 15h10v1h-10zM65 15h14v1h-14zM133 15h5v1h-5zM22 16h12v1h-12zM66 16h14v1h-14zM129 16h1v1h-1zM132 16h5v1h-5zM22 17h11v1h-11zM67 17h13v1h-13zM127 17h10v1h-10zM21 18h11v1h-11zM66 18h15v1h-15zM125 18h11v1h-11zM20 19h13v1h-13zM65 19h16v1h-16zM123 19h12v1h-12zM20 20h14v1h-14zM122 20h12v1h-12zM121 21h13v1h-13zM19 21h19v2h-19zM61 20h20v3h-20zM87 22h4v1h-4zM117 22h1v1h-1zM119 22h14v1h-14zM18 23h19v1h-19zM62 23h18v1h-18zM86 23h6v1h-6zM115 23h17v1h-17zM18 24h18v1h-18zM63 24h16v1h-16zM85 24h7v1h-7zM114 24h18v1h-18zM17 25h18v1h-18zM62 25h16v1h-16zM84 25h8v1h-8zM113 25h18v1h-18zM17 26h17v1h-17zM61 26h16v1h-16zM83 26h8v1h-8zM112 26h18v1h-18zM17 27h16v1h-16zM60 27h16v1h-16zM82 27h5v1h-5zM110 27h20v1h-20zM59 28h16v1h-16zM82 28h3v1h-3zM109 28h20v1h-20zM44 29h1v1h-1zM58 29h17v1h-17zM81 29h3v1h-3zM109 29h19v1h-19zM16 28h17v3h-17zM43 30h3v1h-3zM52 30h22v1h-22zM80 30h3v1h-3zM16 31h18v1h-18zM42 31h5v1h-5zM50 31h24v1h-24zM79 31h3v1h-3zM108 30h19v2h-19zM16 32h19v1h-19zM41 32h7v1h-7zM49 32h26v1h-26zM78 32h3v1h-3zM107 32h19v1h-19zM16 33h20v1h-20zM40 33h36v1h-36zM77 33h3v1h-3zM16 34h63v1h-63zM107 33h18v2h-18zM17 35h61v1h-61zM106 35h18v1h-18zM17 36h62v1h-62zM106 36h17v1h-17zM17 37h63v1h-63zM105 37h18v1h-18zM18 38h65v1h-65zM104 38h19v1h-19zM19 39h64v1h-64zM20 40h63v1h-63zM103 39h20v2h-20zM21 41h62v1h-62zM102 41h20v1h-20zM20 42h62v1h-62zM96 42h4v1h-4zM101 42h20v1h-20zM19 43h63v1h-63zM95 43h25v1h-25zM16 44h67v1h-67zM94 44h25v1h-25zM14 45h70v1h-70zM12 46h10v1h-10zM23 46h62v1h-62zM12 47h7v1h-7zM28 47h57v1h-57zM93 45h26v3h-26zM11 48h7v1h-7zM30 48h54v1h-54zM11 49h6v1h-6zM31 49h53v1h-53zM11 50h5v1h-5zM32 50h51v1h-51zM12 51h2v1h-2zM33 51h49v1h-49zM93 48h27v4h-27zM32 52h49v1h-49zM31 53h49v1h-49zM92 52h28v2h-28zM29 54h50v1h-50zM91 54h28v1h-28zM28 55h52v1h-52zM90 55h28v1h-28zM26 56h55v1h-55zM89 56h29v1h-29zM26 57h57v1h-57zM88 57h30v1h-30zM27 58h58v1h-58zM86 58h31v1h-31zM29 59h87v1h-87zM30 60h85v1h-85zM32 61h83v1h-83zM33 62h82v1h-82zM34 63h79v1h-79zM33 64h79v1h-79zM32 65h76v1h-76zM31 66h75v1h-75zM29 67h75v1h-75zM28 68h74v1h-74zM27 69h74v1h-74zM26 70h74v1h-74zM25 71h74v1h-74zM24 72h74v1h-74zM23 73h73v1h-73zM22 74h72v1h-72zM21 75h72v1h-72zM21 76h71v1h-71zM20 77h72v1h-72zM19 78h74v2h-74zM18 80h76v1h-76zM18 81h77v1h-77zM18 82h85v1h-85zM17 83h87v1h-87zM17 84h88v1h-88zM17 85h89v1h-89zM16 86h90v1h-90zM16 87h91v2h-91zM16 89h92v3h-92zM16 92h12v1h-12zM32 92h76v1h-76zM16 93h9v1h-9zM33 93h74v1h-74zM16 94h8v1h-8zM34 94h73v1h-73zM17 95h6v1h-6zM33 95h74v1h-74zM17 96h5v1h-5zM32 96h75v1h-75zM17 97h4v1h-4zM30 97h78v1h-78zM29 98h80v1h-80zM18 98h2v2h-2zM28 99h82v1h-82zM26 100h84v1h-84zM25 101h85v1h-85zM25 102h84v1h-84zM24 103h85v1h-85zM23 104h87v1h-87zM22 105h88v1h-88zM21 106h90v2h-90zM20 108h92v1h-92zM20 109h93v1h-93zM19 110h95v1h-95zM19 111h96v1h-96zM19 112h98v1h-98zM18 113h100v2h-100zM18 115h101v1h-101zM17 116h102v2h-102zM17 118h103v3h-103zM18 121h102v1h-102zM23 122h96v1h-96zM24 123h94v1h-94zM25 124h92v1h-92zM25 125h93v1h-93zM24 126h95v5h-95zM23 131h96v1h-96zM23 132h97v1h-97zM22 133h99v1h-99zM21 134h101v2h-101zM22 136h99v1h-99zM26 137h90v1h-90zM32 138h78v1h-78zM45 139h52v1h-52z","extra-10":"M57 2h15v1h-15zM54 3h20v1h-20zM53 4h8v1h-8zM66 4h10v1h-10zM51 5h6v1h-6zM70 5h7v1h-7zM50 6h5v1h-5zM72 6h7v1h-7zM49 7h4v1h-4zM74 7h6v1h-6zM48 8h4v1h-4zM76 8h5v1h-5zM47 9h3v1h-3zM77 9h5v1h-5zM46 10h3v1h-3zM78 10h5v1h-5zM45 11h3v1h-3zM79 11h4v1h-4zM45 12h2v1h-2zM80 12h4v1h-4zM44 13h2v1h-2zM81 13h4v1h-4zM43 14h3v1h-3zM43 15h2v1h-2zM82 14h4v2h-4zM82 16h5v1h-5zM42 16h2v2h-2zM81 17h6v1h-6zM114 17h4v1h-4zM80 18h8v1h-8zM112 18h7v1h-7zM75 19h14v1h-14zM110 19h10v1h-10zM41 18h2v3h-2zM73 20h17v1h-17zM109 20h6v1h-6zM117 20h4v1h-4zM41 21h1v1h-1zM63 21h29v1h-29zM108 21h5v1h-5zM118 21h3v1h-3zM60 22h1v1h-1zM62 22h32v1h-32zM107 22h4v1h-4zM119 22h3v1h-3zM40 22h2v2h-2zM59 23h37v1h-37zM106 23h4v1h-4zM59 24h38v1h-38zM105 24h4v1h-4zM58 25h40v1h-40zM104 25h4v1h-4zM58 26h42v1h-42zM103 26h4v1h-4zM58 27h43v1h-43zM102 27h4v1h-4zM58 28h47v1h-47zM59 29h46v1h-46zM59 30h45v1h-45zM59 31h46v1h-46zM35 32h7v1h-7zM59 32h47v1h-47zM120 23h2v10h-2zM33 33h10v1h-10zM59 33h48v1h-48zM120 33h1v1h-1zM32 34h13v1h-13zM60 34h48v1h-48zM29 35h1v1h-1zM31 35h15v1h-15zM60 35h49v1h-49zM28 36h19v1h-19zM61 36h49v1h-49zM26 37h25v1h-25zM60 37h51v1h-51zM25 38h28v1h-28zM59 38h52v1h-52zM24 39h30v1h-30zM58 39h54v1h-54zM23 40h32v1h-32zM57 40h55v1h-55zM21 41h90v1h-90zM21 42h89v1h-89zM22 43h87v1h-87zM22 44h86v1h-86zM21 45h86v1h-86zM21 46h85v1h-85zM20 47h11v1h-11zM33 47h72v1h-72zM19 48h11v1h-11zM34 48h70v1h-70zM20 49h9v1h-9zM35 49h68v1h-68zM21 50h7v1h-7zM36 50h66v1h-66zM22 51h6v1h-6zM36 51h65v1h-65zM36 52h64v1h-64zM21 52h7v2h-7zM36 53h63v1h-63zM21 54h6v1h-6zM37 54h61v1h-61zM22 55h5v1h-5zM38 55h59v1h-59zM23 56h4v1h-4zM39 56h57v1h-57zM105 56h1v1h-1zM24 57h3v1h-3zM40 57h57v1h-57zM102 57h6v1h-6zM40 58h58v1h-58zM100 58h9v1h-9zM25 58h2v2h-2zM40 59h70v1h-70zM26 60h2v1h-2zM39 60h71v1h-71zM38 61h73v1h-73zM36 62h76v1h-76zM34 63h79v1h-79zM32 64h82v1h-82zM31 65h84v1h-84zM29 66h87v1h-87zM28 67h88v1h-88zM27 68h90v1h-90zM26 69h91v1h-91zM25 70h92v1h-92zM23 71h94v1h-94zM22 72h95v1h-95zM21 73h96v1h-96zM20 74h96v2h-96zM19 76h97v1h-97zM18 77h98v1h-98zM17 78h98v1h-98zM16 79h99v1h-99zM16 80h98v1h-98zM15 81h98v1h-98zM15 82h97v1h-97zM14 83h96v1h-96zM14 84h95v1h-95zM14 85h93v1h-93zM14 86h90v1h-90zM14 87h86v1h-86zM13 88h86v1h-86zM13 89h85v1h-85zM13 90h86v1h-86zM14 91h85v1h-85zM14 92h84v1h-84zM14 93h8v1h-8zM23 93h75v1h-75zM15 94h6v1h-6zM24 94h73v1h-73zM15 95h4v1h-4zM25 95h72v2h-72zM25 97h71v1h-71zM24 98h71v1h-71zM24 99h70v2h-70zM24 101h2v1h-2zM27 101h68v1h-68zM28 102h67v1h-67zM29 103h67v1h-67zM28 104h68v1h-68zM27 105h70v1h-70zM26 106h71v1h-71zM25 107h73v1h-73zM25 108h74v1h-74zM24 109h76v1h-76zM24 110h78v1h-78zM24 111h80v1h-80zM25 112h80v1h-80zM25 113h81v1h-81zM25 114h82v1h-82zM26 115h81v1h-81zM27 116h81v2h-81zM28 118h81v1h-81zM29 119h81v1h-81zM30 120h81v1h-81zM30 121h82v1h-82zM29 122h85v1h-85zM28 123h86v1h-86zM28 124h87v2h-87zM27 126h89v1h-89zM26 127h90v4h-90zM26 131h91v2h-91zM25 133h93v1h-93zM24 134h95v1h-95zM23 135h96v1h-96zM25 136h93v1h-93zM30 137h83v1h-83zM36 138h71v1h-71zM50 139h44v1h-44z","extra-11":"M70 2h1v1h-1zM67 3h1v1h-1zM69 3h4v1h-4zM75 3h3v1h-3zM66 4h16v1h-16zM65 5h19v1h-19zM64 6h22v1h-22zM62 7h25v1h-25zM61 8h27v1h-27zM54 9h2v1h-2zM60 9h29v1h-29zM54 10h3v1h-3zM58 10h31v1h-31zM54 11h36v1h-36zM54 12h37v1h-37zM55 13h36v1h-36zM54 14h37v1h-37zM53 15h38v1h-38zM52 16h39v1h-39zM52 17h38v1h-38zM52 18h39v1h-39zM53 19h39v1h-39zM54 20h37v1h-37zM54 21h38v1h-38zM55 22h36v2h-36zM41 25h5v1h-5zM37 26h9v1h-9zM54 24h36v3h-36zM35 27h12v1h-12zM56 27h34v1h-34zM33 28h14v1h-14zM57 28h34v1h-34zM32 29h15v1h-15zM58 29h1v1h-1zM60 29h32v1h-32zM61 30h21v1h-21zM87 30h6v1h-6zM31 30h16v2h-16zM62 31h17v1h-17zM88 31h6v1h-6zM30 32h17v1h-17zM63 32h15v1h-15zM90 32h4v1h-4zM29 33h18v1h-18zM63 33h14v1h-14zM91 33h4v1h-4zM28 34h20v1h-20zM62 34h15v1h-15zM92 34h3v1h-3zM27 35h21v1h-21zM61 35h17v1h-17zM94 35h1v1h-1zM60 36h19v1h-19zM80 36h2v1h-2zM25 36h24v2h-24zM60 37h23v1h-23zM26 38h24v1h-24zM61 38h24v1h-24zM27 39h24v1h-24zM61 39h25v1h-25zM26 40h27v1h-27zM62 40h25v1h-25zM22 41h1v1h-1zM25 41h30v1h-30zM63 41h25v1h-25zM21 42h37v1h-37zM62 42h27v1h-27zM20 43h40v1h-40zM61 43h30v1h-30zM19 44h73v1h-73zM98 44h2v1h-2zM18 45h84v1h-84zM103 45h1v1h-1zM18 46h88v1h-88zM17 47h89v1h-89zM16 48h91v1h-91zM16 49h92v1h-92zM17 50h92v1h-92zM17 51h93v2h-93zM16 53h94v1h-94zM15 54h94v2h-94zM14 56h94v1h-94zM14 57h93v1h-93zM13 58h93v1h-93zM13 59h92v1h-92zM13 60h93v2h-93zM12 62h95v1h-95zM13 63h94v1h-94zM14 64h92v1h-92zM14 65h93v1h-93zM14 66h94v2h-94zM13 68h95v2h-95zM13 70h94v2h-94zM13 72h28v1h-28zM42 72h65v1h-65zM13 73h27v1h-27zM43 73h63v1h-63zM13 74h26v1h-26zM44 74h62v1h-62zM14 75h25v1h-25zM45 75h62v1h-62zM15 76h25v1h-25zM44 76h64v1h-64zM16 77h25v1h-25zM43 77h65v1h-65zM17 78h18v1h-18zM36 78h5v1h-5zM42 78h67v1h-67zM17 79h17v1h-17zM37 79h3v1h-3zM43 79h66v1h-66zM18 80h15v2h-15zM19 82h2v1h-2zM22 82h10v1h-10zM19 83h1v1h-1zM23 83h9v1h-9zM44 80h65v4h-65zM43 84h66v1h-66zM24 84h9v2h-9zM42 85h68v1h-68zM25 86h8v1h-8zM41 86h68v1h-68zM25 87h9v1h-9zM40 87h69v1h-69zM26 88h8v1h-8zM39 88h70v1h-70zM26 89h6v1h-6zM37 89h72v1h-72zM27 90h4v1h-4zM38 90h70v1h-70zM28 91h2v1h-2zM37 91h71v1h-71zM29 92h1v1h-1zM36 92h71v1h-71zM35 93h72v1h-72zM33 94h73v1h-73zM32 95h74v1h-74zM31 96h76v2h-76zM30 98h77v1h-77zM29 99h76v1h-76zM28 100h76v1h-76zM28 101h75v1h-75zM28 102h76v2h-76zM27 104h76v1h-76zM27 105h77v1h-77zM26 106h78v1h-78zM25 107h80v1h-80zM25 108h81v1h-81zM24 109h84v1h-84zM24 110h85v1h-85zM24 111h86v1h-86zM23 112h90v1h-90zM23 113h91v1h-91zM23 114h92v1h-92zM22 115h94v3h-94zM21 118h96v2h-96zM21 120h97v1h-97zM21 121h98v1h-98zM20 122h100v1h-100zM20 123h101v1h-101zM19 124h102v1h-102zM18 125h104v1h-104zM18 126h105v5h-105zM18 131h106v1h-106zM17 132h108v1h-108zM16 133h111v1h-111zM15 134h114v1h-114zM16 135h112v1h-112zM19 136h105v1h-105zM22 137h98v1h-98zM28 138h90v1h-90zM45 139h54v1h-54z","extra-12":"M32 2h7v1h-7zM30 3h9v1h-9zM53 3h3v1h-3zM28 4h10v1h-10zM52 4h3v1h-3zM27 5h10v1h-10zM51 5h4v1h-4zM26 6h10v1h-10zM50 6h6v1h-6zM25 7h10v1h-10zM49 7h8v1h-8zM59 7h2v1h-2zM24 8h11v1h-11zM41 8h2v1h-2zM48 8h14v1h-14zM41 9h3v1h-3zM45 9h18v1h-18zM75 9h2v1h-2zM23 9h11v2h-11zM40 10h25v1h-25zM75 10h4v1h-4zM22 11h13v1h-13zM39 11h27v1h-27zM75 11h5v1h-5zM22 12h14v1h-14zM37 12h30v1h-30zM76 12h5v1h-5zM22 13h47v1h-47zM76 13h6v1h-6zM22 14h48v1h-48zM77 14h6v2h-6zM22 15h49v2h-49zM22 17h50v1h-50zM77 16h7v2h-7zM23 18h49v1h-49zM77 18h8v1h-8zM24 19h49v1h-49zM76 19h9v1h-9zM96 19h5v1h-5zM24 20h50v1h-50zM75 20h10v1h-10zM94 20h10v1h-10zM23 21h62v1h-62zM93 21h13v1h-13zM22 22h63v1h-63zM90 22h17v1h-17zM18 23h68v1h-68zM89 23h19v1h-19zM17 24h70v1h-70zM88 24h20v1h-20zM17 25h92v1h-92zM17 26h93v2h-93zM18 28h92v2h-92zM19 30h90v1h-90zM20 31h89v1h-89zM21 32h88v1h-88zM22 33h87v1h-87zM23 34h86v1h-86zM24 35h85v1h-85zM25 36h85v1h-85zM26 37h85v1h-85zM26 38h86v1h-86zM26 39h87v3h-87zM27 42h86v1h-86zM28 43h86v1h-86zM29 44h85v1h-85zM129 44h3v1h-3zM29 45h86v1h-86zM126 45h9v1h-9zM30 46h86v1h-86zM124 46h13v1h-13zM31 47h86v1h-86zM123 47h15v1h-15zM32 48h86v1h-86zM120 48h19v1h-19zM31 49h109v1h-109zM30 50h110v1h-110zM29 51h110v1h-110zM28 52h112v1h-112zM27 53h114v3h-114zM26 56h114v2h-114zM25 58h115v1h-115zM26 59h113v1h-113zM25 60h114v1h-114zM25 61h113v1h-113zM24 62h113v1h-113zM24 63h111v1h-111zM23 64h111v1h-111zM24 65h100v1h-100zM129 65h1v1h-1zM24 66h97v1h-97zM24 67h96v1h-96zM24 68h70v1h-70zM98 68h12v1h-12zM116 68h3v1h-3zM24 69h68v1h-68zM101 69h3v1h-3zM25 70h64v1h-64zM25 71h63v1h-63zM26 72h61v1h-61zM25 73h63v1h-63zM24 74h65v1h-65zM18 75h72v1h-72zM16 76h75v1h-75zM15 77h77v1h-77zM14 78h79v1h-79zM14 79h80v1h-80zM13 80h82v1h-82zM12 81h83v1h-83zM12 82h84v1h-84zM11 83h86v1h-86zM11 84h88v1h-88zM11 85h90v1h-90zM11 86h91v1h-91zM12 87h91v2h-91zM12 89h92v2h-92zM12 91h93v1h-93zM13 92h92v1h-92zM14 93h91v1h-91zM15 94h91v1h-91zM17 95h89v1h-89zM24 96h82v1h-82zM25 97h81v1h-81zM27 98h79v1h-79zM29 99h77v1h-77zM30 100h76v1h-76zM31 101h76v1h-76zM30 102h77v1h-77zM29 103h79v1h-79zM28 104h80v1h-80zM27 105h80v1h-80zM26 106h80v1h-80zM25 107h81v1h-81zM25 108h82v1h-82zM24 109h84v1h-84zM24 110h85v1h-85zM23 111h87v1h-87zM23 112h89v1h-89zM23 113h90v1h-90zM22 114h92v1h-92zM21 115h94v1h-94zM21 116h95v2h-95zM20 118h97v2h-97zM19 120h99v2h-99zM20 122h98v1h-98zM21 123h98v1h-98zM22 124h98v2h-98zM22 126h99v1h-99zM21 127h100v4h-100zM21 131h101v3h-101zM20 134h102v1h-102zM19 135h104v1h-104zM20 136h102v1h-102zM24 137h94v1h-94zM30 138h82v1h-82zM43 139h56v1h-56z","extra-13":"M69 5h6v1h-6zM68 6h8v1h-8zM67 7h10v1h-10zM66 8h12v1h-12zM134 8h3v1h-3zM65 9h13v1h-13zM127 9h10v1h-10zM121 10h16v1h-16zM65 10h14v2h-14zM115 11h22v1h-22zM64 12h16v1h-16zM113 12h25v1h-25zM63 13h17v1h-17zM103 13h5v1h-5zM114 13h24v1h-24zM62 14h19v1h-19zM96 14h12v1h-12zM114 14h23v1h-23zM61 15h20v1h-20zM91 15h17v1h-17zM114 15h18v1h-18zM58 16h1v1h-1zM60 16h22v1h-22zM90 16h19v1h-19zM113 16h13v1h-13zM35 17h7v1h-7zM57 17h25v1h-25zM90 17h20v1h-20zM112 17h9v1h-9zM33 18h11v1h-11zM49 18h2v1h-2zM55 18h27v1h-27zM90 18h25v1h-25zM32 19h14v1h-14zM48 19h34v1h-34zM91 19h18v1h-18zM91 20h13v1h-13zM91 21h12v1h-12zM31 20h51v3h-51zM30 23h52v1h-52zM91 22h11v2h-11zM30 24h53v1h-53zM92 24h11v1h-11zM30 25h54v1h-54zM92 25h12v1h-12zM92 26h14v1h-14zM30 26h55v3h-55zM92 27h15v2h-15zM93 29h14v1h-14zM30 29h56v2h-56zM93 30h15v1h-15zM29 31h58v1h-58zM92 31h17v1h-17zM28 32h60v1h-60zM91 32h18v1h-18zM20 33h69v1h-69zM90 33h20v1h-20zM18 34h92v1h-92zM16 35h94v1h-94zM13 36h97v1h-97zM12 37h98v1h-98zM11 38h99v1h-99zM10 39h100v1h-100zM9 40h101v2h-101zM8 42h101v1h-101zM7 43h102v1h-102zM6 44h102v1h-102zM6 45h101v2h-101zM5 47h101v1h-101zM4 48h102v2h-102zM4 50h101v2h-101zM4 52h100v1h-100zM3 53h100v1h-100zM3 54h99v2h-99zM4 56h98v1h-98zM4 57h97v1h-97zM3 58h98v2h-98zM4 60h97v2h-97zM5 62h95v4h-95zM6 66h94v1h-94zM7 67h93v1h-93zM8 68h92v1h-92zM8 69h91v1h-91zM9 70h90v2h-90zM9 72h89v1h-89zM10 73h88v1h-88zM11 74h86v1h-86zM13 75h85v1h-85zM14 76h85v1h-85zM15 77h90v1h-90zM16 78h90v1h-90zM19 79h88v1h-88zM20 80h88v1h-88zM21 81h88v2h-88zM20 83h89v2h-89zM20 85h5v1h-5zM27 85h82v1h-82zM21 86h3v1h-3zM28 86h4v1h-4zM33 86h76v1h-76zM34 87h75v1h-75zM36 88h73v1h-73zM37 89h72v1h-72zM38 90h71v1h-71zM39 91h69v1h-69zM40 92h68v1h-68zM40 93h67v1h-67zM41 94h66v1h-66zM43 95h63v1h-63zM44 96h63v1h-63zM45 97h62v2h-62zM44 99h62v1h-62zM43 100h62v1h-62zM42 101h62v1h-62zM41 102h62v1h-62zM40 103h62v1h-62zM39 104h63v2h-63zM38 106h64v1h-64zM38 107h65v1h-65zM38 108h66v1h-66zM37 109h68v1h-68zM37 110h69v1h-69zM36 111h71v1h-71zM36 112h72v1h-72zM35 113h74v2h-74zM35 115h75v3h-75zM35 118h76v1h-76zM34 119h77v1h-77zM33 120h79v1h-79zM31 121h82v1h-82zM29 122h85v2h-85zM28 124h87v2h-87zM27 126h89v1h-89zM27 127h90v1h-90zM26 128h91v5h-91zM25 133h93v1h-93zM24 134h95v1h-95zM23 135h97v1h-97zM25 136h93v1h-93zM30 137h84v1h-84zM35 138h72v1h-72zM48 139h48v1h-48z","extra-14":"M38 2h1v1h-1zM38 3h2v1h-2zM38 4h5v1h-5zM52 4h1v1h-1zM38 5h9v1h-9zM51 5h6v1h-6zM38 6h23v1h-23zM38 7h26v1h-26zM65 7h1v1h-1zM38 8h30v1h-30zM30 9h2v1h-2zM37 9h34v1h-34zM30 10h5v1h-5zM36 10h36v1h-36zM81 10h4v1h-4zM30 11h45v1h-45zM78 11h8v1h-8zM30 12h46v1h-46zM77 12h11v1h-11zM30 13h59v1h-59zM31 14h58v1h-58zM31 15h59v1h-59zM32 16h59v1h-59zM32 17h60v1h-60zM33 18h59v1h-59zM32 19h61v2h-61zM33 21h60v1h-60zM34 22h59v1h-59zM33 23h60v1h-60zM32 24h60v1h-60zM29 25h64v1h-64zM25 26h67v2h-67zM26 28h65v1h-65zM27 29h63v1h-63zM28 30h62v1h-62zM29 31h62v1h-62zM30 32h61v1h-61zM32 33h59v1h-59zM33 34h57v1h-57zM34 35h55v2h-55zM33 37h56v1h-56zM32 38h57v1h-57zM31 39h58v1h-58zM30 40h59v2h-59zM32 42h56v1h-56zM33 43h55v1h-55zM34 44h54v1h-54zM34 45h53v1h-53zM36 46h52v1h-52zM37 47h52v1h-52zM110 47h2v1h-2zM38 48h53v1h-53zM109 48h6v1h-6zM39 49h53v1h-53zM107 49h9v1h-9zM39 50h54v1h-54zM106 50h11v1h-11zM38 51h56v1h-56zM105 51h12v1h-12zM37 52h58v1h-58zM100 52h18v1h-18zM35 53h59v1h-59zM99 53h20v1h-20zM122 53h5v1h-5zM32 54h63v1h-63zM98 54h30v1h-30zM31 55h65v1h-65zM97 55h31v1h-31zM30 56h98v1h-98zM29 57h99v1h-99zM28 58h100v5h-100zM29 63h99v1h-99zM28 64h100v1h-100zM27 65h100v1h-100zM26 66h99v1h-99zM25 67h96v1h-96zM25 68h95v1h-95zM24 69h95v1h-95zM24 70h92v1h-92zM23 71h92v1h-92zM23 72h91v1h-91zM24 73h88v1h-88zM24 74h86v1h-86zM23 75h79v1h-79zM23 76h78v1h-78zM24 77h75v1h-75zM25 78h73v1h-73zM26 79h71v3h-71zM26 82h3v1h-3zM30 82h4v1h-4zM35 82h63v1h-63zM27 83h1v1h-1zM31 83h2v1h-2zM36 83h63v1h-63zM37 84h62v1h-62zM27 85h1v1h-1zM31 85h2v1h-2zM36 85h63v1h-63zM26 86h3v1h-3zM30 86h4v1h-4zM35 86h64v1h-64zM20 87h80v1h-80zM17 88h83v1h-83zM16 89h84v2h-84zM17 91h82v1h-82zM18 92h81v1h-81zM19 93h80v1h-80zM20 94h78v1h-78zM19 95h79v1h-79zM18 96h79v1h-79zM16 97h82v1h-82zM15 98h83v1h-83zM14 99h85v1h-85zM13 100h86v2h-86zM13 102h3v1h-3zM17 102h81v1h-81zM18 103h81v1h-81zM19 104h79v1h-79zM19 105h5v1h-5zM25 105h4v1h-4zM30 105h69v1h-69zM19 106h4v1h-4zM26 106h2v1h-2zM31 106h69v1h-69zM19 107h2v1h-2zM32 107h68v1h-68zM31 108h70v1h-70zM31 109h71v1h-71zM30 110h75v1h-75zM30 111h76v1h-76zM29 112h78v2h-78zM29 114h79v3h-79zM29 117h80v1h-80zM29 118h81v1h-81zM28 119h83v1h-83zM27 120h85v1h-85zM25 121h88v1h-88zM25 122h89v1h-89zM24 123h91v1h-91zM23 124h93v7h-93zM22 131h95v1h-95zM21 132h97v1h-97zM19 133h101v2h-101zM22 135h95v1h-95zM29 136h83v1h-83zM36 137h66v1h-66z","extra-15":"M66 2h9v1h-9zM65 3h12v1h-12zM63 4h15v1h-15zM62 5h17v1h-17zM59 6h21v1h-21zM57 7h24v1h-24zM56 8h26v1h-26zM85 8h2v1h-2zM54 9h35v1h-35zM22 10h2v1h-2zM53 10h38v1h-38zM20 11h6v1h-6zM52 11h40v1h-40zM19 12h9v1h-9zM51 12h42v1h-42zM18 13h11v1h-11zM50 13h43v1h-43zM17 14h13v1h-13zM49 14h45v1h-45zM17 15h14v1h-14zM48 15h47v1h-47zM16 16h16v1h-16zM47 16h48v1h-48zM16 17h18v1h-18zM46 17h49v1h-49zM15 18h22v1h-22zM45 18h50v1h-50zM15 19h80v1h-80zM15 20h79v1h-79zM15 21h80v6h-80zM15 27h81v1h-81zM16 28h81v1h-81zM106 28h7v1h-7zM16 29h82v1h-82zM103 29h11v1h-11zM16 30h99v1h-99zM17 31h98v2h-98zM18 33h96v1h-96zM19 34h95v1h-95zM19 35h94v1h-94zM20 36h94v1h-94zM21 37h94v1h-94zM22 38h96v1h-96zM23 39h97v1h-97zM23 40h99v1h-99zM24 41h99v1h-99zM25 42h98v1h-98zM26 43h98v1h-98zM27 44h98v1h-98zM28 45h97v1h-97zM29 46h96v1h-96zM30 47h95v1h-95zM31 48h94v1h-94zM32 49h93v1h-93zM33 50h92v1h-92zM34 51h90v1h-90zM34 52h89v1h-89zM35 53h87v1h-87zM35 54h86v1h-86zM34 55h87v1h-87zM33 56h88v1h-88zM31 57h89v1h-89zM29 58h90v1h-90zM27 59h91v1h-91zM25 60h92v1h-92zM24 61h92v1h-92zM22 62h93v1h-93zM21 63h91v1h-91zM20 64h88v1h-88zM19 65h88v1h-88zM18 66h88v1h-88zM17 67h88v1h-88zM16 68h88v1h-88zM15 69h88v1h-88zM14 70h88v1h-88zM13 71h3v1h-3zM17 71h86v1h-86zM13 72h1v1h-1zM18 72h86v1h-86zM19 73h86v1h-86zM18 74h89v2h-89zM17 76h91v1h-91zM16 77h93v1h-93zM16 78h94v1h-94zM15 79h95v1h-95zM15 80h96v2h-96zM14 82h97v2h-97zM14 84h98v5h-98zM15 89h97v1h-97zM15 90h96v2h-96zM16 92h94v2h-94zM17 94h93v1h-93zM18 95h91v1h-91zM19 96h89v1h-89zM19 97h90v1h-90zM20 98h89v1h-89zM22 99h87v1h-87zM23 100h86v1h-86zM25 101h84v1h-84zM26 102h82v1h-82zM27 103h81v1h-81zM27 104h82v1h-82zM27 105h83v1h-83zM27 106h84v1h-84zM27 107h85v1h-85zM27 108h86v1h-86zM27 109h87v1h-87zM27 110h90v1h-90zM26 111h92v2h-92zM27 113h92v2h-92zM27 115h93v1h-93zM28 116h92v1h-92zM27 117h93v1h-93zM26 118h94v1h-94zM25 119h95v1h-95zM24 120h97v1h-97zM23 121h98v1h-98zM23 122h99v1h-99zM22 123h100v1h-100zM21 124h102v1h-102zM21 125h103v3h-103zM20 128h104v4h-104zM19 132h106v1h-106zM18 133h108v1h-108zM17 134h110v1h-110zM18 135h108v1h-108zM21 136h102v1h-102zM25 137h94v1h-94zM31 138h82v1h-82zM41 139h62v1h-62zM64 140h15v1h-15z","extra-16":"M35 3h2v1h-2zM35 4h3v1h-3zM35 5h6v1h-6zM50 5h2v1h-2zM28 6h1v1h-1zM35 6h9v1h-9zM49 6h5v1h-5zM28 7h2v1h-2zM34 7h13v1h-13zM48 7h10v1h-10zM108 7h1v1h-1zM111 7h1v1h-1zM28 8h4v1h-4zM33 8h29v1h-29zM106 8h7v1h-7zM28 9h38v1h-38zM75 9h4v1h-4zM28 10h39v1h-39zM68 10h1v1h-1zM73 10h8v1h-8zM28 11h42v1h-42zM72 11h10v1h-10zM106 9h8v3h-8zM28 12h55v1h-55zM106 12h7v1h-7zM28 13h56v1h-56zM107 13h6v1h-6zM29 14h56v1h-56zM106 14h7v1h-7zM29 15h57v1h-57zM105 15h8v1h-8zM28 16h58v1h-58zM104 16h10v1h-10zM27 17h60v1h-60zM102 17h13v1h-13zM119 17h3v1h-3zM100 18h17v1h-17zM118 18h5v1h-5zM28 18h59v2h-59zM99 19h25v1h-25zM29 20h58v1h-58zM98 20h26v1h-26zM30 21h57v1h-57zM97 21h28v2h-28zM31 22h56v2h-56zM96 23h28v1h-28zM30 24h56v1h-56zM95 24h29v1h-29zM94 25h31v1h-31zM31 25h55v2h-55zM93 26h33v1h-33zM32 27h54v1h-54zM92 27h35v1h-35zM31 28h56v1h-56zM91 28h37v1h-37zM30 29h57v1h-57zM90 29h38v1h-38zM28 30h58v1h-58zM91 30h37v2h-37zM26 31h59v2h-59zM27 33h59v1h-59zM91 32h36v2h-36zM28 34h58v1h-58zM92 34h34v1h-34zM29 35h57v1h-57zM92 35h35v1h-35zM30 36h56v1h-56zM93 36h34v1h-34zM31 37h55v1h-55zM94 37h33v2h-33zM32 38h54v2h-54zM95 39h32v1h-32zM31 40h56v1h-56zM94 40h32v1h-32zM30 41h58v1h-58zM93 41h32v1h-32zM30 42h61v1h-61zM92 42h33v1h-33zM33 43h91v1h-91zM34 44h89v1h-89zM35 45h88v1h-88zM36 46h86v1h-86zM36 47h85v1h-85zM37 48h82v1h-82zM39 49h78v1h-78zM40 50h75v1h-75zM41 51h73v1h-73zM42 52h71v1h-71zM41 53h71v1h-71zM40 54h72v1h-72zM39 55h72v1h-72zM38 56h73v1h-73zM37 57h74v1h-74zM35 58h76v1h-76zM34 59h77v1h-77zM33 60h71v1h-71zM106 60h5v1h-5zM33 61h70v1h-70zM107 61h5v1h-5zM33 62h68v1h-68zM108 62h4v1h-4zM34 63h65v1h-65zM109 63h1v1h-1zM34 64h64v1h-64zM35 65h62v1h-62zM36 66h60v1h-60zM37 67h58v1h-58zM38 68h56v1h-56zM39 69h54v1h-54zM28 70h1v1h-1zM40 70h54v1h-54zM21 71h11v1h-11zM39 71h56v1h-56zM19 72h17v1h-17zM38 72h58v1h-58zM19 73h77v1h-77zM20 74h77v1h-77zM21 75h77v1h-77zM22 76h77v1h-77zM21 77h79v1h-79zM20 78h81v1h-81zM19 79h82v1h-82zM18 80h84v1h-84zM17 81h85v1h-85zM17 82h86v1h-86zM20 83h83v1h-83zM21 84h83v1h-83zM22 85h82v1h-82zM21 86h84v2h-84zM20 88h86v1h-86zM19 89h87v1h-87zM18 90h89v1h-89zM16 91h91v1h-91zM15 92h92v1h-92zM14 93h94v1h-94zM13 94h95v1h-95zM12 95h97v3h-97zM12 98h91v1h-91zM106 98h3v1h-3zM12 99h90v1h-90zM108 99h1v1h-1zM12 100h89v1h-89zM12 101h88v1h-88zM13 102h9v1h-9zM24 102h77v1h-77zM13 103h6v1h-6zM25 103h76v1h-76zM13 104h5v1h-5zM26 104h76v1h-76zM14 105h2v1h-2zM27 105h75v1h-75zM28 106h75v1h-75zM29 107h74v1h-74zM28 108h76v1h-76zM29 109h76v1h-76zM29 110h79v1h-79zM28 111h82v1h-82zM27 112h83v1h-83zM27 113h84v1h-84zM26 114h86v2h-86zM25 116h87v1h-87zM24 117h89v3h-89zM24 120h90v1h-90zM25 121h90v1h-90zM24 122h92v1h-92zM23 123h94v1h-94zM22 124h96v6h-96zM21 130h98v1h-98zM20 131h100v1h-100zM18 132h103v1h-103zM17 133h106v1h-106zM17 134h105v1h-105zM20 135h100v1h-100zM23 136h2v1h-2zM27 136h90v1h-90zM30 137h83v1h-83zM46 138h3v1h-3zM95 138h1v1h-1z","extra-17":"M63 2h8v1h-8zM62 3h10v1h-10zM62 4h11v1h-11zM61 5h13v1h-13zM60 6h15v1h-15zM59 7h17v2h-17zM58 9h19v1h-19zM114 9h4v1h-4zM58 10h20v1h-20zM112 10h7v1h-7zM110 11h9v1h-9zM57 11h22v2h-22zM108 12h11v1h-11zM56 13h24v1h-24zM107 13h12v1h-12zM56 14h25v1h-25zM105 14h14v1h-14zM55 15h26v1h-26zM103 15h16v1h-16zM55 16h27v1h-27zM101 16h18v1h-18zM55 17h28v1h-28zM100 17h19v1h-19zM54 18h29v1h-29zM98 18h21v1h-21zM97 19h22v1h-22zM54 19h30v2h-30zM96 20h23v1h-23zM53 21h32v1h-32zM95 21h24v1h-24zM53 22h33v1h-33zM91 22h2v1h-2zM94 22h24v1h-24zM54 23h34v1h-34zM90 23h28v1h-28zM53 24h65v4h-65zM54 28h63v4h-63zM55 32h61v2h-61zM56 34h60v1h-60zM56 35h59v1h-59zM57 36h58v1h-58zM20 37h8v1h-8zM56 37h58v1h-58zM19 38h12v1h-12zM32 38h1v1h-1zM55 38h59v1h-59zM18 39h17v1h-17zM55 39h58v1h-58zM17 40h19v1h-19zM56 40h57v1h-57zM14 41h23v1h-23zM56 41h56v1h-56zM13 42h25v1h-25zM57 42h54v1h-54zM14 43h25v1h-25zM57 43h53v1h-53zM15 44h26v1h-26zM56 44h54v1h-54zM16 45h26v1h-26zM55 45h54v1h-54zM15 46h28v1h-28zM53 46h55v1h-55zM14 47h29v1h-29zM51 47h56v1h-56zM15 48h29v1h-29zM48 48h58v1h-58zM15 49h30v1h-30zM47 49h58v1h-58zM14 50h91v1h-91zM13 51h91v1h-91zM13 52h90v1h-90zM12 53h91v1h-91zM11 54h93v1h-93zM8 55h96v2h-96zM8 57h95v1h-95zM7 58h94v1h-94zM7 59h93v1h-93zM7 60h91v1h-91zM6 61h89v1h-89zM6 62h87v1h-87zM6 63h86v1h-86zM6 64h85v2h-85zM6 66h86v1h-86zM5 67h88v1h-88zM5 68h91v1h-91zM5 69h92v1h-92zM6 70h92v2h-92zM5 72h93v1h-93zM5 73h94v1h-94zM6 74h93v2h-93zM7 76h92v2h-92zM8 78h91v1h-91zM9 79h69v1h-69zM79 79h21v1h-21zM9 80h68v1h-68zM80 80h21v1h-21zM107 80h8v1h-8zM10 81h66v1h-66zM81 81h21v1h-21zM105 81h11v1h-11zM11 82h66v1h-66zM82 82h21v1h-21zM104 82h13v1h-13zM11 83h67v1h-67zM83 83h34v1h-34zM11 84h68v1h-68zM84 84h34v1h-34zM12 85h68v1h-68zM85 85h33v1h-33zM14 86h67v1h-67zM88 86h31v1h-31zM15 87h67v1h-67zM89 87h30v1h-30zM16 88h66v1h-66zM90 88h30v1h-30zM19 89h62v1h-62zM91 89h29v1h-29zM20 90h62v1h-62zM22 91h60v1h-60zM92 90h29v2h-29zM26 92h56v1h-56zM27 93h56v1h-56zM28 94h56v1h-56zM93 92h29v3h-29zM28 95h57v1h-57zM92 95h29v1h-29zM93 96h28v1h-28zM28 96h58v2h-58zM92 97h30v1h-30zM27 98h59v1h-59zM92 98h31v1h-31zM27 99h60v1h-60zM92 99h32v1h-32zM93 100h14v1h-14zM108 100h16v1h-16zM93 101h13v1h-13zM109 101h14v1h-14zM94 102h10v1h-10zM110 102h13v1h-13zM26 100h61v4h-61zM95 103h6v1h-6zM111 103h11v1h-11zM27 104h60v1h-60zM111 104h10v1h-10zM26 105h62v1h-62zM112 105h8v1h-8zM26 106h63v1h-63zM113 106h4v1h-4zM26 107h67v1h-67zM25 108h70v1h-70zM25 109h71v1h-71zM24 110h73v3h-73zM24 113h74v1h-74zM24 114h75v1h-75zM23 115h77v1h-77zM23 116h89v1h-89zM23 117h95v1h-95zM22 118h100v1h-100zM21 119h102v1h-102zM20 120h104v2h-104zM19 122h106v1h-106zM18 123h108v2h-108zM17 125h110v5h-110zM16 130h112v1h-112zM15 131h114v1h-114zM14 132h116v1h-116zM13 133h118v1h-118zM14 134h116v1h-116zM15 135h112v1h-112zM18 136h1v1h-1zM20 136h103v1h-103zM23 137h96v1h-96zM28 138h85v1h-85zM40 139h60v1h-60z","extra-18":"M45 3h1v1h-1zM45 4h5v1h-5zM67 4h6v1h-6zM44 5h11v1h-11zM62 5h1v1h-1zM64 5h12v1h-12zM39 6h1v1h-1zM43 6h13v1h-13zM59 6h18v1h-18zM105 6h4v1h-4zM111 6h1v1h-1zM38 7h40v1h-40zM103 7h11v1h-11zM39 8h40v1h-40zM101 8h14v1h-14zM38 9h42v1h-42zM101 9h15v1h-15zM37 10h44v1h-44zM100 10h16v1h-16zM99 11h18v1h-18zM32 11h49v2h-49zM33 13h48v1h-48zM34 14h47v1h-47zM98 12h20v3h-20zM35 15h46v2h-46zM34 17h47v1h-47zM33 18h48v1h-48zM32 19h49v1h-49zM97 15h22v5h-22zM31 20h50v1h-50zM97 20h21v1h-21zM32 21h50v1h-50zM33 22h49v1h-49zM98 21h20v2h-20zM32 23h51v1h-51zM99 23h18v1h-18zM31 24h52v1h-52zM99 24h17v2h-17zM31 25h51v2h-51zM98 26h18v1h-18zM30 27h52v2h-52zM98 27h17v3h-17zM31 29h50v2h-50zM97 30h18v1h-18zM31 31h49v1h-49zM96 31h18v1h-18zM31 32h50v1h-50zM95 32h20v1h-20zM31 33h51v1h-51zM33 34h51v1h-51zM94 33h22v2h-22zM35 35h49v1h-49zM94 35h23v1h-23zM36 36h48v1h-48zM37 37h47v1h-47zM93 36h24v2h-24zM37 38h46v1h-46zM37 39h45v1h-45zM40 40h42v1h-42zM93 38h23v3h-23zM41 41h41v1h-41zM42 42h39v1h-39zM93 41h24v2h-24zM43 43h38v1h-38zM92 43h25v1h-25zM44 44h38v1h-38zM43 45h40v1h-40zM92 44h24v2h-24zM42 46h42v1h-42zM91 46h24v1h-24zM41 47h42v1h-42zM90 47h25v1h-25zM40 48h43v1h-43zM89 48h26v1h-26zM35 49h3v1h-3zM39 49h45v1h-45zM88 49h27v1h-27zM34 50h51v1h-51zM87 50h27v1h-27zM32 51h81v2h-81zM31 53h81v1h-81zM30 54h81v1h-81zM30 55h79v1h-79zM29 56h78v1h-78zM29 57h73v1h-73zM28 58h73v1h-73zM28 59h72v1h-72zM28 60h71v2h-71zM29 62h69v1h-69zM29 63h68v1h-68zM29 64h67v1h-67zM29 65h66v1h-66zM30 66h64v1h-64zM31 67h62v1h-62zM33 68h61v1h-61zM34 69h61v1h-61zM35 70h61v1h-61zM36 71h61v1h-61zM37 72h62v1h-62zM36 73h64v1h-64zM35 74h65v1h-65zM33 75h68v1h-68zM31 76h70v1h-70zM30 77h72v2h-72zM29 79h72v1h-72zM28 80h73v1h-73zM27 81h74v1h-74zM26 82h75v1h-75zM26 83h74v1h-74zM27 84h72v3h-72zM26 87h73v1h-73zM25 88h73v1h-73zM24 89h2v1h-2zM27 89h70v1h-70zM28 90h70v1h-70zM29 91h70v1h-70zM28 92h4v1h-4zM34 92h66v1h-66zM27 93h3v1h-3zM35 93h66v1h-66zM27 94h1v1h-1zM36 94h68v1h-68zM37 95h68v1h-68zM36 96h70v1h-70zM35 97h72v2h-72zM35 99h73v2h-73zM35 101h74v1h-74zM34 102h76v1h-76zM34 103h77v1h-77zM34 104h78v3h-78zM33 107h79v2h-79zM32 109h79v3h-79zM31 112h80v2h-80zM30 114h81v1h-81zM29 115h82v1h-82zM29 116h83v3h-83zM28 119h85v1h-85zM27 120h87v1h-87zM26 121h89v1h-89zM25 122h90v1h-90zM24 123h92v1h-92zM23 124h94v6h-94zM22 130h96v1h-96zM21 131h98v1h-98zM20 132h100v1h-100zM17 133h105v2h-105zM20 135h99v1h-99zM23 136h3v1h-3zM28 136h88v1h-88zM31 137h80v1h-80zM47 138h2v1h-2zM57 138h1v1h-1zM61 138h4v1h-4zM67 138h2v1h-2z","extra-19":"M68 4h3v1h-3zM62 5h13v1h-13zM60 6h18v1h-18zM58 7h22v1h-22zM56 8h25v1h-25zM55 9h28v1h-28zM53 10h31v1h-31zM52 11h33v1h-33zM51 12h34v1h-34zM50 13h36v1h-36zM49 14h38v1h-38zM48 15h40v2h-40zM47 17h42v1h-42zM46 18h44v1h-44zM45 19h46v2h-46zM44 21h48v1h-48zM43 22h49v1h-49zM43 23h48v1h-48zM42 24h49v1h-49zM108 24h1v1h-1zM107 25h3v1h-3zM106 26h5v1h-5zM41 25h51v3h-51zM105 27h7v1h-7zM105 28h8v1h-8zM40 28h52v2h-52zM104 29h9v1h-9zM40 30h53v1h-53zM104 30h10v1h-10zM104 31h11v1h-11zM104 32h12v1h-12zM131 32h2v1h-2zM104 33h14v1h-14zM129 33h5v1h-5zM39 31h54v4h-54zM105 34h14v1h-14zM128 34h6v1h-6zM38 35h56v1h-56zM106 35h14v1h-14zM127 35h7v1h-7zM107 36h14v1h-14zM126 36h8v1h-8zM108 37h14v1h-14zM125 37h8v1h-8zM37 36h56v3h-56zM108 38h15v1h-15zM124 38h9v1h-9zM38 39h54v1h-54zM107 39h26v1h-26zM39 40h52v1h-52zM106 40h26v1h-26zM40 41h50v1h-50zM105 41h26v1h-26zM40 42h49v1h-49zM104 42h27v1h-27zM40 43h48v1h-48zM97 43h5v1h-5zM103 43h27v1h-27zM39 44h49v1h-49zM96 44h17v1h-17zM116 44h13v1h-13zM38 45h51v1h-51zM95 45h16v1h-16zM117 45h11v1h-11zM37 46h52v1h-52zM94 46h16v1h-16zM118 46h9v1h-9zM37 47h53v1h-53zM93 47h16v1h-16zM120 47h5v1h-5zM36 48h55v1h-55zM92 48h17v1h-17zM35 49h75v3h-75zM34 52h76v1h-76zM33 53h77v1h-77zM32 54h77v1h-77zM31 55h78v2h-78zM30 57h79v1h-79zM29 58h80v1h-80zM28 59h81v4h-81zM28 63h80v1h-80zM28 64h79v2h-79zM28 66h78v2h-78zM28 68h77v1h-77zM29 69h75v2h-75zM28 71h75v1h-75zM27 72h75v1h-75zM24 73h78v1h-78zM20 74h83v1h-83zM18 75h86v1h-86zM16 76h89v1h-89zM15 77h91v1h-91zM14 78h93v1h-93zM13 79h95v1h-95zM12 80h97v1h-97zM11 81h98v1h-98zM11 82h99v1h-99zM10 83h100v3h-100zM9 86h101v3h-101zM10 89h100v3h-100zM11 92h99v1h-99zM12 93h97v1h-97zM13 94h95v1h-95zM14 95h94v1h-94zM16 96h91v1h-91zM18 97h89v1h-89zM28 98h78v1h-78zM31 99h75v1h-75zM32 100h73v1h-73zM33 101h71v1h-71zM33 102h70v1h-70zM33 103h69v1h-69zM33 104h70v1h-70zM32 105h72v1h-72zM31 106h74v1h-74zM30 107h76v1h-76zM30 108h80v1h-80zM29 109h82v1h-82zM28 110h84v1h-84zM28 111h85v2h-85zM27 113h86v3h-86zM27 116h87v1h-87zM28 117h86v2h-86zM28 119h87v1h-87zM27 120h89v1h-89zM26 121h91v1h-91zM25 122h93v2h-93zM24 124h95v1h-95zM24 125h96v1h-96zM23 126h97v5h-97zM22 131h98v1h-98zM21 132h100v1h-100zM19 133h103v1h-103zM18 134h106v1h-106zM19 135h105v1h-105zM21 136h100v1h-100zM27 137h89v1h-89zM34 138h76v1h-76zM52 139h39v1h-39z","extra-20":"M54 2h2v1h-2zM60 2h3v1h-3zM33 3h2v1h-2zM45 3h7v1h-7zM53 3h5v1h-5zM59 3h5v1h-5zM68 3h1v1h-1zM33 4h9v1h-9zM44 4h21v1h-21zM67 4h3v1h-3zM34 5h37v1h-37zM35 6h37v1h-37zM34 7h39v1h-39zM74 7h1v1h-1zM33 8h43v1h-43zM32 9h45v1h-45zM25 10h57v1h-57zM24 11h60v1h-60zM27 12h58v1h-58zM28 13h58v1h-58zM29 14h59v1h-59zM28 15h60v1h-60zM27 16h62v1h-62zM25 17h65v1h-65zM23 18h66v1h-66zM22 19h67v1h-67zM20 20h69v1h-69zM19 21h71v1h-71zM18 22h73v1h-73zM17 23h2v1h-2zM20 23h71v1h-71zM21 24h70v1h-70zM22 25h69v1h-69zM21 26h70v1h-70zM20 27h70v1h-70zM18 28h72v1h-72zM17 29h72v1h-72zM16 30h73v1h-73zM15 31h74v1h-74zM14 32h75v1h-75zM13 33h3v1h-3zM17 33h72v1h-72zM129 33h2v1h-2zM12 34h2v1h-2zM18 34h72v1h-72zM126 34h6v1h-6zM19 35h71v1h-71zM124 35h9v1h-9zM19 36h72v1h-72zM122 36h11v1h-11zM18 37h73v1h-73zM119 37h15v1h-15zM117 38h17v1h-17zM17 38h74v2h-74zM115 39h19v1h-19zM16 40h75v1h-75zM113 40h19v1h-19zM110 41h20v1h-20zM15 41h76v2h-76zM108 42h20v1h-20zM14 43h77v1h-77zM106 43h19v1h-19zM15 44h75v1h-75zM103 44h21v1h-21zM16 45h73v1h-73zM101 45h22v1h-22zM17 46h71v1h-71zM99 46h24v1h-24zM16 47h71v1h-71zM97 47h26v1h-26zM16 48h3v1h-3zM20 48h66v1h-66zM95 48h28v1h-28zM15 49h3v1h-3zM21 49h64v1h-64zM92 49h30v1h-30zM15 50h2v1h-2zM22 50h64v1h-64zM90 50h31v1h-31zM14 51h2v1h-2zM22 51h65v1h-65zM88 51h33v1h-33zM21 52h99v1h-99zM21 53h98v1h-98zM21 54h97v1h-97zM20 55h97v1h-97zM20 56h96v1h-96zM20 57h95v1h-95zM20 58h94v1h-94zM19 59h94v1h-94zM19 60h93v1h-93zM19 61h91v1h-91zM19 62h1v1h-1zM21 62h88v1h-88zM22 63h86v1h-86zM23 64h84v1h-84zM22 65h83v1h-83zM23 66h81v1h-81zM24 67h79v1h-79zM25 68h78v2h-78zM25 70h77v1h-77zM25 71h76v2h-76zM25 73h75v1h-75zM26 74h70v1h-70zM26 75h69v1h-69zM26 76h68v1h-68zM26 77h69v1h-69zM25 78h71v1h-71zM25 79h73v1h-73zM27 80h71v1h-71zM28 81h71v1h-71zM29 82h70v1h-70zM28 83h72v1h-72zM28 84h73v1h-73zM28 85h74v2h-74zM28 87h6v1h-6zM35 87h68v1h-68zM30 88h3v1h-3zM36 88h4v1h-4zM41 88h61v1h-61zM31 89h1v1h-1zM37 89h2v1h-2zM42 89h60v1h-60zM37 90h1v1h-1zM43 90h60v1h-60zM42 91h62v1h-62zM39 92h1v1h-1zM41 92h64v1h-64zM39 93h66v1h-66zM38 94h68v1h-68zM37 95h69v1h-69zM34 96h71v1h-71zM33 97h72v1h-72zM32 98h72v4h-72zM31 102h73v1h-73zM30 103h74v1h-74zM29 104h75v1h-75zM28 105h76v1h-76zM27 106h78v1h-78zM26 107h80v1h-80zM26 108h81v1h-81zM25 109h83v1h-83zM24 110h86v1h-86zM24 111h87v1h-87zM24 112h88v1h-88zM23 113h90v1h-90zM22 114h91v1h-91zM22 115h92v1h-92zM22 116h91v1h-91zM22 117h92v1h-92zM22 118h93v2h-93zM23 120h92v1h-92zM24 121h92v2h-92zM23 123h94v1h-94zM22 124h96v6h-96zM21 130h98v1h-98zM20 131h100v1h-100zM17 132h104v1h-104zM17 133h107v1h-107zM19 134h104v1h-104zM23 135h97v1h-97zM29 136h86v1h-86zM116 136h2v1h-2zM37 137h68v1h-68zM109 137h2v1h-2z","extra-21":"M39 2h1v1h-1zM49 2h2v1h-2zM38 3h3v1h-3zM49 3h3v1h-3zM58 3h1v1h-1zM38 4h4v1h-4zM49 4h4v1h-4zM57 4h3v1h-3zM38 5h5v1h-5zM48 5h7v1h-7zM56 5h5v1h-5zM38 6h7v1h-7zM47 6h16v1h-16zM38 7h28v1h-28zM37 8h32v1h-32zM37 9h34v1h-34zM37 10h36v1h-36zM37 11h37v1h-37zM37 12h38v1h-38zM37 13h39v1h-39zM37 14h40v1h-40zM37 15h41v1h-41zM37 16h42v1h-42zM37 17h43v1h-43zM37 18h45v1h-45zM38 19h45v1h-45zM32 20h1v1h-1zM37 20h47v1h-47zM31 21h3v1h-3zM36 21h48v1h-48zM31 22h54v2h-54zM31 24h55v1h-55zM32 25h55v2h-55zM32 27h56v1h-56zM33 28h55v2h-55zM34 30h55v2h-55zM33 32h56v1h-56zM32 33h58v2h-58zM32 35h57v1h-57zM33 36h57v1h-57zM34 37h55v1h-55zM34 38h56v1h-56zM35 39h56v1h-56zM37 40h55v1h-55zM38 41h53v1h-53zM39 42h52v1h-52zM38 43h52v1h-52zM39 44h50v1h-50zM21 45h6v1h-6zM41 45h47v1h-47zM19 46h13v1h-13zM42 46h46v1h-46zM18 47h15v1h-15zM43 47h44v1h-44zM17 48h18v1h-18zM43 48h43v1h-43zM16 49h20v1h-20zM43 49h42v1h-42zM16 50h21v1h-21zM43 50h41v1h-41zM17 51h21v1h-21zM43 51h40v1h-40zM18 52h21v1h-21zM42 52h41v1h-41zM17 53h23v1h-23zM41 53h42v1h-42zM16 54h68v1h-68zM14 55h71v1h-71zM88 55h7v1h-7zM13 56h73v1h-73zM87 56h9v1h-9zM11 57h85v1h-85zM11 58h86v1h-86zM10 59h88v1h-88zM11 60h89v1h-89zM12 61h89v1h-89zM13 62h89v1h-89zM14 63h88v1h-88zM15 64h87v1h-87zM14 65h88v1h-88zM13 66h89v2h-89zM13 68h90v1h-90zM14 69h89v2h-89zM15 71h88v2h-88zM16 73h86v1h-86zM17 74h85v1h-85zM18 75h84v1h-84zM17 76h86v1h-86zM17 77h87v1h-87zM18 78h86v1h-86zM19 79h86v1h-86zM20 80h86v1h-86zM22 81h85v1h-85zM23 82h84v1h-84zM24 83h84v1h-84zM25 84h83v1h-83zM24 85h85v2h-85zM23 87h86v1h-86zM22 88h87v1h-87zM22 89h86v1h-86zM22 90h85v1h-85zM22 91h86v1h-86zM23 92h85v1h-85zM24 93h84v1h-84zM25 94h83v2h-83zM24 96h84v1h-84zM24 97h85v1h-85zM23 98h87v1h-87zM23 99h88v1h-88zM22 100h90v1h-90zM22 101h92v1h-92zM22 102h93v1h-93zM22 103h97v1h-97zM22 104h98v1h-98zM22 105h99v1h-99zM22 106h100v1h-100zM21 107h101v1h-101zM21 108h102v3h-102zM22 111h102v2h-102zM23 113h101v1h-101zM23 114h100v1h-100zM22 115h101v1h-101zM21 116h103v1h-103zM21 117h104v1h-104zM20 118h105v1h-105zM19 119h106v1h-106zM19 120h107v1h-107zM18 121h109v2h-109zM17 123h110v5h-110zM17 128h111v1h-111zM16 129h113v1h-113zM15 130h115v1h-115zM13 131h118v1h-118zM12 132h120v2h-120zM15 134h114v1h-114zM20 135h104v1h-104zM25 136h94v1h-94zM31 137h81v1h-81zM44 138h56v1h-56z","extra-22":"M71 2h1v1h-1zM67 3h11v1h-11zM65 4h14v1h-14zM49 5h10v1h-10zM64 5h22v1h-22zM44 6h44v1h-44zM42 7h48v1h-48zM40 8h51v1h-51zM38 9h54v1h-54zM37 10h59v1h-59zM36 11h61v1h-61zM35 12h63v1h-63zM35 13h64v1h-64zM34 14h66v1h-66zM33 15h67v1h-67zM33 16h68v1h-68zM32 17h69v1h-69zM32 18h70v2h-70zM31 20h70v1h-70zM31 21h71v1h-71zM31 22h72v1h-72zM31 23h73v1h-73zM31 24h74v1h-74zM32 25h74v2h-74zM33 27h74v2h-74zM34 29h74v1h-74zM35 30h73v1h-73zM34 31h74v1h-74zM33 32h75v1h-75zM30 33h78v1h-78zM25 34h82v1h-82zM24 35h83v1h-83zM23 36h83v1h-83zM22 37h84v1h-84zM22 38h83v1h-83zM21 39h83v1h-83zM21 40h82v1h-82zM21 41h80v1h-80zM21 42h78v1h-78zM21 43h75v1h-75zM21 44h71v1h-71zM21 45h70v1h-70zM22 46h68v1h-68zM23 47h63v1h-63zM88 47h1v1h-1zM24 48h61v1h-61zM25 49h59v1h-59zM26 50h59v1h-59zM27 51h59v1h-59zM26 52h61v1h-61zM25 53h63v1h-63zM25 54h64v1h-64zM25 55h67v1h-67zM26 56h67v1h-67zM30 57h64v1h-64zM31 58h64v1h-64zM32 59h64v1h-64zM104 59h7v1h-7zM35 60h62v1h-62zM102 60h11v1h-11zM38 61h59v1h-59zM102 61h12v1h-12zM42 62h56v1h-56zM101 62h15v1h-15zM43 63h56v1h-56zM100 63h17v1h-17zM44 64h74v1h-74zM45 65h74v1h-74zM46 66h73v1h-73zM45 67h75v1h-75zM44 68h77v1h-77zM43 69h36v1h-36zM84 69h39v1h-39zM41 70h37v1h-37zM85 70h38v1h-38zM41 71h36v1h-36zM87 71h37v1h-37zM40 72h37v1h-37zM88 72h5v1h-5zM94 72h29v1h-29zM39 73h38v1h-38zM98 73h19v1h-19zM120 73h2v1h-2zM38 74h39v1h-39zM99 74h17v1h-17zM37 75h40v1h-40zM101 75h14v1h-14zM37 76h41v1h-41zM26 77h5v1h-5zM36 77h42v1h-42zM23 78h11v1h-11zM35 78h43v1h-43zM21 79h57v1h-57zM19 80h59v1h-59zM18 81h60v1h-60zM17 82h61v1h-61zM16 83h62v1h-62zM15 84h63v1h-63zM15 85h64v1h-64zM14 86h66v1h-66zM14 87h67v1h-67zM13 88h69v1h-69zM13 89h70v1h-70zM13 90h72v1h-72zM12 91h74v1h-74zM12 92h75v1h-75zM12 93h78v1h-78zM12 94h79v1h-79zM13 95h80v2h-80zM13 97h81v1h-81zM14 98h80v1h-80zM14 99h81v1h-81zM15 100h81v1h-81zM15 101h83v1h-83zM16 102h83v1h-83zM17 103h83v1h-83zM18 104h83v1h-83zM19 105h83v1h-83zM20 106h83v1h-83zM21 107h85v1h-85zM22 108h86v1h-86zM24 109h85v1h-85zM26 110h87v1h-87zM27 111h88v1h-88zM28 112h88v1h-88zM27 113h89v1h-89zM27 114h90v1h-90zM26 115h91v1h-91zM26 116h92v1h-92zM25 117h93v1h-93zM24 118h94v1h-94zM23 119h96v1h-96zM22 120h98v2h-98zM21 122h100v2h-100zM20 124h102v6h-102zM19 130h104v1h-104zM18 131h106v1h-106zM17 132h109v1h-109zM16 133h111v2h-111zM18 135h107v1h-107zM25 136h94v1h-94zM120 136h2v1h-2zM28 137h89v1h-89zM32 138h4v1h-4zM39 138h64v1h-64zM105 138h7v1h-7z","extra-23":"M69 2h5v1h-5zM68 3h6v1h-6zM67 4h6v1h-6zM56 2h4v4h-4zM66 5h6v1h-6zM56 6h5v1h-5zM65 6h6v1h-6zM56 7h6v1h-6zM64 7h6v1h-6zM56 8h13v1h-13zM99 8h1v1h-1zM45 9h2v1h-2zM44 10h5v1h-5zM57 9h12v2h-12zM77 10h2v1h-2zM98 9h4v2h-4zM44 11h8v1h-8zM56 11h12v1h-12zM76 11h3v1h-3zM99 11h4v1h-4zM44 12h10v1h-10zM55 12h14v1h-14zM75 12h4v1h-4zM99 12h5v1h-5zM44 13h26v1h-26zM72 13h1v1h-1zM74 13h6v1h-6zM99 13h6v1h-6zM108 13h2v1h-2zM44 14h37v1h-37zM100 14h6v1h-6zM107 14h3v1h-3zM44 15h39v1h-39zM44 16h41v1h-41zM45 17h41v1h-41zM100 15h11v3h-11zM45 18h42v1h-42zM99 18h12v1h-12zM45 19h43v1h-43zM99 19h11v1h-11zM45 20h44v1h-44zM90 20h2v1h-2zM98 20h12v1h-12zM46 21h47v1h-47zM97 21h12v1h-12zM46 22h48v1h-48zM95 22h13v1h-13zM47 23h58v1h-58zM47 24h55v1h-55zM48 25h53v1h-53zM49 26h51v1h-51zM50 27h51v1h-51zM49 28h53v1h-53zM46 29h1v1h-1zM48 29h59v1h-59zM46 30h61v2h-61zM45 32h62v1h-62zM44 33h62v1h-62zM41 34h65v1h-65zM38 35h67v1h-67zM35 36h70v1h-70zM34 37h70v1h-70zM34 38h69v1h-69zM33 39h70v1h-70zM32 40h70v1h-70zM31 41h69v1h-69zM29 42h70v1h-70zM29 43h69v1h-69zM28 44h69v1h-69zM27 45h70v1h-70zM26 46h70v1h-70zM26 47h69v1h-69zM27 48h67v1h-67zM26 49h67v1h-67zM25 50h67v1h-67zM23 51h68v1h-68zM22 52h70v1h-70zM22 53h71v1h-71zM94 53h3v1h-3zM21 54h78v1h-78zM20 55h80v1h-80zM19 56h83v1h-83zM19 57h84v2h-84zM19 59h85v3h-85zM19 62h86v1h-86zM18 63h87v1h-87zM17 64h88v2h-88zM17 66h89v1h-89zM18 67h89v1h-89zM19 68h89v1h-89zM109 68h2v1h-2zM19 69h93v1h-93zM20 70h93v1h-93zM21 71h93v1h-93zM22 72h93v1h-93zM21 73h94v1h-94zM20 74h95v1h-95zM16 75h1v1h-1zM18 75h98v1h-98zM15 76h101v1h-101zM15 77h102v2h-102zM14 79h103v1h-103zM14 80h102v3h-102zM15 83h101v1h-101zM15 84h102v1h-102zM15 85h103v1h-103zM16 86h102v2h-102zM17 88h101v2h-101zM16 90h102v1h-102zM15 91h104v1h-104zM14 92h105v1h-105zM13 93h106v1h-106zM12 94h107v2h-107zM11 96h109v1h-109zM10 97h110v1h-110zM9 98h111v1h-111zM9 99h112v1h-112zM8 100h114v1h-114zM8 101h115v1h-115zM9 102h115v1h-115zM10 103h115v1h-115zM10 104h116v1h-116zM10 105h119v1h-119zM10 106h120v1h-120zM10 107h121v1h-121zM10 108h122v2h-122zM11 110h121v2h-121zM11 112h122v2h-122zM12 114h121v1h-121zM11 115h122v1h-122zM10 116h124v1h-124zM9 117h126v1h-126zM8 118h128v1h-128zM9 119h127v1h-127zM8 120h128v8h-128zM7 128h129v2h-129zM7 130h130v1h-130zM6 131h132v2h-132zM7 133h130v1h-130zM8 134h128v1h-128zM13 135h117v1h-117zM133 135h2v1h-2zM16 136h112v1h-112zM20 137h102v1h-102zM30 138h84v1h-84zM46 139h52v1h-52z","extra-24":"M74 4h10v1h-10zM71 5h17v1h-17zM68 6h22v1h-22zM67 7h25v1h-25zM65 8h29v1h-29zM64 9h31v1h-31zM63 10h33v1h-33zM62 11h35v1h-35zM60 12h38v1h-38zM59 13h40v1h-40zM58 14h42v1h-42zM58 15h43v1h-43zM57 16h44v1h-44zM56 17h46v2h-46zM33 19h11v1h-11zM55 19h48v1h-48zM32 20h17v1h-17zM54 20h49v1h-49zM31 21h19v1h-19zM53 21h51v1h-51zM28 22h76v1h-76zM27 23h77v1h-77zM26 24h79v1h-79zM25 25h80v2h-80zM24 27h81v1h-81zM23 28h82v2h-82zM22 30h83v3h-83zM21 33h84v3h-84zM22 36h83v2h-83zM23 38h82v2h-82zM24 40h80v1h-80zM25 41h78v1h-78zM25 42h77v1h-77zM26 43h74v1h-74zM27 44h71v1h-71zM28 45h69v1h-69zM29 46h67v1h-67zM30 47h65v1h-65zM30 48h66v1h-66zM31 49h66v1h-66zM17 50h3v1h-3zM30 50h67v1h-67zM16 51h6v1h-6zM30 51h68v1h-68zM15 52h8v1h-8zM15 53h9v1h-9zM30 52h69v2h-69zM14 54h11v1h-11zM31 54h68v1h-68zM13 55h13v1h-13zM32 55h68v1h-68zM10 56h16v1h-16zM33 56h67v1h-67zM9 57h18v1h-18zM32 57h68v1h-68zM8 58h20v1h-20zM31 58h69v1h-69zM8 59h21v1h-21zM30 59h70v1h-70zM7 60h94v2h-94zM7 62h95v1h-95zM8 63h93v1h-93zM8 64h94v2h-94zM9 66h94v1h-94zM10 67h93v1h-93zM11 68h91v1h-91zM12 69h90v1h-90zM13 70h88v1h-88zM14 71h87v1h-87zM16 72h85v1h-85zM18 73h82v1h-82zM19 74h81v1h-81zM20 75h80v1h-80zM20 76h79v1h-79zM19 77h80v2h-80zM18 79h80v1h-80zM17 80h82v1h-82zM17 81h83v1h-83zM17 82h85v1h-85zM17 83h86v1h-86zM16 84h87v1h-87zM16 85h88v1h-88zM16 86h89v1h-89zM15 87h91v1h-91zM14 88h93v1h-93zM14 89h95v1h-95zM14 90h96v1h-96zM14 91h98v1h-98zM13 92h100v1h-100zM13 93h102v1h-102zM12 94h103v1h-103zM13 95h103v2h-103zM14 97h102v2h-102zM13 99h103v1h-103zM14 100h103v1h-103zM13 101h104v3h-104zM12 104h106v2h-106zM11 106h108v1h-108zM11 107h109v1h-109zM10 108h110v2h-110zM9 110h111v1h-111zM9 111h112v1h-112zM8 112h112v1h-112zM8 113h113v1h-113zM8 114h114v1h-114zM7 115h116v1h-116zM7 116h117v1h-117zM7 117h120v1h-120zM6 118h125v1h-125zM6 119h126v1h-126zM6 120h127v1h-127zM7 121h127v1h-127zM8 122h126v1h-126zM8 123h127v1h-127zM7 124h129v6h-129zM7 130h130v1h-130zM7 131h131v1h-131zM7 132h132v1h-132zM6 133h134v1h-134zM6 134h135v1h-135zM8 135h132v1h-132zM10 136h128v1h-128zM14 137h121v1h-121zM20 138h110v1h-110zM32 139h81v1h-81z","extra-25":"M66 2h8v1h-8zM32 3h3v1h-3zM65 3h9v1h-9zM31 4h7v1h-7zM63 4h12v1h-12zM30 5h11v1h-11zM62 5h14v1h-14zM28 6h14v1h-14zM51 6h2v1h-2zM57 6h2v1h-2zM60 6h16v1h-16zM27 7h18v1h-18zM50 7h26v1h-26zM27 8h19v1h-19zM48 8h29v1h-29zM26 9h51v2h-51zM26 11h52v1h-52zM25 12h53v2h-53zM24 14h55v3h-55zM24 17h56v3h-56zM23 20h58v1h-58zM23 21h59v1h-59zM24 22h59v1h-59zM24 23h62v2h-62zM25 25h60v2h-60zM25 27h59v1h-59zM25 28h60v1h-60zM24 29h62v1h-62zM23 30h65v2h-65zM98 31h5v1h-5zM24 32h64v1h-64zM95 32h12v1h-12zM24 33h65v1h-65zM93 33h15v1h-15zM25 34h65v1h-65zM91 34h19v1h-19zM24 35h87v1h-87zM23 36h90v1h-90zM21 37h93v1h-93zM22 38h93v1h-93zM23 39h93v1h-93zM118 39h2v1h-2zM24 40h98v1h-98zM25 41h107v1h-107zM26 42h108v1h-108zM25 43h108v1h-108zM25 44h107v1h-107zM26 45h99v1h-99zM26 46h96v1h-96zM27 47h94v1h-94zM27 48h92v1h-92zM28 49h90v1h-90zM29 50h88v1h-88zM30 51h86v1h-86zM34 52h83v1h-83zM35 53h82v1h-82zM22 54h3v1h-3zM36 54h80v1h-80zM22 55h4v1h-4zM37 55h79v1h-79zM22 56h5v1h-5zM37 56h78v1h-78zM22 57h6v1h-6zM38 57h76v1h-76zM22 58h7v1h-7zM39 58h74v1h-74zM23 59h7v1h-7zM40 59h72v1h-72zM24 60h7v1h-7zM39 60h72v1h-72zM24 61h11v1h-11zM38 61h71v1h-71zM23 62h84v1h-84zM22 63h82v1h-82zM16 64h2v1h-2zM19 64h83v1h-83zM15 65h86v1h-86zM14 66h85v1h-85zM14 67h83v1h-83zM14 68h82v1h-82zM17 69h78v1h-78zM18 70h77v1h-77zM20 71h73v1h-73zM21 72h71v1h-71zM22 73h68v1h-68zM22 74h67v1h-67zM21 75h67v1h-67zM20 76h69v1h-69zM18 77h72v1h-72zM16 78h76v1h-76zM16 79h78v1h-78zM15 80h80v1h-80zM14 81h82v1h-82zM13 82h84v1h-84zM12 83h86v2h-86zM13 85h85v2h-85zM13 87h86v1h-86zM12 88h87v1h-87zM13 89h86v1h-86zM14 90h85v1h-85zM13 91h86v1h-86zM13 92h87v1h-87zM14 93h87v1h-87zM15 94h87v1h-87zM16 95h86v1h-86zM16 96h85v1h-85zM17 97h85v1h-85zM18 98h85v1h-85zM20 99h84v1h-84zM22 100h82v1h-82zM24 101h80v1h-80zM28 102h75v1h-75zM29 103h74v1h-74zM30 104h73v2h-73zM30 106h74v1h-74zM29 107h76v1h-76zM28 108h79v1h-79zM27 109h81v1h-81zM25 110h85v1h-85zM24 111h87v1h-87zM24 112h88v1h-88zM23 113h90v3h-90zM22 116h91v1h-91zM22 117h92v1h-92zM22 118h93v1h-93zM23 119h94v1h-94zM23 120h95v1h-95zM22 121h97v1h-97zM21 122h99v1h-99zM20 123h101v7h-101zM19 130h103v1h-103zM18 131h105v1h-105zM17 132h107v1h-107zM16 133h109v1h-109zM17 134h108v1h-108zM19 135h105v1h-105zM21 136h2v1h-2zM24 136h93v1h-93zM119 136h2v1h-2zM28 137h88v1h-88zM43 138h56v1h-56zM100 138h1v1h-1zM103 138h5v1h-5z","extra-26":"M51 3h1v1h-1zM51 4h2v1h-2zM50 5h4v1h-4zM111 5h5v1h-5zM50 6h5v1h-5zM109 6h11v1h-11zM49 7h8v1h-8zM108 7h17v1h-17zM48 8h12v1h-12zM108 8h21v1h-21zM42 9h19v1h-19zM39 10h24v1h-24zM107 9h24v2h-24zM38 11h29v1h-29zM37 12h31v1h-31zM106 11h26v2h-26zM39 13h30v1h-30zM105 13h27v1h-27zM40 14h31v1h-31zM73 14h1v1h-1zM105 14h26v1h-26zM41 15h34v1h-34zM104 15h27v1h-27zM42 16h34v1h-34zM104 16h26v1h-26zM42 17h35v1h-35zM103 17h27v1h-27zM41 18h37v1h-37zM103 18h26v1h-26zM31 19h1v1h-1zM40 19h39v1h-39zM102 19h27v1h-27zM31 20h3v1h-3zM39 20h41v1h-41zM102 20h26v1h-26zM31 21h49v1h-49zM31 22h50v1h-50zM103 21h25v2h-25zM31 23h51v1h-51zM103 23h24v1h-24zM102 24h25v1h-25zM32 24h51v2h-51zM101 25h25v1h-25zM33 26h50v1h-50zM100 26h24v1h-24zM34 27h49v1h-49zM100 27h18v1h-18zM33 28h51v1h-51zM100 28h17v1h-17zM32 29h52v1h-52zM100 29h16v2h-16zM31 30h53v2h-53zM101 31h15v1h-15zM32 32h52v1h-52zM101 32h14v1h-14zM33 33h50v1h-50zM102 33h12v1h-12zM34 34h49v2h-49zM102 34h11v2h-11zM33 36h50v1h-50zM101 36h13v1h-13zM24 37h7v1h-7zM32 37h51v1h-51zM100 37h15v1h-15zM21 38h62v1h-62zM99 38h17v1h-17zM19 39h63v1h-63zM98 39h18v1h-18zM18 40h64v1h-64zM98 40h19v1h-19zM17 41h66v1h-66zM16 42h68v1h-68zM17 43h69v1h-69zM17 44h71v1h-71zM16 45h73v1h-73zM98 41h18v5h-18zM15 46h74v1h-74zM98 46h17v1h-17zM14 47h74v1h-74zM97 47h18v1h-18zM13 48h74v1h-74zM96 48h19v1h-19zM13 49h73v1h-73zM95 49h20v1h-20zM12 50h75v1h-75zM93 50h21v1h-21zM11 51h77v1h-77zM89 51h24v1h-24zM11 52h102v1h-102zM10 53h102v1h-102zM10 54h103v1h-103zM9 55h104v1h-104zM9 56h105v2h-105zM10 58h105v1h-105zM11 59h104v1h-104zM12 60h103v2h-103zM12 62h102v1h-102zM11 63h103v2h-103zM11 65h87v1h-87zM101 65h12v1h-12zM11 66h86v1h-86zM111 66h1v1h-1zM11 67h84v1h-84zM11 68h83v1h-83zM11 69h82v1h-82zM12 70h82v1h-82zM12 71h1v1h-1zM14 71h81v1h-81zM15 72h81v1h-81zM16 73h88v1h-88zM16 74h90v1h-90zM16 75h93v1h-93zM16 76h94v1h-94zM17 77h95v1h-95zM17 78h97v1h-97zM18 79h97v1h-97zM19 80h97v1h-97zM19 81h3v1h-3zM24 81h93v1h-93zM20 82h1v1h-1zM25 82h92v1h-92zM26 83h92v1h-92zM27 84h92v1h-92zM28 85h92v1h-92zM27 86h93v1h-93zM26 87h95v1h-95zM24 88h97v1h-97zM22 89h99v1h-99zM20 90h101v1h-101zM19 91h93v1h-93zM116 91h5v1h-5zM18 92h92v1h-92zM117 92h4v1h-4zM17 93h92v1h-92zM16 94h92v1h-92zM118 93h3v2h-3zM16 95h91v1h-91zM119 95h1v1h-1zM15 96h91v1h-91zM14 97h93v1h-93zM14 98h94v3h-94zM14 101h93v1h-93zM15 102h13v1h-13zM29 102h78v1h-78zM15 103h11v1h-11zM30 103h78v1h-78zM16 104h9v1h-9zM31 104h78v1h-78zM16 105h8v1h-8zM30 105h80v1h-80zM29 106h82v1h-82zM17 106h6v2h-6zM29 107h83v1h-83zM18 108h4v1h-4zM28 108h87v1h-87zM18 109h3v1h-3zM27 109h90v1h-90zM19 110h2v1h-2zM26 110h91v1h-91zM19 111h1v1h-1zM26 111h92v1h-92zM25 112h93v1h-93zM24 113h95v2h-95zM24 115h96v1h-96zM23 116h97v1h-97zM22 117h99v1h-99zM20 118h102v1h-102zM18 119h106v1h-106zM17 120h108v1h-108zM16 121h110v3h-110zM15 124h112v1h-112zM15 125h113v1h-113zM14 126h114v5h-114zM14 131h115v1h-115zM14 132h116v1h-116zM13 133h119v1h-119zM12 134h121v1h-121zM13 135h119v1h-119zM15 136h114v1h-114zM20 137h104v1h-104zM25 138h93v1h-93zM36 139h71v1h-71zM59 140h26v1h-26z","extra-27":"M42 2h2v1h-2zM64 2h3v1h-3zM83 2h5v1h-5zM42 3h3v1h-3zM46 3h1v1h-1zM60 3h12v1h-12zM82 3h7v1h-7zM42 4h6v1h-6zM54 4h22v1h-22zM81 4h9v1h-9zM41 5h9v1h-9zM53 5h25v1h-25zM79 5h12v1h-12zM41 6h50v2h-50zM40 8h52v2h-52zM40 10h53v1h-53zM40 11h54v1h-54zM40 12h55v1h-55zM40 13h56v1h-56zM39 14h58v1h-58zM40 15h57v2h-57zM39 17h58v1h-58zM40 18h57v3h-57zM39 21h58v3h-58zM40 24h58v1h-58zM39 25h59v1h-59zM38 26h61v1h-61zM37 27h63v1h-63zM36 28h64v2h-64zM37 30h63v1h-63zM38 31h63v1h-63zM39 32h62v1h-62zM40 33h61v1h-61zM40 34h60v1h-60zM41 35h60v1h-60zM42 36h60v1h-60zM42 37h62v1h-62zM24 38h7v1h-7zM41 38h64v1h-64zM21 39h13v1h-13zM42 39h66v1h-66zM19 40h16v1h-16zM43 40h66v1h-66zM17 41h19v1h-19zM44 41h65v1h-65zM16 42h21v1h-21zM15 43h23v1h-23zM45 42h65v2h-65zM14 44h24v1h-24zM47 44h64v1h-64zM14 45h25v1h-25zM48 45h64v1h-64zM13 46h26v1h-26zM49 46h63v1h-63zM12 47h27v1h-27zM48 47h64v1h-64zM47 48h65v1h-65zM46 49h65v1h-65zM11 48h29v3h-29zM45 50h65v1h-65zM10 51h31v1h-31zM44 51h66v1h-66zM9 52h33v1h-33zM43 52h67v1h-67zM9 53h101v2h-101zM8 55h102v1h-102zM8 56h103v2h-103zM8 58h104v3h-104zM7 61h106v2h-106zM7 63h107v1h-107zM8 64h107v1h-107zM8 65h108v2h-108zM8 67h109v3h-109zM9 70h108v2h-108zM10 72h108v2h-108zM11 74h107v2h-107zM12 76h106v2h-106zM13 78h105v1h-105zM14 79h105v1h-105zM15 80h104v1h-104zM15 81h105v1h-105zM17 82h103v1h-103zM18 83h101v1h-101zM20 84h98v1h-98zM21 85h96v1h-96zM23 86h93v1h-93zM24 87h92v1h-92zM25 88h91v1h-91zM26 89h90v1h-90zM25 90h91v1h-91zM24 91h92v1h-92zM24 92h91v1h-91zM23 93h92v1h-92zM22 94h93v2h-93zM21 96h94v1h-94zM20 97h96v1h-96zM19 98h97v1h-97zM19 99h98v2h-98zM19 101h99v1h-99zM19 102h100v1h-100zM19 103h101v1h-101zM18 104h104v1h-104zM18 105h106v1h-106zM17 106h107v1h-107zM18 107h107v1h-107zM19 108h107v3h-107zM19 111h108v2h-108zM20 113h107v1h-107zM20 114h108v1h-108zM19 115h109v1h-109zM18 116h110v1h-110zM17 117h111v1h-111zM16 118h113v2h-113zM15 120h115v9h-115zM14 129h117v1h-117zM13 130h119v1h-119zM10 131h125v1h-125zM9 132h127v1h-127zM10 133h125v1h-125zM12 134h121v1h-121zM14 135h116v1h-116zM16 136h112v1h-112zM22 137h103v1h-103zM27 138h89v1h-89zM36 139h70v1h-70zM50 140h43v1h-43z","extra-28":"M65 2h7v1h-7zM78 2h2v1h-2zM64 3h11v1h-11zM77 3h5v1h-5zM63 4h20v1h-20zM59 5h26v1h-26zM56 6h34v2h-34zM56 8h35v1h-35zM55 9h37v1h-37zM54 10h40v1h-40zM52 11h42v1h-42zM50 12h45v1h-45zM48 13h48v1h-48zM47 14h49v1h-49zM47 15h50v1h-50zM48 16h49v1h-49zM47 17h51v1h-51zM48 18h51v1h-51zM47 19h52v1h-52zM46 20h54v1h-54zM45 21h56v1h-56zM44 22h57v1h-57zM43 23h58v1h-58zM42 24h60v1h-60zM41 25h61v1h-61zM42 26h60v1h-60zM43 27h59v2h-59zM42 29h60v2h-60zM41 31h61v1h-61zM40 32h62v1h-62zM38 33h63v1h-63zM36 34h65v1h-65zM35 35h65v1h-65zM34 36h66v1h-66zM33 37h67v1h-67zM32 38h68v1h-68zM31 39h68v1h-68zM29 40h70v1h-70zM29 41h69v1h-69zM28 42h70v1h-70zM29 43h68v1h-68zM29 44h67v1h-67zM29 45h66v1h-66zM30 46h64v1h-64zM30 47h63v1h-63zM30 48h64v1h-64zM30 49h65v1h-65zM30 50h66v1h-66zM31 51h65v1h-65zM32 52h63v1h-63zM33 53h61v1h-61zM33 54h60v1h-60zM34 55h60v1h-60zM33 56h61v1h-61zM32 57h63v1h-63zM25 58h69v1h-69zM23 59h71v1h-71zM20 60h75v1h-75zM19 61h76v1h-76zM17 62h79v1h-79zM16 63h80v1h-80zM15 64h82v1h-82zM13 65h85v1h-85zM13 66h93v1h-93zM12 67h98v1h-98zM11 68h101v1h-101zM11 69h102v1h-102zM10 70h104v1h-104zM10 71h105v1h-105zM10 72h106v1h-106zM9 73h107v1h-107zM8 74h109v1h-109zM7 75h110v2h-110zM7 77h111v5h-111zM7 82h110v3h-110zM8 85h109v1h-109zM8 86h108v1h-108zM9 87h108v2h-108zM8 89h109v1h-109zM9 90h109v2h-109zM10 92h108v1h-108zM11 93h107v1h-107zM12 94h105v1h-105zM13 95h104v1h-104zM14 96h104v1h-104zM15 97h103v2h-103zM17 99h100v1h-100zM18 100h100v1h-100zM19 101h99v1h-99zM20 102h99v1h-99zM20 103h100v1h-100zM19 104h102v1h-102zM19 105h103v1h-103zM18 106h108v1h-108zM18 107h109v1h-109zM17 108h111v2h-111zM17 110h112v1h-112zM16 111h113v1h-113zM15 112h114v1h-114zM15 113h115v2h-115zM14 115h116v3h-116zM14 118h117v1h-117zM13 119h119v1h-119zM12 120h121v2h-121zM11 122h123v1h-123zM10 123h125v8h-125zM9 131h127v1h-127zM8 132h129v1h-129zM6 133h133v1h-133zM7 134h131v1h-131zM9 135h127v1h-127zM13 136h120v1h-120zM17 137h111v1h-111zM25 138h95v1h-95zM40 139h65v1h-65z","extra-29":"M48 2h2v1h-2zM70 2h2v1h-2zM47 3h4v1h-4zM70 3h3v1h-3zM47 4h5v1h-5zM70 4h5v1h-5zM47 5h7v1h-7zM59 5h6v1h-6zM69 5h7v1h-7zM77 5h1v1h-1zM80 5h1v1h-1zM47 6h20v1h-20zM68 6h16v1h-16zM47 7h38v1h-38zM47 8h39v1h-39zM47 9h40v1h-40zM48 10h40v1h-40zM48 11h41v2h-41zM49 13h41v1h-41zM49 14h42v1h-42zM50 15h41v1h-41zM50 16h42v1h-42zM51 17h41v1h-41zM52 18h41v1h-41zM53 19h40v1h-40zM53 20h41v1h-41zM54 21h40v1h-40zM55 22h39v1h-39zM56 23h38v1h-38zM58 24h36v1h-36zM59 25h35v1h-35zM61 26h33v1h-33zM62 27h32v1h-32zM63 28h31v1h-31zM64 29h30v1h-30zM63 30h32v1h-32zM58 31h3v1h-3zM62 31h34v1h-34zM58 32h38v1h-38zM59 33h38v1h-38zM58 34h39v1h-39zM57 35h40v1h-40zM56 36h42v2h-42zM57 38h41v2h-41zM42 40h6v1h-6zM58 40h40v1h-40zM37 41h16v1h-16zM59 41h39v1h-39zM35 42h20v1h-20zM58 42h40v1h-40zM33 43h23v1h-23zM57 43h40v1h-40zM33 44h64v1h-64zM32 45h64v1h-64zM31 46h65v1h-65zM30 47h66v3h-66zM30 50h65v1h-65zM29 51h65v1h-65zM29 52h64v1h-64zM29 53h63v1h-63zM29 54h62v1h-62zM30 55h61v1h-61zM31 56h61v2h-61zM32 58h59v1h-59zM33 59h57v2h-57zM32 61h59v1h-59zM31 62h60v1h-60zM30 63h61v1h-61zM28 64h64v1h-64zM25 65h67v1h-67zM25 66h68v2h-68zM24 68h70v1h-70zM23 69h72v1h-72zM21 70h74v1h-74zM21 71h75v1h-75zM21 72h76v1h-76zM20 73h78v1h-78zM20 74h79v1h-79zM20 75h80v1h-80zM20 76h81v1h-81zM19 77h84v1h-84zM19 78h86v1h-86zM19 79h87v1h-87zM109 79h4v1h-4zM19 80h88v1h-88zM108 80h5v1h-5zM19 81h94v1h-94zM20 82h93v2h-93zM20 84h92v1h-92zM20 85h93v1h-93zM20 86h94v1h-94zM21 87h95v1h-95zM22 88h97v1h-97zM23 89h98v1h-98zM23 90h74v1h-74zM98 90h25v1h-25zM24 91h72v1h-72zM102 91h9v1h-9zM114 91h12v1h-12zM25 92h70v1h-70zM103 92h7v1h-7zM117 92h10v1h-10zM26 93h69v1h-69zM104 93h5v1h-5zM120 93h8v1h-8zM30 94h65v1h-65zM106 94h3v1h-3zM122 94h6v1h-6zM31 95h64v1h-64zM125 95h4v1h-4zM128 96h1v1h-1zM32 96h63v2h-63zM32 98h64v1h-64zM31 99h66v1h-66zM30 100h67v1h-67zM28 101h69v1h-69zM26 102h72v1h-72zM25 103h72v2h-72zM24 105h73v3h-73zM24 108h74v2h-74zM24 110h75v1h-75zM24 111h76v1h-76zM24 112h78v1h-78zM23 113h81v1h-81zM23 114h84v2h-84zM22 116h86v1h-86zM22 117h87v2h-87zM22 119h88v1h-88zM23 120h87v1h-87zM23 121h88v1h-88zM24 122h88v1h-88zM25 123h89v1h-89zM26 124h89v2h-89zM26 126h90v1h-90zM25 127h92v1h-92zM24 128h93v5h-93zM23 133h95v1h-95zM22 134h97v1h-97zM21 135h101v2h-101zM23 137h96v1h-96zM28 138h85v1h-85zM36 139h69v1h-69zM56 140h29v1h-29z","extra-30":"M69 2h9v1h-9zM60 3h20v1h-20zM58 4h23v1h-23zM56 5h26v1h-26zM55 6h27v1h-27zM54 7h29v1h-29zM53 8h29v1h-29zM52 9h30v1h-30zM51 10h32v1h-32zM50 11h33v2h-33zM49 13h34v1h-34zM49 14h35v1h-35zM48 15h36v1h-36zM47 16h38v1h-38zM46 17h39v1h-39zM105 17h7v1h-7zM45 18h40v1h-40zM103 18h11v1h-11zM44 19h42v1h-42zM102 19h13v1h-13zM45 20h42v1h-42zM101 20h15v1h-15zM46 21h41v1h-41zM100 21h16v1h-16zM45 22h43v1h-43zM45 23h44v1h-44zM99 22h18v2h-18zM98 24h20v1h-20zM44 24h45v2h-45zM97 25h21v1h-21zM96 26h22v1h-22zM95 27h23v1h-23zM45 26h44v3h-44zM94 28h24v1h-24zM45 29h45v1h-45zM93 29h24v1h-24zM46 30h45v1h-45zM92 30h26v1h-26zM47 31h72v1h-72zM121 31h1v1h-1zM48 32h76v1h-76zM48 33h78v1h-78zM49 34h78v2h-78zM50 36h78v1h-78zM50 37h77v1h-77zM51 38h76v1h-76zM51 39h75v1h-75zM52 40h74v2h-74zM53 42h72v1h-72zM52 43h73v1h-73zM52 44h72v1h-72zM52 45h71v2h-71zM53 47h70v1h-70zM54 48h68v2h-68zM54 50h67v2h-67zM54 52h66v1h-66zM53 53h67v1h-67zM53 54h66v1h-66zM52 55h66v1h-66zM51 56h67v1h-67zM51 57h66v1h-66zM51 58h65v2h-65zM52 60h63v1h-63zM52 61h62v1h-62zM53 62h61v1h-61zM54 63h59v1h-59zM55 64h57v2h-57zM54 66h57v1h-57zM53 67h58v1h-58zM52 68h58v1h-58zM52 69h57v1h-57zM51 70h50v1h-50zM103 70h4v1h-4zM50 71h50v1h-50zM49 72h50v2h-50zM48 74h52v1h-52zM48 75h53v1h-53zM48 76h54v1h-54zM48 77h55v1h-55zM48 78h59v1h-59zM49 79h59v1h-59zM48 80h61v1h-61zM47 81h64v1h-64zM46 82h66v1h-66zM46 83h67v1h-67zM45 84h68v1h-68zM44 85h70v1h-70zM43 86h71v1h-71zM42 87h72v1h-72zM41 88h73v1h-73zM24 90h7v1h-7zM40 89h74v2h-74zM21 91h13v1h-13zM39 91h75v1h-75zM20 92h16v1h-16zM38 92h75v1h-75zM19 93h94v1h-94zM18 94h95v1h-95zM17 95h95v2h-95zM21 97h90v1h-90zM23 98h87v1h-87zM25 99h84v1h-84zM26 100h82v1h-82zM27 101h80v1h-80zM28 102h79v2h-79zM27 104h80v1h-80zM26 105h81v1h-81zM25 106h82v1h-82zM23 107h85v1h-85zM21 108h88v1h-88zM20 109h91v1h-91zM19 110h94v1h-94zM17 111h99v1h-99zM16 112h102v1h-102zM15 113h105v1h-105zM14 114h108v1h-108zM13 115h110v1h-110zM13 116h111v1h-111zM14 117h112v1h-112zM15 118h112v1h-112zM16 119h112v1h-112zM15 120h113v1h-113zM14 121h115v1h-115zM14 122h116v6h-116zM13 128h117v1h-117zM12 129h119v1h-119zM11 130h121v1h-121zM9 131h125v2h-125zM11 133h122v1h-122zM13 134h118v1h-118zM19 135h106v1h-106zM127 135h1v1h-1zM22 136h101v1h-101zM28 137h89v1h-89zM38 138h68v1h-68z","feeler":"M44 2h7v1h-7zM55 2h2v1h-2zM42 3h16v1h-16zM41 4h18v1h-18zM39 5h20v1h-20zM39 6h19v1h-19zM38 7h19v1h-19zM38 8h18v2h-18zM37 10h18v1h-18zM36 11h19v1h-19zM35 12h20v2h-20zM34 14h22v1h-22zM34 15h23v1h-23zM58 15h6v1h-6zM34 16h33v1h-33zM93 16h3v1h-3zM98 16h2v1h-2zM34 17h35v1h-35zM93 17h8v1h-8zM102 17h2v1h-2zM35 18h36v1h-36zM92 18h13v1h-13zM36 19h9v1h-9zM46 19h26v1h-26zM92 19h16v1h-16zM36 20h8v1h-8zM47 20h26v1h-26zM92 20h17v1h-17zM48 21h26v1h-26zM92 21h19v1h-19zM36 21h7v2h-7zM47 22h27v1h-27zM92 22h20v1h-20zM36 23h6v1h-6zM47 23h28v1h-28zM92 23h21v1h-21zM37 24h5v1h-5zM47 24h29v1h-29zM92 24h22v1h-22zM39 25h1v1h-1zM46 25h32v1h-32zM92 25h23v2h-23zM46 26h31v2h-31zM91 27h25v1h-25zM46 28h30v1h-30zM45 29h31v2h-31zM91 28h26v3h-26zM91 31h25v1h-25zM91 32h24v1h-24zM45 31h32v3h-32zM91 33h23v1h-23zM91 34h24v1h-24zM45 34h33v2h-33zM91 35h25v1h-25zM45 36h32v2h-32zM91 36h26v2h-26zM45 38h27v1h-27zM75 38h2v1h-2zM90 38h28v1h-28zM46 39h24v1h-24zM89 39h30v1h-30zM47 40h22v1h-22zM89 40h29v1h-29zM48 41h20v1h-20zM89 41h28v1h-28zM49 42h20v1h-20zM88 42h9v1h-9zM98 42h18v1h-18zM48 43h22v1h-22zM88 43h8v1h-8zM104 43h13v1h-13zM47 44h26v1h-26zM87 44h8v1h-8zM109 44h9v1h-9zM43 45h32v1h-32zM86 45h10v1h-10zM115 45h2v1h-2zM43 46h34v1h-34zM86 46h11v1h-11zM44 47h32v1h-32zM86 47h12v1h-12zM44 48h31v1h-31zM85 48h13v1h-13zM43 49h31v1h-31zM84 49h14v1h-14zM42 50h32v1h-32zM83 50h15v1h-15zM39 51h36v1h-36zM83 51h14v1h-14zM39 52h37v1h-37zM84 52h13v1h-13zM39 53h38v1h-38zM39 54h39v1h-39zM83 53h13v2h-13zM40 55h39v1h-39zM82 55h14v1h-14zM39 56h41v1h-41zM81 56h14v1h-14zM38 57h41v1h-41zM82 57h13v1h-13zM35 58h43v1h-43zM83 58h11v1h-11zM36 59h43v1h-43zM82 59h11v1h-11zM35 60h45v1h-45zM81 60h11v1h-11zM34 61h57v1h-57zM32 62h59v3h-59zM33 65h57v1h-57zM32 66h57v1h-57zM33 67h55v1h-55zM33 68h54v1h-54zM34 69h53v1h-53zM35 70h51v1h-51zM36 71h50v1h-50zM36 72h49v1h-49zM39 73h45v1h-45zM41 74h42v1h-42zM42 75h40v1h-40zM43 76h39v1h-39zM42 77h41v1h-41zM41 78h43v1h-43zM40 79h46v1h-46zM39 80h47v1h-47zM38 81h48v1h-48zM37 82h50v1h-50zM36 83h52v1h-52zM36 84h53v1h-53zM35 85h55v1h-55zM34 86h56v1h-56zM34 87h55v1h-55zM33 88h57v1h-57zM32 89h58v1h-58zM32 90h57v1h-57zM31 91h58v2h-58zM31 93h59v1h-59zM31 94h60v4h-60zM30 98h61v1h-61zM30 99h60v2h-60zM30 101h61v1h-61zM31 102h60v1h-60zM31 103h61v1h-61zM31 104h62v1h-62zM32 105h62v1h-62zM33 106h62v1h-62zM34 107h66v1h-66zM35 108h66v1h-66zM37 109h64v1h-64zM38 110h64v1h-64zM39 111h63v2h-63zM38 113h65v2h-65zM37 115h67v1h-67zM36 116h69v1h-69zM31 117h78v1h-78zM30 118h81v1h-81zM29 119h82v1h-82zM28 120h84v1h-84zM27 121h86v1h-86zM26 122h88v1h-88zM25 123h90v4h-90zM24 127h91v1h-91zM24 128h92v4h-92zM23 132h93v1h-93zM23 133h94v2h-94zM23 135h95v1h-95zM23 136h94v1h-94zM26 137h89v1h-89zM31 138h79v1h-79zM37 139h67v1h-67zM48 140h46v1h-46z","hammer":"M54 2h18v1h-18zM52 3h22v1h-22zM50 4h26v1h-26zM49 5h29v1h-29zM47 6h36v1h-36zM34 7h2v1h-2zM38 7h46v1h-46zM85 7h3v1h-3zM32 8h57v1h-57zM31 9h60v1h-60zM30 10h61v1h-61zM29 11h63v1h-63zM28 12h65v1h-65zM27 13h67v1h-67zM26 14h68v1h-68zM25 15h70v1h-70zM24 16h71v1h-71zM24 17h72v2h-72zM23 19h73v2h-73zM22 21h75v1h-75zM22 22h76v1h-76zM22 23h77v1h-77zM22 24h78v1h-78zM22 25h79v1h-79zM106 25h4v1h-4zM21 26h92v1h-92zM21 27h94v1h-94zM118 27h4v1h-4zM21 28h102v3h-102zM22 31h101v5h-101zM23 36h99v2h-99zM24 38h89v1h-89zM116 38h6v1h-6zM24 39h88v1h-88zM118 39h3v1h-3zM25 40h86v1h-86zM26 41h85v2h-85zM28 43h83v1h-83zM29 44h82v1h-82zM32 45h5v1h-5zM38 45h72v1h-72zM39 46h71v1h-71zM40 47h70v1h-70zM40 48h71v1h-71zM41 49h71v1h-71zM42 50h71v1h-71zM41 51h72v1h-72zM40 52h74v1h-74zM39 53h75v1h-75zM38 54h76v1h-76zM37 55h77v1h-77zM36 56h78v1h-78zM34 57h80v1h-80zM33 58h80v2h-80zM32 60h81v1h-81zM32 61h80v2h-80zM32 63h79v1h-79zM32 64h78v1h-78zM32 65h77v1h-77zM32 66h76v1h-76zM33 67h74v1h-74zM34 68h73v1h-73zM35 69h72v2h-72zM36 71h70v2h-70zM37 73h69v1h-69zM38 74h68v1h-68zM39 75h67v2h-67zM40 77h66v1h-66zM41 78h64v1h-64zM42 79h63v1h-63zM44 80h61v1h-61zM45 81h60v1h-60zM46 82h59v1h-59zM46 83h58v1h-58zM45 84h58v1h-58zM44 85h56v1h-56zM44 86h55v1h-55zM43 87h55v3h-55zM43 90h54v1h-54zM42 91h55v2h-55zM41 93h57v1h-57zM42 94h57v1h-57zM42 95h60v1h-60zM43 96h60v1h-60zM42 97h62v3h-62zM42 100h63v3h-63zM43 103h63v3h-63zM42 106h65v1h-65zM42 107h66v1h-66zM41 108h68v1h-68zM40 109h69v2h-69zM39 111h70v1h-70zM38 112h71v2h-71zM37 114h73v1h-73zM36 115h75v1h-75zM33 116h79v1h-79zM30 117h85v1h-85zM29 118h87v1h-87zM28 119h88v1h-88zM27 120h90v1h-90zM26 121h92v2h-92zM25 123h94v6h-94zM25 129h95v1h-95zM24 130h97v1h-97zM23 131h99v1h-99zM22 132h101v1h-101zM21 133h102v1h-102zM23 134h98v1h-98zM26 135h92v1h-92zM30 136h84v1h-84zM36 137h72v1h-72zM45 138h53v1h-53z","hex":"M62 2h18v1h-18zM60 3h27v1h-27zM59 4h31v1h-31zM58 5h33v1h-33zM57 6h36v1h-36zM57 7h37v1h-37zM56 8h38v1h-38zM55 9h40v1h-40zM54 10h42v1h-42zM53 11h43v1h-43zM52 12h45v1h-45zM36 13h5v1h-5zM32 14h9v1h-9zM51 13h46v2h-46zM31 15h11v1h-11zM25 16h2v1h-2zM30 16h12v1h-12zM24 17h18v1h-18zM50 15h48v3h-48zM24 18h19v1h-19zM25 19h18v1h-18zM24 20h20v1h-20zM23 21h21v1h-21zM50 18h47v4h-47zM22 22h22v1h-22zM22 23h23v1h-23zM50 22h48v2h-48zM23 24h23v1h-23zM49 24h49v1h-49zM23 25h24v1h-24zM50 25h48v1h-48zM23 26h23v1h-23zM51 26h46v1h-46zM23 27h24v1h-24zM50 27h46v1h-46zM23 28h25v1h-25zM51 28h44v1h-44zM23 29h24v1h-24zM52 29h42v1h-42zM23 30h25v1h-25zM51 30h42v1h-42zM23 31h26v2h-26zM50 31h43v2h-43zM24 33h21v1h-21zM51 33h42v1h-42zM24 34h20v1h-20zM52 34h41v1h-41zM24 35h19v3h-19zM53 35h40v3h-40zM24 38h20v1h-20zM54 38h40v1h-40zM24 39h21v1h-21zM54 39h41v1h-41zM24 40h22v1h-22zM55 40h41v1h-41zM56 41h42v1h-42zM56 42h44v1h-44zM55 43h47v1h-47zM23 41h23v4h-23zM54 44h50v1h-50zM24 45h22v1h-22zM53 45h52v1h-52zM23 46h23v1h-23zM52 46h53v1h-53zM22 47h24v1h-24zM51 47h55v1h-55zM21 48h26v1h-26zM50 48h57v1h-57zM20 49h28v1h-28zM49 49h59v1h-59zM20 50h89v1h-89zM19 51h91v2h-91zM20 53h91v1h-91zM20 54h92v3h-92zM20 57h91v1h-91zM20 58h92v1h-92zM20 59h93v1h-93zM21 60h92v1h-92zM21 61h93v2h-93zM22 63h93v1h-93zM23 64h92v1h-92zM24 65h91v1h-91zM26 66h90v1h-90zM27 67h89v1h-89zM28 68h89v1h-89zM30 69h87v1h-87zM33 70h84v1h-84zM36 71h3v1h-3zM41 71h76v1h-76zM42 72h75v1h-75zM43 73h73v1h-73zM43 74h72v1h-72zM44 75h71v2h-71zM43 77h73v1h-73zM42 78h74v1h-74zM41 79h75v1h-75zM39 80h77v1h-77zM40 81h77v2h-77zM39 83h78v1h-78zM38 84h79v1h-79zM37 85h80v1h-80zM37 86h81v1h-81zM36 87h82v2h-82zM36 89h80v1h-80zM37 90h77v1h-77zM37 91h76v1h-76zM37 92h75v1h-75zM38 93h73v2h-73zM37 95h73v1h-73zM36 96h74v4h-74zM36 100h73v1h-73zM35 101h74v2h-74zM34 103h74v1h-74zM34 104h73v1h-73zM35 105h71v1h-71zM34 106h72v1h-72zM33 107h74v1h-74zM32 108h76v1h-76zM32 109h77v1h-77zM31 110h78v1h-78zM31 111h79v1h-79zM31 112h80v1h-80zM30 113h82v1h-82zM29 114h84v1h-84zM25 115h92v1h-92zM24 116h94v1h-94zM23 117h96v1h-96zM22 118h98v4h-98zM21 122h99v2h-99zM21 124h100v5h-100zM20 129h102v1h-102zM19 130h104v1h-104zM18 131h106v1h-106zM17 132h108v2h-108zM18 134h105v1h-105zM22 135h98v1h-98zM25 136h92v1h-92zM30 137h82v1h-82zM36 138h70v1h-70zM47 139h49v1h-49z","impact-makita":"M71 2h1v1h-1zM70 3h2v1h-2zM69 4h4v1h-4zM68 5h5v2h-5zM87 6h6v1h-6zM68 7h6v1h-6zM82 7h3v1h-3zM86 7h8v1h-8zM68 8h7v1h-7zM76 8h2v1h-2zM79 8h16v1h-16zM67 9h28v1h-28zM67 10h29v1h-29zM67 11h30v1h-30zM104 11h2v1h-2zM66 12h33v1h-33zM104 12h3v1h-3zM65 13h35v1h-35zM103 13h4v1h-4zM63 14h38v1h-38zM102 14h6v1h-6zM63 15h45v1h-45zM62 16h47v1h-47zM61 17h48v1h-48zM49 18h2v1h-2zM50 19h2v1h-2zM60 18h49v2h-49zM50 20h4v1h-4zM59 20h50v1h-50zM50 21h5v1h-5zM58 21h51v1h-51zM51 22h5v1h-5zM57 22h52v1h-52zM51 23h58v1h-58zM50 24h58v1h-58zM50 25h59v1h-59zM49 26h61v2h-61zM48 28h63v1h-63zM48 29h62v1h-62zM47 30h63v1h-63zM46 31h64v1h-64zM45 32h65v1h-65zM43 33h66v1h-66zM42 34h68v1h-68zM42 35h69v1h-69zM41 36h69v2h-69zM42 38h67v1h-67zM43 39h65v1h-65zM44 40h64v2h-64zM43 42h65v1h-65zM42 43h66v1h-66zM38 44h2v1h-2zM41 44h66v1h-66zM35 45h71v1h-71zM33 46h72v1h-72zM31 47h73v1h-73zM30 48h73v1h-73zM28 49h74v1h-74zM27 50h75v1h-75zM26 51h75v1h-75zM25 52h75v1h-75zM24 53h75v1h-75zM23 54h77v1h-77zM22 55h78v1h-78zM22 56h79v1h-79zM21 57h81v1h-81zM20 58h5v1h-5zM27 58h76v1h-76zM20 59h2v1h-2zM29 59h8v1h-8zM38 59h66v1h-66zM19 60h2v1h-2zM30 60h4v1h-4zM41 60h64v1h-64zM31 61h2v1h-2zM42 61h63v1h-63zM19 61h1v2h-1zM31 62h1v1h-1zM43 62h63v1h-63zM43 63h64v1h-64zM31 64h1v1h-1zM27 65h2v1h-2zM30 65h3v1h-3zM44 64h63v2h-63zM26 66h11v1h-11zM43 66h65v1h-65zM22 67h1v1h-1zM25 67h11v1h-11zM42 67h66v1h-66zM21 68h16v1h-16zM41 68h59v1h-59zM104 68h4v1h-4zM21 69h17v1h-17zM40 69h59v1h-59zM105 69h3v1h-3zM20 70h78v1h-78zM106 70h3v1h-3zM19 71h80v1h-80zM17 72h82v2h-82zM107 71h2v3h-2zM17 74h81v1h-81zM17 75h82v1h-82zM17 76h83v1h-83zM17 77h84v1h-84zM17 78h85v2h-85zM18 80h76v1h-76zM98 80h3v1h-3zM17 81h76v1h-76zM99 81h2v1h-2zM16 82h76v2h-76zM99 83h1v1h-1zM16 84h77v1h-77zM98 84h2v1h-2zM17 85h77v1h-77zM97 85h4v1h-4zM17 86h85v1h-85zM17 87h86v1h-86zM18 88h85v2h-85zM19 90h85v1h-85zM20 91h85v1h-85zM20 92h87v1h-87zM21 93h87v1h-87zM22 94h87v1h-87zM24 95h86v1h-86zM25 96h86v1h-86zM26 97h86v1h-86zM27 98h85v1h-85zM28 99h85v4h-85zM29 103h84v2h-84zM28 105h84v1h-84zM27 106h84v1h-84zM27 107h83v2h-83zM26 109h84v2h-84zM26 111h85v1h-85zM25 112h87v1h-87zM24 113h91v1h-91zM23 114h95v1h-95zM22 115h98v1h-98zM22 116h99v1h-99zM21 117h100v2h-100zM20 119h102v1h-102zM19 120h104v10h-104zM18 130h106v1h-106zM17 131h108v1h-108zM17 132h109v1h-109zM18 133h107v1h-107zM20 134h102v1h-102zM24 135h94v1h-94zM30 136h82v1h-82zM39 137h65v1h-65zM55 138h30v1h-30z","impact":"M63 3h2v1h-2zM85 3h1v1h-1zM63 4h3v1h-3zM85 4h2v1h-2zM62 5h6v1h-6zM84 5h6v1h-6zM62 6h7v1h-7zM74 6h2v1h-2zM78 6h2v1h-2zM83 6h10v1h-10zM61 7h9v1h-9zM73 7h22v1h-22zM99 7h1v1h-1zM61 8h10v1h-10zM72 8h25v1h-25zM98 8h3v1h-3zM61 9h42v1h-42zM60 10h44v1h-44zM60 11h45v1h-45zM60 12h46v1h-46zM59 13h48v1h-48zM59 14h49v1h-49zM59 15h50v1h-50zM59 16h51v1h-51zM58 17h53v1h-53zM57 18h55v1h-55zM113 18h9v1h-9zM57 19h64v1h-64zM56 20h64v1h-64zM55 21h66v1h-66zM126 21h2v1h-2zM55 22h67v1h-67zM124 22h3v1h-3zM54 23h73v1h-73zM53 24h74v1h-74zM52 25h75v2h-75zM53 27h73v2h-73zM54 29h71v1h-71zM25 30h9v1h-9zM55 30h70v1h-70zM21 31h16v1h-16zM54 31h70v1h-70zM20 32h18v1h-18zM53 32h71v1h-71zM19 33h21v1h-21zM18 34h23v1h-23zM52 33h71v2h-71zM16 35h26v1h-26zM53 35h69v1h-69zM15 36h28v1h-28zM54 36h68v1h-68zM15 37h29v1h-29zM54 37h67v1h-67zM15 38h30v1h-30zM14 39h31v1h-31zM53 38h67v2h-67zM54 40h67v1h-67zM13 40h32v2h-32zM55 41h66v1h-66zM54 42h66v1h-66zM12 42h34v2h-34zM53 43h68v1h-68zM11 44h35v1h-35zM51 44h70v1h-70zM11 45h36v1h-36zM50 45h69v1h-69zM12 46h36v1h-36zM49 46h69v1h-69zM12 47h105v1h-105zM11 48h105v4h-105zM12 52h104v1h-104zM13 53h103v1h-103zM13 54h102v1h-102zM13 55h101v2h-101zM13 57h100v1h-100zM13 58h98v1h-98zM13 59h97v1h-97zM13 60h95v1h-95zM13 61h93v1h-93zM13 62h92v1h-92zM13 63h91v1h-91zM14 64h89v1h-89zM15 65h89v3h-89zM16 68h89v1h-89zM17 69h89v1h-89zM18 70h89v1h-89zM19 71h89v1h-89zM19 72h95v1h-95zM22 73h95v1h-95zM23 74h95v1h-95zM24 75h95v1h-95zM25 76h94v1h-94zM26 77h94v1h-94zM25 78h95v1h-95zM25 79h96v1h-96zM24 80h97v2h-97zM25 82h96v1h-96zM26 83h96v1h-96zM27 84h95v1h-95zM28 85h94v1h-94zM27 86h95v1h-95zM26 87h95v1h-95zM25 88h96v1h-96zM23 89h97v1h-97zM22 90h98v1h-98zM21 91h99v1h-99zM20 92h100v1h-100zM19 93h101v1h-101zM18 94h102v1h-102zM18 95h101v1h-101zM17 96h101v1h-101zM16 97h102v1h-102zM15 98h104v1h-104zM14 99h105v2h-105zM13 101h107v1h-107zM13 102h108v1h-108zM12 103h110v1h-110zM12 104h112v1h-112zM11 105h115v1h-115zM10 106h119v1h-119zM10 107h120v1h-120zM10 108h121v1h-121zM9 109h123v3h-123zM8 112h125v3h-125zM7 115h126v2h-126zM7 117h125v1h-125zM8 118h123v1h-123zM11 119h119v1h-119zM12 120h118v1h-118zM13 121h117v1h-117zM12 122h119v1h-119zM12 123h120v7h-120zM11 130h122v1h-122zM10 131h124v1h-124zM8 132h129v2h-129zM9 134h127v1h-127zM11 135h123v1h-123zM14 136h2v1h-2zM19 136h112v1h-112zM21 137h106v1h-106zM27 138h84v1h-84zM113 138h7v1h-7zM44 139h1v1h-1zM98 139h2v1h-2z","longnose":"M44 2h2v1h-2zM44 3h3v2h-3zM44 5h4v1h-4zM51 5h2v1h-2zM43 6h6v1h-6zM50 6h4v1h-4zM43 7h13v1h-13zM43 8h15v1h-15zM43 9h18v1h-18zM43 10h21v1h-21zM44 11h24v1h-24zM44 12h26v1h-26zM44 13h28v1h-28zM125 13h1v1h-1zM43 14h31v1h-31zM124 14h3v1h-3zM42 15h34v1h-34zM124 15h6v1h-6zM41 16h37v1h-37zM123 16h7v1h-7zM41 17h43v1h-43zM123 17h6v1h-6zM41 18h45v1h-45zM122 18h7v1h-7zM121 19h8v1h-8zM42 19h45v2h-45zM42 21h46v1h-46zM120 20h8v2h-8zM119 22h9v1h-9zM43 22h46v2h-46zM44 24h46v1h-46zM118 23h9v2h-9zM43 25h47v1h-47zM117 25h10v1h-10zM36 26h3v1h-3zM42 26h48v1h-48zM116 26h10v1h-10zM36 27h54v1h-54zM115 27h11v2h-11zM37 28h53v2h-53zM114 29h11v1h-11zM38 30h51v1h-51zM39 31h50v1h-50zM113 30h12v2h-12zM40 32h50v1h-50zM41 33h49v1h-49zM42 34h49v1h-49zM113 32h11v3h-11zM43 35h48v1h-48zM112 35h11v1h-11zM111 36h11v1h-11zM42 36h49v2h-49zM111 37h10v1h-10zM45 38h46v1h-46zM110 38h10v1h-10zM46 39h45v1h-45zM109 39h11v1h-11zM47 40h43v1h-43zM108 40h12v1h-12zM33 41h2v1h-2zM46 41h44v1h-44zM107 41h12v1h-12zM32 42h3v1h-3zM45 42h44v1h-44zM106 42h13v1h-13zM33 43h3v1h-3zM42 43h48v1h-48zM105 43h14v1h-14zM33 44h4v1h-4zM41 44h50v1h-50zM104 44h15v1h-15zM33 45h5v1h-5zM40 45h51v1h-51zM103 45h16v1h-16zM33 46h57v1h-57zM102 46h17v1h-17zM34 47h56v1h-56zM99 47h20v1h-20zM33 48h58v1h-58zM98 48h21v1h-21zM32 49h59v1h-59zM97 49h23v1h-23zM30 50h62v1h-62zM97 50h24v1h-24zM29 51h59v1h-59zM89 51h4v1h-4zM96 51h26v1h-26zM28 52h59v1h-59zM28 53h58v2h-58zM97 52h25v3h-25zM27 55h60v1h-60zM97 55h24v1h-24zM26 56h62v1h-62zM96 56h24v1h-24zM26 57h64v1h-64zM95 57h25v1h-25zM27 58h93v1h-93zM26 59h94v3h-94zM26 62h93v1h-93zM27 63h92v1h-92zM26 64h92v1h-92zM27 65h90v1h-90zM27 66h89v1h-89zM29 67h87v1h-87zM30 68h84v1h-84zM31 69h82v1h-82zM32 70h79v1h-79zM32 71h77v1h-77zM32 72h75v1h-75zM31 73h75v1h-75zM30 74h73v1h-73zM27 75h75v1h-75zM24 76h77v1h-77zM22 77h78v1h-78zM21 78h78v1h-78zM20 79h77v1h-77zM21 80h70v1h-70zM20 81h70v1h-70zM19 82h70v1h-70zM18 83h71v1h-71zM17 84h73v1h-73zM16 85h74v1h-74zM15 86h75v1h-75zM14 87h75v1h-75zM14 88h76v1h-76zM13 89h78v1h-78zM13 90h79v1h-79zM12 91h81v1h-81zM12 92h1v1h-1zM14 92h80v1h-80zM15 93h80v1h-80zM16 94h80v1h-80zM16 95h81v1h-81zM15 96h82v2h-82zM15 98h83v1h-83zM15 99h84v1h-84zM14 100h86v1h-86zM14 101h3v1h-3zM18 101h83v1h-83zM14 102h2v1h-2zM19 102h83v1h-83zM20 103h7v1h-7zM29 103h74v1h-74zM20 104h5v1h-5zM30 104h74v1h-74zM20 105h3v1h-3zM31 105h76v1h-76zM20 106h2v1h-2zM32 106h77v1h-77zM20 107h1v1h-1zM31 107h79v1h-79zM30 108h80v2h-80zM29 110h82v1h-82zM29 111h83v1h-83zM29 112h84v1h-84zM28 113h86v1h-86zM27 114h89v1h-89zM26 115h91v1h-91zM25 116h93v1h-93zM24 117h95v1h-95zM23 118h97v1h-97zM22 119h99v3h-99zM22 122h100v2h-100zM21 124h101v4h-101zM21 128h102v2h-102zM20 130h103v1h-103zM20 131h104v1h-104zM19 132h105v1h-105zM20 133h104v1h-104zM21 134h102v1h-102zM24 135h96v1h-96zM28 136h88v1h-88zM34 137h76v1h-76zM44 138h57v1h-57zM72 139h1v1h-1z","multimeter":"M38 2h3v1h-3zM37 3h5v1h-5zM66 3h6v1h-6zM37 4h6v1h-6zM65 4h9v1h-9zM37 5h7v1h-7zM48 5h1v1h-1zM64 5h13v1h-13zM37 6h8v1h-8zM47 6h3v1h-3zM60 6h19v1h-19zM37 7h43v1h-43zM36 8h45v1h-45zM36 9h46v2h-46zM36 11h47v1h-47zM36 12h48v1h-48zM36 13h49v1h-49zM37 14h48v1h-48zM36 15h50v2h-50zM37 17h49v2h-49zM38 19h48v1h-48zM38 20h49v1h-49zM37 21h50v1h-50zM36 22h51v1h-51zM35 23h52v3h-52zM36 26h51v1h-51zM102 26h16v1h-16zM101 27h18v1h-18zM37 27h49v2h-49zM100 28h20v1h-20zM36 29h50v2h-50zM99 29h22v2h-22zM37 31h50v1h-50zM99 31h23v1h-23zM37 32h51v2h-51zM38 34h50v1h-50zM98 32h24v3h-24zM37 35h50v1h-50zM36 36h52v1h-52zM98 35h23v2h-23zM36 37h51v1h-51zM37 38h50v1h-50zM97 37h23v2h-23zM38 39h48v1h-48zM92 39h1v1h-1zM96 39h24v1h-24zM39 40h47v1h-47zM91 40h3v1h-3zM95 40h24v1h-24zM39 41h46v1h-46zM90 41h29v1h-29zM40 42h44v1h-44zM89 42h30v1h-30zM41 43h44v1h-44zM88 43h32v1h-32zM42 44h44v1h-44zM87 44h34v1h-34zM42 45h80v1h-80zM41 46h81v1h-81zM40 47h82v1h-82zM35 48h87v1h-87zM33 49h89v1h-89zM33 50h88v1h-88zM32 51h89v2h-89zM33 53h89v1h-89zM33 54h88v1h-88zM34 55h87v2h-87zM35 57h85v2h-85zM35 59h84v1h-84zM34 60h85v1h-85zM34 61h84v2h-84zM34 63h83v1h-83zM35 64h81v1h-81zM35 65h80v1h-80zM34 66h80v1h-80zM34 67h78v1h-78zM35 68h74v1h-74zM35 69h73v1h-73zM35 70h72v1h-72zM36 71h69v1h-69zM36 72h68v1h-68zM37 73h66v1h-66zM38 74h65v1h-65zM39 75h64v1h-64zM40 76h62v1h-62zM39 77h62v1h-62zM38 78h63v1h-63zM35 79h65v1h-65zM33 80h66v1h-66zM31 81h67v1h-67zM30 82h67v1h-67zM29 83h67v1h-67zM28 84h68v1h-68zM28 85h69v1h-69zM29 86h68v1h-68zM28 87h70v1h-70zM27 88h71v1h-71zM26 89h72v1h-72zM26 90h73v1h-73zM25 91h73v1h-73zM24 92h74v2h-74zM23 94h74v1h-74zM23 95h75v2h-75zM24 97h73v1h-73zM25 98h72v1h-72zM26 99h71v1h-71zM25 100h72v1h-72zM25 101h73v1h-73zM25 102h74v1h-74zM25 103h5v1h-5zM31 103h71v1h-71zM25 104h4v1h-4zM32 104h72v1h-72zM26 105h1v1h-1zM33 105h72v1h-72zM34 106h72v2h-72zM34 108h73v1h-73zM33 109h74v2h-74zM32 111h76v2h-76zM31 113h78v1h-78zM30 114h80v1h-80zM28 115h85v1h-85zM28 116h86v1h-86zM27 117h87v1h-87zM26 118h89v1h-89zM25 119h91v1h-91zM24 120h94v2h-94zM23 122h95v1h-95zM23 123h96v3h-96zM22 126h97v3h-97zM22 129h98v2h-98zM21 131h99v2h-99zM21 133h100v2h-100zM22 135h98v1h-98zM24 136h94v1h-94zM27 137h87v1h-87zM32 138h77v1h-77zM40 139h61v1h-61zM55 140h31v1h-31z","nailer":"M107 2h3v1h-3zM106 3h4v1h-4zM104 4h6v1h-6zM103 5h7v1h-7zM101 6h9v1h-9zM83 7h4v1h-4zM98 7h12v1h-12zM78 8h10v1h-10zM93 8h17v1h-17zM75 9h35v1h-35zM73 10h37v1h-37zM71 11h38v1h-38zM69 12h40v1h-40zM67 13h42v1h-42zM66 14h43v1h-43zM64 15h45v1h-45zM63 16h45v1h-45zM61 17h48v1h-48zM58 18h52v1h-52zM57 19h55v1h-55zM56 20h56v1h-56zM55 21h57v1h-57zM54 22h58v1h-58zM53 23h59v1h-59zM52 24h60v1h-60zM51 25h61v2h-61zM51 27h60v1h-60zM50 28h61v3h-61zM51 31h59v1h-59zM51 32h60v1h-60zM51 33h61v1h-61zM51 34h62v1h-62zM52 35h61v3h-61zM51 38h61v2h-61zM51 40h60v1h-60zM50 41h60v1h-60zM49 42h61v1h-61zM46 43h63v1h-63zM44 44h64v1h-64zM44 45h63v1h-63zM46 46h60v1h-60zM47 47h59v1h-59zM48 48h59v1h-59zM49 49h58v1h-58zM50 50h56v1h-56zM50 51h55v1h-55zM50 52h54v1h-54zM51 53h52v1h-52zM52 54h49v1h-49zM54 55h46v1h-46zM36 56h9v1h-9zM55 56h44v1h-44zM32 57h14v1h-14zM56 57h43v1h-43zM28 58h18v1h-18zM57 58h41v1h-41zM24 59h23v1h-23zM57 59h38v1h-38zM23 60h24v1h-24zM56 60h36v1h-36zM22 61h25v1h-25zM55 61h36v1h-36zM21 62h26v1h-26zM54 62h36v1h-36zM20 63h28v1h-28zM53 63h38v1h-38zM19 64h30v1h-30zM52 64h40v1h-40zM18 65h75v1h-75zM18 66h76v1h-76zM18 67h75v1h-75zM18 68h74v1h-74zM98 68h1v1h-1zM17 69h76v1h-76zM97 69h4v1h-4zM17 70h77v1h-77zM96 70h6v1h-6zM17 71h86v1h-86zM17 72h87v1h-87zM17 73h88v2h-88zM17 75h89v3h-89zM17 78h88v2h-88zM18 80h86v1h-86zM17 81h88v1h-88zM17 82h89v1h-89zM109 82h2v1h-2zM114 82h4v1h-4zM17 83h102v1h-102zM18 84h101v2h-101zM19 86h100v2h-100zM19 88h101v1h-101zM18 89h101v1h-101zM18 90h100v1h-100zM18 91h101v3h-101zM18 94h100v1h-100zM18 95h99v1h-99zM18 96h98v4h-98zM18 100h25v1h-25zM44 100h71v1h-71zM18 101h13v1h-13zM32 101h9v1h-9zM45 101h69v1h-69zM18 102h12v1h-12zM46 102h67v1h-67zM18 103h11v1h-11zM46 103h66v1h-66zM18 104h10v1h-10zM46 104h65v1h-65zM45 105h64v1h-64zM18 105h9v2h-9zM45 106h63v1h-63zM18 107h8v1h-8zM45 107h62v1h-62zM44 108h62v1h-62zM18 108h7v2h-7zM43 109h61v1h-61zM41 110h62v1h-62zM17 110h9v2h-9zM40 111h62v1h-62zM19 112h6v1h-6zM39 112h64v1h-64zM39 113h65v1h-65zM38 114h66v2h-66zM37 116h68v1h-68zM36 117h70v1h-70zM34 118h74v1h-74zM31 119h80v1h-80zM30 120h82v1h-82zM29 121h84v1h-84zM28 122h86v1h-86zM27 123h88v7h-88zM26 130h90v1h-90zM25 131h92v1h-92zM23 132h95v2h-95zM26 134h91v1h-91zM30 135h82v1h-82zM35 136h72v1h-72zM44 137h55v1h-55z","nipper":"M74 2h11v1h-11zM73 3h12v1h-12zM72 4h14v1h-14zM71 5h4v1h-4zM79 5h6v1h-6zM70 6h4v1h-4zM80 6h5v1h-5zM61 7h2v1h-2zM69 7h4v1h-4zM81 7h2v1h-2zM54 8h1v1h-1zM57 8h10v1h-10zM68 8h4v1h-4zM51 9h21v1h-21zM49 10h24v1h-24zM47 11h27v1h-27zM85 11h5v1h-5zM46 12h29v1h-29zM83 12h10v1h-10zM44 13h33v1h-33zM82 13h14v1h-14zM43 14h35v1h-35zM81 14h4v1h-4zM89 14h8v1h-8zM42 15h42v1h-42zM90 15h7v1h-7zM41 16h42v1h-42zM41 17h43v1h-43zM91 16h6v2h-6zM40 18h45v1h-45zM92 18h5v1h-5zM39 19h46v1h-46zM39 20h47v1h-47zM38 21h49v1h-49zM110 21h4v1h-4zM108 22h8v1h-8zM37 22h50v2h-50zM107 23h9v1h-9zM106 24h10v1h-10zM36 24h51v2h-51zM105 25h11v1h-11zM104 26h12v2h-12zM103 28h13v1h-13zM104 29h12v1h-12zM20 30h5v1h-5zM36 26h52v5h-52zM103 30h13v1h-13zM17 31h12v1h-12zM36 31h51v1h-51zM103 31h12v1h-12zM16 32h15v1h-15zM35 32h51v1h-51zM102 32h12v1h-12zM16 33h17v1h-17zM34 33h51v1h-51zM101 33h12v1h-12zM15 34h69v1h-69zM100 34h12v1h-12zM15 35h68v1h-68zM99 35h12v1h-12zM98 36h13v1h-13zM15 36h69v2h-69zM97 37h13v1h-13zM15 38h68v1h-68zM96 38h13v1h-13zM16 39h66v2h-66zM95 39h14v2h-14zM16 41h67v1h-67zM94 41h15v1h-15zM17 42h66v1h-66zM93 42h16v1h-16zM17 43h65v1h-65zM90 43h18v1h-18zM18 44h64v1h-64zM89 44h19v1h-19zM19 45h63v1h-63zM89 45h18v1h-18zM19 46h62v1h-62zM20 47h60v1h-60zM88 46h19v2h-19zM21 48h60v1h-60zM22 49h60v1h-60zM23 50h59v1h-59zM24 51h56v1h-56zM88 48h20v4h-20zM25 52h54v1h-54zM88 52h19v1h-19zM24 53h54v1h-54zM87 53h19v1h-19zM23 54h56v1h-56zM86 54h20v1h-20zM22 55h58v1h-58zM85 55h20v1h-20zM21 56h62v1h-62zM84 56h21v1h-21zM20 57h84v1h-84zM19 58h84v1h-84zM18 59h84v1h-84zM17 60h79v1h-79zM17 61h78v1h-78zM16 62h78v1h-78zM16 63h74v1h-74zM17 64h72v1h-72zM17 65h71v1h-71zM18 66h71v1h-71zM20 67h70v1h-70zM93 67h1v1h-1zM22 68h10v1h-10zM34 68h57v1h-57zM92 68h3v1h-3zM35 69h61v1h-61zM36 70h61v1h-61zM35 71h63v1h-63zM34 72h64v1h-64zM34 73h63v2h-63zM33 75h64v1h-64zM33 76h65v5h-65zM33 81h64v2h-64zM34 83h64v2h-64zM35 85h64v1h-64zM35 86h65v1h-65zM36 87h65v1h-65zM36 88h68v1h-68zM37 89h68v1h-68zM38 90h68v1h-68zM40 91h66v1h-66zM41 92h65v1h-65zM42 93h65v1h-65zM41 94h66v1h-66zM40 95h67v1h-67zM40 96h68v1h-68zM40 97h69v1h-69zM40 98h70v1h-70zM40 99h71v1h-71zM39 100h72v1h-72zM38 101h73v2h-73zM37 103h74v1h-74zM36 104h74v1h-74zM35 105h75v3h-75zM34 108h76v2h-76zM34 110h77v1h-77zM33 111h78v1h-78zM32 112h80v1h-80zM31 113h82v1h-82zM30 114h84v1h-84zM29 115h86v1h-86zM28 116h88v1h-88zM27 117h90v1h-90zM26 118h92v2h-92zM25 120h94v2h-94zM24 122h96v5h-96zM23 127h97v1h-97zM23 128h98v4h-98zM22 132h100v3h-100zM23 135h98v1h-98zM26 136h92v1h-92zM31 137h82v1h-82zM36 138h72v1h-72zM43 139h57v1h-57zM59 140h26v1h-26z","pipecutter":"M73 2h5v1h-5zM63 3h18v1h-18zM61 4h22v1h-22zM59 5h25v1h-25zM57 6h28v1h-28zM55 7h31v1h-31zM54 8h33v1h-33zM53 9h35v1h-35zM89 9h2v1h-2zM93 9h2v1h-2zM53 10h44v1h-44zM52 11h46v1h-46zM51 12h48v1h-48zM50 13h50v1h-50zM49 14h51v1h-51zM47 15h54v2h-54zM46 17h56v2h-56zM46 19h57v1h-57zM45 20h58v1h-58zM45 21h59v2h-59zM46 23h58v1h-58zM46 24h57v1h-57zM46 25h56v1h-56zM46 26h55v2h-55zM47 28h53v1h-53zM47 29h52v1h-52zM48 30h51v1h-51zM49 31h50v1h-50zM34 32h9v1h-9zM48 32h51v1h-51zM31 33h14v1h-14zM47 33h51v1h-51zM31 34h66v1h-66zM31 35h65v1h-65zM31 36h64v1h-64zM31 37h63v1h-63zM119 37h1v1h-1zM110 38h14v1h-14zM108 39h18v1h-18zM106 40h20v1h-20zM31 38h62v4h-62zM105 41h22v1h-22zM104 42h23v1h-23zM32 42h61v2h-61zM103 43h25v1h-25zM32 44h60v1h-60zM33 45h58v1h-58zM102 44h25v2h-25zM33 46h57v1h-57zM101 46h25v1h-25zM33 47h55v1h-55zM100 47h25v1h-25zM33 48h54v1h-54zM99 48h25v1h-25zM32 49h54v1h-54zM98 49h26v1h-26zM31 50h54v1h-54zM97 50h27v1h-27zM30 51h56v1h-56zM95 51h30v1h-30zM30 52h57v1h-57zM94 52h31v1h-31zM29 53h59v1h-59zM93 53h32v1h-32zM29 54h60v1h-60zM92 54h33v1h-33zM29 55h96v2h-96zM29 57h97v1h-97zM29 58h98v1h-98zM28 59h101v1h-101zM20 60h6v1h-6zM27 60h102v1h-102zM18 61h112v1h-112zM16 62h114v1h-114zM15 63h115v1h-115zM14 64h116v1h-116zM13 65h117v1h-117zM12 66h118v2h-118zM11 68h119v1h-119zM11 69h118v1h-118zM11 70h117v1h-117zM10 71h116v1h-116zM10 72h113v1h-113zM10 73h110v1h-110zM10 74h109v1h-109zM10 75h108v1h-108zM11 76h106v1h-106zM11 77h105v1h-105zM11 78h104v1h-104zM11 79h100v1h-100zM12 80h97v1h-97zM12 81h94v1h-94zM13 82h89v1h-89zM13 83h80v1h-80zM14 84h78v1h-78zM15 85h76v1h-76zM16 86h75v1h-75zM17 87h75v1h-75zM18 88h74v1h-74zM19 89h73v1h-73zM20 90h73v1h-73zM22 91h72v1h-72zM23 92h72v1h-72zM24 93h72v1h-72zM24 94h73v2h-73zM23 96h75v1h-75zM23 97h76v1h-76zM22 98h77v1h-77zM22 99h78v1h-78zM21 100h80v1h-80zM21 101h81v1h-81zM20 102h83v1h-83zM20 103h84v1h-84zM19 104h89v1h-89zM19 105h90v1h-90zM18 106h92v1h-92zM18 107h93v1h-93zM17 108h94v3h-94zM17 111h95v1h-95zM17 112h96v1h-96zM17 113h99v1h-99zM17 114h101v2h-101zM19 116h100v1h-100zM20 117h100v1h-100zM21 118h101v1h-101zM20 119h102v2h-102zM20 121h103v4h-103zM19 125h104v2h-104zM19 127h105v3h-105zM18 130h106v2h-106zM18 132h107v3h-107zM19 135h105v1h-105zM23 136h100v1h-100zM28 137h87v1h-87zM119 137h2v1h-2zM35 138h74v1h-74zM45 139h53v1h-53z","pliers":"M73 2h11v1h-11zM69 3h16v1h-16zM66 4h22v1h-22zM63 5h28v1h-28zM62 6h31v1h-31zM60 7h35v1h-35zM59 8h38v1h-38zM58 9h40v1h-40zM57 10h42v1h-42zM56 11h45v1h-45zM54 12h48v1h-48zM104 12h4v1h-4zM53 13h57v1h-57zM53 14h58v1h-58zM52 15h60v2h-60zM51 17h62v2h-62zM51 19h63v2h-63zM50 21h64v3h-64zM50 24h65v1h-65zM49 25h66v1h-66zM49 26h65v1h-65zM49 27h66v1h-66zM49 28h65v2h-65zM48 30h66v1h-66zM47 31h67v1h-67zM46 32h69v2h-69zM46 34h70v2h-70zM47 36h69v1h-69zM48 37h68v1h-68zM47 38h69v1h-69zM34 39h5v1h-5zM46 39h69v1h-69zM27 40h1v1h-1zM32 40h9v1h-9zM43 40h72v1h-72zM26 41h80v1h-80zM109 41h4v1h-4zM25 42h80v1h-80zM24 43h80v2h-80zM23 45h80v2h-80zM24 47h80v1h-80zM24 48h81v1h-81zM23 49h84v1h-84zM23 50h85v1h-85zM23 51h86v3h-86zM24 54h85v3h-85zM25 57h83v2h-83zM25 59h82v1h-82zM25 60h81v1h-81zM24 61h79v1h-79zM24 62h76v1h-76zM25 63h72v1h-72zM26 64h70v1h-70zM102 69h3v1h-3zM110 69h4v1h-4zM26 65h69v6h-69zM101 70h5v1h-5zM109 70h6v1h-6zM26 71h70v1h-70zM100 71h7v1h-7zM108 71h8v1h-8zM118 71h2v1h-2zM26 72h71v1h-71zM99 72h22v1h-22zM26 73h96v1h-96zM27 74h95v1h-95zM27 75h96v1h-96zM29 76h95v1h-95zM30 77h95v1h-95zM31 78h95v1h-95zM33 79h93v1h-93zM34 80h93v1h-93zM35 81h92v1h-92zM36 82h84v1h-84zM124 82h2v1h-2zM35 83h82v1h-82zM32 84h1v1h-1zM34 84h81v1h-81zM31 85h83v1h-83zM30 86h83v1h-83zM28 87h84v1h-84zM28 88h83v1h-83zM27 89h84v1h-84zM26 90h84v1h-84zM25 91h84v2h-84zM24 93h85v1h-85zM24 94h86v1h-86zM24 95h85v2h-85zM25 97h85v3h-85zM26 100h85v1h-85zM26 101h86v3h-86zM25 104h86v1h-86zM24 105h87v1h-87zM23 106h89v1h-89zM22 107h91v1h-91zM21 108h95v1h-95zM20 109h97v1h-97zM19 110h99v3h-99zM18 113h101v2h-101zM18 115h102v2h-102zM19 117h101v1h-101zM20 118h101v1h-101zM21 119h100v1h-100zM20 120h101v1h-101zM19 121h103v1h-103zM18 122h105v7h-105zM17 129h107v1h-107zM16 130h109v1h-109zM15 131h113v1h-113zM13 132h117v2h-117zM15 134h114v1h-114zM19 135h107v1h-107zM22 136h100v1h-100zM26 137h90v1h-90zM34 138h75v1h-75zM45 139h50v1h-50z","ratchet":"M43 2h4v1h-4zM78 2h3v1h-3zM42 3h8v1h-8zM66 3h6v1h-6zM77 3h6v1h-6zM41 4h11v1h-11zM62 4h2v1h-2zM65 4h9v1h-9zM76 4h9v1h-9zM41 5h13v1h-13zM63 5h23v1h-23zM41 6h17v1h-17zM62 6h24v1h-24zM40 7h20v1h-20zM61 7h26v1h-26zM40 8h47v2h-47zM40 10h48v1h-48zM39 11h50v1h-50zM39 12h51v1h-51zM39 13h52v1h-52zM40 14h53v1h-53zM40 15h54v1h-54zM40 16h55v2h-55zM41 18h55v2h-55zM42 20h55v2h-55zM109 22h6v1h-6zM42 22h54v2h-54zM107 23h9v1h-9zM41 24h54v1h-54zM41 25h53v1h-53zM106 24h11v2h-11zM41 26h51v1h-51zM41 27h50v1h-50zM105 26h13v2h-13zM40 28h50v1h-50zM39 29h51v1h-51zM38 30h52v1h-52zM37 31h54v1h-54zM104 28h14v4h-14zM36 32h56v1h-56zM37 33h56v1h-56zM105 32h12v2h-12zM37 34h55v1h-55zM105 34h11v1h-11zM38 35h55v1h-55zM105 35h10v1h-10zM38 36h56v1h-56zM105 36h9v1h-9zM39 37h54v1h-54zM105 37h8v1h-8zM40 38h53v1h-53zM104 38h8v1h-8zM39 39h53v1h-53zM103 39h8v1h-8zM40 40h51v1h-51zM100 40h11v1h-11zM42 41h49v1h-49zM99 41h13v1h-13zM43 42h47v1h-47zM44 43h45v1h-45zM45 44h43v1h-43zM98 42h15v3h-15zM46 45h42v1h-42zM45 46h44v1h-44zM44 47h46v1h-46zM42 48h47v1h-47zM98 45h16v4h-16zM39 49h49v1h-49zM97 49h16v1h-16zM96 50h17v1h-17zM38 50h49v2h-49zM95 51h18v1h-18zM38 52h50v1h-50zM93 52h19v1h-19zM37 53h52v1h-52zM92 53h20v1h-20zM36 54h54v1h-54zM91 54h20v1h-20zM35 55h75v1h-75zM34 56h75v1h-75zM33 57h75v1h-75zM33 58h74v1h-74zM33 59h73v1h-73zM34 60h72v1h-72zM34 61h71v1h-71zM33 62h72v1h-72zM32 63h72v1h-72zM31 64h69v1h-69zM30 65h69v1h-69zM27 66h71v1h-71zM26 67h71v1h-71zM25 68h72v1h-72zM23 69h73v1h-73zM22 70h72v1h-72zM22 71h71v1h-71zM21 72h71v1h-71zM21 73h70v1h-70zM20 74h71v1h-71zM19 75h72v2h-72zM19 77h73v1h-73zM18 78h74v1h-74zM18 79h75v1h-75zM18 80h76v1h-76zM18 81h78v1h-78zM18 82h79v1h-79zM18 83h80v2h-80zM18 85h81v4h-81zM19 89h80v2h-80zM20 91h79v1h-79zM21 92h78v2h-78zM22 94h77v2h-77zM23 96h75v1h-75zM23 97h74v1h-74zM24 98h73v1h-73zM25 99h71v1h-71zM27 100h69v1h-69zM29 101h68v1h-68zM30 102h68v1h-68zM32 103h67v1h-67zM35 104h66v1h-66zM38 105h66v1h-66zM39 106h66v1h-66zM40 107h66v1h-66zM39 108h67v1h-67zM38 109h68v1h-68zM37 110h70v1h-70zM37 111h69v1h-69zM36 112h71v2h-71zM35 114h73v1h-73zM34 115h75v1h-75zM32 116h79v1h-79zM31 117h81v1h-81zM30 118h83v1h-83zM29 119h85v1h-85zM28 120h87v1h-87zM28 121h88v1h-88zM27 122h89v1h-89zM27 123h90v2h-90zM26 125h91v4h-91zM26 129h92v1h-92zM25 130h93v3h-93zM24 133h95v1h-95zM25 134h94v1h-94zM26 135h91v1h-91zM28 136h87v1h-87zM32 137h80v1h-80zM37 138h69v1h-69zM45 139h53v1h-53zM63 140h16v1h-16z","riveter":"M44 3h13v1h-13zM95 3h1v1h-1zM40 4h20v1h-20zM91 4h8v1h-8zM37 5h10v1h-10zM54 5h9v1h-9zM89 5h6v1h-6zM97 5h4v1h-4zM35 6h6v1h-6zM58 6h6v1h-6zM88 6h3v1h-3zM98 6h3v1h-3zM33 7h5v1h-5zM59 7h7v1h-7zM86 7h4v1h-4zM99 7h3v1h-3zM31 8h5v1h-5zM60 8h7v1h-7zM85 8h3v1h-3zM100 8h2v1h-2zM29 9h5v1h-5zM60 9h8v1h-8zM84 9h3v1h-3zM28 10h4v1h-4zM46 10h5v1h-5zM59 10h10v1h-10zM83 10h3v1h-3zM26 11h4v1h-4zM45 11h10v1h-10zM58 11h12v1h-12zM83 11h2v1h-2zM25 12h3v1h-3zM44 12h12v1h-12zM57 12h14v1h-14zM82 12h3v1h-3zM23 13h3v1h-3zM42 13h30v1h-30zM81 13h3v1h-3zM22 14h3v1h-3zM41 14h31v1h-31zM81 14h2v1h-2zM21 15h3v1h-3zM39 15h34v1h-34zM80 15h3v1h-3zM101 9h2v7h-2zM20 16h2v1h-2zM38 16h35v1h-35zM19 17h2v1h-2zM36 17h38v1h-38zM79 16h3v2h-3zM18 18h2v1h-2zM33 18h42v1h-42zM78 18h3v1h-3zM101 16h1v3h-1zM17 19h2v1h-2zM32 19h44v1h-44zM77 19h4v1h-4zM16 20h2v1h-2zM32 20h48v1h-48zM15 21h2v1h-2zM31 21h50v1h-50zM14 22h2v1h-2zM30 22h52v1h-52zM83 22h1v1h-1zM13 23h2v1h-2zM30 23h54v1h-54zM12 24h2v1h-2zM29 24h54v1h-54zM12 25h1v1h-1zM29 25h53v1h-53zM11 26h2v1h-2zM28 26h53v1h-53zM10 27h2v1h-2zM28 27h52v1h-52zM10 28h1v1h-1zM27 28h52v1h-52zM9 29h2v1h-2zM9 30h1v1h-1zM26 29h54v2h-54zM25 31h55v1h-55zM96 32h16v1h-16zM114 32h1v1h-1zM94 33h23v1h-23zM24 32h57v3h-57zM90 34h1v1h-1zM93 34h41v1h-41zM89 35h46v1h-46zM25 35h57v2h-57zM87 36h48v1h-48zM26 37h57v1h-57zM86 37h49v1h-49zM26 38h58v1h-58zM85 38h49v1h-49zM27 39h102v1h-102zM28 40h88v1h-88zM29 41h83v1h-83zM29 42h81v1h-81zM29 43h80v1h-80zM29 44h79v1h-79zM30 45h78v2h-78zM29 47h79v1h-79zM28 48h80v1h-80zM27 49h82v1h-82zM26 50h83v1h-83zM25 51h84v1h-84zM26 52h84v1h-84zM27 53h83v1h-83zM28 54h82v1h-82zM29 55h82v1h-82zM28 56h84v1h-84zM28 57h85v1h-85zM28 58h86v1h-86zM28 59h88v1h-88zM33 60h85v1h-85zM34 61h85v1h-85zM35 62h85v1h-85zM36 63h84v1h-84zM37 64h3v1h-3zM41 64h79v1h-79zM42 65h79v1h-79zM43 66h78v1h-78zM44 67h77v1h-77zM45 68h76v1h-76zM44 69h77v3h-77zM44 72h76v1h-76zM45 73h75v1h-75zM30 74h6v1h-6zM46 74h73v1h-73zM29 75h9v1h-9zM47 75h71v1h-71zM25 76h16v1h-16zM48 76h69v1h-69zM23 77h19v1h-19zM49 77h56v1h-56zM106 77h11v1h-11zM21 78h22v1h-22zM49 78h55v1h-55zM107 78h10v1h-10zM21 79h23v1h-23zM49 79h44v1h-44zM108 79h9v1h-9zM20 80h24v1h-24zM49 80h43v1h-43zM19 81h25v1h-25zM50 81h41v1h-41zM18 82h26v1h-26zM51 82h40v1h-40zM17 83h27v1h-27zM50 83h41v1h-41zM108 80h10v4h-10zM16 84h28v1h-28zM49 84h42v1h-42zM16 85h29v1h-29zM48 85h42v1h-42zM109 84h9v2h-9zM15 86h31v1h-31zM47 86h43v1h-43zM14 87h76v1h-76zM15 88h75v1h-75zM109 86h10v3h-10zM14 89h75v2h-75zM110 89h9v2h-9zM13 91h77v1h-77zM111 91h7v1h-7zM13 92h78v1h-78zM111 92h6v1h-6zM13 93h80v1h-80zM14 94h80v2h-80zM16 96h79v1h-79zM17 97h78v1h-78zM18 98h78v1h-78zM18 99h10v1h-10zM29 99h68v1h-68zM18 100h9v1h-9zM30 100h68v1h-68zM18 101h7v1h-7zM31 101h67v1h-67zM19 102h5v1h-5zM32 102h65v1h-65zM33 103h65v1h-65zM36 104h62v1h-62zM37 105h61v1h-61zM38 106h61v1h-61zM39 107h61v1h-61zM39 108h62v1h-62zM38 109h64v1h-64zM37 110h67v1h-67zM36 111h70v1h-70zM35 112h71v1h-71zM34 113h73v2h-73zM33 115h75v1h-75zM32 116h77v1h-77zM27 117h90v1h-90zM25 118h94v1h-94zM24 119h95v1h-95zM24 120h96v1h-96zM23 121h97v1h-97zM22 122h99v1h-99zM21 123h101v1h-101zM21 124h102v6h-102zM20 130h103v1h-103zM19 131h105v1h-105zM18 132h107v1h-107zM17 133h109v2h-109zM19 135h105v1h-105zM23 136h97v1h-97zM29 137h86v1h-86zM38 138h67v1h-67zM60 139h24v1h-24z","ruler":"M61 2h2v1h-2zM61 3h4v1h-4zM113 3h1v1h-1zM53 4h1v1h-1zM60 4h8v1h-8zM112 4h6v1h-6zM53 5h2v1h-2zM59 5h10v1h-10zM53 6h18v1h-18zM112 5h10v2h-10zM52 7h20v1h-20zM52 8h21v1h-21zM111 7h11v2h-11zM51 9h23v1h-23zM50 10h25v1h-25zM111 9h10v2h-10zM48 11h28v1h-28zM46 12h31v1h-31zM110 11h11v2h-11zM45 13h32v1h-32zM110 13h10v1h-10zM45 14h33v1h-33zM44 15h35v1h-35zM109 14h11v2h-11zM43 16h37v1h-37zM109 16h10v1h-10zM43 17h38v1h-38zM42 18h40v1h-40zM108 17h11v2h-11zM42 19h41v2h-41zM108 19h10v2h-10zM42 21h42v1h-42zM107 21h11v2h-11zM43 22h42v2h-42zM107 23h10v1h-10zM42 24h43v1h-43zM41 25h44v1h-44zM106 24h11v2h-11zM40 26h45v1h-45zM106 26h10v1h-10zM105 27h11v2h-11zM40 27h46v3h-46zM105 29h10v1h-10zM41 30h45v2h-45zM42 32h44v1h-44zM104 30h11v3h-11zM43 33h43v1h-43zM104 33h10v1h-10zM44 34h42v2h-42zM103 34h11v2h-11zM44 36h43v1h-43zM103 36h10v1h-10zM43 37h44v1h-44zM42 38h45v1h-45zM102 37h11v2h-11zM41 39h46v1h-46zM102 39h12v1h-12zM38 40h49v1h-49zM101 40h14v2h-14zM38 41h48v2h-48zM100 42h16v1h-16zM39 43h46v1h-46zM99 43h17v1h-17zM39 44h47v1h-47zM97 44h19v1h-19zM40 45h47v1h-47zM40 46h48v1h-48zM41 47h48v1h-48zM40 48h48v1h-48zM96 45h20v4h-20zM40 49h47v1h-47zM40 50h48v1h-48zM97 49h18v2h-18zM39 51h50v1h-50zM96 51h19v1h-19zM38 52h52v1h-52zM95 52h19v1h-19zM35 53h56v1h-56zM94 53h20v1h-20zM34 54h58v1h-58zM93 54h20v1h-20zM34 55h79v1h-79zM34 56h78v1h-78zM35 57h76v2h-76zM34 59h76v1h-76zM34 60h75v1h-75zM34 61h74v1h-74zM35 62h72v1h-72zM36 63h70v1h-70zM36 64h69v1h-69zM37 65h67v1h-67zM38 66h66v1h-66zM41 67h63v1h-63zM43 68h55v1h-55zM100 68h3v1h-3zM44 69h49v1h-49zM95 69h1v1h-1zM45 70h47v1h-47zM46 71h45v2h-45zM46 73h46v1h-46zM47 74h45v1h-45zM48 75h44v1h-44zM49 76h43v1h-43zM49 77h42v2h-42zM48 79h42v1h-42zM47 80h43v1h-43zM47 81h44v1h-44zM46 82h46v1h-46zM45 83h48v1h-48zM44 84h50v1h-50zM45 85h49v1h-49zM46 86h49v2h-49zM46 88h50v1h-50zM45 89h51v1h-51zM45 90h50v1h-50zM44 91h51v1h-51zM43 92h53v1h-53zM42 93h54v2h-54zM43 95h52v1h-52zM43 96h51v1h-51zM42 97h51v3h-51zM41 100h52v1h-52zM41 101h53v1h-53zM41 102h52v1h-52zM41 103h53v1h-53zM42 104h53v1h-53zM41 105h56v1h-56zM41 106h57v1h-57zM40 107h62v1h-62zM39 108h64v2h-64zM38 110h66v1h-66zM37 111h67v1h-67zM37 112h68v3h-68zM36 115h70v1h-70zM35 116h72v1h-72zM30 117h82v1h-82zM29 118h84v1h-84zM29 119h85v1h-85zM28 120h87v1h-87zM27 121h89v1h-89zM25 122h92v1h-92zM25 123h93v6h-93zM24 129h95v5h-95zM23 134h97v1h-97zM23 135h96v1h-96zM24 136h94v1h-94zM27 137h89v1h-89zM32 138h79v1h-79zM38 139h67v1h-67zM49 140h45v1h-45z","saw":"M52 2h19v1h-19zM72 2h2v1h-2zM51 3h25v1h-25zM50 4h28v1h-28zM48 5h31v1h-31zM46 6h34v1h-34zM84 6h5v1h-5zM44 7h37v1h-37zM82 7h9v1h-9zM42 8h50v1h-50zM42 9h51v1h-51zM41 10h53v1h-53zM40 11h54v1h-54zM39 12h56v1h-56zM38 13h57v1h-57zM37 14h58v1h-58zM33 15h62v1h-62zM31 16h64v1h-64zM30 17h65v1h-65zM29 18h66v2h-66zM28 20h67v1h-67zM28 21h66v1h-66zM27 22h67v1h-67zM27 23h66v1h-66zM27 24h65v2h-65zM27 26h64v2h-64zM27 28h65v1h-65zM27 29h66v1h-66zM27 30h67v1h-67zM28 31h69v1h-69zM28 32h70v1h-70zM29 33h69v1h-69zM30 34h68v1h-68zM31 35h68v1h-68zM32 36h68v1h-68zM33 37h68v1h-68zM34 38h67v1h-67zM33 39h68v1h-68zM32 40h68v1h-68zM31 41h69v1h-69zM30 42h71v2h-71zM31 44h69v1h-69zM31 45h68v2h-68zM30 47h68v1h-68zM29 48h68v1h-68zM29 49h67v1h-67zM30 50h66v1h-66zM32 51h60v1h-60zM132 51h6v1h-6zM33 52h58v1h-58zM126 52h13v1h-13zM34 53h56v1h-56zM121 53h18v1h-18zM34 54h55v1h-55zM116 54h23v1h-23zM34 55h54v1h-54zM112 55h27v1h-27zM34 56h55v1h-55zM106 56h33v1h-33zM33 57h57v1h-57zM100 57h39v1h-39zM32 58h59v1h-59zM94 58h46v1h-46zM31 59h109v1h-109zM30 60h110v1h-110zM29 61h111v1h-111zM28 62h112v1h-112zM28 63h105v1h-105zM27 64h100v1h-100zM27 65h94v1h-94zM28 66h88v1h-88zM28 67h82v1h-82zM28 68h79v1h-79zM28 69h78v1h-78zM28 70h77v2h-77zM27 72h77v1h-77zM26 73h78v1h-78zM19 74h84v1h-84zM17 75h86v1h-86zM15 76h88v1h-88zM14 77h88v1h-88zM13 78h89v1h-89zM13 79h88v1h-88zM12 80h88v1h-88zM12 81h87v1h-87zM11 82h84v1h-84zM11 83h82v1h-82zM11 84h81v1h-81zM10 85h81v1h-81zM10 86h82v2h-82zM10 88h83v2h-83zM10 90h84v2h-84zM11 92h83v1h-83zM11 93h84v2h-84zM12 95h83v1h-83zM12 96h84v1h-84zM13 97h83v2h-83zM14 99h81v1h-81zM15 100h80v1h-80zM16 101h80v1h-80zM17 102h78v1h-78zM18 103h77v1h-77zM19 104h75v1h-75zM20 105h75v1h-75zM22 106h74v1h-74zM23 107h75v1h-75zM25 108h74v1h-74zM27 109h74v1h-74zM28 110h73v1h-73zM29 111h73v1h-73zM30 112h72v1h-72zM30 113h73v3h-73zM29 116h75v1h-75zM28 117h77v1h-77zM24 118h85v1h-85zM23 119h88v1h-88zM22 120h90v2h-90zM21 122h92v1h-92zM20 123h94v1h-94zM19 124h95v1h-95zM19 125h96v5h-96zM18 130h97v2h-97zM18 132h98v1h-98zM17 133h100v1h-100zM16 134h102v1h-102zM16 135h101v1h-101zM18 136h98v1h-98zM22 137h89v1h-89zM29 138h75v1h-75zM43 139h46v1h-46z","screwdriver":"M48 2h5v1h-5zM85 2h5v1h-5zM85 3h6v1h-6zM47 3h7v2h-7zM46 5h9v1h-9zM85 4h7v2h-7zM45 6h11v1h-11zM84 6h9v1h-9zM45 7h12v1h-12zM83 7h11v1h-11zM44 8h14v1h-14zM65 8h8v1h-8zM82 8h12v1h-12zM44 9h15v1h-15zM62 9h33v1h-33zM43 10h52v2h-52zM110 13h2v1h-2zM107 14h11v1h-11zM42 12h54v4h-54zM105 15h17v1h-17zM42 16h55v1h-55zM102 16h22v1h-22zM42 17h56v1h-56zM101 17h25v1h-25zM42 18h85v1h-85zM42 19h86v1h-86zM42 20h87v1h-87zM42 21h89v1h-89zM42 22h90v2h-90zM43 24h90v1h-90zM43 25h91v1h-91zM44 26h91v1h-91zM43 27h92v1h-92zM43 28h93v1h-93zM43 29h94v1h-94zM42 30h95v2h-95zM42 32h96v2h-96zM42 34h97v3h-97zM43 37h97v2h-97zM44 39h96v1h-96zM43 40h98v2h-98zM42 42h99v1h-99zM41 43h99v1h-99zM39 44h101v1h-101zM37 45h104v1h-104zM36 46h104v1h-104zM35 47h105v2h-105zM34 49h106v1h-106zM33 50h107v1h-107zM32 51h108v1h-108zM32 52h107v1h-107zM31 53h108v1h-108zM31 54h107v2h-107zM31 56h106v1h-106zM30 57h107v1h-107zM30 58h106v1h-106zM30 59h105v1h-105zM30 60h104v1h-104zM30 61h103v1h-103zM31 62h100v1h-100zM31 63h98v1h-98zM32 64h86v1h-86zM119 64h8v1h-8zM32 65h85v1h-85zM33 66h83v1h-83zM34 67h82v2h-82zM34 69h81v3h-81zM34 72h80v2h-80zM34 74h79v1h-79zM34 75h78v1h-78zM34 76h77v1h-77zM33 77h78v2h-78zM34 79h77v1h-77zM34 80h78v2h-78zM35 82h78v1h-78zM36 83h77v1h-77zM36 84h78v1h-78zM37 85h77v1h-77zM38 86h76v2h-76zM37 88h77v1h-77zM36 89h77v1h-77zM35 90h78v1h-78zM33 91h79v1h-79zM32 92h80v1h-80zM30 93h82v1h-82zM29 94h83v1h-83zM27 95h84v1h-84zM25 96h87v1h-87zM24 97h87v1h-87zM23 98h88v1h-88zM21 99h90v1h-90zM20 100h92v1h-92zM18 101h94v1h-94zM16 102h95v1h-95zM15 103h97v1h-97zM14 104h99v1h-99zM14 105h101v1h-101zM14 106h102v1h-102zM13 107h103v1h-103zM12 108h105v1h-105zM11 109h106v1h-106zM10 110h107v2h-107zM10 112h108v1h-108zM10 113h109v1h-109zM10 114h111v1h-111zM10 115h113v2h-113zM10 117h114v1h-114zM10 118h115v1h-115zM10 119h116v1h-116zM11 120h5v1h-5zM22 120h104v1h-104zM23 121h104v1h-104zM24 122h103v7h-103zM23 129h105v1h-105zM22 130h107v1h-107zM21 131h109v1h-109zM20 132h112v1h-112zM19 133h113v1h-113zM19 134h111v1h-111zM22 135h106v1h-106zM27 136h95v1h-95zM32 137h86v1h-86zM40 138h71v1h-71zM56 139h38v1h-38z","solder":"M71 2h4v1h-4zM67 3h10v1h-10zM46 4h4v1h-4zM65 4h19v1h-19zM86 4h3v1h-3zM45 5h5v1h-5zM64 5h28v1h-28zM44 6h7v1h-7zM63 6h30v1h-30zM43 7h8v1h-8zM62 7h33v1h-33zM42 8h9v1h-9zM61 8h35v1h-35zM60 9h38v1h-38zM58 10h40v1h-40zM114 10h1v1h-1zM58 11h41v1h-41zM113 11h3v1h-3zM41 9h11v4h-11zM57 12h43v1h-43zM112 12h5v1h-5zM41 13h12v1h-12zM56 13h45v1h-45zM111 13h7v1h-7zM40 14h14v1h-14zM55 14h46v1h-46zM110 14h9v1h-9zM17 16h2v1h-2zM40 15h62v2h-62zM110 15h10v2h-10zM17 17h3v1h-3zM40 17h63v1h-63zM18 18h3v1h-3zM41 18h62v1h-62zM109 17h11v2h-11zM18 19h4v1h-4zM40 19h64v1h-64zM108 19h12v1h-12zM19 20h4v1h-4zM40 20h65v1h-65zM107 20h14v1h-14zM19 21h5v1h-5zM32 21h2v1h-2zM41 21h80v1h-80zM31 22h4v1h-4zM36 22h1v1h-1zM42 22h79v1h-79zM20 22h5v2h-5zM31 23h7v1h-7zM41 23h80v1h-80zM20 24h6v1h-6zM31 24h8v1h-8zM40 24h80v1h-80zM21 25h6v1h-6zM30 25h90v1h-90zM22 26h6v1h-6zM29 26h92v1h-92zM23 27h97v2h-97zM24 29h95v1h-95zM25 30h94v2h-94zM26 32h92v1h-92zM26 33h91v1h-91zM27 34h91v1h-91zM121 34h2v1h-2zM124 34h4v1h-4zM28 35h91v1h-91zM120 35h8v1h-8zM28 36h100v1h-100zM29 37h99v1h-99zM29 38h98v1h-98zM29 39h99v1h-99zM30 40h98v1h-98zM30 41h97v2h-97zM31 43h95v1h-95zM30 44h96v1h-96zM30 45h95v1h-95zM31 46h93v1h-93zM32 47h91v2h-91zM32 49h88v1h-88zM31 50h88v1h-88zM31 51h84v1h-84zM30 52h84v1h-84zM30 53h83v1h-83zM30 54h84v1h-84zM29 55h86v1h-86zM30 56h86v1h-86zM30 57h87v1h-87zM30 58h63v1h-63zM95 58h22v1h-22zM30 59h62v1h-62zM97 59h19v1h-19zM31 60h60v1h-60zM98 60h17v1h-17zM99 61h1v1h-1zM101 61h12v1h-12zM31 61h61v2h-61zM102 62h10v1h-10zM106 63h2v1h-2zM31 63h62v3h-62zM106 67h2v1h-2zM31 66h61v3h-61zM102 68h8v1h-8zM32 69h60v1h-60zM99 69h14v1h-14zM33 70h59v1h-59zM98 70h16v1h-16zM34 71h59v1h-59zM96 71h19v1h-19zM34 72h60v1h-60zM95 72h21v1h-21zM36 73h81v1h-81zM39 74h78v1h-78zM41 75h75v1h-75zM43 76h73v1h-73zM44 77h71v1h-71zM45 78h69v1h-69zM44 79h69v1h-69zM44 80h68v1h-68zM43 81h68v2h-68zM42 83h69v1h-69zM41 84h70v1h-70zM40 85h70v1h-70zM39 86h71v1h-71zM38 87h72v2h-72zM37 89h72v2h-72zM38 91h71v1h-71zM37 92h71v3h-71zM36 95h71v1h-71zM36 96h70v1h-70zM35 97h71v1h-71zM36 98h69v1h-69zM36 99h68v1h-68zM37 100h66v1h-66zM37 101h65v1h-65zM36 102h64v1h-64zM36 103h62v1h-62zM36 104h61v1h-61zM35 105h61v1h-61zM35 106h62v1h-62zM36 107h61v1h-61zM37 108h59v1h-59zM37 109h60v1h-60zM36 110h62v1h-62zM35 111h65v1h-65zM34 112h66v1h-66zM33 113h68v1h-68zM33 114h69v1h-69zM32 115h71v1h-71zM31 116h73v1h-73zM27 117h82v1h-82zM25 118h85v1h-85zM25 119h86v1h-86zM24 120h87v1h-87zM23 121h89v1h-89zM22 122h91v1h-91zM22 123h92v7h-92zM21 130h93v2h-93zM21 132h94v1h-94zM21 133h95v2h-95zM23 135h90v1h-90zM25 136h86v1h-86zM30 137h77v1h-77zM37 138h63v1h-63zM51 139h35v1h-35z","spanner":"M49 2h2v1h-2zM49 3h4v1h-4zM63 3h4v1h-4zM80 3h3v1h-3zM49 4h5v1h-5zM61 4h10v1h-10zM80 4h4v1h-4zM49 5h6v1h-6zM61 5h13v1h-13zM79 5h7v1h-7zM49 6h8v1h-8zM60 6h16v1h-16zM78 6h9v1h-9zM50 7h8v1h-8zM59 7h29v1h-29zM50 8h39v1h-39zM50 9h40v1h-40zM51 10h40v1h-40zM38 11h4v1h-4zM50 11h42v1h-42zM35 12h13v1h-13zM49 12h44v1h-44zM36 13h58v1h-58zM37 14h58v1h-58zM38 15h58v1h-58zM39 16h58v1h-58zM39 17h61v1h-61zM40 18h60v3h-60zM41 21h60v1h-60zM32 22h3v1h-3zM40 22h61v1h-61zM33 23h5v1h-5zM39 23h61v1h-61zM33 24h67v1h-67zM34 25h67v1h-67zM34 26h68v1h-68zM34 27h69v1h-69zM34 28h70v3h-70zM34 31h69v2h-69zM34 33h68v1h-68zM33 34h69v1h-69zM33 35h68v1h-68zM34 36h67v1h-67zM35 37h66v1h-66zM34 38h66v1h-66zM30 39h2v1h-2zM33 39h68v1h-68zM30 40h71v1h-71zM30 41h72v1h-72zM31 42h71v1h-71zM33 43h68v1h-68zM34 44h66v1h-66zM35 45h64v1h-64zM24 46h2v1h-2zM35 46h63v1h-63zM24 47h3v1h-3zM35 47h2v1h-2zM38 47h59v1h-59zM24 48h4v1h-4zM35 48h1v1h-1zM39 48h59v1h-59zM24 49h5v1h-5zM40 49h57v1h-57zM24 50h6v1h-6zM33 50h1v1h-1zM41 50h55v1h-55zM24 51h10v1h-10zM40 51h55v1h-55zM25 52h10v1h-10zM39 52h56v1h-56zM25 53h11v1h-11zM38 53h58v1h-58zM26 54h71v1h-71zM27 55h71v1h-71zM28 56h71v1h-71zM30 57h70v1h-70zM35 58h66v1h-66zM36 59h65v1h-65zM37 60h65v1h-65zM37 61h66v1h-66zM36 62h67v1h-67zM35 63h69v2h-69zM34 65h71v4h-71zM34 69h66v1h-66zM102 69h3v1h-3zM110 69h2v1h-2zM35 70h64v1h-64zM103 70h2v1h-2zM35 71h63v1h-63zM104 71h1v1h-1zM110 70h3v2h-3zM36 72h62v1h-62zM109 72h5v1h-5zM37 73h61v1h-61zM108 73h6v1h-6zM39 74h7v1h-7zM48 74h50v1h-50zM107 74h7v1h-7zM49 75h48v1h-48zM105 75h10v1h-10zM50 76h47v1h-47zM105 76h11v1h-11zM49 77h47v1h-47zM104 77h13v1h-13zM48 78h48v1h-48zM101 78h1v1h-1zM103 78h14v1h-14zM45 79h50v1h-50zM100 79h17v1h-17zM43 80h53v1h-53zM99 80h17v1h-17zM42 81h55v1h-55zM98 81h18v1h-18zM40 82h75v1h-75zM39 83h75v1h-75zM38 84h76v1h-76zM37 85h77v1h-77zM36 86h78v1h-78zM35 87h78v2h-78zM34 89h78v1h-78zM34 90h77v2h-77zM34 92h76v1h-76zM34 93h75v1h-75zM35 94h72v1h-72zM34 95h72v1h-72zM33 96h72v1h-72zM33 97h71v1h-71zM33 98h70v1h-70zM34 99h70v1h-70zM34 100h71v1h-71zM34 101h72v1h-72zM33 102h74v1h-74zM32 103h76v1h-76zM30 104h79v1h-79zM29 105h83v1h-83zM28 106h85v1h-85zM27 107h87v1h-87zM27 108h88v2h-88zM26 110h89v1h-89zM26 111h90v1h-90zM25 112h92v1h-92zM24 113h94v1h-94zM23 114h97v1h-97zM21 115h101v1h-101zM21 116h102v2h-102zM20 118h103v1h-103zM19 119h105v1h-105zM18 120h107v11h-107zM17 131h109v1h-109zM16 132h111v1h-111zM17 133h109v1h-109zM20 134h103v1h-103zM24 135h95v1h-95zM29 136h85v1h-85zM38 137h67v1h-67zM57 138h30v1h-30z","stripper":"M56 2h14v1h-14zM82 2h7v1h-7zM55 3h18v1h-18zM80 3h12v1h-12zM52 4h22v1h-22zM78 4h15v1h-15zM50 5h26v1h-26zM77 5h16v1h-16zM49 6h45v1h-45zM47 7h47v1h-47zM46 8h49v1h-49zM44 9h51v1h-51zM29 10h3v1h-3zM43 10h52v1h-52zM25 11h13v1h-13zM42 11h54v1h-54zM24 12h72v1h-72zM23 13h73v2h-73zM106 14h4v1h-4zM115 14h3v1h-3zM22 15h74v1h-74zM106 15h5v1h-5zM114 15h6v1h-6zM105 16h7v1h-7zM113 16h7v1h-7zM22 16h75v2h-75zM105 17h6v1h-6zM114 17h6v1h-6zM105 18h5v1h-5zM115 18h5v1h-5zM104 19h7v1h-7zM21 18h76v3h-76zM104 20h6v1h-6zM114 19h6v2h-6zM104 21h5v1h-5zM115 21h5v1h-5zM103 22h7v2h-7zM114 22h6v2h-6zM21 21h75v4h-75zM115 24h5v1h-5zM103 24h6v2h-6zM114 25h6v1h-6zM21 25h76v2h-76zM102 26h8v2h-8zM113 26h8v2h-8zM22 27h75v2h-75zM102 28h7v1h-7zM114 28h7v1h-7zM101 29h7v1h-7zM115 29h6v1h-6zM22 29h74v2h-74zM101 30h8v1h-8zM114 30h7v1h-7zM22 31h75v1h-75zM100 31h10v1h-10zM23 32h73v1h-73zM99 32h10v1h-10zM113 31h8v2h-8zM100 33h8v1h-8zM114 33h7v1h-7zM23 33h72v2h-72zM100 34h7v1h-7zM115 34h6v1h-6zM22 35h74v1h-74zM99 35h8v1h-8zM114 35h7v1h-7zM22 36h75v1h-75zM98 36h10v1h-10zM113 36h8v1h-8zM23 37h86v1h-86zM112 37h9v1h-9zM24 38h97v1h-97zM25 39h96v1h-96zM26 40h95v1h-95zM26 41h94v1h-94zM25 42h95v1h-95zM24 43h95v1h-95zM25 44h94v1h-94zM26 45h92v1h-92zM27 46h91v2h-91zM26 48h92v1h-92zM25 49h93v1h-93zM25 50h94v2h-94zM26 52h93v1h-93zM27 53h93v1h-93zM28 54h92v1h-92zM29 55h92v1h-92zM29 56h91v1h-91zM30 57h91v1h-91zM32 58h90v1h-90zM33 59h91v1h-91zM34 60h91v1h-91zM33 61h93v1h-93zM32 62h95v1h-95zM29 63h1v1h-1zM31 63h96v1h-96zM26 64h101v1h-101zM25 65h102v1h-102zM22 66h105v1h-105zM21 67h106v1h-106zM20 68h107v1h-107zM19 69h108v2h-108zM18 71h109v1h-109zM18 72h108v1h-108zM17 73h109v1h-109zM17 74h108v2h-108zM16 76h108v1h-108zM15 77h109v1h-109zM15 78h107v1h-107zM15 79h106v1h-106zM15 80h105v1h-105zM14 81h105v1h-105zM14 82h83v1h-83zM98 82h21v1h-21zM14 83h82v1h-82zM107 83h12v1h-12zM108 84h10v1h-10zM14 84h81v2h-81zM14 86h82v1h-82zM14 87h83v1h-83zM109 85h9v3h-9zM14 88h84v1h-84zM15 89h84v1h-84zM109 88h8v3h-8zM15 90h85v2h-85zM110 91h6v1h-6zM15 92h86v1h-86zM112 92h3v1h-3zM16 93h85v1h-85zM16 94h86v2h-86zM17 96h85v2h-85zM18 98h84v1h-84zM18 99h83v1h-83zM19 100h82v1h-82zM20 101h81v1h-81zM21 102h80v1h-80zM22 103h80v1h-80zM23 104h79v1h-79zM24 105h78v1h-78zM26 106h76v1h-76zM27 107h75v1h-75zM29 108h73v1h-73zM31 109h70v1h-70zM32 110h68v1h-68zM33 111h67v1h-67zM32 112h69v1h-69zM32 113h70v1h-70zM31 114h72v1h-72zM31 115h73v1h-73zM31 116h74v2h-74zM30 118h76v1h-76zM29 119h78v1h-78zM27 120h86v1h-86zM25 121h91v1h-91zM24 122h92v1h-92zM23 123h94v2h-94zM22 125h96v1h-96zM21 126h98v1h-98zM21 127h99v6h-99zM20 133h100v2h-100zM19 135h102v1h-102zM19 136h103v1h-103zM20 137h101v1h-101zM23 138h95v1h-95zM27 139h87v1h-87zM33 140h74v1h-74zM46 141h48v1h-48z","tape":"M63 2h5v1h-5zM62 3h7v1h-7zM83 3h4v1h-4zM61 4h8v1h-8zM81 4h7v1h-7zM60 5h9v1h-9zM79 5h10v1h-10zM59 6h9v1h-9zM78 6h11v1h-11zM59 7h8v1h-8zM77 7h12v1h-12zM58 8h8v1h-8zM76 8h4v1h-4zM84 8h4v1h-4zM58 9h9v1h-9zM75 9h4v1h-4zM57 10h11v1h-11zM74 10h4v1h-4zM56 11h21v1h-21zM55 12h22v1h-22zM54 13h22v1h-22zM50 14h2v1h-2zM53 14h24v1h-24zM49 15h29v1h-29zM48 16h31v1h-31zM48 17h36v1h-36zM47 18h39v1h-39zM46 19h41v1h-41zM45 20h43v1h-43zM44 21h44v2h-44zM43 23h45v1h-45zM43 24h44v1h-44zM43 25h43v1h-43zM42 26h43v1h-43zM42 27h42v1h-42zM42 28h41v1h-41zM97 29h10v1h-10zM96 30h14v1h-14zM94 31h17v1h-17zM42 29h40v4h-40zM93 32h19v1h-19zM42 33h41v1h-41zM92 33h20v1h-20zM42 34h42v1h-42zM92 34h21v1h-21zM41 35h43v1h-43zM91 35h22v1h-22zM40 36h45v1h-45zM90 36h24v1h-24zM125 36h7v1h-7zM36 37h49v1h-49zM90 37h25v1h-25zM121 37h12v1h-12zM33 38h52v1h-52zM90 38h26v1h-26zM117 38h16v1h-16zM31 39h54v1h-54zM29 40h56v1h-56zM90 39h43v2h-43zM28 41h56v1h-56zM89 41h44v1h-44zM26 42h58v1h-58zM89 42h34v1h-34zM128 42h5v1h-5zM25 43h58v1h-58zM90 43h29v1h-29zM129 43h4v1h-4zM24 44h58v1h-58zM90 44h27v1h-27zM130 44h1v1h-1zM24 45h57v1h-57zM90 45h26v1h-26zM23 46h57v1h-57zM90 46h25v1h-25zM22 47h58v1h-58zM22 48h59v1h-59zM91 47h24v2h-24zM21 49h61v1h-61zM91 49h23v1h-23zM92 50h21v1h-21zM21 50h63v2h-63zM93 51h19v1h-19zM20 52h65v1h-65zM19 53h67v1h-67zM94 52h17v2h-17zM19 54h71v1h-71zM93 54h16v1h-16zM19 55h72v1h-72zM92 55h16v1h-16zM18 56h88v1h-88zM18 57h87v1h-87zM18 58h86v1h-86zM18 59h85v1h-85zM17 60h85v1h-85zM17 61h83v1h-83zM17 62h82v1h-82zM17 63h81v1h-81zM17 64h80v1h-80zM18 65h79v2h-79zM18 67h78v1h-78zM18 68h64v1h-64zM85 68h10v1h-10zM19 69h62v1h-62zM88 69h4v1h-4zM89 70h2v1h-2zM19 70h61v3h-61zM89 72h2v1h-2zM19 73h62v1h-62zM88 73h4v1h-4zM19 74h63v1h-63zM87 74h9v1h-9zM20 75h78v1h-78zM20 76h79v1h-79zM21 77h79v1h-79zM21 78h80v1h-80zM22 79h79v2h-79zM23 81h78v1h-78zM24 82h77v1h-77zM25 83h76v2h-76zM26 85h75v1h-75zM28 86h73v1h-73zM29 87h71v1h-71zM31 88h69v1h-69zM32 89h67v1h-67zM34 90h65v1h-65zM37 91h61v1h-61zM38 92h60v1h-60zM39 93h59v1h-59zM38 94h60v1h-60zM37 95h60v1h-60zM37 96h59v1h-59zM36 97h61v2h-61zM35 99h63v1h-63zM36 100h63v1h-63zM36 101h65v1h-65zM35 102h67v1h-67zM34 103h73v1h-73zM34 104h74v1h-74zM33 105h75v1h-75zM32 106h77v3h-77zM32 109h78v1h-78zM31 110h79v1h-79zM30 111h81v1h-81zM29 112h83v1h-83zM28 113h85v1h-85zM27 114h87v1h-87zM26 115h89v1h-89zM25 116h91v1h-91zM24 117h93v1h-93zM23 118h95v1h-95zM23 119h96v1h-96zM22 120h97v4h-97zM22 124h98v2h-98zM21 126h99v5h-99zM21 131h100v1h-100zM20 132h101v2h-101zM21 134h99v1h-99zM23 135h97v1h-97zM26 136h90v1h-90zM31 137h80v1h-80zM37 138h67v1h-67zM49 139h45v1h-45z","toolbox":"M47 3h3v1h-3zM46 4h6v1h-6zM93 4h3v1h-3zM46 5h7v1h-7zM92 5h5v1h-5zM45 6h10v1h-10zM91 6h7v1h-7zM45 7h11v1h-11zM89 7h9v1h-9zM45 8h12v1h-12zM88 8h10v1h-10zM44 9h14v1h-14zM70 9h3v1h-3zM87 9h12v1h-12zM44 10h15v1h-15zM66 10h11v1h-11zM86 10h13v1h-13zM44 11h16v1h-16zM63 11h16v1h-16zM83 11h16v1h-16zM44 12h17v1h-17zM62 12h38v1h-38zM43 13h57v3h-57zM44 16h56v3h-56zM45 19h54v2h-54zM46 21h53v1h-53zM47 22h51v1h-51zM46 23h53v1h-53zM45 24h54v1h-54zM44 25h55v1h-55zM42 26h57v1h-57zM41 27h58v1h-58zM40 28h59v1h-59zM39 29h60v1h-60zM39 30h59v2h-59zM38 32h60v1h-60zM37 33h60v1h-60zM35 34h62v1h-62zM34 35h63v1h-63zM33 36h64v2h-64zM32 38h66v1h-66zM31 39h67v1h-67zM31 40h68v1h-68zM30 41h69v2h-69zM29 43h70v1h-70zM29 44h69v1h-69zM30 45h68v1h-68zM30 46h67v1h-67zM29 47h67v1h-67zM28 48h67v1h-67zM27 49h67v1h-67zM27 50h66v1h-66zM26 51h65v1h-65zM26 52h64v1h-64zM26 53h63v1h-63zM25 54h64v2h-64zM25 56h65v1h-65zM24 57h67v1h-67zM24 58h69v1h-69zM24 59h72v1h-72zM24 60h73v1h-73zM25 61h73v1h-73zM25 62h74v1h-74zM25 63h75v2h-75zM25 65h76v1h-76zM24 66h78v1h-78zM24 67h79v1h-79zM24 68h80v1h-80zM24 69h81v1h-81zM24 70h82v1h-82zM24 71h83v1h-83zM25 72h82v1h-82zM25 73h83v1h-83zM25 74h84v1h-84zM26 75h83v1h-83zM27 76h83v1h-83zM27 77h84v3h-84zM28 80h83v3h-83zM29 83h83v2h-83zM30 85h83v1h-83zM22 86h3v1h-3zM31 86h83v1h-83zM22 87h4v1h-4zM32 87h86v1h-86zM22 88h5v1h-5zM33 88h88v1h-88zM22 89h6v1h-6zM34 89h88v1h-88zM22 90h7v1h-7zM33 90h90v1h-90zM22 91h9v1h-9zM32 91h91v1h-91zM22 92h101v1h-101zM23 93h100v2h-100zM24 95h99v2h-99zM25 97h98v1h-98zM26 98h97v1h-97zM27 99h96v1h-96zM28 100h95v1h-95zM29 101h94v1h-94zM30 102h93v1h-93zM32 103h91v1h-91zM34 104h88v1h-88zM36 105h85v1h-85zM37 106h78v1h-78zM38 107h70v1h-70zM38 108h62v1h-62zM38 109h60v1h-60zM37 110h60v1h-60zM36 111h60v1h-60zM35 112h62v1h-62zM35 113h63v1h-63zM34 114h65v1h-65zM33 115h67v1h-67zM32 116h74v1h-74zM29 117h81v1h-81zM27 118h84v1h-84zM27 119h85v1h-85zM26 120h86v1h-86zM26 121h87v1h-87zM25 122h89v1h-89zM24 123h90v6h-90zM24 129h91v1h-91zM23 130h93v1h-93zM22 131h96v1h-96zM21 132h97v1h-97zM22 133h94v1h-94zM26 134h85v1h-85zM30 135h77v1h-77zM37 136h63v1h-63zM49 137h39v1h-39z","torque":"M49 2h8v1h-8zM47 3h12v1h-12zM46 4h14v1h-14zM46 5h16v1h-16zM45 6h18v1h-18zM45 7h19v1h-19zM45 8h20v1h-20zM45 9h21v1h-21zM45 10h22v2h-22zM46 12h22v1h-22zM45 13h23v1h-23zM44 14h25v1h-25zM41 15h28v1h-28zM38 16h31v1h-31zM36 17h34v1h-34zM35 18h36v1h-36zM33 19h39v1h-39zM32 20h40v1h-40zM31 21h42v1h-42zM114 21h4v1h-4zM30 22h44v1h-44zM112 22h7v1h-7zM29 23h45v1h-45zM110 23h9v1h-9zM27 24h47v1h-47zM108 24h12v1h-12zM26 25h49v1h-49zM107 25h13v1h-13zM25 26h51v1h-51zM107 26h14v1h-14zM24 27h53v1h-53zM23 28h55v2h-55zM106 27h14v3h-14zM22 30h18v1h-18zM45 30h34v1h-34zM105 30h15v1h-15zM22 31h17v1h-17zM46 31h33v1h-33zM104 31h16v1h-16zM47 32h33v1h-33zM103 32h10v1h-10zM115 32h5v1h-5zM22 32h16v2h-16zM47 33h34v1h-34zM102 33h10v1h-10zM117 33h1v1h-1zM46 34h36v1h-36zM101 34h10v1h-10zM21 34h16v2h-16zM45 35h38v1h-38zM97 35h13v1h-13zM44 36h40v1h-40zM95 36h14v1h-14zM21 36h15v2h-15zM44 37h39v1h-39zM94 37h14v1h-14zM21 38h14v1h-14zM93 38h14v1h-14zM21 39h13v1h-13zM43 38h40v2h-40zM92 39h14v1h-14zM21 40h12v1h-12zM42 40h42v1h-42zM91 40h14v1h-14zM21 41h11v1h-11zM42 41h43v1h-43zM91 41h15v1h-15zM21 42h9v1h-9zM41 42h45v1h-45zM90 42h16v1h-16zM21 43h8v1h-8zM42 43h45v1h-45zM89 43h17v1h-17zM21 44h6v1h-6zM43 44h62v1h-62zM22 45h2v1h-2zM44 45h61v2h-61zM45 47h60v1h-60zM44 48h61v1h-61zM43 49h62v1h-62zM41 50h65v2h-65zM42 52h65v1h-65zM43 53h63v1h-63zM44 54h62v1h-62zM45 55h61v1h-61zM44 56h61v1h-61zM43 57h61v1h-61zM42 58h62v1h-62zM41 59h62v1h-62zM40 60h63v2h-63zM40 62h62v1h-62zM39 63h63v1h-63zM38 64h63v1h-63zM37 65h64v1h-64zM36 66h64v2h-64zM35 68h64v1h-64zM35 69h62v1h-62zM35 70h60v1h-60zM35 71h58v1h-58zM36 72h56v1h-56zM36 73h55v3h-55zM37 76h55v1h-55zM38 77h55v1h-55zM39 78h54v1h-54zM38 79h54v1h-54zM38 80h55v2h-55zM38 82h54v1h-54zM39 83h53v1h-53zM39 84h54v1h-54zM40 85h54v1h-54zM41 86h54v1h-54zM40 87h56v1h-56zM39 88h58v1h-58zM38 89h60v1h-60zM37 90h62v1h-62zM36 91h63v1h-63zM35 92h64v1h-64zM34 93h65v1h-65zM33 94h67v1h-67zM32 95h68v1h-68zM32 96h67v1h-67zM32 97h66v1h-66zM33 98h65v2h-65zM34 100h64v1h-64zM35 101h64v1h-64zM36 102h63v1h-63zM37 103h61v1h-61zM38 104h60v1h-60zM39 105h60v1h-60zM38 106h62v1h-62zM37 107h64v1h-64zM37 108h68v1h-68zM36 109h70v1h-70zM36 110h71v1h-71zM35 111h72v1h-72zM35 112h73v3h-73zM35 115h74v1h-74zM34 116h76v1h-76zM33 117h78v1h-78zM31 118h81v1h-81zM29 119h85v1h-85zM28 120h87v1h-87zM27 121h88v1h-88zM26 122h90v1h-90zM26 123h91v1h-91zM25 124h93v2h-93zM24 126h94v2h-94zM24 128h95v4h-95zM23 132h96v1h-96zM23 133h97v3h-97zM23 136h96v1h-96zM25 137h93v1h-93zM29 138h85v1h-85zM35 139h73v1h-73zM44 140h54v1h-54z"};

  function seriesTwoArt(type,locked,compact=false){
    const third=Object.hasOwn(TOOL_SERIES_THREE,type);
    const [id,,,toolPath]=(third?TOOL_SERIES_THREE:TOOL_SERIES_TWO)[type];
    const group=Math.floor((id-1)/6), form=(id-1)%6;
    const [primary,secondary,skin,accent]=[
      ['#195f66','#123542','#d5c49a','#eeb66d'],['#a13c36','#582621','#f1bd8b','#ffd392'],
      ['#435799','#2a365d','#dfd4bc','#84d9df'],['#527746','#2d482f','#ddd0a5','#f2bd73'],
      ['#6d4c83','#392a51','#e4c5d9','#ead276']
    ][third?(group+2)%5:group];
    const silhouette='#828282';
    const earPaths=[
      'M28 45 25 16Q26 7 35 16L47 37 M76 39 90 13Q98 8 94 24L90 45',
      'M24 41C5 12 32 11 43 34 M80 34C89 8 115 18 98 44',
      'M32 38Q19 4 30 4Q40 4 48 35 M73 35Q81 2 93 6Q100 11 89 40',
      'M23 47 22 23Q23 10 38 26L52 36 M69 36 83 24Q101 11 100 30L99 46',
      'M28 41C18 28 13 10 23 14L49 34 M72 35 99 15Q108 15 101 29L94 44',
      'M31 45Q16 38 24 21Q30 15 46 31 M77 34Q98 11 103 26Q109 38 92 48'
    ];
    const ink=locked?silhouette:'#172a30', fill=x=>locked?silhouette:x, line=locked?'':` stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"`;
    const toolTransform=third?`translate(${99+(id%2)*2} ${34+(id%4)*3}) rotate(${-13+(id%5)*6}) scale(.96)`:`translate(${87+(form%2)*3} ${39+(form%3)*4}) rotate(${-16+(form%3)*11}) scale(.94)`;
    const ears=third?[
      'M27 47Q14 27 18 8Q37 11 47 39 M77 39Q86 15 105 9Q109 34 96 48',
      'M28 43Q8 43 13 23T42 29 M75 35Q91 13 104 21T97 50',
      'M30 42Q17 12 29 3Q40 7 47 36 M74 35Q77 9 90 3Q105 14 95 44',
      'M23 53Q6 29 28 23L45 40 M76 38Q103 15 108 34L99 55',
      'M29 45 19 25 24 7 45 35 M76 38 96 9 101 22 94 48',
      'M28 48Q9 33 16 28L40 35 M77 36Q90 15 104 25L98 45'
    ][(form+group)%6]:earPaths[form];
    return `<svg viewBox="0 0 144 144" class="${locked?'tool-silhouette':'tool-character'+(compact?' compact':'')}" aria-hidden="true" focusable="false">
      ${locked?'':`<circle cx="72" cy="68" r="62" fill="${primary}" opacity=".11"/><circle cx="72" cy="68" r="56" fill="none" stroke="${primary}" opacity=".25"/><path d="M113 17v14m-7-7h14M19 67v10m-5-5h10" stroke="${primary}" opacity=".5" stroke-width="2"/>`}
      <ellipse cx="70" cy="130" rx="48" ry="9" fill="${fill(secondary)}"/>
      ${third?`<path d="${[
        'M34 107q-19 9-24-11-4-19 7-24 1 14 12 15l11 3z',
        'M28 111Q9 109 8 91q2-15 12-13-5 18 13 13z',
        'M29 113Q6 113 11 92l7-3q-1 12 14 10z',
        'M32 109Q7 112 12 95q3-10 13-5-1 11 11 10z',
        'M28 110Q9 107 9 94q-1-10 7-14 1 17 17 17z',
        'M33 108q-16 3-22-6l-3-14 8 5 18-2z'
      ][(form+group*2)%6]}" fill="${fill(secondary)}"${line}/>`:''}
      <path d="${ears}" fill="${fill(primary)}"${line}/>
      <path d="M37 78Q21 91 27 111L23 122Q22 130 33 131h17q9-1 10-12h10q0 12 10 12h17q8-1 6-10l-7-12Q104 89 84 79Z" fill="${fill(primary)}"${line}/>
      <path d="M25 60Q16 38 42 30h32q27 0 31 23 5 26-28 36H51Q25 87 25 60Z" fill="${fill(primary)}"${line}/>
      <path d="M28 76q-10 8-8 22t19 12l9-10-9-18z" fill="${fill(secondary)}"${line}/>
      <path d="${toolPath}" transform="${toolTransform}" fill="${fill('#c6d1d9')}" fill-rule="evenodd"${line}/>
      <path d="M83 89q9-10 19-5 9 6 1 16-10 10-21 4z" fill="${fill(secondary)}"${line}/>
      ${third&&!locked?`<path d="M35 93l12-9 21 15 19-15 9 9-9 17H46z" fill="${secondary}" opacity=".84"/><path d="${[
        'M43 95l8 17m28 0 9-17','M43 99h45m-44 5h42','M54 90v20m21-20v20',
        'M41 97q24 14 48 0','M53 95l12 9 13-9','M46 106l40-13'
      ][form]}" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>`:''}
      ${locked?'':`<path d="M44 91q18 7 36 0l2 17H42z" fill="${third?secondary:accent}" opacity="${third?.4:1}"/><path d="M41 56q9-7 22 0 12-8 23 0 9 12-2 20-11 7-23 5-14 1-22-8t2-17z" fill="${skin}"/><ellipse cx="50" cy="58" rx="4" ry="6" fill="${ink}"/><ellipse cx="77" cy="58" rx="4" ry="6" fill="${ink}"/><circle cx="51" cy="56" r="1.5" fill="#fff"/><circle cx="78" cy="56" r="1.5" fill="#fff"/><path d="M56 72q8 8 16 0" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><path d="M31 45q31-10 65 0l-6-9q-29-10-51 1z" fill="${accent}"/><path d="M55 40h17" stroke="${secondary}" stroke-width="3" stroke-linecap="round"/><rect x="52" y="125" width="36" height="11" rx="3" fill="${accent}"/><text x="70" y="133.5" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="7.3" fill="${ink}">CTFE ${String(id+(third?90:60)).padStart(2,'0')}</text>`}
    </svg>`;
  }

  function toolSilhouette(type) {
    if (Object.hasOwn(TOOL_SERIES_TWO,type)||Object.hasOwn(TOOL_SERIES_THREE,type)) return seriesTwoArt(type,true);
    const path = TOOL_SILHOUETTES[type];
    return path ? `<svg class="tool-silhouette" viewBox="0 0 144 144" aria-hidden="true" focusable="false"><path fill="#828282" d="${path}"/></svg>` : "";
  }

  function toolIcon(type, compact = false) {
    if(TOOL_STUDIO[type]?.art) return studioPortrait(type,TOOL_STUDIO[type],false,compact);
    if (Object.hasOwn(TOOL_SERIES_TWO,type)||Object.hasOwn(TOOL_SERIES_THREE,type)) return seriesTwoArt(type,false,compact);
    if(!TOOL_CHARACTER_TYPES.has(type)) return `<span class="tool-art-pending" aria-label="新角色準備中">?</span>`;
    return `<img class="tool-character ${compact?'compact':''}" src="assets/tool-characters/${type}.webp?v=1.0.108" alt="" aria-hidden="true" decoding="async">`;
  }

  function gachaHomeGoal(c) {
    if(c.unlocked.length===c.total)return '已集滿';
    if(c.available)return `可抽 ${c.available} 次`;
    if(c.banked)return '扭蛋幣已保留';
    return `再集 ${coinDisplay(GACHA_COST-c.balance%GACHA_COST)} 枚可抽 1 次`;
  }
  function refreshGachaHome(c) {
    if(viewState.route.name==='home'){
      const quick=$('[data-gacha-quick]');
      if(quick)quick.textContent=`${c.unlocked.length} / ${c.total} 件 · 扭蛋幣 ${coinDisplay(c.balance)} 枚`;
      const score=$('.toolbox-score-row span');
      if(score)score.textContent=`已收集 ${c.unlocked.length} / ${c.total}`;
      $$('.toolbox-next,[data-gacha-next]').forEach(el=>el.textContent=gachaHomeGoal(c));
    }
    const info=$('[data-gacha-milestones]');
    if(info)info.innerHTML=milestoneCardRows(c);
    const modes=$('[data-first-study-modes]');
    if(modes)modes.innerHTML=firstModeRows();
    const careerBalance=$('[data-career-coin-balance]');
    if(careerBalance)careerBalance.textContent=`扭蛋幣 ${coinDisplay(c.balance)} 枚`;
    const credit=$('[data-gacha-credit]');
    if(credit)credit.textContent=`扭蛋幣 ${coinDisplay(c.balance)} 枚`;
    const balance=$('[data-gacha-balance]');
    if(balance)balance.textContent=gachaHomeGoal(c);
    const draw=$('#toolboxModal [data-action="gacha-draw"]');
    if(draw){
      draw.disabled=!c.available;
      draw.textContent=c.unlocked.length===c.total?'已集滿全部工具':c.available?`用 ${coinDisplay(GACHA_COST)} 枚扭蛋幣抽 1 次`:c.banked?'抽獎機會已保留':'扭蛋幣不足';
    }
  }
  function milestoneCardRows(c) {
    const m=state.gachaMilestones, earned=new Set(state.toolCollection.earned);
    const set=(kind,target,count)=> {
      const list=TOOL_MILESTONES.filter(t=>t.achievement===kind);
      const t=target?list[0]:(list.find(t=>!earned.has(t.id))||list.at(-1));
      const done=earned.has(t.id);
      const current=Math.min(t.target,count), label = done ? '✓ 已達成' :
        kind==='visitStreak'? `連續 ${current} / ${t.target} 天，再 ${t.target-current} 天` :
        kind==='studySessions'?`${current} / ${t.target} 次，再 ${t.target-current} 次`:'';
      return `<li class="${done?'is-done':''}"><strong>${t.condition}</strong><span>${label ? label+' · ' : ''}${coinDisplay(gachaCoinsFor(t))} 枚</span>${['studySessions','visitStreak'].includes(kind)?progressBar(done?100:current/t.target*100):''}</li>`;
    };
    const didToday=m.studyDate===taipeiDay();
    return [
      `<li class="${didToday?'is-done':''}"><strong>今天第一次完成練習</strong><span>${didToday?'✓ 已領取 · ':''}100 枚</span></li>`,
      set('studySessions',false,m.study),
      set('firstKana',true,c.achievements.firstKana),
      set('firstRadio',true,c.achievements.firstRadio),
      set('firstUpdate',true,c.achievements.firstUpdate),
      set('visitStreak',false,visitGap(taipeiDay(),m.visitDate)>1?0:m.streak)
    ].join('');
  }
  function firstModeRows(){
    return Object.entries(GACHA_STUDY_LABELS).map(([id,label])=>`<li>${state.gachaMilestones.firstModes.includes(id)?'✓ 已領取｜':''}首次完成${label}練習 · 100 枚</li>`).join('');
  }
  function milestoneGoals(c) {
    const earned=new Set(state.toolCollection.earned);
    const all=TOOL_MILESTONES.map(t=>`<li>${earned.has(t.id)?'✓ 已達成｜':''}${t.condition} · ${coinDisplay(gachaCoinsFor(t))} 枚</li>`).join('');
    return `<section class="gacha-milestones" aria-labelledby="gachaMilestoneTitle">
      <h3 id="gachaMilestoneTitle">扭蛋幣怎麼拿？</h3>
      <p>看到黃色「點此更新」時，手動完成新版更新可得 100 枚；每個版本限領一次，自動更新不計。</p>
      <p>職業日語：每學完 5 個新短句或單字可得 200 枚，完成一段新對話可得 200 枚。每頁小練習首次答對至少 2 道未計獎的題目可得 300 枚；每門職業課程、每個程度首次通過 10 題測驗可再得 300 枚。</p>
      <ul class="milestone-grid" data-gacha-milestones>${milestoneCardRows(c)}</ul>
      <details><summary>找找隱藏扭蛋幣</summary><p data-secret-found>已找到 ${state.hiddenCoins.length} / ${HIDDEN_COINS.size} 處</p><p>有些畫面藏著小小的扭蛋幣圖案。每處可領 100 枚，只能領一次。</p></details>
      <details><summary>各類練習的首次獎勵</summary><ul class="milestone-list" data-first-study-modes>${firstModeRows()}</ul></details>
      <details><summary>怎麼計算？</summary><p>完成一組情境會話、單字、文法、短句、職業日語、讀音或助詞測驗，或寫完一行假名，都算練習 1 次，不必考及格。初次假名練習完成あ行或ア行的任一個字即可。</p>
      <p>播放日語廣播 10 秒即達成。開啟 CTFE 每天只計一次（台灣時間）；中斷後從第 1 天重算，已取得的扭蛋幣不會被扣除。里程碑和各項教材獎勵不重複發放。</p></details>
      <details><summary>查看所有扭蛋里程碑</summary><ul class="milestone-list">${all}</ul></details>
    </section>`;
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
          <div class="progress-hero-row"><div><h1>學習進度</h1></div><div class="big-progress-ring" style="--p:${s.coursePercent}"><strong>${s.coursePercent}%</strong><span>主要課程</span></div></div>
        </section>
        <section class="progress-summary-grid">
          <div class="progress-summary-card"><span>★</span><strong>${s.stars}</strong><small>星星總數</small></div>
          <div class="progress-summary-card"><span>文</span><strong>★ ${s.sentenceStars}</strong><small>文章・情境課程</small></div>
          <div class="progress-summary-card"><span>字</span><strong>★ ${s.vocabStars}</strong><small>3種單字集</small></div>
          <div class="progress-summary-card"><span>↻</span><strong>${reviewCount()}</strong><small>待複習</small></div>
        </section>

        <section class="progress-section">
          <div class="section-heading compact"><div><h2>單字集</h2></div></div>
          <div class="progress-module-grid">${bookSpecs.map(book=>{const units=vocabUnits.filter(u=>u.bookId===book.book_id); const passedUnits=units.filter(u=>getVocabStat(u.unitId).passed).length; const starCount=units.reduce((n,u)=>n+getVocabStat(u.unitId).stars,0); const unitPercent=Math.round((passedUnits/Math.max(1,units.length))*100); return `<article class="progress-module-card"><div class="module-head"><div><strong>${escapeHTML(book.title_zh_tw)}</strong><small>${escapeHTML(book.subtitle_zh_tw||'')}</small></div><span class="status-pill ${passedUnits===units.length&&units.length?'passed':'studying'}">${passedUnits}/${units.length} 單元</span></div><div class="module-number">${unitPercent}% <small>★ ${starCount}</small></div>${progressBar(unitPercent)}<button class="button secondary small" type="button" data-action="open-vocab-library" data-book="${book.book_id}">打開單字集</button></article>`}).join('')}</div>
        </section>

        <section class="progress-section">
          <div class="section-heading compact"><div><h2>情境課程</h2><p>每組 5 題，答對 4 題合格。4 組都合格即完成本課。</p></div></div>
          <div class="progress-lesson-list">${s.stats.map(({lesson,stat})=>{const st=lessonStatus(stat); const learned=(stat.studied||[]).filter(id=>itemMap.has(id)).length; return `<button type="button" class="progress-lesson-row" data-action="open-lesson" data-lesson="${lesson.id}"><span class="progress-status-icon ${st.cls}">${st.icon}</span><div class="progress-row-main"><strong>${escapeHTML(lesson.titleZh)}</strong><small>${learned}/${lesson.items.length} 已學・最高 ${stat.best}%・${st.label}</small>${progressBar(stat.passed?100:Math.round(learned/lesson.items.length*100))}</div>${renderStars(stat.stars)}<b>›</b></button>`}).join('')}</div>
        </section>

        <section class="progress-section">
          <div class="section-heading compact"><div><h2>其他學習</h2></div></div>
          <div class="progress-module-grid">
            <article class="progress-module-card"><div class="module-head"><strong>一句日語</strong><span class="status-pill ${s.quickPercent===100?'passed':'studying'}">${s.quickDone}/${s.quickTotal}</span></div><div class="module-number">${s.quickPercent}%</div>${progressBar(s.quickPercent)}<button class="button secondary small" type="button" data-action="open-quick-japanese">打開一句日語</button></article>
            <article class="progress-module-card"><div class="module-head"><div><strong>平假名・片假名</strong><small>平 ${s.kanaScriptRowsDone.hiragana || 0}/10・片 ${s.kanaScriptRowsDone.katakana || 0}/10</small></div><span class="status-pill ${s.kanaPercent===100?'passed':'studying'}">${s.kanaRowsDone}/${s.kanaRowsTotal} 行</span></div><div class="module-number">${s.kanaPercent}%</div>${progressBar(s.kanaPercent)}<p>完成連續練習才算一行完成；已練習 ${s.kanaDone}/${s.kanaTotal} 字。</p><button class="button secondary small" type="button" data-route="writing">繼續練習</button></article>
            <article class="progress-module-card"><div class="module-head"><strong>假名下一步</strong><span class="status-pill ${s.kanaNextDone===s.kanaNextTotal?'passed':'studying'}">${s.kanaNextDone}/${s.kanaNextTotal} 組</span></div><div class="module-number">${Math.round(s.kanaNextDone/Math.max(1,s.kanaNextTotal)*100)}%</div>${progressBar(s.kanaNextDone/Math.max(1,s.kanaNextTotal)*100)}<p>濁音・半濁音・拗音・促音・長音，共69個學習項目。</p><button class="button secondary small" type="button" data-route="writing">繼續練習</button></article>
            <article class="progress-module-card"><div class="module-head"><strong>文法小提醒</strong><span class="status-pill ${s.grammarPercent===100?'passed':'studying'}">${s.grammarPassed}/${s.grammarTotal}</span></div><div class="module-number">${s.grammarPercent}%</div>${progressBar(s.grammarPercent)}<button class="button secondary small" type="button" data-action="open-grammar-guide">查看文法</button></article>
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
    const hasLessonHistory = lessonStats.some(({stat}) => stat.studied.length || stat.lastIndex > 0 || stat.sessionBest.some(score => score > 0));
    const beginnerLesson = (!profile || profile.level === 'basic') ? lessonMap.get('LF1') : null;
    const homeCareer=profile && CAREERS[profile.job];
    const homeLevel=profile?.level||'basic';
    const generalHome=profile?.job==='general';
    const tailoredHome=!!homeCareer && (generalHome||homeLevel!=='basic');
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
        <section class="hero japanese-editorial-hero"><img class="navi-hero-photo" src="assets/japan-fuji.jpg?v=1.0.108" alt="河口湖與富士山的秋景" fetchpriority="high"><div class="navi-hero-shade" aria-hidden="true"></div>
          <div class="japanese-hero-copy"><span class="navi-hero-label">台灣人的日語學習</span>

            <h1>生活與工作日語</h1>
            <p class="hero-copy">從點餐、購物到工作現場，練習常用的日語。</p>
          </div>
        </section>
        <section class="ctfe-home-start" aria-label="開始學習">
          <div class="ctfe-home-photo-note"><a class="navi-photo-credit" href="https://commons.wikimedia.org/wiki/File:Lake_Kawaguchiko_and_Mount_Fuji_at_sunset_during_the_Momijigari_period.jpg" target="_blank" rel="noopener noreferrer">Photo: Moyan Brenn · CC BY 2.0</a></div>
          <div class="ctfe-home-start-inner">
            <div class="hero-actions hero-learning-actions">
              ${generalHome ? `<button class="button primary hero-kana-start" type="button" data-action="career-from-home" data-tab="general-path">從一般會話開始</button>` : beginnerLesson ? `<button class="button primary hero-kana-start" type="button" data-action="continue-study" data-lesson="${beginnerLesson.id}" data-index="${Math.min(getLessonStat(beginnerLesson.id).lastIndex || 0, beginnerLesson.items.length - 1)}"><span>初學者推薦</span> 從日語短句開始</button>` : ''}
              <div class="hero-learning-choices" aria-label="選擇學習方式">
                <button class="button secondary" type="button" data-action="open-vocab-library">從單字開始</button>
                <button class="button secondary" type="button" data-action="jump-to-lessons">${tailoredHome?'通用會話教材':'從情境會話開始'}</button>
                <button class="button secondary" type="button" data-route="writing">練習假名</button>
              </div>
              ${hasLessonHistory ? `<button class="button secondary hero-resume" type="button" data-action="continue-study" data-lesson="${activeLesson.id}" data-index="${continueIndex}">${tailoredHome?'繼續上次的通用課程':'繼續上次的課程'}</button>` : ''}
            </div>
            <div class="japanese-hero-status" aria-label="目前學習狀態"><b class="editorial-kana" aria-hidden="true">あ</b><span>學習進度</span><strong>${homeProgress.coursePercent}%</strong><small>${passed} / ${DATA.lessons.length} 課合格</small></div>
          </div>
        </section>

        ${homeCheer()}
        ${careerProfileHTML()}
        <section class="navi-quick-strip" aria-label="我的學習">
          <button type="button" data-route="progress"><span class="navi-quick-icon" aria-hidden="true">★</span><span><strong>學習進度</strong><small>${homeProgress.coursePercent}% · ${stars} 顆星</small></span><b aria-hidden="true">›</b></button>
          <button type="button" data-action="open-toolbox" aria-haspopup="dialog" aria-controls="toolboxModal"><span class="navi-quick-icon" aria-hidden="true">${toolIcon('toolbox',true)}</span><span><strong>我的日本工具箱</strong><small data-gacha-quick>${toolbox.unlocked.length} / ${toolbox.total} 件 · 扭蛋幣 ${coinDisplay(toolbox.balance)} 枚</small><small data-gacha-next>${gachaHomeGoal(toolbox)}</small></span><b aria-hidden="true">›</b></button>
        </section>

        <section class="particle-home-entry" aria-label="日語助詞專區"><button type="button" class="special-card" data-route="particles"><div class="special-card-icon">助</div><div><strong>日語助詞專區</strong><span>に・と・の・で｜15 個助詞・比較・填空練習</span></div><b>›</b></button></section>

        <section class="learning-concept-grid" aria-label="日語學習內容">
          <button type="button" class="learning-concept-card" data-action="jump-to-lessons">
            <span>01</span><strong>${tailoredHome?'通用會話教材':'情境會話'}</strong><small>${DATA.lessons.length} 課・${lessonItemTotal.toLocaleString()} 項</small><b>生活、旅行、購物、工作 →</b>
          </button>
          <button type="button" class="learning-concept-card" data-action="open-vocab-library">
            <span>02</span><strong>常用單字</strong><small>${vocabUnits.length} 單元・${vocabItemTotal.toLocaleString()} 字</small><b>漢字、生活與工作用語 →</b>
          </button>
          <button type="button" class="learning-concept-card" data-action="open-quick-japanese">
            <span>03</span><strong>一句日語</strong><small>${DATA.quickPhraseCards.length} 情境・${quickPhraseTotal} 句</small><b>問路、點餐、工作應對 →</b>
          </button>
          <button type="button" class="learning-concept-card" data-action="career-from-home" data-tab="phrases">
            <span>04</span><strong>${profile?CAREERS[profile.job].title: "職業日語"}</strong><small>${profile?`${CAREER_FLOOR_LABEL(homeLevel)}・${careerCountText(homeCareer,homeLevel)}`:'依職業與程度學習・測驗'}</small><b>${profile?CAREERS[profile.job].desc:"選擇職業"} →</b>
          </button>
        </section>

        ${tailoredHome?`<section class="learning-method" aria-labelledby="learningMethodTitle">
          <div class="learning-method-head"><div><span>依您設定的日語程度</span><h2 id="learningMethodTitle">${escapeHTML(homeCareer.title)}｜${CAREER_FLOOR_LABEL(homeLevel)}</h2></div></div>
          ${careerTrainingSummary(homeCareer,homeLevel,'home')}
        </section>`:`<section class="learning-method" aria-labelledby="learningMethodTitle">
          <div class="learning-method-head"><div><span>${hasLessonHistory?'上次的課程':'情境會話選讀'}</span><h2 id="learningMethodTitle">${escapeHTML(activeLesson.titleZh)}</h2></div><b>每組 5 個學習項目</b></div>
          <button class="button primary learning-method-start" type="button" data-action="continue-study" data-lesson="${activeLesson.id}" data-index="${continueIndex}">開始這一課 →</button>
        </section>`}

        <section class="kana-first-card" aria-labelledby="kanaFirstTitle">
          <div class="kana-first-mark" aria-hidden="true">あ</div>
          <div class="kana-first-copy">
            <span class="kana-first-step">假名入門</span>
            <h2 id="kanaFirstTitle">練習平假名・片假名</h2>
            <p>練讀音與筆順。</p>
            <div class="kana-first-meta"><span>基本假名 <strong>${kana.rowsDone}/${kana.rowsTotal} 行</strong></span><span>進階讀音 <strong>${homeProgress.kanaNextDone}/${homeProgress.kanaNextTotal} 組</strong></span><span>已練習 <strong>${kana.charDone}/${kana.charTotal} 字</strong></span></div>
          </div>
          <button class="button primary kana-first-action" type="button" data-route="writing">${kana.rowsDone || kana.charDone ? '繼續練習' : '開始練習'} →</button>
        </section>

        ${window.RadioUI?.homeCardMarkup?.() || `<section class="radio-home-card" data-radio-home aria-labelledby="radioHomeTitle"><div class="radio-home-heading"><div class="radio-home-symbol" aria-hidden="true"><span>ON</span><b>♫</b></div><div class="radio-home-title"><span>JAPANESE RADIO · 日語廣播</span><h2 id="radioHomeTitle">線上廣播 <small>Radio</small></h2><p>日本流行音樂、爵士樂與日語新聞。</p></div><button type="button" class="radio-home-play" data-radio-action="toggle"><span aria-hidden="true">▶</span><b>播放電台</b></button></div></section>`}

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
            <div class="special-card-icon">辞</div><div><strong>日語辭典・搜尋</strong><span>${DICTIONARY.length.toLocaleString()} 個詞條</span></div><b>›</b>
          </button>
          <button type="button" class="special-card" data-action="open-word-goal">
            <div class="special-card-icon">◎</div><div><strong>學會多少，就能開始說日語？</strong><span>單字量參考</span></div><b>›</b>
          </button>
          <button type="button" class="special-card" data-action="open-quick-japanese">
            <div class="special-card-icon">短</div><div><strong>一句日語集</strong><span>${DATA.quickPhraseCards.length} 個情境・${DATA.quickPhraseCards.reduce((n,c)=>n+c.items.length,0)} 句</span></div><b>›</b>
          </button>
          <button type="button" class="special-card" data-action="open-grammar-guide">
            <div class="special-card-icon">文</div><div><strong>文法指南</strong><span>${DATA.grammarRules.length} 個重點</span></div><b>›</b>
          </button>
        </section>

        ${tailoredHome?'':`<div id="lessonList" class="section-heading">
          <div><h2>情境會話</h2></div>
        </div>
        ${studyList('home-lessons',DATA.lessons,lesson=>renderLessonCard(lesson,getLessonStat(lesson.id),{showCompletion:true}),'lesson-grid')}`}

        <div class="info-strip">
          <div class="info-strip-icon">🔊</div>
          <div><h3>聽發音，跟著說</h3><p>先聽原速，聽不清楚再選慢速。</p></div>
        </div>

        <section class="toolbox-home-card" aria-labelledby="toolboxHomeTitle">
          <div class="toolbox-home-copy">
            
            <h2 id="toolboxHomeTitle">我的日本工具箱</h2>
            
            <div class="toolbox-score-row"><strong>工具點數 ${toolbox.score} / 100</strong><span>已收集 ${toolbox.unlocked.length} / ${toolbox.total}</span></div>
            ${progressBar(toolbox.score)}
            <small class="toolbox-next">${gachaHomeGoal(toolbox)}</small>
          </div>
          <button class="button primary toolbox-open-button" type="button" data-action="open-toolbox" aria-haspopup="dialog" aria-controls="toolboxModal">${availableFestivalGifts().length?'拆節日禮物 →':'查看工具箱 →'}</button>
        </section>
        <section class="ctfe-latest-tool" aria-labelledby="ctfeLatestToolTitle">${latestToolCardHTML()}</section>
      </div>`;
    window.CTFEHomePhotos?.mount(main.querySelector('.japanese-editorial-hero'));
  }

  function openGeneralLessonLibrary(trigger){
    generalLessonsReturnFocus=trigger;
    modalRoot.innerHTML=`<div class="modal-backdrop" data-action="close-modal">
      <section id="generalLessonLibrary" class="modal wide-modal" role="dialog" aria-modal="true" aria-labelledby="generalLessonTitle" data-modal-panel>
        <header class="modal-header"><h2 id="generalLessonTitle" tabindex="-1">通用會話教材</h2><button class="modal-close" type="button" data-action="close-modal" aria-label="關閉通用會話教材">×</button></header>
        <div class="modal-body"><p>生活與工作情境，不受職業日語程度篩選限制。</p>
          ${studyList('lessons-modal',DATA.lessons,l=>renderLessonCard(l,getLessonStat(l.id),{showCompletion:true}),'lesson-grid')}</div>
      </section></div>`;
    document.body.style.overflow='hidden';
    $('#app')?.setAttribute('inert','');
    $('#generalLessonTitle',modalRoot)?.focus();
  }

  function renderLessonCard(lesson, stat, { showCompletion = false } = {}) {
    const learned = stat.studied.filter(id => itemMap.has(id)).length;
    const percent = Math.round(learned / lesson.items.length * 100);
    const passedGroups = stat.sessionBest.slice(0,4).filter(score => score >= DATA.passPercent).length;
    const complete = showCompletion && passedGroups === 4;
    return `
      <button type="button" class="lesson-card" data-action="open-lesson" data-lesson="${lesson.id}">
        <div class="lesson-card-top">
          <div class="lesson-icon">${lesson.icon}</div>
          <div class="lesson-title"><h3>${escapeHTML(lesson.titleZh)}</h3></div>
          ${complete ? `<span class="lesson-card-tags"><span class="lesson-completion"><span aria-hidden="true">✓</span> 已完成</span><span class="lesson-badge">${escapeHTML(lesson.level)}</span></span>` : `<span class="lesson-badge">${escapeHTML(lesson.level)}</span>`}
        </div>
        <p class="lesson-description">${escapeHTML(lesson.description)}</p>
        <div class="progress-track" aria-label="${percent}%"><div class="progress-bar" style="width:${percent}%"></div></div>
        <div class="lesson-meta"><span>${learned} / ${lesson.items.length} 已學｜已通過 ${passedGroups} / 4 組測驗</span>${renderStars(stat.stars)}</div>
      </button>`;
  }

  const FESTIVAL_DAY_MS=86400000;
  function taipeiDay(epoch=Date.now()) {
    return new Date(epoch+8*60*60*1000).toISOString().slice(0,10);
  }
  function festivalWindow(event, epoch) {
    const today=Date.parse(taipeiDay(epoch)+'T00:00:00Z');
    let lunar;
    for(let delta=-3;delta<=3;delta++){
      const candidate=today+delta*FESTIVAL_DAY_MS;
      const day=new Date(candidate).toISOString().slice(0,10);
      let match=false;
      if(event.date==='may-sunday'){
        match=day.slice(5,7)==='05' && +day.slice(8)>=8 && +day.slice(8)<=14 && new Date(candidate).getUTCDay()===0;
      }else if(typeof event.date==='string'){
        match=day.slice(5)===event.date;
      }else if(day.startsWith('2027-')&&event.verified){
        match=day.slice(5)===event.verified;
      }else{
        try {
          lunar ||= new Intl.DateTimeFormat('en-US-u-ca-chinese-nu-latn',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric'});
          if(lunar.resolvedOptions().calendar!=='chinese')continue;
          const parts=lunar.formatToParts(candidate+12*60*60*1000);
          match=parts.find(p=>p.type==='month')?.value===String(event.date[0]) && parts.find(p=>p.type==='day')?.value===String(event.date[1]);
        } catch { continue; }
      }
      if(match){
        const until=new Date(candidate+3*FESTIVAL_DAY_MS).toISOString().slice(0,10);
        return {until,label:Number(until.slice(5,7))+' 月 '+Number(until.slice(8))+' 日'};
      }
    }
    return null;
  }
  function normalizeFestivalGifts(ids){
    return [...new Set((Array.isArray(ids)?ids:[]).filter(id=>FESTIVAL_GIFTS.some(gift=>gift.id===id)))];
  }
  function availableFestivalGifts(){
    const epoch=Date.now();
    return FESTIVALS.flatMap(event=>{
      const gifts=FESTIVAL_GIFTS.filter(gift=>gift.event===event.id&&!state.festivalGifts.includes(gift.id));
      if(!gifts.length)return [];
      const period=festivalWindow(event,epoch);
      return period?[{event,gifts,period}]:[];
    });
  }
  function festivalGiftCard(gift, isNew=false) {
    const event=FESTIVALS.find(e=>e.id===gift.event);
    return `<article class="ctfe-festival-card ctfe-festival-${event.id}${isNew?' is-new':''}" style="--gift-dark:${gift.ink};--gift-light:${gift.ink};--gift-glow:${gift.glow}" ${isNew?'data-festival-result tabindex="-1"':''} aria-labelledby="festivalPrize-${gift.id}">
      <div class="ctfe-festival-art ctfe-festival-studio" aria-hidden="true"><span class="ctfe-festival-portrait"><img class="ctfe-festival-figure" src="assets/festival-studio/${gift.id}.webp?v=1.0.108" alt="" width="512" height="512" decoding="async" loading="${isNew?'eager':'lazy'}"><span class="ctfe-maker-plaque">${escapeHTML(FESTIVAL_MAKERS[gift.id])}</span></span></div>
      <div class="ctfe-festival-copy"><small>${isNew?'收到了！ · ':''}${event.title}限定</small><h3 id="festivalPrize-${gift.id}">${gift.name}</h3><p lang="ja">${gift.jp}</p><p class="ctfe-festival-maker">參考品牌：${escapeHTML(FESTIVAL_MAKERS[gift.id])}</p><p>${gift.line}</p><dl><div><dt>特技</dt><dd>${gift.skill}</dd></div><div><dt>興趣</dt><dd>${gift.hobby}</dd></div></dl></div>
    </article>`;
  }
  function festivalShelfHTML(revealedGifts=[]){
    const available=availableFestivalGifts();
    const claimed=state.festivalGifts.map(id=>FESTIVAL_GIFTS.find(gift=>gift.id===id)).filter(Boolean).reverse();
    if(!available.length&&!claimed.length)return '';
    const cards=claimed.map(gift=>festivalGiftCard(gift,revealedGifts.includes(gift.id))).join('');
    const offers=available.map(({event,gifts,period})=>`<article class="ctfe-festival-offer ctfe-festival-${event.id}" style="--gift-dark:${gifts[0].ink};--gift-light:${gifts[0].ink};--gift-glow:${gifts[0].glow}"><span class="ctfe-festival-box" aria-hidden="true"><i></i></span><div><h3>${event.title}禮物到了！</h3><p>台灣時間 ${period.label} 23:59 前可領取${gifts.length>1?`，裡面有 ${gifts.length} 個角色`:''}。</p></div><button type="button" class="button primary" data-action="festival-claim" data-gift="${event.id}" aria-label="拆開${event.title}禮物">拆開禮物</button></article>`).join('');
    return `<section class="ctfe-festival-shelf" aria-labelledby="ctfeFestivalTitle"><h2 id="ctfeFestivalTitle">節日禮物</h2>${offers}${claimed.length?`<details class="ctfe-festival-album" ${revealedGifts.length?'open':''}><summary>已收藏的節日禮物（${claimed.length}）</summary><div class="ctfe-festival-gallery">${cards}</div></details>`:''}</section>`;
  }
  function claimFestivalGift(id){
    const offer=availableFestivalGifts().find(({event})=>event.id===id);
    if(!offer){
      openToolboxModal();
      toast('這份禮物已領取，或領取時間已結束。');
      return;
    }
    const previous=state.festivalGifts;
    const revealedGifts=offer.gifts.map(gift=>gift.id);
    state.festivalGifts=[...previous,...revealedGifts];
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
    catch{state.festivalGifts=previous;toast('無法保存禮物，請確認瀏覽器儲存設定。');return;}
    const homeGiftButton=main?.querySelector('.toolbox-open-button');
    if(homeGiftButton)homeGiftButton.textContent=availableFestivalGifts().length?'拆節日禮物 →':'查看工具箱 →';
    openToolboxModal(null,{revealedGifts});
  }

  const workshopStatus=()=>WORKSHOP.status(state.gachaMilestones.study,state.workshop);

  function hiddenCoinHTML(id){
    if(!HIDDEN_COINS.has(id)||state.hiddenCoins.includes(id))return '';
    return `<button class="ctfe-secret-coin" type="button" data-action="claim-hidden-coin" data-coin="${id}" aria-label="拾取隱藏扭蛋幣" title="拾取隱藏扭蛋幣"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 7v10m-4-7h8m-8 4h8" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg></button>`;
  }
  function claimHiddenCoin(id,control) {
    if(!HIDDEN_COINS.has(id)||state.hiddenCoins.includes(id))return;
    const previous=state.hiddenCoins, before=gachaCoinBalance(state.toolCollection);
    state.hiddenCoins=[...previous,id];
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
    catch{state.hiddenCoins=previous;toast('無法保存扭蛋幣，請確認瀏覽器儲存設定。');return;}
    const c=toolCollectionSummary();
    const reward=Math.max(0,c.balance-before);
    const result=document.createElement('span');
    result.className='ctfe-secret-found';result.textContent='✓ 已拾取';result.tabIndex=-1;
    control.replaceWith(result);result.focus({preventScroll:true});
    const total=$('[data-secret-found]');
    if(total)total.textContent=`已找到 ${state.hiddenCoins.length} / ${HIDDEN_COINS.size} 處`;
    refreshGachaHome(c);
    if(reward)showCoinReward(reward,c.balance,'找到隱藏扭蛋幣');
    else toast('找到隱藏扭蛋幣！');
  }

  function specialToolCard(t) {
    const x=WORKSHOP_PROFILES[t.id]||{};
    const art=x.art?studioPortrait(t.id,x,true):WORKSHOP.art(t);
    const maker=x.product?`<small class="tool-reference-maker">參考品牌：<a href="${escapeHTML(x.product)}" target="_blank" rel="noopener noreferrer">${escapeHTML(x.brand)}</a></small>`:'';
    const home=x.company?`<a href="${escapeHTML(x.company)}" target="_blank" rel="noopener noreferrer">${escapeHTML(x.city)}</a> <small>（${escapeHTML(x.cityTitle||'角色設定，參考品牌總部')}）</small>`:escapeHTML(x.city||'CTFE 工具工坊（虛構）');
    return `<article class="workshop-card">
      <div class="workshop-art">${art}</div>
      <div><h4>${escapeHTML(t.character)}</h4><strong>${escapeHTML(t.nameZh)}</strong><p lang="ja">${escapeHTML(t.nameJa)}</p><p>${escapeHTML(t.note)}</p>${maker}
      ${x.skill?`<details class="workshop-bio"><summary>角色介紹</summary><dl class="ctfe-latest-tool-personality"><div><dt>出身地</dt><dd>${home}</dd></div><div><dt>特技</dt><dd>${escapeHTML(x.skill)}</dd></div><div><dt>興趣</dt><dd>${escapeHTML(x.hobby)}</dd></div></dl></details>`:''}</div>
    </article>`;
  }
  function workshopShelfHTML(open=false,fresh=null) {
    const w=workshopStatus(), unlocked=new Set(w.unlocked);
    const waiting=w.available>0?`可領取 ${w.available} 個角色`:
      w.next===null?'已集滿 50 個角色':`再完成 ${w.next-w.completed} 次練習可領取`;
    return `<details class="workshop-shelf"${open?' open':''}>
      <summary><span><strong>現場工具・特別收藏</strong><small>搬運、吊掛、定位、點檢與修理</small></span><b>${w.unlocked.length} / ${w.total}</b></summary>
      <div class="workshop-body">
      ${fresh?`<div class="workshop-reveal" tabindex="-1"><h3>新角色加入！</h3><span class="workshop-reveal-glint" aria-hidden="true"></span>${specialToolCard(fresh)}</div>`:''}
      <p>完成練習即可領取，不消耗扭蛋幣，也不會抽到重複的角色。</p>
      <p class="workshop-goal"><strong>${waiting}</strong>${w.next!==null?`<span>累計練習 ${w.completed} / ${w.next} 次</span>`:''}</p>
      ${w.available?`<button class="button primary" type="button" data-action="claim-workshop">領取 1 個特別角色</button>`:''}
      <div class="workshop-groups">${WORKSHOP.groups.map(({zh,ja},group)=>{
        const pool=WORKSHOP.rows.filter(t=>t.group===group), count=pool.filter(t=>unlocked.has(t.id)).length;
        return `<section><h3>${zh} <small lang="ja">${ja}</small> <span>${count} / ${pool.length}</span></h3>
          <ul class="workshop-grid">${pool.map(t=>unlocked.has(t.id)?`<li>${specialToolCard(t)}</li>`:
            `<li class="workshop-locked" aria-label="尚未收集">${WORKSHOP.art(t,true)}</li>`).join('')}</ul></section>`;
      }).join('')}</div>
      </div>
    </details>`;
  }
  function claimWorkshop() {
    if(!$('#toolboxModal',modalRoot))return;
    const w=workshopStatus();
    if(!w.available)return;
    const pool=WORKSHOP.rows.filter(t=>!w.unlocked.includes(t.id));
    if(!pool.length)return;
    const t=pool[Math.floor(Math.random()*pool.length)];
    const previous=state.workshop;
    state.workshop=[...w.unlocked,t.id];
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
    catch{state.workshop=previous;toast('無法保存收藏，請確認瀏覽器儲存設定。');return;}
    const shelf=$('.workshop-shelf',modalRoot);
    shelf.outerHTML=workshopShelfHTML(true,t);
    requestAnimationFrame(()=>{
      const reveal=$('.workshop-reveal',modalRoot);
      reveal?.scrollIntoView({block:'nearest',behavior:'instant'});
      reveal?.focus({preventScroll:true});
    });
  }
  function openToolboxModal(revealed=null,{freshDraw=false,revealedGifts=[]}={}) {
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
    const latestTitleId='ctfeToolboxLatestToolTitle';
    const latestCard=latestToolCardHTML({titleId:latestTitleId, hideEmpty:true});
    if(!$('#toolboxModal', modalRoot)) toolboxReturnFocus = document.activeElement;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal">
        <section id="toolboxModal" class="modal wide-modal toolbox-modal" role="dialog" aria-modal="true" aria-labelledby="toolboxModalTitle" aria-describedby="toolboxModalDescription" data-modal-panel>
          <header class="modal-header"><h2 id="toolboxModalTitle" tabindex="-1">我的日本工具箱</h2><button class="modal-close" type="button" data-action="close-modal" aria-label="關閉工具箱">×</button></header>
          <div class="modal-body">
            ${festivalShelfHTML(revealedGifts)}
            ${latestCard ? `<section class="ctfe-latest-tool" aria-labelledby="${latestTitleId}">${latestCard}</section>` : ''}
            ${gachaHTML(collection,revealed,freshDraw)}
            ${milestoneGoals(collection)}
            ${workshopShelfHTML()}
            <section class="toolbox-modal-summary">
              <div><strong>工具點數 ${collection.score} / 100</strong><span>已收集 ${collection.unlocked.length} / ${collection.total} 件</span></div>
              ${progressBar(collection.score)}
              
              <details class="gacha-rules"><summary>抽獎規則</summary><ul><li>沒用完的扭蛋幣會保留。</li><li>各種學習活動都能累積扭蛋幣，不必切換職業。</li></ul><p>職業點數：練習假名與音變化、答對 15 個單字和 15 句會話、完成 8 張短句卡、答對 20 題助詞。</p></details>
              <details class="gacha-rules tool-points-details"><summary>點數明細</summary><div class="tool-score-breakdown">${parts.map(([key,label]) => { const part=collection.breakdown[key]; return `<div><span>${label}</span><strong>${Math.round(part.points)} / ${part.max} 點</strong><div class="tool-mini-track"><i style="width:${part.percent}%"></i></div></div>`; }).join('')}</div></details>
              <div class="toolbox-next-callout">${collection.available?'可以抽扭蛋了！':collection.banked?'抽獎機會已保留。':collection.next?`工具點數達 ${collection.next.threshold} 點可再得 ${coinDisplay(GACHA_COST)} 枚扭蛋幣。`:collection.pendingAchievement?'達成課程目標可獲得扭蛋幣。':'已取得所有抽獎機會。'}</div>
              <details class="gacha-goals"><summary>查看課程目標</summary><ul>${TOOL_COLLECTION.filter(t=>t.achievement&&!TOOL_MILESTONES.includes(t)).map(t=>`<li>${escapeHTML(t.condition)}：${Math.min(t.target,collection.achievements[t.achievement])} / ${t.target} ${t.unit}</li>`).join('')}</ul></details>
            </section>

            <div class="tool-section-list">${TOOL_SECTIONS.map((section,sectionIndex) => {
              const sectionTools = TOOL_COLLECTION.filter(tool => tool.section === section.id);
              const sectionCount = sectionTools.filter(tool => unlockedIds.has(tool.id)).length;
              return `<section class="tool-drawer-section" aria-labelledby="toolSection${sectionIndex}">
                <header class="tool-drawer-heading"><div><span class="tool-drawer-number">工具層 ${sectionIndex + 1}</span><h3 id="toolSection${sectionIndex}">${escapeHTML(section.labelZh)} <small lang="ja">${escapeHTML(section.labelJa)}</small></h3></div><strong>已收集 ${sectionCount} / ${sectionTools.length}</strong></header>
                <ul class="tool-collection-grid">${sectionTools.map(tool => {
                  const index = TOOL_COLLECTION.indexOf(tool);
                  const unlocked = unlockedIds.has(tool.id);
                  if (!unlocked) return `<li class="tool-collection-item locked" aria-label="尚未抽中">${toolSilhouette(tool.type)}</li>`;

                  return `<li class="tool-collection-item ${unlocked ? 'unlocked' : 'locked'}" style="--tool-tone:${index}">
                    <div class="tool-icon">${unlocked&&isToolArtReady(tool)?`<button type="button" class="tool-character-open" data-action="show-tool-character" data-tool="${tool.id}" aria-label="放大${escapeHTML(tool.nameZh)}角色">${toolIcon(tool.type)}</button>`:toolIcon(tool.type)}<span class="tool-lock" aria-hidden="true">${unlocked ? '✓' : !isToolArtReady(tool)?'COMING':'LOCK'}</span></div>
                    <div class="tool-card-copy"><span class="tool-brand">${escapeHTML(TOOL_STUDIO[tool.type]?.nick||tool.brand)}</span>${studioMakerLine(tool)}<h3>${escapeHTML(tool.nameZh)}</h3><div class="tool-japanese" lang="ja">${escapeHTML(tool.nameJa)}</div><p>${escapeHTML(tool.note)}</p></div>
                    <div class="tool-card-footer"><span class="tool-unlock-status">${unlocked ? (isToolArtReady(tool)?'已收集':'已收集・角色準備中') : !isToolArtReady(tool)?'新角色準備中':'尚未抽中'}</span></div>
                  </li>`;
                }).join('')}</ul>
              </section>`;
            }).join('')}</div>
            <details class="toolbox-collection-note"><summary>關於角色插圖</summary><p>角色僅供 App 內收藏，並非實體贈品。參考品牌只表示該品牌有這類工具，不代表角色是品牌官方造型。插圖不是工具品牌的官方作品；「CTFE 原創」不代表任何工具品牌。</p>${hiddenCoinHTML('toolbox')}</details>
          </div>
        </section>
      </div>`;
    document.body.style.overflow = 'hidden';
    $('#app')?.setAttribute('inert', '');
    requestAnimationFrame(() => {
      if(freshDraw){
        $('.gacha-stage-v86',modalRoot)?.scrollIntoView({block:'start',behavior:'instant'});
        $('[data-action="gacha-reveal"]',modalRoot)?.focus({preventScroll:true});
      }else if(revealed){
        const prize=$('.gacha-prize',modalRoot);
        prize?.scrollIntoView({block:'start',behavior:'instant'});
        prize?.focus({preventScroll:true});
      }else $(revealedGifts.length?'[data-festival-result]':'#toolboxModalTitle',modalRoot)?.focus();
    });
  }

  function renderWordbook() {
    main.innerHTML = `
      <div class="page">
        <section class="feature-hero japanese-library-hero compact-feature-hero">
          <div class="subpage-hero-copy"><h1>單字帳</h1></div>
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
    search.addEventListener('input', () => { viewState.wordSearch = search.value; listPositions.delete('wordbook'); updateWordbookList(); });
    filter.addEventListener('change', () => { viewState.wordLesson = filter.value; listPositions.delete('wordbook'); updateWordbookList(); });
    favorite.addEventListener('click', () => {
      viewState.wordFavorites = !viewState.wordFavorites; listPositions.delete('wordbook');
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
    list.innerHTML = studyList('wordbook',items,item => {
      const lesson = lessonMap.get(item.lessonId);
      return `
        <article class="word-row">
          <button type="button" class="word-main" data-action="open-item" data-id="${item.id}" style="border:0;background:transparent;text-align:left;padding:0">
            <div class="word-jp">${renderRuby(item.jp, item.reading)}</div>
            ${state.settings.showReading ? `<div class="word-reading">${escapeHTML(item.reading)}${state.settings.showRomajiHelp ? ` · ${escapeHTML(item.romaji)}` : ''}</div>` : ''}
          </button>
          <div class="word-meta">
            ${state.settings.showChinese ? `<div class="word-zh">${escapeHTML(item.zh)}</div>` : ''}
            <div class="word-tags"><span class="tag">${escapeHTML(lesson.titleZh)}</span><span class="tag">${escapeHTML(item.pos)}</span></div>
          </div>
          <div class="word-actions">

            <button type="button" class="round-button favorite ${isFavorite(item.id) ? 'active' : ''}" data-action="favorite-item" data-id="${item.id}" aria-label="收藏">♥</button>
          </div>
        </article>`;
    },'word-list',true);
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
          <div class="subpage-hero-copy"><h1>日語辭典・單字搜尋</h1><p>可用日語、假名、羅馬字或中文搜尋。</p><div class="dictionary-stat-line"><strong>${DICTIONARY.length.toLocaleString()} 件</strong><span>離線也能搜尋</span></div></div>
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
      listPositions.delete('dictionary');updateDictionaryResults();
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
    const list = scored;

    if (!list.length) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⌕</div><h2>找不到符合項目</h2><p>試試日語、假名或中文。</p></div>`;
      return;
    }

    container.innerHTML = studyList('dictionary',list,({entry}) => {
      const example = (entry.examples || [])[0];
      const badges = (entry.categories || []).map(c => `<span class="tag">${escapeHTML(dictionaryCategoryLabel(c))}</span>`).join('');
      const sources = (entry.source_titles || []).slice(0,4).map(escapeHTML).join(' ／ ');
      return `
        <article class="dictionary-card">
          <div class="dictionary-card-head">
            <div class="dictionary-term">
              <div class="dictionary-jp">${learnerText(entry)}</div>
              <div class="dictionary-reading">${escapeHTML(entry.kana || '')}${state.settings.showRomajiHelp&&entry.romaji ? ` · ${escapeHTML(entry.romaji)}` : ''}</div>
              ${renderZhuyinCue(entry,true)}
            </div>

          </div>
          <div class="dictionary-zh">${escapeHTML(entry.zh_tw || '')}</div>
          ${entry.warning ? `<div class="dictionary-warning">⚠ ${escapeHTML(entry.warning_label_zh_tw || '意思要注意')}</div>` : ''}
          ${entry.note_zh_tw ? `<div class="dictionary-note"><strong>使用提醒</strong><p>${escapeHTML(entry.note_zh_tw)}</p></div>` : ''}
          <div class="word-tags">${badges}</div>
          ${example ? `<div class="dictionary-example"><strong>${escapeHTML(example.ja || '')}</strong><span>${escapeHTML(example.zh_tw || '')}</span><button class="round-button mini" type="button" data-action="speak-static" data-text="${escapeHTML(example.ja || '')}">🔊</button></div>` : ''}
          ${sources ? `<div class="dictionary-source">出現：${sources}</div>` : ''}
        </article>`;
    },'dictionary-results',true);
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
    const shortSentenceFirst = lesson.id === 'LF1';

    const termPanel = `<div class="term-panel">
            <div class="term-index">${escapeHTML(item.pos)} · ${escapeHTML(item.level)} ${roleBadge(item)}</div>
            <div class="term-jp">${renderRuby(item.jp, item.reading)}</div>
            ${state.settings.showReading ? `<div class="term-reading">${escapeHTML(item.reading)}</div>` : ''}
            ${renderZhuyinCue(item)}
            ${state.settings.showChinese ? `<div class="term-zh">${escapeHTML(item.zh)}</div>` : ''}
            ${state.settings.showRomajiHelp ? `<div class="term-romaji">${escapeHTML(item.romaji)}</div>` : ''}
            ${item.casual ? `<div class="term-casual">日常口語：<strong>${escapeHTML(item.casual)}</strong></div>` : ''}

          </div>`;
    const sentencePanel = `<section class="detail-card">
              <div class="detail-label">實用短句</div>
              ${renderShortSentences(item)}
              ${sentenceList(item).some(s=>japaneseTextKey(s.jp)===japaneseTextKey(item.jp))?'':renderApplicationBreakdown(item.jp)}
            </section>`;

    main.innerHTML = `
      <div class="page study-page">
        <div class="study-head">
          <button class="back-button" type="button" data-route="home" aria-label="回首頁">←</button>
          <div class="study-title"><h1>${escapeHTML(lesson.titleZh)}</h1><p>${escapeHTML(lesson.description)}</p></div>
          <div class="study-progress"><strong>${positionInSession + 1}</strong> / 5 <small>第 ${sessionIndex + 1} 組／共 4 組</small></div>
        </div>
        <div class="study-progress-wrap progress-track"><div class="progress-bar" style="width:${(index + 1) / 20 * 100}%"></div></div>
        <section class="study-method-strip" aria-label="本組學習順序">
          <span class="active"><b>1</b>${shortSentenceFirst ? '短句與單字' : '單字與短句'}</span><span><b>2</b>換詞練習</span><span><b>3</b>簡短對話</span><span><b>4</b>5題小測驗</span>
        </section>
        <div class="display-pills" aria-label="顯示設定">
          ${displayPill('showReading','假名',state.settings.showReading)}
          ${displayPill('showZhuyin','注音近似',showZhuyin())}
          ${displayPill('showChinese','繁體中文',state.settings.showChinese)}
          ${displayPill('showRomajiHelp','羅馬字',state.settings.showRomajiHelp)}
        </div>

        <article class="study-card">
          ${shortSentenceFirst ? `<div class="study-details study-first-sentences">${sentencePanel}</div>` : ''}
          ${termPanel}
          <div class="study-details">
            ${shortSentenceFirst ? '' : sentencePanel}
            ${renderDialoguePractice(item)}
            ${renderForms(item)}
            ${item.note ? `<section class="detail-card note-card"><div class="detail-label">使用提醒</div>${escapeHTML(item.note)}</section>` : ''}
          </div>
        </article>

        <div class="study-actions">
          <button class="button secondary study-action-prev" type="button" data-action="study-prev" data-lesson="${lesson.id}" data-index="${index}" ${index === 0 ? 'disabled' : ''}>← 上一個</button>
          <button class="button study-action-favorite ${isFavorite(item.id) ? 'warm' : 'secondary'}" type="button" data-action="favorite-study" data-id="${item.id}">${isFavorite(item.id) ? '♥ 已收藏' : '♡ 收藏'}</button>
          <button class="button study-action-learned ${studied ? 'success' : 'soft'}" type="button" data-action="toggle-studied" data-lesson="${lesson.id}" data-id="${item.id}">${studied ? '✓ 已學會' : '標記學會'}</button>
          <button class="button primary study-action-next" type="button" data-action="study-next" data-lesson="${lesson.id}" data-index="${index}">${isSessionEnd ? '進行5題確認' : shortSentenceFirst ? '下一個短句 →' : '下一個單字 →'}</button>
        </div>

        ${isSessionEnd ? `<section class="study-footer-cta"><h3>第 ${sessionIndex + 1} 組的 5 個項目已學完</h3><p>接著用5題確認；答對4題，這一組就算合格。</p><button class="button success block" type="button" data-action="start-quiz" data-lesson="${lesson.id}" data-session="${sessionIndex}">開始5題確認</button></section>` : ''}
      </div>`;
  }

  function displayPill(key, label, active) {
    return `<button type="button" class="display-pill ${active ? 'active' : ''}" data-action="toggle-display" data-key="${key}" aria-pressed="${active}">${active ? '✓ ' : ''}${label}</button>`;
  }

  function sentenceList(item) {
    const list = Array.isArray(item.shortSentences) && item.shortSentences.length ? item.shortSentences : (item.example ? [item.example] : []);
    return list;
  }

  function renderShortSentences(item) {
    return sentenceList(item).map((s, idx) => `
      <div class="short-sentence-block">
        <div class="example-jp">${learnerText(s)}</div>
        
        ${renderZhuyinCue(s)}
        ${state.settings.showChinese ? `<div class="example-zh">${escapeHTML(s.zh)}</div>` : ''}
        ${state.settings.showRomajiHelp ? `<div class="example-romaji">${escapeHTML(s.romaji)}</div>` : ''}
        ${renderGrammarPointTrigger(s.jp)}
        ${renderApplicationBreakdown(s.jp)}
        ${renderApplicationExamples(grammarMatchForText(s.jp)?.rule.id,true)}
        <div class="short-sentence-audio"><button class="audio-button secondary small" type="button" aria-label="播放這句日語" data-action="speak-short" data-id="${item.id}" data-index="${idx}">🔊</button></div>
      </div>`).join('');
  }

  function renderDialoguePractice(item) {
    const d=item?.dialogue;if(!d?.hearJp||!d?.replyJp)return '';
    const line=k=>{
      const jp=d[k+'Jp'],reading=d[k+'Reading']||readingByJapaneseText.get(japaneseTextKey(jp))||'',romaji=d[k+'Romaji']||(jp==='そうですね。朝から暑いですね。'?'sō desu ne asa kara atsui desu ne':'');
      const e={jp,reading,romaji,level:item.level};
      return `<strong lang="ja">${learnerText(e)}</strong>${state.settings.showChinese?`<p>${escapeHTML(d[k+'Zh']||'')}</p>`:''}${renderZhuyinCue(e)}${state.settings.showRomajiHelp&&romaji?`<small class="example-romaji" lang="ja-Latn">${escapeHTML(romaji)}</small>`:''}${applicationAudio(jp,k==='hear'?'聽對方':'聽回答')}${renderDialogueVocabulary(jp)}`;
    };
    return `<section class="detail-card dialogue-practice-card"><div class="detail-label">聽到後回答</div><div class="dialogue-hear"><span>① 先聽對方說</span>${line('hear')}</div><details class="dialogue-reply"><summary>② 可以這樣回</summary>${line('reply')}</details></section>`;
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
    return `<div class="application-tokens">${tokens.map(t=>{
      const kana=state.settings.showReading && t.sound && t.sound!==t.jp ? t.sound : '';
      const zhuyin=showZhuyin() ? tokenZhuyin(t) : '';
      const romaji=state.settings.showRomajiHelp ? t.romaji : '';
      const label=`<span class="token-headword" lang="ja">${escapeHTML(t.jp)}</span>${state.settings.showChinese&&t.zh ? `<span class="token-meaning">${escapeHTML(t.zh)}</span>` : ''}`;
      const rows=[['假名',kana,'ja'],['注音近似',zhuyin,'zh-Hant'],['羅馬字',romaji,'ja-Latn']].filter(([,value])=>value);
      return rows.length ? `<details class="application-token"><summary>${label}</summary><dl class="token-readings">${rows.map(([kind,value,lang])=>`<div><dt>${kind}</dt><dd lang="${lang}" class="${kind==='注音近似'?'ctfe-zh-sounds':''}">${kind==='注音近似'?cueSymbols(value):escapeHTML(value)}</dd></div>`).join('')}</dl></details>` : `<div class="application-token token-no-details"><div>${label}</div></div>`;
    }).join('')}</div>`;
  }

  function renderApplicationBreakdown(text) {
    const tokens = APPLICATION.breakdown[japaneseTextKey(text)] || window.JP_BREAKDOWN_V43?.[japaneseTextKey(text)];
    if (!tokens) return '';
    return `<details class="application-details application-breakdown"><summary>單字解析 <span>${tokens.length} 項</span></summary>${applicationTokens(tokens)}</details>`;
  }
  function renderApplicationExamples(grammarId, compact=false) {
    const examples=APPLICATION.examples[grammarId];
    const basic=APPLICATION.basic?.[grammarId] || [];
    if (!examples?.length && !basic.length) return '';
    const renderItems = items => items.map(item=>{
      const phonetic=checkedSpokenForm(item.jp);
      const e=phonetic?{...item,reading:phonetic.replaceAll('、','')}:item;
      return `<article class="application-example"><strong>${learnerText(e)}</strong>${renderZhuyinCue(e)}${state.settings.showRomajiHelp?`<small class="example-romaji">${escapeHTML(e.romaji)}</small>`:''}${state.settings.showChinese?`<div class="example-zh">${escapeHTML(e.zh)}</div>`:''}${applicationAudio(e.jp)}${renderApplicationBreakdown(e.jp)}</article>`;}).join('');
    return `<details class="application-details application-examples" ${compact?'':'open'}><summary>句型練習｜基本 ${basic.length} 句・延伸 ${examples?.length || 0} 句</summary><section class="application-level application-basic"><h4>① 基本短句 <small>先學會開口</small></h4>${renderItems(basic)}</section><details class="application-details application-advanced"><summary>② 延伸應用｜${examples?.length || 0} 個情境</summary>${renderItems(examples || [])}</details>${miniBlock('grammar-use:'+grammarId,[...basic,...(examples||[])],'做 3 題句型小練習')}</details>`;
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
          <p class="guide-lead">選擇想練的情境。</p>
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
          <div class="quick-card-completion"><div><strong>${quickStat.passed?'✓ 已通過這張卡':'學完20句後進行小測驗'}</strong><small>20 題答對 16 題即可完成。最高 ${quickStat.best}% ${quickStat.stars ? `・${'★'.repeat(quickStat.stars)}` : ''}</small></div><button type="button" class="button ${quickStat.passed?'soft':'primary'} small" data-action="start-quick-quiz" data-card="${escapeHTML(card.id)}">${quickStat.passed?'再測一次':'開始20題小測驗'}</button></div>
          ${studyList('phrase:'+cardId,card.items,(x,i)=>`
          <article class="quick-phrase-detail">
            <div class="quick-num">${i+1}</div>
            <div class="quick-main"><div class="quick-role">${hearFirst ? '你可能會聽到' : '你會說'}</div><strong>${learnerText(x)}</strong>${state.settings.showReading||state.settings.showRomajiHelp?`<div class="quick-reading">${state.settings.showReading?escapeHTML(x.reading):''}${state.settings.showReading&&state.settings.showRomajiHelp?' · ':''}${state.settings.showRomajiHelp?escapeHTML(x.romaji):''}</div>`:''}${renderZhuyinCue(x)}${state.settings.showChinese?`<div class="quick-zh">${escapeHTML(x.zh)}</div>`:''}${renderGrammarPointTrigger(x.jp)}
            <div class="quick-reply"><span>${hearFirst ? '你可以回答' : '對方可能回答'}</span><b>${learnerText({jp:x.replyJp,reading:x.replyReading,romaji:x.replyRomaji},true)}</b>${state.settings.showChinese?`<small>${escapeHTML(x.replyZh)}</small>`:''}${applicationAudio(x.replyJp)}</div></div>
            <button type="button" class="round-button" data-action="speak-static" data-text="${escapeHTML(x.jp)}" aria-label="播放日語">🔊</button>
          </article>`,'quick-phrase-detail-list',true)}</div>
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
    recordStudySession('phrase');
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
    recordStudySession('grammar');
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
        <header class="modal-header"><h2>文法指南｜${rules.length} 個重點</h2><button class="modal-close" type="button" data-action="close-modal">×</button></header>
        <div class="modal-body"><p class="guide-lead">先練 3 題。測驗 8 題答對 6 題即通過。</p>
          ${studyList('grammar',rules,(g,i)=>{const stat=getGrammarStat(g.id);return `<article class="grammar-guide-item"><div class="quick-num">${i+1}</div><div><div class="module-head"><strong>${escapeHTML(g.titleZh)}</strong><span class="status-pill ${stat.passed?'passed':'studying'}">${stat.passed?'✓ 已通過':`最高 ${stat.testBest}%`}</span></div><p>${escapeHTML(g.easyZh)}</p>${g.tipZh?`<small>${escapeHTML(g.tipZh)}</small>`:''}<div class="grammar-example"><b>${learnerText(grammarExampleEntry(g),true)}</b><span>${escapeHTML(g.exampleZh)}</span>${applicationAudio(g.exampleJp)}</div><div class="result-actions"><button class="button secondary small" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(g.id)}" data-mode="practice">3題練習</button><button class="button primary small" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(g.id)}" data-mode="test">8題測驗</button></div></div></article>`;},'grammar-guide-list',true)}
        </div></section></div>`;
    document.body.style.overflow = 'hidden';
  }

  function renderForms(item) {
    if (!Array.isArray(item.forms) || item.forms.length === 0) return '';
    return `<section class="detail-card"><div class="detail-label">常用變化</div><div class="form-list">${item.forms.map(form => `
      <div class="form-row"><div class="form-label">${escapeHTML(form.label)}</div><div class="form-jp">${form.reading?learnerText(form,true):knownLearnerText(form.jp)}</div>${state.settings.showChinese?`<div class="form-zh">${escapeHTML(form.zh)}</div>`:''}</div>`).join('')}</div></section>`;
  }

  function startQuiz(lessonId, rawSessionIndex = 0) {
    const lesson = lessonMap.get(lessonId);
    if (!lesson) return;
    const sessionIndex = Math.max(0, Math.min(3, Number(rawSessionIndex || 0)));
    const pool = lesson.items.slice(sessionIndex * 5, sessionIndex * 5 + 5);
    const items = shuffle(pool);
    const types = shuffle(['meaning','reading','japanese','reading','meaning']);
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
      const types = shuffle(['meaning','reading','japanese','reading','meaning']);
      viewState.quiz = { lessonId, sessionIndex, questions: items.map((item, idx) => buildQuestion(item, types[idx], lesson.items)), index: 0, score: 0, answered: false, wrong: [] };
    }
    const session = viewState.quiz;
    if (session.finished) { renderQuizResult(); return; }
    const question = session.questions[session.index];
    const item = itemMap.get(question.itemId);
    const lesson = lessonMap.get(session.lessonId);
    const typeLabels = { meaning: '看日語選意思', reading: '漢字讀音', japanese: '看中文選日語' };

    main.innerHTML = `
      <div class="page quiz-shell">
        <div class="study-head">
          <button class="back-button" type="button" data-action="quit-quiz" aria-label="離開測驗">×</button>
          <div class="study-title"><h1>${escapeHTML(lesson.titleZh)}・第 ${session.sessionIndex + 1} 組測驗</h1><p>5題答對4題即合格</p></div>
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
    recordStudySession('lesson');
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
            <div><strong>${getLessonStat(session.lessonId).sessionBest[session.sessionIndex]}%</strong><span>本組最高分</span></div>
          </div>
          <div class="result-actions">
            <button class="button secondary" type="button" data-action="retry-quiz" data-lesson="${lesson.id}" data-session="${session.sessionIndex}">再測一次</button>
            ${passed && session.sessionIndex < 3 ? `<button class="button primary" type="button" data-action="continue-next-set" data-lesson="${lesson.id}" data-session="${session.sessionIndex + 1}">開始下一組</button>` : `<button class="button soft" type="button" data-action="open-lesson" data-lesson="${lesson.id}">回到本課</button>`}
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
    return `<section class="reading-card pronunciation-mini"><h2>日語發音小教室</h2><p class="small-note">注音只提示近似讀音，不標日語高低音。</p>${groups.map(([title,note,a,az,b,bz])=>`<details class="application-details"><summary>${escapeHTML(title)}</summary><p>${escapeHTML(note)}</p><div class="particle-pair">${[[a,az],[b,bz]].map(([jp,zh])=>`<div class="particle-example"><strong lang="ja">${escapeHTML(jp)}</strong><p>${escapeHTML(zh)}</p>${/[。！？]/.test(jp)?applicationAudio(jp):''}</div>`).join('')}</div></details>`).join('')}</section>`;
  }

  function renderReading() {
    const session = viewState.reading;
    if (!session) {
      main.innerHTML = `
        <div class="page">
          <section class="feature-hero">
            <h1>漢字讀音特訓</h1>
            <p>看日語，選出正確的假名。</p>
          </section>
          <div class="reading-card reading-start-card">
            <div class="learning-moment-copy"><h2>每次隨機 10 題</h2><p class="small-note">答錯的題目會加入複習。</p><button class="button primary" type="button" data-action="start-reading">開始讀音特訓</button></div>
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
          ${q.selected !== null ? `<div class="reading-result"><strong>${escapeHTML(item.jp)}（${escapeHTML(item.reading)}）</strong><br>${state.settings.showRomajiHelp&&item.romaji?`${escapeHTML(item.romaji)}｜`:''}${escapeHTML(item.zh)}<br></div><div class="quiz-next"><button class="button primary" type="button" data-action="reading-next">${session.index === 9 ? '查看結果' : '下一題 →'}</button></div>` : ''}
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
      recordStudySession('reading');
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
          default-repeat="1"
          ${state.settings.showRomajiHelp?'show-romaji':''}
          storage-key="${KANA_STORAGE_KEY}">
        </akigusa-kana-practice>
        ${customElements.get('jitsuyou-kana-next') ? `<section class="kana-next-section" aria-label="基本假名的進階學習"><div class="section-heading"><div><span class="kana-first-step">進階讀音</span><h2>想多練一點？來認識假名的讀音變化</h2><p>同一頁接著練濁音、半濁音、拗音、促音與長音。</p></div></div><jitsuyou-kana-next id="kanaNextPractice"></jitsuyou-kana-next></section>` : ''}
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
    element.addEventListener('kana-row-complete', ()=>recordStudySession('kana'));
    element.addEventListener('kana-progress-change', event => {syncKanaStateFromProgress(event.detail);checkMilestoneReward();});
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
        <section class="feature-hero"><h1>複習</h1><p>錯題會在第 1、3、7、14、30 天再出現。</p></section>
        <div class="tab-row">
          <button class="tab-button ${viewState.reviewTab === 'mistakes' ? 'active' : ''}" type="button" data-action="review-tab" data-tab="mistakes">錯題 ${reviewCount()}</button>
          <button class="tab-button ${viewState.reviewTab === 'favorites' ? 'active' : ''}" type="button" data-action="review-tab" data-tab="favorites">收藏 ${state.favorites.length}</button>
        </div>
        ${hasReviewItems ? `${items.length ? `${studyList('review',items,item => {
          const openAction = item.sourceType === 'vocab' ? `data-action="open-vocab-review" data-unit="${escapeHTML(item.sourceId)}"` : item.sourceType === 'quick' ? `data-action="open-quick-review" data-card="${escapeHTML(item.sourceId)}"` : `data-action="open-item" data-id="${escapeHTML(item.id)}"`;
          return `<article class="word-row">
            <button type="button" class="word-main" ${openAction} style="border:0;background:transparent;text-align:left;padding:0"><div class="word-jp">${renderRuby(item.jp,item.reading)}</div><div class="word-reading">${escapeHTML(item.reading)}${state.settings.showRomajiHelp&&item.romaji?` · ${escapeHTML(item.romaji)}`:''}</div>${renderZhuyinCue(item,true)}</button>
            <div class="word-meta"><div class="word-zh">${escapeHTML(item.zh)}</div><div class="word-tags"><span class="tag">${escapeHTML(item.sourceTitle)}</span></div></div>
            <div class="word-actions">${viewState.reviewTab === 'mistakes' ? `<button class="round-button" type="button" data-action="remove-review" data-id="${item.id}" aria-label="已記住">✓</button>` : `<button class="round-button favorite active" type="button" data-action="favorite-item" data-id="${item.id}">♥</button>`}</div>
          </article>`;
        },'word-list',true)}` : ''}${grammarItems.length ? `<section class="progress-section"><div class="section-heading compact"><div><h2>待複習文法</h2><p>再看一次說明，接著完成3題練習或8題測驗。</p></div></div>${studyList('review-grammar',grammarItems,grammar=>{const stat=getGrammarStat(grammar.id);return `<article class="progress-module-card"><div class="module-head"><strong>${escapeHTML(grammar.titleZh)}</strong><span class="status-pill ${stat.passed?'passed':'studying'}">最高 ${stat.testBest}%</span></div><p>${escapeHTML(grammar.easyZh)}</p><div class="grammar-example"><b>${grammarQuizText(grammar.exampleJp,"meaning")}</b><small>${escapeHTML(grammarExampleReading(grammar))}</small><span>${escapeHTML(grammar.exampleZh)}</span></div><div class="result-actions"><button class="button secondary small" type="button" data-action="open-grammar-point" data-grammar="${escapeHTML(grammar.id)}">查看說明</button><button class="button primary small" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(grammar.id)}" data-mode="test">8題測驗</button><button class="round-button" type="button" data-action="remove-grammar-review" data-grammar="${escapeHTML(grammar.id)}" aria-label="已記住">✓</button></div></article>`;},'progress-module-grid')}</section>` : ''}` : `<div class="empty-state review-empty"><span class="empty-state-label">REVIEW</span><h2>${viewState.reviewTab === 'mistakes' ? '目前沒有錯題' : '尚未收藏單字'}</h2><p>${viewState.reviewTab === 'mistakes' ? '完成測驗後，答錯的項目會出現在這裡。' : '在單字卡或單字帳按下愛心即可收藏。'}</p><button class="button primary" type="button" data-route="home">開始學習</button></div>`}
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
              ${renderZhuyinCue(item)}
              <div class="term-zh">${escapeHTML(item.zh)}</div>
              ${state.settings.showRomajiHelp ? `<div class="term-romaji">${escapeHTML(item.romaji)}</div>` : ''}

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
          <header class="modal-header"><div><h2 id="settingsTitle">顯示與語音設定</h2><p class="settings-version">版本 ${escapeHTML(document.querySelector('meta[name="app-version"]')?.content || '1.0.108')}</p></div><button class="modal-close" type="button" data-action="close-modal">×</button></header>
          <div class="modal-body">
            <section class="setting-group ctfe-text-size"><h3 id="textSizeHeading">文字大小</h3>
              <fieldset aria-labelledby="textSizeHeading"><legend class="sr-only">文字大小</legend>
                ${Object.entries(TEXT_SIZES).map(([key,label])=>`<label><input type="radio" name="ctfeTextSize" value="${key}" ${key===appliedTextSize(state.settings.textSize)?'checked':''}><span>${label}</span></label>`).join('')}
              </fieldset>
              <p class="text-size-preview" lang="ja">すみません、駅はどこですか？</p>
            </section>
            <section class="setting-group"><h3>個人學習設定</h3><button class="button secondary" type="button" data-action="edit-profile">變更暱稱、性別與職業</button></section><section class="setting-group"><h3>讀音顯示</h3><p>可依程度逐步隱藏輔助資訊。</p>
              ${settingSwitch('showReading','假名／振假名','最優先的日語讀音',state.settings.showReading)}
              ${settingSwitch('showRomajiHelp','羅馬字','有需要時再開啟',state.settings.showRomajiHelp)}
              ${settingSwitch('showZhuyin','注音近似｜初級・中級','注音只提示近似讀音。',state.settings['showZhuyin'])}
              ${settingSwitch('showZhuyinUpper','注音近似｜上級・專業人才培訓','預設關閉。',state.settings['showZhuyinUpper'])}
              ${settingSwitch('showChinese','繁體中文','顯示詞義與例句翻譯',state.settings.showChinese)}
            </section>
            <section class="setting-group"><h3>日語聲音與速度</h3>
              <label for="japaneseVoiceSelect">日語聲音</label><div><select id="japaneseVoiceSelect" aria-describedby="ctfeJapaneseVoiceHint"><option value="">自動選擇</option></select></div><p id="ctfeJapaneseVoiceHint" hidden></p>
              <label for="audioRateRange">一般播放速度</label>
              <div class="range-row"><input id="audioRateRange" type="range" min="0.65" max="1.15" step="0.01" value="${state.settings.audioRate}"><output for="audioRateRange" id="audioRateValue" class="range-value">${normalSpeechRate(state.settings.audioRate).toFixed(2)}×</output></div>
              <label for="audioSlowRateRange">慢速播放速度</label>
              <div class="range-row"><input id="audioSlowRateRange" type="range" min="0.40" max="${maximumSlowRate(state.settings.audioRate).toFixed(2)}" step="0.01" value="${slowSpeechRate(state.settings).toFixed(2)}"><output for="audioSlowRateRange" id="audioSlowRateValue" class="range-value">${slowSpeechRate(state.settings).toFixed(2)}×</output></div>
              <div class="result-actions">
                <button class="button secondary small" type="button" data-action="test-voice">🔊 試聽一般速度</button>
                <button class="button secondary small" type="button" data-action="test-voice" data-slow="1">🔊 試聽慢速</button>
                <button class="button secondary small" type="button" data-action="reset-speech-speeds">恢復預設速度</button>
              </div>
              <small>慢速會在標點處留一點時間。實際語速也會因裝置與語音而異。</small>
            </section>
            <section class="setting-group"><h3>學習紀錄</h3><p>清除後無法復原。</p><button class="button danger" type="button" data-action="reset-progress">清除所有進度</button></section>
            
          </div>
        </section>
      </div>`;
    document.body.style.overflow = 'hidden';
    $('.ctfe-text-size', modalRoot).addEventListener('change', event => {
      if (!event.target.matches('input[name="ctfeTextSize"]:checked')) return;
      state.settings.textSize = appliedTextSize(event.target.value);
      applyTextSize(state.settings.textSize);
      saveState();
    });
    const voiceSelect = $('#japaneseVoiceSelect', modalRoot);
    refreshVoices();
    voiceSelect.addEventListener('change', () => { state.settings.japaneseVoiceURI = voiceSelect.value; saveState(); });
    const normalRange=$('#audioRateRange',modalRoot), slowRange=$('#audioSlowRateRange',modalRoot);
    const changeSpeed=(mode)=>{
      if(mode==='slow')state.settings.audioSlowRate=Number(slowRange.value);
      else state.settings.audioRate=normalSpeechRate(normalRange.value);
      syncSpeechControls();
      saveState();
    };
    normalRange.addEventListener('input',()=>changeSpeed('normal'));
    slowRange.addEventListener('input',()=>changeSpeed('slow'));
    syncSpeechControls();
  }

  function syncSpeechControls(){
    const normalRange=$('#audioRateRange',modalRoot), slowRange=$('#audioSlowRateRange',modalRoot);
    if(!normalRange||!slowRange)return;
    const normal=normalSpeechRate(state.settings.audioRate), slow=slowSpeechRate(state.settings);
    normalRange.value=normal.toFixed(2);
    slowRange.max=maximumSlowRate(normal).toFixed(2);
    slowRange.value=slow.toFixed(2);
    $('#audioRateValue',modalRoot).value=`${normal.toFixed(2)}×`;
    $('#audioSlowRateValue',modalRoot).value=`${slow.toFixed(2)}×`;
    normalRange.setAttribute('aria-valuetext',`${normal.toFixed(2)} 倍`);
    slowRange.setAttribute('aria-valuetext',`${slow.toFixed(2)} 倍`);
  }

  function settingSwitch(key, title, help, checked) {
    return `<div class="switch-row"><div class="switch-copy"><strong>${title}</strong><small>${help}</small></div><label class="switch"><input type="checkbox" aria-label="${escapeHTML(title)}" data-setting="${key}" ${checked ? 'checked' : ''}><span class="switch-track"></span></label></div>`;
  }

  function openVocabularyLibraryModal(filterBook='') {
    const books=DATA.vocabularyLibrarySpec?.books||[];
    const picked=books.find(b=>b.book_id===filterBook);
    const getBookUnits=book=>vocabUnits.filter(u=>u.bookId===book.book_id);
    const bookStars=units=>units.reduce((n,u)=>n+getVocabStat(u.unitId).stars,0);
    const body=picked?(()=>{const units=getBookUnits(picked);return `<div class="vocab-unit-list">
      <div class="vocab-book-meta"><span>${units.length} 個可學單元</span><span>★ ${bookStars(units)}</span></div>
      ${studyList('book:'+filterBook,units,u=>{const st=getVocabStat(u.unitId); const status=st.passed?(st.best>=100?'★ 完全掌握':'✓ 已通過'):(st.studied.length?'◐ 學習中':'○ 尚未開始'); return `<button type="button" class="vocab-unit-row" data-action="open-vocab-unit" data-unit="${escapeHTML(u.unitId)}"><span class="vocab-unit-label"><strong>${escapeHTML(u.titleZh)}</strong><small>${st.studied.length}/20 已學・最高 ${st.best}%</small></span><span class="vocab-unit-status">${status}</span>${renderStars(st.stars)}<b aria-hidden="true">›</b></button>`},'vocab-unit-list')}
      </div>`})():`<div class="vocab-library-books">${books.map((book,i)=>{const units=getBookUnits(book);return `<button type="button" class="vocab-library-book" data-action="open-vocab-library" data-book="${escapeHTML(book.book_id)}"><span class="vocab-book-number" aria-hidden="true">${['①','②','③'][i]||i+1}</span><span class="vocab-library-book-main"><strong>${escapeHTML(book.title_zh_tw.replace(/^[①②③]\s*/,''))}</strong><span>${escapeHTML(book.subtitle_zh_tw||'')}</span><small>${units.length} 個可學單元 · ★ ${bookStars(units)}</small></span><b aria-hidden="true">›</b></button>`}).join('')}</div>`;
    modalRoot.innerHTML=`<div class="modal-backdrop" data-action="close-modal"><section class="modal wide-modal vocab-library-modal" role="dialog" aria-modal="true" aria-labelledby="vocabLibraryTitle" data-modal-panel>
      <header class="modal-header">${picked?'<button class="back-button modal-back" type="button" data-action="open-vocab-library" aria-label="返回3種單字集">←</button>':''}<h2 id="vocabLibraryTitle">${picked?escapeHTML(picked.title_zh_tw):'3 種單字集'}</h2><button class="modal-close" type="button" data-action="close-modal" aria-label="關閉">×</button></header>
      <div class="modal-body"><p class="modal-lead">每單元 20 個字。測驗答對 16 題可得 ★。</p>
        ${picked?'':`<div class="vocab-dictionary-search"><input id="vocabDictionarySearch" type="search" aria-label="辭典搜尋" placeholder="辭典搜尋：ポンプ、馬達、工具…" autocomplete="off"><button class="button secondary small" type="button" data-action="search-dictionary-from-vocab">搜尋辭典</button></div>`}
        ${body}
      </div></section></div>`;
    document.body.style.overflow='hidden';
    if(picked) modalRoot.querySelector('.modal-back')?.focus();
  }

  function openVocabularyUnit(unitId) {
    const unit=vocabUnitMap.get(unitId); if(!unit) return;
    const stat=getVocabStat(unitId);
    modalRoot.innerHTML=`<div class="modal-backdrop" data-action="close-modal"><section class="modal wide-modal vocab-unit-modal" role="dialog" aria-modal="true" data-modal-panel>
      <header class="modal-header"><button class="back-button modal-back" type="button" data-action="open-vocab-library" data-book="${unit.bookId}">←</button><div><h2>${escapeHTML(unit.titleZh)}</h2><small>${escapeHTML(unit.goalZh)}</small></div><button class="modal-close" type="button" data-action="close-modal">×</button></header>
      <div class="modal-body">
        <div class="vocab-unit-progress"><strong>${stat.studied.length}/20 已學</strong>${renderStars(stat.stars)}<span>最高 ${stat.best}%</span></div>${progressBar(Math.round(stat.studied.length/20*100))}
        ${studyList('unit:'+unitId,unit.items,(x,i)=>`<article class="vocab-study-item ${stat.studied.includes(x.id)?'done':''}"><div class="vocab-study-index">${i+1}</div><div class="vocab-study-main"><div class="vocab-study-jp">${learnerText(x)}</div><div class="vocab-study-reading">${escapeHTML(x.reading)}${state.settings.showRomajiHelp&&x.romaji?` · ${escapeHTML(x.romaji)}`:''}</div>${renderZhuyinCue(x,true)}<div class="vocab-study-zh">${escapeHTML(x.zh)}</div>${x.zhPronunciation?`<small class="vocab-memory-hook">${x.similarityTier?`近似 ${x.similarityTier}｜`:''}${escapeHTML(x.zhPronunciation)} ${x.bopomofo&&x.bopomofo!=='—'?`｜${escapeHTML(x.bopomofo)}`:''}</small>`:''}<div class="vocab-example"><strong>${vocabExampleText(x.exampleJp)}</strong><span>${escapeHTML(x.exampleZh)}</span>${applicationAudio(x.exampleJp)}${renderApplicationBreakdown(x.exampleJp)}</div></div><div class="vocab-study-actions"><button class="button ${stat.studied.includes(x.id)?'success':'soft'} small" type="button" data-action="toggle-vocab-studied" data-unit="${unitId}" data-id="${x.id}">${stat.studied.includes(x.id)?'✓':'學會'}</button></div></article>`,'vocab-study-list',true)}
        <div class="study-footer-cta"><h3>學完20字後進行測驗</h3><p>20 題答對 16 題合格。</p><button class="button success block" type="button" data-action="start-vocab-quiz" data-unit="${unitId}">開始20題測驗</button></div>
      </div></section></div>`;
    document.body.style.overflow='hidden';
  }

  function buildVocabQuiz(unit) {
    const items=shuffle(unit.items);
    return items.map((item,index)=>{
      const mode=index%2;
      if(mode===0){
        const opts=shuffle([item,...sampleDistractors(unit.items,item,3,x=>x.zh,x=>x.jp)]).map(x=>x.zh);
        return {itemId:item.id,type:'jp-to-zh',prompt:item.jp,options:opts,answer:item.zh,selected:null};
      }
      const opts=shuffle([item,...sampleDistractors(unit.items,item,3,x=>x.jp,x=>x.zh)]).map(x=>x.jp);
      return {itemId:item.id,type:'zh-to-jp',prompt:item.zh,options:opts,answer:item.jp,selected:null};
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
    const prompt=`<div class="quiz-word">${q.type==='jp-to-zh'?knownLearnerText(q.prompt):escapeHTML(q.prompt)}</div><small>${q.type==='jp-to-zh'?'選擇繁體中文意思':'選擇日語'}</small>`;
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
    recordStudySession('vocab');
    modalRoot.innerHTML=`<div class="modal-backdrop" data-action="close-modal"><section class="modal quiz-modal" role="dialog" aria-modal="true" data-modal-panel><header class="modal-header"><h2>測驗結果</h2><button class="modal-close" type="button" data-action="close-modal">×</button></header><div class="modal-body"><div class="result-score ${passed?'pass':'fail'}"><strong>${score}%</strong><span>${passed?'✓ 合格':'再複習一次'}</span>${renderStars(stars)}</div><p class="result-note">${passed?'已記錄在學習進度。':'20題中16題以上即可合格。回去複習後再挑戰。'}</p><div class="result-actions"><button class="button secondary" type="button" data-action="retry-vocab-quiz" data-unit="${unit.unitId}">再測一次</button><button class="button primary" type="button" data-action="open-vocab-unit" data-unit="${unit.unitId}">回到20字</button></div></div></section></div>`;
    modalRoot.querySelector('[data-modal-panel] .modal-body')?.insertAdjacentHTML('beforeend',cheerResult(qz,qz.score,20));
  }

  function closeModal() {
    const returnTarget = toolboxReturnFocus||generalLessonsReturnFocus;
    const restoringToolbox=!!toolboxReturnFocus;
    toolboxReturnFocus = null;
    generalLessonsReturnFocus = null;
    modalRoot.innerHTML = '';
    document.body.style.overflow = '';
    $('#app')?.removeAttribute('inert');
    if(restoringToolbox && viewState.route.name==='home')refreshGachaHome(toolCollectionSummary());
    if(applySettingsOnClose){applySettingsOnClose=false;render();}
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
      case 'list-page': paginate(actionEl.dataset.list,Number(actionEl.dataset.step)); break;
      case 'career-coins-page':
        if(viewState.route.name==='career'&&careerCoinMark('items',careerPageCoinKeys)){
          renderCareer();$('[data-action="career-coins-page"]')?.scrollIntoView({block:'nearest'});
        }
        break;
      case 'career-coins-scene':
        if(viewState.route.name==='career'&&careerCoinMark('scenes',[activeSceneCoinKey])){
          actionEl.disabled=true;actionEl.textContent='✓ 已完成這段對話';
        }
        break;
      case 'mini-page-quiz': startMiniReview(actionEl.dataset.list,actionEl); break;
      case 'mini-answer':
        if(miniReview&&miniReview.selected===null){
          miniReview.selected=Number(actionEl.dataset.option);
          const item=miniReview.questions[miniReview.index];
          if(item?.options[miniReview.selected]===item.e.zh){
            miniReview.correct++;
            miniReview.coinKeys?.push(careerCoinItemKey(miniReview.coinJob,miniReview.coinKind,item.e));
          }
          renderMiniReview();miniReview.box.querySelector('[data-action="mini-next"]')?.focus();
        }
        break;
      case 'mini-next':
        if(miniReview?.selected!=null){
          miniReview.index++;miniReview.selected=null;
          if(miniReview.index===miniReview.questions.length&&miniReview.coinKeys){
            careerCoinMark('mini',miniReview.coinKeys,{min:2,set:miniReview.coinSet});
          }
          renderMiniReview();miniReview.box.querySelector('#ctfeMiniTitle')?.focus();
        }
        break;
      case 'study-return': {
        if(viewState.route.name==='quiz'&&viewState.quiz&&!viewState.quiz.finished&&!confirm('要離開目前的測驗嗎？尚未完成的成績不會保存。'))return;
        const previous=returnRoute||{name:'home',scrollY:0};
        returnRoute=null;
        const {scrollY,...route}=previous;
        setRoute(route,{replace:true,scroll:false});window.scrollTo({top:scrollY||0,behavior:'instant'});
        break;
      }
      case 'study-top':
        window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
        break;
      case 'cheer-next': homeToolNotice=null;cheers?.home(new Date(),true);refreshHomeCheer();break;
      case 'cheer-toggle': if(cheers){cheers.setHidden(!cheers.hidden);refreshHomeCheer();}break;
      case 'edit-profile': closeModal();openProfile(!profile);break;
      case 'career-from-home':
        listPositions.delete('career');
        if(profile){careerLevel=profile.level;careerGroup='all';careerTab=profile.job==='general'&&(!actionEl.dataset.tab||actionEl.dataset.tab==='phrases')?'general-path':actionEl.dataset.tab||'phrases';careerQuiz=null;interpSession=null;interpGroupsDone.clear();dialogueIndex=0;}
        setRoute({name:'career'});break;
      case 'interp-mode': interpMode=actionEl.dataset.mode;interpSession=null;interpGroupsDone.clear();renderCareer();break;
      case 'interp-start': startInterp();break;
      case 'interp-reveal': if(interpSession){interpSession.revealed=true;renderCareer();}break;
      case 'interp-rate': if(interpSession?.revealed&&interpSession.i<interpSession.items.length){const item=interpSession.items[interpSession.i];interpGroupsDone.add(item.jp);if(actionEl.dataset.known==='1')interpSession.known++;else interpSession.missed.push(item);interpSession.i++;interpSession.revealed=false;renderCareer();}break;
      case 'interp-retry': if(interpSession?.missed.length){interpSession={items:shuffle(interpSession.missed),i:0,revealed:false,known:0,missed:[]};renderCareer();}break;
      case 'general-unit-words':
        if(profile?.job==='general'){careerTab='words';careerGroup=actionEl.dataset.group;renderCareer();$('#ctfeCareerTopic')?.focus();}
        break;
      case 'general-path-scene': {
        if(profile?.job!=='general')break;
        const index=careerScenes('general',careerLevel).findIndex(e=>e.id===actionEl.dataset.scene);
        if(index<0)break;
        generalDialogueTopic='all';dialogueIndex=index;careerTab='dialogue';renderCareer();$('#ctfeDialogueScene')?.focus();
        break;
      }
      case 'dialogue-scene': dialogueIndex=Number(actionEl.dataset.index)||0;renderCareer();break;
      case 'career-tab': listPositions.delete('career');careerTab=actionEl.dataset.tab;careerGroup='all';renderCareer();break;
      case 'career-level': listPositions.delete('career');if(actionEl.dataset.level==='all'||CAREER_LEVELS[actionEl.dataset.level]){careerLevel=actionEl.dataset.level;careerGroup='all';careerQuiz=null;interpSession=null;interpGroupsDone.clear();dialogueIndex=0;renderCareer();}break;
      case 'career-group': careerGroup=actionEl.dataset.group;renderCareer();break;
      case 'career-quiz-start': startCareerQuiz();break;
      case 'career-quiz-answer': if(careerQuiz&&careerQuiz.selected===null){const q=careerQuiz.qs[careerQuiz.i];careerQuiz.selected=Number(actionEl.dataset.option);if(q.options[careerQuiz.selected]===q.e.zh){careerQuiz.correct++;recordExtraMastery(profile.job,q.kind,q.e.jp);}renderCareer();}break;
      case 'career-quiz-next': if(careerQuiz&&careerQuiz.i<careerQuiz.qs.length&&careerQuiz.selected!==null){careerQuiz.i++;careerQuiz.selected=null;if(careerQuiz.i===careerQuiz.qs.length){
        const prior=gachaCoinBalance(state.toolCollection);
        if(careerQuiz.correct>=8)careerCoinMark('tests',[coinKey(profile.job,careerLevel)],{record:false});
        recordStudySession('career',prior);
      }renderCareer();}break;
      case 'particle-tab': particleTab=actionEl.dataset.tab; renderParticles(); break;
      case 'particle-select': particleSelected=actionEl.dataset.particle; renderParticles(); break;
      case 'particle-start': particleQuizMode='10';startParticleQuiz(); break;
      case 'particle-start-all': particleQuizMode='all';startParticleQuiz(); break;
      case 'particle-retry': if(particleQuiz?.wrong.length) startParticleQuiz(particleQuiz.wrong); break;
      case 'particle-answer': { const s=particleQuiz;if(!s||s.selected!==null||s.i>=s.list.length)break;const q=s.list[s.i];s.selected=actionEl.dataset.particle;if(s.selected===q.answer){s.correct++;recordExtraMastery(null,null,q.prompt+"|"+q.answer);}else s.wrong.push(q);renderParticles();break; }
      case 'particle-next': if(particleQuiz&&particleQuiz.i<particleQuiz.list.length&&particleQuiz.selected!==null){particleQuiz.i++;particleQuiz.selected=null;if(particleQuiz.i===particleQuiz.list.length)recordStudySession('particle');renderParticles();}break;
      case 'continue-study':
        setRoute({ name:'study', lessonId:actionEl.dataset.lesson, index:Number(actionEl.dataset.index || 0) });
        break;
      case 'open-lesson': {
        if($('#generalLessonLibrary',modalRoot))closeModal();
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
        dialog.innerHTML=`<form method="dialog"><button class="button secondary small" aria-label="關閉角色">關閉 ×</button></form>${toolIcon(tool.type)}<h3>${escapeHTML(tool.brand)}｜${escapeHTML(tool.nameZh)}</h3><strong lang="ja">${escapeHTML(tool.nameJa)}</strong><p>${escapeHTML(tool.note)}</p>${studioProfile(tool)}`;
        modalRoot.appendChild(dialog);
        dialog.addEventListener('close',()=>{dialog.remove();actionEl.focus();},{once:true});
        dialog.showModal();
        break;
      }

      case 'dictionary-filter':
        listPositions.delete('dictionary');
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
      case 'jump-to-lessons': {
        const list=$('#lessonList');
        if(list)list.scrollIntoView({behavior:'smooth',block:'start'});
        else openGeneralLessonLibrary(actionEl);
        break;
      }
      case 'open-toolbox': openToolboxModal(); break;
      case 'claim-workshop': claimWorkshop(); break;
      case 'claim-hidden-coin':
        if(actionEl.dataset.coin===(actionEl.closest('#toolboxModal')?'toolbox':viewState.route.name))claimHiddenCoin(actionEl.dataset.coin,actionEl);
        break;
      case 'festival-claim': claimFestivalGift(actionEl.dataset.gift); break;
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
          const settingKey=key==='showZhuyin'?zhuyinSettingKey():key;
          state.settings[settingKey] = !state.settings[settingKey];
          saveState();
          render();
          if (['showReading','showZhuyin','showChinese','showRomajiHelp'].includes(key)) {
            main.querySelector(`[data-action="toggle-display"][data-key="${key}"]`)?.focus({preventScroll:true});
          }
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

      case 'retry-quiz': viewState.quiz = null; startQuiz(actionEl.dataset.lesson, actionEl.dataset.session); break;
      case 'continue-next-set':
        viewState.quiz = null;
        setRoute({ name:'study', lessonId:actionEl.dataset.lesson, index:Number(actionEl.dataset.session || 0) * 5 });
        break;
      case 'start-reading': startReadingDrill(); break;
      case 'reading-answer': answerReading(Number(actionEl.dataset.index)); break;
      case 'reading-next': nextReading(); break;
      case 'review-tab': listPositions.delete('review');listPositions.delete('review-grammar');viewState.reviewTab = actionEl.dataset.tab; renderReview(); break;
      case 'remove-review': removeFromReview(actionEl.dataset.id); renderReview(); toast('已記住；會依1・3・7・14・30天再次複習'); break;
      case 'remove-grammar-review': removeGrammarFromReview(actionEl.dataset.grammar); renderReview(); toast('已從文法複習中移除'); break;
      case 'remembered-modal': removeFromReview(actionEl.dataset.id); openItemModal(actionEl.dataset.id); toast('已標記為記住'); break;
      case 'test-voice': speakText(voiceSample,actionEl.dataset.slow==='1'); break;
      case 'reset-speech-speeds':
        state.settings.audioRate=1;
        state.settings.audioSlowRate=null;
        stopCTFESpeech();
        syncSpeechControls();saveState();
        break;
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
    const pageJump=event.target.closest('[data-jump-list]');
    if(pageJump){const scope=pageJump.dataset.jumpList;paginate(scope,Number(pageJump.value)-(listPositions.get(scope)||0));return;}

    if(event.target.matches('#careerProfileForm [name=job]')) updateProfileLevels();
    if(event.target.matches('[data-general-dialogue-topic]')){generalDialogueTopic=event.target.value;dialogueIndex=0;renderCareer();$('#generalDialogueTopic')?.focus();return;}
    if(event.target.matches('[data-general-audience]')){generalAudience=event.target.value;careerGroup='all';dialogueIndex=0;careerQuiz=null;renderCareer();$('#generalAudience')?.focus();return;}
    if(event.target.matches('[data-general-kanji]')){generalKanjiSection=event.target.value;renderCareer();$('#generalKanjiSection')?.focus();return;}
    const sceneSelect=event.target.closest('[data-career-scene]');
    if(sceneSelect&&profile&&viewState.route.name==='career'){
      const index=Number(sceneSelect.value);
      if(Number.isInteger(index)&&index>=0&&index<careerScenes(profile.job,careerLevel).length){
        dialogueIndex=index;
        renderCareer();
        $('#ctfeDialogueScene',main)?.focus({preventScroll:true});
      }
      return;
    }
    const topicSelect=event.target.closest('[data-career-topic]');
    if(topicSelect&&profile&&viewState.route.name==='career'){
      careerGroup=topicSelect.value;listPositions.delete('career');
      renderCareer();
      $('#ctfeCareerTopic',main)?.focus({preventScroll:true});
      return;
    }
    const input = event.target.closest('[data-setting]');
    if (!input) return;
    const key = input.dataset.setting;
    if (key in state.settings) {
      state.settings[key] = input.checked;
      applySettingsOnClose=true;
      saveState();
    }
  });

  document.addEventListener('submit', event => {
    if(event.target.id==='careerProfileForm'){event.preventDefault();const d=new FormData(event.target);const name=String(d.get('nickname')||'').trim();const job=String(d.get('job')||'');if(!name||!isSelectableCareer(job)){toast('請輸入暱稱並選擇課程。');return;}const level=String(d.get('level')||'basic');if(!CAREER_LEVELS[level]||(job==='general'&&!generalLevels().includes(level)))return;const old=profile?.job,oldLevel=profile?.level;profile={name,gender:String(d.get('gender')||'unspecified'),job,level};careerLevel=level;profileDraft=null;try{localStorage.setItem(PROFILE_KEY,JSON.stringify(profile));}catch(_){}if(old!==job||oldLevel!==level){listPositions.delete('career');careerQuiz=null;interpSession=null;interpGroupsDone.clear();dialogueIndex=0;careerTab=job==='general'?'general-path':'phrases';careerGroup='all';}closeModal();render();return;}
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
  const syncStudyTop=()=>{const top=$('[data-action="study-top"]');if(top)top.hidden=window.scrollY<360;};
  window.addEventListener('scroll',syncStudyTop,{passive:true});
  window.addEventListener('pageshow',syncStudyTop);
  document.addEventListener('visibilitychange',refreshHomeCheer);
  window.addEventListener('pageshow',refreshHomeCheer);
  window.setInterval(refreshHomeCheer,30000);
  window.addEventListener('ctfe-reader-stop',stopCTFESpeech);
  window.addEventListener('popstate', () => {
    stopCTFESpeech();
    viewState.route = routeFromHash();
    render();
  });

  if ('speechSynthesis' in window) {
    refreshVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }

  const countVisitOnReturn=()=>{if(!document.hidden&&recordGachaVisit())checkMilestoneReward();};
  window.addEventListener('ctfe-radio-listened', () => {
    if(state.gachaMilestones.radio)return;
    const prior=gachaCoinBalance(state.toolCollection);
    state.gachaMilestones.radio=true;
    saveState();
    checkMilestoneReward(true,prior,'首次收聽日語廣播');
  });
  document.addEventListener('visibilitychange',countVisitOnReturn);
  window.addEventListener('pageshow',countVisitOnReturn);
  // Credit a newly opened app once per Taiwan calendar day.
  recordGachaVisit();
  checkMilestoneReward();
  window.RadioUI?.init?.();
  updateNetworkBadge();
  viewState.route = routeFromHash();
  try { history.replaceState(viewState.route, '', routeToHash(viewState.route)); } catch (error) { location.hash = routeToHash(viewState.route); }
  render();
  if(!profile&&!$("#careerProfileForm")) openProfile(true);
  awardManualUpdate();
})();
