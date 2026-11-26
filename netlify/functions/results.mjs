// Stores finished interviews so a trainer can see how each new adviser did.
// POST  (adviser app, needs the access code)  saves one result.
// GET   (trainer, header x-admin-code = ADMIN_CODE)  lists the saved results.
import { getStore } from '@netlify/blobs';

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });

export default async (req) => {
  const store = getStore('client-room-results');
  if (req.method === 'POST') {
    const codes = (process.env.ACCESS_CODES || '').split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
    const code = (req.headers.get('x-access-code') || '').trim().toUpperCase();
    if (codes.length && !codes.includes(code)) return json({ error: 'Unauthorised' }, 401);
    let b; try { const t = await req.text(); if (t.length > 20000) return json({ error: 'Too large' }, 413); b = JSON.parse(t); } catch (e) { return json({ error: 'Bad JSON' }, 400); }
    const rec = { adviser: String(b.adviser || '').slice(0, 60), total: Number(b.total) || 0, client: b.client || {}, criteria: Array.isArray(b.criteria) ? b.criteria.slice(0, 12) : [], at: b.at || new Date().toISOString() };
    const key = rec.at.replace(/[^0-9]/g, '') + '-' + Math.random().toString(36).slice(2, 7);
    await store.setJSON(key, rec);
    return json({ ok: true, key });
  }
  if (req.method === 'GET') {
    const admin = process.env.ADMIN_CODE;
    if (!admin || req.headers.get('x-admin-code') !== admin) return json({ error: 'Unauthorised' }, 401);
    const { blobs } = await store.list();
    const rows = await Promise.all(blobs.slice(-500).map(b => store.get(b.key, { type: 'json' })));
    return json(rows.filter(Boolean).sort((a, b) => (a.at < b.at ? 1 : -1)));
  }
  return json({ error: 'Method not allowed' }, 405);
};
