/* Scholar Run · رحلة المنحة
   A small one button runner. Plain JS, no dependencies. */
(() => {
  'use strict';

  // ---------------------------------------------------------------- setup
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const EMBED = params.get('embed') === '1';
  const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COARSE = window.matchMedia && matchMedia('(pointer: coarse)').matches;

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) { /* storage blocked */ } },
  };

  const stage = $('stage');
  const canvas = $('game');
  const ctx = canvas.getContext('2d');

  // world constants (virtual units, ground based)
  const VH = 270;
  const GROUND = 226;
  const STEP = 1 / 120;
  const U = 40;                 // world units per meter
  const G_UP = 1900, G_DOWN = 3000, JUMP_V = 600;
  const COYOTE = 0.08, BUFFER = 0.11;

  // journey (meters inside one lap)
  const LAP_M = 680;
  const FLIGHT_START = 360, FLIGHT_END = 425;
  const MILESTONES = [
    { m: 0, key: 'lv_ielts' },
    { m: 70, key: 'lv_ps' },
    { m: 150, key: 'lv_lor' },
    { m: 220, key: 'lv_papers' },
    { m: 290, key: 'lv_submit' },
    { m: 345, key: 'offer' },
    { m: FLIGHT_START, key: 'visa' },
    { m: FLIGHT_END, key: 'landed' },
    { m: 500, key: 'exams' },
    { m: 580, key: 'grad' },
    { m: LAP_M, key: 'lapEnd' },
  ];
  const CONTENT = window.SR_CONTENT;
  const LV = CONTENT.levels;
  const LV_ORDER = CONTENT.order;
  const SITE_DEFAULT = 'https://scholarships-site-drf.pages.dev';
  const SITE_HOSTS = ['scholarships-site-drf.pages.dev'];   // add the real domain here once it is booked
  const SITE = (() => {
    try {
      const u = new URL(params.get('site') || SITE_DEFAULT);
      if (u.protocol === 'https:' && SITE_HOSTS.indexOf(u.hostname) >= 0) return u.origin;
    } catch (e) { /* fall back */ }
    return SITE_DEFAULT;
  })();
  const AUTOSTART = params.get('autostart') === '1';

  // ---------------------------------------------------------------- text
  const T = {
    en: {
      docTitle: 'Scholar Run · رحلة المنحة',
      title: 'Scholar Run',
      tagline: 'Run from your first application to graduation day.',
      howto: 'Collect the right cards for each application paper, dodge the wrong ones, and jump or stay low to answer. Watch out for the paperwork piles!',
      lgDanger: 'Avoid', lgCoin: 'Coins', lgShield: 'Saves you once', lgCard: 'Right card', lgBad: 'Mistake', go: 'Go!',
      startCta: COARSE ? 'Tap to run' : 'Press Space or tap to run',
      bestShort: 'Best',
      bestLine: 'Your best: {n}',
      controlsDesk: 'Space or ↑ to jump · hold for a higher jump · P to pause · M for sound',
      controlsTouch: 'Tap to jump · hold for a higher jump',
      ielts: 'IELTS passed!', offer: 'Offer letter!', visa: 'Visa approved! Hold to fly higher',
      landed: 'Landed abroad!', exams: 'Exams passed!', grad: 'Graduated! 🎓', lapEnd: 'Next degree',
      home: 'Home',
      lap2: 'Round 2: Master’s', lap3: 'Round 3: PhD', lap4: 'Professor mode!',
      s_home: 'Home', s_ielts: 'IELTS', s_offer: 'Offer letter', s_visa: 'Visa', s_landed: 'Landing',
      s_exams: 'Exams', s_grad: 'Graduation', deg2: 'Master’s', deg3: 'PhD', deg4: 'Professor',
      nextShort: 'Next: {name} · {m} m', copyFail: 'Copy the link from the address bar',
      s_lv_ielts: 'IELTS', s_lv_ps: 'Personal statement', s_lv_lor: 'Recommendations', s_lv_papers: 'Documents', s_lv_submit: 'Submit',
      lvFirst: '{e} First paper: {name}', lvToast: '{e} Next paper: {name}', deadline: '⏰ Deadline · {m} m',
      offerLate: 'Late! The next round took you. Don’t be late again', jumpFor: 'Jump', stayFor: 'Stay low',
      correct: 'Right! +50 and a shield', correctNoShield: 'Right! +50', wrongAns: 'Not quite.', folderLbl: 'Your application',
      tipNext: 'Remember next time · {name}', readGuide: 'Read the full guide', guidesAll: 'All application guides',
      phew: 'Phew!', saved: 'Saved!', shield: 'Scholarship shield!', stayLow: 'Stay low!',
      stDist: 'meters', stCoins: 'coins', stReached: 'reached',
      newBest: 'New best!', shortOf: '{n} short of your best',
      again: 'Run again', share: 'Share', againHint: COARSE ? '' : 'or press Space',
      paused: 'Paused', resume: COARSE ? 'Tap to continue' : 'Press Space to continue',
      madeBy: 'A tiny game by Emonovo',
      shareText: 'I scored {n} in Scholar Run, reached {r} and completed {f} of 5 application papers. Can you beat me?',
      copied: 'Link copied!',
      switchLang: 'العربية', sound: 'Sound', pause: 'Pause',
      lines: [
        'So close! The next deadline is yours.',
        'Paperwork won this round. Not the next one.',
        'Every great scholar tripped once. Go again!',
        'Nice run! Your future self says: one more.',
        'Plot twist incoming. Run it back!',
      ],
    },
    ar: {
      docTitle: 'رحلة المنحة · Scholar Run',
      title: 'رحلة المنحة',
      tagline: 'اجري من أول ورقة تقديم لحد يوم التخرج',
      howto: 'لم الكروت الصح لكل ورقة في التقديم، وابعد عن الغلط، واقفز أو خليك تحت عشان تجاوب. وخلي بالك من كوم الورق!',
      lgDanger: 'ابعد عنه', lgCoin: 'عملات', lgShield: 'بيحميك مرة', lgCard: 'كارت صح', lgBad: 'غلطة', go: 'يلا!',
      startCta: COARSE ? 'المس الشاشة وابدأ' : 'دوس مسافة أو المس الشاشة',
      bestShort: 'أحسن نتيجة',
      bestLine: 'أحسن نتيجة ليك: {n}',
      controlsDesk: 'مسافة أو السهم لفوق للقفز · اضغط مطوّل للقفزة العالية · P للإيقاف · M للصوت',
      controlsTouch: 'المس الشاشة للقفز · اضغط مطوّل للقفزة العالية',
      ielts: 'عديت الآيلتس!', offer: 'جالك القبول!', visa: 'الفيزا اتوافقت! اضغط عشان تطير لفوق',
      landed: 'وصلت بلد الدراسة!', exams: 'عديت الامتحانات!', grad: 'اتخرجت! 🎓', lapEnd: 'الدرجة الجاية',
      home: 'البيت',
      lap2: 'الجولة التانية: الماجستير', lap3: 'الجولة التالتة: الدكتوراه', lap4: 'وضع البروفيسور!',
      s_home: 'البيت', s_ielts: 'الآيلتس', s_offer: 'القبول', s_visa: 'الفيزا', s_landed: 'الوصول',
      s_exams: 'الامتحانات', s_grad: 'التخرج', deg2: 'الماجستير', deg3: 'الدكتوراه', deg4: 'البروفيسور',
      nextShort: 'الجاي: {name} · {m} متر', copyFail: 'انسخ اللينك من شريط العنوان',
      s_lv_ielts: 'الآيلتس', s_lv_ps: 'خطاب الدافع', s_lv_lor: 'خطابات التوصية', s_lv_papers: 'المستندات', s_lv_submit: 'التقديم',
      lvFirst: '{e} أول ورقة: {name}', lvToast: '{e} الورقة الجاية: {name}', deadline: '⏰ الديدلاين · {m} متر',
      offerLate: 'اتأخرت! بس الدورة اللي بعدها قبلتك، متتأخرش تاني', jumpFor: 'اقفز', stayFor: 'خليك تحت',
      correct: 'صح! \u200E+50 ودرع حماية', correctNoShield: 'صح! \u200E+50', wrongAns: 'مش بالظبط.', folderLbl: 'ملف التقديم بتاعك',
      tipNext: 'افتكر المرة الجاية · {name}', readGuide: 'اقرا الدليل كامل', guidesAll: 'كل أدلة التقديم',
      phew: 'فلتت!', saved: 'الدرع نجّاك!', shield: 'درع المنحة!', stayLow: 'خليك تحت!',
      stDist: 'متر', stCoins: 'عملة', stReached: 'وصلت لحد',
      newBest: 'رقم قياسي جديد!', shortOf: 'فاضلك {n} وتكسر رقمك',
      again: 'جري تاني', share: 'شارك', againHint: COARSE ? '' : 'أو دوس مسافة',
      paused: 'استراحة', resume: COARSE ? 'المس الشاشة وكمل' : 'دوس مسافة وكمل',
      madeBy: 'لعبة صغيرة من Emonovo',
      shareText: 'جبت {n} نقطة في رحلة المنحة، ووصلت لمرحلة {r}، وكملت {f} من 5 ورق تقديم. تقدر تغلبني؟',
      copied: 'اتنسخ اللينك!',
      switchLang: 'English', sound: 'الصوت', pause: 'إيقاف',
      lines: [
        'قربت جدا! المرة الجاية بتاعتك',
        'الورق كسب الجولة دي بس، مش الجاية',
        'كل اللي نجحوا وقعوا مرة. قوم تاني!',
        'جري حلو! جرب كمان مرة',
        'الحكاية لسه بتبدأ. يلا تاني!',
      ],
    },
  };
  let lang = params.get('lang') || store.get('sr_lang', '') ||
    (((navigator.language || '').toLowerCase().startsWith('ar')) ? 'ar' : 'en');
  if (!T[lang]) lang = 'en';
  const t = (k, vars) => {
    let s = (T[lang][k] !== undefined ? T[lang][k] : T.en[k]);
    if (s === undefined) return k;
    if (vars) for (const v in vars) s = s.split('{' + v + '}').join(vars[v]);
    return s;
  };
  const fmt = (n) => Math.floor(n).toLocaleString('en-US');

  // ---------------------------------------------------------------- audio
  const audio = {
    ctx: null, master: null,
    muted: store.get('sr_muted', '0') === '1',
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try {
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = this.muted ? 0 : 0.5;
          this.master.connect(this.ctx.destination);
        } catch (e) { this.ctx = null; return; }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    },
    setMuted(m) {
      this.muted = m; store.set('sr_muted', m ? '1' : '0');
      if (this.master) this.master.gain.value = m ? 0 : 0.5;
    },
    tone(f1, f2, dur, type = 'square', vol = 0.12, delay = 0) {
      if (!this.ctx || this.muted) return;
      const c = this.ctx, t0 = c.currentTime + delay;
      const o = c.createOscillator(), g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f1, t0);
      if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(this.master);
      o.start(t0); o.stop(t0 + dur + 0.02);
    },
    noise(dur, vol = 0.2, freq = 900, delay = 0) {
      if (!this.ctx || this.muted) return;
      const c = this.ctx, t0 = c.currentTime + delay;
      const len = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const s = c.createBufferSource(); s.buffer = buf;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
      const g = c.createGain(); g.gain.value = vol;
      s.connect(f); f.connect(g); g.connect(this.master);
      s.start(t0);
    },
  };
  const sfx = {
    jump() { audio.tone(260, 520, 0.12, 'square', 0.07); },
    coin() { audio.tone(880, 880, 0.06, 'triangle', 0.12); audio.tone(1320, 1320, 0.09, 'triangle', 0.1, 0.05); },
    phew() { audio.tone(520, 900, 0.14, 'sine', 0.12); },
    shield() { [523, 659, 784, 1047].forEach((f, i) => audio.tone(f, f, 0.1, 'triangle', 0.1, i * 0.06)); },
    saved() { audio.noise(0.25, 0.25, 1600); audio.tone(700, 300, 0.25, 'triangle', 0.1); },
    hit() { audio.noise(0.35, 0.35, 500); audio.tone(220, 70, 0.4, 'sawtooth', 0.1); },
    milestone() { [392, 523, 659, 784].forEach((f, i) => audio.tone(f, f, 0.12, 'square', 0.06, i * 0.07)); },
    takeoff() { audio.noise(1.1, 0.12, 400); audio.tone(120, 420, 1.0, 'sawtooth', 0.04); },
    boom() { audio.noise(0.4, 0.08, 300); },
    land() { audio.noise(0.06, 0.08, 1200); },
    card() { audio.tone(660, 990, 0.09, 'sine', 0.14); audio.tone(1320, 1320, 0.12, 'sine', 0.09, 0.07); },
    decoy() { audio.tone(190, 120, 0.18, 'square', 0.08); audio.noise(0.12, 0.08, 300); },
    right() { [659, 784, 988].forEach((f, i) => audio.tone(f, f, 0.12, 'triangle', 0.1, i * 0.07)); },
    wrong() { audio.tone(300, 180, 0.3, 'triangle', 0.1); },
  };

  // ---------------------------------------------------------------- sprites
  const OUTLINE = '#141833';
  const PAL = {
    C: '#262a4f', Y: '#ffd23f', H: '#3a2418', S: '#e0a57a', E: '#141833', T: '#1fbfae', t: '#169c8e',
    B: '#ff9f43', b: '#d9772b', P: '#3b4a99', O: '#f5f5f5', W: '#ffffff', R: '#ff4d5e', D: '#232a52',
    L: '#e9edf7', G: '#ffd23f', g: '#e8a317', N: '#3d7bff', n: '#2a5bd1', X: '#ff4d5e', Q: '#c3c7e0',
  };
  function makeSprite(rows, outline = true) {
    const h = rows.length, w = Math.max(...rows.map((r) => r.length));
    const o = outline ? 1 : 0;
    const c = document.createElement('canvas');
    c.width = w + 2 * o; c.height = h + 2 * o;
    const g = c.getContext('2d');
    const filled = (x, y) => y >= 0 && y < h && x >= 0 && x < rows[y].length && rows[y][x] !== '.';
    if (outline) {
      g.fillStyle = OUTLINE;
      for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
        if (filled(x, y)) continue;
        if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) g.fillRect(x + o, y + o, 1, 1);
      }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < rows[y].length; x++) {
      const ch = rows[y][x];
      if (ch === '.') continue;
      g.fillStyle = PAL[ch] || '#f0f';
      g.fillRect(x + o, y + o, 1, 1);
    }
    return { c, w: c.width * 2, h: c.height * 2 };
  }
  const TOP = [
    '..CCCCCCCC..',
    '.CCCCCCCCCC.',
    '...CCCCCC.Y.',
    '..HHSSSSS.Y.',
    '..HSSSSES...',
    '...SSSSSS...',
    '....SSSS....',
    '..BBTTTTT...',
    '.BbBTtTTTS..',
    '.BbBTtTTT...',
    '.BBBTTTTT...',
    '..BBTTTTT...',
    '....PPPP....',
  ];
  const TOP_HIT = TOP.map((r, i) => (i === 4 ? '..HSSSSXS...' : r));
  const LEGS = {
    a: ['...PP..PP...', '..PP....PP..', '.OO......OO.'],
    b: ['....PPPP....', '.....PP.....', '.....OOO....'],
    c: ['....PP.PP...', '...PP...PP..', '..OO.....OO.'],
    j: ['...PPPPPP...', '...PP...PP..', '...OO...OO..'],
  };
  const SPR = {
    runA: makeSprite(TOP.concat(LEGS.a)),
    runB: makeSprite(TOP.concat(LEGS.b)),
    runC: makeSprite(TOP.concat(LEGS.c)),
    jump: makeSprite(TOP.concat(LEGS.j)),
    hit: makeSprite(TOP_HIT.concat(LEGS.j)),
    plane: makeSprite([
      'WW........................',
      'WWW.......................',
      'WWWW......................',
      '.WWWNNNNNNNNNNNNNNNNNN....',
      '..NNNNLNLNLNLNLNLNNNNNNN..',
      '..NNNNNNNNNNNNNNNNNNNNSNNN',
      '...nnnnnnnnWWWWWWnnnnnnnn.',
      '.........WWWWWW...........',
      '........WWWWW.............',
    ]),
    stack: makeSprite([
      'DDDDDDDDD.',
      'DLLLLLLLD.',
      'DDDDDDDDDD',
      '.DLLLLLLLD',
      'DDDDDDDDDD',
      'DRRRRRRRRD',
      'DDDDDDDDDD',
      'DLLLLLLLD.',
      'DDDDDDDDD.',
      '.DDDDDDDDD',
      '.DLLLLLLLD',
      'DDDDDDDDDD',
    ]),
    stackTall: makeSprite([
      '.DDDDDDDD.',
      '.DLLLLLLD.',
      'DDDDDDDDD.',
      'DLLLLLLLD.',
      'DDDDDDDDDD',
      '.DLLLLLLLD',
      'DDDDDDDDDD',
      'DRRRRRRRRD',
      'DDDDDDDDDD',
      'DLLLLLLLD.',
      'DDDDDDDDD.',
      '.DDDDDDDDD',
      '.DLLLLLLLD',
      'DDDDDDDDDD',
      'DRRRRRRRRD',
      'DDDDDDDDDD',
      'DLLLLLLLLD',
      'DDDDDDDDDD',
    ]),
    clock: makeSprite([
      '.RR......RR.',
      'RRRR....RRRR',
      '.RRDDDDDDRR.',
      '..DLLLLLLD..',
      '.DLLLLDLLLD.',
      '.DLLLLDLLLD.',
      '.DLLLLDDDLD.',
      '.DLLLLLLLLD.',
      '..DLLLLLLD..',
      '...DDDDDD...',
      '..DD....DD..',
      '.DD......DD.',
    ]),
    tape: makeSprite([
      'DD..................DD',
      'DDRRLLRRLLRRLLRRLLRRDD',
      'DDLLRRLLRRLLRRLLRRLLDD',
      'DD..................DD',
      'DDRRLLRRLLRRLLRRLLRRDD',
      'DDLLRRLLRRLLRRLLRRLLDD',
      'DD..................DD',
      'DDD................DDD',
    ]),
    paperPlane: makeSprite([
      '............LL',
      '..........LLLL',
      '......LLLLLLL.',
      'LLLLLLDDRRRL..',
      '...LLLLLLLLLL.',
      '..........LLLL',
      '............LL',
    ]),
    paperPlaneHigh: makeSprite([
      '.............RR',
      '...........RRRR',
      '.......RRRRRRR.',
      'RRRRRRRDDWWWR..',
      '...RRRRRRRRRRR.',
      '...........RRRR',
      '.............RR',
    ]),
    coin: makeSprite([
      '..GGG..',
      '.GgGGG.',
      'GGgGWGG',
      'GGgGGGG',
      'GGgGGGG',
      '.GgGGG.',
      '..GGG..',
    ]),
    shield: makeSprite([
      '..NNNNN..',
      '.NNYYYNN.',
      'NNNYYYNNN',
      'NYYYYYYYN',
      'NNYYYYYNN',
      'NNNYYYNNN',
      '.NNYNYNN.',
      '..NNNNN..',
      '...NNN...',
      '....N....',
    ]),
  };

  // 9x9 icons for application cards (white on the level color; grey on decoys)
  const ICON_ROWS = {
    headphones: ['..WWWWW..', '.W.....W.', 'W.......W', 'W.......W', 'WW.....WW', 'WWW...WWW', 'WWW...WWW', '.W.....W.'],
    book: ['WWWW.WWWW', 'W..W.W..W', 'WWWW.WWWW', 'W..W.W..W', 'WWWW.WWWW', 'W..WWW..W', 'WWWW.WWWW'],
    pen: ['.......WW', '......WWW', '.....WWW.', '....WWW..', '...WWW...', '..WWW....', '.WWW.....', '.WW......', 'W........'],
    bubble: ['.WWWWWWW.', 'WWWWWWWWW', 'WW.W.W.WW', 'WWWWWWWWW', '.WWWWWWW.', '..WW.....', '.WW......', '.W.......'],
    heart: ['.WW...WW.', 'WWWW.WWWW', 'WWWWWWWWW', 'WWWWWWWWW', '.WWWWWWW.', '..WWWWW..', '...WWW...', '....W....'],
    flag: ['W........', 'WWWWWWW..', 'WWWWWWWW.', 'WWWWWWW..', 'WWWWWW...', 'W........', 'W........', 'W........'],
    key: ['.WWW.....', 'W...W....', 'W...WWWWW', 'W...W.W.W', '.WWW..W.W'],
    person: ['...WWW...', '..WWWWW..', '..WWWWW..', '...WWW...', '.........', '.WWWWWWW.', 'WWWWWWWWW', 'WWWWWWWWW'],
    clock: ['..WWWWW..', '.W..W..W.', 'W...W...W', 'W...W...W', 'W...WWW.W', 'W.......W', '.W.....W.', '..WWWWW..'],
    envelope: ['WWWWWWWWW', 'WW.....WW', 'W.W...W.W', 'W..W.W..W', 'W...W...W', 'W.......W', 'WWWWWWWWW'],
    doc: ['.WWWWW...', '.W...WW..', '.W.WW.WW.', '.W.....W.', '.W.WWW.W.', '.W.....W.', '.W.WWW.W.', '.WWWWWWW.'],
    check: ['.WWWWWWW.', '.W.....W.', '.W....WW.', '.W...W.W.', '.WW.W..W.', '.W.W...W.', '.W.....W.', '.WWWWWWW.'],
    passport: ['.WWWWWWW.', '.W.....W.', '.W.WWW.W.', '.W.W.W.W.', '.W.WWW.W.', '.W.....W.', '.W.WWW.W.', '.WWWWWWW.'],
    copy: ['WWWWW....', 'W...W....', 'W.WWWWWW.', 'W.W....W.', 'WWW....W.', '..W....W.', '..W....W.', '..WWWWWW.'],
    crown: ['W...W...W', 'WW.WWW.WW', 'WWWWWWWWW', 'WWWWWWWWW', 'WWWWWWWWW', '.........', 'WWWWWWWWW'],
    question: ['..WWWWW..', '.WW...WW.', '.....WW..', '....WW...', '...WW....', '...WW....', '.........', '...WW....'],
  };
  const ICONS = {}, ICONS_DIM = {};
  for (const k in ICON_ROWS) {
    ICONS[k] = makeSprite(ICON_ROWS[k], false);
    ICONS_DIM[k] = makeSprite(ICON_ROWS[k].map((r) => r.replace(/W/g, 'Q')), false);
  }

  // obstacle kinds. fs = own flying speed toward the player
  const KINDS = {
    small: { spr: 'stack', fs: 0, inset: 4 },
    tall: { spr: 'stackTall', fs: 0, inset: 4 },
    clock: { spr: 'clock', fs: 0, inset: 4 },
    tape: { spr: 'tape', fs: 0, inset: 4 },
    flyMid: { spr: 'paperPlane', fs: 70, inset: 4, bottom: GROUND - 12 },
    flyHigh: { spr: 'paperPlaneHigh', fs: 60, inset: 3, bottom: GROUND - 48 },
  };

  // ---------------------------------------------------------------- helpers
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, k) => a + (b - a) * k;
  const rand = (a, b) => a + Math.random() * (b - a);
  const rnd = (i, salt) => { const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------------------------------------------------------------- view
  let VW = 480, viewH = VH, offY = 0, scale = 2, narrow = 1, PLAYER_SX = 64;
  let gradCache = {};
  function fit() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    let sc = h / VH;
    let vw = w / sc;
    if (vw < 300) { vw = 300; sc = w / vw; }
    VW = vw; viewH = h / sc; offY = viewH - VH; scale = sc * dpr;
    narrow = clamp(VW / 480, 0.72, 1);
    PLAYER_SX = VW < 420 ? 40 : 64;
    gradCache = {};
  }

  // ---------------------------------------------------------------- state
  let state = 'ready';
  let simTime = 0;
  let dist, prevDist, speed, runTime;
  let py, prevPy, vy, onGround, coyote, jumpBuf, jumpAge, cutDone, squash;
  let mode, lap, msIdx, lastReachedKey;
  let lvState, itemPlan, gates, timeScale = 1, tsTarget = 1, curLvl, bonus, lastWrongLvl, diedLvl, runPapers, prevFolder;
  let coins, phews, hasShield, invulnT;
  let obstacles, pickups, particles, floats, fireworks;
  let nextSpawnX, prevEnd, pendingKind, nextShieldM, shownStayLow;
  let stageKey, prevStageKey, stageFade;
  let pausedAt = 0;
  let shakeT = 0, shakeMag = 0, dyingT = 0, overAt = 0, fireworkT = 0, runAnim = 0, hitRot = 0;
  let best = parseInt(store.get('sr_best', '0'), 10) || 0;
  const input = { down: false };

  function reset() {
    dist = prevDist = 0; speed = 270; runTime = 0;
    py = prevPy = GROUND; vy = 0; onGround = true; coyote = 0; jumpBuf = 0; jumpAge = 0; cutDone = true; squash = 0;
    mode = 'run'; lap = 0; msIdx = 0; lastReachedKey = 'home';
    lvState = newFolder(); itemPlan = buildPlan(0); gates = buildGates(0); timeScale = tsTarget = 1;
    curLvl = null; bonus = 0; lastWrongLvl = null; diedLvl = null; runPapers = 0; prevFolder = null; readT = 0; readScale = 1; hideQuiz(true); clearToasts();
    coins = 0; phews = 0; hasShield = false; invulnT = 0;
    obstacles = []; pickups = []; particles = []; floats = []; fireworks = [];
    nextSpawnX = 0; prevEnd = 0; pendingKind = 'small'; nextShieldM = rand(95, 140); shownStayLow = 0;
    stageKey = 'home'; prevStageKey = null; stageFade = 1;
    hitRot = 0; dyingT = 0;
  }

  const score = () => Math.floor(dist / U) + coins * 5 + phews * 10 + bonus;
  const meters = () => dist / U;
  const lapMeters = () => meters() - lap * LAP_M;
  const difficulty = () => clamp(runTime / 75 + lap * 0.25, 0, 1);

  // ---------------------------------------------------------------- application levels
  function newFolder() {
    const f = {};
    for (const k of LV_ORDER) f[k] = { got: new Set(), bad: 0, gate: 0, stamp: null };
    return f;
  }
  function lvTotal(k) { return LV[k].need || LV[k].cards.length; }
  function buildPlan(l) {
    const base = l * LAP_M, out = [];
    for (const k of LV_ORDER) {
      const d = LV[k];
      const s0 = d.range[0] + (k === 'ielts' && l === 0 ? 8 : 5);
      const s1 = (d.gate ? d.gate - 14 : d.range[1] - 6);
      const items = d.cards.map((c) => ({ kind: 'card', def: c }));
      d.decoys.forEach((c, i) => items.splice(Math.min(items.length, 2 + i), 0, { kind: 'decoy', def: c }));
      items.forEach((it, i) => {
        it.lvl = k; it.lapBase = base;
        it.m = base + s0 + (s1 - s0) * (i + 0.5) / items.length;
        it.y = it.kind === 'card' ? (i % 2 ? GROUND - 22 : GROUND - 58) : (i % 2 ? GROUND - 64 : GROUND - 22);
        out.push(it);
      });
    }
    return out;
  }
  function buildGates(l) {
    const out = [];
    for (const k of LV_ORDER) if (LV[k].gate && LV[k].questions) out.push({ lvl: k, m: l * LAP_M + LV[k].gate, x: (l * LAP_M + LV[k].gate) * U, active: false, done: false });
    return out;
  }
  function stampLevel(k) {
    const st = lvState[k];
    if (!st || st.stamp) return;
    const total = lvTotal(k), got = Math.min(st.got.size, total);
    if (got >= total && st.bad === 0 && st.gate !== -1) { st.stamp = 'gold'; bonus += 30; }
    else if (got > 0 && got >= Math.ceil(total / 2) && st.bad <= 1) st.stamp = 'silver';
    else st.stamp = 'weak';
    if (st.stamp !== 'weak') runPapers++;
    updateFolder(k);
  }
  const papersDone = () => LV_ORDER.filter((k) => lvState[k].stamp === 'gold' || lvState[k].stamp === 'silver').length;

  // question rotation, remembered between runs
  let qStats = {};
  try { qStats = JSON.parse(store.get('sr_qs', '{}')) || {}; } catch (e) { qStats = {}; }
  function pickQuestion(k) {
    const pool = LV[k].questions || [];
    if (!pool.length) return null;
    const last = qStats['_last_' + k];
    const asked = (q) => (qStats[q.id] ? qStats[q.id].r + qStats[q.id].w : 0);
    const cand = pool.length > 1 ? pool.filter((q) => q.id !== last) : pool;
    const unseen = cand.filter((q) => !qStats[q.id]);
    const missed = cand.filter((q) => qStats[q.id] && qStats[q.id].w > qStats[q.id].r);
    let from = unseen.length ? unseen : missed.length ? missed : null;
    if (!from) { const lo = Math.min(...cand.map(asked)); from = cand.filter((q) => asked(q) === lo); }
    const q = from[(Math.random() * from.length) | 0];
    qStats['_last_' + k] = q.id;
    store.set('sr_qs', JSON.stringify(qStats));
    // the right answer is not always in the same place
    if (Math.random() < 0.5) return Object.assign({}, q, { hi: q.lo, lo: q.hi, ok: q.ok === 'hi' ? 'lo' : 'hi' });
    return q;
  }
  function recordQ(q, ok) {
    const st = qStats[q.id] || { r: 0, w: 0 };
    if (ok) st.r++; else st.w++;
    qStats[q.id] = st;
    store.set('sr_qs', JSON.stringify(qStats));
  }

  // ---------------------------------------------------------------- gates (answer by jumping or staying low)
  let quizTimer = 0, activeGate = null;
  // slow the game down while there is text on screen, long enough to read it
  let readT = 0, readScale = 1;
  const readTime = (txt) => clamp(1.3 + String(txt || '').length * 0.055, 1.6, 4.8);
  function slowForReading(sec, scale) {
    if (state !== 'running') return;
    readScale = readT > 0 ? Math.min(readScale, scale) : scale;
    readT = Math.max(readT, sec);
  }
  function showQuiz(g) {
    const q = g.q;
    $('quizQ').textContent = q.q[lang] || q.q.en;
    $('quizHi').textContent = q.hi[lang] || q.hi.en;
    $('quizLo').textContent = q.lo[lang] || q.lo.en;
    $('quizRes').textContent = '';
    const oh = document.querySelector('.opt.hi'); if (oh) oh.classList.toggle('picked', !!g.jumped);
    const el = $('quiz');
    el.className = 'quiz';
    el.style.setProperty('--lv', LV[g.lvl].color);
    stage.classList.add('quizzing', 'asking');
    $('toast').style.top = '';
    clearTimeout(quizTimer);
  }
  function hideQuiz(now) {
    clearTimeout(quizTimer);
    const el = $('quiz');
    if (!el) return;
    const done = () => { el.className = 'quiz hidden'; stage.classList.remove('quizzing', 'asking'); const tEl = $('toast'); if (tEl) tEl.style.top = ''; };
    if (now) { done(); return; }
    quizTimer = setTimeout(done, (arguments[1] || 2.6) * 1000);
  }
  function updateGates() {
    const g = gates.find((x) => !x.done);
    if (!g || mode !== 'run') return;
    const ahead = g.x - (dist + 14);
    if (!g.q && ahead < VW + 90) {
      g.q = pickQuestion(g.lvl);
      if (!g.q) { g.done = true; return; }
    }
    if (g.q && !g.active && ahead < 300 * Math.max(0.85, narrow)) {
      g.active = true; activeGate = g;
      tsTarget = clamp(ahead / (speed * 2.6), 0.16, 0.38);
      showQuiz(g);
    }
    if (g.active && ahead <= 0) {
      const choice = (g.jumped || (GROUND - py) > 40) ? 'hi' : 'lo';
      const ok = choice === g.q.ok;
      g.done = true; g.active = false; g.choice = choice; g.ok = ok; tsTarget = 1;
      activeGate = null;
      recordQ(g.q, ok);
      const st = lvState[g.lvl];
      const el = $('quiz');
      if (ok) {
        st.gate = 1; bonus += 50;
        const gaveShield = !hasShield; hasShield = true;
        sfx.right();
        burst(dist + 14, py - 30, 24, ['#3ad07a', '#ffd23f', '#ffffff'], 140, 120, 3, 0.7);
        floatText(dist + 14, py - 50, '+50', '#3ad07a');
        el.className = 'quiz done ok';
        $('quizRes').textContent = '✓ ' + (gaveShield ? t('correct') : t('correctNoShield')) + (lang === 'ar' ? ' · ' : '. ') + (g.q.why[lang] || g.q.why.en);
      } else {
        st.gate = -1; lastWrongLvl = g.lvl;
        sfx.wrong(); shake(3, 0.2);
        el.className = 'quiz done bad';
        $('quizRes').textContent = '✗ ' + t('wrongAns') + ' ' + (g.q.why[lang] || g.q.why.en);
      }
      updateFolder(g.lvl);
      // while the result is shown the lane is busy again: put toasts right under the result card
      stage.classList.remove('asking');
      $('toast').style.top = (el.offsetTop + el.offsetHeight + 8) + 'px';
      const showFor = clamp(1.7 + $('quizRes').textContent.length * 0.055, 2.8, 6.5);
      slowForReading(showFor, 0.4);
      hideQuiz(false, showFor);
    }
  }

  function setStage(k) {
    if (k === stageKey) return;
    prevStageKey = stageKey; stageKey = k; stageFade = 0;
  }

  // ---------------------------------------------------------------- spawning
  function inNoSpawn(x) {
    const m = x / U;
    const lm = m - Math.floor(m / LAP_M) * LAP_M;
    if (lm > FLIGHT_START - 3 && lm < FLIGHT_END + 14) return true;
    return !!gateZone(x);
  }
  function gateZone(x) {
    const m = x / U;
    for (const g of gates) if (!g.done && m > g.m - 10 && m < g.m + 10) return g;
    return null;
  }
  function addCoin(x, y) { pickups.push({ type: 'coin', x, y, taken: false }); }

  function pickKind(d) {
    const opts = [['small', 3], ['clock', 2]];
    if (d > 0.08) opts.push(['tape', 2]);
    if (d > 0.14) opts.push(['tall', 2]);
    if (d > 0.2) opts.push(['flyMid', 1.6]);
    if (d > 0.26) opts.push(['flyHigh', 1.6]);
    if (d > 0.35) opts.push(['double', 1.4]);
    let sum = 0; for (const o of opts) sum += o[1];
    let r = Math.random() * sum;
    for (const o of opts) { r -= o[1]; if (r <= 0) return o[0]; }
    return 'small';
  }

  function placeObstacle(kind, x) {
    if (kind === 'double') {
      const a = placeObstacle('small', x);
      const b = placeObstacle('small', x + 20);
      return { x, w: b.x + b.w - x, ground: true, top: Math.min(a.y, b.y) };
    }
    const k = KINDS[kind];
    const s = SPR[k.spr];
    const bottom = k.bottom || GROUND;
    const o = { kind, x, y: bottom - s.h + 2, w: s.w, h: s.h, spr: s, fs: k.fs, inset: k.inset, minGap: Infinity, passed: false, dead: false };
    if (kind === 'flyHigh' && shownStayLow < 3) { o.label = true; shownStayLow++; }
    obstacles.push(o);
    return { x, w: s.w, y: o.y, ground: !k.fs, top: o.y };
  }

  // Obstacles are planned in "meeting" coordinates: the world x where the player
  // reaches them. Flyers move toward the player, so they spawn further out.
  function spawnAhead() {
    let guard = 0;
    while (nextSpawnX < dist + VW + 120 && guard++ < 20) {
      // application cards and decoys get their own slot in the obstacle sequence,
      // with room to land before it and room to react after it
      if (itemPlan.length && itemPlan[0].m * U <= nextSpawnX) {
        const it = itemPlan.shift();
        const x = Math.max(it.m * U, prevEnd + speed * 0.62);
        if (!inNoSpawn(x) && x / U < it.lapBase + LV[it.lvl].range[1] - 1) {
          pickups.push({ type: it.kind, lvl: it.lvl, def: it.def, x, y: it.y, taken: false });
          prevEnd = x + 14;
          nextSpawnX = Math.max(nextSpawnX, x + speed * 0.78);
        }
        continue;
      }
      const gz = gateZone(nextSpawnX) || gateZone(nextSpawnX + 60);
      if (gz) { nextSpawnX = prevEnd = Math.max(nextSpawnX, (gz.m + 10) * U + 1); continue; }
      if (inNoSpawn(nextSpawnX) || inNoSpawn(nextSpawnX + 60)) {
        const m = nextSpawnX / U;
        let base = Math.floor(m / LAP_M) * LAP_M;
        if (m - base > FLIGHT_END + 14) base += LAP_M;
        const x0 = (base + FLIGHT_START + 9) * U, x1 = (base + FLIGHT_END - 12) * U;
        for (let x = x0, i = 0; x < x1; x += 34, i++) addCoin(x, 120 + Math.sin(i * 0.33) * 58);
        nextSpawnX = prevEnd = (base + FLIGHT_END + 14) * U + 1;
        continue;
      }
      const d = difficulty();
      const kind = pendingKind;
      const fsCur = (kind === 'flyMid' || kind === 'flyHigh') ? KINDS[kind].fs : 0;
      const meet = nextSpawnX;
      const spawnX = fsCur ? dist + (speed + fsCur) * Math.max(0, meet - dist) / speed : meet;
      const info = placeObstacle(kind, spawnX);
      const endMeet = meet + info.w;
      const next = pickKind(d);
      const tutorial = lap === 0 && meet / U < 72;
      const tGap = tutorial ? rand(1.05, 1.9) : rand(0.86, Math.max(1.15, lerp(1.95, 1.15, d)));
      const gap = speed * tGap;
      const placed = itemPlan.length > 0 && itemPlan[0].m * U <= endMeet + gap;
      if (placed) { /* an application card takes the next slot, keep this gap clean */ }
      else if (info.ground && Math.random() < 0.5) {
        const cx = meet + info.w / 2;
        for (let i = -2; i <= 2; i++) addCoin(cx + i * 22, info.top - 18 - (4 - i * i) * 9);
      } else if (kind !== 'flyHigh' && next !== 'flyHigh' && tGap > 1.25 && Math.random() < 0.6) {
        const start = endMeet + gap * 0.3;
        for (let i = 0; i < 4; i++) addCoin(start + i * 22, GROUND - 16);
      }
      if (!placed && !hasShield && meters() + VW / U > nextShieldM && tGap > 1.05 && kind !== 'flyHigh' && next !== 'flyHigh' && next !== 'flyMid') {
        pickups.push({ type: 'shield', x: endMeet + gap * 0.5, y: GROUND - 62, taken: false });
        nextShieldM = meters() + rand(230, 330);
      }
      prevEnd = endMeet;
      nextSpawnX = endMeet + gap;
      pendingKind = next;
    }
  }

  function compact(arr, keep) {
    let j = 0;
    for (let i = 0; i < arr.length; i++) if (keep(arr[i])) arr[j++] = arr[i];
    arr.length = j;
  }

  // ---------------------------------------------------------------- effects
  function burst(x, y, n, colors, spd = 120, grav = 300, size = 2, life = 0.6, screen = false) {
    if (REDUCED) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = spd * (0.4 + Math.random() * 0.8);
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: grav, life: life * (0.6 + Math.random() * 0.6), max: life, c: colors[(Math.random() * colors.length) | 0], s: size, screen });
    }
  }
  function dust(x) {
    for (let i = 0; i < (REDUCED ? 2 : 6); i++) particles.push({ x: x + rand(-6, 6), y: GROUND - 1, vx: rand(-90, -20), vy: rand(-60, -10), g: 200, life: rand(0.25, 0.45), max: 0.45, c: 'rgba(255,255,255,0.7)', s: 2 });
  }
  function floatText(x, y, text, color) { floats.push({ x, y, text, color, life: 0.9, max: 0.9 }); }
  function shake(mag, time) { if (REDUCED) return; shakeMag = mag; shakeT = time; }

  const toastQ = [];
  let toastBusy = false, toastTimer = 0;
  function toast(text, cls) {
    if (cls === true) cls = 'blue';
    toastQ.push([text, cls || '']);
    while (toastQ.length > 3) toastQ.shift();
    if (!toastBusy) nextToast();
  }
  function nextToast() {
    const it = toastQ.shift();
    const el = $('toast');
    if (!it) { toastBusy = false; return; }
    toastBusy = true;
    el.textContent = it[0];
    el.className = 'toast ' + it[1];
    void el.offsetWidth;
    el.classList.add('show');
    const dur = readTime(it[0]);
    if (it[0].length > 14) slowForReading(dur, it[1] === 'red' ? 0.4 : 0.7);
    toastTimer = setTimeout(() => {
      el.classList.remove('show');
      toastTimer = setTimeout(nextToast, 230);
    }, dur * 1000);
  }
  function clearToasts() {
    toastQ.length = 0; clearTimeout(toastTimer); toastBusy = false;
    const el = $('toast'); if (el) el.classList.remove('show');
  }
  let chipTimer = 0;
  function chip(text, color) {
    const el = $('chip');
    el.textContent = text; el.style.color = color || '';
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(chipTimer); chipTimer = setTimeout(() => el.classList.remove('show'), 1300);
  }

  // ---------------------------------------------------------------- milestones
  function lapName(l) { return l === 1 ? t('lap2') : l === 2 ? t('lap3') : t('lap4'); }
  function degName(l) { return l === 1 ? t('deg2') : l === 2 ? t('deg3') : t('deg4'); }
  function triggerMilestone(ms) {
    switch (ms.key) {
      case 'visa':
        mode = 'flight'; vy = -200; onGround = false; jumpBuf = 0;
        setStage('sky'); sfx.takeoff(); toast(t('visa'), true);
        burst(dist + 10, GROUND - 10, 16, ['#ffffff', '#dfe8ff'], 90, 50, 3, 0.6);
        break;
      case 'landed':
        setStage('abroad'); sfx.milestone(); toast(t('landed'));
        break;
      case 'grad':
        setStage('grad'); sfx.milestone(); toast(t('grad')); fireworkT = 0;
        itemPlan = itemPlan.concat(buildPlan(lap + 1)); gates = gates.filter((g) => !g.done).concat(buildGates(lap + 1));
        break;
      case 'lapEnd':
        break;
      case 'offer':
        stampLevel('submit'); curLvl = null; updateFolder();
        sfx.milestone();
        toast(lvState.submit.got.size ? t('offer') : t('offerLate'), lvState.submit.got.size ? '' : 'red');
        break;
      case 'lv_ielts': case 'lv_ps': case 'lv_lor': case 'lv_papers': case 'lv_submit': {
        const k = ms.key.slice(3);
        if (curLvl) stampLevel(curLvl);
        curLvl = k; updateFolder();
        sfx.milestone();
        toast(t(k === 'ielts' ? 'lvFirst' : 'lvToast', { e: LV[k].emoji, name: LV[k].name[lang] || LV[k].name.en }), k === 'submit' ? 'green' : '');
        break;
      }
      default:
        sfx.milestone(); toast(t(ms.key));
    }
    if (ms.key !== 'lapEnd' && ms.key !== 'home') lastReachedKey = ms.key;
  }
  function checkMilestones() {
    let lm = lapMeters();
    if (lm >= LAP_M) {
      lap++; msIdx = 0; lm = lapMeters();
      prevFolder = lvState; lvState = newFolder(); curLvl = null; updateFolder();
      setStage('home'); sfx.milestone(); toast(lapName(lap)); lastReachedKey = 'lap' + lap;
    }
    while (msIdx < MILESTONES.length && lm >= MILESTONES[msIdx].m) {
      triggerMilestone(MILESTONES[msIdx]); msIdx++;
    }
  }
  function reachedLabel() {
    if (lastReachedKey.startsWith('lap')) return degName(parseInt(lastReachedKey.slice(3), 10));
    const base = t('s_' + lastReachedKey);
    return lap > 0 ? degName(lap) + ' · ' + base : base;
  }

  // ---------------------------------------------------------------- update
  function playerBox() {
    if (mode === 'flight') return { l: dist + 2, r: dist + 46, t: py - 18, b: py - 2 };
    return { l: dist + 8, r: dist + 21, t: py - 28, b: py - 3 };
  }

  function step(dt) {
    simTime += dt;
    if (stageFade < 1) stageFade = Math.min(1, stageFade + dt / 1.2);
    if (shakeT > 0) shakeT -= dt;

    if (readT > 0 && state === 'running') { readT -= dt; if (readT <= 0) { readT = 0; readScale = 1; } }
    const tsGoal = Math.min(tsTarget, readT > 0 ? readScale : 1);
    timeScale += (tsGoal - timeScale) * Math.min(1, dt * 7);
    if (state === 'running') updateRun(dt * timeScale);
    else if (state === 'dying') updateDying(dt);

    // particles
    for (const p of particles) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    compact(particles, (p) => p.life > 0);
    for (const f of floats) { f.life -= dt; f.y -= 28 * dt; }
    compact(floats, (f) => f.life > 0);
    if (stageKey === 'grad' && state !== 'paused') {
      fireworkT -= dt;
      if (fireworkT <= 0) {
        fireworkT = REDUCED ? 2.2 : rand(0.5, 1.3);
        burst(rand(0.25, 0.95) * VW, rand(25, 105) - offY * 0.5, 34, [['#ffd23f', '#fff3b0'], ['#ff4d5e', '#ffb0b8'], ['#1fbfae', '#b5fff4'], ['#7ab8ff', '#e0efff']][(Math.random() * 4) | 0], 85, 35, 3, 1.3, true);
        if (state === 'running') sfx.boom();
      }
    }
  }

  function updateRun(dt) {
    runTime += dt;
    const lapBonus = Math.min(lap, 3) * 18;
    speed = (270 + lapBonus + (250 - lapBonus * 0.5) * Math.min(1, meters() / 1100)) * narrow;
    prevDist = dist;
    prevPy = py;
    dist += speed * dt * (mode === 'flight' ? 1.1 : 1);
    runAnim += speed * dt / 26;
    if (invulnT > 0) invulnT -= dt;
    if (squash > 0) squash = Math.max(0, squash - dt * 5);

    if (mode === 'flight') {
      const lm = lapMeters();
      if (lm > FLIGHT_END - 9) {
        // gentle landing
        vy = 0; py = lerp(py, GROUND, Math.min(1, dt * 5));
      } else if (lm < FLIGHT_START + 4) {
        vy = Math.min(vy, -150); py += vy * dt;
      } else {
        vy += (input.down ? -1500 : 650) * dt;
        vy = clamp(vy, -260, 260);
        py += vy * dt;
      }
      if (py < 70) { py = 70; vy = Math.max(0, vy); }
      if (py > GROUND - 6 && lm < FLIGHT_END - 9) { py = GROUND - 6; vy = Math.min(0, vy); }
      if (lm >= FLIGHT_END - 0.3) {
        mode = 'run'; py = GROUND; vy = 0; onGround = true; jumpBuf = 0; cutDone = true;
        dust(dist + 14); sfx.land(); squash = 1;
      }
      if (Math.random() < 0.5) particles.push({ x: dist + 2, y: py - 10 + rand(-2, 2), vx: -60, vy: 0, g: 0, life: 0.35, max: 0.35, c: 'rgba(255,255,255,0.8)', s: 3 });
    } else {
      if (jumpBuf > 0) jumpBuf -= dt;
      if (onGround) coyote = COYOTE; else coyote -= dt;
      if (jumpBuf > 0 && coyote > 0) {
        vy = -JUMP_V; onGround = false; coyote = 0; jumpBuf = 0; jumpAge = 0; cutDone = false;
        sfx.jump(); squash = -1;
      }
      if (!onGround) {
        jumpAge += dt;
        if (!input.down && !cutDone && vy < 0 && jumpAge >= 0.08) { vy *= 0.5; cutDone = true; }
        vy += (vy < 0 ? G_UP : G_DOWN) * dt;
        py += vy * dt;
        if (py >= GROUND) {
          py = GROUND; vy = 0; onGround = true; dust(dist + 14); squash = 1;
        }
      }
    }

    checkMilestones();
    spawnAhead();
    updateGates();

    // obstacles
    const pb = playerBox();
    for (const o of obstacles) {
      if (o.fs) o.x -= o.fs * dt;
      if (o.dead) continue;
      const l = o.x + o.inset, r = o.x + o.w - o.inset, tp = o.y + o.inset, bt = o.y + o.h - o.inset - 2;
      if (r > pb.l && l < pb.r) {
        // near miss tracking
        if (o.kind !== 'flyHigh') o.minGap = Math.min(o.minGap, tp - pb.b);
        if (pb.b > tp && pb.t < bt && mode === 'run') {
          if (invulnT > 0) continue;
          if (hasShield) {
            hasShield = false; invulnT = 1; o.dead = true;
            burst(o.x + o.w / 2, o.y + o.h / 2, 22, ['#7ab8ff', '#ffd23f', '#ffffff'], 160, 300, 3, 0.7);
            floatText(dist + 14, py - 44, t('saved'), '#7ab8ff');
            sfx.saved(); shake(4, 0.25);
            continue;
          }
          die(); return;
        }
      } else if (!o.passed && r < pb.l) {
        o.passed = true;
        if (o.minGap >= 0 && o.minGap < 9) {
          phews++;
          floatText(dist + 14, py - 44, t('phew') + ' +10', '#ffd23f');
          sfx.phew();
        }
      }
    }
    compact(obstacles, (o) => o.x + o.w > dist - PLAYER_SX - 40 && !(o.dead && o.x < dist - PLAYER_SX));

    // pickups
    for (const p of pickups) {
      if (p.taken) continue;
      const rr = p.type === 'coin' ? 9 : p.type === 'decoy' ? 10 : 13;
      if (p.x + rr > pb.l - 4 && p.x - rr < pb.r + 4 && p.y + rr > pb.t - 4 && p.y - rr < pb.b + 4) {
        p.taken = true;
        if (p.type === 'coin') {
          coins++; sfx.coin();
          burst(p.x, p.y, 6, ['#ffd23f', '#fff6c0'], 70, 0, 2, 0.35);
        } else if (p.type === 'card') {
          const st = lvState[p.lvl], c = LV[p.lvl].color;
          const fresh = !st.got.has(p.def.id);
          st.got.add(p.def.id);
          if (fresh) bonus += 20;
          sfx.card();
          burst(p.x, p.y, 14, [c, '#ffffff'], 110, 0, 3, 0.5);
          floatText(p.x, p.y - 22, fresh ? '+20' : '✓', c);
          chip('✓ ' + LV[p.lvl].emoji + ' ' + (p.def[lang] || p.def.en), c);
          updateFolder(p.lvl);
        } else if (p.type === 'decoy') {
          lvState[p.lvl].bad++; lastWrongLvl = p.lvl;
          sfx.decoy(); shake(3, 0.2);
          burst(p.x, p.y, 14, ['#ff4d5e', '#c3c7e0'], 120, 200, 3, 0.5);
          toast('✗ ' + (p.def[lang] || p.def.en), 'red');
          updateFolder(p.lvl);
        } else {
          hasShield = true; sfx.shield(); toast(t('shield'), true);
          burst(p.x, p.y, 16, ['#7ab8ff', '#ffd23f'], 110, 0, 2, 0.5);
        }
      }
    }
    compact(pickups, (p) => !p.taken && p.x > dist - PLAYER_SX - 30);
  }

  function die() {
    state = 'dying'; dyingT = 0; vy = -380; onGround = false; mode = 'run';
    diedLvl = curLvl; tsTarget = timeScale = 1; readT = 0; readScale = 1; activeGate = null; hideQuiz(true);
    sfx.hit(); shake(7, 0.35);
    burst(dist + 14, py - 16, 20, ['#ff4d5e', '#ffffff', '#ffd23f'], 170, 400, 3, 0.7);
    if (navigator.vibrate && COARSE) { try { navigator.vibrate(60); } catch (e) { /* ignore */ } }
  }
  function updateDying(dt) {
    dyingT += dt;
    prevDist = dist; prevPy = py;
    const sdt = dt * (dyingT < 0.25 ? 0.35 : 1);
    vy += G_DOWN * 0.6 * sdt; py = Math.min(GROUND, py + vy * sdt);
    hitRot = Math.min(1.4, hitRot + sdt * 6);
    if (dyingT > 0.6) gameOver();
  }

  // ---------------------------------------------------------------- flow
  function start() {
    audio.unlock();
    state = 'running';
    nextSpawnX = dist + 270 * narrow * 2; prevEnd = dist;
    for (let i = 0; i < 4; i++) addCoin(dist + 140 + i * 22, GROUND - 16);
    $('startCard').classList.add('hidden');
    $('overCard').classList.add('hidden');
    stage.classList.remove('hide-hud');
    stage.classList.add('playing');
    lastHud = '';
    updateFolder();
  }
  function restart() { reset(); start(); }

  function gameOver() {
    state = 'over';
    clearToasts();
    overAt = performance.now();
    const s = score();
    const prevBest = best;
    if (s > best) { best = s; store.set('sr_best', best); }
    fillOver(s, prevBest);
    $('overCard').classList.remove('hidden');
    stage.classList.add('hide-hud');
    stage.classList.remove('playing');
  }
  let lastOver = null;
  function fillOver(s, prevBest) {
    if (s === undefined) { if (!lastOver) return; s = lastOver.s; prevBest = lastOver.prevBest; }
    if (prevBest !== undefined && arguments.length >= 2) lastOver = { s, prevBest, line: (Math.random() * T.en.lines.length) | 0 };
    $('overLine').textContent = T[lang].lines[lastOver.line];
    $('overScore').textContent = fmt(s);
    const ob = $('overBest');
    if (s > prevBest && s > 0) { ob.textContent = t('newBest'); ob.classList.add('record'); }
    else { ob.textContent = t('shortOf', { n: fmt(prevBest - s + 1) }); ob.classList.remove('record'); }
    $('stDist').textContent = fmt(meters());
    $('stCoins').textContent = fmt(coins);
    $('stReached').textContent = reachedLabel();
    renderOverFolder();
  }
  function tipLevel() {
    if (lastWrongLvl) return lastWrongLvl;
    if (diedLvl) return diedLvl;
    const weak = LV_ORDER.find((k) => lvState[k].stamp && lvState[k].stamp !== 'gold');
    return weak || 'ps';
  }
  function guideUrl(slug) {
    return SITE + (lang === 'en' ? '/en' : '') + '/guides/' + (slug ? slug + '/' : '');
  }
  function renderOverFolder() {
    const f = $('overFolder');
    f.innerHTML = '';
    const folder = (prevFolder && !LV_ORDER.some((k) => lvState[k].stamp)) ? prevFolder : lvState;
    for (const k of LV_ORDER) {
      const st = folder[k];
      const sp = document.createElement('span');
      sp.className = 'oslot ' + (st.stamp || (k === curLvl ? 'cur' : 'none'));
      sp.textContent = LV[k].emoji;
      sp.title = LV[k].name[lang] || LV[k].name.en;
      f.appendChild(sp);
    }
    const k = tipLevel();
    $('tipTitle').textContent = t('tipNext', { name: LV[k].name[lang] || LV[k].name.en });
    const ul = $('tipList'); ul.innerHTML = '';
    for (const tip of (LV[k].tips[lang] || LV[k].tips.en)) { const li = document.createElement('li'); li.textContent = tip; ul.appendChild(li); }
    const a = $('tipLink');
    a.href = guideUrl(LV[k].guide);
    a.textContent = LV[k].guide ? t('readGuide') : t('guidesAll');
  }

  function pause() {
    if (state !== 'running') return;
    state = 'paused'; input.down = false; pausedAt = performance.now();
    stage.classList.remove('playing');
    $('pauseCard').classList.remove('hidden');
  }
  function resume() {
    if (state !== 'paused') return;
    readT = Math.max(0, readT - (performance.now() - pausedAt) / 1000); if (!readT) readScale = 1;
    state = 'running';
    if (performance.now() - pausedAt > 1000) invulnT = Math.max(invulnT, 0.9);
    $('pauseCard').classList.add('hidden');
    stage.classList.add('playing');
    lastFrame = performance.now(); acc = 0;
  }

  // ---------------------------------------------------------------- input
  function press() {
    audio.unlock();
    if (state === 'ready') { start(); input.down = true; return; }
    if (state === 'paused') { resume(); return; }
    if (state === 'over') { if (performance.now() - overAt > 900) { restart(); input.down = true; } return; }
    if (state === 'running') {
      input.down = true; jumpBuf = BUFFER;
      if (activeGate && !activeGate.done && !activeGate.jumped) { activeGate.jumped = true; const o = document.querySelector('.opt.hi'); if (o) o.classList.add('picked'); }
    }
  }
  function release() { input.down = false; }

  const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW', 'Enter', 'NumpadEnter']);
  const isField = (el) => el && /^(A|INPUT|TEXTAREA|SELECT|BUTTON)$/.test(el.tagName);
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (JUMP_KEYS.has(e.code)) {
      if (isField(e.target)) return;
      e.preventDefault();
      if (!e.repeat) press();
    } else if (e.code === 'ArrowDown' || e.code === 'PageDown' || e.code === 'PageUp') {
      if (state === 'running') e.preventDefault();
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (state === 'running') pause(); else if (state === 'paused') resume();
    } else if (e.code === 'KeyM') {
      toggleSound();
    }
  });
  window.addEventListener('keyup', (e) => { if (JUMP_KEYS.has(e.code)) release(); });

  // While running, a pointer press is a jump (held = higher jump / climb).
  // In menus we wait for a click, so a thumb scrolling the host page past an
  // embedded game does not start it.
  let activePointer = null;
  stage.addEventListener('pointerdown', (e) => {
    audio.unlock();
    if (state !== 'running') return;
    if (e.target.closest && e.target.closest('button')) return;
    if (e.button !== undefined && e.button > 0) return;
    e.preventDefault();
    activePointer = e.pointerId;
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    press();
  });
  const endPointer = (e) => {
    audio.unlock();
    if (activePointer === null || e.pointerId === activePointer) { activePointer = null; release(); }
  };
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);
  stage.addEventListener('lostpointercapture', endPointer);
  stage.addEventListener('click', (e) => {
    audio.unlock();
    if (e.target.closest && e.target.closest('button,a,#overCard')) return;
    if (state === 'ready' || state === 'paused' || state === 'over') {
      try { stage.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
      press();
      input.down = false;
    }
  });
  window.addEventListener('touchend', () => audio.unlock(), { passive: true });
  stage.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('blur', () => { release(); pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((ents) => { for (const en of ents) if (!en.isIntersecting) pause(); }, { threshold: 0.25 }).observe(stage);
  }

  // buttons
  function toggleSound() {
    audio.setMuted(!audio.muted);
    $('btnSound').setAttribute('aria-pressed', audio.muted ? 'true' : 'false');
  }
  $('btnSound').addEventListener('click', () => { audio.unlock(); toggleSound(); stage.focus({ preventScroll: true }); });
  $('btnPause').addEventListener('click', () => { if (state === 'running') pause(); else if (state === 'paused') resume(); stage.focus({ preventScroll: true }); });
  $('btnLang').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : 'ar'; store.set('sr_lang', lang); applyLang();
    if (params.has('lang')) { params.delete('lang'); try { history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '')); } catch (e) { /* ignore */ } }
    stage.focus({ preventScroll: true });
  });
  $('btnAgain').addEventListener('click', () => { if (performance.now() - overAt > 400) restart(); stage.focus({ preventScroll: true }); });
  $('btnShare').addEventListener('click', async () => {
    const url = EMBED ? SITE + (lang === 'en' ? '/en' : '') + '/play/' : location.origin + location.pathname;
    const text = t('shareText', { n: fmt(lastOver ? lastOver.s : 0), r: reachedLabel(), f: Math.min(5, lap > 0 ? runPapers : papersDone()) });
    stage.focus({ preventScroll: true });
    try {
      if (navigator.share) { await navigator.share({ title: t('title'), text, url }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); toast(t('copied')); }
    catch (e) { toast(t('copyFail')); }
  });

  // ---------------------------------------------------------------- HUD
  let lastHud = '';
  function updateHud(force) {
    const s = score();
    const lm = lapMeters();
    let next = null, prev = MILESTONES[0];
    for (let i = 1; i < MILESTONES.length; i++) {
      if (lm < MILESTONES[i].m) { next = MILESTONES[i]; prev = MILESTONES[i - 1]; break; }
    }
    const key = s + '|' + coins + '|' + best + '|' + (next ? next.key : '') + '|' + Math.ceil(next ? next.m - lm : 0) + '|' + lang;
    if (!force && key === lastHud) return;
    lastHud = key;
    $('score').textContent = fmt(s);
    $('coins').textContent = fmt(coins);
    $('best').textContent = fmt(Math.max(best, s));
    if (next) {
      const name = next.key === 'lapEnd' ? degName(lap + 1) : t('s_' + next.key);
      const mLeft = fmt(Math.max(1, Math.ceil(next.m - lm)));
      const dl = curLvl === 'submit' && next.key === 'offer';
      $('nextLabel').textContent = dl ? t('deadline', { m: mLeft }) : t('nextShort', { name, m: mLeft });
      $('next').classList.toggle('deadline', dl);
      $('nextBar').style.width = (clamp((lm - prev.m) / (next.m - prev.m), 0, 1) * 100).toFixed(1) + '%';
    }
  }

  function updateFolder() {
    const f = $('folder');
    if (!f.children.length) {
      for (const k of LV_ORDER) {
        const sp = document.createElement('span');
        sp.className = 'slot'; sp.dataset.k = k;
        sp.innerHTML = '<i></i><b></b>';
        sp.firstChild.textContent = LV[k].emoji;
        f.appendChild(sp);
      }
    }
    for (const sp of f.children) {
      const k = sp.dataset.k, st = lvState[k], total = lvTotal(k);
      const prev = sp.className;
      sp.className = 'slot ' + (st.stamp || (k === curLvl ? 'cur' : ''));
      if (st.stamp && prev.indexOf(st.stamp) < 0) { sp.classList.add('pop'); }
      sp.style.setProperty('--lv', LV[k].color);
      sp.lastChild.textContent = st.stamp === 'gold' ? '★' : st.stamp ? '✓' : Math.min(st.got.size, total) + '/' + total;
    }
  }

  function applyLang() {
    const root = document.documentElement;
    root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('docTitle');
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $('controls').textContent = COARSE ? t('controlsTouch') : t('controlsDesk');
    $('btnLang').textContent = lang === 'ar' ? 'EN' : 'ع';
    $('btnLang').setAttribute('aria-label', t('switchLang'));
    $('btnSound').setAttribute('aria-label', t('sound'));
    $('btnPause').setAttribute('aria-label', t('pause'));
    stage.setAttribute('aria-label', t('title'));
    $('startBest').textContent = best > 0 ? t('bestLine', { n: fmt(best) }) : '';
    updateHud(true);
    updateFolder();
    if (state === 'over') fillOver();
    if (activeGate) showQuiz(activeGate);
  }

  // ---------------------------------------------------------------- drawing
  function skyGrad(stops) {
    const key = stops.join();
    let g = gradCache[key];
    if (!g) {
      g = ctx.createLinearGradient(0, -offY, 0, GROUND);
      stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
      gradCache[key] = g;
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, -offY, VW, GROUND + offY + 2);
  }
  function repeat(cam, factor, segW, fn) {
    const off = cam * factor;
    const i0 = Math.floor(off / segW) - 1;
    const n = Math.ceil(VW / segW) + 3;
    for (let i = i0; i < i0 + n; i++) fn(i, Math.round(i * segW - off));
  }
  function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function circle(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  function tri(x, base, w, h, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + w / 2, base - h); ctx.lineTo(x + w, base); ctx.closePath(); ctx.fill(); }
  const glowCache = {};
  function glow(x, y, r, c) {
    let gc = glowCache[c];
    if (!gc) {
      gc = document.createElement('canvas'); gc.width = gc.height = 64;
      const g2 = gc.getContext('2d');
      const g = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
      g2.fillStyle = g; g2.fillRect(0, 0, 64, 64);
      glowCache[c] = gc;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(gc, x - r, y - r, r * 2, r * 2);
    ctx.imageSmoothingEnabled = false;
  }
  function groundBase(top, fill, detail, cam) {
    rect(0, GROUND, VW, VH - GROUND + 4, fill);
    rect(0, GROUND, VW, 3, top);
    if (detail) repeat(cam, 1, 46, detail);
  }

  function drawHome(cam) {
    skyGrad(['#2d2a6b', '#a9507a', '#ff9e6b', '#ffc98b']);
    glow(VW * 0.72, GROUND - 62, 90, 'rgba(255,220,150,0.55)');
    circle(VW * 0.72, GROUND - 62, 24, '#ffe3a3');
    repeat(cam, 0.05, 330, (i, x) => {
      const h = 46 + rnd(i, 1) * 40, bx = x + rnd(i, 2) * 140;
      tri(bx, GROUND - 6, h * 1.7, h, '#c9806f');
      ctx.fillStyle = '#b06a62'; ctx.beginPath(); ctx.moveTo(bx + h * 0.85, GROUND - 6 - h); ctx.lineTo(bx + h * 1.7, GROUND - 6); ctx.lineTo(bx + h * 1.05, GROUND - 6); ctx.closePath(); ctx.fill();
      if (rnd(i, 3) > 0.45) tri(bx + h * 1.4, GROUND - 6, h * 1.1, h * 0.64, '#bd7669');
    });
    repeat(cam, 0.22, 64, (i, x) => {
      const r = rnd(i, 4), c = '#7b4a68', base = GROUND - 4;
      const w = 30 + rnd(i, 5) * 26, h = 18 + rnd(i, 6) * 30;
      rect(x, base - h, w, h, c);
      if (r < 0.28) { circle(x + w / 2, base - h, w * 0.32, c); rect(x + w / 2 - 1, base - h - w * 0.32 - 7, 2, 7, c); }
      else if (r < 0.5) { const mx = x + w - 6; rect(mx, base - h - 34, 6, 34, c); rect(mx - 2, base - h - 22, 10, 3, c); tri(mx - 1, base - h - 34, 8, 9, c); }
      for (let k = 0; k < 4; k++) if (rnd(i, 10 + k) > 0.55) rect(x + 4 + k * 7, base - h + 6 + (k % 2) * 7, 3, 3, '#ffcf7a');
    });
    repeat(cam, 0.55, 190, (i, x) => {
      if (rnd(i, 7) < 0.45) return;
      const px = x + rnd(i, 8) * 90, h = 38 + rnd(i, 9) * 22, base = GROUND;
      ctx.strokeStyle = '#5a3550'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, base); ctx.quadraticCurveTo(px + 6, base - h / 2, px + 3, base - h); ctx.stroke();
      ctx.fillStyle = '#3f6b4f';
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k - 2) * 0.62;
        ctx.beginPath(); ctx.ellipse(px + 3 + Math.cos(a) * 11, base - h + Math.sin(a) * 6 + 3, 13, 4, a, 0, Math.PI * 2); ctx.fill();
      }
    });
    groundBase('#ffd99c', '#e7b06e', (i, x) => {
      rect(x + rnd(i, 11) * 40, GROUND + 8 + rnd(i, 12) * 22, 4, 2, '#c98f52');
      rect(x + rnd(i, 13) * 40, GROUND + 14 + rnd(i, 14) * 22, 2, 2, '#f7cf8f');
    }, cam);
  }

  function cloud(x, y, s, c) {
    circle(x, y, 10 * s, c); circle(x + 12 * s, y - 6 * s, 13 * s, c); circle(x + 26 * s, y, 10 * s, c);
    rect(x, y, 26 * s, 10 * s, c);
  }
  function drawSky(cam) {
    skyGrad(['#2f7cf0', '#69b2ff', '#bfe4ff']);
    glow(VW * 0.8, 40, 80, 'rgba(255,255,230,0.65)');
    circle(VW * 0.8, 40, 16, '#fffbe0');
    repeat(cam, 0.08, 170, (i, x) => cloud(x + rnd(i, 1) * 60, 40 + rnd(i, 2) * 80 - offY * 0.3, 0.8 + rnd(i, 3) * 0.5, 'rgba(255,255,255,0.55)'));
    repeat(cam, 0.35, 140, (i, x) => { if (rnd(i, 4) > 0.5) cloud(x + rnd(i, 5) * 50, 70 + rnd(i, 6) * 100, 1 + rnd(i, 7) * 0.6, 'rgba(255,255,255,0.85)'); });
    rect(0, GROUND + 6, VW, VH - GROUND, '#eaf4ff');
    repeat(cam, 1, 40, (i, x) => { circle(x + 20, GROUND + 8, 16 + rnd(i, 8) * 8, '#ffffff'); circle(x + 4, GROUND + 14, 12, '#dcebff'); });
  }

  function drawAbroad(cam) {
    skyGrad(['#1e2758', '#5d4f8f', '#c7799a', '#f8b494']);
    glow(VW * 0.25, GROUND - 40, 80, 'rgba(255,200,160,0.45)');
    circle(VW * 0.25, GROUND - 40, 20, '#ffd6a8');
    // windmills far
    repeat(cam, 0.06, 460, (i, x) => {
      if (rnd(i, 1) < 0.35) return;
      const wx = x + rnd(i, 2) * 200, base = GROUND - 8, c = '#4a4a82';
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(wx - 12, base); ctx.lineTo(wx - 7, base - 62); ctx.lineTo(wx + 7, base - 62); ctx.lineTo(wx + 12, base); ctx.fill();
      tri(wx - 10, base - 60, 20, 12, c);
      const a = simTime * 0.9 + i;
      ctx.save(); ctx.translate(wx, base - 64); ctx.rotate(a);
      for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); rect(-2, 0, 4, 38, c); rect(1, 8, 8, 28, c); }
      ctx.restore();
    });
    // canal houses
    repeat(cam, 0.2, 30, (i, x) => {
      const h = 42 + rnd(i, 3) * 34, base = GROUND - 2;
      const hues = ['#3b3f78', '#45407a', '#353a6e', '#4b3f72'];
      const c = hues[(rnd(i, 4) * hues.length) | 0];
      rect(x, base - h, 30, h, c);
      const roof = rnd(i, 5);
      if (roof < 0.4) tri(x, base - h, 30, 14, c);
      else if (roof < 0.75) { rect(x + 5, base - h - 6, 20, 6, c); rect(x + 10, base - h - 12, 10, 6, c); }
      else { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 15, base - h, 10, Math.PI, 0); ctx.fill(); }
      for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) {
        if (rnd(i, 20 + r * 2 + k) > 0.45) rect(x + 6 + k * 12, base - h + 8 + r * 13, 6, 8, rnd(i, 40 + r + k) > 0.5 ? '#ffd27a' : '#2a2d5a');
      }
    });
    // trees and lamps
    repeat(cam, 0.5, 120, (i, x) => {
      if (rnd(i, 6) > 0.55) {
        const tx = x + rnd(i, 7) * 60;
        rect(tx - 2, GROUND - 22, 4, 22, '#2c2850');
        circle(tx, GROUND - 30, 13, '#2f3f63'); circle(tx - 8, GROUND - 24, 9, '#2f3f63'); circle(tx + 8, GROUND - 24, 9, '#2f3f63');
      } else {
        const lx = x + 50;
        rect(lx, GROUND - 40, 3, 40, '#232650'); rect(lx - 3, GROUND - 44, 9, 5, '#232650');
        glow(lx + 1.5, GROUND - 38, 16, 'rgba(255,214,140,0.55)'); circle(lx + 1.5, GROUND - 38, 2.5, '#ffe3a3');
      }
    });
    // street + canal
    rect(0, GROUND, VW, 14, '#8a5d57');
    rect(0, GROUND, VW, 3, '#b77d6c');
    repeat(cam, 1, 18, (i, x) => rect(x, GROUND + 5 + (i % 2) * 4, 1, 4, '#6f4846'));
    rect(0, GROUND + 14, VW, VH - GROUND, '#2c4377');
    repeat(cam, 0.9, 60, (i, x) => rect(x + rnd(i, 8) * 30 + Math.sin(simTime * 2 + i) * 3, GROUND + 20 + rnd(i, 9) * 20, 12, 2, 'rgba(255,214,160,0.35)'));
  }

  function drawGrad(cam) {
    skyGrad(['#05081f', '#141846', '#2f2565', '#4a2f6e']);
    for (let i = 0; i < 70; i++) {
      const sx = ((rnd(i, 1) * (VW + 200) - cam * 0.02) % (VW + 200) + VW + 200) % (VW + 200) - 100;
      const sy = rnd(i, 2) * (GROUND - 40 + offY) - offY;
      const tw = 0.5 + 0.5 * Math.sin(simTime * (1 + rnd(i, 3) * 3) + i);
      rect(sx, sy, 2, 2, `rgba(255,255,240,${0.35 + tw * 0.6})`);
    }
    glow(VW * 0.86, 40 - offY * 0.4, 60, 'rgba(240,240,210,0.35)');
    circle(VW * 0.86, 40 - offY * 0.4, 14, '#f4f1d0');
    circle(VW * 0.86 - 4, 37 - offY * 0.4, 3, '#dedab4'); circle(VW * 0.86 + 5, 44 - offY * 0.4, 2, '#dedab4');
    repeat(cam, 0.08, 520, (i, x) => {
      const bx = x + 60, base = GROUND - 4, c = '#262a5e';
      rect(bx, base - 58, 220, 58, c);
      tri(bx - 6, base - 58, 232, 22, c);
      circle(bx + 110, base - 80, 20, c);
      rect(bx + 108, base - 112, 3, 14, c); rect(bx + 111, base - 112, 12, 7, '#ff4d5e');
      for (let k = 0; k < 9; k++) rect(bx + 12 + k * 24, base - 52, 6, 52, '#2f3470');
      for (let k = 0; k < 8; k++) if (rnd(i, k) > 0.35) rect(bx + 22 + k * 24, base - 44, 8, 12, '#ffd27a');
    });
    repeat(cam, 0.35, 90, (i, x) => {
      if (rnd(i, 4) < 0.5) return;
      const tx = x + rnd(i, 5) * 40;
      rect(tx - 2, GROUND - 16, 4, 16, '#151a36');
      circle(tx, GROUND - 26, 14, '#18234a'); circle(tx - 9, GROUND - 18, 9, '#18234a'); circle(tx + 9, GROUND - 18, 9, '#18234a');
    });
    groundBase('#3aa676', '#1f6b4f', (i, x) => {
      for (let k = 0; k < 3; k++) rect(x + rnd(i, 6 + k) * 46, GROUND + 3, 2, 3 + rnd(i, 9 + k) * 3, '#2f8f66');
      rect(x + rnd(i, 12) * 46, GROUND + 14 + rnd(i, 13) * 20, 3, 2, '#185a42');
    }, cam);
  }

  const STAGE_DRAW = { home: drawHome, sky: drawSky, abroad: drawAbroad, grad: drawGrad };

  function drawSprite(s, x, y) { ctx.drawImage(s.c, Math.round(x), Math.round(y), s.w, s.h); }

  function render(alpha) {
    if (!canvas.width) return;
    const camWorld = lerp(prevDist, dist, alpha);
    const cam = camWorld - PLAYER_SX;
    const pyR = lerp(prevPy, py, alpha);
    let sx = 0, sy = 0;
    if (shakeT > 0) { sx = (Math.random() * 2 - 1) * shakeMag; sy = (Math.random() * 2 - 1) * shakeMag; }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(scale, 0, 0, scale, sx * scale, (offY + sy) * scale);

    if (prevStageKey && stageFade < 1) {
      STAGE_DRAW[prevStageKey](cam);
      ctx.globalAlpha = stageFade;
      STAGE_DRAW[stageKey](cam);
      ctx.globalAlpha = 1;
    } else {
      STAGE_DRAW[stageKey](cam);
    }

    // screen space particles (fireworks)
    for (const p of particles) {
      if (!p.screen) continue;
      ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
      rect(p.x, p.y, p.s, p.s, p.c);
    }
    ctx.globalAlpha = 1;

    // pickups
    for (const p of pickups) {
      if (p.taken) continue;
      const x = p.x - cam;
      if (x < -30 || x > VW + 30) continue;
      if (p.type === 'coin') {
        const s = SPR.coin, k = Math.abs(Math.cos(simTime * 5 + p.x * 0.013));
        glow(x, p.y, 11, 'rgba(255,210,63,0.35)');
        const w = Math.max(3, s.w * k);
        ctx.drawImage(s.c, Math.round(x - w / 2), Math.round(p.y - s.h / 2), w, s.h);
      } else if (p.type === 'card') {
        drawCard(x, p.y, p);
      } else if (p.type === 'decoy') {
        drawDecoy(x, p.y, p);
      } else {
        const s = SPR.shield, bob = Math.sin(simTime * 4) * 3;
        glow(x, p.y + bob, 24 + Math.sin(simTime * 6) * 4, 'rgba(122,184,255,0.55)');
        drawSprite(s, x - s.w / 2, p.y + bob - s.h / 2);
      }
    }

    // obstacles
    ctx.font = '700 12px "Baloo Bhaijaan 2", system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const o of obstacles) {
      if (o.dead) continue;
      const x = o.x - cam;
      if (x < -60 || x > VW + 60) continue;
      const bob = o.fs ? Math.sin(simTime * 9 + o.x) * 1.5 : 0;
      if (o.fs) {
        ctx.globalAlpha = 0.25; ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.ellipse(x + o.w / 2, GROUND + 1, o.w * 0.35, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
      drawSprite(o.spr, x, o.y + bob);
      if (o.label && x < VW - 20) {
        ctx.lineWidth = 3; ctx.strokeStyle = '#141833'; ctx.fillStyle = '#ffd23f';
        ctx.strokeText('↓ ' + t('stayLow'), x + o.w / 2, o.y - 6);
        ctx.fillText('↓ ' + t('stayLow'), x + o.w / 2, o.y - 6);
      }
    }

    drawGates(cam);
    drawPlayer(pyR);

    // world particles
    for (const p of particles) {
      if (p.screen) continue;
      ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
      rect(p.x - cam, p.y, p.s, p.s, p.c);
    }
    ctx.globalAlpha = 1;

    // floating texts
    ctx.font = '800 13px "Baloo Bhaijaan 2", system-ui, sans-serif';
    try { ctx.direction = 'ltr'; } catch (e) { /* older browsers */ }
    for (const f of floats) {
      ctx.globalAlpha = clamp(f.life / f.max * 1.5, 0, 1);
      ctx.lineWidth = 3; ctx.strokeStyle = '#141833'; ctx.fillStyle = f.color;
      ctx.strokeText(f.text, f.x - cam, f.y);
      ctx.fillText(f.text, f.x - cam, f.y);
    }
    ctx.globalAlpha = 1;
  }

  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function rrect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function drawCard(x, y, p) {
    const c = LV[p.lvl].color, bob = Math.sin(simTime * 3.5 + p.x * 0.01) * 2.5, yy = Math.round(y + bob);
    glow(x, yy, 26 + Math.sin(simTime * 5) * 2, hexA(c, 0.55));
    const w = 26, h = 32, x0 = Math.round(x - w / 2), y0 = yy - h / 2;
    ctx.fillStyle = '#ffffff'; rrect(x0 - 2, y0 - 2, w + 4, h + 4, 6); ctx.fill();
    ctx.fillStyle = c; rrect(x0, y0, w, h, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(x0 + w - 8, y0); ctx.lineTo(x0 + w, y0 + 8); ctx.lineTo(x0 + w - 8, y0 + 8); ctx.closePath(); ctx.fill();
    const ic = ICONS[p.def.icon];
    ctx.drawImage(ic.c, x0 + Math.round((w - ic.w) / 2), y0 + Math.round((h - ic.h) / 2), ic.w, ic.h);
    if (Math.sin(simTime * 6 + p.x) > 0.7) rect(x0 + w - 3, y0 - 5, 2, 6, '#ffffff');
  }
  function drawDecoy(x, y, p) {
    const bob = Math.sin(simTime * 2.5 + p.x * 0.02) * 1.5, w = 26, h = 30;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y + bob));
    ctx.rotate(-0.18);
    ctx.fillStyle = '#141833';
    ctx.beginPath();
    ctx.moveTo(-w / 2 - 2, -h / 2 - 2); ctx.lineTo(w / 2 + 2, -h / 2 - 2); ctx.lineTo(w / 2 + 2, h / 2 - 2);
    for (let i = 0; i <= 6; i++) ctx.lineTo(w / 2 + 2 - (w + 4) * i / 6, h / 2 + (i % 2 ? 4 : -1));
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a4f72';
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, h / 2 - 3);
    for (let i = 0; i <= 6; i++) ctx.lineTo(w / 2 - w * i / 6, h / 2 + (i % 2 ? 2 : -3));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2b2f4d'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-w / 2 + 3, -4); ctx.lineTo(-2, 2); ctx.lineTo(4, -2); ctx.lineTo(w / 2 - 2, 5); ctx.stroke();
    const ic = ICONS_DIM[p.def.icon];
    ctx.drawImage(ic.c, -Math.round(ic.w / 2), -Math.round(ic.h / 2) - 2, ic.w, ic.h);
    circle(w / 2 - 1, -h / 2 + 1, 6.5, '#141833');
    circle(w / 2 - 1, -h / 2 + 1, 5, '#ff4d5e');
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(w / 2 - 3.5, -h / 2 - 1.5); ctx.lineTo(w / 2 + 1.5, -h / 2 + 3.5); ctx.moveTo(w / 2 + 1.5, -h / 2 - 1.5); ctx.lineTo(w / 2 - 3.5, -h / 2 + 3.5); ctx.stroke();
    ctx.restore();
  }
  function drawGates(cam) {
    for (const g of gates) {
      const x = g.x - cam;
      if (x < -80 || x > VW + 80) continue;
      if (!g.q && !g.done) continue;
      if (!g.q) continue;
      const c = LV[g.lvl].color;
      const res = g.done ? (g.ok ? '#3ad07a' : '#ff4d5e') : null;
      const hiCol = g.done ? (g.choice === 'hi' ? res : 'rgba(80,84,120,0.6)') : c;
      const loCol = g.done ? (g.choice === 'lo' ? res : 'rgba(80,84,120,0.6)') : c;
      // upper sign: reach it with a jump
      const top = GROUND - 122, sh = 26, sw = 34;
      ctx.globalAlpha = g.done ? 0.7 : 1;
      glow(x, top + sh / 2, 34, hexA(c, 0.4));
      ctx.fillStyle = '#ffffff'; rrect(x - sw / 2 - 2, top - 2, sw + 4, sh + 4, 7); ctx.fill();
      ctx.fillStyle = hiCol; rrect(x - sw / 2, top, sw, sh, 5); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '800 16px "Baloo Bhaijaan 2", system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⬆', x, top + 19);
      // lower arch: run through it
      rect(x - 22, GROUND - 46, 5, 46, '#ffffff'); rect(x + 17, GROUND - 46, 5, 46, '#ffffff');
      ctx.fillStyle = '#ffffff'; rrect(x - 24, GROUND - 52, 48, 14, 5); ctx.fill();
      ctx.fillStyle = loCol; rrect(x - 22, GROUND - 50, 44, 10, 4); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '800 9px "Baloo Bhaijaan 2", system-ui, sans-serif';
      ctx.fillText('➡', x, GROUND - 42);
      ctx.globalAlpha = 1;
    }
  }

  function drawPlayer(pyR) {
    const x = PLAYER_SX;
    if (mode === 'flight' && state !== 'dying') {
      const s = SPR.plane;
      ctx.save();
      ctx.translate(x + s.w / 2 - 6, pyR - s.h / 2);
      ctx.rotate(clamp(vy / 900, -0.25, 0.25));
      drawSprite(s, -s.w / 2, -s.h / 2);
      ctx.restore();
      return;
    }
    let s;
    if (state === 'dying') s = SPR.hit;
    else if (!onGround) s = SPR.jump;
    else if (state === 'ready' || state === 'paused' && runTime === 0) s = SPR.runA;
    else { const f = Math.floor(runAnim) % 4; s = f === 0 ? SPR.runA : f === 1 ? SPR.runB : f === 2 ? SPR.runC : SPR.runB; }

    // shadow
    if (state !== 'dying') {
      const hgt = clamp((GROUND - pyR) / 100, 0, 1);
      ctx.globalAlpha = 0.25 * (1 - hgt * 0.6); ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.ellipse(x + 14, GROUND + 1, 11 * (1 - hgt * 0.4), 2.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (invulnT > 0 && Math.floor(simTime * 20) % 2 === 0) ctx.globalAlpha = 0.45;

    let sxk = 1, syk = 1;
    if (squash > 0) { sxk = 1 + squash * 0.12; syk = 1 - squash * 0.12; }
    else if (!onGround && vy < -200) { sxk = 0.92; syk = 1.08; }
    const idle = state === 'ready' ? Math.round(Math.sin(simTime * 4) * 1) : 0;

    ctx.save();
    ctx.translate(x + s.w / 2, pyR + 2 + idle);
    if (state === 'dying') ctx.rotate(-hitRot);
    ctx.scale(sxk, syk);
    drawSprite(s, -s.w / 2, -s.h);
    ctx.restore();
    ctx.globalAlpha = 1;

    if (hasShield && state !== 'dying') {
      {
        const r = 23 + Math.sin(simTime * 6) * 1.5;
        ctx.globalAlpha = 0.18; circle(x + 14, pyR - 17, r, '#7ab8ff');
        ctx.globalAlpha = 0.9; ctx.strokeStyle = '#9fd0ff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x + 14, pyR - 17, r, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }

  // ---------------------------------------------------------------- loop
  let lastFrame = performance.now(), acc = 0;
  function frame(now) {
    let dt = (now - lastFrame) / 1000;
    lastFrame = now;
    if (dt > 0.1) dt = 0.1;
    if (dt < 0) dt = 0;
    if (state !== 'paused') {
      acc += dt;
      let n = 0;
      while (acc >= STEP && n++ < 30) { step(STEP); acc -= STEP; }
      if (state === 'ready') { prevDist = dist; prevPy = py; }
    }
    render(state === 'running' ? acc / STEP : 1);
    if (state === 'running') updateHud(false);
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------- boot
  reset();
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(stage);
  window.addEventListener('resize', fit);
  $('btnSound').setAttribute('aria-pressed', audio.muted ? 'true' : 'false');
  applyLang();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { lastHud = ''; updateHud(true); });
  updateFolder();
  requestAnimationFrame((n) => { lastFrame = n; requestAnimationFrame(frame); });
  if (AUTOSTART) {
    // one tap on the host page poster: short countdown, then run
    $('startCard').classList.add('hidden');
    const cEl = $('count'), steps = ['3', '2', '1', t('go')];
    let i = 0;
    const tick = () => {
      if (state !== 'ready') { cEl.classList.add('hidden'); return; }
      if (i >= steps.length) { cEl.classList.add('hidden'); start(); return; }
      cEl.textContent = steps[i++]; cEl.classList.remove('hidden');
      setTimeout(tick, i === steps.length ? 450 : 650);
    };
    setTimeout(tick, 250);
  }

  // tiny hook for automated tests only
  if (params.has('test')) window.__scholarRun = { get state() { return state; }, get dist() { return dist; }, get score() { return score(); }, get stage() { return stageKey; }, get mode() { return mode; }, get coins() { return coins; }, get obstacles() { return obstacles; }, get py() { return py; }, get lap() { return lap; }, get pickups() { return pickups; }, get hasShield() { return hasShield; }, get gates() { return gates; }, get folder() { return lvState; }, get ts() { return timeScale; } };
})();
