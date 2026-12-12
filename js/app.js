(function () {
  'use strict';

  /* ======================================================
     Cấu hình & trạng thái
     ====================================================== */
  var STORAGE_KEY = 'grab-manage-v1';

  var ICONS = {
    car: '<svg viewBox="0 0 24 24"><path d="M18.9 6a1.5 1.5 0 0 0-1.4-1h-11a1.5 1.5 0 0 0-1.4 1L3 12v8a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-8zM6.5 16a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm11 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM5 11l1.5-4.5h11L19 11z"/></svg>',
    bike: '<svg viewBox="0 0 24 24"><path d="M15.5 5.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 12a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7zm5.8-10.1L13.2 8l.8.8A7 7 0 0 0 19 11V9a5 5 0 0 1-3.6-1.5l-1.9-1.9a2 2 0 0 0-1.4-.6 2 2 0 0 0-1.4.6L7.4 8.9a2 2 0 0 0 0 2.8L11 14v5h2v-6.2zM19 12a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/></svg>',
    food: '<svg viewBox="0 0 24 24"><path d="M8.1 13.3l2.8-2.8L4 3.6a4 4 0 0 0 0 5.7zm6.8-1.8c1.5.7 3.7.2 5.3-1.4 1.9-1.9 2.3-4.7.8-6.2s-4.3-1.1-6.2.8c-1.6 1.6-2.1 3.8-1.4 5.3L3.7 19.7l1.4 1.4 6.9-6.9 6.9 6.9 1.4-1.4-6.9-6.9z"/></svg>',
    box: '<svg viewBox="0 0 24 24"><path d="M12 2 3 6.5v11L12 22l9-4.5v-11zm0 2.2 6.4 3.2L12 10.6 5.6 7.4zM5 9l6 3v7.4l-6-3zm8 10.4V12l6-3v7.4z"/></svg>'
  };
  var CHECK = '<svg viewBox="0 0 24 24"><path d="M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6 11-11-1.4-1.4z"/></svg>';
  var RESET = '<svg viewBox="0 0 24 24"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>';
  var TRASH = '<svg viewBox="0 0 24 24"><path d="M9 3v1H4v2h16V4h-5V3zM6 8l1 13h10l1-13zm4 2h1v9h-1zm3 0h1v9h-1z"/></svg>';
  var IMG_ADD = '<svg viewBox="0 0 24 24"><path d="M19 13v6H5V5h6V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6zm-1-10v3h-3v2h3v3h2V8h3V6h-3V3zM6 17h12l-3.5-4.5-2.5 3-1.8-2.2z"/></svg>';

  function defaults() {
    return {
      codes: [
        { id: 'c1', name: 'car50',  price: 15, image: '' },
        { id: 'c2', name: 'carDN',  price: 15, image: '' },
        { id: 'c3', name: 'bcar68', price: 11, image: '' },
        { id: 'c4', name: 'food',   price: 8,  image: '' }
      ],
      people: [
        { id: 'p1', name: 'Jen' },
        { id: 'p2', name: 'Luna' },
        { id: 'p3', name: 'Jim' },
        { id: 'p4', name: 'Ben' }
      ],
      active: {},      // "personId|codeId": true
      history: [],     // {id, ts, personId, personName, codeId, codeName, price}
      sortDesc: true
    };
  }

  var state = load();

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults();
      var s = JSON.parse(raw);
      var d = defaults();
      return {
        codes: Array.isArray(s.codes) ? s.codes : d.codes,
        people: Array.isArray(s.people) ? s.people : d.people,
        active: s.active && typeof s.active === 'object' ? s.active : {},
        history: Array.isArray(s.history) ? s.history : [],
        sortDesc: s.sortDesc !== false
      };
    } catch (e) {
      return defaults();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      toast('Không lưu được dữ liệu (bộ nhớ trình duyệt đầy).');
    }
  }

  /* ======================================================
     Tiện ích
     ====================================================== */
  var $ = function (id) { return document.getElementById(id); };

  function uid(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtTime(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function fmtDate(d) { return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); }
  function dayKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fmtNum(n) { return Number(n || 0).toLocaleString('vi-VN'); }
  function initials(name) {
    var parts = String(name).trim().split(/\s+/);
    var s = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : String(name).slice(0, 2);
    return s.toUpperCase();
  }
  function iconFor(code) {
    var n = code.name.toLowerCase();
    if (n.indexOf('food') > -1 || n.indexOf('an') === 0) return ICONS.food;
    if (n.charAt(0) === 'b' || n.indexOf('bike') > -1 || n.indexOf('moto') > -1) return ICONS.bike;
    if (n.indexOf('car') > -1 || n.indexOf('xe') > -1) return ICONS.car;
    return ICONS.box;
  }
  function codeVisual(code) {
    return code.image
      ? '<img src="' + esc(code.image) + '" alt="">'
      : iconFor(code);
  }
  function findCode(id) { return state.codes.filter(function (c) { return c.id === id; })[0]; }
  function findPerson(id) { return state.people.filter(function (p) { return p.id === id; })[0]; }
  function cellKey(pid, cid) { return pid + '|' + cid; }

  /* ======================================================
     Bảng hành động
     ====================================================== */
  function todayEntries() {
    var k = dayKey(new Date());
    return state.history.filter(function (h) { return dayKey(new Date(h.ts)) === k; });
  }

  function renderBoard() {
    var today = todayEntries();

    // Header
    var h = '<tr class="row-code"><th class="stick"><span class="row-label">Tên</span></th>';
    state.codes.forEach(function (c) {
      h += '<th><div class="code-head"><span class="code-img">' + codeVisual(c) +
        '</span><span class="code-name">' + esc(c.name) + '</span></div></th>';
    });
    h += '<th class="col-total" rowspan="2">Tổng<span class="hide-sm"><br>hôm nay</span></th><th class="col-reset" rowspan="2">Reset</th></tr>';
    h += '<tr class="row-price"><th class="stick"><span class="row-label">Giá</span></th>';
    state.codes.forEach(function (c) {
      h += '<th><span class="price-tag">' + fmtNum(c.price) + '</span></th>';
    });
    h += '</tr>';
    $('board-head').innerHTML = h;

    // Body
    var b = '';
    state.people.forEach(function (p) {
      var rowActive = false;
      var personTotal = today
        .filter(function (e) { return e.personId === p.id; })
        .reduce(function (s, e) { return s + Number(e.price || 0); }, 0);

      b += '<tr><td class="stick"><div class="person"><span class="avatar">' + esc(initials(p.name)) +
        '</span><span>' + esc(p.name) + '</span></div></td>';
      state.codes.forEach(function (c) {
        var on = !!state.active[cellKey(p.id, c.id)];
        if (on) rowActive = true;
        b += '<td><button type="button" class="cell-btn' + (on ? ' is-on' : '') + '" data-p="' + p.id +
          '" data-c="' + c.id + '" aria-pressed="' + on + '" aria-label="' + esc(p.name + ' - ' + c.name) + '">' +
          CHECK + '</button></td>';
      });
      b += '<td class="col-total">' + fmtNum(personTotal) + '</td>';
      b += '<td><button type="button" class="reset-btn" data-reset="' + p.id + '" aria-label="Reset ' +
        esc(p.name) + '"' + (rowActive ? '' : ' disabled') + '>' + RESET + '</button></td></tr>';
    });
    $('board-body').innerHTML = b;

    // Footer: số lượt hôm nay theo mã
    var f = '<tr><td class="stick">Hôm nay</td>';
    var grand = 0;
    state.codes.forEach(function (c) {
      var list = today.filter(function (e) { return e.codeId === c.id; });
      var rev = list.reduce(function (s, e) { return s + Number(e.price || 0); }, 0);
      grand += rev;
      f += '<td>' + list.length + '<span class="hide-sm"> lượt</span><span class="foot-sub">' + fmtNum(rev) + '</span></td>';
    });
    f += '<td class="col-total">' + fmtNum(grand) + '</td><td></td></tr>';
    $('board-foot').innerHTML = f;
  }

  function renderSummary() {
    var today = todayEntries();
    var rev = today.reduce(function (s, e) { return s + Number(e.price || 0); }, 0);
    var activeCount = Object.keys(state.active).filter(function (k) { return state.active[k]; }).length;
    $('m-trips').textContent = fmtNum(today.length);
    $('m-revenue').textContent = fmtNum(rev);
    $('m-active').textContent = fmtNum(activeCount);
    $('m-total').textContent = fmtNum(state.history.length);
    var now = new Date();
    var days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
    $('today-label').textContent = days[now.getDay()] + ', ' + fmtDate(now);
  }

  /* ======================================================
     Lịch sử
     ====================================================== */
  var lastAddedId = null;

  function renderFilters() {
    var fp = $('f-person'), fc = $('f-code');
    var vp = fp.value, vc = fc.value;
    var names = {}, codes = {};
    state.people.forEach(function (p) { names[p.name] = 1; });
    state.history.forEach(function (h) { names[h.personName] = 1; codes[h.codeName] = 1; });
    state.codes.forEach(function (c) { codes[c.name] = 1; });

    fp.innerHTML = '<option value="">Tất cả tên</option>' + Object.keys(names).map(function (n) {
      return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
    }).join('');
    fc.innerHTML = '<option value="">Tất cả mã</option>' + Object.keys(codes).map(function (n) {
      return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
    }).join('');
    fp.value = names[vp] ? vp : '';
    fc.value = codes[vc] ? vc : '';

    // Ngày: chỉ liệt kê những ngày có lịch sử, mới nhất trước
    var fd = $('f-date'), vd = fd.value;
    var days = {};
    state.history.forEach(function (h) {
      var k = dayKey(new Date(h.ts));
      days[k] = (days[k] || 0) + 1;
    });
    var now = new Date();
    var todayK = dayKey(now);
    var yestK = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
    fd.innerHTML = '<option value="">Tất cả ngày</option>' + Object.keys(days).sort().reverse().map(function (k) {
      var p = k.split('-');
      var label = Number(p[2]) + '/' + Number(p[1]) + '/' + p[0];
      if (k === todayK) label = 'Hôm nay · ' + label;
      else if (k === yestK) label = 'Hôm qua · ' + label;
      return '<option value="' + k + '">' + label + ' (' + days[k] + ')</option>';
    }).join('');
    fd.value = days[vd] ? vd : '';
  }

  function filteredHistory() {
    var fp = $('f-person').value, fc = $('f-code').value, fd = $('f-date').value;
    return state.history.filter(function (h) {
      if (fp && h.personName !== fp) return false;
      if (fc && h.codeName !== fc) return false;
      if (fd && dayKey(new Date(h.ts)) !== fd) return false;
      return true;
    });
  }

  function renderHistory() {
    var list = filteredHistory().slice().sort(function (a, b) {
      return state.sortDesc ? b.ts - a.ts : a.ts - b.ts;
    });

    // màu theo ngày: xoay vòng a/b/c theo thứ tự thời gian, ổn định khi đổi sắp xếp
    var allDays = {};
    state.history.forEach(function (h) { allDays[dayKey(new Date(h.ts))] = 1; });
    var dayOrder = Object.keys(allDays).sort();
    var cls = ['day-a', 'day-b', 'day-c'];

    var html = '', prevDay = null;
    list.forEach(function (h) {
      var d = new Date(h.ts);
      var k = dayKey(d);
      if (k !== prevDay) {
        html += '<tr class="day-sep"><td colspan="6">' + fmtDate(d) + '</td></tr>';
        prevDay = k;
      }
      var c = cls[dayOrder.indexOf(k) % cls.length];
      html += '<tr class="' + c + (h.id === lastAddedId ? ' is-new' : '') + '">' +
        '<td class="t-time">' + fmtTime(d) + '</td>' +
        '<td>' + fmtDate(d) + '</td>' +
        '<td>' + esc(h.personName) + '</td>' +
        '<td><span class="code-chip">' + esc(h.codeName) + '</span></td>' +
        '<td class="num">' + fmtNum(h.price) + '</td>' +
        '<td class="col-del"><button type="button" class="del-btn" data-del="' + h.id + '" aria-label="Xóa bản ghi">' +
        TRASH + '</button></td></tr>';
    });
    $('history-body').innerHTML = html;
    $('history-empty').hidden = list.length > 0;
    $('history-count').textContent = list.length === state.history.length
      ? fmtNum(list.length) + ' bản ghi'
      : fmtNum(list.length) + ' / ' + fmtNum(state.history.length) + ' bản ghi';
    $('sort-label').textContent = state.sortDesc ? 'Mới nhất' : 'Cũ nhất';
    lastAddedId = null;
  }

  /* ======================================================
     Thống kê
     ====================================================== */
  var statsTab = 'month';
  var MONTHS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
  var WEEK = [ // thứ tự hiển thị T2 → CN, kèm getDay()
    { d: 1, s: 'T2', l: 'Thứ hai' }, { d: 2, s: 'T3', l: 'Thứ ba' }, { d: 3, s: 'T4', l: 'Thứ tư' },
    { d: 4, s: 'T5', l: 'Thứ năm' }, { d: 5, s: 'T6', l: 'Thứ sáu' }, { d: 6, s: 'T7', l: 'Thứ bảy' },
    { d: 0, s: 'CN', l: 'Chủ nhật' }
  ];
  var PERIODS = [
    { name: 'Sáng (5h–11h)', from: 5, to: 11 },
    { name: 'Trưa (11h–14h)', from: 11, to: 14 },
    { name: 'Chiều (14h–18h)', from: 14, to: 18 },
    { name: 'Tối (18h–22h)', from: 18, to: 22 },
    { name: 'Đêm (22h–5h)', from: 22, to: 29 }
  ];

  function sum(list) { return list.reduce(function (s, e) { return s + Number(e.price || 0); }, 0); }
  function kpi(label, value, sub) {
    return '<div class="kpi"><div class="kpi__label">' + label + '</div><div class="kpi__value">' + value +
      '</div>' + (sub ? '<div class="kpi__sub">' + sub + '</div>' : '') + '</div>';
  }
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); }

  function statsSource() {
    var code = $('s-code').value;
    return state.history.filter(function (h) { return !code || h.codeName === code; });
  }
  function inRange(list) {
    var days = Number($('s-range').value);
    if (!days) return list;
    var from = startOfDay(new Date()) - (days - 1) * 86400000;
    return list.filter(function (h) { return h.ts >= from; });
  }

  // đếm số lần mỗi thứ xuất hiện trong khoảng (để tính trung bình)
  function weekdayOccurrences(list) {
    var occ = [0, 0, 0, 0, 0, 0, 0];
    if (!list.length) return occ;
    var days = Number($('s-range').value);
    var end = startOfDay(new Date());
    var start = days ? end - (days - 1) * 86400000
      : startOfDay(new Date(Math.min.apply(null, list.map(function (h) { return h.ts; }))));
    for (var t = start; t <= end; t += 86400000) occ[new Date(t).getDay()]++;
    return occ;
  }

  function drawChart(items, dense) {
    var max = Math.max.apply(null, items.map(function (i) { return i.value; }).concat([0]));
    var sorted = items.map(function (i) { return i.value; }).filter(function (v) { return v > 0; })
      .sort(function (a, b) { return b - a; });
    var topCut = sorted.length ? sorted[Math.min(dense ? 2 : 0, sorted.length - 1)] : Infinity;

    var chart = $('stats-chart');
    chart.className = 'chart' + (dense ? ' chart--dense' : '');
    chart.innerHTML = items.map(function (i) {
      var h = max ? Math.round(i.value / max * 100) : 0;
      var cls = 'bar-col' + (i.value > 0 && i.value >= topCut ? ' is-top' : '') +
        (i.value === 0 ? ' is-zero' : '') + (i.current ? ' is-current' : '');
      return '<div class="' + cls + '" title="' + esc(i.title) + '">' +
        '<div class="bar-area">' + (i.value > 0 ? '<span class="bar-val">' + fmtNum(i.value) + '</span>' : '') +
        '<div class="bar" style="height:' + h + '%"></div></div>' +
        '<span class="bar-lbl">' + i.label + '</span></div>';
    }).join('');
  }

  function renderStatsMonth() {
    var year = Number($('s-year').value) || new Date().getFullYear();
    var now = new Date();
    var list = statsSource().filter(function (h) { return new Date(h.ts).getFullYear() === year; });
    var months = MONTHS.map(function (m, idx) {
      var l = list.filter(function (h) { return new Date(h.ts).getMonth() === idx; });
      return { idx: idx, rev: sum(l), count: l.length };
    });
    var total = sum(list);
    var best = months.slice().sort(function (a, b) { return b.rev - a.rev; })[0];
    var elapsed = year === now.getFullYear() ? now.getMonth() + 1 : (year < now.getFullYear() ? 12 : 0);
    var avg = elapsed ? total / elapsed : 0;

    $('stats-kpis').innerHTML =
      kpi('Tổng doanh thu năm ' + year, fmtNum(total), fmtNum(list.length) + ' lượt') +
      kpi('Tháng cao nhất', best.rev ? 'Tháng ' + (best.idx + 1) : '—', best.rev ? fmtNum(best.rev) + ' · ' + best.count + ' lượt' : '') +
      kpi('Trung bình / tháng', fmtNum(Math.round(avg)), elapsed ? 'tính trên ' + elapsed + ' tháng' : '');

    drawChart(months.map(function (m) {
      return {
        label: MONTHS[m.idx], value: m.rev,
        current: year === now.getFullYear() && m.idx === now.getMonth(),
        title: 'Tháng ' + (m.idx + 1) + '/' + year + ': ' + fmtNum(m.rev) + ' · ' + m.count + ' lượt'
      };
    }), false);

    var note = '';
    if (year === now.getFullYear()) {
      var cur = months[now.getMonth()].rev;
      var prev = now.getMonth() > 0 ? months[now.getMonth() - 1].rev
        : sum(statsSource().filter(function (h) { var d = new Date(h.ts); return d.getFullYear() === year - 1 && d.getMonth() === 11; }));
      note = 'Tháng này: <b>' + fmtNum(cur) + '</b>';
      if (prev) {
        var pct = Math.round((cur - prev) / prev * 100);
        note += ' — ' + (pct >= 0 ? 'tăng ' : 'giảm ') + '<b>' + Math.abs(pct) + '%</b> so với tháng trước (' + fmtNum(prev) + ')';
      }
    }
    $('stats-note').innerHTML = note;
  }

  function renderStatsHour() {
    var list = inRange(statsSource());
    var hours = [];
    for (var i = 0; i < 24; i++) hours.push({ h: i, list: [] });
    list.forEach(function (e) { hours[new Date(e.ts).getHours()].list.push(e); });

    var best = hours.slice().sort(function (a, b) { return b.list.length - a.list.length; })[0];
    var periods = PERIODS.map(function (p) {
      var c = 0;
      for (var x = p.from; x < p.to; x++) c += hours[x % 24].list.length;
      return { name: p.name, count: c };
    }).sort(function (a, b) { return b.count - a.count; });

    $('stats-kpis').innerHTML =
      kpi('Giờ đông nhất', best.list.length ? pad(best.h) + ':00–' + pad((best.h + 1) % 24) + ':00' : '—',
        best.list.length ? best.list.length + ' lượt · ' + fmtNum(sum(best.list)) : '') +
      kpi('Buổi đông nhất', periods[0].count ? periods[0].name : '—', periods[0].count ? periods[0].count + ' lượt' : '') +
      kpi('Tổng lượt', fmtNum(list.length), fmtNum(sum(list)));

    var nowH = new Date().getHours();
    drawChart(hours.map(function (x) {
      return {
        label: x.h % 3 === 0 ? x.h + 'h' : '', value: x.list.length, current: x.h === nowH,
        title: pad(x.h) + ':00–' + pad(x.h) + ':59: ' + x.list.length + ' lượt · ' + fmtNum(sum(x.list))
      };
    }), true);

    var top3 = hours.filter(function (x) { return x.list.length; })
      .sort(function (a, b) { return b.list.length - a.list.length; }).slice(0, 3);
    $('stats-note').innerHTML = top3.length
      ? 'Top khung giờ: ' + top3.map(function (x) { return '<b>' + pad(x.h) + 'h</b> (' + x.list.length + ')'; }).join(', ')
      : '';
  }

  function renderStatsWeekday() {
    var list = inRange(statsSource());
    var occ = weekdayOccurrences(list);
    var data = WEEK.map(function (w) {
      var l = list.filter(function (e) { return new Date(e.ts).getDay() === w.d; });
      return { w: w, list: l, avg: occ[w.d] ? l.length / occ[w.d] : 0 };
    });
    var byCount = data.slice().sort(function (a, b) { return b.list.length - a.list.length; });
    var best = byCount[0], worst = byCount[byCount.length - 1];
    var weekend = data[5].list.length + data[6].list.length;

    $('stats-kpis').innerHTML =
      kpi('Ngày đông nhất', best.list.length ? best.w.l : '—',
        best.list.length ? best.list.length + ' lượt · TB ' + best.avg.toFixed(1) + ' lượt/ngày' : '') +
      kpi('Ngày vắng nhất', list.length ? worst.w.l : '—', list.length ? worst.list.length + ' lượt' : '') +
      kpi('Cuối tuần', list.length ? Math.round(weekend / list.length * 100) + '%' : '—', list.length ? weekend + ' / ' + list.length + ' lượt' : '');

    var today = new Date().getDay();
    drawChart(data.map(function (x) {
      return {
        label: x.w.s, value: x.list.length, current: x.w.d === today,
        title: x.w.l + ': ' + x.list.length + ' lượt · ' + fmtNum(sum(x.list)) + ' · TB ' + x.avg.toFixed(1) + ' lượt/ngày'
      };
    }), false);

    $('stats-note').innerHTML = list.length
      ? 'Trung bình mỗi ngày: ' + data.map(function (x) { return x.w.s + ' <b>' + x.avg.toFixed(1) + '</b>'; }).join(' · ')
      : '';
  }

  function renderStatsControls() {
    var ys = $('s-year'), sc = $('s-code');
    var vy = ys.value, vc = sc.value;
    var years = {};
    years[new Date().getFullYear()] = 1;
    state.history.forEach(function (h) { years[new Date(h.ts).getFullYear()] = 1; });
    ys.innerHTML = Object.keys(years).sort().reverse().map(function (y) {
      return '<option value="' + y + '">Năm ' + y + '</option>';
    }).join('');
    ys.value = years[vy] ? vy : String(new Date().getFullYear());

    var codes = {};
    state.codes.forEach(function (c) { codes[c.name] = 1; });
    state.history.forEach(function (h) { codes[h.codeName] = 1; });
    sc.innerHTML = '<option value="">Tất cả mã</option>' + Object.keys(codes).map(function (n) {
      return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
    }).join('');
    sc.value = codes[vc] ? vc : '';
  }

  function renderStats() {
    $('s-year').hidden = statsTab !== 'month';
    $('s-range').hidden = statsTab === 'month';
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
      var on = t.getAttribute('data-tab') === statsTab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on);
    });
    if (statsTab === 'month') renderStatsMonth();
    else if (statsTab === 'hour') renderStatsHour();
    else renderStatsWeekday();
  }

  function renderAll() {
    renderSummary();
    renderBoard();
    renderFilters();
    renderHistory();
    renderStatsControls();
    renderStats();
  }

  /* ======================================================
     Hành động
     ====================================================== */
  function toggleCell(pid, cid, btn) {
    var key = cellKey(pid, cid);
    var p = findPerson(pid), c = findCode(cid);
    if (!p || !c) return;

    if (state.active[key]) {
      delete state.active[key];
      save();
      renderAll();
      toast('Đã tắt ' + p.name + ' · ' + c.name);
      return;
    }

    var entry = {
      id: uid('h'),
      ts: Date.now(),
      personId: p.id,
      personName: p.name,
      codeId: c.id,
      codeName: c.name,
      price: Number(c.price) || 0
    };
    state.active[key] = true;
    state.history.push(entry);
    lastAddedId = entry.id;
    save();
    renderAll();

    var newBtn = document.querySelector('.cell-btn[data-p="' + pid + '"][data-c="' + cid + '"]');
    if (newBtn) newBtn.classList.add('flash');

    var d = new Date(entry.ts);
    toast('Đã ghi: ' + fmtTime(d) + ' ' + fmtDate(d) + ' ' + p.name + ' ' + c.name, function () {
      state.history = state.history.filter(function (h) { return h.id !== entry.id; });
      delete state.active[key];
      save();
      renderAll();
      toast('Đã hoàn tác');
    });
  }

  function resetRow(pid) {
    var prev = JSON.parse(JSON.stringify(state.active));
    Object.keys(state.active).forEach(function (k) {
      if (k.split('|')[0] === pid) delete state.active[k];
    });
    save();
    renderAll();
    var p = findPerson(pid);
    toast('Đã reset ' + (p ? p.name : ''), function () { state.active = prev; save(); renderAll(); });
  }

  function resetAll() {
    var count = Object.keys(state.active).length;
    if (!count) { toast('Không có ô nào đang bật'); return; }
    var prev = state.active;
    state.active = {};
    save();
    renderAll();
    toast('Đã tắt tất cả (' + count + ' ô)', function () { state.active = prev; save(); renderAll(); });
  }

  function deleteEntry(id) {
    var idx = -1;
    state.history.forEach(function (h, i) { if (h.id === id) idx = i; });
    if (idx < 0) return;
    var removed = state.history.splice(idx, 1)[0];
    save();
    renderAll();
    toast('Đã xóa bản ghi', function () {
      state.history.splice(idx, 0, removed);
      save();
      renderAll();
    });
  }

  function exportCSV() {
    var list = filteredHistory().slice().sort(function (a, b) { return a.ts - b.ts; });
    if (!list.length) { toast('Không có dữ liệu để xuất'); return; }
    var rows = [['Thời gian', 'Ngày', 'Tên', 'Mã', 'Giá']];
    list.forEach(function (h) {
      var d = new Date(h.ts);
      rows.push([fmtTime(d), fmtDate(d), h.personName, h.codeName, h.price]);
    });
    var csv = '\uFEFF' + rows.map(function (r) {
      return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'lich-su-' + dayKey(new Date()) + '.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ======================================================
     Toast
     ====================================================== */
  var toastTimer = null, toastUndo = null;
  function toast(msg, undoFn) {
    $('toast-text').textContent = msg;
    toastUndo = undoFn || null;
    $('toast-action').hidden = !undoFn;
    $('toast').classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      $('toast').classList.remove('is-show');
      toastUndo = null;
    }, undoFn ? 5000 : 2200);
  }
  $('toast-action').addEventListener('click', function () {
    var fn = toastUndo;
    toastUndo = null;
    $('toast').classList.remove('is-show');
    if (fn) fn();
  });

  /* ======================================================
     Thiết lập
     ====================================================== */
  var pendingImageCode = null;

  function openDrawer() {
    renderEditors();
    $('overlay').hidden = false;
    $('drawer').classList.add('is-open');
    $('drawer').setAttribute('aria-hidden', 'false');
  }
  function closeDrawer() {
    $('overlay').hidden = true;
    $('drawer').classList.remove('is-open');
    $('drawer').setAttribute('aria-hidden', 'true');
  }

  function renderEditors() {
    $('codes-editor').innerHTML = state.codes.map(function (c) {
      return '<div class="editor-row" data-code="' + c.id + '">' +
        '<button type="button" class="img-pick" data-img="' + c.id + '" title="' +
        (c.image ? 'Nhấn để đổi hoặc xóa ảnh' : 'Chọn ảnh cho mã') + '">' +
        (c.image ? '<img src="' + esc(c.image) + '" alt="">' : IMG_ADD) + '</button>' +
        '<input class="field" data-field="name" value="' + esc(c.name) + '" placeholder="Tên mã" maxlength="20">' +
        '<input class="field" data-field="price" type="number" inputmode="decimal" min="0" step="any" value="' +
        esc(c.price) + '" placeholder="Giá">' +
        '<button type="button" class="icon-btn" data-remove-code="' + c.id + '" aria-label="Xóa mã">' + TRASH + '</button>' +
        '</div>';
    }).join('');

    $('people-editor').innerHTML = state.people.map(function (p) {
      return '<div class="editor-row editor-row--person" data-person="' + p.id + '">' +
        '<input class="field" data-field="name" value="' + esc(p.name) + '" placeholder="Tên" maxlength="30">' +
        '<button type="button" class="icon-btn" data-remove-person="' + p.id + '" aria-label="Xóa tên">' + TRASH + '</button>' +
        '</div>';
    }).join('');
  }

  $('codes-editor').addEventListener('input', function (e) {
    var row = e.target.closest('[data-code]');
    if (!row) return;
    var c = findCode(row.getAttribute('data-code'));
    var f = e.target.getAttribute('data-field');
    if (!c || !f) return;
    if (f === 'name') c.name = e.target.value.trim() || c.name;
    if (f === 'price') c.price = Number(e.target.value) || 0;
    save();
    renderAll();
  });

  $('people-editor').addEventListener('input', function (e) {
    var row = e.target.closest('[data-person]');
    if (!row) return;
    var p = findPerson(row.getAttribute('data-person'));
    if (!p) return;
    p.name = e.target.value.trim() || p.name;
    save();
    renderAll();
  });

  $('codes-editor').addEventListener('click', function (e) {
    var img = e.target.closest('[data-img]');
    if (img) {
      var c = findCode(img.getAttribute('data-img'));
      if (c && c.image && !confirm('Đổi ảnh khác cho "' + c.name + '"?\n\nOK: chọn ảnh mới — Hủy: xóa ảnh, dùng biểu tượng mặc định')) {
        c.image = '';
        save(); renderEditors(); renderAll();
        return;
      }
      pendingImageCode = img.getAttribute('data-img');
      $('file-image').value = '';
      $('file-image').click();
      return;
    }
    var rm = e.target.closest('[data-remove-code]');
    if (rm) {
      if (state.codes.length <= 1) { toast('Cần ít nhất một mã'); return; }
      var id = rm.getAttribute('data-remove-code');
      var code = findCode(id);
      if (!confirm('Xóa mã "' + code.name + '"? Lịch sử cũ vẫn được giữ.')) return;
      state.codes = state.codes.filter(function (x) { return x.id !== id; });
      Object.keys(state.active).forEach(function (k) { if (k.split('|')[1] === id) delete state.active[k]; });
      save(); renderEditors(); renderAll();
    }
  });

  $('people-editor').addEventListener('click', function (e) {
    var rm = e.target.closest('[data-remove-person]');
    if (!rm) return;
    if (state.people.length <= 1) { toast('Cần ít nhất một tên'); return; }
    var id = rm.getAttribute('data-remove-person');
    var p = findPerson(id);
    if (!confirm('Xóa "' + p.name + '"? Lịch sử cũ vẫn được giữ.')) return;
    state.people = state.people.filter(function (x) { return x.id !== id; });
    Object.keys(state.active).forEach(function (k) { if (k.split('|')[0] === id) delete state.active[k]; });
    save(); renderEditors(); renderAll();
  });

  $('btn-add-code').addEventListener('click', function () {
    state.codes.push({ id: uid('c'), name: 'ma' + (state.codes.length + 1), price: 0, image: '' });
    save(); renderEditors(); renderAll();
    var inputs = $('codes-editor').querySelectorAll('[data-field="name"]');
    if (inputs.length) { inputs[inputs.length - 1].focus(); inputs[inputs.length - 1].select(); }
  });

  $('btn-add-person').addEventListener('click', function () {
    state.people.push({ id: uid('p'), name: 'Tên ' + (state.people.length + 1) });
    save(); renderEditors(); renderAll();
    var inputs = $('people-editor').querySelectorAll('[data-field="name"]');
    if (inputs.length) { inputs[inputs.length - 1].focus(); inputs[inputs.length - 1].select(); }
  });

  // Ảnh: thu nhỏ về 96px để lưu gọn trong trình duyệt
  $('file-image').addEventListener('change', function () {
    var file = this.files && this.files[0];
    var code = findCode(pendingImageCode);
    if (!file || !code) return;
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var size = 96;
        var canvas = document.createElement('canvas');
        canvas.width = size; canvas.height = size;
        var ctx = canvas.getContext('2d');
        var s = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
        code.image = canvas.toDataURL('image/jpeg', 0.85);
        save(); renderEditors(); renderAll();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  $('btn-factory').addEventListener('click', function () {
    if (!confirm('Khôi phục mặc định sẽ xóa toàn bộ mã, tên và lịch sử. Tiếp tục?')) return;
    state = defaults();
    save(); renderEditors(); renderAll();
    toast('Đã khôi phục mặc định');
  });

  /* ======================================================
     Sự kiện chính
     ====================================================== */
  $('board-body').addEventListener('click', function (e) {
    var cell = e.target.closest('.cell-btn');
    if (cell) { toggleCell(cell.getAttribute('data-p'), cell.getAttribute('data-c'), cell); return; }
    var rs = e.target.closest('[data-reset]');
    if (rs && !rs.disabled) resetRow(rs.getAttribute('data-reset'));
  });

  $('history-body').addEventListener('click', function (e) {
    var del = e.target.closest('[data-del]');
    if (del) deleteEntry(del.getAttribute('data-del'));
  });

  $('btn-reset-all').addEventListener('click', resetAll);
  document.querySelector('.tabs').addEventListener('click', function (e) {
    var t = e.target.closest('.tab');
    if (!t) return;
    statsTab = t.getAttribute('data-tab');
    renderStats();
  });
  ['s-year', 's-range', 's-code'].forEach(function (id) {
    $(id).addEventListener('change', renderStats);
  });
  $('btn-export').addEventListener('click', exportCSV);
  $('btn-sort').addEventListener('click', function () {
    state.sortDesc = !state.sortDesc;
    save();
    renderHistory();
  });
  ['f-person', 'f-code', 'f-date'].forEach(function (id) {
    $(id).addEventListener('change', renderHistory);
  });
  $('btn-clear-history').addEventListener('click', function () {
    if (!state.history.length) { toast('Lịch sử đang trống'); return; }
    if (!confirm('Xóa toàn bộ ' + state.history.length + ' bản ghi lịch sử?')) return;
    var prev = state.history;
    state.history = [];
    save(); renderAll();
    toast('Đã xóa lịch sử', function () { state.history = prev; save(); renderAll(); });
  });

  $('btn-settings').addEventListener('click', openDrawer);
  $('btn-close-drawer').addEventListener('click', closeDrawer);
  $('overlay').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && $('drawer').classList.contains('is-open')) closeDrawer();
  });

  // Đồng bộ khi mở nhiều tab
  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY) { state = load(); renderAll(); }
  });

  // Cập nhật số liệu "hôm nay" khi qua ngày mới
  var currentDay = dayKey(new Date());
  setInterval(function () {
    var k = dayKey(new Date());
    if (k !== currentDay) { currentDay = k; renderAll(); }
  }, 30000);

  renderAll();
})();
