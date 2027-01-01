import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {KEYS} from './scoring.mjs';

const run = promisify(execFile);
export const URLS = {
  fc: 'https://artificialanalysis.ai/evaluations/frontiercode-2-0',
  tb: 'https://artificialanalysis.ai/evaluations/terminalbench-4-1',
  aa: 'https://artificialanalysis.ai/leaderboards/models',
  coding: 'https://artificialanalysis.ai/agents/coding-agents',
  cb: 'https://cursor.com/cursorbench',
  vcb100: 'https://www.vals.ai/benchmarks/vcb-1-100-v1-1',
  fswe: 'https://www.frontierswe.com/',
  vcb: 'https://www.vals.ai/benchmarks/vibe-code-v1-1-1',
  pb: 'https://www.vals.ai/benchmarks/programbench'
};

export function check(condition, message) {
  if (!condition) throw new Error(message);
}

export async function download(key, url, cache) {
  if (cache) return readFile(join(cache, key + '.html'), 'utf8');
  const {stdout} = await run('curl', ['--fail', '--silent', '--show-error', '--location',
    '--proto', '=https', '--max-time', '60', '--retry', '2', '--compressed', url], {maxBuffer: 16 << 20});
  return stdout;
}

// Read only serialized props from Next.js. A reference in benchmarkRows may point to an
// object already present in rows, so collect both rather than dropping highlighted agents.
export function props(html, key) {
  const chunks = html.matchAll(/self\.__next_f\.push\((\[1,.*?\])\)<\/script>/gs);
  const stream = Array.from(chunks, chunk => JSON.parse(chunk[1])[1]).join('');
  const found = [];
  function collect(node) {
    if (!node || typeof node !== 'object') return;
    if (Object.hasOwn(node, key)) found.push(node[key]);
    else for (const child of Object.values(node)) collect(child);
  }
  for (const line of stream.split('\n')) {
    if (!line.includes('"' + key + '":') || !/^[\da-f]+:[\[{]/i.test(line)) continue;
    collect(JSON.parse(line.slice(line.indexOf(':') + 1)));
  }
  check(found.length, 'No ' + key + ' data');
  return found.flat().filter(row => row && typeof row === 'object');
}

function unique(map, label, value) {
  check(label && (!map.has(label) || map.get(label) === value), 'Ambiguous reading for ' + label);
  map.set(label, value);
}

export function rounded(value, digits = 4, max = 1) {
  check(Number.isFinite(value) && value >= 0 && value <= max, 'Invalid reading ' + value);
  return Number(value.toFixed(digits));
}

export function tableScores(html, key) {
  const cursor = key === 'cb';
  const harness = key === 'vcb';
  const result = new Map();
  const clean = s => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  for (const table of html.matchAll(/<table\b[^>]*>(.*?)<\/table>/gs)) {
    const rows = Array.from(table[1].matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs), row =>
      Array.from(row[1].matchAll(/<t[dh]\b[^>]*>(.*?)<\/t[dh]>/gs), cell => clean(cell[1])));
    const header = rows.shift();
    const column = harness ? 3 : 2;
    if (header?.[1] !== 'Model' || header[column] !== (cursor || harness ? 'Score' : 'Accuracy')) continue;
    for (const row of rows) {
      if (!/^\d+$/.test(row[0]) || (harness && row[2] !== 'OpenHands')) continue;
      const match = row[column]?.match(/^([\d.]+)\s*%$/);
      check(match, 'Unexpected ' + key + ' percentage for ' + row[1]);
      const value = rounded(Number(match[1]) / 100);
      if (cursor) {
        const model = row[1].replace(/ (Extra High|High|Low|Medium|Max|Minimal|None|Persistent)$/, '');
        result.set(model, Math.max(result.get(model) ?? 0, value));
      } else unique(result, row[1], value);
    }
    break;
  }
  check(result.size > 0, 'No results for ' + key);
  return result;
}

export function parsePages(pages) {
  const expect = {fc:'FrontierCode-AA 2.0 Benchmark', tb:'Terminal-Bench 4.1 Benchmark',
    aa:'Intelligence Index v5.1.1', coding:'Coding Agent Index v2.1',
    vcb:'Vibe Code Bench v1.1.1', vcb100:'Vibe Code Bench 1-100 v1.1', pb:'ProgramBench', fswe:'34 tasks'};
  for (const [k, text] of Object.entries(expect)) check(pages[k].includes(text), k + ' version changed, check source');
  // Cursor renamed the leaderboard, not the benchmark generation. Read the actual
  // heading rather than matching a historical version in its changelog or scripts.
  const headings = Array.from(pages.cb.replace(/<!--.*?-->|<script\b[^>]*>.*?<\/script>/gis, '')
    .matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gis), m =>
      m[1].replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;|&#xA0;/gi, ' ').replace(/\s+/g, ' ').trim());
  check(headings.length === 1 && /^(?:CursorBench|CodeBench) 4\.1$/.test(headings[0]),
    'cb version changed, check source');
  const scores = {};
  for (const key of ['vcb','vcb100','pb','cb']) scores[key] = tableScores(pages[key],key);
  scores.fswe = new Map();
  for (const row of props(pages.fswe, 'entries')[0].abs.mean) {
    if (row.harness === 'proximus') unique(scores.fswe, row.model, rounded(rounded(row.overall, 1, 100) / 100));
  }
  for (const key of ['fc','tb']) {
    scores[key] = new Map();
    for (const row of props(pages[key], 'initialModels')) {
      if (row.score != null) unique(scores[key], row.shortName, rounded(row.score));
    }
    check(scores[key].size, 'Empty AA evaluation ' + key);
  }
  scores.aa = props(pages.aa, 'initialModels');
  scores.swe = new Map();
  for (const row of [...props(pages.coding, 'rows'), ...props(pages.coding, 'benchmarkRows')]) {
    const swe = row.evals?.find(e => e.datasetIndexName === 'swe-atlas-qna');
    if (swe?.mean?.reward != null) unique(scores.swe, row.shortLabel, rounded(swe.mean.reward));
  }
  return scores;
}

const valsAlias = {
  'Muse Wonder Full':'Wonder Full', 'Muse Wonder':'Wonder', 'Muse Spark 1.3':'Muse Spark 1.3 Max',
  'GLM-5.3':'GLM 5.3', 'GLM-5.3 Flash':'GLM 5.3 Flash', 'Qwen3.8 Max 0902':'Qwen 3.8 Max 0902'
};

// CursorBench 4.1 dropped the generation numeral from these four published names.
// Keep the mapping explicit so that a future Gemini release never inherits old scores.
const cursorAlias = {
  'Gemini 4 Neon':'Gemini Neon', 'Gemini 4 Carbon':'Gemini Carbon',
  'Gemini 4 Hydrogen':'Gemini Hydrogen', 'Gemini 4 Argon':'Gemini Argon'
};

export function lookupName(model, key) {
  if (key === 'cb') return cursorAlias[model.name] ?? model.name.replace(/^Claude /, '');
  if (key === 'fswe') return model.name === 'Qwen3.8 Max 0902' ? 'Qwen3.8-Max-0902' : model.name;
  if (key === 'swe') return model.agent;
  return valsAlias[model.name] ?? model.name;
}

// FC/TB evaluation pages have a shorter list of variants. Only fall back to the same
// versioned metric on AA's leaderboard or exact model page, never a coding agent run.
export async function aaScores(model, boards, fetchModel) {
  const name = model.aaVariant;
  const row = boards.aa.find(r => r.shortName === name);
  const values = {fc:boards.fc.get(name), tb:boards.tb.get(name)};
  const sources = {fc:'fc', tb:'tb'};
  for (const [key, slug] of [['fc','frontiercode-2-0'], ['tb','terminalbench-4-1']]) {
    if (values[key] == null) {
      values[key] = row?.scores?.[slug];
      sources[key] = 'aa';
    }
  }
  if (Object.values(values).some(v => v == null)) {
    const slug = model.aaSlug || row?.release?.slug || model.id;
    check(/^[a-z0-9-]+$/.test(slug), 'Invalid model slug');
    const url = 'https://artificialanalysis.ai/models/' + slug;
    const page = await fetchModel(slug, url);
    // The generic index's version is independent of these standalone metrics.
    // Confirm the reviewed upstream generation and each benchmark before reading its field.
    check(page.includes('Intelligence Index v5.1.1'), 'Check AA source version for ' + name);
    const matches = props(page, 'initialModels').filter(r => r.shortName === name);
    const direct = new Map();
    for (const match of matches) {
      check(match.release?.slug === slug, 'Unexpected AA release for ' + name);
      for (const [key, title, fields] of [
        ['fc','FrontierCode-AA 2.0',['frontiercode20','frontierCode20']],
        ['tb','Terminal-Bench 4.1',['terminalBench41']]
      ]) {
        if (values[key] != null) continue;
        check(page.includes(title), 'Check AA benchmark version for ' + name + ' ' + key);
        for (const field of fields) {
          if (match[field] != null) unique(direct, key, rounded(match[field]));
        }
      }
    }
    for (const key of ['fc','tb']) {
      if (values[key] != null) continue;
      values[key] = direct.get(key);
      sources[key] = url;
    }
  }
  for (const key of ['fc','tb']) {
    check(values[key] != null, 'No AA ' + key + ' for ' + name);
    values[key] = rounded(values[key]);
  }
  return {values, sources};
}

const floors = {vcb100:.1983, fswe:.041, pb:0};
export async function readModel(model, boards, fetchModel, reference) {
  const historic = reference?.rows?.[model.id];
  check(historic?.variant === model.aaVariant, 'No approved historical AA v5.0.2 reference for ' + model.name);
  const aa = rounded(historic.value, 3, 100);
  const {values, sources} = await aaScores(model, boards, fetchModel);
  const metrics = {};
  const suggest = {};
  for (const k of KEYS) {
    metrics[k] = values[k] ?? boards[k].get(lookupName(model, k)) ?? null;
    if (k === 'cb' && Object.hasOwn(cursorAlias, model.name)) {
      const oldLabel = boards[k].get(model.name);
      check(metrics[k] == null || oldLabel == null || metrics[k] === oldLabel,
        'Ambiguous CursorBench aliases for ' + model.name);
      metrics[k] ??= oldLabel ?? null;
    }
    if (metrics[k] != null || k === 'cb') continue;
    check(Object.hasOwn(model.fit, k), 'No approved source for ' + model.name + ' ' + k);
    const ref = model.fit[k];
    const floor = floors[k];
    const rec = ref ? boards[k].get(ref[0]) : floor;
    check(rec != null, 'Missing fit reference for ' + model.name + ' ' + k);
    const pct = (rec * 100).toFixed(2) + '%';
    const src = ref ? ref[0] + ' 实测 ' + pct + '（' + ref[1] + '）' : '地底分 ' + pct;
    suggest[k] = {rec, floor, src};
  }
  return {aa, metrics, sources:{...sources, aa:historic.source}, suggest};
}
