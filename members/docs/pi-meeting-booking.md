# TriMED — PI Google Calendar bridge (Meet booking + member hours)

Signed-in members can:

1. Request a **30 / 45 / 60 minute** 1:1 Meet with the PI (`#meeting-booking`).
2. Mark TriMED hours on the weekly calendar — each mark is mirrored onto **johnnylin99@gmail.com**’s Google Calendar when the bridge is live.

Both flows use the **same** Apps Script Web App URL (`bookingEndpoint`).

## Status on the public site

| Piece | Status |
|---|---|
| Members booking UI (duration, Taipei date/time, member email, topic) | Shipped in `members.html` |
| Weekly-hour → PI Calendar + Meet + host email client wiring | Shipped in `weekly-hours-calendar.js` |
| Automatic Google Meet for 1:1 booking + email | **Not live** until the PI deploys a Google backend and pastes its URL |
| Firebase hour mark → Meet + email to `johnnylin99@gmail.com` | **Not live** until the same `bookingEndpoint` is set |
| OAuth client ID / client secret in this repo | **Not invented / not present** (by design) |

GitHub Pages is static. Creating Meet links, emailing invites, and writing the PI calendar requires Google APIs running as the PI (or a backend the PI controls). Cursor app secrets for this workspace are currently empty.

## What the UI does today

1. After login, open **Book 1:1 with PI**.
2. Choose **30 / 45 / 60** minutes, date + start time (**Asia/Taipei**), your email, optional topic.
3. If `members/js/meeting-booking-config.js` → `bookingEndpoint` is **empty**, submit stays disabled and the page shows that Meet is **not configured**.
4. When `bookingEndpoint` is set to a deployed Apps Script Web App URL, the browser POSTs JSON and shows the returned Meet link (if any).

PI email for invites / reminders: **johnnylin99@gmail.com**  
Reminder target: **15-minute email reminder** on the PI calendar event.

## Exact Google setup (recommended: Apps Script)

Do this on the PI Google account that owns the calendar (`johnnylin99@gmail.com`).

1. Open [Google Apps Script](https://script.google.com/) → **New project** (or open the existing TriMED bridge).
2. Project name example: `TriMED PI meeting booking`.
3. Replace `Code.gs` with the **entire** contents of [`../scripts/pi-meeting-booking.gs.example`](../scripts/pi-meeting-booking.gs.example).  
   The template uses built-in **`CalendarApp`** for create/update/delete. It only calls advanced `Calendar.Events` when that service is enabled — so it must **not** throw `Calendar is not defined`.
4. **Services** (left sidebar) → **Add a service** → **Google Calendar API** → Add.  
   (Optional for plain calendar events; **required** to attach a Google Meet link via `conferenceData`.)
5. Optional: set `SHARED_TOKEN` in the script to a random string; put the **same** value in `meeting-booking-config.js` → `sharedToken` only if you accept that the static site exposes it (lab-trusted gate only).
6. **Deploy** → **New deployment** → Type **Web app**:
   - Execute as: **Me** (PI)
   - Who has access: **Anyone** (GitHub Pages cannot use Google user OAuth for members; the Members login is the lab gate)
7. Authorize the script when prompted (Calendar create / Meet / Mail).  
   Required scopes (see `appsscript.json` / Project Settings → OAuth):  
   `https://www.googleapis.com/auth/calendar` and `https://www.googleapis.com/auth/script.send_mail`.  
   Only the PI can click Allow in the Apps Script editor — agents cannot grant this.
8. Copy the Web App URL that ends in **`/exec`**.  
   **Do not** paste a **`/dev`** test URL into the site — `/dev` only works while you are signed into Google as the script owner.
9. Set that `/exec` URL in [`../js/meeting-booking-config.js`](../js/meeting-booking-config.js) → `bookingEndpoint`, commit, and push.
10. Smoke-test Meet: signed-in member books a short slot; confirm:
    - Event on PI Google Calendar with Meet link  
    - Email to member + `johnnylin99@gmail.com`  
    - 15-minute email reminder for the PI  
11. Smoke-test hours: mark one cell on Weekly TriMED hours; confirm:
    - **TriMED hours — {username}** one-hour event on the PI calendar (Asia/Taipei)  
    - Event has a **Google Meet** link  
    - Email to **johnnylin99@gmail.com** with that Meet link  
    - Unmark removes / cancels the event  

Until step 9 is done, **do not** tell members that Meet booking or hour→Meet/host-email is live. Firebase hour marks still work without the endpoint.

### What the PI must deploy (exact)

1. Open [script.google.com](https://script.google.com/) signed in as **johnnylin99@gmail.com**.
2. Open the existing TriMED bridge project (or New project) → paste **all** of [`../scripts/pi-meeting-booking.gs.example`](../scripts/pi-meeting-booking.gs.example) into `Code.gs` (replace everything).
3. **Services** → add **Google Calendar API** (fixes Meet; without it the script still works via `CalendarApp` but Meet links stay empty).
4. **Deploy → New deployment** (or **Manage deployments → Edit → New version**) → Type **Web app**:
   - **Execute as: Me** (johnnylin99@gmail.com)
   - **Who has access: Anyone** ← required so Members (GitHub Pages) can POST without Google login
5. Authorize Calendar + Mail when prompted.
6. Copy the Web App URL ending in **`/exec`** (not `/dev`).  
   If the `/exec` URL changed, put it in `members/js/meeting-booking-config.js` → `bookingEndpoint` → commit → push `main`.
7. Smoke-test: book a 1:1 or mark one weekly hour; Meet email should arrive when Advanced Calendar is enabled.

### If the UI shows `Calendar is not defined`

The **live** `/exec` deployment is still running an old script that calls `Calendar.Events.*` without enabling the Advanced Calendar service.

You cannot fix that from GitHub Pages. On the PI account:

1. Paste the latest `pi-meeting-booking.gs.example` into `Code.gs`.
2. **Services → Google Calendar API** (recommended for Meet).
3. **Deploy → Manage deployments →** pencil on the Web app → **New version** → **Deploy**.
4. Keep using the existing `/exec` URL unless Google issues a new one.
5. Hard-refresh Members. Hour marks must still appear even before this redeploy; Meet/host email starts working after redeploy.

### If the browser shows “Load failed” / Google sign-in

The `/exec` URL is redirecting to `accounts.google.com` (access is not **Anyone**, or an old deployment is still locked).

1. In Apps Script → **Deploy → Manage deployments** → edit the Web app deployment.  
2. Set **Who has access** to **Anyone** (not “Anyone with a Google account”, not “Only myself”).  
3. **Execute as: Me**.  
4. Deploy → copy the **new** `/exec` URL if Google rotated it → update `bookingEndpoint` on the site.  
5. Hard-refresh Members. The site posts `text/plain` JSON (CORS-safe); a reachable **Anyone** script should return JSON, not a login HTML page.

### CORS note

Apps Script Web Apps accept `text/plain` POST bodies from browsers more reliably than `application/json` (avoids preflight). The Members client already POSTs `text/plain;charset=utf-8` with a JSON body.

## Alternative (not configured here): Google Cloud OAuth / Calendar API

If you prefer Cloud Functions / Cloud Run instead of Apps Script:

1. Create a Google Cloud project.
2. Enable **Google Calendar API**.
3. Configure **OAuth consent** and an **OAuth 2.0 Client ID** (Web application) **owned by the lab** — do not invent placeholders in this repo.
4. Store client secret / refresh token only in a private backend or Cursor app secrets — never in `trimedlab.github.io`.
5. Backend must: create event with `conferenceDataVersion=1` + `hangoutsMeet`, attendees `[memberEmail, johnnylin99@gmail.com]`, `reminders.overrides` email **15** minutes, `sendUpdates=all`.
6. Point `bookingEndpoint` at that HTTPS API.

No OAuth client was added to this repository.

## Files

| Path | Role |
|---|---|
| `members.html` `#meeting-booking` | Signed-in UI |
| `members/js/meeting-booking-config.js` | Endpoint + PI email + durations (empty endpoint = not live) |
| `members/js/meeting-booking.js` | Client validation + POST |
| `members/scripts/pi-meeting-booking.gs.example` | Copy-paste Apps Script |
| This doc | Setup checklist |

## Payloads (POST JSON as `text/plain`)

### `book_meeting`

```json
{
  "action": "book_meeting",
  "username": "EdelineY",
  "roles": ["undergrad"],
  "memberEmail": "student@example.com",
  "piEmail": "johnnylin99@gmail.com",
  "durationMin": 30,
  "startIso": "2026-12-10T14:00:00+08:00",
  "timezone": "Asia/Taipei",
  "topic": "Milestone check-in",
  "reminderMinutes": 15,
  "token": ""
}
```

### `member_hour_upsert` / `member_hour_delete`

```json
{
  "action": "member_hour_upsert",
  "username": "EdelineY",
  "date": "2026-12-10",
  "hour": 14,
  "timezone": "Asia/Taipei",
  "googleEventId": "",
  "token": ""
}
```

Unmark uses `"action": "member_hour_delete"` with the stored `googleEventId`.
