import fs from 'node:fs';

const path = 'server.ts';
const orchestratorPath = 'src/server/autonomousBotOrchestrator.ts';
const adminDashboardPath = 'src/components/admin/AdminDashboardModal.tsx';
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

// The Admin Vault used to render one generic particle/wave/grid animation for almost every item.
// Replace that renderer with a deterministic concept-aware renderer driven by the actual Phase 02
// concept, tagline, mission, deliverable, craft and work packages stored on the Vault item.
if (fs.existsSync(adminDashboardPath)) {
  let adminDashboard = fs.readFileSync(adminDashboardPath, 'utf8');
  const previewStart = adminDashboard.indexOf('  // Handle canvas visual preview when a vault item is viewed');
  const previewEndMarker = '  }, [selectedVaultItem]);';
  const previewEnd = previewStart >= 0 ? adminDashboard.indexOf(previewEndMarker, previewStart) : -1;

  if (previewStart >= 0 && previewEnd >= 0) {
    const conceptAwarePreview = `  // Handle canvas visual preview from the ACTUAL Phase 02 concept and deliverable.
  // This is intentionally not a generic fallback animation: the visual grammar changes with
  // the concept, product classification, craft, mission, deliverable and work packages.
  useEffect(() => {
    if (!selectedVaultItem || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    let frame = 0;
    const width = canvas.width;
    const height = canvas.height;

    const text = [
      selectedVaultItem.opportunity_name,
      selectedVaultItem.concept_tagline,
      selectedVaultItem.mission_title,
      selectedVaultItem.task_description,
      selectedVaultItem.deliverable_title,
      selectedVaultItem.deliverable_format,
      selectedVaultItem.creative_skill_name,
      selectedVaultItem.company_name,
      selectedVaultItem.company_sector,
      ...(selectedVaultItem.work_packages || []),
      ...(selectedVaultItem.tags || [])
    ].filter(Boolean).join(' ').toLowerCase();

    const has = (...terms: string[]) => terms.some(term => text.includes(term));
    const hash = (value: string) => {
      let h = 2166136261;
      for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
      return h >>> 0;
    };
    const seed = hash(text);
    const rng = (index: number) => {
      const x = Math.sin(seed * 0.000001 + index * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    };

    // Select the visual grammar from the concept itself, not from one hard-coded animation.
    const mode =
      has('music', 'audio', 'sound', 'son', 'rhythm', 'beat', 'r&b', 'trap', 'frequency', 'fft') ? 'audio' :
      has('fashion', 'mode', 'textile', 'couture', 'garment', 'vêtement') ? 'fashion' :
      has('architecture', 'architect', 'building', 'bâtiment', 'urban', 'city', 'ville') ? 'architecture' :
      has('data', 'dashboard', 'analytics', 'statistic', 'donnée', 'matrix', 'finance') ? 'data' :
      has('brand', 'branding', 'logo', 'identity', 'marque', 'packaging', 'campaign') ? 'branding' :
      has('product', 'object', 'prototype', 'industrial', 'device', 'hardware', 'produit', 'objet') ? 'product' :
      has('film', 'video', 'cinema', 'cinéma', 'motion', 'animation', 'clip') ? 'cinema' :
      has('nature', 'forest', 'plant', 'organic', 'ecology', 'naturel', 'écologique') ? 'organic' :
      has('3d', 'three', 'spatial', 'vr', 'ar', 'volume') ? 'spatial' :
      'concept';

    const accent = [
      ['#38BDF8', '#2563EB', '#E0F2FE'],
      ['#F472B6', '#8B5CF6', '#FCE7F3'],
      ['#10B981', '#059669', '#D1FAE5'],
      ['#F59E0B', '#EA580C', '#FEF3C7'],
      ['#A78BFA', '#4F46E5', '#EDE9FE']
    ][seed % 5];

    const drawText = () => {
      ctx.save();
      ctx.fillStyle = 'rgba(248,250,252,0.78)';
      ctx.font = '600 11px monospace';
      ctx.fillText((selectedVaultItem.opportunity_name || selectedVaultItem.mission_title || 'CONCEPT').slice(0, 62), 18, height - 30);
      ctx.fillStyle = accent[0];
      ctx.fillText((selectedVaultItem.deliverable_title || selectedVaultItem.creative_skill_name || mode).slice(0, 62), 18, height - 13);
      ctx.restore();
    };

    const render = () => {
      frame += 1;
      time += 0.016;
      ctx.fillStyle = '#07111F';
      ctx.fillRect(0, 0, width, height);

      // Subtle concept-specific atmosphere.
      const glow = ctx.createRadialGradient(width * 0.5, height * 0.42, 10, width * 0.5, height * 0.42, width * 0.7);
      glow.addColorStop(0, accent[1] + '35');
      glow.addColorStop(1, '#07111F00');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      if (mode === 'audio') {
        const bars = 64;
        for (let i = 0; i < bars; i++) {
          const wave = (Math.sin(time * 3 + i * 0.31 + rng(i) * 3) + 1) / 2;
          const envelope = Math.pow(Math.sin(Math.PI * i / (bars - 1)), 0.7);
          const h = 18 + wave * envelope * 220;
          const x = 22 + i * ((width - 44) / bars);
          ctx.fillStyle = i % 3 === 0 ? accent[0] : accent[1];
          ctx.fillRect(x, height * 0.58 - h, 5, h);
        }
        ctx.strokeStyle = accent[2] + '55';
        ctx.beginPath();
        for (let x = 0; x < width; x += 4) {
          const y = height * 0.42 + Math.sin(x * 0.026 + time * 4) * 24 + Math.sin(x * 0.071 - time * 2) * 9;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (mode === 'fashion') {
        ctx.translate(width / 2, height / 2 - 10);
        for (let layer = 0; layer < 9; layer++) {
          ctx.beginPath();
          const rx = 65 + layer * 13;
          const ry = 130 - layer * 5;
          for (let i = 0; i <= 80; i++) {
            const a = (i / 80) * Math.PI * 2;
            const wobble = Math.sin(a * 5 + time * 2 + layer) * 4;
            const x = Math.cos(a) * (rx + wobble);
            const y = Math.sin(a) * (ry + wobble);
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.strokeStyle = layer % 2 ? accent[0] : accent[1];
          ctx.globalAlpha = 0.9 - layer * 0.07;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (mode === 'architecture') {
        const cols = 10;
        const rows = 7;
        const cellW = width / cols;
        const cellH = height / rows;
        for (let x = 0; x < cols; x++) {
          for (let y = 0; y < rows; y++) {
            const wave = (Math.sin(x * 0.7 + y * 0.45 + time) + 1) / 2;
            const h = 20 + wave * 150;
            ctx.fillStyle = (x + y) % 2 ? accent[1] : accent[0];
            ctx.globalAlpha = 0.35 + wave * 0.6;
            ctx.fillRect(x * cellW + 8, height - h - 18, cellW - 16, h);
          }
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = accent[2] + '44';
        for (let x = 0; x < width; x += 45) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
      } else if (mode === 'data') {
        const points = 42;
        ctx.strokeStyle = accent[0];
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < points; i++) {
          const x = 25 + i * ((width - 50) / (points - 1));
          const y = height * 0.62 - (25 + ((Math.sin(i * 0.73 + time) + 1) / 2) * 180 + rng(i) * 45);
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          ctx.fillStyle = accent[2];
          ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath();
        }
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF18';
        for (let y = 70; y < height - 55; y += 55) { ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(width - 20, y); ctx.stroke(); }
      } else if (mode === 'branding') {
        ctx.translate(width / 2, height / 2 - 15);
        for (let i = 0; i < 7; i++) {
          const size = 230 - i * 28;
          ctx.strokeStyle = i % 2 ? accent[0] : accent[1];
          ctx.lineWidth = 3;
          ctx.rotate(0.08 + Math.sin(time + i) * 0.002);
          ctx.strokeRect(-size / 2, -size / 2, size, size);
        }
        ctx.rotate(-0.45);
        ctx.fillStyle = accent[2];
        ctx.font = '900 46px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText((selectedVaultItem.company_name || 'BRAND').slice(0, 12).toUpperCase(), 0, 16);
      } else if (mode === 'product') {
        ctx.translate(width / 2, height / 2);
        ctx.rotate(Math.sin(time * 0.6) * 0.08);
        const w = 250;
        const h = 170;
        ctx.fillStyle = accent[1] + '55';
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.strokeStyle = accent[0];
        ctx.lineWidth = 3;
        ctx.strokeRect(-w / 2, -h / 2, w, h);
        ctx.fillStyle = accent[2];
        ctx.fillRect(-55, -38, 110, 76);
        for (let i = 0; i < 6; i++) {
          ctx.strokeStyle = accent[0] + '99';
          ctx.beginPath(); ctx.moveTo(-w / 2 + 15, -55 + i * 22); ctx.lineTo(w / 2 - 15, -55 + i * 22); ctx.stroke();
        }
      } else if (mode === 'cinema') {
        for (let i = 0; i < 8; i++) {
          const y = 80 + i * 54 + Math.sin(time * 2 + i) * 4;
          ctx.fillStyle = i % 2 ? accent[1] : accent[0];
          ctx.fillRect(40, y, width - 80, 32);
          ctx.fillStyle = '#07111F';
          for (let x = 55; x < width - 55; x += 36) ctx.fillRect(x, y + 7, 20, 18);
        }
      } else if (mode === 'organic') {
        ctx.translate(width / 2, height / 2);
        for (let i = 0; i < 24; i++) {
          const a = i * 0.9 + time * 0.15;
          const r = 25 + i * 8;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r * 0.65;
          ctx.strokeStyle = i % 2 ? accent[0] : accent[1];
          ctx.beginPath(); ctx.ellipse(x, y, 18 + i * 1.4, 42 + i * 1.7, a, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (mode === 'spatial') {
        ctx.translate(width / 2, height / 2);
        for (let z = 0; z < 10; z++) {
          const size = 60 + z * 24;
          const rot = time * 0.25 + z * 0.18;
          ctx.save(); ctx.rotate(rot);
          ctx.strokeStyle = z % 2 ? accent[0] : accent[1];
          ctx.strokeRect(-size / 2, -size / 2, size, size);
          ctx.restore();
        }
      } else {
        // Concept-specific generative composition for concepts without a recognised category.
        const nodes = 28 + (seed % 20);
        const centerX = width / 2;
        const centerY = height / 2;
        for (let i = 0; i < nodes; i++) {
          const angle = i / nodes * Math.PI * 2 + time * (0.08 + rng(i) * 0.12);
          const radius = 40 + rng(i + 100) * 230;
          const x = centerX + Math.cos(angle) * radius;
          const y = centerY + Math.sin(angle) * radius * 0.62;
          ctx.fillStyle = i % 2 ? accent[0] : accent[1];
          ctx.beginPath(); ctx.arc(x, y, 3 + rng(i + 200) * 7, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = accent[0] + '22';
          ctx.beginPath(); ctx.moveTo(centerX, centerY); ctx.lineTo(x, y); ctx.stroke();
        }
      }

      drawText();
      animFrameIdRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    };
  }, [selectedVaultItem]);`;

    adminDashboard = adminDashboard.slice(0, previewStart) + conceptAwarePreview + adminDashboard.slice(previewEnd + previewEndMarker.length);
    fs.writeFileSync(adminDashboardPath, adminDashboard);
  }
}

fs.writeFileSync(path, source);
