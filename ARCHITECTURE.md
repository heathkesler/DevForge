# DevForge AI — System Architecture

## What It Is

DevForge AI is a multi-agent AI system that takes a plain-English software requirement and a niche selection, then coordinates a team of specialized AI agents to produce a working, compliance-aware codebase with full documentation.

The core insight: generic AI code generators write generic code. DevForge embeds domain expertise (HIPAA, FedRAMP, PCI DSS) into every agent's system prompt, so compliance is baked into the code from line one — not retrofitted afterward.

---

## Agent Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│                        USER PROMPT                          │
│              "Build me X for [niche] domain"                │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                      CTO AGENT                              │
│  • Analyzes requirements                                    │
│  • Selects tech stack                                       │
│  • Sets compliance requirements                             │
│  • Breaks into prioritized epics                            │
│  • Produces architecture guidance                           │
│  • Writes acceptance criteria                               │
└───────────────┬─────────────────────────┬───────────────────┘
                │                         │
                ▼                         ▼
┌──────────────────────┐    ┌─────────────────────────────────┐
│  BACKEND ARCHITECT   │    │      FRONTEND ARCHITECT         │
│  • Database schema   │    │  • Page hierarchy & routes      │
│  • API endpoints     │    │  • Component architecture       │
│  • Service layer     │    │  • State management             │
│  • Security model    │    │  • Accessibility requirements   │
│  • Middleware stack  │    │  • Auth flow / session handling │
└──────────┬───────────┘    └─────────────────┬───────────────┘
           │                                  │
           └──────────────┬───────────────────┘
                          │ (architecture specs handed off)
                          ▼
┌─────────────────────────────────────────────────────────────┐
│               DEVELOPER AGENTS (per epic)                   │
│  • One agent instance per epic, run in priority order       │
│  • Receives: epic spec + full architecture context          │
│  • Produces: complete working code files                    │
│  • Self-validates compliance items per niche                │
│  • Reports: files written + compliance checks               │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                  PRODUCT OWNER AGENT                        │
│  • Validates against original acceptance criteria           │
│  • Scores compliance implementation (per requirement)       │
│  • Identifies critical gaps                                 │
│  • Approves or triggers revision loop                       │
│  • Produces ship conditions                                 │
└──────────────────────────┬──────────────────────────────────┘
                           │
                    (if revisions needed)
                           │
                           ▼
                  [Revision Loop — targeted epic re-gen]
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                   OUTPUT WRITER                             │
│  src/           Working code files                          │
│  ARCHITECTURE.md  Per-project architecture doc              │
│  COMPLIANCE.md    Compliance implementation report          │
│  BACKLOG.md       User stories + PO review results          │
│  README.md        Setup and usage guide                     │
│  agent_log.json   Full agent conversation log               │
└─────────────────────────────────────────────────────────────┘
```

---

## Project State — Shared Memory

All agents read from and write to a single `ProjectState` object that travels through the pipeline:

```javascript
{
  id,               // Unique build ID (UUID)
  prompt,           // Original user requirement
  niche,            // Selected niche slug
  nicheConfig,      // Full niche definition (system context, compliance, defaults)

  // Populated by CTO:
  projectName,
  techStack,
  complianceRequirements,  // String[] — non-negotiable requirements
  epics,                   // [{ id, title, priority, backendTasks, frontendTasks, complianceTasks }]
  acceptanceCriteria,      // String[] — testable PO criteria
  ctoDecisions,            // Full CTO JSON response

  // Populated by Architects:
  backendArchitecture,     // { databaseSchema, apiEndpoints, serviceLayer, securityModel }
  frontendArchitecture,    // { pages, sharedComponents, authFlow, accessibilityChecklist }

  // Populated by Developers (per epic):
  generatedFiles,          // [{ path, content, epicId }]
  complianceChecks,        // [{ requirement, implemented, location, notes, epicId }]

  // Populated by Product Owner:
  poReview,                // { approved, overallScore, acceptanceCriteriaResults, ... }
  approved,                // Boolean

  // Token tracking:
  tokenUsage,              // [{ agent, inputTokens, outputTokens }]
}
```

---

## Niche Specialization Model

Each niche is a configuration object with three parts:

```javascript
{
  name: "Human readable name",
  icon: "emoji",
  complianceFrameworks: ["HIPAA", "HL7 FHIR R4", ...],

  // Injected into EVERY agent's system prompt:
  systemContext: `
    HIPAA: All PHI encrypted at rest...
    Audit log every PHI access...
    Role-based access: clinician | nurse | admin | patient...
  `,

  // Default tech choices (CTO can override):
  techDefaults: {
    backend: "Node.js / Express",
    database: "PostgreSQL with column-level encryption",
    auth: "JWT + TOTP MFA",
    logging: "Structured JSON audit logs",
    hosting: "AWS HIPAA-eligible services",
    testing: "Jest + Supertest"
  }
}
```

Every agent for a medical build knows HIPAA requirements. Every agent for a GovTech build knows FedRAMP and 508. The compliance context is not a post-processing step — it's embedded in the agent's identity.

---

## Execution Flow

```
Phase 1: CTO Analysis      (~1 API call, ~2K output tokens)
Phase 2: Architecture      (2 API calls, ~3-4K tokens each)
Phase 3: Development       (N API calls, one per epic, ~6-8K tokens each)
Phase 4: PO Review         (~1 API call, ~2K tokens)
Phase 5: Revision (opt.)   (M API calls for flagged epics)
Output:  File write        (no API calls)
```

**Typical cost per build (claude-sonnet-4-20250514):**
- Small project (2-3 epics): ~$0.15 - $0.30
- Medium project (4-6 epics): ~$0.35 - $0.65
- Large project (7-10 epics): ~$0.70 - $1.20

---

## File Structure

```
devforge/
├── index.js                  CLI entry point
├── package.json
├── ARCHITECTURE.md           (this file)
├── README.md
├── USAGE.md
├── src/
│   ├── claude.js             Claude API client (fetch-based, retry logic)
│   ├── niches.js             Niche registry (medical, govtech, fintech, general)
│   ├── project_state.js      Shared state class
│   ├── orchestrator.js       Main pipeline controller
│   ├── output.js             File writer + documentation generator
│   └── agents/
│       ├── cto.js            CTO orchestrator agent
│       ├── architect.js      Backend + Frontend architect agents
│       ├── developer.js      Developer agent (instantiated per epic)
│       └── product_owner.js  PO validation agent
└── examples/
    ├── medical_portal.js     Patient portal example
    └── govtech_dashboard.js  Federal contract dashboard example
```

---

## Extending DevForge

### Adding a New Niche

Edit `src/niches.js` and add an entry to `NICHES`:

```javascript
legaltech: {
  name: 'Legal Technology',
  icon: '⚖️',
  complianceFrameworks: ['ABA Model Rules', 'GDPR', 'Attorney-Client Privilege'],
  systemContext: `
    Attorney-client privilege: never log or expose privileged communication content
    ABA Model Rule 1.6: confidentiality of client information
    Matter isolation: strict separation between client matters
    Chain of custody for digital evidence
  `,
  techDefaults: {
    backend: 'Node.js / Express',
    database: 'PostgreSQL with matter-level encryption',
    auth: 'JWT + MFA',
    logging: 'Audit logs excluding privileged content',
    hosting: 'SOC 2 Type II compliant cloud',
    testing: 'Jest + privilege-aware test fixtures',
  }
}
```

### Changing the AI Model

```bash
DEVFORGE_MODEL=claude-opus-4-7 node index.js --niche=medical --prompt="..."
```

### Adding an Agent

Create `src/agents/your_agent.js`:

```javascript
const { callClaude } = require('../claude');

async function runYourAgent(state) {
  const { result, usage } = await callClaude({
    label: 'YourAgent',
    systemPrompt: `You are a ... specializing in ${state.nicheConfig.name}...`,
    messages: [{ role: 'user', content: buildPrompt(state) }],
  });
  // write to state
  state.yourField = result;
  state.trackTokens('YourAgent', usage);
  return result;
}

module.exports = { runYourAgent };
```

Then import and call it in `src/orchestrator.js` at the appropriate phase.

---

## Design Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Agent communication | Shared state object | Simpler than message passing, full context available to every agent |
| JSON-only responses | Strict parsing | Reliable programmatic processing; Claude Sonnet reliably produces valid JSON with explicit instructions |
| Sequential phases | CTO → Arch → Dev → PO | Deterministic, easier to debug than parallel; architecture must be settled before development |
| Revision loop | Max N iterations | PO feedback drives targeted re-generation of failing epics, not a full rebuild |
| Compliance in system prompt | Per-agent injection | Every agent is compliance-aware, not just a post-processing filter |
| Output to disk | File-per-artifact | Easy to inspect, version control, and hand off to a real dev team |
