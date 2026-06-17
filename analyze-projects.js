#!/usr/bin/env node
// CTO project analysis — surveys all Heath projects and populates the Kanban board
// Usage: node analyze-projects.js
// Requires: ANTHROPIC_API_KEY env var OR key in a nearby .env file, kanban-board backend on localhost:4003

const fs = require('fs');
const path = require('path');
const { callClaude } = require('./src/claude');

const KANBAN_API = 'http://localhost:4003/api';

// Try to load ANTHROPIC_API_KEY from nearby .env files if not already set
if (!process.env.ANTHROPIC_API_KEY) {
  const candidates = [
    path.join(__dirname, '.env'),
    path.join(__dirname, '..', 'leadforge', '.env'),
    path.join(__dirname, '..', 'patronpulse', '.env'),
    path.join(process.env.HOME || process.env.USERPROFILE || '', '.env'),
  ];
  for (const f of candidates) {
    if (!fs.existsSync(f)) continue;
    const line = fs.readFileSync(f, 'utf8').split('\n')
      .find(l => l.startsWith('ANTHROPIC_API_KEY=') && l.split('=')[1]?.trim());
    if (line) {
      process.env.ANTHROPIC_API_KEY = line.split('=').slice(1).join('=').trim();
      console.log(`  🔑 Loaded ANTHROPIC_API_KEY from ${f}`);
      break;
    }
  }
}

const PROJECTS = [
  {
    name: 'BoxTribe',
    slug: 'boxtribe',
    description: `CrossFit gym management platform with multi-gym support.
Stack: Express/Node.js API, React web app, React Native mobile app, PostgreSQL, Grok AI for WOD generation.
Pages: CreateGym, Dashboard, GymSelect, Login, Register, Schedule.
Status: Core CRUD built. AI WOD generation integrated. Needs auth hardening, mobile polish, and deployment.`,
  },
  {
    name: 'FinanceTracker',
    slug: 'finance-tracker',
    description: `Self-hosted financial management app for freelancers.
Features: Time tracking with client/job management, invoice generation (PDF + email), bank transaction import (CSV) with auto-categorization, tax preparation reports, dark mode UI.
Stack: Node.js backend, React frontend, SQLite database.
Status: Core features implemented. Has backup script. Needs reporting improvements, multi-currency, and mobile-friendly UI.`,
  },
  {
    name: 'LeadForge',
    slug: 'leadforge',
    description: `AI-powered lead generation platform with SAM.gov integration.
Features: Multi-tenant SaaS, 12 industry niches, AI lead enrichment via Claude, SAM.gov gov contract data, usage tracking, Kanban pipeline stages, tiered plans (Starter/Growth/Pro/Enterprise).
Stack: Express/PostgreSQL backend, React frontend (single-file artifact).
Status: Core generation working. Needs proper React UI build pipeline, email nurture sequences, CRM integrations, and plan enforcement.`,
  },
  {
    name: 'PatronPulse',
    slug: 'patronpulse',
    description: `Cigar lounge SaaS with AI-powered patron experience.
Features: Multi-tenant, taste profile wizard, AI cigar recommendations (Claude haiku), AI drink pairings with "why it works" explanation, catalog with ratings/favorites, lounge admin dashboard (inventory, insights, targeted offers), GDPR consent, PII encryption.
Stack: Node.js/Express + PostgreSQL + Redis backend, React/Tailwind frontend, Docker Compose.
Status: Freshly DevForge-generated and deployed. Needs real-world QA, email/SMS notification system, mobile-friendly improvements, and lounge onboarding flow.`,
  },
  {
    name: 'ProjectionForge',
    slug: 'projection-forge',
    description: `AI-powered video/render project generation tool.
Pages: GenerationHistory, InstructionBuilder, NewProject, ProjectDetail, ProjectList, RenderPage, ZoneEditor.
Stack: Node.js backend, React frontend, Docker Compose.
Status: Core structure built. Needs performance optimization for render pipeline, export options, collaboration features, and usage analytics.`,
  },
  {
    name: 'TradePilot',
    slug: 'tradepilot',
    description: `Field service management platform for small HVAC teams.
Features: Customer management, job scheduling, invoicing, settings, mobile-friendly interface.
Pages: Customers, CustomerDetail, Jobs, JobDetail, Invoices, InvoiceDetail, Dashboard, Login, Settings.
Stack: Node.js/Express + PostgreSQL backend, React frontend, Docker Compose.
Status: Early development — scaffolded via DevForge. Needs job status workflow, technician scheduling, equipment tracking, and service history.`,
  },
  {
    name: 'VirtualHomeSuite',
    slug: 'virtual-home-suite',
    description: `Unified home management monorepo with modular architecture.
Modules: garage (Spring Boot, LLM parts search, Kafka, WebSocket), garden (Spring Boot, LLM assistant), kitchen (Spring Boot, vision AI food recognition), fitness (Spring Boot), budget (Spring Boot), kanban (Node.js).
Shell: React 19 + Vite 7 + Tailwind 4. API gateway: Express 5 + JWT auth.
Known gaps: budget/fitness not in dev docker-compose, no CI/CD, no test suite, garage module has legacy auth conflict.
Status: Active development. Multi-module platform with significant integration gaps.`,
  },
  {
    name: 'OpenClaw',
    slug: 'openclaw',
    description: `Personal AI assistant platform running on user's own devices.
Features: Multi-channel (WhatsApp, Telegram, Slack, Discord, Signal, iMessage, MS Teams, WebChat), voice (macOS/iOS/Android), live Canvas, skills system, plugin marketplace.
Stack: Node.js, multi-channel adapters, Anthropic Claude integration.
Status: Production platform — actively developed open-source project with Discord community and sponsors (OpenAI, Blacksmith, Convex).`,
  },
];

async function getColumns() {
  const res = await fetch(`${KANBAN_API}/columns`);
  if (!res.ok) throw new Error(`Failed to get columns: ${res.status}`);
  return res.json();
}

async function createTask(title, description, columnId) {
  const res = await fetch(`${KANBAN_API}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description, column_id: columnId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Failed to create task: ${res.status} — ${err.error || ''}`);
  }
  return res.json();
}

async function analyzeProject(project) {
  console.log(`\n🔍 Analyzing ${project.name}...`);

  const { result } = await callClaude({
    label: `CTO:${project.name}`,
    maxTokens: 2000,
    systemPrompt: `You are a CTO reviewing existing software projects to create actionable work tickets for a Kanban board.
Your job is to identify the highest-value next steps for product owners, architects, and developers.
Respond ONLY with valid JSON — no markdown fences, no preamble.`,
    messages: [
      {
        role: 'user',
        content: `Analyze this project and generate 5-8 actionable Kanban tickets.

PROJECT: ${project.name}
DESCRIPTION:
${project.description}

Generate tickets across these categories as appropriate: product features, technical debt, testing, DevOps/deployment, UX/design, documentation.

Each ticket should be specific and actionable — something a developer can pick up and implement.

Return this exact JSON:
{
  "tickets": [
    {
      "title": "[${project.name}] Short imperative title (max 60 chars)",
      "description": "2-3 sentence description of what needs to be done, why it matters, and any key technical notes.",
      "priority": "high|medium|low",
      "category": "feature|tech-debt|testing|devops|ux|docs"
    }
  ]
}`,
      },
    ],
  });

  return result.tickets || [];
}

async function main() {
  console.log('🚀 DevForge CTO — Project Analysis & Kanban Population');
  console.log('='.repeat(60));

  // Verify kanban is reachable
  const columns = await getColumns();
  const columnMap = {};
  columns.forEach(c => { columnMap[c.id] = c.title; });
  console.log(`\n✅ Kanban board connected — columns: ${Object.keys(columnMap).join(', ')}`);

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('\n❌ ANTHROPIC_API_KEY is not set. Please run:');
    console.error('   $env:ANTHROPIC_API_KEY = "sk-ant-..."');
    console.error('   then re-run: node analyze-projects.js');
    process.exit(1);
  }

  let totalCreated = 0;

  for (const project of PROJECTS) {
    try {
      const tickets = await analyzeProject(project);
      console.log(`  📋 Generated ${tickets.length} tickets`);

      for (const ticket of tickets) {
        // High priority → todo, medium/low → backlog
        const columnId = ticket.priority === 'high' ? 'todo' : 'backlog';
        const fullDescription = `[${ticket.category?.toUpperCase() || 'TASK'}] ${ticket.description}`;

        await createTask(ticket.title, fullDescription, columnId);
        console.log(`    ✓ ${ticket.priority.toUpperCase()} → ${columnMap[columnId]}: ${ticket.title}`);
        totalCreated++;

        await new Promise(r => setTimeout(r, 100));
      }
    } catch (err) {
      console.error(`  ❌ Error analyzing ${project.name}: ${err.message}`);
    }
  }

  console.log(`\n🎉 Done! Created ${totalCreated} tickets across ${PROJECTS.length} projects.`);
  console.log('👉 View board at http://localhost:3003');
}

main().catch(err => {
  console.error('Fatal:', err.message);
  process.exit(1);
});
