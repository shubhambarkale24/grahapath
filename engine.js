// GrahaPath chart engine. Needs the global Astronomy object from astronomy-engine 2.1.19 (MIT licence).
// Sidereal positions use Lahiri ayanamsa, whole-sign houses, mean Rahu and Vimshottari dashas.
var GP = (function () {
  var A = (typeof Astronomy !== 'undefined') ? Astronomy : null;
  var PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  var LORDS9 = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
  var YRS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  var SIGN_LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  var EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
  var DEBIL = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 };
  var OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] };
  var NL = 360 / 27, YEAR = 365.2425, DAY = 86400000;
  function norm(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function makeTime(date) { return A.MakeTime(date); }
  function ayanamsa(t) { var T = t.ut / 36525; return 23.8570924 + 1.39688796 * T + 3.0709099e-4 * T * T + 3.325e-9 * T * T * T; }
  function tropical(name, t) {
    if (name === 'Sun') return A.SunPosition(t).elon;
    if (name === 'Moon') return A.EclipticGeoMoon(t).lon;
    if (name === 'Rahu' || name === 'Ketu') {
      var T = t.tt / 36525;
      var om = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T * T * T / 467441 - T * T * T * T / 60616000;
      return norm(name === 'Rahu' ? om : om + 180);
    }
    return A.Ecliptic(A.GeoVector(A.Body[name], t, true)).elon;
  }
  function sid(name, t) { return norm(tropical(name, t) - ayanamsa(t)); }
  function angles(t, lat, lon) {
    var T = t.tt / 36525, eps = (23.4392911 - 0.0130042 * T) * Math.PI / 180;
    var ramc = norm(A.SiderealTime(t) * 15 + lon) * Math.PI / 180, phi = lat * Math.PI / 180;
    var asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) * 180 / Math.PI;
    var mc = Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) * 180 / Math.PI;
    var ay = ayanamsa(t);
    return { asc: norm(asc - ay), mc: norm(mc - ay) };
  }
  function toUTC(y, m, d, hh, mm, offsetMin) { return new Date(Date.UTC(y, m - 1, d, hh, mm) - offsetMin * 60000); }
  function nak(lon) { var i = Math.floor(lon / NL); return { i: i, pada: Math.floor((lon % NL) / (NL / 4)) + 1, lord: LORDS9[i % 9] }; }
  function dignity(p, s) {
    if (OWN[p] && OWN[p].indexOf(s) >= 0) return 'own';
    if (EXALT[p] === s) return 'exalted';
    if (DEBIL[p] === s) return 'debilitated';
    return '';
  }
  function vimshottari(moonLon, birth) {
    var n = nak(moonLon), lord = n.lord, frac = (moonLon % NL) / NL;
    var start = birth.getTime() - frac * YRS[lord] * YEAR * DAY;
    var k = LORDS9.indexOf(lord), md = [], t0 = start;
    for (var c = 0; c < 2; c++) for (var i = 0; i < 9; i++) {
      var L = LORDS9[(k + i) % 9], t1 = t0 + YRS[L] * YEAR * DAY;
      md.push({ lord: L, start: new Date(t0), end: new Date(t1) }); t0 = t1;
    }
    return { md: md, startLord: lord, balanceYears: YRS[lord] * (1 - frac) };
  }
  function subPeriods(lord, start, end) {
    var total = end - start, k = LORDS9.indexOf(lord), out = [], t0 = start.getTime();
    for (var i = 0; i < 9; i++) {
      var L = LORDS9[(k + i) % 9], dur = total * YRS[L] / 120;
      out.push({ lord: L, start: new Date(t0), end: new Date(t0 + dur) }); t0 += dur;
    }
    return out;
  }
  function periodAt(dasha, when) {
    var md = dasha.md.filter(function (p) { return when >= p.start && when < p.end; })[0];
    if (!md) return null;
    var ad = subPeriods(md.lord, md.start, md.end).filter(function (p) { return when >= p.start && when < p.end; })[0];
    var pd = subPeriods(ad.lord, ad.start, ad.end).filter(function (p) { return when >= p.start && when < p.end; })[0];
    return { md: md, ad: ad, pd: pd };
  }
  function chart(inp) {
    var date = toUTC(inp.y, inp.m, inp.d, inp.hh, inp.mm, inp.offsetMin), t = makeTime(date);
    var ang = angles(t, inp.lat, inp.lon), lagna = Math.floor(ang.asc / 30), P = {};
    var t1 = makeTime(new Date(date.getTime() - DAY / 2)), t2 = makeTime(new Date(date.getTime() + DAY / 2));
    PLANETS.forEach(function (name) {
      var L = sid(name, t), s = Math.floor(L / 30), speed = -0.053;
      if (name !== 'Rahu' && name !== 'Ketu') speed = ((sid(name, t2) - sid(name, t1) + 540) % 360) - 180;
      P[name] = { lon: L, sign: s, deg: L - 30 * s, house: ((s - lagna + 12) % 12) + 1, nak: nak(L),
        retro: speed < 0 && name !== 'Rahu' && name !== 'Ketu', speed: speed, d9: Math.floor(L / (30 / 9)) % 12, dignity: dignity(name, s) };
    });
    var orb = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 };
    Object.keys(orb).forEach(function (n) {
      var dist = Math.abs(((P[n].lon - P.Sun.lon + 540) % 360) - 180), o = orb[n];
      if (n === 'Mercury' && P[n].retro) o = 12;
      if (n === 'Venus' && P[n].retro) o = 8;
      P[n].combust = dist < o; P[n].sunDist = dist;
    });
    var ak = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].sort(function (a, b) { return P[b].deg - P[a].deg; });
    return { input: inp, date: date, asc: ang.asc, mc: ang.mc, lagna: lagna, moonSign: P.Moon.sign, P: P,
      dasha: vimshottari(P.Moon.lon, date), tithi: Math.floor(norm(P.Moon.lon - P.Sun.lon) / 12) + 1,
      atmakaraka: ak[0], amatyakaraka: ak[1] };
  }
  function signAt(name, date) { return Math.floor(sid(name, makeTime(date)) / 30); }
  function ingresses(name, from, to, stepDays) {
    var out = [], t = from.getTime(), s = signAt(name, new Date(t)), step = (stepDays || 1) * DAY;
    while (t < to.getTime()) {
      var t2 = Math.min(t + step, to.getTime()), s2 = signAt(name, new Date(t2));
      if (s2 !== s) {
        var a = t, b = t2;
        for (var i = 0; i < 24; i++) { var mid = (a + b) / 2; if (signAt(name, new Date(mid)) === s) a = mid; else b = mid; }
        out.push({ date: new Date(b), from: s, to: s2 }); s = s2;
      }
      t = t2;
    }
    return out;
  }
  function spans(name, from, to, stepDays) {
    var ing = ingresses(name, from, to, stepDays || (name === 'Rahu' ? 5 : 1)), res = [], cur = signAt(name, from), t0 = from;
    ing.forEach(function (e) { res.push({ sign: cur, start: t0, end: e.date }); cur = e.to; t0 = e.date; });
    res.push({ sign: cur, start: t0, end: to });
    return res;
  }
  return { PLANETS: PLANETS, LORDS9: LORDS9, YRS: YRS, SIGN_LORD: SIGN_LORD, OWN: OWN, EXALT: EXALT, DEBIL: DEBIL,
    norm: norm, makeTime: makeTime, ayanamsa: ayanamsa, sid: sid, angles: angles, toUTC: toUTC, nak: nak,
    chart: chart, vimshottari: vimshottari, subPeriods: subPeriods, periodAt: periodAt, signAt: signAt,
    ingresses: ingresses, spans: spans };
})();
if (typeof module !== 'undefined') module.exports = GP;
