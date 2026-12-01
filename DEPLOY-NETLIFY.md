# Live demo in about 10 minutes

1. Console key: go to https://console.anthropic.com, create an account, add about $5 credit (Billing), then API Keys > Create key. (A Claude.ai subscription does not include API credit.) An interview costs only cents.
2. Put this whole folder on Netlify (not only `web/`):
   - Easiest: in this folder run `npm install` then `npx netlify-cli deploy --prod` (log in, create a new site, publish directory `web`).
   - Or push the folder to GitHub and use Netlify > Add new site > Import from Git.
   Netlify Drop does NOT run functions, so Drop = demo mode only.
3. Netlify > Site configuration > Environment variables, add:
   - `ANTHROPIC_API_KEY` = your key
   - `ACCESS_CODES` = e.g. `LIBERTY-BOSS` (required for live mode)
   - optional `CLAUDE_MODEL` = `claude-haiku-5-5` for faster replies
   Then redeploy (Deploys > Trigger deploy).
4. Open your site, enter the access code. The badge top-right must say "Live · Claude". Done.
5. Before the demo: run one full interview. Keep `?mode=demo` as your backup if Wi-Fi or the API fails.

# Local copy on your own computer (no Netlify)

Needs Node 18+ (nodejs.org). In this folder:

- With an API key:  `ANTHROPIC_API_KEY=sk-ant-... node local-server.mjs`
- Without a key, using your installed and logged-in Claude Code:  `USE_CLAUDE_CLI=1 node local-server.mjs`
  (Windows PowerShell: `$env:USE_CLAUDE_CLI=1; node local-server.mjs`)

Open http://localhost:8888 and enter the code `LIBERTY-LOCAL` (change with `ACCESS_CODES=...`). The badge must say "Live · Claude". Replies take a few seconds in CLI mode. Saved results are kept in memory only while the server runs.

# Optional: natural client voice
Add `OPENAI_API_KEY` in Netlify (Project configuration > Environment variables, tick "Contains secret values"), then redeploy. The client then speaks with a natural neural voice (about 1 to 2 US cents per reply). Without it the page uses the best voice your browser has. Optional: `TTS_MODEL` (tts-1 default, or gpt-4o-mini-tts), `TTS_VOICE_F`, `TTS_VOICE_M`.
