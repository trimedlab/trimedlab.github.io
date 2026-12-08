/* TriMED PI Google Calendar bridge — client config (no OAuth secrets in this repo).
 *
 * Same Apps Script Web App powers:
 * - 1:1 Meet booking (#meeting-booking)
 * - Firebase weekly-hour marks → PI Google Calendar event + Google Meet
 *   + email Meet link to johnnylin99@gmail.com
 *
 * GitHub Pages is static; paste the deployed Web App URL below when ready.
 *
 * Setup: members/docs/pi-meeting-booking.md
 * Script template: members/scripts/pi-meeting-booking.gs.example
 *
 * Until bookingEndpoint is set:
 * - Meet booking UI shows “not live”
 * - Hour marks still save to Firebase, but do NOT create Meet / email the host
 */
window.TRIMED_MEETING_BOOKING_CONFIG = {
  /* Deployed Apps Script Web App URL (must end with /exec — never /dev). */
  bookingEndpoint: 'https://script.google.com/macros/s/AKfycbwtFwUS3NRYIPADGMnFpehLCKoYJdwKLx167psVQx6D2JDHzzgCxYuZcskBRkGrs4oDoA/exec',
  piEmail: 'johnnylin99@gmail.com',
  timezone: 'Asia/Taipei',
  durationsMin: [30, 45, 60],
  reminderMinutes: 15,
  /* When true and endpoint is set, each hour mark upserts/deletes a PI Calendar event. */
  syncMemberHoursToPiCalendar: true,
  /* Optional shared secret checked by the Apps Script (set the same value there).
     Do not put real secrets in the public repo; leave blank or use a lab-only deploy. */
  sharedToken: ''
};
