import { masterDb } from './db.js';
import { CreativeCodingEngine } from './creativeCodingEngine.js';
import { CreativeBot, GeneratedOpportunity, ProjectBrief, CreativeTask } from '../types.js';

/**
 * Autonomous agent workflow:
 * Market 01 -> Generate 1000 Rows -> Market 02 Ideas -> select concept
 * -> Market 03 Brief -> analyze deliverables/work packages -> Creative Coding
 * -> debug -> deposit the concept-linked script in the Admin Vault.
 */
export function executeConceptDrivenBotCycle(): {
  executedCount: number;
  newVaultItems: any[];
  totalCycleRevenueUsd: number;
  generatedRows: boolean;
} {
  let opportunities = masterDb.getOpportunities();
  let generatedRows = false;

  // The equivalent of pressing the Market "Generate 1000 Rows" control when the
  // concept catalog is empty. The generated companies and ideas become browseable
  // through the same application data model used by human users.
  if (opportunities.length === 0) {
    const chain = masterDb.generateOpportunityChain();
    opportunities = chain.chain.opportunities;
    generatedRows = true;
  }

  const bots = masterDb.getBots().filter(bot => bot.autonomous_loop_active);
  const selectedBots = bots.slice(0, Math.min(bots.length, 6));
  const newVaultItems: any[] = [];
  let totalCycleRevenueUsd = 0;

  for (const bot of selectedBots) {
    const result = executeSingleBotMission(bot, opportunities);
    if (!result) continue;
    newVaultItems.push(result.vaultItem);
    totalCycleRevenueUsd += result.reward;
  }

  return {
    executedCount: newVaultItems.length,
    newVaultItems,
    totalCycleRevenueUsd,
    generatedRows
  };
}

function executeSingleBotMission(bot: CreativeBot, opportunities: GeneratedOpportunity[]) {
  // 01 — Navigate the company/concept catalog.
  bot.status = 'executing';
  bot.current_task_title = '01 • Recherche de nouveaux concepts dans CERTIFIED-MARKET';
  bot.last_active_at = new Date().toISOString();
  masterDb.logBotActivity({
    bot_id: bot.id,
    bot_name: bot.human_name,
    event_type: 'TASK_DISCOVERED',
    details: `Navigation autonome : Market 01 → Market 02. ${opportunities.length} concepts disponibles après génération du catalogue.`
  });

  // Prefer a concept generated for the bot's own creative craft. If no exact match
  // exists, the bot can pragmatically work on any compatible concept.
  const compatible = opportunities.filter(o => o.creative_skill_id === bot.creative_skill_id);
  const pool = compatible.length > 0 ? compatible : opportunities;
  const offset = Math.abs(hashString(bot.id)) % pool.length;
  const opportunity = pool[offset];
  if (!opportunity) return null;

  bot.assigned_company_id = opportunity.company_id;
  bot.assigned_company_name = masterDb.getCompanyById(opportunity.company_id)?.name || bot.assigned_company_name;

  masterDb.logBotActivity({
    bot_id: bot.id,
    bot_name: bot.human_name,
    event_type: 'CHAIN_GENERATED',
    details: `Market 02 • Ideas : concept sélectionné "${opportunity.name}" (${opportunity.id}). Le bot lit le concept, son secteur, sa mission et ses tâches créatives.`
  });

  // 02 — Read the project brief, using the same Phase 03 contract as the UI.
  const company = masterDb.getCompanyById(opportunity.company_id);
  if (!company) return null;
  const sector = masterDb.getSectors().find(s => s.id === opportunity.sector_id) || masterDb.getSectors()[0];
  if (!sector) return null;

  const problem = masterDb.getProblems().find(p => p.id === opportunity.problem_id) || masterDb.getProblems()[0];
  const mission = masterDb.getMissions().find(m => m.id === opportunity.mission_id) || masterDb.getMissions()[0];
  const skill = masterDb.getCreativeSkillById(opportunity.creative_skill_id);
  if (!problem || !mission || !skill) return null;

  const brief = buildBotBrief(bot, opportunity, company, problem, mission, skill);
  masterDb.saveProjectBrief(brief);

  masterDb.logBotActivity({
    bot_id: bot.id,
    bot_name: bot.human_name,
    event_type: 'BRIEF_ANALYZED',
    details: `Market 03 • Brief lu et analysé : ${brief.deliverables.length} deliverables et ${brief.milestones.length} milestones. Work packages : ${brief.deliverables.map(d => d.title).join(' | ')}.`
  });

  // 03 — Choose one concrete deliverable that this bot has not already produced
  // for this exact concept. Two different bots may intentionally implement the same
  // concept; their code remains unique because bot identity is part of the source.
  const existing = masterDb.getVaultItems(bot.id).filter(item => item.opportunity_id === opportunity.id);
  const deliverable = brief.deliverables.find(d => !existing.some(item => item.deliverable_id === d.id)) || brief.deliverables[existing.length % brief.deliverables.length];
  if (!deliverable) return null;

  const workPackages = brief.deliverables.map(d => `${d.title} — ${d.description}`);
  bot.current_task_title = `03 • Creative Coding : ${deliverable.title}`;
  bot.status = 'executing';

  masterDb.logBotActivity({
    bot_id: bot.id,
    bot_name: bot.human_name,
    event_type: 'CODE_GENERATING',
    details: `Creative Coding : création du deliverable "${deliverable.title}" pour le concept ${opportunity.id}. Framework Processing .pde. ${workPackages.length} work packages analysés.`
  });

  const reward = CreativeCodingEngine.calculateReward();
  bot.status = 'debugging';

  const vaultItem = CreativeCodingEngine.generateCreativeCodingArtifact(
    bot,
    company,
    sector,
    deliverable.title,
    deliverable.description,
    reward,
    {
      opportunity,
      brief,
      deliverable: {
        id: deliverable.id,
        title: deliverable.title,
        format: deliverable.format,
        description: deliverable.description
      },
      workPackages
    }
  );

  masterDb.logBotActivity({
    bot_id: bot.id,
    bot_name: bot.human_name,
    event_type: 'CODE_DEBUGGED',
    details: `Self-debug du script ${vaultItem.file_name} : ${vaultItem.debug_log.syntax_check}, runtime ${vaultItem.debug_log.runtime_test}, ${vaultItem.kpis.lines_of_code} lignes.`
  });

  // 04 — Deposit a concept-linked artifact in the existing Admin Vault.
  masterDb.saveVaultItem(vaultItem);
  bot.status = 'completed';
  bot.completed_missions_count += 1;
  bot.total_earnings_usd += reward;
  bot.total_earnings_ctr += reward * 10;
  bot.last_active_at = new Date().toISOString();
  bot.current_task_title = `Terminé • ${opportunity.name} → ${deliverable.title}`;

  masterDb.logBotActivity({
    bot_id: bot.id,
    bot_name: bot.human_name,
    event_type: 'VAULT_DEPOSITED',
    details: `Vault : ${vaultItem.file_name}. Concept=${opportunity.id}. Deliverable=${deliverable.id}. Aperçu et téléchargement disponibles dans la Console Admin.`,
    amount_usd: reward
  });

  return { vaultItem, reward };
}

function buildBotBrief(
  bot: CreativeBot,
  opportunity: GeneratedOpportunity,
  company: any,
  problem: any,
  mission: any,
  skill: any
): ProjectBrief {
  const rawTasks = opportunity.creative_tasks || [];
  const deliverables = rawTasks.length > 0
    ? rawTasks.map((task, index) => ({
        id: `deliv_${opportunity.id}_${index + 1}`,
        title: task.task_name,
        description: `${task.trade_rationale} Livrable attendu : ${task.deliverable}.`,
        format: task.format,
        estimated_hours: task.estimated_hours || 24,
        status: index === 0 ? 'in_progress' as const : 'pending' as const
      }))
    : [{
        id: `deliv_${opportunity.id}_1`,
        title: `Implémentation créative — ${skill.name}`,
        description: `Prototype créatif codé répondant au concept ${opportunity.name}.`,
        format: 'Processing .pde',
        estimated_hours: 24,
        status: 'in_progress' as const
      }];

  const totalHours = deliverables.reduce((sum, item) => sum + item.estimated_hours, 0);

  return {
    id: `brief_bot_${opportunity.id}_${bot.id}_${Date.now()}`,
    project_title: `${opportunity.name} — Autonomous Creative Build`,
    company,
    problem,
    problem_statement: problem.description,
    mission,
    mission_statement: mission.objective,
    creative_skill: skill,
    opportunity,
    solution_statement: opportunity.how_it_solves_problem,
    creator_name: bot.human_name,
    creator_handle: `@${bot.id}`,
    total_estimated_hours: totalHours,
    deliverables,
    milestones: [
      {
        id: `ms_${opportunity.id}_1`,
        phase: 'Concept comprehension & work-package analysis',
        deadline_days: 1,
        payout_percentage: 20,
        description: 'Read the Phase 02 concept and Phase 03 brief.'
      },
      {
        id: `ms_${opportunity.id}_2`,
        phase: 'Creative Coding implementation & debugging',
        deadline_days: 3,
        payout_percentage: 60,
        description: 'Generate, inspect and self-debug the deliverable source code.'
      },
      {
        id: `ms_${opportunity.id}_3`,
        phase: 'Vault delivery & preview',
        deadline_days: 4,
        payout_percentage: 20,
        description: 'Deposit the source code with its concept and deliverable references.'
      }
    ],
    budget_fiat: 4500,
    budget_currency: 'USD',
    budget_ctr: 45000,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) - hash + value.charCodeAt(i)) | 0;
  }
  return hash;
}
