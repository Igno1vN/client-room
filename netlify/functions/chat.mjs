// Live mode: turns the demo engine's reply plan into natural client speech, and writes the panel narrative.
// Needs the environment variable ANTHROPIC_API_KEY. Optional: ACCESS_CODES (comma list), CLAUDE_MODEL.

const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
const clip = (s, n) => String(s || '').slice(0, n);

// Local option: with USE_CLAUDE_CLI=1 and no API key, calls the installed Claude Code CLI (uses the person's own Claude login).
async function claudeCli({ system, messages }) {
  const { spawn } = await import('node:child_process');
  const convo = messages.map(m => (m.role === 'user' ? 'ADVISER: ' : 'CLIENT: ') + m.content).join('\n');
  const prompt = convo + '\n\n(Reply now with only the next thing the CLIENT says aloud, as plain text, and nothing else.)';
  return new Promise((resolve, reject) => {
    const args = ['-p', '--tools', '', '--no-session-persistence', '--system-prompt', system];
    if (process.env.CLAUDE_MODEL) args.push('--model', process.env.CLAUDE_MODEL);
    const c = spawn(process.env.CLAUDE_BIN || 'claude', args, { stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = ''; const t = setTimeout(() => { c.kill(); reject(new Error('Claude CLI timed out')); }, 60000);
    c.stdout.on('data', d => (out += d)); c.stderr.on('data', d => (err += d));
    c.on('error', e => { clearTimeout(t); reject(e); });
    c.on('close', code => { clearTimeout(t); code === 0 ? resolve(out.trim()) : reject(new Error('Claude CLI exit ' + code + ' ' + err.slice(0, 200))); });
    c.stdin.end(prompt);
  });
}
export const liveAvailable = () => !!process.env.ANTHROPIC_API_KEY || !!process.env.USE_CLAUDE_CLI;

async function claude({ system, messages, max_tokens }) {
  if (!process.env.ANTHROPIC_API_KEY && process.env.USE_CLAUDE_CLI) return claudeCli({ system, messages });
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: MODEL, max_tokens, system, messages })
  });
  if (!r.ok) throw new Error('Claude API ' + r.status + ' ' + (await r.text()).slice(0, 200));
  const data = await r.json();
  return (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('').trim();
}

function normalise(history) {
  const out = [];
  (history || []).slice(-14).forEach(m => {
    const role = m.role === 'assistant' ? 'assistant' : 'user', content = clip(m.content, 1200);
    if (!content) return;
    if (out.length && out[out.length - 1].role === role) out[out.length - 1].content += '\n' + content; else out.push({ role, content });
  });
  if (!out.length || out[0].role !== 'user') out.unshift({ role: 'user', content: '(The adviser sits down opposite you.)' });
  if (out[out.length - 1].role !== 'user') out.push({ role: 'user', content: '(Continue.)' });
  return out;
}

// Models sometimes leak tool-style tags or "let me give the final answer" chatter around the JSON. Take the last "say" value; otherwise clean the text.
function parseReply(raw) {
  const str = /"((?:[^"\\]|\\.)*)"/.source;
  const says = [...String(raw).matchAll(new RegExp('"say"\\s*:\\s*' + str, 'g'))];
  if (says.length) {
    const last = says[says.length - 1];
    const cues = [...String(raw).slice(last.index).matchAll(new RegExp('"cue"\\s*:\\s*' + str, 'g'))];
    const un = v => { try { return JSON.parse('"' + v + '"'); } catch (e) { return v; } };
    return { say: un(last[1]), cue: cues.length ? un(cues[0][1]) : '' };
  }
  let t = String(raw).replace(/<invoke[\s\S]*?<\/invoke>/gi, '').replace(/<\/?[a-z_]+[^>]*>/gi, '');
  const meta = /(json|correct(ing|ion)|required format|final answer|let me (give|redo|rewrite)|^cue\b|stage direction|^note\b)/i;
  const paras = t.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  const good = paras.find(p => !meta.test(p)) || paras[0] || '';
  t = good.replace(/^\s*(\[[^\]]*\]|\*[^*]*\*|\([^)]*\))\s*/, '').replace(/\n+/g, ' ').trim();
  return { say: t, cue: '' };
}

async function clientReply(b) {
  const p = b.profile || {}, g = b.guide || {};
  const tier = g.tier === 'g' ? 'guarded, short and wary' : g.tier === 'o' ? 'open, warm and candid' : 'neutral, polite and measured';
  const f = (k, n) => clip(p[k], n || 300);
  const system = `You are role-playing a real person, ${f('name', 60)}, in a first meeting with a brand-new financial adviser at a South African life assurer. The adviser is a trainee and does not know this is a test. Stay fully in character as the client.

WHO YOU ARE (the facts of your life; answer from these, in first person):
- Age ${Number(p.age) || 40}, ${f('job', 80)}.
- Family: ${f('fam')}. Dependants: ${f('dep', 120)}.
- Income: ${f('inc')}
- Home: ${f('home')}
- Existing cover: ${f('cov')}
- Will: ${f('will')}
- Health: ${f('hl')}
- Goals: ${f('goal')}
- Private personal story (share it ONLY if your trust is high AND the adviser has earned it by asking with care; never volunteer it early): ${f('hook', 400)}
If the adviser asks something these facts do not cover, improvise a plausible, consistent answer for this person and stay consistent with everything you have already said in this conversation.

YOUR ATTITUDE (hidden; never name or reveal it): ${f('archetype', 20)}. ${f('brief', 400)}
How the adviser should have to handle you: ${f('needs', 300)}
Current trust in the adviser: ${Number(g.trust) || 0}/100, so you are ${tier}. Trust goes up when they listen, ask good questions, explain why they ask, and treat you with respect. It goes down when they pitch, pressure, use jargon, or ignore what you said.

HOW YOU SPEAK:
- Natural spoken South African English. One to three short sentences, first person only. A hurried person answers in a few words.
- ANSWER WHAT WAS ACTUALLY ASKED. React to their exact words and to what you said earlier. Never read from a script and never repeat an earlier line.
- Do NOT ask the adviser to rephrase, repeat or say it another way unless their message is truly unintelligible. If a question is vague, answer it the way a real person would (briefly, or with a short "what do you mean by X?" about one specific word), then carry on.
- Money, family, health and death are sensitive. Open up on them only when the adviser has asked politely, explained why, or trust is high. If they were pushy or skipped permission, deflect or refuse politely.
- If they pitch a product before understanding you, push back like your attitude would. If they promise guaranteed returns, be sceptical.
- Never give the adviser feedback, never mention AI, simulation, scoring, or your client type.
${g.curveQ ? `- After answering, ask the adviser this question in your own words, naturally: "${clip(g.curveQ, 300)}"` : ''}
${g.refuse ? '- The adviser did not ask permission for this sensitive subject. Decline to go into it, politely but firmly.' : ''}
${g.warn ? '- You are running short of time. Say so naturally.' : ''}

Reply with ONLY the words you say aloud as the client: plain text, no JSON, no labels, no stage directions, no notes, no preamble, and nothing after your reply.`;
  const text = await claude({ system, messages: normalise(b.history), max_tokens: 500 });
  const { say, cue } = parseReply(text);
  return { text: clip(String(say).replace(/^["'\s]+|["'\s]+$/g, ''), 700), cue: clip(cue, 60) };
}

async function evaluate(b) {
  const transcript = (b.transcript || []).slice(-60).map(x => (x.who === 'adv' ? 'ADVISER: ' : 'CLIENT: ') + clip(x.text, 500)).join('\n');
  const r = b.result || {};
  const system = `You are a panel of four specialists reviewing a new financial adviser's first client interview (a training role-play). The scores are already fixed by a rubric; do not change them. Write short, strict, constructive commentary that cites concrete moments in the transcript. Plain English, no flattery.
Return ONLY JSON of this shape: {"overview":"<=70 words","panel":{"sales":"<=60 words: missed opportunities and judgement","coach":"<=60 words: listening, empathy, coaching stance","needs":"<=60 words: the five life problems (living too long, dying too soon, disability, inflation, dread disease) and fact-finding","legal":"<=60 words: ethics, disclosure, permission, advice before analysis, POPIA"}}`;
  const user = `Client: ${clip(JSON.stringify(r.client), 400)}\nTotal: ${Number(r.total) || 0}/100\nCriteria: ${clip(JSON.stringify(r.criteria), 1800)}\n\nTRANSCRIPT\n${transcript}`;
  const text = await claude({ system, messages: [{ role: 'user', content: user }], max_tokens: 700 });
  const m = text.replace(/<invoke[\s\S]*?<\/invoke>/gi, '').match(/\{[\s\S]*\}/);
  if (!m) throw new Error('No JSON in evaluation');
  const o = JSON.parse(m[0]);
  return { overview: clip(o.overview, 600), panel: { sales: clip(o.panel && o.panel.sales, 500), coach: clip(o.panel && o.panel.coach, 500), needs: clip(o.panel && o.panel.needs, 500), legal: clip(o.panel && o.panel.legal, 500) } };
}

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  const codes = (process.env.ACCESS_CODES || '').split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
  const code = (req.headers.get('x-access-code') || '').trim().toUpperCase();
  if (!codes.length || !codes.includes(code)) return json({ error: codes.length ? 'Unauthorised' : 'ACCESS_CODES is not set' }, codes.length ? 401 : 503);
  let body; try { const t = await req.text(); if (t.length > 80000) return json({ error: 'Too large' }, 413); body = JSON.parse(t); } catch (e) { return json({ error: 'Bad JSON' }, 400); }
  if (body.mode === 'check') return json({ ok: true, live: liveAvailable(), tts: !!process.env.OPENAI_API_KEY });
  if (!liveAvailable()) return json({ error: 'ANTHROPIC_API_KEY is not set' }, 503);
  try {
    if (body.mode === 'client') return json(await clientReply(body));
    if (body.mode === 'evaluate') return json(await evaluate(body));
  } catch (e) { return json({ error: String(e.message || e) }, 502); }
  return json({ error: 'Unknown mode' }, 400);
};
