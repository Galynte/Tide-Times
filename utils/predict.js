// Compact tidal harmonic prediction for the watch, adapted from
// @slackwater/engine and @openwaters/almanac (MIT, see NOTICE).
// Only the selected station's constituents are expanded into objects.
import { MODELS } from "../data/catalog.js";

const HOUR = 3600000;
const DAY = 24 * HOUR;
const J2000 = Date.UTC(2000, 0, 1, 12);
const D2R = Math.PI / 180;
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+*";
const PROMINENCE = 0.01;

const LUNAR_LONGITUDE = [218.3164591, 481267.88134236, -0.0013268, 1 / 538841 - 1 / 65194000];
const SOLAR_LONGITUDE = [280.46645, 36000.76983, 0.0003032];
const LUNAR_PERIGEE = [83.353243, 4069.0137111, -0.0103238, -1 / 80053, 1 / 18999000];
const LUNAR_NODE = [125.044555, -1934.1361849, 0.0020762, 1 / 467410, -1 / 60616000];
const SOLAR_PERIGEE = [280.46645 - 357.5291, 36000.76932 - 35999.0503, 0.0003032 + 0.0001559, 0.00000048];

function decode(text, start, width) {
  let value = 0;
  for (let i = 0; i < width; i++) value = value * 64 + B64.indexOf(text.charAt(start + i));
  return value;
}

function wrap360(angle) {
  return ((angle % 360) + 360) % 360;
}

function mean(c, t) {
  let value = c[0];
  let power = t;
  for (let i = 1; i < c.length; i++) {
    value += c[i] * power;
    power *= t;
  }
  return wrap360(value);
}

// Doodson arguments: T+h-s, s, h, p, -N, pp, 90.
function astronomy(ms) {
  const days = (ms - J2000) / DAY;
  const t = days / 36525;
  const s = mean(LUNAR_LONGITUDE, t);
  const h = mean(SOLAR_LONGITUDE, t);
  const p = mean(LUNAR_PERIGEE, t);
  const N = mean(LUNAR_NODE, t);
  const pp = mean(SOLAR_PERIGEE, t);
  return [wrap360(days * 360) + h - s, s, h, p, -N, pp, 90];
}

function fromSinCos(sinU, cosU) {
  return [Math.sqrt(sinU * sinU + cosU * cosU), Math.atan2(sinU, cosU) / D2R];
}

// IHO node factor and angle for each fundamental, in the order used by
// scripts/build-catalog.mjs.
function fundamental(index, N, p, pp) {
  const sin = Math.sin;
  const cos = Math.cos;
  switch (index) {
    case 0: return [1 - 0.1311 * cos(N) + 0.0538 * cos(2 * p) + 0.0205 * cos(2 * p - N), 0];
    case 1: return [1.043 + 0.414 * cos(N) - 0.004 * cos(2 * N), -23.7 * sin(N) + 2.7 * sin(2 * N) - 0.4 * sin(3 * N)];
    case 2: return [1.0089 + 0.1871 * cos(N) - 0.0147 * cos(2 * N), 10.8 * sin(N) - 1.34 * sin(2 * N) + 0.19 * sin(3 * N)];
    case 3: return [1.006 + 0.115 * cos(N) - 0.0088 * cos(2 * N) + 0.0006 * cos(3 * N), -8.86 * sin(N) + 0.68 * sin(2 * N) - 0.07 * sin(3 * N)];
    case 4: return [1.0129 + 0.1676 * cos(N) - 0.017 * cos(2 * N) + 0.0016 * cos(3 * N), -12.94 * sin(N) + 1.34 * sin(2 * N) - 0.19 * sin(3 * N)];
    case 5: return fromSinCos(2.783 * sin(2 * p) + 0.558 * sin(2 * p - N) + 0.184 * sin(N), 1 + 2.783 * cos(2 * p) + 0.558 * cos(2 * p - N) + 0.184 * cos(N));
    case 6:
    case 7: return fromSinCos(sin(p) + 0.2 * sin(p - N), 2 * (cos(p) + 0.2 * cos(p - N)));
    case 8: return fromSinCos(-0.3593 * sin(2 * p) - 0.2 * sin(N) - 0.066 * sin(2 * p - N), 1 + 0.3593 * cos(2 * p) + 0.2 * cos(N) + 0.066 * cos(2 * p - N));
    case 9: return [1.0003 - 0.0373 * cos(N) + 0.0002 * cos(2 * N), -2.14 * sin(N)];
    case 10: return [1.0246 + 0.2863 * cos(N) + 0.0083 * cos(2 * N) - 0.0015 * cos(3 * N), -17.74 * sin(N) + 0.68 * sin(2 * N) - 0.04 * sin(3 * N)];
    case 11: return [Math.pow(1.0003 - 0.0373 * cos(N) + 0.0002 * cos(2 * N), 1.5), -3.21 * sin(N)];
    case 12: return fromSinCos(
      -0.2505 * sin(2 * p) - 0.1102 * sin(2 * p - N) - 0.0156 * sin(2 * p - 2 * N) - 0.037 * sin(N),
      1 - 0.2505 * cos(2 * p) - 0.1102 * cos(2 * p - N) - 0.0156 * cos(2 * p - 2 * N) - 0.037 * cos(N),
    );
    case 13: return fromSinCos(0.147 * sin(2 * (N - p)), 1 + 0.147 * cos(2 * (N - p)));
    case 14: return fromSinCos(-0.0446 * sin(p - pp), 1 - 0.0446 * cos(p - pp));
    case 15: return fromSinCos(0.477 * sin(N), 1 - 0.477 * cos(N));
    case 16:
    case 17: return fromSinCos(-0.439 * sin(N), 1 + 0.439 * cos(N));
  }
  return [1, 0];
}

function numbers(text, separator) {
  const parts = text.split(separator);
  for (let i = 0; i < parts.length; i++) parts[i] = Number(parts[i]);
  return parts;
}

// Expands one station into a flat list [A, w, phi, A, w, phi, ...].
function prepare(station, startMs, spanMs) {
  const rows = MODELS.split("\n");
  const base = astronomy(startMs);
  const mid = astronomy(startMs + spanMs / 2);
  const pDeg = mid[3];
  const N = -mid[4] * D2R;
  const p = pDeg * D2R;
  const pp = mid[5] * D2R;
  const text = station.harmonics;
  const params = [];
  for (let i = 0; i + 8 <= text.length; i += 8) {
    const halves = rows[decode(text, i, 2)].split(";");
    const model = numbers(halves[0], ",");
    let v0 = 0;
    for (let k = 0; k < 7; k++) v0 += model[k + 1] * base[k];
    let f = 1;
    let u = 0;
    if (halves[1]) {
      const terms = halves[1].split(",");
      for (let j = 0; j < terms.length; j++) {
        const term = numbers(terms[j], ":");
        const corr = fundamental(term[0], N, p, pp);
        u += term[1] * (corr[1] - term[3] * pDeg);
        f *= Math.pow(corr[0], term[2]);
      }
    }
    const amplitude = decode(text, i + 2, 3) / 10000;
    const phase = decode(text, i + 5, 3) / 100;
    params.push(amplitude * f, model[0] * D2R, wrap360(v0 + u - phase) * D2R);
  }
  return params;
}

function level(params, t) {
  let sum = 0;
  for (let i = 0; i < params.length; i += 3) sum += params[i] * Math.cos(params[i + 1] * t + params[i + 2]);
  return sum;
}

function slope(params, t) {
  let sum = 0;
  for (let i = 0; i < params.length; i += 3) {
    sum -= params[i] * params[i + 1] * Math.sin(params[i + 1] * t + params[i + 2]);
  }
  return sum;
}

function findRoot(params, a, b, fa, fb) {
  let kept = 0;
  for (let i = 0; i < 60 && b - a > 1 / 1800; i++) {
    const t = (a * fb - b * fa) / (fb - fa);
    const ft = slope(params, t);
    if (ft === 0) return t;
    if ((fa > 0) === (ft > 0)) {
      a = t;
      fa = ft;
      if (kept === -1) fb /= 2;
      kept = -1;
    } else {
      b = t;
      fb = ft;
      if (kept === 1) fa /= 2;
      kept = 1;
    }
  }
  return (a + b) / 2;
}

function persists(turns, k) {
  const sign = turns[k].high ? 1 : -1;
  const h = turns[k].level * sign;
  for (let dir = -1; dir <= 1; dir += 2) {
    let decided = false;
    for (let j = k + dir; j >= 0 && j < turns.length; j += dir) {
      const v = turns[j].level * sign;
      if (dir < 0 ? v >= h : v > h) break;
      if (h - v >= PROMINENCE) {
        decided = true;
        break;
      }
    }
    if (!decided) return false;
  }
  return true;
}

// Predicts high and low tides around `now`, as [timeMs, isHigh, heightCm].
export function predictEvents(station, now) {
  const startMs = Math.floor((now - 60 * HOUR) / HOUR) * HOUR;
  const hours = 60 + 5 * 24;
  const params = prepare(station, startMs, hours * HOUR);
  let maxSpeed = 0;
  for (let i = 1; i < params.length; i += 3) if (params[i] > maxSpeed) maxSpeed = params[i];
  if (maxSpeed === 0) return [];
  const step = Math.min(1, Math.PI / (2 * maxSpeed));

  const turns = [];
  let prev = 0;
  let dPrev = slope(params, 0);
  while (prev < hours) {
    const next = Math.min(prev + step, hours);
    const dNext = slope(params, next);
    if (dPrev !== 0 && dNext !== 0 && (dPrev > 0) !== (dNext > 0)) {
      const t = findRoot(params, prev, next, dPrev, dNext);
      turns.push({ time: startMs + Math.round(t * HOUR), level: level(params, t), high: dPrev > 0 });
    }
    prev = next;
    dPrev = dNext;
  }

  const events = [];
  for (let k = 1; k < turns.length - 1; k++) {
    if (!persists(turns, k)) continue;
    const turn = turns[k];
    events.push([turn.time, turn.high ? 1 : 0, Math.round((turn.level + station.offset) * 100)]);
  }
  return events;
}
