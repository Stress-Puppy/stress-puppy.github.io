// The URL controls the language. Keep the current view and unrelated parameters.
const $ = s => document.querySelector(s)
const params = new URLSearchParams(location.search)
const zh = params.get('lang') === 'zh'
const t = (en,cn) => zh ? cn : en
const languageLink = $('.language-switch')
if (zh) {
  document.documentElement.lang = 'zh-CN'
  document.title = '日常账本 · 只读预览'
  $('meta[name="description"]').setAttribute('content','日常账本的只读预览，使用虚构的澳元和人民币收支记录。')
  $('#brand-title').textContent = $('.breadcrumb a').textContent = '日常账本'
  $('.brand-en').textContent = 'MY LEDGER'
  $('#nav').setAttribute('aria-label','账本')
  $('#back-label').textContent = '返回项目'
  $('.sidebar-bottom a').setAttribute('aria-label','返回项目')
  $('.demo-label').firstChild.textContent = '只读预览'
  $('.demo-data').textContent = '虚构数据'
  $('#theme').setAttribute('aria-label','配色')
  const themes = {lilac:'浅紫黄', sky:'天蓝桃', mint:'薄荷橙'}
  for (const option of $('#theme').options) option.textContent = themes[option.value]
  languageLink.textContent = 'English'
  languageLink.lang = 'en'
  languageLink.setAttribute('hreflang','en')
  params.delete('lang')
} else {
  params.set('lang','zh')
}
function updateLanguageLink() {
  const query = params.toString()
  languageLink.setAttribute('href',(query ? '?' + query : location.pathname) + location.hash)
}
updateLanguageLink()
window.addEventListener('hashchange',updateLanguageLink)

// Local graphics and formatting for the static preview.
const paths = {
 home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 list:'M5 3h14v18l-3-2-4 2-4-2-3 2z M9 8h6m-6 4h6m-6 4h3',
 pie:'M10 3a9 9 0 1 0 11 11H10z M14 2v8h8a9 9 0 0 0-8-8z',
 prev:'m15 6-6 6 6 6',
 next:'m9 6 6 6-6 6',
 down:'M5 7l13 12M18 9v10H8',
 up:'M5 18 18 5M8 5h10v10',
 wallet:'M20 9V7H5a2 2 0 1 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15v-5m1-5h-5a2.5 2.5 0 0 0 0 5h5zM16 13.5h.1',
 bars:'M4 20v-7m6 7V4m6 16V9m5 11H2',
 calendar:'M4 5h16v16H4z M8 3v4m8-4v4M4 10h16M8 14h1m3 0h1m3 0h.5M8 17h1m3 0h1',
}
const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+(paths[name] || paths.其他)+'"/></svg>'
const esc = v => String(v??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const englishLabel = label => zh ? '' : ` aria-label="${esc(label)}"`
const pad = n => String(n).padStart(2,'0')
const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December']
const monthName = d => monthNames[Number(d.slice(5,7))-1]
const shortMonth = d => monthName(d).slice(0,3)
const monthStr = m => zh ? m.slice(0,4)+'年'+Number(m.slice(5,7))+'月' : monthName(m)+' '+m.slice(0,4)
const dayLabel = d => zh ? Number(d.slice(5,7))+'月'+Number(d.slice(8))+'日' : Number(d.slice(8))+' '+shortMonth(d)
const entryCount = n => zh ? n+' 笔' : n+(n===1?' transaction':' transactions')
const categoryCount = n => zh ? n+' 类' : n+(n===1?' category':' categories')
const sign = c => c==='AUD'?'A$':'¥'
const number = cents => (Math.abs(cents)/100).toLocaleString('en-AU',{minimumFractionDigits:2, maximumFractionDigits:2})
const money = (cents,cur) => (cents<0?'−':'')+sign(cur)+number(cents)
const sum = rows => rows.reduce((total,r)=>total+r.cents,0)
const tally = rows => {
 const out = rows.filter(r=>r.type==='expense'), inc=rows.filter(r=>r.type==='income')
 return {out:sum(out),inc:sum(inc),net:sum(inc)-sum(out),n:out.length,k:inc.length}
}
// Work in calendar days. UTC arithmetic on ISO dates avoids DST shifts.
const day=86400000
const time=s=>Date.parse(s+'T00:00:00Z')
const iso=t=>new Date(t).toISOString().slice(0,10)
const move=(s,n)=>iso(time(s)+n*day)
function forPeriod(rows,start){
 const end=move(start,14)
 return rows.filter(r=>r.date>=start&&r.date<end)
}
function spanLabel(start,year=false){
 const end=move(start,13)
 const cross=start.slice(0,4)!==end.slice(0,4)
 if(!zh) {
  const sameMonth = start.slice(0,7)===end.slice(0,7)
  const first = sameMonth ? Number(start.slice(8)) : dayLabel(start)
  return first+(cross?' '+start.slice(0,4):'')+(sameMonth?'–':' – ')+dayLabel(end)+(cross||year?' '+end.slice(0,4):'')
 }
 const label=(d,showYear)=>(showYear?d.slice(0,4)+'年':'')+Number(d.slice(5,7))+'月'+Number(d.slice(8))+'日'
 return label(start,cross||year)+' – '+label(end,cross)
}
function shortSpan(start){
 if(!zh) return spanLabel(start)
 const slash=d=>Number(d.slice(5,7))+'/'+Number(d.slice(8))
 return slash(start)+' – '+slash(move(start,13))
}

const categoryLabels = {
 餐饮:'Eating out', 超市:'Groceries', 水果:'Fruit', 房租:'Rent', 药妆店:'Pharmacy',
 咖啡奶茶:'Coffee & tea', 交通:'Transport', 日用:'Household', 娱乐:'Leisure', 学习:'Study',
 其他:'Other', 工资:'Salary', 转入:'Incoming transfers'
}
const categoryName = key => zh ? key : categoryLabels[key]
const byCategory = source => Object.entries(source).map(([k,v])=>[categoryName(k), v])
const picture = (()=>{
// Original ledger illustrations, drawn on a 48 × 48 grid.
const ink='#594959',red='#af4b5a',green='#417960',brown='#905736',blue='#42658b',purple='#71558d'
const p=(d,f='none',s=ink,w=1.8)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
const l=(d,s=ink,w=1.9)=>p(d,'none',s,w)
const r=(x,y,w,h,r,f,s=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}"/>`
const dot=(x,y,r,f,s='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}"/>`
const turn=(a,body)=>`<g transform="rotate(${a} 24 24)">${body}</g>`
const shine=(x,y,c='#ffbe41')=>p(`M${x} ${y-5}q.7 4.3 4.5 5-3.8.7-4.5 5-.7-4.3-4.5-5 3.8-.7 4.5-5`,c,'none')
const glint=d=>l(d,'#fffaf0',2.7)
const coin=(x,y)=>dot(x,y,8.4,'#ffda6d','#bc7b35')+l(`M${x+2} ${y-3}c-5-2-6 3-2 3s3 5-2 3m2-8v1m0 8v1`,'#a96b30',1.8)
const art=Object.fromEntries(byCategory({
 餐饮:
  l('M23 20 39 4M28 21l15-11',brown,2.5)+r(16,34,16,8,3,'#f9c095',brown)
  +p('M6 23Q4 11 13 13q3-7 11-2 8-3 11 4 8 0 7 8Z','#fffaf0',brown)
  +dot(24,17,6,'#ffc955','#dd8638')+l('M11 17l3 1m22 0-2 1',green,2.7)
  +p('M4 21h40q-2 17-20 17T4 21Z','#ff9c87','#a45548')+l('M6 26h36','#fff2ce',3)+glint('M12 30l3 2'),
 超市:
  turn(-22,r(12,4,9,23,4.5,'#ffcd7e',brown)+l('M12 9h4m-4 5h4',brown))
  +p('M23 23V11q0-7 5-3 2-8 7-3 2 2 0 6 9-1 5 5l-8 9Z','#8dce87',green)
  +dot(23,16,7,'#ff8582',red)+l('M23 11l-2-5',brown)
  +p('M6 19h36l-4 19q0 3-4 3H14q-4 0-4-3Z','#96dace',green)
  +r(3,18,42,6,3,'#ceefe2',green)+l('M16 29l1 7m7-7v7m8-7-1 7',green,2.6),
 水果:
  turn(12,p('M15 12Q4 12 7 24q3 11 14 18 3 2 6 0 12-8 14-20 1-11-11-10Z','#ff8184',red)
  +p('M24 12Q18 5 11 7l6 6-8 4q8 2 13-1l3 6 2-7q5 3 12 0l-8-3 5-6q-8-1-12 6Z','#89c979',green)
  +l('M23 11q-1-5 2-8',green,2.6)+glint('M12 22v3')
  +l('M18 22v2m13-4v2m-7 5v2m9-2-1 2m-14 0 1 2m6 3v2','#ffedab',2.5)),
 房租:
  r(31,7,6,15,1.5,'#f59684','#945043')+r(9,18,30,24,3,'#ffdf9c',brown)
  +p('M4 22 22 6q2-2 4 0l18 16-4 5L24 13 8 27Z','#fb8a7d','#a3564f')
  +p('M19 42V31a5 5 0 0 1 10 0v11Z','#bd7959',brown)+dot(25.5,35,1.2,'#fff4b7')
  +dot(24,20.5,3,'#fffaf0','#b16c44')+l('M12 30v6','#fff9ea',2.5),
 药妆店:
  r(7,14,34,28,3,'#fff0de',green)
  +r(11,25,13,17,2,'#a6dbd0',green)+glint('M15 29v6')
  +r(27,24,11,13,2,'#fce6ef','#b57982')
  +p('M31 26h3v3h3v3h-3v3h-3v-3h-3v-3h3Z','#e57284','none')
  +p('M4 15 9 6h30l5 9v2q-4 7-10 1-5 6-10 0-5 6-10 0-6 6-10-1Z','#a0e0cf',green)
  +p('M15 7h6l-1 9q-2 5-6 1Zm12 0h6l1 10q-4 4-6-1Z','#fff7de','none')
  +l('M4 15h40',green,1.5)+shine(41,7,'#f6bb39'),
 咖啡奶茶:
  l('M25 16 30 3h6','#ae6a69',4)+p('M9 16h30l-4 23q-1 4-4 4H17q-4 0-4-4Z','#edbf86',brown)
  +p('M10 16q1-10 14-10t14 10Z','#fff7dd',brown)+r(6,14,36,6,3,'#ffaaa9','#a55850')
  +glint('M15 23l1 6')+[[18,36],[23,31],[25,38],[30,34],[29,26]].map(([x,y])=>dot(x,y,2.5,'#77503f')).join(''),
 交通:
  l('M16 4h16m-13 0-4 5m14-5 4 5M16 36l-6 8m22-8 6 8M13 41h22',blue,2.6)
  +r(8,8,32,29,7,'#88beec',blue)+r(12,12,24,12,3,'#f0faff',blue)
  +l('M24 13v10',blue)+dot(16,30,3,'#ffe67f',blue)+dot(32,30,3,'#ffe67f',blue),
 日用:
  p('M18 5h20l3 6H31l-5 6h-9l-2-9Z','#89d5d6','#447d8c')
  +l('M33 11l3 8','#447d8c',2.6)+r(16,14,12,6,1.5,'#faf5dc','#477589')
  +p('M17 20h10l-1 5 6 8q3 10-5 10H13q-9 0-4-11Z','#9acdf0',blue)
  +glint('M16 28l-3 6')+shine(22,34,'#fff4cc')+dot(39,29,3,'#c9f2f2',blue)+dot(35,36,2,'#bce3f2',blue),
 娱乐:
  p('M9 23Q1 15 10 11q-1-8 9-5 5-6 10 0 8-4 9 6 9 4 2 11Z','#ffdf8f','#aa733e')
  +dot(19,12,4,'#fff5cc')+dot(32,14,3,'#fff5cc')
  +p('M7 19h34l-5 23H12Z','#ff868a',red)
  +p('M13 20h5l2 21h-4zm10 0h4l-1 21h-4zm9 0h5l-4 21h-4Z','#fff7e8','none')
  +r(5,17,38,5,2,'#ffe7d7',red),
 学习:
  r(8,26,34,15,3,'#8ecfbd',green)+p('M41 30H15q-6 4 0 7h26Z','#fff7da',green,1.2)
  +turn(-9,r(6,10,34,15,3,'#f6a9b1',red)+p('M7 14h26q6 4 0 7H7Z','#fff8da',red,1.2)
  +p('M13 14h7v14l-3-3-4 3Z','#fcd26d','#ab773b',1.25)),
 其他:
  p('M5 15q0-4 4-4h9l5 5h15q4 0 4 4v16q0 5-4 5H9q-4 0-4-5Z','#d6c4ed',purple)
  +r(5,18,38,23,5,'#e3d5f8',purple)
  +[16,24,32].map(x=>dot(x,30,2.2,purple)).join(''),
 工资:
  turn(-10,r(7,9,29,18,2,'#b1e1bb',green)+dot(21,17,5,'#6cb289'))
  +r(5,16,37,25,5,'#f3ae70',brown)+r(26,23,18,11,4,'#ffdb91',brown)+dot(32,28.5,2,brown)+coin(33,12),
 转入:
  r(6,12,36,28,5,'#95d8c4',green)+r(10,18,28,4,1,'#f9ffdf','none')
  +p('M26 5h8v17h7L30 34 19 22h7Z','#ffdf74','#9d703c')+l('M12 33h5','#fff',2.6),
}))
function picture(name){
 const shape=Object.hasOwn(art,name)?art[name]:art[categoryName('其他')]
 return `<svg class="cat-art" aria-hidden="true" viewBox="0 0 48 48" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">${shape}</svg>`
}

return picture
})()
const palette=new Map(byCategory({
 餐饮:'#87d5bc',
 超市:'#f9dc70',
 水果:'#ff928b',
 药妆店:'#f6a8bb',
 咖啡奶茶:'#dda688',
 交通:'#78cbdd',
 日用:'#c6dba2',
 娱乐:'#e290a4',
 学习:'#94affa',
 其他:'#afaac5',
 房租:'#b59af5',
}))
const tau=2*Math.PI
const point=(radius,angle)=>[170+radius*Math.sin(angle),170-radius*Math.cos(angle)]
const pct=f=>f<.0005?'<0.1%':(f*100).toFixed(1)+'%'

const sizeClass=text=>text.length>15?'extra-long':text.length>11?'long-amount':''
function sector(g,index,only){
 const {start,end,share,color,key}=g
 const big=share>.5?1:0
 const d=`M${point(161,start)} A161,161 0 ${big} 1 ${point(161,end)} L${point(96,end)} A96,96 0 ${big} 0 ${point(96,start)} Z`
 const shape=only?'<circle cx="170" cy="170" r="128.5" stroke-width="65" stroke="currentColor" fill="none"/>':
  `<path d="${d}" fill="currentColor" stroke="var(--paper)" stroke-width="${Math.min(3,share*tau*32)}" stroke-linejoin="round"/>`
 const [x,y]=point(128.5,(start+end)/2)
 const hasName=share>=.11&&key.length<=4
 const label=share>=.076?`<text x="${x}" y="${y}" text-anchor="middle" class="ring-label">
  ${hasName?`<tspan x="${x}" dy="-4">${esc(key)}</tspan>`:''}<tspan x="${x}" dy="${hasName?19:5}">${pct(share)}</tspan></text>`:''
 return `<g class="sector" data-piece="${index}" data-do="drill" data-field="category" data-val="${esc(key)}" style="color:${color}">${shape}${label}</g>`
}
function groupExpenses(rows){
 const groups=new Map(),total=sum(rows)
 for(const r of rows){
  const key=r.category||categoryName('其他')
  if(!groups.has(key))groups.set(key,{key,count:0,amount:0})
  const group=groups.get(key)
  group.count++
  group.amount+=r.cents
 }
 const data=[...groups.values()].sort((a,b)=>b.amount-a.amount)
 let used=0
 for(const [i,g] of data.entries()){
  g.share=g.amount/total
  g.start=tau*used/total
  used+=g.amount
  g.end=tau*used/total
  g.color=palette.get(g.key)||`hsl(${i*137.5%360} 61% 75%)`
 }
 return {data,total}
}
function spendingChart(rows,currency,periodLabel, recent=""){
 if(!rows.length)return `<section class="panel stats-empty"><div class="panel-title"><h2>${icon('pie')}${t('Variable spending by category','日常支出分类')}</h2></div><div class="center">${zh?'还没有'+(currency==='AUD'?'澳元':'人民币')+'日常支出':'No variable expenses in '+currency+' for this period.'}</div></section>`
 const {data,total}=groupExpenses(rows)
 const fmt=n=>money(n,currency)
 const legend=data.map((g,i)=>`<button class="slice chart-row" style="--swatch:${g.color}" data-do="drill"${englishLabel(`${g.key}, ${entryCount(g.count)}, ${fmt(g.amount)}, ${pct(g.share)} of variable spending. View transactions`)} data-piece="${i}" data-val="${esc(g.key)}" data-field="category" data-amount="${fmt(g.amount)}" data-detail="${entryCount(g.count)} · ${esc(pct(g.share))}">
   <span class="slice-label"><i></i>${picture(g.key)}<span>${esc(g.key)}</span></span>
   <span class="row-count">${zh?entryCount(g.count):g.count}</span>
   <span class="bar"><span class="fill" style="width:${g.share*100}%"></span></span>
   <span class="pct">${esc(pct(g.share))}</span><b>${fmt(g.amount)}</b>
  </button>`).join('')
 return `<div class="columns stats-grid ${recent?"overview":""}">${recent}
  <section class="panel chart-list"><div class="panel-title"><h2>${icon('list')}${t('Variable spending by category','日常支出分类')}</h2><span class="chart-period">${categoryCount(data.length)} · ${entryCount(rows.length)}</span></div>
   <div class="breakdown">${legend}</div>
  </section>
  <section class="panel pie-card"><div class="panel-title"><h2>${icon('pie')}${t('Spending breakdown','日常支出占比')}</h2><span class="chart-period">${periodLabel}</span></div>
   <div class="ring-wrap">
    <svg viewBox="0 0 340 340" class="spending-ring" aria-hidden="true">${data.map((g,i)=>sector(g,i,data.length===1)).join('')}</svg>
    <div class="ring-center" data-amount="${fmt(total)}" data-detail="${entryCount(rows.length)}">
     <span>${t('Excludes fixed costs','日常支出')}</span><strong class="${sizeClass(fmt(total))}">${fmt(total)}</strong><small>${entryCount(rows.length)}</small>
    </div>
   </div>
  </section>
 </div>`
}

// Each SVG wedge has an equivalent, keyboard-accessible button in the list.
function bindSpendingChart(main){
 const focusPiece=(grid,item)=>{
  const id=item?.dataset.piece??''
  if((grid.dataset.active??'')===id)return
  grid.dataset.active=id
  for(const el of grid.querySelectorAll('[data-piece]'))el.classList.toggle('lit',el.dataset.piece===id)
  const center=grid.querySelector('.ring-center')
  const info=item?grid.querySelector(`.chart-row[data-piece="${id}"]`).dataset:center.dataset
  center.querySelector('span').textContent=info.val||t('Excludes fixed costs','日常支出')
  const value=center.querySelector('strong')
  value.className=sizeClass(info.amount)
  value.textContent=info.amount
  center.querySelector('small').textContent=info.detail
 }
 for(const event of ['pointerover','focusin','pointerout','focusout']){
  main.addEventListener(event,e=>{
   const grid=e.target.closest('.stats-grid')
   if(!grid)return
   const to=event.endsWith('out')?e.relatedTarget:e.target
   focusPiece(grid,grid.contains(to)?to?.closest?.('[data-piece]'):null)
  })
 }
}

// Fictional samples only. Each currency has its own ledger, in cents.
const months = Array.from({length:6}, (_, i) => '2025-'+pad(i+1))
const cycles = Array.from({length:12}, (_, i) => move('2025-06-17', (i-11)*14))
const samples = [
  [1, t('Windchime Market','风铃超市'), '超市', 6325, 15680],
  [2, t('Bluebridge Buses','蓝桥巴士'), '交通', 465, 360],
  [4, t('Sea Salt Books','海盐书社'), '学习', 2210, 6890],
  [5, t('Camellia Pharmacy','山茶小铺'), '药妆店', 4450, 12860],
  [7, t('Almond Café','杏仁咖啡'), '咖啡奶茶', 620, 2350],
  [8, t('Illustration commission','插画约稿'), '转入', 28500, 68000, 'income'],
  [9, t('Butter Bistro','奶油小馆'), '餐饮', 3250, 9570],
  [11, t('Sunny Fruit Stall','晴天果摊'), '水果', 1590, 4750],
  [12, t('Bubble Film Club','泡泡影社'), '娱乐', 2490, 5580],
  [13, t('Bluebridge Buses','蓝桥巴士'), '交通', 565, 480],
  [14, t('Meadow Market','田野鲜市'), '超市', 4180, 12700],
  [15, t('Island Bakery','小岛面包房'), '餐饮', 1660, 3500],
  [16, t('Berry Market','莓果集市'), '水果', 1260, 3180],
  [17, t('Hazel Tea Room','榛子茶室'), '咖啡奶茶', 690, 2150],
  [18, t('Monthly salary','月薪'), '工资', 324000, 912000, 'income', true],
  [19, t('Apartment rent','公寓租金'), '房租', 128000, 326000, 'expense', true],
  [20, t('Paper Boat Stationery','纸船文具'), '学习', 1870, 5360],
  [21, t('Citrus Home','橘子百货'), '日用', 2860, 8630],
  [22, t('Quay Light Rail','渡口轻轨'), '交通', 735, 550],
  [23, t('Postcard design','明信片稿费'), '转入', 17400, 49000, 'income'],
  [24, t('Starlight Cinema','星屿影院'), '娱乐', 2140, 4650],
  [25, t('Spruce Pharmacy','云杉药妆'), '药妆店', 5280, 15480],
  [26, t('Lime Kitchen','青柠餐厅'), '餐饮', 3970, 11660],
  [27, t('Sunset Fruit Market','日落果铺'), '水果', 1480, 4320],
  [28, t('Lilybell Market','铃兰超市'), '超市', 7260, 23680],
  [29, t('Little Bear Café','小熊咖啡'), '咖啡奶茶', 730, 2280],
  [30, t('Pine Nut Kitchen','松子厨房'), '餐饮', 2650, 7230]
]
function exampleData(currency) {
  return months.flatMap((month, i) => samples.flatMap(([d,title,category,aud,cny,type='expense',fixed=false]) => {
    if (month==='2025-02' && d>28) return []
    const base = currency==='AUD' ? aud : cny
    const factor = fixed ? 100 : 77 + ((i+3)*(d+7)*13 + d*d) % 47
    return [{date:month+'-'+pad(d),title,category:categoryName(category),cents:Math.round(base*factor/100),type,fixed}]
  })).reverse()
}
const examples = {AUD:exampleData('AUD'), CNY:exampleData('CNY')}
const pages = {home:['home',t('Overview','收支概览')], records:['list',t('Transactions','收支明细')], stats:['pie',t('Trends','收支统计')]}
const main = $('#main')
const view = {currency:'AUD', twoWeeks:false, index:months.length-1, hideFixed:false, category:'', type:''}
const periods = () => view.twoWeeks ? cycles : months
const label = period => view.twoWeeks ? spanLabel(period,!zh) : monthStr(period)
const fmt = amount => money(amount,view.currency)
function entries(period) {
  const all = examples[view.currency]
  return view.twoWeeks ? forPeriod(all,period) : all.filter(item=>item.date.startsWith(period))
}
const daily = rows => rows.filter(item=>!item.fixed)
function toolbar(){
  const {currency,twoWeeks,index,hideFixed} = view
  const items=periods()
  const fixedHelp='Hide fixed income and expenses from transactions and totals. Charts always exclude them.'
  const segment=(name,title,active,description)=>`<button data-do="${name}"${description?englishLabel(description):''} aria-pressed="${active}">${title}</button>`
  return `<div class="toolbar period-tools ${twoWeeks?'cycle-tools':''}">
    <div role="group" class="currency-switch stats-range" aria-label="${t('Group transactions by month or fortnight','时间范围')}">
      ${segment('monthlyStats',t('Monthly','按月'),!twoWeeks)}${segment('fortnight',t('Fortnightly','按两周'),twoWeeks)}
    </div>
    <div class="period">
      <button class="icon-button" data-do="prev" aria-label="${t(twoWeeks?'Previous fortnight':'Previous month','上一期')}" ${index===0?'disabled':''}>${icon('prev')}</button>
      <label class="date-title">${label(items[index])}${icon('calendar')}
        <select id="period" aria-label="${t(twoWeeks?'Select a fortnight':'Select a month','选择日期')}">${items.map((s,i)=>`<option value="${i}" ${i===index?'selected':''}>${label(s)}</option>`).join('')}</select>
      </label>
      <button class="icon-button" data-do="next" aria-label="${t(twoWeeks?'Next fortnight':'Next month','下一期')}" ${index===items.length-1?'disabled':''}>${icon('next')}</button>
    </div>
    <div role="group" class="currency-switch money-switch" aria-label="${t('Ledger currency','币种')}">
      ${segment('AUD',t('AUD<span> A$</span>','澳元<span> AUD</span>'),currency==='AUD','AUD, Australian dollars')}${segment('CNY',t('CNY<span> ¥</span>','人民币<span> CNY</span>'),currency==='CNY','CNY, Chinese yuan')}
    </div>
    <button class="fixed-switch" role="switch" data-do="toggleFixed" aria-checked="${hideFixed}"${zh?'':' aria-description="'+fixedHelp+'" title="'+fixedHelp+'"'}><span></span>${t('Hide fixed items','隐藏固定收支')}</button>
  </div>`
}
function row(item) {
  const {category,title,date,type,fixed,cents}=item
  return `<div class="entry">
    <span class="tile">${picture(category)}</span>
    <span class="desc"><strong>${esc(title)}${fixed?'<span class="fixed-tag">'+t('Fixed','固定')+'</span>':''}</strong><small>${esc(category)}</small></span>
    <time class="date" datetime="${date}"${englishLabel(dayLabel(date)+' '+date.slice(0,4))}>${dayLabel(date)}</time>
    <span class="amount ${type}">${zh?'':'<span class="sr-only">'+(type==='income'?'Income ':'Expense ')+'</span>'}${type==='income'?'+':'−'}${fmt(cents)}</span>
  </div>`
}
function chart(rows,recent=''){
  const expenses=daily(rows).filter(item=>item.type==='expense')
  const current=periods()[view.index]
  return spendingChart(expenses,view.currency,view.twoWeeks?shortSpan(current):monthStr(current),recent)
}
function home(rows) {
  const {out,inc,net}=tally(rows)
  const recent=`<section class="panel recent">
    <div class="panel-title"><h2>${icon('list')}${t('Latest transactions','最近收支')}</h2><a class="text-button" href="#records"${englishLabel('View all transactions')}>${t('View all','查看全部')} ${icon('next')}</a></div>
    ${rows.slice(0,5).map(row).join('')}</section>`
  return `<section class="banner">
    <div class="totals"><div class="main-stat"><span class="expense-label">${view.twoWeeks?t('Fortnightly spending','本期支出'):t('Monthly spending','本月支出')}</span>
      <div class="big-money"><span>${sign(view.currency)}</span>${number(out)}</div></div>
      <div class="substats"><div><span>${icon('down')}${t('Income','收入')}</span><strong>${fmt(inc)}</strong></div>
      <div><span>${icon('wallet')}${t('Net cash flow','结余')}</span><strong>${fmt(net)}</strong></div></div>
    </div><img class="art" src="illustration.svg" alt="">
  </section>` + chart(rows,recent)
}
function summary(rows) {
  const {inc,out,net}=tally(rows)
  return `<section class="fortnight-summary">
    <div class="cycle-inc"><span>${icon('down')}${t('Income','收入')}</span><strong>${fmt(inc)}</strong></div>
    <div class="cycle-out"><span>${icon('up')}${t('Expenses','支出')}</span><strong>${fmt(out)}</strong></div>
    <div class="cycle-net"><span>${icon('wallet')}${t('Net cash flow','结余')}</span><strong>${fmt(net)}</strong></div>
  </section>`
}
function records(rows){
  const byType=rows.filter(item=>!view.type||item.type===view.type)
  const categories=[...new Set(byType.map(item=>item.category))]
  if(!categories.includes(view.category)) view.category=''
  const filtered=byType.filter(item=>!view.category||item.category===view.category)
  const option=(value,title,chosen)=>`<option value="${esc(value)}" ${value===chosen?'selected':''}>${esc(title)}</option>`
  return summary(filtered)+`<section class="panel recent">
    <div class="panel-title"><h2>${icon('list')}${t('Transactions','收支明细')}</h2><span class="chart-period">${entryCount(filtered.length)}</span></div>
    <div class="record-options">
      <select id="type" aria-label="${t('Transaction type','收支类型')}"><option value="">${t('All types','全部收支')}</option>${option('expense',t('Expenses','支出'),view.type)}${option('income',t('Income','收入'),view.type)}</select>
      <select id="category" aria-label="${t('Category','分类')}"><option value="">${t('All categories','全部分类')}</option>${categories.map(name=>option(name,name,view.category)).join('')}</select>
      ${view.type||view.category?`<button class="text-button" data-do="clear"${englishLabel('Clear filters for type and category')}>${t('Clear filters','清除筛选')}</button>`:''}
    </div>
    <div id="results">${filtered.map(row).join('')}</div></section>`
}
function stats(rows) {
  const offset=Math.min(Math.max(0,view.index-3),periods().length-6)
  const trend=periods().slice(offset,offset+6).map(s=>({s,...tally(daily(entries(s)))}))
  const peak=Math.max(1,...trend.flatMap(item=>[item.out,item.inc]))
  return summary(rows)+`<section class="panel trends ${view.twoWeeks?'cycle-trends':''}">
    <div class="panel-title"><h2>${icon('bars')}${t('Variable income and expenses','日常收支')}</h2><span class="legend"><i></i>${t('Expenses','支出')}<i></i>${t('Income','收入')}</span></div>
    <div class="six">${trend.map(({s,out,inc},i)=>`<button data-do="trend" data-val="${offset+i}"
      class="one-month ${offset+i===view.index?'selected':''}" aria-pressed="${offset+i===view.index}"
      aria-label="${label(s)}${t(', variable expenses ','，支出')}${fmt(out)}${t(', variable income ','，收入')}${fmt(inc)}">
      <span class="vbars"><i style="height:${100*out/peak}%"></i><i style="height:${100*inc/peak}%"></i></span>
      <span>${view.twoWeeks?shortSpan(s):zh?Number(s.slice(-2))+'月':shortMonth(s)}</span><b>${fmt(out)}</b><b class="income">${fmt(inc)}</b>
    </button>`).join('')}</div></section>`+chart(rows)
}
const pageKey=()=>Object.hasOwn(pages,location.hash.slice(1)) ? location.hash.slice(1) : 'home'
function render() {
  const page=pageKey()
  const all=entries(periods()[view.index])
  const rows=view.hideFixed?daily(all):all
  $('#nav').innerHTML=Object.entries(pages).map(([key,[glyph,title]])=>`<a class="nav-item ${page===key?'active':''}"
    href="#${key}" ${page===key?'aria-current="page"':''}>${icon(glyph)}${title}${key==='records'?' <span class="nav-count">'+rows.length+'</span>':''}</a>`).join('')
  $('#crumb').textContent=pages[page][1]
  main.innerHTML=toolbar()+({home,records,stats})[page](rows)
}
$('#theme').addEventListener('change',e=>document.documentElement.dataset.theme=e.target.value)
main.addEventListener('change',e=>{
  const {id,value}=e.target
  if(id==='period') view.index=Number(value)
  if(id==='type'){view.type=value;view.category=''}
  if(id==='category') view.category=value
  render()
  $('#'+id)?.focus({preventScroll:true})
})
main.addEventListener('click',e=>{
  const target=e.target.closest('[data-do]')
  if(!target) return
  const action=target.dataset.do
  const value=target.dataset.val
  if(action==='drill'){
    view.category=value
    view.type='expense'
    location.hash='records'
    return
  }
  if(action==='monthlyStats'||action==='fortnight'){
    const old=periods()[view.index]
    view.twoWeeks=action==='fortnight'
    view.index=periods().findLastIndex(s=>s.slice(0,7)<=old.slice(0,7))
    if(old.length===10 && view.twoWeeks) view.index=cycles.indexOf(old)
  }
  if(action==='AUD'||action==='CNY') view.currency=action
  if(action==='toggleFixed') view.hideFixed=!view.hideFixed
  if(action==='clear'){view.category='';view.type=''}
  if(action==='prev') view.index--
  if(action==='next') view.index++
  if(action==='trend') view.index=Number(value)
  render()
  if(e.detail===0) main.querySelector(`[data-do="${action}"]${value?'[data-val="'+value+'"]':''}`)?.focus({preventScroll:true})
})
window.addEventListener('hashchange',()=>{
  if(pageKey()!=='records'){ view.type=''; view.category='' }
  render()
  window.scrollTo(0,0)
})
bindSpendingChart(main)
render()
