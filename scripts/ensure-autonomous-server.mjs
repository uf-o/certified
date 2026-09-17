import fs from 'node:fs';

const path = 'server.ts';
let source = fs.readFileSync(path, 'utf8');

if (!source.includes("autonomousBotOrchestrator.js")) {
  source = source.replace(
    "import { CraftSectorOpportunityEngine } from './src/data/craftSectorOpportunityEngine.js';",
    "import { CraftSectorOpportunityEngine } from './src/data/craftSectorOpportunityEngine.js';\nimport { executeConceptDrivenBotCycle } from './src/server/autonomousBotOrchestrator.js';"
  );
}

if (!source.includes("app.post('/api/app/verify-password'")) {
  source = source.replace(
    "  app.post('/api/admin/verify-password', (req, res) => {",
    "  app.post('/api/app/verify-password', (req, res) => {\n    const { password } = req.body || {};\n    if (!password || !verifyAdminPassword(String(password))) {\n      return res.status(401).json({ success: false, error: 'Mot de passe incorrect.' });\n    }\n    res.json({ success: true, message: 'Application unlocked.' });\n  });\n\n  app.post('/api/admin/verify-password', (req, res) => {"
  );
}

source = source.replace(
  "      const result = masterDb.executeAutonomousBotCycle();",
  "      const result = executeConceptDrivenBotCycle();"
);
source = source.replace(
  "        masterDb.executeAutonomousBotCycle();",
  "        executeConceptDrivenBotCycle();"
);

fs.writeFileSync(path, source);
