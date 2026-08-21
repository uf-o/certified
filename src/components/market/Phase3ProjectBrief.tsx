import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';
import {
  FileText,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Zap,
  Plus,
  Trash2,
  Calendar,
  Building2,
  Sparkles,
  Download,
  Share2,
  ShieldCheck
} from 'lucide-react';

export const Phase3ProjectBrief: React.FC = () => {
  const {
    projectBrief,
    setProjectBrief,
    selectedCompany,
    selectedOpportunity,
    setMarketPhase,
    addToast
  } = useApp();

  const [newDeliverableTitle, setNewDeliverableTitle] = useState('');
  const [newDeliverableFormat, setNewDeliverableFormat] = useState('');
  const [newDeliverableHours, setNewDeliverableHours] = useState(12);

  if (!projectBrief || !selectedOpportunity) {
    return (
      <div className="bg-white border border-[#E2E8F0] p-12 text-center shadow-sm">
        <FileText className="w-12 h-12 text-[#94A3B8] mx-auto mb-3" />
        <h3 className="font-display font-black text-xl text-[#0F172A] uppercase tracking-tight">Aucun Brief Projet Actif</h3>
        <p className="text-xs font-mono text-[#64748B] mt-1 uppercase">Veuillez sélectionner une opportunité dans l'Étape 02 pour construire un brief.</p>
        <button
          onClick={() => setMarketPhase(2)}
          className="mt-4 px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-black uppercase tracking-wider shadow-sm cursor-pointer"
        >
          Retour à l'Étape 02
        </button>
      </div>
    );
  }

  const handleAddDeliverable = () => {
    if (!newDeliverableTitle.trim()) return;
    const newDeliv = {
      id: `deliv_${Date.now()}`,
      title: newDeliverableTitle,
      description: 'Package de livrable vérifié certifié',
      format: newDeliverableFormat || 'Asset Numérique / Spécification JSON',
      estimated_hours: Number(newDeliverableHours) || 10,
      status: 'pending' as const
    };

    setProjectBrief({
      ...projectBrief,
      deliverables: [...projectBrief.deliverables, newDeliv]
    });
    setNewDeliverableTitle('');
    setNewDeliverableFormat('');
    addToast('success', 'Livrable Ajouté', 'Nouveau lot de travail ajouté au cahier des charges.');
  };

  const handleRemoveDeliverable = (id: string) => {
    setProjectBrief({
      ...projectBrief,
      deliverables: projectBrief.deliverables.filter(d => d.id !== id)
    });
  };

  const handleExportBriefJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectBrief, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `brief_${selectedCompany?.name || 'enterprise'}_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addToast('info', 'Brief Exporté', 'Téléchargement du fichier JSON du brief projet.');
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-white border border-[#E2E8F0] p-6 lg:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5 mb-5">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-[#2563EB] uppercase tracking-widest mb-1.5 font-black">
              <OfficialCertificationBadge size="xs" />
              <span>ÉTAPE 03 / 05 — CAHIER DES CHARGES & BRIEF D'EXÉCUTION</span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-display font-black text-[#0F172A] uppercase tracking-tighter leading-none">
              {projectBrief.title}
            </h1>
            <p className="text-xs text-[#64748B] font-mono mt-1 uppercase">
              ENTREPRISE : {selectedCompany?.name} • OPPORTUNITÉ CIBLE : {selectedOpportunity.name}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setMarketPhase(2)}
              className="flex items-center space-x-1.5 text-xs font-mono uppercase font-bold text-[#475569] hover:text-[#0F172A] border border-[#CBD5E1] px-3 py-2 bg-[#F8FAFC] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Concepts (02)</span>
            </button>

            <button
              onClick={handleExportBriefJson}
              className="flex items-center space-x-1.5 text-xs font-mono uppercase font-bold text-[#1E293B] hover:bg-[#E2E8F0] border border-[#CBD5E1] px-3 py-2 bg-[#F1F5F9] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        {/* Narrative Strategy Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0]">
            <span className="text-[9px] text-[#2563EB] uppercase font-black block mb-1">
              Goulot d'Étranglement Entreprise
            </span>
            <p className="text-[#0F172A] font-bold">
              {projectBrief.problem_statement}
            </p>
          </div>

          <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0]">
            <span className="text-[9px] text-[#2563EB] uppercase font-black block mb-1">
              Mandat de Mission Stratégique
            </span>
            <p className="text-[#0F172A] font-bold">
              {projectBrief.mission_statement}
            </p>
          </div>

          <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0]">
            <span className="text-[9px] text-[#2563EB] uppercase font-black block mb-1">
              Impact & Taux Horaire Estimé
            </span>
            <p className="text-[#0F172A] font-bold">
              ${projectBrief.estimated_rate_per_hour}/heure • {projectBrief.total_estimated_hours} Heures Prévues
            </p>
          </div>
        </div>
      </div>

      {/* Deliverables Breakdown List */}
      <div className="bg-white border border-[#E2E8F0] p-6 lg:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-2xl font-display font-black text-[#0F172A] uppercase tracking-tight">
              Lots de Travail & Livrables Certifiés
            </h2>
            <p className="text-xs text-[#64748B] font-mono mt-0.5">
              Spécifications exactes et formats attendus pour l'exécution du contrat.
            </p>
          </div>

          <span className="text-xs font-mono bg-[#2563EB]/10 text-[#2563EB] px-3 py-1 border border-[#2563EB]/30 font-black uppercase tracking-wider">
            {projectBrief.deliverables.length} Livrables
          </span>
        </div>

        <div className="space-y-3">
          {projectBrief.deliverables.map((deliv, idx) => (
            <div
              key={deliv.id || idx}
              className="bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs hover:border-[#2563EB] transition-colors"
            >
              <div className="flex items-start space-x-3">
                <span className="text-xs font-black text-[#2563EB] mt-0.5">
                  #{String(idx + 1).padStart(2, '0')}
                </span>
                <div>
                  <h4 className="font-bold text-sm text-[#0F172A] uppercase">
                    {deliv.title}
                  </h4>
                  <p className="text-[#64748B] text-xs mt-0.5">
                    {deliv.description}
                  </p>
                  <div className="flex items-center space-x-3 text-[11px] text-[#475569] mt-2">
                    <span className="bg-white px-2 py-0.5 border border-[#CBD5E1] text-[#2563EB] font-bold">
                      Format: {deliv.format}
                    </span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-[#64748B]" />
                      <span>{deliv.estimated_hours}h estimées</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 self-end md:self-center">
                <button
                  onClick={() => handleRemoveDeliverable(deliv.id)}
                  className="p-2 text-[#94A3B8] hover:text-red-600 cursor-pointer transition-colors"
                  title="Supprimer le livrable"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add custom deliverable form */}
        <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0] space-y-3 font-mono text-xs">
          <span className="text-[10px] text-[#2563EB] uppercase font-black tracking-wider block">
            + Ajouter un Lot de Livrable Spécifique
          </span>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5">
              <input
                type="text"
                value={newDeliverableTitle}
                onChange={e => setNewDeliverableTitle(e.target.value)}
                placeholder="Intitulé du livrable..."
                className="w-full p-2.5 bg-white border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              />
            </div>
            <div className="md:col-span-4">
              <input
                type="text"
                value={newDeliverableFormat}
                onChange={e => setNewDeliverableFormat(e.target.value)}
                placeholder="Format (ex: Figma Design System, 4K Master, React Component...)"
                className="w-full p-2.5 bg-white border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              />
            </div>
            <div className="md:col-span-2">
              <input
                type="number"
                value={newDeliverableHours}
                onChange={e => setNewDeliverableHours(Number(e.target.value))}
                placeholder="Heures"
                className="w-full p-2.5 bg-white border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              />
            </div>
            <div className="md:col-span-1">
              <button
                onClick={handleAddDeliverable}
                className="w-full h-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black uppercase text-xs flex items-center justify-center cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* CTA Proceed to Phase 4 (Post Studio) */}
        <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs font-mono text-[#64748B]">
            Étape suivante : Génération des 3 angles de publication X et prévisualisation officielle.
          </div>

          <button
            id="btn-proceed-to-phase4"
            onClick={() => setMarketPhase(4)}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-black text-xs uppercase tracking-wider shadow-sm flex items-center justify-center space-x-2 transition-all cursor-pointer"
          >
            <span>PASSER AU POST STUDIO X (ÉTAPE 04)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
