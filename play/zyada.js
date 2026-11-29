/* Zyada Ya Kam · "which is more / which came first?" streak game. v3 (owner 29 Nov: "make it more around general things
   too like cricket, football or in general things, around UV or different things"; earlier: "highest sun will always win
   for the eastern city, sea level also getting compared between hilly and normal cities").
   Deck rules:
   - Gut instinct should be wrong about half the time. Sun rounds use real sunrise / sunset / daylight for TODAY (NOAA
     solar equations, IST) and prefer pairs where "the eastern city wins" is wrong.
   - Like is compared with like: hill with hill, building with building, length with length.
   - Every number is computed (sun, distance) or a fixed public record: dates of events, official sport rules, Census 2011,
     state areas, landmark/mountain/river figures in common use, WHO UV reflection figures. Close calls are left out, so a
     few metres of disagreement between sources can never flip an answer.
   - No people, no brands, no live weather (Open-Meteo's free tier is non-commercial).
   Scores: torque_game_scores (insert-only); rank: torque_game_rank(). */
(() => {
  const T = window.TQ, root = document.getElementById('game'); if (!T || !root) return;
  const { el, btn, store, fmt } = T;

  // ---------------------------------------------------------------- data
  // [name, lat, lon, height m (null = not compared on height)]
  const C = [
    ['Delhi', 28.61, 77.21, 216], ['Mumbai', 19.08, 72.88, null], ['Kolkata', 22.57, 88.36, null], ['Chennai', 13.08, 80.27, null],
    ['Bengaluru', 12.97, 77.59, 920], ['Hyderabad', 17.39, 78.49, 542], ['Pune', 18.52, 73.86, 560], ['Ahmedabad', 23.02, 72.57, 53],
    ['Jaipur', 26.91, 75.79, 431], ['Lucknow', 26.85, 80.95, 123], ['Chandigarh', 30.73, 76.78, 321], ['Bhopal', 23.26, 77.41, 527],
    ['Indore', 22.72, 75.86, 553], ['Nagpur', 21.15, 79.09, 310], ['Patna', 25.59, 85.14, 53], ['Guwahati', 26.14, 91.74, 55],
    ['Srinagar', 34.08, 74.80, 1585], ['Leh', 34.15, 77.58, 3500], ['Panaji', 15.49, 73.83, null], ['Kochi', 9.93, 76.27, null],
    ['Thiruvananthapuram', 8.52, 76.94, null], ['Shimla', 31.10, 77.17, 2276], ['Dehradun', 30.32, 78.03, 640], ['Varanasi', 25.32, 82.97, 80],
    ['Amritsar', 31.63, 74.87, 234], ['Visakhapatnam', 17.69, 83.22, null], ['Bhubaneswar', 20.30, 85.82, null], ['Ranchi', 23.34, 85.31, 651],
    ['Raipur', 21.25, 81.63, 298], ['Shillong', 25.58, 91.89, 1525], ['Gangtok', 27.33, 88.61, 1650], ['Port Blair', 11.62, 92.73, null],
    ['Kanyakumari', 8.08, 77.54, null], ['Darjeeling', 27.04, 88.26, 2042], ['Ooty', 11.41, 76.70, 2240], ['Mount Abu', 24.59, 72.71, 1220],
    ['Manali', 32.24, 77.19, 2050], ['Surat', 21.17, 72.83, null], ['Jodhpur', 26.24, 73.02, 231], ['Agartala', 23.83, 91.28, null],
    ['Imphal', 24.82, 93.94, 786],
  ];
  const BY = Object.fromEntries(C.map((c) => [c[0], c]));
  const HUBS = ['Delhi', 'Mumbai', 'Bengaluru', 'Kolkata', 'Chennai', 'Hyderabad', 'Jaipur', 'Lucknow', 'Ahmedabad', 'Pune'];

  // Census of India 2011 (millions) and area (km²). J&K and Ladakh left out (union territories since 2019).
  const STATES = [
    ['Uttar Pradesh', 199.81, 240928], ['Maharashtra', 112.37, 307713], ['Bihar', 104.10, 94163], ['West Bengal', 91.28, 88752],
    ['Madhya Pradesh', 72.63, 308252], ['Tamil Nadu', 72.15, 130060], ['Rajasthan', 68.55, 342239], ['Karnataka', 61.10, 191791],
    ['Gujarat', 60.44, 196024], ['Andhra Pradesh', 49.39, 162975], ['Odisha', 41.97, 155707], ['Telangana', 35.19, 112077],
    ['Kerala', 33.41, 38852], ['Jharkhand', 32.99, 79716], ['Assam', 31.21, 78438], ['Punjab', 27.74, 50362],
    ['Chhattisgarh', 25.55, 135192], ['Haryana', 25.35, 44212], ['Delhi', 16.79, 1484], ['Uttarakhand', 10.09, 53483],
    ['Himachal Pradesh', 6.86, 55673], ['Tripura', 3.67, 10486], ['Meghalaya', 2.97, 22429], ['Manipur', 2.86, 22327],
    ['Nagaland', 1.98, 16579], ['Goa', 1.46, 3702], ['Arunachal Pradesh', 1.38, 83743], ['Mizoram', 1.10, 21081], ['Sikkim', 0.61, 7096],
  ];

  // milestones: [event, year, 1 = cricket or football]
  const EVENTS = [
    ['India’s first passenger train runs, Bombay to Thane', 1853], ['India’s first film, Raja Harishchandra, releases', 1913],
    ['India’s first talkie film, Alam Ara, releases', 1931], ['Charminar is built in Hyderabad', 1591], ['The Red Fort in Delhi is completed', 1648],
    ['The Taj Mahal is completed', 1653], ['Work begins on the Qutub Minar', 1199], ['The Gateway of India is completed', 1924],
    ['India Gate is inaugurated', 1931], ['Howrah Bridge opens', 1943], ['India becomes independent', 1947],
    ['The Constitution of India comes into force', 1950], ['Doordarshan starts broadcasting', 1959], ['India’s first satellite, Aryabhata, is launched', 1975],
    ['Colour TV arrives in India', 1982], ['Kolkata Metro opens, India’s first', 1984], ['The first ATM in India opens, in Mumbai', 1987],
    ['Bombay is renamed Mumbai', 1995], ['India’s first mobile phone call', 1995], ['Madras is renamed Chennai', 1996],
    ['Calcutta is renamed Kolkata', 2001], ['Delhi Metro opens', 2002], ['Chandrayaan-1 is launched', 2008], ['The Bandra–Worli Sea Link opens', 2009],
    ['The ₹ symbol is adopted', 2010], ['The first Aadhaar number is issued', 2010], ['Bengaluru’s Namma Metro opens', 2011],
    ['Mumbai Metro opens', 2014], ['Mangalyaan reaches Mars orbit', 2014], ['UPI is launched', 2016], ['The Statue of Unity is unveiled', 2018],
    ['The Atal Tunnel opens', 2020], ['Chandrayaan-3 lands on the Moon', 2023],
    // cricket
    ['The first Test match ever is played', 1877, 1], ['India plays its first Test match', 1932, 1], ['India wins its first Test match', 1952, 1],
    ['The first Women’s Cricket World Cup is played', 1973, 1], ['The first men’s Cricket World Cup is played', 1975, 1],
    ['India wins its first Cricket World Cup', 1983, 1], ['The first T20 international is played', 2005, 1], ['India wins the first T20 World Cup', 2007, 1],
    ['The first IPL season is played', 2008, 1], ['India wins the 2011 Cricket World Cup', 2011, 1], ['India wins the 2013 Champions Trophy', 2013, 1],
    ['The first day-night Test is played', 2015, 1], ['India wins the T20 World Cup for the second time', 2024, 1],
    // football and other sport
    ['The Durand Cup is first played in India', 1888, 1], ['Mohun Bagan wins the IFA Shield against a British army team', 1911, 1],
    ['India’s first Olympic hockey gold', 1928, 1], ['The first FIFA World Cup is played', 1930, 1], ['India wins football gold at the first Asian Games', 1951, 1],
    ['Brazil wins its first FIFA World Cup', 1958, 1], ['The Premier League plays its first season', 1992, 1],
    ['India’s first individual Olympic gold', 2008, 1], ['The Indian Super League plays its first season', 2014, 1],
    ['Argentina wins its third FIFA World Cup', 2022, 1],
  ];

  // official sport rules: [thing, value, shown as]
  const SPORT = {
    longer: { q: 'Which is longer?', src: 'Official size in the sport’s rules.', items: [
      ['A cricket pitch, stumps to stumps', 20.12, '20.12 m'], ['A tennis court', 23.77, '23.77 m'], ['A badminton court', 13.4, '13.4 m'],
      ['A basketball court', 28, '28 m'], ['A volleyball court', 18, '18 m'], ['A football goal, post to post', 7.32, '7.32 m'],
      ['A hockey goal, post to post', 3.66, '3.66 m'], ['A table tennis table', 2.74, '2.74 m'], ['An Olympic swimming pool', 50, '50 m'],
      ['A men’s kabaddi court', 13, '13 m']] },
    higher: { q: 'Which is higher off the ground?', src: 'Official height in the sport’s rules.', items: [
      ['A basketball hoop', 3.05, '3.05 m'], ['A football goal', 2.44, '2.44 m'], ['A hockey goal', 2.14, '2.14 m'],
      ['A men’s volleyball net', 2.43, '2.43 m'], ['A badminton net, in the middle', 1.524, '1.52 m'], ['A tennis net, in the middle', 0.914, '0.91 m'],
      ['Cricket stumps', 0.711, '0.71 m'], ['A table tennis net', 0.1525, '15.25 cm']] },
    heavier: { q: 'Which is heavier?', src: 'Official weight in the sport’s rules.', items: [
      ['A cricket ball', 160, 'about 160 g'], ['A football', 430, 'about 430 g'], ['A tennis ball', 58, 'about 58 g'],
      ['A shuttlecock', 5.1, 'about 5 g'], ['A basketball', 600, 'about 600 g'], ['A volleyball', 270, 'about 270 g'],
      ['A table tennis ball', 2.7, '2.7 g']] },
  };
  // heights in metres, compared only within a group
  const TALL = [
    { q: 'Which is taller?', src: 'Height to the top, as commonly listed.', items: [
      ['Burj Khalifa', 828], ['Petronas Towers', 452], ['Eiffel Tower', 330], ['Statue of Unity (the statue)', 182],
      ['Statue of Liberty, with its base', 93], ['Qutub Minar', 73], ['Leaning Tower of Pisa', 56], ['India Gate', 42], ['Gateway of India', 26]] },
    { q: 'Which mountain is higher?', src: 'Height above sea level.', items: [
      ['Mount Everest', 8849], ['Kangchenjunga', 8586], ['Nanda Devi', 7816], ['Kilimanjaro', 5895], ['Mont Blanc', 4806], ['Mount Fuji', 3776]] },
  ];
  const RIVERS = [['The Nile', 6650], ['The Amazon', 6400], ['The Mississippi', 3730], ['The Danube', 2850], ['The Ganga', 2525],
    ['The Godavari', 1465], ['The Yamuna', 1376], ['The Narmada', 1312], ['The Kaveri', 800], ['The Thames', 346]];
  // WHO, Global Solar UV Index: share of UV a surface reflects back
  const UVREF = [['Fresh snow', 80, 'up to 80%'], ['Sea foam', 25, 'about 25%'], ['Dry beach sand', 15, 'about 15%'], ['Grass, soil or water', 9, 'under 10%']];

  // ---------------------------------------------------------------- sun and map maths
  const rad = (d) => d * Math.PI / 180, deg = (r) => r * 180 / Math.PI;
  const km = (a, b) => { const dl = rad(b[1] - a[1]), dn = rad(b[2] - a[2]); const h = Math.sin(dl / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dn / 2) ** 2; return 2 * 6371 * Math.asin(Math.sqrt(h)); };
  const ist = new Date(Date.now() + 330 * 60000);
  const DOY = Math.floor((Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - Date.UTC(ist.getUTCFullYear(), 0, 1)) / 86400000) + 1;
  const G = 2 * Math.PI / 365 * (DOY - 1 + (1 - 12) / 24);              // NOAA fractional year at ~1:00 UTC (6:30 AM IST)
  const EQT = 229.18 * (0.000075 + 0.001868 * Math.cos(G) - 0.032077 * Math.sin(G) - 0.014615 * Math.cos(2 * G) - 0.040849 * Math.sin(2 * G));
  const DECL = 0.006918 - 0.399912 * Math.cos(G) + 0.070257 * Math.sin(G) - 0.006758 * Math.cos(2 * G) + 0.000907 * Math.sin(2 * G) - 0.002697 * Math.cos(3 * G) + 0.00148 * Math.sin(3 * G);
  // NOAA: sunrise/sunset in IST minutes after midnight, day length in minutes (upper limb + refraction, 90.833°)
  function sun(c) {
    const lat = rad(c[1]);
    const ha = deg(Math.acos(Math.cos(rad(90.833)) / (Math.cos(lat) * Math.cos(DECL)) - Math.tan(lat) * Math.tan(DECL)));
    return { rise: 720 - 4 * (c[2] + ha) - EQT + 330, set: 720 - 4 * (c[2] - ha) - EQT + 330, day: 8 * ha };
  }
  const clock = (m) => { m = Math.round(m); const h = Math.floor(m / 60), mm = m % 60; return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
  const hrs = (m) => { m = Math.round(m); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
  const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const two = (arr) => { const a = pickOne(arr), b = pickOne(arr); return a === b ? null : [a, b]; };

  // ---------------------------------------------------------------- rounds
  let streak = 0, used = new Set(), recent = [];
  const level = () => (streak < 3 ? 0 : streak < 7 ? 1 : 2);
  const CATS = [['sunrise', 9], ['sunset', 8], ['daylight', 6], ['first', 18], ['sportfirst', 10], ['sport', 14], ['tall', 9], ['river', 6],
    ['uv', 4], ['people', 6], ['area', 5], ['far', 6], ['height', 3]];
  const LABEL = { sunrise: 'Sun today', sunset: 'Sun today', daylight: 'Sun today', first: 'Which came first', sportfirst: 'Cricket & football',
    sport: 'Sport', tall: 'Taller', river: 'Rivers', uv: 'UV', people: 'States', area: 'States', far: 'The map', height: 'The map' };
  const total = CATS.reduce((s, c) => s + c[1], 0);
  const drawCat = () => { let r = Math.random() * total; for (const [c, w] of CATS) { if ((r -= w) < 0) return c; } return 'first'; };
  const group = (c) => (c.startsWith('sun') || c === 'daylight' ? 'sun' : c === 'people' || c === 'area' ? 'states' : c);

  function makeRound() {
    for (let tries = 0; tries < 800; tries++) {
      const cat = drawCat();
      if (recent.includes(group(cat))) continue;                            // no topic twice in three rounds
      const q = build(cat);
      if (!q || used.has(q.key)) continue;
      used.add(q.key); recent = [...recent, group(cat)].slice(-2); q.label = LABEL[cat]; return q;
    }
    used = new Set(); recent = []; return makeRound();
  }

  // a "which is more" round from a list of [name, value, shown?]; thresholds = minimum ratio by level
  function more(list, text, src, th, maxR, opts = {}) {
    const p = two(list); if (!p) return null; const [a, b] = p;
    const r = Math.max(a[1], b[1]) / Math.min(a[1], b[1]);
    if (r < th[level()] || r > maxR) return null;
    const show = opts.show || ((x) => x[2] || fmt(x[1]));
    return { key: [a[0], b[0]].sort().join('|'), a: a[0], b: b[0], long: opts.long, text, src, right: a[1] > b[1] ? 0 : 1, va: show(a), vb: show(b), fact: opts.fact || '' };
  }

  function build(cat) {
    const L = level();
    if (cat === 'sunrise' || cat === 'sunset' || cat === 'daylight') {
      const p = two(C); if (!p) return null; const [a, b] = p;
      const sa = sun(a), sb = sun(b), key = [a[0], b[0]].sort().join('|') + cat;
      if (cat === 'daylight') {
        if (Math.abs(sa.day - sb.day) < [14, 9, 6][L]) return null;
        return { key, a: a[0], b: b[0], text: 'Which city gets more daylight today?', right: sa.day > sb.day ? 0 : 1,
          va: hrs(sa.day), vb: hrs(sb.day), src: 'Sunrise to sunset for today’s date.', fact: 'More daylight means more hours of UV on your face, neck and arms.' };
      }
      const rise = cat === 'sunrise', va = rise ? sa.rise : sa.set, vb = rise ? sb.rise : sb.set;
      if (Math.abs(va - vb) < [9, 6, 5][L]) return null;
      const right = rise ? (va < vb ? 0 : 1) : (va > vb ? 0 : 1);
      const gut = rise ? (a[2] > b[2] ? 0 : 1) : (a[2] < b[2] ? 0 : 1);       // east rises first, west sets later
      if (gut === right && Math.random() < 0.9) return null;                // prefer pairs where the gut is wrong (~half of sun rounds)
      return { key, a: a[0], b: b[0], text: rise ? 'Where does the sun rise first today?' : 'Where does the sun set later today?', right,
        va: clock(va), vb: clock(vb), src: `${rise ? 'Sunrise' : 'Sunset'} in IST for today’s date.`,
        fact: gut === right ? '' : 'Not always the eastern city: how far north or south a city is moves its sunrise and sunset too, and that changes with the season.' };
    }
    if (cat === 'first' || cat === 'sportfirst') {
      const pool = EVENTS.filter((e) => (cat === 'sportfirst') === !!e[2]);
      const p = two(pool); if (!p) return null; const [a, b] = p;
      const gap = Math.abs(a[1] - b[1]); if (gap < [20, 8, 3][L] || gap > [300, 100, 50][L]) return null;
      return { key: [a[0], b[0]].sort().join('|'), a: a[0], b: b[0], long: true, text: 'Which came first?', right: a[1] < b[1] ? 0 : 1,
        va: String(a[1]), vb: String(b[1]), src: 'The year it happened.',
        fact: a[0].includes('Women’s Cricket') || b[0].includes('Women’s Cricket') ? 'The women’s Cricket World Cup started two years before the men’s.' : '' };
    }
    if (cat === 'sport') {
      const s = SPORT[pickOne(Object.keys(SPORT))];
      return more(s.items, s.q, s.src, [1.5, 1.25, 1.12], 6, { long: true });
    }
    if (cat === 'tall') {
      const g = pickOne(TALL);
      return more(g.items, g.q, g.src, [1.4, 1.2, 1.08], 5, { show: (x) => `${fmt(x[1])} m` });
    }
    if (cat === 'river') return more(RIVERS, 'Which river is longer?', 'Length as commonly listed; figures vary a little by source.', [1.4, 1.2, 1.12], 5, { show: (x) => `${fmt(x[1])} km` });
    if (cat === 'uv') return more(UVREF, 'Which bounces more UV back up at you?', 'WHO, Global Solar UV Index.', [1.5, 1.5, 1.5], 10,
      { fact: 'Reflected UV reaches the parts of your face a cap doesn’t cover.' });
    if (cat === 'people' || cat === 'area') {
      const i = cat === 'people' ? 1 : 2;
      const list = STATES.map((s) => [s[0], s[i]]);
      return more(list, cat === 'people' ? 'Which state had more people in the 2011 Census?' : 'Which state is bigger by area?',
        cat === 'people' ? 'Census of India, 2011.' : 'Area in square kilometres.', [1.6, 1.3, 1.15], 4,
        { show: (x) => (cat === 'people' ? `${x[1]} million` : `${fmt(x[1])} km²`) });
    }
    if (cat === 'far') {
      const base = BY[pickOne(HUBS)], p = two(C); if (!p) return null; const [a, b] = p;
      if (a === base || b === base) return null;
      const da = km(base, a), db = km(base, b), r = Math.max(da, db) / Math.min(da, db);
      if (Math.min(da, db) < 200 || r < [1.3, 1.18, 1.1][L] || r > 2.2) return null;
      const closer = Math.random() < 0.5;
      return { key: [base[0], a[0], b[0]].sort().join('|'), a: a[0], b: b[0],
        text: closer ? `Which is closer to ${base[0]}?` : `Which is farther from ${base[0]}?`, right: closer ? (da < db ? 0 : 1) : (da > db ? 0 : 1),
        va: `${fmt(Math.round(da / 10) * 10)} km`, vb: `${fmt(Math.round(db / 10) * 10)} km`, src: 'Straight-line distance between the cities.' };
    }
    // height above sea: hill with hill, plains with plains
    const hs = C.filter((c) => c[3] != null && c[3] >= 40), p = two(hs); if (!p) return null; const [a, b] = p;
    if ((a[3] >= 1000) !== (b[3] >= 1000)) return null;
    const r = Math.max(a[3], b[3]) / Math.min(a[3], b[3]); if (r < [1.5, 1.3, 1.18][L]) return null;
    return { key: [a[0], b[0]].sort().join('|') + 'h', a: a[0], b: b[0], text: 'Which city sits higher above the sea?', right: a[3] > b[3] ? 0 : 1,
      va: `${fmt(a[3])} m`, vb: `${fmt(b[3])} m`, src: 'Approximate height above sea level.',
      fact: a[3] >= 1000 ? 'Up in the hills the sun hits harder: UV rises about 10% for every 1,000 m you climb (WHO).' : '' };
  }

  // ---------------------------------------------------------------- screens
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
    root.append(h, el('p', 'note', 'Two choices, one tap. Cricket and football, today’s sun, UV, landmarks, rivers, the states and the map. It starts easy and gets harder. One wrong answer ends the streak.'));
    const best = store.get('zy-best'); if (best) root.append(el('p', 'note', `Your best so far: ${best} in a row.`));
    const a = el('div', 'g-actions'); a.append(btn('btn btn-sun', 'Start', () => (T.city() ? start() : T.pickCity(start)))); root.append(a);
  }

  function start() { streak = 0; used = new Set(); recent = []; T.event('zyada', 'start'); round(); }

  function round() {
    const q = makeRound();
    clear();
    root.append(top(`Streak ${streak} · ${q.label}`), el('p', 'g-q', q.text));
    const pair = el('div', 'zy-pair'), picks = [];
    [q.a, q.b].forEach((name, k) => {
      const b = btn('zy-pick' + (q.long || name.length > 16 ? ' long' : ''), null, () => answer(k)); b.append(el('b', null, name));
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
      else after.append(btn('btn btn-sun', 'See your streak', finish));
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
    const text = `I got ${streak} in a row on Zyada Ya Kam. Cricket, football, the sun, India: harder than it looks. Beat me: https://torquemen.com/play/zyada-ya-kam/`;
    const again = el('div', 'g-actions'); again.append(btn('btn btn-sun', 'Play again', start));
    root.append(again, T.shareRow('zyada', text));
    const bl = el('div', 'brandline');
    bl.append(el('p', 'note', 'TORQUE is skincare for men, made for the Indian day. Its first range, De-Tan, is launching soon.'));
    if (!T.joined()) bl.append(btn('btn btn-ghost', 'Get the launch offer on WhatsApp', () => T.gate('zyada', 'Get the launch offer', 'One WhatsApp the day TORQUE launches, with the launch offer.')));
    root.append(bl);
  }

  // test hook for the deck checks (no effect for players)
  if (/[?&]deckcheck=1/.test(location.search)) window.__zyDeck = { build, makeRound, sun, clock, C, setStreak: (s) => { streak = s; }, reset: () => { used = new Set(); recent = []; } };
  intro();
})();
