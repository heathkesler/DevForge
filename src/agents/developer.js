const { callClaude } = require('../claude');

const SYSTEM_PROMPT = (niche) => `
You are a Senior Software Engineer specializing in ${niche.name} systems.
You receive precise architecture specifications and implement them as working, production-quality code.

${niche.systemContext}

CODING STANDARDS:
- Write complete, runnable code — no placeholders like "// TODO" or "// implement this"
- Every file must be self-contained with all required imports
- Compliance requirements are implemented in code, not just commented
- Include error handling at every async boundary
- Use parameterized queries — never string-interpolated SQL
- Add audit log calls wherever the niche requires them

You ALWAYS respond with valid JSON. No markdown fences, no explanation outside the JSON.
`.trim();

async function runDeveloper(state, epic) {
  console.log(`    💻 Developer: Implementing [${epic.id}] ${epic.title}...`);

  const { result, usage } = await callClaude({
    label: `Dev-${epic.id}`,
    maxTokens: 8192,
    systemPrompt: SYSTEM_PROMPT(state.nicheConfig),
    messages: [
      {
        role: 'user',
        content: `Implement this epic as complete, working code files.

EPIC: [${epic.id}] ${epic.title}
DESCRIPTION: ${epic.description}

PROJECT CONTEXT:
- Project: ${state.ctoDecisions.projectTitle}
- Tech Stack: ${JSON.stringify(state.techStack, null, 2)}
- Niche: ${state.nicheConfig.name}

BACKEND ARCHITECTURE:
Database schema (relevant tables): ${JSON.stringify(
  state.backendArchitecture.databaseSchema?.tables?.filter(t =>
    epic.backendTasks?.some(task => task.toLowerCase().includes(t.name.toLowerCase()))
  ) || state.backendArchitecture.databaseSchema?.tables?.slice(0, 3),
  null, 2
)}
API endpoints to implement: ${JSON.stringify(
  state.backendArchitecture.apiEndpoints?.filter(e =>
    epic.backendTasks?.some(task =>
      task.toLowerCase().includes(e.path?.split('/')[2] || '') ||
      task.toLowerCase().includes(e.description?.split(' ')[0]?.toLowerCase() || '')
    )
  ) || state.backendArchitecture.apiEndpoints?.slice(0, 4),
  null, 2
)}
Service layer: ${JSON.stringify(state.backendArchitecture.serviceLayer?.slice(0, 3), null, 2)}
Security model: ${JSON.stringify(state.backendArchitecture.securityModel, null, 2)}

FRONTEND ARCHITECTURE:
Pages to implement: ${JSON.stringify(
  state.frontendArchitecture.pages?.filter(p =>
    epic.frontendTasks?.some(task => task.toLowerCase().includes(p.name?.toLowerCase() || ''))
  ) || state.frontendArchitecture.pages?.slice(0, 2),
  null, 2
)}

COMPLIANCE TASKS FOR THIS EPIC:
${(epic.complianceTasks || []).map(t => `- ${t}`).join('\n')}

BACKEND TASKS:
${(epic.backendTasks || []).map(t => `- ${t}`).join('\n')}

FRONTEND TASKS:
${(epic.frontendTasks || []).map(t => `- ${t}`).join('\n')}

Return this exact JSON:
{
  "files": [
    {
      "path": "relative/path/to/file.js",
      "description": "what this file does",
      "content": "complete file content as a string — real, working code"
    }
  ],
  "complianceChecks": [
    {
      "requirement": "HIPAA audit logging | FedRAMP encryption | 508 accessibility | etc",
      "implemented": true,
      "location": "file:lineRange or component:method",
      "notes": "how it was implemented"
    }
  ],
  "dependencies": ["npm-package@version — reason"],
  "setupInstructions": ["any setup step needed for this epic"]
}`,
      },
    ],
  });

  state.addFiles(result.files || [], epic.id);
  state.addComplianceChecks(result.complianceChecks || [], epic.id);
  state.trackTokens(`Dev-${epic.id}`, usage);

  const fileCount = (result.files || []).length;
  const checkCount = (result.complianceChecks || []).length;
  console.log(`    ✅ Developer [${epic.id}]: ${fileCount} files, ${checkCount} compliance checks`);
  return result;
}

module.exports = { runDeveloper };
