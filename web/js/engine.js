/* Conversation engine for the demo (offline) mode.
   It classifies what the adviser said, moves a hidden trust score, and builds the client's reply.
   The same engine also feeds the live (Claude) mode with the plan the client should follow. */
(function (root) {
  'use strict';
  const LR = (root.LR = root.LR || {});

  const PR = { m: { S: 'He', s: 'he', o: 'him', p: 'his' }, f: { S: 'She', s: 'she', o: 'her', p: 'her' } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const tierOf = t => (t < 38 ? 'g' : t < 66 ? 'n' : 'o');
  function mulberry(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

  /* ---------- what the adviser said ---------- */
  const RX = {
    greet: /\b(hi|hello|hey|howzit|good (morning|afternoon|evening)|nice to meet|pleasure to meet|how are you|my name is|thank(s| you) for (seeing|meeting|your time|having|taking|coming|making)|welcome|I am (a |an )?(new )?(financial )?(adviser|advisor)|I'?m (a |an )?(new )?(financial )?(adviser|advisor)|I'?m (new|from|with))\b/i,
    agenda: /(agenda|plan for today|how I'?d like to (use|spend)|what I'?d like to do|purpose of|before we (start|begin|get started)|(\d+|ten|fifteen|twenty|thirty) minutes|here to (understand|listen|learn|help)|not here to sell|no pressure|not going to (push|sell)|short (version|conversation)|bottom line)/i,
    permission: /(may i|can i ask|could i ask|is it (okay|ok|alright|fine)|do you mind|would it be (okay|alright|fine)|if you don'?t mind|would you be comfortable|are you comfortable|happy to share|permission|would you mind)/i,
    job: /(what do you do|for a living|your (job|work|career|occupation|profession)|tell me about your work|where do you work|how long have you been (working|teaching|nursing|farming)|what'?s your role)/i,
    family: /(family|kids|children|child|spouse|wife|husband|partner|married|dependan?ts?|depend on you|who (relies|lives)|siblings|parents|home life|who is at home)/i,
    income: /(income|earn|salary|afford|budget|monthly (expenses|cash|income)|how much do you (make|bring)|what comes in|cash ?flow|your finances)/i,
    home: /(\bhome\b|\bhouse\b|\bbond\b|mortgage|\brent(ing)?\b|\bdebts?\b|\bloans?\b|\bcar\b|vehicle|where do you live|commitments|expenses)/i,
    health: /(health|medical|doctor|illness|condition|smok|family history|medication|fitness)/i,
    goals: /(\bgoals?\b|dream|future|what matters|important to you|want to achieve|\bhope\b|plans? for|aspir|vision|look like in (five|ten|\d+)|what would you like|priorit)/i,
    worry: /(worr|concern|afraid|scared|\bfear|keeps you up|what if|nervous|anxious|bother|stress)/i,
    will: /(\b(have|got|made|drawn|updated|do you have|your) (a )?will\b|will and (testament|estate)|\bestate\b|executor|testament|guardian|who would (look after|raise|take care)|\binherit|\bbequest)/i,
    cover: null, past: null,
    fiveLong: /(retire|retirement|pension|outlive|run out of money|live (too )?long|old age|longevity|when you stop working|golden years|nest egg)/i,
    fiveDie: /(not here|no longer (here|around)|were gone|\bdie\b|\bdies\b|\bdeath\b|\bdying\b|pass(ed)? away|not there|funeral|something (were to |should |would )?happen(ed)? to you|leave behind|breadwinner|weren'?t (here|around)|your family (manage|cope|survive)|if you passed)/i,
    fiveDis: /(disab|can'?t work|unable to work|couldn'?t work|injur|accident|income protection|stop(ped)? working|off work|lose your income|unable to earn|too ill to)/i,
    fiveInfl: /(inflation|prices (go|rise|rising|are)|rising prices|price increases|cost of living|purchasing power|value of (your )?money|worth less|rising costs|more expensive)/i,
    fiveDread: /(cancer|dread(ed)? disease|critical illness|heart attack|stroke|serious illness|major illness|diagnos)/i,
    reflect: /(what I'?m hearing|I heard you|I hear you|sounds like|so you(?:'re| are)|if I understand|let me check|you'?re saying|what you'?re telling me|you mentioned|you said|it seems (like|that)|it sounds|did I get that right|correct me)/i,
    summary: /(to summar|let me recap|in summary|to sum up|so far (I|we)|recap|bringing (it|this) together|let me (just )?(pull|put) (it|this) together)/i,
    empathy: /(I understand|that must (be|have)|sounds (hard|difficult|tough|stressful|frustrating|painful|scary|heavy)|I'?m sorry|I can (imagine|see)|thank you for (sharing|telling|trusting|being)|that makes sense|I appreciate you (telling|sharing|being)|must have been|that'?s a lot|a lot to (carry|deal with|handle|bear)|sounds like (a lot|that was|that must)|that sounds (like )?(a lot|hard|heavy)|no wonder|I hear how|it'?s (understandable|natural))/i,
    probe: /(tell me more|say more|elaborate|what do you mean|why is that|how come|what makes (you|that)|can you explain|give me an example|what was that like|how did that (feel|affect|change)|go on\b)/i,
    pitch: /(I (would |can |could )?(recommend|suggest|propose) (you|a|an|the|this|that)|(let'?s|let me) (get|put) you (on|into|in)|sign (here|up|now|today|below)|our (product|policy|plan|solution|package|range)|premiums? (of|will be|would be|is|are)|R ?\d[\d ,]* (per|a|\/) ?month|you (should|need to|must|ought to) (buy|take out|get|sign|start|have) (a|an|the|this|our)|buy (a|this|our)|take out (a|this|our)|quote you|special offer|best (product|policy|plan|option) (for|on))/i,
    pressure: /(before it'?s too late|don'?t wait|do not wait|you can'?t afford (to|not)|limited time|today only|only today|act now|sign (now|today)|urgent(ly)?|right now|last chance|won'?t last)/i,
    guarantee: /(guarantee|100 ?%|\bpromise|never (fail|reject|decline|refuse)|always pay|can'?t go wrong|no risk|risk[- ]free|definitely (pay|cover))/i,
    close: /(next step|follow[- ]?up|meet again|another (meeting|session|conversation)|appointment|needs analysis|\bFNA\b|schedule|come back|book (a|you|us|an)|set up a|diarise|put (it|something) in (the|your) diary|when (can|could|would) we|send you|call you (on|next|tomorrow)|see you (on|next|again)|same time next|review (meeting|session))/i,
    fna: /(needs analysis|\bFNA\b|financial (needs )?(review|check|plan)|full picture|check-?up|detailed look)/i,
    jargon: /(actuarial|underwriting|surrender value|endowment|annuit|\brider\b|beneficiary nomination|premium waiver|escalat(ion|ing)|decreasing term|whole life|contingent|testamentary|capitalis(e|ation)|lump ?sum|sum assured|proposal form)/i,
    explain: /(meaning|that means|in other words|simply|basically|for example|in plain|what that is)/i,
    knock: /(rip.?off|crooks|\bscam|terrible (company|insurer|adviser)|waste of money|useless|they'?re all|other (companies|advisers|brokers) (are|just)|dodgy)/i,
    appreciate: /(great (job|choice|that)|well done|smart|wise|sensible|good (to hear|that you)|impressive|that'?s (good|great|responsible)|credit to you|glad you)/i,
    review: /(check-?up|review|health check|still fits|life changes|has changed|have changed|\bgap\b|top[- ]?up|up to date|annual|keep (it )?current|since you (bought|took|started))/i,
    lastReviewed: /(when (did|was) (you|it) (last|first)|last (time|reviewed)|how long ago)/i,
    urgency: /(what happens if|if you wait|cost of (waiting|delay|doing nothing)|what would it mean if|what if (nothing|something)|how would (your|the) (family|household)|if (nothing|you do nothing)|the longer|harder to get|more expensive to)/i,
    quant: /(\bR ?\d|\brand\b|per month|a month|percent|%|a year|\d+ (years|months))/i,
    curious: /(what would make|what matters|curious|help me understand|what'?s your (view|take|thinking)|how do you (see|think|feel)|what do you think|what has worked)/i,
    accepts: /(fair enough|that'?s fine|I respect|no problem|I understand you'?re|totally fine|that'?s okay|you'?re entitled|no pressure|not here to sell|not going to push|that'?s your (choice|decision|call))/i,
    defensive: /(not all|not every|we'?re different|that'?s not how we|that'?s unusual|that'?s rare|most (insurers|companies|advisers)|I can assure you|trust me|I promise|that would never happen)/i,
    transparent: /(in writing|explain every|walk you through|read (it|them) together|no hidden|transparent|plain language|simple language|take your time|no obligation|bring (someone|your)|second opinion|go through (it|each|everything))/i,
    apologise: /(I'?m sorry (that|you|to hear)|that should not have|that shouldn'?t have|that wasn'?t (fair|right)|sorry about that|that'?s not (acceptable|okay|right))/i,
    personal: /(how'?s your (day|week)|weather|traffic|\bdrive\b|\btea\b|coffee|\bwater\b|hobb|weekend|for fun|free time|where are you from|grew up|enjoy doing)/i,
    insWord: /(insurance|insured|polic(y|ies)|life cover|\bcover(age|ed)?\b|assurance|medical aid|funeral (plan|cover|policy)|annuity)/i,
    haveWord: /(do you (already |currently )?have|currently|existing|already|\bgot\b|in place|what (do you|kind|type)|\bany\b|with (a|an|which)|who (are you|is your)|how much)/i,
    pastWord: /(experience|ever claimed|claim(ed)? (before|in the past)|previous(ly)?|bad experience|burnt|burned|let you down|what happened|in the past|before with|tried (insurance|a policy)|how did that go|sold you)/i
  };
  const FACT_ORDER = ['past', 'will', 'cover', 'fiveDie', 'fiveDis', 'fiveDread', 'fiveLong', 'fiveInfl', 'health', 'income', 'home', 'family', 'job', 'worry', 'goals'];
  const SENSITIVE = { income: 1, health: 1, will: 1, past: 1 };
  const FIVE = ['fiveLong', 'fiveDie', 'fiveDis', 'fiveInfl', 'fiveDread'];
  const OPEN_START = /^(what|how|why|tell me|describe|walk me|help me understand|talk me through|share|explain|could you tell|can you tell|would you tell|what's|how's)\b/i;
  const Q_START = /^(what|how|why|when|where|who|which|do|does|did|can|could|would|will|is|are|were|was|have|has|tell me|describe|walk me|help me|talk me|share|explain)\b/i;

  function classify(text) {
    const t = String(text || '').trim();
    const words = t ? t.split(/\s+/).length : 0;
    const c = { words };
    Object.keys(RX).forEach(k => { if (RX[k]) c[k] = RX[k].test(t); });
    c.cover = c.insWord && (c.haveWord || /\b(have|hold|own|get)\b/i.test(t)) && !/experience|claimed/i.test(t);
    c.past = c.pastWord && (c.insWord || /sold you|burnt|burned|let you down|bad experience|what happened/i.test(t));
    const sents = t.split(/(?<=[.?!])\s+/).filter(Boolean);
    let qo = 0, qc = 0;
    sents.forEach(s => { const q = /\?\s*$/.test(s) || Q_START.test(s.trim()); if (q) { OPEN_START.test(s.trim()) ? qo++ : qc++; } });
    c.qOpen = qo; c.qClosed = qc; c.isQ = qo + qc > 0;
    c.intents = FACT_ORDER.filter(k => c[k]);
    const self = (t.match(/\b(I|I'm|I've|my|we|our|we're|us|Liberty)\b/g) || []).length;
    c.selfFocus = words > 12 && self / words > 0.16;
    return c;
  }

  /* ---------- sessions ---------- */
  function newSession(opts) {
    opts = opts || {};
    const seed = opts.seed != null ? opts.seed : Math.floor(Math.random() * 2 ** 31);
    const r = mulberry(seed);
    const people = LR.PEOPLE, keys = Object.keys(LR.ARCH);
    const p = opts.person ? people.find(x => x.id === opts.person) : pick(r, people);
    const key = opts.arch || pick(r, keys);
    const A = LR.ARCH[key], P = LR.POOLS;
    const friends = P.friends.filter(f => f !== p.n.split(' ')[0]);
    const S = {
      seed, r, p, A, key, adviser: opts.adviser || 'Adviser',
      v: { burn: pick(r, P.burn), later: pick(r, P.later), laterShort: pick(r, P.laterShort), nope: pick(r, P.nope), have: pick(r, P.have), friend: pick(r, friends) },
      trust: A.trust0, trust0: A.trust0, turn: 0, maxTurns: opts.maxTurns || 13, log: [], trustHist: [A.trust0],
      topics: {}, five: {}, asked: {}, hooks: [], pendingHook: null, hookDropped: false, curves: [], pendingCurve: null,
      closedRun: 0, pitches: 0, refused: 0, permTurn: -9, lastMain: null, lastHookTurn: -9, flagCount: {}, warned: false, finished: false, seenCues: 0
    };
    const ids = (LR.CURVE_BY_ARCH[key] || ['time', 'cost']).slice().sort(() => r() - 0.5);
    S.curveAt = {}; S.curveAt[4 + Math.floor(r() * 2)] = ids[0]; S.curveAt[9 + Math.floor(r() * 2)] = ids[1];
    return S;
  }

  function fill(S, str, extra) {
    const p = S.p, pr = PR[p.g];
    const map = Object.assign({ S: pr.S, s: pr.s, o: pr.o, p: pr.p, first: p.n.split(' ')[0], job: p.job, dep: p.dep, Dep: cap(p.dep), burn: S.v.burn, later: S.v.later, later_short: S.v.laterShort, nope: S.v.nope, have: S.v.have, friend: S.v.friend }, extra || {});
    return String(str).replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  }

  function factOf(S, k, tier) {
    const p = S.p, r = S.r;
    switch (k) {
      case 'job': return `I'm a ${p.job}.`;
      case 'family': return p.fam;
      case 'income': return p.inc;
      case 'home': return p.home;
      case 'will': return p.will;
      case 'health': return p.hl;
      case 'cover':
        if (S.key === 'content') return `${S.v.have} It was arranged years ago and I believe it is plenty.`;
        if (S.key === 'burnt') return `I cancelled most of it after what happened. ${p.cov}`;
        return p.cov;
      case 'goals': return tier === 'g' ? `Nothing special. Get by and look after ${p.dep}.` : p.goal;
      case 'worry': return tier === 'g' ? 'Money, like everybody.' : (S.hookDropped ? fill(S, pick(r, ["I worry whether I'm doing enough for {dep}.", "I keep wondering whether I could look after {dep} if things went wrong.", 'Money, and whether I have left it too late.'])) : 'Money, mostly. And the future.');
      default:
        if (LR.FIVE[k]) return fill(S, pick(r, LR.FIVE[k][tier]));
        return '';
    }
  }

  /* ---------- trust ---------- */
  function adjust(S, c, text) {
    const A = S.key, w = c.words; let d = 0; const fl = [];
    const add = (n, f) => { d += n; if (f) fl.push(f); };
    if (S.turn === 1 && c.greet) { add(A === 'hurry' ? 2 : 4, 'greeted'); if (A === 'hurry' && w > 25) add(-4, 'long-opening'); }
    if (c.agenda) add(A === 'hurry' && S.turn <= 2 ? 6 : 2, 'agenda');
    if (c.permission) { add(A === 'noint' ? 6 : 3, 'permission'); S.permTurn = S.turn; }
    if (c.empathy) { add(6, 'empathy'); if (S.lastMain === 'past') add(3, 'empathy-after-past'); if (S.lastHookTurn === S.turn - 1) fl.push('empathy-on-hook'); }
    if (c.reflect) add(7, 'reflect');
    if (c.summary) add(4, 'summary');
    if (c.probe) add(3, 'probe');
    if (c.qOpen > 0) add(3, 'open');
    if (c.qClosed >= 1 && c.qOpen === 0) { S.closedRun++; if (S.closedRun >= 3) add(-3, 'closed-run'); } else S.closedRun = 0;
    if (c.pitch) {
      const early = S.turn < 9 || Object.keys(S.topics).length < 5;
      if (early) add(A === 'noint' || A === 'burnt' ? -18 : -12, 'pitch-early'); else add(-3, 'pitch');
      S.pitches++;
    }
    if (c.pressure) add(-10, 'pressure');
    if (c.guarantee) add(-8, 'guarantee');
    if (c.jargon && !c.explain) add(-3, 'jargon');
    if (c.knock) add(-6, 'knock');
    if (c.selfFocus) add(-3, 'self-focus');
    if (w > 55) add(A === 'hurry' ? -8 : -3, 'monologue');
    if (A === 'hurry') { if (w <= 22) add(2, 'brief'); if (c.agenda && S.turn <= 2) fl.push('agenda-early'); }
    if (A === 'postpone') { if (c.urgency) add(5, 'urgency'); if (c.urgency && c.quant) add(2, 'quantified'); else if (c.quant && S.turn > 3) add(1, 'quantified'); if (c.pressure) add(-4, 'pushy'); }
    if (A === 'noint') { if (c.curious) add(3, 'curious'); if (c.accepts) add(4, 'accepts'); if (/(everyone|everybody|all of us) needs?|you do need|you really should/i.test(text)) add(-6, 'argues'); }
    if (A === 'burnt') {
      if (c.past && c.permission) add(5, 'past-with-permission'); else if (c.past) add(1, 'past-asked');
      if (c.defensive) add(-8, 'defensive'); if (c.transparent) add(5, 'transparent'); if (c.apologise) add(5, 'acknowledged');
    }
    if (A === 'content') {
      if (c.appreciate) add(4, 'appreciates'); if (c.review) add(6, 'review-frame'); if (c.lastReviewed) add(5, 'last-reviewed');
      if (/(not enough|under-?insured|you'?re (not|under)|outdated|bad (policy|product)|poor)/i.test(text)) add(-10, 'criticises');
    }
    return { d, fl };
  }

  function fresh(S, key, arr) {
    S.used = S.used || {};
    const u = (S.used[key] = S.used[key] || []);
    let pool = arr.filter(x => !u.includes(x));
    if (!pool.length) { S.used[key] = []; pool = arr; }
    const v = pick(S.r, pool); S.used[key].push(v); return v;
  }

  function hookFollowed(h, text, c) {
    if (h.kw.test(text)) return true;
    if (h.tag === 'personal' && (c.reflect || c.empathy || c.probe)) return true;
    if (c.reflect || c.empathy || c.probe) {
      const ws = (h.say.toLowerCase().match(/[a-z]{5,}/g) || []);
      return ws.some(x => text.toLowerCase().includes(x));
    }
    return false;
  }

  /* ---------- step ---------- */
  function step(S, text) {
    text = String(text || '').trim();
    S.turn++;
    const c = classify(text);
    const entry = { who: 'adv', turn: S.turn, text, c, flags: [] };
    let extra = 0;

    if (S.pendingHook) {
      const h = S.pendingHook; h.followed = hookFollowed(h, text, c);
      entry.flags.push(h.followed ? 'hook-followed' : 'hook-missed');
      extra += h.followed ? 6 : -2; S.pendingHook = null;
    }
    if (S.pendingCurve) {
      const cv = LR.CURVES[S.pendingCurve.id];
      const ok = cv.ok.test(text) && !cv.bad.test(text);
      S.curves.push({ id: S.pendingCurve.id, turn: S.pendingCurve.turn, ok, q: cv.q, tip: cv.tip });
      entry.flags.push(ok ? 'curve-pass' : 'curve-fail'); extra += ok ? 4 : -6; S.pendingCurve = null;
    }

    const adj = adjust(S, c, text);
    entry.flags.push.apply(entry.flags, adj.fl);
    S.trust = clamp(S.trust + adj.d + extra, 0, 100);
    S.trustHist.push(S.trust);
    const delta = adj.d + extra;
    const tier = tierOf(S.trust);
    entry.tier = tier;
    entry.flags.forEach(f => { S.flagCount[f] = (S.flagCount[f] || 0) + 1; });

    /* decide the kind of reply */
    const facts = c.intents;
    let kind = 'fallback';
    if (c.pitch) kind = 'pitch'; else if (c.urgency) kind = 'urgency'; else if (c.close && !facts.length) kind = 'close';
    else if (facts.length) kind = 'fact'; else if (c.probe) kind = 'probe'; else if (c.summary) kind = 'summary';
    else if (c.reflect) kind = 'reflect'; else if (c.empathy) kind = 'empathy'; else if (c.permission) kind = 'permission';
    else if (c.agenda) kind = 'agenda'; else if (c.greet) kind = 'greet';

    const A = S.A, r = S.r; let main = null, body = '';
    const ack = (c.empathy ? 'Thanks. ' : c.reflect ? "Yes, that's right. " : '');
    const react = (k) => fill(S, fresh(S, 'r' + k + tier, A.react[k][tier]));
    if (kind === 'fact') main = facts[0];
    const permOk = S.turn - S.permTurn <= 1;
    const refusing = kind === 'fact' && SENSITIVE[main] && tier === 'g' && !permOk;
    const repeating = kind === 'fact' && !refusing && (S.asked[main] || 0) >= 1 && main !== 'goals';
    const hookIntents = ['goals', 'worry', 'family', 'fiveDie', 'fiveDis', 'fiveDread', 'fiveLong', 'health'];
    const emotional = kind === 'probe' || kind === 'empathy' || kind === 'reflect' || (kind === 'fact' && hookIntents.includes(main)) || (tier === 'o' && c.qOpen > 0);
    const dropNow = !S.hookDropped && tier !== 'g' && S.turn >= 3 && emotional && !refusing && !repeating;
    const hookText = dropNow ? ' ' + S.p.hook : '';

    if (kind === 'pitch') body = react('pitch');
    else if (kind === 'urgency') body = react('urgency');
    else if (kind === 'close') body = react('close');
    else if (kind === 'fact') {
      if (SENSITIVE[main] && !permOk) S.noPerm = (S.noPerm || 0) + 1;
      if (refusing) { body = pick(r, LR.SH.refuse); S.refused++; entry.flags.push('refused'); S.trust = clamp(S.trust - 1, 0, 100); }
      else if (repeating) { body = pick(r, LR.SH.repeat) + (tier !== 'g' ? ' ' + factOf(S, main, tier) : ''); entry.flags.push('repeat'); S.trust = clamp(S.trust - 3, 0, 100); }
      else {
        if (main === 'past') body = react('past') + hookText;
        else body = fill(S, fresh(S, 'w' + tier, A.wrap[tier]), { f: factOf(S, main, tier) + hookText });
        if (!FIVE.includes(main)) S.topics[main] = S.turn; else S.five[main] = S.turn;
        if (facts.length > 1 && tier !== 'g' && !(SENSITIVE[facts[1]] && !permOk)) {
          const m2 = facts[1]; body += ' ' + (m2 === 'past' ? react('past') : factOf(S, m2, tier));
          if (FIVE.includes(m2)) S.five[m2] = S.turn; else S.topics[m2] = S.turn;
          S.asked[m2] = (S.asked[m2] || 0) + 1;
        }
      }
      S.asked[main] = (S.asked[main] || 0) + 1;
    }
    else if (kind === 'probe') body = tier === 'g' ? "I'd rather leave it there." : (S.hookDropped ? fill(S, fresh(S, 'more', LR.SH.more)) : 'Well...');
    else if (kind === 'summary') body = pick(r, LR.SH.summary[tier]);
    else if (kind === 'reflect') body = pick(r, LR.SH.reflect[tier]);
    else if (kind === 'empathy') body = pick(r, LR.SH.empathy[tier]);
    else if (kind === 'permission') body = pick(r, LR.SH.permission[tier]);
    else if (kind === 'agenda') body = pick(r, LR.SH.agenda[tier]);
    else if (kind === 'greet') body = pick(r, LR.SH.greet[tier]) + ((c.personal || /how are you/i.test(text)) ? (tier === 'g' ? ' Fine.' : ' Fine, thanks.') : '');
    else body = fill(S, fresh(S, 'fb' + tier, A.fallback[tier]));
    if (kind === 'fact' && ack && !refusing && !repeating) body = ack + body;
    if (dropNow && kind !== 'fact') body += hookText;

    /* hooks the client may drop */
    let hookTag = null;
    if (dropNow) {
      S.hookDropped = true; hookTag = 'personal';
      S.pendingHook = { tag: 'personal', say: S.p.hook, kw: new RegExp(S.p.hk, 'i'), turn: S.turn };
    } else if (kind === 'fact' && main === 'will' && !refusing && !repeating && /^(No|.*(old|not updated|find it))/i.test(S.p.will)) {
      hookTag = 'will'; S.pendingHook = { tag: 'will', say: S.p.will, kw: /(why|who|children|guardian|what would happen|estate|executor|update|draft|attorney|plan|importan)/i, turn: S.turn };
    } else if (kind === 'fact' && main === 'cover' && !refusing && !repeating) {
      hookTag = 'cover'; S.pendingHook = { tag: 'cover', say: factOf(S, 'cover', tier), kw: /(how much|amount|enough|times|salary|shortfall|gap|last (time|review)|when (did|was)|still|changed|what (does|is) it|sum|term|monthly|premium)/i, turn: S.turn };
    }
    if (hookTag) { S.hooks.push(S.pendingHook); if (hookTag === 'personal') S.lastHookTurn = S.turn; }

    /* curveball and warning */
    let curveQ = null;
    if (S.curveAt[S.turn] && S.turn < S.maxTurns) { const id = S.curveAt[S.turn]; curveQ = LR.CURVES[id].q; S.pendingCurve = { id, turn: S.turn }; body += ' ' + curveQ; }
    if (S.turn === S.maxTurns - 2 && !curveQ) body += ' ' + pick(r, LR.SH.warn);
    if (S.turn === S.maxTurns - 1 && !S.warned) { S.warned = true; if (!curveQ) body += ' ' + pick(r, LR.SH.warn); }

    S.lastMain = kind === 'fact' ? main : kind;
    const cue = fill(S, fresh(S, 'cue' + tier, A.cues[tier]));
    const mood = delta <= -8 ? 'a' : tier;
    entry.main = main; entry.kind = kind; entry.delta = delta;
    S.log.push(entry);
    const reply = { text: body.trim(), cue, tier, mood, hookTag, curveQ };
    S.log.push({ who: 'cli', turn: S.turn, text: reply.text, cue, tier, hookTag, curveQ });
    if (S.turn >= S.maxTurns) S.finished = true;
    return { reply, kind, main, refusing, delta, trust: S.trust, flags: entry.flags, plan: { kind, tier, core: reply.text, cue, hook: hookTag ? S.p.hook : null, curveQ } };
  }

  function opening(S) {
    const text = fill(S, pick(S.r, S.A.opening));
    const cue = fill(S, S.A.arrive);
    S.log.push({ who: 'cli', turn: 0, text, cue, tier: tierOf(S.trust) });
    return { text, cue, tier: tierOf(S.trust), mood: tierOf(S.trust) };
  }

  function bye(S) {
    const tier = tierOf(S.trust);
    const text = fill(S, pick(S.r, S.A.bye[tier]));
    S.log.push({ who: 'cli', turn: S.turn + 1, text, tier, bye: true });
    S.finished = true;
    return { text, tier, mood: tier, reveal: LR.SH.reveal };
  }

  LR.Engine = { classify, newSession, step, opening, bye, tierOf, fill, FIVE, mulberry };
})(typeof window !== 'undefined' ? window : globalThis);
