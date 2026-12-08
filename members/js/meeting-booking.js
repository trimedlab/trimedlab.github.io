/* TriMED members — book a 1:1 with the PI (Google Meet via configured backend). */
(function () {
  'use strict';

  var state = {
    user: null,
    roles: [],
    bound: false
  };

  function cfg() {
    return window.TRIMED_MEETING_BOOKING_CONFIG || {};
  }

  function endpointReady() {
    var url = cfg().bookingEndpoint && String(cfg().bookingEndpoint).trim();
    /* /dev is a logged-in test URL — never treat it as the public Web app. */
    if (!url || /\/dev\/?$/i.test(url)) return false;
    return /\/macros\/s\/.+\/exec\/?$/i.test(url) || /\/exec\/?$/i.test(url);
  }

  var CAL_AUTH_EN =
    'Booking could not create the Meet because Calendar is not authorized yet.';
  var CAL_AUTH_ZH =
    '無法建立 Meet：主持人尚未在 Apps Script 授權 Calendar。';
  var BRIDGE_EN =
    'Meeting bridge is temporarily unavailable. Please try again later.';
  var BRIDGE_ZH =
    '會議橋接暫時無法使用，請稍後再試。';

  function looksLikeAppsScriptPermissionDump(text) {
    var s = String(text || '');
    return /googleapis\.com\/auth\/calendar|www\.google\.com\/calendar\/feeds|Required permissions|does not have permission|Calendar is not defined|redeploy Apps Script|Execute as Me/i.test(s);
  }

  function setStatus(kind, en, zh) {
    var el = document.getElementById('meeting-book-status');
    if (!el) return;
    if (looksLikeAppsScriptPermissionDump(en) || looksLikeAppsScriptPermissionDump(zh)) {
      kind = kind === 'ok' ? 'error' : (kind || 'error');
      en = CAL_AUTH_EN;
      zh = CAL_AUTH_ZH;
    }
    el.dataset.kind = kind || '';
    var enEl = el.querySelector('.en');
    var zhEl = el.querySelector('.zh');
    if (enEl) enEl.textContent = en || '';
    if (zhEl) zhEl.textContent = zh || '';
  }

  function updateConfigBanner() {
    var banner = document.getElementById('meeting-book-config-banner');
    var submit = document.getElementById('meeting-book-submit');
    /* Banner is only for empty bookingEndpoint — hide whenever URL is set. */
    if (banner) banner.hidden = endpointReady();
    if (submit) submit.disabled = !endpointReady() || !state.user;
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function localInputToIso(dateStr, timeStr) {
    if (!dateStr || !timeStr) return null;
    return dateStr + 'T' + timeStr + ':00+08:00';
  }

  function durationChecked() {
    var picked = document.querySelector('input[name="meeting-duration"]:checked');
    return picked ? Number(picked.value) : 0;
  }

  function buildPayload() {
    var email = (document.getElementById('meeting-member-email') || {}).value || '';
    var date = (document.getElementById('meeting-date') || {}).value || '';
    var time = (document.getElementById('meeting-time') || {}).value || '';
    var topic = (document.getElementById('meeting-topic') || {}).value || '';
    var durationMin = durationChecked();
    var startIso = localInputToIso(date, time);
    return {
      action: 'book_meeting',
      username: state.user,
      roles: state.roles || [],
      memberEmail: String(email).trim(),
      piEmail: cfg().piEmail || 'johnnylin99@gmail.com',
      durationMin: durationMin,
      startIso: startIso,
      timezone: cfg().timezone || 'Asia/Taipei',
      topic: String(topic).trim(),
      reminderMinutes: cfg().reminderMinutes || 15,
      token: cfg().sharedToken || ''
    };
  }

  function validate(payload) {
    if (!state.user) return { en: 'Sign in to book a meeting.', zh: '請先登入後再預約會議。' };
    if (!endpointReady()) {
      return {
        en: 'bookingEndpoint is empty. Set the Apps Script /exec URL in meeting-booking-config.js.',
        zh: 'bookingEndpoint 為空。請在 meeting-booking-config.js 填入 Apps Script /exec 網址。'
      };
    }
    if (!payload.memberEmail || payload.memberEmail.indexOf('@') === -1) {
      return { en: 'Enter a valid email for the Meet invite.', zh: '請輸入有效電子郵件以接收 Meet 邀請。' };
    }
    if ([30, 45, 60].indexOf(payload.durationMin) === -1) {
      return { en: 'Choose 30, 45, or 60 minutes.', zh: '請選擇 30、45 或 60 分鐘。' };
    }
    if (!payload.startIso) {
      return { en: 'Choose a date and start time (Asia/Taipei).', zh: '請選擇日期與開始時間（台北時間）。' };
    }
    var start = Date.parse(payload.startIso);
    if (!isFinite(start) || start < Date.now() - 60000) {
      return { en: 'Start time must be in the future.', zh: '開始時間必須是未來時刻。' };
    }
    return null;
  }

  async function submitBooking(ev) {
    if (ev) ev.preventDefault();
    var payload = buildPayload();
    var err = validate(payload);
    if (err) {
      setStatus('error', err.en, err.zh);
      return;
    }
    var submit = document.getElementById('meeting-book-submit');
    if (submit) submit.disabled = true;
    setStatus('busy', 'Requesting meeting…', '正在送出預約…');
    try {
      if (!window.TriMEDAppsScriptBridge || !window.TriMEDAppsScriptBridge.postJson) {
        throw new Error('Apps Script bridge not loaded');
      }
      var data = await window.TriMEDAppsScriptBridge.postJson(
        String(cfg().bookingEndpoint).trim(),
        payload
      );
      var meet = data && (data.meetLink || data.hangoutLink);
      var enOk = 'Meeting requested. Calendar invite + Meet link will email you and the PI when the backend succeeds.';
      var zhOk = '已送出預約。後端成功時，行事曆邀請與 Meet 連結會寄給您與主持人。';
      if (meet) {
        enOk = 'Booked. Meet link: ' + meet + ' (also emailed to you and the PI).';
        zhOk = '已預約。Meet 連結：' + meet + '（亦已寄給您與主持人）。';
      } else if (data && data.pending) {
        enOk = data.messageEn || enOk;
        zhOk = data.messageZh || zhOk;
      }
      setStatus('ok', enOk, zhOk);
    } catch (e) {
      /* Never show raw Apps Script permission URLs or redeploy instructions. */
      console.warn('TriMED meeting booking bridge failed', e);
      var raw = String((e && (e.messageEn || e.message)) || '');
      var isCalAuth = looksLikeAppsScriptPermissionDump(raw) ||
        /Calendar is not defined/i.test(raw);
      var isBridgeAccess = e && (e.code === 'LOAD_FAILED' || e.code === 'AUTH_REDIRECT' || e.code === 'SCRIPT_ERROR' || e.code === 'BAD_JSON');
      var en = isCalAuth ? CAL_AUTH_EN : (isBridgeAccess ? BRIDGE_EN : 'Booking failed. Please try again later.');
      var zh = isCalAuth ? CAL_AUTH_ZH : (isBridgeAccess ? BRIDGE_ZH : '預約失敗，請稍後再試。');
      setStatus('error', en, zh);
    } finally {
      updateConfigBanner();
    }
  }

  function bind() {
    if (state.bound) return;
    state.bound = true;
    var form = document.getElementById('meeting-book-form');
    if (form) form.addEventListener('submit', submitBooking);
    var durations = cfg().durationsMin || [30, 45, 60];
    var host = document.getElementById('meeting-duration-options');
    if (host && !host.dataset.ready) {
      host.dataset.ready = '1';
      host.innerHTML = '';
      durations.forEach(function (d, i) {
        var id = 'meeting-duration-' + d;
        var label = document.createElement('label');
        label.className = 'meeting-duration-option';
        label.setAttribute('for', id);
        label.innerHTML =
          '<input type="radio" name="meeting-duration" id="' + id + '" value="' + d + '"' +
          (i === 0 ? ' checked' : '') + '>' +
          '<span>' + d + ' <span class="en">min</span><span class="zh">分鐘</span></span>';
        host.appendChild(label);
      });
    }
    var dateEl = document.getElementById('meeting-date');
    if (dateEl && !dateEl.value) {
      var now = new Date();
      now.setDate(now.getDate() + 1);
      dateEl.value = now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
      dateEl.min = dateEl.value;
    }
  }

  window.TriMEDMeetingBooking = {
    start: function (username, roles) {
      state.user = username;
      state.roles = roles || [];
      bind();
      updateConfigBanner();
      if (!endpointReady()) {
        setStatus('warn',
          'bookingEndpoint is empty — set the Apps Script /exec URL to enable Meet booking.',
          'bookingEndpoint 為空 — 填入 Apps Script /exec 網址後即可啟用 Meet 預約。');
      } else {
        setStatus('ok',
          'Choose duration, time, and your email to request a 1:1 with the PI.',
          '請選擇時長、時間與您的電子郵件，以預約與主持人之一對一面談。');
      }
    },
    stop: function () {
      state.user = null;
      state.roles = [];
      updateConfigBanner();
      setStatus('', '', '');
    }
  };
})();
