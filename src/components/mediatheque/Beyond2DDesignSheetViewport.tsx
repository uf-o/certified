import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BeyondProceduralSculptor } from '../../utils/beyondProceduralSculptor.js';
import { Beyond3DItem, BeyondModelParams } from '../../types.js';
import { CERTIFIED_MASTER_PROMPTS } from '../../data/beyond2126Catalog.js';
import {
  Sparkles,
  Zap,
  Maximize2,
  Minimize2,
  Download,
  Copy,
  Check,
  ShieldCheck,
  Activity,
  Cpu,
  Layers,
  Compass,
  ArrowRight,
  Eye,
  RefreshCw
} from 'lucide-react';


/** True orthographic projection of the same procedural asset used by the 3D viewport. */
const OrthographicAssetPreview: React.FC<{ item: Beyond3DItem; params: BeyondModelParams; view: 'side' | 'top' }> = ({ item, params, view }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const host = canvas.parentElement;
    const width = Math.max(240, host?.clientWidth || 640);
    const height = 250;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const group = BeyondProceduralSculptor.sculpt(item, { ...params, wireframe: false }).group;
    scene.add(group);

    const box = new THREE.Box3().setFromObject(group);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    group.position.sub(center);

    // Fit the asset to the orthographic frame while preserving its proportions.
    const maxDimension = Math.max(size.x, size.y, size.z, 1);
    const halfHeight = maxDimension * 0.62;
    const aspect = width / height;
    const camera = new THREE.OrthographicCamera(
      -halfHeight * aspect, halfHeight * aspect,
      halfHeight, -halfHeight, 0.01, maxDimension * 20
    );

    if (view === 'side') {
      camera.position.set(0, 0, maxDimension * 4);
      camera.up.set(0, 1, 0);
    } else {
      camera.position.set(0, maxDimension * 4, 0);
      camera.up.set(0, 0, -1);
    }
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xdbeafe, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 2.5);
    key.position.set(4, 8, 6);
    scene.add(key);

    const grid = new THREE.GridHelper(maxDimension * 2.2, 12, 0xcbd5e1, 0xe2e8f0);
    if (view === 'side') {
      grid.rotation.x = Math.PI / 2;
      grid.position.z = -size.z * 0.02;
    } else {
      grid.position.y = -size.y * 0.02;
    }
    scene.add(grid);

    renderer.render(scene, camera);

    return () => {
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
    };
  }, [item, params, view]);

  return <canvas ref={canvasRef} className="w-full h-[250px] block" aria-label={view === 'side' ? 'Vue orthographique de côté' : 'Vue orthographique du dessus'} />;
};

interface Beyond2DDesignSheetViewportProps {
  item: Beyond3DItem;
  params: BeyondModelParams;
  onConvertTo3D: () => void;
  isConverting?: boolean;
}

export const Beyond2DDesignSheetViewport: React.FC<Beyond2DDesignSheetViewportProps> = ({
  item,
  params,
  onConvertTo3D,
  isConverting = false
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [activeTab, setActiveTab] = useState<'sheet' | 'prompt' | 'ortho'>('sheet');
  const [renderVariant, setRenderVariant] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);

  // Retrieve current category's official master prompt
  const masterPromptMeta = CERTIFIED_MASTER_PROMPTS[item.categoryId] || CERTIFIED_MASTER_PROMPTS.objets;
  const activePromptText = masterPromptMeta.prompt.replace('[OBJET: e.g. hubless motorcycle, levitating chair, personal drone]', item.nameEn);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(activePromptText);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const copyModelCode = () => {
    navigator.clipboard.writeText(item.modelCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadSVG = () => {
    const svgElem = document.getElementById('certified-2d-sheet-svg');
    if (!svgElem) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgElem);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CERTIFIED_2126_${item.modelCode}_2D_Design_Sheet.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Subtitle based on item archetype
  const getArchetypeSubtitle = () => {
    switch (item.sculptArchetype) {
      case 'hubless_motorcycle':
        return 'THE NEXT EVOLUTION OF PERSONAL MOBILITY';
      case 'neural_glide':
        return 'THE ULTIMATE PERSONAL NEURAL GLIDE';
      case 'bio_bicycle':
        return 'THE NEXT EVOLUTION OF CYCLING';
      case 'sky_rider_pod':
        return 'INDIVIDUAL URBAN FLIGHT // ELEVATE YOUR COMMUTE';
      case 'gravity_weaver':
        return 'NO ROADS • NO LIMITS // SPACE IS THE NEW ROAD';
      case 'nanolyse_neutralizer':
        return 'CELLULAR PATHOGEN NEUTRALIZATION // NANOLYSE X-7';
      default:
        return 'MONOCOQUE BIOMORPHIC AERODYNAMIC SPECIFICATION';
    }
  };

  return (
    <div
      ref={containerRef}
      id="beyond-2d-viewport-container"
      className={`bg-[#FAFAFA] border border-[#CBD5E1] shadow-sm relative flex flex-col font-mono text-[#0F172A] transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[#F8FAFC] overflow-y-auto' : 'p-4 sm:p-6'
      }`}
    >
      {/* 1. TOP VIEWPORT CONTROLS BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 bg-[#2563EB] text-white flex items-center justify-center font-black text-xs shadow-2xs">
            2D
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-black text-xs sm:text-sm uppercase tracking-tight text-[#0F172A]">
                VIEWPORT 2D // FICHE DE DESIGN INDUSTRIEL CERTIFIED
              </span>
              <span className="px-1.5 py-0.2 bg-[#2563EB] text-white text-[8px] sm:text-[9px] font-bold uppercase tracking-wider">
                STUDIO RENDER
              </span>
              <span className="hidden sm:inline-block px-1.5 py-0.2 bg-emerald-50 text-emerald-800 border border-emerald-300 text-[8px] font-bold uppercase">
                0.00% ZERO-FEE
              </span>
            </div>
            <p className="text-[10px] text-[#64748B]">
              Image synthétisée haute précision selon la grammaire officielle CERTIFIED 2126.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-1.5 sm:space-x-2">
          {/* Quick Tab Switcher */}
          <div className="flex items-center bg-[#F1F5F9] border border-[#CBD5E1] p-0.5 text-[10px] font-bold">
            <button
              onClick={() => setActiveTab('sheet')}
              className={`px-2 py-0.5 transition-all cursor-pointer ${
                activeTab === 'sheet' ? 'bg-white text-[#2563EB] shadow-2xs' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Fiche 2D
            </button>
            <button
              onClick={() => setActiveTab('ortho')}
              className={`px-2 py-0.5 transition-all cursor-pointer ${
                activeTab === 'ortho' ? 'bg-white text-[#2563EB] shadow-2xs' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Vues Ortho
            </button>
            <button
              onClick={() => setActiveTab('prompt')}
              className={`px-2 py-0.5 transition-all cursor-pointer ${
                activeTab === 'prompt' ? 'bg-white text-[#2563EB] shadow-2xs' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Master Prompt
            </button>
          </div>

          <button
            onClick={() => setRenderVariant((prev) => (prev + 1) % 3)}
            className="p-1.5 bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] cursor-pointer"
            title="Régénérer une variation d'angle"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleDownloadSVG}
            className="p-1.5 bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] cursor-pointer"
            title="Télécharger l'image 2D (Format SVG vectoriel)"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] cursor-pointer"
            title={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 2. THE 2D DESIGN SHEET CANVAS DISPLAY */}
      {activeTab === 'sheet' && (
        <div className="mt-4 bg-white border border-[#CBD5E1] p-4 sm:p-8 rounded-none shadow-xs relative overflow-hidden">
          {/* Subtle clean grid pattern backdrop */}
          <div
            className="absolute inset-0 opacity-[0.03] pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(#0F172A 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }}
          />

          {/* SHEET HEADER: CERTIFIED 2126 BRAND IDENTITY */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#E2E8F0] pb-4 mb-4 gap-2">
            <div>
              <div className="flex items-center space-x-2">
                <div className="w-5 h-5 bg-[#0F172A] flex items-center justify-center text-white font-black text-[10px]">
                  C
                </div>
                <span className="font-display font-black text-lg sm:text-xl tracking-tighter text-[#0F172A] uppercase">
                  CERTIFIED
                </span>
                <span className="text-xs font-mono font-bold text-[#64748B] tracking-widest">
                  // 2126
                </span>
              </div>
              <h2 className="font-mono font-black text-sm sm:text-base uppercase tracking-wider text-[#2563EB] mt-0.5">
                {item.name}
              </h2>
              <p className="text-[9px] sm:text-[10px] font-mono text-[#64748B] tracking-widest uppercase">
                {getArchetypeSubtitle()}
              </p>
            </div>

            <div className="flex items-center space-x-3 text-[10px] font-mono shrink-0">
              <div className="text-right">
                <span className="text-[#94A3B8] block text-[8px] uppercase">ID TECHNIQUE</span>
                <span className="font-bold text-[#0F172A]">{item.modelCode}</span>
              </div>
              <div className="h-6 w-px bg-[#E2E8F0]" />
              <div className="text-right">
                <span className="text-[#94A3B8] block text-[8px] uppercase">SÉRIE</span>
                <span className="font-bold text-[#2563EB]">{masterPromptMeta.categoryBadge}</span>
              </div>
            </div>
          </div>

          {/* MAIN HERO ARTWORK (HIGH-FIDELITY VECTOR SVG RENDER OF THE ASSET) */}
          <div className="relative z-10 my-2 sm:my-6 flex items-center justify-center min-h-[320px] sm:min-h-[420px] bg-[#FBFBFB] border border-[#F1F5F9]">
            <svg
              id="certified-2d-sheet-svg"
              viewBox="0 0 900 520"
              className="w-full max-w-3xl h-auto drop-shadow-md select-none"
            >
              <defs>
                {/* Soft diffused studio floor gradient */}
                <radialGradient id="studioFloorShadow" cx="50%" cy="85%" r="45%">
                  <stop offset="0%" stopColor="#0F172A" stopOpacity="0.12" />
                  <stop offset="60%" stopColor="#0F172A" stopOpacity="0.03" />
                  <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
                </radialGradient>

                {/* High-gloss pearl white ceramic body gradient */}
                <linearGradient id="pearlWhiteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="45%" stopColor="#F8FAFC" />
                  <stop offset="85%" stopColor="#E2E8F0" />
                  <stop offset="100%" stopColor="#CBD5E1" />
                </linearGradient>

                {/* Dark graphite inner core (#2B2E33) */}
                <linearGradient id="darkCoreGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#3A3E45" />
                  <stop offset="100%" stopColor="#1E2024" />
                </linearGradient>

                {/* Glowing cyan LED strip (#7BEFFF) */}
                <linearGradient id="cyanNeonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7BEFFF" />
                  <stop offset="50%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#0284C7" />
                </linearGradient>

                {/* Glowing royal blue (#2563EB) */}
                <linearGradient id="royalBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#60A5FA" />
                  <stop offset="50%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>

                {/* Glowing lavender violet (#9D7CFF) */}
                <linearGradient id="violetNeonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#C4B5FD" />
                  <stop offset="50%" stopColor="#8B5CF6" />
                  <stop offset="100%" stopColor="#6D28D9" />
                </linearGradient>

                {/* Smoked glass canopy */}
                <linearGradient id="smokedGlassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1E293B" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#0F172A" stopOpacity="0.95" />
                </linearGradient>
              </defs>

              {/* Studio Contact Shadow */}
              <ellipse cx="450" cy="435" rx="330" ry="24" fill="url(#studioFloorShadow)" />

              {/* ARCHETYPE SPECIFIC 2D RENDERS MATCHING THE 6 REFERENCE IMAGES */}
              {item.sculptArchetype === 'hubless_motorcycle' && (
                <g id="hubless-motorcycle-render" transform="translate(450, 260)">
                  {/* Front Hubless Wheel (Right side) */}
                  <g transform="translate(190, 70)">
                    {/* Outer Tire/Rim */}
                    <circle cx="0" cy="0" r="95" fill="none" stroke="url(#pearlWhiteGrad)" strokeWidth="22" />
                    {/* Dark Graphite Inner Wall */}
                    <circle cx="0" cy="0" r="82" fill="none" stroke="url(#darkCoreGrad)" strokeWidth="6" />
                    {/* Cyan LED Strip */}
                    <circle cx="0" cy="0" r="76" fill="none" stroke="#7BEFFF" strokeWidth="4" filter="drop-shadow(0 0 4px #7BEFFF)" />
                    {/* Hollow Void Center */}
                    <circle cx="0" cy="0" r="70" fill="#FBFBFB" />
                  </g>

                  {/* Rear Hubless Wheel (Left side) */}
                  <g transform="translate(-190, 70)">
                    {/* Outer Tire/Rim */}
                    <circle cx="0" cy="0" r="95" fill="none" stroke="url(#pearlWhiteGrad)" strokeWidth="24" />
                    {/* Dark Graphite Inner Wall */}
                    <circle cx="0" cy="0" r="80" fill="none" stroke="url(#darkCoreGrad)" strokeWidth="7" />
                    {/* Cyan LED Strip */}
                    <circle cx="0" cy="0" r="74" fill="none" stroke="#7BEFFF" strokeWidth="4" filter="drop-shadow(0 0 4px #7BEFFF)" />
                    {/* Hollow Void Center */}
                    <circle cx="0" cy="0" r="68" fill="#FBFBFB" />
                  </g>

                  {/* Dark Graphite Inner Negative Space Body */}
                  <path
                    d="M -160 40 C -80 -20, 80 -10, 160 50 L 140 85 C 60 40, -60 40, -140 75 Z"
                    fill="url(#darkCoreGrad)"
                  />

                  {/* Central Suspended Quantum Core Sphere */}
                  <circle cx="0" cy="30" r="28" fill="url(#cyanNeonGrad)" filter="drop-shadow(0 0 10px #7BEFFF)" opacity="0.9" />
                  <circle cx="0" cy="30" r="16" fill="#FFFFFF" opacity="0.8" />

                  {/* Seamless Monocoque Pearl White Fairing / Spine */}
                  <path
                    d="M -180 50 C -150 -30, -50 -100, 30 -105 C 100 -110, 180 -50, 195 20 C 170 -10, 120 -50, 60 -55 C -20 -60, -90 -20, -150 40 Z"
                    fill="url(#pearlWhiteGrad)"
                    stroke="#CBD5E1"
                    strokeWidth="1.5"
                  />

                  {/* Fluid Tank Section & Seat Arch */}
                  <path
                    d="M -120 -20 C -70 -70, 0 -80, 70 -50 C 40 -30, -30 -30, -80 0 Z"
                    fill="#FFFFFF"
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />

                  {/* Integrated Handlebars & Minimalist Cyan HUD Slit */}
                  <rect x="80" y="-72" width="40" height="6" rx="3" fill="#0F172A" />
                  <rect x="85" y="-70" width="30" height="2" rx="1" fill="#7BEFFF" filter="drop-shadow(0 0 2px #7BEFFF)" />
                </g>
              )}

              {item.sculptArchetype === 'neural_glide' && (
                <g id="neural-glide-render" transform="translate(450, 250)">
                  {/* Large Outer Torus Loop Body */}
                  <ellipse cx="0" cy="40" rx="260" ry="110" fill="none" stroke="url(#pearlWhiteGrad)" strokeWidth="38" />
                  {/* Inner Dark Rim */}
                  <ellipse cx="0" cy="40" rx="230" ry="85" fill="none" stroke="url(#darkCoreGrad)" strokeWidth="8" />
                  {/* Cyan LED Ring */}
                  <ellipse cx="0" cy="40" rx="222" ry="78" fill="none" stroke="#7BEFFF" strokeWidth="4" filter="drop-shadow(0 0 6px #7BEFFF)" />

                  {/* Floating Top Halo Steering Ring */}
                  <ellipse cx="0" cy="-60" rx="140" ry="45" fill="none" stroke="#7BEFFF" strokeWidth="4" filter="drop-shadow(0 0 6px #7BEFFF)" />
                  <ellipse cx="0" cy="-60" rx="146" ry="49" fill="none" stroke="url(#pearlWhiteGrad)" strokeWidth="6" />

                  {/* Central Platform & Emitter Core */}
                  <ellipse cx="0" cy="40" rx="90" ry="35" fill="url(#darkCoreGrad)" />
                  <circle cx="0" cy="40" r="30" fill="url(#cyanNeonGrad)" filter="drop-shadow(0 0 12px #7BEFFF)" />
                </g>
              )}

              {item.sculptArchetype === 'bio_bicycle' && (
                <g id="bio-bicycle-render" transform="translate(450, 260)">
                  {/* Spoke-less Wheels */}
                  <g transform="translate(180, 80)">
                    <circle cx="0" cy="0" r="88" fill="none" stroke="url(#pearlWhiteGrad)" strokeWidth="18" />
                    <circle cx="0" cy="0" r="76" fill="none" stroke="#7BEFFF" strokeWidth="3" filter="drop-shadow(0 0 4px #7BEFFF)" />
                    <circle cx="0" cy="0" r="72" fill="#FBFBFB" />
                  </g>
                  <g transform="translate(-180, 80)">
                    <circle cx="0" cy="0" r="88" fill="none" stroke="url(#pearlWhiteGrad)" strokeWidth="18" />
                    <circle cx="0" cy="0" r="76" fill="none" stroke="#7BEFFF" strokeWidth="3" filter="drop-shadow(0 0 4px #7BEFFF)" />
                    <circle cx="0" cy="0" r="72" fill="#FBFBFB" />
                  </g>

                  {/* Single Arch Monocoque Bio-Frame */}
                  <path
                    d="M -180 80 C -120 -60, -20 -90, 80 -80 C 130 -75, 170 10, 180 80 C 160 50, 120 -40, 70 -50 C 0 -60, -80 -20, -160 60 Z"
                    fill="url(#pearlWhiteGrad)"
                    stroke="#CBD5E1"
                    strokeWidth="1.5"
                  />

                  {/* Cantilevered Saddle */}
                  <path d="M -80 -60 C -60 -75, -20 -75, 10 -65 L -10 -55 Z" fill="url(#darkCoreGrad)" />

                  {/* Mid Kinetic Center Core */}
                  <circle cx="0" cy="50" r="24" fill="url(#cyanNeonGrad)" filter="drop-shadow(0 0 8px #7BEFFF)" />
                </g>
              )}

              {item.sculptArchetype === 'sky_rider_pod' && (
                <g id="sky-rider-pod-render" transform="translate(450, 240)">
                  {/* Teardrop Egg Monocoque Lower Hull */}
                  <path
                    d="M -160 60 C -180 -20, -120 -110, 0 -130 C 120 -110, 180 -20, 160 60 C 130 130, -130 130, -160 60 Z"
                    fill="url(#pearlWhiteGrad)"
                    stroke="#CBD5E1"
                    strokeWidth="2"
                  />

                  {/* Panoramic Smoked Glass Canopy */}
                  <path
                    d="M -110 30 C -120 -40, -80 -90, 0 -105 C 80 -90, 120 -40, 110 30 C 80 70, -80 70, -110 30 Z"
                    fill="url(#smokedGlassGrad)"
                  />

                  {/* Levitation Skirt Ring */}
                  <ellipse cx="0" cy="110" rx="140" ry="24" fill="none" stroke="#7BEFFF" strokeWidth="5" filter="drop-shadow(0 0 8px #7BEFFF)" />

                  {/* Lateral Winglets */}
                  <polygon points="-160,50 -230,70 -160,80" fill="url(#pearlWhiteGrad)" />
                  <polygon points="160,50 230,70 160,80" fill="url(#pearlWhiteGrad)" />
                </g>
              )}

              {item.sculptArchetype === 'gravity_weaver' && (
                <g id="gravity-weaver-render" transform="translate(450, 240)">
                  {/* Swept Manta Monocoque Flying Wings */}
                  <path
                    d="M 0 -100 C 100 -70, 280 10, 360 80 C 260 95, 140 70, 0 85 C -140 70, -260 95, -360 80 C -280 10, -100 -70, 0 -100 Z"
                    fill="url(#pearlWhiteGrad)"
                    stroke="#CBD5E1"
                    strokeWidth="2"
                  />

                  {/* Underside Lavender-Purple Luminescent Field Plate */}
                  <ellipse cx="0" cy="88" rx="220" ry="20" fill="url(#violetNeonGrad)" filter="drop-shadow(0 0 14px #9D7CFF)" />

                  {/* Centerline Smoked Glass Bridge Canopy */}
                  <ellipse cx="0" cy="-20" rx="35" ry="75" fill="url(#smokedGlassGrad)" />

                  {/* Dual Gravity Drive Toruses */}
                  <ellipse cx="-190" cy="40" rx="40" ry="20" fill="none" stroke="#9D7CFF" strokeWidth="5" filter="drop-shadow(0 0 6px #9D7CFF)" />
                  <ellipse cx="190" cy="40" rx="40" ry="20" fill="none" stroke="#9D7CFF" strokeWidth="5" filter="drop-shadow(0 0 6px #9D7CFF)" />
                </g>
              )}

              {item.sculptArchetype === 'nanolyse_neutralizer' && (
                <g id="nanolyse-neutralizer-render" transform="translate(450, 250)">
                  {/* 4 Articulated Overlapping Exoskeleton Carapace Shells */}
                  <ellipse cx="140" cy="0" rx="80" ry="60" fill="url(#pearlWhiteGrad)" stroke="#CBD5E1" strokeWidth="2" />
                  <ellipse cx="50" cy="0" rx="90" ry="72" fill="url(#pearlWhiteGrad)" stroke="#CBD5E1" strokeWidth="2" />
                  <ellipse cx="-50" cy="0" rx="100" ry="80" fill="url(#pearlWhiteGrad)" stroke="#CBD5E1" strokeWidth="2" />
                  <ellipse cx="-150" cy="0" rx="85" ry="68" fill="url(#pearlWhiteGrad)" stroke="#CBD5E1" strokeWidth="2" />

                  {/* Front Violet Iris Sensor Lens */}
                  <circle cx="190" cy="0" r="32" fill="url(#violetNeonGrad)" filter="drop-shadow(0 0 10px #8B5CF6)" />
                  <circle cx="190" cy="0" r="16" fill="#0F172A" />
                  <circle cx="190" cy="0" r="8" fill="#FFFFFF" />

                  {/* Rear Variable Propulsion Flagella */}
                  <path d="M -230 -20 Q -290 -40 -340 -25" fill="none" stroke="#CBD5E1" strokeWidth="4" />
                  <path d="M -235 0 Q -310 0 -360 10" fill="none" stroke="#CBD5E1" strokeWidth="4" />
                  <path d="M -230 20 Q -290 40 -340 25" fill="none" stroke="#CBD5E1" strokeWidth="4" />
                </g>
              )}

              {/* Universal Fallback for other archetypes */}
              {![
                'hubless_motorcycle',
                'neural_glide',
                'bio_bicycle',
                'sky_rider_pod',
                'gravity_weaver',
                'nanolyse_neutralizer'
              ].includes(item.sculptArchetype) && (
                <g id="universal-archetype-render" transform="translate(450, 240)">
                  {/* Monocoque Capsule */}
                  <ellipse cx="0" cy="20" rx="220" ry="85" fill="url(#pearlWhiteGrad)" stroke="#CBD5E1" strokeWidth="2" />
                  <ellipse cx="0" cy="-20" rx="90" ry="40" fill="url(#smokedGlassGrad)" />
                  <ellipse cx="0" cy="75" rx="180" ry="25" fill="none" stroke="#2563EB" strokeWidth="4" filter="drop-shadow(0 0 8px #2563EB)" />
                  <circle cx="0" cy="20" r="28" fill="url(#royalBlueGrad)" filter="drop-shadow(0 0 10px #2563EB)" />
                </g>
              )}

              {/* TECHNICAL ANNOTATION CALLOUT PINS WITH POINTER LINES */}
              {/* Callout 1: Top Left */}
              <g id="pin-1">
                <line x1="160" y1="110" x2="340" y2="190" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
                <circle cx="340" cy="190" r="4" fill="#2563EB" />
                <rect x="50" y="85" width="200" height="34" rx="2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
                <text x="60" y="100" fill="#0F172A" fontSize="9" fontWeight="900" fontFamily="monospace">
                  BRAIN-SYNC DIRECT LINK
                </text>
                <text x="60" y="112" fill="#64748B" fontSize="8" fontFamily="monospace">
                  Millisecond-level command
                </text>
              </g>

              {/* Callout 2: Bottom Right */}
              <g id="pin-2">
                <line x1="680" y1="360" x2="570" y2="300" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
                <circle cx="570" cy="300" r="4" fill="#059669" />
                <rect x="660" y="345" width="210" height="34" rx="2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
                <text x="670" y="360" fill="#0F172A" fontSize="9" fontWeight="900" fontFamily="monospace">
                  MAGNETIC-FIELD PROPULSION
                </text>
                <text x="670" y="372" fill="#64748B" fontSize="8" fontFamily="monospace">
                  Hubless active vectoring
                </text>
              </g>

              {/* Callout 3: Center Core */}
              <g id="pin-3">
                <line x1="450" y1="390" x2="450" y2="320" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
                <circle cx="450" cy="320" r="4" fill="#7BEFFF" />
                <rect x="360" y="380" width="180" height="28" rx="2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
                <text x="370" y="394" fill="#0F172A" fontSize="9" fontWeight="900" fontFamily="monospace">
                  QUANTUM FIELD CORE
                </text>
                <text x="370" y="404" fill="#64748B" fontSize="8" fontFamily="monospace">
                  Zero latency energy transfer
                </text>
              </g>
            </svg>
          </div>

          {/* 3. MINI ORTHOGRAPHIC PERSPECTIVE THUMBNAILS (FRONT, SIDE, REAR, TOP) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-[#E2E8F0]">
            <div className="bg-[#F8FAFC] border border-[#CBD5E1] p-2 text-center">
              <span className="text-[8px] font-mono font-bold text-[#64748B] block uppercase tracking-wider">
                VUE // FRONT
              </span>
              <div className="h-10 flex items-center justify-center">
                <div className="w-12 h-6 rounded-full border border-[#2563EB] bg-white flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-[#2563EB]" />
                </div>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-[#CBD5E1] p-2 text-center">
              <span className="text-[8px] font-mono font-bold text-[#64748B] block uppercase tracking-wider">
                VUE // SIDE
              </span>
              <div className="h-10 flex items-center justify-center">
                <div className="w-16 h-4 rounded-full border border-[#2563EB] bg-white flex items-center justify-between px-1">
                  <div className="w-2 h-2 rounded-full bg-[#7BEFFF]" />
                  <div className="w-2 h-2 rounded-full bg-[#7BEFFF]" />
                </div>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-[#CBD5E1] p-2 text-center">
              <span className="text-[8px] font-mono font-bold text-[#64748B] block uppercase tracking-wider">
                VUE // REAR
              </span>
              <div className="h-10 flex items-center justify-center">
                <div className="w-12 h-6 rounded-full border border-[#2563EB] bg-white flex items-center justify-center">
                  <div className="w-4 h-1 rounded-full bg-[#8B5CF6]" />
                </div>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-[#CBD5E1] p-2 text-center">
              <span className="text-[8px] font-mono font-bold text-[#64748B] block uppercase tracking-wider">
                VUE // TOP
              </span>
              <div className="h-10 flex items-center justify-center">
                <div className="w-16 h-7 rounded-2xl border border-[#2563EB] bg-white flex items-center justify-center">
                  <div className="w-6 h-2 rounded-full bg-[#0F172A]" />
                </div>
              </div>
            </div>
          </div>

          {/* 4. BOTTOM CLINICAL FEATURE MATRIX (5 PILLARS FROM REFERENCE SHEET) */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2 pt-4 border-t border-[#E2E8F0]">
            <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center gap-1 text-[#2563EB]">
                <Cpu className="w-3.5 h-3.5" />
                <span className="text-[9px] font-mono font-black uppercase">NEURAL CONTROL</span>
              </div>
              <p className="text-[8px] font-mono text-[#64748B] leading-tight">
                Seamless mental sync, instant latency.
              </p>
            </div>

            <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center gap-1 text-[#059669]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="text-[9px] font-mono font-black uppercase">PRE-EMPTIVE AI</span>
              </div>
              <p className="text-[8px] font-mono text-[#64748B] leading-tight">
                Hazard prediction & 360° active balance.
              </p>
            </div>

            <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center gap-1 text-[#8B5CF6]">
                <Activity className="w-3.5 h-3.5" />
                <span className="text-[9px] font-mono font-black uppercase">NANO-SKIN</span>
              </div>
              <p className="text-[8px] font-mono text-[#64748B] leading-tight">
                Self-healing white ceramic surface.
              </p>
            </div>

            <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center gap-1 text-amber-600">
                <Zap className="w-3.5 h-3.5" />
                <span className="text-[9px] font-mono font-black uppercase">POWER FLOW</span>
              </div>
              <p className="text-[8px] font-mono text-[#64748B] leading-tight">
                Limitless decentralized energy induction.
              </p>
            </div>

            <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1 col-span-2 sm:col-span-1">
              <div className="flex items-center gap-1 text-[#0F172A]">
                <Compass className="w-3.5 h-3.5" />
                <span className="text-[9px] font-mono font-black uppercase">HYPER-CONNECT</span>
              </div>
              <p className="text-[8px] font-mono text-[#64748B] leading-tight">
                Full telemetry into certified neural mesh.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ORTHOGRAPHIC TAB */}
      {activeTab === 'ortho' && (
        <div className="mt-4 bg-white border border-[#CBD5E1] p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <h3 className="font-mono font-black text-xs uppercase tracking-wider text-[#0F172A]">
              PROJECTIONS ORTHOGRAPHIQUES NORMALISÉES (ÉCHELLE 1:1)
            </h3>
            <span className="text-[9px] font-mono text-[#64748B]">CAD SPEC V2126.4</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#0F172A]">
                <span>VUE DE CÔTÉ (PROFILE VIEW)</span>
                <span className="text-[#2563EB]">{item.dimensions.length} × {item.dimensions.height}</span>
              </div>
              <div className="h-[250px] bg-white border border-[#E2E8F0] overflow-hidden">
                <OrthographicAssetPreview item={item} params={params} view="side" />
              </div>
            </div>

            <div className="p-4 bg-[#F8FAFC] border border-[#CBD5E1] space-y-2">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#0F172A]">
                <span>VUE DU DESSUS (TOP-DOWN PLAN)</span>
                <span className="text-[#2563EB]">{item.dimensions.length} × {item.dimensions.width}</span>
              </div>
              <div className="h-[250px] bg-white border border-[#E2E8F0] overflow-hidden">
                <OrthographicAssetPreview item={item} params={params} view="top" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MASTER PROMPT TAB */}
      {activeTab === 'prompt' && (
        <div className="mt-4 bg-white border border-[#CBD5E1] p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
              <h3 className="font-mono font-black text-xs uppercase tracking-wider text-[#0F172A]">
                MASTER PROMPT CERTIFIED 2126 — {masterPromptMeta.categoryBadge}
              </h3>
            </div>
            <button
              onClick={copyPrompt}
              className="px-2.5 py-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer transition-colors"
            >
              {copiedPrompt ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedPrompt ? 'Copié !' : 'Copier Master Prompt'}</span>
            </button>
          </div>

          <div className="p-4 bg-[#F8FAFC] border border-[#CBD5E1] font-mono text-[11px] leading-relaxed text-[#334155] select-all">
            {activePromptText}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[10px] text-[#64748B]">
            <div className="p-2.5 bg-white border border-[#E2E8F0]">
              <strong className="text-[#0F172A] block mb-1">Règles Stylistiques Clés :</strong>
              <ul className="list-disc list-inside space-y-0.5">
                <li>Marque officielle CERTIFIED (aucune mention Neuralraga)</li>
                <li>Monocoque continu sans jointure ni visserie</li>
                <li>Céramique nano-soie blanc cassé #F5F5F3 & graphite #2B2E33</li>
                <li>Lévitation magnétique vectorielle sans moyeu (Hubless)</li>
              </ul>
            </div>

            <div className="p-2.5 bg-white border border-[#E2E8F0]">
              <strong className="text-[#0F172A] block mb-1">Éclairage & Rendu Studio :</strong>
              <ul className="list-disc list-inside space-y-0.5">
                <li>Fond neutre studio blanc ou gris clair diffus</li>
                <li>Clearcoat laqué brillant avec reflets nets</li>
                <li>Bandeaux LED néons cyan (#7BEFFF) ou bleu roi (#2563EB)</li>
                <li>Planche de design industriel Apple 2126 photoréaliste 8k</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 5. PRIMARY CALL-TO-ACTION: CONVERT 2D TO 3D MODEL */}
      <div className="mt-4 p-4 bg-gradient-to-r from-[#EFF6FF] via-white to-[#EFF6FF] border-2 border-[#2563EB] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-ping" />
            <span className="font-mono font-black text-xs uppercase tracking-wider text-[#0F172A]">
              PASSERELLE 2D → 3D (SAM 3D INFERENCE ENGINE)
            </span>
          </div>
          <p className="text-[11px] font-mono text-[#64748B]">
            Convertit la fiche 2D en modèle 3D géométrique texturé via inférence sémantique & reconstruction volumique.
          </p>
        </div>

        <button
          id="btn-convert-2d-to-3d"
          onClick={onConvertTo3D}
          disabled={isConverting}
          className="w-full sm:w-auto px-6 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-black text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center space-x-2 shrink-0 group"
        >
          <Zap className="w-4 h-4 group-hover:scale-110 transition-transform" />
          <span>{isConverting ? 'Inférence SAM 3D en cours...' : '⚡ CONVERTIR EN MODÈLE 3D'}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};
