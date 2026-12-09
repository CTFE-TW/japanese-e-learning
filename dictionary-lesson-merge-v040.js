(function mergeLessonItemsIntoDictionary(global) {
  'use strict';

  const appData = global.APP_DATA;
  const dictionaryData = global.DICTIONARY_DATA;
  if (!appData || !Array.isArray(appData.lessons)) return;
  if (!dictionaryData || !Array.isArray(dictionaryData.entries)) return;

  const normalize = (value) => String(value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\u3000。、，,.!！?？:：;；・/／\\()\[\]{}「」『』【】〈〉《〉"'’“”\-—_]+/g, '');

  const clean = (value) => String(value ?? '').trim();

  const uniqueStrings = (values) => {
    const seen = new Set();
    return values.reduce((result, value) => {
      const text = clean(value);
      const key = normalize(text);
      if (!text || !key || seen.has(key)) return result;
      seen.add(key);
      result.push(text);
      return result;
    }, []);
  };

  const uniqueObjects = (values, keyFor) => {
    const seen = new Set();
    return values.reduce((result, value) => {
      if (!value || typeof value !== 'object') return result;
      const key = keyFor(value);
      if (!key || seen.has(key)) return result;
      seen.add(key);
      result.push({ ...value });
      return result;
    }, []);
  };

  const cloneEntry = (entry) => ({
    ...entry,
    categories: Array.isArray(entry.categories) ? [...entry.categories] : [],
    sources: Array.isArray(entry.sources) ? entry.sources.map((source) => ({ ...source })) : [],
    examples: Array.isArray(entry.examples) ? entry.examples.map((example) => ({ ...example })) : [],
    aliases: Array.isArray(entry.aliases) ? [...entry.aliases] : [],
    search_terms: Array.isArray(entry.search_terms) ? [...entry.search_terms] : [],
    source_titles: Array.isArray(entry.source_titles) ? [...entry.source_titles] : []
  });

  const termKey = (jp, kana) => `${normalize(jp)}\u0000${normalize(kana)}`;
  const sourceKey = (source) => [
    source.kind,
    source.lesson_id,
    source.unit_id,
    source.item_id
  ].map(normalize).join('\u0000');
  const exampleKey = (example) => `${normalize(example.ja)}\u0000${normalize(example.zh_tw)}`;

  const workLessonPattern = /工作|職場|工場|現場|作業|安全|工具|機械|電氣|電気|維修|修理|施工|試運轉|試運転|廠商|接待|商談/;
  const categoriesFor = (lesson) => {
    const text = [lesson.id, lesson.titleZh, lesson.titleJp, lesson.level].map(clean).join(' ');
    return workLessonPattern.test(text) ? ['lesson', 'work'] : ['lesson'];
  };

  const sourceFor = (lesson, item) => ({
    kind: 'lesson',
    lesson_id: clean(lesson.id),
    title_zh_tw: clean(lesson.titleZh || lesson.title_zh_tw || lesson.titleJp),
    level: clean(item.level || lesson.level),
    item_id: clean(item.id)
  });

  const examplesFor = (item) => {
    const raw = Array.isArray(item.shortSentences) && item.shortSentences.length
      ? item.shortSentences
      : item.example
        ? [item.example]
        : [];
    const examples = raw.map((example) => ({
      ja: clean(example.jp || example.ja),
      zh_tw: clean(example.zh || example.zh_tw)
    })).filter((example) => example.ja || example.zh_tw);
    if (examples.length) return uniqueObjects(examples, exampleKey);
    return [{ ja: clean(item.jp), zh_tw: clean(item.zh || item.zh_tw) }];
  };

  const aliasesFor = (item) => uniqueStrings([
    ...(Array.isArray(item.aliases) ? item.aliases : []),
    ...(Array.isArray(item.zhAliases) ? item.zhAliases : []),
    ...(Array.isArray(item.zh_tw_aliases) ? item.zh_tw_aliases : [])
  ]);

  const warningFor = (item) => {
    const raw = item.warning ?? item.warning_label_zh_tw ?? item.warningLabelZh;
    return {
      warning: Boolean(raw),
      warning_label_zh_tw: typeof raw === 'string' ? clean(raw) : ''
    };
  };

  const rebuildSearchFields = (entry, extraTerms = []) => {
    const terms = uniqueStrings([
      entry.jp,
      entry.kana,
      entry.romaji,
      entry.zh_tw,
      ...(entry.aliases || []),
      ...(entry.search_terms || []),
      ...extraTerms,
      ...(entry.examples || []).flatMap((example) => [example.ja, example.zh_tw])
    ]);
    const sourceTitles = uniqueStrings([
      ...(entry.source_titles || []),
      ...(entry.sources || []).map((source) => source.title_zh_tw)
    ]);
    const searchBlob = [...terms, ...sourceTitles].join(' ');
    return {
      ...entry,
      search_terms: terms,
      source_titles: sourceTitles,
      search_blob: searchBlob,
      search_norm: normalize(searchBlob)
    };
  };

  const originalEntries = dictionaryData.entries;
  const entries = originalEntries.map(cloneEntry);
  const byTerm = new Map();
  const byJapanese = new Map();

  entries.forEach((entry, index) => {
    const pair = termKey(entry.jp, entry.kana);
    const jp = normalize(entry.jp);
    if (normalize(entry.jp) && normalize(entry.kana) && !byTerm.has(pair)) byTerm.set(pair, index);
    if (jp && !byJapanese.has(jp)) byJapanese.set(jp, index);
  });

  let nextNumericId = entries.reduce((max, entry) => {
    const match = /^DIC-(\d+)$/.exec(clean(entry.entry_id));
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0) + 1;

  let entriesAdded = 0;
  let entriesEnriched = 0;
  let lessonItemsScanned = 0;

  appData.lessons.forEach((lesson) => {
    const items = Array.isArray(lesson.items) ? lesson.items : [];
    items.forEach((item) => {
      const jp = clean(item.jp);
      const kana = clean(item.kana || item.reading);
      if (!jp) return;
      lessonItemsScanned += 1;

      const source = sourceFor(lesson, item);
      const examples = examplesFor(item);
      const itemAliases = aliasesFor(item);
      const pair = termKey(jp, kana);
      const jpKey = normalize(jp);
      const matchedIndex = byTerm.has(pair) ? byTerm.get(pair) : byJapanese.get(jpKey);

      if (matchedIndex !== undefined) {
        const current = entries[matchedIndex];
        const sourceWasMissing = !current.sources.some((existing) => sourceKey(existing) === sourceKey(source));
        const exampleWasMissing = examples.some((example) => !current.examples.some((existing) => exampleKey(existing) === exampleKey(example)));
        const categories = uniqueStrings([...current.categories, ...categoriesFor(lesson)]);
        const sources = uniqueObjects([...current.sources, source], sourceKey);
        const mergedExamples = uniqueObjects([...current.examples, ...examples], exampleKey);
        const aliases = uniqueStrings([
          ...current.aliases,
          ...itemAliases,
          clean(item.zh || item.zh_tw) !== clean(current.zh_tw) ? clean(item.zh || item.zh_tw) : ''
        ]);
        entries[matchedIndex] = rebuildSearchFields({
          ...current,
          categories,
          sources,
          examples: mergedExamples,
          aliases
        }, [jp, kana, item.romaji, item.zh || item.zh_tw]);
        if (sourceWasMissing || exampleWasMissing || aliases.length !== current.aliases.length || categories.length !== current.categories.length) {
          entriesEnriched += 1;
        }
        byTerm.set(pair, matchedIndex);
        return;
      }

      const warning = warningFor(item);
      const entry = rebuildSearchFields({
        entry_id: `DIC-${String(nextNumericId).padStart(5, '0')}`,
        jp,
        kana,
        romaji: clean(item.romaji),
        zh_tw: clean(item.zh || item.zh_tw),
        categories: categoriesFor(lesson),
        sources: [source],
        examples,
        aliases: itemAliases,
        warning: warning.warning,
        warning_label_zh_tw: warning.warning_label_zh_tw,
        note_zh_tw: clean(item.note || item.note_zh_tw),
        search_terms: [],
        source_titles: [],
        search_blob: '',
        search_norm: ''
      });
      nextNumericId += 1;
      const newIndex = entries.push(entry) - 1;
      byTerm.set(pair, newIndex);
      byJapanese.set(jpKey, newIndex);
      entriesAdded += 1;
    });
  });

  const previousStats = dictionaryData.stats || {};
  const previousLessonItems = Number(previousStats.sentence_lessons) || 0;
  const previousRawItems = Number(previousStats.raw_source_items);
  const rawSourceItems = Number.isFinite(previousRawItems)
    ? previousRawItems - previousLessonItems + lessonItemsScanned
    : [previousStats.vocabulary, previousStats.quick_phrases, lessonItemsScanned]
      .map(Number)
      .filter(Number.isFinite)
      .reduce((sum, value) => sum + value, 0);

  global.DICTIONARY_DATA = {
    ...dictionaryData,
    version: clean(appData.version || dictionaryData.version || '0.3.40'),
    stats: {
      ...previousStats,
      raw_source_items: rawSourceItems,
      sentence_lessons: lessonItemsScanned,
      unique_dictionary_entries: entries.length
    },
    entries
  };

  global.DICTIONARY_LESSON_MERGE_V040 = Object.freeze({
    version: '0.3.40',
    lessonItemsScanned,
    entriesAdded,
    entriesEnriched,
    totalEntries: entries.length
  });
})(window);
