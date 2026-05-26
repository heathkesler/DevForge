# DevForge AI

**Niche-specialized AI software development team — build compliant software from a prompt.**

DevForge AI coordinates a hierarchical team of Claude-powered agents (CTO → Architects → Developers → Product Owner) to produce working, compliance-aware code from a plain-English requirement. Unlike generic AI code generators, every agent's system prompt is embedded with the compliance rules of your target domain — so HIPAA, FedRAMP, or PCI DSS requirements are implemented from line one.

---

## Quick Start

```bash
# 1. Clone and install
git clone <repo>
cd devforge
npm install

# 2. Set your API key
export ANTHROPIC_API_KEY=sk-ant-...

# 3. Build something
node index.js --niche=medical --prompt="Build a patient portal with appointment scheduling and secure messaging"
```

Output lands in `./output/<project-name>/` with full source code + docs.

---

## Available Niches

| Niche | Slug | Compliance Built In |
|-------|------|---------------------|
| 🏥 Medical / Healthcare | `medical` | HIPAA, HL7 FHIR R4, FDA 21 CFR Part 11 |
| 🏛️ Government / GovTech | `govtech` | FedRAMP Moderate, FISMA, Section 508, NIST 800-53 |
| 💳 Financial Technology | `fintech` | PCI DSS v4, SOX, GLBA, BSA/AML |
| 🚀 General SaaS | `general` | OWASP Top 10, GDPR/CCPA, SOC 2 prep |

```bash
node index.js --list-niches
```

---

## CLI Reference

```
node index.js [options]

Required:
  --prompt="..."        What to build (plain English description)

Options:
  --niche=<slug>        Target niche (default: general)
  --output=<dir>        Output directory (default: ./output)
  --revisions=<n>       Max PO revision loops (default: 1)
  --list-niches         Show available niches and exit

Environment:
  ANTHROPIC_API_KEY     Required — your Anthropic API key
  DEVFORGE_MODEL        Override Claude model (default: claude-sonnet-4-20250514)
```

---

## Examples

**Medical patient portal:**
```bash
node index.js \
  --niche=medical \
  --prompt="Build a HIPAA-compliant patient portal with secure messaging, appointment scheduling, and lab results viewer"
```

**Federal contract dashboard:**
```bash
node index.js \
  --niche=govtech \
  --prompt="Build a FedRAMP-compliant contract management dashboard for federal contracting officers with SAM.gov integration"
```

**Payment API:**
```bash
node index.js \
  --niche=fintech \
  --prompt="Build a PCI DSS-compliant payment processing API with tokenization and fraud detection"
```

**SaaS CRM:**
```bash
node index.js \
  --niche=general \
  --prompt="Build a multi-tenant CRM with contact management, deal pipeline, and email integration"
```

Or use the example scripts:
```bash
npm run example:medical
npm run example:govtech
```

---

## What You Get

For each build, `./output/<project-name>/` contains:

```
output/
└── your-project-name/
    ├── src/                  Working source code (all generated files)
    ├── README.md             Project setup and usage guide
    ├── ARCHITECTURE.md       Full architecture documentation
    ├── COMPLIANCE.md         Compliance implementation report
    ├── BACKLOG.md            User stories + PO review results
    └── agent_log.json        Full agent conversation log (for debugging/audit)
```

---

## How It Works

DevForge runs five phases:

1. **CTO Analysis** — Receives prompt + niche, defines tech stack, compliance requirements, epics, and acceptance criteria
2. **Architecture** — Backend Architect designs DB schema, APIs, and service layer; Frontend Architect designs pages, components, and accessibility plan
3. **Development** — One Developer agent per epic, each receives the full architecture spec and implements working code files
4. **PO Review** — Product Owner validates output against acceptance criteria and compliance requirements; scores and approves or flags revisions
5. **Output** — All files written to disk with generated documentation

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full technical breakdown.

---

## Cost Estimates

Using `claude-sonnet-4-20250514` (default):

| Project Size | Epics | Estimated Cost |
|-------------|-------|----------------|
| Small | 2-3 | $0.15 – $0.30 |
| Medium | 4-6 | $0.35 – $0.65 |
| Large | 7-10 | $0.70 – $1.20 |

Switch to Haiku for faster/cheaper prototyping:
```bash
DEVFORGE_MODEL=claude-haiku-4-5-20251001 node index.js --niche=general --prompt="..."
```

---

## Extending DevForge

### New niche
Add an entry to `src/niches.js`. The `systemContext` field is injected into every agent's system prompt for that niche.

### New agent
Create `src/agents/your_agent.js` following the pattern in existing agents, then call it from `src/orchestrator.js`.

### Parallel development
The orchestrator currently runs epics sequentially. For independent epics (no shared files), you could parallelize with `Promise.all()` — each epic's Developer agent is stateless except for appending to `state.generatedFiles`.

---

## Roadmap

- [ ] Web UI — submit prompt + niche, view build progress in browser
- [ ] GitHub integration — auto-create repo and push output
- [ ] More niches: LegalTech, EdTech, Real Estate, Cybersecurity
- [ ] Human-in-the-loop checkpoints — approve architecture before dev phase
- [ ] Streaming progress — real-time agent output via SSE
- [ ] LeadForge integration — generate a niche lead, then offer to build the deliverable

---

*Built on Claude claude-sonnet-4-20250514 by Anthropic*
