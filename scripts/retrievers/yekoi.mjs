#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(__dirname, '..', '..');
const CASEBOOK_PATH = path.join(SKILL_DIR, 'references', 'yekoi-casebook.jsonl');
const EVIDENCE_PATH = path.join(SKILL_DIR, 'references', 'yekoi-evidence-index.jsonl');

const QUERY_TAGS = [
  ['asset_btc', ['btc', 'bitcoin', '比特', '大饼', '大餅']],
  ['asset_eth', ['eth', '以太']],
  ['asset_sol', ['sol']],
  ['asset_us_equity', ['美股', '股票', 'nasdaq', '纳指', '納指', 'qqq', 'ndx', 'mstr', 'coin']],
  ['theme_wyckoff', ['wyckoff', '威科夫', '吸筹', '吸籌', '派发', '派發', '再吸筹', '再派发']],
  ['theme_volume_price', ['量价', '量價', '成交量', '放量', '缩量', '縮量', '需求', '供应', '供應']],
  ['theme_structure', ['结构', '結構', '阶段', '階段', '区间', '區間', '趋势', '趨勢', '通道', '支撑', '支撐', '阻力']],
  ['theme_execution', ['进场', '進場', '入场', '入場', '买点', '買點', '卖点', '賣點', '加仓', '加倉', '减仓', '減倉', '止损', '止損', '止盈']],
  ['theme_mindset', ['心态', '心態', '挨打', '复盘', '復盤', '恐惧', '恐懼', '焦虑', '焦慮', '拿不住']],
  ['theme_market', ['大盘', '大盤', '主流', '山寨', 'alt', '市场', '市場', '风险偏好', '風險偏好']],
  ['wyckoff_accumulation', ['吸筹', '吸籌', 'spring', 'sc', 'sos', 'lps', '二测', '二測', '回踩']],
  ['wyckoff_distribution', ['派发', '派發', 'distribution', 'utad', 'ut', 'sow', 'lpsy', '上冲', '上衝', '出货', '出貨']],
  ['wyckoff_law', ['三大原则', '三大原則', '供需', '因果', '努力', '结果', '結果']],
  ['risk_control', ['仓位', '倉位', '风控', '風控', '风险', '風險', '止损', '止損', '容错', '容錯', '杠杆', '槓桿', '合约', '合約']],
  ['action_wait', ['等', '等待', '观察', '觀察', '不做', '别急', '別急', '看戏', '看戲']],
  ['trade_review', ['复盘', '復盤', '回顾', '回顧', '案例', '错', '錯', '为什么', '為什麼']],
  ['source_youtube', ['课程', '課程', '教学', '教學', '视频', '影片', 'youtube']],
];

const TAG_TO_ASSET = {
  asset_btc: 'BTC',
  asset_eth: 'ETH',
  asset_sol: 'SOL',
  asset_us_equity: 'US equities',
};

const TAG_TO_THEME = {
  theme_wyckoff: 'Wyckoff',
  theme_volume_price: 'volume-price',
  theme_structure: 'structure',
  theme_execution: 'execution',
  theme_mindset: 'mindset',
  theme_market: 'market context',
  wyckoff_accumulation: 'accumulation',
  wyckoff_distribution: 'distribution',
  wyckoff_law: 'Wyckoff laws',
  risk_control: 'risk control',
  trade_review: 'trade review',
};

const TAG_TO_ACTION = {
  action_wait: 'wait',
  risk_control: 'risk control',
  theme_execution: 'execute',
  trade_review: 'review',
};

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
    .replace(/為/g, '为')
    .replace(/發/g, '发')
    .replace(/籌/g, '筹')
    .replace(/趨/g, '趋')
    .replace(/勢/g, '势')
    .replace(/區/g, '区')
    .replace(/間/g, '间')
    .replace(/撐/g, '撑')
    .replace(/縮/g, '缩')
    .replace(/復/g, '复')
    .replace(/盤/g, '盘')
    .replace(/觀/g, '观')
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
  const actions = [...new Set(rowTags.map((tag) => TAG_TO_ACTION[tag]).filter(Boolean))];
  let setup_type = 'unclear';
  if (rowTags.includes('wyckoff_accumulation')) setup_type = 'accumulation';
  if (rowTags.includes('wyckoff_distribution')) setup_type = setup_type === 'accumulation' ? 'accumulation_or_distribution' : 'distribution';
  if (text.includes('阶段b') || text.includes('stage b') || text.includes('区间')) setup_type = setup_type === 'unclear' ? 'range_stage_b' : `${setup_type}_range`;
  if (text.includes('右侧') || text.includes('确认') || text.includes('確認')) actions.push('right-side confirmation');
  if (text.includes('左侧') || text.includes('支撑位置') || text.includes('支撑位')) actions.push('left-side probe');
  if (text.includes('止损') || text.includes('风控')) actions.push('risk control');
  return {
    ...row,
    assets: [...new Set(assets)],
    themes: [...new Set(themes)],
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
  if (row.origin === 'discord') score += 2;
  if (row.origin === 'youtube' && (tags.includes('theme_wyckoff') || tags.includes('source_youtube'))) score += 5;
  if (tags.includes('theme_market') && row.channel_key === 'market_mainstream') score += 6;
  if (tags.includes('theme_execution') && ['chart_requests', 'position_execution', 'trade_review'].includes(row.channel_key)) score += 5;
  if ((normalizedQuery.includes('吸筹') || normalizedQuery.includes('spring') || normalizedQuery.includes('lps')) && rowTags.has('wyckoff_accumulation')) score += 6;
  if ((normalizedQuery.includes('派发') || normalizedQuery.includes('utad') || normalizedQuery.includes('lpsy') || normalizedQuery.includes('做空')) && rowTags.has('wyckoff_distribution')) score += 6;
  if (normalizedQuery.includes('左侧') && row.actions.includes('left-side probe')) score += 5;
  if (normalizedQuery.includes('右侧') && row.actions.includes('right-side confirmation')) score += 5;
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

function clip(text, limit = 420) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length > limit ? `${clean.slice(0, limit - 1)}...` : clean;
}

function toMarkdown(rows) {
  if (!rows.length) return 'No matching Yekoi cases found.\n';
  return `${rows.map((row, index) => [
    `## ${index + 1}. ${row.case_id || row.id} (${row.timestamp})`,
    '',
    `- retrieval_score: ${row.retrieval_score.toFixed(2)}`,
    `- source_id: ${row.source_id || row.id || 'n/a'}`,
    `- origin: ${row.origin || 'evidence_index'}`,
    `- channel: ${row.channel_label || row.channel_key || 'n/a'}`,
    `- assets: ${(row.assets || []).join(', ') || 'n/a'}`,
    `- themes: ${(row.themes || []).join(', ') || 'n/a'}`,
    `- actions: ${(row.actions || []).join(', ') || 'n/a'}`,
    `- setup_type: ${row.setup_type || 'n/a'}`,
    `- tags: ${(row.tags || []).join(' ')}`,
    row.url ? `- url: ${row.url}` : '',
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
