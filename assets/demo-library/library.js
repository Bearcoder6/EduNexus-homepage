const base = new URL('.', import.meta.url);
const product = {
  knowledge: { path: '/', label: '打开工作台', home: 'feature-knowledge-study.png', app: 'knowledge-object.webp' },
  classroom: { path: '/classroom', label: '进入 AI 模拟课堂', home: 'ai-classroom.webp', app: 'classroom-object.webp' },
  'digital-classroom': { path: '/classroom', label: '进入 AI 模拟课堂', home: 'ai-classroom.webp', app: 'classroom-object.webp' },
  presentation: { path: '/', label: '打开工作台', home: 'feature-ppt-maker.png', app: 'presentation-object.webp' },
  algorithm: { path: '/algorithm-oj', label: '打开算法练习', home: 'feature-algorithm.png', app: 'algorithm-object.webp' },
  affairs: { path: '/', label: '打开工作台', home: 'feature-public-affairs.png', app: 'affairs-object.webp' },
  notes: { path: '/?drawer=notebook', label: '打开学习笔记', home: 'feature-knowledge-study.png', app: 'knowledge-object.webp' },
};

function node (tag, className, ...children) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.append(...children);
  return element;
}

function button (className, title, onClick) {
  const control = node('button', className, title);
  control.type = 'button';
  control.addEventListener('click', onClick);
  return control;
}

function mediaUrl (value, formats) {
  if (typeof value !== 'string' || !/^media\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(value)) return '';
  return formats.includes(value.split('.').at(-1)) ? new URL(value, base).href : '';
}

function mediaFor (entry) {
  const screenshots = (entry.screenshots ?? []).filter(item => mediaUrl(item.src, ['png', 'jpg', 'webp']) && item.caption);
  const video = mediaUrl(entry.video?.src, ['mp4', 'webm']);
  const captions = mediaUrl(entry.video?.captions, ['vtt']);
  return { screenshots, video, captions };
}

function mediaPanel (entry, assets, mode, coverRoot, platform) {
  const media = node('div', 'demo-library-media');
  const frame = node('div', 'demo-library-media-frame');
  const views = [];
  function stillFigure ({ src, caption }) {
    const image = node('img', '');
    image.src = mediaUrl(src, ['png', 'jpg', 'webp']);
    image.alt = caption;
    image.loading = 'lazy';
    return node('figure', 'demo-library-shot', image, node('figcaption', '', caption));
  }
  if (assets.video) {
    const video = node('video', 'demo-library-video');
    video.src = assets.video;
    video.setAttribute('aria-label', entry.title + '录屏');
    video.controls = true;
    video.preload = 'none';
    video.playsInline = true;
    const poster = mediaUrl(entry.video.poster, ['png', 'jpg', 'webp']);
    if (poster) video.poster = poster;
    if (assets.captions) {
      const track = node('track', '');
      Object.assign(track, { kind: 'captions', src: assets.captions, srclang: 'zh-CN', label: '中文' });
      track.default = true;
      video.append(track);
    }
    const figure = node('figure', 'demo-library-shot', video);
    if (entry.video.caption && entry.video.caption !== entry.description) {
      figure.append(node('figcaption', '', entry.video.caption));
    }
    let fallback;
    video.addEventListener('error', () => {
      const shot = assets.screenshots[0];
      fallback = node('div', '', ...(shot ? [stillFigure(shot)] : []),
        node('p', 'demo-library-note', '录屏暂时无法播放。'));
      if (frame.contains(figure)) frame.replaceChildren(fallback);
    });
    views.push({ label: '操作录屏', render: () => fallback ?? figure });
  }
  const stills = assets.screenshots.filter(shot => !assets.video || shot.src !== entry.video.poster);
  for (const shot of stills) {
    views.push({ label: shot.title || shot.caption, render: () => stillFigure(shot) });
  }
  if (views.length) {
    frame.append(views[0].render());
    media.append(frame);
    if (views.length > 1) {
      const select = node('select', 'demo-library-picker');
      select.setAttribute('aria-label', '选择录屏或截图');
      views.forEach(({ label }, index) => {
        const option = node('option', '', label);
        option.value = String(index);
        select.append(option);
      });
      select.addEventListener('change', () => {
        frame.querySelector('video')?.pause();
        frame.replaceChildren(views[Number(select.value)].render());
      });
      media.prepend(select);
    }
    return media;
  }
  if (entry.receipt) {
    const details = node('dl', '');
    for (const [label, value] of entry.receipt.rows ?? []) {
      details.append(node('div', '', node('dt', '', label), node('dd', '', value)));
    }
    return node('div', 'demo-library-receipt',
      node('div', 'demo-library-meta', entry.resultLabel ?? '本地验收回执'),
      node('strong', 'demo-library-receipt-value', entry.receipt.value),
      node('p', '', entry.receipt.label), details);
  }
  const cover = node('img', 'demo-library-cover');
  cover.src = new URL(platform ? product[mode].app : product[mode].home, coverRoot).href;
  cover.alt = '';
  cover.loading = 'lazy';
  return node('div', 'demo-library-media demo-library-illustration', cover, node('span', '', '场景配图'));
}

function copyPrompt (prompt, status) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(prompt.value).then(() => { status.textContent = '已复制'; }).catch(select);
  } else select();

  function select () {
    prompt.focus();
    prompt.select();
    status.textContent = '已选中，请使用系统的复制操作。';
  }
}

export function casePanel (entry, mode, options, assets) {
  const { platform, openProduct, coverRoot } = options;
  const steps = node('ol', 'demo-library-steps', ...entry.steps.map(step => node('li', '', step)));
  const ready = entry.status === 'ready';
  const walkthrough = node('aside', 'demo-library-walkthrough',
    node('h4', '', assets.video || assets.screenshots.length ? '画面里看什么' : '怎样复现'), steps,
    node('h4', '', '核对结果'), node('p', entry.resultLabel ? 'demo-library-result-text' : '', entry.checkpoint));
  if (['https://github.com/Zhuuuuu55/EduNexus/', 'https://github.com/zyh-cv/EduNexus/']
    .some(prefix => entry.source?.startsWith(prefix))) {
    const source = node('a', 'demo-library-source', '查看源素材');
    Object.assign(source, { href: entry.source, target: '_blank', rel: 'noopener' });
    walkthrough.append(source);
  }
  const guide = node('details', 'demo-library-guide', node('summary', '', '如何复现'),
    node('div', 'demo-library-prep', node('strong', '', '准备材料'), node('span', '', entry.requirements))
  );
  if (entry.reproduce?.length) {
    guide.append(node('ol', 'demo-library-reproduce', ...entry.reproduce.map(step => node('li', '', step))));
  }
  if (entry.prompt) {
    const prompt = node('textarea', 'demo-library-prompt');
    Object.assign(prompt, { readOnly: true, rows: 3, value: entry.prompt });
    prompt.setAttribute('aria-label', '示例输入');
    const status = node('span', 'demo-library-note');
    status.setAttribute('role', 'status');
    const copy = button('demo-library-button', '复制示例输入', () => copyPrompt(prompt, status));
    guide.append(node('h4', '', '示例输入'), prompt, node('div', 'demo-library-actions', copy, status));
  }
  if (entry.followUp) guide.append(node('h4', '', '可选追问'), node('p', '', entry.followUp));
  if (platform) {
    const destination = product[mode.id];
    guide.append(node('div', 'demo-library-actions',
      button('demo-library-button demo-library-primary', destination.label, () => openProduct(destination.path))));
  }
  walkthrough.append(guide);
  return node('article', 'demo-library-case',
    node('header', 'demo-library-case-main',
      node('div', 'demo-library-case-heading',
        node('div', 'demo-library-meta', entry.context),
        node('span', 'demo-library-status', entry.resultLabel ??
          (ready ? (assets.video ? '操作实录' : assets.screenshots.length ? '实测画面' : '验收回执') : '操作示例')),
      ),
      node('h4', 'demo-library-case-title', entry.title),
      node('p', 'demo-library-description', entry.description),
    ),
    mediaPanel(entry, assets, mode.id, coverRoot, platform), walkthrough,
  );
}

export function availableDemoCases (catalog) {
  const modes = catalog.modes.filter(mode => Object.hasOwn(product, mode.id));
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const entries = catalog.cases.flatMap(entry => {
    if (!modes.some(mode => mode.id === entry.mode)) return [];
    const assets = mediaFor(entry);
    const releasable = entry.release === 'public' || (local && entry.release === 'review');
    const ready = entry.status === 'ready' && releasable && entry.verifiedAt && entry.revision &&
      (assets.video || assets.screenshots.length || entry.receipt);
    return entry.status === 'guide' || ready ? [{ entry, assets: ready ? assets : { screenshots: [] } }] : [];
  });
  return { modes, entries };
}

export function demoThumbnail ({ entry, assets }) {
  return (assets.video && mediaUrl(entry.video.poster, ['png', 'jpg', 'webp'])) ||
    mediaUrl(assets.screenshots[0]?.src, ['png', 'jpg', 'webp']);
}

export function mountDemoLibrary (container, { platform = false, openProduct = () => {}, coverRoot } = {}) {
  const controller = new AbortController();
  const loading = node('p', 'demo-library-message', '正在载入案例…');
  loading.setAttribute('role', 'status');
  container.classList.add('demo-library');
  const stylesheet = new URL('library.css', base).href;
  if (!Array.from(document.styleSheets).some(sheet => sheet.href === stylesheet) &&
      !Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(link => link.href === stylesheet)) {
    const link = node('link', '');
    Object.assign(link, { rel: 'stylesheet', href: stylesheet });
    document.head.append(link);
  }
  function renderCatalog (catalog) {
    if (controller.signal.aborted) return;
    const { modes, entries } = availableDemoCases(catalog);
    const requested = new URLSearchParams(location.search).get('case');
    const initial = entries.find(({ entry }) => entry.id === requested)?.entry;
    if (!entries.length) {
      container.replaceChildren(node('p', 'demo-library-message', '案例正在准备。'));
      return;
    }
    const categoryNav = node('nav', 'demo-library-categories');
    categoryNav.setAttribute('aria-label', '按功能浏览案例');
    const groups = [];
    for (const mode of modes) {
      const choices = entries.filter(({ entry }) => entry.mode === mode.id);
      if (!choices.length) continue;
      const id = 'demo-group-' + mode.id;
      const link = node('a', 'demo-library-filter', mode.label);
      link.href = '#' + id;
      categoryNav.append(link);
      const group = groupPanel(mode, choices, initial);
      group.id = id;
      groups.push(group);
    }
    container.replaceChildren(categoryNav, ...groups);
    function followCaseLink () {
      const id = location.hash.match(/^#demo-case-([A-Z]+-?\d+)$/)?.[1];
      const choice = entries.find(({ entry }) => entry.id === id)?.entry;
      if (!choice) return false;
      const group = groups.find(item => item.id === 'demo-group-' + choice.mode);
      const picker = group.querySelector('.demo-library-case-controls select');
      if (picker) {
        picker.value = String(entries.filter(({ entry }) => entry.mode === choice.mode)
          .findIndex(({ entry }) => entry.id === id));
        picker.dispatchEvent(new Event('change'));
      }
      group.scrollIntoView({ block: 'start' });
      return true;
    }
    addEventListener('hashchange', followCaseLink, { signal: controller.signal });
    if (!followCaseLink()) {
      const anchored = groups.find(group => '#' + group.id === location.hash)
        ?? (initial && groups.find(group => group.id === 'demo-group-' + initial.mode));
      if (anchored) anchored.scrollIntoView({ block: 'start' });
    }
  }

  function groupPanel (mode, choices, initial) {
    const details = node('div', 'demo-library-detail');
    const picker = node('select', 'demo-library-picker');
    picker.setAttribute('aria-label', mode.label + '案例');
    choices.forEach(({ entry }, index) => {
      const option = node('option', '', entry.title);
      option.value = String(index);
      picker.append(option);
    });
    const previous = button('demo-library-button', '←', () => show(selected - 1));
    previous.setAttribute('aria-label', '上一个案例');
    const next = button('demo-library-button', '→', () => show(selected + 1));
    next.setAttribute('aria-label', '下一个案例');
    const position = node('output', 'demo-library-position');
    position.setAttribute('aria-live', 'polite');
    const controls = node('div', 'demo-library-case-controls', picker, node('div', 'demo-library-paging', previous, position, next));
    let selected = Math.max(0, choices.findIndex(({ entry }) => entry.id === initial?.id));
    picker.addEventListener('change', () => show(Number(picker.value)));
    function show (index) {
      const { entry, assets } = choices[index];
      details.querySelector('video')?.pause();
      selected = index;
      picker.value = String(index);
      previous.disabled = index === 0;
      next.disabled = index === choices.length - 1;
      position.value = (index + 1) + ' / ' + choices.length;
      details.replaceChildren(casePanel(entry, mode, { platform, openProduct, coverRoot }, assets));
    }
    show(selected);
    const title = node('h3', 'demo-library-group-title', mode.label);
    title.id = 'demo-heading-' + mode.id;
    const group = node('section', 'demo-library-group',
      node('header', 'demo-library-group-header', title, node('p', 'demo-library-mode-description', mode.description)),
      ...(choices.length > 1 ? [controls] : []), details);
    group.setAttribute('aria-labelledby', title.id);
    return group;
  }
  function load () {
    container.replaceChildren(loading);
    fetch(new URL('catalog.json', base), { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error('demo-catalog');
      return response.json();
    }).then(renderCatalog).catch(() => {
      if (controller.signal.aborted) return;
      container.replaceChildren(node('p', 'demo-library-message', '案例暂时无法载入。'),
        button('demo-library-button', '重新加载', load));
    });
  }
  load();
  container.addEventListener('play', event => {
    for (const video of container.querySelectorAll('video')) {
      if (video !== event.target) video.pause();
    }
  }, { capture: true, signal: controller.signal });
  return () => {
    controller.abort();
    for (const video of container.querySelectorAll('video')) video.pause();
  };
}

const homepage = document.querySelector('[data-public-demo-library]');
if (homepage) mountDemoLibrary(homepage, { coverRoot: new URL('../images/', base) });
