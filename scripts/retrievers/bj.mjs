#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(__dirname, '..', '..');
const CASEBOOK_PATH = path.join(SKILL_DIR, 'references', 'bj-casebook.jsonl');
const EVIDENCE_PATH = path.join(SKILL_DIR, 'references', 'bj-evidence-index.jsonl');

const QUERY_TAGS = [
  ['asset_btc', ['btc', '比特', '大餅', '大饼', 'bitcoin']],
  ['asset_eth', ['eth', '以太']],
  ['asset_sol', ['sol']],
  ['asset_mstr', ['mstr']],
  ['asset_crcl', ['crcl', 'circle']],
  ['asset_gold', ['gold', '黃金', '黄金']],
  ['asset_oil', ['oil', '原油']],
  ['asset_nasdaq', ['nasdaq', '納指', '纳指', '美股', 'qqq', 'ndx']],
  ['theme_positioning', ['倉位', '仓位', '進場', '进场', '總倉', '总仓', '比例', '加倉', '加仓', '減倉', '减仓', 'position', 'size']],
  ['theme_risk', ['止損', '止损', '容錯', '容错', '風險', '风险', 'protect', '保護', '保护', 'liquidation']],
  ['theme_take_profit', ['止盈', 'profit', '落袋', '賣飛', '卖飞']],
  ['theme_leverage', ['合約', '合约', '槓桿', '杠杆', 'leverage', 'futures']],
  ['theme_structure', ['結構', '结构', 'break', '突破', '破位', '回踩', 'retest', 'fakeout']],
  ['theme_liquidity', ['流動性', '流动性', 'funding', '資費', '费率', '費率', 'oi', 'open interest']],
  ['theme_macro', ['macro', '宏觀', '宏观', 'cpi', 'fomc', '加息', '減息', '降息', '美債', '美债']],
  ['theme_mindset', ['心態', '心态', 'panic', '慌', '焦慮', '焦虑']],
  ['action_wait', ['wait', '等', '等待', '不要急', '不做']],
  ['action_add', ['add', '加倉', '加仓', '追多', '追空']],
  ['action_reduce', ['reduce', '減倉', '减仓', '止盈', '平倉', '平仓']],
];

function usage() {
  return [
    'Usage: node retrieve_cases.mjs --query <text> [--top 5] [--json] [--evidence]',
    '',
    'Options:',
    '  --query <text>      Trading setup or keywords to search',
    '  --top <n>           Number of results. Default: 5',
    '  --json              Emit JSON instead of markdown',
    '  --evidence          Search the full bundled evidence index instead of casebook',
    '  --help              Show help',
  ].join('\n');
}

function parseArgs(argv) {
  const out = { top: 5, json: false, evidence: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      const value = argv[i + 1];
      if (!value || value.startsWith('--')) throw new Error(`Missing value for ${arg}`);
      i += 1;
      return value;
    };
    if (arg === '--query' || arg === '-q') out.query = next();
    else if (arg === '--top' || arg === '-n') out.top = Number(next());
    else if (arg === '--json') out.json = true;
    else if (arg === '--evidence') out.evidence = true;
    else if (arg === '--help' || arg === '-h') out.help = true;
    else throw new Error(`Unknown option: ${arg}`);
  }
  return out;
}

async function readJsonl(filePath) {
  const text = await readFile(filePath, 'utf8');
  return text.split('\n').filter(Boolean).map((line) => JSON.parse(line));
}

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/倉/g, '仓')
    .replace(/進/g, '进')
    .replace(/場/g, '场')
    .replace(/點/g, '点')
    .replace(/總/g, '总')
    .replace(/損/g, '损')
    .replace(/寬/g, '宽')
    .replace(/價/g, '价')
    .replace(/與/g, '与')
    .replace(/參/g, '参')
    .replace(/劃/g, '划')
    .replace(/計/g, '计')
    .replace(/劃/g, '划')
    .replace(/對/g, '对')
    .replace(/沖/g, '冲')
    .replace(/組/g, '组')
    .replace(/個/g, '个')
    .replace(/槓/g, '杠')
    .replace(/風/g, '风')
    .replace(/險/g, '险')
    .replace(/調/g, '调')
    .replace(/錯/g, '错')
    .replace(/認/g, '认')
    .replace(/為/g, '为');
}

function inferTags(query) {
  const lower = normalize(query);
  const tags = [];
  for (const [tag, words] of QUERY_TAGS) {
    if (words.some((word) => lower.includes(word.toLowerCase()))) tags.push(tag);
  }
  return tags;
}

function queryTokens(query) {
  const lower = normalize(query);
  const ascii = lower.match(/[a-z0-9._/-]{2,}/g) || [];
  const cjk = [...lower.matchAll(/[\u4e00-\u9fff]{2,}/g)].map((m) => m[0]);
  const cjkBigrams = [];
  for (const chunk of cjk) {
    for (let i = 0; i < chunk.length - 1; i += 1) cjkBigrams.push(chunk.slice(i, i + 2));
  }
  return [...new Set([...ascii, ...cjk, ...cjkBigrams])].filter((token) => token.length >= 2);
}

function scoreRow(row, query, tags, tokens) {
  const rowText = normalize(`${row.case_summary || ''}\n${row.message || ''}`);
  const normalizedQuery = normalize(query);
  const rowTags = new Set(row.tags || []);
  let score = 0;
  for (const tag of tags) {
    if (rowTags.has(tag)) score += 8;
  }
  for (const token of tokens) {
    if (rowText.includes(token)) score += token.length >= 4 ? 3 : 1;
  }
  if (row.origin === 'core_trading_corpus') score += 2;
  if (row.origin === 'core_trading_corpus_recent') score += 5;
  if (/(进场|入场|理想|容错|总仓|止损|仓位|比例|position|size|entry)/i.test(normalizedQuery)
    && String(row.timestamp || '') >= '2026-06-26T10:00:00') {
    score += 7;
  }
  score += Math.min(Number(row.score || 0), 30) / 6;
  if (normalizedQuery.includes('左') && normalize(row.setup_type).includes('left')) score += 5;
  if (normalizedQuery.includes('右') && normalize(row.setup_type).includes('right')) score += 5;
  return score;
}

export async function retrieveCases({ query, top = 5, evidence = false }) {
  if (!query) throw new Error('Missing --query');
  const filePath = evidence ? EVIDENCE_PATH : CASEBOOK_PATH;
  const rows = await readJsonl(filePath);
  const tags = inferTags(query);
  const tokens = queryTokens(query);
  return rows
    .map((row) => ({ ...row, retrieval_score: scoreRow(row, query, tags, tokens) }))
    .filter((row) => row.retrieval_score > 0)
    .sort((a, b) => b.retrieval_score - a.retrieval_score || Number(b.score || 0) - Number(a.score || 0))
    .slice(0, top);
}

function clip(text, limit = 360) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length > limit ? `${clean.slice(0, limit - 1)}…` : clean;
}

function toMarkdown(rows) {
  if (!rows.length) return 'No matching BJ cases found.\n';
  return `${rows.map((row, index) => [
    `## ${index + 1}. ${row.case_id || row.id} (${row.timestamp})`,
    '',
    `- retrieval_score: ${row.retrieval_score.toFixed(2)}`,
    `- source_id: ${row.source_id || row.id || 'n/a'}`,
    `- origin: ${row.origin || 'evidence_index'}`,
    `- assets: ${(row.assets || []).join(', ') || 'n/a'}`,
    `- themes: ${(row.themes || []).join(', ') || 'n/a'}`,
    `- actions: ${(row.actions || []).join(', ') || 'n/a'}`,
    `- tags: ${(row.tags || []).join(' ')}`,
    row.case_summary ? `- summary: ${row.case_summary}` : '',
    '',
    clip(row.message),
  ].filter(Boolean).join('\n')).join('\n\n')}\n`;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(usage());
    return;
  }
  const rows = await retrieveCases(options);
  if (options.json) console.log(JSON.stringify(rows, null, 2));
  else console.log(toMarkdown(rows));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
