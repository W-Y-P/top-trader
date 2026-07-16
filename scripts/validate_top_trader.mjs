#!/usr/bin/env node
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { retrieveAcrossTraders } from './retrieve_cases.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(__dirname, '..');

async function requireFile(relativePath) {
  const fullPath = path.join(SKILL_DIR, relativePath);
  await access(fullPath);
  return fullPath;
}

async function readJsonl(relativePath) {
  const fullPath = await requireFile(relativePath);
  const text = await readFile(fullPath, 'utf8');
  const rows = [];
  const ids = new Set();
  for (const [index, line] of text.split('\n').entries()) {
    if (!line.trim()) continue;
    let row;
    try {
      row = JSON.parse(line);
    } catch (error) {
      throw new Error(`${relativePath}:${index + 1}: ${error.message}`);
    }
    const id = row.case_id || row.id;
    if (id && ids.has(id)) throw new Error(`${relativePath}:${index + 1}: duplicate ID ${id}`);
    if (id) ids.add(id);
    if (!row.case_summary) throw new Error(`${relativePath}:${index + 1}: missing sanitized case_summary`);
    for (const forbidden of ['message', 'url', 'source', 'source_id', 'author_id', 'author_label', 'channel_label']) {
      if (Object.hasOwn(row, forbidden)) throw new Error(`${relativePath}:${index + 1}: public row contains ${forbidden}`);
    }
    const serialized = JSON.stringify(row);
    if (/\/Users\//.test(serialized) || /discord\.com\/channels\//.test(serialized) || /\b\d{15,20}\b/.test(serialized)) {
      throw new Error(`${relativePath}:${index + 1}: public row contains a sensitive identifier or path`);
    }
    rows.push(row);
  }
  if (!rows.length) throw new Error(`${relativePath}: no rows`);
  return rows.length;
}

const skillText = await readFile(await requireFile('SKILL.md'), 'utf8');
if (!skillText.startsWith('---\nname: top-trader\n')) throw new Error('SKILL.md frontmatter name is invalid');
if (skillText.includes('[TODO')) throw new Error('SKILL.md still contains TODO markers');
await requireFile('README.md');
await requireFile('references/universal-adapter.md');

const agentText = await readFile(await requireFile('agents/openai.yaml'), 'utf8');
if (!agentText.includes('$top-trader')) throw new Error('agents/openai.yaml default_prompt must mention $top-trader');

const registryPath = await requireFile('references/trader-registry.json');
const registry = JSON.parse(await readFile(registryPath, 'utf8'));
const expectedIds = ['bj', 'yekoi', 'fengge'];
const registryIds = registry.traders.map((item) => item.id);
if (expectedIds.some((id) => !registryIds.includes(id))) throw new Error('registry is missing a bundled trader');

const counts = {};
for (const id of expectedIds) {
  for (const suffix of ['profile.md', 'decision-framework.md', 'risk-and-positioning.md', 'case-schema.md', 'source-map.md', 'corpus-manifest.json']) {
    await requireFile(`references/${id}-${suffix}`);
  }
  await requireFile(`scripts/retrievers/${id}.mjs`);
  counts[id] = {
    casebook: await readJsonl(`references/${id}-casebook.jsonl`),
    evidence: await readJsonl(`references/${id}-evidence-index.jsonl`),
  };
}

const smokeQueries = [
  { trader: 'bj', query: 'BTC OI funding contract CVD spot CVD 轧空' },
  { trader: 'yekoi', query: 'BTC 4H 区间下沿 量价 spring SOS LPS' },
  { trader: 'fengge', query: 'BTC 大周期下跌 反弹还是反转 支撑阻力' },
  { trader: 'all', query: 'BTC 4H 区间下沿反弹 OI CVD 成交量 止损' },
];

for (const smoke of smokeQueries) {
  const result = await retrieveAcrossTraders({ ...smoke, top: 2 });
  if (result.groups.some((group) => !group.results.length)) {
    throw new Error(`smoke retrieval returned no cases: ${smoke.trader} / ${smoke.query}`);
  }
}

console.log(JSON.stringify({ status: 'ok', traders: expectedIds, counts, smoke_queries: smokeQueries.length }, null, 2));
