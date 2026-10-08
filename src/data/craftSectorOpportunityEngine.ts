import {
  CreativeSkill,
  Company,
  Problem,
  Mission,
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
 * Tradecraft synthesis matrix:
 * Generates modular, trade-specific tasks strictly tailored to each creative craft
 * and adapted to the 3 product classifications (TECH PRODUCT, PHYSICAL PRODUCT, SPECIALIZED SERVICE).
 * Inspired by official occupational reference frameworks (ROME / ONISEP / Design directories).
 */
export class CraftSectorOpportunityEngine {
  /**
   * Generates 7 distinct, highly tailored opportunities spanning all 3 product classifications,
   * each containing 3 to 5 independent, modular, trade-specific tasks.
   */
  public static generateTailoredOpportunities(
    company: Company,
    skill: CreativeSkill | { id: string; name: string; category_id: string; description: string; capabilities: string[]; typical_deliverables: string[] },
    problemText?: string,
    missionText?: string,
    targetProduct?: SectorProduct | null
  ): GeneratedOpportunity[] {
    const timestamp = new Date().toISOString();
    const problem = problemText || company.problem_title || company.problem_key_title || 'Goulot opérationnel et défi de performance';
    const mission = missionText || company.mission_title || 'Expansion stratégique et leadership de marché';
    const sectorName = company.sector_name || 'Secteur Entreprise';
    const countryName = company.country_name || 'Marché Régional';
    const skillName = skill.name;
    const catId = skill.category_id || 'cat_advertising_brand';

    const archetypes = this.getArchetypesForCategory(catId, skillName, sectorName);

    return archetypes.slice(0, 7).map((arch, idx) => {
      const oppId = `opp_${Date.now()}_${idx + 1}`;
      const productLabel = targetProduct?.name ? ` — ${targetProduct.name}` : '';
      const productConstraints = targetProduct
        ? ` Produit ciblé : ${targetProduct.name}. Frictions critiques : ${targetProduct.critical_frictions.slice(0, 3).join('; ')}. Normes : ${targetProduct.regulatory_standards.slice(0, 3).join('; ')}.`
        : '';
      const name = `${arch.titleTemplate(skillName, company.name, sectorName)}${productLabel}`;
      const tagline = `${arch.tagline(skillName, company.name, sectorName)}${productConstraints}`;
      const creativeAngle = `${arch.skillAngle(skillName, problem, mission, company.name)}${productConstraints}`;
      const solves = `${arch.solvesProblem(problem, company.name)}${targetProduct ? ` Priorité aux frictions critiques de ${targetProduct.name}.` : ''}`;
      const supports = arch.supportsMission(mission, company.name);
      const keyFeatures = [...arch.features(skillName, company.name, sectorName), ...(targetProduct ? [`Produit ciblé : ${targetProduct.name}`, `Contraintes métier : ${targetProduct.critical_frictions.slice(0, 2).join('; ')}`, `ROI métier : ${targetProduct.business_roi_levers.slice(0, 2).join('; ')}`] : [])];
      const creativeTasks = arch.tasks(skillName, company.name, sectorName, problem);

      const opportunity: GeneratedOpportunity = {
        id: oppId,
        company_id: company.id,
        sector_id: company.sector_id,
        problem_id: company.problem_id,
        mission_id: company.mission_id,
        creative_skill_id: skill.id,
        name,
        tagline,
        category: arch.category,
        product_classification: arch.classification,
        creative_skill_angle: creativeAngle,
        how_it_solves_problem: solves,
        how_it_supports_mission: supports,
        key_features: keyFeatures,
        creative_tasks: creativeTasks,
        target_audience: `Utilisateurs finaux, partenaires institutionnels et clients de ${company.name} (${countryName})`,
        visual_concept_description: `${arch.visualVibe} — Conception sur-mesure pour ${company.name} intégrant les exigences du secteur ${sectorName}.`,
        innovation_score: arch.innovationScore,
        feasibility_score: arch.feasibilityScore,
        impact_potential: arch.impactScore,
        recommended_visual_vibe: arch.visualVibe,
        generation_context: {
          craft_applied: skillName,
          category_id: catId,
          sector: sectorName,
          country: countryName,
          target_product_id: targetProduct?.id || null,
          target_product_name: targetProduct?.name || null
        },
        created_at: timestamp
      };

      return opportunity;
    });
  }

  /**
   * Builds archetypes spanning all 3 product classifications (Tech Product, Physical Product, Specialized Service)
   * specifically adapted to the selected creative craft category and craft name.
   */
  private static getArchetypesForCategory(
    catId: string,
    skillName: string,
    sector: string
  ): CraftOpportunityArchetype[] {
    const sLower = skillName.toLowerCase();

    // 1. FASHION, TEXTILE & WEARABLE DESIGN (Couturier, Styliste, Designer Textile, Modéliste, etc.)
    if (
      catId === 'cat_fashion_textile' ||
      sLower.includes('fashion') ||
      sLower.includes('coutur') ||
      sLower.includes('mode') ||
      sLower.includes('textil') ||
      sLower.includes('stylist') ||
      sLower.includes('tailor') ||
      sLower.includes('pattern') ||
      sLower.includes('vêtement') ||
      sLower.includes('wear')
    ) {
      return [
        // Opportunity 1: PHYSICAL PRODUCT - Professional Uniforms & Corporate Workwear
        {
          titleTemplate: (s, c) => `Ligne d'Uniformes & Vêtements Professionnels Techniques ${c}`,
          tagline: (s, c, sec) => `Conception, modélisme et confection sur-mesure de tenues professionnelles adaptées aux contraintes de ${c}`,
          category: 'Design Vestimentaire & Équipement Professionnel',
          classification: 'PHYSICAL PRODUCT',
          skillAngle: (s, p) => `Mobilise les compétences de coupe, patronage et confection de ${s} pour concevoir des tenues ergonomiques, confortables et représentatives de la marque.`,
          solvesProblem: (p, c) => `Résout "${p}" en apportant une tenue de travail valorisante et irréprochable qui inspire confiance immédiate aux usagers et partenaires de ${c}.`,
          supportsMission: (m, c) => `Soutient directement "${m}" en renforçant l'image d'excellence et la cohésion des équipes sur le terrain.`,
          features: (s, c) => [
            `Patronages ergonomiques calibrés pour les mouvements et climats exigeants`,
            `Sélection de textiles respirants, infroissables et résistants à l'usure quotidienne`,
            `Broderies soignées et marquages durables de l'emblème de ${c}`,
            `Déclinaisons adaptées aux différents postes (accueil, encadrement, opérations)`
          ],
          tasks: (s, c) => [
            {
              task_name: `Planche de Tendances, Silhouettes & Moodboards Métier`,
              deliverable: `Dossier de style illustré de 12 silhouettes avec échantillons textiles`,
              format: `Book de Style PDF Haute Définition & Nuanciers matières réels`,
              estimated_hours: 18,
              trade_rationale: `Recherche esthétique, définition des lignes stylistiques et sélection des matières appropriées.`
            },
            {
              task_name: `Patronage CAD & Gradation Numérique des Modèles (XS à 3XL)`,
              deliverable: `Fichiers de coupe vectoriels et patrons industriels prêts pour la production`,
              format: `Patrons vectoriels CAD/DXF/PAT et fiches de gradation`,
              estimated_hours: 26,
              trade_rationale: `Modélisme de précision garantissant un tombé parfait et un confort de mouvement optimal.`
            },
            {
              task_name: `Confection des Prototypes & Échantillons Témoins d'Atelier`,
              deliverable: `Série de prototypes vestimentaires complets cousus main pour essayage`,
              format: `Pièces physiques témoins homologuées avec finitions d'atelier`,
              estimated_hours: 36,
              trade_rationale: `Assemblage textile artisanal et ajustements morphologiques en conditions réelles.`
            },
            {
              task_name: `Élaboration du Tech Pack Industriel & Fiches de Montage`,
              deliverable: `Dossier technique complet de fabrication industrielle avec tolérances et coûts`,
              format: `Tech Pack PDF de 30 pages avec schémas techniques cotés`,
              estimated_hours: 16,
              trade_rationale: `Codification rigoureuse des instructions de couture pour assurer la conformité en série.`
            }
          ],
          visualVibe: 'Textiles soyeux cobalt et anthracite, coutures sellier précises, coupes contemporaines et élégantes',
          innovationScore: 91,
          feasibilityScore: 96,
          impactScore: 95
        },

        // Opportunity 2: TECH PRODUCT - 3D Digital Fashion, Smart Wearables & Virtual Assets
        {
          titleTemplate: (s, c) => `Garde-Robe Numérique 3D & Système de Simulation Textile ${c}`,
          tagline: (s, c) => `Modélisation 3D dynamique de vêtements et assets virtuels pour catalogue interactif et applications immersives de ${c}`,
          category: '3D Digital Fashion & Simulation Virtuelle',
          classification: 'TECH PRODUCT',
          skillAngle: (s, p) => `Combine le savoir-faire vestimentaire de ${s} avec les outils de simulation 3D (Clo3D / Browzwear) pour créer des jumeaux numériques de vêtements.`,
          solvesProblem: (p) => `Élimine les délais et coûts de prototypage physique face à "${p}" grâce à des essayages virtuels photoréalistes.`,
          supportsMission: (m, c) => `Positionne ${c} à la pointe de l'innovation digitale tout en accélérant les cycles de validation.`,
          features: (s, c) => [
            `Modélisation 3D haute fidélité avec simulation physique des drapés et de la gravité`,
            `Textures PBR 4K reproduisant fidèlement le tissage et la brillance des étoffes`,
            `Intégration d'un viewer 3D interactif à 360° pour le web et les applications mobiles`,
            `Assets optimisés pour avatars numériques, configurateurs en ligne et métavers`
          ],
          tasks: (s, c) => [
            {
              task_name: `Modélisation 3D Clo3D / Browzwear des Vêtements & Drapés Dynamiques`,
              deliverable: `Modèles 3D complets texturés et maillés prêts pour simulation temps réel`,
              format: `Fichiers 3D (.OBJ / .FBX / .GLTF) avec rigging et simulation de mouvement`,
              estimated_hours: 28,
              trade_rationale: `Transposition numérique du patronage réel en volume 3D dynamique.`
            },
            {
              task_name: `Création des Textures PBR 4K & Shaders de Matières Textiles`,
              deliverable: `Banque de maps de textures (Albedo, Normal, Roughness, Displacement)`,
              format: `Textures PBR 4K optimisées pour moteurs de rendu temps réel`,
              estimated_hours: 20,
              trade_rationale: `Rendu photoréaliste des mailles, tissages et reflets de lumière sur le tissu.`
            },
            {
              task_name: `Configurateur Numérique & Intégration Viewer 3D Web`,
              deliverable: `Composant interactif permettant de personnaliser couleurs et options en direct`,
              format: `Module WebGL / Three.js optimisé pour temps de chargement ultra-rapide`,
              estimated_hours: 24,
              trade_rationale: `Expérience utilisateur interactive valorisant les créations sur tous les écrans.`
            },
            {
              task_name: `Guide d'Exportation & Standardisation des Assets 3D`,
              deliverable: `Protocole d'export et nomenclature pour l'intégration logicielle`,
              format: `Documentation technique PDF et presets de rendu 3D`,
              estimated_hours: 14,
              trade_rationale: `Standardisation des livrables numériques pour les équipes de développement.`
            }
          ],
          visualVibe: 'Simulation dynamique de fluides textiles, reflets métallisés et maillage 3D haute précision',
          innovationScore: 95,
          feasibilityScore: 92,
          impactScore: 93
        },

        // Opportunity 3: SPECIALIZED SERVICE - Creative Direction, Sourcing & Wardrobe Audit
        {
          titleTemplate: (s, c) => `Audit Vestimentaire, Direction Artistique & Sourcing Éco-Textile ${c}`,
          tagline: (s, c) => `Conseil stratégique en image de marque vestimentaire, sélection des filières responsables et formation aux standards de présentation pour ${c}`,
          category: 'Conseil en Image & Stratégie Textile',
          classification: 'SPECIALIZED SERVICE',
          skillAngle: (s, p, m, c) => `Apporte le regard expert de ${s} pour auditer l'impact visuel des équipes, sourcer des matières éco-responsables et former les collaborateurs.`,
          solvesProblem: (p) => `Structure une démarche cohérente et professionnelle pour éliminer les disparités et les défauts d'image liés à "${p}".`,
          supportsMission: (m) => `Assure une élégance durable et alignée avec les engagements RSE de l'entreprise.`,
          features: (s, c) => [
            `Diagnostic terrain de l'état et de l'ergonomie des tenues actuelles`,
            `Cahier de tendances et recommandations d'alignement avec les valeurs de marque`,
            `Sélection rigoureuse de fournisseurs éco-certifiés (GOTS, OEKO-TEX, filières locales)`,
            `Ateliers pratiques d'essayage, d'ajustement morphologique et de soin des textiles`
          ],
          tasks: (s, c) => [
            {
              task_name: `Audit Morphologique & Diagnostic Ergonomique sur le Terrain`,
              deliverable: `Rapport d'audit complet avec matrice des besoins par typologie de poste`,
              format: `Dossier de diagnostic PDF avec photographies et préconisations`,
              estimated_hours: 20,
              trade_rationale: `Observation des gestes professionnels et identification des points de frottement ou d'inconfort.`
            },
            {
              task_name: `Direction Artistique & Charte Vestimentaire Officielle (Dress Code Guide)`,
              deliverable: `Manuel de référence de 40 pages détaillant les règles de style et d'assemblage`,
              format: `Guide de style imprimable et version interactive PDF`,
              estimated_hours: 24,
              trade_rationale: `Établissement du référentiel d'élégance et d'attitude professionnelle pour la marque.`
            },
            {
              task_name: `Étude de Sourcing & Sélection des Filières Éco-Responsables`,
              deliverable: `Annuaire qualifié de fabricants éthiques et comparatif coût / durabilité`,
              format: `Tableau de bord de sourcing Excel et fiches certifications fournisseurs`,
              estimated_hours: 22,
              trade_rationale: `Accompagnement dans le choix des partenaires de confection respectant les critères RSE.`
            },
            {
              task_name: `Masterclass de Présentation & Ateliers d'Essayage Personnalisés`,
              deliverable: `3 sessions d'accompagnement du personnel avec fiches mémo individuelles`,
              format: `Supports pédagogiques de formation et fiches de mensurations d'équipe`,
              estimated_hours: 16,
              trade_rationale: `Sensibilisation et valorisation des collaborateurs dans leur nouvelle tenue.`
            }
          ],
          visualVibe: 'Palette sobre écru et bleu minéral, typographie éditoriale soignée et fiches de diagnostic claires',
          innovationScore: 89,
          feasibilityScore: 98,
          impactScore: 92
        },

        // Opportunity 4: PHYSICAL PRODUCT - Travel Textile Accessories & Nomadic Comfort
        {
          titleTemplate: (s, c) => `Ligne d'Accessoires Textiles & Bagagerie Nomade ${c}`,
          tagline: (s, c) => `Création d'une collection d'accessoires textiles fonctionnels (housses, trousses, plaids, coussins) pour les clients de ${c}`,
          category: 'Accessoires & Textile Nomade',
          classification: 'PHYSICAL PRODUCT',
          skillAngle: (s) => `Exploite le sens des matières et des volumes de ${s} pour concevoir des accessoires textiles raffinés facilitant le quotidien des usagers.`,
          solvesProblem: (p) => `Apporte une valeur ajoutée matérielle tangible et mémorable face aux difficultés de "${p}".`,
          supportsMission: (m) => `Génère de nouvelles opportunités de fidélisation et de revenus dérivés.`,
          features: (s, c) => [
            `Coussins ergonomiques amovibles avec housses lavables antitaches`,
            `Trousses de voyage compartimentées en toile déperlante et renforts cuir`,
            `Plaids compacts en maille douce thermorégulatrice`,
            `Finitions zippées étanches et tirettes personnalisées au logo de ${c}`
          ],
          tasks: (s, c) => [
            {
              task_name: `Design & Étude Morphologique des Accessoires Nomades`,
              deliverable: `Dossier de style de 4 produits avec croquis à l'échelle et nomenclature`,
              format: `Dossier de conception PDF vectoriel et fiches matières`,
              estimated_hours: 18,
              trade_rationale: `Définition des dimensions, poches et systèmes de portage pour un usage nomade pratique.`
            },
            {
              task_name: `Patronage & Découpe des Pièces Textiles et Cuir`,
              deliverable: `Gabarits de découpe industrielle prêts pour série`,
              format: `Fichiers vectoriels DXF et plans de placement des pièces`,
              estimated_hours: 22,
              trade_rationale: `Optimisation du placement des pièces pour minimiser les chutes de tissu.`
            },
            {
              task_name: `Assemblage Atelier des 4 Prototypes d'Accessoires`,
              deliverable: `Set de 4 prototypes finis et fonctionnels testés en conditions réelles`,
              format: `Objets physiques réels avec coutures renforcées et marquages à chaud`,
              estimated_hours: 32,
              trade_rationale: `Montage manuel, pose des garnitures et contrôle qualité des fermetures.`
            },
            {
              task_name: `Cahier des Normes d'Entretien & Tests d'Usure`,
              deliverable: `Rapport de résistance au frottement et guide de lavage pour production`,
              format: `Fiche technique de conformité et protocole d'entretien PDF`,
              estimated_hours: 14,
              trade_rationale: `Validation de la longévité des accessoires soumis à une manipulation fréquente.`
            }
          ],
          visualVibe: 'Matières douces matelassées, finitions zippées cuivre brossé, surpiqûres sellier précises',
          innovationScore: 88,
          feasibilityScore: 97,
          impactScore: 90
        },

        // Opportunity 5: PHYSICAL PRODUCT - Interior Textile Upholstery & Acoustic Wall Paneling
        {
          titleTemplate: (s, c) => `Habillage Textile d'Intérieur & Sellerie sur-Mesure ${c}`,
          tagline: (s, c) => `Conception de tissus d'assise et de revêtements muraux acoustiques antibactériens pour les espaces de ${c}`,
          category: "Design Textile d'Espace & Sellerie",
          classification: 'PHYSICAL PRODUCT',
          skillAngle: (s, p, m, c) => `Développe des motifs de tissage exclusifs et des housses d'assise sur-mesure pour magnifier les espaces d'accueil et véhicules de ${c}.`,
          solvesProblem: (p) => `Met fin à la dégradation et à l'austérité des assises face à "${p}" grâce à des matériaux techniques durables et élégants.`,
          supportsMission: (m) => `Offre une expérience sensorielle premium et valorise le patrimoine matériel de l'entreprise.`,
          features: (s, c) => [
            `Tissage jacquard exclusif intégrant discrètement la trame géométrique de la marque`,
            `Traitements ignifuges, antitaches et hydrofuges certifiés pour usage intensif`,
            `Housses amovibles avec systèmes de fixation rapide pour maintenance simplifiée`,
            `Propriétés d'absorption acoustique améliorant le confort sonore des lieux`
          ],
          tasks: (s, c) => [
            {
              task_name: `Création de l'Armure de Tissage Jacquard & Essais Colorimétriques`,
              deliverable: `Cartes de tissage numériques et nuanciers d'étoffes échantillonnées`,
              format: `Fichiers de tissage industriels et nuanciers physiques`,
              estimated_hours: 26,
              trade_rationale: `Création graphique et technique du motif de tissage exclusif.`
            },
            {
              task_name: `Gabarits de Coupe & Montage sur Mousse Haute Résilience`,
              deliverable: `Patrons complets pour sièges et panneaux d'habillage mural`,
              format: `Gabarits industriels CAD et prototype monté sur siège témoin`,
              estimated_hours: 24,
              trade_rationale: `Ajustement millimétrique garantissant une tension irréprochable sans plis.`
            },
            {
              task_name: `Confection & Pose du Lot Témoin d'Habillage Textile`,
              deliverable: `Ensemble de 8 housses complètes et 4 panneaux acoustiques installés`,
              format: `Livrables physiques montés et validés in situ`,
              estimated_hours: 38,
              trade_rationale: `Confection atelier soignée avec coutures invisibles et renforts d'angles.`
            },
            {
              task_name: `Dossier de Certification Technique & Tests Martindale`,
              deliverable: `Rapport de résistance au feu (norme M1/FAR25) et à l'abrasion (>50k tours)`,
              format: `Certificat technique de conformité et fiches de sécurité`,
              estimated_hours: 15,
              trade_rationale: `Garantie de conformité réglementaire pour les espaces recevant du public.`
            }
          ],
          visualVibe: 'Trame textile dense bleu nuit et touches cuivrées, velours ras et tissage géométrique structuré',
          innovationScore: 92,
          feasibilityScore: 93,
          impactScore: 94
        },

        // Opportunity 6: TECH PRODUCT - Connected Smart Garment & Embedded Telemetry Wearable
        {
          titleTemplate: (s, c) => `Vêtement Connecté & Intégration Textile Intelligente ${c}`,
          tagline: (s, c) => `Intégration discrète de capteurs biométriques et d'éléments lumineux de sécurité dans les tenues de ${c}`,
          category: 'Smart Textiles & Vêtements Connectés',
          classification: 'TECH PRODUCT',
          skillAngle: (s, p) => `Associe l'ingénierie textile de ${s} et l'intégration de fibres conductrices pour concevoir des vêtements intelligents et sécurisants.`,
          solvesProblem: (p) => `Renforce la sécurité opérationnelle et la traçabilité face à "${p}" sans alourdir le porteur.`,
          supportsMission: (m) => `Crée une vitrine technologique d'avant-garde renforçant l'attractivité de l'entreprise.`,
          features: (s, c) => [
            `Passages de câbles et poches souples thermocollées pour modules électroniques`,
            `Bandes réfléchissantes électroluminescentes activables en basse luminosité`,
            `Zones de respirabilité dynamique s'adaptant à la température corporelle`,
            `Matériaux lavables en machine avec connecteurs étanches amovibles`
          ],
          tasks: (s, c) => [
            {
              task_name: `Schéma d'Implantation des Connectiques Souples & Fibres Conductrices`,
              deliverable: `Plan de câblage textile et intégration des boîtiers capteurs miniatures`,
              format: `Plans techniques vectoriels et fiches d'isolation diélectrique`,
              estimated_hours: 24,
              trade_rationale: `Intégration invisible de l'électronique sans rigidifier le vêtement.`
            },
            {
              task_name: `Patronage Technique avec Logements Thermocollés Étanches`,
              deliverable: `Patrons DXF intégrant les découpes laser pour composants connectés`,
              format: `Fichiers de découpe laser et tech pack d'étanchéité`,
              estimated_hours: 22,
              trade_rationale: `Conception de logements protecteurs contre la pluie et la sueur.`
            },
            {
              task_name: `Confection du Prototype Connecté & Tests de Lavabilité`,
              deliverable: `2 vestes intelligentes complètes opérationnelles testées après 20 cycles de lavage`,
              format: `Prototypes vestimentaires physiques équipés de connecteurs IP67`,
              estimated_hours: 36,
              trade_rationale: `Assemblage textile hybride et validation de la durabilité mécanique.`
            },
            {
              task_name: `Guide d'Utilisation & Protocole de Maintenance Électro-Textile`,
              deliverable: `Guide illustré pour la recharge, le lavage et le diagnostic des tenues`,
              format: `Manuel utilisateur PDF et fiches de diagnostic rapide`,
              estimated_hours: 14,
              trade_rationale: `Transmission des bonnes pratiques pour maximiser la durée de vie du matériel.`
            }
          ],
          visualVibe: 'Tissus techniques noirs mats, liserés lumineux cyan subtils, connecteurs souples magnétiques',
          innovationScore: 96,
          feasibilityScore: 89,
          impactScore: 95
        },

        // Opportunity 7: SPECIALIZED SERVICE - Capsule Merchandising & Sustainable Brand Strategy
        {
          titleTemplate: (s, c) => `Direction Artistique & Capsule Merchandising Éthique ${c}`,
          tagline: (s, c) => `Création d'une collection capsule de prêt-à-porter (t-shirts premium, vestes, casquettes) valorisant l'ADN de ${c}`,
          category: 'Direction Artistique & Prêt-à-Porter',
          classification: 'SPECIALIZED SERVICE',
          skillAngle: (s, p, m, c) => `Conçoit une ligne streetwear et lifestyle élégante permettant aux ambassadeurs et clients de porter fièrement les valeurs de ${c}.`,
          solvesProblem: (p) => `Transforme un déficit d'adhésion en un véritable sentiment d'appartenance communautaire face à "${p}".`,
          supportsMission: (m) => `Accroît la visibilité spontanée de la marque dans l'espace public urbain.`,
          features: (s, c) => [
            `Sérigraphies et broderies artistiques réinterprétant l'histoire et les symboles de ${c}`,
            `Matières 100% biologiques ou recyclées au toucher soyeux et résistant`,
            `Packagings textiles réutilisables (tote bags en toile écrue)`,
            `Étiquettes tissées collector numérotées valorisant le caractère exclusif`
          ],
          tasks: (s, c) => [
            {
              task_name: `Direction Créative & Création des Motifs Graphiques Textiles`,
              deliverable: `Pack de 8 visuels artistiques vectoriels adaptés à la sérigraphie et broderie`,
              format: `Fichiers sources vectoriels Illustrator (AI/EPS) et séparations de couleurs`,
              estimated_hours: 22,
              trade_rationale: `Création graphique adaptée aux contraintes techniques de l'impression sur étoffe.`
            },
            {
              task_name: `Sélection des Coupes, Grammages & Échantillonnage Matières`,
              deliverable: `Cahier des charges matière (coton peigné 240g/m², molleton gratté 350g/m²)`,
              format: `Dossier de spécifications matières et nuanciers certifiés`,
              estimated_hours: 16,
              trade_rationale: `Choix des bases textiles pour un toucher luxueux et une tenue irréprochable.`
            },
            {
              task_name: `Supervision de la Fabrication des Séries Témoins & Contrôle Qualité`,
              deliverable: `Validation du tirage d'essai de 15 pièces complètes avec BAT signé`,
              format: `Rapport de contrôle qualité et prototypes d'approbation d'atelier`,
              estimated_hours: 28,
              trade_rationale: `Contrôle minutieux du rendu des teintes, de la tenue au lavage et des finitions.`
            },
            {
              task_name: `Packaging Textile Éco-Conçu & Étiquetage de Marque`,
              deliverable: `Design complet des étiquettes tissées, hangtags cartonnés et tote bags`,
              format: `Dielines de packaging vectorielles prêtes pour impression écologique`,
              estimated_hours: 15,
              trade_rationale: `Sublimation de l'expérience de déballage et affirmation des valeurs durables.`
            }
          ],
          visualVibe: 'Graphismes minimalistes percutants, coton peigné texturé, typographie contemporaine et finitions dorées discrètes',
          innovationScore: 90,
          feasibilityScore: 96,
          impactScore: 91
        }
      ];
    }

    // 2. MUSIC & AUDIO INDUSTRY (Beatmaker, Producer, Sound Designer, Composer, Sound Engineer, etc.)
    if (
      catId === 'cat_music_audio' ||
      sLower.includes('beat') ||
      sLower.includes('music') ||
      sLower.includes('son') ||
      sLower.includes('audio') ||
      sLower.includes('sound') ||
      sLower.includes('composit') ||
      sLower.includes('mix') ||
      sLower.includes('mastering') ||
      sLower.includes('acoustic') ||
      sLower.includes('singer') ||
      sLower.includes('vocal')
    ) {
      return [
        // Opportunity 1: TECH PRODUCT - UI Sound Design & Interactive Haptic Audio System
        {
          titleTemplate: (s, c) => `Système de Sound Design Interactif & Identité Sonore UI ${c}`,
          tagline: (s, c) => `Création de l'architecture sonore pour les micro-interactions, alertes et confirmations de paiement de l'application ${c}`,
          category: 'UI/UX Sound Design & Audio Mnémonique',
          classification: 'TECH PRODUCT',
          skillAngle: (s, p, m, c) => `Conçoit l'expérience auditive et haptique de ${c} pour procurer un sentiment immédiat de fluidité et de sécurité lors des transactions.`,
          solvesProblem: (p, c) => `Atténue l'incertitude liée à "${p}" en apportant un feedback sonore gratifiant et rassurant lors de chaque action critique.`,
          supportsMission: (m, c) => `Élève le standard ergonomique de ${c} au niveau des meilleures applications mondiales.`,
          features: (s, c) => [
            `Audio-logo mnémonique distinctif de 2.5 secondes à l'ouverture de l'application`,
            `Palette de 20 sons de micro-interactions (validation de transaction, scan QR, notifications)`,
            `Algorithme de compression psycho-acoustique pour des fichiers ultra-légers (< 30 Ko)`,
            `Compatibilité totale avec les moteurs de synthèse audio iOS et Android`
          ],
          tasks: (s, c) => [
            {
              task_name: `Synthèse de l'Audio-Logo Mnémonique de Marque`,
              deliverable: `Signature audio de 2.5s déclinée en versions lumineuse, feutrée et courte`,
              format: `Fichiers Master Lossless WAV 24-bit/96kHz + versions MP3/OGG optimisées`,
              estimated_hours: 18,
              trade_rationale: `Composition du motif mélodique identifiant instantanément la marque dès la première écoute.`
            },
            {
              task_name: `Création de la Banque d'Effets Sonores UI & Validations Métier`,
              deliverable: `Pack structuré de 20 effets sonores UI (succès, échec, scan, chargement, clic)`,
              format: `Stems audio masterisés individuels et documentation d'intégration sonore`,
              estimated_hours: 24,
              trade_rationale: `Design sonore calibré pour apporter clarté ergonomique et réconfort psychologique.`
            },
            {
              task_name: `Normalisation Acoustique aux Normes Numériques & DSP Mobile`,
              deliverable: `Profils de compression et égalisation adaptés aux petits haut-parleurs de smartphone`,
              format: `Presets DSP et fichiers audio normalisés à -14 LUFS intégrables directement`,
              estimated_hours: 16,
              trade_rationale: `Garantie d'une écoute cristalline sans saturation ni distorsion sur tous les modèles de téléphones.`
            },
            {
              task_name: `Guide d'Intégration Sonore & Charte Audio UI`,
              deliverable: `Document de spécifications techniques pour les développeurs mobiles`,
              format: `Guide PDF interactif avec liens d'écoute et cartographie des événements déclencheurs`,
              estimated_hours: 14,
              trade_rationale: `Documentation exhaustive reliant chaque action utilisateur au fichier audio correspondant.`
            }
          ],
          visualVibe: 'Ondes lumineuses bleu électrique et néon ambre, spectrogrammes précis et graphismes audio épurés',
          innovationScore: 94,
          feasibilityScore: 95,
          impactScore: 92
        },

        // Opportunity 2: SPECIALIZED SERVICE - Advertising Jingle & Broadcast Campaign Audio
        {
          titleTemplate: (s, c) => `Suite Publicitaire Audio, Jingles & Campagne Radio/TV ${c}`,
          tagline: (s, c) => `Composition et production de jingles publicitaires rythmés et percutants pour propulser la notoriété de ${c}`,
          category: 'Publicité Audio & Jingles Médias',
          classification: 'SPECIALIZED SERVICE',
          skillAngle: (s, p) => `Mobilise l'art de la composition et du beatmaking de ${s} pour composer des thèmes accrocheurs et mémorables diffusés en radio, télévision et réseaux sociaux.`,
          solvesProblem: (p, c) => `Surmonte "${p}" en captant instantanément l'attention du public grâce à des rythmes entraînants et des refrains publicitaires qui incitent à l'action.`,
          supportsMission: (m, c) => `Ancre la marque ${c} dans la culture populaire locale et régionale.`,
          features: (s, c) => [
            `Composition de 3 formats de jingles radio/TV (15s, 30s, 60s) rythmés et dynamiques`,
            `Intégration d'instruments modernes et de sonorités régionales entraînantes`,
            `Enregistrement de voix off professionnelles et refrains chantés accrocheurs`,
            `Mixage et mastering broadcast conformes aux normes EBU R128 (-23 LUFS)`
          ],
          tasks: (s, c) => [
            {
              task_name: `Composition & Arrangement du Thème Musical Principal`,
              deliverable: `Pack Master Jingle 30s + 15s Radio/TV/Social en WAV 24-bit/48kHz`,
              format: `Fichiers Audio Stems & Master Broadcast Stéréo`,
              estimated_hours: 24,
              trade_rationale: `Création musicale originale de ${s} calibrée pour susciter une mémorisation immédiate.`
            },
            {
              task_name: `Direction de Voix & Enregistrement Studio des Toplines`,
              deliverable: `Pistes vocales studio enregistrées, calées au tempo et mixées`,
              format: `Pistes WAV Vocal Stems traitées avec compression et égalisation broadcast`,
              estimated_hours: 18,
              trade_rationale: `Enregistrement des accroches publicitaires avec diction percutante et mélodie entraînante.`
            },
            {
              task_name: `Mixage Multicanal & Mastering Broadcast Tous Médias`,
              deliverable: `Stems séparés (Batterie/Bass/Synthés/Voix) et versions instrumentales`,
              format: `Package Audio ZIP avec versions calibrées pour Radio, TV, YouTube et TikTok`,
              estimated_hours: 16,
              trade_rationale: `Finalisation acoustique assurant un impact percutant sur autoradios et téléviseurs.`
            },
            {
              task_name: `Cession des Droits d'Exploitation & Dépôt SACEM/BGD`,
              deliverable: `Dossier complet de synchronisation musicale et licences d'exploitation`,
              format: `Contrats de cession de droits PDF et fiches de métadonnées ISRC/ISWC`,
              estimated_hours: 12,
              trade_rationale: `Sécurisation juridique totale des diffusions publicitaires pour l'entreprise.`
            }
          ],
          visualVibe: 'Platine vinyle moderne, teintes cobalt et or éclatant, ondes sonores synchronisées',
          innovationScore: 91,
          feasibilityScore: 97,
          impactScore: 96
        },

        // Opportunity 3: PHYSICAL PRODUCT - Collector Vinyl Edition & Bespoke Sound Hardware
        {
          titleTemplate: (s, c) => `Édition Vinyle Collector & Bande Sonore Monumentale ${c}`,
          tagline: (s, c) => `Production d'un double album vinyle audiophile célébrant l'histoire et les réussites de ${c}`,
          category: 'Édition Vinyle & Phonographie Physique',
          classification: 'PHYSICAL PRODUCT',
          skillAngle: (s) => `Exploite la maîtrise analogique et acoustique de ${s} pour composer, mixer et graver une œuvre musicale physique d'exception.`,
          solvesProblem: (p) => `Délivre un objet d'art physique prestigieux et durable pour restaurer une relation de confiance et de fierté face à "${p}".`,
          supportsMission: (m) => `Offre un cadeau institutionnel de prestige aux grands partenaires et investisseurs.`,
          features: (s, c) => [
            `Double vinyle 180 grammes haute fidélité avec gravure DMM (Direct Metal Mastering)`,
            `Pochette gatefold luxueuse avec vernis sélectif et livret photo de 24 pages`,
            `Mastering analogique spécifique pour restitution chaleureuse sans distorsion`,
            `Série limitée et numérotée avec certificat d'authenticité`
          ],
          tasks: (s, c) => [
            {
              task_name: `Composition & Production des 8 Morceaux de l'Album Concept`,
              deliverable: `Master multipistes 8 titres originaux en résolution studio WAV 24-bit/96kHz`,
              format: `Sessions multipistes ProTools / Ableton et exports stéréo non compressés`,
              estimated_hours: 42,
              trade_rationale: `Création de l'univers musical complet incarnant l'épopée et les valeurs de l'entreprise.`
            },
            {
              task_name: `Mastering Analogique Spécifique pour Gravure Vinyle (RIAA Curve)`,
              deliverable: `Fichiers master DDP et bandes prêtes pour usine de pressage vinyle`,
              format: `Fichiers Master 24-bit haute dynamique avec contrôle de phase strict`,
              estimated_hours: 20,
              trade_rationale: `Traitement acoustique évitant les sauts d'aiguille et optimisant la dynamique dans les sillons.`
            },
            {
              task_name: `Suivi du Pressage du Test Pressing (TP) & Contrôle Acoustique`,
              deliverable: `Rapport d'écoute critique du premier pressage physique et validation BAT`,
              format: `Disque vinyle témoin physique homologué et rapport d'analyse de bruit de fond`,
              estimated_hours: 18,
              trade_rationale: `Validation de la fidélité de reproduction sonore avant lancement de la série.`
            },
            {
              task_name: `Design Acoustique & Liner Notes du Livret d'Accompagnement`,
              deliverable: `Textes d'analyse musicale et fiches d'instrumentation pour le livret`,
              format: `Document éditorial PDF prêt pour mise en page imprimeur`,
              estimated_hours: 14,
              trade_rationale: `Médiation culturelle et mise en valeur du processus créatif pour les auditeurs.`
            }
          ],
          visualVibe: 'Sillons noirs brillants, reflets dorés, typographie sérif haut de gamme et packaging luxueux',
          innovationScore: 92,
          feasibilityScore: 91,
          impactScore: 93
        },

        // Opportunity 4: SPECIALIZED SERVICE - Spatial Acoustic Curation & Ambient Soundscapes
        {
          titleTemplate: (s, c) => `Habillage Acoustique Spatialisé & Curation d'Ambiance ${c}`,
          tagline: (s, c) => `Design sonore des espaces d'attente, halls d'accueil et véhicules de ${c} pour apaiser et immerger les usagers`,
          category: 'Acoustique Spatiale & Curation',
          classification: 'SPECIALIZED SERVICE',
          skillAngle: (s) => `Utilise la science du sound design et de l'acoustique environnementale de ${s} pour concevoir des ambiances sonores relaxantes et valorisantes.`,
          solvesProblem: (p) => `Réduit le stress et l'agacement causés par les temps d'attente face à "${p}" en créant une bulle de sérénité auditive.`,
          supportsMission: (m) => `Améliore drastiquement la satisfaction et le bien-être perçu par les clients.`,
          features: (s, c) => [
            `Flux musicaux exclusifs et boucles sonores génératives sans sensation de répétition`,
            `Masquage acoustique des bruits de moteurs et de circulation urbaine`,
            `Système d'annonces vocales scénarisées avec lit musical harmonieux`,
            `Programmation automatisée s'adaptant aux plages horaires (aube, journée, nuit)`
          ],
          tasks: (s, c) => [
            {
              task_name: `Audit Acoustique des Espaces & Diagnostic des Résonances`,
              deliverable: `Cartographie acoustique avec mesure du temps de réverbération (RT60)`,
              format: `Rapport technique PDF avec recommandations de diffusion spatiale`,
              estimated_hours: 18,
              trade_rationale: `Identification des fréquences agressives et positionnement optimal des haut-parleurs.`
            },
            {
              task_name: `Composition de la Suite Sonore d'Ambiance Relaxante (4 heures)`,
              deliverable: `Banque de 4 heures de musique d'ambiance masterisée en boucle invisible`,
              format: `Fichiers audio haute résolution FLAC/WAV sans compression agressive`,
              estimated_hours: 32,
              trade_rationale: `Création de textures sonores apaisantes réduisant la fatigue cognitive des passagers.`
            },
            {
              task_name: `Production des Annonces Vocales Intelligibles & Habillées`,
              deliverable: `Pack de 16 annonces de sécurité et d'accueil enregistrées avec habillage musical`,
              format: `Fichiers audio WAV indexés prêts pour les systèmes de diffusion embarqués`,
              estimated_hours: 16,
              trade_rationale: `Mixage voix-musique garantissant une compréhension parfaite même dans le brouhaha.`
            },
            {
              task_name: `Paramétrage du Système de Diffusion Automatisé & Formation`,
              deliverable: `Configuration des playlists dynamiques et guide pour le personnel de bord`,
              format: `Guide d'exploitation PDF et presets logiciels de diffusion`,
              estimated_hours: 14,
              trade_rationale: `Autonomie totale des équipes opérationnelles dans la gestion de l'ambiance sonore.`
            }
          ],
          visualVibe: 'Spectres ambrés et bleu nuit, ondes panoramiques douces, atmosphère feutrée et reposante',
          innovationScore: 89,
          feasibilityScore: 96,
          impactScore: 91
        },

        // Opportunity 5: TECH PRODUCT - Spatial Audio Engine & Interactive Podcast Audio
        {
          titleTemplate: (s, c) => `Moteur Audio Immersif & Guide Sonore Géolocalisé ${c}`,
          tagline: (s, c) => `Expérience audio spatiale binaurale et récits interactifs diffusés via smartphone durant les parcours de ${c}`,
          category: 'Audio Spatial & Médias Interactifs',
          classification: 'TECH PRODUCT',
          skillAngle: (s) => `Combine le sound design immersif et la spatialisation 3D binaurale de ${s} pour transformer chaque trajet en aventure narrative.`,
          solvesProblem: (p) => `Comble les temps morts et enrichit l'expérience utilisateur pour résoudre le déficit d'engagement lié à "${p}".`,
          supportsMission: (m) => `Favorise la découverte culturelle et dynamise l'écosystème territorial desservi.`,
          features: (s, c) => [
            `Audio binaural 3D donnant l'impression que les sons se déplacent autour de l'auditeur`,
            `Déclenchement automatique des épisodes audio selon la géolocalisation GPS`,
            `Bande originale cinématique intégrant des voix d'acteurs et des bruitages réels`,
            `Mode hors-ligne optimisé pour un streaming sans consommation de données mobiles`
          ],
          tasks: (s, c) => [
            {
              task_name: `Scénarisation Sonore & Composition des Thèmes Musicaux Narratifs`,
              deliverable: `Suite de 8 thèmes musicaux originaux et ambiances cinématiques`,
              format: `Sessions audio multipistes et stems WAV 24-bit/48kHz`,
              estimated_hours: 28,
              trade_rationale: `Création musicale soutenant la dramaturgie et l'immersion narrative de l'usager.`
            },
            {
              task_name: `Enregistrement des Bruitages Réels (Foley) & Effets Sonores Immersion`,
              deliverable: `Banque de 60 bruitages authentiques captés sur le terrain (sons de nature, moteurs, ambiances)`,
              format: `Fichiers audio haute résolution avec métadonnées Soundminer`,
              estimated_hours: 22,
              trade_rationale: `Captation audio réaliste ancrant le récit dans le monde tangible.`
            },
            {
              task_name: `Spatialisation Binaurale 3D & Mixage Ambisonique`,
              deliverable: `Mix final 3D spatialisé calibré pour une écoute au casque standard`,
              format: `Fichiers stéréo binauraux et fichiers Dolby Atmos / Ambisonics format B`,
              estimated_hours: 24,
              trade_rationale: `Traitement psycho-acoustique créant un relief sonore tridimensionnel saisissant.`
            },
            {
              task_name: `Intégration du Lecteur Audio Géolocalisé & Fiches Métadonnées`,
              deliverable: `Module logiciel prêt pour intégration dans l'application mobile de ${c}`,
              format: `Archive ZIP contenant les assets audio légers et le fichier JSON de mapping GPS`,
              estimated_hours: 16,
              trade_rationale: `Liaison technique entre coordonnées géographiques et déclencheurs audio.`
            }
          ],
          visualVibe: 'Casque audio haute fidélité, ondes 3D enveloppantes, cartographie interactive stylisée',
          innovationScore: 96,
          feasibilityScore: 92,
          impactScore: 94
        },

        // Opportunity 6: PHYSICAL PRODUCT - Custom Audio Signature Box & Tangible Sound Beacon
        {
          titleTemplate: (s, c) => `Boîtier Sonore Tactile & Borne d'Accueil Acoustique ${c}`,
          tagline: (s, c) => `Fabrication d'un module physique autonome diffusant la signature sonore et guidant les usagers dans les gares et agences de ${c}`,
          category: 'Design d’Objet Sonore & Signalétique Audio',
          classification: 'PHYSICAL PRODUCT',
          skillAngle: (s) => `Conçoit l'architecture sonore et le calibrage acoustique d'un objet physique diffusant des signaux audio clairs pour tous les usagers.`,
          solvesProblem: (p) => `Rend les espaces accessibles aux malvoyants et fluidifie le flux des clients face à "${p}".`,
          supportsMission: (m, c) => `Affirme l'engagement inclusif et l'innovation technologique de ${c}.`,
          features: (s, c) => [
            `Module haut-parleur directionnel concentrant le son dans une zone précise sans polluer l'espace`,
            `Capteur de présence sans contact déclenchant des indications bienveillantes`,
            `Boîtier en aluminium brossé et bois noble gravé au logo de la marque`,
            `Alimentation autonome basse consommation avec batterie longue durée`
          ],
          tasks: (s, c) => [
            {
              task_name: `Conception des Signaux Audio d'Orientation & Accessibilité`,
              deliverable: `Pack de 10 signaux acoustiques directionnels et vocaux clairs`,
              format: `Fichiers audio WAV 24-bit optimisés pour transducteurs acoustiques`,
              estimated_hours: 20,
              trade_rationale: `Design de sons reconnaissables même pour les personnes malentendantes ou malvoyantes.`
            },
            {
              task_name: `Calibrage Acoustique de la Chambre de Résonance du Boîtier`,
              deliverable: `Schéma technique de modélisation de la caisse de résonance et filtres DSP`,
              format: `Courbes de réponse en fréquence et dossier technique de filtrage`,
              estimated_hours: 22,
              trade_rationale: `Optimisation de la clarté vocale dans un encombrement physique minimal.`
            },
            {
              task_name: `Fabrication & Assemblage du Prototype de Boîtier Sonore`,
              deliverable: `2 bornes sonores physiques complètes fonctionnelles et testées`,
              format: `Modules matériels physiques avec carte audio intégrée et haut-parleur directionnel`,
              estimated_hours: 34,
              trade_rationale: `Intégration des composants acoustiques dans le boîtier physique protecteur.`
            },
            {
              task_name: `Protocole d'Installation & Guide de Maintenance Acoustique`,
              deliverable: `Guide de positionnement dans l'espace pour une directivité sonore optimale`,
              format: `Manuel d'implantation PDF avec plans d'ondes sonores`,
              estimated_hours: 14,
              trade_rationale: `Assurance d'une efficacité maximale sans nuisance pour le voisinage.`
            }
          ],
          visualVibe: 'Aluminium brossé élégant, grilles de haut-parleur en cuivre micro-perforé, voyants LED doux',
          innovationScore: 93,
          feasibilityScore: 94,
          impactScore: 93
        },

        // Opportunity 7: SPECIALIZED SERVICE - Corporate Anthem & Brand Symphonic Direction
        {
          titleTemplate: (s, c) => `Hymne Institutionnel & Grande Identité Symphonique ${c}`,
          tagline: (s, c) => `Composition d'une œuvre musicale prestigieuse célébrant le leadership et l'esprit pionnier de ${c}`,
          category: 'Grande Composition & Identité Institutionnelle',
          classification: 'SPECIALIZED SERVICE',
          skillAngle: (s, p, m, c) => `Compose une œuvre orchestrale et moderne célébrant le leadership et l'esprit pionnier de ${c}.`,
          solvesProblem: (p) => `Établit une crédibilité institutionnelle forte face aux défis de "${p}".`,
          supportsMission: (m) => `Propose une image de marque prestigieuse et pérenne lors des grands rassemblements et événements officiels.`,
          features: (s, c) => [
            `Thème musical orchestral de 3 minutes décliné en version longue et versions protocolaires`,
            `Versions courtes pour conférences de presse, conventions annuelles et vœux d'entreprise`,
            `Partition complète d'orchestre et arrangements pour musiciens live`,
            `Enregistrement avec instruments traditionnels et orchestre à cordes`
          ],
          tasks: (s, c) => [
            {
              task_name: `Composition & Écriture de la Partition d'Orchestre`,
              deliverable: `Partition complète pour orchestre (cordes, cuivres, percussions, chœur)`,
              format: `Partitions gravées Sibelius / Dorico en PDF + maquette MIDI orchestrée`,
              estimated_hours: 32,
              trade_rationale: `Architecture harmonique et mélodique conférant un souffle puissant et solennel à la marque.`
            },
            {
              task_name: `Direction de Session d'Enregistrement Studio & Prise de Son`,
              deliverable: `Enregistrement des musiciens live en multipistes haute définition 96kHz`,
              format: `Sessions multipistes brutes éditées et synchronisées au clic`,
              estimated_hours: 24,
              trade_rationale: `Captation acoustique vivante restituant toute l'émotion et la dynamique de l'ensemble instrumental.`
            },
            {
              task_name: `Mixage Symphonique Stéréo & Surround 5.1`,
              deliverable: `Master orchestral complet en WAV 24-bit/96kHz + versions cérémonies`,
              format: `Master stéréo broadcast et stems séparés d'orchestre`,
              estimated_hours: 20,
              trade_rationale: `Équilibrage des pupitres et placement dans l'espace sonore pour une ampleur maximale.`
            },
            {
              task_name: `Guide de Protocole Musical & Déclinaisons Événementielles`,
              deliverable: `Manuel d'usage pour les régies événementielles (timings d'entrée, montées sur scène)`,
              format: `Guide d'exploitation scénique PDF avec clé USB master sécurisée`,
              estimated_hours: 14,
              trade_rationale: `Standardisation de l'utilisation de l'hymne pour tous les événements officiels de la marque.`
            }
          ],
          visualVibe: 'Partitions dorées élégantes, bleu royal institutionnel et typographie sérif haut de gamme',
          innovationScore: 91,
          feasibilityScore: 90,
          impactScore: 92
        }
      ];
    }

    // 3. GRAPHIC ARTS, ILLUSTRATION, BRAND & VISUAL STRATEGY
    if (
      catId === 'cat_graphic_illustration' ||
      catId === 'cat_advertising_brand' ||
      sLower.includes('graphic') ||
      sLower.includes('design') ||
      sLower.includes('illustrat') ||
      sLower.includes('brand') ||
      sLower.includes('logo') ||
      sLower.includes('motion') ||
      sLower.includes('typograph') ||
      sLower.includes('ui') ||
      sLower.includes('ux') ||
      sLower.includes('art direct')
    ) {
      return [
        // Opportunity 1: TECH PRODUCT - Digital Design System & UI/UX Component Library
        {
          titleTemplate: (s, c) => `Système de Design Numérique & Bibliothèque de Composants UI ${c}`,
          tagline: (s, c) => `Conception d'un Design System complet sur Figma avec tokens et composants réutilisables pour les plateformes de ${c}`,
          category: 'Design System & UI/UX Numérique',
          classification: 'TECH PRODUCT',
          skillAngle: (s, p, m, c) => `Déploie l'expertise graphique de ${s} pour structurer une interface utilisateur cohérente, accessible et intuitive.`,
          solvesProblem: (p) => `Élimine la confusion et les erreurs de saisie liées à "${p}" grâce à une ergonomie visuelle sans friction.`,
          supportsMission: (m) => `Accélère le développement produit et garantit une expérience utilisateur irréprochable.`,
          features: (s, c) => [
            `Bibliothèque de 60+ composants interactifs conformes aux normes WCAG AA`,
            `Système de design tokens (couleurs, typographies, espacements, ombres)`,
            `Prototypes interactifs haute fidélité pour parcours d'achat et gestion de compte`,
            `Exportation automatisée des variables de style pour les développeurs front-end`
          ],
          tasks: (s, c) => [
            {
              task_name: `Architecture Visuelle, Grille & Fondations Typographiques`,
              deliverable: `Fichier Figma master avec styles typographiques, palette accessible et grille fluide`,
              format: `Fichier source Figma (.fig) avec variables globales et tokens organisés`,
              estimated_hours: 20,
              trade_rationale: `Structuration des bases visuelles indispensables à la cohérence de toute l'application.`
            },
            {
              task_name: `Design des Composants Interactifs & États UI (Hover, Active, Error)`,
              deliverable: `Pack de 60 composants UI documentés avec auto-layout et variants Figma`,
              format: `Composants vectoriels Figma modulaires prêts pour intégration`,
              estimated_hours: 28,
              trade_rationale: `Création de boutons, formulaires, cartes et modales réutilisables à l'infini.`
            },
            {
              task_name: `Prototypage Haute Fidélité des Parcours Critiques`,
              deliverable: `Prototype cliquable complet simulant l'expérience utilisateur réelle`,
              format: `Lien de prototype Figma interactif testé auprès d'un panel d'utilisateurs`,
              estimated_hours: 22,
              trade_rationale: `Validation ergonomique avant développement pour éviter les allers-retours coûteux.`
            },
            {
              task_name: `Documentation de Handoff & Spécifications Développeurs`,
              deliverable: `Guide d'implémentation technique avec tokens JSON et fiches d'accessibilité`,
              format: `Documentation interactive Storybook / Zeroheight et fichier tokens.json`,
              estimated_hours: 16,
              trade_rationale: `Transmission fluide aux équipes de développement assurant un respect fidèle de la maquette.`
            }
          ],
          visualVibe: 'Grille modulaire ultra-nette, bleu cobalt et blanc éclatant, contrastes précis et typographie géométrique',
          innovationScore: 93,
          feasibilityScore: 96,
          impactScore: 95
        },

        // Opportunity 2: PHYSICAL PRODUCT - Monumental Signage, Fleet Livery & Spatial Graphics
        {
          titleTemplate: (s, c) => `Système de Signalétique Spatiale & Habillage de Flotte ${c}`,
          tagline: (s, c) => `Conception graphique grand format des agences, gares et marquages de véhicules pour ${c}`,
          category: 'Signalétique Environnementale & Habillage Physique',
          classification: 'PHYSICAL PRODUCT',
          skillAngle: (s) => `Utilise la rigueur typographique et la maîtrise de l'échelle de ${s} pour concevoir une signalétique physique claire et imposante.`,
          solvesProblem: (p) => `Oriente instantanément les foules et élimine les goulots d'attente face à "${p}".`,
          supportsMission: (m) => `Transforme chaque agence et véhicule en ambassadeur spectaculaire de la marque dans la ville.`,
          features: (s, c) => [
            `Pictogrammes universels à haute lisibilité pour guichets, embarquements et sorties`,
            `Gabarits de covering total et partiel pour la flotte de bus et camionnettes`,
            `Enseignes lumineuses extérieures et totems directionnels rétroéclairés`,
            `Plans de pose cotés au millimètre conformes aux normes de sécurité ERP`
          ],
          tasks: (s, c) => [
            {
              task_name: `Création du Système Pictographique & Signalétique Grand Format`,
              deliverable: `Set de 35 pictogrammes vectoriels originaux et gabarits de panneaux d'orientation`,
              format: `Fichiers vectoriels Adobe Illustrator (.AI / .EPS) 300 DPI à l'échelle`,
              estimated_hours: 22,
              trade_rationale: `Création d'un langage visuel universel guidant les voyageurs sans ambiguïté.`
            },
            {
              task_name: `Plans de Covering Vectoriels & Habillage de la Flotte de Véhicules`,
              deliverable: `Gabarits de pose à l'échelle 1:1 pour les flancs, faces avant et arrière des bus`,
              format: `Fichiers d'impression haute définition CMJN avec repères de découpe vinyle`,
              estimated_hours: 26,
              trade_rationale: `Adaptation du design aux courbes et ouvertures des carrosseries pour un impact visuel maximal.`
            },
            {
              task_name: `Dossier Technique d'Exécution & Choix des Matériaux de Signalétique`,
              deliverable: `Cahier des charges pour fabricants (aluminium brossé, plexiglas diffusant, vinyle 3M)`,
              format: `Dossier de fabrication PDF coté avec nuanciers RAL et Pantone certifiés`,
              estimated_hours: 18,
              trade_rationale: `Sélection des matériaux résistants aux UV, aux intempéries et au vandalisme.`
            },
            {
              task_name: `Supervision de Pose & Validation du Site Témoin Homologué`,
              deliverable: `Rapport de conformité de la première agence équipée avec photos et PV de réception`,
              format: `Dossier de recette technique PDF signé`,
              estimated_hours: 16,
              trade_rationale: `Contrôle de la bonne exécution de la pose avant déploiement sur l'ensemble du réseau.`
            }
          ],
          visualVibe: 'Graphismes monumentaux contrastés, typographie bold à forte visibilité, vinyles ultra-brillants',
          innovationScore: 90,
          feasibilityScore: 97,
          impactScore: 94
        },

        // Opportunity 3: SPECIALIZED SERVICE - Master Brand Identity Bible & Creative Strategy
        {
          titleTemplate: (s, c) => `Charte Graphique Magistrale & Stratégie d'Identité de Marque ${c}`,
          tagline: (s, c) => `Création du logotype vectoriel, de la palette chromatique et de la Bible de marque complète pour ${c}`,
          category: 'Identité de Marque & Direction Artistique',
          classification: 'SPECIALIZED SERVICE',
          skillAngle: (s, p, m, c) => `Déploie toute la puissance conceptuelle de ${s} pour forger une identité visuelle pérenne, prestigieuse et inoubliable.`,
          solvesProblem: (p) => `Apporte une clarté et une autorité visuelle immédiates pour dissiper les doutes liés à "${p}".`,
          supportsMission: (m) => `Positionne l'entreprise comme le champion incontesté de son secteur d'activité.`,
          features: (s, c) => [
            `Logotype principal, monogramme et déclinaisons horizontales/verticales/icône d'application`,
            `Système chromatique hiérarchisé avec équivalences Pantone, CMJN, RVB et HEX`,
            `Brand Bible de 80 pages documentant les règles d'utilisation et interdits visuels`,
            `Pack complet de papeterie d'entreprise, cartes de visite et gabarits de présentation`
          ],
          tasks: (s, c) => [
            {
              task_name: `Recherche Conceptuelle, Esquisses & Création du Logotype Vectoriel`,
              deliverable: `Logotype décliné en 6 configurations vectorielles avec grilles de construction géométrique`,
              format: `Fichiers vectoriels maîtres (.AI, .EPS, .SVG, .PDF) et exports PNG transparents HD`,
              estimated_hours: 26,
              trade_rationale: `Création du symbole fondateur de l'entreprise avec une assise géométrique parfaite.`
            },
            {
              task_name: `Élaboration du Brand Book & Règles de Gouvernance Visuelle (80 pages)`,
              deliverable: `Livre de marque exhaustif encadrant l'ensemble des points de contact de la marque`,
              format: `Brand Bible PDF interactive avec signets et version imprimable de prestige`,
              estimated_hours: 32,
              trade_rationale: `Protection de l'intégrité de la marque contre toute dégradation graphique future.`
            },
            {
              task_name: `Déclinaison des Gabarits Institutionnels & Papeterie d'Affaires`,
              deliverable: `Set complet de templates InDesign / PowerPoint / Word pour contrats et présentations`,
              format: `Modèles bureautiques éditables et fichiers d'impression certifiés avec vernis sélectif`,
              estimated_hours: 20,
              trade_rationale: `Professionnalisation immédiate de tous les échanges commerciaux et administratifs.`
            },
            {
              task_name: `Workshop de Déploiement & Formation des Équipes de Communication`,
              deliverable: `Session de transmission des bonnes pratiques graphiques avec kit d'assets prêts à l'emploi`,
              format: `Support de formation PDF et archive cloud structurée d'assets`,
              estimated_hours: 14,
              trade_rationale: `Autonomisation des collaborateurs pour une application sans faute de la charte.`
            }
          ],
          visualVibe: 'Géométrie pure, bleu saphir profond, accents or et blanc pur, typographie sérif haut de gamme',
          innovationScore: 92,
          feasibilityScore: 98,
          impactScore: 96
        },

        // Opportunity 4: TECH PRODUCT - Motion Graphics Library & Micro-Animations
        {
          titleTemplate: (s, c) => `Bibliothèque de Motion Design & Animations Lottie ${c}`,
          tagline: (s, c) => `Création d'animations vectorielles fluides et légères pour enrichir l'interactivité de la plateforme ${c}`,
          category: 'Motion Design & Animation Numérique',
          classification: 'TECH PRODUCT',
          skillAngle: (s) => `Donne vie aux éléments graphiques grâce au sens du rythme et de l'animation de ${s}.`,
          solvesProblem: (p) => `Rend les temps de traitement agréables et explicites face à "${p}".`,
          supportsMission: (m) => `Modernise l'image technologique de l'application.`,
          features: (s, c) => [
            `25 animations vectorielles légères exportées au format Lottie (JSON < 50 Ko)`,
            `Transitions de pages animées et loaders de chargement interactifs`,
            `Illustrations animées pour les écrans de bienvenue (onboarding)`,
            `Compatibilité native avec React, Flutter, Swift et Android`
          ],
          tasks: (s, c) => [
            {
              task_name: `Storyboard & Design Vectoriel des 25 Scènes d'Animation`,
              deliverable: `Planches de storyboard détaillant chaque étape de mouvement et d'interaction`,
              format: `Fichiers Illustrator vectoriels préparés en calques d'animation`,
              estimated_hours: 22,
              trade_rationale: `Découpage cinétique assurant une fluidité naturelle des mouvements.`
            },
            {
              task_name: `Animation After Effects & Rendu Lottie JSON / WebGL`,
              deliverable: `Pack d'animations vectorielles ultra-légères sans perte de qualité`,
              format: `Fichiers JSON Lottie, exports MP4 60fps et GIFs de prévisualisation`,
              estimated_hours: 28,
              trade_rationale: `Animation fine des courbes d'accélération (ease-in / ease-out) pour un rendu moderne.`
            },
            {
              task_name: `Optimisation des Performances & Tests Multi-Appareils`,
              deliverable: `Rapport de performance garantissant 60 images par seconde sur mobiles entrée de gamme`,
              format: `Fichiers JSON optimisés avec réduction du nombre de nœuds vectoriels`,
              estimated_hours: 16,
              trade_rationale: `Suppression de toute surcharge processeur lors de l'exécution sur smartphone.`
            },
            {
              task_name: `Guide d'Intégration Motion pour Développeurs Front-End`,
              deliverable: `Snippets de code et documentation des déclencheurs d'animation`,
              format: `Guide technique PDF et repository de démo web interactif`,
              estimated_hours: 14,
              trade_rationale: `Facilitation du travail des développeurs pour une intégration en un clic.`
            }
          ],
          visualVibe: 'Transitions fluides à 60fps, couleurs dynamiques, micro-interactions vectorielles réactives',
          innovationScore: 94,
          feasibilityScore: 95,
          impactScore: 93
        },

        // Opportunity 5: PHYSICAL PRODUCT - Prestige Editorial Publishing & Annual Report Box
        {
          titleTemplate: (s, c) => `Édition d'Art & Coffret Annuel Imprimé de Prestige ${c}`,
          tagline: (s, c) => `Conception graphique, typographique et reliure d'un livre d'art institutionnel célébrant les réalisations de ${c}`,
          category: 'Édition Imprimée de Prestige & Typographie',
          classification: 'PHYSICAL PRODUCT',
          skillAngle: (s) => `Motive le savoir-faire de mise en page, de choix de papier noble et de dorure de ${s} pour créer un objet imprimé de collection.`,
          solvesProblem: (p) => `Démontre une solidité et une pérennité financière indiscutables face à "${p}".`,
          supportsMission: (m) => `Renforce l'assise institutionnelle auprès des banques, régulateurs et actionnaires.`,
          features: (s, c) => [
            `Livre de 120 pages relié dos carré cousu avec tranchefile et signet en tissu`,
            `Couverture rigide toilée avec marquage à chaud doré et gaufrage du logo`,
            `Papiers de création certifiés FSC (Fedrigoni / Arjowiggins) au toucher velouté`,
            `Infographies de données complexes traduites en visualisations graphiques claires`
          ],
          tasks: (s, c) => [
            {
              task_name: `Direction Éditoriale, Grille Typographique & Chemin de Fer (120 pages)`,
              deliverable: `Chemin de fer complet et gabarits de mise en page InDesign (grille 12 colonnes)`,
              format: `Fichier source InDesign (.INDD) structuré avec styles de paragraphes et grilles de composition`,
              estimated_hours: 24,
              trade_rationale: `Création du rythme de lecture et hiérarchisation équilibrée des textes et visuels.`
            },
            {
              task_name: `Design des Dataviz & Infographies Financières Complexes`,
              deliverable: `Set de 25 infographies statistiques vectorielles claires et didactiques`,
              format: `Illustrations vectorielles Illustrator intégrées au dossier InDesign`,
              estimated_hours: 22,
              trade_rationale: `Traduction graphique des chiffres clés pour une compréhension instantanée des performances.`
            },
            {
              task_name: `Suivi d'Imprimerie, Choix des Papiers & Contrôle Chromatique sur Presse`,
              deliverable: `Validation du Bon à Tirer (BAT) machine chez l'imprimeur d'art`,
              format: `Épreuves contractuelles certifiées GMG et rapport de calage presse offset`,
              estimated_hours: 20,
              trade_rationale: `Contrôle de la densité des encres et de la fidélité des teintes Pantone sous lumière D50.`
            },
            {
              task_name: `Conception du Coffret d'Excellence & Finitions Artisanales`,
              deliverable: `Dieline de découpe du coffret rigide et fiches de marquage à chaud`,
              format: `Plans de façonnage vectoriels et prototypes physiques d'assemblage`,
              estimated_hours: 16,
              trade_rationale: `Conception d'un écrin protecteur et luxueux sublimant le livre d'art.`
            }
          ],
          visualVibe: 'Toile de reliure anthracite, dorure à chaud brillante, papier mat épais et grands espaces blancs',
          innovationScore: 89,
          feasibilityScore: 97,
          impactScore: 92
        },

        // Opportunity 6: TECH PRODUCT - 3D Visual Asset Library & Photorealistic Product Renders
        {
          titleTemplate: (s, c) => `Banque d'Assets Visuels 3D Photoréalistes & Renders Marketing ${c}`,
          tagline: (s, c) => `Modélisation 3D haute fidélité et rendus photoréalistes pour les campagnes publicitaires de ${c}`,
          category: '3D Modélisation & Rendu Photoréaliste',
          classification: 'TECH PRODUCT',
          skillAngle: (s) => `Exploite la maîtrise des volumes 3D, de l'éclairage studio virtuel et du texturing de ${s}.`,
          solvesProblem: (p) => `Permet de présenter des produits parfaits sous tous les angles sans organiser de shootings photo coûteux face à "${p}".`,
          supportsMission: (m) => `Fournit une banque d'images illimitée pour tous les canaux marketing.`,
          features: (s, c) => [
            `Modélisation 3D polygonale précise des produits et flottes de ${c}`,
            `Éclairage studio virtuel paramétrable simulant les conditions lumineuses réelles`,
            `Rendus 8K ultra-détaillés prêts pour affichage 4x3 et campagnes digitales`,
            `Scènes 3D interactives intégrables dans le configurateur web`
          ],
          tasks: (s, c) => [
            {
              task_name: `Modélisation 3D Polygonale Haute Densité des Équipements`,
              deliverable: `Modèles 3D complets optimisés avec topologie propre et sans artefacts`,
              format: `Fichiers sources 3D (Blender / Maya / Cinema 4D) avec géométrie propre`,
              estimated_hours: 28,
              trade_rationale: `Reconstitution fidèle des volumes physiques à partir des plans industriels.`
            },
            {
              task_name: `Texturing PBR Photoréaliste & Création des Matériaux Complexes`,
              deliverable: `Matériaux de carrosserie, verres, métaux brossés et plastiques haute fidélité`,
              format: `Shaders procéduraux et textures PBR 8K (Substance Painter)`,
              estimated_hours: 24,
              trade_rationale: `Reproduction ultra-réaliste des micro-rayures, reflets et réfractions de lumière.`
            },
            {
              task_name: `Mise en Lumière Studio Virtuelle & Rendu Photoréaliste 8K`,
              deliverable: `Série de 15 visuels publicitaires finaux en résolution 8K avec passes de compositing`,
              format: `Fichiers PSD 16-bit par calques avec masques d'isolation d'objets`,
              estimated_hours: 22,
              trade_rationale: `Éclairage cinématique mettant en valeur les lignes et la robustesse des équipements.`
            },
            {
              task_name: `Optimisation des Assets pour Affichage Web Temps Réel (GLTF)`,
              deliverable: `Versions allégées des modèles 3D pour chargement instantané dans le navigateur`,
              format: `Fichiers GLTF / USDZ optimisés avec compression Draco`,
              estimated_hours: 16,
              trade_rationale: `Permet aux visiteurs du site d'inspecter les objets à 360° sans ralentissement.`
            }
          ],
          visualVibe: 'Rendus 3D chirurgicaux, éclairage studio léché, reflets métalliques parfaits et netteté absolue',
          innovationScore: 95,
          feasibilityScore: 93,
          impactScore: 94
        },

        // Opportunity 7: SPECIALIZED SERVICE - 360° Creative Advertising Campaign Direction
        {
          titleTemplate: (s, c) => `Direction de Campagne Publicitaire 360° & Activation de Marque ${c}`,
          tagline: (s, c) => `Création du concept créatif, des accroches publicitaires et des déclinaisons multicanales pour ${c}`,
          category: 'Direction Artistique Publicitaire & Campagnes 360°',
          classification: 'SPECIALIZED SERVICE',
          skillAngle: (s, p, m, c) => `Orchestre la stratégie créative globale pour faire de la marque un sujet de conversation incontournable.`,
          solvesProblem: (p) => `Frappe les esprits avec des messages percutants pour surmonter l'indifférence liée à "${p}".`,
          supportsMission: (m) => `Accroît massivement l'acquisition client et installe la notoriété spontanée.`,
          features: (s, c) => [
            `Concept publicitaire fort résumé en un slogan d'impact immédiat`,
            `Déclinaisons pour affichage urbain 4x3, abribus, presse et digital`,
            `Scénarisation de 3 spots publicitaires vidéo et capsules réseaux sociaux`,
            `Kit complet de bannières digitales programmatiques et formats interactifs`
          ],
          tasks: (s, c) => [
            {
              task_name: `Définition du Concept Créatif Majeur & Copywriting des Accroches`,
              deliverable: `Manifeste de campagne et 10 accroches publicitaires percutantes testées`,
              format: `Dossier de stratégie créative PDF avec key visuals conceptuels`,
              estimated_hours: 24,
              trade_rationale: `Formulation de l'angle d'attaque émotionnel et rationnel captant l'audience cible.`
            },
            {
              task_name: `Direction Artistique des Key Visuals & Shootings Référents`,
              deliverable: `Set de 4 visuels clés maîtres haute définition pour affichage national`,
              format: `Fichiers d'impression HD 300 DPI CMJN avec calques de titrage éditables`,
              estimated_hours: 26,
              trade_rationale: `Composition visuelle spectaculaire garantissant une lisibilité en une fraction de seconde.`
            },
            {
              task_name: `Déclinaison Multiformat pour l'Ensemble de l'Écosystème Média`,
              deliverable: `Pack de 40 gabarits adaptés à l'affichage urbain, presse, web, stories et DOOH`,
              format: `Package d'assets graphiques classés par format avec guide d'insertion média`,
              estimated_hours: 22,
              trade_rationale: `Adaptation rigoureuse des visuels aux contraintes techniques de chaque support.`
            },
            {
              task_name: `Supervision des Déploiements & Bilan d'Efficacité Créative`,
              deliverable: `Rapport de suivi d'impact et recommandations d'optimisation des visuels`,
              format: `Rapport d'analyse créative PDF avec métriques d'attention et d'engagement`,
              estimated_hours: 14,
              trade_rationale: `Mesure de l'impact réel de la création sur la mémorisation de la marque.`
            }
          ],
          visualVibe: 'Contrastes percutants, typographie géante expressive, couleurs saturées vibrantes',
          innovationScore: 92,
          feasibilityScore: 96,
          impactScore: 97
        }
      ];
    }

    // 4. GENERAL ENGINE FOR ALL OTHER DISCIPLINES (Architecture, Fine Arts, Audiovisual, Publishing, Games, Scenography, Journalism, etc.)
    // Generates 7 distinct, rich, métier-pure opportunities strictly mapped to the chosen craft!
    return [
      // Opp 1: TECH PRODUCT
      {
        titleTemplate: (s, c) => `Suite Logicielle & Bibliothèque d'Assets Numériques de ${s} pour ${c}`,
        tagline: (s, c, sec) => `Création et structuration d'outils et de ressources numériques professionnelles par ${s} pour moderniser les opérations de ${c}`,
        category: 'Outils Numériques & Assets Spécialisés',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p) => `Met en œuvre les compétences numériques et techniques de ${s} pour apporter une solution logicielle ou un ensemble d'assets haute fidélité répondant à "${p}".`,
        solvesProblem: (p, c) => `Supprime les goulots d'étranglement de "${p}" grâce à des ressources digitales optimisées et réutilisables pour ${c}.`,
        supportsMission: (m, c) => `Soutient directement "${m}" en dotant ${c} d'outils d'avant-garde.`,
        features: (s, c, sec) => [
          `Déploiement des livrables numériques certifiés selon les standards du métier de ${s}`,
          `Compatibilité multi-plateformes et formats ouverts pérennes`,
          `Intégration directe dans les flux de travail existants de ${c}`,
          `Contrôle qualité rigoureux et documentation technique complète`
        ],
        tasks: (s, c, sec, prob) => [
          {
            task_name: `Étude de Cadrage & Spécifications des Livrables Numériques (${s})`,
            deliverable: `Cahier des charges fonctionnel et architecture des assets certifiés`,
            format: `Dossier de spécifications techniques PDF`,
            estimated_hours: 18,
            trade_rationale: `Analyse et cadrage garantissant l'adéquation exacte entre le métier de ${s} et les besoins de ${c}.`
          },
          {
            task_name: `Création & Modélisation des Composants Numériques Clés (${s})`,
            deliverable: `Banque complète de 25+ assets sources haute fidélité`,
            format: `Fichiers sources professionnels éditables selon la discipline`,
            estimated_hours: 30,
            trade_rationale: `Production méticuleuse selon les meilleures pratiques du savoir-faire métier.`
          },
          {
            task_name: `Optimisation des Formats d'Export & Intégration Logicielle`,
            deliverable: `Package d'assets allégés pour exécution temps réel sans latence`,
            format: `Archive ZIP structurée avec manifestes d'intégration JSON`,
            estimated_hours: 18,
            trade_rationale: `Optimisation de la performance technique et de la fluidité d'affichage.`
          },
          {
            task_name: `Documentation Technique & Guide de Maintenance des Ressources`,
            deliverable: `Manuel d'exploitation et de mise à jour pour les équipes internes`,
            format: `Guide PDF illustré avec index des fichiers`,
            estimated_hours: 14,
            trade_rationale: `Pérennisation et autonomie des équipes utilisatrices chez ${c}.`
          }
        ],
        visualVibe: 'Précision technique, grilles modulaires soignées, contrastes nets et clarté d’exécution',
        innovationScore: 93,
        feasibilityScore: 95,
        impactScore: 94
      },

      // Opp 2: PHYSICAL PRODUCT
      {
        titleTemplate: (s, c) => `Ligne d'Objets & Réalisations Matérielles Métier (${s}) pour ${c}`,
        tagline: (s, c) => `Conception, prototypage et fabrication d'éléments physiques de haute facture créés par ${s} pour ${c}`,
        category: 'Production Matérielle & Savoir-Faire Tangible',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s, p, m, c) => `Matérialise les valeurs d'excellence de ${c} à travers le geste et le travail de la matière de ${s}.`,
        solvesProblem: (p) => `Confère une tangibilité, une présence et une crédibilité forte face à "${p}".`,
        supportsMission: (m) => `Ancre la présence de la marque dans le monde physique de façon prestigieuse.`,
        features: (s, c) => [
          `Matériaux nobles sélectionnés pour leur robustesse et leur durabilité`,
          `Finitions artisanales garantissant une qualité et un cachet exclusifs`,
          `Production conforme aux normes d'usage et de sécurité en vigueur`,
          `Emballage protecteur éco-conçu valorisant le produit physique`
        ],
        tasks: (s, c) => [
          {
            task_name: `Étude Morphologique, Croquis & Fiches Matières (${s})`,
            deliverable: `Dossier de conception préliminaire avec plans cotés et échantillons physiques`,
            format: `Dossier technique PDF et nuanciers matières réels`,
            estimated_hours: 20,
            trade_rationale: `Recherche formelle et sélection des matériaux appropriés aux contraintes d'usage.`
          },
          {
            task_name: `Prototypage Atelier & Réalisation des Éléments Témoins (${s})`,
            deliverable: `Série de prototypes physiques fonctionnels finis pour tests d'usage`,
            format: `Pièces physiques réelles avec finitions d'atelier certifiées`,
            estimated_hours: 36,
            trade_rationale: `Façonnage et assemblage des pièces dans les règles de l'art du métier.`
          },
          {
            task_name: `Ajustements Techniques & Cahier des Tolérances de Fabrication`,
            deliverable: `Dossier d'industrialisation et gabarits de coupe/moulage`,
            format: `Plans industriels cotés CAD/DXF et nomenclature des composants`,
            estimated_hours: 22,
            trade_rationale: `Validation de la répétabilité et du contrôle qualité en production.`
          },
          {
            task_name: `Packaging Protecteur & Guide d'Entretien du Produit Physique`,
            deliverable: `Écrin protecteur sur-mesure et fiches de soin des matériaux`,
            format: `Dielines de packaging vectorielles et fiches d'entretien imprimées`,
            estimated_hours: 14,
            trade_rationale: `Protection durant le transport et prolongation de la durée de vie de l'objet.`
          }
        ],
        visualVibe: 'Textures authentiques, travail de la matière brute, éclairage rasant et finitions soignées',
        innovationScore: 90,
        feasibilityScore: 94,
        impactScore: 92
      },

      // Opp 3: SPECIALIZED SERVICE
      {
        titleTemplate: (s, c) => `Audit Expert, Conseil Stratégique & Masterclass de ${s} pour ${c}`,
        tagline: (s, c) => `Prestation d'accompagnement spécialisée mobilisant l'expertise de haut niveau de ${s} pour transformer ${c}`,
        category: 'Conseil Métier & Prestation Stratégique',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p, m, c) => `Transmet les meilleures méthodes et audite la chaîne opérationnelle de ${c} grâce au savoir-faire de ${s}.`,
        solvesProblem: (p) => `Définit une feuille de route claire et mesurable pour surmonter définitivement "${p}".`,
        supportsMission: (m) => `Fait monter en compétences les équipes et garantit une qualité irréprochable.`,
        features: (s, c) => [
          `Audit méthodologique approfondi avec grille d'évaluation des pratiques`,
          `Recommandations stratégiques sur-mesure immédiatement applicables`,
          `Sessions de formation et masterclasses immersives pour les équipes`,
          `Suivi opérationnel et indicateurs de performance post-intervention`
        ],
        tasks: (s, c) => [
          {
            task_name: `Audit Opérationnel & Diagnostic des Pratiques Métier (${s})`,
            deliverable: `Rapport d'audit complet avec matrice SWOT et identification des blocages`,
            format: `Dossier d'audit stratégique PDF de 30 pages`,
            estimated_hours: 22,
            trade_rationale: `Analyse rigoureuse de l'existant pour cibler les leviers d'amélioration prioritaires.`
          },
          {
            task_name: `Élaboration du Référentiel de Méthodes & Guide des Standards (${s})`,
            deliverable: `Manuel de bonnes pratiques pas-à-pas illustré pour l'entreprise`,
            format: `Guide de gouvernance opérationnelle PDF et fiches mémos de travail`,
            estimated_hours: 26,
            trade_rationale: `Formalisation des savoirs et structuration pérenne des process.`
          },
          {
            task_name: `Animation des Ateliers de Formation & Masterclasses Pratiques`,
            deliverable: `3 sessions d'ateliers avec études de cas réels et évaluations des acquis`,
            format: `Supports pédagogiques de formation et attestations de montée en compétences`,
            estimated_hours: 20,
            trade_rationale: `Transmission concrète des compétences aux collaborateurs de ${c}.`
          },
          {
            task_name: `Plan de Suivi Qualité & Tableau de Bord des Indicateurs Métier`,
            deliverable: `Grille de suivi trimestrielle et indicateurs de performance clés (KPI)`,
            format: `Tableau de bord Excel dynamique et protocole d'amélioration continue`,
            estimated_hours: 14,
            trade_rationale: `Mesure continue de l'impact et de l'adoption des nouvelles pratiques.`
          }
        ],
        visualVibe: 'Bleu cobalt institutionnel, gris anthracite épuré, schémas clairs et typographie lisible',
        innovationScore: 91,
        feasibilityScore: 97,
        impactScore: 93
      },

      // Opp 4: TECH PRODUCT
      {
        titleTemplate: (s, c) => `Dispositif Numérique Interactif & Expérience Utilisateur ${c}`,
        tagline: (s, c) => `Conception d'une interface interactive et engageante signée ${s} pour captiver les usagers de ${c}`,
        category: 'Expérience Interactive & Engagement Digital',
        classification: 'TECH PRODUCT',
        skillAngle: (s, p, m, c) => `Associe créativité visuelle et interactivité pour impliquer activement les usagers de ${c}.`,
        solvesProblem: (p) => `Transforme une démarche austère en expérience engageante pour résoudre "${p}".`,
        supportsMission: (m) => `Augmente la satisfaction, la mémorisation et l'engagement client.`,
        features: (s, c) => [
          `Parcours utilisateur ergonomique et sans friction`,
          `Feedbacks sensoriels et graphiques instantanés`,
          `Compatibilité multi-supports (smartphones, tablettes, bornes physiques)`,
          `Mesure en temps réel des interactions et de l'engagement`
        ],
        tasks: (s, c) => [
          {
            task_name: `Scénarisation de l'Expérience & Design des Écrans Clés (${s})`,
            deliverable: `Wireframes et maquettes haute fidélité des interfaces interactives`,
            format: `Fichiers Figma / Adobe XD complets avec système de composants`,
            estimated_hours: 22,
            trade_rationale: `Conception d'un parcours fluide et intuitif adapté à tous les publics.`
          },
          {
            task_name: `Création des Visuels, Icônes & Éléments Graphiques Dédiés (${s})`,
            deliverable: `Set de 20 assets visuels originaux optimisés pour l'interactivité`,
            format: `Fichiers vectoriels SVG et textures légères exportées`,
            estimated_hours: 24,
            trade_rationale: `Création de l'univers visuel propre à l'expérience interactive.`
          },
          {
            task_name: `Prototypage Interactif Fonctionnel & Tests Utilisateurs`,
            deliverable: `Prototype cliquable complet avec transitions fluides testé sur cible`,
            format: `Lien de prototype exécutable en ligne avec rapport de tests`,
            estimated_hours: 20,
            trade_rationale: `Validation de l'ergonomie et correction des éventuelles frictions de parcours.`
          },
          {
            task_name: `Intégration Front-End & Optimisation de la Vitesse de Chargement`,
            deliverable: `Composants de code prêts pour intégration dans l'infrastructure de ${c}`,
            format: `Code source propre (HTML5 / React / CSS) et documentation technique`,
            estimated_hours: 18,
            trade_rationale: `Déploiement performant sans ralentissement sur les appareils utilisateurs.`
          }
        ],
        visualVibe: 'Dynamisme visuel, animations douces, typographie moderne et contrastes bien dosés',
        innovationScore: 94,
        feasibilityScore: 92,
        impactScore: 95
      },

      // Opp 5: PHYSICAL PRODUCT
      {
        titleTemplate: (s, c) => `Pack de Supports Matériels & Édition Collector de ${s} pour ${c}`,
        tagline: (s, c) => `Création et édition d'un ensemble de supports physiques et de pièces imprimées de prestige pour ${c}`,
        category: 'Édition Physique & Supports de Prestige',
        classification: 'PHYSICAL PRODUCT',
        skillAngle: (s) => `Mobilise l'artisanat et la précision d'exécution de ${s} pour donner vie à une collection de supports tangibles de haute facture.`,
        solvesProblem: (p) => `Offre un support matériel irréprochable qui inspire respect et adhésion face à "${p}".`,
        supportsMission: (m) => `Valorise la marque lors des moments de rencontre physique majeurs.`,
        features: (s, c) => [
          `Papiers d'art certifiés et matières durables sélectionnées avec soin`,
          `Techniques d'impression et de façonnage d'excellence (marquage à chaud, gaufrage)`,
          `Coffret de présentation personnalisé avec finitions haut de gamme`,
          `Tirage numéroté garantissant l'exclusivité des supports`
        ],
        tasks: (s, c) => [
          {
            task_name: `Direction Artistique & Création Graphique des Supports (${s})`,
            deliverable: `Maquettes complètes prêtes pour impression haute définition`,
            format: `Fichiers d'impression professionnels InDesign / Illustrator CMJN 300 DPI`,
            estimated_hours: 22,
            trade_rationale: `Mise en page raffinée respectant les codes de l'édition d'art.`
          },
          {
            task_name: `Sélection des Matières, Papiers de Création & Épreuves de Calage`,
            deliverable: `Nuancier de matières échantillonnées et épreuves couleurs certifiées`,
            format: `Épreuves contractuelles BAT et échantillons physiques approuvés`,
            estimated_hours: 16,
            trade_rationale: `Contrôle de la texture, du grammage et de la restitution exacte des teintes.`
          },
          {
            task_name: `Façonnage d'Atelier, Reliure & Finitions Spéciales (${s})`,
            deliverable: `Série témoin de 10 coffrets complets assemblés main`,
            format: `Objets physiques finis avec dorure et reliure d'art`,
            estimated_hours: 32,
            trade_rationale: `Travail d'assemblage méticuleux assurant une qualité artisanale d'exception.`
          },
          {
            task_name: `Contrôle Qualité Unitaire & Conditionnement Sécurisé`,
            deliverable: `Rapport de contrôle qualité et fiches d'expédition protégées`,
            format: `Packaging de transport renforcé et certificat d'authenticité numéroté`,
            estimated_hours: 12,
            trade_rationale: `Protection irréprochable des pièces de collection jusqu'à leur destination.`
          }
        ],
        visualVibe: 'Papiers texturés haut de gamme, marquages dorés discrets, reliures soignées et élégance intemporelle',
        innovationScore: 89,
        feasibilityScore: 96,
        impactScore: 91
      },

      // Opp 6: SPECIALIZED SERVICE
      {
        titleTemplate: (s, c) => `Programme Éditorial, Storytelling & Récit de Marque ${c}`,
        tagline: (s, c) => `Création de contenus narratifs, manifestes et récits d'impact signés ${s} pour sublimer ${c}`,
        category: 'Storytelling & Contenu Stratégique',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p, m, c) => `Raconte avec brio la mission et les réussites de ${c} pour forger une connexion émotionnelle profonde.`,
        solvesProblem: (p) => `Donne du sens et de la clarté face à la complexité de "${p}".`,
        supportsMission: (m) => `Fait de la marque une référence inspirante dans son écosystème.`,
        features: (s, c) => [
          `Récits documentés et articles de fond mettant en lumière les réussites humaines`,
          `Mise en page éditoriale soignée pour une lecture agréable sur tous supports`,
          `Diffusion omnicanale structurée (presse, web, réseaux sociaux)`,
          `Cahier de citations et punchlines réutilisables pour les prises de parole officielles`
        ],
        tasks: (s, c) => [
          {
            task_name: `Interviews de Terrain & Collecte des Témoignages Clés (${s})`,
            deliverable: `Dossier de synthèse des entretiens et fil conducteur narratif`,
            format: `Dossier de recherche documentaire PDF avec transcriptions`,
            estimated_hours: 20,
            trade_rationale: `Immersion auprès des équipes et clients pour capter l'authenticité du vécu.`
          },
          {
            task_name: `Rédaction du Grand Récit de Marque & Manifeste Fondateur`,
            deliverable: `Texte fondateur de 15 pages ciselé avec style et clarté d'impact`,
            format: `Document éditorial finalisé avec déclinaisons pour différents formats`,
            estimated_hours: 24,
            trade_rationale: `Écriture captivante valorisant la dimension humaine et novatrice de l'entreprise.`
          },
          {
            task_name: `Mise en Page Éditoriale Illustrée du Livre Blanc / Récit`,
            deliverable: `Document de 24 pages illustré et mis en page prêt pour publication`,
            format: `Fichiers PDF interactifs et gabarits InDesign sources`,
            estimated_hours: 22,
            trade_rationale: `Habillage graphique mettant en valeur les citations et les chiffres clés.`
          },
          {
            task_name: `Plan de Déclinaison Média & Kit de Communication Externe`,
            deliverable: `Calendrier éditorial et 12 posts narratifs prêts pour diffusion`,
            format: `Planning éditorial Excel et kit de visuels / textes pour réseaux sociaux`,
            estimated_hours: 14,
            trade_rationale: `Maximisation de la portée du récit auprès des cibles stratégiques.`
          }
        ],
        visualVibe: 'Typographie sérif élégante, grands espaces blancs, photographies documentaires chaleureuses',
        innovationScore: 90,
        feasibilityScore: 98,
        impactScore: 92
      },

      // Opp 7: SPECIALIZED SERVICE
      {
        titleTemplate: (s, c) => `Charte d'Excellence & Protocole d'Assurance Qualité Métier ${c}`,
        tagline: (s, c) => `Codification des standards professionnels de ${s} pour pérenniser l'avance concurrentielle de ${c}`,
        category: 'Normes & Assurance Qualité Métier',
        classification: 'SPECIALIZED SERVICE',
        skillAngle: (s, p, m, c) => `Établit le référentiel d'exigence et de méthode pour garantir une qualité constante chez ${c}.`,
        solvesProblem: (p) => `Empêche toute dégradation de service avec la montée en charge face à "${p}".`,
        supportsMission: (m, c) => `Pérennise la confiance des clients et partenaires sur le long terme.`,
        features: (s, c) => [
          `Manuel de procédures illustré et fiches de contrôle étape par étape`,
          `Grilles d'audit et critères de conformité mesurables`,
          `Sessions de certification interne pour les responsables de pôles`,
          `Protocole de gestion des non-conformités et amélioration continue`
        ],
        tasks: (s, c) => [
          {
            task_name: `Cartographie des Processus & Identification des Risques Qualité (${s})`,
            deliverable: `Matrice des points critiques de contrôle et d'exigence métier`,
            format: `Schémas de processus vectoriels et rapport d'analyse des risques`,
            estimated_hours: 20,
            trade_rationale: `Identification minutieuse des étapes où la qualité peut être compromise.`
          },
          {
            task_name: `Rédaction du Manuel des Normes & Standards de Travail (${s})`,
            deliverable: `Manuel de référence de 35 pages structuré en fiches pratiques`,
            format: `Guide de gouvernance PDF avec fiches réflexes plastifiables`,
            estimated_hours: 26,
            trade_rationale: `Formulation claire et sans équivoque des règles d'or de la discipline.`
          },
          {
            task_name: `Conception des Grilles d'Évaluation & Outils d'Audit Interne`,
            deliverable: `Application / grille d'audit automatisée avec scoring de conformité`,
            format: `Fichier Excel dynamique avec tableaux de bord automatiques`,
            estimated_hours: 18,
            trade_rationale: `Outil simple permettant des vérifications régulières par le management.`
          },
          {
            task_name: `Formation des Auditeurs Internes & Certification des Équipes`,
            deliverable: `Session de formation de 2 jours avec simulations d'audit et délivrance de certificats`,
            format: `Support de cours pédagogique et certificats de conformité internes`,
            estimated_hours: 16,
            trade_rationale: `Garantie de l'autonomie et de la rigueur des équipes dans le temps.`
          }
        ],
        visualVibe: 'Rigueur géométrique, grilles de contrôle claires, sceaux de certification et finitions officielles',
        innovationScore: 91,
        feasibilityScore: 97,
        impactScore: 93
      }
    ];
  }
}
