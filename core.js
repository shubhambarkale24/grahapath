// GrahaPath reading logic (no DOM). Depends on GP from engine.js.
var GPCore = (function () {
  var N = {
    en: {
      planets: { Sun: 'Sun', Moon: 'Moon', Mars: 'Mars', Mercury: 'Mercury', Jupiter: 'Jupiter', Venus: 'Venus', Saturn: 'Saturn', Rahu: 'Rahu', Ketu: 'Ketu' },
      abbr: { Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me', Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke' },
      signs: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'],
      naks: ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'],
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      ord: function (n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
    },
    mr: {
      planets: { Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगळ', Mercury: 'बुध', Jupiter: 'गुरू', Venus: 'शुक्र', Saturn: 'शनी', Rahu: 'राहू', Ketu: 'केतू' },
      abbr: { Sun: 'सू', Moon: 'चं', Mars: 'मं', Mercury: 'बु', Jupiter: 'गु', Venus: 'शु', Saturn: 'श', Rahu: 'रा', Ketu: 'के' },
      signs: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तूळ', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
      naks: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशीर्ष', 'आर्द्रा', 'पुनर्वसू', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूळ', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शततारका', 'पूर्वा भाद्रपदा', 'उत्तरा भाद्रपदा', 'रेवती'],
      months: ['जाने', 'फेब्रु', 'मार्च', 'एप्रि', 'मे', 'जून', 'जुलै', 'ऑग', 'सप्टें', 'ऑक्टो', 'नोव्हें', 'डिसें'],
      ord: function (n) { return ['पहिल्या', 'दुसऱ्या', 'तिसऱ्या', 'चौथ्या', 'पाचव्या', 'सहाव्या', 'सातव्या', 'आठव्या', 'नवव्या', 'दहाव्या', 'अकराव्या', 'बाराव्या'][n - 1]; }
    }
  };
  var monthsLong = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    mr: ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर']
  };
  var DAY = 86400000;
  function fmtDate(d, lang) { return d.getDate() + ' ' + monthsLong[lang][d.getMonth()].slice(0, lang === 'en' ? 3 : 20) + ' ' + d.getFullYear(); }
  function fmtMonth(d, lang) { return N[lang].months[d.getMonth()] + ' ' + d.getFullYear(); }
  function deg(x) { var d = Math.floor(x), m = Math.floor((x - d) * 60); return d + '°' + (m < 10 ? '0' : '') + m + '′'; }

  // ---------- chart model ----------
  function model(inp, today) {
    var ch = GP.chart(inp);
    var moonOnly = !!inp.timeUnknown;
    var L = moonOnly ? ch.moonSign : ch.lagna;
    var P = ch.P, houseOf = function (s) { return ((s - L + 12) % 12) + 1; };
    GP.PLANETS.forEach(function (n) { P[n].h = houseOf(P[n].sign); });
    var lordOfHouse = function (h) { return GP.SIGN_LORD[(L + h - 1) % 12]; };
    var rules = function (planet) { var out = []; for (var h = 1; h <= 12; h++) if (lordOfHouse(h) === planet) out.push(h); return out; };
    var start = new Date(today.getFullYear(), today.getMonth(), 1);
    var end = new Date(start.getFullYear(), start.getMonth() + 24, 1);
    var spans = { Saturn: GP.spans('Saturn', start, end), Jupiter: GP.spans('Jupiter', start, end), Rahu: GP.spans('Rahu', start, end) };
    // dasha periods over the window
    var now = GP.periodAt(ch.dasha, today);
    var ads = [];
    ch.dasha.md.forEach(function (md) {
      GP.subPeriods(md.lord, md.start, md.end).forEach(function (ad) {
        if (ad.end > start && ad.start < end) ads.push({ md: md.lord, lord: ad.lord, start: ad.start, end: ad.end });
      });
    });
    // monthly scores
    var months = [];
    for (var i = 0; i < 24; i++) {
      var mid = new Date(start.getFullYear(), start.getMonth() + i, 15);
      var js = GP.signAt('Jupiter', mid), ss = GP.signAt('Saturn', mid), rs = GP.signAt('Rahu', mid);
      var jM = ((js - ch.moonSign + 12) % 12) + 1, sM = ((ss - ch.moonSign + 12) % 12) + 1, rL = houseOf(rs), jL = houseOf(js);
      var pa = GP.periodAt(ch.dasha, mid), ad = pa ? pa.ad.lord : null, f = [], score = 0;
      if ([2, 5, 7, 9, 11].indexOf(jM) >= 0) { score += 2; f.push({ k: 'jupMoon', n: jM }); }
      if ([10, 6, 4, 2].indexOf(jL) >= 0) { score += 1; f.push({ k: 'jup10' }); }
      if ([3, 6, 11].indexOf(sM) >= 0) { score += 1; f.push({ k: 'satGood', n: sM }); }
      if ([12, 1, 2].indexOf(sM) >= 0) { score -= 2; f.push({ k: 'sadeSati', neg: true }); }
      if (sM === 8) { score -= 2; f.push({ k: 'ashtama', neg: true }); }
      if (sM === 4) { score -= 1; f.push({ k: 'kantaka', neg: true }); }
      if ([3, 6, 10, 11].indexOf(rL) >= 0) { score += 1; f.push({ k: 'rahuGood', n: rL }); }
      if (ad) {
        var r = rules(ad), good = r.some(function (h) { return [10, 5, 9].indexOf(h) >= 0; }) || [10, 6, 11].indexOf(P[ad].h) >= 0;
        var bad = [8, 12].indexOf(P[ad].h) >= 0 && !r.some(function (h) { return [10, 5, 9].indexOf(h) >= 0; });
        if (good) { score += 1; f.push({ k: 'dashaGood', p: ad }); } else if (bad) { score -= 1; f.push({ k: 'dashaInward', p: ad, neg: true }); }
      }
      months.push({ date: mid, score: score, level: score >= 3 ? 'strong' : score >= 1 ? 'steady' : 'gentle', f: f });
    }
    // Sade Sati: Saturn in 12th, 1st or 2nd from the Moon
    var sStart = new Date(today.getTime() - 10 * 365 * DAY), sEnd = new Date(today.getTime() + 32 * 365 * DAY);
    var sat = GP.spans('Saturn', sStart, sEnd, 5), runs = [], cur = null;
    sat.forEach(function (sp) {
      var h = ((sp.sign - ch.moonSign + 12) % 12) + 1, inSS = [12, 1, 2].indexOf(h) >= 0;
      if (inSS) { if (!cur) cur = { start: sp.start, end: sp.end }; else cur.end = sp.end; }
      else if (cur) { var gap = sp.end - sp.start; if (gap > 400 * DAY) { runs.push(cur); cur = null; } }
    });
    if (cur) runs.push(cur);
    var sadeNow = runs.filter(function (r) { return r.start <= today && r.end > today; })[0] || null;
    var sadeNext = runs.filter(function (r) { return r.start > today; })[0] || null;
    var sNowHouse = ((GP.signAt('Saturn', today) - ch.moonSign + 12) % 12) + 1;
    return { ch: ch, P: P, L: L, moonOnly: moonOnly, houseOf: houseOf, lordOfHouse: lordOfHouse, rules: rules, today: today,
      start: start, end: end, spans: spans, now: now, ads: ads, months: months,
      sade: { now: sadeNow, next: sadeNext, phase: sadeNow ? ({ 12: 1, 1: 2, 2: 3 })[sNowHouse] || null : null } };
  }

  // ---------- windows ----------
  function windows(M, level) {
    var out = [], run = null;
    M.months.forEach(function (m, i) {
      if (m.level === level) { if (!run) run = { i0: i, i1: i }; else run.i1 = i; }
      else if (run) { out.push(run); run = null; }
    });
    if (run) out.push(run);
    out.forEach(function (w) {
      var tally = {};
      for (var i = w.i0; i <= w.i1; i++) M.months[i].f.forEach(function (f) { var key = f.k + (f.n || '') + (f.p || ''); tally[key] = tally[key] || { f: f, c: 0 }; tally[key].c++; });
      w.reasons = Object.keys(tally).map(function (k) { return tally[k]; }).filter(function (x) { return level === 'gentle' ? x.f.neg : !x.f.neg; })
        .sort(function (a, b) { return b.c - a.c; }).slice(0, 3).map(function (x) { return x.f; });
      w.score = 0; for (var j = w.i0; j <= w.i1; j++) w.score += M.months[j].score;
    });
    return out;
  }

  function best(M) {
    var strong = windows(M, 'strong').sort(function (a, b) { return b.score - a.score; }).slice(0, 3);
    if (!strong.length) strong = windows(M, 'steady').sort(function (a, b) { return b.score - a.score; }).slice(0, 2);
    if (!strong.length) {
      var top = Math.max.apply(null, M.months.map(function (m) { return m.score; })), low = Math.min.apply(null, M.months.map(function (m) { return m.score; }));
      if (top > low) {
        var run = null; strong = [];
        M.months.forEach(function (m, i) { if (m.score === top) { if (!run) run = { i0: i, i1: i }; else run.i1 = i; } else if (run) { strong.push(run); run = null; } });
        if (run) strong.push(run);
        strong.forEach(function (w) {
          var seen = {}; w.reasons = []; w.lighter = true; w.score = w.i1 - w.i0 + 1;
          for (var i = w.i0; i <= w.i1; i++) M.months[i].f.forEach(function (f) { if (!f.neg && !seen[f.k]) { seen[f.k] = 1; w.reasons.push(f); } });
        });
        strong = strong.sort(function (a, b) { return b.score - a.score; }).slice(0, 2);
      }
    }
    return strong;
  }

  // ---------- text ----------
  var TXT = {
    en: {
      tenth: ['your career is built on your own initiative; roles with independent responsibility suit you', 'career through speech, finance, teaching or family values', 'career through communication, writing, media or initiative', 'career near home, in education, property or public welfare', 'career through intelligence, exams, teaching or creative work', 'career through service, competition and problem-solving, which suits competitive exams', 'career through partnerships, public dealing or business', 'career in research, investigation, behind-the-scenes finance or sudden turns', 'career guided by mentors, higher learning, law or government', 'a strong, self-made career with visible status', 'career in large organisations, with networks and gains', 'career in distant places, foreign settings, hospitals or behind the scenes'],
      in10: { Sun: 'authority and government work', Moon: 'public-facing roles and care work', Mars: 'technical, police, defence or engineering roles', Mercury: 'analysis, writing, communication and commerce', Jupiter: 'teaching, law, advisory and administration', Venus: 'finance, arts, design and hospitality', Saturn: 'structured service, administration and slow but lasting growth', Rahu: 'technology, foreign or unconventional fields and big ambitions', Ketu: 'research and behind-the-scenes expertise' },
      amk: { Sun: 'government and administration', Moon: 'public service and care', Mars: 'police, defence and engineering', Mercury: 'analysis, writing and commerce', Jupiter: 'teaching, law and advisory work', Venus: 'finance, arts and hospitality', Saturn: 'administration, service and law' },
      dign: { own: 'in its own sign', exalted: 'exalted', debilitated: 'debilitated' },
      and: ' and '
    },
    mr: {
      tenth: ['करिअर तुमच्या स्वतःच्या पुढाकारावर उभे राहते; स्वतंत्र जबाबदारीची कामे जमतात', 'वाणी, अर्थकारण, अध्यापन किंवा कौटुंबिक मूल्यांशी जोडलेले करिअर', 'संवाद, लेखन, माध्यम किंवा पुढाकाराच्या कामातून करिअर', 'घराजवळ, शिक्षण, मालमत्ता किंवा लोककल्याणाशी जोडलेले करिअर', 'बुद्धी, परीक्षा, अध्यापन किंवा सर्जनशील कामातून करिअर', 'सेवा, स्पर्धा आणि समस्या सोडवण्यातून करिअर, जे स्पर्धा परीक्षांसाठी अनुकूल आहे', 'भागीदारी, लोकसंपर्क किंवा व्यवसायातून करिअर', 'संशोधन, तपास, पडद्यामागील अर्थकारण किंवा अचानक वळणे असलेले करिअर', 'गुरूजन, उच्च शिक्षण, कायदा किंवा शासनाशी जोडलेले करिअर', 'स्वतःच्या बळावर उभे राहणारे, प्रतिष्ठेचे करिअर', 'मोठ्या संस्था, संपर्क-जाळे आणि लाभ देणारे करिअर', 'दूरची ठिकाणे, परदेशी संस्था, रुग्णालये किंवा पडद्यामागील कामातून करिअर'],
      in10: { Sun: 'अधिकार आणि शासकीय कामे', Moon: 'लोकांशी थेट संबंध असलेली आणि सेवाभावी कामे', Mars: 'तांत्रिक, पोलीस, संरक्षण किंवा अभियांत्रिकी कामे', Mercury: 'विश्लेषण, लेखन, संवाद आणि व्यापार', Jupiter: 'अध्यापन, कायदा, सल्ला आणि प्रशासन', Venus: 'अर्थकारण, कला, डिझाइन आणि आतिथ्य', Saturn: 'शिस्तबद्ध सेवा, प्रशासन आणि हळू पण टिकाऊ प्रगती', Rahu: 'तंत्रज्ञान, परदेशी किंवा वेगळी क्षेत्रे आणि मोठी महत्त्वाकांक्षा', Ketu: 'संशोधन आणि पडद्यामागील कौशल्य' },
      amk: { Sun: 'शासन आणि प्रशासन', Moon: 'लोकसेवा आणि काळजीची कामे', Mars: 'पोलीस, संरक्षण आणि अभियांत्रिकी', Mercury: 'विश्लेषण, लेखन आणि व्यापार', Jupiter: 'अध्यापन, कायदा आणि सल्लागार काम', Venus: 'अर्थकारण, कला आणि आतिथ्य', Saturn: 'प्रशासन, सेवा आणि कायदा' },
      dign: { own: 'स्वराशीत', exalted: 'उच्च राशीत', debilitated: 'नीच राशीत' },
      and: ' आणि '
    }
  };
  var REM = {
    Sun: { en: ['Wake before sunrise, take 10 minutes of morning sunlight and offer water to the rising Sun.', 'Om Suryaya Namah 108 times, or Aditya Hridayam on Sundays', 'Wheat or jaggery on Sundays'], mr: ['सूर्योदयापूर्वी उठा, १० मिनिटे कोवळे ऊन घ्या आणि सूर्याला अर्घ्य द्या.', 'ॐ सूर्याय नमः १०८ वेळा, किंवा रविवारी आदित्य हृदय स्तोत्र', 'रविवारी गहू किंवा गूळ दान'] },
    Moon: { en: ['Keep a fixed bedtime and do 10 minutes of Bhramari before sleep.', 'Om Som Somaya Namah on Mondays', 'Rice or milk on Mondays'], mr: ['झोपेची वेळ ठरलेली ठेवा आणि झोपण्यापूर्वी १० मिनिटे भ्रामरी करा.', 'सोमवारी ॐ सों सोमाय नमः', 'सोमवारी तांदूळ किंवा दूध दान'] },
    Mars: { en: ['Do 30 minutes of vigorous exercise and turn frustration into sport.', 'Hanuman Chalisa or Om Angarakaya Namah on Tuesdays', 'Red masoor dal on Tuesdays'], mr: ['रोज ३० मिनिटे जोरदार व्यायाम करा; राग खेळात वळवा.', 'मंगळवारी हनुमान चालीसा किंवा ॐ अंगारकाय नमः', 'मंगळवारी मसूर डाळ दान'] },
    Mercury: { en: ['Practise answer writing daily and summarise each chapter in your own words.', 'Om Bum Budhaya Namah 108 times on Wednesdays', 'Green moong on Wednesdays; care for a Tulsi plant'], mr: ['रोज उत्तरलेखनाचा सराव करा आणि प्रत्येक धडा स्वतःच्या शब्दांत लिहा.', 'बुधवारी ॐ बुं बुधाय नमः १०८ वेळा', 'बुधवारी हिरवे मूग दान; तुळशीची काळजी घ्या'] },
    Jupiter: { en: ['Teach one topic to someone every week and keep a mentor close.', 'Om Brim Brihaspataye Namah on Thursdays', 'Chana dal or turmeric on Thursdays'], mr: ['दर आठवड्याला एखादा विषय कुणाला तरी शिकवा आणि मार्गदर्शक जवळ ठेवा.', 'गुरुवारी ॐ बृं बृहस्पतये नमः', 'गुरुवारी हरभरा डाळ किंवा हळद दान'] },
    Venus: { en: ['Keep your study space clean and pleasant; cut down on sweets and late nights.', 'Om Shum Shukraya Namah on Fridays', 'White rice or curd on Fridays'], mr: ['अभ्यासाची जागा स्वच्छ आणि प्रसन्न ठेवा; गोड आणि जागरण कमी करा.', 'शुक्रवारी ॐ शुं शुक्राय नमः', 'शुक्रवारी पांढरा तांदूळ किंवा दही दान'] },
    Saturn: { en: ['Keep a fixed timetable, log your study hours, and help elders or workers.', 'Hanuman Chalisa or Om Sham Shanaishcharaya Namah on Saturdays', 'Black sesame or mustard oil on Saturdays'], mr: ['ठरलेले वेळापत्रक पाळा, अभ्यासाचे तास नोंदवा आणि ज्येष्ठांना किंवा श्रमिकांना मदत करा.', 'शनिवारी हनुमान चालीसा किंवा ॐ शं शनैश्चराय नमः', 'शनिवारी काळे तीळ किंवा मोहरीचे तेल दान'] },
    Rahu: { en: ['Keep your phone in another room while studying; no late-night scrolling.', 'Om Raam Rahave Namah, or Durga Chalisa on Saturdays', 'A blanket for someone in need'], mr: ['अभ्यास करताना फोन दुसऱ्या खोलीत ठेवा; रात्री उशिरा स्क्रोलिंग टाळा.', 'शनिवारी ॐ रां राहवे नमः किंवा दुर्गा चालीसा', 'गरजूला ब्लँकेट दान'] },
    Ketu: { en: ['Meditate for 10 minutes and do one task at a time.', 'Om Gan Ganapataye Namah before you study', 'Food for street dogs'], mr: ['१० मिनिटे ध्यान करा आणि एका वेळी एकच काम करा.', 'अभ्यासापूर्वी ॐ गं गणपतये नमः', 'भटक्या कुत्र्यांना अन्न'] }
  };

  function list(arr, lang) { if (arr.length < 2) return arr.join(''); return arr.slice(0, -1).join(', ') + TXT[lang].and + arr[arr.length - 1]; }
  function reason(f, lang) {
    var n = N[lang], pl = n.planets;
    var en = { jupMoon: 'Jupiter in the ' + n.ord(f.n || 0) + ' from your Moon', jup10: 'Jupiter blessing your career house', satGood: 'Saturn in the ' + n.ord(f.n || 0) + ' from your Moon (effort pays)',
      rahuGood: 'Rahu in your ' + n.ord(f.n || 0) + ' house (ambition)', dashaGood: 'your ' + (pl[f.p] || '') + ' sub-period', sadeSati: 'Sade Sati (Saturn around your Moon)',
      ashtama: 'Saturn in the 8th from your Moon', kantaka: 'Saturn in the 4th from your Moon', dashaInward: 'an inward ' + (pl[f.p] || '') + ' sub-period' };
    var mr = { jupMoon: 'चंद्रापासून ' + n.ord(f.n || 1) + ' स्थानी गुरू', jup10: 'कर्मस्थानावर गुरूची कृपा', satGood: 'चंद्रापासून ' + n.ord(f.n || 1) + ' स्थानी शनी (प्रयत्नांना फळ)',
      rahuGood: n.ord(f.n || 1) + ' स्थानी राहू (महत्त्वाकांक्षा)', dashaGood: (pl[f.p] || '') + ' अंतर्दशा', sadeSati: 'साडेसाती (चंद्राभोवती शनी)',
      ashtama: 'चंद्रापासून आठव्या स्थानी शनी', kantaka: 'चंद्रापासून चौथ्या स्थानी शनी', dashaInward: 'अंतर्मुख ' + (pl[f.p] || '') + ' अंतर्दशा' };
    return (lang === 'mr' ? mr : en)[f.k] || '';
  }
  function range(M, w, lang) {
    var a = M.months[w.i0].date, b = M.months[w.i1].date;
    return w.i0 === w.i1 ? fmtMonth(a, lang) : (a.getFullYear() === b.getFullYear() ? N[lang].months[a.getMonth()] : fmtMonth(a, lang)) + '–' + fmtMonth(b, lang);
  }

  function reading(M, lang) {
    var n = N[lang], pl = n.planets, P = M.P, T = TXT[lang], R = { strengths: [], timing: [], remedies: [], notes: [] }, en = lang === 'en';
    // career house
    var tenthSign = (M.L + 9) % 12, lord = GP.SIGN_LORD[tenthSign], lh = P[lord].h;
    R.strengths.push(en ? 'Your career house (10th) is ' + n.signs[tenthSign] + ', ruled by ' + pl[lord] + ', which sits in your ' + n.ord(lh) + ' house: ' + T.tenth[lh - 1] + '.'
      : 'तुमचे कर्मस्थान (दहावे स्थान) ' + n.signs[tenthSign] + ' राशीचे आहे; त्याचा स्वामी ' + pl[lord] + ' ' + n.ord(lh) + ' स्थानी आहे: ' + T.tenth[lh - 1] + '.');
    GP.PLANETS.filter(function (p) { return P[p].h === 10; }).forEach(function (p) {
      R.strengths.push(en ? pl[p] + ' in your 10th house points to ' + T.in10[p] + '.' : 'दहाव्या स्थानातील ' + pl[p] + ' म्हणजे ' + T.in10[p] + ' यांकडे कल.');
    });
    var fighters = ['Sun', 'Mars', 'Saturn', 'Rahu'].filter(function (p) { return P[p].h === 6; });
    var sixthLord = M.lordOfHouse(6);
    if (fighters.length) R.strengths.push(en ? list(fighters.map(function (p) { return pl[p]; }), lang) + ' in your 6th house of competition ' + (fighters.length > 1 ? 'give' : 'gives') + ' you a real edge in competitive exams.'
      : 'स्पर्धेच्या सहाव्या स्थानातील ' + list(fighters.map(function (p) { return pl[p]; }), lang) + ' यांमुळे स्पर्धा परीक्षांमध्ये खरी धार मिळते.');
    else if ([3, 6, 10, 11].indexOf(P[sixthLord].h) >= 0) R.strengths.push(en ? 'The lord of your 6th house of competition sits in a growth house, so you get stronger with every mock test.' : 'स्पर्धेच्या सहाव्या स्थानाचा स्वामी वाढीच्या स्थानी आहे, म्हणून प्रत्येक सराव परीक्षेसोबत तुमची ताकद वाढते.');
    else R.strengths.push(en ? 'Your competitive edge comes from steady practice more than raw aggression.' : 'तुमची स्पर्धात्मक धार आक्रमकतेपेक्षा नियमित सरावातून येते.');
    var sun = P.Sun;
    if (sun.dignity === 'debilitated' || [6, 8, 12].indexOf(sun.h) >= 0) R.strengths.push(en ? 'The Sun, planet of government, needs support in your chart, so administrative careers reward extra persistence; the Sun remedy below helps.' : 'शासनाचा कारक सूर्य तुमच्या कुंडलीत बळ मागतो; प्रशासकीय क्षेत्रात अधिक चिकाटी लागेल, खालील सूर्य-उपाय उपयोगी ठरेल.');
    else if (sun.dignity === 'exalted' || sun.dignity === 'own' || [1, 9, 10, 11].indexOf(sun.h) >= 0) R.strengths.push(en ? 'The Sun, planet of government, is well placed in your chart, a good sign for administrative careers.' : 'शासनाचा कारक सूर्य तुमच्या कुंडलीत चांगल्या स्थितीत आहे, प्रशासकीय करिअरसाठी हा शुभ संकेत आहे.');
    else R.strengths.push(en ? 'The Sun is moderately placed: government careers are open to you with steady effort.' : 'सूर्य मध्यम स्थितीत आहे: नियमित प्रयत्नांनी शासकीय करिअर शक्य आहे.');
    var amk = M.ch.amatyakaraka;
    R.strengths.push(en ? 'Your career planet in Jaimini astrology (Amatyakaraka) is ' + (amk === 'Sun' || amk === 'Moon' ? 'the ' : '') + pl[amk] + ', which leans towards ' + T.amk[amk] + '.' : 'जैमिनी पद्धतीत तुमचा कर्मकारक (अमात्यकारक) ' + pl[amk] + ' आहे, ज्याचा कल ' + T.amk[amk] + ' यांकडे आहे.');
    var me = P.Mercury, meStates = [];
    if (me.combust) meStates.push(en ? 'combust' : 'अस्त'); if (me.retro) meStates.push(en ? 'retrograde' : 'वक्री'); if (me.dignity === 'debilitated') meStates.push(T.dign.debilitated);
    if (meStates.length) R.strengths.push(en ? 'Mercury, planet of written exams, is ' + list(meStates, lang) + ': your best answers come after revision, so practise answer writing daily.' : 'लेखी परीक्षांचा कारक बुध ' + list(meStates, lang) + ' आहे: उजळणीनंतर तुमची उत्तरे अधिक चांगली होतात, म्हणून रोज उत्तरलेखनाचा सराव करा.');
    else if (me.dignity === 'own' || me.dignity === 'exalted') R.strengths.push(en ? 'Mercury is strong: clear written expression is one of your strengths.' : 'बुध बलवान आहे: स्पष्ट लेखन हे तुमचे बलस्थान आहे.');
    var ju = P.Jupiter;
    if (ju.dignity === 'debilitated') R.strengths.push(en ? 'Jupiter, planet of knowledge, is debilitated: build knowledge steadily and keep a mentor close.' : 'ज्ञानाचा कारक गुरू नीच राशीत आहे: ज्ञान हळूहळू पक्के करा आणि मार्गदर्शक जवळ ठेवा.');
    else if (ju.dignity === 'own' || ju.dignity === 'exalted') R.strengths.push(en ? 'Jupiter is strong: you absorb broad subjects and policy thinking easily.' : 'गुरू बलवान आहे: व्यापक विषय आणि धोरणात्मक विचार तुम्हाला सहज जमतात.');

    // timing
    if (M.now) {
      var ad = M.now.ad, rulesAd = M.rules(ad.lord), adH = P[ad.lord].h, adText;
      var good = rulesAd.some(function (h) { return [10, 5, 9, 6, 11].indexOf(h) >= 0; }) || [10, 6, 5, 9, 11].indexOf(adH) >= 0;
      var inward = [8, 12].indexOf(adH) >= 0 && !rulesAd.some(function (h) { return [10, 5, 9].indexOf(h) >= 0; });
      if (good) adText = en ? 'This sub-period supports study, exams and career moves.' : 'हा काळ अभ्यास, परीक्षा आणि करिअरसाठी अनुकूल आहे.';
      else if (inward) adText = en ? 'This sub-period turns energy inward: use it to build depth and routine rather than chase results.' : 'या काळात ऊर्जा अंतर्मुख होते: निकालांच्या मागे धावण्यापेक्षा पाया आणि दिनक्रम पक्का करा.';
      else adText = en ? 'A neutral sub-period: steady effort counts more than timing.' : 'सर्वसाधारण काळ: वेळेपेक्षा सातत्यपूर्ण प्रयत्न महत्त्वाचे.';
      R.timing.push(en ? 'You are in ' + pl[M.now.md.lord] + ' Mahadasha and ' + pl[ad.lord] + ' Antardasha until ' + fmtDate(ad.end, lang) + '. ' + adText
        : 'सध्या ' + pl[M.now.md.lord] + ' महादशा आणि ' + pl[ad.lord] + ' अंतर्दशा ' + fmtDate(ad.end, lang) + ' पर्यंत आहे. ' + adText);
    }
    var strong = best(M).slice();
    strong.sort(function (a, b) { return a.i0 - b.i0; });
    strong.forEach(function (w) {
      R.timing.push((w.lighter ? (en ? 'Lighter stretch, ' : 'तुलनेने हलका काळ, ') : (en ? 'Best window, ' : 'सर्वात अनुकूल काळ, ')) + range(M, w, lang) + (w.reasons.length ? ': ' + w.reasons.map(function (f) { return reason(f, lang); }).join('; ') : '') + '.');
    });
    var gentle = windows(M, 'gentle').sort(function (a, b) { return b.i1 - b.i0 - (a.i1 - a.i0); }).slice(0, 2).sort(function (a, b) { return a.i0 - b.i0; });
    gentle.forEach(function (w) {
      var rs = w.reasons.map(function (f) { return reason(f, lang); });
      R.timing.push((en ? 'Go gently, ' : 'सावधपणे पुढे, ') + range(M, w, lang) + (rs.length ? ': ' + rs.join('; ') : '') + (en ? '. Put routine, sleep and health first; this is a time for steady preparation, not a prediction of failure.' : '. दिनक्रम, झोप आणि आरोग्य प्रथम ठेवा; हा स्थिर तयारीचा काळ आहे, अपयशाचे भाकीत नाही.'));
    });
    if (M.sade.now) R.timing.push(en ? 'You are in Sade Sati until about ' + fmtDate(M.sade.now.end, lang) + (M.sade.phase ? ' (phase ' + M.sade.phase + ' of 3)' : '') + '. It asks for discipline, not fear.'
      : 'तुमची साडेसाती साधारण ' + fmtDate(M.sade.now.end, lang) + ' पर्यंत सुरू आहे' + (M.sade.phase ? ' (' + ['पहिला', 'दुसरा', 'तिसरा'][M.sade.phase - 1] + ' टप्पा)' : '') + '. ती भीती नाही, शिस्त मागते.');
    else if (M.sade.next) R.timing.push(en ? 'Your next Sade Sati runs from about ' + fmtDate(M.sade.next.start, lang) + ' to ' + fmtDate(M.sade.next.end, lang) + '.' : 'पुढील साडेसाती साधारण ' + fmtDate(M.sade.next.start, lang) + ' ते ' + fmtDate(M.sade.next.end, lang) + '.');

    // remedies: dasha lords, weak exam planets, Saturn when pressing
    var pick = [];
    function add(p) { if (pick.indexOf(p) < 0) pick.push(p); }
    if (M.now) { add(M.now.md.lord); add(M.now.ad.lord); }
    if (me.combust || me.dignity === 'debilitated') add('Mercury');
    if (ju.dignity === 'debilitated') add('Jupiter');
    if (sun.dignity === 'debilitated' || [6, 8, 12].indexOf(sun.h) >= 0) add('Sun');
    if (M.sade.now) add('Saturn');
    pick.slice(0, 4).forEach(function (p) { var r = REM[p][lang]; R.remedies.push({ planet: pl[p], habit: r[0], mantra: r[1], give: r[2] }); });
    R.notes.push(en ? 'Gemstones are optional. Do not buy one from a general reading; get an in-person check first.' : 'रत्ने ऐच्छिक आहेत. सर्वसाधारण भाकितावरून रत्न खरेदी करू नका; आधी प्रत्यक्ष तपासणी करा.');
    R.notes.push(en ? 'Feeling low or overwhelmed? Talk to someone you trust, or call Tele-MANAS on 14416 (free, 24×7).' : 'मन खचल्यासारखे वाटत असेल तर विश्वासू व्यक्तीशी बोला, किंवा टेली-मानस १४४१६ वर कॉल करा (मोफत, २४ तास).');
    if (M.moonOnly) R.notes.unshift(en ? 'Without a birth time, houses are counted from your Moon sign, so treat house-based points as a guide.' : 'जन्मवेळ नसल्याने स्थाने चंद्र राशीपासून मोजली आहेत; स्थानांवर आधारित मुद्दे मार्गदर्शक म्हणून पाहा.');
    return R;
  }

  // data sent to the AI
  function aiData(M) {
    var P = M.P, out = { lagna: M.moonOnly ? 'unknown (houses from Moon sign)' : N.en.signs[M.ch.lagna] + ' ' + deg(M.ch.asc % 30), moonSign: N.en.signs[M.ch.moonSign],
      nakshatra: N.en.naks[P.Moon.nak.i] + ' pada ' + P.Moon.nak.pada, planets: {}, today: fmtDate(M.today, 'en') };
    GP.PLANETS.forEach(function (p) { out.planets[p] = { sign: N.en.signs[P[p].sign], degree: deg(P[p].deg), house: P[p].h, nakshatra: N.en.naks[P[p].nak.i], retrograde: p === 'Rahu' || p === 'Ketu' ? false : P[p].retro, combust: !!P[p].combust, dignity: P[p].dignity || 'neutral' }; });
    if (M.now) out.currentDasha = { mahadasha: M.now.md.lord, until: fmtDate(M.now.md.end, 'en'), antardasha: M.now.ad.lord, antardashaUntil: fmtDate(M.now.ad.end, 'en'), pratyantar: M.now.pd.lord };
    out.upcomingAntardashas = M.ads.filter(function (a) { return a.start > M.today; }).slice(0, 3).map(function (a) { return a.md + '/' + a.lord + ' from ' + fmtDate(a.start, 'en'); });
    out.transits = {};
    ['Saturn', 'Jupiter', 'Rahu'].forEach(function (b) { out.transits[b] = M.spans[b].map(function (s) { return N.en.signs[s.sign] + ' (house ' + M.houseOf(s.sign) + ' from Lagna, ' + (((s.sign - M.ch.moonSign + 12) % 12) + 1) + ' from Moon): ' + fmtDate(s.start, 'en') + ' to ' + fmtDate(s.end, 'en'); }); });
    out.sadeSati = M.sade.now ? 'running until ' + fmtDate(M.sade.now.end, 'en') : M.sade.next ? 'next ' + fmtDate(M.sade.next.start, 'en') + ' to ' + fmtDate(M.sade.next.end, 'en') : 'none soon';
    out.amatyakaraka = M.ch.amatyakaraka;
    return out;
  }
  return { N: N, fmtDate: fmtDate, fmtMonth: fmtMonth, deg: deg, model: model, windows: windows, best: best, reason: reason, range: range, reading: reading, aiData: aiData };
})();
if (typeof module !== 'undefined') module.exports = GPCore;
