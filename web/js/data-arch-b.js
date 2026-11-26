/* Client archetypes, part B: The Burnt, The Content. */
(function (root) {
  'use strict';
  const LR = (root.LR = root.LR || {});
  LR.ARCH = LR.ARCH || {};

  LR.ARCH.burnt = {
    key: 'burnt', label: 'The Burnt', short: 'Burnt before', trust0: 28,
    brief: 'Had a bad experience with insurance or an adviser. Guarded, watching for the same pattern.',
    needs: 'Do not defend the industry. Acknowledge the experience, ask about it with permission, listen, then show transparency: plain language, everything in writing, no pressure.',
    arrive: '{S} sits down carefully, a folder of old paperwork on the table, jaw set.',
    opening: [
      "Look, I'll be honest. Last time I dealt with an insurance person, it didn't end well. My guard is up.",
      "I've got a whole folder of reasons not to trust insurance. But {friend} said you're different, so I'm here.",
      "Okay. Let's see if you're any different from the last one."
    ],
    cues: {
      g: ['Holds the folder close.', 'Jaw tightens.', 'Eyes narrow.'],
      n: ['Loosens {p} grip on the folder.', 'Studies you carefully.'],
      o: ['Pushes the folder aside.', 'Takes a slow breath, softer now.']
    },
    wrap: {
      g: ["{f} That's all you need to know.", '{f} Why do you want to know that?'],
      n: ["{f} Go on, what else?", "{f} I'm answering, but I'm watching."],
      o: ["{f} I haven't told many people this.", "{f} It helps that you're listening."]
    },
    fallback: {
      g: ["Okay. And what exactly are you after?", 'Mm. Go on then.'],
      n: ['Right. Where does that lead?', "Okay. And?"],
      o: ["Okay. I do want to hear where this is going.", 'Ja, fair enough. Carry on.']
    },
    react: {
      pitch: {
        g: ['There it is. This is exactly what the last one did. I am done.'],
        n: ["I've heard promises before. Show me what's different, in writing."],
        o: ["Okay... I'd want to understand every line of that before I'd ever sign anything."]
      },
      past: {
        g: ["That's private. Why do you want to know?"],
        n: ["{burn} I don't like talking about it, but fine."],
        o: ["{burn} I felt stupid and angry. It cost my family real money."]
      },
      close: {
        g: ["No. I'll find someone myself."],
        n: ["Maybe. But I'm bringing someone along, and I want it all in writing."],
        o: ['Alright. Another meeting, but you explain every document to me, slowly.']
      },
      urgency: {
        g: ["Everyone says it's urgent when they want to sell."],
        n: ["Perhaps. But I'm not rushing into anything again."],
        o: ["I know the risk is real. That's why I'm here despite everything."]
      }
    },
    bye: {
      g: ["I have to go. Thank you, I suppose."],
      n: ["I have to go. At least you didn't push."],
      o: ["I have to go, but thank you for listening. That mattered more than you know."]
    }
  };

  LR.ARCH.content = {
    key: 'content', label: 'The Content', short: 'Already covered', trust0: 52,
    brief: 'Happy with past insurance experiences and believes they have enough. Has never had a proper needs analysis.',
    needs: 'Appreciate what they have. Frame a financial needs analysis as a check-up, not a sale. Ask when it was last reviewed and what has changed since, and find the gap without criticising their choices.',
    arrive: '{S} welcomes you warmly, a neat file of policy documents already on the desk.',
    opening: [
      "Welcome! I'll tell you upfront, I'm well covered. But I'm happy to chat if you want.",
      "Hello! I've been with the same company for years and I'm quite happy. Not sure what you can add, but go ahead.",
      "Good to meet you. I'm sorted, to be honest, but fire away."
    ],
    cues: {
      g: ['Smiles politely, unconcerned.', 'Pats the policy file.'],
      n: ['Opens the file, curious.', 'Nods slowly.'],
      o: ['Frowns at a policy schedule, then at you.', 'Goes quiet, doing sums in {p} head.']
    },
    wrap: {
      g: ["{f} So, as you can see, I'm fine.", "{f} It's all in order."],
      n: ["{f} I suppose I haven't looked at it in a while.", "{f} That's what I have."],
      o: ["{f} Hmm. Now that you ask, I'm not sure it still fits.", "{f} I'd actually like to know if it's enough."]
    },
    fallback: {
      g: ["Mm. I'm well covered, you know.", 'Okay. But I really do have enough.'],
      n: ['Ja, okay. And?', 'Fair enough. Carry on.'],
      o: ['Hmm, okay. Go on, I am listening.']
    },
    react: {
      pitch: {
        g: ["I don't need anything new, thanks. I have what I need."],
        n: ['Maybe, but what would that add to what I already have?'],
        o: ["If it fills a real gap, I'm listening. But show me the gap first."]
      },
      past: {
        g: ['Great experience. Never had a problem.'],
        n: ["Claims were smooth. I'm happy. Why change?"],
        o: ['No complaints. But my life has changed since I bought it.']
      },
      close: {
        g: ["I'm fine, thanks. If I need anything I'll call."],
        n: ['A review might be sensible, I suppose. Nothing pushy.'],
        o: ['Yes please, do a proper needs analysis. I want to know if I am really covered.']
      },
      urgency: {
        g: ["I'm covered, so there's no urgency."],
        n: ["I suppose if my situation changed, the cover wouldn't have."],
        o: ["Good point. I haven't checked that against my life today."]
      }
    },
    bye: {
      g: ["Well, I have to go. Thanks for the chat."],
      n: ["I have to go. Thanks, that was more interesting than I thought."],
      o: ["I have to go, but you've given me something to think about. Thank you."]
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
