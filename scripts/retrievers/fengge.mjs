#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(__dirname, '..', '..');
const CASEBOOK_PATH = path.join(SKILL_DIR, 'references', 'fengge-casebook.jsonl');
const EVIDENCE_PATH = path.join(SKILL_DIR, 'references', 'fengge-evidence-index.jsonl');

const QUERY_TAGS = [
  ['asset_btc', ['btc', 'bitcoin', '比特', '大饼', '大餅']],
  ['asset_eth', ['eth', '以太']],
  ['asset_macro', ['美元指数', 'dxy', '黄金', '白银', '美联储', 'cpi', '非农']],
  ['theme_structure', ['结构', '趋势', '通道', '颈线', '头肩', '底部', '顶部', '熊旗', '收敛']],
  ['theme_levels', ['支撑', '阻力', '压力', '前高', '前低', '卖区', '买区', '目标']],
  ['theme_break', ['突破', '破位', '跌破', '站稳', '收回', '下破']],
  ['theme_bounce', ['反弹', '反转', '修复', '回调', '筑底']],
  ['theme_short_bias', ['空', '高空', '做空', '空单', '看跌', '暴跌', '反弹结束']],
  ['theme_long_bias', ['多', '低多', '做多', '多单', '看涨', '抄底']],
  ['theme_multitimeframe', ['周线', '日线', '4小时', '四小时', '1小时', '大周期', '中期', '短期']],
  ['theme_indicator', ['macd', '布林', '均线', 'm20', '0.618', '黄金分割']],
  ['theme_risk', ['止损', '仓位', '风控', '防守', '强平', '重仓', '梭哈']],
  ['theme_plan', ['计划', '剧本', '如果', '否则', '不破', '等待', '关注', '错过']],
  ['theme_mindset', ['情绪', '贪欲', '别急', '不要追', '计划交易', '交易计划']],
  ['source_youtube', ['视频', 'youtube', '本期视频']],
];

const TAG_TO_ASSET = {
  asset_btc: 'BTC',
  asset_eth: 'ETH',
  asset_macro: 'macro/commodities',
};

const TAG_TO_THEME = {
  theme_structure: 'structure',
  theme_levels: 'levels',
  theme_break: 'break/reclaim',
  theme_bounce: 'rebound/reversal',
  theme_short_bias: 'short bias',
  theme_long_bias: 'long bias',
  theme_multitimeframe: 'multi-timeframe',
  theme_indicator: 'indicator confirmation',
  theme_risk: 'risk control',
  theme_plan: 'scenario plan',
  theme_mindset: 'mindset',
  source_youtube: 'youtube grounding',
};

function usage() {
  return [
    'Usage: node retrieve_cases.mjs --query <text> [--top 5] [--json] [--evidence]',
    '',
    'Options:',
    '  --query <text>      Trading setup or keywords to search',
    '  --top <n>           Number of results. Default: 5',
    '  --json              Emit JSON instead of markdown',
    '  --evidence          Search the full evidence index instead of casebook',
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
  return text.split('\n').filter(Boolean).map((line, index) => {
    try {
      return JSON.parse(line);
    } catch (error) {
      throw new Error(`${filePath}:${index + 1} invalid JSON: ${error.message}`);
    }
  });
}

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/倉/g, '仓')
    .replace(/風/g, '风')
    .replace(/險/g, '险')
    .replace(/損/g, '损')
    .replace(/壓/g, '压')
    .replace(/區/g, '区')
    .replace(/間/g, '间')
    .replace(/趨/g, '趋')
    .replace(/勢/g, '势')
    .replace(/撐/g, '撑')
    .replace(/價/g, '价')
    .replace(/點/g, '点')
    .replace(/別/g, '别');
}

function inferTags(query) {
  const lower = normalize(query);
  const tags = [];
  for (const [tag, words] of QUERY_TAGS) {
    if (words.some((word) => lower.includes(normalize(word)))) tags.push(tag);
  }
  return tags;
}

function queryTokens(query) {
  const lower = normalize(query);
  const ascii = lower.match(/[a-z0-9._/-]{2,}/g) || [];
  const cjk = [...lower.matchAll(/[\u4e00-\u9fff]{2,}/g)].map((match) => match[0]);
  const cjkBigrams = [];
  for (const chunk of cjk) {
    for (let i = 0; i < chunk.length - 1; i += 1) cjkBigrams.push(chunk.slice(i, i + 2));
  }
  return [...new Set([...ascii, ...cjk, ...cjkBigrams])].filter((token) => token.length >= 2);
}

function derivedFields(row) {
  const rowTags = row.tags || [];
  const text = normalize(`${row.case_summary || ''}\n${row.message || ''}`);
  const assets = [...new Set(rowTags.map((tag) => TAG_TO_ASSET[tag]).filter(Boolean))];
  const themes = [...new Set(rowTags.map((tag) => TAG_TO_THEME[tag]).filter(Boolean))];
  const actions = [];
  if (rowTags.includes('theme_short_bias')) actions.push('short/reduce long');
  if (rowTags.includes('theme_long_bias')) actions.push('long/rebound');
  if (rowTags.includes('theme_risk')) actions.push('risk control');
  if (rowTags.includes('theme_plan')) actions.push('scenario plan');
  if (text.includes('等待') || text.includes('不建议') || text.includes('不要追')) actions.push('wait');
  let setup_type = 'unclear';
  if (text.includes('反弹结束') || text.includes('熊旗')) setup_type = 'rebound_failure';
  else if (text.includes('通道') && (text.includes('跌破') || text.includes('破位'))) setup_type = 'channel_break';
  else if (text.includes('底部') || text.includes('筑底')) setup_type = 'bottom_or_reversal_candidate';
  else if (text.includes('支撑') || text.includes('阻力')) setup_type = 'level_decision';
  else if (text.includes('止损') || text.includes('仓位')) setup_type = 'risk_management';
  return {
    ...row,
    assets,
    themes,
    actions: [...new Set(actions)],
    setup_type,
  };
}

function scoreRow(rawRow, query, tags, tokens) {
  const row = derivedFields(rawRow);
  const rowText = normalize(`${row.case_summary || ''}\n${row.message || ''}\n${row.channel_label || ''}`);
  const normalizedQuery = normalize(query);
  const rowTags = new Set(row.tags || []);
  let score = 0;
  for (const tag of tags) {
    if (rowTags.has(tag)) score += 9;
  }
  for (const token of tokens) {
    if (rowText.includes(token)) score += token.length >= 4 ? 3 : 1;
  }
  if (row.origin === 'youtube_summary') score += 3;
  if (row.origin === 'youtube_title') score -= 3;
  if (tags.includes('theme_risk') && rowTags.has('theme_risk')) score += 5;
  if (tags.includes('theme_bounce') && rowTags.has('theme_bounce')) score += 5;
  if (tags.includes('theme_break') && rowTags.has('theme_break')) score += 5;
  if ((normalizedQuery.includes('空') || normalizedQuery.includes('跌')) && rowTags.has('theme_short_bias')) score += 5;
  if ((normalizedQuery.includes('多') || normalizedQuery.includes('反弹')) && rowTags.has('theme_long_bias')) score += 4;
  score += Math.min(Number(row.score || 0), 40) / 8;
  return score;
}

export async function retrieveCases({ query, top = 5, evidence = false }) {
  if (!query) throw new Error('Missing --query');
  const filePath = evidence ? EVIDENCE_PATH : CASEBOOK_PATH;
  const rows = await readJsonl(filePath);
  const tags = inferTags(query);
  const tokens = queryTokens(query);
  return rows
    .map((row) => {
      const enriched = derivedFields(row);
      return { ...enriched, retrieval_score: scoreRow(enriched, query, tags, tokens) };
    })
    .filter((row) => row.retrieval_score > 0)
    .sort((a, b) => b.retrieval_score - a.retrieval_score || Number(b.score || 0) - Number(a.score || 0))
    .slice(0, top);
}

function toMarkdown(rows, query) {
  const lines = [`# Fengge Case Retrieval`, '', `Query: ${query}`, ''];
  if (!rows.length) {
    lines.push('No matching cases found.');
    return lines.join('\n');
  }
  rows.forEach((row, index) => {
    lines.push(`## ${index + 1}. ${row.case_id || row.source_id} (${row.origin}, score ${row.retrieval_score.toFixed(1)})`);
    lines.push(`- Time: ${row.timestamp || 'n/a'}`);
    lines.push(`- Setup: ${row.setup_type}`);
    lines.push(`- Assets: ${row.assets.join(', ') || 'n/a'}`);
    lines.push(`- Themes: ${row.themes.join(', ') || 'n/a'}`);
    lines.push(`- Actions: ${row.actions.join(', ') || 'n/a'}`);
    if (row.url) lines.push(`- URL: ${row.url}`);
    lines.push(`- Summary: ${row.case_summary}`);
    lines.push('');
  });
  return lines.join('\n');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(usage());
    return;
  }
  const rows = await retrieveCases(args);
  if (args.json) console.log(JSON.stringify(rows, null, 2));
  else console.log(toMarkdown(rows, args.query));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
