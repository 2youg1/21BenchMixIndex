// Shared by the offline page and the Markdown publisher. Inputs are fractions, AA is out of 100.
export const KEYS = ['fc', 'cb', 'swe', 'tb', 'vcb100', 'fswe', 'vcb', 'pb'];
export const ANCHOR = 'claude-fable-5-2';
export const FIELDS_REQUIRED = 6;
export const byKey = fn => Object.fromEntries(KEYS.map(k => [k, fn(k)]));
const totalOf = fn => KEYS.reduce((sum, k) => sum + fn(k), 0);

function monthNumber(date) {
  const [year, month] = date.split('-').map(Number);
  return year * 12 + month - 1;
}

export function factors(metric, date) {
  const months = monthNumber(date);
  const recent = new Set(metric.updates.map(monthNumber).filter(m => m <= months));
  const activity = [...recent].reduce((sum, m) => sum + 2 ** ((m - months) / 4), 0);
  const privacy = metric.private ? 1.25 : .75;
  const cadence = .7 + .8 * (1 - Math.exp(-activity / 1.5));
  return { privacy, cadence, points: metric.base * privacy * cadence };
}

// Largest remainders keep the eight published percentages at exactly 10,000 basis points.
export function publishedWeights(metrics, date) {
  const points = byKey(k => factors(metrics[k], date).points);
  const total = totalOf(k => points[k]);
  const quotas = byKey(k => 10000 * points[k] / total);
  const bp = byKey(k => Math.floor(quotas[k]));
  const remainder = k => quotas[k] - bp[k];
  const order = [...KEYS].sort((a, b) => remainder(b) - remainder(a));
  for (const k of order.slice(0, 10000 - totalOf(k => bp[k]))) bp[k]++;
  return byKey(k => bp[k] / 100);
}

export function effectiveInput(model, key, impute) {
  const value = model.metrics[key];
  if (Number.isFinite(value)) {
    const status = !model.edited?.[key] ? 'observed' : model.originalMetrics?.[key] == null ? 'filled' : 'manual';
    return {value, status};
  }
  if (key === 'cb') return {value: null, status: 'fallback'};
  const fit = model.suggest?.[key];
  if (fit && impute !== 'zero') {
    return {value: impute === 'floor' ? fit.floor : fit.rec, status: 'fitted'};
  }
  return {value: 0, status: 'missing'};
}

// Recompute v1 on the same inputs to isolate the effect of the formula change.
function legacyRaw(eff) {
  const v = byKey(k => eff[k].value ?? 0);
  const cb = eff.cb.value ?? (.5 * v.fc + .25 * v.tb + .25 * v.fswe);
  return (.35 * v.fc + .2 * cb + .15 * v.swe + .15 * v.tb + .1 * v.vcb100 + .05 * v.fswe)
    * (.8 + .1 * v.vcb + v.pb);
}

export function scoreModels(models, weights, {norm = 'fable', impute = 'recommended'} = {}) {
  const rows = models.map(model => {
    const eff = byKey(k => effectiveInput(model, k, impute));
    const missing = KEYS.filter(k => !Number.isFinite(model.metrics[k]));
    const adjusted = byKey(k => weights[k] * (eff[k].status === 'fallback' ? 0 : eff[k].status === 'fitted' ? .5 : 1));
    const denominator = totalOf(k => adjusted[k]);
    const w = byKey(k => denominator ? adjusted[k] / denominator : 0);
    const contributions = byKey(k => w[k] * (eff[k].value ?? 0));
    return {model, eff, w, contributions, raw:totalOf(k => contributions[k]), legacyRaw:legacyRaw(eff),
      missing, missingCount:missing.length, cbMissing:eff.cb.status === 'fallback', denominator};
  });
  const anchor = rows.find(r => r.model.id === ANCHOR);
  const divisor = fn => (norm === 'max' ? Math.max(0, ...rows.map(fn)) : norm === 'fable' && anchor ? fn(anchor) : 1);
  const mix = divisor(r => r.raw);
  const old = divisor(r => r.legacyRaw);
  const aa = norm === 'raw' ? 100 : divisor(r => r.model.aa ?? 0);
  for (const r of rows) {
    r.display = r.raw / (mix || 1);
    r.legacy = old ? r.legacyRaw / old : null;
    r.shift = r.legacy == null ? null : (r.display - r.legacy) * 100;
    r.aaDisplay = r.model.aa == null || !aa ? null : r.model.aa / aa;
    r.gap = r.aaDisplay == null ? null : (r.display - r.aaDisplay) * 100;
  }
  return {rows, anchorRaw:mix};
}
