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
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // ~210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // ~297mm
  const margin = 14;
  const contentWidth = pageWidth - margin * 2; // ~182mm
  let currentY = margin;

  // Color Palette
  const primaryBlue = [37, 99, 235]; // #2563EB
  const darkNavy = [15, 23, 42]; // #0F172A
  const slateDark = [51, 65, 85]; // #334155
  const slateMuted = [100, 116, 139]; // #64748B
  const slateLight = [241, 245, 249]; // #F1F5F9
  const borderLight = [226, 232, 240]; // #E2E8F0
  const redAccent = [185, 28, 28]; // #B91C1C
  const emeraldAccent = [4, 120, 87]; // #047857

  const checkPageBreak = (neededHeight: number) => {
    if (currentY + neededHeight > pageHeight - 18) {
      addFooter();
      doc.addPage();
      currentY = margin + 8;
      addRunningHeader();
    }
  };

  const addRunningHeader = () => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text(
      isFr ? 'DOSSIER CERTIFIED-MARKET • 7 CONCEPTS CRÉATIFS & STRATÉGIQUES' : 'CERTIFIED-MARKET DOSSIER • 7 STRATEGIC & CREATIVE CONCEPTS',
      margin,
      10
    );

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text(
      `${company.name} (${company.country_name || company.country_id})`,
      pageWidth - margin,
      10,
      { align: 'right' }
    );

    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.setLineWidth(0.3);
    doc.line(margin, 12, pageWidth - margin, 12);
  };

  const addFooter = () => {
    const pageNum = doc.getNumberOfPages();
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text('CERTIFIED PROTOCOL • 0% COMMISSION ESCROW GUARANTEE', margin, pageHeight - 7);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text(
      isFr ? `Page ${pageNum}` : `Page ${pageNum}`,
      pageWidth - margin,
      pageHeight - 7,
      { align: 'right' }
    );
  };

  // ==========================================
  // PAGE 1: COVER & EXECUTIVE SYNTHESIS
  // ==========================================

  // Top Banner
  doc.setFillColor(darkNavy[0], darkNavy[1], darkNavy[2]);
  doc.rect(margin, currentY, contentWidth, 38, 'F');

  // Decorative blue bar
  doc.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  doc.rect(margin, currentY, 3, 38, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  doc.text(
    isFr ? 'CERTIFIED-MARKET • GUIDE DE SÉLECTION DE MISSION POUR CRÉATIF' : 'CERTIFIED-MARKET • CREATIVE MISSION SELECTION & CONCEPT DOSSIER',
    margin + 6,
    currentY + 8
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text(company.name.toUpperCase(), margin + 6, currentY + 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  const activeDiscipline = customDiscipline || skill?.name || (isFr ? 'Discipline Créative & Technique' : 'Creative & Technical Craft');
  doc.text(
    `${isFr ? 'Secteur :' : 'Sector:'} ${company.sector_name || company.sector_id}  |  ${isFr ? 'Pays :' : 'Country:'} ${company.country_name || company.country_id}  |  ${isFr ? 'Métier Cible :' : 'Target Craft:'} ${activeDiscipline}`,
    margin + 6,
    currentY + 26
  );

  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  const synthDate = new Date().toLocaleDateString(isFr ? 'fr-FR' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  doc.text(
    `${isFr ? 'Généré le :' : 'Generated on:'} ${synthDate}  |  ${isFr ? 'Statut :' : 'Status:'} VERIFIED BRIEF (7 CONCEPTS PRÊTS POUR PRODUCTION)`,
    margin + 6,
    currentY + 33
  );

  currentY += 44;

  // Enterprise Context Summary Cards
  const colW = (contentWidth - 4) / 2;

  // Problem Box
  doc.setFillColor(254, 242, 242); // red-50
  doc.setDrawColor(254, 202, 202); // red-200
  doc.rect(margin, currentY, colW, 28, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(redAccent[0], redAccent[1], redAccent[2]);
  doc.text(isFr ? 'GOULOT D\'ÉTRANGLEMENT / PROBLÈME IDENTIFIÉ' : 'IDENTIFIED BOTTLENECK / CHALLENGE', margin + 3, currentY + 5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
  const probText = company.problem_key_title || company.problem_title || (isFr ? 'Optimisation stratégique requise' : 'Strategic optimization required');
  const splitProb = doc.splitTextToSize(probText, colW - 6);
  doc.text(splitProb.slice(0, 2), margin + 3, currentY + 11);

  if (company.problem_solved) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    const splitObj = doc.splitTextToSize(`${isFr ? 'Objectif :' : 'Goal:'} ${company.problem_solved}`, colW - 6);
    doc.text(splitObj.slice(0, 2), margin + 3, currentY + 22);
  }

  // Mission Box
  doc.setFillColor(240, 249, 255); // blue-50
  doc.setDrawColor(186, 230, 253); // blue-200
  doc.rect(margin + colW + 4, currentY, colW, 28, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  doc.text(isFr ? 'MANDAT DE MISSION STRATÉGIQUE' : 'STRATEGIC EXECUTION MANDATE', margin + colW + 7, currentY + 5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
  const missText = company.mission_title || (isFr ? 'Expansion et leadership sectoriel' : 'Expansion & sector leadership');
  const splitMiss = doc.splitTextToSize(missText, colW - 6);
  doc.text(splitMiss.slice(0, 2), margin + colW + 7, currentY + 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
  doc.text(
    isFr ? 'Impact attendu : Valorisation marchande et accélération des conversions.' : 'Expected outcome: Market valuation & accelerated conversions.',
    margin + colW + 7,
    currentY + 22
  );

  currentY += 34;

  // Introduction / Decision Guide for Creative
  doc.setFillColor(slateLight[0], slateLight[1], slateLight[2]);
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.rect(margin, currentY, contentWidth, 18, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
  doc.text(
    isFr ? 'COMMENT UTILISER CE DOCUMENT POUR CHOISIR VOTRE MISSION :' : 'HOW TO USE THIS DOSSIER TO SELECT YOUR MISSION:',
    margin + 4,
    currentY + 5.5
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
  const guideText = isFr
    ? 'Ce dossier présente 7 opportunités concrètes et commandables. Chaque concept résout le goulot d\'étranglement de l\'entreprise tout en valorisant votre expertise créative. Consultez la matrice comparative ci-dessous, examinez les fiches détaillées, puis sélectionnez le concept le plus adapté à votre style et calendrier dans l\'application.'
    : 'This dossier outlines 7 tangible and actionable business opportunities. Each concept resolves the company bottleneck while highlighting your craft. Review the summary matrix below, inspect detailed dossiers, and select the concept matching your schedule and portfolio strengths in the app.';
  const splitGuide = doc.splitTextToSize(guideText, contentWidth - 8);
  doc.text(splitGuide, margin + 4, currentY + 10);

  currentY += 23;

  // Sector product context
  if (selectedSectorProduct) {
    checkPageBreak(38);
    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(191, 219, 254);
    doc.rect(margin, currentY, contentWidth, 34, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text(isFr ? 'PRODUIT / SERVICE SECTORIEL SOUS-JACENT' : 'UNDERLYING SECTOR PRODUCT / SERVICE', margin + 4, currentY + 6);
    doc.setFontSize(10);
    doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
    doc.text(selectedSectorProduct.name, margin + 4, currentY + 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    doc.text(doc.splitTextToSize(selectedSectorProduct.description, contentWidth - 8).slice(0, 2), margin + 4, currentY + 18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text(isFr ? 'Normes :' : 'Standards:', margin + 4, currentY + 29);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    doc.text(doc.splitTextToSize(selectedSectorProduct.regulatory_standards.join(' • '), contentWidth - 30).slice(0, 1), margin + 25, currentY + 29);
    currentY += 39;
  }

  // ==========================================
  // COMPARATIVE MATRIX TABLE
  // ==========================================
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
  doc.text(isFr ? 'MATRICE COMPARATIVE DES 7 CONCEPTS' : 'COMPARATIVE MATRIX OF THE 7 CONCEPTS', margin, currentY);

  currentY += 4;

  // Table Header
  const headers = [
    { label: '#', w: 8, align: 'center' },
    { label: isFr ? 'Nom du Concept & Classification' : 'Concept Name & Type', w: 64, align: 'left' },
    { label: isFr ? 'Angle Métier' : 'Craft Angle', w: 50, align: 'left' },
    { label: isFr ? 'Impact' : 'Impact', w: 16, align: 'center' },
    { label: isFr ? 'Innov.' : 'Innov.', w: 16, align: 'center' },
    { label: isFr ? 'Tâches' : 'Tasks', w: 28, align: 'center' }
  ];

  doc.setFillColor(darkNavy[0], darkNavy[1], darkNavy[2]);
  doc.rect(margin, currentY, contentWidth, 7, 'F');

  let curX = margin;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(255, 255, 255);
  headers.forEach(h => {
    if (h.align === 'center') {
      doc.text(h.label, curX + h.w / 2, currentY + 4.8, { align: 'center' });
    } else {
      doc.text(h.label, curX + 2, currentY + 4.8);
    }
    curX += h.w;
  });

  currentY += 7;

  // Table Rows
  opportunities.forEach((opp, i) => {
    const isEven = i % 2 === 0;
    const rowHeight = 11;

    doc.setFillColor(isEven ? 255 : 248, isEven ? 255 : 250, isEven ? 255 : 252);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.rect(margin, currentY, contentWidth, rowHeight, 'FD');

    let rx = margin;

    // # Index
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text(`#${i + 1}`, rx + 4, currentY + 7, { align: 'center' });
    rx += 8;

    // Name + Classification
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
    const nameLine = opp.name.length > 34 ? opp.name.substring(0, 32) + '...' : opp.name;
    doc.text(nameLine, rx + 2, currentY + 4.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text(opp.product_classification || 'SPECIALIZED SERVICE', rx + 2, currentY + 8.5);
    rx += 64;

    // Craft Angle
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    const angleLine = opp.creative_skill_angle.length > 42
      ? opp.creative_skill_angle.substring(0, 40) + '...'
      : opp.creative_skill_angle;
    doc.text(angleLine, rx + 2, currentY + 6.5);
    rx += 50;

    // Impact
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text(`${opp.impact_potential}/100`, rx + 8, currentY + 6.8, { align: 'center' });
    rx += 16;

    // Innovation
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
    doc.text(`${opp.innovation_score}/100`, rx + 8, currentY + 6.8, { align: 'center' });
    rx += 16;

    // Tasks Count & Scope
    const taskCount = opp.creative_tasks?.length || 4;
    const totalHours = opp.creative_tasks?.reduce((acc, t) => acc + (t.estimated_hours || 0), 0) || 0;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(emeraldAccent[0], emeraldAccent[1], emeraldAccent[2]);
    doc.text(`${taskCount} ${isFr ? 'tâches' : 'tasks'}${totalHours > 0 ? ` (~${totalHours}h)` : ''}`, rx + 14, currentY + 6.8, { align: 'center' });

    currentY += rowHeight;
  });

  currentY += 8;

  // ==========================================
  // DETAILED CONCEPT DOSSIERS (7 Concepts)
  // ==========================================
  opportunities.forEach((opp, index) => {
    // Each detailed concept starts on a new page or well-spaced block
    checkPageBreak(85);

    // Section Header Box
    doc.setFillColor(darkNavy[0], darkNavy[1], darkNavy[2]);
    doc.rect(margin, currentY, contentWidth, 14, 'F');

    // Blue badge for number
    doc.setFillColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.rect(margin, currentY, 14, 14, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text(`0${index + 1}`, margin + 7, currentY + 9.5, { align: 'center' });

    // Concept Title & Classification
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(255, 255, 255);
    const titleText = opp.name.toUpperCase();
    doc.text(titleText, margin + 17, currentY + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(203, 213, 225);
    doc.text(
      `${opp.product_classification}  |  ${opp.tagline}`,
      margin + 17,
      currentY + 11
    );

    // Scores on the right
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(
      `${isFr ? 'Impact :' : 'Impact:'} ${opp.impact_potential}/100  |  Innov: ${opp.innovation_score}/100`,
      pageWidth - margin - 3,
      currentY + 8.5,
      { align: 'right' }
    );

    currentY += 16;

    // 3 Strategic Pillars Grid
    const pillarW = (contentWidth - 4) / 3;
    const pillarH = 24;

    // Pillar 1: Trade Angle
    doc.setFillColor(slateLight[0], slateLight[1], slateLight[2]);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.rect(margin, currentY, pillarW, pillarH, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text(isFr ? 'ANGLE D\'EXÉCUTION MÉTIER' : 'TRADE EXECUTION ANGLE', margin + 2.5, currentY + 4.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    const splitAngle = doc.splitTextToSize(opp.creative_skill_angle, pillarW - 5);
    doc.text(splitAngle.slice(0, 4), margin + 2.5, currentY + 9);

    // Pillar 2: Problem Solution
    doc.setFillColor(254, 242, 242);
    doc.setDrawColor(254, 202, 202);
    doc.rect(margin + pillarW + 2, currentY, pillarW, pillarH, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(redAccent[0], redAccent[1], redAccent[2]);
    doc.text(isFr ? 'RÉSOLUTION DU GOULOT' : 'PROBLEM RESOLUTION', margin + pillarW + 4.5, currentY + 4.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    const splitSol = doc.splitTextToSize(opp.how_it_solves_problem, pillarW - 5);
    doc.text(splitSol.slice(0, 4), margin + pillarW + 4.5, currentY + 9);

    // Pillar 3: Mission Alignment
    doc.setFillColor(240, 249, 255);
    doc.setDrawColor(186, 230, 253);
    doc.rect(margin + (pillarW * 2) + 4, currentY, pillarW, pillarH, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text(isFr ? 'ALIGNEMENT MISSION' : 'MISSION ALIGNMENT', margin + (pillarW * 2) + 6.5, currentY + 4.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    const splitAlign = doc.splitTextToSize(opp.how_it_supports_mission, pillarW - 5);
    doc.text(splitAlign.slice(0, 4), margin + (pillarW * 2) + 6.5, currentY + 9);

    currentY += pillarH + 3;

    // Modular Tasks Section (if available)
    if (opp.creative_tasks && opp.creative_tasks.length > 0) {
      checkPageBreak(30);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
      doc.text(
        isFr ? 'TÂCHES CRÉATIVES MODULAIRES & LIVRABLES SPÉCIFIQUES :' : 'MODULAR CREATIVE TASKS & SPECIFIC DELIVERABLES:',
        margin,
        currentY + 2
      );

      currentY += 4;

      const numTasks = opp.creative_tasks.length;
      const taskCardW = (contentWidth - ((Math.min(numTasks, 4) - 1) * 2)) / Math.min(numTasks, 4);

      opp.creative_tasks.slice(0, 4).forEach((task, tIdx) => {
        const tx = margin + tIdx * (taskCardW + 2);
        const cardH = 20;

        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
        doc.rect(tx, currentY, taskCardW, cardH, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
        const splitTaskName = doc.splitTextToSize(task.task_name, taskCardW - 4);
        doc.text(splitTaskName.slice(0, 1), tx + 2, currentY + 4.5);

        if (task.estimated_hours) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(6);
          doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
          doc.text(`~${task.estimated_hours}h`, tx + taskCardW - 2, currentY + 4.5, { align: 'right' });
        }

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(5.5);
        doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
        const splitRat = doc.splitTextToSize(task.trade_rationale || task.deliverable, taskCardW - 4);
        doc.text(splitRat.slice(0, 2), tx + 2, currentY + 8.5);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(5.5);
        doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
        doc.text(`${isFr ? 'Format :' : 'Format:'} ${task.format || 'Standard'}`, tx + 2, currentY + 17.5);
      });

      currentY += 23;
    }

    // Specifications & Aesthetic Direction
    checkPageBreak(18);

    doc.setFillColor(slateLight[0], slateLight[1], slateLight[2]);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.rect(margin, currentY, contentWidth, 14, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(darkNavy[0], darkNavy[1], darkNavy[2]);
    doc.text(isFr ? 'LIVRABLES CLÉS :' : 'KEY DELIVERABLES:', margin + 3, currentY + 4.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    const feats = opp.key_features ? opp.key_features.join(' • ') : '';
    const splitFeats = doc.splitTextToSize(feats, contentWidth - 6);
    doc.text(splitFeats.slice(0, 1), margin + 3, currentY + 8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
    doc.text(isFr ? 'DIRECTION VISUELLE & ESTHÉTIQUE :' : 'VISUAL & AESTHETIC DIRECTION:', margin + 3, currentY + 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    const vibe = opp.recommended_visual_vibe || (isFr ? 'Design épuré et contemporain' : 'Clean and contemporary aesthetic');
    doc.text(vibe.substring(0, 95), margin + 52, currentY + 12);

    currentY += 18;
  });

  // ==========================================
  // FINAL PAGE: SUMMARY & CONTRACTUAL SIGN-OFF NOTE
  // ==========================================
  checkPageBreak(40);

  doc.setFillColor(darkNavy[0], darkNavy[1], darkNavy[2]);
  doc.rect(margin, currentY, contentWidth, 30, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(
    isFr ? 'PASSEZ À L\'ACTION • CRÉEZ LE CAHIER DES CHARGES (ÉTAPE 03)' : 'TAKE ACTION • CREATE PROJECT BRIEF (STEP 03)',
    margin + 6,
    currentY + 8
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(203, 213, 225);
  const closingText = isFr
    ? 'Une fois votre choix arrêté sur l\'un de ces 7 concepts, cliquez sur "Choisir ce Concept & Créer le Brief" dans l\'application pour générer automatiquement le cahier des charges, les jalons de livraison et verrouiller le séquestre financier à 0% de frais.'
    : 'Once you select one of these 7 concepts, click "Choose this Concept & Create Brief" in the application to automatically generate the project specifications, delivery milestones, and lock in the 0% commission escrow payment.';
  const splitClosing = doc.splitTextToSize(closingText, contentWidth - 12);
  doc.text(splitClosing, margin + 6, currentY + 15);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(primaryBlue[0], primaryBlue[1], primaryBlue[2]);
  doc.text('CERTIFIED MARKETPLACE ESCROW • 100% INTELLECTUAL PROPERTY PROTECTION', margin + 6, currentY + 26);

  // Add footer to all generated pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    addFooter();
  }

  // Generate clean filename
  const cleanCompName = company.name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  const filename = `certified_concepts_${cleanCompName}_${Date.now()}.pdf`;
  doc.save(filename);
}
