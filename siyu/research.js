(function () {
  'use strict';

  const ideaKinds = ['疑问', '假设', '联想', '质疑', '观察', '推广'];
  const sourceKinds = ['文献', '笔记', '数据', '手稿'];
  const productKinds = ['研究构想', '论证提纲', '可检验假设'];
  const imageLimit = 8;
  const dimensions = [
    { id: 'originality', label: '新颖性', guide: '是否提出了值得探索的新联系？' },
    { id: 'grounding', label: '论证基础', guide: '是否能追溯到材料，并指出证据缺口？' },
    { id: 'actionability', label: '推进价值', guide: '下一步是否明确、可执行？' },
  ];

  const themes = [
    ['反例', /反例|证伪|counterexample/i],
    ['证明方法', /证明|引理|定理|公理|形式化|proof/i],
    ['因果推断', /因果|混杂|混淆|对照组|反事实|causality/i],
    ['制度分析', /制度|规则|治理|社群|集体行动|公地|commons/i],
    ['知识组织', /知识图谱|分类|标签|索引|知识管理|ontology/i],
    ['时间尺度', /时间|时序|周期|长期|纵向|粒度/i],
    ['人机协作', /人工智能|大模型|自动化|人机|\bAI\b|提示词/i],
    ['研究设计', /实验|样本|基准|测量|可检验|指标|检验|变量|对照/i],
    ['概念迁移', /迁移|跨领域|跨学科|类比|推广|泛化/i],
    ['资料溯源', /来源|引用|溯源|证据|文献|摘录|出处/i],
    ['模型解释', /解释性|黑箱|中介|机制|可解释/i],
    ['不确定性', /不确定|概率|误差|置信|贝叶斯/i],
  ];
  const stopWords = new Set('一个 一下 可能 能否 什么 怎么 如何 是否 可以 其实 这个 那个 这些 我们 他们 作为 进行 通过 如果 还有 而且 这样 关于 或者 自己 想法 需要 考虑 感觉 觉得 进一步 是不是 因为 所以 以及 之间 不同 相同 研究 资料 新的 没有 不是 改变 想知道'.split(' '));
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh', { granularity: 'word' }) : null;

  function clean(value, max = 1000) {
    return typeof value === 'string' ? value.trim().slice(0, max) : '';
  }

  function unique(values) {
    return [...new Set(values)];
  }

  function tokens(value) {
    const lower = value.toLowerCase();
    const words = segmenter
      ? Array.from(segmenter.segment(lower), part => part.isWordLike ? part.segment : '')
      : (lower.match(/[a-z]{2,}|[\u3400-\u9fff]{2,}/g) || []);
    return unique(words.filter(word => word.length >= 2 && !stopWords.has(word) && !/^\d+$/.test(word)));
  }

  function truncate(value, max) {
    const line = clean(value, 20000).replace(/\s+/g, ' ');
    return line.length > max ? `${line.slice(0, max - 1)}…` : line;
  }

  function titleFrom(value) {
    const first = clean(value, 1000).split(/[\n。！？!?；;]/, 1)[0];
    return truncate(first.replace(/^(?:突然想到|我想知道|随手记一下|记一下)[：:，,\s]*/u, '') || value, 36);
  }

  function ideaText(idea) {
    return [idea.text, idea.imageText].filter(part => part?.trim()).join('\n\n');
  }

  function attachmentKeys(data) {
    const keys = new Set();
    const collect = item => {
      for (const image of item.images || []) keys.add(`image:${image.id}`);
      for (const file of item.files || []) keys.add(`file:${file.id}`);
    };
    data.ideas.forEach(collect);
    data.sources.forEach(collect);
    for (const product of data.products) for (const version of product.versions) {
      collect(version);
      version.context.ideas.forEach(collect);
      version.context.sources.forEach(collect);
    }
    return keys;
  }

  function classify(value) {
    if (/漏洞|质疑|不能推出|不成立|反驳/.test(value)) return '质疑';
    if (/类比|联想到|让我想到|跨领域|相似|借用/.test(value)) return '联想';
    if (/猜想|应当|推测|假设|我认为|也许/.test(value)) return '假设';
    if (/[?？]|^(?:如何|为何|为什么|能否|是否|有没有)/.test(value)) return '疑问';
    if (/推广|泛化|扩展到|一般化/.test(value)) return '推广';
    return '观察';
  }

  function organize(text, sources) {
    const cueWords = tokens(text);
    const tags = themes.filter(([, test]) => test.test(text)).map(([label]) => label);
    const ranked = sources.map(source => {
      const title = source.title.toLowerCase();
      const notes = [source.notes, ...(source.files || []).map(file => file.path)].join(' ').toLowerCase();
      const matches = cueWords.filter(word => title.includes(word) || notes.includes(word));
      const score = matches.reduce((total, word) => total + (title.includes(word) ? 3 : 1) + (word.length > 2 ? 1 : 0), 0);
      return { id: source.id, score, matches };
    })
      .filter(result => result.score >= 3 && (result.matches.length >= 2 || result.score >= 4))
      .sort((a, b) => b.score - a.score);
    return {
      title: titleFrom(text),
      kind: classify(text),
      tags: (tags.length ? tags : cueWords).slice(0, 4).map(tag => clean(tag, 18)),
      sourceIds: ranked.slice(0, 3).map(result => result.id),
    };
  }

  function relatedIdeas(idea, ideas) {
    return ideas.filter(candidate => candidate.id !== idea.id).map(candidate => {
      const tags = candidate.tags.filter(tag => idea.tags.includes(tag));
      const sources = candidate.sourceIds.filter(id => idea.sourceIds.includes(id));
      return { idea: candidate, tags, sources, score: 3 * tags.length + 4 * sources.length };
    }).filter(entry => entry.score > 0)
      .sort((a, b) => b.score - a.score || b.idea.updatedAt.localeCompare(a.idea.updatedAt))
      .slice(0, 4);
  }

  function normalizeOrganization(value, sources) {
    const available = new Set(sources.map(source => source.id));
    const title = clean(value?.title, 100);
    if (!title) throw new Error('模型返回的整理结果缺少标题。');
    return {
      title,
      kind: ideaKinds.includes(value.kind) ? value.kind : '观察',
      tags: Array.isArray(value.tags) ? unique(value.tags.map(tag => clean(tag, 18)).filter(Boolean)).slice(0, 6) : [],
      sourceIds: Array.isArray(value.sourceIds) ? unique(value.sourceIds.filter(id => available.has(id))).slice(0, 5) : [],
    };
  }

  function normalizeDraft(value) {
    const title = clean(value?.title, 110);
    const summary = clean(value?.summary, 2400);
    const sections = Array.isArray(value?.sections) ? value.sections.slice(0, 12).map(section => ({
      title: clean(section?.title, 100),
      text: clean(section?.text, 8000),
    })).filter(section => section.title && section.text) : [];
    if (!title || !summary || !sections.length) throw new Error('产物需要标题、摘要和正文。');
    return { title, summary, sections };
  }

  function ideaSnapshot(idea) {
    const { id, title, text, kind, tags, sourceIds, images, imageText, files } = idea;
    return { id, title, text, kind, tags, sourceIds, ...(images?.length ? { images } : {}), ...(imageText ? { imageText } : {}), ...(files?.length ? { files } : {}) };
  }

  function sourceSnapshot(source) {
    const { id, title, kind, url, notes, files } = source;
    return { id, title, kind, url, notes, ...(files?.length ? { files } : {}) };
  }

  function contextFor(data, { ideaIds, sourceIds, includeLinked, kind, direction }, previous) {
    const ideaMap = new Map((previous?.context.ideas || []).map(idea => [idea.id, idea]));
    const additions = ideaIds.map(id => data.ideas.find(idea => idea.id === id)).filter(Boolean);
    for (const idea of additions) ideaMap.set(idea.id, ideaSnapshot(idea));
    const sourceMap = new Map((previous?.context.sources || []).map(source => [source.id, source]));
    const linked = includeLinked ? additions.flatMap(idea => idea.sourceIds) : [];
    for (const id of unique([...linked, ...sourceIds])) {
      const source = data.sources.find(entry => entry.id === id);
      if (source) sourceMap.set(id, sourceSnapshot(source));
    }
    return {
      ideas: [...ideaMap.values()], sources: [...sourceMap.values()], kind,
      direction: previous ? previous.context.direction : direction,
      revision: previous ? direction : '',
    };
  }

  const workPlans = {
    '研究构想': {
      section: '最小研究方案',
      plan: '先选 2–3 个可以复查的案例，分别记录适用条件、预期表现和实际观察。保留至少一个与构想不符的案例，用它重新界定适用范围。',
      next: '写出一页工作笔记，列出可查阅的材料、缺少的证据和需要收窄的概念。完成第一轮案例比较后，再决定是否扩展。',
    },
    '论证提纲': {
      section: '论证顺序',
      plan: '依次界定概念与适用范围，列出前提和可引用的材料，逐条检查前提到结论之间的推论。为每个关键推论记录一个潜在反例。',
      next: '先完成最关键的一条推论，注明需要补充的引理、对照或原始资料；将尚缺依据的断言标为待验证。',
    },
    '可检验假设': {
      section: '操作化与检验',
      plan: '预先写下对照条件、可观察结果和拒绝假设的标准。把材料按相同口径编码，比较至少一组改变条件前后的观察，并保存不一致结果。',
      next: '做一次小规模检验，检查测量口径能否复现，以及替代解释是否也能预测同一结果，然后修订假设。',
    },
  };

  function localDraft(context, previous) {
    const { ideas, sources, kind, direction, revision } = context;
    const related = new Map();
    for (const idea of ideas) for (const tag of idea.tags) related.set(tag, (related.get(tag) || 0) + 1);
    const subjects = [...related].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([tag]) => tag);
    const mainIdea = truncate(ideas[0]?.title || previous?.title, 32).replace(/[?？。]$/u, '');
    const title = previous?.title || (direction
      ? truncate(direction.replace(/[。！]$/u, ''), 42)
      : `${mainIdea}${kind === '研究构想' ? '的研究路径' : ` · ${kind}`}`);
    const researchFocus = direction ? `围绕「${truncate(direction, 150)}」` : `围绕「${mainIdea}」`;
    const summary = `${researchFocus}，${ideas.length > 1 ? `将 ${ideas.length} 条想法放在同一个研究问题中，明确它们的共同条件、不同预测和可以核查的依据。` : '把原有直觉拆为可以讨论的主张、适用条件和待检验的问题。'}${subjects.length ? `涉及${subjects.join('、')}。` : ''}`;

    const ideaTrace = ideas.map((idea, index) => {
      const content = truncate(ideaText(idea), 260);
      return `${index + 1}. ${idea.title}（${idea.kind}）\n${content || '查看来源快照中的原件，并摘出支持这一想法的原句。'}`;
    }).join('\n\n') || `基于上一版《${previous?.title || '研究产物'}》及其原件，检查可以继续验证的结论。`;
    const evidence = sources.length
      ? sources.map(source => `· ${source.title}：${source.notes ? truncate(source.notes, 230) : '已有资料入口，待摘录与当前问题直接相关的段落。'}`).join('\n')
      : '先为主要主张找一份可以复查的材料，并记录出处和原句。将目前的每个判断标为待核验。';
    const plan = workPlans[kind];
    const firstNote = truncate(ideas[0] ? ideaText(ideas[0]) : previous?.summary || previous?.sections[0]?.text, 135);
    const question = ideas.length > 1
      ? `将「${truncate(ideas[0].title, 40)}」与「${truncate(ideas[1].title, 40)}」列为两个解释线索。选出两者都能描述的一组案例，分别写下它们的前提和对同一结果的预测，再找出预测分歧。`
      : firstNote ? `从「${firstNote}」提取一个关键条件。分别描述条件满足和条件不满足时的预期结果，给出一种能够区分两种情形的观察。`
        : '从所附原件摘出一条可核查的主张，记录它出现的上下文，再写下一个可以区分不同解释的问题。';
    const sections = [
      { title: '研究问题', text: `${direction ? `本轮聚焦：${direction}\n\n` : ''}${question}` },
      { title: '想法线索', text: ideaTrace },
      { title: '资料与证据缺口', text: `${evidence}\n\n回到原文核对摘录的语境，并区分资料明确支持的判断与仍需推演的猜想。` },
      { title: plan.section, text: `${plan.plan}\n\n${plan.next}` },
    ];

    if (previous) {
      const priorities = {
        originality: '列出现有材料中的解释路径，写出新方案多解释的一个具体现象，再用一个边界案例检验差异。',
        grounding: '制作主张与证据的对照表，为核心断言补上出处；把尚未找到材料的断言改写为待检验假设。',
        actionability: '选择一个现有案例完成试跑，明确输入、观察项、完成标准与下一次回顾时要作出的决定。',
      };
      const weakest = dimensions.filter(dimension => previous.review?.scores[dimension.id])
        .sort((a, b) => previous.review.scores[a.id] - previous.review.scores[b.id])[0];
      const added = ideas.filter(idea => !previous.context.ideas.some(entry => entry.id === idea.id));
      const addedSources = sources.filter(source => !previous.context.sources.some(entry => entry.id === source.id && entry.notes === source.notes));
      const changes = [
        revision && `迭代要求：${truncate(revision, 3100)}`,
        previous.review?.notes && previous.review.notes !== revision && `评审意见：${truncate(previous.review.notes, 2400)}`,
        weakest && `优先补强${weakest.label}：${priorities[weakest.id]}`,
        added.length && `将${added.slice(0, 12).map(idea => `「${truncate(idea.title, 36)}」`).join('、')}纳入案例比较，记录它们对上一版主张的影响。`,
        addedSources.length && `核对${addedSources.slice(0, 10).map(source => `「${truncate(source.title, 45)}」`).join('、')}，记录新资料支持哪些主张，以及还有哪些判断待验证。`,
        `复核上一版的主张：${truncate(previous.summary, 245)}`,
      ].filter(Boolean).join('\n\n');
      sections.unshift({ title: `基于 v${previous.number} 的调整`, text: changes });
    }

    return normalizeDraft({ title, summary, sections });
  }

  function average(review) {
    if (!review) return null;
    const ratings = dimensions.map(dimension => review.scores[dimension.id]);
    return ratings.every(rating => Number.isInteger(rating) && rating >= 1 && rating <= 5)
      ? ratings.reduce((total, rating) => total + rating, 0) / ratings.length
      : null;
  }

  function url(value) {
    try {
      const parsed = new URL(value);
      return ['https:', 'http:'].includes(parsed.protocol) && !parsed.username && !parsed.password ? parsed.href : '';
    } catch {
      return '';
    }
  }

  function backupData(data) {
    const safeInfo = (condition) => { if (!condition) throw new Error('此文件的工作区结构无效。'); };
    const validId = id => typeof id === 'string' && /^[\w-]{1,90}$/.test(id);
    const validDate = date => typeof date === 'string' && Number.isFinite(Date.parse(date));
    const validTitle = title => Boolean(clean(title, 110));
    const validList = (list, check) => Array.isArray(list) && list.every(check);
    const noRepeatedId = list => unique(list.map(entry => entry.id)).length === list.length;
    const item = value => value && validId(value.id) && validTitle(value.title);
    const validImages = list => list == null || (validList(list, value => value && validId(value.id)
      && typeof value.name === 'string' && value.name.length > 0 && value.name.length <= 120)
      && list.length <= imageLimit && noRepeatedId(list));
    const validFiles = list => list == null || (validList(list, value => value && validId(value.id)
      && typeof value.path === 'string' && value.path.length > 0 && value.path.length <= 650 && AssetFiles.safePath(value.path) === value.path
      && typeof value.type === 'string' && AssetFiles.mediaType(value.type) === value.type
      && Number.isInteger(value.size) && value.size >= 0 && value.size <= AssetFiles.maxFile)
      && list.length <= AssetFiles.maxCount && list.reduce((sum, file) => sum + file.size, 0) <= AssetFiles.maxTotal && noRepeatedId(list));
    const validIdea = value => item(value) && ideaKinds.includes(value.kind) && typeof value.text === 'string'
      && validList(value.tags, tag => typeof tag === 'string') && validList(value.sourceIds, validId) && validImages(value.images) && validFiles(value.files)
      && (value.imageText == null || typeof value.imageText === 'string' && value.imageText.length <= 20000);
    const validSource = value => item(value) && sourceKinds.includes(value.kind)
      && typeof value.notes === 'string' && typeof value.url === 'string' && (!value.url || url(value.url)) && validFiles(value.files);
    const validVersionNumber = number => Number.isSafeInteger(number) && number > 0;
    const validVersion = value => item(value) && validVersionNumber(value.number)
      && (!value.parentId || validId(value.parentId)) && validDate(value.date) && typeof value.summary === 'string'
      && (value.parentNumber == null || validVersionNumber(value.parentNumber))
      && validList(value.sections, section => section && validTitle(section.title) && typeof section.text === 'string')
      && value.context && validList(value.context.ideas, validIdea) && validFiles(value.files)
      && validList(value.context.sources, validSource) && typeof value.context.direction === 'string'
      && (value.context.revision == null || typeof value.context.revision === 'string')
      && productKinds.includes(value.context.kind)
      && (!value.review || (value.review.scores && average(value.review) !== null && typeof value.review.notes === 'string'));
    safeInfo(data?.schema === 1);
    safeInfo(validList(data.ideas, value => validIdea(value) && validDate(value.createdAt) && validDate(value.updatedAt)
      && (!value.origin || validId(value.origin.productId) && validId(value.origin.versionId) && validTitle(value.origin.title))));
    safeInfo(validList(data.sources, value => validSource(value) && validDate(value.createdAt) && validDate(value.updatedAt)));
    safeInfo(validList(data.products, value => value && validId(value.id) && productKinds.includes(value.kind)
      && (value.lastVersionNumber == null || validVersionNumber(value.lastVersionNumber))
      && validDate(value.createdAt) && validDate(value.updatedAt) && Boolean(value.versions?.length)
      && validList(value.versions, validVersion) && noRepeatedId(value.versions)));
    for (const list of [data.ideas, data.sources, data.products]) safeInfo(noRepeatedId(list));
    const folders = data.folders ?? [];
    safeInfo(validList(folders, folder => item(folder) && (!folder.parentId || validId(folder.parentId))) && noRepeatedId(folders));
    const folderMap = new Map(folders.map(folder => [folder.id, folder]));
    for (const folder of folders) {
      const seen = new Set([folder.id]);
      for (let parent = folder.parentId; parent; parent = folderMap.get(parent).parentId) {
        safeInfo(folderMap.has(parent) && !seen.has(parent));
        seen.add(parent);
      }
    }
    for (const list of [data.ideas, data.sources, data.products]) safeInfo(list.every(entry => !entry.folderId || folderMap.has(entry.folderId)));
    return { schema: 1, ideas: data.ideas, sources: data.sources, products: data.products, folders };
  }

  globalThis.Research = {
    ideaKinds, sourceKinds, productKinds, dimensions, imageLimit, clean, unique, truncate, titleFrom, ideaText, attachmentKeys,
    organize, relatedIdeas, normalizeOrganization, normalizeDraft, contextFor, localDraft, average, url, backupData,
  };
})();
