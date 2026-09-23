import React from 'react';
import { useApp } from '../context/AppContext.js';
import { ExternalLink } from 'lucide-react';

export const PartnerSchoolsSection: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { language } = useApp();
  const isFr = language === 'fr';

  const partners = [
    {
      id: 'partner-creative-library',
      title: 'Creative Library',
      url: 'https://creative-library.base44.app',
      description: isFr
        ? "Bibliothèque de ressources créatives, inspiration, modèles et actifs pour créateurs et designers."
        : "Creative resource library, inspiration, design assets, and templates for creators and designers."
    },
    {
      id: 'school-eagle',
      title: 'Eagle Sound School',
      url: 'https://eagle-sound-school.vercel.app/',
      description: isFr
        ? "Formation d'excellence aux métiers sonores et de création, perfectionnement et leadership dans les ICC."
        : "Sound design and creative industry training, leadership, and talent development."
    },
    {
      id: 'school-wrld',
      title: 'WRLD Image School',
      url: 'https://wrld-image-school.vercel.app/',
      description: isFr
        ? "Direction artistique, imagerie numérique, identité visuelle et design contemporain."
        : "Art direction, digital imaging, visual identity, and contemporary design."
    },
    {
      id: 'eco-industrial-3d',
      title: isFr ? 'Industrie Écologique & Conception Numérique' : 'Ecological Industry & CAD/CAM Design',
      url: 'https://heroes-azure-two.vercel.app/',
      description: isFr
        ? "Ingénierie de conception numérique industrielle, éco-conception et fabrication additive 3D zéro déchet."
        : "Digital industrial design, eco-engineering, and zero-waste 3D additive manufacturing."
    },
    {
      id: 'eco-gaming-studio',
      title: 'Certified Gaming Studio',
      url: 'https://certified-gaming.vercel.app/',
      description: isFr
        ? "Création et production de jeux vidéo, univers virtuels interactifs et divertissement numérique."
        : "Video game creation, interactive virtual worlds, and digital entertainment engineering."
    },
    {
      id: 'partner-certi-protect',
      title: 'Certi Protect',
      url: 'https://certi-protect.vercel.app/',
      description: isFr
        ? "Protection juridique, certification de droits d'auteur, brevets d'actifs créatifs et cyber-sécurisation."
        : "Legal copyright protection, intellectual property certification, and creative asset cyber-security."
    },
    {
      id: 'partner-mark-devops',
      title: 'Mark DevOps',
      url: 'https://mark-devops.vercel.app/',
      description: isFr
        ? "Infrastructure cloud DevOps, automatisation CI/CD, déploiements scalables et supervision d'architectures."
        : "DevOps cloud infrastructure, CI/CD automation, scalable deployments, and system architecture monitoring."
    },
    {
      id: 'partner-thangs',
      title: 'Thangs 3D',
      url: 'https://thangs.com/',
      description: isFr
        ? "Plateforme mondiale et communauté de modèles 3D géométriques, impression 3D et collaboration CAO."
        : "Global 3D community platform, geometric model search, 3D printing, and CAD collaboration."
    },
    {
      id: 'partner-say-no-to-addictions',
      title: 'Say No To Addictions',
      url: 'https://say-no-to-addictions.base44.app/',
      description: isFr
        ? "Plateforme d'accompagnement, prévention des addictions, soutien communautaire et bien-être mental."
        : "Support platform for addiction prevention, recovery resources, community help, and mental wellness."
    },
    {
      id: 'partner-sam3d',
      title: 'Sam3D',
      url: 'https://aidemos.meta.com/segment-anything/editor/convert-image-to-3d',
      description: isFr
        ? "Outil IA de conversion d'images 2D en modèles 3D interactifs et segmentation de pointe."
        : "AI tool converting 2D images into interactive 3D assets and advanced segmentation."
    }
  ];

  return (
    <div
      id="section-partners-footer"
      className={`border-t border-[#E2E8F0] pt-6 pb-2 font-mono ${className}`}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] uppercase tracking-widest text-[#94A3B8] font-bold">
          {isFr ? 'Partenaires & Écosystème Associé' : 'Partners & Associated Ecosystem'}
        </span>
        <span className="text-[9px] text-[#94A3B8] tracking-wider uppercase font-semibold">
          {partners.length} {isFr ? 'liens vérifiés' : 'verified links'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {partners.map(partner => (
          <a
            key={partner.id}
            id={`link-partner-${partner.id}`}
            href={partner.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group block p-2.5 bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] hover:border-[#2563EB] transition-colors"
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <h4 className="font-bold text-xs text-[#0F172A] group-hover:text-[#2563EB] truncate transition-colors">
                {partner.title}
              </h4>
              <ExternalLink className="w-3 h-3 text-[#94A3B8] group-hover:text-[#2563EB] shrink-0 transition-colors" />
            </div>
            <p className="text-[10px] text-[#64748B] leading-snug line-clamp-2">
              {partner.description}
            </p>
          </a>
        ))}
      </div>
    </div>
  );
};

