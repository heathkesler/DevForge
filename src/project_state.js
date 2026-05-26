const { v4: uuidv4 } = require('uuid');

class ProjectState {
  constructor({ prompt, niche, nicheConfig }) {
    this.id = uuidv4();
    this.createdAt = new Date().toISOString();
    this.prompt = prompt;
    this.niche = niche;
    this.nicheConfig = nicheConfig;

    // Populated by CTO agent
    this.projectName = null;
    this.techStack = null;
    this.complianceRequirements = [];
    this.epics = [];
    this.acceptanceCriteria = [];
    this.ctoDecisions = null;

    // Populated by Architect agents
    this.backendArchitecture = null;
    this.frontendArchitecture = null;

    // Populated by Developer agents
    this.generatedFiles = [];    // [{ path, content, epicId }]
    this.complianceChecks = [];  // [{ requirement, implemented, notes, epicId }]

    // Populated by PO agent
    this.poReview = null;
    this.approved = false;

    // Token usage tracking
    this.tokenUsage = [];
  }

  addFiles(files, epicId) {
    for (const f of files) {
      this.generatedFiles.push({ ...f, epicId });
    }
  }

  addComplianceChecks(checks, epicId) {
    for (const c of checks) {
      this.complianceChecks.push({ ...c, epicId });
    }
  }

  trackTokens(label, usage) {
    if (usage) {
      this.tokenUsage.push({
        agent: label,
        inputTokens: usage.input_tokens || 0,
        outputTokens: usage.output_tokens || 0,
      });
    }
  }

  totalTokens() {
    return this.tokenUsage.reduce((acc, u) => ({
      input: acc.input + u.inputTokens,
      output: acc.output + u.outputTokens,
    }), { input: 0, output: 0 });
  }

  summary() {
    const tokens = this.totalTokens();
    return {
      id: this.id,
      projectName: this.projectName,
      niche: this.niche,
      epicsCount: this.epics.length,
      filesGenerated: this.generatedFiles.length,
      complianceChecks: this.complianceChecks.length,
      approved: this.approved,
      tokensUsed: tokens,
    };
  }
}

module.exports = { ProjectState };
