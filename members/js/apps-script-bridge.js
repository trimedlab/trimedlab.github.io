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

  var REDEPLOY_EN =
    'Apps Script Web App requires login (browser got a Google sign-in page). ' +
    'Redeploy as: Execute as Me · Who has access Anyone, then use the new /exec URL in bookingEndpoint.';
  var REDEPLOY_ZH =
    'Apps Script 網頁應用需要登入（瀏覽器收到 Google 登入頁）。' +
    '請重新部署：以「我」身分執行 · 存取權限「任何人」，再把新的 /exec 網址填入 bookingEndpoint。';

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
      load.messageEn = REDEPLOY_EN + ' (browser: ' + (netErr && netErr.message ? netErr.message : 'Load failed') + ')';
      load.messageZh = REDEPLOY_ZH + '（瀏覽器：' + (netErr && netErr.message ? netErr.message : 'Load failed') + '）';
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
      bad.messageEn = 'Apps Script did not return JSON. Confirm the /exec deployment is the latest script and access is Anyone.';
      bad.messageZh = 'Apps Script 未回傳 JSON。請確認 /exec 部署為最新腳本，且存取權限為「任何人」。';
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
