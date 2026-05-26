const { callClaude } = require('../claude');

const SYSTEM_PROMPT = (niche) => `
You are the CTO of an elite AI software development firm specializing in ${niche.name} systems.
Your role is to analyze software requirements and produce a complete project blueprint.

${niche.systemContext}

You ALWAYS respond with valid JSON matching the exact schema requested.
Never include markdown fences, preamble, or explanation outside the JSON.
`.trim();

async function runCTO(state) {
  console.log('  🧠 CTO: Analyzing requirements and defining architecture...');

  const { result, usage } = await callClaude({
    label: 'CTO',
    systemPrompt: SYSTEM_PROMPT(state.nicheConfig),
    messages: [
      {
        role: 'user',
        content: `Analyze this software requirement and produce a complete project blueprint.

USER REQUIREMENT:
${state.prompt}

NICHE: ${state.nicheConfig.name}
COMPLIANCE FRAMEWORKS: ${state.nicheConfig.complianceFrameworks.join(', ')}
DEFAULT TECH STACK:
${JSON.stringify(state.nicheConfig.techDefaults, null, 2)}

Return this exact JSON structure:
{
  "projectName": "kebab-case-project-name",
  "projectTitle": "Human Readable Project Title",
  "description": "1-2 sentence project description",
  "techStack": {
    "backend": "chosen backend tech",
    "frontend": "chosen frontend tech",
    "database": "chosen database",
    "auth": "authentication approach",
    "logging": "logging approach",
    "hosting": "hosting recommendation",
    "additionalServices": ["list of additional services/libraries"]
  },
  "complianceRequirements": [
    "specific compliance item that must be implemented"
  ],
  "epics": [
    {
      "id": "E001",
      "title": "Epic title",
      "description": "What this epic delivers",
      "priority": "high|medium|low",
      "backendTasks": ["specific backend implementation tasks"],
      "frontendTasks": ["specific frontend implementation tasks"],
      "complianceTasks": ["specific compliance items this epic must address"]
    }
  ],
  "architectureGuidance": {
    "backend": "key architecture decisions and patterns for backend team",
    "frontend": "key architecture decisions and patterns for frontend team",
    "security": "security architecture overview",
    "dataFlow": "how data flows through the system"
  },
  "acceptanceCriteria": [
    "testable acceptance criterion"
  ],
  "risksAndMitigations": [
    { "risk": "risk description", "mitigation": "how to mitigate" }
  ]
}`,
      },
    ],
  });

  state.projectName = result.projectName;
  state.techStack = result.techStack;
  state.complianceRequirements = result.complianceRequirements;
  state.epics = result.epics;
  state.acceptanceCriteria = result.acceptanceCriteria;
  state.ctoDecisions = result;
  state.trackTokens('CTO', usage);

  console.log(`  ✅ CTO: "${result.projectTitle}" — ${result.epics.length} epics, ${result.complianceRequirements.length} compliance requirements`);
  return result;
}

module.exports = { runCTO };
