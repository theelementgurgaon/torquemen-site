/* torquemen.com/play · shared game code: session, city picker, Supabase (insert-only tables + aggregate functions),
   WhatsApp launch-list gate, share helpers, light play events. Each game script calls window.TQ. */
(() => {
  const SB = 'https://urtwdqmiypjhnduspmwk.supabase.co/rest/v1';
  const KEY = 'sb_publishable_8y2_Ah5AoqFzAMfRH6kqbg_ajX2xnPY'; // publishable key: insert-only tables, totals via functions
  const H = { apikey: KEY, 'Content-Type': 'application/json' };
  const $ = (s, r = document) => r.querySelector(s);

  const store = {
    get(k, d = null) { try { const v = localStorage.getItem('tq-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('tq-' + k, JSON.stringify(v)); } catch (e) { /* storage blocked: the game still works */ } },
  };
  let session = store.get('session');
  if (!session || !/^[a-z0-9]{8,40}$/.test(session)) {
    session = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
    store.set('session', session);
  }

  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const btn = (cls, txt, fn) => { const b = el('button', cls, txt); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; };

  const toastEl = $('#toast'); let tm;
  const toast = (m) => { if (!toastEl) return; toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(tm); tm = setTimeout(() => toastEl.classList.remove('show'), 2600); };

  async function insert(table, row) {
    try { const r = await fetch(`${SB}/${table}`, { method: 'POST', headers: { ...H, Prefer: 'return=minimal' }, body: JSON.stringify(row) }); return r.status; }
    catch (e) { return 0; }
  }
  async function rpc(fn, args) {
    try { const r = await fetch(`${SB}/rpc/${fn}`, { method: 'POST', headers: H, body: JSON.stringify(args) }); return r.ok ? await r.json() : null; }
    catch (e) { return null; }
  }
  const event = (game, ev, detail) => insert('torque_game_events', { game, event: ev, city: city(), session, detail: detail ? String(detail).slice(0, 60) : null });

  /* city: asked once, kept on this phone; used for the city split and the city board */
  const CITIES = ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow',
    'Chandigarh', 'Indore', 'Bhopal', 'Nagpur', 'Patna', 'Surat', 'Kochi', 'Guwahati', 'Bhubaneswar', 'Dehradun', 'Other city'];
  const city = () => store.get('city');
  function modal(build) {
    const m = el('div', 'modal'); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    const s = el('div', 'sheet'); m.append(s); document.body.append(m);
    const close = () => { m.remove(); document.removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    m.addEventListener('click', (e) => { if (e.target === m) close(); });
    build(s, close);
    const f = s.querySelector('button, input'); if (f) f.focus();
    return close;
  }
  function pickCity(done) {
    modal((s, close) => {
      s.append(el('p', 'eyebrow', 'Your city'), el('h2', 'sheet-h', 'Where do you play from?'),
        el('p', 'note', 'Used for your city’s numbers and the city board. Kept on this phone.'));
      const g = el('div', 'cities');
      CITIES.forEach((c) => g.append(btn('city-btn' + (c === city() ? ' on' : ''), c, () => { store.set('city', c); close(); done && done(c); })));
      s.append(g);
    });
  }

  /* WhatsApp launch list: the same table and checks as the rest of torquemen.com */
  function clean(v) { let d = (v || '').replace(/\D/g, ''); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d.startsWith('0')) d = d.slice(1); return d; }
  function gate(game, title, text) {
    event(game, 'signup_open');
    modal((s, close) => {
      s.append(el('p', 'eyebrow', 'TORQUE · launching soon'), el('h2', 'sheet-h', title), el('p', 'note', text));
      const f = el('form', 'gate-form'); f.noValidate = true;
      const id = 'gate-' + game;
      const lab = el('label', 'l', 'WhatsApp number'); lab.htmlFor = id;
      const row = el('div', 'g-in'); const cc = el('span', 'cc', '+91');
      const inp = el('input'); inp.id = id; inp.type = 'tel'; inp.inputMode = 'numeric'; inp.autocomplete = 'tel-national'; inp.placeholder = '98765 43210'; inp.maxLength = 16;
      row.append(cc, inp);
      const ck = el('label', 'consent'); const cb = el('input'); cb.type = 'checkbox';
      const ct = el('span'); ct.innerHTML = 'WhatsApp me about the TORQUE launch. See the <a href="/privacy/">privacy note</a>.';
      ck.append(cb, ct);
      const go = el('button', 'btn btn-sun', 'Send me the launch offer'); go.type = 'submit';
      const msg = el('p', 'msg'); msg.setAttribute('role', 'status');
      f.append(lab, row, ck, go, msg); s.append(f, btn('linkish', 'Not now', close));
      f.addEventListener('submit', async (e) => {
        e.preventDefault(); msg.classList.remove('err');
        const phone = clean(inp.value);
        if (!/^[6-9]\d{9}$/.test(phone)) { msg.textContent = 'Enter a 10-digit Indian mobile number.'; msg.classList.add('err'); return; }
        if (!cb.checked) { msg.textContent = 'Tick the box so we can WhatsApp you.'; msg.classList.add('err'); return; }
        go.disabled = true; msg.textContent = 'Saving…';
        const st = await insert('torque_launch_list', { phone, consent: true, page: location.pathname.slice(0, 80), user_agent: navigator.userAgent.slice(0, 300) });
        if (st === 201 || st === 409) {
          store.set('joined', true); event(game, 'signup_done');
          if (window.fbq) fbq('track', 'Lead'); if (window.gtag) gtag('event', 'generate_lead');
          msg.textContent = st === 201 ? 'Done. We’ll WhatsApp you at launch.' : 'You’re already on the list. See you at launch.';
          setTimeout(close, 1400);
        } else { go.disabled = false; msg.textContent = 'That didn’t save. Check your connection and try again.'; msg.classList.add('err'); }
      });
    });
  }

  /* sharing: one tap to WhatsApp (a real link, works in in-app browsers), one to copy */
  function shareRow(game, text) {
    const r = el('div', 'share-row');
    const wa = el('a', 'btn btn-sun', 'WhatsApp'); wa.href = 'https://wa.me/?text=' + encodeURIComponent(text); wa.target = '_blank'; wa.rel = 'noopener';
    wa.addEventListener('click', () => event(game, 'share_whatsapp'));
    const cp = btn('btn btn-ghost', 'Copy', async () => {
      event(game, 'copy');
      try { await navigator.clipboard.writeText(text); toast('Copied. Paste it in any chat.'); }
      catch (e) { const t = el('textarea'); t.value = text; document.body.append(t); t.select(); try { document.execCommand('copy'); toast('Copied.'); } catch (e2) { toast('Copy didn’t work. Long-press to select the text.'); } t.remove(); }
    });
    r.append(wa, cp); return r;
  }
  const fmt = (n) => Number(n).toLocaleString('en-IN');

  /* the site header's "launch offer" strip and "Notify me" button point at #notify, which only product pages have:
     on /play pages they open the WhatsApp sign-up instead */
  const GAME = (document.getElementById('game') || document.body).dataset.game || 'hub';
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href$="#notify"]');
    if (!a) return;
    e.preventDefault();
    gate(GAME, 'Get the launch offer', 'One WhatsApp the day TORQUE launches, with the launch offer.');
  });

  window.TQ = { store, session, el, btn, toast, insert, rpc, event, city, pickCity, gate, shareRow, fmt, joined: () => !!store.get('joined') };
})();
