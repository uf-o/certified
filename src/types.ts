export type ModuleType = 'market' | 'pay' | 'tutorial';

export type MarketPhase = 0 | 1 | 2 | 3 | 4 | 5;

export type LanguageCode = 'en' | 'fr' | 'es';

// ==========================================
// CERTIFIED-MARKET DATA TYPES
// ==========================================

export interface Sector {
  id: string;
  name: string;
  description: string;
  sector_group: string;
  parent_sector_id?: string | null;
  slug: string;
  tags: string[];
  status: 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface Country {
  id: string;
  name: string;
  iso2: string;
  iso3: string;
  numeric_code: string;
  region: string;
  currency_id: string;
  currency_symbol: string;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface CreativeSkillCategory {
  id: string;
  name: string;
  description: string;
  display_order: number;
  icon_name?: string;
}

export interface CreativeSkill {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  capabilities: string[];
  typical_deliverables: string[];
  typical_services: string[];
  industries: string[];
  business_problems: string[];
  creative_methods: string[];
  output_types: string[];
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface CreativeTask {
  id: string;
  skill_id: string;
  category_id: string;
  task_name: string;
  description: string;
  capabilities_required: string[];
  typical_deliverable: string;
  output_type: string;
  service_type: string;
  applicable_industries: string[];
  applicable_problems: string[];
  applicable_missions: string[];
  complexity: 'Standard' | 'Advanced' | 'Enterprise';
  estimated_scope: string;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface Problem {
  id: string;
  title: string;
  description: string;
  sector_id: string;
  severity: 'Critical' | 'High' | 'Moderate' | 'Strategic';
  business_impact: string;
  root_cause: string;
  affected_audience: string;
  tags: string[];
  status: 'active' | 'resolved';
  created_at: string;
  updated_at: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  objective: string;
  sector_id: string;
  expected_impact: string;
  target_audience: string;
  constraints: string[];
  measurable_outcomes: string[];
  status: 'active' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  name: string;
  country_id: string;
  country_name?: string;
  country_iso2?: string;
  sector_id: string;
  sector_name?: string;
  entity_type: 'Public Enterprise' | 'Scaleup' | 'Startup' | 'Institution' | 'NGO' | 'Conglomerate';
  description: string;
  mission_id: string;
  mission_title?: string;
  mission_key_title?: string;
  problem_id: string;
  problem_title?: string;
  problem_solved?: string;
  problem_key_title?: string;
  current_solutions?: string;
  tags: string[];
  logo_hint?: string;
  website?: string;
  annual_revenue?: string;
  headquarters?: string;
  owner_name?: string;
  owner_email?: string;
  owner_code?: string;
  owner_title?: string;
  status: 'verified' | 'pending' | 'custom';
  created_at: string;
  updated_at: string;
}

export type OpportunityClassification = 'TECH PRODUCT' | 'PHYSICAL PRODUCT' | 'SPECIALIZED SERVICE';

export interface OpportunityCreativeTask {
  id?: string;
  task_name: string;
  deliverable: string;
  format: string;
  estimated_scope?: string;
  estimated_hours?: number;
  trade_rationale: string;
}

export interface GeneratedOpportunity {
  id: string;
  company_id: string;
  sector_id: string;
  problem_id: string;
  mission_id: string;
  creative_skill_id: string;
  creative_task_id?: string;
  name: string;
  tagline: string;
  category: string;
  product_classification: OpportunityClassification;
  creative_skill_angle: string;
  how_it_solves_problem: string;
  how_it_supports_mission: string;
  key_features: string[];
  creative_tasks?: OpportunityCreativeTask[];
  target_audience: string;
  visual_concept_description: string;
  innovation_score: number; // 0 - 100
  feasibility_score: number; // 0 - 100
  impact_potential: number; // 0 - 100
  recommended_visual_vibe: string;
  generation_context?: Record<string, any>;
  created_at: string;
}

export interface UserDossier {
  id: string;
  user_id: string;
  opportunity_id: string;
  opportunity_name: string;
  opportunity: GeneratedOpportunity;
  company_id: string;
  company_name: string;
  company_sector?: string;
  company_country?: string;
  company_logo?: string;
  creative_skill_id: string;
  creative_skill_name: string;
  product_classification: OpportunityClassification;
  tagline: string;
  creative_tasks: OpportunityCreativeTask[];
  key_features: string[];
  impact_potential: number;
  innovation_score: number;
  feasibility_score: number;
  recommended_visual_vibe: string;
  status: 'saved' | 'in_review' | 'active_brief' | 'completed' | 'BRIEF_IN_PROGRESS';
  notes?: string;
  dossier_code?: string;
  country_id?: string;
  sector_name?: string;
  skill_name?: string;
  mission_alignment?: string;
  problem_addressed?: string;
  opportunity_payload?: any;
  created_at: string;
  updated_at: string;
}

export interface ProjectBrief {
  id: string;
  project_title: string;
  title?: string;
  company: Company;
  problem: Problem;
  problem_statement?: string;
  mission: Mission;
  mission_statement?: string;
  creative_skill: CreativeSkill;
  creative_task?: CreativeTask;
  opportunity: GeneratedOpportunity;
  solution_statement: string;
  creator_name: string;
  creator_handle: string;
  estimated_rate_per_hour?: number;
  total_estimated_hours?: number;
  deliverables: Array<{
    id: string;
    title: string;
    description: string;
    format: string;
    estimated_hours: number;
    status: 'pending' | 'in_progress' | 'completed';
  }>;
  milestones: Array<{
    id: string;
    phase: string;
    deadline_days: number;
    payout_percentage: number;
    description: string;
  }>;
  budget_fiat: number;
  budget_currency: string;
  budget_ctr: number;
  created_at: string;
  updated_at: string;
}


export interface PostStudioAsset {
  id: string;
  project_id: string;
  asset_title: string;
  visual_prompt: string;
  art_style: string;
  color_palette: string[];
  typography_vibe: string;
  image_url?: string;
  svg_preview_data?: string;
  aspect_ratio: '1:1' | '16:9' | '4:3' | '9:16';
  generated_at: string;
  creator_notes: string;
  status: 'draft' | 'approved' | 'delivered';
}

// ==========================================
// CERTIFIED-PAY DATA TYPES
// ==========================================

export interface CertifiedUser {
  id: string;
  username: string;
  display_name: string;
  email: string;
  code: string; // e.g. "CR-8842" or "CR-9901"
  avatar_url?: string;
  is_verified: boolean;
  is_superadmin?: boolean;
  role?: 'SUPERADMIN' | 'CREATOR' | 'ENTERPRISE';
  status: 'active' | 'suspended';
  created_at: string;
  updated_at: string;
}

export interface Currency {
  id: string; // e.g. "USD", "CTR", "EUR"
  code: string;
  name: string;
  symbol: string;
  decimals: number;
  is_native_points: boolean; // true for CTR
  is_fiat: boolean;
  flag_emoji: string;
  status: 'active' | 'inactive';
}

export interface CurrencyRate {
  id: string;
  from_currency: string;
  to_currency: string;
  rate: number; // e.g. 1 USD = 10 CTR (0.10 USD / CTR)
  fee_percentage: number;
  last_updated: string;
}

export interface UserBalance {
  user_id: string;
  currency_code: string;
  balance_minor: number; // integer minor units (e.g. 1000 = $10.00 for 2 decimals, or CTR with 0 decimals)
  balance_formatted: string;
  available_balance: number;
}

export type TransactionType = 'SWAP' | 'TRANSFER_P2P' | 'MARKET_PAYOUT' | 'DEPOSIT';
export type TransactionStatus = 'COMPLETED' | 'PENDING' | 'FAILED' | 'REVERTED';

export interface Transaction {
  id: string;
  type: TransactionType;
  status: TransactionStatus;
  sender_user_id?: string;
  sender_username?: string;
  sender_display_name?: string;
  sender_code?: string;
  sender_email?: string;
  recipient_user_id?: string;
  recipient_username?: string;
  recipient_display_name?: string;
  recipient_code?: string;
  recipient_email?: string;
  recipient_id?: string;
  recipient_identifier?: string;
  source_currency: string;
  destination_currency: string;
  source_amount: number;
  destination_amount: number;
  amount?: number;
  currency_code?: string;
  exchange_rate: number;
  fee_amount: number;
  fee_currency: string;
  memo?: string;
  description?: string;
  receipt_hash: string;
  receipt_id?: string;
  receipt_number?: string;
  invoice_number?: string;
  ip_transfer_clause?: string;
  metadata?: Record<string, any>;
  created_at: string;
}


export interface PaymentLink {
  id: string;
  token: string;
  sender_id: string;
  sender_name: string;
  sender_code: string;
  sender_email?: string;
  amount: number;
  currency: string;
  memo?: string;
  status: 'active' | 'claimed' | 'cancelled';
  claimed_by_user_id?: string;
  claimed_by_name?: string;
  claimed_at?: string;
  created_at: string;
}

export interface Receipt {
  receipt_id: string;
  transaction_id: string;
  invoice_number?: string;
  issued_at: string;
  receipt_hash: string;
  type: TransactionType;
  sender_label: string;
  sender_code: string;
  sender_email?: string;
  recipient_label: string;
  recipient_code: string;
  recipient_email?: string;
  source_amount_str: string;
  destination_amount_str: string;
  exchange_rate_str: string;
  fee_str: string;
  status: TransactionStatus;
  guarantee_seal: string;
  ip_transfer_clause?: string;
  ip_assignee?: string;
  ip_assignee_code?: string;
  ip_assignee_email?: string;
  company_name?: string;
  project_title?: string;
  memo?: string;
}

export interface AuditLog {
  id: string;
  event_type: string;
  user_id?: string;
  ip_address?: string;
  details: string;
  timestamp: string;
}

export interface TranslationDictionary {
  [key: string]: {
    en: string;
    fr: string;
    es: string;
  };
}

// ==========================================
// AUTONOMOUS CREATIVE BOTS & VAULT TYPES
// ==========================================

export type BotExecutionStatus = 'idle' | 'executing' | 'debugging' | 'depositing' | 'completed';

export type CreativeCodingFramework =
  | 'processing_pde'
  | 'p5js'
  | 'threejs'
  | 'canvas_svg'
  | 'glsl_shader'
  | 'tonejs'
  | 'hydra';

export interface CreativeBot {
  id: string;
  human_name: string;
  role_title: string;
  avatar_url: string;
  creative_skill_id: string;
  creative_skill_name: string;
  category_id?: string;
  category_name?: string;
  assigned_company_id: string;
  assigned_company_name: string;
  assigned_sector_id: string;
  assigned_sector_name: string;
  status: BotExecutionStatus;
  current_task_title: string;
  completed_missions_count: number;
  total_earnings_usd: number;
  total_earnings_ctr: number;
  reputation_score: number;
  autonomous_loop_active: boolean;
  specialized_libraries: string[];
  system_prompt: string;
  description: string;
  created_at: string;
  last_active_at: string;
}

export interface CreativeCodingDebugReport {
  verified: boolean;
  syntax_check: 'PASS' | 'WARN' | 'FAIL';
  runtime_test: 'SUCCESS' | 'OPTIMIZED' | 'RECOVERED';
  iterations: number;
  error_recovered?: string;
  notes: string;
}

export interface CreativeCodingVaultItem {
  id: string;
  bot_id: string;
  bot_human_name: string;
  bot_avatar_url: string;
  creative_skill_id: string;
  creative_skill_name: string;
  company_id: string;
  company_name: string;
  company_sector: string;
  mission_title: string;
  task_description: string;
  opportunity_id?: string;
  opportunity_name?: string;
  opportunity_classification?: string;
  concept_tagline?: string;
  brief_id?: string;
  deliverable_id?: string;
  deliverable_title?: string;
  deliverable_format?: string;
  work_packages?: string[];
  reward_usd: number;
  reward_ctr: number;
  framework: CreativeCodingFramework;
  file_name: string;
  file_extension: string;
  source_code: string;
  execution_output: string;
  debug_log: CreativeCodingDebugReport;
  kpis: {
    lines_of_code: number;
    fps_simulation: number;
    memory_kb: number;
    complexity_score: number;
  };
  tags: string[];
  created_at: string;
  hash: string;
  download_url?: string;
}

export interface BotActivityLog {
  id: string;
  bot_id: string;
  bot_name: string;
  event_type:
    | 'BOT_SPAWNED'
    | 'COMPANY_ASSIGNED'
    | 'TASK_DISCOVERED'
    | 'CHAIN_GENERATED'
    | 'BRIEF_ANALYZED'
    | 'CODE_GENERATING'
    | 'CODE_DEBUGGED'
    | 'VAULT_DEPOSITED'
    | 'FUNDS_HARVESTED';
  details: string;
  timestamp: string;
  amount_usd?: number;
}

export interface KpiTimelinePoint {
  time: string;
  timestamp: number;
  earnings_usd: number;
  earnings_ctr: number;
  missions_count: number;
  vault_items_count: number;
  delta_revenue: number;
}

export interface AdminKpiSummary {
  total_bots: number;
  active_bots_count: number;
  total_missions_completed: number;
  total_earnings_usd: number;
  total_earnings_ctr: number;
  total_vault_items: number;
  total_companies_served: number;
  self_debug_success_rate: number;
  skills_covered_count: number;
  sectors_covered_count: number;
  kpi_timeline: KpiTimelinePoint[];
  top_earning_bots: Array<{
    bot_id: string;
    bot_name: string;
    skill_name: string;
    earnings_usd: number;
    tasks_count: number;
  }>;
  sector_distribution: Array<{
    sector_name: string;
    missions_count: number;
    earnings_usd: number;
  }>;
  framework_distribution: Array<{
    framework: string;
    count: number;
  }>;
}

