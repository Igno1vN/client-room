/* Client archetypes, part A: The Driver, The Postponer, The Unmoved.
   Tokens: {S} {s} {o} {p} pronouns, {first} {job} {dep} {burn} {later} {nope} {have}.
   Tiers: g = guarded, n = neutral, o = open. */
(function (root) {
  'use strict';
  const LR = (root.LR = root.LR || {});
  LR.ARCH = LR.ARCH || {};

  LR.ARCH.hurry = {
    key: 'hurry', label: 'The Driver', short: 'In a hurry', trust0: 32,
    brief: 'Time-poor, direct and results-driven. Judges you in the first sixty seconds.',
    needs: 'State the purpose and the time you need in the first minute. Keep every question short. Lead with the bottom line, skip the small talk, and show you respect the clock.',
    arrive: '{S} is already checking {p} watch when you sit down. A phone buzzes face-down on the table.',
    opening: [
      "I've got twenty minutes, tops. What's this about?",
      "Right, I'm between two meetings. Give me the short version.",
      "Let's go. What exactly do you need from me?"
    ],
    cues: {
      g: ['Checks {p} watch.', 'Taps the table.', 'Glances at the door.', 'Reads a message on {p} phone.'],
      n: ['Leans back, still watching the clock.', 'Nods curtly.', 'Turns the phone over.'],
      o: ['Puts the phone away.', 'Leans forward and actually listens.', 'Stops checking the time.']
    },
    wrap: {
      g: ['{f} Next question.', '{f} Can we get to the point?', 'Short answer: {f}'],
      n: ['{f} Fair enough, keep going.', "{f} That's the gist.", '{f} Right. And?'],
      o: ["{f} Look, I'll be straight with you, it's useful to talk this through.", "{f} Nobody usually asks me that properly.", "{f} You know, you're more to the point than most."]
    },
    fallback: {
      g: ['Okay. Next.', "Fine. I don't have long, so get to what matters."],
      n: ['Right. Go on.', 'Okay, and where are you going with this?'],
      o: ["Okay, I'm with you. Carry on.", "Fair enough. What else do you want to know?"]
    },
    react: {
      pitch: {
        g: ["Stop. You haven't asked me a single thing about my situation. I'm not buying from a brochure.", "No. Come back when you know what I actually need."],
        n: ['Maybe. But how did you get to that without knowing my numbers?', "That's quick. What is it based on?"],
        o: ["Interesting, but let's make sure it fits first. Ask me properly."]
      },
      past: {
        g: ['Insurance? I pay it, I never think about it. Why?'],
        n: ["I've had policies. They run in the background. Why does it matter?"],
        o: ["Honestly? I don't know what I'm covered for. That's probably a problem."]
      },
      close: {
        g: ["Send me a one-pager. I'll look at it if I find time."],
        n: ['Fine. Book fifteen minutes with my PA. Not more.'],
        o: ["Yes. Same time next week, I'll bring my numbers. Don't waste my time and I won't waste yours."]
      },
      urgency: {
        g: ["I'll deal with it when it's a problem."],
        n: ["Hm. You're saying the cost of doing nothing is higher than I think."],
        o: ["Point taken. That's a risk I'd never accept in my business."]
      }
    },
    bye: {
      g: ["I'm sorry, I have to run. I'm already late."],
      n: ["That's my time. I have to go."],
      o: ["I have to run, but that was actually a good use of twenty minutes."]
    }
  };

  LR.ARCH.postpone = {
    key: 'postpone', label: 'The Postponer', short: 'Putting it off', trust0: 46,
    brief: 'Friendly and agreeable, but sees no urgency. Always "next month".',
    needs: 'Stay warm, but make the cost of waiting concrete and personal. Ask what happens if nothing is in place, make it small and easy, and secure a specific next date.',
    arrive: '{S} greets you with a warm smile and offers you tea, but keeps glancing at the calendar on the wall.',
    opening: [
      "Hi! Thanks for coming. I must be honest, I only said yes because {friend} is a friend who insisted. It's just not a good time.",
      "Hello, hello. Ja, I've been meaning to sort this out for ages. Just not right now, you know?",
      "Hey. So, this is the insurance thing. I know I should, I'm just so busy until {later_short}."
    ],
    cues: {
      g: ['Laughs it off and changes the subject.', "Shrugs: 'maybe later'.", 'Checks the calendar again.'],
      n: ['Nods thoughtfully, fiddling with a cup.', 'Looks a little guilty.'],
      o: ['Goes quiet, then sighs.', 'Sits up straighter.', 'Stops smiling for a moment.']
    },
    wrap: {
      g: ["{f} But honestly, there's no rush, is there?", '{f} Anyway, we can look at this later.', "Ja, {f} I'll think about it."],
      n: ["{f} I suppose that's something I should look at.", "{f} Hmm. I hadn't put it like that."],
      o: ["{f} I think I've been putting this off for too long.", "{f} It's a bit scary saying it out loud."]
    },
    fallback: {
      g: ['Hmm. Ja, maybe. Not sure I have thought about it much.', "I suppose. It's not really on my mind right now."],
      n: ['Ja, I suppose that is true. I just have not got round to it.', 'Hmm, okay. Fair point.'],
      o: ["That is actually something I should think about properly.", 'Ja, go on. I am listening.']
    },
    react: {
      pitch: {
        g: ["Let me think about it and get back to you. Maybe after {later_short}?"],
        n: ["It sounds good, but can't we do this next month?"],
        o: ["Okay, this makes sense. But is it really urgent? What happens if I wait?"]
      },
      past: {
        g: ["No, nothing really. I've always meant to."],
        n: ['I had something small years ago and let it lapse. Life happened.'],
        o: ["I always say next month. I've said it for years now, honestly."]
      },
      close: {
        g: ["Send me something by email and I'll look at it when things calm down."],
        n: ["Maybe the week after the 15th? I'll check my diary."],
        o: ["Yes. Let's book it now, otherwise I'll push it again. Please hold me to it."]
      },
      urgency: {
        g: ["Nothing's going to happen. I'm healthy."],
        n: ["I suppose it could get more expensive, or harder to get cover. I hadn't thought about that."],
        o: ["If something happened this month and nothing was in place... that's a horrible thought."]
      }
    },
    bye: {
      g: ["Oh, look at the time! I have to go. Let's chat another day."],
      n: ["I'm so sorry, I have to run. Thanks for coming."],
      o: ["I really must go, but thank you. You made this easier than I expected."]
    }
  };

  LR.ARCH.noint = {
    key: 'noint', label: 'The Unmoved', short: 'Not interested', trust0: 22,
    brief: 'Polite but closed. Has decided insurance is not for them.',
    needs: 'Do not pitch. Ask permission, show real curiosity about what matters to them, accept their position gracefully, and earn the right to ask more.',
    arrive: '{S} stands in the doorway with arms crossed, clearly here out of politeness only.',
    opening: [
      "Ja? Okay. Listen, I'm not interested in insurance. Just so you don't waste your time.",
      "A friend made me come. I'll listen, but I'm not buying anything.",
      "Before you start: no. I'm sorted. Really."
    ],
    cues: {
      g: ['Arms crossed.', 'Looks out of the window.', 'A short sigh.'],
      n: ['Uncrosses {p} arms.', 'Raises an eyebrow, a little curious.'],
      o: ['Leans in a little.', 'Actually smiles.']
    },
    wrap: {
      g: ['{f}', '{f} Why are you asking?', 'Ja. {f}'],
      n: ["{f} Not sure why I'm telling you this.", '{f} I suppose.'],
      o: ["{f} You're the first person who actually asked.", "{f} I don't normally talk about this."]
    },
    fallback: {
      g: ['Mm. Okay.', "Ja, whatever you say. I'm still not convinced."],
      n: ["Okay... and?", "Mm, I hear you. What else?"],
      o: ["Ja, okay. Carry on, I'm listening."]
    },
    react: {
      pitch: {
        g: ["I said I'm not interested. You're doing exactly what I expected."],
        n: ["Hm. Not buying it today, but at least you took your time."],
        o: ["Okay, I'll hear you out on that. Only because you listened first."]
      },
      past: {
        g: ["Why does everyone want to know about my insurance?"],
        n: ["Never needed it. {nope}"],
        o: ["Truthfully? {nope} I've never really looked into it properly."]
      },
      close: {
        g: ['No. Thanks for the time.'],
        n: ["I'll think about it. Maybe a short call, not a visit."],
        o: ['Alright. One more conversation. But you listen first, like today.']
      },
      urgency: {
        g: ["I'll take my chances."],
        n: ["That's... not nothing. I'll think about it."],
        o: ["You've got me thinking about it, I'll admit."]
      }
    },
    bye: {
      g: ["Right. I have to go now."],
      n: ["I have to go. Thanks for the time, I suppose."],
      o: ["I have to go, but that was not the conversation I expected. Thanks."]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
