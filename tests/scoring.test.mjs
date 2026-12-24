import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {KEYS, byKey, factors, publishedWeights, scoreModels, ANCHOR} from '../scripts/scoring.mjs';
import {publish, validate} from '../scripts/build.mjs';

const load = async name => JSON.parse(await readFile(new URL('../data/' + name + '.json',import.meta.url)));
const [catalog, metrics, snapshot] = await Promise.all(['catalog','benchmarks','snapshot'].map(load));
const models = catalog.map(m => ({...m, ...snapshot.rows[m.id]}));
const weights = publishedWeights(metrics, snapshot.asOf);
const total = object => Object.values(object).reduce((a,b)=>a+b,0);
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-10, a+' != '+b);

test('task privacy, revision frequency and age have independent monotone effects', () => {
  const metric = {base:1, private:false, updates:['2026-08']};
  const points = (props={},date='2026-12-01') => factors({...metric,...props},date).points;
  assert.ok(points({private:true}) > points());
  assert.ok(points({updates:['2026-08','2026-11']}) > points());
  assert.ok(points({},'2027-01-01') < points());
  assert.equal(points({updates:['2026-08','2026-08','2027-01']}), points());
  near(total(weights), 100);
  for (const k of KEYS) assert.ok(weights[k] > 0);
  const experiment = structuredClone(metrics);
  experiment.cb.base = 1;
  assert.ok(publishedWeights(experiment, snapshot.asOf).cb < 5, 'No score-specific floor');
});

test('half-weight fit, missing CB, measured zero and an edit all use distinct states', () => {
  const m = {id:ANCHOR,aa:80,metrics:byKey(()=>.8),suggest:{pb:{rec:.2,floor:0}}};
  m.metrics.fc = 0;
  m.metrics.cb = m.metrics.pb = null;
  const score = impute => scoreModels([m], byKey(()=>1), {impute}).rows[0];
  const row = score('recommended');
  assert.equal(row.eff.fc.status,'observed');
  assert.equal(row.eff.cb.status,'fallback');
  assert.equal(row.eff.pb.status,'fitted');
  assert.equal(row.missingCount,2);
  near(row.w.cb,0);
  near(row.w.pb,row.w.fc/2);
  near(row.raw,4.1/6.5);
  near(score('floor').raw,4/6.5);
  near(score('zero').raw,4/7);
  near(row.legacyRaw,(.1*0+.05*.8+.05*.8+.45*.8)*(.8+.1*.8+.2));
  m.originalMetrics = {...m.metrics};
  m.metrics.pb = 0;
  m.edited = {pb:true};
  assert.equal(score().eff.pb.status,'filled');
  assert.equal(score().missingCount,1);
  assert.equal(scoreModels([m],byKey(()=>0)).rows[0].raw,0);
});

test('RAW is invariant to display scale. Anchor, contributions and effective weights reconcile', () => {
  const results = ['raw','fable','max'].map(norm => scoreModels(models,weights,{norm}).rows);
  const anchor = results[1].find(r=>r.model.id===ANCHOR);
  near(anchor.display,1);
  near(anchor.legacy,1);
  near(anchor.aaDisplay,1);
  near(Math.max(...results[2].map(r=>r.display)),1);
  for (const rows of results) rows.forEach((r,i) => {
    assert.ok(Number.isFinite(r.gap) && r.raw >= 0 && r.raw <= 1);
    near(r.raw, results[0][i].display);
    near(total(r.contributions), r.raw);
    near(total(r.w), 1);
    near(r.shift, 100*(r.display-r.legacy));
  });
});

test('date, source and score validation rejects incomplete snapshots', () => {
  const broken = structuredClone(snapshot);
  const row = broken.rows[ANCHOR];
  row.sources.fc = 'coding';
  assert.throws(()=>validate(catalog,broken),/direct evaluation/);
  row.sources.fc = 'fc';
  row.metrics.fc = 1.01;
  assert.throws(()=>validate(catalog,broken),/Invalid reading/);
  assert.throws(()=>validate([{id:ANCHOR,releaseDate:'2026-02-30'}],snapshot),/release date/);
});

test('single-file engine and both main tables are up to date', async () => {
  await publish(snapshot,{dryRun:true});
});

test('historical AA reference cannot be replaced with current composite', async () => {
  const changed = structuredClone(snapshot);
  changed.rows[ANCHOR].aa -= 1;
  await assert.rejects(publish(changed,{dryRun:true}),/Unapproved historical AA reference/);
});
