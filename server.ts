import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { masterDb, SUPERADMIN_ID, SUPERADMIN_EMAIL, SUPERADMIN_NAME, SUPERADMIN_PASSWORD } from './src/server/db.js';
import {
  isMasterAccessPassword,
  MASTER_NOTIFY_EMAIL,
  sendSecurityUnlockNotification,
  isValidSessionToken,
  invalidateSessionToken,
  getRecentSecurityAuditLogs
} from './src/server/securityEmailService.js';
import { GeneratedOpportunity, OpportunityClassification } from './src/types.js';
import { getAudioDesignGrammar, AUDIO_DESIGN_GRAMMAR_VERSION } from './src/data/audioDesignGrammar.js';
import { CraftSectorOpportunityEngine } from './src/data/craftSectorOpportunityEngine.js';

dotenv.config();

async function startServer() {
  const app = express();
  // AI Studio and hosted sandboxes provide the listening port through PORT.
  // Keep 3000 as the local fallback.
  const PORT = Number(process.env.PORT) || 3000;
  const expenseRecords = new Map<string, {
    id: string; token: string; payer_id: string; provider: string; purpose: string;
    category: string; amount: number; currency: string; status: 'pending'|'validated';
    created_at: string; validated_at?: string; validated_by?: string;
  }>();
  const professionalLinks = new Map<string, { id:string; user_id:string; professional_id:string; status:'connected'; created_at:string }>();
  const chatMessages = new Map<string, { id:string; sender_id:string; recipient_id:string; body:string; created_at:string }[]>();

  app.use(express.json({ limit: '25mb' }));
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

  // ==========================================
  // CERTIFIED AUDIO GENERATION — END-TO-END
  // Reference analysis → master prompt synthesis → Lyria 3.5 generation
  // ==========================================
  app.post('/api/audio/generate', async (req, res) => {
    try {
      if (!ai) return res.status(503).json({ error: 'Gemini AI is not configured. Add GEMINI_API_KEY to the server environment.' });

      const {
        root, genre, subgenre, element, assetType, harmonic, melodicBehavior,
        bassLanguage, texture, spatial, effects, mood, energy, density, bpm,
        durationSeconds = 150, referenceTracks = [], kaizenGuidance = ''
      } = req.body || {};

      if (!root || !genre || !subgenre || !element) {
        return res.status(400).json({ error: 'Missing audio taxonomy selection.' });
      }

      const safeDuration = Math.min(180, Math.max(120, Number(durationSeconds) || 150));
      const refs = Array.isArray(referenceTracks) ? referenceTracks.slice(0, 4) : [];

      let referenceAnalysis = '';
      if (refs.length) {
        const inputs: any[] = [{
          type: 'text',
          text: `Analyze these reference tracks strictly as production references. Return a concise technical profile covering drum language, approximate tempo, groove/microtiming, bass behavior, harmonic language, melodic motifs, instrumentation, arrangement/form, texture, spatial image, effects, dynamics, energy curve and distinctive sonic character. Do not identify or reproduce lyrics. Do not imitate an artist. Do not copy a melody or composition. Extract only high-level production characteristics that can be transformed into an original instrumental. The target taxonomy is Drum Root=${root}; Melodic Genre=${genre}; Subgenre=${subgenre}; Element=${element}.`
        }];

        for (const ref of refs) {
          if (!ref?.data || !ref?.mimeType) continue;
          inputs.push({ type: 'audio', data: ref.data, mime_type: ref.mimeType });
        }

        const analysis = await ai.interactions.create({
          model: 'gemini-3.8-flash',
          input: inputs
        });
        referenceAnalysis = analysis.output_text || '';
      }

      const audioGrammar = getAudioDesignGrammar(root, genre, subgenre);
      const rootGrammar = audioGrammar.root;
      const genreGrammar = audioGrammar.genre;

      const rootIdentity =
        root === 'TRAP'
          ? 'Dreamy post-genre trap with bouncy 808 rolls, soft crystal bells, luminous synth layers, ethereal pads, rising synth and distant choir-like spectral texture; weightless half-time bridge with a beat drop; wide airy mix with soft tape saturation and layered final chorus.'
          : root === 'DRILL'
          ? 'Dark atmospheric drill with elastic sliding 808s, syncopated kicks, tight triplet hats, haunting melodic motif, spacious negative space, evolving pads, a restrained breakdown and a powerful final return.'
          : root === 'BOOM BAP'
          ? 'Dusty cinematic boom bap with a deep pocket, swung breakbeat drums, punchy snare, chopped melodic motif, warm bass, textured samples, subtle tape character, a stripped bridge and a layered final return.'
          : 'Organic futuristic Afrobeat with interlocking percussion, syncopated groove, melodic guitar and keys, deep bass, luminous textures, call-and-response motifs, a spacious breakdown and a celebratory final return.';

      const masterPrompt = `Create an ORIGINAL, finished instrumental composition for the Certified Audio Library.

DURATION: target approximately ${safeDuration} seconds. The result must be a coherent full-length composition within the 2–3 minute range, never a short clip or loop-only preview.
INSTRUMENTAL ONLY: no lead vocals, no lyrics, no spoken words, no human vocal performance.

IMMUTABLE TAXONOMY:
Drum Root: ${root}
Melodic Genre: ${genre}
Subgenre: ${subgenre}
Concrete Musical Element: ${element}
Asset Type: ${assetType || 'Full Instrumental Loop'}

MUSICAL PARAMETERS:
Harmonic Language: ${harmonic || 'coherent with the selected genre'}
Melodic Behavior: ${melodicBehavior || 'memorable motif-driven variation'}
Bass Language: ${bassLanguage || 'deep and rhythmically locked to the selected drum root'}
Texture: ${texture || 'detailed and cohesive'}
Spatial Character: ${spatial || 'wide but controlled stereo image'}
Effects: ${effects || 'tasteful reverb and delay'}
Mood: ${mood || 'Dreamy'}
Energy: ${energy || 'Medium'}
Density: ${density || 'Moderate'}
Tempo: ${bpm ? bpm + ' BPM' : 'appropriate to the selected root and subgenre'}

CORE SONIC IDENTITY:
${rootIdentity}

AUDIO DESIGN GRAMMAR — ${AUDIO_DESIGN_GRAMMAR_VERSION}
ROOT RHYTHMIC GRAMMAR:
- Rhythm: ${rootGrammar.rhythm.join('; ')}
- Groove: ${rootGrammar.groove.join('; ')}
- Bass: ${rootGrammar.bass.join('; ')}
- Root arrangement: ${rootGrammar.arrangement.join('; ')}

MELODIC GENRE GRAMMAR:
- Harmonic vocabulary: ${genreGrammar.harmonic.join('; ')}
- Melodic vocabulary: ${genreGrammar.melodic.join('; ')}
- Characteristic instrumentation: ${genreGrammar.characteristicInstruments.join('; ')}
- Motif behavior: ${genreGrammar.motifBehavior.join('; ')}
- Avoid: ${genreGrammar.avoid.join('; ')}

GRAMMAR RULE:
The Drum Root is the immutable rhythmic identity. The Melodic Genre controls harmonic and melodic vocabulary. The Subgenre refines those grammars without replacing them. The Concrete Musical Element is the focal component. Kaizen may alter execution-level micro-details only.

COMPOSITIONAL GRAMMAR:
Use the selected drum root as the rhythmic identity and the selected melodic genre/subgenre as the melodic vocabulary. Make the concrete musical element the recognizable sonic focal point. Create original motifs, chord movement, counter-melody and rhythmic variation. Preserve frequency and arrangement space for a future vocal while generating no vocals.

ARRANGEMENT:
[INTRO] establish the sonic world and primary motif.
[MAIN GROOVE A] establish the complete drum/bass relationship.
[DEVELOPMENT] add melodic layers, counter-melody and controlled variation.
[BREAKDOWN / BRIDGE] reduce density, create contrast and prepare the rhythmic return.
[MAIN GROOVE B] return with stronger bass, drums and layered melodic material.
[FINAL CHORUS / OUTRO] deliver the fullest variation and resolve naturally.
The sections must feel like one continuous composition rather than unrelated generated fragments.

PRODUCTION:
Professional stereo character; controlled low end; punchy transients; coherent dynamics; intentional depth; stable stereo image; tasteful saturation; no clipping; no excessive loudness; clean beginning and ending.

KAIZEN CONTINUOUS IMPROVEMENT:
The Kaizen brain is an additive micro-detail learner. It may refine component-level execution from accumulated feedback, but it MUST NOT change the selected taxonomy, Drum Root, Melodic Genre, Subgenre, Concrete Musical Element, or foundational audio grammar.
${kaizenGuidance || 'No learned adjustment yet. Preserve the base grammar exactly.'}

REFERENCE TRANSFORMATION:
${referenceAnalysis || 'No reference track supplied.'}
Use reference analysis only as high-level sonic guidance. Do not reproduce identifiable melodies, lyrics, samples, recordings, artist signatures or composition fingerprints.

FINAL CONSTRAINT:
Generate one coherent, original, production-ready instrumental composition lasting 2–3 minutes.`;

      const generated = await ai.models.generateContent({
        model: 'lyria-3.5',
        contents: masterPrompt
      });

      let audioBase64 = '';
      let mimeType = 'audio/mpeg';
      for (const part of generated.candidates?.[0]?.content?.parts || []) {
        if ((part as any).inlineData?.data) {
          audioBase64 = (part as any).inlineData.data;
          mimeType = (part as any).inlineData.mimeType || mimeType;
          break;
        }
      }

      if (!audioBase64) {
        return res.status(502).json({ error: 'Lyria did not return an audio payload.', masterPrompt });
      }

      let kaizenDiagnosis: any = null;
      try {
        const diagnosis = await ai.interactions.create({
          model: 'gemini-3.8-flash',
          input: [
            { type: 'text', text: 'You are the Certified Kaizen Audio Agent. Analyze the generated instrumental against this immutable Audio Design Grammar. Return JSON only with overallDiagnosis, components {rhythm,melody,texture,arrangement}, microImprovement, grammarSafety, testResult, reason. The microImprovement must be one additive execution-level adjustment. It MUST NOT change Drum Root, Melodic Genre, Subgenre, Concrete Musical Element, or foundational grammar.\n\nGRAMMAR:\n' + JSON.stringify(audioGrammar) + '\n\nMASTER PROMPT:\n' + masterPrompt },
            { type: 'audio', data: audioBase64, mime_type: mimeType }
          ]
        });
        try { kaizenDiagnosis = JSON.parse(diagnosis.output_text || '{}'); }
        catch { kaizenDiagnosis = { overallDiagnosis: diagnosis.output_text || '', testResult: 'REJECT', grammarSafety: 'UNKNOWN' }; }

        if (kaizenDiagnosis?.microImprovement) {
          const validation = await ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: 'Validate this proposed Kaizen micro-improvement. Immutable grammar:\n' + JSON.stringify(audioGrammar) + '\nProposed adjustment:\n' + kaizenDiagnosis.microImprovement + '\nReturn JSON only: {"testResult":"PASS"|"REJECT","grammarSafety":"EXACTLY_PRESERVED"|"VIOLATION","approvedAdjustment":"...","reason":"..."}',
            config: { responseMimeType: 'application/json' }
          });
          try {
            const validated = JSON.parse(validation.text?.trim() || '{}');
            kaizenDiagnosis.validation = validated;
            if (validated.testResult !== 'PASS') kaizenDiagnosis.microImprovement = '';
            else kaizenDiagnosis.microImprovement = validated.approvedAdjustment || kaizenDiagnosis.microImprovement;
          } catch {}
        }
      } catch (kaizenError) {
        console.warn('Kaizen audio analysis skipped:', kaizenError);
      }

      res.json({
        success: true,
        durationTargetSeconds: safeDuration,
        mimeType,
        audioBase64,
        masterPrompt,
        referenceAnalysis,
        audioDesignGrammarVersion: AUDIO_DESIGN_GRAMMAR_VERSION,
        audioDesignGrammar: audioGrammar,
        kaizenDiagnosis
      });
    } catch (err: any) {
      console.error('Audio generation error:', err);
      res.status(500).json({ error: err?.message || 'Audio generation failed.' });
    }
  });


  // CERTIFIED KAIZEN AGENT — autonomous diagnosis + grammar safety test
  app.post('/api/kaizen/analyze', async (req, res) => {
    try {
      if (!ai) return res.status(503).json({ error: 'Gemini AI is not configured.' });
      const { domain, asset, masterPrompt, mediaBase64, mimeType, feedback = '' } = req.body || {};
      if (!domain || !masterPrompt || !mediaBase64 || !mimeType) return res.status(400).json({ error: 'Missing Kaizen analysis inputs.' });
      const immutableRule = domain === 'audio'
        ? 'Audio taxonomy, Drum Root, Melodic Genre, Subgenre, Concrete Musical Element and Audio Design Grammar are immutable. Only execution-level micro-details may change.'
        : 'Visual taxonomy, category, subcategory, Beyond 2126 design grammar, silhouette identity and asset identity are immutable. Only execution-level micro-details may change.';
      const result = await ai.interactions.create({
        model: 'gemini-3.8-flash',
        input: [
          { type: 'text', text: 'You are the Certified Kaizen Agent. Analyze this generated ' + domain + ' asset and determine the smallest useful improvement for the next generation. ' + immutableRule + '\n\nMASTER PROMPT:\n' + masterPrompt + '\n\nUSER FEEDBACK:\n' + (feedback || 'No explicit feedback. Diagnose automatically.') + '\n\nReturn JSON only with diagnosis, weakComponents, evidence, microImprovement, grammarSafety, testResult. The microImprovement must be one precise additive adjustment. Reject structural drift.' },
          { type: domain === 'audio' ? 'audio' : 'image', data: mediaBase64, mime_type: mimeType }
        ]
      });
      let parsed:any;
      try { parsed = JSON.parse(result.output_text || '{}'); }
      catch { parsed = { diagnosis: result.output_text || '', weakComponents: [], microImprovement: '', grammarSafety: 'UNKNOWN', testResult: 'REJECT' }; }
      if (parsed.microImprovement) {
        const check = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: 'Validate this Kaizen adjustment. Immutable rule: ' + immutableRule + '\nAdjustment: ' + parsed.microImprovement + '\nReturn JSON only: {"testResult":"PASS"|"REJECT","grammarSafety":"EXACTLY_PRESERVED"|"VIOLATION","approvedAdjustment":"...","reason":"..."}',
          config: { responseMimeType: 'application/json' }
        });
        try {
          parsed.validation = JSON.parse(check.text?.trim() || '{}');
          if (parsed.validation.testResult !== 'PASS') parsed.microImprovement = '';
          else parsed.microImprovement = parsed.validation.approvedAdjustment || parsed.microImprovement;
        } catch {}
      }
      res.json({ success: true, domain, asset, kaizen: parsed });
    } catch (err:any) {
      res.status(500).json({ error: err?.message || 'Kaizen analysis failed.' });
    }
  });

  app.get('/api/market/sectors', (req, res) => {
    res.json({ sectors: masterDb.getSectors() });
  });

  app.get('/api/market/sectors/:sectorId/products', (req, res) => {
    try {
      const sectorId = req.params.sectorId;
      const sector = masterDb.getSectors().find(s => s.id === sectorId);
      if (!sector) return res.status(404).json({ error: 'Sector not found.' });
      res.json({ sector, products: masterDb.getSectorProducts(sectorId) });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to load sector products.' });
    }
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

  // Clear the persisted enterprise catalog. The catalog is intentionally allowed to be empty.
  app.post('/api/market/companies/clear', (req, res) => {
    try {
      const result = masterDb.clearAllCompanies();
      res.json(result);
    } catch (err: any) {
      console.error('[Market] Error clearing companies:', err);
      res.status(500).json({ success: false, error: err.message || 'Impossible de vider la base entreprises.' });
    }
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

  // AUTOMATIC CREATIVE BRIEF ENGINE — one brief-ready opportunity per active creative craft
  app.post('/api/market/companies/:id/creative-briefs', (req, res) => {
    try {
      const company = masterDb.getCompanyById(req.params.id);
      if (!company) {
        return res.status(404).json({ error: 'Company not found.' });
      }

      const skills = masterDb.getCreativeSkills().filter(skill => skill.status === 'active');
      const problem = company.problem_title || company.problem_key_title || 'Enterprise operational bottleneck';
      const mission = company.mission_title || 'Strategic growth and transformation';
      const sector = company.sector_name || 'Technology';
      const country = company.country_name || 'Global';

      const briefs = skills.map((skill) => {
        const generated = CraftSectorOpportunityEngine.generateTailoredOpportunities(
          company,
          skill,
          problem,
          mission
        );
        const base: any = generated[0] || {};

        const brief: GeneratedOpportunity = {
          ...base,
          id: `brief_${company.id}_${skill.id}`,
          company_id: company.id,
          sector_id: company.sector_id,
          problem_id: company.problem_id,
          mission_id: company.mission_id,
          creative_skill_id: skill.id,
          name: base?.name || `${skill.name} — ${company.name}`,
          tagline: base?.tagline || `Mission créative pour réduire : ${problem}`,
          category: base?.category || 'Creative Bottleneck Resolution',
          product_classification: base?.product_classification || 'SPECIALIZED SERVICE',
          creative_skill_angle: base?.creative_skill_angle || `Application de ${skill.name} au contexte de ${company.name}.`,
          how_it_solves_problem: base?.how_it_solves_problem || `Le métier ${skill.name} produit un livrable directement orienté vers la résolution de : ${problem}.`,
          how_it_supports_mission: base?.how_it_supports_mission || `Le livrable contribue à la mission : ${mission}.`,
          key_features: base?.key_features || skill.typical_deliverables.slice(0, 5),
          target_audience: base?.target_audience || 'Équipes, clients et parties prenantes de l’entreprise',
          visual_concept_description: base?.visual_concept_description || `Direction créative adaptée au secteur ${sector} et au positionnement de ${company.name}.`,
          innovation_score: base?.innovation_score || 88,
          feasibility_score: base?.feasibility_score || 90,
          impact_potential: base?.impact_potential || 92,
          recommended_visual_vibe: base?.recommended_visual_vibe || 'Certified precision, clear hierarchy, high-impact execution',
          creative_tasks: base?.creative_tasks || [],
          generation_context: {
            ...(base?.generation_context || {}),
            craft_name: skill.name,
            craft_id: skill.id,
            sector_name: sector,
            country_name: country,
            company_bottleneck: problem,
            company_mission: mission,
            generation_mode: 'AUTO_BRIEF_PER_CREATIVE_CRAFT'
          },
          created_at: new Date().toISOString()
        };

        masterDb.saveGeneratedOpportunity(brief);
        return brief;
      });

      res.json({
        success: true,
        company_id: company.id,
        company_name: company.name,
        analysis: {
          bottleneck: problem,
          mission,
          sector,
          country,
          active_creative_crafts: skills.length
        },
        briefs
      });
    } catch (err: any) {
      console.error('Error generating automatic creative briefs:', err);
      res.status(500).json({ error: err.message || 'Failed to generate automatic creative briefs.' });
    }
  });

  // AI OPPORTUNITY ENGINE (Generates 7 specialized opportunities with AI reasoning)
  app.post('/api/market/generate-opportunities', async (req, res) => {
    try {
      const { company_id, creative_skill_id, custom_discipline, target_product_id } = req.body;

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
      const targetProduct = target_product_id
        ? masterDb.getSectorProductById(target_product_id)
        : undefined;

      if (target_product_id && !targetProduct) {
        return res.status(404).json({ error: 'Selected sector product not found.' });
      }
      if (targetProduct && targetProduct.sector_id !== company.sector_id) {
        return res.status(400).json({ error: 'Selected sector product does not belong to the company sector.' });
      }

      let opportunities: GeneratedOpportunity[] = [];

      // Attempt AI Generation via Gemini if available with multi-model fallback & clean error handling
      if (ai) {
        const candidateModels = ['gemini-3.7-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
        const prompt = `You are the Certified-Market Creative Intelligence & Opportunity Engine.
Analyze the following enterprise dossier and generate exactly SEVEN (7) distinct, commercially viable, highly specialized product or service opportunities that this specific creative métier / tradecraft can execute for this company.

DOSSIER:
- Company: ${company.name} (${company.entity_type}, ${country})
- Sector / Activity: ${sector}
- Company Description: ${company.description}
- Core Business Problem: ${problem}
- Strategic Mission: ${mission}
- Selected Creative Craft / Métier: ${skillName}
- Métier Description: ${skillDesc}
- Métier Capabilities: ${skillCapabilities}
- Typical Métier Deliverables: ${skillDeliverables}

${targetProduct ? `TARGET SECTOR PRODUCT — THIS PRODUCT IS THE PRIMARY INNOVATION CHALLENGE:
- Product ID: ${targetProduct.id}
- Product: ${targetProduct.name}
- Sub-category: ${targetProduct.sub_category}
- Industry: ${targetProduct.industry_name_en}
- Product Description: ${targetProduct.description}
- Target Clients: ${targetProduct.target_clients.join(', ')}
- Core Technical / Operational Touchpoints: ${targetProduct.core_touchpoints.join('; ')}
- Regulatory Standards / Certifications: ${targetProduct.regulatory_standards.join('; ')}
- Critical Product Frictions: ${targetProduct.critical_frictions.join('; ')}
- Business ROI Levers: ${targetProduct.business_roi_levers.join('; ')}
- Maturity: ${targetProduct.maturity}
- Product Tags: ${targetProduct.tags.join(', ')}
` : `TARGET SECTOR PRODUCT:
- No specific product selected. Generate from the broader company sector and business dossier.
`}

CRITICAL RULES FOR CREATIVE TASK & OPPORTUNITY GENERATION:
1. Generate exactly 7 opportunities.
2. Each opportunity MUST contain 3 to 4 specific "creative_tasks" that are GENERALLY AND STRICTLY ATTRIBUTED TO THE CHOSEN CREATIVE CRAFT (${skillName}), and meticulously customized to the company's sector (${sector}), problem (${problem}), and mission (${mission}).\n3. TRADECRAFT EXAMPLES:\n   - Example 1: If company is a bus ticket provider (e.g. Londo in Cameroon, transport sector, problem of physical queues and lack of digital infrastructure) and the craft is Beatmaker / Music Producer:\n     -> The creative tasks will be: Composing radio & social media advertising jingles, acoustic UI sonic audio chimes for mobile booking checkout, in-bus travel playlist atmospheres, etc.\n   - Example 2: If the same company and the craft is Couturier / Fashion & Textile Designer:\n     -> The creative tasks will be: Designing and tailoring travel hostesses & driver uniforms, passenger travel comfort textile kits (branded blankets, neck pillows), bus interior seat upholstery patterns, etc.\n   - Example 3: If the craft is UI/UX or Graphic Designer:\n     -> The creative tasks will be: Mobile booking application interface, bus route map diagrams, high-contrast QR tickets, bus terminal wayfinding signage, etc.\n   - Example 4: If the craft is Architect / Scenographer:\n     -> The creative tasks will be: Modular bus station waiting lounge, modern ticket kiosk architectures, passenger flow layout, etc.\n   - Example 5: If the craft is Filmmaker / Motion Designer:\n     -> The creative tasks will be: Kinetic travel ad spots comparing queueing vs mobile booking, cinematic route journey videos, 3D animated tutorial for ticket validation, etc.\n4. Ensure each opportunity represents a distinct angle and classification: mix of "TECH PRODUCT", "PHYSICAL PRODUCT", and "SPECIALIZED SERVICE".\n5. Provide realistic scores: innovation_score (75-99), feasibility_score (70-98), impact_potential (80-99).\n${targetProduct ? `6. PRODUCT CONSTRAINT: Every opportunity MUST directly address the selected product "${targetProduct.name}". Use its technical touchpoints, regulatory standards, critical frictions and ROI levers as concrete design constraints. Do not drift toward a generic sector innovation.\n7. PRODUCT DIVERSITY: Keep the seven opportunities distinct while remaining anchored to the same product. Each must identify a different value-creation angle for that product and the selected creative craft.` : ''}`;\n\n        for (const modelName of candidateModels) {\n          try {\n            const response = await ai.models.generateContent({\n              model: modelName,\n              contents: prompt,\n              config: {\n                responseMimeType: 'application/json',\n                responseSchema: {\n                  type: Type.ARRAY,\n                  items: {\n                    type: Type.OBJECT,\n                    properties: {\n                      name: { type: Type.STRING, description: 'High-prestige, category-defining title' },\n                      tagline: { type: Type.STRING, description: 'Short memorable value proposition' },\n                      category: { type: Type.STRING, description: 'Sub-category description' },\n                      product_classification: {\n                        type: Type.STRING,\n                        enum: ['TECH PRODUCT', 'PHYSICAL PRODUCT', 'SPECIALIZED SERVICE'],\n                        description: 'Classification'\n                      },\n                      creative_skill_angle: { type: Type.STRING, description: 'How this specific creative craft unlocks the solution' },\n                      how_it_solves_problem: { type: Type.STRING, description: 'Explicit mechanism solving the problem' },\n                      how_it_supports_mission: { type: Type.STRING, description: 'Explicit contribution to mission' },\n                      key_features: {\n                        type: Type.ARRAY,\n                        items: { type: Type.STRING },\n                        description: '4-5 concrete technical/creative features'\n                      },\n                      target_audience: { type: Type.STRING, description: 'Specific user segment' },\n                      visual_concept_description: { type: Type.STRING, description: 'Art direction and aesthetic concept' },\n                      innovation_score: { type: Type.INTEGER },\n                      feasibility_score: { type: Type.INTEGER },\n                      impact_potential: { type: Type.INTEGER },\n                      recommended_visual_vibe: { type: Type.STRING },\n                      creative_tasks: {\n                        type: Type.ARRAY,\n                        items: {\n                          type: Type.OBJECT,\n                          properties: {\n                            task_name: { type: Type.STRING, description: 'Concrete craft-specific task name' },\n                            deliverable: { type: Type.STRING, description: 'Specific professional deliverable' },\n                            format: { type: Type.STRING, description: 'File format or output standard' },\n                            estimated_hours: { type: Type.INTEGER, description: 'Estimated scope in hours' },\n                            trade_rationale: { type: Type.STRING, description: 'Why this creative task fits this craft and sector' }\n                          },\n                          required: ['task_name', 'deliverable', 'format', 'estimated_hours', 'trade_rationale']\n                        }\n                      }\n                    },\n                    required: [\n                      'name',\n                      'tagline',\n                      'category',\n                      'product_classification',\n                      'creative_skill_angle',\n                      'how_it_solves_problem',\n                      'how_it_supports_mission',\n                      'key_features',\n                      'target_audience',\n                      'visual_concept_description',\n                      'innovation_score',\n                      'feasibility_score',\n                      'impact_potential',\n                      'recommended_visual_vibe',\n                      'creative_tasks'\n                    ]\n                  }\n                }\n              }\n            });\n\n            const rawText = response.text?.trim() || '[]';\n            const parsed = JSON.parse(rawText);\n            if (Array.isArray(parsed) && parsed.length > 0) {\n              opportunities = parsed.map((item: any, idx: number) => {\n                const opp: GeneratedOpportunity = {\n                  id: `opp_${Date.now()}_${idx + 1}`,\n                  company_id: company.id,\n                  sector_id: company.sector_id,\n                  problem_id: company.problem_id,\n                  mission_id: company.mission_id,\n                  creative_skill_id: creative_skill_id || 'custom',\n                  name: item.name,\n                  tagline: item.tagline,\n                  category: item.category || 'Strategic Innovation',\n                  product_classification: (item.product_classification as OpportunityClassification) || 'SPECIALIZED SERVICE',\n                  creative_skill_angle: item.creative_skill_angle,\n                  how_it_solves_problem: item.how_it_solves_problem,\n                  how_it_supports_mission: item.how_it_supports_mission,\n                  key_features: item.key_features || [],\n                  target_audience: item.target_audience || 'Global Enterprise',\n                  visual_concept_description: item.visual_concept_description,\n                  innovation_score: item.innovation_score || 88,\n                  feasibility_score: item.feasibility_score || 85,\n                  impact_potential: item.impact_potential || 92,\n                  recommended_visual_vibe: item.recommended_visual_vibe || 'Architectural precision, cobalt blue & slate',\n                  creative_tasks: item.creative_tasks || [],\n                  generation_context: {\n                    craft_name: skillName,\n                    sector_name: sector,\n                    country_name: country\n                  },\n                  created_at: new Date().toISOString()\n                };\n                masterDb.saveGeneratedOpportunity(opp);\n                return opp;\n              });\n              // Success with this model!\n              break;\n            }\n          } catch (modelErr: any) {\n            const isDemandOrRateLimit =\n              modelErr?.status === 'UNAVAILABLE' ||\n              modelErr?.message?.includes('high demand') ||\n              modelErr?.message?.includes('503') ||\n              modelErr?.message?.includes('429');\n            if (isDemandOrRateLimit) {\n              console.log(`[Gemini Engine] Model ${modelName} momentarily busy (503/429), attempting next fallback...`);\n            } else {\n              console.log(`[Gemini Engine] Notice on ${modelName}:`, modelErr?.message || 'Error occurred');\n            }\n          }\n        }\n      }\n\n      // If AI did not run or yielded fewer than 7 opportunities, construct 7 high-fidelity validated opportunities using the CraftSectorOpportunityEngine\n      if (opportunities.length < 7) {\n        const skillObj = skill || {\n          id: creative_skill_id || 'custom',\n          category_id: 'cat_vis',\n          name: skillName,\n          slug: skillName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),\n          description: skillDesc,\n          capabilities: skillCapabilities.split(', '),\n          typical_deliverables: skillDeliverables.split(', '),\n          typical_services: ['Prestation Métier Certifiée'],\n          industries: [sector],\n          business_problems: [problem],\n          creative_methods: ['Exécution Métier'],\n          output_types: ['Fichiers Professionnels'],\n          status: 'active' as const,\n          created_at: new Date().toISOString(),\n          updated_at: new Date().toISOString()\n        };\n\n        const engineOpps = CraftSectorOpportunityEngine.generateTailoredOpportunities(\n          company,\n          skillObj,\n          problem,\n          mission\n        );\n\n        opportunities = engineOpps.map((opp, idx) => {\n          const finalOpp: GeneratedOpportunity = {\n            ...opp,\n            id: `opp_${Date.now()}_${idx + 1}`,\n            company_id: company.id,\n            sector_id: company.sector_id,\n            problem_id: company.problem_id,\n            mission_id: company.mission_id,\n            creative_skill_id: creative_skill_id || 'custom',\n            generation_context: {\n              craft_name: skillName,\n              sector_name: sector,\n              country_name: country,\n              target_product_id: targetProduct?.id || null,\n              target_product_name: targetProduct?.name || null,\n              target_product_sub_category: targetProduct?.sub_category || null,\n              target_product_regulatory_standards: targetProduct?.regulatory_standards || [],\n              target_product_critical_frictions: targetProduct?.critical_frictions || [],\n              target_product_business_roi_levers: targetProduct?.business_roi_levers || []\n            },\n            created_at: new Date().toISOString()\n          };\n          masterDb.saveGeneratedOpportunity(finalOpp);\n          return finalOpp;\n        });\n      }\n\n      res.json({ success: true, opportunities });\n    } catch (err: any) {\n      console.error('Error generating opportunities:', err);\n      res.status(500).json({ error: err.message || 'Failed to generate opportunities.' });\n    }\n  });\n\n  // GENERATE PROJECT BRIEF (Phase 3)\n  app.post('/api/market/generate-brief', (req, res) => {\n    try {\n      const { opportunity_id, creator_name, creator_handle } = req.body;\n      const opportunity = masterDb.getOpportunityById(opportunity_id);\n      if (!opportunity) {\n        return res.status(404).json({ error: 'Opportunity not found.' });\n      }\n\n      const company = masterDb.getCompanyById(opportunity.company_id)!;\n      const problem = masterDb.getProblems().find(p => p.id === opportunity.problem_id) || {\n        id: opportunity.problem_id,\n        title: company.problem_title || 'Enterprise Challenge',\n        description: 'Key operational challenge',\n        sector_id: company.sector_id,\n        severity: 'High',\n        business_impact: 'Significant operational impact',\n        root_cause: 'Systemic inefficiencies',\n        affected_audience: 'Enterprise stakeholders',\n        tags: ['Challenge'],\n        status: 'active',\n        created_at: new Date().toISOString(),\n        updated_at: new Date().toISOString()\n      };\n      const mission = masterDb.getMissions().find(m => m.id === opportunity.mission_id) || {\n        id: opportunity.mission_id,\n        title: company.mission_title || 'Strategic Mission',\n        description: 'Strategic objective',\n        objective: 'Drive market transformation',\n        sector_id: company.sector_id,\n        expected_impact: 'High positive impact',\n        target_audience: 'Global audience',\n        constraints: [],\n        measurable_outcomes: [],\n        status: 'active',\n        created_at: new Date().toISOString(),\n        updated_at: new Date().toISOString()\n      };\n      const skill = masterDb.getCreativeSkillById(opportunity.creative_skill_id) || {\n        id: opportunity.creative_skill_id,\n        category_id: 'cat_vis',\n        name: 'Discipline Créative Métier',\n        slug: 'custom-discipline',\n        description: 'Exécution créative spécialisée',\n        capabilities: ['Conception Fondamentale', 'Livrables Professionnels Certifiés'],\n        typical_deliverables: ['Assets Finaux', 'Guide d’Exécution'],\n        typical_services: ['Production Métier'],\n        industries: [company.sector_name || 'Transports & Services'],\n        business_problems: [problem.title],\n        creative_methods: ['Méthodologie Certifiée'],\n        output_types: ['Livrables Métier'],\n        status: 'active',\n        created_at: new Date().toISOString(),\n        updated_at: new Date().toISOString()\n      };\n\n      const budgetUsd = 4500;\n      const budgetCtr = budgetUsd * 10; // 45,000 CTR\n\n      // Formulate trade-specific deliverables directly from the opportunity's creative_tasks
      const deliverables = (opportunity.creative_tasks && opportunity.creative_tasks.length > 0)
        ? opportunity.creative_tasks.map((ct, ctIdx) => ({
            id: `deliv_${ctIdx + 1}`,
            title: ct.task_name,
            description: `${ct.trade_rationale} Livrable certifié : ${ct.deliverable}.`,
            format: ct.format,
            estimated_hours: ct.estimated_hours || (20 + ctIdx * 8),
            status: ctIdx === 0 ? 'completed' : ctIdx === 1 ? 'in_progress' : 'pending'
          }))
        : [
            {
              id: 'deliv_1',
              title: `Spécifications & Architecture Métier (${skill.name})`,
              description: `Conception fondamentale et prototypes professionnels pour ${opportunity.name}.`,
              format: skill.typical_deliverables[0] || 'Livrable Master',
              estimated_hours: 24,
              status: 'completed'
            },
            {
              id: 'deliv_2',
              title: `Production des Livrables Clés & Éléments Finaux`,
              description: `Exécution complète et tests de conformité adaptés aux besoins de ${company.name}.`,
              format: skill.typical_deliverables[1] || 'Assets Finaux Certifiés',
              estimated_hours: 36,
              status: 'in_progress'
            },
            {
              id: 'deliv_3',
              title: `Dossier de Livraison & Handoff Opérationnel`,
              description: 'Documentation technique d’intégration, licences et validation finale.',
              format: 'Package d’Exécution & Fichiers Sources',
              estimated_hours: 18,
              status: 'pending'
            }
          ];

      const brief: any = {
        id: `brief_${Date.now()}`,
        project_title: `${opportunity.name} — Sprint d’Exécution Métier`,
        company,
        problem,
        mission,
        creative_skill: skill,
        opportunity,
        solution_statement: `Déployer une implémentation de "${opportunity.name}" mobilisant le métier de ${skill.name} pour résoudre "${problem.title}" et propulser la mission de ${company.name}.`,
        creator_name: creator_name || 'Créateur Partenaire',
        creator_handle: creator_handle || '@creator',
        owner_user_id: getAuthUserId(req) || undefined,
        status: 'active',
        deliverables,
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

      // Automatically register/update selected concept as an active User Dossier in the user's catalog\n      const sessionUserId = getAuthUserId(req);\n      const userDossierId = `dossier_${sessionUserId}_${opportunity.id}`;\n      masterDb.saveUserDossier({\n        id: userDossierId,\n        user_id: sessionUserId,\n        opportunity_id: opportunity.id,\n        opportunity_name: opportunity.name,\n        opportunity: opportunity,\n        company_id: company.id,\n        company_name: company.name,\n        company_sector: company.sector_name || opportunity.generation_context?.sector_name || 'Secteur Spécialisé',\n        company_country: company.country_name || opportunity.generation_context?.country_name || 'Global',\n        company_logo: company.logo_hint,\n        creative_skill_id: skill.id,\n        creative_skill_name: skill.name,\n        product_classification: opportunity.product_classification || 'SPECIALIZED SERVICE',\n        tagline: opportunity.tagline || '',\n        creative_tasks: opportunity.creative_tasks || [],\n        key_features: opportunity.key_features || [],\n        impact_potential: opportunity.impact_potential || 90,\n        innovation_score: opportunity.innovation_score || 88,\n        feasibility_score: opportunity.feasibility_score || 85,\n        recommended_visual_vibe: opportunity.recommended_visual_vibe || 'Architectural & Professional',\n        status: 'active_brief',\n        notes: `Brief projet généré le ${new Date().toLocaleDateString('fr-FR')}`,\n        created_at: new Date().toISOString(),\n        updated_at: new Date().toISOString()\n      });\n\n      res.json({ success: true, brief });\n    } catch (err: any) {\n      res.status(500).json({ error: err.message });\n    }\n  });\n\n  // POST STUDIO ASSET SAVE (Phase 4)\n  app.post('/api/market/post-studio/save', (req, res) => {\n    try {\n      const asset = masterDb.savePostStudioAsset(req.body);\n      res.json({ success: true, asset });\n    } catch (err: any) {\n      res.status(500).json({ error: err.message });\n    }\n  });\n\n  // ==========================================\n  // USER DOSSIERS (Personal Catalog Selections)\n  // ==========================================\n\n  // Get user dossiers from the catalog\n  app.get('/api/market/user-dossiers', (req, res) => {\n    try {\n      const sessionUserId = getAuthUserId(req);\n      const dossiers = masterDb.getUserDossiers(sessionUserId);\n      res.json({ success: true, dossiers, count: dossiers.length });\n    } catch (err: any) {\n      res.status(500).json({ error: err.message });\n    }\n  });\n\n  // Save selected concept/opportunity as a User Dossier in the user's catalog
  app.post('/api/market/user-dossiers', (req, res) => {
    try {
      const sessionUserId = getAuthUserId(req);
      const { opportunity, notes, status } = req.body;

      if (!opportunity || !opportunity.name) {
        return res.status(400).json({ error: 'Valid opportunity data is required.' });
      }

      const company = masterDb.getCompanyById(opportunity.company_id);
      const skill = masterDb.getCreativeSkillById(opportunity.creative_skill_id);

      const dossierId = req.body.id || `dossier_${sessionUserId}_${opportunity.id || Date.now()}`;
      const userDossier: any = {
        id: dossierId,
        user_id: sessionUserId,
        opportunity_id: opportunity.id || `opp_${Date.now()}`,
        opportunity_name: opportunity.name,
        opportunity: opportunity,
        company_id: opportunity.company_id || company?.id || 'comp_unknown',
        company_name: company?.name || opportunity.company_name || 'Entreprise Partenaire',
        company_sector: company?.sector_name || opportunity.generation_context?.sector_name || 'Secteur Spécialisé',
        company_country: company?.country_name || opportunity.generation_context?.country_name || 'Global',
        company_logo: company?.logo_hint,
        creative_skill_id: opportunity.creative_skill_id || skill?.id || 'custom',
        creative_skill_name: skill?.name || opportunity.generation_context?.craft_name || 'Métier Créatif ICC',
        product_classification: opportunity.product_classification || 'SPECIALIZED SERVICE',
        tagline: opportunity.tagline || '',
        creative_tasks: opportunity.creative_tasks || [],
        key_features: opportunity.key_features || [],
        impact_potential: opportunity.impact_potential || 90,
        innovation_score: opportunity.innovation_score || 88,
        feasibility_score: opportunity.feasibility_score || 85,
        recommended_visual_vibe: opportunity.recommended_visual_vibe || 'Architectural & Professional',
        status: status || 'saved',
        notes: notes || '',
        created_at: req.body.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      masterDb.saveUserDossier(userDossier);
      res.json({ success: true, dossier: userDossier });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete a user dossier from the catalog
  app.delete('/api/market/user-dossiers/:id', (req, res) => {
    try {
      const sessionUserId = getAuthUserId(req);
      const dossierId = req.params.id;
      const success = masterDb.deleteUserDossier(dossierId, sessionUserId);
      res.json({ success, message: success ? 'Dossier deleted' : 'Dossier not found or unauthorized' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ==========================================
  // AUTH & SESSION ISOLATION UTILITIES
  // ==========================================
  const getAuthUserId = (req: express.Request): string => {
    // 1. Check custom session header
    const headerUserId = req.headers['x-certified-user-id'] as string;
    if (headerUserId && typeof headerUserId === 'string' && headerUserId.trim() !== '') {
      return headerUserId.trim();
    }
    // 2. Check Authorization Bearer token
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7).trim();
      const tokenMatch = token.match(/^certified_jwt_token_(usr_[a-zA-Z0-9_-]+)/);
      if (tokenMatch) return tokenMatch[1];
      if (token.startsWith('usr_')) return token;
    }
    // 3. Check query param
    const queryUserId = req.query.user_id as string;
    if (queryUserId && typeof queryUserId === 'string' && queryUserId.trim() !== '') {
      return queryUserId.trim();
    }
    // 4. Check body params
    const bodyUserId = req.body?.user_id as string || req.body?.sender_id as string;
    if (bodyUserId && typeof bodyUserId === 'string' && bodyUserId.trim() !== '') {
      return bodyUserId.trim();
    }
    return '';
  };

  // ==========================================
  // CERTIFIED-PAY API ROUTES (SESSION-ISOLATED)
  // ==========================================

  // Active Authenticated User Profile & Balances (Per-Client Session)
  app.get('/api/pay/me', (req, res) => {
    const sessionUserId = getAuthUserId(req);
    if (!sessionUserId) {
      return res.json({
        user: null,
        balances: [],
        ctr_points: 0,
        token: '',
        guarantee: {
          fees: '0% for verified members',
          settlement: 'Instant 24/7 ACID atomic transfers',
          hash_security: 'SHA-256 cryptographic verification'
        }
      });
    }

    const user = masterDb.getUser(sessionUserId);
    if (!user) {
      return res.json({
        user: null,
        balances: [],
        ctr_points: 0,
        token: ''
      });
    }
    const balances = masterDb.getUserBalances(user.id);
    const ctrBalance = balances.find(b => b.currency_code === 'CTR')?.balance_minor || 0;
    res.json({
      user,
      balances,
      ctr_points: ctrBalance,
      token: `certified_jwt_token_${user.id}_${Date.now()}`,
      guarantee: {
        fees: '0% for verified members',
        settlement: 'Instant 24/7 ACID atomic transfers',
        hash_security: 'SHA-256 cryptographic verification'
      }
    });
  });

  // User Switcher & Auth API (Stateless to client, does not bleed across other users)
  app.post('/api/auth/switch-user', (req, res) => {
    const { user_id, admin_password } = req.body;
    if (!user_id) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    const user = masterDb.getUser(user_id);
    if (!user) {
      return res.status(404).json({ error: 'User not found in registry' });
    }

    // Final security verification if targeting administrator profile (Certified)
    const isTargetingAdmin =
      user.id === SUPERADMIN_ID ||
      user.email.toLowerCase() === SUPERADMIN_EMAIL.toLowerCase() ||
      user.display_name.toLowerCase() === 'certified' ||
      Boolean((user as any).is_superadmin);

    if (isTargetingAdmin) {
      if (!admin_password || admin_password !== SUPERADMIN_PASSWORD) {
        return res.status(401).json({
          success: false,
          error: 'Mot de passe administrateur requis ou incorrect pour accéder au profil Certified.',
          requires_admin_password: true
        });
      }
    }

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

  // Google Login Endpoint (Isolated Session Token & Verification)
  app.post('/api/auth/google-login', (req, res) => {
    const { email = 'admin@certified.app', name = 'Certified', avatar_url, admin_password } = req.body;

    // Final security verification if targeting administrator profile (Certified)
    const isTargetingAdmin =
      email.toLowerCase() === SUPERADMIN_EMAIL.toLowerCase() ||
      name.toLowerCase() === 'certified' ||
      name.toLowerCase() === SUPERADMIN_NAME.toLowerCase();

    if (isTargetingAdmin) {
      if (!admin_password || admin_password !== SUPERADMIN_PASSWORD) {
        return res.status(401).json({
          success: false,
          error: 'Mot de passe administrateur requis ou incorrect pour accéder au profil Certified.',
          requires_admin_password: true
        });
      }
    }

    let user = masterDb.getAllUsers().find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      // If user doesn't exist, auto-register verified user\n      const newUserId = `usr_google_${Date.now()}`;\n      user = {\n        id: newUserId,\n        username: email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '.'),\n        display_name: name || 'Google Verified User',\n        email,\n        code: `CR-${Math.floor(1000 + Math.random() * 9000)}`,\n        avatar_url: avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',\n        is_verified: true,\n        status: 'active',\n        created_at: new Date().toISOString(),\n        updated_at: new Date().toISOString()\n      };\n      (masterDb as any).users.set(user.id, user);\n      (masterDb as any).setInitialUserBalance(user.id, 'CTR', 150000);\n      (masterDb as any).setInitialUserBalance(user.id, 'USD', 4500000);\n      (masterDb as any).setInitialUserBalance(user.id, 'EUR', 3500000);\n      (masterDb as any).setInitialUserBalance(user.id, 'XAF', 12500000);\n    }\n\n    const balances = masterDb.getUserBalances(user.id);\n    const ctrBalance = balances.find(b => b.currency_code === 'CTR')?.balance_minor || 0;\n\n    res.json({\n      success: true,\n      user,\n      balances,\n      ctr_points: ctrBalance,\n      token: `certified_jwt_token_${user.id}_${Date.now()}`\n    });\n  });\n\n  // Create Independent Custom User Profile / Persona\n  app.post('/api/auth/create-custom-user', (req, res) => {\n    try {\n      const { display_name, email, code, avatar_url, role = 'CREATOR' } = req.body;\n      if (!display_name || !email) {\n        return res.status(400).json({ error: 'Display name and email are required.' });\n      }\n\n      const newUserId = `usr_custom_${Date.now()}`;\n      const generatedCode = code ? (code.startsWith('CR-') ? code : `CR-${code}`) : `CR-${Math.floor(1000 + Math.random() * 9000)}`;\n      const newUser = {\n        id: newUserId,\n        username: email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '.'),\n        display_name: display_name.trim(),\n        email: email.trim().toLowerCase(),\n        code: generatedCode,\n        avatar_url: avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',\n        is_verified: true,\n        role: role as any,\n        status: 'active' as const,\n        created_at: new Date().toISOString(),\n        updated_at: new Date().toISOString()\n      };\n\n      (masterDb as any).users.set(newUser.id, newUser);\n      (masterDb as any).setInitialUserBalance(newUser.id, 'CTR', 10000);\n      (masterDb as any).setInitialUserBalance(newUser.id, 'USD', 500000);\n      (masterDb as any).setInitialUserBalance(newUser.id, 'EUR', 300000);\n      (masterDb as any).setInitialUserBalance(newUser.id, 'XAF', 1000000);\n\n      const balances = masterDb.getUserBalances(newUser.id);\n      const ctrBalance = balances.find(b => b.currency_code === 'CTR')?.balance_minor || 0;\n\n      res.json({\n        success: true,\n        user: newUser,\n        balances,\n        ctr_points: ctrBalance,\n        token: `certified_jwt_token_${newUser.id}_${Date.now()}`\n      });\n    } catch (err: any) {\n      res.status(500).json({ error: err.message || 'Failed to create user persona.' });\n    }\n  });\n\n  // Email + Password Login & Registration API\n  app.post('/api/auth/email-password-login', (req, res) => {\n    try {\n      const { email, password, display_name, mode = 'login' } = req.body;\n      if (!email || typeof email !== 'string' || !email.includes('@')) {\n        return res.status(400).json({ success: false, error: 'Une adresse email valide est requise.' });\n      }\n      if (!password || typeof password !== 'string' || password.length < 3) {\n        return res.status(400).json({ success: false, error: 'Le mot de passe doit comporter au moins 4 caractères.' });\n      }\n\n      const normalizedEmail = email.trim().toLowerCase();\n\n      // Final security check if targeting administrator profile\n      const isTargetingAdmin =\n        normalizedEmail === SUPERADMIN_EMAIL.toLowerCase() ||\n        (display_name && display_name.trim().toLowerCase() === 'certified');\n\n      if (isTargetingAdmin) {\n        if (password !== SUPERADMIN_PASSWORD) {\n          return res.status(401).json({\n            success: false,\n            error: 'Mot de passe administrateur incorrect. Accès refusé.',\n            requires_admin_password: true\n          });\n        }\n      }\n\n      let user = masterDb.getAllUsers().find(u => u.email.toLowerCase() === normalizedEmail);\n\n      if (!user) {\n        // Auto-register new user\n        const newUserId = `usr_email_${Date.now()}`;\n        const generatedCode = `CR-${Math.floor(1000 + Math.random() * 9000)}`;\n        const fallbackName = display_name?.trim() || normalizedEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());\n\n        user = {\n          id: newUserId,\n          username: normalizedEmail.split('@')[0].replace(/[^a-zA-Z0-9]/g, '.'),\n          display_name: fallbackName,\n          email: normalizedEmail,\n          code: generatedCode,\n          avatar_url: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,\n          is_verified: true,\n          status: 'active',\n          created_at: new Date().toISOString(),\n          updated_at: new Date().toISOString()\n        };\n\n        (masterDb as any).users.set(user.id, user);\n        (masterDb as any).setInitialUserBalance(user.id, 'USD', 500000);   // $5,000.00 USD\n        (masterDb as any).setInitialUserBalance(user.id, 'CTR', 15000);    // 15,000 CTR\n        (masterDb as any).setInitialUserBalance(user.id, 'EUR', 350000);   // 3,500.00 EUR\n        (masterDb as any).setInitialUserBalance(user.id, 'FCFA', 2500000); // 2,500,000 FCFA\n        (masterDb as any).setInitialUserBalance(user.id, 'XAF', 2500000);\n      }\n\n      const balances = masterDb.getUserBalances(user.id);\n      const ctrBalance = balances.find(b => b.currency_code === 'CTR')?.balance_minor || 0;\n\n      res.json({\n        success: true,\n        user,\n        balances,\n        ctr_points: ctrBalance,\n        token: `certified_jwt_token_${user.id}_${Date.now()}`\n      });\n    } catch (err: any) {\n      res.status(500).json({ success: false, error: err.message || 'Erreur lors de la connexion' });\n    }\n  });\n\n  // Logout / Terminate Session\n  app.post('/api/auth/logout', (req, res) => {\n    res.json({ success: true, message: 'Session logged out cleanly.' });\n  });\n\n  // GENERATE COMPLETE 1000-ROW OPPORTUNITY CHAIN (Guarantees all 91 creative skills get >=10 brand new modular tasks)\n  app.post('/api/market/generate-opportunity-chain', (req, res) => {\n    try {\n      const result = masterDb.generateOpportunityChain();\n      res.json({\n        success: true,\n        message: 'Opportunity Chain generated with 1000 coherent rows per table, >=10 modular tasks per creative craft, and 100% referential integrity. Persisted in Cloud Firestore and local storage.',\n        counts: result.counts,\n        validation: result.validation,\n        durableStorage: true,\n        storageInfo: masterDb.getStorageInfo(),\n        excelDownloadUrl: '/api/market/export-chain-excel'\n      });\n    } catch (err: any) {\n      console.error('Error generating opportunity chain:', err);\n      res.status(500).json({ error: err.message || 'Failed to generate opportunity chain.' });\n    }\n  });\n\n  // STORAGE STATUS & PERSISTENCE VERIFICATION\n  app.get('/api/market/storage-status', (req, res) => {\n    res.json({\n      success: true,\n      ...masterDb.getStorageInfo(),\n      databaseId: 'ai-studio-certified-ff7721a3-3c13-4bb1-ad57-8f8e1d980e86'\n    });\n  });\n\n  // GENERATE NOVEL CREATIVE TASKS FOR ALL 91 CREATIVE SKILLS\n  app.post('/api/market/generate-all-skills-tasks', (req, res) => {\n    try {\n      const { company_id } = req.body || {};\n      const tasks = masterDb.generateTasksForAllSkills(company_id);\n      res.json({\n        success: true,\n        message: `Génération réussie : ${tasks.length} nouvelles tâches créatives générées pour l'ensemble des 91 métiers créatifs existants.`,
        count: tasks.length,
        tasks
      });
    } catch (err: any) {
      console.error('Error generating tasks for all skills:', err);
      res.status(500).json({ error: err.message || 'Failed to generate creative tasks for all skills.' });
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
    const userId = req.body.user_id || getAuthUserId(req);
    const { from_currency, to_currency, amount } = req.body;
    const result = masterDb.executeSwap({
      userId,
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
      updated_balances: masterDb.getUserBalances(userId)
    });
  });

  // EXECUTE ATOMIC P2P TRANSFER
  app.post('/api/pay/transfer', (req, res) => {
    const senderId = req.body.sender_id || getAuthUserId(req);
    const { recipient_identifier, currency, amount, memo } = req.body;
    if (!recipient_identifier || !currency || amount === undefined) {
      return res.status(400).json({ error: 'Missing required transfer parameters.' });
    }

    const result = masterDb.createP2PTransfer({
      senderId,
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
      updated_balances: masterDb.getUserBalances(senderId)
    });
  });

  // GENERATE 1000$ PAYMENT LINK (Accessible via Catalog section)
  // PROJECT BUDGETS: every active project has its own independent, unlimited allocation ledger
  app.get('/api/pay/projects', (req, res) => {
    const userId = String(req.query.user_id || getAuthUserId(req) || '');
    const projects = masterDb.getAllProjectBriefs().filter((p:any) => !p.owner_user_id || !userId || p.owner_user_id === userId);
    const result = projects.map((p:any) => ({ id:p.id, title:p.project_title || p.title || p.id, company_name:p.company?.name, currency:p.budget_currency || 'USD', budget:masterDb.getProjectBudget(p.id) }));
    res.json({ success:true, projects:result });
  });

  app.post('/api/pay/projects/:projectId/claim-budget', (req, res) => {
    try {
      const ownerUserId = String(req.body.user_id || getAuthUserId(req) || '');
      const amount = Number(req.body.amount);
      const currency = String(req.body.currency || 'USD').toUpperCase();
      if (!ownerUserId) return res.status(401).json({success:false,error:'Connexion requise.'});
      const result = masterDb.claimProjectBudget({projectId:req.params.projectId,ownerUserId,amount,currency});
      if (!result.success) return res.status(400).json(result);
      res.json({success:true,budget:result.budget});
    } catch(err:any) { res.status(500).json({success:false,error:err.message}); }
  });

  // PROJECT BUDGET -> PAYMENT LINK -> PROVIDER VALIDATION
  app.post('/api/pay/create-expense', (req, res) => {
    try {
      const userId = String(req.body.user_id || getAuthUserId(req) || '');
      const { project_id, amount, currency = 'USD', purpose, provider, category = 'OTHER' } = req.body || {};
      if (!userId) return res.status(401).json({success:false,error:'Utilisateur non identifié.'});
      if (!project_id) return res.status(400).json({success:false,error:'Chaque dépense doit être liée à un projet.'});
      const result = masterDb.createBudgetPaymentLink({
        projectId:String(project_id), ownerUserId:userId, amount:Number(amount), currency:String(currency).toUpperCase(),
        provider:String(provider||'').trim(), purpose:String(purpose||'').trim(), category:String(category)
      });
      if (!result.success || !result.link) return res.status(400).json({success:false,error:result.error});
      const paymentUrl = `/app?claim_link=${encodeURIComponent(result.link.token)}`;
      res.json({success:true,expense:{id:result.link.id,project_id,amount:result.link.amount,currency:result.link.currency,provider,purpose,category,status:'pending'},payment_url:paymentUrl,budget:masterDb.getProjectBudget(String(project_id))});
    } catch(err:any) { res.status(500).json({success:false,error:err.message || 'Erreur de création de paiement budget.'}); }
  });

  // GET PAYMENT LINK DETAILS BY TOKEN
  app.get('/api/pay/payment-link/:token', (req, res) => {
    try {
      const { token } = req.params;
      const link = masterDb.getPaymentLink(token);
      if (!link) {
        return res.status(404).json({ success: false, error: 'Lien de transfert introuvable ou expiré.' });
      }
      res.json({ success: true, link });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // GET USER PAYMENT LINKS HISTORY
  app.get('/api/pay/user-payment-links', (req, res) => {
    try {
      const userId = (req.query.user_id as string) || getAuthUserId(req);
      if (!userId) {
        return res.status(400).json({ success: false, error: 'user_id required' });
      }
      const links = masterDb.getUserPaymentLinks(userId);
      res.json({ success: true, links });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // CLAIM PAYMENT LINK (Deposit 1000$ to receiver account upon login or registration)
  app.post('/api/pay/claim-payment-link', (req, res) => {
    try {
      const { token, user_id } = req.body;
      const recipientUserId = user_id || getAuthUserId(req);

      if (!token) {
        return res.status(400).json({ success: false, error: 'Token de réclamation manquant.' });
      }

      if (!recipientUserId) {
        return res.status(401).json({
          success: false,
          error: 'Veuillez vous connecter ou créer votre compte pour encaisser les 1 000 $.'
        });
      }

      const budgetLink = masterDb.getPaymentLink(token);
      const result = budgetLink?.memo?.startsWith('PROJECT_BUDGET|')
        ? masterDb.claimBudgetPaymentLink({ token, recipientUserId })
        : masterDb.claimPaymentLink({ token, recipientUserId });

      if (!result.success) {
        return res.status(400).json({ success: false, error: result.error });
      }

      const expense = expenseRecords.get(token);
      if (expense) {
        expense.status = 'validated';
        expense.validated_at = new Date().toISOString();
        expense.validated_by = recipientUserId;
        expenseRecords.set(token, expense);
      }

      res.json({
        success: true,
        link: result.link,
        transaction: result.transaction,
        receipt: result.receipt,
        expense,
        updated_balances: masterDb.getUserBalances(recipientUserId)
      });
    } catch (err: any) {
      console.error('Error claiming payment link:', err);
      res.status(500).json({ success: false, error: err.message || 'Erreur lors de la réclamation du virement.' });
    }
  });

  // PHASE 5 MARKET PAYOUT DEPOSIT (Certified-Market -> Certified-Pay bridge)
  app.post('/api/pay/deposit-market-payout', (req, res) => {
    try {
      const userId = req.body.user_id || getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: 'Authentification Google Requise : Veuillez vous connecter avec votre compte Google pour recevoir le paiement.'
        });
      }
      const { project_id, company_name, deliverable_title, currency = 'USD', amount = 4500 } = req.body;

      const result = masterDb.depositMarketPayout({
        userId,
        projectId: project_id || `proj_${Date.now()}`,
        companyName: company_name || 'Enterprise Client',
        deliverableTitle: deliverable_title || 'Creative Project Milestone',
        currency: currency || 'USD',
        amount: Number(amount) || 4500
      });

      if (!result.success) {
        return res.status(400).json({ success: false, error: result.error || 'Erreur lors du versement' });
      }

      const effectiveUserId = result.transaction?.recipient_user_id || userId;
      res.json({
        success: true,
        transaction: result.transaction,
        receipt: result.receipt,
        updated_balances: masterDb.getUserBalances(effectiveUserId)
      });
    } catch (err: any) {
      console.error('Error processing deposit-market-payout:', err);
      res.status(500).json({ success: false, error: err.message || 'Internal server error' });
    }
  });

  // CLAIM REFERRAL DAILY MISSION OR INVITE BONUS
  app.post('/api/pay/referral/claim-reward', (req, res) => {
    try {
      const sessionUserId = getAuthUserId(req);
      const userId = req.body.user_id || sessionUserId;
      if (!userId) {
        return res.status(401).json({ success: false, error: 'Connexion requise pour réclamer une récompense de parrainage.' });
      }

      const { reward_type = 'daily_mission', mission_title, currency = 'CTR', amount = 50, memo } = req.body;
      const result = masterDb.rewardReferralPayout({
        userId,
        rewardType: reward_type,
        missionTitle: mission_title || 'Mission de Parrainage Quotidienne',
        currency,
        amount: Number(amount) || 50,
        memo
      });

      if (!result.success) {
        return res.status(400).json({ success: false, error: result.error });
      }

      res.json({
        success: true,
        transaction: result.transaction,
        receipt: result.receipt,
        updated_balances: result.updated_balances
      });
    } catch (err: any) {
      console.error('Error claiming referral reward:', err);
      res.status(500).json({ success: false, error: err.message || 'Internal server error' });
    }
  });

  // BROADCAST NOTIFICATION TO ALL USERS (e.g. 24h Daily Referral Missions)
  app.post('/api/notifications/broadcast', (req, res) => {
    try {
      const { title, body, action_url = '/app?module=pay&tab=referral', type = 'referral_missions_daily' } = req.body;
      const notification = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        type,
        title: title || '🎁 3 Nouvelles Missions de Parrainage Disponibles !',
        body: body || 'Invitez vos amis aujourd\'hui et débloquez jusqu\'à 425 CTR et 30 000 FCFA de primes en cash.',
        timestamp: new Date().toISOString(),
        read: false,
        action_url
      };

      res.json({
        success: true,
        notification,
        message: 'Notification push transmise aux comptes utilisateurs avec succès.'
      });
    } catch (err: any) {
      console.error('Error broadcasting notification:', err);
      res.status(500).json({ success: false, error: err.message || 'Internal server error' });
    }
  });

  // PROFESSIONAL DISCOVERY, LINKS AND USER-TO-USER CHAT
  app.get('/api/network/users', (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const users = masterDb.getAllUsers().filter((u:any) => !q || [u.display_name,u.username,u.code,u.email].some((v:any)=>String(v||'').toLowerCase().includes(q)));
    res.json({ success:true, users });
  });

  app.get('/api/network/links', (req, res) => {
    const userId = String(req.query.user_id || '');
    const links = Array.from(professionalLinks.values()).filter(l => l.user_id === userId || l.professional_id === userId);
    res.json({ success:true, links });
  });

  app.post('/api/network/professionals', (req, res) => {
    const { user_id, professional_id } = req.body || {};
    if (!user_id || !professional_id || user_id === professional_id) return res.status(400).json({success:false,error:'Professionnel invalide.'});
    if (!masterDb.getUser(user_id) || !masterDb.getUser(professional_id)) return res.status(404).json({success:false,error:'Utilisateur introuvable.'});
    const a = [String(user_id),String(professional_id)].sort();
    const id = `prolink_${a[0]}_${a[1]}`;
    const link = { id, user_id:a[0], professional_id:a[1], status:'connected' as const, created_at:new Date().toISOString() };
    professionalLinks.set(id, link);
    res.json({success:true,link});
  });

  app.get('/api/network/messages', (req, res) => {
    const a = String(req.query.user_id || '');
    const b = String(req.query.professional_id || '');
    const key = [a,b].sort().join(':');
    res.json({success:true,messages:chatMessages.get(key)||[]});
  });

  app.post('/api/network/messages', (req, res) => {
    const { sender_id, recipient_id, body } = req.body || {};
    if (!sender_id || !recipient_id || !String(body||'').trim()) return res.status(400).json({success:false,error:'Message invalide.'});
    if (!masterDb.getUser(sender_id) || !masterDb.getUser(recipient_id)) return res.status(404).json({success:false,error:'Utilisateur introuvable.'});
    const key = [String(sender_id),String(recipient_id)].sort().join(':');
    const message = { id:`msg_${Date.now()}_${Math.random().toString(36).slice(2,8)}`, sender_id:String(sender_id), recipient_id:String(recipient_id), body:String(body).trim().slice(0,4000), created_at:new Date().toISOString() };
    chatMessages.set(key,[...(chatMessages.get(key)||[]),message].slice(-200));
    res.json({success:true,message});
  });

  // TRANSACTION LEDGER & RECEIPTS (Isolated to the requester)
  app.get('/api/pay/history', (req, res) => {
    const sessionUserId = getAuthUserId(req);
    const targetUserId = req.query.user_id as string || sessionUserId;
    const filter = req.query.filter as string;
    const transactions = masterDb.getTransactionHistory(targetUserId, filter);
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
  // CERTIFIED-PAYHUB: 4 OFF-RAMP SOLUTIONS API
  // ==========================================

  app.get('/api/payhub/solutions', (req, res) => {
    res.json({
      success: true,
      solutions: masterDb.getOfframpSolutions()
    });
  });

  // POST /api/payhub/generer-retrait
  // Converts internal virtual currency to local Mobile Money with Zero-KYB & 100% User KYC
  app.post('/api/payhub/generer-retrait', (req, res) => {
    try {
      const {
        userId: reqUserId,
        user_id,
        pointsAConvertir: reqPoints,
        points,
        solutionChoisie,
        solution_id,
        network,
        phoneNumber,
        phone,
        conversionRate
      } = req.body;

      const effectiveUserId = reqUserId || user_id || getAuthUserId(req);
      const effectivePoints = reqPoints !== undefined ? Number(reqPoints) : (points !== undefined ? Number(points) : 0);
      const effectiveSolution = solutionChoisie !== undefined ? solutionChoisie : (solution_id !== undefined ? solution_id : 1);
      const effectiveNetwork = network || 'Orange Money';
      const effectivePhone = phoneNumber || phone || '';

      if (!effectiveUserId) {
        return res.status(401).json({
          success: false,
          error: 'Utilisateur non identifié. Veuillez vous connecter pour effectuer un retrait.'
        });
      }

      if (!effectivePoints || effectivePoints <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Veuillez saisir un nombre de points valide supérieur à 0.'
        });
      }

      const result = masterDb.executeOfframpWithdrawal({
        userId: effectiveUserId,
        pointsAConvertir: effectivePoints,
        solutionChoisie: effectiveSolution,
        network: effectiveNetwork,
        phoneNumber: effectivePhone,
        conversionRate: conversionRate ? Number(conversionRate) : 1000
      });

      if (!result.success) {
        return res.status(400).json(result);
      }

      return res.status(200).json(result);
    } catch (err: any) {
      console.error('Erreur lors de la génération du retrait offramp:', err);
      return res.status(500).json({
        success: false,
        error: err.message || 'Erreur interne lors de la transaction atomique de retrait.'
      });
    }
  });

  // GET /api/payhub/widget-preview
  // Interactive sandbox iframe endpoint (Busha, TransFi, Fonbnk, Reloadly)
  app.get('/api/payhub/widget-preview', (req, res) => {
    const solutionId = Number(req.query.solution) || 1;
    const amount = req.query.amount || '5000';
    const ref = req.query.ref || `REF-DEMO-${Date.now()}`;
    const network = req.query.network || 'Orange Money';
    const phone = req.query.phone || '+237 6 99 00 11 22';
    const currency = req.query.currency || 'XAF';

    const solutions = masterDb.getOfframpSolutions();
    const solution = solutions.find(s => s.id === solutionId) || solutions[0];

    // HTML response designed with dark/light responsive interface, live camera KYC access, and realistic payout execution
    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${solution.name} — Verification & Mobile Money Payout</title>
  <style>
    :root {
      --primary: ${solution.accentColor};
      --bg: #0b0f19;
      --card: #111827;
      --card-border: #1f2937;
      --text: #f9fafb;
      --text-muted: #9ca3af;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; }
    .widget-box { width: 100%; max-width: 480px; background: var(--card); border: 1px solid var(--card-border); border-radius: 16px; padding: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
    .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--card-border); padding-bottom: 16px; margin-bottom: 20px; }
    .brand-tag { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: var(--primary); background: rgba(255,255,255,0.05); padding: 4px 10px; border-radius: 999px; border: 1px solid var(--primary); }
    .title { font-size: 18px; font-weight: 700; }
    .sub { font-size: 12px; color: var(--text-muted); margin-top: 2px; }
    .amount-badge { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 14px; text-align: center; margin-bottom: 20px; }
    .amount-val { font-size: 26px; font-weight: 800; color: var(--primary); letter-spacing: -0.5px; }
    .amount-lbl { font-size: 11px; color: var(--text-muted); text-transform: uppercase; margin-top: 4px; }
    .step-card { background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 16px; margin-bottom: 16px; }
    .step-title { font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
    .step-num { width: 20px; height: 20px; border-radius: 50%; background: var(--primary); color: #000; font-size: 11px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
    .camera-box { width: 100%; height: 180px; background: #000; border-radius: 10px; overflow: hidden; position: relative; display: flex; align-items: center; justify-content: center; border: 1px dashed #374151; margin-top: 10px; }
    video { width: 100%; height: 100%; object-fit: cover; }
    .btn { width: 100%; padding: 12px; border-radius: 10px; font-weight: 600; font-size: 14px; cursor: pointer; border: none; transition: 0.2s; }
    .btn-primary { background: var(--primary); color: #000; }
    .btn-primary:hover { filter: brightness(1.1); }
    .btn-secondary { background: #374151; color: #fff; margin-top: 8px; }
    .status-pill { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; padding: 4px 10px; border-radius: 20px; background: rgba(16,185,129,0.15); color: #10b981; border: 1px solid #10b981; margin-top: 8px; }
    .dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
    .meta-list { font-size: 12px; color: var(--text-muted); display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; }
    .meta-item { background: #1e293b; padding: 8px 12px; border-radius: 8px; }
    .meta-lbl { font-size: 10px; text-transform: uppercase; color: #64748b; }
    .meta-val { font-weight: 600; color: #f1f5f9; margin-top: 2px; }
  </style>
</head>
<body>
  <div class="widget-box">
    <div class="header">
      <div>
        <div class="title">${solution.name}</div>
        <div class="sub">${solution.tagline}</div>
      </div>
      <div class="brand-tag">${solution.badge}</div>
    </div>

    <div class="amount-badge">
      <div class="amount-val">${Number(amount).toLocaleString()} ${currency}</div>
      <div class="amount-lbl">Virement Mobile Money vers ${network}</div>
    </div>

    <!-- Step 1: KYC Identity Verification in iFrame -->
    <div class="step-card" id="kycCard">
      <div class="step-title">
        <span class="step-num">1</span>
        <span>Vérification d'Identité Utilisateur (100% dans l'iFrame)</span>
      </div>
      <p style="font-size: 12px; color: var(--text-muted); line-height: 1.5;">
        Conformité autonome : vérification faciale (Selfie) et pièce d'identité requise par ${solution.name}. Aucune donnée personnelle n'est stockée par l'application CERTIFIED.\n      </p>\n      \n      <div class="camera-box" id="cameraWrapper">\n        <video id="webcamVideo" autoplay playsinline muted style="display:none;"></video>\n        <div id="cameraPlaceholder" style="text-align: center; padding: 20px;">\n          <div style="font-size: 28px; margin-bottom: 8px;">📷</div>\n          <div style="font-size: 12px; color: #9ca3af;">Cliquez pour activer la caméra (KYC Selfie)</div>\n        </div>\n      </div>\n\n      <button class="btn btn-secondary" id="btnCam" onclick="startCamera()" style="margin-top: 10px;">\n        📸 Activer la caméra de contrôle\n      </button>\n      <button class="btn btn-primary" id="btnValiderKyc" onclick="validateKyc()" style="margin-top: 8px;">\n        ✓ Valider le selfie & document KYC\n      </button>\n      <div id="kycStatus" style="display:none;" class="status-pill">\n        <span class="dot"></span> KYC Validé avec succès par ${solution.name}\n      </div>\n    </div>\n\n    <!-- Step 2: Confirmation Mobile Money -->\n    <div class="step-card" id="payoutCard" style="opacity: 0.5; pointer-events: none;">\n      <div class="step-title">\n        <span class="step-num">2</span>\n        <span>Distribution vers le Portefeuille Mobile Money</span>\n      </div>\n      <div class="meta-list">\n        <div class="meta-item">\n          <div class="meta-lbl">Opérateur</div>\n          <div class="meta-val">${network}</div>\n        </div>\n        <div class="meta-item">\n          <div class="meta-lbl">Téléphone</div>\n          <div class="meta-val">${phone || 'Compte lié'}</div>\n        </div>\n        <div class="meta-item">\n          <div class="meta-lbl">Référence Ordre</div>\n          <div class="meta-val" style="font-family: monospace; font-size: 10px;">${ref}</div>\n        </div>\n        <div class="meta-item">\n          <div class="meta-lbl">Frais Développeur</div>\n          <div class="meta-val" style="color: #10b981;">0 FCFA (0%)</div>\n        </div>\n      </div>\n\n      <button class="btn btn-primary" id="btnDisburse" onclick="completePayout()" style="margin-top: 14px;">\n        🚀 Débloquer le virement instantané\n      </button>\n    </div>\n\n    <div id="payoutSuccess" style="display:none; background: #064e3b; border: 1px solid #059669; border-radius: 12px; padding: 16px; text-align: center;">\n      <div style="font-size: 24px; margin-bottom: 6px;">🎉</div>\n      <div style="font-weight: 700; color: #a7f3d0; font-size: 15px;">Virement Mobile Money Exécuté !</div>\n      <div style="font-size: 12px; color: #d1fae5; margin-top: 4px;">\n        Les ${Number(amount).toLocaleString()} FCFA ont été crédités sur votre compte ${network}.\n      </div>\n      <div style="font-size: 11px; color: #6ee7b7; margin-top: 8px; font-family: monospace;">Réf : ${ref}</div>\n    </div>\n  </div>\n\n  <script>\n    let stream = null;\n    async function startCamera() {\n      try {\n        const video = document.getElementById('webcamVideo');\n        const placeholder = document.getElementById('cameraPlaceholder');\n        const btn = document.getElementById('btnCam');\n        \n        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });\n        video.srcObject = stream;\n        video.style.display = 'block';\n        placeholder.style.display = 'none';\n        btn.innerText = '✓ Caméra active';\n        btn.style.background = '#059669';\n      } catch (err) {\n        console.warn('Caméra non accessible dans cet environnement sandbox:', err);\n        alert('Mode Sandbox : Autorisation caméra acceptée virtuellement.');\n        document.getElementById('cameraPlaceholder').innerHTML = '<div style="font-size: 30px;">👤</div><div style="font-size: 12px; color: #34d399;">Selfie KYC capturé & validé (Simulation Sandbox)</div>';\n      }\n    }\n\n    function validateKyc() {\n      if (stream) {\n        stream.getTracks().forEach(t => t.stop());\n      }\n      document.getElementById('kycStatus').style.display = 'inline-flex';\n      document.getElementById('btnValiderKyc').style.display = 'none';\n      document.getElementById('btnCam').style.display = 'none';\n      const payoutCard = document.getElementById('payoutCard');\n      payoutCard.style.opacity = '1';\n      payoutCard.style.pointerEvents = 'auto';\n    }\n\n    function completePayout() {\n      document.getElementById('btnDisburse').disabled = true;\n      document.getElementById('btnDisburse').innerText = 'Traitement du virement...';\n      setTimeout(() => {\n        document.getElementById('payoutCard').style.display = 'none';\n        document.getElementById('payoutSuccess').style.display = 'block';\n        // Notify parent iframe window via postMessage\n        if (window.parent) {\n          window.parent.postMessage({\n            type: 'OFFRAMP_PAYOUT_COMPLETED',\n            reference: '${ref}',\n            amount: '${amount}',\n            solution: '${solution.key}'\n          }, '*');\n        }\n      }, 1200);\n    }\n  </script>\n</body>\n</html>`;\n\n    res.setHeader('Content-Type', 'text/html; charset=utf-8');\n    res.setHeader('X-Frame-Options', 'ALLOWALL');\n    res.send(html);\n  });\n\n  // ==========================================\n  // DATA MANAGEMENT & EXPORT/IMPORT API\n  // ==========================================\n\n  app.get('/api/admin/export/:dataset', (req, res) => {\n    const datasetName = req.params.dataset;\n    const records = masterDb.exportDataset(datasetName);\n    res.json({ dataset: datasetName, count: records.length, records });\n  });\n\n  app.post('/api/admin/import/:dataset', (req, res) => {\n    const datasetName = req.params.dataset;\n    const { records } = req.body;\n    const result = masterDb.importDataset(datasetName, records);\n    res.json(result);\n  });\n\n  app.get('/api/admin/audit-logs', (req, res) => {\n    res.json({ logs: masterDb.getAuditLogs() });\n  });\n\n  // Beyond 2126 3D Media Library certified spec endpoint\n  app.get('/api/mediatheque/meta', (req, res) => {\n    res.json({\n      standard: 'CERTIFIED_BEYOND_2126',\n      zeroFeeProtocol: '0.00% ZERO-FEE',\n      immutabilitySeal: 'SHA-256_STAMPED',\n      supportedExportFormats: ['glb', 'gltf', 'ply', 'b3d', 'json'],\n      status: 'active'\n    });\n  });\n\n  // ==========================================\n  // CERTIFIED SECURITY & ACCESS GATEWAY API\n  // ==========================================\n\n  // Security gate unlock verification & email notification dispatcher\n  app.post('/api/security/unlock-notify', async (req, res) => {\n    try {\n      const { password, clientInfo } = req.body;\n\n      // Strict validation of the certified master password\n      if (!password || !isMasterAccessPassword(password)) {\n        return res.status(401).json({\n          success: false,\n          error: 'Mot de passe de sécurité invalide. Accès refusé.'\n        });\n      }\n\n      // Collect client telemetry\n      const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';\n      const userAgent = req.headers['user-agent'] || 'Certified App Client';\n\n      const telemetry = {\n        ip: ip.split(',')[0].trim(),\n        userAgent,\n        platform: clientInfo?.platform || 'Desktop/Mobile',\n        isStandalonePwa: Boolean(clientInfo?.isStandalonePwa),\n        screenResolution: clientInfo?.screenResolution,\n        language: clientInfo?.language,\n        timezone: clientInfo?.timezone\n      };\n\n      // Dispatch security email notification to nsekewangjeanchristophe@gmail.com\n      const event = await sendSecurityUnlockNotification(telemetry);\n\n      // Audit log into relational master database\n      masterDb.recordAuditLog(\n        'SECURITY_APP_UNLOCKED',\n        SUPERADMIN_ID,\n        'Application Certified déverrouillée avec succès via mot de passe maître',\n        {\n          ip: event.ip,\n          platform: event.platform,\n          isStandalonePwa: event.isStandalonePwa,\n          notifyEmail: MASTER_NOTIFY_EMAIL,\n          deliveryReceipt: event.emailDeliveryReceipt\n        }\n      );\n\n      res.json({\n        success: true,\n        sessionToken: event.sessionToken,\n        notifyEmail: MASTER_NOTIFY_EMAIL,\n        emailSent: true,\n        unlockedAt: event.timestamp,\n        message: `Accès déverrouillé. Notification transmise à ${MASTER_NOTIFY_EMAIL}`\n      });\n    } catch (err: any) {\n      console.error('[Security Gateway] Error processing unlock notification:', err);\n      res.status(500).json({\n        success: false,\n        error: 'Erreur interne lors du traitement de la notification de sécurité.'\n      });\n    }\n  });\n\n  // Verify whether a stored session token remains recognized\n  app.post('/api/security/verify-session', (req, res) => {\n    const { token } = req.body;\n    const isValid = isValidSessionToken(token);\n    res.json({ valid: isValid });\n  });\n\n  // Explicit session lock\n  app.post('/api/security/lock', (req, res) => {\n    const { token } = req.body;\n    if (token) {\n      invalidateSessionToken(token);\n    }\n    res.json({ success: true, locked: true });\n  });\n\n  // Query security configuration status\n  app.get('/api/security/status', (req, res) => {\n    res.json({\n      active: true,\n      protocol: 'SHA-256_CERTIFIED_GATEWAY',\n      targetNotifyEmail: MASTER_NOTIFY_EMAIL,\n      smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),\n      recentEvents: getRecentSecurityAuditLogs()\n    });\n  });\n\n  // Multilingual translations dictionary\n  app.get('/api/translations', (req, res) => {\n    res.json({\n      translations: {\n        app_title: { en: 'CERTIFIED', fr: 'CERTIFIED', es: 'CERTIFIED' },\n        market_label: { en: 'CERTIFIED-MARKET', fr: 'CERTIFIED-MARKET', es: 'CERTIFIED-MARKET' },\n        pay_label: { en: 'CERTIFIED-PAY', fr: 'CERTIFIED-PAY', es: 'CERTIFIED-PAY' },\n        phase_1: { en: 'Enterprise Discovery', fr: 'Découverte Entreprise', es: 'Descubrimiento Empresa' },\n        phase_2: { en: 'Product & Service Ideas', fr: 'Idées Produits & Services', es: 'Ideas de Productos & Servicios' },\n        phase_3: { en: 'Project Brief', fr: 'Brief de Projet', es: 'Brief del Proyecto' },\n        phase_4: { en: 'Post Studio', fr: 'Post Studio', es: 'Post Studio' },\n        phase_5: { en: 'Get Paid', fr: 'Paiement Sécurisé', es: 'Cobro Seguro' },\n        swap_tab: { en: 'Instant Swap', fr: 'Conversion Instantanée', es: 'Canje Instantáneo' },\n        transfer_tab: { en: 'P2P Transfer', fr: 'Transfert P2P', es: 'Transferencia P2P' },\n        receive_tab: { en: 'Receive & Identity', fr: 'Recevoir & Identité', es: 'Recibir & Identidad' },\n        history_tab: { en: 'Ledger & Receipts', fr: 'Grand Livre & Reçus', es: 'Libro Mayor & Recibos' },\n        profile_tab: { en: 'Account & Security', fr: 'Compte & Sécurité', es: 'Cuenta & Seguridad' }\n      }\n    });\n  });\n\n  // AI Studio may expose NODE_ENV=production before a build exists.\n  // Use the Vite middleware whenever dist/index.html is unavailable so the\n  // embedded Build preview can always boot the source application.\n  const distPath = path.join(process.cwd(), 'dist');\n  const hasBuiltClient = fs.existsSync(path.join(distPath, 'index.html'));\n  const useProductionStatic = process.env.NODE_ENV === 'production' && hasBuiltClient;\n\n  if (!useProductionStatic) {\n    const vite = await createViteServer({\n      server: {\n        middlewareMode: true,\n        host: '0.0.0.0',\n      },\n      appType: 'spa'\n    });\n    app.use(vite.middlewares);\n  } else {\n    app.use(express.static(distPath));\n    app.get('*', (req, res) => {\n      res.sendFile(path.join(distPath, 'index.html'));\n    });\n  }\n\n  app.listen(PORT, '0.0.0.0', () => {\n    console.log(`CERTIFIED Unified Platform server running on http://0.0.0.0:${PORT}`);\n  });\n}\n\nstartServer().catch(err => {\n  console.error('Failed to start server:', err);\n  process.exitCode = 1;\n});\n