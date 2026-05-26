const { build } = require('../src/orchestrator');

build({
  niche: 'medical',
  outputDir: './output',
  maxRevisions: 1,
  prompt: `
Build a HIPAA-compliant patient portal with the following features:
- Patient registration and authentication with MFA
- Secure patient-provider messaging (PHI-safe)
- Appointment scheduling and management
- Lab results viewer with FHIR R4 Observation resources
- Medication list display
- Role-based access: patient, nurse, physician, admin
- Full audit logging of all PHI access
  `.trim(),
}).catch(err => {
  console.error('Build failed:', err.message);
  process.exit(1);
});
