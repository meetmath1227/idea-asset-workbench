(function () {
  'use strict';

  const { clean, unique, truncate, average, ideaText } = Research;
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const main = $('#main');
  const dialog = $('#dialog');
  const imageDialog = $('#image-dialog');

  const icons = {
    mark: '<path d="M12 20v-8m0 3c-4.8 0-7.5-2.7-7.5-7 4.8 0 7.5 2.7 7.5 7Zm0-3.5c0-4.5 2.7-7 7.5-7 0 4.4-2.7 7-7.5 7Z"/><path d="M8 20h8"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
    bulb: '<path d="M9 18h6m-5 4h4M8 14.8a6 6 0 1 1 8 0c-.8.7-1 1.1-1 1.8H9c0-.7-.2-1.1-1-1.8Z"/>',
    book: '<path d="M12 6.5C9.1 4 6 4 2.5 4.5v14c3.5-.5 6.6-.5 9.5 2 2.9-2.5 6-2.5 9.5-2v-14c-3.5-.5-6.6-.5-9.5 2Zm0 0v14"/>',
    flask: '<path d="M10 3h4m-3 0v6l-5.8 8.3A2.3 2.3 0 0 0 7 21h10a2.3 2.3 0 0 0 1.8-3.7L13 9V3M7.5 14.5h9"/><path d="M10 17.5h.01m4.4 1h.01"/>',
    history: '<path d="M3 12a9 9 0 1 1 2.6 6.4M3 12V5m0 7h7m2-5v5l3 2"/>',
    settings: '<path d="m9.2 3-.6 2.3-2.1 1.2-2.2-.6-2 3.4L4 11v2l-1.7 1.7 2 3.4 2.2-.6 2.1 1.2.6 2.3h4.1l.6-2.3 2.1-1.2 2.2.6 2-3.4-1.7-1.7v-2l1.7-1.7-2-3.4-2.2.6-2.1-1.2-.6-2.3z"/><circle cx="11.25" cy="12" r="3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M3.5 12h16m-6-6 6 6-6 6"/>',
    back: '<path d="M20 12H4m6-6-6 6 6 6"/>',
    upRight: '<path d="M6 18 18 6M8 6h10v10"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    sparkle: '<path d="M9.5 2.5 11.6 8l5.4 2-5.4 2-2.1 5.5L7.4 12 2 10l5.4-2 2.1-5.5ZM18.5 13.5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5ZM18 2v4m-2-2h4"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.5.3l3-3a4.5 4.5 0 0 0-6.4-6.4L11.4 6.6m1.2 10.8-1.7 1.7a4.5 4.5 0 0 1-6.4-6.4l3-3a4.5 4.5 0 0 1 6.5.3"/>',
    layers: '<path d="m12 2.5 9.5 5.2L12 13 2.5 7.7 12 2.5Zm-9.5 9.7 9.5 5.3 9.5-5.3m-19 4.5L12 22l9.5-5.3"/>',
    loop: '<path d="M20 7v5h-5M4 17v-5h5m-4-2.4A7.5 7.5 0 0 1 18 6l2 2m-16 8 2 2a7.5 7.5 0 0 0 13-3.6"/>',
    file: '<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Zm0 0v7h7m-12 4h8m-8 3h6"/>',
    pen: '<path d="m13.5 5.5 5 5M4 20l4.8-1.1L20 7.7a2 2 0 0 0 0-2.8l-.9-.9a2 2 0 0 0-2.8 0L5.1 15.2 4 20Z"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    filter: '<path d="M4 7h16M7 12h10m-7 5h4"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    x: '<path d="m6 6 12 12M6 18 18 6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.4 2.66c-.9.49-1.4 1.05-1.4 2.34m0 3h.01"/>',
    branch: '<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M6 7.5v9m12-8c0 5-12 3.5-12 8"/>',
    eye: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    shield: '<path d="M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Z"/><path d="m9 12 2 2 4-4"/>',
    database: '<ellipse cx="12" cy="5.5" rx="8" ry="3.5"/><path d="M4 5.5v13c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5v-13M4 12c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5"/>',
    download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
    upload: '<path d="M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.4"/><path d="m4 17 4-4 3 3 4.5-5 4.5 5"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3m3 0-.8 14H6.8L6 7m4 4v6m4-6v6"/>',
    user: '<circle cx="12" cy="8" r="3.2"/><path d="M5.2 20v-1.8c0-3 2.4-5.2 5.4-5.2h2.8c3 0 5.4 2.2 5.4 5.2V20"/>',
    command: '<path d="M8 8V6a2 2 0 1 0-2 2h12a2 2 0 1 0-2-2v12a2 2 0 1 0 2-2H6a2 2 0 1 0 2 2Z"/>',
  };
  const icon = (name, size = 20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name] || icons.file}</svg>`;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  // The HTML parser drops the first line feed immediately after a textarea start tag.
  const textareaValue = value => `\n${esc(value)}`;
  const selected = (value, option) => value === option ? ' selected' : '';
  const id = () => globalThis.crypto?.randomUUID?.() || `item-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const date = new Intl.DateTimeFormat('zh-CN', { month: 'short', day: 'numeric' });
  const fullDate = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
  const shortDate = value => date.format(new Date(value));
  const updated = list => [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const newer = versions => [...versions].sort((a, b) => b.number - a.number);
  const latest = product => newer(product.versions)[0];
  const navigation = [
    { route: 'overview', label: '总览', icon: 'grid' },
    { route: 'ideas', label: '想法资产', icon: 'bulb' },
    { route: 'sources', label: '研究资料', icon: 'book' },
    { route: 'lab', label: '重组实验室', icon: 'flask' },
    { route: 'archive', label: '迭代档案', icon: 'history' },
  ];
  const pageInfo = Object.fromEntries([...navigation, { route: 'settings', label: '设置与备份', icon: 'settings' }].map(page => [page.route, page]));
  const ideaIcon = { 疑问: 'question', 假设: 'bulb', 联想: 'branch', 质疑: 'target', 观察: 'eye', 推广: 'upRight' };
  const ideaColor = { 疑问: 'blue', 假设: 'green', 联想: 'purple', 质疑: 'gold', 观察: 'green', 推广: 'blue' };

  function remembered(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }

  const defaultProvider = { base: 'https://api.openai.com/v1', model: 'gpt-4.1-mini', hasServerKey: false };
  const savedProvider = remembered('siyu.provider.1', null);
  const supportsBrowserAI = location.protocol === 'https:';
  const newImageDraft = (items = []) => ({ items: [...items], original: items, files: new Map(), reading: false, error: '' });
  const attachmentOrder = items => (items || []).map(image => image.id).join(',');
  const editorImages = new WeakMap();
  const captureState = () => ({ text: '', sourceIds: [], auto: true, origin: null, attachments: newImageDraft() });
  const state = {
    data: null,
    route: ['overview'],
    quick: captureState(),
    capture: captureState(),
    ideaFilter: { q: '', kind: '', tag: '' },
    sourceFilter: { q: '', kind: '' },
    archiveFilter: { q: '', status: '' },
    lab: { q: '', ideaIds: [], sourceIds: [], includeLinked: true, kind: '研究构想', direction: '' },
    provider: { ...defaultProvider, ...savedProvider },
    health: null,
    connected: supportsBrowserAI && Boolean(savedProvider?.enabled && savedProvider.keyless),
    key: '',
    modal: null,
    menu: false,
    running: false,
  };

  const byId = (name, key) => state.data[name].find(entry => entry.id === key);
  function readRoute() {
    const path = location.hash.slice(1).split('/');
    return Object.hasOwn(pageInfo, path[0]) ? path : ['overview'];
  }

  function routeTo(path) {
    if (location.hash === `#${path}`) return;
    location.hash = path;
  }

  function modeLabel(method) {
    return ({ ai: 'AI 整理', local: '本地整理', manual: '手动编辑', sample: '示例' })[method] || '';
  }

  function navLink(page) {
    const active = state.route[0] === page.route;
    return `<a class="nav-link${active ? ' active' : ''}" href="#${page.route}"${active ? ' aria-current="page"' : ''}>
      ${icon(page.icon, 19)}<span>${page.label}</span></a>`;
  }

  function renderChrome() {
    const [page, item] = state.route;
    $('#sidebar').innerHTML = `
      <a class="brand" href="#overview"><span class="brand-mark">${icon('mark', 27)}</span><span><strong>思屿</strong><small>研究工作台</small></span></a>
      <div class="sidebar-main"><p class="nav-caption">工作空间</p><nav class="nav">${navigation.map(navLink).join('')}</nav></div>
      <div class="sidebar-bottom">${navLink(pageInfo.settings)}
        <div class="workspace-identity"><span class="avatar">${icon('user', 17)}</span><span><strong>个人工作区</strong><small>存储在此浏览器</small></span></div>
      </div>`;
    $('#topbar').innerHTML = `
      <button class="icon-btn mobile-menu" type="button" data-action="open-menu" aria-label="打开菜单" aria-expanded="${state.menu}">${icon('menu')}</button>
      <div class="breadcrumbs"><span>工作空间</span>${icon('chevron', 13)}<a href="#${page}">${pageInfo[page].label}</a>${item ? `${icon('chevron', 13)}<span class="crumb-detail">${page === 'archive' ? '产物详情' : '想法详情'}</span>` : ''}</div>
      <div class="topbar-actions">
        <button class="search-trigger" type="button" data-action="search" aria-label="全局搜索">${icon('search', 18)}<span>搜索想法、资料或产物</span><kbd>Ctrl K</kbd></button>
        <a class="engine-status${state.connected ? ' connected' : ''}" href="#settings" title="查看 AI 连接设置"><span class="status-dot"></span><span>${state.connected ? 'AI 已连接' : '本地模式'}</span></a>
      </div>`;
    document.title = `${pageInfo[page].label} · 思屿`;
  }

  function pageHeading(title, description, actions = '') {
    return `<header class="page-heading"><div><h1>${title}</h1><p>${description}</p></div>${actions ? `<div class="page-actions">${actions}</div>` : ''}</header>`;
  }

  function button(action, label, symbol, style = 'secondary', attributes = '') {
    return `<button type="button" class="button ${style}" data-action="${action}"${attributes ? ` ${attributes}` : ''}>${symbol ? icon(symbol, 17) : ''}<span>${label}</span></button>`;
  }

  function pill(label, color = 'neutral') {
    return `<span class="pill ${color}">${esc(label)}</span>`;
  }

  function fieldOptions(options, value, placeholder = '') {
    return (placeholder ? `<option value="">${placeholder}</option>` : '') +
      options.map(option => `<option value="${esc(option)}"${selected(value, option)}>${esc(option)}</option>`).join('');
  }

  function blank(symbol, title, explanation, control = '') {
    return `<div class="empty-state"><span class="icon-tile green">${icon(symbol, 22)}</span><strong>${title}</strong><p>${explanation}</p>${control}</div>`;
  }

  function miniSearch(name, placeholder, value) {
    return `<label class="mini-search">${icon('search', 17)}<input type="search" aria-label="${placeholder}" placeholder="${placeholder}" data-filter="${name}" value="${esc(value)}"></label>`;
  }

  function imagePreview(image, alt = '') {
    return `<img alt="${esc(alt)}" data-image-preview="${esc(image.id)}" decoding="async">`;
  }

  function imageStrip(images, editable = false) {
    return (images || []).map((image, index) => `<div class="image-attachment">
      <button type="button" class="image-thumbnail" data-action="preview-image" data-id="${esc(image.id)}" data-name="${esc(image.name)}"
        aria-label="查看图片 ${index + 1}：${esc(image.name)}" title="${esc(image.name)}">${imagePreview(image)}</button>
      ${editable ? `<button type="button" class="image-remove" data-action="remove-image" data-id="${esc(image.id)}" aria-label="移除图片 ${index + 1}：${esc(image.name)}">${icon('x', 14)}</button>` : ''}
    </div>`).join('');
  }

  function imageEditor(draft) {
    return `<input type="file" data-image-input aria-label="选择图片" accept="${ImageNotes.accept}" multiple hidden>
      <div class="image-strip" data-image-list ${draft.items.length ? '' : 'hidden'}>${imageStrip(draft.items, true)}</div>
      <p class="image-status" data-image-status role="status" ${draft.reading || draft.error ? '' : 'hidden'}>${draft.reading ? '正在读取图片…' : esc(draft.error)}</p>`;
  }

  function cardIdea(idea) {
    const color = ideaColor[idea.kind] || 'green';
    const sourceCount = idea.sourceIds.filter(key => byId('sources', key)).length;
    const images = idea.images || [];
    const note = ideaText(idea);
    return `<a class="asset-card idea-card" href="#ideas/${esc(idea.id)}">
      <div class="asset-card-top"><span class="icon-tile ${color}">${icon(ideaIcon[idea.kind] || 'bulb', 18)}</span>${pill(idea.kind, color)}</div>
      <h3>${esc(idea.title)}</h3>${note || !images.length ? `<p class="card-excerpt">${esc(note)}</p>` : ''}
      ${images.length ? `<div class="card-image">${imagePreview(images[0])}<span>${icon('image', 13)}${images.length} 张图片</span></div>` : ''}
      <div class="tag-list">${idea.tags.slice(0, 4).map(tag => pill(tag)).join('')}</div>
      <div class="asset-meta"><span>${icon('clock', 14)}${shortDate(idea.createdAt)}</span>
      <span>${icon('link', 14)}${sourceCount} 份资料</span></div>
    </a>`;
  }

  function stat(route, value, label, symbol, color) {
    return `<a class="stat-card" href="#${route}"><span class="icon-tile ${color}">${icon(symbol, 21)}</span><span class="stat-copy"><strong>${value}</strong><span>${label}</span></span>${icon('upRight', 15)}</a>`;
  }

  function sourceChoices(picked, name) {
    if (!state.data.sources.length) return '<p class="picker-empty">还没有可关联的资料。</p>';
    return updated(state.data.sources).map(source => `
      <label class="check-row"><input type="checkbox" name="${name}" value="${esc(source.id)}"${picked.includes(source.id) ? ' checked' : ''}>
        <span>${esc(source.title)}</span><small>${esc(source.kind)}</small></label>`).join('');
  }

  function sourcePicker(picked, name, label = '关联资料') {
    const count = picked.filter(key => byId('sources', key)).length;
    return `<details class="source-picker"><summary class="button secondary compact">${icon('link', 16)}<span data-picker-label="${label}">${label}${count ? ` · ${count}` : ''}</span>${icon('down', 13)}</summary>
      <div class="picker-panel"><span class="picker-title">${label}</span><div class="picker-options">${sourceChoices(picked, name)}</div></div></details>`;
  }

  function captureForm(scope) {
    const model = state[scope];
    return `<form class="capture-form image-form" data-form="${scope}" data-attachments>
      <label class="sr-only" for="${scope}-text">想法原文</label>
      <div class="capture-input"><textarea id="${scope}-text" data-capture="${scope}" name="text" rows="3" maxlength="12000" placeholder="写下想法，或直接粘贴截图……">${textareaValue(model.text)}</textarea><span class="character-count" data-count="${scope}">${model.text.length} / 12000</span></div>
      ${imageEditor(model.attachments)}
      <div class="capture-footer"><div class="capture-tools">${button('pick-images', '添加图片', 'image', 'secondary compact', 'title="可以粘贴或拖入截图"')}${sourcePicker(model.sourceIds, `${scope}-source`)}</div><div class="capture-submit"><span class="key-help">Ctrl + Enter</span><button class="button primary" type="submit" ${model.attachments.reading ? 'disabled' : ''}>${icon('plus', 17)}<span>保存想法</span></button></div></div>
    </form>`;
  }

  function autoToggle(scope) {
    return `<label class="auto-toggle" title="自动生成标题、标签和资料关联">${icon('sparkle', 16)}<span>自动整理</span><input type="checkbox" data-auto="${scope}" ${state[scope].auto ? 'checked' : ''}><span class="switch" aria-hidden="true"></span></label>`;
  }

  function renderRecent() {
    const items = updated(state.data.ideas).slice(0, 3);
    return items.length ? items.map(cardIdea).join('') : blank('bulb', '你的想法会出现在这里', '从一个疑问、一条反例或一个类比开始。', button('jump-capture', '记下第一个想法', 'plus', 'primary'));
  }

  function renderStats() {
    const { ideas, sources, products } = state.data;
    const versions = products.reduce((sum, product) => sum + product.versions.length, 0);
    return `${stat('ideas', ideas.length, '想法资产', 'bulb', 'green')}${stat('sources', sources.length, '研究资料', 'book', 'blue')}
        ${stat('archive', products.length, '重组产物', 'layers', 'purple')}${stat('archive', versions, '迭代版本', 'loop', 'gold')}`;
  }

  function renderOverview() {
    return `<div class="overview">
      <section class="hero" aria-labelledby="hero-title">
        <canvas class="hero-art" id="hero-art" aria-hidden="true"></canvas>
        <div class="hero-content">
          <h1 id="hero-title">让想法长成研究</h1>
          <p>随手留下灵感，把想法与资料相连，并通过重组和反馈持续迭代。</p>
          <div class="hero-actions">${button('jump-capture', '记录新想法', 'plus', 'hero-primary')}<a class="button hero-secondary" href="#lab">${icon('flask', 17)}<span>开始重组</span>${icon('arrow', 15)}</a></div>
        </div>
      </section>
      <div class="stats" aria-label="工作区统计">${renderStats()}</div>
      <div class="desk-grid">
        <section class="panel quick-panel" id="quick-panel" aria-labelledby="quick-title">
          <div class="panel-head"><div class="panel-title"><span class="icon-tile green small">${icon('pen', 18)}</span><h2 id="quick-title">快速捕获</h2></div>${autoToggle('quick')}</div>
          <p class="panel-description">文字和截图都能直接保存。也可以把图片拖进输入区。</p>
          ${captureForm('quick')}
        </section>
        <section class="panel loop-panel" aria-labelledby="loop-title">
          <div class="panel-head"><div class="panel-title"><span class="icon-tile green small">${icon('loop', 18)}</span><h2 id="loop-title">研究循环</h2></div></div>
          <div class="loop-steps">
            <button type="button" data-action="jump-capture" class="loop-step"><span class="step-icon">${icon('bulb', 16)}</span><span><strong>捕获想法</strong><small>保留问题、直觉与联想</small></span>${icon('chevron', 14)}</button>
            <a href="#sources" class="loop-step"><span class="step-icon">${icon('link', 16)}</span><span><strong>关联资料</strong><small>为想法补上依据与语境</small></span>${icon('chevron', 14)}</a>
            <a href="#lab" class="loop-step"><span class="step-icon">${icon('flask', 16)}</span><span><strong>重组产物</strong><small>从已有想法提炼新的方向</small></span>${icon('chevron', 14)}</a>
            <a href="#archive" class="loop-step"><span class="step-icon">${icon('loop', 16)}</span><span><strong>评分迭代</strong><small>将反馈带入下一版本</small></span>${icon('chevron', 14)}</a>
          </div>
        </section>
      </div>
      <section class="recent-section" aria-labelledby="recent-title"><div class="section-head"><h2 id="recent-title">最近的想法</h2><a class="text-link" href="#ideas">查看全部${icon('arrow', 16)}</a></div>
        <div class="asset-grid" id="recent-grid">${renderRecent()}</div>
      </section>
    </div>`;
  }

  function includesQuery(query, ...fields) {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const content = fields.flat().join(' ').toLowerCase();
    return terms.every(term => content.includes(term));
  }

  function ideaMatches(query, idea) {
    return includesQuery(query, idea.title, ideaText(idea), idea.tags, (idea.images || []).map(image => image.name));
  }

  function ideasList() {
    const { q, kind, tag } = state.ideaFilter;
    const list = updated(state.data.ideas).filter(idea => (!kind || idea.kind === kind) && (!tag || idea.tags.includes(tag)) && ideaMatches(q, idea));
    return list.length ? list.map(cardIdea).join('') : blank('bulb', q || kind || tag ? '没有符合条件的想法' : '还没有想法资产', q || kind || tag ? '试试别的关键词或标签。' : '随手记下一句话，日后可以从这里重新找到它。', !state.data.ideas.length ? button('new-idea', '记录想法', 'plus', 'primary') : '');
  }

  function renderIdeas() {
    const { q, kind, tag } = state.ideaFilter;
    const tags = unique(state.data.ideas.flatMap(idea => idea.tags)).sort((a, b) => a.localeCompare(b, 'zh'));
    return `${pageHeading('想法资产', '保留原始思考，用主题和资料关联找到可以重用的线索。', button('new-idea', '记录想法', 'plus', 'primary'))}
      <div class="toolbar"><div class="filters">${miniSearch('idea-q', '搜索想法', q)}
        <label class="select-filter">${icon('filter', 17)}<select aria-label="按想法类型筛选" data-filter="idea-kind">${fieldOptions(Research.ideaKinds, kind, '全部类型')}</select></label>
        <label class="select-filter"><select aria-label="按标签筛选" data-filter="idea-tag">${fieldOptions(tags, tag, '全部标签')}</select></label></div>
        <span class="total-label">${state.data.ideas.length} 条想法</span></div>
      <section class="asset-grid" id="ideas-list" aria-label="想法资产列表">${ideasList()}</section>`;
  }

  function renderRelated(idea) {
    const matches = Research.relatedIdeas(idea, state.data.ideas);
    if (!matches.length) return '';
    return `<section class="panel form-panel"><div class="panel-head"><div class="panel-title"><span class="icon-tile purple small">${icon('branch', 18)}</span><h2>相关想法</h2></div></div>
      <div class="related-list">${matches.map(match => {
        const evidence = [match.tags.length && `共同主题 ${match.tags.join('、')}`, match.sources.length && `共享 ${match.sources.length} 份资料`].filter(Boolean).join(' · ');
        return `<div class="related-row"><a href="#ideas/${esc(match.idea.id)}"><strong>${esc(match.idea.title)}</strong><small>${esc(evidence)}</small></a>
          <button type="button" class="icon-btn" data-action="pair-ideas" data-id="${esc(idea.id)}" data-other="${esc(match.idea.id)}" aria-label="与${esc(match.idea.title)}一起重组" title="一起重组">${icon('flask', 17)}</button></div>`;
      }).join('')}</div></section>`;
  }

  function renderIdea(idea) {
    if (!idea) return blank('bulb', '找不到这个想法', '可以从想法资产列表继续查看。', `<a class="button primary" href="#ideas">返回想法资产</a>`);
    const origin = idea.origin && byId('products', idea.origin.productId);
    const images = idea.images || [];
    return `<div class="detail-back"><a class="text-link" href="#ideas">${icon('back', 16)}返回想法资产</a></div>
      ${pageHeading(esc(idea.title), `${fullDate.format(new Date(idea.createdAt))}记录 · ${idea.example ? '示例' : modeLabel(idea.method) || '个人想法'}`, button('to-lab', '加入重组', 'flask', 'primary', `data-id="${esc(idea.id)}"`))}
      ${idea.origin ? `<div class="notice provenance">${icon('branch', 17)}<span>来自${origin ? `<a href="#archive/${esc(origin.id)}/${esc(idea.origin.versionId)}">${esc(idea.origin.title)}</a>` : `「${esc(idea.origin.title)}」`}</span></div>` : ''}
      <form class="detail-grid" data-form="edit-idea" data-id="${esc(idea.id)}" data-attachments>
        <section class="panel form-panel image-form"><div class="panel-head"><h2>想法原文</h2>${button('organize-idea', state.connected ? 'AI 整理' : '自动整理', 'sparkle', 'secondary compact')}</div>
          <label class="field"><span>标题</span><input name="title" required maxlength="100" value="${esc(idea.title)}"></label>
          <label class="field"><span>文字笔记</span><textarea name="text" maxlength="12000" rows="${images.length ? 4 : 7}" placeholder="补充这条想法，或直接粘贴截图">${textareaValue(idea.text)}</textarea></label>
          <div class="image-toolbar"><h3>图片</h3>${button('pick-images', '添加图片', 'image', 'secondary compact')}</div>
          ${imageEditor(newImageDraft(images))}
          <div class="image-transcript" data-image-transcript ${images.length || idea.imageText ? '' : 'hidden'}>
            <div class="image-toolbar"><label for="idea-image-text">图片文字</label>${state.connected ? button('transcribe-images', 'AI 提取文字', 'sparkle', 'secondary compact', images.length ? '' : 'disabled') : ''}</div>
            <div class="field"><textarea id="idea-image-text" name="imageText" rows="3" maxlength="20000" placeholder="在这里补充或修改截图里的文字，就能搜索和重组。">${textareaValue(idea.imageText)}</textarea></div>
            ${state.connected ? '<p class="field-note">提取时会把所附图片发送给当前连接的模型。请使用支持图片输入的模型。</p>' : ''}
          </div>
          <div class="form-actions">${button('delete-idea', '删除想法', 'trash', 'subtle danger', `data-id="${esc(idea.id)}"`)}<button class="button primary" type="submit">${icon('check', 17)}保存更改</button></div>
        </section>
        <aside class="product-aside"><section class="panel form-panel"><div class="panel-head"><h2>资产信息</h2></div>
          <label class="field"><span>想法类型</span><select name="kind">${fieldOptions(Research.ideaKinds, idea.kind)}</select></label>
          <label class="field"><span>标签</span><input name="tags" maxlength="150" value="${esc(idea.tags.join('，'))}" placeholder="使用逗号分隔标签"></label>
          <fieldset class="field link-field"><legend>关联资料</legend><div class="link-list">${sourceChoices(idea.sourceIds, 'sources')}</div></fieldset>
        </section>${renderRelated(idea)}</aside>
      </form>`;
  }

  function sourcesList() {
    const { q, kind } = state.sourceFilter;
    const list = updated(state.data.sources).filter(source => (!kind || source.kind === kind) && includesQuery(q, source.title, source.notes, source.url));
    if (!list.length) return blank('book', q || kind ? '没有符合条件的资料' : '还没有研究资料', q || kind ? '试试别的关键词或资料类型。' : '添加文献链接、数据说明、笔记或手稿摘录。', !state.data.sources.length ? button('new-source', '添加资料', 'plus', 'primary') : '');

    return list.map(source => {
      const linked = state.data.ideas.filter(idea => idea.sourceIds.includes(source.id)).length;
      const address = Research.url(source.url);
      return `<article class="asset-card source-card"><div class="asset-card-top"><span class="icon-tile blue">${icon(source.kind === '文献' ? 'book' : 'file', 19)}</span>${pill(source.kind, 'blue')}</div>
        <h3><button data-action="edit-source" data-id="${esc(source.id)}" type="button" class="inline-button">${esc(source.title)}</button></h3>
        <p class="card-excerpt">${esc(source.notes) || '尚未添加摘要或摘录。'}</p>
        <div class="asset-meta"><span>${icon('link', 14)}${linked} 条想法</span><div class="source-card-actions">${address ? `<a href="${esc(address)}" target="_blank" rel="noopener noreferrer" aria-label="打开资料链接" title="打开资料链接">${icon('upRight', 17)}</a>` : ''}<button type="button" data-action="edit-source" data-id="${esc(source.id)}" aria-label="编辑资料" title="编辑资料">${icon('pen', 16)}</button></div></div>
      </article>`;
    }).join('');
  }

  function renderSources() {
    const { q, kind } = state.sourceFilter;
    return `${pageHeading('研究资料', '保存文献线索和原始摘录，让重组的想法有据可查。', button('new-source', '添加资料', 'plus', 'primary'))}
      <div class="toolbar"><div class="filters">${miniSearch('source-q', '搜索资料', q)}
        <label class="select-filter">${icon('filter', 17)}<select aria-label="按资料类型筛选" data-filter="source-kind">${fieldOptions(Research.sourceKinds, kind, '全部类型')}</select></label></div>
        <span class="total-label">${state.data.sources.length} 份资料</span></div>
      <section class="asset-grid" id="sources-list" aria-label="研究资料列表">${sourcesList()}</section>`;
  }

  function ideaChoices(picked, filter = '', exclude = [], name = 'lab-idea') {
    const ideas = updated(state.data.ideas).filter(idea => !exclude.includes(idea.id) && ideaMatches(filter, idea));
    if (!ideas.length) return '<p class="picker-empty">没有可选的想法。</p>';
    return ideas.map(idea => `<label class="lab-choice${picked.includes(idea.id) ? ' is-picked' : ''}">
      <input type="checkbox" name="${name}" value="${esc(idea.id)}"${picked.includes(idea.id) ? ' checked' : ''}>
      <span class="lab-choice-copy"><strong>${esc(idea.title)}</strong><small>${esc(truncate(ideaText(idea), 120) || (idea.images?.length ? `${idea.images.length} 张图片` : ''))}</small></span>${pill(idea.kind, ideaColor[idea.kind])}</label>`).join('');
  }

  function labSelections() {
    const selectedIdeas = state.lab.ideaIds.filter(key => byId('ideas', key));
    return selectedIdeas.map(key => `<button type="button" class="tag-remove" data-action="unpick-idea" data-id="${esc(key)}" aria-label="移除${esc(byId('ideas', key).title)}">${esc(truncate(byId('ideas', key).title, 22))}${icon('x', 12)}</button>`).join('');
  }

  function labSourceCount() {
    const linked = state.lab.includeLinked ? state.lab.ideaIds.flatMap(key => byId('ideas', key)?.sourceIds || []) : [];
    return unique([...linked, ...state.lab.sourceIds]).filter(key => byId('sources', key)).length;
  }

  function renderLab() {
    const lab = state.lab;
    const count = lab.ideaIds.filter(key => byId('ideas', key)).length;
    return `${pageHeading('重组实验室', '把不同时间留下的线索放到一起，形成可以验证、评分和迭代的研究草稿。')}
      <form class="detail-grid lab-grid" data-form="compose">
        <section class="panel form-panel"><div class="panel-head"><div class="panel-title"><span class="icon-tile green small">${icon('bulb', 17)}</span><h2>选择想法</h2></div><span class="total-label" id="lab-count">已选 ${count} 条</span></div>
          <div class="lab-search">${miniSearch('lab-q', '查找可重组的想法', lab.q)}</div>
          <div class="lab-choices" id="lab-choices">${state.data.ideas.length ? ideaChoices(lab.ideaIds, lab.q) : blank('bulb', '先积累一个想法', '记录一条想法后，就可以在这里生成研究草稿。', button('new-idea', '记录想法', 'plus', 'primary'))}</div>
        </section>
        <section class="panel form-panel lab-options"><div class="panel-head"><div class="panel-title"><span class="icon-tile purple small">${icon('flask', 17)}</span><h2>重组设置</h2></div></div>
          <div class="selection-chips" id="lab-selections" ${count ? '' : 'hidden'}>${labSelections()}</div>
          <label class="field"><span>产物类型</span><select name="kind" data-lab="kind">${fieldOptions(Research.productKinds, lab.kind)}</select></label>
          <label class="field"><span>研究方向 <small>选填</small></span><textarea name="direction" rows="4" maxlength="2000" data-lab="direction" placeholder="例如，比较两条想法在哪些条件下可以互相验证">${textareaValue(lab.direction)}</textarea></label>
          <label class="plain-check"><input type="checkbox" name="includeLinked" data-lab="includeLinked" ${lab.includeLinked ? 'checked' : ''}>带入想法已关联的资料</label>
          <div class="lab-source-row">${sourcePicker(lab.sourceIds, 'lab-source', '补充资料')}<small id="lab-source-count">将使用 ${labSourceCount()} 份资料</small></div>
          <button class="button primary full-width" type="submit" id="lab-generate" ${count && !state.running ? '' : 'disabled'}>${icon('sparkle', 18)}<span>${state.running ? '正在生成…' : '生成研究草稿'}</span></button>
          <p class="field-note">${state.connected ? '由已连接的 AI 服务生成' : '使用本地规则生成结构化草稿'}，产物会存入迭代档案。</p>
        </section>
      </form>`;
  }

  function archiveList() {
    const { q, status } = state.archiveFilter;
    const products = updated(state.data.products).filter(product => {
      const version = latest(product);
      return (!status || (status === 'rated' ? !!version.review : !version.review))
        && includesQuery(q, product.kind, product.versions.map(entry => `${entry.title} ${entry.summary}`));
    });
    if (!products.length) return blank('history', q || status ? '没有符合条件的产物' : '迭代档案还是空的', q || status ? '试试别的关键词或评分状态。' : '生成第一份研究草稿，就可以为它评分并保留后续版本。', !state.data.products.length ? '<a class="button primary" href="#lab">打开重组实验室</a>' : '');
    return products.map(product => {
      const version = latest(product);
      const score = average(version.review);
      return `<a class="asset-card product-card" href="#archive/${esc(product.id)}">
        <div class="asset-card-top"><span class="icon-tile purple">${icon('layers', 19)}</span><span class="pill neutral">v${version.number}</span></div>
        <h3>${esc(version.title)}</h3><p class="card-excerpt">${esc(version.summary)}</p>
        <div class="tag-list">${pill(product.kind, 'purple')}${score === null ? pill('待评分') : `<span class="rating-chip">${icon('star', 14)}${score.toFixed(1)}</span>`}</div>
        <div class="asset-meta"><span>${icon('clock', 14)}${shortDate(version.date)}</span><span>${icon('layers', 14)}${product.versions.length} 个版本</span></div>
      </a>`;
    }).join('');
  }

  function renderArchive() {
    const { q, status } = state.archiveFilter;
    return `${pageHeading('迭代档案', '回看草稿和评审意见，从任意版本继续推敲。', `<a class="button primary" href="#lab">${icon('flask', 17)}开始重组</a>`)}
      <div class="toolbar"><div class="filters">${miniSearch('archive-q', '搜索产物', q)}
        <label class="select-filter">${icon('filter', 17)}<select aria-label="按评分状态筛选" data-filter="archive-status"><option value="">全部状态</option><option value="open"${selected(status, 'open')}>待评分</option><option value="rated"${selected(status, 'rated')}>已评分</option></select></label></div>
        <span class="total-label">${state.data.products.length} 份产物</span></div>
      <section class="asset-grid" id="archive-list" aria-label="重组产物列表">${archiveList()}</section>`;
  }

  function renderRating(version) {
    const score = average(version.review);
    return `<section class="panel form-panel review-panel"><div class="panel-head"><div class="panel-title"><span class="icon-tile gold small">${icon('star', 18)}</span><h2>版本评分</h2></div>
      <span class="${score === null ? 'total-label' : 'rating-chip'}">${score === null ? '待评分' : `${icon('star', 13)}${score.toFixed(1)} / 5`}</span></div>
      <form data-form="review" data-version="${esc(version.id)}">
        ${Research.dimensions.map(dimension => `<fieldset class="rating-field" title="${dimension.guide}"><legend>${dimension.label}</legend><div class="score-options">${[1, 2, 3, 4, 5].map(value => `<label><input type="radio" name="${dimension.id}" value="${value}" aria-label="${dimension.label} ${value} 分" ${version.review?.scores[dimension.id] === value ? 'checked' : ''} required><span>${value}</span></label>`).join('')}</div></fieldset>`).join('')}
        <label class="field"><span>反馈 <small>选填</small></span><textarea name="notes" rows="3" maxlength="4000" placeholder="下一版需要检验或修改什么？">${textareaValue(version.review?.notes)}</textarea></label>
        <button class="button primary full-width" type="submit">${icon('check', 17)}保存评分</button>
      </form></section>`;
  }

  function renderTrace(version) {
    const { ideas, sources, direction, revision } = version.context;
    return `<section class="panel form-panel trace-panel"><div class="panel-head"><div class="panel-title"><span class="icon-tile blue small">${icon('link', 18)}</span><h2>来源线索</h2></div><span class="total-label">v${version.number} 快照</span></div>
      ${direction ? `<p class="trace-direction"><strong>研究方向</strong>${esc(direction)}</p>` : ''}
      ${revision ? `<p class="trace-direction"><strong>本轮调整</strong>${esc(revision)}</p>` : ''}
      <div class="trace-grid"><div><h3>想法 · ${ideas.length}</h3>${ideas.map(idea => {
        const exists = byId('ideas', idea.id);
        return `<details class="trace-item"><summary>${icon('bulb', 15)}<span>${esc(idea.title)}</span>${icon('down', 13)}</summary>
          ${idea.text ? `<p>${esc(idea.text)}</p>` : ''}${idea.imageText ? `<p><strong>图片文字</strong><br>${esc(idea.imageText)}</p>` : ''}
          ${idea.images?.length ? `<div class="image-strip">${imageStrip(idea.images)}</div>` : ''}${exists ? `<a class="text-link" href="#ideas/${esc(idea.id)}">查看想法${icon('arrow', 14)}</a>` : ''}</details>`;
      }).join('')}</div><div><h3>资料 · ${sources.length}</h3>${sources.map(source => {
        const address = Research.url(source.url);
        return `<details class="trace-item"><summary>${icon('book', 15)}<span>${esc(source.title)}</span>${icon('down', 13)}</summary><p>${esc(source.notes) || '这份资料没有摘录。'}</p>${address ? `<a class="text-link" href="${esc(address)}" target="_blank" rel="noopener noreferrer">打开资料${icon('upRight', 14)}</a>` : ''}</details>`;
      }).join('') || '<p class="muted small-text">此版本没有引用资料。</p>'}</div></div>
    </section>`;
  }

  function renderProduct(product, versionKey) {
    if (!product) return blank('history', '找不到这个产物', '可从档案列表查看其他草稿。', '<a class="button primary" href="#archive">返回迭代档案</a>');
    const version = product.versions.find(entry => entry.id === versionKey) || latest(product);
    const parent = product.versions.find(entry => entry.id === version.parentId);
    const method = { ai: 'AI 重组', local: '本地重组', manual: '手动修订' }[version.method];
    const versionAttr = `data-version="${esc(version.id)}"`;
    return `<div class="detail-back"><a class="text-link" href="#archive">${icon('back', 16)}返回迭代档案</a></div>
      <header class="page-heading product-heading"><div><div class="product-kicker">${pill(product.kind, 'purple')}${pill(`v${version.number}`, 'green')}${version.method === 'sample' ? pill('示例') : ''}</div><h1>${esc(version.title)}</h1>
        <p>${fullDate.format(new Date(version.date))}${method ? ` · ${method}` : ''}${parent ? ` · 基于 <a class="text-link" href="#archive/${esc(product.id)}/${esc(parent.id)}">v${parent.number}</a>` : ''}</p></div>
        <div class="page-actions">${button('edit-draft', '编辑草稿', 'pen', 'secondary', versionAttr)}${button('iterate', '基于此版本迭代', 'loop', 'primary', versionAttr)}</div></header>
      <div class="detail-grid product-grid"><div class="product-main">
        <article class="panel manuscript"><div class="panel-head"><h2>产物正文</h2><div class="panel-actions">${button('reseed', '沉淀为想法', 'bulb', 'secondary compact', `data-version="${esc(version.id)}"`)}${button('download-version', '导出', 'download', 'secondary compact', `data-version="${esc(version.id)}"`)}</div></div>
          <p class="manuscript-summary">${esc(version.summary)}</p>
          ${version.sections.map(section => `<section><h3>${esc(section.title)}</h3><p>${esc(section.text)}</p></section>`).join('')}
        </article>${renderTrace(version)}
      </div><aside class="product-aside">${renderRating(version)}
        <section class="panel form-panel version-panel"><div class="panel-head"><div class="panel-title"><span class="icon-tile green small">${icon('history', 18)}</span><h2>版本历史</h2></div></div>
          <div class="version-list">${newer(product.versions).map(entry => `<a class="version-row${entry.id === version.id ? ' current' : ''}" href="#archive/${esc(product.id)}/${esc(entry.id)}"${entry.id === version.id ? ' aria-current="true"' : ''}><span class="version-tile">v${entry.number}</span><span><strong>${entry.id === version.id ? '当前查看' : esc(truncate(entry.title, 17))}</strong><small>${shortDate(entry.date)}${entry.review ? ` · ${average(entry.review).toFixed(1)} 分` : ' · 待评分'}</small></span>${icon('chevron', 14)}</a>`).join('')}</div>
        </section></aside>
      </div>`;
  }

  function renderSettings() {
    const { base, model } = state.provider;
    const canUseAI = Boolean(state.health) || supportsBrowserAI;
    const sampleCount = ['ideas', 'sources', 'products'].reduce((total, name) => total + state.data[name].filter(entry => entry.example).length, 0);
    return `${pageHeading('设置与备份', '管理 AI 连接，以及留在此浏览器里的研究资产。')}
      <div class="detail-grid settings-grid">
        <section class="panel form-panel"><div class="panel-head"><div class="panel-title"><span class="icon-tile green small">${icon('sparkle', 18)}</span><h2>AI 服务</h2></div>${pill(state.connected ? '已连接' : '本地模式', state.connected ? 'green' : 'neutral')}</div>
          <p class="panel-description">支持 OpenAI 兼容的 Chat Completions 接口。${supportsBrowserAI ? '线上版需要允许浏览器跨域请求的 HTTPS 服务。' : ''}启用后，整理会发送想法原文与资料信息，重组会发送所选想法、摘录和版本反馈。</p>
          ${canUseAI ? '' : '<div class="notice"><span>请通过本地服务打开网页以连接 AI。在项目目录运行 <code>node server.mjs</code>，再打开 <code>http://127.0.0.1:4173</code>。</span></div>'}
          <form data-form="connect">
            <label class="field"><span>API 地址</span><input name="base" type="url" maxlength="500" required value="${esc(base)}" placeholder="https://api.openai.com/v1"></label>
            <label class="field"><span>模型</span><input name="model" required maxlength="160" value="${esc(model)}" placeholder="gpt-4.1-mini"></label>
            <label class="field"><span>API 密钥</span><input name="key" type="password" autocomplete="new-password" maxlength="2000" placeholder="${state.key ? '当前页面已启用密钥，可输入新密钥' : state.health?.hasServerKey ? '留空使用本地服务配置的密钥' : '输入密钥，免密服务可留空'}"></label>
            <p class="field-note">表单密钥只在当前页面会话有效。关闭 AI 后可以继续使用本地整理与重组。</p>
            <div class="form-actions connection-actions">${state.connected ? button('disconnect', '切回本地模式', null, 'secondary') : ''}<button class="button primary" type="submit" ${canUseAI ? '' : 'disabled'}>${icon('link', 17)}测试并启用</button></div>
          </form>
        </section>
        <section class="panel form-panel"><div class="panel-head"><div class="panel-title"><span class="icon-tile blue small">${icon('database', 18)}</span><h2>工作区数据</h2></div></div>
          <p class="panel-description">备份包含想法、截图、资料、重组产物和评分。更换设备时，可以导出并在新工作区导入。</p>
          <div class="settings-actions">
            <div><div><strong>导出备份</strong><small>保存工作区 JSON 文件</small></div>${button('download-backup', '导出', 'download', 'secondary compact')}</div>
            <div><div><strong>导入备份</strong><small>使用备份恢复整个工作区</small></div>${button('upload-backup', '导入', 'upload', 'secondary compact')}</div>
            <div><div><strong>整理示例</strong><small>${sampleCount ? `有 ${sampleCount} 条未修改的内置示例` : '工作区里已没有未修改的示例'}</small></div>${button('remove-samples', '移除', 'trash', 'secondary compact', sampleCount ? '' : 'disabled')}</div>
          </div>
        </section>
      </div>`;
  }

  function drawHero() {
    const canvas = $('#hero-art');
    if (!canvas) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (!width || !height) return;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(ratio, ratio);
    const scale = Math.max(width / 670, height / 260);
    ctx.translate(width - 670 * scale, (height - 260 * scale) / 2);
    ctx.scale(scale, scale);

    const center = { x: 381, y: 131 };
    let seed = 417;
    const random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
    const aura = ctx.createRadialGradient(center.x, center.y, 6, center.x, center.y, 235);
    aura.addColorStop(0, 'rgba(141, 205, 123, .19)');
    aura.addColorStop(.5, 'rgba(75, 154, 112, .09)');
    aura.addColorStop(1, 'rgba(58, 139, 99, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(60, 0, 610, 260);

    for (let x = 116; x < 660; x += 17) {
      for (let y = 10; y < 255; y += 17) {
        const opacity = Math.max(0, 1 - Math.hypot((x - 405) / 300, (y - 132) / 155));
        ctx.fillStyle = `rgba(170, 224, 177, ${opacity * .27})`;
        ctx.fillRect(x, y, 1.1, 1.1);
      }
    }

    const orbit = (rx, ry, tilt, color, lineWidth = 1) => {
      ctx.beginPath();
      ctx.ellipse(center.x, center.y, rx, ry, tilt, 0, Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    };
    orbit(249, 96, -.22, 'rgba(165, 219, 157, .13)');
    orbit(221, 81, -.28, 'rgba(165, 219, 157, .28)');
    orbit(181, 65, -.28, 'rgba(165, 219, 157, .22)');
    orbit(135, 44, -.28, 'rgba(175, 227, 163, .2)');
    orbit(214, 58, .26, 'rgba(143, 211, 159, .12)');
    ctx.setLineDash([2, 5]);
    orbit(195, 108, -.32, 'rgba(177, 228, 179, .18)');
    ctx.setLineDash([]);

    const anchors = [
      { x: 159, y: 159, r: 2.2 }, { x: 222, y: 190, r: 3.6 }, { x: 266, y: 107, r: 3 },
      { x: 304, y: 195, r: 2.3 }, { x: 339, y: 81, r: 3.5 }, { x: 381, y: 131, r: 6.4 },
      { x: 430, y: 64, r: 2.4 }, { x: 465, y: 167, r: 4.4 }, { x: 520, y: 180, r: 2.4 },
      { x: 554, y: 88, r: 4 }, { x: 596, y: 118, r: 2.6 }, { x: 616, y: 69, r: 1.8 },
      { x: 312, y: 40, r: 2.2 }, { x: 442, y: 214, r: 2.5 }, { x: 520, y: 46, r: 2.3 },
    ];
    const paths = [[0, 1, 2, 4, 5, 7, 8, 10, 11], [1, 3, 5, 6, 14, 9, 10], [2, 12, 4, 6, 9, 7, 13, 3], [2, 5, 9], [4, 3], [6, 7]];
    for (const route of paths) {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(161, 221, 155, .43)';
      ctx.lineWidth = .8;
      for (const [index, node] of route.entries()) {
        const { x, y } = anchors[node];
        if (!index) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    for (let index = 0; index < 85; index++) {
      const x = 115 + random() * 510;
      const y = 12 + random() * 237;
      const r = random();
      ctx.beginPath();
      ctx.fillStyle = `rgba(192, 236, 168, ${.15 + r * .40})`;
      ctx.arc(x, y, .35 + r * .8, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const node of anchors) {
      const { x, y, r } = node;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 4.5);
      glow.addColorStop(0, `rgba(196, 247, 148, ${r > 4 ? .7 : .44})`);
      glow.addColorStop(1, 'rgba(195, 242, 137, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - r * 4.5, y - r * 4.5, r * 9, r * 9);
      ctx.beginPath();
      ctx.fillStyle = r > 3.5 ? '#d7f8ac' : '#9bd88f';
      ctx.arc(x, y, r * .72, 0, Math.PI * 2);
      ctx.fill();
      if (r >= 3.5) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(198, 248, 159, .55)';
        ctx.lineWidth = .85;
        ctx.arc(x, y, r * 1.75, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    for (const [x, y, r] of [[381, 131, 18], [528, 119, 4], [296, 70, 3], [493, 197, 4], [222, 58, 3], [623, 170, 3]]) {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(191, 235, 165, .63)';
      ctx.lineWidth = .8;
      ctx.moveTo(x - r, y); ctx.lineTo(x + r, y);
      ctx.moveTo(x, y - r); ctx.lineTo(x, y + r);
      ctx.stroke();
    }
  }

  function render() {
    renderChrome();
    if (!state.data) return;
    const [page, item, version] = state.route;
    const views = {
      overview: renderOverview, ideas: () => item ? renderIdea(byId('ideas', item)) : renderIdeas(),
      sources: renderSources, lab: renderLab, archive: () => item ? renderProduct(byId('products', item), version) : renderArchive(), settings: renderSettings,
    };
    main.innerHTML = views[page]();
    const editor = $('[data-form="edit-idea"]', main);
    if (editor) editorImages.set(editor, newImageDraft(byId('ideas', item).images || []));
    watchImagePreviews(main);
    if (page === 'overview') requestAnimationFrame(drawHero);
  }

  function refreshLists() {
    const locations = [['.stats', renderStats], ['#recent-grid', renderRecent], ['#ideas-list', ideasList], ['#sources-list', sourcesList], ['#archive-list', archiveList]];
    for (const [selector, view] of locations) if ($(selector)) $(selector).innerHTML = view();
    const first = $('#lab-choices');
    if (first && state.data.ideas.length) {
      first.innerHTML = ideaChoices(state.lab.ideaIds, state.lab.q);
      updateLabSelection();
    }
    watchImagePreviews(main);
  }

  function imageDraftFor(form) {
    if (!form?.hasAttribute('data-attachments')) return null;
    if (form.dataset.form !== 'edit-idea') return state[form.dataset.form].attachments;
    return editorImages.get(form);
  }

  const imageForm = 'form[data-attachments]';
  const previewUrls = new Map();
  const previewObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).map(entry => entry.target);
    if (visible.length) void renderImagePreviews(visible).catch(fail);
  });

  async function renderImagePreviews(elements) {
    const needed = [];
    for (const img of elements) {
      previewObserver.unobserve(img);
      const key = img.dataset.imagePreview;
      const file = imageDraftFor(img.closest(imageForm))?.files.get(key);
      needed.push({ img, key, file });
    }
    const { files } = await WorkspaceStore.readImages(needed.filter(entry => !entry.file).map(entry => entry.key));
    for (const { img, key, file } of needed) {
      const blob = file || files.get(key);
      if (!img.isConnected || !blob || previewUrls.get(img)) continue;
      const url = URL.createObjectURL(blob);
      previewUrls.set(img, url);
      img.src = url;
    }
  }

  function watchImagePreviews(root) {
    for (const [img, url] of previewUrls) {
      if (img.isConnected) continue;
      previewObserver.unobserve(img);
      if (url) URL.revokeObjectURL(url);
      previewUrls.delete(img);
    }
    for (const img of all('img[data-image-preview]', root)) {
      if (previewUrls.has(img)) continue;
      previewUrls.set(img, null);
      previewObserver.observe(img);
    }
  }

  function updateImageEditor(form, draft) {
    if (!form.isConnected) {
      const scope = form.dataset.form;
      if (state[scope]?.attachments !== draft) return;
      form = $(`form[data-form="${scope}"]`);
      if (!form) return;
    }
    const list = $('[data-image-list]', form);
    list.innerHTML = imageStrip(draft.items, true);
    list.hidden = !draft.items.length;
    const caption = $('[data-image-status]', form);
    caption.textContent = draft.reading ? '正在读取图片…' : draft.error;
    caption.hidden = !caption.textContent;
    const submit = $('button[type="submit"]', form);
    if (!submit.dataset.busy) submit.disabled = draft.reading;
    $('[data-action="pick-images"]', form).disabled = draft.reading;
    const transcript = $('[data-image-transcript]', form);
    if (transcript) {
      transcript.hidden = !draft.items.length && !form.elements.imageText.value;
      const assist = $('[data-action="transcribe-images"]', form);
      if (assist && !assist.dataset.busy) assist.disabled = !draft.items.length || draft.reading;
    }
    watchImagePreviews(form);
  }

  async function addImages(form, files, pasted = false) {
    const draft = imageDraftFor(form);
    if (!files.length || draft.reading || $('button[type="submit"]', form).dataset.busy) return;
    const space = Research.imageLimit - draft.items.length;
    const errors = files.length > space ? new Set([`每条想法最多添加 ${Research.imageLimit} 张图片。`]) : new Set();
    const selected = files.slice(0, space);
    draft.reading = !!selected.length;
    draft.error = '';
    updateImageEditor(form, draft);
    for (const file of selected) {
      try {
        const blob = await ImageNotes.openFile(file);
        const name = pasted ? `截图.${blob.type === 'image/jpeg' ? 'jpg' : blob.type.split('/')[1]}` : clean(file.name, 120) || '图片';
        const key = id();
        draft.items.push({ id: key, name });
        draft.files.set(key, blob);
        if (form.dataset.form === 'edit-idea') form.dataset.dirty = 'true';
      } catch (error) { errors.add(error.message); }
    }
    draft.reading = false;
    draft.error = [...errors].join(' ');
    updateImageEditor(form, draft);
  }

  function removeImage(control) {
    const form = control.closest(imageForm);
    const draft = imageDraftFor(form);
    if (draft.reading || $('button[type="submit"]', form).dataset.busy) return;
    draft.items = draft.items.filter(image => image.id !== control.dataset.id);
    draft.files.delete(control.dataset.id);
    draft.error = '';
    form.dataset.dirty = 'true';
    updateImageEditor(form, draft);
    $('[data-action="pick-images"]', form).focus();
  }

  async function attachmentFiles(images, draft) {
    const { files } = await WorkspaceStore.readImages(images.filter(image => !draft?.files.has(image.id)).map(image => image.id));
    return images.map(image => {
      const blob = draft?.files.get(image.id) || files.get(image.id);
      if (!blob) throw new Error('找不到图片，请刷新工作区后重试。');
      return blob;
    });
  }

  let openImageUrl;
  async function previewImage(control) {
    const name = control.dataset.name;
    const [blob] = await attachmentFiles([{ id: control.dataset.id }], imageDraftFor(control.closest(imageForm)));
    if (!control.isConnected) return;
    if (openImageUrl) URL.revokeObjectURL(openImageUrl);
    openImageUrl = URL.createObjectURL(blob);
    imageDialog.innerHTML = `<header class="dialog-head"><h2 id="image-title">${esc(name)}</h2>
      <div class="panel-actions">${button('zoom-image', '原尺寸', 'search', 'secondary compact', 'aria-pressed="false"')}
      <a class="button secondary compact" href="${esc(openImageUrl)}" download="${esc(name)}">${icon('download', 16)}下载图片</a>
      <button type="button" class="icon-btn" data-action="close-image" aria-label="关闭图片">${icon('x', 21)}</button></div></header>
      <div class="image-viewer"><img src="${esc(openImageUrl)}" alt="${esc(name)}"></div>`;
    if (!imageDialog.open) imageDialog.showModal();
  }

  function toast(message, type = 'success', link = null) {
    const element = document.createElement('div');
    element.className = `toast ${type}`;
    element.innerHTML = `<span class="toast-icon">${icon(type === 'error' ? 'alert' : 'check', 17)}</span><span>${esc(message)}</span>${link ? `<a href="#${esc(link.path)}">${esc(link.text)}</a>` : ''}<button type="button" class="icon-btn" data-action="dismiss-toast" aria-label="关闭提示">${icon('x', 16)}</button>`;
    const stack = $('#toasts');
    if (stack.children.length >= 3) stack.firstElementChild.remove();
    stack.append(element);
    setTimeout(() => element.remove(), type === 'error' ? 7500 : 5100);
  }

  function fail(error) {
    toast(error?.message || '暂时无法完成，请稍后重试。', 'error');
  }

  async function save(change, files) {
    state.data = await WorkspaceStore.change(change, files);
  }

  function showDialog(type, title, content, options = {}) {
    state.modal = { type, ...options.data };
    dialog.className = `dialog ${options.style || ''}`;
    dialog.innerHTML = `<header class="dialog-head"><h2 id="dialog-title">${title}</h2><button type="button" class="icon-btn" data-action="close-dialog" aria-label="关闭弹窗">${icon('x', 21)}</button></header><div class="dialog-body">${content}</div>`;
    if (!dialog.open) dialog.showModal();
    watchImagePreviews(dialog);
    if (options.focus) $(options.focus, dialog)?.focus();
  }

  function confirm(title, message, action, label = '确认', style = 'primary') {
    showDialog('confirm', title, `<p class="confirm-copy">${message}</p><form data-form="confirm" class="form-actions"><button type="button" class="button secondary" data-action="close-dialog">取消</button><button class="button ${style}" type="submit">${label}</button></form>`, { data: { action }, style: 'dialog-small' });
  }

  function showCapture(text = '', origin = null, sourceIds = []) {
    state.capture = { ...captureState(), text, origin, sourceIds };
    showDialog('capture', origin ? '沉淀为新想法' : '记录新想法', `<div class="capture-modal-top"><p>${origin ? '留下这一轮的新问题或判断，继续积累到想法资产。' : '支持文字笔记和聊天截图。'}</p>${autoToggle('capture')}</div>${captureForm('capture')}`, { focus: '#capture-text' });
  }

  function showSource(source) {
    const entry = source || { title: '', kind: '文献', url: '', notes: '' };
    showDialog('source', source ? '编辑研究资料' : '添加研究资料', `
      <form data-form="source" data-id="${esc(entry.id)}" class="source-form">
        <label class="field"><span>资料标题</span><input name="title" id="source-title" placeholder="输入文献、笔记或数据集标题" maxlength="100" required value="${esc(entry.title)}"></label>
        <label class="field"><span>资料类型</span><select name="kind">${fieldOptions(Research.sourceKinds, entry.kind)}</select></label>
        <label class="field"><span>原文链接 <small>选填</small></span><input name="url" type="url" placeholder="https://" maxlength="2000" value="${esc(entry.url)}"></label>
        <label class="field"><span>摘要或摘录 <small>选填</small></span><textarea name="notes" rows="5" maxlength="30000" placeholder="摘录研究中会用到的内容，并记录出处或页码。">${textareaValue(entry.notes)}</textarea></label>
        <button type="button" class="text-link" data-action="pick-text-file">${icon('upload', 15)}导入 TXT 或 Markdown 摘录</button>
        <input type="file" id="source-file" accept=".txt,.md,text/plain,text/markdown" hidden>
        <div class="form-actions">${source ? button('delete-source', '删除资料', 'trash', 'subtle danger', `data-id="${esc(source.id)}"`) : ''}<button type="button" data-action="close-dialog" class="button secondary">取消</button><button type="submit" class="button primary">${icon('check', 17)}保存资料</button></div>
      </form>`, { focus: '#source-title' });
  }

  function searchResults(query) {
    const ideas = updated(state.data.ideas).filter(idea => ideaMatches(query, idea)).slice(0, query ? 6 : 3);
    const sources = updated(state.data.sources).filter(source => includesQuery(query, source.title, source.notes, source.url)).slice(0, query ? 5 : 2);
    const products = updated(state.data.products).map(product => ({ product, version: newer(product.versions).find(version => includesQuery(query, version.title, version.summary, version.sections.map(section => section.text))) })).filter(entry => entry.version).slice(0, query ? 5 : 2);
    const result = (title, body, symbol, color, action) => `${action}<span class="icon-tile small ${color}">${icon(symbol, 17)}</span><span><strong>${esc(title)}</strong><small>${esc(truncate(body, 115))}</small></span>${icon('chevron', 15)}</a>`;
    const group = (label, rows) => rows.length ? `<section><h3>${label}</h3>${rows.join('')}</section>` : '';
    return group('想法', ideas.map(idea => result(idea.title, ideaText(idea) || (idea.images || []).map(image => image.name).join('、'), 'bulb', 'green', `<a class="search-result" href="#ideas/${esc(idea.id)}">`)))
      + group('资料', sources.map(source => result(source.title, source.notes || source.kind, 'book', 'blue', `<a class="search-result" href="#sources" data-action="search-source" data-id="${esc(source.id)}">`)))
      + group('产物', products.map(({ product, version }) => result(version.title, version.summary, 'layers', 'purple', `<a class="search-result" href="#archive/${esc(product.id)}/${esc(version.id)}">`)))
      || '<p class="picker-empty">没有符合条件的内容。</p>';
  }

  function showSearch() {
    showDialog('search', '全局搜索', `<label class="mini-search global-search">${icon('search', 20)}<input type="search" id="global-search" aria-label="搜索想法、资料或产物" placeholder="搜索想法、资料或产物"></label><div class="search-results" id="search-results">${searchResults('')}</div>`, { focus: '#global-search', style: 'search-dialog' });
  }

  function activeProduct(versionKey) {
    const product = byId('products', state.route[1]);
    const version = product?.versions.find(entry => entry.id === versionKey);
    if (!version) throw new Error('无法找到这个产物版本。');
    return { product, version };
  }

  function showIteration(versionKey) {
    const { product, version } = activeProduct(versionKey);
    const score = average(version.review);
    showDialog('iterate', '生成下一版本', `<form data-form="iterate" data-id="${esc(product.id)}" data-version="${esc(version.id)}">
      <div class="notice">${icon('branch', 17)}<span>基于 v${version.number}「${esc(version.title)}」${score === null ? '' : ` · ${score.toFixed(1)} 分`}</span></div>
      <label class="field"><span>迭代方向 <small>选填</small></span><textarea name="direction" id="iteration-direction" rows="4" maxlength="4000" placeholder="这一轮想补充什么证据，或解决什么问题？">${textareaValue(version.review?.notes)}</textarea></label>
      <fieldset class="field"><legend>补入新想法 <small>选填</small></legend><div class="iteration-ideas">${ideaChoices([], '', version.context.ideas.map(idea => idea.id), 'new-idea')}</div></fieldset>
      <fieldset class="field"><legend>补充研究资料 <small>选填</small></legend><div class="link-list iteration-sources">${sourceChoices([], 'iteration-source')}</div></fieldset>
      <div class="form-actions"><button type="button" class="button secondary" data-action="close-dialog">取消</button><button class="button primary" type="submit">${icon('loop', 17)}生成新版本</button></div>
    </form>`, { focus: '#iteration-direction' });
  }

  function draftSection(section, canRemove) {
    return `<fieldset class="manual-section"><legend>正文小节</legend>
      <label class="field"><span>小节标题</span><input name="section-title" value="${esc(section.title)}" maxlength="100" required></label>
      <label class="field"><span>内容</span><textarea name="section-text" rows="4" maxlength="8000" required>${textareaValue(section.text)}</textarea></label>
      ${button('remove-section', '删除小节', 'trash', 'subtle danger compact', canRemove ? '' : 'disabled')}
    </fieldset>`;
  }

  function showDraftEditor(versionKey) {
    const { product, version } = activeProduct(versionKey);
    showDialog('edit-draft', '编辑草稿', `<form data-form="edit-draft" data-id="${esc(product.id)}" data-version="${esc(version.id)}">
      <p class="panel-description">修订 v${version.number} 的正文，保存后可在历史中查看两个版本。</p>
      <label class="field"><span>标题</span><input name="title" id="draft-title" value="${esc(version.title)}" maxlength="110" required></label>
      <label class="field"><span>摘要</span><textarea name="summary" rows="3" maxlength="2400" required>${textareaValue(version.summary)}</textarea></label>
      <div class="manual-sections">${version.sections.map(section => draftSection(section, version.sections.length > 1)).join('')}</div>
      ${button('add-section', '添加小节', 'plus', 'secondary compact', version.sections.length >= 12 ? 'disabled' : '')}
      <div class="form-actions"><button type="button" class="button secondary" data-action="close-dialog">取消</button><button class="button primary" type="submit">${icon('check', 17)}另存为新版本</button></div>
    </form>`, { focus: '#draft-title', style: 'dialog-wide' });
  }

  function updateDraftSections(form) {
    const remove = all('[data-action="remove-section"]', form);
    for (const control of remove) control.disabled = remove.length <= 1;
    $('[data-action="add-section"]', form).disabled = remove.length >= 12;
  }

  function changeMenu(open) {
    state.menu = open;
    $('#sidebar').classList.toggle('open', open);
    $('#mobile-scrim').hidden = !open;
    $('.mobile-menu')?.setAttribute('aria-expanded', open);
  }

  function jumpCapture() {
    if (state.route[0] !== 'overview') {
      routeTo('overview');
      window.addEventListener('hashchange', jumpCapture, { once: true });
      return;
    }
    const field = $('#quick-text');
    if (!field) return;
    field.focus({ preventScroll: true });
    $('#quick-panel').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  async function apiRequest(action, payload, config = state.provider, key = state.key) {
    if (!state.health) return browserAIRequest(action, payload, config, key);
    const reply = await fetch('/api/assist', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload, base: config.base, model: config.model, key }),
    });
    const body = await reply.json();
    if (!reply.ok) throw new Error(body.error || 'AI 服务暂时不可用。');
    return body.result;
  }

  async function browserAIRequest(action, payload, config, key) {
    if (!supportsBrowserAI) throw new Error('请通过本地工作台或 HTTPS 网页连接 AI 服务。');
    const endpoint = new URL('chat/completions', WorkbenchAI.providerUrl(config.base));
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
    if (key) headers.Authorization = `Bearer ${key}`;
    let reply;
    try {
      reply = await fetch(endpoint, {
        method: 'POST', headers, credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(85000),
        body: JSON.stringify(WorkbenchAI.requestBody(action, payload, config.model)),
      });
    } catch (error) {
      if (error.name === 'TimeoutError') throw new Error('AI 服务响应超时。');
      throw new Error('无法从浏览器访问 AI 服务。请检查接口地址、网络和跨域设置。');
    }
    if (!reply.ok) throw new Error(WorkbenchAI.errorMessage(reply.status));
    const completion = await reply.json().catch(() => { throw new Error('AI 服务返回的格式无效。'); });
    return WorkbenchAI.parseReply(completion);
  }

  function compactSources(sources, limit) {
    const max = Math.max(100, Math.min(5200, Math.floor(limit / Math.max(1, sources.length))));
    return sources.map(({ id, title, kind, notes }) => ({ id, title, kind, notes: clean(notes, max) }));
  }

  async function assistIdea(text, sources) {
    return Research.normalizeOrganization(await apiRequest('organize', { text, sources: compactSources(sources, 23000) }), sources);
  }

  async function improveCapture(record, sources, explicitSources) {
    try {
      const result = await assistIdea(record.text, sources);
      await save(data => {
        const entry = data.ideas.find(idea => idea.id === record.id);
        if (!entry || entry.updatedAt !== record.updatedAt || entry.method !== 'local') return;
        Object.assign(entry, result, {
          method: 'ai',
          sourceIds: unique([...explicitSources, ...result.sourceIds]).filter(key => data.sources.some(source => source.id === key)),
          updatedAt: new Date().toISOString(),
        });
      });
      refreshLists();
      if (state.route[0] === 'ideas' && state.route[1] === record.id && !$('[data-form="edit-idea"]')?.dataset.dirty) render();
    } catch {
      toast('AI 整理未完成，已保留本地结果。', 'error', { path: `ideas/${record.id}`, text: '查看' });
    }
  }

  async function submitCapture(form) {
    const scope = form.dataset.form;
    const model = state[scope];
    const values = new FormData(form);
    const text = String(values.get('text') ?? '').slice(0, 12000);
    const draft = model.attachments;
    if (draft.reading) throw new Error('图片正在读取，请稍候。');
    const images = [...draft.items];
    if (!text.trim() && !images.length) throw new Error('写下想法或添加一张图片。');
    const explicitSources = values.getAll(`${scope}-source`);
    const now = new Date().toISOString();
    const auto = model.auto;
    const useAI = auto && state.connected && Boolean(text.trim());
    let entry;
    let sources;
    await save(data => {
      sources = data.sources;
      const info = auto && text.trim() ? Research.organize(text, sources)
        : { title: Research.titleFrom(text) || '截图笔记', kind: '观察', tags: auto && images.length ? ['截图'] : [], sourceIds: [] };
      entry = {
        id: id(), text, ...info, sourceIds: unique([...explicitSources, ...info.sourceIds]).filter(key => sources.some(source => source.id === key)),
        method: auto ? 'local' : 'manual', createdAt: now, updatedAt: now,
        ...(images.length ? { images } : {}), ...(model.origin ? { origin: model.origin } : {}),
      };
      data.ideas.push(entry);
    }, draft.files);
    if (state[scope] === model) {
      state[scope] = { ...captureState(), auto, text: model.text === text ? '' : model.text };
      if (scope === 'capture' && state.modal?.type === 'capture') dialog.close();
    }
    if (['overview', 'ideas', 'lab'].includes(state.route[0]) && !state.route[1]) {
      render();
      if (scope === 'quick') $('#quick-text')?.focus({ preventScroll: true });
    }
    toast(useAI ? '想法已保存，AI 正在整理。' : '想法已保存。', 'success', { path: `ideas/${entry.id}`, text: '查看' });
    if (useAI) void improveCapture(entry, sources, explicitSources);
  }

  async function submitIdea(form) {
    const values = new FormData(form);
    const title = clean(values.get('title'), 100);
    const text = String(values.get('text') ?? '').slice(0, 12000);
    const imageText = String(values.get('imageText') ?? '').slice(0, 20000);
    const draft = imageDraftFor(form);
    if (draft.reading) throw new Error('图片正在读取，请稍候。');
    const originalOrder = attachmentOrder(draft.original);
    const imagesChanged = originalOrder !== attachmentOrder(draft.items);
    const tags = unique(String(values.get('tags')).split(/[,，、\n]+/).map(tag => clean(tag, 18)).filter(Boolean)).slice(0, 8);
    await save(data => {
      const idea = data.ideas.find(entry => entry.id === form.dataset.id);
      if (!idea) throw new Error('这条想法已被移除。');
      if (imagesChanged && originalOrder !== attachmentOrder(idea.images)) throw new Error('这条想法的图片已在另一页面修改，请刷新后再试。');
      const images = imagesChanged ? draft.items : idea.images || [];
      if (!title || (!text.trim() && !imageText.trim() && !images.length)) throw new Error('请填写标题，并保留文字或图片。');
      const kind = Research.ideaKinds.includes(values.get('kind')) ? values.get('kind') : idea.kind;
      const sourceIds = values.getAll('sources').filter(key => data.sources.some(source => source.id === key));
      Object.assign(idea, { title, text, imageText, images, kind, tags, sourceIds, method: 'manual', example: false, updatedAt: new Date().toISOString() });
    }, draft.files);
    if (form.isConnected) render();
    toast('想法已更新。');
  }

  async function organizeEditor(control) {
    const form = control.closest('form');
    const note = () => clean(ideaText({ text: form.elements.text.value, imageText: form.elements.imageText.value }), 20000);
    const text = note();
    if (!text) throw new Error('请先补充文字笔记或图片文字。');
    const sources = state.data.sources;
    let info = Research.organize(text, sources);
    if (state.connected) {
      try { info = await assistIdea(text, sources); } catch { toast('AI 整理未完成，已使用本地结果。', 'error'); }
    }
    if (!form.isConnected || note() !== text) return;
    form.elements.title.value = info.title;
    form.elements.kind.value = info.kind;
    form.elements.tags.value = info.tags.join('，');
    form.dataset.dirty = 'true';
    for (const check of all('[name="sources"]', form)) if (info.sourceIds.includes(check.value)) check.checked = true;
    toast('整理完成，可以调整后保存。');
  }

  async function transcribeImages(control) {
    const form = control.closest(imageForm);
    const draft = imageDraftFor(form);
    if (!state.connected || draft.reading || !draft.items.length) return;
    const config = state.provider;
    const key = state.key;
    const images = [...draft.items];
    const blobs = await attachmentFiles(images, draft);
    const groups = [];
    let bytes = 0;
    for (const blob of blobs) {
      if (!groups.length || bytes + blob.size > ImageNotes.maxBytes) {
        groups.push([]);
        bytes = 0;
      }
      groups.at(-1).push(blob);
      bytes += blob.size;
    }
    const sections = [];
    for (const group of groups) {
      const encoded = await Promise.all(group.map(ImageNotes.encode));
      const result = await apiRequest('transcribe', { images: encoded }, config, key);
      if (!form.isConnected) return;
      const text = clean(result?.text, 20000);
      if (text) sections.push(text);
    }
    if (attachmentOrder(draft.items) !== attachmentOrder(images)) throw new Error('图片已更改，请重新提取文字。');
    if (!sections.length) throw new Error('模型未能识别到文字。');
    const field = form.elements.imageText;
    const transcript = sections.join('\n\n');
    if (!field.value.includes(transcript)) field.value = [field.value, transcript].filter(Boolean).join('\n\n').slice(0, 20000);
    form.dataset.dirty = 'true';
    toast('图片文字已填入，保存更改后可以搜索。');
  }

  async function submitSource(form) {
    const values = new FormData(form);
    const title = clean(values.get('title'), 100);
    const notes = clean(values.get('notes'), 30000);
    const entered = clean(values.get('url'), 2000);
    const url = entered ? Research.url(entered) : '';
    if (!title) throw new Error('请输入资料标题。');
    if (entered && !url) throw new Error('原文链接应使用 HTTP 或 HTTPS。');
    const kind = values.get('kind');
    const now = new Date().toISOString();
    const sourceKey = form.dataset.id;
    await save(data => {
      const source = sourceKey ? data.sources.find(entry => entry.id === sourceKey) : null;
      if (sourceKey && !source) throw new Error('这份资料已被移除。');
      const fields = { title, kind, url, notes, updatedAt: now, example: false };
      if (source) Object.assign(source, fields);
      else data.sources.push({ ...fields, id: id(), createdAt: now });
    });
    if (form.isConnected) dialog.close();
    if (state.route[0] === 'sources') render();
    else refreshLists();
    toast('资料已保存。');
  }

  function deleteEntry(name, key) {
    const isSource = name === 'sources';
    const entry = byId(name, key);
    if (!entry) return;
    confirm(`删除${isSource ? '资料' : '想法'}`, `确定删除「${esc(entry.title)}」？历史产物仍保有生成时的内容快照。`, async () => {
      await save(data => {
        data[name] = data[name].filter(item => item.id !== key);
        if (isSource) for (const idea of data.ideas) idea.sourceIds = idea.sourceIds.filter(sourceId => sourceId !== key);
      });
      if (state.route[0] === 'ideas' && state.route[1] === key) routeTo('ideas');
      else render();
      toast('已删除。');
    }, '删除', 'danger-solid');
  }

  function updateLabSelection() {
    const lab = state.lab;
    const count = lab.ideaIds.filter(key => byId('ideas', key)).length;
    if ($('#lab-count')) $('#lab-count').textContent = `已选 ${count} 条`;
    if ($('#lab-source-count')) $('#lab-source-count').textContent = `将使用 ${labSourceCount()} 份资料`;
    if ($('#lab-generate')) $('#lab-generate').disabled = !count || state.running;
    const chips = $('#lab-selections');
    if (chips) {
      chips.innerHTML = labSelections();
      chips.hidden = count === 0;
    }
  }

  async function makeDraft(context, previous) {
    if (state.connected) {
      const max = Math.max(100, Math.min(8500, Math.floor(56000 / context.ideas.length)));
      const payload = {
        context: { ...context, ideas: context.ideas.map(idea => ({
          id: idea.id, title: idea.title, kind: idea.kind, tags: idea.tags, sourceIds: idea.sourceIds, text: clean(ideaText(idea), max),
        })), sources: compactSources(context.sources, 48000) },
        previous: previous && { number: previous.number, title: previous.title, summary: previous.summary, sections: previous.sections, review: previous.review },
      };
      try {
        const draft = Research.normalizeDraft(await apiRequest('compose', payload));
        return { ...draft, method: 'ai' };
      } catch {
        toast('AI 重组未完成，已生成本地草稿。', 'error');
      }
    }
    return { ...Research.localDraft(context, previous), method: 'local' };
  }

  async function persistVersion(form, draft, context, productKey = null, parentId = null) {
    const now = new Date().toISOString();
    const versionKey = id();
    const key = productKey || id();
    let versionNumber;
    await save(data => {
      const product = productKey ? data.products.find(entry => entry.id === productKey) : { id: key, kind: context.kind, createdAt: now, versions: [] };
      if (!product || (parentId && !product.versions.some(version => version.id === parentId))) throw new Error('原产物已被移除。');
      versionNumber = Math.max(0, ...product.versions.map(version => version.number)) + 1;
      product.versions.push({ ...draft, id: versionKey, number: versionNumber, parentId, context, date: now, review: null });
      product.updatedAt = now;
      product.example = false;
      if (!productKey) data.products.push(product);
    });
    const path = `archive/${key}/${versionKey}`;
    const container = form.closest('dialog');
    if (form.isConnected && (!container || container.open)) {
      if (container) container.close();
      routeTo(path);
    } else refreshLists();
    toast(parentId ? `已保存 v${versionNumber}。` : '研究草稿已存入迭代档案。', 'success', { path, text: '查看' });
  }

  function versionFromForm(form) {
    const product = byId('products', form.dataset.id);
    const version = product?.versions.find(entry => entry.id === form.dataset.version);
    if (!version) throw new Error('无法找到这个产物版本。');
    return { product, version };
  }

  async function submitDraftEdit(form) {
    const { product, version } = versionFromForm(form);
    const fields = new FormData(form);
    const texts = fields.getAll('section-text');
    const sections = fields.getAll('section-title').map((title, index) => ({ title, text: texts[index] }));
    if (sections.some(section => !section.title.trim() || !section.text.trim())) throw new Error('请填写每个小节的标题和内容。');
    const draft = Research.normalizeDraft({ title: fields.get('title'), summary: fields.get('summary'), sections });
    const context = { ...version.context, revision: '' };
    await persistVersion(form, { ...draft, method: 'manual' }, context, product.id, version.id);
  }

  async function compose(form, previous = null, productKey = null) {
    if (state.running) throw new Error('已有草稿正在生成。');
    const values = new FormData(form);
    const { lab } = state;
    const context = Research.contextFor(state.data, {
      ideaIds: previous ? values.getAll('new-idea') : lab.ideaIds,
      sourceIds: previous ? values.getAll('iteration-source') : lab.sourceIds,
      includeLinked: previous ? true : lab.includeLinked,
      kind: previous?.context.kind || lab.kind,
      direction: clean(values.get('direction'), 4000),
    }, previous);
    if (!context.ideas.length) throw new Error('请至少选择一条想法。');
    state.running = true;
    try {
      const draft = await makeDraft(context, previous);
      await persistVersion(form, draft, context, productKey, previous?.id);
      if (!previous) state.lab = { q: '', ideaIds: [], sourceIds: [], includeLinked: true, kind: '研究构想', direction: '' };
    } finally {
      state.running = false;
      updateLabSelection();
    }
  }

  async function submitReview(form) {
    const { product, version } = activeProduct(form.dataset.version);
    const values = new FormData(form);
    const scores = Object.fromEntries(Research.dimensions.map(dimension => [dimension.id, Number(values.get(dimension.id))]));
    const review = { scores, notes: clean(values.get('notes'), 4000), at: new Date().toISOString() };
    if (average(review) === null) throw new Error('请为三个维度评分。');
    await save(data => {
      const target = data.products.find(entry => entry.id === product.id);
      const rated = target?.versions.find(entry => entry.id === version.id);
      if (!rated) throw new Error('这个版本已被移除。');
      rated.review = review;
      target.example = false;
      target.updatedAt = review.at;
    });
    if (form.isConnected) render();
    toast(`评分已保存 · ${average(review).toFixed(1)} / 5`);
  }

  function download(name, contents, type) {
    const blob = new Blob([contents], { type });
    const link = document.createElement('a');
    const objectUrl = URL.createObjectURL(blob);
    link.href = objectUrl;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  function exportVersion(versionKey) {
    const { product, version } = activeProduct(versionKey);
    const parent = product.versions.find(entry => entry.id === version.parentId);
    const context = version.context;
    const review = version.review;
    const markdown = [
      `# ${version.title}\n`, `${product.kind} · v${version.number}${parent ? ` · 基于 v${parent.number}` : ''} · ${fullDate.format(new Date(version.date))}\n`,
      version.summary, ...version.sections.map(section => `## ${section.title}\n\n${section.text}`),
      context.direction && `## 研究方向\n\n${context.direction}`,
      context.revision && `## 本轮调整\n\n${context.revision}`,
      `## 关联想法\n\n${context.ideas.map(idea => {
        const note = ideaText(idea);
        const images = idea.images?.map(image => image.name).join('、');
        return `- **${idea.title}**${note ? ` — ${note}` : ''}${images ? `\n  附图：${images}` : ''}`;
      }).join('\n')}`,
      context.sources.length && `## 关联资料\n\n${context.sources.map(source => `- ${source.title}${source.url ? ` (${source.url})` : ''}${source.notes ? ` — ${source.notes}` : ''}`).join('\n')}`,
      review && `## 版本评分\n\n${Research.dimensions.map(dimension => `- ${dimension.label} ${review.scores[dimension.id]} / 5`).join('\n')}\n\n${review.notes}`,
    ].filter(Boolean).join('\n\n');
    download(`${version.title.replace(/[<>:"/\\|?*]/g, '_').slice(0, 60)}-v${version.number}.md`, markdown, 'text/markdown;charset=utf-8');
  }

  function reseed(versionKey) {
    const { product, version } = activeProduct(versionKey);
    showCapture(`${version.title}\n\n${version.summary}`, { productId: product.id, versionId: version.id, title: version.title }, version.context.sources.map(source => source.id).filter(key => byId('sources', key)));
  }

  async function exportBackup() {
    const { data, files } = await WorkspaceStore.readImages();
    const imageFiles = Object.create(null);
    for (const key of Research.imageIds(data)) {
      const blob = files.get(key);
      if (!blob) throw new Error('备份所需的图片缺失，请刷新后重试。');
      imageFiles[key] = await ImageNotes.encode(blob);
    }
    const backup = files.size ? { ...data, imageFiles } : data;
    download(`思屿备份-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(backup, null, 2), 'application/json');
  }

  async function importBackup(file) {
    if (!file) return;
    let incoming;
    const files = new Map();
    try {
      const backup = JSON.parse(await file.text());
      incoming = Research.backupData(backup);
      for (const key of Research.imageIds(incoming)) files.set(key, await ImageNotes.decode(backup.imageFiles?.[key]));
    } catch { throw new Error('无法读取这个备份。请选择包含完整图片的思屿 JSON 备份。'); }
    confirm('恢复工作区', `备份包含 ${incoming.ideas.length} 条想法、${incoming.sources.length} 份资料和 ${incoming.products.length} 份产物${files.size ? `，附有 ${files.size} 张图片` : ''}。恢复会替换此浏览器里的工作区数据。`, async () => {
      await save(() => incoming, files);
      state.ideaFilter = { q: '', kind: '', tag: '' };
      state.sourceFilter = { q: '', kind: '' };
      state.archiveFilter = { q: '', status: '' };
      state.lab.ideaIds = [];
      state.lab.sourceIds = [];
      routeTo('overview');
      if (state.route[0] === 'overview') render();
      toast('备份已恢复。');
    }, '恢复工作区');
  }

  function removeSamples() {
    confirm('移除未修改的示例', '你的记录和已修改的示例会保留。历史产物仍可查看生成时的资料快照。', async () => {
      await save(data => {
        const referenced = new Set(data.ideas.filter(idea => !idea.example).flatMap(idea => idea.sourceIds));
        data.sources = data.sources.filter(source => !source.example || referenced.has(source.id));
        data.ideas = data.ideas.filter(idea => !idea.example);
        data.products = data.products.filter(product => !product.example);
      });
      render();
      toast('已移除未修改且未被引用的示例。');
    }, '移除示例');
  }

  async function connect(form) {
    const data = new FormData(form);
    const base = WorkbenchAI.providerUrl(clean(data.get('base'), 500), Boolean(state.health)).href.replace(/\/+$/, '');
    const model = clean(data.get('model'), 160);
    if (!model) throw new Error('请输入模型名称。');
    const key = clean(data.get('key'), 2000) || (base === state.provider.base ? state.key : '');
    const config = { base, model };
    const response = await apiRequest('test', null, config, key);
    if (!response?.ok) throw new Error('模型没有完成连接测试。');
    const preference = { ...config, enabled: true, keyless: !key };
    localStorage.setItem('siyu.provider.1', JSON.stringify(preference));
    state.provider = preference;
    state.key = key;
    state.connected = true;
    if (form.isConnected) render();
    else renderChrome();
    toast('AI 服务已连接。');
  }

  function disconnect() {
    state.connected = false;
    state.key = '';
    state.provider.enabled = false;
    localStorage.setItem('siyu.provider.1', JSON.stringify(state.provider));
    render();
    toast('已切回本地模式。');
  }

  async function whileBusy(control, label, work) {
    if (control?.dataset.busy) return;
    const contents = control?.innerHTML;
    const form = control?.closest('form');
    if (form) $('.form-error', form)?.remove();
    if (control) {
      control.dataset.busy = 'true';
      control.disabled = true;
      control.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>${label}</span>`;
    }
    try { await work(); } catch (error) {
      if (form?.isConnected && form.closest('dialog')?.open) {
        const note = document.createElement('p');
        note.className = 'form-error';
        note.setAttribute('role', 'alert');
        note.textContent = error?.message || '暂时无法完成，请稍后重试。';
        form.append(note);
        note.scrollIntoView({ block: 'nearest' });
      } else fail(error);
    }
    finally {
      if (control?.isConnected) {
        delete control.dataset.busy;
        const draft = imageDraftFor(form);
        control.disabled = Boolean(draft?.reading || (control.dataset.action === 'transcribe-images' && !draft?.items.length));
        control.innerHTML = contents;
        if (control.id === 'lab-generate') updateLabSelection();
      }
    }
  }

  function openSearchSource(sourceKey) {
    const source = byId('sources', sourceKey);
    if (!source) return;
    if (state.route[0] !== 'sources') routeTo('sources');
    showSource(source);
  }

  function setFilter(name, value) {
    switch (name) {
      case 'idea-q': state.ideaFilter.q = value; break;
      case 'idea-kind': state.ideaFilter.kind = value; break;
      case 'idea-tag': state.ideaFilter.tag = value; break;
      case 'source-q': state.sourceFilter.q = value; break;
      case 'source-kind': state.sourceFilter.kind = value; break;
      case 'archive-q': state.archiveFilter.q = value; break;
      case 'archive-status': state.archiveFilter.status = value; break;
      case 'lab-q': state.lab.q = value; break;
      default: return;
    }
    refreshLists();
  }

  const actions = {
    search: showSearch,
    'jump-capture': jumpCapture,
    'new-idea': () => showCapture(),
    'new-source': () => showSource(),
    'edit-source': control => { const source = byId('sources', control.dataset.id); if (source) showSource(source); },
    'search-source': control => openSearchSource(control.dataset.id),
    'pick-text-file': () => $('#source-file')?.click(),
    'pick-images': control => $('[data-image-input]', control.closest(imageForm)).click(),
    'preview-image': control => { void previewImage(control).catch(fail); },
    'remove-image': removeImage,
    'transcribe-images': control => whileBusy(control, '正在识图…', () => transcribeImages(control)),
    'zoom-image': control => {
      const expanded = $('.image-viewer', imageDialog).classList.toggle('full-size');
      control.setAttribute('aria-pressed', expanded);
      $('span', control).textContent = expanded ? '适合宽度' : '原尺寸';
    },
    'close-image': () => imageDialog.close(),
    'open-menu': () => changeMenu(true),
    'close-menu': () => changeMenu(false),
    'close-dialog': () => dialog.close(),
    'dismiss-toast': control => control.closest('.toast')?.remove(),
    'organize-idea': control => whileBusy(control, '正在整理…', () => organizeEditor(control)),
    'delete-idea': control => deleteEntry('ideas', control.dataset.id),
    'delete-source': control => deleteEntry('sources', control.dataset.id),
    'to-lab': control => { state.lab.ideaIds = unique([...state.lab.ideaIds, control.dataset.id]); routeTo('lab'); },
    'pair-ideas': control => { state.lab.ideaIds = unique([...state.lab.ideaIds, control.dataset.id, control.dataset.other]); routeTo('lab'); },
    'unpick-idea': control => { state.lab.ideaIds = state.lab.ideaIds.filter(key => key !== control.dataset.id); refreshLists(); },
    iterate: control => showIteration(control.dataset.version),
    'edit-draft': control => showDraftEditor(control.dataset.version),
    'add-section': control => {
      const form = control.closest('form');
      const list = $('.manual-sections', form);
      list.insertAdjacentHTML('beforeend', draftSection({ title: '', text: '' }, true));
      updateDraftSections(form);
      $('input', list.lastElementChild).focus();
    },
    'remove-section': control => {
      const form = control.closest('form');
      control.closest('.manual-section').remove();
      updateDraftSections(form);
      $('.manual-section input', form)?.focus();
    },
    'download-version': control => exportVersion(control.dataset.version),
    reseed: control => reseed(control.dataset.version),
    'download-backup': control => whileBusy(control, '正在导出…', exportBackup),
    'upload-backup': () => $('#backup-input').click(),
    'remove-samples': removeSamples,
    disconnect,
  };

  const submits = {
    quick: ['正在保存…', submitCapture], capture: ['正在保存…', submitCapture], source: ['正在保存…', submitSource],
    'edit-idea': ['正在保存…', submitIdea], compose: ['正在生成…', form => compose(form)], review: ['正在保存…', submitReview],
    'edit-draft': ['正在保存…', submitDraftEdit],
    iterate: ['正在迭代…', form => {
      const { product, version } = versionFromForm(form);
      return compose(form, version, product.id);
    }],
    confirm: ['正在处理…', async form => {
      await state.modal.action();
      if (form.isConnected && dialog.open) dialog.close();
    }],
    connect: ['正在测试连接…', connect],
  };

  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    const actionControl = event.target.closest('[data-action]');
    if (link && (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)) return;
    for (const picker of all('.source-picker[open]')) if (!picker.contains(event.target)) picker.open = false;
    if (link?.getAttribute('href') === '#main') {
      event.preventDefault();
      main.focus();
      return;
    }
    if (actionControl && state.data) {
      if (link) event.preventDefault();
      try { actions[actionControl.dataset.action]?.(actionControl); } catch (error) { fail(error); }
      return;
    }
    if (link?.getAttribute('href')?.startsWith('#')) {
      if (dialog.open && dialog.contains(link)) dialog.close();
      if (state.menu) changeMenu(false);
    }
  });

  document.addEventListener('submit', event => {
    const form = event.target;
    const info = submits[form.dataset.form];
    if (!info) return;
    event.preventDefault();
    void whileBusy(event.submitter || $('button[type="submit"]', form), info[0], () => info[1](form));
  });

  document.addEventListener('paste', event => {
    if (!state.data || imageDialog.open || !event.clipboardData) return;
    const source = event.clipboardData;
    const images = Array.from(source.files).filter(file => file.type.startsWith('image/'));
    if (!images.length) {
      for (const item of source.items) {
        if (item.kind !== 'file' || !item.type.startsWith('image/')) continue;
        const file = item.getAsFile();
        if (file) images.push(file);
      }
    }
    if (!images.length) return;
    const form = dialog.open ? $(imageForm, dialog) : event.target.closest?.(imageForm) || $(imageForm, main);
    if (form) {
      event.preventDefault();
      void addImages(form, images, true).catch(fail);
    }
  });

  document.addEventListener('dragover', event => {
    const zone = event.target.closest('.image-form');
    if (!zone || !event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    zone.classList.add('image-dragging');
  });

  document.addEventListener('dragleave', event => {
    const zone = event.target.closest('.image-form');
    if (zone && !zone.contains(event.relatedTarget)) zone.classList.remove('image-dragging');
  });

  document.addEventListener('drop', event => {
    const zone = event.target.closest('.image-form');
    if (!zone) return;
    zone.classList.remove('image-dragging');
    const files = Array.from(event.dataTransfer?.files || []);
    if (!files.length) return;
    event.preventDefault();
    void addImages(zone.closest(imageForm), files).catch(fail);
  });

  document.addEventListener('input', event => {
    const target = event.target;
    if (target.form?.dataset.form === 'edit-idea') target.form.dataset.dirty = 'true';
    if (target.dataset.capture) {
      const scope = target.dataset.capture;
      state[scope].text = target.value;
      $(`[data-count="${scope}"]`).textContent = `${target.value.length} / 12000`;
    }
    if (target.dataset.filter && target.tagName === 'INPUT') setFilter(target.dataset.filter, target.value);
    if (target.dataset.lab === 'direction') state.lab.direction = target.value;
    if (target.id === 'global-search') $('#search-results').innerHTML = searchResults(target.value);
  });

  document.addEventListener('change', async event => {
    const target = event.target;
    if (target.form?.dataset.form === 'edit-idea') target.form.dataset.dirty = 'true';
    if (target.hasAttribute('data-image-input')) {
      const files = Array.from(target.files);
      target.value = '';
      try { await addImages(target.form, files); } catch (error) { fail(error); }
    }
    if (target.dataset.filter && target.tagName === 'SELECT') setFilter(target.dataset.filter, target.value);
    if (target.dataset.auto) state[target.dataset.auto].auto = target.checked;
    if (target.dataset.lab === 'kind') state.lab.kind = target.value;
    if (target.dataset.lab === 'includeLinked') {
      state.lab.includeLinked = target.checked;
      updateLabSelection();
    }
    if (target.name === 'lab-idea') {
      state.lab.ideaIds = target.checked ? unique([...state.lab.ideaIds, target.value]) : state.lab.ideaIds.filter(key => key !== target.value);
      target.closest('.lab-choice').classList.toggle('is-picked', target.checked);
      updateLabSelection();
    }
    if (target.name === 'new-idea') target.closest('.lab-choice').classList.toggle('is-picked', target.checked);
    if (['quick-source', 'capture-source', 'lab-source'].includes(target.name)) {
      const scope = target.name.split('-')[0];
      const picker = target.closest('.source-picker');
      const selectedValues = all('input:checked', picker).map(input => input.value);
      state[scope].sourceIds = selectedValues;
      const label = $('[data-picker-label]', picker);
      label.textContent = `${label.dataset.pickerLabel}${selectedValues.length ? ` · ${selectedValues.length}` : ''}`;
      if (scope === 'lab') updateLabSelection();
    }
    if (target.id === 'backup-input') {
      const file = target.files[0];
      target.value = '';
      try { await importBackup(file); } catch (error) { fail(error); }
    }
    if (target.id === 'source-file' && target.files[0]) {
      const file = target.files[0];
      try {
        if (file.size > 120000) throw new Error('摘录文件太长，请选择不超过 30000 字的文本。');
        const text = await file.text();
        if (text.length > 30000) throw new Error('摘录文件太长，请选择不超过 30000 字的文本。');
        const form = target.closest('form');
        if (form?.isConnected) {
          form.elements.notes.value = text;
          if (!form.elements.title.value) form.elements.title.value = file.name.replace(/\.(txt|md)$/i, '').slice(0, 100);
        }
      } catch (error) { fail(error); }
      target.value = '';
    }
  });

  document.addEventListener('keydown', event => {
    if (imageDialog.open) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && state.data) {
      if (dialog.open && state.modal?.type !== 'search') return;
      event.preventDefault();
      if (!dialog.open) showSearch();
      else $('#global-search')?.focus();
    }
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && event.target.dataset.capture) {
      event.preventDefault();
      event.target.form.requestSubmit();
    }
    if (event.key === 'Enter' && event.target.id === 'global-search') {
      event.preventDefault();
      $('.search-result')?.click();
    }
    if (event.key === 'Escape' && state.menu && !dialog.open) changeMenu(false);
  });

  dialog.addEventListener('close', () => {
    if (!dialog.open) {
      state.modal = null;
      dialog.replaceChildren();
      watchImagePreviews(dialog);
    }
  });
  imageDialog.addEventListener('close', () => {
    if (imageDialog.open) return;
    URL.revokeObjectURL(openImageUrl);
    openImageUrl = undefined;
    imageDialog.replaceChildren();
  });
  window.addEventListener('resize', drawHero);
  window.addEventListener('hashchange', () => {
    state.route = readRoute();
    if (state.menu) changeMenu(false);
    render();
    window.scrollTo(0, 0);
  });

  async function checkService() {
    if (location.protocol !== 'http:' || !['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)) return;
    try {
      const response = await fetch('/api/status');
      if (!response.ok) return;
      state.health = await response.json();
      if (!savedProvider) {
        state.provider.base = state.health.base;
        state.provider.model = state.health.model;
      }
      const useEnvironmentKey = state.health.hasServerKey && state.provider.base.replace(/\/+$/, '') === state.health.base.replace(/\/+$/, '');
      state.connected = Boolean(state.provider.enabled && (state.provider.keyless || useEnvironmentKey));
      const ideaEditor = $('[data-form="edit-idea"]');
      if (state.route[0] === 'settings' || (state.connected && ideaEditor && !ideaEditor.dataset.dirty)) render();
      else if (state.connected) renderChrome();
    } catch { /* Static hosting retains local workflows. */ }
  }

  async function init() {
    state.route = readRoute();
    renderChrome();
    try {
      state.data = await WorkspaceStore.open();
      WorkspaceStore.watch(data => { state.data = data; refreshLists(); });
      render();
      void checkService();
    } catch {
      main.innerHTML = blank('database', '无法打开浏览器存储', '请允许此网页使用浏览器存储后刷新。');
    }
  }

  void init();
})();
