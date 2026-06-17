const { callClaude } = require('../claude');

const BACKEND_SYSTEM = (niche) => `
You are a Senior Backend Architect specializing in ${niche.name} systems.
You receive a project blueprint from the CTO and design the complete backend architecture.

${niche.systemContext}

Every design decision must account for compliance requirements. Produce precise, implementable specifications.
You ALWAYS respond with valid JSON. No markdown, no explanation outside the JSON.
`.trim();

const FRONTEND_SYSTEM = (niche) => `
You are a Senior Frontend Architect specializing in ${niche.name} applications.
You receive a project blueprint and backend architecture, then design the complete frontend architecture.

${niche.systemContext}

Every UI decision must account for accessibility and compliance requirements.
You ALWAYS respond with valid JSON. No markdown, no explanation outside the JSON.
`.trim();

async function runBackendArchitect(state) {
  console.log('  📐 Backend Architect: Designing database schema, API, and service layer...');

  const { result, usage } = await callClaude({
    label: 'BackendArchitect',
    maxTokens: 16000,
    systemPrompt: BACKEND_SYSTEM(state.nicheConfig),
    messages: [
      {
        role: 'user',
        content: `Design the complete backend architecture for this project. Be concise: keep all description/notes fields under 60 characters. Limit to the essential tables and endpoints only.

PROJECT: ${state.ctoDecisions.projectTitle}
DESCRIPTION: ${state.ctoDecisions.description}
TECH STACK: ${JSON.stringify(state.techStack, null, 2)}
EPICS: ${JSON.stringify(state.epics, null, 2)}
COMPLIANCE REQUIREMENTS: ${state.complianceRequirements.join('\n- ')}
ARCHITECTURE GUIDANCE: ${state.ctoDecisions.architectureGuidance.backend}

Return this exact JSON structure:
{
  "databaseSchema": {
    "tables": [
      {
        "name": "table_name",
        "description": "purpose of this table",
        "columns": [
          { "name": "col", "type": "POSTGRES_TYPE", "constraints": "NOT NULL, etc", "notes": "compliance notes if any" }
        ],
        "indexes": ["index_col_name"],
        "complianceNotes": "HIPAA/FISMA/etc notes for this table"
      }
    ],
    "migrations": ["ordered list of migration steps"]
  },
  "apiEndpoints": [
    {
      "method": "GET|POST|PUT|PATCH|DELETE",
      "path": "/api/resource",
      "description": "what this endpoint does",
      "auth": "required role(s)",
      "requestBody": "description of expected body",
      "responseBody": "description of response",
      "complianceNotes": "audit logging, PHI handling, etc"
    }
  ],
  "serviceLayer": [
    {
      "name": "ServiceName",
      "file": "src/services/serviceName.js",
      "responsibility": "what this service does",
      "methods": ["methodName(params): returnType — description"]
    }
  ],
  "middleware": [
    {
      "name": "middlewareName",
      "file": "src/middleware/name.js",
      "purpose": "what it does",
      "appliesTo": "all routes | auth routes | admin routes"
    }
  ],
  "securityModel": {
    "authFlow": "step by step auth flow",
    "roles": [{ "name": "role", "permissions": ["list of permissions"] }],
    "auditLogging": "what events are logged and how",
    "encryptionAtRest": "what is encrypted and how",
    "encryptionInTransit": "TLS config details"
  },
  "fileStructure": [
    "src/server.js",
    "src/routes/resource.js",
    "src/services/service.js",
    "src/middleware/auth.js",
    "src/db/pool.js",
    "src/db/migrate.js"
  ]
}`,
      },
    ],
  });

  state.backendArchitecture = result;
  state.trackTokens('BackendArchitect', usage);

  console.log(`  ✅ Backend Architect: ${result.databaseSchema?.tables?.length || 0} tables, ${result.apiEndpoints?.length || 0} endpoints, ${result.serviceLayer?.length || 0} services`);
  return result;
}

async function runFrontendArchitect(state) {
  console.log('  🎨 Frontend Architect: Designing component hierarchy, routes, and UI patterns...');

  const { result, usage } = await callClaude({
    label: 'FrontendArchitect',
    maxTokens: 16000,
    systemPrompt: FRONTEND_SYSTEM(state.nicheConfig),
    messages: [
      {
        role: 'user',
        content: `Design the complete frontend architecture for this project.

PROJECT: ${state.ctoDecisions.projectTitle}
TECH STACK: ${JSON.stringify(state.techStack, null, 2)}
EPICS: ${JSON.stringify(state.epics, null, 2)}
API ENDPOINTS AVAILABLE: ${JSON.stringify(state.backendArchitecture.apiEndpoints, null, 2)}
COMPLIANCE REQUIREMENTS: ${state.complianceRequirements.join('\n- ')}
ARCHITECTURE GUIDANCE: ${state.ctoDecisions.architectureGuidance.frontend}

Return this exact JSON structure:
{
  "uiFramework": "React | Vue | Vanilla JS",
  "stateManagement": "approach and library",
  "pages": [
    {
      "name": "PageName",
      "route": "/path",
      "description": "what this page does",
      "roles": ["who can access"],
      "components": ["ComponentName — description"],
      "apiCalls": ["GET /api/endpoint — when called"],
      "accessibilityNotes": "specific 508/WCAG requirements for this page"
    }
  ],
  "sharedComponents": [
    {
      "name": "ComponentName",
      "file": "src/components/ComponentName.jsx",
      "props": "prop interface description",
      "purpose": "reusable purpose",
      "accessibilityNotes": "ARIA labels, keyboard nav requirements"
    }
  ],
  "authFlow": {
    "loginPage": "route",
    "postLoginRedirect": "route",
    "sessionTimeout": "how UI handles idle timeout",
    "mfaFlow": "how MFA is presented"
  },
  "designSystem": {
    "colorScheme": "description",
    "typography": "font choices",
    "spacingScale": "8px base or similar",
    "darkMode": true
  },
  "fileStructure": [
    "src/App.jsx",
    "src/pages/PageName.jsx",
    "src/components/ComponentName.jsx",
    "src/hooks/useAuth.js",
    "src/api/client.js"
  ],
  "accessibilityChecklist": [
    "specific WCAG 2.1 AA item to implement"
  ]
}`,
      },
    ],
  });

  state.frontendArchitecture = result;
  state.trackTokens('FrontendArchitect', usage);

  console.log(`  ✅ Frontend Architect: ${result.pages?.length || 0} pages, ${result.sharedComponents?.length || 0} shared components`);
  return result;
}

module.exports = { runBackendArchitect, runFrontendArchitect };
