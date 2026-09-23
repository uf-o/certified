import { BeyondCategoryType, Beyond3DItem } from '../types.js';

export const BEYOND2126_MASTER_PROMPTS: Record<BeyondCategoryType, string> = {
  objets: `A futuristic [OBJET] concept from NEURALRAGA BEYOND 2126 - MONOCOQUE series, single-shell biomorphic organic sculpture, seamless monocoque construction with zero bolts or joints, material: matte off-white nano-silk ceramic #F5F5F3 with dark graphite inner core #2B2E33, large functional negative-space voids, hubless levitating topology, ultra-thin integrated cyan LED #7BEFFF strip embedded inside the shell, soft-touch ceramic surface with clearcoat, studio white background, soft diffused product lighting, premium 2126 industrial design presentation, ultra-detailed, 8k, photorealistic.`,
  personnages: `A futuristic [OBJET] concept from NEURALRAGA BEYOND 2126 - HUMANITY 2126 series, human-centric ergonomic biomorphic design, seamless second-skin construction that conforms to the human body, material: soft matte bone-white bio-polymer with translucent flesh-tone inner membrane, brain-sync direct link interface with no visible buttons, adaptive morpho-structure that reshapes to user, integrated warm white biolight glow, zero seams, self-healing nano-skin, studio light-grey background, soft diffused lighting, premium product design presentation, ultra-detailed, 8k, photorealistic, Apple 2126.`,
  animaux: `A futuristic [OBJET] concept from NEURALRAGA BEYOND 2126 - BIOMIMICRY series, bio-inspired articulated nano-armor sculpture, segmented white ceramic exoskeleton plates with polished chrome quantum joints, variable propulsion filaments like living flagella, organic living mechanism, material: pearl-white bio-ceramic with liquid chrome details, quantum sensory array with violet iris glow, self-repairing surface, microscopic detail, floating on white void, scientific product presentation with macro detail insets, ultra-detailed, 8k, photorealistic, Apple meets nature 2126.`,
  paysages: `A futuristic [OBJET] concept from NEURALRAGA BEYOND 2126 - ARCHITECTURAL series, monumental monocoque architecture, seamless white nano-silk shell building with adaptive shell that breathes, large panoramic dark-tinted canopy, material: massive off-white ceramic composite with glowing lavender-purple underside #9D7CFF, anti-gravity field propulsion with no visible engines, inertia shield glow, atmospheric flight capable, isolated on light-grey void with soft atmospheric haze, premium architectural product presentation with front/side/rear/top orthographic detail, ultra-detailed, 8k, photorealistic, Apple 2126 megastructure.`
};

export const BEYOND2126_CATEGORY_LABELS: Record<BeyondCategoryType, string> = {
  objets: 'MONOCOQUE',
  personnages: 'HUMANITÉ 2126',
  animaux: 'BIOMIMICRY',
  paysages: 'ARCHITECTURAL'
};

export const buildBeyond2126ImagePrompt = (
  item: Beyond3DItem,
  category: BeyondCategoryType
): string => {
  const master = BEYOND2126_MASTER_PROMPTS[category];
  const objectAdaptation = [
    `SELECTED OBJECT: ${item.name}`,
    `OBJECT DESCRIPTION: ${item.shortDesc}`,
    `TECHNICAL GRAMMAR: ${item.technicalGrammar.monocoque}; ${item.technicalGrammar.levitation}; ${item.technicalGrammar.biomimicry}; ${item.technicalGrammar.energyCore}; ${item.technicalGrammar.interface}`,
    `MATERIAL PALETTE: ${item.materials.join(', ')}`,
    `FORM FACTOR: ${item.dimensions.length} length, ${item.dimensions.width} width, ${item.dimensions.height} height, ${item.dimensions.mass} mass`,
    'ADAPT THE MASTER PROMPT TO THIS EXACT OBJECT. Preserve its functional identity and make the hero render immediately recognizable as this object.'
  ].join('\\n');

  return master
    .replace('[OBJET]', item.name)
    .concat('\\n\\nOBJECT-SPECIFIC ADAPTATION:\\n', objectAdaptation);
};
