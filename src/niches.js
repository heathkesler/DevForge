const NICHES = {
  medical: {
    name: 'Medical / Healthcare',
    icon: '🏥',
    complianceFrameworks: ['HIPAA', 'HL7 FHIR R4', 'FDA 21 CFR Part 11'],
    systemContext: `
NICHE: Medical / Healthcare Software
COMPLIANCE REQUIREMENTS (non-negotiable in all generated code):

HIPAA:
- All PHI encrypted at rest (AES-256) and in transit (TLS 1.3+)
- Audit log every PHI access and modification: user_id, action, resource, timestamp, ip_address
- Role-based access: clinician | nurse | admin | patient — minimum necessary access only
- Session timeout: 15 minutes idle for any clinical-facing portal
- No PHI in URLs, query strings, log messages, or error responses
- MFA required for all clinical staff accounts
- Password policy: 12+ chars, complexity requirements, 90-day rotation

HL7 FHIR R4:
- Use FHIR R4 resource types for all clinical data (Patient, Encounter, Observation, etc.)
- RESTful FHIR endpoints where clinical data is exchanged
- SMART on FHIR for authorization when applicable

Security:
- Input validation at every API boundary — never trust client data with PHI
- BAA-eligible hosting only (AWS GovCloud, Azure Government, or BAA-covered regions)
- Dependency scanning required in CI/CD
    `.trim(),
    techDefaults: {
      backend: 'Node.js / Express',
      database: 'PostgreSQL with column-level encryption for PHI',
      auth: 'JWT (short-lived 15m) + Refresh tokens + TOTP MFA',
      logging: 'Structured JSON audit logs — separate PHI-access log stream',
      hosting: 'AWS (HIPAA-eligible services) or Azure Government',
      testing: 'Jest + Supertest — PHI anonymized in test fixtures',
    },
  },

  govtech: {
    name: 'Government / GovTech',
    icon: '🏛️',
    complianceFrameworks: ['FedRAMP Moderate', 'FISMA', 'Section 508 / WCAG 2.1 AA', 'NIST SP 800-53 Rev 5'],
    systemContext: `
NICHE: Government / GovTech Software
COMPLIANCE REQUIREMENTS (non-negotiable in all generated code):

FedRAMP / FISMA:
- NIST SP 800-53 Rev 5 Moderate baseline — implement required controls in code
- FIPS 140-2 validated cryptography only (AES-256, SHA-256+, RSA-2048+)
- All data stored and processed in FedRAMP-authorized cloud regions (US soil only)
- Continuous monitoring hooks: health endpoints, automated config checks, alert integrations
- Immutable audit logs shipped to SIEM-compatible format (CEF or LEEF)
- Incident response: structured error codes that map to IR playbook triggers

Section 508 / WCAG 2.1 AA (all UI):
- Every interactive element keyboard-navigable and screen-reader labeled
- Color contrast ratio 4.5:1 minimum for normal text, 3:1 for large
- No content conveyed by color alone — always paired with text/icon
- Skip navigation links, proper heading hierarchy (h1→h2→h3)
- ARIA labels on all form inputs and dynamic regions
- Focus management on modals and route changes

Authentication:
- SAML 2.0 federation with agency Identity Provider OR PIV/CAC card support
- MFA required — no exceptions
- Session timeout: 30 minutes idle, 8-hour absolute maximum

Security:
- Separation of duties enforced in code for all admin operations
- Input validation and output encoding everywhere
- CSP headers, HSTS, X-Frame-Options on all responses
    `.trim(),
    techDefaults: {
      backend: 'Node.js / Express',
      database: 'PostgreSQL',
      auth: 'SAML 2.0 / PIV with TOTP fallback',
      logging: 'Structured CEF logs with SIEM integration hooks',
      hosting: 'AWS GovCloud (us-gov-west-1 / us-gov-east-1)',
      testing: 'Jest + axe-core for 508 accessibility automated checks',
    },
  },

  fintech: {
    name: 'Financial Technology',
    icon: '💳',
    complianceFrameworks: ['PCI DSS v4', 'SOX', 'GLBA', 'BSA/AML'],
    systemContext: `
NICHE: Financial Technology Software
COMPLIANCE REQUIREMENTS (non-negotiable in all generated code):

PCI DSS v4:
- Never store raw PANs — tokenize immediately on receipt
- Cardholder data environment (CDE) isolated at network and application level
- All payment data encrypted in transit (TLS 1.2+) and at rest
- Access to CDE logged with cardholder data masked in logs

SOX / Financial Controls:
- Immutable audit trail for all financial transactions and configuration changes
- Dual control for high-value operations (two approvals required in code)
- Financial report data locked once period is closed — no silent edits

AML / KYC:
- Customer due diligence fields captured at onboarding
- Transaction monitoring hooks for suspicious activity pattern detection
- SAR filing workflow support with case management structure

Security:
- Rate limiting on all payment and authentication endpoints
- Idempotency keys on all financial mutations
- Fraud signal hooks in transaction processing flow
    `.trim(),
    techDefaults: {
      backend: 'Node.js / Express',
      database: 'PostgreSQL with immutable audit tables',
      auth: 'JWT + MFA, OAuth 2.0 for third-party integrations',
      logging: 'Immutable append-only audit log with hash chaining',
      hosting: 'PCI-compliant cloud (AWS, GCP, or Azure with PCI DSS attestation)',
      testing: 'Jest + property-based testing for financial calculations',
    },
  },

  general: {
    name: 'General / SaaS',
    icon: '🚀',
    complianceFrameworks: ['OWASP Top 10', 'GDPR / CCPA', 'SOC 2 Type II prep'],
    systemContext: `
NICHE: General SaaS Application
BEST PRACTICES (required in all generated code):

Security (OWASP Top 10):
- Parameterized queries only — no string concatenation with user input
- Input validation and output encoding at every boundary
- CSRF protection on all state-changing endpoints
- Security headers: CSP, HSTS, X-Frame-Options, X-Content-Type-Options
- Dependency scanning in CI/CD pipeline

Privacy (GDPR / CCPA):
- Consent tracking for analytics and marketing data
- Data subject rights: export and deletion endpoints
- PII minimization — collect only what is needed
- Privacy-by-default in feature design

Multi-tenancy:
- Row-level tenant isolation in all database queries
- Tenant ID validated on every request — never trust client-supplied tenant ID
- Cross-tenant data leakage tests required

Observability:
- Structured JSON logging with correlation IDs (request → log tracing)
- Health check endpoint at /health
- Performance metrics hooks (request duration, DB query time)
    `.trim(),
    techDefaults: {
      backend: 'Node.js / Express',
      database: 'PostgreSQL',
      auth: 'JWT + optional TOTP MFA, OAuth 2.0 social login',
      logging: 'Structured JSON with correlation IDs (pino or winston)',
      hosting: 'Any major cloud (AWS, GCP, Azure)',
      testing: 'Jest + Supertest',
    },
  },
};

function getNiche(slug) {
  const niche = NICHES[slug];
  if (!niche) {
    throw new Error(`Unknown niche "${slug}". Available: ${Object.keys(NICHES).join(', ')}`);
  }
  return niche;
}

function listNiches() {
  return Object.entries(NICHES).map(([slug, n]) => ({ slug, name: n.name, icon: n.icon }));
}

module.exports = { NICHES, getNiche, listNiches };
