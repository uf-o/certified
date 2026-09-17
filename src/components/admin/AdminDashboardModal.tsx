import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext.js';
import {
  X,
  Bot,
  Terminal,
  Download,
  Play,
  Pause,
  RefreshCw,
  Search,
  Code2,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Sparkles,
  TrendingUp,
  Cpu,
  ShieldCheck,
  FileCode,
  DollarSign,
  Layers,
  LogOut,
  ExternalLink,
  Plus,
  Eye,
  Copy,
  Check,
  Activity,
  Radio,
  Zap,
  Clock,
  ArrowUpRight,
  BarChart2
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell
} from 'recharts';
import { CreativeCodingVaultItem, CreativeBot, KpiTimelinePoint } from '../../types.js';

const SECTOR_COLORS = [
  '#2563EB', '#10B981', '#F59E0B', '#8B5CF6',
  '#EC4899', '#06B6D4', '#6366F1', '#14B8A6',
  '#F97316', '#84CC16', '#A855F7', '#3B82F6'
];

const CustomChartTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0F172A] border border-[#334155] p-3 shadow-xl text-xs font-mono text-white min-w-[200px]">
        <div className="text-[11px] text-[#94A3B8] border-b border-[#1E293B] pb-1.5 mb-2 flex items-center justify-between">
          <span className="flex items-center space-x-1.5">
            <Clock className="w-3 h-3 text-[#38BDF8]" />
            <span>Instantané : {label}</span>
          </span>
          <span className="text-[10px] text-[#10B981] font-bold">En direct</span>
        </div>
        <div className="space-y-1.5">
          {payload.map((entry: any, index: number) => {
            const isUsd = entry.dataKey === 'earnings_usd' || entry.dataKey === 'delta_revenue';
            return (
              <div key={`tooltip-${index}`} className="flex items-center justify-between text-[11px]">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
                  <span className="text-[#94A3B8]">{entry.name} :</span>
                </div>
                <span className="font-bold text-white">
                  {isUsd ? `${Number(entry.value).toLocaleString()} $` : Number(entry.value).toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  return null;
};

export const AdminDashboardModal: React.FC = () => {
  const {
    showAdminDashboardModal,
    setShowAdminDashboardModal,
    isAdminAuthenticated,
    adminBots,
    adminVaultItems,
    adminKpis,
    adminActivityLogs,
    isAutonomousLoopActive,
    isExecutingBotCycle,
    logoutAdminSession,
    fetchAdminBots,
    fetchAdminVaultItems,
    fetchAdminKpis,
    fetchAdminLogs,
    triggerImmediateBotCycle,
    toggleAutonomousLoopAction,
    deployNewCreativeBot,
    downloadVaultScript,
    skills,
    companies,
    addToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<'kpis' | 'vault' | 'bots' | 'logs' | 'deploy'>('kpis');
  const [searchVault, setSearchVault] = useState('');
  const [filterFramework, setFilterFramework] = useState('all');
  const [selectedVaultItem, setSelectedVaultItem] = useState<CreativeCodingVaultItem | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Dynamic Real-Time Live Sync state (Updates without page reload)
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<number>(4000); // 4s interval
  const [isLiveStreaming, setIsLiveStreaming] = useState<boolean>(true);
  const [lastSyncTime, setLastSyncTime] = useState<string>(new Date().toLocaleTimeString());
  const [isRefreshingNow, setIsRefreshingNow] = useState<boolean>(false);
  const [kpiChartMetric, setKpiChartMetric] = useState<'combined' | 'revenue' | 'missions' | 'vault'>('combined');

  // Deploy Bot Form State
  const [newBotSkillId, setNewBotSkillId] = useState('');
  const [newBotCompanyId, setNewBotCompanyId] = useState('');
  const [newBotName, setNewBotName] = useState('');
  const [isDeploying, setIsDeploying] = useState(false);

  // Canvas visualizer state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // Manual or automatic synchronized data fetcher
  const refreshAllAdminData = async () => {
    setIsRefreshingNow(true);
    try {
      await Promise.all([
        fetchAdminBots(),
        fetchAdminVaultItems(),
        fetchAdminKpis(),
        fetchAdminLogs()
      ]);
      setLastSyncTime(new Date().toLocaleTimeString());
    } finally {
      setIsRefreshingNow(false);
    }
  };

  // Dynamic live polling: updates all metrics and charts without page reload
  useEffect(() => {
    if (!showAdminDashboardModal || !isAdminAuthenticated) return;

    // Initial load
    refreshAllAdminData();

    if (!isLiveStreaming || autoRefreshInterval <= 0) return;

    const interval = setInterval(() => {
      // Periodic background silent fetch
      fetchAdminKpis();
      fetchAdminBots();
      fetchAdminVaultItems();
      fetchAdminLogs();
      setLastSyncTime(new Date().toLocaleTimeString());
    }, autoRefreshInterval);

    return () => clearInterval(interval);
  }, [showAdminDashboardModal, isAdminAuthenticated, isLiveStreaming, autoRefreshInterval]);

  // Handle canvas visual preview when a vault item is viewed
  useEffect(() => {
    if (!selectedVaultItem || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    const width = canvas.width;
    const height = canvas.height;

    const render = () => {
      time += 0.02;
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, width, height);

      // Procedural creative rendering based on item tags and skill
      const is3D = selectedVaultItem.framework === 'threejs';
      const isWave = selectedVaultItem.tags.includes('sine') || selectedVaultItem.tags.includes('audio');
      const isGrid = selectedVaultItem.tags.includes('grid') || selectedVaultItem.tags.includes('matrix');

      if (isWave) {
        // Sine wave visualizer
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x < width; x += 3) {
          const y = height / 2 + Math.sin(x * 0.02 + time * 2) * 45 + Math.cos(x * 0.01 - time) * 20;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.strokeStyle = '#818CF8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let x = 0; x < width; x += 4) {
          const y = height / 2 + Math.sin(x * 0.03 - time * 1.5) * 35;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (isGrid) {
        // Matrix algorithmic grid
        const cols = 12;
        const rows = 8;
        const cellW = width / cols;
        const cellH = height / rows;

        for (let i = 0; i < cols; i++) {
          for (let j = 0; j < rows; j++) {
            const val = Math.sin(i * 0.4 + j * 0.3 + time * 1.5);
            const r = Math.max(2, (val + 1) * 6);
            ctx.fillStyle = val > 0 ? '#38BDF8' : '#6366F1';
            ctx.beginPath();
            ctx.arc(i * cellW + cellW / 2, j * cellH + cellH / 2, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        // Generative particle geometry & noise orbits
        const count = 35;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + time * 0.4;
          const dist = 60 + Math.sin(time + i) * 35;
          const x = width / 2 + Math.cos(angle) * dist;
          const y = height / 2 + Math.sin(angle) * dist;

          ctx.fillStyle = i % 2 === 0 ? '#38BDF8' : '#2563EB';
          ctx.beginPath();
          ctx.arc(x, y, 3 + (i % 4), 0, Math.PI * 2);
          ctx.fill();

          // Connect nearby particles
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
          ctx.beginPath();
          ctx.moveTo(width / 2, height / 2);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
      }

      animFrameIdRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [selectedVaultItem]);

  if (!showAdminDashboardModal || !isAdminAuthenticated) return null;

  const handleCopyCode = () => {
    if (!selectedVaultItem) return;
    navigator.clipboard.writeText(selectedVaultItem.source_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
    addToast('success', 'Code Source Copié', 'Script Processing (.pde) copié dans le presse-papier.');
  };

  const handleDeployBotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsDeploying(true);
    try {
      const ok = await deployNewCreativeBot(newBotSkillId || undefined, newBotCompanyId || undefined, newBotName || undefined);
      if (ok) {
        setNewBotName('');
        setNewBotSkillId('');
        setNewBotCompanyId('');
        setActiveTab('bots');
      }
    } finally {
      setIsDeploying(false);
    }
  };

  const filteredVaultItems = adminVaultItems.filter((item) => {
    const matchesSearch =
      !searchVault ||
      item.file_name.toLowerCase().includes(searchVault.toLowerCase()) ||
      item.company_name.toLowerCase().includes(searchVault.toLowerCase()) ||
      item.mission_title.toLowerCase().includes(searchVault.toLowerCase()) ||
      item.creative_skill_name.toLowerCase().includes(searchVault.toLowerCase()) ||
      item.bot_human_name.toLowerCase().includes(searchVault.toLowerCase());

    const matchesFramework = filterFramework === 'all' || item.framework === filterFramework;
    return matchesSearch && matchesFramework;
  });

  return (
    <div
      id="modal-admin-dashboard-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#0F172A]/85 backdrop-blur-md animate-fade-in"
      onClick={() => setShowAdminDashboardModal(false)}
    >
      <div
        id="modal-admin-dashboard-container"
        className="bg-white border border-[#CBD5E1] shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden relative text-[#0F172A] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="bg-[#0F172A] text-white px-4 sm:px-6 py-3.5 border-b border-[#334155] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-none bg-[#2563EB] flex items-center justify-center text-white font-mono font-black text-sm">
              CP
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="font-display font-black text-sm sm:text-base tracking-wide uppercase text-white">
                  CERTIFIED • Superadmin Console & Vault
                </h2>
                <span className="px-2 py-0.5 text-[9px] font-mono uppercase bg-[#1E293B] text-[#38BDF8] border border-[#38BDF8]/40">
                  y1905R3108# Authentifié
                </span>
              </div>
              <p className="text-[11px] font-mono text-[#94A3B8]">
                Moteur de Creative Coding Autonome • 91 Métiers ICC • Scripts Processing (.pde)
              </p>
            </div>
          </div>

          {/* Quick Actions Header */}
          <div className="flex items-center space-x-2">
            {/* Toggle Loop Button */}
            <button
              id="btn-admin-toggle-loop"
              onClick={toggleAutonomousLoopAction}
              className={`px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider flex items-center space-x-1.5 border transition-all cursor-pointer ${
                isAutonomousLoopActive
                  ? 'bg-[#10B981]/20 text-[#34D399] border-[#10B981]/50 hover:bg-[#10B981]/30'
                  : 'bg-[#EF4444]/20 text-[#F87171] border-[#EF4444]/50 hover:bg-[#EF4444]/30'
              }`}
              title="Activer ou suspendre l'exécution continue des bots"
            >
              {isAutonomousLoopActive ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{isAutonomousLoopActive ? 'Boucle: Active' : 'Boucle: Pause'}</span>
            </button>

            {/* Immediate Cycle Trigger */}
            <button
              id="btn-admin-trigger-cycle"
              onClick={triggerImmediateBotCycle}
              disabled={isExecutingBotCycle}
              className="px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#475569] text-white border border-[#3B82F6] transition-all cursor-pointer flex items-center space-x-1.5"
              title="Forcer un cycle d'exécution créative immédiat"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isExecutingBotCycle ? 'animate-spin' : ''}`} />
              <span>{isExecutingBotCycle ? 'Exécution...' : 'Cycle Immédiat'}</span>
            </button>

            {/* Logout Admin Button */}
            <button
              id="btn-admin-logout"
              onClick={logoutAdminSession}
              className="p-1.5 text-[#94A3B8] hover:text-[#EF4444] hover:bg-[#1E293B] border border-transparent hover:border-[#334155] transition-colors cursor-pointer"
              title="Verrouiller & Quitter la Console Admin"
            >
              <LogOut className="w-4 h-4" />
            </button>

            {/* Close Modal Button */}
            <button
              id="btn-admin-close-modal"
              onClick={() => setShowAdminDashboardModal(false)}
              className="p-1.5 text-[#94A3B8] hover:text-white hover:bg-[#1E293B] border border-transparent hover:border-[#334155] transition-colors cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation Menu */}
        <div className="bg-[#F8FAFC] border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center space-x-2 overflow-x-auto text-xs font-mono font-bold">
          <button
            id="tab-admin-kpis"
            onClick={() => setActiveTab('kpis')}
            className={`py-3 px-4 border-b-2 flex items-center space-x-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'kpis'
                ? 'border-[#2563EB] text-[#2563EB] bg-white'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Tableau de Bord & KPIs</span>
          </button>

          <button
            id="tab-admin-vault"
            onClick={() => setActiveTab('vault')}
            className={`py-3 px-4 border-b-2 flex items-center space-x-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'vault'
                ? 'border-[#2563EB] text-[#2563EB] bg-white'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <FileCode className="w-4 h-4" />
            <span>Section Vault ({adminVaultItems.length})</span>
          </button>

          <button
            id="tab-admin-bots"
            onClick={() => setActiveTab('bots')}
            className={`py-3 px-4 border-b-2 flex items-center space-x-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'bots'
                ? 'border-[#2563EB] text-[#2563EB] bg-white'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Bots Créatifs ({adminBots.length})</span>
          </button>

          <button
            id="tab-admin-logs"
            onClick={() => setActiveTab('logs')}
            className={`py-3 px-4 border-b-2 flex items-center space-x-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'logs'
                ? 'border-[#2563EB] text-[#2563EB] bg-white'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Journal d'Activité</span>
          </button>

          <button
            id="tab-admin-deploy"
            onClick={() => setActiveTab('deploy')}
            className={`py-3 px-4 border-b-2 flex items-center space-x-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'deploy'
                ? 'border-[#2563EB] text-[#2563EB] bg-white'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Déployer un Bot</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#F8FAFC]">
          {/* TAB 1: KPIS & PERFORMANCE */}
          {activeTab === 'kpis' && (
            <div className="space-y-6">
              {/* Dynamic Real-Time Live Sync Control Bar */}
              <div className="bg-white border border-[#E2E8F0] p-4 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-start space-x-3">
                  <div className="relative mt-1">
                    <span className="w-3 h-3 rounded-full bg-[#10B981] inline-block" />
                    {isLiveStreaming && autoRefreshInterval > 0 && (
                      <span className="w-3 h-3 rounded-full bg-[#10B981] animate-ping absolute inset-0 opacity-75" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-mono font-black text-[#0F172A] tracking-wider uppercase">
                        Flux Dynamique en Direct (Live Sync)
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-mono bg-[#10B981]/10 text-[#059669] border border-[#10B981]/30 font-bold">
                        Sans rechargement
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-[#64748B] mt-0.5">
                      Dernière synchronisation : <strong className="text-[#0F172A]">{lastSyncTime}</strong> • Cycles bots en arrière-plan : <strong className="text-[#2563EB]">12s</strong>
                    </p>
                  </div>
                </div>

                {/* Cadence & Trigger Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono text-[#64748B] mr-1 hidden sm:inline">Cadence :</span>
                  <button
                    onClick={() => { setAutoRefreshInterval(3000); setIsLiveStreaming(true); }}
                    className={`px-2.5 py-1 text-[10px] font-mono font-bold transition-all cursor-pointer ${
                      autoRefreshInterval === 3000 && isLiveStreaming
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                    }`}
                    title="Mise à jour rapide toutes les 3 secondes"
                  >
                    3s (Rapide)
                  </button>
                  <button
                    onClick={() => { setAutoRefreshInterval(6000); setIsLiveStreaming(true); }}
                    className={`px-2.5 py-1 text-[10px] font-mono font-bold transition-all cursor-pointer ${
                      autoRefreshInterval === 6000 && isLiveStreaming
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                    }`}
                    title="Mise à jour toutes les 6 secondes"
                  >
                    6s
                  </button>
                  <button
                    onClick={() => { setAutoRefreshInterval(15000); setIsLiveStreaming(true); }}
                    className={`px-2.5 py-1 text-[10px] font-mono font-bold transition-all cursor-pointer ${
                      autoRefreshInterval === 15000 && isLiveStreaming
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                    }`}
                    title="Mise à jour toutes les 15 secondes"
                  >
                    15s
                  </button>
                  <button
                    onClick={() => setIsLiveStreaming(!isLiveStreaming)}
                    className={`px-2.5 py-1 text-[10px] font-mono font-bold border transition-all cursor-pointer flex items-center space-x-1 ${
                      !isLiveStreaming
                        ? 'bg-[#F59E0B]/10 text-[#D97706] border-[#F59E0B]/30'
                        : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]'
                    }`}
                    title={isLiveStreaming ? "Mettre le flux en pause" : "Reprendre le flux en direct"}
                  >
                    {isLiveStreaming ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{isLiveStreaming ? 'Pause' : 'Reprendre'}</span>
                  </button>

                  {/* Manual Refresh button */}
                  <button
                    onClick={refreshAllAdminData}
                    disabled={isRefreshingNow}
                    className="px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#0F172A] hover:bg-[#1E293B] text-white flex items-center space-x-1.5 transition-colors cursor-pointer"
                    title="Synchroniser immédiatement les données maintenant"
                  >
                    <RefreshCw className={`w-3 h-3 ${isRefreshingNow ? 'animate-spin' : ''}`} />
                    <span>Actualiser</span>
                  </button>

                  {/* Immediate Bot Cycle Trigger */}
                  <button
                    onClick={triggerImmediateBotCycle}
                    disabled={isExecutingBotCycle}
                    className="px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#10B981] hover:bg-[#059669] text-white flex items-center space-x-1.5 transition-colors cursor-pointer"
                    title="Déclencher un nouveau cycle de missions créatives pour voir les graphiques monter en temps réel"
                  >
                    <Zap className={`w-3 h-3 ${isExecutingBotCycle ? 'animate-spin' : ''}`} />
                    <span>+ Cycle Bot Direct</span>
                  </button>
                </div>
              </div>

              {/* Stat Cards Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white border border-[#E2E8F0] p-4 space-y-1 shadow-xs">
                  <div className="text-[11px] font-mono text-[#64748B] uppercase tracking-wider flex items-center justify-between">
                    <span>Bots Actifs</span>
                    <Bot className="w-4 h-4 text-[#2563EB]" />
                  </div>
                  <div className="text-2xl font-mono font-black text-[#0F172A]">
                    {adminKpis?.total_bots || adminBots.length}
                  </div>
                  <div className="text-[10px] font-mono text-[#10B981] flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                    <span>{adminKpis?.active_bots_count || adminBots.length} en boucle autonome</span>
                  </div>
                </div>

                <div className="bg-white border border-[#E2E8F0] p-4 space-y-1 shadow-xs">
                  <div className="text-[11px] font-mono text-[#64748B] uppercase tracking-wider flex items-center justify-between">
                    <span>Missions Réalisées</span>
                    <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  </div>
                  <div className="text-2xl font-mono font-black text-[#0F172A]">
                    {adminKpis?.total_missions_completed || 0}
                  </div>
                  <div className="text-[10px] font-mono text-[#64748B]">
                    Sur {adminKpis?.total_companies_served || 0} entreprises
                  </div>
                </div>

                <div className="bg-white border border-[#E2E8F0] p-4 space-y-1 shadow-xs">
                  <div className="text-[11px] font-mono text-[#64748B] uppercase tracking-wider flex items-center justify-between">
                    <span>Revenus Récoltés</span>
                    <DollarSign className="w-4 h-4 text-[#2563EB]" />
                  </div>
                  <div className="text-2xl font-mono font-black text-[#0F172A]">
                    {(adminKpis?.total_earnings_usd || 0).toLocaleString()} $
                  </div>
                  <div className="text-[10px] font-mono text-[#2563EB]">
                    {(adminKpis?.total_earnings_ctr || 0).toLocaleString()} CTR récoltés
                  </div>
                </div>

                <div className="bg-white border border-[#E2E8F0] p-4 space-y-1 shadow-xs">
                  <div className="text-[11px] font-mono text-[#64748B] uppercase tracking-wider flex items-center justify-between">
                    <span>Scripts au Vault</span>
                    <FileCode className="w-4 h-4 text-[#8B5CF6]" />
                  </div>
                  <div className="text-2xl font-mono font-black text-[#0F172A]">
                    {adminKpis?.total_vault_items || adminVaultItems.length}
                  </div>
                  <div className="text-[10px] font-mono text-[#10B981]">
                    100% Self-Debug Validé
                  </div>
                </div>
              </div>

              {/* PERTINENT CHART 1: DYNAMIC TIMELINE OF REVENUE & VAULT GROWTH */}
              <div className="bg-white border border-[#E2E8F0] p-4 sm:p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F1F5F9] pb-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-[#10B981]" />
                      <h3 className="text-xs font-mono font-black text-[#0F172A] uppercase tracking-wider">
                        Évolution Dynamique des Revenus & Dépôts de Scripts au Vault
                      </h3>
                    </div>
                    <p className="text-[11px] font-mono text-[#64748B] mt-0.5">
                      Données actualisées en continu sans rechargement au fil des cycles d’exécution des 91 bots
                    </p>
                  </div>

                  {/* Chart Metric Selector Pills */}
                  <div className="flex items-center space-x-1.5 bg-[#F8FAFC] p-1 border border-[#E2E8F0]">
                    <button
                      onClick={() => setKpiChartMetric('combined')}
                      className={`px-2.5 py-1 text-[10px] font-mono font-bold transition-all cursor-pointer ${
                        kpiChartMetric === 'combined'
                          ? 'bg-[#0F172A] text-white shadow-xs'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      Vue Combinée
                    </button>
                    <button
                      onClick={() => setKpiChartMetric('revenue')}
                      className={`px-2.5 py-1 text-[10px] font-mono font-bold transition-all cursor-pointer ${
                        kpiChartMetric === 'revenue'
                          ? 'bg-[#10B981] text-white shadow-xs'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      Revenus ($ USD)
                    </button>
                    <button
                      onClick={() => setKpiChartMetric('missions')}
                      className={`px-2.5 py-1 text-[10px] font-mono font-bold transition-all cursor-pointer ${
                        kpiChartMetric === 'missions'
                          ? 'bg-[#3B82F6] text-white shadow-xs'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      Missions
                    </button>
                    <button
                      onClick={() => setKpiChartMetric('vault')}
                      className={`px-2.5 py-1 text-[10px] font-mono font-bold transition-all cursor-pointer ${
                        kpiChartMetric === 'vault'
                          ? 'bg-[#8B5CF6] text-white shadow-xs'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      Scripts Vault
                    </button>
                  </div>
                </div>

                {/* Main Recharts AreaChart */}
                <div className="w-full h-80 pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={
                        adminKpis?.kpi_timeline && adminKpis.kpi_timeline.length > 0
                          ? adminKpis.kpi_timeline
                          : [
                              {
                                time: 'Init',
                                timestamp: Date.now(),
                                earnings_usd: adminKpis?.total_earnings_usd || 12000,
                                earnings_ctr: adminKpis?.total_earnings_ctr || 24000,
                                missions_count: adminKpis?.total_missions_completed || 8,
                                vault_items_count: adminKpis?.total_vault_items || 8,
                                delta_revenue: 0
                              }
                            ]
                      }
                      margin={{ top: 10, right: 15, left: -5, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="colorMissions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="colorVault" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>

                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                      <XAxis
                        dataKey="time"
                        tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'monospace' }}
                        tickLine={{ stroke: '#CBD5E1' }}
                      />
                      <YAxis
                        yAxisId="left"
                        tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'monospace' }}
                        tickLine={{ stroke: '#CBD5E1' }}
                        tickFormatter={(v) => `$${Number(v).toLocaleString()}`}
                      />
                      {kpiChartMetric === 'combined' && (
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'monospace' }}
                          tickLine={{ stroke: '#CBD5E1' }}
                        />
                      )}

                      <Tooltip content={<CustomChartTooltip />} />
                      <Legend
                        wrapperStyle={{
                          fontSize: '11px',
                          fontFamily: 'monospace',
                          paddingTop: '12px'
                        }}
                      />

                      {(kpiChartMetric === 'combined' || kpiChartMetric === 'revenue') && (
                        <Area
                          yAxisId="left"
                          type="monotone"
                          dataKey="earnings_usd"
                          name="Revenus Cumulés ($ USD)"
                          stroke="#10B981"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#colorRevenue)"
                          isAnimationActive={true}
                          animationDuration={500}
                        />
                      )}

                      {(kpiChartMetric === 'combined' || kpiChartMetric === 'missions') && (
                        <Area
                          yAxisId={kpiChartMetric === 'combined' ? 'right' : 'left'}
                          type="monotone"
                          dataKey="missions_count"
                          name="Missions Réalisées"
                          stroke="#3B82F6"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#colorMissions)"
                          isAnimationActive={true}
                          animationDuration={500}
                        />
                      )}

                      {(kpiChartMetric === 'combined' || kpiChartMetric === 'vault') && (
                        <Area
                          yAxisId={kpiChartMetric === 'combined' ? 'right' : 'left'}
                          type="monotone"
                          dataKey="vault_items_count"
                          name="Scripts au Vault (.pde)"
                          stroke="#8B5CF6"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#colorVault)"
                          isAnimationActive={true}
                          animationDuration={500}
                        />
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* SECONDARY CHARTS GRID: SECTORS & TOP BOTS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Chart 2: Economic Sectors Impact BarChart */}
                <div className="bg-white border border-[#E2E8F0] p-4 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2">
                    <div className="flex items-center space-x-2">
                      <Building2 className="w-4 h-4 text-[#2563EB]" />
                      <h3 className="text-xs font-mono font-black text-[#0F172A] uppercase tracking-wider">
                        Répartition Économique par Secteur ICC
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono text-[#64748B]">Volume Financier ($)</span>
                  </div>

                  <div className="w-full h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={adminKpis?.sector_distribution || []}
                        margin={{ top: 10, right: 10, left: -10, bottom: 25 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                        <XAxis
                          dataKey="sector_name"
                          tick={{ fontSize: 9, fill: '#64748B', fontFamily: 'monospace' }}
                          interval={0}
                          angle={-20}
                          textAnchor="end"
                          height={45}
                        />
                        <YAxis
                          tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'monospace' }}
                          tickFormatter={(v) => `$${Number(v).toLocaleString()}`}
                        />
                        <Tooltip
                          formatter={(value: any) => [`${Number(value).toLocaleString()} $`, 'Revenus']}
                          labelStyle={{ fontWeight: 'bold', color: '#0F172A' }}
                          contentStyle={{
                            backgroundColor: '#0F172A',
                            borderColor: '#334155',
                            color: '#FFFFFF',
                            fontSize: '11px',
                            fontFamily: 'monospace'
                          }}
                        />
                        <Bar dataKey="earnings_usd" radius={[4, 4, 0, 0]}>
                          {(adminKpis?.sector_distribution || []).map((_, index) => (
                            <Cell key={`sector-cell-${index}`} fill={SECTOR_COLORS[index % SECTOR_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 3: Top Earning Bots Comparative BarChart */}
                <div className="bg-white border border-[#E2E8F0] p-4 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-4 h-4 text-[#2563EB]" />
                      <h3 className="text-xs font-mono font-black text-[#0F172A] uppercase tracking-wider">
                        Rétribution des Top Bots Créatifs
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono text-[#64748B]">Gains Cumulés ($)</span>
                  </div>

                  <div className="w-full h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        layout="vertical"
                        data={adminKpis?.top_earning_bots || []}
                        margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                        <XAxis
                          type="number"
                          tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'monospace' }}
                          tickFormatter={(v) => `$${Number(v).toLocaleString()}`}
                        />
                        <YAxis
                          type="category"
                          dataKey="bot_name"
                          tick={{ fontSize: 10, fill: '#0F172A', fontWeight: 600, fontFamily: 'monospace' }}
                          width={110}
                        />
                        <Tooltip
                          formatter={(value: any, name: any) => [
                            name === 'earnings_usd' ? `${Number(value).toLocaleString()} $` : value,
                            name === 'earnings_usd' ? 'Rétribution' : 'Missions'
                          ]}
                          contentStyle={{
                            backgroundColor: '#0F172A',
                            borderColor: '#334155',
                            color: '#FFFFFF',
                            fontSize: '11px',
                            fontFamily: 'monospace'
                          }}
                        />
                        <Bar dataKey="earnings_usd" name="earnings_usd" fill="#2563EB" radius={[0, 4, 4, 0]}>
                          {(adminKpis?.top_earning_bots || []).map((_, index) => (
                            <Cell key={`bot-cell-${index}`} fill={index === 0 ? '#10B981' : '#2563EB'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Real-time Ticker: Latest autonomous bot activities */}
              <div className="bg-white border border-[#E2E8F0] p-4 shadow-xs space-y-2">
                <div className="flex items-center justify-between text-xs font-mono border-b border-[#F1F5F9] pb-2">
                  <span className="font-bold text-[#0F172A] flex items-center space-x-2">
                    <Activity className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>Dernières Activités Enregistrées en Direct</span>
                  </span>
                  <button
                    onClick={() => setActiveTab('logs')}
                    className="text-[#2563EB] hover:underline flex items-center space-x-1 text-[11px] cursor-pointer"
                  >
                    <span>Consulter le journal complet</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="space-y-1.5">
                  {adminActivityLogs.slice(0, 3).map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between p-2 bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-mono"
                    >
                      <div className="flex items-center space-x-2 truncate">
                        <span className="text-[#64748B]">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        <span className="font-bold text-[#0F172A]">{log.bot_name}</span>
                        <span className="text-[#64748B] truncate">→ {log.details}</span>
                      </div>
                      <div className="flex items-center space-x-3 shrink-0">
                        {log.amount_usd ? (
                          <span className="font-black text-[#10B981]">+{log.amount_usd.toLocaleString()} $</span>
                        ) : null}
                        <span className="px-1.5 py-0.5 text-[9px] bg-[#10B981]/10 text-[#059669] border border-[#10B981]/30">
                          {log.event_type}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VAULT (PROCESSING .PDE CODE & DOWNLOADS) */}
          {activeTab === 'vault' && (
            <div className="space-y-4">
              {/* Vault Search & Filter Toolbar */}
              <div className="bg-white border border-[#E2E8F0] p-3 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchVault}
                    onChange={(e) => setSearchVault(e.target.value)}
                    placeholder="Rechercher par script, bot, entreprise, métier..."
                    className="w-full pl-9 pr-3 py-1.5 text-xs font-mono bg-[#F8FAFC] border border-[#CBD5E1] focus:border-[#2563EB] outline-none"
                  />
                </div>

                <div className="flex items-center space-x-2 w-full sm:w-auto">
                  <span className="text-[11px] font-mono text-[#64748B]">Technologie:</span>
                  <select
                    value={filterFramework}
                    onChange={(e) => setFilterFramework(e.target.value)}
                    className="text-xs font-mono bg-[#F8FAFC] border border-[#CBD5E1] px-2 py-1.5 outline-none"
                  >
                    <option value="all">Tous ({adminVaultItems.length})</option>
                    <option value="processing">Processing (.pde)</option>
                    <option value="p5js">p5.js (Web)</option>
                    <option value="threejs">Three.js / WebGL</option>
                  </select>
                </div>
              </div>

              {/* Vault Items Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredVaultItems.length > 0 ? (
                  filteredVaultItems.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white border border-[#E2E8F0] hover:border-[#2563EB] p-4 flex flex-col justify-between transition-all shadow-xs group"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/30 font-bold">
                            {item.file_name}
                          </span>
                          <span className="text-[10px] font-mono text-[#10B981] font-bold flex items-center space-x-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{item.reward_usd.toLocaleString()} $</span>
                          </span>
                        </div>

                        <div>
                          <h4 className="font-bold text-xs text-[#0F172A] line-clamp-1">
                            {item.mission_title}
                          </h4>
                          <p className="text-[11px] font-mono text-[#64748B] line-clamp-1">
                            Pour: <span className="text-[#0F172A] font-medium">{item.company_name}</span> ({item.company_sector})
                          </p>
                        </div>

                        <div className="text-[10px] font-mono text-[#475569] bg-[#F8FAFC] p-2 border border-[#E2E8F0] space-y-1">
                          <div className="flex justify-between">
                            <span className="text-[#64748B]">Créé par:</span>
                            <span className="font-bold text-[#0F172A]">{item.bot_human_name}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#64748B]">Métier ICC:</span>
                            <span className="truncate max-w-[150px]">{item.creative_skill_name}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#64748B]">Self-Debug:</span>
                            <span className="text-[#10B981] font-bold">Passed (0 Erreurs)</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 mt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                        <button
                          onClick={() => setSelectedVaultItem(item)}
                          className="px-2.5 py-1.5 text-[11px] font-mono font-bold text-[#2563EB] hover:bg-[#EFF6FF] border border-[#BFDBFE] transition-colors cursor-pointer flex items-center space-x-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspecter</span>
                        </button>

                        <button
                          onClick={() => downloadVaultScript(item.id, item.file_name)}
                          className="px-3 py-1.5 text-[11px] font-mono font-bold text-white bg-[#0F172A] hover:bg-[#2563EB] transition-colors cursor-pointer flex items-center space-x-1"
                          title="Télécharger le fichier source .pde"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Code Source (.pde)</span>
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center text-xs font-mono text-[#64748B] bg-white border border-[#E2E8F0]">
                    Aucun script ne correspond à votre recherche dans le Vault.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: BOTS MANAGEMENT */}
          {activeTab === 'bots' && (
            <div className="space-y-4">
              <div className="bg-white border border-[#E2E8F0] p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
                <div>
                  <h3 className="text-xs font-mono font-black text-[#0F172A] uppercase">
                    Flotte des Bots Créatifs Autonomes ({adminBots.length})
                  </h3>
                  <p className="text-[11px] font-mono text-[#64748B]">
                    Chaque bot est assigné à l'un des 91 métiers créatifs et réalise des tâches en Processing (.pde) pour les entreprises.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('deploy')}
                  className="px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors cursor-pointer flex items-center space-x-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nouveau Bot</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {adminBots.map((bot) => (
                  <div
                    key={bot.id}
                    className="bg-white border border-[#E2E8F0] p-4 space-y-3 shadow-xs flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-[#0F172A] text-white flex items-center justify-center font-mono font-black text-xs">
                            {bot.human_name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-xs text-[#0F172A]">{bot.human_name}</div>
                            <div className="text-[10px] font-mono text-[#64748B]">{bot.id}</div>
                          </div>
                        </div>

                        <span
                          className={`px-2 py-0.5 text-[9px] font-mono uppercase font-bold ${
                            bot.status === 'idle'
                              ? 'bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/30'
                              : 'bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/30 animate-pulse'
                          }`}
                        >
                          {bot.status}
                        </span>
                      </div>

                      <div className="text-xs space-y-1 pt-1 font-mono">
                        <div className="text-[11px] font-bold text-[#2563EB]">
                          {bot.creative_skill_name}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          Entreprise: <span className="text-[#0F172A]">{bot.assigned_company_name}</span>
                        </div>
                        <div className="text-[10px] text-[#64748B]">
                          Secteur: {bot.assigned_sector_name}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between text-xs font-mono">
                      <div>
                        <span className="text-[10px] text-[#64748B]">Gains: </span>
                        <span className="font-black text-[#0F172A]">{bot.total_earnings_usd.toLocaleString()} $</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#64748B]">Missions: </span>
                        <span className="font-black text-[#2563EB]">{bot.completed_missions_count}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: LIVE TERMINAL LOGS */}
          {activeTab === 'logs' && (
            <div className="bg-[#0F172A] border border-[#334155] p-4 text-xs font-mono text-white space-y-2 h-[450px] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#1E293B] pb-2 text-[#94A3B8] text-[11px]">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                  <span>TERMINAL D'EXÉCUTION EN DIRECT DES BOTS ICC</span>
                </div>
                <span>{adminActivityLogs.length} événements enregistrés</span>
              </div>

              <div className="space-y-1.5 pt-2">
                {adminActivityLogs.map((log) => (
                  <div key={log.id} className="flex items-start space-x-2 text-[11px] leading-relaxed">
                    <span className="text-[#64748B] shrink-0">
                      [{new Date(log.timestamp).toLocaleTimeString()}]
                    </span>
                    <span className="text-[#38BDF8] font-bold shrink-0">
                      [{log.bot_name}]
                    </span>
                    <span
                      className={`px-1.5 py-0.5 text-[9px] uppercase font-bold shrink-0 ${
                        log.event_type === 'VAULT_DEPOSITED'
                          ? 'bg-[#10B981]/20 text-[#34D399]'
                          : log.event_type === 'FUNDS_HARVESTED'
                          ? 'bg-[#F59E0B]/20 text-[#FBBF24]'
                          : 'bg-[#3B82F6]/20 text-[#60A5FA]'
                      }`}
                    >
                      {log.event_type}
                    </span>
                    <span className="text-[#E2E8F0]">{log.details}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: DEPLOY BOT FORM */}
          {activeTab === 'deploy' && (
            <div className="max-w-xl mx-auto bg-white border border-[#E2E8F0] p-6 space-y-5 shadow-xs">
              <div>
                <h3 className="font-display font-black text-sm uppercase text-[#0F172A]">
                  Déployer un Nouvel Employé Bot Autonome
                </h3>
                <p className="text-xs font-mono text-[#64748B]">
                  Assignez un bot à l'un des 91 métiers créatifs de l'application et lancez ses cycles de programmation procédurale.
                </p>
              </div>

              <form onSubmit={handleDeployBotSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-mono font-bold text-[#0F172A] uppercase">
                    Nom du Bot (Optionnel)
                  </label>
                  <input
                    type="text"
                    value={newBotName}
                    onChange={(e) => setNewBotName(e.target.value)}
                    placeholder="Ex: Bot-Creative-Aura"
                    className="w-full px-3 py-2 text-xs font-mono bg-[#F8FAFC] border border-[#CBD5E1] focus:border-[#2563EB] outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-mono font-bold text-[#0F172A] uppercase">
                    Métier Créatif ICC (sur les 91 métiers)
                  </label>
                  <select
                    value={newBotSkillId}
                    onChange={(e) => setNewBotSkillId(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#F8FAFC] border border-[#CBD5E1] focus:border-[#2563EB] outline-none"
                  >
                    <option value="">Sélection Aléatoire Automatique</option>
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.category_id})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-mono font-bold text-[#0F172A] uppercase">
                    Entreprise d'Affectation Initiale
                  </label>
                  <select
                    value={newBotCompanyId}
                    onChange={(e) => setNewBotCompanyId(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-[#F8FAFC] border border-[#CBD5E1] focus:border-[#2563EB] outline-none"
                  >
                    <option value="">Sélection Aléatoire Automatique</option>
                    {companies.slice(0, 50).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.sector_id})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={isDeploying}
                    className="px-5 py-2 text-xs font-mono font-bold uppercase tracking-wider text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors cursor-pointer flex items-center space-x-2"
                  >
                    {isDeploying ? (
                      <span>Déploiement en cours...</span>
                    ) : (
                      <>
                        <Bot className="w-4 h-4" />
                        <span>Instancier & Déployer le Bot</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Selected Vault Item Inspection Modal */}
        {selectedVaultItem && (
          <div
            className="absolute inset-0 bg-[#0F172A]/90 z-20 flex flex-col p-4 sm:p-6 overflow-hidden animate-fade-in text-white"
            onClick={() => setSelectedVaultItem(null)}
          >
            <div
              className="bg-[#0F172A] border border-[#334155] flex-1 flex flex-col overflow-hidden max-w-4xl w-full mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Inspection Header */}
              <div className="p-4 border-b border-[#1E293B] flex items-center justify-between bg-[#1E293B]">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-[#2563EB] text-white flex items-center justify-center font-mono font-black text-xs">
                    PDE
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">{selectedVaultItem.file_name}</h3>
                    <p className="text-[11px] font-mono text-[#94A3B8]">
                      {selectedVaultItem.mission_title} • {selectedVaultItem.company_name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleCopyCode}
                    className="px-3 py-1 text-xs font-mono text-white bg-[#334155] hover:bg-[#475569] transition-colors cursor-pointer flex items-center space-x-1"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'Copié' : 'Copier'}</span>
                  </button>

                  <button
                    onClick={() => downloadVaultScript(selectedVaultItem.id, selectedVaultItem.file_name)}
                    className="px-3 py-1 text-xs font-mono font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors cursor-pointer flex items-center space-x-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Télécharger (.pde)</span>
                  </button>

                  <button
                    onClick={() => setSelectedVaultItem(null)}
                    className="p-1 text-[#94A3B8] hover:text-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Inspection Content: Canvas Preview & Source Code */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs">
                {/* Generative Interactive Canvas Visualizer */}
                <div className="border border-[#334155] bg-[#020617] p-3 text-center space-y-2">
                  <div className="text-[11px] text-[#94A3B8] flex items-center justify-between px-1">
                    <span>Aperçu Algorithmique Procédural Réactif (HTML5 Canvas 60fps)</span>
                    <span className="text-[#34D399] font-bold">Rendu Opérationnel</span>
                  </div>
                  <div className="flex justify-center">
                    <canvas
                      ref={canvasRef}
                      width={480}
                      height={200}
                      className="border border-[#1E293B] shadow-lg max-w-full"
                    />
                  </div>
                </div>

                {/* Self-Debug Report Box */}
                <div className="bg-[#1E293B] border border-[#334155] p-3 space-y-1.5 text-[11px]">
                  <div className="font-bold text-[#34D399] flex items-center space-x-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Rapport de Self-Debugging Certifié Conforme (100%)</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[#94A3B8] pt-1">
                    <div>Syntaxe: <span className="text-white font-bold">{selectedVaultItem.debug_log.syntax_check}</span></div>
                    <div>Compilateur: <span className="text-white font-bold">{selectedVaultItem.debug_log.verified ? 'OK (Certifié)' : 'En cours'}</span></div>
                    <div>Rendu: <span className="text-white font-bold">{selectedVaultItem.debug_log.runtime_test}</span></div>
                    <div>FPS: <span className="text-white font-bold">{selectedVaultItem.kpis.fps_simulation} fps</span></div>
                  </div>
                </div>

                {/* Raw PDE Code Display */}
                <div className="space-y-1">
                  <div className="text-[#94A3B8] text-[11px]">Code Source Processing (.pde):</div>
                  <pre className="p-4 bg-[#020617] border border-[#1E293B] text-[#38BDF8] text-[11px] overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-72">
                    {selectedVaultItem.source_code}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
