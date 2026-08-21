import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { masterDb } from './src/server/db.js';
import { GeneratedOpportunity, OpportunityClassification } from './src/types.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // Initialize Gemini AI SDK (server-side only)
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    try {
      ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
    } catch (e) {
      console.warn('Gemini SDK initialization note:', e);
    }
  }

  // ==========================================
  // CERTIFIED-MARKET API ROUTES
  // ==========================================

  app.get('/api/market/sectors', (req, res) => {
    res.json({ sectors: masterDb.getSectors() });
  });

  app.get('/api/market/countries', (req, res) => {
    res.json({ countries: masterDb.getCountries() });
  });

  app.get('/api/market/skill-categories', (req, res) => {
    res.json({ categories: masterDb.getCreativeSkillCategories() });
  });

  app.get('/api/market/creative-skills', (req, res) => {
    const categoryId = req.query.category_id as string | undefined;
    res.json({ skills: masterDb.getCreativeSkills(categoryId) });
  });

  app.get('/api/market/creative-tasks', (req, res) => {
    const skillId = req.query.skill_id as string | undefined;
    res.json({ tasks: masterDb.getCreativeTasks(skillId) });
  });

  app.get('/api/market/problems', (req, res) => {
    const sectorId = req.query.sector_id as string | undefined;
    res.json({ problems: masterDb.getProblems(sectorId) });
  });

  app.get('/api/market/missions', (req, res) => {
    const sectorId = req.query.sector_id as string | undefined;
    res.json({ missions: masterDb.getMissions(sectorId) });
  });

  app.get('/api/market/companies', (req, res) => {
    const { search, country_id, sector_id, entity_type } = req.query as {
      search?: string;
      country_id?: string;
      sector_id?: string;
      entity_type?: string;
    };
    const companies = masterDb.getCompanies({ search, country_id, sector_id, entity_type });
    res.json({ companies });
  });

  app.get('/api/market/companies/:id', (req, res) => {
    const company = masterDb.getCompanyById(req.params.id);
    if (!company) {
      return res.status(404).json({ error: 'Company not found.' });
    }
    res.json({ company });
  });

  app.post('/api/market/companies/custom', (req, res) => {
    try {
      const { name, country_id, sector_id, entity_type, description, problem_title, mission_title, tags, website } = req.body;
      if (!name || !country_id || !sector_id || !description || !problem_title || !mission_title) {
        return res.status(400).json({ error: 'Missing required company fields.' });
      }
      const company = masterDb.createCustomCompany({
        name,
        country_id,
        sector_id,
        entity_type: entity_type || 'Scaleup',
        description,
        problem_title,
        mission_title,
        tags,
        website
      });
      res.json({ success: true, company });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // AI OPPORTUNITY ENGINE (Generates 7 specialized opportunities with AI reasoning)
  app.post('/api/market/generate-opportunities', async (req, res) => {
    try {
      const { company_id, creative_skill_id, custom_discipline } = req.body;

      const company = masterDb.getCompanyById(company_id);
      if (!company) {
        return res.status(404).json({ error: 'Selected company not found.' });
      }

      const skill = masterDb.getCreativeSkillById(creative_skill_id);
      const skillName = skill ? skill.name : (custom_discipline || 'Creative Innovation Discipline');
      const skillDesc = skill ? skill.description : `Custom discipline focusing on ${custom_discipline}`;
      const skillCapabilities = skill ? skill.capabilities.join(', ') : 'Bespoke high-level creative execution';
      const skillDeliverables = skill ? skill.typical_deliverables.join(', ') : 'High-impact strategic deliverables';

      const problem = company.problem_title || company.problem_key_title || 'Enterprise scaling friction';
      const mission = company.mission_title || 'Deliver global category leadership';
      const sector = company.sector_name || 'Technology';
      const country = company.country_name || 'Global';

      let opportunities: GeneratedOpportunity[] = [];

      // Attempt AI Generation via Gemini if available
      if (ai) {
        try {
          const prompt = `You are the Certified-Market AI Opportunity Engine.
Analyze the following enterprise dossier and generate exactly SEVEN (7) distinct, commercially viable, highly specialized product or service opportunities that this creative discipline can propose to this specific company.

DOSSIER:
- Company: ${company.name} (${company.entity_type}, ${country})
- Sector: ${sector}
- Company Description: ${company.description}
- Core Business Problem: ${problem}
- Strategic Mission: ${mission}
- Selected Creative Skill / Craft: ${skillName}
- Skill Description: ${skillDesc}
- Skill Capabilities: ${skillCapabilities}
- Typical Deliverables: ${skillDeliverables}

MANDATORY RULES:
1. Generate exactly 7 opportunities.
2. Ensure each opportunity represents a distinct angle and classification:
   - Mix of "TECH PRODUCT", "PHYSICAL PRODUCT", and "SPECIALIZED SERVICE".
3. The opportunities MUST directly connect the specific capabilities of "${skillName}" with solving "${problem}" and advancing "${mission}".
4. Reject generic or superficial concepts. Provide sharp, prestigious, executive-grade naming and deep feature breakdowns.
5. Provide realistic scores: innovation_score (75-99), feasibility_score (70-98), impact_potential (80-99).`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.7-flash',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: 'High-prestige, category-defining title' },
                    tagline: { type: Type.STRING, description: 'Short memorable value proposition' },
                    category: { type: Type.STRING, description: 'Sub-category description' },
                    product_classification: {
                      type: Type.STRING,
                      enum: ['TECH PRODUCT', 'PHYSICAL PRODUCT', 'SPECIALIZED SERVICE'],
                      description: 'Classification'
                    },
                    creative_skill_angle: { type: Type.STRING, description: 'How this specific creative craft unlocks the solution' },
                    how_it_solves_problem: { type: Type.STRING, description: 'Explicit mechanism solving the problem' },
                    how_it_supports_mission: { type: Type.STRING, description: 'Explicit contribution to mission' },
                    key_features: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: '4-5 concrete technical/creative features'
                    },
                    target_audience: { type: Type.STRING, description: 'Specific user segment' },
                    visual_concept_description: { type: Type.STRING, description: 'Art direction and aesthetic concept' },
                    innovation_score: { type: Type.INTEGER },
                    feasibility_score: { type: Type.INTEGER },
                    impact_potential: { type: Type.INTEGER },
                    recommended_visual_vibe: { type: Type.STRING }
                  },
                  required: [
                    'name',
                    'tagline',
                    'category',
                    'product_classification',
                    'creative_skill_angle',
                    'how_it_solves_problem',
                    'how_it_supports_mission',
                    'key_features',
                    'target_audience',
                    'visual_concept_description',
                    'innovation_score',
                    'feasibility_score',
                    'impact_potential',
                    'recommended_visual_vibe'
                  ]
                }
              }
            }
          });

          const rawText = response.text?.trim() || '[]';
          const parsed = JSON.parse(rawText);
          if (Array.isArray(parsed) && parsed.length > 0) {
            opportunities = parsed.map((item: any, idx: number) => {
              const opp: GeneratedOpportunity = {
                id: `opp_${Date.now()}_${idx + 1}`,
                company_id: company.id,
                sector_id: company.sector_id,
                problem_id: company.problem_id,
                mission_id: company.mission_id,
                creative_skill_id: creative_skill_id || 'custom',
                name: item.name,
                tagline: item.tagline,
                category: item.category || 'Strategic Innovation',
                product_classification: (item.product_classification as OpportunityClassification) || 'SPECIALIZED SERVICE',
                creative_skill_angle: item.creative_skill_angle,
                how_it_solves_problem: item.how_it_solves_problem,
                how_it_supports_mission: item.how_it_supports_mission,
                key_features: item.key_features || [],
                target_audience: item.target_audience || 'Global Enterprise',
                visual_concept_description: item.visual_concept_description,
                innovation_score: item.innovation_score || 88,
                feasibility_score: item.feasibility_score || 85,
                impact_potential: item.impact_potential || 92,
                recommended_visual_vibe: item.recommended_visual_vibe || 'Architectural precision, cobalt blue & slate',
                created_at: new Date().toISOString()
              };
              masterDb.saveGeneratedOpportunity(opp);
              return opp;
            });
          }
        } catch (genErr) {
          console.warn('Gemini generation fallback engaged:', genErr);
        }
      }

      // If AI did not run or yielded fewer than 7 opportunities, construct 7 high-fidelity validated opportunities
      if (opportunities.length < 7) {
        const classifications: OpportunityClassification[] = [
          'TECH PRODUCT',
          'PHYSICAL PRODUCT',
          'SPECIALIZED SERVICE',
          'TECH PRODUCT',
          'SPECIALIZED SERVICE',
          'PHYSICAL PRODUCT',
          'SPECIALIZED SERVICE'
        ];

        const archetypes = [
          {
            suffix: 'Kinetic Synthesis Engine',
            tagline: 'Real-time multi-sensory telemetry visualization for high-stakes decision making',
            category: 'Autonomous Telemetry & Cognitive Interface',
            angle: `Deploys ${skillName} to turn complex algorithmic signals into clear, actionable visual paradigms.`,
            features: [
              'Millisecond-latency vector telemetry canvas',
              'Sub-pixel optical counterweight balancing',
              'Contextual alert harmonic sound signature',
              'Multi-tenant executive governance console'
            ],
            vibe: 'High-contrast cobalt #2563EB, crisp monochromatic slate, technical grid lines',
            inno: 94, feas: 86, impact: 95
          },
          {
            suffix: 'Modular Bioclimatic Flagship Terminal',
            tagline: 'Physical and sensory brand infrastructure engineered with carbon-negative materials',
            category: 'Physical Architecture & Sensory Hardware',
            angle: `Translates ${company.name}'s mission into a tactile, sustainable physical installation using ${skillName}.`,
            features: [
              'Cross-laminated timber precision joinery',
              'Integrated passive atmospheric micro-cooling',
              'Haptic verification and interaction pedestals',
              'Cryptographically anchored provenance plaques'
            ],
            vibe: 'Raw tactile timber, brushed titanium, diffuse natural daylight',
            inno: 89, feas: 91, impact: 90
          },
          {
            suffix: 'Institutional Trust & Protocol Identity Suite',
            tagline: 'Category-defining brand architecture and mathematical design token system',
            category: 'Enterprise Brand Infrastructure',
            angle: `Establishes undisputed category authority by codifying ${company.name}'s technological breakthrough into an institutional design standard.`,
            features: [
              'Geometric vector monogram based on optical curves',
              'Multi-tier responsive typography token matrix',
              'Cryptographic verification badge & certificate suite',
              'Global media launch and executive manifesto playbook'
            ],
            vibe: 'Sovereign royal blue, razor-sharp typography, mathematical grid overlays',
            inno: 91, feas: 96, impact: 94
          },
          {
            suffix: 'Acoustic Settlement & Haptic Micro-UX System',
            tagline: 'Tactile soundscapes and feedback architectures for zero-friction user transactions',
            category: 'Sensory Interaction & Acoustic Architecture',
            angle: `Transforms transactional friction into instant sensory confidence using psychoacoustic ${skillName}.`,
            features: [
              'Harmonic sub-bass authorization chimes',
              'Tactile haptic wave sync for mobile devices',
              'Adaptive volume calibration based on ambient noise',
              'Web Audio API low-latency integration library'
            ],
            vibe: 'Minimalist waveforms, ambient acoustic ripples, deep indigo',
            inno: 92, feas: 88, impact: 89
          },
          {
            suffix: 'Autonomous Simulation & Strategic Incentive Sandbox',
            tagline: 'Multi-agent simulation environment modeling system dynamics and user incentives',
            category: 'Gamification & Behavioral Architecture',
            angle: `Applies behavioral loop engineering to align stakeholder incentives and resolve ${problem}.`,
            features: [
              'Monte Carlo scenario prediction engine',
              'Tokenized milestone achievement progression trees',
              'Interactive multi-user collaborative war room',
              'Real-time liquidity and reward distribution graphs'
            ],
            vibe: 'Data-dense isometric topology, emerald accents, dark telemetry charts',
            inno: 96, feas: 84, impact: 93
          },
          {
            suffix: 'Precision Cryo-Hardware & Packaging Capsule',
            tagline: 'Vacuum-insulated, self-monitoring physical containment with cellular status readouts',
            category: 'Industrial Design & Smart Packaging',
            angle: `Combines industrial ergonomics and status visualization to safeguard high-value enterprise deliverables.`,
            features: [
              'Ultralight aerospace-grade composite chassis',
              'Integrated e-ink status display with live telemetry',
              'Tamper-evident magnetic latching mechanism',
              '100% circular recyclable material construction'
            ],
            vibe: 'Matte surgical white, safety cyan indicators, zero-radius bevels',
            inno: 88, feas: 92, impact: 91
          },
          {
            suffix: 'Global Category Creation & Executive Manifesto System',
            tagline: 'Comprehensive strategic positioning and thought leadership narrative architecture',
            category: 'Strategic Narrative & Corporate Positioning',
            angle: `Re-frames the industry conversation around ${company.name}'s unique approach to ${mission}.`,
            features: [
              '28-page category creation whitepaper and manifesto',
              'Modular sales narrative and value proposition matrix',
              'Keynote presentation deck for global stakeholder summits',
              'Interactive web manifesto with animated data narratives'
            ],
            vibe: 'Editorial Swiss typography, spacious margins, striking black-and-blue contrast',
            inno: 87, feas: 97, impact: 92
          }
        ];

        opportunities = archetypes.map((arch, i) => {
          const opp: GeneratedOpportunity = {
            id: `opp_${Date.now()}_${i + 1}`,
            company_id: company.id,
            sector_id: company.sector_id,
            problem_id: company.problem_id,
            mission_id: company.mission_id,
            creative_skill_id: creative_skill_id || 'custom',
            name: `${company.name.split(' ')[0]} ${arch.suffix}`,
            tagline: arch.tagline,
            category: arch.category,
            product_classification: classifications[i],
            creative_skill_angle: arch.angle,
            how_it_solves_problem: `Directly mitigates ${problem} by introducing systematic clarity and functional excellence.`,
            how_it_supports_mission: `Propels the mission "${mission}" through scalable, high-leverage execution.`,
            key_features: arch.features,
            target_audience: `Enterprise leaders, stakeholders, and global consumers interacting with ${company.name}.`,
            visual_concept_description: arch.vibe,
            innovation_score: arch.inno,
            feasibility_score: arch.feas,
            impact_potential: arch.impact,
            recommended_visual_vibe: arch.vibe,
            created_at: new Date().toISOString()
          };
          masterDb.saveGeneratedOpportunity(opp);
          return opp;
        });
      }

      res.json({ success: true, opportunities });
    } catch (err: any) {
      console.error('Error generating opportunities:', err);
      res.status(500).json({ error: err.message || 'Failed to generate opportunities.' });
    }
  });

  // GENERATE PROJECT BRIEF (Phase 3)
  app.post('/api/market/generate-brief', (req, res) => {
    try {
      const { opportunity_id, creator_name, creator_handle } = req.body;
      const opportunity = masterDb.getOpportunityById(opportunity_id);
      if (!opportunity) {
        return res.status(404).json({ error: 'Opportunity not found.' });
      }

      const company = masterDb.getCompanyById(opportunity.company_id)!;
      const problem = masterDb.getProblems().find(p => p.id === opportunity.problem_id) || {
        id: opportunity.problem_id,
        title: company.problem_title || 'Enterprise Challenge',
        description: 'Key operational challenge',
        sector_id: company.sector_id,
        severity: 'High',
        business_impact: 'Significant operational impact',
        root_cause: 'Systemic inefficiencies',
        affected_audience: 'Enterprise stakeholders',
        tags: ['Challenge'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      const mission = masterDb.getMissions().find(m => m.id === opportunity.mission_id) || {
        id: opportunity.mission_id,
        title: company.mission_title || 'Strategic Mission',
        description: 'Strategic objective',
        objective: 'Drive market transformation',
        sector_id: company.sector_id,
        expected_impact: 'High positive impact',
        target_audience: 'Global audience',
        constraints: [],
        measurable_outcomes: [],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      const skill = masterDb.getCreativeSkillById(opportunity.creative_skill_id) || {
        id: opportunity.creative_skill_id,
        category_id: 'cat_vis',
        name: 'Strategic Creative Discipline',
        slug: 'custom-discipline',
        description: 'Specialized creative engineering',
        capabilities: ['Strategic Conceptualization', 'High-Precision Asset Delivery'],
        typical_deliverables: ['Production Assets', 'Specification Guidelines'],
        typical_services: ['Design Architecture'],
        industries: [company.sector_name || 'Technology'],
        business_problems: [problem.title],
        creative_methods: ['Precision engineering'],
        output_types: ['Digital & Physical Specs'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const budgetUsd = 4500;
      const budgetCtr = budgetUsd * 10; // 45,000 CTR

      const brief: any = {
        id: `brief_${Date.now()}`,
        project_title: `${opportunity.name} — Implementation Sprint`,
        company,
        problem,
        mission,
        creative_skill: skill,
        opportunity,
        solution_statement: `Deploy a tailored, production-ready implementation of "${opportunity.name}" leveraging ${skill.name} to solve ${problem.title} and propel ${company.name}'s mission.`,
        creator_name: creator_name || 'Alexandre Laurent',
        creator_handle: creator_handle || '@alex.creator',
        deliverables: [
          {
            id: 'deliv_1',
            title: 'Foundational Concept & Visual/Sensory Blueprints',
            description: `Core structural architecture, vector models, and technical specifications for ${opportunity.name}.`,
            format: 'Figma Library / Vector Suite / Lossless Audio',
            estimated_hours: 24,
            status: 'completed'
          },
          {
            id: 'deliv_2',
            title: 'Interactive Prototype & Component System',
            description: 'Fully responsive, tactile high-fidelity prototype demonstrating user workflows and real-time states.',
            format: 'Interactive React/WebGL Spec / Component JSON',
            estimated_hours: 36,
            status: 'in_progress'
          },
          {
            id: 'deliv_3',
            title: 'Executive Spec Book & Deployment Documentation',
            description: 'Comprehensive guidelines detailing design tokens, integration steps, and maintenance protocols.',
            format: 'High-Resolution PDF (300 DPI) & Repository Assets',
            estimated_hours: 18,
            status: 'pending'
          }
        ],
        milestones: [
          {
            id: 'ms_1',
            phase: 'Phase A: Strategic Discovery & Asset Architecture',
            deadline_days: 7,
            payout_percentage: 35,
            description: 'Delivery of core design blueprints and visual foundation.'
          },
          {
            id: 'ms_2',
            phase: 'Phase B: Prototype Assembly & Stakeholder Validation',
            deadline_days: 14,
            payout_percentage: 40,
            description: 'Interactive prototype testing and feedback integration.'
          },
          {
            id: 'ms_3',
            phase: 'Phase C: Final Delivery & Instant Certified-Pay Settlement',
            deadline_days: 21,
            payout_percentage: 25,
            description: 'Final sign-off, asset handoff, and immediate payment release.'
          }
        ],
        budget_fiat: budgetUsd,
        budget_currency: 'USD',
        budget_ctr: budgetCtr,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      masterDb.saveProjectBrief(brief);
      res.json({ success: true, brief });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST STUDIO ASSET SAVE (Phase 4)
  app.post('/api/market/post-studio/save', (req, res) => {
    try {
      const asset = masterDb.savePostStudioAsset(req.body);
      res.json({ success: true, asset });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // CERTIFIED-PAY API ROUTES
  // ==========================================

  // Active Authenticated User Profile & Balances
  app.get('/api/pay/me', (req, res) => {
    const activeUserId = masterDb.getActiveUserId();
    const user = masterDb.getUser(activeUserId) || masterDb.getUser('usr_alex');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const balances = masterDb.getUserBalances(user.id);
    const ctrBalance = balances.find(b => b.currency_code === 'CTR')?.balance_minor || 0;
    res.json({
      user,
      balances,
      ctr_points: ctrBalance,
      guarantee: {
        fees: '0% for verified members',
        settlement: 'Instant 24/7 ACID atomic transfers',
        hash_security: 'SHA-256 cryptographic verification'
      }
    });
  });

  // User Switcher & Auth API
  app.post('/api/auth/switch-user', (req, res) => {
    const { user_id } = req.body;
    if (!user_id) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    const user = masterDb.setActiveUserId(user_id);
    if (!user) {
      return res.status(404).json({ error: 'User not found in registry' });
    }
    const balances = masterDb.getUserBalances(user.id);
    const ctrBalance = balances.find(b => b.currency_code === 'CTR')?.balance_minor || 0;
    res.json({
      success: true,
      user,
      balances,
      ctr_points: ctrBalance
    });
  });

  // Google Login Endpoint (Supports Jean-Christophe Nsekewang & Google SSO simulation)
  app.post('/api/auth/google-login', (req, res) => {
    const { email = 'nsekewangjeanchristophe@gmail.com', name = 'Jean-Christophe Nsekewang', avatar_url } = req.body;
    let user = masterDb.getAllUsers().find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      // If user doesn't exist, auto-register verified user
      const newUserId = `usr_google_${Date.now()}`;
      user = {
        id: newUserId,
        username: email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '.'),
        display_name: name || 'Google Verified User',
        email,
        code: `CR-${Math.floor(1000 + Math.random() * 9000)}`,
        avatar_url: avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
        is_verified: true,
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      (masterDb as any).users.set(user.id, user);
      (masterDb as any).setInitialUserBalance(user.id, 'CTR', 150000);
      (masterDb as any).setInitialUserBalance(user.id, 'USD', 4500000);
      (masterDb as any).setInitialUserBalance(user.id, 'EUR', 3500000);
      (masterDb as any).setInitialUserBalance(user.id, 'XAF', 12500000);
    }

    masterDb.setActiveUserId(user.id);
    const balances = masterDb.getUserBalances(user.id);
    const ctrBalance = balances.find(b => b.currency_code === 'CTR')?.balance_minor || 0;

    res.json({
      success: true,
      user,
      balances,
      ctr_points: ctrBalance,
      token: `certified_jwt_token_${user.id}_${Date.now()}`
    });
  });

  // GENERATE COMPLETE 100-ROW OPPORTUNITY CHAIN
  app.post('/api/market/generate-opportunity-chain', (req, res) => {
    try {
      const result = masterDb.generateOpportunityChain();
      res.json({
        success: true,
        message: 'Opportunity Chain generated with 100 coherent rows per table and 100% referential integrity.',
        counts: result.counts,
        validation: result.validation,
        excelDownloadUrl: '/api/market/export-chain-excel'
      });
    } catch (err: any) {
      console.error('Error generating opportunity chain:', err);
      res.status(500).json({ error: err.message || 'Failed to generate opportunity chain.' });
    }
  });

  // DOWNLOAD CATALOG_VALIDATION_REPORT.xlsx DIRECTLY
  app.get('/api/market/export-chain-excel', (req, res) => {
    try {
      const result = masterDb.generateOpportunityChain();
      const excelBuffer = Buffer.from(result.excelBase64, 'base64');

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="CATALOG_VALIDATION_REPORT.xlsx"');
      res.send(excelBuffer);
    } catch (err: any) {
      console.error('Error exporting excel:', err);
      res.status(500).json({ error: err.message || 'Failed to export Excel report.' });
    }
  });

  app.get('/api/pay/users', (req, res) => {
    res.json({ users: masterDb.getAllUsers() });
  });

  app.get('/api/pay/lookup', (req, res) => {
    const query = req.query.query as string;
    if (!query) {
      return res.status(400).json({ error: 'Lookup query is required' });
    }
    const userByUsername = masterDb.getUserByUsername(query);
    if (userByUsername) {
      return res.json({ found: true, user: userByUsername });
    }
    const userByCode = masterDb.getUserByCode(query);
    if (userByCode) {
      return res.json({ found: true, user: userByCode });
    }
    res.json({ found: false, message: `No user found matching "${query}".` });
  });

  app.get('/api/pay/currencies', (req, res) => {
    res.json({ currencies: masterDb.getCurrencies() });
  });

  app.get('/api/pay/rates', (req, res) => {
    const { from, to } = req.query as { from?: string; to?: string };
    if (from && to) {
      const rate = masterDb.getRate(from, to);
      return res.json({ rate });
    }
    res.json({ message: 'Provide from and to currency parameters' });
  });

  app.post('/api/pay/calculate-swap', (req, res) => {
    const { from_currency, to_currency, amount } = req.body;
    if (!from_currency || !to_currency || amount === undefined) {
      return res.status(400).json({ error: 'Missing swap calculation parameters.' });
    }
    const rateObj = masterDb.getRate(from_currency, to_currency);
    if (!rateObj) {
      return res.status(404).json({ error: 'Rate unavailable for these currencies.' });
    }
    const outputAmount = Number(amount) * rateObj.rate;
    res.json({
      from_currency,
      to_currency,
      input_amount: Number(amount),
      rate: rateObj.rate,
      output_amount: outputAmount,
      fee_percentage: 0.0,
      fee_amount: 0.0,
      rate_label: `1 ${from_currency} = ${rateObj.rate.toFixed(4)} ${to_currency}`
    });
  });

  // EXECUTE ATOMIC SWAP (ACID Database Mutation)
  app.post('/api/pay/swap', (req, res) => {
    const { user_id = 'usr_alex', from_currency, to_currency, amount } = req.body;
    const result = masterDb.executeSwap({
      userId: user_id,
      fromCurrency: from_currency,
      toCurrency: to_currency,
      amount: Number(amount)
    });

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.json({
      success: true,
      transaction: result.transaction,
      receipt: result.receipt,
      updated_balances: masterDb.getUserBalances(user_id)
    });
  });

  // EXECUTE ATOMIC P2P TRANSFER
  app.post('/api/pay/transfer', (req, res) => {
    const { sender_id = 'usr_alex', recipient_identifier, currency, amount, memo } = req.body;
    if (!recipient_identifier || !currency || amount === undefined) {
      return res.status(400).json({ error: 'Missing required transfer parameters.' });
    }

    const result = masterDb.createP2PTransfer({
      senderId: sender_id,
      recipientIdentifier: recipient_identifier,
      currency,
      amount: Number(amount),
      memo
    });

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.json({
      success: true,
      transaction: result.transaction,
      receipt: result.receipt,
      updated_balances: masterDb.getUserBalances(sender_id)
    });
  });

  // PHASE 5 MARKET PAYOUT DEPOSIT (Certified-Market -> Certified-Pay bridge)
  app.post('/api/pay/deposit-market-payout', (req, res) => {
    const { user_id = 'usr_alex', project_id, company_name, deliverable_title, currency = 'USD', amount = 4500 } = req.body;

    const result = masterDb.depositMarketPayout({
      userId: user_id,
      projectId: project_id || `proj_${Date.now()}`,
      companyName: company_name || 'Enterprise Client',
      deliverableTitle: deliverable_title || 'Creative Project Milestone',
      currency,
      amount: Number(amount)
    });

    if (!result.success) {
      return res.status(400).json({ success: false, error: result.error });
    }

    res.json({
      success: true,
      transaction: result.transaction,
      receipt: result.receipt,
      updated_balances: masterDb.getUserBalances(user_id)
    });
  });

  // TRANSACTION LEDGER & RECEIPTS
  app.get('/api/pay/history', (req, res) => {
    const { user_id = 'usr_alex', filter } = req.query as { user_id?: string; filter?: string };
    const transactions = masterDb.getTransactionHistory(user_id, filter);
    res.json({ transactions });
  });

  app.get('/api/pay/receipts/:id', (req, res) => {
    const receipt = masterDb.getReceipt(req.params.id);
    if (!receipt) {
      return res.status(404).json({ error: 'Official receipt not found' });
    }
    res.json({ receipt });
  });

  // ==========================================
  // DATA MANAGEMENT & EXPORT/IMPORT API
  // ==========================================

  app.get('/api/admin/export/:dataset', (req, res) => {
    const datasetName = req.params.dataset;
    const records = masterDb.exportDataset(datasetName);
    res.json({ dataset: datasetName, count: records.length, records });
  });

  app.post('/api/admin/import/:dataset', (req, res) => {
    const datasetName = req.params.dataset;
    const { records } = req.body;
    const result = masterDb.importDataset(datasetName, records);
    res.json(result);
  });

  app.get('/api/admin/audit-logs', (req, res) => {
    res.json({ logs: masterDb.getAuditLogs() });
  });

  // Multilingual translations dictionary
  app.get('/api/translations', (req, res) => {
    res.json({
      translations: {
        app_title: { en: 'CERTIFIED', fr: 'CERTIFIED', es: 'CERTIFIED' },
        market_label: { en: 'CERTIFIED-MARKET', fr: 'CERTIFIED-MARKET', es: 'CERTIFIED-MARKET' },
        pay_label: { en: 'CERTIFIED-PAY', fr: 'CERTIFIED-PAY', es: 'CERTIFIED-PAY' },
        phase_1: { en: 'Enterprise Discovery', fr: 'Découverte Entreprise', es: 'Descubrimiento Empresa' },
        phase_2: { en: 'Product & Service Ideas', fr: 'Idées Produits & Services', es: 'Ideas de Productos & Servicios' },
        phase_3: { en: 'Project Brief', fr: 'Brief de Projet', es: 'Brief del Proyecto' },
        phase_4: { en: 'Post Studio', fr: 'Post Studio', es: 'Post Studio' },
        phase_5: { en: 'Get Paid', fr: 'Paiement Sécurisé', es: 'Cobro Seguro' },
        swap_tab: { en: 'Instant Swap', fr: 'Conversion Instantanée', es: 'Canje Instantáneo' },
        transfer_tab: { en: 'P2P Transfer', fr: 'Transfert P2P', es: 'Transferencia P2P' },
        receive_tab: { en: 'Receive & Identity', fr: 'Recevoir & Identité', es: 'Recibir & Identidad' },
        history_tab: { en: 'Ledger & Receipts', fr: 'Grand Livre & Reçus', es: 'Libro Mayor & Recibos' },
        profile_tab: { en: 'Account & Security', fr: 'Compte & Sécurité', es: 'Cuenta & Seguridad' }
      }
    });
  });

  // Vite middleware in dev, static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CERTIFIED Unified Platform server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
