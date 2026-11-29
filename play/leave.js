/* The Leave Application · write a leave letter your boss will approve; every rule you pass unlocks a more absurd one.
   Checked on the phone as you type. The letter is never sent anywhere (only "start" / "finish" events are logged).
   The tan is the punchline of the last rule. */
(() => {
  const T = window.TQ, root = document.getElementById('game'); if (!T || !root) return;
  const { el, btn } = T;

  const REL = /\b(mother|mom|mummy|maa|father|dad|papa|sister|brother|bhai|didi|mausi|masi|chacha|chachi|mama|mami|bua|fufa|uncle|aunty|aunt|cousin|nana|nani|dada|dadi|grandmother|grandma|granny|grandfather|grandpa|bhabhi|jiju|sasur|saas|wife|nephew|niece|bhatija|bhanja)\b/;
  const GRAN = /\b(dadi|nani|dadima|nanima|grandmother|grandma|granny)\b/;
  const RULES = [
    ['Start with “Respected Sir” or “Respected Ma’am”. Your boss is old school.', (t) => /^\s*respected\s+(sir|ma'?am|madam)\b/.test(t)],
    ['Use the word “kindly”. HR loves it.', (t) => /\bkindly\b/.test(t)],
    ['Say which day you want off.', (t) => /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today)\b/.test(t)],
    ['Give a reason that involves a relative.', (t) => REL.test(t.replace(new RegExp(GRAN.source, 'g'), ''))],
    ['No grandmothers. Yours has already been “unwell” three times this year.', (t) => !GRAN.test(t)],
    ['The word “fever” is banned. Your boss has seen it 14 times this month.', (t) => !/fever|bukhar|bukhaar/.test(t)],
    ['Mention today’s heat in degrees, like 39°C. HR accepts heat as a reason.', (t) => /\b\d{2}\s?(°|º|degree|deg)/.test(t)],
    ['There’s a match that day. Promise you are NOT watching it.', (t) => /\bmatch\b/.test(t) && /(\bnot|n't|\bnever)\s+(be\s+)?(watch|see)/.test(t)],
    ['Promise to stay reachable on phone.', (t) => /\b(phone|mobile|call)\b/.test(t) && /\b(reachable|available)\b/.test(t)],
    ['Make it at least 50 words. Sincerity is measured in words.', (t) => (t.match(/\S+/g) || []).length >= 50],
    ['Add “Thanking you in anticipation” before your name.', (t) => /thanking you in anticipation/.test(t)],
    ['Explain why you’ll be back tanned on Monday.', (t) => /\btan(ned)?\b/.test(t) && /\bmonday\b/.test(t)],
  ];
  const REPLIES = ['Approved. Enjoy the match you are not watching.', 'Approved. Convey my regards to the family.', 'Approved. And wear sunscreen this time. Monday’s meeting has a camera.'];

  const norm = (s) => s.toLowerCase().replace(/[’‘`]/g, "'");
  let shown = 1, started = false;

  function build() {
    root.innerHTML = '';
    const head = el('div', 'g-row'); const prog = el('span', null, ''); head.append(el('span', null, 'Your leave application'), prog); root.append(head);
    const ta = el('textarea', 'lv-doc'); ta.id = 'leave-text'; ta.setAttribute('aria-label', 'Your leave application');
    ta.placeholder = 'Respected Sir,\n\nI am writing to…'; ta.rows = 9; ta.spellcheck = true;
    const meta = el('div', 'lv-meta'); const words = el('span', null, '0 words'); meta.append(words, el('span', null, 'What you type stays on your phone.'));
    const list = el('div', 'rules'); list.setAttribute('aria-live', 'polite');
    root.append(ta, meta, list);

    const check = () => {
      const t = norm(ta.value);
      if (!started && t.trim()) { started = true; T.event('leave', 'start'); }
      words.textContent = `${(ta.value.match(/\S+/g) || []).length} words`;
      let res = RULES.map(([, f]) => f(t));
      while (shown < RULES.length && res.slice(0, shown).every(Boolean)) shown++;
      const passed = res.slice(0, shown).filter(Boolean).length;
      prog.textContent = `${passed} of ${RULES.length} rules`;
      list.innerHTML = '';
      const idx = [...Array(shown).keys()].reverse();                     // newest rule on top, failing rules first
      idx.sort((a, b) => Number(res[a]) - Number(res[b]));
      idx.forEach((i) => { const r = el('div', 'rule ' + (res[i] ? 'ok' : 'no')); r.append(el('b', null, `${res[i] ? '✓' : '✕'} Rule ${i + 1}`), document.createTextNode(RULES[i][0])); list.append(r); });
      if (shown === RULES.length && res.every(Boolean)) approved(ta.value);
    };
    let tm; ta.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(check, 120); });
    check();
  }

  function letterImage(text, reply) {
    const W = 1080, pad = 70, cv = document.createElement('canvas'), x = cv.getContext('2d');
    const font = '34px Georgia, "Times New Roman", serif', lh = 50;
    x.font = font;
    const lines = [];
    text.split('\n').forEach((para) => {
      if (!para.trim()) { lines.push(''); return; }
      let line = '';
      para.split(/\s+/).forEach((w) => { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > W - 2 * pad && line) { lines.push(line); line = w; } else line = t; });
      lines.push(line);
    });
    const textEnd = pad + 60 + lines.length * lh;                        // the stamp goes below the letter, never over words
    const H = Math.max(1350, textEnd + 230 + 220);
    cv.width = W; cv.height = H;
    x.fillStyle = '#f6f1e7'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#1d1a16'; x.font = font;
    lines.forEach((l, i) => x.fillText(l, pad, pad + 60 + i * lh));
    x.save(); x.translate(W - 330, Math.min(textEnd + 120, H - 300)); x.rotate(-0.14);
    x.font = 'bold 72px Georgia, serif'; const sw = x.measureText('APPROVED').width + 70;
    x.strokeStyle = '#c4501d'; x.lineWidth = 9; x.strokeRect(-sw / 2, -66, sw, 132);
    x.fillStyle = '#c4501d'; x.textAlign = 'center'; x.fillText('APPROVED', 0, 26); x.restore();
    x.fillStyle = '#0e1527'; x.fillRect(0, H - 190, W, 190);
    x.fillStyle = '#ecebe6'; x.font = 'italic 30px Georgia, serif'; x.fillText('Boss: “' + reply + '”', pad, H - 120, W - 2 * pad);
    x.fillStyle = '#de7e3b'; x.font = 'bold 28px Arial, sans-serif'; x.fillText('TORQUE · torquemen.com/play/leave-application', pad, H - 62);
    return cv.toDataURL('image/png');
  }

  function approved(text) {
    T.event('leave', 'finish');
    const reply = REPLIES[Math.floor(Math.random() * REPLIES.length)];
    root.innerHTML = '';
    root.append(el('p', 'eyebrow', 'All 12 rules passed'));
    const h = el('h2', 'g-big'); h.innerHTML = 'Leave <em>approved.</em>'; root.append(h);
    const img = el('img', 'lv-img'); img.alt = 'Your leave application with an APPROVED stamp and your boss’s reply'; img.src = letterImage(text.trim(), reply);
    root.append(img, el('p', 'note', 'Long-press the letter to save it, or share it below.'));
    root.append(T.shareRow('leave', `${text.trim()}\n\nBoss: “${reply}”\n\nWrite yours: https://torquemen.com/play/leave-application/`));
    const again = el('div', 'g-actions'); again.append(btn('btn btn-ghost', 'Write another', () => { shown = 1; started = false; build(); })); root.append(again);
    const bl = el('div', 'brandline');
    bl.append(el('p', 'note', 'Back tanned on Monday? TORQUE De-Tan Face Wash is launching soon.'));
    if (!T.joined()) bl.append(btn('btn btn-sun', 'Get the launch offer on WhatsApp', () => T.gate('leave', 'Get the launch offer', 'One WhatsApp the day TORQUE launches, with the launch offer.')));
    root.append(bl);
  }

  build();
})();
