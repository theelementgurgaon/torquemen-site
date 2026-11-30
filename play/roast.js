/* The Gang Roast · one friend starts a room and drops the link in the WhatsApp group; each friend joins with his OWN
   nickname and votes whenever he opens it; the awards update as votes come in (async, so nobody has to be online together).
   Tables: torque_roast_rooms / _members (insert-only), votes via torque_roast_vote(); reads via torque_roast_state(code).
   Members are identified to the page by sha256(session); sessions never leave the phone that made them.
   Prompts tease grooming and sun habits. Never anything about looks, skin colour, body, caste, religion or money. */
(() => {
  const T = window.TQ, root = document.getElementById('game'); if (!T || !root) return;
  const { el, btn, store } = T;

  const PROMPTS = [
    ['goa-tan', 'Who comes back from Goa the most tanned?', 'Most tanned after Goa'],
    ['no-sunscreen', 'Who has never touched sunscreen?', 'Never touched sunscreen'],
    ['ready-longest', 'Who takes the longest to get ready?', 'Longest to get ready'],
    ['borrowed-facewash', 'Who secretly uses someone else’s face wash?', 'Borrows the face wash'],
    ['car-window', 'Who checks himself out in every car window?', 'Checks every car window'],
    ['watch-tan', 'Who has the darkest watch tan line?', 'Darkest watch tan line'],
    ['jacket-may', 'Who would wear a jacket in May just to look good?', 'Jacket in May'],
    ['no-ac', 'Who would last longest in a Delhi summer without AC?', 'Survives May without AC'],
  ];
  const MIN = 3;
  const BAD = /(fuck|shit|bitch|chutiya|chutia|madarchod|bhenchod|behenchod|gandu|randi|lund|bhosdi|harami|\bmc\b|\bbc\b)/i;
  const LINK = (code) => `https://torquemen.com/play/gang-roast/?room=${code}`;

  const code = (new URLSearchParams(location.search).get('room') || '').toLowerCase();
  let state = null, myId = null, poll = null;
  const mine = () => store.get('roast-' + code) || {};
  const setMine = (v) => store.set('roast-' + code, { ...mine(), ...v });

  async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
  const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
  const clear = () => { root.innerHTML = ''; if (poll) { clearInterval(poll); poll = null; } };
  const nickOk = (n) => /^[A-Za-z0-9 .'-]{1,20}$/.test(n) && !BAD.test(n);
  const field = (id, label, ph, val, max) => {
    const w = el('div', 'gate-form'); const l = el('label', 'l', label); l.htmlFor = id;
    const i = el('input'); i.id = id; i.placeholder = ph; i.maxLength = max; if (val) i.value = val; i.autocomplete = 'off';
    i.className = 'txt-in'; w.append(l, i); return [w, i];
  };
  const inviteText = () => `Roast time 🔥 Join ${state ? '“' + state.name + '”' : 'our gang'} on The Gang Roast and vote: who comes back from Goa the most tanned? ${LINK(code)}`;

  async function load() { state = await T.rpc('torque_roast_state', { p_code: code }); return state; }

  /* ---------- no room yet: start one */
  function create() {
    clear();
    const h = el('h2', 'g-big'); h.innerHTML = 'Roast your gang. <em>Let the group vote.</em>';
    root.append(el('div', 'g-row'), h, el('p', 'note', 'Start a room, drop the link in your WhatsApp group, and everyone votes on who fits each roast: who comes back from Goa the most tanned, who has never touched sunscreen, who takes longest to get ready. No need to be online together. The awards fill in as friends vote.'));
    root.firstChild.append(el('span', null, 'The Gang Roast'));
    const [w1, room] = field('roast-room', 'Name your gang', 'Office gang, Hostel B…', '', 30);
    const [w2, nick] = field('roast-nick', 'Your nickname', 'What the group calls you', store.get('roast-nick') || '', 20);
    const msg = el('p', 'msg');
    const go = btn('btn btn-sun', 'Start the room ▶', async () => {
      msg.classList.add('err');
      const n = nick.value.trim(), r = room.value.trim() || 'Our gang';
      if (!nickOk(n)) { msg.textContent = 'Use letters and numbers only, up to 20, and keep it friendly.'; return; }
      if (r.length > 30 || BAD.test(r)) { msg.textContent = 'Pick a friendlier gang name, up to 30 characters.'; return; }
      go.disabled = true; msg.classList.remove('err'); msg.textContent = 'Starting…';
      const c = newCode();
      const s1 = await T.insert('torque_roast_rooms', { code: c, name: r, session: T.session });
      const s2 = s1 === 201 ? await T.insert('torque_roast_members', { room: c, nickname: n, session: T.session }) : 0;
      if (s2 !== 201) { go.disabled = false; msg.classList.add('err'); msg.textContent = 'That didn’t work. Check your connection and try again.'; return; }
      store.set('roast-nick', n); T.event('roast', 'start', 'create');
      location.search = '?room=' + c;                                    // reload into the room (keeps the link shareable)
    });
    root.append(w1, w2, msg, go);
  }

  /* ---------- room exists: join, wait, vote, results */
  async function open() {
    clear(); root.append(el('p', 'note', 'Opening the room…'));
    myId = await sha(T.session);
    if (!(await load())) { clear(); root.append(el('p', 'g-q', 'This room doesn’t exist any more.')); const a = el('div', 'g-actions'); a.append(btn('btn btn-sun', 'Start a new room', () => { location.search = ''; })); root.append(a); return; }
    route();
  }
  const isMember = () => state.members.some((m) => m.id === myId);
  function route() {
    if (!isMember()) return join();
    const done = mine().voted || [];
    if (state.members.length < MIN) return waiting();
    if (done.length < PROMPTS.length && !mine().finished) return vote(PROMPTS.findIndex(([id]) => !done.includes(id)));
    return results();
  }

  function head(sub) {
    const r = el('div', 'g-row'); r.append(el('span', null, state.name), el('span', null, `${state.members.length} in the room`));
    root.append(r); if (sub) root.append(el('p', 'g-q', sub));
  }
  function inviteRow() {
    const r = el('div', 'share-row');
    const wa = el('a', 'btn btn-sun', 'Send to the group'); wa.href = 'https://wa.me/?text=' + encodeURIComponent(inviteText()); wa.target = '_blank'; wa.rel = 'noopener';
    wa.addEventListener('click', () => T.event('roast', 'share_whatsapp', 'invite'));
    const cp = btn('btn btn-ghost', 'Copy link', async () => { T.event('roast', 'copy', 'invite'); try { await navigator.clipboard.writeText(LINK(code)); T.toast('Link copied.'); } catch (e) { T.toast(LINK(code)); } });
    r.append(wa, cp); return r;
  }

  function join() {
    clear(); head(`Join “${state.name}”`);
    root.append(el('p', 'note', state.members.length ? `Already in: ${state.members.map((m) => m.nick).join(', ')}.` : 'You’re the first one here.'));
    const [w, nick] = field('roast-nick', 'Your nickname', 'What the group calls you', store.get('roast-nick') || '', 20);
    const msg = el('p', 'msg');
    const go = btn('btn btn-sun', 'Join the room', async () => {
      msg.classList.add('err'); const n = nick.value.trim();
      if (!nickOk(n)) { msg.textContent = 'Use letters and numbers only, up to 20, and keep it friendly.'; return; }
      go.disabled = true;
      const st = await T.insert('torque_roast_members', { room: code, nickname: n, session: T.session });
      await load();
      if (isMember()) { store.set('roast-nick', n); T.event('roast', 'start', 'join'); route(); return; }
      go.disabled = false; msg.textContent = st === 409 ? 'Someone in the room already has that nickname. Try another.' : 'That didn’t work. Check your connection and try again.';
    });
    root.append(w, msg, go);
  }

  function waiting() {
    clear(); head('Waiting for the gang');
    const need = MIN - state.members.length;
    root.append(el('p', 'note', `In the room: ${state.members.map((m) => m.nick).join(', ')}. Voting opens when ${need} more ${need === 1 ? 'friend joins' : 'friends join'}. Send the link to your group.`), inviteRow());
    poll = setInterval(async () => { await load(); if (state && state.members.length >= MIN) route(); else if (state) { const n = root.querySelector('.note'); const k = MIN - state.members.length; n.textContent = `In the room: ${state.members.map((m) => m.nick).join(', ')}. Voting opens when ${k} more ${k === 1 ? 'friend joins' : 'friends join'}. Send the link to your group.`; } }, 5000);
  }

  function vote(i) {
    clear();
    const [pid, q] = PROMPTS[i];
    head();
    const p = el('div', 'progress'); const pi = el('i'); pi.style.width = (i / PROMPTS.length * 100) + '%'; p.append(pi); root.append(p);
    root.append(el('p', 'g-q', q));
    const grid = el('div', 'roast-grid');
    const next = async () => {
      const done = [...new Set([...(mine().voted || []), pid])]; setMine({ voted: done });
      if (done.length >= PROMPTS.length) { setMine({ finished: true }); T.event('roast', 'finish'); await load(); }   // fresh totals incl. his own votes
      route();
    };
    state.members.forEach((m) => grid.append(btn('opt roast-pick', m.id === myId ? `${m.nick} (you)` : m.nick, async (e) => {
      grid.querySelectorAll('button').forEach((b) => { b.disabled = true; }); e.currentTarget.classList.add('picked');
      await T.rpc('torque_roast_vote', { p_code: code, p_prompt: pid, p_voter: T.session, p_target_id: m.id });
      setTimeout(next, 250);
    })));
    root.append(grid, el('p', 'note', `${i + 1} of ${PROMPTS.length}. Your vote is anonymous: the group only sees totals.`));
    const a = el('div', 'g-actions'); a.append(btn('linkish', 'Skip this one', next)); root.append(a);
  }

  function tallies() {
    const by = {}; state.votes.forEach((v) => { (by[v.prompt] = by[v.prompt] || []).push(v); });
    const nick = (id) => (state.members.find((m) => m.id === id) || {}).nick || 'Someone who left';
    return PROMPTS.map(([pid, q, award]) => {
      const rows = (by[pid] || []).sort((a, b) => b.n - a.n), total = state.voters[pid] || 0;
      const topN = rows.length ? rows[0].n : 0, winners = rows.filter((r) => r.n === topN).map((r) => nick(r.target));
      return { pid, award, total, topN, winners, rows: rows.map((r) => ({ nick: nick(r.target), n: r.n })) };
    });
  }

  function results() {
    clear(); head();
    const h = el('h2', 'g-big'); h.innerHTML = 'The <em>awards</em>'; root.append(h);
    const t = tallies(), list = el('div', 'awards');
    t.forEach((a) => {
      const c = el('div', 'award');
      c.append(el('b', null, a.award));
      if (!a.total) c.append(el('span', 'note', 'No votes yet.'));
      else {
        c.append(el('span', 'who', a.winners.join(' & ')));
        c.append(el('span', 'note', `${a.topN} of ${a.total} vote${a.total === 1 ? '' : 's'}${a.rows.length > 1 ? ' · then ' + a.rows.slice(a.winners.length, a.winners.length + 2).map((r) => `${r.nick} ${r.n}`).join(', ') : ''}`));
      }
      list.append(c);
    });
    root.append(list, el('p', 'note', 'The awards update as more of the gang votes. Votes are anonymous.'));
    const awardsText = t.filter((a) => a.total).map((a) => `🏆 ${a.award}: ${a.winners.join(' & ')} (${a.topN}/${a.total})`).join('\n');
    const text = awardsText ? `“${state.name}” awards, The Gang Roast:\n${awardsText}\n\nNot voted yet? ${LINK(code)}` : inviteText();
    root.append(T.shareRow('roast', text));
    const more = el('div', 'g-actions'); more.append(btn('btn btn-ghost', 'Invite more friends', () => { location.href = 'https://wa.me/?text=' + encodeURIComponent(inviteText()); }), btn('linkish', 'Start a new room', () => { location.search = ''; }));
    root.append(more);
    const bl = el('div', 'brandline');
    bl.append(el('p', 'note', 'Most tanned after Goa? TORQUE is skincare for men. Its first range, De-Tan, is launching soon.'));
    if (!T.joined()) bl.append(btn('btn btn-sun', 'Get the launch offer on WhatsApp', () => T.gate('roast', 'Get the launch offer', 'One WhatsApp the day TORQUE launches, with the launch offer.')));
    root.append(bl);
    poll = setInterval(async () => { const before = JSON.stringify(state.votes) + state.members.length; await load(); if (state && JSON.stringify(state.votes) + state.members.length !== before) results(); }, 8000);
  }

  if (/^[a-z0-9]{10}$/.test(code)) open(); else create();
})();
