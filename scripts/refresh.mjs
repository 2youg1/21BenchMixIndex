import {readFile, writeFile} from 'node:fs/promises';
import {isDeepStrictEqual} from 'node:util';
import {check, download, parsePages, readModel, URLS} from './sources.mjs';
import {KEYS} from './scoring.mjs';
import {publish, validate, root} from './build.mjs';

process.chdir(root);
const catalog = JSON.parse(await readFile('data/catalog.json', 'utf8'));
const reference = JSON.parse(await readFile('data/aa-reference.json', 'utf8'));
const previous = JSON.parse(await readFile('data/snapshot.json', 'utf8'));
const date = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Tokyo'}).format(new Date());
const get = (key, url) => download(key, url, process.env.BENCH_CACHE);
const pages = {};
for (const [key, url] of Object.entries(URLS)) {
  console.log('Reading', url);
  pages[key] = await get(key, url);
}
const boards = parsePages(pages);
const rows = {};
for (const model of catalog) {
  const row = await readModel(model, boards, get, reference);
  const old = previous.rows[model.id];
  for (const key of KEYS) {
    const now = row.metrics[key];
    const was = old?.metrics[key];
    check(was == null || now != null, 'Lost ' + model.name + ' ' + key + ', check source before publishing');
    if (was !== now) console.log(model.name, key, was, '→', now);
  }
  rows[model.id] = row;
}
check(date >= previous.asOf, 'Snapshot cannot move backwards');
for (const id of Object.keys(previous.rows)) check(rows[id], 'Model removed: ' + id);
for (const variant of boards.aa) {
  const name = variant.release?.name;
  if (name && boards.vcb.has(name) && !catalog.some(m => m.name === name) &&
      [...boards.swe.keys()].some(label => label.endsWith(' - ' + variant.shortName))) {
    console.warn('Review new release and effort before adding to data/catalog.json:', variant.shortName);
  }
}
const unchanged = isDeepStrictEqual(previous.rows, rows) && date.slice(0,7) === previous.asOf.slice(0,7);
const next = {asOf: unchanged ? previous.asOf : date, rows};
validate(catalog, next);
await publish(next);
if (!unchanged) await writeFile('data/snapshot.json', JSON.stringify(next, null, 2) + '\n');
console.log(unchanged ? 'No changes to observations or scoring month.' : 'Published ' + date);
