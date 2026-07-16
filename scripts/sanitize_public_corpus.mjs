#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(__dirname, '..');
const DEFAULT_FILES = [
  'references/bj-casebook.jsonl',
  'references/bj-evidence-index.jsonl',
  'references/yekoi-casebook.jsonl',
  'references/yekoi-evidence-index.jsonl',
  'references/fengge-casebook.jsonl',
  'references/fengge-evidence-index.jsonl',
];

const ALLOWED_CHANNEL_KEYS = new Set([
  'market_mainstream',
  'chart_requests',
  'position_execution',
  'trade_review',
  'youtube_wyckoff',
  'telegram_public_channel',
  'youtube_summary',
  'youtube_title',
]);

function sanitizeText(value, limit = 520) {
  const text = String(value || '')
    .replace(/https?:\/\/\S+/gi, '[source-link-removed]')
    .replace(/\/Users\/[^\s`"')]+/g, '[local-path-removed]')
    .replace(/<@!?\d+>/g, '[mention-removed]')
    .replace(/@[A-Za-z0-9_.-]{2,}/g, '[mention-removed]')
    .replace(/\b[A-Za-z][A-Za-z0-9_.-]{2,}\s*(?:老哥|老弟|兄弟|哥|姐)\b/gi, '[person-removed]')
    .replace(/\[person-removed\]\s*(?:老哥|老弟|兄弟|哥|姐)/g, '[person-removed]')
    .replace(/\b\d{15,20}\b/g, '[identifier-removed]')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > limit ? `${text.slice(0, limit - 1)}...` : text;
}

function dateOnly(value) {
  const match = String(value || '').match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : null;
}

function sanitizeRow(row) {
  const out = {};
  if (row.case_id) out.case_id = row.case_id;
  else if (row.id) out.id = row.id;
  if (row.origin) out.origin = row.origin;
  const timestamp = dateOnly(row.timestamp);
  if (timestamp) out.timestamp = timestamp;
  if (Number.isFinite(Number(row.score))) out.score = Number(row.score);
  if (row.assets) out.assets = row.assets;
  if (row.themes) out.themes = row.themes;
  if (row.actions) out.actions = row.actions;
  if (row.setup_type) out.setup_type = row.setup_type;
  if (Array.isArray(row.tags)) out.tags = row.tags.filter((tag) => !String(tag).startsWith('channel_'));
  if (ALLOWED_CHANNEL_KEYS.has(row.channel_key)) out.channel_key = row.channel_key;
  const summary = sanitizeText(row.case_summary || row.message || 'Historical case summary unavailable.');
  out.case_summary = summary || 'Historical case summary unavailable.';
  return out;
}

async function sanitizeFile(relativePath) {
  const fullPath = path.resolve(SKILL_DIR, relativePath);
  if (!fullPath.startsWith(`${SKILL_DIR}${path.sep}`)) throw new Error(`Path escapes skill directory: ${relativePath}`);
  const text = await readFile(fullPath, 'utf8');
  const rows = text.split('\n').filter(Boolean).map((line, index) => {
    try {
      return sanitizeRow(JSON.parse(line));
    } catch (error) {
      throw new Error(`${relativePath}:${index + 1}: ${error.message}`);
    }
  });
  await writeFile(fullPath, `${rows.map((row) => JSON.stringify(row)).join('\n')}\n`, 'utf8');
  return { file: relativePath, rows: rows.length };
}

const files = process.argv.slice(2);
const targets = files.length ? files : DEFAULT_FILES;
const results = [];
for (const file of targets) results.push(await sanitizeFile(file));
console.log(JSON.stringify({ status: 'ok', results }, null, 2));
