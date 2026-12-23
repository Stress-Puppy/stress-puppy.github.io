'use strict';

// Only these display preferences change while a visitor explores the sample.
const renderCharts = (() => {
  let days = 30,
    projectId = '',
    metric = 'papers';
  const labels = {
    papers: localise('Papers read', '读完论文'),
    logs: localise('Log entries', '每日记录'),
    ideas: localise('New ideas', '新增 Idea'),
  };
  const units = { papers: '篇', logs: '条', ideas: '个' };
  const describeCount = (metric, n) => {
    if (chinese) return `${labels[metric]} ${n} ${units[metric]}`;
    if (metric === 'papers') return countText(n, 'paper') + ' read';
    if (metric === 'logs') return countText(n, 'log entry', 'log entries');
    return countText(n, 'new idea');
  };

  function series() {
    // The demo is a dated snapshot. Keep its day boundaries independent of the visitor's timezone.
    const last = Date.parse(demoToday + 'T00:00:00Z');
    const daily = Array.from({ length: days }, (_, index) => ({
      date: new Date(last - (days - index - 1) * 86400000).toISOString().slice(0, 10),
      papers: 0,
      logs: 0,
      ideas: 0,
    }));
    const byDate = new Map(daily.map((day) => [day.date, day]));
    const increment = (date, key) => {
      const day = byDate.get(date);
      if (day) day[key]++;
    };
    const papers = projectId ? projectPapers(projectId) : state.papers;
    for (const paper of papers) {
      if (paper.status === statusNames.read) increment(paper.read_date, 'papers');
    }
    for (const log of state.logs) {
      if (!projectId || log.project_id === projectId) increment(log.date, 'logs');
    }
    for (const idea of state.ideas) {
      if (!projectId || idea.project_id === projectId) increment(idea.created_at.slice(0, 10), 'ideas');
    }
    return daily;
  }

  function bars(daily) {
    const max = Math.max(1, ...daily.map((day) => day[metric]));
    const left = 40,
      right = 978,
      top = 20,
      bottom = 212;
    const step = (right - left) / days;
    const y = (value) => bottom - ((bottom - top) * value) / max;
    const ticks = [...new Set([0, Math.ceil(max / 2), max])];
    return `<div class="bar-chart-scroll">
      <svg class="bar-chart" viewBox="0 0 1000 245" role="group" aria-label="${localise(`${labels[metric]} by day. Use the left and right arrow keys to explore.`, `每日${labels[metric]}柱状图，使用左右方向键查看各天`)}">
        ${ticks
          .map(
            (value) => `
          <line x1="${left}" y1="${y(value)}" x2="${right}" y2="${y(value)}" stroke="var(--line)" stroke-dasharray="3 4"/>
          <text x="23" y="${y(value) + 4}" text-anchor="end" class="chart-axis">${value}</text>`,
          )
          .join('')}
        ${daily
          .map((day, index) => {
            const x = left + index * step;
            const count = day[metric];
            const label = `${displayDate(day.date)} · ${describeCount(metric, count)}`;
            const height = Math.max(2, bottom - y(count));
            const tick = index % Math.ceil(days / 5) === 0 || index === days - 1;
            return `<g class="chart-bar" role="button" tabindex="${index === days - 1 ? 0 : -1}" data-chart-day="${day.date}" aria-label="${label}">
            <title>${label}</title>
            <rect x="${x}" y="${top}" width="${step}" height="${bottom - top}" fill="transparent"/>
            <rect x="${x + step * 0.16}" y="${bottom - height}" width="${step * 0.68}" height="${height}" rx="2" fill="${count ? 'var(--chart-' + metric + ')' : 'var(--tone-line)'}"/>
            ${tick ? `<text x="${x + step / 2}" y="237" text-anchor="middle" class="chart-axis">${localise(day.date.slice(8) + '/' + day.date.slice(5, 7), day.date.slice(5).replace('-', '/'))}</text>` : ''}
          </g>`;
          })
          .join('')}
      </svg>
    </div>`;
  }

  function heatmap(daily) {
    return `<div class="activity-grid" role="group" aria-label="${localise('Daily research activity. Use the arrow keys to explore.', '每日研究活动，使用方向键查看各天')}">
        ${daily
          .map((day, index) => {
            const total = day.papers + day.logs + day.ideas;
            const level = total < 2 ? total : total < 4 ? 2 : 3;
            return `<button type="button" class="activity-cell level-${level}" tabindex="${index === days - 1 ? 0 : -1}" data-heat-day="${day.date}" aria-label="${localise(`${displayDate(day.date)}, ${describeCount('papers', day.papers)}, ${describeCount('logs', day.logs)}, ${describeCount('ideas', day.ideas)}`, `${day.date}，读完 ${day.papers} 篇论文，${day.logs} 条记录，${day.ideas} 个新 Idea`)}"></button>`;
          })
          .join('')}
      </div>
      <div class="activity-legend"><span>${localise('Less', '少')}</span><i class="level-0"></i><i class="level-1"></i><i class="level-2"></i><i class="level-3"></i><span>${localise('More', '多')}</span></div>
      <p id="heat-detail" class="chart-selected" aria-live="polite">${localise('Hover over or select a square to see that day’s activity.', '悬停或点击日期方格查看详情。')}</p>`;
  }

  // Each chart takes one tab stop even in the 90-day view.
  function bindDays(selector, output, columns) {
    const cells = Array.from($('#main').querySelectorAll(selector));
    let current = cells.at(-1);
    cells.forEach((cell, index) => {
      const describe = () => {
        output.textContent = cell.getAttribute('aria-label');
      };
      cell.addEventListener('pointerenter', describe);
      cell.addEventListener('click', describe);
      cell.addEventListener('focus', () => {
        current.setAttribute('tabindex', '-1');
        current = cell;
        current.setAttribute('tabindex', '0');
        describe();
      });
      cell.addEventListener('keydown', (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const targets = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: cells.length - 1 };
        if (columns) {
          targets.ArrowUp = index - columns;
          targets.ArrowDown = index + columns;
        }
        if (Object.hasOwn(targets, event.key)) {
          event.preventDefault();
          cells[targets[event.key]]?.focus();
        } else if (!columns && (event.key === ' ' || event.key === 'Enter')) {
          event.preventDefault();
          describe();
        }
      });
    });
  }

  function render() {
    const daily = series();
    const tasks = state.tasks.filter((task) => !projectId || task.project_id === projectId);
    const projects = state.projects.filter((item) => !projectId || item.id === projectId);
    const total = (key) => daily.reduce((sum, day) => sum + day[key], 0);
    const active = daily.filter((day) => day.papers || day.logs || day.ideas).length;
    const main = $('#main');
    main.innerHTML =
      head(
        localise('Progress', '进度图表'),
        'RESEARCH INSIGHTS',
        localise('Explore reading, log entries and new ideas by project.', '工厂有在好好运行吗'),
      ) +
      `
      <div class="toolbar">
        <div class="segmented" role="group" aria-label="${localise('Date range', '统计时间范围')}">
          ${[30, 90].map((range) => `<button type="button" data-chart-range="${range}" class="${days === range ? 'active' : ''}" aria-pressed="${days === range}">${localise(`Last ${range} days`, `近 ${range} 天`)}</button>`).join('')}
        </div>
        <select id="chart-project" aria-label="${localise('Filter charts by project', '图表项目筛选')}">
          <option value="">${localise('All projects', '全部项目')}</option>
          ${state.projects.map((item) => `<option value="${esc(item.id)}" ${item.id === projectId ? 'selected' : ''}>${esc(item.title)}</option>`).join('')}
        </select>
        <span class="result-count">${displayDate(daily[0].date)}${localise(' – ', ' — ')}${displayDate(demoToday)}</span>
      </div>
      <section class="stats">
        ${stat(localise('Papers read', '本期读完论文'), total('papers'), localise('By completion date', '按论文的阅读日期统计'), 'book')}
        ${stat(localise('Days with entries', '本期记录天数'), daily.filter((day) => day.logs).length, localise('One or more entries', '同一天多条记录计为一天'), 'calendar')}
        ${stat(localise('New ideas', '本期新增 Idea'), total('ideas'), localise('By creation date', '按创建日期统计'), 'bulb')}
        ${stat(localise('Tasks completed', '目前完成的任务'), tasks.filter((task) => task.done).length, localise(countText(tasks.length, 'task') + ' · All dates', `共 ${tasks.length} 项任务 · 不限时间`), 'check')}
      </section>
      <section class="panel chart-panel">
        <div class="panel-head">
          <h2>${localise('Daily trends', '阅读与记录趋势')}</h2>
          <div class="segmented small" role="group" aria-label="${localise('Chart metric', '趋势指标')}">
            ${Object.entries(labels)
              .map(
                ([key, name]) =>
                  `<button type="button" data-chart-metric="${key}" class="${metric === key ? 'active' : ''}" aria-pressed="${metric === key}">${name}</button>`,
              )
              .join('')}
          </div>
        </div>
        <div class="chart-body">
          ${bars(daily)}
          <div class="chart-selected" id="chart-selected" aria-live="polite">${localise('Hover over or select a bar to see the daily count.', '悬停或点击柱状图，查看当天数量。')}</div>
        </div>
      </section>
      <div class="insights-grid">
        <section class="panel">
          <div class="panel-head"><h2>${localise('Research activity', '研究活动')}</h2><span class="small muted">${localise(countText(active, 'active day'), `${active} 个活跃日`)}</span></div>
          <div class="panel-body">
            ${heatmap(daily)}
            <p class="chart-footnote">${localise('An active day has at least one finished paper, new idea or log entry. Darker squares indicate more activity.', '当天有读完论文、新增 Idea 或每日记录即计为活跃。')}</p>
          </div>
        </section>
        <section class="panel">
          <div class="panel-head"><h2>${localise('Project tasks', '项目任务完成情况')}</h2><span class="small muted">${localise('All dates', '当前状态')}</span></div>
          <div class="panel-body">
            ${projects
              .map(
                (
                  item,
                ) => `<button type="button" class="project-progress-link" data-action="view:projects" data-id="${esc(item.id)}">
              <div class="progress-project-title"><span>${esc(item.title)}</span>${badge(item.status)}</div>
              ${progressHTML(item)}
            </button>`,
              )
              .join('')}
          </div>
        </section>
      </div>
      <p class="chart-footnote">${localise('Only papers marked as read with a recorded completion date count towards the reading total. Task progress includes all tasks as of 22 December 2026, regardless of the date range.', '阅读统计仅包含“已读”且填写阅读日期的论文。任务完成比例按演示截止日统计。')}</p>`;

    $('#chart-project').addEventListener('change', (event) => {
      projectId = event.target.value;
      render();
      $('#chart-project').focus({ preventScroll: true });
    });
    for (const button of main.querySelectorAll('[data-chart-range], [data-chart-metric]')) {
      button.addEventListener('click', () => {
        const { chartRange, chartMetric } = button.dataset;
        if (chartRange) days = Number(chartRange);
        if (chartMetric) metric = chartMetric;
        render();
        main
          .querySelector(chartRange ? '[data-chart-range].active' : '[data-chart-metric].active')
          .focus({ preventScroll: true });
      });
    }
    bindDays('[data-chart-day]', $('#chart-selected'));
    bindDays('[data-heat-day]', $('#heat-detail'), 15);
  }
  return render;
})();
