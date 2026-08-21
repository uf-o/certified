export type ModuleType = 'market' | 'pay';

export type MarketPhase = 1 | 2 | 3 | 4 | 5;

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
  status: 'verified' | 'pending' | 'custom';
  created_at: string;
  updated_at: string;
}

export type OpportunityClassification = 'TECH PRODUCT' | 'PHYSICAL PRODUCT' | 'SPECIALIZED SERVICE';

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
  target_audience: string;
  visual_concept_description: string;
  innovation_score: number; // 0 - 100
  feasibility_score: number; // 0 - 100
  impact_potential: number; // 0 - 100
  recommended_visual_vibe: string;
  generation_context?: Record<string, any>;
  created_at: string;
}

export interface ProjectBrief {
  id: string;
  project_title: string;
  company: Company;
  problem: Problem;
  mission: Mission;
  creative_skill: CreativeSkill;
  creative_task?: CreativeTask;
  opportunity: GeneratedOpportunity;
  solution_statement: string;
  creator_name: string;
  creator_handle: string;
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
  code: string; // e.g. "CR-8842"
  avatar_url?: string;
  is_verified: boolean;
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
  recipient_user_id?: string;
  recipient_username?: string;
  recipient_display_name?: string;
  recipient_code?: string;
  source_currency: string;
  destination_currency: string;
  source_amount: number;
  destination_amount: number;
  exchange_rate: number;
  fee_amount: number;
  fee_currency: string;
  memo?: string;
  receipt_hash: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface Receipt {
  receipt_id: string;
  transaction_id: string;
  issued_at: string;
  receipt_hash: string;
  type: TransactionType;
  sender_label: string;
  sender_code: string;
  recipient_label: string;
  recipient_code: string;
  source_amount_str: string;
  destination_amount_str: string;
  exchange_rate_str: string;
  fee_str: string;
  status: TransactionStatus;
  guarantee_seal: string;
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
