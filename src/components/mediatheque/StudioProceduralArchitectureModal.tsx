import React, { useState } from 'react';
import {
  Layers,
  Cpu,
  Code,
  Copy,
  Check,
  Zap,
  Box,
  Sparkles,
  X,
  FileCode,
  ShieldCheck
} from 'lucide-react';

interface StudioProceduralArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SCRIPT_CODE = `// ===============================================================
// CERTIFIED 2126 - PROCEDURAL THREE.JS HARD-SURFACE ARCHITECTURE
// Stack: Three.js + CSG (three-bvh-csg) + PBR MeshPhysicalMaterial
// ===============================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class CertifiedHardSurfacePipeline {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;

  constructor(canvas: HTMLCanvasElement) {
    // 1. Studio Scène Sombre (#0B0F17)
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0f17);
    this.scene.fog = new THREE.FogExp2(0x0b0f17, 0.04);

    // 2. Caméra Perspective
    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(5, 3.5, 6);

    // 3. Renderer ACES Filmic Tone Mapping
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;

    this.setupLighting();
    this.setupTechnicalGrid();
  }

  // 4. Studio Clinical Lighting
  private setupLighting(): void {
    // Key Light
    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(6, 10, 6);
    key.castShadow = true;
    this.scene.add(key);

    // Rim Light (Royal Blue #2563EB)
    const rim = new THREE.DirectionalLight(0x2563eb, 2.2);
    rim.position.set(-8, 4, -8);
    this.scene.add(rim);

    // Fill Light (Cyan #7BEFFF)
    const fill = new THREE.DirectionalLight(0x7befff, 1.2);
    fill.position.set(8, -2, -6);
    this.scene.add(fill);

    this.scene.add(new THREE.AmbientLight(0x1e293b, 0.8));
  }

  private setupTechnicalGrid(): void {
    const grid = new THREE.GridHelper(16, 32, 0x2563eb, 0x1e293b);
    grid.position.y = -1.2;
    this.scene.add(grid);
  }

  // 5. High-End PBR Lacquered White Shader with High Clearcoat
  public createCertifiedPBRMaterial(): THREE.MeshPhysicalMaterial {
    return new THREE.MeshPhysicalMaterial({
      color: 0xf5f5f3,        // Blanc cassé nano-soie
      metalness: 0.15,
      roughness: 0.08,
      clearcoat: 1.0,         // Fort clearcoat
      clearcoatRoughness: 0.04,
      reflectivity: 0.95,
      side: THREE.DoubleSide
    });
  }

  // 6. Cyan Neon Emissive Shader (#7BEFFF)
  public createNeonMaterial(): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color: 0x7befff,
      emissive: 0x7befff,
      emissiveIntensity: 1.6,
      roughness: 0.1,
      metalness: 0.1
    });
  }
}
`;

export const StudioProceduralArchitectureModal: React.FC<StudioProceduralArchitectureModalProps> = ({
  isOpen,
  onClose
}) => {
  const [copiedScript, setCopiedScript] = useState(false);

  if (!isOpen) return null;

  const copyScript = () => {
    navigator.clipboard.writeText(SCRIPT_CODE);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/75 backdrop-blur-xs animate-fadeIn font-mono text-[#0F172A]">
      <div className="bg-white border-2 border-[#2563EB] shadow-2xl max-w-3xl w-full p-6 space-y-5 relative max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-[#2563EB] text-white flex items-center justify-center font-black text-xs">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-black text-sm uppercase tracking-tight text-[#0F172A]">
                  ARCHITECTURE LOGICIELLE PROCÉDURALE THREE.JS
                </h3>
                <span className="px-1.5 py-0.2 bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] text-[9px] font-bold uppercase">
                  CERTIFIED HARD-SURFACE
                </span>
              </div>
              <p className="text-[10px] text-[#64748B]">
                Spécifications techniques : SDF, Marching Cubes, CSG Manifold WASM, PBR Clearcoat.
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-[#94A3B8] hover:text-[#0F172A] p-1 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Architectural Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] space-y-1">
            <div className="flex items-center gap-1.5 text-[#2563EB]">
              <Box className="w-3.5 h-3.5" />
              <strong className="text-xs uppercase">1. Géométrie CSG & SDF Manifold</strong>
            </div>
            <p className="text-[10px] text-[#64748B] leading-relaxed">
              Opérations booléennes directes (différence pour les vides négatifs, union pour le monocoque) sans couture ni intersection non manifold.
            </p>
          </div>

          <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] space-y-1">
            <div className="flex items-center gap-1.5 text-emerald-700">
              <Layers className="w-3.5 h-3.5" />
              <strong className="text-xs uppercase">2. Subdivisions Catmull-Clark</strong>
            </div>
            <p className="text-[10px] text-[#64748B] leading-relaxed">
              Lissage biomorphique continu assurant un écoulement parfait de la surface et la disparition de tout angle vif ou visserie.
            </p>
          </div>

          <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] space-y-1">
            <div className="flex items-center gap-1.5 text-purple-700">
              <Sparkles className="w-3.5 h-3.5" />
              <strong className="text-xs uppercase">3. Shader PBR Blanc Laqué</strong>
            </div>
            <p className="text-[10px] text-[#64748B] leading-relaxed">
              MeshPhysicalMaterial avec clearcoat: 1.0, clearcoatRoughness: 0.04, transmission subtile et reflets specular nets.
            </p>
          </div>

          <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] space-y-1">
            <div className="flex items-center gap-1.5 text-amber-700">
              <Zap className="w-3.5 h-3.5" />
              <strong className="text-xs uppercase">4. Post-Processing & Bloom</strong>
            </div>
            <p className="text-[10px] text-[#64748B] leading-relaxed">
              UnrealBloomPass calibré sur le bandeau cyan (#7BEFFF) et bleu roi (#2563EB) avec SSAO pour les ombres d'occlusion ambiante.
            </p>
          </div>
        </div>

        {/* Full Script Box */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#0F172A] flex items-center gap-1.5">
              <FileCode className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Script d'Initialisation Three.js Complet :</span>
            </span>

            <button
              onClick={copyScript}
              className="px-2.5 py-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer"
            >
              {copiedScript ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedScript ? 'Copié !' : 'Copier le script'}</span>
            </button>
          </div>

          <pre className="p-3.5 bg-[#0B0F17] text-[#7BEFFF] text-[10px] font-mono leading-relaxed overflow-x-auto select-all border border-[#1E293B] max-h-56">
            {SCRIPT_CODE}
          </pre>
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-[10px] text-[#64748B]">
          <span className="flex items-center gap-1 text-emerald-700">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Architecture 100% conforme à la charte CERTIFIED 2126</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#0F172A] text-white text-xs font-bold uppercase cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
