/* TriMED weekly hours — shared store config (public Firebase web config is expected).
 *
 * Provider: Firebase Realtime Database (Spark / free tier).
 * Members read/write from the browser; data is shared across signed-in clients.
 * One-time setup: members/docs/weekly-hours-calendar.md
 *
 * Security model: lab-trusted users only (Members login gate). RTDB rules should
 * allow read/write on /trimedWeeklyHours (see calendar-firebase-rules.json).
 * There is no per-user Firebase Auth; client code only lets you edit your own marks.
 */
window.TRIMED_CALENDAR_CONFIG = {
  provider: 'firebase',
  /* Set after creating the Firebase RTDB. Example:
     'https://YOUR-PROJECT-default-rtdb.firebaseio.com'
     or regional: 'https://YOUR-PROJECT-default-rtdb.asia-southeast1.firebasedatabase.app'
  */
  databaseURL: 'https://trimed-weekly-calendar-default-rtdb.firebaseio.com',
  /* Optional Firebase app config if you use the JS SDK beyond REST. */
  firebaseConfig: {
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: ''
  },
  /* Path root inside the database */
  rootPath: 'trimedWeeklyHours',
  /* Poll interval when using REST (ms). SDK onValue is preferred when configured. */
  pollMs: 12000
};
