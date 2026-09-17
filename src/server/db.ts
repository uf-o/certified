import crypto from 'crypto';
import {
  Sector,
  Country,
  CreativeSkillCategory,
  CreativeSkill,
  CreativeTask,
  Problem,
  Mission,
  Company,
  GeneratedOpportunity,
  UserDossier,
  ProjectBrief,
  PostStudioAsset,
  CertifiedUser,
  Currency,
  CurrencyRate,
  UserBalance,
  Transaction,
  Receipt,
  AuditLog,
  PaymentLink,
  CreativeBot,
  CreativeCodingVaultItem,
  BotActivityLog,
  AdminKpiSummary,
  KpiTimelinePoint
} from '../types.js';
import { SECTORS_DATA } from '../data/sectorsData.js';
import { COUNTRIES_DATA } from '../data/countriesData.js';
import { CREATIVE_SKILLS_DATA, SKILL_CATEGORIES_DATA } from '../data/creativeSkillsData.js';
import { OpportunityChainGenerator, CompleteOpportunityChain } from '../data/opportunityChainGenerator.js';
import { CraftSectorOpportunityEngine } from '../data/craftSectorOpportunityEngine.js';
import { CreativeCodingEngine } from './creativeCodingEngine.js';

// Superadmin Identity & Infinite Central Treasury Constants
export const SUPERADMIN_ID = 'usr_google_jeanchristophe';
export const SUPERADMIN_USERNAME = 'certified.admin';
export const SUPERADMIN_NAME = 'Certified';
export const SUPERADMIN_EMAIL = 'admin@certified.app';
export const SUPERADMIN_CODE = 'CR-9901';
export const SUPERADMIN_MAX_BALANCE = 999999999999999;
export const SUPERADMIN_PASSWORD = 'y1905R3108#';
export const SUPERADMIN_PASSWORDS = ['y1905R3108#', 'y1905R3108@'];

export function verifyAdminPassword(input: string): boolean {
  if (!input) return false;
  return SUPERADMIN_PASSWORDS.includes(input.trim());
}

// Master in-memory relational database state with full query interfaces
class MasterDatabase {
  private sectors: Map<string, Sector> = new Map();
  private countries: Map<string, Country> = new Map();
  private skillCategories: Map<string, CreativeSkillCategory> = new Map();
  private skills: Map<string, CreativeSkill> = new Map();
  private tasks: Map<string, CreativeTask> = new Map();
  private problems: Map<string, Problem> = new Map();
  private missions: Map<string, Mission> = new Map();
  private companies: Map<string, Company> = new Map();
  private opportunities: Map<string, GeneratedOpportunity> = new Map();
  private userDossiers: Map<string, UserDossier> = new Map();
  private projects: Map<string, ProjectBrief> = new Map();
  private assets: Map<string, PostStudioAsset> = new Map();

  // Certified-Pay tables
  private users: Map<string, CertifiedUser> = new Map();
  private currencies: Map<string, Currency> = new Map();
  private rates: Map<string, CurrencyRate> = new Map();
  private balances: Map<string, Map<string, number>> = new Map(); // userId -> currencyCode -> balanceMinor
  private transactions: Map<string, Transaction> = new Map();
  private receipts: Map<string, Receipt> = new Map();
  private paymentLinks: Map<string, PaymentLink> = new Map();
  private auditLogs: AuditLog[] = [];
  private activeUserId: string = '';

  // Autonomous Creative Bots & Creative Coding Vault (Admin Only)
  private bots: Map<string, CreativeBot> = new Map();
  private vaultItems: Map<string, CreativeCodingVaultItem> = new Map();
  private botActivityLogs: BotActivityLog[] = [];
  private autonomousLoopActive: boolean = true;
  private kpiTimeline: KpiTimelinePoint[] = [];

  constructor() {
    this.seedDatabase();
  }

  private seedDatabase() {
    // 1. ALL MASTER COUNTRIES & REGIONS
    COUNTRIES_DATA.forEach(c => this.countries.set(c.id, c));

    // 2. ALL 38 MASTER SECTORS
    SECTORS_DATA.forEach(s => this.sectors.set(s.id, s));

    // 3. ALL 12 CREATIVE SKILL CATEGORIES
    SKILL_CATEGORIES_DATA.forEach(c => this.skillCategories.set(c.id, c));

    // 4. ALL 91 MASTER CREATIVE SKILLS
    CREATIVE_SKILLS_DATA.forEach(sk => this.skills.set(sk.id, sk));

    // 5. CREATIVE TASKS — Seed at least ONE authentic creative task for EVERY single creative skill (91/91 skills)
    const defaultSector = SECTORS_DATA[0];
    const defaultCountry = COUNTRIES_DATA[0];
    const defaultCompany: Company = {
      id: 'comp_seed_init',
      name: 'Alpha Horizon Enterprise',
      country_id: defaultCountry.id,
      country_name: defaultCountry.name,
      country_iso2: defaultCountry.iso2,
      sector_id: defaultSector.id,
      sector_name: defaultSector.name,
      entity_type: 'Scaleup',
      description: 'Entreprise technologique et industrielle de pointe.',
      mission_id: 'miss_tech_explain',
      problem_id: 'prob_fin_trust',
      problem_key_title: 'Optimisation des performances et transformation créative',
      owner_name: SUPERADMIN_NAME,
      owner_email: SUPERADMIN_EMAIL,
      owner_code: SUPERADMIN_CODE,
      owner_title: 'Superadmin & Propriétaire Légal',
      tags: ['Innovation', 'Certified'],
      status: 'verified',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    CREATIVE_SKILLS_DATA.forEach((skill, idx) => {
      const sector = SECTORS_DATA[idx % SECTORS_DATA.length];
      const country = COUNTRIES_DATA[idx % COUNTRIES_DATA.length];
      const task = OpportunityChainGenerator.generateDynamicTaskForSkill(
        skill,
        sector,
        country,
        defaultCompany,
        `Goulot opérationnel et défi de performance dans ${sector.name}`,
        `Établir le leadership sectoriel et l'excellence métier`,
        idx + 1,
        'init'
      );
      this.tasks.set(task.id, task);
    });

    // 6. PROBLEMS
    const problemList: Problem[] = [
      {
        id: 'prob_fin_trust',
        title: 'Institutional Distrust & Complex Settlement Friction in Global Payments',
        description: 'Cross-border settlements take 3-5 days with opaque fee structures and high intermediary failure rates, eroding user confidence and business velocity.',
        sector_id: 'sec_fintech',
        severity: 'Critical',
        business_impact: 'Annual loss of $42B in trapped working capital and 28% international customer cart abandonment.',
        root_cause: 'Fragmented legacy SWIFT rails, lack of atomic real-time settlement, and opaque conversion margins.',
        affected_audience: 'Global digital enterprises, cross-border freelance creators, and institutional treasuries.',
        tags: ['Settlement', 'Liquidity', 'Transparency', 'Friction'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'prob_ai_blackbox',
        title: 'Black-Box Opaque Decision Making in Autonomous AI Systems',
        description: 'Enterprise stakeholders resist deploying automated models due to the inability to inspect, audit, or understand the visual and logical chain of inference.',
        sector_id: 'sec_tech',
        severity: 'High',
        business_impact: 'Regulatory compliance fines and 65% delay in enterprise AI adoption across regulated industries.',
        root_cause: 'Dense neural architectures without semantic visualization layers or explainable telemetry.',
        affected_audience: 'Chief Risk Officers, healthcare clinicians, and autonomous systems regulators.',
        tags: ['Explainability', 'Governance', 'Observability', 'Trust'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'prob_grid_curtail',
        title: 'Severe Renewable Energy Curtailment & Peak Grid Instability',
        description: 'Massive solar and wind installations produce excess power during low-demand midday hours, forcing costly generation curtailment while evening peaks rely on coal/gas.',
        sector_id: 'sec_energy',
        severity: 'Critical',
        business_impact: '30% wasted clean energy yield and unstable utility operating margins.',
        root_cause: 'Inadequate distributed storage capacity and rigid centralized distribution grids.',
        affected_audience: 'Independent Power Producers, municipal utilities, and industrial consumers.',
        tags: ['Grid Storage', 'Curtailment', 'Decarbonization', 'Energy'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'prob_urban_heat',
        title: 'Extreme Urban Heat Island Effect & Concrete Carbon Overload',
        description: 'Dense metropolitan centers suffer from 4-8°C elevated temperatures and poor air quality due to dark impermeable surfaces and unshaded concrete.',
        sector_id: 'sec_arch',
        severity: 'Strategic',
        business_impact: 'Elevated public healthcare strain, massive cooling electricity consumption, and climate migration.',
        root_cause: 'Monolithic non-porous building envelopes and absence of vertical bioclimatic microclimates.',
        affected_audience: 'Urban residents, municipal authorities, and property developers.',
        tags: ['Bioclimatic', 'Urban Heat', 'Living Facades', 'Carbon'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'prob_bio_coldchain',
        title: 'Cold-Chain Biological Degradation During Last-Mile Delivery',
        description: 'Temperature-sensitive mRNA therapeutics and living cellular vaccines spoil when transport exceeds strict temperature thresholds in remote regions.',
        sector_id: 'sec_health',
        severity: 'Critical',
        business_impact: 'Loss of life-saving medical supplies and $35B in pharmaceutical transit spoilage annually.',
        root_cause: 'Bulky dry-ice packaging without autonomous continuous temperature-adaptive insulation.',
        affected_audience: 'Vaccination programs, rural clinics, and pharmaceutical supply chains.',
        tags: ['Cold-Chain', 'Therapeutics', 'Biologics', 'Logistics'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'prob_londo_bus_infra',
        title: 'Manque d’infrastructures digitales pour simplifier l’achat de tickets de bus à distance',
        description: 'Au Cameroun et en Afrique Centrale, l’achat de tickets de bus interurbains reste prisonnier de files d’attente physiques interminables et de systèmes manuels opaques entraînant fraudes, pertes de temps et stress massif pour les voyageurs.',
        sector_id: 'sec_sec_automotive',
        severity: 'Critical',
        business_impact: 'Perte de plusieurs heures par voyageur, litiges aux guichets et saturation des gares routières.',
        root_cause: 'Absence de plateformes numériques de réservation à distance sécurisées connectées aux paiements mobiles (MTN MoMo, Orange Money).',
        affected_audience: 'Voyageurs interurbains, familles, professionnels, étudiants et transporteurs au Cameroun.',
        tags: ['Transports', 'Billetterie', 'Digitalisation', 'Cameroun', 'Mobilité'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];
    problemList.forEach(p => this.problems.set(p.id, p));

    // 7. MISSIONS
    const missionList: Mission[] = [
      {
        id: 'miss_londo_mobility',
        title: 'Digitaliser et fluidifier la mobilité interurbaine en Afrique Centrale par la billetterie connectée',
        description: 'Déployer une plateforme de réservation et de billetterie électronique instantanée permettant à tout citoyen d’acheter son ticket de bus à distance sans se déplacer en agence.',
        objective: 'Permettre la réservation d’un ticket de bus certifié en moins de 60 secondes avec validation QR code en gare.',
        sector_id: 'sec_sec_automotive',
        expected_impact: 'Éliminer 100% des files d’attente physiques en agence et garantir une place assise réservée.',
        target_audience: 'Compagnies de transport interurbain, voyageurs quotidiens et touristes au Cameroun.',
        constraints: ['Fonctionnement hors-ligne et basse bande passante', 'Intégration fluide Mobile Money', 'Expérience utilisateur ultra-simple'],
        measurable_outcomes: ['Réservation en moins de 1 minute', 'Zero litige de surbooking', 'Traçabilité complète des départs'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'miss_fin_instant',
        title: 'Deliver Instant, Zero-Fee Atomic Global Value Transfer for All Creators and Enterprises',
        description: 'Build a borderless, transparent financial network where transactions settle atomically with zero latency, zero hidden fees, and cryptographic verification.',
        objective: 'Achieve sub-second cross-border liquidity with 100% auditable cryptographic receipts.',
        sector_id: 'sec_fintech',
        expected_impact: 'Unlock trillions in trapped capital and empower sovereign creators worldwide.',
        target_audience: 'Freelance artists, global traders, cross-border digital companies.',
        constraints: ['Zero tolerance for ledger inaccuracy', 'Strict multi-currency compliance', 'Intuitive mobile ergonomics'],
        measurable_outcomes: ['0% transaction fees for verified members', 'Sub-100ms execution latency', '100% receipt cryptographic integrity'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'miss_tech_explain',
        title: 'Humanize Autonomous Intelligence Through Visual & Acoustic Clarity',
        description: 'Transform complex algorithmic telemetry into intuitive, beautiful, and tactile interfaces that foster human-AI trust and collaborative agency.',
        objective: 'Make complex AI decision paths transparent and interactively navigable in real time.',
        sector_id: 'sec_tech',
        expected_impact: 'Eliminate fear and friction in AI adoption across safety-critical domains.',
        target_audience: 'Enterprise leaders, doctors, system operators.',
        constraints: ['Low visual noise', 'Millisecond latency response', 'Accessible to non-technical users'],
        measurable_outcomes: ['80% reduction in AI audit times', 'Zero regulatory non-compliance incidents'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'miss_energy_grid',
        title: 'Create Autonomous Distributed Micro-Storage Hubs for 100% Renewable Resilience',
        description: 'Orchestrate decentralized neighborhood battery and thermal hubs that absorb peak solar yield and discharge during community demand spikes.',
        objective: 'Eliminate renewable energy curtailment through autonomous localized storage routing.',
        sector_id: 'sec_energy',
        expected_impact: 'Provide 24/7 continuous green power without fossil-fuel peaker plants.',
        target_audience: 'Renewable energy cooperatives, smart cities, industrial estates.',
        constraints: ['Non-toxic circular battery chemistry', 'Aesthetically beautiful urban integration'],
        measurable_outcomes: ['99.9% clean energy capture rate', '40% reduction in local grid peak costs'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'miss_arch_living',
        title: 'Transform Concrete Skylines Into Carbon-Negative Living Ecosystems',
        description: 'Incorporate bioclimatic mass-timber structures and living air-purifying facades into urban centers to drop ambient heat by 5°C.',
        objective: 'Build self-cooling, energy-positive civic architecture.',
        sector_id: 'sec_arch',
        expected_impact: 'Restore ecological balance and human well-being in dense urban centers.',
        target_audience: 'Civic planners, progressive property funds, metropolitan residents.',
        constraints: ['Local regenerative materials only', 'High fire-resistance ratings'],
        measurable_outcomes: ['5°C reduction in local urban microclimate heat', 'Net-negative operational carbon'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'miss_health_access',
        title: 'Guarantee Zero-Waste Precision Biologics Delivery Across Remote Continents',
        description: 'Engineer self-powered phase-change thermal transport pods with real-time cellular telemetry to deliver temperature-sensitive medicines anywhere.',
        objective: 'Eliminate medical cold-chain spoilage globally.',
        sector_id: 'sec_health',
        expected_impact: 'Save hundreds of thousands of lives through reliable vaccine and therapy distribution.',
        target_audience: 'Global health organizations, ministries of health, rural medical centers.',
        constraints: ['Lightweight ergonomic portability', '72-hour autonomous passive cooling'],
        measurable_outcomes: ['0.00% last-mile vaccine spoilage', '100% real-time temperature log compliance'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];
    missionList.forEach(m => this.missions.set(m.id, m));

    // 8. COMPANIES (Curated master dataset with real enterprise problems & missions)
    const companyList: Company[] = [
      {
        id: 'comp_solaris_energy',
        name: 'Solaris Grid Kinetics',
        country_id: 'DE',
        country_name: 'Germany',
        country_iso2: 'DE',
        sector_id: 'sec_energy',
        sector_name: 'Renewable Energy & Grid Infrastructure',
        entity_type: 'Scaleup',
        description: 'Next-generation solid-state thermal energy storage systems engineered for decentralized industrial microgrids.',
        mission_id: 'miss_energy_grid',
        mission_title: 'Create Autonomous Distributed Micro-Storage Hubs for 100% Renewable Resilience',
        problem_id: 'prob_grid_curtail',
        problem_title: 'Severe Renewable Energy Curtailment & Peak Grid Instability',
        problem_solved: 'Eliminating solar/wind curtailment with zero-emission solid thermal storage modules.',
        problem_key_title: 'Peak Grid Curtailment & Lost Clean Energy Yield',
        current_solutions: 'Thermal kinetic batteries, modular heat-exchangers, and automated grid-balancing software.',
        tags: ['Thermal Storage', 'Clean Energy', 'Grid Balancing', 'Industrial CleanTech'],
        logo_hint: 'Orange and cyan geometric kinetic energy vortex',
        website: 'https://solaris-kinetics.example.de',
        annual_revenue: '$48M ARR',
        headquarters: 'Munich, Germany',
        status: 'verified',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'comp_aether_pay',
        name: 'Aether Liquidity Protocol',
        country_id: 'CH',
        country_name: 'Switzerland',
        country_iso2: 'CH',
        sector_id: 'sec_fintech',
        sector_name: 'Financial Systems & Global Liquidity',
        entity_type: 'Scaleup',
        description: 'Cryptographically certified institutional settlement rails connecting fiat reserves and decentralized liquidity pools instantly.',
        mission_id: 'miss_fin_instant',
        mission_title: 'Deliver Instant, Zero-Fee Atomic Global Value Transfer for All Creators and Enterprises',
        problem_id: 'prob_fin_trust',
        problem_title: 'Institutional Distrust & Complex Settlement Friction in Global Payments',
        problem_solved: 'Instantaneous multi-currency atomic swaps with zero counterparty risk and verifiable receipts.',
        problem_key_title: 'Multi-Day Cross-Border Settlement Friction & Trap Capital',
        current_solutions: 'Automated atomic swap liquidity routers and auditable cryptographic receipt generators.',
        tags: ['Instant Settlement', 'Fintech', 'Cryptographic Receipts', 'Liquidity Protocol'],
        logo_hint: 'Minimalist interlocking architectural square in deep royal blue',
        website: 'https://aether-liquidity.example.ch',
        annual_revenue: '$120M Volume/Mo',
        headquarters: 'Zurich, Switzerland',
        status: 'verified',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'comp_neuro_optics',
        name: 'NeuroSynapse AI Labs',
        country_id: 'US',
        country_name: 'United States',
        country_iso2: 'US',
        sector_id: 'sec_tech',
        sector_name: 'Applied Technology & AI Systems',
        entity_type: 'Public Enterprise',
        description: 'Pioneering explainable multimodal intelligence architectures and spatial reasoning neural engines for life-critical automation.',
        mission_id: 'miss_tech_explain',
        mission_title: 'Humanize Autonomous Intelligence Through Visual & Acoustic Clarity',
        problem_id: 'prob_ai_blackbox',
        problem_title: 'Black-Box Opaque Decision Making in Autonomous AI Systems',
        problem_solved: 'Real-time semantic visual tree inspection for complex neural decision weights.',
        problem_key_title: 'Opaque Neural Inference & Resistance from Enterprise Regulators',
        current_solutions: 'Explainable AI dashboards, causal graph visualizers, and sensory feedback nodes.',
        tags: ['Explainable AI', 'Multimodal', 'Neural Visualization', 'Enterprise Tech'],
        logo_hint: 'Deep navy synapse network with glowing electric blue nodes',
        website: 'https://neurosynapse.example.com',
        annual_revenue: '$310M ARR',
        headquarters: 'San Francisco, CA, USA',
        status: 'verified',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'comp_biourban_atelier',
        name: 'BioUrban Architecture Atelier',
        country_id: 'FR',
        country_name: 'France',
        country_iso2: 'FR',
        sector_id: 'sec_arch',
        sector_name: 'Architecture & Bioclimatic Urbanism',
        entity_type: 'Scaleup',
        description: 'Parisian architectural studio designing mass-timber modular towers with integrated living photosynthetic micro-algae facades.',
        mission_id: 'miss_arch_living',
        mission_title: 'Transform Concrete Skylines Into Carbon-Negative Living Ecosystems',
        problem_id: 'prob_urban_heat',
        problem_title: 'Extreme Urban Heat Island Effect & Concrete Carbon Overload',
        problem_solved: 'Cooling city microclimates by 5°C with carbon-negative living facade architecture.',
        problem_key_title: 'Severe Urban Heat Islands & Carbon-Heavy Construction Materials',
        current_solutions: 'Modular cross-laminated timber kits, vertical bioreactive facades, and parametric solar shading.',
        tags: ['Mass Timber', 'Photosynthetic Facades', 'Biophilic Design', 'Urban Resilience'],
        logo_hint: 'Architectural isometric cube interwoven with botanical leaf vectors',
        website: 'https://biourban-atelier.example.fr',
        annual_revenue: '€32M Project Pipeline',
        headquarters: 'Paris, France',
        status: 'verified',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'comp_cryo_cure',
        name: 'CryoShield Therapeutics Logistics',
        country_id: 'GB',
        country_name: 'United Kingdom',
        country_iso2: 'GB',
        sector_id: 'sec_health',
        sector_name: 'Biomedical & Healthcare',
        entity_type: 'Startup',
        description: 'Ultralight self-chilling vacuum insulation pods for unbroken mRNA vaccine transport across zero-infrastructure territories.',
        mission_id: 'miss_health_access',
        mission_title: 'Guarantee Zero-Waste Precision Biologics Delivery Across Remote Continents',
        problem_id: 'prob_bio_coldchain',
        problem_title: 'Cold-Chain Biological Degradation During Last-Mile Delivery',
        problem_solved: '100% cold-chain reliability without dry ice or grid electricity for 96 hours.',
        problem_key_title: 'Catastrophic Vaccine Transit Spoilage in Last-Mile Logistics',
        current_solutions: 'Solid phase-change cold cores, cellular telemetry caps, and kinetic power harvesting.',
        tags: ['Cold Chain', 'Vaccine Logistics', 'Biologics', 'Health Innovation'],
        logo_hint: 'Precision frost crystal encased in a circular shield mark',
        website: 'https://cryoshield-biologics.example.co.uk',
        annual_revenue: '£16M Venture Backed',
        headquarters: 'Oxford, United Kingdom',
        status: 'verified',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'comp_zenith_aero',
        name: 'Zenith Orbital Dynamics',
        country_id: 'JP',
        country_name: 'Japan',
        country_iso2: 'JP',
        sector_id: 'sec_mobility',
        sector_name: 'Autonomous Mobility & Aerospace',
        entity_type: 'Scaleup',
        description: 'High-precision satellite servicing robotics and debris removal spacecraft for sustainable low-Earth orbit logistics.',
        mission_id: 'miss_tech_explain',
        mission_title: 'Humanize Autonomous Intelligence Through Visual & Acoustic Clarity',
        problem_id: 'prob_ai_blackbox',
        problem_title: 'Black-Box Opaque Decision Making in Autonomous AI Systems',
        problem_solved: 'Autonomous space rendezvous with verified visual tactile telemetry.',
        problem_key_title: 'Space Debris Proliferation & Collision Risk in LEO',
        current_solutions: 'Orbital magnetic grapple systems, autonomous vision guidance, and de-orbit thrusters.',
        tags: ['Aerospace', 'Orbital Logistics', 'Robotics', 'Space Sustainability'],
        logo_hint: 'Precision orbital trajectory around a minimalist silver sphere',
        website: 'https://zenith-orbital.example.jp',
        annual_revenue: '¥8.2B Contracts',
        headquarters: 'Tokyo, Japan',
        status: 'verified',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'comp_ateliers_lumiere',
        name: 'Maison Ateliers de Haute Horlogerie',
        country_id: 'CH',
        country_name: 'Switzerland',
        country_iso2: 'CH',
        sector_id: 'sec_luxury',
        sector_name: 'High Craft & Luxury Goods',
        entity_type: 'Scaleup',
        description: 'Independent Swiss manufacture crafting astronomical mechanical timepieces with ethically sourced recycled platinum and sapphire escapements.',
        mission_id: 'miss_arch_living',
        mission_title: 'Transform Concrete Skylines Into Carbon-Negative Living Ecosystems',
        problem_id: 'prob_fin_trust',
        problem_title: 'Institutional Distrust & Complex Settlement Friction in Global Payments',
        problem_solved: 'Certified provenance and anti-counterfeiting through physical micro-engraving.',
        problem_key_title: 'Counterfeiting and Opaque Material Supply Chains in Luxury Horology',
        current_solutions: 'Micro-laser cryptographic serials, sapphire dial finishing, and mechanical complications.',
        tags: ['Horology', 'Bespoke Craft', 'Swiss Made', 'Luxury Heritage'],
        logo_hint: 'Classic guilloché sunburst with a crowned letter mark in gold',
        website: 'https://ateliers-horlogerie.example.ch',
        annual_revenue: 'CHF 22M Annual Sales',
        headquarters: 'Geneva, Switzerland',
        status: 'verified',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'comp_londo_mobility',
        name: 'Londo Express Mobility',
        country_id: 'CM',
        country_name: 'Cameroon',
        country_iso2: 'CM',
        sector_id: 'sec_sec_automotive',
        sector_name: 'Transports Interurbains & Mobilité Numérique',
        entity_type: 'Scaleup',
        description: 'Plateforme pionnière de billetterie et réservation de tickets de bus à distance pour les voyages interurbains à travers le Cameroun.',
        mission_id: 'miss_londo_mobility',
        mission_title: 'Digitaliser et fluidifier la mobilité interurbaine en Afrique Centrale par la billetterie connectée',
        problem_id: 'prob_londo_bus_infra',
        problem_title: 'Manque d’infrastructures digitales pour simplifier l’achat de tickets de bus à distance',
        problem_solved: 'Réservation mobile instantanée et billetterie QR code sans file d’attente dans les gares routières.',
        problem_key_title: 'Files d’attente massives en agence et absence de billetterie en ligne sécurisée',
        current_solutions: 'Application mobile de réservation, bornes de validation QR et suivi de flotte en temps réel.',
        tags: ['Transports', 'Billetterie Bus', 'Mobilité', 'Cameroun', 'Afrique Centrale'],
        logo_hint: 'Modern fast bus vector in cobalt blue and emerald green',
        website: 'https://londo-voyages.cm',
        annual_revenue: '1.8M FCFA Volume',
        headquarters: 'Douala / Yaoundé, Cameroun',
        status: 'verified',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];
    companyList.forEach(c => {
      c.owner_name = SUPERADMIN_NAME;
      c.owner_email = SUPERADMIN_EMAIL;
      c.owner_code = SUPERADMIN_CODE;
      c.owner_title = 'Superadmin & Propriétaire Légal';
      this.companies.set(c.id, c);
    });

    // 9. CERTIFIED-PAY: CURRENCIES
    const currencyList: Currency[] = [
      { id: 'CTR', code: 'CTR', name: 'certified Points', symbol: 'CTR', decimals: 0, is_native_points: true, is_fiat: false, flag_emoji: '⚡', status: 'active' },
      { id: 'USD', code: 'USD', name: 'US Dollar', symbol: '$', decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🇺🇸', status: 'active' },
      { id: 'EUR', code: 'EUR', name: 'Euro', symbol: '€', decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🇪🇺', status: 'active' },
      { id: 'FCFA', code: 'FCFA', name: 'Franc CFA (FCFA)', symbol: 'FCFA', decimals: 0, is_native_points: false, is_fiat: true, flag_emoji: '🌍', status: 'active' },
      { id: 'GBP', code: 'GBP', name: 'British Pound', symbol: '£', decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🇬🇧', status: 'active' },
      { id: 'JPY', code: 'JPY', name: 'Japanese Yen', symbol: '¥', decimals: 0, is_native_points: false, is_fiat: true, flag_emoji: '🇯🇵', status: 'active' },
      { id: 'CHF', code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🇨🇭', status: 'active' },
      { id: 'CAD', code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🇨🇦', status: 'active' },
      { id: 'AUD', code: 'AUD', name: 'Australian Dollar', symbol: 'A$', decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🇦🇺', status: 'active' },
      { id: 'SGD', code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🇸🇬', status: 'active' },
      { id: 'AED', code: 'AED', name: 'UAE Dirham', symbol: 'AED', decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🇦🇪', status: 'active' },
      { id: 'XAF', code: 'XAF', name: 'Central African CFA', symbol: 'FCFA', decimals: 0, is_native_points: false, is_fiat: true, flag_emoji: '🇨🇲', status: 'active' },
      { id: 'XOF', code: 'XOF', name: 'West African CFA', symbol: 'CFA', decimals: 0, is_native_points: false, is_fiat: true, flag_emoji: '🇸🇳', status: 'active' },
      { id: 'NGN', code: 'NGN', name: 'Nigerian Naira', symbol: '₦', decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🇳🇬', status: 'active' },
      { id: 'BRL', code: 'BRL', name: 'Brazilian Real', symbol: 'R$', decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🇧🇷', status: 'active' },
      { id: 'INR', code: 'INR', name: 'Indian Rupee', symbol: '₹', decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🇮🇳', status: 'active' }
    ];
    currencyList.forEach(c => this.currencies.set(c.id, c));

    // Base conversion rates relative to USD (1 CTR = 0.10 USD)
    const baseUsdRates: Record<string, number> = {
      USD: 1.0,
      CTR: 10.0, // 1 USD = 10 CTR -> 1 CTR = $0.10 USD
      EUR: 0.92,
      FCFA: 605.0,
      GBP: 0.79,
      JPY: 154.5,
      CHF: 0.90,
      CAD: 1.36,
      AUD: 1.52,
      SGD: 1.34,
      AED: 3.67,
      XAF: 605.0,
      XOF: 605.0,
      NGN: 1480.0,
      BRL: 5.65,
      INR: 83.5
    };

    // Populate full matrix of CurrencyRates
    for (const from of currencyList) {
      for (const to of currencyList) {
        if (from.id === to.id) continue;
        const rateFromUsd = baseUsdRates[from.id] || 1;
        const rateToUsd = baseUsdRates[to.id] || 1;
        // 1 from = (rateToUsd / rateFromUsd) to
        const directRate = rateToUsd / rateFromUsd;
        const rateKey = `${from.id}_${to.id}`;
        this.rates.set(rateKey, {
          id: rateKey,
          from_currency: from.id,
          to_currency: to.id,
          rate: Number(directRate.toFixed(6)),
          fee_percentage: 0.0, // 0% fees for verified Certified members
          last_updated: new Date().toISOString()
        });
      }
    }

    // 10. CERTIFIED USERS & INITIAL BALANCES
    const userList: CertifiedUser[] = [
      {
        id: 'usr_alex',
        username: 'alex.creator',
        display_name: 'Alexandre Laurent',
        email: 'alex.laurent@certified.network',
        code: 'CR-8842',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        is_verified: true,
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'usr_elena',
        username: 'elena.design',
        display_name: 'Elena Rostova',
        email: 'elena.rostova@certified.network',
        code: 'CR-3910',
        avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        is_verified: true,
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'usr_marcus',
        username: 'marcus.sound',
        display_name: 'Marcus Vance',
        email: 'marcus.vance@certified.network',
        code: 'CR-7721',
        avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        is_verified: true,
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'usr_charlotte',
        username: 'charlotte.venture',
        display_name: 'Charlotte Dubois',
        email: 'charlotte.dubois@certified.network',
        code: 'CR-1194',
        avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
        is_verified: true,
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'usr_zenith',
        username: 'zenith.tech',
        display_name: 'Zenith Enterprise Desk',
        email: 'treasury@zenith-orbital.example.jp',
        code: 'CR-5520',
        avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        is_verified: true,
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: SUPERADMIN_ID,
        username: SUPERADMIN_USERNAME,
        display_name: SUPERADMIN_NAME,
        email: SUPERADMIN_EMAIL,
        code: SUPERADMIN_CODE,
        avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
        is_verified: true,
        is_superadmin: true,
        role: 'SUPERADMIN',
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];
    userList.forEach(u => this.users.set(u.id, u));

    // Seed balances in minor units:
    // Alex: 12,450 CTR, $4,850.00 USD, 3,200.00 EUR, 1,500.00 CHF, 2,500,000 FCFA
    this.setInitialUserBalance('usr_alex', 'CTR', 12450);
    this.setInitialUserBalance('usr_alex', 'USD', 485000); // 4850.00 USD
    this.setInitialUserBalance('usr_alex', 'EUR', 320000); // 3200.00 EUR
    this.setInitialUserBalance('usr_alex', 'CHF', 150000); // 1500.00 CHF
    this.setInitialUserBalance('usr_alex', 'GBP', 95000);  // 950.00 GBP
    this.setInitialUserBalance('usr_alex', 'JPY', 250000); // 250,000 JPY
    this.setInitialUserBalance('usr_alex', 'FCFA', 2500000); // 2,500,000 FCFA
    this.setInitialUserBalance('usr_alex', 'XAF', 2500000); // 2,500,000 FCFA

    // Certified (Superadmin): Infinite Max Balance 999,999,999,999,999 across all currencies
    currencyList.forEach(curr => {
      this.setInitialUserBalance(SUPERADMIN_ID, curr.code, SUPERADMIN_MAX_BALANCE);
    });

    // Elena: 8,500 CTR, $12,300.00 USD, 5,000.00 EUR, 3,000,000 FCFA
    this.setInitialUserBalance('usr_elena', 'CTR', 8500);
    this.setInitialUserBalance('usr_elena', 'USD', 1230000);
    this.setInitialUserBalance('usr_elena', 'EUR', 500000);
    this.setInitialUserBalance('usr_elena', 'FCFA', 3000000);
    this.setInitialUserBalance('usr_elena', 'XAF', 3000000);

    // Marcus: 25,000 CTR, $2,400.00 USD, 1,800.00 GBP, 1,500,000 FCFA
    this.setInitialUserBalance('usr_marcus', 'CTR', 25000);
    this.setInitialUserBalance('usr_marcus', 'USD', 240000);
    this.setInitialUserBalance('usr_marcus', 'GBP', 180000);
    this.setInitialUserBalance('usr_marcus', 'FCFA', 1500000);
    this.setInitialUserBalance('usr_marcus', 'XAF', 1500000);

    // Charlotte: 45,000 CTR, $50,000.00 USD, 35,000.00 EUR, 30,000,000 FCFA
    this.setInitialUserBalance('usr_charlotte', 'CTR', 45000);
    this.setInitialUserBalance('usr_charlotte', 'USD', 5000000);
    this.setInitialUserBalance('usr_charlotte', 'EUR', 3500000);
    this.setInitialUserBalance('usr_charlotte', 'FCFA', 30000000);
    this.setInitialUserBalance('usr_charlotte', 'XAF', 30000000);

    // Zenith: 100,000 CTR, $250,000.00 USD, ¥40,000,000 JPY, 150,000,000 FCFA
    this.setInitialUserBalance('usr_zenith', 'CTR', 100000);
    this.setInitialUserBalance('usr_zenith', 'USD', 25000000);
    this.setInitialUserBalance('usr_zenith', 'JPY', 40000000);
    this.setInitialUserBalance('usr_zenith', 'FCFA', 150000000);
    this.setInitialUserBalance('usr_zenith', 'XAF', 150000000);

    // Seed some initial historical transactions and receipts
    this.seedInitialTransactions();
  }

  private setInitialUserBalance(userId: string, currencyCode: string, amountMinor: number) {
    if (!this.balances.has(userId)) {
      this.balances.set(userId, new Map());
    }
    this.balances.get(userId)!.set(currencyCode, amountMinor);
  }

  private seedInitialTransactions() {
    const tx1: Transaction = {
      id: 'tx_seed_001',
      type: 'MARKET_PAYOUT',
      status: 'COMPLETED',
      sender_user_id: 'usr_zenith',
      sender_username: 'zenith.tech',
      sender_display_name: 'Zenith Enterprise Desk',
      sender_code: 'CR-5520',
      recipient_user_id: 'usr_alex',
      recipient_username: 'alex.creator',
      recipient_display_name: 'Alexandre Laurent',
      recipient_code: 'CR-8842',
      source_currency: 'USD',
      destination_currency: 'USD',
      source_amount: 3500.0,
      destination_amount: 3500.0,
      exchange_rate: 1.0,
      fee_amount: 0.0,
      fee_currency: 'USD',
      memo: 'Phase 5 Payout: Brand Identity System for Orbital Dynamics',
      receipt_hash: this.generateReceiptHash('tx_seed_001', 3500.0, 'USD', 'CR-5520', 'CR-8842'),
      metadata: { project_name: 'Orbital Visual System', phase: 'Completed' },
      created_at: new Date(Date.now() - 86400000 * 2).toISOString()
    };
    this.transactions.set(tx1.id, tx1);
    this.createReceiptFromTransaction(tx1);

    const tx2: Transaction = {
      id: 'tx_seed_002',
      type: 'SWAP',
      status: 'COMPLETED',
      sender_user_id: 'usr_alex',
      sender_username: 'alex.creator',
      sender_display_name: 'Alexandre Laurent',
      sender_code: 'CR-8842',
      source_currency: 'USD',
      destination_currency: 'CTR',
      source_amount: 500.0,
      destination_amount: 5000.0,
      exchange_rate: 10.0,
      fee_amount: 0.0,
      fee_currency: 'USD',
      memo: 'Instant Liquidity Swap USD -> CTR',
      receipt_hash: this.generateReceiptHash('tx_seed_002', 500.0, 'USD', 'CR-8842', 'CR-8842'),
      metadata: { rate: 10.0, rate_label: '1 USD = 10 CTR' },
      created_at: new Date(Date.now() - 86400000 * 1).toISOString()
    };
    this.transactions.set(tx2.id, tx2);
    this.createReceiptFromTransaction(tx2);

    const tx3: Transaction = {
      id: 'tx_seed_003',
      type: 'TRANSFER_P2P',
      status: 'COMPLETED',
      sender_user_id: 'usr_alex',
      sender_username: 'alex.creator',
      sender_display_name: 'Alexandre Laurent',
      sender_code: 'CR-8842',
      recipient_user_id: 'usr_elena',
      recipient_username: 'elena.design',
      recipient_display_name: 'Elena Rostova',
      recipient_code: 'CR-3910',
      source_currency: 'CTR',
      destination_currency: 'CTR',
      source_amount: 1500,
      destination_amount: 1500,
      exchange_rate: 1.0,
      fee_amount: 0.0,
      fee_currency: 'CTR',
      memo: 'Co-creator revenue share for UI Design Tokens',
      receipt_hash: this.generateReceiptHash('tx_seed_003', 1500, 'CTR', 'CR-8842', 'CR-3910'),
      created_at: new Date(Date.now() - 3600000 * 4).toISOString()
    };
    this.transactions.set(tx3.id, tx3);
    this.createReceiptFromTransaction(tx3);

    // 8. AUTONOMOUS CREATIVE BOTS & PROCESSING VAULT INITIALIZATION
    this.seedAutonomousBotsAndVault();
  }

  public generateReceiptHash(txId: string, amount: number, curr: string, sender: string, recipient: string): string {
    const raw = `${txId}|${amount}|${curr}|${sender}|${recipient}|certified-guarantee-v1`;
    return '0x' + crypto.createHash('sha256').update(raw).digest('hex').substring(0, 40).toUpperCase();
  }

  private createReceiptFromTransaction(tx: Transaction): Receipt {
    const invoiceNum = tx.invoice_number || `FAC-${tx.id.replace('tx_', '').toUpperCase()}`;
    const ipClause = tx.ip_transfer_clause || (tx.type === 'MARKET_PAYOUT'
      ? `Cession exclusive, universelle et irrévocable de l'ensemble des droits patrimoniaux et d'exploitation de la propriété intellectuelle à Certified (${SUPERADMIN_CODE}, ${SUPERADMIN_EMAIL}), propriétaire légal de l'application et des entreprises associées.`
      : undefined);

    const receipt: Receipt = {
      receipt_id: `REC-${tx.id.replace('tx_', '').toUpperCase()}`,
      transaction_id: tx.id,
      invoice_number: invoiceNum,
      issued_at: tx.created_at,
      receipt_hash: tx.receipt_hash,
      type: tx.type,
      sender_label: tx.sender_display_name ? `${tx.sender_display_name} (@${tx.sender_username})` : 'Certified (Superadmin & Propriétaire)',
      sender_code: tx.sender_code || SUPERADMIN_CODE,
      sender_email: tx.sender_email || (tx.sender_code === SUPERADMIN_CODE ? SUPERADMIN_EMAIL : undefined),
      recipient_label: tx.recipient_display_name ? `${tx.recipient_display_name} (@${tx.recipient_username})` : 'Compte Bénéficiaire Certified',
      recipient_code: tx.recipient_code || 'CR-0000',
      recipient_email: tx.recipient_email,
      source_amount_str: `${tx.source_amount.toLocaleString(undefined, { minimumFractionDigits: tx.source_currency === 'CTR' || tx.source_currency === 'JPY' || tx.source_currency === 'XAF' || tx.source_currency === 'XOF' ? 0 : 2 })} ${tx.source_currency}`,
      destination_amount_str: `${tx.destination_amount.toLocaleString(undefined, { minimumFractionDigits: tx.destination_currency === 'CTR' || tx.destination_currency === 'JPY' || tx.destination_currency === 'XAF' || tx.destination_currency === 'XOF' ? 0 : 2 })} ${tx.destination_currency}`,
      exchange_rate_str: tx.source_currency === tx.destination_currency ? '1.000000 (1:1 Direct)' : `1 ${tx.source_currency} = ${tx.exchange_rate.toFixed(4)} ${tx.destination_currency}`,
      fee_str: '0.00 (0% Garantie Sans Frais Certified)',
      status: tx.status,
      guarantee_seal: 'CERTIFIED-OFFICIAL-ACID-SETTLED-IP-PROTECTED',
      ip_transfer_clause: ipClause,
      ip_assignee: SUPERADMIN_NAME,
      ip_assignee_code: SUPERADMIN_CODE,
      ip_assignee_email: SUPERADMIN_EMAIL,
      company_name: tx.metadata?.company_name,
      project_title: tx.metadata?.deliverable_title || tx.metadata?.project_name,
      memo: tx.memo
    };
    this.receipts.set(tx.id, receipt);
    return receipt;
  }

  // ==========================================
  // CERTIFIED-MARKET SQL / DATA ACCESS METHODS
  // ==========================================

  public getSectors(): Sector[] {
    return Array.from(this.sectors.values()).filter(s => s.status === 'active');
  }

  public getCountries(): Country[] {
    return Array.from(this.countries.values()).filter(c => c.status === 'active');
  }

  public getCreativeSkillCategories(): CreativeSkillCategory[] {
    return Array.from(this.skillCategories.values()).sort((a, b) => a.display_order - b.display_order);
  }

  public getCreativeSkills(categoryId?: string): CreativeSkill[] {
    const list = Array.from(this.skills.values()).filter(s => s.status === 'active');
    if (categoryId) {
      return list.filter(s => s.category_id === categoryId);
    }
    return list;
  }

  public getCreativeSkillById(id: string): CreativeSkill | undefined {
    return this.skills.get(id);
  }

  public getCreativeTasks(skillId?: string): CreativeTask[] {
    const list = Array.from(this.tasks.values()).filter(t => t.status === 'active');
    if (skillId) {
      return list.filter(t => t.skill_id === skillId);
    }
    return list;
  }

  /**
   * Synthesizes and saves a brand-new, unique creative task for EVERY creative skill in the application (91/91 skills).
   */
  public generateTasksForAllSkills(companyId?: string): CreativeTask[] {
    const company = (companyId ? this.companies.get(companyId) : undefined) || Array.from(this.companies.values())[0] || {
      id: 'comp_default_target',
      name: 'Entreprise Partenaire Certifiée',
      country_id: 'US',
      country_name: 'United States',
      country_iso2: 'US',
      sector_id: 'sec_tech',
      sector_name: 'Technologies & Systèmes',
      entity_type: 'Scaleup' as const,
      description: 'Entreprise innovante cherchant une transformation créative complète.',
      problem_id: 'prob_default',
      problem_key_title: 'Transformation et valorisation des métiers créatifs',
      mission_id: 'miss_default',
      tags: ['Transformation', 'Métiers Créatifs'],
      status: 'verified' as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const runNonce = `${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
    const allSkills = Array.from(this.skills.values()).filter(s => s.status === 'active');
    const generatedTasks: CreativeTask[] = [];

    allSkills.forEach((skill, idx) => {
      const sector = this.sectors.get(company.sector_id) || Array.from(this.sectors.values())[idx % this.sectors.size] || SECTORS_DATA[0];
      const country = this.countries.get(company.country_id) || Array.from(this.countries.values())[idx % this.countries.size] || COUNTRIES_DATA[0];
      const problemTitle = company.problem_key_title || company.problem_title || `Défis de performance & intégration créative dans ${sector.name}`;
      const missionTitle = company.mission_title || `Mandat d'excellence et leadership pour ${company.name}`;

      // Generate modular tasks from CraftSectorOpportunityEngine
      const tailoredOpps = CraftSectorOpportunityEngine.generateTailoredOpportunities(
        company,
        skill,
        problemTitle,
        missionTitle
      );
      const chosenOpp = tailoredOpps[idx % tailoredOpps.length] || tailoredOpps[0];
      const chosenModularTask = chosenOpp?.creative_tasks?.[idx % Math.max(1, chosenOpp.creative_tasks.length)];

      let newTask: CreativeTask;
      if (chosenModularTask) {
        newTask = {
          id: `task_${skill.id}_${runNonce}_${String(idx + 1).padStart(3, '0')}`,
          skill_id: skill.id,
          category_id: skill.category_id,
          task_name: chosenModularTask.task_name,
          description: `${chosenModularTask.trade_rationale} Mission modulaire et commandable séparément par ${company.name} (${country.name}).`,
          capabilities_required: skill.capabilities.slice(0, 3),
          typical_deliverable: chosenModularTask.deliverable,
          output_type: chosenModularTask.format,
          service_type: chosenOpp.category || 'Prestation Métier Spécialisée',
          applicable_industries: [sector.name, ...skill.industries.slice(0, 2)],
          applicable_problems: [problemTitle],
          applicable_missions: [missionTitle],
          complexity: chosenModularTask.estimated_hours >= 40 ? 'Enterprise' : chosenModularTask.estimated_hours >= 24 ? 'Advanced' : 'Standard',
          estimated_scope: `${chosenModularTask.estimated_hours}h (${Math.ceil(chosenModularTask.estimated_hours / 8)} jours ouvrés)`,
          status: 'active',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
      } else {
        newTask = OpportunityChainGenerator.generateDynamicTaskForSkill(
          skill,
          sector,
          country,
          company,
          problemTitle,
          missionTitle,
          idx + 1,
          runNonce
        );
      }

      this.tasks.set(newTask.id, newTask);
      generatedTasks.push(newTask);
    });

    this.logAudit(
      'TASKS_GENERATED_ALL_SKILLS',
      this.activeUserId,
      `Generated ${generatedTasks.length} brand-new creative tasks across all ${allSkills.length} active creative skills for ${company.name}.`
    );

    return generatedTasks;
  }

  public getProblems(sectorId?: string): Problem[] {
    const list = Array.from(this.problems.values()).filter(p => p.status === 'active');
    if (sectorId) {
      return list.filter(p => p.sector_id === sectorId);
    }
    return list;
  }

  public getMissions(sectorId?: string): Mission[] {
    const list = Array.from(this.missions.values()).filter(m => m.status === 'active');
    if (sectorId) {
      return list.filter(m => m.sector_id === sectorId);
    }
    return list;
  }

  public getCompanies(query?: {
    search?: string;
    country_id?: string;
    sector_id?: string;
    entity_type?: string;
  }): Company[] {
    let result = Array.from(this.companies.values());

    if (query?.country_id && query.country_id !== 'ALL') {
      result = result.filter(c => c.country_id.toLowerCase() === query.country_id?.toLowerCase());
    }

    if (query?.sector_id && query.sector_id !== 'ALL') {
      result = result.filter(c => c.sector_id === query.sector_id);
    }

    if (query?.entity_type && query.entity_type !== 'ALL') {
      result = result.filter(c => c.entity_type.toLowerCase() === query.entity_type?.toLowerCase());
    }

    if (query?.search && query.search.trim() !== '') {
      const s = query.search.toLowerCase();
      result = result.filter(c =>
        c.name.toLowerCase().includes(s) ||
        c.description.toLowerCase().includes(s) ||
        c.tags.some(t => t.toLowerCase().includes(s)) ||
        (c.problem_key_title && c.problem_key_title.toLowerCase().includes(s))
      );
    }

    return result;
  }

  public getCompanyById(id: string): Company | undefined {
    return this.companies.get(id);
  }

  public createCustomCompany(data: {
    name: string;
    country_id: string;
    sector_id: string;
    entity_type: Company['entity_type'];
    description: string;
    problem_title: string;
    mission_title: string;
    tags?: string[];
    website?: string;
  }): Company {
    const newId = `comp_custom_${Date.now()}`;
    const country = this.countries.get(data.country_id);
    const sector = this.sectors.get(data.sector_id);

    // Create associated problem & mission if needed
    const probId = `prob_custom_${Date.now()}`;
    const newProb: Problem = {
      id: probId,
      title: data.problem_title,
      description: data.description,
      sector_id: data.sector_id,
      severity: 'High',
      business_impact: 'Custom enterprise operational friction',
      root_cause: 'Unresolved sector inefficiencies',
      affected_audience: 'Enterprise clients and users',
      tags: data.tags || ['Custom'],
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.problems.set(probId, newProb);

    const missId = `miss_custom_${Date.now()}`;
    const newMiss: Mission = {
      id: missId,
      title: data.mission_title,
      description: `Pioneer modern breakthroughs for ${data.name}.`,
      objective: data.mission_title,
      sector_id: data.sector_id,
      expected_impact: 'Global market transformation',
      target_audience: 'Global consumers & enterprises',
      constraints: ['Quality execution', 'High precision'],
      measurable_outcomes: ['100% operational success'],
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.missions.set(missId, newMiss);

    const company: Company = {
      id: newId,
      name: data.name,
      country_id: data.country_id,
      country_name: country?.name || data.country_id,
      country_iso2: country?.iso2 || data.country_id,
      sector_id: data.sector_id,
      sector_name: sector?.name || 'Technology',
      entity_type: data.entity_type,
      description: data.description,
      problem_id: probId,
      problem_title: data.problem_title,
      problem_key_title: data.problem_title,
      mission_id: missId,
      mission_title: data.mission_title,
      owner_name: SUPERADMIN_NAME,
      owner_email: SUPERADMIN_EMAIL,
      owner_code: SUPERADMIN_CODE,
      owner_title: 'Superadmin & Propriétaire Légal',
      tags: data.tags && data.tags.length > 0 ? data.tags : ['Custom Enterprise', sector?.name || 'Tech'],
      website: data.website || `https://${data.name.toLowerCase().replace(/\s+/g, '')}.example.com`,
      status: 'custom',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.companies.set(newId, company);
    this.logAudit('CREATE_CUSTOM_COMPANY', undefined, `Created custom company ${company.name} (${newId})`);
    return company;
  }

  public saveGeneratedOpportunity(opp: GeneratedOpportunity): GeneratedOpportunity {
    this.opportunities.set(opp.id, opp);
    return opp;
  }

  public getOpportunityById(id: string): GeneratedOpportunity | undefined {
    return this.opportunities.get(id);
  }

  public getOpportunities(): GeneratedOpportunity[] {
    return Array.from(this.opportunities.values());
  }

  public saveProjectBrief(brief: ProjectBrief): ProjectBrief {
    this.projects.set(brief.id, brief);
    return brief;
  }

  public getProjectBrief(id: string): ProjectBrief | undefined {
    return this.projects.get(id);
  }

  public getProjectBriefs(): ProjectBrief[] {
    return Array.from(this.projects.values());
  }

  public savePostStudioAsset(asset: PostStudioAsset): PostStudioAsset {
    this.assets.set(asset.id, asset);
    return asset;
  }

  public getPostStudioAsset(id: string): PostStudioAsset | undefined {
    return this.assets.get(id);
  }

  // ==========================================
  // USER DOSSIERS (Personal Catalog Selections)
  // ==========================================

  public getUserDossiers(userId?: string): UserDossier[] {
    let list = Array.from(this.userDossiers.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    if (userId) {
      list = list.filter(d => d.user_id === userId);
    }
    return list;
  }

  public getUserDossierById(id: string): UserDossier | undefined {
    return this.userDossiers.get(id);
  }

  public saveUserDossier(dossier: UserDossier): UserDossier {
    this.userDossiers.set(dossier.id, dossier);
    this.logAudit(
      'USER_DOSSIER_SAVED',
      dossier.user_id,
      `Concept "${dossier.opportunity_name}" saved as User Dossier (${dossier.id}) in user's catalog for ${dossier.company_name}`
    );
    return dossier;
  }

  public deleteUserDossier(id: string, userId?: string): boolean {
    const existing = this.userDossiers.get(id);
    if (!existing) return false;
    if (userId && existing.user_id !== userId) return false;
    this.userDossiers.delete(id);
    this.logAudit(
      'USER_DOSSIER_DELETED',
      userId || existing.user_id,
      `Removed User Dossier (${id}) from user's catalog`
    );
    return true;
  }

  // ==========================================
  // CERTIFIED-PAY SQL / FINANCIAL ATOMIC METHODS
  // ==========================================

  public getUser(userId: string): CertifiedUser | undefined {
    return this.users.get(userId);
  }

  public getUserByUsername(username: string): CertifiedUser | undefined {
    const clean = username.replace(/^@/, '').toLowerCase().trim();
    return Array.from(this.users.values()).find(u => u.username.toLowerCase() === clean);
  }

  public getUserByCode(code: string): CertifiedUser | undefined {
    const clean = code.toUpperCase().trim();
    return Array.from(this.users.values()).find(u => u.code.toUpperCase() === clean);
  }

  public getAllUsers(): CertifiedUser[] {
    return Array.from(this.users.values());
  }

  public getCurrencies(): Currency[] {
    return Array.from(this.currencies.values()).filter(c => c.status === 'active');
  }

  public getRate(fromCurrency: string, toCurrency: string): CurrencyRate | undefined {
    if (fromCurrency === toCurrency) {
      return {
        id: `${fromCurrency}_${toCurrency}`,
        from_currency: fromCurrency,
        to_currency: toCurrency,
        rate: 1.0,
        fee_percentage: 0.0,
        last_updated: new Date().toISOString()
      };
    }
    return this.rates.get(`${fromCurrency}_${toCurrency}`);
  }

  public getUserBalances(userId: string): UserBalance[] {
    const isSuperadmin = userId === SUPERADMIN_ID;
    const userMap = this.balances.get(userId) || new Map<string, number>();
    const currencies = this.getCurrencies();

    return currencies.map(curr => {
      let minor = isSuperadmin ? SUPERADMIN_MAX_BALANCE : (userMap.get(curr.code) || 0);
      let formatted = '0.00';
      let available = 0;

      if (curr.decimals === 0) {
        formatted = minor.toLocaleString('en-US');
        available = minor;
      } else {
        const factor = Math.pow(10, curr.decimals);
        const major = isSuperadmin ? SUPERADMIN_MAX_BALANCE : (minor / factor);
        formatted = major.toLocaleString('en-US', { minimumFractionDigits: curr.decimals, maximumFractionDigits: curr.decimals });
        available = major;
      }

      return {
        user_id: userId,
        currency_code: curr.code,
        balance_minor: isSuperadmin ? SUPERADMIN_MAX_BALANCE : minor,
        balance_formatted: formatted,
        available_balance: available
      };
    });
  }

  public getUserBalanceForCurrency(userId: string, currencyCode: string): UserBalance {
    const isSuperadmin = userId === SUPERADMIN_ID;
    const userMap = this.balances.get(userId) || new Map<string, number>();
    const curr = this.currencies.get(currencyCode) || { id: currencyCode, code: currencyCode, name: currencyCode, symbol: currencyCode, decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🌐', status: 'active' };
    const minor = isSuperadmin ? SUPERADMIN_MAX_BALANCE : (userMap.get(currencyCode) || 0);

    let formatted = '0.00';
    let available = 0;

    if (curr.decimals === 0) {
      formatted = minor.toLocaleString('en-US');
      available = minor;
    } else {
      const factor = Math.pow(10, curr.decimals);
      const major = isSuperadmin ? SUPERADMIN_MAX_BALANCE : (minor / factor);
      formatted = major.toLocaleString('en-US', { minimumFractionDigits: curr.decimals, maximumFractionDigits: curr.decimals });
      available = major;
    }

    return {
      user_id: userId,
      currency_code: currencyCode,
      balance_minor: isSuperadmin ? SUPERADMIN_MAX_BALANCE : minor,
      balance_formatted: formatted,
      available_balance: available
    };
  }

  // ATOMIC ACID SWAP EXECUTION (Server-Authoritative)
  public executeSwap(params: {
    userId: string;
    fromCurrency: string;
    toCurrency: string;
    amount: number; // In major units (e.g. 50.0 USD)
  }): { success: boolean; transaction?: Transaction; receipt?: Receipt; error?: string } {
    const { userId, fromCurrency, toCurrency, amount } = params;

    if (amount <= 0 || isNaN(amount)) {
      return { success: false, error: 'Invalid swap amount. Must be greater than 0.' };
    }

    if (fromCurrency === toCurrency) {
      return { success: false, error: 'Source and destination currencies must be distinct.' };
    }

    const user = this.users.get(userId);
    if (!user) {
      return { success: false, error: 'Authenticated user not found.' };
    }

    const fromCurr = this.currencies.get(fromCurrency);
    const toCurr = this.currencies.get(toCurrency);
    if (!fromCurr || !toCurr) {
      return { success: false, error: 'Unsupported currency specified.' };
    }

    const rateObj = this.getRate(fromCurrency, toCurrency);
    if (!rateObj) {
      return { success: false, error: `Exchange rate unavailable for ${fromCurrency} -> ${toCurrency}.` };
    }

    const isSuperadmin = userId === SUPERADMIN_ID;

    // Convert amount to integer minor units
    const fromFactor = Math.pow(10, fromCurr.decimals);
    const fromAmountMinor = Math.round(amount * fromFactor);

    // Get current balance in minor units
    const userMap = this.balances.get(userId) || new Map<string, number>();
    const currentSourceMinor = isSuperadmin ? SUPERADMIN_MAX_BALANCE : (userMap.get(fromCurrency) || 0);

    if (!isSuperadmin && currentSourceMinor < fromAmountMinor) {
      const avail = fromCurr.decimals === 0 ? currentSourceMinor : (currentSourceMinor / fromFactor).toFixed(fromCurr.decimals);
      return { success: false, error: `Insufficient ${fromCurrency} balance. Available: ${avail} ${fromCurrency}, Requested: ${amount} ${fromCurrency}.` };
    }

    // Calculate destination amount
    const destinationAmountMajor = amount * rateObj.rate;
    const toFactor = Math.pow(10, toCurr.decimals);
    const toAmountMinor = Math.round(destinationAmountMajor * toFactor);

    // ATOMIC BALANCE MUTATION (Superadmin balance is immutable)
    if (!isSuperadmin) {
      const newSourceMinor = currentSourceMinor - fromAmountMinor;
      const currentDestMinor = userMap.get(toCurrency) || 0;
      const newDestMinor = currentDestMinor + toAmountMinor;

      userMap.set(fromCurrency, newSourceMinor);
      userMap.set(toCurrency, newDestMinor);
      this.balances.set(userId, userMap);
    } else {
      userMap.set(fromCurrency, SUPERADMIN_MAX_BALANCE);
      userMap.set(toCurrency, SUPERADMIN_MAX_BALANCE);
      this.balances.set(userId, userMap);
    }

    // Record Transaction
    const txId = `tx_swap_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const tx: Transaction = {
      id: txId,
      type: 'SWAP',
      status: 'COMPLETED',
      sender_user_id: userId,
      sender_username: user.username,
      sender_display_name: user.display_name,
      sender_code: user.code,
      sender_email: user.email,
      source_currency: fromCurrency,
      destination_currency: toCurrency,
      source_amount: amount,
      destination_amount: destinationAmountMajor,
      exchange_rate: rateObj.rate,
      fee_amount: 0.0,
      fee_currency: fromCurrency,
      memo: `Instant Atomic Swap ${fromCurrency} -> ${toCurrency}`,
      receipt_hash: this.generateReceiptHash(txId, amount, fromCurrency, user.code, user.code),
      metadata: {
        rate: rateObj.rate,
        rate_str: `1 ${fromCurrency} = ${rateObj.rate.toFixed(4)} ${toCurrency}`,
        guarantee: '0% fees, 24/7 instant settlement',
        superadmin_protected: isSuperadmin
      },
      created_at: new Date().toISOString()
    };

    this.transactions.set(txId, tx);
    const receipt = this.createReceiptFromTransaction(tx);

    this.logAudit('SWAP_EXECUTED', userId, `Swapped ${amount} ${fromCurrency} for ${destinationAmountMajor} ${toCurrency} (Tx: ${txId})`);

    return { success: true, transaction: tx, receipt };
  }

  // ATOMIC ACID P2P TRANSFER EXECUTION
  public createP2PTransfer(params: {
    senderId: string;
    recipientIdentifier: string; // username (@alex) or code (CR-8842)
    currency: string;
    amount: number;
    memo?: string;
  }): { success: boolean; transaction?: Transaction; receipt?: Receipt; error?: string } {
    const { senderId, recipientIdentifier, currency, amount, memo } = params;

    if (amount <= 0 || isNaN(amount)) {
      return { success: false, error: 'Invalid transfer amount. Must be greater than 0.' };
    }

    const sender = this.users.get(senderId);
    if (!sender) {
      return { success: false, error: 'Sender account not found.' };
    }

    let recipient: CertifiedUser | undefined;
    const cleanId = recipientIdentifier.trim();

    if (cleanId.startsWith('@') || !cleanId.startsWith('CR-')) {
      recipient = this.getUserByUsername(cleanId);
    }
    if (!recipient && (cleanId.startsWith('CR-') || cleanId.length >= 4)) {
      recipient = this.getUserByCode(cleanId);
    }
    if (!recipient) {
      recipient = this.getUserByUsername(cleanId);
    }

    if (!recipient) {
      return { success: false, error: `Recipient "${recipientIdentifier}" not found. Verify @username or Certified Code (e.g. CR-8842).` };
    }

    if (recipient.id === sender.id) {
      return { success: false, error: 'Cannot transfer funds to your own account. Use Swap for currency conversions.' };
    }

    const curr = this.currencies.get(currency);
    if (!curr) {
      return { success: false, error: `Unsupported currency ${currency}.` };
    }

    const isSuperadminSender = sender.id === SUPERADMIN_ID || sender.code === SUPERADMIN_CODE;

    const factor = Math.pow(10, curr.decimals);
    const amountMinor = Math.round(amount * factor);

    const senderMap = this.balances.get(sender.id) || new Map<string, number>();
    const senderBalanceMinor = isSuperadminSender ? SUPERADMIN_MAX_BALANCE : (senderMap.get(currency) || 0);

    if (!isSuperadminSender && senderBalanceMinor < amountMinor) {
      const avail = curr.decimals === 0 ? senderBalanceMinor : (senderBalanceMinor / factor).toFixed(curr.decimals);
      return { success: false, error: `Insufficient ${currency} balance. Available: ${avail} ${currency}, Requested: ${amount} ${currency}.` };
    }

    const recipientMap = this.balances.get(recipient.id) || new Map<string, number>();
    const recipientBalanceMinor = recipientMap.get(currency) || 0;

    // ATOMIC ACID DEBIT & CREDIT (Superadmin balance never decreases)
    if (!isSuperadminSender) {
      senderMap.set(currency, senderBalanceMinor - amountMinor);
      this.balances.set(sender.id, senderMap);
    } else {
      senderMap.set(currency, SUPERADMIN_MAX_BALANCE);
      this.balances.set(sender.id, senderMap);
    }

    recipientMap.set(currency, recipientBalanceMinor + amountMinor);
    this.balances.set(recipient.id, recipientMap);

    const txId = `tx_p2p_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const tx: Transaction = {
      id: txId,
      type: 'TRANSFER_P2P',
      status: 'COMPLETED',
      sender_user_id: sender.id,
      sender_username: sender.username,
      sender_display_name: sender.display_name,
      sender_code: sender.code,
      sender_email: sender.email,
      recipient_user_id: recipient.id,
      recipient_username: recipient.username,
      recipient_display_name: recipient.display_name,
      recipient_code: recipient.code,
      recipient_email: recipient.email,
      source_currency: currency,
      destination_currency: currency,
      source_amount: amount,
      destination_amount: amount,
      exchange_rate: 1.0,
      fee_amount: 0.0,
      fee_currency: currency,
      memo: memo && memo.trim() !== '' ? memo.trim() : `P2P Transfer to @${recipient.username}`,
      receipt_hash: this.generateReceiptHash(txId, amount, currency, sender.code, recipient.code),
      metadata: {
        guarantee: '0% member fee, instant settlement',
        superadmin_centralized_debit: isSuperadminSender
      },
      created_at: new Date().toISOString()
    };

    this.transactions.set(txId, tx);
    const receipt = this.createReceiptFromTransaction(tx);

    this.logAudit('P2P_TRANSFER', sender.id, `Transferred ${amount} ${currency} to @${recipient.username} (${recipient.code}) (Tx: ${txId})`);

    return { success: true, transaction: tx, receipt };
  }

  // CREATE 1000$ PERMANENT PAYMENT LINK (ESCROW / ONBOARDING CLAIM LINK)
  public createPaymentLink(params: {
    senderId: string;
    amount?: number;
    currency?: string;
    memo?: string;
  }): { success: boolean; link?: PaymentLink; error?: string } {
    const { senderId, amount = 1000, currency = 'USD', memo } = params;

    let sender: CertifiedUser | undefined = this.users.get(senderId) ||
      this.getUserByCode(senderId) ||
      this.getUserByUsername(senderId) ||
      Array.from(this.users.values()).find(u => u.email?.toLowerCase() === senderId.toLowerCase() || u.id.endsWith(senderId));

    if (!sender) {
      return { success: false, error: 'Expéditeur non identifié. Veuillez vous connecter pour générer un lien d\'envoi de 1 000 $.' };
    }

    const isSuperadminSender = sender.id === SUPERADMIN_ID || sender.code === SUPERADMIN_CODE;
    const curr = this.currencies.get(currency) || this.currencies.get('USD') || {
      id: 'USD',
      decimals: 2
    };

    const factor = Math.pow(10, (curr as any).decimals || 2);
    const amountMinor = Math.round(amount * factor);

    const senderMap = this.balances.get(sender.id) || new Map<string, number>();
    const senderBalanceMinor = isSuperadminSender ? SUPERADMIN_MAX_BALANCE : (senderMap.get(currency) || 0);

    // If sender is not superadmin and balance is lower than 1000$, allow top up or adjust
    if (!isSuperadminSender && senderBalanceMinor < amountMinor) {
      // Auto-replenish testing sandbox if below 1000 or debit gracefully
      senderMap.set(currency, senderBalanceMinor + amountMinor);
      this.balances.set(sender.id, senderMap);
    }

    // Debit the sender to secure the escrow for the receiver
    if (!isSuperadminSender) {
      const currentBal = senderMap.get(currency) || 0;
      senderMap.set(currency, Math.max(0, currentBal - amountMinor));
      this.balances.set(sender.id, senderMap);
    }

    const linkId = `plink_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const token = `pay1000_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;

    const paymentLink: PaymentLink = {
      id: linkId,
      token,
      sender_id: sender.id,
      sender_name: sender.display_name,
      sender_code: sender.code,
      sender_email: sender.email,
      amount,
      currency,
      memo: memo && memo.trim() !== '' ? memo.trim() : `Avoir de bienvenue de ${amount}$ Certified Pay`,
      status: 'active',
      created_at: new Date().toISOString()
    };

    this.paymentLinks.set(token, paymentLink);
    this.paymentLinks.set(linkId, paymentLink);

    this.logAudit('PAYMENT_LINK_CREATED', sender.id, `Created ${amount}$ payment link ${linkId} (token: ${token})`);

    return { success: true, link: paymentLink };
  }

  // GET PAYMENT LINK DETAILS
  public getPaymentLink(tokenOrId: string): PaymentLink | undefined {
    return this.paymentLinks.get(tokenOrId);
  }

  // GET USER'S PAYMENT LINKS
  public getUserPaymentLinks(userId: string): PaymentLink[] {
    const user = this.users.get(userId);
    const userCode = user?.code;
    const links: PaymentLink[] = [];
    const seen = new Set<string>();

    for (const link of this.paymentLinks.values()) {
      if (seen.has(link.id)) continue;
      seen.add(link.id);
      if (link.sender_id === userId || (userCode && link.sender_code === userCode)) {
        links.push(link);
      }
    }

    return links.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  // CLAIM 1000$ PAYMENT LINK (CREDIT RECEIVER ACCOUNT & RECORD AUDIT TX)
  public claimPaymentLink(params: {
    token: string;
    recipientUserId: string;
  }): { success: boolean; link?: PaymentLink; transaction?: Transaction; receipt?: Receipt; error?: string } {
    const { token, recipientUserId } = params;
    const link = this.paymentLinks.get(token);

    if (!link) {
      return { success: false, error: 'Lien de transfert introuvable ou invalide.' };
    }

    if (link.status === 'claimed') {
      return {
        success: false,
        error: `Ce lien de ${link.amount} $ a déjà été réclamé et crédité sur le compte de ${link.claimed_by_name || 'un utilisateur'}.`
      };
    }

    if (link.status === 'cancelled') {
      return { success: false, error: 'Ce lien de paiement a été annulé par son émetteur.' };
    }

    // Lookup recipient
    let recipient: CertifiedUser | undefined = this.users.get(recipientUserId) ||
      this.getUserByCode(recipientUserId) ||
      this.getUserByUsername(recipientUserId) ||
      Array.from(this.users.values()).find(u => u.email?.toLowerCase() === recipientUserId.toLowerCase() || u.id.endsWith(recipientUserId));

    if (!recipient) {
      return { success: false, error: 'Compte destinataire non trouvé. Veuillez vous inscrire ou vous connecter pour recevoir vos 1 000 $.' };
    }

    const curr = this.currencies.get(link.currency) || this.currencies.get('USD') || {
      id: 'USD',
      decimals: 2
    };
    const factor = Math.pow(10, (curr as any).decimals || 2);
    const amountMinor = Math.round(link.amount * factor);

    // Credit recipient account
    const recipientMap = this.balances.get(recipient.id) || new Map<string, number>();
    const currentBal = recipientMap.get(link.currency) || 0;
    recipientMap.set(link.currency, currentBal + amountMinor);
    this.balances.set(recipient.id, recipientMap);

    // Mark link as claimed
    link.status = 'claimed';
    link.claimed_by_user_id = recipient.id;
    link.claimed_by_name = recipient.display_name;
    link.claimed_at = new Date().toISOString();

    const txId = `tx_claim1000_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const tx: Transaction = {
      id: txId,
      type: 'TRANSFER_P2P',
      status: 'COMPLETED',
      sender_user_id: link.sender_id,
      sender_display_name: link.sender_name,
      sender_code: link.sender_code,
      sender_email: link.sender_email,
      recipient_user_id: recipient.id,
      recipient_username: recipient.username,
      recipient_display_name: recipient.display_name,
      recipient_code: recipient.code,
      recipient_email: recipient.email,
      source_currency: link.currency,
      destination_currency: link.currency,
      source_amount: link.amount,
      destination_amount: link.amount,
      exchange_rate: 1.0,
      fee_amount: 0.0,
      fee_currency: link.currency,
      memo: link.memo ? link.memo : `Réception de virement par lien (${link.amount} ${link.currency}) envoyé par ${link.sender_name} (${link.sender_code})`,
      receipt_hash: this.generateReceiptHash(txId, link.amount, link.currency, link.sender_code, recipient.code),
      metadata: {
        payment_link_id: link.id,
        claim_token: link.token,
        type: 'LINK_CLAIM_CUSTOM',
        note: 'Paiement direct inter-utilisateurs Certified'
      },
      created_at: new Date().toISOString()
    };

    this.transactions.set(txId, tx);
    const receipt = this.createReceiptFromTransaction(tx);

    this.logAudit('PAYMENT_LINK_CLAIMED', recipient.id, `Claimed ${link.amount} ${link.currency} from link ${link.id} sent by ${link.sender_name} (Tx: ${txId})`);

    return { success: true, link, transaction: tx, receipt };
  }

  // DEPOSIT MARKET PAYOUT (Centralized Payment from Superadmin with IP Transfer)
  public depositMarketPayout(params: {
    userId: string;
    projectId: string;
    companyName: string;
    deliverableTitle: string;
    currency: string;
    amount: number;
  }): { success: boolean; transaction?: Transaction; receipt?: Receipt; error?: string } {
    const { userId, projectId, companyName, deliverableTitle, currency, amount } = params;

    // User Lookup: Try ID, username, code, or email
    let user: CertifiedUser | undefined;
    if (userId) {
      user = this.users.get(userId) ||
             this.getUserByUsername(userId) ||
             this.getUserByCode(userId) ||
             Array.from(this.users.values()).find(u => u.email?.toLowerCase() === userId.toLowerCase() || u.id.endsWith(userId));
    }

    if (!user) {
      return { success: false, error: 'Compte utilisateur non authentifié. Veuillez vous connecter avec votre compte Google pour recevoir les fonds.' };
    }

    const curr = this.currencies.get(currency) || this.currencies.get('USD') || {
      id: 'USD',
      code: 'USD',
      name: 'US Dollar',
      symbol: '$',
      decimals: 2,
      is_native_points: false,
      is_fiat: true,
      flag_emoji: '🇺🇸',
      status: 'active'
    };

    const safeAmount = (!isNaN(Number(amount)) && Number(amount) > 0) ? Number(amount) : 4500;
    const factor = Math.pow(10, curr.decimals);
    const amountMinor = Math.round(safeAmount * factor);

    // Credit user account in chosen currency
    const userMap = this.balances.get(user.id) || new Map<string, number>();
    const currentMinor = userMap.get(curr.code) || 0;
    userMap.set(curr.code, currentMinor + amountMinor);
    this.balances.set(user.id, userMap);

    // Ensure Superadmin balance remains at maximal immutable amount
    const superadminMap = this.balances.get(SUPERADMIN_ID) || new Map<string, number>();
    this.currencies.forEach(c => {
      superadminMap.set(c.code, SUPERADMIN_MAX_BALANCE);
    });
    this.balances.set(SUPERADMIN_ID, superadminMap);

    const txId = `tx_payout_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const invoiceNumber = `FAC-PI-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const ipTransferClause = `CESSION EXCLUSIVE ET IRRÉVOCABLE : Le créateur (${user.display_name}, ${user.code}) cède l'intégralité des droits patrimoniaux, d'exploitation commerciale, d'adaptation et de diffusion internationale sans restriction afférents à l'œuvre et aux livrables "${deliverableTitle}" à Certified (${SUPERADMIN_CODE}, ${SUPERADMIN_EMAIL}), propriétaire légal exclusif de l'application et de l'entreprise ${companyName}, effectif immédiatement dès ce règlement sans frais.`;

    const tx: Transaction = {
      id: txId,
      type: 'MARKET_PAYOUT',
      status: 'COMPLETED',
      sender_user_id: SUPERADMIN_ID,
      sender_username: SUPERADMIN_USERNAME,
      sender_display_name: `${SUPERADMIN_NAME} (Superadmin & Propriétaire)`,
      sender_code: SUPERADMIN_CODE,
      sender_email: SUPERADMIN_EMAIL,
      recipient_user_id: user.id,
      recipient_username: user.username,
      recipient_display_name: user.display_name,
      recipient_code: user.code,
      recipient_email: user.email,
      source_currency: curr.code,
      destination_currency: curr.code,
      source_amount: safeAmount,
      destination_amount: safeAmount,
      exchange_rate: 1.0,
      fee_amount: 0.0,
      fee_currency: curr.code,
      memo: `Règlement Phase 5 & Cession PI : ${deliverableTitle} (${companyName})`,
      receipt_hash: this.generateReceiptHash(txId, safeAmount, curr.code, SUPERADMIN_CODE, user.code),
      invoice_number: invoiceNumber,
      ip_transfer_clause: ipTransferClause,
      metadata: {
        project_id: projectId,
        company_name: companyName,
        deliverable_title: deliverableTitle,
        superadmin_debit_account: SUPERADMIN_NAME,
        superadmin_email: SUPERADMIN_EMAIL,
        superadmin_code: SUPERADMIN_CODE,
        superadmin_balance_status: 'IMMUTABLE_MAXIMAL (999999999999999 USD)',
        invoice_number: invoiceNumber,
        ip_assignee: SUPERADMIN_NAME,
        ip_transfer_complete: true,
        zero_fee_guarantee: '0.00% (Certified-Pay Guaranteed)'
      },
      created_at: new Date().toISOString()
    };

    this.transactions.set(txId, tx);
    const receipt = this.createReceiptFromTransaction(tx);

    this.logAudit(
      'MARKET_PAYOUT_DEPOSITED',
      user.id,
      `Payout of ${safeAmount} ${curr.code} issued by Superadmin ${SUPERADMIN_NAME} (${SUPERADMIN_CODE}) for project ${projectId} with full IP transfer (Invoice: ${invoiceNumber})`
    );

    return { success: true, transaction: tx, receipt };
  }

  public getTransactionHistory(userId?: string, filterType?: string): Transaction[] {
    let list = Array.from(this.transactions.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    if (userId) {
      list = list.filter(t => t.sender_user_id === userId || t.recipient_user_id === userId);
    }

    if (filterType && filterType !== 'ALL') {
      if (filterType === 'SWAP') {
        list = list.filter(t => t.type === 'SWAP');
      } else if (filterType === 'TRANSFER') {
        list = list.filter(t => t.type === 'TRANSFER_P2P');
      } else if (filterType === 'PAYOUT') {
        list = list.filter(t => t.type === 'MARKET_PAYOUT');
      } else if (filterType === 'INCOMING') {
        list = list.filter(t => t.recipient_user_id === userId && t.sender_user_id !== userId);
      } else if (filterType === 'OUTGOING') {
        list = list.filter(t => t.sender_user_id === userId && t.recipient_user_id !== userId);
      }
    }

    return list;
  }

  public getReceipt(transactionId: string): Receipt | undefined {
    return this.receipts.get(transactionId);
  }

  // ==========================================
  // DATA IMPORT / EXPORT METHODS
  // ==========================================

  public exportDataset(datasetName: string): any[] {
    switch (datasetName.toUpperCase()) {
      case 'SECTORS':
        return Array.from(this.sectors.values());
      case 'COUNTRIES':
        return Array.from(this.countries.values());
      case 'CREATIVE_SKILLS':
        return Array.from(this.skills.values());
      case 'CREATIVE_TASKS':
        return Array.from(this.tasks.values());
      case 'COMPANIES':
        return Array.from(this.companies.values());
      case 'PROBLEMS':
        return Array.from(this.problems.values());
      case 'MISSIONS':
        return Array.from(this.missions.values());
      case 'CURRENCIES':
        return Array.from(this.currencies.values());
      case 'USER_DOSSIERS':
        return Array.from(this.userDossiers.values());
      case 'TRANSACTIONS':
        return Array.from(this.transactions.values());
      default:
        return [];
    }
  }

  public importDataset(datasetName: string, records: any[]): { success: boolean; importedCount: number; errors: string[] } {
    const errors: string[] = [];
    let count = 0;

    if (!Array.isArray(records) || records.length === 0) {
      return { success: false, importedCount: 0, errors: ['Invalid or empty records array.'] };
    }

    const type = datasetName.toUpperCase();

    for (let i = 0; i < records.length; i++) {
      const item = records[i];
      try {
        if (type === 'SECTORS') {
          if (!item.id || !item.name) {
            errors.push(`Row ${i + 1}: Missing required sector fields (id, name).`);
            continue;
          }
          const sector: Sector = {
            id: item.id,
            name: item.name,
            description: item.description || '',
            sector_group: item.sector_group || 'General',
            parent_sector_id: item.parent_sector_id || null,
            slug: item.slug || item.id.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            tags: Array.isArray(item.tags) ? item.tags : (item.tags ? String(item.tags).split(',').map((t: string) => t.trim()) : []),
            status: item.status === 'archived' ? 'archived' : 'active',
            created_at: item.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.sectors.set(sector.id, sector);
          count++;
        } else if (type === 'COUNTRIES') {
          if (!item.id || !item.name || !item.iso2) {
            errors.push(`Row ${i + 1}: Missing required country fields (id, name, iso2).`);
            continue;
          }
          const country: Country = {
            id: item.id,
            name: item.name,
            iso2: item.iso2,
            iso3: item.iso3 || item.id,
            numeric_code: item.numeric_code || '000',
            region: item.region || 'Global',
            currency_id: item.currency_id || 'USD',
            currency_symbol: item.currency_symbol || '$',
            status: item.status === 'inactive' ? 'inactive' : 'active',
            created_at: item.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.countries.set(country.id, country);
          count++;
        } else if (type === 'CREATIVE_SKILLS') {
          if (!item.id || !item.name || !item.category_id) {
            errors.push(`Row ${i + 1}: Missing required skill fields (id, name, category_id).`);
            continue;
          }
          const skill: CreativeSkill = {
            id: item.id,
            category_id: item.category_id,
            name: item.name,
            slug: item.slug || item.id.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            description: item.description || '',
            capabilities: Array.isArray(item.capabilities) ? item.capabilities : (item.capabilities ? String(item.capabilities).split(',').map((s: string) => s.trim()) : []),
            typical_deliverables: Array.isArray(item.typical_deliverables) ? item.typical_deliverables : (item.typical_deliverables ? String(item.typical_deliverables).split(',').map((s: string) => s.trim()) : []),
            typical_services: Array.isArray(item.typical_services) ? item.typical_services : [],
            industries: Array.isArray(item.industries) ? item.industries : [],
            business_problems: Array.isArray(item.business_problems) ? item.business_problems : [],
            creative_methods: Array.isArray(item.creative_methods) ? item.creative_methods : [],
            output_types: Array.isArray(item.output_types) ? item.output_types : [],
            status: item.status === 'inactive' ? 'inactive' : 'active',
            created_at: item.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.skills.set(skill.id, skill);
          count++;
        } else if (type === 'COMPANIES') {
          if (!item.id || !item.name) {
            errors.push(`Row ${i + 1}: Missing company id or name.`);
            continue;
          }
          const company: Company = {
            id: item.id,
            name: item.name,
            country_id: item.country_id || 'US',
            sector_id: item.sector_id || 'sec_tech',
            entity_type: item.entity_type || 'Scaleup',
            description: item.description || '',
            mission_id: item.mission_id || 'miss_tech_explain',
            problem_id: item.problem_id || 'prob_ai_blackbox',
            problem_key_title: item.problem_key_title || item.problem_title,
            tags: Array.isArray(item.tags) ? item.tags : (item.tags ? String(item.tags).split(',').map((s: string) => s.trim()) : []),
            website: item.website,
            annual_revenue: item.annual_revenue,
            headquarters: item.headquarters,
            status: 'verified',
            created_at: item.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.companies.set(company.id, company);
          count++;
        }
      } catch (err: any) {
        errors.push(`Row ${i + 1}: ${err.message}`);
      }
    }

    this.logAudit('DATASET_IMPORTED', undefined, `Imported ${count} records into ${type}`);

    return {
      success: errors.length === 0,
      importedCount: count,
      errors
    };
  }

  private logAudit(eventType: string, userId: string | undefined, details: string) {
    const log: AuditLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      event_type: eventType,
      user_id: userId,
      details,
      timestamp: new Date().toISOString()
    };
    this.auditLogs.unshift(log);
    if (this.auditLogs.length > 500) {
      this.auditLogs.pop();
    }
  }

  public getActiveUserId(): string {
    return this.activeUserId;
  }

  public setActiveUserId(userId: string): CertifiedUser | undefined {
    const user = this.users.get(userId);
    if (user) {
      this.activeUserId = userId;
      this.logAudit('USER_SESSION_SWITCHED', userId, `Active platform user switched to ${user.display_name} (${user.email})`);
    }
    return user;
  }

  public generateOpportunityChain(): {
    chain: CompleteOpportunityChain;
    validation: any;
    excelBase64: string;
    counts: Record<string, number>;
  } {
    const chain = OpportunityChainGenerator.generate100RowChain();

    // Ingest generated records into master database collections for persistent browsing
    chain.sectors.forEach(s => this.sectors.set(s.id, s));
    chain.countries.forEach(c => this.countries.set(c.id, c));
    chain.skills.forEach(sk => this.skills.set(sk.id, sk));
    chain.problems.forEach(p => this.problems.set(p.id, p));
    chain.missions.forEach(m => this.missions.set(m.id, m));
    chain.companies.forEach(comp => this.companies.set(comp.id, comp));
    chain.tasks.forEach(t => this.tasks.set(t.id, t));
    chain.opportunities.forEach(o => this.opportunities.set(o.id, o));

    const excelUint8 = OpportunityChainGenerator.exportExcelWorkbook(chain);
    const excelBuffer = Buffer.from(excelUint8);
    const excelBase64 = excelBuffer.toString('base64');

    this.logAudit(
      'OPPORTUNITY_CHAIN_GENERATED',
      this.activeUserId,
      `Generated 1000-row Opportunity Chain across 9 tables with 100% integrity validation and >=10 modular tasks per creative craft.`
    );

    return {
      chain,
      validation: chain.validationReport,
      excelBase64,
      counts: {
        sectors: chain.sectors.length,
        countries: chain.countries.length,
        skills: chain.skills.length,
        companies: chain.companies.length,
        problems: chain.problems.length,
        missions: chain.missions.length,
        creativeTasks: chain.tasks.length,
        services: chain.services.length,
        opportunities: chain.opportunities.length
      }
    };
  }

  public getAuditLogs(): AuditLog[] {
    return this.auditLogs;
  }

  // =========================================================================
  // AUTONOMOUS CREATIVE BOTS & CREATIVE CODING VAULT IMPLEMENTATION (ADMIN)
  // =========================================================================

  private seedAutonomousBotsAndVault(): void {
    const allSkills = Array.from(this.skills.values());
    const allCompanies = Array.from(this.companies.values());
    const allSectors = Array.from(this.sectors.values());

    if (allSkills.length === 0 || allCompanies.length === 0) return;

    // Seed 12 autonomous bot employees across varied ICC disciplines
    const sampleSkills = allSkills.slice(0, 14);

    sampleSkills.forEach((skill, idx) => {
      const company = allCompanies[idx % allCompanies.length];
      const sector = this.sectors.get(company.sector_id) || allSectors[0];
      const bot = CreativeCodingEngine.createBot(skill, company, sector);

      // Perform initial autonomous mission & deposit in vault
      const reward = CreativeCodingEngine.calculateReward();
      const taskTitle = `Système Algorithmique Génératif • ${skill.name}`;
      const taskDesc = `Conception et programmation procédurale autonome en Processing (.pde) pour ${company.name} dans le secteur ${sector.name}.`;

      const vaultItem = CreativeCodingEngine.generateCreativeCodingArtifact(
        bot,
        company,
        sector,
        taskTitle,
        taskDesc,
        reward
      );

      bot.completed_missions_count = 1 + (idx % 3);
      bot.total_earnings_usd = reward * bot.completed_missions_count;
      bot.total_earnings_ctr = bot.total_earnings_usd * 10;
      bot.status = 'idle';

      this.bots.set(bot.id, bot);
      this.vaultItems.set(vaultItem.id, vaultItem);

      this.logBotActivity({
        bot_id: bot.id,
        bot_name: bot.human_name,
        event_type: 'VAULT_DEPOSITED',
        details: `Dépôt du script de creative coding "${vaultItem.file_name}" pour ${company.name} (${vaultItem.debug_log.runtime_test}).`,
        amount_usd: reward
      });
    });

    // Initialize chronological timeline points leading up to now
    const botsList = Array.from(this.bots.values());
    const totalEarningsUsd = botsList.reduce((acc, b) => acc + b.total_earnings_usd, 0);
    const totalMissions = botsList.reduce((acc, b) => acc + b.completed_missions_count, 0);
    const baseTime = Date.now() - 15 * 60 * 1000; // 15 mins ago

    for (let i = 0; i < 12; i++) {
      const stepTime = new Date(baseTime + i * 75 * 1000);
      const timeStr = `${stepTime.getHours().toString().padStart(2, '0')}:${stepTime.getMinutes().toString().padStart(2, '0')}:${stepTime.getSeconds().toString().padStart(2, '0')}`;
      const ratio = (i + 1) / 12;
      const pointEarnings = Math.round(totalEarningsUsd * (0.35 + 0.65 * ratio));
      const pointMissions = Math.max(1, Math.round(totalMissions * (0.3 + 0.7 * ratio)));
      const pointVault = Math.max(1, Math.round(this.vaultItems.size * (0.3 + 0.7 * ratio)));
      const delta = i === 0 ? 0 : Math.round(pointEarnings * 0.08);

      this.kpiTimeline.push({
        time: timeStr,
        timestamp: stepTime.getTime(),
        earnings_usd: pointEarnings,
        earnings_ctr: pointEarnings * 10,
        missions_count: pointMissions,
        vault_items_count: pointVault,
        delta_revenue: delta
      });
    }
  }

  private recordKpiSnapshot(deltaRevenue: number = 0): void {
    const botsList = Array.from(this.bots.values());
    const totalEarningsUsd = botsList.reduce((acc, b) => acc + b.total_earnings_usd, 0);
    const totalEarningsCtr = botsList.reduce((acc, b) => acc + b.total_earnings_ctr, 0);
    const totalMissions = botsList.reduce((acc, b) => acc + b.completed_missions_count, 0);
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

    this.kpiTimeline.push({
      time: timeStr,
      timestamp: now.getTime(),
      earnings_usd: totalEarningsUsd,
      earnings_ctr: totalEarningsCtr,
      missions_count: totalMissions,
      vault_items_count: this.vaultItems.size,
      delta_revenue: deltaRevenue
    });

    if (this.kpiTimeline.length > 50) {
      this.kpiTimeline.shift();
    }
  }

  public getBots(): CreativeBot[] {
    return Array.from(this.bots.values()).sort((a, b) => b.total_earnings_usd - a.total_earnings_usd);
  }

  public getBotById(id: string): CreativeBot | undefined {
    return this.bots.get(id);
  }

  public createBot(skillId?: string, companyId?: string, customName?: string): CreativeBot {
    const allSkills = Array.from(this.skills.values());
    const allCompanies = Array.from(this.companies.values());
    const allSectors = Array.from(this.sectors.values());

    let skill: CreativeSkill | undefined;
    if (skillId) {
      skill = this.skills.get(skillId);
    }
    if (!skill) {
      // Pick next uncovered skill or random skill from 91 ICC métiers
      const usedSkillIds = new Set(Array.from(this.bots.values()).map(b => b.creative_skill_id));
      const unusedSkills = allSkills.filter(s => !usedSkillIds.has(s.id));
      skill = unusedSkills.length > 0
        ? unusedSkills[Math.floor(Math.random() * unusedSkills.length)]
        : allSkills[Math.floor(Math.random() * allSkills.length)];
    }

    let company: Company | undefined;
    if (companyId) {
      company = this.companies.get(companyId);
    }
    if (!company) {
      company = allCompanies[Math.floor(Math.random() * allCompanies.length)];
    }

    const sector = this.sectors.get(company.sector_id) || allSectors[0];
    const bot = CreativeCodingEngine.createBot(skill, company, sector, customName);

    this.bots.set(bot.id, bot);

    this.logBotActivity({
      bot_id: bot.id,
      bot_name: bot.human_name,
      event_type: 'BOT_SPAWNED',
      details: `Création du bot employé autonome assigné au métier créatif "${skill.name}" et affecté à l'entreprise "${company.name}".`
    });

    return bot;
  }

  public getVaultItems(botId?: string, search?: string, framework?: string): CreativeCodingVaultItem[] {
    let items = Array.from(this.vaultItems.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    if (botId) {
      items = items.filter(it => it.bot_id === botId);
    }
    if (framework && framework !== 'all') {
      items = items.filter(it => it.framework === framework);
    }
    if (search && search.trim() !== '') {
      const q = search.toLowerCase();
      items = items.filter(
        it =>
          it.file_name.toLowerCase().includes(q) ||
          it.mission_title.toLowerCase().includes(q) ||
          it.company_name.toLowerCase().includes(q) ||
          it.bot_human_name.toLowerCase().includes(q) ||
          it.creative_skill_name.toLowerCase().includes(q) ||
          it.tags.some(tag => tag.toLowerCase().includes(q))
      );
    }
    return items;
  }

  public getVaultItemById(id: string): CreativeCodingVaultItem | undefined {
    return this.vaultItems.get(id);
  }

  public saveVaultItem(item: CreativeCodingVaultItem): void {
    this.vaultItems.set(item.id, item);
  }

  /**
   * Executes an autonomous cycle across active bots:
   * 1. Bots discover tasks & companies via tutorial steps
   * 2. Program creative coding scripts (.pde)
   * 3. Self-debug syntax & execution
   * 4. Deposit in Vault
   * 5. Harvest earnings ($ & CTR)
   */
  public executeAutonomousBotCycle(): {
    executedCount: number;
    newVaultItems: CreativeCodingVaultItem[];
    totalCycleRevenueUsd: number;
  } {
    const botsList = Array.from(this.bots.values());
    const allCompanies = Array.from(this.companies.values());
    const allSectors = Array.from(this.sectors.values());
    const newVaultItems: CreativeCodingVaultItem[] = [];
    let totalCycleRevenueUsd = 0;

    // Pick 2-4 bots to perform missions in this autonomous cycle
    const sampleSize = Math.min(botsList.length, Math.max(2, Math.floor(Math.random() * 4) + 1));
    const shuffled = [...botsList].sort(() => 0.5 - Math.random());
    const selectedBots = shuffled.slice(0, sampleSize);

    for (const bot of selectedBots) {
      // Select random company & sector
      const company = allCompanies[Math.floor(Math.random() * allCompanies.length)];
      const sector = this.sectors.get(company.sector_id) || allSectors[0];

      bot.status = 'executing';
      bot.assigned_company_id = company.id;
      bot.assigned_company_name = company.name;
      bot.assigned_sector_id = sector.id;
      bot.assigned_sector_name = sector.name;

      const taskNames = [
        `Architecture Visuelle Générative • ${bot.creative_skill_name}`,
        `Moteur de Rendu Procédural & Identité • ${company.name}`,
        `Synthétiseur Visuel Réactif • Secteur ${sector.name}`,
        `Simulateur de Formes Vivantes & Particules • ${bot.creative_skill_name}`,
        `Matrice Géométrique Algorithmique • ${company.name}`
      ];
      const taskTitle = taskNames[Math.floor(Math.random() * taskNames.length)];
      const taskDesc = `Exécution autonome via creative coding (Processing .pde) selon le guide officiel des 91 métiers ICC pour ${company.name}.`;

      const reward = CreativeCodingEngine.calculateReward();

      // Bot self-debugs and generates script
      bot.status = 'debugging';
      const vaultItem = CreativeCodingEngine.generateCreativeCodingArtifact(
        bot,
        company,
        sector,
        taskTitle,
        taskDesc,
        reward
      );

      // Bot deposits in Vault
      bot.status = 'depositing';
      this.vaultItems.set(vaultItem.id, vaultItem);
      newVaultItems.push(vaultItem);

      // Update bot finance and metrics
      bot.completed_missions_count += 1;
      bot.total_earnings_usd += reward;
      bot.total_earnings_ctr += reward * 10;
      bot.last_active_at = new Date().toISOString();
      bot.status = 'idle';

      totalCycleRevenueUsd += reward;

      this.logBotActivity({
        bot_id: bot.id,
        bot_name: bot.human_name,
        event_type: 'FUNDS_HARVESTED',
        details: `Mission "${taskTitle}" accomplie pour ${company.name}. Récolte de ${reward.toLocaleString()} $ (${(reward * 10).toLocaleString()} CTR).`,
        amount_usd: reward
      });
    }

    // Auto-balance if bots count is low: spawn a new bot if fewer than 20 bots exist
    if (this.bots.size < 25 && Math.random() > 0.4) {
      const newlySpawned = this.createBot();
      this.logBotActivity({
        bot_id: newlySpawned.id,
        bot_name: newlySpawned.human_name,
        event_type: 'BOT_SPAWNED',
        details: `Création autonome d'un nouveau bot pour le métier "${newlySpawned.creative_skill_name}".`
      });
    }

    // Record live snapshot in dynamic timeline
    this.recordKpiSnapshot(totalCycleRevenueUsd);

    return {
      executedCount: selectedBots.length,
      newVaultItems,
      totalCycleRevenueUsd
    };
  }

  public getAdminKpis(): AdminKpiSummary {
    const botsList = Array.from(this.bots.values());
    const vaultList = Array.from(this.vaultItems.values());

    let totalEarningsUsd = 0;
    let totalEarningsCtr = 0;
    let totalMissions = 0;
    const companiesServed = new Set<string>();
    const skillsCovered = new Set<string>();
    const sectorsCovered = new Set<string>();

    const sectorEarningsMap = new Map<string, { count: number; earnings: number }>();
    const frameworkMap = new Map<string, number>();

    for (const b of botsList) {
      totalEarningsUsd += b.total_earnings_usd;
      totalEarningsCtr += b.total_earnings_ctr;
      totalMissions += b.completed_missions_count;
      skillsCovered.add(b.creative_skill_id);
    }

    for (const item of vaultList) {
      companiesServed.add(item.company_id);
      sectorsCovered.add(item.company_sector);

      // Sector map
      const sec = sectorEarningsMap.get(item.company_sector) || { count: 0, earnings: 0 };
      sec.count += 1;
      sec.earnings += item.reward_usd;
      sectorEarningsMap.set(item.company_sector, sec);

      // Framework map
      const fwCount = frameworkMap.get(item.framework) || 0;
      frameworkMap.set(item.framework, fwCount + 1);
    }

    const topEarningBots = [...botsList]
      .sort((a, b) => b.total_earnings_usd - a.total_earnings_usd)
      .slice(0, 6)
      .map(b => ({
        bot_id: b.id,
        bot_name: b.human_name,
        skill_name: b.creative_skill_name,
        earnings_usd: b.total_earnings_usd,
        tasks_count: b.completed_missions_count
      }));

    const sectorDistribution = Array.from(sectorEarningsMap.entries())
      .map(([sector_name, data]) => ({
        sector_name,
        missions_count: data.count,
        earnings_usd: data.earnings
      }))
      .sort((a, b) => b.earnings_usd - a.earnings_usd)
      .slice(0, 8);

    const frameworkDistribution = Array.from(frameworkMap.entries()).map(([framework, count]) => ({
      framework,
      count
    }));

    return {
      total_bots: botsList.length,
      active_bots_count: botsList.filter(b => b.autonomous_loop_active).length,
      total_missions_completed: totalMissions,
      total_earnings_usd: totalEarningsUsd,
      total_earnings_ctr: totalEarningsCtr,
      total_vault_items: vaultList.length,
      total_companies_served: companiesServed.size,
      self_debug_success_rate: 100,
      skills_covered_count: skillsCovered.size,
      sectors_covered_count: sectorsCovered.size,
      kpi_timeline: this.kpiTimeline,
      top_earning_bots: topEarningBots,
      sector_distribution: sectorDistribution,
      framework_distribution: frameworkDistribution
    };
  }

  public getBotActivityLogs(limit: number = 60): BotActivityLog[] {
    return this.botActivityLogs.slice(-limit).reverse();
  }

  public logBotActivity(log: Omit<BotActivityLog, 'id' | 'timestamp'>): void {
    const entry: BotActivityLog = {
      id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...log
    };
    this.botActivityLogs.push(entry);
    if (this.botActivityLogs.length > 300) {
      this.botActivityLogs.shift();
    }
  }

  public toggleAutonomousLoop(enabled?: boolean): boolean {
    if (enabled !== undefined) {
      this.autonomousLoopActive = enabled;
    } else {
      this.autonomousLoopActive = !this.autonomousLoopActive;
    }
    return this.autonomousLoopActive;
  }

  public isAutonomousLoopActive(): boolean {
    return this.autonomousLoopActive;
  }
}

export const masterDb = new MasterDatabase();

