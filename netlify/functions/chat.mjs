// Live mode: turns the demo engine's reply plan into natural client speech, and writes the panel narrative.
// Needs the environment variable ANTHROPIC_API_KEY. Optional: ACCESS_CODES (comma list), CLAUDE_MODEL.

const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
const clip = (s, n) => String(s || '').slice(0, n);

async function claude({ system, messages, max_tokens }) {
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

async function clientReply(b) {
  const p = b.profile || {}, plan = b.plan || {};
  const system = `You are role-playing ${clip(p.name, 60)}, ${Number(p.age) || 40}, a ${clip(p.job, 80)}, in a first meeting with a brand-new financial adviser at a South African life assurer. This is a training exercise for the adviser.
Hidden client type (never reveal or name it): ${clip(p.archetype, 20)}. ${clip(p.brief, 200)}
Rules:
- Speak as the client in natural spoken South African English, one to three short sentences. First person only.
- Never give feedback, never mention an AI, a simulation, scoring or the client type.
- You will receive a SCRIPT for this reply. Say it in your own natural words. Keep every fact, name, number and any question it contains. Add no new facts and no new personal history.
- Emotional tier: ${plan.tier === 'g' ? 'guarded, short and wary' : plan.tier === 'o' ? 'open, warm and candid' : 'neutral, polite and measured'}.
- Do not end with a question unless the script contains one.

SCRIPT FOR THIS REPLY (${clip(plan.kind, 20)}): ${clip(plan.core, 900)}`;
  const text = await claude({ system, messages: normalise(b.history), max_tokens: 220 });
  return { text: text.replace(/^["'\s]+|["'\s]+$/g, '') };
}

async function evaluate(b) {
  const transcript = (b.transcript || []).slice(-60).map(x => (x.who === 'adv' ? 'ADVISER: ' : 'CLIENT: ') + clip(x.text, 500)).join('\n');
  const r = b.result || {};
  const system = `You are a panel of four specialists reviewing a new financial adviser's first client interview (a training role-play). The scores are already fixed by a rubric; do not change them. Write short, strict, constructive commentary that cites concrete moments in the transcript. Plain English, no flattery.
Return ONLY JSON of this shape: {"overview":"<=70 words","panel":{"sales":"<=60 words: missed opportunities and judgement","coach":"<=60 words: listening, empathy, coaching stance","needs":"<=60 words: the five life problems (living too long, dying too soon, disability, inflation, dread disease) and fact-finding","legal":"<=60 words: ethics, disclosure, permission, advice before analysis, POPIA"}}`;
  const user = `Client: ${clip(JSON.stringify(r.client), 400)}\nTotal: ${Number(r.total) || 0}/100\nCriteria: ${clip(JSON.stringify(r.criteria), 1800)}\n\nTRANSCRIPT\n${transcript}`;
  const text = await claude({ system, messages: [{ role: 'user', content: user }], max_tokens: 700 });
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error('No JSON in evaluation');
  const o = JSON.parse(m[0]);
  return { overview: clip(o.overview, 600), panel: { sales: clip(o.panel && o.panel.sales, 500), coach: clip(o.panel && o.panel.coach, 500), needs: clip(o.panel && o.panel.needs, 500), legal: clip(o.panel && o.panel.legal, 500) } };
}

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  const codes = (process.env.ACCESS_CODES || '').split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
  const code = (req.headers.get('x-access-code') || '').trim().toUpperCase();
  if (codes.length && !codes.includes(code)) return json({ error: 'Unauthorised' }, 401);
  let body; try { const t = await req.text(); if (t.length > 80000) return json({ error: 'Too large' }, 413); body = JSON.parse(t); } catch (e) { return json({ error: 'Bad JSON' }, 400); }
  if (body.mode === 'check') return json({ ok: true });
  if (!process.env.ANTHROPIC_API_KEY) return json({ error: 'ANTHROPIC_API_KEY is not set' }, 503);
  try {
    if (body.mode === 'client') return json(await clientReply(body));
    if (body.mode === 'evaluate') return json(await evaluate(body));
  } catch (e) { return json({ error: String(e.message || e) }, 502); }
  return json({ error: 'Unknown mode' }, 400);
};
