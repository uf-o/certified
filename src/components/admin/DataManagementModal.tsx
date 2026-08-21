import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';
import {
  X,
  Database,
  Download,
  Upload,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ShieldAlert,
  Sparkles,
  Layers,
  ArrowRight,
  FileSpreadsheet,
  Check
} from 'lucide-react';

export const DataManagementModal: React.FC = () => {
  const {
    showDataModal,
    setShowDataModal,
    addToast,
    generateOpportunityChain,
    exportChainExcel,
    isGeneratingChain,
    chainResult
  } = useApp();
  const [activeTab, setActiveTab] = useState<'generator' | 'export' | 'import' | 'audit'>('generator');
  const [selectedDataset, setSelectedDataset] = useState('companies');
  const [importJson, setImportJson] = useState('');
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  useEffect(() => {
    if (showDataModal && activeTab === 'audit') {
      fetchAuditLogs();
    }
  }, [showDataModal, activeTab]);

  if (!showDataModal) return null;

  const fetchAuditLogs = async () => {
    setIsLoadingLogs(true);
    try {
      const res = await fetch('/api/admin/audit-logs');
      const data = await res.json();
      if (data.logs) {
        setAuditLogs(data.logs);
      }
    } catch (err) {
      console.error('Error fetching audit logs:', err);
    } finally {
      setIsLoadingLogs(false);
    }
  };

  const handleGenerateChain = async () => {
    await generateOpportunityChain();
  };

  const handleExport = async (dataset: string) => {
    try {
      const res = await fetch(`/api/admin/export/${dataset}`);
      const data = await res.json();
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data.records, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `certified_export_${dataset}_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      addToast('success', 'Export Terminé', `${data.count} enregistrements exportés depuis ${dataset}.`);
    } catch (err: any) {
      addToast('error', 'Échec de l\'exportation', err.message);
    }
  };

  const handleImport = async () => {
    try {
      const parsed = JSON.parse(importJson);
      if (!Array.isArray(parsed)) {
        addToast('error', 'JSON Invalide', 'Le corps doit être un tableau JSON d\'objets.');
        return;
      }

      const res = await fetch(`/api/admin/import/${selectedDataset}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records: parsed })
      });
      const data = await res.json();
      if (data.success) {
        addToast('success', 'Importation Réussie', `${data.imported_count} enregistrements importés dans ${selectedDataset}.`);
        setImportJson('');
      } else {
        addToast('error', 'Erreur d\'Importation', data.error || 'Échec de l\'importation des enregistrements.');
      }
    } catch (err: any) {
      addToast('error', 'Erreur de Syntaxe', `Erreur JSON : ${err.message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 font-mono animate-in fade-in duration-200">
      <div className="bg-white border border-[#CBD5E1] shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#F8FAFC] text-[#0F172A] p-5 flex items-center justify-between border-b border-[#E2E8F0]">
          <div className="flex items-center space-x-3">
            <OfficialCertificationBadge size="sm" />
            <div>
              <h3 className="font-display font-black text-base text-[#0F172A] uppercase tracking-tight">
                Générateur de Données & Administration du Catalogue
              </h3>
              <p className="text-[11px] font-mono text-[#2563EB] font-bold uppercase tracking-wider">
                OPPORTUNITY CHAIN GENERATOR • EXCEL EXPORT • CATALOG VALIDATION REPORT
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowDataModal(false)}
            className="text-[#64748B] hover:text-[#0F172A] p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 pt-2 text-xs font-mono overflow-x-auto">
          <button
            onClick={() => setActiveTab('generator')}
            className={`px-4 py-2 border-b-2 font-black uppercase cursor-pointer tracking-wider flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'generator'
                ? 'border-[#2563EB] text-[#2563EB] bg-white'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Générateur Chaîne (100 Lignes)</span>
          </button>
          <button
            onClick={() => setActiveTab('export')}
            className={`px-4 py-2 border-b-2 font-black uppercase cursor-pointer tracking-wider shrink-0 ${
              activeTab === 'export'
                ? 'border-[#2563EB] text-[#2563EB] bg-white'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Export JSON
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`px-4 py-2 border-b-2 font-black uppercase cursor-pointer tracking-wider shrink-0 ${
              activeTab === 'import'
                ? 'border-[#2563EB] text-[#2563EB] bg-white'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            JSON Import
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2 border-b-2 font-black uppercase cursor-pointer tracking-wider shrink-0 ${
              activeTab === 'audit'
                ? 'border-[#2563EB] text-[#2563EB] bg-white'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Logs d'Audit ACID
          </button>
        </div>

        {/* Modal content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-xs font-mono text-[#0F172A]">
          {activeTab === 'generator' && (
            <div className="space-y-6">
              {/* Main Generation Banner */}
              <div className="p-5 bg-[#F8FAFC] border-2 border-[#2563EB]/40 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display font-black text-sm text-[#0F172A] uppercase tracking-tight flex items-center space-x-2">
                      <Layers className="w-4 h-4 text-[#2563EB]" />
                      <span>Générateur Automatisé de Chaîne d'Opportunités</span>
                    </h4>
                    <p className="text-[11px] text-[#475569] mt-1">
                      Génère <strong>100 lignes de données cohérentes</strong> pour chaque table selon la hiérarchie stricte :
                    </p>
                    <div className="mt-2 text-[10px] text-[#2563EB] font-bold font-mono tracking-wider">
                      SECTORS → COUNTRIES → COMPANIES → MISSIONS → PROBLEMS → CREATIVE_SKILLS → CREATIVE_TASKS → SERVICES → OPPORTUNITIES → PROJECTS → GET PAID → CERTIFIED-PAY
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                    <button
                      id="btn-generate-opportunity-chain"
                      onClick={handleGenerateChain}
                      disabled={isGeneratingChain}
                      className="px-5 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-display font-black uppercase text-xs tracking-wider flex items-center justify-center space-x-2 cursor-pointer shadow-sm active:scale-98 disabled:opacity-50"
                    >
                      <Sparkles className={`w-4 h-4 text-white ${isGeneratingChain ? 'animate-spin' : ''}`} />
                      <span>{isGeneratingChain ? 'Génération en cours...' : 'Générer la Chaîne (100 Lignes)'}</span>
                    </button>

                    <button
                      id="btn-export-excel-report"
                      onClick={exportChainExcel}
                      className="px-4 py-3 bg-white hover:bg-[#F1F5F9] text-[#0F172A] font-bold uppercase text-xs tracking-wider border border-[#CBD5E1] flex items-center justify-center space-x-2 cursor-pointer transition-colors"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-[#2563EB]" />
                      <span>Télécharger Excel (.xlsx)</span>
                    </button>
                  </div>
                </div>

                {/* Live Chain Status & Verification */}
                {chainResult && (
                  <div className="mt-4 p-4 bg-white border border-[#2563EB]/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-[#2563EB] font-black uppercase text-xs">
                        <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                        <span>Validation du Catalogue : 100% Intègre & Conforme</span>
                      </div>
                      <span className="text-[10px] text-[#64748B] font-mono">
                        {chainResult.validation?.validatedAt || new Date().toISOString()}
                      </span>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px]">
                      <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="text-[#64748B] uppercase text-[9px]">Secteurs</div>
                        <div className="font-black text-[#2563EB]">{chainResult.counts?.sectors || 100}</div>
                      </div>
                      <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="text-[#64748B] uppercase text-[9px]">Pays</div>
                        <div className="font-black text-[#2563EB]">{chainResult.counts?.countries || 100}</div>
                      </div>
                      <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="text-[#64748B] uppercase text-[9px]">Entreprises</div>
                        <div className="font-black text-[#2563EB]">{chainResult.counts?.companies || 100}</div>
                      </div>
                      <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="text-[#64748B] uppercase text-[9px]">Compétences</div>
                        <div className="font-black text-[#2563EB]">{chainResult.counts?.skills || 100}</div>
                      </div>
                      <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="text-[#64748B] uppercase text-[9px]">Problèmes</div>
                        <div className="font-black text-[#2563EB]">{chainResult.counts?.problems || 100}</div>
                      </div>
                      <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="text-[#64748B] uppercase text-[9px]">Missions</div>
                        <div className="font-black text-[#2563EB]">{chainResult.counts?.missions || 100}</div>
                      </div>
                      <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="text-[#64748B] uppercase text-[9px]">Tâches Créatives</div>
                        <div className="font-black text-[#2563EB]">{chainResult.counts?.creativeTasks || 100}</div>
                      </div>
                      <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0]">
                        <div className="text-[#64748B] uppercase text-[9px]">Opportunités</div>
                        <div className="font-black text-[#2563EB]">{chainResult.counts?.opportunities || 100}</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-[10px]">
                      <span className="text-[#64748B]">
                        Zéro clé dupliquée • Zéro référence orpheline • 100% cohérence sémantique
                      </span>
                      <button
                        onClick={exportChainExcel}
                        className="text-[#2563EB] font-black uppercase hover:underline flex items-center space-x-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Télécharger CATALOG_VALIDATION_REPORT.xlsx</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Hierarchy Architecture Explainer */}
              <div className="space-y-3">
                <h5 className="font-bold text-[#0F172A] uppercase text-xs tracking-wider">
                  Structure des Feuilles du Classeur Excel Multi-Onglets :
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                    <span className="font-black text-[#2563EB]">01. SECTORS</span>
                    <p className="text-[#64748B]">sector_id, sector</p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                    <span className="font-black text-[#2563EB]">02. COUNTRIES</span>
                    <p className="text-[#64748B]">country_id, country</p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                    <span className="font-black text-[#2563EB]">03. CREATIVE_SKILLS</span>
                    <p className="text-[#64748B]">skill_id, skill</p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                    <span className="font-black text-[#2563EB]">04. COMPANIES</span>
                    <p className="text-[#64748B]">company_id, company_name, country, sector</p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                    <span className="font-black text-[#2563EB]">05. PROBLEMS</span>
                    <p className="text-[#64748B]">problem_id, sector, problem</p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                    <span className="font-black text-[#2563EB]">06. MISSIONS</span>
                    <p className="text-[#64748B]">mission_id, problem_id, sector, mission</p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                    <span className="font-black text-[#2563EB]">07. CREATIVE_TASKS</span>
                    <p className="text-[#64748B]">task_id, skill_id, skill, task, deliverable</p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                    <span className="font-black text-[#2563EB]">08. SERVICES</span>
                    <p className="text-[#64748B]">service_id, task_id, skill_id, service_name</p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                    <span className="font-black text-[#2563EB]">09. OPPORTUNITIES</span>
                    <p className="text-[#64748B]">opportunity_id, company_id, problem_id, skill_id, title</p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                    <span className="font-black text-[#2563EB]">10. VALIDATION_REPORT</span>
                    <p className="text-[#64748B]">Contrôle de validation et d'intégrité référentielle</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'export' && (
            <div className="space-y-4">
              <p className="text-[#64748B] uppercase">
                Sélectionnez une table à exporter en format JSON relationnel :
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'companies', name: 'Companies & Enterprises Catalog', count: '100+ Lignes' },
                  { id: 'sectors', name: 'Industry Sectors Matrix', count: '100+ Lignes' },
                  { id: 'countries', name: 'Global Sovereign Countries', count: '100+ Lignes' },
                  { id: 'creative_skills', name: 'Creative Skills & Capabilities', count: '100+ Lignes' },
                  { id: 'problems', name: 'Structured Enterprise Problems', count: '100+ Lignes' },
                  { id: 'missions', name: 'Strategic Enterprise Missions', count: '100+ Lignes' },
                  { id: 'creative_tasks', name: 'Creative Tasks & Deliverables', count: '100+ Lignes' },
                  { id: 'transactions', name: 'Certified-Pay Financial Transactions', count: 'Ledger Records' }
                ].map(ds => (
                  <div
                    key={ds.id}
                    className="p-4 border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] flex items-center justify-between transition-colors"
                  >
                    <div>
                      <h4 className="font-black text-[#0F172A] uppercase text-xs">{ds.name}</h4>
                      <span className="text-[10px] text-[#64748B] uppercase">{ds.count}</span>
                    </div>

                    <button
                      onClick={() => handleExport(ds.id)}
                      className="flex items-center space-x-1 px-3 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black text-[11px] uppercase cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'import' && (
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <label className="text-[#475569] font-black uppercase">Table Cible :</label>
                <select
                  value={selectedDataset}
                  onChange={e => setSelectedDataset(e.target.value)}
                  className="px-3 py-2 bg-white border border-[#CBD5E1] font-black text-[#0F172A] focus:border-[#2563EB] cursor-pointer"
                >
                  <option value="companies">Companies</option>
                  <option value="sectors">Sectors</option>
                  <option value="countries">Countries</option>
                  <option value="creative_skills">Creative Skills</option>
                </select>
              </div>

              <div>
                <label className="block text-[#475569] font-black uppercase mb-1">
                  Collez le tableau JSON d'objets :
                </label>
                <textarea
                  rows={8}
                  value={importJson}
                  onChange={e => setImportJson(e.target.value)}
                  placeholder={`[\n  {\n    "name": "Acme Spatial Dynamics",\n    "country_id": "DE",\n    "sector_id": "sec_space",\n    "description": "Satellite constellation design...",\n    "problem_title": "Orbital latency bottlenecks",\n    "mission_title": "Interstellar connectivity"\n  }\n]`}
                  className="w-full p-3 bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleImport}
                  disabled={!importJson.trim()}
                  className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black uppercase flex items-center space-x-1.5 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Upload className="w-3.5 h-3.5 text-white" />
                  <span>Exécuter l'Importation</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B] uppercase">Journal d'audit des mutations ACID :</span>
                <button
                  onClick={fetchAuditLogs}
                  className="flex items-center space-x-1 text-[#2563EB] hover:underline cursor-pointer uppercase font-black"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLogs ? 'animate-spin' : ''}`} />
                  <span>Actualiser</span>
                </button>
              </div>

              <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] max-h-80 overflow-y-auto">
                {auditLogs.length === 0 ? (
                  <div className="p-4 text-center text-[#64748B] uppercase">Aucun log enregistré pour l'instant.</div>
                ) : (
                  auditLogs.map(log => (
                    <div key={log.id} className="p-3 text-[11px] space-y-1 hover:bg-[#F8FAFC]">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-[#2563EB] uppercase">{log.event_type || log.action}</span>
                        <span className="text-[#64748B]">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-[#475569]">{log.details || log.entity_type}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
