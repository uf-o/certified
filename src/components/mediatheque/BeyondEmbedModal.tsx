import React, { useState } from 'react';
import {
  Code,
  Copy,
  Check,
  ExternalLink,
  Layers,
  Sparkles,
  X,
  Share2
} from 'lucide-react';

interface BeyondEmbedModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BeyondEmbedModal: React.FC<BeyondEmbedModalProps> = ({ isOpen, onClose }) => {
  const [copiedIframe, setCopiedIframe] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [embedTheme, setEmbedTheme] = useState<'light' | 'dark'>('light');

  if (!isOpen) return null;

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://certified-creative.app';
  const embedUrl = `${currentOrigin}/?module=mediatheque&embed=true&theme=${embedTheme}`;

  const iframeSnippet = `<iframe src="${embedUrl}" width="100%" height="750" frameborder="0" style="border:1px solid #CBD5E1;border-radius:4px" allow="fullscreen" title="Certified 2126 3D Media Studio"></iframe>`;

  const reactSnippet = `// React Component Integration
import React from 'react';

export const CertifiedStudioEmbed = () => {
  return (
    <iframe
      src="${embedUrl}"
      width="100%"
      height="750"
      frameBorder="0"
      style={{ border: '1px solid #CBD5E1', borderRadius: '4px' }}
      allow="fullscreen"
      title="Certified 2126 3D Media Studio"
    />
  );
};`;

  const copyToClipboard = (text: string, type: 'iframe' | 'url') => {
    navigator.clipboard.writeText(text);
    if (type === 'iframe') {
      setCopiedIframe(true);
      setTimeout(() => setCopiedIframe(false), 2000);
    } else {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/75 backdrop-blur-xs animate-fadeIn font-mono text-[#0F172A]">
      <div className="bg-white border-2 border-[#2563EB] shadow-2xl max-w-2xl w-full p-6 space-y-5 relative">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] flex items-center justify-center font-black text-xs">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-black text-sm uppercase tracking-tight text-[#0F172A]">
                  EXPORTER & EMBED LE STUDIO DANS UNE AUTRE APPLI
                </h3>
                <span className="px-1.5 py-0.2 bg-[#2563EB] text-white text-[9px] font-bold uppercase">
                  EMBEDDABLE
                </span>
              </div>
              <p className="text-[10px] text-[#64748B]">
                Intégrez ce studio de génération 2D/3D directement dans vos sites web, intranets et dashboards.
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-[#94A3B8] hover:text-[#0F172A] p-1 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theme choice */}
        <div className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
          <span className="font-bold text-[#0F172A]">Thème du Studio Intégré :</span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setEmbedTheme('light')}
              className={`px-3 py-1 text-[10px] font-bold uppercase border cursor-pointer ${
                embedTheme === 'light'
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-white text-[#64748B] border-[#CBD5E1]'
              }`}
            >
              Clair (Studio White)
            </button>
            <button
              onClick={() => setEmbedTheme('dark')}
              className={`px-3 py-1 text-[10px] font-bold uppercase border cursor-pointer ${
                embedTheme === 'dark'
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-[#64748B] border-[#CBD5E1]'
              }`}
            >
              Sombre (Dark Obsidienne)
            </button>
          </div>
        </div>

        {/* 1. Iframe HTML Code Snippet */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#0F172A] flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Snippet HTML Iframe (Universel) :</span>
            </span>
            <button
              onClick={() => copyToClipboard(iframeSnippet, 'iframe')}
              className="px-2.5 py-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer"
            >
              {copiedIframe ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedIframe ? 'Copié !' : 'Copier Iframe'}</span>
            </button>
          </div>

          <div className="p-3 bg-[#0F172A] text-[#7BEFFF] text-[10px] font-mono leading-relaxed overflow-x-auto select-all border border-[#1E293B]">
            {iframeSnippet}
          </div>
        </div>

        {/* 2. Direct Standalone URL */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#0F172A] flex items-center gap-1.5">
              <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
              <span>URL Directe Standalone :</span>
            </span>
            <button
              onClick={() => copyToClipboard(embedUrl, 'url')}
              className="px-2.5 py-1 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] border border-[#CBD5E1] text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer"
            >
              {copiedUrl ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedUrl ? 'Copié !' : 'Copier URL'}</span>
            </button>
          </div>

          <div className="p-2.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[10px] font-mono text-[#334155] truncate select-all">
            {embedUrl}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-[10px] text-[#64748B]">
          <span>Responsive mobile & desktop • Support WebGL 2.0 • Zéro dépendance externe</span>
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
