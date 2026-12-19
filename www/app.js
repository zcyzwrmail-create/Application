(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var DIALOGUES = window.DIALOGUES || [];
  var SET_KEY = 'eda.settings.v1';
  var OFFSET_KEY = 'eda.offset.v1';
  var SEEN_KEY = 'eda.seen.groups.v1';       // 已看过的组 id -> 时间戳，用于优先抽新内容

  var DEFAULTS = { order: 'en-zh', fontEn: 18, rateEn: 0.9, rateZh: 1.1, showZh: true, autoPlay: false,
                   lineCount: 5, autoNext: false, autoNextMode: 'afterPlay', autoChain: true, category: 'all' };
  var COUNT_OPTIONS = [5, 7, 10, 15];
  var state = Object.assign({}, DEFAULTS, load(SET_KEY, {}));
  // 旧版本只有单一语速 rate：迁移为英语/汉语分开的值
  if (state.rate != null && state.rateEn == null) { state.rateEn = state.rate; state.rateZh = state.rate; }
  if (state.rateEn == null) state.rateEn = DEFAULTS.rateEn;
  if (state.rateZh == null) state.rateZh = DEFAULTS.rateZh;
  delete state.rate;
  // 按语言取对应语速：中英分开可调
  function rateFor(lang) {
    return /^zh/i.test(String(lang || '')) ? state.rateZh : state.rateEn;
  }
  var offset = load(OFFSET_KEY, 0);
  var currentKey = dayKey();
  var current = null;         // 当前对话组
  var practiceIdx = 0;
  var playToken = 0;
  var playing = false;
  var chainToken = 0;        // 自动连读链令牌：用户主动停止时自增，中断后续自动续播
  var chainTimer = null;
  var practiceZhHidden = false;
  var autoTimer = null;
  var DLG_HIST_KEY = 'eda.dialogue.history.v1';

  /* ---------------- 大屏等比缩放 ---------------- */
  // 手机上恒为 1，平板按内容栏宽度温和放大；所有尺寸在 CSS 里乘 --ui-scale
  function viewportWidth() {
    return window.innerWidth || document.documentElement.clientWidth || 390;
  }
  function uiScale() {
    var w = viewportWidth();
    if (w < 600) return 1;
    return Math.min(1.45, Math.max(1, 1 + (w - 600) / 900));
  }
  function applyUiScale() {
    var w = viewportWidth();
    var maxW = Math.min(900, Math.max(640, Math.round(w * 0.9)));
    var root = document.documentElement;
    root.style.setProperty('--ui-scale', uiScale().toFixed(3));
    root.style.setProperty('--content-max', maxW + 'px');
  }

  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  // 确定性伪随机数（同一 seed 结果稳定，换组时 seed 变化即可换内容）
  function seededShuffle(arr, seed) {
    var a = arr.slice(), s = seed >>> 0;
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function poolOfCategory(cat) {
    return (!cat || cat === 'all') ? DIALOGUES.slice()
      : DIALOGUES.filter(function (g) { return g.category === cat; });
  }
  // 选新内容：优先没看过的组；都看过后按最久未看排序循环；seed 随日期/分类/换组变化
  function buildDailyDialogue() {
    var want = COUNT_OPTIONS.indexOf(Number(state.lineCount)) > -1 ? Number(state.lineCount) : 5;
    var cat = state.category || 'all';
    var pool = poolOfCategory(cat);
    if (!pool.length) pool = DIALOGUES.slice();
    var seen = load(SEEN_KEY, {});
    if (!seen || typeof seen !== 'object') seen = {};
    var seed = hash(dayKey() + '|' + cat + '|' + offset);
    var unseen = seededShuffle(pool.filter(function (g) { return !seen[g.id]; }), seed);
    var watched = pool.filter(function (g) { return !!seen[g.id]; })
      .sort(function (a, b) { return (seen[a.id] || 0) - (seen[b.id] || 0); });
    var ordered = unseen.concat(watched);          // 未看过的排前面，其次最久未看的
    var lines = [], titles = [], scenes = [], used = [], gi = 0;
    while (lines.length < want && gi < ordered.length) {
      var g = ordered[gi++];
      if (titles.indexOf(g.title) === -1) { titles.push(g.title); scenes.push(g.scene); }
      for (var j = 0; j < g.lines.length && lines.length < want; j++) lines.push(g.lines[j]);
      used.push(g.id);
    }
    // 记录已看：本次用到的组打时间戳
    var now = Date.now();
    used.forEach(function (id) { seen[id] = now; });
    save(SEEN_KEY, seen);
    return {
      id: 'g-' + used.join('-'),
      category: cat,
      title: titles.length === 1 ? titles[0] : titles[0] + ' 等 ' + titles.length + ' 个场景',
      scene: titles.length === 1 ? scenes[0] : '多场景 · ' + titles.length + ' 段',
      lines: lines,
      fresh: unseen.length > 0
    };
  }
  function resetSeen() { save(SEEN_KEY, {}); }
  // 生成新内容并渲染（只有真正该换内容时才调用；设置类改动只 render 不重新抽）
  function generateToday() {
    current = buildDailyDialogue();
    archiveDialogue(current);
    renderToday();
  }

  /* ---------------- 每日对话历史（存本机，最多 30 天） ---------------- */
  function archiveDialogue(d) {
    if (!d || !d.lines || !d.lines.length) return;
    var h = load(DLG_HIST_KEY, []);
    if (!Array.isArray(h)) h = [];
    // 同一 id（同一天同一组）只保留一份，重复打开不产生冗余
    if (h.some(function (x) { return x.id === d.id; })) return;
    h.unshift({
      id: d.id, day: dayKey(), title: d.title, scene: d.scene,
      lines: d.lines.map(function (l) { return { en: l.en, zh: l.zh }; }),
      ts: Date.now()
    });
    save(DLG_HIST_KEY, h.slice(0, 30));
  }

  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg; el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, 1800);
  }

  /* ---------------- 设置与外观 ---------------- */
  function applyFont() {
    state.fontEn = Math.min(30, Math.max(13, Math.round(Number(state.fontEn) || DEFAULTS.fontEn)));
    var s = uiScale();
    var en = Math.round(state.fontEn * s);   // 用户设的是基准字号，大屏上等比放大
    var zh = Math.max(12, Math.round(en * 0.78));
    document.documentElement.style.setProperty('--fs-en', en + 'px');
    document.documentElement.style.setProperty('--fs-zh', zh + 'px');
    $('#fontValue').textContent = state.fontEn + ' px' + (s > 1.02 ? ' · 大屏 ×' + s.toFixed(2) : '');
    $('#fontRange').value = state.fontEn;
  }
  function applySettingsToUI() {
    applyFont();
    $('#rateEnRange').value = state.rateEn;
    $('#rateEnValue').textContent = Number(state.rateEn).toFixed(1) + ' x';
    $('#rateZhRange').value = state.rateZh;
    $('#rateZhValue').textContent = Number(state.rateZh).toFixed(1) + ' x';
    $('#showZh').checked = state.showZh;
    $('#autoPlay').checked = state.autoPlay;
    $('#autoChain').checked = state.autoChain;
    $('#autoNext').checked = state.autoNext;
    syncOrder(state.order);
    syncCount();
    syncAutoMode();
  }
  function syncCount() {
    var n = Number(state.lineCount) || 5;
    $$('#countSeg button').forEach(function (b) { b.classList.toggle('on', Number(b.dataset.count) === n); });
    $('#countValue').textContent = n + ' 句';
  }
  function syncAutoMode() {
    $$('#autoNextModeSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.mode === state.autoNextMode); });
    $('#autoNextModeRow').style.opacity = state.autoNext ? '1' : '.45';
  }
  function syncOrder(order) {
    $$('#orderSeg button, #settingsOrder button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.order === order);
    });
  }
  function orderSeq(order) {
    switch (order) {
      case 'zh-en': return [['zh', 'zh-CN'], ['en', 'en-US']];
      case 'en': return [['en', 'en-US']];
      case 'zh': return [['zh', 'zh-CN']];
      default: return [['en', 'en-US'], ['zh', 'zh-CN']];
    }
  }
  function orderLabel(order) {
    return { 'en-zh': '先英文后中文', 'zh-en': '先中文后英文', en: '只朗读英文', zh: '只朗读中文' }[order] || '';
  }

  /* ---------------- 原生语音桥（Android APK 内 WebView 不支持 Web Speech API） ---------------- */
  function capacitor() { return window.Capacitor || null; }
  function nativeTTS() { var c = capacitor(); return c && c.Plugins && c.Plugins.TextToSpeech; }
  function nativeASR() { var c = capacitor(); return c && c.Plugins && c.Plugins.SafeSpeech; }

  /* ---------------- 语音朗读 ---------------- */
  function speak(text, lang, rate) {
    var tts = nativeTTS();
    if (tts) {
      // 原生 TTS：Promise 在该句朗读完毕时才 resolve，可直接串成对话
      return Promise.resolve(tts.speak({ text: text, lang: lang, rate: rate, pitch: 1, volume: 1 }))
        .catch(function () { /* 该语言无引擎时静默跳过，不中断整段 */ });
    }
    return new Promise(function (resolve) {
      if (!('speechSynthesis' in window)) { resolve(); return; }
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang; u.rate = rate; u.pitch = 1;
      var voices = window.speechSynthesis.getVoices() || [];
      var prefix = lang.slice(0, 2).toLowerCase();
      var v = voices.find(function (x) { return (x.lang || '').replace('_', '-').toLowerCase().slice(0, 2) === prefix; });
      if (v) u.voice = v;
      var done = false;
      function finish() { if (!done) { done = true; resolve(); } }
      u.onend = finish; u.onerror = finish;
      try { window.speechSynthesis.speak(u); } catch (e) { finish(); }
      setTimeout(finish, Math.max(4000, text.length * 260)); // 兜底，避免个别引擎不回调
    });
  }
  function stopSpeak() {
    playToken++; playing = false;
    var tts = nativeTTS();
    if (tts) { try { Promise.resolve(tts.stop()).catch(function () {}); } catch (e) {} }
    try { window.speechSynthesis.cancel(); } catch (e) {}
    $$('.bubble.speaking').forEach(function (b) { b.classList.remove('speaking'); });
    $('#playIcon').innerHTML = '<path d="M8 5v14l11-7z"/>';
    $('#playerTitle').textContent = '播放整段对话';
    $('#playerStatus').textContent = '按当前顺序逐句朗读';
  }
  /** 用户主动停止：同时打断自动连读链，避免稍后又自动续播 */
  function stopChain() {
    chainToken++;
    if (chainTimer) { clearTimeout(chainTimer); chainTimer = null; }
    stopSpeak();
  }
  async function speakLine(line, token, bubble) {
    var seq = orderSeq(state.order);
    for (var i = 0; i < seq.length; i++) {
      if (token !== playToken) return;
      if (bubble) bubble.classList.add('speaking');
      await speak(line[seq[i][0]], seq[i][1], rateFor(seq[i][1]));
    }
    if (bubble) bubble.classList.remove('speaking');
    await new Promise(function (r) { setTimeout(r, 260); });
  }
  async function playAll() {
    if (playing) { stopChain(); return; }
    stopSpeak();
    var token = ++playToken;
    // 本次播放所属的连读链；只有链仍然有效时，播完才自动续下一组
    var ct = state.autoChain ? ++chainToken : chainToken;
    playing = true;
    $('#playIcon').innerHTML = '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>';
    $('#playerTitle').textContent = '正在播放';
    var lines = current.lines;
    for (var i = 0; i < lines.length; i++) {
      if (token !== playToken) return;
      $('#playerStatus').textContent = '第 ' + (i + 1) + ' / ' + lines.length + ' 句 · ' + orderLabel(state.order) +
        (state.autoChain ? ' · 自动连读中' : '');
      var bubble = $$('#dialogueList .bubble')[i];
      await speakLine(lines[i], token, bubble);
    }
    if (token === playToken) {
      stopSpeak();
      if (state.autoChain && ct === chainToken) {
        // 自动连读：无需翻页、无需再点播放，直接进入下一组继续朗读
        chainTimer = setTimeout(function () {
          chainTimer = null;
          if (playing || ct !== chainToken) return;
          shiftGroup(1, '', true);
          chainTimer = setTimeout(function () {
            chainTimer = null;
            if (!playing && ct === chainToken) playAll();
          }, 320);
        }, 650);
      } else if (state.autoNext && state.autoNextMode === 'afterPlay') {
        setTimeout(function () { if (!playing) shiftGroup(1, '播完自动换组'); }, 700);
      }
    }
  }

  /* ---------------- 渲染 ---------------- */
  function renderBar() {
    var d = new Date();
    var week = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][d.getDay()];
    $('#barDate').textContent = (d.getMonth() + 1) + '月' + d.getDate() + '日 · ' + week + ' · ' + DIALOGUES.length + ' 组语料';
  }
  function renderCategories() {
    var cats = window.CATEGORIES || [];
    var seen = load(SEEN_KEY, {});
    if (!seen || typeof seen !== 'object') seen = {};
    var html = cats.map(function (c) {
      var pool = poolOfCategory(c.id);
      var read = pool.filter(function (g) { return !!seen[g.id]; }).length;
      var label = c.id === 'all' ? '全部随机' : c.name;
      return '<button class="cat-chip' + (c.id === (state.category || 'all') ? ' on' : '') + '" data-cat="' + c.id + '">' +
        label + ' <span class="cat-progress">' + read + '/' + pool.length + '</span></button>';
    }).join('');
    $('#categoryBar').innerHTML = html;
    $$('#categoryBar .cat-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        var cat = b.dataset.cat;
        if (cat === state.category) return;
        state.category = cat; offset = 0; save(OFFSET_KEY, offset); save(SET_KEY, state);
        stopChain();
        generateToday();
        toast('已切换：' + (cat === 'all' ? '全部随机' : b.textContent.replace(/[0-9/]/g, '').trim()));
      });
    });
  }
  function renderToday() {
    if (!current) current = buildDailyDialogue();
    renderBar();
    renderCategories();
    $('#sceneChip').textContent = current.scene;
    $('#topicTitle').textContent = current.title;
    $('#dayCount').textContent = '共 ' + current.lines.length + ' 句 · ' + dayKey() + ' · ' + (current.fresh ? '新内容' : '已读循环');
    $('#todayHint').textContent = state.autoChain
      ? '自动连读中 · 播完自动读下一组'
      : '点句子朗读 · 左右滑换组';
    var html = current.lines.map(function (l, i) {
      return '<div class="line ' + (i % 2 ? 'right' : '') + '">' +
        '<button class="bubble" data-i="' + i + '">' +
          '<div class="idx">' + (i + 1) + ' / ' + current.lines.length + '</div>' +
          '<div class="en">' + esc(l.en) + '</div>' +
          '<div class="zh' + (state.showZh ? '' : ' hidden') + '">' + esc(l.zh) + '</div>' +
          '<span class="speak-tag"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>点我朗读</span>' +
        '</button></div>';
    }).join('');
    $('#dialogueList').innerHTML = html;
    $$('#dialogueList .bubble').forEach(function (b) {
      b.addEventListener('click', function () {
        stopChain();
        var t = ++playToken;
        $('#playerTitle').textContent = '正在朗读第 ' + (Number(b.dataset.i) + 1) + ' 句';
        speakLine(current.lines[Number(b.dataset.i)], t, b).then(function () {
          if (t === playToken) { $('#playerTitle').textContent = '播放整段对话'; $('#playerStatus').textContent = '按当前顺序逐句朗读'; }
        });
      });
    });
    renderPractice();
    scheduleFit();
  }

  /* ---------------- 单页自适应 / 换组 ---------------- */
  // 逐步压缩气泡间距与行高，尽量让整组对话在一屏内；过长则保留滚动
  function fitToOnePage() {
    var list = $('#dialogueList');
    var view = $('#view-today');
    var root = document.documentElement;
    root.style.setProperty('--fit', 1);
    list.classList.remove('compact');
    view.classList.remove('fit-tight');
    var s = uiScale();
    function measureAvail() {
      var used = 0;
      ['.app-bar', '#view-today .day-card', '.category-bar', '.order-bar', '.player', '.bottom-nav'].forEach(function (sel) {
        var el = document.querySelector(sel);
        if (el && el.offsetParent !== null) used += el.getBoundingClientRect().height;
      });
      return window.innerHeight - used - 16 * s;
    }
    var avail = measureAvail();
    if (avail < 130 * s) return;
    var h = list.getBoundingClientRect().height;
    if (h <= avail) return;
    // 空间紧张时先折叠顶部提示行，把高度让给对话内容
    view.classList.add('fit-tight');
    avail = measureAvail();
    h = list.getBoundingClientRect().height;
    if (h <= avail) return;
    var fit = 1;
    for (var i = 0; i < 10 && h > avail && fit > 0.6; i++) {
      fit = Math.max(0.6, fit - 0.04);
      root.style.setProperty('--fit', fit);
      list.classList.toggle('compact', fit < 0.9);
      h = list.getBoundingClientRect().height;
    }
  }
  function scheduleFit() {
    requestAnimationFrame(function () { requestAnimationFrame(fitToOnePage); });
  }
  function shiftGroup(delta, label, quiet) {
    // 手动换组会打断自动连读链；连读链内部的换组（quiet）不能打断自己
    if (quiet) stopSpeak(); else stopChain();
    offset += delta;
    save(OFFSET_KEY, offset);
    practiceIdx = 0;
    generateToday();
    var list = $('#dialogueList');
    list.classList.remove('slide-left', 'slide-right');
    void list.offsetWidth;
    list.classList.add(delta > 0 ? 'slide-left' : 'slide-right');
    if (quiet) {
      $('#playerStatus').textContent = '自动连读：已进入下一组，继续朗读';
    } else {
      toast((label || '已换一组') + '：' + current.title);
    }
  }
  function applyAutoNext() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    if (!state.autoNext || state.autoNextMode === 'afterPlay') return;
    var ms = (state.autoNextMode === '30' ? 30 : 60) * 1000;
    autoTimer = setInterval(function () {
      if (document.hidden || playing) return;   // 不打断正在播放的内容
      shiftGroup(1, '自动换组');
    }, ms);
  }
  function bindSwipe() {
    var sx = 0, sy = 0, st = 0, tracking = false;
    var view = $('#view-today');
    view.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { tracking = false; return; }
      var t = e.target;
      if (t.closest && t.closest('input, textarea, .segmented, .sheet, .player, .day-actions, .order-bar')) { tracking = false; return; }
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); tracking = true;
    }, { passive: true });
    view.addEventListener('touchend', function (e) {
      if (!tracking) return;
      tracking = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - sx, dy = t.clientY - sy;
      var minDx = Math.max(55, viewportWidth() * 0.075);
      if (Math.abs(dx) < minDx || Math.abs(dx) < Math.abs(dy) * 1.4 || Date.now() - st > 900) return;
      shiftGroup(dx < 0 ? 1 : -1, dx < 0 ? '左滑 · 下一组' : '右滑 · 上一组');
    }, { passive: true });
    // 桌面预览 / 外接键盘也可用左右方向键
    document.addEventListener('keydown', function (e) {
      if (!$('#settingsWrap').hidden || !$('#view-today').classList.contains('active')) return;
      if (e.key === 'ArrowRight') shiftGroup(1, '下一组');
      else if (e.key === 'ArrowLeft') shiftGroup(-1, '上一组');
    });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function renderPractice() {
    practiceIdx = Math.min(practiceIdx, current.lines.length - 1);
    var l = current.lines[practiceIdx];
    $('#practiceProgress').textContent = '第 ' + (practiceIdx + 1) + ' / ' + current.lines.length + ' 句';
    $('#practiceEn').textContent = l.en;
    $('#practiceZh').textContent = l.zh;
    $('#practiceZh').classList.toggle('hidden', practiceZhHidden || !state.showZh);
    $('#btnToggleZh').textContent = practiceZhHidden ? '显示中文' : '隐藏中文';
    $('#practiceResult').hidden = true;
    var oldCheck = $('#practiceResult .self-check');
    if (oldCheck) oldCheck.remove();
    $('#practiceMiniList').innerHTML = current.lines.map(function (x, i) {
      return '<button class="mini-item ' + (i === practiceIdx ? 'on' : '') + '" data-i="' + i + '">' +
        '<span class="num">' + (i + 1) + '</span><span class="txt"><b>' + esc(x.en) + '</b><span>' + esc(x.zh) + '</span></span></button>';
    }).join('');
    $$('#practiceMiniList .mini-item').forEach(function (el) {
      el.addEventListener('click', function () { practiceIdx = Number(el.dataset.i); stopChain(); renderPractice(); practiceAutoListen(); });
    });
  }

  /* ---------------- 对话历史页 ---------------- */
  var histDetail = null;
  function renderDialogueHistory() {
    var h = load(DLG_HIST_KEY, []);
    if (!Array.isArray(h)) h = [];
    $('#dialogueHistory').innerHTML = h.length
      ? h.map(function (x, i) {
          return '<button class="mini-item" data-i="' + i + '"><span class="num">' + (i + 1) + '</span>' +
            '<span class="txt"><b>' + esc(x.title) + '</b><span>' + esc(x.day) + ' · ' + esc(x.scene) +
            ' · ' + (x.lines ? x.lines.length : 0) + ' 句</span></span></button>';
        }).join('')
      : '<p class="hint">还没有历史记录。每天看过的对话会自动存进这里。</p>';
    $$('#dialogueHistory .mini-item').forEach(function (el) {
      el.addEventListener('click', function () {
        var x = h[Number(el.dataset.i)];
        if (x) showHistoryDetail(x);
      });
    });
  }
  function showHistoryDetail(x) {
    histDetail = x;
    $('#historyDetailCard').hidden = false;
    $('#historyDetailTitle').textContent = x.title;
    $('#historyDetailMeta').textContent = x.day + ' · ' + x.scene + ' · ' + (x.lines ? x.lines.length : 0) + ' 句';
    $('#historyDetailLines').innerHTML = (x.lines || []).map(function (l, i) {
      return '<div class="hist-line"><div class="en">' + esc(l.en) + '</div><div class="zh">' + esc(l.zh) + '</div></div>';
    }).join('');
  }
  /** 朗读历史里的一组对话：按当前朗读顺序，用对应语言语速 */
  function playHistoryGroup() {
    if (!histDetail || !histDetail.lines || !histDetail.lines.length) { toast('先点开一组对话'); return; }
    if (playing) { stopChain(); return; }
    stopSpeak();
    var token = ++playToken;
    var ct = ++chainToken;
    playing = true;
    $('#playIcon').innerHTML = '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>';
    $('#playerTitle').textContent = '正在朗读历史对话';
    (async function () {
      var lines = histDetail.lines;
      for (var i = 0; i < lines.length; i++) {
        if (token !== playToken) return;
        $('#playerStatus').textContent = '历史 · 第 ' + (i + 1) + ' / ' + lines.length + ' 句';
        await speakLine(lines[i], token, null);
      }
      if (token === playToken && ct === chainToken) {
        stopSpeak();
        toast('历史对话朗读完毕');
      }
    })();
  }

  /* ---------------- 跟读练习 ---------------- */
  function normalize(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5\s']/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function similarity(a, b) {
    var wa = normalize(a).split(' ').filter(Boolean), wb = normalize(b).split(' ').filter(Boolean);
    if (!wa.length || !wb.length) return 0;
    var pool = wb.slice(), hit = 0;
    wa.forEach(function (w) { var i = pool.indexOf(w); if (i > -1) { hit++; pool.splice(i, 1); } });
    return (2 * hit) / (wa.length + wb.length);
  }
  function showResult(heard, score) {
    var box = $('#practiceResult');
    box.hidden = false;
    $('#resultTitle').textContent = heard ? '识别到你说的是' : '识别结果';
    $('#resultText').textContent = heard || '未识别到语音';
    var el = $('#resultScore');
    el.classList.remove('mid');
    el.textContent = '匹配度 ' + Math.round(score * 100) + '% · ' + (score >= .8 ? '很棒，继续下一句' : score >= .5 ? '不错，再练一遍更稳' : '再听一遍，慢慢跟读');
    if (score < .8) el.classList.add('mid');
  }
  function selfCheck(msg) {
    var box = $('#practiceResult');
    box.hidden = false;
    $('#resultTitle').textContent = msg ? '语音识别暂不可用' : '当前环境不支持语音识别';
    $('#resultText').textContent = msg || '可以先听一遍，跟读后自己判断：';
    $('#resultScore').textContent = '';
    if (!box.querySelector('.self-check')) {
      var d = document.createElement('div');
      d.className = 'self-check';
      d.innerHTML = '<button id="selfOk">我读对了</button><button id="selfAgain">再练一次</button>';
      box.appendChild(d);
      $('#selfOk').addEventListener('click', function () { toast('很好！'); nextLine(); });
      $('#selfAgain').addEventListener('click', function () { listenLine(); });
    }
  }
  function nextLine() {
    practiceIdx = (practiceIdx + 1) % current.lines.length;
    renderPractice();
    practiceAutoListen();
  }
  function listenLine() {
    stopChain();
    var t = ++playToken;
    speakLine(current.lines[practiceIdx], t, null);
  }
  /** 自动连读：跟读页切到新句子时自动先听一遍，不必再点「听这句」 */
  function practiceAutoListen() {
    if (!state.autoChain) return;
    if (!$('#view-practice').classList.contains('active')) return;
    setTimeout(function () { if (state.autoChain) listenLine(); }, 240);
  }
  /* 跟读识别：走 SafeSpeech 原生插件（全程异常兜底，绝不闪退）。
     旧版调用社区插件的 popup:true 会启动系统语音搜索 Activity，国产 ROM 上常因
     ActivityNotFoundException 未捕获而整包崩溃，此处已彻底移除该路径。 */
  var ASR_REASON = {
    NO_SERVICE: '这台设备没有可用的系统语音识别服务（国内定制系统很常见），已自动切换为自评跟读，不会闪退。',
    NO_PERMISSION: '没有获得麦克风权限，可在「设置 - 应用 - 每日英语对话 - 权限」里允许后重试，现在先自评跟读。',
    TIMEOUT: '识别超时，未收到结果，已切换为自评跟读。',
    BUSY: '上一次识别还没结束，稍等一下再点麦克风。',
    STOPPED: '识别已停止。'
  };
  function asrReasonText(reason) {
    if (ASR_REASON[reason]) return ASR_REASON[reason];
    if (reason && reason.indexOf('START_ERROR') === 0) return '系统语音服务启动失败，已切换为自评跟读。';
    if (reason && reason.indexOf('ERR_') === 0) return '系统语音识别返回错误（' + reason.slice(4) + '），已切换为自评跟读，可再试一次。';
    return '未识别到语音，可以再读一次，或直接用自评模式。';
  }
  function nativeRecognition(asr) {
    var btn = $('#btnMic');
    if (btn.classList.contains('listening')) return;
    btn.classList.add('listening');
    $('#practiceHint').textContent = '正在检查语音识别能力……';

    function done() { btn.classList.remove('listening'); }
    function fallback(msg) {
      done();
      selfCheck(msg);
      $('#practiceHint').textContent = '点「我读对了」继续，或再听一遍';
    }

    function listen() {
      $('#practiceHint').textContent = '正在听…… 请读出上面的英文句子（约 12 秒）';
      var timer = setTimeout(function () { settle(function () { fallback('识别未响应，已切换为自评跟读。'); }); }, 16000);
      var settled = false;
      function settle(fn) { if (settled) return; settled = true; clearTimeout(timer); fn(); }

      asr.listen({ language: 'en-US' }).then(function (res) {
        settle(function () {
          done();
          var matches = (res && res.matches) || [];
          if (!matches.length) { selfCheck(asrReasonText(res && res.reason)); $('#practiceHint').textContent = '点「我读对了」继续，或再听一遍'; return; }
          var best = 0;
          matches.forEach(function (m) { best = Math.max(best, similarity(String(m), current.lines[practiceIdx].en)); });
          showResult(matches[0] || '', best);
          $('#practiceHint').textContent = '点麦克风再读一次，或切换下一句';
        });
      }).catch(function () {
        settle(function () { fallback('语音识别调用失败，已切换为自评跟读。'); });
      });
      // 超时后主动结束原生侧听写，避免 recognizer 长期占用麦克风
      setTimeout(function () { if (asr.stop) { try { asr.stop(); } catch (e) {} } }, 16500);
    }

    asr.check().then(function (st) {
      if (!st || !st.available) { fallback(ASR_REASON.NO_SERVICE); return; }
      if (st.granted) { listen(); return; }
      return asr.request().then(function (r) {
        if (r && r.granted) { listen(); return; }
        fallback(ASR_REASON.NO_PERMISSION);
      });
    }).catch(function () { fallback('语音识别初始化失败，已切换为自评跟读。'); });
  }
  function startRecognition() {
    var asr = nativeASR();
    if (asr) { nativeRecognition(asr); return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { selfCheck(); return; }
    var rec;
    try { rec = new SR(); } catch (e) { selfCheck(); return; }
    rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 1;
    var btn = $('#btnMic');
    btn.classList.add('listening');
    $('#practiceHint').textContent = '正在听…… 请读出上面的英文句子';
    rec.onresult = function (e) {
      var heard = e.results[0][0].transcript;
      showResult(heard, similarity(heard, current.lines[practiceIdx].en));
      $('#practiceHint').textContent = '点麦克风再读一次，或切换下一句';
    };
    rec.onerror = function () { btn.classList.remove('listening'); selfCheck(); };
    rec.onend = function () { btn.classList.remove('listening'); };
    try { rec.start(); } catch (e) { btn.classList.remove('listening'); selfCheck(); }
  }

  /* ---------------- 事件绑定 ---------------- */
  function bind() {
    $$('#bottomNav .nav-item').forEach(function (b) {
      b.addEventListener('click', function () {
        stopChain();
        $$('#bottomNav .nav-item').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        $$('.view').forEach(function (v) { v.classList.remove('active'); });
        var v = b.dataset.view;
        $('#view-' + v).classList.add('active');
        $('#barTitle').textContent = { today: '每日英语对话', practice: '跟读练习', history: '对话历史' }[v];
        if (v === 'history') renderDialogueHistory();
        if (v === 'today' && state.autoPlay) setTimeout(playAll, 350);
        if (v === 'practice' && state.autoChain) setTimeout(practiceAutoListen, 260);
      });
    });

    $('#btnSettings').addEventListener('click', function () { $('#settingsWrap').hidden = false; });
    $('#sheetMask').addEventListener('click', function () { $('#settingsWrap').hidden = true; });

    $('#fontRange').addEventListener('input', function () { state.fontEn = Number(this.value); applyFont(); save(SET_KEY, state); scheduleFit(); });
    $('#btnFontMinus').addEventListener('click', function () { state.fontEn = Math.max(13, state.fontEn - 1); applyFont(); save(SET_KEY, state); scheduleFit(); toast('英文 ' + state.fontEn + ' px'); });
    $('#btnFontPlus').addEventListener('click', function () { state.fontEn = Math.min(30, state.fontEn + 1); applyFont(); save(SET_KEY, state); scheduleFit(); toast('英文 ' + state.fontEn + ' px'); });
    $('#rateEnRange').addEventListener('input', function () { state.rateEn = Number(this.value); $('#rateEnValue').textContent = state.rateEn.toFixed(1) + ' x'; save(SET_KEY, state); });
    $('#rateZhRange').addEventListener('input', function () { state.rateZh = Number(this.value); $('#rateZhValue').textContent = state.rateZh.toFixed(1) + ' x'; save(SET_KEY, state); });
    $('#showZh').addEventListener('change', function () { state.showZh = this.checked; save(SET_KEY, state); renderToday(); });
    $('#autoPlay').addEventListener('change', function () { state.autoPlay = this.checked; save(SET_KEY, state); });
    $('#autoChain').addEventListener('change', function () {
      state.autoChain = this.checked; save(SET_KEY, state);
      if (!state.autoChain) stopChain();
      toast(state.autoChain ? '自动连读已开启：播完自动继续' : '自动连读已关闭');
    });
    $('#btnReset').addEventListener('click', function () {
      state = Object.assign({}, DEFAULTS); save(SET_KEY, state); applySettingsToUI(); applyAutoNext();
      resetSeen(); generateToday(); toast('已恢复默认');
    });

    $$('#countSeg button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.lineCount = Number(b.dataset.count); save(SET_KEY, state); syncCount();
        practiceIdx = 0; stopChain(); generateToday(); toast('每组 ' + state.lineCount + ' 句');
      });
    });
    $('#autoNext').addEventListener('change', function () {
      state.autoNext = this.checked; save(SET_KEY, state); syncAutoMode(); applyAutoNext();
      toast(state.autoNext ? '自动换组已开启' : '自动换组已关闭');
    });
    $$('#autoNextModeSeg button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.autoNextMode = b.dataset.mode; save(SET_KEY, state); syncAutoMode(); applyAutoNext();
        toast('自动换组：' + b.textContent);
      });
    });
    $('#btnClearDialogueHistory').addEventListener('click', function () {
      save(DLG_HIST_KEY, []);
      histDetail = null;
      $('#historyDetailCard').hidden = true;
      renderDialogueHistory();
      toast('已清空对话历史');
    });
    $('#btnPlayHistory').addEventListener('click', playHistoryGroup);

    $$('#orderSeg button, #settingsOrder button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.order = b.dataset.order; save(SET_KEY, state); syncOrder(state.order);
        stopChain(); $('#playerStatus').textContent = '按当前顺序逐句朗读 · ' + orderLabel(state.order);
        toast('切换为：' + orderLabel(state.order));
      });
    });

    $('#btnShuffle').addEventListener('click', function () { shiftGroup(1, '已换一组'); });
    $('#btnPlayAll').addEventListener('click', playAll);
    $('#btnStop').addEventListener('click', function () { stopChain(); toast('已停止'); });

    $('#btnPrev').addEventListener('click', function () { practiceIdx = (practiceIdx - 1 + current.lines.length) % current.lines.length; stopChain(); renderPractice(); practiceAutoListen(); });
    $('#btnNext').addEventListener('click', function () { stopChain(); nextLine(); });
    $('#btnToggleZh').addEventListener('click', function () {
      practiceZhHidden = !practiceZhHidden;
      if (!practiceZhHidden && !state.showZh) {
        state.showZh = true; $('#showZh').checked = true; save(SET_KEY, state);
        renderToday(); return;
      }
      renderPractice();
    });
    $('#btnListenPractice').addEventListener('click', listenLine);
    $('#btnMic').addEventListener('click', startRecognition);

    bindSwipe();
    // 旋转、分屏、键盘弹出都可能改变可用宽度：重算缩放 → 字号 → 一屏压缩
    var vpTimer = null;
    function onViewportChange() { applyUiScale(); applyFont(); scheduleFit(); }
    function scheduleViewport() { clearTimeout(vpTimer); vpTimer = setTimeout(onViewportChange, 80); }
    window.addEventListener('resize', scheduleViewport);
    window.addEventListener('orientationchange', function () { setTimeout(scheduleViewport, 200); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', scheduleViewport);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopChain(); });
    // 跨 0 点自动刷新
    setInterval(function () {
      var k = dayKey();
      if (k !== currentKey) {
        currentKey = k;
        offset = 0; save(OFFSET_KEY, offset);   // 每天从全新起点开始，防止偏移长期累积
        stopChain(); generateToday(); toast('新的一天，对话已更新');
      }
    }, 30000);
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    if (!DIALOGUES.length) { document.body.innerHTML = '<p style="padding:24px">语料加载失败</p>'; return; }
    applyUiScale();
    applySettingsToUI();
    if (!state.category) state.category = 'all';
    generateToday();
    renderDialogueHistory();
    bind();
    applyAutoNext();
    if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
    // Capacitor APK 内资源已在本地 assets，不注册 SW，避免升级后读到缓存里的旧版 JS
    if ('serviceWorker' in navigator && !capacitor() && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
    // 兼容曾注册过 SW 的旧版本：主动注销并清空缓存
    if (navigator.serviceWorker && typeof navigator.serviceWorker.getRegistrations === 'function' && capacitor()) {
      navigator.serviceWorker.getRegistrations()
        .then(function (rs) { rs.forEach(function (r) { r.unregister(); }); }).catch(function () {});
      if (window.caches && caches.keys) caches.keys().then(function (ks) {
        ks.forEach(function (k) { caches.delete(k); });
      }).catch(function () {});
    }
  }
  init();
})();
