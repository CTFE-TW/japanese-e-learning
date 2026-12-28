(() => {
  'use strict';

  const DATA = window.APP_DATA;
  const APPLICATION = window.JP_APPLICATION_V07 || {examples:{},basic:{},breakdown:{}};
  const DICTIONARY = Array.isArray(window.DICTIONARY_DATA?.entries) ? window.DICTIONARY_DATA.entries : [];
  if (!DATA || !Array.isArray(DATA.lessons)) {
    document.body.innerHTML = '<p style="padding:24px">學習資料無法載入。</p>';
    return;
  }

  const independentQuickCards=window.CTFE_GENERAL_QUICK_V132||[];
  const allQuickCards=[...(DATA.quickPhraseCards||[]),...independentQuickCards];
  const READING32=window.READING_SUPPORT_V32 || {forms:[],dialogue:{},quick:{},grammar:{}};
  const formItems=DATA.lessons.flatMap(l=>l.items).filter(i=>i.forms?.length);
  if(formItems.length===READING32.forms.length && formItems.every((i,n)=>i.jp===READING32.forms[n].jp && i.forms.length===READING32.forms[n].forms.length && i.forms.every((f,m)=>f.jp===READING32.forms[n].forms[m].jp))){
    formItems.forEach((i,n)=>i.forms.forEach((f,m)=>Object.assign(f,READING32.forms[n].forms[m])));
  }
  for(const i of DATA.lessons.flatMap(l=>l.items))if(i.dialogue){for(const k of ['hear','reply']){const e=READING32.dialogue[i.dialogue[k+'Jp']];if(e&&e.reading===i.dialogue[k+'Reading'])i.dialogue[k+'Romaji']=e.romaji;}}
  for(const c of allQuickCards)for(const i of c.items||[]){const e=READING32.quick[i.replyJp];if(e&&e.reading===i.replyReading)i.replyRomaji=e.romaji;}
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
  const coinNoticeDuration=3250;
  let welcomeDialog=null;
  let coinTimer=0;
  function dismissCoinReward(){
    clearTimeout(coinTimer);
    coinTimer=0;
    coinRewardRoot.replaceChildren();
  }
  window.addEventListener('pagehide',dismissCoinReward);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)dismissCoinReward();});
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
  const LIFE_LESSONS=window.CTFE_EVERYDAY_LESSONS||[];
  const generalLife=[...(window.CTFE_GENERAL_LIFE_V137||[]),...(window.CTFE_GENERAL_LIFE_V138||[]),...(window.CTFE_GENERAL_LIFE_V139||[]),...(window.CTFE_GENERAL_LIFE_V140||[]),...(window.CTFE_GENERAL_LIFE_V141||[])];
  const generalLifeById=new Map(generalLife.map(l=>[l.id,l]));
  const generalLifeReplacements=window.CTFE_GENERAL_LIFE_REPLACEMENTS||{L2:'GLvisit',L10:'GLbook'};
  const generalLifeReplacementFor=l=>generalLifeById.get(generalLifeReplacements[l.id]);
  const generalLifeList=LIFE_LESSONS.map(l=>generalLifeReplacementFor(l)||l);
  const originalGeneralLifeLessons=LIFE_LESSONS.filter(l=>generalLifeReplacementFor(l));
  function currentLifeLessons(){
    return generalAudience==='business' ? generalLifeList : LIFE_LESSONS;
  }
  const LIFE_IDS=new Set([...LIFE_LESSONS,...generalLife].map(l=>l.id));
  const allLessons=[...DATA.lessons,...LIFE_LESSONS.filter(l=>!DATA.lessons.some(old=>old.id===l.id)),...generalLife];
  const allItems = allLessons.flatMap(lesson => lesson.items);
  const itemMap = new Map(allItems.map(item => [item.id, item]));
  const lessonMap = new Map(allLessons.map(lesson => [lesson.id, lesson]));
  const vocabUnits = Array.isArray(DATA.vocabularyUnits) ? DATA.vocabularyUnits : [];
  const generalVocabUnits=[...(window.CTFE_GENERAL_VOCAB_V142||[]),...(window.CTFE_GENERAL_VOCAB_V143||[]),...(window.CTFE_GENERAL_VOCAB_V150||[]),...(window.CTFE_GENERAL_VOCAB_V151||[]),...(window.CTFE_GENERAL_VOCAB_V152||[]),...(window.CTFE_GENERAL_VOCAB_V153||[])].map(unit=>({...unit,items:unit.items.map(item=>({...item,zh:window.CTFE_GENERAL_GLOSSES_V184?.[item.id]||item.zh}))}));
  const generalVocabBook={book_id:'VOCAB_GENERAL',title_zh_tw:'中級以上・場面補充單字',subtitle_zh_tw:'依需要選學，例如購物標示、申請手續、租屋與帳單。'};
  const vocabUnitMap = new Map([...vocabUnits,...generalVocabUnits].map(unit => [unit.unitId, unit]));
  const generalVocabItemIds=new Set(generalVocabUnits.flatMap(unit=>unit.items.map(item=>item.id)));
  const showGeneralVocabulary=()=>profile?.job==='general'&&generalAudience==='business'&&generalVocabUnits.length>0;
  const canOpenVocabUnit=unit=>!!unit&&(unit.bookId!=='VOCAB_GENERAL'||showGeneralVocabulary());
  const dailyVocabularyBook=()=>profile?.job==='general'?'VOCAB_STARTER':'VOCAB_DAILY';
  const vocabularyExample=item=>item.exampleReading?learnerText({jp:item.exampleJp,reading:item.exampleReading},true):vocabExampleText(item.exampleJp);
  const reviewItemMap = new Map(allItems.map(item => [item.id, { ...item, sourceType:'lesson', sourceTitle:lessonMap.get(item.lessonId)?.titleZh || '' }]));
  [...vocabUnits,...generalVocabUnits].forEach(unit => (unit.items || []).forEach(item => reviewItemMap.set(item.id, {
    ...item, sourceType:'vocab', sourceId:unit.unitId, sourceTitle:unit.titleZh
  })));
  allQuickCards.forEach(card => (card.items || []).forEach(item => reviewItemMap.set(item.id, {
    ...item, sourceType:'quick', sourceId:card.id, sourceTitle:card.titleZh
  })));
  const generalOnlyReviewIds = new Set([
    ...generalVocabItemIds,
    ...generalLife.flatMap(l=>l.items.map(i=>i.id)),
    ...independentQuickCards.flatMap(c=>c.items.map(i=>i.id)),
  ]);
  const generalBusiness=()=>profile?.job==='general'&&generalAudience==='business';
  const visibleReviewId=id=>!generalOnlyReviewIds.has(id)||generalBusiness();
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
  allQuickCards.forEach(card => (card.items || []).forEach(item => {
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
  const WELCOME_REWARD = 5; // 500 displayed coins; one draw.
  const coinNumberFormat = new Intl.NumberFormat('zh-TW');
  const coinDisplay = units => coinNumberFormat.format(units * COINS_PER_REWARD_UNIT);
  const WORKSHOP = window.CTFE_WORKSHOP;
  const TOOL_STUDIO=window.CTFE_TOOL_STUDIO_V106||{};
  const WORKSHOP_PROFILES=window.CTFE_WORKSHOP_PROFILE_V107||{};
  function studioPortrait(id,profile,workshop=false,compact=false){
    const family=workshop?'workshop-studio':'tool-studio';
    const variant=workshop?' workshop-portrait':' tool-character-studio';
    return `<span class="ctfe-portrait-plate${workshop?' is-workshop':''}"><img class="tool-character${variant}${compact?' compact':''}" src="assets/${family}/${id}.webp?v=1.0.111" alt="" aria-hidden="true" decoding="async">${profile.brand?`<span class="ctfe-maker-plaque" aria-hidden="true">${escapeHTML(profile.brand)}</span>`:''}</span>`;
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
    lessonResume: {},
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
    welcomeOwnsStarter:false,
    careerCoinRewards: {items:[],scenes:[],mini:[],miniSets:[],tests:[]},
    gachaMilestones: {study:0,radio:false,update:false,visitDate:"",streak:0,bestStreak:0,studyDate:"",studyDays:0,firstModes:[]},
    toolCollection: { schemaVersion: 3, unlocked: [], earned: [], highestScore: 0, reveal: null },
    animalRewards: { unlocked: [], reveal: null }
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

  const PROFILE_KEY='japanese-tw-navi-profile-v1';
  let state = loadState();
  applyTextSize(state.settings.textSize);
  const CAREERS={general:window.JP_GENERAL_V87,...Object.fromEntries(["office","industrial"].map(k=>[k,window.JP_CAREER_V11[k]]))};
  const industrialPhraseAliases=CAREERS.industrial.phraseAliases||{};
  const industrialLegacyCoinKeys=new Map(Object.entries(industrialPhraseAliases).map(([old,value])=>[japaneseTextKey(value),japaneseTextKey(old)]));
  const industrialStudy=state.extraMastery?.career?.industrial;
  if(Array.isArray(industrialStudy?.phrases))industrialStudy.phrases=[...new Set(industrialStudy.phrases.map(jp=>Object.hasOwn(industrialPhraseAliases,jp)?industrialPhraseAliases[jp]:jp))];
  // Keep the general course packaged, but do not offer it until enabled for release.
  const GENERAL_COURSE_ENABLED=true;
  const isSelectableCareer=job=>Object.hasOwn(CAREERS,job)&&(job!=='general'||GENERAL_COURSE_ENABLED);
  const availableCareers=Object.entries(CAREERS).filter(([job])=>isSelectableCareer(job));
  const generalLevels=()=>CAREERS.general.curriculum.levels;
  const generalCurriculum=CAREERS.general.curriculum;
  const GENERAL_TRACK_KEY='ctfe-general-track-v1';
  const generalAudiences=()=>generalCurriculum.trackOrder.filter(k=>Object.values(window.JP_GENERAL_SCENES_V87).some(scenes=>scenes.some(e=>e.audiences?.includes(k))));
  let generalAudience=generalCurriculum.defaultTrack;
  try { const saved=localStorage.getItem(GENERAL_TRACK_KEY); if(generalAudiences().includes(saved))generalAudience=saved; } catch(_){}
  const generalAudienceMatch=e=>!e.audiences?.length||e.audiences.includes(generalCurriculum.defaultAudience)||e.audiences.includes(generalAudience);
  const generalTrackLevels=(track=generalAudience)=>generalLevels().filter(l=>(window.JP_GENERAL_SCENES_V87[l]||[]).some(e=>!e.audiences?.length||e.audiences.includes(generalCurriculum.defaultAudience)||e.audiences.includes(track)));
  function generalAudiencePicker(){
    const options=generalAudiences();
    return options.length>1?`<div class="career-topic-picker"><label for="generalAudience">依使用情境選擇</label><select id="generalAudience" data-general-audience>${options.map(k=>`<option value="${escapeHTML(k)}" ${k===generalAudience?'selected':''}>${escapeHTML(k==='student'?'學生':k==='business'?'社會人士':generalCurriculum.audiences[k])}</option>`).join('')}</select></div>`:'';
  }
  const CAREER_LEVELS={basic:['初級','基本單字・簡短會話'],middle:['中級','日常工作・實務會話'],advanced:['上級','專業表達・進階敬語'],pro:['專業人才培訓','進階情境實戰']};
  const LEVEL_LABEL=(k,job=profile?.job,track=generalAudience)=>(job==='general'?(track==='student'?(k==='pro'?'留學實戰':null):generalCurriculum.levelLabels?.[k]):null)||CAREER_LEVELS[k]?.[0]||'全部';
  const generalTrackCopy={basic:'從自我介紹、問路與校園生活開始。',middle:'練習確認作業、與同學協作，以及處理生活上的變動。',advanced:'練習和老師討論、解釋資料、在發表時回應追問。',pro:'練習面試、實習與研究場合，釐清條件、協調下一步。'};
  const courseTitle=(c)=>c===CAREERS.general?(generalAudience==='student'?'學生會話・留學日語':c.title):c.title;
  const courseDesc=(c)=>c===CAREERS.general&&generalAudience==='student'?'校園生活・日本留學・發表與實習':c.desc;
  let profile=null, profileDraft=null;
  try { const x=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null'); if(x&&typeof x.name==='string'&&['female','male','unspecified'].includes(x.gender)){if(isSelectableCareer(x.job))profile=x;else if(x.job==='sales'||x.job==='general')profileDraft={...x,job:'',level:CAREER_LEVELS[x.level]?x.level:'basic'};} } catch(_){}
  if(profile&&(!CAREER_LEVELS[profile.level]||(profile.job==='general'&&!generalTrackLevels().includes(profile.level)))) profile.level='basic';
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
  // The General vocabulary band is a teaching sequence, not a minimum filter.
  // Keep source IDs, original lesson membership and reward keys unchanged.
  const generalDeferredBasic=new Set(['残業','待ち合わせ','北口','片道','往復','券売機','枚数','窓口','合わせて','一人分','何番線','チャージ','受け取り番号','身分証','表記','領収書','折り返し','席を外す','相席','終電','通路側','始発','各駅停車']);
  const beginnerWordTier=(job,e)=>e.level==='basic'?window.CTFE_BEGINNER_VOCAB_TIERS?.[job]?.[[e.jp,e.reading,(e.audiences||[]).join(',')].join('|')]:undefined;
  const teachingWordBand=(job,e)=>e.level==='basic'&&((job==='general'&&generalDeferredBasic.has(e.jp))||beginnerWordTier(job,e)==='middle')?'middle':e.level;
  const generalVocabularyBand=e=>teachingWordBand('general',e);
  const careerPool=(c,k,level=careerLevel)=>{
    const length=e=>Array.from(e.jp.replace(/[、。！？?!\s]/g,'')).length;
    const words=k==='words';
    const job=c===CAREERS.general?'general':c===CAREERS.office?'office':'industrial';
    const band=e=>words?teachingWordBand(job,e):e.level;
    const pool=c[k].filter(e=>(words?(level==='all'||band(e)===level):meetsCareerFloor(e.level,level))&&(c!==CAREERS.general||generalAudienceMatch(e))).sort((a,b)=>careerRanks.indexOf(band(a))-careerRanks.indexOf(band(b))||(a.level==='basic'&&c!==CAREERS.general?length(a)-length(b):0));
    return c===CAREERS.general&&generalAudience==='business'&&k==='phrases'?pool.map(e=>e.sceneId==='jp-not-this-souvenir'||upperGeneralScene(e.sceneId)?beginnerDialogueTurn({id:e.sceneId,level:e.level},e):e):pool;
  };
  const hasScenarioTraining=level=>profile?.job==='general'?isUpperLevel(level):['advanced','pro'].some(k=>meetsCareerFloor(k,level));
  const hasGeneralSpeaking=level=>generalBusiness()&&careerRanks.includes(level);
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
      ${hasGeneralSpeaking(level)?careerTrainingLink('口說練習','先聽，再自己開口回答','interp',scope):''}
      ${hasScenarioTraining(level)?(hasGeneralSpeaking(level)?'':careerTrainingLink(profile.job==='general'?'口說練習':'口譯練習','每組最多 10 題','interp',scope)):careerTrainingLink(profile.job==='general'?'會話與單字測驗':'職業日語測驗','每組 10 題','quiz',scope)}
    </div>`;
  }
  function careerProfileHTML(){
    const c=profile&&CAREERS[profile.job];
    return `<section class="career-home"><div><small>MY JAPANESE · 我的學習</small><h2>${profile?`${escapeHTML(profile.name)}，您好！`:'設定我的學習'}</h2><p>${c?`目前課程：${courseTitle(c)}｜${CAREER_FLOOR_LABEL(profile.level)}｜${courseDesc(c)}`:'選擇想學的日語課程。'}</p></div><button class="button secondary small" type="button" data-action="edit-profile">${profile?'變更設定':'開始設定'}</button><button class="button primary" type="button" data-action="career-from-home" data-tab="phrases">${c?courseTitle(c):'職業日語'} →</button><button class="button secondary small" type="button" data-action="jump-to-radio">收聽日語廣播</button></section>`;
  }
  let profileReturnFocus=null;
  const profileCourseOptions=()=>[
    ...(GENERAL_COURSE_ENABLED&&generalAudiences().length?[['general','一般課程','日常生活、旅行、校園與留學']]:[]),
    ...(availableCareers.some(([job])=>job!=='general')?[['professional','專業職課程','依職務學習工作日語']]:[])
  ];
  function profileCourseSelection(kind,job,track){
    if(kind==='general'&&isSelectableCareer('general')&&generalAudiences().includes(track))return {job:'general',track};
    if(kind==='professional'&&job!=='general'&&isSelectableCareer(job))return {job,track:null};
    return null;
  }
  function openProfile(first=false){
    const x=profile||profileDraft||{name:'',gender:'unspecified',job:'',level:'basic'};
    const types=profileCourseOptions(), active=types.length===1?types[0][0]:x.job==='general'?'general':x.job?'professional':'';
    const tracks=generalAudiences(), activeTrack=x.job==='general'?generalAudience:tracks.length===1?tracks[0]:'';
    const option=(group,k,label,desc,checked)=>`<label class="career-option"><input type="radio" name="${group}" value="${escapeHTML(k)}" ${checked?'checked':''} required><span><strong>${escapeHTML(label)}</strong><small>${escapeHTML(desc)}</small></span></label>`;
    const trigger=document.activeElement;
    profileReturnFocus=trigger instanceof HTMLElement&&trigger!==document.body&&trigger.isConnected?trigger:null;
    modalRoot.innerHTML=`<div class="modal-backdrop career-profile-backdrop">
      <section class="modal career-profile" role="dialog" aria-modal="true" aria-labelledby="careerProfileTitle" data-modal-panel>
        <div class="career-profile-hero"><small>CTFE Japanese e-Learning</small><h2 id="careerProfileTitle" tabindex="-1">${first?'開始我的日語學習':'我的學習設定'}</h2>
          <p>${profileDraft&&!profile?'請重新選擇課程。您的暱稱與日語程度已保留。':'先選課程，再選學習對象或職務。'}</p>
        </div>
        <form id="careerProfileForm" class="modal-body">
          <fieldset><legend>1. 選擇課程類型</legend><div class="career-options">${types.map(([k,title,desc])=>option('course-kind',k,title,desc,active===k)).join('')}</div></fieldset>
          <fieldset id="generalProfileTracks" hidden disabled><legend>2. 選擇學習對象</legend><div class="career-options">${tracks.map(k=>option('general-track',k,k==='student'?'學生':'社會人士',k==='student'?'校園、留學與實習會話':'日常生活、旅行與一般應對',activeTrack===k)).join('')}</div></fieldset>
          <fieldset id="professionalProfileRoles" hidden disabled><legend>2. 選擇職務</legend><div class="career-options">${availableCareers.filter(([job])=>job!=='general').map(([k,c])=>option('job',k,c.title,c.desc,x.job===k)).join('')}</div></fieldset>
          <p class="career-note course-profile-choice" id="careerProfileChoice" role="status"></p>
          <fieldset id="careerProfileLevels" hidden disabled><legend>日語程度</legend><div class="career-options">${Object.entries(CAREER_LEVELS).map(([k,v])=>`<label class="career-option" data-profile-level="${k}"><input type="radio" name="level" value="${k}" ${x.level===k?'checked':''} required><span><strong>${v[0]}</strong><small>${v[1]}</small></span></label>`).join('')}</div></fieldset>
          <div class="career-profile-identity"><label for="careerName">暱稱</label><input id="careerName" name="nickname" maxlength="32" placeholder="例如 小美、さくら、Amy" value="${escapeHTML(x.name)}" required autocomplete="nickname"></div>
          <fieldset><legend>性別（選填）</legend><div class="career-genders">${[['female','女性'],['male','男性'],['unspecified','不指定']].map(([k,v])=>`<label><input type="radio" name="gender" value="${k}" ${x.gender===k?'checked':''}> ${v}</label>`).join('')}</div></fieldset>
          <p class="career-note">設定只保存在此裝置，可隨時修改。切換課程不會清除學習紀錄。</p>
          <button class="button primary block" type="submit">${first?'開始學習':'儲存設定'}</button><button class="button secondary block modal-close" type="button" data-action="close-modal">${first?'稍後設定':'取消'}</button>
        </form>
      </section>
    </div>`;
    updateProfileLevels();
    document.body.style.overflow='hidden'; $('#app')?.setAttribute('inert','');
    $('#careerProfileTitle',modalRoot)?.focus({preventScroll:true});
  }
  function updateProfileLevels(){
    const form=$('#careerProfileForm');
    if(!form)return;
    const val=name=>form.querySelector(`[name="${name}"]:checked`)?.value;
    const kind=val('course-kind');
    const tracks=$('#generalProfileTracks',form), roles=$('#professionalProfileRoles',form), levels=$('#careerProfileLevels',form);
    tracks.disabled=tracks.hidden=kind!=='general';
    roles.disabled=roles.hidden=kind!=='professional';
    const selected=profileCourseSelection(kind,val('job'),val('general-track'));
    levels.disabled=levels.hidden=!selected;
    const summary=$('#careerProfileChoice',form);
    if(summary)summary.textContent=kind==='general'
      ?selected?'已選：一般課程 › '+(selected.track==='student'?'學生':'社會人士'):'請選擇社會人士或學生。'
      :kind==='professional'?selected?'已選：專業職課程 › '+CAREERS[selected.job].title:'請選擇職務。':'請先選擇課程類型。';
    if(!selected)return;
    const {job,track}=selected, general=job==='general';
    const descriptions={
      industrial:{advanced:'設備異常回報・試運轉結果說明',pro:'設備異常回報・復機說明・與日本原廠溝通'},
      office:{advanced:'商務敬語・會議與對外聯繫',pro:'日文秘書・商務口譯'},
      general:{basic:'問路、購物與點餐',middle:'旅行、預約與臨時變更',advanced:'比較日常與禮貌說法・確認細節',pro:'確認條件、提出備案與轉達'}
    };
    const levelOK=k=>!general||generalTrackLevels(track).includes(k);
    const available=[...form.querySelectorAll('[data-profile-level]')].filter(label=>levelOK(label.dataset.profileLevel));
    for(const label of form.querySelectorAll('[data-profile-level]')){
      const input=label.querySelector('input');
      label.hidden=input.disabled=!levelOK(input.value);
      label.querySelector('strong').textContent=LEVEL_LABEL(input.value,job,track);
      label.querySelector('small').textContent=(general&&track==='student'?generalTrackCopy[input.value]:descriptions[job]?.[input.value])||CAREER_LEVELS[input.value][1];
    }
    if(!available.some(label=>label.querySelector('input').checked)){
      const first=available[0]?.querySelector('input');
      if(first)first.checked=true;
    }
  }
  function generalUsageNote(entry, fromSituation=false){
    return window.CTFE_GENERAL_USAGE_V184?.[entry.jp] || (fromSituation?entry.situation?.note:'') || '';
  }
  function generalUsageHTML(text){
    return text?`<p class="general-vocab-usage"><strong>用法</strong> ${escapeHTML(text)}</p>`:'';
  }
  // Share existing explanations across views only when the word and reading match.
  function wordUsage(entry,{job=profile?.job,courseWord=false,fromSituation=false}={}){
    if(!state.settings.showChinese||!entry?.jp)return '';
    const reading=entry.reading||entry.kana||entry.sound||'';
    const key=entry.jp+'|'+reading;
    const pro=window.CTFE_PROFESSIONAL_USAGE_V193?.[job]?.[key];
    const general=(courseWord&&job==='general')||(!!reading&&(window.JP_GENERAL_V87?.words||[]).some(row=>row.jp===entry.jp&&row.reading===reading));
    // A themed card keeps its own use note and example instead of an unrelated shared example.
    const ownUsage=fromSituation?entry.usageNote:'';
    if(ownUsage)return generalUsageHTML(ownUsage);
    const note=pro||(general?generalUsageNote(entry):'')||(fromSituation?entry.situation?.note:'')||'';
    if(!note)return '';
    const sample=pro?window.CTFE_WORD_USAGE_AUDIO_V194?.[job]?.[key]:general?window.CTFE_WORD_USAGE_AUDIO_V194?.general?.[entry.jp]:'';
    return generalUsageHTML(note)+(sample?`<p class="general-vocab-use-example" lang="ja">${escapeHTML(sample)}</p>${applicationAudio(sample,'聽用法例句')}`:'');
  }
  function careerItem(e,i,isWord){
    const glossary=e.tokens?.length?e.tokens:e.gloss;
    return `<article class="career-item"><small class="career-number">${String(i+1).padStart(2,'0')}</small><div><div class="career-item-head"><strong lang="ja">${learnerText(e)}</strong>${isWord?careerWordAudio(e):''}</div>${careerLevel!=='pro'&&e.level?`<small class="career-note"> ${LEVEL_LABEL(e.level)}</small>`:''}${state.settings.showRomajiHelp?`<small class="example-romaji">${escapeHTML(e.romaji)}</small>`:''}${renderZhuyinCue(e,isWord)}${state.settings.showChinese?`<p>${escapeHTML(e.zh)}</p>${e.note?`<small class="career-note">${escapeHTML(e.note)}</small>`:''}${isWord?wordUsage(e,{courseWord:true}):''}`:''}${isWord?(e.exampleJp?`<details class="application-details general-word-example"><summary>看例句</summary><p lang="ja">${learnerText({jp:e.exampleJp,reading:e.exampleReading,romaji:e.exampleRomaji,level:e.level},true)}</p>${applicationAudio(e.exampleJp,'聽例句')}${state.settings.showChinese?`<p>${escapeHTML(e.exampleZh)}</p>`:''}</details>`:''):applicationAudio(e.jp)}${!isWord&&glossary?.length?`<details class="application-details"><summary>單字解析</summary>${applicationTokens(glossary)}</details>`:""}</div></article>`;
  }
  // An isolated kana string is not a verified Japanese pronunciation model:
  // device voices can read the right morae with the wrong pitch or segmentation.
  // Until a word has vetted audio, only offer an explicitly labelled full example.
  function headwordListeningExample(entry){
    const head=String(entry?.jp||'').trim();
    if(!head)return '';
    if(/[。！？!?]$/u.test(head)&&head.length>=5)return head;
    const containsOwnWord=(value)=>{
      const text=typeof value==='string'?value.trim():'';
      if(!text||text.length<=head.length||!/[。！？!?]$/u.test(text))return false;
      let i=text.indexOf(head);
      while(i>=0){
        const before=text[i-1]||'',after=text[i+head.length]||'';
        const left=i===0||/[「『（、。！？!?：:・ 　]/u.test(before)||(
          head.length>=2&&/[はがをにでともやのへから]/u.test(before)
        );
        const right=/[」』）、。！？!? 　はがをにでともやのへか]/u.test(after);
        if(left&&right)return true;
        i=text.indexOf(head,i+head.length);
      }
      return false;
    };
    const reading=entry.reading||entry.kana||entry.sound||'';
    const key=head+'|'+reading;
    const usage=window.CTFE_WORD_USAGE_AUDIO_V194;
    const exactGeneral=!!reading&&(window.JP_GENERAL_V87?.words||[]).some(row=>row.jp===head&&row.reading===reading);
    return [entry.exampleJp,entry.example?.jp,entry.examples?.[0]?.ja,
      usage?.[profile?.job]?.[key],exactGeneral?usage?.general?.[head]:'',
      ...(entry.shortSentences||[]).map(row=>row?.jp)].find(containsOwnWord)||'';
  }
  function careerWordAudio(entry){
    const example=headwordListeningExample(entry);
    if(!example)return entry?.jp?'<small class="career-note career-word-audio-status">單字音訊待確認</small>':'';
    return `<button type="button" class="audio-button secondary small career-word-audio" lang="zh-Hant" data-action="speak-headword-example" data-text="${escapeHTML(example)}" aria-label="聽例句：${escapeHTML(entry.jp)}"><span aria-hidden="true">🔊</span> 聽例句</button>`;
  }
  function masteryList(job,kind){return Array.isArray(state.extraMastery?.career?.[job]?.[kind])?state.extraMastery.career[job][kind]:[];}
  function recordExtraMastery(job,kind,key){
    const m=state.extraMastery||(state.extraMastery={career:{},particles:[]});
    const list=job?(m.career[job] ||= {}, m.career[job][kind] ||= []):m.particles;
    if(list.includes(key))return;
    const prior=gachaCoinBalance(state.toolCollection);
    list.push(key);saveState();checkMilestoneReward(true,prior);
  }
  function courseSituations(level,allowedContexts=null){
    if(generalAudience==='student'){
      const scenes=window.JP_GENERAL_SCENES_V87[level]||[];
      return (window.CTFE_STUDENT_QUIZ||[]).filter(q=>q.level===level).flatMap((original, index)=>{
        const q={...original,...window.CTFE_STUDENT_QUIZ_REVIEW_V184?.[original.id]};
        const scene=scenes.find(x=>x.id===q.sceneId);
        const turns=scene?.turns.map(t=>t.ref).filter(Boolean);
        if(!turns?.length)return [];
        return [{scenario:true,context:'校園聽力｜情境 '+String(index+1).padStart(2,'0'),prompt:q.prompt,turns,kind:'scenario',e:{jp:turns[0],zh:q.choices[q.answerIndex],note:q.explanation},options:shuffle([...q.choices])}];
      });
    }
    const dialogueBank=window.CTFE_GENERAL_QUIZ_DIALOGUES_V158?.[level]||{};
    return (window.CTFE_GENERAL_QUIZ?.[level]||[]).filter(row=>!allowedContexts||allowedContexts.includes(row[0])).map(row=>{
      const [oldContext,oldRight,oldA,oldB,oldNote]=row;
      const dialogue=dialogueBank[oldContext];
      const [context,turns,prompt,right,a,b,note]=dialogue||[oldContext,null,'這時該怎麼回答？',oldRight,oldA,oldB,oldNote];
      return {scenario:true,context,prompt,kind:'scenario',...(turns?{turns,dialogueQuiz:true}:{}),e:{jp:right,zh:right,note},options:shuffle([right,a,b])};
    });
  }
  function generalNoticeSituations(level){
    return (window.CTFE_GENERAL_NOTICES_V148?.[level]||[]).map(row=>({
      scenario:true, notice:row.source, context:row.context, prompt:row.prompt, kind:'scenario',
      e:{jp:row.choices[0],zh:row.choices[0],note:row.note}, options:shuffle([...row.choices])
    }));
  }
  const upperLifeQuizScenes={"advanced":["對方說「結論は持ち帰って検討します」。你要整理會議紀錄，不能把尚未決定的事寫成已通過。","活動場地原定星期一確認，但你是星期二才能回覆。你想請對方先保留，不把保留當成正式預訂。","訪客說「午後はオンラインなら参加できます」。你想保留原本下午時間，調整參加方式。","旅館提出改到附近的分館，房價相同。你想確認分館也包含早餐，不是在問費用。","你替朋友約了看房，但仲介問能否直接把朋友的電話交給房東。你還沒獲得朋友同意。","兩家店的估價相同。甲店含送貨，乙店需另付；你只想確認乙店另收多少。","活動取消，主辦方說可以保留下次入場資格，也能退款。你只想問退款會不會扣手續費。","你想撤回第一版申請，保留審查中的第二版，不想讓窗口把兩份都取消。","店家願意換貨，但替代品下週才到。你本週需要，只想問能否退差額後改拿現有的便宜款。"],"pro":["颱風打亂旅行。飯店說可退住宿費，但代訂的接駁車要另查。要寫訊息給同行者，不能把兩筆都說成已確定退款。","你可以先代墊報名費，但只負擔已經同意的人數。如果有人臨時加入，需要另外收款。","同一筆刷卡看起來被扣了兩次，其中一筆仍是暫時授權。你要請客服先查，不要先要求把兩筆都退款。","場地臨時不能用。新場地稍遠，但容量一樣；另一個近場地裝不下已報名的人。你要先確保所有人能參加，再另行提供交通資訊。","房東口頭同意下週修繕，還沒給日期，你也無法每天都在家。你希望約好時間後才讓師傅來。","聯絡人提出把寄送地址改成公司，寄件方卻回覆「発送手配済み」。你想問包裹究竟已交寄，還是只做好寄送資料。","你代表讀書會和店家商量。可以承諾現場至少十人，但超過十人須等報名截止後再確定，對方先問能不能準備十五份。"]};
  const upperLifeQuizWords={"advanced":["候補日","都合","受付","到着便","到着口","食事制限","飲食店","集合時間","運転見合わせ","経由","領収書","予約名義","確認メール","降車場所","立ち寄る","残高","荷物預かり","引換券","見どころ","街並み","原材料","調理器具","取り分ける","目安","具材","雨天","路線図","内訳","仮押さえ","見積もり","割引対象","代替案","取り下げ","再発行"],"pro":["段差","手配","有効","差額","代替案","照会番号","配送先","合流","撮影","掲示物","途中退席","短時間","振替","訂正","案内係","取消料","負担","掲載","発送","必着","期限","立て替え","一部返金","精算","自己負担","追加費用"]};
  const hasUpperLifeQuiz=(job,track,level)=>job==='general'&&track==='business'&&Object.hasOwn(upperLifeQuizScenes,level);
  function startCareerQuiz(requestedScope){
    if(!profile)return;
    const c=CAREERS[profile.job];
    const make=(xs,n,kind)=>{const seen=new Set(masteryList(profile.job,kind));return shuffle([...new Map(xs.map(e=>[e.jp,e])).values()]).sort((a,b)=>Number(seen.has(a.originalRewardJp||a.jp))-Number(seen.has(b.originalRewardJp||b.jp))).slice(0,n).map(e=>{let listen=visibleTranslationMatch(e.jp,e.zh);
      let options=quizMeaningOptions(xs,e,x=>x.zh,x=>x.jp,listen);
      if(profile.job==='general'&&!listen&&generalUniqueHanCue(e.jp,e.zh,options)){
        listen=true;
        options=quizMeaningOptions(xs,e,x=>x.zh,x=>x.jp,true);
      }
      return {e,kind,listen,options};});};
    const target=careerLevel;
    const quizItems=kind=>careerPool(c,kind).filter(e=>target==='all'||((kind==='words'?teachingWordBand(profile.job,e):e.level)===target&&!(kind==='words'&&target==='basic'&&beginnerWordTier(profile.job,e)==='hear')));
    const professionalScenarios=target!=='basic'?[]:profile.job==='office'?(window.CTFE_OFFICE_BASIC_QUIZ||[]):profile.job==='industrial'?(window.CTFE_INDUSTRIAL_BASIC_SCENARIOS||[]):[];
    const upper=hasUpperLifeQuiz(profile.job,generalAudience,target);
    const lifeOnly=upper&&requestedScope!=='mixed';
    const situations=profile.job==='general'?courseSituations(target,lifeOnly?upperLifeQuizScenes[target]:null):professionalScenarios.map(([context,right,a,b,note])=>({scenario:true,context,prompt:'這時該怎麼說？',kind:'scenario',e:{jp:right,zh:right,note},options:shuffle([right,a,b])}));
    const n=Math.min(profile.job==='general'&&generalAudience==='business'?5:4,situations.length);
    const notice=profile.job==='general'&&generalAudience==='business'&&n>0?shuffle(generalNoticeSituations(target)).slice(0,1):[];
    const words=Math.ceil((10-n)/2);
    const orderedSituations=shuffle(situations);
    const selectedSituations=orderedSituations.slice(0,n-notice.length);
    if(profile.job==='general'&&generalAudience==='business'&&selectedSituations.length&&!selectedSituations.some(x=>x.dialogueQuiz)){
      const dialogue=orderedSituations.find(x=>x.dialogueQuiz);
      if(dialogue)selectedSituations[selectedSituations.length-1]=dialogue;
    }
    const wordPool=lifeOnly?quizItems('words').filter(e=>upperLifeQuizWords[target].includes(e.jp)):quizItems('words');
    const phrasePool=lifeOnly?quizItems('phrases').filter(e=>e.topic==='daily-application'||upperGeneralScene(e.sceneId)):quizItems('phrases');
    careerQuiz={qs:shuffle([...notice,...selectedSituations,...make(wordPool,words,"words"),...make(phrasePool,10-n-words,"phrases")]),i:0,correct:0,selected:null,...(lifeOnly?{scope:'life'}:{})}; careerTab='quiz'; renderCareer();
  }
  function careerResultMistakes(q){
    const wrong=generalBusiness()?q.mistakes||[]:[];
    if(!wrong.length)return '';
    return '<details class="application-details"><summary>看這次答錯的 '+wrong.length+' 題</summary><p>這份檢討只在本次結果保留。</p><ol class="career-items">'+wrong.map(({i,selected})=>{
      const item=q.qs[i];
      return '<li class="career-item"><div>'+(item.scenario?'<p>'+escapeHTML(item.context)+'</p>'+(item.notice?'<p lang="ja">'+escapeHTML(item.notice)+'</p>':'')+(item.turns?'<p lang="ja">'+item.turns.map(escapeHTML).join('<br>')+'</p>':'')+'<strong>'+escapeHTML(item.prompt)+'</strong>':'<strong lang="ja">'+learnerText(item.e,true)+'</strong>')+'<p>你的答案：'+escapeHTML(item.options[selected])+'</p><p>正確答案：'+escapeHTML(item.e.zh)+'</p>'+(item.e.note?'<p>'+escapeHTML(item.e.note)+'</p>':'')+'</div></li>';
    }).join('')+'</ol></details>';
  }
  function renderCareerQuiz(){
    const q=careerQuiz;
    const upper=hasUpperLifeQuiz(profile.job,generalAudience,careerLevel);
    if(!q&&upper)return `<div class="career-quiz"><h2>${LEVEL_LABEL(careerLevel)}｜日常生活測驗（10 題）</h2><p>先考日常會用到的單字、會話、告示和情境。對話題請先聽，聽不清楚再看逐字稿。</p><p>本程度首次答對 8 題以上，可獲得 300 枚扭蛋幣。兩種測驗共用同一份獎勵。</p><button class="button primary" data-action="career-quiz-start" data-quiz-scope="life">開始日常測驗</button><details class="application-details"><summary>選修｜含工作情境的混合測驗</summary><p>練習出差、接待與工作聯絡時，可以做原來的混合測驗。每次仍是 10 題。</p><button class="button secondary" data-action="career-quiz-start" data-quiz-scope="mixed">開始混合測驗</button></details></div>`;
    if(!q)return `<div class="career-quiz"><h2>${LEVEL_LABEL(careerLevel)}｜10 題${profile.job==='general'?'一般會話':'職業日語'}測驗</h2><p>本測驗只出${careerLevel==='all'?'各程度混合題':'「'+LEVEL_LABEL(careerLevel)+'」的題目'}。${(profile.job==='general'||(profile.job==='office'&&careerLevel==='basic'&&window.CTFE_OFFICE_BASIC_QUIZ?.length))?((profile.job==='general'&&generalAudience==='business'&&window.CTFE_GENERAL_QUIZ_DIALOGUES_V158?.[careerLevel])?'有單字、會話、告示和對話情境。遇到對話題，請先聽完兩句，聽不清楚再打開逐字稿。':'單字、會話與情境混合出題。有聽力題時，請先聽再回答。'):'5 題單字＋5 題會話。部分題目先聽日語再作答。'}</p><p>本程度首次答對 8 題以上，可獲得 300 枚扭蛋幣。</p><button class="button primary" data-action="career-quiz-start">開始測驗</button></div>`;
    if(q.i>=q.qs.length)return `<div class="career-quiz"><h2>測驗完成</h2><div class="particle-score">${q.correct} / ${q.qs.length}</div>${cheerResult(q,q.correct,q.qs.length)}<p>${q.correct>=8?'合格！':'再複習一次。'}</p>${careerResultMistakes(q)}<button class="button primary" data-action="career-quiz-start"${upper?` data-quiz-scope="${q.scope||'mixed'}"`:''}>再測一次</button> <button class="button secondary" data-action="open-toolbox">查看工具箱</button><p class="career-note">答對的新題目已計入學習點數。</p></div>`;
    const item=q.qs[q.i];
    return `<div class="career-quiz"><small>第 ${q.i+1} / ${q.qs.length} 題${upper?(q.scope==='life'?'｜日常生活':'｜混合（含工作）'):''}</small>${item.scenario?`<p class="career-note">${escapeHTML(item.context)}</p>${item.notice?`<div class="career-item career-quiz-notice"><div><small>日文告示・通知</small><p lang="ja">${escapeHTML(item.notice)}</p></div></div>`:''}<h2>${escapeHTML(item.prompt)}</h2>${item.turns?`<div class="career-quiz-options" aria-label="依順序聽對話">${item.turns.map((jp,i)=>applicationAudio(jp,'第 '+(i+1)+' 句')).join('')}</div><details class="application-details"><summary>無法播放？查看日文逐字稿</summary><ol lang="ja">${item.turns.map(jp=>'<li>'+escapeHTML(jp)+'</li>').join('')}</ol></details>`:''}`:item.listen?quizListeningPrompt(item.e):`<h2 lang="ja">${learnerText(item.e,true)}</h2>${item.kind==='phrases'?applicationAudio(item.e.jp):''}`}<div class="career-quiz-options">${item.options.map((opt,i)=>`<button class="button secondary ${q.selected!==null&&opt===item.e.zh?'career-correct':q.selected===i?'career-wrong':''}" type="button" data-action="career-quiz-answer" data-option="${i}" ${q.selected!==null?'disabled':''}>${escapeHTML(opt)}</button>`).join('')}</div>${q.selected!==null?`<p role="status">${item.options[q.selected]===item.e.zh?'答對了！':'正確答案：'+escapeHTML(item.e.zh)}</p> ${item.scenario?'':`<p><span lang="ja">${learnerText(item.e,true)}</span>｜${escapeHTML(item.e.zh)}</p>`}<p>${escapeHTML(item.e.note)}</p><button class="button primary" data-action="career-quiz-next">下一題 →</button>`:''}</div>`;
  }
  let interpMode='zh-ja', interpSession=null, interpGroupsDone=new Set();
  const interpPool=()=>[...new Map(careerPool(CAREERS[profile.job],'phrases').filter(x=>profile.job==='general'?x.level===careerLevel:['advanced','pro'].includes(x.level)).map(x=>[x.jp,x])).values()];
  function startInterp(){
    const pool=interpPool();
    let available=pool.filter(e=>!interpGroupsDone.has(e.jp));
    if(!available.length){interpGroupsDone.clear();available=pool;}
    interpSession={items:shuffle([...available]).slice(0,10),i:0,revealed:false,known:0,missed:[]};
    renderCareer();
  }
  const generalSpeakingScenes={
    basic:{
      title:'約在車站，還要問幾點',
      scene:'你和剛認識的人約見面。你聽到了地點，卻沒聽到時間。',
      incoming:'駅の前で会いましょう。',
      goal:'用一句短日文問：幾點見面？',
      samples:['何時ですか？','何時に会いますか？'],
      check:'有問到時間就好。只回答「はい」，還是不知道幾點見面。'
    },
    middle:{
      title:'集合改到另一個出口',
      scene:'你在日本旅行。導遊原本約下午三點集合，現在傳來新的通知。',
      incoming:'集合場所は東口に変わりました。時間は同じです。',
      goal:'把新的集合地點和原本的時間一起確認。',
      samples:['3時に東口ですね？','3時に東口でいいですか？'],
      check:'說到「東口」和「下午三點」。時間沒改，也別把東口說成西口。'
    },
    advanced:{
      title:'去日本拜訪，要到哪裡報到？',
      scene:'你從台灣到日本出差。對方來電告訴你報到地點，也提到原本的時間。',
      incoming:'受付は2階です。15時の予定はそのままです。',
      goal:'回覆對方：你會在幾點、到哪裡報到？',
      samples:['では、15時に2階の受付に伺います。','15時に2階の受付に行きます。'],
      plain:'15時に2階の受付に行くね。',
      check:'說清楚「下午三點」和「二樓櫃台」，不用問要不要改時間。「行きます」也可以；第一次拜訪，用「伺います」更客氣。'
    },
    pro:{
      title:'地點確定了，時間還沒定',
      scene:'到日本拜訪時，你問能不能改約下午三點半。聽完對方的回覆，再接話。',
      incoming:'15時半ですね。担当に確認します。場所は1階のロビーです。',
      goal:'確認去哪裡，並讓對方知道你會等時間確認。',
      samples:['1階のロビーですね。時間のご連絡、お待ちしています。'],
      check:'一樓大廳已確定，三點半還在等確認。如果答「では、15時半に伺います」，聽起來就像時間已經定了。'
    }
  };
  const canUseGeneralSpeaking=()=>viewState.route.name==='career'&&careerTab==='interp'&&hasGeneralSpeaking(careerLevel);
  const generalSpeakingRevealButton=()=>'<button class="button primary block" type="button" data-action="general-speak-reveal">說完了，看參考說法</button>';
  function generalSpeakingAnswer(e){
    return `<div class="interp-answer"><h3 id="generalSpeakingAnswer" tabindex="-1">參考說法</h3>
      <ul>${e.samples.map(jp=>'<li lang="ja">'+escapeHTML(jp)+'</li>').join('')}</ul>${applicationAudio(e.samples[0],'聽參考說法')}
      <p>${escapeHTML(e.check)}</p>${e.plain?`<p>跟熟人說同一件事：<span lang="ja">${escapeHTML(e.plain)}</span></p>`:''}
      <p class="career-note">意思說清楚就好，不用跟範例一模一樣。</p>
      <button class="button secondary" type="button" data-action="general-speak-reset">再說一次</button></div>`;
  }
  function renderGeneralSpeaking(){
    const e=generalSpeakingScenes[careerLevel];
    return `<section class="career-quiz interp-panel" aria-labelledby="generalSpeakingTitle"><small>${LEVEL_LABEL(careerLevel)}｜1 個情境</small><h2 id="generalSpeakingTitle">先聽，再開口</h2>
      <h3>${escapeHTML(e.title)}</h3><p>${escapeHTML(e.scene)}</p>
      ${applicationAudio(e.incoming,'聽對方怎麼說')}
      <details class="application-details"><summary>看對方說的日文</summary><p lang="ja">${escapeHTML(e.incoming)}</p></details>
      <p><strong>輪到你：</strong>${escapeHTML(e.goal)}</p>
      <p class="career-note">直接開口說，不錄音、不計分。</p>
      <div data-general-speaking-answer>${generalSpeakingRevealButton()}</div></section>`;
  }
  function handleGeneralSpeaking(action,button){
    if(!canUseGeneralSpeaking())return;
    const slot=button.closest('[data-general-speaking-answer]');
    if(!slot)return;
    if(action==='general-speak-reveal'){
      slot.innerHTML=generalSpeakingAnswer(generalSpeakingScenes[careerLevel]);
      slot.querySelector('#generalSpeakingAnswer')?.focus();
    } else {
      slot.innerHTML=generalSpeakingRevealButton();
      slot.querySelector('button')?.focus();
    }
  }
  function renderInterp(){
    if(!hasGeneralSpeaking(careerLevel))return renderInterpLegacy();
    const speaking=renderGeneralSpeaking();
    return hasScenarioTraining(careerLevel)?speaking+`<details class="application-details"${interpSession?' open':''}><summary>中日口頭翻譯・原有練習</summary>${renderInterpLegacy()}</details>`:speaking;
  }
  function renderInterpLegacy(){
    const q=interpSession;
    const modes=`<div class="career-levels interp-modes">${[['zh-ja','中文 → 日語'],['ja-zh','日語 → 中文']].map(([k,v])=>`<button type="button" class="button ${interpMode===k?'primary':'secondary'}" data-action="interp-mode" data-mode="${k}" aria-pressed="${interpMode===k}">${v}</button>`).join('')}</div>`;
    let body='';
    if(!q)body=`<p>${profile.job==='general'?LEVEL_LABEL(careerLevel):careerLevel==='pro'?'專業人才培訓':'上級與專業人才培訓'}共有 ${interpPool().length} 句可練習，每組最多 10 題。先口頭翻譯，再查看參考答案；意思相同的自然說法也可以。</p><button class="button primary block" data-action="interp-start">${profile.job==='general'?'開始口說練習':'開始口譯練習'}</button>`;
    else if(q.i>=q.items.length)body=`<h2>練習完成</h2><p class="particle-score">${q.known} / ${q.items.length}</p>${cheerResult(q,q.known,q.items.length)}<p>已理解 ${q.known} 題・需複習 ${q.missed.length} 題</p>${q.missed.length?'<button class="button primary block" data-action="interp-retry">只複習不熟悉的題目</button>':''}<button class="button secondary block" data-action="interp-start">${interpPool().every(e=>interpGroupsDone.has(e.jp))?'從頭開始練習':'練習下一組'}</button>`;
    else {const e=q.items[q.i];body=`<small>第 ${q.i+1} / ${q.items.length} 題</small><h2 lang="${interpMode==='zh-ja'?'zh-Hant':'ja'}">${interpMode==='zh-ja'?escapeHTML(e.zh):learnerText(e,true)}</h2>${interpMode==='ja-zh'?applicationAudio(e.jp):''}<p class="career-note">先自己說出譯文，不必逐字翻譯。</p>${q.revealed?`<div class="interp-answer"><small>參考答案</small><h3 lang="${interpMode==='zh-ja'?'ja':'zh-Hant'}">${interpMode==='zh-ja'?learnerText(e,true):escapeHTML(e.zh)}</h3>${interpMode==='zh-ja'?applicationAudio(e.jp):''}<p>${escapeHTML(e.reading)}</p><p class="career-note">${escapeHTML(e.note)}</p>${e.tokens?.length?`<details class="application-details"><summary>單字解析</summary>${applicationTokens(e.tokens)}</details>`:''}</div><div class="interp-modes career-levels"><button class="button secondary" data-action="interp-rate" data-known="0">還不熟悉</button><button class="button primary" data-action="interp-rate" data-known="1">我會了</button></div>`:`<button class="button primary block" data-action="interp-reveal">顯示參考答案</button>`}`;}
    return `<section class="career-quiz interp-panel"><small>${escapeHTML(courseTitle(CAREERS[profile.job]))}｜${profile.job==='general'?LEVEL_LABEL(careerLevel):careerLevel==='pro'?'專業人才培訓':'上級・專業人才培訓'}</small><h2>${profile.job==='general'?'中日口說練習':'中日口譯練習'}</h2>${modes}${body}</section>`;
  }
  const generalUnitKey=(level,unit)=>level+'-'+unit.num;
  const generalUnitLabel=(level,unit)=>LEVEL_LABEL(level,'general')+' '+unit.num+'｜'+unit.title;
  const generalUnitWords=new Map();
  for(const level of generalLevels()){
    const index=new Map((window.JP_GENERAL_SCENES_V87[level]||[]).flatMap(scene=>[[scene.id,scene.id],[scene.title,scene.id]]));
    for(const unit of generalCurriculum.paths[level]){
      const ids=new Set([...unit.ids,...(unit.practiceIds||[])]);
      for(const word of CAREERS.general.words.filter(word=>word.level===level&&ids.has(index.get(word.sceneId)||index.get(word.group))))generalUnitWords.set(word,generalUnitKey(level,unit));
    }
  }
  const authoredGeneralUnitWords = new Map(Object.entries(window.CTFE_GENERAL_UNIT_WORDS_V136||{}).map(([level,rows])=>[level+'-生活',new Map(rows.map(row=>[row.jp,row]))]));
  function renderGeneralDailyCaseModule(level){
    const rows=generalBusiness()?[...(window.CTFE_GENERAL_DAILY_CASES_V166?.[level]||[]),...(window.CTFE_GENERAL_DAILY_CASES_V167?.[level]||[])]:null;
    if(!rows?.length)return '';
    const line=(e,label)=>`<p lang="ja">${learnerText({...e,level},true)}</p>${label?applicationAudio(e.jp,label):''}${state.settings.showChinese?`<p>${escapeHTML(e.zh)}</p>`:''}`;
    return `<section class="career-quiz general-path-unit" aria-labelledby="generalDailyCaseTitle" data-general-daily-cases>
      <h3 id="generalDailyCaseTitle">生活實戰｜先聽，再確認</h3>
      <p>先聽對方說什麼，開口回答後再看範例。不錄音、不計分。</p>
      ${rows.map(e=>`<details class="application-details" data-daily-case="${escapeHTML(e.id)}">
        <summary>${escapeHTML(e.title)}</summary><p>${escapeHTML(e.context)}</p>
        ${applicationAudio(e.incoming.jp,'聽對方怎麼說')}
        <details class="application-details"><summary>看對方說的日文</summary>${line(e.incoming)}</details>
        <details class="application-details"><summary>說完了，看參考回覆</summary>
         <p class="career-note">你可以這樣說：</p>${line(e.reply,'聽參考回覆')}
         <p class="career-note">對方接著說：</p>${line(e.ack,'聽對方確認')}
         <p>${escapeHTML(e.note)}</p></details></details>`).join('')}</section>`;
  }
  const generalAdultUpperScope=level=>generalBusiness()&&['advanced','pro'].includes(level);
  function generalAdultUpperTopic(scene){
    return scene.topic==='daily-application'||upperGeneralScene(scene.id)?'upper-life':'upper-work';
  }
  function renderGeneralPath(){
    const choices=generalTrackLevels();
    const level=choices.includes(careerLevel)?careerLevel:choices[0]||'basic';
    const scenes=careerScenes('general',level).filter(scene=>scene.level===level);
    const byId=new Map(scenes.map(scene=>[scene.id,scene]));
    const paths=(generalCurriculum.paths[level]||[]).filter(unit=>!unit.tracks?.length||unit.tracks.includes(generalAudience)).sort((a,b)=>Number(!!b.tracks?.includes('student'))-Number(!!a.tracks?.includes('student')));
    if(level==='basic'&&generalBusiness()){
      const first=paths.findIndex(u=>u.num==='01');
      if(first>=0){
        const unit=paths[first], work=new Set(['tw-work-greeting','tw-after-work']);
        paths[first]={...unit,goal:'先練自我介紹和確認姓名，再練怎麼道別。上班時的招呼放在情境加練。',ids:unit.ids.filter(id=>!work.has(id)),practiceIds:[...(unit.practiceIds||[]),...unit.ids.filter(id=>work.has(id))]};
      }
    }
    const middleAdult=level==='middle'&&generalBusiness();
    if(middleAdult){
      const entrySceneByUnit={'02':'jp-ticket-change','03':'jp-wrong-platform','06':'jp-dish-restriction'};
      for(const [i,unit] of paths.entries()){
        const first=entrySceneByUnit[unit.num];
        if(first&&unit.ids.includes(first))paths[i]={...unit,ids:[first,...unit.ids.filter(id=>id!==first)]};
      }
    }
    const upper=generalAdultUpperScope(level);
    const lifeScenes=upper?scenes.filter(scene=>generalAdultUpperTopic(scene)==='upper-life'):[];
    const lifeIds=new Set(lifeScenes.map(scene=>scene.id));
    if(upper){
      for(const [i,unit] of paths.entries()){
        paths[i]=unit.num==='生活'
          ?{...unit,title:'先練生活會話',goal:'從買東西、鄰里互助到社區活動，練習確認條件、說清楚哪些事還沒定。',ids:lifeScenes.map(scene=>scene.id),practiceIds:[]}
          :{...unit,ids:unit.ids.filter(id=>!lifeIds.has(id)),practiceIds:(unit.practiceIds||[]).filter(id=>!lifeIds.has(id))};
      }
    }
    const pathIds=new Set(paths.flatMap(unit=>[...unit.ids,...(unit.practiceIds||[])]));
    const sceneButton=scene=>`<button class="button secondary" type="button" data-action="general-path-scene" data-scene="${escapeHTML(scene.id)}"><span>${escapeHTML(generalSceneTitle(scene))}</span></button>`;
    const extra=scenes.filter(scene=>!pathIds.has(scene.id));
    const unitCard=unit=>`<article class="career-quiz general-path-unit"><small>單元 ${unit.num}</small><h3>${escapeHTML(unit.title)}</h3><p>${escapeHTML(unit.goal)}</p><div class="general-path-scenes">${unit.ids.map(id=>byId.has(id)?sceneButton(byId.get(id)):'').join('')}</div>${(unit.practiceIds||[]).some(id=>byId.has(id))?`<details class="general-path-practice"><summary>情境加練（${unit.practiceIds.filter(id=>byId.has(id)).length}）</summary><div class="general-path-scenes">${unit.practiceIds.filter(id=>byId.has(id)).map(id=>sceneButton(byId.get(id))).join('')}</div></details>`:''}<button class="button secondary general-path-word-button" type="button" data-action="general-unit-words" data-group="${escapeHTML(generalUnitKey(level,unit))}">複習本單元單字</button></article>`;
    const corePaths=upper?paths.filter(unit=>unit.num==='生活'):middleAdult?paths.filter(unit=>unit.num!=='01'):paths;
    const workPaths=upper?paths.filter(unit=>unit.num!=='生活'):middleAdult?paths.filter(unit=>unit.num==='01'):[];
    return `<section class="career-training general-learning-path"><div class="general-path-heading"><h2>${LEVEL_LABEL(level)}學習路線</h2><p>${generalAudience==='student'?generalTrackCopy[level]:middleAdult?'先練怎麼問能不能改搭早一班車，再練買票、選座位，以及走錯月台時怎麼問。接待或改約可以另外選練。':generalCurriculum.levelCopy?.[level]||(level==='basic'?'從打招呼開始，練到能自己買票、問路、購物和點餐。':'從聯絡接待開始，練到能提出條件、改變計畫和處理旅途中的問題。')}</p><p>${generalAudience==='student'?'先練校園與留學情境，也可選擇共用的生活會話。':'生活、旅行和工作往來的情境都可以練習。可照順序學，也可直接選想練的場景。'}</p></div>${careerTrainingSummary(CAREERS.general,level)}
      ${renderGeneralDailyCaseModule(level)}
      <div class="general-path-grid">${corePaths.map(unitCard).join('')}</div>
      ${upper?`<details class="application-details" data-general-upper-work><summary>工作情境選修｜出差、接待與後續聯絡</summary><p>需要在工作上用日語時，可以再練這些對話。原有場景與練習紀錄都保留。</p><div class="general-path-grid">${workPaths.map(unitCard).join('')}</div>${extra.length?`<div class="general-path-scenes">${extra.map(sceneButton).join('')}</div>`:''}</details>`:middleAdult?`<details class="application-details" data-general-middle-extra><summary>聯絡與接待｜想練再展開</summary><p>需要接待訪客或重新約時間，可以練這個單元。原有對話都保留。</p><div class="general-path-grid">${workPaths.map(unitCard).join('')}</div></details>`+(extra.length?`<section><h3>其他情境</h3><div class="general-path-scenes">${extra.map(sceneButton).join('')}</div></section>`: ''):extra.length?`<section><h3>其他情境</h3><div class="general-path-scenes">${extra.map(sceneButton).join('')}</div></section>`:''}
      <div class="general-path-review"><h3>練完了嗎？</h3><button class="button primary" data-action="career-tab" data-tab="quiz">做 ${LEVEL_LABEL(level)}${upper?'日常':''} 10 題測驗</button></div>
      </section>`;
  }
  let dialogueIndex=null, generalDialogueTopic='all';
  const generalDialogueRepairs=()=>window.CTFE_GENERAL_DIALOGUE_REPAIRS_V159||{};
  function renderDialogueRepair(scene){
    if(!generalBusiness())return '';
    const variant=generalDialogueRepairs()[scene.level];
    if(variant?.scene!==scene.id)return '';
    const line=(e,label)=>`<p lang="ja">${learnerText({...e,level:scene.level})}</p>${applicationAudio(e.jp,label)}${state.settings.showChinese?`<p>${escapeHTML(e.zh)}</p>`:''}`;
    return `<details class="application-details" data-general-dialogue-repair><summary>換個情況｜${escapeHTML(variant.title)}</summary>
      <p>${escapeHTML(variant.goal)}</p>
      ${applicationAudio(variant.incoming.jp,'聽對方怎麼說')}
      <details class="application-details"><summary>看對方說的日文</summary><p lang="ja">${learnerText({...variant.incoming,level:scene.level})}</p>${state.settings.showChinese?`<p>${escapeHTML(variant.incoming.zh)}</p>`:''}</details>
      <details class="application-details"><summary>說完了，看參考回覆</summary>
        <p class="career-note">你可以這樣說：</p>${line(variant.reply,'聽參考回覆')}
        <p class="career-note">對方接著說：</p>${line(variant.ack,'聽對方確認')}
        <p>${escapeHTML(variant.note)}</p>
      </details>
    </details>`;
  }
  const generalBeginnerTurnsV161={"jp-not-this-souvenir":{"これはお酒が入っていますか？":{"jp":"どちらにお酒が入っていますか？","reading":"どちらに おさけが はいっていますか？","romaji":"dochira ni osake ga haitte imasu ka?","zh":"哪一款有加酒？","note":"面前有兩款，問「どちら」就能請店員指出是哪一款。"},"はい。こちらにはお酒が入っていません。":{"jp":"こちらに入っています。こちらは入っていません。","reading":"こちらに はいっています。こちらわ はいっていません。","romaji":"kochira ni haitte imasu. kochira wa haitte imasen.","zh":"這款有加酒，另一款沒有。","note":"店員先指有加酒的那款，再指另一款。「入っていません」才是沒有加。"},"じゃあ、こちらをください。":{"jp":"じゃあ、お酒が入っていない方をください。","reading":"じゃあ、おさけが はいっていない ほうお ください。","romaji":"jaa, osake ga haitte inai hou o kudasai.","zh":"那請給我沒加酒的那一款。","note":"怕指錯時，可以用「〜方」說清楚要哪一款。"}},"tw-show-map":{"はい。今、ここですか？":{"jp":"はい。今いるのは、ここですか？","reading":"はい。いま いるのわ、ここですか？","romaji":"hai. ima iru no wa, koko desu ka?","zh":"好。請問我們現在是在這裡嗎？","note":"看著手機地圖，用「ここ」指畫面上的一個位置。"},"はい。カフェはこの公園の向かいです。":{"jp":"はい。この道をまっすぐ。カフェは公園の向かいです。","reading":"はい。この みちお まっすぐ。かふぇわ こうえんの むかいです。","romaji":"hai. kono michi o massugu. kafe wa kouen no mukai desu.","zh":"對。這條路直走，咖啡店就在公園對面。","note":"一邊指地圖，一邊說「この道をまっすぐ」就夠了。"}},"g91-b2-4":{"歩いて何分ですか？":{"jp":"あの信号を渡るんですか？","reading":"あの しんごうお わたるんですか？","romaji":"ano shingou o wataru n desu ka?","zh":"要過那個紅綠燈嗎？","note":"已經知道大方向了，再確認要不要過馬路。"},"三分ぐらいです。":{"jp":"はい。渡ると、右にあります。","reading":"はい。わたると、みぎに あります。","romaji":"hai. wataru to, migi ni arimasu.","zh":"對。過了馬路，就在右手邊。","note":""}},"jp-check-in":{"林の名前で予約しました。":{"jp":"林です。","reading":"りんです。","romaji":"rin desu.","zh":"我姓林。","note":"櫃檯已經在問訂房姓名，直接報名字就可以。"},"林様ですね。こちらにお名前をお願いします。":{"jp":"林様ですね。ここにお名前を書いてください。","reading":"りんさまですね。ここに おなまえお かいてください。","romaji":"rin-sama desu ne. koko ni onamae o kaite kudasai.","zh":"林先生／小姐，對吧？請在這裡寫下姓名。","note":"先口頭報姓名；櫃檯指表格說「書いてください」時，再動筆。"}},"tw-doujiang":{"冷たいのをお願いします。":{"jp":"冷たいのが飲みたいです。","reading":"つめたいのが のみたいです。","romaji":"tsumetai no ga nomitai desu.","zh":"我想喝冰的。","note":"這是在跟同行的朋友說想喝哪一種，還沒向店員下單。"},"はい。甘くないのもありますよ。":{"jp":"冷たいのは、甘いのと無糖がありますよ。","reading":"つめたいのわ、あまいのと むとうが ありますよ。","romaji":"tsumetai no wa, amai no to mutou ga arimasu yo.","zh":"冰的有甜的，也有無糖的喔。","note":"先確定要冰的，再看要不要加糖。"}}};
  const generalBeginnerMetaV161={"jp-not-this-souvenir":{"context":"你想送不喝酒的朋友伴手禮，指著兩款點心問店員。","tip":"先問哪一款有加酒，再用「入っていない方」確認自己要的是另一款。"},"g91-b2-4":{"title":"日本｜確認要不要過馬路","context":"你在日本找便利商店。路人說過了紅綠燈就是，你想確認是不是要走到馬路另一邊。"},"tw-show-map":{"tip":"地圖攤在面前時，「ここ」可以指自己所在的位置。要對方直走，指路說「この道をまっすぐ」就好。"},"jp-check-in":{"tip":"櫃檯問訂房姓名時，直接說「林です」；聽到「書いてください」才是請你填表。"},"tw-doujiang":{"tip":"先講冰的或熱的；選冰的以後，還可以問有沒有無糖。"}};
  function generalSceneTitle(scene){
    return (generalBusiness()?(upperGeneralScene(scene.id)?.meta.title||(scene.level==='basic'?generalBeginnerMetaV161[scene.id]?.title:null)):null)||scene.title;
  }
  function upperGeneralScene(id){return window.CTFE_GENERAL_UPPER_V171?.[id]||window.CTFE_GENERAL_UPPER_V170?.[id];}
  function beginnerDialogueTurn(scene,item){
    if(!item||!generalBusiness())return item;
    const upper=upperGeneralScene(scene.id);
    const entry=upper?.turns[item.jp];
    if(entry)return {...item,...entry,group:upper.meta.title,originalRewardJp:item.jp,tokens:undefined,gloss:undefined,zhuyin:undefined};
    if(scene.level!=='basic')return item;
    const patch=generalBeginnerTurnsV161[scene.id]?.[item.jp];
    return patch?{...item,...patch,originalRewardJp:item.jp,tokens:undefined,gloss:undefined,zhuyin:undefined}:item;
  }
  function renderProDialogue(){
    const allScenes=careerScenes(profile.job,careerLevel);
    const general=profile.job==='general';
    const upper=generalAdultUpperScope(careerLevel);
    const topics=upper?{'upper-life':'日常生活','upper-work':'工作情境選修'}:generalCurriculum.topics;
    const topicOf=upper?generalAdultUpperTopic:(scene=>scene.topic);
    const availableTopics=general?['all',...Object.keys(topics).filter(k=>allScenes.some(e=>topicOf(e)===k))]:[];
    if(general&&!availableTopics.includes(generalDialogueTopic)){generalDialogueTopic='all';dialogueIndex=0;}
    const scenes=general&&generalDialogueTopic!=='all'?allScenes.filter(e=>topicOf(e)===generalDialogueTopic):allScenes;
    const topicPicker=general?`<div class="career-topic-picker"><label for="generalDialogueTopic">選擇主題</label><select id="generalDialogueTopic" data-general-dialogue-topic>${availableTopics.map(k=>`<option value="${escapeHTML(k)}" ${generalDialogueTopic===k?'selected':''}>${escapeHTML(k==='all'?'全部主題':topics[k])}</option>`).join('')}</select></div>`:'';

    // Prefer a same-level everyday travel situation only on first entry.
    // Index 0 remains a valid explicit selection; filtered lists retain their old start.
    const recommended=dialogueIndex===null&&generalBusiness()&&careerLevel==='middle'&&generalDialogueTopic==='all'
      ? scenes.find(e=>e.id==='jp-ticket-change'&&e.level==='middle') : null;
    const originalScene=scenes[dialogueIndex]||recommended||scenes[0];
    const newMeta=originalScene&&generalBusiness()?(upperGeneralScene(originalScene.id)?.meta||(originalScene.level==='basic'?generalBeginnerMetaV161[originalScene.id]:null)):null;
    const scene=newMeta?{...originalScene,...newMeta}:originalScene;
    if(!scene)return '<p class="career-note">目前沒有情境對話。</p>';
    activeSceneCoinKey=careerCoinSceneKey(profile.job,scene);
    const c=CAREERS[profile.job];
    const resolveTurn=t=>beginnerDialogueTurn(scene,t.ref?c.phrases.find(x=>x.jp===t.ref):t);
    const sceneItems=scene.turns.map(resolveTurn).filter(Boolean);
    const dialoguePractice=miniBlock('career-dialogue',sceneItems,'做 3 題對話小練習');
    const sceneOptions=careerRanks.map(k=>{
      const options=scenes.map((e,i)=>e.level===k?'<option value="'+i+'" '+(e===originalScene?'selected':'')+'>'+escapeHTML(generalSceneTitle(e))+'</option>':'').join('');
      return options?'<optgroup label="'+LEVEL_LABEL(k)+'">'+options+'</optgroup>':'';
    }).join('');
    const at=scenes.indexOf(originalScene);
    const dialogueNav=place=>scenes.length>1?inlineStudyPager('career-dialogue',at,scenes.length,'','下一段 →',place,false,'← 上一段'):'';
    return `<section class="career-quiz pro-dialogue"><small>${CAREER_FLOOR_LABEL(careerLevel)}｜${scenes.length} 個情境</small>
      ${upper?'<p class="career-note">想先練生活日語，請選「日常生活」。需要出差或接待，再選「工作情境選修」。</p>':''}${topicPicker}<div class="career-topic-picker"><label for="ctfeDialogueScene">選擇對話情境</label><select id="ctfeDialogueScene" data-career-scene>${sceneOptions}</select></div>
      ${dialogueNav("對話上方")}<h2>${escapeHTML(scene.title)}</h2><small class="career-note">${LEVEL_LABEL(scene.level)}</small><p>${escapeHTML(scene.context)}</p>
      <p class="career-note">先聽，再試著回答。</p>
      ${scene.turns.map((t,i)=>{
        const e=resolveTurn(t);
        if(!e?.jp)return '';
        const body=careerItem({...e,level:e.level||scene.level},i,false);
        const answer=typeof t.reply==='boolean'?t.reply:i%2===1;
        return `<div class="pro-turn"><small class="pro-role">${escapeHTML(newMeta&&upperGeneralScene(scene.id)&&t.reply?'你':t.role)}</small>${answer?`${t.hint&&state.settings.showChinese?`<p class="career-note">${escapeHTML(t.hint)}</p>`:''}<details class="application-details"><summary>試著回答，再看參考說法</summary>${body}</details>`:body}</div>`;
      }).join('')}
      ${renderDialogueRepair(scene)}
      ${dialoguePractice}
      <div class="ctfe-study-coins"><button type="button" class="button secondary small" data-action="career-coins-scene" ${state.careerCoinRewards.scenes.includes(activeSceneCoinKey)?'disabled':''}>${state.careerCoinRewards.scenes.includes(activeSceneCoinKey)?'✓ 已完成這段對話':'完成這段對話 · ＋200 枚'}</button></div>
      ${scene.tip?`<p class="career-note">${escapeHTML(scene.tip)}</p>`:''}${scene.source?`<a class="career-note" href="${escapeHTML(scene.source)}" target="_blank" rel="noopener noreferrer">參考：鐵路公司購票說明</a>`:''}${dialogueNav('對話下方')}</section>`;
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
  const generalRegisterItems=()=>window.CTFE_GENERAL_REGISTER_V149||[];
  const canUseGeneralRegister=()=>profile?.job==='general'&&generalAudience==='business'&&careerLevel==='advanced'&&careerTab==='general-register';
  let generalRegisterQuiz=null;
  const generalRegisterMistakes=()=>generalRegisterItems().filter(q=>masteryList('general','reg149-wrong').includes(q.id));
  function handleGeneralRegister(action, data){
    if(!canUseGeneralRegister())return;
    const q=generalRegisterQuiz;
    if(action==='reg-start'||action==='reg-review'){
      const list=action==='reg-review'?generalRegisterMistakes():generalRegisterItems();
      if(!list.length)return;
      generalRegisterQuiz={list:particleShuffle(list).map(item=>({...item,options:particleShuffle(item.options)})),i:0,correct:0,selected:null};
    }else if(action==='reg-back'){
      generalRegisterQuiz=null;
    }else if(action==='reg-answer'){
      const item=q?.list[q.i];
      const option=Number(data.option);
      if(!item||q.selected!==null||!Number.isInteger(option)||!item.options[option])return;
      q.selected=option;
      const correct=item.options[option]===item.answer;
      const wrong=new Set(masteryList('general','reg149-wrong'));
      if(correct){q.correct++;wrong.delete(item.id);}
      else wrong.add(item.id);
      (state.extraMastery.career.general ||= {})['reg149-wrong']=[...wrong];
      saveState();
    }else if(action==='reg-next'){
      if(!q?.list[q.i]||q.selected===null)return;
      q.i++;q.selected=null;
    }else return;
    renderCareer();
    $(action==='reg-answer'?'#generalRegisterFeedback':'#generalRegisterHeading')?.focus();
  }
  function renderGeneralRegister(){
    if(!canUseGeneralRegister())return '';
    const pairs=window.CTFE_POLITE_COMPARE||[];
    const q=generalRegisterQuiz, item=q?.list[q.i], mistakes=generalRegisterMistakes().length;
    const heading=label=>'<h2 id="generalRegisterHeading" tabindex="-1">'+label+'</h2>';
    const back='<button class="button secondary" type="button" data-action="reg-back">回到說法比較</button>';
    const review=mistakes?'<button class="button secondary" type="button" data-action="reg-review">重練答錯的題目（'+mistakes+' 題）</button>':'';
    const start='<button class="button primary" type="button" data-action="reg-start">開始情境練習（'+generalRegisterItems().length+' 題）</button>';
    if(item){
      const answered=q.selected!==null,correct=answered&&item.options[q.selected]===item.answer;
      return `<section class="career-training"><div class="career-quiz"><small>第 ${q.i+1} / ${q.list.length} 題</small>${heading('這時候怎麼說？')}<p>${escapeHTML(item.context)}</p>
        <div class="career-quiz-options">${item.options.map((o,i)=>`<button type="button" lang="ja" class="button secondary ${answered&&o===item.answer?'career-correct':q.selected===i?'career-wrong':''}" data-action="reg-answer" data-option="${i}" ${answered?'disabled':''}>${escapeHTML(o)}</button>`).join('')}</div>
        ${answered?`<p id="generalRegisterFeedback" tabindex="-1" role="status">${correct?'答對了！':'參考答案：<span lang="ja">'+escapeHTML(item.answer)+'</span>'}</p><p>${escapeHTML(item.note)}</p>
          <div class="career-training-links">${applicationAudio(item.answer,'聽參考說法')}<button class="button primary" type="button" data-action="reg-next">${q.i+1===q.list.length?'看結果':'下一題 →'}</button></div>`:''}</div><p>${back}</p></section>`;
    }
    if(q)return `<section class="career-training"><div class="career-quiz">${heading('情境練習完成')}<div class="particle-score">${q.correct} / ${q.list.length}</div><div class="career-training-links">${review}${start}${back}</div></div></section>`;
    return `<section class="career-training">${heading('同一個意思，要怎麼說？')}<p>先看對方是熟朋友、店員，還是第一次見面的人。跟店員說話，一開始就可以用簡短的「です／ます」。對方已經知道在說誰，就不用每一句都補上「我」或「你」。</p>
    <div class="career-training-links">${start}${review}</div><h3>15 組日常與禮貌說法</h3>
    <div class="career-items">${pairs.map(pair=>`<article class="career-quiz"><h3>${escapeHTML(pair.scene)}</h3><p>${escapeHTML(pair.zh)}</p><div class="career-training-links"><div><small>熟人之間</small><p lang="ja"><strong>${escapeHTML(pair.plain)}</strong></p>${applicationAudio(pair.plain,'聽日常說法')}</div><div><small>禮貌說法</small><p lang="ja"><strong>${escapeHTML(pair.polite)}</strong></p>${applicationAudio(pair.polite,'聽禮貌說法')}</div></div><p class="career-note">${escapeHTML(pair.tip)}</p></article>`).join('')}</div></section>`;
  }
  function renderGeneralReference(){
    const variant=generalBusiness()?generalDialogueRepairs()[careerLevel]:null;
    const examples=CAREERS.general.phrases.filter(e=>/午後三時に|片道一枚|四月八日|午後五時ごろ/.test(e.jp));
    return `<section class="career-training general-reference"><h2>數字・時間・日期</h2>${hasGeneralSpeaking(careerLevel)?careerTrainingLink('口說練習','用剛聽到的時間或地點回答','interp'):''}
    ${showGeneralVocabulary()?'<p><button class="button secondary" type="button" data-action="open-vocab-library" data-book="VOCAB_GENERAL">中級以上・場面補充單字 →</button></p>':''}
    ${variant?`<p><button class="button secondary" type="button" data-action="general-path-scene" data-scene="${escapeHTML(variant.scene)}">換個情況練對話｜${escapeHTML(variant.title)} →</button></p>`:''}
    <div class="career-items">${window.JP_GENERAL_REFERENCE_V87.map(([title,tip,items])=>`<details class="career-quiz"><summary><strong>${escapeHTML(title)}</strong></summary><p>${escapeHTML(tip)}</p><div class="general-reference-grid">${items.map(([text,reading])=>`<div lang="ja"><b>${escapeHTML(text)}</b><span>${escapeHTML(reading)}</span></div>`).join('')}</div></details>`).join('')}</div>
    <h3>整句練習</h3><div class="career-items">${examples.map((e,i)=>careerItem(e,i,false)).join('')}</div></section>`;
  }
  let generalKanjiSection='same';
  function renderGeneralKanji(){
    const sections=window.JP_GENERAL_KANJI_V88;
    const selected=sections.find(section=>section.id===generalKanjiSection)||sections[0];
    return `<section class="career-training general-reference"><h2>實用字詞・讀音</h2>${canUseGeneralReading()?'<button class="button primary" type="button" data-action="gr-open">生活讀音｜看情境選讀法</button>':''}<div class="career-topic-picker"><label for="generalKanjiSection">選擇練習</label><select id="generalKanjiSection" data-general-kanji>${sections.map(({id,title,items})=>`<option value="${escapeHTML(id)}" ${id===selected.id?'selected':''}>${escapeHTML(title)}（${items.length}）</option>`).join('')}</select></div><p>${escapeHTML(selected.intro)}</p>
      <div class="career-items">${selected.items.map(e=>`<article class="career-quiz"><strong lang="ja">${escapeHTML(e.term)}</strong><details><summary>看讀音與例句</summary><p lang="ja"><b>${escapeHTML(e.reading)}</b></p>${state.settings.showChinese?`<p>${escapeHTML(e.meaning)}</p>`:''}<p lang="ja">${learnerText(e.example,true)}</p>${state.settings.showChinese?`<p>${escapeHTML(e.example.zh)}</p>`:''}${applicationAudio(e.example.jp)}</details></article>`).join('')}</div></section>`;
  }
  const generalGrammar=[...(window.CTFE_GENERAL_GRAMMAR_V144||[]),...(window.CTFE_GENERAL_GRAMMAR_V145||[]),...(window.CTFE_GENERAL_GRAMMAR_V154||[])];
  const canUseGeneralGrammar=()=>profile?.job==='general'&&generalAudience==='business'&&generalGrammar.length>0;
  const generalGrammarQuestions=()=>generalGrammar.flatMap(u=>u.questions);
  const generalGrammarState=kind=>masteryList('general','g144-'+kind);
  let generalGrammarUnit=null, generalGrammarQuiz=null;
  function saveGeneralGrammarAnswer(q,correct){
    const g=state.extraMastery.career.general ||= {};
    const ok=new Set(g['g144-correct']||[]),wrong=new Set(g['g144-wrong']||[]);
    if(correct){ok.add(q.id);wrong.delete(q.id);}
    else wrong.add(q.id);
    g['g144-correct']=[...ok];g['g144-wrong']=[...wrong];saveState();
  }
  function generalGrammarFocus(){
    renderGeneralGrammar();
    $('#generalGrammarHeading')?.focus();
    window.scrollTo({top:0,behavior:'auto'});
  }
  function startGeneralGrammarQuiz(questions){
    if(!canUseGeneralGrammar()||!questions?.length)return;
    generalGrammarQuiz={list:particleShuffle(questions).map(q=>({...q,options:particleShuffle(q.options)})),i:0,selected:null,correct:0,wrong:[]};
    generalGrammarFocus();
  }
  function renderGeneralGrammar(){
    if(!canUseGeneralGrammar()){
      main.innerHTML='<div class="page"><button type="button" class="button secondary" data-route="home">← 回首頁</button><p>請切換到一般會話，或開啟共用教材。</p><button type="button" class="button secondary" data-route="particles">共用助詞專區</button></div>';
      return;
    }
    const all=generalGrammarQuestions(),ok=new Set(generalGrammarState('correct')),wrong=new Set(generalGrammarState('wrong'));
    const count=(ids,rows)=>rows.filter(q=>ids.has(q.id)).length;
    const unit=generalGrammar.find(u=>u.id===generalGrammarUnit),s=generalGrammarQuiz;
    const heading=(t)=>`<h2 id="generalGrammarHeading" tabindex="-1">${escapeHTML(t)}</h2>`;
    const library='<button class="button secondary" type="button" data-action="gg-library">回到文法單元</button>';
    let content='';
    if(!s&&!unit){
      content=`<section class="particle-panel">${heading('文法單元')}<p>已答對過 ${count(ok,all)} / ${all.length} 題。先看同一情境的兩種說法，再選這一刻真正想說的話。</p>${count(wrong,all)?`<button class="button primary" type="button" data-action="gg-review">複習錯題 ${count(wrong,all)} 題</button>`:''}</section><div class="particle-comparisons">${generalGrammar.map(u=>`<section class="particle-panel"><small>${escapeHTML(u.level)} · ${count(ok,u.questions)} / ${u.questions.length} 題</small><h3>${escapeHTML(u.title)}</h3><p>${escapeHTML(u.rule)}</p><button class="button secondary" type="button" data-action="gg-unit" data-unit="${u.id}">看例句：${escapeHTML(u.title)}</button></section>`).join('')}</div><div class="result-actions"><button class="button secondary" type="button" data-action="open-grammar-guide">原有共用文法指南</button><button class="button secondary" type="button" data-route="particles">原有共用助詞與進度</button></div>`;
    }else if(!s){
      content=`<section class="particle-panel">${heading(unit.title)}<p>${escapeHTML(unit.rule)}</p><div class="particle-examples">${unit.examples.map(e=>`<article class="particle-example"><strong lang="ja">${learnerText(e,true)}</strong>${state.settings.showChinese?`<p>${escapeHTML(e.zh)}</p>`:''}${applicationAudio(e.jp)}</article>`).join('')}</div><div class="result-actions"><button class="button primary" type="button" data-action="gg-start">開始 ${unit.questions.length} 題情境練習</button>${library}</div></section>`;
    }else if(s.i>=s.list.length){
      content=`<section class="particle-panel">${heading('情境練習結果')}<div class="particle-score">${s.correct} / ${s.list.length}</div><p>${s.wrong.length?'答錯的題目已收進本課的錯題複習。':'這組全部答對了。'}</p><div class="result-actions">${s.wrong.length?`<button class="button primary" type="button" data-action="gg-retry">重練本次錯題 ${s.wrong.length} 題</button>`:''}${unit?'<button class="button secondary" type="button" data-action="gg-lesson">回去看例句</button>':''}${library}</div></section>`;
    }else{
      const q=s.list[s.i],answered=s.selected!==null;
      content=`<section class="particle-panel"><small class="particle-note">第 ${s.i+1} / ${s.list.length} 題 · 答對 ${s.correct} 題</small>${heading('這時怎麼回答？')}<p>${escapeHTML(q.scene)}</p><p lang="ja"><b>${escapeHTML(q.prompt)}</b></p><div class="particle-options">${q.options.map((o,i)=>`<button type="button" lang="ja" class="particle-choice ${answered&&o===q.jp?'is-correct':answered&&i===s.selected?'is-wrong':''}" ${answered?'disabled':''} data-action="gg-answer" data-choice="${i}">${escapeHTML(o)}</button>`).join('')}</div>${answered?`<div class="particle-feedback" role="status"><strong>${q.options[s.selected]===q.jp?'答對了！':'這句更符合情境'}</strong><p lang="ja">${learnerText(q,true)}</p><p>${escapeHTML(q.note)}</p>${applicationAudio(q.jp)}<button class="button primary" type="button" data-action="gg-next">${s.i+1===s.list.length?'查看結果':'下一題 →'}</button></div>`:''}</section>`;
    }
    main.innerHTML=`<div class="page particle-page"><button class="button secondary small" type="button" data-route="home">← 回首頁</button><header class="particle-hero"><div class="particle-kicker">CTFE · 一般會話</div><h1>生活文法・助詞</h1><p>${generalGrammar.length} 個生活主題 · ${all.length} 題情境練習</p></header>${content}</div>`;
  }
  function handleGeneralGrammar(action,data){
    if(!canUseGeneralGrammar())return;
    const unit=generalGrammar.find(u=>u.id===generalGrammarUnit);
    const s=generalGrammarQuiz;
    if(action==='gg-open'){generalGrammarUnit=generalGrammarQuiz=null;setRoute({name:'general-grammar'});}
    if(action==='gg-library'){generalGrammarUnit=generalGrammarQuiz=null;generalGrammarFocus();}
    if(action==='gg-unit'&&generalGrammar.some(u=>u.id===data.unit)){generalGrammarUnit=data.unit;generalGrammarQuiz=null;generalGrammarFocus();}
    if(action==='gg-lesson'&&unit){generalGrammarQuiz=null;generalGrammarFocus();}
    if(action==='gg-start'&&unit)startGeneralGrammarQuiz(unit.questions);
    if(action==='gg-review'){
      const wrong=new Set(generalGrammarState('wrong'));
      generalGrammarUnit=null;startGeneralGrammarQuiz(generalGrammarQuestions().filter(q=>wrong.has(q.id)));
    }
    if(action==='gg-retry'&&s?.i===s.list.length)startGeneralGrammarQuiz(s.wrong);
    if(action==='gg-answer'&&s&&s.selected===null&&s.i<s.list.length&&/^[0-2]$/.test(data.choice)){
      s.selected=Number(data.choice);const q=s.list[s.i],correct=q.options[s.selected]===q.jp;
      if(correct)s.correct++;else s.wrong.push(q);
      saveGeneralGrammarAnswer(q,correct);updateReviewBadge();renderGeneralGrammar();
    }
    if(action==='gg-next'&&s&&s.selected!==null&&s.i<s.list.length){s.i++;s.selected=null;renderGeneralGrammar();}
  }

  const generalReading=[...(window.CTFE_GENERAL_READING_V146||[]),...(window.CTFE_GENERAL_READING_V155||[])];
  const canUseGeneralReading=()=>profile?.job==='general'&&generalAudience==='business'&&generalReading.length>0;
  const generalReadingQuestions=()=>generalReading.flatMap(u=>u.questions);
  const generalReadingState=kind=>masteryList('general','gr146-'+kind);
  let generalReadingUnit=null, generalReadingQuiz=null;
  function saveGeneralReadingAnswer(q,correct){
    const g=state.extraMastery.career.general ||= {};
    const ok=new Set(g['gr146-correct']||[]),wrong=new Set(g['gr146-wrong']||[]);
    if(correct){ok.add(q.id);wrong.delete(q.id);}
    else wrong.add(q.id);
    g['gr146-correct']=[...ok];g['gr146-wrong']=[...wrong];saveState();
  }
  function generalReadingFocus(){
    renderGeneralReading();
    $('#generalReadingHeading')?.focus();
    window.scrollTo({top:0,behavior:'auto'});
  }
  function startGeneralReadingQuiz(questions){
    if(!canUseGeneralReading()||!questions?.length)return;
    generalReadingQuiz={list:particleShuffle(questions).map(q=>({...q,options:particleShuffle(q.options)})),i:0,selected:null,correct:0,wrong:[]};
    generalReadingFocus();
  }
  const generalReadingSamples=Object.freeze({
    'gr-count':['四月【四日】に出発します。','よっか','四月四號出發。「四日」當日期時不能直接念成「よんにち」。'],
    'gr-homograph':['【今日】は休みです。','きょう','日常對話中的「今天」通常念「きょう」。同樣的字，在「今日の社会」表示當今時，可以念「こんにち」。'],
    'gr-meaning':['荷物を入口の【手前】に置きました。','てまえ','站在還沒到入口的這一側，就是「入口の手前」。'],
    'gr-signs':['ただいま【準備中】です。','じゅんびちゅう','看到這張牌子，表示店家還沒準備好，不是已經開始營業。'],
    'gr-words-in-context':['文が長くなったら、そこで【改行】してください。','かいぎょう','這裡的「行」是文字的一行。「改行」是換到下一行繼續寫，不是換工作。'],
    'gr-words-at-the-counter':['両替機で【千円札】をくずせますか？','せんえんさつ','「両替機」是換錢的機器。這裡的「札」指鈔票；整句在問能不能把一千日圓的鈔票換成零錢。']
  });
  function renderGeneralReading(){
    if(!canUseGeneralReading()){
      main.innerHTML='<div class="page"><button type="button" class="button secondary" data-route="home">← 回首頁</button><p>請切換到一般會話，或開啟原有漢字讀音特訓。</p><button type="button" class="button secondary" data-route="reading">原有漢字讀音特訓</button></div>';
      return;
    }
    const all=generalReadingQuestions(),ok=new Set(generalReadingState('correct')),wrong=new Set(generalReadingState('wrong'));
    const count=(ids,rows)=>rows.filter(q=>ids.has(q.id)).length;
    const unit=generalReading.find(u=>u.id===generalReadingUnit),s=generalReadingQuiz;
    const heading=(t)=>`<h2 id="generalReadingHeading" tabindex="-1">${escapeHTML(t)}</h2>`;
    const library='<button class="button secondary" type="button" data-action="gr-library">回到讀音單元</button>';
    let content='';
    if(!s&&!unit){
      content=`<section class="particle-panel">${heading('讀音單元')}<p>已答對過 ${count(ok,all)} / ${all.length} 題。同一組漢字可能有不只一種讀音。先讀前後文，再選粗體詞在這句話裡的讀法。</p>${count(wrong,all)?`<button class="button primary" type="button" data-action="gr-review">複習錯題 ${count(wrong,all)} 題</button>`:''}</section><div class="particle-comparisons">${generalReading.map(u=>`<section class="particle-panel"><small>${escapeHTML(u.level)} · ${count(ok,u.questions)} / ${u.questions.length} 題</small><h3>${escapeHTML(u.title)}</h3><p>${escapeHTML(u.rule)}</p><button class="button secondary" type="button" data-action="gr-unit" data-unit="${u.id}">看例句：${escapeHTML(u.title)}</button></section>`).join('')}</div><div class="result-actions"><button class="button secondary" type="button" data-route="reading">原有漢字讀音特訓與進度</button></div>`;
    }else if(!s){
      content=`<section class="particle-panel">${heading(unit.title)}<p>${escapeHTML(unit.rule)}</p><div class="particle-examples"><article class="particle-example"><p lang="ja">${escapeHTML(generalReadingSamples[unit.id][0])}</p><details><summary>看讀音與說明</summary><p lang="ja"><b>${escapeHTML(generalReadingSamples[unit.id][1])}</b></p><p>${escapeHTML(generalReadingSamples[unit.id][2])}</p></details></article></div><div class="result-actions"><button class="button primary" type="button" data-action="gr-start">開始 ${unit.questions.length} 題讀音練習</button>${library}</div></section>`;
    }else if(s.i>=s.list.length){
      content=`<section class="particle-panel">${heading('讀音挑戰結果')}<div class="particle-score">${s.correct} / ${s.list.length}</div><p>${s.wrong.length?'答錯的題目已收進本課的錯題複習。':'這組全部答對了。'}</p><div class="result-actions">${s.wrong.length?`<button class="button primary" type="button" data-action="gr-retry">重練本次錯題 ${s.wrong.length} 題</button>`:''}${unit?'<button class="button secondary" type="button" data-action="gr-lesson">回去看例句</button>':''}${library}</div></section>`;
    }else{
      const q=s.list[s.i],answered=s.selected!==null;
      content=`<section class="particle-panel"><small class="particle-note">第 ${s.i+1} / ${s.list.length} 題 · 答對 ${s.correct} 題</small>${heading('粗體的詞怎麼念？')}<p lang="ja">${escapeHTML(q.left)}<strong style="text-decoration:underline;text-underline-offset:.18em">${escapeHTML(q.term)}</strong>${escapeHTML(q.right)}</p><div class="particle-options">${q.options.map((o,i)=>`<button type="button" lang="ja" class="particle-choice ${answered&&o===q.answer?'is-correct':answered&&i===s.selected?'is-wrong':''}" ${answered?'disabled':''} data-action="gr-answer" data-choice="${i}">${escapeHTML(o)}</button>`).join('')}</div>${answered?`<div class="particle-feedback" role="status"><strong>${q.options[s.selected]===q.answer?'答對了！':'這裡要這樣念'}</strong><p lang="ja"><b>${escapeHTML(q.term)}（${escapeHTML(q.answer)}）</b></p><p>${escapeHTML(q.note)}</p>${applicationAudio(q.answer,'聽這個讀音')}<button class="button primary" type="button" data-action="gr-next">${s.i+1===s.list.length?'查看結果':'下一題 →'}</button></div>`:''}</section>`;
    }
    main.innerHTML=`<div class="page particle-page"><button class="button secondary small" type="button" data-route="home">← 回首頁</button><header class="particle-hero"><div class="particle-kicker">CTFE · 一般會話</div><h1>生活讀音</h1><p>${generalReading.length} 個讀音主題 · ${all.length} 題讀音練習</p></header>${content}</div>`;
  }
  function handleGeneralReading(action,data){
    if(!canUseGeneralReading())return;
    const unit=generalReading.find(u=>u.id===generalReadingUnit);
    const s=generalReadingQuiz;
    if(action==='gr-open'){generalReadingUnit=generalReadingQuiz=null;setRoute({name:'general-reading'});}
    if(action==='gr-library'){generalReadingUnit=generalReadingQuiz=null;generalReadingFocus();}
    if(action==='gr-unit'&&generalReading.some(u=>u.id===data.unit)){generalReadingUnit=data.unit;generalReadingQuiz=null;generalReadingFocus();}
    if(action==='gr-lesson'&&unit){generalReadingQuiz=null;generalReadingFocus();}
    if(action==='gr-start'&&unit)startGeneralReadingQuiz(unit.questions);
    if(action==='gr-review'){
      const wrong=new Set(generalReadingState('wrong'));
      generalReadingUnit=null;startGeneralReadingQuiz(generalReadingQuestions().filter(q=>wrong.has(q.id)));
    }
    if(action==='gr-retry'&&s&&s.i===s.list.length)startGeneralReadingQuiz(s.wrong);
    if(action==='gr-answer'&&s&&s.selected===null&&s.i<s.list.length&&/^[0-2]$/.test(data.choice)){
      s.selected=Number(data.choice);const q=s.list[s.i],correct=q.options[s.selected]===q.answer;
      if(correct)s.correct++;else s.wrong.push(q);
      saveGeneralReadingAnswer(q,correct);updateReviewBadge();renderGeneralReading();
    }
    if(action==='gr-next'&&s&&s.selected!==null&&s.i<s.list.length){s.i++;s.selected=null;renderGeneralReading();}
  }

  const generalParticleScenes = {
    basic: [
      ['店員想知道你要哪一個，還沒拿起商品。','店員：どれにしますか？','これにします。','これをください。','兩句都能用。先選定用「にします」；選好了，請店員拿給你時可說「をください」。'],
      ['紙杯跟玻璃杯都可以買。你指著兩種杯子，想問材質。','すみません。','これは紙ですか？','どれが紙ですか？','「これ」是手指的這一個；還不知道哪一個是紙做的，就用「どれが」。'],
      ['去朋友家，你說現在在哪裡等，以及接下來去哪裡。','友達：今どこ？','入口で待ってるよ。','入口に行くね。','「で」是等人的地方；還沒到入口、接下來要過去，用「に」。'],
      ['同一個「兩個」，可以描述盒子裡的數量，也可以告訴店員你要幾個。','この箱にはいくつ入っていますか？','中に二つ入っています。','これを二つください。','「中に」說的是盒裡已有多少；「これを」說的是你要買什麼。']
    ],
    middle: [
      ['朋友問今天怎麼回去。下雨了，有人要一起搭車。','友達：どうやって帰る？','バスで帰るよ。','妹と帰るよ。','「バスで」回答怎麼回去；「妹と」回答跟誰回去。兩件都想說：妹とバスで帰るよ。'],
      ['要約時間時，先分清楚你說的是「到場的時間」還是「最晚等到幾點」。','友達：何時なら来られる？','六時に行けるよ。','六時までなら待てるよ。','「六時に」是能到的時刻；「六時まで」表示可以等到何時。如果朋友改問「何時まで待てる？」，就用第二句。']
    ],
    advanced: [
      ['同伴聽到「不用帶毛巾」便以為什麼都不用帶；其實還沒有確認換洗衣服。','友達：じゃあ、手ぶらでいいね？','タオルは要らないよ。服はまだ聞いてない。','何も要らないよ。','用「タオルは」把範圍限在毛巾，並補上衣服尚未確認；「何も」則是什麼都不需要。'],
      ['接電話的人不知道是哪一位客人預約了四點。','受付：四時のご予約はどなたですか？','私が予約しました。','私は予約しています。','問「是誰」就用「私が」直接回答；「私は」只說明你有預約，不一定是在認領四點那筆。']
    ],
    pro: [
      ['朋友說有兩張票能用，卻沒講是哪兩張。你要確認：這兩張都能用，還是總共只限兩張？','友達：これ、二枚使えるって。','この二枚が使えるの？','二枚までしか使えないの？','「が」確認能用的是手上這兩張；「までしか」問使用張數的上限。'],
      ['取蛋糕的人臨時換了，時間想照舊。打給店家時，別讓對方誤以為連時間也要改。','店員：何を変更されますか？','受け取る人だけ変えたいです。時間はそのままで。','受け取る時間も変えたいです。','「だけ」限縮變動的範圍；「も」表示時間也要改。沒變的一項可補一句「そのままで」。']
    ]
  };
  function renderGeneralParticles(){
    if(canUseGeneralGrammar()){
      const level=generalParticleScenes[careerLevel]?careerLevel:'basic';
      return `<section class="career-training general-reference"><h2>${LEVEL_LABEL(level)}｜生活裡怎麼用助詞？</h2><p>先看對方在問什麼，再說一句。展開後，比較換一個助詞，意思會差在哪裡。</p><div class="career-items">${generalParticleScenes[level].map(([scene,prompt,answer,other,note])=>`<article class="career-quiz"><p>${escapeHTML(scene)}</p><p lang="ja"><strong>${escapeHTML(prompt)}</strong></p><details><summary>比較兩種說法</summary><p lang="ja"><strong>${escapeHTML(answer)}</strong></p><p lang="ja">${escapeHTML(other)}</p><p>${escapeHTML(note)}</p></details></article>`).join('')}</div><p><button class="button primary" type="button" data-action="gg-open">生活文法・助詞情境練習</button></p><details><summary>原有共用教材與學習紀錄</summary><div class="result-actions"><button class="button secondary" type="button" data-action="open-grammar-guide">共用文法指南</button><button class="button secondary" type="button" data-route="particles">共用助詞與進度</button></div></details></section>`;
    }
    const prompts=[
      ['basic','この電車（　）京都まで行きますか？','は','詢問「這班車」要去哪裡，用「は」提出主題。'],
      ['basic','どの電車（　）京都に先に着きますか？','が','詢問「哪一班車」先到時，用「が」標示所問的主詞。'],
      ['basic','これを一つ（　）水を一つお願いします。','と','用「と」連接一起點的兩樣東西。'],
      ['basic','台北駅（　）会いましょう。','で','「で」標示會面發生的地點。'],
      ['middle','荷物が多いので、タクシー（　）行きませんか？','で','「で」標示交通方式。'],
      ['middle','明日の朝、田中さん（　）打ち合わせをします。','と','「と」也可以標示一起做事的對象。'],
      ['advanced','前の予定（　）長引きそうです。','が','用「が」指出可能拖延的是上一個行程。'],
      ['advanced','代わりに、オンライン（　）参加してもよろしいでしょうか。','で','用「で」標示參與的方式。'],
      ['pro','手配が済んだの（　）午後の車だけです。','は','用「は」提出現在要說明的事項。'],
      ['pro','先方（　）こちらの認識に違いがないか、議事録で確認します。','と','用「と」連接比較的雙方。']
    ];
    return `<section class="career-training general-reference"><h2>助詞練習｜は・が・と・で</h2>${canUseGeneralGrammar()?'<p><button class="button primary" type="button" data-action="gg-open">生活文法・助詞情境練習</button></p>':''}<p>先試著填空，再查看答案。</p><div class="career-items">${prompts.filter(([level])=>meetsCareerFloor(level,careerLevel)).map(([,jp,answer,note])=>`<article class="career-quiz"><p lang="ja">${escapeHTML(jp)}</p><details><summary>看答案</summary><strong lang="ja">${escapeHTML(jp.replace('（　）',answer))}</strong><p>${escapeHTML(note)}</p></details></article>`).join('')}</div></section>`;
  }
  function upperCareerStudyChoices(items,kind,job,track,level){
    if(!['words','phrases'].includes(kind)||!hasUpperLifeQuiz(job,track,level))return null;
    return items.filter(e=>kind==='words'?upperLifeQuizWords[e.level]?.includes(e.jp):
      e.topic==='daily-application'||upperGeneralScene(e.sceneId));
  }
  let careerLessonOrigin=null;
  function renderCareer(){
    careerPageCoinKeys=[];activeSceneCoinKey=null;
    if(!profile){main.innerHTML='<section class="page"><h1>職業日語</h1><button class="button primary" data-action="edit-profile">選擇學習課程</button></section>';openProfile(true);return;}
    const c=CAREERS[profile.job];
    const general=profile.job==='general';
    if(!general&&careerTab.startsWith('general-'))careerTab='phrases';
    if(careerTab==='general-register'&&(careerLevel!=='advanced'||generalAudience!=='business'))careerTab='general-path';
    if(!canUseGeneralRegister())generalRegisterQuiz=null;
    const canInterp=hasScenarioTraining(careerLevel)||hasGeneralSpeaking(careerLevel);
    const canDialogue=careerScenes(profile.job,careerLevel).length>0;
    if(careerTab==='interp'&&!canInterp){careerTab='phrases';interpSession=null;}
    if(careerTab==='dialogue'&&!canDialogue)careerTab='phrases';
    const items=["words","phrases"].includes(careerTab)?careerPool(c,careerTab):[];
    const unitWords=general&&careerTab==='words';
    const wordView=careerTab==='words',beginnerWordView=wordView&&careerLevel==='basic';
    const recognize=e=>beginnerWordView&&beginnerWordTier(profile.job,e)==='hear';
    const groupFor=e=>recognize(e)?'beginner-hear':wordView&&teachingWordBand(profile.job,e)!==e.level?'middle-extra':unitWords?(generalUnitWords.get(e)||'other'):e.group;
    const labels=new Map(generalLevels().flatMap(l=>generalCurriculum.paths[l].map(u=>[generalUnitKey(l,u),generalUnitLabel(l,u)])));
    if(wordView){labels.set('middle-extra','移至中級的單字');labels.set('beginner-hear','先聽懂、看懂，不必先背');}
    const authoredFor=(g)=>unitWords&&generalAudience==='business'?authoredGeneralUnitWords.get(g):undefined;
    const belongs=(e,g)=>{
      const authored=authoredFor(g);
      return authored ? e.level===g.split('-')[0]&&authored.has(e.jp) : groupFor(e)===g;
    };
    const available=new Set(items.map(groupFor));
    const groups=unitWords?[...labels.keys(),'other'].filter(g=>available.has(g)||(authoredFor(g)&&items.some(e=>belongs(e,g)))):[...available];
    const lifeItems=upperCareerStudyChoices(items,careerTab,profile.job,generalAudience,careerLevel);
    const upperStudy=Boolean(lifeItems?.length);
    const wholeList=upperStudy&&careerGroup==='all-mixed';
    if(careerGroup!=='all'&&!wholeList&&!groups.includes(careerGroup))careerGroup='all';
    const authored=authoredFor(careerGroup);
    const firstList=beginnerWordView?items.filter(e=>!recognize(e)):items;
    const shown=wholeList?items:careerGroup==='all'?(upperStudy?lifeItems:firstList):items.filter(e=>belongs(e,careerGroup)&&(!recognize(e)||careerGroup==='beginner-hear'));
    if(authored){
      const byWord=new Map(shown.map(e=>[e.jp,e]));
      shown.splice(0,shown.length,...[...authored.keys()].map(jp=>byWord.get(jp)).filter(Boolean));
    }
    const topicOptions=['all',...(upperStudy?['all-mixed']:[]),...groups].map(g=>{
      const n=g==='all'?(upperStudy?lifeItems.length:firstList.length):g==='all-mixed'?items.length:items.filter(e=>belongs(e,g)&&(!recognize(e)||g==='beginner-hear')).length;
      const label=g==='all'?(beginnerWordView?'先練開口':upperStudy?'日常生活（先學這些）':unitWords?'全部單元':'全部情境'):g==='all-mixed'?'完整清單（含工作情境）':(wordView?(labels.get(g)||(unitWords?'其他單字':g)):g);
      return '<option value="'+escapeHTML(g)+'" '+(careerGroup===g?'selected':'')+'>'+escapeHTML(label)+'（'+n+'）</option>';
    }).join('');
    const beginnerCount=profile.job==='industrial' && careerTab==='phrases' && (careerLevel==='basic'||careerLevel==='all') ? c.phrases.filter(e=>e.level==='basic').length : 0;
    const starterWordBanner=beginnerWordView?'<div class="study-footer-cta"><p>第一次上課，先練幾句就好。只需先聽懂的詞放在單獨一欄，不列入這裡的初級單字測驗。</p><button type="button" class="button secondary small" data-action="open-vocab-library" data-book="VOCAB_STARTER">初級・第一次學日語 →</button></div>':'';
    const groupPicker=groups.length?`<div class="career-topic-picker"><label for="ctfeCareerTopic">${unitWords?'依單元選擇':'依情境選擇'}</label><select id="ctfeCareerTopic" data-career-topic>${topicOptions}</select></div><p class="career-note">顯示 ${shown.length} / ${items.length} 項</p>`:'';
    main.innerHTML=`<div class="page career-page"><div class="career-heading"><small>${general?'EVERYDAY JAPANESE · 一般會話':'WORK JAPANESE · 職業日語'}</small><h1>${courseTitle(c)}</h1><p>${general&&generalAudience==='student'?'校園生活・日本留學・發表與實習':c.desc}</p><div class="ctfe-study-coins"><strong data-career-coin-balance>扭蛋幣 ${coinDisplay(gachaCoinBalance(state.toolCollection))} 枚</strong>${preferredCharacterCollection(profile.gender)==='animals'?'<button class="button secondary small" type="button" data-route="animals">動物扭蛋・圖鑑</button>':'<button class="button secondary small" type="button" data-action="open-toolbox">開啟工具箱</button>'}</div><button class="button secondary small" data-action="edit-profile">切換課程・預設程度</button></div><div class="career-levels" aria-label="選擇最低顯示程度"> ${(general?generalTrackLevels():['basic','middle','advanced','pro','all']).map(k=>`<button class="button ${careerLevel===k?'primary':'secondary'}" type="button" data-action="career-level" data-level="${k}" aria-pressed="${careerLevel===k}">${wordView||general&&careerTab==='general-path'?LEVEL_LABEL(k):CAREER_FLOOR_LABEL(k)}</button>`).join('')}</div>${general?generalAudiencePicker():''}<p class="career-note" aria-live="polite">${wordView?LEVEL_LABEL(careerLevel)+'單字：'+items.length+' 項':general&&careerTab==='general-path'?LEVEL_LABEL(careerLevel)+'：'+careerScenes('general',careerLevel).filter(e=>e.level===careerLevel).length+' 個情境':CAREER_FLOOR_LABEL(careerLevel)+'：'+careerCountText(c,careerLevel)+(canDialogue?'・'+careerScenes(profile.job,careerLevel).length+' 個對話情境':'')}</p><nav class="career-tabs" aria-label="${general?'一般會話':'職業日語'}">${(general?[['general-path','學習路線'],['phrases','情境會話'],['words','常用單字'],...(canDialogue?[['dialogue',careerLevel==='pro'?'實戰對話':'完整對話']]:[]),['quiz','10題測驗'],...(canInterp?[['interp','口說練習']]:[]),['related','相關課程'],...(careerLevel==='advanced'&&generalAudience==='business'?[['general-register','說法比較']]:[]),['general-kanji','實用字詞・讀音'],['general-particles','助詞練習']]:[['phrases','情境會話'],['words','常用單字'],['quiz','10題測驗'],['related','相關課程'],...(canInterp?[['interp','口譯練習']]:[]),...(canDialogue?[['dialogue',careerLevel==='pro'?'實戰對話':'完整對話']]:[])]).map(([k,v])=>`<button type="button" class="button ${careerTab===k?'primary':'secondary'}" data-action="career-tab" data-tab="${k}" aria-pressed="${careerTab===k}">${v}</button>`).join('')}</nav>${careerTab==='dialogue'&&careerLessonOrigin?'<button type="button" class="button secondary small ctfe-back-to-unit" data-action="career-back-to-unit">← 回到學習單元</button>':''}${careerTab==='general-path'?renderGeneralPath():careerTab==='dialogue'?renderProDialogue():careerTab==='interp'?renderInterp():careerTab==='quiz'?renderCareerQuiz():careerTab==='general-register'?renderGeneralRegister():careerTab==='general-kanji'?renderGeneralKanji():careerTab==='general-particles'?renderGeneralParticles():careerTab==='related'?(general?renderGeneralReference():renderCareerRelated(c)):` ${upperStudy?'<p>先練日常會用到的說法。想練出差、接待，或查單元的其他內容，可從下拉清單選擇。</p>':general&&careerTab==='words'?'<p>依單元複習單字。</p>':''}${beginnerCount?`<p class="career-note">初級 ${beginnerCount} 句 · 可依情境挑選</p>`:''}${authored?`<button class="button secondary general-path-word-button" type="button" data-action="general-unit-return" data-group="${escapeHTML(careerGroup)}">回到本單元</button>`:''}${starterWordBanner}${groupPicker}${studyList('career',shown,(e,i)=>careerItem(wordView&&teachingWordBand(profile.job,e)!==e.level?{...e,level:teachingWordBand(profile.job,e)}:authored?{...e,...authored.get(e.jp)}:e,i,careerTab==='words'),'career-items',true)}`}<section class="career-training" aria-label="生活教材"><h2>生活教材</h2><div class="career-training-links"><button class="button secondary" data-action="jump-to-lessons" data-library="everyday"><strong>生活會話教材</strong><small>五句一組，練習日常對話</small></button><button class="button secondary" data-action="open-vocab-library" data-book="${general?dailyVocabularyBook():'VOCAB_DAILY'}"><strong>${general?'初級日語':'簡單生活日語'}</strong><small>從短句開始，再按情境補充單字</small></button></div></section><button class="button secondary block" data-route="home">回到首頁・所有教材</button></div>`;
  }

  const CTFE_PAGE_SIZE=10;
  const listPositions=new Map(), miniPools=new Map();
  let miniReview=null, recentMiniReview=null, miniRouteSerial=0, returnRoute=null;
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
    else if(scope==='lessons-modal')openGeneralLessonLibrary(generalLessonsReturnFocus,lessonLibraryEveryday);
    else if(scope==='grammar')openGrammarGuide();
    else if(scope.startsWith('unit:'))openVocabularyUnit(scope.slice(5));
    else if(scope.startsWith('book:'))openVocabularyLibraryModal(scope.slice(5));
    else if(scope.startsWith('phrase:'))openQuickPhraseCard(scope.slice(7));
    const p=document.querySelector(`[data-pager="${CSS.escape(scope)}"][data-pager-place="top"]`);
    if(p){p.scrollIntoView({block:'start',behavior:'instant'});p.querySelector('.ctfe-page-count')?.focus({preventScroll:true});}
  }
  // Full-page reading views share one navigation flow. Keep the origin DOM
  // so going back does not reset pagination, opened details, or search results.
  let studyShelf=null, studyShelfTrigger=null, studyShelfSerial=0;
  const studyShelfEntries=new Map();
  function rememberShelf(map,key,value){
    map.set(key,value);
    if(map.size>60)map.delete(map.keys().next().value);
  }
  function revealStudyShelf(entry){
    studyShelf?.page.remove();
    studyShelf=entry;
    main.hidden=true;
    document.body.dataset.studyShelf='true';
    main.after(entry.page);
  }
  function leaveStudyShelf(){
    ++shelfPositionToken;
    studyShelf?.page.remove();
    studyShelf=null;
    main.hidden=false;
    delete document.body.dataset.studyShelf;
  }
  let shelfPositionToken=0;
  function shelfPosition(element,y){
    const token=++shelfPositionToken;
    const restore=()=>{
      if(token!==shelfPositionToken)return;
      if(element?.isConnected)element.focus({preventScroll:true});
      window.scrollTo({top:y,behavior:'instant'});
    };
    restore();
    requestAnimationFrame(()=>{
      if(!element||element.isConnected)restore();
    });
  }
  function showStudyShelf(key,content){
    const parent=studyShelf;
    if(parent?.key===key){
      closeModal();
      const scroll=window.scrollY;
      const trigger=studyShelfTrigger;
      parent.page.innerHTML=parent.frame(content);
      const replacement=trigger?.dataset.action==='toggle-vocab-studied'
        ?parent.page.querySelector(`[data-action="toggle-vocab-studied"][data-id="${CSS.escape(trigger.dataset.id)}"]`):null;
      if(replacement)shelfPosition(replacement,scroll);
      return;
    }
    stopCTFESpeech();
    const preferred=studyShelfTrigger;
    const origin=(preferred?.isConnected?preferred:document.activeElement);
    const oldModal=parent?null:modalRoot.firstElementChild;
    const modalScroll=oldModal?.querySelector('[data-modal-panel]')?.scrollTop||0;
    const modalInert=!!$('#app')?.hasAttribute('inert');
    const overflow=document.body.style.overflow;
    if(oldModal)oldModal.remove();
    closeModal();
    const label=parent?.key.startsWith('book:')?'回到單字集':oldModal?.querySelector('.global-search-modal')?'回到搜尋結果':'返回上一頁';
    const back='<button class="button secondary small ctfe-shelf-back" type="button" data-action="study-shelf-back">← '+label+'</button>';
    const frame=html=>back+html+'<footer>'+back+'</footer>';
    const page=document.createElement('main');
    page.className='main-content ctfe-study-shelf';
    page.innerHTML=frame(content);
    const entry={key,frame,page,id:++studyShelfSerial,parent,origin,oldModal,modalScroll,modalInert,overflow,hash:location.hash,scroll:window.scrollY};
    if(parent){
      parent.resume=origin;
      parent.scrollOnChild=entry.scroll;
    }
    rememberShelf(studyShelfEntries,entry.id,entry);
    try{history.pushState({...viewState.route,ctfeShelf:entry.id},'');}catch(_){}
    revealStudyShelf(entry);
    shelfPosition(page.querySelector('h1'),0);
  }
  function restoreShelfOrigin(entry){
    leaveStudyShelf();
    if(entry.oldModal){
      modalRoot.replaceChildren(entry.oldModal);
      if(entry.modalInert)$('#app')?.setAttribute('inert','');
      document.body.style.overflow=entry.overflow;
      const panel=entry.oldModal.querySelector('[data-modal-panel]');
      if(panel)panel.scrollTop=entry.modalScroll;
    }
    const origin=entry.origin;
    const ref=origin?.dataset;
    const matching=ref?.action?Array.from(main.querySelectorAll('[data-action]')).find(b=>
      ['action','book','unit','grammar','card'].every(k=>b.dataset[k]===ref[k])):null;
    shelfPosition(origin?.isConnected?origin:matching||main,entry.scroll);
  }
  function backFromStudyShelf(){
    if(!studyShelf||studyShelf.returning)return;
    const entry=studyShelf;
    entry.returning=true;
    if(history.state?.ctfeShelf===entry.id){history.back();return;}
    if(entry.parent){
      revealStudyShelf(entry.parent);entry.parent.returning=false;
      shelfPosition(entry.origin,entry.scroll);
    }else restoreShelfOrigin(entry);
  }
  function resumeShelfHistory(marker){
    const current=studyShelf, next=studyShelfEntries.get(marker);
    if(next){
      if(modalRoot.firstElementChild&&next.oldModal===modalRoot.firstElementChild)modalRoot.firstElementChild.remove();
      closeModal();
      if(!current&&routeToHash(viewState.route)!==location.hash){viewState.route=routeFromHash();render();}
      const goingBack=current?.parent===next;
      next.returning=false;
      revealStudyShelf(next);
      shelfPosition(goingBack?current.origin:next.page.querySelector('h1'),goingBack?current.scroll:0);
      return true;
    }
    if(!current)return false;
    closeModal();
    if(location.hash===current.hash){
      let root=current;
      while(root.parent)root=root.parent;
      restoreShelfOrigin(root);return true;
    }
    leaveStudyShelf();return false;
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
    const questions=shuffle(distinct).slice(0,3).map(e=>{
      const listen=visibleTranslationMatch(e.jp,e.zh);
      return {e,listen,options:quizMeaningOptions(distinct,e,x=>x.zh,x=>x.jp,listen).slice(0,4)};
    });
    if(miniReview)return;
    const box=document.createElement('main');box.className='main-content ctfe-mini-review';box.setAttribute('aria-labelledby','ctfeMiniTitle');
    const careerCoins=(scope==='career'||scope==='career-dialogue')&&Boolean(profile);
    const kind=scope==='career-dialogue'?'phrases':careerTab;
    const heading=scope==='career-dialogue'?'這段對話的小練習':scope.startsWith('grammar-use:')?'這個句型的小練習':'這一頁的小練習';
    const modal=modalRoot.contains(trigger);
    const session={box,questions,heading,index:0,selected:null,correct:0,coinKeys:careerCoins?[]:null,coinJob:profile?.job,coinKind:kind,coinSet:careerCoins?coinKey(...distinct.map(e=>careerCoinItemKey(profile.job,kind,e)).sort()):null,coinReward:null,trigger,modal,source:location.hash,inert:$('#app')?.hasAttribute('inert'),scrollY:window.scrollY,overflow:document.body.style.overflow,id:++miniRouteSerial};
    try{history.pushState({...viewState.route,ctfeMini:session.id},'');}catch(_){}
    mountMiniReview(session);
  }
  function mountMiniReview(session){
    miniReview=recentMiniReview=session;
    session.returning=false;
    stopCTFESpeech();
    main.hidden=true;
    if(session.modal){
      modalRoot.hidden=true;
      document.body.style.overflow='';
      $('#app')?.removeAttribute('inert');
    }
    document.body.dataset.miniStudy='true';
    main.after(session.box);
    renderMiniReview();
    window.scrollTo({top:0,behavior:'instant'});
    $('#ctfeMiniTitle',session.box)?.focus({preventScroll:true});
  }
  function unmountMiniReview(restore){
    const session=miniReview;
    if(!session)return;
    miniReview=null;
    stopCTFESpeech();
    session.box.remove();
    main.hidden=false;
    delete document.body.dataset.miniStudy;
    if(session.modal){
      modalRoot.hidden=false;
      document.body.style.overflow=session.overflow;
      if(restore&&session.trigger.isConnected&&session.inert)$('#app')?.setAttribute('inert','');
    }
    if(!restore)return;
    const restoreOrigin=()=>{
      if(miniReview||location.hash!==session.source||!session.trigger.isConnected)return;
      window.scrollTo({top:session.scrollY,behavior:'instant'});
      session.trigger.focus({preventScroll:true});
    };
    restoreOrigin();
    requestAnimationFrame(restoreOrigin);
  }
  function returnFromMiniReview(){
    if(!miniReview||miniReview.returning)return;
    miniReview.returning=true;
    if(history.state?.ctfeMini===miniReview.id)history.back();
    else unmountMiniReview(true);
  }
  function renderMiniReview(){
    const q=miniReview;
    if(!q)return;
    const item=q.questions[q.index], finished=!item;
    const reward=q.coinReward&&{...q.coinReward,animate:!q.coinRewardPlayed};
    if(finished&&reward)q.coinRewardPlayed=true;
    q.box.innerHTML=`<header><button class="button secondary small ctfe-mini-back" type="button" data-action="mini-return">← 回到教材</button><h1 id="ctfeMiniTitle" tabindex="-1"${finished&&q.coinReward?' aria-describedby="ctfeMiniReward"':''}>${q.heading}</h1></header>
    ${finished?`<p>答對 ${q.correct} / ${q.questions.length} 題。</p>${q.coinReward?`<div id="ctfeMiniReward">${coinRewardMarkup(reward)}</div>`:''}<button type="button" class="button primary" data-action="mini-return">回到教材</button>`:
    `<p>第 ${q.index+1} / ${q.questions.length} 題 · 選出日語的意思</p>${q.coinKeys?'<details class="ctfe-mini-reward-rules"><summary>扭蛋幣獎勵說明</summary><p>每頁首次答對至少 2 道未計獎的題目，可獲得 300 枚扭蛋幣。</p></details>':''}${item.listen?`<div data-mini-prompt tabindex="-1">${quizListeningPrompt(item.e)}</div>`:`<h3 lang="ja" data-mini-prompt tabindex="-1">${escapeHTML(item.e.jp)}</h3>`}<div class="option-list">${item.options.map((x,i)=>`<button type="button" class="option-button ${q.selected!==null&&x===item.e.zh?'correct':q.selected===i?'wrong':''}" data-action="mini-answer" data-option="${i}" ${q.selected!==null?'disabled':''}>${escapeHTML(x)}</button>`).join('')}</div>
    ${q.selected===null?'':`<div class="ctfe-mini-answer-row"><p role="status">正確答案：${escapeHTML(item.e.zh)}</p><button class="button primary" type="button" data-action="mini-next">${q.index+1===q.questions.length?'看結果':'下一題 →'}</button></div>`}`}`;
  }

  let availableVoices = [];
  let toolboxReturnFocus = null;
  let generalLessonsReturnFocus=null, lessonLibraryEveryday=false;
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
      if (!saved) return {...clone(DEFAULT_STATE),welcomeOwnsStarter:!localStorage.getItem(PROFILE_KEY)};
      return {
        ...clone(DEFAULT_STATE),
        ...saved,
        settings: migrateSpeechSettings({ ...DEFAULT_STATE.settings, ...(saved.settings || {}) }, saved.settings),
        lessonStats: saved.lessonStats || {},
        lessonResume: saved.lessonResume && typeof saved.lessonResume==='object' && !Array.isArray(saved.lessonResume) ? saved.lessonResume : {},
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
        welcomeOwnsStarter:saved.welcomeOwnsStarter===true,
        gachaMilestones: normalizeMilestones(saved.gachaMilestones),
        manualUpdateClaims: normalizeManualUpdates(saved.manualUpdateClaims),
        careerCoinRewards: normalizeCareerCoins(saved.careerCoinRewards),
        toolCollection: normalizeToolState(saved.toolCollection, true),
        animalRewards: normalizeAnimalRewards(saved.animalRewards)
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
    return dueReviewIds().length + (state.grammarReview || []).length
      + generalMistakeRows('grammar').length + generalMistakeRows('reading').length + generalMistakeRows('register').length;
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
    return (state.review || []).filter(id => visibleReviewId(id)&&Number(reviewScheduleFor(id).dueAt || 0) <= now);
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

  // A translation quiz should not reward copying the same visible kanji.
  const QUIZ_HAN_VARIANTS=Object.freeze({学:'學',国:'國',会:'會',体:'體',気:'氣',電:'電',圧:'壓',温:'溫',検:'檢',機:'機',変:'變',発:'發',車:'車',台:'臺',対:'對',図:'圖',転:'轉',単:'單',楽:'樂',歴:'歷',読:'讀',薬:'藥',線:'線',験:'驗',点:'點',帰:'歸',広:'廣',関:'關',実:'實',業:'業',応:'應',処:'處',号:'號',帯:'帶',売:'賣',続:'續',済:'濟',過:'過',両:'兩',総:'總',数:'數',予:'預',歩:'步',当:'當',場:'場',作:'作',説:'說',駅:'驛',掲:'揭',取:'取',産:'產',湾:'灣',画:'畫',区:'區'});
  function quizVisibleKey(text){
    return String(text||'').normalize('NFKC').toLowerCase()
      .replace(/[\p{White_Space}\p{Punctuation}\p{Symbol}]/gu,'')
      .replace(/\p{Script=Han}/gu,c=>QUIZ_HAN_VARIANTS[c]||c);
  }
  function visibleTranslationMatch(jp,zh){
    const a=quizVisibleKey(jp),b=quizVisibleKey(zh);
    if(!a||!b)return false;
    if(a===b)return true;
    // Shared multi-character wording can disclose the answer even in a long sentence.
    const chunks=a.match(/\p{Script=Han}{2,}/gu)||[];
    if(chunks.some(w=>[...w].slice(1).some((c,i)=>b.includes(w[i]+c))))return true;
    if(/^\p{Script=Han}$/u.test(a)&&b.includes(a))return true;
    const hA=a.match(/\p{Script=Han}/gu)?.join('')||'',hB=b.match(/\p{Script=Han}/gu)?.join('')||'';
    if(!hA||!hB)return false;
    if(hA.length>=2&&hB.includes(hA)&&hA.length/a.length>=0.66&&hA.length/hB.length>=0.66)return true;
    return hA===hB&&hA.length>=2&&hA.length/a.length>=0.55;
  }
  function generalUniqueHanCue(jp,zh,options){
    const cueKey=text=>quizVisibleKey(text).replaceAll('録','錄');
    const answer=cueKey(zh);
    const alternatives=options.map(cueKey).filter(opt=>opt!==answer);
    return [...(cueKey(jp).match(/\p{Script=Han}/gu)||[])].some(char=>
      !'一二三四五六七八九十百千万人年月日間時何上下大小現在方'.includes(char) &&
      answer.includes(char) && alternatives.every(opt=>!opt.includes(char)));
  }
  const quizContrastTerms=[['電流','電壓','電力','電源']];
  function quizMeaningOptions(pool,item,getter=x=>x.zh,promptGetter=x=>x.jp,listen=false){
    const normalized=quizVisibleKey(getter(item));
    const spoken=quizVisibleKey(item.reading||item.kana||'');
    const peers=listen&&quizContrastTerms.find(group=>group.includes(getter(item)));
    const allowed=pool.filter(x=>quizVisibleKey(getter(x))!==normalized
      && (!listen||!spoken||quizVisibleKey(x.reading||x.kana||'')!==spoken));
    const ranked=shuffle(allowed).map(x=>[x,quizChoiceScore(item,x,getter,listen)]).sort((x,y)=>y[1]-x[1]).map(([x])=>x);
    const answerParts=quizOptionParts(getter(item));
    const seen=new Set([...answerParts,normalized]);
    const options=[getter(item)];
    for(const value of [...(peers||[]),...ranked.filter(x=>quizVisibleKey(promptGetter(x))!==quizVisibleKey(promptGetter(item))).map(getter)]){
      const key=quizVisibleKey(value);
      const parts=quizOptionParts(value);
      if(!key||seen.has(key)||parts.some(p=>seen.has(p)))continue;
      parts.forEach(p=>seen.add(p));seen.add(key);options.push(value);
      if(options.length===4)break;
    }
    return shuffle(options);
  }
  function quizOptionParts(value){
    return String(value||'').split(/[／/；;]/u).map(quizVisibleKey).filter(Boolean);
  }
  function quizChoiceScore(a,b,getter=x=>x.zh,listen=false){
    const av=String(getter(a)||''),bv=String(getter(b)||'');
    const ar=quizVisibleKey(a.reading||a.kana||''),br=quizVisibleKey(b.reading||b.kana||'');
    const ac=quizVisibleKey(av),bc=quizVisibleKey(bv);
    const pos=a.pos&&a.pos===b.pos?4:0;
    const shape=(!/[？?]/.test(av)===!/[？?]/.test(bv)?3:0)+(!/[！!]/.test(av)===!/[！!]/.test(bv)?1:0);
    const len=Math.min(12,Math.abs(ac.length-bc.length));
    const same=[...new Set(ac)].filter(c=>bc.includes(c)).length;
    return pos+shape+same*2-len+(listen&&ar&&br&&ar[0]===br[0]?3:0);
  }

  function quizListeningPrompt(entry){
    const raw=entry.reading||entry.kana||'';
    const kana=/[ぁ-ゖァ-ヺ]/u.test(raw)&&!/[\p{Script=Han}A-Za-z]/u.test(raw)?katakanaToHiragana(raw):'';
    // In General, optional listening subtitles respect the same level-specific
    // preference as the answer. Use the checked cue, not a raw particle guess.
    const general=profile?.job==='general';
    const zhuyin=kana?(general?(showZhuyin(entry.level)?zhuyinFor(entry):''):kanaToZhuyin(kana,entry.romaji)):'';
    const cue=general&&zhuyin?renderZhuyinCue(entry,true):'';
    return `<small class="question-type">先聽日語，再選中文意思</small>${applicationAudio(entry.audioJp||entry.jp,'聽日語')}${kana?`<details class="application-details quiz-listen-hint"><summary>需要提示？顯示假名${zhuyin?'和近似注音':''}</summary><div lang="ja">${escapeHTML(kana)}</div>${cue||(zhuyin?`<small>近似注音：${escapeHTML(zhuyin)}</small>`:'')}</details>`:''}`;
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
    return matches.length===1?parts.map((part,i)=>matches[0][i]?`<ruby class="navi-ruby${matches[0][i].length>=9?' is-long-reading':''}">${escapeHTML(part)}<rt>${escapeHTML(matches[0][i])}</rt></ruby>`:escapeHTML(part)).join(''):escapeHTML(src);
  }
  function renderRuby(jp, reading, show = state.settings.showReading) {
    return rubyBase(jp,reading,show);
  }
  function learnerText(e, cues=false){
    const jp=e.jp||'',reading=e.reading||e.kana||e.sound||'';
    const spoken=checkedSpokenForm(jp);
    const completeSpoken=spoken&&/[ぁ-ゖァ-ヺ]/u.test(spoken)&&!/[\p{Script=Han}\p{Script=Latin}\p{Number}]/u.test(spoken);
    const tokens=reviewedCueParts[PHRASE_CUE_KEY(jp)]?.map(([jp,sound])=>({jp,sound}))||entryBreakdown(e);
    // Speech overrides may replace only the ambiguous word. A mixed written
    // sentence is not a whole-sentence reading and must not erase authored ruby.
    let text=completeSpoken?rubyBase(jp,spoken):'';
    if(!text.includes('<ruby '))text=rubyBase(jp,reading);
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
  for(const card of allQuickCards)(card.items||[]).forEach(e=>{rememberPronunciation(e);rememberPronunciation({jp:e.replyJp,reading:e.replyReading,romaji:e.replyRomaji});});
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
    'ここに置いてもいいですか':[['ここに','ここに','koko ni'],['置いても','おいても','oite mo'],['いいですか','いいですか','ii desu ka']],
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
    window.CTFEKanaRecordings?.stop();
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
    "魯肉飯って何が入っているんですか":"ルーローハンって、何が入っているんですか",
    "助かりますどのミスが減る想定かも一文添えてください":"助かります。どのミスが減る想定かもいちぶん添えてください",
    // Scoped readings for 方: sense varies between an option, a person, a method, and a direction.
    "無理に十語覚えるより気持ちよく朝を過ごす方が大切だよ":"無理に十語覚えるより、気持ちよく朝を過ごすほうが大切だよ",
    "今日は休みなら好きな過ごし方をしてね":"今日は休みなら、好きな過ごしかたをしてね",
    "眠ってから学ぶ方が何度もやり直すより楽なこともあるよ":"眠ってから学ぶほうが、何度もやり直すより楽なこともあるよ",
    "この工具の使い方が気になる紹介を見てみよう":"この工具の使いかたが気になる？紹介を見てみよう",
    "運転見合わせと聞きました別の行き方はありますか":"運転見合わせと聞きました。別の行きかたはありますか",
    "台湾では都市を走るMRTの呼び方です":"台湾では、都市を走るMRTの呼びかたです",
    "共通の説明は午後にし後から来る方はそこで合流していただきます":"共通の説明は午後にし、後から来るかたはそこで合流していただきます",
    "実習担当の方に問い合わせてあります返事が来たら私から連絡します":"実習担当のかたに問い合わせてあります。返事が来たら私から連絡します",
    "最後にこの方法の限界にも触れていますノートには両方の読み方とそれぞれの根拠を残しましょう":"最後にこの方法の限界にも触れています。ノートには両方の読みかたと、それぞれの根拠を残しましょう",
    "第三段落です違う見方をした理由も聞きたいです":"第三段落です。違う見かたをした理由も聞きたいです",
    "では新しい進め方を今からグループに送ります":"では、新しい進めかたを今からグループに送ります",
    "活動中に撮影しますが公開するのは一部の写真だけです写りたくない方はいらっしゃいますか":"活動中に撮影しますが、公開するのは一部の写真だけです。写りたくないかたはいらっしゃいますか",
    "授業を担当する先生の許可が必要です学生が映り込む撮り方は避けてください":"授業を担当する先生の許可が必要です。学生が映り込む撮りかたは避けてください",
    "大事な論点ですただ次の方の持ち時間も確保したいと思います":"大事な論点です。ただ、次のかたの持ち時間も確保したいと思います",
    "再発を防ぐために確認のやり方は変えましたか":"再発を防ぐために、確認のやりかたは変えましたか",
    "読み方は「はせがわ」でよろしいですか":"読みかたは「はせがわ」でよろしいですか",
    "後の便の方は最初の見学には間に合いません":"後の便のかたは、最初の見学には間に合いません",
    "わかりました担当の方が来たら会社名と名前を伝えます":"わかりました。担当のかたが来たら、会社名と名前を伝えます",
    "試運転は午後の予定ですが品質担当の方も来られますか":"試運転は午後の予定ですが、品質担当のかたも来られますか",
    "担当の方は席にいますか":"担当のかたは席にいますか",
    "交換した方がいいです":"交換したほうがいいです",
    "使い方を教えてください":"使いかたを教えてください",
    "こちらの方が安いです":"こちらのほうが安いです",
    "袋入りの方にします":"袋入りのほうにします",
    "上の方に少し段を入れてください":"上のほうに少し段を入れてください",
    "この方をお願いすると指名料はかかりますか":"このかたをお願いすると、指名料はかかりますか",
    "駅員さんに乗り換え方を聞きました":"駅員さんに乗り換えかたを聞きました",
    "このお名前の読み方を教えてください":"このお名前の読みかたを教えてください",
    "次の組の方は中にお入りください":"次の組のかたは中にお入りください",
    "恐れ入りますが担当の方におつなぎください":"恐れ入りますが、担当のかたにおつなぎください",
    "担当の方をお願いします":"担当のかたをお願いします",
    "配達の方に「本人でなくても受け取れますか」と確認しよう":"配達のかたに「本人でなくても受け取れますか？」と確認しよう",
    "材料は教室で用意します持ち帰りを希望する方はふた付きの容器をご持参ください":"材料は教室で用意します。持ち帰りを希望するかたは、ふた付きの容器をご持参ください",
    "このお菓子を一箱ください":"このお菓子をひとはこください",
    "ご飯は一人分だけお願いします":"ご飯はひとりぶんだけお願いします",
    "ここから駅まで歩いて何分ですか":"ここから駅まで歩いてなんぷんですか",
    "一階の入口で待ち合わせましょう":"いっかいの入口で待ち合わせましょう",
    "朝の五分も自分のための時間だよ":"朝のごふんも、自分のための時間だよ",
    "一分一分を全部予定で埋めなくてもいい自分の時間を残してね":"いっぷんいっぷんを全部予定で埋めなくてもいい。自分の時間を残してね",
    "今日もお疲れ様寝る前に五分だけ学ぼう途中で眠ってしまっても大丈夫だよ":"今日もお疲れ様。寝る前にごふんだけ学ぼう。途中で眠ってしまっても大丈夫だよ",
    "五分経ったやめたかったらここで終わろう":"ごふん経った？やめたかったらここで終わろう",
    "月曜の五分もいい始まりだよ":"月曜のごふんも、いい始まりだよ",
    "週末の五分は日本語を聞くだけでもいいよ":"週末のごふんは、日本語を聞くだけでもいいよ",
    "今日は一分だけでも新しい始まりだよ":"今日はいっぷんだけでも、新しい始まりだよ",
    "歩いて何分ですか":"歩いてなんぷんですか",
    "はい案内係が五分ほどで迎えに伺います":"はい、案内係がごふんほどで迎えに伺います",
    "電車の遅延で集合に十五分ほど遅れそうです":"電車の遅延で、集合にじゅうごふんほど遅れそうです",
    "日付が五月九日のほうを使ってください":"日付が五月ここのかのほうを使ってください",
    "三分ぐらいです":"さんぷんぐらいです",
    "四月八日水曜日の午後二時に台北駅でよろしいでしょうか":"四月ようか、水曜日の午後二時に台北駅でよろしいでしょうか",
    "通常なら四十分ほどです":"通常ならよんじゅっぷんほどです",
    "では三十分早く集まれるか確認してから申し込みます":"では、さんじゅっぷん早く集まれるか確認してから申し込みます",
    "残り一分ですまとめに入ってください":"残りいっぷんです。まとめに入ってください",
    "五月八日のファイルは使わないんですね":"五月ようかのファイルは使わないんですね",
    "はい今の数字は九日のファイルに入っています":"はい。今の数字はここのかのファイルに入っています",
    "受付締切は開始の十五分前です":"受付締切は開始のじゅうごふん前です",
    "八日に日本へ行きます":"ようかに日本へ行きます",
    "会議に10分ほど遅れます":"会議にじゅっぷんほど遅れます",
    "八月二十四日で合ってますか":"八月にじゅうよっかで合ってますか",
    "十日じゃなくて十時です":"とおかじゃなくて、十時です",
    "十時に出発します受付は出発の十五分前までにお済ませください遅れる場合は出発前にご連絡ください":"十時に出発します。受付は出発のじゅうごふん前までにお済ませください。遅れる場合は、出発前にご連絡ください",
    "一階のロビーにいます":"いっかいのロビーにいます",
    "二人並んで座れる席はありますか":"ふたり並んで座れる席はありますか",
    "一本早い列車に変更できますか":"いっぽん早い列車に変更できますか",
    "私一人では判断できないので持ち帰ってもよろしいでしょうか":"私ひとりでは判断できないので、持ち帰ってもよろしいでしょうか",
    "四人だと何品くらいが目安ですか":"よにんだと何品くらいが目安ですか",
    "二階の洗濯機が洗っている途中で止まりました":"にかいの洗濯機が、洗っている途中で止まりました",
    "同じ段落を二人が修正していたので差分を先に整理しました":"同じ段落をふたりが修正していたので、差分を先に整理しました",
    "当日の係が二人来られなくなりました配置をどうしましょうか":"当日の係がふたり来られなくなりました。配置をどうしましょうか",
    "ボールペンは五本入りです何袋注文しますか":"ボールペンはごほん入りです。なんふくろ注文しますか",
    "この切符なんですが一本早い列車に変更できますか":"この切符なんですが、いっぽん早い列車に変更できますか",
    "一人分お願いします":"ひとり分お願いします",
    "場所は一階ですか":"場所はいっかいですか",
    "一人でも食べやすいものはありますか":"ひとりでも食べやすいものはありますか",
    "一階の受付の前です":"いっかいの受付の前です",
    "十本ほしいので二袋お願いします":"じゅっぽんほしいので、ふたふくろお願いします",
    "あと四本必要です":"あとよんほん必要です",
    "人数が一人増えました":"人数がひとり増えました",
    "子どもは四人です":"子どもはよにんです",
    "一本早い電車に変更できますか":"いっぽん早い電車に変更できますか",
    "二人で並んで座れますか":"ふたりで並んで座れますか",
    "一階のトイレは清掃中です二階のトイレをご利用ください":"いっかいのトイレは清掃中です。にかいのトイレをご利用ください",
    "場所が変更になりました三階ではなく二階です":"場所が変更になりました。さんがいではなく、にかいです",
    "少し間が空いても以前の努力が無駄になったわけじゃないよ":"少し間があいても、以前の努力が無駄になったわけじゃないよ",
    "今日の空き時間を全部勉強に使わなくていいよ":"今日のあき時間を全部勉強に使わなくていいよ",
    "アンケートの回答者は正確に何人でしたか":"アンケートの回答者は正確になんにんでしたか",
    "明日の午後何人で会議室を使いますか":"明日の午後、なんにんで会議室を使いますか",
    "その市場は一般の人も買い物に来るんですか":"そのいちばは一般の人も買い物に来るんですか",
    "卵焼きを薄い生地で巻いた蛋餅がおすすめです":"卵焼きを薄いきじで巻いた、蛋餅がおすすめです",
    "薄い生地に卵を重ねて焼き巻いて食べます":"薄いきじに卵を重ねて焼き、巻いて食べます",
    "傘生地には穴がありません":"かさきじには穴がありません",
    "はいオンラインでは表情や周囲の様子を十分に記録できなかったと書きます":"はい。オンラインでは表情や周囲の様子をじゅうぶんに記録できなかった、と書きます",
    "電車に十分の遅れが出ています":"電車にじゅっぷんの遅れが出ています",
    "引き落とし日は二十日です":"引き落とし日ははつかです",
    "応急処置だけで何日くらい持ちますか":"応急処置だけでなんにちくらい持ちますか",
    "船便だと何日くらいかかりますか":"船便だとなんにちくらいかかりますか",
    "前より上手です":"前よりじょうずです",
    "今夜二人で空いてますか":"今夜、ふたりであいてますか",
    "テーブル席が空くまで待ちます":"テーブル席があくまで待ちます",
    "五〇三号室です空いていれば部屋を替えていただけますか":"ごーまるさんごうしつです。あいていれば、部屋を替えていただけますか",
    "十時までに京都に着きたいんですが指定席は空いていますか":"十時までに京都に着きたいんですが、指定席はあいていますか",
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
    'この一文を読んでください':'このいちぶんを読んでください',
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
    '駅から会場までの所要時間は十分です':'駅から会場までの所要時間はじゅっぷんです',
    '色は二袋とも黒でいいですか':'色はふたふくろとも黒でいいですか',
    '五本入りのペンを二袋注文します':'ごほん入りのペンをふたふくろ注文します',
    '一袋だけください':'ひとふくろだけください',
    '再確認をお願いした十個のうち今は何個まで終わりましたか':'再確認をお願いしたじゅっこのうち、今はなんこまで終わりましたか',
    '七個は終わりましたが残りはまだ確認中です':'ななこは終わりましたが、残りはまだ確認中です',
    '六つ必要です':'むっつ必要です',
    '次の角を右に曲がってください':'次のかどを右に曲がってください',
    '小籠包も人気があります':'しょうろんぽうもにんきがあります',
    '空いているロッカーを使います':'あいているロッカーを使います',
    '空き区画はありますか':'あき区画はありますか',
    '残り運転時間は十分です':'残り運転時間はじゅっぷんです',
    '最初の三十分は基本料金に含まれます':'最初のさんじゅっぷんは基本料金に含まれます',
    '請求対象期間は先月の一日から末日までです':'請求対象期間は先月のついたちから末日までです',
    '今期は実習枠が空かなかったので一日の職場見学を代替案として考えています':'今期は実習枠があかなかったので、いちにちの職場見学を代替案として考えています',
    '締め切りを一日前倒しできますか':'締め切りをいちにち前倒しできますか',
    '可能でしたら納品を一日早めていただけますか':'可能でしたら、納品をいちにち早めていただけますか',
    '納期を一日延ばせますか':'納期をいちにち延ばせますか',
    '二十分ほど待ちます':'にじゅっぷんほど待ちます',
    '確認にかかる時間は十分が目安です':'確認にかかる時間はじゅっぷんが目安です',
    '十分予熱します':'じゅっぷんよねつします',
    '三十分浸漬します':'さんじゅっぷんしんせきします',
    'こんにちは今日は暑いですね':'こんにちわ。きょうわあついですね',
    'そうですね朝から暑いですね':'そうですね。あさからあついですね',
    '五分間攪拌します':'ごふんかんかくはんします',
    '圧力計を見てください':'あつりょくけいおみてください',
    '締付トルクを確認します':'しめつけトルクおかくにんします',
    "今夜予約している林ですが到着が十時を過ぎそうです":"今夜予約しているリンですが、到着が十時を過ぎそうです",
    "台湾から参りました林と申します":"台湾から参りました、リンと申します",
    "内線は二一ゼロです":"内線は、に、いち、ゼロです",
    "二一ゼロですね":"に、いち、ゼロですね"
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
  function speakText(text, slow = false, requireJapanese = true, linePauseMs = 0) {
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
    const chunks=linePauseMs?sentence.split('。').map(row=>row.trim()).filter(Boolean):slow?slowSpeechChunks(sentence):[sentence];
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
          speechPauseTimer=setTimeout(()=>{speechPauseTimer=null;read(index+1);},typeof linePauseMs==='function'?linePauseMs(index):linePauseMs||(/[。！？!?…]$/.test(chunks[index])?420:320));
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

  function coinTokenMarkup(){
    return `<span class="ctfe-coin-token" aria-hidden="true"><svg viewBox="0 0 32 32" width="32" height="32" focusable="false"><circle class="ctfe-coin-token-rim" cx="16" cy="16" r="12.4"/><path class="ctfe-coin-token-seal" d="M16 7.9l7 4.05v8.1l-7 4.05-7-4.05v-8.1z M16 12.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z"/><path class="ctfe-coin-token-glint" d="M6.1 12.6a10.7 10.7 0 0 1 4.2-5.4"/></svg></span>`;
  }

  function coinCounterMarkup(from,balance,animate=true){
    const last=coinDisplay(balance);
    if(!animate||from===balance)return `<b class="ctfe-roll-fixed">${last}</b>`;
    const first=coinDisplay(from).replace(/[^0-9]/g,'').padStart(last.replace(/[^0-9]/g,'').length,'0');
    let index=0;
    const reels=[...last].map(ch=>{
      if(!/[0-9]/.test(ch))return `<span class="ctfe-roll-separator">${ch}</span>`;
      const offset=index++,initial=Number(first[offset]),target=Number(ch);
      const steps=10+(target-initial+10)%10;
      return `<span class="ctfe-roll-digit"><span class="ctfe-roll-strip" style="--reel-end:-${steps}em;--reel-delay:${offset*45}ms">${Array.from({length:steps+1},(_,i)=>`<i>${(initial+i)%10}</i>`).join('')}</span></span>`;
    }).join('');
    return `<b class="ctfe-roll-static">${last}</b><span class="ctfe-roll" aria-hidden="true">${reels}</span>`;
  }
  function coinRewardMarkup({amount,balance,detail,animate=true}){
    return `<div class="ctfe-coin-reward">${coinTokenMarkup()}<div class="ctfe-coin-reward-copy"><strong class="ctfe-coin-reward-amount"><b>＋${coinDisplay(amount)}</b> <span>枚扭蛋幣</span></strong><span class="ctfe-coin-reward-balance">目前共有 ${coinCounterMarkup(Math.max(0,balance-amount),balance,animate)} 枚</span>${detail?`<small>${escapeHTML(detail)}</small>`:''}</div></div>`;
  }
  function showWelcomeReward(amount,balance){
    if(document.hidden)return;
    const box=document.createElement('dialog');
    if(typeof box.showModal!=='function'){showCoinReward(amount,balance,'註冊完成！');return;}
    dismissCoinReward();
    box.className='ctfe-welcome-dialog';
    box.setAttribute('aria-labelledby','ctfeWelcomeTitle');
    box.setAttribute('aria-describedby','ctfeWelcomeReward');
    const ribbons=Array.from({length:14},(_,i)=>{
      const angle=(12+i*156/13)*Math.PI/180, distance=35+(i%3)*11;
      return `<i style="--dx:${Math.round(Math.cos(angle)*distance)}px;--dy:${Math.round(Math.sin(angle)*distance)}px;--twist:${i*39}deg;--ribbon:${['#edb852','#a9dbbd','#ec8f76','#fff1b4'][i%4]}"></i>`;
    }).join('');
    box.innerHTML=`<div class="ctfe-welcome-shell" aria-hidden="true"><svg viewBox="0 0 152 104" width="152" height="104" focusable="false"><path d="M76 1v22" stroke="#ffdd8e" stroke-width="2"/><path class="ctfe-kusudama-left" d="M76 23a28 28 0 0 0 0 56z"/><path class="ctfe-kusudama-right" d="M76 23a28 28 0 0 1 0 56z"/><path class="ctfe-kusudama-streamers" d="M76 41v56M76 45Q55 65 64 91M76 45q21 20 12 46" fill="none" stroke="#ffda83" stroke-width="3" stroke-linecap="round"/><circle cx="76" cy="23" r="3.3" fill="#fff1b8"/></svg><span class="ctfe-welcome-ribbons">${ribbons}</span></div><small>CTFE JAPANESE E-LEARNING</small><h2 id="ctfeWelcomeTitle">註冊完成！</h2><div id="ctfeWelcomeReward">${coinRewardMarkup({amount,balance,detail:'初次註冊禮，可以抽一次扭蛋。'})}</div><form method="dialog"><button class="button primary" autofocus>開始學習</button></form>`;
    document.body.append(box);
    welcomeDialog=box;
    box.addEventListener('close',()=>{
      if(welcomeDialog===box)welcomeDialog=null;
      box.remove();
      const target=main.querySelector('[data-action="career-from-home"]')||main.querySelector('h1');
      if(target)target.focus({preventScroll:true});
    },{once:true});
    try{box.showModal();}catch(_){box.remove();welcomeDialog=null;showCoinReward(amount,balance,'註冊完成！');}
  }
  window.addEventListener('pagehide',()=>{if(welcomeDialog?.open)welcomeDialog.close();});
  function showCoinReward(amount,balance,detail=''){
    if(amount<=0)return;
    const reward={amount,balance,detail};
    // Native modal dialogs sit above fixed positions. Put the reward on the
    // quiz result instead, keeping the amount visible until the learner leaves.
    if(miniReview?.box?.open){
      const previous=miniReview.coinReward;
      if(previous)reward.amount+=previous.amount;
      miniReview.coinReward=reward;
      miniReview.coinRewardPlayed=false;
      if(miniReview.index>=miniReview.questions.length)renderMiniReview();
      return;
    }
    const header=document.querySelector('.app-header');
    if(header)coinRewardRoot.style.setProperty('--ctfe-coin-notice-y',Math.max(12,Math.round(header.getBoundingClientRect().bottom)+8)+'px');
    if(document.hidden)return;
    dismissCoinReward();
    coinRewardRoot.innerHTML=coinRewardMarkup(reward);
    const notice=coinRewardRoot.firstElementChild;
    notice.addEventListener('animationend',event=>{
      if(event.target===notice&&event.animationName==='ctfe-reward-fade'&&coinRewardRoot.firstElementChild===notice)dismissCoinReward();
    });
    coinTimer=setTimeout(()=>{
      if(coinRewardRoot.firstElementChild===notice)dismissCoinReward();
    },coinNoticeDuration);
  }

  function searchText(...values) {
    return values.flat(Infinity).map(value => {
      if (value && typeof value === 'object') return Object.values(value).join(' ');
      return value == null ? '' : String(value);
    }).join(' ').toLocaleLowerCase('zh-Hant');
  }

  function generalSearchResults(includes){
    if(!generalBusiness())return [];
    const quick=independentQuickCards.flatMap(c=>c.items.filter(i=>includes(c.titleZh,i.jp,i.reading,i.zh,i.replyJp,i.replyReading,i.replyZh)).map(i=>({
      type:'一般・一句日語',title:i.jp,subtitle:i.zh,
      button:`data-action="general-search-quick" data-card="${escapeHTML(c.id)}" data-item="${escapeHTML(i.id)}"`
    }))).slice(0,6);
    const grammar=generalGrammar.filter(u=>includes(u.title,u.rule,
      u.examples.map(e=>[e.jp,e.reading,e.zh]),u.questions.map(q=>[q.scene,q.prompt,q.jp,q.reading,q.note]))).slice(0,4).map(u=>({
        type:'一般・生活文法',title:u.title,subtitle:u.level,
        button:`data-action="general-search-unit" data-module="grammar" data-unit="${escapeHTML(u.id)}"`
    }));
    const reading=generalReading.flatMap(u=>u.questions.filter(q=>includes(u.title,q.left+q.term+q.right,q.answer,q.note)).map(q=>({
      type:'一般・生活讀音',title:q.term,subtitle:q.left+q.term+q.right,
      button:`data-action="general-search-unit" data-module="reading" data-unit="${escapeHTML(u.id)}"`
    }))).slice(0,6);
    return [...quick,...grammar,...reading];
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
    const lessonResults = (profile?.job==='general'&&LIFE_LESSONS.length?currentLifeLessons():DATA.lessons).filter(lesson => includes(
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
    const vocabularyResults=showGeneralVocabulary()?generalVocabUnits.filter(unit=>includes(unit.titleZh,unit.goalZh,unit.items.map(item=>[item.jp,item.reading,item.zh,item.exampleJp,item.exampleZh]))).map(unit=>({
      type:'一般日常單字',title:unit.titleZh,subtitle:unit.goalZh,
      button:`data-action="open-vocab-unit" data-unit="${escapeHTML(unit.unitId)}"`
    })):[];
    const results = [...generalSearchResults(includes), ...lessonResults, ...vocabularyResults, ...dictionaryResults];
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
    if(miniReview){unmountMiniReview(false);replace=true;}
    if(studyShelf)leaveStudyShelf();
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
    if (route.name === 'quiz') return `#quiz/${route.lessonId}${Number.isInteger(route.sessionIndex)?'/'+route.sessionIndex:''}`;
    return `#${route.name}`;
  }
  function routeFromHash() {
    const [name, lessonId, index] = (location.hash.replace(/^#/, '') || 'home').split('/');
    if (name === 'study' && lessonMap.has(lessonId)) return {name, lessonId, index:Math.max(0, Math.floor(Number(index || 0) || 0))};
    if (name === 'quiz' && lessonMap.has(lessonId)) return /^[0-3]$/.test(index||'')?{name,lessonId,sessionIndex:Number(index)}:{name,lessonId};
    if (['home','wordbook','dictionary','reading','writing','review','progress','particles','general-grammar','general-reading','career','animals'].includes(name)) return {name};
    return {name:'home'};
  }
  function updateNav() {
    const routeName = viewState.route.name;
    document.body.dataset.route = routeName;
    const floatingBack=$('.ctfe-study-navigation [data-action="study-return"]');
    if(floatingBack)floatingBack.hidden=routeName==='home';
    $$('.ctfe-route-return').forEach(nav=>nav.hidden=routeName==='home');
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
      case 'animals': renderAnimals(); break;
      case 'study': renderStudy(viewState.route.lessonId, viewState.route.index); break;
      case 'quiz': renderQuiz(viewState.route.lessonId); break;
      case 'reading': renderReading(); break;
      case 'writing': renderWriting(); break;
      case 'review': renderReview(); break;
      case 'progress': renderProgress(); break;
      case 'particles': renderParticles(); break;
      case 'general-grammar': renderGeneralGrammar(); break;
      case 'general-reading': renderGeneralReading(); break;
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
    main.innerHTML=`<div class="page particle-page"><button class="button secondary small" data-route="home">← 回首頁</button><header class="particle-hero"><div class="particle-kicker">CTFE · PARTICLES</div><h1>${canUseGeneralGrammar()?'共用教材｜日語助詞專區':'日語助詞專區'}</h1><p>選一個助詞看例句。</p>${canUseGeneralGrammar()?'<p>部分例句來自職場。想練生活情境，請回到一般會話的專屬教材。</p><button class="button secondary small" type="button" data-action="gg-open">回到生活文法・助詞</button>':''}<div class="particle-metrics">${particleData.parts.length} 個助詞 · ${particleData.parts.reduce((n,p)=>n+p.examples.length,0)} 個短句 · ${particleData.pairs.length} 組比較 · ${particleData.quiz.length} 題練習</div></header><div class="particle-tabs" aria-label="學習方式">${tabs.map(([id,label])=>`<button data-action="particle-tab" data-tab="${id}" aria-pressed="${particleTab===id}" class="${particleTab===id?'selected':''}">${label}</button>`).join('')}</div>${content}<p class="particle-foot">「は、へ、を」當助詞時，讀作「わ、え、お」。</p></div>`;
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
    const quickScope=visibleQuickCards();
    const quickTotal=quickScope.length;
    const quickDone=(state.quickPhraseDone||[]).filter(id=>quickScope.some(c=>c.id===id)).length;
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

  // One durable receipt per Taipei date; never increments a shared counter.
  const DAILY_LOGIN_PREFIX='ctfe-daily-open-v1:';
  const DAILY_LOGIN_REWARD=1; // One existing reward unit is 100 displayed coins.
  function dailyLoginCoinUnits(storage) {
    try{
      storage=storage||localStorage;
      let n=0;
      for(let i=0;i<storage.length;i++){
        const key=storage.key(i);
        if(key?.startsWith(DAILY_LOGIN_PREFIX)
           && /^\d{4}-\d{2}-\d{2}$/.test(key.slice(DAILY_LOGIN_PREFIX.length))
           && storage.getItem(key)==='1')n++;
      }
      return n*DAILY_LOGIN_REWARD;
    }catch{return 0;}
  }
  function claimDailyLogin(day,storage) {
    if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
    try{
      storage=storage||localStorage;
      const key=DAILY_LOGIN_PREFIX+day;
      if(storage.getItem(key)==='1')return false;
      storage.setItem(key,'1');
      return storage.getItem(key)==='1';
    }catch{return false;}
  }
  let dailyLoginShownDay='';
  function awardDailyLogin() {
    if(!profile||document.hidden)return;
    const day=taipeiDay();
    if(day===dailyLoginShownDay)return;
    dailyLoginShownDay=day;
    const claim=()=>{
      if(!profile||document.hidden||day!==taipeiDay()){
        if(dailyLoginShownDay===day)dailyLoginShownDay='';
        return;
      }
      if(!claimDailyLogin(day))return;
      refreshGachaHome(toolCollectionSummary());
      const notify=()=>{
        if(!document.hidden&&day===taipeiDay()){
          showCoinReward(DAILY_LOGIN_REWARD,toolCollectionSummary().balance,'每日開啟獎勵');
        }
      };
      if(welcomeDialog?.open)welcomeDialog.addEventListener('close',notify,{once:true});
      else if(coinRewardRoot.firstElementChild)setTimeout(notify,coinNoticeDuration+100);
      else notify();
    };
    // Locks suppress simultaneous notices where supported. Even without locks,
    // both tabs can store only the same receipt, so the wallet counts it once.
    if(navigator.locks?.request){
      void navigator.locks.request('ctfe-daily-open-v1',claim).catch(()=>{
        if(dailyLoginShownDay===day)dailyLoginShownDay='';
      });
    }else claim();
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
    const jp=japaneseTextKey(e.originalRewardJp||e.jp);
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
    // New installs receive the starter draw at registration; older installs retain their existing credit.
    const starterViaWelcome=state.welcomeOwnsStarter||profile?.starterCreditIncluded===true;
    const rewardCoins=TOOL_COLLECTION.reduce((sum,t)=>sum+(ids.has(t.id)&&!(starterViaWelcome&&t.id==='ktc-spanner')?gachaCoinsFor(t):0),0);
    return Math.max(0,Math.min(TOOL_COLLECTION.length*GACHA_COST,(profile?.welcomeCoins===true?WELCOME_REWARD:0)+m.studyDays+m.firstModes.length+(state.hiddenCoins?.length||0)+rewardCoins+careerCoinValue(state.careerCoinRewards)+state.manualUpdateClaims.filter(x=>x.extra).length)+dailyLoginCoinUnits()-(draws+normalizeAnimalRewards(state.animalRewards).unlocked.length)*GACHA_COST);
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
    latestToolCursors.clear();
    const latestHomePanel=$('.home-page > .ctfe-latest-tool', main);
    if(latestHomePanel)latestHomePanel.innerHTML=latestToolCardHTML();
    openToolboxModal(tool);
  }
  const TOOL_CHARACTER_PROFILES=Object.freeze({"spanner":["六角鎖定","逛老五金行"],"screwdriver":["十字一轉","修復老收音機"],"hex":["內六角精準轉","組模型機器人"],"combination":["雙面快切換","收集雙面小物"],"adjustable":["萬用開口","逛跳蚤市場"],"ratchet":["喀喀快轉","聽節拍器"],"nipper":["俐落剪線","編彩色手環"],"pliers":["滑牙救援","整理舊零件"],"longnose":["微件夾取","做微縮盆栽"],"cablecutter":["粗線俐落剪","整理音響線"],"cutter":["直線開箱","做紙雕卡片"],"pipecutter":["逐圈切管","畫同心圓"],"tape":["一拉就量","量老街店面的寬度"],"ruler":["直線校準","用方格本畫圖"],"caliper":["三向量測","量各種瓶蓋"],"feeler":["縫隙偵察","壓花做書籤"],"multimeter":["電路尋跡","玩電子積木"],"torque":["定扭鎖緊","整理單車工具"],"hammer":["敲擊微調","打節奏"],"drillbit":["木孔定位","觀察木頭紋路"],"saw":["手鋸推拉","做小木椅"],"riveter":["薄板扣合","收集牛仔扣"],"stripper":["剝皮留芯","編織彩線"],"solder":["微點接合","修老電子鐘"],"toolbox":["分類就位","替小物畫收納地圖"],"drill":["鑽鎖切換","組裝層架"],"circularsaw":["直切板材","畫木作設計圖"],"impact":["窄處鎖付","拼空間方塊"],"nailer":["細釘藏頭","做迷你相框"],"impact-makita":["靜音鎖付","聽雨聲"],"extra-01":["套住六角","收集舊螺帽"],"extra-02":["深處支援","用望遠鏡看鳥"],"extra-03":["T字穩旋","拼字母積木"],"extra-04":["環抱鎖定","看戒指工藝"],"extra-05":["一字對位","練寫招牌字"],"extra-06":["尺寸接力","交換拼圖"],"extra-07":["多段夾口","做各種夾子造型"],"extra-08":["圓管穩夾","研究水路圖"],"extra-09":["夾口扣鎖","收集各式扣件"],"extra-10":["扣環快拆","製作鑰匙圈"],"extra-11":["薄板剪形","剪金屬紙花"],"extra-12":["金屬桿俐落剪","做鐵線小雕塑"],"extra-13":["九十度校對","畫等角圖"],"extra-14":["水泡找平","走訪老建築"],"extra-15":["微距量測","量小石子的直徑"],"extra-16":["細微位移偵測","觀察鐘錶指針"],"extra-17":["遠距測溫","記下不同茶的水溫"],"extra-18":["鉗口測流","讀電路漫畫"],"extra-19":["柔面敲合","玩軟木拼圖"],"extra-20":["表面磨平","保養手作模型"],"extra-21":["中心標記","練習點描"],"extra-22":["內牙成形","畫螺旋紋"],"extra-23":["穩穩固定","壓葉做標本"],"extra-24":["潤滑到位","保養自行車"],"extra-25":["電動快轉","組裝小家具"],"extra-26":["工位照明","夜裡觀察昆蟲"],"extra-27":["表面研磨","磨亮舊徽章"],"extra-28":["熱風均勻加熱","觀察熱縮片變形"],"extra-29":["往復切割","組立木板拼圖"],"extra-30":["碎屑清場","整理工作桌"]});

  const TOOL_BRAND_HQ=Object.freeze({"KTC":["京都府・久御山町","https://ktc.co.jp/company/summary/"],"VESSEL":["大阪府・大阪市東成區","https://www.vessel.co.jp/about/"],"EIGHT":["大阪府・大阪市生野區","https://www.eight-tool.co.jp/%E4%BC%9A%E7%A4%BE%E6%A6%82%E8%A6%81"],"TONE":["東京都・荒川區","https://www.tonetool.co.jp/company/history.php"],"TOP":["新潟縣・三條市","https://www.toptools.co.jp/company/profile/"],"Ko-ken":["靜岡縣・掛川市","https://www.koken-tool.co.jp/info.html"],"FUJIYA":["大阪府・東大阪市","https://www.fujiya-kk.com/company/group-info/"],"ENGINEER":["大阪府・大阪市東成區","https://www.nejisaurus.engineer.jp/access"],"TSUNODA":["新潟縣・燕市","https://www.tsunoda-japan.com/profile"],"MERRY":["大阪府・枚方市","https://www.muromoto.co.jp/company/profile.html"],"OLFA":["大阪府・大阪市東成區","https://www.olfa.co.jp/company/overview.html"],"MCC":["三重縣・津市","https://mcccorp.co.jp/company/overview/"],"TAJIMA":["東京都・板橋區","https://www.tjmdesign.com/"],"SHINWA":["新潟縣・三條市","https://www.shinwasokutei.co.jp/corporate-top/corporate/"],"Mitutoyo":["神奈川縣・川崎市","https://www.mitutoyo.co.jp/corporate/network/japan/head-office/"],"Niigata Seiki":["新潟縣・三條市","https://www.niigataseiki.co.jp/company/"],"HIOKI":["長野縣・上田市","https://www.hioki.com/ja/corporate/outline.html"],"OH":["大阪府・東大阪市","https://ohnet.co.jp/profile.html"],"STAR-M":["兵庫縣・三木市","https://www.starminfo.com/jp/company/gaiyo.html"],"Z-SAW":["兵庫縣・三木市","https://www.z-saw.co.jp/saiyou/07_kaisya_mb_gaiyou.html"],"LOBSTER":["大阪府・東大阪市","https://www.lobtex.co.jp/company/outline/honsha/tabid/76/Default.aspx"],"HOZAN":["大阪府・大阪市浪速區","https://www.hozan.co.jp/corp/company/pg/1CompanyProfile/"],"HAKKO":["大阪府・大阪市浪速區","https://www.hakko.com/japan/company/profile.php"],"Makita":["愛知縣・安城市","https://www.makita.co.jp/company/about/data/"],"HiKOKI":["東京都・港區","https://www.koki-holdings.co.jp/corporate/info.html"],"KYOCERA":["廣島縣・福山市","https://www.kyocera-industrialtools.co.jp/company/summary.html"],"MAX":["東京都・中央區","https://www.max-ltd.co.jp/about/company/overview/base01.html"],"ASAHI":["新潟縣・燕市","https://www.asahi-tool.co.jp/company/profile.html"],"MORIMITSU":["東京都・台東區","https://morimitu.co.jp/showroom/"],"A&D":["東京都・豐島區","https://www.aandd.co.jp/company/domestic.html"],"TSUBOSAN":["廣島縣・吳市","https://tsubosan.co.jp/company/about/"],"OSG":["愛知縣・豐川市","https://www.osg.co.jp/about_us/company/profile.html"],"ERON":["岐阜縣・岐阜市","https://www.nabeya.co.jp/company/"],"YAMADA":["東京都・大田區","https://yamadacorp.co.jp/corporate/company/"]});

  const latestToolCursors=new Map();
  const openedToolIds=()=>state.toolCollection.unlocked.filter(id=>id!==state.toolCollection.reveal);
  function latestToolCardHTML({titleId="ctfeLatestToolTitle", hideEmpty=false}={}){
    const opened=openedToolIds();
    const preferred=opened.indexOf(latestToolCursors.get(titleId));
    const current=preferred<0?opened.length-1:preferred;
    const tool=TOOL_COLLECTION.find(item=>item.id===opened[current]);
    if(!tool && hideEmpty)return '';
    const count=opened.length, level=1+Math.floor(count/5), next=5-count%5;
    const progress=count>=TOOL_COLLECTION.length?'已收集全部角色':`再收集 ${next} 個角色升級`;
    const header=`<div class="ctfe-latest-tool-head"><div><h2 id="${titleId}">收藏角色</h2></div><strong>Lv.${level}</strong></div>`;
    if(!tool)return `${header}<div class="ctfe-latest-tool-empty"><p>還沒有收藏角色。</p><small>${progress}</small></div>`;
    const studio=TOOL_STUDIO[tool.type];
    const original=TOOL_SERIES_TWO[tool.type] || TOOL_SERIES_THREE[tool.type];
    const [skill,hobby]=studio?[studio.skill,studio.hobby]:original?original.slice(1,3):TOOL_CHARACTER_PROFILES[tool.type];
    const [city,officialUrl]=studio?[studio.city,studio.company]:TOOL_BRAND_HQ[tool.brand]||[];
    const bases={turn:[61,66],grip:[65,71],measure:[52,76],repair:[70,62],power:[78,57]};
    const variation=[...tool.id].reduce((n,c)=>n+c.charCodeAt(0),0);
    const [baseAttack,baseDefense]=bases[tool.section];
    const attack=baseAttack+variation%7+2*(level-1), defense=baseDefense+Math.floor(variation/7)%7+2*(level-1);
    const pager=`<nav class="ctfe-tool-pager" aria-label="瀏覽已取得的工具角色"><button class="button secondary" type="button" data-action="owned-tool-step" data-step="-1" aria-label="上一個收藏角色" ${current<=0?'disabled':''}>‹</button><span role="status" aria-live="polite">${current+1} / ${count}<span class="ctfe-tool-pager-name">：${escapeHTML(tool.nameZh)}</span></span><button class="button secondary" type="button" data-action="owned-tool-step" data-step="1" aria-label="下一個收藏角色" ${current>=count-1?'disabled':''}>›</button></nav>`;
    return `${header}${pager}<div class="ctfe-latest-tool-card">
      <div class="ctfe-latest-tool-art">${toolIcon(tool.type)}</div>
      <div class="ctfe-latest-tool-info"><small>${escapeHTML(studio?.nick||tool.brand)}</small>${studioMakerLine(tool)}<h3>${escapeHTML(tool.nameZh)}</h3><p lang="ja">${escapeHTML(tool.nameJa)}</p><p>${escapeHTML(tool.note)}</p>
        <dl class="ctfe-latest-tool-stats"><div><dt>攻擊力</dt><dd>${attack}</dd></div><div><dt>防禦力</dt><dd>${defense}</dd></div></dl>
        <dl class="ctfe-latest-tool-personality"><div><dt>出身地</dt><dd>${city&&officialUrl?`<a href="${escapeHTML(officialUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(city)}</a> <small>（${studio?'角色設定，參考品牌總部':'品牌總部'}）</small>`:escapeHTML(city||'CTFE 工具工坊（虛構）')}</dd></div><div><dt>特技</dt><dd>${escapeHTML(skill)}</dd></div><div><dt>興趣</dt><dd>${escapeHTML(hobby)}</dd></div></dl>
        <small>${progress}。每收集 5 個升 1 級。</small>
      </div>
    </div>`;
  }

  function stepOwnedTool(control){
    const panel=control.closest('.ctfe-latest-tool'), titleId=panel?.getAttribute('aria-labelledby');
    const step=Number(control.dataset.step);
    if(!panel||!titleId||(step!==-1&&step!==1))return;
    const opened=openedToolIds(), current=opened.indexOf(latestToolCursors.get(titleId));
    const next=(current<0?opened.length-1:current)+step;
    if(next<0||next>=opened.length)return;
    latestToolCursors.set(titleId,opened[next]);
    panel.innerHTML=latestToolCardHTML({titleId,hideEmpty:panel.closest('#toolboxModal')!==null});
    const focus=panel.querySelector(`[data-action="owned-tool-step"][data-step="${step}"]:not(:disabled)`)||panel.querySelector('[data-action="owned-tool-step"]:not(:disabled)');
    focus?.focus({preventScroll:true});
  }
  function gachaLifetimeCoins(collection) {
    return Math.round((collection.balance+(state.toolCollection.unlocked.length+normalizeAnimalRewards(state.animalRewards).unlocked.length)*GACHA_COST)*COINS_PER_REWARD_UNIT)/COINS_PER_REWARD_UNIT;
  }
  function gachaHTML(collection,revealed,freshDraw=false,animals=false){
    const pending=animals?!!state.animalRewards.reveal:!!state.toolCollection.reveal;
    const title=animals?'日本各地動物扭蛋':'日本工具扭蛋';
    const done=collection.unlocked.length===collection.total;
    return `<section class="gacha-panel gacha-stage-v86${freshDraw?' is-drawing':revealed?' is-prize':''}" aria-label="${title}">
      <div class="gacha-machine" aria-hidden="true"><div class="gacha-machine-deck">
      <svg viewBox="0 0 180 210" focusable="false"><defs>
      <linearGradient id="g86Cabinet" x1="0" x2="1" y2="1"><stop stop-color="#f3bb64"/><stop offset=".31" stop-color="#c96b48"/><stop offset=".72" stop-color="#9b392e"/><stop offset="1" stop-color="#682a22"/></linearGradient>
      <linearGradient id="g86Glass" x1="0" x2="1" y2="1"><stop stop-color="#f0f8ea"/><stop offset=".35" stop-color="#b9dfcd"/><stop offset="1" stop-color="#689a92"/></linearGradient>
      <linearGradient id="g86Steel" x1="0" x2="1" y2="1"><stop stop-color="#fff6d6"/><stop offset=".4" stop-color="#c1ccc1"/><stop offset="1" stop-color="#617970"/></linearGradient></defs><rect x="28" y="5" width="124" height="14" rx="7" fill="url(#g86Cabinet)" stroke="#f4c780" stroke-width="1.5"/><rect x="34" y="19" width="112" height="104" rx="14" fill="url(#g86Glass)" stroke="#dff4d7" stroke-width="2"/><g class="gacha-machine-globe" stroke="#fff2dd" stroke-width="1.35">${[[53,101,'#e9ad43'],[84,101,'#7eb7ae'],[115,101,'#e4938c'],[70,74,'#7fa8df'],[101,74,'#e9ad43'],[88,45,'#e4938c']].map(([x,y,c])=>`<g><circle cx="${x}" cy="${y}" r="16" fill="${c}"/><path d="M${x-15} ${y}q15 4 30 0"/><ellipse cx="${x-4}" cy="${y-7}" rx="6" ry="3" fill="#fff" stroke="none" opacity=".45"/></g>`).join('')}</g><path d="M46 31q12-8 26-5M130 37v64" stroke="#fff" stroke-width="3" opacity=".57" stroke-linecap="round" fill="none"/><rect x="28" y="120" width="124" height="84" rx="10" fill="url(#g86Cabinet)" stroke="#f4c780" stroke-width="1.5"/><rect x="41" y="133" width="98" height="50" rx="8" fill="#ffe2a2" stroke="#74372b" stroke-width="2"/><path d="M49 146h13m-13 5h13m56-5h13m-13 5h13" stroke="#a86d46" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="90" cy="154" r="18" fill="url(#g86Steel)" stroke="#36514a" stroke-width="2"/><g class="gacha-machine-handle"><g transform="rotate(-27 90 154)"><path d="M77 154h26" stroke="#304b43" stroke-width="8" stroke-linecap="round"/><path d="M77 151h26" stroke="#f5f5de" stroke-width="3" stroke-linecap="round"/><circle cx="104" cy="154" r="4.5" fill="#a74531" stroke="#f8c87e"/></g></g><rect x="74" y="184" width="32" height="12" rx="4" fill="#19312b" stroke="#f3c57d"/><path d="M80 190h20" stroke="#061c18" stroke-width="3" stroke-linecap="round"/></svg>
      ${pending?'<div class="gacha-capsule gacha-capsule-v86"><span></span></div>':''}
      </div><span class="gacha-machine-lights"><i></i><i></i></span></div>
      <div class="gacha-copy"><h3>${title}</h3><p id="toolboxModalDescription">集滿 ${coinDisplay(GACHA_COST)} 枚扭蛋幣就能抽 1 次，角色不會重複。</p><strong class="gacha-credit" data-gacha-credit>可用扭蛋幣 ${coinDisplay(collection.balance)} 枚</strong><p class="gacha-balance">累計獲得（含已使用）：<strong data-gacha-lifetime>${coinDisplay(gachaLifetimeCoins(collection))}</strong> 枚</p><p class="gacha-balance" data-gacha-balance>${animals?(collection.available?'可以抽扭蛋了！':'以學習活動累積扭蛋幣。'):gachaHomeGoal(collection)}</p>${collection.banked>collection.available?`<p>另有 ${collection.banked-collection.available} 次已保留。</p>`:''}<div class="gacha-collection-count">已收藏 ${Math.max(0,collection.unlocked.length-(pending?1:0))} / ${collection.total}</div>
      ${pending?`<button type="button" class="button primary" data-action="${animals?'animal-reveal':'gacha-reveal'}">打開扭蛋！</button>`:revealed?`<div class="gacha-prize" role="group" tabindex="-1" aria-labelledby="gachaPrizeTitle"><div class="gacha-prize-stage" aria-hidden="true"><i class="ctfe-prize-beam"></i><i class="ctfe-prize-ring"></i><div class="gacha-prize-figure">${animals?`<img src="${escapeHTML(revealed.portrait)}" alt="" decoding="async">`:toolIcon(revealed.type)}</div><span class="gacha-shell"></span><span class="ctfe-gacha-confetti">${Array.from({length:24},(_,i)=>{const angle=(i*137.508)*Math.PI/180;const radius=90+(i*23)%58;return `<i style="--dx:${Math.round(Math.cos(angle)*radius)}px;--dy:${Math.round(Math.sin(angle)*radius)}px;--rot:${(i%2?-1:1)*(135+(i*27)%240)}deg;--wait:${(i%7)*19}ms;--col:${['#f1b93e','#ffe49d','#45a8a0','#dd7b47','#ffe082','#6999d0'][i%6]}"></i>`;}).join('')}</span><span class="gacha-prize-stars"><i style="--x:9%;--y:23%;--in-x:17px;--in-y:11px"></i><i style="--x:79%;--y:13%;--in-x:-14px;--in-y:12px;--delay:.08s"></i><i style="--x:86%;--y:56%;--in-x:-16px;--in-y:-3px;--delay:.04s"></i><i style="--x:20%;--y:69%;--in-x:11px;--in-y:-12px;--delay:.12s"></i></span></div><div><strong>${animals?'抽到了新的動物！':'恭喜！獲得新工具'}</strong><h4 id="gachaPrizeTitle">${escapeHTML(revealed.nameZh)}</h4>${!animals&&TOOL_STUDIO[revealed.type]?`<strong class="tool-studio-name">${escapeHTML(TOOL_STUDIO[revealed.type].nick)}</strong>${studioMakerLine(revealed)}`:''}<span lang="ja">${escapeHTML(revealed.nameJa)}</span><p>${escapeHTML(revealed.note)}</p>${animals?animalProfileHTML(revealed.profile,true):''}</div></div>`:''}
      ${!pending?`<button class="button primary" data-action="${animals?'animal-draw':'gacha-draw'}" ${collection.available?'':'disabled'}>${done?(animals?'已集滿本系列動物':'已集滿全部工具'):collection.available?`用 ${coinDisplay(GACHA_COST)} 枚扭蛋幣抽 1 次`:collection.banked?'抽獎機會已保留':'扭蛋幣不足'}</button>`:''}
      ${done&&!pending&&!animals?'<div class="gacha-complete" role="status">🏆 日本工具收藏・全制霸紀念章</div>':''}</div></section>`;
  }

  function normalizeAnimalRewards(raw){
    const unlocked=[...new Set((Array.isArray(raw?.unlocked)?raw.unlocked:[]).filter(x=>typeof x==='string'&&/^[a-z][a-z0-9]*(?:-[a-z0-9]+)+$/u.test(x)&&x.length<=90))].slice(0,120);
    return {unlocked,reveal:unlocked.includes(raw?.reveal)?raw.reveal:null};
  }
  function animalDrawPool(rows,rewards){
    const owned=new Set(rewards.unlocked);
    return rows.filter(r=>r.series==='regional'&&r.portrait&&!owned.has(r.id));
  }
  function nextAnimalReward(rewards,rows,id,balance,cost){
    if(rewards.reveal||balance<cost||!animalDrawPool(rows,rewards).some(r=>r.id===id))return null;
    return {unlocked:[...rewards.unlocked,id],reveal:id};
  }
  function revealAnimalReward(rewards,id){
    return id&&rewards.reveal===id&&rewards.unlocked.includes(id)?{...rewards,reveal:null}:null;
  }
  let animalRows=null,animalLoading=null,animalBusy=false,animalPrize=null,animalOwnedCursor=null;
  const animalTabs=[['regional','日本各地'],['festival','台灣節日'],['achievement','學習成就']];
  const animalAllowed=()=>!!profile&&preferredCharacterCollection(profile.gender)==='animals';
  async function drawAnimal(button){
    if(!animalAllowed()||!animalRows||animalBusy||viewState.route.name!=='animals')return;
    const s=normalizeAnimalRewards(state.animalRewards),pool=animalDrawPool(animalRows,s);
    if(s.reveal||!pool.length||gachaCoinBalance(state.toolCollection)<GACHA_COST)return;
    animalBusy=true;button.disabled=true;
    try{
      const initial=localStorage.getItem(STORAGE_KEY);
      const candidate=pool[Math.floor(Math.random()*pool.length)];
      const image=new Image();image.src=candidate.portrait;
      await image.decode();
      if(viewState.route.name!=='animals'||!animalAllowed())return;
      if(localStorage.getItem(STORAGE_KEY)!==initial){toast('學習紀錄已更新，請重新整理。沒有扣除扭蛋幣。');return;}
      const next=nextAnimalReward(normalizeAnimalRewards(state.animalRewards),animalRows,candidate.id,gachaCoinBalance(state.toolCollection),GACHA_COST);
      if(!next)return;
      localStorage.setItem(STORAGE_KEY,JSON.stringify({...state,animalRewards:next}));
      state.animalRewards=next;animalPrize=null;renderAnimals(true);
      requestAnimationFrame(()=>{
        if(viewState.route.name!=='animals')return;
        main.querySelector('.gacha-stage-v86')?.scrollIntoView({block:'start',behavior:'instant'});
        main.querySelector('[data-action="animal-reveal"]')?.focus({preventScroll:true});
      });
    }catch(_){toast('無法取得或保存角色。沒有扣除扭蛋幣。');}
    finally{animalBusy=false;if(button.isConnected)button.disabled=false;}
  }
  function revealAnimal(){
    if(!animalAllowed()||!animalRows||viewState.route.name!=='animals')return;
    const s=normalizeAnimalRewards(state.animalRewards);
    const row=animalRows.find(r=>r.id===s.reveal&&r.series==='regional'&&r.portrait);
    const next=revealAnimalReward(s,row?.id);if(!next)return;
    try{
      const disk=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}');
      if(JSON.stringify(normalizeAnimalRewards(disk.animalRewards))!==JSON.stringify(s)){toast('收藏紀錄已更新，請重新整理。');return;}
      localStorage.setItem(STORAGE_KEY,JSON.stringify({...disk,animalRewards:next}));
    }catch(_){toast('無法保存結果，稍後可打開同一顆扭蛋。');return;}
    state.animalRewards=next;animalPrize=row.id;animalOwnedCursor=row.id;renderAnimals();
    requestAnimationFrame(()=>{
      if(viewState.route.name!=='animals')return;
      const latest=main.querySelector('#ctfeLatestAnimalTitle');
      latest?.scrollIntoView({block:'start',behavior:'instant'});
      latest?.focus({preventScroll:true});
    });
  }
  function animalProfileHTML(p,expanded=false){
    if(!p||!['name','hobby','saying'].every(key=>typeof p[key]?.zh==='string'&&typeof p[key]?.ja==='string'&&p[key].zh&&p[key].ja))return '';
    return `<details class="animal-profile-details"${expanded?' open':''}><summary>${escapeHTML(p.name.zh)}｜角色小檔案</summary><dl>${[['name','名字'],['hobby','興趣'],['saying','喜歡的一句話']].map(([key,label])=>`<dt>${label}</dt><dd>${escapeHTML(p[key].zh)}<span lang="ja">${escapeHTML(p[key].ja)}</span></dd>`).join('')}</dl></details>`;
  }
  function isReadOnlyAchievement(r){
    return r?.series==='achievement'&&r.previewOnly===true&&/^A(?:3[3-9]|4[0-9]|50)$/.test(r.id)&&r.portrait==='general-achievement-preview/portraits/'+r.id+'.webp';
  }
  function animalAchievement(id,progress){
    if(!/^A(?:0[1-9]|[1-4][0-9]|50)$/.test(id))return null;
    const n=Number(id.slice(1));
    const plan=n<=10?['phrases','一般會話短句答對', [1,3,5,8,12,16,21,27,34,42][n-1],'句']:
      n<=20?['words','一般會話單字答對',[1,3,5,8,12,16,21,27,34,42][n-11],'個']:
      n<=32?['grammar','文法與助詞答對',[1,3,5,7,10,13,16,20,24,29,35,42][n-21],'題']:
      ['sessions','完成學習練習',[1,2,3,5,7,10,13,16,20,24,29,35,42,50,60,70,85,100][n-33],'次'];
    const [key,label,target,unit]=plan;
    const done=Number(progress[key])||0;
    return {label,target,unit,done,earned:done>=target};
  }
  function animalAchievementProgress(){
    const numberUnique=values=>new Set(values).size;
    return {phrases:numberUnique(masteryList('general','phrases')),words:numberUnique(masteryList('general','words')),
      grammar:numberUnique(generalGrammarState('correct'))+numberUnique(state.extraMastery?.particles||[]),
      sessions:state.gachaMilestones.study};
  }
  const EXTRA_ACHIEVEMENT_SILHOUETTES=Object.freeze({"A33":"M74.0 17.2L75.2 16.8L76.8 16.8L78.0 17.2L79.2 17.6L80.4 18.0L81.2 18.8L82.0 19.6L82.8 20.4L83.6 21.2L83.6 22.9L84.4 23.7L84.4 25.3L84.4 26.9L84.4 28.5L84.8 29.7L85.6 30.5L86.4 31.3L87.2 32.1L88.0 32.9L88.9 33.7L90.1 34.1L90.9 34.9L91.7 35.7L90.9 36.5L91.7 37.3L92.5 38.1L91.7 39.0L92.5 39.8L91.7 40.6L90.9 41.4L91.7 42.2L92.5 43.0L93.3 43.0L94.1 42.2L94.9 41.4L96.1 41.0L96.9 40.2L98.5 40.2L100.1 40.2L101.3 40.6L102.5 41.0L103.3 41.8L103.3 42.6L103.3 43.4L104.1 44.2L105.0 45.0L105.8 45.8L107.0 45.4L108.2 45.0L109.8 45.0L110.6 44.2L112.2 44.2L113.0 43.4L113.8 42.6L114.6 41.8L115.4 41.0L116.2 40.2L117.8 40.2L119.4 40.2L120.2 41.0L121.0 41.8L121.9 42.6L122.7 43.4L123.5 44.2L125.1 44.2L126.7 44.2L127.5 45.0L129.1 45.0L130.3 45.4L131.5 45.8L132.3 46.6L133.1 47.4L133.9 48.2L134.7 49.0L135.1 50.2L135.1 51.8L134.7 53.0L134.3 54.2L134.3 55.9L135.1 56.7L135.9 57.5L136.7 57.5L137.5 56.7L138.4 55.9L139.6 55.5L140.8 55.0L142.0 54.6L142.8 55.5L144.0 55.9L145.2 56.3L145.6 57.5L146.4 58.3L146.0 59.5L145.6 60.7L144.8 61.5L143.6 61.9L142.4 62.3L141.6 63.1L140.8 63.9L140.8 65.5L140.8 67.1L140.4 68.3L140.0 69.5L140.0 71.1L139.2 72.0L139.2 73.6L139.2 75.2L139.2 76.8L139.2 78.4L139.2 80.0L139.2 81.6L138.4 82.4L138.4 84.0L139.2 84.8L139.2 86.4L139.2 88.0L139.2 89.7L138.8 90.9L138.4 92.1L138.4 93.7L138.0 94.9L137.5 96.1L136.7 96.9L137.1 98.1L138.0 98.9L138.4 100.1L138.8 101.3L139.2 102.5L139.2 104.1L139.2 105.8L138.4 106.6L138.0 107.8L137.1 108.6L136.3 109.4L135.5 110.2L134.7 111.0L133.9 111.8L133.1 112.6L133.1 113.4L133.9 114.2L134.7 115.0L135.1 116.2L135.9 117.0L136.3 118.2L136.7 119.4L136.7 121.0L136.7 122.7L137.5 123.5L137.5 125.1L137.5 126.7L138.0 127.9L138.8 128.7L139.6 129.5L140.0 130.7L140.8 131.5L140.0 132.3L139.6 133.5L138.8 134.3L138.0 135.1L136.7 135.5L135.5 135.9L134.7 136.7L133.9 137.5L132.3 137.5L130.7 137.5L129.9 138.4L128.7 138.8L127.5 139.2L125.9 139.2L124.7 139.6L123.5 140.0L121.9 140.0L120.6 140.4L119.4 140.8L117.8 140.8L116.2 140.8L115.0 141.2L113.8 141.6L112.2 141.6L110.6 141.6L109.0 141.6L107.8 142.0L106.6 142.4L105.0 142.4L103.3 142.4L101.7 142.4L100.1 142.4L98.5 142.4L96.9 142.4L95.3 142.4L94.5 143.2L92.9 143.2L91.3 143.2L89.7 143.2L88.0 143.2L86.4 143.2L84.8 143.2L83.2 143.2L81.6 143.2L80.0 143.2L78.4 143.2L76.8 143.2L75.2 143.2L73.6 143.2L72.0 143.2L70.3 143.2L68.7 143.2L67.1 143.2L65.9 142.8L64.7 142.4L63.1 142.4L61.5 142.4L59.9 142.4L58.3 142.4L56.7 142.4L55.0 142.4L54.2 141.6L52.6 141.6L51.0 141.6L49.4 141.6L47.8 141.6L46.2 141.6L45.4 140.8L43.8 140.8L42.2 140.8L41.0 140.4L39.8 140.0L38.1 140.0L36.9 139.6L35.7 139.2L34.1 139.2L33.3 138.4L31.7 138.4L30.9 137.5L29.3 137.5L28.1 137.1L27.3 136.3L26.1 135.9L25.3 135.1L24.5 134.3L23.7 133.5L22.9 132.7L22.5 131.5L22.9 130.3L23.7 129.5L24.5 128.7L25.3 127.9L25.7 126.7L25.7 125.1L25.7 123.5L26.5 122.7L26.5 121.0L26.5 119.4L27.3 118.6L27.7 117.4L28.1 116.2L28.9 115.4L29.7 114.6L30.5 113.8L31.3 113.0L32.5 112.6L33.3 111.8L34.5 111.4L35.3 110.6L36.1 109.8L36.9 109.0L36.5 107.8L35.7 107.0L34.9 106.2L33.7 105.8L32.5 105.4L31.3 105.0L30.1 104.5L28.9 104.1L27.7 103.7L26.9 102.9L25.7 102.5L24.9 101.7L24.1 100.9L22.9 100.5L22.0 99.7L21.2 98.9L20.4 98.1L20.0 96.9L19.6 95.7L18.8 94.9L18.0 94.1L17.6 92.9L17.2 91.7L16.4 90.9L16.0 89.7L15.2 88.9L16.0 88.0L15.2 87.2L14.8 86.0L14.4 84.8L14.4 83.2L13.6 82.4L14.4 81.6L14.4 80.0L13.6 79.2L13.6 77.6L13.6 76.0L13.6 74.4L14.4 73.6L14.0 72.4L13.6 71.1L14.4 70.3L15.2 69.5L15.2 67.9L15.2 66.3L16.0 65.5L16.8 64.7L17.2 63.5L17.6 62.3L18.4 61.5L19.2 60.7L20.0 59.9L20.8 59.1L21.6 58.3L22.9 57.9L23.7 57.1L24.5 56.3L26.1 56.3L27.3 55.9L28.5 55.5L30.1 55.5L31.7 55.5L33.3 55.5L34.5 55.9L35.3 56.7L36.1 56.7L36.9 55.9L37.7 55.0L36.9 54.2L36.1 53.4L35.3 52.6L34.1 52.2L33.7 51.0L33.3 49.8L32.9 48.6L32.1 47.8L32.1 46.2L32.1 44.6L32.1 43.0L32.5 41.8L33.3 41.0L34.1 40.2L34.5 39.0L34.9 37.7L35.7 36.9L36.9 36.5L37.7 35.7L38.5 34.9L39.4 34.1L40.2 33.3L41.0 32.5L41.4 31.3L42.2 30.5L43.0 29.7L43.8 28.9L45.0 28.5L45.8 27.7L46.6 26.9L47.4 26.1L48.6 25.7L49.4 24.9L50.6 24.5L51.4 23.7L52.2 22.9L53.4 22.5L54.2 23.3L55.0 22.5L56.3 22.0L57.5 21.6L58.3 20.8L59.9 20.8L61.5 20.8L62.3 20.0L63.9 20.0L64.7 20.8L65.5 20.0L67.1 20.0L68.3 19.6L69.5 19.2L70.3 18.4L71.1 17.6L72.8 17.6L74.0 17.2Z","A34":"M115.2 14.0L116.4 13.6L118.0 13.6L119.6 13.6L120.4 14.4L122.0 14.4L122.8 15.2L123.6 16.0L124.8 16.4L125.2 17.6L126.0 18.4L126.4 19.6L126.8 20.8L127.2 22.0L127.2 23.6L126.4 24.4L126.4 26.0L125.6 26.8L126.4 27.6L127.2 28.4L128.0 29.2L129.2 29.6L130.0 30.4L130.4 31.6L130.4 33.2L130.0 34.4L129.2 35.2L128.4 36.0L127.6 36.8L126.4 37.2L125.2 37.6L124.4 38.4L122.8 38.4L122.0 39.2L120.8 39.6L119.6 40.0L118.8 40.8L118.0 41.6L117.2 42.4L116.4 43.2L116.0 44.4L115.2 45.2L114.8 46.4L114.0 47.2L113.2 48.0L111.6 48.0L110.0 48.0L109.2 48.8L108.4 49.6L108.0 50.8L107.2 51.6L106.8 52.8L106.4 54.0L106.0 55.2L105.6 56.4L104.8 57.2L104.4 58.4L104.0 59.6L103.6 60.8L102.8 61.6L102.4 62.8L101.6 63.6L101.2 64.8L100.8 66.0L100.0 66.8L99.2 67.6L98.4 68.4L97.6 69.2L97.2 70.4L96.8 71.6L96.4 72.8L96.0 74.0L96.0 75.6L95.2 76.4L95.2 78.0L94.4 78.8L94.0 80.0L93.6 81.2L93.2 82.4L92.8 83.6L92.0 84.4L92.0 86.0L91.2 86.8L90.8 88.0L90.4 89.2L90.0 90.4L89.6 91.6L88.8 92.4L88.4 93.6L88.4 94.4L89.2 95.2L90.0 96.0L90.8 95.2L91.6 94.4L92.4 93.6L93.2 92.8L94.4 92.4L95.6 92.0L96.4 91.2L97.2 90.4L97.6 89.2L98.0 88.0L98.8 87.2L99.2 86.0L99.6 84.8L100.4 84.0L101.2 83.2L102.0 82.4L102.8 81.6L103.6 80.8L104.4 80.0L105.2 79.2L106.8 79.2L107.6 78.4L109.2 78.4L110.8 78.4L111.6 77.6L113.2 77.6L114.8 77.6L115.6 78.4L116.8 78.8L118.0 79.2L119.2 79.6L120.4 80.0L121.2 80.8L122.0 81.6L122.8 82.4L123.6 83.2L124.4 84.0L124.8 85.2L125.6 86.0L126.0 87.2L126.4 88.4L127.2 89.2L127.2 90.8L127.6 92.0L128.0 93.2L128.8 94.0L129.6 94.8L130.4 95.6L131.2 96.4L132.0 97.2L132.0 98.8L132.0 100.4L131.2 101.2L131.2 102.8L131.2 104.4L130.4 105.2L130.4 106.8L130.4 108.4L129.6 109.2L129.6 110.8L129.6 112.4L129.6 114.0L128.8 114.8L128.0 115.6L127.2 116.4L126.4 117.2L125.6 118.0L126.0 119.2L126.8 120.0L127.6 120.8L128.8 121.2L129.6 122.0L130.0 123.2L130.8 124.0L131.2 125.2L131.6 126.4L132.0 127.6L132.0 129.2L132.0 130.8L132.4 132.0L133.2 132.8L134.0 133.6L134.8 134.4L135.2 135.6L136.0 136.4L135.2 137.2L134.8 138.4L134.0 139.2L132.8 139.6L132.0 140.4L130.8 140.8L130.0 141.6L128.4 141.6L127.2 142.0L126.0 142.4L124.8 142.8L123.6 143.2L122.0 143.2L121.2 144.0L119.6 144.0L118.0 144.0L117.2 144.8L115.6 144.8L114.0 144.8L112.4 144.8L111.2 145.2L110.0 145.6L108.4 145.6L106.8 145.6L105.2 145.6L103.6 145.6L102.0 145.6L101.2 146.4L99.6 146.4L98.0 146.4L96.4 146.4L94.8 146.4L93.2 146.4L91.6 146.4L90.0 146.4L88.4 146.4L86.8 146.4L85.2 146.4L83.6 146.4L82.0 146.4L80.4 146.4L78.8 146.4L77.2 146.4L75.6 146.4L74.0 146.4L72.4 146.4L70.8 146.4L69.2 146.4L67.6 146.4L66.0 146.4L64.8 146.0L63.6 145.6L62.0 145.6L60.4 145.6L58.8 145.6L57.2 145.6L55.6 145.6L54.4 145.2L53.2 144.8L51.6 144.8L50.0 144.8L48.4 144.8L47.6 144.0L46.0 144.0L44.4 144.0L43.2 143.6L42.0 143.2L40.4 143.2L39.6 142.4L38.0 142.4L37.2 141.6L36.0 141.2L34.8 140.8L34.0 140.0L33.2 139.2L32.0 138.8L31.2 138.0L31.2 136.4L31.6 135.2L32.4 134.4L33.2 133.6L33.6 132.4L34.4 131.6L33.6 130.8L34.4 130.0L34.4 128.4L34.8 127.2L35.2 126.0L35.2 124.4L36.0 123.6L36.8 122.8L37.6 122.0L38.4 121.2L39.6 120.8L40.4 120.0L41.6 119.6L42.8 119.2L43.6 118.4L45.2 118.4L46.0 117.6L46.8 116.8L47.2 115.6L47.6 114.4L48.0 113.2L48.0 111.6L48.0 110.0L47.2 109.2L46.4 108.4L45.2 108.0L44.4 107.2L42.8 107.2L42.0 106.4L40.4 106.4L39.6 105.6L38.4 105.2L37.2 104.8L36.4 104.0L35.6 103.2L34.4 102.8L33.6 102.0L32.8 101.2L32.0 100.4L31.2 99.6L30.4 98.8L30.0 97.6L29.2 96.8L28.4 96.0L28.0 94.8L27.6 93.6L27.2 92.4L26.4 91.6L26.4 90.0L25.6 89.2L25.6 87.6L25.6 86.0L24.8 85.2L24.8 83.6L24.8 82.0L24.0 81.2L24.8 80.4L24.8 78.8L24.8 77.2L24.8 75.6L25.2 74.4L26.0 73.6L26.4 72.4L26.4 70.8L27.2 70.0L28.0 69.2L28.0 67.6L28.8 66.8L29.6 66.0L30.4 65.2L31.2 64.4L32.0 63.6L33.2 63.2L34.0 62.4L34.8 61.6L36.0 61.2L37.2 60.8L38.0 60.0L39.6 60.0L40.4 59.2L41.2 60.0L42.0 59.2L43.6 59.2L45.2 59.2L46.4 59.6L46.4 61.2L47.2 62.0L48.0 62.8L49.2 63.2L50.0 62.4L50.8 61.6L52.0 61.2L53.2 60.8L54.4 60.4L55.2 59.6L56.0 58.8L55.6 57.6L54.8 56.8L54.0 56.0L53.2 55.2L52.8 54.0L52.0 53.2L51.2 52.4L50.8 51.2L50.4 50.0L49.6 49.2L48.8 48.4L48.4 47.2L48.0 46.0L47.2 45.2L47.2 43.6L46.4 42.8L46.4 41.2L46.4 39.6L46.4 38.0L46.4 36.4L46.8 35.2L47.2 34.0L47.6 32.8L48.4 32.0L48.8 30.8L49.6 30.0L50.8 29.6L51.6 28.8L52.4 28.0L54.0 28.0L55.2 27.6L56.4 27.2L58.0 27.2L59.6 27.2L61.2 27.2L62.8 27.2L63.6 26.4L64.4 25.6L66.0 25.6L66.8 24.8L67.6 24.0L69.2 24.0L70.4 23.6L71.6 23.2L73.2 23.2L74.4 22.8L75.2 22.0L76.0 21.2L76.8 20.4L77.6 19.6L78.4 18.8L79.6 18.4L80.8 18.8L81.6 18.8L82.4 18.0L83.6 17.6L84.8 18.0L86.0 18.4L86.8 19.2L87.6 20.0L88.4 20.8L89.2 21.6L89.6 22.8L90.4 23.6L90.8 24.8L91.6 25.6L92.0 26.8L92.4 28.0L92.8 29.2L92.8 30.8L93.6 31.6L94.4 32.4L95.6 32.8L96.4 32.0L97.2 32.8L98.0 33.6L98.8 32.8L100.4 32.8L101.6 32.4L102.4 31.6L103.2 30.8L104.0 30.0L104.4 28.8L104.8 27.6L104.8 26.0L105.6 25.2L106.0 24.0L106.4 22.8L107.2 22.0L107.6 20.8L108.4 20.0L108.8 18.8L109.6 18.0L110.4 17.2L111.2 16.4L112.0 15.6L113.2 15.2L114.0 14.4L115.2 14.0Z","A35":"M65.0 14.0L66.2 13.6L67.7 13.6L69.3 13.6L70.9 13.6L72.5 13.6L74.1 13.6L75.7 13.6L76.4 14.4L77.6 14.8L78.8 15.2L79.6 16.0L80.4 16.8L81.6 17.2L82.4 18.0L83.6 18.3L84.7 18.7L85.9 19.1L86.7 18.3L88.3 18.3L89.9 18.3L91.5 18.3L93.0 18.3L94.2 18.7L95.4 19.1L97.0 19.1L98.6 19.1L99.8 19.5L100.6 20.3L101.7 20.7L102.5 21.5L103.7 21.9L104.5 22.7L105.3 23.5L106.1 24.3L106.5 25.5L106.9 26.6L107.7 27.4L107.7 29.0L108.5 29.8L108.5 31.4L108.1 32.6L107.7 33.8L107.7 35.3L106.9 36.1L106.9 37.7L106.1 38.5L106.1 40.1L106.9 40.9L107.7 41.7L108.5 42.5L109.6 42.9L110.0 44.0L110.8 44.8L111.6 45.6L112.0 46.8L112.4 48.0L113.2 48.8L113.6 50.0L114.0 51.1L114.4 52.3L114.8 53.5L114.8 55.1L114.8 56.7L114.8 58.3L114.8 59.8L114.8 61.4L114.0 62.2L114.0 63.8L113.2 64.6L112.4 65.4L111.6 66.2L110.4 66.6L109.6 65.8L108.9 65.0L108.1 64.2L107.3 63.4L106.5 62.6L105.7 61.8L104.9 61.0L103.3 61.0L102.5 61.8L101.7 62.6L101.3 63.8L100.6 64.6L99.8 65.4L99.0 66.2L98.2 67.0L99.0 67.7L99.8 68.5L100.6 69.3L101.3 70.1L102.5 70.5L104.1 70.5L104.9 71.3L105.7 72.1L106.9 72.5L108.1 72.9L108.9 73.7L109.6 74.5L110.4 75.3L111.2 76.0L112.0 76.8L112.8 77.6L113.6 78.4L114.4 79.2L114.8 80.4L115.6 81.2L116.0 82.4L116.4 83.6L116.8 84.7L117.1 85.9L117.1 87.5L117.5 88.7L117.9 89.9L117.5 91.1L117.1 92.3L117.5 93.4L117.9 94.6L118.3 95.8L119.1 96.6L119.9 97.4L121.5 97.4L123.1 97.4L123.9 98.2L125.1 98.6L125.8 99.4L125.8 100.9L125.8 102.5L125.8 104.1L125.8 105.7L125.1 106.5L125.1 108.1L125.1 109.6L125.1 111.2L125.1 112.8L125.1 114.4L125.1 116.0L125.1 117.5L125.4 118.7L126.2 119.5L127.0 120.3L127.8 121.1L128.6 121.9L129.4 122.7L130.2 123.5L130.6 124.7L131.4 125.4L131.4 127.0L131.4 128.6L132.2 129.4L132.2 131.0L132.6 132.2L133.4 133.0L134.1 133.7L134.9 134.5L135.3 135.7L135.3 137.3L134.5 138.1L133.7 138.9L132.6 139.3L131.8 140.1L130.6 140.5L129.4 140.9L128.2 141.3L127.0 141.7L125.8 142.0L124.7 142.4L123.5 142.8L122.3 143.2L120.7 143.2L119.5 143.6L118.3 144.0L116.8 144.0L115.2 144.0L114.0 144.4L112.8 144.8L111.2 144.8L109.6 144.8L108.1 144.8L106.5 144.8L104.9 144.8L104.1 145.6L102.5 145.6L100.9 145.6L99.4 145.6L97.8 145.6L96.2 145.6L94.6 145.6L93.0 145.6L91.5 145.6L89.9 145.6L88.3 145.6L87.5 146.4L86.3 146.0L85.5 146.0L84.3 146.4L83.6 145.6L82.8 146.4L81.2 146.4L79.6 146.4L78.4 146.0L77.6 146.0L76.4 146.4L75.7 145.6L74.1 145.6L72.5 145.6L71.7 146.4L70.9 145.6L69.3 145.6L67.7 145.6L66.2 145.6L64.6 145.6L63.0 145.6L61.4 145.6L60.2 145.2L59.1 144.8L57.5 144.8L55.9 144.8L54.3 144.8L52.7 144.8L51.1 144.8L50.0 144.4L48.8 144.0L47.2 144.0L45.6 144.0L44.8 143.2L43.2 143.2L41.7 143.2L40.9 142.4L39.3 142.4L38.5 141.7L36.9 141.7L36.1 140.9L34.9 140.5L33.8 140.1L33.0 139.3L32.2 138.5L31.4 137.7L31.0 136.5L31.0 134.9L32.2 134.5L33.0 133.7L33.8 133.0L34.2 131.8L34.2 130.2L34.6 129.0L34.9 127.8L34.9 126.2L35.3 125.1L36.1 124.3L36.5 123.1L37.3 122.3L38.5 121.9L39.3 121.1L40.1 120.3L41.3 119.9L42.5 119.5L43.6 119.1L44.8 118.7L46.4 118.7L47.2 117.9L48.4 117.5L49.2 116.8L50.0 116.0L49.2 115.2L48.4 114.4L47.6 113.6L46.4 113.2L45.6 112.4L44.4 112.0L43.6 111.2L43.6 109.6L44.0 108.5L44.8 107.7L45.6 106.9L45.6 106.1L44.8 105.3L44.0 104.5L43.2 105.3L42.1 105.7L40.9 106.1L39.3 106.1L38.5 106.9L36.9 106.9L35.7 106.5L34.6 106.1L33.4 105.7L32.6 104.9L31.8 104.1L31.8 102.5L31.4 101.3L30.6 100.6L29.8 99.8L28.6 99.4L27.4 99.0L26.6 98.2L25.9 97.4L25.5 96.2L24.7 95.4L24.7 93.8L24.7 92.3L25.1 91.1L25.9 90.3L26.6 89.5L27.4 88.7L27.8 87.5L27.0 86.7L27.0 85.1L27.0 83.6L27.4 82.4L27.8 81.2L28.6 80.4L29.8 80.0L30.6 79.2L31.4 78.4L32.2 77.6L32.6 76.4L33.0 75.3L33.4 74.1L34.2 73.3L34.9 72.5L36.1 72.1L37.7 72.1L38.9 72.5L40.1 72.9L41.7 72.9L42.9 73.3L43.6 74.1L44.4 74.9L45.2 75.7L46.0 76.4L46.8 77.2L48.0 77.6L48.8 78.4L49.6 79.2L50.4 80.0L51.1 80.8L51.9 81.6L52.7 82.4L53.5 81.6L54.3 80.8L55.1 80.0L55.5 78.8L55.5 77.2L56.3 76.4L56.3 74.9L57.1 74.1L57.9 73.3L57.5 72.1L56.7 71.3L55.9 70.5L54.3 70.5L52.7 70.5L51.1 70.5L50.0 70.1L48.8 69.7L47.2 69.7L46.4 68.9L45.2 68.5L44.0 68.1L43.2 67.4L42.1 67.0L40.9 66.6L40.1 65.8L39.7 64.6L38.9 63.8L38.1 63.0L37.3 62.2L37.3 60.6L36.5 59.8L36.5 58.3L36.5 56.7L36.5 55.1L36.9 53.9L37.3 52.7L38.1 51.9L38.5 50.8L39.3 50.0L40.1 49.2L40.5 48.0L41.3 47.2L41.7 46.0L42.1 44.8L42.1 43.2L42.1 41.7L42.1 40.1L41.3 39.3L40.5 38.5L39.3 38.1L37.7 38.1L36.1 38.1L35.3 38.9L34.2 38.5L34.2 36.9L34.2 35.3L34.6 34.2L34.9 33.0L35.3 31.8L35.7 30.6L36.5 29.8L37.3 29.0L38.1 28.2L39.3 27.8L40.1 27.0L40.9 26.3L41.7 25.5L42.1 24.3L42.1 22.7L42.5 21.5L43.2 20.7L44.8 20.7L45.6 19.9L47.2 19.9L48.8 19.9L50.0 19.5L51.1 19.1L51.9 18.3L52.7 17.6L53.5 16.8L54.7 16.4L55.5 16.4L56.7 16.8L58.3 16.8L59.8 16.8L60.6 16.0L62.2 16.0L63.0 15.2L64.2 14.8L65.0 14.0Z","A36":"M60.6 14.0L61.8 13.6L63.4 13.6L65.0 13.6L66.6 13.6L68.1 13.6L69.7 13.6L70.9 14.0L72.1 14.4L73.3 14.8L74.5 15.2L75.3 16.0L76.0 16.8L77.2 17.2L78.0 18.0L78.8 18.7L80.0 19.1L81.6 19.1L83.2 19.1L84.7 19.1L86.3 19.1L87.9 19.1L89.5 19.1L90.7 19.5L91.9 19.9L93.4 19.9L94.2 20.7L95.0 21.5L95.8 22.3L97.0 22.7L97.8 23.5L98.6 24.3L99.4 25.1L100.2 25.9L100.2 27.4L100.9 28.2L101.3 29.4L101.7 30.6L101.7 32.2L101.7 33.8L101.7 35.3L101.7 36.9L101.7 38.5L101.3 39.7L100.9 40.9L100.2 41.7L100.2 43.2L99.4 44.0L100.2 44.8L100.9 45.6L101.7 46.4L102.1 47.6L102.5 48.8L102.5 50.4L102.5 51.9L102.9 53.1L102.9 53.9L102.5 55.1L102.5 56.7L101.7 57.5L101.3 58.7L100.6 59.4L100.2 60.6L100.9 61.4L100.9 63.0L101.3 64.2L101.3 65.0L100.9 66.2L100.6 67.4L99.8 68.1L99.4 69.3L100.2 70.1L100.6 71.3L101.3 72.1L102.1 72.9L102.9 73.7L103.3 74.9L104.1 75.7L104.9 76.4L105.3 77.6L105.7 78.8L105.7 80.4L106.1 81.6L106.5 82.8L106.5 84.3L107.3 85.1L108.1 85.9L109.2 86.3L110.8 86.3L111.6 85.5L113.2 85.5L114.4 85.9L115.6 86.3L116.8 86.7L117.9 87.1L119.1 87.5L120.3 87.9L121.1 88.7L121.9 89.5L122.7 90.3L123.1 91.5L123.1 93.0L122.7 94.2L122.7 95.0L123.1 96.2L123.1 97.8L123.1 99.4L123.9 100.2L123.1 100.9L123.9 101.7L124.7 102.5L125.8 102.9L127.4 102.9L128.2 103.7L129.8 103.7L130.6 104.5L131.8 104.9L133.0 105.3L133.7 106.1L134.1 107.3L134.9 108.1L135.7 108.9L135.7 110.4L136.5 111.2L136.5 112.8L137.3 113.6L137.3 115.2L137.3 116.8L137.3 118.3L136.5 119.1L135.7 119.9L135.3 121.1L134.5 121.9L133.4 122.3L132.2 122.7L131.4 123.5L130.6 124.3L130.6 125.1L131.0 126.2L131.0 127.8L131.0 129.4L131.8 130.2L132.2 131.4L133.0 132.2L133.7 133.0L134.5 133.7L135.3 134.5L135.7 135.7L135.3 136.9L134.5 137.7L133.7 138.5L133.0 139.3L132.2 140.1L131.0 140.5L129.8 140.9L128.6 141.3L127.4 141.7L126.2 142.0L125.1 142.4L123.9 142.8L122.7 143.2L121.1 143.2L120.3 144.0L118.7 144.0L117.1 144.0L115.6 144.0L114.8 144.8L113.2 144.8L111.6 144.8L110.0 144.8L109.2 145.6L107.7 145.6L106.1 145.6L104.5 145.6L102.9 145.6L101.3 145.6L100.2 146.0L99.0 146.4L97.4 146.4L95.8 146.4L94.2 146.4L92.6 146.4L91.1 146.4L89.5 146.4L87.9 146.4L86.3 146.4L84.7 146.4L83.2 146.4L81.6 146.4L80.0 146.4L78.4 146.4L76.8 146.4L75.3 146.4L73.7 146.4L72.1 146.4L70.5 146.4L68.9 146.4L67.4 146.4L65.8 146.4L64.2 146.4L62.6 146.4L61.4 146.0L60.2 145.6L58.7 145.6L57.1 145.6L55.5 145.6L53.9 145.6L52.3 145.6L50.8 145.6L49.2 145.6L48.4 144.8L46.8 144.8L45.2 144.8L44.0 144.4L42.9 144.0L41.3 144.0L40.1 143.6L38.9 143.2L37.3 143.2L36.1 142.8L34.9 142.4L33.8 142.0L32.6 141.7L31.4 141.3L30.2 140.9L29.4 140.1L28.2 139.7L27.4 138.9L26.6 138.1L26.6 136.5L25.9 135.7L26.6 134.9L27.0 133.7L27.8 133.0L28.6 132.2L29.4 131.4L29.8 130.2L30.6 129.4L30.6 127.8L30.6 126.2L31.0 125.1L31.8 124.3L32.2 123.1L33.0 122.3L32.6 121.1L31.8 120.3L31.0 119.5L30.2 118.7L29.8 117.5L29.0 116.8L28.2 116.0L27.4 115.2L26.3 114.8L25.5 114.0L24.7 113.2L23.9 112.4L23.5 111.2L22.7 110.4L22.7 108.9L22.7 107.3L23.1 106.1L23.9 105.3L24.7 104.5L25.9 104.1L26.6 103.3L27.4 102.5L27.4 100.9L27.0 99.8L26.6 98.6L26.6 97.0L27.4 96.2L27.4 94.6L28.2 93.8L28.2 92.3L28.2 90.7L29.0 89.9L29.4 88.7L30.2 87.9L30.6 86.7L30.6 85.1L31.4 84.3L32.2 83.6L32.6 82.4L33.4 81.6L34.2 80.8L34.9 80.0L35.7 79.2L36.5 78.4L36.9 77.2L37.7 76.4L38.1 75.3L38.5 74.1L39.3 73.3L40.1 72.5L39.7 71.3L38.9 70.5L38.1 69.7L37.3 68.9L36.5 68.1L35.3 67.7L34.2 67.4L33.4 66.6L32.2 66.2L31.4 65.4L30.6 64.6L30.2 63.4L29.8 62.2L29.4 61.0L29.0 59.8L29.0 58.3L29.8 57.5L29.0 56.7L29.8 55.9L29.8 54.3L30.6 53.5L31.0 52.3L31.8 51.5L32.2 50.4L31.4 49.6L30.6 48.8L29.8 48.0L30.2 46.8L31.0 46.0L31.8 45.2L32.6 44.4L33.4 43.6L34.2 42.9L34.6 41.7L35.3 40.9L34.6 40.1L33.8 39.3L33.0 38.5L32.2 37.7L32.2 36.1L31.4 35.3L31.8 34.2L32.2 33.0L33.4 32.6L34.2 31.8L34.9 31.0L36.1 30.6L36.9 29.8L37.7 29.0L37.7 27.4L38.5 26.6L38.9 25.5L39.7 24.7L40.5 23.9L41.3 23.1L42.1 22.3L42.1 21.5L41.7 20.3L42.1 19.1L43.6 19.1L44.4 18.3L46.0 18.3L47.6 18.3L48.8 18.7L50.0 19.1L50.8 18.3L51.5 17.6L52.7 17.2L53.9 16.8L54.7 16.0L55.9 15.6L57.1 15.2L58.3 14.8L59.4 14.4L60.6 14.0Z","A37":"M62.8 14.0L64.0 13.6L65.6 13.6L67.2 13.6L68.8 13.6L69.6 14.4L70.8 14.8L71.6 15.6L72.8 16.0L73.6 16.8L74.4 17.6L74.8 18.8L75.6 19.6L76.4 20.4L76.8 21.6L77.2 22.8L78.0 23.6L78.0 25.2L78.4 26.4L78.8 27.6L78.8 29.2L79.6 30.0L80.4 30.8L81.6 31.2L82.8 31.6L84.0 32.0L85.6 32.0L86.8 32.4L88.0 32.8L89.2 33.2L90.0 34.0L91.2 34.4L92.4 34.8L93.2 35.6L94.0 36.4L94.8 37.2L96.0 37.6L96.8 38.4L97.6 39.2L98.4 40.0L99.2 39.2L100.0 38.4L100.8 37.6L102.0 37.2L103.2 36.8L104.0 36.0L105.2 35.6L106.4 35.2L108.0 35.2L109.6 35.2L111.2 35.2L112.8 35.2L114.0 35.6L115.2 36.0L116.0 36.8L116.8 37.6L117.2 38.8L117.6 40.0L118.0 41.2L118.0 42.8L117.2 43.6L117.2 45.2L116.4 46.0L116.4 47.6L115.6 48.4L114.8 49.2L114.4 50.4L113.6 51.2L112.8 52.0L112.8 52.8L113.6 53.6L114.4 54.4L115.2 53.6L116.8 53.6L118.4 53.6L120.0 53.6L121.6 53.6L123.2 53.6L124.8 53.6L126.4 53.6L127.6 54.0L128.8 54.4L130.4 54.4L132.0 54.4L133.6 54.4L135.2 54.4L136.8 54.4L138.4 54.4L139.2 55.2L140.4 55.6L141.2 56.4L142.0 57.2L142.8 58.0L143.6 58.8L144.0 60.0L144.0 60.8L143.6 62.0L143.6 63.6L142.8 64.4L142.8 66.0L142.0 66.8L142.0 68.4L141.2 69.2L141.2 70.8L140.4 71.6L140.0 72.8L139.6 74.0L139.2 75.2L138.8 76.4L138.0 77.2L137.6 78.4L137.2 79.6L136.4 80.4L136.0 81.6L135.2 82.4L134.8 83.6L134.0 84.4L133.2 85.2L132.4 86.0L131.6 86.8L131.6 88.4L132.4 89.2L133.2 90.0L134.0 90.8L134.8 91.6L134.8 93.2L134.8 94.8L134.8 96.4L134.8 98.0L134.0 98.8L134.0 100.4L134.0 102.0L134.0 103.6L134.0 105.2L134.0 106.8L134.0 108.4L134.4 109.6L134.8 110.8L134.4 112.0L134.0 113.2L134.0 114.8L133.2 115.6L132.4 116.4L133.2 117.2L133.6 118.4L134.4 119.2L135.2 120.0L136.0 120.8L136.4 122.0L137.2 122.8L137.2 124.4L137.2 126.0L137.2 127.6L138.0 128.4L138.0 130.0L138.0 131.6L138.8 132.4L139.6 133.2L140.4 134.0L141.2 134.8L141.2 136.4L140.0 136.8L139.2 137.6L138.4 138.4L137.2 138.8L136.0 139.2L135.2 140.0L134.0 140.4L132.8 140.8L132.0 141.6L130.4 141.6L129.2 142.0L128.0 142.4L126.4 142.4L125.6 143.2L124.0 143.2L122.4 143.2L121.6 144.0L120.0 144.0L118.4 144.0L116.8 144.0L116.0 144.8L114.4 144.8L112.8 144.8L111.2 144.8L110.0 145.2L108.8 145.6L107.6 145.2L106.4 144.8L105.6 145.6L104.0 145.6L102.4 145.6L100.8 145.6L99.2 145.6L97.6 145.6L96.0 145.6L95.2 146.4L93.6 146.4L92.0 146.4L90.4 146.4L88.8 146.4L87.2 146.4L85.6 146.4L84.0 146.4L82.4 146.4L80.8 146.4L79.2 146.4L77.6 146.4L76.0 146.4L74.4 146.4L72.8 146.4L71.2 146.4L69.6 146.4L68.0 146.4L66.4 146.4L64.8 146.4L63.6 146.0L62.4 145.6L60.8 145.6L59.2 145.6L57.6 145.6L56.0 145.6L54.4 145.6L52.8 145.6L51.2 145.6L49.6 145.6L48.4 145.2L47.2 144.8L45.6 144.8L44.0 144.8L42.4 144.8L41.6 144.0L40.0 144.0L38.4 144.0L37.6 143.2L36.0 143.2L34.4 143.2L33.2 142.8L32.0 142.4L30.4 142.4L29.6 141.6L28.0 141.6L27.2 140.8L26.0 140.4L24.8 140.0L23.6 139.6L22.4 139.2L21.6 138.4L20.8 137.6L20.0 136.8L19.6 135.6L19.6 134.0L20.4 133.2L20.8 132.0L22.0 131.6L22.8 130.8L23.6 130.0L23.6 128.4L24.0 127.2L24.4 126.0L24.4 124.4L24.8 123.2L25.2 122.0L26.0 121.2L26.8 120.4L26.8 118.8L26.0 118.0L25.2 117.2L24.0 116.8L23.2 116.0L22.4 115.2L21.2 114.8L20.4 114.0L19.6 113.2L18.8 112.4L18.0 111.6L17.2 110.8L16.8 109.6L16.4 108.4L15.6 107.6L15.6 106.0L16.4 105.2L17.6 104.8L18.8 105.2L20.0 105.6L20.8 106.4L22.4 106.4L23.6 106.8L24.4 106.8L25.2 106.0L26.0 105.2L25.6 104.0L25.2 102.8L24.4 102.0L24.0 100.8L23.6 99.6L23.2 98.4L22.4 97.6L22.0 96.4L21.2 95.6L21.2 94.0L21.2 92.4L21.2 90.8L20.8 89.6L20.4 88.4L20.4 86.8L19.6 86.0L19.6 84.4L19.6 82.8L19.6 81.2L20.0 80.0L20.4 78.8L20.4 77.2L21.2 76.4L20.8 75.2L20.4 74.0L20.8 72.8L21.2 71.6L21.2 70.0L22.0 69.2L22.4 68.0L22.8 66.8L23.2 65.6L24.0 64.8L24.4 63.6L25.2 62.8L26.0 62.0L26.8 61.2L26.0 60.4L26.8 59.6L27.6 58.8L28.0 57.6L28.8 56.8L29.6 56.0L30.0 54.8L30.8 54.0L31.6 53.2L32.0 52.0L32.8 51.2L33.6 50.4L34.4 49.6L35.6 49.2L36.4 48.4L37.2 47.6L38.0 46.8L38.4 45.6L38.8 44.4L39.6 43.6L40.4 42.8L41.2 42.0L42.4 41.6L43.2 40.8L44.8 40.8L45.6 40.0L46.8 39.6L48.0 39.2L48.8 38.4L49.6 37.6L51.2 37.6L52.8 37.6L53.6 36.8L54.8 36.4L55.6 35.6L56.4 34.8L55.6 34.0L55.2 32.8L54.8 31.6L54.0 30.8L54.0 29.2L54.0 27.6L54.0 26.0L54.8 25.2L54.8 23.6L55.2 22.4L55.6 21.2L56.4 20.4L56.8 19.2L57.6 18.4L58.4 17.6L58.8 16.4L59.6 15.6L60.8 15.2L61.6 14.4L62.8 14.0ZM110.4 54.4L109.6 55.2L108.4 55.6L107.2 56.0L105.6 56.0L104.0 56.0L103.2 56.8L102.4 57.6L102.0 58.8L102.0 60.4L101.2 61.2L101.2 62.8L100.4 63.6L100.4 65.2L99.6 66.0L98.8 66.8L98.4 68.0L98.0 69.2L97.2 70.0L97.2 71.6L96.4 72.4L96.0 73.6L95.6 74.8L94.4 75.2L93.6 76.0L92.8 76.8L91.6 77.2L90.4 77.6L88.8 77.6L88.0 78.4L86.4 78.4L85.2 78.8L84.4 79.6L83.6 80.4L84.0 81.6L84.4 82.8L85.2 83.6L85.6 84.8L86.4 85.6L87.2 86.4L88.8 86.4L89.6 85.6L90.4 84.8L92.0 84.8L92.8 84.0L94.0 83.6L95.2 83.2L96.0 82.4L97.6 82.4L98.4 81.6L99.6 81.2L100.4 80.4L101.2 79.6L102.0 78.8L102.8 78.0L102.8 76.4L103.2 75.2L103.6 74.0L104.4 73.2L104.4 71.6L105.2 70.8L105.6 69.6L106.0 68.4L106.8 67.6L106.8 66.0L107.6 65.2L108.0 64.0L108.4 62.8L109.2 62.0L109.6 60.8L110.0 59.6L110.8 58.8L111.2 57.6L112.0 56.8L112.0 56.0L111.2 55.2L110.4 54.4Z","A38":"M63.6 14.0L64.8 13.6L66.4 13.6L68.0 13.6L69.2 14.0L70.4 14.4L71.6 14.8L72.8 15.2L73.6 16.0L74.8 16.4L75.6 17.2L76.8 17.6L77.6 18.4L78.4 19.2L79.2 20.0L79.6 21.2L80.4 22.0L81.2 22.8L81.6 24.0L82.0 25.2L82.8 26.0L82.8 27.6L83.6 28.4L83.6 30.0L84.4 30.8L85.2 31.6L86.4 32.0L88.0 32.0L89.6 32.0L91.2 32.0L92.4 32.4L93.6 32.8L94.8 33.2L96.0 33.6L97.2 34.0L98.4 34.4L99.2 33.6L100.0 32.8L100.8 32.0L101.6 31.2L102.4 30.4L102.8 29.2L103.6 28.4L104.8 28.0L105.6 27.2L106.4 26.4L107.2 25.6L108.4 25.2L109.6 24.8L110.4 24.0L111.6 23.6L112.8 23.2L114.4 23.2L116.0 23.2L117.6 23.2L118.8 23.6L120.0 24.0L121.2 24.4L122.0 25.2L122.8 26.0L123.6 26.8L124.4 27.6L125.2 28.4L125.6 29.6L126.0 30.8L126.8 31.6L126.8 33.2L127.2 34.4L127.6 35.6L127.6 37.2L127.6 38.8L127.6 40.4L127.2 41.6L126.8 42.8L126.8 44.4L126.4 45.6L126.0 46.8L125.2 47.6L124.8 48.8L124.4 50.0L123.6 50.8L123.2 52.0L122.4 52.8L121.6 53.6L120.8 54.4L120.0 55.2L119.2 56.0L118.0 56.4L116.8 56.8L116.0 57.6L114.4 57.6L113.2 58.0L112.4 58.8L111.6 59.6L111.6 61.2L110.8 62.0L110.8 63.6L110.8 65.2L110.4 66.4L110.0 67.6L110.0 69.2L110.0 70.8L110.8 71.6L111.6 72.4L112.4 72.4L113.2 72.4L114.4 72.8L116.0 72.8L117.6 72.8L118.4 73.6L120.0 73.6L120.0 74.4L119.2 75.2L118.4 76.0L118.4 76.8L119.2 77.6L119.2 78.4L117.6 78.4L116.8 77.6L116.0 78.4L115.2 79.2L114.4 80.0L113.6 80.8L112.8 81.6L112.0 82.4L111.2 81.6L110.4 80.8L109.2 80.4L108.0 80.0L107.2 79.2L106.4 80.0L105.6 80.8L105.2 82.0L106.0 82.8L106.8 83.6L107.2 84.8L108.0 85.6L108.8 86.4L109.2 87.6L110.0 88.4L110.8 89.2L111.6 90.0L112.0 91.2L112.8 92.0L113.2 93.2L113.6 94.4L114.4 95.2L115.2 96.0L116.0 96.8L117.6 96.8L119.2 96.8L120.0 97.6L121.2 98.0L122.0 98.8L122.0 100.4L122.8 101.2L122.8 102.8L122.8 104.4L122.0 105.2L122.0 106.8L121.2 107.6L120.4 108.4L121.2 109.2L122.0 110.0L123.2 110.4L124.8 110.4L125.6 111.2L126.8 111.6L128.0 112.0L128.8 112.8L130.4 112.8L131.2 113.6L132.0 114.4L133.2 114.8L134.0 115.6L134.8 116.4L135.6 117.2L136.4 118.0L136.8 119.2L137.2 120.4L138.0 121.2L138.0 122.8L138.0 124.4L138.8 125.2L138.8 126.8L138.8 128.4L138.8 130.0L139.6 130.8L140.4 131.6L141.2 132.4L142.0 133.2L142.0 134.8L141.6 136.0L140.8 136.8L140.0 137.6L139.2 138.4L138.0 138.8L136.8 139.2L136.0 140.0L134.8 140.4L133.6 140.8L132.4 141.2L131.2 141.6L129.6 141.6L128.8 142.4L127.2 142.4L126.0 142.8L124.8 143.2L123.2 143.2L122.0 143.6L120.8 144.0L119.2 144.0L117.6 144.0L116.8 144.8L115.2 144.8L113.6 144.8L112.0 144.8L110.4 144.8L109.2 145.2L108.0 145.6L106.4 145.6L104.8 145.6L103.2 145.6L101.6 145.6L100.0 145.6L98.4 145.6L96.8 145.6L95.2 145.6L93.6 145.6L92.8 146.4L91.2 146.4L89.6 146.4L88.0 146.4L86.8 146.0L86.0 146.0L84.8 146.4L83.2 146.4L81.6 146.4L80.0 146.4L78.4 146.4L76.8 146.4L75.2 146.4L74.0 146.0L72.8 145.6L71.2 145.6L69.6 145.6L68.0 145.6L66.4 145.6L65.2 146.0L64.0 146.4L62.8 146.0L61.6 145.6L60.0 145.6L58.4 145.6L56.8 145.6L55.2 145.6L53.6 145.6L52.8 144.8L51.6 145.2L50.8 145.2L49.6 144.8L48.0 144.8L46.4 144.8L44.8 144.8L44.0 144.0L42.4 144.0L40.8 144.0L39.2 144.0L38.4 143.2L36.8 143.2L36.0 142.4L34.4 142.4L33.2 142.0L32.0 141.6L30.4 141.6L29.6 140.8L28.4 140.4L27.2 140.0L26.0 139.6L24.8 139.2L24.0 138.4L22.8 138.0L22.0 137.2L21.2 136.4L20.4 135.6L19.6 134.8L20.0 133.6L20.4 132.4L21.6 132.0L22.4 131.2L23.2 130.4L23.6 129.2L23.6 127.6L23.6 126.0L24.4 125.2L24.4 123.6L24.4 122.0L24.8 120.8L25.2 119.6L26.0 118.8L26.4 117.6L26.8 116.4L27.6 115.6L28.4 114.8L29.6 114.4L30.4 113.6L31.2 112.8L32.0 112.0L33.2 111.6L34.0 110.8L34.8 110.0L34.0 109.2L33.2 108.4L32.4 107.6L31.6 106.8L30.8 106.0L30.0 105.2L28.8 104.8L28.0 104.0L27.6 102.8L26.8 102.0L26.0 101.2L25.2 100.4L25.2 98.8L24.4 98.0L23.6 97.2L23.6 95.6L22.8 94.8L22.4 93.6L21.6 92.8L21.2 91.6L21.2 90.0L20.8 88.8L20.4 87.6L19.6 86.8L19.6 85.2L18.8 84.4L18.8 82.8L18.0 82.0L18.8 81.2L18.8 79.6L18.0 78.8L18.4 77.6L18.4 76.8L18.0 75.6L18.0 74.0L18.0 72.4L18.4 71.2L18.8 70.0L18.8 68.4L19.6 67.6L19.6 66.0L19.6 64.4L20.4 63.6L21.2 62.8L21.6 61.6L22.0 60.4L22.4 59.2L23.2 58.4L24.0 57.6L24.8 56.8L25.6 56.0L26.4 55.2L27.2 54.4L28.0 53.6L28.8 52.8L29.6 52.0L30.0 50.8L31.2 50.4L32.0 49.6L33.2 49.2L34.0 48.4L34.8 48.4L35.6 48.4L36.8 48.0L37.6 47.2L39.2 47.2L40.8 47.2L42.4 47.2L44.0 47.2L45.6 47.2L46.8 47.6L48.0 48.0L49.6 48.0L50.4 48.8L51.2 49.6L52.8 49.6L53.2 50.8L54.0 51.6L54.8 52.4L55.6 52.4L56.4 51.6L57.2 50.8L58.0 50.0L58.8 49.2L58.0 48.4L57.2 47.6L56.4 46.8L55.6 46.0L54.4 45.6L54.0 44.4L53.2 43.6L52.4 42.8L51.6 42.0L51.2 40.8L50.8 39.6L50.0 38.8L50.0 37.2L49.6 36.0L49.2 34.8L49.2 33.2L49.2 31.6L49.2 30.0L49.2 28.4L49.6 27.2L50.0 26.0L50.4 24.8L50.8 23.6L51.6 22.8L52.0 21.6L52.8 20.8L53.6 20.0L54.0 18.8L55.2 18.4L56.0 17.6L56.8 16.8L57.6 16.0L58.8 15.6L60.0 15.2L60.8 14.4L62.4 14.4L63.6 14.0Z","A39":"M75.9 14.0L77.1 13.6L78.4 14.0L79.6 14.4L81.2 14.4L82.9 14.4L83.7 15.2L84.9 15.6L85.7 16.4L86.9 16.9L87.7 17.7L88.6 18.5L89.4 19.3L89.8 20.5L90.6 21.3L91.4 22.1L92.2 23.0L93.0 23.8L93.9 24.6L95.1 25.0L96.7 25.0L98.3 25.0L99.1 25.8L100.8 25.8L102.4 25.8L103.2 26.6L104.4 27.0L105.3 27.9L106.5 28.3L107.3 29.1L108.5 29.5L109.3 30.3L110.6 30.7L111.4 31.5L112.2 32.3L113.0 33.1L113.8 34.0L115.4 34.0L116.3 33.1L117.1 32.3L118.7 32.3L120.3 32.3L121.1 31.5L122.0 32.3L123.6 32.3L125.2 32.3L126.0 33.1L127.3 33.6L128.5 34.0L129.3 34.8L130.1 35.6L130.9 36.4L131.3 37.6L132.1 38.4L132.1 40.1L132.1 41.7L132.1 43.3L132.1 45.0L131.7 46.2L131.3 47.4L130.9 48.6L130.5 49.9L129.7 50.7L128.9 51.5L128.1 52.3L127.3 53.1L126.4 53.9L125.6 54.7L124.8 55.6L124.0 56.4L123.2 57.2L123.2 58.8L123.2 60.4L122.8 61.7L122.4 62.9L122.4 64.5L121.6 65.3L121.1 66.6L120.7 67.8L119.9 68.6L119.1 69.4L118.7 70.6L117.9 71.4L117.1 72.3L116.7 73.5L115.9 74.3L115.0 75.1L114.2 75.9L113.4 76.7L112.6 77.6L113.4 78.4L114.2 79.2L115.0 80.0L115.9 80.8L116.7 81.6L117.5 82.4L118.3 83.3L119.1 84.1L119.9 84.9L119.9 86.5L120.7 87.3L121.6 88.1L121.6 89.8L121.6 91.4L121.6 93.0L121.6 94.7L120.7 95.5L120.3 96.7L120.3 97.5L121.1 98.3L122.0 99.1L123.2 99.6L124.0 100.4L125.2 100.8L126.0 101.6L127.3 102.0L128.5 102.4L129.3 103.2L130.5 103.6L131.7 104.0L132.6 104.9L133.4 105.7L134.6 106.1L135.4 106.9L136.2 107.7L137.0 108.5L137.9 109.3L138.7 110.1L139.5 111.0L139.9 112.2L140.3 113.4L141.1 114.2L141.5 115.4L141.9 116.7L141.9 118.3L142.7 119.1L142.7 120.7L142.7 122.4L142.7 124.0L142.7 125.6L143.1 126.9L144.0 127.7L144.4 128.9L145.2 129.7L144.8 130.9L144.4 132.1L143.6 133.0L142.7 133.8L141.9 134.6L141.1 135.4L140.3 136.2L139.5 137.0L138.3 137.4L137.4 138.3L136.2 138.7L135.0 139.1L133.8 139.5L132.6 139.9L131.7 140.7L130.1 140.7L128.9 141.1L127.7 141.5L126.4 141.9L125.2 142.3L123.6 142.3L122.8 143.1L121.1 143.1L119.5 143.1L118.3 143.6L117.1 144.0L115.4 144.0L113.8 144.0L113.0 144.8L111.4 144.8L109.7 144.8L108.1 144.8L107.3 145.6L105.7 145.6L104.0 145.6L102.4 145.6L100.8 145.6L99.6 146.0L98.3 146.4L96.7 146.4L95.1 146.4L93.4 146.4L91.8 146.4L90.2 146.4L88.6 146.4L86.9 146.4L85.3 146.4L83.7 146.4L82.0 146.4L80.4 146.4L78.8 146.4L77.1 146.4L75.5 146.4L73.9 146.4L72.3 146.4L70.6 146.4L69.0 146.4L67.4 146.4L65.7 146.4L64.1 146.4L62.5 146.4L60.9 146.4L60.0 145.6L58.4 145.6L56.8 145.6L55.1 145.6L53.5 145.6L52.7 144.8L51.1 144.8L49.4 144.8L47.8 144.8L46.2 144.8L45.4 144.0L43.7 144.0L42.1 144.0L40.9 143.6L39.7 143.1L38.0 143.1L37.2 142.3L35.6 142.3L34.0 142.3L33.1 141.5L31.5 141.5L30.3 141.1L29.1 140.7L28.3 139.9L26.6 139.9L25.8 139.1L24.2 139.1L23.4 138.3L22.6 137.4L20.9 137.4L20.1 136.6L19.3 135.8L18.5 135.0L17.7 134.2L16.9 133.4L16.0 132.6L15.6 131.3L14.8 130.5L14.8 128.9L15.6 128.1L16.4 127.3L17.3 126.4L17.3 124.8L17.3 123.2L17.3 121.6L18.1 120.7L18.1 119.1L18.5 117.9L18.9 116.7L18.9 115.0L19.7 114.2L20.1 113.0L20.9 112.2L21.3 111.0L22.1 110.1L23.0 109.3L22.1 108.5L21.3 107.7L20.5 106.9L19.7 106.1L18.9 105.3L18.1 104.4L17.7 103.2L17.3 102.0L16.4 101.2L16.4 99.6L15.6 98.7L15.6 97.1L15.6 95.5L15.6 93.9L16.0 92.6L16.4 91.4L16.4 89.8L17.3 89.0L17.3 87.3L18.1 86.5L18.9 85.7L19.3 84.5L20.1 83.7L20.9 82.9L21.7 82.0L22.6 81.2L23.4 80.4L23.8 79.2L23.8 77.6L24.6 76.7L25.0 75.5L25.4 74.3L26.2 73.5L26.2 71.9L27.0 71.0L27.9 70.2L28.7 69.4L29.5 68.6L29.9 67.4L30.7 66.6L31.5 65.7L32.3 64.9L33.1 64.1L34.0 63.3L34.8 62.5L35.6 61.7L36.8 61.3L38.0 60.9L38.9 60.0L39.7 59.2L40.9 58.8L41.7 58.0L42.5 57.2L43.3 56.4L43.3 54.7L42.5 53.9L42.1 52.7L41.3 51.9L40.9 50.7L42.1 50.3L42.9 49.4L44.6 49.4L46.2 49.4L47.8 49.4L49.4 49.4L51.1 49.4L51.9 50.3L53.1 49.9L53.9 49.0L54.7 48.2L55.1 47.0L55.6 45.8L54.7 45.0L55.6 44.1L56.0 42.9L56.8 42.1L57.2 40.9L58.0 40.1L58.8 39.3L59.6 38.4L60.4 37.6L60.9 36.4L61.7 35.6L62.9 35.2L63.7 34.4L64.5 33.6L64.1 32.3L63.7 31.1L63.7 29.5L63.7 27.9L64.5 27.0L64.5 25.4L64.9 24.2L65.3 23.0L66.1 22.1L66.6 20.9L67.4 20.1L67.8 18.9L68.6 18.1L69.4 17.3L70.2 16.4L71.4 16.0L72.3 15.2L73.5 14.8L74.7 14.4L75.9 14.0Z","A40":"M65.1 15.6L66.3 15.2L67.9 15.2L69.5 15.2L71.1 15.2L72.8 15.2L73.6 16.0L75.2 16.0L76.4 16.4L77.6 16.8L78.4 17.6L80.0 17.6L80.8 18.4L82.0 18.8L82.8 19.6L84.0 20.0L84.8 20.8L85.6 21.6L86.8 22.0L87.6 22.9L88.0 24.1L88.9 24.9L89.7 25.7L90.5 26.5L91.3 27.3L91.7 28.5L92.5 29.3L92.9 30.5L93.3 31.7L93.7 32.9L94.1 34.1L94.1 35.7L94.1 37.3L94.1 39.0L94.1 40.6L94.1 42.2L93.7 43.4L93.3 44.6L92.5 45.4L92.1 46.6L91.7 47.8L91.3 49.0L90.9 50.2L90.5 51.4L90.1 52.6L90.1 54.2L89.3 55.0L88.5 55.9L88.9 57.1L89.7 57.9L90.5 58.7L92.1 58.7L93.7 58.7L95.3 58.7L96.9 58.7L98.1 59.1L99.3 59.5L100.5 59.9L101.7 60.3L102.9 60.7L104.1 61.1L105.0 61.9L106.2 62.3L107.0 63.1L108.2 63.5L109.0 64.3L109.8 65.1L111.0 65.5L111.8 66.3L112.6 67.1L113.4 67.9L114.2 68.7L115.0 69.5L115.8 70.3L116.2 71.5L116.6 72.8L117.4 73.6L117.0 74.8L116.2 75.6L115.4 76.4L113.8 76.4L113.0 75.6L111.8 75.2L110.6 74.8L109.8 74.0L108.6 73.6L107.8 72.8L107.0 72.8L106.2 73.6L105.4 74.4L104.1 74.8L103.3 75.6L102.5 76.4L102.1 77.6L101.3 78.4L100.5 79.2L99.3 79.6L98.1 80.0L97.3 80.8L96.5 81.6L95.7 82.4L95.3 83.6L94.1 84.0L93.3 84.8L92.1 85.2L91.3 84.4L90.5 83.6L89.7 84.4L88.9 85.2L88.9 86.0L89.7 86.8L90.5 87.6L91.3 86.8L92.1 86.0L93.3 86.4L94.1 87.2L95.3 87.6L96.9 87.6L98.5 87.6L100.1 87.6L101.7 87.6L103.3 87.6L105.0 87.6L106.2 88.0L107.4 88.5L108.2 89.3L109.4 89.7L110.2 90.5L111.0 90.5L111.8 89.7L112.6 88.9L113.8 88.5L114.6 87.6L116.2 87.6L117.8 87.6L119.4 87.6L121.0 87.6L122.7 87.6L124.3 87.6L125.9 87.6L127.5 87.6L129.1 87.6L130.7 87.6L132.3 87.6L133.9 87.6L135.1 88.0L136.3 88.5L137.1 89.3L138.4 89.7L138.8 90.9L139.2 92.1L140.0 92.9L140.0 94.5L140.0 96.1L140.0 97.7L140.0 99.3L140.0 100.9L140.0 102.5L140.0 104.1L140.0 105.8L140.0 107.4L140.0 109.0L140.0 110.6L140.0 112.2L140.0 113.8L140.4 115.0L141.2 115.8L142.0 116.6L142.4 117.8L142.8 119.0L143.2 120.2L143.2 121.9L143.2 123.5L144.0 124.3L143.6 125.5L143.2 126.7L144.0 127.5L144.4 128.7L145.2 129.5L146.0 130.3L146.4 131.5L146.4 133.1L145.6 133.9L144.8 134.7L143.6 135.1L142.8 135.9L142.0 136.7L140.8 137.1L139.6 137.5L138.4 138.0L137.1 138.4L135.9 138.8L134.7 139.2L133.5 139.6L132.3 140.0L130.7 140.0L129.9 140.8L128.3 140.8L126.7 140.8L125.9 141.6L124.3 141.6L122.7 141.6L121.9 142.4L120.2 142.4L118.6 142.4L117.0 142.4L115.8 142.8L114.6 143.2L113.0 143.2L111.4 143.2L109.8 143.2L108.2 143.2L106.6 143.2L105.0 143.2L104.1 144.0L102.5 144.0L100.9 144.0L99.3 144.0L97.7 144.0L96.1 144.0L94.5 144.0L92.9 144.0L91.3 144.0L89.7 144.0L88.0 144.0L86.4 144.0L84.8 144.0L83.2 144.0L81.6 144.0L80.0 144.0L78.4 144.0L76.8 144.0L75.2 144.0L73.6 144.0L72.4 144.4L71.1 144.8L70.3 144.0L68.7 144.0L67.1 144.0L65.5 144.0L63.9 144.0L62.3 144.0L60.7 144.0L59.1 144.0L57.5 144.0L55.9 144.0L54.2 144.0L52.6 144.0L51.0 144.0L50.2 143.2L48.6 143.2L47.0 143.2L45.4 143.2L43.8 143.2L42.6 142.8L41.4 142.4L39.8 142.4L38.1 142.4L37.3 141.6L35.7 141.6L34.1 141.6L32.9 141.2L31.7 140.8L30.1 140.8L28.5 140.8L27.7 140.0L26.1 140.0L25.3 139.2L23.7 139.2L22.5 138.8L21.2 138.4L20.4 137.5L18.8 137.5L18.0 136.7L16.8 136.3L16.0 135.5L15.2 134.7L14.4 133.9L13.6 133.1L13.6 131.5L13.6 129.9L14.4 129.1L15.2 128.3L16.0 127.5L16.0 125.9L16.0 124.3L16.4 123.1L16.8 121.9L17.2 120.6L17.2 119.8L17.2 119.0L17.6 117.8L18.4 117.0L18.8 115.8L19.6 115.0L20.4 114.2L21.2 113.4L22.0 112.6L23.3 112.2L24.1 111.4L24.9 110.6L24.1 109.8L23.3 109.0L22.5 108.2L21.2 107.8L19.6 107.8L18.4 108.2L17.6 108.2L16.4 107.8L15.6 107.0L15.2 105.8L14.8 104.5L14.0 103.7L13.6 102.5L13.6 100.9L14.4 100.1L14.8 98.9L15.6 98.1L16.4 97.3L17.2 96.5L18.0 95.7L18.8 94.9L19.6 94.1L20.4 93.3L21.2 92.5L22.0 91.7L22.0 90.9L21.2 90.1L20.4 89.3L19.6 90.1L18.4 90.5L17.2 90.9L15.6 90.9L14.4 90.5L14.4 88.9L14.4 87.2L14.8 86.0L15.2 84.8L16.0 84.0L15.2 83.2L14.4 82.4L15.2 81.6L15.2 80.0L16.0 79.2L16.4 78.0L17.2 77.2L17.6 76.0L16.8 75.2L17.2 74.0L17.6 72.8L18.4 72.0L19.2 71.1L19.6 69.9L20.4 69.1L20.8 67.9L20.8 66.3L21.6 65.5L22.0 64.3L22.9 63.5L23.7 62.7L24.5 61.9L25.3 61.1L25.7 59.9L26.1 58.7L26.9 57.9L27.7 57.1L28.5 56.3L29.3 55.5L30.1 54.6L30.5 53.4L29.7 52.6L29.7 51.0L30.1 49.8L30.9 49.0L31.3 47.8L31.3 46.2L32.1 45.4L32.9 44.6L33.7 43.8L34.5 43.0L35.3 42.2L36.1 41.4L36.9 40.6L38.1 40.2L39.0 39.4L39.8 38.5L40.2 37.3L40.6 36.1L41.4 35.3L41.8 34.1L42.6 33.3L43.0 32.1L43.8 31.3L44.6 30.5L45.4 29.7L46.2 28.9L46.6 27.7L47.4 26.9L48.2 26.1L49.0 25.3L49.8 24.5L50.6 23.7L51.4 22.9L52.2 22.0L53.0 21.2L54.2 20.8L55.0 20.0L55.9 19.2L57.1 18.8L58.3 18.4L59.1 17.6L60.3 17.2L61.5 16.8L62.3 16.0L63.9 16.0L65.1 15.6Z","A41":"M69.1 14.0L70.3 13.6L72.0 13.6L73.6 13.6L75.2 13.6L76.8 13.6L78.4 13.6L79.6 14.0L80.8 14.4L82.4 14.4L83.6 14.8L84.4 15.6L85.6 16.0L86.8 16.4L88.0 16.8L88.9 17.6L89.7 18.4L90.5 19.2L91.3 20.0L92.5 19.6L93.7 19.2L95.3 19.2L96.9 19.2L97.7 20.0L98.9 20.4L100.1 20.8L100.9 21.6L101.7 22.5L102.5 23.3L102.9 24.5L103.7 25.3L103.7 26.9L104.5 27.7L104.5 29.3L104.5 30.9L104.5 32.5L104.5 34.1L104.1 35.3L103.7 36.5L102.9 37.3L102.9 39.0L103.7 39.8L103.7 41.4L104.5 42.2L104.5 43.8L104.5 45.4L104.5 47.0L104.1 48.2L103.7 49.4L103.3 50.6L103.3 51.4L104.1 52.2L105.0 53.0L106.6 53.0L107.8 52.6L109.0 52.2L110.6 52.2L112.2 52.2L113.8 52.2L115.4 52.2L116.6 52.6L117.4 53.4L118.2 54.2L118.2 55.9L117.8 57.1L117.4 58.3L117.0 59.5L116.6 60.7L115.8 61.5L115.8 63.1L115.0 63.9L114.6 65.1L114.2 66.3L113.8 67.5L113.4 68.7L114.2 69.5L115.0 70.3L115.4 71.5L115.8 72.8L115.8 74.4L115.8 76.0L115.8 77.6L115.4 78.8L115.0 80.0L114.6 81.2L113.8 82.0L113.0 82.8L112.2 83.6L111.4 84.4L110.6 85.2L109.8 86.0L109.0 86.8L108.2 87.6L106.6 87.6L105.8 88.5L104.5 88.9L103.7 89.7L102.9 90.5L102.1 91.3L102.9 92.1L103.7 92.9L104.5 93.7L105.4 94.5L106.2 95.3L107.0 96.1L107.8 96.9L108.6 97.7L109.0 98.9L109.8 99.7L110.2 100.9L110.6 102.1L111.0 103.3L111.0 105.0L111.0 106.6L111.0 108.2L111.0 109.8L111.0 111.4L110.6 112.6L110.2 113.8L110.6 115.0L111.4 115.8L112.2 116.6L113.4 117.0L114.6 117.4L116.2 117.4L117.8 117.4L118.6 118.2L120.2 118.2L121.5 118.6L122.7 119.0L124.3 119.0L125.1 119.8L126.3 120.2L127.5 120.6L128.3 121.5L129.5 121.9L130.3 122.7L131.1 123.5L131.5 124.7L131.9 125.9L131.9 127.5L132.7 128.3L132.7 129.9L132.7 131.5L133.1 132.7L133.5 133.9L134.3 134.7L135.1 135.5L135.1 137.1L134.3 138.0L133.5 138.8L132.3 139.2L131.5 140.0L130.3 140.4L129.1 140.8L128.3 141.6L126.7 141.6L125.5 142.0L124.3 142.4L122.7 142.4L121.9 143.2L120.2 143.2L119.0 143.6L117.8 144.0L116.2 144.0L114.6 144.0L113.4 144.4L112.2 144.8L110.6 144.8L109.0 144.8L107.4 144.8L105.8 144.8L104.1 144.8L103.3 145.6L101.7 145.6L100.1 145.6L98.5 145.6L96.9 145.6L95.3 145.6L93.7 145.6L92.1 145.6L90.5 145.6L88.9 145.6L87.2 145.6L85.6 145.6L84.0 145.6L82.8 146.0L81.6 146.4L80.0 146.4L78.4 146.4L76.8 146.4L75.2 146.4L74.4 145.6L72.8 145.6L71.1 145.6L69.5 145.6L67.9 145.6L66.3 145.6L64.7 145.6L63.1 145.6L61.5 145.6L59.9 145.6L58.3 145.6L56.7 145.6L55.5 145.2L54.2 144.8L52.6 144.8L51.0 144.8L49.4 144.8L47.8 144.8L46.6 144.4L45.4 144.0L43.8 144.0L42.2 144.0L41.4 143.2L39.8 143.2L38.1 143.2L36.9 142.8L35.7 142.4L34.1 142.4L33.3 141.6L31.7 141.6L30.9 140.8L29.3 140.8L28.5 140.0L27.3 139.6L26.5 138.8L25.7 138.0L24.9 137.1L24.9 135.5L25.7 134.7L26.5 133.9L26.5 132.3L26.5 130.7L27.3 129.9L27.3 128.3L27.3 126.7L28.1 125.9L28.5 124.7L28.9 123.5L29.7 122.7L30.5 121.9L31.3 121.0L32.5 120.6L33.3 119.8L34.1 119.0L34.5 117.8L34.1 116.6L33.7 115.4L32.9 114.6L32.9 113.0L32.1 112.2L32.1 110.6L32.1 109.0L32.5 107.8L32.9 106.6L33.3 105.4L33.7 104.1L34.5 103.3L34.9 102.1L35.7 101.3L36.5 100.5L37.7 100.1L38.5 99.3L39.8 98.9L40.6 98.1L42.2 98.1L43.8 98.1L45.4 98.1L46.6 98.5L47.4 98.5L48.2 97.7L49.0 96.9L49.4 95.7L50.2 94.9L51.0 94.1L51.8 93.3L52.2 92.1L51.8 90.9L51.0 90.1L50.2 89.3L49.4 88.5L48.2 88.0L47.4 87.2L46.6 86.4L45.8 85.6L45.0 84.8L44.2 84.0L43.8 82.8L43.4 81.6L43.0 80.4L42.6 79.2L42.6 77.6L42.6 76.0L43.4 75.2L43.4 73.6L44.2 72.8L45.0 72.0L45.8 71.1L45.8 69.5L45.4 68.3L45.0 67.1L45.0 65.5L44.2 64.7L44.2 63.1L43.4 62.3L43.4 60.7L42.6 59.9L43.4 59.1L43.8 57.9L44.6 57.1L45.4 56.3L45.4 55.5L44.6 54.6L43.8 53.8L43.0 53.0L42.2 52.2L41.4 51.4L40.6 50.6L40.2 49.4L39.4 48.6L39.4 47.0L38.5 46.2L38.5 44.6L38.5 43.0L38.5 41.4L39.4 40.6L39.4 39.0L40.2 38.1L40.6 36.9L41.0 35.7L41.8 34.9L42.6 34.1L43.4 33.3L44.2 32.5L45.0 31.7L46.2 31.3L47.0 30.5L48.2 30.1L49.0 29.3L49.8 28.5L50.6 27.7L51.0 26.5L51.8 25.7L52.6 24.9L53.0 23.7L53.8 22.9L54.6 22.0L55.5 21.2L56.3 20.4L57.1 19.6L57.9 18.8L59.1 18.4L60.3 18.0L61.1 17.2L61.9 16.4L63.1 16.0L64.3 15.6L65.1 14.8L66.3 14.4L67.9 14.4L69.1 14.0Z","A42":"M67.7 14.0L68.9 13.6L70.5 13.6L72.0 13.6L73.6 13.6L74.4 14.4L75.2 15.2L76.4 15.6L77.2 16.4L78.4 16.8L79.6 16.4L80.4 16.4L81.2 17.2L82.0 18.0L82.8 18.8L84.0 19.2L85.6 19.2L87.2 19.2L88.7 19.2L90.3 19.2L91.9 19.2L93.1 19.6L94.3 20.0L95.5 20.4L96.7 20.8L98.3 20.8L99.1 21.6L100.3 22.0L101.5 22.3L102.3 23.1L103.1 23.9L104.3 24.3L105.0 25.1L106.2 25.5L107.0 26.3L107.8 27.1L108.6 27.9L109.4 28.7L110.2 29.5L111.0 30.3L111.8 29.5L112.6 30.3L113.4 29.5L115.0 29.5L115.8 28.7L117.0 29.1L117.8 29.9L118.6 30.7L119.8 31.1L121.3 31.1L122.1 31.9L122.9 32.7L124.1 33.1L125.3 33.5L125.7 34.7L126.1 35.9L126.5 37.1L126.5 38.7L126.9 39.8L127.3 41.0L127.3 42.6L127.3 44.2L126.9 45.4L126.5 46.6L126.1 47.8L125.7 49.0L125.7 50.6L125.7 52.2L124.9 53.0L124.1 53.8L123.3 54.6L122.5 54.6L121.7 54.6L121.0 55.3L119.8 55.7L119.0 56.5L118.2 57.3L117.4 58.1L116.6 58.9L115.8 59.7L115.4 60.9L114.6 61.7L113.8 62.5L113.0 63.3L112.2 64.1L111.0 64.5L110.2 65.3L109.4 66.1L108.6 66.9L107.8 67.7L107.8 68.5L108.2 69.7L109.0 70.5L109.0 72.0L109.4 73.2L110.2 74.0L111.0 74.8L111.4 76.0L112.2 76.8L112.6 78.0L113.0 79.2L113.8 80.0L114.2 81.2L115.0 82.0L115.4 83.2L116.2 84.0L117.0 84.8L117.8 85.6L118.6 86.4L119.8 86.8L120.6 86.0L122.1 86.0L122.9 85.2L124.5 85.2L125.7 84.8L126.9 84.4L128.5 84.4L129.3 83.6L130.9 83.6L132.5 83.6L133.3 82.8L134.5 83.2L135.7 83.6L136.5 84.4L137.3 85.2L138.0 86.0L138.4 87.2L138.4 88.7L138.4 90.3L138.4 91.9L137.7 92.7L137.7 94.3L137.7 95.9L136.9 96.7L137.7 97.5L138.4 98.3L138.4 99.9L138.4 101.5L137.7 102.3L137.7 103.9L137.7 105.4L137.3 106.6L136.9 107.8L136.1 108.6L136.9 109.4L137.7 110.2L138.4 111.0L138.8 112.2L139.6 113.0L140.0 114.2L140.4 115.4L140.8 116.6L140.8 118.2L140.8 119.8L140.8 121.3L140.8 122.9L141.6 123.7L141.6 125.3L142.0 126.5L142.8 127.3L143.6 128.1L144.0 129.3L144.8 130.1L144.8 131.7L144.0 132.5L143.6 133.7L142.4 134.1L141.6 134.9L140.8 135.7L140.0 136.5L139.2 137.3L138.0 137.7L137.3 138.4L136.1 138.8L134.9 139.2L133.3 139.2L132.5 140.0L131.3 140.4L130.1 140.8L128.5 140.8L127.7 141.6L126.1 141.6L125.3 142.4L123.7 142.4L122.1 142.4L121.0 142.8L119.8 143.2L118.2 143.2L117.0 143.6L115.8 144.0L114.2 144.0L112.6 144.0L111.0 144.0L110.2 144.8L108.6 144.8L107.0 144.8L105.4 144.8L103.9 144.8L103.1 145.6L101.5 145.6L99.9 145.6L98.3 145.6L96.7 145.6L95.1 145.6L93.5 145.6L91.9 145.6L90.3 145.6L89.5 146.4L88.0 146.4L86.4 146.4L84.8 146.4L83.2 146.4L81.6 146.4L80.0 146.4L78.4 146.4L76.8 146.4L75.2 146.4L73.6 146.4L72.0 146.4L70.5 146.4L68.9 146.4L68.1 145.6L66.5 145.6L64.9 145.6L63.3 145.6L61.7 145.6L60.1 145.6L58.5 145.6L57.3 145.2L56.1 144.8L54.6 144.8L53.0 144.8L51.4 144.8L49.8 144.8L48.2 144.8L47.4 144.0L45.8 144.0L44.2 144.0L42.6 144.0L41.4 143.6L40.2 143.2L38.7 143.2L37.9 142.4L36.3 142.4L34.7 142.4L33.9 141.6L32.3 141.6L31.1 141.2L29.9 140.8L28.7 140.4L27.5 140.0L26.3 139.6L25.1 139.2L24.3 138.4L23.1 138.0L22.0 137.7L21.2 136.9L20.0 136.5L19.2 135.7L18.0 135.3L17.2 134.5L16.4 133.7L16.0 132.5L15.2 131.7L15.2 130.1L15.6 128.9L16.4 128.1L16.8 126.9L17.6 126.1L18.4 125.3L18.4 123.7L18.4 122.1L18.8 121.0L19.2 119.8L19.2 118.2L19.2 116.6L19.2 115.0L20.0 114.2L20.0 112.6L20.8 111.8L21.6 111.0L22.0 109.8L22.7 109.0L23.5 108.2L24.3 107.4L25.1 106.6L25.9 105.8L27.1 105.4L27.9 104.7L29.1 104.3L29.9 103.5L31.1 103.1L32.3 102.7L33.5 102.3L34.7 101.9L35.9 101.5L36.7 100.7L37.5 99.9L36.7 99.1L35.9 98.3L35.1 97.5L34.3 96.7L33.9 95.5L33.5 94.3L32.7 93.5L32.3 92.3L31.9 91.1L31.9 89.5L31.9 88.0L31.9 86.4L31.9 84.8L31.1 84.0L30.3 83.2L29.9 82.0L29.1 81.2L28.3 80.4L27.5 79.6L26.7 78.8L25.9 78.0L25.5 76.8L24.7 76.0L23.9 75.2L23.5 74.0L23.1 72.8L22.3 72.0L22.0 70.9L21.2 70.1L20.8 68.9L20.0 68.1L20.0 66.5L19.2 65.7L19.2 64.1L18.4 63.3L18.4 61.7L17.6 60.9L17.6 59.3L17.2 58.1L16.8 56.9L16.8 55.3L16.8 53.8L16.0 53.0L16.0 51.4L16.0 49.8L16.0 48.2L16.0 46.6L16.8 45.8L16.8 44.2L16.8 42.6L17.2 41.4L17.6 40.2L17.6 38.7L18.4 37.9L18.4 36.3L19.2 35.5L20.0 34.7L20.0 33.1L20.8 32.3L21.6 31.5L22.0 30.3L22.7 29.5L23.5 28.7L24.3 27.9L25.1 27.1L25.9 26.3L26.7 25.5L27.9 25.1L28.7 24.3L29.5 23.5L30.7 23.1L31.5 22.3L33.1 22.3L34.3 22.0L35.5 21.6L37.1 21.6L38.7 21.6L40.2 21.6L41.4 22.0L42.6 22.3L44.2 22.3L45.0 23.1L46.2 23.5L47.0 24.3L47.8 25.1L49.0 25.5L49.8 26.3L50.2 27.5L51.0 28.3L51.4 29.5L51.8 30.7L52.6 31.5L53.4 32.3L54.2 32.3L55.0 31.5L55.7 30.7L56.5 29.9L55.7 29.1L55.0 28.3L55.3 27.1L55.7 25.9L56.5 25.1L57.3 24.3L58.1 23.5L58.9 22.7L58.1 22.0L57.3 21.2L58.1 20.4L59.3 20.0L60.1 19.2L60.9 18.4L61.7 17.6L62.1 16.4L63.3 16.0L64.5 15.6L65.7 15.2L66.9 14.8L67.7 14.0Z","A43":"M51.3 14.0L52.5 13.6L54.1 13.6L55.6 13.6L57.2 13.6L58.8 13.6L59.6 14.4L61.1 14.4L61.9 15.2L63.1 15.6L64.3 16.0L65.1 16.8L66.2 17.1L67.0 17.9L67.8 18.7L68.6 19.5L69.4 20.3L70.2 21.1L70.6 22.2L71.4 23.0L71.8 24.2L72.1 25.4L72.5 26.6L72.5 28.1L73.3 28.9L74.1 29.7L75.3 30.1L76.1 29.3L77.6 29.3L78.8 28.9L80.0 28.5L81.2 28.9L82.4 29.3L83.5 28.9L84.7 28.5L85.5 29.3L87.1 29.3L88.2 29.7L89.0 30.5L89.8 31.3L90.6 32.1L91.4 32.9L92.6 33.2L93.4 32.5L94.1 31.7L94.9 30.9L96.1 30.5L96.9 29.7L97.7 28.9L98.9 28.5L99.6 27.8L101.2 27.8L102.0 27.0L103.6 27.0L104.8 26.6L105.9 26.2L107.5 26.2L109.1 26.2L110.6 26.2L111.4 27.0L113.0 27.0L113.8 27.8L115.0 28.1L115.8 28.9L116.1 30.1L116.5 31.3L116.5 32.9L116.5 34.4L116.5 36.0L116.5 37.6L115.8 38.4L115.8 39.9L115.8 41.5L115.0 42.3L115.0 43.9L114.2 44.6L113.8 45.8L113.4 47.0L112.6 47.8L111.8 48.6L111.4 49.8L110.6 50.5L109.9 51.3L109.1 52.1L108.3 52.9L107.5 53.7L106.3 54.1L105.1 54.5L104.0 54.9L102.8 55.2L101.2 55.2L99.6 55.2L98.9 56.0L98.1 56.8L97.7 58.0L97.3 59.2L96.9 60.4L96.1 61.1L96.1 62.7L95.3 63.5L95.3 65.1L95.7 66.2L96.5 67.0L97.3 67.8L98.9 67.8L99.6 67.0L100.8 67.4L102.0 67.8L103.6 67.8L104.4 68.6L105.5 69.0L106.3 69.8L107.1 70.6L107.9 71.4L108.3 72.5L108.7 73.7L108.7 75.3L108.7 76.9L109.5 77.6L110.2 78.4L111.4 78.8L112.2 79.6L113.4 80.0L114.6 80.4L115.0 81.6L115.8 82.4L115.8 83.9L116.5 84.7L116.5 86.3L116.5 87.9L116.5 89.4L116.5 91.0L116.5 92.6L116.5 94.1L116.5 95.7L116.5 97.3L116.5 98.9L116.5 100.4L117.3 101.2L117.3 102.8L117.3 104.4L117.3 105.9L117.7 107.1L118.1 108.3L118.1 109.9L118.1 111.4L118.9 112.2L118.9 113.8L119.3 115.0L120.1 115.8L120.9 116.5L122.4 116.5L123.6 116.9L124.8 117.3L126.0 117.7L127.1 118.1L127.9 118.9L128.7 119.7L129.9 120.1L130.7 120.9L131.5 121.6L131.9 122.8L132.2 124.0L133.0 124.8L133.0 126.4L133.0 127.9L133.4 129.1L133.8 130.3L133.8 131.9L134.2 133.0L135.0 133.8L135.4 135.0L135.4 136.6L135.0 137.8L134.2 138.5L133.0 138.9L132.2 139.7L131.1 140.1L130.3 140.9L128.7 140.9L127.9 141.7L126.4 141.7L125.6 142.5L124.0 142.5L122.8 142.9L121.6 143.2L120.1 143.2L119.3 144.0L117.7 144.0L116.1 144.0L114.6 144.0L113.8 144.8L112.2 144.8L110.6 144.8L109.1 144.8L108.3 145.6L106.7 145.6L105.5 145.2L104.8 145.2L103.6 145.6L102.0 145.6L100.4 145.6L98.9 145.6L97.3 145.6L95.7 145.6L94.1 145.6L92.6 145.6L91.0 145.6L89.4 145.6L88.2 146.0L87.1 146.4L85.5 146.4L83.9 146.4L82.4 146.4L80.8 146.4L79.2 146.4L77.6 146.4L76.1 146.4L74.5 146.4L72.9 146.4L71.4 146.4L69.8 146.4L69.0 145.6L67.4 145.6L65.9 145.6L64.3 145.6L62.7 145.6L61.1 145.6L59.6 145.6L58.0 145.6L56.4 145.6L54.9 145.6L53.3 145.6L51.7 145.6L50.5 145.2L49.4 144.8L47.8 144.8L46.2 144.8L44.6 144.8L43.9 144.0L42.3 144.0L40.7 144.0L39.1 144.0L38.4 143.2L36.8 143.2L35.2 143.2L34.4 142.5L32.9 142.5L32.1 141.7L30.9 141.3L29.7 140.9L28.5 140.5L27.4 140.1L26.6 139.3L25.8 138.5L25.4 137.4L24.6 136.6L24.6 135.0L25.0 133.8L25.8 133.0L26.2 131.9L26.2 130.3L26.2 128.7L27.0 127.9L27.0 126.4L27.0 124.8L27.8 124.0L28.1 122.8L28.5 121.6L29.3 120.9L30.1 120.1L30.9 119.3L32.1 118.9L32.9 118.1L34.0 117.7L34.8 116.9L35.6 116.1L35.2 115.0L34.4 114.2L33.6 113.4L32.9 112.6L32.1 111.8L31.3 111.0L30.9 109.9L30.5 108.7L30.1 107.5L30.1 105.9L30.1 104.4L30.5 103.2L30.9 102.0L31.7 101.2L32.1 100.0L33.2 99.6L34.0 98.9L34.8 98.1L36.0 97.7L37.6 97.7L39.1 97.7L39.9 98.5L40.7 97.7L41.5 96.9L41.9 95.7L42.7 94.9L42.7 93.4L43.5 92.6L43.9 91.4L44.6 90.6L45.4 89.8L45.8 88.6L46.6 87.9L47.4 87.1L48.2 86.3L49.0 85.5L49.8 84.7L50.1 83.5L50.9 82.8L51.3 81.6L52.1 80.8L51.3 80.0L50.5 79.2L49.8 78.4L49.4 77.2L49.0 76.1L49.4 74.9L50.1 74.1L50.9 73.3L51.7 72.5L52.9 72.1L53.7 71.4L54.5 70.6L55.2 69.8L56.0 69.0L56.8 68.2L57.6 67.4L58.4 66.6L57.6 65.9L56.8 65.1L56.0 64.3L55.6 63.1L54.9 62.3L54.5 61.1L53.7 60.4L53.7 58.8L53.7 57.2L53.7 55.6L53.7 54.1L53.7 52.5L53.7 50.9L53.7 49.4L53.7 47.8L54.5 47.0L54.5 45.4L53.7 44.6L52.9 43.9L51.7 43.5L50.9 42.7L50.1 41.9L49.0 41.5L48.2 40.7L47.8 39.5L47.0 38.8L46.6 37.6L45.8 36.8L45.4 35.6L45.0 34.4L44.2 33.6L44.2 32.1L44.2 30.5L43.9 29.3L43.9 28.5L44.2 27.4L44.2 25.8L44.2 24.2L44.6 23.0L45.0 21.9L45.4 20.7L45.8 19.5L46.6 18.7L47.4 17.9L47.8 16.8L48.6 16.0L49.4 15.2L50.1 14.4L51.3 14.0Z","A44":"M62.1 14.0L63.3 13.6L64.9 13.6L66.6 13.6L68.2 13.6L69.8 13.6L70.6 14.4L71.9 14.8L73.1 15.2L73.9 16.0L74.7 16.9L75.5 17.7L76.3 18.5L77.1 19.3L77.6 20.5L78.4 21.3L78.8 22.6L79.2 23.8L80.0 24.6L80.4 25.8L81.2 26.6L82.0 27.4L83.3 27.0L84.5 26.6L86.1 26.6L87.3 26.2L88.6 25.8L90.2 25.8L91.8 25.8L93.4 25.8L94.3 26.6L95.9 26.6L97.5 26.6L98.3 27.4L100.0 27.4L101.2 27.9L102.0 28.7L103.2 29.1L104.0 29.9L104.9 30.7L106.1 31.1L106.9 31.9L107.7 32.7L108.5 33.6L109.3 34.4L110.1 35.2L111.0 36.0L111.4 37.2L112.2 38.0L113.0 38.9L113.8 39.7L114.6 40.5L115.4 39.7L116.3 38.9L117.5 38.4L118.7 38.0L119.5 37.2L121.1 37.2L122.0 36.4L123.6 36.4L124.8 36.8L126.0 37.2L127.7 37.2L128.5 38.0L129.7 38.4L130.1 39.7L130.9 40.5L131.7 41.3L132.1 42.5L132.1 44.1L132.1 45.8L132.1 47.4L131.3 48.2L130.9 49.4L130.5 50.7L129.7 51.5L129.3 52.7L128.5 53.5L127.7 54.3L126.9 55.1L126.0 56.0L125.2 56.8L124.0 57.2L123.2 58.0L122.0 58.4L120.7 58.8L119.5 59.2L117.9 59.2L116.7 59.6L115.9 60.4L115.0 61.3L114.2 62.1L114.2 63.7L113.4 64.5L112.6 65.3L112.2 66.6L111.4 67.4L111.0 68.6L110.1 69.4L109.3 70.2L108.9 71.4L108.5 72.7L107.7 73.5L106.9 74.3L107.7 75.1L108.5 75.9L109.3 76.7L109.7 78.0L110.6 78.8L111.4 79.6L111.8 80.8L112.6 81.6L113.0 82.9L113.8 83.7L114.2 84.9L115.0 85.7L115.4 86.9L115.9 88.1L116.7 89.0L116.7 90.6L116.7 92.2L116.7 93.9L116.7 95.5L115.9 96.3L115.0 97.1L115.9 97.9L116.7 98.7L117.9 99.1L119.1 99.6L120.3 100.0L121.1 100.8L122.8 100.8L123.6 101.6L124.8 102.0L126.0 102.4L126.9 103.2L128.1 103.6L129.3 104.0L130.1 104.9L130.9 105.7L131.7 106.5L133.0 106.9L133.8 107.7L134.6 108.5L135.4 109.3L136.2 110.1L137.0 111.0L137.4 112.2L137.9 113.4L138.7 114.2L138.7 115.9L139.1 117.1L139.5 118.3L139.5 119.9L139.5 121.6L139.5 123.2L140.3 124.0L140.3 125.6L140.7 126.9L141.5 127.7L142.3 128.5L142.7 129.7L142.7 131.3L142.3 132.6L141.5 133.4L140.7 134.2L139.9 135.0L139.1 135.8L138.3 136.6L137.0 137.0L136.2 137.9L135.0 138.3L134.2 139.1L132.6 139.1L131.7 139.9L130.5 140.3L129.3 140.7L128.1 141.1L126.9 141.5L125.2 141.5L124.4 142.3L122.8 142.3L121.6 142.7L120.3 143.1L118.7 143.1L117.5 143.6L116.3 144.0L114.6 144.0L113.8 144.8L112.2 144.8L110.6 144.8L108.9 144.8L107.7 145.2L106.5 145.6L104.9 145.6L103.2 145.6L101.6 145.6L100.0 145.6L99.1 146.4L97.5 146.4L95.9 146.4L94.3 146.4L92.6 146.4L91.0 146.4L89.4 146.4L87.7 146.4L86.1 146.4L84.5 146.4L82.9 146.4L81.2 146.4L79.6 146.4L78.0 146.4L76.3 146.4L74.7 146.4L73.1 146.4L71.4 146.4L69.8 146.4L68.2 146.4L66.6 146.4L64.9 146.4L63.3 146.4L61.7 146.4L60.0 146.4L58.4 146.4L57.6 145.6L56.0 145.6L54.3 145.6L52.7 145.6L51.1 145.6L49.4 145.6L48.6 144.8L47.0 144.8L45.4 144.8L44.6 144.0L42.9 144.0L41.3 144.0L40.5 143.1L38.9 143.1L37.2 143.1L36.4 142.3L34.8 142.3L34.0 141.5L32.3 141.5L31.1 141.1L29.9 140.7L29.1 139.9L27.9 139.5L26.6 139.1L25.4 138.7L24.6 137.9L23.4 137.4L22.6 136.6L21.3 136.2L20.5 135.4L19.7 134.6L18.9 133.8L18.1 133.0L18.1 131.3L18.1 129.7L18.5 128.5L19.3 127.7L20.1 126.9L20.5 125.6L20.5 124.0L20.5 122.4L20.9 121.1L21.3 119.9L21.3 118.3L21.3 116.7L22.1 115.9L22.1 114.2L23.0 113.4L23.8 112.6L24.2 111.4L24.6 110.1L23.8 109.3L23.0 108.5L22.1 107.7L21.3 106.9L20.5 106.1L20.1 104.9L19.7 103.6L18.9 102.8L18.5 101.6L18.1 100.4L18.1 98.7L17.7 97.5L17.3 96.3L17.3 94.7L17.7 93.4L18.1 92.2L18.1 90.6L18.5 89.4L18.9 88.1L19.3 86.9L19.7 85.7L20.1 84.5L20.9 83.7L21.3 82.4L22.1 81.6L22.6 80.4L23.4 79.6L23.8 78.4L24.6 77.6L25.4 76.7L26.2 75.9L27.0 75.1L27.9 74.3L29.1 73.9L29.9 73.1L30.7 72.3L31.9 71.9L32.7 71.0L34.0 70.6L34.8 69.8L35.6 69.0L36.0 67.8L36.0 66.1L36.8 65.3L36.8 63.7L37.6 62.9L38.4 62.1L38.9 60.9L39.3 59.6L40.1 58.8L40.5 57.6L41.3 56.8L41.7 55.6L42.5 54.7L43.3 53.9L44.1 53.1L44.6 51.9L45.4 51.1L46.2 50.3L47.0 49.4L47.8 48.6L48.6 47.8L49.9 47.4L50.7 46.6L51.5 45.8L52.3 45.0L53.5 44.6L54.3 43.7L55.1 42.9L56.4 42.5L57.6 42.1L58.4 41.3L59.2 40.5L60.0 39.7L60.0 38.9L59.2 38.0L58.4 37.2L57.6 36.4L57.2 35.2L56.4 34.4L55.6 33.6L55.1 32.3L54.7 31.1L54.3 29.9L53.9 28.7L53.9 27.0L54.3 25.8L54.7 24.6L54.7 23.0L55.1 21.7L55.6 20.5L56.0 19.3L56.8 18.5L57.6 17.7L58.4 16.9L58.8 15.6L60.0 15.2L61.3 14.8L62.1 14.0Z","A45":"M54.7 14.8L55.9 14.4L57.5 14.4L59.1 14.4L60.6 14.4L61.4 15.2L63.0 15.2L63.8 16.0L64.6 16.8L65.8 17.2L66.6 18.0L67.4 18.7L68.1 19.5L68.9 20.3L69.3 21.5L70.1 22.3L70.5 23.5L71.3 24.3L71.7 25.5L72.5 26.3L73.3 27.0L74.1 27.8L74.9 27.0L75.7 26.3L76.0 25.1L75.3 24.3L75.3 22.7L75.3 21.1L74.9 19.9L74.5 18.7L74.5 17.2L73.7 16.4L73.7 14.8L74.9 14.4L75.7 15.2L76.4 16.0L77.2 16.8L78.0 17.6L78.4 18.7L79.2 19.5L79.2 21.1L80.0 21.9L80.0 23.5L80.0 25.1L80.0 26.6L80.0 28.2L80.8 29.0L81.6 29.8L82.8 30.2L83.6 31.0L84.3 31.8L85.9 31.8L86.7 32.6L87.9 33.0L89.1 33.4L90.3 33.8L91.1 34.6L91.9 35.3L92.6 36.1L93.4 36.9L94.2 37.7L95.0 38.5L95.8 39.3L96.2 40.5L96.6 41.7L97.0 42.9L97.4 44.0L98.2 44.8L98.2 46.4L99.0 47.2L99.4 48.4L99.8 49.6L99.8 51.1L99.8 52.7L99.8 54.3L99.4 55.5L99.0 56.7L98.6 57.9L98.2 59.1L97.4 59.8L96.6 60.6L95.8 61.4L95.0 62.2L95.4 63.4L96.2 64.2L97.0 65.0L97.8 65.8L98.6 66.6L99.4 67.4L100.2 68.1L100.6 69.3L101.3 70.1L102.1 70.9L102.9 71.7L103.7 72.5L104.5 73.3L104.9 74.5L105.3 75.7L106.1 76.4L106.9 77.2L107.7 77.2L108.5 76.4L109.2 75.7L109.6 74.5L110.4 73.7L111.2 72.9L112.4 73.3L113.6 73.7L114.4 74.5L115.2 73.7L116.0 72.9L116.8 72.1L117.1 70.9L117.9 70.1L118.7 69.3L119.5 68.5L120.3 67.7L121.1 67.0L121.5 65.8L122.3 65.0L123.1 64.2L124.7 64.2L126.2 64.2L127.0 65.0L128.2 65.4L128.6 66.6L129.0 67.7L129.0 69.3L129.8 70.1L130.6 70.9L131.4 71.7L131.8 72.9L132.2 74.1L133.0 74.9L133.7 75.7L134.9 76.0L136.5 76.0L137.3 76.8L138.1 77.6L138.5 78.8L138.5 80.4L138.5 82.0L138.1 83.2L137.7 84.3L137.7 85.9L136.9 86.7L136.9 88.3L136.1 89.1L135.7 90.3L135.3 91.5L134.5 92.3L134.1 93.4L133.7 94.6L133.0 95.4L133.7 96.2L133.7 97.8L134.1 99.0L134.5 100.2L134.9 101.3L135.3 102.5L135.7 103.7L136.1 104.9L136.1 106.5L136.9 107.3L136.9 108.9L137.7 109.6L137.7 111.2L138.5 112.0L138.5 113.6L139.3 114.4L140.1 115.2L140.9 116.0L141.7 116.8L142.4 117.5L142.4 119.1L143.2 119.9L143.2 121.5L143.2 123.1L143.6 124.3L144.0 125.4L144.0 127.0L144.0 128.6L144.0 130.2L144.8 131.0L145.6 131.8L146.0 133.0L146.0 133.7L145.2 134.5L144.4 135.3L143.6 136.1L142.8 136.9L142.0 137.7L141.3 138.5L140.1 138.9L138.9 139.3L137.7 139.7L136.5 140.1L134.9 140.1L134.1 140.9L132.6 140.9L131.4 141.3L130.2 141.7L128.6 141.7L127.8 142.4L126.2 142.4L124.7 142.4L123.9 143.2L122.3 143.2L120.7 143.2L119.1 143.2L117.9 143.6L116.8 144.0L115.2 144.0L113.6 144.0L112.0 144.0L111.2 144.8L109.6 144.8L108.1 144.8L106.5 144.8L104.9 144.8L103.3 144.8L101.7 144.8L100.9 145.6L99.4 145.6L97.8 145.6L96.2 145.6L94.6 145.6L93.0 145.6L91.5 145.6L89.9 145.6L88.3 145.6L86.7 145.6L85.1 145.6L83.6 145.6L82.0 145.6L80.4 145.6L78.8 145.6L77.2 145.6L75.7 145.6L74.1 145.6L72.5 145.6L70.9 145.6L69.3 145.6L67.7 145.6L66.2 145.6L64.6 145.6L63.0 145.6L61.4 145.6L59.8 145.6L58.3 145.6L56.7 145.6L55.5 145.2L54.3 144.8L52.7 144.8L51.1 144.8L49.6 144.8L48.0 144.8L46.8 144.4L45.6 144.0L44.0 144.0L42.5 144.0L40.9 144.0L39.7 143.6L38.5 143.2L36.9 143.2L35.3 143.2L34.6 142.4L33.0 142.4L31.4 142.4L30.6 141.7L29.0 141.7L27.4 141.7L26.6 140.9L25.1 140.9L23.9 140.5L22.7 140.1L21.5 139.7L20.3 139.3L19.5 138.5L18.3 138.1L17.2 137.7L16.4 136.9L15.6 136.1L14.8 135.3L14.0 134.5L13.6 133.4L13.6 131.8L14.4 131.0L15.2 130.2L15.2 128.6L15.2 127.0L15.2 125.4L15.6 124.3L16.0 123.1L16.0 121.5L16.0 119.9L16.4 118.7L16.8 117.5L17.6 116.8L18.0 115.6L18.7 114.8L19.5 114.0L19.9 112.8L20.3 111.6L20.7 110.4L21.1 109.2L21.5 108.1L21.5 106.5L22.3 105.7L22.3 104.1L22.7 102.9L23.1 101.7L23.1 100.2L23.9 99.4L23.9 97.8L24.7 97.0L24.7 95.4L25.5 94.6L24.7 93.8L24.3 92.6L23.9 91.5L23.1 90.7L22.7 89.5L22.3 88.3L21.9 87.1L21.5 85.9L21.1 84.7L20.7 83.6L20.7 82.0L20.3 80.8L19.9 79.6L20.3 78.4L20.7 77.2L21.5 76.4L22.7 76.0L23.5 75.3L24.7 74.9L25.5 74.1L26.3 73.3L26.3 71.7L27.0 70.9L27.8 70.1L28.6 69.3L29.4 68.5L29.4 67.0L29.8 65.8L30.6 65.0L31.4 64.2L33.0 64.2L34.6 64.2L35.7 64.6L36.5 65.4L36.5 67.0L37.3 67.7L38.1 68.5L39.3 68.9L40.1 69.7L40.5 70.9L41.3 71.7L41.7 72.9L42.5 73.7L43.2 74.5L44.0 73.7L44.8 72.9L45.6 72.1L47.2 72.1L48.0 72.9L48.4 74.1L49.2 74.9L49.2 76.4L50.0 77.2L50.0 78.8L50.0 80.4L50.8 81.2L51.5 82.0L52.3 82.8L53.1 82.8L53.9 82.0L54.7 81.2L55.5 80.4L55.9 79.2L56.3 78.0L57.1 77.2L57.9 76.4L58.7 75.7L59.4 74.9L60.2 74.1L61.0 73.3L61.0 71.7L60.2 70.9L60.6 69.7L60.6 68.9L59.8 68.1L59.1 67.4L58.3 68.1L57.5 68.9L56.3 68.5L56.3 67.0L55.5 66.2L54.7 65.4L53.5 65.0L52.7 65.8L51.9 66.6L51.1 67.4L50.4 68.1L49.2 67.7L48.8 66.6L48.4 65.4L49.2 64.6L49.2 63.0L49.2 61.4L49.6 60.2L50.4 59.4L50.8 58.3L50.4 57.1L49.6 56.3L48.8 55.5L48.0 56.3L47.2 57.1L46.4 57.9L45.2 58.3L44.4 59.1L43.6 59.1L42.9 58.3L43.2 57.1L43.6 55.9L44.0 54.7L44.8 53.9L45.2 52.7L46.0 51.9L46.8 51.1L47.6 50.4L48.4 49.6L48.0 48.4L47.6 47.2L48.8 46.8L49.6 46.0L50.4 45.2L51.5 44.8L52.3 44.0L53.1 43.2L52.3 42.5L51.5 41.7L50.8 41.7L49.6 42.1L48.4 42.5L47.2 42.9L46.0 43.2L44.8 43.6L43.2 43.6L42.5 44.4L41.3 44.8L40.1 45.2L39.3 46.0L38.1 45.6L38.5 44.4L38.9 43.2L39.7 42.5L40.5 41.7L41.3 40.9L42.1 40.1L43.2 39.7L44.0 38.9L44.8 38.1L46.4 38.1L47.2 37.3L48.8 37.3L50.0 36.9L51.1 36.5L52.7 36.5L53.9 36.9L55.1 37.3L55.9 36.5L56.7 35.7L57.1 34.6L56.3 33.8L55.5 33.0L54.3 32.6L53.1 32.2L51.9 31.8L50.8 31.4L49.6 31.0L48.4 30.6L47.2 30.2L46.0 29.8L44.8 29.4L43.2 29.4L41.7 29.4L41.3 28.2L41.7 27.0L42.5 26.3L43.2 25.5L44.4 25.1L45.6 24.7L46.4 23.9L48.0 23.9L49.6 23.9L51.1 23.9L52.3 24.3L53.5 24.7L55.1 24.7L55.9 25.5L57.1 25.9L57.9 26.6L59.1 27.0L59.8 27.8L60.6 28.6L61.4 29.4L62.2 30.2L63.0 31.0L63.8 31.8L64.6 32.6L65.4 31.8L66.2 31.0L67.0 30.2L67.4 29.0L66.6 28.2L65.8 27.4L65.0 26.6L64.6 25.5L63.8 24.7L63.0 23.9L62.2 23.1L61.4 22.3L60.6 21.5L59.8 20.7L59.1 19.9L58.3 19.1L57.5 18.3L56.7 17.6L55.5 17.2L54.3 16.8L53.9 15.6L54.7 14.8Z","A46":"M65.9 14.4L67.1 14.0L68.7 14.0L70.3 14.0L72.0 14.0L72.8 14.8L73.6 15.6L74.8 16.0L75.6 16.8L76.4 17.6L76.4 19.2L77.2 20.0L78.0 20.8L78.0 22.5L78.4 23.7L78.8 24.9L78.8 26.5L79.2 27.7L80.0 28.5L80.8 29.3L82.4 29.3L83.2 30.1L84.8 30.1L85.6 30.9L86.8 31.3L88.0 31.7L89.3 31.3L90.1 30.5L90.9 29.7L91.3 28.5L92.1 27.7L92.9 26.9L93.7 26.1L94.5 25.3L95.7 24.9L96.9 24.5L97.7 23.7L98.9 23.3L100.1 22.9L101.7 22.9L102.9 23.3L103.7 24.1L104.5 24.9L105.0 26.1L105.4 27.3L105.4 28.9L105.4 30.5L105.0 31.7L104.5 32.9L104.5 34.5L103.7 35.3L103.3 36.5L102.9 37.7L102.1 38.5L101.3 39.4L100.5 40.2L99.7 41.0L98.9 41.8L98.1 42.6L97.3 43.4L97.3 45.0L97.7 46.2L98.1 47.4L98.1 49.0L98.1 50.6L98.1 52.2L97.7 53.4L97.3 54.6L96.5 55.5L96.1 56.7L95.7 57.9L95.3 59.1L94.9 60.3L94.5 61.5L94.1 62.7L93.3 63.5L93.3 65.1L92.5 65.9L91.7 66.7L90.5 67.1L88.9 67.1L87.6 67.5L86.4 67.9L85.2 68.3L84.4 69.1L83.6 69.9L84.4 70.7L85.2 71.5L86.0 72.4L86.8 73.2L87.6 74.0L88.5 74.8L89.3 75.6L90.1 76.4L90.9 77.2L91.7 78.0L92.5 78.8L93.3 79.6L94.1 80.4L95.3 80.8L96.1 81.6L96.9 82.4L97.7 83.2L98.5 84.0L99.7 84.4L100.5 85.2L101.3 86.0L102.1 86.8L102.9 87.6L103.7 87.6L104.5 86.8L105.4 86.0L105.8 84.8L106.6 84.0L107.4 83.2L108.2 82.4L109.0 81.6L110.2 81.2L111.0 80.4L112.2 80.0L113.8 80.0L114.6 79.2L116.2 79.2L117.0 78.4L118.6 78.4L120.2 78.4L121.9 78.4L123.5 78.4L125.1 78.4L126.7 78.4L128.3 78.4L129.5 78.8L130.7 79.2L132.3 79.2L133.1 80.0L134.3 80.4L135.5 80.8L136.3 81.6L137.5 82.0L138.4 82.8L139.2 83.6L140.0 84.4L140.4 85.6L140.8 86.8L141.6 87.6L141.6 89.3L140.8 90.1L140.4 91.3L140.0 92.5L139.2 93.3L139.2 94.9L139.2 96.5L139.2 98.1L138.8 99.3L138.4 100.5L137.5 101.3L137.5 102.9L138.0 104.1L138.4 105.4L139.2 106.2L139.6 107.4L140.0 108.6L140.4 109.8L141.2 110.6L141.6 111.8L142.4 112.6L143.2 113.4L143.2 115.0L143.6 116.2L144.0 117.4L144.0 119.0L144.0 120.6L144.4 121.9L144.8 123.1L144.8 124.7L145.2 125.9L146.0 126.7L146.4 127.9L146.4 129.5L146.0 130.7L145.6 131.9L144.8 132.7L144.0 133.5L143.2 134.3L142.0 134.7L141.2 135.5L140.4 136.3L139.2 136.7L138.0 137.1L137.1 138.0L135.9 138.4L134.7 138.8L133.5 139.2L132.3 139.6L131.1 140.0L129.9 140.4L128.7 140.8L127.5 141.2L125.9 141.2L125.1 142.0L123.5 142.0L122.3 142.4L121.0 142.8L119.4 142.8L117.8 142.8L117.0 143.6L115.4 143.6L113.8 143.6L113.0 144.4L111.4 144.4L109.8 144.4L108.2 144.4L107.0 144.8L105.8 145.2L104.1 145.2L102.5 145.2L100.9 145.2L99.3 145.2L97.7 145.2L96.1 145.2L94.9 145.6L93.7 146.0L92.1 146.0L90.5 146.0L88.9 146.0L87.2 146.0L85.6 146.0L84.0 146.0L82.4 146.0L80.8 146.0L79.2 146.0L77.6 146.0L76.0 146.0L74.4 146.0L72.8 146.0L71.1 146.0L69.5 146.0L67.9 146.0L66.3 146.0L64.7 146.0L63.9 145.2L62.3 145.2L60.7 145.2L59.1 145.2L57.5 145.2L55.9 145.2L55.0 144.4L53.4 144.4L51.8 144.4L50.2 144.4L49.0 144.0L47.8 143.6L46.2 143.6L44.6 143.6L43.4 143.2L42.2 142.8L40.6 142.8L39.4 142.4L38.1 142.0L36.5 142.0L35.7 141.2L34.1 141.2L32.5 141.2L31.7 140.4L30.5 140.0L29.3 139.6L28.1 139.2L26.9 138.8L25.7 138.4L24.5 138.0L23.7 137.1L22.5 136.7L21.6 135.9L20.4 135.5L19.6 134.7L18.8 133.9L18.0 133.1L17.2 132.3L16.4 131.5L16.0 130.3L16.0 128.7L16.0 127.1L16.8 126.3L17.6 125.5L17.6 123.9L17.6 122.3L17.6 120.6L18.4 119.8L18.4 118.2L18.4 116.6L18.8 115.4L19.2 114.2L19.6 113.0L20.0 111.8L20.8 111.0L21.6 110.2L22.0 109.0L22.9 108.2L24.1 107.8L24.9 107.0L25.7 106.2L26.9 105.8L27.7 105.0L28.9 104.5L29.7 103.7L30.5 102.9L31.3 102.1L31.3 100.5L30.9 99.3L30.1 98.5L29.3 97.7L28.5 96.9L26.9 96.9L25.7 96.5L24.5 96.1L23.7 95.3L22.9 94.5L21.6 94.1L20.8 93.3L20.0 92.5L19.2 91.7L18.4 90.9L17.6 90.1L16.8 89.3L16.4 88.0L16.0 86.8L15.2 86.0L14.8 84.8L14.4 83.6L14.4 82.0L14.0 80.8L13.6 79.6L13.6 78.0L13.6 76.4L13.6 74.8L14.0 73.6L14.4 72.4L15.2 71.5L15.2 69.9L16.0 69.1L16.8 68.3L17.6 67.5L18.0 66.3L18.8 65.5L19.6 64.7L20.8 64.3L21.6 63.5L22.9 63.1L24.1 62.7L25.3 62.3L26.9 62.3L28.1 62.7L28.9 63.5L29.7 63.5L30.5 62.7L31.3 61.9L32.1 61.1L32.9 60.3L33.7 59.5L34.1 58.3L34.9 57.5L35.7 56.7L36.5 55.9L37.3 55.0L38.5 54.6L39.4 53.8L40.6 53.4L41.4 52.6L42.2 51.8L43.4 51.4L44.2 50.6L45.0 49.8L45.8 49.0L46.6 48.2L47.4 47.4L48.6 47.0L49.4 46.2L51.0 46.2L51.8 45.4L53.0 45.0L53.8 44.2L54.6 43.4L55.0 42.2L55.9 41.4L56.3 40.2L57.1 39.4L57.9 38.5L58.7 37.7L59.5 36.9L60.3 36.1L61.1 35.3L61.9 34.5L62.7 33.7L61.9 32.9L61.1 32.1L60.7 30.9L60.3 29.7L59.5 28.9L59.5 27.3L59.5 25.7L59.5 24.1L59.9 22.9L60.3 21.6L60.7 20.4L61.1 19.2L61.9 18.4L62.7 17.6L63.1 16.4L64.3 16.0L65.1 15.2L65.9 14.4Z","A47":"M52.0 14.0L53.2 13.6L54.8 13.6L55.6 14.4L56.8 14.0L58.0 13.6L59.6 13.6L60.4 14.4L61.2 15.2L62.8 15.2L63.6 16.0L64.4 16.8L65.2 17.6L66.0 18.4L67.6 18.4L69.2 18.4L70.8 18.4L72.0 18.0L73.2 17.6L74.0 18.4L75.6 18.4L77.2 18.4L78.8 18.4L80.0 18.8L81.2 19.2L82.8 19.2L83.6 20.0L85.2 20.0L86.0 20.8L87.2 21.2L88.0 22.0L89.2 22.4L90.0 23.2L90.8 24.0L91.6 24.8L92.4 25.6L93.6 26.0L94.4 26.8L95.2 27.6L96.0 28.4L96.8 29.2L97.6 30.0L98.4 30.8L98.8 32.0L99.6 32.8L100.4 33.6L101.2 34.4L101.6 35.6L102.4 36.4L102.8 37.6L103.2 38.8L104.0 39.6L104.0 41.2L104.4 42.4L104.8 43.6L104.8 45.2L104.8 46.8L104.8 48.4L104.8 50.0L104.4 51.2L104.0 52.4L103.2 53.2L102.8 54.4L102.4 55.6L101.6 56.4L102.4 57.2L103.2 58.0L104.0 58.8L104.4 60.0L104.8 61.2L105.6 62.0L105.6 63.6L105.6 65.2L106.4 66.0L107.2 66.8L108.0 67.6L108.8 68.4L109.2 69.6L109.6 70.8L110.0 72.0L110.4 73.2L110.8 74.4L111.2 75.6L110.4 76.4L110.4 78.0L110.4 79.6L110.0 80.8L109.2 81.6L108.8 82.8L108.0 83.6L107.6 84.8L106.8 85.6L106.8 86.4L107.2 87.6L107.2 89.2L106.4 90.0L106.4 91.6L106.4 93.2L105.6 94.0L106.0 95.2L106.8 96.0L107.6 96.8L108.4 97.6L109.2 98.4L110.0 97.6L111.2 97.2L112.4 96.8L114.0 96.8L115.6 96.8L117.2 96.8L118.0 97.6L119.6 97.6L121.2 97.6L122.8 97.6L124.0 98.0L125.2 98.4L126.0 97.6L127.2 98.0L128.4 98.4L129.6 98.8L130.4 99.6L131.2 100.4L131.2 102.0L130.4 102.8L131.2 103.6L131.2 105.2L131.2 106.8L132.0 107.6L132.8 108.4L133.6 109.2L134.8 109.6L135.2 110.8L136.0 111.6L136.4 112.8L136.8 114.0L136.8 115.6L137.2 116.8L137.6 118.0L138.4 118.8L138.8 120.0L139.2 121.2L139.2 122.8L139.2 124.4L138.8 125.6L138.8 126.4L139.2 127.6L140.0 128.4L140.8 129.2L141.6 130.0L141.6 131.6L141.6 133.2L140.8 134.0L140.0 134.8L139.2 135.6L138.4 136.4L137.6 137.2L136.4 137.6L135.6 138.4L134.4 138.8L133.2 139.2L132.4 140.0L131.2 140.4L130.0 140.8L128.4 140.8L127.6 141.6L126.0 141.6L125.2 142.4L123.6 142.4L122.0 142.4L121.2 143.2L119.6 143.2L118.0 143.2L117.2 144.0L115.6 144.0L114.0 144.0L112.8 144.4L111.6 144.8L110.0 144.8L108.4 144.8L106.8 144.8L105.6 145.2L104.4 145.6L102.8 145.6L101.2 145.6L99.6 145.6L98.0 145.6L96.4 145.6L95.6 146.4L94.0 146.4L92.4 146.4L90.8 146.4L89.2 146.4L87.6 146.4L86.0 146.4L84.4 146.4L82.8 146.4L81.2 146.4L79.6 146.4L78.0 146.4L76.4 146.4L74.8 146.4L73.2 146.4L71.6 146.4L70.0 146.4L68.4 146.4L66.8 146.4L65.2 146.4L64.0 146.0L62.8 145.6L61.2 145.6L59.6 145.6L58.0 145.6L56.4 145.6L54.8 145.6L54.0 144.8L52.4 144.8L50.8 144.8L49.2 144.8L48.0 144.4L46.8 144.0L45.2 144.0L43.6 144.0L42.4 143.6L41.2 143.2L39.6 143.2L38.0 143.2L37.2 142.4L35.6 142.4L34.8 141.6L33.2 141.6L32.4 140.8L30.8 140.8L29.2 140.8L28.4 140.0L27.6 139.2L26.0 139.2L25.2 138.4L24.0 138.0L22.8 137.6L22.0 136.8L21.2 136.0L20.4 135.2L19.6 134.4L19.2 133.2L18.4 132.4L18.4 130.8L18.8 129.6L19.6 128.8L20.4 128.0L21.2 127.2L22.0 126.4L22.4 125.2L22.4 123.6L22.4 122.0L22.8 120.8L23.2 119.6L23.6 118.4L24.0 117.2L24.4 116.0L24.8 114.8L24.8 113.2L25.2 112.0L25.6 110.8L26.4 110.0L27.2 109.2L28.0 108.4L28.8 107.6L30.0 107.2L30.8 106.4L32.0 106.0L32.8 105.2L33.6 104.4L33.6 102.8L33.6 101.2L34.4 100.4L35.2 99.6L36.0 98.8L36.8 98.0L37.2 96.8L37.2 96.0L36.4 95.2L35.6 94.4L34.8 93.6L33.2 93.6L32.4 92.8L31.6 92.0L30.8 91.2L30.4 90.0L30.4 88.4L31.2 87.6L32.0 86.8L32.8 86.0L33.6 85.2L34.0 84.0L34.4 82.8L34.8 81.6L35.2 80.4L36.0 79.6L36.8 78.8L37.2 77.6L38.0 76.8L38.4 75.6L39.2 74.8L40.0 74.0L40.8 73.2L41.2 72.0L41.6 70.8L41.6 69.2L41.6 67.6L42.4 66.8L42.8 65.6L43.6 64.8L44.4 64.0L44.8 62.8L45.6 62.0L46.4 61.2L47.2 60.4L48.0 59.6L48.8 58.8L48.0 58.0L47.6 56.8L47.2 55.6L46.4 54.8L46.4 53.2L45.6 52.4L45.6 50.8L45.2 49.6L44.8 48.4L44.8 46.8L44.8 45.2L44.8 43.6L45.6 42.8L45.6 41.2L46.0 40.0L46.4 38.8L46.8 37.6L47.2 36.4L47.2 34.8L46.4 34.0L45.6 33.2L44.8 32.4L44.4 31.2L44.0 30.0L43.6 28.8L43.2 27.6L43.2 26.0L43.6 24.8L44.0 23.6L44.0 22.0L44.8 21.2L45.6 20.4L46.0 19.2L46.8 18.4L47.6 17.6L48.0 16.4L48.8 15.6L50.0 15.2L51.2 14.8L52.0 14.0Z","A48":"M42.7 14.0L43.9 13.6L45.4 13.6L47.0 13.6L48.6 13.6L49.4 14.4L50.9 14.4L51.7 15.2L52.5 16.0L53.7 16.4L54.5 17.1L55.2 17.9L56.0 18.7L56.8 19.5L57.6 20.3L58.4 21.1L59.2 21.9L60.0 22.6L60.8 23.4L61.5 24.2L62.3 25.0L63.1 25.8L63.9 26.6L64.7 27.4L65.1 28.5L65.9 29.3L66.6 30.1L67.4 30.9L67.8 32.1L68.6 32.9L69.4 33.6L70.2 34.4L71.0 34.4L71.8 33.6L72.5 32.9L72.5 31.3L72.5 29.7L73.3 28.9L74.1 28.1L75.3 27.8L76.1 27.0L76.9 26.2L78.4 26.2L80.0 26.2L81.6 26.2L82.4 27.0L83.5 27.4L84.3 28.1L85.1 28.9L85.9 29.7L85.9 31.3L86.3 32.5L87.1 33.2L87.9 34.0L89.4 34.0L90.6 34.4L91.8 34.8L92.6 35.6L93.8 36.0L94.5 36.8L95.3 37.6L96.1 38.4L96.9 39.1L97.7 39.1L98.9 38.8L99.6 38.0L100.8 37.6L102.0 37.2L102.8 36.4L104.0 36.0L105.1 35.6L105.9 34.8L107.1 34.4L108.3 34.0L109.1 33.2L110.6 33.2L111.4 32.5L112.6 32.1L113.8 31.7L115.0 31.3L116.1 30.9L117.7 30.9L119.3 30.9L120.9 30.9L121.6 31.7L122.4 32.5L122.8 33.6L123.6 34.4L123.6 36.0L123.6 37.6L123.6 39.1L123.2 40.3L122.8 41.5L122.8 43.1L122.0 43.9L122.0 45.4L121.2 46.2L121.2 47.8L120.5 48.6L120.1 49.8L119.7 50.9L118.9 51.7L118.5 52.9L118.1 54.1L117.3 54.9L116.9 56.0L116.1 56.8L115.8 58.0L115.0 58.8L114.2 59.6L113.4 60.4L112.6 61.1L111.8 61.9L111.0 62.7L109.9 63.1L109.1 63.9L108.3 64.7L107.5 65.5L106.7 66.2L105.9 67.0L104.4 67.0L103.6 67.8L102.8 68.6L101.6 69.0L100.4 69.4L99.2 69.8L98.1 70.2L96.9 70.6L95.7 71.0L94.9 71.8L94.1 72.5L93.8 73.7L93.0 74.5L92.6 75.7L91.8 76.5L91.0 77.2L89.8 77.6L89.0 78.4L88.2 79.2L87.5 80.0L86.7 80.8L86.7 82.4L87.1 83.5L87.9 84.3L88.6 85.1L90.2 85.1L91.8 85.1L93.4 85.1L94.9 85.1L96.5 85.1L98.1 85.1L98.9 85.9L100.4 85.9L101.2 86.7L102.4 87.1L103.6 87.5L104.4 88.2L105.5 87.9L106.3 87.1L107.5 86.7L108.3 85.9L109.1 85.1L110.6 85.1L112.2 85.1L113.0 84.3L114.6 84.3L115.8 83.9L116.9 83.5L118.5 83.5L120.1 83.5L121.6 83.5L123.2 83.5L124.0 84.3L125.2 84.7L126.4 85.1L127.1 85.9L127.5 87.1L127.5 88.6L127.5 90.2L127.5 91.8L127.1 93.0L127.1 93.8L127.9 94.5L128.7 95.3L129.5 96.1L129.9 97.3L130.7 98.1L131.5 98.9L132.2 98.9L133.4 98.5L134.2 99.2L135.0 100.0L136.6 100.0L137.8 100.4L137.8 102.0L137.0 102.8L137.0 104.4L136.6 105.5L136.2 106.7L135.4 107.5L136.2 108.3L137.0 109.1L137.0 110.6L136.2 111.4L136.2 113.0L136.2 114.6L136.2 116.1L136.2 117.7L136.6 118.9L137.0 120.1L137.8 120.9L137.8 122.4L138.5 123.2L138.5 124.8L139.3 125.6L139.3 127.1L139.3 128.7L139.3 130.3L138.5 131.1L139.3 131.9L140.1 132.6L140.9 133.4L140.9 135.0L140.5 136.2L139.7 137.0L138.9 137.8L138.1 138.5L137.0 138.9L135.8 139.3L135.0 140.1L133.8 140.5L132.6 140.9L131.1 140.9L130.3 141.7L128.7 141.7L127.9 142.5L126.4 142.5L125.2 142.9L124.0 143.2L122.4 143.2L121.2 143.6L120.1 144.0L118.5 144.0L117.3 144.4L116.1 144.8L114.6 144.8L113.0 144.8L111.4 144.8L110.2 145.2L109.1 145.6L107.5 145.6L105.9 145.6L104.4 145.6L102.8 145.6L101.2 145.6L100.4 146.4L99.6 145.6L98.9 146.4L98.1 145.6L97.3 146.4L95.7 146.4L94.1 146.4L92.6 146.4L91.0 146.4L89.4 146.4L87.9 146.4L86.3 146.4L84.7 146.4L83.1 146.4L81.6 146.4L80.0 146.4L78.4 146.4L76.9 146.4L75.3 146.4L73.7 146.4L72.1 146.4L70.6 146.4L69.0 146.4L67.4 146.4L65.9 146.4L64.3 146.4L62.7 146.4L61.1 146.4L60.4 145.6L58.8 145.6L57.2 145.6L55.6 145.6L54.1 145.6L52.5 145.6L50.9 145.6L49.4 145.6L47.8 145.6L47.0 144.8L45.4 144.8L43.9 144.8L42.7 144.4L41.5 144.0L39.9 144.0L38.4 144.0L37.2 143.6L36.0 143.2L34.8 142.9L33.6 142.5L32.1 142.5L30.9 142.1L29.7 141.7L28.5 141.3L27.4 140.9L26.2 140.5L25.0 140.1L24.2 139.3L23.0 138.9L21.9 138.5L21.1 137.8L20.3 137.0L19.9 135.8L19.1 135.0L19.5 133.8L20.3 133.0L21.1 132.2L21.9 131.5L22.2 130.3L22.2 128.7L22.2 127.1L22.2 125.6L22.2 124.0L23.0 123.2L23.0 121.6L23.8 120.9L24.2 119.7L24.6 118.5L23.8 117.7L23.0 116.9L22.2 116.1L21.5 115.4L21.5 113.8L20.7 113.0L20.3 111.8L19.9 110.6L19.9 109.1L19.9 107.5L19.9 105.9L19.9 104.4L19.9 102.8L20.3 101.6L20.7 100.4L20.7 98.9L21.5 98.1L21.5 96.5L22.2 95.7L23.0 94.9L23.4 93.8L23.8 92.6L24.6 91.8L25.4 91.0L26.2 90.2L27.0 89.4L27.8 88.6L28.5 87.9L29.7 87.5L30.5 86.7L31.7 86.3L32.5 85.5L33.2 84.7L34.0 83.9L33.6 82.8L33.2 81.6L34.0 80.8L34.8 80.0L35.6 79.2L36.4 78.4L37.2 77.6L38.0 76.9L39.1 76.5L39.9 75.7L41.1 75.3L42.3 74.9L43.5 74.5L44.2 73.7L45.0 72.9L45.8 72.1L46.2 71.0L47.0 70.2L47.8 69.4L47.8 68.6L47.8 67.8L48.2 66.6L49.0 65.9L49.8 65.1L50.5 64.3L51.3 63.5L50.5 62.7L49.8 61.9L48.6 61.5L47.8 60.8L47.0 60.0L46.2 59.2L45.4 58.4L44.6 57.6L43.9 56.8L43.5 55.6L42.7 54.9L41.9 54.1L41.5 52.9L41.1 51.7L40.3 50.9L39.5 50.1L39.1 49.0L38.8 47.8L38.0 47.0L37.6 45.8L37.2 44.6L36.4 43.9L36.4 42.3L35.6 41.5L35.6 39.9L35.6 38.4L35.6 36.8L34.8 36.0L34.8 34.4L35.2 33.2L35.6 32.1L35.6 30.5L35.6 28.9L35.6 27.4L36.4 26.6L36.4 25.0L36.8 23.8L37.2 22.6L37.6 21.5L38.0 20.3L38.8 19.5L39.1 18.3L39.5 17.1L40.3 16.4L41.1 15.6L41.9 14.8L42.7 14.0Z","A49":"M64.0 14.0L65.2 13.6L65.9 14.4L67.5 14.4L68.7 14.8L69.8 15.2L70.6 16.0L71.8 16.3L73.0 16.7L73.8 17.5L74.5 18.3L75.3 19.1L76.1 19.9L76.9 20.6L77.7 21.4L78.0 22.6L78.8 23.4L79.6 24.2L80.8 24.5L82.3 24.5L83.9 24.5L85.5 24.5L87.0 24.5L88.6 24.5L90.2 24.5L91.7 24.5L93.3 24.5L94.4 24.9L95.6 25.3L96.4 26.1L98.0 26.1L98.7 26.9L99.9 27.3L100.7 28.1L101.9 28.4L102.7 29.2L103.4 30.0L104.6 30.4L105.4 31.2L106.2 31.2L106.9 30.4L108.1 30.0L108.9 29.2L110.1 28.8L111.2 28.4L112.8 28.4L113.6 27.7L115.1 27.7L116.7 27.7L118.3 27.7L119.4 28.1L120.6 28.4L121.8 28.8L123.0 29.2L123.7 30.0L124.9 30.4L125.3 31.6L126.1 32.4L126.5 33.5L126.9 34.7L127.3 35.9L127.3 37.4L127.3 39.0L126.5 39.8L126.5 41.3L125.7 42.1L125.7 43.7L124.9 44.5L124.5 45.6L124.1 46.8L123.3 47.6L122.6 48.4L122.2 49.5L121.4 50.3L120.6 51.1L119.8 51.9L118.7 52.3L117.9 53.1L116.7 53.4L115.1 53.4L114.4 54.2L113.6 55.0L113.6 55.8L114.0 57.0L113.6 58.1L113.6 58.9L113.6 59.7L113.2 60.9L113.2 62.4L112.4 63.2L111.6 64.0L110.9 64.8L110.1 65.6L108.9 65.9L108.1 66.7L107.3 67.5L107.3 68.3L108.1 69.1L108.9 69.8L110.1 70.2L110.9 71.0L112.0 71.4L112.8 70.6L114.0 70.2L115.1 69.8L116.7 69.8L118.3 69.8L119.8 69.8L120.6 70.6L121.8 71.0L122.6 71.8L123.3 72.6L124.1 73.4L124.5 74.5L124.9 75.7L124.9 77.3L125.7 78.0L124.9 78.8L124.9 80.4L124.5 81.6L123.7 82.3L123.3 83.5L123.3 85.1L123.3 86.6L123.0 87.8L122.6 89.0L122.6 90.5L121.8 91.3L121.4 92.5L121.0 93.7L120.2 94.4L119.4 95.2L118.7 96.0L117.5 96.4L116.7 97.2L115.5 97.6L114.8 98.4L114.0 99.1L114.8 99.9L115.1 101.1L115.5 102.3L116.3 103.0L116.3 104.6L116.7 105.8L117.1 106.9L116.7 108.1L116.3 109.3L116.3 110.9L115.5 111.6L115.1 112.8L115.1 113.6L115.9 114.4L116.7 115.1L118.3 115.1L119.8 115.1L120.6 115.9L122.2 115.9L123.7 115.9L124.5 116.7L126.1 116.7L127.3 117.1L128.4 117.5L129.2 118.3L130.4 118.7L131.2 119.4L131.9 120.2L132.7 121.0L133.5 121.8L133.5 123.3L133.5 124.9L134.3 125.7L135.1 126.5L135.1 128.0L135.5 129.2L135.8 130.4L136.2 131.6L137.0 132.3L137.8 133.1L138.6 133.9L139.8 134.3L140.5 135.1L141.3 135.8L141.3 137.4L140.5 138.2L139.4 138.6L138.6 139.4L137.4 139.8L136.2 140.1L135.1 140.5L133.9 140.9L132.7 141.3L131.6 141.7L130.8 142.5L129.2 142.5L128.0 142.9L126.9 143.3L125.3 143.3L123.7 143.3L123.0 144.0L121.4 144.0L119.8 144.0L118.7 144.4L117.5 144.8L115.9 144.8L114.4 144.8L112.8 144.8L112.0 145.6L110.5 145.6L108.9 145.6L107.3 145.6L105.8 145.6L104.2 145.6L103.4 146.4L101.9 146.4L100.3 146.4L98.7 146.4L97.2 146.4L95.6 146.4L94.1 146.4L92.5 146.4L90.9 146.4L89.4 146.4L87.8 146.4L86.2 146.4L84.7 146.4L83.1 146.4L81.6 146.4L80.0 146.4L78.4 146.4L76.9 146.4L75.3 146.4L73.8 146.4L72.2 146.4L70.6 146.4L69.1 146.4L67.5 146.4L65.9 146.4L64.4 146.4L62.8 146.4L61.3 146.4L59.7 146.4L58.5 146.0L57.3 145.6L55.8 145.6L54.2 145.6L52.7 145.6L51.1 145.6L49.5 145.6L48.8 144.8L47.2 144.8L45.6 144.8L44.1 144.8L43.3 144.0L41.7 144.0L40.2 144.0L39.0 143.7L37.8 143.3L36.3 143.3L35.1 142.9L33.9 142.5L32.4 142.5L31.6 141.7L30.0 141.7L29.2 140.9L28.1 140.5L26.9 140.1L25.3 140.1L24.5 139.4L23.8 138.6L23.0 137.8L22.6 136.6L23.0 135.5L23.8 134.7L24.5 133.9L25.7 133.5L26.5 132.7L27.3 131.9L28.1 131.2L28.1 129.6L28.1 128.0L28.8 127.3L29.2 126.1L29.6 124.9L30.4 124.1L30.4 122.6L30.8 121.4L31.2 120.2L32.0 119.4L33.1 119.1L33.9 118.3L34.7 117.5L36.3 117.5L37.0 116.7L38.6 116.7L39.4 115.9L40.2 115.1L40.2 114.4L39.4 113.6L38.6 112.8L37.8 112.0L37.0 111.2L36.3 110.5L35.5 109.7L34.3 109.3L33.1 108.9L32.4 108.1L31.6 107.3L30.8 106.6L30.0 105.8L29.2 105.0L28.4 104.2L27.7 103.4L27.3 102.3L27.7 101.1L28.1 99.9L28.8 99.1L28.1 98.4L27.3 97.6L26.9 96.4L26.1 95.6L25.3 94.8L24.9 93.7L24.2 92.9L23.8 91.7L23.4 90.5L22.6 89.8L22.6 88.2L22.2 87.0L21.4 86.2L21.0 85.1L20.6 83.9L20.2 82.7L19.5 82.0L19.5 80.4L19.5 78.8L18.7 78.0L18.7 76.5L18.7 74.9L18.7 73.4L18.7 71.8L18.7 70.2L18.7 68.7L18.7 67.1L18.7 65.6L19.1 64.4L19.5 63.2L19.5 61.6L19.5 60.1L19.5 58.5L19.5 57.0L20.2 56.2L20.2 54.6L20.6 53.4L21.4 52.7L21.8 51.5L22.2 50.3L22.6 49.1L23.0 48.0L23.8 47.2L24.2 46.0L24.9 45.2L25.3 44.1L26.1 43.3L26.5 42.1L27.3 41.3L28.1 40.6L28.1 39.0L28.8 38.2L29.6 37.4L30.4 36.7L31.2 35.9L32.0 35.1L33.1 34.7L33.9 33.9L34.7 33.1L35.5 32.4L36.7 32.0L37.8 31.6L39.0 31.2L40.2 30.8L40.9 30.0L42.5 30.0L44.1 30.0L44.9 30.8L45.6 30.0L46.8 30.4L48.0 30.8L48.8 31.6L50.3 31.6L51.1 32.4L51.9 33.1L52.7 33.9L53.4 33.1L54.2 32.4L54.6 31.2L54.2 30.0L53.8 28.8L53.8 27.3L53.8 25.7L53.8 24.2L54.6 23.4L55.0 22.2L55.4 21.0L55.8 19.9L56.6 19.1L57.0 17.9L57.7 17.1L58.5 16.3L59.3 15.6L60.5 15.2L61.3 14.4L62.8 14.4L64.0 14.0Z","A50":"M65.9 14.0L67.0 13.6L68.6 13.6L69.4 14.4L71.0 14.4L72.1 14.8L73.3 15.2L74.5 15.6L75.3 16.4L76.5 16.8L77.2 17.5L78.0 18.3L78.8 19.1L79.2 20.3L80.0 21.1L80.8 21.9L81.6 22.6L82.8 23.0L83.5 23.8L84.7 24.2L85.5 25.0L86.3 25.0L87.1 24.2L87.9 23.4L87.1 22.6L86.3 21.9L85.5 21.1L85.9 19.9L86.7 19.1L88.2 19.1L89.8 19.1L91.0 19.5L92.2 19.9L93.0 20.7L94.1 21.1L94.9 21.9L95.7 22.6L96.1 23.8L96.9 24.6L97.3 25.8L97.7 27.0L98.1 28.1L98.1 29.7L98.1 31.3L98.1 32.9L97.7 34.0L97.3 35.2L97.7 36.4L98.5 37.2L99.2 38.0L99.6 39.1L100.0 40.3L100.8 41.1L101.6 41.9L103.2 41.9L104.0 42.7L105.5 42.7L106.3 43.5L107.5 43.9L107.9 45.0L108.3 46.2L107.5 47.0L107.5 48.6L106.7 49.4L106.3 50.5L105.5 51.3L104.8 52.1L104.0 52.9L103.2 53.7L102.4 54.5L101.2 54.9L100.0 55.2L99.2 56.0L97.7 56.0L96.1 56.0L95.3 56.8L94.5 57.6L94.1 58.8L93.4 59.6L92.6 60.4L92.6 61.9L91.8 62.7L91.8 64.3L91.0 65.1L90.6 66.2L89.8 67.0L89.0 67.8L88.2 68.6L87.5 69.4L87.5 70.2L88.2 71.0L89.0 71.8L89.8 72.5L90.6 73.3L91.4 72.5L92.2 71.8L92.6 70.6L93.4 69.8L93.8 68.6L94.1 67.4L94.9 66.6L95.7 65.9L96.5 65.1L97.3 64.3L98.5 63.9L99.6 63.5L100.8 63.1L102.4 63.1L104.0 63.1L104.8 63.9L106.3 63.9L107.9 63.9L108.7 64.7L109.9 65.1L111.0 65.5L112.6 65.5L113.8 65.1L115.0 64.7L116.5 64.7L118.1 64.7L119.7 64.7L121.2 64.7L122.8 64.7L123.6 65.5L125.2 65.5L126.4 65.9L127.5 66.2L128.7 66.6L129.9 67.0L130.7 67.8L131.9 68.2L132.6 69.0L133.0 70.2L133.8 71.0L134.2 72.1L134.2 73.7L134.2 75.3L133.8 76.5L133.4 77.6L132.6 78.4L132.6 80.0L131.9 80.8L132.2 82.0L132.6 83.1L131.9 83.9L131.9 85.5L131.1 86.3L131.1 87.9L130.3 88.6L129.5 89.4L129.1 90.6L128.7 91.8L128.7 93.4L129.5 94.1L130.3 94.9L131.1 95.7L131.9 96.5L132.6 97.3L132.6 98.9L133.0 100.0L133.0 100.8L133.0 101.6L133.8 102.4L134.6 103.2L135.4 104.0L135.8 105.1L135.0 105.9L134.2 106.7L133.8 107.9L133.8 108.7L134.6 109.5L135.4 110.2L135.8 111.4L135.8 113.0L134.6 113.4L133.8 114.2L133.0 115.0L133.0 115.8L133.8 116.5L134.6 117.3L135.4 118.1L135.8 119.3L136.6 120.1L136.6 121.6L137.4 122.4L137.4 124.0L137.4 125.6L137.8 126.8L138.1 127.9L138.1 129.5L138.1 131.1L138.5 132.2L139.3 133.0L140.1 133.8L140.5 135.0L140.1 136.2L139.3 137.0L138.1 137.4L137.4 138.1L136.6 138.9L135.4 139.3L134.6 140.1L133.0 140.1L132.2 140.9L130.7 140.9L129.9 141.7L128.3 141.7L127.5 142.5L126.0 142.5L124.4 142.5L123.6 143.2L122.0 143.2L120.9 143.6L119.7 144.0L118.1 144.0L116.5 144.0L115.4 144.4L114.2 144.8L112.6 144.8L111.0 144.8L109.5 144.8L108.7 145.6L107.1 145.6L105.5 145.6L104.0 145.6L102.4 145.6L100.8 145.6L100.0 146.4L98.5 146.4L97.3 146.0L96.5 146.0L95.3 146.4L93.8 146.4L92.2 146.4L90.6 146.4L89.0 146.4L87.5 146.4L85.9 146.4L84.3 146.4L82.8 146.4L81.2 146.4L79.6 146.4L78.0 146.4L76.5 146.4L74.9 146.4L73.3 146.4L71.8 146.4L70.2 146.4L68.6 146.4L67.0 146.4L65.5 146.4L63.9 146.4L62.3 146.4L60.8 146.4L60.0 145.6L58.4 145.6L56.8 145.6L55.2 145.6L53.7 145.6L52.1 145.6L50.5 145.6L49.4 145.2L48.2 144.8L46.6 144.8L45.0 144.8L43.5 144.8L42.7 144.0L41.1 144.0L39.5 144.0L38.4 143.6L37.2 143.2L35.6 143.2L34.8 142.5L33.2 142.5L31.7 142.5L30.9 141.7L29.7 141.3L28.5 140.9L27.4 140.5L26.2 140.1L25.4 139.3L24.2 138.9L23.0 138.5L22.2 137.8L21.5 137.0L20.7 136.2L20.3 135.0L20.3 133.4L21.1 132.6L21.9 131.9L22.2 130.7L23.0 129.9L23.4 128.7L23.4 127.1L24.2 126.4L24.2 124.8L24.2 123.2L25.0 122.4L25.0 120.9L25.4 119.7L26.2 118.9L27.0 118.1L27.8 117.3L28.5 116.5L29.3 115.8L29.7 114.6L28.9 113.8L28.9 112.2L29.7 111.4L30.5 110.6L31.3 109.9L31.7 108.7L32.5 107.9L32.5 107.1L31.7 106.3L30.9 105.5L30.1 104.8L28.9 104.4L27.8 104.0L27.4 102.8L27.4 101.2L27.0 100.0L26.2 99.2L25.4 98.5L25.0 97.3L25.4 96.1L26.2 95.3L27.0 94.5L27.4 93.4L27.4 91.8L26.6 91.0L25.8 90.2L25.0 89.4L24.2 88.6L23.4 87.9L23.4 86.3L22.6 85.5L21.9 84.7L21.1 83.9L20.3 83.1L19.5 82.4L19.9 81.2L20.3 80.0L20.7 78.8L21.1 77.6L21.9 76.9L22.2 75.7L22.6 74.5L23.4 73.7L23.4 72.1L23.8 71.0L24.6 70.2L25.4 69.4L26.2 68.6L27.0 67.8L27.8 67.0L28.5 66.2L28.5 65.5L27.8 64.7L27.4 63.5L27.4 61.9L27.4 60.4L27.4 58.8L28.1 58.0L28.9 57.2L29.3 56.0L30.5 55.6L31.3 54.9L32.5 54.5L33.2 53.7L34.8 53.7L35.6 52.9L36.8 53.3L38.0 53.7L39.5 53.7L41.1 53.7L42.3 54.1L43.5 54.5L44.6 54.9L45.4 54.9L46.2 54.1L47.0 53.3L46.2 52.5L46.2 50.9L45.4 50.1L46.2 49.4L47.0 48.6L46.6 47.4L46.2 46.2L46.6 45.0L47.4 44.2L48.2 43.5L49.0 42.7L49.0 41.9L48.2 41.1L47.4 40.3L46.6 39.5L46.2 38.4L45.4 37.6L45.4 36.0L44.6 35.2L44.6 33.6L44.6 32.1L45.0 30.9L45.4 29.7L45.8 28.5L46.6 27.8L47.0 26.6L47.8 25.8L48.6 25.0L49.8 24.6L51.3 24.6L52.9 24.6L54.5 24.6L56.0 24.6L57.2 25.0L58.0 25.8L59.2 26.2L60.8 26.2L61.5 27.0L62.7 26.6L63.5 25.8L64.3 25.0L65.1 24.2L66.2 23.8L67.8 23.8L68.6 23.0L69.4 22.2L69.8 21.1L69.0 20.3L68.2 19.5L67.0 19.1L66.2 18.3L64.7 18.3L63.9 19.1L62.3 19.1L61.5 19.9L60.4 19.5L59.6 18.7L60.4 17.9L60.8 16.8L61.5 16.0L62.3 15.2L63.5 14.8L64.7 14.4L65.9 14.0Z"});
  function achievementMask(row){
    if(row.mask)return row.mask;
    const d=EXTRA_ACHIEVEMENT_SILHOUETTES[row.id];
    return d?'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><path fill="#536b62" fill-rule="evenodd" d="'+d+'"/></svg>'):'';
  }
  function openedAnimalRows(rows, rewards){
    const catalog=new Map(rows.filter(row=>row.series==='regional'&&row.portrait).map(row=>[row.id,row]));
    return rewards.unlocked.filter(id=>id!==rewards.reveal).map(id=>catalog.get(id)).filter(Boolean);
  }
  function latestAnimalCardHTML(opened){
    const n=opened.length;
    if(!n)return '';
    const chosen=opened.findIndex(row=>row.id===animalOwnedCursor);
    const i=chosen<0?n-1:chosen;
    const row=opened[i];
    const h=escapeHTML(row.profile?.name?.zh||row.label);
    const j=escapeHTML(row.profile?.name?.ja||row.ja||'');
    return `<div class="ctfe-latest-tool-head"><h2 id="ctfeLatestAnimalTitle" tabindex="-1">收藏動物</h2><strong>Lv.${1+Math.floor(n/5)}</strong></div>
      <nav class="ctfe-tool-pager" aria-label="瀏覽已取得的動物">
        <button type="button" class="button secondary" data-action="owned-animal-step" data-step="-1" aria-label="上一個收藏動物" ${i<=0?'disabled':''}>‹</button>
        <span role="status" aria-live="polite">${i+1} / ${n}<span class="ctfe-tool-pager-name">：${h}</span></span>
        <button type="button" class="button secondary" data-action="owned-animal-step" data-step="1" aria-label="下一個收藏動物" ${i>=n-1?'disabled':''}>›</button>
      </nav>
      <div class="ctfe-latest-tool-card" data-animal-current="${escapeHTML(row.id)}">
        <div class="ctfe-latest-tool-art"><img src="${escapeHTML(row.portrait)}" width="150" height="150" decoding="async" alt=""></div>
        <div class="ctfe-latest-tool-info"><small>${i===n-1?'最新收藏':'已收藏'}</small><h3>${h}</h3><p lang="ja">${j}</p><p>${escapeHTML(row.label)}</p>${animalProfileHTML(row.profile)}</div>
      </div>`;
  }
  function stepOwnedAnimal(control){
    const panel=control.closest('#ctfeLatestAnimal');
    const delta=Number(control.dataset.step);
    if(!panel||!animalRows||![-1,1].includes(delta))return;
    const opened=openedAnimalRows(animalRows,normalizeAnimalRewards(state.animalRewards));
    if(!opened.length)return;
    const i=opened.findIndex(row=>row.id===animalOwnedCursor);
    const dest=opened[(i<0?opened.length-1:i)+delta];
    if(!dest)return;
    animalOwnedCursor=dest.id;
    panel.innerHTML=latestAnimalCardHTML(opened);
    const focus=panel.querySelector(`[data-step="${delta}"]:not(:disabled)`)||panel.querySelector('[data-action="owned-animal-step"]:not(:disabled)');
    focus?.focus({preventScroll:true});
  }
  function renderAnimals(fresh=false){
    const heading='<'+'header class="career-heading"><small>CTFE 日本語・收藏</small><h1>動物扭蛋與圖鑑</h1><p>練習日語累積扭蛋幣，收集日本各地的動物。</p></header>';
    const back='<button type="button" class="button secondary small" data-action="study-return">← 返回</button>';
    if(!animalRows){
      main.innerHTML=`<div class="page animal-gacha-page">${back}${heading}<p role="status">讀取動物圖鑑中…</p></div>`;
      if(!animalLoading){
        const tag=document.querySelector('script[src^="app.js?v="]');
        const url='animal-collection/collection.json'+(tag?new URL(tag.src).search:'');
        animalLoading=fetch(url,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(rows=>{
          if(!Array.isArray(rows))throw Error('catalog');
          const seen=new Set();
          animalRows=rows.filter(r=>{
            if(typeof r?.id!=='string'||!/^[a-zA-Z0-9-]{1,90}$/u.test(r.id)||seen.has(r.id)||!animalTabs.some(([key])=>r.series===key)||(r.mask!=='silhouettes/'+r.id+'.svg'&&!isReadOnlyAchievement(r)))return false;
            seen.add(r.id);return true;
          }).map(r=>({...r,mask:r.mask?'animal-collection/'+r.mask:'',portrait:typeof r.portrait==='string'&&/^(?:animal-collection|general-regional-preview|general-festival-preview|general-achievement-preview)\/portraits\/[a-zA-Z0-9-]+\.webp$/u.test(r.portrait)&&r.portrait.split('/').at(-1)===r.id+'.webp'?r.portrait:''}));
          if(viewState.route.name==='animals')renderAnimals();
        }).catch(()=>{
          animalLoading=null;
          if(viewState.route.name==='animals')main.innerHTML=`<div class="page animal-gacha-page">${back}${heading}<p role="status">無法讀取圖鑑。沒有扣除扭蛋幣。</p><button type="button" class="button secondary" data-action="animal-retry">重新讀取</button></div>`;
        });
      }
      return;
    }
    const s=normalizeAnimalRewards(state.animalRewards),pool=animalDrawPool(animalRows,s);
    const regional=animalRows.filter(r=>r.series==='regional'&&r.portrait);
    const balance=toolCollectionSummary().balance;
    const achievementProgress=animalAchievementProgress();
    const c={total:regional.length,unlocked:regional.filter(r=>s.unlocked.includes(r.id)),balance,available:Math.min(pool.length,Math.floor(balance/GACHA_COST)),banked:0};
    const prize=regional.find(r=>r.id===animalPrize&&s.unlocked.includes(r.id)&&!s.reveal);
    const owned=openedAnimalRows(animalRows,s);
    const sections=animalTabs.map(([key,title])=>({key,title,rows:animalRows.filter(row=>row.series===key)}));
    const jumps=sections.map(({key,title,rows})=>`<button type="button" class="button secondary" data-action="animal-jump" data-series="${key}">${title} ${rows.length}</button>`).join('');
    const card=row=>{
      if(row.series==='achievement'){
        const a=animalAchievement(row.id,achievementProgress);
        const earned=a?.earned===true&&!!row.portrait;
        const label=earned?row.profile?.name?.zh||row.label:'尚未達成';
        const ja=earned?row.profile?.name?.ja||row.ja:'未達成';
        return `<li data-achievement="${escapeHTML(row.id)}" data-earned="${earned}"><img width="150" height="150" loading="lazy" decoding="async" src="${escapeHTML(earned?row.portrait:achievementMask(row))}" alt=""><strong>${escapeHTML(label)}</strong><small lang="ja">${escapeHTML(ja)}</small>${a?`<small>${escapeHTML(a.label)} ${Math.min(a.done,a.target)} / ${a.target} ${a.unit}</small>`:''}${earned?animalProfileHTML(row.profile):''}</li>`;
      }
      const regionalRow=row.series==='regional';
      const opened=regionalRow&&s.unlocked.includes(row.id)&&s.reveal!==row.id&&!!row.portrait;
      if(regionalRow&&!opened){
        return `<li class="locked" data-animal-id="${escapeHTML(row.id)}" data-owned="false"><img width="150" height="150" loading="lazy" decoding="async" src="${escapeHTML(row.mask)}" alt=""><small>${row.portrait?'尚未抽中':'角色準備中'}</small></li>`;
      }
      const txt=opened?'已收藏':'圖鑑預覽・不在抽獎池';
      return `<li data-animal-id="${escapeHTML(row.id)}" data-owned="${opened}"><img width="150" height="150" loading="lazy" decoding="async" src="${escapeHTML(row.portrait||row.mask)}" alt=""><strong>${escapeHTML(row.label)}</strong><small lang="ja">${escapeHTML(row.ja||'')}</small>${animalProfileHTML(row.profile)}<small>${txt}</small></li>`;
    };
    const gallery=sections.map(({key,title,rows})=>`<section class="animal-gacha-series" aria-labelledby="animal-series-${key}"><h3 id="animal-series-${key}" tabindex="-1">${title}（${rows.length}）</h3><ul class="animal-gacha-grid">${rows.map(card).join('')}</ul></section>`).join('');
    main.innerHTML=`<div class="page animal-gacha-page">${back}${heading}
      ${owned.length?`<section id="ctfeLatestAnimal" class="ctfe-latest-tool ctfe-latest-animal" aria-labelledby="ctfeLatestAnimalTitle">${latestAnimalCardHTML(owned)}</section>`:''}
      ${animalAllowed()&&regional.length?gachaHTML(c,prize?{...prize,nameZh:prize.label,nameJa:prize.ja,note:'加入你的動物圖鑑。'}:null,fresh,true):
        '<p>目前僅瀏覽圖鑑。</p>'}
      <section><h2 class="animal-gallery-title" tabindex="-1">我的動物圖鑑（${animalRows.length}）</h2><p>往下可看全部圖鑑。日本各地動物抽中前及學習成就達標前，只顯示剪影。</p><div class="animal-gacha-tabs" role="navigation" aria-label="前往圖鑑分類">${jumps}</div>
      ${gallery}</section>${back}</div>`;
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

  // Foreground contours traced from the released studio portraits. Locked art contains no portrait or maker mark.
  const STUDIO_CONTOURS = Object.freeze({"ctfe-series2-01":"M70,5 71,4 72,4 73,5 74,5 76,5 77,5 78,6 79,6 80,5 81,5 83,5 84,5 85,6 86,6 87,7 88,7 89,8 90,8 90,9 91,9 91,10 92,11 94,11 95,12 96,12 98,14 98,15 99,16 99,17 99,18 100,18 100,23 99,24 99,25 99,26 98,26 98,27 97,28 97,29 96,30 96,31 96,34 96,35 98,37 99,37 100,37 101,36 103,34 104,34 105,33 108,30 109,30 110,29 114,29 115,29 116,30 117,30 118,31 119,32 122,34 122,35 123,36 123,37 124,38 125,39 125,40 125,42 126,42 125,43 125,45 124,46 123,47 122,47 121,47 120,46 119,45 118,45 118,44 116,43 115,43 114,43 113,43 113,44 113,45 114,45 114,46 115,46 116,47 117,48 117,49 118,50 119,50 119,51 119,52 118,53 113,58 111,58 110,59 108,61 108,62 108,66 107,66 107,67 107,68 106,69 105,70 105,71 104,72 103,74 102,74 101,75 100,75 99,76 98,76 98,77 98,78 99,79 99,80 100,81 101,82 101,83 101,84 101,85 101,86 101,87 100,88 100,92 100,93 100,94 100,98 100,99 101,100 101,101 105,105 106,105 107,105 108,105 109,106 110,108 111,108 111,109 111,110 112,111 112,112 113,114 115,116 116,116 117,116 118,117 120,118 120,119 121,119 122,120 122,121 122,122 122,130 122,132 122,133 121,134 120,135 119,135 118,136 117,136 115,137 114,137 110,137 109,138 108,138 99,138 98,139 87,139 86,139 86,140 77,140 58,140 58,139 57,139 56,139 46,139 45,138 44,138 37,138 36,137 35,137 33,137 32,137 31,137 30,136 29,136 28,136 26,136 26,135 25,135 25,134 24,134 24,125 24,121 25,120 25,119 26,118 27,118 28,117 29,117 30,116 31,116 32,116 34,116 34,115 35,115 37,115 38,114 38,113 39,113 39,112 39,111 40,110 41,108 41,107 41,106 42,106 42,105 43,104 43,103 43,99 43,98 42,98 42,97 41,97 40,97 38,96 37,95 36,95 35,95 34,94 33,93 32,92 31,91 31,90 30,90 29,88 28,87 28,86 28,85 27,84 27,83 27,82 27,79 27,78 28,77 28,76 28,75 28,74 29,74 29,73 29,72 30,71 30,70 31,69 31,68 31,67 30,66 29,65 28,64 26,63 25,63 24,62 23,61 23,60 23,59 23,58 23,57 24,56 24,55 25,54 26,53 27,52 28,52 29,52 34,52 35,52 37,53 38,53 42,57 42,58 43,59 43,60 44,61 44,62 44,63 45,64 45,65 45,66 44,66 44,68 44,69 44,70 43,71 43,72 43,74 42,74 42,75 41,76 41,77 40,78 41,78 41,79 42,79 42,80 43,79 44,79 46,77 46,76 47,75 47,74 47,73 48,73 49,72 50,72 51,72 51,71 52,70 51,70 51,69 50,68 50,67 49,66 47,64 47,63 47,62 48,62 48,60 48,59 48,58 49,57 49,56 50,55 51,54 51,53 52,52 51,51 51,50 49,49 48,48 47,48 46,48 45,47 44,46 44,45 44,44 40,41 40,40 40,39 43,37 43,36 42,35 41,34 41,33 41,32 42,32 43,31 44,31 45,30 45,29 45,28 44,27 42,25 42,24 41,23 41,22 41,21 40,20 40,14 41,14 41,13 41,12 42,11 43,10 44,9 44,8 45,8 46,7 48,7 49,6 50,6 51,6 52,6 53,7 54,7 55,8 56,8 57,9 58,9 59,9 60,8 62,6 63,6 65,6 66,6 66,5 67,5 69,5 70,5ZM72,93 71,94 68,97 68,98 67,98 67,99 66,100 66,101 66,102 66,103 65,104 63,106 63,107 62,108 62,109 62,110 62,111 63,112 64,113 65,113 74,113 76,113 77,113 78,112 79,111 79,110 80,110 80,106 79,105 79,104 77,102 76,101 76,99 77,98 77,97 77,96 76,95 75,94 74,93 73,93 72,93Z","ctfe-series2-02":"M67,2 69,3 70,3 70,4 71,4 72,5 73,5 75,7 76,8 77,8 78,10 80,10 81,11 82,11 82,12 83,12 84,13 85,13 89,17 90,17 90,18 90,22 91,23 91,24 91,26 91,27 91,28 92,29 92,37 92,38 92,39 92,40 92,41 92,42 93,43 94,44 94,43 95,43 96,42 97,42 98,41 99,40 107,40 108,41 109,41 110,41 111,41 112,41 113,41 114,41 114,42 114,43 114,44 114,45 114,46 113,46 113,47 112,48 111,48 110,47 109,47 102,47 101,48 99,49 99,50 99,51 99,52 100,53 102,55 102,56 103,57 103,58 104,59 104,63 103,64 103,65 103,66 102,67 102,68 101,69 100,70 99,70 98,71 96,72 95,72 92,76 92,77 92,78 92,79 93,80 93,81 93,82 94,83 98,87 98,88 99,89 99,90 99,91 99,92 98,93 98,94 98,95 97,96 97,97 97,99 97,100 98,101 99,102 100,102 101,103 103,105 104,105 106,105 107,106 108,106 109,107 109,108 110,109 110,110 110,111 111,112 111,113 112,114 114,116 115,116 116,116 117,117 118,117 118,118 119,118 120,119 121,120 121,121 121,130 121,133 121,134 120,135 119,135 118,135 117,136 116,136 114,137 113,137 110,137 109,137 108,138 107,138 99,138 98,139 89,139 86,139 85,139 84,140 75,140 59,140 58,139 57,139 48,139 46,139 45,139 44,138 43,138 38,138 37,138 36,137 35,137 34,137 33,137 32,137 31,136 30,136 29,136 27,135 26,135 25,134 24,133 24,132 24,125 24,124 24,123 24,122 24,120 25,119 26,118 27,117 28,117 29,117 30,116 31,116 32,116 34,116 35,115 36,115 38,115 38,114 39,113 40,111 40,110 41,109 41,108 41,106 42,106 42,105 43,104 43,103 43,102 42,102 42,101 40,101 39,100 39,99 39,98 39,97 38,96 37,96 36,96 35,96 34,96 34,97 33,97 32,96 32,95 33,94 33,93 33,92 32,92 31,92 30,92 30,91 29,91 29,90 30,90 31,89 31,88 31,87 32,86 31,86 30,84 31,83 33,81 34,81 34,80 35,80 36,79 37,79 38,78 38,77 38,74 37,73 37,72 37,66 36,65 36,64 36,63 36,62 35,61 35,60 34,60 33,60 32,60 31,61 30,61 28,63 27,63 27,62 27,61 27,60 28,59 28,58 28,57 28,56 28,55 28,54 28,53 28,52 28,51 28,50 29,49 29,48 29,47 30,46 31,45 31,44 30,43 29,42 28,42 27,43 26,43 24,43 23,43 22,43 22,44 21,43 20,42 21,42 21,41 21,40 22,39 22,38 23,38 24,36 25,35 25,34 30,30 30,29 31,29 32,29 32,28 32,27 32,26 31,25 30,25 29,24 28,24 26,23 26,22 27,22 28,21 29,20 30,20 30,19 31,19 32,19 33,18 34,18 35,18 36,17 37,17 38,16 38,15 38,14 37,13 36,13 36,12 37,11 38,11 40,11 41,11 42,10 47,10 48,10 49,9 49,8 48,7 47,6 47,5 48,4 54,4 55,4 56,5 57,5 58,5 58,6 59,6 62,6 63,7 64,7 65,7 66,8 66,7 67,7 67,6 67,5 67,4 66,3 67,2ZM72,93 71,94 69,96 69,97 68,98 66,100 65,101 65,102 65,103 65,104 64,105 64,106 62,108 61,108 61,109 61,110 62,111 64,113 65,113 73,113 74,113 74,112 75,112 75,111 76,110 76,109 76,108 76,107 76,106 76,105 76,104 76,103 74,102 74,101 74,100 74,99 75,98 75,97 76,96 75,95 75,94 74,94 74,93 73,93 72,93Z","ctfe-series2-03":"M48,3 49,3 50,3 51,3 52,3 53,4 54,4 54,5 55,5 56,6 57,6 58,6 59,5 59,4 60,4 61,4 62,6 63,6 65,6 66,6 66,7 67,7 72,7 73,7 74,6 75,6 76,7 78,7 79,8 80,8 81,9 82,9 85,12 85,13 85,14 85,18 85,19 86,20 89,23 89,25 90,26 90,30 89,31 89,32 88,33 87,34 87,35 87,36 87,37 86,38 85,39 85,40 85,42 84,43 83,45 82,45 81,46 80,46 79,47 79,48 79,49 80,50 81,51 82,51 82,52 83,52 84,51 85,51 86,51 87,51 88,51 89,52 90,51 91,51 92,50 93,50 94,49 95,48 96,48 97,47 98,47 98,46 99,46 100,45 101,45 102,44 104,43 105,43 106,43 106,42 108,42 109,41 110,41 118,41 119,41 120,41 121,42 122,42 122,43 123,43 124,43 125,44 126,44 126,45 127,45 128,46 129,47 129,48 130,49 131,50 131,51 132,52 132,54 132,55 132,56 132,57 132,58 131,58 131,59 131,60 131,61 131,62 130,62 130,63 130,64 130,65 129,66 128,67 128,68 126,70 125,70 124,71 123,71 122,71 121,72 120,72 119,72 114,72 113,72 112,72 111,72 110,72 109,71 108,71 106,71 106,70 105,70 104,69 102,69 100,68 99,68 98,68 97,68 94,71 94,72 93,73 93,74 92,74 92,75 91,75 90,76 89,77 88,77 87,77 86,77 85,78 84,79 85,80 85,81 87,82 87,83 88,83 89,83 90,83 90,84 94,87 94,88 94,89 94,90 95,90 95,91 95,92 95,93 94,94 94,95 93,96 93,97 93,98 94,99 94,100 95,101 96,102 97,103 98,103 98,104 100,105 101,105 102,105 103,106 104,106 105,106 106,106 106,107 108,108 108,109 108,110 109,111 109,112 110,113 110,114 111,114 112,116 113,116 114,117 116,117 117,118 118,118 118,119 119,119 120,120 120,121 120,127 120,129 121,130 121,131 121,133 121,134 120,135 119,135 118,135 118,136 117,136 115,137 114,137 113,137 112,137 111,138 110,138 106,138 105,138 104,139 103,139 94,139 93,140 84,140 50,140 49,139 48,139 47,139 39,139 38,138 34,138 33,137 32,137 31,137 30,137 29,136 28,136 27,136 26,136 25,135 24,135 24,134 23,134 23,133 23,132 23,131 24,130 24,120 25,119 26,119 26,118 27,117 29,117 30,117 30,116 31,116 32,116 33,116 34,115 34,114 35,113 35,112 35,111 35,110 34,110 33,109 32,108 31,108 30,108 29,108 28,108 27,107 26,107 25,107 24,106 23,106 22,105 21,105 20,104 19,104 14,98 13,98 13,97 13,96 12,95 12,94 11,93 11,92 11,91 11,83 11,82 12,81 12,78 12,77 12,76 14,75 14,74 15,73 15,71 17,70 18,69 20,67 21,67 22,67 23,67 24,67 25,66 26,65 27,65 28,65 29,65 30,65 31,64 32,64 32,63 32,62 32,60 33,59 33,58 34,57 35,56 35,55 35,54 36,54 35,53 34,52 33,53 32,53 30,55 29,55 29,54 29,52 30,51 31,50 32,49 32,48 34,47 34,46 34,45 34,44 33,44 32,44 31,44 30,45 29,45 28,46 27,47 26,47 26,48 25,48 24,48 24,47 24,46 25,46 25,45 26,44 26,43 27,42 30,39 31,39 32,38 33,37 34,37 35,36 35,35 35,34 34,34 34,33 33,33 32,33 31,33 30,34 28,34 27,34 26,35 25,35 24,36 23,36 22,36 22,35 22,34 23,34 26,30 27,30 28,29 29,29 30,29 30,28 31,28 32,27 33,27 34,27 35,27 36,26 38,26 39,25 39,24 39,23 38,23 38,22 37,22 36,21 35,21 34,21 33,21 32,20 30,20 29,21 28,21 27,20 28,19 29,19 30,17 31,17 32,17 33,16 34,16 35,16 36,16 37,16 39,16 40,16 41,16 42,16 43,16 44,16 44,15 44,14 44,13 42,11 41,11 40,10 38,10 38,9 38,8 39,8 44,8 45,8 46,8 47,9 48,9 49,9 50,8 50,7 50,6 49,6 48,4 48,3ZM110,49 109,50 107,50 106,51 105,51 104,51 103,52 102,52 102,53 101,53 100,54 99,54 98,55 98,56 97,56 97,57 98,58 99,58 99,59 100,59 101,59 102,59 103,60 104,60 106,61 108,61 109,62 110,62 111,62 112,63 113,63 114,63 115,63 116,63 117,64 118,64 119,63 120,63 121,63 122,63 123,63 124,62 125,62 126,61 126,60 127,60 127,59 127,58 127,57 126,56 126,55 125,54 123,52 122,52 122,51 121,51 120,51 119,50 118,50 117,49 116,49 110,49ZM34,69 34,70 33,70 32,71 31,71 30,72 29,73 28,73 26,76 25,76 25,77 25,78 24,78 24,79 24,80 24,82 23,82 23,83 23,84 23,85 23,86 24,86 24,87 28,90 28,91 29,91 30,90 31,88 32,86 33,84 33,83 33,82 34,80 34,79 34,78 35,78 35,77 36,76 36,75 37,75 38,75 39,75 40,74 40,73 40,72 39,71 38,71 38,70 37,69 36,69 35,69 34,69ZM65,95 64,96 63,96 63,97 63,98 62,98 61,100 60,101 60,104 60,105 60,106 57,108 57,109 56,110 56,111 57,112 57,113 58,114 59,114 68,114 69,114 70,114 70,113 71,112 72,111 72,110 72,109 72,108 72,107 72,106 71,106 71,105 70,104 70,103 70,100 70,99 69,98 66,95 65,95Z","ctfe-series2-04":"M64,2 64,1 65,1 74,1 88,1 89,1 89,2 90,3 90,4 91,4 92,4 93,4 94,4 95,4 96,4 97,5 97,6 97,7 97,8 98,9 99,10 100,10 101,11 101,13 102,13 102,14 103,14 104,14 105,13 106,13 106,14 109,16 109,17 109,18 110,19 110,21 111,22 111,24 111,25 110,26 110,27 109,28 106,31 106,32 106,33 107,34 108,35 108,36 107,37 107,38 106,39 104,41 103,41 102,42 101,43 100,43 99,43 98,43 98,44 97,44 97,45 96,46 96,47 94,48 94,49 94,50 95,51 98,54 98,55 100,55 101,56 102,56 102,57 103,57 104,57 105,58 112,65 113,65 114,65 115,66 116,66 117,67 118,67 118,68 118,70 118,71 117,72 117,73 117,74 117,75 116,77 116,78 115,78 115,79 115,80 114,81 114,82 114,83 113,83 112,84 111,84 110,83 109,83 108,83 107,83 106,82 105,82 104,81 103,81 102,81 102,82 100,82 99,83 99,84 99,85 100,86 102,86 102,88 103,89 103,90 103,91 103,92 103,93 104,94 103,94 103,95 102,96 102,97 102,98 101,99 101,100 101,102 102,103 106,107 107,108 108,108 109,109 109,110 109,111 110,112 110,113 111,114 112,115 112,116 113,116 114,116 115,117 116,117 118,117 118,118 119,119 120,119 121,120 121,121 121,126 122,127 122,128 122,133 122,134 121,134 120,135 119,136 118,136 117,137 116,137 115,137 114,137 113,138 112,138 109,138 108,138 107,139 106,139 98,139 97,140 88,140 86,140 85,140 84,140 83,140 74,140 63,140 62,140 61,140 52,140 48,140 47,139 46,139 38,139 38,138 37,138 34,138 33,138 32,137 30,137 28,136 27,136 26,135 25,135 25,134 24,134 24,125 24,121 25,120 26,119 27,118 28,117 29,117 30,117 30,116 31,116 32,116 33,116 34,116 37,116 38,115 39,114 40,112 40,111 41,110 42,108 43,108 43,107 44,106 44,105 44,104 45,103 45,102 45,101 46,100 46,99 46,97 46,96 45,95 45,94 44,94 44,93 43,93 42,92 41,93 40,93 38,96 37,96 37,98 36,98 35,97 34,97 33,98 32,98 31,96 30,95 28,93 28,92 28,91 27,90 27,89 27,88 28,87 27,86 26,85 26,84 26,83 27,82 28,81 29,81 30,80 31,79 32,79 33,79 34,78 35,78 36,78 37,78 39,78 40,78 41,79 42,79 42,80 44,81 44,82 45,82 45,83 45,84 46,84 46,85 47,85 48,85 49,84 49,83 50,82 51,80 51,79 51,78 48,75 47,75 46,75 45,74 44,73 44,72 43,71 43,70 43,68 43,67 42,66 40,65 39,64 36,64 35,64 34,64 34,63 33,63 32,62 31,62 30,61 30,60 29,59 29,58 28,57 28,56 28,55 28,51 28,50 29,48 29,47 29,46 30,46 33,42 34,42 35,42 36,41 37,41 38,41 39,41 40,40 41,41 42,41 44,41 45,41 46,40 47,39 47,38 47,37 46,36 45,35 44,35 43,34 42,32 41,32 41,31 41,30 40,30 40,29 40,28 40,27 40,26 40,23 40,22 41,21 42,21 43,20 44,20 44,19 44,18 44,14 45,14 45,13 46,12 47,11 47,10 47,9 48,8 49,7 50,7 51,6 52,5 53,5 54,5 54,6 54,7 55,8 56,7 57,7 58,6 59,6 60,6 61,5 62,4 62,2 64,2ZM74,98 74,99 66,106 65,107 65,108 65,109 64,110 65,111 65,112 66,113 67,113 76,113 77,113 78,113 78,112 79,112 79,111 80,110 80,107 79,106 79,105 78,103 78,102 77,101 77,100 76,99 76,98 75,98 74,98Z","ctfe-series2-05":"M61,2 62,1 67,1 68,1 68,2 69,3 71,5 71,6 72,6 72,7 73,7 74,8 75,8 76,8 77,9 78,9 80,9 81,9 82,10 85,10 86,10 86,11 87,11 88,11 89,11 90,10 90,9 91,9 92,8 93,8 94,7 95,7 96,6 97,6 98,6 99,6 100,6 100,7 101,8 101,9 101,10 102,11 102,13 103,14 103,23 103,27 103,28 102,29 102,30 101,31 101,32 101,33 102,34 102,36 102,37 101,38 101,39 101,40 101,41 102,42 101,43 101,45 101,46 100,46 100,47 100,48 100,49 99,50 97,52 96,53 95,54 95,55 96,56 102,56 103,57 104,57 105,57 106,56 107,56 108,57 108,58 109,59 109,60 111,62 113,62 114,63 115,64 116,66 116,67 116,68 116,69 117,70 118,71 118,72 118,78 118,79 117,80 117,82 116,83 116,84 115,85 115,86 115,87 115,88 114,89 113,90 112,91 108,95 106,96 105,96 103,96 102,97 101,98 100,98 98,98 97,98 96,98 96,99 96,100 96,101 96,102 96,103 96,104 96,105 98,106 98,107 99,107 100,107 101,108 102,108 102,109 103,109 104,110 105,111 105,112 105,114 106,114 107,115 109,116 110,116 113,116 114,117 116,117 117,118 118,118 118,119 119,119 120,120 120,121 120,122 121,123 121,124 121,125 121,133 121,134 121,135 120,135 119,136 118,136 117,137 116,137 114,137 114,138 113,138 109,138 108,138 107,139 106,139 101,139 100,139 99,139 98,140 90,140 88,140 87,140 86,140 77,140 58,140 57,140 56,140 46,139 45,139 44,139 38,139 37,138 36,138 33,138 32,138 31,137 30,137 29,137 28,137 27,136 26,136 25,135 23,134 24,133 24,124 24,122 24,121 25,120 26,119 27,118 28,117 29,117 30,117 31,117 32,116 33,116 34,116 35,115 35,114 36,114 36,113 36,112 36,111 37,110 37,109 38,109 38,108 39,108 41,106 41,105 41,101 41,100 42,99 43,98 42,97 41,96 40,95 39,95 38,95 38,94 37,94 37,93 37,91 37,90 36,89 37,88 37,87 37,86 38,85 39,84 39,82 40,80 41,79 42,79 43,79 44,78 45,77 45,76 46,75 47,74 47,73 46,72 45,72 41,72 40,71 39,71 38,70 37,70 36,70 35,69 34,68 33,67 32,67 30,65 30,63 29,62 29,61 28,59 28,58 28,56 28,55 28,54 29,53 29,52 34,48 34,47 34,46 33,46 32,44 31,44 30,43 29,42 28,41 28,40 27,39 27,38 27,37 28,36 28,35 29,35 30,35 31,35 33,36 34,36 40,43 41,43 43,43 44,43 45,42 46,41 46,40 46,38 45,37 45,36 46,35 46,34 47,33 47,32 47,30 48,29 49,28 49,27 49,26 49,25 50,24 50,23 51,22 52,21 52,20 52,19 53,18 53,17 53,16 53,15 54,14 55,13 55,12 55,11 56,10 57,9 57,8 57,7 58,6 59,5 60,4 60,3 61,2ZM68,97 67,97 65,100 65,101 65,102 65,103 64,104 63,105 62,105 62,106 61,107 60,108 60,109 60,110 60,111 60,112 60,113 61,114 62,114 71,114 74,114 75,114 76,114 76,113 76,112 76,111 77,110 77,109 76,108 74,106 74,105 73,105 72,104 72,103 72,102 72,100 71,99 71,98 69,97 68,97Z","ctfe-series2-06":"M45,2 45,1 46,1 50,1 51,1 52,2 56,6 57,6 60,6 61,6 62,5 63,5 64,5 65,5 66,4 67,3 67,2 68,1 69,1 74,1 75,2 76,3 76,4 77,5 77,6 78,6 78,7 79,8 79,9 80,10 82,12 83,13 83,14 83,16 83,17 83,18 84,18 84,23 84,24 84,25 87,27 88,28 89,29 89,30 90,32 90,33 90,34 91,35 92,36 93,36 94,36 94,35 95,34 96,33 98,30 100,30 102,30 102,31 103,31 104,32 105,32 106,33 106,34 107,35 107,36 107,37 107,38 106,38 104,40 104,41 103,42 101,44 100,44 98,44 98,45 97,45 94,48 93,49 93,50 94,51 96,54 97,54 98,54 98,55 106,62 107,63 107,64 107,65 108,66 108,70 108,71 108,72 110,74 111,74 112,75 113,75 114,76 117,79 117,80 117,81 116,82 115,83 115,84 111,88 110,88 109,88 108,88 107,88 106,87 105,86 101,82 100,80 100,79 99,78 98,78 97,78 96,78 95,79 95,80 95,81 95,82 96,82 96,83 96,84 96,85 97,86 100,89 100,90 100,95 100,96 100,97 99,98 99,99 99,101 99,102 100,102 104,106 104,107 105,107 106,107 107,107 108,108 109,109 109,110 110,110 110,111 110,112 110,113 111,114 112,115 112,116 113,117 114,117 115,117 116,117 117,118 118,119 119,119 120,120 120,121 120,127 120,130 121,130 121,131 121,132 121,133 121,134 120,134 119,136 118,136 117,137 116,137 115,137 114,137 113,138 112,138 109,138 108,138 107,139 106,139 101,139 100,139 99,139 98,140 90,140 87,140 86,140 85,140 76,140 59,140 58,140 57,140 48,140 46,140 45,139 44,139 43,139 36,139 35,138 34,138 32,138 31,138 30,137 29,137 28,137 27,136 26,136 25,136 24,136 23,135 23,134 23,133 23,132 24,131 24,121 24,120 26,118 27,118 28,117 30,117 31,116 33,116 34,116 36,115 37,115 38,114 38,113 39,112 39,111 39,110 40,110 40,109 41,108 41,107 41,106 40,106 40,105 39,105 38,105 37,105 36,105 35,105 34,106 33,105 32,105 31,104 30,104 29,104 28,104 26,103 22,99 21,99 21,98 20,98 20,97 20,96 20,95 18,94 18,93 17,92 17,91 17,90 17,89 17,88 17,87 16,86 16,85 16,84 17,83 17,82 17,81 17,80 18,80 19,80 20,80 21,82 22,82 23,82 24,82 24,81 24,80 24,79 24,78 24,74 24,73 25,71 25,70 26,69 28,69 28,68 29,67 30,66 30,67 32,68 33,69 33,70 33,71 34,72 34,73 35,74 38,77 39,77 40,77 41,77 42,78 45,78 46,78 46,77 48,77 49,76 50,76 50,75 50,74 49,74 48,73 47,72 46,72 46,71 45,71 44,70 38,64 38,63 38,62 39,62 39,61 39,58 39,57 40,56 40,55 44,52 44,51 44,50 43,49 42,49 41,48 40,47 40,46 40,45 40,44 37,41 37,40 37,39 39,37 40,36 39,35 39,34 37,32 37,31 38,30 39,29 40,28 40,27 40,26 40,25 39,24 39,23 39,22 39,15 39,14 40,14 40,13 40,12 40,11 41,10 41,8 42,7 42,6 43,6 43,5 43,4 44,3 44,2 45,2ZM72,95 71,96 67,100 67,101 67,102 67,103 66,104 64,106 63,107 63,108 63,109 62,110 61,110 61,111 61,112 62,113 63,114 64,114 73,114 75,114 76,114 77,113 78,112 78,111 78,106 77,105 75,103 75,102 75,100 75,99 75,98 75,97 73,95 72,95Z","ctfe-series2-07":"M59,3 60,3 61,3 62,3 63,4 64,3 65,3 66,3 67,3 68,3 69,3 70,4 71,4 72,4 74,5 75,5 77,5 78,5 78,6 79,6 80,7 81,7 82,8 83,9 84,9 85,10 86,11 87,12 88,13 89,13 90,13 91,13 92,13 93,13 94,14 95,15 97,16 97,17 97,18 98,18 98,19 99,20 99,21 99,22 100,23 100,24 100,25 100,26 99,27 99,29 98,30 97,31 97,32 96,33 96,34 95,35 95,36 95,37 95,38 96,38 95,39 95,40 95,41 96,42 97,43 98,43 98,44 99,44 100,44 101,44 102,43 103,42 105,40 105,39 106,38 108,37 109,36 114,36 115,37 116,37 117,37 118,37 119,38 120,39 121,39 122,40 123,41 123,42 123,43 124,45 124,46 126,47 127,48 128,48 129,47 130,47 131,47 132,47 133,48 134,48 134,49 134,50 134,51 134,52 133,53 133,54 132,55 131,55 130,55 129,55 128,54 127,53 126,53 125,52 120,52 119,53 118,54 117,55 117,56 116,57 116,58 116,59 116,60 116,61 116,62 116,63 117,64 117,65 117,66 117,67 117,68 116,69 116,71 116,72 116,73 114,74 114,76 113,77 113,78 113,82 113,83 114,84 115,85 116,85 116,86 116,90 116,91 115,93 115,94 115,95 114,96 112,98 111,99 110,99 109,99 107,100 106,100 103,100 102,101 101,101 94,101 93,102 93,103 93,104 94,105 94,106 95,106 96,107 97,108 98,108 98,109 99,109 102,109 103,109 104,110 106,112 106,113 107,114 107,115 107,116 108,117 108,118 109,118 110,118 112,118 113,118 114,119 116,119 117,119 118,119 118,120 119,120 119,121 120,122 121,123 121,124 121,130 122,131 123,132 124,133 125,134 125,135 124,136 123,136 122,137 120,137 119,138 118,138 116,138 115,138 114,139 111,139 110,139 109,140 108,139 107,139 106,139 105,140 94,140 93,140 84,140 50,140 49,140 48,140 47,140 38,139 37,139 32,139 31,139 30,138 27,138 26,138 26,137 25,137 23,137 22,137 21,136 20,136 19,135 18,134 19,133 20,132 21,131 21,130 21,125 21,124 22,123 22,122 23,122 23,121 23,120 24,120 25,119 26,119 27,119 28,119 29,118 30,116 31,116 31,115 31,114 31,113 32,112 32,111 32,110 32,109 31,109 30,109 29,110 28,111 27,111 26,112 25,112 24,112 23,111 22,111 21,111 20,112 19,112 18,112 17,112 17,111 17,110 18,110 18,109 19,108 19,107 19,106 18,105 17,104 17,103 17,102 18,102 19,101 19,100 20,99 20,98 21,98 21,97 27,91 28,91 29,90 30,89 30,88 31,87 31,86 32,86 32,85 34,84 34,83 34,82 35,82 40,77 41,76 42,76 43,76 44,76 46,73 47,73 47,72 46,71 45,70 44,68 44,67 44,66 44,65 45,64 45,63 45,62 46,61 50,57 50,56 50,55 50,54 51,54 51,53 52,52 53,50 54,50 55,50 56,50 57,49 58,48 58,47 57,46 57,45 56,44 52,39 51,39 50,39 50,38 50,35 50,34 49,33 48,33 46,33 45,33 44,34 43,34 43,33 44,32 44,31 45,30 45,29 46,28 46,27 46,26 45,25 44,25 40,25 39,25 38,26 37,26 37,25 38,24 41,21 42,21 42,20 43,20 44,18 45,18 46,18 47,17 48,16 48,15 48,14 47,13 47,12 48,11 49,11 50,11 51,10 52,9 51,8 50,7 49,7 49,6 49,5 51,5 53,4 54,4 58,4 58,3 59,3ZM97,71 96,72 95,72 95,73 95,74 94,74 94,75 94,77 94,78 93,78 93,79 93,82 93,83 92,84 92,85 93,86 94,87 96,88 97,88 98,88 99,88 100,87 100,86 100,85 101,84 102,84 103,83 104,83 105,82 105,80 106,79 106,78 106,74 106,73 106,72 105,72 104,72 101,72 100,71 99,71 98,71 97,71ZM62,99 61,100 60,100 58,102 58,103 58,104 58,105 57,106 56,106 56,107 55,107 54,108 52,110 52,111 52,114 52,115 52,116 53,117 54,117 55,117 56,116 65,116 72,116 73,116 74,116 74,115 75,114 75,113 75,112 75,111 76,110 75,110 75,109 75,108 74,107 73,106 72,105 72,104 71,103 71,102 70,102 70,101 68,101 67,101 66,100 65,99 64,99 63,99 62,99Z","ctfe-series2-08":"M56,2 57,1 58,1 63,1 64,1 65,2 66,2 66,3 67,3 68,4 74,9 74,10 75,11 78,14 78,15 79,15 80,14 82,15 82,16 84,17 85,17 86,17 87,17 88,16 93,12 94,11 96,10 96,9 97,9 98,9 99,8 100,8 101,8 106,8 107,8 108,9 109,9 110,9 110,10 114,13 114,14 115,15 115,16 116,17 116,18 117,18 117,19 117,20 118,21 118,22 119,23 119,25 119,26 120,27 120,28 120,29 120,30 120,31 119,31 119,30 119,29 118,28 118,27 118,26 117,25 117,24 117,23 116,22 116,21 115,20 114,18 113,17 113,16 112,15 109,12 108,11 107,11 106,11 106,10 105,10 101,10 100,10 99,11 98,11 97,12 96,12 93,16 93,17 93,18 96,21 97,22 97,24 98,25 98,26 98,27 98,28 97,29 97,30 96,32 96,33 96,34 96,38 95,38 95,39 95,40 94,41 85,50 84,51 84,52 82,54 81,54 78,54 77,54 77,55 77,56 78,57 80,58 80,59 81,59 82,59 82,60 83,60 84,59 85,59 86,59 87,59 88,58 89,58 92,58 93,58 94,57 95,58 97,58 98,59 99,60 100,60 101,61 101,62 102,63 106,67 106,68 107,69 107,70 108,71 108,72 108,73 108,74 108,75 107,76 107,77 106,78 105,79 104,80 104,81 104,82 104,83 104,85 105,86 106,87 107,88 108,88 109,88 111,88 112,89 113,89 114,89 116,89 117,89 118,90 121,90 122,90 122,91 123,91 125,91 126,91 127,92 129,92 130,92 131,93 131,94 130,94 130,95 129,96 128,97 128,98 127,98 127,99 126,100 125,101 125,102 124,102 122,104 122,105 122,106 121,106 120,108 119,109 119,110 118,111 117,111 117,112 116,112 115,112 114,111 113,112 112,112 112,113 112,114 112,115 112,116 113,117 113,118 114,118 114,119 115,119 116,119 117,119 118,119 119,120 120,120 120,121 121,122 121,123 122,124 122,125 122,130 123,131 124,133 125,133 126,133 126,134 126,135 124,136 122,137 121,137 120,138 119,138 118,138 117,138 116,139 114,139 113,140 103,140 102,140 93,140 91,140 90,141 89,141 80,141 52,141 51,141 50,141 50,140 41,140 39,140 38,140 37,140 32,140 31,139 30,139 26,139 25,138 24,138 23,138 22,138 22,137 21,137 19,137 18,137 17,136 16,136 16,135 16,134 17,133 17,132 17,131 17,124 18,123 19,122 19,121 19,120 20,120 21,119 22,119 23,118 23,117 24,117 25,116 26,116 26,115 26,114 26,113 27,112 27,111 27,110 27,109 27,108 27,107 27,106 26,106 26,105 25,105 24,105 23,106 22,107 21,107 20,106 19,104 19,103 18,102 17,102 16,103 12,106 12,107 11,107 11,106 11,101 11,100 11,99 12,98 12,97 12,96 13,94 13,92 14,91 14,90 15,90 15,89 16,88 16,87 17,86 17,85 18,84 19,83 19,82 20,82 20,81 21,80 21,79 22,78 23,77 25,75 25,74 26,73 28,71 28,70 29,70 29,69 34,64 34,63 35,62 42,55 42,54 43,54 43,53 44,52 45,51 45,50 46,49 46,48 47,47 49,45 50,45 51,44 52,44 54,43 55,42 56,42 57,41 58,41 59,41 60,41 60,40 60,39 60,38 58,37 57,36 56,35 56,34 55,33 55,32 55,31 56,30 56,27 56,26 57,25 57,24 58,23 59,22 60,21 60,20 61,20 62,19 64,18 64,17 65,17 66,17 66,16 67,16 68,15 69,15 70,14 71,14 71,13 72,12 71,11 71,10 70,9 67,6 66,5 65,5 64,4 63,4 62,4 58,4 57,4 56,5 55,5 54,5 54,6 53,7 52,7 51,8 45,14 44,15 44,16 43,17 43,18 42,18 41,19 41,20 41,21 40,22 39,23 39,24 39,25 38,26 38,27 37,27 37,26 36,26 37,25 37,24 37,23 38,22 38,21 39,20 39,19 40,18 41,17 41,16 41,15 42,14 44,12 45,11 45,10 51,5 52,4 53,4 54,3 55,2 56,2ZM86,101 85,102 84,103 84,104 83,105 83,106 84,107 84,108 85,108 86,109 87,109 90,109 91,109 92,110 93,110 94,111 94,112 95,113 95,114 96,115 96,116 97,116 98,117 99,117 102,117 103,117 104,117 104,116 104,115 104,114 103,112 103,111 104,110 105,110 106,109 106,108 106,107 105,107 104,107 103,107 102,106 102,105 101,105 98,105 97,105 96,105 94,104 93,104 92,104 91,103 90,103 88,101 87,100 86,101ZM61,102 60,103 59,104 59,105 58,106 57,107 55,109 55,110 54,111 54,112 54,113 54,114 55,114 56,116 57,116 58,116 62,116 63,116 65,114 65,113 65,112 65,111 66,110 66,109 66,108 67,107 67,106 68,105 67,104 66,103 65,103 64,103 63,102 62,102 61,102Z","ctfe-series2-09":"M79,4 80,4 84,4 85,4 86,4 86,5 87,5 88,5 89,6 92,9 92,10 93,10 93,11 94,12 94,14 95,14 96,15 98,16 98,17 99,18 99,19 100,20 101,21 101,22 102,23 102,24 103,25 104,26 105,27 105,28 105,29 105,30 105,31 105,32 104,33 104,34 104,35 103,36 103,37 98,42 97,43 97,44 97,45 96,46 95,47 94,48 93,49 91,49 90,50 89,50 89,51 88,52 89,53 90,54 91,54 92,53 93,53 94,52 95,51 96,51 97,51 101,51 102,51 102,50 103,50 108,50 109,50 110,51 111,51 112,51 113,51 114,52 116,53 117,53 120,56 120,57 121,58 121,59 121,60 121,61 122,62 123,62 123,63 124,63 125,63 126,62 126,61 127,61 128,61 129,61 130,61 131,63 132,64 132,65 132,66 132,68 132,69 132,70 132,71 132,72 132,73 132,74 131,74 131,75 130,75 129,76 127,76 126,76 125,76 122,76 122,77 121,77 120,78 119,79 119,80 117,82 116,83 115,84 114,84 113,86 112,86 111,87 110,87 109,88 108,88 106,89 105,89 97,89 96,90 96,91 96,92 96,93 96,94 97,94 97,95 98,96 98,97 98,98 97,98 97,99 98,100 99,101 99,102 100,102 100,103 101,104 102,104 102,105 103,105 104,106 106,106 106,107 107,107 108,107 109,108 110,109 110,110 111,111 111,113 112,114 113,116 113,117 114,118 115,118 116,118 117,118 118,119 119,119 120,119 121,120 122,122 123,123 123,124 123,130 124,131 124,132 125,132 126,133 127,134 126,135 125,136 124,136 123,137 122,137 121,137 120,137 119,138 118,138 117,139 116,139 113,139 112,139 111,139 110,139 109,139 108,139 107,139 106,140 99,140 98,140 89,140 85,140 84,141 83,141 82,141 74,141 73,141 72,141 71,140 70,141 69,141 68,141 67,140 58,140 46,140 45,140 44,140 37,139 36,139 35,139 30,139 29,138 28,138 26,138 25,137 24,137 23,137 22,137 20,136 19,136 18,135 18,134 19,133 19,132 20,131 20,124 20,123 21,122 21,121 22,120 23,119 24,119 25,119 26,119 26,118 28,118 29,117 30,116 30,115 31,114 31,111 31,110 30,110 30,109 28,109 27,109 26,108 25,108 24,108 23,107 22,107 21,106 20,106 19,105 18,105 18,104 17,104 14,101 14,100 13,99 13,98 12,98 12,97 12,96 12,95 11,94 11,93 11,91 11,90 10,90 10,89 10,88 10,87 11,86 11,84 11,83 11,82 12,82 12,81 13,80 13,79 13,78 14,78 17,74 18,74 19,73 20,73 22,72 23,72 25,72 26,71 27,71 28,71 29,71 30,72 31,72 32,72 33,72 34,73 35,73 36,72 37,72 37,71 37,70 38,70 39,70 39,69 40,69 41,69 42,69 42,68 42,67 41,66 40,66 40,65 39,65 38,65 38,64 37,64 37,63 37,62 36,61 36,60 34,59 34,58 33,57 33,56 33,55 33,54 33,52 34,51 34,50 35,50 35,49 35,48 36,48 37,47 38,47 38,46 40,46 41,45 42,45 43,45 44,45 46,44 47,43 48,43 48,42 48,41 48,40 47,39 46,39 45,38 45,37 45,36 45,35 45,34 45,33 44,31 44,30 44,29 45,27 45,26 46,26 46,25 47,24 47,23 48,22 48,21 50,20 50,19 50,18 51,18 51,17 52,16 58,10 58,9 59,9 60,8 61,7 62,7 63,6 64,6 65,5 66,5 67,5 68,4 74,4 74,5 75,5 76,5 77,5 78,5 78,4 79,4ZM30,78 29,79 27,79 26,79 26,80 25,80 23,82 23,84 22,85 22,86 22,87 23,88 23,89 24,90 25,91 26,91 27,92 28,92 29,92 30,92 31,92 32,92 33,91 34,90 34,89 33,88 32,87 32,86 32,85 32,84 32,83 33,82 33,81 33,80 33,79 32,78 31,78 30,78ZM65,97 64,98 62,98 62,99 59,101 59,102 59,103 59,104 58,105 58,106 57,106 54,110 53,110 53,111 53,114 54,115 55,116 56,116 57,116 58,116 66,116 75,116 76,115 77,115 78,114 78,113 78,110 79,109 79,108 78,107 76,105 75,104 75,103 75,102 74,102 72,100 71,99 70,99 69,99 68,98 66,98 66,97 65,97Z","ctfe-series2-10":"M54,2 54,1 55,1 61,1 63,1 64,1 64,2 65,2 65,4 66,5 67,6 68,6 69,7 71,9 72,9 73,10 74,11 75,12 76,12 77,12 80,12 81,13 82,13 86,13 87,14 89,14 90,15 91,14 92,13 93,13 94,13 94,12 95,12 97,10 97,9 97,8 97,7 96,6 94,4 94,3 95,2 97,2 98,1 99,2 100,3 101,3 102,5 102,6 102,7 101,8 101,9 101,10 102,10 102,11 102,12 102,13 103,14 103,22 103,23 104,25 104,26 104,29 104,30 103,32 103,33 102,34 102,35 103,36 104,37 104,38 103,39 103,40 103,45 103,46 102,46 102,47 101,48 101,49 100,50 98,52 98,53 97,54 96,54 96,55 95,55 94,55 93,55 93,56 92,57 93,58 94,59 94,60 95,61 95,62 95,63 95,64 96,65 96,66 97,66 98,66 99,65 100,65 103,65 104,65 105,66 106,66 106,67 107,67 110,67 111,68 113,70 114,70 118,70 119,71 121,73 122,73 123,73 124,74 125,75 126,75 130,75 131,75 132,76 133,76 133,77 133,78 132,79 131,80 124,80 123,80 122,81 121,82 120,83 119,83 118,84 117,84 114,84 114,85 113,85 111,87 110,87 110,88 106,88 105,88 104,88 102,90 102,91 101,91 100,91 100,92 100,93 100,94 102,96 103,97 103,98 104,99 104,102 104,103 104,104 105,105 106,106 105,106 105,107 106,108 108,110 109,110 110,111 111,112 112,112 113,112 114,112 114,113 115,113 116,114 117,115 117,116 117,118 118,118 119,119 121,120 122,121 122,122 123,122 123,123 123,124 124,125 124,129 124,130 127,133 127,134 128,134 127,135 126,136 125,137 124,137 122,137 122,138 121,138 118,138 117,139 116,139 114,139 113,139 112,139 111,140 107,140 106,140 105,140 96,141 95,141 94,141 86,141 77,141 76,141 75,142 74,142 73,141 72,141 71,142 70,142 63,142 62,142 62,141 61,141 52,141 43,141 42,141 41,140 33,140 32,140 31,140 26,140 26,139 25,139 24,139 22,139 21,139 20,138 19,138 18,138 17,137 16,137 14,137 13,137 12,136 11,135 11,134 12,133 12,132 12,131 12,126 13,125 13,124 14,123 14,122 15,122 15,121 16,120 18,118 18,116 19,115 19,114 20,113 21,112 21,111 21,110 22,109 23,108 23,107 22,106 21,106 21,105 21,104 22,103 23,102 23,101 24,100 23,99 22,98 18,98 17,98 16,97 15,97 14,96 13,96 10,93 10,92 9,91 9,90 9,89 8,87 8,86 8,85 8,84 9,83 9,82 9,81 10,80 10,79 11,78 12,77 13,75 14,75 15,74 17,74 18,73 19,73 20,73 21,74 22,75 22,76 23,77 23,78 23,79 24,80 24,81 26,82 26,83 27,83 30,83 31,83 32,82 34,82 34,81 35,80 36,79 35,78 34,77 33,76 30,76 29,76 28,76 26,74 26,73 26,69 26,68 27,67 29,65 29,64 29,63 28,62 28,61 28,60 28,59 27,58 27,57 27,55 26,54 25,53 24,51 24,50 24,49 24,48 25,46 26,45 26,43 27,42 29,40 29,39 30,38 32,37 34,36 35,35 36,35 37,35 40,35 41,35 42,35 42,36 46,36 46,35 47,35 48,35 49,35 50,36 51,36 52,36 54,33 55,33 55,32 55,31 56,30 55,30 55,29 54,28 54,27 55,26 55,25 57,25 58,24 59,23 59,22 60,21 60,20 59,19 59,18 60,17 60,14 60,13 60,12 60,11 61,10 61,9 61,7 61,6 60,6 60,5 59,5 58,4 57,3 56,3 54,3 54,2ZM58,99 57,99 56,100 55,100 54,101 51,104 51,105 50,106 49,107 49,108 48,109 48,110 47,110 46,111 45,112 44,112 44,113 44,114 44,115 45,116 46,116 55,116 80,116 81,116 82,115 82,114 81,113 78,110 78,109 77,108 74,105 72,104 71,104 70,103 69,103 68,103 67,102 66,102 65,102 64,101 63,101 62,101 61,100 60,100 59,99 58,99Z","ctfe-series2-11":"M67,3 68,3 74,3 75,3 76,3 77,4 78,4 79,4 80,5 81,5 82,6 82,7 83,7 84,7 85,7 86,7 87,7 88,7 89,8 90,8 90,9 91,9 95,13 95,14 96,14 96,15 97,16 97,17 97,18 97,19 98,20 98,21 99,22 99,23 98,24 98,25 98,26 98,27 97,28 97,29 97,30 96,30 96,31 93,34 92,35 92,39 93,40 93,41 93,42 93,45 93,46 94,46 98,50 98,51 99,52 100,53 100,54 101,54 101,55 102,56 102,57 103,58 103,59 104,60 103,61 102,61 101,61 101,60 100,59 100,58 98,57 98,56 97,55 94,52 93,51 92,51 90,49 89,49 88,49 87,50 86,51 85,51 84,51 83,52 82,52 82,53 81,54 81,55 82,56 83,57 83,58 84,59 84,60 85,61 85,62 88,64 89,64 99,65 100,65 101,65 105,65 106,65 106,66 107,66 110,66 111,66 112,67 113,67 114,67 115,68 116,68 116,69 117,70 117,71 118,72 119,73 120,73 121,73 122,72 123,72 124,72 125,72 126,72 127,73 128,73 129,73 130,73 130,72 132,71 133,71 134,71 135,70 136,71 137,72 137,73 137,75 137,76 136,77 136,78 135,78 134,78 134,79 133,79 132,78 130,78 130,77 129,77 128,78 127,79 126,79 126,80 123,80 122,80 121,81 121,82 120,82 120,83 121,84 121,85 121,86 121,87 121,88 122,89 122,90 122,93 122,94 121,94 121,95 121,98 121,99 120,100 120,101 120,102 119,104 119,105 119,106 118,107 118,109 117,110 117,111 116,112 116,113 115,114 115,115 115,116 116,117 117,118 118,119 119,119 120,119 121,119 122,120 123,121 123,122 124,122 124,123 124,124 124,129 125,130 128,133 128,134 128,135 127,135 126,136 125,137 124,137 122,138 122,137 121,137 120,138 119,138 118,138 117,139 116,139 115,139 114,140 106,140 105,140 96,140 94,140 94,141 93,141 92,141 83,141 71,141 70,141 70,142 69,141 68,141 67,142 66,142 65,142 64,142 63,141 62,141 54,141 48,141 47,141 46,141 46,140 37,140 35,140 34,140 33,140 27,140 26,139 25,139 22,139 21,138 20,138 18,138 17,137 16,137 14,137 13,137 12,136 11,136 10,135 10,134 11,133 11,132 12,131 12,124 12,123 13,122 13,121 14,120 15,119 16,119 17,119 18,118 19,116 20,115 20,114 21,113 21,112 21,111 22,110 21,109 21,108 22,107 23,106 23,105 22,104 20,102 18,102 17,101 17,100 16,99 14,97 14,96 14,95 14,94 13,93 13,92 13,91 13,90 12,90 11,88 11,87 11,86 11,85 11,84 12,82 12,81 12,80 13,79 13,78 12,76 12,75 13,74 13,73 14,72 14,71 15,70 16,69 16,68 17,67 17,66 18,66 20,66 21,66 22,65 22,64 23,64 23,63 22,62 21,62 21,61 21,60 20,59 20,58 19,58 19,57 19,51 19,50 20,49 20,48 22,47 22,46 23,45 23,43 23,42 24,42 24,41 28,38 28,37 29,37 30,37 30,36 31,36 32,36 33,36 34,35 35,35 36,35 39,35 40,35 41,34 45,30 45,29 45,27 45,26 45,25 45,24 45,23 46,22 47,22 47,21 47,20 48,18 50,16 50,14 51,14 51,13 52,12 53,11 54,11 54,10 56,8 57,8 58,7 59,7 60,7 61,6 62,6 62,5 64,4 65,4 66,4 66,3 67,3ZM113,87 112,87 111,88 106,88 105,88 102,91 102,92 101,93 101,94 100,94 99,95 94,100 93,101 92,101 91,102 91,103 92,104 96,108 97,109 98,109 98,110 99,110 101,110 102,110 102,111 103,111 104,112 105,113 105,114 106,114 107,115 108,115 109,115 110,114 110,113 111,112 111,111 111,110 112,110 112,109 113,108 113,107 113,106 114,105 114,104 115,103 115,102 115,101 115,100 116,99 116,98 116,97 116,96 116,90 116,89 116,88 115,87 114,87 113,87ZM69,105 68,106 66,106 66,107 65,107 63,107 62,107 61,107 60,107 59,107 58,108 52,108 51,107 50,107 49,107 48,107 46,107 46,106 45,106 44,107 42,108 42,109 42,110 41,110 41,111 41,112 42,113 43,114 44,115 44,116 45,116 46,116 54,116 68,116 69,116 70,116 70,115 71,114 71,111 71,110 72,109 72,108 71,107 71,106 70,106 70,105 69,105Z","ctfe-series2-12":"M72,2 73,2 74,2 82,2 83,3 84,3 85,3 86,4 89,7 90,7 91,8 92,8 93,9 94,9 95,10 98,12 98,13 98,14 99,14 99,15 100,16 100,18 100,19 100,20 100,22 100,23 100,24 100,25 100,26 99,26 99,27 96,30 96,31 96,32 96,33 96,34 98,35 99,36 100,36 101,37 102,37 103,37 104,36 105,36 106,37 107,37 108,38 109,39 110,39 113,39 114,39 114,40 116,41 117,41 118,42 118,43 119,43 119,44 119,45 120,46 122,48 123,49 124,50 125,51 125,52 128,54 128,55 129,55 130,56 132,58 133,58 134,59 135,59 135,60 136,61 136,62 136,65 136,66 135,68 135,69 135,70 134,70 133,71 132,72 131,72 130,73 129,73 128,74 127,75 126,75 125,75 124,76 123,76 122,76 121,76 120,75 119,75 118,75 117,76 115,77 115,78 115,79 115,80 116,81 116,82 117,82 118,82 119,82 119,84 120,85 121,86 122,86 126,86 127,86 128,87 129,87 129,88 129,94 129,95 128,95 122,95 121,96 120,96 120,97 120,98 120,106 120,114 120,115 120,116 121,117 122,117 123,117 124,118 125,118 126,119 126,120 127,121 128,122 128,123 128,126 128,127 128,128 128,129 129,130 131,132 131,133 131,134 130,135 129,136 128,136 127,137 126,137 125,137 124,137 123,138 122,138 120,138 119,138 118,139 116,139 115,139 114,139 114,140 108,140 107,140 106,140 96,141 95,141 94,141 86,141 83,141 82,141 82,142 81,141 80,141 79,142 78,142 75,142 74,142 74,141 73,141 72,142 71,141 70,141 69,141 68,142 67,142 66,141 57,141 46,141 45,141 44,140 35,140 34,140 28,140 27,139 26,139 22,139 21,138 20,138 18,138 17,138 16,137 15,137 14,137 13,137 12,136 11,136 10,136 9,135 8,135 7,134 7,133 7,132 8,131 8,130 9,122 9,120 10,119 10,118 11,117 11,116 11,115 12,114 13,113 13,112 14,111 14,110 15,109 15,107 15,106 15,105 14,104 14,103 13,102 12,100 12,99 12,98 12,97 13,96 13,95 13,94 14,93 15,92 15,91 16,90 16,89 16,88 17,87 17,86 18,86 18,85 18,84 17,83 17,82 18,81 18,80 18,79 17,78 16,77 16,76 15,75 15,74 14,74 14,73 13,72 13,70 12,68 12,67 11,66 11,65 11,64 11,62 10,61 10,60 10,51 10,49 10,48 11,47 11,46 11,45 12,43 12,42 13,42 13,41 13,40 14,39 17,36 18,36 18,35 19,35 21,35 22,34 23,34 24,34 25,35 26,35 27,35 28,35 29,36 30,36 34,41 35,41 36,40 37,40 37,39 37,38 38,38 39,37 40,36 41,36 42,35 42,34 42,33 42,32 41,31 41,30 41,29 41,28 41,27 41,26 42,26 42,25 43,24 43,23 44,22 44,21 45,20 47,19 48,19 49,18 50,16 51,16 51,15 52,14 52,13 52,12 52,11 52,9 52,8 52,7 53,6 55,4 56,3 57,3 58,3 60,3 61,3 62,4 63,4 65,4 66,4 67,3 68,3 69,3 71,3 72,3 72,2ZM96,58 95,59 94,59 93,60 92,60 92,61 91,62 91,63 91,64 91,65 92,66 92,67 93,69 93,70 93,71 94,72 94,74 95,74 95,75 95,76 96,77 96,78 97,79 97,80 97,81 97,82 98,83 98,84 99,85 100,86 101,86 102,85 102,84 103,84 103,83 103,82 103,81 104,80 106,80 107,80 108,80 109,79 109,78 109,75 109,74 108,74 108,73 108,72 108,70 108,69 109,68 110,67 111,66 111,65 111,64 111,63 111,62 110,61 109,60 107,60 106,60 105,60 104,60 103,59 102,59 100,59 99,59 98,58 97,58 96,58Z","ctfe-series2-13":"M88,4 89,4 92,4 93,4 94,4 94,5 95,5 96,6 98,8 99,9 99,10 100,10 100,11 101,12 101,13 101,14 102,15 102,16 103,17 103,18 103,21 103,22 102,22 102,23 102,25 102,26 101,26 101,27 101,28 102,29 101,30 101,31 101,32 102,33 102,34 103,36 103,37 101,39 100,40 100,41 99,42 96,45 95,45 94,46 93,48 92,49 93,50 94,51 95,52 96,52 97,51 98,51 100,51 101,51 102,50 102,49 103,49 103,48 103,47 104,46 106,46 106,45 107,45 110,45 111,45 112,44 114,44 115,44 116,44 117,44 118,44 120,46 121,47 121,48 121,50 122,50 122,51 122,57 122,58 121,58 120,59 119,60 118,60 116,60 115,61 114,61 112,61 111,61 110,62 109,63 106,65 106,66 106,68 106,69 105,70 104,71 102,74 101,74 100,75 99,75 98,76 98,77 98,78 99,78 102,78 103,78 103,80 105,82 105,83 105,86 105,87 104,88 105,89 105,90 105,91 105,92 104,93 104,94 103,94 103,95 101,95 100,96 99,97 99,98 99,99 98,100 98,101 99,102 100,103 100,104 100,105 100,106 101,107 101,108 102,109 103,109 104,110 106,110 106,111 108,111 109,112 110,112 110,113 110,114 111,115 111,116 112,117 112,118 113,118 114,118 115,119 117,119 118,119 118,120 119,120 120,121 120,122 121,131 121,132 122,133 123,134 122,135 120,137 119,137 118,138 117,138 116,138 115,139 114,139 113,139 112,140 110,140 109,140 108,140 107,140 98,141 97,141 89,141 88,142 87,142 86,142 85,142 84,141 83,141 79,141 78,141 78,142 77,142 68,142 66,142 65,141 64,141 62,141 61,142 60,142 58,142 57,141 56,141 54,141 53,141 52,141 51,140 42,140 41,140 34,139 33,139 32,139 31,139 30,139 30,138 28,138 27,137 26,137 25,136 24,136 24,135 24,134 24,133 25,132 25,131 25,122 26,122 26,121 28,120 29,119 30,119 31,118 32,118 34,118 35,117 36,117 39,117 40,117 41,116 43,114 44,113 44,112 44,111 44,110 43,109 42,109 41,109 40,109 39,109 38,108 37,107 36,107 35,107 34,106 32,104 32,103 31,102 31,101 30,100 30,98 29,98 29,97 29,94 30,93 30,91 31,90 31,89 32,88 32,87 35,85 36,84 37,84 38,83 39,83 40,83 41,83 42,82 43,82 44,82 45,83 46,83 47,83 48,84 49,84 50,83 51,82 52,81 53,80 53,79 53,78 54,78 54,77 53,76 51,74 50,73 49,73 48,73 47,74 46,74 44,74 43,74 42,75 41,75 40,75 39,74 38,73 38,72 37,71 37,70 37,69 36,68 36,67 36,66 36,65 36,61 36,60 36,59 37,58 38,57 39,57 40,57 41,57 42,56 43,56 44,56 45,56 46,56 48,56 49,55 50,55 51,56 53,58 54,58 56,58 57,58 58,57 60,55 60,54 60,53 60,52 59,52 58,51 57,51 56,51 55,51 54,51 54,50 52,48 51,48 50,47 50,46 49,46 48,45 47,44 46,44 46,45 45,45 44,45 41,45 40,45 39,45 38,44 37,44 36,43 35,43 31,39 31,38 31,37 30,36 30,35 29,34 29,27 29,26 30,26 30,24 31,23 31,22 32,22 32,21 33,20 33,19 35,18 35,17 36,17 37,16 38,16 38,15 39,15 40,15 42,15 43,15 44,14 45,15 46,15 47,15 48,15 49,16 50,16 50,15 51,15 54,12 55,11 55,10 55,9 56,9 58,8 59,8 62,8 62,7 63,7 65,7 66,6 67,6 68,6 69,5 70,5 74,5 75,5 76,4 80,4 81,5 82,5 83,5 84,6 85,6 86,6 86,5 88,4ZM44,85 43,85 42,85 41,85 40,85 39,86 38,86 38,87 35,89 35,90 34,91 34,93 33,94 33,96 33,97 34,98 34,99 35,100 35,101 36,102 37,103 38,103 39,104 40,104 41,104 46,104 47,104 48,103 49,103 50,102 51,100 51,99 51,98 50,98 50,97 50,96 51,95 51,94 50,94 49,92 48,91 48,90 49,90 49,89 49,88 50,87 50,86 49,86 49,85 48,85 47,85 46,85 45,85 44,85ZM75,96 74,96 73,98 72,99 72,100 71,101 71,102 68,104 68,105 67,106 67,107 67,108 66,108 66,109 65,109 62,112 62,113 62,114 63,114 64,115 65,116 74,116 79,116 80,115 81,115 82,114 82,113 82,110 82,109 81,108 80,107 79,107 79,106 78,106 78,105 78,104 78,103 77,102 78,101 78,100 79,99 79,98 78,97 77,96 76,96 75,96Z","ctfe-series2-14":"M63,3 64,3 65,3 66,3 66,4 67,4 67,5 68,6 69,7 70,7 71,8 72,8 73,8 74,8 74,9 75,9 76,9 77,10 78,11 82,11 83,11 84,12 85,12 86,13 87,13 88,14 89,15 90,15 90,16 93,18 94,19 95,19 96,18 97,18 98,18 99,18 99,19 99,20 99,21 100,22 101,23 102,23 102,22 104,21 105,20 106,20 106,19 108,19 109,18 110,18 110,19 111,19 111,20 111,21 111,22 111,23 110,24 110,26 109,26 109,27 109,28 108,30 107,31 107,32 107,34 106,34 105,35 105,36 104,37 102,39 102,40 102,41 102,42 101,42 101,43 100,44 98,46 98,47 99,48 99,49 99,50 98,51 98,53 97,54 95,56 94,56 94,57 93,57 92,57 91,58 90,59 89,59 89,60 88,61 89,62 90,63 91,63 92,63 93,63 94,63 95,63 96,64 97,64 98,64 100,64 101,64 102,64 103,63 104,63 105,63 107,63 108,63 109,63 110,63 111,63 112,63 113,63 114,64 115,65 116,65 117,66 118,66 122,66 123,66 124,67 130,72 130,73 130,74 130,75 130,76 130,77 130,78 129,78 129,79 129,80 128,81 128,82 127,82 127,83 126,83 125,84 123,84 122,84 120,86 119,88 119,89 118,90 117,91 115,93 115,94 115,103 115,116 115,117 116,118 117,119 118,119 119,119 120,120 121,120 122,121 122,122 122,131 123,132 124,133 125,133 125,134 125,135 124,136 123,136 122,137 120,137 119,138 118,138 117,139 115,139 114,139 114,140 111,140 110,140 109,140 101,141 100,141 99,141 98,141 97,140 96,140 95,141 94,141 85,141 82,141 81,141 80,142 79,142 70,142 66,142 65,141 64,141 63,142 62,142 62,141 61,141 58,141 57,141 56,142 55,142 54,141 50,141 49,141 48,141 47,140 40,140 39,140 38,140 37,140 36,140 35,140 34,140 33,140 30,140 30,139 29,139 27,139 26,138 25,138 24,138 23,137 22,137 21,136 20,136 19,135 19,134 20,133 21,132 21,131 21,130 21,122 22,121 23,120 24,120 26,118 26,117 26,114 25,113 25,112 24,110 24,109 24,108 24,107 25,106 25,104 26,103 27,102 28,101 29,100 29,99 29,98 28,98 28,97 27,97 26,96 25,96 23,95 22,95 22,94 21,94 20,93 18,91 17,91 16,90 14,88 14,86 13,86 12,84 11,83 11,82 10,80 10,79 10,78 9,78 9,77 9,76 9,75 9,74 8,74 8,73 8,72 8,70 7,69 7,68 7,67 7,66 8,66 8,63 8,62 8,61 8,57 9,56 9,55 10,54 11,54 11,52 12,51 12,50 13,50 13,49 13,48 14,47 15,46 16,45 16,44 17,43 17,42 18,41 19,40 21,39 22,39 25,36 26,35 27,35 28,35 29,34 30,34 30,33 31,33 36,33 37,33 38,33 39,33 39,34 39,35 39,36 39,37 38,38 38,39 37,40 37,41 38,42 38,43 38,44 39,45 39,46 40,46 40,47 41,48 41,49 42,50 43,51 43,52 44,53 45,54 46,54 47,53 48,53 50,52 51,51 51,50 52,50 52,49 52,48 52,47 52,46 51,46 50,45 49,44 48,44 48,43 48,42 48,41 47,40 47,39 46,38 45,38 45,37 45,36 45,35 45,34 44,33 44,32 45,31 45,30 45,26 46,25 46,23 48,22 49,22 50,21 50,20 51,20 51,18 52,16 52,15 53,14 54,13 54,11 55,10 56,9 56,8 57,7 57,6 58,6 59,4 60,4 61,4 62,4 63,3ZM25,45 24,45 23,45 22,45 21,46 21,47 21,48 21,49 20,49 19,48 18,49 17,50 17,51 17,52 18,53 19,54 20,54 21,55 21,56 23,58 24,58 25,57 26,56 26,55 27,54 29,54 30,53 31,52 32,52 33,52 34,51 35,50 34,49 32,48 31,48 30,47 29,47 28,47 26,45 25,45Z","ctfe-series2-15":"M66,2 66,1 67,1 74,1 75,2 76,2 77,3 78,3 78,4 80,5 81,5 82,4 83,4 84,4 85,5 85,6 86,7 86,8 87,9 87,10 87,11 88,12 88,15 87,16 87,17 87,18 87,19 87,20 88,21 88,22 89,22 90,22 91,23 91,24 92,25 92,26 93,26 94,26 95,25 96,24 97,23 97,22 98,21 98,20 99,19 99,18 100,17 100,16 101,15 101,14 102,13 103,13 104,14 105,14 106,15 107,16 108,16 109,17 109,18 109,19 108,20 108,21 107,22 107,23 106,24 106,25 105,26 105,27 104,28 104,29 103,30 103,31 102,32 102,33 101,34 101,35 100,36 100,37 99,38 99,39 98,40 98,42 97,42 97,43 97,44 96,45 96,46 95,46 95,47 95,48 96,49 96,50 97,50 98,50 99,50 100,49 101,49 102,49 103,49 104,48 106,48 107,48 108,48 110,49 111,49 112,50 113,51 113,52 115,54 116,54 117,54 118,54 118,55 119,55 120,55 120,56 121,58 121,59 120,60 120,62 121,62 121,63 121,64 121,66 120,67 120,68 120,69 120,70 121,70 122,71 123,71 124,72 126,72 127,72 128,72 129,72 130,72 130,73 131,73 132,74 133,76 133,77 132,78 132,79 131,81 130,82 129,81 128,81 125,81 124,81 123,81 122,80 120,80 119,80 118,80 114,80 113,80 112,81 111,81 110,81 108,81 107,81 106,81 106,80 105,80 103,78 102,77 101,77 100,77 99,77 98,77 97,78 96,79 97,80 97,81 97,82 98,82 99,83 99,84 99,85 100,86 99,87 99,88 99,89 99,94 99,95 98,96 97,97 96,97 96,98 96,102 95,102 95,103 95,104 95,105 95,106 96,106 97,108 98,108 98,109 99,109 100,110 101,110 103,110 104,110 105,111 106,112 107,113 107,114 108,115 108,116 109,117 110,117 111,118 112,118 114,118 115,119 117,119 118,119 118,120 119,120 121,122 121,123 121,132 122,133 122,134 122,135 120,138 119,138 118,138 117,139 116,139 114,139 113,139 112,140 110,140 109,140 108,140 99,140 96,140 95,141 94,141 83,141 82,142 80,142 79,142 78,141 77,142 76,142 68,142 67,142 66,142 66,141 65,141 56,141 52,141 51,141 50,141 50,140 39,140 38,140 37,140 36,140 35,140 34,140 31,140 30,139 28,139 27,138 26,138 25,138 24,137 23,137 22,136 21,135 21,134 22,133 22,132 22,130 22,129 23,128 23,127 23,122 24,121 24,120 25,120 26,119 28,119 28,118 29,118 29,117 29,116 28,115 27,115 26,114 25,113 24,113 23,112 22,112 22,111 21,111 20,110 19,110 19,109 18,108 17,107 16,107 16,106 15,104 15,102 14,102 13,101 13,99 13,98 13,97 12,96 12,95 12,94 12,93 12,92 12,88 13,87 13,86 14,85 15,84 15,82 16,82 16,81 17,80 17,79 17,78 18,78 18,77 20,77 21,76 23,74 25,74 26,73 27,73 28,72 30,72 31,72 32,72 33,72 34,72 35,73 36,73 37,74 38,74 38,75 38,76 37,77 36,78 35,79 35,80 35,81 35,84 35,85 35,86 36,86 36,87 39,90 40,90 41,91 42,91 43,90 46,88 46,87 46,86 46,84 46,83 47,82 48,81 48,80 49,79 49,78 50,77 51,76 51,75 51,74 50,74 50,73 49,73 48,73 47,72 46,71 46,70 45,70 45,69 44,68 44,67 43,66 43,65 43,64 43,62 43,61 44,60 44,59 46,57 47,57 47,56 48,55 48,54 49,54 50,54 50,53 51,52 52,50 52,49 52,47 52,46 50,44 49,43 48,43 47,43 46,41 45,41 44,42 43,42 42,41 41,40 40,40 40,39 39,38 39,36 38,35 37,34 37,33 37,32 38,31 39,30 39,29 38,28 37,27 36,26 35,25 35,24 35,23 34,22 34,19 34,18 35,18 35,16 36,15 36,14 37,14 38,14 38,13 39,13 40,13 41,12 42,13 43,13 44,12 46,11 46,10 47,9 48,8 49,7 50,7 51,6 51,5 52,5 53,5 54,4 55,4 57,3 58,3 59,3 60,4 62,4 62,3 63,3 65,3 66,2ZM70,104 69,105 69,106 68,108 67,109 66,109 65,110 62,112 62,113 62,114 62,115 63,115 64,116 73,116 74,116 75,115 76,115 77,114 77,112 78,111 78,110 77,109 76,107 75,107 74,107 74,106 73,105 72,104 71,104 70,104Z","ctfe-series2-16":"M79,2 79,1 80,1 83,1 84,1 85,2 89,6 90,6 90,7 91,8 93,10 93,11 94,12 95,13 95,14 95,17 95,18 96,19 96,20 97,21 97,22 97,26 98,27 98,28 99,29 99,30 100,32 100,33 100,34 100,36 100,37 100,38 100,39 101,40 102,40 103,41 104,41 105,42 106,43 107,43 108,42 109,41 110,41 110,40 111,40 112,40 113,40 114,40 114,41 115,42 116,43 117,43 118,43 118,42 119,42 121,42 122,42 123,43 123,44 123,45 123,46 124,46 124,47 125,47 126,48 127,48 128,48 129,49 129,50 129,51 129,52 128,53 129,54 131,56 132,57 132,58 132,59 132,60 131,62 131,63 131,64 132,65 133,66 133,67 133,68 133,69 132,70 131,71 130,71 129,72 128,72 127,72 126,72 125,72 124,72 123,72 122,73 121,73 120,74 119,75 119,76 119,77 118,78 117,79 116,80 116,81 112,85 111,85 110,85 110,86 109,86 108,87 107,87 106,87 106,88 105,88 104,89 103,89 102,90 101,90 100,91 99,92 99,93 100,94 101,95 101,96 101,97 102,98 102,99 102,100 103,101 103,102 102,102 102,103 102,104 102,105 101,106 102,107 103,108 105,109 106,109 107,111 108,112 108,113 109,114 109,115 109,116 110,117 111,118 112,118 113,118 114,118 114,119 115,119 116,119 117,119 118,119 118,120 119,120 120,121 121,122 121,131 122,132 123,133 123,134 124,134 123,135 122,136 121,137 119,137 118,138 117,138 116,138 115,139 114,139 113,139 112,140 110,140 109,140 108,140 102,140 102,141 101,141 100,141 91,141 90,142 81,142 61,142 60,142 59,141 58,141 49,141 48,141 47,140 38,140 37,140 36,140 33,140 32,139 31,139 30,139 29,139 28,138 27,138 26,138 25,137 23,137 22,136 21,135 21,134 21,133 22,132 22,131 22,122 22,121 23,121 24,120 25,120 26,119 27,119 28,119 29,118 30,118 31,117 32,116 33,115 33,114 34,114 34,113 35,112 35,110 36,109 35,108 35,107 34,106 34,105 33,104 33,103 32,102 31,101 30,101 29,101 28,100 27,100 26,98 25,98 25,97 24,96 24,95 23,95 22,95 22,94 18,91 18,90 17,89 15,87 15,86 15,85 14,84 13,83 13,82 13,81 13,80 13,79 12,78 12,77 12,76 12,75 12,74 12,73 12,72 12,71 12,68 13,67 13,66 13,65 14,64 14,62 15,62 15,61 15,60 16,59 16,58 17,58 17,57 18,56 21,53 22,53 22,52 23,52 24,51 25,51 26,50 27,49 29,49 30,49 30,48 34,48 34,49 35,49 36,49 37,50 38,51 38,52 39,53 39,54 39,56 39,57 38,58 37,59 36,60 35,61 34,61 33,61 32,61 31,62 30,62 30,63 27,65 27,66 26,67 26,69 25,70 25,77 25,78 26,78 26,79 27,80 27,81 28,82 29,83 30,83 31,82 32,81 33,80 33,79 34,78 35,78 37,78 38,78 38,79 39,79 40,79 41,79 42,79 42,78 43,78 43,77 43,76 43,75 42,74 42,73 41,72 40,71 40,70 40,69 40,68 41,67 41,66 42,65 42,64 43,63 43,62 44,61 43,60 43,59 43,58 44,57 44,56 45,55 45,54 49,51 49,50 48,49 48,48 47,48 46,47 46,46 47,46 47,45 46,44 44,42 43,41 42,41 42,40 41,39 41,38 41,36 41,35 40,34 39,33 38,33 38,32 37,32 37,31 36,30 35,29 35,28 34,27 34,26 33,26 33,25 33,24 32,23 32,18 33,18 33,17 33,16 34,15 34,14 35,14 35,13 36,12 36,11 37,11 38,11 38,10 40,10 41,9 42,9 43,9 44,10 45,10 46,10 47,11 49,11 50,11 50,12 51,11 52,11 53,10 54,9 55,8 56,8 57,7 58,7 59,6 60,6 61,5 62,5 63,5 64,4 65,4 66,3 67,3 68,3 69,3 70,4 72,4 73,3 74,3 74,2 75,2 78,2 79,2Z","ctfe-series2-17":"M60,2 61,1 62,1 70,1 82,1 83,1 84,2 85,2 86,3 90,7 90,8 91,9 92,10 93,12 92,13 92,14 92,15 93,17 93,18 93,21 93,22 92,23 92,26 93,27 93,28 93,29 93,30 93,31 92,33 92,34 91,35 91,36 91,37 90,38 87,41 86,41 85,42 84,43 84,44 85,45 85,46 86,46 86,47 87,47 88,48 90,50 91,50 92,49 93,48 93,47 93,46 94,45 94,44 94,43 94,42 95,42 95,41 95,40 95,39 95,38 96,38 96,37 96,36 96,35 96,34 97,33 97,32 97,31 97,30 98,29 99,29 100,28 101,27 102,27 105,27 106,27 107,28 109,28 110,28 111,28 112,28 113,29 114,29 116,29 117,29 118,30 119,30 120,30 120,31 121,32 121,33 121,34 122,34 122,35 121,36 121,37 121,38 121,39 120,40 120,41 120,42 120,43 120,46 120,47 121,48 121,49 122,50 122,54 121,55 121,56 121,57 121,58 122,58 122,59 121,60 121,61 121,62 121,63 120,64 120,65 119,66 118,67 118,68 117,69 116,69 115,70 114,71 113,72 112,72 109,75 108,76 107,76 106,77 105,77 104,77 103,76 102,76 101,77 100,77 98,77 98,78 97,78 96,79 95,80 95,81 95,82 96,82 96,83 97,83 98,84 99,85 99,86 99,87 99,88 100,89 100,90 101,90 101,92 102,93 102,94 101,95 101,96 101,98 101,99 100,99 99,100 98,100 97,102 96,103 96,105 97,106 97,107 98,108 100,110 102,110 102,111 103,111 104,112 106,112 107,112 109,114 109,115 110,116 112,118 114,118 114,119 115,119 117,119 118,119 119,120 120,120 122,122 122,123 122,132 123,133 123,134 124,134 123,135 123,136 122,137 120,137 119,138 118,138 117,139 115,139 114,139 114,140 110,140 109,140 108,140 104,140 103,141 102,141 93,141 90,141 89,141 88,142 87,142 78,142 53,142 52,142 51,141 50,141 48,141 47,141 46,141 46,140 37,140 34,140 33,140 32,140 31,140 30,139 29,139 28,139 27,139 26,138 25,138 24,138 23,137 22,137 22,136 21,136 21,135 21,134 22,133 22,132 22,122 23,122 24,120 25,120 26,119 27,118 27,117 27,116 25,114 24,114 23,114 22,114 22,113 23,112 23,111 24,110 25,109 25,108 27,106 28,105 28,104 27,103 27,102 26,102 26,101 25,101 24,101 23,102 21,104 21,105 20,106 19,107 19,108 18,109 15,112 14,112 13,112 13,111 12,110 12,109 13,108 13,107 13,106 13,105 13,104 14,103 14,102 15,101 15,100 15,99 15,98 15,97 15,96 14,95 13,95 12,95 11,96 10,95 10,94 10,93 11,92 11,90 12,88 12,87 13,86 13,84 14,83 14,82 15,82 15,81 14,80 13,80 12,80 11,79 11,78 11,77 11,76 12,75 12,74 13,74 13,73 14,72 14,71 15,70 16,69 16,68 17,67 17,66 18,66 18,65 18,64 17,62 17,61 18,60 20,58 21,57 21,56 22,55 23,54 23,53 23,52 23,51 24,50 28,46 29,46 30,45 30,44 31,44 31,43 32,42 34,42 34,41 35,41 36,41 37,40 42,40 43,40 43,39 44,38 44,37 43,36 43,35 42,34 41,34 40,34 39,34 38,35 37,35 37,34 36,34 36,33 37,32 37,31 37,30 38,29 39,28 39,27 40,26 40,25 40,24 39,23 38,23 37,23 36,23 35,23 35,22 36,21 36,20 37,19 37,18 40,15 41,15 42,15 42,14 44,14 45,13 45,12 45,11 44,10 42,10 41,9 41,8 42,8 43,8 44,7 45,7 46,7 49,7 50,7 50,6 51,6 54,6 55,5 56,4 57,4 58,3 59,2 60,2ZM70,100 69,100 69,101 68,102 67,103 67,105 66,106 65,106 65,107 64,107 63,108 62,109 61,110 61,111 60,112 60,114 61,114 61,115 62,116 63,116 64,116 65,116 66,116 67,116 72,116 73,115 74,115 74,114 75,114 75,112 75,111 76,110 76,109 76,108 76,107 74,105 73,105 73,104 73,103 72,102 72,101 72,100 71,100 70,100Z","ctfe-series2-18":"M80,2 81,1 82,1 82,2 84,2 85,3 86,3 87,4 88,4 89,5 90,5 94,10 95,10 95,11 95,12 96,13 95,14 95,15 95,16 95,17 96,18 96,22 96,23 97,25 97,26 98,27 99,28 99,29 99,34 98,35 98,36 97,37 97,38 96,38 94,40 94,41 94,42 95,43 96,43 97,43 97,42 98,42 98,41 99,40 100,38 101,38 102,38 102,37 103,37 105,36 106,36 106,35 107,35 108,35 109,35 110,35 110,34 111,34 118,34 119,35 121,35 122,35 123,36 124,36 125,37 126,37 126,38 127,39 128,39 129,40 129,41 130,42 131,43 132,44 132,45 133,46 133,48 134,49 134,50 134,58 133,59 133,61 133,62 132,63 132,64 131,65 131,66 130,66 130,67 129,68 128,69 128,70 128,74 127,74 127,75 126,76 126,77 125,78 122,81 121,81 120,82 119,83 118,83 117,83 115,84 114,84 112,84 111,85 110,85 109,85 108,86 108,87 108,88 108,89 110,90 110,91 111,92 111,93 111,94 112,94 112,98 111,99 111,100 111,102 110,102 109,104 109,105 109,106 110,106 110,107 112,107 113,108 114,108 115,108 116,109 117,109 119,112 120,114 121,115 121,116 121,118 121,119 122,120 124,122 124,123 125,132 125,133 126,134 127,134 127,135 126,135 125,136 124,137 123,137 122,137 122,138 121,138 120,138 119,138 118,139 117,139 116,139 115,139 114,140 113,140 112,140 111,140 110,140 106,140 106,141 105,141 104,141 99,141 98,141 98,142 97,142 88,142 53,142 52,142 51,141 50,141 47,141 46,141 45,140 34,140 33,140 31,140 30,139 29,139 27,139 26,139 26,138 25,138 24,138 23,138 22,137 21,137 20,136 19,135 19,134 20,133 20,132 20,131 21,122 21,121 22,120 23,119 24,119 25,118 25,117 26,116 26,115 27,114 28,113 28,112 28,111 28,110 27,109 26,109 25,108 24,108 23,107 22,107 21,107 20,106 19,105 18,105 16,104 15,103 14,102 13,101 12,101 11,101 10,102 10,103 9,103 8,102 7,101 7,99 6,98 5,98 5,97 5,96 5,95 6,94 6,90 7,89 7,88 7,87 7,86 8,85 9,85 10,84 11,83 13,83 14,82 14,81 15,81 15,80 16,80 17,80 18,80 19,80 20,80 21,80 22,80 23,80 24,80 25,80 26,80 27,79 27,78 28,78 27,77 27,76 27,75 26,74 25,73 25,72 25,71 24,70 22,68 21,67 21,66 21,65 20,64 20,63 21,62 21,60 22,59 23,58 23,57 24,56 29,50 30,50 31,49 32,49 33,48 36,45 36,44 37,34 37,33 37,32 37,31 38,30 38,29 39,28 39,26 40,26 40,25 41,23 41,22 42,21 42,20 43,19 43,18 44,18 44,17 46,15 47,14 47,13 48,13 49,12 53,9 54,8 55,7 56,7 57,6 58,5 59,5 60,5 61,4 62,4 63,3 64,3 65,3 70,3 71,3 72,2 73,2 75,2 76,2 77,3 78,3 79,2 80,2ZM73,101 72,102 66,108 64,109 63,109 62,110 62,111 60,111 59,111 58,112 57,112 56,112 56,113 56,114 56,115 57,115 58,116 66,116 81,116 82,115 83,114 84,113 84,112 85,111 85,110 85,109 85,108 84,107 80,103 79,103 78,102 77,102 76,102 75,101 74,101 73,101Z","ctfe-series2-19":"M68,2 68,1 69,1 70,2 71,2 72,3 73,3 74,4 75,5 76,5 79,8 80,8 82,8 83,9 84,9 85,9 88,9 89,9 90,10 91,10 92,11 93,11 94,11 94,12 95,12 97,13 98,13 99,13 100,12 101,12 102,12 103,11 104,11 105,11 109,11 110,11 110,12 110,13 110,14 111,14 112,14 113,14 114,15 115,15 116,16 116,18 116,19 116,20 116,21 116,24 115,25 115,26 115,27 114,28 114,29 113,30 114,31 113,33 113,34 112,34 112,36 112,37 112,38 111,39 111,40 109,42 108,43 109,44 110,46 109,46 109,47 109,48 110,49 110,50 109,51 107,54 106,54 105,55 104,55 103,55 102,56 101,57 100,57 99,58 99,59 99,60 100,61 102,63 102,64 103,65 103,66 103,67 103,68 102,69 102,70 102,71 103,72 103,73 103,74 104,74 104,78 103,78 103,79 103,80 102,81 101,82 101,83 102,84 103,85 103,86 104,87 104,88 107,90 107,91 109,91 110,92 110,94 111,94 111,95 111,96 110,97 110,98 110,99 109,100 109,101 108,102 108,103 108,104 109,105 110,106 109,108 108,109 108,110 108,111 108,112 109,112 110,113 112,113 113,114 114,114 114,115 116,116 116,117 117,118 117,119 119,121 120,121 121,122 122,122 123,123 124,124 124,125 124,130 125,131 125,132 126,133 127,133 128,134 129,134 130,135 129,136 128,137 127,137 126,137 126,138 125,138 124,138 123,138 122,139 120,139 119,139 118,139 118,140 116,140 115,140 114,140 109,140 108,141 107,141 106,141 96,141 95,142 94,142 86,142 50,142 49,141 48,141 38,141 37,141 36,140 32,140 31,140 30,140 27,140 26,139 25,139 23,139 22,139 22,138 20,138 19,137 18,137 17,136 17,135 18,134 21,132 21,131 21,130 21,125 21,124 22,123 23,122 24,122 25,121 26,121 27,121 28,121 29,120 31,120 32,120 33,120 34,120 36,120 37,119 38,119 42,115 42,114 42,113 41,112 40,111 39,111 38,111 37,110 36,110 35,110 34,110 34,109 33,109 32,109 31,108 30,108 30,107 29,107 28,106 27,105 26,105 26,104 25,104 23,102 23,101 22,100 20,98 19,97 19,96 19,95 18,94 17,94 17,92 17,91 16,90 16,89 16,88 15,87 15,86 15,79 15,78 16,77 16,75 16,74 16,73 16,72 17,71 17,70 18,69 18,67 19,66 19,65 19,64 20,63 20,62 24,58 25,58 26,58 26,57 28,57 29,57 30,56 33,56 34,57 35,57 36,57 37,57 38,56 39,55 39,54 40,54 40,53 40,52 40,51 42,49 43,49 43,48 43,47 42,46 40,45 39,44 38,44 36,41 35,40 35,39 34,38 33,38 33,37 32,36 31,35 31,34 30,33 29,32 29,31 28,30 27,29 28,28 29,27 30,27 31,26 32,26 33,25 34,25 35,26 36,27 38,29 39,30 40,31 42,33 42,34 43,35 46,38 46,39 46,40 46,41 47,42 47,43 48,44 48,45 49,45 50,45 51,46 52,46 53,46 54,45 54,44 53,43 52,42 51,41 50,39 50,38 51,38 51,37 50,35 50,34 51,33 51,32 52,31 52,30 53,30 53,29 53,28 53,27 52,26 52,25 52,24 52,23 52,22 53,22 53,20 54,19 55,18 55,16 55,15 55,14 56,14 56,13 57,11 57,10 58,9 58,8 59,7 59,6 60,6 60,5 61,4 62,3 64,2 65,3 66,3 67,2 68,2ZM67,108 66,108 66,109 65,110 65,111 64,112 62,115 61,115 61,116 61,117 62,118 63,118 63,119 64,119 66,119 67,119 68,118 69,118 78,118 79,118 80,118 81,119 82,119 85,119 86,119 86,118 87,117 87,116 87,115 86,114 85,114 84,113 81,110 80,110 79,111 78,111 77,111 76,112 73,112 72,111 71,110 71,109 70,108 69,108 68,108 67,108Z","ctfe-series2-20":"M60,2 61,1 62,1 68,1 69,1 70,2 70,3 71,3 72,4 72,5 74,6 74,7 75,7 85,7 86,7 87,8 88,8 89,9 90,9 90,10 92,10 93,11 94,11 95,12 96,11 97,11 98,11 99,11 100,10 101,11 102,11 103,11 104,12 106,14 107,14 107,15 107,20 107,21 106,22 105,23 105,25 105,26 104,26 104,27 105,28 105,29 105,30 105,31 104,33 104,34 103,34 103,35 102,36 102,37 101,38 100,39 99,40 99,41 99,42 99,43 99,44 99,45 99,46 98,47 98,49 97,50 96,51 95,52 94,53 94,54 95,55 96,56 96,57 97,58 97,59 97,60 97,61 96,62 97,63 97,64 98,65 99,65 100,66 101,67 101,68 101,69 101,70 102,70 102,71 103,72 103,73 103,74 104,74 103,75 103,76 103,77 102,78 102,79 103,80 103,82 104,84 104,85 104,86 105,87 105,88 106,89 106,90 107,90 108,91 109,92 110,92 110,93 111,93 112,93 113,94 115,96 115,97 116,98 116,101 116,102 116,103 116,104 115,105 115,106 114,107 114,108 115,109 116,110 116,111 116,112 116,113 116,114 116,117 116,118 117,119 118,119 118,120 119,120 120,121 121,121 122,121 122,122 123,123 124,124 124,131 124,132 125,133 126,133 127,133 128,134 129,135 128,136 126,137 125,137 124,138 122,138 122,139 121,139 118,139 117,139 116,139 115,140 114,140 113,140 112,140 111,140 106,140 106,141 105,141 104,141 96,141 95,142 94,142 86,142 46,142 45,142 44,141 43,141 34,141 33,141 32,140 28,140 27,140 26,140 23,140 22,139 21,139 20,139 19,139 18,138 16,138 15,138 14,137 13,137 12,136 12,135 12,134 14,132 15,132 15,131 15,123 16,122 19,118 20,118 20,117 20,116 20,110 20,109 19,108 19,106 18,106 17,104 16,102 14,100 13,99 13,98 12,97 12,96 12,95 12,94 9,92 9,91 8,90 8,88 9,87 9,86 9,81 9,80 10,79 10,78 11,78 11,77 12,76 12,73 12,72 12,71 16,67 17,66 17,65 17,55 18,54 19,53 19,52 20,51 20,50 24,47 24,46 25,45 25,44 26,43 26,42 27,42 27,41 27,38 27,37 28,36 29,35 30,35 30,34 31,33 32,33 33,33 34,32 35,32 37,30 37,28 38,27 43,22 44,22 45,21 46,21 47,20 48,20 49,20 50,20 53,17 54,16 55,15 55,14 55,10 55,9 55,8 56,6 60,2Z","ctfe-series2-21":"M53,2 54,1 55,1 56,1 57,2 58,2 58,3 59,3 60,4 66,9 66,10 67,11 67,12 67,13 68,14 68,15 68,16 69,17 70,17 71,16 72,16 74,15 75,15 82,15 83,15 84,15 86,16 87,17 88,17 89,17 90,18 92,18 93,18 94,17 95,16 96,15 97,15 98,14 99,13 100,13 101,13 102,12 103,12 104,12 104,13 104,14 104,19 104,20 104,21 103,22 103,23 103,24 102,25 101,26 101,27 100,28 100,31 101,32 101,33 101,34 101,36 101,37 100,38 97,41 97,42 96,43 96,44 96,45 96,46 101,50 102,51 105,51 106,51 107,52 109,52 110,52 111,53 112,53 113,54 114,55 116,56 117,56 118,57 119,57 120,58 123,61 123,62 124,63 124,64 126,65 126,66 126,67 127,68 127,69 126,70 126,71 124,72 122,73 121,73 120,74 119,74 114,74 113,74 112,75 111,76 110,76 109,76 108,76 106,75 103,72 102,72 94,72 93,72 92,72 90,74 90,75 89,76 89,77 88,78 89,79 89,80 91,82 92,84 92,85 94,86 94,87 96,87 97,87 98,88 99,88 99,89 100,90 100,91 101,92 101,93 102,94 102,97 102,98 103,98 103,99 104,100 104,102 104,103 104,104 106,106 107,106 108,107 109,107 110,107 111,108 112,108 113,109 114,109 115,110 116,112 116,113 116,114 117,115 117,116 118,117 118,118 119,119 120,120 122,121 124,121 125,122 126,123 126,124 127,125 127,126 127,131 127,132 128,133 130,135 130,136 129,137 128,137 127,138 126,138 125,138 124,139 123,139 122,139 121,139 120,139 119,140 117,140 116,140 115,140 114,140 111,140 110,141 109,141 101,141 100,142 99,142 90,142 43,142 42,142 42,141 41,141 34,141 33,141 32,140 29,140 28,140 27,140 26,140 24,140 23,139 22,139 19,139 18,139 18,138 16,138 15,137 14,137 13,136 13,135 14,134 16,132 16,131 17,124 17,123 19,122 19,121 20,121 21,121 22,120 23,120 24,120 25,120 26,120 26,119 27,119 29,119 29,118 30,118 30,117 30,115 30,114 29,114 28,112 27,112 26,111 25,111 24,110 22,108 21,107 20,107 18,105 18,104 17,103 16,102 15,101 15,100 15,99 14,98 13,97 13,96 13,95 12,94 12,93 12,91 11,90 11,89 11,82 11,81 11,80 12,79 12,78 12,77 13,76 13,75 13,74 14,74 15,74 15,73 16,73 16,74 16,75 16,76 16,77 16,78 16,80 16,81 16,82 16,84 17,85 17,86 18,87 18,89 19,90 20,91 21,91 22,91 23,90 24,89 24,88 24,87 24,86 24,84 25,83 25,82 25,81 26,80 27,79 27,78 26,77 26,75 25,74 25,73 25,72 25,71 25,70 24,69 24,68 24,67 24,66 23,65 23,64 24,62 24,61 24,60 25,59 25,58 25,57 25,56 26,55 26,54 27,54 27,52 28,51 29,50 29,49 30,48 31,47 31,46 32,46 32,45 33,43 33,42 40,36 42,35 44,34 44,33 45,33 46,32 47,31 48,31 49,30 50,29 51,29 52,29 54,28 55,27 56,27 57,26 57,25 56,24 56,23 55,23 54,23 54,22 53,22 52,22 52,21 51,20 51,19 51,18 50,18 50,16 49,15 49,14 49,11 49,10 50,10 50,9 50,8 50,7 51,6 51,5 52,4 52,3 53,2ZM63,97 62,98 62,99 61,99 61,100 60,101 60,102 59,102 58,102 57,103 56,103 55,104 54,104 54,105 53,106 53,107 53,108 53,109 52,110 50,112 50,113 50,114 50,115 51,116 52,117 53,117 54,117 55,117 56,116 57,116 57,115 57,114 57,112 57,111 58,110 59,110 59,109 60,109 69,109 71,109 72,109 73,108 74,108 74,107 74,106 75,105 75,104 74,103 73,102 72,101 72,100 70,98 69,98 68,97 67,97 64,97 63,97Z","ctfe-series2-22":"M70,3 71,3 74,3 75,3 76,4 77,4 78,4 80,4 81,4 82,4 86,4 87,4 89,5 90,5 91,6 96,11 96,12 96,14 97,14 97,15 97,16 97,18 97,19 98,20 101,23 101,24 102,25 104,27 105,27 106,27 107,28 108,29 109,29 110,29 112,29 113,29 113,30 114,30 114,31 114,33 114,34 113,34 111,37 110,38 110,37 109,37 108,38 107,37 106,37 105,37 104,38 103,38 102,39 99,42 99,43 99,44 100,45 101,45 103,45 104,45 104,46 105,46 105,48 106,49 106,50 107,50 108,51 110,52 111,53 111,54 111,55 112,56 113,58 114,58 115,58 116,57 118,57 119,56 120,56 121,56 122,56 122,55 123,54 123,53 123,52 124,51 125,52 125,53 126,54 127,54 127,55 129,55 130,56 132,58 132,59 132,62 132,63 130,64 128,65 127,65 126,65 125,65 124,66 123,66 122,66 121,67 120,67 119,67 118,67 117,68 117,69 117,70 118,70 119,72 120,73 120,74 119,75 119,76 119,77 118,78 117,78 117,79 117,80 116,81 115,82 114,82 114,83 113,83 112,83 111,84 110,84 105,84 104,84 103,84 102,83 101,83 100,83 97,83 96,83 95,84 94,85 93,85 92,85 91,85 90,86 89,85 88,85 87,85 87,86 86,86 86,87 86,88 87,89 88,90 89,91 90,91 91,92 92,92 93,93 94,93 95,94 95,95 96,95 97,96 98,97 99,98 99,102 99,103 98,104 98,105 97,106 97,107 96,108 96,110 97,110 97,111 98,111 98,112 99,112 100,113 102,113 102,114 103,114 104,114 105,114 106,115 107,115 108,115 109,116 113,119 114,120 115,120 116,120 117,121 118,121 119,121 120,122 121,122 122,123 122,124 122,125 122,126 122,127 122,128 122,130 122,131 123,132 124,134 125,134 126,134 127,134 127,135 127,136 126,136 125,137 124,137 123,138 122,138 121,139 120,139 118,139 117,139 116,139 115,140 114,140 113,140 112,140 111,140 108,140 107,141 106,141 98,141 97,142 96,142 87,142 42,142 41,141 40,141 33,141 32,141 31,140 28,140 27,140 26,140 23,140 22,139 21,139 19,139 18,139 18,138 16,138 15,137 14,137 13,136 13,135 13,134 14,134 15,134 16,133 16,132 16,131 16,126 17,125 17,124 17,123 18,123 18,122 19,122 20,121 21,121 22,121 22,120 23,120 24,120 25,120 26,120 28,120 29,119 30,119 31,119 32,119 33,118 36,115 36,114 36,113 36,112 36,111 33,109 31,108 30,108 29,107 28,107 27,107 26,106 25,105 24,105 23,104 22,104 22,103 21,103 15,97 15,96 14,95 14,94 13,94 13,93 13,92 12,91 12,90 11,89 11,88 11,87 11,86 10,85 10,84 10,77 10,76 11,75 11,74 11,73 11,72 12,70 13,68 13,67 14,66 14,65 15,64 15,63 16,62 17,61 17,60 18,60 18,59 19,59 20,58 21,57 22,57 22,56 23,56 24,55 25,55 26,55 27,55 28,55 29,56 29,57 27,58 26,58 25,58 24,59 22,61 21,62 21,63 20,64 20,65 19,66 19,67 18,68 18,70 17,70 17,72 17,73 16,74 16,82 16,83 17,84 17,85 17,86 17,87 18,88 18,89 19,90 20,91 20,92 21,92 22,92 23,92 23,91 24,90 24,88 24,87 24,86 24,85 25,84 26,83 27,82 27,81 26,80 26,79 25,78 25,77 26,76 26,75 27,74 28,73 29,72 29,71 29,70 30,70 30,69 31,69 32,69 33,68 34,68 34,67 35,67 36,66 37,65 37,64 39,62 40,61 39,60 38,59 37,58 35,58 34,57 31,57 30,57 30,56 31,55 32,54 33,53 33,52 34,51 35,51 36,50 38,48 38,47 38,46 37,46 37,45 38,44 39,43 40,43 41,42 41,41 41,40 40,39 38,39 38,38 37,37 36,37 35,36 35,35 34,34 33,34 33,33 33,32 32,30 32,29 32,28 32,27 32,26 32,24 33,23 33,22 34,22 34,20 35,19 36,18 37,17 37,16 38,15 39,15 40,14 41,13 42,13 43,12 49,12 50,13 51,13 52,14 53,14 54,14 55,14 56,13 58,11 59,10 59,9 60,8 60,7 62,6 62,5 64,5 65,5 66,4 67,4 69,4 70,3ZM90,47 90,48 89,48 88,48 86,48 86,49 85,49 85,50 84,50 84,54 84,55 83,56 83,57 84,58 85,59 85,60 87,62 88,62 89,62 90,61 90,60 90,57 90,56 91,55 92,55 92,54 93,54 93,53 93,50 93,49 92,48 92,47 91,47 90,47ZM63,104 62,104 58,109 57,110 56,111 54,114 53,114 53,115 53,116 53,117 54,117 54,118 55,118 64,118 76,118 77,118 78,117 78,116 78,115 77,114 76,114 76,113 74,113 73,112 73,110 72,110 72,109 71,109 70,108 69,107 68,107 67,107 66,106 64,104 63,104Z","ctfe-series2-23":"M68,2 68,1 69,1 75,1 76,1 77,2 78,2 79,3 80,3 81,4 82,4 82,5 83,5 84,5 85,6 87,8 88,9 89,10 94,15 95,16 96,16 97,16 98,16 99,16 100,17 101,17 102,17 102,18 105,20 105,21 105,22 106,22 107,23 107,24 107,25 107,26 108,27 108,29 107,30 106,31 106,32 106,34 106,35 105,36 105,38 105,39 105,40 105,41 106,42 106,46 105,47 105,48 105,49 104,50 103,51 102,51 102,52 101,52 100,53 99,53 97,55 96,56 95,56 94,57 93,58 92,58 91,59 90,59 90,60 87,62 87,63 87,64 88,64 89,64 90,64 90,63 91,63 92,63 93,62 94,62 94,61 95,61 97,61 98,61 99,60 100,60 102,59 103,59 104,58 105,58 106,57 107,58 108,58 109,58 110,57 111,57 112,57 113,57 114,57 114,56 115,56 116,56 119,56 120,56 121,56 122,56 123,55 124,55 125,54 126,53 126,52 125,51 125,50 124,49 125,48 126,48 127,48 127,49 127,50 128,50 128,53 127,54 127,55 126,56 124,58 123,58 118,58 117,59 115,60 115,61 115,62 114,62 114,63 113,63 112,64 111,64 111,65 111,66 110,66 108,68 108,69 108,70 108,71 108,72 108,75 108,76 108,77 107,78 107,79 106,80 105,81 105,82 104,82 103,84 102,84 102,85 101,85 100,85 98,85 97,85 96,86 95,87 95,88 95,89 96,90 97,91 97,92 97,93 97,94 98,94 99,96 100,97 100,98 100,99 99,100 99,101 99,103 99,104 100,105 100,106 101,106 101,107 102,108 103,109 104,109 105,109 106,110 107,111 108,111 110,112 111,113 111,114 112,115 112,116 113,117 113,118 115,119 117,120 118,120 119,121 120,121 122,121 122,122 124,124 124,125 124,130 125,131 125,132 127,134 128,134 129,135 128,136 128,137 127,137 126,137 125,138 124,138 122,138 121,139 120,139 118,139 117,139 116,140 114,140 113,140 112,140 108,140 107,141 106,141 97,141 96,142 95,142 86,142 43,142 42,142 42,141 41,141 33,141 32,141 31,140 27,140 26,140 25,140 23,140 22,139 21,139 19,139 18,139 18,138 17,138 16,138 15,138 14,137 13,137 12,137 12,136 12,135 12,134 13,134 13,133 14,133 14,132 15,132 15,131 16,130 16,123 16,122 17,122 18,121 19,121 20,120 21,120 22,120 23,120 25,120 26,119 27,119 28,119 29,119 30,118 31,116 32,115 32,113 31,112 31,111 30,110 28,110 27,109 26,109 25,109 24,109 22,108 21,107 20,107 19,107 18,106 18,105 17,105 16,104 15,103 14,103 13,102 10,100 10,99 10,98 9,98 9,97 8,96 8,95 7,94 7,92 6,91 6,90 5,90 5,89 5,88 5,87 5,86 4,86 4,78 5,78 5,77 5,76 5,75 5,74 6,74 6,73 7,72 7,71 7,70 8,70 8,69 9,68 9,67 10,66 12,64 13,64 14,63 16,63 17,62 18,61 25,61 26,61 26,62 27,62 28,63 29,63 30,64 31,65 31,66 32,67 33,67 34,67 34,66 35,66 35,65 35,62 34,61 31,58 30,57 29,56 28,56 27,56 24,56 23,55 22,54 23,53 26,49 27,49 29,48 30,48 31,47 32,47 33,47 37,47 38,47 38,46 39,46 39,45 39,44 38,43 36,41 35,40 35,39 33,37 32,36 32,35 33,34 35,34 35,33 37,33 38,33 38,32 39,32 40,32 41,32 42,32 43,31 44,31 45,31 46,31 46,32 50,32 50,31 51,31 53,29 53,28 53,21 54,20 54,18 55,18 55,17 56,15 56,14 57,14 57,13 58,12 58,11 59,10 60,9 60,8 65,3 66,3 67,2 68,2ZM62,103 61,104 58,106 58,107 57,108 55,110 54,111 53,111 52,112 50,114 49,114 49,115 49,116 49,117 50,117 50,118 51,118 60,118 66,118 67,117 68,117 74,117 75,117 76,118 77,118 78,118 79,117 80,116 81,114 82,113 82,112 82,111 82,110 81,110 80,109 79,108 78,108 75,104 74,104 68,104 67,103 66,103 62,103Z","ctfe-series2-24":"M41,2 42,1 49,1 53,1 54,1 54,2 55,2 56,3 57,3 58,4 60,6 61,6 62,7 62,8 63,8 63,9 64,10 65,10 66,10 67,9 67,8 68,7 70,7 70,6 72,6 73,5 74,5 76,5 77,5 78,6 80,6 81,6 82,7 83,7 84,8 85,8 86,9 87,9 88,10 89,10 90,11 91,11 92,12 93,12 94,12 95,12 96,11 97,11 98,10 99,10 100,10 101,9 102,9 106,9 107,10 108,11 108,15 107,16 107,17 107,18 107,19 106,20 106,22 105,22 105,23 105,24 104,25 104,26 103,26 103,27 102,28 102,29 101,30 101,31 100,32 100,33 100,34 98,36 97,37 97,38 96,38 96,39 96,40 96,41 95,42 94,42 93,44 90,47 89,47 89,48 89,49 88,50 88,51 86,53 85,53 84,54 83,54 82,54 81,54 80,54 80,55 80,56 80,57 80,58 83,61 84,61 85,62 86,62 86,63 87,63 88,63 89,62 91,60 91,59 92,58 93,57 94,57 96,56 97,56 98,55 99,55 100,55 101,55 102,55 102,56 104,56 105,56 106,56 106,57 107,57 109,59 109,60 110,61 110,62 111,63 112,64 113,64 122,65 123,65 124,65 125,65 125,66 125,67 125,68 125,69 124,70 124,71 124,72 124,73 124,74 123,75 123,76 123,77 123,78 122,79 122,80 122,82 121,83 121,84 121,85 121,86 120,87 120,88 120,89 120,90 120,92 119,93 119,94 119,96 119,97 119,98 118,98 118,99 118,100 118,101 117,102 116,102 107,102 106,102 106,101 104,101 103,101 102,101 102,102 101,102 101,103 101,106 102,107 102,108 103,109 104,110 105,111 106,111 107,112 108,112 109,112 110,112 110,113 111,113 112,113 113,114 114,115 114,117 115,118 116,119 116,120 117,120 118,120 119,121 120,121 122,121 122,122 123,122 124,123 125,123 126,124 126,125 126,126 126,131 126,132 127,133 129,135 130,136 129,137 128,137 127,138 126,138 125,138 124,138 123,139 122,139 121,139 120,139 119,140 117,140 116,140 115,140 114,140 110,140 110,141 109,141 108,141 100,141 99,142 98,142 90,142 44,142 43,142 42,141 34,141 33,141 32,140 28,140 27,140 26,140 23,140 22,139 21,139 18,139 17,138 15,138 14,137 13,137 13,136 13,134 14,134 15,133 16,132 16,131 17,124 17,123 18,122 19,122 20,121 21,121 22,120 23,119 23,118 23,117 23,116 23,115 24,114 24,113 25,111 25,110 27,108 27,107 26,106 25,106 25,105 23,105 22,104 21,103 21,102 20,102 19,100 19,99 19,98 19,97 18,96 19,95 20,94 20,93 20,90 21,90 21,89 21,88 22,87 24,85 25,85 26,84 27,83 28,83 28,82 28,81 28,80 25,77 24,76 24,75 24,74 24,73 24,72 24,71 25,70 25,65 25,64 26,64 26,63 27,63 28,62 30,60 30,59 31,58 32,58 32,57 34,57 35,56 38,56 39,56 40,55 40,54 40,53 39,52 38,52 38,51 37,51 36,51 35,50 34,49 33,48 32,48 32,47 32,46 32,45 32,44 34,42 35,42 36,42 37,43 38,43 38,44 39,44 40,45 41,45 42,46 43,47 44,47 45,48 46,48 46,49 47,49 48,50 49,50 50,50 50,49 52,48 52,47 53,46 54,45 54,44 54,43 53,42 52,41 52,40 51,38 51,37 50,36 50,35 50,34 49,33 49,32 48,31 48,27 49,26 49,25 48,24 46,22 46,21 45,21 44,20 44,19 42,18 42,17 41,16 41,14 40,13 40,5 40,4 41,3 41,2ZM112,66 111,67 110,68 109,69 109,70 109,73 109,74 108,75 108,76 108,77 108,78 106,79 106,80 106,81 106,82 105,82 105,83 105,84 104,85 104,86 102,87 102,89 101,90 100,91 101,92 101,93 101,94 101,95 100,96 100,97 100,98 101,99 102,99 102,100 104,100 105,100 106,100 108,100 114,100 115,100 116,99 116,98 117,98 117,97 117,96 117,95 117,94 118,94 118,91 118,90 119,89 119,88 119,86 119,85 120,84 120,83 120,82 120,81 120,80 121,79 121,78 121,76 121,75 122,74 122,73 122,72 123,71 123,70 123,68 123,67 122,67 122,66 121,66 113,66 112,66Z","ctfe-series2-25":"M51,2 51,1 52,1 53,1 53,2 54,4 54,5 54,6 55,7 55,9 56,10 57,10 58,10 59,9 59,8 59,7 59,6 60,5 60,4 61,3 61,2 62,2 62,1 63,1 64,1 64,2 64,6 65,7 65,8 65,9 66,10 67,11 68,13 69,13 70,13 71,12 72,12 73,11 74,11 75,11 76,10 77,10 81,10 82,10 82,11 83,11 84,11 85,11 86,11 87,12 88,12 89,12 90,12 91,12 92,13 93,13 96,16 96,17 97,18 97,20 98,21 98,22 99,22 99,23 99,24 100,25 99,26 99,28 98,29 98,30 97,31 96,32 95,32 92,29 91,29 90,29 89,30 88,32 88,33 88,34 89,35 90,35 91,34 92,35 93,35 94,35 94,34 95,34 96,34 96,35 96,36 96,37 96,39 96,40 96,41 95,42 95,43 95,44 94,45 94,46 94,47 95,47 96,48 97,47 98,47 99,47 100,47 101,46 102,46 103,46 104,45 105,45 114,45 114,44 116,43 117,43 118,43 119,43 120,43 121,44 123,44 124,44 125,44 126,44 127,45 128,45 129,46 130,47 134,47 135,47 135,48 134,49 132,49 131,50 130,51 130,52 129,53 128,54 127,54 126,55 125,56 124,56 123,56 122,57 121,57 120,58 119,58 118,58 117,58 116,59 115,59 114,59 114,60 113,60 112,61 112,62 112,63 112,64 112,72 112,73 112,74 111,74 111,75 111,76 110,77 108,79 107,79 106,80 105,80 105,81 105,82 106,82 107,83 107,85 107,86 108,86 108,94 107,94 107,95 106,95 105,96 104,96 102,98 102,99 102,101 102,102 101,102 101,103 101,104 100,105 101,106 101,107 101,108 101,109 102,109 102,110 104,110 105,111 106,111 106,112 108,112 109,112 110,112 110,113 111,113 111,114 112,114 112,115 113,117 113,118 114,119 115,120 116,120 117,120 118,121 120,121 121,122 122,124 123,124 123,125 123,134 123,135 123,136 122,137 121,137 118,137 117,138 116,138 115,138 114,138 114,139 113,139 110,139 109,139 108,139 107,140 102,140 101,140 100,140 99,140 90,140 85,140 84,141 83,141 82,141 74,141 64,141 63,141 62,141 62,140 53,140 47,140 46,140 45,140 38,139 37,139 36,139 31,139 30,139 30,138 29,138 28,138 27,138 26,137 25,138 24,137 22,137 22,136 21,136 21,135 21,134 21,133 22,132 22,131 22,123 23,122 24,122 24,121 26,121 27,120 28,120 29,120 30,120 31,120 32,119 33,119 34,119 35,119 36,119 37,118 38,117 38,116 39,115 40,114 41,113 41,112 41,111 40,110 39,110 38,110 37,111 36,111 35,111 34,111 33,111 32,112 31,112 30,113 29,114 28,115 26,115 25,115 22,113 21,113 19,113 18,114 17,114 16,115 15,115 14,115 14,114 13,114 13,113 14,112 14,111 15,110 16,109 16,108 17,107 17,106 19,104 20,103 19,102 18,101 15,101 14,101 13,100 12,100 12,99 12,98 13,97 14,97 14,96 15,96 16,95 17,95 18,94 19,93 21,93 22,92 23,91 24,91 25,91 26,91 26,90 27,90 27,89 27,88 26,87 22,83 22,82 21,82 21,81 22,80 23,80 24,80 25,80 26,80 27,80 28,79 28,78 28,77 27,76 27,75 27,74 27,73 28,73 29,73 30,73 31,74 32,74 33,75 34,75 35,75 36,75 37,74 38,73 39,74 40,75 41,75 42,76 43,76 44,77 45,77 46,76 47,75 47,74 47,73 48,72 47,71 47,70 47,68 47,67 47,66 48,66 48,65 50,64 50,63 50,62 51,61 51,59 51,58 52,57 52,56 53,55 53,54 54,54 54,53 54,52 53,51 52,51 51,51 50,51 49,50 48,50 47,50 46,51 45,50 44,49 44,48 43,47 42,47 41,46 40,46 39,45 39,44 39,42 38,41 37,40 37,39 36,38 36,37 36,36 36,35 36,34 37,34 37,33 37,32 37,31 36,30 35,29 35,28 35,27 35,25 35,24 36,23 37,23 38,24 39,24 40,24 41,23 41,22 40,22 40,21 39,19 39,18 39,17 39,16 39,15 40,14 40,13 40,12 40,11 41,10 42,10 43,10 43,12 43,13 44,14 45,15 45,16 48,18 48,19 49,19 50,19 50,18 50,17 49,16 49,14 48,13 48,12 48,11 48,10 48,9 48,8 48,7 48,6 49,5 49,4 49,3 50,2 51,2ZM71,101 70,102 69,103 67,104 67,105 67,106 66,106 64,108 64,109 63,110 59,114 59,115 60,116 60,117 61,117 62,117 70,117 78,117 79,117 80,116 81,116 81,115 81,114 82,113 82,112 82,111 81,110 80,109 80,108 80,107 79,106 76,102 75,102 74,102 74,101 73,101 72,101 71,101Z","ctfe-series2-26":"M72,7 73,7 74,7 75,8 76,8 77,8 78,8 78,9 79,9 80,9 83,9 84,9 85,10 86,10 86,11 88,12 88,13 89,14 89,15 90,16 91,17 91,18 91,19 92,20 92,21 94,22 94,23 96,23 97,23 98,24 99,24 100,25 101,25 102,26 102,27 103,27 103,28 103,29 104,30 103,31 102,31 100,31 99,31 98,31 98,32 97,32 96,33 95,33 94,33 94,34 93,34 92,35 91,36 91,37 91,38 92,38 92,39 95,42 95,43 94,43 94,44 93,44 93,45 92,46 92,48 93,49 93,50 95,52 96,53 97,54 98,54 99,53 101,51 102,51 103,51 104,50 105,50 106,50 107,49 109,49 110,49 110,48 111,49 112,49 113,49 116,49 117,49 118,50 119,50 120,50 121,51 122,51 122,52 123,52 125,54 125,55 126,56 127,57 127,58 128,59 128,60 128,61 128,62 125,64 125,65 124,66 125,66 125,67 125,68 125,71 125,72 125,73 124,74 124,75 124,76 123,77 123,78 122,79 119,82 118,83 117,83 116,84 115,84 114,84 110,84 109,84 107,83 106,83 105,82 104,82 102,82 101,83 100,83 98,83 97,84 96,84 96,85 96,86 96,87 98,89 100,89 100,90 101,91 102,92 102,94 103,94 103,95 103,99 103,100 102,101 102,102 101,102 101,103 101,104 100,105 100,106 101,107 101,108 102,109 104,109 105,110 106,111 107,111 108,111 109,111 110,112 111,113 111,114 112,114 112,115 113,116 113,117 113,118 114,119 115,120 116,120 118,120 118,121 119,121 120,121 121,122 122,123 122,124 122,132 123,133 123,134 123,135 123,136 122,136 122,137 121,137 120,137 118,137 117,138 116,138 114,138 113,139 112,139 109,139 108,139 107,139 106,140 101,140 100,140 99,140 98,140 90,140 78,140 78,141 77,141 76,141 69,141 68,141 67,141 66,140 58,140 49,140 48,140 47,140 46,140 38,139 37,139 34,139 33,139 32,138 31,138 29,138 28,138 27,137 26,137 25,137 24,136 23,136 22,136 21,135 21,134 22,133 22,132 22,123 23,122 24,122 24,121 25,121 26,121 26,120 27,120 28,120 29,120 30,119 31,119 32,118 32,117 32,116 33,115 33,114 34,113 35,113 35,112 35,111 36,110 36,109 37,108 37,107 37,106 38,106 39,105 39,104 39,103 38,103 38,102 37,102 36,102 35,103 34,104 33,105 32,104 31,104 30,104 29,105 28,105 27,106 26,107 25,107 24,108 23,108 22,108 21,107 21,106 20,105 19,105 18,105 17,106 16,106 15,107 14,107 13,107 12,107 12,106 12,105 12,104 13,103 13,102 13,101 14,100 15,99 15,98 16,98 18,96 18,95 18,94 17,94 16,93 15,92 15,91 15,90 16,90 16,89 18,87 19,87 20,86 22,84 23,83 23,82 23,81 24,81 25,80 26,80 26,79 27,79 28,78 29,78 30,77 31,76 33,74 34,74 35,74 36,73 38,73 39,72 40,72 41,71 41,70 41,69 41,68 40,67 40,66 41,66 41,65 41,63 42,62 42,57 42,56 41,55 41,54 42,54 42,52 43,51 43,50 44,50 48,45 48,44 48,43 48,42 47,42 46,41 45,41 45,40 46,39 46,38 47,38 47,37 46,36 45,35 45,34 45,33 46,33 47,32 48,32 49,31 49,30 49,28 49,27 50,26 50,23 50,22 51,22 51,21 51,20 52,18 56,14 57,13 58,13 58,12 59,12 60,11 61,11 62,11 62,10 64,10 65,9 66,9 67,8 68,8 69,8 70,8 71,7 72,7ZM70,99 69,100 68,100 67,101 66,101 65,102 63,104 63,105 62,106 58,110 56,110 55,111 54,112 53,113 53,114 53,115 54,116 55,117 56,117 65,117 77,117 78,117 78,116 79,116 79,115 80,114 80,113 80,112 81,111 81,110 81,108 81,107 81,106 80,105 80,104 80,103 80,102 78,101 77,100 76,100 74,99 73,99 70,99Z","ctfe-series2-27":"M64,6 65,6 66,6 68,6 69,6 70,7 74,7 75,8 76,8 77,8 79,8 80,9 81,9 82,9 83,10 85,10 86,11 89,11 90,11 90,12 91,12 92,13 93,13 94,14 94,15 95,16 95,17 96,18 96,19 97,20 97,21 97,22 98,22 98,23 99,24 99,25 99,26 99,27 98,28 98,29 97,30 97,32 97,33 97,34 96,34 97,35 97,36 98,37 99,37 100,38 101,39 102,39 103,40 104,40 105,41 106,41 107,42 108,43 109,43 110,44 111,45 112,45 113,45 114,46 116,48 117,49 117,50 117,51 116,51 115,51 114,51 114,50 113,50 111,50 110,50 110,49 109,49 108,49 107,49 106,49 106,48 105,48 104,48 103,48 102,48 100,48 99,48 99,49 99,50 100,50 101,52 101,53 102,54 104,56 104,57 103,57 102,57 101,57 99,56 98,56 98,55 97,55 95,55 94,54 93,53 91,53 90,53 90,52 89,53 88,53 87,54 87,55 87,56 88,57 88,58 90,59 90,60 91,61 93,63 94,63 94,64 95,64 96,64 97,64 98,65 99,65 100,65 101,66 103,68 105,69 106,69 107,70 107,71 108,72 108,73 108,74 108,75 109,76 109,77 109,78 109,79 109,80 108,81 108,82 108,83 108,84 108,93 108,94 107,95 107,96 107,97 107,99 107,100 108,101 108,102 109,102 110,102 110,103 112,105 113,105 114,105 115,106 115,107 114,108 113,108 111,108 110,109 109,109 105,109 104,109 103,110 102,111 102,112 102,116 102,117 103,118 104,118 104,119 105,119 106,119 107,119 108,119 109,120 113,120 114,120 115,120 116,120 117,121 118,121 119,121 120,122 121,122 122,123 122,124 123,124 123,125 123,134 123,135 123,136 122,137 121,137 120,138 119,138 117,138 116,138 115,139 114,139 112,139 111,139 110,139 110,140 105,140 104,140 103,140 102,140 93,141 92,141 91,141 82,141 55,141 54,141 53,140 42,140 41,140 35,140 34,139 33,139 30,139 29,138 28,138 26,138 25,137 24,137 22,137 21,137 21,136 20,135 20,133 21,132 21,131 21,130 21,123 22,123 22,122 23,122 24,121 25,121 26,121 26,120 28,120 29,120 30,120 30,119 31,119 33,117 33,116 33,115 33,114 34,114 34,113 35,112 35,110 36,109 36,108 35,107 34,106 33,106 32,106 31,107 30,107 29,107 28,107 27,108 26,108 26,109 25,109 24,109 23,108 22,107 21,107 20,107 18,108 18,107 18,106 19,105 19,104 19,103 20,102 22,100 23,99 23,98 24,97 25,97 26,96 27,95 27,94 26,93 25,92 24,92 23,92 22,92 21,93 20,93 19,93 19,92 19,91 19,90 20,90 20,89 21,88 21,87 21,86 22,86 22,84 23,83 23,82 24,82 24,81 26,79 27,78 27,77 28,76 28,75 29,74 30,73 30,72 31,71 31,70 32,69 35,66 35,65 36,64 37,64 38,63 38,62 37,61 37,60 37,59 37,58 36,57 36,55 37,54 37,53 38,52 44,46 45,46 46,45 46,44 47,44 47,43 47,42 48,42 48,38 47,38 47,37 47,36 47,34 46,33 44,30 43,30 42,30 42,29 43,28 43,27 42,26 41,26 41,25 40,25 39,26 38,26 37,26 37,25 37,24 38,23 40,21 40,20 40,19 40,18 42,16 43,15 44,15 45,14 45,13 45,12 44,11 44,10 43,10 44,9 45,8 52,8 53,8 54,7 64,7 64,6ZM58,107 58,108 52,113 52,114 52,115 55,118 56,118 58,118 59,118 60,117 62,117 62,116 63,116 63,115 64,114 64,113 64,112 64,111 64,110 63,110 62,109 61,109 61,108 60,107 59,107 58,107Z","ctfe-series2-28":"M61,2 62,2 66,2 67,3 68,3 69,4 70,4 72,6 72,7 73,7 74,6 78,6 79,6 80,7 81,7 86,7 87,7 88,8 89,8 90,8 91,9 92,9 93,10 94,11 95,12 96,12 98,13 99,13 100,14 103,17 104,17 107,17 108,17 109,18 110,18 110,20 111,20 111,21 111,22 112,22 112,26 111,26 111,27 111,29 110,30 109,31 109,32 108,33 107,34 107,35 107,36 107,37 107,38 107,39 107,41 106,42 106,44 106,45 107,46 108,47 108,48 108,49 108,50 109,50 109,51 109,52 108,53 108,54 108,55 107,56 107,57 106,57 104,59 103,59 102,59 101,59 100,60 99,61 99,62 99,63 100,64 100,65 101,65 102,65 103,66 104,67 105,67 106,68 107,69 107,70 108,72 108,73 109,74 109,75 110,76 110,77 110,79 110,80 109,81 109,82 108,83 108,84 104,87 103,88 102,88 102,89 101,89 101,90 100,90 101,91 101,92 102,93 103,93 104,94 105,95 105,96 105,97 105,99 105,100 106,101 106,102 107,102 107,103 107,105 107,106 108,106 108,107 109,107 110,108 111,109 113,109 114,110 115,112 116,113 116,114 117,114 117,115 117,117 118,118 120,119 121,120 122,120 122,121 123,121 123,122 124,122 124,131 124,132 126,133 126,134 126,135 125,135 124,136 123,136 122,137 121,137 117,137 116,137 115,138 114,138 111,138 110,138 110,139 109,139 105,139 104,139 103,139 102,140 92,140 91,140 90,140 82,140 58,140 57,140 56,140 55,140 46,140 45,140 44,139 43,139 42,139 37,139 36,139 35,138 34,138 32,138 31,138 30,137 28,137 27,137 26,137 25,136 24,136 23,136 22,136 21,135 20,135 20,134 20,133 20,132 20,131 21,122 23,120 24,119 25,119 26,119 27,119 28,118 29,117 29,116 29,115 29,114 30,114 30,113 31,112 31,111 31,109 31,108 31,107 32,106 31,105 31,104 31,103 31,102 32,101 32,100 32,99 32,98 30,97 29,96 28,96 27,95 26,95 26,94 25,93 24,92 24,91 25,90 25,89 26,88 26,87 27,86 27,85 28,84 27,83 27,82 26,82 26,81 25,81 24,81 23,80 22,80 21,78 20,78 19,77 17,75 17,74 16,74 16,73 15,72 15,71 14,70 13,70 13,68 13,67 12,66 11,64 11,63 11,62 11,61 10,60 10,59 10,51 10,50 11,49 11,47 11,46 12,45 12,44 13,43 13,42 14,41 14,40 15,39 15,38 16,38 16,37 20,33 21,33 22,32 23,32 24,31 25,31 26,30 34,30 35,30 36,31 37,31 38,31 38,32 39,32 40,33 41,33 42,33 42,32 46,28 47,28 47,27 47,26 48,26 48,25 48,24 48,23 49,22 50,21 51,21 52,21 53,20 53,19 53,14 53,13 54,12 54,10 55,10 55,9 55,8 56,7 56,6 60,3 61,3 61,2ZM62,103 61,104 58,106 58,108 57,109 56,110 55,111 54,111 54,112 53,112 53,113 53,114 54,115 55,116 60,116 61,115 62,115 62,114 63,114 63,112 64,111 66,109 66,108 66,106 66,105 65,104 64,103 63,103 62,103Z","ctfe-series2-29":"M71,3 72,3 78,3 79,3 80,3 81,4 82,4 82,5 83,5 85,5 86,6 87,6 88,7 89,7 90,7 91,7 92,7 93,8 94,8 95,10 96,11 96,12 97,13 97,14 98,14 98,15 98,18 99,19 99,20 99,21 98,22 98,23 97,24 97,25 96,26 95,27 95,28 95,30 95,31 95,32 96,32 97,33 98,33 99,34 100,34 101,35 101,36 102,37 102,38 102,39 102,40 101,40 100,41 99,41 98,41 91,41 90,42 89,44 88,45 88,46 88,47 88,48 88,49 88,50 87,50 86,51 85,51 85,52 84,53 85,54 86,55 86,56 87,57 87,58 88,59 88,60 94,66 95,67 95,68 95,69 95,70 96,70 96,71 97,71 98,72 99,73 99,74 100,74 100,75 101,76 101,77 101,78 102,78 104,81 105,81 106,81 106,82 107,82 108,83 109,83 110,83 110,84 111,84 112,85 113,85 114,85 114,86 115,86 116,87 117,87 118,87 118,88 119,88 120,89 121,89 122,90 123,91 124,91 125,91 126,92 128,93 129,93 130,93 130,94 131,94 132,95 133,95 134,96 134,97 135,98 134,99 134,101 133,102 132,103 128,107 127,108 125,108 124,107 123,107 122,107 122,106 121,106 120,105 119,105 118,104 117,103 116,103 115,103 114,102 113,101 112,101 111,101 110,100 109,99 108,99 107,99 106,98 105,97 104,97 103,97 102,96 101,95 100,95 99,95 98,94 97,93 96,93 95,94 94,95 94,96 94,98 95,99 95,100 95,102 94,103 94,104 95,105 95,106 96,106 96,107 96,108 97,109 98,109 99,110 100,111 101,111 102,111 103,111 104,111 105,112 106,113 106,114 107,114 107,116 108,117 109,118 110,119 112,119 113,119 114,119 115,120 116,120 117,121 118,121 119,122 120,123 120,131 120,132 121,133 121,134 121,135 120,135 119,136 118,136 117,137 116,137 115,137 114,137 113,137 112,137 111,138 110,138 107,138 106,138 106,139 105,139 100,139 99,139 98,139 98,140 89,140 88,140 87,140 78,140 54,140 53,140 52,140 51,140 41,139 40,139 39,139 35,139 34,139 34,138 33,138 30,138 29,138 28,137 27,137 26,137 25,137 24,137 23,136 22,136 21,136 20,136 19,135 18,135 17,134 17,133 18,132 19,131 19,130 19,122 20,122 24,117 25,115 25,114 26,114 26,113 27,112 27,111 28,110 28,109 29,107 29,106 29,105 29,104 28,103 27,103 26,103 26,104 25,104 25,105 24,106 23,107 23,108 22,109 20,110 20,111 19,111 18,112 17,113 16,113 15,113 14,114 12,114 11,114 11,113 11,112 12,111 12,110 13,110 13,109 13,108 13,106 14,105 14,104 14,102 15,101 15,100 14,99 13,98 12,97 12,96 11,95 11,94 10,94 10,93 9,92 9,91 9,90 8,90 8,89 7,88 6,88 6,87 5,87 4,86 3,86 2,85 2,84 3,83 4,83 6,83 7,82 8,82 9,82 10,82 10,83 11,83 14,83 15,83 17,84 18,84 18,85 19,85 20,86 21,86 22,87 24,90 25,90 26,90 27,90 27,89 28,87 28,86 28,85 26,83 25,82 25,81 26,80 26,79 26,78 26,77 27,76 27,75 28,74 30,72 30,71 29,70 30,69 30,68 30,67 30,66 29,66 28,65 27,64 26,64 26,63 25,63 24,62 22,60 22,59 21,58 21,53 21,52 22,51 22,50 23,50 23,49 24,48 30,42 30,41 31,41 32,40 34,38 35,38 36,37 37,37 38,37 39,37 39,36 40,35 39,34 38,33 38,32 37,31 37,30 36,30 34,27 33,27 32,26 30,26 30,25 29,25 26,25 25,25 24,25 24,24 24,23 24,22 25,22 25,21 28,18 29,17 30,17 30,16 31,16 32,15 33,15 34,15 34,14 36,14 37,13 38,13 39,13 40,13 41,12 50,12 51,12 53,10 54,9 55,9 56,8 57,8 58,7 59,6 60,6 61,5 62,5 63,5 64,4 65,4 66,4 67,4 70,4 70,3 71,3ZM62,100 61,100 60,101 59,101 58,101 58,102 57,102 56,103 55,103 54,104 53,105 53,106 52,106 52,107 49,110 48,110 47,111 46,111 46,112 44,113 44,114 44,115 45,116 46,116 55,116 60,116 61,116 62,116 71,116 74,116 75,115 76,115 77,114 77,113 78,112 78,111 77,110 74,107 74,106 73,106 73,105 72,104 72,103 71,102 70,102 69,101 67,101 66,101 66,100 65,100 64,100 62,100Z","ctfe-series2-30":"M43,2 44,2 43,4 43,5 42,6 41,7 41,8 40,9 40,10 40,13 40,14 41,15 42,15 43,15 45,13 46,13 46,12 47,12 47,11 48,10 48,9 49,9 50,9 50,8 51,8 53,6 54,5 55,5 56,4 57,4 58,4 59,4 60,4 61,3 62,3 62,2 63,2 64,2 65,2 66,3 70,3 71,3 72,4 73,4 74,4 77,4 78,5 80,5 81,6 82,7 83,7 83,8 84,9 84,10 85,10 85,11 85,12 86,13 87,14 88,14 89,14 90,13 90,12 91,12 91,11 91,9 91,8 90,7 90,6 89,6 89,5 88,4 88,3 88,2 88,1 89,1 90,2 91,3 93,5 94,5 95,6 96,7 97,8 97,9 97,10 98,10 98,11 98,16 98,17 97,18 96,19 93,23 93,24 93,25 94,26 94,27 93,28 91,30 90,31 89,31 87,32 86,32 85,34 84,35 84,36 85,37 85,38 87,40 88,41 88,42 89,42 90,43 91,42 92,41 92,40 92,39 93,38 94,37 95,36 96,36 97,36 98,36 99,36 100,36 101,36 104,32 105,32 106,31 107,31 108,31 109,30 110,30 111,29 112,29 113,29 114,28 115,28 116,28 118,28 119,28 120,28 121,28 122,29 123,29 124,30 125,32 125,33 126,34 126,35 124,36 123,36 122,37 121,37 120,37 119,37 118,38 117,38 116,39 114,40 114,41 114,42 113,42 113,43 114,44 115,45 116,45 118,45 119,45 121,44 122,44 123,42 125,42 126,41 127,41 128,41 128,42 129,43 130,44 130,45 130,46 130,47 129,48 129,50 128,50 128,51 127,52 127,53 126,54 125,54 124,55 122,55 120,56 119,56 118,57 116,57 115,58 114,58 114,59 113,59 111,59 110,59 110,58 109,58 108,58 107,59 106,60 105,61 105,62 106,63 106,64 106,66 105,67 105,69 105,70 104,70 104,71 100,74 100,75 99,75 98,75 97,76 96,76 95,76 94,76 93,77 92,77 91,78 91,79 91,80 92,81 92,82 93,82 94,82 94,83 95,83 96,84 97,84 98,85 99,85 100,85 101,86 102,87 103,87 103,88 104,89 104,90 105,90 105,91 105,92 106,93 106,94 106,101 107,102 107,105 107,106 108,106 108,107 109,107 110,108 111,109 112,109 113,110 114,110 115,110 116,111 118,113 119,114 119,115 119,116 119,117 120,118 125,123 125,124 125,132 126,133 127,134 127,135 126,136 125,137 124,137 122,137 122,138 121,137 120,137 119,138 118,138 117,138 116,138 115,139 114,139 111,139 110,139 109,140 103,140 102,140 101,140 92,140 90,140 89,141 88,141 87,141 78,141 60,141 59,141 58,141 58,140 49,140 46,140 45,140 44,140 38,140 38,139 37,139 36,139 32,139 31,139 30,138 27,138 26,138 26,137 25,137 24,137 23,137 22,137 21,136 20,136 19,135 18,134 19,134 19,133 20,132 20,122 21,121 22,121 24,120 25,120 26,119 27,119 28,118 29,117 29,116 29,114 30,114 31,113 31,112 31,111 31,110 32,108 32,107 32,106 32,105 32,104 31,103 30,103 27,103 26,103 26,102 24,102 23,101 18,97 18,96 17,96 15,94 15,93 15,92 15,91 14,90 14,89 14,88 15,87 15,86 16,86 21,80 22,80 24,80 25,79 26,79 27,79 28,79 29,78 30,77 31,78 31,79 30,80 30,81 30,82 30,83 29,84 29,85 29,86 29,87 29,88 28,90 27,91 27,92 24,95 24,96 24,97 24,98 25,98 26,99 30,99 31,99 32,98 33,97 33,96 33,95 33,94 33,93 32,92 32,91 32,90 32,89 32,88 33,87 33,86 33,84 33,83 34,82 35,81 36,80 36,78 36,77 36,76 37,75 37,74 36,73 35,71 34,71 33,70 29,66 28,65 28,64 27,63 27,62 27,61 26,60 26,59 26,56 26,55 27,54 28,53 28,52 29,51 29,50 31,48 32,47 32,46 33,46 33,45 37,41 37,39 38,38 39,37 39,36 40,35 39,34 38,33 37,32 36,32 35,31 34,31 32,28 32,27 32,26 34,25 34,24 34,23 33,22 31,20 31,18 30,18 30,17 30,16 30,15 31,14 31,13 31,12 32,11 32,10 34,9 34,8 35,8 36,8 37,8 38,6 39,6 39,5 40,4 41,4 42,2 43,2ZM66,102 66,103 65,103 64,103 62,104 60,106 59,106 58,107 58,108 57,108 57,109 56,110 54,112 53,113 52,113 51,114 51,115 52,116 52,117 53,117 54,117 55,117 56,116 65,116 82,116 83,116 84,115 84,114 85,113 85,112 85,111 85,110 84,110 82,108 82,107 82,106 81,105 80,103 79,103 78,103 77,103 76,103 75,102 74,102 67,102 66,102Z","ctfe-series3-01":"M81,2 81,1 82,1 82,2 83,2 84,3 85,3 86,4 87,4 94,11 95,12 96,12 97,13 98,13 98,14 99,14 100,14 100,15 100,16 100,17 101,18 102,19 102,21 102,22 102,23 101,24 101,25 100,26 101,26 101,27 101,28 101,30 101,31 102,32 103,33 103,34 104,34 104,35 103,36 103,37 103,38 102,38 101,40 101,41 101,42 102,42 102,43 103,43 104,43 105,42 109,38 110,38 110,37 111,37 112,36 114,36 114,37 115,37 115,38 114,38 113,40 112,41 113,42 119,48 121,49 122,49 123,50 124,51 124,52 124,54 124,55 123,55 122,56 120,57 119,57 118,57 117,57 116,58 114,60 114,61 114,62 115,62 115,63 115,68 115,69 114,70 114,72 114,73 113,74 113,75 112,75 112,74 112,73 111,72 111,71 111,70 110,69 109,68 108,68 107,68 106,68 103,72 103,73 103,74 104,75 104,76 105,77 105,78 106,79 106,80 107,81 107,82 108,83 108,84 114,90 115,91 115,92 115,93 116,94 117,95 117,96 117,97 118,98 117,99 117,100 117,101 116,102 115,103 114,103 114,104 113,104 111,105 110,105 107,105 106,105 106,106 105,106 105,107 105,108 106,109 107,110 107,111 107,112 108,113 109,114 110,115 111,115 113,116 114,116 115,117 116,117 119,120 119,121 120,122 120,130 122,132 123,133 124,134 123,134 123,135 122,135 122,136 121,136 119,137 118,137 117,137 116,138 115,138 114,138 113,138 112,139 111,139 109,139 108,139 107,139 106,140 106,139 105,139 104,139 103,139 102,139 102,140 92,140 91,140 90,140 82,140 54,140 53,140 52,140 51,140 43,139 42,139 34,139 33,138 32,138 28,138 27,138 26,137 25,137 24,137 23,137 22,136 21,136 20,135 20,134 20,133 21,132 22,131 23,130 24,129 24,121 24,120 25,120 26,119 28,117 29,117 30,116 31,116 32,116 33,116 34,115 35,115 38,115 39,114 40,113 39,112 38,111 37,110 35,110 34,109 31,106 30,106 30,105 29,104 28,103 28,102 27,101 27,100 27,99 26,98 25,97 25,95 25,94 25,93 26,93 26,92 27,92 28,91 28,90 28,85 29,84 30,83 31,84 32,84 33,84 34,84 34,83 35,82 35,81 36,80 36,79 37,79 38,79 38,80 39,80 40,80 41,80 42,80 44,77 45,77 46,76 46,77 47,77 47,78 47,79 48,80 49,79 50,77 52,76 53,75 53,74 52,73 52,72 51,72 50,71 49,71 48,71 45,71 44,71 43,71 42,72 39,75 39,77 38,77 38,78 37,77 36,76 36,75 35,74 34,73 33,72 32,72 31,72 29,72 28,72 27,72 26,73 25,74 24,75 23,76 23,77 23,78 22,78 22,79 22,82 22,83 21,83 20,82 20,81 20,75 20,74 21,72 21,71 21,70 22,69 22,68 23,67 23,66 24,66 24,65 25,64 25,63 26,62 27,61 32,56 33,55 34,55 34,54 35,54 36,53 38,52 38,51 38,50 37,50 37,49 38,49 39,48 40,48 41,49 42,49 43,50 44,51 44,52 45,53 45,54 45,55 46,56 46,57 47,58 48,59 49,59 50,60 51,60 52,59 53,59 54,57 55,57 55,56 56,55 57,55 58,53 59,53 59,52 59,51 58,51 58,50 57,50 56,51 54,51 53,52 51,53 50,53 50,52 50,49 50,48 49,47 48,46 47,46 46,45 45,45 44,44 41,44 40,44 40,43 40,42 41,42 41,41 41,40 41,39 41,38 40,38 39,36 38,36 34,36 34,35 33,35 33,34 34,34 36,32 37,31 38,31 38,30 39,30 40,29 42,29 42,28 43,28 43,27 44,26 43,26 43,25 43,23 42,22 41,22 41,21 40,21 39,21 38,20 37,20 37,19 38,19 38,18 39,18 40,17 41,17 42,17 43,17 44,16 45,16 46,16 47,15 47,14 47,13 46,12 46,11 45,10 45,9 44,8 44,4 45,3 46,2 47,3 51,7 52,7 53,7 54,8 55,8 56,9 57,9 58,9 60,9 61,9 62,9 62,8 63,8 64,8 65,8 66,7 67,6 67,5 66,4 66,3 67,3 71,3 72,3 73,3 74,4 75,4 76,4 77,5 78,5 79,5 80,5 80,4 80,2 81,2ZM76,98 75,99 73,101 72,101 71,102 70,102 69,102 68,103 67,104 67,105 66,106 65,107 65,108 65,109 64,110 65,111 65,112 66,113 67,113 75,113 76,113 77,113 78,112 79,111 79,110 79,109 79,108 79,107 80,106 80,102 79,101 79,100 77,98 76,98Z","ctfe-series3-02":"M52,2 52,1 53,1 56,1 57,1 58,2 58,3 59,3 60,4 66,10 67,10 68,9 69,9 70,8 72,8 73,8 74,8 75,6 76,6 77,6 78,6 78,7 79,7 80,7 81,8 82,8 82,9 83,9 84,10 86,12 86,13 87,14 88,14 88,15 89,15 90,14 91,14 92,13 93,13 94,13 95,13 96,12 97,12 98,12 99,12 102,12 103,12 103,13 104,14 104,15 104,23 104,24 104,25 104,26 103,27 103,28 103,29 102,30 101,30 101,31 100,32 100,33 100,34 100,35 100,36 100,37 100,38 100,39 100,40 100,41 100,42 101,43 102,43 103,43 103,44 102,45 101,46 101,47 101,48 101,49 102,50 101,51 99,54 99,55 100,56 101,55 102,55 102,54 103,54 104,53 105,53 106,53 107,52 108,52 109,52 111,52 112,51 113,51 114,51 114,52 116,52 117,52 118,52 119,53 120,53 121,53 122,54 125,57 125,58 126,59 126,60 127,61 127,62 127,63 128,64 128,65 128,66 128,67 128,71 128,72 128,73 128,74 128,76 127,77 127,78 126,79 126,80 126,81 126,82 125,82 125,83 125,84 124,85 124,86 123,86 123,87 121,89 121,90 120,90 120,91 118,93 117,93 116,94 115,95 114,95 113,96 112,96 111,97 110,97 107,100 106,101 105,101 104,102 104,103 104,104 104,105 105,106 106,107 108,108 109,108 110,109 111,110 112,111 113,113 113,114 114,115 115,116 116,117 117,117 120,120 120,121 120,122 121,129 121,130 123,131 124,132 124,133 124,134 124,135 123,135 122,136 121,137 120,137 119,137 117,137 116,137 115,138 114,138 113,139 112,139 103,139 102,139 101,139 100,139 99,140 90,140 89,140 80,140 54,140 53,140 52,140 42,139 41,139 35,139 34,139 34,138 33,138 30,138 29,137 28,137 25,137 24,137 23,137 22,136 21,136 20,135 19,135 18,134 17,134 17,133 17,132 18,132 19,131 20,131 22,129 22,128 22,120 23,119 24,119 25,118 26,117 26,116 27,115 27,114 28,114 28,113 28,112 28,111 30,109 31,109 31,107 31,106 32,106 33,104 33,103 32,102 32,101 32,98 31,98 31,97 30,96 30,95 30,94 31,93 32,92 32,91 33,90 33,88 34,87 38,83 39,83 40,82 42,80 43,79 43,78 42,78 41,76 40,75 40,74 37,72 36,72 35,72 34,71 32,71 31,70 30,69 29,69 29,68 29,67 28,66 28,65 28,64 28,60 28,59 28,58 29,57 29,56 32,53 33,52 33,51 34,50 35,50 35,49 35,48 34,48 34,47 33,47 32,46 30,46 30,45 29,45 27,44 26,44 24,44 23,43 22,43 20,40 20,39 21,39 22,39 23,38 24,38 25,38 26,39 27,39 28,39 29,39 30,40 31,39 32,39 33,39 35,39 36,39 36,38 37,38 37,37 39,35 39,34 38,34 38,33 37,32 37,31 37,30 37,29 39,29 41,28 42,27 42,26 42,22 42,21 44,21 45,20 45,19 45,18 45,17 45,16 45,15 45,14 45,13 45,12 45,11 46,10 47,9 47,7 47,6 48,6 48,5 52,2ZM71,103 70,103 70,104 67,104 66,104 61,109 61,110 60,110 61,111 61,112 62,112 71,112 79,112 80,112 81,111 81,110 81,109 80,109 78,108 77,107 77,106 76,106 76,105 75,104 74,104 73,103 72,103 71,103Z","ctfe-series3-03":"M57,2 58,2 61,2 62,2 62,3 63,3 64,4 69,8 70,8 72,8 73,9 74,9 75,9 76,9 77,10 78,11 81,11 82,11 84,12 85,12 86,13 87,14 88,14 90,14 91,14 92,15 93,15 102,15 102,16 105,18 105,19 106,20 106,22 107,22 107,23 107,30 106,31 106,33 105,34 104,35 102,37 102,38 102,39 103,40 104,41 106,41 106,42 106,43 106,44 105,45 105,46 104,46 103,48 103,49 103,50 103,51 104,52 104,53 105,53 106,53 107,52 111,52 112,53 113,53 114,53 114,54 116,54 117,55 118,55 118,56 119,56 122,59 122,60 123,61 123,62 124,64 124,65 125,66 125,67 125,68 125,70 125,71 126,72 125,73 125,74 125,78 125,79 125,80 124,82 124,83 124,84 123,85 123,86 122,87 122,88 121,89 121,90 120,91 120,92 119,93 119,94 118,94 116,97 115,97 114,97 114,98 112,99 111,100 110,100 109,101 108,101 107,101 106,102 105,102 104,103 103,103 102,104 102,105 102,106 103,106 104,107 105,108 106,109 106,110 106,111 106,112 107,113 108,114 109,114 110,115 112,115 113,115 114,115 114,116 115,116 116,116 117,117 117,118 118,118 119,119 120,120 120,121 121,129 121,130 123,131 124,132 124,133 124,134 124,135 123,135 122,136 121,136 120,136 119,137 118,137 117,138 116,138 114,138 113,138 112,139 111,139 102,139 100,139 99,139 98,139 98,140 89,140 87,140 86,140 85,140 76,140 60,140 59,140 58,140 49,140 46,140 46,139 45,139 44,139 34,139 33,138 32,138 31,138 30,138 30,137 29,137 26,137 25,137 24,137 23,136 22,136 21,136 20,136 19,135 18,134 19,134 22,130 22,120 23,119 26,116 28,115 29,115 30,113 31,113 31,112 31,111 32,110 33,109 33,108 37,104 37,102 38,102 38,101 38,100 37,99 37,98 37,97 38,96 38,94 39,94 39,93 39,92 38,91 37,90 37,89 38,88 39,87 39,86 40,84 40,83 41,82 42,81 43,80 44,80 44,79 44,78 43,77 42,77 42,76 41,76 39,74 38,73 37,72 36,72 36,71 35,70 35,69 35,68 35,67 34,66 35,66 35,65 35,64 35,63 35,62 36,62 36,61 37,60 37,59 37,58 37,57 37,56 36,56 34,55 32,55 31,54 30,53 29,53 28,52 27,52 26,51 25,50 24,50 23,49 23,48 23,47 23,46 24,45 24,44 25,43 25,42 26,41 28,38 29,38 30,38 31,39 32,39 33,39 34,40 35,41 36,41 37,42 38,42 39,42 40,41 40,40 40,39 40,38 40,37 40,36 39,35 38,34 39,33 39,32 39,31 39,30 38,30 38,29 38,26 38,25 38,24 39,24 40,24 41,24 42,24 43,24 44,24 45,24 46,23 46,22 46,21 45,20 45,19 45,14 46,13 46,12 47,11 47,10 48,10 48,9 49,8 49,7 52,5 53,4 54,4 54,3 55,3 57,3 57,2ZM66,101 65,102 64,102 63,103 60,106 59,106 58,107 57,107 56,108 55,108 55,109 55,110 56,110 57,112 58,112 67,112 74,112 75,112 76,112 77,111 77,110 76,109 76,108 75,108 74,107 73,107 72,107 72,106 71,106 71,104 70,103 69,102 69,101 68,101 67,100 66,101Z","ctfe-series3-04":"M40,2 40,1 41,1 43,1 44,1 45,2 46,2 46,3 48,4 49,5 50,5 51,6 51,7 52,7 53,8 54,9 55,9 56,10 57,10 58,9 59,9 60,9 61,10 62,10 63,10 64,9 65,9 66,8 66,7 66,6 65,6 65,5 65,4 66,4 67,5 68,5 69,6 70,6 70,7 71,7 72,8 73,7 74,7 74,6 75,6 75,5 76,4 77,3 77,2 78,1 84,1 85,1 85,2 86,4 86,6 87,6 87,7 87,9 87,10 88,12 88,13 90,14 90,15 91,15 92,15 93,16 94,17 94,18 95,18 96,20 97,22 97,23 97,24 96,25 96,26 96,27 96,28 96,29 97,30 98,30 97,31 97,32 97,33 98,33 99,33 99,34 100,34 99,35 99,36 98,37 98,38 97,38 97,39 98,41 98,42 95,45 95,46 94,46 94,48 92,49 91,50 90,52 89,52 89,53 89,54 90,54 90,55 92,55 93,56 94,56 95,56 96,56 96,55 97,54 97,53 97,51 98,50 99,50 99,49 99,46 100,45 100,44 101,44 102,43 103,43 104,42 105,42 106,42 107,42 108,41 110,40 110,39 110,38 111,38 111,37 112,36 112,35 113,35 114,35 114,36 116,37 117,37 118,37 119,37 120,38 121,39 121,40 122,41 122,42 121,42 121,43 121,44 120,45 120,46 119,46 119,47 119,48 120,49 120,50 120,52 121,53 121,54 122,55 123,55 123,56 123,57 124,58 124,61 123,62 123,64 122,65 122,66 121,66 120,68 119,68 118,69 117,70 116,70 115,71 114,71 113,72 111,73 111,74 111,76 111,77 110,78 110,79 109,80 108,82 107,82 106,82 106,83 104,83 103,84 102,84 102,85 102,86 103,86 103,87 103,88 104,90 106,92 106,93 106,95 106,96 107,97 107,98 108,98 107,99 107,100 107,102 106,102 106,103 107,104 108,106 109,106 110,106 110,107 113,109 113,110 113,112 113,113 114,114 115,114 115,115 116,116 120,121 120,122 121,130 122,131 123,132 124,132 124,133 125,134 124,134 123,136 122,136 121,136 120,137 119,137 118,137 117,138 116,138 113,138 112,138 111,139 110,139 101,139 100,139 99,140 90,140 89,140 80,140 55,140 54,140 53,140 42,139 41,139 33,139 32,138 31,138 30,138 29,137 28,137 25,137 24,137 23,137 22,136 21,136 20,135 20,134 20,133 22,131 23,130 23,129 23,128 24,127 24,121 24,120 25,119 26,118 28,117 29,116 30,116 31,116 32,115 33,115 34,114 34,113 34,109 34,108 35,107 37,105 37,104 37,102 36,101 34,98 33,98 32,97 31,97 30,96 27,93 27,91 26,90 25,89 25,88 25,87 24,86 24,85 23,83 23,82 24,81 24,78 23,78 23,77 23,76 22,75 20,73 19,73 18,72 17,72 16,72 15,71 16,70 17,70 18,69 19,68 20,68 21,67 22,66 22,67 23,67 24,67 24,66 24,65 25,64 26,64 26,65 27,65 28,65 29,65 30,66 32,66 33,66 33,67 33,69 33,70 33,71 33,72 34,73 35,73 36,73 36,72 36,70 37,70 37,69 38,69 39,69 40,70 41,70 42,70 42,69 43,68 43,67 43,66 42,66 42,65 41,65 39,65 38,65 38,64 39,63 40,63 42,64 44,65 45,65 46,65 47,65 48,65 49,66 50,66 50,67 52,68 53,68 54,68 56,65 57,63 57,62 57,61 57,60 56,59 56,58 55,58 54,58 51,58 50,58 50,57 48,57 47,56 46,55 44,55 43,54 42,54 41,53 40,53 39,52 40,51 40,50 40,49 40,48 39,47 38,47 37,46 36,46 36,45 36,44 37,44 38,43 39,43 39,42 38,41 37,40 36,40 35,38 34,38 35,37 37,36 38,35 38,34 37,33 35,31 35,30 35,29 36,29 38,28 38,27 39,26 38,25 39,24 39,23 39,22 38,22 38,21 38,12 38,7 38,6 39,6 39,4 39,3 40,2ZM77,105 76,105 75,105 74,106 72,108 72,109 72,110 72,111 73,112 74,112 78,112 78,113 79,113 80,113 82,113 83,113 84,112 86,111 86,110 86,109 87,108 87,107 86,106 85,106 85,105 84,105 83,105 82,105 81,104 78,104 77,105Z","ctfe-series3-05":"M63,3 64,3 65,3 66,3 67,4 71,4 72,3 73,3 74,3 75,3 76,4 78,4 79,4 80,4 81,5 82,5 82,6 83,6 84,6 85,6 86,7 87,8 88,8 88,9 89,10 89,12 90,13 90,14 89,15 89,17 89,18 89,19 89,20 90,21 91,22 93,22 94,23 95,23 96,23 97,22 97,23 97,24 96,25 97,26 98,27 101,27 102,27 102,28 100,29 99,30 99,31 99,32 100,32 101,33 101,34 100,34 99,36 99,37 99,38 99,39 98,40 97,41 97,42 96,43 96,44 92,48 92,49 92,50 93,51 94,51 94,52 96,53 97,53 98,52 99,51 99,50 98,50 99,49 99,47 100,46 103,43 103,42 104,42 104,38 104,37 104,36 104,35 104,34 104,33 105,32 105,30 106,30 106,28 107,27 107,26 108,25 108,23 108,22 109,21 109,20 109,19 110,19 110,18 111,18 112,18 113,19 113,20 114,21 114,22 114,24 114,25 115,26 115,31 115,32 115,33 116,34 116,36 116,37 116,38 116,39 116,42 116,43 116,44 118,46 119,46 120,48 120,49 120,54 120,55 120,56 119,57 119,58 118,58 118,60 117,61 114,64 114,65 113,66 112,67 112,68 111,69 111,70 110,70 108,70 107,72 106,73 105,73 104,73 103,73 102,74 101,75 100,76 100,77 100,78 100,79 101,80 102,80 103,80 104,81 105,81 108,84 108,85 108,86 108,87 109,88 109,89 110,90 110,92 110,93 109,94 106,97 105,98 106,99 105,101 105,102 104,102 105,103 105,104 106,105 107,105 108,105 109,105 110,106 110,107 111,107 112,107 112,108 112,109 112,110 113,111 113,112 114,113 114,114 115,115 116,116 117,117 118,117 121,120 121,121 121,122 121,130 122,130 123,131 124,132 125,132 126,133 126,134 126,135 124,135 123,136 122,137 121,137 120,137 119,137 118,137 118,138 117,138 114,138 113,138 112,139 111,139 103,139 102,139 102,140 92,140 91,140 90,140 82,140 52,140 51,140 50,140 42,139 41,139 40,139 32,139 31,138 30,138 28,138 27,138 26,137 25,137 24,137 23,137 22,136 21,136 20,136 18,135 18,134 18,133 19,133 20,132 21,132 22,131 22,130 22,121 23,120 26,117 27,116 28,116 29,116 30,116 30,115 31,115 32,115 33,115 34,115 34,114 35,114 36,113 38,112 38,111 38,110 39,110 39,109 39,107 39,106 38,106 37,105 36,104 35,104 34,103 33,103 32,103 31,102 30,101 29,100 28,100 27,99 26,99 25,98 25,97 24,97 23,96 22,96 22,95 22,94 21,94 20,92 19,91 19,90 18,90 18,89 17,88 17,87 17,86 16,85 16,84 15,82 15,81 15,74 15,73 15,72 16,70 17,69 17,68 18,67 18,66 19,66 20,64 21,64 22,63 23,63 24,62 25,61 26,61 27,61 28,61 29,61 30,61 31,61 33,61 34,61 34,62 36,62 37,63 38,64 39,65 40,65 41,66 42,66 43,66 43,65 44,64 44,63 44,62 45,61 46,61 46,60 47,60 47,59 48,58 47,58 47,57 46,57 46,56 43,56 42,56 42,55 41,54 40,53 38,53 37,52 36,52 36,51 36,50 36,49 36,48 36,47 35,46 34,46 33,46 33,45 32,44 33,43 34,42 35,41 36,40 36,39 36,38 35,38 35,37 35,35 35,34 36,34 37,32 37,31 37,30 37,29 36,28 36,27 35,26 35,24 34,23 35,22 35,21 35,20 35,19 36,18 37,17 37,16 38,16 38,15 39,15 40,14 41,13 42,13 45,13 46,13 46,12 48,11 49,11 50,10 51,8 52,7 52,6 52,5 53,5 54,6 55,6 56,6 57,5 58,5 59,5 60,4 61,4 62,3 63,3ZM75,102 74,103 70,107 69,108 68,108 67,109 66,110 66,111 66,112 67,112 68,112 77,112 78,112 79,112 80,111 80,110 80,108 80,107 80,106 78,105 78,104 77,103 76,102 75,102Z","ctfe-series3-06":"M61,2 62,1 69,1 70,1 70,2 71,2 72,3 73,3 74,4 74,3 75,3 76,3 77,3 78,3 79,4 80,4 82,5 84,5 85,6 86,6 86,7 88,9 89,9 90,9 91,9 92,9 94,9 94,10 96,10 97,11 98,11 98,12 99,12 101,14 101,15 102,16 102,17 103,18 103,19 103,20 104,21 104,26 103,26 103,27 102,28 102,29 102,30 103,30 103,31 104,33 103,34 102,34 101,35 101,36 101,37 102,38 102,40 102,41 103,42 103,44 103,45 102,45 100,46 99,47 99,49 98,50 97,50 97,51 97,52 96,53 97,54 98,55 99,56 103,60 104,61 104,62 104,63 104,64 105,65 106,65 107,66 108,68 108,69 109,70 109,71 110,72 110,73 110,74 109,74 109,75 109,76 110,77 111,78 111,79 112,80 112,81 112,82 113,83 113,84 114,84 115,84 116,84 117,84 118,82 119,82 119,81 119,80 119,79 119,78 120,78 119,77 119,76 119,74 118,74 118,73 117,72 116,71 114,71 114,70 113,69 112,68 112,67 111,66 110,65 110,64 110,59 110,58 111,58 112,56 113,55 113,54 115,53 116,52 117,52 118,52 119,51 120,51 122,51 122,50 123,50 124,50 125,51 126,51 127,51 128,51 128,52 128,53 128,54 128,56 128,57 128,58 128,59 129,60 129,61 129,62 129,63 129,64 129,65 128,66 127,67 127,68 124,71 124,72 124,73 124,74 125,76 125,77 125,78 125,80 125,81 125,82 124,82 124,83 124,84 124,85 123,86 119,90 119,91 119,92 120,93 120,94 121,94 122,94 122,95 123,95 124,96 125,96 126,97 127,98 128,99 129,99 130,100 133,103 133,104 133,106 133,107 133,108 132,109 132,110 131,110 130,111 129,111 128,112 126,112 126,111 125,111 124,111 123,110 122,109 121,108 120,108 119,107 118,107 118,106 117,106 116,105 115,105 114,104 113,103 112,103 111,102 110,101 109,101 108,102 108,103 108,104 109,105 110,105 110,106 111,107 113,107 114,107 114,108 115,108 116,109 116,110 116,112 117,113 117,114 118,114 118,116 119,117 121,119 121,120 121,130 122,130 123,131 125,132 126,132 126,133 127,133 127,134 126,135 125,135 123,136 122,136 122,137 121,137 119,137 118,138 114,138 113,139 112,139 111,139 110,139 109,140 108,139 107,139 106,139 105,139 104,139 103,140 98,140 97,140 96,140 95,140 86,140 83,140 82,141 81,141 72,141 64,141 63,141 62,141 62,140 53,140 50,140 49,140 48,140 39,139 38,139 34,139 33,139 32,138 31,138 27,138 26,138 26,137 25,137 24,137 23,137 22,137 22,136 21,136 20,136 19,136 19,135 18,134 19,133 20,132 22,130 22,129 22,119 23,118 26,115 27,114 27,113 27,112 27,111 28,110 29,108 29,107 29,106 30,106 31,105 32,104 32,103 32,102 33,102 33,101 35,99 35,98 36,98 36,96 36,95 36,94 36,93 36,92 36,91 37,90 38,89 38,88 39,87 42,84 43,83 44,83 45,83 46,83 47,83 48,83 49,82 50,81 51,80 52,79 53,79 54,79 54,78 55,78 56,77 57,77 58,78 59,78 60,78 60,77 60,76 60,75 60,74 59,74 58,73 57,73 56,74 55,74 54,75 53,75 51,76 50,76 49,76 48,76 47,76 46,75 45,74 43,74 42,73 41,72 40,72 38,69 37,69 37,68 37,67 36,66 36,64 37,63 37,62 37,61 38,60 38,59 38,58 37,57 35,55 35,54 35,50 34,49 33,48 32,48 31,47 30,47 30,46 29,46 28,45 27,45 27,44 26,43 23,40 22,40 22,39 21,39 20,38 19,38 18,38 17,39 17,40 16,41 16,42 15,42 14,42 13,42 12,41 11,41 10,40 8,38 8,37 8,36 8,35 10,34 10,33 11,32 11,31 12,30 13,29 13,28 13,27 14,26 15,25 17,22 18,22 19,22 20,21 21,21 22,22 23,23 24,23 25,22 26,22 26,23 28,24 28,25 29,26 29,27 29,28 28,29 29,30 29,31 30,32 32,34 33,35 34,35 35,34 35,33 35,32 34,31 33,30 33,29 32,27 32,26 32,24 33,23 34,23 35,24 36,23 37,23 38,22 38,21 38,20 37,19 37,18 37,17 37,16 38,15 38,14 39,14 41,14 42,15 43,14 44,14 45,13 46,13 46,12 47,12 48,11 48,10 48,9 48,8 48,7 48,6 48,5 48,4 49,4 50,5 51,5 52,5 54,5 55,5 56,4 57,4 58,4 60,2 61,2ZM72,99 71,100 69,102 68,102 67,103 66,103 64,104 63,104 60,108 59,109 59,110 58,110 58,111 58,112 59,113 60,113 69,113 83,113 84,113 85,112 86,112 86,111 86,110 85,110 84,108 84,107 84,106 83,105 83,104 83,103 82,102 81,102 81,101 80,101 79,101 78,100 77,100 76,99 75,99 73,99 72,99Z","ctfe-series3-07":"M79,6 79,5 80,5 81,6 82,6 83,7 84,7 85,8 86,8 86,7 87,7 88,7 89,7 90,8 91,8 92,8 93,8 94,9 95,10 96,10 97,11 98,11 98,12 99,12 99,13 99,14 100,14 100,15 100,16 100,17 101,18 101,20 102,21 102,22 102,23 102,24 101,25 101,26 100,27 100,28 100,29 100,30 100,33 100,34 100,35 100,36 100,37 100,38 101,39 101,40 100,42 99,43 99,44 98,45 97,46 96,47 96,48 95,48 94,49 93,50 92,51 92,52 91,53 91,54 89,56 88,57 88,58 89,58 89,59 89,60 90,61 90,62 91,62 92,64 93,64 94,64 95,64 95,63 96,62 97,62 98,61 98,60 99,60 99,59 98,58 97,57 97,55 97,54 96,54 96,53 97,52 97,51 102,46 103,45 103,44 104,43 104,42 106,40 107,40 107,39 107,38 108,38 108,37 109,36 109,35 110,34 111,34 111,32 111,31 112,30 112,28 112,27 112,26 113,26 113,25 113,23 114,22 114,21 115,20 115,19 115,18 115,17 116,17 117,17 117,18 116,19 116,20 117,21 118,22 119,22 120,22 120,21 120,20 120,19 121,18 122,18 123,18 123,19 122,20 122,22 121,22 121,23 121,24 121,25 121,26 120,26 120,27 120,28 120,29 119,30 119,31 119,33 118,34 118,36 118,37 119,38 118,39 118,40 118,42 118,43 119,44 119,46 120,47 120,50 120,51 122,53 123,53 123,54 124,55 124,56 124,57 124,58 123,58 123,59 122,60 122,61 122,62 121,63 121,65 120,66 117,69 117,70 116,71 115,71 114,71 113,72 112,72 111,72 110,72 109,73 108,73 106,75 105,76 103,76 102,76 101,77 100,77 99,78 98,79 97,80 96,81 95,81 94,81 94,82 92,84 92,85 92,86 95,88 97,89 98,89 99,89 100,90 101,91 102,91 102,92 103,92 105,94 105,95 106,96 106,97 106,100 106,101 105,102 104,103 104,104 103,105 103,106 101,108 100,109 101,110 102,111 103,112 109,112 110,112 112,114 113,116 113,117 114,118 115,118 116,119 117,119 118,119 119,119 120,120 121,120 122,122 123,122 123,123 123,124 124,125 124,129 124,130 126,132 128,133 129,133 130,133 130,134 130,135 128,136 127,137 126,137 125,138 124,138 123,138 122,138 122,139 121,139 118,139 117,139 116,139 114,140 113,140 111,140 110,141 109,141 100,141 94,141 93,141 92,142 91,142 82,142 54,142 53,142 52,141 51,141 42,141 37,141 36,141 35,141 34,140 31,140 30,140 29,140 26,140 25,139 24,139 22,139 22,138 21,138 20,137 19,137 18,137 17,136 16,136 16,135 16,134 17,134 18,133 19,133 20,132 21,132 22,131 22,130 22,124 22,123 23,122 25,120 26,120 27,120 28,119 29,119 30,119 31,119 32,118 36,114 36,113 36,111 36,110 32,106 31,106 30,105 29,105 28,104 27,104 26,103 25,103 25,102 24,101 24,100 24,99 24,98 25,97 25,96 25,95 26,94 25,93 25,92 25,91 25,90 26,90 26,89 27,88 27,86 28,86 28,85 29,84 29,83 30,82 32,82 33,81 33,80 33,79 33,78 32,78 33,77 33,76 33,75 33,74 32,73 29,70 29,69 28,68 28,67 27,66 27,65 27,64 28,63 28,62 28,61 28,60 28,59 28,58 28,57 28,56 29,55 30,55 30,54 31,53 32,53 33,52 35,50 36,50 37,49 38,49 39,50 40,50 41,50 42,49 44,47 44,46 45,45 45,44 48,41 48,40 48,39 48,38 47,37 47,36 47,35 47,34 47,33 47,32 46,31 46,30 47,30 47,28 48,27 49,26 49,25 50,24 50,23 51,22 52,20 52,19 53,18 54,17 54,16 55,15 56,15 57,14 58,13 59,13 60,12 62,11 62,10 62,9 64,9 65,8 66,8 66,7 67,7 68,7 75,7 76,6 77,6 78,6 79,6ZM62,103 61,104 60,104 60,105 59,106 59,107 59,108 58,108 58,109 56,109 55,110 54,111 54,112 54,113 54,114 55,114 55,115 56,116 56,117 57,117 58,117 65,117 66,117 67,116 67,115 67,114 66,114 64,112 64,111 64,110 64,107 64,106 64,105 64,104 63,103 62,103Z","ctfe-series3-08":"M75,6 76,6 83,6 84,6 85,7 86,7 87,7 88,8 89,8 94,14 95,14 96,13 97,13 98,14 99,15 101,16 101,17 101,18 102,18 102,19 103,20 103,22 104,24 104,25 104,26 103,27 103,28 103,30 102,30 102,31 103,32 105,34 106,35 109,35 110,35 110,36 111,36 111,37 112,38 112,39 112,42 112,43 111,45 111,46 110,46 110,47 109,47 108,48 107,48 106,49 106,48 105,48 104,48 103,48 102,48 101,48 101,47 100,46 99,46 98,46 98,47 97,47 96,47 94,48 93,49 93,50 92,50 93,51 93,52 93,53 94,54 95,54 95,55 96,56 99,59 100,60 102,60 102,59 103,59 105,57 106,57 106,56 107,56 109,54 110,53 111,53 112,52 113,51 114,51 115,50 117,50 118,49 121,49 122,49 123,48 125,48 126,48 127,48 128,48 129,48 130,49 131,49 131,50 132,50 132,51 133,52 133,53 133,54 134,54 134,55 134,56 133,57 133,58 134,59 135,60 135,61 135,66 135,67 134,68 134,69 133,70 131,70 130,71 129,71 128,71 127,71 126,72 125,72 124,72 123,72 122,73 120,73 119,74 118,74 114,74 113,75 112,76 111,77 110,78 109,79 108,80 107,81 107,82 106,83 105,84 105,85 105,86 106,87 107,88 108,88 109,89 110,89 111,90 114,92 114,93 114,94 115,94 115,96 116,98 115,100 115,101 115,102 115,103 114,104 114,105 113,106 112,107 113,108 113,109 114,110 116,110 117,111 118,111 119,111 120,111 121,111 122,112 123,112 123,113 124,114 124,115 124,116 125,117 125,118 126,119 126,120 126,121 126,122 125,123 124,123 123,123 122,123 122,124 121,124 121,125 120,126 120,130 121,130 121,131 122,132 124,133 125,133 126,133 127,134 127,135 126,136 125,137 124,137 123,137 122,137 122,138 120,138 119,139 118,139 118,140 116,140 115,139 114,139 113,139 112,140 111,140 110,140 109,140 108,141 107,141 106,141 98,141 91,141 90,141 90,142 89,142 80,142 43,142 42,142 42,141 41,141 31,141 30,141 30,140 26,140 25,140 24,140 22,140 21,139 20,139 18,139 18,138 17,138 16,137 15,137 14,137 14,136 13,136 13,135 13,134 14,134 14,133 15,133 16,132 17,132 17,131 17,130 17,127 17,126 18,126 18,125 18,124 18,123 19,122 19,121 20,119 20,118 20,114 20,113 20,112 20,111 20,110 21,110 21,109 21,108 21,106 22,105 22,104 23,103 23,102 24,101 24,100 25,99 25,98 25,97 25,96 24,96 23,95 22,95 21,94 21,93 20,93 19,93 18,92 17,92 16,92 14,92 13,92 11,94 11,95 10,96 9,96 8,95 8,94 8,89 7,88 7,87 7,86 8,86 8,85 8,84 8,83 9,82 10,80 11,80 11,78 12,77 14,77 14,76 16,74 17,74 18,74 19,74 20,74 21,74 22,73 23,72 24,72 25,72 26,72 26,73 27,73 28,73 29,72 30,72 30,71 30,70 30,69 29,69 28,68 27,68 26,67 25,67 22,64 22,63 22,61 22,60 23,59 23,58 23,52 23,51 24,50 26,49 27,48 29,48 30,48 31,47 32,47 33,46 33,45 34,44 35,43 36,43 37,43 38,42 41,39 42,39 42,38 44,36 44,35 44,34 42,33 42,32 43,31 43,30 44,30 46,29 47,28 48,28 49,27 49,26 49,25 50,24 51,23 52,23 53,23 54,23 54,22 55,22 55,21 55,16 55,15 56,14 57,13 57,12 59,10 60,10 61,9 62,9 63,9 64,8 65,8 66,8 67,8 68,9 69,9 70,9 71,8 72,8 73,7 74,7 75,6ZM62,105 61,106 60,107 59,107 57,107 56,107 55,108 52,111 51,111 50,112 49,113 48,113 46,113 45,113 44,114 43,115 43,116 44,117 44,118 45,118 46,118 54,118 55,118 56,118 57,117 58,117 66,117 79,117 80,117 81,118 82,118 84,118 85,118 86,117 88,115 88,114 88,113 87,112 87,111 86,110 85,110 84,109 82,107 81,107 75,107 74,107 74,106 73,106 72,106 71,106 70,105 62,105Z","ctfe-series3-09":"M70,2 71,2 73,4 73,5 73,8 73,9 74,10 76,12 77,12 78,12 82,12 83,13 84,13 85,13 86,13 87,14 88,14 89,15 90,16 91,16 92,16 93,15 93,14 93,12 93,11 94,10 96,10 97,11 98,11 98,12 100,13 101,13 101,14 102,15 102,16 103,17 103,18 102,19 102,20 102,22 103,23 103,24 104,25 104,26 105,27 105,28 105,30 106,30 106,31 106,32 106,33 105,34 105,36 105,37 105,38 104,38 104,39 101,42 100,43 100,44 98,45 98,46 98,47 99,48 100,49 101,50 100,51 100,52 100,53 100,54 99,54 99,55 99,56 98,57 97,58 96,58 95,59 94,59 93,60 92,60 91,61 90,62 90,63 90,64 91,65 92,65 93,65 94,65 94,64 95,64 98,61 100,60 101,60 102,58 103,58 103,57 104,56 105,56 108,52 109,51 109,50 112,48 114,47 116,47 117,46 118,46 118,47 119,47 121,47 122,47 123,48 124,48 125,49 126,49 126,50 127,51 128,52 128,53 128,54 128,55 127,55 121,55 120,56 119,56 119,57 119,58 119,59 120,60 120,61 121,61 122,61 123,60 124,59 125,59 126,59 127,60 128,59 129,59 130,58 130,57 131,57 131,58 132,58 132,61 131,62 131,64 130,65 130,66 129,67 129,68 128,69 127,70 126,70 126,71 125,71 124,72 123,72 122,72 117,72 116,73 115,73 114,74 113,74 112,75 111,76 111,77 110,78 109,78 109,79 109,81 109,82 108,82 108,83 107,85 107,86 103,90 102,90 101,91 100,91 98,91 97,91 96,91 96,92 96,93 96,94 100,98 101,100 101,101 101,102 102,102 102,103 101,104 101,105 101,106 102,106 102,107 102,108 102,109 103,110 105,112 106,112 109,112 110,113 113,116 113,117 114,118 116,120 117,120 118,121 120,122 120,123 121,123 121,124 121,131 122,132 123,133 125,133 126,134 127,134 127,135 127,136 126,136 126,137 125,137 124,138 123,138 122,138 121,139 120,139 119,139 118,140 114,140 113,140 111,141 110,141 101,141 97,141 96,141 95,142 94,142 86,142 58,142 57,142 56,141 55,141 51,141 50,141 50,142 49,142 40,142 34,142 33,142 32,141 31,141 30,141 29,141 28,141 27,140 22,140 21,140 20,140 19,140 18,139 17,139 16,138 14,138 14,137 13,137 12,136 13,135 14,134 15,134 16,133 17,132 17,131 17,124 18,123 20,122 20,121 21,121 22,121 22,120 23,120 24,120 25,120 26,119 28,117 29,116 29,115 29,114 30,114 31,112 31,111 30,110 31,109 31,108 31,107 30,106 29,106 29,105 28,104 26,101 25,101 25,100 25,97 25,96 26,95 26,94 27,94 27,93 28,92 31,88 32,87 31,86 31,85 30,84 29,83 29,82 28,81 28,80 27,79 27,78 27,77 26,76 26,75 25,74 25,67 25,66 25,65 25,64 25,63 24,62 19,57 18,57 18,56 17,56 15,54 15,53 14,52 14,50 13,50 13,49 12,48 12,42 13,41 13,40 13,38 14,38 14,37 14,35 14,34 15,34 15,33 15,32 16,31 16,30 17,30 17,28 18,27 18,26 19,26 21,24 21,23 21,22 22,22 23,21 27,17 28,17 29,17 30,16 32,15 33,15 34,15 35,14 36,14 41,14 42,14 42,15 43,15 46,15 47,15 48,15 49,16 50,16 50,17 51,17 52,17 53,18 54,19 55,20 56,20 57,21 57,22 58,23 59,24 60,24 61,24 62,23 62,22 61,21 61,20 61,17 61,16 62,15 62,14 63,14 63,13 64,12 64,11 64,10 64,9 64,8 63,7 63,6 64,4 65,3 66,3 66,2 67,3 68,3 69,2 70,2ZM62,105 62,106 60,106 59,107 57,109 56,109 55,110 54,110 53,111 52,112 51,112 50,113 48,113 48,114 47,114 47,115 46,116 46,117 47,118 48,118 48,119 49,119 58,119 78,119 79,118 80,117 81,116 81,115 81,114 81,113 80,113 79,112 78,112 77,112 76,112 75,111 74,111 74,110 73,110 73,109 72,108 72,107 71,107 70,107 69,107 68,107 67,106 66,106 66,105 65,105 63,105 62,105Z","ctfe-series3-10":"M67,2 67,1 68,1 70,1 71,2 72,2 73,3 74,3 75,4 76,4 77,5 78,5 78,6 79,6 79,7 79,8 80,9 80,10 81,10 81,11 81,12 81,13 82,14 83,15 83,16 82,17 82,18 83,18 85,20 85,21 85,22 86,22 86,23 86,25 86,26 87,26 88,28 89,29 89,30 89,31 89,32 88,33 87,33 86,33 85,34 84,35 84,36 84,37 83,38 83,39 83,48 82,49 81,50 80,50 79,51 78,52 78,53 79,54 80,55 81,56 81,57 82,58 84,58 85,59 86,59 87,58 88,57 87,56 87,55 87,54 88,52 88,51 89,50 89,49 89,47 90,46 91,45 91,43 91,42 92,42 92,41 93,39 93,38 94,37 95,37 95,35 95,34 96,34 96,31 96,30 97,28 97,27 97,26 98,25 98,24 98,22 98,21 99,20 99,19 99,18 100,18 100,17 101,15 101,14 102,13 102,12 103,11 104,10 106,10 106,9 107,9 108,9 109,10 110,11 111,10 112,9 113,9 114,9 115,10 116,10 117,11 118,12 118,14 119,14 119,16 119,17 120,18 121,20 121,21 121,22 121,23 122,24 122,25 123,26 123,27 124,28 124,29 124,30 124,31 124,32 125,33 125,34 126,35 128,37 128,38 129,38 129,39 129,41 130,42 131,43 131,44 131,45 132,46 132,47 133,48 133,49 133,50 134,51 134,52 134,53 134,54 133,54 132,55 131,56 129,56 128,55 127,55 126,55 126,54 125,54 125,53 124,52 124,51 123,50 123,49 122,48 121,48 120,48 119,49 119,50 119,51 118,52 118,53 117,54 117,55 116,55 115,56 114,56 110,61 109,61 108,61 107,61 106,62 105,64 104,65 104,66 101,68 100,68 98,68 97,69 96,69 94,71 93,72 92,72 87,77 86,77 85,77 84,76 83,76 82,76 81,76 81,77 80,78 80,79 80,80 80,81 80,82 82,84 83,84 83,85 84,86 85,86 89,86 90,86 90,87 91,87 92,88 93,88 94,89 94,90 94,91 94,92 95,93 96,94 97,95 98,95 99,96 99,97 99,98 100,98 100,101 99,102 99,103 98,104 97,105 97,106 96,106 96,107 97,108 97,109 99,110 99,111 101,111 102,111 102,112 103,112 104,112 105,112 106,112 107,113 108,114 109,115 109,116 112,118 112,119 114,119 115,120 117,120 118,120 119,121 120,121 121,122 122,123 123,123 123,124 123,130 124,131 124,132 125,132 126,133 127,133 129,133 129,134 130,134 130,135 129,136 128,137 126,137 126,138 124,138 123,139 122,139 121,139 120,139 119,140 117,140 116,140 115,140 114,141 113,141 112,141 110,141 109,142 108,142 99,142 98,142 97,142 96,141 95,141 94,142 85,142 63,142 62,142 62,141 61,141 52,141 50,141 49,142 48,142 39,142 34,142 33,142 32,141 31,141 26,141 25,141 24,140 23,140 22,140 21,140 20,140 19,139 18,139 17,138 16,138 15,137 14,137 13,137 13,136 13,135 13,134 14,134 14,133 16,133 17,132 18,131 19,130 19,125 19,124 20,123 21,122 21,121 22,121 24,120 25,120 26,120 27,119 28,119 30,117 30,116 31,115 32,115 33,114 34,113 34,112 34,110 35,109 35,108 35,107 34,106 33,106 33,105 32,105 29,105 28,105 27,105 26,104 25,104 24,104 23,104 22,103 21,103 20,103 19,102 18,102 18,101 16,100 15,99 14,99 11,96 11,95 11,94 10,94 9,93 9,92 9,91 8,90 7,88 7,87 7,86 6,85 6,84 6,75 6,74 7,73 7,72 7,71 7,70 8,69 8,68 9,67 9,66 10,66 11,65 11,63 12,62 14,61 15,60 16,59 17,59 18,58 19,58 20,57 21,57 22,57 22,56 29,56 30,57 32,57 33,58 34,58 34,59 35,59 36,60 36,61 37,62 38,62 39,62 40,62 40,61 40,60 40,58 40,57 40,56 40,55 40,54 40,53 44,49 44,48 44,47 43,46 42,46 41,46 40,46 39,45 38,45 38,44 37,44 36,43 36,42 35,41 35,40 32,37 31,36 31,35 31,34 31,30 32,29 32,28 33,27 33,26 34,26 34,25 34,24 34,23 35,22 35,21 36,19 36,18 37,18 37,17 37,16 38,15 42,11 42,10 43,10 44,8 45,8 46,7 47,7 48,6 49,5 50,5 51,5 52,4 53,4 54,4 55,4 56,4 57,4 58,4 58,5 59,5 60,5 61,4 63,2 64,2 66,2 67,2ZM21,76 20,76 20,77 20,78 20,79 20,80 21,82 21,83 22,84 22,85 23,86 25,88 26,88 27,88 28,88 29,88 30,87 30,86 30,85 30,84 31,83 31,82 32,82 31,81 31,80 30,80 28,80 27,79 26,79 25,78 23,76 22,76 21,76ZM62,104 61,104 60,105 60,106 59,106 59,107 59,108 58,109 57,110 56,111 56,112 55,112 54,113 53,114 52,115 52,117 53,118 54,119 55,119 56,119 57,118 58,118 66,118 75,118 76,118 77,117 78,116 78,115 79,114 78,113 74,109 74,108 73,107 72,106 71,105 70,105 67,105 66,105 66,104 65,104 64,104 62,104Z","ctfe-series3-11":"M52,2 53,1 54,1 55,1 56,1 57,2 58,2 59,2 60,3 61,3 62,2 62,1 63,1 64,2 65,3 66,3 67,4 68,5 69,5 70,5 70,6 72,7 73,8 74,8 74,7 75,7 76,7 77,7 78,8 78,7 79,7 80,7 82,6 83,6 84,7 85,9 85,10 86,11 86,12 87,13 87,14 88,14 88,15 89,16 89,17 89,18 90,18 90,19 89,20 89,21 89,22 90,23 90,24 89,25 89,26 88,26 89,27 89,28 89,29 89,30 89,31 89,32 88,33 88,34 88,36 88,37 88,38 90,39 91,40 92,39 93,38 94,37 94,36 95,36 96,36 96,37 97,38 97,39 97,45 97,46 96,46 96,47 95,48 94,49 93,50 92,50 91,51 90,51 89,52 88,52 88,53 88,54 90,56 91,56 92,56 94,55 95,55 96,54 98,54 98,53 102,50 102,49 103,48 105,46 105,45 106,44 106,43 108,42 110,41 114,41 115,41 116,41 117,41 118,41 119,41 120,40 122,40 123,40 124,40 127,40 128,39 129,39 130,39 132,39 133,39 134,39 134,40 135,40 136,41 136,42 137,42 137,43 137,44 138,45 138,46 138,49 138,50 138,51 137,52 137,53 136,54 137,54 137,55 138,56 139,57 139,58 139,61 139,62 138,62 138,64 137,65 137,66 136,67 135,67 134,67 133,68 132,68 131,68 128,68 127,69 126,69 122,69 121,70 120,70 118,70 117,70 116,71 115,71 113,71 112,71 111,71 110,72 109,72 108,73 108,74 108,76 107,77 107,78 107,79 106,80 106,81 105,82 101,86 100,86 99,87 98,87 97,87 96,88 95,89 95,90 95,91 96,91 97,92 98,92 99,92 101,93 102,93 104,96 105,97 105,98 106,99 106,101 107,102 108,103 108,104 108,106 108,107 107,108 107,109 107,110 108,111 108,112 109,112 110,112 112,112 113,113 114,113 114,114 115,114 116,116 117,117 117,118 118,118 118,119 119,120 122,124 123,124 123,125 123,130 124,131 124,132 125,132 126,133 127,133 128,133 128,134 129,134 129,135 129,136 128,136 127,137 126,137 125,137 124,138 123,138 122,139 121,139 120,139 119,139 118,140 115,140 114,140 113,141 112,141 111,141 110,141 109,141 108,142 107,142 98,142 59,142 58,142 58,141 57,141 52,141 51,141 50,142 41,142 33,142 32,142 31,141 30,141 27,141 26,141 25,140 22,140 21,140 20,140 19,140 18,139 17,139 16,138 15,138 14,137 13,137 12,136 12,135 12,134 13,134 14,133 15,132 16,132 16,131 16,130 16,126 17,125 17,124 17,123 16,122 15,121 15,120 16,119 16,117 16,116 16,115 17,114 17,113 18,112 18,110 19,110 19,109 20,108 20,107 19,106 18,105 17,105 16,104 15,104 14,103 13,103 12,102 11,102 10,101 10,99 10,97 11,97 11,96 11,95 10,94 9,94 9,93 9,92 9,91 10,90 11,90 11,89 11,88 12,87 12,86 16,83 17,82 18,83 19,83 19,82 20,82 19,81 18,80 17,80 16,80 15,79 14,79 14,78 13,77 12,76 12,74 12,73 12,72 11,71 11,70 11,69 12,68 12,67 11,66 11,64 10,63 10,62 11,62 11,61 12,60 12,59 14,58 14,57 15,57 16,56 17,56 17,55 17,54 16,54 14,51 13,51 12,50 13,49 13,48 14,47 14,46 15,46 16,44 16,43 16,42 15,42 14,41 13,41 13,40 14,39 16,37 16,36 16,35 15,34 14,34 14,33 15,32 17,31 18,31 18,30 19,29 19,28 19,27 21,26 22,26 23,25 24,24 24,23 24,22 23,22 22,21 23,20 24,19 24,18 24,15 25,14 25,13 25,12 25,11 26,10 28,9 29,9 30,9 31,10 32,10 33,11 34,11 36,11 37,11 37,10 37,9 37,8 36,7 36,6 37,6 38,6 39,7 40,7 41,6 42,5 45,5 46,5 46,4 47,4 47,3 48,2 49,2 50,2 50,3 51,3 52,2ZM127,47 126,47 126,48 122,48 121,48 120,48 116,48 115,49 114,49 113,49 112,50 111,51 111,52 111,53 111,54 110,54 110,55 110,58 110,59 111,60 111,62 112,63 113,63 114,63 115,62 116,62 122,62 123,61 124,61 127,61 128,61 129,60 131,58 132,57 132,56 134,55 134,54 134,53 134,52 133,52 132,51 131,50 131,49 130,48 129,47 128,47 127,47ZM56,109 55,110 54,111 54,112 51,113 50,113 50,112 49,112 48,113 47,113 46,113 45,114 44,114 43,115 42,116 42,117 42,118 43,119 44,119 45,119 46,119 46,118 47,118 56,118 76,118 77,118 78,117 78,116 78,115 77,114 76,114 76,113 74,113 74,112 72,111 71,111 68,111 67,111 66,110 63,110 62,110 62,109 61,109 57,109 56,109Z","ctfe-series3-12":"M71,2 72,3 73,3 74,3 75,3 76,4 77,4 78,5 79,5 80,6 81,7 81,9 82,10 83,10 83,12 83,13 83,14 83,15 83,16 83,17 84,18 84,19 84,20 85,21 85,22 85,23 85,24 86,25 87,25 88,25 89,25 90,25 90,26 91,27 92,29 92,30 92,31 91,31 89,33 88,33 87,33 86,33 84,35 83,37 83,38 82,39 81,39 81,40 80,41 78,44 77,44 77,45 78,46 79,46 79,47 80,47 81,47 82,46 83,45 84,45 85,45 86,45 87,44 88,45 89,46 89,47 90,47 91,46 92,45 93,45 94,44 95,44 96,44 96,43 96,42 97,41 97,40 100,37 101,36 101,35 101,34 101,33 102,32 102,31 103,30 104,29 105,29 106,28 107,28 108,29 109,29 110,29 111,31 112,31 113,30 114,29 115,29 116,28 119,28 120,28 121,28 122,27 123,27 124,27 125,28 126,29 127,30 127,31 127,32 126,33 126,34 125,34 123,36 123,37 123,38 123,39 124,40 124,41 123,42 123,43 122,44 120,46 119,47 119,48 117,50 116,50 114,50 113,50 112,51 111,52 110,52 110,53 109,53 107,53 106,54 106,55 105,55 105,56 105,57 104,58 104,59 103,60 103,61 103,62 102,63 102,65 101,66 101,67 100,68 100,70 100,71 100,72 100,73 102,75 103,75 103,76 103,78 103,79 102,80 102,81 103,82 104,84 104,85 104,86 104,87 104,88 104,89 103,90 102,91 101,92 100,92 99,92 97,92 96,92 95,92 94,91 93,91 93,90 92,90 91,88 91,86 90,86 90,85 91,84 91,83 92,82 92,81 92,80 92,79 92,78 92,76 92,75 92,74 96,71 96,70 97,69 97,68 97,67 97,66 98,65 98,64 98,63 98,62 99,62 99,61 99,59 99,58 98,58 97,58 96,58 96,59 95,60 95,61 94,62 92,62 91,63 90,63 90,64 89,63 88,63 87,63 86,64 83,67 83,68 82,69 82,70 82,71 82,72 83,73 83,74 83,75 82,76 82,77 81,77 80,78 80,79 80,80 81,81 82,81 82,82 83,83 84,84 83,85 83,86 82,87 82,88 81,89 81,90 82,91 83,92 85,93 86,93 88,96 89,96 90,96 91,97 92,98 93,99 93,100 93,102 93,103 93,104 93,105 93,106 93,107 94,108 96,110 97,111 98,111 103,111 104,111 105,112 108,115 109,117 109,118 110,118 110,119 111,119 114,119 115,119 116,119 118,120 119,121 120,121 122,124 123,124 123,125 123,130 124,131 124,132 125,132 126,133 127,133 128,134 128,135 128,136 127,137 126,137 125,138 123,138 122,139 121,139 120,139 119,140 115,140 114,140 112,141 111,141 110,141 109,141 108,141 107,142 106,142 98,142 60,142 59,142 58,141 51,141 50,141 50,142 49,142 40,142 34,142 33,142 32,141 31,141 30,141 29,141 28,141 27,140 22,140 21,140 19,139 18,139 17,138 15,138 14,137 13,137 12,137 11,136 11,135 11,134 12,134 13,133 14,133 15,132 16,132 17,131 17,130 17,125 17,124 18,123 20,121 21,121 22,120 23,120 25,119 26,119 28,119 29,119 30,118 30,117 31,117 31,115 32,114 33,113 33,112 34,111 34,110 33,109 32,108 32,107 31,106 31,105 29,103 27,103 26,102 25,101 24,100 23,100 22,99 22,98 21,98 20,97 19,96 19,95 18,94 17,94 17,93 17,92 16,91 16,90 15,90 15,89 14,88 14,87 13,86 13,85 12,84 12,83 11,82 11,81 10,80 9,79 9,78 8,76 8,75 8,74 7,73 7,72 7,71 7,70 7,69 8,68 8,67 7,66 8,65 8,64 9,62 11,60 11,59 12,58 13,58 14,59 15,59 16,58 17,57 18,57 18,58 19,58 20,57 23,54 24,54 25,55 26,55 27,55 28,55 31,55 32,55 33,55 34,56 35,56 37,58 37,60 38,61 39,62 40,62 41,63 42,63 43,63 44,63 45,62 45,61 44,60 43,59 43,58 42,57 41,56 41,54 41,53 42,52 43,51 43,50 43,49 40,46 39,45 38,45 37,44 36,44 36,43 35,42 35,40 34,39 33,38 32,37 32,34 32,33 32,32 32,31 32,28 32,27 32,26 33,26 33,25 33,24 33,23 33,22 33,20 33,19 34,18 35,17 35,16 36,15 37,14 38,14 39,14 40,13 43,10 44,10 45,10 46,10 47,9 47,8 48,7 49,6 50,5 51,5 53,4 54,4 57,4 58,3 59,3 60,3 61,3 62,3 63,4 64,4 65,4 66,4 67,4 69,3 70,3 71,2ZM70,16 69,16 68,16 67,17 66,17 65,17 64,17 63,18 62,18 61,18 60,18 60,19 60,20 60,21 61,22 62,22 63,23 64,23 66,23 67,24 68,24 68,25 69,26 69,27 69,29 70,30 69,31 69,32 69,33 70,33 70,34 71,34 73,34 74,34 75,33 75,32 75,31 75,30 76,30 78,27 79,26 78,25 78,23 78,22 78,21 78,18 78,17 77,17 76,16 73,16 72,16 71,16 70,16ZM62,105 61,106 60,106 59,107 58,108 58,109 57,110 56,110 56,111 55,111 54,111 54,112 52,112 51,112 50,112 50,113 49,114 49,115 48,116 49,117 49,118 50,118 50,119 51,119 52,119 53,118 54,118 62,118 74,118 75,118 75,117 76,116 75,115 74,114 73,114 73,113 72,112 72,111 71,111 70,111 70,110 68,109 66,108 65,107 64,107 63,106 62,105Z","ctfe-series3-13":"M73,4 74,4 75,4 76,4 77,4 78,4 79,5 80,5 81,6 82,6 82,7 83,7 84,8 85,8 86,9 86,10 86,11 86,12 87,13 87,14 87,15 88,15 89,16 90,15 91,15 92,16 92,18 92,19 92,20 92,21 92,22 92,23 92,24 92,25 93,26 93,28 94,29 94,30 95,31 95,32 95,33 95,34 96,35 97,35 98,35 98,34 99,34 99,33 100,32 101,30 102,30 103,29 104,29 111,29 112,29 113,30 114,30 114,31 115,32 117,34 117,35 118,36 118,37 118,38 117,38 117,39 117,40 117,41 118,42 118,43 119,44 119,45 118,46 117,47 117,48 116,49 116,50 117,50 117,51 118,52 119,53 119,54 120,55 120,56 121,57 121,58 121,59 121,60 122,61 122,62 122,64 122,65 121,66 121,67 121,68 121,69 120,70 119,71 119,72 118,73 117,74 117,75 116,75 115,76 114,76 114,77 113,77 112,78 110,80 109,81 109,82 109,85 109,86 110,86 111,87 112,88 113,87 114,87 115,86 115,85 116,85 120,85 121,85 121,86 122,87 122,88 122,95 122,96 121,97 121,98 120,98 116,98 115,98 114,97 113,96 112,96 111,96 110,96 110,97 109,98 109,103 109,104 110,105 112,107 113,107 114,108 117,108 118,108 118,109 118,110 118,111 118,112 118,113 118,114 119,115 120,116 121,116 122,116 122,117 123,117 125,117 126,118 127,118 127,119 128,120 128,121 128,122 129,131 129,132 130,133 130,134 128,134 127,135 126,136 125,136 124,136 123,137 122,137 118,137 117,137 116,138 115,138 110,138 109,139 108,139 103,139 102,139 101,140 92,140 89,140 88,140 87,140 86,140 78,140 54,140 53,140 52,140 51,140 42,140 41,140 40,139 39,139 38,139 31,139 30,138 27,138 26,138 26,137 25,137 23,137 22,137 21,136 18,136 17,136 16,135 15,135 14,134 14,133 15,132 15,131 15,130 16,130 16,120 16,119 17,118 18,118 19,117 21,117 22,117 22,116 23,116 24,116 25,116 26,116 29,116 30,115 31,115 32,115 33,115 34,114 34,113 35,113 35,112 35,110 35,109 34,109 34,108 30,108 29,109 28,109 27,109 26,110 25,110 24,109 24,107 24,106 23,105 22,105 20,105 19,105 18,106 17,106 17,105 17,104 18,103 18,102 19,102 19,101 20,100 21,99 21,98 20,97 20,96 20,95 21,94 22,94 23,93 24,93 25,92 27,90 27,89 27,88 26,87 25,87 24,86 23,85 23,84 23,83 24,82 25,81 25,80 25,79 25,77 25,76 26,75 26,74 27,74 30,70 31,70 32,69 33,69 34,69 35,68 36,68 36,67 36,66 36,65 36,64 36,62 36,61 37,61 38,60 40,58 40,57 40,56 40,55 40,54 39,54 39,53 31,45 31,44 32,44 33,44 34,43 35,42 35,41 34,40 34,38 35,37 35,36 35,35 35,34 36,33 36,30 35,29 35,28 35,27 36,26 36,25 36,24 35,23 35,22 34,21 34,20 34,19 35,19 36,19 37,20 38,20 39,19 40,19 41,18 41,17 41,16 41,15 41,14 42,14 43,14 44,13 46,13 46,12 48,11 49,11 50,10 50,9 52,9 53,9 54,8 55,7 56,7 57,6 58,6 65,6 66,5 67,6 68,6 69,5 70,5 71,4 72,4 73,4ZM101,52 100,54 99,54 98,54 98,53 97,53 96,54 96,55 96,56 96,57 96,58 94,58 93,59 93,60 93,61 94,62 95,62 95,63 94,64 93,65 93,66 94,67 96,68 96,69 96,70 96,71 96,72 97,72 98,72 100,70 101,69 101,68 102,67 102,66 102,65 102,64 103,63 103,62 104,61 106,61 106,60 107,60 108,60 109,59 110,57 111,57 111,56 111,55 110,54 109,54 109,53 109,52 108,52 107,52 106,52 105,53 104,53 103,52 102,52 101,52ZM111,58 110,59 107,62 106,63 106,64 106,66 106,67 107,67 108,68 109,69 109,70 110,71 111,72 112,72 113,72 114,71 114,70 113,69 113,68 114,68 115,67 116,66 116,65 116,64 115,63 115,62 116,62 116,61 116,60 116,59 115,58 114,58 112,58 111,58ZM87,69 86,70 84,72 84,73 83,74 82,75 82,76 81,77 81,78 82,78 83,80 84,81 84,82 85,82 86,83 87,83 88,83 89,84 91,84 92,84 93,84 94,85 95,85 96,85 97,86 98,86 99,86 100,86 100,85 100,84 100,82 100,81 100,80 98,78 97,78 96,77 95,77 94,76 91,73 91,72 90,71 88,70 88,69 87,69ZM98,99 97,99 96,100 95,100 94,100 93,101 92,101 91,101 90,101 90,102 89,102 88,102 87,102 86,103 85,104 85,105 84,106 85,106 85,107 86,107 86,108 90,108 90,107 91,107 92,107 93,107 94,107 94,108 95,108 96,107 97,107 100,104 100,103 100,102 100,101 100,100 99,99 98,99Z","ctfe-series3-14":"M51,2 53,3 54,4 56,6 57,7 57,8 58,9 59,10 60,11 63,14 63,15 64,15 65,15 66,14 69,14 70,14 70,13 72,12 73,12 74,12 75,14 76,14 77,13 78,13 78,12 79,12 80,12 81,12 82,14 83,15 84,16 85,17 86,17 88,19 89,19 90,19 91,18 93,18 94,17 95,17 96,16 97,16 98,15 99,15 100,15 102,15 103,15 103,16 103,17 104,18 104,21 103,22 103,23 103,26 102,27 102,29 101,30 101,31 101,32 100,34 99,35 99,36 99,37 99,38 98,39 97,40 97,42 96,42 95,44 95,45 95,46 96,47 97,47 97,48 97,49 96,50 95,51 95,52 95,53 95,54 96,54 96,55 97,55 98,56 100,56 101,55 102,55 108,55 109,55 110,54 118,54 119,54 120,55 121,55 122,56 126,56 127,56 127,57 128,58 128,62 127,62 127,63 126,63 126,64 122,64 121,64 120,65 119,65 115,65 114,65 114,66 113,66 112,66 111,66 110,67 110,68 109,68 109,69 109,71 109,72 108,73 108,74 107,74 107,75 106,76 106,77 105,78 104,79 104,80 103,81 103,82 102,83 101,83 101,84 100,85 99,85 98,86 97,88 96,89 96,90 97,90 97,91 97,92 97,97 97,98 97,99 97,100 99,102 100,103 100,106 100,107 103,110 104,110 105,111 106,111 107,112 108,112 108,113 109,114 110,115 111,116 112,116 113,116 115,116 116,117 117,117 118,117 119,117 120,118 122,118 122,119 123,119 124,120 125,120 125,121 125,122 125,131 126,132 127,133 127,134 127,135 126,135 125,136 123,137 122,137 121,137 120,137 119,138 118,138 109,138 108,139 107,139 103,139 102,139 101,140 92,140 90,140 89,140 88,140 79,140 51,140 50,140 49,140 38,139 37,139 32,139 31,139 30,138 25,138 24,138 23,137 22,137 21,137 20,137 19,136 18,136 17,136 15,135 14,134 14,133 15,132 15,131 16,130 16,122 16,121 17,120 17,119 18,118 20,118 21,117 22,117 23,117 24,117 25,116 27,116 28,116 29,116 30,115 30,114 30,112 30,111 29,110 28,109 27,109 26,108 25,108 24,108 23,108 22,107 21,107 20,106 18,104 17,103 16,103 14,100 13,100 13,99 13,98 12,97 12,96 11,95 11,94 11,93 10,92 10,90 9,90 9,89 10,88 10,87 10,80 11,79 11,78 12,77 12,76 13,76 14,75 15,75 16,75 18,75 19,74 22,72 22,71 22,70 23,70 23,69 24,68 24,67 25,67 26,67 27,67 28,66 30,66 30,65 31,65 32,65 33,64 34,64 35,64 37,62 37,61 38,60 38,59 39,58 41,56 41,55 41,54 40,53 39,53 38,51 38,50 36,50 35,49 33,47 33,46 33,45 34,45 35,44 37,42 37,41 37,40 37,39 36,38 36,37 35,36 35,35 35,34 35,33 37,32 38,31 38,30 39,29 40,28 40,27 40,26 40,22 41,22 41,21 41,20 41,18 41,17 42,16 42,14 43,14 43,12 43,11 44,10 45,9 45,8 46,7 46,6 47,6 49,3 50,3 51,2ZM36,65 35,66 34,68 33,68 33,69 33,70 33,71 32,72 33,73 33,74 33,76 33,77 34,78 37,81 38,81 39,81 40,80 41,80 41,79 41,78 40,77 40,71 40,70 39,69 39,68 39,67 39,66 38,66 38,65 37,65 36,65ZM64,105 63,105 62,106 62,107 63,108 63,109 63,110 64,110 64,111 64,112 64,113 65,114 66,114 75,114 77,114 78,114 78,113 79,112 80,111 79,110 79,108 78,107 77,106 76,106 75,106 74,106 74,105 73,105 72,104 69,104 68,105 67,105 66,105 66,104 65,104 64,105Z","ctfe-series3-15":"M66,8 67,8 71,8 72,8 73,8 74,9 75,9 76,9 77,10 78,11 79,11 80,11 80,12 80,13 80,14 81,14 81,15 82,16 82,17 83,18 84,19 84,20 85,22 85,23 86,24 86,25 86,30 87,31 88,32 89,32 90,32 92,29 92,28 93,18 93,17 94,17 94,16 98,16 98,17 99,17 99,18 99,21 99,22 100,22 100,23 101,23 102,24 103,24 105,25 106,25 108,28 109,29 109,30 110,30 110,32 111,33 111,34 111,36 111,37 110,38 110,39 111,40 111,42 112,43 112,44 111,45 111,46 110,47 110,48 110,51 110,52 109,53 109,54 108,54 108,55 106,57 105,57 104,58 99,63 99,64 99,66 100,67 102,70 103,70 106,70 107,70 107,71 107,76 107,77 106,77 106,78 105,78 103,78 102,78 101,79 101,80 100,81 100,82 100,91 100,100 100,101 100,102 101,102 101,103 102,104 103,104 112,104 120,104 121,105 121,106 121,114 122,114 123,115 124,116 125,116 126,116 128,117 129,117 130,118 130,119 131,120 131,121 131,130 131,131 132,132 132,133 132,134 132,135 131,135 130,136 129,136 128,136 127,137 126,137 125,137 124,137 123,138 122,137 121,137 120,138 119,138 114,138 113,139 112,139 106,139 105,139 104,140 95,140 94,140 93,140 92,140 91,140 82,140 51,140 50,140 49,140 40,139 39,139 38,139 30,139 29,138 28,138 26,138 25,138 24,137 23,137 21,137 20,137 19,137 18,136 17,136 16,135 15,135 14,134 14,133 14,132 15,131 15,130 15,129 16,128 16,120 16,119 18,117 19,117 19,116 19,115 19,114 18,114 18,112 17,111 17,110 17,107 17,106 18,106 18,105 19,104 19,103 19,102 20,102 20,101 20,100 20,99 21,97 21,95 22,94 24,93 25,92 26,92 26,91 27,90 27,89 26,88 25,87 25,86 24,85 24,84 22,83 22,82 21,81 21,80 21,79 20,78 20,77 20,76 20,75 20,74 19,73 19,72 19,71 19,68 19,67 19,66 20,66 20,64 20,63 20,62 21,61 21,60 21,59 22,58 23,57 23,56 24,55 24,54 24,53 26,52 26,51 26,50 27,50 28,48 29,48 30,47 31,46 32,46 33,45 34,45 35,44 36,44 38,42 38,41 37,40 37,39 37,34 37,33 38,32 38,30 39,30 39,29 39,28 39,27 39,26 40,26 40,25 42,24 42,23 42,22 43,21 49,14 50,14 51,13 52,13 54,13 55,13 56,13 57,12 58,12 59,12 60,12 61,10 62,10 63,9 64,9 66,8ZM83,74 82,75 82,76 81,76 81,77 81,78 81,79 82,80 82,81 83,82 85,84 85,85 86,86 86,89 86,90 85,90 85,91 85,92 86,93 88,95 89,95 90,96 90,95 91,95 91,94 92,94 92,85 92,82 91,82 91,81 89,79 87,79 87,78 86,78 86,77 86,76 86,75 85,74 84,74 83,74ZM66,125 65,126 64,127 64,128 65,129 65,130 64,130 64,131 64,132 64,133 64,134 64,135 65,136 65,137 66,138 67,138 69,138 70,138 70,137 71,136 72,135 72,134 74,132 75,132 75,131 74,130 74,129 75,128 75,127 74,126 73,126 73,125 72,125 66,125Z","ctfe-series3-16":"M62,4 63,4 67,4 68,4 69,4 70,5 71,5 72,5 73,6 74,7 75,7 76,8 77,9 77,10 77,11 77,12 78,13 80,15 81,16 81,17 81,18 81,19 81,20 82,21 82,22 83,22 87,26 87,27 88,27 90,27 90,29 91,30 92,30 93,30 94,30 95,30 96,31 95,31 94,31 93,31 93,32 92,33 93,34 94,36 95,36 96,37 95,37 94,36 93,36 92,35 91,35 90,36 90,37 90,38 91,38 91,39 90,39 89,39 88,39 87,40 87,41 86,42 85,42 85,43 84,44 83,46 82,46 81,46 81,47 80,48 81,49 81,50 82,50 82,51 83,51 85,51 86,51 86,50 87,50 89,50 90,50 90,49 91,49 92,49 94,48 95,48 97,48 98,47 99,47 101,47 102,47 102,46 103,46 104,46 105,46 106,45 108,45 109,45 110,45 110,44 111,44 112,44 113,44 114,44 115,44 116,43 117,43 118,43 119,43 120,42 122,42 122,41 123,41 126,41 127,42 128,44 128,45 128,46 128,47 129,48 129,49 129,50 129,51 129,52 130,53 130,54 130,55 130,56 131,57 131,58 130,58 129,59 128,60 127,60 126,60 125,61 125,62 124,63 124,64 123,66 120,70 119,70 118,70 118,71 117,71 116,71 115,72 114,72 113,73 112,73 111,73 110,74 110,75 109,75 108,75 107,76 106,76 105,76 104,76 103,76 102,76 101,76 100,77 99,77 98,77 95,77 94,77 94,78 93,78 92,79 91,79 90,80 89,81 89,82 89,83 90,84 91,85 92,85 93,85 94,85 94,86 95,86 96,87 97,87 98,88 99,89 99,90 100,90 101,92 101,93 102,94 102,95 103,96 106,99 106,100 107,101 107,102 107,103 108,104 108,105 108,106 108,107 109,108 109,109 110,110 112,110 113,111 114,111 114,112 115,112 116,112 117,112 118,113 119,114 119,115 120,116 121,118 122,118 123,118 124,119 125,119 126,119 126,120 127,120 127,121 128,122 128,123 129,131 129,132 130,133 130,134 129,135 128,136 127,136 126,137 124,137 123,138 122,138 117,138 116,138 115,139 114,139 110,139 109,139 108,140 102,140 101,140 100,140 91,140 88,140 87,141 86,141 77,141 58,141 57,141 56,141 55,140 46,140 43,140 42,140 41,140 34,139 33,139 32,139 28,139 27,139 26,138 23,138 22,138 22,137 21,137 20,137 19,137 18,137 17,136 16,136 15,134 14,134 15,133 15,132 16,131 16,122 16,121 18,119 19,119 20,118 22,118 23,117 23,116 23,115 22,114 20,113 19,112 18,112 18,111 17,110 16,109 16,108 15,107 15,106 14,105 14,104 14,102 13,101 13,100 13,97 13,96 14,95 14,94 15,93 15,91 15,90 16,90 16,89 17,88 17,87 18,86 21,83 22,83 23,82 24,81 25,81 26,81 26,80 27,80 28,79 29,79 30,79 31,79 31,80 31,81 31,82 30,82 30,83 29,84 29,85 28,86 28,87 28,88 28,93 28,94 29,95 29,96 30,97 31,97 32,98 33,98 34,98 35,97 35,96 35,95 34,94 33,94 33,93 33,92 34,91 35,90 35,89 36,87 36,86 37,85 37,84 37,83 38,83 39,82 40,81 40,80 40,79 40,78 39,78 38,77 37,76 34,74 34,73 33,72 33,71 33,70 32,70 32,69 33,68 33,67 33,66 33,65 34,64 38,60 38,59 39,58 39,57 40,56 41,55 41,54 41,53 40,52 40,51 39,51 38,51 37,51 36,51 35,50 34,49 33,48 32,47 32,46 33,46 33,45 33,44 32,43 32,42 31,42 30,42 29,41 29,40 30,39 30,38 30,37 30,36 29,35 29,34 28,33 28,32 28,31 28,30 28,29 29,28 29,27 31,26 31,25 32,25 33,24 34,24 34,23 34,22 35,21 37,19 37,18 37,17 38,16 38,15 39,14 42,11 43,11 44,10 45,9 46,9 47,9 49,8 50,8 51,8 52,8 53,8 54,8 56,7 57,7 58,6 58,5 59,5 60,5 62,4ZM71,105 70,106 69,107 68,107 67,107 66,108 64,109 63,109 62,110 61,111 60,112 60,113 60,114 61,115 62,115 70,115 83,115 84,115 85,114 86,113 86,112 85,111 84,110 83,110 82,110 82,111 81,111 80,111 79,111 79,110 78,109 77,108 76,106 75,106 74,106 74,105 73,105 72,105 71,105Z","ctfe-series3-17":"M33,2 34,1 37,1 38,1 38,2 41,5 42,5 43,5 44,6 45,7 46,7 46,8 49,8 50,7 51,7 54,7 55,6 56,6 61,6 62,6 62,7 64,7 65,7 66,8 67,8 69,8 70,9 71,10 72,10 73,11 75,13 76,13 78,15 79,14 80,13 81,13 82,12 83,12 84,11 84,10 85,9 86,9 86,10 88,12 89,14 90,16 91,16 91,17 91,19 91,20 92,21 92,22 92,23 92,24 92,25 91,26 91,27 91,28 90,29 90,30 90,31 91,32 91,33 91,34 90,34 90,35 89,36 89,37 89,38 88,39 88,40 88,41 88,42 89,44 88,45 86,47 86,48 86,50 87,51 88,52 90,53 91,54 92,54 93,55 94,55 94,56 95,56 102,63 102,64 102,65 102,66 101,66 101,67 101,68 100,69 100,70 100,71 100,72 100,73 103,75 103,76 104,77 104,78 105,78 105,79 106,80 107,82 108,82 108,83 112,87 113,87 114,88 122,88 127,88 128,88 129,89 129,90 129,98 129,117 129,118 130,118 131,119 131,120 131,121 132,122 132,131 132,132 133,133 133,134 132,134 132,135 131,135 130,136 129,137 128,137 126,137 126,138 125,138 122,138 121,139 120,139 119,138 118,138 118,139 117,139 112,139 111,139 110,139 110,140 102,140 101,140 92,140 86,140 86,141 85,141 84,141 75,141 64,141 63,141 62,141 62,140 53,140 46,140 45,140 44,140 43,140 35,139 34,139 25,139 24,138 23,138 22,138 21,138 20,137 18,137 16,136 15,136 14,135 13,135 12,134 12,133 12,132 14,131 14,130 14,121 15,120 15,119 15,118 14,117 13,116 13,115 12,114 11,113 10,113 10,112 10,110 11,109 11,107 11,106 12,106 12,105 13,103 13,102 14,101 15,101 15,100 15,99 14,98 12,96 11,96 10,95 8,93 8,92 8,91 9,90 9,89 9,88 9,83 9,82 10,82 10,81 11,80 11,79 11,78 12,78 12,77 13,76 13,75 14,74 16,73 17,72 18,72 21,72 22,71 23,70 24,69 24,68 23,67 23,66 23,65 23,64 24,63 24,62 25,62 25,60 26,59 26,58 27,58 27,57 27,56 28,55 28,54 27,54 27,53 26,52 25,51 25,50 25,49 24,48 24,47 23,46 22,45 21,45 20,45 20,44 20,43 20,42 21,41 21,40 21,39 21,37 21,36 22,35 22,34 22,33 21,33 20,33 19,33 19,32 20,31 26,25 26,24 25,23 25,22 25,21 25,20 25,19 24,18 24,17 25,16 26,16 27,16 28,16 29,15 29,14 29,13 29,12 29,11 28,10 28,9 29,7 30,6 31,6 32,6 32,5 33,4 33,3 33,2ZM87,74 86,75 86,76 85,76 85,78 84,78 82,81 81,82 81,83 81,84 82,85 83,86 84,87 84,88 84,89 84,91 85,92 85,93 86,94 87,94 88,93 89,92 90,92 90,91 91,91 92,90 93,90 94,89 95,89 96,88 97,88 98,88 106,87 107,87 108,86 108,85 108,84 106,82 105,81 103,78 102,77 101,76 100,74 99,74 98,74 97,75 95,75 94,75 93,75 92,75 90,75 89,74 88,74 87,74Z","ctfe-series3-18":"M61,2 62,1 71,1 72,1 73,1 74,2 75,3 78,5 78,6 79,7 79,8 79,9 80,10 80,11 80,12 80,14 81,15 81,16 83,18 84,18 85,19 86,19 87,20 88,20 89,21 89,22 90,23 90,25 91,26 92,27 92,28 92,30 93,31 93,32 93,33 93,34 94,35 94,36 95,37 95,38 96,38 96,39 97,39 98,40 99,41 99,42 100,42 100,43 101,44 101,45 101,47 101,48 101,49 100,50 100,51 100,52 98,53 98,54 97,55 96,56 95,57 94,57 93,59 93,60 93,61 94,62 95,62 98,62 99,61 100,61 101,60 103,58 104,57 104,53 104,52 104,51 105,50 108,47 108,46 108,39 108,38 108,37 108,29 108,28 109,27 110,27 111,28 118,28 119,28 119,29 119,35 119,42 119,43 120,44 120,45 120,46 123,49 123,50 124,50 124,51 124,52 124,53 126,54 126,55 126,62 125,63 125,64 124,65 124,66 124,67 120,71 120,72 120,81 120,88 119,89 118,89 112,89 106,89 105,89 104,90 104,91 104,94 104,95 105,96 105,97 106,98 106,99 106,100 105,101 105,102 106,102 106,103 106,106 107,107 108,108 110,109 111,110 112,110 113,110 114,110 114,111 115,111 116,111 117,112 118,113 118,114 118,115 119,116 120,117 121,117 122,118 123,118 124,118 125,119 126,119 126,120 128,121 128,122 129,131 129,132 130,133 130,134 130,135 128,135 127,136 126,137 124,137 123,138 122,138 115,138 114,139 110,139 109,139 108,140 100,140 99,140 98,140 90,140 88,140 87,141 86,141 77,141 61,141 60,141 59,141 58,140 50,140 45,140 44,140 43,140 42,140 34,139 33,139 28,139 27,139 26,138 22,138 21,138 20,137 18,137 17,136 16,136 15,135 14,135 14,134 13,134 13,133 14,132 15,131 15,130 15,122 15,121 16,120 17,119 18,119 19,118 20,117 20,116 20,115 21,114 21,113 22,112 23,111 23,110 24,110 24,109 25,109 26,108 27,107 27,106 28,105 28,104 29,103 29,102 30,101 31,101 31,100 31,99 30,98 31,98 31,97 31,96 31,95 30,94 28,92 28,91 28,90 27,89 27,88 26,86 27,84 28,83 28,81 28,80 28,79 29,78 30,77 30,76 32,75 34,74 34,73 35,73 35,72 36,72 37,72 38,72 39,72 40,72 41,72 42,72 42,73 43,73 44,74 45,75 46,75 47,74 48,73 48,72 48,71 48,70 49,70 49,69 49,68 50,67 51,66 52,65 53,64 53,63 53,62 52,61 52,60 51,60 50,59 49,58 50,57 51,56 51,55 51,54 51,53 51,52 50,51 49,50 49,49 48,48 48,47 48,46 48,38 48,37 48,36 48,35 48,34 46,33 45,32 41,32 40,33 39,33 38,33 36,33 35,33 34,34 25,34 24,34 23,34 22,33 21,33 20,33 19,32 18,32 17,32 16,31 15,31 14,31 14,30 14,29 13,29 13,28 13,27 13,26 14,26 14,24 15,23 15,22 16,22 16,21 17,20 17,19 18,19 18,18 19,18 20,17 22,15 24,15 25,14 26,13 27,13 28,12 29,12 30,12 34,12 35,11 36,11 37,11 40,11 41,11 42,11 42,12 44,12 45,12 46,12 46,13 47,13 49,13 50,14 51,15 52,15 53,16 54,16 54,17 55,17 59,21 60,21 61,21 62,21 62,20 63,20 63,19 64,18 63,17 63,16 63,15 62,14 62,13 61,12 61,10 60,8 60,7 60,6 60,4 60,3 60,2 61,2ZM70,107 69,108 67,109 67,110 66,111 66,112 66,113 66,114 67,115 68,115 77,115 82,115 83,114 84,113 83,112 83,111 79,107 78,107 77,107 76,107 75,108 73,108 72,107 71,107 70,107Z","ctfe-series3-19":"M77,2 78,2 80,2 81,2 82,3 83,4 84,5 85,5 86,5 86,6 87,6 87,7 88,8 89,9 89,10 90,11 92,13 93,13 93,14 94,14 94,15 95,16 95,18 96,18 97,20 98,20 98,21 99,21 101,23 101,24 101,25 101,26 100,26 100,27 99,27 98,28 97,29 97,30 96,30 96,31 97,32 97,33 99,34 99,35 100,35 101,37 102,38 103,37 104,37 105,37 106,37 106,38 106,39 105,39 104,39 103,39 102,40 102,41 102,42 103,42 104,44 105,44 106,44 108,42 109,41 109,40 110,39 110,38 111,38 111,37 112,36 112,35 114,34 114,33 115,32 115,31 116,30 117,29 117,28 118,28 119,28 120,28 121,29 121,30 121,31 120,32 120,33 119,34 118,35 118,36 117,37 117,38 116,38 116,39 115,40 115,41 114,42 113,43 113,44 112,45 112,46 111,46 111,47 110,48 110,49 109,50 108,51 108,52 107,53 107,54 106,54 106,55 106,56 107,57 107,58 108,58 108,59 108,60 108,61 108,62 108,64 107,65 107,66 106,67 106,68 106,71 106,72 105,73 105,74 105,75 104,76 104,77 102,78 102,79 101,79 100,79 98,80 96,81 95,82 95,83 95,84 96,84 98,85 99,85 99,86 100,86 100,87 102,89 103,90 103,91 103,92 103,93 103,94 104,96 104,97 104,98 102,100 102,101 102,102 103,102 107,106 107,107 108,107 110,107 111,107 111,108 112,109 112,110 112,111 113,112 113,113 114,114 115,115 116,116 117,117 118,117 119,118 120,119 120,120 120,121 121,128 121,129 123,131 123,132 123,133 122,134 120,134 119,135 118,135 118,136 108,136 107,136 106,136 98,137 97,137 96,137 87,137 76,137 75,137 74,138 65,138 62,138 61,137 60,137 51,137 47,137 46,137 45,136 36,136 35,136 34,136 30,136 29,135 28,135 26,135 26,134 25,133 24,133 23,132 24,131 27,128 27,127 27,120 27,119 28,118 29,118 30,117 31,117 32,117 34,116 37,113 37,111 38,110 39,110 39,109 39,107 39,106 40,105 40,104 41,103 41,102 42,102 42,101 43,100 43,99 44,98 43,98 43,97 42,96 42,95 43,94 44,92 44,91 44,90 43,90 42,88 43,87 43,86 43,85 42,84 41,83 41,82 40,80 40,79 40,78 40,74 40,73 41,71 41,70 42,69 42,68 43,67 43,66 44,66 46,64 46,63 46,62 47,62 47,61 48,60 48,57 47,56 47,55 46,54 44,54 43,53 42,53 42,54 41,54 40,54 39,54 38,55 37,56 34,59 33,59 33,61 33,62 32,62 32,64 32,65 31,66 30,65 30,64 30,60 30,59 31,58 31,57 32,56 32,55 36,51 37,51 38,51 39,50 40,50 41,49 42,49 43,49 44,49 45,50 46,50 48,50 49,50 50,49 50,48 49,47 47,45 46,45 45,45 44,45 42,44 40,43 39,43 38,42 37,41 35,40 35,39 35,38 34,38 34,37 33,36 33,35 33,34 33,33 32,32 32,29 33,28 33,27 33,26 33,25 34,24 34,22 35,22 35,21 35,20 36,19 36,18 37,18 37,17 38,16 40,14 41,14 42,13 44,12 45,12 46,12 47,11 48,11 49,11 50,11 51,12 52,12 53,12 54,12 55,12 57,10 58,9 59,8 60,8 62,7 63,7 64,7 65,7 66,7 66,8 71,8 72,7 73,7 77,2ZM54,55 53,55 53,56 52,57 52,60 52,61 52,62 51,63 51,64 50,65 49,66 48,67 48,68 47,69 47,70 46,71 46,72 45,73 45,74 45,76 45,77 46,77 46,78 47,78 48,78 49,77 50,76 50,75 51,75 52,74 55,71 55,70 55,69 55,68 55,67 55,66 56,65 56,64 57,63 58,62 59,61 60,60 60,59 60,58 59,57 58,57 57,56 56,56 55,55 54,55ZM72,97 71,98 70,99 69,100 68,100 63,105 62,105 61,105 60,105 59,106 58,108 57,108 57,109 56,110 56,111 56,112 56,113 57,114 58,114 67,114 78,114 79,114 80,113 82,112 82,111 82,110 83,109 83,108 83,107 83,106 83,105 82,104 80,102 79,101 78,101 77,101 76,100 75,100 73,98 73,97 72,97Z","ctfe-series3-20":"M71,5 72,4 78,4 78,5 79,5 80,5 81,6 82,6 82,7 84,8 85,9 86,9 86,10 87,10 88,11 89,11 90,12 91,12 92,13 93,15 93,16 94,17 94,18 94,19 92,20 90,21 89,22 89,25 89,26 90,26 95,31 96,32 97,31 98,30 99,29 99,28 100,27 102,25 103,24 104,24 105,23 106,23 107,23 108,23 109,24 110,24 110,25 111,25 112,26 113,26 114,27 115,28 116,28 117,29 118,29 118,30 119,30 120,31 121,31 122,32 125,35 125,36 125,38 125,39 125,40 124,42 123,43 123,44 122,45 119,48 118,48 117,49 116,49 115,49 114,49 114,48 113,48 112,47 111,47 110,47 110,46 109,46 108,46 107,47 106,48 106,49 106,50 107,51 107,52 107,53 108,54 107,55 107,56 107,57 107,58 108,58 108,59 109,60 109,61 109,62 110,62 110,63 110,64 110,65 111,66 111,67 111,68 110,69 110,70 109,71 109,72 108,73 108,74 105,76 104,77 103,77 102,77 101,77 100,78 98,78 97,79 97,80 98,81 100,82 100,83 101,83 102,84 103,85 103,86 104,87 104,88 105,89 106,90 106,91 105,92 105,93 105,94 106,94 106,96 107,97 107,98 107,99 107,100 106,101 106,102 107,102 111,106 111,107 112,107 113,106 114,107 114,108 115,109 115,110 116,111 116,112 117,113 117,114 117,115 117,116 118,117 120,119 120,120 121,127 121,128 124,131 125,132 124,133 124,134 123,134 122,134 122,135 120,135 119,135 118,136 117,136 116,136 115,136 113,136 112,137 111,137 110,137 109,136 106,136 105,137 104,137 103,137 94,137 93,138 92,138 83,138 49,138 48,138 47,137 46,137 38,137 37,136 32,136 31,136 30,136 29,136 28,136 27,136 26,136 25,135 24,135 22,135 22,134 20,134 19,132 20,131 22,129 22,128 22,120 23,119 25,117 25,116 25,115 25,114 26,114 26,113 26,112 26,111 27,110 28,109 29,108 29,107 29,106 30,105 30,104 31,103 32,103 33,102 33,101 32,100 32,99 31,98 31,97 31,96 31,95 30,94 29,94 28,93 27,92 27,91 27,90 27,89 28,88 28,87 29,86 30,85 30,83 31,82 30,81 30,80 31,79 31,78 32,77 33,75 34,75 35,74 36,73 36,72 36,71 36,70 35,70 35,69 35,68 35,66 34,65 32,63 32,62 32,61 32,60 32,59 32,58 33,57 33,56 33,55 34,54 36,52 37,52 38,51 39,50 40,49 40,48 40,47 40,46 40,45 40,44 39,44 38,43 37,43 37,42 36,41 36,40 36,39 36,38 38,36 39,36 39,35 39,34 40,34 40,32 39,31 38,30 37,30 36,30 35,29 34,28 34,26 33,26 33,25 33,24 32,23 32,22 33,21 33,20 34,20 34,19 35,19 36,19 37,18 38,17 39,16 41,14 42,14 43,13 44,13 47,13 48,13 49,12 51,10 52,10 53,9 54,9 55,8 56,8 58,7 59,7 68,7 69,6 70,5 71,5ZM70,100 69,101 68,101 67,102 66,102 66,103 65,103 64,103 63,104 62,104 62,105 61,105 59,107 59,108 58,108 58,109 57,109 56,109 55,109 55,110 54,110 54,111 54,112 55,113 56,114 57,114 66,114 80,114 81,114 82,113 82,112 83,112 83,111 83,110 82,110 80,108 80,107 79,106 79,105 78,104 77,103 76,103 75,102 73,100 72,100 71,100 70,100Z","ctfe-series3-21":"M72,10 73,10 78,10 79,10 80,11 81,11 82,11 82,12 83,12 86,15 86,16 86,18 87,19 87,20 87,21 88,22 88,23 88,26 89,27 89,28 90,28 91,28 92,28 93,28 94,27 95,26 96,28 97,29 98,30 97,30 97,31 96,32 97,33 97,34 95,34 94,34 93,35 93,36 93,40 93,41 93,42 92,42 92,43 92,44 92,45 92,46 92,47 93,48 94,48 95,48 96,48 96,47 96,46 97,45 97,44 97,43 98,43 98,42 99,42 100,41 101,40 101,38 102,38 102,37 102,34 103,33 103,32 103,31 103,30 104,28 104,27 105,26 105,25 105,23 106,22 106,21 107,20 107,19 107,18 107,17 108,16 109,15 110,15 110,16 110,22 110,34 110,35 109,36 109,37 110,38 113,41 114,41 115,42 117,44 117,45 118,46 118,51 118,52 117,53 117,54 117,55 116,56 116,57 115,58 111,62 111,63 110,64 110,65 109,66 108,67 108,68 106,70 105,70 104,71 103,71 102,71 101,72 100,72 99,73 98,73 94,73 93,73 92,73 91,73 90,74 90,75 90,76 91,77 92,78 93,79 94,79 94,78 95,78 96,78 97,79 99,81 99,82 100,83 100,84 100,85 100,86 100,87 101,89 101,90 107,96 108,98 109,99 109,100 110,101 110,102 110,103 110,104 109,105 108,106 107,107 107,108 107,109 107,112 107,113 108,114 109,115 110,115 113,115 114,115 115,116 116,116 117,116 118,116 118,117 119,117 120,117 120,118 121,118 121,119 121,128 122,129 124,131 124,132 124,133 123,134 122,134 121,135 119,135 118,135 118,136 117,136 116,136 115,136 114,136 113,136 111,136 110,136 109,136 101,137 100,137 99,137 90,137 78,137 77,138 76,138 67,138 58,138 57,138 56,137 55,137 46,137 43,137 42,137 41,136 32,136 31,136 30,136 26,136 25,135 24,135 22,135 22,134 20,134 19,132 20,131 22,129 22,128 22,120 23,119 23,118 24,118 24,117 25,117 26,117 27,116 28,116 29,116 30,116 31,115 32,115 33,115 33,114 34,114 34,113 34,112 34,111 35,110 36,109 36,108 36,107 36,106 34,105 34,104 33,103 33,102 32,100 32,99 31,98 30,98 29,97 28,97 27,96 27,95 26,94 25,94 25,93 25,92 25,91 26,90 27,90 27,89 28,89 29,88 31,86 32,86 33,85 35,83 35,82 36,82 35,81 35,80 33,78 32,78 31,77 30,76 30,75 30,74 31,73 31,72 31,71 30,70 30,69 30,68 30,67 30,66 30,64 30,63 31,62 32,61 33,60 33,59 33,58 34,57 35,56 36,56 37,55 37,54 37,53 38,52 39,51 41,51 42,50 42,49 43,49 43,48 43,47 42,46 41,45 41,43 40,42 38,40 38,39 38,37 38,36 39,35 39,34 39,33 39,32 40,30 41,29 41,28 42,27 47,22 48,20 48,19 52,16 53,15 54,15 55,14 57,14 58,13 62,13 63,14 64,14 65,13 66,13 67,13 68,13 69,12 70,11 71,11 72,10Z","ctfe-series3-22":"M74,2 74,1 75,1 79,1 80,1 81,2 82,2 82,3 83,3 84,3 85,3 86,3 86,4 87,4 89,6 89,7 90,8 90,10 91,10 91,11 91,14 91,15 90,16 90,17 90,18 89,19 89,20 90,21 93,24 93,25 94,26 95,27 95,28 95,29 96,30 96,35 95,36 95,37 95,38 95,39 95,40 96,40 97,40 98,40 98,39 99,38 99,37 100,37 101,36 102,36 102,35 103,35 104,35 105,34 106,34 106,33 107,33 108,32 109,32 110,31 111,31 112,30 113,30 114,29 115,29 116,28 117,28 118,27 119,27 120,26 121,26 126,26 127,27 128,27 129,27 130,27 130,29 130,31 129,31 128,31 127,31 126,30 125,29 124,29 122,29 121,29 120,30 119,30 118,31 117,32 116,32 115,33 114,33 113,34 112,34 111,35 110,35 109,36 108,36 107,37 106,37 106,38 105,38 104,39 102,40 102,41 102,42 102,46 102,47 103,48 105,50 105,52 106,53 108,54 108,55 110,55 110,56 111,56 111,57 112,58 114,60 115,61 116,61 118,63 118,65 119,66 119,67 120,69 120,70 120,71 120,72 120,73 119,74 119,75 118,76 118,77 118,78 117,79 117,80 116,81 116,82 115,82 115,83 115,84 114,84 113,85 112,85 111,86 110,86 110,87 108,87 107,88 106,88 106,89 106,90 106,91 107,92 107,93 108,94 108,95 108,97 108,98 108,99 108,104 108,105 109,106 110,106 111,107 114,110 115,110 115,111 115,112 115,113 116,114 117,115 117,116 121,120 121,121 121,128 122,129 125,132 125,133 124,134 123,134 122,135 121,135 120,135 119,136 118,136 117,136 116,136 115,136 114,136 113,136 112,136 110,136 110,137 109,137 108,138 107,138 106,137 101,137 100,137 99,138 98,138 90,138 78,138 77,139 76,139 67,139 57,139 56,139 55,138 54,138 45,138 44,137 43,137 35,137 34,137 34,136 30,136 29,136 28,136 25,136 24,135 23,135 22,135 21,134 20,134 19,133 19,132 20,131 22,129 22,128 22,121 23,120 23,119 24,118 25,118 26,117 28,115 28,114 29,113 29,112 29,111 30,110 31,109 31,107 32,106 33,105 34,105 35,104 35,103 35,102 34,102 34,101 34,100 34,99 35,98 35,97 35,96 34,96 34,95 33,95 33,94 32,93 32,92 32,91 33,90 34,89 34,88 35,87 35,86 36,85 36,84 37,83 38,83 38,82 39,81 40,80 40,79 41,78 41,77 40,76 40,75 39,75 38,75 38,74 34,70 33,70 33,69 33,66 32,65 32,64 31,63 31,62 31,60 31,59 31,58 32,58 32,57 34,56 34,55 34,54 35,53 35,52 35,51 36,50 36,49 36,48 36,47 37,46 38,45 39,45 40,44 41,44 42,43 44,41 44,40 44,38 44,37 44,36 43,35 43,34 43,33 42,32 42,31 42,30 42,29 43,28 43,27 43,26 43,25 42,24 40,22 39,21 39,20 39,19 39,18 38,17 39,16 39,15 39,14 39,13 40,12 40,11 41,10 43,8 44,7 45,7 46,7 46,6 47,6 50,6 51,7 53,7 54,7 55,7 57,5 58,5 58,4 59,4 61,3 62,3 66,3 67,3 68,4 70,4 71,3 72,3 73,2 74,2ZM70,102 70,103 68,104 67,105 66,105 64,107 63,108 62,108 61,110 60,111 60,112 61,113 62,114 71,114 78,114 79,114 80,114 80,113 80,112 80,111 80,110 78,109 78,108 78,107 78,106 77,106 76,105 75,104 74,104 73,102 72,102 71,102 70,102Z","ctfe-series3-23":"M56,4 57,4 58,4 59,4 60,5 61,5 62,5 62,6 64,7 65,7 66,7 67,7 68,6 69,6 70,6 71,6 72,5 73,5 74,5 74,6 75,6 77,6 78,6 78,7 79,7 80,8 81,9 82,9 83,9 84,9 85,10 86,10 86,11 87,11 92,11 93,11 94,11 94,12 95,12 96,13 97,13 100,16 100,17 101,18 101,19 102,20 103,20 104,20 105,21 106,21 107,21 108,21 109,22 110,22 110,23 110,25 110,26 109,26 109,28 108,29 108,30 107,30 107,31 107,32 106,33 102,37 101,38 102,39 102,41 103,42 104,43 105,44 105,45 106,46 107,47 107,48 107,49 107,50 106,50 104,52 103,53 102,53 102,54 101,54 100,55 99,55 98,56 97,56 96,56 94,58 94,59 95,60 96,61 96,62 97,62 97,63 97,64 97,65 97,66 98,66 98,68 99,69 100,70 100,71 100,74 101,75 101,76 101,77 101,78 100,79 100,80 99,81 99,82 99,83 100,84 100,85 101,85 102,85 103,85 104,86 105,86 106,87 107,88 107,89 108,90 109,91 109,92 110,93 110,94 110,95 109,96 109,97 108,98 108,99 109,100 109,101 109,102 109,103 109,104 109,105 111,106 111,107 112,107 114,107 115,107 115,108 116,109 116,110 117,110 117,111 117,113 118,114 118,115 118,116 119,117 121,119 122,120 121,121 121,122 121,127 121,128 122,129 124,130 124,131 125,131 126,132 125,133 124,134 122,134 122,135 121,135 120,136 119,136 118,136 117,136 115,136 114,137 113,137 112,137 111,137 110,136 108,136 107,137 106,137 98,137 98,138 97,138 88,138 74,138 73,139 72,139 63,139 58,139 57,138 56,138 47,138 45,138 44,138 43,137 42,137 34,137 33,136 30,136 29,136 28,136 27,136 26,136 26,135 25,135 24,135 23,135 22,135 21,135 20,134 19,133 19,132 19,131 20,130 21,129 21,128 21,120 22,119 25,116 25,114 26,114 27,113 27,111 28,110 28,109 28,107 29,106 29,105 29,104 28,103 28,102 27,102 27,101 27,100 27,99 27,98 26,98 24,96 23,95 22,95 21,94 19,92 19,91 18,90 17,89 16,88 16,87 15,86 15,85 14,84 14,83 14,81 14,80 13,79 13,78 13,74 13,73 14,72 14,71 14,69 14,68 15,67 15,66 15,65 15,64 16,63 18,61 18,59 19,58 20,57 21,57 22,56 23,55 24,55 25,54 26,54 27,53 28,53 32,53 33,53 34,54 35,54 36,55 37,55 38,55 39,54 40,53 41,51 41,50 42,49 43,49 43,48 43,47 44,46 45,45 45,44 45,43 44,42 43,41 43,39 42,38 41,38 41,37 41,36 40,34 40,33 40,30 39,30 39,29 39,28 39,27 40,26 41,25 42,25 43,25 44,25 45,25 46,25 47,25 48,24 49,24 49,23 49,22 50,22 50,21 51,20 51,19 51,15 51,14 52,13 52,12 52,11 52,10 53,9 53,8 53,7 54,6 55,6 55,5 55,4 56,4ZM60,103 59,103 58,104 57,104 56,105 55,105 54,105 53,106 51,108 51,109 50,110 48,112 48,113 48,114 49,114 50,115 51,115 52,114 53,114 58,114 59,113 60,112 61,111 61,110 61,109 62,108 62,106 63,106 63,105 63,104 63,103 62,103 61,103 60,103Z","ctfe-series3-24":"M34,2 34,1 35,1 36,1 37,1 37,2 37,3 37,4 36,5 36,9 37,10 38,11 39,11 40,10 41,8 41,7 41,6 42,6 43,5 44,5 45,6 45,7 44,8 44,10 45,11 45,12 46,13 47,13 48,12 50,11 50,10 50,9 51,8 52,7 53,7 54,8 54,9 54,10 53,11 53,12 53,14 54,15 56,17 57,17 58,17 59,16 60,16 61,16 62,16 63,15 64,15 65,15 70,15 71,14 72,14 73,15 74,16 75,16 76,16 77,16 78,16 79,16 80,17 81,17 82,16 83,15 83,14 83,13 83,12 82,11 82,10 82,9 82,8 83,8 84,8 85,8 86,9 86,10 87,11 88,12 89,12 90,12 91,11 91,10 90,10 90,8 89,7 89,6 88,5 88,4 87,3 87,2 87,1 88,1 89,1 90,1 90,2 95,7 96,7 97,7 98,6 99,5 100,4 101,5 102,6 102,7 102,10 102,11 101,12 101,13 100,14 99,15 98,15 98,16 97,16 96,17 95,17 94,18 94,19 95,20 95,21 96,22 96,23 95,24 95,25 95,26 94,27 94,28 93,29 93,30 93,31 92,32 92,33 91,34 90,36 89,36 89,38 88,38 88,39 87,40 86,42 87,43 87,44 87,45 87,46 87,47 87,48 87,49 86,50 85,51 85,52 84,53 83,53 82,54 82,55 81,55 81,56 81,57 82,57 82,58 83,58 84,59 85,60 86,60 87,60 88,61 89,61 90,61 91,61 92,60 93,60 94,59 94,58 94,56 94,55 93,54 94,53 95,52 96,52 97,51 98,51 98,50 99,50 99,49 99,46 99,45 100,45 101,45 102,44 109,44 110,45 111,46 111,47 111,48 112,49 112,50 113,50 114,50 115,50 116,51 117,52 117,54 118,54 118,55 119,55 124,55 125,55 126,54 127,54 128,55 129,55 130,56 130,57 130,59 130,60 130,61 130,62 129,62 129,63 128,63 126,63 125,63 124,64 122,64 121,64 120,65 120,66 119,66 119,67 118,68 118,69 118,76 118,77 117,77 116,75 116,74 115,73 115,72 114,72 113,72 112,72 111,74 110,74 109,75 108,75 107,75 106,76 105,77 104,77 103,78 102,78 101,79 98,82 97,82 97,83 98,84 99,85 99,86 100,86 100,87 101,89 101,90 101,91 102,92 102,93 102,94 101,95 101,96 101,97 101,98 102,98 102,99 102,100 102,101 101,102 102,103 103,104 103,105 104,106 105,107 106,107 107,108 110,108 111,108 112,108 113,109 113,110 114,111 114,113 115,114 116,115 116,116 118,118 119,118 120,118 120,119 120,120 121,128 121,129 123,130 123,131 124,131 125,132 125,133 124,134 122,135 121,135 120,135 119,136 118,136 117,136 116,136 115,136 114,136 113,137 112,137 111,137 109,137 108,137 107,138 106,137 98,137 97,138 96,138 87,138 74,138 73,138 72,139 71,139 62,139 59,139 58,139 58,138 57,138 48,138 43,138 42,138 42,137 41,137 35,137 34,137 33,136 28,136 27,136 26,136 23,136 22,135 21,135 20,134 19,134 18,133 18,132 19,131 21,129 21,128 21,120 22,119 24,118 24,117 26,117 26,116 27,116 27,115 28,114 28,112 28,111 28,110 29,109 29,108 29,107 29,106 28,106 28,105 27,105 26,104 25,103 24,103 24,102 23,102 23,101 21,99 21,98 21,97 21,96 21,95 21,94 21,93 22,92 22,90 23,90 24,88 25,88 26,88 29,88 30,87 31,86 32,85 31,84 31,83 31,82 30,81 29,80 29,79 28,78 29,77 29,76 30,75 30,74 31,73 31,72 31,71 31,70 32,69 32,68 36,64 37,64 38,63 39,63 40,62 42,60 43,59 43,58 43,57 44,57 45,56 46,56 47,55 48,55 49,55 50,54 50,53 51,53 51,52 51,51 50,50 49,50 49,49 48,49 47,48 45,46 44,45 44,44 43,43 43,42 41,41 41,40 42,39 42,38 42,37 41,37 40,36 39,36 38,36 37,35 36,35 35,34 34,34 34,33 33,32 32,31 32,30 31,30 31,29 31,27 30,26 29,25 29,24 29,23 29,22 28,21 28,20 29,19 29,18 30,17 31,17 31,16 30,15 26,11 26,10 25,10 25,9 25,6 25,5 26,4 27,4 28,4 29,6 30,6 31,6 32,6 32,5 33,4 33,3 33,2 34,2ZM63,108 62,108 60,111 60,112 60,113 61,114 62,114 70,114 78,114 79,113 80,112 80,111 80,110 80,109 79,108 78,108 77,108 76,108 75,108 74,109 73,109 70,109 69,109 68,108 67,108 66,108 65,108 64,108 63,108Z","ctfe-series3-25":"M67,6 67,5 68,5 74,5 75,5 76,6 77,6 78,7 82,7 83,7 84,6 86,6 86,5 87,5 88,6 90,6 90,7 91,7 92,8 93,9 94,9 95,10 99,14 100,15 100,16 100,17 100,18 100,19 100,20 100,21 101,22 101,23 101,24 100,25 100,27 101,28 101,29 101,30 101,31 102,32 103,33 103,34 104,34 104,38 103,38 103,39 103,40 102,41 102,42 102,43 103,44 104,44 105,43 106,43 106,42 107,42 108,42 109,42 110,41 114,41 115,41 116,41 117,40 119,40 120,41 121,41 122,42 123,41 124,41 125,41 125,42 126,42 126,43 127,44 127,45 128,46 128,47 128,48 128,50 129,51 129,52 129,53 129,54 128,54 128,55 127,56 125,57 124,57 123,58 122,59 121,59 119,60 118,60 118,61 117,61 115,61 114,62 113,62 112,63 111,63 110,64 110,65 110,66 111,66 111,67 111,72 111,73 110,74 109,74 109,75 108,76 107,78 106,78 105,79 104,79 101,79 100,79 99,79 98,80 97,80 96,80 96,81 96,82 96,83 98,85 99,86 100,87 100,88 101,88 102,89 103,89 104,90 106,92 107,93 108,93 110,95 110,96 110,101 110,102 109,102 109,103 108,104 109,105 109,106 110,106 110,107 110,108 109,109 109,110 110,110 111,111 112,112 113,112 114,113 115,113 116,114 117,114 118,116 118,118 119,118 119,119 120,120 121,122 122,122 123,123 124,123 125,124 125,125 125,126 125,127 125,128 125,129 125,131 125,132 126,133 127,134 127,135 127,136 126,137 124,137 123,138 122,138 122,137 121,137 120,138 119,138 118,138 117,138 116,139 115,139 111,139 110,139 109,140 102,140 101,140 100,140 91,140 74,140 73,141 72,141 71,141 69,141 68,141 67,141 66,140 58,140 45,140 44,140 43,140 42,140 35,139 34,139 30,139 29,139 28,138 27,138 26,138 25,138 24,137 23,137 21,137 20,137 19,137 18,136 17,135 16,135 16,134 16,133 17,133 18,132 19,131 19,130 19,129 19,128 19,127 20,126 20,124 20,123 21,122 22,122 23,121 24,121 26,121 27,120 30,118 30,116 31,115 31,114 32,114 32,113 33,112 33,111 33,110 34,109 34,108 33,107 32,106 31,105 30,105 29,104 28,104 27,103 26,103 26,102 24,100 23,100 22,99 22,98 21,98 20,96 19,95 19,94 18,94 18,93 17,92 17,90 16,89 16,88 16,87 16,86 16,81 16,80 16,79 16,78 17,77 17,76 17,75 18,74 19,73 19,72 20,71 24,67 25,67 26,66 27,65 28,65 29,65 30,64 35,64 36,65 37,65 38,65 38,66 38,67 37,68 35,69 34,69 31,72 31,73 31,74 31,75 30,76 30,77 30,78 31,79 31,81 32,82 35,85 36,85 37,86 38,86 39,85 40,84 41,83 41,82 41,81 41,80 42,79 43,78 43,77 44,76 45,75 46,75 47,75 48,75 49,75 50,75 51,73 51,72 51,71 47,67 47,66 46,66 46,65 46,64 47,63 47,62 48,62 48,61 48,60 48,59 48,58 47,57 46,57 46,56 45,56 45,55 45,54 44,54 44,53 45,52 46,51 47,50 48,50 49,49 50,49 51,49 51,48 52,47 51,46 50,44 49,44 49,43 48,42 47,41 46,41 46,40 45,40 44,39 43,39 42,38 42,37 41,36 41,35 41,34 41,33 42,32 42,31 43,30 46,27 47,26 47,25 47,24 47,23 48,22 49,21 49,20 50,19 50,18 51,18 53,15 54,15 55,14 56,13 57,13 58,12 62,8 63,7 64,7 65,7 66,6 67,6ZM69,104 68,104 67,105 66,105 65,106 64,107 63,108 62,109 61,110 60,110 59,110 58,110 58,111 57,112 56,114 54,116 54,117 54,118 55,119 56,119 65,119 83,119 84,119 85,118 86,117 86,115 87,114 86,113 85,112 85,111 84,110 84,109 84,108 84,107 84,106 83,106 82,105 81,105 79,104 78,104 70,104 69,104Z","ctfe-series3-26":"M74,5 75,4 76,4 77,5 78,5 79,5 80,6 81,7 82,7 86,7 87,7 88,6 90,6 91,6 92,6 93,6 94,6 94,7 95,7 96,7 97,8 98,8 102,12 102,13 102,14 103,14 103,15 104,16 104,17 103,18 103,19 103,20 104,21 104,22 104,23 104,24 104,25 103,26 103,27 104,28 104,29 104,30 104,31 104,32 104,33 105,34 105,35 106,36 106,38 106,39 106,40 107,42 106,44 105,44 105,45 106,46 106,47 104,47 103,48 102,48 102,49 101,49 100,49 99,50 98,51 97,51 96,52 95,52 94,53 94,54 94,55 95,56 98,59 98,60 99,61 99,62 100,62 100,63 106,69 106,70 107,70 107,71 107,72 108,73 108,77 107,78 107,79 106,80 106,81 107,82 108,83 108,84 109,85 109,86 109,88 109,89 109,90 108,90 109,91 109,92 110,93 111,93 113,93 114,93 114,94 115,94 117,94 118,94 118,95 119,95 120,95 121,95 122,95 123,95 124,95 125,95 126,96 126,97 126,98 125,98 125,99 124,100 122,102 122,103 121,104 119,106 119,107 118,108 117,109 117,110 116,110 116,114 117,114 117,115 119,117 120,117 121,117 122,117 122,118 122,119 122,120 123,121 124,122 125,122 126,123 127,123 127,124 127,132 128,133 128,134 129,134 130,134 131,135 131,136 130,136 129,137 127,137 126,138 123,138 122,138 122,139 121,139 114,139 113,139 112,140 102,140 101,140 92,140 49,140 48,140 47,140 46,140 37,139 36,139 35,139 30,139 29,138 28,138 26,138 25,138 24,137 22,137 21,136 19,136 18,136 16,135 15,135 14,134 14,133 15,133 17,132 18,132 18,131 19,130 19,122 19,121 19,120 18,119 17,119 16,118 14,118 14,117 12,116 11,115 10,114 9,113 9,112 8,111 8,110 8,108 8,107 9,106 10,106 10,105 11,105 14,105 15,106 16,106 18,106 19,105 20,105 22,105 23,105 23,104 24,103 23,102 23,101 23,98 23,97 24,96 24,95 24,94 24,92 24,91 23,90 22,90 22,89 21,89 21,88 21,87 21,86 22,85 22,83 23,82 24,81 24,80 24,79 24,78 25,78 25,77 26,76 26,75 27,74 28,74 28,73 29,73 30,74 32,74 33,74 34,73 34,72 35,72 35,71 35,70 34,70 33,68 32,67 32,65 33,64 33,63 33,62 34,61 34,60 35,59 37,57 37,55 38,54 37,53 35,51 35,50 34,49 33,48 33,47 33,46 34,46 34,45 35,44 38,41 39,40 40,40 41,39 42,39 42,38 44,38 45,37 46,37 47,36 49,35 49,34 49,33 48,32 47,31 47,30 48,29 50,27 50,26 50,25 51,24 51,23 51,20 51,19 52,18 53,17 54,17 54,16 55,16 56,16 57,16 58,16 62,12 63,11 63,10 64,10 65,8 66,8 66,7 67,7 68,7 69,6 70,6 71,5 72,5 73,5 74,5Z","ctfe-series3-27":"M70,2 70,1 71,1 79,1 80,1 81,2 82,2 82,3 83,3 84,3 85,4 86,4 90,8 90,9 90,10 91,10 91,11 91,12 92,13 92,14 92,15 93,16 93,17 93,18 93,20 93,21 94,21 94,22 95,22 96,22 97,22 98,23 99,23 100,24 101,24 104,28 105,29 105,30 106,31 106,32 107,33 107,34 106,35 105,36 105,37 105,39 105,40 104,41 104,42 103,42 103,43 102,44 102,45 102,48 102,49 103,50 103,51 104,52 104,53 104,54 104,55 103,57 103,58 100,61 99,61 98,61 98,62 96,62 95,63 95,64 95,65 95,66 96,66 96,67 97,68 97,69 98,70 99,70 99,71 99,72 100,73 100,74 102,76 103,76 103,78 104,79 104,86 103,86 103,87 103,88 104,89 107,92 108,92 109,92 110,93 111,94 112,94 114,94 115,95 116,95 118,95 119,95 120,96 122,96 123,96 125,97 125,98 124,98 124,99 123,100 123,101 122,102 121,102 121,103 120,104 118,104 118,103 117,103 115,103 114,102 112,102 111,102 110,101 109,101 108,101 107,100 106,100 103,100 102,99 101,99 96,99 95,99 94,100 94,101 95,102 95,103 95,104 96,106 97,107 97,108 98,109 99,109 100,110 101,110 102,110 103,111 104,111 105,112 107,112 108,112 109,112 110,113 111,114 111,115 112,117 112,118 113,118 113,119 114,120 115,121 116,121 117,121 118,121 119,121 120,122 121,122 122,122 123,123 124,124 124,125 125,132 125,133 127,134 127,135 128,135 128,136 126,137 125,137 124,138 123,138 122,138 121,138 120,138 119,138 118,138 118,139 117,139 113,139 112,139 111,139 110,140 103,140 102,140 93,140 74,140 73,141 72,141 71,141 62,141 61,141 60,141 59,140 50,140 43,140 42,140 41,140 33,139 32,139 31,139 28,139 27,139 26,138 24,138 23,138 22,137 21,137 20,137 18,136 16,135 15,134 16,134 18,131 18,130 18,125 18,124 19,123 20,122 20,121 20,120 21,119 21,118 22,117 22,115 23,114 23,113 24,112 24,111 24,110 24,109 24,107 24,106 24,105 24,104 24,103 25,102 26,101 27,100 28,100 28,99 29,98 29,97 31,95 32,95 32,94 33,94 33,93 33,92 32,91 30,88 29,88 29,86 28,85 29,84 29,83 29,82 30,82 31,80 32,79 32,78 33,78 33,77 34,76 34,75 35,75 37,75 38,75 38,74 39,74 39,73 39,72 38,71 37,70 36,69 35,67 34,67 33,66 32,66 31,64 31,62 30,62 30,61 29,60 29,59 29,58 30,58 30,56 31,55 31,54 32,54 32,53 32,52 32,51 35,49 37,48 38,48 38,47 39,47 40,46 41,45 42,45 43,44 45,44 46,44 48,42 49,42 51,42 52,42 53,41 54,41 55,41 55,40 56,39 56,38 56,37 58,35 59,34 59,33 59,32 60,31 62,29 62,28 61,27 60,26 58,26 58,25 56,25 55,25 54,24 53,24 52,24 51,23 50,23 49,22 48,21 47,21 46,20 45,19 45,18 44,18 41,14 40,14 39,13 38,12 38,11 37,10 36,9 36,8 37,7 37,6 38,6 38,5 39,5 40,5 41,4 42,4 43,3 44,3 45,3 53,3 54,3 55,4 56,4 57,4 58,4 59,5 60,5 62,5 62,6 63,7 65,7 66,8 70,12 71,13 71,14 72,14 72,15 73,16 73,17 73,18 74,18 75,19 76,20 77,19 78,18 78,17 77,16 77,15 76,14 75,13 75,12 74,11 73,10 73,9 72,8 72,7 71,6 70,5 70,3 70,2ZM58,105 58,106 57,106 56,107 54,109 53,109 52,110 50,110 50,111 49,112 48,114 47,114 46,115 45,115 44,116 43,116 43,117 43,118 44,118 44,119 45,119 46,120 46,119 47,119 48,119 57,119 73,119 74,119 74,118 76,116 76,115 76,114 75,113 75,112 74,111 73,110 71,110 70,109 69,109 68,109 67,108 66,108 66,107 65,107 64,106 63,106 61,106 60,106 59,105 58,105Z","ctfe-series3-28":"M43,2 43,1 44,1 47,1 48,1 49,2 50,3 51,3 52,4 53,4 54,5 55,6 56,6 57,7 58,7 58,8 59,8 60,9 61,9 62,9 62,10 63,11 64,11 65,11 66,10 66,9 68,9 69,8 70,7 71,6 71,3 71,2 72,1 73,1 75,1 76,1 76,2 77,3 78,4 80,6 81,7 82,7 82,8 83,9 83,10 84,10 84,11 85,11 86,12 86,11 87,11 88,10 89,10 92,10 93,10 94,11 95,12 96,12 97,13 98,13 98,14 99,14 99,15 100,16 100,17 101,18 101,19 102,20 102,21 101,22 101,23 101,24 101,25 101,26 101,27 100,28 100,29 100,30 99,31 99,32 99,33 99,34 99,35 99,36 100,38 102,40 103,41 104,41 104,42 104,43 103,44 103,45 102,46 102,47 100,47 98,48 97,49 96,49 95,49 94,49 94,50 93,50 92,51 90,52 90,53 90,54 91,54 92,55 93,56 94,56 94,55 95,55 96,54 97,54 98,53 99,53 100,52 101,52 102,52 104,50 105,49 106,49 107,49 108,48 115,41 116,40 116,39 117,38 118,36 119,36 119,34 120,34 121,32 122,32 122,31 123,31 124,31 126,31 127,31 128,32 129,32 130,34 131,34 131,35 131,39 131,40 130,41 130,42 129,42 129,43 128,44 128,45 127,46 126,46 125,47 124,47 123,46 122,46 121,46 120,47 118,49 117,49 116,50 115,51 115,52 114,52 114,53 113,53 112,54 112,55 112,56 111,57 111,58 109,60 108,61 108,62 108,63 106,64 106,65 106,66 107,66 107,68 107,69 108,70 107,70 107,71 107,72 107,73 107,74 106,74 106,75 105,76 105,77 104,78 102,80 101,81 100,81 99,81 98,81 97,82 96,82 95,83 94,84 94,85 94,86 95,86 98,90 99,90 100,91 101,91 102,92 104,93 105,93 106,94 106,95 107,96 107,97 107,98 108,98 108,101 107,102 107,103 108,104 109,105 109,106 109,108 109,109 110,110 111,110 111,111 112,111 113,112 114,112 118,112 118,113 119,113 120,114 121,116 121,117 121,118 122,118 122,119 122,121 122,122 123,122 125,124 125,125 125,126 125,131 125,132 126,133 127,134 128,134 128,135 128,136 127,137 126,137 125,137 124,138 123,138 119,138 118,138 118,139 117,139 113,139 112,139 111,139 110,140 103,140 102,140 93,140 74,140 74,141 73,141 72,141 65,141 64,141 63,141 62,140 54,140 43,140 42,140 41,140 35,140 34,139 33,139 29,139 28,139 27,138 26,138 25,138 24,138 23,137 22,137 21,137 20,136 19,136 18,135 18,134 19,134 19,133 19,125 19,124 20,123 21,122 22,122 23,121 24,120 25,118 25,117 26,116 26,114 27,114 27,113 27,112 28,110 28,109 28,108 27,107 26,107 25,107 24,106 23,106 22,105 21,104 20,104 19,103 18,103 18,102 17,102 17,101 16,100 16,99 15,98 15,97 14,96 14,95 13,94 13,92 13,91 13,90 13,89 13,86 14,85 14,84 14,82 15,81 15,80 15,79 16,78 17,77 17,76 18,76 18,75 19,75 22,72 23,71 24,71 25,70 26,69 27,69 28,69 29,69 30,68 31,68 32,69 32,70 32,72 33,73 33,74 33,75 33,76 34,77 34,78 34,79 35,80 35,81 35,82 35,83 35,84 36,85 36,86 37,86 38,87 39,87 40,87 40,86 41,86 41,85 41,84 41,83 42,82 42,81 41,80 41,79 40,78 38,76 37,75 37,74 36,73 36,71 37,70 37,69 37,68 37,67 37,66 38,66 39,66 40,66 41,66 42,65 43,64 43,63 44,62 43,62 43,61 41,59 40,59 39,58 38,57 38,56 37,55 37,54 36,53 36,52 36,51 36,50 36,49 35,48 35,47 36,46 36,45 37,45 38,44 39,43 40,43 41,42 42,41 43,40 44,40 44,39 44,38 45,37 45,36 46,35 47,34 47,32 47,31 46,30 45,30 45,29 44,29 43,28 44,27 46,25 46,24 46,23 46,22 45,22 45,21 45,20 44,19 44,18 44,17 43,16 43,15 43,14 43,6 43,2ZM78,105 76,107 75,107 74,108 73,108 72,108 71,108 70,108 69,107 68,107 67,107 66,106 65,106 64,105 63,105 62,105 61,105 60,106 56,110 55,110 54,111 53,111 52,112 50,114 49,114 49,115 48,116 48,117 48,118 48,119 49,119 50,120 55,120 56,119 57,119 58,119 66,119 78,119 79,119 80,119 81,120 83,120 84,119 85,119 86,117 87,117 87,116 87,115 86,114 83,112 83,111 83,110 84,109 84,108 83,107 83,106 82,106 82,105 80,105 79,105 78,105Z","ctfe-series3-29":"M45,2 46,1 52,1 53,1 54,2 55,3 56,3 57,3 58,4 59,5 60,5 61,6 62,7 63,8 65,10 66,10 67,9 68,9 69,8 70,8 71,8 72,8 73,8 74,8 75,8 78,8 78,9 79,9 80,9 81,9 82,9 82,8 83,8 84,7 85,7 86,7 86,6 88,6 89,5 90,5 91,5 93,4 94,4 95,3 96,3 97,3 98,3 98,4 98,10 98,12 98,13 97,14 97,17 97,18 98,18 98,19 99,20 99,21 100,22 100,23 101,25 101,26 101,28 101,29 100,30 99,32 99,33 99,34 99,35 98,36 97,37 97,38 96,38 96,39 95,40 94,42 95,43 96,45 97,45 98,46 97,47 97,48 96,49 95,49 93,51 92,52 91,52 90,53 89,54 87,54 86,55 86,56 86,57 87,58 88,58 89,58 90,57 91,56 92,56 93,55 94,55 94,54 95,54 96,53 97,52 98,52 98,51 99,51 101,51 102,50 103,49 104,49 105,50 106,50 106,49 107,49 108,49 109,48 110,48 110,49 111,49 112,49 113,49 114,49 114,48 115,48 115,47 116,46 116,45 117,45 118,44 120,43 121,43 122,43 123,43 124,43 124,44 124,45 124,46 123,46 123,47 122,47 122,48 121,48 120,50 119,50 118,50 117,50 116,50 115,51 114,52 113,53 113,54 112,55 110,58 109,58 109,60 108,61 106,62 106,63 105,63 105,64 105,65 106,66 106,67 106,68 105,69 105,70 104,71 104,72 103,73 103,74 102,74 100,77 99,77 98,77 98,78 97,78 96,78 95,78 94,79 93,79 92,79 91,80 89,82 89,83 89,84 94,89 95,89 96,90 98,92 100,93 101,93 102,95 103,95 103,96 103,97 104,98 104,99 104,100 104,101 104,102 104,103 104,104 106,105 106,106 106,108 106,109 107,110 110,113 111,113 114,113 115,114 116,115 117,117 117,118 118,119 118,120 119,121 120,122 121,122 122,122 123,123 124,123 125,124 125,125 125,126 125,131 125,132 126,133 128,134 128,135 128,136 127,137 126,137 125,137 124,138 123,138 122,137 121,138 120,138 118,138 117,139 116,139 112,139 111,139 110,139 110,140 102,140 101,140 92,140 73,140 72,141 71,141 70,141 66,141 65,141 64,140 55,140 45,140 44,140 43,140 42,140 34,139 33,139 29,139 28,139 27,138 26,138 25,138 24,138 23,137 22,137 21,137 20,136 19,136 18,136 16,135 16,134 18,132 19,131 19,130 20,129 20,126 20,125 20,124 21,123 22,122 23,122 24,121 25,120 25,119 26,118 27,117 27,116 27,115 28,114 28,113 29,112 29,111 29,110 30,109 30,108 31,107 31,106 30,106 30,105 30,104 31,103 31,102 31,101 30,100 29,100 28,100 27,99 26,99 26,98 25,98 24,97 23,97 22,96 20,94 19,93 19,92 18,91 18,90 17,90 17,89 17,88 16,87 16,86 16,82 15,82 15,81 15,80 15,78 15,77 16,76 16,74 16,73 17,71 17,70 17,69 18,68 18,67 19,66 20,65 20,64 23,62 23,61 24,61 25,61 26,60 27,59 28,59 29,59 30,59 30,58 31,58 32,59 33,59 35,59 36,59 37,60 38,61 39,62 40,64 40,65 40,66 39,66 39,67 37,69 36,69 31,69 30,69 30,70 27,72 27,73 27,74 26,74 26,76 25,77 25,78 25,81 25,82 26,82 26,84 27,85 27,86 28,86 28,87 29,87 30,88 30,87 31,87 31,86 32,86 32,85 34,83 35,82 35,81 36,80 40,76 41,76 44,76 45,75 46,75 46,74 47,74 48,73 49,72 49,71 48,70 42,64 42,63 43,62 45,60 45,59 46,58 46,56 46,55 45,54 45,53 46,52 47,52 48,52 49,51 50,50 50,49 50,48 49,48 48,48 46,49 46,48 45,48 45,47 44,46 44,45 44,44 43,44 42,44 41,44 41,45 40,46 40,47 39,47 39,46 38,46 38,45 37,44 37,43 37,42 38,42 38,40 39,39 39,38 38,37 38,36 38,35 38,34 37,34 35,32 35,31 35,30 34,30 34,29 35,29 36,29 37,29 38,29 38,28 38,27 38,26 37,26 37,25 38,25 39,25 40,26 41,26 42,25 42,24 43,24 43,23 42,22 43,22 43,21 42,20 43,19 43,18 43,13 43,12 43,11 44,10 44,9 44,8 44,7 44,6 45,5 45,4 45,3 45,2ZM63,104 62,104 62,105 61,105 59,107 59,108 58,109 58,110 57,110 57,112 56,113 55,114 54,115 53,115 52,115 51,116 50,116 49,116 49,117 48,118 49,118 49,119 50,119 50,120 54,120 54,119 55,119 56,119 65,119 78,119 79,119 80,120 82,120 83,119 84,119 85,118 85,117 85,116 84,115 84,114 83,114 82,114 81,114 81,113 80,112 80,111 79,110 79,109 78,108 76,107 75,107 74,107 74,106 73,106 72,105 71,105 70,105 70,104 69,104 68,104 64,104 63,104Z","ctfe-series3-30":"M58,2 59,2 61,2 62,2 62,3 63,3 65,4 66,4 67,4 70,4 70,3 71,3 72,3 73,2 74,2 76,2 77,2 78,3 79,3 80,4 81,4 82,5 83,6 84,6 85,7 86,8 87,9 87,10 88,10 88,11 88,12 88,13 88,14 88,15 88,16 88,17 88,19 88,20 88,21 88,22 88,23 88,24 88,25 89,26 89,27 90,28 90,29 91,30 92,31 93,33 93,34 93,35 94,36 94,37 93,38 93,40 93,41 93,42 92,42 92,43 93,44 94,44 95,44 96,43 96,42 97,41 97,40 97,38 98,38 98,37 99,36 99,35 100,34 104,30 105,30 106,29 107,29 109,28 110,28 116,28 117,28 118,28 119,29 120,29 121,29 122,30 123,31 126,33 126,34 127,35 127,36 128,37 128,38 129,39 129,40 129,41 129,42 129,43 130,44 130,45 130,46 129,46 129,47 129,49 129,50 128,51 128,53 129,54 130,55 131,56 132,57 131,58 131,59 130,60 129,61 129,62 128,62 128,63 127,64 127,65 126,65 126,66 124,66 123,67 122,67 121,67 120,67 119,66 118,65 119,63 119,62 120,62 120,61 119,60 119,59 120,58 120,57 122,56 122,55 122,54 122,53 123,52 123,51 124,50 124,49 124,46 125,46 125,45 125,44 125,43 124,42 124,41 124,40 124,39 123,38 123,37 122,36 120,34 119,34 118,33 117,33 116,32 111,32 110,33 108,33 107,34 106,34 106,35 104,36 104,37 103,38 102,39 102,41 101,42 101,43 102,44 102,46 103,46 104,48 105,49 105,50 106,51 108,53 108,54 108,59 109,60 109,61 113,64 113,65 113,66 113,67 113,68 114,69 114,70 114,71 113,72 113,73 113,74 113,75 112,76 112,77 108,80 106,81 105,81 104,82 103,82 101,82 100,82 99,81 98,81 98,82 97,82 97,83 97,86 97,87 98,88 99,89 100,89 101,90 102,91 102,92 102,93 102,94 103,94 103,95 104,96 104,97 106,98 106,99 107,100 107,101 107,102 108,102 108,103 108,104 108,105 106,107 105,107 105,108 105,109 106,110 108,112 109,112 110,113 112,113 113,114 114,114 115,115 116,115 117,116 120,119 121,120 121,121 124,124 125,125 125,126 124,126 124,130 125,131 125,132 128,134 128,135 128,136 127,136 126,137 124,137 123,138 122,138 118,138 117,139 116,139 111,139 110,139 109,140 102,140 101,140 100,140 91,140 73,140 72,141 71,141 70,141 65,141 64,141 63,141 62,140 54,140 44,140 43,140 42,140 34,139 33,139 32,139 28,139 27,139 26,138 24,138 23,138 22,137 21,137 20,137 19,137 18,136 17,136 16,136 14,135 14,134 15,133 16,133 17,132 18,132 18,131 18,130 18,125 18,124 20,123 22,122 23,121 24,120 25,119 25,118 28,116 29,115 30,115 30,114 31,114 31,113 31,112 31,111 31,110 28,108 28,107 28,106 28,105 28,104 28,103 28,102 27,101 27,100 27,99 27,98 26,98 26,97 26,96 26,95 28,94 30,94 31,93 31,92 31,91 30,90 29,89 29,88 28,87 29,86 29,85 30,84 31,83 31,82 31,81 31,80 31,79 32,78 33,77 33,76 36,74 36,73 37,73 39,73 40,73 41,74 42,74 42,73 43,72 43,71 43,70 42,69 41,69 41,68 41,64 41,63 42,62 43,62 43,60 43,59 44,58 43,58 43,57 42,57 41,56 40,56 39,55 38,54 38,53 38,51 39,50 40,49 39,48 39,47 36,45 35,44 34,44 34,43 33,43 32,42 32,41 32,38 32,37 33,36 33,35 34,34 35,33 36,32 36,31 36,30 34,28 34,27 35,26 36,25 36,24 38,22 39,22 39,21 40,20 41,19 41,18 41,17 42,17 43,16 44,15 46,13 46,12 47,11 47,10 47,9 48,8 50,6 50,5 51,5 52,5 53,4 54,4 54,3 55,3 56,3 57,3 58,3 58,2ZM68,105 67,106 66,106 65,106 64,106 63,107 62,107 62,108 58,112 57,112 57,113 57,114 56,114 56,115 55,116 55,117 55,118 56,119 57,119 66,119 80,119 81,119 81,118 82,118 82,117 82,116 81,115 81,114 80,114 80,113 80,112 80,111 78,110 78,109 77,109 76,109 75,108 74,108 74,107 73,107 72,106 71,106 70,105 69,105 68,105Z","site-01":"M109,15 110,15 113,15 114,15 115,16 115,17 115,19 115,20 116,21 116,22 117,22 118,22 118,23 119,23 120,23 121,23 122,24 123,25 123,26 124,27 124,36 124,57 124,58 124,59 124,60 124,62 124,63 124,64 124,65 124,70 125,70 125,71 127,73 127,74 128,74 128,85 128,86 128,87 128,88 128,89 128,93 127,94 127,95 127,96 127,97 128,98 128,103 127,104 127,105 127,106 127,107 128,108 128,109 129,109 130,109 130,110 131,110 131,111 131,118 132,119 132,120 132,121 132,122 131,122 131,123 130,123 130,124 129,124 128,124 127,124 126,126 125,126 124,127 123,127 122,126 121,126 120,127 119,127 116,127 115,127 114,127 114,128 111,128 110,128 109,128 102,129 101,129 100,129 91,129 54,129 53,129 52,129 51,129 50,129 42,129 41,128 40,127 39,127 38,127 30,127 29,126 28,125 27,125 26,124 23,124 22,124 22,123 22,121 22,120 23,119 24,118 24,117 24,116 23,115 22,115 21,115 20,115 19,114 18,114 18,113 20,112 21,112 22,112 22,111 23,111 24,111 25,111 26,111 26,110 27,110 28,109 29,109 30,109 31,108 32,108 33,108 34,108 34,107 35,107 36,107 37,107 38,107 38,106 39,105 40,104 40,101 39,100 39,99 39,98 39,97 39,96 40,95 40,86 40,81 40,80 41,79 42,79 42,78 44,76 45,74 45,72 46,71 46,70 46,66 45,65 45,64 45,55 45,43 45,42 44,41 44,38 45,38 45,37 47,37 48,36 50,36 51,36 52,36 53,36 54,36 55,36 57,37 58,37 59,38 59,39 60,39 61,38 62,38 62,37 63,36 64,35 64,34 63,33 63,32 63,31 63,29 63,28 63,27 64,26 65,24 66,23 67,23 68,23 69,22 70,22 74,22 75,21 76,21 80,21 81,21 82,21 82,20 86,20 87,20 88,20 89,20 97,20 98,20 99,20 103,20 104,21 105,21 106,21 107,20 108,20 108,19 108,18 109,17 109,16 109,15ZM115,29 114,30 114,31 113,31 113,32 113,38 113,39 112,40 112,49 112,52 113,53 113,54 114,54 114,55 115,55 116,55 117,55 118,54 118,53 119,53 119,52 119,45 119,44 118,43 118,42 118,34 118,32 118,31 117,30 116,30 116,29 115,29Z","site-02":"M72,14 73,14 74,14 75,14 75,16 76,17 76,18 77,18 77,19 77,20 77,21 77,22 78,22 78,24 79,25 79,26 80,27 80,28 81,30 81,31 81,32 84,35 84,36 84,42 84,43 83,44 83,45 82,46 81,47 77,52 77,53 77,54 79,55 80,56 81,56 82,56 83,57 84,57 85,58 86,59 87,59 88,59 89,60 90,60 93,64 93,65 94,66 94,68 94,69 93,70 93,71 92,72 91,73 90,73 90,74 89,75 88,75 87,75 86,76 84,78 84,79 84,87 84,88 84,89 85,90 86,91 87,92 87,93 88,94 92,98 93,98 96,98 97,98 98,99 99,99 100,99 101,99 102,100 103,100 104,100 105,100 106,100 106,101 107,101 109,101 110,102 111,102 112,102 113,103 114,103 115,103 116,104 117,104 118,104 119,105 120,105 120,106 121,106 121,107 125,111 125,112 125,118 126,119 126,120 126,121 126,122 125,122 123,125 122,125 121,125 120,126 119,126 118,127 117,127 116,127 115,127 114,128 113,127 112,127 111,127 110,127 109,127 108,128 105,128 104,128 103,128 102,128 95,129 94,129 85,129 50,129 49,129 48,128 41,128 40,128 39,128 36,128 35,127 34,127 28,127 27,127 26,126 24,126 23,126 22,125 21,125 20,124 19,124 18,123 17,122 17,121 17,120 18,119 18,118 19,118 19,117 19,111 19,110 20,110 22,108 22,107 22,106 23,106 23,105 24,104 24,102 24,101 25,100 25,99 25,98 26,98 26,97 26,96 26,95 27,94 27,93 27,92 28,91 28,90 29,90 29,88 30,87 31,86 31,84 31,83 30,82 29,81 28,80 29,79 29,78 30,77 30,76 30,75 30,74 29,74 28,73 26,72 24,70 23,69 23,68 22,67 22,66 22,65 21,64 21,63 21,59 21,58 22,58 22,56 23,55 23,54 24,53 24,52 26,50 27,50 28,50 29,50 30,49 31,48 32,49 33,49 34,49 35,49 36,50 38,50 38,51 39,52 40,53 40,54 41,54 41,55 41,58 41,59 42,60 43,60 44,60 45,59 45,58 46,57 46,56 47,55 47,54 48,54 50,52 50,51 50,50 49,50 48,48 47,47 47,46 46,46 46,44 46,43 46,42 46,41 46,40 47,39 47,38 47,37 47,36 48,35 47,34 47,33 46,32 46,31 46,24 46,23 47,22 47,21 47,20 47,19 48,18 50,18 52,18 53,19 54,19 54,20 55,20 56,21 58,22 59,21 60,21 61,21 62,20 66,20 67,20 70,17 70,16 71,15 72,14ZM68,76 68,77 68,82 68,83 68,84 68,85 68,86 68,87 68,88 69,89 70,90 72,90 73,90 74,89 75,88 76,88 76,87 76,86 76,80 76,79 76,78 75,78 74,77 73,77 71,76 70,76 69,76 68,76ZM49,89 48,89 46,91 46,92 45,93 45,94 44,94 44,95 40,99 40,100 40,101 41,102 42,102 46,102 47,101 48,101 50,101 51,101 52,100 54,99 54,98 53,97 53,95 53,94 53,93 53,92 52,90 51,89 50,89 50,88 49,89Z","site-03":"M19,16 20,16 23,16 24,16 25,16 26,17 28,19 29,19 30,18 35,18 36,18 37,17 38,17 38,18 39,18 40,19 41,19 42,19 42,20 43,20 44,20 46,20 47,21 48,21 49,21 50,21 51,20 54,20 54,21 55,21 56,21 57,22 59,24 59,25 60,26 60,27 60,30 61,30 61,31 61,32 61,33 60,34 60,35 57,38 56,39 56,42 57,42 57,43 57,44 57,47 57,48 57,49 56,50 55,51 55,52 54,53 54,54 54,55 55,55 57,56 58,56 58,57 59,57 61,57 62,58 62,59 64,59 65,60 66,60 66,61 67,61 69,63 70,63 70,64 74,64 75,63 76,63 77,63 85,63 86,62 94,62 95,61 96,61 102,61 103,61 104,62 105,62 106,62 107,62 108,63 109,63 112,63 113,63 114,63 114,64 117,64 118,64 119,64 122,64 122,65 123,65 125,65 125,66 126,66 126,67 126,71 126,72 125,73 124,73 123,73 122,73 122,74 121,74 116,74 115,74 114,75 112,78 111,78 110,78 109,79 108,80 107,80 106,81 104,83 103,83 102,84 100,86 99,86 98,87 98,88 97,88 97,89 97,90 98,90 98,91 99,91 100,92 101,92 102,93 103,94 104,94 105,95 106,95 106,96 107,96 108,97 109,97 110,98 110,99 111,99 112,100 113,101 114,101 115,102 116,102 117,102 118,102 118,103 118,105 118,106 119,106 120,107 121,108 122,108 122,109 123,109 124,110 124,111 124,117 125,118 126,119 126,120 126,121 124,123 123,123 122,124 121,124 120,124 119,125 118,125 118,126 117,126 116,127 115,127 113,127 112,127 111,127 110,128 110,127 109,127 108,127 105,127 104,127 103,127 102,128 98,128 97,128 96,128 95,128 85,129 84,129 83,129 74,129 46,129 45,129 44,129 43,128 33,128 32,128 31,128 26,128 26,127 25,127 24,127 21,127 20,127 19,126 18,126 17,126 16,127 15,127 14,126 12,126 11,126 10,125 9,125 8,125 7,124 6,123 6,122 6,121 6,120 6,119 6,118 6,110 7,110 9,108 9,107 9,106 9,101 9,100 10,99 10,98 10,97 10,96 11,95 11,94 10,93 8,91 7,91 7,90 7,88 7,87 7,86 8,86 8,82 8,81 8,80 10,78 11,78 11,77 10,76 9,75 7,75 6,74 4,72 4,71 3,70 3,68 2,67 2,66 2,65 3,64 3,62 4,61 4,60 5,60 6,59 8,58 8,57 9,57 10,57 11,56 12,56 13,55 14,55 14,54 16,52 16,51 16,50 13,47 12,46 12,45 12,44 11,43 11,42 11,39 11,38 12,37 12,36 14,35 14,34 14,33 14,32 13,31 13,30 12,30 12,29 11,27 11,26 11,25 11,24 12,22 13,21 13,20 13,19 14,19 14,18 15,18 16,17 17,17 18,16 19,16ZM49,76 48,76 48,77 48,78 50,80 50,81 50,83 50,84 49,85 49,86 49,87 49,88 50,89 49,90 48,91 48,92 48,93 48,96 47,97 47,98 47,99 47,100 48,101 48,102 49,102 50,102 50,103 51,103 52,103 53,103 54,102 61,95 62,95 62,94 64,92 65,92 66,91 68,89 68,88 68,87 68,86 67,86 66,85 65,84 64,84 63,83 62,83 62,82 61,82 60,81 59,81 58,80 57,79 56,79 55,79 54,78 52,76 51,76 50,76 49,76Z","site-04":"M78,21 79,21 80,22 81,23 81,24 81,25 82,26 82,27 83,28 83,29 83,34 84,35 84,36 85,36 86,37 89,40 89,41 90,42 91,42 91,43 91,45 91,46 91,47 91,48 91,49 90,50 90,51 91,52 91,53 92,54 93,56 93,57 93,58 93,59 92,61 92,62 91,62 91,63 91,64 92,65 93,66 93,67 93,68 93,69 93,70 92,70 92,71 91,71 90,72 90,73 90,74 91,74 91,75 91,76 92,77 92,78 92,80 93,81 93,82 95,84 96,85 96,86 97,86 98,87 99,87 100,88 101,88 102,89 102,90 103,90 105,93 106,93 107,93 108,92 110,90 111,90 112,90 113,91 114,92 115,93 115,94 115,95 115,96 116,96 117,97 118,98 118,99 118,100 118,101 117,102 117,105 117,106 118,106 119,107 121,108 122,108 122,109 123,109 125,111 125,112 125,118 126,119 126,120 126,121 126,122 125,122 125,123 125,124 124,124 123,124 122,124 122,125 121,125 120,126 119,126 118,127 117,127 116,127 115,127 114,128 113,127 112,127 111,127 110,127 109,127 108,128 104,128 103,128 102,128 96,128 95,129 94,129 85,129 49,129 48,129 47,129 46,128 38,128 37,128 34,128 33,127 32,127 31,127 29,127 28,127 27,126 26,126 25,126 24,126 23,126 22,126 21,126 20,126 19,125 18,125 17,125 16,124 14,122 13,122 13,121 13,119 13,118 14,118 14,117 14,113 14,112 15,111 15,110 16,109 16,108 17,108 18,107 19,107 20,106 20,105 20,104 19,103 18,103 17,103 16,103 15,102 14,102 14,101 13,101 12,101 11,100 10,100 9,98 8,97 8,96 7,95 7,94 6,94 6,93 6,91 6,90 7,90 8,90 9,90 10,91 11,92 12,93 13,93 14,93 16,93 17,93 18,92 19,91 19,90 19,89 18,88 18,86 17,86 17,84 17,83 16,82 16,80 16,79 16,78 16,74 16,73 16,72 16,71 17,70 17,69 17,68 17,67 18,66 18,65 19,64 19,63 19,62 19,61 20,60 20,59 21,58 21,57 22,56 23,55 23,54 24,54 26,52 26,51 26,50 27,50 29,47 30,47 31,46 32,45 33,45 34,44 35,43 36,43 37,42 38,42 38,41 40,41 41,41 42,40 44,39 45,39 46,39 47,39 48,39 49,38 50,38 50,37 51,36 51,35 51,34 51,33 51,32 50,31 51,30 51,26 51,25 51,24 52,24 53,24 54,24 55,25 56,25 57,26 58,27 59,28 62,31 63,31 63,32 64,33 64,34 65,34 66,34 70,34 71,33 72,32 73,30 73,29 74,28 74,27 75,26 76,25 76,24 77,22 78,21Z","site-05":"M63,17 64,16 66,16 67,17 68,17 70,17 70,18 71,18 72,19 75,22 76,24 76,25 77,26 78,27 79,28 80,29 81,29 83,31 84,32 86,32 87,32 87,33 87,34 87,35 87,36 87,37 86,38 86,39 86,40 84,40 83,40 82,40 81,41 81,42 81,43 80,44 80,45 79,46 78,47 77,48 76,48 73,52 72,53 73,54 73,55 74,56 75,57 75,58 76,58 76,59 77,61 77,62 78,63 79,64 79,65 80,66 83,69 84,69 85,69 86,69 86,70 87,70 88,70 89,69 89,68 88,67 86,65 86,63 85,62 86,61 86,59 87,58 88,57 89,57 90,56 91,56 92,56 93,56 94,56 95,57 96,57 97,57 97,58 98,58 98,59 99,60 99,61 99,62 99,63 98,64 98,65 97,66 97,67 96,68 97,69 98,70 101,70 102,70 102,71 103,71 106,71 107,71 108,71 110,72 111,73 112,73 113,74 114,75 114,76 115,77 115,78 116,79 116,80 116,81 116,88 116,89 116,90 116,92 116,93 117,94 118,94 118,95 119,95 120,95 121,96 122,97 122,98 122,100 122,101 121,102 120,103 120,105 121,106 122,107 123,108 124,108 125,109 126,110 127,111 127,112 127,118 128,120 128,121 127,122 126,123 125,124 124,124 122,125 121,126 119,126 118,127 116,127 115,127 114,127 114,128 113,128 112,127 111,127 110,127 109,127 108,127 107,127 106,128 102,128 101,128 100,128 99,128 90,129 89,129 80,129 53,129 52,129 51,129 50,128 42,128 40,128 39,128 38,128 34,128 33,127 32,127 31,127 28,127 27,127 26,126 25,126 24,127 23,127 22,127 22,126 21,126 19,126 18,126 18,125 16,125 15,125 14,124 12,122 12,121 12,120 11,119 11,118 12,118 12,117 13,116 13,115 13,114 13,110 14,109 15,108 15,107 16,106 16,105 18,104 19,103 19,102 20,102 20,101 20,100 20,99 21,98 22,97 22,96 22,95 22,94 23,94 23,93 23,92 23,91 24,90 24,89 24,86 24,85 21,82 20,81 20,80 19,79 19,78 18,77 18,75 17,74 17,68 17,67 18,66 18,65 18,64 19,63 19,62 20,61 20,60 22,59 22,58 23,57 24,56 25,55 26,55 27,54 28,54 29,55 29,56 29,57 29,58 28,58 28,59 28,60 28,62 27,62 27,63 27,64 27,65 27,66 28,67 29,67 30,67 30,66 31,65 32,64 33,63 34,63 35,62 35,61 36,61 37,60 39,58 40,57 40,56 42,54 43,54 43,53 42,52 39,49 39,47 38,46 36,44 35,43 35,42 35,41 36,40 36,39 38,37 39,37 39,36 39,34 39,33 38,32 38,31 39,30 40,29 40,28 42,27 42,26 43,25 47,21 48,20 49,20 50,19 51,19 53,19 54,18 55,18 56,18 57,18 58,17 62,17 63,17ZM105,74 104,75 102,75 100,76 99,76 98,77 97,77 96,78 95,80 95,81 95,82 95,83 95,84 94,85 94,86 93,87 93,88 93,89 92,90 93,90 93,91 94,91 94,92 95,92 96,92 97,92 98,92 99,92 100,91 101,91 102,91 103,91 104,90 105,90 106,91 107,91 108,91 109,92 110,92 111,91 112,91 112,90 113,89 113,88 113,87 113,82 113,81 112,79 112,78 111,78 111,77 110,76 109,75 108,75 107,75 106,74 105,74ZM74,80 73,80 72,81 71,81 70,82 69,82 69,83 68,84 68,86 69,87 69,88 69,89 69,90 68,90 67,92 67,93 68,94 70,96 71,96 72,96 73,95 73,94 73,93 74,92 74,91 75,90 77,88 78,88 78,87 79,87 80,87 81,86 82,86 84,86 85,86 86,85 87,85 88,85 89,84 90,84 90,83 90,82 89,81 88,80 87,80 86,80 85,80 84,80 83,81 82,81 78,81 77,81 76,80 75,80 74,80Z","site-06":"M64,18 64,17 65,17 70,17 71,17 72,18 73,18 74,19 76,20 77,20 78,20 79,20 80,20 81,20 82,20 82,21 83,21 84,22 85,23 86,23 86,24 87,25 87,26 88,27 88,28 89,30 88,31 88,32 89,33 89,34 88,36 88,37 88,38 88,39 92,42 92,43 93,43 93,44 93,45 92,46 92,47 91,48 91,49 91,50 91,51 89,51 87,53 86,53 86,54 85,55 84,55 83,55 82,56 81,56 80,56 80,57 80,58 80,59 80,60 80,61 81,62 81,64 82,65 82,66 83,66 83,68 83,69 84,70 84,78 84,80 84,81 84,82 85,82 86,83 87,84 88,84 89,85 90,85 91,86 92,86 93,87 94,87 94,88 95,88 96,89 97,89 98,89 98,90 99,91 100,91 101,91 102,92 103,93 104,93 105,94 106,94 106,95 107,95 108,95 109,96 110,96 111,97 112,97 113,97 114,98 114,99 116,99 117,99 118,100 119,100 120,100 125,100 126,101 127,102 128,102 129,103 129,105 130,106 129,107 129,108 129,109 130,110 131,111 132,112 132,118 132,119 133,120 133,121 132,122 130,124 129,124 128,124 127,124 126,125 125,126 124,126 123,127 122,127 121,126 120,126 119,126 118,127 114,127 113,127 112,128 108,128 107,128 106,128 96,129 95,129 94,129 86,129 62,129 61,129 60,129 59,128 49,128 48,128 47,128 42,128 42,127 41,127 40,127 37,127 36,127 35,126 34,126 33,126 32,126 31,126 30,126 29,126 28,126 27,125 26,125 25,125 23,124 22,124 22,123 21,123 21,122 20,121 20,120 20,119 20,118 21,118 21,117 21,116 21,115 20,114 21,114 21,113 21,112 21,109 21,108 22,107 23,106 23,105 23,104 23,103 24,102 25,101 25,100 25,99 25,98 26,97 26,96 26,95 26,94 27,94 27,93 27,92 27,91 28,90 30,88 30,87 30,84 30,83 29,82 21,74 20,73 20,72 19,70 18,69 18,68 18,67 18,66 17,66 17,65 17,63 17,62 16,61 16,56 17,55 17,54 17,53 18,52 18,50 19,50 19,49 20,48 24,44 25,43 26,43 27,42 28,42 34,42 35,42 36,43 37,43 38,43 38,44 39,44 41,46 42,47 43,46 44,46 45,45 45,44 45,43 45,42 44,41 44,40 43,38 43,37 43,36 44,34 45,33 45,32 46,32 46,31 47,31 48,30 48,29 48,24 49,23 50,22 51,21 52,21 56,21 57,21 58,21 58,20 59,20 60,18 61,18 62,18 63,18 64,18ZM79,87 78,88 77,89 77,90 76,90 76,92 76,93 76,94 75,94 75,95 75,96 76,97 76,98 77,98 78,98 79,99 81,101 82,101 83,101 84,102 86,102 86,104 87,105 87,106 87,107 87,108 88,109 89,109 90,108 90,107 90,106 90,105 90,103 91,102 92,102 98,102 99,102 100,101 99,100 99,99 98,98 97,98 96,97 95,97 94,96 93,95 92,95 91,94 90,93 89,92 88,92 87,91 86,91 86,90 85,90 84,89 83,89 82,88 81,87 80,87 79,87ZM51,90 50,91 48,93 48,94 47,94 47,95 46,96 46,98 45,98 45,99 44,100 44,101 45,102 46,103 50,103 51,102 52,102 54,102 55,101 56,100 56,99 56,93 56,92 56,91 55,90 54,90 52,90 51,90Z","site-07":"M56,14 57,13 58,13 58,14 59,14 59,15 59,16 60,17 60,18 61,19 61,20 61,21 61,22 62,23 62,24 62,26 62,27 63,28 63,29 64,30 64,31 64,32 65,33 66,33 67,33 67,34 68,35 69,37 69,38 68,40 68,41 67,42 66,43 66,44 65,45 64,46 64,47 64,48 65,49 66,49 66,48 67,48 67,47 68,46 69,45 70,45 71,44 74,44 74,45 75,45 76,45 76,46 77,46 77,47 78,48 79,49 80,49 81,49 82,49 83,50 84,50 85,51 86,51 87,52 87,53 87,55 87,56 86,56 86,57 85,57 84,58 83,58 82,59 80,61 80,62 79,62 79,63 79,64 79,68 79,69 80,70 83,73 84,73 85,74 86,74 87,74 88,75 89,75 90,75 90,76 91,76 92,78 93,78 94,78 94,79 97,81 97,82 97,91 97,97 97,98 98,98 100,100 101,100 105,100 106,101 107,101 111,101 112,101 113,102 114,102 115,102 116,103 117,103 119,103 120,103 121,103 122,104 123,104 124,104 125,104 126,105 126,106 126,107 126,108 126,109 127,110 128,111 128,112 128,113 128,118 129,118 129,119 130,120 130,121 129,122 127,124 126,124 125,124 124,124 123,126 122,126 121,127 120,127 118,127 117,126 116,126 115,127 114,127 110,127 109,127 108,128 104,128 103,128 102,128 92,129 91,129 90,129 82,129 57,129 56,129 55,129 54,128 45,128 44,128 43,128 38,128 38,127 37,127 36,127 33,127 32,127 31,126 30,126 29,126 28,127 27,127 26,126 25,126 24,126 23,125 22,125 21,125 20,124 19,124 18,123 18,122 17,121 17,120 17,119 18,118 18,117 19,116 19,115 19,111 19,110 20,110 21,108 22,108 23,107 24,107 26,107 26,106 28,104 29,103 29,102 29,101 29,100 29,99 30,98 30,94 30,93 29,93 28,92 26,92 25,92 24,91 23,91 22,91 21,91 20,90 15,85 15,84 14,83 13,82 12,81 12,80 12,79 12,78 11,77 11,76 11,75 11,70 11,69 11,68 12,66 13,64 13,63 13,62 14,62 14,61 14,60 15,60 16,60 17,62 17,64 18,65 19,66 18,67 18,68 18,69 19,69 20,69 21,67 23,65 23,64 23,63 23,62 24,61 24,59 24,58 24,57 24,56 24,55 24,54 25,55 27,58 28,58 28,59 30,60 30,61 30,62 31,63 31,64 31,65 32,66 33,67 33,69 34,70 35,70 35,71 36,71 37,70 38,69 38,68 38,62 37,61 37,60 36,59 36,58 37,58 37,57 37,55 38,54 39,53 39,52 38,51 37,50 35,50 34,49 33,49 32,48 31,48 30,47 28,45 28,44 28,43 29,42 29,41 30,40 31,39 31,38 31,37 30,36 29,35 29,34 28,33 28,32 28,31 28,30 27,30 27,29 27,28 27,20 27,19 28,18 29,17 30,17 31,18 33,18 34,19 35,19 36,20 37,20 38,21 39,21 40,22 41,22 42,22 42,21 43,21 44,21 45,20 46,20 46,21 47,21 48,21 49,21 50,20 56,14Z","site-08":"M73,16 74,16 81,16 82,16 83,16 87,16 88,16 89,16 90,16 95,16 96,16 97,16 98,17 99,17 99,18 99,19 99,20 99,29 99,60 99,61 98,62 98,71 98,77 98,78 99,78 100,79 101,80 102,81 102,82 101,82 101,83 101,84 102,85 102,86 102,94 102,98 102,99 103,100 104,102 105,102 106,102 110,102 111,102 112,103 113,103 116,103 117,103 118,103 118,104 123,104 124,104 125,104 126,105 127,105 129,105 130,106 131,106 131,107 131,108 130,108 127,108 126,109 125,110 124,111 124,116 125,117 125,118 126,119 127,119 127,120 126,121 125,122 124,124 123,124 122,124 121,125 120,125 118,125 118,126 117,126 116,126 115,126 114,127 113,127 112,126 111,126 110,126 110,127 109,127 104,127 103,127 102,127 102,128 97,128 96,128 95,128 94,128 86,128 81,128 80,129 79,129 78,129 70,129 59,129 58,129 57,128 48,128 42,128 41,128 40,128 33,127 32,127 31,127 28,127 27,127 26,126 22,126 21,125 20,125 19,125 18,125 17,124 14,124 13,124 12,124 11,123 10,123 9,121 9,120 9,119 9,118 10,118 10,117 10,111 10,110 11,110 12,108 13,108 14,107 16,107 17,106 18,104 19,104 19,103 19,99 19,98 20,97 19,96 19,95 18,94 17,94 16,94 15,94 14,93 13,93 12,93 11,93 10,92 9,92 8,91 7,91 6,91 6,90 4,89 3,88 3,87 1,86 1,85 1,78 1,77 2,76 3,77 4,77 5,76 10,72 10,71 10,70 10,69 9,69 8,69 7,69 6,70 5,71 3,72 3,73 3,74 2,74 1,74 1,72 1,67 1,66 2,66 2,65 3,65 4,64 5,64 6,64 10,64 11,64 13,65 14,65 16,67 17,68 18,67 19,66 19,65 19,64 20,63 20,62 20,61 20,60 18,58 17,58 16,58 15,58 14,57 13,56 13,55 13,54 13,53 13,52 13,51 14,50 14,48 14,47 15,46 14,45 11,42 11,41 10,40 10,38 9,38 9,37 9,32 9,31 10,30 11,30 11,29 12,29 14,29 15,30 16,30 18,30 19,31 20,31 21,31 22,30 27,25 28,25 29,25 30,25 35,25 36,25 37,24 38,24 38,23 39,23 40,22 41,21 42,21 43,20 44,21 45,22 46,23 47,24 48,25 49,25 52,28 52,29 52,30 52,31 52,32 54,33 54,34 54,35 54,36 55,37 56,38 57,39 58,39 59,40 60,42 61,43 61,44 60,45 60,46 60,47 59,48 59,49 58,50 57,50 57,51 56,52 55,52 52,56 52,57 53,58 54,58 62,58 64,58 65,58 66,59 67,60 68,61 69,61 70,61 71,61 71,60 72,59 72,50 72,26 71,25 71,24 71,23 71,18 71,17 73,16ZM53,72 52,72 52,73 52,74 52,75 52,76 52,77 52,78 53,79 53,80 53,81 53,87 53,88 52,89 52,90 52,94 51,95 51,96 51,97 51,98 52,99 53,101 54,101 55,102 56,102 58,102 59,101 60,100 60,99 60,98 60,97 60,90 60,89 60,88 60,85 61,84 61,83 62,82 63,82 63,81 63,78 63,77 62,76 60,74 59,73 58,73 57,72 56,72 55,72 54,72 53,72Z","site-09":"M52,16 53,16 56,16 57,16 58,16 58,17 59,17 60,17 61,18 64,21 64,22 64,24 65,25 65,26 65,27 65,28 65,29 65,30 65,31 66,32 68,34 69,36 69,37 69,38 68,40 68,41 67,42 66,43 66,44 65,45 63,47 62,47 62,48 61,48 61,49 60,50 61,50 61,51 62,51 64,51 65,51 66,51 66,52 68,52 69,52 70,52 71,53 72,53 74,53 74,54 75,54 76,55 77,55 78,56 79,57 79,58 80,58 82,60 82,61 82,62 83,62 83,63 84,64 84,65 85,66 85,67 85,68 85,77 85,82 86,83 87,84 89,85 90,85 96,85 97,85 98,86 106,86 106,87 107,87 116,87 117,87 118,88 126,88 127,88 128,88 129,88 130,89 130,90 130,94 130,95 128,96 126,97 126,98 125,98 125,99 125,100 125,101 126,102 126,106 125,107 125,108 125,109 126,110 127,111 128,112 128,117 128,118 129,119 130,120 129,121 126,124 124,125 123,125 122,126 121,126 120,127 119,127 117,127 116,127 115,127 114,128 114,127 113,127 112,127 110,127 109,127 108,128 102,128 101,128 100,128 91,129 90,129 81,129 54,129 53,129 52,129 51,128 42,128 41,128 40,128 39,128 38,128 34,128 33,127 32,127 31,127 28,127 27,127 26,126 24,126 23,126 22,126 21,125 20,125 19,126 18,126 18,125 16,125 15,125 14,124 13,124 12,123 12,122 12,121 11,120 11,119 11,118 10,118 10,117 10,116 10,115 9,114 9,113 10,112 10,111 10,110 10,109 11,108 11,107 11,106 10,105 10,104 10,103 10,102 9,102 9,101 10,100 10,99 11,98 11,97 12,96 12,95 13,94 13,93 14,92 15,91 15,90 15,89 14,88 13,87 12,87 10,85 10,84 10,82 10,81 9,80 9,79 9,78 8,78 8,77 8,76 8,75 7,74 7,73 7,66 7,65 8,63 8,62 8,61 9,60 9,59 9,58 10,57 10,56 11,55 11,54 12,54 13,52 13,51 14,50 16,48 17,48 18,47 20,46 20,45 21,45 22,44 23,43 25,43 26,42 27,41 28,41 29,40 29,39 29,36 29,35 30,34 30,30 30,29 29,28 29,27 30,26 32,24 33,23 33,22 35,21 36,20 37,20 38,19 38,18 38,17 40,17 41,16 51,16 52,16ZM75,64 74,64 72,64 71,65 70,65 69,65 68,65 67,64 66,65 65,66 64,66 63,67 62,67 61,68 60,68 59,68 58,68 58,69 57,70 58,71 58,73 59,74 60,74 60,75 61,75 62,75 63,75 64,74 65,74 66,74 67,74 68,73 69,73 71,73 72,73 73,73 74,72 75,72 76,72 77,72 78,71 79,70 80,69 80,68 79,67 79,66 78,65 77,64 76,64 75,64ZM74,77 73,78 72,78 70,78 69,78 68,79 67,79 66,79 65,79 64,79 63,80 62,80 61,80 60,80 59,81 59,82 59,86 60,87 60,88 61,88 62,88 63,88 65,88 66,87 67,87 69,87 70,87 70,86 71,86 73,86 74,86 74,85 75,85 76,85 77,85 78,84 79,83 79,82 80,82 80,79 79,78 78,77 74,77Z","site-10":"M46,17 47,16 50,16 51,17 52,17 53,17 54,18 55,19 56,19 57,20 58,20 63,26 64,26 65,28 65,29 65,30 65,32 65,33 66,34 67,34 67,35 68,35 69,35 70,35 71,35 72,35 73,35 74,34 75,34 76,33 77,33 78,33 79,34 79,36 80,36 80,37 80,38 79,38 79,40 78,40 77,40 76,40 75,40 74,40 73,42 72,43 72,44 71,45 71,46 70,46 69,47 69,48 68,49 68,50 68,51 68,52 69,52 70,52 73,52 74,52 75,51 76,51 77,50 78,50 79,50 80,49 81,49 83,49 84,49 85,50 86,50 87,50 87,51 88,52 88,53 89,54 89,55 90,56 91,57 91,58 92,58 92,59 93,60 93,61 93,62 94,63 94,64 94,65 94,66 95,66 95,67 95,69 95,70 96,72 96,73 96,74 96,75 97,76 97,77 97,78 97,79 98,80 98,82 99,82 99,83 99,85 99,86 100,88 100,89 101,90 102,90 103,91 106,93 106,94 107,95 107,97 107,98 108,98 108,100 107,101 107,102 108,103 108,104 109,104 110,104 115,104 116,105 117,105 118,105 120,105 121,105 122,106 126,111 127,111 127,112 126,113 126,114 126,116 126,117 127,118 128,120 128,121 125,124 124,124 123,124 122,124 121,125 120,125 119,126 118,126 117,127 116,127 115,127 114,126 113,126 112,127 111,127 107,127 106,127 105,128 99,128 98,128 97,128 88,128 82,128 81,129 80,129 79,129 70,129 64,129 63,129 62,129 62,128 53,128 48,128 47,128 46,128 40,128 39,127 38,127 34,127 33,126 32,126 29,126 28,126 27,125 26,125 25,125 24,125 23,125 22,124 21,124 20,124 19,124 18,123 16,122 16,121 15,121 15,120 16,119 16,118 17,118 17,117 17,116 17,111 17,110 18,110 19,109 20,108 21,108 22,107 24,107 25,106 26,106 27,105 30,102 31,102 31,101 31,100 32,99 32,98 32,97 33,96 33,95 34,94 35,93 35,92 35,91 35,90 30,85 30,83 29,82 29,78 30,77 30,75 31,74 31,71 31,70 30,70 28,68 27,68 26,68 25,68 24,68 23,69 22,69 22,70 21,70 21,72 21,73 21,74 20,75 19,75 19,74 19,70 20,69 23,66 23,65 25,65 26,65 26,64 28,64 29,65 30,65 31,66 32,66 33,67 34,69 34,70 35,71 35,72 35,73 35,74 34,74 34,76 33,77 33,78 34,79 35,80 36,79 37,79 38,78 39,77 40,76 41,74 41,73 41,68 41,67 40,66 40,65 40,62 40,61 40,60 40,59 40,58 39,57 38,57 36,57 35,57 34,56 33,55 32,55 31,54 30,54 30,53 30,51 30,50 31,50 31,49 30,48 29,47 28,47 24,47 23,47 22,46 21,45 20,45 19,44 18,43 18,42 17,42 17,41 16,39 16,38 16,33 16,32 16,31 17,30 17,29 17,28 18,27 21,24 22,24 22,23 23,23 24,22 26,22 26,21 27,21 30,21 31,22 32,22 33,23 34,23 35,24 36,24 37,26 38,26 39,25 40,25 41,24 42,24 43,23 44,23 45,22 45,21 45,19 45,18 46,18 46,17ZM67,68 66,68 66,69 65,70 65,74 66,75 66,76 66,77 66,78 67,78 67,79 67,86 67,87 66,88 65,89 65,90 65,93 65,94 64,94 64,95 64,96 64,97 64,98 65,98 66,98 66,97 68,95 69,95 70,95 70,94 71,94 74,94 75,94 75,93 76,92 76,90 75,89 75,88 75,87 75,86 74,85 74,84 74,83 74,82 73,82 73,81 73,80 73,79 73,78 72,78 72,77 72,76 72,75 72,74 71,73 71,72 71,70 70,70 68,68 67,68ZM85,73 84,73 83,73 82,73 81,73 80,74 79,75 79,76 79,77 79,78 80,79 80,80 80,81 80,82 81,82 81,83 82,84 83,84 85,84 86,84 87,84 89,84 90,83 91,82 92,81 92,80 91,79 91,78 91,77 91,76 90,75 90,74 89,74 88,73 87,72 86,72 85,73Z","site-11":"M70,18 71,18 72,18 73,19 74,19 74,18 75,18 76,19 77,19 78,19 79,19 80,19 81,19 82,19 82,18 83,18 84,19 85,20 86,20 88,20 89,21 90,21 91,22 92,22 93,23 94,23 94,24 95,24 95,25 96,26 97,28 97,29 97,30 97,31 97,32 96,33 96,35 96,36 96,37 95,38 95,39 94,40 93,41 93,42 94,43 95,44 95,45 95,48 95,49 94,50 93,51 91,53 91,54 91,55 91,56 92,56 93,56 96,56 97,56 98,56 99,55 100,55 101,54 102,53 103,53 104,53 105,53 106,53 107,53 108,53 109,53 110,54 111,55 113,55 114,56 115,57 116,57 117,58 117,59 118,60 118,61 118,62 118,63 117,64 117,65 117,66 117,67 117,68 117,69 117,70 116,70 116,78 117,79 117,80 118,81 119,81 121,81 122,81 122,82 122,83 123,83 123,84 122,85 121,86 120,87 120,96 120,98 121,99 121,100 121,101 121,103 121,104 122,105 123,106 123,107 123,108 124,109 124,110 127,112 127,113 128,114 128,118 128,119 128,120 129,121 129,122 129,123 128,123 127,124 126,124 125,124 124,124 123,124 122,124 122,125 121,125 120,125 116,125 115,125 114,126 106,126 106,127 105,127 96,127 92,127 91,127 90,127 90,128 81,128 67,128 66,127 65,127 56,127 52,127 51,127 50,126 42,126 41,125 40,125 38,125 37,125 36,125 35,124 31,124 30,124 29,123 28,123 27,122 28,121 29,120 29,119 29,118 29,114 29,113 30,112 30,111 31,110 32,110 33,109 34,109 35,108 37,107 37,106 37,105 37,104 36,103 34,103 34,102 30,99 30,98 29,97 29,96 29,94 29,93 29,92 28,91 28,90 28,89 28,88 28,86 28,85 29,85 30,84 31,83 32,83 34,81 35,80 37,80 38,80 39,79 39,78 38,77 38,76 38,74 37,73 37,72 36,71 36,70 35,70 35,69 35,68 35,67 35,66 36,66 39,62 40,61 43,58 43,57 44,56 46,54 46,53 48,53 49,52 51,50 52,49 51,48 51,47 49,45 48,44 48,43 46,41 45,41 45,40 45,39 46,38 47,38 47,36 47,35 48,34 48,33 48,32 48,31 49,30 52,26 53,26 53,25 54,25 54,24 58,21 59,20 61,20 62,21 63,21 65,21 66,21 67,20 67,19 68,19 69,19 70,19 70,18Z","site-12":"M64,14 65,13 66,13 67,13 68,14 69,14 70,15 71,16 72,16 73,17 74,17 75,19 76,20 76,21 77,22 77,23 78,24 80,26 81,26 82,26 83,27 84,27 85,28 85,29 86,30 87,31 87,32 87,34 87,35 87,36 88,37 88,38 88,39 88,40 88,41 88,42 89,43 90,43 90,44 91,44 91,46 92,47 92,48 93,48 94,48 95,48 95,47 96,46 96,45 97,44 97,43 97,42 97,41 98,40 102,36 103,36 106,36 107,36 109,37 110,37 110,38 111,38 112,38 112,39 112,40 112,42 112,43 112,44 112,46 111,47 111,48 111,49 110,50 109,50 109,51 109,52 109,53 110,54 111,54 111,55 112,55 113,56 115,58 116,59 116,60 117,62 117,63 117,66 117,67 116,69 116,70 115,70 115,71 114,72 114,73 114,74 114,75 115,76 115,77 115,78 114,79 114,80 114,81 114,82 115,82 115,83 115,86 114,87 114,88 114,89 114,90 115,90 115,91 115,94 115,95 114,96 114,97 115,98 115,101 115,102 114,102 114,103 114,104 114,105 113,106 113,107 113,108 113,109 114,110 116,110 117,111 118,112 119,113 119,114 119,118 119,119 120,120 120,121 121,121 122,121 122,122 122,123 121,124 120,124 118,125 117,125 110,125 109,126 108,126 103,126 102,126 102,127 101,127 90,127 89,128 80,128 66,128 65,127 64,127 63,127 54,127 52,127 51,127 50,126 44,126 43,126 42,125 39,125 38,125 37,124 34,124 33,124 32,124 31,123 30,123 29,122 30,121 31,120 32,120 32,119 32,118 32,114 33,114 33,113 34,112 34,111 35,110 37,110 38,109 39,109 40,109 41,109 42,108 43,108 45,106 45,105 46,105 46,104 47,104 48,103 48,102 49,102 49,101 49,100 49,99 49,98 48,98 49,97 49,96 49,95 50,94 51,93 51,92 51,91 51,90 52,89 52,88 53,86 53,85 54,84 55,83 55,82 55,81 54,80 52,79 51,79 50,79 50,78 48,76 47,76 46,76 45,76 44,76 43,75 42,75 42,74 41,74 41,73 41,72 40,71 40,68 41,67 41,66 42,65 42,64 42,63 42,62 43,62 45,59 46,59 47,58 49,58 50,57 51,56 53,55 53,54 53,53 53,52 53,51 53,50 53,49 53,48 53,47 53,46 53,42 53,41 54,40 54,39 54,38 54,37 53,36 52,35 50,35 50,34 48,34 47,33 46,33 46,32 45,32 44,31 43,31 42,30 42,29 41,28 41,27 40,26 39,25 39,24 39,22 38,22 38,21 38,17 38,16 40,15 41,15 43,15 44,15 45,15 46,16 47,16 48,17 49,17 50,17 51,18 52,18 53,19 54,19 54,20 55,20 56,21 57,21 58,22 63,27 64,28 65,27 66,26 66,25 66,24 65,23 65,22 64,21 64,20 63,19 63,18 63,16 63,15 64,14ZM93,86 92,86 92,87 91,88 91,89 90,90 89,90 89,91 89,93 89,94 88,94 88,95 88,96 88,98 87,99 87,100 87,101 88,102 89,103 90,103 91,104 93,106 94,106 95,106 96,106 96,105 96,104 96,103 95,102 95,101 95,100 95,99 95,98 96,98 96,96 95,95 95,94 95,90 95,89 96,88 95,87 94,86 93,86Z","site-13":"M69,14 70,13 71,13 72,14 73,16 73,17 73,18 74,19 74,20 75,21 75,22 75,23 76,24 76,26 76,27 76,28 77,29 77,30 78,31 78,32 78,33 78,34 79,34 79,36 79,37 80,38 80,39 81,40 82,40 83,41 84,42 84,45 84,46 84,47 83,48 83,49 84,50 85,50 86,50 86,49 88,48 88,47 89,46 91,44 92,43 93,43 98,38 102,38 103,38 104,39 105,39 106,39 106,40 107,40 109,42 109,43 109,45 109,46 108,47 108,50 108,51 107,52 107,53 106,54 106,55 107,56 107,57 108,58 108,59 108,60 108,64 108,65 108,66 107,66 107,67 107,68 107,69 107,70 108,71 108,74 107,75 107,76 107,77 107,78 108,80 108,81 108,82 108,83 108,84 108,85 108,86 109,87 109,88 109,90 109,91 109,92 109,93 112,96 113,97 113,98 113,100 113,101 113,102 112,102 112,103 111,104 110,105 109,106 108,107 109,108 110,109 111,109 112,110 113,110 114,111 114,112 115,113 115,114 115,118 115,119 116,120 116,121 117,121 118,121 119,122 118,123 116,124 115,124 114,125 113,125 112,125 111,124 110,124 109,125 108,125 107,125 105,125 104,125 103,126 102,126 95,126 94,127 85,127 50,127 49,126 48,126 41,126 40,125 39,125 35,125 34,125 33,124 29,124 28,124 27,124 26,123 25,123 24,122 24,121 26,119 27,118 27,114 27,113 28,112 28,111 29,110 30,110 30,109 31,109 32,109 33,109 34,109 34,108 36,108 37,108 38,108 42,104 42,103 42,102 43,101 43,100 43,99 42,98 41,97 40,96 39,95 38,95 37,95 36,95 35,94 34,94 34,93 33,93 32,92 31,91 30,91 29,90 27,90 26,89 25,89 25,88 24,87 24,86 22,85 22,84 22,83 22,82 21,82 21,81 22,80 22,79 22,78 22,77 23,76 23,75 23,74 23,73 23,72 24,71 24,70 26,69 28,68 29,68 30,66 31,66 38,66 39,66 40,67 42,67 43,68 44,68 45,67 46,66 47,65 47,64 48,63 49,62 49,61 48,60 48,59 47,59 46,59 45,59 44,59 43,59 42,59 42,58 42,57 41,56 40,56 38,55 36,53 35,52 35,51 34,50 33,50 33,49 34,48 36,46 38,46 39,45 39,44 39,43 38,42 37,42 37,41 38,40 38,39 37,38 36,36 36,35 36,34 36,33 36,32 36,31 36,23 36,22 36,21 36,20 37,19 37,18 38,17 39,17 40,18 41,19 42,19 42,20 44,21 45,21 46,22 46,23 47,23 48,23 50,24 52,26 53,26 54,26 55,25 56,25 57,24 58,24 59,24 61,23 62,23 62,22 63,22 64,21 65,20 65,19 66,18 68,16 69,14ZM88,73 87,74 86,75 86,77 84,78 83,79 83,80 83,82 84,83 85,84 85,85 85,86 85,88 85,89 86,90 86,91 85,92 85,93 85,94 85,95 85,97 85,98 84,99 85,100 85,101 86,102 87,102 88,102 89,102 90,103 93,106 94,107 95,106 96,105 95,104 95,103 94,102 94,101 93,100 93,99 93,98 93,97 93,96 92,95 92,94 93,94 93,93 93,92 93,90 93,89 92,88 93,87 93,86 93,80 93,79 93,78 93,77 93,76 92,75 91,74 90,73 89,73 88,73Z","site-14":"M18,17 19,16 20,16 21,17 21,18 20,19 20,20 20,21 21,22 22,22 23,22 23,21 24,20 25,19 26,19 27,19 27,20 27,21 26,22 25,23 25,25 25,26 24,26 24,27 25,28 25,29 25,30 26,30 28,32 29,32 30,32 31,31 31,30 32,30 32,29 33,27 33,26 34,26 34,25 35,25 35,26 36,26 36,30 36,31 37,32 38,32 39,32 40,33 41,33 42,33 43,33 44,32 45,32 45,31 45,30 45,27 45,26 46,26 47,24 48,23 47,22 46,21 46,20 45,19 45,18 46,17 47,17 48,18 51,21 52,21 53,21 54,21 55,22 56,23 56,24 57,25 57,26 57,27 57,28 57,29 56,30 56,31 53,34 52,35 53,36 53,37 53,38 54,38 55,40 56,41 56,42 55,43 55,44 55,45 55,46 55,47 54,48 54,49 54,50 55,51 55,52 55,53 55,54 54,54 54,55 53,56 51,58 50,59 49,60 48,60 48,61 48,62 48,63 49,63 50,64 51,64 53,65 54,65 55,65 56,64 58,64 59,64 60,62 61,62 62,62 62,61 64,60 64,59 64,58 64,57 64,56 63,54 62,52 61,52 61,51 61,44 61,43 62,43 63,42 65,41 66,40 72,40 73,41 74,41 75,42 75,43 76,43 78,43 79,43 80,42 81,42 90,42 105,42 106,42 106,41 108,40 109,40 114,40 114,39 115,39 116,39 119,39 120,39 121,40 122,41 123,41 124,42 124,43 124,44 124,48 124,49 124,50 124,51 122,52 122,53 122,54 122,62 123,63 123,64 123,66 123,67 124,68 124,70 124,71 124,72 124,73 124,75 125,76 125,77 125,78 125,80 125,81 126,82 126,84 126,85 127,86 127,89 127,90 128,91 128,94 128,95 130,96 130,97 130,98 130,99 131,100 131,101 130,102 130,103 130,104 131,105 131,106 131,107 131,108 132,109 133,110 133,111 134,112 134,113 134,118 135,119 136,121 137,122 136,122 136,123 135,123 134,123 133,124 132,124 131,124 130,124 129,125 128,125 127,125 126,124 126,125 125,125 124,125 119,125 118,125 118,126 117,126 110,126 109,127 108,127 99,127 94,127 93,127 92,127 91,128 82,128 66,128 65,127 64,127 63,127 54,127 47,127 46,127 46,126 45,126 35,126 34,125 29,125 28,125 27,125 26,124 23,124 22,124 21,124 20,124 19,124 18,124 17,123 16,123 15,123 15,122 14,122 14,121 15,120 16,119 16,118 16,112 17,111 17,110 19,109 21,108 22,108 22,107 23,106 24,105 24,104 25,102 25,101 25,100 25,99 25,98 25,97 25,95 26,94 26,89 26,88 25,87 25,86 26,86 26,84 27,83 27,82 26,81 25,80 25,79 24,78 24,77 23,76 23,75 22,74 22,73 23,72 29,66 30,65 31,64 32,64 33,63 34,62 34,61 33,60 32,59 31,59 30,58 29,57 26,54 25,54 24,53 24,51 24,50 23,49 22,49 22,48 19,48 18,48 17,47 16,47 14,44 13,44 13,43 13,42 12,42 12,41 11,39 11,38 12,38 12,37 13,37 14,37 15,37 17,37 18,37 19,36 19,35 19,34 18,34 18,33 17,33 16,33 15,32 14,32 14,31 13,30 13,29 12,27 12,26 12,25 12,24 13,23 14,23 14,22 15,21 16,20 16,19 17,18 18,17ZM81,52 80,52 78,53 77,54 76,54 75,55 74,56 74,57 73,58 73,59 73,60 74,61 75,61 76,61 77,61 77,62 78,63 79,64 79,65 78,66 77,66 77,67 76,67 75,68 74,68 74,69 74,70 74,71 74,72 75,73 75,74 75,76 75,77 75,78 76,78 76,81 76,82 76,83 76,86 77,87 77,88 77,89 77,93 77,94 78,94 78,95 79,96 80,97 80,98 80,100 80,101 80,102 79,102 79,103 80,104 80,105 81,105 82,105 90,105 98,105 99,106 100,106 102,106 103,106 104,105 105,104 105,103 106,102 106,101 105,99 105,98 105,97 105,96 106,95 107,94 108,93 108,92 108,91 108,90 108,87 109,86 109,85 109,82 110,81 110,80 110,78 110,77 111,76 111,75 111,73 111,72 111,71 112,70 112,68 112,67 112,66 112,63 113,62 113,61 113,57 113,56 112,55 111,54 110,53 109,52 108,52 107,52 106,52 105,53 105,54 104,54 104,56 104,57 104,58 102,59 102,60 102,61 102,62 102,70 101,71 101,72 102,73 102,74 102,75 102,76 101,77 101,78 100,79 100,80 100,81 100,82 102,83 102,84 102,85 102,86 101,86 101,87 101,88 100,88 99,88 97,88 96,88 95,88 94,86 93,86 93,85 93,84 93,83 94,82 95,81 95,80 95,79 94,78 94,77 93,76 93,75 93,66 93,63 93,62 93,61 93,60 92,59 91,58 91,57 91,56 91,55 90,54 89,53 88,52 87,52 82,52 81,52ZM58,73 58,74 57,75 56,75 55,75 54,75 54,76 53,76 53,77 52,78 53,78 53,79 53,80 53,84 53,85 54,86 55,86 55,87 55,90 55,91 56,91 57,92 58,91 59,90 59,88 59,87 59,86 60,86 60,84 60,83 60,82 60,79 61,78 61,77 61,76 61,75 60,74 59,73 58,73Z","site-15":"M63,18 63,17 64,17 69,17 70,17 70,18 71,18 72,19 73,19 74,20 74,21 75,22 76,23 76,25 76,26 77,27 77,28 77,29 78,30 78,34 78,35 78,36 77,37 77,38 78,38 78,39 79,39 80,39 81,39 81,40 81,41 81,42 80,44 80,45 78,46 78,47 77,48 76,48 74,50 74,51 74,52 75,52 78,52 79,52 81,50 82,49 83,48 86,46 86,44 87,43 89,41 90,41 91,40 92,40 93,39 94,39 94,38 95,37 96,37 97,37 98,36 101,36 102,37 103,37 104,38 107,41 107,42 108,42 108,45 107,46 106,47 106,48 106,49 107,50 107,51 108,53 108,54 109,54 109,55 109,57 110,58 110,59 111,60 111,62 112,64 112,65 112,66 113,67 113,68 113,69 113,70 113,71 114,72 114,73 114,75 114,76 115,77 115,78 115,85 115,86 115,87 115,88 115,89 115,90 114,90 114,91 113,92 113,93 112,94 111,95 111,96 111,97 110,98 109,99 109,100 109,101 108,102 107,103 107,104 107,105 106,106 107,107 108,108 109,109 110,109 111,109 112,109 113,110 114,110 114,111 116,112 116,113 116,114 116,118 117,118 117,119 118,120 119,121 120,121 120,122 120,123 119,123 118,123 117,124 116,124 115,124 114,124 114,125 113,125 112,125 111,124 110,125 109,125 106,125 105,125 104,126 103,126 94,126 94,127 93,127 84,127 50,127 49,126 48,126 40,126 39,125 38,125 34,125 33,125 32,124 28,124 27,124 26,124 25,123 24,123 23,122 23,121 24,120 25,119 26,118 26,114 26,113 27,112 27,111 28,110 29,110 30,109 30,108 31,108 31,107 31,106 30,106 28,104 28,103 27,102 27,101 26,100 26,99 26,94 27,93 27,91 27,90 28,90 28,89 31,86 32,86 33,85 34,85 35,85 36,85 37,84 38,85 39,85 40,86 41,86 42,87 43,88 44,87 45,86 45,85 46,84 47,83 47,82 48,82 49,81 49,80 49,79 48,78 47,78 46,77 45,76 41,72 40,71 40,70 40,69 40,68 41,67 41,66 42,66 42,65 43,64 43,63 44,62 45,62 46,61 46,60 47,60 47,59 48,58 49,58 50,57 50,56 51,56 51,55 51,54 50,54 49,53 47,52 46,52 46,51 45,51 44,51 43,50 42,50 41,50 40,49 40,47 40,46 39,45 39,44 39,43 39,42 40,42 40,34 39,34 39,33 39,32 39,31 39,30 40,30 40,29 41,28 42,27 43,27 44,26 47,23 48,23 49,22 50,22 50,21 51,21 52,21 53,20 54,20 60,20 61,19 62,19 63,18ZM94,61 91,64 91,66 90,66 90,67 89,68 89,69 89,70 88,70 88,71 87,72 87,73 86,74 85,74 85,75 85,76 84,78 84,79 84,80 84,81 86,82 86,84 87,85 87,86 87,87 87,88 88,89 88,90 87,90 87,91 87,92 87,94 87,95 88,96 88,97 89,97 90,97 91,97 92,97 93,96 94,96 95,96 96,95 97,95 98,95 99,94 101,92 101,91 101,90 101,89 100,88 100,86 100,85 100,84 100,82 99,81 99,80 99,79 99,75 99,74 98,74 98,73 98,65 97,64 97,63 97,62 97,61 96,61 95,60 94,61Z","site-16":"M76,16 77,16 78,17 79,17 82,20 83,21 83,22 84,23 84,24 87,27 88,28 88,29 87,30 86,31 86,32 86,33 87,34 88,35 88,36 89,36 90,37 91,38 92,39 92,40 92,41 92,42 93,42 93,43 94,43 94,44 95,43 96,43 97,42 98,42 100,42 101,42 102,41 103,40 104,40 106,40 107,40 108,40 110,40 110,41 111,41 112,42 113,43 114,43 115,44 115,45 116,46 117,47 117,48 117,50 117,51 116,52 116,54 116,55 116,56 116,58 116,59 116,60 116,61 116,65 116,66 116,67 116,68 115,69 115,70 115,71 114,72 114,73 113,74 112,75 112,77 113,78 114,79 115,80 121,80 122,80 124,82 125,83 125,84 125,85 125,87 125,88 125,89 124,90 121,93 120,93 118,93 117,93 115,92 114,92 113,92 112,92 111,93 110,93 109,94 109,95 108,95 107,95 106,96 104,96 103,95 102,95 102,94 101,94 99,94 98,94 98,95 97,95 96,95 95,95 94,96 93,97 93,98 93,99 93,100 94,100 94,101 96,101 97,102 98,102 98,103 100,104 100,105 101,106 103,108 104,108 109,108 110,109 111,109 114,109 115,110 117,110 118,111 119,112 121,113 121,114 121,119 121,120 122,121 123,122 124,122 124,123 123,124 122,124 121,125 120,125 119,125 118,126 117,125 116,125 115,126 114,126 111,126 110,126 110,127 109,127 104,127 103,127 102,127 102,128 93,128 90,128 89,128 88,128 79,128 62,128 61,128 60,128 59,128 50,128 46,128 46,127 45,127 44,127 36,127 35,126 34,126 32,126 31,126 30,125 27,125 26,125 25,124 24,124 23,123 22,122 23,122 25,119 25,118 25,114 26,113 27,112 27,111 28,110 29,110 30,110 31,109 32,109 33,109 34,109 34,108 35,108 35,107 36,106 36,105 36,104 36,103 36,102 36,101 36,100 36,99 36,98 38,96 38,95 37,94 36,93 36,92 37,91 37,90 37,89 38,88 38,87 37,86 38,85 38,84 39,83 40,83 41,82 42,81 42,80 42,79 42,78 41,78 38,75 38,74 38,72 38,71 37,70 37,69 36,68 36,66 37,66 37,65 37,63 38,62 39,61 42,58 42,57 43,56 43,55 43,53 43,52 42,51 41,50 41,48 41,47 41,46 40,45 40,44 40,43 40,42 40,41 41,40 41,39 41,38 42,38 42,37 42,36 42,35 41,34 40,33 39,32 39,31 39,30 40,29 40,28 45,23 45,22 46,22 46,21 47,20 48,18 49,18 50,18 54,18 55,19 56,19 58,19 59,18 61,18 62,17 63,17 64,17 65,18 66,18 67,18 68,17 69,17 70,16 74,16 75,16 76,16Z","site-17":"M70,14 72,14 73,15 76,18 77,18 78,18 78,17 79,17 80,17 81,17 83,19 85,20 86,20 87,21 88,21 89,21 89,22 90,22 90,23 91,24 93,26 93,27 93,32 93,33 93,34 93,35 95,37 95,38 95,39 95,41 94,42 94,43 95,44 96,45 96,46 97,46 97,47 97,48 96,49 96,50 96,52 96,53 97,54 98,54 99,54 100,53 102,53 104,54 105,54 106,54 107,55 108,55 109,56 110,56 110,57 111,58 111,59 112,60 112,61 112,62 112,66 112,67 112,68 112,69 112,70 113,70 113,71 113,73 114,74 114,75 115,76 115,77 115,84 116,85 116,86 117,86 117,87 117,88 117,97 118,98 118,99 119,100 119,101 119,102 120,102 120,107 119,108 119,109 119,110 118,110 117,111 117,112 117,113 118,114 119,114 119,115 119,119 119,120 120,121 120,122 121,122 122,122 122,123 122,124 121,125 119,125 118,126 113,126 112,126 111,127 110,127 106,127 105,127 104,127 103,128 94,128 93,128 84,128 54,128 53,128 52,128 42,127 41,127 37,127 36,127 35,126 34,126 32,126 31,126 30,125 29,126 27,125 26,125 26,124 25,124 25,123 25,122 26,120 27,120 27,119 27,115 27,114 28,114 29,112 30,112 30,111 31,111 32,111 33,111 34,111 34,110 35,110 37,110 38,110 38,109 39,109 40,108 43,105 44,104 44,103 43,102 42,101 43,100 43,99 43,98 44,97 44,96 44,95 44,94 43,93 43,92 42,92 41,91 40,90 40,89 40,87 39,86 38,85 37,85 36,85 35,85 35,84 35,78 35,77 34,76 33,76 32,76 31,76 30,76 30,75 30,74 31,73 31,71 31,70 32,70 31,69 31,68 28,66 28,65 27,65 27,64 27,63 28,62 29,61 29,60 30,59 30,58 31,57 31,56 31,55 30,54 29,54 28,54 27,54 28,53 29,51 29,50 30,50 32,48 32,47 32,46 32,45 31,45 30,44 29,43 29,42 30,42 31,42 32,40 35,37 36,36 36,35 35,34 34,33 34,32 36,31 37,31 38,30 39,29 40,29 41,28 42,28 42,27 42,26 41,25 41,24 42,24 42,23 43,23 44,22 45,22 47,22 48,22 49,21 50,20 50,19 50,18 50,17 51,17 52,16 53,17 54,17 57,17 58,17 58,16 59,16 59,15 60,14 61,14 62,14 63,15 65,15 66,15 66,16 67,16 68,15 69,15 70,14ZM99,73 98,73 97,74 95,76 95,77 95,78 94,79 93,80 93,81 94,82 94,83 94,84 94,85 94,86 94,87 95,88 95,89 96,90 97,90 98,90 99,89 100,88 101,87 101,86 102,86 102,84 103,83 103,82 103,81 103,80 104,79 104,78 103,78 103,77 103,76 103,75 103,74 102,74 101,73 100,72 99,73Z","site-18":"M57,18 58,18 62,18 63,18 64,19 66,19 67,20 68,20 69,21 69,22 70,23 71,24 71,25 71,27 71,28 72,29 72,30 73,30 73,31 74,32 75,32 76,32 77,32 78,31 78,30 79,31 80,32 81,33 80,34 80,35 80,36 81,37 82,37 83,36 85,35 85,34 86,33 87,32 88,32 89,32 94,32 95,32 97,33 98,33 99,34 100,35 101,35 102,36 102,37 103,38 103,42 103,43 103,44 103,45 103,46 103,47 102,48 101,49 101,50 100,51 100,53 100,54 99,55 99,56 99,57 99,58 100,58 102,60 102,61 102,62 103,63 103,64 103,66 103,67 103,68 104,69 104,70 105,70 105,71 106,72 106,73 107,74 107,75 107,76 108,78 109,79 109,81 110,82 110,83 111,84 111,85 111,86 112,86 112,89 111,90 111,91 111,92 112,93 115,96 115,97 116,98 116,99 116,100 116,102 116,103 116,104 115,106 114,107 114,108 114,109 115,110 116,110 116,111 118,111 118,112 119,114 120,114 120,118 120,119 120,120 122,122 122,123 121,124 120,124 119,124 118,125 117,125 114,125 113,125 112,126 111,126 107,126 106,126 106,127 105,127 95,127 94,127 94,128 85,128 73,128 72,128 71,128 70,128 69,128 68,128 67,128 66,128 58,128 43,128 42,127 41,127 33,127 32,126 31,126 26,126 25,125 24,125 22,125 21,125 20,124 18,124 17,124 15,123 14,122 14,121 16,121 16,120 17,119 17,118 17,114 18,113 19,112 19,111 20,110 21,110 22,110 23,109 25,108 25,107 25,106 25,105 25,104 25,103 25,102 25,101 25,100 24,99 25,98 27,96 27,95 27,94 26,93 26,92 27,91 27,90 27,89 27,88 28,87 28,86 28,85 28,84 29,83 29,82 32,80 32,79 32,78 32,77 31,76 31,75 30,74 30,73 30,72 29,71 29,70 29,66 29,65 30,64 30,62 31,62 31,61 32,60 33,58 32,57 31,56 31,55 31,54 31,52 31,51 30,50 30,49 30,48 31,47 31,46 31,45 31,44 30,43 30,42 30,40 31,39 31,38 32,36 32,35 32,34 32,33 33,32 33,31 33,30 34,30 35,29 36,28 37,28 38,26 39,26 39,25 39,24 40,24 41,23 42,23 43,22 44,22 45,21 46,21 46,20 47,20 48,20 49,20 50,20 51,20 52,20 53,20 54,20 55,19 56,19 57,19 57,18ZM89,62 88,63 86,64 86,65 86,66 86,67 86,68 86,70 85,70 85,71 84,73 84,74 82,75 82,76 82,80 82,81 83,82 84,83 85,84 85,85 85,86 85,88 85,89 86,90 86,91 87,92 87,93 86,94 84,96 84,97 84,98 84,99 84,100 84,101 85,102 86,102 87,102 88,103 89,103 90,104 93,107 94,107 94,108 95,108 96,107 97,107 98,106 98,105 98,104 97,103 97,102 97,98 98,97 99,97 100,96 100,95 100,94 100,87 100,86 99,84 99,83 99,82 99,79 99,78 98,78 98,77 97,76 97,75 97,74 97,73 96,72 96,71 95,70 95,69 94,68 93,67 93,66 92,65 92,64 91,63 90,62 89,62Z","site-19":"M46,14 47,14 52,14 53,14 54,15 55,16 57,18 58,18 59,18 59,19 60,20 60,23 60,24 60,25 61,26 62,26 63,26 64,27 65,27 66,26 67,25 68,25 70,25 71,26 72,27 72,28 73,29 73,30 74,30 74,31 74,32 74,33 73,34 72,35 72,36 72,37 71,38 70,38 69,38 69,39 69,40 69,41 70,42 72,43 73,44 74,44 74,43 75,43 76,42 77,41 78,41 79,41 80,40 81,40 84,37 85,36 90,36 91,37 92,37 94,37 94,38 95,39 96,39 97,39 98,40 98,41 99,42 99,46 99,47 98,48 98,49 98,58 97,58 97,59 97,60 98,61 103,66 104,66 105,66 106,66 106,67 107,67 108,68 117,68 124,68 125,68 125,69 125,75 126,76 125,77 125,78 125,79 124,80 122,83 121,83 121,84 121,86 121,87 122,88 123,89 123,90 124,90 124,94 123,94 123,95 123,96 122,96 122,97 121,97 120,98 119,98 116,98 115,98 114,97 113,96 113,95 112,94 112,93 112,92 112,91 112,90 113,90 113,89 114,88 115,87 115,86 114,86 113,85 113,83 112,82 110,80 109,80 100,80 86,80 85,80 84,80 83,80 76,81 75,82 75,84 75,85 75,86 76,86 76,89 76,90 76,91 76,93 76,94 74,96 74,98 73,98 73,99 74,100 74,101 75,102 76,102 76,103 77,103 78,103 78,104 79,104 79,105 80,106 81,107 82,107 83,107 84,107 85,108 94,108 98,108 99,108 100,108 108,109 109,109 110,109 112,109 113,109 114,110 115,110 116,110 117,111 118,111 118,112 119,114 120,114 120,118 120,119 120,120 121,121 122,121 123,122 123,123 122,124 121,125 120,125 118,125 118,126 117,126 108,126 107,127 106,127 99,127 98,127 98,128 89,128 78,128 77,128 76,128 67,128 64,128 63,128 62,128 53,128 42,128 42,127 41,127 40,127 31,127 30,126 26,126 25,126 24,125 23,125 19,125 18,125 16,124 15,124 14,123 14,122 16,119 16,118 16,114 17,113 17,112 17,111 16,110 15,109 14,109 12,109 11,109 10,109 10,108 9,108 6,105 6,103 5,102 6,101 6,100 6,99 6,98 7,98 7,97 8,96 8,95 8,94 9,93 9,92 10,92 11,91 12,91 13,90 13,89 14,89 14,88 17,88 18,88 20,86 21,86 22,87 23,86 24,85 25,85 27,85 28,85 29,84 30,84 30,83 30,82 30,81 29,80 24,74 24,70 23,70 23,69 23,68 22,67 22,66 23,65 23,64 23,62 23,61 24,60 24,59 27,56 28,55 28,54 27,54 27,53 26,53 26,52 25,52 24,50 23,50 22,50 21,50 21,49 21,48 21,47 21,46 20,46 18,44 18,43 18,42 19,42 19,41 19,40 20,39 20,38 20,37 20,36 19,35 19,34 20,33 22,30 23,30 23,29 23,28 23,27 23,26 24,26 24,25 28,21 29,21 30,20 31,19 32,19 33,18 34,18 34,17 35,17 36,17 38,16 39,16 43,16 44,16 45,16 46,14Z","site-20":"M40,18 41,18 42,18 43,18 44,19 45,19 46,19 47,20 48,20 49,21 50,21 51,22 52,23 53,23 54,23 54,22 56,21 57,20 58,20 61,20 62,20 63,20 65,20 66,21 70,24 70,25 70,26 70,28 70,29 71,30 72,31 72,32 72,33 72,35 73,36 73,37 74,38 75,38 76,39 77,41 77,42 77,44 77,45 78,46 79,46 79,47 80,47 81,46 83,44 83,43 84,42 85,41 86,41 87,40 88,40 88,39 89,38 91,36 92,36 93,36 94,35 95,35 96,35 97,35 98,36 99,36 100,36 101,37 102,37 102,38 103,38 103,39 103,42 103,43 104,44 104,45 103,46 103,47 104,48 105,50 106,50 107,49 108,49 109,49 110,48 115,48 116,49 117,49 118,49 118,50 120,52 121,53 121,54 122,55 122,56 122,62 122,63 121,64 121,66 120,66 120,67 119,68 119,69 119,70 118,70 118,71 117,72 117,73 117,75 117,76 117,77 116,78 116,79 117,80 117,81 117,82 118,82 118,83 118,85 118,86 119,86 119,87 120,88 120,89 121,90 121,91 121,100 121,106 120,107 120,108 119,108 118,108 115,108 114,109 113,110 113,111 114,112 115,113 115,114 116,114 116,118 116,119 116,120 118,122 119,122 119,123 118,124 116,125 115,125 114,125 110,125 109,126 108,126 105,126 104,126 103,127 102,127 94,127 93,128 84,128 75,128 74,128 73,128 72,128 71,128 70,128 69,128 68,128 67,128 66,128 57,128 46,128 45,127 44,127 43,127 35,127 34,126 30,126 29,125 28,125 24,125 23,125 22,125 21,124 20,124 19,123 18,122 19,122 19,121 20,121 21,120 22,120 22,119 22,118 22,114 23,113 24,111 25,111 26,111 27,110 28,110 29,110 30,110 30,109 32,109 33,108 36,105 36,104 36,103 36,102 35,101 34,101 34,100 33,100 32,100 31,100 30,99 29,99 28,98 27,97 26,97 26,96 25,96 25,95 24,94 22,92 22,91 21,90 21,88 21,87 21,86 20,86 20,82 20,81 20,80 19,79 18,79 17,79 16,79 15,78 14,78 14,77 12,76 11,75 11,74 10,74 9,72 8,70 8,69 8,66 7,65 7,64 7,63 7,62 8,61 8,60 8,59 8,58 9,56 9,55 9,54 10,54 14,50 14,48 16,47 17,47 18,46 19,45 21,45 22,45 22,44 26,44 27,44 28,44 29,44 32,44 33,43 34,43 34,42 35,42 35,41 34,40 33,39 33,38 32,37 32,36 31,35 31,34 31,33 30,32 30,31 30,30 30,29 29,28 29,27 29,23 29,22 30,22 32,22 33,22 34,23 35,24 36,24 37,24 38,24 39,23 39,22 39,20 39,19 40,18ZM76,66 76,67 76,74 76,75 76,76 77,77 78,77 79,78 79,79 79,80 79,81 80,82 80,87 79,88 79,89 78,90 77,90 77,91 77,92 78,93 77,95 76,97 76,98 76,102 76,103 77,104 78,104 78,105 79,105 82,108 83,108 87,108 88,108 89,108 90,107 90,106 90,103 90,102 91,102 93,100 93,99 93,98 92,98 92,97 92,96 92,94 91,94 91,93 92,91 92,90 92,88 92,87 92,86 90,85 90,84 90,78 90,77 90,76 90,75 90,74 89,74 89,73 88,72 88,71 87,70 86,70 84,70 83,70 82,69 81,69 80,68 78,66 77,66 76,66ZM109,69 108,70 107,71 107,73 106,74 105,74 105,75 105,81 105,82 106,82 105,83 105,84 105,86 105,87 106,88 106,89 105,90 105,92 105,93 106,94 106,95 106,96 106,97 106,98 104,100 104,101 104,102 104,103 104,104 104,108 105,109 106,110 108,110 109,110 110,109 110,108 110,107 109,106 109,98 108,97 108,96 108,95 108,94 109,94 109,93 109,92 109,91 109,90 110,90 110,89 111,88 111,87 112,86 112,85 112,83 113,82 113,80 114,79 114,78 114,74 114,73 115,72 115,71 114,70 113,70 113,69 112,69 110,69 109,69Z","site-21":"M54,14 54,13 55,13 55,14 56,14 57,16 57,17 58,18 59,18 59,19 60,19 61,18 62,19 65,22 66,22 69,22 70,22 70,21 71,21 72,20 76,20 77,21 78,21 81,21 82,21 82,22 83,22 84,21 85,21 86,22 87,23 88,23 89,24 90,24 90,25 91,25 93,25 94,26 96,28 97,29 98,29 99,30 99,31 101,31 102,32 103,33 104,33 105,34 106,34 107,33 108,33 109,32 110,32 111,32 112,30 113,30 114,30 114,31 114,34 113,35 113,36 113,37 114,38 114,39 114,41 113,42 113,43 112,44 112,45 112,46 109,49 109,50 108,50 108,51 109,52 109,53 109,54 108,55 108,56 107,56 106,57 105,58 104,59 104,60 104,61 104,62 103,62 103,63 103,65 102,66 101,66 101,67 100,69 100,70 101,71 102,71 103,72 104,72 105,74 106,74 107,74 108,75 111,78 112,78 113,78 114,78 114,79 115,79 116,79 117,80 118,80 118,81 119,81 119,82 120,82 120,83 122,84 122,85 122,86 122,87 122,88 123,89 123,90 124,90 124,99 124,106 124,107 125,108 126,108 126,109 127,109 128,109 128,110 129,110 129,111 129,119 130,120 131,121 131,122 129,124 127,125 126,125 125,125 124,125 123,126 122,126 121,126 120,126 119,127 118,127 115,127 114,127 113,127 112,127 111,127 106,127 105,127 104,127 103,128 94,128 92,128 91,128 90,128 81,128 55,128 54,128 53,128 44,128 42,128 41,127 40,127 39,127 31,127 30,126 26,126 25,126 24,125 23,125 22,125 21,125 20,125 19,124 18,124 17,124 16,124 15,124 14,123 13,123 12,122 12,121 12,120 12,119 13,118 13,110 14,110 15,108 16,106 18,104 18,103 19,102 20,102 20,101 21,101 22,100 23,99 23,98 23,97 23,96 22,95 21,94 21,93 21,92 20,90 20,89 20,88 21,87 21,86 22,86 22,85 22,84 21,83 20,82 20,81 20,80 20,79 21,78 21,77 21,76 21,74 22,73 22,72 23,71 23,70 24,69 25,69 26,69 27,68 28,68 28,67 29,66 29,65 29,63 30,62 31,61 31,60 32,59 32,58 33,58 33,57 34,57 34,56 35,56 36,55 36,54 37,54 37,53 38,52 39,51 40,51 41,51 42,50 42,49 43,49 44,49 45,48 46,47 46,46 47,45 47,44 46,43 45,42 46,41 46,40 46,39 46,38 47,38 48,36 48,35 48,34 49,34 49,33 50,33 50,34 51,34 52,34 53,33 54,32 54,31 54,30 53,29 53,28 54,27 54,26 53,26 53,25 53,24 52,23 52,22 53,21 53,20 54,19 54,18 53,17 53,16 53,15 54,14Z","site-22":"M58,16 59,16 63,16 64,16 65,16 66,16 72,16 73,16 74,16 75,16 76,16 78,17 79,17 80,18 81,18 82,19 83,20 83,21 84,22 85,23 85,24 86,26 86,27 86,28 86,29 87,30 87,31 88,32 87,33 87,34 86,35 86,36 85,37 85,38 85,39 85,40 86,41 86,42 87,42 87,43 86,44 86,46 85,46 85,47 85,48 86,49 94,49 94,50 95,50 96,51 100,55 101,55 102,56 103,56 104,56 105,56 106,55 106,54 106,46 107,45 108,45 117,45 118,45 119,45 120,46 121,46 130,46 131,46 131,47 132,48 132,57 132,76 131,77 130,78 125,78 124,78 123,79 122,80 122,81 122,90 122,99 122,100 123,101 123,102 124,103 125,105 126,105 127,105 128,106 128,107 128,108 128,109 128,110 128,111 129,119 129,120 130,121 131,122 130,123 129,124 128,124 127,125 126,125 125,125 124,125 123,126 122,126 121,126 120,126 119,127 118,127 115,127 114,127 113,128 110,128 109,127 108,127 107,127 106,127 106,128 97,128 94,128 93,128 92,128 91,128 82,128 54,128 53,128 52,128 42,127 41,127 34,127 33,126 32,126 28,126 27,126 26,125 23,125 22,125 21,124 19,124 18,124 17,123 16,123 15,123 15,122 15,121 15,120 16,119 16,118 17,110 18,109 20,108 21,108 22,108 23,107 24,107 24,106 24,105 24,104 23,104 22,103 21,103 20,102 19,102 18,101 16,99 16,98 15,98 15,97 14,96 14,95 13,94 13,93 13,92 12,91 12,90 13,89 13,88 13,87 13,86 13,85 14,84 14,83 15,82 16,81 20,77 21,76 22,76 22,75 23,75 25,75 26,74 30,74 31,74 32,73 33,72 33,71 34,70 35,69 35,68 35,67 35,66 35,65 34,64 31,61 31,60 30,59 30,58 31,58 31,57 31,56 32,56 33,55 34,55 34,54 35,54 36,53 37,53 38,53 38,52 39,52 40,52 41,52 42,51 42,50 41,49 39,47 39,46 39,45 38,44 38,43 38,41 38,40 39,39 39,38 39,37 39,36 39,35 40,34 40,33 40,32 41,30 41,29 42,28 47,23 48,23 49,22 53,18 54,18 54,17 55,17 56,17 58,16ZM70,73 69,74 68,75 69,76 69,77 69,78 70,78 70,79 70,81 70,82 69,82 69,83 69,86 69,87 69,88 69,89 69,90 70,90 70,91 70,94 70,95 69,96 69,97 69,98 70,99 72,100 73,100 75,102 75,103 76,103 77,103 78,102 78,101 79,101 79,100 80,99 80,98 81,98 81,97 81,96 81,95 81,94 82,94 82,93 83,92 83,91 83,90 84,90 84,89 85,88 85,87 85,86 84,85 83,85 82,85 82,84 81,84 81,83 81,82 81,81 81,80 80,79 80,78 80,76 79,75 79,74 78,74 78,73 77,73 76,73 75,74 74,74 73,74 72,74 71,73 70,73ZM106,77 105,78 104,79 104,80 104,82 103,83 103,84 102,85 101,85 100,86 100,87 100,88 100,89 101,90 101,91 102,92 102,93 103,94 103,95 103,96 103,97 104,98 105,99 105,100 105,101 106,102 107,102 107,103 108,103 109,104 109,105 110,106 111,106 112,105 113,105 114,105 114,104 115,104 116,103 116,102 117,101 117,100 117,99 117,90 117,80 117,79 116,78 115,77 114,77 106,77Z","site-23":"M60,12 61,12 62,12 63,12 64,13 64,14 65,14 65,15 68,18 70,18 70,19 71,19 73,19 74,19 75,19 76,19 77,19 78,19 78,20 81,20 82,20 83,21 84,21 85,21 86,22 87,23 88,23 89,24 90,24 92,24 93,24 94,24 97,21 98,20 100,19 101,20 101,21 101,28 101,29 101,30 100,30 100,31 99,32 99,33 99,34 100,35 100,36 99,37 99,38 98,38 98,39 98,40 99,41 99,42 98,42 98,44 97,45 96,46 96,47 96,49 95,50 95,51 95,52 95,53 96,54 96,55 95,56 95,57 95,58 94,58 94,59 93,60 92,60 89,64 89,65 89,66 90,66 90,67 92,67 93,67 94,68 95,68 102,75 102,77 103,78 103,79 103,80 102,81 102,82 103,82 103,83 103,86 103,87 104,88 104,89 105,89 106,89 110,89 111,88 113,87 113,86 114,85 115,84 117,84 118,84 119,84 120,84 121,84 122,84 122,85 123,86 123,87 124,88 124,97 124,99 123,100 123,101 123,102 122,102 122,103 121,103 118,103 117,103 116,104 115,103 114,103 114,102 113,102 113,100 112,99 112,98 111,98 110,98 106,98 105,98 104,99 103,100 103,101 103,102 104,102 104,103 105,103 106,104 108,106 109,107 110,107 114,107 115,107 116,108 118,108 119,108 121,109 122,109 123,110 124,111 124,119 124,120 126,121 126,122 126,123 125,123 124,124 123,124 122,125 121,125 120,125 119,125 118,126 117,126 116,126 115,127 114,127 110,127 109,127 108,127 107,128 101,128 100,128 99,128 98,128 90,128 82,128 81,128 80,128 71,128 60,128 59,128 58,128 49,128 42,128 41,127 40,127 39,127 30,127 30,126 29,126 26,126 25,126 24,126 23,126 22,126 21,126 20,125 19,125 18,125 17,125 15,124 14,124 14,123 13,123 12,122 13,120 13,119 14,118 14,110 15,110 15,109 15,108 15,107 11,103 11,102 10,102 10,101 9,100 9,99 9,98 9,97 8,96 8,93 9,92 9,91 9,90 9,89 10,88 10,87 10,86 10,85 11,84 11,83 11,82 12,81 12,80 13,79 13,78 14,77 15,77 15,76 16,75 16,74 17,74 17,73 18,73 18,72 22,69 22,68 22,67 21,66 21,65 21,64 21,62 22,62 22,61 22,57 22,56 23,55 23,54 24,53 24,52 24,51 24,50 25,50 25,49 25,48 26,47 26,46 27,45 27,44 27,43 28,42 29,41 29,40 29,39 30,38 31,38 31,37 32,36 32,35 33,34 40,26 41,26 42,26 42,25 44,24 45,23 46,23 47,23 48,22 49,22 50,21 51,21 53,20 54,20 54,19 55,19 57,17 57,15 58,14 59,14 59,13 59,12 60,12Z","site-24":"M66,12 67,12 68,12 70,15 71,15 71,17 71,18 72,18 72,24 72,25 72,26 73,26 73,27 73,28 74,29 74,30 75,30 76,31 77,32 78,32 79,33 80,33 81,34 82,34 83,34 84,35 85,36 85,38 86,38 88,40 89,40 91,40 92,40 93,40 94,40 95,40 96,40 97,40 98,41 99,41 100,42 101,43 102,43 103,43 104,44 105,44 106,44 108,45 109,45 110,46 110,47 111,48 111,49 112,50 113,51 114,51 115,52 116,52 117,53 117,54 118,55 118,56 119,57 120,58 121,59 122,59 122,60 123,60 123,61 124,62 124,63 124,64 124,65 124,66 123,67 123,68 123,69 122,70 121,70 121,71 121,72 120,73 120,74 119,74 119,75 118,76 118,77 117,78 116,79 116,80 115,81 115,82 114,83 113,84 113,85 113,86 112,86 112,87 111,88 111,89 110,90 109,91 109,92 108,93 107,93 106,93 106,92 105,92 104,91 103,91 102,90 101,89 100,89 99,88 99,87 99,86 100,86 100,85 101,84 101,83 102,82 103,81 103,80 103,79 104,78 105,77 105,76 106,75 106,74 107,74 107,73 108,72 108,71 108,70 108,68 108,67 107,66 106,66 105,67 103,68 103,69 103,70 102,70 101,72 100,73 100,74 99,74 99,75 98,76 98,77 97,78 96,79 96,80 95,81 95,82 94,83 92,86 91,86 90,86 90,87 89,87 88,88 87,88 87,89 87,90 87,91 87,92 87,93 88,94 88,97 88,98 89,99 90,99 91,100 92,100 94,101 95,102 96,103 96,104 97,105 98,105 99,106 100,106 106,106 107,107 108,107 111,107 112,107 113,107 114,108 115,108 116,108 117,108 118,109 119,109 120,109 120,110 121,110 121,111 121,120 122,121 123,122 122,123 120,125 119,125 118,125 117,126 116,126 115,126 114,126 114,127 113,127 110,127 109,127 108,128 106,128 106,127 105,127 104,127 103,127 102,127 101,128 92,128 88,128 87,128 86,128 77,128 51,128 50,128 49,128 38,127 37,127 29,127 28,126 27,126 26,126 25,126 22,126 21,126 20,125 19,125 18,125 17,125 16,124 15,124 14,123 13,122 13,121 14,120 15,119 15,118 15,110 16,109 17,109 18,109 19,108 20,108 21,108 22,108 23,107 24,107 25,106 25,105 25,104 24,103 24,102 23,102 22,102 22,101 21,101 20,100 16,96 15,94 14,93 14,91 13,90 12,89 12,88 11,86 11,85 11,84 11,83 11,82 11,81 11,80 11,79 11,78 11,77 11,76 11,75 11,74 11,73 12,72 12,71 13,70 13,69 14,68 14,67 15,66 15,65 16,64 16,63 19,61 20,60 21,60 22,58 23,58 23,57 23,56 23,55 22,54 21,54 21,53 22,52 22,50 23,50 23,48 24,47 27,44 27,43 28,42 27,42 27,41 28,39 28,38 28,37 28,36 27,34 27,33 26,32 25,31 25,30 25,29 24,28 24,25 25,24 25,23 25,22 26,22 26,21 26,20 27,20 28,19 29,19 30,19 34,19 35,19 37,20 38,20 39,20 40,19 41,19 42,19 42,18 43,17 44,17 45,17 46,16 47,16 48,16 49,16 57,15 58,15 59,15 60,15 61,14 62,14 62,13 63,13 64,13 66,12Z","site-25":"M68,14 69,13 70,13 74,13 75,13 76,14 77,14 78,15 79,16 81,18 82,18 83,18 83,19 84,21 85,22 85,23 85,24 85,26 85,27 86,28 86,29 86,30 85,30 85,31 84,32 85,33 85,34 86,35 87,35 87,36 87,37 88,38 88,39 88,40 88,41 88,42 89,43 89,44 89,46 90,46 91,48 92,49 92,50 92,51 94,53 95,53 96,54 97,54 98,53 99,52 99,51 99,50 93,43 92,42 92,41 93,40 93,39 93,38 94,37 94,36 95,35 96,34 97,33 97,32 98,32 98,31 99,31 100,30 101,30 102,29 103,29 104,29 105,29 106,29 106,30 107,31 109,31 110,32 111,33 112,33 113,34 114,35 115,36 116,36 117,37 118,37 118,38 119,38 120,39 123,42 124,42 125,43 127,45 128,45 128,46 129,46 129,47 131,49 131,50 132,50 132,52 131,53 131,54 131,55 130,56 130,57 129,58 127,60 127,61 126,61 126,62 125,62 124,63 123,63 122,64 121,64 119,64 118,64 117,63 116,63 115,62 114,62 114,61 113,61 112,60 111,60 110,58 109,58 108,57 107,57 106,58 106,59 105,59 105,60 105,61 105,62 106,62 106,63 106,65 106,66 107,66 107,68 107,69 108,70 108,71 107,72 107,73 107,74 106,75 105,76 105,77 104,78 103,79 102,79 101,80 100,80 98,81 97,82 97,83 98,84 100,86 101,88 101,89 101,90 101,91 101,92 101,93 100,94 100,95 100,96 100,97 100,98 102,99 103,100 104,100 105,100 106,100 106,101 107,101 109,103 109,105 110,106 112,107 113,108 114,108 115,108 116,109 117,109 118,109 119,110 120,111 120,112 121,119 121,120 122,121 123,122 122,123 121,124 120,124 119,125 118,125 117,125 116,126 115,126 114,126 113,127 112,127 109,127 108,127 107,127 106,128 98,128 85,128 84,128 83,128 82,128 74,128 48,128 47,128 46,128 35,127 34,127 25,127 22,127 21,126 20,126 18,126 17,125 16,125 15,125 14,125 13,124 12,124 11,123 10,122 10,121 11,120 11,119 12,118 12,111 12,110 13,110 14,109 15,109 17,108 18,108 18,107 19,106 19,105 19,104 20,103 20,102 21,102 22,101 23,100 24,100 24,99 25,98 25,97 25,96 24,95 24,94 24,93 24,92 24,91 24,90 25,90 25,89 26,88 26,87 26,86 27,85 30,81 31,81 31,80 31,79 30,78 29,77 28,76 28,75 27,74 27,73 26,72 26,71 27,70 27,66 27,65 28,63 28,62 29,61 29,60 29,59 29,56 29,55 30,54 32,52 33,52 34,51 38,48 38,47 38,46 38,45 39,44 39,43 40,42 40,41 39,40 39,39 38,38 37,38 36,39 35,39 34,40 34,39 33,39 33,38 32,37 32,36 30,34 29,34 29,32 29,31 29,30 29,29 30,28 35,23 36,23 37,22 39,20 40,19 41,19 42,19 43,19 44,19 45,20 47,20 48,19 49,19 50,19 50,18 51,18 52,17 53,17 54,16 55,16 57,15 58,15 60,15 61,15 62,15 63,15 64,15 66,15 67,15 68,14ZM65,96 64,96 63,97 62,97 58,97 57,97 56,97 55,96 53,96 52,97 51,97 50,97 50,98 47,100 47,101 47,102 46,102 46,103 46,104 46,105 47,106 48,106 57,106 58,106 59,106 60,105 61,105 70,105 74,105 75,105 76,104 77,104 77,103 77,102 76,101 76,100 76,99 76,98 75,98 74,97 73,97 71,96 70,96 66,96 65,96Z","site-26":"M72,15 73,15 74,15 76,16 77,16 78,17 79,18 80,18 81,19 82,20 82,21 83,22 84,22 84,23 84,24 84,25 84,26 86,27 86,28 86,29 86,30 87,30 88,31 90,32 90,33 91,34 92,35 93,36 93,37 93,38 91,38 90,39 89,40 89,41 89,43 89,44 89,45 88,46 88,47 88,48 88,49 88,50 89,50 90,51 91,51 92,50 93,49 93,47 94,46 95,45 96,44 97,44 99,44 100,43 101,43 103,40 104,39 104,38 106,37 106,35 107,34 108,33 110,31 110,30 111,29 113,27 113,26 114,25 115,24 116,24 119,24 120,24 121,24 122,25 123,26 124,26 125,27 125,28 126,29 127,30 127,33 127,34 126,34 122,38 122,39 121,40 118,43 117,44 116,44 114,47 113,47 113,48 113,49 113,50 114,51 114,52 114,58 113,59 113,60 113,61 112,62 110,64 109,65 109,66 108,67 108,68 107,69 106,69 106,70 104,71 102,72 101,72 99,72 98,73 97,73 96,73 95,73 94,74 94,75 93,75 93,76 93,86 92,87 92,89 93,90 93,91 93,92 93,93 94,94 93,94 93,95 93,97 93,98 93,99 93,100 95,102 96,102 97,103 98,104 98,105 99,106 100,106 100,107 101,107 102,106 102,105 103,105 103,104 103,95 103,87 103,86 102,86 101,84 100,83 100,82 100,81 100,80 101,79 101,78 102,77 103,77 103,76 104,75 106,75 106,74 107,74 110,74 111,74 112,75 113,75 114,77 114,78 115,79 116,79 116,80 116,82 116,83 116,84 114,85 114,86 114,95 114,99 114,100 113,101 113,102 114,103 114,105 115,106 116,106 116,107 117,107 118,108 119,109 120,109 122,109 123,110 125,110 126,111 127,112 127,113 128,114 128,121 128,122 129,122 130,123 129,124 128,125 127,125 126,126 125,126 124,127 123,127 122,127 121,127 120,128 118,128 117,128 116,128 113,128 112,129 111,129 110,129 109,129 108,129 99,129 88,129 87,129 86,130 77,130 56,130 55,130 54,129 45,129 43,129 42,129 41,128 32,128 26,128 25,128 24,128 23,128 22,127 21,127 20,127 19,127 18,126 17,126 16,125 15,125 14,124 13,123 13,122 14,120 15,120 15,119 15,112 16,111 16,110 17,110 18,110 18,109 19,109 20,109 21,109 22,108 23,107 23,106 23,105 23,104 24,103 24,102 25,102 25,101 26,100 27,99 27,98 26,98 25,97 25,96 25,94 26,93 26,92 26,91 26,90 26,88 27,88 27,87 27,86 28,86 28,85 29,84 30,84 31,83 32,83 32,82 32,81 32,80 30,79 30,78 29,77 29,76 29,75 28,74 28,73 29,72 29,71 29,70 29,69 29,68 30,67 30,66 31,66 31,65 32,64 33,63 33,62 33,61 34,60 35,59 36,59 37,58 39,56 39,55 40,54 39,54 39,53 38,53 37,52 36,50 35,49 35,48 35,47 35,46 35,45 36,44 36,42 36,41 36,40 36,38 37,37 37,36 37,35 37,34 37,33 38,32 39,31 39,30 40,30 40,29 42,28 42,27 42,26 43,26 44,25 46,23 47,23 48,22 49,22 50,21 51,21 52,20 53,20 54,19 55,18 57,18 58,17 66,17 67,17 69,16 70,16 71,16 72,15Z","site-27":"M68,16 69,16 72,16 73,16 74,16 76,16 77,17 78,17 79,18 80,18 81,19 82,19 84,20 85,20 86,20 89,20 90,21 91,21 92,22 97,27 97,29 98,30 98,31 99,32 99,33 99,34 99,35 98,36 98,37 98,41 98,42 97,42 97,43 96,44 96,45 95,46 94,47 94,48 94,52 94,53 93,54 92,55 89,58 89,59 88,59 87,59 86,60 84,61 83,61 82,62 82,63 83,64 84,65 85,65 94,65 95,65 96,65 97,65 98,64 100,64 101,65 102,65 104,65 105,65 106,66 106,67 107,67 108,68 110,69 110,70 110,71 111,72 111,73 111,74 111,75 110,75 109,76 108,77 108,78 108,79 109,80 110,80 110,81 111,81 111,82 111,83 111,84 112,85 112,86 113,86 114,86 115,86 116,87 118,87 119,88 120,88 121,89 121,90 121,98 122,98 123,99 124,100 126,100 127,100 128,100 130,101 131,101 132,102 133,102 134,103 134,104 135,104 135,105 135,106 135,107 134,108 133,109 133,110 134,111 134,112 134,120 135,121 136,122 136,123 134,125 133,125 132,126 130,126 130,127 129,127 127,127 126,127 125,128 122,128 121,128 120,128 117,128 116,129 115,129 114,129 106,129 91,129 90,129 90,130 89,130 80,130 58,130 57,129 56,129 47,129 45,129 44,129 43,129 42,128 34,128 33,128 30,128 29,128 28,128 27,128 26,128 24,128 23,127 22,127 21,127 20,127 19,126 18,126 17,126 16,125 15,125 14,125 14,124 13,124 13,123 12,122 13,121 13,120 14,119 14,118 14,110 15,110 16,109 18,108 19,107 19,106 20,106 20,105 20,104 20,102 21,101 21,100 21,99 22,98 22,96 22,95 21,94 20,93 20,92 19,91 19,90 18,90 18,89 17,88 17,86 16,85 16,84 15,82 15,81 15,76 15,75 14,74 14,72 14,71 15,70 15,68 15,67 15,66 16,66 16,65 17,64 17,63 17,62 18,62 18,60 19,59 19,58 19,57 20,56 20,55 21,54 22,52 23,52 23,51 24,50 25,49 26,49 26,48 27,48 28,46 29,46 30,46 30,45 31,45 32,45 34,44 36,42 37,42 38,41 39,41 40,41 42,40 44,39 45,39 46,38 46,37 46,34 46,33 45,32 45,31 46,30 46,29 47,28 48,28 49,28 50,28 51,26 52,25 52,24 55,22 55,21 56,21 57,21 58,20 59,19 60,19 61,18 62,18 63,18 64,17 65,17 66,16 67,16 68,16Z","site-28":"M48,12 49,12 53,12 54,12 59,17 60,17 61,18 63,20 64,20 72,21 73,21 74,21 74,22 75,22 76,23 77,24 78,24 79,24 80,24 81,24 82,24 82,23 83,23 84,23 86,23 87,22 89,22 90,21 91,21 92,21 94,21 94,22 94,23 94,24 93,25 93,26 93,27 92,28 92,29 92,30 91,31 91,32 91,34 90,34 90,35 89,36 89,37 89,38 88,38 88,39 88,40 88,42 87,42 87,43 85,45 85,46 84,46 84,47 85,48 85,49 87,51 88,52 88,53 87,54 87,55 86,56 85,57 85,58 84,58 82,59 81,60 80,60 78,61 76,61 75,62 74,62 73,63 73,64 73,65 74,66 75,66 75,67 76,67 78,67 79,67 80,66 82,66 82,65 83,65 84,64 85,64 86,63 88,61 89,61 90,60 91,61 92,62 92,63 92,64 92,65 90,66 90,67 90,68 91,69 92,70 93,70 94,71 96,72 97,72 98,71 98,70 99,69 99,68 98,67 98,66 98,58 98,57 99,56 99,55 99,54 98,54 99,53 100,52 101,52 103,52 104,51 105,51 106,51 106,52 107,52 108,52 109,53 109,54 109,62 109,78 110,79 111,80 112,81 113,82 113,86 113,87 113,88 112,89 112,93 113,94 114,95 115,96 116,96 117,96 118,96 119,97 120,97 121,97 122,98 123,98 124,99 125,99 126,99 127,100 128,100 130,102 130,103 130,108 130,109 131,110 133,112 133,113 133,120 134,121 135,122 135,123 134,124 133,125 132,125 131,126 130,126 129,126 128,127 127,127 126,127 125,127 124,128 122,128 121,128 120,128 119,128 115,128 114,129 113,129 104,129 85,129 84,129 83,130 82,130 74,130 58,130 57,129 56,129 47,129 45,129 44,129 43,129 42,128 34,128 33,128 24,128 22,128 22,127 21,127 20,127 18,127 17,126 15,126 14,125 13,124 12,124 11,123 11,122 12,121 13,120 13,119 13,118 13,114 13,113 13,112 13,111 16,108 17,107 17,106 18,105 18,104 18,102 18,101 19,100 19,99 19,98 20,98 20,97 20,96 20,95 20,94 13,88 13,87 12,86 11,85 11,83 10,82 9,82 9,80 9,79 8,78 8,77 8,76 8,75 8,74 7,73 7,72 7,71 7,70 7,69 8,68 8,67 7,66 7,65 7,64 8,63 8,60 8,59 8,58 9,58 9,57 9,55 10,54 10,53 11,52 13,50 13,49 14,48 14,47 15,46 15,45 17,45 18,44 19,43 19,42 20,42 21,40 22,40 22,41 21,42 21,43 22,44 22,46 23,46 24,48 25,48 26,48 27,47 29,47 29,46 30,46 30,45 31,44 31,43 30,42 29,41 28,39 28,38 27,38 28,37 29,37 30,37 30,38 30,39 30,40 31,41 31,42 32,42 33,44 34,45 35,45 36,45 37,44 37,43 37,42 36,42 36,41 37,40 38,39 39,38 40,38 41,37 42,36 43,35 43,34 44,33 44,32 44,31 44,30 44,29 44,28 44,27 44,26 44,25 44,22 45,21 45,20 45,19 45,18 46,17 46,15 47,14 47,13 48,12ZM82,78 81,79 80,79 78,80 77,80 76,80 75,81 74,82 74,83 75,84 76,85 76,86 77,86 77,87 78,88 78,89 78,93 78,94 77,94 77,96 76,97 75,98 75,99 75,100 75,101 76,102 77,103 78,103 78,102 80,100 81,100 82,99 84,99 85,98 86,98 86,97 88,97 89,97 90,96 91,96 93,95 94,95 95,93 96,92 96,89 95,88 95,87 95,86 95,82 95,81 94,80 93,80 86,79 85,79 84,79 83,78 82,78Z","site-29":"M64,12 65,12 66,13 66,14 66,15 67,16 67,17 67,18 67,19 68,20 68,30 68,31 70,33 71,33 72,34 75,37 75,38 76,38 76,39 77,41 77,42 77,44 77,45 77,46 76,46 77,47 77,48 77,49 76,50 75,51 75,52 75,53 74,54 73,54 73,55 73,57 73,58 74,58 74,59 75,61 75,62 75,63 75,65 74,66 73,67 72,68 73,69 73,70 74,70 74,71 75,71 76,70 80,66 81,66 83,66 84,66 85,65 86,65 86,66 87,66 91,66 92,66 93,67 94,67 94,68 97,70 97,71 98,72 98,73 99,74 99,75 100,76 100,77 101,77 102,77 103,77 104,76 110,76 110,77 111,77 112,77 113,78 114,79 114,80 115,81 115,82 116,83 116,86 116,87 117,88 118,88 119,88 120,89 121,89 122,89 123,90 124,90 124,91 124,98 124,107 125,108 125,109 127,110 127,111 128,111 129,113 129,114 128,114 128,119 129,120 129,121 130,122 131,122 131,123 130,124 128,126 127,126 126,127 124,127 123,127 122,127 122,128 120,128 119,128 118,128 114,128 113,129 112,129 111,129 102,129 90,129 89,129 88,130 87,130 78,130 53,130 52,130 51,129 50,129 40,129 39,129 38,128 30,128 29,128 28,128 27,128 26,128 25,128 24,128 23,128 22,128 20,128 19,127 18,127 17,127 16,126 14,126 14,125 13,125 12,124 11,124 10,123 10,122 11,122 12,120 12,119 13,112 13,111 14,110 15,110 16,109 18,108 18,107 18,106 18,105 19,104 19,103 18,102 17,101 17,100 17,99 16,98 16,97 14,96 14,95 14,94 15,94 15,93 15,92 14,91 14,90 13,89 13,88 13,86 14,85 14,84 14,83 14,82 15,82 15,80 16,79 16,78 17,78 17,77 18,77 19,76 20,76 22,75 23,74 24,73 24,72 25,72 26,71 27,71 32,66 33,66 34,65 34,64 35,64 35,63 34,62 32,61 31,60 30,58 30,57 30,55 30,54 29,54 29,53 29,50 30,49 30,48 31,47 31,46 32,46 32,45 33,44 33,43 33,42 34,41 35,40 35,39 36,38 37,37 37,36 37,35 36,34 34,32 33,32 32,32 31,32 27,36 26,37 25,38 24,38 23,39 22,39 21,39 20,38 19,38 18,37 18,35 17,34 17,33 17,32 18,31 18,30 18,29 19,28 19,27 19,26 20,25 20,24 22,23 22,22 23,21 24,20 25,20 26,20 26,19 27,19 28,19 29,18 30,18 34,18 35,18 36,19 38,21 39,22 40,23 41,24 41,25 41,26 42,26 43,27 44,28 45,28 46,27 47,26 48,27 49,27 50,27 50,26 51,26 51,25 51,24 52,23 52,22 53,22 53,21 53,20 54,19 60,13 61,13 62,13 63,12 64,12ZM86,71 85,72 82,74 82,76 81,77 81,78 81,79 80,80 80,85 81,86 81,88 82,89 82,90 83,90 84,92 85,92 86,92 87,91 88,91 89,90 89,89 90,88 90,87 91,86 91,85 91,84 92,83 92,78 91,78 91,77 91,75 90,74 89,73 88,71 87,71 86,71ZM67,82 66,83 65,83 64,84 63,84 63,85 63,86 62,86 62,87 61,87 60,87 59,87 58,86 57,86 57,87 56,88 57,89 57,90 58,90 58,91 59,91 60,92 61,92 62,93 63,93 64,93 65,92 65,91 65,90 66,89 70,89 71,89 72,89 72,88 72,87 72,84 72,83 71,82 70,82 68,82 67,82Z","site-30":"M39,12 40,12 42,12 43,12 43,13 43,14 44,14 44,15 48,18 48,19 49,19 50,19 50,20 51,20 52,21 53,21 54,21 54,22 55,23 56,23 57,23 58,24 59,24 60,23 61,23 62,23 65,23 66,23 66,22 67,22 68,22 69,22 70,23 71,23 72,24 73,24 74,24 76,25 77,25 78,26 79,25 80,25 81,25 82,24 83,23 84,23 86,23 86,22 87,22 88,21 89,21 90,21 90,20 91,20 94,17 94,15 95,14 96,14 96,13 97,13 98,14 98,15 99,15 99,16 99,17 99,18 98,18 96,20 96,21 96,22 95,23 95,24 95,25 95,26 94,27 94,28 94,30 94,31 93,32 93,33 93,34 93,35 92,37 92,38 91,38 91,39 91,40 90,41 90,42 90,43 90,44 90,45 90,46 91,47 92,48 93,49 94,49 94,50 94,51 93,52 93,53 93,54 94,56 93,57 93,58 93,59 93,60 93,61 92,62 93,62 93,63 94,63 94,64 95,64 96,64 97,64 98,64 99,65 100,65 101,65 102,66 102,67 103,67 106,67 107,67 108,67 110,68 111,69 112,69 113,70 115,72 115,73 116,74 116,75 116,76 116,77 116,78 115,79 115,80 114,81 113,82 114,83 115,84 116,84 117,84 118,85 119,85 119,86 120,88 120,89 121,90 121,91 122,92 123,93 124,94 124,99 123,100 123,101 122,102 121,102 121,103 121,104 120,105 120,106 121,106 121,107 122,108 123,109 124,109 125,109 126,109 127,110 128,110 129,111 130,112 130,113 130,120 131,121 131,122 132,123 132,124 131,124 130,125 129,126 128,126 127,126 126,126 126,127 125,127 123,127 122,127 121,128 119,128 118,128 117,128 113,128 112,129 111,129 110,129 102,129 80,129 79,129 78,130 69,130 59,130 58,130 58,129 57,129 48,129 43,129 42,129 41,128 33,128 32,128 31,128 28,128 27,128 26,128 25,128 24,128 23,128 22,128 21,127 20,127 19,127 18,127 17,127 16,126 15,126 14,126 13,125 12,125 11,125 10,124 9,123 9,122 10,121 11,120 11,119 11,109 11,108 12,107 12,106 13,106 13,105 14,104 14,102 15,102 15,101 15,98 15,97 16,96 16,95 16,94 16,93 16,91 17,90 18,89 18,88 19,87 19,86 18,86 18,85 19,84 19,82 20,82 20,81 21,81 22,80 23,79 24,79 24,78 24,77 24,76 21,73 20,72 20,71 20,70 20,69 20,68 20,67 20,66 20,64 21,63 21,62 22,62 22,61 23,60 24,58 25,58 26,58 26,57 27,57 28,56 29,56 30,56 32,55 33,55 34,55 35,55 36,54 37,53 37,52 37,51 37,50 37,49 37,48 37,47 36,46 37,46 37,45 39,45 40,44 41,43 41,42 41,41 42,40 42,39 43,38 42,37 42,36 41,35 41,34 41,31 41,30 40,29 40,22 41,21 41,20 41,19 41,18 40,17 39,15 38,14 39,14 39,12ZM74,76 73,77 73,78 72,78 73,79 73,80 74,81 75,81 76,82 77,83 77,84 78,85 78,86 79,86 81,89 82,89 85,89 86,89 86,90 87,91 88,91 88,90 89,90 89,89 89,88 88,87 87,86 87,84 86,83 86,82 85,81 84,80 83,79 82,79 81,78 80,77 79,77 78,77 78,76 77,76 76,76 75,76 74,76Z","site-31":"M88,16 89,16 90,16 91,16 92,16 94,17 95,17 96,18 97,19 98,19 98,20 99,22 100,22 100,24 100,25 100,26 101,26 101,27 101,28 101,29 101,30 102,30 104,32 105,33 106,33 107,33 109,32 110,32 110,33 110,34 111,35 112,35 113,34 114,33 114,32 113,31 113,30 113,29 113,28 114,27 114,26 115,25 115,23 116,22 118,20 119,19 120,19 122,17 123,16 124,16 125,16 129,16 130,16 132,17 133,17 136,20 136,21 137,22 138,23 138,24 138,25 138,26 137,26 137,27 138,28 138,29 138,31 138,32 137,33 137,34 136,34 136,35 135,36 135,37 133,38 133,39 132,39 131,40 130,40 130,41 129,41 128,41 126,41 125,41 124,42 123,43 123,45 122,46 121,46 121,47 120,47 118,47 117,47 116,48 115,48 114,49 113,49 111,49 110,49 110,50 109,50 108,51 107,51 106,51 106,52 105,52 104,52 103,52 102,53 101,54 100,55 100,56 101,57 101,58 102,59 103,59 103,60 104,61 107,64 108,65 109,65 111,68 112,69 112,70 112,71 113,72 113,73 113,74 114,74 114,76 114,77 114,78 113,79 113,80 112,81 111,82 110,83 109,83 108,83 107,84 106,84 104,87 103,87 102,88 101,88 100,88 100,89 100,90 100,91 101,92 102,92 103,92 104,92 105,91 106,91 106,90 107,90 108,89 109,89 110,89 110,88 111,88 112,88 114,88 115,88 116,88 117,89 118,89 119,90 119,91 120,92 120,94 119,95 119,96 119,97 118,98 113,103 112,104 111,105 110,105 109,107 108,108 109,109 109,110 110,110 110,111 112,111 113,111 114,112 115,112 116,112 117,112 118,113 119,113 121,115 121,116 121,121 121,122 122,122 124,124 124,125 124,126 123,126 122,127 121,127 120,127 119,128 115,128 114,128 113,128 109,128 108,129 107,129 106,129 102,129 101,129 100,130 99,130 90,130 54,130 53,129 52,129 46,129 45,129 44,128 41,128 40,128 39,128 38,128 37,127 36,127 35,127 34,127 33,126 31,126 31,125 31,124 32,123 32,122 32,117 33,116 33,115 34,114 34,113 36,113 37,112 38,112 39,112 40,111 41,111 44,107 45,107 46,107 47,106 48,105 49,104 49,103 49,102 50,102 51,100 52,99 53,98 53,97 52,96 52,95 52,94 52,93 52,92 52,91 52,90 51,88 52,86 53,85 53,84 54,84 55,84 56,83 57,83 58,83 59,83 59,82 60,82 59,81 57,80 56,79 55,79 54,78 50,73 49,73 48,73 48,72 47,70 47,69 46,68 45,68 43,68 42,68 41,69 39,69 38,70 37,69 36,69 35,68 35,67 35,66 35,65 36,64 37,64 38,63 39,63 40,63 41,63 42,62 48,56 49,55 50,55 51,55 52,54 54,54 55,54 57,54 58,55 59,56 60,56 61,56 62,55 62,54 61,53 61,52 60,51 60,50 59,50 59,49 59,48 59,41 58,40 58,39 57,38 57,37 57,36 57,35 57,34 57,33 58,32 64,26 65,26 66,25 67,24 68,23 69,23 71,21 72,20 73,20 74,19 75,19 76,19 77,19 78,18 79,19 80,19 81,19 82,18 84,18 85,18 86,17 88,16ZM74,100 73,101 72,101 70,103 69,104 68,104 66,107 65,107 65,108 65,109 66,109 66,110 67,110 68,110 69,110 70,111 72,111 73,111 74,110 79,110 80,110 81,109 81,108 81,107 80,106 79,105 79,104 78,103 77,102 77,101 77,100 76,100 75,100 74,100Z","site-32":"M76,16 77,16 78,16 79,16 80,16 81,16 82,16 82,17 83,17 84,17 85,18 88,21 88,22 89,22 89,23 89,24 90,25 90,26 91,27 91,28 91,29 91,30 92,31 92,36 92,37 93,37 94,37 95,37 95,38 96,38 96,40 95,41 95,42 94,43 94,44 93,45 93,46 92,46 86,53 85,53 84,54 83,55 83,56 84,57 86,59 86,60 87,61 88,62 89,63 90,63 90,62 94,59 94,58 94,56 94,55 95,54 95,53 95,52 95,51 96,50 97,49 97,48 97,47 98,46 100,44 101,43 102,43 102,42 104,41 105,40 106,40 106,39 107,39 108,39 110,39 111,38 112,38 113,38 114,39 115,39 116,39 117,39 118,40 119,41 120,41 121,42 122,42 122,43 124,44 126,45 127,46 127,47 128,48 129,49 129,50 130,51 129,53 128,54 127,55 126,55 125,55 124,55 123,54 122,54 122,52 121,52 121,51 120,50 119,48 119,47 119,46 118,46 116,43 115,43 114,43 109,43 108,43 107,43 106,44 105,45 104,45 103,46 102,47 102,48 101,49 101,50 100,50 100,51 99,52 99,53 99,54 99,56 99,57 100,58 102,60 102,62 103,62 103,63 103,64 104,65 104,68 103,69 103,70 101,72 101,73 102,74 101,74 101,75 101,76 102,77 102,78 103,79 103,81 103,82 104,82 104,83 104,84 104,85 104,86 105,87 105,88 105,89 105,96 105,97 105,98 104,98 104,99 103,100 103,101 101,103 100,104 100,105 101,106 101,107 102,108 103,109 104,109 106,109 107,109 108,110 109,110 110,110 111,111 112,111 114,111 115,111 116,112 117,112 117,113 117,114 118,114 119,115 119,116 119,123 120,124 120,125 120,126 119,126 118,127 116,127 115,127 114,127 114,128 110,128 109,128 108,128 104,128 103,129 102,129 94,129 93,130 92,130 83,130 55,130 54,130 54,129 53,129 46,129 45,129 44,128 40,128 39,128 38,128 36,128 35,127 34,127 33,127 32,127 31,126 30,126 29,125 28,125 28,124 28,123 31,121 31,120 31,116 31,115 32,114 33,113 33,112 34,111 34,110 33,109 32,108 31,107 30,107 28,104 27,103 27,102 26,102 26,101 25,100 25,99 25,98 24,98 24,96 24,95 24,94 24,93 24,92 24,91 24,90 25,89 25,88 26,87 26,86 27,85 27,84 28,83 30,82 30,83 31,83 32,82 33,81 34,81 34,80 35,80 35,79 36,78 37,78 38,78 39,78 41,78 42,79 43,79 44,79 45,78 46,77 46,76 46,75 46,74 47,74 47,73 46,72 46,71 47,70 48,69 48,68 49,67 49,66 50,65 51,64 51,63 52,62 53,61 53,60 54,59 55,58 55,57 54,56 53,55 52,55 51,54 50,54 49,53 49,52 49,51 48,50 48,49 47,48 47,47 47,42 46,41 46,40 45,39 45,38 45,37 45,36 45,35 45,34 45,33 46,32 48,30 49,29 50,28 52,26 53,25 54,25 55,24 56,24 58,23 59,23 60,22 61,22 62,21 63,20 64,19 65,19 66,19 67,18 68,18 71,18 72,18 73,17 74,17 75,17 76,16Z","site-33":"M66,12 67,12 68,12 69,12 70,13 70,14 71,15 71,17 71,18 72,18 72,20 72,21 72,22 74,24 75,24 75,25 75,26 75,27 76,29 76,30 77,31 77,32 78,33 78,34 78,36 78,37 79,38 81,40 82,40 83,40 84,41 84,42 84,43 84,44 83,46 82,47 82,48 81,49 79,51 79,52 78,52 78,53 77,53 77,54 76,54 77,55 77,56 78,56 79,56 80,56 85,56 86,56 87,57 88,57 89,57 90,58 91,58 92,58 92,57 93,56 93,55 94,54 95,54 95,53 96,52 96,51 97,50 98,49 98,48 99,47 100,46 101,45 102,45 103,44 106,44 107,45 108,45 109,46 110,46 110,47 111,48 111,49 112,50 113,51 113,52 113,53 114,54 114,55 114,56 115,57 115,58 115,61 115,62 116,63 116,72 116,76 116,77 116,78 118,80 119,80 119,81 119,82 120,82 120,83 120,84 120,85 121,86 123,88 124,88 125,88 126,89 126,90 127,90 127,91 127,92 126,93 126,94 125,94 123,94 122,94 122,95 121,96 120,97 120,98 119,99 119,100 118,101 118,102 117,102 117,103 116,104 117,105 117,106 119,108 120,109 120,110 120,111 120,112 122,114 123,114 123,115 123,121 123,122 124,122 125,124 125,125 124,126 122,126 122,127 121,127 120,127 119,127 118,127 118,128 113,128 112,128 111,128 110,128 106,128 105,129 104,129 103,129 95,129 94,130 85,130 46,130 45,130 44,129 43,129 34,129 33,128 29,128 28,128 27,128 26,128 25,127 24,127 23,127 21,127 20,127 19,126 18,126 17,125 17,124 18,123 19,122 19,114 20,114 21,112 22,112 23,111 24,111 25,111 26,110 27,108 28,107 28,104 28,103 28,102 28,99 28,98 27,97 26,97 25,97 24,96 23,96 22,95 21,94 20,94 19,93 18,92 17,91 17,90 16,90 16,89 15,88 15,87 15,86 15,85 14,84 14,83 14,79 14,78 15,78 15,76 15,75 16,74 17,73 17,72 18,71 19,70 19,69 20,69 21,69 22,68 23,68 24,68 25,67 26,67 28,68 29,68 30,69 31,69 32,68 33,68 33,67 33,66 34,66 34,65 35,64 35,63 36,62 38,60 38,59 38,58 38,57 37,57 36,56 35,56 34,55 34,54 33,54 31,52 31,51 31,50 32,50 32,49 32,48 32,47 32,46 31,46 31,45 31,44 31,43 32,42 32,41 32,40 32,39 32,34 32,33 32,32 32,31 32,26 33,25 33,24 33,22 34,22 34,20 35,19 35,18 36,18 36,17 37,17 38,16 39,17 40,17 41,18 42,18 42,19 43,19 44,20 45,20 46,21 47,21 48,21 49,21 50,20 51,20 52,20 53,19 54,19 55,19 56,20 57,20 58,19 59,19 60,19 61,19 62,17 63,17 63,16 64,15 64,14 65,14 65,13 66,12ZM103,47 102,48 100,50 99,51 99,52 99,53 99,54 99,55 98,56 98,57 99,58 99,59 98,60 98,61 98,66 98,67 99,68 99,69 100,70 100,71 100,72 101,73 101,74 102,74 102,75 103,75 108,75 109,75 110,75 110,76 111,76 112,75 113,74 113,65 113,64 113,63 113,62 112,62 112,58 112,57 112,56 112,55 111,54 111,53 110,52 110,50 109,50 107,47 106,47 104,47 103,47ZM80,58 79,59 78,59 78,60 76,61 76,62 76,64 76,65 76,66 79,69 80,70 81,71 81,73 82,73 83,73 84,73 85,74 86,74 87,73 88,72 88,71 88,70 89,69 89,68 90,67 90,66 91,66 91,65 91,63 91,62 90,62 88,60 87,59 86,59 85,59 84,58 83,58 81,58 80,58Z","site-34":"M72,12 73,12 74,12 75,13 75,14 75,15 76,17 76,18 77,19 77,20 77,21 78,22 79,23 79,24 80,25 82,27 83,28 84,28 86,31 87,31 87,32 87,33 88,34 89,35 89,37 90,38 91,39 91,40 90,41 90,42 90,43 90,44 89,45 89,46 88,46 85,50 84,51 81,54 81,55 80,55 79,56 78,56 78,57 78,58 78,59 79,59 81,60 82,60 82,61 83,61 84,62 85,62 86,62 86,61 89,59 89,58 89,56 89,55 90,54 92,52 93,52 94,52 95,51 96,51 97,50 97,49 98,48 99,47 99,46 100,46 100,45 101,45 102,44 103,44 106,40 107,40 107,39 107,38 108,38 108,37 109,36 109,35 109,34 110,34 110,33 111,32 111,31 111,30 112,30 112,29 113,28 113,27 113,26 114,26 114,25 114,24 115,24 116,24 118,25 119,25 120,26 122,28 122,29 123,30 122,31 120,33 119,33 118,34 114,38 113,39 108,44 107,45 107,46 106,47 106,48 106,49 106,50 105,50 102,53 102,54 102,55 103,56 103,57 104,58 104,59 104,60 104,61 104,62 103,62 103,63 103,64 102,65 102,66 103,66 104,68 105,69 105,70 106,70 106,71 107,72 107,73 108,74 109,75 109,76 110,77 110,78 111,78 111,80 111,81 112,82 113,84 113,85 113,86 113,87 113,88 114,89 114,90 114,98 114,99 114,100 113,100 112,99 112,98 111,98 111,97 111,95 110,94 109,94 109,93 108,92 106,90 106,89 105,89 101,89 100,89 99,90 97,92 97,93 96,94 95,94 94,94 93,95 92,96 91,98 91,100 90,101 90,102 89,102 89,103 89,104 90,104 90,105 91,105 92,105 93,105 94,106 94,107 95,107 96,108 96,109 98,110 98,111 99,111 102,111 103,111 104,111 105,112 106,112 107,112 108,113 109,114 110,115 110,116 110,122 111,123 112,124 112,125 112,126 111,126 110,127 109,127 108,128 104,128 103,128 102,128 98,128 97,129 96,129 95,129 90,129 89,129 88,130 87,130 78,130 42,130 41,130 40,129 39,129 34,129 33,129 32,129 31,128 28,128 27,128 26,128 25,128 24,127 23,127 22,127 21,127 20,126 19,125 19,124 20,123 20,122 20,117 21,116 21,115 21,114 22,114 23,113 25,112 26,112 28,112 29,111 30,111 31,111 32,110 34,108 35,107 36,107 37,106 37,105 37,103 37,102 38,102 38,101 39,99 39,98 38,97 38,96 38,95 38,94 39,94 39,93 39,92 39,91 37,90 37,89 36,89 34,89 33,90 30,92 30,93 30,94 30,95 29,95 28,95 28,94 27,94 27,93 27,92 26,91 25,90 24,90 23,89 22,89 21,89 20,89 19,90 18,90 18,91 16,92 16,93 15,94 14,95 14,96 13,97 13,98 12,99 12,100 11,101 10,101 10,100 10,95 10,94 11,93 11,92 11,91 11,90 12,89 12,88 12,87 12,86 13,86 13,85 13,83 14,82 15,81 15,80 15,79 16,78 17,77 17,76 17,75 18,74 19,73 20,72 20,71 22,69 23,69 23,68 24,67 26,65 27,64 28,64 30,62 30,61 31,61 32,60 37,56 38,55 39,54 39,53 39,52 39,51 39,50 39,49 38,48 36,46 35,46 34,45 33,44 33,43 32,42 31,41 31,40 31,39 30,38 30,37 30,36 29,35 29,34 29,30 29,29 29,28 28,27 28,26 28,25 28,24 28,23 27,22 28,20 29,20 30,20 31,20 32,20 33,20 34,20 34,21 35,21 37,21 38,22 39,22 40,23 42,23 44,24 45,24 46,25 47,25 48,26 49,26 50,26 51,25 52,25 53,25 54,24 56,23 57,23 58,23 63,23 64,23 65,22 66,20 67,20 67,19 68,18 69,17 69,16 69,15 70,14 71,13 72,12ZM62,101 61,101 57,105 56,105 55,105 54,105 54,106 53,107 52,108 53,109 54,110 63,110 67,110 68,110 69,109 69,108 69,107 68,106 65,103 65,102 64,102 64,101 63,101 62,100 62,101Z","site-35":"M48,13 49,13 50,13 51,13 52,13 53,13 54,14 55,14 56,15 57,15 58,16 60,16 61,16 62,16 62,17 63,17 63,18 64,18 64,19 65,21 65,22 65,23 65,24 65,25 64,26 64,27 64,28 64,29 65,30 66,30 67,30 67,31 68,32 68,33 69,34 70,35 70,36 70,42 69,43 69,44 69,46 70,47 71,48 72,47 73,47 74,47 74,46 76,45 77,44 78,44 79,44 80,43 81,43 82,42 85,42 86,42 86,43 87,43 88,43 89,44 94,44 95,44 96,44 97,45 98,45 98,46 99,47 100,48 100,49 101,50 101,51 101,52 101,53 101,54 100,54 100,55 99,56 98,56 98,57 97,57 96,57 95,57 94,57 94,58 92,60 91,61 91,62 90,63 89,64 88,64 87,65 86,65 85,66 85,67 84,67 83,67 82,67 82,68 82,69 83,69 84,69 85,69 86,69 87,70 88,70 89,70 90,70 90,69 91,69 93,68 94,68 95,68 96,68 97,68 98,68 101,68 102,68 103,68 104,68 105,69 106,69 107,70 108,70 109,71 110,71 110,72 111,72 113,74 113,75 114,76 115,77 115,78 116,79 116,80 117,82 117,83 117,90 118,91 118,92 117,93 117,94 117,101 116,102 115,104 114,105 112,105 111,105 111,104 111,102 111,101 110,100 110,99 110,98 111,98 111,96 111,95 112,94 112,93 112,92 112,91 112,90 113,90 113,89 113,88 113,85 113,84 113,83 112,82 112,81 112,80 111,79 111,78 110,78 110,77 109,76 108,75 107,75 106,74 105,73 104,73 103,73 102,72 98,72 98,73 97,73 96,74 94,74 94,75 92,75 91,76 90,76 90,77 90,78 89,78 88,79 87,80 87,81 87,82 88,83 88,84 89,84 90,85 90,86 91,86 91,88 91,89 92,90 92,91 92,92 93,93 93,94 92,95 92,96 92,97 92,102 92,103 93,103 94,104 95,104 96,104 97,105 98,105 99,107 100,108 100,109 101,110 102,111 103,112 106,112 107,112 108,113 109,114 110,115 110,116 110,122 111,123 112,124 112,125 112,126 111,126 110,126 110,127 109,127 107,127 106,127 105,128 102,128 101,128 100,128 96,128 95,129 94,129 86,129 85,130 84,130 75,130 37,130 36,130 35,129 34,129 27,129 26,129 26,128 22,128 21,128 20,128 18,128 18,127 17,127 16,127 15,127 14,127 14,126 12,126 11,125 11,124 12,123 12,122 12,117 13,116 13,115 14,114 15,114 15,113 16,112 16,111 17,110 17,108 18,107 18,106 19,106 19,104 19,103 20,102 20,101 20,100 20,99 20,98 17,96 17,95 17,94 17,93 17,92 17,91 17,90 17,89 17,88 18,87 18,86 19,86 19,85 19,84 20,83 19,82 18,81 17,81 17,80 17,79 16,78 16,77 16,76 15,74 14,73 14,72 13,71 13,70 14,70 14,69 15,68 15,67 16,66 16,65 16,64 17,63 17,62 18,61 25,54 25,53 24,52 22,50 22,49 21,48 21,47 20,46 19,45 19,44 19,43 18,42 19,41 19,40 19,38 19,37 18,36 16,34 15,33 15,32 15,31 15,28 15,27 15,26 16,26 16,25 18,23 19,23 20,22 21,22 24,22 25,22 26,23 27,22 28,21 29,20 29,19 32,17 33,16 34,16 34,15 35,15 36,15 45,15 46,14 46,13 48,13ZM55,99 54,99 53,100 52,100 50,102 50,104 49,105 47,107 47,108 47,109 48,110 49,110 58,110 68,110 69,110 70,109 70,108 70,107 69,106 64,101 63,101 62,100 61,100 60,100 59,100 58,99 57,99 56,99 55,99Z","site-36":"M88,12 89,12 90,12 91,12 92,12 93,13 93,14 93,15 94,16 94,17 94,18 95,19 95,20 95,22 95,23 96,24 98,26 98,27 99,28 99,30 100,31 100,35 99,36 99,37 99,38 99,39 100,40 100,41 102,42 102,43 104,43 104,44 104,45 104,46 104,47 103,48 103,49 102,50 101,51 97,55 96,56 95,56 94,57 94,58 95,59 96,60 97,60 98,60 106,52 106,51 107,51 108,51 109,50 110,50 111,50 112,50 113,51 114,51 115,52 116,52 117,53 117,54 119,55 119,57 119,58 120,58 120,59 120,60 120,61 120,62 120,65 120,66 120,67 120,70 119,71 119,72 119,73 119,81 119,82 120,83 120,84 121,84 122,84 123,85 124,85 125,85 126,85 127,85 128,86 129,86 130,87 133,90 133,91 134,92 134,93 135,94 135,98 134,99 134,100 134,101 134,102 133,102 133,103 132,104 132,105 133,106 133,108 134,109 135,110 135,111 136,112 136,113 137,114 137,120 137,121 138,122 139,122 139,123 139,124 138,124 137,125 136,125 135,126 134,126 131,126 130,126 130,127 129,127 125,127 124,127 123,127 122,128 118,128 117,128 116,128 115,128 106,129 105,129 104,129 95,129 62,129 61,129 60,129 59,128 50,128 49,128 48,128 42,128 42,127 41,127 40,127 34,127 33,126 31,126 30,125 29,125 28,124 27,123 27,122 28,122 29,120 29,119 29,114 29,113 30,112 31,111 31,110 32,110 33,109 34,109 35,109 36,109 37,108 38,108 38,107 39,106 39,105 38,104 37,104 35,104 34,103 33,103 31,103 30,103 30,102 29,102 28,101 27,100 26,100 26,99 25,99 24,98 23,98 22,97 22,95 21,94 20,93 20,92 19,91 19,90 19,89 19,88 18,87 18,86 19,85 19,84 19,83 19,82 18,82 18,81 18,80 19,79 19,78 19,77 20,76 20,75 21,74 21,73 22,72 23,71 24,70 26,71 26,72 27,72 28,72 29,72 30,72 30,71 31,70 31,69 32,68 32,67 33,66 37,62 38,61 40,60 41,60 41,61 41,62 41,63 41,64 40,65 40,66 39,67 39,68 39,69 39,70 40,70 40,71 41,71 42,71 43,70 44,68 44,67 44,66 45,65 45,64 46,63 47,62 48,61 48,60 49,60 50,59 51,58 52,58 53,57 54,56 55,55 55,54 54,53 53,52 53,51 52,50 52,49 50,47 49,46 50,45 50,44 49,43 49,42 49,41 50,40 51,39 51,38 50,38 51,37 54,34 54,33 54,31 54,30 55,30 55,29 55,26 55,25 56,23 56,22 57,21 57,20 57,19 58,18 59,17 59,16 60,15 60,14 61,14 61,13 62,13 62,12 63,12 64,13 65,13 66,14 66,15 67,15 68,16 68,17 74,23 75,23 76,23 77,23 78,23 79,23 80,23 81,22 82,20 83,20 83,19 84,18 85,17 85,16 87,14 88,13 88,12ZM109,53 108,53 107,53 106,54 106,55 105,55 105,57 105,58 104,58 104,59 104,60 104,61 104,62 104,63 104,64 106,65 106,66 106,67 106,68 105,69 105,70 104,71 104,72 105,73 105,74 105,75 105,76 104,77 104,78 103,79 103,80 101,82 100,83 99,84 98,84 98,85 97,85 96,85 96,86 95,86 95,87 95,88 96,88 99,88 100,88 101,88 102,88 103,88 104,87 105,87 106,87 107,87 108,87 109,86 110,86 111,86 112,85 113,85 114,84 115,83 115,82 116,82 116,81 116,80 116,79 116,78 117,71 117,70 117,66 118,65 118,64 118,63 118,62 117,62 117,61 117,58 117,57 116,56 116,55 114,54 114,53 113,53 112,53 111,52 110,52 109,53ZM105,92 104,92 103,92 102,92 101,93 100,93 99,93 98,93 97,93 96,94 95,95 95,96 95,97 96,98 96,99 96,102 97,103 97,104 98,105 99,105 102,105 103,105 104,105 105,104 107,104 108,104 109,103 109,102 109,101 109,100 108,99 108,94 108,93 107,92 106,92 105,92Z","site-37":"M67,12 68,12 74,12 75,12 76,12 77,13 78,13 79,14 79,15 80,15 81,15 82,16 82,15 83,15 84,15 85,16 88,19 89,21 89,22 89,26 89,27 88,27 87,28 86,28 86,29 85,30 85,31 85,32 86,33 85,34 84,35 84,37 85,38 85,39 86,40 87,41 87,42 88,42 90,44 90,45 90,46 91,46 91,47 92,48 92,49 94,50 94,51 95,52 96,53 96,54 97,54 97,55 97,56 98,57 99,58 99,59 99,60 99,61 100,62 101,63 102,63 103,64 103,65 103,66 103,67 104,68 104,69 103,69 102,69 102,70 101,71 100,72 99,72 93,73 92,73 91,74 91,75 90,76 89,76 88,76 87,77 86,77 85,77 84,77 83,78 78,83 78,84 78,85 79,86 80,86 82,86 83,86 84,87 85,88 85,89 86,90 87,90 87,91 87,92 87,93 86,94 85,95 85,96 85,97 84,98 82,100 82,101 82,102 83,103 84,103 85,103 86,103 88,104 89,104 91,106 91,107 92,107 94,107 95,107 96,106 99,103 99,102 100,101 101,100 102,99 103,98 103,94 104,93 104,92 104,91 104,90 104,89 104,88 104,87 104,86 103,86 103,85 103,84 103,81 103,80 103,79 104,78 104,77 104,76 105,74 105,73 105,71 105,70 106,70 109,66 110,66 111,65 112,65 114,64 115,64 119,64 120,64 121,64 122,66 123,66 124,66 124,67 125,68 125,69 125,70 126,70 126,71 126,73 126,74 125,74 125,75 126,76 127,77 127,78 127,83 127,84 126,85 126,86 125,87 125,88 125,89 124,90 123,91 123,92 123,93 124,94 124,97 124,98 126,100 127,101 128,102 128,103 128,104 130,105 130,106 130,110 131,111 131,112 132,113 132,114 133,122 134,123 134,124 132,125 131,126 130,126 129,126 128,126 127,126 126,126 125,126 124,127 123,127 120,127 119,127 118,127 118,128 110,128 109,128 98,129 97,129 88,129 57,129 56,129 55,129 54,128 44,128 43,128 42,128 38,128 37,127 36,127 35,127 33,127 32,127 31,126 30,126 29,126 28,126 27,126 26,126 25,125 24,125 23,125 22,124 21,123 21,122 22,122 23,120 24,119 24,114 24,113 25,112 25,111 26,110 27,110 27,109 28,109 30,109 31,108 32,107 33,107 34,107 35,107 36,106 37,106 40,106 41,106 42,107 43,107 44,107 44,106 45,106 45,105 45,104 44,103 44,102 43,102 42,102 42,101 40,101 39,101 38,100 36,98 35,97 34,97 33,98 32,99 31,101 31,102 31,103 30,103 29,104 28,105 28,106 27,106 27,107 26,107 25,107 25,106 24,105 24,104 22,103 22,102 22,99 22,98 21,98 21,96 21,95 20,94 20,87 20,86 20,84 20,83 20,82 20,81 21,80 21,79 21,78 21,77 21,76 21,74 22,74 22,73 23,72 23,71 24,70 24,69 24,68 25,67 25,66 28,63 29,62 29,60 30,59 30,58 31,57 31,56 32,55 33,55 34,54 35,53 36,52 38,52 39,52 45,46 46,46 46,45 47,45 48,44 50,43 50,42 50,40 50,39 49,38 48,38 48,37 47,37 46,38 45,39 44,39 44,38 43,37 42,36 42,37 41,37 41,38 40,38 40,39 39,41 39,42 39,43 39,44 38,44 37,44 37,43 37,42 38,42 38,40 38,38 38,37 37,37 36,37 36,38 35,38 35,39 34,40 34,41 34,42 34,43 33,43 33,42 32,42 32,40 33,39 33,38 33,37 34,36 34,35 35,34 35,33 36,32 36,31 40,28 40,27 40,26 40,25 39,25 38,25 38,26 37,27 35,28 35,27 36,26 36,25 37,25 38,24 39,23 40,22 41,22 42,21 43,20 44,20 46,19 48,19 49,18 51,16 53,15 54,15 57,15 58,15 58,14 59,14 60,14 61,14 62,13 64,13 65,13 66,13 66,12 67,12ZM66,40 65,41 65,42 65,43 66,44 66,45 67,46 67,51 67,52 67,53 68,54 69,55 69,56 69,57 69,58 69,59 68,60 68,65 69,66 70,67 71,67 72,67 73,66 74,66 75,65 75,63 75,62 76,61 76,60 77,59 77,58 78,57 79,56 80,56 81,56 82,56 83,56 85,56 86,57 88,57 89,58 90,58 91,58 92,58 92,57 92,56 91,55 90,55 90,54 88,53 87,52 86,52 85,50 84,50 83,49 82,49 82,48 81,48 80,46 79,46 78,46 78,45 77,45 76,44 75,44 74,43 73,43 72,42 71,42 70,41 69,41 68,40 67,40 66,40Z","site-38":"M61,16 62,16 67,16 68,16 69,16 70,17 71,17 75,21 75,22 76,22 76,24 76,25 76,26 77,26 77,27 77,28 77,30 77,31 78,32 78,33 79,34 80,35 81,36 81,37 82,38 82,39 83,40 83,41 84,42 85,42 86,42 87,41 87,39 87,38 87,37 87,36 87,34 87,33 87,32 88,31 88,30 88,29 89,28 89,27 89,26 90,26 96,19 97,19 98,19 98,18 99,18 103,18 104,18 105,19 106,19 107,20 108,20 109,21 109,22 109,23 110,24 110,25 111,26 111,27 111,28 112,30 112,31 112,34 112,35 111,37 111,38 110,39 110,40 109,41 109,42 108,42 108,43 107,45 107,46 106,46 106,47 106,48 106,49 107,50 110,52 110,53 110,54 110,56 110,57 111,58 111,59 110,60 110,62 109,62 109,64 109,65 108,66 107,67 107,68 107,69 107,70 106,70 106,71 105,72 105,73 104,74 97,81 96,81 95,82 93,84 93,85 92,86 92,87 91,89 91,90 90,91 90,92 89,93 88,94 87,94 86,94 86,93 85,93 84,93 83,94 82,95 82,96 82,98 83,99 84,100 85,101 86,101 87,102 88,102 92,102 93,102 94,103 95,104 98,107 99,107 100,107 101,108 106,108 107,108 108,108 109,108 110,108 111,109 112,109 114,109 114,110 115,111 116,112 116,113 116,114 116,118 117,119 117,120 118,121 119,122 119,123 118,124 117,125 116,125 115,125 110,125 109,126 108,126 105,126 104,126 103,127 102,127 98,127 97,127 96,127 95,128 86,128 85,128 76,128 47,128 46,128 45,128 37,127 36,127 35,127 30,127 29,126 28,126 27,126 26,126 26,125 25,125 23,125 22,125 21,124 20,124 19,123 19,122 20,122 20,121 20,120 20,114 21,114 21,113 24,110 26,110 26,109 27,109 28,109 29,109 30,109 30,108 32,108 33,108 34,108 35,106 36,105 36,104 37,103 37,102 38,101 38,100 38,96 38,95 39,94 39,93 38,92 36,90 35,90 34,90 34,91 32,92 32,93 31,94 25,100 24,101 23,101 22,101 21,102 19,102 18,102 18,101 17,101 16,101 16,100 16,99 16,98 17,97 17,96 18,95 19,94 19,93 20,93 21,92 22,92 25,88 25,87 24,86 24,85 24,84 24,83 24,82 24,81 25,80 25,79 25,78 26,78 26,77 26,74 27,73 27,72 27,69 27,68 27,67 28,66 28,65 28,64 29,63 29,62 30,61 30,60 31,59 31,58 32,57 32,56 32,55 32,54 32,46 32,45 32,44 32,43 33,36 33,35 33,34 34,34 34,33 35,32 39,28 39,27 40,26 41,25 41,24 42,23 42,22 43,21 44,21 45,20 46,20 46,19 47,19 48,19 49,18 50,18 50,17 51,17 54,17 55,17 56,17 57,17 58,17 59,17 60,17 61,16Z","site-39":"M68,12 69,12 70,12 71,13 72,13 74,15 74,17 75,18 76,18 76,19 76,21 77,22 77,23 78,24 78,25 79,26 80,27 81,29 82,29 83,30 85,30 86,32 87,33 89,33 89,34 89,35 89,36 90,37 90,38 89,38 89,39 89,40 89,41 88,42 87,44 87,45 85,47 84,48 83,49 82,49 80,52 80,53 80,54 82,56 83,56 84,56 85,56 86,56 89,56 90,56 92,57 93,57 94,57 94,58 95,58 96,58 96,59 97,60 97,61 97,62 98,62 98,63 99,63 100,63 101,62 102,60 103,60 103,58 104,57 104,55 103,54 103,53 104,52 104,51 105,50 105,49 106,48 106,47 106,46 106,45 107,45 108,46 108,47 108,52 108,53 109,54 110,54 111,54 111,53 112,52 112,51 114,50 114,49 115,48 115,47 116,47 116,48 116,49 115,50 115,51 115,52 115,53 114,54 114,55 114,56 114,57 114,58 113,59 112,60 112,61 111,62 111,63 112,64 113,65 113,66 113,70 113,71 112,73 112,74 111,74 111,75 111,76 110,76 110,77 109,77 108,78 107,79 107,80 107,83 107,84 107,85 108,86 108,87 109,88 109,89 109,90 110,90 111,91 111,92 112,93 112,94 113,95 113,96 113,98 114,98 114,99 114,102 113,103 113,105 112,106 112,107 112,108 113,109 114,109 115,110 116,111 117,112 118,114 117,114 117,115 117,118 117,119 118,120 120,122 121,123 120,124 119,125 118,125 117,125 116,126 115,126 110,126 109,126 108,127 107,127 104,127 103,127 102,127 102,128 96,128 95,128 94,128 85,128 81,128 80,129 79,129 78,129 70,129 51,129 50,129 49,128 40,128 37,128 36,128 35,128 34,128 29,128 28,127 27,127 26,127 21,127 20,127 19,126 18,126 17,126 16,125 14,125 13,124 12,124 12,123 12,122 14,121 14,120 14,113 15,112 16,110 17,110 18,110 18,109 19,109 20,109 21,109 22,109 22,108 25,108 26,108 27,108 30,108 31,107 32,107 32,106 32,105 32,104 32,103 32,102 31,101 31,100 29,98 28,98 27,97 26,97 25,97 24,96 23,96 22,95 20,93 19,93 18,92 17,91 17,90 16,90 16,89 15,88 15,86 14,86 14,85 13,84 13,83 13,82 12,82 12,81 12,80 12,78 11,78 11,77 11,76 10,75 10,74 10,70 10,69 11,68 11,67 11,63 11,62 12,61 12,60 13,58 13,57 14,56 14,55 15,54 16,54 16,53 17,53 18,53 18,52 19,52 20,52 21,52 22,51 23,51 24,52 26,52 27,52 28,52 29,52 30,50 31,50 31,49 30,48 29,47 29,46 30,46 31,44 32,43 32,40 31,39 31,38 30,37 29,37 29,36 28,35 28,34 27,34 27,33 27,32 26,31 26,30 25,30 25,29 25,26 25,25 26,25 27,24 28,23 29,23 30,22 31,21 32,20 35,20 36,21 37,21 38,21 39,21 40,22 41,22 42,22 42,21 44,19 45,19 46,19 46,18 47,17 48,17 49,16 50,16 51,15 52,15 53,15 61,15 62,14 64,13 65,13 66,13 68,12ZM99,82 98,83 98,84 99,85 99,86 99,87 99,88 100,89 100,93 99,94 99,96 98,97 95,100 95,101 95,102 95,103 96,104 96,105 98,106 98,107 99,107 101,107 102,107 103,107 104,107 105,107 106,106 106,105 107,105 107,104 107,103 108,102 108,97 107,96 107,95 107,94 106,94 106,93 105,92 105,91 105,90 104,90 104,89 103,88 103,87 103,86 102,85 102,83 101,82 100,82 99,82Z","site-40":"M68,15 69,15 70,15 71,15 72,16 73,16 74,16 75,16 76,16 76,17 77,18 79,20 79,21 80,22 80,23 80,24 80,27 81,28 81,29 81,30 82,30 82,31 83,32 83,34 84,35 84,38 84,39 85,40 86,40 87,40 88,40 89,40 90,38 92,38 93,37 94,37 94,38 95,38 96,39 97,39 98,40 98,41 98,44 98,45 97,46 97,47 97,48 97,49 97,50 98,50 98,51 99,51 107,51 108,51 109,52 110,52 110,53 111,53 115,57 115,58 116,58 116,59 117,60 117,62 118,62 118,63 118,64 118,65 119,66 119,70 118,71 118,72 118,73 118,74 117,74 117,75 117,76 116,77 116,78 115,78 115,79 112,82 111,83 110,83 109,84 108,84 107,85 107,86 107,87 108,88 108,89 108,90 108,91 109,92 109,93 110,94 111,94 113,94 114,94 114,96 116,98 116,101 116,102 114,104 114,105 114,107 114,108 115,109 116,110 117,110 118,111 118,112 119,113 119,114 120,114 120,120 120,121 120,122 121,122 122,123 121,124 120,125 119,125 118,125 117,125 116,125 115,126 114,126 110,126 109,127 108,127 104,127 103,127 102,127 102,128 93,128 92,128 91,128 82,128 74,128 74,129 73,129 72,129 63,129 57,129 56,129 55,129 54,128 46,128 37,128 36,128 35,128 34,128 29,128 28,127 27,127 26,127 18,127 18,126 17,126 15,126 14,126 14,125 13,125 12,125 11,124 10,124 10,123 10,122 12,119 12,118 12,114 13,113 13,112 15,110 16,110 17,109 18,108 18,107 18,106 17,105 16,104 15,104 14,104 13,105 11,106 10,105 10,103 9,102 8,101 8,100 8,99 8,98 8,97 8,96 7,95 6,94 7,93 7,92 8,90 9,89 9,88 13,84 13,83 14,82 15,81 16,79 16,78 20,74 21,74 21,73 21,71 22,70 24,69 26,68 27,67 27,66 28,65 28,64 29,62 30,60 31,60 31,58 32,57 32,56 31,55 31,54 30,54 30,53 30,52 30,51 29,50 28,49 28,48 28,47 28,46 28,45 28,44 28,43 28,42 28,41 29,40 29,39 29,38 30,38 30,37 30,36 30,35 31,34 32,33 33,32 33,31 33,30 33,29 33,28 33,27 32,26 31,25 31,24 31,23 32,23 33,23 34,23 34,22 36,20 37,20 38,20 39,20 40,20 41,21 42,21 46,21 47,21 48,20 49,20 50,19 51,19 52,19 53,19 54,19 54,18 55,18 66,18 66,17 67,16 68,15Z","site-41":"M63,17 64,16 65,16 66,17 67,17 70,17 71,17 72,17 73,16 74,16 74,17 75,17 76,17 77,18 78,18 79,18 80,19 81,19 82,20 83,20 84,21 85,21 86,22 86,23 87,24 90,27 90,28 91,29 91,30 91,31 92,32 92,33 93,34 94,35 94,36 94,38 95,39 95,40 95,43 95,44 96,45 97,45 98,45 99,45 100,44 102,44 103,44 104,44 105,44 106,44 107,45 108,45 109,45 110,46 112,48 113,49 114,51 114,52 115,53 115,54 116,54 116,57 115,58 115,59 114,60 113,61 112,61 111,61 110,62 107,62 106,62 106,63 105,64 104,65 104,66 104,72 104,73 104,74 105,74 106,75 107,74 108,74 110,74 111,75 112,75 112,76 112,77 113,78 114,79 115,80 116,80 116,81 116,82 116,85 116,86 116,87 116,88 117,88 118,88 118,89 119,89 120,90 121,92 122,93 123,93 123,94 124,95 124,96 124,102 124,103 124,104 123,106 123,107 123,110 123,111 124,111 126,112 128,114 128,115 128,119 129,120 129,121 130,122 131,122 131,123 131,124 130,124 129,125 128,125 127,126 126,126 125,127 124,127 121,127 120,127 119,127 118,128 115,128 114,128 113,128 102,129 101,129 92,129 64,129 63,129 62,129 62,128 54,128 53,128 52,128 46,128 46,127 45,127 44,127 43,127 42,127 42,126 41,126 38,126 37,125 36,125 35,124 34,124 34,123 34,122 35,122 36,120 36,119 36,115 37,114 41,110 41,108 42,107 42,106 42,105 43,104 43,103 43,102 43,101 43,100 43,99 43,98 44,97 44,96 44,95 44,94 45,94 45,93 46,92 46,90 47,90 47,89 47,88 46,87 45,86 44,86 44,85 44,84 44,83 44,82 44,79 45,78 47,76 47,75 48,74 49,73 50,73 50,74 51,74 52,74 53,73 53,72 53,71 53,70 52,70 51,68 50,66 51,66 51,64 51,63 52,62 52,61 52,60 52,59 53,58 53,57 54,56 54,55 54,54 53,54 51,51 50,51 49,50 48,50 47,49 46,49 46,48 45,48 44,48 44,47 44,46 44,44 44,43 43,43 43,42 42,42 43,41 43,39 44,38 44,37 44,36 44,35 44,34 47,32 47,30 48,28 48,27 53,22 54,22 55,21 57,21 58,21 58,20 59,20 60,19 60,18 61,18 61,17 63,17ZM90,62 90,63 88,64 88,65 87,66 87,67 86,68 85,69 85,70 86,70 86,71 87,72 88,74 89,74 90,74 92,74 93,74 94,75 95,74 96,73 96,72 96,66 96,65 93,62 92,62 91,62 90,62ZM105,89 104,89 104,90 104,94 104,95 104,96 106,98 107,98 108,99 110,99 110,100 111,100 112,100 113,100 114,100 115,100 115,99 116,98 115,97 115,96 108,89 107,89 106,88 105,89Z","site-42":"M74,17 75,16 77,16 78,17 79,17 80,18 84,22 85,23 85,24 85,25 86,26 87,27 87,29 87,30 88,30 88,38 87,38 87,39 87,40 86,41 86,42 86,43 87,43 88,44 89,43 90,43 92,43 93,43 93,44 93,45 93,46 94,47 94,48 93,49 93,50 93,51 92,51 91,51 90,50 89,51 87,52 87,53 87,54 86,54 85,56 84,57 85,58 86,59 90,59 91,59 92,59 93,59 94,59 95,58 96,57 97,56 98,55 102,55 103,56 104,57 105,57 106,57 106,58 107,58 108,60 109,62 109,63 109,66 109,67 109,68 108,69 108,70 105,72 105,73 104,74 105,75 105,76 105,77 106,78 107,78 107,79 108,80 108,81 108,82 108,86 108,87 106,89 105,90 105,97 105,98 106,98 108,100 108,101 108,102 109,109 110,110 111,110 112,111 113,111 114,111 115,111 116,112 117,112 118,114 119,114 119,115 119,119 119,120 120,121 121,122 122,123 121,124 120,125 119,125 118,125 118,126 116,126 115,127 114,127 113,127 112,127 111,128 106,128 105,128 104,128 103,128 94,129 93,129 84,129 60,129 59,129 58,129 58,128 48,128 47,128 46,128 42,128 42,127 41,127 40,127 39,127 38,127 38,126 37,126 35,126 34,126 34,125 32,125 31,124 30,124 30,123 30,122 31,122 32,120 32,119 32,115 33,114 35,112 36,111 37,111 38,111 39,110 41,108 41,107 42,106 43,105 44,104 43,103 43,102 42,101 41,100 40,99 39,99 34,94 34,93 33,92 33,90 32,89 32,82 33,81 33,80 33,78 34,78 34,77 35,76 35,75 36,74 37,73 38,73 38,72 39,72 40,71 41,71 44,71 45,71 46,71 46,72 47,71 48,71 48,70 49,69 49,68 49,66 50,66 52,64 52,63 52,62 50,60 49,59 48,59 47,59 47,58 46,56 45,55 45,54 45,53 45,52 45,51 44,50 43,49 42,49 41,48 40,48 38,47 37,47 36,46 34,44 33,43 33,42 32,40 32,39 32,38 32,32 32,31 32,30 33,29 33,28 33,27 34,26 35,25 38,22 38,21 39,21 40,21 41,20 42,20 43,20 44,20 45,20 46,20 48,21 49,21 50,21 50,22 55,27 56,27 57,27 58,26 59,25 60,25 61,25 62,25 63,24 67,24 68,24 69,24 70,23 70,22 70,21 71,20 71,19 72,18 73,17 74,17ZM42,73 41,73 40,74 38,76 37,77 37,78 36,80 36,81 36,82 36,86 36,87 36,88 37,89 37,90 37,91 38,92 41,95 42,95 42,96 43,96 44,95 45,95 46,94 46,93 45,92 43,90 43,89 43,88 44,86 44,85 44,84 45,83 45,82 46,81 48,79 49,79 49,78 50,78 50,77 50,76 49,75 48,74 47,74 46,75 45,74 44,73 43,73 42,73Z","site-43":"M31,14 31,13 32,13 34,13 35,14 37,14 38,15 40,17 41,17 49,17 50,18 51,18 52,18 53,19 54,19 55,20 56,19 57,19 58,19 59,18 60,18 62,18 63,19 64,19 65,19 66,20 68,22 69,24 69,25 69,26 70,26 70,27 70,30 69,31 69,32 69,33 68,34 68,35 68,39 67,40 67,41 66,42 66,44 66,45 67,46 67,47 67,48 68,49 68,50 69,50 70,50 71,49 74,46 76,46 77,45 78,45 80,45 81,45 82,46 84,46 85,46 86,47 87,48 89,49 89,50 90,51 91,52 92,52 95,52 96,53 97,53 98,53 106,53 110,53 111,53 112,54 114,56 114,57 114,66 114,84 114,85 115,86 116,87 117,87 118,88 119,88 120,88 122,89 122,90 123,90 123,91 123,100 123,107 123,108 122,109 122,110 123,111 125,113 125,114 125,118 125,119 126,120 128,122 128,123 128,124 127,124 126,125 125,125 124,125 123,125 122,126 121,126 120,127 119,127 114,127 113,127 112,128 105,128 104,128 103,128 94,128 90,128 90,129 89,129 88,129 79,129 54,129 53,129 52,129 51,128 42,128 36,128 35,128 34,128 28,128 27,127 26,127 20,127 19,127 18,126 17,125 16,125 15,125 14,125 13,124 12,124 12,123 12,122 12,121 13,120 13,119 14,118 14,114 15,113 15,112 16,110 16,109 16,107 17,106 17,105 17,103 17,102 17,101 17,100 17,98 17,97 17,96 17,95 18,94 18,93 17,92 17,91 16,90 17,89 17,88 18,87 18,86 18,85 17,85 16,84 16,83 16,82 16,81 17,80 17,79 17,78 17,77 16,76 16,75 15,75 14,75 14,74 11,72 11,71 11,70 11,69 11,68 11,67 10,66 10,62 10,61 11,60 16,54 17,54 18,54 18,53 20,52 21,52 22,52 23,51 24,51 24,50 24,49 24,48 21,46 21,45 20,45 19,43 19,42 19,38 19,37 19,36 20,35 20,34 21,34 21,33 21,32 21,31 21,30 22,30 23,28 24,27 24,26 23,25 23,24 23,23 23,22 23,21 24,19 24,18 25,18 25,17 26,16 27,15 29,15 30,14 31,14ZM70,64 69,65 68,65 67,65 64,65 63,65 62,66 61,67 60,67 59,67 58,67 58,68 57,68 57,69 56,70 55,72 55,73 55,74 55,75 55,76 56,77 56,81 56,82 56,83 56,84 56,85 56,86 57,87 58,87 59,86 61,84 61,83 61,78 61,77 62,76 64,74 65,74 66,73 67,73 68,72 70,72 71,72 73,70 73,69 73,66 72,65 72,64 71,64 70,64Z","site-44":"M40,12 41,12 42,12 43,12 44,13 45,13 46,14 47,15 48,16 49,17 49,18 50,18 50,19 51,19 52,20 53,20 53,21 53,22 54,22 60,28 61,28 62,28 65,28 66,28 67,28 68,28 69,29 70,29 70,30 72,30 73,31 74,31 74,30 76,29 77,28 78,28 78,27 79,27 80,26 81,26 82,25 83,25 84,25 86,24 87,23 88,23 90,23 90,22 91,22 92,21 93,21 94,21 95,21 96,21 98,21 98,22 99,22 99,23 99,26 99,27 98,28 98,29 98,30 98,31 97,32 97,34 96,36 96,37 95,38 95,39 95,40 94,41 94,42 93,42 93,43 92,44 92,45 91,46 89,48 88,49 87,49 86,50 86,52 85,53 85,54 84,54 84,55 85,56 85,57 86,58 86,59 86,60 85,61 84,62 84,63 84,64 85,65 86,65 87,65 88,65 89,66 90,67 91,67 92,66 93,66 94,65 95,65 96,64 97,64 98,63 99,63 100,62 102,60 103,59 103,58 104,58 104,57 105,57 106,56 107,56 108,56 109,56 110,56 110,57 111,58 111,59 112,60 112,61 112,62 112,63 111,63 110,63 108,61 107,60 106,61 105,62 105,63 105,64 104,65 104,66 105,66 105,67 106,68 107,69 108,69 109,70 110,71 111,71 112,70 113,69 114,68 114,69 115,69 115,70 115,73 115,74 114,74 114,75 113,75 112,75 111,76 110,75 109,75 108,74 106,72 105,72 102,72 101,72 100,72 98,73 96,73 95,74 94,74 93,75 92,76 91,77 90,78 89,79 88,80 87,80 86,81 84,81 83,82 82,82 77,82 76,82 75,83 75,84 75,85 76,86 77,87 77,88 78,89 79,90 79,91 80,92 80,97 79,98 77,100 77,101 77,102 77,103 78,104 79,104 80,104 81,104 82,102 83,102 84,101 85,101 86,101 87,100 88,100 89,100 98,100 101,100 102,100 104,101 105,101 106,101 107,102 110,104 110,105 110,106 110,109 110,110 111,110 112,111 113,112 114,112 115,114 116,115 116,119 116,120 116,121 118,122 118,123 118,124 116,125 115,125 114,126 113,126 112,127 111,127 110,127 109,127 108,128 107,127 106,127 105,127 104,128 102,128 101,128 100,128 90,129 89,129 88,129 79,129 49,129 48,129 47,129 46,128 37,128 36,128 35,128 31,128 30,127 29,127 27,127 26,127 26,126 25,126 22,126 21,125 20,125 19,124 18,124 18,123 18,122 19,122 19,121 20,120 20,116 20,115 20,114 21,114 21,113 22,112 23,111 24,111 25,111 26,111 27,110 28,109 27,108 26,107 25,107 24,106 23,105 22,105 21,105 20,104 19,104 15,100 15,99 15,98 14,98 14,97 13,96 13,95 12,94 12,93 12,92 12,91 11,90 11,89 11,88 11,87 12,86 13,84 13,83 13,82 13,81 14,80 15,79 15,78 15,77 16,77 18,76 19,74 20,73 19,72 19,71 19,70 20,70 20,69 21,68 22,67 22,68 23,68 24,68 25,68 26,68 27,67 28,67 29,66 30,66 31,67 32,67 33,66 34,66 34,65 35,65 37,65 38,65 38,66 37,67 37,68 38,69 38,70 38,71 39,72 40,71 41,69 42,68 46,64 46,63 45,62 44,61 43,61 42,60 41,59 40,59 39,59 39,58 38,57 36,54 35,54 35,53 35,52 35,51 35,50 34,50 34,48 33,47 33,46 34,46 35,46 36,45 36,44 36,43 36,40 36,39 36,38 35,38 35,37 35,35 34,34 34,26 35,25 35,24 35,23 35,22 36,21 36,20 36,19 36,18 37,18 37,17 37,16 38,15 38,14 39,14 40,12ZM57,98 56,99 55,99 54,99 53,100 52,100 52,101 51,102 50,102 50,103 49,103 48,104 47,104 46,105 46,106 47,107 48,108 49,108 50,108 51,108 52,108 53,108 58,108 58,107 59,107 60,106 60,105 60,102 60,101 60,100 58,98 57,98Z","site-45":"M64,16 65,16 66,16 70,16 71,16 72,16 73,17 74,17 76,20 77,21 77,22 77,24 77,25 78,26 78,30 78,31 79,32 79,33 80,34 81,35 82,35 84,35 85,35 86,37 87,38 88,39 89,39 90,39 90,38 91,38 91,37 91,36 92,35 92,34 93,34 93,33 94,32 95,32 96,32 97,32 98,33 99,34 99,35 98,36 98,37 97,38 97,39 96,40 96,41 95,42 94,43 94,44 95,45 95,46 94,46 94,47 95,48 95,49 96,50 96,51 96,53 96,54 96,55 96,56 96,57 96,58 96,59 96,60 96,61 95,62 95,63 94,64 92,66 91,66 90,67 88,68 87,68 86,68 84,68 83,69 82,69 82,70 81,70 81,71 81,72 80,73 80,75 81,76 81,77 81,78 82,78 83,79 83,80 83,81 84,82 86,84 87,85 87,86 88,87 91,91 92,92 92,97 92,98 92,99 92,102 93,103 93,104 96,106 96,107 97,107 98,107 98,108 99,108 101,110 102,111 103,111 104,111 106,112 108,114 108,115 108,119 109,120 109,121 110,122 111,122 111,123 110,124 109,125 108,125 107,125 106,126 105,126 104,127 103,127 101,127 100,127 99,127 98,128 90,128 89,128 88,128 79,128 78,128 77,129 76,129 75,129 66,129 50,129 49,129 48,128 39,128 36,128 35,128 34,128 29,128 28,127 27,127 26,127 24,127 23,127 22,126 19,126 18,126 18,125 17,125 16,125 14,124 13,123 13,122 14,122 15,120 16,119 16,115 16,114 18,112 19,111 20,111 20,110 20,109 20,108 19,107 19,106 18,105 18,104 18,102 18,101 17,100 17,99 18,98 19,97 20,96 20,95 21,94 21,93 22,92 23,91 24,91 25,91 26,90 26,89 27,89 31,89 32,89 33,90 34,90 35,90 36,91 38,93 39,93 40,93 40,92 40,91 40,90 39,89 38,89 38,88 38,87 38,86 39,86 39,85 39,83 39,82 40,80 40,79 44,76 45,76 46,76 47,77 48,77 49,76 50,76 50,75 50,74 51,74 51,73 51,71 51,70 50,70 49,68 48,67 48,66 48,65 48,64 48,62 49,62 49,61 49,59 50,58 51,57 51,56 51,55 51,54 51,53 51,52 51,51 50,51 50,50 49,50 48,50 47,50 46,49 45,49 43,48 42,48 41,46 40,44 40,43 40,42 40,41 39,40 39,39 39,38 40,37 39,36 39,35 39,34 38,34 38,33 37,32 37,31 37,30 38,29 38,28 38,27 38,26 39,26 39,25 40,24 40,23 41,23 42,23 42,22 43,22 44,21 45,21 46,22 47,22 48,21 50,19 51,19 52,18 53,18 54,17 62,17 63,17 64,16ZM62,99 61,99 60,100 59,100 58,102 57,102 57,103 56,104 56,105 56,106 56,107 57,107 58,108 59,108 60,108 61,108 62,108 63,108 66,108 67,108 68,108 69,108 70,108 71,108 72,108 73,107 73,106 73,105 72,104 72,103 71,102 69,100 68,99 67,99 66,99 62,99Z","site-46":"M56,14 56,13 57,13 63,13 64,13 65,14 66,14 70,14 71,14 72,13 73,13 74,13 75,14 77,14 78,15 79,15 80,16 81,17 81,18 82,18 83,19 83,20 83,23 83,24 83,25 84,26 83,26 83,27 83,28 83,30 83,31 83,32 84,32 85,32 88,32 89,33 90,33 90,34 91,34 92,35 92,36 92,37 92,38 92,39 92,40 92,41 92,42 92,43 93,43 94,44 98,44 99,44 100,44 101,45 102,45 103,47 104,48 104,49 104,50 104,51 105,52 105,53 106,54 107,54 116,54 118,54 119,54 120,53 121,53 122,54 123,54 123,55 124,56 124,64 123,65 123,66 122,66 122,67 122,76 122,97 122,98 123,98 123,99 123,106 124,107 124,108 125,108 126,109 127,109 127,110 127,112 127,113 128,114 128,115 128,119 129,120 129,121 130,122 131,122 131,123 131,124 130,124 130,125 128,125 127,126 126,126 126,127 125,127 124,127 123,127 122,127 122,128 116,128 115,128 114,128 109,128 108,129 107,129 106,129 96,129 95,130 94,130 86,130 62,130 61,130 60,129 59,129 50,129 48,129 47,129 46,129 46,128 42,128 41,128 40,128 39,128 35,128 34,127 33,127 30,127 29,127 28,126 26,126 26,125 25,125 24,124 23,123 24,122 25,121 25,120 25,114 26,113 27,113 28,112 29,111 30,111 31,111 32,110 34,110 35,109 35,108 35,107 34,106 33,106 33,105 32,105 31,105 30,104 29,103 28,103 27,102 24,99 24,98 23,98 23,97 22,96 22,95 21,94 21,93 20,91 20,90 19,89 19,88 19,87 19,82 19,81 19,80 20,79 20,78 20,77 21,76 21,75 21,74 22,74 23,73 24,73 25,75 26,76 26,78 27,78 29,80 29,81 29,82 30,82 30,83 31,83 33,83 34,83 34,84 35,84 36,84 37,84 38,84 38,83 39,82 39,81 39,80 40,79 40,78 42,77 42,76 41,75 38,72 38,71 38,70 38,69 37,68 36,67 36,66 35,66 35,65 35,64 35,63 36,62 37,61 37,60 38,59 39,58 39,57 40,56 42,55 42,54 43,54 43,53 43,51 43,50 42,50 41,49 40,48 38,48 37,48 36,47 36,46 36,45 37,44 37,43 38,42 38,41 37,40 36,39 35,39 35,38 35,37 36,36 37,34 38,34 39,33 40,32 40,31 40,30 38,29 38,28 38,27 40,26 41,26 42,25 43,24 43,23 44,22 44,21 45,20 46,20 47,20 48,19 49,19 51,17 52,16 53,16 54,14 55,14 56,14ZM90,67 89,68 88,68 88,69 88,70 88,78 88,86 88,87 88,88 89,89 90,89 99,89 102,89 103,89 104,88 109,88 110,88 112,86 112,85 112,76 112,70 112,69 111,68 110,67 109,67 108,68 106,69 106,70 106,75 106,76 105,77 104,78 104,79 104,84 103,85 102,85 98,85 97,85 97,84 96,83 96,79 96,78 95,77 95,76 94,75 94,74 94,70 93,69 92,67 91,67 90,67Z","site-47":"M53,15 54,15 59,15 60,15 61,15 62,16 63,16 64,16 66,16 67,16 68,16 69,16 70,16 71,16 72,16 73,17 74,17 74,18 75,18 76,19 78,20 78,21 78,22 79,23 79,24 79,27 79,28 80,29 80,30 80,39 80,40 80,41 80,42 79,42 79,43 76,46 75,47 74,47 74,48 73,48 72,49 71,49 68,52 68,53 68,54 68,55 69,56 70,56 71,56 73,55 74,55 74,54 75,54 75,53 76,52 78,50 78,49 79,49 80,49 82,48 83,48 84,48 86,48 87,48 88,48 90,46 90,45 91,44 91,43 92,42 93,42 94,41 95,41 96,40 100,40 101,41 102,41 103,42 104,42 105,43 107,45 107,46 108,46 108,47 109,48 109,49 109,50 110,50 110,52 111,53 111,54 111,62 111,63 111,64 110,65 110,66 110,67 109,68 109,70 108,71 108,72 107,73 107,74 106,75 106,76 105,77 104,78 103,79 103,80 101,82 100,83 100,84 101,85 102,86 103,86 104,86 105,85 106,85 109,85 110,85 111,84 117,84 118,84 119,84 121,84 122,84 122,85 122,91 122,94 123,95 123,96 123,98 122,99 121,100 118,100 117,100 116,100 114,100 114,101 113,101 112,101 110,101 109,101 108,102 107,102 105,102 104,102 103,103 102,104 101,105 101,106 101,107 101,108 102,109 103,110 104,110 105,109 106,109 107,109 108,110 109,110 110,110 111,111 112,111 113,111 114,111 115,112 116,112 117,113 117,114 118,115 117,116 117,117 117,118 118,119 118,120 119,121 120,122 121,123 120,124 120,125 119,125 118,125 118,126 117,126 116,127 115,127 114,127 113,127 112,127 111,128 108,128 107,128 106,128 102,128 102,129 101,129 100,129 91,129 90,129 89,129 88,130 87,130 78,130 58,130 57,130 56,129 55,129 46,129 44,129 43,129 42,129 42,128 38,128 37,128 36,128 35,128 32,128 31,127 30,127 26,127 25,126 24,126 23,125 22,125 21,124 20,123 21,122 22,120 23,120 23,119 23,115 23,114 24,114 24,113 25,112 26,111 27,111 28,110 30,108 30,107 30,106 29,106 28,105 27,104 26,104 26,103 25,103 24,103 23,102 21,100 21,99 20,98 19,97 19,95 18,94 18,87 18,86 19,86 19,85 19,84 20,83 20,82 21,82 21,81 24,78 25,77 26,77 27,76 28,76 30,75 32,75 33,74 34,74 34,73 35,73 36,72 37,72 38,71 38,70 38,69 38,68 37,67 36,66 36,65 36,62 36,61 36,60 36,54 37,54 37,53 38,52 39,51 39,50 40,50 41,48 41,47 41,46 40,46 39,44 39,43 38,42 37,41 36,40 36,39 35,38 35,35 35,34 34,34 34,33 34,32 34,31 35,30 38,28 38,27 38,26 39,25 45,18 46,18 47,17 48,17 49,17 50,16 51,16 53,15ZM98,45 97,45 97,46 96,46 96,48 97,49 97,50 99,52 100,53 100,56 100,57 100,58 101,58 101,59 102,60 103,61 103,62 103,63 103,64 102,65 102,66 102,67 103,67 104,68 105,67 106,66 106,65 106,64 107,63 107,62 107,54 106,53 106,51 105,50 105,49 104,48 104,47 102,46 102,45 101,45 100,45 99,44 98,44 98,45ZM33,78 32,79 31,79 30,80 28,82 27,84 27,85 27,86 27,87 27,88 27,89 28,90 30,92 31,92 32,92 33,92 36,88 36,87 36,86 36,85 35,84 35,83 35,82 36,82 36,81 35,80 35,79 34,78 33,78ZM53,96 52,96 51,97 50,97 50,98 47,100 47,101 47,102 46,102 44,104 44,105 44,106 44,107 45,107 46,108 47,107 48,107 49,107 52,107 53,107 54,106 54,105 55,105 55,104 55,103 56,102 56,101 55,100 55,99 55,98 55,97 55,96 54,96 53,96Z","site-48":"M49,14 50,13 52,13 53,13 54,14 54,15 55,15 56,16 58,18 59,18 60,19 62,19 63,20 64,20 65,21 66,21 66,22 67,22 70,22 71,21 72,20 73,20 74,19 75,18 76,18 77,17 78,17 79,17 80,17 81,17 82,18 82,20 83,21 83,22 83,24 83,25 83,26 83,27 83,28 83,32 83,33 84,34 85,35 85,36 85,38 86,39 87,40 87,41 87,42 88,42 88,43 87,44 87,45 87,46 87,47 86,48 85,49 85,50 86,51 87,52 88,51 89,51 90,51 91,50 92,51 93,51 94,50 94,49 95,49 96,49 97,49 98,48 99,47 100,47 101,46 102,46 103,45 104,45 106,45 107,46 108,46 110,46 111,47 112,47 113,48 114,48 114,47 115,47 116,47 117,46 118,46 119,46 120,47 122,48 122,49 122,50 122,52 122,53 121,54 120,54 119,55 118,55 117,56 115,56 114,56 111,59 111,60 110,61 108,62 108,63 107,63 106,64 105,65 103,65 102,66 100,66 99,66 98,65 97,65 96,65 95,65 94,64 93,64 92,65 91,65 90,66 89,67 88,68 87,70 87,71 87,72 87,73 87,74 88,74 88,75 88,76 88,78 89,79 89,80 89,82 90,82 91,83 92,83 93,83 94,83 94,82 96,80 97,79 98,78 98,79 99,79 100,79 100,78 101,78 101,76 102,76 103,76 103,77 104,78 106,80 108,81 109,83 109,84 109,87 109,88 109,89 109,90 110,91 109,92 109,93 109,94 108,94 108,95 106,97 105,98 105,99 104,100 103,101 102,102 102,103 103,104 104,105 105,105 106,105 107,106 109,108 109,109 110,110 112,111 113,112 114,112 114,113 115,114 115,115 115,116 115,117 115,118 115,119 116,120 118,122 118,123 118,124 117,125 115,125 114,126 113,126 112,127 111,127 110,127 109,127 108,128 102,128 101,128 100,128 96,128 95,129 94,129 85,129 82,129 81,130 80,130 71,130 65,130 64,130 63,129 62,129 54,129 48,129 47,129 46,129 46,128 42,128 41,128 40,128 33,127 32,127 31,127 30,127 29,127 28,126 26,126 26,125 25,125 24,124 24,123 24,122 25,121 25,120 25,115 25,114 26,114 28,112 29,111 30,111 31,111 32,110 33,110 34,109 39,104 39,103 40,102 39,102 39,101 40,99 40,98 40,96 41,95 41,94 42,94 42,93 43,93 44,92 46,90 47,90 47,89 47,87 47,86 46,86 46,85 45,85 43,85 42,85 42,86 41,86 40,86 39,86 38,87 37,87 36,86 35,85 34,85 33,85 32,86 30,86 30,87 29,87 28,88 25,90 25,91 23,91 22,91 21,92 20,92 19,92 18,92 17,92 16,93 15,93 14,92 14,91 14,89 14,88 15,87 15,86 16,85 16,84 17,83 19,82 21,82 22,81 23,81 24,82 25,82 26,82 27,82 28,81 30,81 30,80 31,80 31,79 32,78 32,77 32,76 32,75 32,74 33,73 33,72 33,71 34,70 39,65 40,64 41,63 42,63 43,62 44,61 44,60 44,59 44,58 42,57 41,56 38,56 37,56 37,55 37,54 37,53 36,53 35,52 34,52 33,52 32,51 33,50 34,49 34,48 33,47 32,46 31,46 30,46 29,46 29,45 29,44 32,41 32,40 32,39 30,38 30,37 32,36 33,35 34,35 34,34 35,34 35,33 35,32 34,31 33,30 34,29 35,29 37,28 38,28 39,27 40,27 41,26 41,25 41,24 41,23 42,23 43,23 44,22 45,21 45,20 46,19 46,18 47,18 47,17 47,16 48,15 48,14 49,14ZM69,96 68,96 67,97 66,97 66,98 64,100 63,100 62,101 61,101 60,102 58,102 58,103 56,104 56,105 56,106 57,107 58,107 58,108 66,108 67,108 73,108 74,108 75,108 78,108 79,107 80,107 80,106 80,105 80,104 79,103 78,103 77,103 76,102 73,99 73,98 72,98 72,97 71,96 70,96 69,96Z","site-49":"M56,14 57,13 58,13 63,13 64,13 65,14 66,14 66,15 67,15 68,16 69,16 70,17 72,19 73,20 73,21 73,22 74,22 74,23 75,24 75,25 75,27 75,28 76,29 76,30 77,30 78,30 78,31 79,31 80,31 81,32 82,32 83,34 84,35 84,36 84,37 84,38 85,39 85,40 85,41 85,42 85,43 85,44 84,46 83,48 83,49 83,50 83,51 84,52 84,53 86,54 86,55 86,56 86,57 86,58 86,59 85,60 85,61 84,62 82,62 82,63 80,63 79,64 79,65 79,66 80,67 81,67 82,67 83,67 84,66 85,65 86,65 86,64 87,64 88,63 89,63 90,62 91,61 92,61 93,61 94,60 95,59 96,59 97,58 98,57 99,57 100,57 101,58 102,59 102,60 103,61 103,62 102,62 101,62 100,64 99,64 99,65 99,66 99,70 98,71 98,72 97,73 97,74 96,74 96,75 96,76 96,77 95,78 92,81 91,81 90,82 89,83 88,83 87,83 86,83 85,84 83,84 82,84 81,85 81,86 82,87 86,91 86,92 87,93 87,94 88,95 88,96 88,97 88,98 88,99 87,100 87,101 87,102 88,103 90,106 92,106 93,107 94,107 94,108 96,110 97,110 98,110 98,111 99,111 100,111 101,111 102,111 103,112 104,112 106,114 106,115 106,119 106,120 107,121 109,123 109,124 108,125 107,125 106,126 105,126 104,127 102,127 101,128 100,128 99,128 98,128 90,129 89,129 82,129 81,130 80,130 71,130 48,130 47,130 46,129 38,129 37,128 33,128 32,128 31,128 30,128 26,128 25,127 24,127 23,127 22,127 21,126 20,126 19,125 18,125 17,124 17,123 17,122 18,122 19,121 19,120 19,116 19,115 19,114 20,114 20,113 21,113 22,112 23,111 24,111 26,111 26,110 27,110 28,110 29,110 30,109 30,108 31,108 31,107 31,106 30,105 30,104 30,103 31,102 30,101 29,100 28,99 27,98 25,96 25,95 24,94 24,93 24,92 23,90 23,89 23,88 23,87 24,86 24,85 26,84 26,83 26,82 27,82 27,81 28,80 29,80 30,78 31,78 35,78 36,78 37,77 39,75 39,74 40,74 40,73 40,72 40,70 41,69 42,68 44,66 45,66 46,65 47,64 48,64 49,63 49,62 48,61 48,60 47,60 46,59 45,59 45,58 43,56 43,55 43,54 44,53 44,52 45,50 46,49 46,48 46,46 45,45 45,44 46,43 46,42 47,42 48,40 48,39 48,38 47,38 46,37 45,37 44,37 43,36 41,36 40,36 39,36 38,35 37,35 36,35 35,34 34,33 33,32 26,26 26,25 25,24 25,23 24,22 24,21 25,20 25,19 27,18 27,17 28,17 29,17 30,16 32,15 33,15 34,15 41,15 42,15 43,16 44,16 46,17 47,17 48,18 49,18 50,19 51,20 52,20 53,22 54,22 55,22 56,21 55,20 55,19 55,18 54,18 54,17 54,16 54,15 55,14 56,14Z","site-50":"M43,17 44,16 46,16 47,17 48,17 50,17 50,18 51,19 52,19 56,19 57,19 58,18 58,19 59,19 60,19 61,19 62,19 62,20 63,20 64,19 65,19 66,18 67,17 68,17 69,16 70,16 71,17 72,17 73,17 74,18 75,19 76,20 77,21 77,22 77,23 78,24 78,25 78,26 79,27 79,28 80,29 80,30 81,31 81,32 81,33 81,34 80,35 80,38 80,39 79,40 79,41 79,42 78,42 78,43 78,44 79,45 79,46 79,47 79,48 79,49 80,50 81,51 82,51 82,50 83,49 84,49 90,49 91,49 92,50 93,50 94,51 95,51 95,52 96,53 97,54 97,55 98,56 98,58 99,58 99,59 99,62 99,63 98,64 98,66 97,67 96,67 95,67 94,68 93,68 92,69 91,69 90,70 90,71 90,75 90,76 91,77 91,78 92,78 92,80 92,81 92,82 94,83 94,85 95,86 96,86 96,87 97,87 98,86 98,85 99,85 99,83 100,82 101,81 101,80 102,80 102,79 103,79 104,78 105,78 112,78 113,78 114,79 115,80 116,80 116,81 116,82 116,83 116,84 117,84 118,85 119,85 119,86 120,86 120,87 120,88 120,89 121,90 121,91 121,94 121,95 122,96 122,97 122,102 121,103 121,104 121,106 121,107 120,109 120,110 120,111 120,112 122,114 123,114 123,115 122,116 122,117 122,118 123,118 123,120 124,121 125,122 125,123 125,124 124,125 123,125 122,125 121,126 119,126 118,127 116,127 115,127 114,127 114,128 108,128 107,128 106,128 100,128 99,129 98,129 89,129 86,129 85,130 84,130 75,130 53,130 52,130 51,129 50,129 42,129 36,129 35,129 34,129 34,128 28,128 27,128 26,128 22,128 21,127 20,127 19,127 16,127 15,127 14,126 12,126 11,126 10,125 9,125 8,124 8,123 8,122 8,121 9,120 9,119 9,115 9,114 10,114 12,112 12,111 13,110 13,109 13,108 13,107 14,106 15,105 15,104 15,103 14,102 14,101 14,100 15,99 15,98 16,98 16,97 16,96 16,95 16,94 16,93 16,92 18,90 19,90 19,89 18,88 16,86 16,85 16,84 16,83 16,82 17,81 17,80 17,79 17,78 17,77 17,76 17,75 18,74 21,72 21,71 21,70 21,69 20,68 20,66 21,66 21,65 21,64 21,62 21,61 22,60 22,58 23,58 23,57 23,56 24,55 25,54 26,54 26,53 27,53 28,52 29,52 31,50 31,49 32,49 33,49 34,49 35,48 35,47 35,46 34,46 34,44 33,43 33,42 33,41 33,40 32,38 33,36 33,34 34,34 34,33 35,32 37,30 37,29 37,28 37,27 36,26 37,25 37,24 37,22 38,22 38,21 39,20 39,19 40,18 41,18 42,17 43,17ZM73,67 72,67 70,68 68,70 67,71 67,72 67,74 66,74 65,75 65,76 66,77 66,78 67,79 69,81 69,82 70,83 71,84 71,86 72,88 72,89 72,90 73,91 73,92 75,94 76,94 77,93 78,93 78,92 80,91 80,90 80,89 81,88 81,87 81,86 81,84 81,83 82,82 83,81 84,80 84,78 84,77 84,76 84,70 84,69 83,68 82,68 82,67 81,67 80,67 74,67 73,67ZM81,104 80,104 79,104 75,104 74,105 73,106 73,107 74,108 76,109 77,109 78,109 79,109 80,109 82,108 83,108 84,108 85,107 86,107 88,108 89,108 95,108 96,108 97,107 97,106 96,105 96,104 95,104 94,104 92,104 91,104 90,104 89,104 88,105 87,105 86,105 85,104 84,104 82,104 81,104Z"});
  function studioSilhouette(id) {
    const path=STUDIO_CONTOURS[id];
    return path ? `<svg class="tool-silhouette studio-silhouette" viewBox="0 0 144 144" aria-hidden="true" focusable="false"><path fill="#747b77" fill-rule="evenodd" d="${path}"/></svg>` : '';
  }
  function toolSilhouette(type) {
    const studio=studioSilhouette(type);
    if(studio) return studio;
    if (Object.hasOwn(TOOL_SERIES_TWO,type)||Object.hasOwn(TOOL_SERIES_THREE,type)) return seriesTwoArt(type,true);
    const path = TOOL_SILHOUETTES[type];
    return path ? `<svg class="tool-silhouette" viewBox="0 0 144 144" aria-hidden="true" focusable="false"><path fill="#828282" d="${path}"/></svg>` : "";
  }

  function toolIcon(type, compact = false) {
    if(TOOL_STUDIO[type]?.art) return studioPortrait(type,TOOL_STUDIO[type],false,compact);
    if (Object.hasOwn(TOOL_SERIES_TWO,type)||Object.hasOwn(TOOL_SERIES_THREE,type)) return seriesTwoArt(type,false,compact);
    if(!TOOL_CHARACTER_TYPES.has(type)) return `<span class="tool-art-pending" aria-label="新角色準備中">?</span>`;
    return `<img class="tool-character ${compact?'compact':''}" src="assets/tool-characters/${type}.webp?v=1.0.111" alt="" aria-hidden="true" decoding="async">`;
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
    if(credit)credit.textContent=`可用扭蛋幣 ${coinDisplay(c.balance)} 枚`;
    const lifetime=$('[data-gacha-lifetime]');
    if(lifetime)lifetime.textContent=coinDisplay(gachaLifetimeCoins(c));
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

  function visibleProgressSummary(){
    const base=progressSummary();
    if(profile?.job!=='general'||!LIFE_LESSONS.length)return base;
    const stats=currentLifeLessons().map(lesson=>({lesson,stat:getLessonStat(lesson.id)}));
    const passed=stats.filter(x=>x.stat.passed).length;
    const sentenceStars=stats.reduce((n,x)=>n+x.stat.stars,0);
    const qs=visibleQuickCards();
    const quickDone=qs.filter(c=>(state.quickPhraseDone||[]).includes(c.id)).length;
    const generalVocabulary=showGeneralVocabulary()?generalVocabUnits.reduce((n,u)=>n+getVocabStat(u.unitId).stars,0):0;
    const vocabStars=base.vocabStars+generalVocabulary;
    return {...base,stats,passed,sentenceStars,vocabStars,stars:sentenceStars+vocabStars,coursePercent:Math.round(100*passed/stats.length),quickDone,quickTotal:qs.length,quickPercent:Math.round(100*quickDone/Math.max(1,qs.length))};
  }
  function visibleQuickCards(){
    const cards=allQuickCards.filter(c=>!c.generalOnly);
    if(profile?.job!=='general')return cards;
    if(generalAudience==='business'&&independentQuickCards.length)return independentQuickCards;
    return cards.filter(x=>['QUICK_PHRASES_MEAL_INVITE_01','QUICK_PHRASES_POINTING_LOCATION_01'].includes(x.id));
  }
  function generalProgressCard(mod,label,action,questions,right){
    const correct=new Set(right);
    const done=questions.filter(q=>correct.has(q.id)).length;
    const wrong=generalMistakeRows(mod).length;
    return `<article class="progress-module-card" data-general-progress="${mod}"><div class="module-head"><strong>${label}</strong></div><p>曾答對 ${done}/${questions.length} 題・待重練 ${wrong} 題</p><button class="button secondary small" type="button" data-action="${action}">打開${label}</button></article>`;
  }
  function renderProgress() {
    const s=visibleProgressSummary();
    const bookSpecs=(DATA.vocabularyLibrarySpec?.books||[]);
    main.innerHTML=`
      <div class="page progress-page">
        <section class="feature-hero progress-hero">
          <div class="progress-hero-row"><div><h1>學習進度</h1></div><div class="big-progress-ring" style="--p:${s.coursePercent}"><strong>${s.coursePercent}%</strong><span>主要課程</span></div></div>
        </section>
        <section class="progress-summary-grid">
          <div class="progress-summary-card"><span>★</span><strong>${s.stars}</strong><small>星星總數</small></div>
          <div class="progress-summary-card"><span>文</span><strong>★ ${s.sentenceStars}</strong><small>文章・情境課程</small></div>
          <div class="progress-summary-card"><span>字</span><strong>★ ${s.vocabStars}</strong><small>${showGeneralVocabulary()?'日常・共用單字':'3種單字集'}</small></div>
          <div class="progress-summary-card"><span>↻</span><strong>${reviewCount()}</strong><small>待複習</small></div>
        </section>

        <section class="progress-section">
          <div class="section-heading compact"><div><h2>單字集</h2></div></div>
          ${showGeneralVocabulary()?`<div class="progress-module-grid"><article class="progress-module-card"><div class="module-head"><div><strong>一般會話・日常單字</strong><small>已通過 ${generalVocabUnits.filter(u=>getVocabStat(u.unitId).passed).length}/${generalVocabUnits.length} 單元 ・ ★ ${generalVocabUnits.reduce((n,u)=>n+getVocabStat(u.unitId).stars,0)}</small></div></div><button class="button secondary small" type="button" data-action="open-vocab-library" data-book="VOCAB_GENERAL">打開一般日常單字</button></article></div>`:''}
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
            ${canUseGeneralGrammar()?generalProgressCard('grammar','生活文法・助詞','gg-open',generalGrammarQuestions(),generalGrammarState('correct')):''}
            ${canUseGeneralReading()?generalProgressCard('reading','生活讀音','gr-open',generalReadingQuestions(),generalReadingState('correct')):''}
            <article class="progress-module-card"><div class="module-head"><strong>${canUseGeneralGrammar()?'共用文法指南':'文法小提醒'}</strong><span class="status-pill ${s.grammarPercent===100?'passed':'studying'}">${s.grammarPassed}/${s.grammarTotal}</span></div><div class="module-number">${s.grammarPercent}%</div>${progressBar(s.grammarPercent)}<button class="button secondary small" type="button" data-action="open-grammar-guide">查看文法</button></article>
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
    const speechText=typeof e.jaSpeech==='string'&&e.jaSpeech.trim()?e.jaSpeech:e.ja;
    const isWisdom=e.id.startsWith('wisdom-');
    const title=isWisdom?'給今天的一句話':e.id.startsWith('tools-')?'新的收藏':'給你的一句話';
    return `<aside class="cheers-card ${isHome?'':'compact'}" aria-label="學習陪伴" data-cheer-id="${escapeHTML(e.id)}"><div class="cheers-label"><span>${title}</span>${isHome?'<button type="button" class="cheers-toggle" data-action="cheer-toggle">隱藏</button>':''}</div><p class="cheers-message">${escapeHTML(e.zh)}</p><details><summary>日語・發音</summary><p class="cheers-ja" lang="ja">${escapeHTML(e.ja)}</p><div class="cheers-controls"><button type="button" data-action="speak-application" data-text="${escapeHTML(speechText)}">🔊 日語</button><button type="button" data-action="speak-application" data-slow="1" data-text="${escapeHTML(speechText)}">慢速</button></div></details>${isHome?'<div class="cheers-controls"><button type="button" data-action="cheer-next">換一句</button></div>':''}</aside>`;
  }
  function cheerResult(session,score,total){return cheers&&!cheers.hidden?cheerHTML(cheers.result(session,score,total)):'';}

  function preferredCharacterCollection(gender) {
    return gender === "male" ? "tools" : "animals";
  }

  function renderHome() {
    const lifeHome=profile?.job==='general'&&LIFE_LESSONS.length>0;
    const learnerLessons=lifeHome?currentLifeLessons():DATA.lessons;
    const lessonStats = learnerLessons.map(lesson => ({ lesson, stat: getLessonStat(lesson.id) }));
    const passed = lessonStats.filter(x => x.stat.passed).length;
    const sentenceStars = lessonStats.reduce((sum, x) => sum + x.stat.stars, 0);
    const homeProgress = visibleProgressSummary();
    const {vocabStars,stars} = homeProgress;
    const studied = new Set(lessonStats.flatMap(x => x.stat.studied)).size;
    const catalogKey=lifeHome?'daily':'original';
    const activeLesson = learnerLessons.find(l=>l.id===state.lessonResume[catalogKey])||learnerLessons.find(l=>l.id===state.activeLesson)||learnerLessons.find(l=>{const p=getLessonStat(l.id);return p.studied.length||p.lastIndex>0;})||learnerLessons[0];
    const activeStat = getLessonStat(activeLesson.id);
    const continueIndex = Math.min(activeStat.lastIndex || 0, activeLesson.items.length - 1);
    const hasLessonHistory = lessonStats.some(({stat}) => stat.studied.length || stat.lastIndex > 0 || stat.sessionBest.some(score => score > 0));
    const beginnerLesson = (!profile || profile.level === 'basic') ? lessonMap.get('LF1') : null;
    const homeCareer=profile && CAREERS[profile.job];
    const homeLevel=profile?.level||'basic';
    const generalHome=profile?.job==='general';
    const tailoredHome=!!homeCareer && (generalHome||homeLevel!=='basic');
    const kana = { rowsDone:homeProgress.kanaRowsDone, rowsTotal:homeProgress.kanaRowsTotal, charDone:homeProgress.kanaDone, charTotal:homeProgress.kanaTotal };
    const firstKanaRecommended=homeLevel==='basic'&&!hasLessonHistory&&!homeProgress.kanaLearningDone&&!kana.rowsDone&&!kana.charDone;
    const conversationStart=appearance=>generalHome ? `<button class="button ${appearance}" type="button" data-action="career-from-home" data-tab="general-path">從一般會話開始</button>` : beginnerLesson ? `<button class="button ${appearance}" type="button" data-action="continue-study" data-lesson="${beginnerLesson.id}" data-index="${Math.min(getLessonStat(beginnerLesson.id).lastIndex || 0, beginnerLesson.items.length - 1)}">從日語短句開始</button>` : '';
    const toolbox = toolCollectionSummary();
    const showToolCharacters = preferredCharacterCollection(profile?.gender) === "tools";
    const lessonItemTotal = learnerLessons.reduce((total, lesson) => total + lesson.items.length, 0);
    const homeVocabUnits=showGeneralVocabulary()?generalVocabUnits:lifeHome?vocabUnits.filter(unit=>unit.bookId==='VOCAB_DAILY'):vocabUnits;
    const vocabItemTotal = homeVocabUnits.reduce((total, unit) => total + (unit.items || []).length, 0);
    const workUnits = vocabUnits.filter(unit => unit.bookId === 'VOCAB_WORK');
    const workItemTotal = workUnits.reduce((total, unit) => total + (unit.items || []).length, 0);
    const quickCards=visibleQuickCards(), quickPhraseTotal = quickCards.reduce((total, card) => total + card.items.length, 0);

    main.innerHTML = `
      <div class="page home-page">
        <section class="hero japanese-editorial-hero"><img class="navi-hero-photo" src="assets/japan-fuji.jpg?v=1.0.111" alt="河口湖與富士山的秋景" fetchpriority="high"><div class="navi-hero-shade" aria-hidden="true"></div>
          <div class="japanese-hero-copy"><span class="navi-hero-label">台灣人的日語學習</span>

            <h1>生活與工作日語</h1>
            <p class="hero-copy">從點餐、購物到工作現場，練習常用的日語。</p>
          </div>
        </section>
        <section class="ctfe-home-start" aria-label="開始學習">
          <div class="ctfe-home-photo-note"><a class="navi-photo-credit" href="https://commons.wikimedia.org/wiki/File:Lake_Kawaguchiko_and_Mount_Fuji_at_sunset_during_the_Momijigari_period.jpg" target="_blank" rel="noopener noreferrer">Photo: Moyan Brenn · CC BY 2.0</a></div>
          <div class="ctfe-home-start-inner">
            <div class="hero-actions hero-learning-actions">
              ${firstKanaRecommended?'<button class="button primary hero-kana-start hero-first-kana" type="button" data-route="writing">從「あいうえお」開始學假名</button>':conversationStart('primary hero-kana-start')}
              <div class="hero-learning-choices" aria-label="選擇學習方式">
                <button class="button secondary" type="button" data-action="open-vocab-library" ${profile?'data-book="VOCAB_STARTER"':''}>從單字開始</button>
                <button class="button secondary" type="button" data-action="jump-to-lessons">${lifeHome?'生活會話教材':tailoredHome?'原有情境教材':'從情境會話開始'}</button>
                ${firstKanaRecommended?conversationStart('secondary'):'<button class="button secondary" type="button" data-route="writing">練習假名</button>'}
              </div>
              ${hasLessonHistory ? `<button class="button secondary hero-resume" type="button" data-action="continue-study" data-lesson="${activeLesson.id}" data-index="${continueIndex}">${lifeHome?'繼續上次的生活會話':'繼續上次的課程'}</button>` : ''}
            </div>
            <div class="japanese-hero-status" aria-label="目前學習狀態"><b class="editorial-kana" aria-hidden="true">あ</b><span>學習進度</span><strong>${Math.round(passed*100/Math.max(1,learnerLessons.length))}%</strong><small>${passed} / ${learnerLessons.length} 課合格</small></div>
          </div>
        </section>

        ${homeCheer()}
        ${careerProfileHTML()}
        <section class="navi-quick-strip" aria-label="我的學習">
          <button type="button" data-route="progress"><span class="navi-quick-icon" aria-hidden="true">★</span><span><strong>學習進度</strong><small>${homeProgress.coursePercent}% · ${stars} 顆星</small></span><b aria-hidden="true">›</b></button>
          ${showToolCharacters ? `<button type="button" data-action="open-toolbox" aria-haspopup="dialog" aria-controls="toolboxModal"><span class="navi-quick-icon" aria-hidden="true">${toolIcon('toolbox',true)}</span><span><strong>工具怪獸圖鑑</strong><small data-gacha-quick>${toolbox.unlocked.length} / ${toolbox.total} 件 · 扭蛋幣 ${coinDisplay(toolbox.balance)} 枚</small><small data-gacha-next>${gachaHomeGoal(toolbox)}</small></span><b aria-hidden="true">›</b></button>` : `<button class="character-quick-link" type="button" data-route="animals"><span class="navi-quick-icon" aria-hidden="true">圖</span><span><strong>動物扭蛋・圖鑑</strong><small>已收藏 ${normalizeAnimalRewards(state.animalRewards).unlocked.length} 隻・扭蛋幣 ${coinDisplay(toolbox.balance)} 枚</small></span><b aria-hidden="true">›</b></button>`}
        </section>

        <section class="particle-home-entry" aria-label="日語助詞專區"><button type="button" class="special-card" ${canUseGeneralGrammar()?'data-action="gg-open"':'data-route="particles"'}><div class="special-card-icon">助</div><div><strong>${canUseGeneralGrammar()?'生活文法・助詞':'日語助詞專區'}</strong><span>${canUseGeneralGrammar()?generalGrammar.length+' 個生活主題・'+generalGrammarQuestions().length+' 題情境練習':'に・と・の・で｜15 個助詞・比較・填空練習'}</span></div><b>›</b></button></section>

        <section class="learning-concept-grid" aria-label="日語學習內容">
          <button type="button" class="learning-concept-card" data-action="jump-to-lessons">
            <span>01</span><strong>${lifeHome?'生活會話教材':tailoredHome?'原有情境教材':'情境會話'}</strong><small>${learnerLessons.length} 課・${lessonItemTotal.toLocaleString()} 項</small><b>${lifeHome?'日常、買東西、搭車與聊天':'生活、旅行、購物、工作'} →</b>
          </button>
          <button type="button" class="learning-concept-card" data-action="open-vocab-library" ${lifeHome?`data-book="${dailyVocabularyBook()}"`:''}>
            <span>02</span><strong>${lifeHome?'日常單字':'常用單字'}</strong><small>${homeVocabUnits.length} 單元・${vocabItemTotal.toLocaleString()} 字</small><b>${lifeHome?'吃飯、購物、出門':'漢字、生活與工作用語'} →</b>
          </button>
          <button type="button" class="learning-concept-card" data-action="open-quick-japanese">
            <span>03</span><strong>一句日語</strong><small>${quickCards.length} 情境・${quickPhraseTotal} 句</small><b>${lifeHome?(generalAudience==='business'?'在咖啡店開口・約碰面':'日常指物與約吃飯'):'問路、點餐、工作應對'} →</b>
          </button>
          <button type="button" class="learning-concept-card" data-action="career-from-home" data-tab="phrases">
            <span>04</span><strong>${profile?courseTitle(homeCareer): "職業日語"}</strong><small>${profile?`${CAREER_FLOOR_LABEL(homeLevel)}・${careerCountText(homeCareer,homeLevel)}`:'依職業與程度學習・測驗'}</small><b>${profile?courseDesc(homeCareer):"選擇職業"} →</b>
          </button>
        </section>

        ${tailoredHome?`<section class="learning-method" aria-labelledby="learningMethodTitle">
          <div class="learning-method-head"><div><span>依您設定的日語程度</span><h2 id="learningMethodTitle">${escapeHTML(courseTitle(homeCareer))}｜${CAREER_FLOOR_LABEL(homeLevel)}</h2></div></div>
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
            <p>還不會讀假名？先從「あ」開始，順著學下去。已經會讀，也可以直接練會話。</p>
            <div class="kana-first-meta"><span>基本假名 <strong>${kana.rowsDone}/${kana.rowsTotal} 行</strong></span><span>進階讀音 <strong>${homeProgress.kanaNextDone}/${homeProgress.kanaNextTotal} 組</strong></span><span>已練習 <strong>${kana.charDone}/${kana.charTotal} 字</strong></span></div>
          </div>
          <button class="button primary kana-first-action" type="button" data-route="writing">${kana.rowsDone || kana.charDone ? '繼續練習' : '開始練習'} →</button>
        </section>

        <section class="stats-grid" aria-label="學習進度">
          <div class="stat-card"><div class="stat-label">已學項目</div><div class="stat-value">${studied}<small>/ ${lessonItemTotal}</small></div></div>
          <div class="stat-card"><div class="stat-label">合格課程</div><div class="stat-value">${passed}<small>/ ${learnerLessons.length}</small></div></div>
          <div class="stat-card"><div class="stat-label">星星總數</div><div class="stat-value">${stars}<small>文 ${sentenceStars}・字 ${vocabStars}</small></div></div>
          <div class="stat-card"><div class="stat-label">待復習</div><div class="stat-value">${reviewCount()}<small>項</small></div></div>
        </section>

        <section class="home-progress-card" aria-label="我的學習進度">
          <button type="button" class="home-progress-button" data-route="progress"><div><span>我的學習進度</span><strong>${homeProgress.coursePercent}%</strong><small>文章・情境 ★${homeProgress.sentenceStars} ／ 單字集 ★${homeProgress.vocabStars} ／ 總計 ★${homeProgress.stars}</small></div><div class="mini-progress-wrap">${progressBar(homeProgress.coursePercent)}<b>查看詳細 ›</b></div></button>
        </section>

        <section class="special-card-grid" aria-label="學習指南與一句日語">

          <button type="button" class="special-card" data-action="open-vocab-library" ${lifeHome?'data-book="VOCAB_STARTER"':''}>
            <div class="special-card-icon">字</div><div>${lifeHome?`<strong>初級日語・場面補充</strong><span>先練五個日常情境。補充單字按需要查。</span>`:`<strong>3 種單字集</strong><span>聽起來很像・簡單生活・實用工作，共${vocabUnits.reduce((n,unit)=>n+(unit.items||[]).length,0).toLocaleString()}個單字</span>`}</div><b>›</b>
          </button>
          <button type="button" class="special-card" data-route="dictionary">
            <div class="special-card-icon">辞</div><div><strong>${showGeneralVocabulary()?'共用辭典・查單字':'日語辭典・搜尋'}</strong><span>${DICTIONARY.length.toLocaleString()} 個詞條</span></div><b>›</b>
          </button>
          <button type="button" class="special-card" data-action="open-word-goal">
            <div class="special-card-icon">◎</div><div><strong>學會多少，就能開始說日語？</strong><span>單字量參考</span></div><b>›</b>
          </button>
          <button type="button" class="special-card" data-action="open-quick-japanese">
            <div class="special-card-icon">短</div><div><strong>一句日語集</strong><span>${quickCards.length} 個情境・${quickPhraseTotal} 句</span></div><b>›</b>
          </button>
          <button type="button" class="special-card" data-action="${canUseGeneralGrammar()?'gg-open':'open-grammar-guide'}">
            <div class="special-card-icon">文</div><div><strong>${canUseGeneralGrammar()?'一般會話・生活文法':'文法指南'}</strong><span>${canUseGeneralGrammar()?'情境比較・練習・原有文法指南':DATA.grammarRules.length+' 個重點'}</span></div><b>›</b>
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
        ${showToolCharacters?`<section class="ctfe-latest-tool" aria-labelledby="ctfeLatestToolTitle">${latestToolCardHTML()}</section>`:''}

        ${window.RadioUI?.homeCardMarkup?.() || `<section class="radio-home-card" data-radio-home aria-labelledby="radioHomeTitle"><div class="radio-home-heading"><div class="radio-home-symbol" aria-hidden="true"><span>ON</span><b>♫</b></div><div class="radio-home-title"><span>JAPANESE RADIO · 日語廣播</span><h2 id="radioHomeTitle">線上廣播 <small>Radio</small></h2><p>日本流行音樂、爵士樂與日語新聞。</p></div><button type="button" class="radio-home-play" data-radio-action="toggle"><span aria-hidden="true">▶</span><b>播放電台</b></button></div></section>`}
      </div>`;
    window.CTFEHomePhotos?.mount(main.querySelector('.japanese-editorial-hero'));
  }

  function openGeneralLessonLibrary(trigger,everyday=profile?.job==='general'){
    generalLessonsReturnFocus=trigger;
    lessonLibraryEveryday=Boolean(everyday&&LIFE_LESSONS.length);
    const lessons=lessonLibraryEveryday?currentLifeLessons():DATA.lessons;
    const libraryTitle=lessonLibraryEveryday?'生活會話教材':'原有情境教材';
    modalRoot.innerHTML=`<div class="modal-backdrop" data-action="close-modal">
      <section id="generalLessonLibrary" class="modal wide-modal" role="dialog" aria-modal="true" aria-labelledby="generalLessonTitle" data-modal-panel>
        <header class="modal-header"><h2 id="generalLessonTitle" tabindex="-1">${libraryTitle}</h2><button class="modal-close" type="button" data-action="close-modal" aria-label="關閉${libraryTitle}">×</button></header>
        <div class="modal-body"><p>${lessonLibraryEveryday?'五句一組，先學會開口。跟朋友用自然的短句；在店家、車站或初次見面，用簡短、有禮貌的說法。':'保留既有的生活、工作與設備情境，可依需求選讀。'}</p>
          ${studyList('lessons-modal',lessons,l=>renderLessonCard(l,getLessonStat(l.id),{showCompletion:true}),'lesson-grid')}
          ${lessonLibraryEveryday&&generalAudience==='business'&&originalGeneralLifeLessons.length?'<details><summary>原有共用教材與進度</summary><div class="lesson-grid">'+originalGeneralLifeLessons.map(l=>renderLessonCard(l,getLessonStat(l.id),{showCompletion:true})).join('')+'</div></details>':''}</div>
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
      <div class="ctfe-festival-art ctfe-festival-studio" aria-hidden="true"><span class="ctfe-festival-portrait"><img class="ctfe-festival-figure" src="assets/festival-studio/${gift.id}.webp?v=1.0.111" alt="" width="512" height="512" decoding="async" loading="${isNew?'eager':'lazy'}"><span class="ctfe-maker-plaque">${escapeHTML(FESTIVAL_MAKERS[gift.id])}</span></span></div>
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
    return `<button class="ctfe-secret-coin" type="button" data-action="claim-hidden-coin" data-coin="${id}" aria-label="拾取隱藏扭蛋幣" title="拾取隱藏扭蛋幣">${coinTokenMarkup()}</button>`;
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
            `<li class="workshop-locked" aria-label="尚未收集">${studioSilhouette(t.id)||WORKSHOP.art(t,true)}</li>`).join('')}</ul></section>`;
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
              placeholder="${showGeneralVocabulary()?'搜尋：預約、電車、忘れ物…':'搜尋：ポンプ、馬達、しゅうり、chain…'}"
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
              <div class="career-item-head"><div class="dictionary-jp">${learnerText(entry)}</div>${careerWordAudio(entry)}</div>
              <div class="dictionary-reading">${escapeHTML(entry.kana || '')}${state.settings.showRomajiHelp&&entry.romaji ? ` · ${escapeHTML(entry.romaji)}` : ''}</div>
              ${renderZhuyinCue(entry,true)}
            </div>

          </div>
          <div class="dictionary-zh">${escapeHTML(entry.zh_tw || '')}</div>
          ${wordUsage(entry)}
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
    const currentCatalog=!DATA.lessons.some(l=>l.id===lesson.id)||(profile?.job==='general'&&LIFE_IDS.has(lesson.id))?'daily':'original';
    state.lessonResume[currentCatalog]=lesson.id;
    saveState();
    const studied = stat.studied.includes(item.id);
    const isLast = index === lesson.items.length - 1;
    const sessionIndex = Math.floor(index / 5);
    const positionInSession = index % 5;
    const isSessionEnd = positionInSession === 4 || isLast;
    const shortSentenceFirst = lesson.id === 'LF1' || LIFE_IDS.has(lesson.id);

    const forward=isSessionEnd?'進行5題確認':shortSentenceFirst?'下一個短句 →':'下一個單字 →';
    const studyNav=inlineStudyPager('study',index,lesson.items.length,
      `data-lesson="${escapeHTML(lesson.id)}" data-index="${index}"`,forward,'教材上方',true);

    const termPanel = `<div class="term-panel">
            <div class="term-index">${escapeHTML(item.pos)} · ${escapeHTML(item.level==='入門'?'初級':item.level)} ${roleBadge(item)}</div>
            <div class="career-item-head"><div class="term-jp">${renderRuby(item.jp, item.reading)}</div>${careerWordAudio(item)}</div>
            ${state.settings.showReading ? `<div class="term-reading">${escapeHTML(item.reading)}</div>` : ''}
            ${renderZhuyinCue(item)}
            ${state.settings.showChinese ? `<div class="term-zh">${escapeHTML(item.zh)}</div>` : ''}
            ${state.settings.showRomajiHelp ? `<div class="term-romaji">${escapeHTML(item.romaji)}</div>` : ''}
            ${item.casual ? `<div class="term-casual">日常口語：<strong>${escapeHTML(item.casual)}</strong></div>` : ''}
            ${wordUsage(item)}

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

        ${studyNav}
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

        ${isSessionEnd ? `<section class="study-footer-cta"><h3>第 ${sessionIndex + 1} 組的 5 個項目已學完</h3><p>${LIFE_IDS.has(lesson.id)?'想確認就做 5 題；也可以先學下一組。':'接著用5題確認；答對4題，這一組就算合格。'}</p><button class="button success block" type="button" data-action="start-quiz" data-lesson="${lesson.id}" data-session="${sessionIndex}" >開始5題確認</button>${LIFE_IDS.has(lesson.id)&&!isLast?`<button type="button" class="button secondary block" data-action="continue-study" data-lesson="${lesson.id}" data-index="${index+1}">先學下一組</button>`:''}</section>` : ''}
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
      const usage=wordUsage(t);
      return rows.length||usage ? `<details class="application-token"><summary>${label}</summary><dl class="token-readings">${rows.map(([kind,value,lang])=>`<div><dt>${kind}</dt><dd lang="${lang}" class="${kind==='注音近似'?'ctfe-zh-sounds':''}">${kind==='注音近似'?cueSymbols(value):escapeHTML(value)}</dd></div>`).join('')}</dl>${usage?careerWordAudio(t):''}${usage}</details>` : `<div class="application-token token-no-details"><div>${label}</div></div>`;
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
      <div class="modal-backdrop grammar-backdrop ctfe-grammar-backdrop" data-action="close-modal">
        <section class="modal grammar-point-sheet" role="dialog" aria-modal="true" data-modal-panel>
          <header class="modal-header"><div><div class="grammar-sheet-kicker">文法小提醒</div><h2>這裡怎麼用？</h2></div><button class="modal-close" type="button" data-action="close-modal">×</button></header>
          <div class="modal-body">
            ${sourceText ? `<div class="grammar-source-sentence">${knownLearnerText(sourceText)}</div>` : ''}
            <section class="grammar-point-card"><strong>${escapeHTML(g.titleZh)}</strong><p>${escapeHTML(g.easyZh)}</p>${g.tipZh ? `<small>${escapeHTML(g.tipZh)}</small>` : ''}</section>
            <section class="grammar-point-example"><span>例句</span><b>${learnerText(grammarExampleEntry(g),true)}</b><p>${escapeHTML(g.exampleZh || '')}</p>${applicationAudio(g.exampleJp)}${renderApplicationBreakdown(g.exampleJp)}</section>
            ${renderApplicationExamples(g.id)}
            <section class="grammar-practice-actions"><div><strong>${grammarStat.passed ? '✓ 已通過' : '理解後馬上確認'}</strong><small>練習最高 ${grammarStat.practiceBest}%・測驗最高 ${grammarStat.testBest}%</small></div><div class="result-actions"><button class="button secondary small" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(g.id)}" data-mode="practice">3題練習</button><button class="button primary small" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(g.id)}" data-mode="test">測驗</button></div></section>
            <button class="button secondary block" type="button" data-action="open-grammar-guide">查看全部 ${DATA.grammarRules.length} 個文法重點</button>
          </div>
        </section>
      </div>`;
    document.body.style.overflow = 'hidden';
  }

  function openQuickJapaneseModal() {
    const cards = visibleQuickCards();
    const oldQuick=profile?.job==='general'&&generalAudience==='business'?allQuickCards.filter(c=>['QUICK_PHRASES_MEAL_INVITE_01','QUICK_PHRASES_POINTING_LOCATION_01'].includes(c.id)):[];
    const quickCardButtons=xs=>xs.map((c,i)=>`<button type="button" class="quick-hub-card" data-action="open-quick-card" data-card="${escapeHTML(c.id)}"><span>${i+1}</span><div><strong>${escapeHTML(c.titleZh)}</strong><small>${c.items.length} 句・${escapeHTML(c.level)}</small></div><b>›</b></button>`).join('');
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal"><section class="modal wide-modal" role="dialog" aria-modal="true" data-modal-panel>
        <header class="modal-header"><h2>一句日語集</h2><button class="modal-close" type="button" data-action="close-modal">×</button></header>
        <div class="modal-body">
          <p class="guide-lead">選擇想練的情境。</p>
          <div class="quick-card-hub">${quickCardButtons(cards)}</div>
          ${oldQuick.length?`<details class="application-details"><summary>複習原有的兩個情境</summary><div class="quick-card-hub">${quickCardButtons(oldQuick)}</div></details>`:''}
        </div></section></div>`;
    document.body.style.overflow = 'hidden';
  }

  function openQuickPhraseCard(cardId, hitId, searchQuery='') {
    const card = allQuickCards.find(c => c.id === cardId);
    if (!card||(independentQuickCards.includes(card)&&!generalBusiness())) return;
    const hearFirst = ['QUICK_PHRASES_WORK_COMMANDS_01'].includes(card.id);
    const quickStat = getQuickPhraseStat(card.id);
    const hitIndex=hitId?card.items.findIndex(i=>i.id===hitId):-1;
    if(hitIndex>=0)listPositions.set('phrase:'+card.id,Math.floor(hitIndex/CTFE_PAGE_SIZE));
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal"><section class="modal wide-modal" role="dialog" aria-modal="true" data-modal-panel>
        <header class="modal-header"><button class="back-button modal-back" type="button" ${searchQuery?`data-action="general-return-search" data-query="${escapeHTML(searchQuery)}" aria-label="回到搜尋結果"`:'data-action="open-quick-japanese" aria-label="回到一句日語集"'}>←</button><h2>${escapeHTML(card.titleZh)}</h2><button class="modal-close" type="button" data-action="close-modal">×</button></header>
        <div class="modal-body">
          <div class="quick-card-completion"><div><strong>${quickStat.passed?'✓ 已通過這張卡':'學完20句後進行小測驗'}</strong><small>20 題答對 16 題即可完成。最高 ${quickStat.best}% ${quickStat.stars ? `・${'★'.repeat(quickStat.stars)}` : ''}</small></div><button type="button" class="button ${quickStat.passed?'soft':'primary'} small" data-action="start-quick-quiz" data-card="${escapeHTML(card.id)}">${quickStat.passed?'再測一次':'開始20題小測驗'}</button></div>
          ${studyList('phrase:'+cardId,card.items,(x,i)=>`
          <article class="quick-phrase-detail" ${x.id===hitId?'data-search-match tabindex="-1"':''}>
            <div class="quick-num">${i+1}</div>
            <div class="quick-main"><div class="quick-role">${hearFirst ? '你可能會聽到' : '你會說'}</div><strong>${learnerText(x)}</strong>${state.settings.showReading||state.settings.showRomajiHelp?`<div class="quick-reading">${state.settings.showReading?escapeHTML(x.reading):''}${state.settings.showReading&&state.settings.showRomajiHelp?' · ':''}${state.settings.showRomajiHelp?escapeHTML(x.romaji):''}</div>`:''}${renderZhuyinCue(x)}${state.settings.showChinese?`<div class="quick-zh">${escapeHTML(x.zh)}</div>`:''}${renderGrammarPointTrigger(x.jp)}
            <div class="quick-reply"><span>${hearFirst ? '你可以回答' : '對方可能回答'}</span><b>${learnerText({jp:x.replyJp,reading:x.replyReading,romaji:x.replyRomaji},true)}</b>${state.settings.showChinese?`<small>${escapeHTML(x.replyZh)}</small>`:''}${applicationAudio(x.replyJp)}</div></div>
            <button type="button" class="round-button" data-action="speak-static" data-text="${escapeHTML(x.jp)}" aria-label="播放日語">🔊</button>
          </article>`,'quick-phrase-detail-list',true)}</div>
      </section></div>`;
    document.body.style.overflow = 'hidden';
    const hit=modalRoot.querySelector('[data-search-match]');
    hit?.focus();
    hit?.scrollIntoView({block:'center',behavior:'instant'});
  }

  function buildQuickPhraseQuiz(card) {
    const items=shuffle(card.items||[]);
    const modes=shuffle([...Array(5).fill('meaning'),...Array(5).fill('japanese'),...Array(5).fill('reply'),...Array(5).fill('listening')]);
    const replies=items.map(x=>({jp:x.replyJp,reading:x.replyReading,zh:x.replyZh}));
    return items.map((item,index)=>{
      if(card.generalOnly&&item.practice)return {itemId:item.id,type:'context-japanese',prompt:item.practice.context,answer:item.jp,options:shuffle(item.practice.options),note:item.practice.note,selected:null};
      const mode=modes[index]||'meaning';
      if(mode==='reply'&&item.replyJp&&item.replyZh){
        const e={jp:item.replyJp,reading:item.replyReading,zh:item.replyZh};
        const options=quizMeaningOptions(replies,e,x=>x.zh,x=>x.jp,true);
        if(options.length===4)return {itemId:item.id,type:'reply-listening',entry:e,prompt:item.jp,answer:e.zh,options,selected:null};
      }
      const type=mode==='listening'||visibleTranslationMatch(item.jp,item.zh)?'listening':mode==='japanese'?'japanese':'meaning';
      const getter=type==='japanese'?x=>x.jp:x=>x.zh;
      const promptGetter=type==='japanese'?x=>x.zh:x=>x.jp;
      return {itemId:item.id,type,prompt:promptGetter(item),answer:getter(item),options:quizMeaningOptions(card.items,item,getter,promptGetter,type==='listening'),selected:null};
    });
  }

  function startQuickPhraseQuiz(cardId) {
    const card = allQuickCards.find(item => item.id === cardId);
    if (!card) return;
    viewState.quickQuiz = { cardId, index:0, score:0, wrong:[], questions:buildQuickPhraseQuiz(card), finished:false };
    renderQuickPhraseQuiz();
  }

  function renderQuickPhraseQuiz() {
    const session = viewState.quickQuiz;
    if (!session) return;
    const card = allQuickCards.find(item => item.id === session.cardId);
    if (!card) return;
    if (session.finished) return renderQuickPhraseQuizResult();
    const question = session.questions[session.index];
    const item = card.items.find(candidate => candidate.id === question.itemId);
    const entry=question.entry||item;
    const prompt = question.type==='context-japanese'?('<p>'+escapeHTML(question.prompt)+'</p><small>這個情境下，你會怎麼說？</small>'):question.type==='reply-listening'
      ? `<div class="quiz-word">${knownLearnerText(question.prompt)}</div><small>聽對方怎麼回，再選回覆的意思</small>${quizListeningPrompt(entry)}`
      : question.type === 'listening' ? quizListeningPrompt(entry) :
 `<div class="quiz-word">${question.type==='japanese'?escapeHTML(question.prompt):knownLearnerText(question.prompt)}</div><small>${question.type === 'japanese' ? '選擇日語' : question.type === 'reply' ? '選擇最自然的回覆' : '選擇繁體中文意思'}</small>`;
    modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal quiz-modal" role="dialog" aria-modal="true" aria-labelledby="quickQuizTitle" data-modal-panel>
      <header class="modal-header"><button class="modal-close" type="button" data-action="quit-quick-quiz" aria-label="離開小測驗">×</button><div><h2 id="quickQuizTitle">${escapeHTML(card.titleZh)}・小測驗</h2><small>${session.index + 1} / ${session.questions.length}</small></div></header>
      <div class="modal-body"><div class="quiz-progress">${progressBar((session.index + 1) / Math.max(1,session.questions.length) * 100)}</div><div class="quiz-prompt">${prompt}</div>
      <div class="option-list">${question.options.map((option,index) => { let cls=''; if(question.selected!==null){if(option===question.answer)cls='correct';else if(index===question.selected)cls='wrong';} return `<button type="button" class="option-button ${cls}" data-action="quick-quiz-answer" data-index="${index}" ${question.selected!==null?'disabled':''}>${['japanese','reply','context-japanese'].includes(question.type)?knownLearnerText(option):escapeHTML(option)}</button>`; }).join('')}</div>
      ${question.selected!==null ? `<div class="feedback-box ${question.options[question.selected]===question.answer?'correct':'wrong'}"><strong>${learnerText(entry,true)}</strong><br><span>${escapeHTML(entry.zh)}</span>${question.note?'<p>'+escapeHTML(question.note)+'</p>':''}</div><div class="quiz-next"><button class="button primary" type="button" data-action="quick-quiz-next">${session.index===session.questions.length-1?'查看結果':'下一題 →'}</button></div>` : ''}</div></section></div>`;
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
    const card = allQuickCards.find(item => item.id === session.cardId);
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
    const rules=DATA.grammarRules||[], rule=rules.find(x=>x.id===grammarId);
    if(!rule)return [];
    const original=grammarExampleEntry(rule);
    const examples=[{...original,jp:rule.exampleJp,zh:rule.exampleZh},
      ...(APPLICATION.basic?.[grammarId]||[]),...(APPLICATION.examples?.[grammarId]||[])];
    const screened=[],identities=new Set();
    for(const e of examples){
      if(!e.jp||!e.zh)continue;
      const key=quizVisibleKey(e.jp);
      if(!key||identities.has(key))continue;
      identities.add(key);screened.push(e);
    }
    const examplePool=[...screened,...rules.filter(r=>r.id!==grammarId).map(r=>({jp:r.exampleJp,zh:r.exampleZh}))];
    const questions=[];
    const values=grammarQuestionValues(rule,'usage');
    const concept=quizMeaningOptions(rules,rule,values.getter,x=>x.pattern);
    if(concept.length===4&&!rule.easyZh.includes(rule.pattern))questions.push({grammarId,type:'usage',prompt:values.prompt,answer:values.answer,options:concept,selected:null});
    for(const e of shuffle(screened)){
      if(questions.length>=(mode==='practice'?3:8))break;
      const listen=visibleTranslationMatch(e.jp,e.zh);
      const options=quizMeaningOptions(examplePool,e,x=>x.zh,x=>x.jp,listen);
      if(options.length===4)questions.push({grammarId,type:listen?'listening':'meaning',entry:e,prompt:e.jp,answer:e.zh,options,selected:null});
    }
    return questions;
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
    const labels = { meaning:'例句意思', japanese:'中文選日語', pattern:'用法選形式', usage:'形式選用法', listening:'聽例句' };
    const prompt = question.type==='listening'
      ? quizListeningPrompt(question.entry)
      : `<div class="quiz-word">${question.entry?learnerText(question.entry,true):grammarQuizText(question.prompt,question.type)}</div>`;
    modalRoot.innerHTML = `<div class="modal-backdrop ctfe-grammar-backdrop" data-action="close-modal"><section class="modal quiz-modal ctfe-grammar-quiz" role="dialog" aria-modal="true" aria-labelledby="grammarQuizTitle" data-modal-panel>
      <header class="modal-header"><button class="modal-close" type="button" data-action="quit-grammar-quiz" aria-label="離開文法練習">×</button><div><h2 id="grammarQuizTitle">${escapeHTML(grammar.titleZh)}・${session.mode==='test'?'合格測驗':'練習'}</h2><small>${session.index + 1} / ${total}</small></div></header>
      <div class="modal-body"><div class="quiz-progress">${progressBar((session.index + 1) / total * 100)}</div><span class="question-type">${labels[question.type]}</span><div class="quiz-prompt">${prompt}</div>
      <div class="option-list">${question.options.map((option,index) => { let cls=''; if(question.selected!==null){if(option===question.answer)cls='correct';else if(index===question.selected)cls='wrong';else cls='dim';} return `<button type="button" class="option-button ${cls}" data-action="grammar-quiz-answer" data-index="${index}" ${question.selected!==null?'disabled':''}>${['japanese','pattern'].includes(question.type)?grammarQuizText(option,question.type):escapeHTML(option)}</button>`; }).join('')}</div>
      ${question.selected!==null ? `<div class="feedback-box ${question.options[question.selected]===question.answer?'correct':'wrong'}">${question.entry?`<strong>${learnerText(question.entry,true)}</strong><br><span>${escapeHTML(question.entry.zh)}</span>`:`<strong>${escapeHTML(grammar.pattern)}</strong><br><span>${escapeHTML(grammar.easyZh)}</span>`}</div><div class="quiz-next"><button class="button primary" type="button" data-action="grammar-quiz-next">${session.index===total-1?'查看結果':'下一題 →'}</button></div>` : ''}</div></section></div>`;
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
      ? (passed ? '已將這個文法重點記錄為通過。' : '答對至少四分之三即可合格。答錯的文法已加入複習。')
      : '已確認目前的理解。接著進行合格測驗吧。';
    modalRoot.innerHTML = `<div class="modal-backdrop ctfe-grammar-backdrop" data-action="close-modal"><section class="modal quiz-modal ctfe-grammar-quiz" role="dialog" aria-modal="true" data-modal-panel><header class="modal-header"><h2>文法・${isTest?'測驗':'練習'}結果</h2><button class="modal-close" type="button" data-action="close-modal" aria-label="關閉">×</button></header><div class="modal-body"><div class="result-score ${resultClass}"><strong>${percent}%</strong><span>${heading}</span></div><p class="result-note">${escapeHTML(note)}</p><div class="result-actions">${isTest ? `<button class="button secondary" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(grammar.id)}" data-mode="test">再測一次</button>` : `<button class="button primary" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(grammar.id)}" data-mode="test">進行測驗</button>`}<button class="button ${isTest?'primary':'secondary'}" type="button" data-action="open-grammar-point" data-grammar="${escapeHTML(grammar.id)}">回到文法</button></div></div></section></div>`;
    modalRoot.querySelector('[data-modal-panel] .modal-body')?.insertAdjacentHTML('beforeend',cheerResult(session,session.score,session.questions.length));
  }

  // The Japanese, reading and word breaks in these examples were checked together.
  const grammarAlignedChunksV160={"G001":[["大丈夫","だいじょうぶ","daijōbu"],["です。","です","desu"]],"G002":[["これで","これで","kore de"],["いいですか？","いいですか","ii desu ka"]],"G003":[["確認","かくにん","kakunin"],["します。","します","shimasu"]],"G004":[["確認","かくにん","kakunin"],["しました。","しました","shimashita"]],"G005":[["動きません。","うごきません","ugokimasen"]],"G006":[["ここを","ここお","koko o"],["持って","もって","motte"],["ください。","ください","kudasai"]],"G007":[["まだ","まだ","mada"],["触らないで","さわらないで","sawaranaide"],["ください。","ください","kudasai"]],"G008":[["ここに","ここに","koko ni"],["置いても","おいても","oite mo"],["いいですか？","いいですか","ii desu ka"]],"G009":[["荷物を","にもつお","nimotsu o"],["預けたい","あずけたい","azuketai"],["です。","です","desu"]],"G010":[["一度","いちど","ichido"],["止めましょう。","とめましょう","tomemashō"]],"G011":[["手伝い","てつだい","tetsudai"],["ましょうか？","ましょうか","mashō ka"]],"G012":[["水が","みずが","mizu ga"],["漏れています。","もれています","morete imasu"]],"G013":[["ホテルは","ほてるわ","hoteru wa"],["予約して","よやくして","yoyaku shite"],["あります。","あります","arimasu"]],"G014":[["今日は","きょうわ","kyō wa"],["大丈夫です。","だいじょうぶです","daijōbu desu"]],"G015":[["ボルトが","ぼるとが","boruto ga"],["足りません。","たりません","tarimasen"]],"G016":[["ボルトを","ぼるとお","boruto o"],["締めます。","しめます","shimemasu"]],"G017":[["ここに","ここに","koko ni"],["置きます。","おきます","okimasu"]],"G018":[["工場で","こうじょうで","kōjō de"],["作業します。","さぎょうします","sagyō shimasu"]],"G019":[["ホテルへ","ほてるえ","hoteru e"],["行きます。","いきます","ikimasu"]],"G020":[["ホテルの","ほてるの","hoteru no"],["近くです。","ちかくです","chikaku desu"]],"G021":[["モーターも","もーたーも","mōtā mo"],["動きません。","うごきません","ugokimasen"]],"G022":[["八時から","はちじから","hachiji kara"],["です。","です","desu"]],"G023":[["五時まで","ごじまで","goji made"],["です。","です","desu"]],"G024":[["一時間","いちじかん","ichijikan"],["くらいです。","くらいです","kurai desu"]],"G025":[["もう一度","もういちど","mō ichido"],["お願いします。","おねがいします","onegai shimasu"]],"G026":[["まだ","まだ","mada"],["です。","です","desu"]],"G027":[["少し","すこし","sukoshi"],["熱いです。","あついです","atsui desu"]],"G028":[["もう少し","もうすこし","mō sukoshi"],["右です。","みぎです","migi desu"]],"G029":[["終わったら","おわったら","owattara"],["連絡して","れんらくして","renraku shite"],["ください。","ください","kudasai"]],"G030":[["危ないので","あぶないので","abunai node"],["止めます。","とめます","tomemasu"]],"G031":[["交換した","こうかんした","kōkan shita"],["方が","ほうが","hō ga"],["いいです。","いいです","ii desu"]],"G032":[["予備品が","よびひんが","yobihin ga"],["あります。","あります","arimasu"]],"G033":[["担当者が","たんとうしゃが","tantōsha ga"],["います。","います","imasu"]],"G034":[["今日","きょう","kyō"],["交換","こうかん","kōkan"],["できます。","できます","dekimasu"]],"G035":[["工具が","こうぐが","kōgu ga"],["必要です。","ひつようです","hitsuyō desu"]],"G036":[["ここで","ここで","koko de"],["大丈夫です。","だいじょうぶです","daijōbu desu"]],"G037":[["これ","これ","kore"],["ですか？","ですか","desu ka"]],"G038":[["この工具を","このこうぐお","kono kōgu o"],["使います。","つかいます","tsukaimasu"]],"G039":[["ここで","ここで","koko de"],["いいですか？","いいですか","ii desu ka"]],"G040":[["温度を","おんどお","ondo o"],["低くします。／","ひくくします","hikuku shimasu"],["温度が","おんどが","ondo ga"],["低くなります。","ひくくなります","hikuku narimasu"]],"G041":[["ホテルへ","ほてるえ","hoteru e"],["行きます。","いきます","ikimasu"]],"G042":[["ボルトを","ぼるとお","boruto o"],["買いに","かいに","kai ni"],["行きます。","いきます","ikimasu"]],"G043":[["工具を","こうぐお","kōgu o"],["持って","もって","motte"],["きます。","きます","kimasu"]],"G044":[["もう一度","もういちど","mō ichido"],["動かして","うごかして","ugokashite"],["みます。","みます","mimasu"]],"G045":[["確認してから","かくにんしてから","kakunin shite kara"],["始めます。","はじめます","hajimemasu"]],"G046":[["作業前に","さぎょうまえに","sagyō mae ni"],["確認します。","かくにんします","kakunin shimasu"]],"G047":[["交換後に","こうかんごに","kōkango ni"],["確認します。","かくにんします","kakunin shimasu"]],"G048":[["今、","いま","ima"],["作業中です。","さぎょうちゅうです","sagyōchū desu"]],"G049":[["もうすぐ","もうすぐ","mō sugu"],["終わりそう","おわりそう","owarisō"],["です。","です","desu"]],"G050":[["漏電している","ろうでんしている","rōden shite iru"],["かもしれません。","かもしれません","kamo shiremasen"]],"G051":[["時々","ときどき","tokidoki"],["止まる","とまる","tomaru"],["ことが","ことが","koto ga"],["あります。","あります","arimasu"]],"G052":[["使い方を","つかいかたお","tsukaikata o"],["教えて","おしえて","oshiete"],["ください。","ください","kudasai"]],"G053":[["高すぎます。","たかすぎます","takasugimasu"]],"G054":[["この工具は","このこうぐわ","kono kōgu wa"],["使いやすい","つかいやすい","tsukaiyasui"],["です。","です","desu"]],"G055":[["このボルトは","このぼるとわ","kono boruto wa"],["外しにくい","はずしにくい","hazushinikui"],["です。","です","desu"]],"G056":[["こちらの","こちらの","kochira no"],["方が","ほうが","hō ga"],["安いです。","やすいです","yasui desu"]],"G057":[["これと","これと","kore to"],["同じもの","おなじもの","onaji mono"],["です。","です","desu"]],"G058":[["見ている","みている","mite iru"],["だけです。","だけです","dake desu"]],"G059":[["一個しか","いっこしか","ikko shika"],["ありません。","ありません","arimasen"]],"G060":[["これを","これお","kore o"],["一つ","ひとつ","hitotsu"],["ください。","ください","kudasai"]],"G061":[["ボルトが","ぼるとが","boruto ga"],["四本","よんほん","yonhon"],["必要です。","ひつようです","hitsuyō desu"]],"G062":[["タオルを","たおるお","taoru o"],["もう一枚","もういちまい","mō ichimai"],["ください。","ください","kudasai"]],"G063":[["何本","なんぼん","nanbon"],["必要ですか？","ひつようですか","hitsuyō desu ka"]],"G064":[["一つずつ","ひとつずつ","hitotsu zutsu"],["確認します。","かくにんします","kakunin shimasu"]],"G065":[["何時までに","なんじまでに","nanji made ni"],["必要ですか？","ひつようですか","hitsuyō desu ka"]],"G066":[["少しなら","すこしなら","sukoshi nara"],["大丈夫です。","だいじょうぶです","daijōbu desu"]],"G067":[["合わない場合、","あわないばあい","awanai baai"],["交換","こうかん","kōkan"],["できます。","できます","dekimasu"]],"G068":[["危ないので","あぶないので","abunai node"],["止めます。","とめます","tomemasu"]],"G069":[["少し","すこし","sukoshi"],["確認したい","かくにんしたい","kakunin shitai"],["んですが…。","んですが","n desu ga"]],"G070":[["扉が","とびらが","tobira ga"],["開きます。／","ひらきます","hirakimasu"],["扉を","とびらお","tobira o"],["開けます。","あけます","akemasu"]]};
  function grammarAlignedText(g) {
    const entry=grammarExampleEntry(g);
    if(!showZhuyin(entry.level))return `<b lang="ja">${learnerText(entry,true)}</b>`;
    const groups=grammarAlignedChunksV160[g.id];
    if(!groups||groups.map(row=>row[0]).join('')!==g.exampleJp)return `<b lang="ja">${learnerText(entry,true)}</b>`;
    const aligned=groups.map(([jp,kana,romaji])=>({jp,kana,cue:alignedZhuyin(kana,romaji)}));
    if(!aligned.every(e=>e.cue))return `<b lang="ja">${learnerText(entry,true)}</b>`;
    return `<div class="grammar-aligned"><small class="ctfe-zh-label">注音近似</small><div class="ctfe-zh-parts">${aligned.map(({jp,kana,cue})=>`<span class="ctfe-zh-part"><b class="ctfe-zh-word" lang="ja">${rubyBase(jp,kana)}</b><span class="ctfe-zh-sounds" lang="zh-Hant">${cueSymbols(cue)}</span></span>`).join('')}</div>${state.settings.showRomajiHelp&&entry.romaji?`<small class="navi-reading-cue" lang="ja-Latn">${escapeHTML(entry.romaji)}</small>`:''}</div>`;
  }
  function openGrammarGuide() {
    const rules = DATA.grammarRules || [];
    showStudyShelf('grammar',`<section class="ctfe-grammar-guide"><header class="ctfe-shelf-header"><h1 id="ctfeGrammarGuideTitle" tabindex="-1">${canUseGeneralGrammar()?'共用文法指南':'文法指南'}｜${rules.length} 個重點</h1></header><div class="ctfe-shelf-body">${canUseGeneralGrammar()?'<p>這是原有的共用教材，有些例句來自職場。你原有的學習紀錄仍保留在這裡。</p><p><button type="button" class="button secondary small" data-action="gg-open">回到生活文法・助詞</button></p>':''}<p class="guide-lead">先做短練習。測驗依可用例句出題，答對至少四分之三即通過。</p>
          ${studyList('grammar',rules,(g,i)=>{const stat=getGrammarStat(g.id);return `<article class="grammar-guide-item"><div class="quick-num">${i+1}</div><div><div class="module-head"><strong>${escapeHTML(g.titleZh)}</strong><span class="status-pill ${stat.passed?'passed':'studying'}">${stat.passed?'✓ 已通過':`最高 ${stat.testBest}%`}</span></div><p>${escapeHTML(g.easyZh)}</p>${g.tipZh?`<small>${escapeHTML(g.tipZh)}</small>`:''}<div class="grammar-example">${grammarAlignedText(g)}<span class="grammar-example-translation">${escapeHTML(g.exampleZh)}</span>${applicationAudio(g.exampleJp)}</div><div class="result-actions"><button class="button secondary small" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(g.id)}" data-mode="practice">3題練習</button><button class="button primary small" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(g.id)}" data-mode="test">測驗</button></div></div></article>`;},'grammar-guide-list',true)}
        </div></section>`);
  }

  function renderForms(item) {
    if (!Array.isArray(item.forms) || item.forms.length === 0) return '';
    return `<section class="detail-card"><div class="detail-label">常用變化</div><div class="form-list">${item.forms.map(form => `
      <div class="form-row"><div class="form-label">${escapeHTML(form.label)}</div><div class="form-jp">${form.reading?learnerText(form,true):knownLearnerText(form.jp)}</div>${state.settings.showChinese?`<div class="form-zh">${escapeHTML(form.zh)}</div>`:''}</div>`).join('')}</div></section>`;
  }

  // Kana shown in the prompt must fit every option, not just the answer.
  const quizReadingContrasts = Object.freeze({
    '眠いです': ['だるいです','おもいです','ぬるいです']
  });
  let quizReadingGroups;
  function quizReadingKana(value) {
    return katakanaToHiragana(String(value||'').normalize('NFKC')
      .replace(/[\s。、，,.！？!?「」『』（）()]/gu,''));
  }
  function quizReadingParts(item) {
    const jp=quizReadingKana(item.jp), reading=quizReadingKana(item.reading);
    if(!/^[\p{Script=Han}々\p{Script=Hiragana}ー]+$/u.test(jp)
       || !/^[\p{Script=Hiragana}ー]+$/u.test(reading))return null;
    const signature=jp.replace(/[\p{Script=Han}々]+/gu,'#');
    if(!signature.includes('#'))return null;
    const shape=new RegExp('^'+signature.replace(/#/g,'([ぁ-ゖー]+?)')+'$','u');
    const hit=shape.exec(reading);
    if(!hit)return null;
    return {signature,shape,reading,jp,hidden:hit.slice(1).join(''),level:item.level,pos:item.pos};
  }
  function quizReadingOptions(item,pool) {
    const p=quizReadingParts(item);
    if(!p)return null;
    if(!quizReadingGroups){
      quizReadingGroups=new Map();
      for(const entry of allItems){
        const part=quizReadingParts(entry);
        if(!part)continue;
        if(!quizReadingGroups.has(part.signature))quizReadingGroups.set(part.signature,[]);
        quizReadingGroups.get(part.signature).push(part);
      }
    }
    const group=quizReadingGroups.get(p.signature)||[];
    const own=new Set(group.filter(q=>q.jp===p.jp).map(q=>q.reading));
    own.add(p.reading);
    const local=new Set(pool.map(q=>quizReadingKana(q.jp)));
    function rank(q) {
      const lengthGap=Math.abs(p.hidden.length-q.hidden.length);
      let overlap=0;
      for(let i=0;i<Math.min(p.hidden.length,q.hidden.length);i++)if(p.hidden[i]===q.hidden[i])overlap++;
      return -4*lengthGap+2*overlap+Number(Boolean(p.pos&&p.pos===q.pos))+Number(Boolean(p.level&&p.level===q.level))+Number(local.has(q.jp));
    }
    const possible=shuffle(group.filter(q=>q.jp!==p.jp&&Math.abs(p.hidden.length-q.hidden.length)<=1))
      .sort((a,b)=>rank(b)-rank(a));
    const options=[p.reading], used=new Set(own);
    for(const value of [...(quizReadingContrasts[p.jp]||[]), ...possible.map(q=>q.reading)]){
      if(used.has(value)||!p.shape.test(value))continue;
      options.push(value);used.add(value);
      if(options.length===4)return {correct:p.reading,options:shuffle(options)};
    }
    return null;
  }

  // Reserve at most one reading question per five-item set, where valid options exist.
  function buildLessonQuizQuestions(items,pool,allowReading=true) {
    let readingSlots=allowReading?1:0;
    const selected=new Map();
    for(const item of shuffle(items)){
      if(!readingSlots)break;
      const reading=quizReadingOptions(item,pool);
      if(!reading)continue;
      selected.set(item.id,{itemId:item.id,type:'reading',...reading,selected:null});
      readingSlots--;
    }
    const other=shuffle(['meaning','japanese','meaning','japanese','meaning']);
    return items.map(item=>{
      const drill=window.CTFE_EVERYDAY_PRAGMATICS?.[item.id];
      const regular=other.shift();
      if(drill){const [context,right,a,b,note]=drill;return {itemId:item.id,type:'situation',context,correct:right,options:shuffle([right,a,b]),selected:null,note};}
      return selected.get(item.id)||buildQuestion(item,regular,pool);
    });
  }

  function startQuiz(lessonId, rawSessionIndex = 0) {
    const lesson = lessonMap.get(lessonId);
    if (!lesson) return;
    const sessionIndex = Math.max(0, Math.min(3, Number(rawSessionIndex || 0)));
    const pool = lesson.items.slice(sessionIndex * 5, sessionIndex * 5 + 5);
    const items = shuffle(pool);
    const questions = buildLessonQuizQuestions(items,lesson.items,!LIFE_IDS.has(lesson.id));
    viewState.quiz = { lessonId, sessionIndex, questions, index: 0, score: 0, answered: false, wrong: [] };
    setRoute({ name: 'quiz', lessonId, sessionIndex });
  }

  function buildQuestion(item, type, pool) {
    if(type==='reading'){
      const reading=quizReadingOptions(item,pool);
      if(reading)return {itemId:item.id,type,...reading,selected:null};
      type='meaning';
    }
    if(visibleTranslationMatch(item.jp,item.zh)) {
      return {itemId:item.id,type:'listening',options:quizMeaningOptions(pool,item,x=>x.zh,x=>x.jp,true),correct:item.zh,selected:null};
    }
    let getter;
    if (type === 'japanese') getter = x => x.jp;
    else getter = x => x.zh;
    const promptGetter = type === 'japanese' ? x => x.zh : x => x.jp;
    const options=quizMeaningOptions(pool,item,getter,promptGetter);
    return { itemId: item.id, type, options, correct: getter(item), selected: null };
  }

  function renderQuiz(lessonId) {
    const routeSession=viewState.route.sessionIndex;
    if (!viewState.quiz || viewState.quiz.lessonId !== lessonId || (Number.isInteger(routeSession) && viewState.quiz.sessionIndex!==routeSession)) {
      const lesson = lessonMap.get(lessonId);
      if (!lesson) { setRoute({ name: 'home' }, { replace: true }); return; }
      const sessionIndex = Number.isInteger(routeSession)?routeSession:Math.floor(Math.max(0,Math.min(19,getLessonStat(lessonId).lastIndex||0))/5);
      const items = shuffle(lesson.items.slice(sessionIndex * 5, sessionIndex * 5 + 5));
      viewState.quiz = { lessonId, sessionIndex, questions: buildLessonQuizQuestions(items,lesson.items,!LIFE_IDS.has(lesson.id)), index: 0, score: 0, answered: false, wrong: [] };
    }
    const session = viewState.quiz;
    if (session.finished) { renderQuizResult(); return; }
    const question = session.questions[session.index];
    const item = itemMap.get(question.itemId);
    const lesson = lessonMap.get(session.lessonId);
    const typeLabels = { situation:'情境應對', meaning: '看日語選意思', reading: '漢字讀音', japanese: '看中文選日語', listening: '聽力' };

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
    if(question.type==='situation')return `<div class="question-zh">${escapeHTML(question.context)}</div>`;
    if(question.type==='listening')return quizListeningPrompt(item);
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
      <span>${question.type==='situation'?escapeHTML(question.note):`${learnerText(item,true)}｜${escapeHTML(item.zh)}`}</span>
      ${question.type==='reading'?applicationAudio(question.correct,'聽正確讀音'):''}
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

  function readingDrillItems() {
    // This optional drill uses the original shared bank, not dedicated General lessons.
    return allItems.filter(item=>!generalOnlyReviewIds.has(item.id));
  }

  function startReadingDrill() {
    const questions=[];
    for(const item of shuffle(readingDrillItems())){
      const reading=quizReadingOptions(item,[]);
      if(reading)questions.push({itemId:item.id,...reading,selected:null});
      if(questions.length===10)break;
    }
    if(!questions.length)return;
    viewState.reading = {
      questions,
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
            <h1>${canUseGeneralReading()?'一般會話・讀音練習':'漢字讀音特訓'}</h1>
            <p>看日語，選出正確的假名。</p>
          </section>
          ${canUseGeneralReading()?`<section class="reading-card reading-start-card"><div class="learning-moment-copy"><h2>一般會話｜生活讀音</h2><p>看懂前後文，再選這個詞的讀法。${generalReading.length} 個主題，錯題留在自己的讀音練習。</p><button type="button" class="button primary" data-action="gr-open">練習生活讀音</button></div></section>`:''}
          <div class="reading-card reading-start-card">
            <div class="learning-moment-copy"><h2>${canUseGeneralReading()?'共用選修｜漢字讀音 10 題':'每次隨機 10 題'}</h2><p class="small-note">${canUseGeneralReading()?'原有共用教材，含生活與工作用語。':''}答錯的題目會加入複習。</p><button class="button primary" type="button" data-action="start-reading">開始讀音特訓</button></div>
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
            <p>${session.questions.length} 題中答對 ${session.score} 題。${session.wrong.length ? '錯題已加入複習。' : '全部答對！'}</p>
            <div class="result-actions"><button class="button primary" type="button" data-action="start-reading">再挑戰</button><button class="button secondary" type="button" data-route="review">查看複習</button></div>
          </section>
        </div>`;
      return;
    }
    const q = session.questions[session.index];
    const item = itemMap.get(q.itemId);
    main.innerHTML = `
      <div class="page">
        <section class="feature-hero"><h1>漢字讀音特訓</h1><p>第 ${session.index + 1} / ${session.questions.length} 題｜目前答對 ${session.score} 題</p></section>
        <article class="reading-card">
          <div class="progress-track"><div class="progress-bar" style="width:${session.index / session.questions.length * 100}%"></div></div>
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
          ${q.selected !== null ? `<div class="reading-result"><strong>${escapeHTML(item.jp)}（${escapeHTML(item.reading)}）</strong><br>${state.settings.showRomajiHelp&&item.romaji?`${escapeHTML(item.romaji)}｜`:''}${escapeHTML(item.zh)}${applicationAudio(q.correct,'聽正確讀音')}</div><div class="quiz-next"><button class="button primary" type="button" data-action="reading-next">${session.index === session.questions.length - 1 ? '查看結果' : '下一題 →'}</button></div>` : ''}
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
    const playRecordedKana=(rows,focus)=>{
      stopCTFESpeech();
      window.RadioUI?.pauseForSpeech?.();
      const unavailable=()=>toast('無法播放假名語音，請再試一次。');
      if(!window.CTFEKanaRecordings){unavailable();return;}
      window.CTFEKanaRecordings.play(rows,focus,unavailable);
    };
    element.addEventListener('kana-read-row-audio',event=>{
      const {text,focus}=event.detail||{};
      if(typeof text==='string'&&/^[ぁ-ゖァ-ヺ](?:、[ぁ-ゖァ-ヺ]){0,4}$/u.test(text)&&text.split('、').includes(focus)){
        playRecordedKana([text.split('、')],focus);
      }
    });
    element.addEventListener('kana-read-all-audio',event=>{
      const text=event.detail?.text;
      if(typeof text==='string'&&/^[ぁ-ゖァ-ヺ](?:[、。][ぁ-ゖァ-ヺ]){45}$/u.test(text)){
        playRecordedKana(text.split('。').map(row=>row.split('、')));
      }
    });
    element.addEventListener('kana-progress-change', event => {syncKanaStateFromProgress(event.detail);checkMilestoneReward();});
  }

  function generalMistakeRows(mod){
    if(mod==='grammar'&&canUseGeneralGrammar()){
      const ids=new Set(generalGrammarState('wrong'));
      return generalGrammarQuestions().filter(q=>ids.has(q.id));
    }
    if(mod==='reading'&&canUseGeneralReading()){
      const ids=new Set(generalReadingState('wrong'));
      return generalReadingQuestions().filter(q=>ids.has(q.id));
    }
    if(mod==='register'&&generalBusiness())return generalRegisterMistakes();
    return [];
  }
  function startGeneralMistakeReview(mod){
    if(viewState.route.name!=='review'||viewState.reviewTab!=='mistakes')return;
    const rows=generalMistakeRows(mod);
    if(!rows.length)return;
    if(mod==='grammar'){
      handleGeneralGrammar('gg-open',{});
      startGeneralGrammarQuiz(rows);
    }else if(mod==='reading'){
      handleGeneralReading('gr-open',{});
      startGeneralReadingQuiz(rows);
    }else if(mod==='register'){
      listPositions.delete('career');
      careerLevel='advanced';careerTab='general-register';careerGroup='all';
      careerQuiz=null;generalRegisterQuiz=null;
      setRoute({name:'career'});
      handleGeneralRegister('reg-review',{});
    }
  }

  function renderReview() {
    const generalMistakes=viewState.reviewTab==='mistakes'&&generalBusiness()
      ? [['grammar','生活文法・助詞',generalMistakeRows('grammar').length],['reading','生活讀音',generalMistakeRows('reading').length],['register','說法比較',generalMistakeRows('register').length]]:[];
    const ids = viewState.reviewTab === 'mistakes' ? dueReviewIds() : state.favorites;
    const items = ids.filter(visibleReviewId).map(id => reviewItemMap.get(id)).filter(Boolean);
    const grammarItems = viewState.reviewTab === 'mistakes'
      ? (state.grammarReview || []).map(id => grammarRuleMap().get(id)).filter(Boolean)
      : [];
    const hasReviewItems = items.length > 0 || grammarItems.length > 0;
    main.innerHTML = `
      <div class="page">
        <section class="feature-hero"><h1>複習</h1><p>錯題會在第 1、3、7、14、30 天再出現。</p></section>
        <div class="tab-row">
          <button class="tab-button ${viewState.reviewTab === 'mistakes' ? 'active' : ''}" type="button" data-action="review-tab" data-tab="mistakes">錯題 ${reviewCount()}</button>
          <button class="tab-button ${viewState.reviewTab === 'favorites' ? 'active' : ''}" type="button" data-action="review-tab" data-tab="favorites">收藏 ${state.favorites.filter(visibleReviewId).length}</button>
        </div>
        ${generalMistakes.length?`<section class="progress-section"><div class="section-heading compact"><div><h2>一般會話專用錯題</h2><p>這裡可立即重練，不必等到複習日。答對就會移除這一題。</p></div></div><div class="result-actions">${generalMistakes.map(([mod,label,n])=>`<button type="button" class="button secondary" data-action="general-start-mistakes" data-module="${mod}" ${n?'':'disabled'}>${label} · ${n} 題</button>`).join('')}</div></section>`:''}
        ${generalMistakes.some(x=>x[2])&&!hasReviewItems?'<p>目前沒有到期的排程複習題。</p>':''}
        ${hasReviewItems ? `${items.length ? `${studyList('review',items,item => {
          const openAction = item.sourceType === 'vocab' ? `data-action="open-vocab-review" data-unit="${escapeHTML(item.sourceId)}"` : item.sourceType === 'quick' ? `data-action="open-quick-review" data-card="${escapeHTML(item.sourceId)}"` : `data-action="open-item" data-id="${escapeHTML(item.id)}"`;
          return `<article class="word-row">
            <button type="button" class="word-main" ${openAction} style="border:0;background:transparent;text-align:left;padding:0"><div class="word-jp">${renderRuby(item.jp,item.reading)}</div><div class="word-reading">${escapeHTML(item.reading)}${state.settings.showRomajiHelp&&item.romaji?` · ${escapeHTML(item.romaji)}`:''}</div>${renderZhuyinCue(item,true)}</button>
            <div class="word-meta"><div class="word-zh">${escapeHTML(item.zh)}</div><div class="word-tags"><span class="tag">${escapeHTML(item.sourceTitle)}</span></div></div>
            <div class="word-actions">${viewState.reviewTab === 'mistakes' ? `<button class="round-button" type="button" data-action="remove-review" data-id="${item.id}" aria-label="已記住">✓</button>` : `<button class="round-button favorite active" type="button" data-action="favorite-item" data-id="${item.id}">♥</button>`}</div>
          </article>`;
        },'word-list',true)}` : ''}${grammarItems.length ? `<section class="progress-section"><div class="section-heading compact"><div><h2>待複習文法</h2><p>再看一次說明，接著完成練習或測驗。</p></div></div>${studyList('review-grammar',grammarItems,grammar=>{const stat=getGrammarStat(grammar.id);return `<article class="progress-module-card"><div class="module-head"><strong>${escapeHTML(grammar.titleZh)}</strong><span class="status-pill ${stat.passed?'passed':'studying'}">最高 ${stat.testBest}%</span></div><p>${escapeHTML(grammar.easyZh)}</p><div class="grammar-example"><b>${grammarQuizText(grammar.exampleJp,"meaning")}</b><small>${escapeHTML(grammarExampleReading(grammar))}</small><span>${escapeHTML(grammar.exampleZh)}</span></div><div class="result-actions"><button class="button secondary small" type="button" data-action="open-grammar-point" data-grammar="${escapeHTML(grammar.id)}">查看說明</button><button class="button primary small" type="button" data-action="start-grammar-quiz" data-grammar="${escapeHTML(grammar.id)}" data-mode="test">測驗</button><button class="round-button" type="button" data-action="remove-grammar-review" data-grammar="${escapeHTML(grammar.id)}" aria-label="已記住">✓</button></div></article>`;},'progress-module-grid')}</section>` : ''}` : generalMistakes.some(x=>x[2])?'':`<div class="empty-state review-empty"><span class="empty-state-label">REVIEW</span><h2>${viewState.reviewTab === 'mistakes' ? '目前沒有錯題' : '尚未收藏單字'}</h2><p>${viewState.reviewTab === 'mistakes' ? (generalBusiness()?'已加入複習的項目會在這裡出現。':'完成測驗後，答錯的項目會出現在這裡。') : '在單字卡或單字帳按下愛心即可收藏。'}</p><button class="button primary" type="button" data-route="home">開始學習</button></div>`}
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
              <div class="item-role-row">${roleBadge(item)}</div><div class="career-item-head"><div class="term-jp">${renderRuby(item.jp,item.reading)}</div>${careerWordAudio(item)}</div>
              <div class="term-reading">${escapeHTML(item.reading)}</div>
              ${renderZhuyinCue(item)}
              <div class="term-zh">${escapeHTML(item.zh)}</div>
              ${state.settings.showRomajiHelp ? `<div class="term-romaji">${escapeHTML(item.romaji)}</div>` : ''}
              ${wordUsage(item)}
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
          <header class="modal-header"><div><h2 id="settingsTitle">顯示與語音設定</h2><p class="settings-version">版本 ${escapeHTML(document.querySelector('meta[name="app-version"]')?.content || '1.0.111')}</p></div><button class="modal-close" type="button" data-action="close-modal">×</button></header>
          <div class="modal-body">
            <section class="setting-group ctfe-text-size"><h3 id="textSizeHeading">文字大小</h3>
              <fieldset aria-labelledby="textSizeHeading"><legend class="sr-only">文字大小</legend>
                ${Object.entries(TEXT_SIZES).map(([key,label])=>`<label><input type="radio" name="ctfeTextSize" value="${key}" ${key===appliedTextSize(state.settings.textSize)?'checked':''}><span>${label}</span></label>`).join('')}
              </fieldset>
              <p class="text-size-preview" lang="ja">すみません、駅はどこですか？</p>
            </section>
            <section class="setting-group"><h3>個人學習設定</h3><button class="button secondary" type="button" data-action="edit-profile">變更課程、暱稱與性別</button></section><section class="setting-group"><h3>讀音顯示</h3><p>可依程度逐步隱藏輔助資訊。</p>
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

  const beginnerStartScenes=Object.freeze([
    ['沒聽清楚，請對方再說一次','LEnew05',[0,1,2],'把「もう一度」換成「ゆっくり」，就能請對方說慢一點。'],
    ['買東西，問價格和怎麼付','LEnew01',[1,15,18],'指著商品說「これ、いくらですか」。不需要袋子時，可以直接說「袋はいりません」。'],
    ['點餐，先說想要什麼','LEnew02',[2,5,14],'「〜をください」前面可以換成飲料或商品，也能加上數量。'],
    ['問路，先說目的地','LEnew03',[0,1,2],'把「駅」換成「ホテル」或「トイレ」，就能問別的地點。'],
    ['約時間，先問幾點方便','LEnew04',[0,1,2],'把「三時」換成想提議的時間，就能約別的時段。']
  ]);
  const advancedVocabUnits=new Set(['gv-counter','gv-goods','gv-bike','gv-appliance','gv-bills','gv-reuse','gv-move','gv-mobile','gv-atm','gv-repair']);
  function vocabularyUnitTitle(unit){
    if(unit.bookId!=='VOCAB_GENERAL')return unit.titleZh;
    const band=advancedVocabUnits.has(unit.unitId)?'上級補充':'中級補充';
    return band+'｜'+unit.titleZh.replace(/^(?:初級|中級|上級)(?:補充)?[｜：:]/u,'');
  }
  function beginnerVocabularyShelf(){
    const cards=beginnerStartScenes.map(([title,id,slot,note],i)=>{
      const lesson=lessonMap.get(id);if(!lesson||slot.some(n=>!lesson.items?.[n]))return '';
      return `<details class="application-details beginner-vocabulary-scene">
        <summary>${escapeHTML(title)}</summary>
        <ul>${slot.map(index=>{const row=lesson.items[index];return `<li><span lang="ja">${learnerText(row)}</span>${state.settings.showChinese?`<small>${escapeHTML(row.zh)}</small>`:''}</li>`;}).join('')}</ul>
        <p>${escapeHTML(note)}</p><button type="button" class="button secondary small" data-action="continue-study" data-lesson="${id}" data-index="${slot[0]}">練習這個情境 →</button>
        <button type="button" class="button secondary small" data-action="close-learning-details">關閉 ↑</button>
      </details>`;
    }).join('');
    const job=profile?.job;
    const warmup=[['すみません。','不好意思。'],['はい。','是。／好。'],['ありがとうございます。','謝謝。']];
    const next=job==='office'?[['受付はどこですか。','櫃檯在哪裡？'],['あそこです。','在那裡。'],['ありがとうございます。','謝謝。']]:
      job==='industrial'?[['更衣室はどこですか。','更衣室在哪裡？'],['右です。','在右邊。'],['ありがとうございます。','謝謝。']]:[];
    const lines=xs=>'<ul>'+xs.map(([jp,zh])=>'<li><span lang="ja">'+escapeHTML(jp)+'</span>'+(state.settings.showChinese?'<small>'+escapeHTML(zh)+'</small>':'')+'</li>').join('')+'</ul>';
    return `<section class="vocab-library-modal"><header class="ctfe-shelf-header"><h1 tabindex="-1">初級｜第一次學日語</h1><p>第一次不必背一整課。會用這三句，就可以開始。</p></header>
      <div class="ctfe-shelf-body"><section class="detail-card beginner-vocabulary-scene"><h2>先學三句</h2>${lines(warmup)}
        <button type="button" class="button secondary small" data-route="writing">從「あ」開始練假名 →</button></section>
        ${next.length?`<section class="detail-card beginner-vocabulary-scene"><h2>再練一個工作情境</h2>${lines(next)}<p>「〜はどこですか」可以換場所。先問清楚位置，不必先背專業用語。</p></section>`:''}${cards}<div class="study-footer-cta"><h2>想多學一點，再看補充</h2>
        ${showGeneralVocabulary()?'<button type="button" class="button secondary" data-action="open-vocab-library" data-book="VOCAB_GENERAL">中級以上・場面補充單字 →</button>':''}
        <button type="button" class="button secondary" data-action="open-vocab-library" data-book="VOCAB_DAILY">共用生活單字集 →</button></div></div></section>`;
  }
  function openVocabularyLibraryModal(filterBook='') {
    if(filterBook==='VOCAB_STARTER'&&profile){
      showStudyShelf('book:VOCAB_STARTER',beginnerVocabularyShelf());
      return;
    }
    const books=DATA.vocabularyLibrarySpec?.books||[];
    const adultGeneral=showGeneralVocabulary();
    const isGeneral=filterBook===generalVocabBook.book_id&&adultGeneral;
    const picked=isGeneral?generalVocabBook:books.find(b=>b.book_id===filterBook);
    const getBookUnits=book=>isGeneral?[...generalVocabUnits].sort((a,b)=>Number(advancedVocabUnits.has(a.unitId))-Number(advancedVocabUnits.has(b.unitId))):vocabUnits.filter(u=>u.bookId===book.book_id);
    const bookStars=units=>units.reduce((n,u)=>n+getVocabStat(u.unitId).stars,0);
    const body=picked?(()=>{const units=getBookUnits(picked);return `<div class="vocab-unit-list">
      <div class="vocab-book-meta"><span>${units.length} 個可學單元</span><span>★ ${bookStars(units)}</span></div>
      ${studyList('book:'+filterBook,units,u=>{const st=getVocabStat(u.unitId); const status=st.passed?(st.best>=100?'★ 完全掌握':'✓ 已通過'):(st.studied.length?'◐ 學習中':'○ 尚未開始'); return `<button type="button" class="vocab-unit-row" data-action="open-vocab-unit" data-unit="${escapeHTML(u.unitId)}"><span class="vocab-unit-label"><strong>${escapeHTML(vocabularyUnitTitle(u))}</strong><small>${st.studied.length}/20 已學・最高 ${st.best}%</small></span><span class="vocab-unit-status">${status}</span>${renderStars(st.stars)}<b aria-hidden="true">›</b></button>`},'vocab-unit-list')}
      </div>`})():`<div class="vocab-library-books">${books.map((book,i)=>{const units=getBookUnits(book);return `<button type="button" class="vocab-library-book" data-action="open-vocab-library" data-book="${escapeHTML(book.book_id)}"><span class="vocab-book-number" aria-hidden="true">${['①','②','③'][i]||i+1}</span><span class="vocab-library-book-main"><strong>${escapeHTML(book.title_zh_tw.replace(/^[①②③]\s*/,''))}</strong><span>${escapeHTML(book.subtitle_zh_tw||'')}</span><small>${units.length} 個可學單元 · ★ ${bookStars(units)}</small></span><b aria-hidden="true">›</b></button>`}).join('')}</div>`;
    showStudyShelf('book:'+filterBook,`<section class="vocab-library-modal"><header class="ctfe-shelf-header"><h1 id="vocabLibraryTitle" tabindex="-1">${picked?escapeHTML(picked.title_zh_tw):adultGeneral?'共用補充單字集':'單字集'}</h1></header><div class="ctfe-shelf-body"><p class="modal-lead">${isGeneral?'這裡是中級以上的選修補充，不必先背。進度與原測驗保留。':'每單元 20 個字。測驗答對 16 題可得 ★。'}</p>
        ${adultGeneral&&!picked?`<p class="modal-lead">以下是各課程共用的選修單字集，保留原有學習進度。</p><div class="study-footer-cta"><button class="button secondary" type="button" data-action="open-vocab-library" data-book="VOCAB_GENERAL">看中級以上場面補充</button></div>`:''}
        ${picked?'':`<div class="vocab-dictionary-search"><input id="vocabDictionarySearch" type="search" aria-label="辭典搜尋" placeholder="${adultGeneral?'辭典搜尋：預約、電車、忘れ物…':'辭典搜尋：ポンプ、馬達、工具…'}" autocomplete="off"><button class="button secondary small" type="button" data-action="search-dictionary-from-vocab">搜尋辭典</button></div>`}
        ${body}
        ${isGeneral?`<div class="study-footer-cta"><button class="button secondary" type="button" data-action="open-vocab-library">查看共用補充單字集</button><button class="button secondary" type="button" data-action="open-vocab-library" data-book="VOCAB_DAILY">原有共用單字與進度</button></div>`:''}
      </div></section>`);
  }

  function openVocabularyUnit(unitId) {
    const unit=vocabUnitMap.get(unitId); if(!canOpenVocabUnit(unit)) return;
    const stat=getVocabStat(unitId);
    showStudyShelf('unit:'+unitId,`<section class="vocab-unit-modal"><header class="ctfe-shelf-header"><h1 tabindex="-1">${escapeHTML(vocabularyUnitTitle(unit))}</h1><p>${escapeHTML(unit.goalZh)}</p></header><div class="ctfe-shelf-body">
        <div class="vocab-unit-progress"><strong>${stat.studied.length}/20 已學</strong>${renderStars(stat.stars)}<span>最高 ${stat.best}%</span></div>${progressBar(Math.round(stat.studied.length/20*100))}
        ${studyList('unit:'+unitId,unit.items,(x,i)=>`<article class="vocab-study-item ${stat.studied.includes(x.id)?'done':''}"><div class="vocab-study-index">${i+1}</div><div class="vocab-study-main"><div class="career-item-head"><div class="vocab-study-jp">${learnerText(x)}</div>${careerWordAudio(x)}</div><div class="vocab-study-reading">${escapeHTML(x.reading)}${state.settings.showRomajiHelp&&x.romaji?` · ${escapeHTML(x.romaji)}`:''}</div>${renderZhuyinCue(x,true)}<div class="vocab-study-zh">${escapeHTML(x.zh)}</div>${wordUsage(x,{courseWord:unit.bookId==='VOCAB_GENERAL',fromSituation:unit.bookId==='VOCAB_GENERAL'})}${x.zhPronunciation?`<small class="vocab-memory-hook">${x.similarityTier?`近似 ${x.similarityTier}｜`:''}${escapeHTML(x.zhPronunciation)} ${x.bopomofo&&x.bopomofo!=='—'?`｜${escapeHTML(x.bopomofo)}`:''}</small>`:''}<div class="vocab-example"><strong>${vocabularyExample(x)}</strong><span>${escapeHTML(x.exampleZh)}</span>${applicationAudio(x.exampleJp)}${renderApplicationBreakdown(x.exampleJp)}</div></div><div class="vocab-study-actions"><button class="button ${stat.studied.includes(x.id)?'success':'soft'} small" type="button" data-action="toggle-vocab-studied" data-unit="${unitId}" data-id="${x.id}">${stat.studied.includes(x.id)?'✓':'學會'}</button></div></article>`,'vocab-study-list',true)}
        <div class="study-footer-cta"><h3>學完20字後進行測驗</h3><p>20 題答對 16 題合格。</p><button class="button success block" type="button" data-action="start-vocab-quiz" data-unit="${unitId}">開始20題測驗</button></div>
      </div></section>`);
  }

  function buildVocabQuiz(unit) {
    const items=shuffle(unit.items);
    return items.map((item,index)=>{
      if(unit.bookId==='VOCAB_GENERAL'&&item.situation){
        const {prompt,options,answer,note}=item.situation;
        return {itemId:item.id,type:'situation',prompt,options:shuffle([...options]),answer,note,selected:null};
      }
      const mode=index%2;
      if(visibleTranslationMatch(item.jp,item.zh)||(unit.bookId==='VOCAB_SIMILAR'&&mode===0)){
        const options=quizMeaningOptions(unit.items,item,x=>x.zh,x=>x.jp,true);
        return {itemId:item.id,type:'listening',prompt:item.jp,options,answer:item.zh,selected:null};
      }
      if(mode===0){
        const opts=quizMeaningOptions(unit.items,item);
        return {itemId:item.id,type:'jp-to-zh',prompt:item.jp,options:opts,answer:item.zh,selected:null};
      }
      const opts=quizMeaningOptions(unit.items,item,x=>x.jp,x=>x.zh);
      return {itemId:item.id,type:'zh-to-jp',prompt:item.zh,options:opts,answer:item.jp,selected:null};
    });
  }

  function startVocabQuiz(unitId) {
    const unit=vocabUnitMap.get(unitId); if(!canOpenVocabUnit(unit)) return;
    viewState.vocabQuiz={unitId,index:0,score:0,wrong:[],questions:buildVocabQuiz(unit),finished:false};
    renderVocabQuiz();
  }

  function renderVocabQuiz() {
    const qz=viewState.vocabQuiz; if(!qz) return;
    const unit=vocabUnitMap.get(qz.unitId); if(!canOpenVocabUnit(unit)) return;
    if(qz.finished) return renderVocabQuizResult();
    const q=qz.questions[qz.index];
    const item=unit.items.find(entry=>entry.id===q.itemId);
    const prompt=q.type==='situation'?`<small>情境應對</small><p>${escapeHTML(q.prompt)}</p>`:q.type==='listening'?quizListeningPrompt(item):`<div class="quiz-word">${q.type==='jp-to-zh'?knownLearnerText(q.prompt):escapeHTML(q.prompt)}</div><small>${q.type==='jp-to-zh'?'選擇繁體中文意思':'選擇日語'}</small>`;
    const feedback=q.selected===null?'':`<div class="feedback-box ${q.options[q.selected]===q.answer?'correct':'wrong'}" role="status"><strong>${q.options[q.selected]===q.answer?'答對了！':'正確答案：'+escapeHTML(q.answer)}</strong><p><span lang="ja">${learnerText(item,true)}</span>｜${escapeHTML(item.zh)}</p>${item.exampleJp?`<p><span lang="ja">${vocabularyExample(item)}</span><br>${escapeHTML(item.exampleZh)}</p>`:''}${q.note?`<p>${escapeHTML(q.note)}</p>`:''}</div>`;
    modalRoot.innerHTML=`<div class="modal-backdrop" data-action="close-modal"><section class="modal quiz-modal" role="dialog" aria-modal="true" data-modal-panel><header class="modal-header"><button class="modal-close" type="button" data-action="quit-vocab-quiz">×</button><div><h2>${escapeHTML(unit.titleZh)}</h2><small>${qz.index+1} / 20</small></div></header><div class="modal-body"><div class="quiz-progress">${progressBar((qz.index+1)/20*100)}</div><div class="quiz-prompt">${prompt}</div><div class="option-list">${q.options.map((opt,i)=>{let cls=''; if(q.selected!==null){if(opt===q.answer)cls='correct'; else if(i===q.selected)cls='wrong';} return `<button type="button" class="option-button ${cls}" data-action="vocab-quiz-answer" data-index="${i}" ${q.selected!==null?'disabled':''}>${q.type==='zh-to-jp'?knownLearnerText(opt):escapeHTML(opt)}</button>`}).join('')}</div>${feedback}${q.selected!==null?`<div class="quiz-next"><button class="button primary" type="button" data-action="vocab-quiz-next">${qz.index===19?'查看結果':'下一題 →'}</button></div>`:''}</div></section></div>`;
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
    const closingShelfTest=!!studyShelf&&!!modalRoot.querySelector('.quiz-modal');
    const closingProfile=!!$('#careerProfileForm',modalRoot);
    const returnTarget = toolboxReturnFocus||generalLessonsReturnFocus||(closingProfile?(profileReturnFocus?.isConnected?profileReturnFocus:main.querySelector('[data-action=edit-profile]')):null)||(closingShelfTest?studyShelf.testOrigin:null);
    if(closingProfile)profileReturnFocus=null;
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

  function inlineStudyPager(kind,index,total,attrs,next,where,allowFinish=false,previous='← 上一個'){
    return `<nav class="ctfe-inline-step" data-inline-step="${kind}" aria-label="${where}"><button class="button secondary" type="button" data-action="${kind}-prev" ${attrs} ${!index?'disabled':''}>${previous}</button><span aria-live="polite">${index+1} / ${total}</span><button class="button secondary" type="button" data-action="${kind}-next" ${attrs} ${!allowFinish&&index+1>=total?'disabled':''}>${next}</button></nav>`;
  }
  function focusStudyStep(kind,direction){
    const bar=main.querySelector('[data-inline-step="'+kind+'"]');
    if(!bar)return;
    const target=bar.querySelector('[data-action="'+kind+'-'+direction+'"]:not(:disabled)')||bar.querySelector('span');
    if(!target)return;
    if(target.tagName!=='BUTTON')target.tabIndex=-1;
    target.focus({preventScroll:true});
    const r=bar.getBoundingClientRect(), top=(document.querySelector('.app-header')?.getBoundingClientRect().bottom||0)+8;
    const bottom=(window.visualViewport?.height||window.innerHeight)-12;
    if(r.top<top||r.bottom>bottom)window.scrollBy({top:r.top-top,behavior:'instant'});
  }
  const quizStepPrompts={
    mini:'#ctfeMiniTitle',quiz:'.quiz-card .question-prompt',reading:'.reading-card',
    'career-quiz':'.career-quiz',particle:'.particle-question',
    gg:'#generalGrammarHeading',gr:'#generalReadingHeading',reg:'.career-quiz',
    'quick-quiz':'.quiz-prompt','grammar-quiz':'.quiz-prompt','vocab-quiz':'.quiz-prompt'
  };
  function guideQuizStep(action){
    const match=/^(.*)-(answer|next)$/.exec(action);
    if(!match||!Object.hasOwn(quizStepPrompts,match[1]))return;
    const [,type,step]=match;
    const shell=/^(quick|grammar|vocab)-quiz$/.test(type)?modalRoot.querySelector('.quiz-modal'):null;
    const root=(type==='mini'?miniReview?.box:shell)||main;
    const next=root.querySelector(`[data-action="${type}-next"]:not([data-quiz-inline])`);
    const feedback=next?.closest('.ctfe-mini-answer-row,.particle-feedback')||
      next?.previousElementSibling?.closest('.feedback-box,.career-feedback,.reading-result')||
      next?.parentElement?.previousElementSibling?.closest('.feedback-box,.career-feedback,.reading-result')||next;
    const prompt=root.querySelector(type==='mini'?'[data-mini-prompt]':quizStepPrompts[type])||(type==='mini'?root.querySelector('#ctfeMiniTitle'):null);
    if(step==='answer'&&next&&prompt&&!root.querySelector('[data-quiz-inline]')){
      const inline=document.createElement('div');inline.className='ctfe-quiz-inline';
      const button=next.cloneNode(true);button.removeAttribute('id');button.dataset.quizInline='true';
      inline.append(button);
      const quizPanel=next.closest('.particle-panel,.career-quiz,.reading-card');
      if(quizPanel)quizPanel.prepend(inline);else prompt.before(inline);
    }
    const target=step==='answer'?next:prompt;
    if(!target)return;
    if(step==='next'&&!target.hasAttribute('tabindex'))target.tabIndex=-1;
    target.focus({preventScroll:true});
    if(!window.matchMedia('(max-width: 760px)').matches)return;
    const r=(step==='answer'?feedback:target).getBoundingClientRect();
    const bottom=(window.visualViewport?.height||window.innerHeight)-12;
    const sr=shell?.getBoundingClientRect();
    const top=(sr?.top??document.querySelector('.app-header')?.getBoundingClientRect().bottom??0)+8;
    const limit=Math.min(sr?.bottom??bottom,bottom);
    const last=step==='answer'?Math.max(r.bottom,next.getBoundingClientRect().bottom):Math.min(r.bottom,r.top+72);
    if(r.top<top||last>limit){
      const delta=r.top<top||last-r.top>limit-top?r.top-top:last-limit;
      (shell||window).scrollBy({top:delta,behavior:'instant'});
    }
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
    studyShelfTrigger=actionEl;
    queueMicrotask(()=>{if(studyShelfTrigger===actionEl)studyShelfTrigger=null;});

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
      case 'study-shelf-back': backFromStudyShelf(); break;
      case 'close-learning-details': {
        const details=actionEl.closest('details');if(!details)break;
        details.open=false;details.querySelector('summary')?.focus();
        break;
      }
      case 'mini-return': returnFromMiniReview(); break;
      case 'mini-page-quiz': startMiniReview(actionEl.dataset.list,actionEl); break;
      case 'mini-answer':
        if(miniReview&&miniReview.selected===null){
          miniReview.selected=Number(actionEl.dataset.option);
          const item=miniReview.questions[miniReview.index];
          if(item?.options[miniReview.selected]===item.e.zh){
            miniReview.correct++;
            miniReview.coinKeys?.push(careerCoinItemKey(miniReview.coinJob,miniReview.coinKind,item.e));
          }
          renderMiniReview();
        }
        break;
      case 'mini-next':
        if(miniReview?.selected!=null){
          miniReview.index++;miniReview.selected=null;
          if(miniReview.index===miniReview.questions.length&&miniReview.coinKeys){
            careerCoinMark('mini',miniReview.coinKeys,{min:2,set:miniReview.coinSet});
          }
          renderMiniReview();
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
        careerLessonOrigin=null;
        listPositions.delete('career');
        if(profile){careerLevel=profile.level;careerGroup='all';careerTab=profile.job==='general'&&(!actionEl.dataset.tab||actionEl.dataset.tab==='phrases')?'general-path':actionEl.dataset.tab||'phrases';careerQuiz=null;interpSession=null;interpGroupsDone.clear();dialogueIndex=null;}
        setRoute({name:'career'});break;
      case 'general-speak-reveal':
      case 'general-speak-reset': handleGeneralSpeaking(action,actionEl);break;
      case 'interp-mode': interpMode=actionEl.dataset.mode;interpSession=null;interpGroupsDone.clear();renderCareer();
        if(hasGeneralSpeaking(careerLevel))$('[data-action="interp-mode"]')?.closest('details')?.setAttribute('open','');
        break;
      case 'interp-start': startInterp();break;
      case 'interp-reveal': if(interpSession){interpSession.revealed=true;renderCareer();}break;
      case 'interp-rate': if(interpSession?.revealed&&interpSession.i<interpSession.items.length){const item=interpSession.items[interpSession.i];interpGroupsDone.add(item.jp);if(actionEl.dataset.known==='1')interpSession.known++;else interpSession.missed.push(item);interpSession.i++;interpSession.revealed=false;renderCareer();}break;
      case 'interp-retry': if(interpSession?.missed.length){interpSession={items:shuffle(interpSession.missed),i:0,revealed:false,known:0,missed:[]};renderCareer();}break;
      case 'general-unit-words':
        if(profile?.job==='general'){listPositions.delete('career');careerTab='words';careerGroup=actionEl.dataset.group;renderCareer();$('#ctfeCareerTopic')?.focus();}
        break;
      case 'general-unit-return': {
        const key=actionEl.dataset.group;
        if(profile?.job!=='general'||generalAudience!=='business'||!authoredGeneralUnitWords.has(key))break;
        const level=key.split('-')[0];
        if(!generalTrackLevels().includes(level))break;
        listPositions.delete('career');careerLevel=level;careerGroup='all';careerTab='general-path';renderCareer();
        main.querySelector(`[data-action="general-unit-words"][data-group="${CSS.escape(key)}"]`)?.focus();
        break;
      }
      case 'general-path-scene': {
        if(profile?.job!=='general')break;
        const index=careerScenes('general',careerLevel).findIndex(e=>e.id===actionEl.dataset.scene);
        if(index<0)break;
        careerLessonOrigin=careerTab==='general-path'?{scene:actionEl.dataset.scene,scroll:window.scrollY}:null;
        generalDialogueTopic='all';dialogueIndex=index;careerTab='dialogue';renderCareer();$('#ctfeDialogueScene')?.focus();
        break;
      }
      case 'career-back-to-unit': {
        const origin=careerLessonOrigin;
        careerLessonOrigin=null;careerTab='general-path';renderCareer();
        const trigger=origin?.scene?main.querySelector(`[data-action="general-path-scene"][data-scene="${CSS.escape(origin.scene)}"]`):null;
        shelfPosition(trigger||main,origin?.scroll||0);break;
      }
      case 'dialogue-scene': dialogueIndex=Number(actionEl.dataset.index)||0;renderCareer();break;
      case 'career-tab': {
        careerLessonOrigin=null;listPositions.delete('career');careerTab=actionEl.dataset.tab;careerGroup='all';renderCareer();
        main.querySelector(`[data-action="career-tab"][data-tab="${CSS.escape(careerTab)}"]`)?.focus({preventScroll:true});break;
      }
      case 'career-level': careerLessonOrigin=null;listPositions.delete('career');if(actionEl.dataset.level==='all'||CAREER_LEVELS[actionEl.dataset.level]){careerLevel=actionEl.dataset.level;careerGroup='all';careerQuiz=null;interpSession=null;interpGroupsDone.clear();dialogueIndex=null;renderCareer();}break;
      case 'career-group': careerGroup=actionEl.dataset.group;renderCareer();break;
      case 'career-quiz-start': startCareerQuiz(actionEl.dataset.quizScope);break;
      case 'career-quiz-answer': if(careerQuiz&&careerQuiz.selected===null){const q=careerQuiz.qs[careerQuiz.i];careerQuiz.selected=Number(actionEl.dataset.option);if(q.options[careerQuiz.selected]===q.e.zh){careerQuiz.correct++;if(!q.scenario)recordExtraMastery(profile.job,q.kind,q.e.originalRewardJp||q.e.jp);}else if(generalBusiness()){(careerQuiz.mistakes ||= []).push({i:careerQuiz.i,selected:careerQuiz.selected});}renderCareer();}break;
      case 'career-quiz-next': if(careerQuiz&&careerQuiz.i<careerQuiz.qs.length&&careerQuiz.selected!==null){careerQuiz.i++;careerQuiz.selected=null;if(careerQuiz.i===careerQuiz.qs.length){
        const prior=gachaCoinBalance(state.toolCollection);
        if(careerQuiz.correct>=8)careerCoinMark('tests',[coinKey(profile.job,careerLevel)],{record:false});
        recordStudySession('career',prior);
      }renderCareer();}break;
      case 'reg-start': case 'reg-review': case 'reg-back': case 'reg-answer': case 'reg-next':
        if(viewState.route.name==='career')handleGeneralRegister(action,actionEl.dataset);break;
      case 'gg-open': case 'gg-library': case 'gg-unit': case 'gg-lesson': case 'gg-start': case 'gg-review': case 'gg-retry': case 'gg-answer': case 'gg-next':
        if(action==='gg-open'&&canUseGeneralGrammar())closeModal();
        if(action==='gg-open'||viewState.route.name==='general-grammar')handleGeneralGrammar(action,actionEl.dataset);break;
      case 'gr-open': case 'gr-library': case 'gr-unit': case 'gr-lesson': case 'gr-start': case 'gr-review': case 'gr-retry': case 'gr-answer': case 'gr-next':
        if(action==='gr-open'||viewState.route.name==='general-reading')handleGeneralReading(action,actionEl.dataset);break;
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
        const lessonId = actionEl.dataset.lesson;
        if(!lessonMap.has(lessonId))break;
        if(modalRoot.childElementCount)closeModal();
        const stat = getLessonStat(lessonId);
        viewState.quiz = null;
        setRoute({ name:'study', lessonId, index:Math.min(stat.lastIndex || 0, 19) });
        break;
      }
      case 'career-dialogue-prev': case 'career-dialogue-next': {
        const select=$('#ctfeDialogueScene',main);
        if(!select)break;
        const direction=action.endsWith('prev')?'prev':'next';
        const wanted=Number(select.value)+(direction==='prev'?-1:1);
        if(!Array.from(select.options).some(o=>Number(o.value)===wanted))break;
        stopCTFESpeech();dialogueIndex=wanted;renderCareer();focusStudyStep('career-dialogue',direction);
        break;
      }
      case 'study-prev': {
        const index = Math.max(0, Number(actionEl.dataset.index) - 1);
        setRoute({ name:'study', lessonId:actionEl.dataset.lesson, index }, { replace:true, scroll:false });
        focusStudyStep('study','prev');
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
          setRoute({ name:'study', lessonId, index:index + 1 }, { replace:true, scroll:false });
          focusStudyStep('study','next');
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
      case 'speak-headword-example': speakText(actionEl.dataset.text || '', false, true); break;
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
        const input = $('#vocabDictionarySearch', studyShelf?.page||modalRoot);
        viewState.dictionaryQuery = input ? input.value : '';
        viewState.dictionaryCategory = 'all';
        closeModal();
        setRoute({ name:'dictionary' });
        break;
      }
      case 'general-start-mistakes':
        startGeneralMistakeReview(actionEl.dataset.module);
        break;
      case 'general-search-quick': {
        if(!generalBusiness())break;
        const q=$('[data-global-search-modal-form] input',modalRoot)?.value?.trim()||'';
        openQuickPhraseCard(actionEl.dataset.card,actionEl.dataset.item,q);
        break;
      }
      case 'general-return-search':
        if(generalBusiness())openGlobalSearch(actionEl.dataset.query);
        break;
      case 'general-search-unit': {
        if(!generalBusiness())break;
        const {module,unit}=actionEl.dataset;
        if(module==='grammar'&&generalGrammar.some(u=>u.id===unit)){
          closeModal();handleGeneralGrammar('gg-open',{});handleGeneralGrammar('gg-unit',{unit});
        }else if(module==='reading'&&generalReading.some(u=>u.id===unit)){
          closeModal();handleGeneralReading('gr-open',{});handleGeneralReading('gr-unit',{unit});
        }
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
      case 'jump-to-radio': {
        const card=main.querySelector('.home-page > [data-radio-home]');
        if(!card)break;
        card.setAttribute('tabindex','-1');
        card.focus({preventScroll:true});
        const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
        card.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
        break;
      }
      case 'jump-to-lessons': {
        if(actionEl.dataset.library==='everyday'){listPositions.delete('lessons-modal');openGeneralLessonLibrary(actionEl,true);break;}
        listPositions.delete('lessons-modal');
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
      case 'animal-draw': drawAnimal(actionEl);break;
      case 'animal-reveal': revealAnimal();break;
      case 'animal-retry': renderAnimals();break;
      case 'animal-jump': {
        const series=animalTabs.find(([key])=>key===actionEl.dataset.series)?.[0];
        if(series){const h=document.getElementById('animal-series-'+series);h?.focus({preventScroll:true});h?.scrollIntoView({block:'start'});}
        break;
      }
      case 'owned-animal-step': stepOwnedAnimal(actionEl); break;
      case 'owned-tool-step': stepOwnedTool(actionEl); break;
      case 'open-word-goal': openWordGoalModal(); break;
      case 'open-vocab-library': openVocabularyLibraryModal(actionEl.dataset.book || ''); break;
      case 'open-vocab-unit': openVocabularyUnit(actionEl.dataset.unit); break;
      case 'open-vocab-review': openVocabularyUnit(actionEl.dataset.unit); break;
      case 'toggle-vocab-studied': { const unitId=actionEl.dataset.unit; const stat=getVocabStat(unitId); const id=actionEl.dataset.id; stat.studied=stat.studied.includes(id)?stat.studied.filter(x=>x!==id):[...stat.studied,id]; saveState(); openVocabularyUnit(unitId); break; }
      case 'start-vocab-quiz': if(studyShelf)studyShelf.testOrigin=actionEl; startVocabQuiz(actionEl.dataset.unit); break;
      case 'vocab-quiz-answer': answerVocabQuiz(Number(actionEl.dataset.index)); break;
      case 'vocab-quiz-next': nextVocabQuiz(); break;

      case 'retry-vocab-quiz': startVocabQuiz(actionEl.dataset.unit); break;
      case 'quit-vocab-quiz': if(confirm('要離開目前的單字測驗嗎？尚未完成的成績不會保存。')){const id=viewState.vocabQuiz?.unitId;viewState.vocabQuiz=null; if(studyShelf?.key==='unit:'+id)closeModal();else openVocabularyLibraryModal(vocabUnitMap.get(id)?.bookId||'');} break;
      case 'open-quick-japanese': openQuickJapaneseModal(); break;
      case 'open-quick-card': openQuickPhraseCard(actionEl.dataset.card); break;
      case 'open-quick-review': openQuickPhraseCard(actionEl.dataset.card); break;
      case 'start-quick-quiz': startQuickPhraseQuiz(actionEl.dataset.card); break;
      case 'quick-quiz-answer': answerQuickPhraseQuiz(Number(actionEl.dataset.index)); break;
      case 'quick-quiz-next': nextQuickPhraseQuiz(); break;
      case 'quick-quiz-listen': { const session=viewState.quickQuiz; const card=session?allQuickCards.find(item=>item.id===session.cardId):null; const question=session?session.questions[session.index]:null; const item=question&&card?card.items.find(candidate=>candidate.id===question.itemId):null; if(item)speakText(item.jp); break; }
      case 'quit-quick-quiz': if(confirm('要離開目前的小測驗嗎？尚未完成的成績不會保存。')){viewState.quickQuiz=null;closeModal();} break;
      case 'toggle-quick-complete': { const id=actionEl.dataset.card; state.quickPhraseDone=Array.isArray(state.quickPhraseDone)?state.quickPhraseDone:[]; state.quickPhraseDone=state.quickPhraseDone.includes(id)?state.quickPhraseDone.filter(x=>x!==id):[...state.quickPhraseDone,id]; saveState(); openQuickPhraseCard(id); toast(state.quickPhraseDone.includes(id)?'已標記完成':'已取消完成'); break; }
      case 'open-grammar-guide': openGrammarGuide(); break;
      case 'open-grammar-point': openGrammarPoint(actionEl.dataset.grammar, actionEl.dataset.source || ''); break;
      case 'start-grammar-quiz': if(studyShelf)studyShelf.testOrigin=actionEl; startGrammarQuiz(actionEl.dataset.grammar, actionEl.dataset.mode); break;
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
          generalGrammarQuiz = generalGrammarUnit = null;
          careerTab = "phrases"; careerGroup = "all"; particleTab = "learn"; particleQuizMode = "10";
          homeToolNotice = null;
          setRoute({ name:'home' }, { replace:true });
          toast('學習紀錄已清除');
        }
        break;
    }
    guideQuizStep(action);
  });

  document.addEventListener('keydown', event => {
    if(event.key==='Escape'&&$('#careerProfileForm',modalRoot)){event.preventDefault();closeModal();return;}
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

    if(event.target.matches('#careerProfileForm :is([name="course-kind"],[name="general-track"],[name="job"])')){updateProfileLevels();return;}
    if(event.target.matches('[data-general-dialogue-topic]')){generalDialogueTopic=event.target.value;dialogueIndex=0;renderCareer();$('#generalDialogueTopic')?.focus();return;}
    if(event.target.matches('[data-general-audience]')){careerLessonOrigin=null;if(!generalAudiences().includes(event.target.value))return;generalAudience=event.target.value;try{localStorage.setItem(GENERAL_TRACK_KEY,generalAudience);}catch(_){}if(!generalTrackLevels().includes(careerLevel))careerLevel=generalTrackLevels()[0]||'basic';careerGroup='all';dialogueIndex=null;careerQuiz=null;interpSession=null;interpGroupsDone.clear();listPositions.delete('career');renderCareer();$('#generalAudience')?.focus();return;}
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
    if(event.target.id==='careerProfileForm'){
      event.preventDefault();
      const d=new FormData(event.target), name=String(d.get('nickname')||'').trim();
      const selected=profileCourseSelection(d.get('course-kind'),d.get('job'),d.get('general-track'));
      if(!name||!selected){toast('請完成課程選擇並輸入暱稱。');return;}
      const {job,track}=selected, level=String(d.get('level')||'basic');
      const nextTrack=track||generalAudience;
      if(!CAREER_LEVELS[level]||(job==='general'&&!generalTrackLevels(nextTrack).includes(level)))return;
      const old=profile?.job,oldLevel=profile?.level,oldTrack=generalAudience,oldViewLevel=careerLevel;
      let first=false, before=0, next;
      try{
        const saved=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null');
        first=!profile&&!profileDraft&&!saved?.name;
        before=gachaCoinBalance(state.toolCollection);
        next={name,gender:String(d.get('gender')||'unspecified'),job,level,welcomeCoins:first||profile?.welcomeCoins===true||saved?.welcomeCoins===true,starterCreditIncluded:state.welcomeOwnsStarter||profile?.starterCreditIncluded===true||saved?.starterCreditIncluded===true};
        localStorage.setItem(PROFILE_KEY,JSON.stringify(next));
      }catch(_){toast('無法儲存設定，請確認瀏覽器儲存設定後再試。');return;}
      profile=next;careerLevel=level;profileDraft=null;
      if(job==='general'){generalAudience=nextTrack;try{localStorage.setItem(GENERAL_TRACK_KEY,generalAudience);}catch(_){}}
      if(old!==job||oldLevel!==level||oldTrack!==generalAudience||oldViewLevel!==level){listPositions.delete('career');careerQuiz=null;interpSession=null;interpGroupsDone.clear();dialogueIndex=null;careerTab=job==='general'?'general-path':'phrases';careerGroup='all';}
      closeModal();render();
      if(first){
        const balance=toolCollectionSummary().balance;
        if(balance>before)showWelcomeReward(balance-before,balance);
        else toast('註冊完成！');
      }
      awardDailyLogin();
      return;
    }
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
  window.addEventListener('popstate', event => {
    if(miniReview&&location.hash===miniReview.source&&!event.state?.ctfeMini){
      unmountMiniReview(true);return;
    }
    if(!miniReview&&recentMiniReview&&event.state?.ctfeMini===recentMiniReview.id&&recentMiniReview.trigger.isConnected){
      mountMiniReview(recentMiniReview);return;
    }
    if(miniReview)unmountMiniReview(false);
    if(resumeShelfHistory(event.state?.ctfeShelf))return;
    stopCTFESpeech();
    if(modalRoot.childElementCount)closeModal();
    viewState.route = routeFromHash();
    render();
  });

  if ('speechSynthesis' in window) {
    refreshVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }

  const countVisitOnReturn=()=>{if(document.hidden)return;const prior=gachaCoinBalance(state.toolCollection);if(recordGachaVisit())checkMilestoneReward(true,prior);};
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
  const openingBalance=gachaCoinBalance(state.toolCollection);
  recordGachaVisit();
  checkMilestoneReward(!!profile,openingBalance);
  window.RadioUI?.init?.();
  updateNetworkBadge();
  viewState.route = routeFromHash();
  try { history.replaceState(viewState.route, '', routeToHash(viewState.route)); } catch (error) { location.hash = routeToHash(viewState.route); }
  render();
  if(!profile&&!$("#careerProfileForm")) openProfile(true);
  awardManualUpdate();
  document.addEventListener('visibilitychange',awardDailyLogin);
  window.addEventListener('pageshow',awardDailyLogin);
  awardDailyLogin();
})();
