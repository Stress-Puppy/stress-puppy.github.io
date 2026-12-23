'use strict';
const paths = {
  chat: 'M3 4h18v13h-8l-5 4v-4H3z M7 8h10 M7 12h6',
  chart: 'M3 3v18h18 M7 17v-5 M12 17V7 M17 17V4',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  book: 'M12 6c-3-3-7-3-10-2v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2z M12 6v15',
  bulb: 'M9 18h6 M10 22h4 M8 14a7 7 0 1 1 8 0c-1 1-1 2-1 4H9c0-2 0-3-1-4',
  folder: 'M3 5h6l2 3h10v12H3z',
  calendar: 'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M7 14h2 M13 14h3 M7 18h2',
  shield: 'M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6z M8 12l3 3 5-6',
  archive: 'M3 3h18v5H3z M5 8v13h14V8 M9 12h6',
  plus: 'M12 5v14 M5 12h14',
  search: 'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  close: 'M6 6l12 12 M6 18 18 6',
  edit: 'm15 4 5 5 M4 20l5-1L21 7l-5-5L4 14z',
  trash: 'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7',
  check: 'M5 12l4 4L19 6',
  link: 'M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-3 3 M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l3-3',
  download: 'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5',
  note: 'M4 3h16v18H4z M8 8h8 M8 12h8 M8 16h5',
  clock: 'M12 8v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  external: 'M14 3h7v7 M21 3 10 14 M10 3H3v18h18v-7',
};
const icon = (name) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name] || paths.note}"></path></svg>`;
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const $ = (s) => document.querySelector(s);
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const APP_NAME = localise('Britney’s Academic Factory', 'Britney的学术垃圾制造工厂');
const labels = {
  overview: localise('Overview', '研究总览'),
  papers: localise('Papers', '论文库'),
  ideas: localise('Idea inbox', 'Idea 收集箱'),
  knowledge: localise('Notes', '知识库'),
  projects: localise('Projects', '研究项目'),
  logs: localise('Daily log', '每日记录'),
  charts: localise('Progress', '进度图表'),
};

const state = demoData;
const demoToday = '2026-12-22';
const ideaPapers = state.ideas.flatMap((idea) =>
  idea.paper_ids.map((paper_id) => ({ idea_id: idea.id, paper_id })),
);
function stat(label, value, note, symbol) {
  return `<div class="stat"><div><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div><div class="stat-icon">${icon(symbol)}</div></div>`;
}
const statusLists = {
  papers: [statusNames.unread, statusNames.reading, statusNames.read],
  projects: [statusNames.planning, statusNames.active, statusNames.paused, statusNames.done],
  ideas: [
    statusNames.draft,
    statusNames.spark,
    statusNames.untested,
    statusNames.testing,
    statusNames.adopted,
    statusNames.shelved,
  ],
};
const logCategories = Object.values(logTypes);
const singular = {
  papers: localise('Paper', '论文'),
  projects: localise('Project', '项目'),
  ideas: 'Idea',
  knowledge: localise('Note', '知识'),
  logs: localise('Log entry', '记录'),
  tasks: localise('Task', '任务'),
};
const plural = {
  papers: 'papers',
  projects: 'projects',
  ideas: 'ideas',
  knowledge: 'notes',
  logs: 'log entries',
};
const filters = {
  papers: { q: '', status: '', project: '' },
  projects: { q: '', status: '' },
  ideas: { q: '', status: '', project: '' },
  knowledge: { q: '', project: '' },
  logs: { q: '', project: '', date: '', category: '' },
};
const project = (id) => state.projects.find((x) => x.id === id);
const find = (kind, id) => state[kind].find((x) => x.id === id);
const recent = (rows) => [...rows].sort((a, b) => b.updated_at.localeCompare(a.updated_at));
const options = (values, chosen) =>
  values
    .map((v) => `<option value="${esc(v)}" ${v === chosen ? 'selected' : ''}>${esc(v)}</option>`)
    .join('');
const projectTag = (id) =>
  project(id)
    ? `<button class="tag project-link" data-action="view:projects" data-id="${esc(id)}">${esc(project(id).title)}</button>`
    : '';
const badgeColours = {
  [statusNames.draft]: 'gray',
  [statusNames.read]: 'green',
  [statusNames.done]: 'green',
  [statusNames.adopted]: 'green',
  [statusNames.active]: 'blue',
  [statusNames.reading]: 'blue',
  [statusNames.testing]: 'blue',
  [statusNames.untested]: 'amber',
  [statusNames.spark]: 'amber',
  [statusNames.shelved]: 'gray',
  [statusNames.paused]: 'gray',
  [statusNames.planning]: 'purple',
};
const badge = (s) => `<span class="tag ${badgeColours[s] || 'gray'}">${esc(s)}</span>`;
const progress = (p) => {
  const tasks = state.tasks.filter((t) => t.project_id === p.id);
  const done = tasks.filter((t) => t.done).length;
  return { done, total: tasks.length, percent: tasks.length ? Math.round((done / tasks.length) * 100) : 0 };
};
const progressHTML = (p) => {
  const v = progress(p);
  return `<div class="progress-area"><div class="progress-meta"><span>${v.total ? localise(`${v.done} of ${countText(v.total, 'task')} complete`, `${v.done} / ${v.total} 项任务完成`) : localise('No tasks yet', '尚未添加任务')}</span><span>${v.percent}%</span></div><div class="progress" role="progressbar" aria-label="${localise('Task progress', '任务完成进度')}" aria-valuenow="${v.percent}" aria-valuemin="0" aria-valuemax="100"><span style="width:${v.percent}%"></span></div></div>`;
};
const dueText = (date) =>
  date
    ? `<span class="${date < demoToday ? 'overdue' : ''}">${localise('Due ', '')}${esc(displayDate(date))}${date < demoToday ? localise(' · Overdue', ' · 已逾期') : ''}</span>`
    : localise('No due date', '未设截止日期');
function miniProject(p) {
  return `<article class="mini-project"><div class="mini-project-head"><button class="row-title" data-action="view:projects" data-id="${esc(p.id)}">${esc(p.title)}</button>${badge(p.status)}</div>${progressHTML(p)}</article>`;
}
function projectCard(p) {
  return `<article class="project-card"><div class="card-top"><span class="card-symbol">${icon('folder')}</span>${badge(p.status)}</div><button class="row-title" data-action="view:projects" data-id="${esc(p.id)}">${esc(p.title)}</button><p class="card-goal">${esc(p.goal || localise('No project goal yet.', '还没有填写研究目标。'))}</p>${progressHTML(p)}<div class="card-foot"><span>${p.status === statusNames.done ? localise(p.due_date ? 'Due date · ' + esc(displayDate(p.due_date)) : 'No due date', `${statusNames.done}${p.due_date ? ' · ' + esc(p.due_date) : ''}`) : dueText(p.due_date)}</span><button class="text-button" data-action="view:projects" data-id="${esc(p.id)}">${localise('View project', '查看项目')}</button></div></article>`;
}
function ideaCard(i) {
  const n = ideaPapers.filter((l) => l.idea_id === i.id).length;
  return `<article class="idea-card"><div class="card-top"><span class="card-symbol">${icon('bulb')}</span>${badge(i.status)}</div><button class="row-title" data-action="view:ideas" data-id="${esc(i.id)}">${esc(i.title)}</button><p class="card-goal">${esc(i.problem || i.approach || localise('No notes on this idea yet.', '还没有补充这个想法。'))}</p><div class="tags">${projectTag(i.project_id)}</div><div class="card-foot" style="margin-top:auto;padding-top:18px"><span>${localise(countText(n, 'linked paper'), `${n} 篇关联论文`)}</span><button class="text-button" data-action="view:ideas" data-id="${esc(i.id)}">${localise('View idea', '展开 Idea')}</button></div></article>`;
}
function projectPapers(id) {
  const ideaIds = new Set(state.ideas.filter((idea) => idea.project_id === id).map((idea) => idea.id));
  const paperIds = new Set(
    ideaPapers.filter((link) => ideaIds.has(link.idea_id)).map((link) => link.paper_id),
  );
  return state.papers.filter((paper) => paper.project_id === id || paperIds.has(paper.id));
}
function logBadge(category = logTypes.progress) {
  return `<span class="tag ${category === logTypes.idea ? 'amber' : category === logTypes.note ? 'blue' : category === logTypes.discussion ? 'purple' : 'gray'}">${esc(category)}</span>`;
}

const themeNames = {
  'coral-mint': localise('Coral & mint', '薄荷橙'),
  'lilac-yellow': localise('Lilac & yellow', '紫与黄'),
  'sky-peach': localise('Sky blue & peach', '蓝与粉'),
  'lemon-lake': localise('Lemon & lake blue', '柠檬湖蓝'),
  'peach-berry': localise('Peach & berry', '蜜桃莓果'),
  'apricot-indigo': localise('Apricot & indigo', '杏橙靛蓝'),
  'lavender-mint': localise('Lavender & mint', '紫韵薄荷'),
  'sea-orange': localise('Sea blue & orange', '海盐橘子'),
};
function applyTheme(value) {
  const theme = Object.hasOwn(themeNames, value) ? value : 'coral-mint';
  document.documentElement.dataset.theme = theme;
  $('#theme-current').textContent = themeNames[theme];
  document
    .querySelectorAll('[data-theme-choice]')
    .forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme)));
  const palette = getComputedStyle(document.documentElement);
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="17" fill="${palette.getPropertyValue('--tone-sticker').trim()}"/><text x="17" y="47" fill="${palette.getPropertyValue('--tone-main').trim()}" font-family="Georgia,serif" font-size="47" font-weight="bold">B</text></svg>`;
  document.querySelector('link[rel=icon]').href = 'data:image/svg+xml,' + encodeURIComponent(favicon);
}
applyTheme(document.documentElement.dataset.theme);
document.addEventListener('click', (event) => {
  const choice = event.target.closest('[data-theme-choice]');
  const picker = $('#theme-picker');
  if (choice) {
    applyTheme(choice.dataset.themeChoice);
    picker.open = false;
    picker.querySelector('summary').focus();
  } else if (!picker.contains(event.target)) picker.open = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && $('#theme-picker').open) {
    $('#theme-picker').open = false;
    $('#theme-picker summary').focus();
    event.preventDefault();
  }
});

const pageCopy = {
  papers: [
    localise('READING LIST', 'PAPER LIBRARY'),
    localise('Two papers on temporal graph queries, each with a worked example.', '待分类处理的新货'),
  ],
  ideas: [
    localise('RESEARCH QUESTIONS', 'IDEA INBOX'),
    localise('Explore the questions behind each project and how to test them.', '这次一定！'),
  ],
  knowledge: [
    'KNOWLEDGE BASE',
    localise(
      'Field observations, research methods and notes from the reading list.',
      '今天又学了些什么没用的捏',
    ),
  ],
  projects: [
    'RESEARCH PROJECTS',
    localise('Check deadlines, review tasks and explore related notes.', '冲鸭，胜利就在前方'),
  ],
  logs: [localise('RESEARCH JOURNAL', 'DAILY LOG'), ''],
};
const main = $('#main');
const dialog = $('#details');
const readCount = state.papers.filter((p) => p.status === statusNames.read).length;
const symbols = { papers: 'book', ideas: 'bulb', knowledge: 'book', projects: 'folder', logs: 'calendar' };
for (const kind of ['papers', 'ideas', 'knowledge', 'projects']) {
  $('#count-' + kind).textContent = (kind === 'papers' ? readCount + '/' : '') + state[kind].length;
}

function head(title, kicker, subtitle, link = '') {
  return `<div class="page-head">
    <div><div class="eyebrow">${kicker}</div><h1>${title}</h1>
      ${subtitle ? `<p class="page-subtitle">${subtitle}</p>` : ''}</div>${link}
  </div>`;
}
function panel(kind, title, content) {
  return `<section class="panel">
    <div class="panel-head"><h2>${icon(symbols[kind])}${title}</h2>
      <a class="text-button" href="#${kind}">${localise('View all', '查看全部')}</a></div>${content}
  </section>`;
}
function tags(item) {
  return (item.tags || '')
    .split(',')
    .filter(Boolean)
    .map((t) => `<span class="tag">${esc(t)}</span>`)
    .join('');
}
function detailLink(kind, item, text = item.title, style = 'row-title') {
  return `<a class="${style}" href="#${kind}/${item.id}" data-action="view:${kind}" data-id="${item.id}">${esc(text)}</a>`;
}
function graphCover(p) {
  const isCore = p.id === 'historical-k-cores';
  const path = isCore ? 'M14 38L32 17L48 40Z' : 'M10 37L25 20L41 33L55 14';
  const nodes = isCore
    ? [
        [14, 38],
        [32, 17],
        [48, 40],
      ]
    : [
        [10, 37],
        [25, 20],
        [41, 33],
        [55, 14],
      ];
  return `<svg viewBox="0 0 64 54" class="graph-cover ${isCore ? 'core' : ''}" aria-hidden="true">
    <path d="${isCore ? 'M32 17L52 10' : 'M25 20L11 10M41 33L44 45'}" fill="none" stroke="currentColor" stroke-dasharray="3 2" opacity=".6"/>
    <path d="${path}" fill="${isCore ? '#f2ce7045' : 'none'}" stroke="currentColor" stroke-width="2"/>
    ${nodes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.8" fill="currentColor"/>`).join('')}
  </svg>`;
}
function paperRow(p, compact = false) {
  return `<a class="list-row paper-row" href="#papers/${p.id}" data-action="view:papers" data-id="${p.id}">
    ${graphCover(p)}
    <div class="row-main">
      <div class="row-title">${esc(p.title)}</div>
      <div class="row-meta">${esc(p.venue)} · ${esc(compact ? p.authors.split(',')[0] + ' et al.' : p.authors)}</div>
      <div class="row-bottom">${badge(p.status)}${compact ? '' : tags(p)}</div>
    </div><span class="row-arrow" aria-hidden="true">›</span>
  </a>`;
}
function knowledgeCard(item) {
  return `<article class="idea-card knowledge-card">
    <div class="card-top"><span class="card-symbol">${icon('book')}</span>${projectTag(item.project_id)}</div>
    ${detailLink('knowledge', item)}<p class="card-goal">${esc(item.content.split('\n')[0])}</p>
    <div class="tags">${tags(item)}</div>
    <div class="card-foot"><span>${localise('Updated ', '')}${displayDate(item.updated_at)}</span>${detailLink('knowledge', item, localise('View note', '查看知识'), 'text-button')}</div>
  </article>`;
}
function logCard(log) {
  return `<article class="log-card">
    <div class="log-card-head"><div class="tags">${logBadge(log.category)}${projectTag(log.project_id)}</div>
      ${detailLink('logs', log, localise('View entry', '查看记录'), 'text-button')}</div>
    ${detailLink('logs', log)}<p class="sample-text">${esc(log.content)}</p>
  </article>`;
}
function taskList(tasks, showProject = false) {
  return tasks
    .map(
      (t) => `<div class="task-row">
    <span class="task-mark ${t.done ? 'finished' : ''}" aria-label="${t.done ? statusNames.done : localise('To do', '待办')}">${t.done ? icon('check') : ''}</span>
    <div class="row-main">${esc(t.title)}<div class="row-meta">${showProject ? esc(project(t.project_id).title) + ' · ' : ''}${t.done ? statusNames.done : localise('Due ' + esc(displayDate(t.due_date)), esc(t.due_date) + ' 截止')}</div></div>
  </div>`,
    )
    .join('');
}
function renderOverview() {
  const ongoing = state.projects.filter((p) => p.status === statusNames.active);
  const todo = state.tasks.filter((t) => !t.done).sort((a, b) => a.due_date.localeCompare(b.due_date));
  const log = state.logs[0];
  const logDays = new Set(state.logs.map((l) => l.date)).size;
  const date = new Intl.DateTimeFormat(localise('en-AU', 'zh-CN'), {
    month: 'long',
    year: chinese ? undefined : 'numeric',
    day: 'numeric',
    weekday: 'long',
    timeZone: 'UTC',
  }).format(new Date(demoToday));
  main.innerHTML =
    head(
      localise('What’s on today?', '今天制造点啥呢'),
      'TODAY AT THE FACTORY',
      chinese ? date + ' · 猛猛蹬，蹬起来' : date,
      `<a class="button primary" href="#papers">${icon('book')}${localise('Browse papers', '浏览论文')}</a>`,
    ) +
    `
    <section class="stats" aria-label="${localise('Research statistics', '研究统计')}">
      ${stat(localise('Saved papers', '收藏的论文'), state.papers.length, readCount + localise(' read', ' 篇已读'), 'book')}
      ${stat(localise('Active projects', '进行中的项目'), ongoing.length, state.projects.length + localise(' projects in total', ' 个研究项目'), 'folder')}
      ${stat(localise('Ideas', '记录的 Idea'), state.ideas.length, state.ideas.filter((i) => i.status === statusNames.untested).length + localise(' to test', ' 个待验证'), 'bulb')}
      ${stat(localise('Log entries', '每日记录'), state.logs.length, localise(countText(logDays, 'day') + ' logged', logDays + ' 天有记录'), 'calendar')}
    </section>
    <div class="overview-grid">
      <div class="stack">
        ${panel('papers', localise('Recent reading', '最近阅读'), state.papers.map((p) => paperRow(p, true)).join(''))}
        ${panel('projects', localise('In progress', '正在推进'), `<div class="panel-body">${ongoing.map(miniProject).join('')}</div>`)}
      </div>
      <div class="stack">
        ${panel(
          'logs',
          localise('Latest entry', '今日记录'),
          `<div class="panel-body latest-log">
          <div class="tags">${logBadge(log.category)}${projectTag(log.project_id)}</div>
          ${detailLink('logs', log)}<p class="sample-text">${esc(log.content)}</p>
          ${detailLink('logs', log, localise('View entry →', '查看记录 →'), 'text-button')}</div>`,
        )}
        ${panel('projects', localise('Up next', '接下来干点啥呢'), `<div class="panel-body task-preview">${taskList(todo.slice(0, 3), true)}</div>`)}
      </div>
    </div>`;
}

function renderList(kind) {
  const f = filters[kind];
  const key = 'status' in f ? 'status' : 'category' in f ? 'category' : '';
  const label =
    key === 'category' ? localise('All categories', '全部类型') : localise('Any status', '全部状态');
  main.innerHTML =
    head(labels[kind], ...pageCopy[kind]) +
    `
    <div class="toolbar">
      <div class="search">${icon('search')}<input type="search" aria-label="${localise(`Search ${plural[kind]}`, `搜索${singular[kind]}`)}" placeholder="${localise('Search by keyword…', '搜索标题或关键词…')}" data-filter="q" value="${esc(f.q)}"></div>
      ${
        key
          ? `<select aria-label="${label}" data-filter="${key}"><option value="">${label}</option>
        ${options(statusLists[kind] || logCategories, f[key])}</select>`
          : ''
      }
      ${
        'project' in f
          ? `<select data-filter="project" aria-label="${localise('Filter by project', '筛选项目')}"><option value="">${localise('All projects', '全部项目')}</option>
        ${state.projects.map((p) => `<option value="${p.id}" ${f.project === p.id ? 'selected' : ''}>${esc(p.title)}</option>`).join('')}</select>`
          : ''
      }
      ${kind === 'logs' ? `<input type="date" aria-label="${localise('Entry date', '记录日期')}" data-filter="date" value="${esc(f.date)}">` : ''}
      <button type="button" class="text-button" id="reset-filters">${localise('Clear filters', '清除筛选')}</button>
    </div><div id="list-results"></div>`;
  const results = $('#list-results');
  const normalize = (text) => text.toLowerCase().replace(/[\s-]+/g, '');
  function updateResults() {
    const rows = recent(state[kind]).filter((item) => {
      if (key && f[key] && item[key] !== f[key]) return false;
      if (
        f.project &&
        (kind === 'papers' ? !projectPapers(f.project).includes(item) : item.project_id !== f.project)
      )
        return false;
      if (f.date && f.date !== item.date) return false;
      const fields = [
        'title',
        'authors',
        'venue',
        'tags',
        'problem',
        'goal',
        'content',
        'approach',
        'next_step',
        'blockers',
        'publication',
        'brief',
      ];
      return normalize(fields.map((field) => item[field]).join('|')).includes(normalize(f.q));
    });
    $('#reset-filters').hidden = !Object.values(f).some(Boolean);
    if (!rows.length) {
      results.innerHTML = `<div class="empty" role="status">${localise(`No matching ${plural[kind]}. Try another search or clear the filters.`, `没有匹配的${singular[kind]}，试试其他关键词或清除筛选。`)}</div>`;
    } else if (kind === 'papers') {
      results.innerHTML = `<div class="panel">${rows.map((p) => paperRow(p)).join('')}</div>`;
    } else if (kind === 'logs') {
      const dates = [...new Set(rows.map((log) => log.date))].sort().reverse();
      results.innerHTML = `<div class="stack">${dates
        .map(
          (date) => `<section class="log-group">
        <div class="log-date"><strong>${localise(Number(date.slice(-2)), date.slice(-2))}</strong>${logMonth(date)}</div>
        <div>${rows
          .filter((log) => log.date === date)
          .map(logCard)
          .join('')}</div></section>`,
        )
        .join('')}</div>`;
    } else {
      const card = { projects: projectCard, ideas: ideaCard, knowledge: knowledgeCard }[kind];
      results.innerHTML = `<div class="cards">${rows.map(card).join('')}</div>`;
    }
  }
  for (const el of main.querySelectorAll('[data-filter]')) {
    el.addEventListener('input', () => {
      f[el.dataset.filter] = el.value;
      updateResults();
    });
  }
  $('#reset-filters').onclick = () => {
    for (const key of Object.keys(f)) f[key] = '';
    renderList(kind);
    $('.search input').focus();
  };
  updateResults();
}

function section(title, body) {
  return body ? `<section class="detail-section"><h3>${title}</h3>${body}</section>` : '';
}
function related(kind, items, title = localise('Related ' + plural[kind], '相关' + singular[kind])) {
  if (!items.length) return '';
  const list = items
    .map((item) =>
      kind === 'papers'
        ? paperRow(item, true)
        : `<div class="related-item">${detailLink(kind, item)}
      ${item.status ? badge(item.status) : `<span class="row-meta">${displayDate(item.date) || ''}</span>`}</div>`,
    )
    .join('');
  return section(title + ' · ' + items.length, list);
}
function paperDetails(p) {
  const names = [
    localise('Research question', '研究问题'),
    localise('Input', '输入 · Input'),
    localise('Output', '输出 · Output'),
    localise('Method', '主要方法'),
  ];
  const doi = `https://doi.org/${p.doi}`;
  const linked = (kind) => state[kind].filter((row) => row.paper_ids.includes(p.id));
  return `<h3 class="detail-title">${esc(p.title)}</h3>
    <div class="detail-meta">${esc(p.authors)}</div>
    <div class="detail-meta">${esc(p.venue)} · ${esc(p.publication)}</div>
    <div class="detail-meta sources">
      <a href="${doi}" target="_blank" rel="noopener noreferrer">${localise('DOI', '出版页 · DOI')} ${p.doi} ${icon('external')}</a>
      ${p.pdf ? `<a href="${p.pdf}" target="_blank" rel="noopener noreferrer">${localise('Open PDF', '阅读 PDF')} ${icon('external')}</a>` : ''}
    </div>
    <div class="tags">${badge(p.status)}${tags(p)}${projectTag(p.project_id)}</div>
    <section class="research-brief">
      <div class="brief-heading"><div><span class="brief-eyebrow">${localise('READING NOTES', 'RESEARCH CHEAT SHEET')}</span>
        <h3>${localise('Query overview', '四句话研究小抄')}<span class="brief-local">${localise('Sample', '示例')}</span></h3></div></div>
      <div class="brief-lines">${p.brief
        .map(
          (line, i) => `<div class="brief-line">
        <span class="brief-number">0${i + 1}</span><div><h4>${names[i]}</h4><p>${esc(line)}</p></div>
      </div>`,
        )
        .join('')}</div>
    </section>
    ${section(localise('Example', '举个例子'), `<p class="sample-text">${esc(p.example)}</p>`)}
    ${related('ideas', linked('ideas'), localise('Linked ideas', '关联 Idea'))}
    ${related('knowledge', linked('knowledge'))}
    ${related('logs', linked('logs'), localise('Related log entries', '相关每日记录'))}`;
}
function details(kind, item) {
  if (kind === 'papers') return paperDetails(item);
  const meta =
    kind === 'logs'
      ? logBadge(item.category) + esc(displayDate(item.date))
      : item.status
        ? badge(item.status)
        : '';
  let body = `<div class="tags">${meta}${projectTag(item.project_id)}${tags(item)}</div>
    <h3 class="detail-title">${esc(item.title)}</h3>`;
  const fields = {
    projects: { goal: localise('Research goal', '研究目标') },
    ideas: {
      problem: localise('Research question', '研究问题'),
      related_work: localise('Background', '相关工作'),
      approach: localise('Proposed method', '初步想法'),
      next_step: localise('Next step', '下一步'),
    },
    knowledge: { content: localise('Note', '知识笔记') },
    logs: {
      content: localise('Entry', '记录内容'),
      blockers: localise('Challenges', '遇到的问题'),
      next_step: localise('Next step', '下一步'),
    },
  };
  for (const [key, name] of Object.entries(fields[kind])) {
    if (item[key]) body += section(name, `<p class="sample-text">${esc(item[key])}</p>`);
  }
  if (kind === 'projects') {
    const inProject = (key) => state[key].filter((row) => row.project_id === item.id);
    body += progressHTML(item) + section(localise('Project tasks', '项目任务'), taskList(inProject('tasks')));
    body += related('papers', projectPapers(item.id));
    body += related('ideas', inProject('ideas'), localise('Linked ideas', '关联 Idea'));
    body += related('knowledge', inProject('knowledge'));
    body += related('logs', recent(inProject('logs')), localise('Recent log entries', '最近进展'));
  } else {
    body += related(
      'papers',
      state.papers.filter((p) => item.paper_ids.includes(p.id)),
    );
    if (kind === 'logs') {
      if (item.idea_id)
        body += related('ideas', [find('ideas', item.idea_id)], localise('Linked ideas', '关联 Idea'));
      if (item.knowledge_id) body += related('knowledge', [find('knowledge', item.knowledge_id)]);
    } else {
      const link = kind === 'ideas' ? 'idea_id' : 'knowledge_id';
      body += related(
        'logs',
        state.logs.filter((log) => log[link] === item.id),
        localise('Related log entries', '相关每日记录'),
      );
    }
  }
  return body;
}

// Detail URLs can be opened directly. In-page visits keep the original list and filters.
let currentPage = '';
function renderPage(page) {
  if (page === currentPage) return;
  currentPage = page;
  $('#breadcrumb-title').textContent = labels[page];
  document.querySelectorAll('[data-nav]').forEach((link) => {
    const active = link.dataset.nav === page;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (page === 'overview') renderOverview();
  else if (page === 'charts') renderCharts();
  else renderList(page);
  window.scrollTo(0, 0);
}
function route() {
  const [kind, id] = location.hash.slice(1).split('/');
  const item = id && Object.hasOwn(pageCopy, kind) && find(kind, id);
  const page = Object.hasOwn(labels, kind) ? kind : 'overview';
  const base = history.state?.base;
  renderPage(item && Object.hasOwn(labels, base) ? base : page);
  if (item) {
    $('#detail-heading').textContent = singular[kind] + localise(' details', '详情');
    $('#detail-content').innerHTML = details(kind, item);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $('#dismiss').focus({ preventScroll: true });
  } else if (dialog.open) {
    dialog.close();
  }
  updateLanguageLinks();
  document.title =
    (item ? item.title : labels[page]) + ' · ' + APP_NAME + localise(' · Read-only demo', ' · 只读预览');
}
function closeDetail() {
  const depth = history.state?.depth;
  if (depth) history.go(-depth);
  else {
    history.replaceState(null, '', '#' + currentPage);
    route();
  }
}
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-action^="view:"]');
  if (!link || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  const kind = link.dataset.action.slice(5);
  const depth = (history.state?.depth || 0) + 1;
  history.pushState({ base: currentPage, depth }, '', `#${kind}/${link.dataset.id}`);
  route();
});
$('#dismiss').addEventListener('click', closeDetail);
dialog.addEventListener('cancel', (e) => {
  e.preventDefault();
  closeDetail();
});
dialog.addEventListener('click', (e) => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
    closeDetail();
});
window.addEventListener('hashchange', route);

route();
