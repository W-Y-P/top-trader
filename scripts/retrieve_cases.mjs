#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
import { retrieveCases as retrieveBj } from './retrievers/bj.mjs';
import { retrieveCases as retrieveYekoi } from './retrievers/yekoi.mjs';
import { retrieveCases as retrieveFengge } from './retrievers/fengge.mjs';

const TRADERS = {
  bj: { displayName: 'BJ', retrieve: retrieveBj },
  yekoi: { displayName: 'Yekoi', retrieve: retrieveYekoi },
  fengge: { displayName: '峰哥', retrieve: retrieveFengge },
};

function usage() {
  return [
    'Usage: node retrieve_cases.mjs --query <text> [--trader all|bj,yekoi,fengge] [--top 3] [--json] [--evidence]',
    '',
    'Options:',
    '  --query, -q <text>       Trading setup or keywords',
    '  --trader, -t <ids>       all or comma-separated trader IDs. Default: all',
    '  --top, -n <number>       Results per trader. Default: 3',
    '  --evidence               Search full evidence indexes instead of casebooks',
    '  --json                   Emit JSON',
    '  --help, -h               Show help',
  ].join('\n');
}

function parseArgs(argv) {
  const options = { trader: 'all', top: 3, json: false, evidence: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = () => {
      const value = argv[index + 1];
      if (!value || value.startsWith('--')) throw new Error(`Missing value for ${arg}`);
      index += 1;
      return value;
    };
    if (arg === '--query' || arg === '-q') options.query = next();
    else if (arg === '--trader' || arg === '-t') options.trader = next();
    else if (arg === '--top' || arg === '-n') options.top = Number(next());
    else if (arg === '--evidence') options.evidence = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else throw new Error(`Unknown option: ${arg}`);
  }
  if (!options.help && !options.query) throw new Error('Missing --query');
  if (!Number.isInteger(options.top) || options.top < 1 || options.top > 20) {
    throw new Error('--top must be an integer from 1 to 20');
  }
  return options;
}

function selectedTraderIds(value) {
  const ids = value === 'all' ? Object.keys(TRADERS) : value.split(',').map((id) => id.trim()).filter(Boolean);
  const unique = [...new Set(ids)];
  const invalid = unique.filter((id) => !TRADERS[id]);
  if (invalid.length) throw new Error(`Unknown trader: ${invalid.join(', ')}. Available: ${Object.keys(TRADERS).join(', ')}`);
  return unique;
}

export async function retrieveAcrossTraders({ query, trader = 'all', top = 3, evidence = false }) {
  const ids = selectedTraderIds(trader);
  const groups = await Promise.all(ids.map(async (id) => {
    const config = TRADERS[id];
    const rows = await config.retrieve({ query, top, evidence });
    return {
      trader: id,
      display_name: config.displayName,
      results: rows.map((row) => ({ ...row, trader: id, scoped_case_id: `${id}/${row.case_id || row.id}` })),
    };
  }));
  return { query, source: evidence ? 'evidence_index' : 'casebook', top_per_trader: top, groups };
}

function clip(value, limit = 360) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  return text.length > limit ? `${text.slice(0, limit - 1)}...` : text;
}

function toMarkdown(payload) {
  const sections = payload.groups.map((group) => {
    if (!group.results.length) return `# ${group.display_name}\n\nNo matching cases found.`;
    const rows = group.results.map((row, index) => [
      `## ${index + 1}. ${row.scoped_case_id} (${row.timestamp || 'timestamp unavailable'})`,
      '',
      `- retrieval_score: ${Number(row.retrieval_score || 0).toFixed(2)} (compare only within this trader)`,
      `- origin: ${row.origin || 'n/a'}`,
      row.channel_label || row.channel ? `- channel: ${row.channel_label || row.channel}` : '',
      row.case_summary ? `- summary: ${clip(row.case_summary, 480)}` : '',
      row.url ? `- url: ${row.url}` : '',
      '',
      clip(row.message),
    ].filter(Boolean).join('\n')).join('\n\n');
    return `# ${group.display_name}\n\n${rows}`;
  });
  return `${sections.join('\n\n')}\n`;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(usage());
    return;
  }
  const payload = await retrieveAcrossTraders(options);
  console.log(options.json ? JSON.stringify(payload, null, 2) : toMarkdown(payload));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
