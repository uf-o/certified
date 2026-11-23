import {
  CreativeSkill,
  Company,
  GeneratedOpportunity,
  OpportunityClassification,
  OpportunityCreativeTask,
  SectorProduct
} from '../types.js';

export interface CraftOpportunityArchetype {
  titleTemplate: (skillName: string, companyName: string, sectorName: string) => string;
  tagline: (skillName: string, companyName: string, sectorName: string) => string;
  category: string;
  classification: OpportunityClassification;
  skillAngle: (skillName: string, problem: string, mission: string, companyName: string) => string;
  solvesProblem: (problem: string, companyName: string) => string;
  supportsMission: (mission: string, companyName: string) => string;
  features: (skillName: string, companyName: string, sectorName: string) => string[];
  tasks: (skillName: string, companyName: string, sectorName: string, problem: string) => OpportunityCreativeTask[];
  visualVibe: string;
  innovationScore: number;
  feasibilityScore: number;
  impactScore: number;
}

/**
 * Creative Craft & Sector Opportunity Engine:
 * Generates 7 modular, highly specialized creative briefs tailored to the selected creative craft (91 métiers créatifs),
 * the company's industry sector, its bottleneck, and strategic mission.
 * Spans TECH PRODUCT, PHYSICAL PRODUCT, and SPECIALIZED SERVICE classifications.
 */
export class CraftSectorOpportunityEngine {
  /**
   * Generates 7 distinct, highly tailored creative opportunities spanning all 3 product classifications,
   * each containing 3 to 4 independent, modular, craft-specific tasks.
   */
  public static generateTailoredOpportunities(
    company: Company,
    skill: CreativeSkill | { id: string; name: string; category_id?: string; description?: string; capabilities?: string[]; typical_deliverables?: string[]; creative_methods?: string[]; output_types?: string[] },
    problemText?: string,
    missionText?: string,
    targetProduct?: SectorProduct | null,
    techEnrichment?: string
  ): GeneratedOpportunity[] {
    const timestamp = new Date().toISOString();
    const problem = problemText || company?.problem_title || company?.problem_key_title || company?.problem_solved || 'Goulot opérationnel et défi de rayonnement créatif';
    const mission = missionText || company?.mission_title || company?.mission_key_title || 'Expansion stratégique et leadership culturel et commercial';
    const sectorName = company?.sector_name || 'Secteur Entreprise';
    const countryName = company?.country_name || 'Marché International';
    const skillName = skill?.name || 'Métier Créatif';
    const catId = skill?.category_id || 'cat_visual_arts';

    // Prioritize hyper-specialized generation strictly matching the selected creative craft
    const specializedOpps = this.generateCraftSpecializedOpportunities(
      company,
      skill,
      problem,
      mission,
      sectorName,
      countryName
    );

    if (specializedOpps.length >= 7) {
      return specializedOpps.slice(0, 7);
    }

    const archetypes = this.getArchetypesForCategory(catId, skillName, sectorName);

    return archetypes.slice(0, 7).map((arch, idx) => {
      const oppId = `opp_${Date.now()}_${idx + 1}`;
      const name = arch.titleTemplate(skillName, company?.name || 'Entreprise Partenaire', sectorName);
      const tagline = arch.tagline(skillName, company?.name || 'Entreprise Partenaire', sectorName);
      const creativeAngle = arch.skillAngle(skillName, problem, mission, company?.name || 'Entreprise Partenaire');
      const solves = arch.solvesProblem(problem, company?.name || 'Entreprise Partenaire');
      const supports = arch.supportsMission(mission, company?.name || 'Entreprise Partenaire');
      const keyFeatures = arch.features(skillName, company?.name || 'Entreprise Partenaire', sectorName);
      const creativeTasks = arch.tasks(skillName, company?.name || 'Entreprise Partenaire', sectorName, problem);

      const utilityMechanism = creativeTasks[0]?.deliverable || keyFeatures[0] || name;
      const clientUtility = `${name} aide ${company?.name || "l'entreprise"} à traiter "${problem}" grâce à ${utilityMechanism.toLowerCase()}, en contribuant à "${mission}".`;

      const opportunity: GeneratedOpportunity = {
        id: oppId,
        company_id: company?.id || 'comp_custom',
        sector_id: company?.sector_id || 'sec_general',
        problem_id: company?.problem_id || 'prob_default',
        mission_id: company?.mission_id || 'miss_default',
        creative_skill_id: skill?.id || 'custom',
        name,
        tagline,
        category: arch.category,
        product_classification: arch.classification,
        creative_skill_angle: creativeAngle,
        client_utility: clientUtility,
        how_it_solves_problem: solves,
        how_it_supports_mission: supports,
        key_features: keyFeatures,
        creative_tasks: creativeTasks,
        target_audience: `Utilisateurs finaux, clients, partenaires et équipes de ${company?.name || "l'entreprise"} (${countryName})`,
        visual_concept_description: `${arch.visualVibe} — Direction créative certifiée pour ${company?.name || "l'entreprise"} intégrant les codes du secteur ${sectorName}.`,
        innovation_score: arch.innovationScore,
        feasibility_score: arch.feasibilityScore,
        impact_potential: arch.impactScore,
        recommended_visual_vibe: arch.visualVibe,
        generation_context: {
          craft_applied: skillName,
          category_id: catId,
          sector: sectorName,
          country: countryName
        },
        created_at: timestamp
      };

      return opportunity;
    });
  }

  /**
   * Generates 7 opportunities strictly and exclusively specialized for each of the 91 creative crafts across all 12 ICC categories.
   */
  private static generateCraftSpecializedOpportunities(
    company: Company,
    skill: CreativeSkill | { id: string; name: string; category_id?: string; description?: string; capabilities?: string[]; typical_deliverables?: string[]; creative_methods?: string[]; output_types?: string[] },
    problem: string,
    mission: string,
    sectorName: string,
    countryName: string
  ): GeneratedOpportunity[] {
    const skillName = skill?.name || 'Métier Créatif';
    const sLower = skillName.toLowerCase();
    const catId = skill?.category_id || '';
    const cName = company?.name || "L'Entreprise";
    const timestamp = new Date().toISOString();

    const delivs = (skill.typical_deliverables && skill.typical_deliverables.length > 0)
      ? skill.typical_deliverables
      : [`Œuvre / Livrable Clé ${skillName}`, `Production Signature ${skillName}`, `Dossier Créatif ${skillName}`];
    const caps = (skill.capabilities && skill.capabilities.length > 0)
      ? skill.capabilities
      : [`Savoir-faire ${skillName}`, `Direction artistique`, `Production certifiée`];
    const outputs = (skill.output_types && skill.output_types.length > 0)
      ? skill.output_types
      : [`Masters ${skillName}`, `Fichiers sources haute définition`];

    const d1 = delivs[0] || `Création ${skillName}`;
    const d2 = delivs[1] || delivs[0] || `Asset Signature ${skillName}`;
    const d3 = delivs[2] || delivs[0] || `Système Créatif ${skillName}`;
    const c1 = caps[0] || `Maîtrise ${skillName}`;
    const c2 = caps[1] || caps[0] || `Exécution artisanale & technique`;
    const c3 = caps[2] || caps[0] || `Curation & finition`;
    const out1 = outputs[0] || `Fichiers Maîtres ${skillName}`;
    const out2 = outputs[1] || outputs[0] || `Documentation Technique & Droits`;

    // Prioritize exact category_id mapping across all 12 Creative Craft categories, with ordered keyword fallback for custom disciplines
    const isAudio = catId === 'cat_music_audio' || (!catId && (sLower.includes('beatmaker') || sLower.includes('luthier') || sLower.includes('dj') || sLower.includes('singer') || sLower.includes('music') || sLower.includes('sound') || sLower.includes('acousti') || sLower.includes('compositeur') || sLower.includes('audio')));
    const isFashion = catId === 'cat_fashion_textile' || (!catId && (sLower.includes('coutur') || sLower.includes('textil') || sLower.includes('fashion') || sLower.includes('mode') || sLower.includes('milliner') || sLower.includes('embroider') || sLower.includes('leathergoods') || sLower.includes('pattern')));
    const isVisualArts = catId === 'cat_visual_arts' || (!catId && (sLower.includes('sculpt') || sLower.includes('painter') || sLower.includes('peintr') || sLower.includes('ceramic') || sLower.includes('stained glass') || sLower.includes('printmaker') || sLower.includes('jeweler') || sLower.includes('blacksmith') || sLower.includes('cabinetmaker') || sLower.includes('glassblower') || sLower.includes('calligraph') || sLower.includes('restorer') || sLower.includes('fine art')));
    const isAudiovisual = catId === 'cat_audiovisual' || (!catId && (sLower.includes('film') || sLower.includes('cinema') || sLower.includes('screenwriter') || sLower.includes('cinematographer') || sLower.includes('videographer') || sLower.includes('foley') || sLower.includes('sound mixer') || sLower.includes('production designer') || sLower.includes('costume') || sLower.includes('storyboard') || sLower.includes('colorist') || sLower.includes('vfx') || sLower.includes('showrunner')));
    const isPerforming = catId === 'cat_performing_arts' || (!catId && (sLower.includes('stage') || sLower.includes('choreograph') || sLower.includes('dramaturg') || sLower.includes('scenograph') || sLower.includes('lighting designer') || sLower.includes('actor') || sLower.includes('circus') || sLower.includes('puppet') || sLower.includes('illusionist') || sLower.includes('magic')));
    const isPublishing = catId === 'cat_publishing' || (!catId && (sLower.includes('novelist') || sLower.includes('poet') || sLower.includes('translator') || sLower.includes('editorial') || sLower.includes('comics editor') || sLower.includes('book cover')));
    const isGraphic = catId === 'cat_graphic_illustration' || (!catId && (sLower.includes('illustrat') || sLower.includes('comic') || sLower.includes('manga') || sLower.includes('graphic designer') || sLower.includes('concept artist') || sLower.includes('matte painter') || sLower.includes('typeface') || sLower.includes('typograph')));
    const isGaming = catId === 'cat_videogames_digital' || (!catId && (sLower.includes('game') || sLower.includes('level designer') || sLower.includes('3d character') || sLower.includes('animator') || sLower.includes('rigging') || sLower.includes('voxel') || sLower.includes('pixel') || sLower.includes('creative technologist') || sLower.includes('creative coder')));
    const isProductSpatial = catId === 'cat_product_spatial' || (!catId && (sLower.includes('product designer') || sLower.includes('furniture') || sLower.includes('interior architect') || sLower.includes('packaging') || sLower.includes('olfactory') || sLower.includes('perfumer') || sLower.includes('culinary') || sLower.includes('food') || sLower.includes('landscape')));
    const isAdvertisingBrand = catId === 'cat_advertising_brand' || (!catId && (sLower.includes('copywriter') || sLower.includes('creative director') || sLower.includes('brand identity') || sLower.includes('motion graphics') || sLower.includes('ux / ui') || sLower.includes('ux/ui')));
    const isArchHeritage = catId === 'cat_arch_heritage' || (!catId && (sLower.includes('architect') || sLower.includes('heritage') || sLower.includes('museum') || sLower.includes('curator')));
    const isMediaJournalism = catId === 'cat_media_journalism' || (!catId && (sLower.includes('journalist') || sLower.includes('documentary') || sLower.includes('podcast') || sLower.includes('show host') || sLower.includes('cartoonist')));

    type OppBlueprint = {
      name: string;
      tagline: string;
      classification: OpportunityClassification;
      category: string;
      features: string[];
      tasks: { name: string; deliverable: string; format: string; hours: number; rationale: string }[];
      visualVibe: string;
    };

    let blueprints: OppBlueprint[] = [];

    if (isAudio) {
      blueprints = [
        {
          name: `Système d'Identité Sonore & Carillons UX (${d1}) de ${cName}`,
          tagline: `Empreinte acoustique exclusive et micro-sons créés par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Musique, Son & Identité Acoustique',
          features: [
            `Charte sonore complète : logo acoustique, ${d1.toLowerCase()} et tonalités d'état`,
            `Production sonore calibrée pour ${c1.toLowerCase()} sur tous supports de diffusion`,
            `Bibliothèque de déclencheurs audio synchronisés aux points de contact de ${cName}`,
            `Fichiers master haute fidélité (${out1}) prêts pour déploiement immédiat`
          ],
          tasks: [
            { name: `Composition Signature & ${c1} (${skillName})`, deliverable: d1, format: out1, hours: 22, rationale: `Assure la mémorisation acoustique immédiate de ${cName} dans le secteur ${sectorName}.` },
            { name: `Sound Design des Micro-Interactions & ${c2}`, deliverable: d2, format: `.WAV 24-bit / .OGG / Stems`, hours: 18, rationale: `Fluidifie l'expérience usager et élimine la friction liée à "${problem}".` },
            { name: `Guide d'Intégration & Livraison des Masters Audio`, deliverable: `Charte d'exploitation sonore & pack ${out2}`, format: `PDF Interactif & Archive Audio`, hours: 12, rationale: `Harmonise le rendu sonore sur les canaux physiques et numériques.` }
          ],
          visualVibe: 'Oscillogrammes bleu cobalt sur fond noir mat, précision acoustique studio'
        },
        {
          name: `Bande-Son d'Immersion & Paysage Acoustique sur-Mesure de ${cName}`,
          tagline: `Compositions et ambiances évolutives conçues par ${skillName} pour valoriser les espaces et moments clés`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Ambiance & Bien-Être Acoustique',
          features: [
            `Fréquences et arrangements dédiés à ${c2.toLowerCase()} pour apaiser ou dynamiser l'audience`,
            `Pistes évolutives adaptées au rythme opérationnel du secteur ${sectorName}`,
            `Traitement spectral éliminant la fatigue auditive et le bruit ambiant`,
            `Diffusion multicanale calibrée pour lieux d'accueil, points de vente ou plateformes`
          ],
          tasks: [
            { name: `Audit Acoustique & Direction Artistique Musicale`, deliverable: `Cartographie sonore et cahier d'intentions harmoniques`, format: `Rapport analytique PDF & maquettes audio`, hours: 16, rationale: `Identifie les fréquences irritantes et définit la palette sonore optimale.` },
            { name: `Production Studio & Création de ${d2}`, deliverable: `Suite de pièces musicales et ambiances bouclables sans couture`, format: `Stems multipistes & Masters 48kHz/24-bit`, hours: 26, rationale: `Installe une atmosphère distinctive qui renforce l'attachement à ${cName}.` },
            { name: `Calibrage Final & Scénarios de Diffusion`, deliverable: `Presets de diffusion horaire et normalisation loudness`, format: out2, hours: 14, rationale: `Garantit une constance sonore optimale quel que soit le système de diffusion.` }
          ],
          visualVibe: 'Ondes sinusoïdales douces, textures analogiques chaleureuses et cuivre brossé'
        },
        {
          name: `Dispositif Acoustique Physique & Objet Sonore (${d1}) pour ${cName}`,
          tagline: `Instrument, borne ou objet acoustique physique façonné par ${skillName} pour les sites de ${cName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Matériel Acoustique & Lutherie / Design Sonore',
          features: [
            `Objet acoustique tangible alliant résonance naturelle et précision de ${c1.toLowerCase()}`,
            `Diffusion focalisée sans pollution sonore dans les zones d'accueil`,
            `Matériaux durables sélectionnés pour leurs qualités vibratoires et esthétiques`,
            `Intégration directe de l'identité de ${cName} dans l'architecture du lieu`
          ],
          tasks: [
            { name: `Conception Acoustique & Ergonomie de l'Objet (${skillName})`, deliverable: `Plans techniques acoustiques et sélection des matériaux`, format: `Plans cotés & simulations de résonance`, hours: 28, rationale: `Optimise la clarté et la projection sonore dans l'espace réel.` },
            { name: `Fabrication / Enregistrement Pilote & Calibrage`, deliverable: `Prototype acoustique fonctionnel & banque sonore embarquée`, format: `Prototype matériel + ${out1}`, hours: 24, rationale: `Valide la qualité sonore et la robustesse en conditions d'usage réelles.` },
            { name: `Dossier d'Installation & Maintenance Acoustique`, deliverable: `Manuel de déploiement et calibration sur site`, format: `Dossier technique PDF`, hours: 12, rationale: `Assure une exploitation pérenne par les équipes de ${cName}.` }
          ],
          visualVibe: 'Bois de lutherie noble, aluminium micro-perforé et détails acoustiques minimalistes'
        },
        {
          name: `Expérience Audio 3D Spatialisée & Récit Binaural de ${cName}`,
          tagline: `Immersion sonore spatialisée créée par ${skillName} pour transformer l'engagement client`,
          classification: 'TECH PRODUCT',
          category: 'Audio Spatial & Immersion Binaurale',
          features: [
            `Mixage binaural 3D offrant une perception spatiale réaliste au casque et en salle`,
            `Narration sonore valorisant la mission "${mission}"`,
            `Compatible web, mobile et installations immersives sans équipement propriétaire lourd`,
            `Déclinaison modulaire par scènes ou étapes du parcours client`
          ],
          tasks: [
            { name: `Prise de Son Spatialisée & Captation Terrain`, deliverable: `Captations haute résolution adaptées à ${cName}`, format: `Audio binaural brut & monté`, hours: 22, rationale: `Capture la matière sonore authentique de l'univers ${sectorName}.` },
            { name: `Mixage Spatial 3D & ${c3}`, deliverable: d3, format: `Master Ambisonics / Dolby Atmos & Binaural WAV`, hours: 24, rationale: `Plonge l'auditeur au cœur de la proposition de valeur de ${cName}.` },
            { name: `Pack d'Intégration Multi-Plateforme`, deliverable: `Assets compressés + guide d'intégration applicative`, format: out2, hours: 14, rationale: `Permet un déploiement fluide sur site web, app mobile ou exposition.` }
          ],
          visualVibe: 'Spectres 3D immersifs, bleu nuit profond et points lumineux orbitaux'
        },
        {
          name: `Collection Musicale Signature & Édition Audio Exclusive de ${cName}`,
          tagline: `Création originale complète composée par ${skillName} pour fédérer la communauté`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Production Musicale & Supervision',
          features: [
            `Suite de compositions originales ancrées dans l'identité culturelle de ${cName}`,
            `Exploitation libre de droits sur campagnes, événements, vidéos et podcasts`,
            `Direction musicale cohérente mobilisant ${c1.toLowerCase()} et ${c2.toLowerCase()}`,
            `Déclinaisons courtes (15s, 30s, 60s) et versions instrumentales complètes`
          ],
          tasks: [
            { name: `Composition des Thèmes & Maquettes Musicales`, deliverable: `Maquettes thématiques et choix d'instrumentation`, format: `MIDI, partitions & pré-mixes`, hours: 26, rationale: `Pose l'ADN mélodique et rythmique propre à ${cName}.` },
            { name: `Production, Arrangement & Mixage Broadcast`, deliverable: d1, format: out1, hours: 32, rationale: `Offre un niveau de finition studio compétitif à l'échelle internationale.` },
            { name: `Mastering & Kit de Formats Sociaux/Événementiels`, deliverable: `Pack complet de cuts courts et boucles`, format: `Archive organisée WAV/MP3 + contrat de droits`, hours: 14, rationale: `Maximise la réutilisabilité sur tous les canaux de communication.` }
          ],
          visualVibe: 'Pochettes vinyles épurées, typographie suisse et textures argentées'
        },
        {
          name: `Synthèse Audio Réactive & Générateur Sonore WebAudio pour ${cName}`,
          tagline: `Moteur sonore léger en temps réel conçu par ${skillName} pour alerter et guider sans latence`,
          classification: 'TECH PRODUCT',
          category: 'Synthèse Sonore & Design Interactif',
          features: [
            `Synthèse procédurale légère générant des timbres agréables en temps réel`,
            `Signaux acoustiques hiérarchisés répondant directement à "${problem}"`,
            `Empreinte bande passante quasi nulle pour terminaux mobiles et bornes`,
            `Calibrage psychoacoustique garantissant clarté sans agression auditive`
          ],
          tasks: [
            { name: `Design des Timbres Synthétiques & Oscillateurs`, deliverable: `Banque de patches synthétiques et paramètres acoustiques`, format: `Spécifications WebAudio / JSON`, hours: 20, rationale: `Remplace les bips génériques par des signatures sonores nobles.` },
            { name: `Prototypage du Générateur Interactif`, deliverable: `Module audio testable en navigateur avec déclencheurs`, format: `Module TypeScript / WebAudio`, hours: 22, rationale: `Valide la réactivité instantanée à chaque action utilisateur.` },
            { name: `Tests de Latence & Ergonomie Auditive`, deliverable: `Matrice de conformité multi-terminaux`, format: `Rapport d'essai & presets finaux`, hours: 12, rationale: `Garantit une restitution fidèle sur smartphones, tablettes et bornes.` }
          ],
          visualVibe: 'Diagrammes d’ondes géométriques, noir technique et accents cyan'
        },
        {
          name: `Audit d'Écologie Sonore & Stratégie Musicale Globale de ${cName}`,
          tagline: `Diagnostic complet et charte sonore certifiée par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Audit & Conseil Acoustique / Musical',
          features: [
            `Inventaire complet des points de contact audio existants de ${cName}`,
            `Élimination des incohérences sonores et nuisances perceptives`,
            `Stratégie de licensing, droits musicaux et cohérence de marque`,
            `Atelier de sensibilisation des équipes créatives et produit`
          ],
          tasks: [
            { name: `Audit Sonore & Musical des Canaux de ${cName}`, deliverable: `Diagnostic complet des frictions et opportunités acoustiques`, format: `Rapport d'audit PDF`, hours: 18, rationale: `Révèle l'impact réel du son sur la perception de marque et la conversion.` },
            { name: `Rédaction de la Charte Acoustique & Stratégie de Contenu`, deliverable: `Référentiel normatif des usages musicaux et sonores`, format: `Bible Sonore PDF`, hours: 18, rationale: `Fournit un cadre clair pour toute future production audio.` },
            { name: `Session de Transfert & Kit de Références`, deliverable: `Playlist de référence commentée et atelier équipe`, format: `Support de formation & guide pratique`, hours: 10, rationale: `Autonomise les équipes internes dans leurs choix musicaux.` }
          ],
          visualVibe: 'Minimalisme éditorial, papier mat architectural et bleus feutrés'
        }
      ];
    } else if (isFashion) {
      blueprints = [
        {
          name: `Ligne d'Uniformes & Vestiaire Signature (${d1}) de ${cName}`,
          tagline: `Collection professionnelle éco-conçue et ergonomique façonnée par ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Mode, Couture & Vestiaire d’Entreprise',
          features: [
            `Matières respirantes et durables adaptées aux réalités terrain de ${sectorName}`,
            `Coupes et finitions incarnant ${c1.toLowerCase()} et l'identité de ${cName}`,
            `Patronage évolutif assurant confort, aisance et prestige visuel`,
            `Traçabilité éthique et cahier des charges prêt pour atelier de confection`
          ],
          tasks: [
            { name: `Direction Stylistique, Moodboards & Croquis (${skillName})`, deliverable: d1, format: out1, hours: 24, rationale: `Renforce la prestance des équipes et répond aux enjeux de "${problem}".` },
            { name: `Modélisme & Patronage Haute Précision`, deliverable: `Patrons gradés toutes tailles et dossier de coupe`, format: `Fichiers patronnage CAO (.DXF) & gabarits`, hours: 28, rationale: `Garantit un tombé impeccable sur toutes les morphologies.` },
            { name: `Prototypage Tête de Série & Fiche Technique (Tech Pack)`, deliverable: `Prototype confectionné et nomenclature matières complète`, format: out2, hours: 26, rationale: `Sécurise le passage en production sans défaut ni surcoût.` }
          ],
          visualVibe: 'Tissus nobles texturés, lignes architecturales nettes et bleu cobalt profond'
        },
        {
          name: `Kit Textile & Accessoires Nomades (${d2}) pour Usagers de ${cName}`,
          tagline: `Ensemble d'accessoires textiles fonctionnels conçu par ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Accessoires Textiles & Ergonomie',
          features: [
            `Objets textiles ergonomiques conçus autour de ${c2.toLowerCase()}`,
            `Fibres naturelles ou recyclées certifiées sans substances toxiques`,
            `Format compact pensé pour le transport, l'accueil VIP ou l'usage quotidien`,
            `Personnalisation discrète aux codes identitaires de ${cName}`
          ],
          tasks: [
            { name: `Sourcing Matières Durables & Tests d'Usage`, deliverable: `Gamme d'échantillons validés et fiches techniques fibres`, format: `Nuancier physique & fiches matières`, hours: 18, rationale: `Garantit durabilité au lavage et toucher premium.` },
            { name: `Design Volumétrique & Prototypage du Kit`, deliverable: d2, format: `Prototypes textiles cousus & plans techniques`, hours: 24, rationale: `Valide l'ergonomie réelle avant duplication.` },
            { name: `Dossier d'Industrialisation Éthique`, deliverable: `Tech pack complet et cahier de fabrication`, format: `PDF Tech Pack & BOM`, hours: 16, rationale: `Permet un lancement maîtrisé auprès des ateliers partenaires.` }
          ],
          visualVibe: 'Tons sable chaud, terracotta doux et tissages naturels haut de gamme'
        },
        {
          name: `Habillage Textile Architectural & Acoustique des Espaces de ${cName}`,
          tagline: `Textiles techniques muraux ou mobiliers créés par ${skillName} pour transformer les lieux`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Innovation Textile & Design d’Intérieur',
          features: [
            `Tissages d'art ou matériaux innovants réduisant la réverbération sonore`,
            `Motifs exclusifs traduisant l'héritage et la mission "${mission}"`,
            `Traitement anti-taches et conformité feu/sécurité pour espaces recevant du public`,
            `Système de pose modulaire facilitant entretien et remplacement`
          ],
          tasks: [
            { name: `Création des Motifs & Armures Textiles Exclusives`, deliverable: `Planches de motifs et fichiers de mise en carte`, format: `Fichiers vectoriels & simulations 3D textile`, hours: 26, rationale: `Dote ${cName} d'une signature matière unique et non reproductible.` },
            { name: `Échantillonnage Matière & Tests de Conformité`, deliverable: `Échantillons tissés et rapports de tenue mécanique/UV`, format: `Tissages prototypes & certificats`, hours: 22, rationale: `Assure longévité et respect des normes sectorielles.` },
            { name: `Plans de Pose & Gabarits de Confection`, deliverable: `Plans d'installation et patrons d'habillage`, format: out2, hours: 18, rationale: `Simplifie le déploiement sur les sites physiques de l'entreprise.` }
          ],
          visualVibe: 'Tramages denses, jeux d’ombres sur fibres tissées et contrastes sobres'
        },
        {
          name: `Collection Capsule Haute Visibilité & Merchandising d'Art de ${cName}`,
          tagline: `Série limitée mode et accessoires imaginée par ${skillName} pour rayonner`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Collection Capsule & Image de Marque',
          features: [
            `Pièces textiles de créateur (vestes, foulards, couvre-chefs, maroquinerie)`,
            `Finitions d'artisanat d'art : broderie, teinture végétale ou étiquetage numéroté`,
            `Storytelling culturel fort aligné sur ${sectorName}`,
            `Packaging éco-conçu zéro plastique prêt pour cadeaux clients ou boutique`
          ],
          tasks: [
            { name: `Direction Artistique & Plan de Collection Capsule`, deliverable: `Lookbook complet et croquis de 6 à 8 pièces signatures`, format: `Lookbook PDF & fiches silhouettes`, hours: 22, rationale: `Positionne ${cName} comme une référence esthétique et culturelle.` },
            { name: `Développement des Ornements & Finitions d'Art`, deliverable: d3, format: `Échantillons finis & fichiers de marquage/broderie`, hours: 26, rationale: `Apporte la valeur tactile et l'exception artisanale.` },
            { name: `Validation Prototypes & Guide de Lancement`, deliverable: `Prototypes approuvés et dossier éditorial de présentation`, format: `Bons à tirer & kit visuel`, hours: 16, rationale: `Prépare la mise en marché ou la dotation VIP immédiate.` }
          ],
          visualVibe: 'Minimalisme couture contemporain, blanc craie, encre et détails dorés'
        },
        {
          name: `Lookbook Numérique Interactif & Configurateur Style 3D pour ${cName}`,
          tagline: `Présentation 3D temps réel des pièces et matières développée avec l'expertise de ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Mode Digitale & Visualisation Textile 3D',
          features: [
            `Simulation réaliste des drapés, coutures et textures en 3D temps réel (CLO3D / Marvelous)`,
            `Réduction de 70% des prototypes physiques inutiles et des déchets d'échantillonnage`,
            `Visualisation interactive accessible aux décideurs et clients à distance`,
            `Export direct des patrons 2D synchronisés avec le modèle 3D`
          ],
          tasks: [
            { name: `Modélisation Textile 3D & Paramétrage Physique des Tissus`, deliverable: `Avatars habillés et simulations de drapés haute fidélité`, format: `Fichiers CLO3D / GLB 3D`, hours: 26, rationale: `Permet de valider coupes et matières instantanément sans couture préalable.` },
            { name: `Rendu Photoréaliste & Séquences Vidéo Catwalk`, deliverable: `Pack de visuels studio 4K et rotations 360°`, format: `Rendus PNG/EXR & Vidéos MP4`, hours: 20, rationale: `Offre des visuels de présentation percutants avant même la production.` },
            { name: `Intégration Vitrine Web Interactive`, deliverable: `Visionneuse web légère prête à l'emploi`, format: `Package Web 3D`, hours: 14, rationale: `Facilite la prise de décision et les précommandes en ligne.` }
          ],
          visualVibe: 'Rendu studio haute couture, éclairage latéral doux et textures hyper-réalistes'
        },
        {
          name: `Bagagerie & Maroquinerie Technique Sur-Mesure de ${cName}`,
          tagline: `Porte-documents, étuis et sacs fonctionnels signés ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Maroquinerie & Accessoires Techniques',
          features: [
            `Cuirs responsables ou alternatives végétales haute ténacité`,
            `Compartimentage pensé pour les outils et usages propres à ${sectorName}`,
            `Quincaillerie métallique sur-mesure et coutures renforcées`,
            `Objet statutaire durable porteur de l'image d'excellence de ${cName}`
          ],
          tasks: [
            { name: `Étude Ergonomique & Croquis de Maroquinerie`, deliverable: `Éclatés techniques et plans de compartimentage`, format: `Croquis cotés & maquettes carton`, hours: 20, rationale: `Allie fonctionnalité quotidienne irréprochable et ligne épurée.` },
            { name: `Patronage & Confection du Prototype Sellier`, deliverable: `Pièce pilote cousue et finie avec bouclerie`, format: `Prototype physique & gabarits`, hours: 30, rationale: `Valide la prise en main, le poids et la tenue dans le temps.` },
            { name: `Nomenclature Fournisseurs & Fiche de Production`, deliverable: `Cahier des charges complet pour fabrication en petite ou moyenne série`, format: out2, hours: 14, rationale: `Assure une reproductibilité fidèle en atelier.` }
          ],
          visualVibe: 'Matières nobles pleine fleur, tranches cirées et bouclerie acier brossé'
        },
        {
          name: `Cahier de Tendances Prospectif & Audit Textile Circulaire de ${cName}`,
          tagline: `Vision prospective et feuille de route matière pilotées par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Prospective Tendances & Éco-Conception',
          features: [
            `Décryptage des évolutions esthétiques, socioculturelles et matières à horizon 24 mois`,
            `Audit de circularité et upcycling des stocks textiles existants`,
            `Recommandations coloristiques et sensorielles adaptées aux marchés de ${countryName}`,
            `Atelier stratégique avec les équipes direction, marque et produit`
          ],
          tasks: [
            { name: `Veille Culturelle & Cartographie des Tendances Sectorielles`, deliverable: `Cahier de tendances illustré spécifique à ${cName}`, format: `Dossier prospectif PDF`, hours: 20, rationale: `Anticipe les attentes esthétiques des clients avant la concurrence.` },
            { name: `Audit Matière & Scénarios d'Upcycling Textile`, deliverable: `Plan de valorisation des chutes et matières responsables`, format: `Feuille de route RSE textile`, hours: 18, rationale: `Transforme une contrainte environnementale en avantage d'image.` },
            { name: `Restitution Exécutive & Atelier Couleurs/Matières`, deliverable: `Séance de présentation et kit d'échantillons physiques`, format: `Présentation & coffret matières`, hours: 12, rationale: `Aligne toute l'équipe de direction sur une vision esthétique partagée.` }
          ],
          visualVibe: 'Planches de matières tactiles, palette chromatique raffinée et mise en page éditoriale'
        }
      ];
    } else if (isVisualArts) {
      blueprints = [
        {
          name: `Œuvre Monumentale & Installation Signature (${d1}) pour ${cName}`,
          tagline: `Création physique emblématique réalisée par ${skillName} pour ancrer le prestige de ${cName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Beaux-Arts & Installation Architecturale',
          features: [
            `Pièce originale unique mobilisant ${c1.toLowerCase()} et ${c2.toLowerCase()}`,
            `Intégration architecturale pensée pour le hall, siège ou site public de ${cName}`,
            `Matériaux nobles et durables garantissant une conservation pluridécennale`,
            `Récit visuel incarnant directement "${mission}" dans le secteur ${sectorName}`
          ],
          tasks: [
            { name: `Esquisse Conceptuelle, Maquette & Choix Matières (${skillName})`, deliverable: `Dossier d'esquisses, maquette à l'échelle et échantillons`, format: out1, hours: 24, rationale: `Valide l'impact spatial et symbolique avant mise en œuvre.` },
            { name: `Réalisation Artistique en Atelier de ${d1}`, deliverable: `Œuvre finale façonnée, patinée et certifiée`, format: `Pièce d'art originale + certificat d'authenticité`, hours: 42, rationale: `Crée un repère culturel fort qui résout l'anonymat ou la froideur des espaces.` },
            { name: `Accrochage / Pose sur Site & Protocole de Conservation`, deliverable: `Installation sécurisée et guide d'entretien préventif`, format: out2, hours: 16, rationale: `Assure la pérennité et la sécurité de l'œuvre dans le temps.` }
          ],
          visualVibe: 'Matières nobles brutes, lumière zénithale de galerie et proportions sculpturales'
        },
        {
          name: `Collection d'Œuvres & Objets d'Art Édités (${d2}) pour ${cName}`,
          tagline: `Série numérotée d'art et d'artisanat conçue par ${skillName} pour VIP, partenaires et espaces`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Métiers d’Art & Édition Limitée',
          features: [
            `Édition limitée signée et numérotée adaptée à l'univers de ${cName}`,
            `Savoir-faire artisanal d'exception valorisant ${c2.toLowerCase()}`,
            `Coffret de présentation certifié prêt pour remise institutionnelle ou vente galerie`,
            `Traçabilité complète de la fabrication et provenance des matériaux`
          ],
          tasks: [
            { name: `Création du Prototype Maître & Étalonnage Artisanal`, deliverable: `Pièce étalon approuvée par la direction de ${cName}`, format: `Prototype physique numéroté #0/N`, hours: 26, rationale: `Fixe le niveau d'exigence esthétique et tactile de toute la série.` },
            { name: `Façonnage de la Série Limitée (${d2})`, deliverable: `Lot complet de pièces finies, signées et contrôlées`, format: `Série physique & registre de numérotation`, hours: 36, rationale: `Matérialise le prestige de la marque auprès des parties prenantes clés.` },
            { name: `Écrin sur-Mesure & Livret d'Histoire de l'Œuvre`, deliverable: `Packaging protecteur et notice bilingue signée`, format: `Coffret & livret imprimé`, hours: 14, rationale: `Sublime l'expérience de réception et renforce la valeur patrimoniale.` }
          ],
          visualVibe: 'Esthétique de maison d’art, papier coton épais et textures minérales ou métalliques'
        },
        {
          name: `Façade / Fresque Interactive & Signalétique d'Art pour ${cName}`,
          tagline: `Intervention visuelle grand format mariant geste artistique de ${skillName} et technologie légère`,
          classification: 'TECH PRODUCT',
          category: 'Art Architectural & Médiation Hybride',
          features: [
            `Surface artistique murale ou verrière doublée de marqueurs visuels discrets (AR/NFC)`,
            `Permet aux visiteurs de découvrir la genèse de l'œuvre et l'histoire de ${cName}`,
            `Optimise la visibilité du site dans ${countryName} et attire l'attention médiatique`,
            `Résistance extérieure UV et intempéries certifiée`
          ],
          tasks: [
            { name: `Design Visuel Grand Format & Préparation Technique Support`, deliverable: `Maquette HD cotée à l'échelle du bâtiment ou mur`, format: `Fichiers vectoriels/HD & fiche technique support`, hours: 22, rationale: `Adapte exactement l'œuvre aux contraintes architecturales et lumineuses.` },
            { name: `Exécution Artistique & Intégration Balises Interactives`, deliverable: `Œuvre murale/verrière posée + couche numérique interactive`, format: `Installation physique + lien AR/NFC`, hours: 36, rationale: `Transforme un mur passif en point d'attraction mémorable.` },
            { name: `Documentation Photo/Vidéo & Kit Presse Culturel`, deliverable: `Reportage haute définition de l'inauguration`, format: `Galerie HD & dossier de presse`, hours: 12, rationale: `Démultiplie les retombées sur les réseaux sociaux et médias locaux.` }
          ],
          visualVibe: 'Grand format architectural, pigments saturés et lumière naturelle'
        },
        {
          name: `Trophée Statutaire, Mobilier d'Art ou Écrin Tactile (${d3}) de ${cName}`,
          tagline: `Objet d'art fonctionnel sculpté par ${skillName} pour les cérémonies, bureaux et points de contact`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Art Fonctionnel & Prestige Corporatif',
          features: [
            `Alliance de fonction utilitaire et de ligne sculpturale signée ${skillName}`,
            `Techniques traditionnelles élevées au standard contemporain (${c3.toLowerCase()})`,
            `Personnalisation gravée ou incrustée durable sans obsolescence`,
            `Impact émotionnel fort lors des remises de prix ou inaugurations`
          ],
          tasks: [
            { name: `Dessin Technique, Ergonomie & Choix des Alliages/Essences`, deliverable: `Plans d'atelier et éprouvettes de finitions`, format: `Plans 2D/3D & échantillons matières`, hours: 20, rationale: `Assure équilibre des masses, toucher agréable et faisabilité atelier.` },
            { name: `Fabrication Artisanale & Finitions de Précision`, deliverable: d3, format: `Objet fini + certificat d'artisanat d'art`, hours: 32, rationale: `Garantit une pièce irréprochable jusque dans les micro-détails.` },
            { name: `Notice d'Entretien & Soclage de Présentation`, deliverable: `Socle sur-mesure et guide de conservation`, format: `Kit de présentation complet`, hours: 10, rationale: `Met l'objet en valeur dès son exposition.` }
          ],
          visualVibe: 'Bronze patiné, bois précieux, verre soufflé ou pierre taillée sous éclairage muséal'
        },
        {
          name: `Catalogue Raisonné Numérique & Jumeau 3D d'Œuvres pour ${cName}`,
          tagline: `Numérisation haute fidélité et mise en valeur muséale créées avec ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Patrimoine Visuel & Photogrammétrie',
          features: [
            `Captation ultra-HD et modélisation 3D fidèle des textures, pinceaux et reliefs`,
            `Archivage sécurisé et partage interactif avec collectionneurs, clients et musées`,
            `Aide à la vente, à l'assurance et à la transmission du patrimoine créatif`,
            `Compatible visionneuse web 360° et impression catalogue d'art`
          ],
          tasks: [
            { name: `Captation Photogrammétrique & Éclairage Sans Reflet`, deliverable: `Jeu complet de clichés RAW et textures PBR`, format: `Archives RAW + Textures 4K/8K`, hours: 20, rationale: `Capture fidèlement chaque nuance de matière sans déformation chromatique.` },
            { name: `Assemblage du Jumeau 3D & Galerie Web Interactive`, deliverable: `Modèles 3D optimisés et visionneuse commentée`, format: `.GLB / .USDZ & portail web`, hours: 24, rationale: `Permet d'inspecter les œuvres à distance avec un réalisme saisissant.` },
            { name: `Mise en Page du Dossier Patrimonial`, deliverable: `Catalogue numérique et fiches d'inventaire normalisées`, format: `PDF Haute Résolution & Métadonnées`, hours: 14, rationale: `Valorise et documente durablement l'investissement artistique de ${cName}.` }
          ],
          visualVibe: 'Éclairage calibré D65, fond neutre de galerie et précision micro-texturale'
        },
        {
          name: `Résidence d'Artiste & Création Participative In Situ chez ${cName}`,
          tagline: `Immersion créative de ${skillName} au cœur des équipes et publics de ${cName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Résidence Créative & Médiation Culturelle',
          features: [
            `Ouverture d'un atelier éphémère au sein des locaux ou événements de ${cName}`,
            `Co-création fédératrice mobilisant collaborateurs, clients ou grand public`,
            `Production d'œuvres inspirées directement des enjeux de "${problem}"`,
            `Rayonnement culturel et humain authentique dans ${countryName}`
          ],
          tasks: [
            { name: `Cadrage de la Résidence & Protocole de Médiation`, deliverable: `Programme d'immersion et calendrier d'ateliers`, format: `Note d'intention & planning PDF`, hours: 16, rationale: `Structure la rencontre entre l'artiste et la culture d'entreprise.` },
            { name: `Animation des Sessions & Création In Situ`, deliverable: `Œuvre(s) produite(s) durant la résidence et ateliers réalisés`, format: `Productions physiques & journal de bord`, hours: 32, rationale: `Fédère durablement les équipes autour d'une réalisation tangible partagée.` },
            { name: `Vernissage & Restitution Documentaire`, deliverable: `Exposition interne/externe et portfolio souvenir`, format: `Dossier de restitution & visuels`, hours: 12, rationale: `Ancre les bénéfices humains et d'image sur le long terme.` }
          ],
          visualVibe: 'Atelier vivant, matières en transformation et lumière naturelle chaleureuse'
        },
        {
          name: `Audit Patrimonial, Conservation & Valorisation Esthétique de ${cName}`,
          tagline: `Expertise technique et esthétique de ${skillName} pour préserver et élever les actifs visuels`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Conservation, Expertise & Conseil d’Art',
          features: [
            `Diagnostic état de conservation, matériaux, lumière et accrochage`,
            `Plan de restauration préventive ou curative respectant la déontologie de l'art`,
            `Conseil en acquisition, intégration architecturale et valorisation d'actifs`,
            `Conformité aux standards muséaux internationaux`
          ],
          tasks: [
            { name: `Constat d'État & Diagnostic Matériel Détaillé`, deliverable: `Fiches de constat visuel et relevés hygrométriques/lumière`, format: `Rapport d'expertise illustré PDF`, hours: 20, rationale: `Prévient la dégradation irréversible des œuvres et supports précieux.` },
            { name: `Intervention / Plan de Revalorisation Esthétique`, deliverable: `Traitement conservatoire ou recommandations curatoriales`, format: `Protocole d'intervention & devis détaillé`, hours: 24, rationale: `Restitue lisibilité, éclat et valeur patrimoniale aux biens.` },
            { name: `Dossier d'Archivage & Recommandations de Préservation`, deliverable: `Manuel de maintenance à 5 ans pour les gestionnaires`, format: out2, hours: 12, rationale: `Sécurise les collections et décors sur le long terme.` }
          ],
          visualVibe: 'Précision documentaire de laboratoire d’art, grilles claires et tons pierre'
        }
      ];
    } else if (isAudiovisual) {
      blueprints = [
        {
          name: `Film Manifeste & Campagne Cinématographique (${d1}) de ${cName}`,
          tagline: `Production audiovisuelle haut de gamme dirigée par ${skillName} pour incarner "${mission}"`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Production Cinéma & Film de Marque',
          features: [
            `Narration cinématographique centrée sur la résolution concrète de "${problem}"`,
            `Maîtrise de bout en bout intégrant ${c1.toLowerCase()} et ${c2.toLowerCase()}`,
            `Étalonnage cinéma, sound design immersif et déclinaisons multi-écrans`,
            `Impact émotionnel mesurable auprès des clients et investisseurs de ${sectorName}`
          ],
          tasks: [
            { name: `Traitement Créatif, Découpage & Pré-Production (${skillName})`, deliverable: `Scénario, storyboard / plan de travail et feuille de route`, format: out2, hours: 24, rationale: `Verrouille la narration et optimise chaque heure de tournage ou post-prod.` },
            { name: `Tournage / Production Principale & ${c1}`, deliverable: d1, format: out1, hours: 38, rationale: `Produit des images et séquences au plus haut standard cinématographique.` },
            { name: `Montage, Étalonnage & Livraison Multi-Formats`, deliverable: `Master 4K ProRes + déclinaisons sociales 16:9 / 9:16`, format: `Master ProRes 422HQ & H.265`, hours: 24, rationale: `Maximise la diffusion sur grand écran, web, salons et réseaux.` }
          ],
          visualVibe: 'Optiques anamorphiques, étalonnage filmique contrasté et cadrages architecturaux'
        },
        {
          name: `Suite de Post-Production VFX, Étalonnage & Audio (${d2}) pour ${cName}`,
          tagline: `Sublimation technique et sensorielle des contenus existants par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Post-Production Avancée, VFX & Son Cinéma',
          features: [
            `Élévation immédiate de la qualité perçue des rushs et vidéos corporate de ${cName}`,
            `Pipeline calibré sur ${c1.toLowerCase()} et ${c3.toLowerCase()}`,
            `Conformité stricte aux normes broadcast, cinéma et plateformes de streaming`,
            `Livrables modulaires réutilisables (LUTs, presets mixage, templates VFX)`
          ],
          tasks: [
            { name: `Ingest, Diagnostic Technique & Architecture de Pipeline`, deliverable: `Conformité colorimétrique / audio et maquette test`, format: `Rapport technique & LUTs / templates`, hours: 16, rationale: `Détecte et corrige défauts d'exposition, raccords ou mix audio.` },
            { name: `Exécution Spécialisée : ${d2}`, deliverable: `Séquences finalisées et validées plan par plan`, format: out1, hours: 34, rationale: `Apporte la finition haut de gamme impossible à obtenir avec des outils grand public.` },
            { name: `Contrôle Qualité Broadcast & Archivage Masters`, deliverable: `Exports normalisés + projet source archivé`, format: `Masters + Archive de projet structurée`, hours: 14, rationale: `Permet toute reprise ou localisation future en quelques heures.` }
          ],
          visualVibe: 'Moniteurs de référence étalonnés, scopes HDR et salle de mixage sombre'
        },
        {
          name: `Série Épisodique & Format Récit Multi-Plateformes de ${cName}`,
          tagline: `Architecture narrative en plusieurs épisodes créée par ${skillName} pour fidéliser l'audience`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Série, Showrunning & Narration Vidéo',
          features: [
            `Bible de série structurée en épisodes courts démontrant l'expertise de ${cName}`,
            `Arcs narratifs mettant en scène clients, équipes et innovations dans ${sectorName}`,
            `Rythme optimisé pour la rétention d'attention sur plateformes digitales et événements`,
            `Système de production reproductible réduisant le coût par épisode`
          ],
          tasks: [
            { name: `Bible Narrative & Architecture Saisonnière`, deliverable: `Concept de série, pitchs de 6 épisodes et tonalité`, format: `Bible de série PDF`, hours: 24, rationale: `Garantit une cohérence éditoriale sur toute la durée de diffusion.` },
            { name: `Production & Réalisation de l'Épisode Pilote`, deliverable: `Épisode #01 complet servant d'étalon visuel et sonore`, format: out1, hours: 32, rationale: `Valide le format auprès de l'audience réelle avant déploiement complet.` },
            { name: `Kit de Déclinaison & Workflow de Production Récurrent`, deliverable: `Gabarits de montage/habillage et guide de tournage`, format: `Templates & Guide Opérationnel`, hours: 14, rationale: `Industrialise la cadence de sortie sans perte de qualité.` }
          ],
          visualVibe: 'Rythme cinétique maîtrisé, titrages éditoriaux nets et lumière naturelle'
        },
        {
          name: `Dispositif Décor, Costumes ou Effets Physiques (${d3}) pour Événements de ${cName}`,
          tagline: `Matérialisation plateau, accessoires ou costumes signature conçus par ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Décoration, Accessoires & Costumes Cinéma',
          features: [
            `Éléments scéniques physiques construits avec le réalisme des plateaux de cinéma`,
            `Utilisables sur tournages, stands de salons internationaux et lancements produits`,
            `Matériaux légers, démontables et transportables facilement`,
            `Finitions photogéniques adaptées à la prise de vue 4K/8K`
          ],
          tasks: [
            { name: `Conception Visuelle, Plans & Sourcing Matières`, deliverable: `Croquis cotés, planches matériaux et devis fabrication`, format: `Dossier artistique & plans d'atelier`, hours: 22, rationale: `Assure rendu visuel saisissant à la caméra comme à l'œil nu.` },
            { name: `Fabrication / Assemblage des Pièces Maîtresses (${d3})`, deliverable: `Éléments physiques prêts pour plateau ou exposition`, format: `Objets/costumes finis & caisses de transport`, hours: 34, rationale: `Crée une immersion tangible immédiate impossible en simple 2D.` },
            { name: `Tests Caméra, Patines & Manuel de Montage`, deliverable: `Validation lumière/caméra et notice de montage rapide`, format: `Photos tests + manuel illustré`, hours: 12, rationale: `Permet un déploiement sans accroc par les équipes terrain.` }
          ],
          visualVibe: 'Patines réalistes d’atelier cinéma, éclairage studio et textures authentiques'
        },
        {
          name: `Expérience Vidéo Interactive & Visite Guidée Multi-Angles de ${cName}`,
          tagline: `Lecteur interactif à embranchements narratifs produit par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Vidéo Interactive & Pré-Visualisation',
          features: [
            `Parcours vidéo cliquable permettant au client d'explorer les solutions de ${cName}`,
            `Pré-visualisation claire des processus complexes du secteur ${sectorName}`,
            `Intégration web fluide sans latence avec suivi des choix utilisateurs`,
            `Idéal pour démonstrations commerciales, onboarding et formation`
          ],
          tasks: [
            { name: `Arborescence Interactive & Storyboard Multi-Chemins`, deliverable: `Carte interactive des séquences et scripts associés`, format: `Storyboard interactif & diagramme UX`, hours: 20, rationale: `Transforme le spectateur passif en décideur engagé.` },
            { name: `Tournage / Rendu des Capsules Modulaires`, deliverable: `Ensemble des séquences montées et étalonnées`, format: `Pack clips MP4/WebM optimisés`, hours: 30, rationale: `Assure des transitions invisibles et rapides entre chaque branche.` },
            { name: `Assemblage du Lecteur Web & Tests Multi-Écrans`, deliverable: `Expérience publiable intégrable par simple lien/iframe`, format: `Package Web interactif`, hours: 16, rationale: `Prêt à être intégré sur le site ou utilisé en rendez-vous client.` }
          ],
          visualVibe: 'Interface vidéo bord-à-bord, transitions fluides et incrustations minimalistes'
        },
        {
          name: `Kit Médiathèque Vidéo & Banque de Plans B-Roll Propriétaires de ${cName}`,
          tagline: `Bibliothèque d'images tournées et calibrées par ${skillName} pour stopper les vidéos génériques`,
          classification: 'TECH PRODUCT',
          category: 'Captation & Patrimoine Audiovisuel',
          features: [
            `Banque de 40 à 60 plans authentiques des équipes, sites et savoir-faire de ${cName}`,
            `Indexation claire par thème, format vertical/horizontal et ambiance`,
            `Cession totale permettant une réutilisation illimitée en interne et agences`,
            `Remplace définitivement les banques d'images impersonnelles`
          ],
          tasks: [
            { name: `Repérage & Liste de Plans Stratégiques (Shotlist)`, deliverable: `Plan de captation optimisé sur 1 à 2 journées`, format: `Shotlist & feuille de service PDF`, hours: 14, rationale: `Couvre en un minimum de temps tous les besoins de communication de l'année.` },
            { name: `Captation Caméra / Lumière / Bruitage Terrain`, deliverable: `Rushs 4K LOG propres, stabilisés et étiquetés`, format: `Rushs 4K RAW/ProRes + Audio synchro`, hours: 28, rationale: `Garantit des images sincères et esthétiques propres à ${cName}.` },
            { name: `Dérushage, Étalonnage Unifié & Livraison Cloud`, deliverable: `Bibliothèque triée avec vignettes et previews prêtes à monter`, format: `Médiathèque cataloguée prête à l'emploi`, hours: 18, rationale: `Accélère par 5x toutes les productions vidéo futures de l'entreprise.` }
          ],
          visualVibe: 'Cinéma documentaire lumineux, faible profondeur de champ et vérité terrain'
        },
        {
          name: `Audit Audiovisuel, Direction Artistique Image & Pipeline de ${cName}`,
          tagline: `Expertise de ${skillName} pour auditer et professionnaliser les contenus filmiques`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Conseil Audiovisuel & Direction Photo',
          features: [
            `Analyse critique des vidéos existantes (rythme, son, cadre, lumière, narration)`,
            `Définition d'une grammaire visuelle et sonore propriétaire pour ${cName}`,
            `Recommandations équipements studio interne et prestataires adaptés au budget`,
            `Formation pratique des équipes de communication interne`
          ],
          tasks: [
            { name: `Audit Qualité Image, Son & Narration`, deliverable: `Grille d'évaluation détaillée des contenus actuels`, format: `Rapport d'audit vidéo PDF`, hours: 16, rationale: `Identifie immédiatement ce qui fait perdre de la crédibilité ou de l'attention.` },
            { name: `Rédaction de la Charte Audiovisuelle Certifiée`, deliverable: `Guide complet cadrage, lumière, étalonnage et mixage`, format: `Playbook Audiovisuel PDF`, hours: 18, rationale: `Assure une cohérence immédiate entre tous les tournages et monteurs.` },
            { name: `Atelier Pratique & Mise en Place Studio Léger`, deliverable: `Setup optimisé et séance de coaching tournage`, format: `Liste matériel & support de formation`, hours: 12, rationale: `Rend l'équipe autonome sur les formats rapides quotidiens.` }
          ],
          visualVibe: 'Grille de cadrage golden ratio, mires SMPTE et typographie technique claire'
        }
      ];
    } else if (isPerforming) {
      blueprints = [
        {
          name: `Mise en Scène & Spectacle de Marque (${d1}) pour ${cName}`,
          tagline: `Performance vivante et scénographie événementielle signées ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Arts de la Scène & Événementiel Signature',
          features: [
            `Expérience scénique mémorable incarnant "${mission}" face au public`,
            `Orchestration complète intégrant ${c1.toLowerCase()} et ${c2.toLowerCase()}`,
            `Adaptable en keynote internationale, inauguration de site ou festival sectoriel`,
            `Forte résonance émotionnelle et couverture médiatique organique`
          ],
          tasks: [
            { name: `Concept Scénique, Dramaturgie & Fil Conducteur (${skillName})`, deliverable: `Note d'intention, conduite scénique et séquencier`, format: out2, hours: 22, rationale: `Donne une colonne vertébrale dramatique captivante à la prise de parole.` },
            { name: `Direction Artistique, Répétitions & Création de ${d1}`, deliverable: `Spectacle / intervention scénique prête à jouer`, format: out1, hours: 34, rationale: `Transforme un message corporate en moment vivant inoubliable.` },
            { name: `Régie Générale & Captation de Référence`, deliverable: `Feuille de route technique et archivage vidéo de la première`, format: `Dossier technique de régie & vidéo HD`, hours: 16, rationale: `Permet la reprise du dispositif sur d'autres dates ou pays.` }
          ],
          visualVibe: 'Clair-obscur théâtral, faisceaux lumineux sculpturaux et présence scénique intense'
        },
        {
          name: `Architecture Lumière & Scénographie Cinétique (${d2}) de ${cName}`,
          tagline: `Dispositif spatial, lumière et machinerie théâtrale conçu par ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Scénographie & Design Lumière',
          features: [
            `Décor physique modulable et programmation lumière DMX/Timecode de précision`,
            `Guidage intuitif des flux de visiteurs répondant à "${problem}"`,
            `Effets visuels physiques spectaculaires sans surcharge numérique`,
            `Matériaux ignifugés M1 conformes aux normes d'accueil du public`
          ],
          tasks: [
            { name: `Plans Scénographiques 3D & Étude d'Éclairage`, deliverable: d2, format: `Plans 2D/3D (Vectorworks/CAD) & plan de feu`, hours: 26, rationale: `Valide chaque angle de vue, circulation et implantation électrique.` },
            { name: `Construction Décors & Programmation Consoles Lumière`, deliverable: `Éléments scéniques construits & showfile programmé`, format: `Décor physique + Showfile DMX`, hours: 32, rationale: `Crée un environnement immersif réactif au rythme de l'événement.` },
            { name: `Montage, Étalonnage In Situ & Dossier Sécurité`, deliverable: `Installation testée et dossier technique exploitant`, format: `Cahier de montage & sécurité ERP`, hours: 14, rationale: `Garantit une mise en œuvre rapide et sûre sur chaque lieu.` }
          ],
          visualVibe: 'Faisceaux volumétriques cobalt et ambre, structures acier noir et velours acoustique'
        },
        {
          name: `Dispositif d'Illusion, Marionnette ou Appareil Scénique (${d3}) pour ${cName}`,
          tagline: `Objet spectaculaire sur-mesure imaginé par ${skillName} pour émerveiller lors des démonstrations`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Magie Nouvelle, Cirque & Objets Animés',
          features: [
            `Mécanisme physique ingénieux illustrant de manière magique les innovations de ${cName}`,
            `Révélation produit ou concept mémorable captant instantanément l'attention`,
            `Zéro dépendance à un écran : émerveillement tactile dans le monde réel`,
            `Transportable en flight-case pour tournées commerciales et salons`
          ],
          tasks: [
            { name: `Ingénierie de l'Effet & Prototypage Mécanique`, deliverable: `Mécanisme secret fonctionnel et maquette d'essai`, format: `Plans mécaniques & prototype`, hours: 28, rationale: `Garantit fiabilité mécanique et illusion parfaite sous tous les angles.` },
            { name: `Habillage Esthétique & Mise en Jeu`, deliverable: d3, format: `Appareil fini prêt pour démonstration + script`, hours: 24, rationale: `Intègre les codes visuels et la marque ${cName} dans l'objet.` },
            { name: `Formation Démonstrateur & Maintenance`, deliverable: `Notice de manipulation et check-list avant représentation`, format: `Manuel vidéo & fiche technique`, hours: 12, rationale: `Permet aux ambassadeurs de ${cName} de reproduire l'effet sans faille.` }
          ],
          visualVibe: 'Mécanique de précision laiton et noir mat, mystère théâtral contemporain'
        },
        {
          name: `Parcours Expérientiel & Théâtre Immersif en Point de Contact pour ${cName}`,
          tagline: `Transformation d'un espace commercial ou institutionnel en scène vivante par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Expérience Immersive & Médiation Vivante',
          features: [
            `Scénarisation du parcours client comme une pièce en trois actes`,
            `Interaction humaine et sensorielle dissipant la tension liée à "${problem}"`,
            `Mobilisation du corps, de la voix et de l'espace pour marquer durablement les esprits`,
            `Mesure de satisfaction et d'engagement des visiteurs avant/après`
          ],
          tasks: [
            { name: `Dramaturgie du Parcours & Écriture des Séquences`, deliverable: `Script spatialisé des points de rencontre client`, format: `Dossier dramaturgique PDF`, hours: 20, rationale: `Donne du sens et du rythme à chaque minute passée avec la marque.` },
            { name: `Direction d'Interprètes / Comédiens & Chorégraphie Flux`, deliverable: `Protocole d'accueil et performances rodées sur site`, format: `Conducteur d'animation & répétitions`, hours: 28, rationale: `Assure justesse humaine et fluidité d'accueil sans artificialité.` },
            { name: `Évaluation Terrain & Guide de Réplication`, deliverable: `Bilan d'impact et manuel de formation interne`, format: `Rapport d'impact & guide équipe`, hours: 12, rationale: `Déploie les bonnes pratiques sur l'ensemble du réseau de ${cName}.` }
          ],
          visualVibe: 'Mise en espace chaleureuse, jeux d’ombres et mouvement fluide'
        },
        {
          name: `Coaching Scénique, Prise de Parole & Présence Incarnée pour Dirigeants de ${cName}`,
          tagline: `Préparation corporelle, vocale et dramaturgique assurée par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Interprétation, Mouvement & Coaching Scénique',
          features: [
            `Travail approfondi de posture, souffle, voix et occupation de l'espace`,
            `Structuration dramaturgique des keynotes, pitchs et interventions médias`,
            `Exercices issus du théâtre, de la danse et de l'illusion pour capter l'auditoire`,
            `Impact immédiat sur la confiance perçue et la force de conviction`
          ],
          tasks: [
            { name: `Diagnostic Scénique & Réécriture Dramaturgique du Pitch`, deliverable: `Analyse vidéo de posture et script retravaillé`, format: `Grille d'analyse & texte annoté`, hours: 14, rationale: `Aligne le propos stratégique avec la présence physique de l'orateur.` },
            { name: `Sessions Intensives Corps, Voix & Rythme`, deliverable: `4 ateliers de coaching pratique filmés`, format: `Sessions individuelles/groupe & replays`, hours: 20, rationale: `Ancre des réflexes respiratoires et gestuels naturels sous pression.` },
            { name: `Répétition Générale en Conditions Réelles`, deliverable: `Filage complet et fiche mémo pré-scène`, format: `Protocole d'échauffement & check-list`, hours: 10, rationale: `Sécurise la performance le jour J devant clients ou investisseurs.` }
          ],
          visualVibe: 'Plateau nu épuré, projecteur face-contre et précision du geste'
        },
        {
          name: `Simulateur Scénographique Temps Réel & Pré-Visualisation Show de ${cName}`,
          tagline: `Maquette 3D animée de scène, lumières et mouvements créée par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Scénographie Numérique & Pré-Visualisation',
          features: [
            `Visualisation fidèle des éclairages, déplacements et décors avant tout montage`,
            `Synchronisation temps réel avec musique ou bande-son`,
            `Réduction drastique des imprévus techniques et coûts de location salle`,
            `Support de validation limpide pour directions générales et partenaires`
          ],
          tasks: [
            { name: `Modélisation de la Salle & Implantation Scénique`, deliverable: `Jumeau 3D exact du lieu et des agrès/décors`, format: `Scène 3D interactive`, hours: 22, rationale: `Vérifie lignes de vue, sécurité et circulations dès la phase concept.` },
            { name: `Encodage des Séquences Lumière & Mouvement`, deliverable: `Déroulé temporel complet en simulation temps réel`, format: `Vidéo pré-visu HD & fichier show`, hours: 24, rationale: `Permet d'ajuster rythmes et atmosphères au millimètre.` },
            { name: `Export des Plans Techniques Prestataires`, deliverable: `Patchs lumière, fiches techniques et implantations`, format: `Dossier technique PDF/CAD`, hours: 12, rationale: `Fournit aux régisseurs un dossier prêt à exécuter sans ambiguïté.` }
          ],
          visualVibe: 'Faisceaux 3D photoréalistes dans l’obscurité, maquettes architecturales précises'
        },
        {
          name: `Audit d'Expérience Live & Programmation Culturelle de ${cName}`,
          tagline: `Conseil stratégique et curation scénique pilotés par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Direction Artistique & Programmation',
          features: [
            `Évaluation complète des prises de parole, salons et événements actuels`,
            `Programmation artistique alignée sur les valeurs de ${cName} dans ${countryName}`,
            `Sourcing et direction d'équipes créatives pluridisciplinaires`,
            `Maximisation de l'émotion et de la mémorisation client`
          ],
          tasks: [
            { name: `Audit des Dispositifs Événementiels Actuels`, deliverable: `Bilan critique des formats, rythmes et mises en scène`, format: `Rapport stratégique PDF`, hours: 16, rationale: `Repère les temps morts et opportunités d'impact manquées.` },
            { name: `Ligne Artistique & Calendrier de Programmation Annuel`, deliverable: `Concept directeur et fiches projets événementiels`, format: `Cahier curatorial PDF`, hours: 20, rationale: `Donne une continuité et une signature reconnaissable aux prises de parole.` },
            { name: `Cahier des Charges Régie & Appel à Talents`, deliverable: `Grilles techniques et budgets types`, format: `Toolkit de production PDF`, hours: 12, rationale: `Facilite le pilotage financier et logistique interne.` }
          ],
          visualVibe: 'Cahiers de régie minimalistes, plans de scène annotés et typographie éditoriale'
        }
      ];
    } else if (isPublishing) {
      blueprints = [
        {
          name: `Monographie Collector & Livre-Objet Signature (${d1}) de ${cName}`,
          tagline: `Ouvrage éditorial relié et conçu par ${skillName} pour inscrire ${cName} dans la durée`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Édition Prestige & Beaux Livres',
          features: [
            `Direction éditoriale et littéraire complète mobilisant ${c1.toLowerCase()}`,
            `Fabrication physique noble : papiers texturés, reliure suisse ou jaquette sculpturale`,
            `Récit captivant transformant l'expertise de ${sectorName} en œuvre culturelle`,
            `Objet statutaire distribuable aux clients clés, institutions et librairies`
          ],
          tasks: [
            { name: `Architecture Éditoriale, Sommaire & Entretiens (${skillName})`, deliverable: `Chemin de fer détaillé et corpus documentaire`, format: `Dossier éditorial & sommaire annoté`, hours: 22, rationale: `Structure un propos rigoureux qui répond aux enjeux de "${problem}".` },
            { name: `Rédaction / Direction Littéraire & Design de ${d1}`, deliverable: `Manuscrit finalisé, iconographie et maquette de mise en page`, format: out1, hours: 38, rationale: `Allie qualité d'écriture irréprochable et confort de lecture exemplaire.` },
            { name: `Prépresse, Suivi de Fabrication & Bons à Tirer`, deliverable: `Fichiers PDF/X conformes imprimeur et exemplaire pilote`, format: out2, hours: 16, rationale: `Garantit fidélité chromatique, façonnage soigné et respect des délais.` }
          ],
          visualVibe: 'Papier Munken crème, typographie classique contemporaine et reliure cousue apparente'
        },
        {
          name: `Univers Narratif & Série de Fiction / Récits de Marque pour ${cName}`,
          tagline: `Récits originaux imaginés par ${skillName} pour incarner humainement "${mission}"`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Fiction, Poésie & Storytelling Littéraire',
          features: [
            `Création d'un univers narratif propriétaire captivant et différenciant`,
            `Récits courts, nouvelles ou manifestes poétiques adaptés aux formats lus et audio`,
            `Humanise des sujets techniques complexes du secteur ${sectorName}`,
            `Déclinable en newsletters, podcasts, expositions ou scripts vidéo`
          ],
          tasks: [
            { name: `Bible Littéraire & Développement des Personnages / Thèmes`, deliverable: `Document fondateur de l'univers narratif`, format: `Bible littéraire PDF`, hours: 20, rationale: `Assure cohérence stylistique et profondeur symbolique sur tous les épisodes.` },
            { name: `Écriture des Textes Originaux (${d2})`, deliverable: `Recueil complet révisé et prêt à publier`, format: out1, hours: 34, rationale: `Offre une voix littéraire singulière impossible à copier par des textes génériques.` },
            { name: `Préparation des Déclinaisons Multi-Supports`, deliverable: `Extraits calibrés pour lectures scéniques, réseaux et print`, format: `Pack éditorial multi-formats`, hours: 12, rationale: `Multiplie les points de contact avec le lectorat et les clients.` }
          ],
          visualVibe: 'Pages typographiques aérées, encre profonde et lettrines minimalistes'
        },
        {
          name: `Système de Traduction Littéraire & Adaptation Culturelle de ${cName}`,
          tagline: `Transposition nuancée des récits et ouvrages par ${skillName} pour conquérir ${countryName} et l'international`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Traduction Littéraire & Localisation Culturelle',
          features: [
            `Traduction d'auteur restituant style, rythme, humour et subtilités idiomatiques`,
            `Adaptation culturelle fine respectant les références locales de ${sectorName}`,
            `Glossaire propriétaire garantissant l'homogénéité terminologique sur la durée`,
            `Relecture critique bilingue prête pour impression ou publication numérique`
          ],
          tasks: [
            { name: `Analyse Stylistique & Glossaire Terminologique`, deliverable: `Lexique de référence et note sur les choix de transposition`, format: `Glossaire bilingue structuré`, hours: 16, rationale: `Évite toute traduction littérale maladroite sur les concepts clés.` },
            { name: `Traduction & Adaptation Littéraire Complète`, deliverable: d1, format: out1, hours: 36, rationale: `Préserve intacte la force émotionnelle et persuasive du texte source.` },
            { name: `Édition Critique & Révision Typographique Cible`, deliverable: `Manuscrit final relu selon les normes typographiques du pays cible`, format: out2, hours: 14, rationale: `Garantit une publication irréprochable auprès des lecteurs natifs.` }
          ],
          visualVibe: 'Édition bilingue en regard, filets fins et rigueur philologique'
        },
        {
          name: `Édition Numérique Interactive & Livre Augmenté de ${cName}`,
          tagline: `Plateforme de lecture enrichie (EPUB3, web-roman ou revue interactive) orchestrée par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Édition Numérique & Récit Interactif',
          features: [
            `Lecture fluide adaptée mobile, tablette et liseuse avec typographie soignée`,
            `Annotations enrichies, chapitres audios ou visuels synchronisés`,
            `Système d'abonnement ou de diffusion privée sécurisée pour clients et membres`,
            `Mesure fine de l'engagement des lecteurs par chapitre`
          ],
          tasks: [
            { name: `Architecture Éditoriale Interactive & Maquette EPUB/Web`, deliverable: `Gabarits interactifs et système de navigation chapitrée`, format: `Prototype EPUB3 / Web Reader`, hours: 22, rationale: `Offre un confort de lecture digne d'un livre papier sur tous les écrans.` },
            { name: `Intégration des Textes, Enrichissements & Métadonnées`, deliverable: `Ouvrage numérique complet validé`, format: `EPUB3 / Web App / PDF interactif`, hours: 26, rationale: `Répond aux standards d'accessibilité et de distribution internationale.` },
            { name: `Tests Liseuses & Kit de Diffusion Numérique`, deliverable: `Rapport de compatibilité Apple Books/Kindle/Web & extraits promo`, format: `Archive de distribution prête à publier`, hours: 12, rationale: `Élimine tout bug d'affichage dès le lancement.` }
          ],
          visualVibe: 'Mode liseuse papier numérique, marges généreuses et contrastes reposants'
        },
        {
          name: `Collection de Couvertures, Jaquettes & Identité de Gamme (${d3}) pour ${cName}`,
          tagline: `Architecture graphique éditoriale signée ${skillName} pour un impact immédiat en rayon et en ligne`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Design Éditorial & Couverture',
          features: [
            `Système de grille éditoriale reconnaissable instantanément à distance`,
            `Allie lisibilité vignette web (thumbnail) et richesse tactile en main (vernis, gaufrage)`,
            `Cohérence sur toute une collection d'ouvrages, rapports ou manuels`,
            `Préparation technique complète dos, quatrièmes et finitions spéciales`
          ],
          tasks: [
            { name: `Positionnement Visuel & 3 Pistes Graphiques de Collection`, deliverable: `Planches de recherche couvertures et typographies de titre`, format: `Planches PDF & mockups 3D`, hours: 20, rationale: `Trouve l'équilibre exact entre distinction culturelle et attractivité commerciale.` },
            { name: `Exécution Finale & Déclinaison Multi-Tomes (${d3})`, deliverable: `Couvertures complètes (recto, dos, verso) avec finitions`, format: out1, hours: 26, rationale: `Dote chaque publication d'un statut d'objet désirable.` },
            { name: `Gabarits Réutilisables & Fichiers Imprimeur`, deliverable: `Templates InDesign + PDF prêts à imprimer avec pantones`, format: `Package InDesign & PDF/X-4`, hours: 14, rationale: `Permet de publier les volumes suivants rapidement avec la même rigueur.` }
          ],
          visualVibe: 'Édition littéraire européenne, grandes marges, gaufrage à sec et bleus profonds'
        },
        {
          name: `Revue Culturelle, Livre Blanc d'Idées ou Anthologie Curatée de ${cName}`,
          tagline: `Publication périodique de référence dirigée par ${skillName} sur les enjeux de ${sectorName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Direction Éditoriale & Curation',
          features: [
            `Commissioning d'auteurs, experts et illustrateurs de premier plan`,
            `Élève ${cName} au rang de référence intellectuelle sur "${mission}"`,
            `Format print + digital générant autorité, presse et leads qualifiés`,
            `Ligne éditoriale exigeante loin du contenu promotionnel banal`
          ],
          tasks: [
            { name: `Ligne Éditoriale, Comité & Sélection des Contributeurs`, deliverable: `Manifeste éditorial et liste de commandes d'articles`, format: `Charte éditoriale PDF`, hours: 20, rationale: `Attire des voix légitimes et positionne la publication au plus haut niveau.` },
            { name: `Édition Critique, Réécriture & Coordination Visuelle`, deliverable: `Corpus complet édité, vérifié et titré`, format: `Manuscrits finalisés & bon à mettre en page`, hours: 30, rationale: `Garantit unité de ton et excellence factuelle.` },
            { name: `Lancement Éditorial & Dossier Relations Presse`, deliverable: `Numéro #1 publié + synthèse presse`, format: out2, hours: 14, rationale: `Assure une diffusion immédiate auprès des leaders d'opinion.` }
          ],
          visualVibe: 'Revue culturelle papier épais, colonnes rigoureuses et gravures contemporaines'
        },
        {
          name: `Audit Éditorial, Clarté du Récit & Stratégie de Publication de ${cName}`,
          tagline: `Diagnostic littéraire et éditorial complet par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Conseil Éditorial & Stratégie Narrative',
          features: [
            `Évaluation sans complaisance de la qualité rédactionnelle et narrative existante`,
            `Identification des textes obscurs ou génériques qui freinent l'adhésion`,
            `Charte linguistique et guides stylistiques sur-mesure`,
            `Plan de publication annuel à forte valeur culturelle et commerciale`
          ],
          tasks: [
            { name: `Audit des Textes, Manifestes & Publications Actuelles`, deliverable: `Analyse stylistique et diagnostic de lisibilité`, format: `Rapport d'audit éditorial PDF`, hours: 18, rationale: `Met en évidence comment le langage affecte la crédibilité de ${cName}.` },
            { name: `Rédaction du Stylebook & Bible Tonale`, deliverable: `Guide pratique d'écriture, ton et vocabulaire signature`, format: `Stylebook PDF`, hours: 18, rationale: `Unifie la voix de l'entreprise sur tous ses supports.` },
            { name: `Atelier d'Écriture & Plan d'Action Éditorial`, deliverable: `Séance pratique équipe + calendrier 12 mois`, format: `Kit de formation & roadmap`, hours: 12, rationale: `Élève durablement le niveau de rédaction interne.` }
          ],
          visualVibe: 'Page blanche annotée au crayon bleu, rigueur typographique suisse'
        }
      ];
    } else if (isGraphic) {
      blueprints = [
        {
          name: `Identité Visuelle & Système Typographique Propriétaire (${d1}) de ${cName}`,
          tagline: `Langage graphique et caractères exclusifs façonnés par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Graphisme, Identité & Création Typographique',
          features: [
            `Système visuel et typographique unique libérant ${cName} des polices génériques`,
            `Lisibilité optimale sur écrans mobiles, signalétique urbaine et supports imprimés`,
            `Déclinaison complète : grilles, icônes, palettes et principes de composition`,
            `Cession totale des fichiers maîtres et licences d'exploitation illimitées`
          ],
          tasks: [
            { name: `Recherche Visuelle, Direction Graphique & Dessin (${skillName})`, deliverable: `Système d'esquisses, grilles et essais typographiques`, format: `Planches vectorielles PDF`, hours: 24, rationale: `Fonde une identité immédiatement reconnaissable dans ${sectorName}.` },
            { name: `Production Finale de ${d1}`, deliverable: `Fichiers maîtres complets (fontes OTF/WOFF2 ou charte graphique)`, format: out1, hours: 34, rationale: `Livre un outil graphique professionnel utilisable partout sans frais de licence récurrents.` },
            { name: `Manuel d'Usage & Kit de Composants Prêts à l'Emploi`, deliverable: `Charte graphique complète et templates opérationnels`, format: out2, hours: 14, rationale: `Permet aux équipes internes d'appliquer l'identité sans dérive.` }
          ],
          visualVibe: 'Design graphique suisse rigoureux, contrastes francs bleu cobalt et blanc pur'
        },
        {
          name: `Roman Graphique, BD ou Manga Éducatif & Corporatif (${d2}) de ${cName}`,
          tagline: `Récit séquentiel illustré créé par ${skillName} pour vulgariser et captiver`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Bande Dessinée, Manga & Illustration Séquentielle',
          features: [
            `Explique brillamment "${problem}" et les innovations de ${cName} en format illustré`,
            `Narration visuelle engageante accessible à tous les âges et cultures`,
            `Style graphique singulier : dessin, encrage, colorisation et lettrage faits main/pro`,
            `Édition imprimée collector + version webtoon verticale pour lecture mobile`
          ],
          tasks: [
            { name: `Découpage Séquentiel, Character Design & Storyboard`, deliverable: `Fiches personnages et crayonné complet des planches`, format: `Dossier storyboard PDF`, hours: 24, rationale: `Valide rythme narratif, lisibilité des bulles et force des expressions.` },
            { name: `Dessin Final, Encrage, Couleur & Lettrage (${d2})`, deliverable: `Planches HD 300 DPI prêtes pour impression et web`, format: out1, hours: 40, rationale: `Offre une œuvre illustrée d'auteur impossible à confondre avec du clipart.` },
            { name: `Mise en Page Album Print & Adaptation Webtoon`, deliverable: `PDF imprimeur + épisodes verticaux réseaux sociaux`, format: out2, hours: 14, rationale: `Maximise la portée à la fois en cadeau physique et en diffusion virale.` }
          ],
          visualVibe: 'Ligne claire nerveuse ou lavis expressif, tramage soigné et bulles aérées'
        },
        {
          name: `Bible Visuelle Concept Art & Matte Painting d'Univers de ${cName}`,
          tagline: `Visualisation de mondes, environnements et produits futurs signée ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Concept Art & Visual Development',
          features: [
            `Illustrations environnementales photoréalistes ou picturales des projets de ${cName}`,
            `Clarifie la vision stratégique "${mission}" avant même de construire ou coder`,
            `Référentiel commun précieux pour ingénieurs, architectes, réalisateurs et investisseurs`,
            `Rendus haute résolution calibrés pour présentations, presse et expositions`
          ],
          tasks: [
            { name: `Vignettes Exploratoires & Recherche Atmosphérique`, deliverable: `12 vignettes d'ambiances, éclairages et compositions`, format: `Planches concept art HD`, hours: 20, rationale: `Explore rapidement plusieurs directions spatiales et lumineuses.` },
            { name: `Illustration Maîtresse & ${c2} (Keyframes HD)`, deliverable: d1, format: `Fichiers PSD/PSB multicalques 6K+`, hours: 36, rationale: `Rend tangible la vision de rupture avec un niveau de détail cinématographique.` },
            { name: `Dossier de Direction Artistique & Callouts Techniques`, deliverable: `Vues détaillées matériaux, proportions et éclairages pour production`, format: out2, hours: 14, rationale: `Transmet des indications précises aux équipes 3D, déco ou industrielles.` }
          ],
          visualVibe: 'Échelles monumentales, lumières atmosphériques dramatiques et précision matte painting'
        },
        {
          name: `Série d'Estampes, Sérigraphies & Affiches d'Art (${d3}) pour ${cName}`,
          tagline: `Collection d'illustrations imprimées en série limitée signées ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Illustration Éditoriale & Édition Graphique',
          features: [
            `Visuels iconiques célébrant les réalisations et valeurs de ${cName}`,
            `Impression d'art (sérigraphie, risographie ou giclée) sur papier archive sans acide`,
            `Transforme bureaux, agences et salons en galeries contemporaines`,
            `Pièces numérotées très appréciées des clients VIP et collaborateurs`
          ],
          tasks: [
            { name: `Direction Thématique & Esquisses de la Série`, deliverable: `4 à 6 propositions illustrées cohérentes`, format: `Planches préparatoires PDF`, hours: 20, rationale: `Ancre chaque image dans une métaphore claire du métier de ${cName}.` },
            { name: `Exécution Finale & Séparation des Couches d'Impression`, deliverable: `Fichiers maîtres calibrés pantone/CMJN`, format: out1, hours: 30, rationale: `Garantit des aplats vibrants et une netteté d'impression irréprochable.` },
            { name: `Suivi de Tirage & Certificats de Numérotation`, deliverable: `Bons à tirer et série encadrable prête à offrir`, format: `Tirages signés & certificats`, hours: 14, rationale: `Assure une finition galerie haut de gamme.` }
          ],
          visualVibe: 'Aplats d’encre francs, grain papier coton et géométrie poétique'
        },
        {
          name: `Système d'Illustration Éditoriale & Signalétique Visuelle de ${cName}`,
          tagline: `Bibliothèque d'illustrations modulaires et icônes sur-mesure par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Illustration Systémique & Information Design',
          features: [
            `Remplace les icônes et illustrations banales par un style propriétaire fort`,
            `Clarifie les concepts techniques de ${sectorName} en un coup d'œil`,
            `Exports SVG vectoriels ultra-légers pour web/apps + print grand format`,
            `Règles d'assemblage permettant de créer de nouvelles scènes sans rupture de style`
          ],
          tasks: [
            { name: `Définition du Style Graphique & Grille de Construction`, deliverable: `Spécifications traits, proportions et palette limitée`, format: `Style Guide Illustration PDF`, hours: 18, rationale: `Garantit une harmonie parfaite entre 30 illustrations et interfaces.` },
            { name: `Production du Pack de 20+ Illustrations & Pictogrammes`, deliverable: d1, format: `SVG vectoriels propres & PNG/PDF`, hours: 32, rationale: `Couvre l'ensemble des parcours clés, manuels et écrans de ${cName}.` },
            { name: `Documentation & Kit Figma / Vectoriel Éditable`, deliverable: `Bibliothèque organisée par catégories d'usage`, format: `Librairie Figma / SVG`, hours: 10, rationale: `Intégration immédiate par les équipes produit et marketing.` }
          ],
          visualVibe: 'Trait vectoriel sensible, palette restreinte à fort contraste et clarté immédiate'
        },
        {
          name: `Habillage Graphique Packaging & Merchandising Illustré de ${cName}`,
          tagline: `Création visuelle haute attraction appliquée aux produits physiques par ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Graphisme Packaging & Édition Matérielle',
          features: [
            `Transforme chaque emballage, sac ou coffret en œuvre graphique mémorable`,
            `Valorise la qualité perçue dès le premier regard en rayon ou à la livraison`,
            `Intégration soignée des contraintes réglementaires, codes-barres et mentions`,
            `Prêt pour impression offset, flexographie ou découpe laser`
          ],
          tasks: [
            { name: `Exploration Graphique sur Volume 3D & Gabarits`, deliverable: `3 axes créatifs appliqués sur maquettes 3D réalistes`, format: `Rendus packaging 3D & PDF`, hours: 20, rationale: `Valide la lisibilité sous tous les angles avant impression.` },
            { name: `Mise au Net Typographique & Illustrative sur Tracés`, deliverable: `Fichiers d'exécution complets sur plans de coupe`, format: out1, hours: 28, rationale: `Supprime tout risque d'erreur de pli, fond perdu ou surimpression.` },
            { name: `Prépresse & Contrôle Cromalin Imprimeur`, deliverable: `Fichiers PDF/X-1a vérifiés et dossier technique finitions`, format: out2, hours: 12, rationale: `Garantit un rendu conforme en usine dès le premier tirage.` }
          ],
          visualVibe: 'Détails typographiques soignés, dorure à chaud et illustration narrative'
        },
        {
          name: `Audit Graphique, Typographique & Direction Visuelle de ${cName}`,
          tagline: `Analyse experte et plan de refonte graphique pilotés par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Conseil Graphique & Direction Visuelle',
          features: [
            `Diagnostic complet des failles typographiques, hiérarchiques et chromatiques`,
            `Plan de mise en cohérence immédiate entre supports print et digitaux`,
            `Recommandations de fontes, grilles et styles illustratifs adaptés à ${sectorName}`,
            `Atelier de sensibilisation à la qualité graphique pour les équipes`
          ],
          tasks: [
            { name: `Audit Visuel des Supports Existants`, deliverable: `Cartographie critique des incohérences graphiques`, format: `Dossier d'audit comparatif PDF`, hours: 16, rationale: `Identifie rapidement pourquoi les supports actuels manquent d'impact.` },
            { name: `Manifeste Graphique & Pistes d'Évolution`, deliverable: `Recommandations illustrées et planches de direction`, format: `Recommandation stratégique PDF`, hours: 18, rationale: `Trace une voie claire sans tout jeter inutilement.` },
            { name: `Kit de Recommandations Pratiques & Coaching`, deliverable: `Check-list qualité graphique interne`, format: `Guide pratique PDF`, hours: 10, rationale: `Élève le niveau d'exigence visuelle au quotidien.` }
          ],
          visualVibe: 'Mise en page critique comparative, repères de grille et bleus techniques'
        }
      ];
    } else if (isGaming) {
      blueprints = [
        {
          name: `Expérience Ludique Interactive & Serious Game (${d1}) de ${cName}`,
          tagline: `Système de jeu ou simulation interactive conçu par ${skillName} pour engager et former`,
          classification: 'TECH PRODUCT',
          category: 'Game Design & Expériences Interactives',
          features: [
            `Mécaniques ludiques calibrées pour résoudre "${problem}" par l'engagement actif`,
            `Architecture systémique mobilisant ${c1.toLowerCase()} et ${c2.toLowerCase()}`,
            `Jouable directement sur navigateur WebGL, mobile ou borne événementielle`,
            `Télémétrie éthique mesurant progression, rétention et maîtrise des concepts`
          ],
          tasks: [
            { name: `Game Design Document (GDD) & Boucles de Gameplay (${skillName})`, deliverable: `GDD complet, courbes d'équilibrage et prototypes papier/flux`, format: out2, hours: 24, rationale: `Garantit que le jeu est immédiatement compréhensible et gratifiant.` },
            { name: `Prototypage Interactif & Production de ${d1}`, deliverable: `Build jouable intégrant mécaniques clés, 3D/2D et UX`, format: out1, hours: 38, rationale: `Matérialise l'expérience interactive prête pour tests réels.` },
            { name: `Playtests, Équilibrage & Packaging Multi-Plateforme`, deliverable: `Rapport de playtest et build optimisé 60 FPS`, format: `Build WebGL/Executable + Rapport QA`, hours: 16, rationale: `Élimine toute frustration joueur et assure fluidité maximale.` }
          ],
          visualVibe: 'UI diegétique soignée, éclairage temps réel UE5/Unity et géométrie interactive'
        },
        {
          name: `Jumeau Spatial 3D Temps Réel & Level Architecture (${d2}) de ${cName}`,
          tagline: `Environnement 3D navigable à 60 FPS conçu par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Level Design, Environnements 3D & Temps Réel',
          features: [
            `Exploration libre et intuitive des installations, produits ou univers de ${cName}`,
            `Guidage spatial naturel par l'architecture, la lumière et les lignes de vue`,
            `Modélisation optimisée PBR compatible Unreal Engine, Unity et Web3D`,
            `Idéal pour démonstrations commerciales immersives, salons et formation sécurité`
          ],
          tasks: [
            { name: `Blockout Spatial, Métriques & Flux de Circulation`, deliverable: `Maquette jouable grise validant échelles et lisibilité`, format: `Fichier Level Blockout & diagramme flux`, hours: 22, rationale: `Valide l'ergonomie spatiale avant tout habillage artistique coûteux.` },
            { name: `Modélisation Environnement, Shaders & Éclairage (${d2})`, deliverable: `Scène 3D complète texturée et éclairée en temps réel`, format: out1, hours: 36, rationale: `Crée un réalisme ou une direction stylisée saisissante sans chute de framerate.` },
            { name: `Optimisation LOD/Draw-Calls & Packaging Visite`, deliverable: `Application exécutable fluide + visite guidée caméra`, format: `Build Desktop/Web + Vidéo 4K`, hours: 14, rationale: `Fonctionne sans accroc sur matériel standard client.` }
          ],
          visualVibe: 'Éclairage volumétrique temps réel, shaders PBR fins et cadrages immersifs'
        },
        {
          name: `Personnages, Mascottes Rigguées & Pack d'Animation 2D/3D de ${cName}`,
          tagline: `Créatures, avatars ou systèmes animés prêts pour production façonnés par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Character Art, Rigging & Animation',
          features: [
            `Personnage ou avatar iconique incarnant l'esprit et les valeurs de ${cName}`,
            `Rig modulaire propre avec contrôles faciaux et physiques prêts à animer`,
            `Librairie d'animations bouclées réutilisables (web, vidéo, jeu, AR)`,
            `Topologie propre respectant les standards de déformation cinéma et jeu vidéo`
          ],
          tasks: [
            { name: `Modélisation / Design Personnage & Topologie`, deliverable: `Modèle sculpté, retopologisé et déplié UV avec textures PBR`, format: `FBX / GLB / Textures 4K`, hours: 28, rationale: `Assure rendu impeccable et légèreté temps réel.` },
            { name: `Rigging Squelettique, Skinning & Contrôleurs`, deliverable: `Rig complet testé sans artefacts de déformation`, format: `Rig Maya/Blender/Engine-ready`, hours: 26, rationale: `Permet aux animateurs ou moteurs de poser le personnage instantanément.` },
            { name: `Production du Pack d'Animations Clés`, deliverable: `6 à 10 cycles d'animation exportés et intégrés`, format: out1, hours: 22, rationale: `Donne immédiatement vie et personnalité à la mascotte ou avatar.` }
          ],
          visualVibe: 'Silhouette charismatique, matériaux stylisés expressifs et animation fluide'
        },
        {
          name: `Installation Interactive Physique & Art Génératif (${d3}) pour ${cName}`,
          tagline: `Sculpture lumineuse, totem voxel/pixel ou mur réactif programmé par ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Creative Coding & Installations Phygitales',
          features: [
            `Réagit en temps réel aux mouvements des visiteurs ou aux données de ${cName}`,
            `Esthétique artistique avant-gardiste (matrices LED, capteurs LiDAR, projections)`,
            `Matérialise physiquement les données ou la mission "${mission}"`,
            `Pôle d'attraction photographié et partagé spontanément sur les réseaux`
          ],
          tasks: [
            { name: `Design Génératif, Shaders & Protocole Capteurs`, deliverable: `Moteur visuel temps réel réactif (TouchDesigner/GLSL/p5)`, format: `Patch/Code source génératif`, hours: 26, rationale: `Crée un langage visuel vivant jamais répétitif.` },
            { name: `Intégration Matérielle & Calibrage In Situ`, deliverable: `Installation connectée testée avec capteurs et éclairage`, format: `Système phygitale opérationnel`, hours: 28, rationale: `Garantit réactivité sous 20ms et robustesse en exposition publique.` },
            { name: `Interface de Contrôle & Documentation Maintenance`, deliverable: `Panneau d'allumage/extinction automatique 1 clic`, format: out2, hours: 12, rationale: `Exploitable quotidiennement par le personnel d'accueil sans compétence code.` }
          ],
          visualVibe: 'Particules génératives cobalt sur matrices sombres, voxel art lumineux'
        },
        {
          name: `Système de Narration Interactive & Lore Engine de ${cName}`,
          tagline: `Architecture d'histoires à choix et dialogues dynamiques écrite par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Narrative Design & Systèmes Interactifs',
          features: [
            `Transforme manuels, formations ou découvertes produits en récits à choix multiples`,
            `Personnalisation automatique du parcours selon les décisions de l'utilisateur`,
            `Export structuré JSON/Ink intégrable directement dans toute app ou moteur de jeu`,
            `Augmente drastiquement la mémorisation des messages clés`
          ],
          tasks: [
            { name: `Architecture Narrative & Arbre des Conséquences`, deliverable: `Graphe complet des scènes, variables et embranchements`, format: `Graphe Articy/Ink/JSON`, hours: 20, rationale: `Évite les impasses narratives et assure des choix porteurs de sens.` },
            { name: `Écriture Interactive des Scènes & Dialogues`, deliverable: `Corpus complet de textes et réactions conditionnelles`, format: `Scripts JSON / Ink documentés`, hours: 28, rationale: `Donne rythme, justesse de ton et rejouabilité.` },
            { name: `Prototype Web Testable & QA Narrative`, deliverable: `Lecteur interactif permettant de valider tous les chemins`, format: `Prototype jouable navigateur`, hours: 14, rationale: `Valide 100% des embranchements avant mise en production.` }
          ],
          visualVibe: 'Cartographies nodales nettes, typographie monospace et fiches personnages'
        },
        {
          name: `Figurine Collector, Diorama Voxel/3D ou Jeu de Plateau de ${cName}`,
          tagline: `Transposition physique tangible d'un univers créatif conçue par ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Objets Dérivés 3D, Voxel & Édition Physique',
          features: [
            `Modèles sculptés prêts pour impression 3D haute résolution résine/métal ou moulage`,
            `Packaging thématique et règles de jeu ou socle NFC interactif inclus`,
            `Crée un objet de collection fidélisant clients, jeunes talents et communauté`,
            `Valorise le savoir-faire de ${sectorName} sous forme ludique et tactile`
          ],
          tasks: [
            { name: `Design des Pièces & Préparation Technique Impression 3D`, deliverable: `Modèles étanches (watertight), découpés et clavetés`, format: `Fichiers STL / OBJ haute précision`, hours: 24, rationale: `Garantit une impression sans défaut structurel ni fragilité.` },
            { name: `Prototype Physique Peint / Fini & Tests Assemblage`, deliverable: `Tirage pilote fini et validé en main`, format: `Objet physique prototype + photos studio`, hours: 22, rationale: `Vérifie proportions, finesse des détails et solidité.` },
            { name: `Dossier de Série & Emballage Collector`, deliverable: `Gabarit boîte et notice accompagnante`, format: out2, hours: 12, rationale: `Prêt pour lancement boutique ou dotation VIP.` }
          ],
          visualVibe: 'Rendu résine mate haute définition, géométrie voxel nette ou sculpture détaillée'
        },
        {
          name: `Audit Gamification, Pipeline 3D & Engagement Interactif de ${cName}`,
          tagline: `Diagnostic technique et créatif par ${skillName} pour optimiser vos expériences immersives`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Conseil Game Design & Tech Art',
          features: [
            `Revue critique des boucles d'engagement, performances 3D et ergonomie ludique`,
            `Détection des goulots GPU/CPU et points d'abandon utilisateur`,
            `Feuille de route technique pour passer à la 3D temps réel ou gamification utile`,
            `Ateliers pratiques de design systémique pour vos équipes`
          ],
          tasks: [
            { name: `Audit Systémique, UX Ludique & Performance Tech Art`, deliverable: `Rapport détaillé d'optimisation et profilage`, format: `Rapport d'audit technique PDF`, hours: 18, rationale: `Évite de gamifier superficiellement et débloque la fluidité temps réel.` },
            { name: `Architecture Recommandée & PoC d'Amélioration`, deliverable: `Maquette de correction sur une boucle ou scène clé`, format: `Prototype démontrable & specs`, hours: 20, rationale: `Prouve par l'exemple le gain d'engagement ou de framerate.` },
            { name: `Restitution Équipe & Plan de Déploiement`, deliverable: `Roadmap chiffrée et bonnes pratiques pipeline`, format: `Présentation & Playbook PDF`, hours: 10, rationale: `Sécurise les futurs investissements interactifs de ${cName}.` }
          ],
          visualVibe: 'Graphes de framerate, wireframes 3D propres et schémas de boucles de gameplay'
        }
      ];
    } else if (isProductSpatial) {
      blueprints = [
        {
          name: `Produit / Objet Signature Éco-Conçu (${d1}) pour ${cName}`,
          tagline: `Design industriel, mobilier ou sensoriel conçu par ${skillName} pour répondre à "${problem}"`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Design Produit, Mobilier & Expérience Sensorielle',
          features: [
            `Conception holistique alliant ergonomie, esthétique intemporelle et ${c1.toLowerCase()}`,
            `Matériaux bio-sourcés, recyclés ou nobles choisis pour durer dans ${sectorName}`,
            `Différenciation sensorielle et fonctionnelle immédiate face aux offres standards`,
            `Dossier d'exécution complet prêt pour prototypage rapide ou usinage`
          ],
          tasks: [
            { name: `Recherche d'Usages, Croquis & Intentions Matérielles (${skillName})`, deliverable: `Cahier de concepts, ergonomie et palette matières`, format: `Dossier d'exploration PDF & esquisses`, hours: 22, rationale: `Ancre le produit dans les gestes réels des utilisateurs de ${cName}.` },
            { name: `Modélisation / Formulation Détaillée de ${d1}`, deliverable: `Plans / formules maîtres et prototype physique échelle 1`, format: out1, hours: 36, rationale: `Valide proportions, confort ou signature sensorielle en situation réelle.` },
            { name: `Dossier Technique d'Industrialisation & Éco-Bilan`, deliverable: `Nomenclature complète (BOM), tolérances et fournisseurs`, format: out2, hours: 16, rationale: `Garantit coût cible maîtrisé et fabricabilité sans accroc.` }
          ],
          visualVibe: 'Design industriel pur, aluminium anodisé, bois clair et textures sensorielles'
        },
        {
          name: `Système d'Espace, Aménagement & Pavillon Sensoriel (${d2}) de ${cName}`,
          tagline: `Architecture intérieure, paysagère ou spatiale imaginée par ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Architecture d’Intérieur, Paysage & Espace',
          features: [
            `Réorganisation fluide des volumes supprimant congestion et stress liés à "${problem}"`,
            `Intégration biophilique, acoustique, lumineuse et olfactive cohérente`,
            `Mobilier modulaire adaptable aux usages évolutifs de ${cName}`,
            `Plans techniques prêts pour consultation des corps d'état`
          ],
          tasks: [
            { name: `Relevé Spatial, Zonage & Concept d'Ambiance`, deliverable: `Plans d'implantation 2D et planches matériaux/végétaux/lumières`, format: `Plans DWG/PDF & Moodboards`, hours: 24, rationale: `Optimise chaque mètre carré pour le confort humain et l'efficacité.` },
            { name: `Modélisation 3D Photoréaliste & Détails sur-Mesure (${d2})`, deliverable: `Vues 3D haute définition et carnets de détails menuiserie/paysage`, format: out1, hours: 32, rationale: `Permet aux décideurs de se projeter fidèlement avant travaux.` },
            { name: `Cahier des Clauses Techniques (CCTP) & Suivi Prescripteur`, deliverable: `Descriptif par lot et calendrier d'aménagement`, format: out2, hours: 14, rationale: `Sécurise budget et qualité d'exécution sur chantier.` }
          ],
          visualVibe: 'Lumière naturelle zénithale, matières minérales chaudes et végétation architecturée'
        },
        {
          name: `Packaging Structurel Zéro-Déchet & Expérience d'Ouverture (${d3}) pour ${cName}`,
          tagline: `Architecture d'emballage protectrice et mémorable dessinée par ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Packaging Structurel & Éco-Design',
          features: [
            `Structure monomatière recyclable ou réutilisable sans mousse plastique`,
            `Cinématique d'ouverture théâtrale valorisant le produit dès la première seconde`,
            `Optimisation logistique réduisant le volume transporté et la casse`,
            `Tracés vectoriels exacts prêts pour outillage de découpe industriel`
          ],
          tasks: [
            { name: `Étude Mécanique de Protection & Cinématique d'Ouverture`, deliverable: `Maquettes en carton blanc (white samples) testées aux chocs`, format: `Prototypes physiques & plans CAO découpe`, hours: 22, rationale: `Protège le contenu tout en supprimant le suremballage superflu.` },
            { name: `Finalisation des Tracés & Finitions Tactiles (${d3})`, deliverable: `Fichiers dielines exacts avec gaufrages, fenêtres et vernis`, format: out1, hours: 26, rationale: `Prêt pour lancement direct sur chaîne de découpe et impression.` },
            { name: `Validation Chaîne Logistique & Bilan Environnemental`, deliverable: `Tests de palettisation et fiche d'allègement carbone`, format: `Rapport d'essai & fiche RSE`, hours: 12, rationale: `Réduit coûts d'expédition et améliore le score écologique de ${cName}.` }
          ],
          visualVibe: 'Carton structuré brut haute densité, géométrie origami précise et lignes sobres'
        },
        {
          name: `Signature Sensorielle (Parfum d'Espace ou Expérience Culinaire) de ${cName}`,
          tagline: `Création olfactive ou gastronomique exclusive signée ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Design Olfactif & Expérience Culinaire',
          features: [
            `Création d'une signature sensorielle unique gravant ${cName} dans la mémoire émotionnelle`,
            `Formulation sûre, traçable et conforme IFRA / normes alimentaires strictes`,
            `Déployable en accueil client, coffrets VIP, événements ou rituels de marque`,
            `Incarne sensuellement les valeurs et l'origine de ${sectorName}`
          ],
          tasks: [
            { name: `Brief Sensoriel, Sourcing Ingrédients & Essais Préliminaires`, deliverable: `3 accords olfactifs ou bouchées/protocoles culinaires tests`, format: `Coffret d'essais & fiches descriptives`, hours: 22, rationale: `Traduit les valeurs immatérielles de la marque en sensations concrètes.` },
            { name: `Formulation Maîtresse & Mise au Point Finale (${d1})`, deliverable: `Formule exclusive calibrée + protocole de diffusion/service`, format: out1, hours: 30, rationale: `Assure stabilité, finesse d'évolution et innocuité totale.` },
            { name: `Dossier Réglementaire & Guide de Déploiement Événementiel`, deliverable: `Fiches sécurité/allergènes (FDS/IFRA) et rituel d'accueil`, format: out2, hours: 14, rationale: `Garantit déploiement irréprochable sur tous marchés.` }
          ],
          visualVibe: 'Flaconnage apothicaire minimaliste, matières botaniques et lumière ambrée'
        },
        {
          name: `Configurateur 3D Interactif & Jumeau Produit/Espace de ${cName}`,
          tagline: `Plateforme de personnalisation en temps réel des créations de ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Visualisation Produit & Design Paramétrique',
          features: [
            `Permet aux clients de ${cName} de configurer finitions, matériaux ou aménagements en ligne`,
            `Génération automatique des côtes et devis techniques`,
            `Accélère la prise de décision B2B et réduit les allers-retours commerciaux`,
            `Basé directement sur les modèles CAO/3D authentiques du produit`
          ],
          tasks: [
            { name: `Optimisation des Modèles CAO vers Maillages Web 3D`, deliverable: `Bibliothèque de composants et shaders matériaux réalistes`, format: `GLTF / GLB + Textures PBR`, hours: 24, rationale: `Conserve précision industrielle tout en chargeant en 2 secondes.` },
            { name: `Prototypage de l'Interface de Configuration`, deliverable: `Application web interactive de choix variantes et vues 360°`, format: `Prototype Web 3D testable`, hours: 26, rationale: `Offre une expérience tactile fluide même sur smartphone.` },
            { name: `Spécifications Export Devis & Fiches Produits`, deliverable: `Générateur automatique de récapitulatif PDF pour le client`, format: `Spécifications & intégration`, hours: 12, rationale: `Transforme l'exploration en commande qualifiée.` }
          ],
          visualVibe: 'Interface studio blanc pur, reflets matériaux haute précision et lignes cotées'
        },
        {
          name: `Kit Mobilier Modulaire & Station d'Accueil Éco-Conçue pour ${cName}`,
          tagline: `Dispositif physique réconfigurable développé par ${skillName} pour les sites de ${cName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Mobilier & Signalétique Terrain',
          features: [
            `Modules assemblables sans outils complexes s'adaptant à chaque point de service`,
            `Améliore confort d'attente, lisibilité d'orientation et ergonomie du personnel`,
            `Intégration soignée des câbles, éclairages doux et espaces d'information`,
            `Réparable pièce par pièce pour une durée de vie supérieure à 10 ans`
          ],
          tasks: [
            { name: `Étude Ergonomique & Architecture Modulaire`, deliverable: `Plans d'ensemble et schémas de configurations multiples`, format: `Plans 3D/CAD & vues d'usage`, hours: 22, rationale: `Répond avec une seule gamme à des locaux de tailles très diverses.` },
            { name: `Prototype Fonctionnel Échelle 1:1`, deliverable: `Module complet assemblé et testé par des usagers réels`, format: `Prototype physique & dossier retours`, hours: 30, rationale: `Valide robustesse des assemblages, stabilité et facilité de nettoyage.` },
            { name: `Cahier de Fabrication & Notice de Montage`, deliverable: `Plans d'usinage CNC/menuiserie et guide visuel`, format: out2, hours: 14, rationale: `Permet fabrication locale à moindre coût de transport.` }
          ],
          visualVibe: 'Chêne massif clair, acier thermolaqué bleu nuit et assemblages visibles précis'
        },
        {
          name: `Audit d'Éco-Conception, Ergonomie & Expérience Sensorielle de ${cName}`,
          tagline: `Diagnostic terrain complet mené par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Audit Design, Matériaux & Sensoriel',
          features: [
            `Analyse critique des produits, emballages et espaces existants de ${cName}`,
            `Quantification des gisements de simplification matières et réduction déchets`,
            `Identification des frictions d'usage physique ou sensorielle`,
            `Feuille de route priorisée avec gains économiques et écologiques chiffrés`
          ],
          tasks: [
            { name: `Audit Matières, Usages & Parcours Physique`, deliverable: `Diagnostic illustré des points de rupture actuels`, format: `Rapport d'audit terrain PDF`, hours: 18, rationale: `Met à jour les coûts cachés de non-qualité et de gaspillage.` },
            { name: `Matrice de Substitution Matériaux & Pistes Design`, deliverable: `Sélection d'alternatives durables et esquisses correctives`, format: `Cahier de solutions PDF + échantillons`, hours: 20, rationale: `Propose des améliorations concrètes applicables dès le prochain cycle.` },
            { name: `Restitution Stratégique & Briefing Équipes`, deliverable: `Présentation direction et priorisation ROI/RSE`, format: `Support exécutif PDF`, hours: 10, rationale: `Facilite la décision d'investissement sur les chantiers les plus rentables.` }
          ],
          visualVibe: 'Analyse comparative matériaux, schémas ACV épurés et typographie technique'
        }
      ];
    } else if (isAdvertisingBrand) {
      blueprints = [
        {
          name: `Campagne de Création & Manifeste de Marque (${d1}) de ${cName}`,
          tagline: `Concept publicitaire fédérateur imaginé par ${skillName} pour propulser "${mission}"`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Direction de Création & Campagne Publicitaire',
          features: [
            `Grande idée créative centrale répondant frontalement à "${problem}"`,
            `Accroches mémorables, storytelling percutant et visuels iconiques`,
            `Déclinaison cohérente presse, affichage OOH, vidéo, social et prise de parole`,
            `Différenciation radicale dans le paysage concurrentiel de ${sectorName}`
          ],
          tasks: [
            { name: `Plateforme Créative, Insight & Territoires (${skillName})`, deliverable: `3 concepts de campagne forts avec manifeste et accroches`, format: `Deck créatif PDF`, hours: 22, rationale: `Trouve l'angle culturel juste qui fait parler de ${cName}.` },
            { name: `Production du Kit Maître de Campagne (${d1})`, deliverable: `Key visuals, films scripts/copies et formats principaux`, format: out1, hours: 32, rationale: `Fournit des créations immédiatement déployables sur les médias clés.` },
            { name: `Toolkits de Déclinaison Internationale (${countryName})`, deliverable: `Gabarits adaptables et guide d'adaptation locale`, format: out2, hours: 14, rationale: `Maintient la puissance créative sur tous les canaux et marchés.` }
          ],
          visualVibe: 'Affiches grand format audacieuses, typographie manifeste et contraste fort'
        },
        {
          name: `Design System & Produit UX/UI Haute Conversion (${d2}) pour ${cName}`,
          tagline: `Interface claire, humaine et sans friction conçue par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'UX/UI Design & Architecture d’Expérience',
          features: [
            `Parcours utilisateurs simplifiés réduisant immédiatement l'abandon lié à "${problem}"`,
            `Système de composants modulaire documenté et accessible (WCAG AA/AAA)`,
            `Micro-interactions signifiantes et clarté hiérarchique exemplaire`,
            `Prototype interactif testé auprès de vrais utilisateurs avant développement`
          ],
          tasks: [
            { name: `Recherche Utilisateur, Parcours & Architecture d'Information`, deliverable: `Wireframes cliquables et carte des parcours critiques`, format: `Figma Flows & Prototypes`, hours: 22, rationale: `Valide la fluidité logique avant d'investir dans le design final.` },
            { name: `Design UI Haute Fidélité & Design Tokens (${d2})`, deliverable: `Écrans maîtres responsive + bibliothèque de composants`, format: out1, hours: 34, rationale: `Accélère le développement front-end et unifie la qualité visuelle.` },
            { name: `Tests d'Usabilité & Handoff Développeurs`, deliverable: `Rapport de tests utilisateurs et spécifications d'intégration`, format: `Figma Specs & Rapport UX`, hours: 14, rationale: `Assure zéro écart entre maquette validée et produit en ligne.` }
          ],
          visualVibe: 'Interfaces épurées à grille suisse, blanc pur, ardoise et bleu royal #2563EB'
        },
        {
          name: `Système Motion Graphics & Identité Cinétique (${d3}) de ${cName}`,
          tagline: `Animation graphique 2D/3D et habillage dynamique créés par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Motion Design & Identité Animée',
          features: [
            `Donne vie au logo, aux données et aux explications produits en mouvement fluide`,
            `Paquet de templates réutilisables (After Effects / Lottie / Rive) pour équipes internes`,
            `Rend intelligibles en 30 secondes les mécanismes techniques de ${sectorName}`,
            `Compatible web ultra-léger, écrans d'accueil et réseaux sociaux`
          ],
          tasks: [
            { name: `Principes de Mouvement & Storyboard Cinétique`, deliverable: `Charte de mouvement (courbes, rythmes) et animatique`, format: `Animatique vidéo & Motion Guide`, hours: 20, rationale: `Crée une signature gestuelle propre à la marque même sans logo visible.` },
            { name: `Production du Film Motion & Pack Lottie/Broadcast (${d3})`, deliverable: `Animations maîtresses 4K + icônes/transitions web vectorielles`, format: out1, hours: 32, rationale: `Combine prestige visuel 4K et légèreté web native.` },
            { name: `Livraison Templates Éditables & Documentation`, deliverable: `Projets After Effects/Rive propres et guide d'export`, format: out2, hours: 12, rationale: `Autonomise les équipes sur les besoins vidéo hebdomadaires.` }
          ],
          visualVibe: 'Cinétique géométrique fluide, aplats vectoriels nets et 3D abstraite élégante'
        },
        {
          name: `Souveraineté de Marque : Plateforme Stratégique & Brand Book de ${cName}`,
          tagline: `Refondation identitaire complète dirigée par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Stratégie de Marque & Design Identity',
          features: [
            `Positionnement clair, promesse différenciante et architecture de gamme`,
            `Système visuel complet et voix rédactionnelle harmonisés`,
            `Dote ${cName} d'une stature institutionnelle capable de convaincre grands comptes`,
            `Bible de marque claire utilisable par tout prestataire dans le monde`
          ],
          tasks: [
            { name: `Entretiens Direction, Audit Concurrentiel & Positionnement`, deliverable: `Plateforme de marque et territoire de valeur`, format: `Deck stratégique PDF`, hours: 20, rationale: `Distingue nettement ${cName} de ses concurrents directs.` },
            { name: `Création du Système Identitaire Visuel & Verbal`, deliverable: d1, format: out1, hours: 34, rationale: `Aligne chaque signe visuel et chaque mot sur l'ambition "${mission}".` },
            { name: `Rédaction du Brand Book & Kit de Déploiement`, deliverable: `Manuel complet de gouvernance de marque + assets sources`, format: out2, hours: 16, rationale: `Assure l'unité de marque sur le long terme.` }
          ],
          visualVibe: 'Architecture identitaire institutionnelle, grille rigoureuse et matières nobles'
        },
        {
          name: `Dispositif d'Affichage Phygital & Vitrine Événementielle OOH pour ${cName}`,
          tagline: `Installation urbaine, salon ou pop-up publicitaire imaginée par ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Publicité Expérientielle & Affichage',
          features: [
            `Structure physique ou totem urbain à très fort impact visuel dans l'espace public`,
            `Interaction tactile, QR/NFC ou effet optique captant les passants`,
            `Transforme une campagne média en rencontre physique mémorable`,
            `Adapté aux lieux stratégiques et salons majeurs de ${countryName}`
          ],
          tasks: [
            { name: `Concept Expérientiel OOH & Maquettes d'Implantation`, deliverable: `Rendus 3D en situation urbaine/salon et mécanique d'interaction`, format: `Dossier créatif & rendus 3D`, hours: 22, rationale: `Garantit l'effet "arrêt du regard" et la viralité organique.` },
            { name: `Direction Artistique d'Exécution & Plans Techniques`, deliverable: `Fichiers d'impression grand format et spécifications structure`, format: `PDF grand format & plans techniques`, hours: 26, rationale: `Assure sécurité, lisibilité à 20 mètres et finition irréprochable.` },
            { name: `Protocole d'Activation & Mesure de Trafic`, deliverable: `Kit de déploiement terrain et suivi des interactions`, format: `Playbook d'activation PDF`, hours: 12, rationale: `Relie l'impact physique aux conversions concrètes.` }
          ],
          visualVibe: 'Impact urbain monumental, typographie géante lisible et lumière intégrée'
        },
        {
          name: `Kit Conception-Rédaction & Page Expérience Produit à Fort Impact de ${cName}`,
          tagline: `Storytelling commercial, UX writing et démonstrateur créatif signés ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Copywriting Stratégique & Expérience Digitale',
          features: [
            `Messages limpides transformant des bénéfices complexes en évidence client`,
            `Page interactive ou micro-site vitrine conçu pour convertir les décideurs`,
            `Micro-copies d'interface rassurantes levant chaque objection d'achat`,
            `Structure narrative optimisée pour la lecture rapide et le référencement`
          ],
          tasks: [
            { name: `Audit Sémantique, Angles d'Attaque & Structure Narrative`, deliverable: `Wireframe narratif complet et propositions de titres clés`, format: `Prototype rédactionnel & flux`, hours: 18, rationale: `Met le problème client au cœur dès les 5 premières secondes.` },
            { name: `Rédaction Complète, UX Writing & Direction Visuelle`, deliverable: `Textes définitifs + maquettes de présentation haute fidélité`, format: out1, hours: 26, rationale: `Allie précision des mots et élégance de mise en scène.` },
            { name: `Variantes A/B & Kit Annonces Associées`, deliverable: `Déclinaisons accroches pour campagnes et présentations ventes`, format: out2, hours: 12, rationale: `Permet d'optimiser immédiatement le taux de transformation.` }
          ],
          visualVibe: 'Éditorial digital épuré, hiérarchie typographique radicale et espace blanc'
        },
        {
          name: `Audit de Perception de Marque, UX & Direction de Création de ${cName}`,
          tagline: `Revue experte et plan d'action créatif par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Audit Créatif & Stratégie Marque',
          features: [
            `Diagnostic 360° de la cohérence marque, publicité et ergonomie digitale`,
            `Repérage des messages confus, interfaces datées et opportunités créatives`,
            `Plan de priorisation rapide (quick wins à 30 jours + refonte structurante)`,
            `Accompagnement de direction artistique auprès des équipes internes`
          ],
          tasks: [
            { name: `Audit Marque, Campagnes & Parcours Numériques`, deliverable: `Scorecard créative et diagnostic sans concession`, format: `Rapport d'audit exécutif PDF`, hours: 18, rationale: `Révèle exactement où la valeur perçue de ${cName} est diluée.` },
            { name: `Feuille de Route Créative & Recommandations`, deliverable: `Plan d'évolution créative sur 6 mois illustré`, format: `Roadmap stratégique PDF`, hours: 18, rationale: `Aligne budget marketing et résultats mesurables.` },
            { name: `Atelier Direction Artistique & Briefs Modèles`, deliverable: `Séance de travail équipe et canevas de briefs créatifs`, format: `Toolkit direction créative PDF`, hours: 10, rationale: `Élève durablement la qualité des futures commandes créatives.` }
          ],
          visualVibe: 'Matrice de positionnement claire, captures annotées et synthèse exécutive'
        }
      ];
    } else if (isArchHeritage) {
      blueprints = [
        {
          name: `Pavillon Bioclimatique & Architecture Modulaire (${d1}) pour ${cName}`,
          tagline: `Projet architectural bas-carbone conçu par ${skillName} en réponse à "${problem}"`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Architecture Structurelle & Bioclimatique',
          features: [
            `Enveloppe passive optimisant ventilation naturelle, lumière et confort thermique`,
            `Matériaux géo-sourcés ou bois d'ingénierie réduisant massivement l'empreinte carbone`,
            `Circulation spatiale fluide conçue autour des usages réels de ${cName}`,
            `Modélisation BIM complète prête pour études d'exécution et permis`
          ],
          tasks: [
            { name: `Esquisse Architecturale, Programme & Étude Climatique (${skillName})`, deliverable: `Esquisses spatiales, coupes solaires et programme fonctionnel`, format: `Dossier d'esquisse PDF & diagrammes`, hours: 26, rationale: `Intègre climat local de ${countryName} et besoins opérationnels dès le trait initial.` },
            { name: `Modélisation BIM & Plans Architecturaux (${d1})`, deliverable: `Maquette BIM 3D et jeu complet de plans cotés`, format: out1, hours: 40, rationale: `Coordonne structure, fluides et architecture sans conflit sur chantier.` },
            { name: `Dossier Technique Matériaux & Faisabilité Réglementaire`, deliverable: `Notices descriptives, bilan carbone et pièces permis`, format: out2, hours: 18, rationale: `Sécurise autorisations administratives et budget construction.` }
          ],
          visualVibe: 'Architecture contemporaine bois-pierre, ombres portées nettes et végétation intégrée'
        },
        {
          name: `Scénographie d'Exposition & Parcours Muséal (${d2}) de ${cName}`,
          tagline: `Mise en espace narrative et muséographique orchestrée par ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Muséographie & Scénographie d’Exposition',
          features: [
            `Chorégraphie des flux visiteurs évitant toute congestion autour des pièces phares`,
            `Vitrines, socles et éclairages conservatoires protégeant œuvres et prototypes`,
            `Graphisme didactique bilingue et dispositifs de médiation accessibles à tous`,
            `Modularité permettant l'itinérance ou la reconversion éco-responsable du décor`
          ],
          tasks: [
            { name: `Synopsis Muséographique & Plan des Flux`, deliverable: `Parcours séquencé, élévations et étude de lisibilité`, format: `Plan masse & synopsis PDF`, hours: 24, rationale: `Transforme une simple salle d'exposition en récit captivant.` },
            { name: `Plans de Mobilier, Vitrines & Graphisme Spatial (${d2})`, deliverable: `Dossier complet de fabrication scénographique`, format: out1, hours: 36, rationale: `Assure dialogue parfait entre œuvres exposées, lumière et sécurité.` },
            { name: `Cahier de Régie d'Exposition & Démontage`, deliverable: `Manuel d'installation, entretien et réemploi des matériaux`, format: out2, hours: 14, rationale: `Réduit déchets d'exposition et temps de montage sur site.` }
          ],
          visualVibe: 'Espaces muséaux sobres, éclairage fibre optique précis et cimaises architecturales'
        },
        {
          name: `Diagnostic Patrimonial, Relevé 3D & Réhabilitation de ${cName}`,
          tagline: `Sauvegarde et reconversion contemporaine de sites ou édifices conduites par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Patrimoine, Restauration & Réemploi Adaptatif',
          features: [
            `Relevé non destructif haute précision et analyse des pathologies constructives`,
            `Techniques respectueuses du bâti ancien (chaux, pierre, bois) alliées aux besoins actuels`,
            `Reconversion d'actifs patrimoniaux en lieux vivants générateurs de valeur`,
            `Conformité aux exigences des monuments historiques et standards UNESCO`
          ],
          tasks: [
            { name: `Relevé Sanitaire & Pathologie des Structures`, deliverable: `Cartographie des désordres, humidité et déformations`, format: out2, hours: 24, rationale: `Cible précisément les travaux urgents sans intervention invasive inutile.` },
            { name: `Projet de Restauration & Réaffectation (${d1})`, deliverable: `Plans d'intervention comparatifs existant/projet`, format: out1, hours: 36, rationale: `Réconcilie authenticité historique, accessibilité et performance énergétique.` },
            { name: `Cahier des Matériaux Traditionnels & Phasage`, deliverable: `Prescriptions techniques et estimation budgétaire phasée`, format: `Dossier patrimonial PDF`, hours: 16, rationale: `Permet aux artisans qualifiés d'intervenir selon les règles de l'art.` }
          ],
          visualVibe: 'Relevés pierre par pierre, dessins à l’encre de Chine et nuages de points 3D'
        },
        {
          name: `Vitrines Conservatoires & Dispositifs de Présentation (${d3}) pour ${cName}`,
          tagline: `Architecture de micro-espaces et présentoirs techniques dessinés par ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Design Muséal & Conservation Préventive',
          features: [
            `Contrôle passif ou actif de l'hygrométrie, des UV et de la sécurité anti-effraction`,
            `Transparence optique maximale mettant l'objet au centre sans reflet parasite`,
            `Éclairage muséal IRC > 95 à zéro dégagement thermique`,
            `Adapté aux halls d'entreprise, musées, galeries et maisons de luxe`
          ],
          tasks: [
            { name: `Cahier de Conservation & Étude Optique/Mécanique`, deliverable: `Spécifications verre feuilleté, joints et éclairage`, format: `Note d'ingénierie muséale PDF`, hours: 18, rationale: `Protège pièces uniques contre vol, poussière et vieillissement lumineux.` },
            { name: `Plans de Détail & Prototypage de la Vitrine`, deliverable: `Plans d'exécution serrurerie/ébénisterie + unité pilote`, format: `Plans CAD + Prototype`, hours: 30, rationale: `Vérifie accès maintenance discret et rendu esthétique épuré.` },
            { name: `Protocole d'Accrochage & Maintenance`, deliverable: `Notice de réglage et suivi microclimatique`, format: `Manuel technique PDF`, hours: 10, rationale: `Garantit autonomie des équipes de conservation ou d'accueil.` }
          ],
          visualVibe: 'Verre extra-clair sans reflets, acier noir micro-texturé et halo de lumière exact'
        },
        {
          name: `Jumeau Numérique Spatial, Visite Virtuelle & Médiation 3D de ${cName}`,
          tagline: `Exploration architecturale et culturelle immersive dirigée par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'BIM Culturel & Architecture Virtuelle',
          features: [
            `Visite interactive haute fidélité de sites patrimoniaux, bâtiments ou expositions`,
            `Superposition de couches historiques, techniques ou curatoriales explicatives`,
            `Ouvre l'accès au public distant, aux chercheurs et aux partenaires internationaux`,
            `Archivage pérenne du patrimoine bâti ou scénographique`
          ],
          tasks: [
            { name: `Structuration Spatiale 3D & Nettoyage Géométrique`, deliverable: `Modèle architectural léger optimisé pour temps réel`, format: `IFC / GLB / USDZ`, hours: 24, rationale: `Concilie fidélité métrique et fluidité de navigation sur navigateur.` },
            { name: `Mise en Lumière & Scénarisation des Points d'Intérêt`, deliverable: `Parcours interactif commenté bilingue`, format: `Visite Web 3D interactive`, hours: 26, rationale: `Rends compréhensibles les choix architecturaux ou historiques.` },
            { name: `Rendus Éditoriaux & Kit de Diffusion`, deliverable: `Vues haute définition 4K et film d'architecture`, format: `Images 4K + Film MP4`, hours: 14, rationale: `Sert aussi bien la communication presse que la recherche.` }
          ],
          visualVibe: 'Maquette blanche architecturale lumineuse et annotations spatiales nettes'
        },
        {
          name: `Commissariat d'Exposition & Programme Culturel (${d1}) de ${cName}`,
          tagline: `Direction curatoriale, prêts d'œuvres et discours intellectuel portés par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Commissariat d’Exposition & Curation',
          features: [
            `Thématique curatoriale originale reliant l'ADN de ${cName} aux grands enjeux contemporains`,
            `Sélection exigeante d'artistes, artefacts et pièces documentaires`,
            `Négociation de prêts, gestion de provenance et textes scientifiques du catalogue`,
            `Positionne ${cName} comme mécène et acteur culturel de référence`
          ],
          tasks: [
            { name: `Concept Curatorial & Liste d'Œuvres Pressenties`, deliverable: `Manifeste d'exposition et checklist commentée`, format: out1, hours: 22, rationale: `Donne une thèse intellectuelle forte et cohérente à l'événement.` },
            { name: `Coordination des Prêts, Assurance & Textes de Salle`, deliverable: `Dossiers de provenance, cartels et essai curatorial`, format: out2, hours: 30, rationale: `Respecte rigoureusement éthique muséale et cadre juridique des prêts.` },
            { name: `Médiation Presse, Visites VIP & Colloque d'Ouverture`, deliverable: `Dossier de presse curatorial et programme culturel`, format: `Kit médiation & presse PDF`, hours: 14, rationale: `Assure rayonnement critique et fréquentation qualifiée.` }
          ],
          visualVibe: 'Catalogue relié sobre, cartels typographiques précis et silence de galerie'
        },
        {
          name: `Audit Architectural, Réglementaire & Faisabilité Culturelle de ${cName}`,
          tagline: `Expertise amont de ${skillName} pour dérisquer vos projets bâtis ou d'exposition`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Conseil Architectural & Ingénierie Culturelle',
          features: [
            `Analyse de constructibilité, accessibilité PMR, sécurité incendie et performance carbone`,
            `Identification des goulots fonciers, budgétaires ou patrimoniaux avant conception`,
            `Scénarios d'aménagement comparés coût / impact / calendrier`,
            `Aide à la décision claire pour maîtres d'ouvrage et directions immobilières`
          ],
          tasks: [
            { name: `Étude de Site, Contraintes & Programme Urbain`, deliverable: `Synthèse réglementaire et diagnostic du bâti ou terrain`, format: `Dossier de faisabilité PDF`, hours: 20, rationale: `Évite blocages administratifs et surcoûts imprévus en cours d'étude.` },
            { name: `3 Scénarios Architecturaux Comparés`, deliverable: `Schémas de masses, surfaces utiles et enveloppes financières`, format: `Planches comparatives PDF`, hours: 22, rationale: `Permet un arbitrage éclairé basé sur des données spatiales fiables.` },
            { name: `Calendrier Directeur & Cahier de Consultation`, deliverable: `Planning opérationnel et profils d'équipes requises`, format: `Feuille de route maîtrise d'ouvrage`, hours: 12, rationale: `Accélère le lancement propre du projet architectural.` }
          ],
          visualVibe: 'Plans masse graphiques, coupes diagrammatiques bleu et gris ardoise'
        }
      ];
    } else if (isMediaJournalism) {
      blueprints = [
        {
          name: `Série Mini-Documentaire & Enquête Visuelle (${d1}) pour ${cName}`,
          tagline: `Production journalistique et documentaire rigoureuse réalisée par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Documentaire & Journalisme Vidéo',
          features: [
            `Donne une voix humaine, vérifiée et crédible aux réalités de ${sectorName}`,
            `Récit d'investigation ou de terrain répondant avec preuve à "${problem}"`,
            `Qualité image/son documentaire prête pour diffusion TV, festivals et plateformes`,
            `Renforce massivement la confiance du public grâce à la transparence éditoriale`
          ],
          tasks: [
            { name: `Enquête Préparatoire, Repérages & Carnet d'Entretiens (${skillName})`, deliverable: `Dossier d'angles journalistiques, témoins et conducteur`, format: out2, hours: 22, rationale: `Garantit rigueur factuelle et accès aux protagonistes clés.` },
            { name: `Tournage Terrain & Captation Documentaire (${d1})`, deliverable: `Séquences d'entretiens, plans d'illustration et prise de son`, format: out1, hours: 36, rationale: `Capture le réel sans artifice publicitaire ni mise en scène forcée.` },
            { name: `Montage Narratif, Fact-Checking & Masters Diffusion`, deliverable: `Film monté, mixé, sous-titré + coupures sociales`, format: `Masters 4K + fichiers SRT multilingues`, hours: 24, rationale: `Prêt pour diffusion internationale accessible à tous publics.` }
          ],
          visualVibe: 'Image documentaire organique, sous-titres éditoriaux nets et lumière authentique'
        },
        {
          name: `Podcast Narratif & Studio de Récits Audio (${d2}) de ${cName}`,
          tagline: `Série audio journalistique produite par ${skillName} pour installer l'autorité sectorielle`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Podcast & Audio Storytelling',
          features: [
            `Format éditorial immersif mêlant interviews d'experts, reportages sonores et narration`,
            `Identité sonore complète (générique, virgules, habillage) et mixage broadcast`,
            `Distribution optimisée Apple Podcasts, Spotify, RSS privé et flux vidéo court`,
            `Crée un rendez-vous fidèle auprès des décideurs et passionnés de ${sectorName}`
          ],
          tasks: [
            { name: `Concept Éditorial, Pilote & Habillage Sonore`, deliverable: `Note d'intention, générique et épisode zéro validé`, format: `Episode pilote WAV/MP3 & Bible audio`, hours: 22, rationale: `Valide ton, rythme et originalité avant d'enregistrer toute la saison.` },
            { name: `Enregistrement, Montage Éditorial & Mixage (${d2})`, deliverable: `Saison de 4 à 6 épisodes montés, dé-bruités et normalisés -16 LUFS`, format: out1, hours: 34, rationale: `Offre une clarté d'écoute digne des plus grandes radios publiques.` },
            { name: `Syndication RSS, Transcriptions & Audiogrammes`, deliverable: `Pack publication complet avec extraits vidéo courts`, format: out2, hours: 14, rationale: `Assure découvrabilité SEO et partage fluide sur LinkedIn/X.` }
          ],
          visualVibe: 'Studio radio intimiste, formes d’ondes épurées et vignette carrée éditoriale'
        },
        {
          name: `Émission Vidéo Phare & Format Show Digital (${d3}) de ${cName}`,
          tagline: `Concept d'émission récurrent incarné et structuré par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Création Vidéo & Animation d’Émissions',
          features: [
            `Format dynamique pensé nativement pour la rétention YouTube, LinkedIn et X`,
            `Décor, conducteur, séquences graphiques et rythme calibrés au millimètre`,
            `Transforme les sujets techniques liés à "${mission}" en rendez-vous captivant`,
            `Système modulaire permettant de découper chaque émission en 8+ formats courts`
          ],
          tasks: [
            { name: `Architecture du Show, Pilote & Design Studio`, deliverable: `Conducteur d'émission, script pilote et plan lumière/cadre`, format: `Bible de format PDF`, hours: 20, rationale: `Pose les marqueurs visuels et éditoriaux identifiables dès 3 secondes.` },
            { name: `Tournage, Montage Rythmé & Habillage (${d3})`, deliverable: `Épisodes pilotes complets + kit d'incrustations graphiques`, format: out1, hours: 32, rationale: `Maximise l'attention moyenne et la mémorisation des messages.` },
            { name: `Déclinaison Micro-Formats & Playbook Rédac Chef`, deliverable: `Pack shorts verticaux et checklist de tournage interne`, format: out2, hours: 14, rationale: `Garantit régularité de diffusion sans épuisement créatif.` }
          ],
          visualVibe: 'Plateau talk contemporain, deux caméras nettes et titrages cinétiques'
        },
        {
          name: `Chronique Dessinée & Illustration Satirique / Presse pour ${cName}`,
          tagline: `Série de dessins éditoriaux signés ${skillName} pour décrypter l'actualité de ${sectorName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Dessin de Presse & Commentaire Visuel',
          features: [
            `Synthétise en une image percutante un enjeu complexe comme "${problem}"`,
            `Trait mordant, intelligent et immédiatement partageable par les décideurs`,
            `Illustre rapports annuels, réseaux sociaux, conférences et tribunes`,
            `Apporte fraîcheur, esprit critique positif et humanité à la communication`
          ],
          tasks: [
            { name: `Veille Thématique & Recherche d'Angles Satiriques`, deliverable: `15 crayonnés d'idées commentés autour des enjeux clients`, format: `Planches d'esquisses PDF`, hours: 18, rationale: `Identifie les métaphores visuelles les plus justes sans tomber dans la facilité.` },
            { name: `Mise au Net Encrée/Colorisée de la Série`, deliverable: `8 à 12 dessins de presse finaux haute résolution`, format: out1, hours: 28, rationale: `Fournit un stock visuel d'auteur immédiatement viral et publiable.` },
            { name: `Pack Éditorial Print & Réseaux + Livret`, deliverable: `Formats recadrés presse/social + recueil PDF`, format: out2, hours: 10, rationale: `Exploitable autant en rapport imprimé qu'en post quotidien.` }
          ],
          visualVibe: 'Trait d’encre incisif sur papier grain fin, lavis aquarelle et pointe d’humour'
        },
        {
          name: `Zine Papier Collector & Dossier de Presse Tactile de ${cName}`,
          tagline: `Journal ou fanzine journalistique imprimé conçu par ${skillName}`,
          classification: 'PHYSICAL PRODUCT',
          category: 'Média Imprimé & Édition Indépendante',
          features: [
            `Publication papier agrafée ou pliée au format journal à distribuer sur événements`,
            `Mêle reportages terrain, interviews, infographies et dessins de presse`,
            `Crée un contraste rafraîchissant face à la saturation des écrans`,
            `Coût unitaire maîtrisé permettant une diffusion large en salons et agences`
          ],
          tasks: [
            { name: `Rédaction en Chef, Reportages & Iconographie`, deliverable: `Textes vérifiés et reportages photo/dessin finalisés`, format: `Dossier rédactionnel complet`, hours: 22, rationale: `Garantit densité informative et plaisir de lecture de la une à la dernière page.` },
            { name: `Maquette Journal / Zine & Infographies`, deliverable: `Chemin de fer mis en page prêt pour rotative ou riso`, format: `PDF Imprimeur CMJN/2 couleurs`, hours: 24, rationale: `Allie esthétique presse vibrante et lisibilité exemplaire.` },
            { name: `Suivi d'Impression & Version Liseuse Web`, deliverable: `Tirage papier validé + édition web consultable`, format: out2, hours: 12, rationale: `Allie impact physique en main et partage numérique instantané.` }
          ],
          visualVibe: 'Papier journal texturé, grilles éditoriales nerveuses et bicouleur encre vive'
        },
        {
          name: `Portail Multimédia Long-Format (Webdoc) de ${cName}`,
          tagline: `Récit journalistique interactif mêlant vidéo, audio, cartes et textes par ${skillName}`,
          classification: 'TECH PRODUCT',
          category: 'Journalisme Multimédia & Webdocumentaire',
          features: [
            `Plonge le lecteur au cœur des réalisations et impacts humains de ${cName}`,
            `Mélange chapitres immersifs vidéo, capsules sonores et infographies scrollées`,
            `Architecture légère et rapide accessible sans application à installer`,
            `Outil prestigieux pour convaincre institutions, régulateurs et médias`
          ],
          tasks: [
            { name: `Scénarisation Multimédia & Collecte Matière`, deliverable: `Plan interactif par chapitres et sélection médias`, format: `Storyboard webdoc PDF`, hours: 22, rationale: `Donne à chaque média (texte, son, vidéo) son rôle exact sans redondance.` },
            { name: `Production des Capsules Audio/Vidéo & Écrits`, deliverable: `Ensemble des modules journalistiques montés et corrigés`, format: out1, hours: 32, rationale: `Garantit rigueur documentaire et émotion sur chaque écran.` },
            { name: `Assemblage & Mise en Ligne du Webdoc`, deliverable: `Expérience web responsive déployable immédiatement`, format: `Package Web interactif`, hours: 18, rationale: `Offre une navigation fluide sur mobile comme sur grand écran.` }
          ],
          visualVibe: 'Scrollytelling plein écran, noir éditorial profond et typographie presse'
        },
        {
          name: `Audit Éditorial Média, Stratégie Contenu & Media Training de ${cName}`,
          tagline: `Accompagnement journalistique expert piloté par ${skillName}`,
          classification: 'SPECIALIZED SERVICE',
          category: 'Stratégie Média & Crédibilité Éditoriale',
          features: [
            `Évaluation honnête de la crédibilité journalistique des prises de parole actuelles`,
            `Préparation des porte-parole aux interviews exigeantes et plateaux médias`,
            `Stratégie de formats médias propriétaires (podcast, docu, chronique)`,
            `Boîte à outils anti-langue de bois ancrée dans les preuves terrain`
          ],
          tasks: [
            { name: `Audit des Prises de Parole & Potentiel Médiatique`, deliverable: `Diagnostic critique et repérage des sujets à forte valeur d'actualité`, format: `Rapport stratégique PDF`, hours: 16, rationale: `Identifie les histoires vraies qui intéressent réellement les journalistes et clients.` },
            { name: `Media Training Pratique Face Caméra & Micro`, deliverable: `Sessions simulées d'interviews avec débriefing détaillé`, format: `Enregistrements & fiches réflexes`, hours: 18, rationale: `Renforce calme, clarté et précision factuelle des dirigeants.` },
            { name: `Calendrier Rédactionnel & Ligne Média Propriétaire`, deliverable: `Plan de lancement média sur 6 mois`, format: `Playbook média PDF`, hours: 12, rationale: `Transforme l'entreprise en média crédible de son secteur.` }
          ],
          visualVibe: 'Studio d’interview sobre, grilles de conduite éditoriale et contraste bleu/blanc'
        }
      ];
    } else {
      // Custom discipline fallback (when user enters an unlisted discipline name in Phase 2)
      blueprints = [
        {
          name: `${d1} & Création Signature (${skillName}) pour ${cName}`,
          tagline: `Solution créative spécialisée conçue par ${skillName} pour transformer l'impact de ${cName}`,
          classification: 'SPECIALIZED SERVICE',
          category: `Création & Savoir-Faire : ${skillName}`,
          features: [
            `Déploiement complet centré sur ${c1.toLowerCase()}`,
            `Direction créative calibrée aux enjeux culturels et économiques de ${sectorName}`,
            `Intégration directe dans les points de contact de ${cName}`,
            `Garantie de qualité artistique et cession claire des droits de propriété`
          ],
          tasks: [
            { name: `Cadrage Artistique & Note d'Intention (${skillName})`, deliverable: `Dossier de direction créative et croquis/maquettes`, format: out2, hours: 18, rationale: `Aligne exactement le geste créatif avec la réalité de ${cName}.` },
            { name: `Création & Production de ${d1}`, deliverable: `Œuvre ou système créatif finalisé avec fichiers sources`, format: out1, hours: 32, rationale: `Délivre le cœur de valeur artistique au plus haut niveau d'exigence.` },
            { name: `Livraison, Mise en Place & Guide d'Exploitation`, deliverable: `Documentation d'usage et protocole de déploiement`, format: `Guide d'exploitation PDF`, hours: 12, rationale: `Assure une valorisation durable par les équipes de ${cName}.` }
          ],
          visualVibe: 'Rigueur de studio créatif contemporain, matières nobles et contrastes nets'
        },
        {
          name: `Dispositif Créatif Résolvant "${problem}" par ${skillName}`,
          tagline: `Réponse créative sur-mesure imaginée par ${skillName} pour lever un blocage clé de ${cName}`,
          classification: 'TECH PRODUCT',
          category: `Innovation Créative & Résolution de Friction`,
          features: [
            `Attaque créative ciblée du point de friction "${problem}"`,
            `Combinaison originale de ${c1.toLowerCase()} et d'outils interactifs accessibles`,
            `Amélioration tangible de la compréhension, de l'adhésion et de l'expérience`,
            `Prototype modulaire déployable rapidement en conditions réelles`
          ],
          tasks: [
            { name: `Immersion Terrain & Diagnostic Créatif du Goulot`, deliverable: `Cartographie des points de blocage et pistes créatives`, format: `Rapport créatif PDF`, hours: 16, rationale: `Découvre comment l'approche ${skillName} débloque ce que l'approche standard ignore.` },
            { name: `Prototypage & Réalisation de la Solution ${skillName}`, deliverable: `Prototype fonctionnel ou pièce pilote testable`, format: out1, hours: 28, rationale: `Matérialise la réponse concrète auprès des utilisateurs de ${cName}.` },
            { name: `Calibrage avec Public Cible & Livraison Finale`, deliverable: `Itérations post-test et version finale certifiée`, format: out2, hours: 14, rationale: `Vérifie l'impact réel avant passage à grande échelle.` }
          ],
          visualVibe: 'Précision analytique et sensibilité d’atelier, bleu cobalt et papier mat'
        },
        {
          name: `Actif Culturel Propriétaire & Collection ${d2} de ${cName}`,
          tagline: `Création d'un patrimoine créatif exclusif consolidant "${mission}"`,
          classification: 'TECH PRODUCT',
          category: `Patrimoine Créatif & Actifs Propriétaires`,
          features: [
            `Bibliothèque de créations originales exclusives à ${cName}`,
            `Cession intégrale des droits patrimoniaux et traçabilité d'auteur`,
            `Autonomie durable face aux tendances éphémères et banques génériques`,
            `Adaptable à la croissance de ${cName} dans ${countryName} et à l'international`
          ],
          tasks: [
            { name: `Architecture de la Collection & Choix Stylistiques`, deliverable: `Charte créative et nomenclature des pièces à produire`, format: `Charte PDF`, hours: 20, rationale: `Garantit unité esthétique et longévité de l'actif.` },
            { name: `Production des Pièces & Assets Maîtres (${d2})`, deliverable: `Ensemble des créations finales organisées et documentées`, format: out1, hours: 34, rationale: `Constitue un capital artistique propriétaire valorisable au bilan.` },
            { name: `Indexation & Certificat de Propriété Intellectuelle`, deliverable: `Registre complet des droits et empreintes d'antériorité`, format: out2, hours: 10, rationale: `Sécurise juridiquement toute exploitation commerciale future.` }
          ],
          visualVibe: 'Élégance intemporelle, fonds sombres profonds et typographie statutaire'
        },
        {
          name: `Objet / Matérialisation Physique Tangible de ${skillName} pour ${cName}`,
          tagline: `Réalisation physique d'art ou de design déployable dans les lieux et événements de ${cName}`,
          classification: 'PHYSICAL PRODUCT',
          category: `Matérialisation Physique & Savoir-Faire`,
          features: [
            `Pièce physique durable conçue pour marquer les esprits en main ou sur site`,
            `Matériaux responsables valorisant les filières locales et la qualité tactile`,
            `Ergonomie et présentation étudiées pour une expérience mémorable`,
            `Intégration subtile de la signature de ${cName}`
          ],
          tasks: [
            { name: `Conception Formelle, Matériaux & Plans d'Atelier`, deliverable: `Croquis cotés, éprouvettes et cahier de fabrication`, format: `Plans & échantillons matières`, hours: 24, rationale: `Garantit faisabilité artisanale ou semi-industrielle sans surprise.` },
            { name: `Exécution / Prototypage Physique Échelle 1:1`, deliverable: `Objet ou installation finie et contrôlée`, format: `Prototype physique certifié`, hours: 32, rationale: `Valide toucher, poids, lumière et résistance à l'usage.` },
            { name: `Guide d'Entretien & Reproduction en Série`, deliverable: `Notice de conservation et spécifications de série`, format: out2, hours: 14, rationale: `Prépare la duplication fidèle si déployée sur plusieurs sites.` }
          ],
          visualVibe: 'Matières nobles travaillées à la main, éclairage doux et soclage épuré'
        },
        {
          name: `Direction Artistique & Audit d'Excellence Créative par ${skillName}`,
          tagline: `Conseil de haut niveau par ${skillName} pour élever les réalisations de ${cName}`,
          classification: 'SPECIALIZED SERVICE',
          category: `Direction Artistique & Conseil Expert`,
          features: [
            `Regard expert à 360° sur l'image, les créations et les supports de ${cName}`,
            `Détection immédiate des opportunités esthétiques et culturelles inexploitées`,
            `Transmission des meilleures pratiques du métier ${skillName}`,
            `Feuille de route claire et activable immédiatement`
          ],
          tasks: [
            { name: `Audit d'Immersion & Analyse Esthétique`, deliverable: `Rapport d'audit détaillant forces et points de rupture`, format: `Rapport d'audit PDF`, hours: 18, rationale: `Offre un diagnostic franc et constructif orienté impact.` },
            { name: `Co-Conception de la Feuille de Route Créative`, deliverable: `Directives artistiques et priorisation des chantiers`, format: `Charte directrice PDF`, hours: 18, rationale: `Donne un cap artistique limpide aux équipes internes et prestataires.` },
            { name: `Atelier Pratique & Transfert de Savoir-Faire`, deliverable: `Session d'équipe et boîte à outils de références`, format: `Supports & fiches pratiques`, hours: 12, rationale: `Installe une culture d'exigence créative durable.` }
          ],
          visualVibe: 'Clarté éditoriale suisse, papier mat noble et contrastes sobres'
        },
        {
          name: `Expérience Interactive & Parcours ${d3} Dédié à ${cName}`,
          tagline: `Dispositif engageant créé par ${skillName} pour relier ${cName} à son public`,
          classification: 'TECH PRODUCT',
          category: `Expérience Public & Interaction Créative`,
          features: [
            `Parcours sensoriel ou interactif valorisant les capacités de ${skillName}`,
            `Interactions mémorables incitant au partage et à la découverte`,
            `Accessibilité soignée pour toucher un public large et diversifié`,
            `Déployable en ligne, en exposition ou en boutique`
          ],
          tasks: [
            { name: `Scénarisation du Parcours & Maquettes d'Interaction`, deliverable: `Storyboard d'expérience et prototypes testables`, format: `Prototype interactif & flux`, hours: 22, rationale: `S'assure que le public comprend et ressent la proposition en quelques secondes.` },
            { name: `Création des Assets Finaux Haute Définition`, deliverable: `Ensemble des médias, visuels et éléments produits`, format: out1, hours: 28, rationale: `Sublime chaque détail de l'expérience.` },
            { name: `Tests Public & Ajustements d'Ergonomie`, deliverable: `Compte-rendu de tests utilisateurs et version finalisée`, format: out2, hours: 12, rationale: `Garantit adoption immédiate dès l'ouverture ou la mise en ligne.` }
          ],
          visualVibe: 'Mise en scène aérienne, rythme fluide et contrastes lumineux équilibrés'
        },
        {
          name: `Laboratoire d'Avant-Garde & Pièce Expérimentale en ${skillName}`,
          tagline: `Projet pionnier propulsant ${cName} à la pointe culturelle de ${sectorName}`,
          classification: 'TECH PRODUCT',
          category: `Recherche Créative & Avant-Garde`,
          features: [
            `Exploration des frontières contemporaines du métier ${skillName}`,
            `Création d'une œuvre ou démonstrateur phare générateur de prestige médiatique`,
            `Allie savoir-faire créatif pur et technologies émergentes maîtrisées`,
            `Différenciation incomparable difficile à imiter par les concurrents`
          ],
          tasks: [
            { name: `Recherche Exploratoire & Expérimentations Matières/Médias`, deliverable: `Carnet de recherche et essais conceptuels documentés`, format: `Dossier R&D créative PDF`, hours: 20, rationale: `Défriche un territoire esthétique et technique inédit dans ${sectorName}.` },
            { name: `Production du Démonstrateur / Pièce Phare`, deliverable: `Réalisation pilote complète prête à être exposée ou présentée`, format: out1, hours: 36, rationale: `Prouve la vision par un résultat spectaculaire tangible.` },
            { name: `Dossier de Valorisation Culturelle & Presse`, deliverable: `Récit de genèse, visuels HD et note d'intention publique`, format: out2, hours: 14, rationale: `Maximise les retombées presse, institutionnelles et commerciales.` }
          ],
          visualVibe: 'Esthétique avant-gardiste maîtrisée, noir sidéral et accents lumineux cobalt'
        }
      ];
    }

    return blueprints.slice(0, 7).map((bp, idx) => {
      const oppId = `opp_${Date.now()}_${idx + 1}`;
      const creativeAngle = `Spécialement développé par le métier créatif ${skillName} pour débloquer "${problem}" chez ${cName} dans le secteur ${sectorName}.`;
      const solves = `Attaque directement le point de friction "${problem}" par le savoir-faire et les techniques propres à ${skillName}.`;
      const supports = `Contribue de manière mesurable à "${mission}" en dotant ${cName} d'une création certifiée.`;
      const firstDeliverable = bp.tasks[0]?.deliverable || bp.features[0] || bp.name;
      const clientUtility = `${bp.name} aide ${cName} à résoudre "${problem}" grâce à ${firstDeliverable.toLowerCase()}, en accélérant "${mission}".`;

      const creativeTasks: OpportunityCreativeTask[] = bp.tasks.map(t => ({
        task_name: t.name,
        deliverable: t.deliverable,
        format: t.format,
        estimated_hours: t.hours,
        estimated_scope: `${t.hours}h de travail expert`,
        trade_rationale: t.rationale
      }));

      return {
        id: oppId,
        company_id: company?.id || 'comp_custom',
        sector_id: company?.sector_id || 'sec_general',
        problem_id: company?.problem_id || 'prob_default',
        mission_id: company?.mission_id || 'miss_default',
        creative_skill_id: skill?.id || 'custom',
        name: bp.name,
        tagline: bp.tagline,
        category: bp.category,
        product_classification: bp.classification,
        creative_skill_angle: creativeAngle,
        client_utility: clientUtility,
        how_it_solves_problem: solves,
        how_it_supports_mission: supports,
        key_features: bp.features,
        creative_tasks: creativeTasks,
        target_audience: `Clients, publics, partenaires et équipes de ${cName} (${countryName})`,
        visual_concept_description: `${bp.visualVibe} — Création sur-mesure pour ${cName} intégrant les spécificités du secteur ${sectorName}.`,
        innovation_score: 88 + (idx % 8),
        feasibility_score: 85 + (idx % 10),
        impact_potential: 90 + (idx % 7),
        recommended_visual_vibe: bp.visualVibe,
        generation_context: {
          craft_applied: skillName,
          category_id: skill?.category_id || 'cat_visual_arts',
          sector: sectorName,
          country: countryName
        },
        created_at: timestamp
      };
    });
  }

  /**
   * Selects archetype sets matching the 12 creative craft categories when fallback routing is invoked.
   */
  private static getArchetypesForCategory(
    catId: string,
    skillName: string,
    sector: string
  ): CraftOpportunityArchetype[] {
    const sLower = skillName.toLowerCase();

    if (catId === 'cat_videogames_digital' || sLower.includes('game') || sLower.includes('3d') || sLower.includes('creative coder')) {
      return this.getDevTechArchetypes(skillName);
    }

    if (catId === 'cat_visual_arts' || catId === 'cat_graphic_illustration' || catId === 'cat_fashion_textile' || catId === 'cat_product_spatial') {
      return this.getDesignUxArchetypes(skillName);
    }

    if (catId === 'cat_advertising_brand' || catId === 'cat_media_journalism') {
      return this.getMarketingGrowthArchetypes(skillName);
    }

    if (catId === 'cat_performing_arts' || catId === 'cat_audiovisual' || catId === 'cat_music_audio') {
      return this.getSocialCommunityArchetypes(skillName);
    }

    if (catId === 'cat_arch_heritage' || catId === 'cat_publishing') {
      return this.getStrategyBusinessArchetypes(skillName);
    }

    return this.getDesignUxArchetypes(skillName);
  }

  // =========================================================================
  // ARCHETYPES: PRODUCT DESIGNER IOT
  // =========================================================================
  private static getProductDesignerIoTArchetypes(): CraftOpportunityArchetype[] {
    return [
      {
        titleTemplate: (s, c) => `Terminal Connecté Autonome & Firmware Intégré de ${c}`,
        tagline: (s, c, sec) => `Design visuel ergonomique et programmation firmware sur-mesure par ${s} pour fluidifier les opérations terrain de ${c}`,
        category: 'Dispositif Connecté IoT & Firmware',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p, m, c) => `Combine la modélisation esthétique du boîtier matériel et l'écriture directe du code firmware (C++/MicroPython) pour éradiquer le point de friction "${p}".`,
        solvesProblem: (p, c) => `Régule en temps réel le goulot "${p}" grâce à un terminal physique autonome équipé de retours visuels LED et de capteurs programmés.`,
        supportsMission: (m, c) => `Accélère "${m}" en dotant ${c} d'un équipement matériel certifié déployable sur le terrain.`,
        features: (s, c, sec) => [
          `Boîtier ergonomique haute durabilité avec rétro-éclairage informatif d'état`,
          `Firmware embarqué C++/RTOS optimisé basse consommation (BLE/Wi-Fi/NFC)`,
          `Interface Homme-Machine tactile intuitive avec rétroaction haptique`,
          `Synchronisation des données chiffrées vers le cloud en sous-seconde`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Design Visuel CAO & Ergonomie du Boîtier Matériel (${c})`,
            deliverable: `Maquettes 3D CAO complètes (STEP, STL) & intégration des composants`,
            format: `Fichiers CAO SolidWorks/Fusion 360 & Rendu Photoréaliste`,
            estimated_hours: 28,
            trade_rationale: `Définition des volumes, de la dissipation thermique et de la prise en main utilisateur.`
          },
          {
            task_name: `Codage du Firmware Embarqué & Gestion des Capteurs/IHM`,
            deliverable: `Code source C++/Embedded C documenté pour microcontrôleur ESP32/ARM`,
            format: `Dépôt Git avec tests unitaires et binaire compilé (.bin)`,
            estimated_hours: 32,
            trade_rationale: `Programmation directe de la logique métier, des interruptions et des protocoles de communication.`
          },
          {
            task_name: `Prototypage Hybride & Banc de Test Fonctionnel Temps Réel`,
            deliverable: `Prototype interactif validé associant coque physique et firmware actif`,
            format: `Rapport de test matériel-logiciel & banc de validation`,
            estimated_hours: 22,
            trade_rationale: `Validation en conditions réelles de la réactivité entre l'action physique et la réponse du code.`
          }
        ],
        visualVibe: 'Aluminium anodisé mat, voyants micro-perforés bleus, lignes pures ergonomiques',
        innovationScore: 96,
        feasibilityScore: 91,
        impactScore: 98
      },
      {
        titleTemplate: (s, c) => `Suite de Télémétrie Embarquée & Interface de Contrôle pour ${c}`,
        tagline: (s, c, sec) => `Architecture logicielle locale et design de l'afficheur interactif pour surveiller les flux de ${c}`,
        category: 'Logiciel Embarqué & Interface IHM',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Développe la couche logicielle d'acquisition et l'IHM graphique embarquée pour surmonter "${p}".`,
        solvesProblem: (p, c) => `Offre une visibilité instantanée et supprime les temps de latence de "${p}".`,
        supportsMission: (m, c) => `Garantit la haute fiabilité requise pour accomplir "${m}".`,
        features: (s, c) => [
          `Interface utilisateur embarquée sur écran tactile AMOLED`,
          `Moteur de télémétrie local avec mise en cache hors-ligne`,
          `Mises à jour sécurisées du code par OTA (Over-The-Air)`,
          `Gestion intelligente de l'énergie pour fonctionnement sur batterie`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Conception Graphique de l'IHM Écran & Retours Visuels`,
            deliverable: `Kit UI tactile adapté aux contraintes de résolution écran embarqué`,
            format: `Figma & Assets graphiques matriciels C-arrays`,
            estimated_hours: 20,
            trade_rationale: `Optimisation des contrastes et de la lisibilité rapide en environnement opérationnel.`
          },
          {
            task_name: `Développement du Moteur Graphique Embarqué (LVGL / Qt Embedded)`,
            deliverable: `Code d'affichage interactif fluide à 60 FPS sur microcontrôleur`,
            format: `Code source C++ avec gestion d'événements tactiles`,
            estimated_hours: 26,
            trade_rationale: `Intégration optimisée minimisant l'usage de la mémoire RAM du microcontrôleur.`
          },
          {
            task_name: `Implémentation du Protocole de Synchronisation Sécurisé OTA`,
            deliverable: `Module de déploiement à distance crypté et vérification de signature SHA-256`,
            format: `Scripts de build & pipeline de signature de binaire`,
            estimated_hours: 18,
            trade_rationale: `Garantit la mise à niveau continue du produit sans intervention physique sur site.`
          }
        ],
        visualVibe: 'Contraste sombre haute lisibilité, typographie monospacée lumineuse',
        innovationScore: 94,
        feasibilityScore: 93,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Audit d'Hybridation Design-Technique & Cadrage IoT de ${c}`,
        tagline: (s, c, sec) => `Accompagnement expert par ${s} pour fusionner exigences esthétiques et contraintes électroniques de ${c}`,
        category: 'Conseil & Ingénierie Produit Hybride',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Apporte une vision unifiée entre design industriel et développement logiciel pour débloquer "${p}".`,
        solvesProblem: (p, c) => `Évite les réingénieries coûteuses et les retards en alignant design physique et logique de code.`,
        supportsMission: (m, c) => `Sécurise le déploiement opérationnel de "${m}".`,
        features: (s, c) => [
          `Spécification globale des contraintes mécaniques, thermiques et logicielles`,
          `Sélection conjointe des composants électroniques et des matériaux de coque`,
          `Cartographie du parcours utilisateur physique et digital unifié`,
          `Dossier d'industrialisation prêt pour la fabrication en série`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Cadrage des Exigences Hybrides Matériel / Logiciel (${c})`,
            deliverable: `Cahier des charges fonctionnel et architectural IoT`,
            format: `Dossier de spécifications techniques & ergonomiques PDF`,
            estimated_hours: 16,
            trade_rationale: `Définition des compromis de taille, de puissance de calcul et d'autonomie énergétique.`
          },
          {
            task_name: `Prototypage Rapide d'Interaction Physique-Numérique`,
            deliverable: `Démonstrateur d'usage validant la cinématique et les temps de réponse`,
            format: `Vidéo de banc d'essai & rapport de tests d'utilisabilité`,
            estimated_hours: 24,
            trade_rationale: `Vérification du confort d'usage et de la réactivité du code avant engagement de fabrication.`
          },
          {
            task_name: `Synthèse de Faisabilité & Recommandations d'Échelle`,
            deliverable: `Guide de déploiement et matrice de conformité technique`,
            format: `Rapport stratégique & nomenclature préliminaire`,
            estimated_hours: 14,
            trade_rationale: `Transmission des directives aux partenaires de production et développeurs cloud.`
          }
        ],
        visualVibe: 'Schémas d’éclatés techniques précis, bleu cobalt et titane',
        innovationScore: 90,
        feasibilityScore: 95,
        impactScore: 92
      },
      {
        titleTemplate: (s, c) => `Borne Intelligente & Réseau de Capteurs Connectés pour ${c}`,
        tagline: (s, c, sec) => `Conception du boîtier et programmation de la télémétrie mesh par ${s} pour le secteur ${sec}`,
        category: 'Réseau IoT & Objets Communicants',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Déploie des nœuds communicants physiques autonomes pour traiter en continu "${p}".`,
        solvesProblem: (p, c) => `Automatise la collecte sur site pour résoudre le blocage "${p}".`,
        supportsMission: (m, c) => `Fournit l'infrastructure matérielle indispensable à "${m}".`,
        features: (s, c) => [
          `Coque protectrice IP67 résistante aux chocs et intempéries`,
          `Réseau maillé local LoRaWAN / Thread sans fil à longue portée`,
          `Traitement Edge computing local avant remontée cloud`,
          `Fixation magnétique et antivol modulaire`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Modélisation du Boîtier Étanche & Choix des Matériaux`,
            deliverable: `Plans CAO cotés aux tolérances d'étanchéité et dissipation`,
            format: `Fichiers STEP & plans de fabrication`,
            estimated_hours: 24,
            trade_rationale: `Protection contre l'environnement hostile tout en maintenant une esthétique valorisante.`
          },
          {
            task_name: `Développement de la Pile de Communication Mesh Économe`,
            deliverable: `Code source de routage radio et transmission de paquets optimisés`,
            format: `Firmware C/C++ prêt pour programmation en masse`,
            estimated_hours: 30,
            trade_rationale: `Minimisation de la consommation pour garantir plusieurs années d'autonomie.`
          },
          {
            task_name: `Validation de Portée Radio & Tests de Robuste`,
            deliverable: `Rapport de mesure de couverture et tenue aux interférences`,
            format: `Rapport de métrologie et couverture radio`,
            estimated_hours: 18,
            trade_rationale: `Assurance de la continuité de transmission dans des zones denses ou métalliques.`
          }
        ],
        visualVibe: 'Matériaux composites texturés, lignes industrielles contemporaines',
        innovationScore: 95,
        feasibilityScore: 90,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Robot Mobile d'Assistance & Algorithmes de Déplacement pour ${c}`,
        tagline: (s, c, sec) => `Design de châssis interactif et programmation des comportements autonomes par ${s}`,
        category: 'Robotique Connectée & Comportements',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Conçoit l'aspect physique bienveillant du robot et code ses réactions face au goulot "${p}".`,
        solvesProblem: (p, c) => `Assiste les opérateurs humains et élimine la pénibilité liée à "${p}".`,
        supportsMission: (m, c) => `Propulse ${c} au rang de pionnier technologique pour "${m}".`,
        features: (s, c) => [
          `Carénage aérodynamique et visuel expressif adapté aux usagers`,
          `Logique d'évitement d'obstacles et localisation cartographique locale`,
          `Signaux lumineux directionnels et retours sonores harmonieux`,
          `Base motorisée modulaire et sécurisée avec arrêt d'urgence matériel`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Stylisme & Conception Morphologique du Robot (${c})`,
            deliverable: `Modélisation surfacique 3D du carénage et études d'ergonomie visuelle`,
            format: `Modèles 3D surfaciques et rendus d'ambiance`,
            estimated_hours: 34,
            trade_rationale: `Création d'une silhouette rassurante et facilement identifiable dans l'espace de travail.`
          },
          {
            task_name: `Codage des Modules Comportementaux & Navigation Embarquée`,
            deliverable: `Code ROS2/C++ d'interfaçage capteurs (LiDAR, ultrasons) et contrôle moteur`,
            format: `Packages ROS2 documentés et configurés`,
            estimated_hours: 36,
            trade_rationale: `Programmation des lois de commande et des réactions sécuritaires en temps réel.`
          },
          {
            task_name: `Intégration IHM Visuelle Interactive & Tests In Situ`,
            deliverable: `Système d'expression visuelle dynamique et validation des trajectoires`,
            format: `Vidéo de démonstration en conditions réelles`,
            estimated_hours: 22,
            trade_rationale: `Assurance d'une cohabitation fluide et intuitive avec les équipes sur site.`
          }
        ],
        visualVibe: 'Blanc céramique, finitions mates douces, anneaux lumineux pulsés',
        innovationScore: 98,
        feasibilityScore: 88,
        impactScore: 97
      },
      {
        titleTemplate: (s, c) => `Console Mobile de Supervision & Pilotage IoT pour ${c}`,
        tagline: (s, c, sec) => `Application de commande locale et interface tactile développée par ${s}`,
        category: 'Application de Pilotage Dédiée',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Crée l'interface logicielle directe reliant l'humain aux machines connectées pour vaincre "${p}".`,
        solvesProblem: (p, c) => `Fournit le contrôle tactile immédiat évitant les erreurs de manipulation sur "${p}".`,
        supportsMission: (m, c) => `Fluidifie le pilotage opérationnel pour réussir "${m}".`,
        features: (s, c) => [
          `Interface tactile réactive avec retour visuel immédiat d'exécution`,
          `Connexion locale sans dépendance à Internet (Bluetooth Mesh / Wi-Fi Direct)`,
          `Visualisation des jauges et diagnostics en temps réel`,
          `Mode de maintenance et calibrage direct du matériel`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Design UX/UI de l'Interface de Pilotage Industriel`,
            deliverable: `Design système d'écrans tactiles à haut contraste et boutons larges`,
            format: `Figma & Bibliothèque de composants graphiques`,
            estimated_hours: 22,
            trade_rationale: `Prévention des fautes de saisie même avec des gants de protection.`
          },
          {
            task_name: `Développement du Client de Contrôle Temps Réel (Flutter / Web Bluetooth)`,
            deliverable: `Application responsive multi-OS avec gestionnaire de protocole binaire`,
            format: `Code source de l'application & documentation d'intégration`,
            estimated_hours: 28,
            trade_rationale: `Communication directe basse latence avec les périphériques physiques.`
          },
          {
            task_name: `Tests d'Ergonomie Opérationnelle & Recette Terrain`,
            deliverable: `Rapport de temps de réaction opérateur et validation de stabilité`,
            format: `Rapport de tests utilisateurs & métriques de vitesse`,
            estimated_hours: 16,
            trade_rationale: `Certification que chaque commande est reçue et confirmée en moins de 100 ms.`
          }
        ],
        visualVibe: 'Tableau de bord haute précision, indicateurs vectoriels nets',
        innovationScore: 91,
        feasibilityScore: 96,
        impactScore: 93
      },
      {
        titleTemplate: (s, c) => `Programme d'Éco-Conception & Durabilité Matérielle IoT de ${c}`,
        tagline: (s, c, sec) => `Optimisation de la réparabilité, des matériaux recyclables et de la frugalité du code par ${s}`,
        category: 'Éco-Conception Matérielle & Sobriété du Code',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Repense l'ensemble du cycle de vie du produit connecté pour résoudre "${p}" de façon pérenne.`,
        solvesProblem: (p, c) => `Supprime les pannes prématurées et les coûts de remplacement liés à "${p}".`,
        supportsMission: (m, c) => `Positionne ${c} en leader de la technologie responsable pour "${m}".`,
        features: (s, c) => [
          `Architecture mécanique démontable sans collage ni outils propriétaires`,
          `Firmware économe réduisant les cycles de réveil pour tripler la durée de vie`,
          `Utilisation de polymères biosourcés et de circuits à composants standardisés`,
          `Conformité aux directives européennes sur l'indice de réparabilité`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Audit de Réparabilité & Éco-Conception Mécanique`,
            deliverable: `Score de démontabilité et recommandations d'assemblage sans colle`,
            format: `Dossier technique d'éco-conception PDF`,
            estimated_hours: 18,
            trade_rationale: `Facilité de réparation et réduction des rebuts électroniques.`
          },
          {
            task_name: `Optimisation Frugale du Code Firmware & Cycles Sommeil`,
            deliverable: `Version allégée du firmware réduisant la consommation de 45%`,
            format: `Code source optimisé & profilage d'oscilloscope`,
            estimated_hours: 24,
            trade_rationale: `Prolongation drastique de la longévité des cellules de batterie.`
          },
          {
            task_name: `Dossier de Certification Environnementale & Normes RSE`,
            deliverable: `Rapport d'empreinte cycle de vie (ACV) du produit connecté`,
            format: `Dossier d'attestation RSE et documentation technique`,
            estimated_hours: 14,
            trade_rationale: `Valorisation réglementaire et commerciale de la démarche durable.`
          }
        ],
        visualVibe: 'Matériaux recyclés élégants, finitions brutes douces, design dépouillé',
        innovationScore: 93,
        feasibilityScore: 94,
        impactScore: 95
      }
    ];
  }

  // =========================================================================
  // ARCHETYPES: PRODUCT MAKER IOT
  // =========================================================================
  private static getProductMakerIoTArchetypes(): CraftOpportunityArchetype[] {
    return [
      {
        titleTemplate: (s, c) => `Fabrication du Prototype Fonctionnel Matériel & Assemblage pour ${c}`,
        tagline: (s, c, sec) => `Matérialisation physique, usinage de boîtier et intégration électronique par ${s} pour valider le concept de ${c}`,
        category: 'Prototypage Matériel & Usinage',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Donne corps dans la matière physique à la conception IoT pour lever les verrous opérationnels de "${p}".`,
        solvesProblem: (p, c) => `Fournit un objet réel testable immédiatement pour éradiquer "${p}".`,
        supportsMission: (m, c) => `Permet le déploiement de démonstrateurs tangibles soutenant "${m}".`,
        features: (s, c) => [
          `Impression 3D résine/SLA haute précision ou usinage CNC`,
          `Assemblage soigné des cartes électroniques et soudure CMS professionnelle`,
          `Intégration précise de la connectique, batterie et boutons physiques`,
          `Contrôle dimensionnel rigoureux au micromètre`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Fabrication des Coques & Pièces Mécaniques par Impression 3D/CNC`,
            deliverable: `Ensemble des pièces physiques assemblables avec finitions post-traitement`,
            format: `Pièces matérielles livrées & fiches de contrôle dimensionnel`,
            estimated_hours: 24,
            trade_rationale: `Matérialisation rigoureuse respectant les tolérances du bureau d'études.`
          },
          {
            task_name: `Implantation Électronique, Câblage & Intégration Interne`,
            deliverable: `Carte électronique câblée, soudée et testée électriquement dans son logement`,
            format: `Banc d'assemblage & tests de continuité validés`,
            estimated_hours: 26,
            trade_rationale: `Garantie d'absence de court-circuit et de tenue aux vibrations.`
          },
          {
            task_name: `Flashing du Firmware Initial & Essais de Fonctionnement`,
            deliverable: `Prototype physique allumé et fonctionnel exécutant les séquences de test`,
            format: `Fiche d'essai matériel et vidéo de bon fonctionnement`,
            estimated_hours: 16,
            trade_rationale: `Vérification du parfait mariage entre le matériel physique et le code embarqué.`
          }
        ],
        visualVibe: 'Établi de haute précision, composants électroniques impeccables, finitions mates',
        innovationScore: 92,
        feasibilityScore: 97,
        impactScore: 94
      },
      {
        titleTemplate: (s, c) => `Dossier d'Industrialisation Petite Série & Nomenclature (BOM) pour ${c}`,
        tagline: (s, c, sec) => `Optimisation pour la fabrication (DFM) et sélection des fournisseurs de composants par ${s}`,
        category: 'Pré-Industrialisation & Sourcing Matériel',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Structure la faisabilité industrielle pour passer du prototype unitaire à la série répondant à "${p}".`,
        solvesProblem: (p, c) => `Supprime les surcoûts et ruptures d'approvisionnement bloquant "${p}".`,
        supportsMission: (m, c) => `Rend possible l'expansion industrielle voulue par "${m}".`,
        features: (s, c) => [
          `Nomenclature détaillée des composants (BOM) avec équivalences de stock`,
          `Fichiers de fabrication normalisés (Gerber, STEP de production, plans de perçage)`,
          `Plan de réduction des coûts unitaires (Cost-down analysis)`,
          `Sélection et qualification d'ateliers de fabrication partenaires`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Établissement de la Nomenclature Multi-Fournisseurs (BOM)`,
            deliverable: `Tableau complet des composants sourcés avec prix par palier et délais`,
            format: `Tableau de nomenclature Excel/Airtable avec liens distributeurs`,
            estimated_hours: 18,
            trade_rationale: `Sécurisation de la chaîne d'approvisionnement contre les pénuries.`
          },
          {
            task_name: `Revue DFM (Design For Manufacturing) des Pièces Plastiques & Métal`,
            deliverable: `Rapport d'ajustement des dépouilles, épaisseurs de parois et tolérances moules`,
            format: `Rapport d'optimisation DFM avec captures 3D annotées`,
            estimated_hours: 22,
            trade_rationale: `Élimination des défauts de démoulage et réduction du coût des outillages.`
          },
          {
            task_name: `Cahier des Charges pour les Ateliers de Fabrication`,
            deliverable: `Dossier de consultation fabricant complet et normes de contrôle qualité`,
            format: `Dossier de spécifications de sous-traitance PDF`,
            estimated_hours: 14,
            trade_rationale: `Contrôle strict des exigences de qualité auprès des usineurs.`
          }
        ],
        visualVibe: 'Nomenclatures précises, plans vectoriels éclatés, rigueur industrielle',
        innovationScore: 90,
        feasibilityScore: 98,
        impactScore: 93
      },
      {
        titleTemplate: (s, c) => `Banc de Test Physique Automatisé & Endurance Matérielle pour ${c}`,
        tagline: (s, c, sec) => `Création d'un banc d'essais mécaniques et électriques par ${s} pour garantir la robustesse face à ${sec}`,
        category: 'Banc de Test & Validation Qualité',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Met au point un dispositif de qualification pour éprouver les objets connectés face à "${p}".`,
        solvesProblem: (p, c) => `Garantit zéro défaut sur le terrain pour éliminer le point de rupture "${p}".`,
        supportsMission: (m, c) => `Instaure la fiabilité indispensable au succès de "${m}".`,
        features: (s, c) => [
          `Banc de test mécanique automatisé (pressions répétées, connectique)`,
          `Acquisition continue des tensions, courants et températures`,
          `Rapport d'endurance généré automatiquement avec détection de dérive`,
          `Chambre d'essais thermiques et simulations de contraintes réelles`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Conception & Montage du Banc de Test Matériel (${c})`,
            deliverable: `Banc physique instrumenté équipé de capteurs et actionneurs de test`,
            format: `Dispositif de test opérationnel & schémas de câblage`,
            estimated_hours: 28,
            trade_rationale: `Automatisation des cycles d'effort pour simuler des mois d'usage en quelques jours.`
          },
          {
            task_name: `Programmation du Script d'Acquisition & Détection d'Anomalies`,
            deliverable: `Programme Python/LabVIEW de pilotage des cycles et archivage des mesures`,
            format: `Code source de test & base de logs de mesures`,
            estimated_hours: 22,
            trade_rationale: `Enregistrement continu des paramètres électriques pour déceler toute fatigue.`
          },
          {
            task_name: `Campagne d'Essais d'Endurance & Rapport de Certification`,
            deliverable: `Rapport officiel de qualification d'endurance avec courbes de contraintes`,
            format: `Dossier de certification de test endurance PDF`,
            estimated_hours: 16,
            trade_rationale: `Preuve tangible de robustesse préalable à la mise sur le marché.`
          }
        ],
        visualVibe: 'Instruments de métrologie, graphiques d’efforts, banc en profilé d’aluminium',
        innovationScore: 91,
        feasibilityScore: 95,
        impactScore: 94
      },
      {
        titleTemplate: (s, c) => `Lot de Présérie Pilote & Gabarits d'Assemblage Manuel pour ${c}`,
        tagline: (s, c, sec) => `Production d'une première série de 20 unités complètes par ${s} pour déployer sur le terrain chez ${c}`,
        category: 'Présérie Pilote & Gabarits',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Fournit une flotte physique complète pour tester en conditions réelles la résolution de "${p}".`,
        solvesProblem: (p, c) => `Permet d'éprouver la solution face aux utilisateurs réels pour vaincre "${p}".`,
        supportsMission: (m, c) => `Fournit les équipements physiques nécessaires au lancement de "${m}".`,
        features: (s, c) => [
          `Série pilote de 10 à 30 unités identiques entièrement testées`,
          `Gabarits d'assemblage conçus pour accélérer le montage manuel`,
          `Packaging de protection adapté au transport sur site`,
          `Contrôle unitaire de bon fonctionnement avec rapport de conformité`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Fabrication des Gabarits de Montage & Outillage d'Atelier`,
            deliverable: `Outils et guides imprimés en 3D facilitant l'insertion des composants`,
            format: `Outillages d'assemblage fonctionnels`,
            estimated_hours: 18,
            trade_rationale: `Garantie d'une répétabilité absolue lors du montage de chaque unité.`
          },
          {
            task_name: `Assemblage & Câblage de la Présérie Complète (${c})`,
            deliverable: `Flotte de dispositifs IoT assemblés, fermés et prêts pour déploiement`,
            format: `Unités matérielles emballées & étiquetées avec numéros de série`,
            estimated_hours: 32,
            trade_rationale: `Production manuelle soignée respectant les normes de sécurité électrique.`
          },
          {
            task_name: `Contrôle Qualité de Fin de Ligne & Mise en Boîte`,
            deliverable: `Fiches de recette unitaire signées pour chaque unité livrée`,
            format: `Certificats de conformité de série`,
            estimated_hours: 14,
            trade_rationale: `Garantie que 100% des produits livrés sont exempts de défaut.`
          }
        ],
        visualVibe: 'Alignement ordonné d’unités identiques, finitions professionnelles soignées',
        innovationScore: 90,
        feasibilityScore: 98,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Amélioration Ergonomique Post-Terrain & Ajustement Mécanique pour ${c}`,
        tagline: (s, c, sec) => `Ajustements physiques des moules et fixations par ${s} suite aux premiers retours utilisateurs chez ${c}`,
        category: 'Optimisation Mécanique Itérative',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Perfectionne la maniabilité de l'objet pour clore définitivement le problème "${p}".`,
        solvesProblem: (p, c) => `Supprime les frictions physiques résiduelles rencontrées lors de l'usage de "${p}".`,
        supportsMission: (m, c) => `Offre une expérience produit sans compromis propulsant "${m}".`,
        features: (s, c) => [
          `Correction rapide des points de fragilité mécanique constatés`,
          `Ajustement des textures de surface pour une meilleure prise en main`,
          `Optimisation de l'accès aux connecteurs de recharge`,
          `Itération en boucle courte en moins de 72 heures`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Analyse des Traces d'Usure & Retours Utilisateurs Terrain`,
            deliverable: `Diagnostic d'usure mécanique et identification des points d'amélioration`,
            format: `Rapport de diagnostic matériel illustré`,
            estimated_hours: 14,
            trade_rationale: `Observation des micro-déformations après usage intensif.`
          },
          {
            task_name: `Modification des Fichiers de Fabrication & Renforcement des Zones Clés`,
            deliverable: `Versions corrigées des pièces intégrant nervures et congés de raccordement`,
            format: `Fichiers CAO mis à jour v2.0`,
            estimated_hours: 18,
            trade_rationale: `Augmentation de la résistance mécanique sans alourdir l'objet.`
          },
          {
            task_name: `Fabrication & Validation des Pièces Renforcées`,
            deliverable: `Échantillons modifiés validés par de nouveaux essais de traction/chute`,
            format: `Pièces de remplacement prêtes pour intégration`,
            estimated_hours: 16,
            trade_rationale: `Vérification concrète de l'élimination des fragilités antérieures.`
          }
        ],
        visualVibe: 'Comparatif avant/après technique, ajustements millimétriques précis',
        innovationScore: 89,
        feasibilityScore: 97,
        impactScore: 91
      },
      {
        titleTemplate: (s, c) => `Kit d'Accessoires & Supports Modulaires Dédiés pour ${c}`,
        tagline: (s, c, sec) => `Création de fixations murales, véhicules et supports de charge par ${s} adaptés au secteur ${sec}`,
        category: 'Accessoires & Intégration Matérielle',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Conçoit l'écosystème d'accessoires physiques indispensables à l'installation face à "${p}".`,
        solvesProblem: (p, c) => `Permet une installation universelle sans dégrader les infrastructures existantes sur "${p}".`,
        supportsMission: (m, c) => `Démultiplie les cas d'usage terrain pour "${m}".`,
        features: (s, c) => [
          `Système d'encliquetage rapide (Quick-release) sécurisé`,
          `Supports orientables multi-angles résistants aux chocs`,
          `Dock de recharge intelligent avec guidage magnétique`,
          `Matériaux traités anti-UV et anti-corrosion`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Conception des Mécanismes d'Encliquetage & Verrouillage`,
            deliverable: `Plans 3D des systèmes de fixation avec simulation d'efforts`,
            format: `Modèles 3D CAO & animation de mécanisme`,
            estimated_hours: 20,
            trade_rationale: `Création d'un geste d'accroche fluide d'une seule main.`
          },
          {
            task_name: `Usinage & Prototypage des Docks de Recharge Rapide`,
            deliverable: `Station d'accueil physique avec intégration des plots de charge Pogo-pins`,
            format: `Prototypes fonctionnels assemblés`,
            estimated_hours: 24,
            trade_rationale: `Assurance d'un contact électrique parfait à chaque dépose.`
          },
          {
            task_name: `Essais de Tenue aux Vibrations et Chocs des Supports`,
            deliverable: `Rapport de résistance dynamique conforme aux normes transport`,
            format: `Attestation de tenue aux vibrations`,
            estimated_hours: 14,
            trade_rationale: `Validation pour montage dans des véhicules ou environnements industriels agités.`
          }
        ],
        visualVibe: 'Mécanismes précis en polymère technique noir mat et inserts laiton',
        innovationScore: 91,
        feasibilityScore: 96,
        impactScore: 92
      },
      {
        titleTemplate: (s, c) => `Documentation Technique d'Atelier & Guide de Maintenance de ${c}`,
        tagline: (s, c, sec) => `Rédaction des manuels d'assemblage, schémas de démontage et pièces de rechange par ${s}`,
        category: 'Manuel d’Atelier & Maintenance Matérielle',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Formalise les procédures de montage pour assurer l'autonomie des équipes face à "${p}".`,
        solvesProblem: (p, c) => `Évite les immobilisations d'appareils et garantit une maintenance éclair sur "${p}".`,
        supportsMission: (m, c) => `Pérennise la fiabilité opérationnelle pour soutenir "${m}".`,
        features: (s, c) => [
          `Notice d'assemblage étape par étape avec schémas 3D éclatés clairs`,
          `Guide de diagnostic rapide et résolution des pannes courantes`,
          `Répertoire des couples de serrage et références de consommables`,
          `Format numérique interactif consultable sur tablette d'atelier`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Élaboration des Vues Éclatées & Nomenclatures Visuelles`,
            deliverable: `Illustrations techniques 3D vectorielles de chaque sous-ensemble`,
            format: `Fichiers vectoriels & schémas techniques haute résolution`,
            estimated_hours: 18,
            trade_rationale: `Compréhension visuelle immédiate sans texte ambigu.`
          },
          {
            task_name: `Rédaction des Procédures Opératoires Standardisées (SOP)`,
            deliverable: `Manuel complet d'atelier décrivant les 10 étapes d'assemblage et contrôle`,
            format: `Manuel de maintenance d'atelier PDF & version web`,
            estimated_hours: 16,
            trade_rationale: `Standardisation de la qualité pour tout nouvel opérateur.`
          },
          {
            task_name: `Kit de Dépannage & Liste des Pièces d'Usure Fréquente`,
            deliverable: `Catalogue des pièces détachées et kit d'intervention d'urgence`,
            format: `Fiche d'intervention rapide plastifiée & base de données`,
            estimated_hours: 12,
            trade_rationale: `Réduction du temps moyen de réparation (MTTR) à moins de 15 minutes.`
          }
        ],
        visualVibe: 'Documentation d’ingénierie soignée, schémas isométriques monochromes précis',
        innovationScore: 88,
        feasibilityScore: 99,
        impactScore: 90
      }
    ];
  }

  // =========================================================================
  // ARCHETYPES: DÉVELOPPEMENT & TECH
  // =========================================================================
  private static getDevTechArchetypes(skillName: string): CraftOpportunityArchetype[] {
    return [
      {
        titleTemplate: (s, c) => `Plateforme Logicielle Métier & Micro-Services de ${c}`,
        tagline: (s, c, sec) => `Développement d'une architecture technique robuste et hautement disponible par ${s} pour le secteur ${sec}`,
        category: 'Architecture Logicielle & API Haute Performance',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Applique l'expertise de ${s} pour coder et déployer une solution logicielle sur-mesure résolvant "${p}".`,
        solvesProblem: (p, c) => `Supprime les lenteurs, pannes et failles associées à "${p}" grâce à un code moderne et scalable.`,
        supportsMission: (m, c) => `Fournit l'infrastructure technologique indispensable pour atteindre "${m}".`,
        features: (s, c) => [
          `Architecture modulaire découpée en services résilients`,
          `API REST / GraphQL haut débit avec temps de réponse sub-seconde`,
          `Base de données optimisée et mise en cache intelligente`,
          `Interface web et mobile fluide répondant aux plus hauts standards d'accessibilité`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Conception Technique & Modélisation de l'Architecture (${s})`,
            deliverable: `Dossier d'Architecture Technique (DAT) et schémas d'intégration`,
            format: `Spécifications techniques Markdown / PDF & Schémas C4`,
            estimated_hours: 24,
            trade_rationale: `Définition des fondations techniques pour garantir scalabilité et sécurité.`
          },
          {
            task_name: `Développement du Cœur Applicatif & Logique Métier (${s})`,
            deliverable: `Code source propre, testé unitairement et documenté`,
            format: `Dépôt Git avec couverture de tests > 85%`,
            estimated_hours: 36,
            trade_rationale: `Codage rigoureux des algorithmes et processus clés répondant aux besoins de ${c}.`
          },
          {
            task_name: `Intégration d'API & Optimisation des Performances`,
            deliverable: `Endpoints testés en charge et connecteurs de données opérationnels`,
            format: `Documentation Swagger / OpenAPI & Rapports k6`,
            estimated_hours: 20,
            trade_rationale: `Garantie de fluidité sous forte affluence et interopérabilité avec les systèmes tiers.`
          }
        ],
        visualVibe: 'Code TypeScript épuré, schémas d’architecture néo-modernes, terminal sombre',
        innovationScore: 94,
        feasibilityScore: 95,
        impactScore: 97
      },
      {
        titleTemplate: (s, c) => `Dispositif Matériel & Terminal d'Intégration Embarquée de ${c}`,
        tagline: (s, c, sec) => `Intégration conjointe du matériel et du code par ${s} pour équiper les équipes terrain de ${c}`,
        category: 'Système Matériel Connecté & Firmware',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Déploie des équipements matériels programmés pour collecter et traiter les données sur le terrain face à "${p}".`,
        solvesProblem: (p, c) => `Relie le monde physique et le système digital pour éradiquer les saisies manuelles de "${p}".`,
        supportsMission: (m, c) => `Démultiplie la présence physique et l'efficacité opérationnelle de "${m}".`,
        features: (s, c) => [
          `Boîtier physique robuste avec capteurs et puces de traitement intégrées`,
          `Firmware embarqué résilient avec mise à jour à distance sécurisée`,
          `Communication sans fil cryptée avec les serveurs centraux`,
          `Faible consommation énergétique permettant une autonomie prolongée`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Sélection & Assemblage des Composants Matériels (${s})`,
            deliverable: `Prototype physique instrumenté et schémas d'interconnexion`,
            format: `Prototype physique opérationnel & schémas électroniques`,
            estimated_hours: 22,
            trade_rationale: `Choix des processeurs et capteurs les plus efficients pour le secteur ${sec}.`
          },
          {
            task_name: `Développement du Code Bas Niveau & Pilotes de Périphériques`,
            deliverable: `Firmware compilé avec gestion des interruptions et connectivité`,
            format: `Code source C/Rust & binaire flashable`,
            estimated_hours: 30,
            trade_rationale: `Garantie d'une réactivité matérielle déterministe en temps réel.`
          },
          {
            task_name: `Tests de Résistance Environnementale & Validation Terrain`,
            deliverable: `Rapport de qualification thermique et endurance mécanique`,
            format: `Rapport de test matériel certifié`,
            estimated_hours: 16,
            trade_rationale: `Vérification de la fiabilité continue en conditions réelles d'exploitation.`
          }
        ],
        visualVibe: 'Boîtier noir mat en aluminium extrudé, voyants d’état OLED discrets',
        innovationScore: 93,
        feasibilityScore: 92,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Audit Technique, Refactorisation & Modernisation par ${s}`,
        tagline: (s, c, sec) => `Mission d'expertise approfondie par ${s} pour assainir la dette technique et accélérer ${c}`,
        category: 'Audit & Conseil en Ingénierie Logicielle',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Mobilise l'expertise pointue de ${s} pour diagnostiquer et démanteler les blocages techniques de "${p}".`,
        solvesProblem: (p, c) => `Identifie les goulets d'étranglement cachés et remédie aux failles sous-jacentes de "${p}".`,
        supportsMission: (m, c) => `Restaure la vélocité et la sérénité nécessaires pour réaliser "${m}".`,
        features: (s, c) => [
          `Audit exhaustif du code source, des dépendances et de la sécurité`,
          `Plan d'action de refactorisation priorisé par impact commercial`,
          `Accompagnement et mentorat technique des équipes internes`,
          `Mise en place de normes de qualité logicielle mesurables`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Audit Statique & Dynamique de la Base de Code (${s})`,
            deliverable: `Rapport d'audit de santé technique avec cartographie des risques`,
            format: `Rapport d'audit technique détaillé PDF`,
            estimated_hours: 18,
            trade_rationale: `Détection des goulets de performance et des vulnérabilités critiques.`
          },
          {
            task_name: `Session de Refactorisation Ciblée sur les Modules Critiques`,
            deliverable: `Pull requests de nettoyage et restructuration des flux lents`,
            format: `Branches Git documentées & comparatifs de vélocité`,
            estimated_hours: 28,
            trade_rationale: `Amélioration immédiate des temps de calcul et réduction de la complexité cyclomatique.`
          },
          {
            task_name: `Établissement du Guide de Bonnes Pratiques Techniques`,
            deliverable: `Normes de développement, linters et règles d'intégration continue`,
            format: `Guide technique partagé & configurations automatisées`,
            estimated_hours: 14,
            trade_rationale: `Garantie que la dette technique ne se reforme pas dans les développements futurs.`
          }
        ],
        visualVibe: 'Rapports d’ingénierie impeccables, graphiques de benchmarks précis',
        innovationScore: 89,
        feasibilityScore: 98,
        impactScore: 92
      },
      {
        titleTemplate: (s, c) => `Pipeline CI/CD Automatisé & Infrastructure Cloud Évolutive de ${c}`,
        tagline: (s, c, sec) => `Automatisation complète des déploiements et sécurisation cloud par ${s}`,
        category: 'DevOps & Infrastructure as Code',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Automatise la chaîne de livraison et stabilise les serveurs pour éliminer les pannes de "${p}".`,
        solvesProblem: (p, c) => `Éradique les erreurs humaines de mise en production et garantit la haute disponibilité.`,
        supportsMission: (m, c) => `Offre une résilience 24/7 permettant l'expansion mondiale de "${m}".`,
        features: (s, c) => [
          `Pipelines de livraison continue (CI/CD) avec tests automatisés systématiques`,
          `Infrastructure déclarative (Terraform/Kubernetes) réplicable en quelques minutes`,
          `Supervision proactive et alertes automatiques avant impact utilisateur`,
          `Politique de sauvegardes chiffrées et plan de reprise d'activité (PRA)`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Définition de l'Infrastructure as Code (IaC) (${s})`,
            deliverable: `Scripts Terraform et manifestes Kubernetes versionnés`,
            format: `Dépôt Git d'infrastructure déclarative`,
            estimated_hours: 22,
            trade_rationale: `Reproductibilité parfaite des environnements sans dérive de configuration.`
          },
          {
            task_name: `Automatisation des Pipelines de Test & Déploiement Continu`,
            deliverable: `Workflows CI/CD sécurisés avec déploiement zéro-coupure (Zero-Downtime)`,
            format: `Configurations YAML GitHub Actions / GitLab CI`,
            estimated_hours: 24,
            trade_rationale: `Mise en production sécurisée en quelques clics sans interruption de service.`
          },
          {
            task_name: `Mise en Place de la Stack de Monitoring & Alertes`,
            deliverable: `Tableaux de bord d'observabilité Prometheus/Grafana opérationnels`,
            format: `Dashboards de télémétrie en temps réel`,
            estimated_hours: 16,
            trade_rationale: `Détection des anomalies de trafic ou mémoire avant toute dégradation.`
          }
        ],
        visualVibe: 'Tableaux de bord sombres Grafana, métriques temps réel luminescentes',
        innovationScore: 92,
        feasibilityScore: 96,
        impactScore: 94
      },
      {
        titleTemplate: (s, c) => `Passerelle API Haute Sécurité & Contrôle d'Accès pour ${c}`,
        tagline: (s, c, sec) => `Protection des endpoints et gestion des flux critiques par ${s}`,
        category: 'Sécurité Applicative & Passerelle API',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Verrouille les échanges de données et élimine les risques d'intrusion liés à "${p}".`,
        solvesProblem: (p, c) => `Protège l'intégrité des informations sensibles de ${c}.`,
        supportsMission: (m, c) => `Garantit la conformité et la confiance institutionnelle requises par "${m}".`,
        features: (s, c) => [
          `Chiffrement de bout en bout et jetons d'authentification stricts (mTLS, OAuth2)`,
          `Limiteur de débit (Rate limiting) et protection anti-DDoS dynamique`,
          `Traçabilité infalsifiable de chaque requête entrante et sortante`,
          `Validation stricte des schémas de données à l'entrée du système`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Conception de la Passerelle d'Authentification & Rôles (RBAC)`,
            deliverable: `Microservice de gestion d'identités et contrôle d'accès granulaire`,
            format: `Code source de la passerelle & politiques IAM`,
            estimated_hours: 26,
            trade_rationale: `Garantie que chaque utilisateur n'accède qu'aux ressources strictement autorisées.`
          },
          {
            task_name: `Intégration des Pare-Feux Applicatifs (WAF) & Rate Limiting`,
            deliverable: `Règles de filtrage actif et blocage des charges suspectes`,
            format: `Configurations de proxy inverse (Kong/Envoy) testées`,
            estimated_hours: 20,
            trade_rationale: `Protection contre l'asphyxie des serveurs par des requêtes malveillantes.`
          },
          {
            task_name: `Audit de Pénétration & Validation des Chiffrements`,
            deliverable: `Rapport de résistance cryptographique et d'étanchéité des endpoints`,
            format: `Rapport d'audit de sécurité des API`,
            estimated_hours: 16,
            trade_rationale: `Validation de conformité avant ouverture aux partenaires externes.`
          }
        ],
        visualVibe: 'Symboles cryptographiques discrets, vert émeraude de sécurité, rigueur technique',
        innovationScore: 93,
        feasibilityScore: 94,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Boîte Noire Télémétrique & Capteur Terrain Embarqué de ${c}`,
        tagline: (s, c, sec) => `Enregistreur physique de paramètres d'exploitation conçu par ${s} pour ${sec}`,
        category: 'Équipement Matériel & Journalisation Physique',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Capture la vérité terrain dans un boîtier physique inviolable pour résoudre "${p}".`,
        solvesProblem: (p, c) => `Offre une traçabilité matérielle incontestable face aux litiges de "${p}".`,
        supportsMission: (m, c) => `Apporte la preuve irréfutable de conformité nécessaire à "${m}".`,
        features: (s, c) => [
          `Boîtier physique scellé avec mémoire flash chiffrée résistante`,
          `Acquisition continue des flux capteurs sans dépendance au réseau`,
          `Horodatage cryptographique matériel des événements`,
          `Transmission différée dès détection d'une connexion réseau valide`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Assemblage Matériel de l'Enregistreur Autonome (${s})`,
            deliverable: `Boîtier physique instrumenté et validé thermiquement`,
            format: `Module physique prêt pour déploiement`,
            estimated_hours: 22,
            trade_rationale: `Conception résistante aux vibrations et coupures d'alimentation impromptues.`
          },
          {
            task_name: `Programmation du Journaliseur Chiffré & Horodatage`,
            deliverable: `Firmware d'enregistrement continu en mémoire circulaire sécurisée`,
            format: `Code source bas niveau C & pilotes de mémoire flash`,
            estimated_hours: 28,
            trade_rationale: `Prévention absolue de la corruption des données lors d'extinctions brutales.`
          },
          {
            task_name: `Tests d'Extraction Sécurisée & Contrôle d'Intégrité`,
            deliverable: `Outil d'audit et vérification des signatures d'enregistrement`,
            format: `Application d'extraction de données & rapport de test`,
            estimated_hours: 14,
            trade_rationale: `Garantie que les logs ne peuvent être altérés par aucun tiers.`
          }
        ],
        visualVibe: 'Boîtier métallique scellé, visserie torx industrielle, étiquetage laser',
        innovationScore: 91,
        feasibilityScore: 93,
        impactScore: 94
      },
      {
        titleTemplate: (s, c) => `Programme d'Éco-Conception Numérique & Optimisation FinOps de ${c}`,
        tagline: (s, c, sec) => `Réduction drastique des consommations cloud et de l'empreinte carbone par ${s}`,
        category: 'Green IT & Optimisation des Coûts',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p, m, c) => `Allège le code et restructure les ressources cloud pour délester ${c} du fardeau financier de "${p}".`,
        solvesProblem: (p, c) => `Réduit les factures d'infrastructure de 30% à 50% tout en boostant la rapidité de "${p}".`,
        supportsMission: (m, c) => `Assure la rentabilité et la conformité environnementale au cœur de "${m}".`,
        features: (s, c) => [
          `Audit fin des coûts par service cloud et détection des ressources dormantes`,
          `Optimisation des requêtes et diminution drastique des cycles processeur gaspillés`,
          `Extinction automatisée des environnements de test hors heures ouvrées`,
          `Bilan d'émissions de carbone numérique et plan de sobriété validé`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Audit de Facturation Cloud & Détection des Gaspillages (${s})`,
            deliverable: `Rapport détaillé d'allocation des coûts et matrice de réduction budgétaire`,
            format: `Dossier d'audit FinOps avec recommandations chiffrées`,
            estimated_hours: 16,
            trade_rationale: `Repérage immédiat des surdimensionnements de serveurs et stockages inutilisés.`
          },
          {
            task_name: `Optimisation du Code & Allègement des Requêtes Gourmandes`,
            deliverable: `Code réécrit pour consommer 40% de CPU et mémoire en moins`,
            format: `Branches de code optimisées & métriques de comparaison`,
            estimated_hours: 26,
            trade_rationale: `Augmentation de l'efficience algorithmique pour baisser les besoins de serveurs.`
          },
          {
            task_name: `Mise en Place de Politiques d'Auto-Scaling Économe`,
            deliverable: `Règles automatisées d'allocation dynamique et rapport d'économie d'énergie`,
            format: `Scripts d'automatisation cloud & dashboard RSE`,
            estimated_hours: 16,
            trade_rationale: `Ajustement automatique des ressources à la seconde près selon l'affluence réelle.`
          }
        ],
        visualVibe: 'Écrans d’analyse budgétaire épurés, vert d’éco-conception, typographie sobre',
        innovationScore: 92,
        feasibilityScore: 97,
        impactScore: 95
      }
    ];
  }

  // =========================================================================
  // ARCHETYPES: DESIGN, CRÉATION & UX/UI
  // =========================================================================
  private static getDesignUxArchetypes(skillName: string): CraftOpportunityArchetype[] {
    return [
      {
        titleTemplate: (s, c) => `Design System Centralisé & Expérience Utilisateur Haute Fidélité de ${c}`,
        tagline: (s, c, sec) => `Unification des parcours et création de la bibliothèque de composants par ${s} pour ${sec}`,
        category: 'Design d’Interface & Design System',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Restructure l'ergonomie visuelle et l'architecture d'information pour éliminer l'incompréhension de "${p}".`,
        solvesProblem: (p, c) => `Supprime les frictions de parcours et décuple le taux de conversion sur "${p}".`,
        supportsMission: (m, c) => `Propage une image de marque d'excellence propulsant "${m}".`,
        features: (s, c) => [
          `Bibliothèque de composants Figma haute fidélité modulaire et documentée`,
          `Design tokens synchronisables directement dans le code des développeurs`,
          `Parcours responsive testés et adaptés du smartphone à l'écran 4K`,
          `Conformité totale avec les normes internationales d'accessibilité (WCAG AAA)`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Recherche Utilisateur & Cartographie des Parcours UX (${s})`,
            deliverable: `User flows détaillés et wireframes basse fidélité validés`,
            format: `Figma & Dossier d'architecture de l'information`,
            estimated_hours: 22,
            trade_rationale: `Identification précise des zones d'hésitation et d'abandon des utilisateurs.`
          },
          {
            task_name: `Conception des Maquettes UI Haute Fidélité & Système Typographique`,
            deliverable: `Écrans maîtres haute définition avec variantes d'état (hover, active, disabled)`,
            format: `Fichiers Figma maîtres éditables avec styles globaux`,
            estimated_hours: 32,
            trade_rationale: `Création d'une identité visuelle moderne et rassurante génératrice d'engagement.`
          },
          {
            task_name: `Création de la Librairie de Design Tokens & Guide de Livraison (Handoff)`,
            deliverable: `Spécifications techniques pour les développeurs front-end et tokens CSS/JSON`,
            format: `Export Storybook / Figma Tokens & documentation`,
            estimated_hours: 18,
            trade_rationale: `Accélération du travail des développeurs et garantie de conformité pixel-perfect.`
          }
        ],
        visualVibe: 'Grilles géométriques suisses rigoureuses, contrastes typographiques élégants',
        innovationScore: 94,
        feasibilityScore: 96,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Borne Interactive Tactile & Signalétique Phygitale de ${c}`,
        tagline: (s, c, sec) => `Dispositif d'accueil physique avec interface graphique immersive conçu par ${s}`,
        category: 'Interface Phygitale & Borne d’Accueil',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Conçoit l'interface physique et les visuels de guidage sur site pour résoudre le blocage de "${p}".`,
        solvesProblem: (p, c) => `Oriente les usagers en temps réel et désengorge les files d'attente de "${p}".`,
        supportsMission: (m, c) => `Matérialise concrètement l'innovation sur les lieux d'exploitation de "${m}".`,
        features: (s, c) => [
          `Châssis physique ergonomique adapté à toutes les hauteurs et morphologies`,
          `Interface tactile fluide à grands éléments facilement cliquables`,
          `Signalétique lumineuse d'indication visuelle à distance`,
          `Système d'impression de tickets ou badges QR code instantané`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Étude d'Ergonomie Spatiale & Habillage du Totem Physique (${s})`,
            deliverable: `Plans d'habillage graphique et gabarit d'intégration physique`,
            format: `Plans vectoriels d'impression & rendus 3D du totem`,
            estimated_hours: 20,
            trade_rationale: `Prise en compte des angles de vision et des contraintes d'éclairage ambiant.`
          },
          {
            task_name: `Design Visuel de l'Interface de Borne & Micro-Interactions`,
            deliverable: `Écrans tactiles à fort contraste avec animations de transition immédiates`,
            format: `Prototypes animés Figma / Protopie pour écran tactile`,
            estimated_hours: 28,
            trade_rationale: `Navigation ultra-intuitive permettant à n'importe quel novice d'accomplir son action en 30s.`
          },
          {
            task_name: `Recette Utilisateur In Situ & Ajustements Ergonomiques`,
            deliverable: `Rapport de tests de passage et optimisations de taille de zones cliquables`,
            format: `Rapport d'essais terrain et correctifs appliqués`,
            estimated_hours: 14,
            trade_rationale: `Validation que le totem résiste aux reflets solaires et à un flux continu d'usagers.`
          }
        ],
        visualVibe: 'Monolithes épurés en métal mat, écrans haute luminosité, iconographie géante',
        innovationScore: 92,
        feasibilityScore: 94,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Étude UX Approfondie & Diagnostic d'Usabilité par ${s}`,
        tagline: (s, c, sec) => `Campagne d'interviews et d'analyses comportementales par ${s} pour lever les freins de ${c}`,
        category: 'Recherche Utilisateur & Audit UX',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Explore scientifiquement les comportements des usagers pour mettre à nu les causes profondes de "${p}".`,
        solvesProblem: (p, c) => `Remplace les suppositions par des données probantes pour résoudre définitivement "${p}".`,
        supportsMission: (m, c) => `Sécurise les investissements futurs en assurant l'alignement avec les usagers pour "${m}".`,
        features: (s, c) => [
          `Entretiens utilisateurs qualitatifs enregistrés et analysés en profondeur`,
          `Tests d'utilisabilité modérés avec enregistrement du parcours oculaire`,
          `Cartographie d'empathie et personas basés sur la réalité terrain`,
          `Matrice d'impact-effort priorisant les chantiers à forte rentabilité`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Préparation & Conduite des Sessions de Tests Utilisateurs (${s})`,
            deliverable: `Grille de test, protocole d'observation et animation de 12 entretiens`,
            format: `Enregistrements vidéo annotés & synthèses de verbatim`,
            estimated_hours: 24,
            trade_rationale: `Collecte directe des difficultés rencontrées par de vrais utilisateurs.`
          },
          {
            task_name: `Analyse des Données Comportementales & Cartographie des Friction Points`,
            deliverable: `Rapport d'audit UX avec taux de réussite aux tâches et temps moyen de complétion`,
            format: `Dossier de recherche utilisateur illustré PDF`,
            estimated_hours: 20,
            trade_rationale: `Identification chirurgicale des écrans où l'utilisateur se sent perdu.`
          },
          {
            task_name: `Restitution Stratégique & Matrice de Recommandations d'Action`,
            deliverable: `Plan de remédiation UX priorisé présenté au comité de direction de ${c}`,
            format: `Présentation exécutive & feuille de route UX`,
            estimated_hours: 14,
            trade_rationale: `Fourniture d'une feuille de route claire pour guider les développeurs et marketeurs.`
          }
        ],
        visualVibe: 'Diagrammes de Sankey clairs, citations utilisateurs mises en valeur, sobriété analytique',
        innovationScore: 89,
        feasibilityScore: 98,
        impactScore: 93
      },
      {
        titleTemplate: (s, c) => `Suite d'Animations Motion Design & Vidéo Explicative de ${c}`,
        tagline: (s, c, sec) => `Création d'actifs animés 2D/3D percutants par ${s} pour clarifier l'offre de ${c}`,
        category: 'Motion Design & Contenu Visuel Dynamique',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Vulgarise et dynamise les concepts complexes par le mouvement pour éliminer l'incompréhension de "${p}".`,
        solvesProblem: (p, c) => `Capte l'attention et transmet la proposition de valeur en moins de 60 secondes.`,
        supportsMission: (m, c) => `Booste la notoriété et la mémorisation pour réussir "${m}".`,
        features: (s, c) => [
          `Vidéo explicative héroïque rythmée avec synchronisation sonore sur-mesure`,
          `Boucles d'animations Lottie ultra-légères intégrées directement dans le site web`,
          `Déclinaisons aux formats réseaux sociaux (16:9, 9:16 vertical, 1:1 carré)`,
          `Direction artistique visuelle alignée avec la charte haut de gamme de la marque`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Écriture du Storyboard & Direction Artistique Visuelle (${s})`,
            deliverable: `Planches de storyboard détaillées avec intentions de mouvement et texte voix off`,
            format: `Storyboard vectoriel complet & moodboard d'animation`,
            estimated_hours: 20,
            trade_rationale: `Structuration narrative garantissant un impact émotionnel et pédagogique maximal.`
          },
          {
            task_name: `Animation Graphique & Rendu des Séquences Maîtresses (After Effects)`,
            deliverable: `Animation complète haute définition 4K avec courbes de transition fluides`,
            format: `Fichiers sources After Effects & exports ProRes master`,
            estimated_hours: 32,
            trade_rationale: `Chorégraphie visuelle rigoureuse donnant du dynamisme et de la prestance à ${c}.`
          },
          {
            task_name: `Export des Micro-Animations Lottie pour Intégration Web/App`,
            deliverable: `Package de fichiers JSON vectoriels ultra-légers prêts pour les développeurs`,
            format: `Fichiers Lottie .json & guide d'implémentation code`,
            estimated_hours: 14,
            trade_rationale: `Garantie d'animations interactives ultra-rapides sans alourdir le temps de chargement web.`
          }
        ],
        visualVibe: 'Cinématique fluide, transitions morphiques élégantes, palettes de couleurs vives',
        innovationScore: 93,
        feasibilityScore: 95,
        impactScore: 94
      },
      {
        titleTemplate: (s, c) => `Refonte de la Charte de Marque & Identité Visuelle Globale de ${c}`,
        tagline: (s, c, sec) => `Création du nouveau langage visuel et du Brand Book par ${s} pour dominer le secteur ${sec}`,
        category: 'Identité de Marque & Stratégie Visuelle',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Réinvente l'expression graphique et le prestige perçu pour surpasser le blocage de "${p}".`,
        solvesProblem: (p, c) => `Restaure une image forte et mémorable mettant fin au déficit de visibilité de "${p}".`,
        supportsMission: (m, c) => `Positionne ${c} en leader incontesté sur son marché pour "${m}".`,
        features: (s, c) => [
          `Nouveau logotype géométrique et système de signes distinctifs déclinables`,
          `Palette chromatique propriétaire et système typographique statutaire`,
          `Brand Book complet régissant tous les points de contact digitaux et physiques`,
          `Kits de templates prêts à l'emploi pour les réseaux, présentations et documents officiels`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Exploration Conceptuelle & Création des Pistes d'Identité (${s})`,
            deliverable: `Trois territoires de marque visuels complets présentés au comité de direction`,
            format: `Planches d'exploration de marque & maquettes de mise en situation`,
            estimated_hours: 26,
            trade_rationale: `Recherche graphique approfondie pour ancrer la singularité de ${c}.`
          },
          {
            task_name: `Finalisation Vectorielle du Système d'Identité & Typographie`,
            deliverable: `Logotype décliné sous toutes ses formes, icônes personnalisées et règles d'usage`,
            format: `Package de fichiers vectoriels SVG/EPS & polices web optimisées`,
            estimated_hours: 24,
            trade_rationale: `Création d'actifs graphiques parfaits utilisables sur tout support sans distorsion.`
          },
          {
            task_name: `Rédaction du Brand Book & Gabarits Opérationnels d'Équipe`,
            deliverable: `Guide de normes graphiques complet de 60+ pages et kits Canva/Figma`,
            format: `Brand Book PDF interactif & templates prêts à l'emploi`,
            estimated_hours: 18,
            trade_rationale: `Autonomie totale des équipes pour produire des contenus toujours conformes.`
          }
        ],
        visualVibe: 'Minimalisme luxueux, typographie sculpturale, contrastes saisissants',
        innovationScore: 91,
        feasibilityScore: 97,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Packaging Intelligent & Unboxing Phygital pour les Produits de ${c}`,
        tagline: (s, c, sec) => `Design volumique de conditionnement avec puces NFC et réalité augmentée par ${s}`,
        category: 'Packaging Structurel & Expérience Unboxing',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Sublime le premier contact physique du client avec le produit pour vaincre "${p}".`,
        solvesProblem: (p, c) => `Transforme un déballage banal en un moment de conversion et de fidélisation mémorable.`,
        supportsMission: (m, c) => `Élève la valeur perçue de l'offre pour garantir "${m}".`,
        features: (s, c) => [
          `Boîte structurelle sur-mesure découpée au millimètre sans plastique`,
          `Intégration discrète d'une puce NFC ouvrant directement l'application de ${c}`,
          `Matériaux éco-responsables nobles (carton teinté masse, dorure à chaud discrète)`,
          `Guide de démarrage rapide sérigraphié à l'intérieur du rabat`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Étude des Lignes de Découpe (Dieline) & Prototypage Papier (${s})`,
            deliverable: `Gabarit vectoriel de pliage à plat et maquette physique en blanc assemblée`,
            format: `Fichiers vectoriels Illustrator de découpe & prototype papier`,
            estimated_hours: 20,
            trade_rationale: `Optimisation du pliage pour un montage rapide en atelier sans colle toxique.`
          },
          {
            task_name: `Graphisme du Packaging & Intégration de la Connectivité NFC`,
            deliverable: `Fichiers d'impression haute définition 300 DPI CMJN avec vernis sélectif`,
            format: `Fichiers de photogravure & puce NFC programmée`,
            estimated_hours: 24,
            trade_rationale: `Harmonie parfaite entre l'élégance visuelle et l'interaction digitale instantanée.`
          },
          {
            task_name: `Validation de la Résistance au Transport & Tests Postaux`,
            deliverable: `Rapport d'essais de chute et d'écrasement pour garantir l'intégrité du produit`,
            format: `Attestation de résistance d'emballage`,
            estimated_hours: 12,
            trade_rationale: `Assurance que chaque client reçoit un colis irréprochable.`
          }
        ],
        visualVibe: 'Textures papier feutré, gaufrage subtil, pliages architecturaux parfaits',
        innovationScore: 90,
        feasibilityScore: 96,
        impactScore: 93
      },
      {
        titleTemplate: (s, c) => `Micro-Copie d'Interface (UX Writing) & Ton de Voix Produit de ${c}`,
        tagline: (s, c, sec) => `Rédaction de l'ensemble des textes d'interface par ${s} pour guider avec bienveillance les utilisateurs`,
        category: 'UX Writing & Content Design',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Clarifie chaque mot, bouton et message pour éliminer la confusion entourant "${p}".`,
        solvesProblem: (p, c) => `Fait disparaître les doutes des utilisateurs et réduit les sollicitations au support client.`,
        supportsMission: (m, c) => `Insuffle de la confiance et de la clarté indispensables à "${m}".`,
        features: (s, c) => [
          `Audit et réécriture de tous les libellés de l'interface (boutons, infobulles, erreurs)`,
          `Guide de style rédactionnel (Tone of Voice) adapté à la personnalité de la marque`,
          `Messages d'erreur constructifs indiquant immédiatement la solution à l'utilisateur`,
          `Parcours d'onboarding textuel progressif et déculpabilisant`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Audit Éditorial de l'Interface Existante & Détection du Jargon (${s})`,
            deliverable: `Inventaire des textes ambigus ou anxiogènes et propositions de simplification`,
            format: `Matrice comparative des textes actuels vs recommandés`,
            estimated_hours: 16,
            trade_rationale: `Éradication du vocabulaire technique opaque rejeté par les utilisateurs.`
          },
          {
            task_name: `Rédaction Complète de la Micro-Copie de l'Application`,
            deliverable: `Textes validés pour chaque écran, modale et message système`,
            format: `Fichiers de contenus organisés par parcours (JSON/Figma Strings)`,
            estimated_hours: 22,
            trade_rationale: `Formulation concise et bienveillante incitant naturellement à l'action.`
          },
          {
            task_name: `Création du Guide de Style UX Writing de la Marque`,
            deliverable: `Règles d'écriture d'interface pérennes pour les futures équipes produit`,
            format: `Guide de rédaction UX partagé Notion / PDF`,
            estimated_hours: 14,
            trade_rationale: `Garantie d'une voix cohérente et uniforme sur tous les futurs développements.`
          }
        ],
        visualVibe: 'Textes percutants ciselés, mise en page aérée, pédagogie empathique',
        innovationScore: 91,
        feasibilityScore: 98,
        impactScore: 94
      }
    ];
  }

  // =========================================================================
  // ARCHETYPES: MARKETING DIGITAL & GROWTH
  // =========================================================================
  private static getMarketingGrowthArchetypes(skillName: string): CraftOpportunityArchetype[] {
    return [
      {
        titleTemplate: (s, c) => `Moteur d'Acquisition Multicanal & Machine de Croissance de ${c}`,
        tagline: (s, c, sec) => `Déploiement de funnels de conversion ultra-ciblés par ${s} pour conquérir le secteur ${sec}`,
        category: 'Acquisition Digitale & Funnels de Vente',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Structure et automatise l'acquisition de trafic qualifié pour pulvériser le frein de "${p}".`,
        solvesProblem: (p, c) => `Génère un flux prédictible de prospects chauds pour mettre fin à "${p}".`,
        supportsMission: (m, c) => `Débloque la croissance rapide des revenus attendue pour "${m}".`,
        features: (s, c) => [
          `Funnels de vente automatisés avec tests A/B continus des pages de capture`,
          `Campagnes d'acquisition payante pilotées au retour sur dépense publicitaire (ROAS)`,
          `Tracking serveur résilient contournant les bloqueurs et restrictions de cookies`,
          `Segmentation comportementale déclenchant des scénarios personnalisés en temps réel`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Cartographie du Tunnel d'Acquisition & Architecture des Campagnes (${s})`,
            deliverable: `Plan de tracking, schéma du funnel et paramétrage des outils d'attribution`,
            format: `Dossier de stratégie d'acquisition & schémas Miro`,
            estimated_hours: 22,
            trade_rationale: `Définition des points de passage obligés pour maximiser le taux de qualification.`
          },
          {
            task_name: `Création & Déploiement des Pages de Vente à Forte Conversion`,
            deliverable: `Landing pages responsives optimisées avec copywriting persuasif`,
            format: `Pages web déployées & configurations de tests A/B`,
            estimated_hours: 28,
            trade_rationale: `Capture de coordonnées avec un taux de transformation visé supérieur à 15%.`
          },
          {
            task_name: `Optimisation Continue des Enchères & Rapport de Rentabilité (ROAS)`,
            deliverable: `Ajustement algorithmique des dépenses publicitaires et tableau de bord en direct`,
            format: `Tableau de bord Looker Studio & bilan mensuel d'acquisition`,
            estimated_hours: 18,
            trade_rationale: `Baisse du coût d'acquisition client (CAC) et maximisation de la rentabilité nette.`
          }
        ],
        visualVibe: 'Courbes de croissance ascendantes, dashboards publicitaires précis, dynamisme',
        innovationScore: 93,
        feasibilityScore: 96,
        impactScore: 97
      },
      {
        titleTemplate: (s, c) => `Kit Média Physique & Dispositif d'Activation Street/Event pour ${c}`,
        tagline: (s, c, sec) => `Activation terrain avec supports imprimés connectés conçue par ${s} pour capturer des prospects`,
        category: 'Activation Terrain & Print Connecté',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p, m, c) => `Relie les événements réels au tunnel digital de ${c} pour débloquer "${p}".`,
        solvesProblem: (p, c) => `Capte l'attention directe des décideurs dans le monde physique pour éliminer "${p}".`,
        supportsMission: (m, c) => `Génère des partenariats et des leads de haut niveau indispensables à "${m}".`,
        features: (s, c) => [
          `Supports physiques de prestige équipés de QR codes dynamiques personnalisés`,
          `Carte de visite connectée NFC transmettant instantanément le dossier d'offre`,
          `Kakémonos et totems événementiels intégrant des mécanismes d'incitation immédiate`,
          `Attribution en temps réel des leads générés lors des salons et rencontres`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Conception Graphique des Actifs Événementiels Connectés (${s})`,
            deliverable: `Fichiers d'impression haute définition pour stands, cartes NFC et dépliants`,
            format: `Fichiers d'impression HD 300 DPI avec repères de coupe`,
            estimated_hours: 18,
            trade_rationale: `Création de supports tangibles marquants incitant au scan immédiat.`
          },
          {
            task_name: `Configuration des Redirections Dynamiques & Tracking Événementiel`,
            deliverable: `Système de routage personnalisé avec attribution par salon ou commercial`,
            format: `Générateur de QR codes traqués & API de redirection`,
            estimated_hours: 16,
            trade_rationale: `Mesure exacte du retour sur investissement de chaque événement physique.`
          },
          {
            task_name: `Kit de Briefing pour les Équipes Terrain & Bilan d'Acquisition`,
            deliverable: `Guide de pitch rapide pour les commerciaux et rapport de contacts capturés`,
            format: `Fiche mémo plastifiée & rapport d'analyse de contacts`,
            estimated_hours: 12,
            trade_rationale: `Alignement des équipes sur les objectifs chiffrés de collecte de prospects.`
          }
        ],
        visualVibe: 'Impression velours soignée, vernis sélectifs, intégration discrète de puces NFC',
        innovationScore: 90,
        feasibilityScore: 97,
        impactScore: 92
      },
      {
        titleTemplate: (s, c) => `Audit Stratégique de Référencement & Domination Sémantique de ${c}`,
        tagline: (s, c, sec) => `Stratégie de contenu SEO d'autorité et netlinking d'élite déployée par ${s}`,
        category: 'Conseil SEO & Stratégie d’Autorité',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p, m, c) => `Positionne durablement ${c} au sommet des recherches sans dépendre des budgets publicitaires face à "${p}".`,
        solvesProblem: (p, c) => `Assure une visibilité organique continue face aux concurrents pour éradiquer "${p}".`,
        supportsMission: (m, c) => `Bâtit une position d'autorité incontournable sur le secteur pour "${m}".`,
        features: (s, c) => [
          `Audit technique SEO sans compromis (vitesse, indexation, structure de liens)`,
          `Cartographie sémantique ciblant les requêtes à forte intention d'achat commercial`,
          `Plan de rédaction de contenus piliers à forte valeur ajoutée`,
          `Campagne d'acquisition de liens externes d'autorité (netlinking éthique)`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Audit Technique On-Site & Analyse des Facteurs Bloquants (${s})`,
            deliverable: `Rapport exhaustif des erreurs de crawl, balisages manquants et lenteurs`,
            format: `Rapport technique SEO & tickets de correctifs pour développeurs`,
            estimated_hours: 20,
            trade_rationale: `Dégagement immédiat des freins empêchant les moteurs d'indexer le site.`
          },
          {
            task_name: `Recherche Sémantique Avancée & Arborescence en Cocons`,
            deliverable: `Matrice de 100+ mots-clés stratégiques organisés par silos thématiques`,
            format: `Classeur Excel d'analyse sémantique & briefs rédactionnels`,
            estimated_hours: 24,
            trade_rationale: `Ciblage des expressions exactes utilisées par les décideurs du secteur ${sec}.`
          },
          {
            task_name: `Stratégie d'Autorité Off-Site & Netlinking Haute Qualité`,
            deliverable: `Plan d'acquisition de backlinks thématiques et relations presse digitales`,
            format: `Feuille de route de netlinking & suivi de popularité de domaine`,
            estimated_hours: 16,
            trade_rationale: `Hausse du score de confiance et d'autorité du site auprès des moteurs.`
          }
        ],
        visualVibe: 'Matrices sémantiques ordonnées, graphiques de progression de positions nets',
        innovationScore: 91,
        feasibilityScore: 98,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Moteur de Rétention CRM & Marketing Relationnel Automatisé de ${c}`,
        tagline: (s, c, sec) => `Séquences d'emailing comportementales et fidélisation par ${s} pour maximiser la LTV`,
        category: 'CRM & Marketing Automation',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Réactive les clients existants et automatise le réachat pour résoudre la stagnation de "${p}".`,
        solvesProblem: (p, c) => `Multiplie la valeur vie client (LTV) et stoppe l'érosion des clients sur "${p}".`,
        supportsMission: (m, c) => `Sécurise la rentabilité à long terme nécessaire pour financer "${m}".`,
        features: (s, c) => [
          `Scénarios d'automatisation déclenchés par les actions réelles des clients`,
          `Segmentation dynamique RFM (Récence, Fréquence, Montant)`,
          `Emails transactionnels et promotionnels au design responsive irréprochable`,
          `Système prédictif alertant sur les clients à risque de départ (churn)`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Segmentation Avancée de la Base de Données Clients (${s})`,
            deliverable: `Création des cohortes et segments comportementaux dans le CRM`,
            format: `Arborescence de segmentation CRM & filtres dynamiques`,
            estimated_hours: 18,
            trade_rationale: `Personnalisation chirurgicale des messages selon l'historique d'achat.`
          },
          {
            task_name: `Rédaction & Intégration des Séquences Automatisées Piliers`,
            deliverable: `Packs de templates d'emails responsive avec copywriting de fidélisation`,
            format: `Templates HTML testés sur tous clients de messagerie`,
            estimated_hours: 26,
            trade_rationale: `Génération continue de réachats sans action manuelle des équipes de ${c}.`
          },
          {
            task_name: `Optimisation des Taux de Délivrabilité & Tests A/B d'Objets`,
            deliverable: `Configuration SPF/DKIM/DMARC et protocole de réchauffement de domaine`,
            format: `Rapport de délivrabilité & planning de tests continus`,
            estimated_hours: 14,
            trade_rationale: `Garantie que 99% des messages arrivent en boîte de réception principale.`
          }
        ],
        visualVibe: 'Templates d’emails épurés et lisibles, métriques d’ouverture et de clic au vert',
        innovationScore: 90,
        feasibilityScore: 97,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Programme d'Affiliation & Réseau de Partenaires d'Affaires pour ${c}`,
        tagline: (s, c, sec) => `Création d'un écosystème d'apporteurs d'affaires rémunérés au résultat par ${s}`,
        category: 'Partenariats & Affiliation à la Performance',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Fédère une armée d'ambassadeurs externes pour contourner le goulot d'acquisition de "${p}".`,
        solvesProblem: (p, c) => `Décuple la force de frappe commerciale sans coût fixe initial face à "${p}".`,
        supportsMission: (m, c) => `Multiplie la pénétration de marché requise pour réussir "${m}".`,
        features: (s, c) => [
          `Plateforme d'affiliation automatisée avec tracking irréfutable des ventes`,
          `Kits marketing prêts à l'emploi fournis aux partenaires et prescripteurs`,
          `Grille de commissions progressive stimulant les plus gros producteurs`,
          `Paiements P2P automatisés des commissions sans frais`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Structure Juridique & Règlements du Programme Partenaire (${s})`,
            deliverable: `Conditions générales d'affiliation et barème de rémunération`,
            format: `Contrat d'affiliation & grille de commissions PDF`,
            estimated_hours: 16,
            trade_rationale: `Protection légale et attractivité financière du programme.`
          },
          {
            task_name: `Création du Kit Promotionnel Partenaires (Assets, Bannières, Copy)`,
            deliverable: `Banque d'actifs marketing prête pour les affiliés (bannières, argumentaires)`,
            format: `Portail de ressources affiliés & modèles prêts à diffuser`,
            estimated_hours: 22,
            trade_rationale: `Facilitation du travail des partenaires pour accélérer les premières ventes.`
          },
          {
            task_name: `Recrutement & Activation des 50 Premiers Partenaires Clés`,
            deliverable: `Campagne de prospection ciblée et contractualisation d'ambassadeurs majeurs`,
            format: `Rapport de recrutement d'affiliés & suivi des premières conversions`,
            estimated_hours: 20,
            trade_rationale: `Démarrage immédiat du flux de chiffre d'affaires apporté par des tiers.`
          }
        ],
        visualVibe: 'Portail partenaire intuitif, graphiques de commissions motivants, clarté',
        innovationScore: 92,
        feasibilityScore: 96,
        impactScore: 94
      },
      {
        titleTemplate: (s, c) => `Machine de Prospection B2B Automatisée & Cold Outreach de ${c}`,
        tagline: (s, c, sec) => `Séquences de prospection multicanale personnalisée par ${s} pour signer des contrats majeurs`,
        category: 'Génération de Leads & Prospection B2B',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Automatise la prise de contact directe avec les décideurs pour résoudre le vide de pipeline de "${p}".`,
        solvesProblem: (p, c) => `Génère des rendez-vous qualifiés quotidiens pour mettre fin à l'incertitude de "${p}".`,
        supportsMission: (m, c) => `Alimente les commerciaux avec les grands comptes ciblés par "${m}".`,
        features: (s, c) => [
          `Base de données de contacts décisionnaires vérifiée à 98% de délivrabilité`,
          `Scénarios multicanaux coordonnés combinant Emailing personnalisé et interactions LinkedIn`,
          `Système de relance intelligent s'interrompant dès que le prospect répond`,
          `Transmission automatique des réponses positives dans l'agenda des commerciaux`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Ciblage Chirurgical & Extraction de la Base Décisionnaires (${s})`,
            deliverable: `Fichier nettoyé de 1 000 contacts qualifiés (Directeurs, Décideurs du secteur ${sec})`,
            format: `Base de données enrichie CSV/CRM avec emails vérifiés`,
            estimated_hours: 18,
            trade_rationale: `Élimination du gaspillage sur des profils n'ayant pas le pouvoir de décision.`
          },
          {
            task_name: `Rédaction des Séquences de Prospection Haut de Gamme`,
            deliverable: `Séquences de 4 messages personnalisés axés sur la valeur et les problèmes de ${sec}`,
            format: `Gabarits de messages prêts pour envoi automatisé`,
            estimated_hours: 20,
            trade_rationale: `Copywriting respectueux et pertinent incitant à échanger par téléphone.`
          },
          {
            task_name: `Configuration Technique des Boîtes Dédiées & Lancement des Vagues`,
            deliverable: `Domaines secondaires configurés avec warm-up actif et synchronisation CRM`,
            format: `Plateforme de cold email connectée & alertes de réponse active`,
            estimated_hours: 16,
            trade_rationale: `Préservation absolue de la réputation du domaine principal de ${c}.`
          }
        ],
        visualVibe: 'Boîtes de réception bien tenues, messages clairs et concis, agendas remplis',
        innovationScore: 93,
        feasibilityScore: 95,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Refonte des Pages de Vente & Optimisation du Taux de Conversion (CRO) de ${c}`,
        tagline: (s, c, sec) => `Audit des frictions d'achat et refonte persuasive par ${s} pour doubler les ventes`,
        category: 'Optimisation de Conversion (CRO) & Copywriting',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Dissèque le comportement des visiteurs pour éliminer les abandons causés par "${p}".`,
        solvesProblem: (p, c) => `Double le chiffre d'affaires à trafic égal en supprimant les hésitations sur "${p}".`,
        supportsMission: (m, c) => `Maximise la rentabilité de chaque visiteur pour financer l'ambition de "${m}".`,
        features: (s, c) => [
          `Analyse par cartes de chaleur (Heatmaps) et enregistrements de sessions visiteurs`,
          `Réécriture complète des arguments de vente selon les formules psychologiques éprouvées`,
          `Simplification drastique des formulaires et processus de paiement`,
          `Rassurances, garanties et preuves sociales mises en avant aux moments clés`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Audit Heuristique & Analyse des Cartes de Chaleur (${s})`,
            deliverable: `Rapport visuel identifiant les 5 plus gros freins à l'achat sur les pages actuelles`,
            format: `Rapport de diagnostic CRO annoté`,
            estimated_hours: 18,
            trade_rationale: `Observation scientifique de l'endroit exact où les clients bloquent.`
          },
          {
            task_name: `Réécriture Persuasive des Titres, Arguments & Appels à l'Action`,
            deliverable: `Nouveaux textes de vente percutants avec traitement des objections majeures`,
            format: `Document de copywriting prêt pour intégration`,
            estimated_hours: 24,
            trade_rationale: `Connexion immédiate avec les désirs et inquiétudes des prospects.`
          },
          {
            task_name: `Mise en Place du Test A/B & Mesure de l'Augmentation du Chiffre d'Affaires`,
            deliverable: `Déploiement de la version optimisée et calcul du surplus de conversion`,
            format: `Rapport statistique de test A/B validé`,
            estimated_hours: 16,
            trade_rationale: `Preuve chiffrée indiscutable de la hausse de rentabilité apportée à ${c}.`
          }
        ],
        visualVibe: 'Cartes de chaleur colorées, pages de vente aérées, clarté absolue des prix',
        innovationScore: 91,
        feasibilityScore: 97,
        impactScore: 96
      }
    ];
  }

  // =========================================================================
  // ARCHETYPES: RÉSEAUX SOCIAUX & COMMUNAUTÉ
  // =========================================================================
  private static getSocialCommunityArchetypes(skillName: string): CraftOpportunityArchetype[] {
    return [
      {
        titleTemplate: (s, c) => `Ligne Éditoriale Stratégique & Studio Social Media de ${c}`,
        tagline: (s, c, sec) => `Production continue de contenus viraux et engagement communautaire par ${s} pour ${sec}`,
        category: 'Stratégie Social Media & Création de Contenus',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p, m, c) => `Mobilise les codes des réseaux sociaux pour donner une voix engageante à ${c} face à "${p}".`,
        solvesProblem: (p, c) => `Rend ${c} omniprésente et attractive pour briser le silence de "${p}".`,
        supportsMission: (m, c) => `Construit la communauté engagée essentielle au rayonnement de "${m}".`,
        features: (s, c) => [
          `Calendrier éditorial mensuel multi-réseaux planifié et pré-approuvé`,
          `Création de formats courts percutants adaptés aux algorithmes actuels`,
          `Animation quotidienne des commentaires et messageries privées`,
          `Veille des tendances émergentes et réactivité instantanée (Newsjacking)`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Définition des Piliers de Contenu & Charte de Ton de Voix (${s})`,
            deliverable: `Guide stratégique social media et calendrier des 30 premiers jours`,
            format: `Document de stratégie social media & tableau Notion`,
            estimated_hours: 20,
            trade_rationale: `Structuration d'une ligne éditoriale cohérente et reconnaissable.`
          },
          {
            task_name: `Production d'un Pack de 20 Publications Visuelles & Vidéos Courtes`,
            deliverable: `Contenus finalisés avec accroches, visuels captivants et descriptions engageantes`,
            format: `Dossier d'actifs prêts pour diffusion (Canva/MP4/PNG)`,
            estimated_hours: 28,
            trade_rationale: `Alimentation régulière des comptes pour maximiser la portée organique.`
          },
          {
            task_name: `Animation Quotidienne & Analyse Mensuelle de l'Engagement`,
            deliverable: `Rapport de croissance de la communauté, taux d'interaction et leads générés`,
            format: `Bilan statistique mensuel d'impact social`,
            estimated_hours: 16,
            trade_rationale: `Mesure de l'impact direct sur la notoriété et la confiance envers ${c}.`
          }
        ],
        visualVibe: 'Visuels colorés percutants, typographie géante expressive, rythme visuel soutenu',
        innovationScore: 92,
        feasibilityScore: 96,
        impactScore: 94
      },
      {
        titleTemplate: (s, c) => `Dispositif d'Activation TikTok/Reels & Vidéos Verticales de ${c}`,
        tagline: (s, c, sec) => `Tournage et montage de formats courts verticaux ultra-rythmés par ${s}`,
        category: 'Production Vidéo Sociale & Formats Courts',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Utilise le pouvoir immersif de la vidéo smartphone pour humaniser et surmonter "${p}".`,
        solvesProblem: (p, c) => `Capte l'attention des audiences jeunes et actives pour faire connaître ${c}.`,
        supportsMission: (m, c) => `Démultiplie l'adoption virale requise pour dynamiser "${m}".`,
        features: (s, c) => [
          `Tournage au format vertical 9:16 natif pour mobile avec éclairage professionnel`,
          `Accroches (Hooks) dans les 3 premières secondes pour éviter le zapping`,
          `Sous-titres dynamiques synchronisés animés et effets sonores engageants`,
          `Tests de déclinaisons multiples pour maximiser les chances d'effet viral`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Scénarisation des Concepts Vidéos & Écriture des Hooks (${s})`,
            deliverable: `Dossier de 10 scripts courts avec découpage visuel et répliques percutantes`,
            format: `Scripts de tournage formatés`,
            estimated_hours: 16,
            trade_rationale: `Garantie que chaque vidéo délivre un message mémorable en moins de 45 secondes.`
          },
          {
            task_name: `Tournage & Captation sur Site / Atelier de ${c}`,
            deliverable: `Rushes haute définition filmés avec équipement mobile professionnel`,
            format: `Fichiers sources 4K 60fps ProRes/MP4`,
            estimated_hours: 22,
            trade_rationale: `Mise en lumière des coulisses et de l'authenticité de l'équipe.`
          },
          {
            task_name: `Montage Rythmé, Sound Design & Sous-Titrage Dynamique`,
            deliverable: `10 vidéos verticales finalisées prêtes pour publication immédiate`,
            format: `Packages vidéo optimisés TikTok/Instagram/Shorts`,
            estimated_hours: 24,
            trade_rationale: `Montage dynamique maintenant le taux de rétention au-dessus de 70%.`
          }
        ],
        visualVibe: 'Cadre vertical mobile net, transitions sonores percutantes, texte jaune fluo dynamique',
        innovationScore: 94,
        feasibilityScore: 95,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Programme d'Influence Ciblée & Campagnes Créateurs pour ${c}`,
        tagline: (s, c, sec) => `Sélection et coordination d'influenceurs légitimes par ${s} pour recommander ${c}`,
        category: 'Relations Influenceurs & Partenariats de Contenu',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Transfère la confiance établie par des personnalités reconnues pour vaincre les réticences face à "${p}".`,
        solvesProblem: (p, c) => `Confère une crédibilité immédiate auprès d'audiences ciblées face à "${p}".`,
        supportsMission: (m, c) => `Accélère la conquête de réputation pour mener à bien "${m}".`,
        features: (s, c) => [
          `Casting rigoureux d'influenceurs et micro-créateurs sans faux abonnés`,
          `Briefs créatifs laissant s'exprimer la sincérité du créateur`,
          `Contrats de cession de droits et suivi de conformité légale`,
          `Attribution par codes promotionnels et liens de parrainage dédiés`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Sourcing & Audit d'Authenticité des Créateurs Pertinents (${s})`,
            deliverable: `Sélection de 15 profils avec analyse des taux d'engagement réels`,
            format: `Dossier de casting d'influenceurs avec statistiques d'audience`,
            estimated_hours: 18,
            trade_rationale: `Élimination de tout risque d'audience artificielle.`
          },
          {
            task_name: `Rédaction des Briefs Créatifs & Négociation des Accords`,
            deliverable: `Contrats signés et fiches de directives éditoriales pour les créateurs`,
            format: `Contrats de collaboration & guides de marque créateurs`,
            estimated_hours: 20,
            trade_rationale: `Encadrement clair garantissant le respect de l'image de marque de ${c}.`
          },
          {
            task_name: `Supervision des Parutions & Bilan de Rentabilité de Campagne`,
            deliverable: `Rapport de couverture globale, interactions générées et chiffre d'affaires apporté`,
            format: `Bilan ROI de campagne d'influence`,
            estimated_hours: 14,
            trade_rationale: `Évaluation exacte du coût pour mille contacts et des conversions générées.`
          }
        ],
        visualVibe: 'Présentations authentiques, partages d’écrans et démonstrations sincères',
        innovationScore: 91,
        feasibilityScore: 96,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Cellule de Social Listening & Gestion de l'E-Réputation de ${c}`,
        tagline: (s, c, sec) => `Surveillance active des mentions et défense proactive de l'image de marque par ${s}`,
        category: 'Veille d’Opinion & Gestion de Réputation',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Détecte et désamorce les mécontentements en amont pour éviter les crises liées à "${p}".`,
        solvesProblem: (p, c) => `Transforme les avis négatifs en opportunités de réconciliation et protège la marque.`,
        supportsMission: (m, c) => `Préserve le capital confiance précieux nécessaire à "${m}".`,
        features: (s, c) => [
          `Outil de veille continue scannant le web, forums, avis clients et réseaux sociaux`,
          `Alertes immédiates en cas de pic de sentiment négatif ou rumeur naissante`,
          `Playbook de réponses empathiques et constructives aux critiques`,
          `Campagne active de collecte d'avis clients positifs vérifiés`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Configuration des Outils de Veille Multicanale & Mots-Clés (${s})`,
            deliverable: `Système d'écoute opérationnel couvrant la marque, ses dirigeants et ses concurrents`,
            format: `Plateforme de social listening configurée avec alertes temps réel`,
            estimated_hours: 16,
            trade_rationale: `Captation exhaustive de tout ce qui se dit sur ${c} sur le web.`
          },
          {
            task_name: `Élaboration du Protocole de Gestion de Crise & Réponses Types`,
            deliverable: `Guide de réponse validé avec matrice d'escalade en cas de polémique`,
            format: `Playbook de communication de crise PDF`,
            estimated_hours: 18,
            trade_rationale: `Suppression des hésitations et paniques lors d'un incident public.`
          },
          {
            task_name: `Mise en Place du Processus d'Amélioration de la Note Globale`,
            deliverable: `Système automatisé d'invitation des clients satisfaits à déposer leur avis`,
            format: `Workflows de collecte d'avis Trustpilot/Google`,
            estimated_hours: 14,
            trade_rationale: `Remontée rapide de la note moyenne au-dessus de 4.7/5.`
          }
        ],
        visualVibe: 'Tableaux de sentiment au vert, graphiques d’évolution de la note de marque',
        innovationScore: 90,
        feasibilityScore: 97,
        impactScore: 93
      },
      {
        titleTemplate: (s, c) => `Réseau d'Ambassadeurs Salariés (Employee Advocacy) de ${c}`,
        tagline: (s, c, sec) => `Mobilisation et formation des collaborateurs pour incarner la marque sur LinkedIn par ${s}`,
        category: 'Employee Advocacy & Marque Employeur',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p, m, c) => `Donne un visage humain authentique à ${c} à travers ses propres équipes pour résoudre "${p}".`,
        solvesProblem: (p, c) => `Multiplie la visibilité organique par 10 grâce aux profils personnels des salariés.`,
        supportsMission: (m, c) => `Crée une fierté interne et un pouvoir d'attraction irrésistible pour "${m}".`,
        features: (s, c) => [
          `Programme de formation des collaborateurs à la prise de parole sur LinkedIn`,
          `Bibliothèque de contenus et d'actualités prêts à être partagés en un clic`,
          `Gamification positive valorisant les employés les plus actifs`,
          `Bilan de visibilité consolidée apportée à l'entreprise`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Atelier de Formation & Optimisation des Profils Collaborateurs (${s})`,
            deliverable: `Session collective et audit individuel de 20 profils LinkedIn internes`,
            format: `Supports de formation & fiches d'optimisation de profil`,
            estimated_hours: 18,
            trade_rationale: `Rassurance des équipes et harmonisation visuelle de leurs bannières.`
          },
          {
            task_name: `Création du Hub Interne de Contenus Partageables`,
            deliverable: `Espace partagé avec 30 modèles de posts, visuels d'entreprise et chiffres clés`,
            format: `Espace Notion/Slack d'animation d'advocacy`,
            estimated_hours: 20,
            trade_rationale: `Suppression du syndrome de la page blanche pour les salariés.`
          },
          {
            task_name: `Animation Mensuelle & Classement de Visibilité Interne`,
            deliverable: `Tableau de bord de portée cumulée et valorisation des meilleurs ambassadeurs`,
            format: `Bilan d'impact Earned Media Value (EMV)`,
            estimated_hours: 12,
            trade_rationale: `Maintien de la motivation et de l'émulation collective sur la durée.`
          }
        ],
        visualVibe: 'Photos d’équipes authentiques, bannières harmonisées, enthousiasme partagé',
        innovationScore: 91,
        feasibilityScore: 97,
        impactScore: 94
      },
      {
        titleTemplate: (s, c) => `Communauté Privée Exclusive & Hub d'Entraide de ${c}`,
        tagline: (s, c, sec) => `Création et animation d'un espace privilégié (Discord/Slack) par ${s} pour les clients fidèles`,
        category: 'Animation de Communauté Privée',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Fédère les utilisateurs dans un lieu d'échange dédié pour résoudre collaborativement "${p}".`,
        solvesProblem: (p, c) => `Transforme les clients passifs en co-créateurs engagés pour éliminer le point mort de "${p}".`,
        supportsMission: (m, c) => `Crée un avantage concurrentiel inexpugnable pour soutenir "${m}".`,
        features: (s, c) => [
          `Espace communautaire privé sécurisé avec salons thématiques organisés`,
          `Événements exclusifs réservés aux membres (Webinaires, Q&A avec la direction)`,
          `Système d'entraide entre pairs déchargeant le service client`,
          `Rôles et badges honorifiques récompensant l'implication`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Architecture & Paramétrage de la Plateforme Communautaire (${s})`,
            deliverable: `Serveur Discord ou Slack professionnel structuré avec robots d'accueil`,
            format: `Plateforme configurée & rôles automatisés`,
            estimated_hours: 18,
            trade_rationale: `Création d'un environnement accueillant et intuitif dès les premières secondes.`
          },
          {
            task_name: `Rédaction de la Charte de la Communauté & Rituels d'Animation`,
            deliverable: `Planning hebdomadaire d'échanges, questions ouvertes et défis interactifs`,
            format: `Charte de vie communautaire & calendrier d'animation`,
            estimated_hours: 16,
            trade_rationale: `Susciter des conversations régulières sans présence étouffante de la marque.`
          },
          {
            task_name: `Animation des 60 Premiers Jours & Modération Active`,
            deliverable: `Accueil personnalisé des 200 premiers membres et synthèse des idées suggérées`,
            format: `Rapport d'activité communautaire & idées de co-création`,
            estimated_hours: 24,
            trade_rationale: `Lancement de la dynamique d'auto-animation par les membres eux-mêmes.`
          }
        ],
        visualVibe: 'Espace communautaire sombre élégant, émojis sur-mesure, ambiance club exclusif',
        innovationScore: 92,
        feasibilityScore: 96,
        impactScore: 94
      },
      {
        titleTemplate: (s, c) => `Événement Live Interactif & Lancement de Produit Social pour ${c}`,
        tagline: (s, c, sec) => `Conception et animation d'un grand direct vidéo par ${s} pour créer un choc d'attention`,
        category: 'Événement Live & Lancement Viral',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Crée un rendez-vous direct incontournable pour focaliser l'attention et résoudre "${p}".`,
        solvesProblem: (p, c) => `Provoque un afflux massif de commandes et de notoriété en un court instant face à "${p}".`,
        supportsMission: (m, c) => `Marque les esprits et officialise le statut de leader pour "${m}".`,
        features: (s, c) => [
          `Scénarisation du direct avec démonstrations en direct et questions-réponses`,
          `Dispositif multi-caméras avec titrage professionnel et habillage en temps réel`,
          `Offre commerciale exclusive accessible uniquement durant le direct`,
          `Diffusion simultanée sur LinkedIn, YouTube, Instagram et TikTok`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Scénarisation & Conduite Technique du Live (${s})`,
            deliverable: `Conducteur chronométré minute par minute avec interventions et surprises`,
            format: `Conducteur de régie vidéo & fiches de prise de parole`,
            estimated_hours: 20,
            trade_rationale: `Garantie d'un rythme captivant évitant tout temps mort ou hésitation.`
          },
          {
            task_name: `Campagne de Pré-Inscription & Teasing Social Media`,
            deliverable: `Ensemble de publications et emails incitant à réserver sa place pour le live`,
            format: `Kit de communication de pré-lancement & page d'inscription`,
            estimated_hours: 18,
            trade_rationale: `Constitution d'une audience captive de plusieurs centaines de participants chauds.`
          },
          {
            task_name: `Régie en Direct & Recyclage Post-Événement en Extraits Courts`,
            deliverable: `Gestion technique du stream et découpage en 10 capsules vidéo réutilisables`,
            format: `Enregistrement master du live & 10 extraits percutants`,
            estimated_hours: 22,
            trade_rationale: `Prolongation de l'impact de l'événement durant les semaines suivantes.`
          }
        ],
        visualVibe: 'Studio d’enregistrement pro, éclairages d’ambiance soignés, compte à rebours dynamique',
        innovationScore: 93,
        feasibilityScore: 95,
        impactScore: 96
      }
    ];
  }

  // =========================================================================
  // ARCHETYPES: DATA & IA
  // =========================================================================
  private static getDataAiArchetypes(skillName: string): CraftOpportunityArchetype[] {
    return [
      {
        titleTemplate: (s, c) => `Moteur d'IA Décisionnelle & Modèles Prédictifs de ${c}`,
        tagline: (s, c, sec) => `Conception d'algorithmes de pointe et analyse prédictive par ${s} pour transformer le secteur ${sec}`,
        category: 'Intelligence Artificielle & Modélisation Prédictive',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Exploite la science des données pour anticiper les comportements et dénouer l'incertitude de "${p}".`,
        solvesProblem: (p, c) => `Prévoit les défaillances et tendances avec une précision mathématique pour anéantir "${p}".`,
        supportsMission: (m, c) => `Procure l'avantage technologique décisif indispensable à "${m}".`,
        features: (s, c) => [
          `Modèles d'apprentissage automatique supervisés et prédictifs validés`,
          `Pipelines d'ingestion et nettoyage automatisé des données en temps réel`,
          `API d'inférence sécurisée délivrant des scores en quelques millisecondes`,
          `Tableaux de bord d'explicabilité (SHAP/LIME) pour justifier chaque décision`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Exploration des Données & Ingénierie des Variables (Feature Engineering) (${s})`,
            deliverable: `Notebooks d'analyse statistique et jeu de données d'entraînement enrichi`,
            format: `Scripts Python / Pandas & rapports de corrélations`,
            estimated_hours: 26,
            trade_rationale: `Extraction des signaux faibles prédictifs au sein des historiques de données.`
          },
          {
            task_name: `Entraînement, Validation Croisée & Optimisation du Modèle Algorithmique`,
            deliverable: `Modèle d'IA atteignant un score de précision supérieur à 92%`,
            format: `Modèle sérialisé (ONNX/Pickle) & matrice de confusion`,
            estimated_hours: 34,
            trade_rationale: `Élimination du surapprentissage pour garantir une robustesse sur données réelles.`
          },
          {
            task_name: `Déploiement du Service d'Inférence MLOps en Production`,
            deliverable: `Microservice conteneurisé Docker avec surveillance continue de dérive`,
            format: `API REST d'inférence & dashboard de métriques MLflow`,
            estimated_hours: 20,
            trade_rationale: `Intégration directe dans les flux quotidiens des équipes de ${c}.`
          }
        ],
        visualVibe: 'Graphiques de dispersion mathématiques nets, matrices de corrélation cobalt et or',
        innovationScore: 97,
        feasibilityScore: 93,
        impactScore: 98
      },
      {
        titleTemplate: (s, c) => `Assistant Intelligent RAG & Base de Connaissances de ${c}`,
        tagline: (s, c, sec) => `Déploiement d'une IA générative spécialisée connectée aux documents confidentiels de ${c} par ${s}`,
        category: 'IA Générative & Recherche Sémantique RAG',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Connecte des modèles de langage à la mémoire interne pour débloquer l'accès aux savoirs sur "${p}".`,
        solvesProblem: (p, c) => `Permet d'interroger instantanément l'ensemble de la documentation pour régler "${p}".`,
        supportsMission: (m, c) => `Multiplie la productivité de l'ensemble des collaborateurs pour accélérer "${m}".`,
        features: (s, c) => [
          `Indexation vectorielle de milliers de documents (PDF, contrats, bases SQL)`,
          `Génération de réponses fiabilisées sans hallucinations avec citations des sources`,
          `Cloisonnement strict des accès selon les habilitations des salariés`,
          `Interface conversationnelle web et intégration dans Slack / Teams`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Découpage Sémantique (Chunking) & Vectorisation des Connaissances (${s})`,
            deliverable: `Base vectorielle opérationnelle (Qdrant/Pinecone) avec embeddings haute densité`,
            format: `Pipeline d'ingestion de documents & base vectorielle peuplée`,
            estimated_hours: 24,
            trade_rationale: `Préservation du contexte exact de chaque procédure interne de ${c}.`
          },
          {
            task_name: `Développement de l'Agent RAG avec Reranking & Filtrage Anti-Hallucination`,
            deliverable: `Moteur de recherche sémantique combiné au LLM avec vérification des faits`,
            format: `Code source Python (LangChain/LlamaIndex) & tests de fidélité`,
            estimated_hours: 30,
            trade_rationale: `Garantie que chaque affirmation de l'IA renvoie vers une page précise du dossier source.`
          },
          {
            task_name: `Déploiement de l'Interface de Chat Interne & Contrôle des Droits`,
            deliverable: `Application web sécurisée SSO avec isolation des données sensibles`,
            format: `Interface utilisateur déployée & documentation de sécurité`,
            estimated_hours: 18,
            trade_rationale: `Mise en service fluide sans risque de fuite de données entre départements.`
          }
        ],
        visualVibe: 'Interface de chat sombre épurée, références de sources en bulles interactives',
        innovationScore: 96,
        feasibilityScore: 94,
        impactScore: 97
      },
      {
        titleTemplate: (s, c) => `Audit de Gouvernance des Données & Schéma Directeur Data de ${c}`,
        tagline: (s, c, sec) => `Cartographie des flux, conformité légale et valorisation du patrimoine de données par ${s}`,
        category: 'Gouvernance des Données & Conseil Stratégique',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Ordonne et assainit le patrimoine informationnel pour neutraliser les risques de "${p}".`,
        solvesProblem: (p, c) => `Fait émerger une source unique de vérité éradiquant les divergences de "${p}".`,
        supportsMission: (m, c) => `Pose les fondations solides indispensables pour piloter "${m}".`,
        features: (s, c) => [
          `Dictionnaire de données unifié harmonisant les définitions entre services`,
          `Cartographie du lignage des données (Data Lineage) de la collecte à la décision`,
          `Audit de conformité réglementaire (RGPD, IA Act, exigences sectorielles)`,
          `Plan de monétisation et valorisation des données inexploitées`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Cartographie Exhaustive des Flux d'Information & Systèmes (${s})`,
            deliverable: `Schéma global du lignage des données et inventaire des tables critiques`,
            format: `Cartographie d'architecture data & registre des flux`,
            estimated_hours: 22,
            trade_rationale: `Visibilité complète sur les points de fragilité et d'incohérence.`
          },
          {
            task_name: `Élaboration du Dictionnaire Métier & Politiques de Qualité`,
            deliverable: `Glossaire partagé définissant 100% des KPI stratégiques sans ambiguïté`,
            format: `Catalogue de données d'entreprise documenté`,
            estimated_hours: 20,
            trade_rationale: `Alignement de toutes les équipes sur les mêmes métriques officielles.`
          },
          {
            task_name: `Présentation du Schéma Directeur Data au Comité de Direction`,
            deliverable: `Feuille de route stratégique à 3 ans et plan de valorisation économique`,
            format: `Dossier stratégique exécutif PDF & plan d'action`,
            estimated_hours: 14,
            trade_rationale: `Fixation d'un cap clair transformant la donnée en actif financier tangible.`
          }
        ],
        visualVibe: 'Arborescences de données soignées, schémas de lignage vectoriels bleus et platine',
        innovationScore: 91,
        feasibilityScore: 98,
        impactScore: 94
      },
      {
        titleTemplate: (s, c) => `Data Lakehouse Centralisé & Pipelines ETL Haute Fréquence de ${c}`,
        tagline: (s, c, sec) => `Infrastructure d'ingestion massive et structuration des entrepôts de données par ${s}`,
        category: 'Ingénierie des Données & Data Lakehouse',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Construit les autoroutes de l'information pour alimenter en continu la résolution de "${p}".`,
        solvesProblem: (p, c) => `Supprime les délais de rafraîchissement des données qui paralysent "${p}".`,
        supportsMission: (m, c) => `Dote ${c} d'un socle technique capable d'absorber la croissance de "${m}".`,
        features: (s, c) => [
          `Pipelines de données automatisés (dbt / Airflow / Spark) auto-réparateurs`,
          `Entrepôt de données moderne (BigQuery / Snowflake) partitionné et optimisé`,
          `Contrôles de qualité automatisés rejetant instantanément les anomalies de données`,
          `Accès sécurisé en lecture pour les analystes sans impacter la production`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Conception de la Modélisation Dimensionnelle en Étoile (${s})`,
            deliverable: `Schémas des tables de faits et dimensions adaptés aux besoins analytiques`,
            format: `Diagrammes relationnels & scripts de création DDL`,
            estimated_hours: 20,
            trade_rationale: `Optimisation des temps de requête pour des analyses quasi-instantanées.`
          },
          {
            task_name: `Développement des Pipelines d'Ingestion & Transformations dbt`,
            deliverable: `Flux ETL/ELT entièrement automatisés avec tests d'intégrité de schéma`,
            format: `Code source dbt / SQL & DAGs d'orchestration`,
            estimated_hours: 32,
            trade_rationale: `Fiabilisation totale de l'alimentation quotidienne des données.`
          },
          {
            task_name: `Tuning des Coûts de Requêtage & Optimisation du Partitionnement`,
            deliverable: `Division par 3 des coûts de calcul cloud et temps de réponse < 2s`,
            format: `Rapport de performance de requêtage & monitoring`,
            estimated_hours: 14,
            trade_rationale: `Maîtrise absolue du budget d'infrastructure cloud analytique.`
          }
        ],
        visualVibe: 'Topologie de flux de données interconnectée, design sombre de terminal',
        innovationScore: 93,
        feasibilityScore: 96,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Tableau de Bord Exécutif & Cockpit de Pilotage Visuel de ${c}`,
        tagline: (s, c, sec) => `Conception de tableaux de bord en temps réel par ${s} pour éclairer la prise de décision`,
        category: 'Business Intelligence & Data Visualisation',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Traduit des millions de lignes de données brutes en indicateurs visuels limpides pour régler "${p}".`,
        solvesProblem: (p, c) => `Donne aux dirigeants la visibilité instantanée sur les leviers d'action face à "${p}".`,
        supportsMission: (m, c) => `Permet un pilotage chirurgical de la stratégie pour concrétiser "${m}".`,
        features: (s, c) => [
          `Cockpit visuel interactif (Power BI / Looker / Tableau) mis à jour en direct`,
          `Alertes visuelles automatiques lorsque les KPI dévient des objectifs fixés`,
          `Filtres croisés dynamiques par région, produit, équipe et période temporelle`,
          `Version mobile optimisée pour consultation rapide par les dirigeants`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Cadrage des Indicateurs Stratégiques avec la Direction (${s})`,
            deliverable: `Matrice des 10 KPI clés indispensables et formules de calcul associées`,
            format: `Cahier des charges décisionnel validé`,
            estimated_hours: 16,
            trade_rationale: `Sélection impitoyable des métriques qui font réellement bouger l'aiguille financière.`
          },
          {
            task_name: `Conception Graphique & Développement du Tableau de Bord Interactif`,
            deliverable: `Dashboard ergonomique haute lisibilité avec requêtes SQL sous-jacentes optimisées`,
            format: `Fichier de rapport Power BI / Looker Studio déployé`,
            estimated_hours: 28,
            trade_rationale: `Clarté visuelle immédiate permettant de comprendre l'état de santé en 10 secondes.`
          },
          {
            task_name: `Automatisation des Alertes & Formation des Équipes de Pilotage`,
            deliverable: `Envoi d'un digest matinal hebdomadaire et prise en main des filtres`,
            format: `Sessions de formation enregistrées & documentation utilisateur`,
            estimated_hours: 12,
            trade_rationale: `Adoption quotidienne garantie par l'ensemble des décideurs.`
          }
        ],
        visualVibe: 'Jauges précises, palettes chromatiques sémantiques, contrastes soignés',
        innovationScore: 91,
        feasibilityScore: 98,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Suite de Prompts d'Ingénierie Avancée & Automatisation IA pour ${c}`,
        tagline: (s, c, sec) => `Conception de chaînes d'invites complexes et agents autonomes par ${s} pour le secteur ${sec}`,
        category: 'Prompt Engineering & Agents Autonomes',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Dompte les modèles de langage génératifs pour automatiser les tâches cognitives lourdes de "${p}".`,
        solvesProblem: (p, c) => `Multiplie par dix la vitesse de traitement des dossiers complexes de "${p}".`,
        supportsMission: (m, c) => `Augmente drastiquement la capacité d'exécution nécessaire pour mener "${m}".`,
        features: (s, c) => [
          `Bibliothèque de métaprompts structurés avec sorties JSON rigoureusement typées`,
          `Décomposition par chaîne de pensée (Chain-of-Thought) éliminant les erreurs`,
          `Intégration d'outils et appels de fonctions (Function Calling) par l'agent IA`,
          `Réduction de 50% de la consommation de tokens pour minimiser les coûts d'API`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Cartographie des Tâches Répétitives à Fort Volume Cognitive (${s})`,
            deliverable: `Inventaire des 5 processus métiers les plus chronophages à automatiser`,
            format: `Spécifications fonctionnelles d'automatisation IA`,
            estimated_hours: 16,
            trade_rationale: `Ciblage des goulots d'étranglement textuels ou d'analyse où l'IA excelle.`
          },
          {
            task_name: `Conception, Affinage & Benchmark des Prompts Métiers`,
            deliverable: `Jeux de prompts modulaires testés sur 200 cas extrêmes avec 99% de conformité`,
            format: `Bibliothèque de prompts versionnée YAML/JSON`,
            estimated_hours: 26,
            trade_rationale: `Stabilité déterministe des réponses quel que soit le cas d'usage soumis.`
          },
          {
            task_name: `Intégration dans les Flux de Travail Internes (Zapier / Webhooks / API)`,
            deliverable: `Agents IA opérationnels traitant automatiquement les dossiers entrants`,
            format: `Workflows connectés en production & monitoring d'exécution`,
            estimated_hours: 18,
            trade_rationale: `Gain immédiat de centaines d'heures de travail par mois pour les équipes.`
          }
        ],
        visualVibe: 'Structures de code JSON nettes, arborescences de pensée pas-à-pas, élégance',
        innovationScore: 95,
        feasibilityScore: 96,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Programme d'Acculturation & Formation à l'IA Générative de ${c}`,
        tagline: (s, c, sec) => `Montée en compétences pratique de toutes les équipes par ${s} pour adopter l'IA au quotidien`,
        category: 'Formation IA & Transformation des Compétences',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Démystifie et arme les collaborateurs avec les outils IA pour dissoudre la peur de "${p}".`,
        solvesProblem: (p, c) => `Donne à chacun la capacité de résoudre ses propres blocages de "${p}".`,
        supportsMission: (m, c) => `Mobilise l'intelligence collective augmentée pour surpasser les objectifs de "${m}".`,
        features: (s, c) => [
          `Ateliers pratiques immersifs sur cas réels de l'entreprise`,
          `Guide des bonnes pratiques de sécurité et confidentialité des données sensibles`,
          `Boîte à outils des meilleurs modèles selon chaque métier (rédaction, code, data, image)`,
          `Suivi individuel et certification des compétences acquises`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Diagnostic des Usages & Risques Liés au Shadow AI au Sein de ${c}`,
            deliverable: `Cartographie des pratiques actuelles et charte d'utilisation responsable de l'IA`,
            format: `Charte éthique et sécuritaire de l'IA en entreprise`,
            estimated_hours: 14,
            trade_rationale: `Protection immédiate contre les fuites accidentelles de données confidentielles.`
          },
          {
            task_name: `Animation de 4 Ateliers Pratiques Métier (Marketing, Ventes, Opérations)`,
            deliverable: `Formation interactive de 40 collaborateurs avec création de leurs premiers outils IA`,
            format: `Supports de formation vidéo, fiches mémos & enregistrements`,
            estimated_hours: 24,
            trade_rationale: `Prise en main immédiate générant un gain de temps dès le lendemain de l'atelier.`
          },
          {
            task_name: `Mesure de l'Adoption & Détection des Nouveaux Cas d'Usage`,
            deliverable: `Bilan d'impact post-formation et boîte à idées d'innovations internes`,
            format: `Rapport de montée en maturité IA & recommandations`,
            estimated_hours: 12,
            trade_rationale: `Pérennisation de la dynamique d'innovation au sein de l'organisation.`
          }
        ],
        visualVibe: 'Supports pédagogiques ultra-visuels, cas concrets percutants, énergie positive',
        innovationScore: 90,
        feasibilityScore: 99,
        impactScore: 93
      }
    ];
  }

  // =========================================================================
  // ARCHETYPES: GESTION DE PROJET & PRODUIT (PRODUCT MANAGEMENT)
  // =========================================================================
  private static getProductProjectArchetypes(skillName: string): CraftOpportunityArchetype[] {
    return [
      {
        titleTemplate: (s, c) => `Feuille de Route Produit & Cadrage Stratégique par ${s}`,
        tagline: (s, c, sec) => `Alignement vision, priorisation par la valeur et pilotage des releases par ${s} pour ${c}`,
        category: 'Product Strategy & Roadmap de Précision',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Clarifie le cap et tranche les priorités pour débloquer l'inertie causée par "${p}".`,
        solvesProblem: (p, c) => `Met fin à l'éparpillement des équipes et concentre l'énergie sur la résolution de "${p}".`,
        supportsMission: (m, c) => `Insuffle la discipline d'exécution indispensable pour concrétiser "${m}".`,
        features: (s, c) => [
          `Feuille de route produit partagée sur 12 mois rythmée par objectifs d'impact`,
          `Grille de priorisation scientifique (RICE / MoSCoW) éliminant l'arbitraire`,
          `Dossiers de spécifications produit (PRD) exhaustifs prêts pour les développeurs`,
          `Revues trimestrielles d'impact mesurant l'atteinte des résultats réels`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Diagnostic du Portefeuille de Fonctionnalités & Tri du Backlog (${s})`,
            deliverable: `Nettoyage complet du backlog et réévaluation selon la valeur business réelle`,
            format: `Backlog rationalisé dans Linear/Jira & rapport de cadrage`,
            estimated_hours: 20,
            trade_rationale: `Suppression immédiate des fonctionnalités fantômes qui consommaient du temps sans ROI.`
          },
          {
            task_name: `Élaboration de la Feuille de Route Stratégique Orientée Résultats (Outcomes)`,
            deliverable: `Roadmap visuelle claire alignant développeurs, designers et direction`,
            format: `Roadmap interactive partagée & présentation exécutive`,
            estimated_hours: 24,
            trade_rationale: `Définition d'un cap limpide permettant à chacun de savoir ce qu'il livre et pourquoi.`
          },
          {
            task_name: `Rédaction des Spécifications Détaillées du Prochain Jalon Majeur`,
            deliverable: `Product Requirement Document (PRD) complet avec critères d'acceptation stricts`,
            format: `Dossier PRD documenté & maquettes de flux associées`,
            estimated_hours: 18,
            trade_rationale: `Suppression de toute ambiguïté pour une mise en production sans allers-retours.`
          }
        ],
        visualVibe: 'Frises chronologiques nettes, matrices de priorisation aux couleurs statutaires',
        innovationScore: 92,
        feasibilityScore: 98,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Backlog Produit & Machine à Sprints Agiles de ${c}`,
        tagline: (s, c, sec) => `Traduction de la vision en User Stories chirurgicales par ${s} pour livrer chaque semaine`,
        category: 'Product Ownership & Cadence Agile',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Découpe les chantiers complexes en livrables hebdomadaires pour écraser le retard de "${p}".`,
        solvesProblem: (p, c) => `Garantit un rythme de livraison fluide et prévisible mettant fin aux retards de "${p}".`,
        supportsMission: (m, c) => `Fournit le rythme soutenu d'innovations requis pour distancer les rivaux sur "${m}".`,
        features: (s, c) => [
          `Backlog organisé en User Stories détaillées avec exemples concrets (Gherkin)`,
          `Rituels agiles rythmés (Daily, Sprint Planning, Review, Rétrospective)`,
          `Définition of Done (DoD) stricte interdisant la livraison de code bâclé`,
          `Tableau de bord de vélocité et prédictibilité de l'équipe d'ingénierie`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Rédaction des User Stories & Critères d'Acceptation du Sprint (${s})`,
            deliverable: `Pack de 15 User Stories parfaitement documentées prêtes à développer`,
            format: `Tickets Jira / Linear rédigés avec critères Gherkin`,
            estimated_hours: 22,
            trade_rationale: `Les développeurs savent exactement quoi coder sans avoir besoin de demander des précisions.`
          },
          {
            task_name: `Facilitation des Rituels de Sprint & Levée des Blocages Quotidiens`,
            deliverable: `Animation des cérémonies agiles et résolution immédiate des imprévus`,
            format: `Comptes-rendus d'ateliers & levée des obstacles d'équipe`,
            estimated_hours: 24,
            trade_rationale: `Maintien d'un niveau d'énergie élevé et élimination de toute friction technique.`
          },
          {
            task_name: `Recette Fonctionnelle & Validation des Démonstrations de Fin de Sprint`,
            deliverable: `Séance de démonstration client et validation des livrables conformes`,
            format: `Rapport de clôture de sprint & notes de version (Release Notes)`,
            estimated_hours: 16,
            trade_rationale: `Certification que chaque incrément logiciel apporte une valeur réelle utilisable.`
          }
        ],
        visualVibe: 'Colonnes Kanban ordonnées, badges de statut clairs, vélocité en hausse continue',
        innovationScore: 90,
        feasibilityScore: 98,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Dispositif Physique de Management Visuel & Obeya Room pour ${c}`,
        tagline: (s, c, sec) => `Espace physique de pilotage de projet et synchronisation visuelle mis en place par ${s}`,
        category: 'Management Visuel & Espace Obeya',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Rend les flux de travail physiquement visibles pour briser les silos responsables de "${p}".`,
        solvesProblem: (p, c) => `Permet à toute l'équipe de voir en un clin d'œil les blocages de "${p}" lors des standups.`,
        supportsMission: (m, c) => `Renforce la cohésion physique et la concentration vers l'objectif de "${m}".`,
        features: (s, c) => [
          `Mur de management visuel modulaire en panneaux magnétiques repositionnables`,
          `Cartographie visuelle de la chaîne de valeur (Value Stream Mapping) affichée`,
          `Indicateurs clés matérialisés par codes couleur d'urgence physique immédiats`,
          `Espace rituel favorisant les réunions debout courtes et dynamiques`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Conception Spatiale & Implantation du Mur Visuel Obeya (${s})`,
            deliverable: `Plans d'agencement de l'espace de pilotage et fourniture des panneaux magnétiques`,
            format: `Espace Obeya opérationnel & charte visuelle d'affichage`,
            estimated_hours: 18,
            trade_rationale: `Création d'un lieu central où tous les décideurs se réunissent 15 minutes par jour.`
          },
          {
            task_name: `Cartographie Physique des Dépendances & Chaîne de Valeur`,
            deliverable: `Visualisation complète des flux de travail réels de ${c} affichée au mur`,
            format: `Value Stream Map affichée et annotée collectivement`,
            estimated_hours: 20,
            trade_rationale: `Prise de conscience collective immédiate des gaspillages de temps.`
          },
          {
            task_name: `Formation des Équipes à la Conduite des Standups Visuels`,
            deliverable: `Animation des 5 premières réunions et transmission des règles d'animation`,
            format: `Guide pratique de réunion debout d'Obeya`,
            estimated_hours: 12,
            trade_rationale: `Autonomie totale des équipes pour animer leurs points quotidiens en 15 minutes chrono.`
          }
        ],
        visualVibe: 'Panneaux magnétiques modulaires mats, post-its géants ordonnés, rigueur japonaise Lean',
        innovationScore: 89,
        feasibilityScore: 97,
        impactScore: 92
      },
      {
        titleTemplate: (s, c) => `Audit de Maturité Agile & Optimisation des Processus Produit de ${c}`,
        tagline: (s, c, sec) => `Diagnostic des blocages d'organisation et coaching de transformation par ${s}`,
        category: 'Coaching Agile & Transformation Opérationnelle',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Repense les flux de collaboration pour guérir les lenteurs organisationnelles de "${p}".`,
        solvesProblem: (p, c) => `Supprime les réunions inutiles et redonne du pouvoir d'agir face à "${p}".`,
        supportsMission: (m, c) => `Fluidifie toute la chaîne de valeur requise pour soutenir "${m}".`,
        features: (s, c) => [
          `Audit 360° des processus actuels auprès des développeurs, chefs de projet et direction`,
          `Identification des gaspillages Lean (temps d'attente, retouches, sur-spécifications)`,
          `Plan de transition agile progressif sans rupture brutale d'activité`,
          `Coaching individuel des managers pour adopter une posture de servant-leadership`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Entretiens de Diagnostic Organisationnel & Analyse des Frictions (${s})`,
            deliverable: `Rapport de maturité agile avec mise en lumière des goulets d'étranglement`,
            format: `Dossier d'audit d'organisation agile PDF`,
            estimated_hours: 22,
            trade_rationale: `Compréhension humaine et objective des frustrations ressenties sur le terrain.`
          },
          {
            task_name: `Co-Conception du Nouveau Cadre Opérationnel d'Entreprise`,
            deliverable: `Manuel des nouveaux rituels, rôles clarifiés et règles de livraison allégées`,
            format: `Playbook d'organisation interne partagé`,
            estimated_hours: 22,
            trade_rationale: `Adhésion massive grâce à la participation des équipes à la création de leurs règles.`
          },
          {
            task_name: `Accompagnement & Rétrospectives de Suivi de Transformation`,
            deliverable: `Animation des premiers cycles et ajustements continus selon les retours`,
            format: `Rapports de rétrospective et indicateurs de sérénité d'équipe`,
            estimated_hours: 16,
            trade_rationale: `Ancrage durable des nouvelles habitudes sans retour aux anciens travers.`
          }
        ],
        visualVibe: 'Schémas d’interaction simples et bienveillants, plans d’action partagés',
        innovationScore: 90,
        feasibilityScore: 98,
        impactScore: 94
      },
      {
        titleTemplate: (s, c) => `Pôle Product Operations (ProdOps) & Centralisation des Outils de ${c}`,
        tagline: (s, c, sec) => `Rationalisation de la stack produit et automatisation des retours utilisateurs par ${s}`,
        category: 'Product Operations & Efficacité Systémique',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Harmonise et automatise les flux d'informations produit pour libérer les PMs face à "${p}".`,
        solvesProblem: (p, c) => `Évite la dispersion des données clients et accélère les prises de décision sur "${p}".`,
        supportsMission: (m, c) => `Permet de passer à l'échelle sans multiplier les coûts de gestion pour "${m}".`,
        features: (s, c) => [
          `Connecteurs automatisés synchronisant les retours clients (Zendesk, Gong, Typeform)`,
          `Stack d'outils produit unifiée et interconnectée (Figma, Jira, Notion, Amplitude)`,
          `Tableaux de bord d'efficacité opérationnelle et temps de cycle par fonctionnalité`,
          `Gouvernance des licences logicielles réduisant les coûts d'abonnements superflus`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Cartographie & Nettoyage de la Stack d'Outils Produit (${s})`,
            deliverable: `Schéma d'intégration des logiciels et élimination des outils redondants`,
            format: `Cartographie des outils & plan d'optimisation budgétaire`,
            estimated_hours: 18,
            trade_rationale: `Économies immédiates et suppression des doubles saisies manuelles.`
          },
          {
            task_name: `Automatisation du Pipeline de Centralisation des Retours Clients`,
            deliverable: `Workflow automatisé catégorisant les demandes d'utilisateurs par fonctionnalité`,
            format: `Pipelines Make/Zapier connectés au backlog produit`,
            estimated_hours: 24,
            trade_rationale: `Chaque Product Manager voit en direct les requêtes les plus pressantes des clients.`
          },
          {
            task_name: `Mise en Place des Indicateurs de Vélocité & Temps de Cycle`,
            deliverable: `Tableau de bord de suivi du délai de l'idée jusqu'à la mise en production`,
            format: `Dashboard de métriques opérationnelles ProdOps`,
            estimated_hours: 16,
            trade_rationale: `Mesure continue des gains de rapidité apportés aux cycles de développement.`
          }
        ],
        visualVibe: 'Diagrammes de flux d’outils clairs, automatisations fluides et documentées',
        innovationScore: 92,
        feasibilityScore: 97,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Coordination de Train Agile (Release Train) & PI Planning pour ${c}`,
        tagline: (s, c, sec) => `Synchronisation à l'échelle de 50+ ingénieurs sur les mêmes objectifs par ${s}`,
        category: 'Agilité à l’Échelle (SAFe / RTE)',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Orchestre les multiples équipes en cadence pour briser les dépendances bloquantes de "${p}".`,
        solvesProblem: (p, c) => `Élimine les goulots d'étranglement inter-équipes qui retardent les livraisons de "${p}".`,
        supportsMission: (m, c) => `Permet l'exécution industrielle de grands programmes complexes pour "${m}".`,
        features: (s, c) => [
          `Animation des événements trimestriels de PI Planning synchronisant toutes les équipes`,
          `Matrice de résolution des dépendances et gestion des risques de programme (ROAM)`,
          `Alignement stratégique entre la direction d'entreprise et l'ensemble des développeurs`,
          `Mesure de la valeur métier effectivement livrée à chaque train de release`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Préparation & Cartographie des Dépendances Multi-Équipes (${s})`,
            deliverable: `Tableau des dépendances croisées et identification des chemins critiques`,
            format: `Matrice de dépendances de programme & pré-cadrage`,
            estimated_hours: 22,
            trade_rationale: `Anticipation des blocages techniques avant même le début du trimestre.`
          },
          {
            task_name: `Facilitation du Grand Événement PI Planning (2 Jours de Synchronisation)`,
            deliverable: `Animation des plénières, levée des conflits de priorités et engagement collectif`,
            format: `Plan de Program Increment (PI) validé avec engagement d'équipe`,
            estimated_hours: 28,
            trade_rationale: `Création d'un consensus et d'une clarté totale pour les 3 prochains mois de travail.`
          },
          {
            task_name: `Pilotage de l'Exécution du Train & Résolution des Risques Émergents`,
            deliverable: `Synchronisations hebdomadaires et tableau de bord d'avancement du programme`,
            format: `Rapports de suivi de train & bilans d'objectifs trimestriels`,
            estimated_hours: 18,
            trade_rationale: `Maintien de la cadence et de la cohésion jusqu'à la livraison finale.`
          }
        ],
        visualVibe: 'Tableaux géants de dépendances aux fils rouges résolus, énergie de grande salle',
        innovationScore: 93,
        feasibilityScore: 95,
        impactScore: 97
      },
      {
        titleTemplate: (s, c) => `Dossier de Due Diligence Produit & Audit Pré-Levée de Fonds de ${c}`,
        tagline: (s, c, sec) => `Évaluation rigoureuse de la valeur de l'actif produit et de sa scalabilité par ${s}`,
        category: 'Due Diligence & Audit d’Investissement Produit',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Certifie la robustesse et la scalabilité du produit pour rassurer investisseurs face à "${p}".`,
        solvesProblem: (p, c) => `Lève tous les doutes sur la viabilité technique et opérationnelle liée à "${p}".`,
        supportsMission: (m, c) => `Sécurise les capitaux et partenariats indispensables au déploiement de "${m}".`,
        features: (s, c) => [
          `Audit approfondi de la maturité produit, de la rétention et de la feuille de route`,
          `Analyse de la dette technique et des risques de scalabilité future`,
          `Benchmarking concurrentiel rigoureux face aux standards mondiaux`,
          `Synthèse exécutive valorisable directement auprès des fonds d'investissement`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Audit Métrique Produit & Analyse des Cohortes de Rétention (${s})`,
            deliverable: `Rapport détaillé sur le Product-Market Fit et l'engagement utilisateur réel`,
            format: `Dossier d'analyse de cohortes & métriques clés (LTV, Churn, NPS)`,
            estimated_hours: 20,
            trade_rationale: `Preuve chiffrée de la pérennité de l'attachement des clients au produit.`
          },
          {
            task_name: `Revue Critique de la Feuille de Route & Capacité d'Exécution de l'Équipe`,
            deliverable: `Évaluation de la faisabilité des engagements futurs et plan de recrutement`,
            format: `Matrice de maturité de roadmap & risques d'exécution`,
            estimated_hours: 18,
            trade_rationale: `Identification des besoins réels en ressources pour accompagner la croissance.`
          },
          {
            task_name: `Rédaction du Rapport Final de Due Diligence Produit`,
            deliverable: `Document de référence certifié pour investisseurs et banques partenaires`,
            format: `Rapport de Due Diligence Produit exécutif (PDF)`,
            estimated_hours: 16,
            trade_rationale: `Valorisation maximale de l'entreprise lors des négociations financières.`
          }
        ],
        visualVibe: 'Dossier d’investissement relié de prestige, graphiques financiers nets',
        innovationScore: 90,
        feasibilityScore: 98,
        impactScore: 95
      }
    ];
  }

  // =========================================================================
  // ARCHETYPES: CYBERSÉCURITÉ & RÉSEAUX
  // =========================================================================
  private static getCyberSecurityArchetypes(skillName: string): CraftOpportunityArchetype[] {
    return [
      {
        titleTemplate: (s, c) => `Bouclier de Cyberdéfense & Architecture Zero-Trust de ${c}`,
        tagline: (s, c, sec) => `Audit approfondi, cloisonnement des réseaux et politique Zero-Trust par ${s} pour ${sec}`,
        category: 'Cybersécurité & Architecture Zero-Trust',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Met en place une défense impénétrable pour éradiquer les vulnérabilités de "${p}".`,
        solvesProblem: (p, c) => `Bloque toute tentative d'intrusion ou rançongiciel pour anéantir le risque de "${p}".`,
        supportsMission: (m, c) => `Assure la souveraineté et la protection des secrets industriels de "${m}".`,
        features: (s, c) => [
          `Authentification multi-facteurs stricte (MFA) avec clés physiques FIDO2`,
          `Micro-segmentation réseau interdisant tout mouvement latéral d'un intrus`,
          `Chiffrement post-quantique de toutes les bases de données et flux d'échange`,
          `Supervision automatisée des accès révoquant immédiatement les sessions anormales`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Audit de Posture de Sécurité & Cartographie des Risques (${s})`,
            deliverable: `Rapport d'analyse des risques (EBIOS RM) avec identification des points d'entrée critiques`,
            format: `Dossier d'audit de sécurité des systèmes d'information (PSSI)`,
            estimated_hours: 24,
            trade_rationale: `Évaluation exhaustive du niveau de vulnérabilité de l'infrastructure de ${c}.`
          },
          {
            task_name: `Implémentation des Règles de Cloisonnement Réseau & Zero-Trust`,
            deliverable: `Micro-segmentation active et politiques d'accès conditionnel strictes`,
            format: `Configurations réseau durcies & politiques IAM appliquées`,
            estimated_hours: 32,
            trade_rationale: `Même en cas de compromission d'un poste, le reste de l'entreprise demeure inviolable.`
          },
          {
            task_name: `Simulation de Crise Cyber & Validation de la Continuité d'Activité`,
            deliverable: `Rapport d'exercice de cyber-attaque et validation de la restauration d'urgence`,
            format: `Procédure de reprise d'activité (PRA) validée et testée`,
            estimated_hours: 18,
            trade_rationale: `Preuve que l'entreprise peut redémarrer en moins de 2 heures en cas de sinistre.`
          }
        ],
        visualVibe: 'Topologie réseau blindée, noir mat et rouge d’alerte maîtrisé, serrures cryptographiques',
        innovationScore: 96,
        feasibilityScore: 94,
        impactScore: 98
      },
      {
        titleTemplate: (s, c) => `Boîtier Pare-Feu Matériel & Sonde Réseau Dédiée pour ${c}`,
        tagline: (s, c, sec) => `Déploiement d'une appliance réseau physique durcie conçu par ${s} pour le site de ${c}`,
        category: 'Matériel Réseau Sécurisé & Sonde d’Intrusion',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Interpose une barrière matérielle inspectant chaque paquet pour résoudre "${p}".`,
        solvesProblem: (p, c) => `Empêche les fuites de données physiques et isole les équipements vulnérables de "${p}".`,
        supportsMission: (m, c) => `Garantit la sécurité physique des infrastructures critiques de "${m}".`,
        features: (s, c) => [
          `Boîtier rackable métallique durci résistant aux perturbations électromagnétiques`,
          `Sonde de détection passive inspectant les flux en temps réel sans ralentissement`,
          `Chiffrement matériel via puce TPM 2.0 dédiée`,
          `Déconnexion physique d'urgence par interrupteur matériel inviolable`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Configuration & Durcissement du Boîtier Pare-Feu Matériel (${s})`,
            deliverable: `Appliance réseau installée avec OS durci sans aucun service inutile`,
            format: `Équipement matériel configuré & fiches de branchement`,
            estimated_hours: 22,
            trade_rationale: `Fermeture de tous les ports non strictement indispensables au métier.`
          },
          {
            task_name: `Mise en Place des Règles de Filtrage Profond (DPI) & Sondes IDS/IPS`,
            deliverable: `Système de détection automatique des signatures d'attaque déployé`,
            format: `Règles Suricata / Snort actives et testées`,
            estimated_hours: 26,
            trade_rationale: `Blocage en une milliseconde de tout paquet malicieux tentant de franchir le périmètre.`
          },
          {
            task_name: `Test de Débit & Résistance aux Tentatives d'Inondation Réseau`,
            deliverable: `Rapport de tenue de charge réseau à débit maximal garanti sans perte de paquets`,
            format: `Rapport de métrologie réseau certifié`,
            estimated_hours: 14,
            trade_rationale: `Garantie que la sécurité ne ralentit pas les activités quotidiennes des équipes.`
          }
        ],
        visualVibe: 'Boîtier rack 1U noir texturé, voyants LED réseau vert clignotants, connectique dorée',
        innovationScore: 93,
        feasibilityScore: 95,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Campagne de Tests d'Intrusion (Pentest) & Rapport de Vulnérabilités de ${c}`,
        tagline: (s, c, sec) => `Simulation d'attaques éthiques en conditions réelles par ${s} pour éprouver la solidité de ${c}`,
        category: 'Pentest & Piratage Éthique Certifié',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Adopte l'état d'esprit d'un attaquant pour découvrir les failles cachées de "${p}".`,
        solvesProblem: (p, c) => `Révèle et corrige les failles avant que des criminels ne les exploitent sur "${p}".`,
        supportsMission: (m, c) => `Fournit l'attestation de sécurité indispensable aux contrats majeurs pour "${m}".`,
        features: (s, c) => [
          `Test d'intrusion externe (sites web, API, accès distants)`,
          `Test d'intrusion interne simulant un attaquant ayant déjà un accès au réseau`,
          `Simulations d'ingénierie sociale (campagnes de phishing réalistes)`,
          `Preuves de concept (PoC) filmées et recommandations pas à pas pour corriger`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Reconnaissance & Cartographie de la Surface d'Attaque Externe (${s})`,
            deliverable: `Inventaire de toutes les portes d'entrée potentielles accessibles sur Internet`,
            format: `Rapport de surface d'exposition & adresses IP identifiées`,
            estimated_hours: 18,
            trade_rationale: `Découverte des serveurs oubliés ou sous-domaines non sécurisés de ${c}.`
          },
          {
            task_name: `Tentatives d'Exploitation des Failles Applicatives (OWASP Top 10)`,
            deliverable: `Tests d'injections SQL, contournements d'authentification et élévation de privilèges`,
            format: `Rapport technique de pentest avec preuves d'exploitation détaillées`,
            estimated_hours: 32,
            trade_rationale: `Vérification concrète de la possibilité de voler des données réelles.`
          },
          {
            task_name: `Restitution des Vulnérabilités & Contre-Visite de Validation`,
            deliverable: `Présentation aux développeurs des correctifs et re-test après correction`,
            format: `Attestation officielle de test d'intrusion (Pentest Cleared)`,
            estimated_hours: 16,
            trade_rationale: `Certification officielle utilisable auprès des clients et assureurs de ${c}.`
          }
        ],
        visualVibe: 'Rapports de pentest classifiés rigoureux, extraits de code annotés, sceau de certification',
        innovationScore: 94,
        feasibilityScore: 97,
        impactScore: 97
      },
      {
        titleTemplate: (s, c) => `Centre de Surveillance SOC & Détection des Menaces 24/7 pour ${c}`,
        tagline: (s, c, sec) => `Surveillance continue des alertes et réponse immédiate aux incidents par ${s}`,
        category: 'SOC & Détection en Temps Réel',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Installe une tour de contrôle veillant jour et nuit pour éteindre toute menace sur "${p}".`,
        solvesProblem: (p, c) => `Réduit le temps de détection d'une intrusion de plusieurs mois à quelques minutes sur "${p}".`,
        supportsMission: (m, c) => `Assure la tranquillité d'esprit nécessaire pour se concentrer sur "${m}".`,
        features: (s, c) => [
          `Collecte et corrélation de millions de journaux d'événements (SIEM) par seconde`,
          `Agents de détection sur les postes de travail (EDR) bloquant les comportements suspects`,
          `Playbooks d'isolation automatique déconnectant un poste infecté instantanément`,
          `Rapports quotidiens et mensuels sur les menaces neutralisées`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Déploiement des Collecteurs de Journaux SIEM & Agents EDR (${s})`,
            deliverable: `Infrastructure de surveillance connectant 100% des serveurs et postes`,
            format: `Architecture SIEM/EDR opérationnelle & règles de corrélation`,
            estimated_hours: 24,
            trade_rationale: `Visibilité en temps réel sur le moindre événement anormal survenant chez ${c}.`
          },
          {
            task_name: `Programmation des Règles de Détection Personnalisées au Secteur ${sec}`,
            deliverable: `Algorithmes de détection des mouvements anormaux de données financières ou métier`,
            format: `Règles de corrélation Sigma/SIEM déployées`,
            estimated_hours: 26,
            trade_rationale: `Élimination des faux positifs pour ne réveiller les équipes que sur les vraies menaces.`
          },
          {
            task_name: `Mise en Place des Procédures de Réponse à Incident (SOAR)`,
            deliverable: `Scénarios automatisés d'isolement de machine et révocation de compte compromise`,
            format: `Playbooks d'intervention d'urgence validés`,
            estimated_hours: 16,
            trade_rationale: `Neutralisation d'une attaque en quelques secondes sans attendre l'intervention humaine.`
          }
        ],
        visualVibe: 'Écrans de veille de cybersécurité sombres, alertes hiérarchisées, sérénité',
        innovationScore: 95,
        feasibilityScore: 95,
        impactScore: 97
      },
      {
        titleTemplate: (s, c) => `Coffre-Fort Cryptographique & Gestion des Clés Secrètes de ${c}`,
        tagline: (s, c, sec) => `Sécurisation matérielle des mots de passe, certificats et clés API par ${s}`,
        category: 'Cryptographie & Gestion des Secrets',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Enferme les accès vitaux dans un sanctuaire chiffré pour éliminer les fuites de "${p}".`,
        solvesProblem: (p, c) => `Fait disparaître les mots de passe éparpillés ou codés en dur causant "${p}".`,
        supportsMission: (m, c) => `Blindage indispensable pour préserver la confiance des partenaires de "${m}".`,
        features: (s, c) => [
          `Gestionnaire centralisé de secrets (HashiCorp Vault / KMS certifié)`,
          `Rotation automatique des mots de passe de bases de données et clés API`,
          `Chiffrement au repos avec contrôle strict des accès par quorum`,
          `Suppression totale des secrets stockés dans les dépôts de code source`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Scan des Dépôts de Code & Éradication des Clés Exposées (${s})`,
            deliverable: `Nettoyage complet de l'historique Git et révocation des clés compromises`,
            format: `Rapport de dépollution de secrets & clés révoquées`,
            estimated_hours: 16,
            trade_rationale: `Fermeture immédiate des accès qui auraient pu fuiter par mégarde.`
          },
          {
            task_name: `Déploiement du Coffre-Fort de Secrets Centralisé (Vault)`,
            deliverable: `Instance de coffre-fort chiffrée hautement disponible avec clés scellées`,
            format: `Cluster Vault opérationnel & politiques de déverrouillage`,
            estimated_hours: 26,
            trade_rationale: `Distribution sécurisée des identifiants aux applications à la volée.`
          },
          {
            task_name: `Automatisation de la Rotation des Clés & Intégration Applicative`,
            deliverable: `Pipelines renouvelant automatiquement les accès tous les 30 jours sans coupure`,
            format: `Scripts de rotation automatique & documentation développeurs`,
            estimated_hours: 18,
            trade_rationale: `Rend toute clé dérobée inutile au bout de quelques heures.`
          }
        ],
        visualVibe: 'Coffres-forts géométriques, clés cryptographiques tronquées, haute rigueur',
        innovationScore: 94,
        feasibilityScore: 96,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Clé Physique FIDO2 & Kit d'Authentification Hors-Ligne pour ${c}`,
        tagline: (s, c, sec) => `Distribution de clés physiques de sécurité biométriques configurées par ${s}`,
        category: 'Matériel d’Authentification Physique',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Substitue aux mots de passe vulnérables un jeton physique inviolable pour résoudre "${p}".`,
        solvesProblem: (p, c) => `Rend le phishing et le vol d'identifiants mathématiquement impossibles sur "${p}".`,
        supportsMission: (m, c) => `Fournit le plus haut niveau de protection mondiale pour "${m}".`,
        features: (s, c) => [
          `Clés USB/NFC sécurisées à puce cryptographique certifiée FIPS 140-3`,
          `Obligation d'un contact physique tactile pour valider toute connexion sensible`,
          `Résistance totale aux attaques d'interception d'authentification (Man-in-the-Middle)`,
          `Clés de secours pré-enregistrées en lieu sûr scellées`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Programmation & Enrôlement des Clés Physiques de Sécurité (${s})`,
            deliverable: `Lot de clés FIDO2 personnalisées et associées aux comptes administrateurs de ${c}`,
            format: `Clés physiques opérationnelles & registre des identifiants matériels`,
            estimated_hours: 18,
            trade_rationale: `Configuration matérielle inviolable résistant aux attaques logicielles.`
          },
          {
            task_name: `Verrouillage des Accès aux Serveurs & Désactivation des Mots de Passe`,
            deliverable: `Passage à l'authentification 100% Passwordless sur l'infrastructure critique`,
            format: `Politiques d'authentification sans mot de passe appliquées`,
            estimated_hours: 20,
            trade_rationale: `Impossibilité technique pour quiconque de se connecter sans la clé physique.`
          },
          {
            task_name: `Procédure de Récupération d'Urgence & Clés de Secours Scellées`,
            deliverable: `Protocole documenté pour remplacer une clé perdue en 15 minutes sans risque`,
            format: `Guide de continuité d'accès & coffre de secours physique`,
            estimated_hours: 12,
            trade_rationale: `Prévention de tout blocage opérationnel d'un dirigeant ayant égaré sa clé.`
          }
        ],
        visualVibe: 'Clés matérielles noires et or brossé, capteurs tactiles discrets, solidité',
        innovationScore: 92,
        feasibilityScore: 98,
        impactScore: 97
      },
      {
        titleTemplate: (s, c) => `Conformité RGPD, NIS 2 & DORA Clé en Main pour ${c}`,
        tagline: (s, c, sec) => `Mise en conformité réglementaire et tenue du registre légal par ${s}`,
        category: 'Conformité Réglementaire & DPO',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Met l'entreprise en règle absolue pour neutraliser les sanctions juridiques de "${p}".`,
        solvesProblem: (p, c) => `Écarte les amendes colossales et rassure les clients institutionnels sur "${p}".`,
        supportsMission: (m, c) => `Ouvre la voie aux contrats publics et bancaires nécessaires à "${m}".`,
        features: (s, c) => [
          `Registre des traitements de données personnelles conforme et à jour`,
          `Analyses d'impact sur la protection des données (AIPD) formalisées`,
          `Politique de sécurité et mentions légales conformes aux directives européennes`,
          `Procédure d'alerte et notification CNIL en moins de 72 heures en cas d'incident`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Audit des Traitements de Données & Rédaction du Registre Légal (${s})`,
            deliverable: `Registre officiel exhaustif des données personnelles traitées par ${c}`,
            format: `Registre RGPD officiel & cartographie des sous-traitants`,
            estimated_hours: 20,
            trade_rationale: `Justification immédiate de la conformité en cas de contrôle de la CNIL.`
          },
          {
            task_name: `Rédaction des Analyses d'Impact (AIPD) sur les Traitements Critiques`,
            deliverable: `Dossiers d'évaluation des risques pour les droits des personnes rédigés`,
            format: `Dossiers AIPD formalisés conformes au standard CNIL`,
            estimated_hours: 22,
            trade_rationale: `Couverture légale complète sur les algorithmes ou collectes sensibles.`
          },
          {
            task_name: `Sensibilisation des Équipes & Simulations de Contrôle Réglementaire`,
            deliverable: `Atelier pratique pour les salariés et attestation de conformité d'entreprise`,
            format: `Attestation de conformité réglementaire & supports d'équipe`,
            estimated_hours: 14,
            trade_rationale: `Preuve d'une gouvernance active et responsable au sein de ${c}.`
          }
        ],
        visualVibe: 'Documents juridiques estampillés officiels, matrices de conformité au vert',
        innovationScore: 89,
        feasibilityScore: 99,
        impactScore: 95
      }
    ];
  }

  // =========================================================================
  // ARCHETYPES: STRATÉGIE, BUSINESS & DIRECTION
  // =========================================================================
  private static getStrategyBusinessArchetypes(skillName: string): CraftOpportunityArchetype[] {
    return [
      {
        titleTemplate: (s, c) => `Machine de Vente Grands Comptes & Closing Commercial par ${s}`,
        tagline: (s, c, sec) => `Négociation, structuration d'offres à forte marge et signature de contrats par ${s} pour ${c}`,
        category: 'Business Development & Vente Complexe',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Prend en main les négociations de haut niveau pour convertir les opportunités bloquées sur "${p}".`,
        solvesProblem: (p, c) => `Débloque les signatures de contrats majeurs pour mettre fin à la sous-monétisation de "${p}".`,
        supportsMission: (m, c) => `Apporte les flux financiers massifs nécessaires pour financer "${m}".`,
        features: (s, c) => [
          `Méthodologie de vente stratégique grands comptes (MEDDIC / Challenger Sale)`,
          `Propositions commerciales sur-mesure démontrant un retour sur investissement chiffré`,
          `Négociation des clauses contractuelles et levée des objections décisionnelles`,
          `Sécurisation de contrats récurrents pluriannuels garantissant le chiffre d'affaires`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Cartographie des Comptes Stratégiques & Prise de Contact Top-Management (${s})`,
            deliverable: `Plan de compte détaillé ciblant les 20 plus grands clients potentiels du secteur ${sec}`,
            format: `Dossiers de comptes cibles & organigrammes décisionnels`,
            estimated_hours: 22,
            trade_rationale: `Identification des véritables décideurs finaux détenant les budgets.`
          },
          {
            task_name: `Conception d'Offres Commerciales à Forte Valeur Ajoutée & Pitchs Dédiés`,
            deliverable: `Propositions d'affaires percutantes intégrant business case et calcul de ROI`,
            format: `Présentations commerciales exécutives & modèles financiers`,
            estimated_hours: 28,
            trade_rationale: `Démonstration indiscutable que la solution de ${c} rapporte plus qu'elle ne coûte.`
          },
          {
            task_name: `Conduite des Négociations Contractuelles & Closing des Accords`,
            deliverable: `Contrats cadres négociés et signés sans concession excessive sur les marges`,
            format: `Contrats commerciaux signés & plans de facturation`,
            estimated_hours: 20,
            trade_rationale: `Apport direct de revenus pérennes et sécurisés pour l'entreprise.`
          }
        ],
        visualVibe: 'Propositions de prestige reliées cuir ou PDF épurés, graphiques de ROI limpides',
        innovationScore: 92,
        feasibilityScore: 97,
        impactScore: 98
      },
      {
        titleTemplate: (s, c) => `Plateforme E-Commerce Haute Conversion & Boutique Scalable de ${c}`,
        tagline: (s, c, sec) => `Orchestration des stocks, tunnels d'achat ultra-rapides et merchandising par ${s}`,
        category: 'E-Commerce & Vente Marchande',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Optimise l'ensemble de la machinerie e-commerce pour faire exploser le chiffre d'affaires sur "${p}".`,
        solvesProblem: (p, c) => `Éradique les abandons de panier et maximise la valeur moyenne des commandes sur "${p}".`,
        supportsMission: (m, c) => `Démultiplie les volumes de vente mondiaux nécessaires pour accomplir "${m}".`,
        features: (s, c) => [
          `Tunnel d'achat en une seule étape (One-step checkout) avec paiement par Apple Pay/Google Pay`,
          `Gestionnaire de catalogue multi-devises et synchronisation des stocks en temps réel`,
          `Moteur de recommandations croisées (Upsell / Cross-sell) augmentant le panier moyen`,
          `Intégration automatique avec les transporteurs logistiques pour suivi immédiat des colis`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Refonte du Tunnel de Commande & Intégration des Paiements Instantanés (${s})`,
            deliverable: `Passerelle d'encaissement fluide sans friction avec zéro frais cachés`,
            format: `Boutique en ligne déployée & paiements testés`,
            estimated_hours: 28,
            trade_rationale: `Réduction du temps de commande à moins de 30 secondes.`
          },
          {
            task_name: `Mise en Place du Merchandising Visuel & Moteurs d'Offres Bundles`,
            deliverable: `Offres groupées dynamiques et promotions saisonnières automatisées`,
            format: `Configuration de catalogue & bannières promotionnelles`,
            estimated_hours: 24,
            trade_rationale: `Hausse immédiate de 25% du panier moyen dépensé par client.`
          },
          {
            task_name: `Synchronisation Logistique & Automatisation du Suivi des Expéditions`,
            deliverable: `Liaison automatique entre les commandes et les entrepôts d'expédition`,
            format: `Connecteurs logistiques actifs & emails de suivi expédition`,
            estimated_hours: 16,
            trade_rationale: `Zéro erreur d'expédition et réassurance continue du client jusqu'à la livraison.`
          }
        ],
        visualVibe: 'Fiches produits haute définition, boutons d’achat immédiats, confiance totale',
        innovationScore: 93,
        feasibilityScore: 96,
        impactScore: 97
      },
      {
        titleTemplate: (s, c) => `Terminal Point de Vente (POS) & Caisse Enregistreuse Mobile pour ${c}`,
        tagline: (s, c, sec) => `Matériel de paiement et d'encaissement physique connecté déployé par ${s}`,
        category: 'Terminal de Paiement Physique (POS) & Caisse',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Équipe les points de vente physiques d'un terminal moderne pour fluidifier "${p}".`,
        solvesProblem: (p, c) => `Supprime les files d'attente à la caisse et réconcilie instantanément les ventes de "${p}".`,
        supportsMission: (m, c) => `Assure une présence phygitale irréprochable au service de "${m}".`,
        features: (s, c) => [
          `Terminal tactile compact avec lecteur de cartes sans contact et QR codes intégré`,
          `Synchronisation instantanée avec les stocks et la comptabilité cloud`,
          `Fonctionnement hors-ligne autonome en cas de coupure Internet temporaire`,
          `Édition de reçus numériques par SMS ou email sans gaspillage de papier`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Configuration des Terminaux de Paiement & Sécurisation des Flux (${s})`,
            deliverable: `Flotte de terminaux POS configurés, cryptés et prêts à encaisser`,
            format: `Terminaux physiques opérationnels & protocoles bancaires certifiés`,
            estimated_hours: 22,
            trade_rationale: `Conformité absolue aux normes de sécurité bancaire PCI-DSS.`
          },
          {
            task_name: `Liaison en Temps Réel avec le Logiciel de Gestion des Stocks`,
            deliverable: `Déduction immédiate des articles vendus pour éviter toute rupture`,
            format: `API de synchronisation caisse-stock opérationnelle`,
            estimated_hours: 24,
            trade_rationale: `Visibilité parfaite sur les stocks restants en temps réel.`
          },
          {
            task_name: `Formation Rapide des Équipes de Vente & Guide de Dépannage`,
            deliverable: `Prise en main des encaissements en moins de 10 minutes par les vendeurs`,
            format: `Fiches mémos de caisse & manuel d'utilisation rapide`,
            estimated_hours: 12,
            trade_rationale: `Fluidité absolue en boutique sans aucun ralentissement aux heures de pointe.`
          }
        ],
        visualVibe: 'Terminaux tactiles noirs mats épurés, écran lumineux haute lisibilité, finitions soignées',
        innovationScore: 91,
        feasibilityScore: 97,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Programme d'Expansion Client & Réduction du Churn (Customer Success) de ${c}`,
        tagline: (s, c, sec) => `Onboarding d'élite, suivi proactif et ventes additionnelles par ${s}`,
        category: 'Customer Success & Expansion de Revenu',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Chouchoute et fidélise les clients existants pour tarir les résiliations de "${p}".`,
        solvesProblem: (p, c) => `Baisse le taux de désabonnement à son niveau minimum pour sécuriser les acquis de "${p}".`,
        supportsMission: (m, c) => `Garantit la base de clients solide requise pour propulser "${m}".`,
        features: (s, c) => [
          `Parcours d'accueil (Onboarding) guidé garantissant une prise en main en 7 jours`,
          `Tableau de bord du score de santé client (Health Score) alertant sur les insatisfactions`,
          `Revues trimestrielles de performance (QBR) montrant la valeur créée au client`,
          `Génération d'opportunités de ventes additionnelles (Upsell) naturelles et consenties`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Conception du Parcours d'Onboarding Client Haut de Gamme (${s})`,
            deliverable: `Kit de bienvenue, vidéos de prise en main et calendrier d'accompagnement`,
            format: `Portail d'onboarding client & modèle de plan de lancement`,
            estimated_hours: 20,
            trade_rationale: `Création d'un premier contact mémorable générant un attachement immédiat.`
          },
          {
            task_name: `Déploiement du Système d'Alerte Préventive du Churn (Health Score)`,
            deliverable: `Indicateur composite surveillant l'utilisation réelle du logiciel par le client`,
            format: `Tableau de bord de suivi de santé client automatisé`,
            estimated_hours: 22,
            trade_rationale: `Intervention proactive avant même que le client n'envisage de résilier.`
          },
          {
            task_name: `Conduite des Revues de Valeur Trimestrielles & Négociation d'Upsell`,
            deliverable: `Présentations de bilan mettant en valeur le gain de temps et d'argent apporté`,
            format: `Dossiers de revue de valeur (QBR) & avenants d'extension de contrat`,
            estimated_hours: 18,
            trade_rationale: `Génération d'un revenu d'expansion net positif (Net Retention Rate > 115%).`
          }
        ],
        visualVibe: 'Graphiques de valeur client en hausse constante, attestations de satisfaction',
        innovationScore: 91,
        feasibilityScore: 98,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Architecture des Opérations Commerciales (Sales Ops) de ${c}`,
        tagline: (s, c, sec) => `Automatisation du CRM, prévision des ventes et optimisation des processus par ${s}`,
        category: 'Sales Operations & CRM Intelligence',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Structure et automatise l'appareil commercial pour éliminer les pertes de deals de "${p}".`,
        solvesProblem: (p, c) => `Fournit une visibilité totale sur le pipeline et accélère les cycles de vente de "${p}".`,
        supportsMission: (m, c) => `Permet une scalabilité commerciale industrielle pour exécuter "${m}".`,
        features: (s, c) => [
          `CRM centralisé (HubSpot/Salesforce) débarrassé de toute saisie manuelle redondante`,
          `Rapports prévisionnels de revenus (Sales Forecasting) fiables à 95%`,
          `Attribution automatique des prospects aux meilleurs commerciaux selon leurs compétences`,
          `Playbook de vente officiel documentant chaque étape du cycle de signature`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Audit & Restructuration Complète du CRM d'Entreprise (${s})`,
            deliverable: `Pipelines de vente nettoyés avec étapes claires et champs obligatoires stricts`,
            format: `CRM configuré & automatisations de mise à jour actives`,
            estimated_hours: 22,
            trade_rationale: `Fin des deals oubliés et des informations commerciales dispersées.`
          },
          {
            task_name: `Automatisation des Tâches Administratives des Commerciaux`,
            deliverable: `Génération automatique des devis, rappels d'appels et comptes-rendus d'échange`,
            format: `Workflows d'automatisation CRM opérationnels`,
            estimated_hours: 24,
            trade_rationale: `Les commerciaux passent 80% de leur temps à vendre plutôt qu'à remplir des fiches.`
          },
          {
            task_name: `Création du Tableau de Bord de Prévision Financière (Forecast)`,
            deliverable: `Tableau de bord dynamique prédisant le chiffre d'affaires du trimestre à venir`,
            format: `Dashboard de prévision des ventes pour la direction générale`,
            estimated_hours: 16,
            trade_rationale: `Sérénité totale de la direction sur les rentrées de trésorerie futures.`
          }
        ],
        visualVibe: 'Pipelines commerciaux fluides, jauges de prévisions fiables, organisation millimétrée',
        innovationScore: 92,
        feasibilityScore: 97,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Feuille de Route de Transformation Digitale Globale de ${c}`,
        tagline: (s, c, sec) => `Modernisation des processus métier traditionnels et conduite du changement par ${s}`,
        category: 'Transformation Digitale & Modernisation Organisationnelle',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Insuffle les méthodes et technologies numériques pour réveiller les processus de "${p}".`,
        solvesProblem: (p, c) => `Bannit les lourdeurs bureaucratiques et les pertes de données causées par "${p}".`,
        supportsMission: (m, c) => `Garantit la pérennité et la compétitivité future au cœur de "${m}".`,
        features: (s, c) => [
          `Diagnostic exhaustif des processus papier ou manuels à dématérialiser`,
          `Sélection de solutions logicielles modernes adaptées au budget et aux compétences`,
          `Plan de conduite du changement associant les collaborateurs à chaque étape`,
          `Mesure des gains de temps et de productivité réels générés par la digitalisation`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Audit de Maturité Numérique & Identification des Processus Obsolètes (${s})`,
            deliverable: `Cartographie des 5 processus internes les plus inefficaces à digitaliser en priorité`,
            format: `Dossier de diagnostic de maturité digitale`,
            estimated_hours: 20,
            trade_rationale: `Ciblage des chantiers où le passage au digital aura un effet spectaculaire.`
          },
          {
            task_name: `Cadrage & Implémentation des Nouveaux Outils Collaboratifs Dématérialisés`,
            deliverable: `Déploiement des solutions retenues et suppression définitive du papier sur les flux clés`,
            format: `Processus digitalisés opérationnels & formations utilisateurs`,
            estimated_hours: 28,
            trade_rationale: `Adoption sereine sans rejet ni perturbation de l'activité quotidienne.`
          },
          {
            task_name: `Bilan d'Efficacité & Mesure des Heures de Travail Récupérées`,
            deliverable: `Rapport chiffré démontrant la réduction des délais de traitement de 70%`,
            format: `Bilan de retour sur investissement de la transformation`,
            estimated_hours: 14,
            trade_rationale: `Valorisation concrète du succès de la démarche auprès des actionnaires.`
          }
        ],
        visualVibe: 'Schémas de processus avant/après limpides, modernité sereine, clarté',
        innovationScore: 90,
        feasibilityScore: 98,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Cadre d'Objectifs OKR & Alignement Stratégique de Direction de ${c}`,
        tagline: (s, c, sec) => `Déploiement du framework OKR par ${s} pour synchroniser tous les départements vers l'ambition`,
        category: 'Direction des Opérations & Alignement Stratégique',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Focalise toute l'entreprise sur des résultats mesurables pour détruire l'inertie de "${p}".`,
        solvesProblem: (p, c) => `Supprime les divergences d'objectifs entre services pour faire disparaître "${p}".`,
        supportsMission: (m, c) => `Mobilise l'ensemble de l'organisation derrière le triomphe de "${m}".`,
        features: (s, c) => [
          `Définition des 3 objectifs majeurs d'entreprise (Objectives) déclinés par pôle`,
          `Indicateurs clés mesurables trimestriels (Key Results) sans complaisance`,
          `Tableau de bord de suivi partagé à tous les collaborateurs pour une transparence totale`,
          `Rituels de bilan trimestriel célébrant les victoires et ajustant le tir`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Séminaire de Cadrage Stratégique avec le Comité Exécutif (${s})`,
            deliverable: `Formulation des objectifs d'entreprise annuels et trimestriels percutants`,
            format: `Matrice des OKR stratégiques d'entreprise validée`,
            estimated_hours: 18,
            trade_rationale: `Alignement total des dirigeants sur les seules priorités qui comptent.`
          },
          {
            task_name: `Déclinaison Opérationnelle des OKR par Département`,
            deliverable: `Ateliers avec chaque équipe pour définir leurs Key Results chiffrés associés`,
            format: `Feuilles de route OKR départementales interconnectées`,
            estimated_hours: 24,
            trade_rationale: `Chaque collaborateur sait exactement comment son travail contribue au succès global.`
          },
          {
            task_name: `Animation du Suivi Mensuel & Préparation du Bilan de Trimestre`,
            deliverable: `Tableau de bord dynamique d'avancement et célébration des paliers atteints`,
            format: `Tableau de bord OKR en direct & bilan trimestriel d'entreprise`,
            estimated_hours: 14,
            trade_rationale: `Maintien de la dynamique et culture de responsabilisation positive.`
          }
        ],
        visualVibe: 'Tableaux de bord d’objectifs partagés, pourcentages d’avancement verts, dynamisme collectif',
        innovationScore: 91,
        feasibilityScore: 98,
        impactScore: 96
      }
    ];
  }

  // =========================================================================
  // ARCHETYPES: MÉTIERS TRANSVERSES (HR, LEGAL, WELLBEING)
  // =========================================================================
  private static getTransverseArchetypes(skillName: string): CraftOpportunityArchetype[] {
    return [
      {
        titleTemplate: (s, c) => `Chasse de Têtes & Recrutement des Talents Critiques pour ${c}`,
        tagline: (s, c, sec) => `Sourcing ultra-ciblé et intégration des meilleurs profils rares de la tech par ${s}`,
        category: 'Recrutement IT & Chasse de Profils Pénuriques',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Attire les compétences d'ingénierie manquantes indispensables pour résoudre "${p}".`,
        solvesProblem: (p, c) => `Pourvoit rapidement les postes clés bloquant l'avancement sur "${p}".`,
        supportsMission: (m, c) => `Constitue l'équipe de choc indispensable à l'accomplissement de "${m}".`,
        features: (s, c) => [
          `Sourcing direct des meilleurs profils en poste sans passer par des annonces passives`,
          `Évaluation technique et adéquation culturelle approfondie`,
          `Accompagnement de l'offre et négociation pour garantir 100% d'acceptation`,
          `Processus de recrutement accéléré en moins de 21 jours`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Cadrage des Fiches de Poste & Cartographie des Entreprises Cibles (${s})`,
            deliverable: `Définition des compétences indispensables et liste des viviers de talents`,
            format: `Dossier de ciblage de recrutement & scorecards d'évaluation`,
            estimated_hours: 16,
            trade_rationale: `Précision absolue sur le profil recherché pour ne pas perdre de temps.`
          },
          {
            task_name: `Chasse Directe, Entretiens d'Évaluation & Présentation de Shortlists`,
            deliverable: `Présentation de 3 candidats exceptionnels déjà validés techniquement et motivés`,
            format: `Fiches d'évaluation détaillées des candidats & synthèses d'entretiens`,
            estimated_hours: 26,
            trade_rationale: `Les dirigeants de ${c} ne rencontrent que des profils prêts à être recrutés.`
          },
          {
            task_name: `Accompagnement de l'Offre & Suivi de l'Intégration (Onboarding)`,
            deliverable: `Signature de la promesse d'embauche et plan d'intégration des 90 premiers jours`,
            format: `Contrat de travail signé & guide d'onboarding collaborateur`,
            estimated_hours: 14,
            trade_rationale: `Sécurisation de la prise de poste et fidélisation dès le premier jour.`
          }
        ],
        visualVibe: 'Dossiers de candidature épurés, grilles d’évaluation objectives, professionnalisme',
        innovationScore: 91,
        feasibilityScore: 98,
        impactScore: 96
      },
      {
        titleTemplate: (s, c) => `Bouclier Juridique Numérique & Contrats SaaS Blindés de ${c}`,
        tagline: (s, c, sec) => `Sécurisation de la propriété intellectuelle, contrats clients et CGV par ${s}`,
        category: 'Droit du Numérique & Protection des Actifs',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Verrouille juridiquement les actifs immatériels et les engagements face à "${p}".`,
        solvesProblem: (p, c) => `Écarte tout risque de litige financier ou de contestation de propriété lié à "${p}".`,
        supportsMission: (m, c) => `Protège la valeur patrimoniale de l'entreprise au service de "${m}".`,
        features: (s, c) => [
          `Contrats cadres de vente logicielle (SaaS Agreement) protégeant les marges`,
          `Conditions Générales de Vente et d'Utilisation (CGV/CGU) irréprochables`,
          `Protection absolue de la propriété intellectuelle du code et des algorithmes`,
          `Politique de conformité légale évitant tout blocage lors de levées de fonds`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Audit Juridique des Contrats Existants & Détection des Risques (${s})`,
            deliverable: `Rapport identifiant les clauses dangereuses ou imprécises dans les contrats de ${c}`,
            format: `Audit de conformité contractuelle & plan de révision juridique`,
            estimated_hours: 18,
            trade_rationale: `Suppression des responsabilités financières disproportionnées.`
          },
          {
            task_name: `Rédaction des Contrats SaaS & CGV/CGU Sur-Mesure`,
            deliverable: `Modèles de contrats commerciaux équilibrés et protecteurs prêts à la signature`,
            format: `Contrats types finalisés Word/PDF avec clauses de non-responsabilité`,
            estimated_hours: 24,
            trade_rationale: `Accélération du cycle de vente sans blocage interminable par les juristes clients.`
          },
          {
            task_name: `Dossier de Dépôt et Protection de la Propriété Intellectuelle`,
            deliverable: `Horodatage probatoire des codes sources et dépôt officiel des marques clés`,
            format: `Certificats d'antériorité de droits d'auteur & dépôts INPI`,
            estimated_hours: 14,
            trade_rationale: `Inviolabilité légale des actifs logiciels développés par ${c}.`
          }
        ],
        visualVibe: 'Clauses juridiques limpides et protectrices, sceau officiel de conformité',
        innovationScore: 90,
        feasibilityScore: 99,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Programme de Culture d'Entreprise, Rétention & Bien-Être au Travail de ${c}`,
        tagline: (s, c, sec) => `Structuration des rituels internes, prévention de l'épuisement et cohésion d'équipe par ${s}`,
        category: 'Qualité de Vie au Travail & Culture d’Équipe',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Crée un environnement stimulant et bienveillant pour dissoudre le stress provoqué par "${p}".`,
        solvesProblem: (p, c) => `Stoppe le turnover et ravive la motivation des équipes face à "${p}".`,
        supportsMission: (m, c) => `Fournit l'énergie humaine collective indispensable à la réussite de "${m}".`,
        features: (s, c) => [
          `Baromètre régulier de satisfaction et santé mentale des équipes`,
          `Organisation de séminaires d'équipe et moments de partage authentiques`,
          `Optimisation des espaces de travail physiques et politiques de télétravail équilibrées`,
          `Dispositif d'écoute active et prévention des risques psychosociaux (burnout)`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Audit du Climat Social & Baromètre Anonyme d'Équipe (${s})`,
            deliverable: `Rapport bienveillant sur le niveau de motivation et sources d'usure des collaborateurs`,
            format: `Bilan de climat d'équipe & matrice des besoins exprimés`,
            estimated_hours: 16,
            trade_rationale: `Détection des signaux faibles de fatigue avant tout départ imprévu.`
          },
          {
            task_name: `Conception des Rituels d'Entreprise & Organisation du Séminaire Annuel`,
            deliverable: `Programme d'activités fédératrices et moments de respiration collectifs`,
            format: `Programme d'événements internes & logistique de séminaire`,
            estimated_hours: 22,
            trade_rationale: `Création de souvenirs forts renforçant la solidarité entre départements.`
          },
          {
            task_name: `Mise en Place de la Charte de Télétravail & Droit à la Déconnexion`,
            deliverable: `Règles claires de respect des horaires et d'efficacité des réunions internes`,
            format: `Charte de vie d'entreprise & guide d'hygiène de travail`,
            estimated_hours: 14,
            trade_rationale: `Protection durable de l'équilibre de vie des talents de ${c}.`
          }
        ],
        visualVibe: 'Sourires authentiques, espaces de travail chaleureux et lumineux, harmonie',
        innovationScore: 89,
        feasibilityScore: 99,
        impactScore: 94
      },
      {
        titleTemplate: (s, c) => `Plateforme Intranet & Portail RH Collaboratif de ${c}`,
        tagline: (s, c, sec) => `Espace numérique centralisé pour l'accueil, les congés et la formation déployé par ${s}`,
        category: 'Portail Collaboratif & Outils RH Digitaux',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Dématérialise les processus administratifs pour alléger le quotidien face à "${p}".`,
        solvesProblem: (p, c) => `Supprime les lourdeurs de gestion des équipes pour concentrer l'énergie sur "${p}".`,
        supportsMission: (m, c) => `Offre une organisation interne moderne indispensable au scaling de "${m}".`,
        features: (s, c) => [
          `Portail collaboratif unique regroupant l'annuaire, les avantages et les documents`,
          `Demande et validation des congés en un clic avec calendrier d'équipe partagé`,
          `Base de connaissances des procédures internes et réponses aux questions RH`,
          `Parcours d'onboarding numérique accueillant chaque nouvel arrivant`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Paramétrage & Personnalisation du Portail Collaboratif (${s})`,
            deliverable: `Plateforme RH configurée aux couleurs de l'entreprise avec sécurité des accès`,
            format: `Portail intranet déployé & rôles d'accès configurés`,
            estimated_hours: 22,
            trade_rationale: `Centralisation de tous les flux administratifs en un lieu unique.`
          },
          {
            task_name: `Digitalisation des Dossiers du Personnel & Politiques de Congés`,
            deliverable: `Intégration des soldes et automatisation des circuits d'approbation managériale`,
            format: `Workflows d'approbation RH actifs et testés`,
            estimated_hours: 20,
            trade_rationale: `Élimination totale des formulaires papier ou emails égarés.`
          },
          {
            task_name: `Création du Module d'Accueil Numérique des Nouveaux Salariés`,
            deliverable: `Parcours interactif présentant l'entreprise, ses valeurs et ses outils clés`,
            format: `Module d'onboarding en ligne validé`,
            estimated_hours: 16,
            trade_rationale: `Accueil professionnel et valorisant dès le premier jour.`
          }
        ],
        visualVibe: 'Portail ergonomique chaleureux, photos d’équipes vivantes, clarté absolue',
        innovationScore: 90,
        feasibilityScore: 98,
        impactScore: 94
      },
      {
        titleTemplate: (s, c) => `Kit d'Onboarding Physique & Welcome Pack de ${c}`,
        tagline: (s, c, sec) => `Coffret physique de bienvenue et matériel de travail personnalisé par ${s}`,
        category: 'Welcome Pack & Matériel d’Intégration Physique',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p) => `Marque l'entrée des nouveaux talents avec un coffret tangible d'excellence pour résoudre "${p}".`,
        solvesProblem: (p, c) => `Fait disparaître le sentiment d'abandon des nouvelles recrues face à "${p}".`,
        supportsMission: (m, c) => `Crée un sentiment d'appartenance puissant au service de "${m}".`,
        features: (s, c) => [
          `Coffret de bienvenue soigné aux couleurs et valeurs de ${c}`,
          `Matériel de travail pré-configuré (ordinateur portable sécurisé, accessoires ergonomiques)`,
          `Carnet d'accueil relié et lettre de bienvenue signée de la direction`,
          `Goodies utiles et durables de haute qualité (gourde inox, textile éthique)`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Conception du Coffret de Bienvenue & Sourcing Éco-Responsable (${s})`,
            deliverable: `Sélection des objets utiles et design du packaging d'accueil personnalisé`,
            format: `Prototype de welcome pack assemblé & devis de série`,
            estimated_hours: 18,
            trade_rationale: `Privilégier des objets durables réellement utilisés au quotidien.`
          },
          {
            task_name: `Rédaction & Mise en Page du Guide d'Accueil des Nouveaux Arrivants`,
            deliverable: `Carnet imprimé présentant la culture, l'histoire et les astuces de l'entreprise`,
            format: `Fichiers d'impression HD & exemplaires reliés`,
            estimated_hours: 18,
            trade_rationale: `Transmission chaleureuse de l'ADN de l'entreprise dès l'ouverture du carton.`
          },
          {
            task_name: `Logistique d'Expédition Automatisée au Domicile des Recrues`,
            deliverable: `Processus de préparation et livraison la veille du premier jour de travail`,
            format: `Protocole logistique opérationnel & suivi des réceptions`,
            estimated_hours: 12,
            trade_rationale: `Expérience sans faille même pour les collaborateurs en télétravail complet.`
          }
        ],
        visualVibe: 'Packaging soigné en carton kraft noble, objets de qualité, mot d’accueil manuscrit',
        innovationScore: 89,
        feasibilityScore: 98,
        impactScore: 93
      },
      {
        titleTemplate: (s, c) => `Audit des Écarts Salariaux & Grille de Rémunération Équitable de ${c}`,
        tagline: (s, c, sec) => `Normalisation des salaires, benchmarks de marché et transparence par ${s}`,
        category: 'Rémunération, Équité & Benchmarking Marché',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Établit une grille salariale transparente et juste pour couper court aux départs de "${p}".`,
        solvesProblem: (p, c) => `Maintient la loyauté des meilleurs ingénieurs face aux sollicitations concurrentes sur "${p}".`,
        supportsMission: (m, c) => `Attire et retient les talents d'exception nécessaires pour "${m}".`,
        features: (s, c) => [
          `Benchmark salarial exhaustif aligné sur les standards du marché tech`,
          `Grille de rémunération claire basée sur les niveaux d'impact réel`,
          `Suppression des disparités injustifiées et conformité à la transparence salariale`,
          `Politique d'intéressement, primes et stock-options (BSPCE) incitative`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Collecte des Données de Rémunération & Comparatif Sectoriel (${s})`,
            deliverable: `Étude comparative des salaires de ${c} face à 50 entreprises de référence du secteur ${sec}`,
            format: `Rapport de benchmark salarial & graphiques de positionnement`,
            estimated_hours: 18,
            trade_rationale: `Visibilité objective sur le niveau d'attractivité des offres de ${c}.`
          },
          {
            task_name: `Construction de la Grille des Niveaux de Compétences (Career Tracks)`,
            deliverable: `Arborescence claire des échelons et critères de progression pour chaque métier`,
            format: `Grille de niveaux d'ingénierie et de design documentée`,
            estimated_hours: 24,
            trade_rationale: `Chaque talent comprend exactement comment évoluer sans négociation arbitraire.`
          },
          {
            task_name: `Plan d'Alignement Budgétaire & Communication aux Équipes`,
            deliverable: `Simulation financière pour la direction et présentation transparente aux salariés`,
            format: `Modèle financier d'ajustement salarial & guide de communication`,
            estimated_hours: 14,
            trade_rationale: `Rétablissement de la confiance et sentiment d'équité partagé.`
          }
        ],
        visualVibe: 'Grilles analytiques transparentes, graphiques de déciles clairs, sérénité managériale',
        innovationScore: 90,
        feasibilityScore: 98,
        impactScore: 95
      },
      {
        titleTemplate: (s, c) => `Médiation Professionnelle & Résolution des Conflits Internes de ${c}`,
        tagline: (s, c, sec) => `Intervention neutre par ${s} pour restaurer la confiance et la synergie entre services`,
        category: 'Médiation & Dynamique d’Équipe',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p) => `Régule les tensions relationnelles entre départements pour lever les blocages humains de "${p}".`,
        solvesProblem: (p, c) => `Restaure la coopération sincère là où les querelles de personnes bloquaient "${p}".`,
        supportsMission: (m, c) => `Dégage les freins psychologiques et rétablit la vélocité vers "${m}".`,
        features: (s, c) => [
          `Entretiens confidentiels individuels pour vider les ressentiments accumulés`,
          `Atelier de médiation constructive en terrain neutre avec règles d'écoute stricte`,
          `Élaboration d'engagements réciproques concrets et mesurables`,
          `Suivi à 30 et 60 jours pour s'assurer de la pacification pérenne`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Entretiens Individuels d'Écoute Active & Déminage des Rancœurs (${s})`,
            deliverable: `Diagnostic relationnel confidentiel identifiant les non-dits et blessures d'équipe`,
            format: `Rapport de synthèse de climat sans attribution nominative`,
            estimated_hours: 16,
            trade_rationale: `Permettre à chaque partie de s'exprimer sans crainte de jugement.`
          },
          {
            task_name: `Animation de la Session de Médiation & Réalignement d'Équipe`,
            deliverable: `Atelier de travail collaboratif aboutissant à un contrat moral de coopération`,
            format: `Protocole d'accord relationnel signé par les parties`,
            estimated_hours: 18,
            trade_rationale: `Passer du reproche sur le passé à l'engagement constructif sur l'avenir.`
          },
          {
            task_name: `Bilan d'Apaisement & Mesure de la Reprise de Synergie`,
            deliverable: `Point d'étape individuel confirmant la levée des blocages opérationnels`,
            format: `Rapport de suivi de pacification relationnelle`,
            estimated_hours: 12,
            trade_rationale: `Pérennisation du retour de la sérénité et de l'efficacité d'équipe.`
          }
        ],
        visualVibe: 'Table ronde épurée, écoute attentive, contrat moral d’équipe sobre et respecté',
        innovationScore: 89,
        feasibilityScore: 99,
        impactScore: 94
      }
    ];
  }
}
