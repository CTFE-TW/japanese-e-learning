(function (global) {
  'use strict';

  const MODULE_ID = 'jitsuyou-kana-next-tw';
  const STORAGE_KEY = 'jitsuyou.nihongo.tw.kana-next.v040';
  const SCHEMA_VERSION = 1;

  const soundItem = (
    id,
    hiragana,
    katakana,
    reading,
    zhuyin,
    wordJa,
    wordKana,
    wordZhuyin,
    wordZhTw,
    noteZhTw = ''
  ) => ({
    id,
    hiragana,
    katakana,
    reading,
    zhuyin_approx: zhuyin,
    representative_word: {
      ja: wordJa,
      kana: wordKana,
      zhuyin_approx: wordZhuyin,
      zh_tw: wordZhTw
    },
    speech_text_ja: wordJa,
    note_zh_tw: noteZhTw
  });

  const GROUPS = [
    {
      id: 'dakuon',
      order: 1,
      title_zh_tw: '濁音',
      title_ja: '濁音',
      character_list: [
        'が・ぎ・ぐ・げ・ご',
        'ざ・じ・ず・ぜ・ぞ',
        'だ・ぢ・づ・で・ど',
        'ば・び・ぶ・べ・ぼ',
        'ガ・ギ・グ・ゲ・ゴ',
        'ザ・ジ・ズ・ゼ・ゾ',
        'ダ・ヂ・ヅ・デ・ド',
        'バ・ビ・ブ・ベ・ボ'
      ],
      explanation_zh_tw: '在清音假名的右上角加上濁點「゛」，聲音會帶有較明顯的振動。依序學習 が行、ざ行、だ行與ば行。',
      pronunciation_note_zh_tw: '先確認濁點的位置，再把每個音讀短、讀清楚。標準日語中的「ぢ」通常和「じ」同音，「づ」通常和「ず」同音，但拼法仍要按照單字記住。',
      items: [
        soundItem('dakuon-ga', 'が', 'ガ', 'ga', 'ㄍㄚ', '学校', 'がっこう', 'ㄍㄚ・〔停一拍〕・ㄎㄛː', '學校'),
        soundItem('dakuon-gi', 'ぎ', 'ギ', 'gi', 'ㄍㄧ', '銀行', 'ぎんこう', 'ㄍㄧ・ㄣ・ㄎㄛː', '銀行'),
        soundItem('dakuon-gu', 'ぐ', 'グ', 'gu', 'ㄍㄨ', '具合', 'ぐあい', 'ㄍㄨ・ㄚ・ㄧ', '狀況'),
        soundItem('dakuon-ge', 'げ', 'ゲ', 'ge', 'ㄍㄝ', '元気', 'げんき', 'ㄍㄝ・ㄣ・ㄎㄧ', '有精神；狀況好'),
        soundItem('dakuon-go', 'ご', 'ゴ', 'go', 'ㄍㄛ', 'ご飯', 'ごはん', 'ㄍㄛ・ㄏㄚ・ㄣ', '飯；餐點'),
        soundItem('dakuon-za', 'ざ', 'ザ', 'za', 'ㄗㄚ', '雑誌', 'ざっし', 'ㄗㄚ・〔停一拍〕・ㄒㄧ', '雜誌'),
        soundItem('dakuon-ji', 'じ', 'ジ', 'ji', 'ㄐㄧ', '時間', 'じかん', 'ㄐㄧ・ㄎㄚ・ㄣ', '時間'),
        soundItem('dakuon-zu', 'ず', 'ズ', 'zu', 'ㄗㄨ', '水', 'みず', 'ㄇㄧ・ㄗㄨ', '水'),
        soundItem('dakuon-ze', 'ぜ', 'ゼ', 'ze', 'ㄗㄝ', '全部', 'ぜんぶ', 'ㄗㄝ・ㄣ・ㄅㄨ', '全部'),
        soundItem('dakuon-zo', 'ぞ', 'ゾ', 'zo', 'ㄗㄛ', '象', 'ぞう', 'ㄗㄛː', '大象'),
        soundItem('dakuon-da', 'だ', 'ダ', 'da', 'ㄉㄚ', '大丈夫', 'だいじょうぶ', 'ㄉㄚ・ㄧ・ㄐㄧㄛː・ㄅㄨ', '沒問題'),
        soundItem('dakuon-di', 'ぢ', 'ヂ', 'ji', 'ㄐㄧ', '縮む', 'ちぢむ', 'ㄑㄧ・ㄐㄧ・ㄇㄨ', '縮小', '標準日語通常讀得和「じ」相同。'),
        soundItem('dakuon-du', 'づ', 'ヅ', 'zu', 'ㄗㄨ', '続く', 'つづく', 'ㄘㄨ・ㄗㄨ・ㄎㄨ', '持續', '標準日語通常讀得和「ず」相同。'),
        soundItem('dakuon-de', 'で', 'デ', 'de', 'ㄉㄝ', '電気', 'でんき', 'ㄉㄝ・ㄣ・ㄎㄧ', '電；電力'),
        soundItem('dakuon-do', 'ど', 'ド', 'do', 'ㄉㄛ', '道具', 'どうぐ', 'ㄉㄛː・ㄍㄨ', '工具'),
        soundItem('dakuon-ba', 'ば', 'バ', 'ba', 'ㄅㄚ', '番号', 'ばんごう', 'ㄅㄚ・ㄣ・ㄍㄛː', '號碼'),
        soundItem('dakuon-bi', 'び', 'ビ', 'bi', 'ㄅㄧ', '病院', 'びょういん', 'ㄅㄧㄛː・ㄧ・ㄣ', '醫院'),
        soundItem('dakuon-bu', 'ぶ', 'ブ', 'bu', 'ㄅㄨ', '部品', 'ぶひん', 'ㄅㄨ・ㄏㄧ・ㄣ', '零件'),
        soundItem('dakuon-be', 'べ', 'ベ', 'be', 'ㄅㄝ', '弁当', 'べんとう', 'ㄅㄝ・ㄣ・ㄊㄛː', '便當'),
        soundItem('dakuon-bo', 'ぼ', 'ボ', 'bo', 'ㄅㄛ', '帽子', 'ぼうし', 'ㄅㄛː・ㄒㄧ', '帽子')
      ]
    },
    {
      id: 'handakuon',
      order: 2,
      title_zh_tw: '半濁音',
      title_ja: '半濁音',
      character_list: ['ぱ・ぴ・ぷ・ぺ・ぽ', 'パ・ピ・プ・ペ・ポ'],
      explanation_zh_tw: '在 は行假名的右上角加上半濁點「゜」，就會變成 pa、pi、pu、pe、po。',
      pronunciation_note_zh_tw: '雙唇先輕輕閉合，再快速放開。不要把半濁點和濁點看成同一個符號。',
      items: [
        soundItem('handakuon-pa', 'ぱ', 'パ', 'pa', 'ㄆㄚ', 'パン', 'ぱん', 'ㄆㄚ・ㄣ', '麵包'),
        soundItem('handakuon-pi', 'ぴ', 'ピ', 'pi', 'ㄆㄧ', 'ピンク', 'ぴんく', 'ㄆㄧ・ㄣ・ㄎㄨ', '粉紅色'),
        soundItem('handakuon-pu', 'ぷ', 'プ', 'pu', 'ㄆㄨ', 'プリン', 'ぷりん', 'ㄆㄨ・ㄌㄧ・ㄣ', '布丁'),
        soundItem('handakuon-pe', 'ぺ', 'ペ', 'pe', 'ㄆㄝ', 'ペン', 'ぺん', 'ㄆㄝ・ㄣ', '筆'),
        soundItem('handakuon-po', 'ぽ', 'ポ', 'po', 'ㄆㄛ', 'ポンプ', 'ぽんぷ', 'ㄆㄛ・ㄣ・ㄆㄨ', '幫浦')
      ]
    },
    {
      id: 'yoon',
      order: 3,
      title_zh_tw: '拗音',
      title_ja: '拗音',
      character_list: [
        'きゃ・きゅ・きょ', 'ぎゃ・ぎゅ・ぎょ',
        'しゃ・しゅ・しょ', 'じゃ・じゅ・じょ',
        'ちゃ・ちゅ・ちょ', 'にゃ・にゅ・にょ',
        'ひゃ・ひゅ・ひょ', 'びゃ・びゅ・びょ', 'ぴゃ・ぴゅ・ぴょ',
        'みゃ・みゅ・みょ', 'りゃ・りゅ・りょ'
      ],
      explanation_zh_tw: '把 き、し、ち 等 i 段音和小寫的 ゃ、ゅ、ょ連在一起，合成一拍。片假名也使用小寫的 ャ、ュ、ョ。',
      pronunciation_note_zh_tw: '「きゃ」要在一拍內連續讀完，不要拆成「き・や」兩拍。先慢慢連音，再保持一拍的長度。',
      items: [
        soundItem('yoon-kya', 'きゃ', 'キャ', 'kya', 'ㄎㄧㄚ', '客', 'きゃく', 'ㄎㄧㄚ・ㄎㄨ', '客人'),
        soundItem('yoon-kyu', 'きゅ', 'キュ', 'kyu', 'ㄎㄧㄨ', '九', 'きゅう', 'ㄎㄧㄨː', '九'),
        soundItem('yoon-kyo', 'きょ', 'キョ', 'kyo', 'ㄎㄧㄛ', '去年', 'きょねん', 'ㄎㄧㄛ・ㄋㄝ・ㄣ', '去年'),
        soundItem('yoon-gya', 'ぎゃ', 'ギャ', 'gya', 'ㄍㄧㄚ', '逆', 'ぎゃく', 'ㄍㄧㄚ・ㄎㄨ', '相反'),
        soundItem('yoon-gyu', 'ぎゅ', 'ギュ', 'gyu', 'ㄍㄧㄨ', '牛乳', 'ぎゅうにゅう', 'ㄍㄧㄨː・ㄋㄧㄨː', '牛奶'),
        soundItem('yoon-gyo', 'ぎょ', 'ギョ', 'gyo', 'ㄍㄧㄛ', '餃子', 'ぎょうざ', 'ㄍㄧㄛː・ㄗㄚ', '日式煎餃'),
        soundItem('yoon-sha', 'しゃ', 'シャ', 'sha', 'ㄒㄧㄚ', '写真', 'しゃしん', 'ㄒㄧㄚ・ㄒㄧ・ㄣ', '照片'),
        soundItem('yoon-shu', 'しゅ', 'シュ', 'shu', 'ㄒㄧㄨ', '修理', 'しゅうり', 'ㄒㄧㄨː・ㄌㄧ', '維修'),
        soundItem('yoon-sho', 'しょ', 'ショ', 'sho', 'ㄒㄧㄛ', '食堂', 'しょくどう', 'ㄒㄧㄛ・ㄎㄨ・ㄉㄛː', '餐廳；食堂'),
        soundItem('yoon-ja', 'じゃ', 'ジャ', 'ja', 'ㄐㄧㄚ', '邪魔', 'じゃま', 'ㄐㄧㄚ・ㄇㄚ', '打擾；妨礙'),
        soundItem('yoon-ju', 'じゅ', 'ジュ', 'ju', 'ㄐㄧㄨ', '十', 'じゅう', 'ㄐㄧㄨː', '十'),
        soundItem('yoon-jo', 'じょ', 'ジョ', 'jo', 'ㄐㄧㄛ', '女性', 'じょせい', 'ㄐㄧㄛ・ㄙㄝː', '女性'),
        soundItem('yoon-cha', 'ちゃ', 'チャ', 'cha', 'ㄑㄧㄚ', 'お茶', 'おちゃ', 'ㄛ・ㄑㄧㄚ', '茶'),
        soundItem('yoon-chu', 'ちゅ', 'チュ', 'chu', 'ㄑㄧㄨ', '注意', 'ちゅうい', 'ㄑㄧㄨː・ㄧ', '注意'),
        soundItem('yoon-cho', 'ちょ', 'チョ', 'cho', 'ㄑㄧㄛ', 'ちょうど', 'ちょうど', 'ㄑㄧㄛː・ㄉㄛ', '剛好'),
        soundItem('yoon-nya', 'にゃ', 'ニャ', 'nya', 'ㄋㄧㄚ', 'にゃんこ', 'にゃんこ', 'ㄋㄧㄚ・ㄣ・ㄎㄛ', '小貓'),
        soundItem('yoon-nyu', 'にゅ', 'ニュ', 'nyu', 'ㄋㄧㄨ', '入学', 'にゅうがく', 'ㄋㄧㄨː・ㄍㄚ・ㄎㄨ', '入學'),
        soundItem('yoon-nyo', 'にょ', 'ニョ', 'nyo', 'ㄋㄧㄛ', '尿', 'にょう', 'ㄋㄧㄛː', '尿液'),
        soundItem('yoon-hya', 'ひゃ', 'ヒャ', 'hya', 'ㄏㄧㄚ', '百', 'ひゃく', 'ㄏㄧㄚ・ㄎㄨ', '一百'),
        soundItem('yoon-hyu', 'ひゅ', 'ヒュ', 'hyu', 'ㄏㄧㄨ', 'ヒューズ', 'ひゅーず', 'ㄏㄧㄨː・ㄗㄨ', '保險絲'),
        soundItem('yoon-hyo', 'ひょ', 'ヒョ', 'hyo', 'ㄏㄧㄛ', '表', 'ひょう', 'ㄏㄧㄛː', '表格'),
        soundItem('yoon-bya', 'びゃ', 'ビャ', 'bya', 'ㄅㄧㄚ', '三百', 'さんびゃく', 'ㄙㄚ・ㄣ・ㄅㄧㄚ・ㄎㄨ', '三百'),
        soundItem('yoon-byu', 'びゅ', 'ビュ', 'byu', 'ㄅㄧㄨ', 'ビュー', 'びゅー', 'ㄅㄧㄨː', '景觀；檢視畫面'),
        soundItem('yoon-byo', 'びょ', 'ビョ', 'byo', 'ㄅㄧㄛ', '病院', 'びょういん', 'ㄅㄧㄛː・ㄧ・ㄣ', '醫院'),
        soundItem('yoon-pya', 'ぴゃ', 'ピャ', 'pya', 'ㄆㄧㄚ', '八百', 'はっぴゃく', 'ㄏㄚ・〔停一拍〕・ㄆㄧㄚ・ㄎㄨ', '八百'),
        soundItem('yoon-pyu', 'ぴゅ', 'ピュ', 'pyu', 'ㄆㄧㄨ', 'ピュア', 'ぴゅあ', 'ㄆㄧㄨ・ㄚ', '純淨；純粹'),
        soundItem('yoon-pyo', 'ぴょ', 'ピョ', 'pyo', 'ㄆㄧㄛ', 'ぴょんぴょん', 'ぴょんぴょん', 'ㄆㄧㄛ・ㄣ・ㄆㄧㄛ・ㄣ', '蹦蹦跳'),
        soundItem('yoon-mya', 'みゃ', 'ミャ', 'mya', 'ㄇㄧㄚ', '脈', 'みゃく', 'ㄇㄧㄚ・ㄎㄨ', '脈搏'),
        soundItem('yoon-myu', 'みゅ', 'ミュ', 'myu', 'ㄇㄧㄨ', 'ミュージック', 'みゅーじっく', 'ㄇㄧㄨː・ㄐㄧ・〔停一拍〕・ㄎㄨ', '音樂'),
        soundItem('yoon-myo', 'みょ', 'ミョ', 'myo', 'ㄇㄧㄛ', '名字', 'みょうじ', 'ㄇㄧㄛː・ㄐㄧ', '姓氏'),
        soundItem('yoon-rya', 'りゃ', 'リャ', 'rya', 'ㄌㄧㄚ', '略', 'りゃく', 'ㄌㄧㄚ・ㄎㄨ', '省略；概要'),
        soundItem('yoon-ryu', 'りゅ', 'リュ', 'ryu', 'ㄌㄧㄨ', '留学', 'りゅうがく', 'ㄌㄧㄨː・ㄍㄚ・ㄎㄨ', '留學'),
        soundItem('yoon-ryo', 'りょ', 'リョ', 'ryo', 'ㄌㄧㄛ', '旅行', 'りょこう', 'ㄌㄧㄛ・ㄎㄛː', '旅行')
      ]
    },
    {
      id: 'sokuon',
      order: 4,
      title_zh_tw: '促音',
      title_ja: '促音',
      character_list: ['っ', 'ッ'],
      explanation_zh_tw: '小寫的「っ／ッ」本身不發出獨立母音。讀到這裡時，在下一個子音之前保留一拍。',
      pronunciation_note_zh_tw: '一拍不是完全省略。請先用手打拍子，在停頓的位置保留一拍，再讀下一個子音。',
      items: [
        soundItem('sokuon-k', 'っか', 'ッカ', 'kka', '〔停一拍〕・ㄎㄚ', '学校', 'がっこう', 'ㄍㄚ・〔停一拍〕・ㄎㄛː', '學校'),
        soundItem('sokuon-t', 'って', 'ッテ', 'tte', '〔停一拍〕・ㄊㄝ', '切手', 'きって', 'ㄎㄧ・〔停一拍〕・ㄊㄝ', '郵票'),
        soundItem('sokuon-s', 'っし', 'ッシ', 'sshi', '〔停一拍〕・ㄒㄧ', '雑誌', 'ざっし', 'ㄗㄚ・〔停一拍〕・ㄒㄧ', '雜誌'),
        soundItem('sokuon-p', 'っぱ', 'ッパ', 'ppa', '〔停一拍〕・ㄆㄚ', 'いっぱい', 'いっぱい', 'ㄧ・〔停一拍〕・ㄆㄚ・ㄧ', '滿滿的；一杯'),
        soundItem('sokuon-d', 'っど', 'ッド', 'ddo', '〔停一拍〕・ㄉㄛ', 'ベッド', 'べっど', 'ㄅㄝ・〔停一拍〕・ㄉㄛ', '床')
      ]
    },
    {
      id: 'choon',
      order: 5,
      title_zh_tw: '長音',
      title_ja: '長音',
      character_list: ['ああ', 'いい', 'うう', 'えい', 'おう', 'ー'],
      explanation_zh_tw: '長音會把母音延長一拍。平假名常用母音假名表示，片假名常使用長音符號「ー」。',
      pronunciation_note_zh_tw: '短音是一拍，長音是兩拍。日語的音長可能改變意思，所以不要只把它理解成說得比較慢。',
      items: [
        soundItem('choon-aa', 'ああ', 'アー', 'aa', 'ㄚː', 'お母さん', 'おかあさん', 'ㄛ・ㄎㄚː・ㄙㄚ・ㄣ', '媽媽'),
        soundItem('choon-ii', 'いい', 'イー', 'ii', 'ㄧː', 'お兄さん', 'おにいさん', 'ㄛ・ㄋㄧː・ㄙㄚ・ㄣ', '哥哥'),
        soundItem('choon-uu', 'うう', 'ウー', 'uu', 'ㄨː', '空気', 'くうき', 'ㄎㄨː・ㄎㄧ', '空氣'),
        soundItem('choon-ei', 'えい', 'エー', 'ei／eː', 'ㄝː', '先生', 'せんせい', 'ㄙㄝ・ㄣ・ㄙㄝː', '老師'),
        soundItem('choon-ou', 'おう', 'オー', 'ou／oː', 'ㄛː', '工場', 'こうじょう', 'ㄎㄛː・ㄐㄧㄛː', '工廠'),
        soundItem('choon-mark', 'ー', 'ー', '長音符號', '前一個母音延長一拍', 'コーヒー', 'こーひー', 'ㄎㄛː・ㄏㄧː', '咖啡')
      ]
    }
  ];

  GROUPS.forEach((group) => {
    group.speech_text_ja = group.items.map((item) => item.hiragana).join('、');
    group.character_list_hiragana = group.items.map((item) => item.hiragana);
    group.character_list_katakana = group.items.map((item) => item.katakana);
    group.reading_list = group.items.map((item) => item.reading);
    group.zhuyin_approx_list = group.items.map((item) => item.zhuyin_approx);
    group.representative_words = group.items.map((item) => ({ ...item.representative_word }));
  });

  const DATA = {
    format: 'jitsuyou-kana-next-tw-v040',
    version: '0.4.0',
    locale: 'zh-TW',
    module_id: MODULE_ID,
    storage_key: STORAGE_KEY,
    prerequisite: {
      module_id: 'akigusa-kana-basic92-tw',
      label_zh_tw: '完成平假名與片假名基本 92 字後開始'
    },
    display_order: ['日語', '平假名', '注音近似', '繁體中文'],
    zhuyin_notice_zh_tw: '注音只提供台灣初學者記憶發音的近似提示，不能完全代替日語原音。請搭配日語語音練習。',
    groups: GROUPS
  };

  function deepFreeze(value) {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
    return value;
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function escapeHTML(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const GROUP_IDS = GROUPS.map((group) => group.id);

  function emptyProgress() {
    const groups = {};
    GROUP_IDS.forEach((id) => {
      groups[id] = { completed: false, completed_at: null };
    });
    return {
      schema_version: SCHEMA_VERSION,
      module_id: MODULE_ID,
      groups,
      updated_at: null
    };
  }

  function normalizeProgress(value) {
    const normalized = emptyProgress();
    const source = value && typeof value === 'object' ? value : {};
    GROUP_IDS.forEach((id) => {
      const entry = source.groups && typeof source.groups[id] === 'object'
        ? source.groups[id]
        : null;
      const completedFromArray = Array.isArray(source.completed_groups) && source.completed_groups.includes(id);
      const completed = Boolean(entry?.completed || completedFromArray);
      normalized.groups[id] = {
        completed,
        completed_at: completed && typeof entry?.completed_at === 'string' ? entry.completed_at : null
      };
    });
    normalized.updated_at = typeof source.updated_at === 'string' ? source.updated_at : null;
    return normalized;
  }

  let memoryProgress = emptyProgress();
  const subscribers = new Set();

  function readStoredProgress() {
    try {
      if (global.localStorage && typeof global.localStorage.getItem === 'function') {
        const raw = global.localStorage.getItem(STORAGE_KEY);
        memoryProgress = raw ? normalizeProgress(JSON.parse(raw)) : emptyProgress();
      }
    } catch (_) {
      memoryProgress = normalizeProgress(memoryProgress);
    }
    return normalizeProgress(memoryProgress);
  }

  function progressSummary(progress) {
    const completedGroups = GROUP_IDS.filter((id) => progress.groups[id].completed);
    return {
      ...clone(progress),
      completed_groups: completedGroups,
      completed_count: completedGroups.length,
      total_count: GROUP_IDS.length,
      all_complete: completedGroups.length === GROUP_IDS.length
    };
  }

  function getProgress() {
    return progressSummary(readStoredProgress());
  }

  function notifyProgress(progress) {
    subscribers.forEach((listener) => {
      try { listener(clone(progress)); } catch (_) {}
    });
    if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
      global.dispatchEvent(new global.CustomEvent('jitsuyou-kana-next-progress-change', {
        detail: clone(progress)
      }));
    }
  }

  function saveProgress(value) {
    const normalized = normalizeProgress(value);
    memoryProgress = normalized;
    try {
      global.localStorage?.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch (_) {}
    const summary = progressSummary(normalized);
    notifyProgress(summary);
    return summary;
  }

  function setGroupComplete(groupId, completed = true) {
    if (!GROUP_IDS.includes(groupId)) {
      throw new RangeError(`Unknown kana-next group: ${groupId}`);
    }
    const progress = readStoredProgress();
    const now = new Date().toISOString();
    progress.groups[groupId] = {
      completed: Boolean(completed),
      completed_at: completed ? progress.groups[groupId].completed_at || now : null
    };
    progress.updated_at = now;
    return saveProgress(progress);
  }

  function isGroupComplete(groupId) {
    if (!GROUP_IDS.includes(groupId)) return false;
    return getProgress().groups[groupId].completed;
  }

  function importProgress(value) {
    const normalized = normalizeProgress(value);
    normalized.updated_at = new Date().toISOString();
    return saveProgress(normalized);
  }

  function resetProgress() {
    try { global.localStorage?.removeItem(STORAGE_KEY); } catch (_) {}
    memoryProgress = emptyProgress();
    const summary = progressSummary(memoryProgress);
    notifyProgress(summary);
    return summary;
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') throw new TypeError('listener must be a function');
    subscribers.add(listener);
    return () => subscribers.delete(listener);
  }

  function speakJapanese(text, onUnavailable) {
    if (!global.speechSynthesis || typeof global.SpeechSynthesisUtterance !== 'function') {
      onUnavailable?.();
      return false;
    }
    const utterance = new global.SpeechSynthesisUtterance(String(text));
    utterance.lang = 'ja-JP';
    utterance.rate = 0.82;
    const voices = global.speechSynthesis.getVoices?.() || [];
    const voice = voices.find((item) => String(item.lang || '').toLowerCase().startsWith('ja'));
    if (voice) utterance.voice = voice;
    global.speechSynthesis.cancel();
    global.speechSynthesis.speak(utterance);
    return true;
  }

  const STYLE = `
    :host{--kn-bg:#f3f6fa;--kn-card:#fff;--kn-ink:#14283b;--kn-muted:#647586;--kn-line:#d7e1ea;--kn-primary:#296b99;--kn-primary-dark:#174b70;--kn-primary-soft:#e6eff6;--kn-accent:#527d9b;--kn-accent-soft:#edf3f7;display:block;color:var(--kn-ink);font-family:system-ui,-apple-system,"Noto Sans TC","Segoe UI",sans-serif}
    *{box-sizing:border-box}
    button{font:inherit}
    .kn-shell{background:var(--kn-bg);border:1px solid var(--kn-line);border-radius:3px;overflow:hidden;box-shadow:0 7px 20px rgba(20,44,64,.055)}
    .kn-header{display:flex;justify-content:space-between;gap:18px;padding:20px;background:linear-gradient(135deg,var(--kn-primary-soft),var(--kn-card))}
    .kn-eyebrow{display:block;color:var(--kn-primary);font-size:.78rem;font-weight:800;letter-spacing:.08em}
    h2{margin:5px 0 7px;font-size:1.36rem;color:var(--kn-ink)}
    p{margin:0;line-height:1.65}
    .kn-progress{min-width:112px;text-align:center;background:var(--kn-card);border:1px solid var(--kn-line);border-radius:3px;padding:10px 14px;align-self:flex-start}
    .kn-progress span{display:block;font-size:.76rem;color:var(--kn-muted)}
    .kn-progress b{font-size:1.35rem;color:var(--kn-primary)}
    .kn-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;padding:14px 16px;background:var(--kn-card);border-block:1px solid var(--kn-line)}
    .kn-tab{position:relative;min-height:58px;border:1px solid var(--kn-line);border-radius:3px;background:var(--kn-bg);color:var(--kn-ink);cursor:pointer;padding:8px 6px}
    .kn-tab b,.kn-tab small{display:block}
    .kn-tab small{margin-top:2px;color:var(--kn-muted)}
    .kn-tab.active{border-color:var(--kn-primary);background:var(--kn-primary-soft);box-shadow:0 0 0 2px rgba(41,107,153,.11)}
    .kn-tab.done::after{content:"✓";position:absolute;top:4px;right:6px;color:#087b59;font-weight:900}
    .kn-body{padding:18px}
    .kn-group-head{display:flex;justify-content:space-between;gap:14px;align-items:flex-start;margin-bottom:14px}
    .kn-group-head h3{margin:0 0 5px;color:var(--kn-ink);font-size:1.22rem}
    .kn-group-head h3 span{margin-left:8px;color:var(--kn-muted);font-size:.9rem;font-weight:600}
    .kn-speak{border:1px solid var(--kn-line);border-radius:999px;background:var(--kn-card);color:var(--kn-primary-dark);padding:8px 12px;white-space:nowrap;cursor:pointer}
    .kn-sequences{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 12px}
    .kn-sequences span{background:var(--kn-card);border:1px solid var(--kn-line);border-radius:999px;padding:5px 10px;color:var(--kn-ink);font-size:.86rem}
    .kn-explanation{background:var(--kn-card);border-left:4px solid var(--kn-primary);border-radius:0 10px 10px 0;padding:11px 13px;margin-bottom:8px}
    .kn-pronunciation{color:var(--kn-muted);font-size:.9rem;margin-bottom:15px}
    .kn-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}
    .kn-card{background:var(--kn-card);border:1px solid var(--kn-line);border-radius:3px;padding:13px;box-shadow:0 3px 12px rgba(20,44,64,.04)}
    .kn-sound-row{display:flex;align-items:center;gap:9px;margin-bottom:10px}
    .kn-kana{font-size:1.65rem;color:var(--kn-ink);line-height:1}
    .kn-kana small{font-size:1.05rem;color:var(--kn-muted);margin-left:7px}
    .kn-reading{color:var(--kn-primary-dark);font-weight:700}
    .kn-zhuyin{margin-left:auto;color:var(--kn-muted);background:var(--kn-bg);border-radius:3px;padding:4px 7px;font-size:.82rem}
    .kn-word{display:grid;grid-template-columns:1fr auto;gap:2px 9px;align-items:center;border-top:1px solid var(--kn-line);padding-top:9px}
    .kn-word b{font-size:1.06rem;color:var(--kn-ink)}
    .kn-word button{grid-row:1/4;grid-column:2;border:1px solid var(--kn-line);border-radius:3px;background:var(--kn-primary-soft);color:var(--kn-primary-dark);padding:8px;cursor:pointer}
    .kn-word-kana,.kn-word-zhuyin,.kn-word-zh{grid-column:1}
    .kn-word-kana{color:var(--kn-muted);font-size:.86rem}
    .kn-word-zhuyin{color:var(--kn-muted);font-size:.82rem}
    .kn-word-zh{color:var(--kn-ink);font-size:.9rem}
    .kn-note{margin-top:7px;color:var(--kn-muted);font-size:.82rem}
    .kn-footer{display:flex;justify-content:space-between;gap:12px;align-items:center;margin-top:16px;padding-top:14px;border-top:1px solid var(--kn-line)}
    .kn-complete{border:0;border-radius:3px;background:var(--kn-primary);color:#fff;font-weight:800;padding:10px 16px;cursor:pointer}
    .kn-complete.done{background:#e4f4ee;color:#087252;border:1px solid #8cc7b1}
    .kn-storage{font-size:.82rem;color:var(--kn-muted)}
    .kn-notice{padding:12px 18px 18px;color:#697786;font-size:.84rem;line-height:1.55}
    .kn-live{min-height:1.2em;color:#8a5b12;font-size:.84rem;margin-top:8px}
    @media(max-width:680px){
      .kn-header,.kn-group-head,.kn-footer{flex-direction:column}
      .kn-progress{align-self:stretch}
      .kn-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}
      .kn-grid{grid-template-columns:1fr}
      .kn-speak,.kn-complete{width:100%}
      .kn-zhuyin{margin-left:0}
      .kn-sound-row{flex-wrap:wrap}
    }
  `;

  let KanaNextElement = null;

  if (typeof global.HTMLElement === 'function') {
    KanaNextElement = class JitsuyouKanaNext extends global.HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.activeGroupId = '';
        this.statusText = '';
        this.unsubscribe = null;
      }

      connectedCallback() {
        const requested = this.getAttribute('initial-group');
        const progress = getProgress();
        const firstIncomplete = GROUP_IDS.find((id) => !progress.groups[id].completed);
        this.activeGroupId = GROUP_IDS.includes(requested)
          ? requested
          : firstIncomplete || GROUP_IDS[0];
        this.unsubscribe = subscribe(() => this.render());
        this.render();
      }

      disconnectedCallback() {
        this.unsubscribe?.();
        this.unsubscribe = null;
      }

      getProgress() {
        return getProgress();
      }

      setGroupComplete(groupId, completed = true) {
        return setGroupComplete(groupId, completed);
      }

      resetProgress() {
        return resetProgress();
      }

      speak(text) {
        this.statusText = '';
        const played = speakJapanese(text, () => {
          this.statusText = '此裝置目前無法播放日語語音。';
          this.render();
        });
        this.dispatchEvent(new global.CustomEvent('jitsuyou-kana-next-speak', {
          detail: { text: String(text), played },
          bubbles: true,
          composed: true
        }));
      }

      render() {
        const progress = getProgress();
        const group = GROUPS.find((entry) => entry.id === this.activeGroupId) || GROUPS[0];
        const isComplete = progress.groups[group.id].completed;
        this.shadowRoot.innerHTML = `
          <style>${STYLE}</style>
          <section class="kn-shell" lang="zh-Hant-TW" aria-label="基本假名後續學習">
            <header class="kn-header">
              <div>
                <span class="kn-eyebrow">基本 92 字之後</span>
                <h2>下一步假名與音長</h2>
                <p>依序學習濁音、半濁音、拗音、促音與長音。</p>
              </div>
              <div class="kn-progress" aria-label="已完成 ${progress.completed_count} 組，共 5 組">
                <span>學習進度</span>
                <b>${progress.completed_count}/5</b>
              </div>
            </header>
            <nav class="kn-tabs" aria-label="選擇學習組別">
              ${GROUPS.map((entry) => `
                <button class="kn-tab ${entry.id === group.id ? 'active' : ''} ${progress.groups[entry.id].completed ? 'done' : ''}"
                  type="button" data-group="${entry.id}" aria-current="${entry.id === group.id ? 'page' : 'false'}">
                  <b>${escapeHTML(entry.title_zh_tw)}</b>
                  <small lang="ja">${escapeHTML(entry.title_ja)}</small>
                </button>
              `).join('')}
            </nav>
            <div class="kn-body">
              <div class="kn-group-head">
                <div>
                  <h3>${escapeHTML(group.title_zh_tw)}<span lang="ja">${escapeHTML(group.title_ja)}</span></h3>
                  <p>${group.items.length} 個學習項目</p>
                </div>
                <button class="kn-speak" type="button" data-speak="${escapeHTML(group.speech_text_ja)}">🔊 聽這一組</button>
              </div>
              <div class="kn-sequences">
                ${group.character_list.map((sequence) => `<span lang="ja">${escapeHTML(sequence)}</span>`).join('')}
              </div>
              <p class="kn-explanation">${escapeHTML(group.explanation_zh_tw)}</p>
              <p class="kn-pronunciation">${escapeHTML(group.pronunciation_note_zh_tw)}</p>
              <div class="kn-grid">
                ${group.items.map((item) => `
                  <article class="kn-card">
                    <div class="kn-sound-row">
                      <b class="kn-kana" lang="ja">${escapeHTML(item.hiragana)}<small>${escapeHTML(item.katakana)}</small></b>
                      <span class="kn-reading">${escapeHTML(item.reading)}</span>
                      <span class="kn-zhuyin" aria-label="注音近似 ${escapeHTML(item.zhuyin_approx)}">${escapeHTML(item.zhuyin_approx)}</span>
                    </div>
                    <div class="kn-word">
                      <b lang="ja">${escapeHTML(item.representative_word.ja)}</b>
                      <span class="kn-word-kana" lang="ja">${escapeHTML(item.representative_word.kana)}</span>
                      <span class="kn-word-zhuyin">${escapeHTML(item.representative_word.zhuyin_approx)}</span>
                      <span class="kn-word-zh">${escapeHTML(item.representative_word.zh_tw)}</span>
                      <button type="button" data-speak="${escapeHTML(item.speech_text_ja)}" aria-label="播放 ${escapeHTML(item.representative_word.ja)}">🔊</button>
                    </div>
                    ${item.note_zh_tw ? `<p class="kn-note">${escapeHTML(item.note_zh_tw)}</p>` : ''}
                  </article>
                `).join('')}
              </div>
              <div class="kn-footer">
                <span class="kn-storage">完成狀態會保存在這台裝置。</span>
                <button class="kn-complete ${isComplete ? 'done' : ''}" type="button" data-action="toggle-complete">
                  ${isComplete ? '✓ 已完成這一組' : '完成這一組'}
                </button>
              </div>
              <div class="kn-live" aria-live="polite">${escapeHTML(this.statusText)}</div>
            </div>
            <p class="kn-notice">${escapeHTML(DATA.zhuyin_notice_zh_tw)}</p>
          </section>
        `;
        this.bind(group, isComplete);
      }

      bind(group, isComplete) {
        this.shadowRoot.querySelectorAll('[data-group]').forEach((button) => {
          button.addEventListener('click', () => {
            this.activeGroupId = button.dataset.group;
            this.statusText = '';
            this.render();
          });
        });
        this.shadowRoot.querySelectorAll('[data-speak]').forEach((button) => {
          button.addEventListener('click', () => this.speak(button.dataset.speak));
        });
        this.shadowRoot.querySelector('[data-action="toggle-complete"]')?.addEventListener('click', () => {
          const nextProgress = setGroupComplete(group.id, !isComplete);
          this.dispatchEvent(new global.CustomEvent('jitsuyou-kana-next-group-complete', {
            detail: {
              group_id: group.id,
              completed: !isComplete,
              progress: nextProgress
            },
            bubbles: true,
            composed: true
          }));
        });
      }
    };

    if (global.customElements && !global.customElements.get('jitsuyou-kana-next')) {
      global.customElements.define('jitsuyou-kana-next', KanaNextElement);
    }
  }

  function mount(target, options = {}) {
    if (!global.document || !global.customElements?.get('jitsuyou-kana-next')) {
      throw new Error('目前環境無法顯示後續假名練習。');
    }
    const host = typeof target === 'string' ? global.document.querySelector(target) : target;
    if (!host) throw new Error('找不到後續假名練習的顯示位置。');
    const element = global.document.createElement('jitsuyou-kana-next');
    if (GROUP_IDS.includes(options.initialGroup)) {
      element.setAttribute('initial-group', options.initialGroup);
    }
    host.replaceChildren(element);
    return element;
  }

  deepFreeze(DATA);

  global.JITSUYOUKanaNextTW = Object.freeze({
    version: DATA.version,
    moduleId: MODULE_ID,
    storageKey: STORAGE_KEY,
    data: DATA,
    getProgress,
    setGroupComplete,
    isGroupComplete,
    importProgress,
    resetProgress,
    subscribe,
    mount
  });
})(window);
