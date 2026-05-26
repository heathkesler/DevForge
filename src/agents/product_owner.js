const { callClaude } = require('../claude');

const SYSTEM_PROMPT = (niche) => `
You are a Senior Product Owner and Quality Assurance Lead specializing in ${niche.name} software.
You validate that delivered software meets the original requirements, acceptance criteria, and compliance obligations.
You are rigorous — partial compliance is not compliance. You provide actionable, specific feedback.
You ALWAYS respond with valid JSON. No markdown, no explanation outside the JSON.
`.trim();

async function runProductOwner(state) {
  console.log('  📋 Product Owner: Validating output against acceptance criteria and compliance...');

  const fileList = state.generatedFiles.map(f => ({
    path: f.path,
    description: f.description,
    epicId: f.epicId,
  }));

  const complianceSummary = {};
  for (const check of state.complianceChecks) {
    const key = check.requirement;
    if (!complianceSummary[key]) complianceSummary[key] = { implemented: 0, total: 0 };
    complianceSummary[key].total++;
    if (check.implemented) complianceSummary[key].implemented++;
  }

  const { result, usage } = await callClaude({
    label: 'ProductOwner',
    systemPrompt: SYSTEM_PROMPT(state.nicheConfig),
    messages: [
      {
        role: 'user',
        content: `Review this software build and determine if it meets requirements.

ORIGINAL REQUIREMENT:
${state.prompt}

PROJECT: ${state.ctoDecisions.projectTitle}
NICHE: ${state.nicheConfig.name}
COMPLIANCE FRAMEWORKS: ${state.nicheConfig.complianceFrameworks.join(', ')}

ACCEPTANCE CRITERIA TO VALIDATE:
${state.acceptanceCriteria.map((c, i) => `${i + 1}. ${c}`).join('\n')}

EPICS DELIVERED:
${state.epics.map(e => `[${e.id}] ${e.title} (${e.priority} priority)`).join('\n')}

FILES GENERATED (${fileList.length} total):
${fileList.map(f => `- ${f.path} [${f.epicId}] — ${f.description}`).join('\n')}

COMPLIANCE IMPLEMENTATION SUMMARY:
${Object.entries(complianceSummary).map(([req, s]) => `- ${req}: ${s.implemented}/${s.total} checks passed`).join('\n')}

COMPLIANCE CHECKS DETAIL:
${state.complianceChecks.map(c => `[${c.implemented ? '✓' : '✗'}] ${c.requirement} — ${c.notes || 'no notes'}`).join('\n')}

Return this exact JSON:
{
  "approved": true,
  "overallScore": 85,
  "summary": "1-2 sentence overall assessment",
  "acceptanceCriteriaResults": [
    {
      "criterion": "the acceptance criterion text",
      "status": "met|partial|not_met",
      "evidence": "what in the generated files satisfies this",
      "gap": "what is missing, if anything"
    }
  ],
  "complianceAssessment": {
    "overallCompliance": "compliant|partial|non_compliant",
    "criticalGaps": ["critical compliance gap that must be fixed before ship"],
    "minorGaps": ["minor gap that should be addressed"],
    "strengths": ["compliance area handled well"]
  },
  "qualityAssessment": {
    "codeOrganization": "assessment",
    "testCoverage": "assessment",
    "documentation": "assessment",
    "securityPosture": "assessment"
  },
  "revisionsRequired": [
    {
      "epicId": "E001",
      "priority": "critical|high|medium",
      "issue": "specific issue",
      "recommendation": "specific fix"
    }
  ],
  "readyToShip": true,
  "shipConditions": ["condition that must be met before production deploy"]
}`,
      },
    ],
  });

  state.poReview = result;
  state.approved = result.approved && result.readyToShip;
  state.trackTokens('ProductOwner', usage);

  const icon = state.approved ? '✅' : '⚠️';
  console.log(`  ${icon} Product Owner: Score ${result.overallScore}/100 — ${result.approved ? 'APPROVED' : 'REVISIONS NEEDED'}`);
  if (result.complianceAssessment?.criticalGaps?.length) {
    console.log('    ⚠️  Critical compliance gaps:', result.complianceAssessment.criticalGaps.join('; '));
  }

  return result;
}

module.exports = { runProductOwner };
