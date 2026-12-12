/* 今日小考：首頁、新聞頁（電腦版在黑板上的便利貼）共用；文章頁不放（12/4 站長決定）。
   BBQuiz.mount(el, {base:'', pick:true})      小考「試誇賣」
   成績只存在讀者自己的瀏覽器（bb.quiz、bb.quizq）。 */
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const md = d => `${+d.slice(5, 7)}/${+d.slice(8)}`;
  const S = {
    get(k, d) { try { const v = localStorage.getItem('bb.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('bb.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const today = (o = 0) => new Date(Date.now() + 8 * 3600e3 + o * 864e5).toISOString().slice(0, 10);
  const load = base => fetch(base + 'data/quiz.json', {cache: 'no-cache'}).then(r => r.json()).then(j => (j.quizzes || []).filter(q => q.questions && q.questions.length));

  // 連續幾天有作答
  function record() {
    const r = S.get('quiz', {});
    let streak = 0;
    for (let i = r[today()] ? 0 : 1; r[today(-i)]; i++) streak++;
    let ok = 0, all = 0;
    for (let i = 0; i < 7; i++) { const x = r[today(-i)]; if (x) { ok += x.score; all += x.total; } }
    return {streak, ok, all};
  }
  const recLine = () => {
    const {streak, ok, all} = record();
    // 不秀答對幾題（這裡是幫人看懂，不是考試）；連續來的人給一句鼓勵
    if (streak > 1) return `連續答題 <b>${streak}</b> 天`;
    return '';
  };

  // 一題一題作答；done(marks) 在最後一題答完後呼叫
  function run(box, qs, o, head, done) {
    let i = 0; const marks = [];
    const show = () => {
      const q = qs[i];
      box.innerHTML = head() + `<div class="qz-prog">${qs.map((_, n) => `<i class="${n < i ? (marks[n] ? 'ok' : 'ng') : n === i ? 'cur' : ''}"></i>`).join('')}</div>
        <p class="qz-q"><span>${i + 1}/${qs.length}</span>${esc(q.q)}</p>
        <div class="qz-opts">${q.options.map((t, n) => `<button type="button" data-n="${n}"><b>${'ABCD'[n]}</b>${esc(t)}</button>`).join('')}</div>
        <div class="qz-ex" hidden></div>`;
      o.bind && o.bind();
      box.querySelector('.qz-opts').onclick = e => {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        const n = +b.dataset.n, ok = n === q.answer; marks[i] = ok;
        box.querySelectorAll('.qz-opts button').forEach(x => { x.disabled = true; if (+x.dataset.n === q.answer) x.classList.add('ok'); });
        if (!ok) b.classList.add('ng');
        const here = o.path && q.link === o.path;
        const ex = box.querySelector('.qz-ex'); ex.hidden = false;
        ex.innerHTML = `<b>${ok ? '答對了' : '差一點'}</b>${esc(q.explain)}
          <div class="qz-row">${q.link && !here ? `<a href="${esc(o.base + q.link)}">${ok ? '看這篇文章' : '這題在這篇文章裡，回去讀'}</a>` : ''}
          <button type="button" class="btn qz-next">${i < qs.length - 1 ? '下一題' : '看成績'}</button></div>`;
        ex.querySelector('.qz-next').onclick = () => { i++; i < qs.length ? show() : done(marks); };
        ex.querySelector('.qz-next').focus({preventScroll: true});
      };
    };
    show();
  }

  function mount(box, o = {}) {
    o = {base: '', pick: false, ...o};
    load(o.base).then(all => {
      if (!all.length) { box.innerHTML = '<p class="qz-muted">今天的試誇賣還沒出好，早上 7 點後再來看看。</p>'; return; }
      const start = k => {
        const qz = all[k], res = S.get('quiz', {});
        // 早報排程（06:20）還沒出今天的題目時，顯示的是前一天那份：標出日期，不讓人以為是今天的（12/12 站長選乙）
        const day = qz.date && qz.date !== today() ? `${md(qz.date)} 的題目` : '';
        const head = () => { const sub = [day, recLine()].filter(Boolean).join('・'); return `<div class="qz-head"><div><h3>試誇賣</h3>${sub ? `<p class="qz-rec">${sub}</p>` : ''}</div></div>`; };
        // 做完的評語：全對／差一題／其他／全錯
        const say = (sc, t) => sc === t ? '明天繼續保持' : sc === 0 ? '你確定有在看' : sc === t - 1 ? '還可以啦' : '不及格捏';
        const finish = marks => {
          const score = marks.filter(Boolean).length, total = qz.questions.length, r = S.get('quiz', {});
          r[qz.date] = {score, total}; S.set('quiz', r);
          const wrong = qz.questions.filter((_, n) => !marks[n]);
          const msg = say(score, total);
          box.innerHTML = head() + `<div class="qz-done"><p class="qz-say">${msg}</p><p class="qz-sc">答對 ${score}／${total}</p>
            ${wrong.length ? `<ul class="qz-wrong">${wrong.map(q => `<li>${q.link ? `<a href="${esc(o.base + q.link)}">${esc(q.q)}</a>` : esc(q.q)}</li>`).join('')}</ul>` : ''}${shareBtn}</div>`;
          share(score, total);
        };
        // 分享成績：只帶分數和網址（12/5 定），手機叫出分享選單，電腦複製到剪貼簿
        const shareBtn = '<button type="button" class="qz-again qz-share">分享成績</button>';
        const share = (sc, t) => {
          const b = box.querySelector('.qz-share'); if (!b) return;
          const url = 'https://blackliboard.com/', text = `我今天在 BlackLi Board 試誇賣答對 ${sc}/${t} 題，你也來試試：`;
          b.onclick = async () => {
            if (navigator.share) { try { await navigator.share({text, url}); } catch (e) {} return; }
            try { await navigator.clipboard.writeText(text + url); b.textContent = '已複製，可以貼給朋友'; } catch (e) { b.textContent = '複製不了，請手動分享網址'; }
          };
        };
        const prev = res[qz.date];
        if (prev) {
          box.innerHTML = head() + `<div class="qz-done"><p class="qz-say">${say(prev.score, prev.total)}</p><p class="qz-sc">答對 ${prev.score}／${prev.total}</p>${shareBtn}</div>`;
          share(prev.score, prev.total); return;
        }
        run(box, qz.questions, o, head, finish);
      };
      start(0);
    }).catch(() => { box.innerHTML = '<p class="qz-muted">試誇賣暫時載入不了，請稍後再試。</p>'; });
  }

  window.BBQuiz = {mount, record};
})();
