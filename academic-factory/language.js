'use strict';

// Language lives in the URL, so bookmarked pages and detail links keep their language.
const chinese = new URLSearchParams(location.search).get('lang') === 'zh';
const localise = (en, zh) => (chinese ? zh : en);
const countText = (count, one, many = one + 's') => count + ' ' + (count === 1 ? one : many);

// Format display text only. Filters, chart keys and date comparisons use the original ISO dates.
const dateFormat = new Intl.DateTimeFormat('en-AU', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const displayDate = (date) => (chinese || !date ? date : dateFormat.format(new Date(date)));
const logMonth = (date) => (chinese ? date.slice(0, 7) : displayDate(date).replace(/^\d+ /, ''));

document.documentElement.lang = localise('en', 'zh-CN');
if (chinese) {
  for (const node of document.querySelectorAll('[data-zh]')) node.textContent = node.dataset.zh;
  for (const attr of ['aria-label', 'title', 'content']) {
    const source = 'data-zh-' + attr;
    for (const node of document.querySelectorAll('[' + source + ']')) {
      node.setAttribute(attr, node.getAttribute(source));
    }
  }
}

function updateLanguageLinks() {
  const params = new URLSearchParams(location.search);
  if (chinese) params.delete('lang');
  else params.set('lang', 'zh');
  const query = params.toString();
  const next = localise('zh-CN', 'en');
  for (const link of document.querySelectorAll('.language-switch')) {
    link.textContent = localise('中文', 'English');
    link.setAttribute('lang', next);
    link.setAttribute('hreflang', next);
    link.setAttribute('href', location.pathname + (query ? '?' + query : '') + location.hash);
  }
}

// Data, filters, badges and charts all use the same translated status names.
const statusNames = {
  unread: localise('To read', '待读'),
  reading: localise('Reading', '在读'),
  read: localise('Read', '已读'),
  planning: localise('Planning', '构思中'),
  active: localise('In progress', '进行中'),
  paused: localise('On hold', '暂缓'),
  done: localise('Completed', '已完成'),
  draft: localise('Draft', '草稿'),
  spark: localise('Early idea', '灵感'),
  untested: localise('To test', '待验证'),
  testing: localise('In testing', '验证中'),
  adopted: localise('In use', '已采纳'),
  shelved: localise('Shelved', '已搁置'),
};
const logTypes = {
  progress: localise('Progress', '日常进展'),
  idea: localise('New idea', '新 Idea'),
  note: localise('New note', '新知识'),
  discussion: localise('Discussion', '讨论结果'),
};
