import { casePanel, demoThumbnail } from './demo-library/library.js';
import { figuresFor } from './feature-figures.js';

const images = new URL('images/', import.meta.url);

function element (tag, className, ...children) {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...children);
  return node;
}

function image (src, className) {
  const picture = element('img', className);
  picture.src = src;
  picture.alt = '';
  picture.loading = 'lazy';
  picture.decoding = 'async';
  return picture;
}

export function featureCaseButton (group, onOpen) {
  const count = group.cases.length;
  const label = count > 1 ? '查看更多样例' : '查看样例';
  const text = element('span', 'feature-gallery-label',
    element('strong', '', label), element('small', '', count + ' 个样例'));
  const arrow = element('span', 'feature-gallery-arrow', '→');
  arrow.setAttribute('aria-hidden', 'true');
  const cover = image(new URL('case-covers/' + group.cover + '-object.webp', images), 'feature-gallery-cover');
  if (group.number === '01') cover.loading = 'eager';
  const button = element('button', 'feature-gallery-trigger', cover, text, arrow);
  button.type = 'button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', label + '：' + group.label);
  button.addEventListener('click', () => onOpen(button));
  return button;
}

function figureLink (label, url) {
  const link = element('a', 'feature-drawer-control', label + ' ↗');
  Object.assign(link, { href: url, target: '_blank', rel: 'noopener' });
  return link;
}

function figurePanel (figure) {
  const picture = image(figure.src, '');
  picture.alt = figure.caption;
  const actions = element('div', 'feature-figure-actions', figureLink('查看原图', figure.src));
  if (figure.source) actions.append(figureLink('素材出处', figure.source));
  return element('article', 'feature-figure-panel',
    element('span', 'demo-library-status', figure.type),
    element('h3', 'demo-library-case-title', figure.title),
    element('p', 'demo-library-description', figure.caption),
    element('figure', '', picture), actions);
}

export function renderFeatureCases (group, initialId) {
  const panel = element('div', 'demo-library feature-case-browser');
  const sidebar = element('div', 'feature-case-sidebar');
  const filters = element('div', 'feature-case-filters');
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', '按场景筛选');
  const list = element('div', 'feature-case-index');
  list.setAttribute('role', 'group');
  list.setAttribute('aria-label', '选择样例');
  const detail = element('div', 'feature-case-detail');
  const views = group.caseModes.flatMap(mode => {
    const sections = new Map();
    const cases = group.cases.filter(({ entry }) => entry.mode === mode.id);
    const defaultLabel = cases.some(({ entry }) => entry.caseGroup) ? '既有案例' : mode.label;
    for (const choice of cases) {
      const { entry, assets } = choice;
      const label = entry.caseGroup ?? defaultLabel;
      if (!sections.has(label)) sections.set(label, []);
      sections.get(label).push({
        id: entry.id, title: entry.title, poster: demoThumbnail(choice),
        type: entry.resultLabel ?? (entry.status === 'ready' ? '回执' : '指南'),
        render: () => casePanel(entry, mode, { coverRoot: images }, assets)
      });
    }
    return Array.from(sections, ([label, cards]) => ({ id: mode.id + ':' + label, label, cards }));
  });
  const figures = figuresFor(group);
  if (figures.length) views.push({ id: 'figures', label: '图文素材', cards: figures.map(figure => ({
    id: figure.id, title: figure.title, poster: figure.src, type: figure.type,
    render: () => figurePanel(figure)
  })) });
  let active = views.find(view => view.cards.some(card => card.id === initialId)) ?? views[0];
  let selected = active.cards.find(card => card.id === initialId) ?? active.cards[0];
  const tabs = views.map(view => {
    const button = element('button', '', view.label);
    button.type = 'button';
    button.addEventListener('click', () => {
      if (active !== view) {
        active = view;
        select(view.cards[0]);
        renderIndex();
      }
    });
    return [view.id, button];
  });

  function select (choice) {
    detail.querySelector('video')?.pause();
    selected = choice;
    detail.replaceChildren(choice.render());
    detail.scrollTop = 0;
    panel.scrollTop = 0;
    for (const card of list.children) {
      card.setAttribute('aria-pressed', String(card.dataset.caseId === choice.id));
    }
  }

  function renderIndex () {
    const cards = active.cards.map(choice => {
      const { id, title, poster, type } = choice;
      const thumb = poster
        ? image(poster, 'feature-case-thumb')
        : element('span', 'feature-case-thumb feature-case-thumb-text', type);
      if (!poster) thumb.setAttribute('aria-hidden', 'true');
      const label = element('span', '', title);
      if (active.id === 'figures') label.append(element('small', 'feature-figure-type', type));
      const card = element('button', 'feature-case-card', thumb, label);
      card.type = 'button';
      card.dataset.caseId = id;
      card.setAttribute('aria-pressed', String(id === selected.id));
      card.addEventListener('click', () => { if (choice !== selected) select(choice); });
      return card;
    });
    list.replaceChildren(...cards);
    tabs.forEach(([id, tab]) => tab.setAttribute('aria-pressed', String(id === active.id)));
    list.scrollTop = 0;
    list.scrollLeft = 0;
  }

  if (tabs.length > 1) {
    filters.append(...tabs.map(([, tab]) => tab));
    sidebar.append(filters);
  }
  sidebar.append(list);
  panel.append(sidebar, detail);
  renderIndex();
  select(selected);
  requestAnimationFrame(() => {
    list.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  });
  return panel;
}
