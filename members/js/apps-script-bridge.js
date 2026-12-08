/* Shared browser client for TriMED Apps Script Web App (/exec).
 *
 * Uses text/plain POST (avoids CORS preflight). Detects Google sign-in redirects
 * so the UI can show the exact redeploy setting instead of a vague "Load failed".
 *
 * Required Web App deploy (PI account):
 *   Execute as: Me
 *   Who has access: Anyone
 * Then authorize Calendar + Mail when prompted.
 */
(function () {
  'use strict';

  /* Short member-facing copy only — never dump redeploy instructions into the UI. */
  var REDEPLOY_EN =
    'Could not reach the meeting bridge. Check your connection.';
  var REDEPLOY_ZH =
    '無法連線會議橋接，請檢查網路。';
  var BAD_JSON_EN =
    'Meeting bridge returned an unexpected response.';
  var BAD_JSON_ZH =
    '會議橋接回傳了無法解析的回應。';

  function looksLikeSignInHtml(text) {
    if (!text) return false;
    var t = String(text);
    if (t.trim().charAt(0) === '{') return false;
    return /accounts\.google\.com|ServiceLogin|signin\/identifier|Google\s+Account|sign in to continue/i.test(t);
  }

  function parseJsonSafe(text) {
    try { return JSON.parse(text); } catch (e) { return null; }
  }

  /**
   * POST JSON as text/plain to an Apps Script /exec URL.
   * @returns {Promise<object>} parsed JSON body
   */
  async function postJson(url, payload) {
    if (!url || !String(url).trim()) {
      var empty = new Error('ENDPOINT_EMPTY');
      empty.code = 'ENDPOINT_EMPTY';
      throw empty;
    }
    var endpoint = String(url).trim();
    var res;
    try {
      res = await fetch(endpoint, {
        method: 'POST',
        mode: 'cors',
        credentials: 'omit',
        redirect: 'follow',
        cache: 'no-store',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload || {})
      });
    } catch (netErr) {
      var load = new Error('LOAD_FAILED');
      load.code = 'LOAD_FAILED';
      load.cause = netErr;
      load.messageEn = REDEPLOY_EN;
      load.messageZh = REDEPLOY_ZH;
      throw load;
    }

    if (res.redirected && /accounts\.google\.com/i.test(res.url || '')) {
      var auth1 = new Error('AUTH_REDIRECT');
      auth1.code = 'AUTH_REDIRECT';
      auth1.messageEn = REDEPLOY_EN;
      auth1.messageZh = REDEPLOY_ZH;
      throw auth1;
    }

    var text = await res.text();
    if (looksLikeSignInHtml(text)) {
      var auth2 = new Error('AUTH_REDIRECT');
      auth2.code = 'AUTH_REDIRECT';
      auth2.messageEn = REDEPLOY_EN;
      auth2.messageZh = REDEPLOY_ZH;
      throw auth2;
    }

    var data = parseJsonSafe(text);
    if (!res.ok || (data && data.ok === false)) {
      var msg = (data && (data.error || data.message)) || ('HTTP ' + res.status);
      var fail = new Error(msg);
      fail.code = 'SCRIPT_ERROR';
      fail.messageEn = msg;
      fail.messageZh = msg;
      throw fail;
    }
    if (!data) {
      var bad = new Error('BAD_JSON');
      bad.code = 'BAD_JSON';
      bad.messageEn = BAD_JSON_EN;
      bad.messageZh = BAD_JSON_ZH;
      throw bad;
    }
    return data;
  }

  window.TriMEDAppsScriptBridge = {
    postJson: postJson,
    redeployEn: REDEPLOY_EN,
    redeployZh: REDEPLOY_ZH
  };
})();
