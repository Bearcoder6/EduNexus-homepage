import { availableDemoCases } from './demo-library/library.js';
import { featureCaseButton, renderFeatureCases } from './feature-cases.js';

const stage = document.querySelector('[data-feature-stage]');
const catalogUrl = new URL('demo-library/catalog.json', import.meta.url);
const coreFeatures = [
  {
    label: 'AI 模拟课堂', anchor: 'classroom',
    intro: '用现有课件开展互动课堂。AI 可以逐页讲解，也能切换成数字人授课。学生可随时提问，答完接着听。',
    detail: 'classroom',
    modes: ['classroom', 'digital-classroom'], cover: 'classroom',
    caseIds: ['CL-01', 'DC-03', 'CL-11', 'OJ-01', 'CL-03'],
    examples: [
      { id: 'CL-01', title: 'CSMA 课堂插问', caption: '看右栏的「继续课程讲解」。答完学生的问题后，课堂回到同一页继续讲。' },
      { id: 'DC-03', title: '数字人讲解课件公式', caption: '左边是原课件，右边是数字人教师。展开详情可以播放这段讲解的原声。' }
    ]
  },
  {
    label: '知识学习', anchor: 'knowledge',
    intro: '围绕一门课提问和追问，回答会标出所用讲义的出处。学生可以回查原文，也可以把讨论整理成复习提纲。',
    modes: ['knowledge', 'notes'], cover: 'knowledge',
    caseIds: ['KN-LYC-01', 'KN-01', 'NB-01'],
    examples: [
      { id: 'KN-01', title: 'Java 课程问答', caption: '看回答末尾的依据清单。读整数的解释引用了讲义，读整行的说明单列为补充。' },
      { id: 'KN-LYC-01', title: '栈与队列的连续追问', caption: '学生接着上一个问题，追问 3、1、2 能否按题设出栈。看回答怎样一步步解释原因。',
        preview: 'media/KN-LYC-01/preview.mp4', poster: 'media/KN-LYC-01/preview.jpg' }
    ]
  },
  {
    label: '算法导师与 OJ', anchor: 'oj-visualization',
    intro: '做题时可以让导师结合代码给提示，也能在算法实验室单步观察。提交后，在线判题系统会运行测试用例并返回结果。',
    detail: 'algorithm',
    modes: ['algorithm'], cover: 'algorithm',
    caseIds: ['ZOJ-12', 'ZR10', 'ZR32', 'ZR11', 'OJ-03', 'OJ-02'],
    examples: [
      { id: 'ZOJ-12', fallback: 'OJ-02', title: '《最高分》单步演示', caption: '中间显示数组与当前最大值，右侧代码跟着执行步骤高亮。',
        fallbackTitle: '冒泡排序的第一次交换', fallbackCaption: '先看数组中交换的两个数，再对照高亮的代码行。' },
      { id: 'OJ-03', title: '《两数合计》正式判题', caption: '提交 Python 程序后，在结果栏可以看到通过了几个测试用例。' }
    ]
  },
  {
    label: 'PPT 制作', anchor: 'ppt-production',
    intro: '给出授课主题和要求，先审提纲和正文，再生成可编辑的 PPTX。生成后可以逐页预览、下载并继续修改。',
    modes: ['presentation'], cover: 'presentation',
    caseIds: ['PT-03', 'PT-01', 'PT-02'],
    examples: [
      { id: 'PT-01', title: '《二分查找入门》生成课件', caption: '这页来自实际导出的 PPTX，页内文字与图形可分别编辑。' }
    ]
  },
  {
    label: '公共事务', anchor: 'campus-affairs',
    intro: '查询培养方案、学分要求和校园办事规则。系统按届别、专业等条件查找适用文件，并附上原文依据。',
    modes: ['affairs'], cover: 'affairs',
    caseIds: ['ZAF-01', 'ZAF-07', 'ZAF-02', 'AF-01'],
    examples: [
      { id: 'ZAF-01', fallback: 'AF-01', title: '培养方案查询中的补问', caption: '看对话里的补问卡。补齐专业和班型后，系统沿用已知年级继续查课表。',
        fallbackTitle: '毕业学分查证', fallbackCaption: '看答复中的课内、课外学分，再从引用查回对应培养方案。' }
    ]
  }
];
const details = {
  classroom: { title: '数字人课堂', url: new URL('digital-human/classroom-scroll.html', import.meta.url) },
  algorithm: { title: '算法实验室', url: new URL('digital-human/algorithm-scroll.html', import.meta.url) }
};

function element (tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function chapterLink (topic) {
  const info = details[topic];
  const link = element('a', 'feature-case-link', '展开详情');
  const arrow = element('span', 'feature-case-arrow', '→');
  arrow.setAttribute('aria-hidden', 'true');
  link.append(arrow);
  link.setAttribute('aria-label', '展开详情：' + info.title);
  link.setAttribute('aria-haspopup', 'dialog');
  link.href = info.url;
  link.dataset.demoDrawer = info.title;
  return link;
}

function showReceipt (container, receipt) {
  const rows = element('dl', '');
  for (const [label, value] of receipt.rows ?? []) {
    const row = element('div', '');
    row.append(element('dt', '', label), element('dd', '', value));
    rows.append(row);
  }
  container.replaceChildren(element('strong', '', receipt.value), element('p', '', receipt.label), rows);
}

async function mount () {
  const response = await fetch(catalogUrl);
  if (!response.ok) throw new Error('Cannot load feature catalog');
  const catalog = await response.json();
  if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && catalog.previewCatalogs?.length) {
    const supplemental = await Promise.all(catalog.previewCatalogs.map(file =>
      fetch(new URL(file, catalogUrl)).then(result => result.ok ? result.json() : []).catch(() => [])));
    catalog.cases.push(...supplemental.flat());
  }
  const { modes, entries } = availableDemoCases(catalog);
  const groups = coreFeatures.map((feature, index) => {
    const available = entries.filter(({ entry }) => feature.modes.includes(entry.mode));
    const byId = new Map(available.map(choice => [choice.entry.id, choice]));
    const cases = feature.caseIds.flatMap(id => byId.get(id) ?? []);
    const examples = feature.examples.flatMap(config => {
      const selected = byId.get(config.id);
      const choice = selected ?? byId.get(config.fallback);
      if (choice?.entry.status !== 'ready') return [];
      return [{
        ...config, media: choice.entry,
        title: selected ? config.title : config.fallbackTitle,
        caption: selected ? config.caption : config.fallbackCaption,
      }];
    });
    const ready = cases.filter(({ entry }) => entry.status === 'ready');
    if (!examples.length && ready.length) {
      const { entry } = ready[0];
      examples.push({ title: entry.title, caption: entry.description, media: entry });
    }
    return {
      ...feature, examples, cases, available, number: String(index + 1).padStart(2, '0'),
      caseModes: feature.modes.flatMap(id => {
        if (!available.some(({ entry }) => entry.mode === id)) return [];
        return modes.filter(mode => mode.id === id);
      })
    };
  }).filter(group => group.examples.length);
  if (!groups.length) {
    document.querySelector('[data-feature-fallback]').hidden = false;
    return;
  }

  const visual = stage.querySelector('[data-feature-visual]');
  const pinned = stage.querySelector('[data-feature-pinned]');
  const film = visual.querySelector('video');
  const frame = visual.querySelector('.feature-film');
  const poster = visual.querySelector('[data-film-poster]');
  const receipt = visual.querySelector('[data-feature-receipt]');
  const heading = pinned.querySelector('[data-feature-heading]');
  const title = heading.querySelector('[data-current-feature]');
  const intro = heading.querySelector('[data-feature-intro]');
  const position = pinned.querySelector('[data-feature-position]');
  const progress = pinned.querySelector('[data-feature-progress]');
  const copyStack = pinned.querySelector('[data-feature-copy]');
  const actions = pinned.querySelector('[data-feature-actions]');
  const toggle = visual.querySelector('[data-film-toggle]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1;
  let activeExample;
  let autoplay = !reduce.matches;
  let visible = false;
  let scrollUpdate = 0;

  const chapters = stage.querySelector('[data-feature-chapters]');
  const total = String(groups.length).padStart(2, '0');
  const sections = groups.map(group => {
    const chapter = element('div', 'feature-chapter');
    const segment = element('a', 'feature-progress-segment');
    const track = element('span', 'feature-progress-track');
    const tooltip = element('span', 'feature-progress-tooltip', group.label);
    chapter.id = group.anchor;
    segment.href = '#' + group.anchor;
    segment.setAttribute('aria-label', group.label);
    track.setAttribute('aria-hidden', 'true');
    tooltip.setAttribute('aria-hidden', 'true');
    segment.append(track, tooltip);
    progress.append(segment);
    chapters.append(chapter);
    return { chapter, segment, group };
  });
  const jumps = [...document.querySelectorAll('.feature-jumps a'), ...sections.map(({ segment }) => segment)];
  const scenes = sections.flatMap(({ chapter, group }) => {
    return group.examples.map((example, index) => {
      const scene = element('div', 'feature-scene');
      chapter.append(scene);
      return { scene, group, example, number: index + 1 };
    });
  });

  function stickyTop () {
    return parseFloat(getComputedStyle(pinned).top);
  }

  function syncPlayback () {
    const source = activeExample?.preview ?? activeExample?.media.video?.src;
    toggle.textContent = autoplay ? '暂停录屏' : '播放录屏';
    toggle.hidden = !source;
    if (source && autoplay && visible && !document.hidden && !drawer.open) {
      const src = new URL(source, catalogUrl).href;
      if (film.src !== src) film.src = src;
      film.play().catch(() => {});
    } else {
      film.pause();
    }
  }

  function show (index) {
    if (current === index) return;
    const { group, example, number } = scenes[index];
    const previousGroup = scenes[current]?.group;
    current = index;
    activeExample = example;
    const { media } = example;
    frame.classList.remove('has-video');
    film.pause();

    const still = example.poster ?? media.video?.poster ?? media.screenshots?.[0]?.src;
    poster.hidden = !still;
    if (still) {
      poster.src = new URL(still, catalogUrl).href;
      poster.alt = media.screenshots?.[0]?.caption ?? media.title;
    }
    const showReceiptInstead = !still && Boolean(media.receipt);
    receipt.hidden = !showReceiptInstead;
    if (showReceiptInstead) showReceipt(receipt, media.receipt);
    if (!reduce.matches) {
      const stillFrame = showReceiptInstead ? receipt : poster;
      stillFrame.animate([{ opacity: .72, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }],
        { duration: 210, easing: 'ease-out' });
    }
    if (group !== previousGroup) {
      title.textContent = group.label;
      intro.textContent = group.intro;
      position.textContent = group.number + ' / ' + total;
      if (previousGroup && !reduce.matches) {
        heading.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
      }
      const groupActions = [];
      if (group.detail) groupActions.push(chapterLink(group.detail));
      if (group.cases.length) groupActions.push(featureCaseButton(group, button => openCases(group, activeExample.media.id, button)));
      actions.replaceChildren(...groupActions);
      for (const jump of jumps) {
        if (jump.hash === '#' + group.anchor) jump.setAttribute('aria-current', 'location');
        else jump.removeAttribute('aria-current');
      }
    }
    const copy = element('div', 'feature-chapter-copy');
    const label = group.examples.length > 1 ? '案例 ' + number + ' / ' + group.examples.length : '演示案例';
    copy.append(element('span', 'feature-case-label', label), element('h4', 'feature-case-title', example.title),
      element('p', '', example.caption));
    const outgoing = copyStack.lastElementChild;
    // Discard older transitions when the visitor scrolls through several scenes quickly.
    for (const item of [...copyStack.children]) if (item !== outgoing) item.remove();
    copyStack.append(copy);
    if (outgoing && !reduce.matches) {
      outgoing.setAttribute('aria-hidden', 'true');
      outgoing.classList.add('is-leaving');
      outgoing.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }],
        { duration: 145, easing: 'ease-in', fill: 'forwards' }).onfinish = () => outgoing.remove();
      copy.animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }],
        { duration: 235, delay: 70, easing: 'ease-out', fill: 'backwards' });
    } else {
      outgoing?.remove();
    }
    syncPlayback();
  }

  function syncScroll () {
    scrollUpdate = 0;
    if (drawer.open) return;
    const line = stickyTop() + 2;
    let index = 0;
    for (let i = 1; i < scenes.length; i++) {
      if (scenes[i].scene.getBoundingClientRect().top <= line) index = i;
    }
    show(index);
    for (const { chapter, segment } of sections) {
      const bounds = chapter.getBoundingClientRect();
      const fraction = Math.max(0, Math.min(1, (line - bounds.top) / bounds.height));
      segment.style.setProperty('--feature-progress-fill', fraction);
    }
  }

  function queueScrollUpdate () {
    if (!scrollUpdate && !drawer.open) scrollUpdate = requestAnimationFrame(syncScroll);
  }

  function moveToScene (index) {
    const sceneOffset = scenes[index].scene.getBoundingClientRect().top - stickyTop();
    window.scrollTo({ top: window.scrollY + sceneOffset, behavior: 'instant' });
    syncScroll();
  }

  function openCases (group, id, opener) {
    const requested = group.available.find(({ entry }) => entry.id === id);
    const display = requested && !group.cases.includes(requested)
      ? { ...group, cases: [...group.cases, requested] } : group;
    openDrawer(group.label + '样例', renderFeatureCases(display, id), opener, { cases: true });
  }

  function followFeatureAnchor (initial = false) {
    const hash = location.hash;
    const index = scenes.findIndex(({ group }) => '#' + group.anchor === hash);
    if (index >= 0) {
      moveToScene(index);
      return;
    }
    if (hash === '#demo-library') {
      history.replaceState(null, '', '#modes');
      document.querySelector('#modes').scrollIntoView({ behavior: 'instant' });
    }
    const mode = hash.match(/^#demo-group-([a-z-]+)$/)?.[1];
    const id = hash.match(/^#demo-case-([A-Z]+(?:-[A-Z]+)*-?\d+)$/)?.[1] ??
      (initial ? new URLSearchParams(location.search).get('case') : null);
    if (!mode && !id) return;
    const group = groups.find(group => (id ? group.available : group.cases).some(({ entry }) =>
      id ? entry.id === id : entry.mode === mode));
    if (!group || drawer.open) return;
    const anchor = scenes.findIndex(scene => scene.group === group);
    moveToScene(anchor);
    openCases(group, id ?? group.cases.find(({ entry }) => entry.mode === mode).entry.id,
      actions.querySelector('.feature-gallery-trigger'));
  }

  film.addEventListener('playing', () => {
    if (activeExample?.media.video && !film.paused) frame.classList.add('has-video');
  });
  film.addEventListener('error', () => frame.classList.remove('has-video'));
  toggle.addEventListener('click', () => {
    autoplay = !autoplay;
    syncPlayback();
  });
  reduce.addEventListener('change', () => {
    autoplay = !reduce.matches;
    syncPlayback();
  });
  document.addEventListener('visibilitychange', syncPlayback);
  drawer.addEventListener('open-demo', syncPlayback);
  drawer.addEventListener('close', () => {
    syncPlayback();
    queueScrollUpdate();
  });
  addEventListener('scroll', queueScrollUpdate, { passive: true });
  addEventListener('resize', queueScrollUpdate);
  addEventListener('hashchange', () => followFeatureAnchor());
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const hash = link.getAttribute('href');
    if (!jumps.includes(link) && !(hash.startsWith('#demo-case-') && hash === location.hash)) return;
    event.preventDefault();
    if (location.hash !== hash) history.pushState(null, '', hash);
    followFeatureAnchor();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .24;
    syncPlayback();
  }, { threshold: .24 }).observe(frame);

  stage.hidden = false;
  new ResizeObserver(() => {
    stage.style.setProperty('--feature-tail', pinned.offsetHeight + 'px');
    queueScrollUpdate();
  }).observe(pinned);
  syncScroll();
  followFeatureAnchor(true);
}

const drawer = document.querySelector('#feature-drawer');
const drawerContent = drawer?.querySelector('[data-drawer-content]');
const drawerExternal = drawer?.querySelector('[data-drawer-external]');
let drawerOpener;
let drawerScroll;

function expandTechnicalCase () {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('details.architecture-example')) target.open = true;
}

expandTechnicalCase();
addEventListener('hashchange', expandTechnicalCase);

function openDrawer (title, content, opener, { url, cases = false } = {}) {
  if (drawer.open) return;
  drawerOpener = opener;
  drawerScroll = window.scrollY;
  drawer.classList.toggle('feature-drawer--cases', cases);
  drawer.querySelector('h2').textContent = title;
  drawerExternal.hidden = !url;
  if (url) drawerExternal.href = url;
  drawerContent.querySelectorAll('video').forEach(video => video.pause());
  drawerContent.replaceChildren(content);
  const root = document.documentElement;
  root.style.setProperty('--feature-locked-top', -drawerScroll + 'px');
  root.classList.add('feature-drawer-open');
  drawer.showModal();
  drawer.dispatchEvent(new Event('open-demo'));
}

if (drawer && typeof drawer.showModal === 'function') {
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-demo-drawer]');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const frame = document.createElement('iframe');
    frame.title = link.dataset.demoDrawer + '滚动演示';
    frame.src = link.href;
    frame.addEventListener('load', () => {
      const frameDoc = frame.contentDocument;
      if (!frameDoc) return;
      drawerExternal.href = frame.contentWindow.location.href;
      frameDoc.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !frameDoc.fullscreenElement) drawer.close();
      });
    });
    openDrawer(link.dataset.demoDrawer, frame, link, { url: link.href });
  });
  drawer.addEventListener('click', event => {
    if (event.target === drawer) drawer.close();
  });
  drawer.addEventListener('close', () => {
    if (drawer.open) return;
    drawerContent.querySelectorAll('video').forEach(video => video.pause());
    drawerContent.replaceChildren();
    const root = document.documentElement;
    root.classList.remove('feature-drawer-open');
    root.style.removeProperty('--feature-locked-top');
    drawerOpener?.focus({ preventScroll: true });
    window.scrollTo({ top: drawerScroll, behavior: 'instant' });
  });
}

if (stage && drawer && typeof drawer.showModal === 'function') {
  const demo = document.querySelector('#demo');
  const followDemoAnchor = () => { if (location.hash === '#demo') demo.open = true; };
  followDemoAnchor();
  addEventListener('hashchange', followDemoAnchor);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="#demo"]');
    if (link && !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      demo.open = true;
    }
  });
  mount().then(() => {
    // The feature stage adds height above these anchors after the first browser scroll.
    if (['#demo', '#presentation', '#roadmap', '#start'].includes(location.hash)) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    }
  }).catch(error => {
    document.querySelector('[data-feature-fallback]').hidden = false;
    console.error('功能演示暂时无法载入', error);
  });
}
