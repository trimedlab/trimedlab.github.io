# TriMED weekly hours calendar — shared store

## Where it lives
- UI: logged-in section of [`members.html`](../../members.html) (`#weekly-hours`)
- Config: [`members/js/calendar-config.js`](../js/calendar-config.js)
- Logic: [`members/js/weekly-hours-calendar.js`](../js/weekly-hours-calendar.js)
- Firebase rules template: [`members/calendar-firebase-rules.json`](../calendar-firebase-rules.json)

## Why this store (not repo JSON / not localStorage)
GitHub Pages is static: members cannot write files in the repo from the browser.  
`localStorage` is per-browser only, so other members would not see your marks.

**Choice: [Firebase Realtime Database](https://firebase.google.com/docs/database) (Spark / free).**
- Browser clients read and write over HTTPS (REST or official JS SDK).
- All signed-in lab members share the same path (`trimedWeeklyHours`).
- No custom server for TriMED to host or operate.
- Firebase web config / database URL is designed to ship in client pages; access control for a small trusted lab is the Members login gate plus RTDB rules on that path.

## One-time setup (PI / admin)
1. Create a Firebase project (Spark plan is enough).
2. Enable **Realtime Database** (start in locked mode, then paste rules from `calendar-firebase-rules.json`).
3. Copy the database URL into `members/js/calendar-config.js` → `databaseURL`.
4. Optional: fill `firebaseConfig` if you want the JS SDK realtime listener (CDN already loaded when config is present).
5. Commit/push the config (URL and public web apiKey are expected to be public).

Until `databaseURL` is set, the calendar UI still appears after login but shows a bilingual “store not configured” notice and refuses writes.

## Trust model
- Only accounts in `AUTH_ACCOUNTS` can open the Members page UI.
- The calendar client only creates/deletes entries for the signed-in username.
- RTDB rules for a password-only lab login cannot cryptographically bind Firebase writes to that username without Firebase Auth; treat the database URL as lab-internal and rotate/rebuild if abused.

## Role identity (medical students)
- Roles `med-junior` (years 1–3, pre-clinical / early) and `med-senior` (last 3 years, later clinical) are separate from undergrad/masters.
- New marks store optional `role` on the entry. Chips/legend/.ics use short labels **Med Jr** / **Med Sr** with distinct colors (`#0284c7` / `#c2410c`).
- Do not add `AUTH_ACCOUNTS` for medical students until name, username, password, and junior vs senior are provided.

## PI Google Calendar + Meet (from Firebase hour marks)
When a member marks an hour on Firebase `trimedWeeklyHours`, the client POSTs to the same Apps Script URL as 1:1 Meet booking (`TRIMED_MEETING_BOOKING_CONFIG.bookingEndpoint`) with `action: "member_hour_upsert"`. The script:

1. Creates a one-hour Asia/Taipei event on the host calendar (`TriMED hours — {username}`)
2. Attaches a **Google Meet** link
3. **Emails the Meet link** to host **johnnylin99@gmail.com**

Unmark sends `member_hour_delete` (cancels the calendar/Meet event).

- **Not live** until the PI deploys [`../scripts/pi-meeting-booking.gs.example`](../scripts/pi-meeting-booking.gs.example) and sets `bookingEndpoint` (no OAuth client in this repo).
- Firebase save still works without the endpoint; Meet/host email is skipped until configured.
- Returned `eventId` / `meetLink` are stored on the Firebase entry as `googleEventId` / `meetLink`.
- Setup: [`pi-meeting-booking.md`](./pi-meeting-booking.md)

## Apple Calendar (.ics)
Signed-in members can use **Download .ics** on the week view to export that week’s shared marks as a `.ics` file (one `VEVENT` per marked hour; `SUMMARY` includes the member username; `TZID=Asia/Taipei`). Import the file into Apple Calendar (File → Import, or open the download on iPhone/Mac).

## Data shape
Entries keyed by `user|date|hour`:

```json
{
  "schemaVersion": 1,
  "entries": {
    "Minori135|2026-12-08|14": {
      "user": "Minori135",
      "date": "2026-12-08",
      "hour": 14,
      "updatedAt": "2026-12-08T08:00:00.000Z",
      "googleEventId": "optional-id-from-pi-calendar-when-endpoint-live"
    },
    "FutureMedUser|2026-12-08|15": {
      "user": "FutureMedUser",
      "role": "med-junior",
      "date": "2026-12-08",
      "hour": 15,
      "updatedAt": "2026-12-08T08:00:00.000Z"
    }
  }
}
```
