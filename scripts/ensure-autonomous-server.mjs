import fs from 'node:fs';

const path = 'server.ts';
const orchestratorPath = 'src/server/autonomousBotOrchestrator.ts';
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

if (fs.existsSync(orchestratorPath)) {
  let orchestrator = fs.readFileSync(orchestratorPath, 'utf8');
  const oldGenerationBlock = `  // The equivalent of pressing the Market "Generate 1000 Rows" control when the\n  // concept catalog is empty. The generated companies and ideas become browseable\n  // through the same application data model used by human users.\n  if (opportunities.length === 0) {\n    const chain = masterDb.generateOpportunityChain();\n    opportunities = chain.chain.opportunities;\n    generatedRows = true;\n  }`;
  const newGenerationBlock = `  // Generate 1000 Rows only for bot creation milestones: #1000, #2000, #3000, ...\n  // The milestone bot is itself the autonomous operator of the generation action.\n  const allBots = masterDb.getBots();\n  const creationOrderedBots = [...allBots].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());\n  const botOrdinal = creationOrderedBots.findIndex(candidate => candidate.id === bot.id) + 1;\n  const isGenerationMilestone = botOrdinal > 0 && botOrdinal % 1000 === 0;\n  const milestoneAlreadyGenerated = masterDb.getAuditLogs().some(log =>\n    log.details.includes(\`Bot #\${botOrdinal} milestone : Generate 1000 Rows\`)\n  );\n  if (isGenerationMilestone && !milestoneAlreadyGenerated) {\n    const chain = masterDb.generateOpportunityChain();\n    opportunities = chain.chain.opportunities;\n    generatedRows = true;\n    masterDb.logBotActivity({\n      bot_id: bot.id,\n      bot_name: bot.human_name,\n      event_type: 'CHAIN_GENERATED',\n      details: \`Bot #\${botOrdinal} milestone : Generate 1000 Rows exécuté avant la recherche de concept.\`\n    });\n  }`;
  if (orchestrator.includes(oldGenerationBlock)) {
    orchestrator = orchestrator.replace(oldGenerationBlock, newGenerationBlock);
  }

  const oldSelection = `  const bots = masterDb.getBots().filter(bot => bot.autonomous_loop_active);\n  const selectedBots = bots.slice(0, Math.min(bots.length, 6));`;
  const newSelection = `  const bots = masterDb.getBots().filter(bot => bot.autonomous_loop_active);\n  const creationOrderedBotsForSelection = [...bots].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());\n  const milestoneBotIds = new Set(creationOrderedBotsForSelection\n    .map((candidate, index) => ({ candidate, ordinal: index + 1 }))\n    .filter(item => item.ordinal % 1000 === 0)\n    .map(item => item.candidate.id));\n  const selectedBots = bots.filter((candidate, index) =>\n    index < 6 || milestoneBotIds.has(candidate.id)\n  );`;
  if (orchestrator.includes(oldSelection)) {
    orchestrator = orchestrator.replace(oldSelection, newSelection);
  }

  const oldSkillLine = `  // Prefer a concept generated for the bot's own creative craft. If no exact match\n  // exists, the bot can pragmatically work on any compatible concept.\n  const compatible = opportunities.filter(o => o.creative_skill_id === bot.creative_skill_id);\n  const pool = compatible.length > 0 ? compatible : opportunities;`;
  const newSkillLine = `  // Every bot autonomously chooses a creative métier from the active skill catalog.\n  const activeSkills = masterDb.getCreativeSkills().filter(skill => skill.status === 'active');\n  if (activeSkills.length > 0) {\n    const chosenSkill = activeSkills[Math.abs(hashString(\`\${bot.id}:skill\`)) % activeSkills.length];\n    bot.creative_skill_id = chosenSkill.id;\n    bot.creative_skill_name = chosenSkill.name;\n    bot.current_task_title = \`01 • Métier choisi : \${chosenSkill.name}\`;\n  }\n\n  // Then search Phase 02 / Ideas for a concept compatible with that métier.\n  const compatible = opportunities.filter(o => o.creative_skill_id === bot.creative_skill_id);\n  const pool = compatible.length > 0 ? compatible : opportunities;`;
  if (orchestrator.includes(oldSkillLine)) {
    orchestrator = orchestrator.replace(oldSkillLine, newSkillLine);
  }

  fs.writeFileSync(orchestratorPath, orchestrator);
}

fs.writeFileSync(path, source);
