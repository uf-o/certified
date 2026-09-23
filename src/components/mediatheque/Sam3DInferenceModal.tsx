import React, { useEffect, useState } from 'react';
import { Beyond3DItem, BeyondModelParams } from '../../types.js';
import { SAM_3D_INFERENCE_PROMPT_TEMPLATE } from '../../data/beyond2126Catalog.js';
import {
  Zap,
  CheckCircle2,
  Layers,
  Sparkles,
  Cpu,
  Scan,
  Activity,
  ArrowRight,
  ShieldCheck,
  X
} from 'lucide-react';

interface Sam3DInferenceModalProps {
  isOpen: boolean;
  item: Beyond3DItem;
  params: BeyondModelParams;
  onClose: () => void;
  onComplete: () => void;
}

const INFERENCE_STEPS = [
  {
    num: 1,
    title: 'Analyse Sémantique RGB & Isolation de l’Entité',
    desc: 'Détection du contour de l’objet cible et isolation précise dans l’espace RGB sans bruit de fond.',
    durationMs: 700
  },
  {
    num: 2,
    title: 'Extraction Automatique du Masque 2D (SAM Zero-Shot)',
    desc: 'Génération du masque alpha haute résolution par Segmentation Anything sans entraînement préalable.',
    durationMs: 650
  },
  {
    num: 3,
    title: 'Estimation de la Carte de Profondeur Monoculaire & Normales',
    desc: 'Calcul des gradients Z et estimation de la courbure surfacique et de la position caméra.',
    durationMs: 800
  },
  {
    num: 4,
    title: 'Génération de Primitives Gaussiennes (Gaussian Splatting)',
    desc: 'Synthèse de 128 000 ellipsoïdes 3D cohérents pour former le nuage de points volumétrique dense.',
    durationMs: 900
  },
  {
    num: 5,
    title: 'Complétion Sémantique des Faces Cachées & Volumes',
    desc: 'Déduction par symétrie et cohérence géométrique des faces dorsales et inférieures non visibles.',
    durationMs: 850
  },
  {
    num: 6,
    title: 'Maillage PBR Final & Baking de Texture (Export GLB)',
    desc: 'Conversion en mesh manifold propre, application du clearcoat blanc laqué et néons émissifs.',
    durationMs: 700
  }
];

export const Sam3DInferenceModal: React.FC<Sam3DInferenceModalProps> = ({
  isOpen,
  item,
  params,
  onClose,
  onComplete
}) => {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [progressPercent, setProgressPercent] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [gaussianCount, setGaussianCount] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setCurrentStepIdx(0);
      setProgressPercent(0);
      setIsFinished(false);
      setGaussianCount(0);
      return;
    }

    let isMounted = true;
    let accumulatedTime = 0;
    const totalDuration = INFERENCE_STEPS.reduce((acc, s) => acc + s.durationMs, 0);

    const stepTimers: NodeJS.Timeout[] = [];

    INFERENCE_STEPS.forEach((step, idx) => {
      accumulatedTime += step.durationMs;
      const t = setTimeout(() => {
        if (!isMounted) return;
        setCurrentStepIdx(idx);
        const percent = Math.min(100, Math.round(((idx + 1) / INFERENCE_STEPS.length) * 100));
        setProgressPercent(percent);

        if (idx >= 3) {
          setGaussianCount(Math.round(((idx - 2) / 3) * 128000));
        }

        if (idx === INFERENCE_STEPS.length - 1) {
          setTimeout(() => {
            if (!isMounted) return;
            setIsFinished(true);
            setGaussianCount(128000);
          }, step.durationMs);
        }
      }, accumulatedTime - step.durationMs);
      stepTimers.push(t);
    });

    return () => {
      isMounted = false;
      stepTimers.forEach(clearTimeout);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/75 backdrop-blur-xs animate-fadeIn font-mono">
      <div className="bg-white border-2 border-[#2563EB] shadow-2xl max-w-2xl w-full p-6 space-y-6 relative overflow-hidden">
        {/* Animated laser scanning line along modal top */}
        <div
          className="absolute top-0 left-0 right-0 h-1 bg-[#2563EB] animate-pulse"
          style={{ width: `${progressPercent}%`, transition: 'width 0.3s ease-out' }}
        />

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-[#2563EB] text-white flex items-center justify-center font-black text-sm shadow-2xs">
              <Zap className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-black text-sm sm:text-base uppercase tracking-tight text-[#0F172A]">
                  PIPELINE D'INFÉRENCE SAM 3D
                </h3>
                <span className="px-1.5 py-0.2 bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] text-[9px] font-bold uppercase">
                  ZERO-CREDIT ENGINE
                </span>
              </div>
              <p className="text-[10px] text-[#64748B]">
                Reconstruction géométrique monoculaire & synthèse volumique automatisée.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-[#94A3B8] hover:text-[#0F172A] p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Real-time Progress Bar & Gaussian Counter */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#2563EB] uppercase">
              {isFinished ? 'Inférence terminée' : `Étape ${currentStepIdx + 1}/6 : ${INFERENCE_STEPS[currentStepIdx].title}`}
            </span>
            <span className="font-mono text-[#0F172A]">{progressPercent}%</span>
          </div>

          <div className="w-full bg-[#E2E8F0] h-2.5 overflow-hidden">
            <div
              className="bg-[#2563EB] h-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] text-[#64748B] pt-1">
            <span>Asset : <strong className="text-[#0F172A]">{item.name}</strong></span>
            <span>Nuage de points : <strong className="text-[#2563EB] font-bold">{gaussianCount.toLocaleString()} Gaussiennes</strong></span>
          </div>
        </div>

        {/* 6 Step Interactive Visual Pipeline */}
        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
          {INFERENCE_STEPS.map((step, idx) => {
            const isPassed = idx < currentStepIdx || isFinished;
            const isCurrent = idx === currentStepIdx && !isFinished;

            return (
              <div
                key={step.num}
                className={`p-3 border text-xs transition-all flex items-start gap-3 ${
                  isCurrent
                    ? 'bg-[#EFF6FF] border-[#2563EB] shadow-xs'
                    : isPassed
                    ? 'bg-[#F8FAFC] border-[#CBD5E1] text-[#334155]'
                    : 'bg-white border-[#E2E8F0] opacity-40'
                }`}
              >
                <div
                  className={`w-6 h-6 shrink-0 flex items-center justify-center font-black text-[10px] border ${
                    isPassed
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : isCurrent
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-white text-[#94A3B8] border-[#CBD5E1]'
                  }`}
                >
                  {isPassed ? <CheckCircle2 className="w-3.5 h-3.5" /> : step.num}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className={`font-bold text-xs uppercase ${isCurrent ? 'text-[#2563EB]' : 'text-[#0F172A]'}`}>
                      {step.title}
                    </h4>
                    {isCurrent && (
                      <span className="px-1.5 py-0.2 bg-[#2563EB] text-white text-[8px] font-bold uppercase animate-pulse">
                        EN COURS
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-[#64748B] mt-0.5 leading-tight">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer info & Handover to Dark Viewport */}
        <div className="pt-3 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-[10px] text-emerald-700">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Exécution 100% locale • 0 crédit consommé • 0 dépendance API externe</span>
          </div>

          <button
            onClick={() => {
              onComplete();
              onClose();
            }}
            disabled={!isFinished}
            className={`w-full sm:w-auto px-5 py-2.5 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              isFinished
                ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-md hover:scale-102'
                : 'bg-[#CBD5E1] text-[#64748B] cursor-not-allowed'
            }`}
          >
            <span>{isFinished ? 'OUVRIR LE VIEWPORT 3D SOMBRE' : 'Traitement en cours...'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
