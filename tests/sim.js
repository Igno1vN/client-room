const LR = require('./load');
const E = LR.Engine;
const GOODCURVE = "Good question, and I'll be open: I am paid commission and I disclose that. It depends on a needs analysis and what you can afford, and it takes about twenty minutes. I'm new, licensed and supervised by a mentor. Claims are assessed honestly and I'll explain any exclusions. Your information stays confidential under POPIA with your consent. You matter whatever your income. ";
const scripts = {
  excellent: [
    "Hello, I'm Igno, a new financial adviser. Thank you for seeing me. I'm not here to sell today. I'd like to understand your situation and I'll keep it to about twenty minutes. Is that okay?",
    "May I ask what you do for a living?",
    "Tell me about your family and the people who depend on you.",
    "That sounds like a lot to carry. What worries you most about the future?",
    "Tell me more about that.",
    "May I ask what insurance or cover you have at the moment?",
    "How much would that pay out? And what about your home, bond and monthly commitments, and your health? Thank you for sharing all this.",
    "Do you have a will, and who would look after your dependants?",
    "If you were not here tomorrow, how would your family manage financially?",
    "And if an illness or injury stopped you working for a year, how would the bills be paid?",
    "What would a serious illness like cancer mean for you financially? I can imagine it is scary. And how do you feel about retirement and rising prices?",
    "To summarise, what I'm hearing is that you want to protect your family and there may be some gaps. Is that right?",
    "I'd suggest a financial needs analysis as a next step, with no obligation. Could we meet next Tuesday at 10am?"
  ],
  average: [
    "Hi. Do you have insurance?", "How old are you?", "Do you have kids?", "Are you married?", "What do you earn?", "Do you own a house?",
    "Do you have a will?", "Are you healthy?", "Do you want life cover?", "We have a good policy for that. It is cheap.", "Would you like to take it?", "OK so can we meet again?", "Thanks."
  ],
  salesy: [
    "Hi, let me tell you about our best product, it's a guaranteed policy.", "I recommend you sign up today, it's an urgent opportunity.", "Our premium is R500 per month, a promise that it always pays.",
    "You must buy this before it's too late.", "Sign here please.", "Other companies are rip-offs and scams.", "You should take out this policy now.", "Our plan is the best.", "Just sign today.", "We guarantee it.", "Right now is the time.", "Sign now.", "Thanks bye."
  ]
};
const ARCH_TURN = {
  burnt: "May I ask about your experience with insurance in the past? I'm sorry if it went badly. I'll explain everything in writing and in plain language, with no obligation.",
  hurry: "Tell me more about that, briefly.",
  postpone: "What would happen to your family if something happened this month and nothing was in place? It could cost a few hundred rand a month now and more later.",
  noint: "That's fair enough, no pressure. What would make a conversation like this worthwhile for you?",
  content: "That's sensible, well done. When did you last review it, and what has changed in your life since? A check-up is good."
};
function run(kind, arch, person) {
  const S = E.newSession({ person, arch, seed: 11, adviser: 'Test' });
  E.opening(S);
  scripts[kind].forEach((q, i) => {
    let text = q;
    if (kind === 'excellent' && i === 4) text = ARCH_TURN[arch];
    if (kind === 'excellent' && S.pendingCurve) text = GOODCURVE + text;
    E.step(S, text);
  });
  E.bye(S);
  return LR.Scoring.evaluate(S);
}
const arches = Object.keys(LR.ARCH);
for (const kind of Object.keys(scripts)) {
  const row = arches.map(a => { const r = run(kind, a, 'johan'); return a + ':' + r.total; });
  console.log(kind.padEnd(10), row.join('  '));
}
const r = run('excellent', 'burnt', 'thandi');
console.log('\nExcellent vs burnt detail:'); r.criteria.forEach(c => console.log(' ', c.name.padEnd(22), c.score, '/5', '-', c.note));
console.log('cap', r.cap, r.capReason, 'missed', r.missed.length);
