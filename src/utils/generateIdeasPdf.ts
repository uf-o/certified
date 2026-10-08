import { jsPDF } from 'jspdf';
import { Company, CreativeSkill, GeneratedOpportunity, SectorProduct } from '../types.js';

interface ExportIdeasPdfOptions {
  company: Company;
  skill?: CreativeSkill | null;
  customDiscipline?: string;
  selectedSectorProduct?: SectorProduct | null;
  opportunities: GeneratedOpportunity[];
  language?: 'fr' | 'en' | 'es';
}

export function exportIdeasToPdf({
  company,
  skill,
  customDiscipline,
  selectedSectorProduct,
  opportunities,
  language = 'fr'
}: ExportIdeasPdfOptions): void {
  const isFr = language === 'fr';
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let currentY = margin;

  const primaryBlue = [37, 99, 235];
  const darkNavy = [15, 23, 42];
  const slateDark = [51, 65, 85];
  const slateMuted = [100, 116, 139];
  const slateLight = [241, 245, 249];
  const borderLight = [226, 232, 240];
  const redAccent = [185, 28, 28];
  const emeraldAccent = [4, 120, 87];
  const amberAccent = [180, 83, 9];

  const activeDiscipline =
    customDiscipline ||
    skill?.name ||
    (isFr ? 'Métier digital / créatif' : 'Digital / creative craft');

  const clean = (value: unknown): string => {
    if (value === undefined || value === null || value === '') return '—';
    return String(value);
  };

  const join = (values?: string[]): string => values && values.length ? values.join(' • ') : '—';

  const drawWrapped = (
    text: string,
    x: number,
    y: number,
    width: number,
    fontSize = 7,
    maxLines?: number
  ): number => {
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(clean(text), width);
    const visible = maxLines ? lines.slice(0, maxLines) : lines;
    doc.text(visible, x, y);
    return visible.length * (fontSize * 0.42);
  };

  const addFooter = () => {
    const pageNum = doc.getNumberOfPages();
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text('CERTIFIED MARKET • INNOVATION DOSSIER', margin, pageHeight - 7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text(`Page ${pageNum}`, pageWidth - margin, pageHeight - 7, { align: 'right' });
  };

  const addRunningHeader = () => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text(
      isFr ? 'CERTIFIED-MARKET • FICHE D’INNOVATION' : 'CERTIFIED-MARKET • INNOVATION CONCEPT DOSSIER',
      margin,
      10
    );
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text(
      `${company.name} • ${activeDiscipline}`,
      pageWidth - margin,
      10,
      { align: 'right' }
    );
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.setLineWidth(0.3);
    doc.line(margin, 12, pageWidth - margin, 12);
  };

  const checkPageBreak = (neededHeight: number) => {
    if (currentY + neededHeight > pageHeight - 18) {
      addFooter();
      doc.addPage();
      currentY = margin + 8;
      addRunningHeader();
    }
  };

  const addSectionTitle = (title: string, subtitle?: string) => {
    checkPageBreak(subtitle ? 14 : 10);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
    doc.text(title, margin, currentY);
    if (subtitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
      doc.text(subtitle, margin, currentY + 4.5);
      currentY += 5;
    }
    currentY += 7;
  };

  const addInfoBlock = (
    title: string,
    value: string,
    x: number,
    y: number,
    width: number,
    height: number,
    fill = slateLight,
    titleColor = primaryBlue
  ) => {
    doc.setFillColor(fill[0], fill[1], fill[2]);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.rect(x, y, width, height, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(titleColor[0], titleColor[1], titleColor[2]);
    doc.text(title, x + 3, y + 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    drawWrapped(value, x + 3, y + 10, width - 6, 7, 5);
  };

  // =========================================================
  // COVER / EXECUTIVE SYNTHESIS
  // =========================================================
  doc.setFillColor(darkNavy[0], darkNavy[1], darkNavy[2]);
  doc.rect(margin, currentY, contentWidth, 43, 'F');
  doc.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  doc.rect(margin, currentY, 3, 43, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  doc.text(
    isFr ? 'CERTIFIED-MARKET • FICHE D’INNOVATION SECTORIELLE' : 'CERTIFIED-MARKET • SECTOR INNOVATION DOSSIER',
    margin + 6,
    currentY + 8
  );
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text(company.name.toUpperCase(), margin + 6, currentY + 19);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `${isFr ? 'Secteur' : 'Sector'} : ${company.sector_name || company.sector_id}  |  ${isFr ? 'Pays' : 'Country'} : ${company.country_name || company.country_id}`,
    margin + 6,
    currentY + 27
  );
  doc.text(
    `${isFr ? 'Métier digital choisi' : 'Selected digital craft'} : ${activeDiscipline}`,
    margin + 6,
    currentY + 33
  );
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `${isFr ? 'Généré le' : 'Generated'} : ${new Date().toLocaleDateString(isFr ? 'fr-FR' : 'en-US')}  |  ${opportunities.length} ${isFr ? 'concepts' : 'concepts'}`,
    margin + 6,
    currentY + 39
  );
  currentY += 49;

  const half = (contentWidth - 4) / 2;
  addInfoBlock(
    isFr ? 'BOTTLENECK RÉEL DE L’ENTREPRISE' : 'COMPANY-SPECIFIC BOTTLENECK',
    company.problem_key_title || company.problem_title || (isFr ? 'Diagnostic à préciser' : 'Diagnostic to be specified'),
    margin,
    currentY,
    half,
    30,
    [254, 242, 242],
    redAccent
  );
  addInfoBlock(
    isFr ? 'MISSION STRATÉGIQUE' : 'STRATEGIC MISSION',
    company.mission_title || company.mission_key_title || (isFr ? 'Mission à préciser' : 'Mission to be specified'),
    margin + half + 4,
    currentY,
    half,
    30,
    [239, 246, 255],
    primaryBlue
  );
  currentY += 35;

  if (company.problem_solved) {
    addInfoBlock(
      isFr ? 'OBJECTIF DU DIAGNOSTIC' : 'DIAGNOSTIC OBJECTIVE',
      company.problem_solved,
      margin,
      currentY,
      contentWidth,
      22,
      [248, 250, 252],
      slateDark
    );
    currentY += 27;
  }

  // =========================================================
  // INNOVATION GENERATION FRAMEWORK
  // =========================================================
  addSectionTitle(
    isFr ? 'CADRE DE GÉNÉRATION DU CONCEPT' : 'CONCEPT GENERATION FRAMEWORK',
    isFr
      ? 'Le produit spécialisé ne sert pas uniquement à enrichir le PDF : il constitue une variable de génération croisée avec le métier digital et le diagnostic de l’entreprise.'
      : 'The specialized product is not only documentation: it is a generation variable crossed with the selected digital craft and the company diagnosis.'
  );

  const flowH = 21;
  const flowGap = 2;
  const flowW = (contentWidth - flowGap * 4) / 5;
  const flowItems = isFr
    ? ['Entreprise', 'Secteur', 'Produit / service', 'Bottleneck + contraintes', 'Métier digital → innovation']
    : ['Company', 'Sector', 'Product / service', 'Bottleneck + constraints', 'Digital craft → innovation'];

  flowItems.forEach((label, i) => {
    const x = margin + i * (flowW + flowGap);
    doc.setFillColor(i === 4 ? [239, 246, 255][0] : slateLight[0], i === 4 ? [239, 246, 255][1] : slateLight[1], i === 4 ? [239, 246, 255][2] : slateLight[2]);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.rect(x, currentY, flowW, flowH, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    doc.setTextColor(i === 4 ? primaryBlue[0] : darkNavy[0], i === 4 ? primaryBlue[1] : darkNavy[1], i === 4 ? primaryBlue[2] : darkNavy[2]);
    drawWrapped(label, x + 2, currentY + 8, flowW - 4, 6.2, 3);
  });
  currentY += flowH + 6;

  // =========================================================
  // PRODUCT CONTEXT — COMPLETE
  // =========================================================
  if (selectedSectorProduct) {
    addSectionTitle(
      isFr ? '1. PRODUIT / SERVICE SECTORIEL CIBLÉ' : '1. TARGET SECTOR PRODUCT / SERVICE',
      isFr
        ? 'Référentiel produit utilisé comme contexte de raisonnement pour les opportunités.'
        : 'Product reference data used as reasoning context for the opportunities.'
    );

    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(191, 219, 254);
    doc.rect(margin, currentY, contentWidth, 27, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
    doc.text(selectedSectorProduct.name, margin + 4, currentY + 7);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    drawWrapped(selectedSectorProduct.description, margin + 4, currentY + 12, contentWidth - 8, 7, 3);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text(
      `${isFr ? 'Sous-catégorie' : 'Sub-category'} : ${selectedSectorProduct.sub_category}  |  ${isFr ? 'Maturité' : 'Maturity'} : ${selectedSectorProduct.maturity}  |  ${isFr ? 'Marchés cibles' : 'Target markets'} : ${join(selectedSectorProduct.target_clients)}`,
      margin + 4,
      currentY + 23
    );
    currentY += 32;

    const productCols = (contentWidth - 6) / 3;
    const productBlocks = [
      {
        title: isFr ? 'TOUCHPOINTS CLÉS' : 'CORE TOUCHPOINTS',
        text: join(selectedSectorProduct.core_touchpoints),
        fill: [248, 250, 252],
        color: primaryBlue
      },
      {
        title: isFr ? 'FRICTIONS CRITIQUES DU PRODUIT' : 'PRODUCT CRITICAL FRICTIONS',
        text: join(selectedSectorProduct.critical_frictions),
        fill: [254, 242, 242],
        color: redAccent
      },
      {
        title: isFr ? 'LEVIERS DE ROI' : 'BUSINESS ROI LEVERS',
        text: join(selectedSectorProduct.business_roi_levers),
        fill: [240, 253, 250],
        color: emeraldAccent
      }
    ];
    productBlocks.forEach((block, i) => {
      addInfoBlock(
        block.title,
        block.text,
        margin + i * (productCols + 3),
        currentY,
        productCols,
        38,
        block.fill,
        block.color
      );
    });
    currentY += 43;

    checkPageBreak(35);
    addInfoBlock(
      isFr ? 'NORMES / CONTRAINTES RÉGLEMENTAIRES' : 'REGULATORY STANDARDS / CONSTRAINTS',
      join(selectedSectorProduct.regulatory_standards),
      margin,
      currentY,
      contentWidth,
      26,
      [255, 251, 235],
      amberAccent
    );
    currentY += 31;
  }

  // =========================================================
  // ENTERPRISE + CRAFT CONTEXT
  // =========================================================
  addSectionTitle(
    isFr ? '2. CONTEXTE DE L’ENTREPRISE ET DU MÉTIER DIGITAL' : '2. COMPANY & DIGITAL CRAFT CONTEXT'
  );

  const contextW = (contentWidth - 4) / 2;
  addInfoBlock(
    isFr ? 'ENTREPRISE' : 'COMPANY',
    `${company.name} • ${company.entity_type} • ${company.country_name || company.country_id}\n${company.description}`,
    margin,
    currentY,
    contextW,
    34
  );
  addInfoBlock(
    isFr ? 'MÉTIER DIGITAL' : 'DIGITAL CRAFT',
    `${activeDiscipline}\n${skill?.description || ''}`,
    margin + contextW + 4,
    currentY,
    contextW,
    34,
    [239, 246, 255],
    primaryBlue
  );
  currentY += 39;

  if (skill) {
    addInfoBlock(
      isFr ? 'CAPACITÉS DU MÉTIER' : 'CRAFT CAPABILITIES',
      join(skill.capabilities),
      margin,
      currentY,
      contextW,
      30
    );
    addInfoBlock(
      isFr ? 'LIVRABLES / SERVICES TYPIQUES' : 'TYPICAL DELIVERABLES / SERVICES',
      `${join(skill.typical_deliverables)}\n${join(skill.typical_services)}`,
      margin + contextW + 4,
      currentY,
      contextW,
      30,
      [248, 250, 252],
      slateDark
    );
    currentY += 35;
  }

  // Explicitly distinguish catalog frictions from company bottleneck.
  addInfoBlock(
    isFr ? 'DISTINCTION DE DIAGNOSTIC' : 'DIAGNOSTIC DISTINCTION',
    isFr
      ? 'Les « frictions critiques » ci-dessus décrivent les difficultés génériques du produit. Le « bottleneck » de l’entreprise provient du dossier de l’entreprise. Les concepts sont générés en croisant les deux niveaux lorsque les données sont disponibles.'
      : 'The product critical frictions describe generic product-level difficulties. The company bottleneck comes from the company dossier. Concepts cross both levels whenever the data is available.',
    margin,
    currentY,
    contentWidth,
    24,
    [248, 250, 252],
    slateDark
  );
  currentY += 29;

  // =========================================================
  // COMPARATIVE MATRIX
  // =========================================================
  addSectionTitle(
    isFr ? '3. MATRICE SYNTHÉTIQUE DES CONCEPTS' : '3. CONCEPT SUMMARY MATRIX'
  );

  const headers = [
    { label: '#', w: 8 },
    { label: isFr ? 'Concept' : 'Concept', w: 55 },
    { label: isFr ? 'Problème résolu' : 'Problem solved', w: 46 },
    { label: isFr ? 'Angle métier' : 'Craft angle', w: 39 },
    { label: isFr ? 'Impact' : 'Impact', w: 17 },
    { label: isFr ? 'Faisab.' : 'Feas.', w: 17 }
  ];

  doc.setFillColor(darkNavy[0], darkNavy[1], darkNavy[2]);
  doc.rect(margin, currentY, contentWidth, 8, 'F');
  let hx = margin;
  headers.forEach(h => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    doc.setTextColor(255, 255, 255);
    doc.text(h.label, hx + (h.w > 20 ? 2 : h.w / 2), currentY + 5.2, { align: h.w > 20 ? 'left' : 'center' });
    hx += h.w;
  });
  currentY += 8;

  opportunities.forEach((opp, i) => {
    checkPageBreak(15);
    const rowH = 16;
    doc.setFillColor(i % 2 === 0 ? 255 : 248, i % 2 === 0 ? 255 : 250, i % 2 === 0 ? 255 : 252);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.rect(margin, currentY, contentWidth, rowH, 'FD');
    let x = margin;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text(String(i + 1), x + 4, currentY + 9, { align: 'center' });
    x += 8;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
    drawWrapped(opp.name, x + 2, currentY + 5, 51, 6.6, 2);
    x += 55;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    drawWrapped(opp.how_it_solves_problem, x + 2, currentY + 5, 42, 6.1, 2);
    x += 46;

    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    drawWrapped(opp.creative_skill_angle, x + 2, currentY + 5, 35, 6.1, 2);
    x += 39;

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text(`${opp.impact_potential}`, x + 8.5, currentY + 9, { align: 'center' });
    x += 17;

    doc.setTextColor(emeraldAccent[0], emeraldAccent[1], emeraldAccent[2]);
    doc.text(`${opp.feasibility_score}`, x + 8.5, currentY + 9, { align: 'center' });

    currentY += rowH;
  });

  // =========================================================
  // DETAILED INNOVATION SHEETS
  // =========================================================
  opportunities.forEach((opp, index) => {
    checkPageBreak(100);

    doc.setFillColor(darkNavy[0], darkNavy[1], darkNavy[2]);
    doc.rect(margin, currentY, contentWidth, 20, 'F');
    doc.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.rect(margin, currentY, 15, 20, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text(String(index + 1).padStart(2, '0'), margin + 7.5, currentY + 13, { align: 'center' });

    doc.setFontSize(10);
    doc.text(opp.name.toUpperCase(), margin + 19, currentY + 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(203, 213, 225);
    drawWrapped(
      `${opp.product_classification} • ${opp.tagline}`,
      margin + 19,
      currentY + 14,
      contentWidth - 65,
      6.8,
      2
    );

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(255, 255, 255);
    doc.text(
      `${opp.impact_potential} IMP • ${opp.innovation_score} INN`,
      pageWidth - margin - 3,
      currentY + 8,
      { align: 'right' }
    );
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(203, 213, 225);
    doc.text(
      `${opp.feasibility_score} ${isFr ? 'FAIS.' : 'FEAS.'}`,
      pageWidth - margin - 3,
      currentY + 14,
      { align: 'right' }
    );
    currentY += 25;

    // Core concept statement
    addInfoBlock(
      isFr ? 'THÈSE DU CONCEPT' : 'CONCEPT THESIS',
      opp.tagline,
      margin,
      currentY,
      contentWidth,
      22,
      [239, 246, 255],
      primaryBlue
    );
    currentY += 27;

    const threeW = (contentWidth - 6) / 3;
    addInfoBlock(
      isFr ? 'PROBLÈME / GOULOT TRAITÉ' : 'PROBLEM / BOTTLENECK ADDRESSED',
      opp.how_it_solves_problem,
      margin,
      currentY,
      threeW,
      36,
      [254, 242, 242],
      redAccent
    );
    addInfoBlock(
      isFr ? 'ALIGNEMENT MISSION' : 'MISSION ALIGNMENT',
      opp.how_it_supports_mission,
      margin + threeW + 3,
      currentY,
      threeW,
      36,
      [239, 246, 255],
      primaryBlue
    );
    addInfoBlock(
      isFr ? 'ANGLE DU MÉTIER DIGITAL' : 'DIGITAL CRAFT ANGLE',
      opp.creative_skill_angle,
      margin + (threeW + 3) * 2,
      currentY,
      threeW,
      36,
      [240, 253, 250],
      emeraldAccent
    );
    currentY += 41;

    addInfoBlock(
      isFr ? 'PUBLIC / UTILISATEURS CIBLES' : 'TARGET AUDIENCE / USERS',
      opp.target_audience,
      margin,
      currentY,
      contentWidth,
      22
    );
    currentY += 27;

    addInfoBlock(
      isFr ? 'VISION DU PRODUIT / EXPÉRIENCE' : 'PRODUCT / EXPERIENCE VISION',
      opp.visual_concept_description,
      margin,
      currentY,
      contentWidth,
      32,
      [248, 250, 252],
      slateDark
    );
    currentY += 37;

    // Features
    const featureText = join(opp.key_features);
    addInfoBlock(
      isFr ? 'FONCTIONNALITÉS / COMPOSANTS CLÉS' : 'KEY FEATURES / COMPONENTS',
      featureText,
      margin,
      currentY,
      contentWidth,
      34,
      [248, 250, 252],
      darkNavy
    );
    currentY += 39;

    // Tasks
    if (opp.creative_tasks?.length) {
      addSectionTitle(
        isFr ? 'TÂCHES CRÉATIVES ET LIVRABLES' : 'CREATIVE TASKS & DELIVERABLES'
      );
      opp.creative_tasks.forEach((task, taskIndex) => {
        checkPageBreak(23);
        const taskW = contentWidth;
        const taskH = 19;
        doc.setFillColor(taskIndex % 2 === 0 ? 255 : 248, 255, 255);
        doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
        doc.rect(margin, currentY, taskW, taskH, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.8);
        doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
        doc.text(`${taskIndex + 1}. ${task.task_name}`, margin + 3, currentY + 5);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.2);
        doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
        drawWrapped(task.trade_rationale || task.deliverable, margin + 3, currentY + 10, contentWidth - 65, 6.2, 2);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6);
        doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
        doc.text(`${isFr ? 'Livrable' : 'Deliverable'} : ${clean(task.deliverable)}`, pageWidth - margin - 3, currentY + 6, { align: 'right' });
        doc.text(`${isFr ? 'Format' : 'Format'} : ${clean(task.format)}`, pageWidth - margin - 3, currentY + 11, { align: 'right' });
        if (task.estimated_hours) {
          doc.setFont('helvetica', 'normal');
          doc.text(`~${task.estimated_hours}h`, pageWidth - margin - 3, currentY + 16, { align: 'right' });
        }
        currentY += taskH + 2;
      });
    }

    checkPageBreak(55);
    addSectionTitle(
      isFr ? 'DIRECTION CRÉATIVE ET FAISABILITÉ' : 'CREATIVE DIRECTION & FEASIBILITY'
    );

    const directionW = (contentWidth - 4) / 2;
    addInfoBlock(
      isFr ? 'DIRECTION VISUELLE / ESTHÉTIQUE' : 'VISUAL / AESTHETIC DIRECTION',
      opp.recommended_visual_vibe,
      margin,
      currentY,
      directionW,
      25,
      [239, 246, 255],
      primaryBlue
    );
    addInfoBlock(
      isFr ? 'CLASSIFICATION' : 'CLASSIFICATION',
      opp.product_classification,
      margin + directionW + 4,
      currentY,
      directionW,
      25,
      [248, 250, 252],
      slateDark
    );
    currentY += 30;

    const scoreW = (contentWidth - 6) / 3;
    [
      [isFr ? 'Impact business' : 'Business impact', opp.impact_potential, primaryBlue],
      [isFr ? 'Innovation' : 'Innovation', opp.innovation_score, darkNavy],
      [isFr ? 'Faisabilité' : 'Feasibility', opp.feasibility_score, emeraldAccent]
    ].forEach(([label, score, color], i) => {
      const c = color as number[];
      addInfoBlock(
        String(label),
        `${score}/100`,
        margin + i * (scoreW + 3),
        currentY,
        scoreW,
        20,
        [248, 250, 252],
        c
      );
    });
    currentY += 25;

    // Generation traceability
    const generationContext = opp.generation_context || {};
    const targetProductName = generationContext.target_product_name || selectedSectorProduct?.name;
    const targetProductId = generationContext.target_product_id || selectedSectorProduct?.id;
    addInfoBlock(
      isFr ? 'TRAÇABILITÉ DE LA GÉNÉRATION' : 'GENERATION TRACEABILITY',
      isFr
        ? `Produit ciblé : ${clean(targetProductName)}\nID produit : ${clean(targetProductId)}\nMétier digital : ${activeDiscipline}\nLes opportunités ont été générées dans le contexte du produit sélectionné et du diagnostic de l’entreprise.`
        : `Target product: ${clean(targetProductName)}\nProduct ID: ${clean(targetProductId)}\nDigital craft: ${activeDiscipline}\nThe opportunities were generated in the context of the selected product and company diagnosis.`,
      margin,
      currentY,
      contentWidth,
      31,
      [255, 251, 235],
      amberAccent
    );
    currentY += 36;
  });

  // =========================================================
  // FINAL SYNTHESIS
  // =========================================================
  checkPageBreak(48);
  doc.setFillColor(darkNavy[0], darkNavy[1], darkNavy[2]);
  doc.rect(margin, currentY, contentWidth, 39, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(
    isFr ? 'SYNTHÈSE • DE L’OPPORTUNITÉ AU BRIEF' : 'SYNTHESIS • FROM OPPORTUNITY TO PROJECT BRIEF',
    margin + 6,
    currentY + 8
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(203, 213, 225);
  const finalText = isFr
    ? 'Chaque fiche relie explicitement l’entreprise, son bottleneck, le secteur, le produit/service spécialisé, ses touchpoints, frictions, contraintes et leviers ROI, puis le métier digital sélectionné. Le concept devient ainsi une proposition d’innovation compréhensible, traçable et directement transformable en brief de projet.'
    : 'Each sheet explicitly links the company, its bottleneck, sector, specialized product/service, touchpoints, frictions, constraints and ROI levers, then the selected digital craft. The concept becomes a traceable innovation proposal that can be directly transformed into a project brief.';
  drawWrapped(finalText, margin + 6, currentY + 15, contentWidth - 12, 7.2, 4);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  doc.text(
    isFr
      ? 'Étape suivante : sélectionner un concept et générer le cahier des charges détaillé.'
      : 'Next step: select a concept and generate the detailed project brief.',
    margin + 6,
    currentY + 34
  );

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    addFooter();
  }

  const cleanCompName = company.name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  doc.save(`certified_innovation_dossier_${cleanCompName}_${Date.now()}.pdf`);
}
