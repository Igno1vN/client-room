# The Client Room

A practice floor for new Liberty advisers. They interview one of 125 lifelike clients (25 people x 5 client types), get 13 questions, and receive a strict mark out of 100 from a four-specialist panel.

## What is in the box

| Path | What it is |
|---|---|
| `web/` | The whole app. Static files, no build step. |
| `web/config.js` | Mode (`auto`, `demo` or `live`), access codes, number of questions. |
| `web/js/data-arch-*.js` | The five client types: voice, body language, reactions at three trust levels. |
| `web/js/people.js` | The 25 people and their hidden personal moments. |
| `web/js/engine.js` | Reads what the adviser says, moves the client's trust, builds the reply. |
| `web/js/scoring.js` | The ten-criterion rubric and the specialist panel. |
| `web/js/avatar.js` | Generates the SVG portraits. |
| `netlify/functions/chat.mjs` | Live mode: Claude speaks as the client and writes the panel commentary. |
| `netlify/functions/results.mjs` | Optional: stores finished interviews so the trainer can see them. |
| `review-pack.md` | Everything the legal, sales and coaching specialists need to check and sign off. |
| `tests/` | `node tests/sim.js` runs strong, average and pushy advisers through all client types. |

## Try it now (demo mode, no key needed)

```
npx serve web
```

Open the address it prints, enter the code `LIBERTY-DEMO`. Use `localhost` or `https`, because browsers only allow the microphone there. Voice input works in Chrome, Edge and Safari.

## Put it online

Demo mode: drag the `web` folder onto https://app.netlify.com/drop. Done.

Live mode (Claude speaks as the client) needs the functions, so deploy from the whole folder with Git or the Netlify CLI:

```
npm install
npx netlify deploy --prod
```

Then, in Netlify under Site configuration > Environment variables, set:

| Variable | Meaning |
|---|---|
| `ANTHROPIC_API_KEY` | Your key (Liberty's later). |
| `ACCESS_CODES` | Comma list, for example `LIBERTY-NEW-2027,TRAINER`. |
| `ADMIN_CODE` | Lets the trainer read saved results (`GET /.netlify/functions/results` with header `x-admin-code`). |
| `CLAUDE_MODEL` | Optional. Defaults to `claude-sonnet-5-5`. |

The page is in `auto` mode: when the Netlify functions are reachable and `ANTHROPIC_API_KEY` is set, it goes live by itself (badge shows "Live · Claude"); otherwise it runs the demo engine. Force one with `?mode=live` or `?mode=demo`.

In live mode the built-in engine still tracks trust, hooks and marks, so the interview stays fair and consistent. In live mode Claude plays the client freely from the full person profile, answering each real question, while the engine only supplies trust, permission and time guidance. Claude also writes the panel's commentary. If the live service fails, the app falls back to demo replies on its own.

## Change the content

- Add a person: copy a line in `people.js`.
- Add a client type: copy one in `data-arch-b.js`, add its trust rules in `engine.js` (`adjust`) and its marking in `scoring.js` (`adaptScore`).
- Change a mark: weights and caps are at the top of `scoring.js`.
- Regenerate the specialist review document: `npm run review-pack`.
