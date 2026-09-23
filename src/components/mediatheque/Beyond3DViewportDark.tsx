import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Beyond3DItem, BeyondModelParams } from '../../types.js';
import { BeyondProceduralSculptor, SculptResult } from '../../utils/beyondProceduralSculptor.js';
import { Beyond3DExporter } from '../../utils/exporters3D.js';
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  Camera,
  Eye,
  Zap,
  Download,
  ShieldCheck,
  Sparkles,
  Layers,
  Box,
  Check,
  Play,
  Pause,
  ArrowLeft
} from 'lucide-react';

interface Beyond3DViewportDarkProps {
  item: Beyond3DItem;
  params: BeyondModelParams;
  onModelGenerated?: (group: THREE.Group) => void;
  onBackTo2D?: () => void;
}

export const Beyond3DViewportDark: React.FC<Beyond3DViewportDarkProps> = ({
  item,
  params,
  onModelGenerated,
  onBackTo2D
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isWireframe, setIsWireframe] = useState(params.wireframe);
  const [lightingPreset, setLightingPreset] = useState<'studio_dark' | 'cyan_neon' | 'cyber_violet'>('studio_dark');
  const [stats, setStats] = useState({ vertices: 0, triangles: 0, fps: 60 });
  const [exportingFormat, setExportingFormat] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  // Refs for 3D state
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const currentModelGroupRef = useRef<THREE.Group | null>(null);
  const animatablesRef = useRef<SculptResult['animatables']>([]);
  const frameIdRef = useRef<number>(0);

  // Initialize Three.js Dark Scene
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 520;

    // 1. Dark Studio Scene (#0B0F17)
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0f17);
    scene.fog = new THREE.FogExp2(0x0b0f17, 0.04);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(4.5, 3.2, 5.5);
    cameraRef.current = camera;

    // 3. Renderer with ACES Filmic Tone Mapping
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    rendererRef.current = renderer;

    // 4. OrbitControls
    const controls = new OrbitControls(camera, canvasRef.current);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 25;
    controls.minDistance = 1.2;
    controls.target.set(0, 0, 0);
    controlsRef.current = controls;

    // 5. Studio Lighting for High-Contrast Dark Viewport
    // Key Light
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(6, 10, 6);
    keyLight.castShadow = true;
    scene.add(keyLight);

    // Rim Light (Certified Royal Blue #2563EB)
    const blueRimLight = new THREE.DirectionalLight(0x2563eb, 2.2);
    blueRimLight.position.set(-8, 4, -8);
    scene.add(blueRimLight);

    // Cyan Fill Light (#7BEFFF)
    const cyanFillLight = new THREE.DirectionalLight(0x7befff, 1.2);
    cyanFillLight.position.set(8, -2, -6);
    scene.add(cyanFillLight);

    // Soft Ambient
    const ambientLight = new THREE.AmbientLight(0x1e293b, 0.8);
    scene.add(ambientLight);

    // Dark Technical Grid
    const gridHelper = new THREE.GridHelper(16, 32, 0x2563eb, 0x1e293b);
    gridHelper.position.y = -1.2;
    scene.add(gridHelper);

    // Floor Shadow Receiver Disc
    const floorGeo = new THREE.CircleGeometry(7, 64);
    const floorMat = new THREE.MeshBasicMaterial({
      color: 0x050810,
      transparent: true,
      opacity: 0.6
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -1.21;
    scene.add(floorMesh);

    // 6. Animation Loop
    let lastTime = performance.now();
    let frameCount = 0;
    let fpsTime = performance.now();

    const animate = (time: number) => {
      frameIdRef.current = requestAnimationFrame(animate);

      const delta = (time - lastTime) / 1000;
      lastTime = time;

      // Calculate FPS
      frameCount++;
      if (time - fpsTime >= 1000) {
        setStats((prev) => ({ ...prev, fps: Math.round((frameCount * 1000) / (time - fpsTime)) }));
        frameCount = 0;
        fpsTime = time;
      }

      // Auto-rotation of model
      if (autoRotate && currentModelGroupRef.current) {
        currentModelGroupRef.current.rotation.y += delta * 0.45;
      }

      // Animatable sub-components (pulsing core, rotating rings, flagella)
      if (animatablesRef.current.length > 0) {
        animatablesRef.current.forEach((anim) => {
          if (anim.type === 'rotate_y') anim.object.rotation.y += delta * anim.speed;
          if (anim.type === 'rotate_z') anim.object.rotation.z += delta * anim.speed;
          if (anim.type === 'float_y' && anim.baseY !== undefined) {
            anim.object.position.y = anim.baseY + Math.sin(time * 0.002 * anim.speed) * 0.12;
          }
        });
      }

      controls.update();
      renderer.render(scene, camera);
    };

    frameIdRef.current = requestAnimationFrame(animate);

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries[0] || !rendererRef.current || !cameraRef.current) return;
      const { width: w, height: h } = entries[0].contentRect;
      if (w === 0 || h === 0) return;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    });

    resizeObserver.observe(containerRef.current);

    return () => {
      cancelAnimationFrame(frameIdRef.current);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  // Re-sculpt model whenever item, params or wireframe state changes
  useEffect(() => {
    if (!sceneRef.current) return;

    // Remove previous model
    if (currentModelGroupRef.current) {
      sceneRef.current.remove(currentModelGroupRef.current);
      currentModelGroupRef.current.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      currentModelGroupRef.current = null;
    }

    // Sculpt procedural model
    const sculptParams: BeyondModelParams = {
      ...params,
      wireframe: isWireframe
    };

    const sculptResult = BeyondProceduralSculptor.sculpt(item, sculptParams);
    currentModelGroupRef.current = sculptResult.group;
    animatablesRef.current = sculptResult.animatables;

    sceneRef.current.add(sculptResult.group);

    // Count vertices & triangles
    let verts = 0;
    let tris = 0;
    sculptResult.group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.geometry) {
          const pos = mesh.geometry.attributes.position;
          if (pos) verts += pos.count;
          if (mesh.geometry.index) {
            tris += mesh.geometry.index.count / 3;
          } else if (pos) {
            tris += pos.count / 3;
          }
        }
      }
    });

    setStats((prev) => ({
      ...prev,
      vertices: verts,
      triangles: Math.round(tris)
    }));

    if (onModelGenerated) {
      onModelGenerated(sculptResult.group);
    }
  }, [item, params, isWireframe]);

  // View Presets
  const setCameraPreset = (type: 'perspective' | 'front' | 'top' | 'side') => {
    if (!cameraRef.current || !controlsRef.current) return;
    const dist = 6;
    if (type === 'perspective') cameraRef.current.position.set(4.5, 3.2, 5.5);
    if (type === 'front') cameraRef.current.position.set(0, 0.5, dist);
    if (type === 'top') cameraRef.current.position.set(0, dist, 0.01);
    if (type === 'side') cameraRef.current.position.set(dist, 0.5, 0);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  const handleExport = async (format: 'glb' | 'gltf' | 'ply' | 'b3d') => {
    if (!currentModelGroupRef.current) return;
    const baseFilename = `Certified_2126_${item.modelCode}`;
    setExportingFormat(format);

    try {
      if (format === 'glb') {
        await Beyond3DExporter.exportGLB(currentModelGroupRef.current, baseFilename);
      } else if (format === 'gltf') {
        await Beyond3DExporter.exportGLTF(currentModelGroupRef.current, baseFilename);
      } else if (format === 'ply') {
        await Beyond3DExporter.exportPLY(currentModelGroupRef.current, baseFilename);
      } else if (format === 'b3d') {
        await Beyond3DExporter.exportB3D(currentModelGroupRef.current, item, params, baseFilename);
      }
      setExportSuccess(`Modèle exporté en .${format.toUpperCase()} avec succès.`);
      setTimeout(() => setExportSuccess(null), 3500);
    } catch (err: any) {
      console.error(err);
    } finally {
      setExportingFormat(null);
    }
  };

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

  return (
    <div
      ref={containerRef}
      id="beyond-3d-dark-viewport-container"
      className={`bg-[#0B0F17] border-2 border-[#2563EB] shadow-2xl relative flex flex-col font-mono text-white transition-all overflow-hidden ${
        isFullscreen ? 'fixed inset-0 z-50 p-6' : 'h-[540px] sm:h-[640px] p-4 sm:p-6'
      }`}
    >
      {/* 1. DARK VIEWPORT HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1E293B]">
        <div className="flex items-center space-x-2.5">
          {onBackTo2D && (
            <button
              onClick={onBackTo2D}
              className="px-2.5 py-1.5 bg-[#1E293B] hover:bg-[#334155] text-[#94A3B8] hover:text-white border border-[#334155] text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer transition-colors"
              title="Retourner à la fiche 2D"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Fiche 2D</span>
            </button>
          )}

          <div className="w-8 h-8 bg-[#2563EB] text-white flex items-center justify-center font-black text-xs shadow-2xs">
            3D
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-black text-xs sm:text-sm uppercase tracking-tight text-white">
                VIEWPORT 3D SOMBRE // CERTIFIED STUDIO
              </span>
              <span className="px-1.5 py-0.2 bg-[#2563EB] text-white text-[8px] sm:text-[9px] font-bold uppercase tracking-wider">
                PBR PHYSICAL SHADER
              </span>
              <span className="px-1.5 py-0.2 bg-emerald-950 text-emerald-400 border border-emerald-700 text-[8px] font-bold uppercase">
                SAM 3D INFERENCE COMPLETE
              </span>
            </div>
            <p className="text-[10px] text-[#94A3B8]">
              Mesh géométrique haute fidélité • Blanc laqué clearcoat 1.0 • Néons émissifs bleus / cyan
            </p>
          </div>
        </div>

        {/* Quick View Controls */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 text-[10px]">
          {/* Play/Pause Rotation */}
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`p-1.5 border transition-all cursor-pointer flex items-center gap-1 ${
              autoRotate
                ? 'bg-[#2563EB] border-[#2563EB] text-white'
                : 'bg-[#1E293B] border-[#334155] text-[#94A3B8] hover:text-white'
            }`}
            title={autoRotate ? 'Mettre la rotation en pause' : 'Reprendre la rotation'}
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{autoRotate ? 'Auto-Rotate' : 'Pause'}</span>
          </button>

          {/* Wireframe toggle */}
          <button
            onClick={() => setIsWireframe(!isWireframe)}
            className={`p-1.5 border transition-all cursor-pointer flex items-center gap-1 ${
              isWireframe
                ? 'bg-amber-600 border-amber-600 text-white'
                : 'bg-[#1E293B] border-[#334155] text-[#94A3B8] hover:text-white'
            }`}
            title="Activer/Désactiver le maillage filaire (Wireframe)"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Wireframe</span>
          </button>

          {/* Camera Presets */}
          <div className="hidden md:flex items-center bg-[#1E293B] border border-[#334155] p-0.5">
            <button
              onClick={() => setCameraPreset('perspective')}
              className="px-2 py-0.5 hover:text-white text-[#94A3B8] cursor-pointer"
            >
              Persp
            </button>
            <button
              onClick={() => setCameraPreset('front')}
              className="px-2 py-0.5 hover:text-white text-[#94A3B8] cursor-pointer"
            >
              Face
            </button>
            <button
              onClick={() => setCameraPreset('top')}
              className="px-2 py-0.5 hover:text-white text-[#94A3B8] cursor-pointer"
            >
              Haut
            </button>
            <button
              onClick={() => setCameraPreset('side')}
              className="px-2 py-0.5 hover:text-white text-[#94A3B8] cursor-pointer"
            >
              Côté
            </button>
          </div>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 bg-[#1E293B] hover:bg-[#334155] border border-[#334155] text-[#94A3B8] hover:text-white cursor-pointer"
            title={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 2. THE THREE.JS CANVAS CONTAINER */}
      <div className="relative flex-1 min-h-0 my-3 overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />

        {/* Real-Time Stats HUD Overlay */}
        <div className="absolute bottom-3 left-3 bg-[#0B0F17]/80 backdrop-blur-xs border border-[#1E293B] px-3 py-2 text-[10px] space-y-1 select-none pointer-events-none">
          <div className="flex items-center justify-between space-x-3 text-[#94A3B8]">
            <span>Triangles :</span>
            <strong className="text-white font-mono">{stats.triangles.toLocaleString()}</strong>
          </div>
          <div className="flex items-center justify-between space-x-3 text-[#94A3B8]">
            <span>Sommets :</span>
            <strong className="text-white font-mono">{stats.vertices.toLocaleString()}</strong>
          </div>
          <div className="flex items-center justify-between space-x-3 text-[#94A3B8]">
            <span>Fréquence :</span>
            <strong className="text-emerald-400 font-mono">{stats.fps} FPS</strong>
          </div>
        </div>

        {/* OrbitControls Hint Overlay */}
        <div className="absolute top-3 right-3 bg-[#0B0F17]/70 backdrop-blur-xs border border-[#1E293B] px-2.5 py-1 text-[9px] text-[#94A3B8] select-none pointer-events-none">
          Clic gauche : Pivoter • Molette : Zoomer • Clic droit : Glisser
        </div>

        {/* Export Success Toast */}
        {exportSuccess && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-emerald-950 border border-emerald-500 text-emerald-300 px-4 py-2 text-xs font-bold shadow-lg flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{exportSuccess}</span>
          </div>
        )}
      </div>

      {/* 3. EXPORT 3D FORMATS BAR (.GLB, .GLTF, .PLY, .B3D) */}
      <div className="pt-3 border-t border-[#1E293B] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center space-x-2 text-[11px] text-[#94A3B8]">
          <Download className="w-4 h-4 text-[#2563EB]" />
          <span>Télécharger le modèle 3D :</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* GLB */}
          <button
            onClick={() => handleExport('glb')}
            disabled={exportingFormat !== null}
            className="flex-1 sm:flex-initial px-3 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 shadow-2xs"
          >
            <Download className="w-3 h-3" />
            <span>{exportingFormat === 'glb' ? 'Export...' : '.GLB (Web 3D)'}</span>
          </button>

          {/* GLTF */}
          <button
            onClick={() => handleExport('gltf')}
            disabled={exportingFormat !== null}
            className="flex-1 sm:flex-initial px-3 py-1.5 bg-[#1E293B] hover:bg-[#334155] border border-[#334155] text-white text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1"
          >
            <span>{exportingFormat === 'gltf' ? 'Export...' : '.GLTF (JSON)'}</span>
          </button>

          {/* PLY */}
          <button
            onClick={() => handleExport('ply')}
            disabled={exportingFormat !== null}
            className="flex-1 sm:flex-initial px-3 py-1.5 bg-[#1E293B] hover:bg-[#334155] border border-[#334155] text-white text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1"
          >
            <span>{exportingFormat === 'ply' ? 'Export...' : '.PLY (Points/Mesh)'}</span>
          </button>

          {/* B3D */}
          <button
            onClick={() => handleExport('b3d')}
            disabled={exportingFormat !== null}
            className="flex-1 sm:flex-initial px-3 py-1.5 bg-amber-950 hover:bg-amber-900 border border-amber-700 text-amber-300 text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1"
          >
            <span>{exportingFormat === 'b3d' ? 'Export...' : '.B3D (Binary Chunk)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
