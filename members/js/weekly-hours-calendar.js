/* TriMED members weekly hours calendar — shared via Firebase RTDB (see calendar-config.js). */
(function () {
  'use strict';

  var HOUR_START = 8;
  var HOUR_END = 21; /* inclusive display through this hour */
  var DAY_MS = 86400000;

  var MEMBER_COLORS = {
    johnnylin99: '#1d4ed8',
    EdelineY: '#0d9488',
    alexye7: '#d97706',
    Minori135: '#e11d48'
  };

  var state = {
    user: null,
    weekAnchor: startOfWeek(new Date()), /* Monday */
    entries: {}, /* id -> entry */
    status: 'idle',
    unsub: null,
    pollTimer: null,
    chromeBound: false
  };

  function cfg() {
    return window.TRIMED_CALENDAR_CONFIG || {};
  }

  function storeReady() {
    var c = cfg();
    return c.provider === 'firebase' && !!(c.databaseURL && String(c.databaseURL).trim());
  }

  function colorFor(user) {
    if (MEMBER_COLORS[user]) return MEMBER_COLORS[user];
    var h = 0;
    for (var i = 0; i < user.length; i++) h = (h * 31 + user.charCodeAt(i)) >>> 0;
    return 'hsl(' + (h % 360) + ' 62% 42%)';
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function toISODate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function startOfWeek(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var day = (x.getDay() + 6) % 7; /* Mon=0 */
    x.setDate(x.getDate() - day);
    return x;
  }

  function addDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  }

  function entryId(user, date, hour) {
    return user + '|' + date + '|' + hour;
  }

  function weekDates() {
    var out = [];
    for (var i = 0; i < 7; i++) out.push(addDays(state.weekAnchor, i));
    return out;
  }

  function rootUrl() {
    var c = cfg();
    var base = String(c.databaseURL).replace(/\/+$/, '');
    var path = (c.rootPath || 'trimedWeeklyHours').replace(/^\/+|\/+$/g, '');
    return base + '/' + path;
  }

  function entriesUrl() {
    return rootUrl() + '/entries.json';
  }

  async function fetchEntries() {
    var res = await fetch(entriesUrl() + '?ts=' + Date.now(), { cache: 'no-store' });
    if (res.status === 404) return {};
    if (!res.ok) throw new Error('HTTP ' + res.status);
    var data = await res.json();
    return data && typeof data === 'object' ? data : {};
  }

  async function putEntry(id, entry) {
    var res = await fetch(rootUrl() + '/entries/' + encodeURIComponent(id) + '.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    /* ensure schema marker exists */
    fetch(rootUrl() + '/schemaVersion.json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: '1'
    }).catch(function () { /* ignore */ });
  }

  async function deleteEntry(id) {
    var res = await fetch(rootUrl() + '/entries/' + encodeURIComponent(id) + '.json', {
      method: 'DELETE'
    });
    if (!res.ok && res.status !== 404) throw new Error('HTTP ' + res.status);
  }

  function setStatus(kind, en, zh) {
    var el = document.getElementById('hours-status');
    if (!el) return;
    el.dataset.kind = kind || '';
    el.querySelector('.en').textContent = en || '';
    el.querySelector('.zh').textContent = zh || '';
  }

  function renderLegend() {
    var host = document.getElementById('hours-legend');
    if (!host) return;
    var users = {};
    Object.keys(state.entries).forEach(function (id) {
      var e = state.entries[id];
      if (e && e.user) users[e.user] = true;
    });
    if (state.user) users[state.user] = true;
    var names = Object.keys(users).sort();
    host.innerHTML = '';
    names.forEach(function (u) {
      var item = document.createElement('span');
      item.className = 'hours-legend-item';
      item.innerHTML = '<i style="background:' + colorFor(u) + '"></i>' +
        '<span class="hours-legend-name"></span>';
      item.querySelector('.hours-legend-name').textContent = u + (u === state.user ? '' : '');
      if (u === state.user) item.classList.add('is-me');
      host.appendChild(item);
    });
  }

  function renderGrid() {
    var head = document.getElementById('hours-head');
    var body = document.getElementById('hours-body');
    var label = document.getElementById('hours-week-label');
    if (!head || !body) return;

    var days = weekDates();
    var end = days[6];
    if (label) {
      label.querySelector('.en').textContent =
        toISODate(days[0]) + ' → ' + toISODate(end);
      label.querySelector('.zh').textContent =
        toISODate(days[0]) + ' → ' + toISODate(end);
    }

    var dayNamesEn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var dayNamesZh = ['一', '二', '三', '四', '五', '六', '日'];

    head.innerHTML = '<th class="hours-corner"><span class="en">Time</span><span class="zh">時間</span></th>';
    days.forEach(function (d, i) {
      var th = document.createElement('th');
      th.innerHTML =
        '<span class="en">' + dayNamesEn[i] + '</span>' +
        '<span class="zh">週' + dayNamesZh[i] + '</span>' +
        '<small>' + pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()) + '</small>';
      head.appendChild(th);
    });

    body.innerHTML = '';
    for (var hour = HOUR_START; hour <= HOUR_END; hour++) {
      var tr = document.createElement('tr');
      var th = document.createElement('th');
      th.textContent = pad2(hour) + ':00';
      tr.appendChild(th);

      days.forEach(function (d) {
        var date = toISODate(d);
        var td = document.createElement('td');
        td.className = 'hours-cell';
        td.dataset.date = date;
        td.dataset.hour = String(hour);

        var stack = document.createElement('div');
        stack.className = 'hours-stack';

        var marks = [];
        Object.keys(state.entries).forEach(function (id) {
          var e = state.entries[id];
          if (e && e.date === date && Number(e.hour) === hour) marks.push(e);
        });
        marks.sort(function (a, b) { return a.user.localeCompare(b.user); });

        var mine = marks.some(function (m) { return m.user === state.user; });
        if (mine) td.classList.add('is-mine');

        marks.forEach(function (m) {
          var chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'hours-chip' + (m.user === state.user ? ' is-mine' : '');
          chip.style.background = colorFor(m.user);
          chip.title = m.user + ' · ' + date + ' ' + pad2(m.hour) + ':00';
          chip.textContent = m.user;
          chip.disabled = m.user !== state.user;
          if (m.user === state.user) {
            chip.addEventListener('click', function (ev) {
              ev.stopPropagation();
              toggleSlot(date, hour);
            });
          }
          stack.appendChild(chip);
        });

        if (!mine) {
          var add = document.createElement('button');
          add.type = 'button';
          add.className = 'hours-add';
          add.setAttribute('aria-label', 'Mark TriMED hour');
          add.innerHTML = '<span class="en">+</span><span class="zh">＋</span>';
          add.addEventListener('click', function (ev) {
            ev.stopPropagation();
            toggleSlot(date, hour);
          });
          stack.appendChild(add);
        }

        td.appendChild(stack);
        td.addEventListener('click', function () { toggleSlot(date, hour); });
        tr.appendChild(td);
      });

      body.appendChild(tr);
    }

    renderLegend();
  }

  async function toggleSlot(date, hour) {
    if (!state.user) return;
    if (!storeReady()) {
      setStatus('error',
        'Shared store not configured. Set databaseURL in members/js/calendar-config.js (Firebase RTDB).',
        '共用儲存尚未設定。請在 members/js/calendar-config.js 填入 Firebase Realtime Database 的 databaseURL。');
      return;
    }
    var id = entryId(state.user, date, hour);
    try {
      setStatus('busy', 'Saving…', '儲存中…');
      if (state.entries[id]) {
        await deleteEntry(id);
        delete state.entries[id];
      } else {
        var entry = {
          user: state.user,
          date: date,
          hour: hour,
          updatedAt: new Date().toISOString()
        };
        await putEntry(id, entry);
        state.entries[id] = entry;
      }
      renderGrid();
      setStatus('ok', 'Saved to shared lab calendar.', '已寫入共用實驗室行事曆。');
    } catch (err) {
      setStatus('error',
        'Could not save (' + (err && err.message ? err.message : 'error') + '). Check Firebase URL and rules.',
        '無法儲存（' + (err && err.message ? err.message : '錯誤') + '）。請檢查 Firebase URL 與規則。');
    }
  }

  async function refresh() {
    if (!storeReady()) {
      setStatus('warn',
        'Shared Firebase store not configured yet — marks will not sync until databaseURL is set.',
        '尚未設定共用 Firebase — 在填入 databaseURL 之前無法同步標記。');
      renderGrid();
      return;
    }
    try {
      setStatus('busy', 'Syncing…', '同步中…');
      state.entries = await fetchEntries();
      renderGrid();
      setStatus('ok', 'Showing shared TriMED hours for this week.', '顯示本週共用 TriMED 時數。');
    } catch (err) {
      setStatus('error',
        'Sync failed (' + (err && err.message ? err.message : 'error') + ').',
        '同步失敗（' + (err && err.message ? err.message : '錯誤') + '）。');
      renderGrid();
    }
  }

  function stopSync() {
    if (state.pollTimer) {
      clearInterval(state.pollTimer);
      state.pollTimer = null;
    }
  }

  function startSync() {
    stopSync();
    if (!storeReady()) return;
    var ms = cfg().pollMs || 12000;
    state.pollTimer = setInterval(function () {
      fetchEntries().then(function (entries) {
        state.entries = entries;
        renderGrid();
      }).catch(function () { /* keep last good */ });
    }, ms);
  }

  function bindChrome() {
    if (state.chromeBound) return;
    state.chromeBound = true;
    var prev = document.getElementById('hours-prev');
    var next = document.getElementById('hours-next');
    var today = document.getElementById('hours-today');
    if (prev) prev.addEventListener('click', function () {
      state.weekAnchor = addDays(state.weekAnchor, -7);
      renderGrid();
    });
    if (next) next.addEventListener('click', function () {
      state.weekAnchor = addDays(state.weekAnchor, 7);
      renderGrid();
    });
    if (today) today.addEventListener('click', function () {
      state.weekAnchor = startOfWeek(new Date());
      renderGrid();
    });
  }

  window.TriMEDWeeklyHours = {
    start: function (username) {
      state.user = username;
      state.weekAnchor = startOfWeek(new Date());
      bindChrome();
      renderGrid();
      refresh().then(startSync);
    },
    stop: function () {
      stopSync();
      state.user = null;
      state.entries = {};
    }
  };
})();
