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

  /* Role identity colors — med tracks use these so hours show as Med Jr / Med Sr. */
  var ROLE_COLORS = {
    'med-junior': '#0284c7', /* sky — years 1–3 pre-clinical / early */
    'med-senior': '#c2410c'  /* orange — last 3 years later clinical */
  };

  var ROLE_SHORT = {
    'med-junior': { en: 'Med Jr', zh: '醫低', fullEn: 'Med Jr (years 1–3)', fullZh: '醫低（前 3 年）' },
    'med-senior': { en: 'Med Sr', zh: '醫高', fullEn: 'Med Sr (last 3 years)', fullZh: '醫高（後 3 年）' }
  };

  var state = {
    user: null,
    roles: [],
    weekAnchor: startOfWeek(new Date()), /* Monday */
    entries: {}, /* id -> entry */
    status: 'idle',
    unsub: null,
    pollTimer: null,
    chromeBound: false
  };

  function primaryRole(roles) {
    var list = roles || [];
    if (list.indexOf('med-junior') !== -1) return 'med-junior';
    if (list.indexOf('med-senior') !== -1) return 'med-senior';
    return list[0] || null;
  }

  function roleOfEntry(entry) {
    if (entry && entry.role) return entry.role;
    if (entry && entry.user === state.user) return primaryRole(state.roles);
    return null;
  }

  function colorFor(user, role) {
    if (role && ROLE_COLORS[role]) return ROLE_COLORS[role];
    if (MEMBER_COLORS[user]) return MEMBER_COLORS[user];
    var h = 0;
    var key = String(user || '');
    for (var i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
    return 'hsl(' + (h % 360) + ' 62% 42%)';
  }

  function displayLabel(user, role) {
    var short = role && ROLE_SHORT[role];
    if (short) return short.en + ' · ' + user;
    return user;
  }

  function legendLabel(user, role) {
    var short = role && ROLE_SHORT[role];
    if (short) return short.fullEn + ' · ' + user;
    return user;
  }

  function cfg() {
    return window.TRIMED_CALENDAR_CONFIG || {};
  }

  function piBridgeCfg() {
    return window.TRIMED_MEETING_BOOKING_CONFIG || {};
  }

  function storeReady() {
    var c = cfg();
    return c.provider === 'firebase' && !!(c.databaseURL && String(c.databaseURL).trim());
  }

  function piCalendarReady() {
    var c = piBridgeCfg();
    var url = c.bookingEndpoint && String(c.bookingEndpoint).trim();
    /* Never treat a /dev test URL as a live public bridge. */
    if (!url || /\/dev\/?$/i.test(url) || url.indexOf('/macros/s/') === -1) return false;
    return c.syncMemberHoursToPiCalendar !== false;
  }

  async function postPiCalendar(payload) {
    var url = String(piBridgeCfg().bookingEndpoint || '').trim();
    if (!url || /\/dev\/?$/i.test(url)) return null;
    var body = Object.assign({
      token: piBridgeCfg().sharedToken || '',
      timezone: piBridgeCfg().timezone || 'Asia/Taipei',
      piEmail: piBridgeCfg().piEmail || 'johnnylin99@gmail.com'
    }, payload);
    if (window.TriMEDAppsScriptBridge && window.TriMEDAppsScriptBridge.postJson) {
      return window.TriMEDAppsScriptBridge.postJson(url, body);
    }
    /* Fallback if bridge script failed to load */
    var res = await fetch(url, {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body)
    });
    var text = await res.text();
    var data = null;
    try { data = JSON.parse(text); } catch (e) { data = null; }
    if (!res.ok || (data && data.ok === false)) {
      throw new Error((data && (data.error || data.message)) || ('HTTP ' + res.status));
    }
    return data;
  }

  /**
   * Background PI Calendar / Meet sync. Never throws.
   * @returns {{ entry: object, warning: boolean }}
   */
  async function syncHourToPiCalendar(entry, mode) {
    if (!piCalendarReady() || !entry || !state.user) {
      return { entry: entry, warning: false };
    }
    try {
      if (mode === 'delete') {
        await postPiCalendar({
          action: 'member_hour_delete',
          username: state.user,
          date: entry.date,
          hour: entry.hour,
          googleEventId: entry.googleEventId || ''
        });
        if (entry.googleEventId) delete entry.googleEventId;
        return { entry: entry, warning: false };
      }
      var data = await postPiCalendar({
        action: 'member_hour_upsert',
        username: state.user,
        date: entry.date,
        hour: Number(entry.hour),
        googleEventId: entry.googleEventId || ''
      });
      if (data && data.eventId) {
        entry.googleEventId = data.eventId;
      }
      if (data && data.meetLink) {
        entry.meetLink = data.meetLink;
      }
      return { entry: entry, warning: false };
    } catch (err) {
      /* Firebase mark already saved + painted. Meet/host sync is background-only. */
      console.warn('TriMED PI Calendar hour sync failed', err);
      var detail = (err && (err.messageEn || err.message)) || 'sync error';
      var detailZh = (err && (err.messageZh || err.message)) || '同步錯誤';
      if (err && err.code === 'SCRIPT_ERROR' && /Calendar is not defined/i.test(String(detail))) {
        detail = 'Hour kept. PI script still uses undefined Calendar — paste the latest pi-meeting-booking.gs.example, enable Services → Google Calendar API (for Meet), deploy Web app /exec (Anyone).';
        detailZh = '時段已保留。PI 腳本仍使用未定義的 Calendar — 請貼上最新 pi-meeting-booking.gs.example，啟用「服務 → Google Calendar API」（Meet），並部署網頁應用 /exec（任何人）。';
      } else if (err && (err.code === 'LOAD_FAILED' || err.code === 'AUTH_REDIRECT')) {
        detail = err.messageEn || (window.TriMEDAppsScriptBridge && window.TriMEDAppsScriptBridge.redeployEn) || detail;
        detailZh = err.messageZh || (window.TriMEDAppsScriptBridge && window.TriMEDAppsScriptBridge.redeployZh) || detailZh;
      } else {
        detail = 'Hour kept on the shared calendar. Meet/host sync deferred (' + detail + ').';
        detailZh = '時段已留在共用行事曆。Meet／主持人同步延後（' + detailZh + '）。';
      }
      setStatus('warn', detail, detailZh);
      return { entry: entry, warning: true };
    }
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
    var byUser = {};
    Object.keys(state.entries).forEach(function (id) {
      var e = state.entries[id];
      if (e && e.user) {
        byUser[e.user] = roleOfEntry(e) || byUser[e.user] || null;
      }
    });
    if (state.user) {
      byUser[state.user] = primaryRole(state.roles) || byUser[state.user] || null;
    }
    var names = Object.keys(byUser).sort();
    host.innerHTML = '';
    names.forEach(function (u) {
      var role = byUser[u];
      var item = document.createElement('span');
      item.className = 'hours-legend-item';
      item.innerHTML = '<i style="background:' + colorFor(u, role) + '"></i>' +
        '<span class="hours-legend-name"></span>';
      item.querySelector('.hours-legend-name').textContent = legendLabel(u, role);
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
          var role = roleOfEntry(m);
          var chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'hours-chip' + (m.user === state.user ? ' is-mine' : '');
          chip.style.background = colorFor(m.user, role);
          chip.title = displayLabel(m.user, role) + ' · ' + date + ' ' + pad2(m.hour) + ':00';
          chip.textContent = role && ROLE_SHORT[role] ? ROLE_SHORT[role].en : m.user;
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
    /* Meet/Apps Script must never block the chip appearing. Paint first, then Firebase, then Meet. */
    if (state.entries[id]) {
      var removing = state.entries[id];
      delete state.entries[id];
      renderGrid();
      setStatus('busy', 'Saving…', '儲存中…');
      try {
        await deleteEntry(id);
        setStatus('ok',
          'Removed from shared lab calendar.',
          '已自共用實驗室行事曆移除。');
        syncHourToPiCalendar(removing, 'delete').then(function (result) {
          if (result && result.warning) return; /* keep soft-warn status */
          if (piCalendarReady()) {
            setStatus('ok',
              'Removed from shared calendar (Meet/host sync finished or skipped).',
              '已自共用行事曆移除（Meet／主持人同步已完成或略過）。');
          }
        });
      } catch (err) {
        state.entries[id] = removing;
        renderGrid();
        setStatus('error',
          'Could not save (' + (err && err.message ? err.message : 'error') + '). Check Firebase URL and rules.',
          '無法儲存（' + (err && err.message ? err.message : '錯誤') + '）。請檢查 Firebase URL 與規則。');
      }
      return;
    }

    var entry = {
      user: state.user,
      role: primaryRole(state.roles) || undefined,
      date: date,
      hour: hour,
      updatedAt: new Date().toISOString()
    };
    if (!entry.role) delete entry.role;
    state.entries[id] = entry;
    renderGrid();
    setStatus('busy', 'Saving…', '儲存中…');
    try {
      await putEntry(id, entry);
      setStatus('ok',
        'Marked on the shared calendar.',
        '已標記於共用行事曆。');
      syncHourToPiCalendar(entry, 'upsert').then(function (result) {
        var updated = result && result.entry;
        if (updated && state.entries[id] && updated.user === state.user) {
          state.entries[id] = updated;
        }
        if (result && result.warning) return; /* keep soft-warn; do not overwrite with ok */
        if (!piCalendarReady()) return;
        if (updated && updated.meetLink) {
          setStatus('ok',
            'Saved. Google Meet emailed to johnnylin99@gmail.com: ' + updated.meetLink,
            '已儲存。已寄 Google Meet 給 johnnylin99@gmail.com：' + updated.meetLink);
        } else {
          setStatus('ok',
            'Marked on the shared calendar. Meet/host email sync finished or was skipped.',
            '已標記於共用行事曆。Meet／主持人寄信同步已完成或略過。');
        }
      });
    } catch (err) {
      delete state.entries[id];
      renderGrid();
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

  function icsEscape(text) {
    return String(text || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');
  }

  function icsFold(line) {
    var out = '';
    var s = String(line);
    while (s.length > 75) {
      out += s.slice(0, 75) + '\r\n ';
      s = s.slice(75);
    }
    return out + s;
  }

  function toIcsLocalStamp(dateStr, hour, minute) {
    var parts = dateStr.split('-');
    return parts[0] + parts[1] + parts[2] + 'T' + pad2(hour) + pad2(minute) + '00';
  }

  function toIcsUtcNow() {
    var d = new Date();
    return d.getUTCFullYear() +
      pad2(d.getUTCMonth() + 1) +
      pad2(d.getUTCDate()) + 'T' +
      pad2(d.getUTCHours()) +
      pad2(d.getUTCMinutes()) +
      pad2(d.getUTCSeconds()) + 'Z';
  }

  function weekEntries() {
    var dates = {};
    weekDates().forEach(function (d) { dates[toISODate(d)] = true; });
    return Object.keys(state.entries).map(function (id) {
      return state.entries[id];
    }).filter(function (e) {
      return e && dates[e.date] && e.user != null && e.hour != null;
    }).sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      if (Number(a.hour) !== Number(b.hour)) return Number(a.hour) - Number(b.hour);
      return String(a.user).localeCompare(String(b.user));
    });
  }

  function buildIcs(entries) {
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TriMED Lab//Weekly Hours//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:TriMED Weekly Hours',
      'BEGIN:VTIMEZONE',
      'TZID:Asia/Taipei',
      'X-LIC-LOCATION:Asia/Taipei',
      'BEGIN:STANDARD',
      'TZOFFSETFROM:+0800',
      'TZOFFSETTO:+0800',
      'TZNAME:CST',
      'DTSTART:19700101T000000',
      'END:STANDARD',
      'END:VTIMEZONE'
    ];
    var stamp = toIcsUtcNow();
    entries.forEach(function (e) {
      var hour = Number(e.hour);
      var uid = entryId(e.user, e.date, hour) + '@trimedlab.github.io';
      var role = roleOfEntry(e);
      var who = displayLabel(e.user, role);
      var summary = 'TriMED — ' + who;
      var desc = 'TriMED lab hours (' + who + ')';
      lines.push('BEGIN:VEVENT');
      lines.push('UID:' + uid);
      lines.push('DTSTAMP:' + stamp);
      var endDate = e.date;
      var endHour = hour + 1;
      if (endHour >= 24) {
        endHour = 0;
        endDate = toISODate(addDays(new Date(e.date + 'T12:00:00'), 1));
      }
      lines.push('DTSTART;TZID=Asia/Taipei:' + toIcsLocalStamp(e.date, hour, 0));
      lines.push('DTEND;TZID=Asia/Taipei:' + toIcsLocalStamp(endDate, endHour, 0));
      lines.push('SUMMARY:' + icsEscape(summary));
      lines.push('DESCRIPTION:' + icsEscape(desc));
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.map(icsFold).join('\r\n') + '\r\n';
  }

  async function downloadIcs() {
    if (!state.user) return;
    try {
      if (storeReady()) {
        setStatus('busy', 'Preparing .ics…', '準備 .ics…');
        try {
          state.entries = await fetchEntries();
          renderGrid();
        } catch (err) {
          /* use last in-memory entries */
        }
      }
      var entries = weekEntries();
      var ics = buildIcs(entries);
      var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      var weekStart = toISODate(state.weekAnchor);
      a.href = url;
      a.download = 'trimed-weekly-hours-' + weekStart + '.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      setStatus('ok',
        'Downloaded .ics (' + entries.length + ' hour' + (entries.length === 1 ? '' : 's') + ') for Apple Calendar.',
        '已下載 .ics（' + entries.length + ' 小時），可匯入 Apple 行事曆。');
    } catch (err) {
      setStatus('error',
        'Could not build .ics (' + (err && err.message ? err.message : 'error') + ').',
        '無法產生 .ics（' + (err && err.message ? err.message : '錯誤') + '）。');
    }
  }

  function bindChrome() {
    if (state.chromeBound) return;
    state.chromeBound = true;
    var prev = document.getElementById('hours-prev');
    var next = document.getElementById('hours-next');
    var today = document.getElementById('hours-today');
    var icsBtn = document.getElementById('hours-ics');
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
    if (icsBtn) icsBtn.addEventListener('click', function () {
      downloadIcs();
    });
  }

  window.TriMEDWeeklyHours = {
    start: function (username, roles) {
      state.user = username;
      state.roles = roles || [];
      state.weekAnchor = startOfWeek(new Date());
      bindChrome();
      renderGrid();
      refresh().then(startSync);
    },
    stop: function () {
      stopSync();
      state.user = null;
      state.roles = [];
      state.entries = {};
    }
  };
})();
