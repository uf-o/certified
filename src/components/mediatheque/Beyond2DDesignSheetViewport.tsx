import React, { useState } from 'react';
import { Beyond3DItem } from '../../types.js';
import { Download, Maximize2, Minimize2 } from 'lucide-react';

interface Beyond2DDesignSheetViewportProps {
  item: Beyond3DItem;
}

type OrthoView = 'front' | 'side' | 'rear' | 'top';

export const Beyond2DDesignSheetViewport: React.FC<Beyond2DDesignSheetViewportProps> = ({ item }) => {
  const [activeView, setActiveView] = useState<OrthoView>('front');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const downloadSvg = () => {
    const svg = document.getElementById('certified-2d-sheet-svg');
    if (!svg) return;
    const source = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CERTIFIED_2126_${item.modelCode}_2D.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const viewLabel: Record<OrthoView, string> = {
    front: 'FRONT',
    side: 'SIDE',
    rear: 'REAR',
    top: 'TOP',
  };

  return (
    <section
      className={`bg-white border border-[#CBD5E1] shadow-sm relative ${
        isFullscreen ? 'fixed inset-0 z-50 overflow-auto p-4 sm:p-8' : 'p-4 sm:p-6'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-1 bg-[#2563EB] text-white text-[9px] font-mono font-black tracking-widest">2D</span>
            <h2 className="font-mono font-black text-xs sm:text-sm uppercase text-[#0F172A]">
              DESIGN SHEET // {item.modelCode}
            </h2>
          </div>
          <p className="mt-1 text-[10px] font-mono text-[#64748B]">
            {item.name} · CERTIFIED 2126 · ORTHOGRAPHIC DESIGN VIEWS
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={downloadSvg}
            className="px-2.5 py-2 border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#334155] text-[9px] font-mono font-bold uppercase flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            SVG
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((value) => !value)}
            className="px-2.5 py-2 border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#334155] text-[9px] font-mono font-bold uppercase flex items-center gap-1.5"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            {isFullscreen ? 'FERMER' : 'PLEIN ÉCRAN'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 py-4">
        {(Object.keys(viewLabel) as OrthoView[]).map((view) => (
          <button
            key={view}
            type="button"
            onClick={() => setActiveView(view)}
            className={`px-4 py-2 border text-[10px] font-mono font-black tracking-wider transition-colors ${
              activeView === view
                ? 'bg-[#2563EB] border-[#2563EB] text-white'
                : 'bg-white border-[#CBD5E1] text-[#475569] hover:bg-[#F8FAFC]'
            }`}
          >
            {viewLabel[view]}
          </button>
        ))}
      </div>

      <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-2 sm:p-4 overflow-hidden">
        <svg
          id="certified-2d-sheet-svg"
          viewBox="0 0 1000 620"
          className="w-full h-auto"
          role="img"
          aria-label={`${item.name} ${viewLabel[activeView]} orthographic design view`}
        >
          <rect width="1000" height="620" fill="#FBFBFB" />
          <path d="M40 70H960M40 550H960M80 40V580M920 40V580" stroke="#E2E8F0" strokeWidth="1" />
          <text x="80" y="88" fill="#64748B" fontFamily="monospace" fontSize="12" fontWeight="700">
            CERTIFIED // BEYOND 2126
          </text>
          <text x="920" y="88" textAnchor="end" fill="#64748B" fontFamily="monospace" fontSize="12">
            {viewLabel[activeView]} / ORTHOGRAPHIC
          </text>

          <g transform="translate(500 315)" fill="white" stroke="#2563EB" strokeWidth="4">
            {activeView === 'front' && (
              <>
                <ellipse rx="250" ry="150" />
                <ellipse rx="92" ry="58" stroke="#059669" />
                <path d="M-250 0H-92M92 0H250" stroke="#94A3B8" strokeWidth="2" strokeDasharray="8 8" />
                <circle r="24" fill="#2563EB" stroke="none" />
              </>
            )}
            {activeView === 'side' && (
              <>
                <path d="M-300 55 C-245 -95 -20 -125 180 -80 C255 -62 300 -10 315 25 C235 95 -100 120 -300 55 Z" />
                <path d="M-180 20 C-60 -25 85 -35 205 0" fill="none" stroke="#059669" />
                <circle cx="230" cy="10" r="25" fill="#2563EB" stroke="none" />
              </>
            )}
            {activeView === 'rear' && (
              <>
                <ellipse rx="205" ry="165" />
                <ellipse rx="90" ry="62" stroke="#059669" />
                <path d="M-205 0H-90M90 0H205" stroke="#94A3B8" strokeWidth="2" strokeDasharray="8 8" />
              </>
            )}
            {activeView === 'top' && (
              <>
                <path d="M-315 0 C-245 -125 40 -145 315 0 C40 145 -245 125 -315 0 Z" />
                <ellipse rx="125" ry="48" stroke="#059669" />
                <path d="M-315 0H315" stroke="#94A3B8" strokeWidth="2" strokeDasharray="8 8" />
              </>
            )}
          </g>

          <g fill="#64748B" fontFamily="monospace" fontSize="10">
            <text x="80" y="520">MODEL</text>
            <text x="80" y="538" fill="#0F172A" fontWeight="700">{item.modelCode}</text>
            <text x="500" y="520" textAnchor="middle">L {item.dimensions.length} · W {item.dimensions.width} · H {item.dimensions.height}</text>
            <text x="920" y="520" textAnchor="end">MASS {item.dimensions.mass}</text>
          </g>
          <text x="500" y="575" textAnchor="middle" fill="#0F172A" fontFamily="monospace" fontSize="16" fontWeight="900">
            {item.name.toUpperCase()}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-4">
        <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="text-[9px] font-mono font-black text-[#2563EB] uppercase">TECHNICAL GRAMMAR</div>
          <p className="mt-1 text-[10px] font-mono text-[#475569] leading-relaxed">{item.technicalGrammar.monocoque}</p>
        </div>
        <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="text-[9px] font-mono font-black text-[#059669] uppercase">MATERIALS</div>
          <p className="mt-1 text-[10px] font-mono text-[#475569] leading-relaxed">{item.materials.join(' · ')}</p>
        </div>
        <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="text-[9px] font-mono font-black text-[#0F172A] uppercase">CERTIFICATION</div>
          <p className="mt-1 text-[10px] font-mono text-[#475569] leading-relaxed break-all">{item.certHash}</p>
        </div>
      </div>
    </section>
  );
};
