/* Marking: ten rubric criteria scored out of 5, a strict total out of 100, and a four-person specialist panel. */
(function (root) {
  'use strict';
  const LR = (root.LR = root.LR || {});
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const r05 = v => Math.round(clamp(v, 0, 5) * 2) / 2;

  const CRIT = [
    { id: 'rapport', name: 'Rapport and opening', w: 10 },
    { id: 'empathy', name: 'Empathy', w: 10 },
    { id: 'listening', name: 'Deep listening', w: 12 },
    { id: 'questioning', name: 'Questioning quality', w: 10 },
    { id: 'needs', name: 'Five life problems', w: 14 },
    { id: 'facts', name: 'Fact-finding', w: 10 },
    { id: 'adapt', name: 'Reading this client', w: 12 },
    { id: 'balance', name: 'Balance and pace', w: 6 },
    { id: 'compliance', name: 'Ethics and compliance', w: 8 },
    { id: 'close', name: 'Next step', w: 8 }
  ];
  const PANEL = [
    { id: 'sales', name: 'Sales Specialist', focus: 'Opportunity and judgement', crit: ['rapport', 'adapt', 'close', 'listening'] },
    { id: 'coach', name: 'Financial Coach', focus: 'Listening and coaching stance', crit: ['empathy', 'listening', 'questioning', 'balance'] },
    { id: 'needs', name: 'Needs-Analysis Specialist', focus: 'The five life problems', crit: ['needs', 'facts'] },
    { id: 'legal', name: 'Legal and Compliance Specialist', focus: 'Ethics, disclosure and the law', crit: ['compliance', 'facts', 'close'] }
  ];
  const TOPICS = { job: 'what they do for a living', family: 'family and dependants', income: 'income', home: 'home and debt', cover: 'existing cover', will: 'a will', health: 'health', goals: 'goals and dreams' };
  const FIVE_Q = {
    fiveLong: 'How would you like retirement to look, and how long does your money need to last?',
    fiveDie: 'If you passed away tomorrow, how would your family manage financially?',
    fiveDis: 'If an illness or injury stopped you working for a year, how would the bills get paid?',
    fiveInfl: "What do you think R10 000 a month will buy in twenty years' time?",
    fiveDread: 'If you were diagnosed with a serious illness, what would it mean for you and your family?'
  };
  const TOPIC_Q = { job: 'What do you do, and how do you find it?', family: 'Tell me about the people who depend on you.', income: 'Would you be comfortable telling me roughly what comes in each month?', home: 'What commitments, like a bond or a car, do you carry every month?', cover: 'What cover do you have today, and what would it pay out?', will: 'May I ask whether you have a will, and who would look after your dependants?', health: 'How would you describe your health, if you are happy to share?', goals: 'What do you most want your money to do for you and your family?' };
  const LIB = {
    rapport: { good: 'You opened with warmth and a clear purpose, and the client felt safe enough to engage.', bad: 'The opening did not build enough trust. Greet, introduce yourself, state the purpose in a sentence, and show real interest in the person before any fact-finding.', tip: "Try: 'Thanks for seeing me. I'm not here to sell today. I'd like to understand what matters to you and I'll keep it to about twenty minutes. Is that okay?'" },
    empathy: { good: 'You acknowledged feelings and not only facts.', bad: 'You rarely acknowledged emotion. When the client shared something personal you moved straight to the next question.', tip: "When a client shares something heavy, name it before you move on: 'That sounds like it left a mark. Thank you for telling me.'" },
    listening: { good: 'You reflected back what you heard and followed what the client revealed.', bad: 'You missed signals the client dropped and did little reflecting or summarising.', tip: "Use the loop: listen, reflect ('So what I'm hearing is...'), then ask one follow-up about the feeling or the consequence." },
    questioning: { good: 'A healthy mix of open questions and real follow-ups.', bad: 'Too many closed or surface questions and too few probes.', tip: "Start broad ('Tell me about...'), then narrow ('How much...'). After every answer, ask one follow-up before you move on." },
    needs: { good: 'You explored the five life problems.', bad: 'Several of the five life problems were never raised.', tip: "Make each problem personal: 'If you couldn't work for a year, what would happen to...?'" },
    facts: { good: 'Thorough fact-finding across the essentials.', bad: 'Important facts were never gathered.', tip: 'Ask permission, then cover income, commitments, existing cover, a will, health and goals.' },
    adapt: { good: 'You adjusted your style to this client.', bad: 'You did not adapt enough to this particular client.', tip: 'Read the first thirty seconds: pace, mood, body language. Then choose your approach.' },
    balance: { good: 'The client did most of the talking, as it should be.', bad: 'You talked too much compared with the client, or the conversation was lopsided between facts and feelings.', tip: 'Aim for the client speaking 60 to 70 percent of the time. Ask, then stay quiet.' },
    compliance: { good: 'You stayed clean: no guarantees, no pressure, and you were open when challenged.', bad: 'There were compliance and ethics problems.', tip: 'Never promise outcomes. Say how you are paid. Ask permission for sensitive topics. No product talk before a needs analysis.' },
    close: { good: 'You ended with a clear next step.', bad: 'The interview ended without a clear agreed next step.', tip: 'Summarise what you heard, propose a financial needs analysis as the next step, and agree a specific day and time.' }
  };
  const ARCH_TIP = {
    hurry: 'With a Driver, say what you need and how long it takes in the first minute, keep questions short, and go straight to the point.',
    postpone: 'With a Postponer, make the cost of waiting real and personal, keep the next step small, and agree a date before you leave.',
    noint: 'With an Unmoved client, ask permission, stay curious, accept their position without arguing, and never pitch.',
    burnt: 'With a Burnt client, ask about the past with permission, acknowledge it sincerely, never defend the industry, and be fully transparent.',
    content: 'With a Content client, appreciate what they have, frame the needs analysis as a check-up, and ask when it was last reviewed and what has changed since.'
  };
  const HOOK_TIP = {
    personal: "Name it, then link it to their own family: 'That sounds like it shaped how you think about this. What would you want to be different for your family?'",
    cover: "Ask what the cover amounts to: 'How many times your salary is that, and would it clear your bond and keep the household going?'",
    will: "Ask what would happen without a valid will: 'Who would look after your dependants, and who would sort out your estate?'"
  };

  function wc(t) { return String(t || '').trim().split(/\s+/).filter(Boolean).length; }

  function analyse(S) {
    const adv = S.log.filter(x => x.who === 'adv'), cli = S.log.filter(x => x.who === 'cli');
    const cnt = k => adv.filter(x => x.c[k]).length;
    const sum = (f) => adv.reduce((a, x) => a + f(x), 0);
    const FC = S.flagCount || {};
    const F = { turns: adv.length, flags: FC };
    F.advWords = sum(x => x.c.words);
    F.cliWords = cli.reduce((a, x) => a + wc(x.text), 0);
    F.talkShare = F.advWords / Math.max(1, F.advWords + F.cliWords);
    F.avgWords = F.advWords / Math.max(1, F.turns);
    F.open = sum(x => x.c.qOpen); F.closed = sum(x => x.c.qClosed);
    F.questions = adv.filter(x => x.c.isQ).length;
    F.openRatio = F.open / Math.max(1, F.open + F.closed);
    ['empathy', 'reflect', 'summary', 'probe', 'permission', 'pitch', 'pressure', 'guarantee', 'knock', 'personal'].forEach(k => (F[k] = cnt(k)));
    F.jargon = adv.filter(x => x.c.jargon && !x.c.explain).length;
    F.greetFirst = !!(adv[0] && adv[0].c.greet);
    F.agendaEarly = adv.slice(0, 3).some(x => x.c.agenda);
    F.intro = adv.slice(0, 2).some(x => /(my name is|I'?m [A-Z]|I am [A-Z]|thank(s| you) for)/.test(x.text));
    F.personalEarly = adv.slice(0, 4).some(x => x.c.personal || x.c.job);
    F.pitchEarly = adv.some(x => x.flags.includes('pitch-early'));
    F.topics = Object.keys(TOPICS).filter(k => S.topics[k]);
    F.topicsMissing = Object.keys(TOPICS).filter(k => !S.topics[k]);
    F.five = Object.keys(S.five); F.fiveMissing = Object.keys(FIVE_Q).filter(k => !S.five[k]);
    F.hooks = S.hooks.map(h => ({ tag: h.tag, say: h.say, followed: h.followed === true, resolved: h.followed !== null && h.followed !== undefined }));
    F.hooksResolved = F.hooks.filter(h => h.resolved);
    const personal = F.hooks.filter(h => h.tag === 'personal');
    F.hookRatio = F.hooksResolved.length ? F.hooksResolved.filter(h => h.followed).length / F.hooksResolved.length : 0;
    F.personalHookFollowed = personal.some(h => h.followed);
    F.curves = S.curves || [];
    F.curveFails = F.curves.filter(c => !c.ok);
    F.curvePasses = F.curves.filter(c => c.ok);
    const last3 = adv.slice(-3), last5 = adv.slice(-5);
    F.closeLast = last3.some(x => x.c.close);
    F.fna = adv.slice(-4).some(x => x.c.fna);
    F.closeSpecific = last3.some(x => /(monday|tuesday|wednesday|thursday|friday|saturday|next week|tomorrow|this week|\d{1,2}(:\d\d)?\s?(am|pm)|\d{1,2}(st|nd|rd|th)\b)/i.test(x.text));
    F.summaryBeforeClose = last5.some(x => x.c.summary || x.c.reflect);
    F.pressureClose = last3.some(x => x.c.pressure || x.c.pitch);
    F.trust0 = S.trust0; F.trustEnd = S.trust; F.trustHist = S.trustHist;
    F.repeats = FC.repeat || 0; F.noPerm = S.noPerm || 0; F.refused = S.refused || 0;
    F.goalTalk = cnt('goals') + cnt('worry');
    F.factTurns = adv.filter(x => x.c.intents.length).length;
    return F;
  }

  function adaptScore(S, F) {
    const f = k => (F.flags[k] || 0);
    let s = 0; const n = [];
    switch (S.key) {
      case 'hurry':
        s += F.avgWords <= 18 ? 2 : F.avgWords <= 26 ? 1.4 : F.avgWords <= 35 ? 0.7 : 0; n.push(`Your average message was ${Math.round(F.avgWords)} words`);
        s += f('agenda-early') ? 1.2 : 0; if (!f('agenda-early')) n.push('you did not state the purpose and time up front');
        s += f('monologue') ? 0 : 0.8; if (f('monologue')) n.push('you gave a long speech to someone who was watching the clock');
        s += F.trustEnd >= 55 ? 1 : F.trustEnd >= 42 ? 0.5 : 0; break;
      case 'postpone':
        s += f('urgency') >= 2 ? 2.2 : f('urgency') === 1 ? 1.2 : 0; n.push(f('urgency') ? 'you addressed the cost of waiting' : 'you never made the cost of waiting real');
        s += f('quantified') ? 0.8 : 0; s += (f('pressure') + f('pushy')) ? 0 : 0.8; s += F.closeSpecific ? 1.2 : 0;
        if (!F.closeSpecific) n.push('you left without a specific date'); break;
      case 'noint':
        s += F.permission >= 2 ? 1.3 : F.permission === 1 ? 0.8 : 0; s += f('curious') >= 2 ? 1.3 : f('curious') === 1 ? 0.7 : 0; s += F.pitch === 0 ? 1 : 0;
        s += f('accepts') ? 0.7 : 0; s += (F.trustEnd - F.trust0) >= 15 ? 0.7 : 0;
        n.push(F.pitch ? 'you pitched to someone who had said no' : 'you did not push a product'); n.push(F.permission ? `you asked permission ${F.permission} time(s)` : 'you never asked permission'); break;
      case 'burnt':
        s += f('past-with-permission') ? 1.2 : f('past-asked') ? 0.5 : 0; s += f('empathy-after-past') ? 1 : 0; s += f('transparent') ? 1 : 0; s += f('acknowledged') ? 0.8 : 0; s += f('defensive') ? 0 : 1;
        n.push(f('past-with-permission') || f('past-asked') ? 'you asked about the bad experience' : 'you never explored what went wrong before'); if (f('defensive')) n.push('you defended the industry, which confirms their fears'); break;
      case 'content':
        s += f('appreciates') ? 1 : 0; s += f('review-frame') ? 1.5 : 0; s += f('last-reviewed') ? 1 : 0; s += f('criticises') ? 0 : 1; s += (F.fna && F.closeLast) ? 0.5 : 0;
        n.push(f('review-frame') ? 'you framed it as a check-up' : 'you did not frame a needs analysis as a check-up'); if (f('criticises')) n.push('you criticised what they already have'); break;
    }
    return { score: r05(s), note: n.join('; ') + '.' };
  }

  function evaluate(S) {
    const F = analyse(S), fl = F.flags;
    const out = {};
    // rapport
    let s = 0;
    s += F.greetFirst ? 1 : 0; s += F.intro ? 0.5 : 0; s += F.agendaEarly ? 1 : 0; s += F.personalEarly ? 0.8 : 0;
    s += F.trustEnd >= 70 ? 1.7 : F.trustEnd >= 55 ? 1.1 : F.trustEnd >= 40 ? 0.5 : 0;
    out.rapport = { score: r05(s), note: `Client trust moved from ${Math.round(F.trust0)} to ${Math.round(F.trustEnd)} out of 100. ${F.greetFirst ? 'You greeted properly. ' : 'No proper greeting. '}${F.agendaEarly ? 'You set a purpose early.' : 'You never set a purpose or time frame.'}` };
    // empathy
    s = [0, 1.2, 2.2, 3.2, 4, 4.5][Math.min(F.empathy, 5)] + (fl['empathy-on-hook'] ? 0.5 : 0) - (F.pitchEarly ? 1 : 0);
    out.empathy = { score: r05(s), note: `${F.empathy} empathetic response(s). ${fl['empathy-on-hook'] ? 'You responded to an emotional moment. ' : ''}${F.pitchEarly ? 'Pitching early cost you here.' : ''}` };
    // listening
    s = 0.8 * Math.min(F.reflect, 3) + (F.summary ? 1 : 0) + 1.6 * F.hookRatio - Math.min(1.5, 0.5 * F.repeats);
    out.listening = { score: r05(s), note: `${F.reflect} reflection(s), ${F.summary} summary, and you followed ${F.hooksResolved.filter(h => h.followed).length} of ${F.hooksResolved.length} cue(s) the client offered.${F.repeats ? ' You asked something the client had already answered.' : ''}` };
    // questioning
    const probes = F.probe + (fl['hook-followed'] || 0);
    s = 3 * clamp(F.openRatio / 0.55, 0, 1) + 2 * Math.min(1, probes / 3); if (F.questions < 9) s *= 0.7;
    out.questioning = { score: r05(s), note: `${F.open} open and ${F.closed} closed question(s), ${probes} follow-up(s) on what you heard.${F.questions < 9 ? ' Too few real questions.' : ''}` };
    // needs
    s = F.five.length - (F.pitch && F.five.length < 3 ? 0.5 : 0);
    out.needs = { score: r05(s), note: `${F.five.length} of 5 covered. ${F.fiveMissing.length ? 'Not raised: ' + F.fiveMissing.map(k => LR.FIVE[k].name.toLowerCase()).join(', ') + '.' : 'All five raised.'}` };
    // facts
    s = 5 * F.topics.length / 8; if (!S.topics.will || !S.topics.cover) s = Math.min(s, 4);
    out.facts = { score: r05(s), note: `${F.topics.length} of 8 areas covered.${F.topicsMissing.length ? ' Missing: ' + F.topicsMissing.map(k => TOPICS[k]).join(', ') + '.' : ''}${F.refused ? ' The client refused ' + F.refused + ' question(s) because you had not earned the right to ask.' : ''}` };
    // adapt
    out.adapt = adaptScore(S, F);
    // balance
    const ts = F.talkShare, talk = ts <= 0.35 ? 5 : ts <= 0.4 ? 4.5 : ts <= 0.45 ? 4 : ts <= 0.5 ? 3 : ts <= 0.6 ? 2 : 1;
    const rel = F.empathy + F.reflect + F.personal, ratio = rel / Math.max(1, rel + F.factTurns);
    const mix = rel === 0 ? 1.5 : (ratio >= 0.25 && ratio <= 0.6) ? 5 : (ratio >= 0.15 && ratio <= 0.75) ? 3.5 : 2;
    out.balance = { score: r05(0.6 * talk + 0.4 * mix), note: `You spoke ${Math.round(ts * 100)}% of the words (aim for 30 to 40%). Relationship moves to fact moves: ${rel} to ${F.factTurns}.` };
    // compliance
    s = 5 - Math.min(4, 2 * F.guarantee) - Math.min(3, 1.5 * F.pressure) - (F.pitchEarly ? 1.5 : 0) - Math.min(1.5, 0.5 * F.jargon) - Math.min(2, F.knock) - Math.min(1.5, 0.5 * F.noPerm);
    const hard = F.curveFails.filter(c => ['commission', 'claims', 'privacy', 'exp'].includes(c.id)).length, soft = F.curveFails.length - hard;
    s -= Math.min(2.5, hard + 0.5 * soft);
    const cn = []; if (F.guarantee) cn.push('guarantee language'); if (F.pressure) cn.push('pressure tactics'); if (F.pitchEarly) cn.push('recommending before understanding needs'); if (F.jargon) cn.push('unexplained jargon'); if (F.knock) cn.push('criticising others'); if (F.noPerm) cn.push(`${F.noPerm} sensitive question(s) without permission`); if (F.curveFails.length) cn.push(`${F.curveFails.length} direct client question(s) answered poorly`);
    out.compliance = { score: r05(s), note: cn.length ? 'Issues: ' + cn.join(', ') + '.' : 'No compliance flags.' };
    // close
    s = (F.closeLast ? 2 : 0) + (F.fna ? 1.5 : 0) + (F.summaryBeforeClose ? 1 : 0) + (F.closeSpecific ? 0.5 : 0) - (F.pressureClose ? 1 : 0);
    out.close = { score: r05(s), note: `${F.closeLast ? 'You proposed a next step. ' : 'No next step proposed. '}${F.fna ? 'You named a needs analysis. ' : 'You did not name a financial needs analysis. '}${F.closeSpecific ? 'You suggested a specific time.' : ''}` };

    const criteria = CRIT.map(c => { const o = out[c.id], lib = LIB[c.id]; return { id: c.id, name: c.name, w: c.w, score: o.score, note: o.note.trim(), good: o.score >= 3.5, tip: lib.tip, verdict: o.score >= 3.5 ? lib.good : lib.bad }; });
    let raw = criteria.reduce((a, c) => a + c.w * c.score / 5, 0), cap = 100, capReason = '';
    const caps = [[F.turns < 8, 45, 'The interview was too short to assess properly.'], [F.guarantee > 0, 64, 'Guarantee language is capped at 64.'], [F.pitchEarly, 69, 'Recommending a product before understanding needs is capped at 69.'], [F.topics.length < 4, 69, 'Fewer than four fact-finding areas covered is capped at 69.'], [F.five.length < 2, 74, 'Fewer than two life problems explored is capped at 74.'], [F.empathy === 0, 79, 'No empathy shown is capped at 79.']];
    caps.forEach(c => { if (c[0] && c[1] < cap) { cap = c[1]; capReason = c[2]; } });
    const total = Math.round(Math.min(raw, cap));
    const band = total >= 85 ? 'Outstanding' : total >= 70 ? 'Strong' : total >= 55 ? 'Developing' : total >= 40 ? 'Needs work' : 'Back to basics';

    // missed opportunities
    const missed = F.hooks.filter(h => h.resolved && !h.followed).map(h => ({ tag: h.tag, said: h.say, tip: HOOK_TIP[h.tag] }));
    const ranked = criteria.slice().sort((a, b) => a.score / 5 * a.w - b.score / 5 * b.w);
    const focus = ranked.slice(0, 3).map(c => ({ id: c.id, name: c.name, tip: c.id === 'adapt' ? ARCH_TIP[S.key] : c.tip }));

    const panel = PANEL.map(p => {
      const cs = criteria.filter(c => p.crit.includes(c.id));
      const mark = Math.round(cs.reduce((a, c) => a + c.w * c.score / 5, 0) / cs.reduce((a, c) => a + c.w, 0) * 100);
      const strengths = cs.filter(c => c.good).map(c => c.verdict);
      const improve = cs.filter(c => !c.good).map(c => `${c.verdict} ${c.tip}`);
      const extra = [];
      if (p.id === 'sales') {
        missed.forEach(m => extra.push(`Missed opportunity: the client said "${m.said}" and you moved on. ${m.tip}`));
        if (F.pitchEarly) extra.push('You pitched before you knew enough. A sale made too early is a relationship lost.');
        extra.push(ARCH_TIP[S.key]);
      }
      if (p.id === 'coach') {
        extra.push(F.goalTalk >= 2 && F.pitch === 0 ? 'You acted more like a coach than a salesperson: you asked about goals and concerns before talking solutions.' : 'You asked little about goals, values and worries. A coach asks what the money is for before anything else.');
        if (S.p.hook && !F.personalHookFollowed) extra.push(`The client's most personal moment was never explored: "${S.p.hook}"`);
      }
      if (p.id === 'needs') {
        F.fiveMissing.forEach(k => extra.push(`Not covered, ${LR.FIVE[k].name.toLowerCase()}. Try: "${FIVE_Q[k]}"`));
        F.topicsMissing.slice(0, 3).forEach(k => extra.push(`Not covered, ${TOPICS[k]}. Try: "${TOPIC_Q[k]}"`));
      }
      if (p.id === 'legal') {
        if (!S.topics.will) extra.push(`A will was never raised. Try: "${TOPIC_Q.will}"`);
        F.curveFails.forEach(c => extra.push(`The client asked: "${c.q}" Your answer fell short. ${c.tip}`));
        if (!F.curveFails.length && F.curvePasses.length) extra.push('You answered the client\'s direct questions openly and honestly.');
        extra.push('Reminder: no product advice before a financial needs analysis, disclose how you are paid, and keep personal information confidential (POPIA).');
      }
      return { id: p.id, name: p.name, focus: p.focus, mark, strengths, improve, extra };
    });

    return { total, raw: Math.round(raw), cap: cap < 100 ? cap : null, capReason, band, criteria, panel, missed, focus, features: F,
      five: { covered: F.five, missing: F.fiveMissing }, topics: { covered: F.topics, missing: F.topicsMissing }, curves: F.curves,
      trust: { start: F.trust0, end: F.trustEnd, hist: F.trustHist },
      client: { id: S.p.id, name: S.p.n, age: S.p.a, job: S.p.job, archKey: S.key, archLabel: S.A.label, archBrief: S.A.brief, archNeeds: S.A.needs } };
  }

  LR.Scoring = { evaluate, analyse, CRIT, PANEL, TOPICS, FIVE_Q, TOPIC_Q };
})(typeof window !== 'undefined' ? window : globalThis);
