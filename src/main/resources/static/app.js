(() => {
  'use strict';

  const TZ = 'Asia/Ho_Chi_Minh';
  const DEFAULT_PRESET = 'week';
  const ISSUES = ['Leader', 'Machine', 'Material', 'Quality', 'Technical'];
  const TOTAL = '__total';
  const LOCALE = { vi: 'vi-VN', en: 'en-US', zh: 'zh-TW' };

  const I18N = {
    vi: { subtitle: 'Gọi hỗ trợ từ các chuyền sản xuất, cập nhật liên tục', today: 'Hôm nay', yesterday: 'Hôm qua', week: '7 ngày', month: '30 ngày',
      from: 'Từ', to: 'Đến', loading: 'Đang tải…', kCalls: 'Tổng cuộc gọi', kResp: 'Phản hồi trung bình', kTop: 'Gọi nhiều nhất', kPeak: 'Giờ cao điểm',
      kRepair: 'Tổng thời gian sửa chữa', perCall: 'mỗi cuộc gọi', tDay: 'Cuộc gọi theo ngày', tDept: 'Cuộc gọi theo bộ phận', tResp: 'Tổng thời gian phản hồi',
      tTime: 'Cuộc gọi theo giờ', tPie: 'Sửa chữa và phản hồi', tAvg: 'Phản hồi và sửa chữa trung bình', tAvgUnit: 'phút, 12 tháng gần nhất',
      Leader: 'Tổ trưởng', Machine: 'Máy móc', Material: 'Vật liệu', Quality: 'Chất lượng', Technical: 'Kỹ thuật', Response: 'Phản hồi', Repair: 'Sửa chữa',
      min: 'phút', hr: 'giờ', calls: 'cuộc gọi', callsShort: 'cuộc', total: 'Tổng', totalTime: 'tổng thời gian', noData: 'Chưa có dữ liệu trong khoảng này',
      noCalls: 'Chưa có cuộc gọi', dayOf: 'Ngày ', rangeTo: ' đến ', ofTotal: '% tổng số', respPrefix: 'Phản hồi ', updated: 'Cập nhật lúc ',
      offline: 'Mất kết nối hoặc khoảng ngày không hợp lệ', noSource: 'Không kết nối được nguồn dữ liệu', month1: (m) => 'T' + m },
    en: { subtitle: 'Support calls from the production lines, updated continuously', today: 'Today', yesterday: 'Yesterday', week: '7 days', month: '30 days',
      from: 'From', to: 'To', loading: 'Loading…', kCalls: 'Total calls', kResp: 'Average response', kTop: 'Most calls', kPeak: 'Peak hour',
      kRepair: 'Total repair time', perCall: 'per call', tDay: 'Calls by day', tDept: 'Calls by department', tResp: 'Total response time',
      tTime: 'Calls by hour', tPie: 'Repair vs response', tAvg: 'Average response and repair', tAvgUnit: 'minutes, last 12 months',
      Leader: 'Leader', Machine: 'Machine', Material: 'Material', Quality: 'Quality', Technical: 'Technical', Response: 'Response', Repair: 'Repair',
      min: 'min', hr: 'h', calls: 'calls', callsShort: 'calls', total: 'Total', totalTime: 'total time', noData: 'No data in this range',
      noCalls: 'No calls yet', dayOf: '', rangeTo: ' to ', ofTotal: '% of total', respPrefix: 'Response ', updated: 'Updated at ',
      offline: 'Connection lost or invalid date range', noSource: 'Data source unavailable',
      month1: (m) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] },
    zh: { subtitle: '各生產線呼叫支援，即時更新', today: '今天', yesterday: '昨天', week: '7 天', month: '30 天',
      from: '從', to: '到', loading: '載入中…', kCalls: '呼叫總數', kResp: '平均回應時間', kTop: '呼叫最多', kPeak: '尖峰時段',
      kRepair: '維修總時間', perCall: '每次呼叫', tDay: '每日呼叫次數', tDept: '各部門呼叫次數', tResp: '回應總時間',
      tTime: '每小時呼叫次數', tPie: '維修與回應', tAvg: '平均回應與維修時間', tAvgUnit: '分鐘，近 12 個月',
      Leader: '組長', Machine: '工務', Material: '物料', Quality: '品保', Technical: '技轉', Response: '回應', Repair: '維修',
      min: '分鐘', hr: '小時', calls: '次呼叫', callsShort: '次', total: '合計', totalTime: '總時間', noData: '此區間沒有資料',
      noCalls: '尚無呼叫', dayOf: '', rangeTo: ' 至 ', ofTotal: '% 佔總數', respPrefix: '回應 ', updated: '更新於 ',
      offline: '連線中斷或日期區間無效', noSource: '無法連線資料來源', month1: (m) => m + '月' }
  };
  let lang = 'vi';
  try { const saved = localStorage.getItem('andon-lang'); if (I18N[saved]) lang = saved; } catch (e) {  }
  const t = (k) => I18N[lang][k];
  const label = (k) => I18N[lang][k] || k;
  const COLOR = { Leader: '#22D3EE', Machine: '#818CF8', Material: '#FBBF24', Quality: '#34D399', Technical: '#FB7185',
                  Response: '#38BDF8', Repair: '#F59E0B' };
  const PRESETS = { today: [0, 0], yesterday: [-1, -1], week: [-7, 0], month: [-30, 0] };
  const TEXT = '#E8EEFC', MUTED = '#8EA0C4', GRID = 'rgba(140,170,255,.10)', PANEL = '#0E1626';
  const FONT = '"Segoe UI", "Inter", "Microsoft YaHei", "Noto Sans", Arial, sans-serif';
  const NOTE_KEY = { 'c-day': 'callByDay', 'c-dept': 'callByDept', 'c-resp': 'responseTime',
                     'c-time': 'callByTime', 'c-pie': 'repairVsResponse', 'c-avg': 'avgMonthly' };
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (s) => document.querySelector(s);
  const STACK = window.matchMedia('(max-width: 932px), (max-height: 480px)');
  const px = (n) => Math.round(n * (STACK.matches ? 0.8 : Math.max(0.4, Math.min(window.innerWidth / 1920, window.innerHeight / 1080))));
  const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
  const fmt = (n, d = 0) => n.toLocaleString(LOCALE[lang], { maximumFractionDigits: d });
  const dur = (min) => (min >= 120 ? fmt(min / 60, 1) + ' ' + t('hr') : fmt(min, 0) + ' ' + t('min'));

  function ymd(offset) {
    const [y, m, d] = new Date().toLocaleDateString('sv-SE', { timeZone: TZ }).split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d + offset)).toISOString().slice(0, 10);
  }
  const dm = (s) => s.slice(8, 10) + '/' + s.slice(5, 7);

  function tickClock() {
    const now = new Date();
    $('#clock').textContent = now.toLocaleTimeString('en-GB', { timeZone: TZ });
    $('#today').textContent = now.toLocaleDateString(LOCALE[lang],
      { timeZone: TZ, weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  }
  setInterval(tickClock, 1000); tickClock();

  let preset = DEFAULT_PRESET;
  const custom = { start: '', end: '' };

  function currentRange() {
    if (preset === 'custom') return { start: custom.start, end: custom.end };
    const [a, b] = PRESETS[preset];
    return { start: ymd(a), end: ymd(b) };
  }
  function markPreset() {
    document.querySelectorAll('#presets button').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.p === preset)));
  }

  const charts = {};
  let firstPaint = true, lastData = null;

  function chartOf(id) {
    if (!charts[id]) {
      const el = $('#' + id + ' .plot');
      charts[id] = echarts.init(el);
      new ResizeObserver(() => charts[id].resize()).observe(el);
    }
    return charts[id];
  }
  const base = () => ({ textStyle: { fontFamily: FONT }, animation: firstPaint && !reduceMotion, animationDuration: 700 });
  const tip = (trigger, extra) => Object.assign({
    trigger, backgroundColor: 'rgba(8,14,28,.96)', borderColor: 'rgba(140,170,255,.25)', borderWidth: 1,
    textStyle: { color: TEXT, fontSize: px(14) }, extraCssText: 'border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.5)'
  }, extra || {});
  const legend = (extra) => Object.assign({
    top: px(6), icon: 'circle', itemWidth: px(10), itemHeight: px(10), itemGap: px(16),
    textStyle: { color: MUTED, fontSize: px(14) }
  }, extra || {});
  const gridBox = (top) => ({ left: px(14), right: px(18), top: px(top || 48) + (STACK.matches ? px(22) : 0), bottom: px(10), containLabel: true });
  const catAxis = (data, every) => ({
    type: 'category', data, axisTick: { show: false }, axisLine: { lineStyle: { color: GRID } },
    axisLabel: { color: MUTED, fontSize: px(14), interval: every ? 0 : 'auto' }
  });
  const valAxis = () => ({
    type: 'value', minInterval: 1, axisLabel: { color: MUTED, fontSize: px(13) },
    splitLine: { lineStyle: { color: GRID, type: 'dashed' } }
  });

  function showEmpty(id, msg) {
    const c = chartOf(id);
    c.clear();
    c.setOption({ title: { text: msg || t('noData'), left: 'center', top: 'middle',
      textStyle: { color: MUTED, fontSize: px(17), fontWeight: 'normal', fontFamily: FONT } } }, true);
  }

  function stacked(id, rows, keyField, labelField) {
    if (!rows.length) return showEmpty(id);
    const keys = [], labelOf = {}, val = {}, total = {};
    rows.forEach((r) => {
      const k = String(r[keyField]);
      if (!(k in labelOf)) { labelOf[k] = String(r[labelField]); keys.push(k); total[k] = 0; }
      const n = num(r.calls);
      val[r.issue + '|' + k] = n; total[k] += n;
    });
    const series = ISSUES.map((i) => ({
      name: label(i), type: 'bar', stack: 't', barMaxWidth: px(42),
      itemStyle: { color: COLOR[i], borderColor: PANEL, borderWidth: 1 },
      emphasis: { focus: 'series' },
      data: keys.map((k) => val[i + '|' + k] || 0)
    }));
    series.push({
      name: TOTAL, type: 'line', silent: true, symbol: 'none', lineStyle: { opacity: 0 }, z: 10,
      data: keys.map((k) => total[k]),
      label: { show: true, position: 'top', color: TEXT, fontWeight: 600, fontSize: px(13), formatter: (p) => (p.value || '') }
    });
    chartOf(id).setOption(Object.assign(base(), {
      tooltip: tip('axis', { axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(140,170,255,.06)' } },
        formatter: (ps) => {
          const rowsHtml = ps.filter((p) => p.seriesName !== TOTAL && p.value > 0)
            .map((p) => p.marker + p.seriesName + ': <b>' + p.value + '</b>').join('<br>');
          const tot = ps.find((p) => p.seriesName === TOTAL);
          return '<b>' + ps[0].axisValueLabel + '</b><br>' + rowsHtml + '<br>' + t('total') + ': <b>' + (tot ? tot.value : 0) + '</b>';
        } }),
      legend: legend({ data: ISSUES.map((i) => label(i)) }), grid: gridBox(),
      xAxis: catAxis(keys.map((k) => labelOf[k])), yAxis: valAxis(), series
    }), true);
  }

  function donut(id, items, centerTop, centerSub, valueFmt) {
    const data = items.filter((i) => i.value > 0).map((i) => ({
      name: label(i.name), value: i.value, itemStyle: { color: COLOR[i.name] }
    }));
    if (!data.length) return showEmpty(id);
    const sum = data.reduce((s2, d) => s2 + d.value, 0);
    const pct = {};
    data.forEach((d) => { pct[d.name] = d.value * 100 / sum; });
    chartOf(id).setOption(Object.assign(base(), {
      title: { text: centerTop, subtext: centerSub, left: 'center', top: '31%', itemGap: px(4),
        textStyle: { color: TEXT, fontSize: px(30), fontWeight: 700, fontFamily: FONT },
        subtextStyle: { color: MUTED, fontSize: px(14), fontFamily: FONT } },
      tooltip: tip('item', { formatter: (p) => p.marker + p.name + ': <b>' + valueFmt(p.value) + '</b> (' + fmt(p.percent, 1) + '%)' }),
      legend: legend({ top: 'auto', bottom: px(8), itemGap: px(14),
        formatter: (n) => n + ' ' + (pct[n] !== undefined ? fmt(pct[n], pct[n] < 10 ? 1 : 0) + '%' : '') }),
      series: [{
        type: 'pie', radius: ['52%', '72%'], center: ['50%', '40%'], padAngle: 2,
        itemStyle: { borderRadius: px(6), borderColor: PANEL, borderWidth: 2 },
        label: { show: false }, labelLine: { show: false },
        emphasis: { scaleSize: px(6) },
        data
      }]
    }), true);
  }

  function responseColumns(id, rows) {
    if (!rows.length) return showEmpty(id);
    chartOf(id).setOption(Object.assign(base(), {
      tooltip: tip('axis', { axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(140,170,255,.06)' } },
        formatter: (ps) => { const r = rows[ps[0].dataIndex];
          return '<b>' + label(r.issue) + '</b><br>' + t('total') + ': <b>' + fmt(num(r.Response), 1) + '</b> ' + t('min') + '<br>' + t('calls') + ': <b>' + num(r.calls) + '</b>'; } }),
      grid: gridBox(32),
      xAxis: catAxis(rows.map((r) => label(r.issue)), true), yAxis: valAxis(),
      series: [{
        type: 'bar', barMaxWidth: px(46),
        label: { show: true, position: 'top', color: TEXT, fontWeight: 600, fontSize: px(13), formatter: (p) => fmt(p.value, 0) },
        data: rows.map((r) => ({ value: num(r.Response), itemStyle: { color: COLOR[r.issue], borderRadius: [px(6), px(6), 0, 0] } }))
      }]
    }), true);
  }

  function areas(id, d) {
    if (!d || !d.months || !d.months.length) return showEmpty(id);
    const make = (name, data, color) => ({
      name, type: 'line', smooth: true, connectNulls: true, symbol: 'circle', symbolSize: px(8), data,
      lineStyle: { color, width: px(3) }, itemStyle: { color, borderColor: PANEL, borderWidth: 2 },
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: color + '55' }, { offset: 1, color: color + '00' }]) },
      label: { show: !STACK.matches, position: 'top', color: TEXT, fontSize: px(12) }
    });
    chartOf(id).setOption(Object.assign(base(), {
      tooltip: tip('axis'), legend: legend(), grid: gridBox(),
      xAxis: Object.assign(catAxis(d.months.map((m) => t('month1')(Number(m))), true), { boundaryGap: false }),
      yAxis: Object.assign(valAxis(), { minInterval: 0 }),
      series: [make(t('Response'), d.response, COLOR.Response), make(t('Repair'), d.repair, COLOR.Repair)]
    }), true);
  }

  const shown = {};
  function setNum(id, to, dec) {
    const el = $('#' + id), from = shown[id] || 0;
    shown[id] = to;
    if (reduceMotion || from === to) { el.textContent = fmt(to, dec); return; }
    const t0 = performance.now();
    (function step(t) {
      const k = Math.min(1, (t - t0) / 500), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(from + (to - from) * e, dec);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  function renderKpis(d) {
    const calls = d.callByDept.reduce((s, r) => s + num(r.calls), 0);
    setNum('k-calls', calls, 0);
    $('#k-calls-sub').textContent = d.start === d.end ? t('dayOf') + dm(d.start) : dm(d.start) + t('rangeTo') + dm(d.end);

    const respMin = d.responseTime.reduce((s, r) => s + num(r.Response), 0);
    const respCalls = d.responseTime.reduce((s, r) => s + num(r.calls), 0);
    setNum('k-resp', respCalls ? respMin / respCalls : 0, 1);

    const top = d.callByDept.slice().sort((a, b) => num(b.calls) - num(a.calls))[0];
    if (top && num(top.calls) > 0) {
      $('#k-top').textContent = label(top.issue);
      $('#k-top').style.color = COLOR[top.issue];
      $('#k-top-sub').textContent = num(top.calls) + ' ' + t('callsShort') + ', ' + fmt(num(top.calls) * 100 / calls, 0) + t('ofTotal');
    } else { $('#k-top').textContent = '-'; $('#k-top').style.color = ''; $('#k-top-sub').textContent = t('noCalls'); }

    const byHour = {};
    d.callByTime.forEach((r) => { byHour[r.hour_num] = (byHour[r.hour_num] || 0) + num(r.calls); });
    const peak = Object.entries(byHour).sort((a, b) => b[1] - a[1])[0];
    if (peak && peak[1] > 0) {
      const h = Number(peak[0]);
      $('#k-peak').textContent = String(h).padStart(2, '0') + ':00 - ' + String(h + 1).padStart(2, '0') + ':00';
      $('#k-peak-sub').textContent = peak[1] + ' ' + t('calls');
    } else { $('#k-peak').textContent = '-'; $('#k-peak-sub').textContent = t('noCalls'); }

    const rep = d.repairVsResponse.find((r) => r.type === 'Repair');
    const rs = d.repairVsResponse.find((r) => r.type === 'Response');
    $('#k-repair').textContent = rep ? dur(num(rep.total_minutes)) : '-';
    $('#k-repair-sub').textContent = rs ? t('respPrefix') + dur(num(rs.total_minutes)) : '';
  }

  function render(d) {
    renderKpis(d);
    stacked('c-day', d.callByDay, 'sort_date', 'call_date');
    donut('c-dept', d.callByDept.map((r) => ({ name: r.issue, value: num(r.calls) })),
      String(d.callByDept.reduce((s, r) => s + num(r.calls), 0)), t('calls'), (v) => v + ' ' + t('callsShort'));
    responseColumns('c-resp', d.responseTime);
    stacked('c-time', d.callByTime, 'hour_num', 'call_hour');
    const pie = d.repairVsResponse.map((r) => ({ name: r.type, value: num(r.total_minutes) }));
    donut('c-pie', pie, dur(pie.reduce((s, r) => s + r.value, 0)), t('totalTime'), dur);
    areas('c-avg', d.avgMonthly);

    Object.keys(NOTE_KEY).forEach((id) => {
      const note = $('#' + id + ' .note');
      const err = d.errors && d.errors[NOTE_KEY[id]];
      note.hidden = !err;
      if (err) { note.textContent = t('noSource'); note.title = err; note.dataset.err = '1'; }
    });
    firstPaint = false;
  }

  let statusState = { key: 'loading', time: '', bad: false };
  function setStatus(key, bad) {
    statusState = { key, time: key === 'updated' ? new Date().toLocaleTimeString('en-GB', { timeZone: TZ }) : '', bad: !!bad };
    paintStatus();
  }
  function paintStatus() {
    const s = $('#status'), bad = statusState.bad;
    s.textContent = t(statusState.key) + statusState.time;
    s.classList.toggle('bad', !!bad);
    $('#live').classList.toggle('bad', !!bad);
  }
  function restartTick(sec) {
    const t = $('#tick');
    t.classList.remove('run'); void t.offsetWidth;
    t.style.setProperty('--dur', sec + 's');
    t.classList.add('run');
  }

  async function fetchAndRender() {
    const r = currentRange();
    const qs = new URLSearchParams();
    if (r.start) qs.set('start', r.start);
    if (r.end) qs.set('end', r.end);
    try {
      const res = await fetch('/api/dashboard' + (qs.toString() ? '?' + qs : ''), { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      lastData = await res.json();
      render(lastData);
      if (document.activeElement !== $('#start')) $('#start').value = lastData.start;
      if (document.activeElement !== $('#end')) $('#end').value = lastData.end;
      setStatus('updated', false);
    } catch (e) {
      setStatus('offline', true);
    }
  }

  let loopTimer = null;
  async function loop() {
    clearTimeout(loopTimer);
    await fetchAndRender();
    const sec = (lastData && lastData.refreshSeconds) || 60;
    restartTick(sec);
    loopTimer = setTimeout(loop, sec * 1000);
  }

  document.querySelectorAll('#presets button').forEach((b) => b.addEventListener('click', () => {
    preset = b.dataset.p; markPreset(); firstPaint = true; loop();
  }));

  let timer = null;
  function onRange() {
    const s = $('#start').value, e = $('#end').value;
    if (!s || !e) return;
    custom.start = s; custom.end = e; preset = 'custom'; markPreset();
    clearTimeout(timer);
    timer = setTimeout(() => { firstPaint = true; loop(); }, 300);
  }
  $('#start').addEventListener('change', onRange);
  $('#end').addEventListener('change', onRange);

  let rz = null;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => { if (lastData) render(lastData); }, 250);
  });

  function applyLang() {
    document.documentElement.lang = lang === 'zh' ? 'zh-TW' : lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('#langs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));
    document.title = 'Andon Call Chungjye';
    tickClock(); paintStatus();
    if (lastData) render(lastData);
  }
  document.querySelectorAll('#langs button').forEach((b) => b.addEventListener('click', () => {
    lang = b.dataset.l;
    try { localStorage.setItem('andon-lang', lang); } catch (e) {  }
    applyLang();
  }));

  markPreset();
  applyLang();
  loop();
})();
