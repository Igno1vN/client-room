// Optional natural voice for the client. Needs OPENAI_API_KEY (and ACCESS_CODES). If anything fails, the page falls back to the browser voice.
// Optional env: TTS_MODEL (default tts-1; try gpt-4o-mini-tts), TTS_VOICE_F, TTS_VOICE_M, TTS_VOICE_OLD_M.
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  const codes = (process.env.ACCESS_CODES || '').split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
  const code = (req.headers.get('x-access-code') || '').trim().toUpperCase();
  if (!codes.length || !codes.includes(code)) return json({ error: 'Unauthorised' }, 401);
  if (!process.env.OPENAI_API_KEY) return json({ error: 'OPENAI_API_KEY is not set' }, 503);
  let b; try { const t = await req.text(); if (t.length > 6000) return json({ error: 'Too large' }, 413); b = JSON.parse(t); } catch (e) { return json({ error: 'Bad JSON' }, 400); }
  const text = String(b.text || '').slice(0, 700); if (!text.trim()) return json({ error: 'No text' }, 400);
  const age = Number(b.age) || 40;
  const voice = b.gender === 'f' ? (process.env.TTS_VOICE_F || (age > 55 ? 'sage' : 'nova')) : (age > 55 ? (process.env.TTS_VOICE_OLD_M || 'onyx') : (process.env.TTS_VOICE_M || 'echo'));
  const model = process.env.TTS_MODEL || 'tts-1';
  const payload = { model, voice, input: text, speed: b.hurry ? 1.1 : age > 60 ? 0.93 : 1.0, response_format: 'mp3' };
  if (/gpt-4o/.test(model)) { delete payload.speed; payload.instructions = 'Speak as a South African client in a real conversation: natural, relaxed, conversational pace.' + (b.hurry ? ' Brisk and impatient.' : ''); }
  const r = await fetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { authorization: 'Bearer ' + process.env.OPENAI_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify(payload) });
  if (!r.ok) return json({ error: 'TTS ' + r.status }, 502);
  return new Response(await r.arrayBuffer(), { status: 200, headers: { 'content-type': 'audio/mpeg', 'cache-control': 'no-store' } });
};
