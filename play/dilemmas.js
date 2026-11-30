/* Desi Dilemmas · ten one-tap choices from an Indian man's day; after each, the live share of men who chose the same
   (overall and in his city). Three sets rotate weekly from Monday 30 Nov 2026. Votes: torque_dilemma_votes (insert-only);
   totals: torque_dilemma_stats(). Rule: nothing about skin colour. */
(() => {
  const T = window.TQ, root = document.getElementById('game'); if (!T || !root) return;
  const { el, btn, store, fmt } = T;

  const TYPES = {
    sharp: ['THE SHARP ONE', 'You notice what other men miss: the trim, the shoes, the tan line. You look put together because you are.'],
    jugaad: ['THE JUGAADU', 'There’s always a shortcut, and you find it first. Rules are suggestions; results are not.'],
    hustle: ['THE HUSTLER', 'You’re always building something. Even your weekends have a plan.'],
    proper: ['THE PROPER MAN', 'You do it right the first time. Moms trust you. Bosses promote you.'],
    chill: ['THE CHILL BRO', 'Nothing rattles you. Life is short and the samosa is right there.'],
  };
  // [id, question, [answer A, type], [answer B, type]]
  const SETS = {
    1: [
      ['face-wash', 'Your mom finds your face wash in the bathroom. You say:', ['“It’s mine. I’m a grown man.”', 'sharp'], ['“It’s Didi’s.”', 'chill']],
      ['cab-seat', 'Office cab at 1 PM. The only seat left is by the window, in full sun.', ['Take it. A seat is a seat.', 'jugaad'], ['Stand. My face isn’t free.', 'sharp']],
      ['wedding-prep', 'Cousin’s wedding on Sunday. When do you start getting ready?', ['Saturday. Haircut, trim, the works.', 'sharp'], ['Twenty minutes before. Shower and go.', 'chill']],
      ['samosa', 'One samosa left at the office party. Your boss is eyeing it.', ['Offer it to him. Appraisal season.', 'hustle'], ['Eat it. Life is short.', 'chill']],
      ['sunscreen-today', 'Be honest. Did you put on sunscreen today?', ['Yes.', 'sharp'], ['What sunscreen?', 'chill']],
      ['match-wfh', 'India is playing a weekday afternoon match.', ['Laptop open, match on the phone.', 'jugaad'], ['Half day. Some things are sacred.', 'proper']],
      ['raise', 'You get a ₹10,000 raise. First thing you do?', ['Buy the sneakers I’ve been eyeing.', 'sharp'], ['Put it in savings. Future me says thanks.', 'hustle']],
      ['salary-question', 'A relative at a wedding: “Beta, salary kitni hai?”', ['Tell the truth.', 'proper'], ['“Bas, chal raha hai, uncle.”', 'jugaad']],
      ['lift-mirror', 'The lift has a mirror. Do you check yourself out?', ['Every single time.', 'sharp'], ['Never. Eyes on the phone.', 'hustle']],
      ['gym', 'Gym membership, paid for the full year. Honest attendance?', ['Five days a week.', 'hustle'], ['Paying is half the work.', 'jugaad']],
    ],
    2: [
      ['barber', 'Your barber of ten years moves across the city.', ['Follow him. Loyalty.', 'proper'], ['Any barber with an AC will do.', 'jugaad']],
      ['auto-meter', 'The auto driver refuses to go by the meter.', ['Argue till he agrees.', 'proper'], ['Book a cab and move on.', 'hustle']],
      ['watch-tan', 'Back from Goa with a watch tan line.', ['Show it off. Proof of the trip.', 'chill'], ['Keep the watch on till it fades.', 'sharp']],
      ['slump', '3 PM slump at work. What fixes it?', ['Cutting chai.', 'jugaad'], ['A 15-minute nap.', 'chill']],
      ['family-group', 'The family WhatsApp group sends “Good Morning” every day.', ['Reply with a flower. Keep the peace.', 'proper'], ['Muted since 2019.', 'chill']],
      ['umbrella', 'Sunny day, a 1 km walk to the metro. Umbrella?', ['Yes. Sun is sun.', 'sharp'], ['Umbrellas are for rain, bro.', 'chill']],
      ['shave', 'Monday morning, already 10 minutes late.', ['Skip the shave. Stubble is a look.', 'chill'], ['Shave anyway. Standards.', 'sharp']],
      ['weekend', 'Free weekend. Side project or a series binge?', ['Side project.', 'hustle'], ['Series, obviously.', 'chill']],
      ['dad-advice', 'Dad gives you advice you already know.', ['Listen like it’s new.', 'proper'], ['“Haan papa, pata hai.”', 'chill']],
      ['skincare-gift', 'A friend gifts you a skincare kit.', ['Use it. Free upgrade.', 'sharp'], ['Re-gift it at the next wedding.', 'jugaad']],
    ],
    3: [
      ['office-ac', 'Office AC is set to 18°C.', ['Bring a jacket.', 'proper'], ['Quietly change it to 24.', 'jugaad']],
      ['parking', 'One parking spot left, and it’s tight.', ['Squeeze in. I’ll manage.', 'jugaad'], ['Go round again. Not risking it.', 'proper']],
      ['group-photo', 'Group photo on a trip.', ['Front row, best angle.', 'sharp'], ['I’m the one clicking.', 'chill']],
      ['salary-day', 'Salary day. Who gets your first call?', ['Mom.', 'proper'], ['The food delivery app.', 'chill']],
      ['sunburn', 'Your face burns red after a day of cricket in the sun. Next time you:', ['Cap and sunscreen.', 'sharp'], ['It’ll fade. Doesn’t bother me.', 'chill']],
      ['haircut', 'The barber asks, “Same as last time?”', ['Yes. Always.', 'proper'], ['Show him a photo of a new style.', 'sharp']],
      ['transfer', 'A promotion, but it means moving to another city.', ['Pack tonight.', 'hustle'], ['Not leaving my people.', 'proper']],
      ['bargain', 'Street market, a shirt you like.', ['Bargain it down to half.', 'jugaad'], ['Pay what he asks. He works hard too.', 'proper']],
      ['two-am', '2 AM and hungry.', ['Instant noodles, made by me.', 'jugaad'], ['Order biryani. Treat yourself.', 'chill']],
      ['grey-hair', 'First grey hair in your beard.', ['Pull it out.', 'sharp'], ['Silver fox era begins.', 'chill']],
    ],
  };

  // weekly set: Monday 30 Nov 2026 starts set 1 (India time)
  const ist = new Date(Date.now() + 330 * 60000);
  const day = Math.floor((Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - Date.UTC(2026, 10, 30)) / 86400000);
  const SET = (Math.floor(Math.max(0, day) / 7) % 3) + 1;
  const QS = SETS[SET];
  const daysToMonday = 7 - (((Math.max(0, day) % 7) + 7) % 7);
  const KEY = 'dil-' + SET;

  let stats = {}, answers = [], qi = 0;
  const clear = () => { root.innerHTML = ''; };
  const cityRow = (left) => {
    const r = el('div', 'g-row'); r.append(el('span', null, left));
    const c = btn(null, T.city() ? T.city() + ' · change' : 'Pick your city', () => T.pickCity(() => { if (c) c.textContent = T.city() + ' · change'; }));
    r.append(c); return r;
  };

  function intro() {
    clear();
    root.append(cityRow(`Set ${SET} · 10 dilemmas`));
    const h = el('h2', 'g-big'); h.innerHTML = 'Ten choices. <em>See what Indian men picked.</em>';
    root.append(h, el('p', 'note', 'One tap each. After every tap you see what share of men chose the same, overall and in your city. A new set every Monday.'));
    const a = el('div', 'g-actions');
    a.append(btn('btn btn-sun', 'Play now ▶', () => (T.city() ? start() : T.pickCity(start))));
    root.append(a);
  }

  async function start() {
    T.event('dilemmas', 'start', 'set' + SET);
    answers = []; qi = 0;
    clear(); root.append(el('p', 'note', 'Loading the live numbers…'));
    const rows = await T.rpc('torque_dilemma_stats', { p_set: SET, p_city: T.city() });
    stats = {}; (rows || []).forEach((r) => { stats[r.q_id] = { total: +r.total, a: +r.a, ct: +r.city_total, ca: +r.city_a }; });
    question();
  }

  function question() {
    const [id, q, A, B] = QS[qi];
    clear();
    root.append(cityRow(`${qi + 1} of ${QS.length}`));
    const p = el('div', 'progress'); const pi = el('i'); pi.style.width = (qi / QS.length * 100) + '%'; p.append(pi); root.append(p);
    root.append(el('p', 'g-q', q));
    const opts = [A, B].map(([txt], k) => {
      const b = btn('opt', null, () => pick(k));
      const top = el('div', 'o-top'); top.append(el('span', null, txt)); b.append(top);
      root.append(b); return b;
    });
    const info = el('p', 'note'); root.append(info);
    const act = el('div', 'g-actions'); root.append(act);

    async function pick(k) {
      opts.forEach((o) => { o.disabled = true; });
      answers[qi] = k;
      const s = stats[id] || (stats[id] = { total: 0, a: 0, ct: 0, ca: 0 });
      const votedKey = `dv-${SET}-${id}`;
      const st = await T.insert('torque_dilemma_votes', { set_no: SET, q_id: id, choice: k, city: T.city(), session: T.session });
      if (st === 201 && !store.get(votedKey)) { s.total++; if (k === 0) s.a++; if (T.city()) { s.ct++; if (k === 0) s.ca++; } }
      store.set(votedKey, k);
      const pa = s.total ? Math.round(100 * s.a / s.total) : (k === 0 ? 100 : 0), pb = 100 - pa;
      [pa, pb].forEach((pct, j) => {
        const o = opts[j]; o.classList.add(j === k ? 'picked' : 'other');
        o.firstChild.append(el('span', 'pct', pct + '%'));
        const m = el('div', 'meter'); const mi = el('i'); m.append(mi); o.append(m);
        requestAnimationFrame(() => requestAnimationFrame(() => { mi.style.width = pct + '%'; }));
      });
      const mine = k === 0 ? pa : pb;
      let line = s.total <= 1 ? 'You’re the first man to answer this one.' : s.total < 10 ? `You’re one of the first ${s.total} men to answer this one.` : `<b>${mine}%</b> of ${fmt(s.total)} men chose the same.`;
      if (T.city()) {
        const cm = s.ct ? Math.round(100 * (k === 0 ? s.ca : s.ct - s.ca) / s.ct) : 0;
        line += s.ct >= 5 ? ` In ${T.city()}: <b>${cm}%</b> (${fmt(s.ct)} men).` : ` Not enough votes from ${T.city()} yet.`;
      }
      info.innerHTML = line;
      act.append(btn('btn btn-sun', qi === QS.length - 1 ? 'See your type' : 'Next dilemma', () => { qi++; if (qi < QS.length) question(); else finish(); }));
      act.lastChild.focus();
    }
  }

  function finish() {
    const tally = {}; let withMost = 0, counted = 0, rare = null;
    QS.forEach(([id, q, A, B], i) => {
      const k = answers[i], tag = (k === 0 ? A : B)[1]; tally[tag] = (tally[tag] || 0) + 1;
      const s = stats[id]; if (!s || s.total < 10) return;                 // too few votes to call a majority
      const share = Math.round(100 * (k === 0 ? s.a : s.total - s.a) / s.total);
      counted++; if (share >= 50) withMost++;
      if (!rare || share < rare.share) rare = { txt: (k === 0 ? A : B)[0], share };
    });
    const order = ['sharp', 'jugaad', 'hustle', 'proper', 'chill'];
    const type = order.reduce((best, t) => ((tally[t] || 0) > (tally[best] || 0) ? t : best), order[0]);
    const res = { type, withMost, counted, rare, at: Date.now() };
    store.set(KEY, res); T.event('dilemmas', 'finish', type);
    result(res);
  }

  function result(res) {
    clear();
    const [name, desc] = TYPES[res.type];
    const card = el('div', 'card-x');
    card.append(el('p', 'eyebrow', `Desi Dilemmas · Set ${SET}`), el('div', 'tn', name), el('p', null, desc));
    const sub = el('p', 'note');
    sub.innerHTML = res.counted >= 3
      ? `You sided with most men on <b>${res.withMost} of ${res.counted}</b> dilemmas.` + (res.rare ? ` Your rarest pick: “${res.rare.txt}” Only ${res.rare.share}% agreed.` : '')
      : 'You’re among the first men to play this set, so the numbers are still filling in. Check back later this week.';
    card.append(sub);
    const mk = el('span', 'mark'); mk.innerHTML = '<span aria-hidden="true">T</span><i aria-hidden="true"></i><span aria-hidden="true">RQUE</span>'; mk.setAttribute('role', 'img'); mk.setAttribute('aria-label', 'TORQUE');
    card.append(mk);
    root.append(card);
    const text = res.counted >= 3
      ? `I’m ${name} on Desi Dilemmas. I sided with most Indian men on ${res.withMost} of ${res.counted}. Which one are you? https://torquemen.com/play/dilemmas/`
      : `I’m ${name} on Desi Dilemmas. Which one are you? https://torquemen.com/play/dilemmas/`;
    root.append(T.shareRow('dilemmas', text), el('p', 'note', `New dilemmas in ${daysToMonday} day${daysToMonday === 1 ? '' : 's'}, every Monday.`));
    const bl = el('div', 'brandline');
    bl.append(el('p', 'note', 'TORQUE is skincare for men. Its first range, De-Tan, is launching soon.'));
    if (!T.joined()) bl.append(btn('btn btn-ghost', 'Get the launch offer on WhatsApp', () => T.gate('dilemmas', 'Get the launch offer', 'One WhatsApp the day TORQUE launches, with the launch offer.')));
    root.append(bl);
  }

  const saved = store.get(KEY);
  if (saved && saved.type && TYPES[saved.type]) result(saved); else intro();
})();
