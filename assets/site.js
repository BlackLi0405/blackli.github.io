/* BlackLi Board 全站共用小功能：連續天數、回到頂端、文章閱讀工具（30 秒版、聽文章、字級）、名詞小黑板 */
(function () {
  // 文章工具列只放圖示，文字留給讀螢幕的人和滑鼠停留提示
  const SVG = p => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICON = {
    listen: SVG('<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    stop: SVG('<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/>'),
    save: SVG('<path d="M6.5 3.5h11v17L12 16.5l-5.5 4z"/>'),
    saved: SVG('<path d="M6.5 3.5h11v17L12 16.5l-5.5 4z" fill="currentColor"/>'),
    share: SVG('<path d="M8.5 9.5H6v11h12v-11h-2.5"/><path d="M12 14.5V3M8.5 6.5 12 3l3.5 3.5"/>'),
    follow: SVG('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
    followed: SVG('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" fill="currentColor"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
    pin: SVG('<path d="M9 3.5h6l-1 6 3 3H7l3-3z"/><path d="M12 12.5V20"/>')
  };
  const bbIcon = (b, name, text) => { b.innerHTML = ICON[name] || name; b.setAttribute('aria-label', text); b.title = text; };

  'use strict';
  const store = {
    get(k, d) { try { const v = localStorage.getItem('bb.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('bb.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  /* ---------- 錯誤回報（12/11 中12）：讀者手機上網站的程式出錯，記到 GoatCounter 的「事件」 ----------
     只記「哪一頁、什麼錯」（錯誤訊息前 80 字），不記讀者是誰、輸入了什麼。同一頁同一個錯只記一次，一頁最多 3 筆。
     在 GoatCounter 後台看：路徑以 error/ 開頭的就是。 */
  (() => {
    const sent = new Set();
    const send = (msg, tries = 0) => {
      const page = location.pathname.replace(/^\/+/, '') || 'index.html';
      const m = String(msg || '未知錯誤').replace(/^Uncaught /, '').replace(/https?:\/\/\S+/g, '(網址)').replace(/\s+/g, ' ').slice(0, 80);
      const key = page + '|' + m; if (sent.has(key) || sent.size >= 3) return;
      const gc = window.goatcounter;
      if (!gc || !gc.count) { if (tries < 3) setTimeout(() => send(msg, tries + 1), 3000); return; }  // 計數程式是非同步載入的，還沒好就等一下
      sent.add(key);
      try { gc.count({path: 'error/' + page + '/' + m, title: '網站錯誤：' + m, event: true}); } catch (e) {}
    };
    addEventListener('error', e => { if (e.message) send(e.message); });  // 只收程式錯誤；圖片、字型載不到不算
    addEventListener('unhandledrejection', e => send(e.reason && (e.reason.message || e.reason)));
  })();

  // 手機底部的一條小工具列：「正在讀」和「回到頂端」放在一起，不各自浮在內文上
  const dock = () => document.querySelector('.bb-dock') || document.body.appendChild(Object.assign(document.createElement('div'), {className: 'bb-dock'}));

  /* ---------- 文章頁：告訴搜尋引擎「這是一篇新聞、哪天發的」（日期取自檔名，新文章不用另外寫） ---------- */
  (() => {
    const m = location.pathname.match(/\/reports\/(?:[a-z]+-)?(\d{4}-\d{2}-\d{2})\.html$/);
    if (!m || document.querySelector('script[type="application/ld+json"]')) return;
    const og = p => (document.querySelector(`meta[property="og:${p}"]`) || {}).content || '';
    const site = 'https://blackliboard.com/';
    const who = {'@type': 'Organization', name: 'BlackLi Board', url: site, logo: {'@type': 'ImageObject', url: site + 'assets/icons/icon-512.png'}};
    const data = {
      '@context': 'https://schema.org', '@type': 'NewsArticle',
      headline: (og('title') || document.title).replace(/｜BlackLi Board$/, '').slice(0, 110),
      description: og('description'), image: [og('image') || site + 'assets/og.png'],
      datePublished: m[1] + 'T06:00:00+08:00', dateModified: (document.lastModified ? new Date(document.lastModified) : new Date()).toISOString(),
      mainEntityOfPage: site + 'reports/' + location.pathname.split('/reports/')[1], author: who, publisher: who, inLanguage: 'zh-TW'
    };
    document.head.appendChild(Object.assign(document.createElement('script'), {type: 'application/ld+json', textContent: JSON.stringify(data)}));
  })();

  /* ---------- 外觀：黑板（預設）／白天，存在讀者自己的瀏覽器 ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement, meta = document.querySelector('meta[name="theme-color"]');
    const set = t => {
      root.dataset.theme = t;
      if (meta) meta.content = t === 'light' ? '#F1F5F2' : '#1A2C23';
      document.querySelectorAll('[data-set-theme]').forEach(b => b.setAttribute('aria-pressed', b.dataset.setTheme === t));
    };
    set(root.dataset.theme === 'light' ? 'light' : 'dark');
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-set-theme]'); if (!b) return;
      try { localStorage.setItem('bb-theme', b.dataset.setTheme); } catch (err) {}
      set(b.dataset.setTheme);
    });
  });

  /* ---------- 手機：往下滑時收起頂部選單，往上滑再出現 ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const sb = document.querySelector('.sb'); if (!sb) return;
    let last = scrollY;
    addEventListener('scroll', () => {
      const y = scrollY, d = y - last;
      if (Math.abs(d) < 6) return;
      sb.classList.toggle('bb-hide', d > 0 && y > 160);
      document.body.classList.toggle('bb-down', d > 0 && y > 160);
      last = y;
    }, {passive: true});
  });

  /* 大6 無障礙：可以左右捲的表格，鍵盤也要能選到、捲得動（WCAG） */
  document.addEventListener('DOMContentLoaded', () => {
    let n = 0; document.querySelectorAll('.tbl').forEach(t => { if (t.scrollWidth > t.clientWidth + 1 && !t.hasAttribute('tabindex')) { t.tabIndex = 0; t.setAttribute('role', 'region'); t.setAttribute('aria-label', `表格 ${++n}（可左右捲動）`); } });
  });
  const today = (off = 0) => new Date(Date.now() + off * 864e5).toLocaleDateString('sv-SE', {timeZone: 'Asia/Taipei'});

  /* ---------- 連續來訪天數 ---------- */
  const days = store.get('days', []);
  if (days[days.length - 1] !== today()) { days.push(today()); store.set('days', days.slice(-400)); }
  function streak() {
    const set = new Set(days); let n = 0;
    for (let i = 0; set.has(today(-i)); i++) n++;
    return n;
  }
  /* ---------- 問問自己：每天換一題，首頁和身心頁共用 ---------- */
  /* 每題標出參考的自我覺察書籍或研究（題目為本站自行撰寫，只取觀念、不引用原文） */
  const QUESTIONS = [
    ['今天讓你不舒服的那件事，先別問「我為什麼會這樣」，改問「是什麼讓我這樣反應」，答案是什麼？', '《深度洞察力》'],
    ['如果請一位信任的朋友說出你最常被誤會的地方，你猜他會說什麼？', '《深度洞察力》'],
    ['你心中的自己，和同事眼中的你，最大的落差可能在哪裡？', '《深度洞察力》'],
    ['你最重視的三個價值是什麼？這週的時間花在哪裡，有反映出它們嗎？', '《深度洞察力》'],
    ['現在的感覺如果不能用「好」「不好」「累」來形容，你會用哪個更精準的詞？', '《情緒跟你以為的不一樣》'],
    ['今天的煩躁，有沒有可能其實是餓了、睏了，或身體太累？', '《情緒跟你以為的不一樣》'],
    ['最近一次情緒很強烈之前，你的身體先出現了什麼訊號？', '《情緒跟你以為的不一樣》'],
    ['這週你的睡眠、飲食、活動，哪一項最透支？它怎麼影響你的心情？', '《情緒跟你以為的不一樣》'],
    ['最近有沒有一句話，你很想說出口，卻因為怕被看輕而吞了回去？', '《脆弱的力量》'],
    ['你最常用來保護自己的「盔甲」是什麼？追求完美、讓自己很忙，還是用玩笑帶過？', '《脆弱的力量》'],
    ['當你覺得丟臉時，你通常怎麼對自己說話？', '《脆弱的力量》'],
    ['你現在煩惱的事，有多少其實是「別人的課題」，不是你的？', '《被討厭的勇氣》'],
    ['如果不用在意別人怎麼看，這週你會做出哪個不一樣的決定？', '《被討厭的勇氣》'],
    ['你最近一次很想得到別人認同，是想證明什麼？', '《被討厭的勇氣》'],
    ['今天有一件你改變不了的事，你可以選擇用什麼態度面對它？', '《活出意義來》'],
    ['最近做的哪一件事，讓你覺得「這是有意義的」？', '《活出意義來》'],
    ['一年後回頭看，你覺得這段辛苦的日子會教會你什麼？', '《活出意義來》'],
    ['最近有沒有一件事，你在心裡說「我就是不擅長」？如果改成「我還不擅長」，感覺有什麼不同？', '《心態致勝》'],
    ['最近一次失敗或被批評，你把它解讀成「我不行」，還是「我還在學」？', '《心態致勝》'],
    ['你羨慕的人身上，有哪一項能力其實是可以練出來的？', '《心態致勝》'],
    ['最近讓你生氣的一句話，如果只寫下發生的事實、不加評價，會怎麼寫？', '《非暴力溝通》'],
    ['上一次跟人起爭執，背後你真正沒被滿足的需要是什麼？', '《非暴力溝通》'],
    ['有沒有一個請求，你一直用抱怨代替，沒有直接說出口？', '《非暴力溝通》'],
    ['今天你對某個人或某則新聞的第一印象，冷靜下來再想，還站得住腳嗎？', '《快思慢想》'],
    ['最近有哪個決定，是在很累或很趕的時候做的？如果明天重新想，會一樣嗎？', '《快思慢想》'],
    ['你想成為什麼樣的人？今天做的哪一件小事，是在為這個身分投一票？', '《原子習慣》'],
    ['有一個你想改掉的習慣，通常是被什麼情境「觸發」的？', '《原子習慣》'],
    ['如果好朋友遇到你現在的處境，你會怎麼安慰他？你願意也這樣對自己說嗎？', '克莉絲汀・聶夫的自我疼惜研究'],
    ['你現在的難受，有哪一部分其實是很多人也會經歷的？', '克莉絲汀・聶夫的自我疼惜研究'],
    ['腦中一直重複的那個念頭，試著改成「我注意到，我有一個想法：……」，感覺有什麼不同？', '蘇珊・大衛的情緒靈敏力']
  ];
  const pickQ = (d = today()) => { const n = Math.floor(new Date(d + 'T12:00:00+08:00').getTime() / 864e5); return QUESTIONS[((n % QUESTIONS.length) + QUESTIONS.length) % QUESTIONS.length]; };
  const question = d => pickQ(d)[0];
  const questionSrc = d => pickQ(d)[1];
  /* ---------- 我的黑板：釘選工具、追蹤專欄（只存在讀者自己的瀏覽器） ---------- */
  const TOOLS = [
    ['pay.html', '上班算一算', '實領薪水、加班費、資遣費'], ['leave.html', '休假中心', '連假倒數、特休、請假扣薪'],
    ['memo.html', '工作便條', '想到就記，下班一鍵整理'], ['guide.html', '按主題查', '失業、報稅、租屋、生小孩'],
    ['drinks.html', '飲料新品', '手搖飲新品和優惠'], ['travel.html', '出遊情報', '展覽、演出、節慶'],
    ['trip.html', '幫我排行程', '依預算和心情排一天'], ['calc.html', '理財小工具', '財務健檢、定期定額、匯率'],
    ['skills.html', '通用技能', '做哪一行都用得到'], ['career.html', '專業技能', '各行業要會什麼、考哪些證照']
  ];
  const COLS = [
    ['brief', '財經早報', '新聞'], ['world', '國際早報', '新聞'], ['close', '台股盤後', '新聞'], ['pre', '美股盤前', '新聞'],
    ['deep', '深度拆解', '專欄'], ['life', '生活', '專欄'], ['mind', '身心', '專欄'], ['tech', '科技', '專欄'], ['society', '社會', '專欄'], ['facts', '冷知識', '專欄']
  ];
  const colOf = u => { const m = String(u).match(/reports\/(close|pre|world|deep|life|mind|tech|society|fun)-/);
    return m ? (m[1] === 'fun' ? 'facts' : m[1]) : /reports\/\d{4}-\d\d-\d\d\.html/.test(u) ? 'brief' : /facts\.html/.test(u) ? 'facts' : ''; };
  const toggle = (k, v) => { const L = store.get(k, []), on = !L.includes(v); store.set(k, on ? [...L, v] : L.filter(x => x !== v)); paintMine(); return on; };
  const pinned = h => store.get('pins', []).includes(h), followed = c => store.get('follow', []).includes(c);
  // 選單上「我的黑板」的小數字：追蹤的專欄裡還沒讀的新文章（清單是上次打開我的黑板時記下的）
  const paintMine = () => {
    const seen = store.get('seen', []), fv = store.get('factsVisit', '');
    const n = store.get('boardLatest', []).filter(x => followed(x.c) && (x.c === 'facts' ? x.d > fv : !seen.includes(x.u))).length;
    document.querySelectorAll('.sb-my i').forEach(i => { i.textContent = n; i.hidden = !n; });
    document.querySelectorAll('.sb-my').forEach(e => e.classList.toggle('bb-new', !!store.get('boardNew', false)));
  };
  // 收藏、追蹤、釘選之後：「我的黑板」正下方滑出一條小黑板（圖示＋分類＋標題），靠右對齊；
  // 停一下，往右收成只剩圖示，再往上收進「我的黑板」。不管小條多長，收起來的位置都一樣。
  // 減少動態：小條出現約 2 秒後消失，不飛；收進去時才亮小黃點
  let toastT = 0, flyA = null;
  const bbFly = (from, info = {}) => {
    store.set('boardNew', true);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, icon = ICON[info.i] || ICON.saved;
    const svg = from && from.querySelector('svg');
    if (svg && !calm) svg.animate([{transform: 'scale(.75)'}, {transform: 'scale(1.15)'}, {transform: 'scale(1)'}], {duration: 240, easing: 'ease-out'});
    let t = document.querySelector('.bb-toast');
    if (!t) { t = document.createElement('div'); t.className = 'bb-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    const e = x => String(x || '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
    clearTimeout(toastT); if (flyA) { flyA.cancel(); flyA = null; }
    t.getAnimations().forEach(x => x.cancel()); t.removeAttribute('style'); t.classList.add('calm'); t.classList.remove('in');
    t.innerHTML = `${icon}<p>${info.k ? `<b>${e(info.k)}</b>` : ''}${e(info.t)}</p>`;
    const done = () => paintMine();
    const to = [...document.querySelectorAll('.sb-my')].find(x => x.offsetParent !== null);
    const z = to && to.getBoundingClientRect(), seen = z && z.bottom > 0 && z.top < innerHeight;
    const bar = document.querySelector('.sb'), bb = bar && bar.getBoundingClientRect();
    t.style.top = (bb && bb.bottom > 0 ? bb.bottom + 8 : 12) + 'px';
    t.style.right = (seen ? Math.max(12, innerWidth - z.right) : 12) + 'px';
    void t.offsetWidth; t.classList.toggle('calm', calm); t.classList.add('in');
    toastT = setTimeout(() => {
      if (calm || !seen) { t.classList.remove('in'); return done(); }
      const r = t.getBoundingClientRect(), chip = 52, p = t.querySelector('p'), z2 = to.getBoundingClientRect();
      t.style.transition = 'none';
      p.animate([{opacity: 1}, {opacity: 0}], {duration: 180, fill: 'forwards'});
      flyA = t.animate([{width: r.width + 'px'}, {width: chip + 'px'}], {duration: 300, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards'});
      flyA.onfinish = () => {
        const dx = (z2.left + z2.width / 2) - (r.right - chip / 2), dy = (z2.top + z2.height / 2) - (r.top + r.height / 2);
        flyA = t.animate([{transform: 'translate(0,0) scale(1)', opacity: 1}, {transform: `translate(${dx}px,${dy}px) scale(.5)`, opacity: .3}],
          {duration: 360, easing: 'cubic-bezier(.55,0,.8,.3)', fill: 'forwards'});
        flyA.onfinish = () => {
          flyA = null; t.classList.add('calm'); t.classList.remove('in');
          t.getAnimations().forEach(x => x.cancel()); p.getAnimations().forEach(x => x.cancel());
          done(); to.animate([{transform: 'scale(1)'}, {transform: 'scale(1.14)'}, {transform: 'scale(1)'}], {duration: 300, easing: 'ease-out'});
        };
      };
    }, calm ? 2000 : 1100);
  };
  window.BBFly = bbFly;
  window.BBMine = {TOOLS, COLS, colOf, toggle, pinned, followed, paint: paintMine};
  document.addEventListener('DOMContentLoaded', () => {
    paintMine();
    const here = location.pathname.split('/').pop() || 'index.html';
    if (here === 'saved.html') { store.set('boardNew', false); paintMine(); }
    if (here === 'facts.html') { store.set('factsVisit', new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10)); paintMine(); }
    // 工具頁：標題下面放「釘到我的黑板」
    const tool = TOOLS.find(t => t[0] === here), h1 = document.querySelector('main h1, .chalkboard h1, h1');
    if (tool && h1) {
      const b = Object.assign(document.createElement('button'), {type: 'button', className: 'bb-pin'});
      const paint = () => { const on = pinned(tool[0]); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '已釘在我的黑板' : '釘到我的黑板'; };
      b.addEventListener('click', () => { if (toggle('pins', tool[0])) bbFly(b, {i: 'pin', k: '釘選', t: tool[1]}); paint(); }); paint(); h1.after(b);
    }
    // 專欄頁每一區的標題旁、文章工具列：「追蹤」
    const follow = (c, where, how = 'append') => {
      const col = COLS.find(x => x[0] === c); if (!col || !where) return;
      const b = Object.assign(document.createElement('button'), {type: 'button', className: 'bb-follow'});
      // 按鈕只寫「追蹤／已追蹤」，專欄名稱留給讀螢幕的人
      b.setAttribute('aria-label', `追蹤${col[1]}`);
      const paint = () => { const on = followed(c); b.setAttribute('aria-pressed', String(on));
        if (where.closest && where.closest('.bb-tools')) bbIcon(b, on ? 'followed' : 'follow', (on ? '已追蹤' : '追蹤') + col[1]); else b.textContent = on ? '已追蹤' : '追蹤'; };
      b.addEventListener('click', () => { if (toggle('follow', c)) bbFly(b, {i: 'followed', k: '追蹤', t: col[1]}); paint(); }); paint(); where[how](b);
    };
    if (here === 'weekly.html') document.querySelectorAll('.tp[id] > .tp-h, .tp[id] .tp-h').forEach(h => follow(h.closest('.tp').id, h));
    if (here === 'facts.html') follow('facts', document.querySelector('.chalkboard h1, main h1'), 'after');
    // 文章工具列是後面才建的，等它出現再加
    // 放在「分享」前面：收藏、追蹤都是留下來，分享留在最右邊
    setTimeout(() => { const sh = document.querySelector('.bb-tools [data-share]'); if (sh) follow(colOf(location.pathname), sh, 'before'); });
  });
  /* ---------- 安靜的小動態（手機設定「減少動態效果」就全部不播） ---------- */
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 數字往上跳：從 0 跑到最後的數字，只跑一次
  const countUp = el => {
    if (!el || still() || el.dataset.counted) return; el.dataset.counted = '1';
    const t = el.textContent.trim(); if (!/^[\d,]+$/.test(t)) return;
    const to = +t.replace(/,/g, ''), comma = t.includes(','); if (!to || to > 1e7) return;
    let st = 0; const step = ts => { st = st || ts; const p = Math.min(1, (ts - st) / 700), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
      el.textContent = comma ? v.toLocaleString('en-US') : String(v); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  window.BBCountUp = countUp;
  // 按下去有反應（12/5）：按鈕、卡片在手指或滑鼠的位置冒一小圈粉筆灰；設了減少動態就不冒
  const DUST = 'button, .btn, a.card, a.lead, .wk-pills a, .bb-pn a, .off-list a, .fx a.a, .qz-opts button';
  document.addEventListener('pointerdown', e => {
    const t = e.target.closest(DUST); if (!t || still() || e.button > 0) return;
    const d = document.createElement('i'); d.className = 'bb-dust' + (t.closest('.chalkboard, .sb, .cb') ? ' on-board' : '');
    d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; d.setAttribute('aria-hidden', 'true');
    document.body.appendChild(d); setTimeout(() => d.remove(), 520);
  }, {passive: true});
  // 按下去有反應：追蹤、釘選、收藏、粉筆分類這類「按一下切換」的按鈕，打勾時彈一下
  document.addEventListener('click', e => {
    const b = e.target.closest('button[aria-pressed], .cb-ledge button'); if (!b || still()) return;
    b.classList.remove('bb-tap'); void b.offsetWidth; b.classList.add('bb-tap');
    setTimeout(() => b.classList.remove('bb-tap'), 450);
  });
  /* ---------- 文章最後：相關文章（同主題、或之前寫過的相關新聞） ---------- */
  const related = () => {
    if (!/\/reports\/[^/]+\.html$/.test(location.pathname)) return;
    const main = document.querySelector('main'), h1 = document.querySelector('header h1'); if (!main || !h1) return;
    const me = location.pathname.split('/').pop(), base = '../';
    const grams = t => { const g = new Set(), x = t.replace(/[\s，。、：:？?！!「」『』（）()《》,.\-—…]/g, ''); for (let i = 0; i < x.length - 1; i++) g.add(x.slice(i, i + 2)); return g; };
    const mine = new Set([...grams(h1.textContent), ...[...document.querySelectorAll('article h2, article.brief h3')].slice(0, 4).flatMap(h => [...grams(h.textContent)])]);
    const COMMON = new Set(['美國', '台灣', '今天', '一週', '公司', '市場', '為什', '什麼', '怎麼']);
    const pull = u => fetch(base + u, {cache: 'no-cache'}).then(r => r.ok ? r.text() : '').then(t => [...new DOMParser().parseFromString(t, 'text/html').querySelectorAll('a.card[href*="reports/"]')].flatMap(a => {
      const href = a.getAttribute('href'), d = (href.match(/\d{4}-\d\d-\d\d/) || [''])[0], jump = ['#main', '#b1', '#b2'];
      return [...a.querySelectorAll('li')].map((li, i) => { const sp = li.querySelector('span'); return {u: href.replace(/^reports\//, '') + (/reports\/\d{4}-/.test(href) && jump[i] ? jump[i] : ''), file: href.split('/').pop(), d, k: sp ? sp.textContent.trim() : '', t: li.textContent.replace(sp ? sp.textContent : '', '').trim()}; });
    })).catch(() => []);
    Promise.all(['index.html', 'weekly.html', 'deep.html', 'mind.html'].map(pull)).then(all => {
      neighbors(all.flat());
      const seen = new Set(), list = all.flat().filter(x => x.t && x.file !== me && !seen.has(x.u) && seen.add(x.u));
      const scored = list.map(x => { let n = 0; grams(x.t).forEach(g => { if (mine.has(g) && !COMMON.has(g)) n++; }); return {...x, n}; })
        .filter(x => x.n >= 3).sort((a, b) => b.n - a.n || b.d.localeCompare(a.d)).slice(0, 3);
      if (!scored.length) return;
      const esc = t => t.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
      const box = document.createElement('section'); box.className = 'bb-related'; box.setAttribute('aria-labelledby', 'bb-rel-h');
      box.innerHTML = `<h2 id="bb-rel-h">相關文章</h2><ul>${scored.map(x => `<li><a href="${esc(x.u)}"><span>${x.k ? esc(x.k) + '・' : ''}${x.d.slice(5).replace('-', '/')}</span>${esc(x.t)}</a></li>`).join('')}</ul>`;
      main.appendChild(box);
    });
  };
  /* ---------- 文章最後：同一種的前一篇／後一篇；太舊的文章在開頭提醒（12/5） ---------- */
  const neighbors = rows => {
    const me = location.pathname.split('/').pop(), kind = f => (f.match(/^([a-z]+)-\d/) || ['', 'brief'])[1], k = kind(me);
    const LABEL = {brief: '今日財經', world: '今日國際', close: '台股盤後', pre: '美股盤前', life: '生活週報', tech: '科技週報', society: '社會週報', mind: '身心專欄', deep: '深度拆解'};
    const files = new Map(); rows.forEach(x => { if (kind(x.file) === k && !files.has(x.file)) files.set(x.file, x); });
    const list = [...files.values()].sort((a, b) => a.d.localeCompare(b.d)), i = list.findIndex(x => x.file === me);
    if (i < 0) return;
    const esc = t => t.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
    const md = d => +d.slice(5, 7) + '/' + +d.slice(8);
    const cell = (x, cls, word) => x ? `<a class="${cls}" href="${esc(x.file)}"><span>${word}・${md(x.d)}</span>${esc(x.t)}</a>` : '<span></span>';
    const prev = list[i - 1], next = list[i + 1], main = document.querySelector('main');
    if (main && (prev || next)) main.insertAdjacentHTML('beforeend', `<nav class="bb-pn" aria-label="${LABEL[k] || ''}的前後篇">${cell(prev, 'p', '← 前一篇')}${cell(next, 'n', '後一篇 →')}</nav>`);
    // 新聞過了 7 天、專欄過了 30 天（12/5 站長定），開頭提醒一句，並給同一種的最新一篇（身心不提醒：不太會過時）
    const age = (Date.now() - new Date(list[i].d + 'T12:00:00+08:00')) / 864e5, limit = {brief: 7, world: 7, close: 7, pre: 7}[k] || (k === 'mind' ? Infinity : 30);
    const hero = document.querySelector('header.hero .wrap'), last = list[list.length - 1];
    if (hero && age > limit && last.file !== me) hero.insertAdjacentHTML('beforeend', `<p class="bb-old">這篇是 ${md(list[i].d)} 寫的，之後情況可能變了。<a href="${esc(last.file)}">看最新的${LABEL[k] || ''}</a></p>`);
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', related) : related();
  window.BB = {store, today, streak, question, questionSrc, total: () => days.length, app: () => document.documentElement.dataset.bbPlatform};
  /* ---------- 裝到手機（App）：離線功能與安裝按鈕 ---------- */
  const me = document.currentScript && document.currentScript.src;
  if ('serviceWorker' in navigator && me && window.isSecureContext) {
    navigator.serviceWorker.register(new URL('../sw.js', me), {scope: new URL('../', me).pathname}).catch(() => {});
  }
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ua = navigator.userAgent;
  const platform = standalone ? 'installed' : /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(ua) ? 'android' : 'desktop';
  document.documentElement.dataset.bbPlatform = platform;
  // iPhone 加到主畫面後沒有返回鍵、也不能滑回上一頁：首頁以外在網站名稱左邊放「‹」（Android 有系統的返回，不用加）
  if (navigator.standalone === true || window.BB_TEST_BACK) {
    const addBack = () => {
      const logo = document.querySelector('.sb-logo'), here = location.pathname.split('/').pop() || 'index.html';
      if (!logo || here === 'index.html' || document.querySelector('.bb-back')) return;
      const b = Object.assign(document.createElement('button'), {type: 'button', className: 'bb-back', textContent: '‹'});
      b.setAttribute('aria-label', '上一頁');
      b.addEventListener('click', () => { if (history.length > 1) history.back(); else location.href = logo.href; });
      logo.before(b);
    };
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', addBack) : addBack();
    // 12/4 站長：像 Safari 一樣，從螢幕左邊緣往右滑＝上一頁，從右邊緣往左滑＝下一頁。
    // 只在 iPhone 主畫面 App 裡做（Safari 本身已經有這個手勢，重複做會打架）；只認邊緣起手，不影響一般左右滑動的區塊
    const EDGE = 28, GO = 90;
    let sx = 0, sy = 0, side = '', dot = null, ready = false;
    const canFwd = () => !(window.navigation && navigation.canGoForward === false);
    const reset = () => { side = ''; ready = false; if (dot) { dot.classList.remove('on', 'ok'); dot.style.transform = ''; } };
    addEventListener('touchstart', e => {
      if (e.touches.length !== 1) return reset();
      const t = e.touches[0], w = innerWidth;
      sx = t.clientX; sy = t.clientY;
      side = sx <= EDGE ? 'back' : (sx >= w - EDGE && canFwd()) ? 'fwd' : '';
      if (!side) return;
      if (!dot) { dot = Object.assign(document.createElement('div'), {className: 'bb-swipe', ariaHidden: 'true'}); document.body.append(dot); }
      dot.textContent = side === 'back' ? '‹' : '›';
      dot.classList.toggle('r', side === 'fwd');
      dot.style.top = Math.min(Math.max(sy - 22, 60), innerHeight - 104) + 'px';
    }, {passive: true});
    addEventListener('touchmove', e => {
      if (!side) return;
      const t = e.touches[0], dx = (t.clientX - sx) * (side === 'back' ? 1 : -1), dy = Math.abs(t.clientY - sy);
      if (dy > 40 && dy > dx) return reset();
      const p = Math.max(0, Math.min(dx, 160));
      ready = dx >= GO && dx > dy * 1.5;
      dot.classList.toggle('on', p > 12); dot.classList.toggle('ok', ready);
      dot.style.transform = `translateX(${(side === 'back' ? 1 : -1) * Math.min(p * .45, 64)}px)`;
    }, {passive: true});
    addEventListener('touchend', () => {
      if (!side) return;
      const go = ready && side;
      reset();
      if (go === 'back') { if (history.length > 1) history.back(); else { const l = document.querySelector('.sb-logo'); if (l && !/index\.html$|\/$/.test(location.pathname)) location.href = l.href; } }
      else if (go === 'fwd') history.forward();
    }, {passive: true});
    addEventListener('touchcancel', reset, {passive: true});
  }
  let deferred = null;
  const showBtns = () => document.querySelectorAll('[data-bb-install]').forEach(b => { b.hidden = !deferred; });
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; showBtns(); });
  window.addEventListener('appinstalled', () => { deferred = null; showBtns(); document.documentElement.dataset.bbPlatform = 'installed'; });
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-bb-install]'); if (!b || !deferred) return;
    deferred.prompt(); await deferred.userChoice.catch(() => {}); deferred = null; showBtns();
  });
  document.addEventListener('DOMContentLoaded', showBtns);

  document.querySelectorAll('[data-bb-question]').forEach(el => { el.textContent = question(); });
  document.querySelectorAll('[data-bb-question-src]').forEach(el => { el.textContent = '題目參考：' + questionSrc(); });
  document.querySelectorAll('[data-bb-streak]').forEach(el => {
    const n = streak();
    el.innerHTML = n > 1 ? `連續來了 <b>${n}</b> 天` : `今天是第 1 天，明天再來就連續 2 天`;
  });


  /* ---------- 回到頂端：只在長頁面出現 ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'bb-top'; btn.textContent = '↑ 回到頂端';
    btn.onclick = () => scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    dock().appendChild(btn);
    const tick = () => btn.classList.toggle('on', document.documentElement.scrollHeight > innerHeight * 2.5 && scrollY > innerHeight);
    addEventListener('scroll', tick, {passive: true}); tick();
  });

  /* ---------- 分享：手機叫出系統分享（可選 LINE 等 App），電腦出現小選單 ----------
     任何 <button data-share data-title="標題" data-hash="b1"> 都能用；沒有 data-hash 就分享整頁 */
  const shareUrl = h => location.href.split('#')[0].replace(/[?&]x=\d+/, '') + (h ? '#' + h : '');
  const closeShare = () => document.querySelectorAll('.bb-share-pop').forEach(p => p.remove());
  // 文章頁最上面的「分享」：連同 30 秒重點一起帶出去（標題＋一句話看懂＋三行），丟 LINE 群組不用自己打字
  const gistText = () => {
    const h1 = document.querySelector('header h1'), tl = document.querySelector('.tldr');
    if (!h1 || !tl) return '';
    const lines = [...tl.querySelectorAll('.t30 li')].map(li => '・' + li.innerText.trim());
    const tc = tl.cloneNode(true); tc.querySelectorAll('b:first-child,.t30').forEach(x => x.remove());
    return [h1.textContent.trim(), '', tc.innerText.trim(), ...lines].join('\n').trim();
  };
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-share]');
    if (!b) { if (!e.target.closest('.bb-share-pop')) closeShare(); return; }
    const title = b.dataset.title || document.title, url = shareUrl(b.dataset.hash);
    const gist = (!b.dataset.hash && b.closest('.bb-tools')) ? gistText() : '';
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share(gist ? {title, text: gist, url} : {title, url}); } catch (err) {} return;
    }
    if (b.nextElementSibling && b.nextElementSibling.classList.contains('bb-share-pop')) { closeShare(); return; }
    closeShare();
    const u = encodeURIComponent(url), t = encodeURIComponent(title);
    const pop = document.createElement('div'); pop.className = 'bb-share-pop';
    pop.innerHTML = `<a href="https://social-plugins.line.me/lineit/share?url=${u}" target="_blank" rel="noopener">LINE</a>` +
      `<a href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a>` +
      `<a href="https://www.threads.net/intent/post?text=${t}%20${u}" target="_blank" rel="noopener">Threads</a>` +
      (gist ? `<button type="button" data-copy-gist>複製重點＋連結</button>` : '') +
      `<button type="button" data-copy>複製連結</button>`;
    b.after(pop);
    if (b.closest('.bb-tools')) pop.style.left = Math.max(0, Math.min(b.offsetLeft, b.parentElement.clientWidth - pop.offsetWidth)) + 'px'; // 選單對齊「分享」，靠右時不超出畫面
    pop.querySelector('[data-copy]').onclick = async ev => {
      const c = ev.currentTarget;
      try { await navigator.clipboard.writeText(url); c.textContent = '已複製'; } catch (err) { prompt('複製這個連結', url); }
      setTimeout(closeShare, 900);
    };
    const cg = pop.querySelector('[data-copy-gist]');
    if (cg) cg.onclick = async ev => {
      const c = ev.currentTarget, all = gist + '\n\n' + url;
      try { await navigator.clipboard.writeText(all); c.textContent = '已複製'; } catch (err) { prompt('複製這段文字', all); }
      setTimeout(closeShare, 900);
    };
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeShare(); });

  /* ---------- 文章閱讀工具 ---------- */
  const isArticle = /\/reports\/[^/]+\.html$/.test(location.pathname) && document.querySelector('main');
  if (isArticle) {
    // 跟一般新聞網站一樣：分類 → 標題 → 日期時間（小字）→ 簡述
    { const d = document.querySelector('header.hero .date'), h = document.querySelector('header.hero h1');
      if (d && h && d.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING) h.after(d); }
    // 文章開頭已經有大標題；第一則拆解如果又是同一個標題，就不再重複顯示
    { const h1 = document.querySelector('header h1'), h2 = document.querySelector('article#main > h2');
      if (h1 && h2 && h1.textContent.trim() === h2.textContent.trim()) h2.classList.add('bb-dup'); }
    const seen = store.get('seen', []), me = location.pathname.split('/').slice(-2).join('/');
    if (!seen.includes(me)) { seen.push(me); store.set('seen', seen.slice(-300)); }
    const anchor = document.querySelector('header .lede') || document.querySelector('header .tldr') || document.querySelector('header h1');
    const bar = document.createElement('div'); bar.className = 'bb-tools';
    bar.innerHTML = '<button type="button" data-t="short" aria-pressed="false" aria-label="30 秒版" title="30 秒版">30s</button>' +
      ('speechSynthesis' in window ? '<button type="button" data-t="listen" aria-pressed="false"></button>' : '') +
      '<button type="button" data-t="big" aria-pressed="false" aria-label="大字" title="大字">Aa</button>' +
      '<button type="button" data-t="save" aria-pressed="false"></button>' +
      '<button type="button" data-share></button>';
    bar.querySelectorAll('[data-t="listen"]').forEach(b => bbIcon(b, 'listen', '聽文章'));
    bbIcon(bar.querySelector('[data-share]'), 'share', '分享');
    if (anchor) anchor.after(bar);
    // 每則拆解、快訊最後放「分享這則」，分享出去的連結會直接跳到那一則
    document.querySelectorAll('article#main, article.brief[id]').forEach(art => {
      const h = art.querySelector('h2') || document.querySelector('header h1');
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'bb-share-one'; btn.dataset.share = '';
      btn.dataset.title = (h ? h.textContent.trim() : document.title) + '｜BlackLi Board'; btn.dataset.hash = art.id;
      btn.textContent = '分享這則';
      const wrap = document.createElement('p'); wrap.className = 'bb-share-row'; wrap.appendChild(btn); art.appendChild(wrap);
    });
    // 收藏：存在讀者自己的瀏覽器，首頁日期列和 saved.html 會列出來
    const saveBtn = bar.querySelector('[data-t="save"]');
    const isSaved = () => store.get('saved', []).some(x => x.u === me);
    const paintSave = () => { const on = isSaved(); saveBtn.setAttribute('aria-pressed', String(on)); bbIcon(saveBtn, on ? 'saved' : 'save', on ? '已收藏' : '收藏'); };
    paintSave();
    const main = document.querySelector('main');
    // 30 秒版不再在文章最上面跳出說明框（按鈕本身已經看得出是開著的）
    const pref = store.get('read', {});
    if (location.hash === '#30s') pref.short = true; // 從首頁「30 秒看重點」進來：這次直接開 30 秒版，不改存下來的偏好
    // 30 秒版要在按鈕附近看得到變化：導言只留第一句、閱讀時間改成「約 30 秒讀完」
    const lede = document.querySelector('header .lede'), dateEl = document.querySelector('header .date');
    if (lede && !lede.querySelector('.bb-lede-rest')) {
      // 第一句太短（像「週六是這週財經回顧。」）就多留一句，才看得出今天在講什麼
      const t = lede.textContent.trim(), m1 = t.match(/^[\s\S]*?[。！？](?![」』）)])/), m2 = t.match(/^[\s\S]*?[。！？](?![」』）)])[\s\S]*?[。！？](?![」』）)])/);
      const m = m1 && m1[0].length < 20 && m2 ? m2 : m1;
      if (m && m[0].length < t.length) lede.innerHTML = '<span>' + m[0].replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c])) + '</span><span class="bb-lede-rest">' + t.slice(m[0].length).replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c])) + '</span>';
    }
    if (dateEl && /約\s*\d+\s*分鐘讀完/.test(dateEl.textContent)) dateEl.innerHTML = dateEl.innerHTML.replace(/(約\s*\d+\s*分鐘讀完)/, '<span class="bb-rt-full">$1</span><span class="bb-rt-short">約 30 秒讀完</span>');
    const apply = () => {
      document.body.classList.toggle('bb-short', !!pref.short);
      document.body.classList.toggle('bb-big', !!pref.big);
      bar.querySelector('[data-t="short"]').setAttribute('aria-pressed', String(!!pref.short));
      bar.querySelector('[data-t="big"]').setAttribute('aria-pressed', String(!!pref.big));
    };
    apply();
    let speaking = false;
    bar.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const t = b.dataset.t;
      if (t === 'short' || t === 'big') { pref[t] = !pref[t]; store.set('read', pref); apply(); return; }
      if (t === 'save') {
        const list = store.get('saved', []).filter(x => x.u !== me);
        if (!isSaved()) { const h1 = document.querySelector('header h1'), kick = document.querySelector('header .kick, header .kicker, header .k');
          list.unshift({u: me, t: h1 ? h1.textContent.trim() : document.title, k: kick ? kick.textContent.trim() : '', at: today()}); }
        const was = isSaved(); store.set('saved', list.slice(0, 200)); paintSave(); if (!was && window.BBFly) { const h1 = document.querySelector('header h1'), kick = document.querySelector('header .brand a, header .kick, header .kicker, header .k'); window.BBFly(saveBtn, {k: '收藏', t: h1 ? h1.textContent.trim() : ''}); } return;
      }
      if (t === 'listen') {
        if (speaking) { speechSynthesis.cancel(); speaking = false; b.setAttribute('aria-pressed', 'false'); bbIcon(b, 'listen', '聽文章'); return; }
        const parts = [document.querySelector('header h1'), ...main.querySelectorAll('h2,h3,p,li,td,.tldr,.box')]
          .filter(el => el && el.offsetParent !== null && !el.closest('.src,.bb-short-note,.bb-share-row'))
          .map(el => el.innerText.trim()).filter(Boolean);
        const text = parts.join('。\n').replace(/[【】]/g, '');
        const voices = speechSynthesis.getVoices();
        const chunks = text.match(/[\s\S]{1,180}(?:[。！？\n]|$)/g) || [text];
        speaking = true; b.setAttribute('aria-pressed', 'true'); bbIcon(b, 'stop', '停止朗讀');
        chunks.forEach((c, i) => {
          const u = new SpeechSynthesisUtterance(c); u.lang = 'zh-TW'; u.rate = 1.05;
          const v = voices.find(v => /zh[-_]TW/i.test(v.lang)) || voices.find(v => /^zh/i.test(v.lang)); if (v) u.voice = v;
          if (i === chunks.length - 1) u.onend = () => { speaking = false; b.setAttribute('aria-pressed', 'false'); bbIcon(b, 'listen', '聽文章'); };
          speechSynthesis.speak(u);
        });
      }
    });
    window.addEventListener('pagehide', () => { try { speechSynthesis.cancel(); } catch (e) {} });

    /* 30 秒版：每段留一句重點，想看哪段就單獨展開；結尾那段只留前兩句 */
    const ENDS = '。！？', CLOSE = '」』）)';
    const flat = t => (t || '').replace(/\s+/g, ' ').trim();
    const sent1 = t => {
      t = flat(t); let s = t;
      for (let k = 0; k < t.length; k++) if (ENDS.includes(t[k]) && !CLOSE.includes(t[k + 1] || '')) { s = t.slice(0, k + 1); break; }
      if (s.length > 90) { const j = s.indexOf('；'); if (j >= 20 && j <= 90) s = s.slice(0, j) + '。'; }
      return s;
    };
    const clause = t => { t = flat(t); for (let k = 8; k < t.length; k++) if ('，；。：'.includes(t[k])) return t.slice(0, k); return t; };
    const esc2 = s => s.replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c]));
    const gistOf = els => {
      for (const el of els) {
        if (el.matches('p') && !el.matches('.note,.src')) { const t = sent1(el.textContent); if (/[：:]$/.test(t) || t.length < 12) continue; return `<p class="bb-keep">${esc2(t)}</p>`; }
        const rows = el.matches('.tbl,table') ? [...el.querySelectorAll('tr')].filter(r => r.querySelector('td')) : null;
        if (rows && rows.length) return `<ul class="bb-keep">${rows.slice(0, 4).map(r => { const c = r.querySelectorAll('td');
          return `<li><b>${esc2(flat(c[0].textContent))}</b>${c[1] ? '：' + esc2(clause(c[1].textContent)) : ''}</li>`; }).join('')}</ul>`;
        if (el.matches('ul,ol') && !el.matches('.src')) return `<ul class="bb-keep">${[...el.children].slice(0, 4).map(li => {
          const lead = li.querySelector(':scope > strong, :scope > b, :scope > time'); const rest = flat(li.textContent).slice(lead ? flat(lead.textContent).length : 0);
          return `<li>${lead ? `<b>${esc2(flat(lead.textContent).replace(/[：:]$/, ''))}</b> ` : ''}${esc2(clause(rest.replace(/^[：:\s]+/, '')))}</li>`; }).join('')}</ul>`;
      }
      return '';
    };
    const secs = [];
    const secHeads = [...main.querySelectorAll('article#main > h3, main > section > h2, main > section > h3, main > h2, main > h3, article.brief > h2')].filter(h => !h.matches('.sec')).filter(h => !/資料來源|^來源$/.test(flat(h.textContent)));
    secHeads.forEach(h => {
      const els = []; let n = h.nextElementSibling;
      while (n && !n.matches('h2,h3,.box,.src,.bb-share-row,article,section,.bb-gist')) { els.push(n); n = n.nextElementSibling; }
      const g = gistOf(els); if (!g || !els.length) return;
      const box = document.createElement('div'); box.className = 'bb-gist';
      box.innerHTML = g + '<button type="button" class="bb-more" aria-expanded="false">看這段全文</button>';
      h.after(box); secs.push({h, els, box});
      box.querySelector('.bb-more').addEventListener('click', e => {
        const open = e.currentTarget.getAttribute('aria-expanded') !== 'true';
        els.forEach(x => x.classList.toggle('bb-open', open)); box.classList.toggle('bb-opened', open);
        const b = e.currentTarget; b.setAttribute('aria-expanded', String(open)); b.textContent = open ? '收起這段' : '看這段全文';
        if (open) els[els.length - 1].after(b); else { box.appendChild(b); h.scrollIntoView({block: 'start'}); }
      });
    });
    // 結尾「這跟你有什麼關係／接下來可以觀察」：30 秒版只留前兩句，其餘按「看完整」再展開
    main.querySelectorAll('.box').forEach(bx => {
      // 第一句夠長（40 字以上）就只留一句，否則留兩句
      const walk = document.createTreeWalker(bx, NodeFilter.SHOW_TEXT); let node, cnt = 0, len = 0, cut = null;
      while ((node = walk.nextNode())) {
        if (node.parentElement.closest('strong,b') && cnt === 0 && len === 0) continue;
        const t = node.data;
        for (let k = 0; k < t.length; k++) { len++;
          if (ENDS.includes(t[k]) && !CLOSE.includes(t[k + 1] || '') && (++cnt === 2 || len >= 40)) { cut = [node, k + 1]; break; } }
        if (cut) break;
      }
      if (!cut) return;
      const r = document.createRange(); r.setStart(cut[0], cut[1]); r.setEndAfter(bx.lastChild);
      if (flat(r.toString()).length < 30) return;
      const rest = document.createElement('span'); rest.className = 'bb-box-rest'; rest.appendChild(r.extractContents()); bx.appendChild(rest);
      const more = document.createElement('button'); more.type = 'button'; more.className = 'bb-more bb-box-more'; more.textContent = '看完整';
      more.setAttribute('aria-expanded', 'false'); bx.appendChild(more);
      more.addEventListener('click', () => { const open = !rest.classList.contains('bb-open'); rest.classList.toggle('bb-open', open);
        more.setAttribute('aria-expanded', String(open)); more.textContent = open ? '收起' : '看完整'; });
    });

    /* 電腦版：右邊放本篇目錄，讀到哪一段就亮哪一段 */
    document.body.classList.add('bb-art');
    {
      const links = [];
      const isNews = !!main.querySelector('article#main > h3');
      if (isNews) {
        main.querySelectorAll('article#main > h3').forEach((h, i) => { if (!h.id) h.id = 'sec-' + (i + 1);
          const lab = h.querySelector('.lab'); links.push({id: h.id, html: lab ? `<i class="${lab.className.replace('lab', 'layer')}">${esc2(flat(lab.textContent))}</i>${esc2(flat(h.textContent).slice(flat(lab.textContent).length))}` : esc2(flat(h.textContent))}); });
        const bx = main.querySelector('article#main > .box'); if (bx) { bx.id = bx.id || 'sec-you'; const s = bx.querySelector('strong'); links.push({id: bx.id, html: esc2(s ? flat(s.textContent) : '這跟你有什麼關係')}); }
      }
      const toc = document.querySelector('nav.toc');
      const other = toc ? [...toc.querySelectorAll('a[href^="#"]')].map(a => ({id: a.getAttribute('href').slice(1), html: esc2(flat(a.textContent))})).filter(x => x.id && !links.some(l => l.id === x.id)) : [];
      const plain = secHeads.filter(h => !h.closest('article.brief')).map((h, i) => { const sec = h.parentElement.matches('section[id]') ? h.parentElement : h; if (!sec.id) sec.id = 'sec-' + (i + 1); return {id: sec.id, html: esc2(flat(h.textContent))}; });
      const list = isNews ? links : (other.length ? other : plain);
      if (list.length > 2) {
        const side = document.createElement('aside'); side.className = 'bb-side'; side.setAttribute('aria-label', '本篇目錄');
        const ul = a => `<ol>${a.map(x => `<li><a href="#${x.id}">${x.html}</a></li>`).join('')}</ol>`;
        side.innerHTML = `<p class="t">${isNews ? '這則拆解' : '本篇目錄'}</p>${ul(list)}` + (isNews && other.length ? `<p class="t">這一頁還有</p>${ul(other)}` : '');
        document.body.appendChild(side); document.body.classList.add('bb-side-on');
        const items = [...side.querySelectorAll('a')].map(a => [a, document.getElementById(a.getAttribute('href').slice(1))]).filter(x => x[1]);
        // 目錄從標題旁就出現（12/9 站長選乙：不然右邊一大塊空白），往下捲時停在選單下方
        const mark = () => { const mid = innerHeight * 0.4; let cur = null, best = -Infinity;
          side.style.top = Math.max(104, (document.querySelector('header.hero h1') || main).getBoundingClientRect().top) + 'px';
          for (const [a, el] of items) { const t = el.getBoundingClientRect().top; if (t < mid && t > best) { best = t; cur = a; } }
          items.forEach(([a]) => a.classList.toggle('on', a === cur)); };
        addEventListener('scroll', mark, {passive: true}); mark(); addEventListener('load', mark); addEventListener('resize', mark);
      }
    }

    /* 往下讀時：選單下方一條粉筆黃進度線；讀到四層的哪一層，左下角顯示「正在讀：事實」 */
    const sb = document.querySelector('.sb');
    if (sb) {
      const bar2 = document.createElement('div'); bar2.className = 'bb-progress'; sb.appendChild(bar2);
      const prog = () => { const h = document.documentElement.scrollHeight - innerHeight; bar2.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
      addEventListener('scroll', prog, {passive: true}); prog();
    }
    const heads = [...main.querySelectorAll('h3')].filter(h => h.querySelector('.lab.fact,.lab.view,.lab.stance,.lab.interest'));
    if (heads.length && 'IntersectionObserver' in window) {
      const pill = document.createElement('div'); pill.className = 'bb-layer'; pill.setAttribute('aria-hidden', 'true'); dock().prepend(pill);
      const NAME = {fact: '事實', view: '觀點', stance: '立場', interest: '利益'};
      // 每個四層小標到下一個小標之間算一段；看目前畫面中線落在哪一段
      const kindOf = h => Object.keys(NAME).find(k => h.querySelector('.lab.' + k));
      const upd = () => {
        const mid = innerHeight * 0.45; let cur = null;
        for (const h of heads) { if (h.getBoundingClientRect().top < mid) cur = h; }
        const end = cur && cur.closest('article'); const out = !cur || (end && end.getBoundingClientRect().bottom < mid);
        if (out) { pill.classList.remove('on'); return; }
        const k = kindOf(cur); pill.innerHTML = `正在讀<span class="layer ${k}">${NAME[k]}</span>`; pill.classList.add('on');
      };
      addEventListener('scroll', upd, {passive: true}); upd();
    }
  }

  /* ---------- 名詞小黑板：文章裡第一次出現的專有名詞，點一下看白話解釋 ---------- */
  const TERMS = {
    '三大法人': '外資、投信、自營商這三類機構投資人的合稱。他們買賣金額大，常被拿來觀察大資金的方向。',
    '外資': '外國的機構投資人，例如國外的基金、銀行。台股裡外資持股比例很高，買賣動向很受關注。',
    '投信': '投資信託公司，也就是發行共同基金、ETF 的公司，用投資人的錢去買股票。',
    '自營商': '證券公司用自己的錢買賣股票，賺的是自己的價差。',
    '加權指數': '台股最常看的指數，用上市公司的市值加權計算，台積電這類大公司影響最大。',
    '櫃買指數': '在櫃買中心交易的股票（多是中小型公司）組成的指數，可以看中小型股的表現。',
    '費半': '費城半導體指數，由美國主要半導體公司組成，常被當成全球晶片產業的溫度計。',
    '殖利率': '債券的殖利率是買進後每年大約能拿到的報酬率；股票的殖利率則是股利除以股價。',
    '公債殖利率': '政府債券的報酬率。美國公債殖利率上升，通常代表借錢成本變高，會影響股市和房貸利率。',
    'PPI': '生產者物價指數，衡量企業買原料、批發商品的價格變化，常被視為消費物價的前兆。',
    'CPI': '消費者物價指數，衡量一般人買東西的價格變化，是判斷通膨最常用的數字。',
    '聯準會': '美國的中央銀行（Fed），負責決定美國的利率，影響全世界的資金流向。',
    '升息': '中央銀行調高利率。借錢變貴，通常用來壓抑通膨，但也可能讓股市承壓。',
    '降息': '中央銀行調低利率。借錢變便宜，通常用來刺激經濟。',
    '通膨': '通貨膨脹，東西整體變貴、同樣的錢能買到的變少。',
    'ADR': '美國存託憑證，讓外國公司（例如台積電）的股票能在美國股市交易。',
    '本益比': '股價除以每股盈餘，代表用幾年的獲利才能「賺回」股價，常用來判斷股價貴不貴。',
    '期貨': '約定在未來某個時間、用某個價格買賣的合約。美股開盤前的期貨漲跌，常被當成開盤方向的參考。',
    '法說會': '公司對法人（投資機構）說明營運狀況和展望的會議，常會影響股價。',
    'GDP': '國內生產毛額，一個國家一段時間內生產的所有東西的總價值，用來衡量經濟規模和成長。',
    '關稅': '貨物進口時要繳的稅。提高關稅會讓進口品變貴，常被用在貿易談判。',
    '停火': '交戰雙方同意暫時停止攻擊，不代表戰爭正式結束。',
    'APEC': '亞太經濟合作會議，台灣以「中華台北」名義參加的少數重要國際組織之一。',
    '成交金額': '一天之內所有股票買賣的總金額，可以看市場熱不熱絡。',
    '半導體': '晶片產業的統稱，從設計、製造到封裝測試，是台灣最重要的產業。'
  };
  if (isArticle) {
    const main = document.querySelector('main');
    const keys = Object.keys(TERMS).sort((a, b) => b.length - a.length);
    const done = new Set();
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {acceptNode: n =>
      n.parentElement.closest('a,h1,h2,h3,th,.src,.bb-term,.stat,script,style,.tag,.lab') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      let t = node.nodeValue;
      for (const k of keys) {
        if (done.has(k)) continue;
        const i = t.indexOf(k); if (i < 0) continue;
        if (keys.some(o => o !== k && o.includes(k) && t.indexOf(o) >= 0 && t.indexOf(o) <= i && t.indexOf(o) + o.length > i)) continue;
        done.add(k);
        const before = document.createTextNode(t.slice(0, i)), after = document.createTextNode(t.slice(i + k.length));
        const a = document.createElement('abbr'); a.className = 'bb-term'; a.tabIndex = 0; a.textContent = k; a.dataset.k = k;
        node.replaceWith(before, a, after);
        t = after.nodeValue; node.nodeValue = t;
        // 同一段文字只標一個詞，避免太花
        break;
      }
    }
    let pop = null;
    const close = () => { if (pop) { pop.remove(); pop = null; } };
    document.addEventListener('click', e => {
      const a = e.target.closest('.bb-term');
      close(); if (!a) return;
      pop = document.createElement('div'); pop.className = 'bb-pop';
      pop.innerHTML = `<b>${a.dataset.k}</b>${TERMS[a.dataset.k]}`;
      document.body.appendChild(pop);
      const r = a.getBoundingClientRect(); const w = Math.min(300, innerWidth - 24);
      pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + scrollX)) + 'px';
      pop.style.top = (r.bottom + scrollY + 8) + 'px';
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('bb-term')) e.target.click(); });
  }

  /* ---------- 左右滑動換主選單（12/5 定案）：只在 5 個主選單頁、手機平板；畫面中間起手、一指明顯橫滑才換 ----------
     邊緣 28px 留給 iPhone 自己的上一頁（以及主畫面 App 的邊緣滑動）；從可以左右捲的區塊、輸入框、小黑板開始滑都不換頁 */
  (() => {
    const PAGES = ['index.html', 'news.html', 'weekly.html', 'tools.html', 'about.html'];
    const here = location.pathname.split('/').pop() || 'index.html', at = PAGES.indexOf(here);
    if (at < 0 || !matchMedia('(hover: none) and (pointer: coarse)').matches) return;
    const scrollsX = el => { for (; el && el !== document.body; el = el.parentElement) { const o = getComputedStyle(el).overflowX; if ((o === 'auto' || o === 'scroll') && el.scrollWidth > el.clientWidth + 2) return true; } return false; };
    let sx = 0, sy = 0, st = 0, ok = false;
    addEventListener('touchstart', e => {
      ok = false; if (e.touches.length !== 1) return;
      const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now();
      ok = sx > 28 && sx < innerWidth - 28 && !e.target.closest('input, textarea, select, .bd, [data-noswipe]') && !scrollsX(e.target);
    }, {passive: true});
    addEventListener('touchend', e => {
      if (!ok) return; ok = false;
      const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) < 80 || Math.abs(dx) < Math.abs(dy) * 2 || Date.now() - st > 700 || (getSelection() + '').length) return;
      const to = at + (dx < 0 ? 1 : -1); if (to < 0 || to >= PAGES.length) return;
      // 選單的黃線先跟著移到要去的那一頁，再換頁
      // 12/18：首頁連結改成 ./ 或 ../（不寫 index.html），用連結的檔名比對時把空的當成首頁
      const file = a => new URL(a.href).pathname.split('/').pop() || 'index.html';
      const links = [...document.querySelectorAll('.sb-links a')];
      links.forEach(a => file(a) === PAGES[to] ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      const go = () => { location.href = links.find(a => file(a) === PAGES[to])?.href || PAGES[to]; };
      if (still()) return go();
      document.body.classList.add(dx < 0 ? 'bb-go-l' : 'bb-go-r'); setTimeout(go, 160);
    }, {passive: true});
    addEventListener('pageshow', () => document.body.classList.remove('bb-go-l', 'bb-go-r'));
  })();
})();
