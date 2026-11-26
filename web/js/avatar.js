/* Procedural SVG avatars. One markup, four moods switched by a CSS class on the root:
   g guarded, n neutral, o open, a annoyed. Adding the class "speaking" animates the mouth. */
(function (root) {
  'use strict';
  const LR = (root.LR = root.LR || {});

  const SKIN = ['#f6d9c2', '#eec3a0', '#d29a6e', '#b57a50', '#8a5a39', '#5c3a26'];

  function hex2rgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
  function shade(hex, f) { // f < 0 darker, f > 0 lighter
    const c = hex2rgb(hex).map(v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function hairBack(s, h) {
    switch (s) {
      case 'bob': return `<path d="M52 98 C46 44 76 32 100 32 C124 32 154 44 148 98 L150 142 C142 148 132 148 126 142 L74 142 C68 148 58 148 50 142 Z" fill="${h}"/>`;
      case 'long': return `<path d="M50 98 C44 40 76 28 100 28 C124 28 156 40 150 98 L158 206 L42 206 Z" fill="${h}"/>`;
      case 'afro': return `<ellipse cx="100" cy="74" rx="64" ry="58" fill="${h}"/>`;
      case 'curly': return [[62, 72], [78, 50], [100, 42], [122, 50], [138, 72], [54, 98], [146, 98], [60, 118], [140, 118]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="15" fill="${h}"/>`).join('');
      case 'bun': return `<circle cx="100" cy="26" r="17" fill="${h}"/>`;
      default: return '';
    }
  }
  function hairFront(s, h) {
    switch (s) {
      case 'short': return `<path d="M55 94 C52 50 78 38 100 38 C124 38 148 50 145 94 C141 72 126 60 100 60 C74 60 59 72 55 94 Z" fill="${h}"/>`;
      case 'side': return `<path d="M55 92 C50 48 90 32 122 40 C142 45 150 66 145 92 C139 70 120 56 96 62 C78 65 63 74 55 92 Z" fill="${h}"/>`;
      case 'bob': case 'long': return `<path d="M56 92 C58 56 80 46 100 46 C122 46 144 56 144 92 C130 70 114 62 98 62 C82 62 68 70 56 92 Z" fill="${h}"/>`;
      case 'bun': return `<path d="M56 92 C56 54 80 42 100 42 C122 42 144 54 144 92 C132 72 116 64 100 64 C84 64 68 72 56 92 Z" fill="${h}"/>`;
      case 'curly': return [[72, 56], [92, 48], [112, 48], [130, 58], [82, 62], [120, 62]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="12" fill="${h}"/>`).join('');
      case 'afro': return `<path d="M58 90 C58 60 78 46 100 46 C122 46 142 60 142 90 C130 72 116 64 100 64 C84 64 70 72 58 90 Z" fill="${h}"/>`;
      case 'bald': return `<path d="M54 98 C50 84 54 74 58 70 L60 100 Z M146 98 C150 84 146 74 142 70 L140 100 Z" fill="${h}"/>`;
      default: return '';
    }
  }

  LR.avatar = function (p, mood) {
    const L = p.look, skin = SKIN[L.k], sd = shade(skin, -0.18), h = L.h, shirt = L.c;
    const brow = shade(h, -0.35);
    const age = p.a;
    const wr = age >= 50 ? `<g stroke="${sd}" stroke-width="1.6" fill="none" opacity=".45" stroke-linecap="round"><path d="M66 100 q4 4 8 4"/><path d="M134 100 q-4 4 -8 4"/><path d="M92 124 q-3 4 -2 8"/><path d="M108 124 q3 4 2 8"/>${age >= 60 ? '<path d="M78 70 q22 -5 44 0"/><path d="M82 64 q18 -4 36 0"/>' : ''}</g>` : '';
    const eye = (cx) => `<g class="eye" style="transform-origin:${cx}px 94px"><ellipse cx="${cx}" cy="94" rx="8" ry="5.4" fill="#fff"/><circle cx="${cx}" cy="94.5" r="3.3" fill="#231a14"/><circle cx="${cx + 1.2}" cy="93.2" r="1" fill="#fff"/></g>`;
    const glasses = L.gl ? `<g fill="none" stroke="#1d2433" stroke-width="2.2"><rect x="66" y="84" width="30" height="22" rx="8"/><rect x="104" y="84" width="30" height="22" rx="8"/><path d="M96 92 q4 -3 8 0"/><path d="M66 92 L55 90 M134 92 L145 90"/></g>` : '';
    const beard = L.b ? `<path d="M58 100 C58 152 142 152 142 100 C138 124 124 134 100 134 C76 134 62 124 58 100 Z" fill="${shade(h, -0.1)}"/>` : '';
    const mouthStroke = L.b ? '#2a1713' : '#8a3b3b';
    return `<svg class="av mood-${mood || 'n'}" viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Portrait of ${p.n}">
<rect width="200" height="240" rx="26" class="av-bg"/>
<circle cx="100" cy="120" r="92" fill="${shirt}" opacity=".16"/>
${hairBack(L.s, h)}
<path d="M18 240 C18 190 56 172 100 172 C144 172 182 190 182 240 Z" fill="${shirt}"/>
<path d="M80 172 L100 200 L120 172 Z" fill="#fff" opacity=".92"/>
<rect x="85" y="136" width="30" height="40" rx="12" fill="${sd}"/>
<ellipse cx="55" cy="102" rx="7" ry="11" fill="${skin}"/><ellipse cx="145" cy="102" rx="7" ry="11" fill="${skin}"/>
<ellipse cx="100" cy="96" rx="45" ry="53" fill="${skin}"/>
<ellipse cx="100" cy="150" rx="26" ry="9" fill="${sd}" opacity=".35"/>
${wr}
${eye(82)}${eye(118)}
<g fill="none" stroke="${brow}" stroke-width="3.4" stroke-linecap="round">
<g class="b b-g"><path d="M70 82 Q81 78 93 85"/><path d="M130 82 Q119 78 107 85"/></g>
<g class="b b-n"><path d="M70 82 Q81 78 93 82"/><path d="M130 82 Q119 78 107 82"/></g>
<g class="b b-o"><path d="M70 79 Q81 74 93 79"/><path d="M130 79 Q119 74 107 79"/></g>
<g class="b b-a"><path d="M70 80 L93 87"/><path d="M130 80 L107 87"/></g>
</g>
<path d="M100 98 Q93 117 99 121 Q106 122 104 117" fill="none" stroke="${sd}" stroke-width="2.4" stroke-linecap="round"/>
${beard}
<g fill="none" stroke="${mouthStroke}" stroke-width="3" stroke-linecap="round">
<path class="m m-g" d="M88 131 Q100 128 112 131"/>
<path class="m m-n" d="M88 129 Q100 133 112 129"/>
<path class="m m-o" d="M86 127 Q100 142 114 127" />
<path class="m m-a" d="M88 135 Q100 126 112 135"/>
</g>
<ellipse class="m-talk" cx="100" cy="131" rx="8" ry="5.5" fill="#6d2323"/>
${hairFront(L.s, h)}
${glasses}
</svg>`;
  };

  LR.setMood = function (svgEl, mood) {
    if (!svgEl) return;
    svgEl.setAttribute('class', svgEl.getAttribute('class').replace(/mood-\w/, 'mood-' + mood));
  };
})(typeof window !== 'undefined' ? window : globalThis);
