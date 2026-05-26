const { build } = require('../src/orchestrator');

build({
  niche: 'govtech',
  outputDir: './output',
  maxRevisions: 1,
  prompt: `
Build a FedRAMP-compliant federal contract management dashboard for contracting officers:
- SAM.gov solicitation tracking and management
- Contract award workflow with dual-control approval
- Vendor/offeror management with SAM registration status
- Section 508 fully accessible UI (WCAG 2.1 AA)
- SAML 2.0 authentication with PIV card support
- Audit trail for all contract actions
- Dashboard with active solicitations, pending awards, and performance metrics
  `.trim(),
}).catch(err => {
  console.error('Build failed:', err.message);
  process.exit(1);
});
