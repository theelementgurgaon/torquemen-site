/* Zyada Ya Kam · "which is more?" streak game across India. v1 categories use numbers that cannot be wrong:
   straight-line distance (from city coordinates), today's solar noon (from longitude + the equation of time, IST),
   and approximate height above sea level. Gaps shrink as the streak grows. Scores: torque_game_scores (insert-only);
   rank: torque_game_rank(). No live weather: Open-Meteo's free tier is non-commercial. */
(() => {
  const T = window.TQ, root = document.getElementById('game'); if (!T || !root) return;
  const { el, btn, store, fmt } = T;

  // [name, lat, lon, height m (null = not used for heights)]
  const C = [
    ['Delhi', 28.61, 77.21, 216], ['Mumbai', 19.08, 72.88, 14], ['Kolkata', 22.57, 88.36, 9], ['Chennai', 13.08, 80.27, 6],
    ['Bengaluru', 12.97, 77.59, 920], ['Hyderabad', 17.39, 78.49, 542], ['Pune', 18.52, 73.86, 560], ['Ahmedabad', 23.02, 72.57, 53],
    ['Jaipur', 26.91, 75.79, 431], ['Lucknow', 26.85, 80.95, 123], ['Chandigarh', 30.73, 76.78, 321], ['Bhopal', 23.26, 77.41, 527],
    ['Indore', 22.72, 75.86, 553], ['Nagpur', 21.15, 79.09, 310], ['Patna', 25.59, 85.14, 53], ['Guwahati', 26.14, 91.74, 55],
    ['Srinagar', 34.08, 74.80, 1585], ['Leh', 34.15, 77.58, 3500], ['Panaji', 15.49, 73.83, 7], ['Kochi', 9.93, 76.27, null],
    ['Thiruvananthapuram', 8.52, 76.94, null], ['Shimla', 31.10, 77.17, 2276], ['Dehradun', 30.32, 78.03, 640], ['Varanasi', 25.32, 82.97, 80],
    ['Amritsar', 31.63, 74.87, 234], ['Visakhapatnam', 17.69, 83.22, null], ['Bhubaneswar', 20.30, 85.82, null], ['Ranchi', 23.34, 85.31, 651],
    ['Raipur', 21.25, 81.63, 298], ['Shillong', 25.58, 91.89, 1525], ['Gangtok', 27.33, 88.61, 1650], ['Port Blair', 11.62, 92.73, null],
    ['Kanyakumari', 8.08, 77.54, null], ['Darjeeling', 27.04, 88.26, 2042], ['Ooty', 11.41, 76.70, 2240], ['Mount Abu', 24.59, 72.71, 1220],
    ['Manali', 32.24, 77.19, 2050], ['Surat', 21.17, 72.83, null], ['Jodhpur', 26.24, 73.02, 231], ['Agartala', 23.83, 91.28, null],
    ['Imphal', 24.82, 93.94, 786],
  ];
  const BY = Object.fromEntries(C.map((c) => [c[0], c]));
  const HUBS = ['Delhi', 'Mumbai', 'Bengaluru', 'Kolkata', 'Chennai', 'Hyderabad', 'Jaipur', 'Lucknow', 'Ahmedabad', 'Pune'];
  const PICKER_TO = { 'Delhi NCR': 'Delhi' }; // other picker cities match by name; "Other city" has no coordinates

  const rad = (d) => d * Math.PI / 180;
  const km = (a, b) => { const dl = rad(b[1] - a[1]), dn = rad(b[2] - a[2]); const h = Math.sin(dl / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dn / 2) ** 2; return 2 * 6371 * Math.asin(Math.sqrt(h)); };
  const ist = new Date(Date.now() + 330 * 60000);
  const N = Math.floor((Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - Date.UTC(ist.getUTCFullYear(), 0, 0)) / 86400000);
  const B_ = 2 * Math.PI * (N - 81) / 364, EOT = 9.87 * Math.sin(2 * B_) - 7.53 * Math.cos(B_) - 1.5 * Math.sin(B_);
  const noonMin = (lon) => 720 + 4 * (82.5 - lon) - EOT;                       // IST clock minutes when the sun is highest today
  const clock = (m) => { m = Math.round(m); const h = Math.floor(m / 60), mm = m % 60; return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
  const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];

  let streak = 0, used = new Set(), lastCat = '';
  const level = () => (streak < 3 ? 0 : streak < 7 ? 1 : 2);

  function makeRound() {
    for (let tries = 0; tries < 400; tries++) {
      const r = Math.random(); let cat = r < 0.45 ? 'far' : r < 0.7 ? 'noon' : 'height';
      if (cat === lastCat && Math.random() < 0.5) continue;
      let q;
      if (cat === 'far') {
        const base = BY[pickOne(HUBS)], a = pickOne(C), b = pickOne(C);
        if (a === b || a === base || b === base) continue;
        const da = km(base, a), db = km(base, b), th = [1.35, 1.22, 1.12][level()];
        if (Math.min(da, db) < 150 || Math.max(da, db) / Math.min(da, db) < th) continue;
        const closer = Math.random() < 0.5;
        q = { cat, key: [base[0], a[0], b[0]].sort().join('|') + cat, a, b,
          text: closer ? `Which is closer to ${base[0]}?` : `Which is farther from ${base[0]}?`,
          right: closer ? (da < db ? 0 : 1) : (da > db ? 0 : 1),
          va: `${fmt(Math.round(da / 10) * 10)} km`, vb: `${fmt(Math.round(db / 10) * 10)} km`, src: 'Straight-line distance between the cities.' };
      } else if (cat === 'noon') {
        const a = pickOne(C), b = pickOne(C); if (a === b) continue;
        if (Math.abs(a[2] - b[2]) < [3, 2, 1.2][level()]) continue;
        q = { cat, key: [a[0], b[0]].sort().join('|') + cat, a, b, text: 'Where is the sun at its highest first today?',
          right: a[2] > b[2] ? 0 : 1, va: clock(noonMin(a[2])), vb: clock(noonMin(b[2])),
          src: 'Solar noon in IST, worked out from each city’s longitude for today’s date.' };
        const mine = BY[PICKER_TO[T.city()] || T.city()];
        q.fact = `UV is strongest around solar noon. ${mine ? `In ${mine[0]} today that’s about ${clock(noonMin(mine[2]))}.` : 'Shade or sunscreen matters most then.'}`;
      } else {
        const hs = C.filter((c) => c[3] != null), a = pickOne(hs), b = pickOne(hs); if (a === b) continue;
        const ha = Math.max(a[3], 1), hb = Math.max(b[3], 1);
        if (Math.abs(a[3] - b[3]) < 150 || Math.max(ha, hb) / Math.min(ha, hb) < [1.8, 1.4, 1.25][level()]) continue;
        q = { cat, key: [a[0], b[0]].sort().join('|') + cat, a, b, text: 'Which city sits higher above the sea?',
          right: a[3] > b[3] ? 0 : 1, va: `${fmt(a[3])} m`, vb: `${fmt(b[3])} m`, src: 'Approximate height above sea level.' };
        if (Math.max(a[3], b[3]) >= 1000) q.fact = 'Up in the hills the sun hits harder: UV rises about 10% for every 1,000 m you climb (WHO).';
      }
      if (used.has(q.key)) continue;
      used.add(q.key); lastCat = cat; return q;
    }
    used = new Set(); return makeRound();
  }

  const clear = () => { root.innerHTML = ''; };
  const top = (left) => {
    const r = el('div', 'g-row'); r.append(el('span', null, left));
    const c = btn(null, T.city() ? T.city() + ' · change' : 'Pick your city', () => T.pickCity(() => { c.textContent = T.city() + ' · change'; }));
    r.append(c); return r;
  };

  function intro() {
    clear();
    root.append(top('Zyada Ya Kam'));
    const h = el('h2', 'g-big'); h.innerHTML = 'Which is more? <em>Trust your gut.</em>';
    root.append(h, el('p', 'note', 'Two choices, one tap. Distances across India, city heights, and where the sun peaks first today. It starts easy and gets harder. One wrong answer ends the streak.'));
    const best = store.get('zy-best'); if (best) root.append(el('p', 'note', `Your best so far: ${best} in a row.`));
    const a = el('div', 'g-actions'); a.append(btn('btn btn-sun', 'Start', () => (T.city() ? start() : T.pickCity(start)))); root.append(a);
  }

  function start() { streak = 0; used = new Set(); lastCat = ''; T.event('zyada', 'start'); round(); }

  function round() {
    const q = makeRound();
    clear();
    root.append(top(`Streak ${streak}`), el('p', 'g-q', q.text));
    const pair = el('div', 'zy-pair'), picks = [];
    [q.a, q.b].forEach((c, k) => {
      const b = btn('zy-pick', null, () => answer(k)); b.append(el('b', null, c[0]));
      const v = el('span', 'val'); v.hidden = true; b.append(v); pair.append(b); picks.push(b);
    });
    root.append(pair);
    const after = el('div', 'g-actions'); root.append(after);
    picks[0].focus();

    function answer(k) {
      picks.forEach((p) => { p.disabled = true; });
      [q.va, q.vb].forEach((v, j) => { const s = picks[j].querySelector('.val'); s.textContent = v; s.hidden = false; });
      const ok = k === q.right;
      picks[q.right].classList.add('right'); if (!ok) picks[k].classList.add('wrong');
      const f = el('p', 'fact'); f.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.src}${q.fact ? ' ' + q.fact : ''}`;
      after.append(f);
      if (ok) { streak++; after.append(btn('btn btn-sun', 'Next', round)); }
      else after.append(btn('btn btn-sun', 'See your streak', () => finish(q)));
      after.lastChild.focus();
    }
  }

  async function finish() {
    const best = Math.max(streak, store.get('zy-best') || 0); store.set('zy-best', best);
    T.event('zyada', 'finish', String(streak));
    clear(); root.append(el('p', 'note', 'Checking where you rank…'));
    await T.insert('torque_game_scores', { game: 'zyada', score: Math.min(streak, 500), city: T.city(), session: T.session });
    const rk = await T.rpc('torque_game_rank', { p_game: 'zyada', p_score: streak, p_city: T.city() });
    clear();
    const card = el('div', 'card-x');
    card.append(el('p', 'eyebrow', 'Zyada Ya Kam'), el('div', 'streak', String(streak)), el('p', null, streak === 1 ? 'right answer in a row.' : 'right answers in a row.'));
    const lines = [];
    if (rk && rk.players >= 10) lines.push(`Better than <b>${Math.round(100 * rk.below / rk.players)}%</b> of ${fmt(rk.players)} players.`);
    else if (rk) lines.push(rk.players <= 1 ? 'You’re the first player.' : `You’re one of the first ${fmt(rk.players)} players.`);
    if (rk && T.city() && rk.city_players >= 3) lines.push(`Best in ${T.city()}: <b>${rk.city_best}</b>.`);
    lines.push(`Your best: <b>${best}</b>.`);
    const p = el('p', 'note'); p.innerHTML = lines.join(' '); card.append(p);
    const mk = el('span', 'mark'); mk.innerHTML = '<span aria-hidden="true">T</span><i aria-hidden="true"></i><span aria-hidden="true">RQUE</span>'; mk.setAttribute('role', 'img'); mk.setAttribute('aria-label', 'TORQUE');
    card.append(mk); root.append(card);
    const text = `I got ${streak} in a row on Zyada Ya Kam. India is harder than it looks. Beat me: https://torquemen.com/play/zyada-ya-kam/`;
    const again = el('div', 'g-actions'); again.append(btn('btn btn-sun', 'Play again', start));
    root.append(again, T.shareRow('zyada', text));
    const bl = el('div', 'brandline');
    bl.append(el('p', 'note', 'TORQUE is skincare for men, made for the Indian day. Its first range, De-Tan, is launching soon.'));
    if (!T.joined()) bl.append(btn('btn btn-ghost', 'Get the launch offer on WhatsApp', () => T.gate('zyada', 'Get the launch offer', 'One WhatsApp the day TORQUE launches, with the launch offer.')));
    root.append(bl);
  }

  intro();
})();
