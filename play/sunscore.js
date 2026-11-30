/* Sun Score · six taps about a normal weekday → a 0-100 estimate of how much sun his skin takes, with where the biggest
   dose comes from and how he compares with men in his city. One row per player in torque_sun_scores (insert-only; the
   answers double as launch research); comparisons via torque_sun_rank(). A rough estimate, never a medical test. */
(() => {
  const T = window.TQ, root = document.getElementById('game'); if (!T || !root) return;
  const { el, btn, store, fmt } = T;

  // [key, question, [[value, label, points]...]]
  const QS = [
    ['commute', 'How do you usually get to work or college?', [['bike', 'Bike or scooter', 22], ['walk', 'Walk, bus or metro', 16], ['auto', 'Auto or e-rickshaw', 12], ['car', 'Car or cab', 5], ['wfh', 'I work from home', 1]]],
    ['commute_time', 'How long is that trip, one way?', [['u15', 'Under 15 minutes', 0.6], ['15-30', '15 to 30 minutes', 1], ['30-60', '30 minutes to an hour', 1.4], ['60+', 'Over an hour', 1.8]]],
    ['outdoor', 'Apart from the commute, how long are you outdoors on a normal day?', [['u30', 'Under 30 minutes', 3], ['30-60', '30 minutes to an hour', 9], ['1-3h', '1 to 3 hours', 18], ['most', 'Most of the day: field work, sport, deliveries', 30]]],
    ['timing', 'When are you usually outside?', [['edges', 'Mostly mornings and evenings', 2], ['midday', 'Around midday, 11 to 3', 12], ['all', 'All through the day', 16]]],
    ['cover', 'What covers you when you’re out in the sun?', [['full', 'Helmet or cap, and full sleeves', 0], ['cap', 'Helmet or cap only', 5], ['glasses', 'Sunglasses only', 8], ['none', 'Nothing much', 12]]],
    ['sunscreen', 'Sunscreen?', [['daily', 'Every day', -12], ['sometimes', 'Sometimes', -5], ['never', 'Never', 0]]],
  ];
  const MAX = 22 * 1.8 + 30 + 16 + 12;                                     // biggest possible daily dose
  const BANDS = [
    [30, 'SHADE SEEKER', 'The sun rarely gets a clean shot at you. Your weekends might tell a different story.'],
    [55, 'DAILY DOSE', 'A normal Indian day: enough sun to show on your face, neck and arms over time.'],
    [75, 'SUN REGULAR', 'The sun gets you most days, often when it is strongest.'],
    [100, 'SUN’S FAVOURITE', 'The sun has a standing appointment with your face, neck and arms.'],
  ];

  let ans = {}, qi = 0;
  const visible = () => QS.filter(([k]) => !(k === 'commute_time' && ans.commute === 'wfh'));
  const pts = (k) => { const q = QS.find((x) => x[0] === k); const o = q && q[2].find((x) => x[0] === ans[k]); return o ? o[2] : 0; };

  function score() {
    const commute = pts('commute') * (ans.commute === 'wfh' ? 1 : pts('commute_time'));
    const parts = { commute, outdoor: pts('outdoor'), timing: pts('timing') };
    const raw = commute + parts.outdoor + parts.timing + pts('cover') + pts('sunscreen');
    const s = Math.max(1, Math.min(100, Math.round(raw * 100 / MAX)));
    const big = Object.entries(parts).sort((a, b) => b[1] - a[1])[0][0];
    return { s, big };
  }

  const clear = () => { root.innerHTML = ''; };
  const top = (left) => {
    const r = el('div', 'g-row'); r.append(el('span', null, left));
    const c = btn(null, T.city() ? T.city() + ' · change' : 'Pick your city', () => T.pickCity(() => { c.textContent = T.city() + ' · change'; }));
    r.append(c); return r;
  };

  function intro() {
    clear();
    root.append(top('Sun Score'));
    const h = el('h2', 'g-big'); h.innerHTML = 'How much sun does <em>your day</em> take?';
    root.append(h, el('p', 'note', 'Six taps about a normal weekday. You get a score out of 100, where the most sun comes from, and how you compare with men in your city.'));
    const last = store.get('sun-last'); if (last) root.append(el('p', 'note', `Your last score: ${last}.`));
    const a = el('div', 'g-actions'); a.append(btn('btn btn-sun', 'Get my Sun Score ▶', () => (T.city() ? start() : T.pickCity(start)))); root.append(a);
  }

  function start() { ans = {}; qi = 0; T.event('sunscore', 'start'); question(); }

  function question() {
    const list = visible(), [key, q, opts] = list[qi];
    clear();
    const r = el('div', 'g-row'); r.append(el('span', null, `${qi + 1} of ${list.length}`));
    if (qi > 0) r.append(btn(null, 'Back', () => { qi--; question(); }));
    root.append(r);
    const p = el('div', 'progress'); const pi = el('i'); pi.style.width = (qi / list.length * 100) + '%'; p.append(pi); root.append(p);
    root.append(el('p', 'g-q', q));
    opts.forEach(([v, label]) => {
      const b = btn('opt' + (ans[key] === v ? ' picked' : ''), label, () => {
        ans[key] = v; if (key === 'commute' && v === 'wfh') delete ans.commute_time;
        qi++; if (qi < visible().length) question(); else finish();
      });
      root.append(b);
    });
  }

  async function finish() {
    const { s, big } = score();
    store.set('sun-last', s); T.event('sunscore', 'finish', String(s));
    clear(); root.append(el('p', 'note', 'Adding up your sun…'));
    await T.insert('torque_sun_scores', { session: T.session, city: T.city(), score: s, commute: ans.commute, commute_time: ans.commute_time || 'none',
      outdoor: ans.outdoor, timing: ans.timing, cover: ans.cover, sunscreen: ans.sunscreen });
    const rk = await T.rpc('torque_sun_rank', { p_score: s, p_city: T.city() });
    result(s, big, rk);
  }

  function result(s, big, rk) {
    clear();
    const band = BANDS.find(([max]) => s <= max);
    const card = el('div', 'card-x sun-card');
    const g = el('div', 'gauge'); g.style.setProperty('--p', s); g.setAttribute('role', 'img'); g.setAttribute('aria-label', `Sun Score ${s} out of 100`);
    g.append(el('b', null, String(s)), el('span', null, 'out of 100'));
    card.append(el('p', 'eyebrow', 'Your Sun Score'), g, el('div', 'tn', band[1]), el('p', null, band[2]));
    const where = { commute: 'Your commute is your biggest sun dose.', outdoor: 'Your time outdoors is your biggest sun dose.', timing: 'Being out around midday, when UV is strongest, adds the most.' }[big];
    const lines = [where];
    if (ans.sunscreen === 'never') lines.push('Without sunscreen, all of it reaches your skin.');
    const cityOk = rk && T.city() && rk.city_players >= 10, allOk = rk && rk.players >= 10;
    if (cityOk) lines.push(`Higher than <b>${Math.round(100 * rk.city_below / rk.city_players)}%</b> of men in ${T.city()}. ${T.city()} average: <b>${rk.city_avg}</b>.`);
    else if (allOk) lines.push(`Higher than <b>${Math.round(100 * rk.below / rk.players)}%</b> of men so far. Average: <b>${rk.avg}</b>.`);
    else if (rk) lines.push(rk.players <= 1 ? 'You’re the first man to get a Sun Score.' : `You’re one of the first ${fmt(rk.players)} men to get a Sun Score.`);
    const p = el('p', 'note'); p.innerHTML = lines.join(' '); card.append(p);
    const mk = el('span', 'mark'); mk.innerHTML = '<span aria-hidden="true">T</span><i aria-hidden="true"></i><span aria-hidden="true">RQUE</span>'; mk.setAttribute('role', 'img'); mk.setAttribute('aria-label', 'TORQUE');
    card.append(mk); root.append(card);
    root.append(el('p', 'note', 'A rough estimate from your answers, not a medical test. A cap, full sleeves, shade at midday and sunscreen every morning all bring it down.'));
    const text = cityOk
      ? `My Sun Score is ${s}/100: ${band[1]}. Higher than ${Math.round(100 * rk.city_below / rk.city_players)}% of men in ${T.city()}. What’s yours? https://torquemen.com/play/sun-score/`
      : `My Sun Score is ${s}/100: ${band[1]}. What’s yours? https://torquemen.com/play/sun-score/`;
    root.append(T.shareRow('sunscore', text));
    const again = el('div', 'g-actions'); again.append(btn('btn btn-ghost', 'Change my answers', start)); root.append(again);
    const bl = el('div', 'brandline');
    bl.append(el('p', 'note', 'TORQUE’s first range, De-Tan, is made for days like yours: a face wash and a body wash for tan on your face, neck and arms, and a 3-in-1 sunscreen for every morning. Launching soon.'));
    if (!T.joined()) bl.append(btn('btn btn-sun', 'Get the launch offer on WhatsApp', () => T.gate('sunscore', 'Get the launch offer', 'One WhatsApp the day TORQUE launches, with the launch offer.')));
    root.append(bl);
  }

  intro();
})();
