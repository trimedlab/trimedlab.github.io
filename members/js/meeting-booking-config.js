/* TriMED PI 1:1 meeting booking — client config (no OAuth secrets in this repo).
 *
 * GitHub Pages is static: Meet + Calendar + email must run in a Google Apps Script
 * (or other backend) that the PI owns. Paste the deployed Web App URL below.
 *
 * Setup: members/docs/pi-meeting-booking.md
 * Script template: members/scripts/pi-meeting-booking.gs.example
 *
 * Until bookingEndpoint is set, the Members UI shows a “not configured” state and
 * does NOT claim Google Meet is live.
 */
window.TRIMED_MEETING_BOOKING_CONFIG = {
  /* Deployed Apps Script Web App URL (ends with /exec). Leave empty until ready. */
  bookingEndpoint: '',
  piEmail: 'johnnylin99@gmail.com',
  timezone: 'Asia/Taipei',
  durationsMin: [30, 45, 60],
  reminderMinutes: 15,
  /* Optional shared secret checked by the Apps Script (set the same value there).
     Do not put real secrets in the public repo; leave blank or use a lab-only deploy. */
  sharedToken: ''
};
