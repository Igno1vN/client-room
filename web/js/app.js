/* The Client Room: interface, voice and flow. */
(function () {
  'use strict';
  const cfg = window.CLIENT_ROOM_CONFIG || {}, LR = window.LR, E = LR.Engine, SC = LR.Scoring;
  let MODE = new URLSearchParams(location.search).get('mode') || cfg.mode || 'demo';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('clientroom.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('clientroom.' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  let S = null, accessCode = '', advName = '', hint = false, busy = false, lastResult = null, endArmed = false;

  /* ---------- basics ---------- */
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 4200); }
  function show(id) { $$('.screen').forEach(s => (s.hidden = s.id !== id)); window.scrollTo({ top: 0 }); }
  async function api(path, body) {
    const r = await fetch(cfg.apiBase + '/' + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-access-code': accessCode }, body: JSON.stringify(body) });
    if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
    return r.json();
  }
  const saved = store.get('theme'); if (saved) document.documentElement.setAttribute('data-theme', saved);
  $('#themeBtn').onclick = () => {
    const cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', next); store.set('theme', next);
  };
  const badge = $('#modeBadge');
  function setBadge() { if (MODE === 'live') { badge.textContent = 'Live · Claude'; badge.classList.add('live'); } else { badge.textContent = 'Demo engine'; badge.classList.remove('live'); } }
  const AUTO = MODE === 'auto'; if (AUTO) MODE = 'demo'; setBadge();

  /* ---------- access ---------- */
  (function waitingRoom() {
    const ppl = LR.PEOPLE.slice().sort(() => Math.random() - 0.5).slice(0, 7);
    $('#waiting').innerHTML = ppl.map(p => `<div class="wcard">${LR.avatar(p, 'n')}<span>${esc(p.n.split(' ')[0])}</span><small>${esc(p.job.split(/ (?:in|with|at|near|who|that) /)[0])}</small></div>`).join('');
  })();
  $('#fillCode').onclick = () => { $('#code').value = 'LIBERTY-DEMO'; $('#code').focus(); };
  $('#code').value = store.get('code', '');
  $('#accessForm').onsubmit = async e => {
    e.preventDefault();
    const code = $('#code').value.trim(), msg = $('#accessMsg'); msg.hidden = true;
    let ok = (cfg.accessCodes || []).map(c => c.toUpperCase()).includes(code.toUpperCase());
    if (AUTO) {
      try { accessCode = code; const c = await api('chat', { mode: 'check' }); if (c.live) { MODE = 'live'; ok = true; TTS = !!c.tts; } } catch (err) { /* no live service: stay in demo */ }
      setBadge();
    } else if (MODE === 'live') {
      try { accessCode = code; const c = await api('chat', { mode: 'check' }); ok = true; TTS = !!c.tts; } catch (err) { ok = false; if (err.status !== 401) { msg.textContent = 'The live service is not reachable right now.'; msg.hidden = false; return; } }
    }
    if (!ok) { msg.textContent = 'That code was not recognised. Check it and try again.'; msg.hidden = false; return; }
    accessCode = code; store.set('code', code); renderHistory(); $('#advName').value = store.get('name', ''); show('s-brief');
  };

  /* ---------- briefing ---------- */
  function renderHistory() {
    const h = store.get('history', []).slice(-5).reverse();
    $('#history').innerHTML = h.length ? '<b>Your recent interviews</b>' + h.map(x => `<div class="h-row"><span>${esc(x.client)}</span><span class="mono">${x.total}/100</span></div>`).join('') : '';
  }
  $('#briefForm').onsubmit = e => {
    e.preventDefault(); advName = $('#advName').value.trim() || 'Adviser'; hint = $('#hintMode').checked; store.set('name', advName);
    S = pickProfile(); enterRoom();
  };
  function pickProfile() {
    const seen = store.get('seen', []); let pick = null;
    for (let i = 0; i < 40; i++) {
      const s = E.newSession({ seed: Math.floor(Math.random() * 2 ** 31), adviser: advName, maxTurns: cfg.questions || 13 });
      pick = pick || s; if (!seen.includes(s.p.id + ':' + s.key)) { pick = s; break; }
    }
    seen.push(pick.p.id + ':' + pick.key); store.set('seen', seen.slice(-110)); return pick;
  }

  /* ---------- the room ---------- */
  const log = $('#log'), msgBox = $('#msg');
  function enterRoom() {
    busy = false; endArmed = false;
    $('#avatar').innerHTML = LR.avatar(S.p, 'n');
    $('#cName').textContent = S.p.n; $('#cMeta').textContent = `${S.p.a} · ${S.p.job}`;
    const h = $('#cHint'); h.hidden = !hint; if (hint) h.textContent = `Practice hint: ${S.A.label}. ${S.A.brief}`;
    const dots = $('#dots'); dots.style.gridTemplateColumns = `repeat(${S.maxTurns}, 1fr)`; dots.innerHTML = '<i></i>'.repeat(S.maxTurns);
    log.innerHTML = ''; msgBox.value = ''; msgBox.disabled = false; $('#sendBtn').disabled = false; $('#endBtn').disabled = true; $('#endBtn').textContent = 'End interview early';
    updateProgress(); show('s-room');
    const o = E.opening(S); setMood(o.mood);
    addSys('You step into the room. ' + o.cue);
    addMsg('cli', o.text, null); speak(o.text); msgBox.focus();
  }
  function updateProgress() {
    $('#qCount').textContent = `${S.turn} / ${S.maxTurns}`;
    $$('#dots i').forEach((d, i) => { d.className = i < S.turn ? (i >= S.maxTurns - 2 ? 'warn' : 'on') : ''; });
    $('#endBtn').disabled = S.finished || S.turn < 3;
  }
  function addMsg(who, text, cue) {
    const row = document.createElement('div'); row.className = 'row ' + who;
    if (cue && who === 'cli') { const c = document.createElement('div'); c.className = 'cue'; c.textContent = cue; row.appendChild(c); }
    const b = document.createElement('div'); b.className = 'bubble'; b.textContent = text; row.appendChild(b);
    log.appendChild(row); log.scrollTop = log.scrollHeight; return row;
  }
  function addSys(text) { const d = document.createElement('div'); d.className = 'sys'; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function typing() { const r = document.createElement('div'); r.className = 'row cli'; r.innerHTML = '<div class="bubble typing"><i></i><i></i><i></i></div>'; log.appendChild(r); log.scrollTop = log.scrollHeight; return r; }
  function setMood(m) { LR.setMood($('#avatar svg'), m); }
  function setSpeaking(on) { const s = $('#avatar svg'); if (s) s.classList.toggle('speaking', on); }

  async function liveClient(r) {
    const hist = S.log.slice(0, -1).slice(-13).map(x => ({ role: x.who === 'adv' ? 'user' : 'assistant', content: x.text }));
    const p = S.p, left = (cfg.questions || 13) - (S.turn || 0);
    const profile = { name: p.n, age: p.a, job: p.job, fam: p.fam, dep: p.dep, inc: p.inc, home: p.home, cov: p.cov, will: p.will, hl: p.hl, goal: p.goal, hook: p.hook, archetype: S.key, brief: S.A.brief, needs: S.A.needs };
    const guide = { tier: r.plan.tier, trust: r.trust, curveQ: r.plan.curveQ || '', refuse: !!r.refusing, warn: left <= 1 };
    const out = await api('chat', { mode: 'client', profile, guide, history: hist });
    if (!out.text) throw new Error('empty'); r.reply.cue = out.cue || r.reply.cue; return out.text;
  }

  async function send(e) {
    if (e) e.preventDefault();
    if (busy || !S || S.finished) return; const text = msgBox.value.trim(); if (!text) return;
    busy = true; msgBox.value = ''; stopListening(true); cancelSpeech();
    addMsg('adv', text);
    const r = E.step(S, text); updateProgress(); setMood(r.reply.mood);
    const t = typing(); let out = r.reply.text;
    if (MODE === 'live') { try { out = await liveClient(r); } catch (err) { toast('The live client is unavailable. Using the demo engine for this reply.'); } }
    await sleep(Math.min(1700, 450 + out.length * 7));
    t.remove(); S.log[S.log.length - 1].text = out;
    addMsg('cli', out, r.reply.cue); speak(out);
    if (S.finished) { await finishInterview(); } else { busy = false; msgBox.focus(); }
  }
  async function finishInterview() {
    busy = true; msgBox.disabled = true; $('#sendBtn').disabled = true; $('#endBtn').disabled = true; stopListening(true);
    await sleep(1400);
    const b = E.bye(S); setMood(b.mood); const t = typing(); await sleep(900); t.remove();
    addMsg('cli', b.text, null); speak(b.text); await sleep(900);
    addSys(b.reveal);
    const btn = document.createElement('button'); btn.className = 'btn btn-primary'; btn.type = 'button'; btn.textContent = 'See my evaluation'; btn.style.alignSelf = 'center';
    btn.onclick = () => showResult(); log.appendChild(btn); log.scrollTop = log.scrollHeight; btn.focus();
  }
  $('#sendForm').onsubmit = send;
  msgBox.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  $('#endBtn').onclick = () => {
    if (S.turn < 3 || S.finished || busy) return;
    if (!endArmed) { endArmed = true; $('#endBtn').textContent = 'Click again to confirm'; setTimeout(() => { endArmed = false; $('#endBtn').textContent = 'End interview early'; }, 4000); return; }
    S.finished = true; finishInterview();
  };

  /* ---------- voice ---------- */
  const synth = window.speechSynthesis; let voices = [];
  if (synth) { voices = synth.getVoices(); }
  const FEM = /female|zira|samantha|susan|hazel|fiona|karen|tessa|moira|victoria|serena|libby|sonia|natasha|catherine|leah|aria|jenny|michelle|emma|ava|clara|mia|maisie|ana|nova|allison|kate|amy|joanna|salli|kendra|ivy|sara|heather/i;
  const MAL = /\bmale\b|david|mark|daniel|james|alex|george|fred|oliver|ryan|guy|thomas|aaron|luke|davis|christopher|eric|brian|andrew|william|liam|steffan|arthur|matthew|joey|justin|kevin|russell|geraint/i;
  function voiceScore(v, p) {
    let sc = 0; const n = v.name + ' ' + v.lang;
    if (/natural|neural|online|premium|enhanced/i.test(n)) sc += 50; else if (/google/i.test(n)) sc += 30;
    if (/ZA/i.test(v.lang)) sc += 12; else if (/GB|AU|IN/i.test(v.lang)) sc += 6; else if (/US/i.test(v.lang)) sc += 4;
    if ((p.g === 'f' ? FEM : MAL).test(v.name)) sc += 25; else if ((p.g === 'f' ? MAL : FEM).test(v.name)) sc -= 25;
    if (/espeak|compact/i.test(n)) sc -= 40; if (v.localService === false) sc += 5;
    return sc;
  }
  function chooseVoice(p) {
    const en = voices.filter(v => /^en/i.test(v.lang)); const pick = $('#optVoice') && $('#optVoice').value;
    if (pick) { const m = en.find(v => v.name === pick); if (m) return m; }
    return en.slice().sort((x, y) => voiceScore(y, p) - voiceScore(x, p))[0] || null;
  }
  function fillVoiceList() {
    const sel = $('#optVoice'); if (!sel) return; const cur = store.get('voice', '');
    const en = voices.filter(v => /^en/i.test(v.lang)).sort((x, y) => x.name.localeCompare(y.name));
    sel.innerHTML = '<option value="">Best available (automatic)</option>' + en.map(v => `<option value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('');
    sel.value = en.some(v => v.name === cur) ? cur : '';
  }
  if (synth) { synth.onvoiceschanged = () => { voices = synth.getVoices(); fillVoiceList(); }; fillVoiceList(); }
  $('#optVoice').onchange = e => { store.set('voice', e.target.value); };
  let TTS = false, ttsAudio = null;
  function cancelSpeech() { if (synth) synth.cancel(); if (ttsAudio) { try { ttsAudio.pause(); } catch (e) { /* ignore */ } ttsAudio = null; } setSpeaking(false); }
  function speakPremium(text) {
    cancelSpeech(); const mine = {}; ttsAudio = mine;
    fetch(cfg.apiBase + '/speak', { method: 'POST', headers: { 'content-type': 'application/json', 'x-access-code': accessCode }, body: JSON.stringify({ text, gender: S.p.g, age: S.p.a, hurry: S.key === 'hurry' }) })
      .then(r => { if (!r.ok) throw new Error('tts ' + r.status); return r.blob(); })
      .then(b => { if (ttsAudio !== mine) return; const a = new Audio(URL.createObjectURL(b)); ttsAudio = a; a.onplay = () => setSpeaking(true); a.onended = a.onerror = () => setSpeaking(false); return a.play(); })
      .catch(() => { if (ttsAudio !== mine) return; TTS = false; ttsAudio = null; speak(text); });
    return true;
  }
  function speak(text) {
    const fake = () => { setSpeaking(true); setTimeout(() => setSpeaking(false), Math.min(6000, 600 + text.length * 45)); };
    if (!$('#optSpeak').checked) return fake();
    if (TTS && speakPremium(text)) return;
    if (!synth) return fake();
    synth.cancel(); const u = new SpeechSynthesisUtterance(text), v = chooseVoice(S.p);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-ZA';
    u.pitch = S.p.g === 'f' ? (S.p.a > 55 ? 1 : 1.12) : (S.p.a > 55 ? 0.85 : 0.95); u.rate = S.key === 'hurry' ? 1.12 : S.p.a > 60 ? 0.92 : 1;
    u.onstart = () => setSpeaking(true); u.onend = u.onerror = () => setSpeaking(false); synth.speak(u);
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null, listening = false, finalText = '';
  const mic = $('#micBtn'), micNote = $('#micNote');
  if (!SR) { mic.hidden = true; micNote.textContent = 'Voice input needs Chrome, Edge or Safari. You can still type.'; }
  else {
    rec = new SR(); rec.lang = 'en-ZA'; rec.interimResults = true; rec.continuous = true;
    let silenceT = null, userStop = false;
    const pauseMs = () => Number($('#optPause').value) || 0;
    function armSilence() {
      clearTimeout(silenceT); if (!$('#optAuto').checked || !pauseMs()) return;
      silenceT = setTimeout(() => { if (listening && msgBox.value.trim()) { userStop = true; try { rec.stop(); } catch (e) { /* ignore */ } } }, pauseMs());
    }
    rec.onresult = ev => { let interim = ''; for (let i = ev.resultIndex; i < ev.results.length; i++) { const r = ev.results[i]; if (r.isFinal) finalText += r[0].transcript + ' '; else interim += r[0].transcript; } msgBox.value = (finalText + interim).trim(); armSilence(); };
    rec.onend = () => {
      clearTimeout(silenceT);
      if (listening && !userStop && !rec.cancelled) { try { rec.start(); return; } catch (e) { /* fall through and finish */ } }
      const was = listening; listening = false; userStop = false; mic.classList.remove('on'); micNote.textContent = '';
      if (was && !rec.cancelled && $('#optAuto').checked && msgBox.value.trim()) send(); rec.cancelled = false;
    };
    rec.onerror = ev => { if (ev.error !== 'aborted') userStop = true; micNote.textContent = ev.error === 'not-allowed' ? 'Microphone blocked. Allow it in the address bar.' : ev.error === 'no-speech' ? 'I did not hear anything.' : 'Voice input stopped: ' + ev.error; };
    mic.onclick = () => {
      if (listening) { userStop = true; rec.stop(); return; }
      if (busy || !S || S.finished) return; cancelSpeech(); finalText = ''; msgBox.value = ''; rec.cancelled = false; userStop = false;
      try { rec.start(); listening = true; mic.classList.add('on'); micNote.textContent = pauseMs() && $('#optAuto').checked ? 'Listening. Take your time. I send after ' + pauseMs() / 1000 + ' seconds of silence, or press the microphone to send now.' : 'Listening. Press the microphone again when you are done.'; } catch (err) { /* already started */ }
    };
  }
  function stopListening(cancel) { if (rec && listening) { rec.cancelled = !!cancel; try { rec.abort && cancel && rec.abort(); } catch (e) { /* ignore */ } try { rec.stop(); } catch (e) { /* ignore */ } } }
  $('#optPause').value = store.get('pause', '3500'); $('#optPause').onchange = e => store.set('pause', e.target.value);
  $('#optSpeak').checked = store.get('speak', false); $('#optSpeak').onchange = e => { store.set('speak', e.target.checked); if (!e.target.checked) cancelSpeech(); };

  /* ---------- results ---------- */
  const ICON = { good: 'good', bad: 'bad', warn: 'warn' };
  const CHIPS = { 'pitch-early': ['Pitched too early', 'bad'], pressure: ['Pressure', 'bad'], guarantee: ['Guarantee', 'bad'], jargon: ['Unexplained jargon', 'warn'], knock: ['Criticised others', 'bad'], 'hook-followed': ['Followed a cue', 'good'], 'hook-missed': ['Missed a cue', 'warn'], 'curve-pass': ['Answered the client well', 'good'], 'curve-fail': ['Dodged the client', 'bad'], repeat: ['Repeated a question', 'warn'], refused: ['Not yet earned', 'warn'], monologue: ['Too long', 'warn'], defensive: ['Defensive', 'bad'], argues: ['Argued', 'bad'], criticises: ['Criticised existing cover', 'bad'], 'self-focus': ['Talked about yourself', 'warn'], 'closed-run': ['Run of closed questions', 'warn'], 'empathy-after-past': ['Empathy after the story', 'good'], 'review-frame': ['Check-up framing', 'good'], urgency: ['Cost of waiting', 'good'], transparent: ['Transparent', 'good'], acknowledged: ['Acknowledged', 'good'], accepts: ['Respected their position', 'good'], curious: ['Curious', 'good'], appreciates: ['Appreciated', 'good'] };
  function chipsFor(en) {
    const c = en.c, out = [];
    if (c.qOpen) out.push(['Open question', 'good']); else if (c.qClosed) out.push(['Closed question', '']);
    if (c.empathy) out.push(['Empathy', 'good']); if (c.reflect) out.push(['Reflection', 'good']); if (c.summary) out.push(['Summary', 'good']);
    if (c.permission) out.push(['Asked permission', 'good']); if (c.probe) out.push(['Probe', 'good']);
    en.flags.forEach(f => { if (CHIPS[f]) out.push(CHIPS[f]); });
    return out.filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i).map(x => `<span class="tag ${x[1]}">${esc(x[0])}</span>`).join('');
  }
  const segs = v => '<div class="segs" aria-hidden="true">' + [0, 1, 2, 3, 4].map(i => `<span class="seg"><i style="width:${Math.round(Math.max(0, Math.min(1, v - i)) * 100)}%"></i></span>`).join('') + '</div>';
  function spark(h) {
    const n = h.length, W = 300, H = 90, x = i => 8 + i * (W - 16) / Math.max(1, n - 1), y = v => H - 8 - v * (H - 16) / 100;
    const pts = h.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="Client trust over the interview"><line x1="0" x2="${W}" y1="${y(38)}" y2="${y(38)}" stroke="var(--line)" stroke-dasharray="3 4"/><line x1="0" x2="${W}" y1="${y(66)}" y2="${y(66)}" stroke="var(--line)" stroke-dasharray="3 4"/><text x="${W - 4}" y="${y(66) - 3}" text-anchor="end">open</text><text x="${W - 4}" y="${y(38) - 3}" text-anchor="end">neutral</text><text x="${W - 4}" y="${H - 1}" text-anchor="end">guarded</text><polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${x(n - 1)}" cy="${y(h[n - 1])}" r="4" fill="var(--amber)"/></svg>`;
  }
  async function showResult() {
    const res = SC.evaluate(S); lastResult = res;
    if (MODE === 'live') { try { const f = res.features; res.narrative = await api('chat', { mode: 'evaluate', transcript: S.log.map(x => ({ who: x.who, text: x.text })), result: { total: res.total, criteria: res.criteria.map(c => ({ id: c.id, score: c.score, note: c.note })), client: res.client } }); } catch (err) { toast('Live review unavailable. Showing the built-in evaluation.'); } }
    renderResult(res); show('s-result');
    const h = store.get('history', []); h.push({ t: Date.now(), name: advName, total: res.total, client: res.client.name + ' (' + res.client.archLabel + ')' }); store.set('history', h.slice(-30));
    if (MODE === 'live') api('results', { adviser: advName, total: res.total, client: res.client, criteria: res.criteria.map(c => ({ id: c.id, score: c.score })), at: new Date().toISOString() }).catch(() => {});
  }
  function renderResult(res) {
    const C = 2 * Math.PI * 54;
    $('#ring').innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="track" cx="60" cy="60" r="54" fill="none" stroke-width="10"/><circle class="val" cx="60" cy="60" r="54" fill="none" stroke-width="10" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><div class="num"><span>${res.total}<small>out of 100</small></span></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => { const v = $('#ring .val'); if (v) v.style.strokeDashoffset = C * (1 - res.total / 100); }));
    $('#band').textContent = res.band;
    const best = res.criteria.slice().sort((a, b) => b.score - a.score || b.w - a.w)[0], worst = res.criteria.slice().sort((a, b) => a.score / 5 * a.w - b.score / 5 * b.w)[0];
    $('#resSummary').textContent = `${advName}, your strongest area was ${best.name.toLowerCase()} (${best.score}/5). The biggest gain is in ${worst.name.toLowerCase()} (${worst.score}/5).` + (res.cap ? ` Your mark is capped at ${res.cap}: ${res.capReason}` : '');
    const c = res.client, narr = res.narrative && res.narrative.overview ? `<div class="card"><h3>The panel in short</h3><p>${esc(res.narrative.overview)}</p></div>` : '';
    $('#tab-overview').dataset.title = 'Overview';
    $('#tab-overview').innerHTML = `<div class="stack">
      <div class="card reveal"><div>${LR.avatar(S.p, 'n')}</div><div><p class="eyebrow">Your client was</p><h3>${esc(c.name)}, ${c.age}</h3><p>${esc(c.job.charAt(0).toUpperCase() + c.job.slice(1))}. <b>${esc(c.archLabel)}.</b> ${esc(c.archBrief)}</p><p><b>What this client needed:</b> ${esc(c.archNeeds)}</p></div></div>
      ${narr}
      <div class="grid2"><div class="card"><h3>Trust during the interview</h3>${spark(res.trust.hist)}<p class="small">The client started at ${Math.round(res.trust.start)} and finished at ${Math.round(res.trust.end)} out of 100.</p></div>
      <div class="card"><h3>Work on these next</h3><ol class="focus">${res.focus.map(f => `<li><b>${esc(f.name)}.</b> ${esc(f.tip)}</li>`).join('')}</ol></div></div>
      <div class="grid2"><div class="card"><h3>The five life problems</h3><p>${Object.keys(LR.FIVE).map(k => `<span class="tag ${res.five.covered.includes(k) ? 'good' : 'warn'}">${esc(LR.FIVE[k].name)}${res.five.covered.includes(k) ? '' : ' (missed)'}</span>`).join('')}</p></div>
      <div class="card"><h3>Fact-finding</h3><p>${Object.keys(SC.TOPICS).map(k => `<span class="tag ${res.topics.covered.includes(k) ? 'good' : 'warn'}">${esc(SC.TOPICS[k])}${res.topics.covered.includes(k) ? '' : ' (missed)'}</span>`).join('')}</p></div></div>
      ${res.missed.length ? `<div class="card"><h3>Cues you walked past</h3><ul>${res.missed.map(m => `<li>The client said: <i>"${esc(m.said)}"</i><br><span class="small">${esc(m.tip)}</span></li>`).join('')}</ul></div>` : ''}
      ${res.curves.length ? `<div class="card"><h3>Questions the client put to you</h3><ul>${res.curves.map(v => `<li><span class="tag ${v.ok ? 'good' : 'bad'}">${v.ok ? 'Handled' : 'Weak answer'}</span> <i>"${esc(v.q)}"</i>${v.ok ? '' : `<br><span class="small">${esc(v.tip)}</span>`}</li>`).join('')}</ul></div>` : ''}
    </div>`;
    $('#tab-rubric').dataset.title = 'Rubric';
    $('#tab-rubric').innerHTML = `<div class="card">${res.criteria.map(k => `<div class="crit"><div><h3>${esc(k.name)}</h3><span class="w">${k.w} marks of 100</span></div><div>${segs(k.score)}<span class="score">${k.score} / 5</span></div><div><p>${esc(k.note)}</p><p class="${k.good ? '' : 'tip'}">${esc(k.good ? k.verdict : k.verdict)}</p>${k.good ? '' : `<p class="tip"><b>Try this.</b> ${esc(k.tip)}</p>`}</div></div>`).join('')}</div>`;
    $('#tab-panel').dataset.title = 'Specialist panel';
    $('#tab-panel').innerHTML = `<div class="grid2">${res.panel.map(p => `<div class="card panel-card"><h3>${esc(p.name)}</h3><p class="small">${esc(p.focus)}</p><div class="mark-n">${p.mark}<span class="small"> / 100</span></div>
      ${res.narrative && res.narrative.panel && res.narrative.panel[p.id] ? `<p>${esc(res.narrative.panel[p.id])}</p>` : ''}
      ${p.strengths.length ? `<h4>What worked</h4><ul>${p.strengths.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${p.improve.length ? `<h4>What to improve</h4><ul>${p.improve.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${p.extra.length ? `<h4>Specific to your interview</h4><ul>${p.extra.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`).join('')}</div>`;
    $('#tab-transcript').dataset.title = 'Transcript';
    let last = null, html = '';
    S.log.forEach(en => {
      if (en.who === 'adv') { last = en; html += `<div class="t"><span class="n">Q${en.turn}</span><div><div class="adv">${esc(en.text)}</div><div class="chips">${chipsFor(en)}</div>`; }
      else if (en.turn === 0 || en.bye) { html += `<div class="t"><span class="n"></span><div><div class="cli">${en.cue ? '<i>' + esc(en.cue) + '</i> ' : ''}${esc(en.text)}</div></div></div>`; }
      else { html += `<div class="cli">${en.cue ? '<i>' + esc(en.cue) + '</i> ' : ''}${esc(en.text)}</div></div></div>`; }
    });
    $('#tab-transcript').innerHTML = `<div class="card tline">${html}</div>`;
    switchTab('overview');
  }
  function switchTab(name) {
    $$('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    $$('.tabpanel').forEach(p => (p.hidden = p.id !== 'tab-' + name)); window.scrollTo({ top: 0 });
  }
  $$('.tabs button').forEach(b => (b.onclick = () => switchTab(b.dataset.tab)));
  $('#printBtn').onclick = () => window.print();
  $('#againBtn').onclick = () => { renderHistory(); show('s-brief'); };
  window.__clientRoom = { get session() { return S; }, get result() { return lastResult; } };
})();
