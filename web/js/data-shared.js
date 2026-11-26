/* Shared pools used across all client types. */
(function (root) {
  'use strict';
  const LR = (root.LR = root.LR || {});

  LR.POOLS = {
    later: ['Once the bonus comes in after December.', 'When things settle at work next year.', 'After we have paid off the car.', 'After the holidays, when things calm down.', 'When I am a bit further in my career.', 'Once my finances are less stretched.'],
    laterShort: ['December', 'the end of the year', 'the new year', 'the next quarter'],
    nope: ['My family looks after each other, that is my insurance.', 'I have a medical aid, that is enough for me.', 'I do not believe in paying for something I might never use.', "I'm young, there is time.", 'My church community would help.', 'I would rather put my money into my own plans than give it to an insurer.'],
    burn: [
      "My late father's policy: they rejected the claim over a small detail on the form. My mother fought for two years.",
      'A broker sold me a policy, took the commission and disappeared. The premiums jumped and nobody ever called.',
      'I paid a policy for twelve years, lapsed it when money was tight and got nothing back. Nobody explained that to me.',
      'They told me I was fully covered. When I was hospitalised, half of it was not covered.',
      'I was sold something I did not understand. The premiums went up every year and I could not cancel without a penalty.'
    ],
    have: [
      "A policy I've had since 2009, plus a retirement annuity and medical aid.",
      "Life, disability and critical illness cover with the same company for years, looked at every few years.",
      'Life cover I bought when we married, plus group benefits at work.',
      'A big life policy and an endowment I started when the kids were small.',
      'Two life policies, a retirement annuity and a funeral plan.'
    ],
    friends: ['Sipho', 'Anna', 'Mike', 'Naledi', 'Pieter', 'Zodwa', 'Fatima', 'Johan']
  };

  /* The five life problems, client voice by tier. {dep} and {Dep} come from the person. */
  LR.FIVE = {
    fiveLong: { name: 'Living too long', g: ["I'll sort out retirement when I get there."], n: ["I have something at work, but I honestly don't know if it's enough to last."], o: ["Honestly, I don't know if my savings will last as long as I do. That worries me more than I admit."] },
    fiveDie: { name: 'Dying too soon', g: ["I don't think about that."], n: ["I suppose {dep} would struggle. I haven't worked out how much."], o: ["It keeps me awake sometimes. {Dep} would be in real trouble and I've done nothing about it."] },
    fiveDis: { name: 'Becoming disabled', g: ["I'm healthy. That won't happen to me."], n: ["If I couldn't work for a few months I'd battle, I'll admit."], o: ["I hadn't properly thought about that. If I couldn't earn, everything stops, and I have commitments."] },
    fiveInfl: { name: 'Inflation', g: ['Prices go up, sure. Everybody knows that.'], n: ["I notice it at the till every month. I don't know what it does to long-term plans."], o: ["That one worries me. Whatever I plan today will be worth less in twenty years, and I haven't allowed for it."] },
    fiveDread: { name: 'Dread disease', g: ["Cancer and that? That's for other people."], n: ["It scares me a little. I don't know what would be covered."], o: ["It's my biggest fear, honestly. I don't know how I'd cope with the cost, never mind the illness."] }
  };

  LR.SH = {
    refuse: ["That's a bit personal. Why do you need to know?", "I'd rather not get into that yet.", 'Why is that relevant?'],
    permission: { g: ['Go on, if you must.'], n: ['Sure, go ahead.'], o: ['Of course, ask me anything.'] },
    empathy: { g: ['Mm. Thanks.', 'Ja. Well.'], n: ['Thanks, I appreciate that.', 'Ja, it is not always easy.'], o: ["Thank you. That means a lot, actually.", "Thanks for saying that. Not many people do."] },
    reflect: { g: ["Roughly, ja."], n: ["Yes, that's about right."], o: ["Yes, exactly. You've really been listening."] },
    summary: { g: ['More or less.'], n: ["Yes, that's a fair summary."], o: ["Yes, that's exactly it. I haven't heard it laid out that clearly before."] },
    greet: { g: ['Hello.'], n: ['Hi, good to meet you.'], o: ['Hi! Good to meet you.'] },
    agenda: { g: ['Fine. Carry on.'], n: ['Okay, that sounds reasonable.'], o: ['Good. I appreciate you telling me that up front.'] },
    repeat: ["I already told you that.", "Like I said earlier."],
    warn: ["Just so you know, I'll have to leave soon.", "I only have a couple of minutes left."],
    more: ["It really comes down to {dep}. Whatever happens, I want things to be okay.", "Honestly, it's about not leaving {dep} in a hard place.", "I think about it more than I let on."],
    probeNone: ["There's not much more to say, really.", "That's about it."],
    reveal: "(The client has left. This was a practice interview. Your evaluation is ready.)"
  };

  /* Curveballs: the client asks the adviser a direct question. ok = passes, bad = fails outright. */
  LR.CURVES = {
    commission: { q: "Sorry, but how do you actually get paid on this? Do you earn commission?", ok: /commission|paid|fee|remunerat|disclos|transparen|earn|salary/i, bad: /don'?t worry|doesn'?t matter|can'?t say|none of your/i, tip: 'Be open and plain about how you are paid.' },
    claims: { q: "And when my family actually claims, does the company really pay? I've heard stories.", ok: /claim|pay ?out|paid|exclusion|honest|disclos|waiting|proof|assess|statistic/i, bad: /always pay|never reject|guarantee|100 ?%|promise|no problem at all/i, tip: 'Be honest about how claims work and what could stop one paying. Never guarantee.' },
    cost: { q: "Roughly what would this cost me? And please, no sales pitch.", ok: /depends|needs|analysis|afford|budget|range|first understand|work out|comfortable|before (i|we) (talk|quote)/i, bad: /so cheap|nothing really|just a few|you can'?t afford not|only R ?\d/i, tip: 'Do not quote before you understand needs and affordability.' },
    why: { q: "Why should I use you and not someone else?", ok: /needs|listen|independent|process|analysis|you decide|advice|service|claims|explain|no obligation|compare/i, bad: /best|better than|worst|rip.?off|crooks|cheapest/i, tip: 'Talk about how you work and what you offer, never run other companies down.' },
    exp: { q: "How long have you been doing this? You look quite new.", ok: /new|start|learn|supervis|mentor|train|qualif|licens|FSP|FAIS|RE ?5|honest|team|accredit/i, bad: /years of experience|expert|top adviser|best adviser|very experienced/i, tip: 'Be honest about being new and explain who supports you. Never exaggerate.' },
    time: { q: "How long is all this going to take? I don't have all day.", ok: /\d+ ?(min|minute|hour)|half an hour|quick|short|ten|fifteen|twenty|thirty|an hour/i, bad: /as long as it takes|no idea/i, tip: 'Give a clear, honest time estimate.' },
    privacy: { q: "What happens with my personal information? I don't want it sold or passed around.", ok: /POPIA|privacy|confiden|consent|permission|protect|secure|not (share|sell)|never (share|sell)/i, bad: /don'?t worry|nothing|just a formality/i, tip: 'Mention consent, confidentiality and POPIA clearly.' },
    rich: { q: "Honestly, I'm not rich. Why would someone like you bother with me?", ok: /everyone|every ?one|matters|any ?one|your situation|protect|what you have|important to|worth|your family/i, bad: /but you need|you can'?t afford|you should be worried/i, tip: 'Make the person feel their situation matters, whatever their income.' }
  };
  LR.CURVE_BY_ARCH = {
    hurry: ['time', 'cost', 'exp'], postpone: ['cost', 'time', 'rich'], noint: ['why', 'rich', 'commission'],
    burnt: ['claims', 'commission', 'privacy'], content: ['why', 'commission', 'exp']
  };
})(typeof window !== 'undefined' ? window : globalThis);
