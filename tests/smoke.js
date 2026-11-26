const LR = require('./load');
const S = LR.Engine.newSession({ person: 'thandi', arch: 'burnt', seed: 7 });
console.log('OPEN:', LR.Engine.opening(S).text);
const qs = [
 "Hello, I'm Igno, a new adviser. Thank you for seeing me. How's your day been?",
 "May I ask what you do for a living?",
 "Tell me about your family.",
 "That sounds like a lot to carry. What worries you most about the future?",
 "Tell me more about that.",
 "Do you have any insurance at the moment?",
 "Do you have a will?",
];
for (const q of qs) { const r = LR.Engine.step(S, q); console.log('\nADV:', q, '\n  flags', r.flags.join(','), 'trust', r.trust, r.reply.tier); console.log('CLI:', '['+r.reply.cue+']', r.reply.text); }
