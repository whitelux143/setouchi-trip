/* ============================================================
   app.js — 動きの部分（ふだんは直さなくて大丈夫です）
   日程や施設を直すときは data.js を開いてください
   ============================================================ */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function safe(fn) { try { return fn(); } catch (e) { console.error(e); } }

/* ---------- 端末内への保存（他のアプリと混ざらない名前にする） ---------- */
const KEY = 'setouchi-trip-2027';
const state = Object.assign(
  { tab: 'home', day: 0, filter: 'すべて', checks: {}, done: {}, udon: '', islands: [], booking: {}, sim: '' },
  safe(() => JSON.parse(localStorage.getItem(KEY))) || {});
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 保存できない環境でも動かす */ } };

/* ---------- 日本時間（端末の設定に関係なくAsia/Tokyo） ---------- */
function nowJST() {                       // 戻り値 { date:'2027-01-25', time:'14:05' }
  if (state.sim) { const [date, time] = state.sim.split('T'); return { date, time }; }
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}
const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00Z') - Date.parse(a + 'T00:00Z')) / 864e5);
const toMin = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
const toTime = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const phase = () => { const { date } = nowJST(); return date < TRIP.start ? 'before' : date > TRIP.end ? 'after' : 'during'; };

/* ---------- リンク ---------- */
const enc = encodeURIComponent;
const mapURL = q => `https://www.google.com/maps/search/?api=1&query=${enc(q)}`;
const goURL = (q, mode = 'driving', from = '') => `https://www.google.com/maps/dir/?api=1${from ? '&origin=' + enc(from) : ''}&destination=${enc(q)}&travelmode=${mode}`;
const findURL = q => `https://www.google.com/search?q=${enc(q)}`;
const link = (url, text, cls = '') => `<a class="btn ${cls}" href="${url}" target="_blank" rel="noopener">${text}</a>`;
const place = p => p !== '@udon' ? p : (udon() ? SPOTS[udon().spot].map : '');
const udon = () => UDON.find(u => u.id === state.udon);
const src = id => `<a href="${SOURCES[id].url}" target="_blank" rel="noopener">${SOURCES[id].name}</a>`;
const tag = t => `<span class="tag ${t}">${t}</span>`;
const spotBtn = (id, t) => `<button class="btn" data-spot="${id}">${t}</button>`;

/* ============================================================
   ホーム
   ============================================================ */
const HERO = `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7d9b5"/><stop offset="1" stop-color="#fbeedb"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc0c8"/><stop offset="1" stop-color="#0f5a6b"/></linearGradient></defs>
<rect width="400" height="320" fill="url(#sky)"/><circle cx="318" cy="150" r="23" fill="#ee8a4a"/>
<path d="M0 192c40-26 70-30 110-8 30-24 66-34 104-6 40-22 84-26 186 6v30H0z" fill="#a9cdd0"/>
<rect y="200" width="400" height="120" fill="url(#sea)"/>
<path d="M-10 214c22-36 60-46 92-26 18 10 28 18 40 26z" fill="#3f7f6c"/><path d="M40 184c18 0 60 16 82 30H60z" fill="#2f6657"/>
<path d="M262 216c20-34 48-42 78-30 30-8 52 6 70 30z" fill="#4b8b74"/><path d="M340 186c30-4 52 8 70 30h-50z" fill="#356f5d"/>
<g fill="none" stroke="#f6f3ea" stroke-width="3"><path d="M96 204h190" stroke-width="5"/><path d="M146 160v58M236 160v58" stroke-width="5"/><path d="M96 200q34-6 50-38 45 66 90 0 16 32 50 38"/><path d="M161 178v24M176 189v13M191 193v9M206 189v13M221 178v24" stroke-width="1.500"/></g>
<path d="M0 320v-44c50-20 96-16 150 6 60 22 150 24 250-6v44z" fill="#123f4b"/>
<g fill="#c8452e"><path d="M40 246h58l3-7H37z"/><path d="M46 246h6v44h-6zM86 246h6v44h-6zM44 256h50v5H44z"/></g>
<g stroke="#d9eef0" stroke-width="2" stroke-linecap="round" opacity=".7"><path d="M150 238h34M214 252h46M300 236h28M178 268h26"/></g></svg>`;

function nextItem() {                     // 時計だけで「済み」にはしない。済みは本人が押したときだけ
  const n = nowJST(), day = DAYS.find(d => d.date === n.date);
  if (!day) return null;
  const rest = day.items.filter(i => !state.done[i.id] && i.time >= n.time);
  const cur = day.items.filter(i => i.time <= n.time).pop();
  return { day, now: n, cur, next: rest[0] };
}
function moveLine(it) { return it.move || it.stay || ''; }

function nextCard() {
  const ph = phase(), n = nowJST();
  if (ph === 'before') {
    const d = DAYS[0], i = d.items[0];
    return `<div class="card next orange"><p>出発まで</p><p class="big">あと${daysBetween(n.date, TRIP.start)}日</p>
      <p><b>${d.md}（${d.wd}）${i.time} ${i.title}</b><br><span class="sub">${moveLine(i)}</span></p>
      <div class="btns"><button class="btn main" data-day="1">1日目の旅程を見る</button><button class="btn" data-tab="check">出発前の確認</button></div></div>`;
  }
  if (ph === 'after') return `<div class="card next"><h2>旅行の日程は終わりました</h2><p>4日間の旅程は、このあとも見られます。</p></div>`;
  const { day, cur, next } = nextItem();
  const h = HOTELS.find(x => x.spot === day.hotel);
  const it = next, late = it ? toMin(it.time) - toMin(n.time) : 0;
  const pk = it && it.park, sp = it && it.spot;
  return `<div class="card next ${day.color}"><p><b>${day.n}日目・${day.md}（${day.wd}）</b> <span class="sub">いま ${n.time}</span></p>
    ${it ? `<p>次の予定</p><p class="big">${it.timeLabel || it.time}</p><h2>${it.title} ${tag(it.type)}</h2>
      <p>予定まで約${late >= 60 ? Math.floor(late / 60) + '時間' : ''}${late % 60}分${it.move ? '<br>' + it.move : ''}</p>
      ${it.note ? `<p class="note ${it.type === '運休' ? 'stop' : ''}">${it.note}</p>` : ''}
      <div class="btns">${it.from ? routeBtn(it, 'main') : sp && it.type !== '運休' ? link(goURL(SPOTS[sp].map, day.n === 2 ? 'walking' : 'driving'), 'ここへ向かう', 'main') : ''}
      ${pk ? spotBtn(pk, '駐車場を見る') : ''}</div>`
      : `<h2>今日の予定時刻はすべて過ぎました</h2>`}
    ${cur && cur !== it ? `<p class="sub">いまの時間帯の計画：${cur.time} ${cur.title}</p>` : ''}
    <div class="btns"><button class="btn" data-day="${day.n}">今日の旅程</button>${h ? `<button class="btn" data-tab="stay">今夜の宿</button>` : ''}</div></div>`;
}

function renderHome() {
  const left = CHECKS[0].items.filter(c => !state.checks[c.id]).length;
  $('#tab-home').innerHTML = `<div class="hero">${HERO}<div><h1>瀬戸内ぐるっと<br>ドライブ旅</h1><p>${TRIP.label}<br>${TRIP.nights}</p></div></div>
  <div class="wrap">${nextCard()}
    <div><h2 style="margin-bottom:8px">先に知っておくこと</h2>
      ${ALERTS.map(a => `<button class="alert ${a.level}" data-day="${a.day}"><b>${a.title}</b><span>${a.text}</span></button>`).join('')}
      <button class="alert" data-tab="check"><b>営業・予約の確認が残り${left}件</b><span>宿の予約、当日の営業、駐車場など</span></button></div>
    <div class="card"><h2>4日間の予定</h2>${DAYS.map(d => `<button class="dayrow ${d.color}" data-day="${d.n}"><i>${d.n}日目<br>${d.md} ${d.wd}</i><b>${d.title}</b></button>`).join('')}</div>
    <div class="card"><details><summary>この旅について</summary><p>${TRIP.about}</p><p class="sub">${TRIP.distance}時刻は計画上の目安で、交通・天候・営業状況で変わります。宿は予定の記載で、予約完了を意味しません。</p></details>
      <details><summary>高速道路料金の考え方</summary><ul>${TOLL.map(t => `<li>${t}</li>`).join('')}</ul><p class="sub">参照：${src('etc')}（${CHECKED}確認）</p></details>
      <details><summary>電波がないとき</summary><p>一度開けば、旅程・宿・チェックは圏外でも見られます。地図、経路、公式サイト、最新の営業情報には通信が必要です。</p></details>
      <details ${state.sim ? 'open' : ''}><summary>旅行中の表示を試す</summary><p class="sub">日時を仮に変えて、ホームの見え方を確認できます。</p>
        <label for="sim">表示する日時</label><select id="sim">${[['', '実際の日時'], ['2027-01-25T13:30', '1日目 13:30'], ['2027-01-26T12:30', '2日目 12:30'], ['2027-01-27T15:20', '3日目 15:20'], ['2027-01-28T08:00', '4日目 8:00'], ['2027-01-29T09:00', '旅行のあと']].map(([v, t]) => `<option value="${v}" ${v === state.sim ? 'selected' : ''}>${t}</option>`).join('')}</select></details></div>
    ${state.sim ? '<p class="note">仮の日時で表示しています。「旅行中の表示を試す」で実際の日時に戻せます。</p>' : ''}
  </div>`;
}

/* ============================================================
   旅程
   ============================================================ */
function routeBtn(it, cls = '') {
  const from = place(it.from), to = place(it.to);
  if (!from || !to) return '<p class="sub">うどん店を選ぶと、経路ボタンが使えます。</p>';
  return link(goURL(to, it.mode, from), it.mode === 'walking' ? '徒歩の経路を開く' : '車の経路を開く', cls);
}
function islandResult() {                 // 選んだ島から、到着の見込みを概算
  const sum = ISLANDS.filter(i => state.islands.includes(i.id)).reduce((s, i) => s + i.min, 0);
  const at = toMin(ISLAND_BASE.start) + ISLAND_BASE.driveMin + ISLAND_BASE.restMin + sum;
  const over = at - toMin(ISLAND_BASE.goal);
  if (!sum) return '<p class="sub">選ぶと、道後への到着見込みを概算します。</p>';
  return `<p class="note ${over > 30 ? 'stop' : ''}">道後への到着見込みは${toTime(at)}頃（概算）。${over > 0 ? `16:00の目標より約${over}分遅れます。立ち寄り先を減らすか、滞在を短くしてください。` : '16:00の目標内ですが、渋滞や混雑で変わります。'}</p>`;
}
function chooser(kind) {
  if (kind === 'udon') return `${UDON.map(u => `<label class="pick"><input type="radio" name="udon" value="${u.id}" ${state.udon === u.id ? 'checked' : ''}><span><b>${u.name}</b><span>${u.text}</span></span></label>`).join('')}
    ${udon() ? spotCard(udon().spot, true) : '<p class="note">まだ選んでいません。1店を選んでください。</p>'}`;
  return `${ISLANDS.map(i => `<label class="pick"><input type="checkbox" name="island" value="${i.id}" ${state.islands.includes(i.id) ? 'checked' : ''}><span><b>${i.name}</b><span>${i.text}<br>立ち寄ると約${i.min}分（概算）</span></span></label>`).join('')}
    ${islandResult()}<div class="btns">${ISLANDS.filter(i => state.islands.includes(i.id)).map(i => spotBtn(i.spot, i.name + 'の地図')).join('')}</div>`;
}
function itemHTML(it) {
  const u = it.choose === 'udon' && udon();
  const s = it.spot && SPOTS[it.spot];
  return `<li id="${it.id}" class="${state.done[it.id] ? 'done' : ''}"><div class="when"><b>${it.timeLabel || it.time}</b>${tag(it.type)}${state.done[it.id] ? '<span class="tag">済み</span>' : ''}</div>
    <div class="card"><h3>${u ? '讃岐うどん：' + u.name : it.title}</h3>
      ${moveLine(it) ? `<p><b>${moveLine(it)}</b></p>` : ''}<p>${it.text}</p>
      ${it.note ? `<p class="note ${it.type === '運休' ? 'stop' : ''}">${it.note}</p>` : ''}
      ${it.choose ? chooser(it.choose) : ''}
      <div class="btns">${it.from ? routeBtn(it, 'main') : ''}${it.park ? spotBtn(it.park, '駐車場') : ''}${s ? spotBtn(it.spot, '施設の詳細') : ''}
      <button class="btn" data-done="${it.id}" aria-pressed="${!!state.done[it.id]}">${state.done[it.id] ? '済みを取り消す' : '済みにする'}</button></div></div></li>`;
}
function renderPlan() {
  const n = nowJST(), d = DAYS[(state.day || (DAYS.find(x => x.date === n.date) || DAYS[0]).n) - 1];
  $('#tab-plan').innerHTML = `<div class="days">${DAYS.map(x => `<button class="${x.color}" data-day="${x.n}" aria-pressed="${x === d}">${x.n}日目<small>${x.md} ${x.wd}</small></button>`).join('')}</div>
  <div class="wrap ${d.color}" style="padding-top:6px"><div class="dayhead"><h2>${d.title}</h2><p>${d.feasibility}</p></div>
    <ol class="line">${d.items.map(itemHTML).join('')}</ol>
    ${d.hotel ? `<div class="card"><h3>宿泊：${SPOTS[d.hotel].name}</h3><button class="btn" data-tab="stay">宿の情報を見る</button></div>` : ''}
    ${d.alts.length ? `<div class="card"><details><summary>変更案（原案とは別です）</summary><ul>${d.alts.map(a => `<li>${a}</li>`).join('')}</ul></details></div>` : ''}
    <p class="sub">時刻と所要時間は目安です。「概算」はこのしおりで見積もった値で、公式の数字ではありません。出発前に地図アプリで確認してください。</p></div>`;
}

/* ============================================================
   スポット・地図
   ============================================================ */
function spotCard(id, inner) {
  const s = SPOTS[id], srcs = [...new Set(s.ok.map(o => o[1]))], d = DAYS[s.day - 1];
  return `<article class="card ${d.color}" ${inner ? '' : `id="spot-${id}"`}><div class="when"><span class="tag">${s.kind}</span><span class="sub">${d.n}日目 ${d.md}（${d.wd}）</span>${s.closed ? `<span class="tag 運休">${s.closed}</span>` : ''}</div>
    <h3>${s.name}</h3>
    ${s.ok.length ? `<ul class="facts">${s.ok.map(o => `<li>${o[0]}</li>`).join('')}</ul>` : ''}
    ${s.todo.length ? `<p class="note">要確認：${s.todo.join('／')}</p>` : ''}
    <div class="btns">${s.closed || s.search ? '' : link(goURL(s.map, d.n === 2 && s.kind !== '駐車場' ? 'walking' : 'driving'), 'ここへ向かう', 'main')}${link(mapURL(s.map), s.search ? '周辺の駐車場を検索' : '地図を開く')}
      ${s.site ? link(s.site, '公式サイト') : s.find ? link(findURL(s.find), '公式情報を検索') : ''}${s.park && !inner ? spotBtn(s.park, '駐車場') : ''}</div>
    ${srcs.length ? `<p class="sub">参照（${CHECKED}確認）：${srcs.map(src).join('、')}</p>` : ''}</article>`;
}
function renderSpots() {
  const kinds = ['すべて', '観光', '食事', '駐車場'];
  const ids = Object.keys(SPOTS).filter(id => state.filter === 'すべて' || SPOTS[id].kind === state.filter);
  $('#tab-spots').innerHTML = `<div class="wrap" style="padding-top:calc(env(safe-area-inset-top,0px) + 20px)"><h1 style="font-size:26px">スポット・地図</h1><p class="sub">地図と公式サイトには通信が必要です。「ここへ向かう」は現在地から案内します。</p>
    <div class="filter">${kinds.map(k => `<button data-filter="${k}" aria-pressed="${k === state.filter}">${k}</button>`).join('')}</div>${ids.map(id => spotCard(id)).join('')}</div>`;
}

/* ============================================================
   宿泊・確認
   ============================================================ */
function renderStay() {
  $('#tab-stay').innerHTML = `<div class="wrap" style="padding-top:calc(env(safe-area-inset-top,0px) + 20px)"><h1 style="font-size:26px">宿泊</h1>${HOTELS.map(h => { const s = SPOTS[h.spot]; return `<article class="card ${DAYS[h.day - 1].color}"><p><b style="color:var(--c)">${h.dates}</b></p><h2>${s.name}</h2>
    <dl>${h.rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>
    <label for="bk-${h.spot}">予約状況</label><select id="bk-${h.spot}" data-booking="${h.spot}">${['未確認', '予約済みを確認した', '変更・取消あり'].map(v => `<option ${v === (state.booking[h.spot] || '未確認') ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <div class="btns">${link(goURL(s.map), 'ここへ向かう', 'main')}${link(s.site, '公式サイト')}${spotBtn(s.park, '駐車場')}</div>
    <p class="sub">参照（${CHECKED}確認）：${src(h.spot)}</p></article>`; }).join('')}
    <p class="sub">予約番号や氏名はこのアプリに保存しません。予約メールや予約サイトの画面を手元に残してください。</p></div>`;
}
function renderCheck() {
  $('#tab-check').innerHTML = `<div class="wrap" style="padding-top:calc(env(safe-area-inset-top,0px) + 20px)"><h1 style="font-size:26px">確認・持ち物</h1><p class="sub">チェックはこの端末だけに保存され、ほかの端末とは同期しません。</p>
    ${CHECKS.map(g => `<div class="card"><h2>${g.group} <span class="sub">${g.items.filter(i => state.checks[i.id]).length}/${g.items.length}</span></h2><ul class="checks">${g.items.map(i => `<li><label for="${i.id}"><input type="checkbox" id="${i.id}" data-check="${i.id}" ${state.checks[i.id] ? 'checked' : ''}><span>${i.text}</span></label>${i.spot ? spotBtn(i.spot, '情報') : i.go ? `<button class="btn" data-tab="${i.go}">情報</button>` : i.url ? link(i.url, '公式') : ''}</li>`).join('')}</ul></div>`).join('')}
    <button class="btn danger" id="resetAll">チェックをすべて外す</button></div>`;
}

/* ============================================================
   画面の切り替え・操作
   ============================================================ */
const RENDER = { home: renderHome, plan: renderPlan, spots: renderSpots, stay: renderStay, check: renderCheck };
function draw() { safe(RENDER[state.tab]); }
function show(tab, top = true) {
  state.tab = tab; save(); draw();
  $$('.panel').forEach(p => p.hidden = p.id !== 'tab-' + tab);
  $$('.tabbar button').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (top) scrollTo(0, 0);
}
function redraw() { const y = scrollY; draw(); scrollTo(0, y); }   // 位置を保ったまま描き直す

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.day) { state.day = +d.day; show('plan'); }
  else if (d.spot) { state.filter = 'すべて'; show('spots'); const el = $('#spot-' + d.spot); if (el) scrollTo(0, el.getBoundingClientRect().top + scrollY - 60); }
  else if (d.tab) { if (d.tab === 'plan') state.day = 0; show(d.tab); }
  else if (d.filter) { state.filter = d.filter; save(); redraw(); }
  else if (d.done) { state.done[d.done] = !state.done[d.done]; save(); redraw(); }
  else if (b.id === 'resetAll') $('#resetDialog').showModal();
  else if (b.id === 'resetNo') $('#resetDialog').close();
  else if (b.id === 'resetYes') { state.checks = {}; save(); $('#resetDialog').close(); redraw(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.check) state.checks[t.dataset.check] = t.checked;
  else if (t.name === 'udon') state.udon = t.value;
  else if (t.name === 'island') state.islands = $$('[name=island]:checked').map(x => x.value);
  else if (t.dataset.booking) state.booking[t.dataset.booking] = t.value;
  else if (t.id === 'sim') state.sim = t.value;
  else return;
  save(); redraw();
});

/* ---------- 起動 ---------- */
if (!RENDER[state.tab]) state.tab = 'home';
show(state.tab, false);
const net = () => $('#offline').hidden = navigator.onLine !== false;
addEventListener('online', net); addEventListener('offline', net); net();
// 外部サイトから戻ったときと1分ごとに、時刻だけ新しくする
const wake = () => { if (!document.hidden && state.tab === 'home') redraw(); };
document.addEventListener('visibilitychange', wake); setInterval(wake, 60000);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
