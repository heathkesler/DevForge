#!/usr/bin/env node
// Populates the Kanban board with CTO-analyzed tickets for all projects.
// No API key required — tickets are pre-analyzed.
// Usage: node seed-kanban.js

const KANBAN_API = 'http://localhost:4003/api';

const TICKETS = [
  // ─── BoxTribe ───────────────────────────────────────────────────────────────
  {
    title: '[BoxTribe] Add JWT refresh token rotation & logout',
    description: '[TECH-DEBT] Access tokens have no rotation strategy and logout is not invalidating tokens server-side. Implement refresh token rotation with Redis denylist so stolen tokens are short-lived. Critical for a multi-gym platform.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[BoxTribe] Build WOD scheduling calendar view',
    description: '[FEATURE] The Schedule page exists but needs a full weekly/monthly calendar UI. Coaches need to publish WODs in advance and members need to see upcoming classes. Use a lightweight calendar component with drag-to-reschedule.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[BoxTribe] Add member attendance check-in/check-out',
    description: '[FEATURE] Members should be able to RSVP and check into classes. Admin dashboard needs attendance history per member and per class. Required for capacity management and billing.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[BoxTribe] React Native mobile — push notifications',
    description: '[FEATURE] Mobile app needs push notifications for WOD drops, class reminders, and coach announcements. Integrate Expo notifications with a backend notification service.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[BoxTribe] Write Playwright e2e tests for core flows',
    description: '[TESTING] No automated tests exist. Cover: gym creation, member registration, WOD post, class RSVP, admin dashboard. Required before production deployment.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[BoxTribe] Deploy to EC2 with Docker Compose production config',
    description: '[DEVOPS] Create production docker-compose.prod.yml with Nginx reverse proxy, SSL via Certbot, and PostgreSQL backups. Deploy alongside other services on EC2 instance.',
    priority: 'medium',
    column_id: 'backlog',
  },

  // ─── FinanceTracker ─────────────────────────────────────────────────────────
  {
    title: '[FinanceTracker] Add P&L and cash flow dashboard charts',
    description: '[FEATURE] Dashboard currently lacks visual reporting. Add monthly P&L chart, cash flow timeline, and top expense categories. Use Chart.js or Recharts with date-range filtering.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[FinanceTracker] Build estimated quarterly tax calculator',
    description: '[FEATURE] Freelancers need to estimate quarterly tax payments. Build a calculator that pulls YTD income, applies self-employment tax rate + estimated income tax bracket, and shows quarterly payment due dates.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[FinanceTracker] Improve CSV bank import — fuzzy category matching',
    description: '[FEATURE] Current auto-categorization is rule-based. Add fuzzy merchant name matching (e.g., "AMZN MKTP" → Amazon/Office Supplies) and let users confirm or correct categories. Persist learned rules.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[FinanceTracker] Add multi-currency support with exchange rates',
    description: '[FEATURE] Freelancers with international clients bill in multiple currencies. Add currency field to invoices and time entries, with exchange rate fetching (ECB or fixer.io) and base-currency reporting.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[FinanceTracker] Validate and schedule automated backup script',
    description: '[DEVOPS] backup.ps1 script exists but has no error handling or notification on failure. Add result logging, email alert on failure, and validate the script runs correctly in production Docker environment.',
    priority: 'medium',
    column_id: 'backlog',
  },

  // ─── LeadForge ──────────────────────────────────────────────────────────────
  {
    title: '[LeadForge] Build standalone React frontend with Vite',
    description: '[TECH-DEBT] Frontend is a single-file JSX artifact not in a proper build pipeline. Scaffold a Vite/React project, split into components, and wire to the existing API. Required for maintainability.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[LeadForge] Enforce plan limits on lead generation runs',
    description: '[FEATURE] Plan tiers (Starter/Growth/Pro/Enterprise) are defined in DB but limits are not enforced server-side. Add middleware to check monthly lead count against plan tier and return 402 when exceeded.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[LeadForge] Build email nurture sequence for saved leads',
    description: '[FEATURE] Leads are generated and saved but there is no follow-up workflow. Build an email sequence system: define cadence templates per niche, schedule sends via queue, and track open/click rates.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[LeadForge] Add Salesforce / HubSpot CRM export',
    description: '[FEATURE] Users need to push qualified leads into their existing CRM. Build OAuth integrations with Salesforce and HubSpot to sync lead records. This is a key conversion driver for Growth/Pro plans.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[LeadForge] Implement Stripe billing for paid plans',
    description: '[FEATURE] No billing system exists — all users get free access. Integrate Stripe Checkout for plan upgrades, handle webhooks for subscription events, and gate features behind plan checks.',
    priority: 'high',
    column_id: 'todo',
  },

  // ─── PatronPulse ────────────────────────────────────────────────────────────
  {
    title: '[PatronPulse] QA all patron flows end-to-end',
    description: '[TESTING] App was DevForge-generated — needs full QA pass: registration, taste profile wizard, AI recommendations, drink pairings, catalog browsing, ratings/favorites, offers. Document and fix any bugs found.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[PatronPulse] Build lounge onboarding flow for new tenants',
    description: '[FEATURE] New lounges currently need manual DB seeding. Build a self-serve onboarding: sign up as lounge admin, create tenant slug, upload logo, add initial inventory. Reduces setup friction to zero.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[PatronPulse] Add email/SMS notifications for offers and events',
    description: '[FEATURE] Lounge admins can create targeted offers but patrons have no notification path. Integrate SendGrid for email and Twilio for SMS. Add patron notification preferences to the profile page.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[PatronPulse] Mobile-optimize taste profile wizard and catalog',
    description: '[UX] Current UI is desktop-first. Lounge patrons browse on phones. Improve mobile breakpoints, increase touch target sizes, and make the cigar catalog card grid stack gracefully on small screens.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[PatronPulse] Add patron loyalty points and tier system',
    description: '[FEATURE] Lounges need a retention mechanic. Build a points system: earn points per purchase, visit, and review. Define Bronze/Silver/Gold tiers with perks. Expose points balance on patron profile.',
    priority: 'low',
    column_id: 'backlog',
  },

  // ─── ProjectionForge ────────────────────────────────────────────────────────
  {
    title: '[ProjectionForge] Add render progress tracking with WebSocket',
    description: '[FEATURE] Render jobs run async but there is no progress UI. Add WebSocket server-push for render status updates (queued → processing → complete/error) so users see live progress without polling.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[ProjectionForge] Build export pipeline (MP4, PNG sequence, PDF)',
    description: '[FEATURE] RenderPage exists but export options are unclear. Build a configurable export pipeline: MP4 video, PNG frame sequence, and PDF storyboard. Queue heavy exports as background jobs.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[ProjectionForge] Add project collaboration — share & comment',
    description: '[FEATURE] Projects are single-user. Add share-by-link with viewer/editor roles and inline comments on zones. Required for agency use-case where clients review renders.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[ProjectionForge] Implement usage analytics dashboard',
    description: '[FEATURE] No visibility into how the tool is used. Track: renders per day, popular instruction types, average render time, error rates. Surface this in an admin analytics page.',
    priority: 'low',
    column_id: 'backlog',
  },

  // ─── TradePilot ─────────────────────────────────────────────────────────────
  {
    title: '[TradePilot] Build job status workflow (Scheduled→In Progress→Done)',
    description: '[FEATURE] Jobs exist but have no status state machine. Add status field with valid transitions, timestamps per transition, and filter/sort by status on the Jobs list. Core for dispatcher workflow.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[TradePilot] Add technician assignment and daily schedule view',
    description: '[FEATURE] Jobs need to be assignable to specific technicians with a daily calendar view showing their scheduled jobs. Admins need to drag-and-drop jobs to rebalance workload.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[TradePilot] Build equipment tracking per customer site',
    description: '[FEATURE] HVAC companies need to track installed equipment (brand, model, serial, install date, last service). Add equipment entities linked to customer addresses with service history timeline.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[TradePilot] Add parts and inventory management',
    description: '[FEATURE] Technicians need to track parts used per job. Build an inventory module: parts catalog, stock levels, parts consumed per job (auto-deducts inventory), and low-stock alerts.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[TradePilot] Mobile-first technician app view',
    description: '[UX] Technicians work from phones in the field. Create a mobile-optimized "my jobs today" view with job details, customer address (deep-link to Maps), equipment info, and job completion form.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[TradePilot] Integrate PDF invoice generation and email delivery',
    description: '[FEATURE] Invoice detail page exists but no PDF generation or email delivery. Use Puppeteer or PDFKit to generate branded invoices; send via SendGrid with payment-due reminders.',
    priority: 'medium',
    column_id: 'backlog',
  },

  // ─── VirtualHomeSuite ───────────────────────────────────────────────────────
  {
    title: '[VirtualHomeSuite] Add budget and fitness to dev docker-compose',
    description: '[DEVOPS] budget-backend and fitness-backend are in prod compose but missing from dev compose. Add both services with their DB schemas so all 6 modules run locally. Currently broken for local dev.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[VirtualHomeSuite] Fix garage module legacy AuthContext conflict',
    description: '[TECH-DEBT] modules/garage/ui has its own AuthContext which violates the "modules must not implement their own auth" principle. Remove garage AuthContext and use the shell AuthContext via the API gateway.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[VirtualHomeSuite] Migrate dev stack to single Postgres with schemas',
    description: '[TECH-DEBT] Dev runs three separate Postgres instances; prod uses one with per-module schemas. Align dev to prod by consolidating to a single Postgres with schema-per-module. Reduces resource usage.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[VirtualHomeSuite] Add CI/CD pipeline with GitHub Actions',
    description: '[DEVOPS] No CI/CD exists. Set up GitHub Actions: run Java tests (Maven) and JS tests (Jest/Vitest) on PR, build Docker images, and deploy to EC2 on merge to main.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[VirtualHomeSuite] Write integration tests for all 6 module APIs',
    description: '[TESTING] No automated tests across any module. Write REST API integration tests using REST Assured (Java) and Supertest (Node). Target 80% coverage of CRUD endpoints. Unblock CI/CD gate.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[VirtualHomeSuite] Build budget module — transactions and savings goals',
    description: '[FEATURE] Budget module (Spring Boot) exists but needs full feature implementation: transaction CRUD, category management, monthly budget envelopes, savings goals with progress tracking.',
    priority: 'medium',
    column_id: 'backlog',
  },

  // ─── OpenClaw ───────────────────────────────────────────────────────────────
  {
    title: '[OpenClaw] Add skill marketplace — browse and install community skills',
    description: '[FEATURE] Skills system exists but discovery is manual. Build a marketplace UI where users can browse, preview, and one-click install community-contributed skills. Requires a registry API and skill versioning.',
    priority: 'high',
    column_id: 'todo',
  },
  {
    title: '[OpenClaw] Implement model failover and cost tracking dashboard',
    description: '[FEATURE] Model failover is documented but cost visibility is missing. Add a usage dashboard showing token consumption per model, estimated monthly cost, and alert thresholds for budget-conscious self-hosters.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[OpenClaw] Build Windows-native daemon installer (without WSL2)',
    description: '[UX] Setup requires WSL2 on Windows which is a significant barrier. Build a native Windows installer using NSSM or WinSW to run the Node.js daemon as a Windows Service. Expand addressable user base.',
    priority: 'medium',
    column_id: 'backlog',
  },
  {
    title: '[OpenClaw] Add Canvas collaboration — shared live whiteboard',
    description: '[FEATURE] Canvas is single-user. Add multi-user collaboration via WebRTC or server-relayed updates so users can share a live Canvas session with family/team members.',
    priority: 'low',
    column_id: 'backlog',
  },
  {
    title: '[OpenClaw] Write integration tests for all channel adapters',
    description: '[TESTING] Channel adapters (Telegram, Slack, Discord, etc.) have no automated tests. Build mock channel servers and test adapter message parsing, routing, and error handling. Critical for reliability.',
    priority: 'medium',
    column_id: 'backlog',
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

async function main() {
  console.log('🚀 DevForge CTO — Populating Kanban Board');
  console.log('='.repeat(60));

  const columns = await getColumns();
  const columnMap = {};
  columns.forEach(c => { columnMap[c.id] = c.title; });
  console.log(`\n✅ Kanban board connected — columns: ${Object.keys(columnMap).join(', ')}`);
  console.log(`📋 Seeding ${TICKETS.length} CTO-analyzed tickets across 8 projects...\n`);

  const byProject = {};
  let totalCreated = 0;

  for (const ticket of TICKETS) {
    const projectName = ticket.title.match(/\[([^\]]+)\]/)?.[1] || 'Unknown';
    try {
      await createTask(ticket.title, ticket.description, ticket.column_id);
      byProject[projectName] = (byProject[projectName] || 0) + 1;
      totalCreated++;
      process.stdout.write('.');
    } catch (err) {
      console.error(`\n  ❌ ${ticket.title}: ${err.message}`);
    }
    await new Promise(r => setTimeout(r, 80));
  }

  console.log('\n');
  console.log('📊 Tickets created by project:');
  for (const [proj, count] of Object.entries(byProject)) {
    console.log(`   ${proj}: ${count} tickets`);
  }
  console.log(`\n🎉 Done! Created ${totalCreated}/${TICKETS.length} tickets.`);
  console.log('👉 View board at http://localhost:3003');
}

main().catch(err => {
  console.error('Fatal:', err.message);
  process.exit(1);
});
