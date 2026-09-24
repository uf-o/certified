import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { masterDb, SUPERADMIN_ID, SUPERADMIN_EMAIL, SUPERADMIN_NAME, SUPERADMIN_PASSWORD } from './src/server/db.js';
import {
  MASTER_ACCESS_PASSWORD,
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
  const PORT = 3000;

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

      const masterPrompt = `GENERATION MODEL — ${ACE_STEP_1_5_SPEC.model}\n${ACE_STEP_1_5_SPEC.requirements.join('\\n')}\nACE-Step native duration capability: 10–600 seconds; Certified target: 120–180 seconds.\nACE-Step native BPM capability: 30–300 BPM.\nACE-Step caption limit: 512 characters; derive a concise final inference caption from this master prompt while preserving the selected taxonomy.\n\nCreate an ORIGINAL, finished instrumental composition for the Certified Audio Library.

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

CRITICAL RULES FOR CREATIVE TASK & OPPORTUNITY GENERATION:
1. Generate exactly 7 opportunities.
2. Each opportunity MUST contain 3 to 4 specific "creative_tasks" that are GENERALLY AND STRICTLY ATTRIBUTED TO THE CHOSEN CREATIVE CRAFT (${skillName}), and meticulously customized to the company's sector (${sector}), problem (${problem}), and mission (${mission}).
3. TRADECRAFT EXAMPLES:
   - Example 1: If company is a bus ticket provider (e.g. Londo in Cameroon, transport sector, problem of physical queues and lack of digital infrastructure) and the craft is Beatmaker / Music Producer:
     -> The creative tasks will be: Composing radio & social media advertising jingles, acoustic UI sonic audio chimes for mobile booking checkout, in-bus travel playlist atmospheres, etc.
   - Example 2: If the same company and the craft is Couturier / Fashion & Textile Designer:
     -> The creative tasks will be: Designing and tailoring travel hostesses & driver uniforms, passenger travel comfort textile kits (branded blankets, neck pillows), bus interior seat upholstery patterns, etc.
   - Example 3: If the craft is UI/UX or Graphic Designer:
     -> The creative tasks will be: Mobile booking application interface, bus route map diagrams, high-contrast QR tickets, bus terminal wayfinding signage, etc.
   - Example 4: If the craft is Architect / Scenographer:
     -> The creative tasks will be: Modular bus station waiting lounge, modern ticket kiosk architectures, passenger flow layout, etc.
   - Example 5: If the craft is Filmmaker / Motion Designer:
     -> The creative tasks will be: Kinetic travel ad spots comparing queueing vs mobile booking, cinematic route journey videos, 3D animated tutorial for ticket validation, etc.
4. Ensure each opportunity represents a distinct angle and classification: mix of "TECH PRODUCT", "PHYSICAL PRODUCT", and "SPECIALIZED SERVICE".
5. Provide realistic scores: innovation_score (75-99), feasibility_score (70-98), impact_potential (80-99).`;

        for (const modelName of candidateModels) {
          try {
            const response = await ai.models.generateContent({
              model: modelName,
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
                      recommended_visual_vibe: { type: Type.STRING },
                      creative_tasks: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            task_name: { type: Type.STRING, description: 'Concrete craft-specific task name' },
                            deliverable: { type: Type.STRING, description: 'Specific professional deliverable' },
                            format: { type: Type.STRING, description: 'File format or output standard' },
                            estimated_hours: { type: Type.INTEGER, description: 'Estimated scope in hours' },
                            trade_rationale: { type: Type.STRING, description: 'Why this creative task fits this craft and sector' }
                          },
                          required: ['task_name', 'deliverable', 'format', 'estimated_hours', 'trade_rationale']
                        }
                      }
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
                      'recommended_visual_vibe',
                      'creative_tasks'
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
                  creative_tasks: item.creative_tasks || [],
                  generation_context: {
                    craft_name: skillName,
                    sector_name: sector,
                    country_name: country
                  },
                  created_at: new Date().toISOString()
                };
                masterDb.saveGeneratedOpportunity(opp);
                return opp;
              });
              // Success with this model!
              break;
            }
          } catch (modelErr: any) {
            const isDemandOrRateLimit =
              modelErr?.status === 'UNAVAILABLE' ||
              modelErr?.message?.includes('high demand') ||
              modelErr?.message?.includes('503') ||
              modelErr?.message?.includes('429');
            if (isDemandOrRateLimit) {
              console.log(`[Gemini Engine] Model ${modelName} momentarily busy (503/429), attempting next fallback...`);
            } else {
              console.log(`[Gemini Engine] Notice on ${modelName}:`, modelErr?.message || 'Error occurred');
            }
          }
        }
      }

      // If AI did not run or yielded fewer than 7 opportunities, construct 7 high-fidelity validated opportunities using the CraftSectorOpportunityEngine
      if (opportunities.length < 7) {
        const skillObj = skill || {
          id: creative_skill_id || 'custom',
          category_id: 'cat_vis',
          name: skillName,
          slug: skillName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          description: skillDesc,
          capabilities: skillCapabilities.split(', '),
          typical_deliverables: skillDeliverables.split(', '),
          typical_services: ['Prestation Métier Certifiée'],
          industries: [sector],
          business_problems: [problem],
          creative_methods: ['Exécution Métier'],
          output_types: ['Fichiers Professionnels'],
          status: 'active' as const,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        const engineOpps = CraftSectorOpportunityEngine.generateTailoredOpportunities(
          company,
          skillObj,
          problem,
          mission
        );

        opportunities = engineOpps.map((opp, idx) => {
          const finalOpp: GeneratedOpportunity = {
            ...opp,
            id: `opp_${Date.now()}_${idx + 1}`,
            company_id: company.id,
            sector_id: company.sector_id,
            problem_id: company.problem_id,
            mission_id: company.mission_id,
            creative_skill_id: creative_skill_id || 'custom',
            generation_context: {
              craft_name: skillName,
              sector_name: sector,
              country_name: country
            },
            created_at: new Date().toISOString()
          };
          masterDb.saveGeneratedOpportunity(finalOpp);
          return finalOpp;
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
        name: 'Discipline Créative Métier',
        slug: 'custom-discipline',
        description: 'Exécution créative spécialisée',
        capabilities: ['Conception Fondamentale', 'Livrables Professionnels Certifiés'],
        typical_deliverables: ['Assets Finaux', 'Guide d’Exécution'],
        typical_services: ['Production Métier'],
        industries: [company.sector_name || 'Transports & Services'],
        business_problems: [problem.title],
        creative_methods: ['Méthodologie Certifiée'],
        output_types: ['Livrables Métier'],
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const budgetUsd = 4500;
      const budgetCtr = budgetUsd * 10; // 45,000 CTR

      // Formulate trade-specific deliverables directly from the opportunity's creative_tasks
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

      // Automatically register/update selected concept as an active User Dossier in the user's catalog
      const sessionUserId = getAuthUserId(req);
      const userDossierId = `dossier_${sessionUserId}_${opportunity.id}`;
      masterDb.saveUserDossier({
        id: userDossierId,
        user_id: sessionUserId,
        opportunity_id: opportunity.id,
        opportunity_name: opportunity.name,
        opportunity: opportunity,
        company_id: company.id,
        company_name: company.name,
        company_sector: company.sector_name || opportunity.generation_context?.sector_name || 'Secteur Spécialisé',
        company_country: company.country_name || opportunity.generation_context?.country_name || 'Global',
        company_logo: company.logo_hint,
        creative_skill_id: skill.id,
        creative_skill_name: skill.name,
        product_classification: opportunity.product_classification || 'SPECIALIZED SERVICE',
        tagline: opportunity.tagline || '',
        creative_tasks: opportunity.creative_tasks || [],
        key_features: opportunity.key_features || [],
        impact_potential: opportunity.impact_potential || 90,
        innovation_score: opportunity.innovation_score || 88,
        feasibility_score: opportunity.feasibility_score || 85,
        recommended_visual_vibe: opportunity.recommended_visual_vibe || 'Architectural & Professional',
        status: 'active_brief',
        notes: `Brief projet généré le ${new Date().toLocaleDateString('fr-FR')}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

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
  // USER DOSSIERS (Personal Catalog Selections)
  // ==========================================

  // Get user dossiers from the catalog
  app.get('/api/market/user-dossiers', (req, res) => {
    try {
      const sessionUserId = getAuthUserId(req);
      const dossiers = masterDb.getUserDossiers(sessionUserId);
      res.json({ success: true, dossiers, count: dossiers.length });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Save selected concept/opportunity as a User Dossier in the user's catalog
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