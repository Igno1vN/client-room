/* The Client Room settings.
   mode: 'auto' (default) goes live with Claude when the Netlify functions are reachable and the API key is set, otherwise uses the built-in demo engine.
         'live' always uses the Netlify functions. 'demo' always uses the built-in engine.
   You can also open the page with ?mode=live or ?mode=demo to override this for one visit. */
window.CLIENT_ROOM_CONFIG = {
  mode: 'auto',
  apiBase: '/.netlify/functions',
  accessCodes: ['LIBERTY-DEMO'],   // demo mode only. In live mode the codes live on the server (ACCESS_CODES).
  questions: 13
};
