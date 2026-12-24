import {readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {ANCHOR, KEYS, FIELDS_REQUIRED, publishedWeights, scoreModels} from './scoring.mjs';
import {URLS, check, rounded} from './sources.mjs';

export const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFile(root + path, 'utf8');
const json = async path => JSON.parse(await read(path));
const htmlFile = '21BenchMixIndex.html';

export function validate(catalog, snapshot) {
  const ids = catalog.map(m => m.id);
  check(new Set(ids).size === ids.length && ids.includes(ANCHOR), 'Duplicate model or missing anchor');
  check(/^\d{4}-\d{2}-\d{2}$/.test(snapshot.asOf) &&
    new Date(snapshot.asOf).toISOString().startsWith(snapshot.asOf), 'Invalid snapshot date');
  for (const {id,releaseDate,aaSlug} of catalog) {
    check(/^\d{4}-\d{2}-\d{2}$/.test(releaseDate) && releaseDate <= snapshot.asOf &&
      new Date(releaseDate).toISOString().startsWith(releaseDate) && /^[a-z0-9-]+$/.test(aaSlug || id),
      'Check release date and AA page for ' + id);
    const row = snapshot.rows[id];
    check(row && /^[a-z0-9-]+$/.test(id), 'Missing or invalid model: ' + id);
    rounded(row.aa, 3, 100);
    for (const k of KEYS) {
      if (row.metrics[k] !== null) {
        rounded(row.metrics[k]);
        check(!row.suggest[k], 'Estimate for measured input: ' + id + ' ' + k);
      } else if (k !== 'cb') {
        check(row.suggest[k]?.src, 'Missing estimate: ' + id + ' ' + k);
        rounded(row.suggest[k].rec);
        rounded(row.suggest[k].floor);
      }
    }
    for (const k of ['aa','fc','tb']) {
      const source = row.sources[k];
      check(source === k || source === 'aa' || /^https:\/\/artificialanalysis\.ai\/models\/[\w-]+$/.test(source),
        'Unexpected direct evaluation source for ' + id);
    }
  }
}

function replaceBlock(text, start, end, value) {
  const a = text.indexOf(start);
  const b = text.indexOf(end, a + start.length);
  check(a !== -1 && b > a && text.lastIndexOf(start) === a, 'Invalid build markers: ' + start);
  return text.slice(0, a + start.length) + '\n' + value + '\n' + text.slice(b);
}

function summary(en, date, rows, observed, total, metrics, weights, reference) {
  const lines = [
    en ? '## Main board · ' + date : '## 主表 · ' + date,
    '',
    en ? `**${total} models · ${observed} observations**. These ${rows.length} models have at least ${FIELDS_REQUIRED} measured inputs. Select **All models** for the full pool.`
       : `**${total} 个模型，${observed} 项实测值**。下列 ${rows.length} 个模型至少有 ${FIELDS_REQUIRED} 项实测。选择「全部模型」可查看完整候选池。`,
    '',
    en ? '| Rank | Model | MIX v2 | Δ vs v1 (pt) | Scaled AA | Measured |' : '| 排名 | 模型 | MIX v2 | 较 v1 (pt) | 同尺度 AA | 实测 |',
    '| ---: | --- | ---: | ---: | ---: | ---: |',
    ...rows.map((r, i) => `| ${i+1} | ${r.model.name} | ${r.display.toFixed(3)} | ${r.shift >= .05 ? '+' : ''}${Math.abs(r.shift) < .05 ? '0.0' : r.shift.toFixed(1)} | ${r.aaDisplay.toFixed(3)} | ${8-r.missingCount}/8 |`),
    '',
    KEYS.map(k => metrics[k].short + ' ' + weights[k].toFixed(2) + '%').join(' · '),
    '',
    en ? 'Both formulas use this snapshot, recommended estimates and Claude Fable 5.2 = 1. The difference isolates the formula change. AA is a separate historical reference (v'+reference.version+', '+reference.asOf+'); [archived readings]('+reference.snapshotUrl+').'
       : '两版公式均使用本期数据和推荐拟合，以 Claude Fable 5.2 为 1。差值只反映公式变化。AA 仅作历史对照（v'+reference.version+'，'+reference.asOf+'），[历史读数]('+reference.snapshotUrl+')。'
  ];
  return lines.join('\n');
}

export async function publish(snapshot, {dryRun = false} = {}) {
  const catalog = await json('data/catalog.json');
  const metrics = await json('data/benchmarks.json');
  validate(catalog, snapshot);
  const reference = await json('data/aa-reference.json');
  check(reference.version === '5.0.2' && /^\d{4}-\d{2}-\d{2}$/.test(reference.asOf) && reference.asOf <= snapshot.asOf,
    'Invalid historical AA reference version or date');
  for (const model of catalog) {
    const row = reference.rows[model.id];
    check(row?.variant === model.aaVariant && row.value === snapshot.rows[model.id].aa &&
      row.source === snapshot.rows[model.id].sources.aa, 'Unapproved historical AA reference for ' + model.id);
  }
  const date = snapshot.asOf;
  for (const k of KEYS) {
    const m = metrics[k];
    check(m.base > 0 && typeof m.private === 'boolean' && m.updates.length &&
      m.updates.every(month => /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && month <= date), 'Check policy for ' + k);
  }
  const models = catalog.map(({fit, ...config}) => ({...config, ...snapshot.rows[config.id]}));
  const weights = publishedWeights(metrics, date);
  const {rows, anchorRaw} = scoreModels(models, weights);
  check(anchorRaw > 0, 'No valid anchor');
  const main = rows.filter(r => KEYS.length - r.missingCount >= FIELDS_REQUIRED).sort((a,b) => b.display - a.display);
  const observed = rows.reduce((n,r) => n + KEYS.length - r.missingCount, 0);
  const safe = value => JSON.stringify(value).replaceAll('<','\\u003c');
  const engine = (await read('scripts/scoring.mjs')).trim().replace(/^export /gm,'');
  const block = [
    '// Generated by scripts/build.mjs from data/ and scripts/scoring.mjs.',
    'const INITIAL_MODELS = [\n  ' + models.map(safe).join(',\n  ') + '\n];',
    'const METRICS = ' + safe(metrics) + ';',
    'const SOURCES = ' + safe(URLS) + ';',
    'const AS_OF = ' + safe(date) + ';',
    'const AA_REFERENCE = ' + safe({version:reference.version,asOf:reference.asOf,snapshotUrl:reference.snapshotUrl}) + ';',
    engine
  ].join('\n');
  const files = {};
  const html = await read(htmlFile);
  files[htmlFile] = replaceBlock(html, '// BEGIN SNAPSHOT', '// END SNAPSHOT', block)
    .replace(/(<meta name="release-date" content=")[^"]+"/, '$1' + date.slice(2).replaceAll('-', '/') + '"');
  for (const file of ['README.md','README.en.md']) {
    files[file] = replaceBlock(await read(file), '<!-- BEGIN BOARD -->', '<!-- END BOARD -->',
      summary(file.includes('.en.'), date, main, observed, models.length, metrics, weights, reference));
  }
  for (const [file, text] of Object.entries(files)) {
    if (await read(file) === text) continue;
    check(!dryRun, 'Stale output: ' + file);
    await writeFile(root + file, text);
  }
  console.log(date, observed, 'measurements,', main.length, 'on board,', rows.length, 'total');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await publish(await json('data/snapshot.json'), {dryRun:process.argv.includes('--check')});
}
