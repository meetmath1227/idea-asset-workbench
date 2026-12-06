(function () {
  'use strict';

  const labels = { ideas: '想法资产', sources: '研究资料', products: '重组产物' };
  const folders = data => data.folders || [];
  const children = (data, parentId) => folders(data).filter(folder => (folder.parentId || '') === parentId)
    .sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'));
  const latest = product => product.versions.reduce((a, b) => a.number > b.number ? a : b);
  const lastVersionNumber = product => product.versions.reduce((number, entry) => Math.max(number, entry.number),
    Number.isSafeInteger(product.lastVersionNumber) ? product.lastVersionNumber : 0);

  function trail(data, key) {
    const items = new Map(folders(data).map(folder => [folder.id, folder]));
    const path = [];
    for (let folder = items.get(key); folder; folder = items.get(folder.parentId)) path.unshift(folder);
    return path;
  }

  function records(data) {
    return Object.keys(labels).flatMap(type => data[type].map(item => ({ type, item, entry: type === 'products' ? latest(item) : item })))
      .sort((a, b) => b.item.updatedAt.localeCompare(a.item.updatedAt));
  }

  function attachmentLines(entry) {
    const files = [...(entry.images || []).map(image => image.name), ...(entry.files || []).map(file => file.path)];
    return files.length ? `## 附件\n\n${files.map(name => `- ${name}`).join('\n')}` : '';
  }

  function document(type, entry, product) {
    let content = [];
    if (type === 'ideas') content = [entry.tags?.length && `标签  ${entry.tags.join('、')}`, entry.text, entry.imageText && `## 图片文字\n\n${entry.imageText}`];
    else if (type === 'sources') content = [entry.url, entry.notes];
    else {
      const { context, review } = entry;
      const parent = product.versions.find(version => version.id === entry.parentId);
      const lineage = parent ? ` · 基于 v${parent.number}` : entry.parentNumber ? ` · 基于已删除的 v${entry.parentNumber}` : '';
      content = [
        `v${entry.number}${lineage} · ${new Intl.DateTimeFormat('zh-CN', { dateStyle: 'long' }).format(new Date(entry.date))}`,
        entry.summary, ...entry.sections.map(section => `## ${section.title}\n\n${section.text}`),
        context.direction && `## 研究方向\n\n${context.direction}`,
        context.revision && `## 本轮调整\n\n${context.revision}`,
        context.ideas.length && `## 关联想法\n\n${context.ideas.map(idea => `- ${idea.title}${Research.ideaText(idea) ? ` — ${Research.ideaText(idea)}` : ''}`).join('\n')}`,
        context.sources.length && `## 关联资料\n\n${context.sources.map(source => `- ${source.title}${source.url ? ` (${source.url})` : ''}${source.notes ? ` — ${source.notes}` : ''}`).join('\n')}`,
        review && `## 版本评分\n\n${Research.dimensions.map(dimension => `- ${dimension.label} ${review.scores[dimension.id]} / 5`).join('\n')}\n\n${review.notes}`,
      ];
    }
    return [`# ${entry.title}`, entry.kind, ...content, attachmentLines(entry)].filter(Boolean).join('\n\n') + '\n';
  }

  function packPlan(data, type, key, versionKey) {
    const rows = [];
    const used = new Set();
    const list = records(data);
    const normal = name => AssetFiles.segment(name.slice(0, 92));
    function available(parent, name) {
      let path = `${parent}/${name}`;
      const extension = name.lastIndexOf('.');
      const end = extension > 0 ? name.slice(extension) : '';
      const base = end ? name.slice(0, extension) : name;
      let i = 2;
      while (used.has(path.toLowerCase())) path = `${parent}/${base} (${i++})${end}`;
      used.add(path.toLowerCase());
      return path;
    }
    function addFiles(base, entry) {
      for (const image of entry.images || []) rows.push({ path: available(`${base}/原始截图`, normal(image.name)), key: `image:${image.id}` });
      const directories = new Map([[`${base}/原件`, `${base}/原件`]]);
      for (const file of entry.files || []) {
        const parts = file.path.split('/');
        const leaf = parts.pop();
        let target = `${base}/原件`;
        let origin = target;
        for (const part of parts) {
          origin += `/${part}`;
          if (!directories.has(origin)) directories.set(origin, available(target, part));
          target = directories.get(origin);
        }
        rows.push({ path: available(target, leaf), key: `file:${file.id}` });
      }
    }
    function addRecord(base, entryType, entry, product) {
      rows.push({ path: `${base}/内容.md`, text: document(entryType, entry, product) });
      addFiles(base, entry);
      if (entryType !== 'products') return;
      for (const idea of entry.context.ideas) addRecord(available(`${base}/来源/想法`, normal(idea.title)), 'ideas', idea);
      for (const source of entry.context.sources) addRecord(available(`${base}/来源/资料`, normal(source.title)), 'sources', source);
    }
    function addProduct(base, product, versionId) {
      for (const version of product.versions) {
        if (versionId && version.id !== versionId) continue;
        addRecord(available(base, `v${version.number}`), 'products', version, product);
      }
    }
    function addFolder(base, folderId) {
      rows.push({ path: `${base}/`, text: '' });
      for (const { type: entryType, entry, item } of list) {
        if ((item.folderId || '') !== folderId) continue;
        const target = available(`${base}/${labels[entryType]}`, normal(entry.title));
        if (entryType === 'products') addProduct(target, item);
        else addRecord(target, entryType, entry);
      }
      for (const folder of children(data, folderId)) addFolder(available(`${base}/子文件夹`, normal(folder.title)), folder.id);
    }

    let title;
    if (type === 'folders') {
      const folder = folders(data).find(item => item.id === key);
      if (key && !folder) throw new Error('找不到这个文件夹。');
      title = normal(folder?.title || '思屿研究工作区');
      addFolder(title, key);
    } else {
      const record = list.find(row => row.type === type && row.item.id === key);
      if (!record) throw new Error('找不到这条记录。');
      const entry = versionKey ? record.item.versions?.find(item => item.id === versionKey) : record.entry;
      if (!entry) throw new Error('找不到这个版本。');
      title = normal(entry.title);
      if (type === 'products') addProduct(title, record.item, versionKey);
      else addRecord(title, type, entry);
    }
    return { title, rows };
  }

  globalThis.Catalog = { labels, folders, children, latest, lastVersionNumber, trail, records, document, packPlan };
})();
