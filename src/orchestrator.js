const { ProjectState } = require('./project_state');
const { getNiche } = require('./niches');
const { runCTO } = require('./agents/cto');
const { runBackendArchitect, runFrontendArchitect } = require('./agents/architect');
const { runDeveloper } = require('./agents/developer');
const { runProductOwner } = require('./agents/product_owner');
const { writeOutput } = require('./output');

async function build({ prompt, niche = 'general', outputDir = './output', maxRevisions = 1 }) {
  if (!prompt || prompt.trim().length < 10) {
    throw new Error('Prompt must be at least 10 characters');
  }

  const nicheConfig = getNiche(niche);
  const state = new ProjectState({ prompt, niche, nicheConfig });

  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log(`║  DevForge AI — ${nicheConfig.icon}  ${nicheConfig.name}`);
  console.log('╚══════════════════════════════════════════════════════════╝\n');
  console.log(`📋 Prompt: "${prompt.slice(0, 80)}${prompt.length > 80 ? '...' : ''}"`);
  console.log(`🏷️  Niche: ${nicheConfig.name}`);
  console.log(`📜 Compliance: ${nicheConfig.complianceFrameworks.join(', ')}\n`);

  // ── Phase 1: CTO Analysis ──────────────────────────────────────────────────
  console.log('━━━ Phase 1: CTO Analysis ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  await runCTO(state);

  console.log('\n  Epics:');
  state.epics.forEach(e => console.log(`    [${e.id}] (${e.priority}) ${e.title}`));

  // ── Phase 2: Architecture ──────────────────────────────────────────────────
  console.log('\n━━━ Phase 2: Architecture ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  await runBackendArchitect(state);
  await runFrontendArchitect(state);

  // ── Phase 3: Development ───────────────────────────────────────────────────
  console.log('\n━━━ Phase 3: Development ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const sortedEpics = [...state.epics].sort(
    (a, b) => (priorityOrder[a.priority] ?? 1) - (priorityOrder[b.priority] ?? 1)
  );

  for (const epic of sortedEpics) {
    // Skip pure infra/CI/CD epics — they produce boilerplate with no app logic
    if (/observability|ci\/cd|hardening|security hardening/i.test(epic.title) && epic.priority === 'medium') {
      console.log(`    ⏭️  Skipping [${epic.id}] ${epic.title} (infra/CI — add manually)`);
      continue;
    }
    await runDeveloper(state, epic);
  }

  // ── Phase 4: Product Owner Review ─────────────────────────────────────────
  console.log('\n━━━ Phase 4: Product Owner Review ━━━━━━━━━━━━━━━━━━━━━━━━');
  await runProductOwner(state);

  // Revision loop (if PO requested and budget allows)
  let revision = 0;
  while (!state.approved && revision < maxRevisions && state.poReview?.revisionsRequired?.length) {
    revision++;
    console.log(`\n━━━ Revision ${revision}: Addressing PO Feedback ━━━━━━━━━━━━━━━`);

    const criticalEpicIds = [...new Set(
      state.poReview.revisionsRequired
        .filter(r => r.priority === 'critical' || r.priority === 'high')
        .map(r => r.epicId)
    )];

    if (criticalEpicIds.length === 0) break;

    for (const epicId of criticalEpicIds) {
      const epic = state.epics.find(e => e.id === epicId);
      if (epic) {
        const issues = state.poReview.revisionsRequired.filter(r => r.epicId === epicId);
        console.log(`  Revising [${epicId}]: ${issues.map(i => i.issue).join(', ')}`);
        // Remove old files for this epic and regenerate
        state.generatedFiles = state.generatedFiles.filter(f => f.epicId !== epicId);
        state.complianceChecks = state.complianceChecks.filter(c => c.epicId !== epicId);
        await runDeveloper(state, epic);
      }
    }

    await runProductOwner(state);
  }

  // ── Phase 5: Write Output ──────────────────────────────────────────────────
  console.log('\n━━━ Phase 5: Writing Output ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  const outputPath = await writeOutput(state, outputDir);

  // ── Summary ────────────────────────────────────────────────────────────────
  const summary = state.summary();
  const tokens = summary.tokensUsed;
  const costEstimate = ((tokens.input / 1000000) * 3.0 + (tokens.output / 1000000) * 15.0).toFixed(4);

  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log(`║  Build Complete — ${state.approved ? '✅ APPROVED' : '⚠️  NEEDS REVIEW'}`);
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log(`  Project:    ${summary.projectName}`);
  console.log(`  Files:      ${summary.filesGenerated} generated`);
  console.log(`  Compliance: ${summary.complianceChecks} checks`);
  console.log(`  PO Score:   ${state.poReview?.overallScore || 'N/A'}/100`);
  console.log(`  Tokens:     ${(tokens.input + tokens.output).toLocaleString()} (est. $${costEstimate})`);
  console.log(`  Output:     ${outputPath}\n`);

  return { state, outputPath };
}

module.exports = { build };
