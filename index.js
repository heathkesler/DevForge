#!/usr/bin/env node
'use strict';

const { build } = require('./src/orchestrator');
const { listNiches } = require('./src/niches');

// ── CLI argument parsing ──────────────────────────────────────────────────────
const args = process.argv.slice(2);

if (args.includes('--list-niches')) {
  console.log('\nAvailable niches:\n');
  listNiches().forEach(n => console.log(`  ${n.icon}  ${n.slug.padEnd(12)} ${n.name}`));
  console.log();
  process.exit(0);
}

function getArg(flag, defaultVal = null) {
  const idx = args.findIndex(a => a.startsWith(`--${flag}=`));
  if (idx !== -1) return args[idx].split('=').slice(1).join('=');
  const flagIdx = args.indexOf(`--${flag}`);
  if (flagIdx !== -1 && args[flagIdx + 1]) return args[flagIdx + 1];
  return defaultVal;
}

const niche     = getArg('niche', 'general');
const outputDir = getArg('output', './output');
const revisions = parseInt(getArg('revisions', '1'), 10);

// Prompt: everything after --prompt= or remaining positional args
let prompt = getArg('prompt');
if (!prompt) {
  const positional = args.filter(a => !a.startsWith('--'));
  if (positional.length) prompt = positional.join(' ');
}

if (!prompt) {
  console.log(`
DevForge AI — Niche-Specialized AI Software Development Team
─────────────────────────────────────────────────────────────
Usage:
  node index.js --niche=<niche> --prompt="build me a..."
  node index.js --list-niches

Options:
  --niche=<slug>     Niche to target (default: general)
  --prompt="..."     What to build (required)
  --output=<dir>     Output directory (default: ./output)
  --revisions=<n>    Max PO revision loops (default: 1)
  --list-niches      Show available niches

Examples:
  node index.js --niche=medical --prompt="Build a patient portal with appointment scheduling and secure messaging"
  node index.js --niche=govtech --prompt="Build a contract management dashboard for federal contracting officers"
  node index.js --niche=fintech --prompt="Build a payment processing API with fraud detection"
`);
  process.exit(1);
}

// ── Run ───────────────────────────────────────────────────────────────────────
if (!process.env.ANTHROPIC_API_KEY) {
  console.error('\n❌ ANTHROPIC_API_KEY environment variable is not set.\n');
  console.error('  Set it before running:');
  console.error('  export ANTHROPIC_API_KEY=sk-ant-...\n');
  process.exit(1);
}

build({ prompt, niche, outputDir, maxRevisions: revisions })
  .then(({ outputPath }) => {
    console.log(`\n✅ Done. Output at: ${outputPath}\n`);
  })
  .catch(err => {
    console.error('\n❌ Build failed:', err.message);
    process.exit(1);
  });
