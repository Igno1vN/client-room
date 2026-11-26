/* The Client Room settings.
   mode: 'demo' runs fully in the browser with the built-in client engine (no API key needed).
         'live' sends each client reply and the final evaluation to the Netlify functions, which call Claude.
   You can also open the page with ?mode=live or ?mode=demo to override this for one visit. */
window.CLIENT_ROOM_CONFIG = {
  mode: 'demo',
  apiBase: '/.netlify/functions',
  accessCodes: ['LIBERTY-DEMO'],   // demo mode only. In live mode the codes live on the server (ACCESS_CODES).
  questions: 13
};
