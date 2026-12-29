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
  { tab: 'home', day: 0, filter: 'すべて', checks: {}, act: {}, simAct: {}, udon: '', islands: [], booking: {}, sim: '' },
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
const isToday = d => d.date === nowJST().date;

/* ---------- 実際の時刻の記録とズレ（本人が押したときだけ記録する） ---------- */
const acts = () => state.sim ? state.simAct : state.act;      // 仮の日時で試すときは別に保存
function diffMin(it) {                    // 実際 − 予定（分）。記録がなければ null
  const t = acts()[it.id]; if (!t) return null;
  const d = toMin(t) - toMin(it.time); return d < -720 ? d + 1440 : d;
}
const span = m => m >= 60 ? `${Math.floor(m / 60)}時間${m % 60 ? m % 60 + '分' : ''}` : `${m}分`;
const diffText = d => Math.abs(d) < 5 ? 'ほぼ予定どおり' : d > 0 ? `${span(d)}遅れ` : `${span(-d)}早い`;
const diffCls = d => d >= 30 ? 'late2' : d >= 5 ? 'late' : 'ok';
function delay(day) {                     // 今日のズレ。next=次の予定, d=ズレ（分）, over=予定時刻を過ぎた分
  const n = nowJST(), its = day.items.filter(i => i.type !== '運休');
  const li = its.reduce((k, i, x) => diffMin(i) !== null ? x : k, -1);
  if (li < 0) return { none: true, next: its.find(i => i.time >= n.time), d: 0, over: 0, base: 0, its, n };
  const next = its[li + 1], base = diffMin(its[li]), over = next ? toMin(n.time) - toMin(next.time) : 0;
  return { last: its[li], next, base, over, d: Math.max(base, over), its, n };
}
const eta = (it, d) => toTime((toMin(it.time) + Math.max(0, d)) % 1440).padStart(5, '0');
const recWord = it => it.from ? 'いま出発した' : 'いま着いた';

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

function moveLine(it) { return it.move || it.stay || ''; }

const SIMS = [['', '実際の日時', {}],
  ['2027-01-25T13:40', '1日目：予定どおり', { d1a: '07:02' }],
  ['2027-01-25T14:35', '1日目：25分遅れで到着', { d1a: '07:10', d1b: '14:25' }],
  ['2027-01-27T15:20', '3日目：島に40分遅れで着いた', { d3a: '09:20', d3b: '11:40' }],
  ['2027-01-28T12:45', '4日目：香川の出発が遅い', { d4a: '08:30', d4b: '10:55' }],
  ['2027-01-29T09:00', '旅行のあと', {}]];
function nextCard() {
  const ph = phase(), n = nowJST();
  if (ph === 'before') {
    const d = DAYS[0], i = d.items[0];
    return `<div class="card next orange"><p>出発まで</p><p class="big">あと${daysBetween(n.date, TRIP.start)}日</p>
      <p><b>${d.md}（${d.wd}）${i.time} ${i.title}</b><br><span class="sub">${moveLine(i)}</span></p>
      <div class="btns"><button class="btn main" data-day="1">1日目の旅程を見る</button><button class="btn" data-tab="check">出発前の確認</button></div></div>`;
  }
  if (ph === 'after') return `<div class="card next"><h2>旅行の日程は終わりました</h2><p>4日間の旅程は、このあとも見られます。</p></div>`;
  const day = DAYS.find(isToday), z = delay(day), it = z.next;
  const h = HOTELS.find(x => x.spot === day.hotel), sp = it && it.spot;
  const rest = it ? z.its.slice(z.its.indexOf(it)) : [];
  const shift = !z.none && z.d >= 5;
  const img = it && (it.img || (SPOTS[sp] || {}).img || (it.choose === 'udon' ? (udon() ? SPOTS[udon().spot].img : 'udon') : it.choose ? 'bridge' : ''));
  return `<div class="card now ${day.color}"><p class="nowhead"><b>${day.n}日目 ${day.md}（${day.wd}）</b><span>いま <b>${n.time}</b></span></p>
    <div class="status ${z.none ? '' : diffCls(z.d)}"><span>予定との差</span><b>${z.none ? 'まだ記録なし' : diffText(z.d)}</b>
      <span>${z.none ? '出発・到着のときに下のボタンを押すと、差が出ます。' : z.over > z.base && z.over >= 5 ? `「${it.title}」の予定を${span(z.over)}過ぎ、まだ記録がありません。` : `「${z.last.title}」は予定${z.last.time}、実際${acts()[z.last.id]}。`}</span></div>
    ${it ? `<div class="nextbox">${scene(img, it.title)}
      <p class="sub">次の予定</p><h2>${it.title}</h2>
      <div class="times"><p><span>予定</span><b>${it.time}</b></p>${shift ? `<i>→</i><p class="${diffCls(z.d)}"><span>見込み</span><b>${eta(it, z.d)}</b></p>` : ''}</div>
      ${it.move ? `<p>${it.move}</p>` : ''}${it.note ? `<p class="note">${it.note}</p>` : ''}
      <button class="btn main wide" data-rec="${it.id}">${recWord(it)}（${n.time}で記録）</button>
      <div class="btns">${it.from ? routeBtn(it) : sp ? link(goURL(SPOTS[sp].map, day.n === 2 ? 'walking' : 'driving'), 'ここへ向かう') : ''}${it.park ? spotBtn(it.park, '駐車場') : ''}</div></div>` : '<h2>今日の予定はここまでです</h2>'}
    ${shift && it && z.d >= 15 ? `<p class="note"><b>戻すなら：</b>${day.catchup}</p>` : ''}
    ${rest.length > 1 ? `<table class="etas"><caption>このあとの予定${shift ? 'と見込み' : ''}</caption><tbody>${rest.slice(1).map(r => `<tr><td>${r.time}</td>${shift ? `<td class="${diffCls(z.d)}">${eta(r, z.d)}</td>` : ''}<th>${r.title}</th></tr>`).join('')}</tbody></table>${shift ? '<p class="sub">見込みは、いまの遅れをそのまま後ろへずらした時刻です。渋滞の予測ではありません。</p>' : ''}` : ''}
    <div class="btns"><button class="btn" data-day="${day.n}">今日の旅程と地図</button>${h ? `<button class="btn" data-tab="stay">今夜の宿</button>` : ''}</div></div>`;
}

function renderHome() {
  const left = CHECKS[0].items.filter(c => !state.checks[c.id]).length;
  $('#tab-home').innerHTML = `<div class="hero">${HERO}<div><h1>瀬戸内ぐるっと<br>ドライブ旅</h1><p>${TRIP.label}<br>${TRIP.nights}</p></div></div>
  <div class="wrap">${state.sim ? '<div class="note">仮の日時で表示中です。<button class="btn" id="simOff">実際の日時に戻す</button></div>' : ''}${nextCard()}
    <div><h2 style="margin-bottom:8px">先に知っておくこと</h2>
      ${ALERTS.map(a => `<button class="alert ${a.level}" data-day="${a.day}"><b>${a.title}</b><span>${a.text}</span></button>`).join('')}
      <button class="alert" data-tab="check"><b>営業・予約の確認が残り${left}件</b><span>宿の予約、当日の営業、駐車場など</span></button></div>
    ${dayMaps(0)}
    <div class="card"><h2>4日間の予定</h2>${DAYS.map(d => `<button class="dayrow ${d.color}" data-day="${d.n}"><i>${d.n}日目<br>${d.md} ${d.wd}</i><b>${d.title}</b></button>`).join('')}</div>
    <div class="card"><details><summary>この旅について</summary><p>${TRIP.about}</p><p class="sub">${TRIP.distance}時刻は計画上の目安で、交通・天候・営業状況で変わります。宿は予定の記載で、予約完了を意味しません。</p></details>
      <details><summary>高速道路料金の考え方</summary><ul>${TOLL.map(t => `<li>${t}</li>`).join('')}</ul><p class="sub">参照：${src('etc')}（${CHECKED}確認）</p></details>
      <details><summary>電波がないとき</summary><p>一度開けば、旅程・宿・チェックは圏外でも見られます。地図、経路、公式サイト、最新の営業情報には通信が必要です。</p></details>
      <details ${state.sim ? 'open' : ''}><summary>旅行中の表示を試す</summary><p class="sub">日時を仮に変えて、予定とのズレの見え方を確認できます。ここで押した記録は、本番の記録と混ざりません。</p>
        <label for="sim">表示する日時</label><select id="sim">${SIMS.map((s, i) => `<option value="${i}" ${s[0] === state.sim ? 'selected' : ''}>${s[1]}</option>`).join('')}</select></details></div>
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
function recorder(it, day) {              // 旅行日が来たら出る「実際の時刻」の欄
  if (day.date > nowJST().date || it.type === '運休') return '';
  if (diffMin(it) === null) return `<button class="btn main wide" data-rec="${it.id}">${recWord(it)}</button>`;
  return `<div class="rec"><label for="t-${it.id}">実際の時刻</label><input type="time" id="t-${it.id}" data-time="${it.id}" value="${acts()[it.id]}"><button class="btn" data-unrec="${it.id}">消す</button></div>`;
}
function itemHTML(it, day, z) {
  const u = it.choose === 'udon' && udon(), s = it.spot && SPOTS[it.spot], d = diffMin(it);
  const late = z && z.next && !z.none && z.d >= 5 && z.its.indexOf(it) >= z.its.indexOf(z.next);
  const img = it.img || (s || {}).img || (u ? SPOTS[u.spot].img : it.choose === 'udon' ? 'udon' : '');
  return `<li id="${it.id}" class="${d !== null ? 'done' : ''}"><div class="when"><b>${it.timeLabel || it.time}</b>${tag(it.type)}
      ${d !== null ? `<span class="chip ${diffCls(d)}">実際 ${acts()[it.id]}・${diffText(d)}</span>` : late ? `<span class="chip ${diffCls(z.d)}">見込み ${eta(it, z.d)}</span>` : ''}</div>
    <div class="card">${scene(img, it.title)}<h3>${u ? '讃岐うどん：' + u.name : it.title}</h3>
      ${moveLine(it) ? `<p><b>${moveLine(it)}</b></p>` : ''}<p>${it.text}</p>
      ${it.note ? `<p class="note ${it.type === '運休' ? 'stop' : ''}">${it.note}</p>` : ''}
      ${it.choose ? chooser(it.choose) : ''}${recorder(it, day)}
      <div class="btns">${it.from ? routeBtn(it) : ''}${it.park ? spotBtn(it.park, '駐車場') : ''}${s ? spotBtn(it.spot, 'くわしく') : ''}</div></div></li>`;
}

/* ---------- 地図（maps.js の形と経路を絵にする） ---------- */
function dayMaps(n) {
  return `<div class="maps">${DAYMAPS[n].map(m => {
    const G = GEO[m.map], xy = ([lon, lat]) => [+((lon - G.l) * GEO.c * G.k).toFixed(1), +((G.t - lat) * G.k).toFixed(1)];
    const lines = m.lines.map(([r, c, dash]) => { const p = ROUTES[r].map(xy).join(' '); return `<polyline class="case" points="${p}"/><polyline class="route ${c}" points="${p}" ${dash ? 'stroke-dasharray="2 9"' : ''}/>`; }).join('');
    const pins = m.pins.filter(p => p.if === undefined || p.if === state.udon).map(p => {
      const [x, y] = xy(p.at), it = p.id && DAYS[n - 1].items.find(i => i.id === p.id), pick = p.opt && !state.islands.includes(p.opt);
      const more = p.opt ? (pick ? '候補' : '寄る') : it && !p.off ? it.time : '';
      return `<g class="pin ${p.off ? 'off' : ''} ${pick ? 'opt' : ''} ${it && diffMin(it) !== null ? 'did' : ''}" ${it ? `data-jump="${p.id}" role="button" tabindex="0" aria-label="${p.t}の予定へ"` : ''}><circle cx="${x}" cy="${y}" r="20" fill="transparent"/><circle class="dot" cx="${x}" cy="${y}" r="7"/><text x="${x + p.dx}" y="${y + p.dy}" text-anchor="${p.a}">${p.t}${more ? ` <tspan>${more}</tspan>` : ''}</text></g>`;
    }).join('');
    const J = GEO.jp, jx = v => (v - J.l) * GEO.c * J.k, jy = v => (J.t - v) * J.k;
    const jp = m.japan ? `<g transform="translate(6 6)"><rect class="jbox" x="-2" y="-2" width="78" height="${J.h + 4}" rx="6"/><path class="jland" d="${J.land[0]}"/><rect class="jhere" x="${jx(131.75)}" y="${jy(35.95)}" width="${jx(137.25) - jx(131.75)}" height="${jy(33.25) - jy(35.95)}"/></g>` : '';
    return `<figure class="map"><figcaption>${m.name}</figcaption><svg viewBox="0 0 360 ${G.h}" role="group" aria-label="${m.name}の地図"><rect class="water" width="360" height="${G.h}"/>${G.land.map(p => `<path class="land" d="${p}"/>`).join('')}<path class="water" d="${G.lake}"/>${lines}${jp}${pins}</svg>
      ${n ? '' : '<p class="key"><span class="orange">1・2日目</span><span class="aqua">3日目</span><span class="green">4日目</span></p>'}</figure>`; }).join('')}
    <p class="sub">線と目印はおおよその位置です。運転には「車の経路を開く」を使ってください。海岸線は国土地理院「地球地図日本」を加工して作成。</p></div>`;
}
function renderPlan() {
  const n = nowJST(), d = DAYS[(state.day || (DAYS.find(x => x.date === n.date) || DAYS[0]).n) - 1];
  $('#tab-plan').innerHTML = `<div class="days">${DAYS.map(x => `<button class="${x.color}" data-day="${x.n}" aria-pressed="${x === d}">${x.n}日目<small>${x.md} ${x.wd}</small></button>`).join('')}</div>
  <div class="wrap ${d.color}" style="padding-top:6px"><div class="dayhead"><h2>${d.title}</h2></div>${dayMaps(d.n)}<p class="note">${d.feasibility}</p>
    <ol class="line">${d.items.map(i => itemHTML(i, d, isToday(d) ? delay(d) : null)).join('')}</ol>
    ${d.hotel ? `<div class="card"><h3>宿泊：${SPOTS[d.hotel].name}</h3><button class="btn" data-tab="stay">宿の情報を見る</button></div>` : ''}
    ${d.alts.length ? `<div class="card"><details><summary>変更案（原案とは別です）</summary><ul>${d.alts.map(a => `<li>${a}</li>`).join('')}</ul></details></div>` : ''}
    <p class="sub">時刻と所要時間は目安です。「概算」はこのしおりで見積もった値で、公式の数字ではありません。出発前に地図アプリで確認してください。</p></div>`;
}

/* ============================================================
   スポット・地図
   ============================================================ */
function spotCard(id, inner) {
  const s = SPOTS[id], srcs = [...new Set(s.ok.map(o => o[1]))], d = DAYS[s.day - 1];
  return `<article class="card ${d.color}" ${inner ? '' : `id="spot-${id}"`}>${inner ? '' : scene(s.img, s.name)}<div class="when"><span class="tag">${s.kind}</span><span class="sub">${d.n}日目 ${d.md}（${d.wd}）</span>${s.closed ? `<span class="tag 運休">${s.closed}</span>` : ''}</div>
    <h3>${s.name}</h3>
    ${s.ok.length ? `<ul class="facts">${s.ok.map(o => `<li>${o[0]}</li>`).join('')}</ul>` : ''}
    ${s.todo.length ? `<p class="note">要確認：${s.todo.join('／')}</p>` : ''}
    <div class="btns">${s.closed || s.search ? '' : link(goURL(s.map, d.n === 2 && s.kind !== '駐車場' ? 'walking' : 'driving'), 'ここへ向かう', 'main')}${link(mapURL(s.map), s.search ? '周辺の駐車場を検索' : '地図を開く')}
      ${s.site ? link(s.site, '公式サイト') : s.find ? link(findURL(s.find), '公式情報を検索') : ''}${s.kind === '駐車場' ? '' : link(`https://www.google.com/search?udm=2&q=${enc(s.name)}`, '写真を探す')}${s.park && !inner ? spotBtn(s.park, '駐車場') : ''}</div>
    ${srcs.length ? `<p class="sub">参照（${CHECKED}確認）：${srcs.map(src).join('、')}</p>` : ''}</article>`;
}
function renderSpots() {
  const kinds = ['すべて', '観光', '食事', '駐車場'];
  const ids = Object.keys(SPOTS).filter(id => state.filter === 'すべて' || SPOTS[id].kind === state.filter);
  $('#tab-spots').innerHTML = `<div class="wrap" style="padding-top:calc(env(safe-area-inset-top,0px) + 20px)"><h1 style="font-size:26px">スポット・地図</h1><p class="sub">地図と公式サイトには通信が必要です。絵はイメージ図です。実際の様子は「写真を探す」で見られます。</p>
    <div class="filter">${kinds.map(k => `<button data-filter="${k}" aria-pressed="${k === state.filter}">${k}</button>`).join('')}</div>${ids.map(id => spotCard(id)).join('')}</div>`;
}

/* ============================================================
   宿泊・確認
   ============================================================ */
function renderStay() {
  $('#tab-stay').innerHTML = `<div class="wrap" style="padding-top:calc(env(safe-area-inset-top,0px) + 20px)"><h1 style="font-size:26px">宿泊</h1>${HOTELS.map(h => { const s = SPOTS[h.spot]; return `<article class="card ${DAYS[h.day - 1].color}">${scene(s.img, s.name)}<p><b style="color:var(--c)">${h.dates}</b></p><h2>${s.name}</h2>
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
  else if (d.rec) { acts()[d.rec] = nowJST().time; save(); redraw(); }
  else if (d.unrec) { delete acts()[d.unrec]; save(); redraw(); }
  else if (b.id === 'simOff') { state.sim = ''; save(); redraw(); }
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
  else if (t.id === 'sim') { const s = SIMS[t.value]; state.sim = s[0]; state.simAct = { ...s[2] }; save(); draw(); scrollTo(0, 0); return; }
  else return;
  save(); redraw();
});

// 時刻の修正は、入力を終えたときに反映（途中で画面を描き直さない）
document.addEventListener('focusout', e => { const t = e.target; if (t.dataset && t.dataset.time && t.value && t.value !== acts()[t.dataset.time]) { acts()[t.dataset.time] = t.value; save(); setTimeout(redraw); } });
// 地図の目印を押すと、その予定へ移動
function jump(e) {
  const g = e.target.closest && e.target.closest('[data-jump]'), el = g && document.getElementById(g.dataset.jump);
  if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 90, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
document.addEventListener('click', jump);
document.addEventListener('keydown', e => { if (e.key === 'Enter') jump(e); });

/* ---------- 起動 ---------- */
if (!RENDER[state.tab]) state.tab = 'home';
show(state.tab, false);
const net = () => $('#offline').hidden = navigator.onLine !== false;
addEventListener('online', net); addEventListener('offline', net); net();
// 外部サイトから戻ったときと1分ごとに、時刻だけ新しくする
const wake = () => { if (!document.hidden && (state.tab === 'home' || state.tab === 'plan') && !/INPUT|SELECT/.test((document.activeElement || {}).tagName)) redraw(); };
document.addEventListener('visibilitychange', wake); setInterval(wake, 60000);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
