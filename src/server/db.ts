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
  ProjectBrief,
  PostStudioAsset,
  CertifiedUser,
  Currency,
  CurrencyRate,
  UserBalance,
  Transaction,
  Receipt,
  AuditLog
} from '../types.js';
import { SECTORS_DATA } from '../data/sectorsData.js';
import { COUNTRIES_DATA } from '../data/countriesData.js';
import { CREATIVE_SKILLS_DATA, SKILL_CATEGORIES_DATA } from '../data/creativeSkillsData.js';
import { OpportunityChainGenerator, CompleteOpportunityChain } from '../data/opportunityChainGenerator.js';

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
  private projects: Map<string, ProjectBrief> = new Map();
  private assets: Map<string, PostStudioAsset> = new Map();

  // Certified-Pay tables
  private users: Map<string, CertifiedUser> = new Map();
  private currencies: Map<string, Currency> = new Map();
  private rates: Map<string, CurrencyRate> = new Map();
  private balances: Map<string, Map<string, number>> = new Map(); // userId -> currencyCode -> balanceMinor
  private transactions: Map<string, Transaction> = new Map();
  private receipts: Map<string, Receipt> = new Map();
  private auditLogs: AuditLog[] = [];
  private activeUserId: string = 'usr_alex';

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

    // 5. CREATIVE TASKS
    const taskList: CreativeTask[] = [
      {
        id: 'task_01',
        skill_id: 'sk_brand_ident',
        category_id: 'cat_vis',
        task_name: 'Institutional Monogram & Mathematical Vector Identity',
        description: 'Design an iconic corporate mark based on golden-ratio circular geometry and optical counter-spaces.',
        capabilities_required: ['Vector Symbol Geometry', 'Optical Kerning'],
        typical_deliverable: 'Master Vector Monogram & Grid Construction Blueprints',
        output_type: 'SVG / EPS / PDF Vector Spec',
        service_type: 'Brand Identity',
        applicable_industries: ['Applied Technology', 'Financial Systems', 'Luxury Goods'],
        applicable_problems: ['Brand fragmentation', 'Outdated corporate appearance'],
        applicable_missions: ['Establish trust and market leadership'],
        complexity: 'Enterprise',
        estimated_scope: '3-4 weeks',
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'task_02',
        skill_id: 'sk_sonic_brand',
        category_id: 'cat_sound',
        task_name: 'Haptic-Sonic Micro-Interaction Architecture',
        description: 'Create a 12-sound tactile acoustic palette for transactional confirmation, authorization, and cryptographic settlement.',
        capabilities_required: ['Harmonic Frequency Sculpting', 'UI Micro-Sound Design'],
        typical_deliverable: '12-Piece Lossless UI Audio Pack & Web Audio Integration Snippets',
        output_type: '24-bit 96kHz WAV & Web Audio JS',
        service_type: 'Sonic Architecture',
        applicable_industries: ['Financial Systems', 'Mobility', 'Consumer Tech'],
        applicable_problems: ['Silent or generic digital touchpoints', 'Harsh user alert fatigue'],
        applicable_missions: ['Deliver effortless digital clarity'],
        complexity: 'Advanced',
        estimated_scope: '2 weeks',
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'task_03',
        skill_id: 'sk_spatial_arch',
        category_id: 'cat_space',
        task_name: 'Modular Zero-Carbon Flagship Pavilion Architecture',
        description: 'Design a relocatable bioclimatic timber pavilion featuring passive cross-ventilation and integrated solar facade skins.',
        capabilities_required: ['Parametric CAD Modeling', 'Bioclimatic Solar Studies'],
        typical_deliverable: '3D BIM CAD Package, Daylight Heatmaps, and 4K Photoreal Renders',
        output_type: 'Revit/IFC Model & 4K Render Package',
        service_type: 'Spatial Design',
        applicable_industries: ['Renewable Energy', 'Built Environment', 'Luxury'],
        applicable_problems: ['Disconnection from physical sustainability'],
        applicable_missions: ['Pioneer carbon-negative physical infrastructure'],
        complexity: 'Enterprise',
        estimated_scope: '6-8 weeks',
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'task_04',
        skill_id: 'sk_uiux_system',
        category_id: 'cat_inter',
        task_name: 'High-Density Liquidity & Settlement Dashboard UX',
        description: 'Architect a 1440px multi-column financial dashboard with real-time candlestick charts, order books, and one-key hotkey execution.',
        capabilities_required: ['Information Hierarchy Optimization', 'Complex Data Visualization Layouts'],
        typical_deliverable: 'Full Figma Design System with 80+ Responsive Component States',
        output_type: 'Figma Library & React Component Specs',
        service_type: 'UI/UX Engineering',
        applicable_industries: ['Financial Systems', 'Cybersecurity'],
        applicable_problems: ['User cognitive overload in mission-critical applications'],
        applicable_missions: ['Democratize institutional financial tools'],
        complexity: 'Enterprise',
        estimated_scope: '4 weeks',
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'task_05',
        skill_id: 'sk_strat_narrative',
        category_id: 'cat_narr',
        task_name: 'Category Creation Market Manifesto & Strategic Positioning',
        description: 'Author the definitive category-defining manifesto that re-anchors industry discourse around the company’s technological breakthrough.',
        capabilities_required: ['Category Creation Frameworks', 'Message Hierarchy Blueprints'],
        typical_deliverable: '24-Page Strategic Positioning Playbook & Public Manifesto Copy',
        output_type: 'Executive Dossier (PDF) & Launch Copy',
        service_type: 'Strategic Narrative',
        applicable_industries: ['Applied Technology', 'Biomedical', 'Clean Energy'],
        applicable_problems: ['Unclear market differentiation', 'Complex product value propositions failing to convert'],
        applicable_missions: ['Establish undisputed global authority'],
        complexity: 'Advanced',
        estimated_scope: '2-3 weeks',
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];
    taskList.forEach(t => this.tasks.set(t.id, t));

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
      }
    ];
    problemList.forEach(p => this.problems.set(p.id, p));

    // 7. MISSIONS
    const missionList: Mission[] = [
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
      }
    ];
    companyList.forEach(c => this.companies.set(c.id, c));

    // 9. CERTIFIED-PAY: CURRENCIES
    const currencyList: Currency[] = [
      { id: 'CTR', code: 'CTR', name: 'certified Points', symbol: 'CTR', decimals: 0, is_native_points: true, is_fiat: false, flag_emoji: '⚡', status: 'active' },
      { id: 'USD', code: 'USD', name: 'US Dollar', symbol: '$', decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🇺🇸', status: 'active' },
      { id: 'EUR', code: 'EUR', name: 'Euro', symbol: '€', decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🇪🇺', status: 'active' },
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
        id: 'usr_google_jeanchristophe',
        username: 'jeanchristophe.nsekewang',
        display_name: 'Jean-Christophe Nsekewang',
        email: 'nsekewangjeanchristophe@gmail.com',
        code: 'CR-9901',
        avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
        is_verified: true,
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];
    userList.forEach(u => this.users.set(u.id, u));

    // Seed balances in minor units:
    // Alex: 12,450 CTR, $4,850.00 USD, 3,200.00 EUR, 1,500.00 CHF
    this.setInitialUserBalance('usr_alex', 'CTR', 12450);
    this.setInitialUserBalance('usr_alex', 'USD', 485000); // 4850.00 USD
    this.setInitialUserBalance('usr_alex', 'EUR', 320000); // 3200.00 EUR
    this.setInitialUserBalance('usr_alex', 'CHF', 150000); // 1500.00 CHF
    this.setInitialUserBalance('usr_alex', 'GBP', 95000);  // 950.00 GBP
    this.setInitialUserBalance('usr_alex', 'JPY', 250000); // 250,000 JPY
    this.setInitialUserBalance('usr_alex', 'XAF', 850000); // 850,000 FCFA

    // Jean-Christophe Nsekewang: 150,000 CTR, $45,000.00 USD, 35,000.00 EUR, 12,500,000 FCFA
    this.setInitialUserBalance('usr_google_jeanchristophe', 'CTR', 150000);
    this.setInitialUserBalance('usr_google_jeanchristophe', 'USD', 4500000);
    this.setInitialUserBalance('usr_google_jeanchristophe', 'EUR', 3500000);
    this.setInitialUserBalance('usr_google_jeanchristophe', 'XAF', 12500000);
    this.setInitialUserBalance('usr_google_jeanchristophe', 'GBP', 2000000);
    this.setInitialUserBalance('usr_google_jeanchristophe', 'CHF', 1500000);

    // Elena: 8,500 CTR, $12,300.00 USD, 5,000.00 EUR
    this.setInitialUserBalance('usr_elena', 'CTR', 8500);
    this.setInitialUserBalance('usr_elena', 'USD', 1230000);
    this.setInitialUserBalance('usr_elena', 'EUR', 500000);

    // Marcus: 25,000 CTR, $2,400.00 USD, 1,800.00 GBP
    this.setInitialUserBalance('usr_marcus', 'CTR', 25000);
    this.setInitialUserBalance('usr_marcus', 'USD', 240000);
    this.setInitialUserBalance('usr_marcus', 'GBP', 180000);

    // Charlotte: 45,000 CTR, $50,000.00 USD, 35,000.00 EUR
    this.setInitialUserBalance('usr_charlotte', 'CTR', 45000);
    this.setInitialUserBalance('usr_charlotte', 'USD', 5000000);
    this.setInitialUserBalance('usr_charlotte', 'EUR', 3500000);

    // Zenith: 100,000 CTR, $250,000.00 USD, ¥40,000,000 JPY
    this.setInitialUserBalance('usr_zenith', 'CTR', 100000);
    this.setInitialUserBalance('usr_zenith', 'USD', 25000000);
    this.setInitialUserBalance('usr_zenith', 'JPY', 40000000);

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
  }

  public generateReceiptHash(txId: string, amount: number, curr: string, sender: string, recipient: string): string {
    const raw = `${txId}|${amount}|${curr}|${sender}|${recipient}|certified-guarantee-v1`;
    return '0x' + crypto.createHash('sha256').update(raw).digest('hex').substring(0, 40).toUpperCase();
  }

  private createReceiptFromTransaction(tx: Transaction): Receipt {
    const receipt: Receipt = {
      receipt_id: `REC-${tx.id.replace('tx_', '').toUpperCase()}`,
      transaction_id: tx.id,
      issued_at: tx.created_at,
      receipt_hash: tx.receipt_hash,
      type: tx.type,
      sender_label: tx.sender_display_name ? `${tx.sender_display_name} (@${tx.sender_username})` : 'Certified Network Reserve',
      sender_code: tx.sender_code || 'CR-0000',
      recipient_label: tx.recipient_display_name ? `${tx.recipient_display_name} (@${tx.recipient_username})` : 'Certified Network Account',
      recipient_code: tx.recipient_code || 'CR-0000',
      source_amount_str: `${tx.source_amount.toLocaleString(undefined, { minimumFractionDigits: tx.source_currency === 'CTR' || tx.source_currency === 'JPY' || tx.source_currency === 'XAF' ? 0 : 2 })} ${tx.source_currency}`,
      destination_amount_str: `${tx.destination_amount.toLocaleString(undefined, { minimumFractionDigits: tx.destination_currency === 'CTR' || tx.destination_currency === 'JPY' || tx.destination_currency === 'XAF' ? 0 : 2 })} ${tx.destination_currency}`,
      exchange_rate_str: tx.source_currency === tx.destination_currency ? '1.000000 (1:1 Native)' : `1 ${tx.source_currency} = ${tx.exchange_rate.toFixed(4)} ${tx.destination_currency}`,
      fee_str: '0.00 (0% Certified Fee Guarantee)',
      status: tx.status,
      guarantee_seal: 'CERTIFIED-OFFICIAL-ACID-SETTLED',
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

  public saveProjectBrief(brief: ProjectBrief): ProjectBrief {
    this.projects.set(brief.id, brief);
    return brief;
  }

  public getProjectBrief(id: string): ProjectBrief | undefined {
    return this.projects.get(id);
  }

  public savePostStudioAsset(asset: PostStudioAsset): PostStudioAsset {
    this.assets.set(asset.id, asset);
    return asset;
  }

  public getPostStudioAsset(id: string): PostStudioAsset | undefined {
    return this.assets.get(id);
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
    const userMap = this.balances.get(userId) || new Map<string, number>();
    const currencies = this.getCurrencies();

    return currencies.map(curr => {
      const minor = userMap.get(curr.code) || 0;
      let formatted = '0.00';
      let available = 0;

      if (curr.decimals === 0) {
        formatted = minor.toLocaleString('en-US');
        available = minor;
      } else {
        const factor = Math.pow(10, curr.decimals);
        const major = minor / factor;
        formatted = major.toLocaleString('en-US', { minimumFractionDigits: curr.decimals, maximumFractionDigits: curr.decimals });
        available = major;
      }

      return {
        user_id: userId,
        currency_code: curr.code,
        balance_minor: minor,
        balance_formatted: formatted,
        available_balance: available
      };
    });
  }

  public getUserBalanceForCurrency(userId: string, currencyCode: string): UserBalance {
    const userMap = this.balances.get(userId) || new Map<string, number>();
    const curr = this.currencies.get(currencyCode) || { id: currencyCode, code: currencyCode, name: currencyCode, symbol: currencyCode, decimals: 2, is_native_points: false, is_fiat: true, flag_emoji: '🌐', status: 'active' };
    const minor = userMap.get(currencyCode) || 0;

    let formatted = '0.00';
    let available = 0;

    if (curr.decimals === 0) {
      formatted = minor.toLocaleString('en-US');
      available = minor;
    } else {
      const factor = Math.pow(10, curr.decimals);
      const major = minor / factor;
      formatted = major.toLocaleString('en-US', { minimumFractionDigits: curr.decimals, maximumFractionDigits: curr.decimals });
      available = major;
    }

    return {
      user_id: userId,
      currency_code: currencyCode,
      balance_minor: minor,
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

    // Convert amount to integer minor units
    const fromFactor = Math.pow(10, fromCurr.decimals);
    const fromAmountMinor = Math.round(amount * fromFactor);

    // Get current balance in minor units
    const userMap = this.balances.get(userId) || new Map<string, number>();
    const currentSourceMinor = userMap.get(fromCurrency) || 0;

    if (currentSourceMinor < fromAmountMinor) {
      const avail = fromCurr.decimals === 0 ? currentSourceMinor : (currentSourceMinor / fromFactor).toFixed(fromCurr.decimals);
      return { success: false, error: `Insufficient ${fromCurrency} balance. Available: ${avail} ${fromCurrency}, Requested: ${amount} ${fromCurrency}.` };
    }

    // Calculate destination amount
    const destinationAmountMajor = amount * rateObj.rate;
    const toFactor = Math.pow(10, toCurr.decimals);
    const toAmountMinor = Math.round(destinationAmountMajor * toFactor);

    // ATOMIC BALANCE MUTATION
    const newSourceMinor = currentSourceMinor - fromAmountMinor;
    const currentDestMinor = userMap.get(toCurrency) || 0;
    const newDestMinor = currentDestMinor + toAmountMinor;

    userMap.set(fromCurrency, newSourceMinor);
    userMap.set(toCurrency, newDestMinor);
    this.balances.set(userId, userMap);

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
        guarantee: '0% fees, 24/7 instant settlement'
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

    const factor = Math.pow(10, curr.decimals);
    const amountMinor = Math.round(amount * factor);

    const senderMap = this.balances.get(sender.id) || new Map<string, number>();
    const senderBalanceMinor = senderMap.get(currency) || 0;

    if (senderBalanceMinor < amountMinor) {
      const avail = curr.decimals === 0 ? senderBalanceMinor : (senderBalanceMinor / factor).toFixed(curr.decimals);
      return { success: false, error: `Insufficient ${currency} balance. Available: ${avail} ${currency}, Requested: ${amount} ${currency}.` };
    }

    const recipientMap = this.balances.get(recipient.id) || new Map<string, number>();
    const recipientBalanceMinor = recipientMap.get(currency) || 0;

    // ATOMIC ACID DEBIT & CREDIT
    senderMap.set(currency, senderBalanceMinor - amountMinor);
    recipientMap.set(currency, recipientBalanceMinor + amountMinor);

    this.balances.set(sender.id, senderMap);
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
      recipient_user_id: recipient.id,
      recipient_username: recipient.username,
      recipient_display_name: recipient.display_name,
      recipient_code: recipient.code,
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
        guarantee: '0% member fee, instant settlement'
      },
      created_at: new Date().toISOString()
    };

    this.transactions.set(txId, tx);
    const receipt = this.createReceiptFromTransaction(tx);

    this.logAudit('P2P_TRANSFER', sender.id, `Transferred ${amount} ${currency} to @${recipient.username} (${recipient.code}) (Tx: ${txId})`);

    return { success: true, transaction: tx, receipt };
  }

  // DEPOSIT MARKET PAYOUT (Bridge between Certified-Market Phase 5 and Certified-Pay)
  public depositMarketPayout(params: {
    userId: string;
    projectId: string;
    companyName: string;
    deliverableTitle: string;
    currency: string; // 'USD' or 'CTR'
    amount: number;
  }): { success: boolean; transaction?: Transaction; receipt?: Receipt; error?: string } {
    const { userId, projectId, companyName, deliverableTitle, currency, amount } = params;

    const user = this.users.get(userId);
    if (!user) {
      return { success: false, error: 'User account not found.' };
    }

    const curr = this.currencies.get(currency) || this.currencies.get('USD')!;
    const factor = Math.pow(10, curr.decimals);
    const amountMinor = Math.round(amount * factor);

    const userMap = this.balances.get(userId) || new Map<string, number>();
    const currentMinor = userMap.get(curr.code) || 0;
    userMap.set(curr.code, currentMinor + amountMinor);
    this.balances.set(userId, userMap);

    const txId = `tx_payout_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const tx: Transaction = {
      id: txId,
      type: 'MARKET_PAYOUT',
      status: 'COMPLETED',
      sender_username: 'certified.market',
      sender_display_name: `${companyName} (via Certified-Market)`,
      sender_code: 'CR-MKT01',
      recipient_user_id: user.id,
      recipient_username: user.username,
      recipient_display_name: user.display_name,
      recipient_code: user.code,
      source_currency: curr.code,
      destination_currency: curr.code,
      source_amount: amount,
      destination_amount: amount,
      exchange_rate: 1.0,
      fee_amount: 0.0,
      fee_currency: curr.code,
      memo: `Phase 5 Project Payout: ${deliverableTitle} for ${companyName} (${projectId})`,
      receipt_hash: this.generateReceiptHash(txId, amount, curr.code, 'CR-MKT01', user.code),
      metadata: {
        project_id: projectId,
        company_name: companyName,
        deliverable_title: deliverableTitle
      },
      created_at: new Date().toISOString()
    };

    this.transactions.set(txId, tx);
    const receipt = this.createReceiptFromTransaction(tx);

    this.logAudit('MARKET_PAYOUT_DEPOSITED', userId, `Received payout of ${amount} ${curr.code} for project ${projectId} (Tx: ${txId})`);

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
      `Generated 100-row Opportunity Chain across 9 tables with 100% integrity validation.`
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
}

export const masterDb = new MasterDatabase();
